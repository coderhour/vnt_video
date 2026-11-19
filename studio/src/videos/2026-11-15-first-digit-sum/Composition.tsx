import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Choices, Confetti, Text } from '../../lib/ui';

export const SLUG = '2026-11-15-first-digit-sum';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281';
const VIO = '#7b61ff';
const BLUE = '#3c83f6';
const TEAL = '#0aa5c0';
const AMB = '#f59f0a';
const GRP = [VIO, BLUE, TEAL, AMB]; // 2nd, 3rd, 4th digit, leftover
const SOFT = 'rgba(239, 67, 67, 0.12)';
const CHOICES = ['165', '210', '219', '220', '285'];
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- small helpers ----------

/** Fades a whole layer in at `from` (and out at `to`). */
const Show: React.FC<{ from: number; to?: number; dur?: number; up?: boolean; min?: number; children: React.ReactNode }> = ({ from, to, dur = 10, up, min = 0, children }) => {
  const f = useCurrentFrame();
  const pin = ease(f, from, dur);
  const p = pin * (to === undefined ? 1 : 1 - ease(f, to, dur) * (1 - min));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p, transform: up ? `translateY(${(1 - pin) * 20}px)` : undefined, pointerEvents: 'none' }}>
      {children}
    </div>
  );
};

/** KaTeX at a pixel position. `center` centres it on x. */
const T: React.FC<{ x: number; y: number; tex: string; size?: number; center?: boolean }> = ({ x, y, tex, size = 64, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} />
  </div>
);

type Kind = 'boss' | 'rest' | 'bad';
const KC: Record<Kind, [string, string]> = { boss: [GREEN, C.primarySoft], rest: [VIO, C.violetSoft], bad: [C.red, SOFT] };

