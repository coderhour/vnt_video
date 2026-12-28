import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-divisors-multiply-to-n10';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink;
const GREEN = '#08a06f'; // pair arcs and their labels (a shade darker than brand green, for text)
const P2 = C.blue;
const P3 = C.violet;
const P5 = C.amber;
const cl = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const red = (s: string) => cl(C.red, s);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i; throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    let found = false;
    for (let k = 0; k + t.length <= ws.length && !found; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) {
        cur = k + t.length;
        found = true;
      }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const Card: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; w?: number; color?: string; size?: number; start: number; o?: number; children: React.ReactNode }> = ({ x, y, w, color = C.violet, size = 48, start, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.2, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      {children}
    </div>
  );
};

/** A pill in the normal flow (inside a card row). */
const Pill: React.FC<{ color: string; start: number; children: React.ReactNode }> = ({ color, start, children }) => {
  const f = useCurrentFrame();
  return <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 10) }}>{children}</span>;
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; o?: number }> = ({ x, y, tex, size = 60, color = INK, start, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words2: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; o?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w, size = 52, color = INK, start, o = 1, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      {children}
    </div>
  );
};

/** KaTeX parts on one baseline, each fading in at its own frame (a result shows only when it is said). */
const EqFlow: React.FC<{ parts: [string, number][]; size?: number; color?: string }> = ({ parts, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.28, whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 10) }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
const EqParts: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; o?: number }> = ({ x, y, parts, size = 56, color = INK, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
    <EqFlow parts={parts} size={size} color={color} />
  </div>
);

const CHOICES = [144, 180, 240, 336, 432];

/** The question text with highlight sweeps `m` = [smallest, n > 1, product, n^10] start frames. */
const QText: React.FC<{ m?: number[]; size: number }> = ({ m, size }) => {
  const g = (i: number) => (m ? m[i] : 1e9);
  return (
    <>
      What is the <Mark on={g(0)}>smallest</Mark> positive integer <Mark on={g(1)}>n &gt; 1</Mark> such that the <Mark on={g(2)}>product of all positive divisors</Mark> of n equals{' '}
      <Mark on={g(3)}>
        <Tex tex="n^{10}" size={size * 1.1} />
      </Mark>
      ?
    </>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; m?: number[] }> = ({ x, y, w, size, start = -20, m }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>
    <QText m={m} size={size} />
  </Card>
);

/** The five choice chips in one row. `lit(i)` = frame chip i lights up; `ring(i)` = outline colour. */
const ChoiceRow: React.FC<{ x: number; y: number; show: number; lit?: (i: number) => number; ring?: (i: number) => string | undefined; ringAt?: number; size?: number }> = ({ x, y, show, lit, ring, ringAt = 0, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, show) }}>
      {CHOICES.map((c, i) => {
        const on = lit ? ease(f, lit(i), 8) : 1;
        const rc = ring?.(i);
        const rp = rc ? ease(f, ringAt, 10) : 0;
        return (
          <div key={i} style={{ boxSizing: 'border-box', background: C.card, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, border: `6px solid ${rc && rp > 0.05 ? rc : lit && on > 0.5 ? C.primary : 'transparent'}`, opacity: 0.45 + 0.55 * on, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;

// ---------- divisor chips and pairing arcs (SVG, inside <Stage>) ----------
const DChip: React.FC<{ cx: number; cy: number; d: number; label: string | number; start: number; font?: number; stroke?: string; fill?: string; o?: number }> = ({ cx, cy, d, label, start, font = 50, stroke = '#b9c0d0', fill = '#fff', o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <g opacity={p * o} transform={`translate(0 ${(1 - p) * 14})`}>
      <circle cx={cx} cy={cy} r={d / 2} fill={fill} stroke={stroke} strokeWidth={5} />
      <text x={cx} y={cy + font * 0.35} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={font} fill={INK}>
        {label}
      </text>
    </g>
  );
};

/** Arc over a row of chips, from x1 to x2, peaking `ph` px above `top`. Draws itself from `start`. */
const Arc: React.FC<{ x1: number; x2: number; top: number; ph: number; start: number; label?: string; color?: string; w?: number; pulse?: number; dur?: number }> = ({ x1, x2, top, ph, start, label, color = C.primary, w = 8, pulse = 0, dur = 16 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const H = (ph * 4) / 3;
  return (
    <g>
      <path d={`M ${x1} ${top} C ${x1} ${top - H}, ${x2} ${top - H}, ${x2} ${top}`} fill="none" stroke={color} strokeWidth={w + pulse * 5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {label && (
        <text x={(x1 + x2) / 2} y={top - ph - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={color === C.primary ? GREEN : color} opacity={ease(f, start + dur - 4, 10)}>
          {label}
        </text>
      )}
    </g>
  );
};

const pulseAt = (f: number, a: number, b: number) => (f >= a && f < b ? Math.max(0, Math.sin(((f - a) / 20) * Math.PI)) : 0);

// ---------- the key card (n^10 -> 10 pairs -> 20 divisors) ----------
const KeyCard: React.FC<{ x: number; y: number; w: number; start: number; size: number; a?: number; b?: number; c?: number }> = ({ x, y, w, start, size, a = start, b = start, c = start }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} start={start} color={C.primary} style={{ padding: '14px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: size * 0.4, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900 }}>
        <span style={{ opacity: ease(f, a, 10) }}>
          <Tex tex="n^{10}" size={size * 1.2} />
        </span>
        <span style={{ opacity: ease(f, b, 10) }}>
          <Tex tex="\Rightarrow" size={size * 1.1} />
        </span>
        <span style={{ opacity: ease(f, b, 10) }}>10 pairs</span>
        <span style={{ opacity: ease(f, c, 10) }}>
          <Tex tex="\Rightarrow" size={size * 1.1} />
        </span>
        <span style={{ opacity: ease(f, c, 10), color: GREEN }}>20 divisors</span>
      </div>
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={130} y={140} w={1660} size={48} />
    <ChoiceRow x={130} y={355} show={-20} ring={() => C.violet} ringAt={wf(scene, 0, 'three')} />
    <Tag x={130} y={480} color={C.violet} start={wf(scene, 0, 'pass')}>
      3 pass
    </Tag>
    <Tag x={400} y={480} color={C.violet} start={wf(scene, 0, 'only')}>
      1 is right
    </Tag>
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const lit = sq(scene, 4, 'hundred hundred hundred hundred hundred');
  return (
    <Bg>
      <QCard x={130} y={140} w={1660} size={48} m={[wf(scene, 3, 'smallest'), wf(scene, 1, 'bigger'), wf(scene, 2, 'multiply'), wf(scene, 3, 'tenth')]} />
      <ChoiceRow x={130} y={355} show={-20} lit={(i) => lit[i] - 6} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0);
  const old = 1 - ease(f, l2, 12);
  const dv = sq(scene, 0, 'one two five ten', 'divisors are');
  return (
    <Bg>
      <QCard x={130} y={125} w={1660} size={48} m={[1e9, wf(scene, 2, 'bigger'), 1e9, 1e9]} />
      <ChoiceRow x={130} y={332} show={-20} />
      <div style={{ position: 'absolute', inset: 0, opacity: old }}>
        <Stage>
          <DChip cx={225} cy={525} d={130} label={10} start={wf(scene, 0, 'take')} font={64} stroke={P3} />
          {[1, 2, 5, 10].map((v, i) => (
            <DChip key={v} cx={420 + i * 160} cy={525} d={110} label={v} start={dv[i]} font={52} />
          ))}
        </Stage>
        <Tag x={1080} y={488} color={P3} start={wf(scene, 0, 'no remainder')}>
          divides with no remainder
        </Tag>
        <EqParts
          x={160}
          y={620}
          size={64}
          parts={[
            [`1 \\times 2 \\times 5 \\times 10`, wf(scene, 1, 'multiply')],
            [`= 100`, wf(scene, 1, 'one hundred')],
            [`= 10^2`, wf(scene, 1, 'squared')],
          ]}
        />
        <TexAt x={160} y={725} tex={`\\text{not } ${red('\\cancel{10^{10}}')}`} size={64} start={wf(scene, 1, 'not')} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, l2, 12) }}>
        <Stage>
          <DChip cx={225} cy={525} d={130} label={1} start={wf(scene, 2, 'only')} font={64} stroke={P3} />
        </Stage>
        <TexAt x={375} y={490} tex={`\\text{product} = 1 = 1^{10}`} size={64} start={wf(scene, 2, 'to the tenth')} />
        <Tag x={160} y={650} color={P3} start={wf(scene, 2, 'too easy')}>
          too easy, so n &gt; 1
        </Tag>
      </div>
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={110} y={150} w={1040} size={48} start={-20} />
    <ChoiceRow x={110} y={560} show={-20} size={50} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={200} w={1040} start={-20} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.32, padding: '26px 34px' }}>
      What&apos;s the smallest n &gt; 1 whose divisors multiply to <Tex tex="n^8" size={62} />?
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: pair up ----------
const X12 = (i: number) => 350 + i * 244;
const CY12 = 520;
const TOP12 = CY12 - 55 - 6;
const PEAK12 = [270, 350, 430];

const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = [1, 2, 3, 4, 6, 12];
  const l7 = at(scene, 7, 0);
  const chips = sq(scene, 1, 'one two three four six twelve', 'divisors are');
  const pul = pulseAt(f, wf(scene, 4, 'divided'), at(scene, 5, 0));
  const kc = sq(scene, 6, 'tenth ten twenty');
  return (
    <Bg>
      <Words2 x={960} y={170} w={1200} size={84} weight={900} align="center" start={wf(scene, 0, 'pair')} o={1 - ease(f, at(scene, 1, 0), 10)}>
        Pair them up!
      </Words2>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, l7, 12) }}>
        <Stage>
          {vals.map((v, i) => (
            <DChip key={v} cx={X12(i)} cy={CY12} d={110} label={v} start={chips[i]} font={52} />
          ))}
          <Arc x1={X12(0)} x2={X12(5)} top={TOP12} ph={TOP12 - PEAK12[0]} start={wf(scene, 2, 'one times')} label="= 12" pulse={pul} />
          <Arc x1={X12(1)} x2={X12(4)} top={TOP12} ph={TOP12 - PEAK12[1]} start={wf(scene, 3, 'two times')} label="= 12" pulse={pul} />
          <Arc x1={X12(2)} x2={X12(3)} top={TOP12} ph={TOP12 - PEAK12[2]} start={wf(scene, 3, 'three times')} label="= 12" pulse={pul} />
        </Stage>
        <Card x={230} y={665} w={1460} start={wf(scene, 4, 'divided')} o={1 - ease(f, at(scene, 5, 0), 10)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 50, padding: '12px 24px', whiteSpace: 'nowrap' }}>
          <Tex tex={`12 \\div 2 = 6`} size={60} />
          <Tex tex={`12 \\div 3 = 4`} size={60} />
          <span style={{ fontSize: 48, fontWeight: 800, color: GREEN, opacity: ease(f, wf(scene, 4, 'partner'), 10) }}>its partner</span>
        </Card>
        <EqParts
          x={230}
          y={655}
          size={58}
          o={1 - ease(f, at(scene, 6, 0), 10)}
          parts={[
            [`1\\cdot2\\cdot3\\cdot4\\cdot6\\cdot12`, wf(scene, 5, 'product')],
            [`= 12 \\times 12 \\times 12`, wf(scene, 5, 'twelve', 1)],
            [`= 12^3`, wf(scene, 5, 'cubed')],
          ]}
        />
        <Tag x={230} y={750} color={C.primary} start={wf(scene, 5, 'six')} o={1 - ease(f, at(scene, 6, 0), 10)}>
          6 divisors → 3 pairs
        </Tag>
        <KeyCard x={210} y={680} w={1500} start={at(scene, 6, 0.05)} size={54} a={kc[0]} b={kc[1]} c={kc[2]} />
      </div>
      {/* L7: a square has a middle divisor left over */}
      <Words2 x={960} y={175} w={1400} size={60} weight={900} align="center" start={wf(scene, 7, 'square')}>
        9 = 3 × 3 is a square
      </Words2>
      <Stage>
        {[1, 3, 9].map((v, i) => (
          <DChip key={v} cx={700 + i * 260} cy={470} d={110} label={v} start={wf(scene, 7, 'square', 0, 4 + i * 4)} font={52} stroke={v === 3 ? P5 : '#b9c0d0'} fill={v === 3 ? 'rgba(245,159,10,0.18)' : '#fff'} />
        ))}
        <Arc x1={700} x2={1220} top={470 - 61} ph={120} start={wf(scene, 7, 'one middle', 0, -10)} w={8} />
      </Stage>
      <Tag x={800} y={555} color={P5} start={wf(scene, 7, 'middle')}>
        3 left alone
      </Tag>
      <TexAt x={640} y={670} tex={`9^1 < 27 < 9^2`} size={72} start={wf(scene, 7, 'product')} />
    </Bg>
  );
};

// ---------- sol1-check: pair tiles ----------
const TX = (i: number) => 230 + i * 160;
const Tile: React.FC<{ cx: number; cy: number; a: number; b?: number; start: number; color?: string; w?: number; h?: number }> = ({ cx, cy, a, b, start, color = '#b9c0d0', w = 140, h = 150 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2 + (1 - p) * 14, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.15, opacity: p }}>
      <div>{a}</div>
      {b !== undefined && <div style={{ color: C.muted }}>{b}</div>}
    </div>
  );
};

const PairsTag: React.FC<{ x: number; y: number; n: number; start: number; verdict: number; ok: boolean; o?: number }> = ({ x, y, n, start, verdict, ok, o = 1 }) => {
  const f = useCurrentFrame();
  const v = f >= verdict;
  return (
    <Tag x={x} y={y} color={v ? (ok ? C.green : C.red) : C.violet} start={start} o={o}>
      {n} pairs{v ? (ok ? ' ✓' : ' ✗') : ''}
    </Tag>
  );
};

const STAGES: { n: number; pairs: [number, number][]; lone?: number }[] = [
  { n: 144, pairs: [[1, 144], [2, 72], [3, 48], [4, 36], [6, 24], [8, 18], [9, 16]], lone: 12 },
  { n: 180, pairs: [[1, 180], [2, 90], [3, 60], [4, 45], [5, 36], [6, 30], [9, 20], [10, 18], [12, 15]] },
  { n: 240, pairs: [[1, 240], [2, 120], [3, 80], [4, 60], [5, 48], [6, 40], [8, 30], [10, 24], [12, 20], [15, 16]] },
];

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const win = wf(scene, 5, 'works');
  const tAns = wf(scene, 5, 'choice c');
  const t144 = sq(scene, 1, 'one two three four six eight nine');
  const t180 = sq(scene, 3, 'one two three four five six nine ten twelve', 'eighty');
  const t240 = sq(scene, 4, 'one two three four five six eight ten twelve fifteen', 'next choice');
  const starts = [t144, t180, t240];
  const stageO = [1 - ease(f, l3, 12), 1 - ease(f, l4, 12), 1];
  return (
    <Bg>
      <Card x={1250} y={125} w={620} start={-20} color={C.primary} style={{ padding: '10px 24px' }}>
        <div style={{ fontSize: 52, fontWeight: 900, textAlign: 'center', whiteSpace: 'nowrap' }}>need 10 pairs</div>
      </Card>
      {/* headers */}
      <EqParts x={130} y={150} size={80} o={stageO[0]} parts={[[`144`, wf(scene, 0, 'one hundred')], [`= 12 \\times 12`, wf(scene, 0, 'is twelve')]]} />
      <Tag x={800} y={165} color={P3} start={wf(scene, 0, 'a square')} o={stageO[0]}>
        a square
      </Tag>
      <EqParts x={130} y={150} size={80} o={stageO[1] * ease(f, l3, 1) * (1 - ease(f, l4, 12))} parts={[[`180`, wf(scene, 3, 'one hundred')]]} />
      <Words2 x={130} y={160} size={64} weight={900} color={C.muted} start={wf(scene, 4, 'next choice')} o={1 - ease(f, win, 6)}>
        the next choice
      </Words2>
      <EqParts x={130} y={150} size={80} color={C.green} o={ease(f, win, 1)} parts={[[`240`, wf(scene, 5, 'two hundred forty')]]} />
      {/* tiles */}
      {STAGES.map((st, si) => (
        <div key={st.n} style={{ position: 'absolute', inset: 0, opacity: stageO[si] }}>
          {st.pairs.map(([a, b], i) => (
            <Tile key={a} cx={TX(i)} cy={520} a={a} b={b} start={starts[si][i]} color={si === 2 && f >= win ? C.green : '#b9c0d0'} />
          ))}
          {st.lone && <Tile cx={TX(7)} cy={520} a={st.lone} start={wf(scene, 2, 'twelve')} color={P5} />}
        </div>
      ))}
      <PairsTag x={230} y={700} n={7} start={wf(scene, 1, 'seven pairs')} verdict={wf(scene, 2, "doesn't")} ok={false} o={stageO[0]} />
      <PairsTag x={230} y={700} n={9} start={wf(scene, 3, 'nine pairs')} verdict={wf(scene, 3, 'so close')} ok={false} o={stageO[1] * ease(f, l3, 1)} />
      <PairsTag x={230} y={700} n={10} start={wf(scene, 5, 'ten pairs')} verdict={win} ok />
      {f >= tAns - 4 && <Confetti x={1660} y={752} start={tAns - 4} seed={7} />}
      <AnswerC x={1660} y={752} start={tAns} chime={lineEnd(scene, 5)} text="C · 240" />
      <Card x={560} y={700} w={860} start={wf(scene, 6, 'smaller')} color={C.violet} style={{ padding: '10px 26px' }}>
        <div style={{ fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', textAlign: 'center' }}>smaller n? Solution 2 → none</div>
      </Card>
    </Bg>
  );
};

const AnswerC: React.FC<{ x: number; y: number; start: number; chime: number; text: string }> = ({ x, y, start, chime, text }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x - 190, top: y - 52, width: 380, height: 104, borderRadius: 34, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${0.7 + 0.3 * p})`, opacity: p, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

// ---------- Solution 2: recipe ----------
const OptBox: React.FC<{ x: number; y: number; w: number; color: string; title: React.ReactNode; opts: string[]; start: number; optAt: number[]; ways: string; waysAt: number }> = ({ x, y, w, color, title, opts, start, optAt, ways, waysAt }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} start={start} color={color} style={{ padding: '16px 22px' }}>
      <div style={{ fontSize: 48, fontWeight: 900, color, textAlign: 'center', whiteSpace: 'nowrap' }}>{title}</div>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 14 }}>
        {opts.map((o, i) => (
          <div key={o} style={{ fontSize: 48, fontWeight: 800, border: `4px solid ${color}`, borderRadius: 16, padding: '4px 18px', opacity: ease(f, optAt[i], 8) }}>
            {o}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 52, fontWeight: 900, color, textAlign: 'center', marginTop: 12, opacity: ease(f, waysAt, 10) }}>{ways}</div>
    </Card>
  );
};

const RuleCard: React.FC<{ x?: number; y?: number; start: number }> = ({ x = 1090, y = 125, start }) => (
  <Card x={x} y={y} w={780} start={start} color={C.violet} style={{ padding: '14px 24px' }}>
    <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.25, textAlign: 'center' }}>
      for each prime:
      <br />
      <span style={{ color: C.violet }}>(times it appears + 1)</span>,
      <br />
      then multiply
    </div>
  </Card>
);

const Sol2Recipe: SceneComponent = ({ scene }) => {
  const o2 = sq(scene, 1, 'none one two three four');
  const o3 = sq(scene, 2, 'none one');
  const t5 = wf(scene, 2, 'for fives');
  return (
    <Bg>
      <TexAt x={130} y={160} tex={`240 = ${cl(P2, '2')} \\cdot ${cl(P2, '2')} \\cdot ${cl(P2, '2')} \\cdot ${cl(P2, '2')} \\cdot ${cl(P3, '3')} \\cdot ${cl(P5, '5')}`} size={68} start={wf(scene, 0, 'two hundred')} />
      <TexAt x={130} y={280} tex={`240 = ${cl(P2, '2^4')} \\cdot ${cl(P3, '3')} \\cdot ${cl(P5, '5')}`} size={74} start={wf(scene, 0, 'fourth')} />
      <OptBox x={130} y={390} w={860} color={P2} title="how many 2s?" opts={['none', 'one', 'two', 'three', 'four']} start={wf(scene, 1, 'how many')} optAt={o2} ways="5 ways" waysAt={wf(scene, 1, 'five ways')} />
      <OptBox x={1020} y={390} w={390} color={P3} title="how many 3s?" opts={['none', 'one']} start={wf(scene, 2, 'how many')} optAt={o3} ways="2 ways" waysAt={wf(scene, 2, 'two ways')} />
      <OptBox x={1440} y={390} w={400} color={P5} title="how many 5s?" opts={['none', 'one']} start={t5} optAt={[t5 + 6, t5 + 14]} ways="2 ways" waysAt={wf(scene, 2, 'two ways', 1)} />
      <EqParts
        x={130}
        y={720}
        size={68}
        parts={[
          [`5 \\times 2 \\times 2`, wf(scene, 3, 'five times')],
          [`= 20`, wf(scene, 3, 'twenty')],
        ]}
      />
      <Tag x={800} y={725} color={C.green} start={wf(scene, 3, 'ten pairs')}>
        = 10 pairs ✓
      </Tag>
      <RuleCard start={wf(scene, 4, 'rule')} y={140} />
    </Bg>
  );
};

// ---------- sol2-shapes ----------
const STRIP_Y = [220, 320, 420, 520];
const LABELS = ['20', '10 × 2', '5 × 4', '5 × 2 × 2'];

const Sol2Shapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l7 = at(scene, 7, 0);
  const l8 = at(scene, 8, 0);
  const win = ease(f, wf(scene, 7, 'two hundred forty'), 14);
  const cards = wf(scene, 0, 'four ways');
  const FORMULAS: [string, number][][] = [
    [[`${cl(P2, '2^{19}')}`, wf(scene, 1, 'nineteenth')], [`> 500{,}000`, wf(scene, 1, 'more than')]],
    [[`${cl(P2, '2^9')}`, wf(scene, 2, 'nine')], [`\\cdot\\;${cl(P3, '3')}`, wf(scene, 2, 'three')], [`= 512 \\times 3 = 1536`, wf(scene, 2, 'one thousand')]],
    [[`${cl(P2, '2^4')}`, wf(scene, 3, 'two appears')], [`\\cdot\\;${cl(P3, '3^3')}`, wf(scene, 3, 'three appears')], [`= 16 \\times 27`, wf(scene, 3, 'sixteen')], [`= 432`, wf(scene, 3, 'four hundred')]],
    [[`${cl(P2, '2^4')}`, wf(scene, 4, 'two appears')], [`\\cdot\\;${cl(P3, '3')} \\cdot ${cl(P5, '5')}`, wf(scene, 4, 'three and five')], [`= 16 \\times 15`, wf(scene, 4, 'once each')], [`= 240`, wf(scene, 4, 'two hundred forty')]],
  ];
  return (
    <Bg>
      <Words2 x={120} y={135} size={52} start={wf(scene, 0, 'four ways')}>
        ways to split 20
      </Words2>
      <Words2 x={600} y={135} size={52} color={C.violet} start={wf(scene, 1, 'appears')}>
        times it appears = factor − 1
      </Words2>
      {STRIP_Y.map((y, i) => {
        const isWin = i === 3;
        const dim = isWin ? 1 : 1 - 0.65 * ease(f, l7, 14);
        return (
          <div key={i} style={{ opacity: dim }}>
            <Card x={120} y={y} w={420} start={cards + i * 8} color={isWin && win > 0.3 ? C.green : undefined} style={{ height: 96, padding: '0 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, boxShadow: isWin && win > 0.3 ? '0 0 0 10px rgba(33,196,93,0.25)' : undefined }}>
              {LABELS[i]}
            </Card>
            <EqParts x={600} y={y + 10} size={56} parts={FORMULAS[i]} />
          </div>
        );
      })}
      <Tag x={1060} y={STRIP_Y[0] + 14} color={C.red} start={wf(scene, 1, 'huge')} o={1 - 0.65 * ease(f, l7, 14)}>
        huge!
      </Tag>
      {/* L5-L6: swapping the powers */}
      <div style={{ opacity: 1 - ease(f, l7, 10) }}>
        <Tag x={130} y={640} color={P2} start={wf(scene, 5, 'why')}>
          biggest power on 2?
        </Tag>
        <TexAt x={760} y={640} tex={`2^4 \\cdot 3^3 \\to 3^4 \\cdot 2^3`} size={58} start={wf(scene, 5, 'swap')} />
        <EqParts
          x={130}
          y={725}
          size={58}
          parts={[
            [`3^4 \\cdot 2^3 = 81 \\times 8`, wf(scene, 6, 'three to the fourth')],
            [`= 648`, wf(scene, 6, 'six hundred')],
            [red(`> 432`), wf(scene, 6, 'bigger')],
          ]}
        />
      </div>
      {/* L7: sort */}
      <EqParts x={130} y={650} size={68} o={1 - ease(f, l8, 10)} parts={[[`240 < 432 < 1536 < 2^{19}`, wf(scene, 7, 'smallest')]]} />
      <Tag x={1150} y={655} color={C.green} size={52} start={wf(scene, 7, 'choice c')} o={1 - ease(f, l8, 10)}>
        smallest: C
      </Tag>
      <Sequence from={lineEnd(scene, 7)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {/* L8: when? */}
      <Card x={420} y={650} w={1080} start={wf(scene, 8, 'when')} color={C.violet} style={{ textAlign: 'center', padding: '12px 24px' }}>
        <div style={{ fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>Too big to list? Try every split</div>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Letter: React.FC<{ l: string; n: number }> = ({ l, n }) => (
  <>
    <span style={{ background: C.red, color: '#fff', borderRadius: 14, padding: '0 16px' }}>{l}</span>
    {n}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l6 = at(scene, 6, 0);
  const dimmed = 1 - 0.88 * ease(f, l6, 14);
  const head: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 900 };
  const tiles144 = range(7).map((i) => wf(scene, 5, 'seven pairs') + i * 3);
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: dimmed }}>
        {/* D */}
        <Card x={100} y={120} w={860} start={wf(scene, 0, 'choice d')} color={C.red} style={{ height: 380, padding: '8px 28px' }}>
          <div style={head}>
            <Letter l="D" n={336} />
            <Pill color={C.green} start={wf(scene, 0, 'twenty divisors')}>
              ✓ 20 divisors
            </Pill>
          </div>
          <div style={{ marginTop: 6 }}>
            <EqFlow parts={[[`336 = 2^4`, wf(scene, 1, 'sixteen')], [`\\cdot\\;3`, wf(scene, 1, 'three')], [`\\cdot\\;${red('7')}`, wf(scene, 1, 'seven')]]} size={58} />
          </div>
          <div style={{ marginTop: 4 }}>
            <EqFlow parts={[[`240 = 2^4 \\cdot 3`, wf(scene, 1, 'skipped')], [`\\cdot\\;${cl(P5, '5')}`, wf(scene, 1, 'five')]]} size={58} />
          </div>
          <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 24 }}>
            <Pill color={C.red} start={wf(scene, 1, 'five')}>
              skipped 5
            </Pill>
            <EqFlow parts={[[red(`336 > 240`), wf(scene, 1, 'five', 0, 10)]]} size={58} />
          </div>
        </Card>
        {/* E */}
        <Card x={990} y={120} w={830} start={wf(scene, 2, 'choice e')} color={C.red} style={{ height: 380, padding: '8px 28px' }}>
          <div style={head}>
            <Letter l="E" n={432} />
            <Pill color={C.green} start={wf(scene, 2, 'passes')}>
              ✓ 20 divisors
            </Pill>
          </div>
          <div style={{ marginTop: 10 }}>
            <EqFlow parts={[[red(`432 > 240`), wf(scene, 2, 'bigger')]]} size={62} />
          </div>
          <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 20 }}>
            <Pill color={P3} start={wf(scene, 3, 'five times four')}>
              5 × 4 used
            </Pill>
            <Pill color={C.red} start={wf(scene, 3, 'missed')}>
              missed 5 × 2 × 2
            </Pill>
          </div>
        </Card>
        {/* B */}
        <Card x={100} y={510} w={600} start={wf(scene, 4, 'choice b')} color={C.red} style={{ height: 332, padding: '8px 28px' }}>
          <div style={head}>
            <Letter l="B" n={180} />
            <span style={{ fontSize: 48, fontWeight: 800, opacity: ease(f, wf(scene, 4, 'eighteen'), 10) }}>18 divisors</span>
          </div>
          <div style={{ marginTop: 4 }}>
            <EqFlow parts={[[`9 \\text{ pairs} \\to 180^9`, wf(scene, 4, 'nine pairs')]]} size={58} />
          </div>
          <div style={{ marginTop: 10 }}>
            <Pill color={C.red} start={wf(scene, 4, 'one pair short')}>
              one pair short
            </Pill>
          </div>
        </Card>
        {/* A */}
        <Card x={730} y={510} w={1090} start={wf(scene, 5, 'choice a')} color={C.red} style={{ height: 332, padding: '8px 28px' }}>
          <div style={head}>
            <Letter l="A" n={144} />
            <Pill color={C.red} start={wf(scene, 5, 'fifteen')}>
              15 divisors
            </Pill>
          </div>
        </Card>
        {STAGES[0].pairs.map(([a, b], i) => (
          <Tile key={a} cx={830 + i * 128} cy={672} a={a} b={b} start={tiles144[i]} color={C.green} w={112} h={128} />
        ))}
        <Tile cx={830 + 7 * 128} cy={672} a={12} start={wf(scene, 5, 'twelve')} color={P5} w={112} h={128} />
        <EqParts
          x={780}
          y={746}
          size={56}
          parts={[
            [`144^7 \\times 12`, wf(scene, 5, 'seven pairs')],
            [red(`\\neq 144^{10}`), wf(scene, 5, 'alone')],
          ]}
        />
      </div>
      <Card x={290} y={320} w={1340} start={l6 + 6} color={C.violet} style={{ textAlign: 'center', padding: '30px 34px' }}>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.25 }}>
          Smallest?
          <br />
          One that works isn&apos;t enough.
          <br />
          <span style={{ color: C.violet }}>Try every split!</span>
        </div>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={190} y={330} w={1540} start={at(scene, 0, 0.05)} color={C.violet} style={{ whiteSpace: 'nowrap', fontSize: 58, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '34px 40px' }}>
      Smallest n &gt; 1 whose divisors multiply to <Tex tex="n^8" size={74} />?
    </Card>
  </Bg>
);

// ---------- variant-answer ----------
const VSTRIP_Y = [270, 380, 490, 600, 710];
const VLABELS = ['16', '8 × 2', '4 × 4', '2 × 2 × 2 × 2', '4 × 2 × 2'];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kr = [wf(scene, 0, 'eighth'), wf(scene, 0, 'eight pairs'), wf(scene, 0, 'sixteen divisors')];
  const labelAt = [wf(scene, 1, 'sixteen'), wf(scene, 2, 'eight times two'), wf(scene, 3, 'four times four'), wf(scene, 4, 'all twos'), wf(scene, 5, 'four times two times two')];
  const winAt = wf(scene, 6, 'smallest');
  const win = ease(f, winAt, 12);
  const FORMULAS: [string, number][][] = [
    [[cl(P2, '2^{15}'), wf(scene, 1, 'fifteenth')], [`> 30{,}000`, wf(scene, 1, 'more than')]],
    [[cl(P2, '2^7'), wf(scene, 2, 'seventh')], [`\\cdot\\;${cl(P3, '3')}`, wf(scene, 2, 'times three')], [`= 384`, wf(scene, 2, 'hundred')]],
    [[cl(P2, '2^3'), wf(scene, 3, 'two cubed')], [`\\cdot\\;${cl(P3, '3^3')}`, wf(scene, 3, 'three cubed')], [`= 216`, wf(scene, 3, 'hundred')]],
    [[`2 \\cdot 3 \\cdot 5 \\cdot 7`, wf(scene, 4, 'two times three')], [`= 210`, wf(scene, 4, 'two hundred')]],
    [[cl(P2, '2^3'), wf(scene, 5, 'two cubed')], [`\\cdot\\;${cl(P3, '3')} \\cdot ${cl(P5, '5')}`, wf(scene, 5, 'times three')], [`= 120`, wf(scene, 5, 'one hundred twenty')]],
  ];
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 130, top: 128, display: 'flex', alignItems: 'center', gap: 28, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ opacity: ease(f, kr[0], 10) }}>
          <Tex tex="n^8" size={80} />
        </span>
        <span style={{ opacity: ease(f, kr[1], 10) }}>
          <Tex tex="\Rightarrow" size={70} /> 8 pairs
        </span>
        <span style={{ opacity: ease(f, kr[2], 10) }}>
          <Tex tex="\Rightarrow" size={70} /> <span style={{ color: GREEN }}>16 divisors</span>
        </span>
      </div>
      {VSTRIP_Y.map((y, i) => {
        const isWin = i === 4;
        return (
          <div key={i} style={{ opacity: isWin ? 1 : 1 - 0.5 * win }}>
            <Card x={120} y={y} w={430} start={labelAt[i]} color={isWin && win > 0.3 ? C.green : undefined} style={{ height: 96, padding: '0 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: isWin && win > 0.3 ? '0 0 0 10px rgba(33,196,93,0.25)' : undefined }}>
              {VLABELS[i]}
            </Card>
            <EqParts x={600} y={y + 10} size={56} parts={FORMULAS[i]} />
          </div>
        );
      })}
      <Tag x={1050} y={VSTRIP_Y[0] + 14} color={C.red} start={wf(scene, 1, 'huge')} o={1 - 0.5 * win}>
        huge!
      </Tag>
      <Tag x={1210} y={VSTRIP_Y[3] + 12} color={P5} start={wf(scene, 6, 'four primes')}>
        4 primes, not smallest
      </Tag>
      {win > 0.4 && (
        <div style={{ position: 'absolute', left: 1130, top: VSTRIP_Y[4] + 12, width: 72, height: 72, borderRadius: 36, background: C.green, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: win }}>
          ✓
        </div>
      )}
      <Sequence from={lineEnd(scene, 5)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </Bg>
  );
};

// ---------- recap ----------
const MiniPairs: React.FC = () => (
  <svg width={250} height={170} viewBox="0 0 250 170">
    {range(6).map((i) => (
      <circle key={i} cx={22 + i * 41} cy={130} r={16} fill="#fff" stroke="#b9c0d0" strokeWidth={4} />
    ))}
    {[
      [0, 5, 100],
      [1, 4, 70],
      [2, 3, 40],
    ].map(([a, b, h]) => (
      <path key={a} d={`M ${22 + a * 41} 112 C ${22 + a * 41} ${112 - h * 1.33}, ${22 + b * 41} ${112 - h * 1.33}, ${22 + b * 41} 112`} fill="none" stroke={C.primary} strokeWidth={6} strokeLinecap="round" />
    ))}
  </svg>
);

const RecapRow: React.FC<{ y: number; start: number; icon: React.ReactNode; children: React.ReactNode }> = ({ y, start, icon, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, height: 190, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 40, padding: '0 44px', ...fadeUp(f, start) }}>
      <div style={{ width: 250, display: 'flex', justifyContent: 'center' }}>{icon}</div>
      <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.2, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = sq(scene, 1, 'tenth ten twenty');
  return (
    <Bg>
      <RecapRow y={160} start={wf(scene, 0, 'divisors pair')} icon={<MiniPairs />}>
        Divisors pair up: each pair = n
      </RecapRow>
      <RecapRow y={385} start={k[0] - 6} icon={<Tex tex="n^{10}" size={84} />}>
        <span style={{ opacity: ease(f, k[1], 10), display: 'flex', alignItems: 'center', gap: 22 }}>
          <Tex tex="\Rightarrow" size={56} /> 10 pairs
        </span>
        <span style={{ opacity: ease(f, k[2], 10), display: 'flex', alignItems: 'center', gap: 22 }}>
          <Tex tex="\Rightarrow" size={56} /> <span style={{ color: GREEN }}>20 divisors</span>
        </span>
      </RecapRow>
      <RecapRow y={610} start={wf(scene, 1, 'try every')} icon={<Tex tex="20" size={90} />}>
        <span style={{ fontSize: 52 }}>Try every split, keep the smallest</span>
      </RecapRow>
      <SignOff start={at(scene, 2, 0.1)} text="Try the variant again!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pairs': Sol1Pairs,
  'sol1-check': Sol1Check,
  'sol2-recipe': Sol2Recipe,
  'sol2-shapes': Sol2Shapes,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: the six divisors of 12 with three pairing arcs (no 240, no answer) ----------
export const Thumb: React.FC = () => {
  const x = (i: number) => 70 + i * 104;
  const top = 430 - 42 - 4;
  const arcs: [number, number, number][] = [
    [0, 5, 300],
    [1, 4, 215],
    [2, 3, 130],
  ];
  return (
    <ThumbFrame
      chip="AMC 10 Practice"
      lines={[
        '3 Pass.',
        <span key="b">
          1 <span style={{ color: C.red }}>Wins.</span>
        </span>,
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Tex tex={`\\text{product} = n^{10}\\,?`} size={64} />
        <svg viewBox="0 0 640 480" style={{ width: 640, height: 480 }}>
          {arcs.map(([a, b, h]) => (
            <path key={a} d={`M ${x(a)} ${top} C ${x(a)} ${top - h * 1.333}, ${x(b)} ${top - h * 1.333}, ${x(b)} ${top}`} fill="none" stroke={C.primary} strokeWidth={10} strokeLinecap="round" />
          ))}
          {[1, 2, 3, 4, 6, 12].map((v, i) => (
            <g key={v}>
              <circle cx={x(i)} cy={430} r={42} fill="#fff" stroke="#b9c0d0" strokeWidth={5} />
              <text x={x(i)} y={430 + 16} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={INK}>
                {v}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </ThumbFrame>
  );
};
