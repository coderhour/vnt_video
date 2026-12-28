import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { type Pt, Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import { DK, G0, GOLD, Links, Oct, P8, P9, RED, Rope, Tok, XMark, pts, pulse, type Geo } from './oct';
import { Card, ChoiceChip, Eq, EqRev, MarkIcon, Reveal, SLUG, Say, Tag, TICK } from './parts';
import WORDS from './words.json';

export { SLUG };

const GRN = C.primary;
const VIO = C.violet;
const PX = 1010;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame where `phrase` is spoken in line i (words.json; hyphenated words stay whole). `w` = which word of the phrase. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(' ');
  const k = ws.findIndex((_, j) => toks.every((t, m) => ws[j + m]?.[0] === t));
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return s.lines[i].from + ws[k + w][1];
};
/** Just after the last spoken word of line i: answer chimes go here. */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return s.lines[i].from + ws[ws.length - 1][1] + 14;
};

const CHOICES = ['8', '16', '24', '32', '48'];

/** Choice row; `hl` = [index, frame] turns that choice green from the frame on. */
const CRow: React.FC<{ x: number; y: number; size?: number; gap?: number; pulseAt?: (i: number) => number; hl?: [number, number]; start?: number }> = ({ x, y, size = 48, gap = 14, pulseAt, hl, start = -5 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const pu = pulseAt ? ease(f, pulseAt(i), 6) * (1 - ease(f, pulseAt(i) + 8, 14)) : 0;
        const on = hl && hl[0] === i ? ease(f, hl[1], 10) : 0;
        return (
          <div key={i} style={{ background: on > 0.05 ? `rgba(33,196,93,${0.18 + 0.2 * on})` : C.card, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: on > 0.05 ? `4px solid ${C.green}` : pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent', transform: `scale(${1 + 0.08 * pu + 0.06 * on})` }}>
            <span style={{ color: C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Highlight that never reflows the text (no bold, no padding). */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ m?: number }> = ({ m = 1e6 }) => (
  <Card x={980} y={115} w={900} start={-20} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.22, padding: '16px 28px' }}>
    Three of the eight corners of a regular octagon are chosen to form a triangle. How many such triangles have <Hl on={m}>no side that is also a side of the octagon</Hl>?
  </Card>
);
const QY = 430; // choices row under the question card

/** Right-panel row of kid copies that slide out of the polygon. */
const RowToks: React.FC<{ P: Pt[]; idx: number[]; rx: (j: number) => number; ry: number; slideAt: number; o?: number; r0: number; r: number }> = ({ P, idx, rx, ry, slideAt, o = 1, r0, r }) => {
  const f = useCurrentFrame();
  if (o < 0.01 || f < slideAt) return null;
  return (
    <Stage>
      {idx.map((k, j) => {
        const p = ease(f, slideAt + j * 4, 24);
        return <Tok key={k} x={P[k][0] + (rx(j) - P[k][0]) * p} y={P[k][1] + (ry - P[k][1]) * p} r={r0 + (r - r0) * p} num={k + 1} o={o} />;
      })}
    </Stage>
  );
};
/** Red gap marks between neighbouring row tokens. */
const Gaps: React.FC<{ count: number; rx: (j: number) => number; ry: number; r: number; starts: number[]; o?: number }> = ({ count, rx, ry, r, starts, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {range(count).map((j) => {
        const p = ease(f, starts[j], 10);
        if (p <= 0 || o <= 0) return null;
        const a = rx(j) + r + 4;
        const b = rx(j + 1) - r - 4;
        return <line key={j} x1={a} y1={ry} x2={a + (b - a) * p} y2={ry} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={o} />;
      })}
    </Stage>
  );
};

const ring = (f: number, s: number) => (f >= s ? GOLD : undefined);
const PairChip: React.FC<{ x: number; y: number; start: number; end?: number; a: number; b: number }> = ({ x, y, start, end, a, b }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 210, textAlign: 'center', background: C.card, borderRadius: 22, padding: '8px 0', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {a} &amp; {b}
    </div>
  );
};
const BadgeN: React.FC<{ x: number; y: number; start: number; end?: number; text: string }> = ({ x, y, start, end, text }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={34 * (0.7 + 0.3 * o)} fill={GRN} />
      <text x={x} y={y + 2} fontSize={48} fontWeight={800} fill="#fff" textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const red = wt(scene, 0, 'octagon') + 4;
  const p = ease(f, 8, 24);
  const o = 1 - ease(f, red + 26, 10);
  const loose = [wt(scene, 0, 'can'), wt(scene, 0, 'dodge'), wt(scene, 0, 'every')];
  const [a, b] = P8;
  return (
    <Bg>
      <Oct
        kids={() => ({ s: 0 })}
        over={
          <>
            <g opacity={o}>
              <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={f >= red ? RED : GOLD} strokeWidth={f >= red ? 18 : 12} strokeLinecap="round" />
              {f >= red && <XMark x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2} r={30} />}
            </g>
            {[0, 3, 5].map((k, j) => <Tok key={k} x={P8[k][0]} y={P8[k][1]} r={26} fill={GOLD} s={pop(f, loose[j])} glow={pulse(f, loose[j])} />)}
          </>
        }
      />
      <Say x={PX} y={270} start={wt(scene, 0, 'pick') - 10} size={84} weight={900}>Pick 3 corners</Say>
      <Say x={PX} y={400} start={wt(scene, 0, 'dodge')} size={84} weight={900} color={RED}>Dodge every edge?</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = wt(scene, 1, 'eight corners');
  const sides = wt(scene, 2, 'a side of');
  const ph = ['eight', 'sixteen', 'twenty-four', 'thirty-two', 'forty-eight'];
  return (
    <Bg>
      <Oct kids={(i) => ({ s: 0.45, glow: pulse(f, c0 + i * 4) })} under={<Links sides={range(8).map((i) => [i, ease(f, sides + i * 2, 10)] as [number, number])} o={1 - ease(f, at(scene, 3), 12)} />} />
      <QCard m={wt(scene, 2, 'no side')} />
      <CRow x={980} y={QY} pulseAt={(i) => wt(scene, 3, ph[i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k0 = wt(scene, 0, 'eight kids');
  const r0 = wt(scene, 0, 'three of');
  const t1 = wt(scene, 1, 'triangle');
  const t1b = wt(scene, 1, 'neighbors');
  const e1 = at(scene, 2);
  const t2 = wt(scene, 2, 'three kids');
  const ok = wt(scene, 2, 'side by side');
  return (
    <Bg>
      <Oct
        kids={(i) => ({ s: 0.45 + 0.55 * pop(f, k0 + i * 3) })}
        under={
          <>
            <Rope P={P8} tri={[0, 3, 5]} p={ease(f, r0, 26)} o={1 - ease(f, at(scene, 1) - 6, 10)} />
            <Rope P={P8} tri={[0, 1, 4]} p={ease(f, t1, 24)} o={1 - ease(f, e1, 10)} bad={[{ e: 0, p: ease(f, t1b, 12) }]} />
            <Rope P={P8} tri={[0, 3, 5]} p={ease(f, t2, 26)} />
          </>
        }
      />
      <QCard />
      <CRow x={980} y={QY} />
      <Tag x={980} y={570} start={r0} end={at(scene, 1)} color={DK} size={48}>3 kids hold a rope</Tag>
      <Tag x={980} y={570} start={t1b} end={e1 + 10} color={RED} size={48}>neighbors = shares a side</Tag>
      <Tag x={980} y={570} start={t2} color={GRN} size={48}>3 kids, no two side by side</Tag>
      <MarkIcon ok start={ok} size={64} x={1790} y={576} />
    </Bg>
  );
};

// ---------- pause scenes: the ring sits inside the polygon, so question, choices and figure all stay ----------
const Ring: React.FC<{ scene: Scene }> = ({ scene }) => <Countdown scene={scene} seconds={5} x={600} y={515} tick={TICK} label="" />;
const PauseSay: React.FC<{ y: number }> = ({ y }) => <Say x={980} y={y} start={0} size={72} weight={900}>Pause &amp; try it<span style={{ color: GRN }}>!</span></Say>;
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Oct />
    <QCard />
    <CRow x={980} y={QY} />
    <Ring scene={scene} />
    <PauseSay y={610} />
  </Bg>
);

// ---------- solution 1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const k1 = wt(scene, 0, 'kid one');
  const out = wt(scene, 1, 'kids two and eight');
  const leave = wt(scene, 1, 'that leaves');
  const slide = wt(scene, 2, 'in a row');
  const RX = (j: number) => 1090 + j * 130;
  const RY = 285;
  const keep = wt(scene, 7, 'all eight') - 6; // the count of 6 stays up 2 s
  const rowO = 1 - ease(f, keep, 10);
  const pairs: [number, number][] = [[2, 4], [2, 5], [2, 6], [3, 5], [3, 6], [4, 6]];
  const phr = [[3, 'three and five'], [3, 'three and six'], [3, 'three and seven'], [4, 'four and six'], [4, 'four and seven'], [4, 'five and seven']] as const;
  const ps = phr.map(([li, ph]) => wt(scene, li, ph));
  const pe = wt(scene, 5, 'five kids') - 6;
  const gaps = [3, 4, 5, 6].map((_, j) => wt(scene, 6, 'neighbor pairs') + j * 7);
  const bd = wt(scene, 7, 'each kid');
  const l8 = t(8);
  const ansAt = wt(scene, 10, 'sixteen');
  const flash = (k: number) => {
    const s = ps[k];
    return f >= s && f < s + 40 ? { p: ease(f, s, 8), o: 1 - ease(f, s + 28, 10) } : null;
  };
  const triOn = wt(scene, 8, 'each triangle');
  const kidsRing = (i: number) => {
    if (i !== 0 && i !== 3 && i !== 5) return undefined;
    const s = triOn + 8 + [0, 3, 5].indexOf(i) * 16;
    return f >= s && f < t(9) ? GOLD : undefined;
  };
  return (
    <Bg>
      <Oct
        numAt={2}
        kids={(i) => {
          const cross = (i === 1 || i === 7) && f >= out && f < t(7);
          const glow = i >= 2 && i <= 6 && f >= leave && f < slide + 40 ? pulse(f, leave + (i - 2) * 4) : 0;
          return { cross, glow, ring: f >= t(7) ? kidsRing(i) : i === 0 && f >= k1 ? GOLD : undefined };
        }}
        under={
          <>
            <Links sides={[[0, ease(f, out, 10)], [7, ease(f, out, 10)]]} o={1 - ease(f, t(2), 10)} />
            {range(6).map((k) => {
              const fl = flash(k);
              return fl ? <Rope key={k} P={P8} tri={[0, pairs[k][0], pairs[k][1]]} p={fl.p} o={fl.o} /> : null;
            })}
            <Rope P={P8} tri={[0, 3, 5]} p={ease(f, triOn, 24)} o={1 - ease(f, wt(scene, 9, 'three'), 10)} />
          </>
        }
        over={
          <Stage>
            {range(8).map((i) => (
              <BadgeN key={i} x={P8[i][0] + (G0.cx - P8[i][0]) * 0.24} y={P8[i][1] + (G0.cy - P8[i][1]) * 0.24} start={bd + i * 6} end={l8} text="6" />
            ))}
          </Stage>
        }
      />
      <RowToks P={P8} idx={[2, 3, 4, 5, 6]} rx={RX} ry={RY} slideAt={slide} o={rowO} r0={34} r={46} />
      <Gaps count={4} rx={RX} ry={RY} r={46} starts={gaps} o={rowO} />
      <Tag x={1000} y={125} start={wt(scene, 2, 'five kids')} end={keep} color={DK} size={48}>5 kids</Tag>
      <Tag x={1225} y={125} start={wt(scene, 2, 'two of')} end={keep} color={VIO} size={48}>need 2, not neighbors</Tag>
      <Tag x={1000} y={345} start={gaps[0]} end={keep} color={RED} size={48}>4 neighbor pairs</Tag>
      <Tag x={1000} y={165} start={out} end={t(2)} color={RED} size={48}>neighbors: 2 and 8</Tag>
      <Tag x={1000} y={265} start={leave} end={t(2)} color={GRN} size={48}>left: 3 to 7</Tag>
      {range(6).map((k) => (
        <PairChip key={k} x={1010 + (k % 3) * 240} y={k < 3 ? 380 : 490} start={ps[k]} end={pe} a={pairs[k][0] + 1} b={pairs[k][1] + 1} />
      ))}
      <Tag x={1010} y={610} start={wt(scene, 4, 'six pairs')} end={pe} color={GRN} size={50}>6 pairs</Tag>
      <EqRev x={PX} y={440} start={pe + 6} revAt={wt(scene, 5, 'twenty')} end={keep} pre="5 \times 4 =" post="20" size={60} />
      <Say x={PX + 390} y={446} start={wt(scene, 5, 'each pair')} end={keep} size={48} color={VIO}>each pair twice</Say>
      <EqRev x={PX} y={545} start={wt(scene, 5, 'so ten')} revAt={wt(scene, 5, 'ten pairs')} end={keep} pre="20 \div 2 =" post="10" size={60} />
      <Say x={PX + 420} y={551} start={wt(scene, 5, 'ten pairs')} end={keep} size={48} color={C.muted}>pairs</Say>
      <EqRev x={PX} y={650} start={wt(scene, 6, 'ten minus')} revAt={wt(scene, 6, 'six again')} end={keep} pre="10 - 4 =" post="6" size={60} />
      <Tag x={1410} y={650} start={wt(scene, 7, 'six of')} end={l8} color={GRN} size={48}>kid 1: 6 triangles</Tag>
      <Tag x={1410} y={755} start={bd} end={l8} color={VIO} size={48}>every kid: 6</Tag>
      <EqRev x={PX} y={170} start={wt(scene, 8, 'eight kids')} revAt={wt(scene, 8, 'forty-eight')} pre="8 \times 6 =" post="48" size={64} />
      <Tag x={1000} y={290} start={wt(scene, 8, 'three kids')} color={DK} size={48}>3 kids per triangle</Tag>
      <Tag x={1000} y={385} start={wt(scene, 8, 'counted it')} color={VIO} size={48}>so counted 3 times</Tag>
      <EqRev x={PX} y={520} start={wt(scene, 9, 'forty-eight')} revAt={ansAt} pre="48 \div 3 =" post="16" size={64} postColor={C.green} />
      <CRow x={1000} y={700} start={t(9)} hl={[1, ansAt]} />
      <Confetti x={1690} y={520} start={ansAt} seed={7} />
      <Reveal x={1690} y={520} value="16" start={ansAt} chimeAt={lineEnd(scene, 10)} />
    </Bg>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const l3 = t(3);
  const cardO = 1 - ease(f, l3, 10);
  const rowsY = [210, 315, 420];
  const labels = ['2 sides', '1 side', '3 sides'];
  const tb = wt(scene, 3, 'sort');
  const l4a = wt(scene, 4, 'two sides');
  const hop0 = wt(scene, 4, 'middle kid');
  const k = f < hop0 ? 0 : Math.min(7, Math.floor((f - hop0) / 11));
  const tri: [number, number, number] = [(k + 7) % 8, k, (k + 1) % 8];
  const l5 = t(5);
  const l6 = t(6);
  const l7 = t(7);
  const e5 = wt(scene, 5, 'both ends');
  const e5b = wt(scene, 5, 'outside neighbors');
  const cell = (y: number, text: string, start: number) => (
    <Say x={1500} y={y + 4} start={start} size={56} weight={900} color={text === '—' ? C.muted : DK}>{text}</Say>
  );
  return (
    <Bg>
      <Oct
        kids={(i) => {
          const showHop = f >= l4a && f < l5;
          const hop = showHop && f >= hop0;
          return {
            ring: hop && i === k ? GOLD : hop && i < k ? GOLD : undefined,
            ringO: hop && i < k ? 0.3 : 1,
            cross: (f >= l5 && f < l7 && ((f >= e5 && (i === 0 || i === 1)) || (f >= e5b && (i === 7 || i === 2)))) || undefined,
            glow: f >= l6 && f < l7 && i >= 3 && i <= 6 ? pulse(f, l6 + (i - 3) * 6) : 0,
          };
        }}
        under={
          <>
            <Links sides={[[0, ease(f, wt(scene, 5, 'eight sides'), 12)]]} o={f >= l5 && f < l7 ? 1 : 0} />
            <Rope P={P8} tri={tri} p={ease(f, l4a, 24)} o={(1 - ease(f, l5, 10)) * ease(f, l4a, 6)} bad={[{ e: 0, p: ease(f, wt(scene, 4, 'two sides') + 12, 10) }, { e: 1, p: ease(f, wt(scene, 4, 'two sides') + 18, 10) }]} />
            <Rope P={P8} tri={[0, 1, 2]} p={ease(f, wt(scene, 7, 'three corners'), 24)} o={(1 - ease(f, t(8), 10))} bad={[{ e: 0, p: ease(f, wt(scene, 7, 'three corners') + 24, 10) }, { e: 1, p: ease(f, wt(scene, 7, 'three corners') + 30, 10) }, { e: 2, p: 0 }]} />
          </>
        }
        over={f >= wt(scene, 7, "can't happen") && f < t(8) ? <XMark x={(P8[0][0] + P8[2][0]) / 2} y={(P8[0][1] + P8[2][1]) / 2 + 6} r={26} /> : null}
      />
      {/* plan + counting rows */}
      <Card x={1000} y={130} w={880} start={wt(scene, 0, 'count every')} end={l3} color={VIO} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '14px 30px' }}>
        all triangles <span style={{ color: RED }}>−</span> bad ones
        <div style={{ fontSize: 48, color: C.muted, fontWeight: 700 }}>bad = uses a side</div>
      </Card>
      <div style={{ opacity: cardO }}>
        <EqRev x={PX} y={310} start={wt(scene, 1, 'eight times')} revAt={wt(scene, 1, 'three hundred thirty-six')} pre="8 \times 7 \times 6 =" post="336" size={60} />
        <Say x={PX} y={414} start={wt(scene, 1, 'eight times')} end={t(2)} size={48} color={C.muted}>8 choices, then 7, then 6</Say>
        <EqRev x={PX} y={410} start={wt(scene, 2, 'three times two')} revAt={wt(scene, 2, 'one')} pre="3 \times 2 \times 1 =" post="6" size={60} />
        <EqRev x={PX} y={520} start={wt(scene, 2, 'over six')} revAt={wt(scene, 2, 'fifty-six')} pre="\dfrac{336}{6} =" post="56" size={60} />
      </div>
      <Tag x={1000} y={745} start={wt(scene, 2, 'fifty-six')} end={t(9)} color={DK} size={48}>56 triangles in all</Tag>
      {/* sorting table */}
      <Say x={1040} y={140} start={tb} size={48} color={C.muted}>sides used</Say>
      <Say x={1480} y={140} start={tb} size={48} color={C.muted}>how many</Say>
      {rowsY.map((y, i) => (
        <Card key={i} x={1000} y={y} w={780} start={tb + 6 + i * 8} style={{ height: 86, padding: '0 30px', display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 800 }}>
          {labels[i]}
        </Card>
      ))}
      {cell(rowsY[0], '8', wt(scene, 4, 'eight triangles'))}
      {cell(rowsY[1], '32', wt(scene, 6, 'thirty-two'))}
      {cell(rowsY[2], '—', wt(scene, 7, "can't happen"))}
      {/* L5-L7 */}
      <Tag x={1000} y={560} start={wt(scene, 5, 'eight sides')} end={l6} color={RED} size={48}>8 sides</Tag>
      <EqRev x={PX} y={560} start={wt(scene, 6, 'eight minus')} revAt={wt(scene, 6, 'four and')} end={l7} pre="8 - 4 =" post="4" size={60} />
      <EqRev x={1420} y={560} start={wt(scene, 6, 'eight times four')} revAt={wt(scene, 6, 'thirty-two')} end={l7} pre="8 \times 4 =" post="32" size={60} />
      <Tag x={1000} y={560} start={wt(scene, 7, 'all neighbors')} end={t(8)} color={VIO} size={48}>all 3 neighbors: can't happen</Tag>
      <EqRev x={PX} y={630} start={t(8)} revAt={wt(scene, 8, 'sixteen')} pre="56 - 8 - 32 =" post="16" size={64} postColor={C.green} />
      <MarkIcon ok start={wt(scene, 8, 'sixteen')} size={58} x={1650} y={640} />
      <Tag x={1000} y={745} start={wt(scene, 9, 'bad cases')} color={VIO} size={48}>bad cases sort into neat groups</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ s: number; e?: number; letter?: string; value?: string; color?: string; h?: number; children?: React.ReactNode }> = ({ s, e, letter, value, color = RED, h = 560, children }) => (
  <Card x={1000} y={130} w={880} start={s} end={e} color={color} style={{ height: h, padding: 0 }}>
    {letter && value && <ChoiceChip x={30} y={26} letter={letter} value={value} start={s + 4} end={e} size={64} />}
    {letter && <MarkIcon ok={false} x={790} y={34} size={60} start={s + 8} />}
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l0, l1, l2, l3, l4] = range(5).map((i) => at(scene, i));
  const hop0 = wt(scene, 0, 'only');
  const k = Math.max(0, Math.min(7, Math.floor((f - hop0) / 11)));
  const two = wt(scene, 0, 'counts only') - 24;
  const one = wt(scene, 1, 'exactly one side');
  const missTwo = wt(scene, 2, 'taking away only');
  const missOne = wt(scene, 3, 'only the eight');
  const list = wt(scene, 4, 'every bad group');
  const oneSide = (s: number, r: number, e: number) => <Rope P={P8} tri={[0, 1, 4]} p={ease(f, s, 24)} o={1 - ease(f, e, 8)} bad={[{ e: 0, p: ease(f, r, 12) }]} />;
  const twoSide = (m: number, s: number, r: number, e: number) => (
    <Rope P={P8} tri={[(m + 7) % 8, m, (m + 1) % 8]} p={ease(f, s, 24)} o={1 - ease(f, e, 8)} bad={[{ e: 0, p: ease(f, r, 10) }, { e: 1, p: ease(f, r + 6, 10) }]} />
  );
  return (
    <Bg>
      <Oct
        kids={(i) => ({ ring: f >= hop0 && f < l1 && i === k ? GOLD : undefined })}
        under={
          <>
            {twoSide(k, two, two + 24, l1 - 4)}
            {oneSide(l1 + 6, one, l2 - 4)}
            {twoSide(0, missTwo, missTwo + 26, l3 - 4)}
            {oneSide(missOne, missOne + 26, l4 - 4)}
          </>
        }
      />
      <Trap s={wt(scene, 0, 'choice')} e={l1} letter="A" value="8" h={300}>
        <Say x={30} y={170} start={hop0} size={56} color={RED}>2-side triangles only</Say>
      </Trap>
      <Trap s={l1} e={l2} letter="D" value="32" h={380}>
        <Say x={30} y={170} start={one} size={56} color={RED}>exactly 1 side</Say>
        <Say x={30} y={270} start={wt(scene, 1, 'take those')} size={56}>take these away</Say>
      </Trap>
      <Trap s={l2} e={l3} letter="C" value="24" h={420}>
        <Say x={30} y={170} start={missTwo} size={52} color={RED}>forgot the 2-side ones</Say>
        <EqRev x={30} y={290} start={wt(scene, 2, 'fifty-six')} revAt={wt(scene, 2, 'minus')} pre="56 - 32 =" post="24" size={72} />
      </Trap>
      <Trap s={l3} e={l4} letter="E" value="48" h={600}>
        <Say x={30} y={160} start={missOne} size={52} color={RED}>forgot the 1-side ones</Say>
        <EqRev x={30} y={250} start={wt(scene, 3, 'fifty-six')} revAt={wt(scene, 3, 'eight')} pre="56 - 8 =" post="48" size={64} />
        <Say x={30} y={390} start={wt(scene, 3, 'or forgetting')} size={52} color={RED}>or: no ÷ 3</Say>
        <EqRev x={30} y={480} start={wt(scene, 3, 'or forgetting')} revAt={wt(scene, 3, 'divide')} pre="8 \times 6 =" post="48" size={64} />
      </Trap>
      <Card x={1000} y={170} w={880} start={wt(scene, 4, 'great habit')} color={GRN} style={{ height: 440, fontSize: 56, fontWeight: 800, padding: '26px 40px' }}>
        List every bad group
      </Card>
      {['2 sides', '1 side'].map((g, i) => (
        <div key={g}>
          <Say x={1080} y={320 + i * 120} start={list + i * 14} size={64} color={RED}>{g}</Say>
          <Say x={1370} y={328 + i * 120} start={wt(scene, 4, 'each one') + i * 8} size={52}>taken away</Say>
          <MarkIcon ok start={wt(scene, 4, 'each one') + i * 8} size={64} x={1700} y={330 + i * 120} />
        </div>
      ))}
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={980} y={150} w={900} start={start} style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.3, padding: '24px 36px' }}>
    9 kids: how many rope triangles have no two neighbors?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k0 = wt(scene, 0, 'nine kids');
  return (
    <Bg>
      <Oct n={9} numAt={k0 + 6} kids={(i) => ({ s: 0.45 + 0.55 * pop(f, k0 + i * 3) })} />
      <VCard start={wt(scene, 1, 'how many') - 8} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Oct n={9} numAt={-60} />
    <VCard start={-20} />
    <Ring scene={scene} />
    <PauseSay y={480} />
  </Bg>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => at(scene, i);
  const out = wt(scene, 0, 'two and nine');
  const leave = wt(scene, 0, 'that leaves');
  const slide = wt(scene, 1, 'in a row');
  const RX = (j: number) => 1070 + j * 140;
  const RY = 230;
  const l3 = t(3);
  const cl = wt(scene, 5, 'nine') - 8; // the answer stays up 2 s
  const rowO = 1 - ease(f, cl, 10);
  const gaps = range(5).map((j) => wt(scene, 2, 'neighbor pairs') + j * 6);
  const ansAt = wt(scene, 4, 'thirty');
  const two = wt(scene, 6, 'two-side');
  const one = wt(scene, 6, 'each of');
  const hold = wt(scene, 3, 'each triangle');
  return (
    <Bg>
      <Oct
        n={9}
        numAt={-60}
        kids={(i) => ({
          cross: (i === 1 || i === 8) && f >= out && f < l3 ? true : undefined,
          glow: i >= 2 && i <= 7 && f >= leave && f < slide + 40 ? pulse(f, leave + (i - 2) * 6) : 0,
          ring: (i === 0 && f < l3) || (i % 3 === 0 && f >= hold + 8 + i * 5 && f < cl) ? GOLD : undefined,
        })}
        under={
          <>
            <Links n={9} sides={[[0, ease(f, out, 10)], [8, ease(f, out, 10)]]} o={1 - ease(f, slide, 10)} />
            <Rope P={P9} tri={[0, 3, 6]} p={ease(f, hold, 24)} o={1 - ease(f, cl, 10)} />
            <Rope P={P9} tri={[8, 0, 1]} p={ease(f, two - 14, 20)} o={f < one ? 1 : 0} bad={[{ e: 0, p: ease(f, two + 8, 10) }, { e: 1, p: ease(f, two + 14, 10) }]} />
            <Rope P={P9} tri={[0, 1, 5]} p={ease(f, one + 4, 24)} o={1 - ease(f, t(7), 10)} bad={[{ e: 0, p: ease(f, one + 26, 10) }]} />
          </>
        }
      />
      <Tag x={1000} y={160} start={out} end={t(1)} color={RED} size={48}>2 and 9 are out</Tag>
      <Tag x={1000} y={260} start={leave} end={t(1)} color={GRN} size={48}>left: 3 to 8</Tag>
      <RowToks P={P9} idx={[2, 3, 4, 5, 6, 7]} rx={RX} ry={RY} slideAt={slide} o={rowO} r0={35} r={46} />
      <Gaps count={5} rx={RX} ry={RY} r={46} starts={gaps} o={rowO} />
      <Tag x={1000} y={295} start={gaps[0]} end={cl} color={RED} size={48}>5 neighbor pairs</Tag>
      <EqRev x={PX} y={405} start={wt(scene, 1, 'six times')} revAt={wt(scene, 1, 'fifteen')} end={cl} pre="6 \times 5 \div 2 =" post="15" size={60} />
      <Say x={PX + 520} y={411} start={wt(scene, 1, 'fifteen')} end={cl} size={48} color={C.muted}>pairs</Say>
      <EqRev x={PX} y={510} start={wt(scene, 2, 'fifteen')} revAt={wt(scene, 2, 'ten')} end={cl} pre="15 - 5 =" post="10" size={60} />
      <EqRev x={PX} y={615} start={l3} revAt={wt(scene, 3, 'ninety')} end={cl} pre="9 \times 10 =" post="90" size={60} />
      <EqRev x={PX} y={720} start={wt(scene, 3, 'divide by')} revAt={ansAt} end={cl} pre="90 \div 3 =" post="30" size={64} postColor={C.green} />
      <Confetti x={1700} y={650} start={ansAt} seed={9} />
      <div style={{ opacity: 1 - ease(f, cl, 10) }}>
        <Reveal x={1700} y={650} value="30" start={ansAt} chimeAt={lineEnd(scene, 4)} />
      </div>
      <EqRev x={PX} y={170} start={cl + 8} revAt={wt(scene, 5, 'eighty-four')} pre="9 \times 8 \times 7 \div 6 =" post="84" size={60} />
      <Say x={PX + 660} y={176} start={wt(scene, 5, 'triangles')} size={48} color={C.muted}>in all</Say>
      <Eq x={PX} y={310} start={wt(scene, 6, 'nine')} tex="9" size={64} />
      <Say x={PX + 70} y={320} start={two} size={48} color={C.muted}>two-side</Say>
      <EqRev x={PX} y={450} start={wt(scene, 6, 'nine minus')} revAt={wt(scene, 6, 'forty-five')} pre="9 \times (9 - 4) =" post="45" size={60} />
      <Say x={PX + 610} y={456} start={wt(scene, 6, 'one-side')} size={48} color={C.muted}>one-side</Say>
      <EqRev x={PX} y={610} start={t(7)} revAt={wt(scene, 7, 'thirty')} pre="84 - 9 - 45 =" post="30" size={64} postColor={C.green} />
      <MarkIcon ok start={wt(scene, 7, 'thirty')} size={64} x={1640} y={618} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Oct under={<Rope P={P8} tri={[0, 3, 5]} p={ease(f, wt(scene, 0, 'no side'), 26)} />} />
      <Card x={1000} y={150} w={880} start={wt(scene, 0, 'sharing')} color={GRN} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '24px 36px' }}>
        no side shared = no two corners are neighbors
      </Card>
      <Card x={1000} y={390} w={880} start={wt(scene, 1, 'count triangles')} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '20px 30px' }}>
        triangles at one corner<br />× corners ÷ 3
      </Card>
      <Card x={1000} y={600} w={880} start={wt(scene, 1, 'count all')} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '20px 30px' }}>
        all triangles <span style={{ color: RED }}>−</span> bad ones, sorted
      </Card>
      <SignOff start={wt(scene, 2, 'happy hunting')} text="Happy hunting!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: red edges, three loose corners ----------
export const Thumb: React.FC = () => {
  const g: Geo = { cx: 330, cy: 320, R: 260 };
  const Q = pts(8, g);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>No Sides</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}><span style={{ color: RED }}>Allowed</span></span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${Q.map((q) => q.join(' ')).join(' L ')} Z`} fill="#fff" stroke={RED} strokeWidth={24} strokeLinejoin="round" />
        {[0, 2, 5].map((k) => (
          <g key={k}>
            <line x1={Q[k][0]} y1={Q[k][1]} x2={g.cx + (Q[k][0] - g.cx) * 0.36} y2={g.cy + (Q[k][1] - g.cy) * 0.36} stroke={DK} strokeWidth={10} strokeDasharray="4 22" strokeLinecap="round" />
            <circle cx={Q[k][0]} cy={Q[k][1]} r={38} fill={GOLD} stroke="#fff" strokeWidth={8} />
          </g>
        ))}
        <text x={g.cx} y={g.cy + 6} fontSize={190} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};