const Box: React.FC<{ x: number; y: number; v: string; kind?: Kind; w?: number; h?: number; o?: number; fs?: number; s?: number }> = ({ x, y, v, kind = 'rest', w = 130, h = 150, o = 1, fs, s = 1 }) => {
  const [col, soft] = KC[kind];
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${col}`, background: soft, borderRadius: 22,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? (v.length > 1 ? 54 : Math.round(h * 0.58)), fontWeight: 900, color: col, opacity: o,
        transform: s === 1 ? undefined : `scale(${s})`,
      }}
    >
      {v}
    </div>
  );
};

/** Left x of each of n boxes centred on cx. */
const bxs = (n: number, cx: number, w: number, gap: number) => range(n).map((i) => cx - (n * w + (n - 1) * gap) / 2 + i * (w + gap));

/** Four (or n) digit boxes; first one is the boss. */
const Boxes: React.FC<{ vals: string[]; cx: number; y: number; w?: number; h?: number; gap?: number; o?: number[]; kinds?: Kind[]; s?: number[] }> = ({ vals, cx, y, w = 130, h = 150, gap = 16, o, kinds, s }) => {
  const xs = bxs(vals.length, cx, w, gap);
  return (
    <>
      {vals.map((v, i) => (
        <Box key={i} x={xs[i]} y={y} v={v} w={w} h={h} kind={kinds ? kinds[i] : i === 0 ? 'boss' : 'rest'} o={o ? o[i] : 1} s={s ? s[i] : 1} />
      ))}
    </>
  );
};

/** A number with its first digit in the boss colour. */
const Num: React.FC<{ s: string; size?: number }> = ({ s, size = 72 }) => (
  <span style={{ fontSize: size, fontWeight: 900, letterSpacing: 2 }}>
    <span style={{ color: GREEN }}>{s[0]}</span>
    <span style={{ color: VIO }}>{s.slice(1)}</span>
  </span>
);

const NumCard: React.FC<{ x: number; y: number; s: string; start: number; size?: number; w?: number; kind?: Kind }> = ({ x, y, s, start, size = 72, w = 250, kind }) => {
  const f = useCurrentFrame();
  const bad = kind === 'bad';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size + 22, display: 'flex', alignItems: 'center', justifyContent: 'center', background: bad ? SOFT : C.card, border: `4px solid ${bad ? C.red : C.line}`, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10) }}>
      {bad ? <span style={{ fontSize: size, fontWeight: 900, color: C.red }}>{s}</span> : <Num s={s} size={size} />}
    </div>
  );
};

const Pillbox: React.FC<{ x: number; y: number; color: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, color, size = 44, w, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
);

/** Small card holding text (pairs, counts…). */
const Chip: React.FC<{ x: number; y: number; w: number; h: number; text: string; color?: string; o?: number; cross?: boolean; fs?: number; fill?: string }> = ({ x, y, w, h, text, color = VIO, o = 1, cross, fs = 50, fill }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `4px solid ${cross ? C.red : color}`, background: fill ?? (cross ? SOFT : C.violetSoft), borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: cross ? C.red : C.ink, opacity: o }}>
    {text}
    {cross && (
      <svg width={w} height={h} style={{ position: 'absolute', left: -4, top: -4 }}>
        <line x1={10} y1={h - 10} x2={w - 10} y2={10} stroke={C.red} strokeWidth={7} strokeLinecap="round" />
      </svg>
    )}
  </div>
);

const Cross: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <svg width={w} height={h} style={{ position: 'absolute', left: x, top: y, opacity: o }}>
    <line x1={6} y1={h - 6} x2={w - 6} y2={6} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
  </svg>
);

/** A 5-pointed star centred at (cx, cy). */
const starPts = (cx: number, cy: number, r: number) =>
  range(10)
    .map((i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
    })
    .join(' ');

type Item = 's' | 'b';
const arr = (s: string): Item[] => s.split('').map((ch) => (ch === '*' ? 's' : 'b'));
const A1 = arr('***|****||**'); // 7340: 3, 4, 0, 2
const A2 = arr('|*****|*|***'); // 6051: 0, 5, 1, 3

/** Group index of every item (number of bars before it). */
const groupOf = (items: Item[]) => {
  let g = 0;
  return items.map((it) => (it === 'b' ? g++ : g));
};

/** Stars and bars strip (SVG, inside <Stage>). Stars of groups below `decided` take their group colour. */
const Strip: React.FC<{ items: Item[]; x0: number; y: number; pitch: number; decided: number; o?: (i: number) => number; r?: number }> = ({ items, x0, y, pitch, decided, o, r = 40 }) => {
  const g = groupOf(items);
  return (
    <>
      {items.map((it, i) => {
        const cx = x0 + i * pitch;
        const op = o ? o(i) : 1;
        if (op <= 0) return null;
        return it === 's' ? (
          <polygon key={i} points={starPts(cx, y, r)} fill={g[i] < decided ? GRP[g[i]] : AMB} opacity={op} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
        ) : (
          <rect key={i} x={cx - 9} y={y - 50} width={18} height={100} rx={9} fill={C.ink} opacity={op} />
        );
      })}
    </>
  );
};

/** Centre x of each group of a finished arrangement. */
const groupCenters = (items: Item[], x0: number, pitch: number) => {
  const g = groupOf(items);
  const barsAt = items.map((it, i) => (it === 'b' ? i : -1)).filter((i) => i >= 0);
  return range(4).map((k) => {
    const idx = items.map((_, i) => i).filter((i) => items[i] === 's' && g[i] === k);
    if (idx.length) return x0 + (idx.reduce((a, b) => a + b, 0) / idx.length) * pitch;
    return x0 + (((k > 0 ? barsAt[k - 1] : -1) + barsAt[k]) / 2) * pitch;
  });
};

const Brace: React.FC<{ x1: number; x2: number; y: number; o?: number }> = ({ x1, x2, y, o = 1 }) => (
  <path d={`M ${x1} ${y} v 22 H ${x2} v -22 M ${(x1 + x2) / 2} ${y + 22} v 22`} stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);

const ArrowHead: React.FC<{ x: number; y: number; dir: 'up' | 'down'; color: string; o?: number }> = ({ x, y, dir, color, o = 1 }) => (
  <polygon points={dir === 'up' ? `${x},${y} ${x - 16},${y + 30} ${x + 16},${y + 30}` : `${x},${y} ${x - 16},${y - 30} ${x + 16},${y - 30}`} fill={color} opacity={o} />
);

const QUESTION = 'How many four-digit numbers have a first digit equal to the sum of the other three digits?';

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 880;
  const w = 150;
  const gap = 18;
  const xs = bxs(4, cx, w, gap);
  const y = 150;
  const q = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Boxes vals={['7', '3', '4', '0']} cx={cx} y={y} w={w} h={170} gap={gap} />
      <Stage>
        <Brace x1={xs[1] + 6} x2={xs[3] + w - 6} y={y + 190} />
        <path d={`M ${(xs[1] + xs[3] + w) / 2 - 270} 446 Q ${xs[0] + w / 2} 452 ${xs[0] + w / 2} ${y + 190}`} stroke={GREEN} strokeWidth={7} fill="none" strokeLinecap="round" />
        <ArrowHead x={xs[0] + w / 2} y={y + 176} dir="up" color={GREEN} />
      </Stage>
      <T x={(xs[1] + xs[3] + w) / 2} y={405} tex={`3 + 4 + 0 = ${cl(GREEN, '7')}`} size={72} center />
      <div style={{ position: 'absolute', left: cx - 600, width: 1200, top: 560, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.3), 12) }}>
        <div style={{ background: C.card, borderRadius: 22, padding: '8px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontSize: 66, fontWeight: 900, display: 'flex', gap: 22, alignItems: 'center' }}>
          <span style={{ color: GREEN }}>1</span>
          <span style={{ color: C.muted }}>_ _ _</span>
          <span>→</span>
          <span>3</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: cx - 600, width: 1200, top: 680, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.66), 12) }}>
        <div style={{ background: C.card, borderRadius: 22, padding: '8px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontSize: 66, fontWeight: 900, display: 'flex', gap: 22, alignItems: 'center' }}>
          <span style={{ color: GREEN }}>9</span>
          <span style={{ color: C.muted }}>_ _ _</span>
          <span>→</span>
          <span>55</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1360, top: 120, width: 400, textAlign: 'center', fontSize: 300, fontWeight: 900, color: AMB, opacity: q, transform: `scale(${0.7 + 0.3 * q})` }}>?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eq = `${cl(GREEN, '7')} = ${cl(VIO, '3')} + ${cl(VIO, '4')} + ${cl(VIO, '0')}`;
  const hl = ease(f, at(scene, 2, 0.05), 14);
  return (
    <>
      <Text x={110} y={110} w={1700} size={58} weight={800} style={fadeUp(f, 2, 12)}>
        How many four-digit numbers have a <span style={{ color: GREEN }}>first digit</span> equal to the <span style={{ color: VIO }}>sum of the other three digits</span>?
      </Text>
      <Boxes vals={['7', '3', '4', '0']} cx={960} y={330} s={[1 + 0.06 * Math.sin(hl * Math.PI), 1, 1, 1]} />
      <Show from={at(scene, 2, 0.05)}>
        <T x={960} y={530} tex={eq} size={76} center />
      </Show>
      <Choices x={380} y={720} start={(i) => at(scene, 3, 0.25 + 0.14 * i)} items={CHOICES} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 960;
  const w = 150;
  const gap = 18;
  const xs = bxs(4, cx, w, gap);
  const y = 300;
  const o1 = ease(f, at(scene, 1, 0.1), 10);
  const o2 = ease(f, at(scene, 2, 0.1), 10);
  return (
    <>
      <Boxes
        vals={['?', '?', '?', '?'].map((q, i) => (i === 0 && o1 > 0.5 ? '1–9' : i > 0 && o2 > 0.5 ? '0–9' : q))}
        cx={cx}
        y={y}
        w={w}
        h={170}
        gap={gap}
      />
      <Show from={at(scene, 0, 0.1)}>
        <Pillbox x={xs[0] + w / 2 - 70} y={y - 76} color={GREEN} size={46} w={140}>boss</Pillbox>
        <T x={cx} y={610} tex={`${cl(GREEN, '\\text{boss}')} = ${cl(VIO, '?')} + ${cl(VIO, '?')} + ${cl(VIO, '?')}`} size={76} center />
      </Show>
      <Show from={at(scene, 1, 0.1)}>
        <div style={{ position: 'absolute', left: xs[0] - 190, top: y + 40, width: 100, height: 100, boxSizing: 'border-box', border: `6px solid ${C.red}`, borderRadius: 20, background: SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: C.red }}>0</div>
        <Cross x={xs[0] - 190} y={y + 40} w={100} h={100} />
      </Show>
      <Show from={at(scene, 2, 0.1)}>
        <Text x={(xs[1] + xs[3] + w) / 2} y={y + 200} w={xs[3] + w - xs[1] - 8} size={46} weight={800} color={C.muted} align="center">zero is fine here</Text>
      </Show>
    </>
  );
};

const PauseText: React.FC<{ text: React.ReactNode; start?: number }> = ({ text, start = 4 }) => {
  const f = useCurrentFrame();
  return (
    <Text x={90} y={130} w={1040} size={54} weight={800} style={fadeUp(f, start)}>
      {text}
    </Text>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PauseText text={<>{QUESTION.replace('digits?', 'digits,')} like 7340?</>} />
    <Boxes vals={['7', '3', '4', '0']} cx={560} y={400} w={110} h={130} gap={14} />
    <Choices x={90} y={620} start={() => 0} items={CHOICES} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

const Col: React.FC<{ x: number; head: string; nums: string[]; startHead: number; startNums: number[]; countAt: number; count: string }> = ({ x, head, nums, startHead, startNums, countAt, count }) => (
  <>
    <Show from={startHead} up>
      <T x={x} y={255} tex={head} size={56} />
    </Show>
    {nums.map((n, i) => (
      <NumCard key={n} x={x} y={345 + i * 96} s={n} start={startNums[i]} />
    ))}
    <Show from={countAt} up>
      <Text x={x + 125} y={635} w={250} size={72} weight={900} align="center" color={VIO}>{count}</Text>
    </Show>
  </>
);

const Sol1Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const first = f >= at(scene, 2, 0) ? '2' : '1';
  const hl = (n: number) => ease(f, at(scene, n, 0.0), 8);
  return (
    <>
      <Boxes vals={[first, '?', '?', '?']} cx={360} y={110} w={110} h={130} gap={12} s={[1 + 0.08 * Math.sin(Math.min(1, hl(2) + hl(0) * (f < at(scene, 1, 0) ? 1 : 0)) * Math.PI), 1, 1, 1]} />
      <Col
        x={140}
        head={`${cl(GREEN, '1')} = ${cl(GREEN, '1')} + ${cl(VIO, '0')} + ${cl(VIO, '0')}`}
        nums={['1100', '1010', '1001']}
        startHead={at(scene, 1, 0.1)}
        startNums={[at(scene, 1, 0.45), at(scene, 1, 0.65), at(scene, 1, 0.85)]}
        countAt={at(scene, 1, 0.95)}
        count="3"
      />
      <Col
        x={660}
        head={`${cl(GREEN, '2')} = ${cl(GREEN, '2')} + ${cl(VIO, '0')} + ${cl(VIO, '0')}`}
        nums={['2200', '2020', '2002']}
        startHead={at(scene, 2, 0.1)}
        startNums={[at(scene, 2, 0.5), at(scene, 2, 0.65), at(scene, 2, 0.8)]}
        countAt={at(scene, 2, 0.95)}
        count="3"
      />
      <Col
        x={1180}
        head={`${cl(GREEN, '2')} = ${cl(VIO, '1')} + ${cl(VIO, '1')} + ${cl(VIO, '0')}`}
        nums={['2110', '2101', '2011']}
        startHead={at(scene, 3, 0.05)}
        startNums={[at(scene, 3, 0.3), at(scene, 3, 0.45), at(scene, 3, 0.6)]}
        countAt={at(scene, 3, 0.95)}
        count="3"
      />
      <Show from={at(scene, 3, 0.8)} up>
        <T x={1000} y={730} tex={`3 + 3 = ${cl('#21c45d', '6')}`} size={76} center />
      </Show>
    </>
  );
};

const pairsOf = (b: number) => range(8 - b).map((c) => `${c},${7 - b - c}`);
const R0 = 140;
const RP = 84;

const SevenRow: React.FC<{ b: number; t: number; chipStart: number; chipStep: number; countAt: number; fade?: number; showAll?: boolean }> = ({ b, t, chipStart, chipStep, countAt, fade }) => {
  const f = useCurrentFrame();
  const y = R0 + b * RP;
  const dim = fade === undefined ? 1 : 1 - 0.88 * ease(f, fade, 10);
  const lab = fade === undefined ? 1 : 1 - 0.65 * ease(f, fade, 10);
  const ps = pairsOf(b);
  return (
    <>
      <div style={{ opacity: ease(f, t, 8) * lab }}>
        <T x={90} y={y + 8} tex={`b = ${b}`} size={52} />
        <T x={300} y={y + 8} tex={`c + d = ${7 - b}`} size={52} />
      </div>
      {ps.map((p, i) => (
        <Chip key={i} x={700 + i * 124} y={y} w={112} h={70} text={p} o={ease(f, chipStart + i * chipStep, 6) * dim} fs={50} />
      ))}
      <div style={{ position: 'absolute', left: 580, top: y, width: 70, height: 70, borderRadius: 35, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, countAt, 8) }}>
        {8 - b}
      </div>
    </>
  );
};

const Sol1Seven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = at(scene, 5, 0);
  const rows4 = range(6).map((k) => k + 2);
  return (
    <>
      <Show from={at(scene, 1, 0.0)} up>
        <div style={{ position: 'absolute', left: 700, top: 14, width: 400, height: 76, boxSizing: 'border-box', background: C.card, border: `4px solid ${GREEN}`, borderRadius: 20 }}>
          <span style={{ position: 'absolute', left: 22, top: 10, fontSize: 40, fontWeight: 800, whiteSpace: 'nowrap' }}>first digit</span>
          <Box x={300} y={6} v="7" kind="boss" w={64} h={56} fs={38} />
        </div>
      </Show>
      <Show from={0} to={at(scene, 1, 0.0)}>
        <Boxes vals={['?', '?', '?', '?']} cx={960} y={330} w={150} h={170} gap={18} />
        <Text x={960} y={250} w={800} size={52} weight={900} align="center" color={AMB}>sort by the second digit</Text>
      </Show>
      <Show from={at(scene, 1, 0.05)} to={at(scene, 1, 0.6)} dur={6}>
        <Boxes vals={['7', 'b', 'c', 'd']} cx={960} y={330} w={150} h={170} gap={18} />
      </Show>
      <SevenRow b={0} t={at(scene, 1, 0.55)} chipStart={at(scene, 2, 0.3)} chipStep={Math.round(scene.lines[2].frames * 0.06)} countAt={at(scene, 2, 0.85)} fade={l5} />
      <SevenRow b={1} t={at(scene, 3, 0.1)} chipStart={at(scene, 3, 0.5)} chipStep={4} countAt={at(scene, 3, 0.8)} fade={l5} />
      {rows4.map((b, k) => (
        <SevenRow key={b} b={b} t={at(scene, 4, 0.05 + 0.14 * k)} chipStart={at(scene, 4, 0.07 + 0.14 * k)} chipStep={2} countAt={at(scene, 4, 0.11 + 0.14 * k)} fade={l5} />
      ))}
      <div
        style={{
          position: 'absolute', left: 660, top: 380, width: 1140, height: 160, borderRadius: 28, background: C.card, boxShadow: '0 10px 40px rgba(30,40,80,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: ease(f, l5 + 4, 12), transform: `translateY(${(1 - ease(f, l5 + 4, 12)) * 20}px)`,
        }}
      >
        <Tex tex={`8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = ${cl('#21c45d', '36')}`} size={60} />
      </div>
    </>
  );
};

const TV = [3, 6, 10, 15, 21, 28, 36, 45, 55];
const RUN = [3, 9, 19, 34, 55, 83, 119, 164, 219];
const TY0 = 160;
const TP = 74;

const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vStart = [at(scene, 1, 0.25), at(scene, 1, 0.65), at(scene, 2, 0.38), at(scene, 2, 0.58), at(scene, 2, 0.8), at(scene, 3, 0.25), at(scene, 3, 0.45), at(scene, 3, 0.65), at(scene, 3, 0.85)];
  const hl = ease(f, at(scene, 4, 0.3), 12);
  return (
    <>
      <Text x={660} y={108} w={400} size={38} weight={800} color={C.muted}>first digit → numbers</Text>
      {range(9).map((i) => {
        const y = TY0 + i * TP;
        const o = ease(f, at(scene, 0, 0.1 + 0.08 * i), 8);
        const expr = i === 0 ? `2 + 1 = ${cl('#21c45d', '3')}` : i === 1 ? `3 + 2 + 1 = ${cl('#21c45d', '6')}` : `${TV[i]}`;
        const hot = i === 8 ? hl : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 140, top: y, width: 780, height: 64, borderRadius: 16, background: C.card, border: `4px solid ${hot > 0.5 ? GREEN : C.line}`, boxShadow: hot > 0.5 ? '0 0 0 6px rgba(12,194,129,0.22)' : undefined, opacity: o }} />
            <Box x={156} y={y + 6} v={`${i + 1}`} kind="boss" w={64} h={52} fs={40} o={o} />
            <div style={{ position: 'absolute', left: 260, top: y + 2, opacity: ease(f, vStart[i], 8) }}>
              <Tex tex={i < 2 ? expr : i === 8 ? `${cl('#21c45d', '55')}` : expr} size={52} />
            </div>
          </div>
        );
      })}
      <Show from={at(scene, 4, 0.3)} up>
        <Stage>
          <path d={`M 925 ${TY0 + 8 * TP + 32} C 1040 ${TY0 + 8 * TP + 32}, 1040 560, 1130 560`} stroke={GREEN} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray="2 14" />
        </Stage>
        <div style={{ position: 'absolute', left: 1140, top: 490, background: C.card, borderRadius: 24, padding: '10px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.12)', border: `4px solid ${GREEN}`, fontSize: 70, fontWeight: 900, display: 'flex', gap: 24, alignItems: 'center' }}>
          <span style={{ color: GREEN }}>9</span>
          <span style={{ color: C.muted }}>_ _ _</span>
          <span>→</span>
          <span>55</span>
        </div>
      </Show>
    </>
  );
};

const Sol1Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tStart = [at(scene, 1, 0.1), at(scene, 1, 0.3), at(scene, 1, 0.5), at(scene, 1, 0.7), at(scene, 1, 0.88), at(scene, 2, 0.2), at(scene, 2, 0.55), at(scene, 2, 0.9), at(scene, 3, 0.95)];
  const hot = ease(f, at(scene, 3, 0.02), 10);
  return (
    <>
      <Text x={820} y={108} w={560} size={38} weight={800} color={C.muted}>running total</Text>
      {range(9).map((i) => {
        const y = TY0 + i * TP;
        const last = i === 8;
        const p = ease(f, tStart[i], 10);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 140, top: y, width: 560, height: 64, borderRadius: 16, background: C.card, border: `4px solid ${last && hot > 0.5 ? AMB : C.line}` }} />
            <Box x={156} y={y + 6} v={`${i + 1}`} kind="boss" w={64} h={52} fs={40} />
            <div style={{ position: 'absolute', left: 260, top: y + 2 }}>
              <Tex tex={`${TV[i]}`} size={52} />
            </div>
            <div style={{ position: 'absolute', left: 740, top: y + 2, fontSize: 40, color: C.muted, fontWeight: 900, opacity: p }}>→</div>
            <div style={{ position: 'absolute', left: 810, top: y - 2, opacity: p, transform: `translateX(${(1 - p) * -16}px)` }}>
              <Tex tex={last ? cl('#21c45d', `${RUN[i]}`) : `${RUN[i]}`} size={last ? 64 : 56} />
            </div>
          </div>
        );
      })}
      <Confetti x={1540} y={430} start={at(scene, 3, 0.97)} seed={5} />
      <Answer x={1540} y={430} value="219" start={at(scene, 3, 0.95)} chime={CHIME} />
      <Show from={at(scene, 3, 0.97)} up>
        <Check x={1380} y={600} start={at(scene, 3, 0.97)}>Choice C</Check>
      </Show>
    </>
  );
};

const LetterTags: React.FC<{ xs: number[]; y: number; w: number; o?: number }> = ({ xs, y, w, o = 1 }) => (
  <>
    {['a', 'b', 'c', 'd'].map((l, i) => (
      <div key={l} style={{ position: 'absolute', left: xs[i], top: y, width: w, textAlign: 'center', fontSize: 52, fontWeight: 900, color: i === 0 ? GREEN : VIO, opacity: o }}>{l}</div>
    ))}
  </>
);

const Sol2Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = 130;
  const gap = 16;
  const xs = bxs(4, 960, w, gap);
  const y = 190;
  const fill = (n: number, v: string) => (f >= at(scene, 1, 0.08 + 0.12 * n) ? v : '?');
  const forced = f >= at(scene, 1, 0.5);
  const p = ease(f, at(scene, 0, 0.3), 24);
  const len = 1;
  return (
    <>
      <Boxes vals={[forced ? '7' : '?', fill(0, '3'), fill(1, '4'), fill(2, '0')]} cx={960} y={y} w={w} h={150} gap={gap} />
      <LetterTags xs={xs} y={y - 66} w={w} />
      <Show from={at(scene, 0, 0.2)}>
        <Stage>
          <path d={`M ${xs[3] + w / 2} ${y + 160} C ${xs[3] + w / 2} ${y + 270}, ${xs[0] + w / 2} ${y + 270}, ${xs[0] + w / 2} ${y + 190}`} stroke={GREEN} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={`${p * 900} 900`} opacity={len} />
          <ArrowHead x={xs[0] + w / 2} y={y + 160} dir="up" color={GREEN} o={p > 0.95 ? 1 : 0} />
        </Stage>
        <Text x={(xs[1] + xs[3] + w) / 2} y={y + 265} w={xs[3] + w - xs[1]} size={46} weight={800} color={VIO} align="center">pick these freely</Text>
      </Show>
      <Show from={at(scene, 1, 0.5)} up>
        <T x={960} y={535} tex={`${cl(GREEN, '7')} = ${cl(VIO, '3')} + ${cl(VIO, '4')} + ${cl(VIO, '0')}`} size={72} center />
      </Show>
      <Show from={at(scene, 2, 0.08)} up>
        <T x={960} y={645} tex={`1 \\le ${cl(VIO, 'b + c + d')} \\le 9`} size={76} center />
      </Show>
      <Show from={at(scene, 2, 0.55)} up>
        <Pillbox x={960 - 400} y={755} color={AMB} size={40} w={800}>also count 0 now, remove it later</Pillbox>
      </Show>
    </>
  );
};

const Eq: React.FC<{ x: number; y: number; toks: [string, string][]; size?: number; start: number; chip?: { idx: number; text: string; color: string } }> = ({ x, y, toks, size = 76, start, chip }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}>
      {toks.map(([t, c], i) => (
        <div key={i} style={{ position: 'relative', color: c }}>
          {t}
          {chip && chip.idx === i && (
            <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', top: size * 1.05, background: chip.color, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 38, fontWeight: 800 }}>{chip.text}</div>
          )}
        </div>
      ))}
    </div>
  );
};

const X0 = 170;
const PI = 100;

const Sol2Stars: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bar1 = at(scene, 4, 0.25);
  const bar2 = at(scene, 4, 0.48);
  const bar3 = at(scene, 4, 0.6);
  const k = f >= bar3 ? 3 : f >= bar2 ? 2 : f >= bar1 ? 1 : 0;
  const items1: Item[] = k === 0 ? arr('*********') : k === 1 ? arr('***|******') : k === 2 ? arr('***|****|**') : A1;
  const gc = groupCenters(A1, X0, PI);
  const gc2 = groupCenters(A2, X0, PI);
  const y1 = 440;
  const y2 = 640;
  const strip2 = at(scene, 5, 0.1);
  const showStars = f >= at(scene, 2, 0.0);
  const starStart = at(scene, 2, 0.15);
  const starStep = Math.round(scene.lines[2].frames * 0.06);
  return (
    <>
      <Eq x={110} y={105} start={at(scene, 0, 0.15)} toks={[['b', VIO], ['+', C.ink], ['c', BLUE], ['+', C.ink], ['d', TEAL], ['+', C.ink], ['e', AMB], ['=', C.ink], ['9', C.ink]]} chip={{ idx: 6, text: 'leftover', color: AMB }} />
      <Eq x={900} y={105} start={at(scene, 1, 0.1)} size={70} toks={[['7340:', C.muted], ['3', VIO], ['+', C.ink], ['4', BLUE], ['+', C.ink], ['0', TEAL], ['+', C.ink], ['2', AMB], ['=', C.ink], ['9', C.ink]]} />
      <Stage>
        {showStars && (
          <Strip
            items={items1}
            x0={X0}
            y={y1}
            pitch={PI}
            decided={k}
            o={(i) => (k === 0 ? ease(f, starStart + i * starStep, 6) : 1)}
          />
        )}
        {f >= strip2 && <Strip items={A2} x0={X0} y={y2} pitch={PI} decided={3} o={() => ease(f, strip2, 10)} />}
      </Stage>
      {[
        ['2nd digit', VIO],
        ['3rd digit', BLUE],
        ['4th digit', TEAL],
        ['leftover', AMB],
      ].map(([t, c], i) => (
        <Show key={t} from={at(scene, 3, 0.2 + 0.2 * i)} up>
          <Pillbox x={X0 + i * 300} y={300} color={c} size={40} w={270}>{t}</Pillbox>
        </Show>
      ))}
      {gc.map((cx, g) => (
        <Show key={g} from={at(scene, 4, 0.78 + 0.05 * g)} up>
          <Text x={cx} y={y1 + 62} w={120} size={60} weight={900} align="center" color={GRP[g]}>{[3, 4, 0, 2][g]}</Text>
        </Show>
      ))}
      {gc2.map((cx, g) => (
        <Show key={g} from={at(scene, 5, 0.35 + 0.06 * g)} up>
          <Text x={cx} y={y2 + 62} w={120} size={60} weight={900} align="center" color={GRP[g]}>{[0, 5, 1, 3][g]}</Text>
        </Show>
      ))}
      <Show from={at(scene, 5, 0.65)} up>
        <Text x={1330} y={y2 - 30} w={90} size={90} weight={900} color={C.ink}>→</Text>
        <Boxes vals={['6', '0', '5', '1']} cx={1650} y={y2 - 40} w={90} h={110} gap={10} />
      </Show>
    </>
  );
};

const SlotBar: React.FC<{ x: number; y: number }> = ({ x, y }) => <rect x={x + 41} y={y + 6} width={18} height={88} rx={9} fill={C.ink} />;

const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const barsAt = at(scene, 0, 0.6);
  const l3 = at(scene, 3, 0.0);
  const fin = f >= l3 + 6;
  const eqOut = ease(f, l3, 8);
  const sx = (i: number) => 180 + i * 130;
  const sy = 180;
  const bars1 = [3, 8, 9]; // 0-based slots 4, 9, 10
  const isBar = (i: number) => (fin ? i < 3 : f >= barsAt && bars1.includes(i));
  const l4 = at(scene, 4, 0.0);
  return (
    <>
      <Stage>
        {range(12).map((i) => {
          const x = sx(i);
          const bar = isBar(i);
          return (
            <g key={i} opacity={ease(f, i * 2, 6)}>
              <rect x={x} y={sy} width={100} height={100} rx={18} fill={bar ? C.card : C.card} stroke={bar ? C.ink : C.line} strokeWidth={bar ? 6 : 4} />
              {bar ? <SlotBar x={x} y={sy} /> : fin ? <polygon points={starPts(x + 50, sy + 50, 36)} fill={AMB} stroke="#fff" strokeWidth={3} strokeLinejoin="round" /> : <text x={x + 50} y={sy + 52} fontSize={52} fontWeight={800} fill={C.muted} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{i + 1}</text>}
            </g>
          );
        })}
      </Stage>
      <div style={{ opacity: 1 - eqOut }}>
        <Show from={at(scene, 1, 0.45)} up>
          <T x={180} y={340} tex={`12 \\times 11 \\times 10 = 1320`} size={84} />
          <Text x={1170} y={366} w={700} size={46} weight={800} color={C.muted}>bars placed in order</Text>
        </Show>
        <Show from={at(scene, 2, 0.15)} up>
          <T x={180} y={520} tex={`\\dfrac{12 \\times 11 \\times 10}{${cl(AMB, '6')}} = 220`} size={84} />
        </Show>
        <Show from={at(scene, 2, 0.4)} up>
          <T x={1110} y={540} tex={`${cl(AMB, '6')} = 3 \\times 2 \\times 1`} size={60} />
          <Text x={1110} y={620} w={760} size={42} weight={800} color={C.muted}>ways to order the same 3 bars</Text>
        </Show>
      </div>
      <Show from={l3 + 8} to={l4} up>
        <Boxes vals={['0', '0', '0', '0']} cx={960} y={380} w={120} h={140} gap={16} kinds={['bad', 'bad', 'bad', 'bad']} />
        <Cross x={960 - 260} y={380} w={520} h={140} />
        <Text x={960} y={550} w={1200} size={46} weight={800} color={C.muted} align="center">all nine stars in the leftover</Text>
      </Show>
      <Show from={l4 + 4} up>
        <T x={160} y={400} tex={`220 - 1 = ${cl('#21c45d', '219')}`} size={110} />
      </Show>
      <Confetti x={1480} y={540} start={at(scene, 4, 0.96)} seed={11} />
      <Answer x={1480} y={540} value="219" start={at(scene, 4, 0.94)} chime={CHIME} />
      <Show from={at(scene, 5, 0.2)} up>
        <div style={{ position: 'absolute', left: 260, top: 690, width: 1000, height: 100, borderRadius: 24, background: C.card, border: `4px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: VIO, boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
          big lists → stars and bars
        </div>
      </Show>
    </>
  );
};

const TrapCard: React.FC<{ y: number; num: string; text: string; start: number }> = ({ y, num, text, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 90, top: y, width: 840, height: 140, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `5px solid ${C.red}`, boxShadow: '0 6px 20px rgba(239,67,67,0.14)', display: 'flex', alignItems: 'center', gap: 28, padding: '0 30px', ...fadeUp(f, start, 12) }}>
      <div style={{ fontSize: 88, fontWeight: 900, color: C.red, width: 230 }}>{num}</div>
      <div style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.2 }}>{text}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const dx = 1410;
  const pairs = pairsOf(0); // 8 pairs
  const rows = [1, 3, 6, 10, 15, 21, 28, 36, 45];
  const fours = ['1100', '2200', '3300', '4400', '5500', '6600', '7700', '8800', '9900'];
  return (
    <>
      <TrapCard y={140} num="220" text="counts 0000 by mistake" start={at(scene, 0, 0.05)} />
      <TrapCard y={300} num="165" text="misses a pair every time" start={l1 + 4} />
      <TrapCard y={460} num="210" text="misses one per first digit" start={l3 + 4} />
      <TrapCard y={620} num="285" text="too many: at most 220" start={l4 + 4} />
      <Show from={at(scene, 0, 0.3)} to={l1} up>
        <Boxes vals={['0', '0', '0', '0']} cx={dx} y={300} w={120} h={140} gap={16} kinds={['bad', 'bad', 'bad', 'bad']} />
        <Cross x={dx - 260} y={300} w={520} h={140} />
        <Text x={dx} y={470} w={800} size={46} weight={800} color={C.red} align="center">not a four-digit number</Text>
      </Show>
      <Show from={l1 + 4} to={l2}>
        {pairs.map((p, i) => (
          <Chip key={i} x={dx - 284 + (i % 4) * 146} y={250 + Math.floor(i / 4) * 100} w={130} h={78} text={p} cross={i === 0 && f >= at(scene, 1, 0.6)} o={ease(f, l1 + 6 + i * 2, 6)} />
        ))}
        <Text x={dx} y={470} w={800} size={46} weight={800} color={C.muted} align="center">one pair is missing</Text>
      </Show>
      <Show from={l2 + 2} to={l3}>
        {rows.map((r, i) => (
          <Chip key={i} x={dx - 340 + (i % 5) * 140} y={230 + Math.floor(i / 5) * 100} w={124} h={78} text={`${r}`} o={ease(f, at(scene, 2, 0.25 + 0.07 * i), 6)} />
        ))}
        <Show from={at(scene, 2, 0.85)} up>
          <T x={dx} y={450} tex={`= ${cl(C.red, '165')}`} size={90} center />
        </Show>
      </Show>
      <Show from={l3 + 4} to={l4}>
        {fours.map((n, i) => (
          <Chip key={i} x={dx - 330 + (i % 3) * 225} y={200 + Math.floor(i / 3) * 96} w={205} h={78} text={n} cross={i === 6 && f >= at(scene, 3, 0.55)} o={(i === 6 ? 1 : 0.45) * ease(f, l3 + 6 + i * 2, 6)} fs={48} />
        ))}
        <Text x={dx} y={510} w={800} size={44} weight={800} color={C.muted} align="center">one missing in every row</Text>
      </Show>
      <Show from={l4 + 6} up>
        <T x={dx} y={290} tex={`${cl(C.red, '285')} > 220`} size={120} center />
        <Text x={dx} y={480} w={800} size={48} weight={800} color={C.muted} align="center">at most 220</Text>
      </Show>
    </>
  );
};

const VQ = 'How many three-digit numbers have a first digit equal to the sum of the other two?';

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const filled = f >= at(scene, 1, 0.2);
  return (
    <>
      <Text x={110} y={110} w={1700} size={58} weight={800} style={fadeUp(f, 4)}>{VQ}</Text>
      <Boxes vals={filled ? ['7', '3', '4'] : ['?', '?', '?']} cx={960} y={330} w={150} h={170} gap={18} />
      <Show from={at(scene, 1, 0.2)} up>
        <T x={960} y={560} tex={`${cl(GREEN, '7')} = ${cl(VIO, '3')} + ${cl(VIO, '4')}`} size={84} center />
      </Show>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <PauseText text={VQ} />
    <Boxes vals={['7', '3', '4']} cx={500} y={440} w={120} h={140} gap={14} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const outEq = at(scene, 3, 0.02);
  return (
    <>
      <Show from={at(scene, 0, 0.1)} up>
        <Text x={140} y={125} w={420} size={50} weight={900}>first digit <span style={{ color: GREEN }}>1</span></Text>
      </Show>
      <NumCard x={560} y={120} s="110" start={at(scene, 0, 0.35)} size={66} w={210} />
      <NumCard x={800} y={120} s="101" start={at(scene, 0, 0.55)} size={66} w={210} />
      <Show from={at(scene, 0, 0.8)} up>
        <Pillbox x={1060} y={130} color={VIO} size={46}>2 ways</Pillbox>
      </Show>
      {range(9).map((i) => {
        const p = ease(f, at(scene, 1, 0.1 + 0.09 * i), 8);
        return (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 190, top: 290, width: 170, height: 220, borderRadius: 22, background: C.card, border: `4px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
            <Box x={50} y={14} v={`${i + 1}`} kind="boss" w={70} h={64} fs={44} />
            <div style={{ position: 'absolute', left: 0, top: 96, width: 162, textAlign: 'center', fontSize: 92, fontWeight: 900, color: VIO }}>{i + 2}</div>
          </div>
        );
      })}
      <Show from={at(scene, 2, 0.1)} to={outEq} up>
        <T x={140} y={590} tex={`2 + 3 + \\cdots + 10 = ${cl('#21c45d', '54')}`} size={84} />
      </Show>
      <Show from={at(scene, 3, 0.1)} up>
        <T x={140} y={548} tex={`\\dfrac{11 \\times 10}{2} = 55`} size={84} />
      </Show>
      <Show from={at(scene, 3, 0.1)} up>
        <Text x={140} y={795} w={900} size={40} weight={800} color={C.muted}>9 stars + 2 bars = 11 spots</Text>
      </Show>
      <Show from={at(scene, 3, 0.6)} up>
        <T x={860} y={590} tex={`55 - 1 = ${cl('#21c45d', '54')}`} size={84} />
        <Chip x={1010} y={700} w={190} h={70} text="000" cross fs={44} />
        <Text x={1220} y={708} w={380} size={36} weight={800} color={C.red}>not a number</Text>
      </Show>
      <Answer x={1660} y={690} value="54" start={at(scene, 2, 0.93)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = (y: number, start: number, text: React.ReactNode, color: string) => (
    <div style={{ position: 'absolute', left: 210, top: y, width: 1500, minHeight: 170, boxSizing: 'border-box', padding: '20px 40px', borderRadius: 28, background: C.card, border: `5px solid ${color}`, boxShadow: '0 8px 28px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, start, 14) }}>
      {text}
    </div>
  );
  return (
    <>
      {card(190, at(scene, 0, 0.15), <span><span style={{ color: GREEN }}>Fix</span> the first digit → <span style={{ color: VIO }}>count</span> the ways → <span style={{ color: AMB }}>add</span> the rows</span>, GREEN)}
      {card(470, at(scene, 1, 0.15), <span>or flip it: pick the last digits, <span style={{ color: GREEN }}>the first follows</span></span>, VIO)}
      <SignOff start={at(scene, 2, 0.1)} text="Check the first digit!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': Sol1Small,
  'sol1-seven': Sol1Seven,
  'sol1-table': Sol1Table,
  'sol1-add': Sol1Add,
  'sol2-flip': Sol2Flip,
  'sol2-stars': Sol2Stars,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the rule on 7340, no answer.
export const Thumb: React.FC = () => {
  const xs = [30, 190, 350, 510];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['First =', 'sum of', <span style={{ color: C.red }}>the rest?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {['7', '3', '4', '0'].map((d, i) => (
          <g key={i}>
            <rect x={xs[i]} y={110} width={140} height={170} rx={26} fill={i === 0 ? C.primarySoft : C.violetSoft} stroke={i === 0 ? GREEN : VIO} strokeWidth={8} />
            <text x={xs[i] + 70} y={200} fontSize={120} fontWeight={900} fill={i === 0 ? GREEN : VIO} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{d}</text>
          </g>
        ))}
        <path d={`M ${xs[1] + 6} 310 v 26 H ${xs[3] + 134} v -26 M ${(xs[1] + xs[3] + 140) / 2} 336 v 30`} stroke={C.muted} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={340} y={440} fontSize={96} fontWeight={900} fill={C.ink} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">3 + 4 + 0 = <tspan fill={GREEN}>7</tspan></text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
