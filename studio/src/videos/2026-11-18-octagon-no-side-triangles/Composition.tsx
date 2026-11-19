import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { type Pt, Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { DK, GOLD, GREY, KID, Links, Oct, P10, P8, RED, ROPE, Rope, Tok, XMark, kr, pts, pulse, type Geo } from './oct';
import { CHIME, Card, ChoiceChip, Eq, EqRev, MarkIcon, SLUG, Say, Tag, TICK } from './parts';

export { SLUG };

const GRN = C.primary;
const VIO = C.violet;
const PX = 1010;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};

const CHOICES = ['8', '16', '24', '32', '48'];

/** Choice row; `hl` = [index, frame] turns that choice green from the frame on. */
const CRow: React.FC<{ x: number; y: number; size?: number; gap?: number; pulseAt?: (i: number) => number; hl?: [number, number]; start?: number }> = ({ x, y, size = 42, gap = 14, pulseAt, hl, start = -5 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const pu = pulseAt ? ease(f, pulseAt(i), 6) * (1 - ease(f, pulseAt(i) + 8, 14)) : 0;
        const on = hl && hl[0] === i ? ease(f, hl[1], 10) : 0;
        return (
          <div key={i} style={{ background: on > 0.05 ? `rgba(33,196,93,${0.18 + 0.2 * on})` : C.card, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: on > 0.05 ? `4px solid ${C.green}` : pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent', transform: `scale(${1 + 0.08 * pu + 0.06 * on})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ m?: number }> = ({ m }) => (
  <Card x={1000} y={125} w={880} start={-10} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
    How many triangles with vertices among the 8 vertices of a convex octagon {m === undefined ? 'share no side' : <Mark on={m}>share no side</Mark>} with the octagon?
  </Card>
);
const QY = 345; // choices row under the question card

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
  const tri = wt(scene, 0, 'Three hold');
  const nb = wt(scene, 0, 'no two are neighbors');
  const lk = ease(f, nb, 10) * (1 - ease(f, nb + 55, 14));
  return (
    <Bg>
      <Oct popAt={0} under={<><Links sides={range(8).map((i) => [i, 1] as [number, number])} o={lk} /><Rope P={P8} tri={[0, 3, 5]} p={ease(f, tri, 26)} /></>} />
      <Tag x={PX} y={225} start={wt(scene, 0, 'Eight kids')} color={DK} size={46}>8 kids</Tag>
      <Say x={PX} y={330} start={tri} size={84} weight={900}>3 kids hold a rope</Say>
      <Say x={PX} y={450} start={nb} size={84} weight={900} color={RED}>No two neighbors!</Say>
      <MarkIcon ok start={nb + 24} size={64} x={PX + 840} y={470} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = wt(scene, 0, 'eight corners');
  const ph = ['Is it eight', 'sixteen', 'twenty-four', 'thirty-two', 'forty-eight'];
  return (
    <Bg>
      <Oct kids={(i) => ({ glow: pulse(f, c0 + i * 5) })} />
      <Tag x={1000} y={470} start={c0} color={DK} size={46}>8 corners</Tag>
      <QCard m={wt(scene, 1, 'share NO side')} />
      <CRow x={1000} y={QY} pulseAt={(i) => wt(scene, 2, ph[i])} />
      <Tag x={1000} y={565} start={wt(scene, 0, 'where no corner')} color={VIO} size={42}>convex: no corner dents inward</Tag>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wt(scene, 1, 'A triangle shares a side');
  const t1b = wt(scene, 1, 'two of its corners are neighbors');
  const e1 = at(scene, 2, 0);
  const t2 = wt(scene, 2, 'three corners');
  return (
    <Bg>
      <Oct
        under={
          <>
            <Rope P={P8} tri={[0, 1, 4]} p={ease(f, t1, 24)} o={1 - ease(f, e1, 10)} bad={[{ e: 0, p: ease(f, t1b, 12) }]} />
            <Rope P={P8} tri={[0, 3, 5]} p={ease(f, t2, 26)} />
          </>
        }
      />
      <QCard />
      <CRow x={1000} y={QY} />
      <Tag x={1000} y={540} start={t1b} end={e1} color={RED} size={46}>neighbors = shares a side</Tag>
      <Tag x={1000} y={650} start={t2} color={GRN} size={46}>3 corners, no two side by side</Tag>
      <MarkIcon ok start={t2 + 30} size={54} x={1815} y={652} />
    </Bg>
  );
};

// ---------- pause scenes ----------
const Scaled: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1440px 440px' }}>{children}</div>;
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Oct />
    <QCard />
    <CRow x={1000} y={QY} />
    <Scaled><Countdown scene={scene} seconds={5} x={1440} y={700} tick={TICK} /></Scaled>
  </Bg>
);

// ---------- solution 1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const k1 = wt(scene, 0, 'start with kid one');
  const out = wt(scene, 1, 'kids two and eight');
  const leave = wt(scene, 1, 'That leaves');
  const slide = wt(scene, 2, 'stand in a row');
  const RX = (j: number) => 1090 + j * 130;
  const RY = 285;
  const rowO = 1 - ease(f, t(7), 10);
  const pairs: [number, number][] = [[2, 4], [2, 5], [2, 6], [3, 5], [3, 6], [4, 6]];
  const phr = [[3, 'Three and five'], [3, 'three and six'], [3, 'three and seven'], [4, 'Four and six'], [4, 'four and seven'], [4, 'five and seven']] as const;
  const ps = phr.map(([li, ph]) => wt(scene, li, ph));
  const pe = t(5);
  const gaps = [3, 4, 5, 6].map((_, j) => wt(scene, 6, 'one per gap') + j * 7);
  const bd = wt(scene, 7, 'Every kid');
  const l8 = t(8);
  const ansAt = t(9) + 157;
  const sixAt = t(9) + 104;
  const flash = (k: number) => {
    const s = ps[k];
    return f >= s && f < s + 40 ? { p: ease(f, s, 8), o: 1 - ease(f, s + 28, 10) } : null;
  };
  const triOn = wt(scene, 8, 'each triangle holds');
  const kidsRing = (i: number) => {
    if (i !== 0 && i !== 3 && i !== 5) return undefined;
    const s = triOn + 8 + [0, 3, 5].indexOf(i) * 16;
    return f >= s && f < s + 22 ? GOLD : undefined;
  };
  return (
    <Bg>
      <Oct
        numAt={2}
        kids={(i) => {
          const cross = (i === 1 || i === 7) && f >= out && f < t(7);
          const glow = i >= 2 && i <= 6 && f >= leave && f < slide + 40 ? pulse(f, leave + (i - 2) * 4) : 0;
          return { cross, glow, ring: f >= t(7) ? undefined : i === 0 && f >= k1 ? GOLD : kidsRing(i) };
        }}
        under={
          <>
            <Links sides={[[0, ease(f, out, 10)], [7, ease(f, out, 10)]]} o={1 - ease(f, t(2, 0.3), 10)} />
            {range(6).map((k) => {
              const fl = flash(k);
              return fl ? <Rope key={k} P={P8} tri={[0, pairs[k][0], pairs[k][1]]} p={fl.p} o={fl.o} /> : null;
            })}
            <Rope P={P8} tri={[0, 3, 5]} p={ease(f, triOn, 24)} o={1 - ease(f, t(9), 10)} />
          </>
        }
        over={
          <Stage>
            {range(8).map((i) => (
              <BadgeN key={i} x={P8[i][0] + (600 - P8[i][0]) * 0.24} y={P8[i][1] + (450 - P8[i][1]) * 0.24} start={bd + i * 6} end={l8} text="6" />
            ))}
          </Stage>
        }
      />
      <RowToks P={P8} idx={[2, 3, 4, 5, 6]} rx={RX} ry={RY} slideAt={slide} o={rowO} r0={34} r={46} />
      <Gaps count={4} rx={RX} ry={RY} r={46} starts={gaps} o={rowO} />
      <Tag x={1000} y={125} start={wt(scene, 2, 'five kids')} end={t(7)} color={DK} size={44}>5 kids</Tag>
      <Tag x={1210} y={125} start={wt(scene, 2, 'two of them')} end={t(7)} color={VIO} size={44}>need 2, not neighbors</Tag>
      <Tag x={1000} y={345} start={gaps[0]} end={t(7)} color={RED} size={44}>4 neighbor pairs</Tag>
      <Tag x={1000} y={165} start={out} end={t(2)} color={RED} size={46}>neighbors: 2 and 8</Tag>
      <Tag x={1000} y={265} start={leave} end={t(2)} color={GRN} size={46}>left: 3 to 7</Tag>
      {range(6).map((k) => (
        <PairChip key={k} x={1010 + (k % 3) * 240} y={k < 3 ? 380 : 490} start={ps[k]} end={pe} a={pairs[k][0] + 1} b={pairs[k][1] + 1} />
      ))}
      <Tag x={1010} y={610} start={wt(scene, 4, 'six pairs')} end={pe} color={GRN} size={50}>6 pairs</Tag>
      <EqRev x={PX} y={470} start={t(5, 0.02)} revAt={wt(scene, 5, 'ten pairs')} end={t(7)} pre="\dfrac{5 \times 4}{2} =" post="10" size={60} />
      <Say x={PX + 420} y={495} start={wt(scene, 5, 'ten pairs')} end={t(7)} size={44} color={C.muted}>pairs</Say>
      <EqRev x={PX} y={650} start={wt(scene, 6, 'Ten minus four')} revAt={wt(scene, 6, 'six again')} end={t(7)} pre="10 - 4 =" post="6" size={60} />
      <Tag x={1000} y={300} start={wt(scene, 7, 'kid one is in six')} end={l8} color={GRN} size={54}>kid 1: 6 triangles</Tag>
      <Tag x={1000} y={420} start={wt(scene, 7, 'each kid is in six')} end={l8} color={VIO} size={54}>every kid: 6</Tag>
      <EqRev x={PX} y={170} start={wt(scene, 8, 'Eight kids times six')} revAt={wt(scene, 8, 'forty-eight')} pre="8 \times 6 =" post="48" size={64} />
      <Tag x={1000} y={300} start={wt(scene, 8, 'three kids')} color={DK} size={44}>3 kids</Tag>
      <Tag x={1000} y={385} start={wt(scene, 8, 'counted it three times')} color={VIO} size={50}>counted 3 times</Tag>
      <EqRev x={PX} y={500} start={t(9, 0.02)} revAt={sixAt} pre="\dfrac{48}{3} =" post="16" size={64} postColor={C.green} />
      <CRow x={1000} y={700} start={t(9)} hl={[1, ansAt]} />
      <Confetti x={1690} y={545} start={ansAt} seed={7} />
      <Answer x={1690} y={545} value="16" start={ansAt} chime={CHIME} />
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
  const tb = wt(scene, 3, 'Now sort');
  const l4a = wt(scene, 4, 'Two sides means');
  const hop0 = wt(scene, 4, 'The middle kid');
  const k = f < hop0 ? 0 : Math.min(7, Math.floor((f - hop0) / 11));
  const tri: [number, number, number] = [(k + 7) % 8, k, (k + 1) % 8];
  const l5 = t(5);
  const l6 = t(6);
  const l7 = t(7);
  const e5 = wt(scene, 5, 'skips both ends');
  const e5b = wt(scene, 5, 'their outside neighbors');
  const cell = (y: number, text: string, start: number) => (
    <Say x={1500} y={y + 12} start={start} size={56} weight={900} color={text === '—' ? C.muted : DK}>{text}</Say>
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
            <Rope P={P8} tri={tri} p={ease(f, l4a, 24)} o={(1 - ease(f, l5, 10)) * ease(f, l4a, 6)} bad={[{ e: 0, p: ease(f, wt(scene, 4, 'Two sides') + 12, 10) }, { e: 1, p: ease(f, wt(scene, 4, 'Two sides') + 18, 10) }]} />
            <Rope P={P8} tri={[0, 1, 2]} p={ease(f, wt(scene, 7, 'three corners'), 24)} o={(1 - ease(f, t(8), 10))} bad={[{ e: 0, p: ease(f, wt(scene, 7, 'three corners') + 24, 10) }, { e: 1, p: ease(f, wt(scene, 7, 'three corners') + 30, 10) }, { e: 2, p: 0 }]} />
          </>
        }
        over={f >= wt(scene, 7, 'can\'t happen') && f < t(8) ? <XMark x={(P8[0][0] + P8[2][0]) / 2} y={(P8[0][1] + P8[2][1]) / 2 + 6} r={26} /> : null}
      />
      {/* plan + counting rows */}
      <Card x={1000} y={130} w={880} start={t(0, 0.1)} end={l3} color={VIO} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '14px 30px' }}>
        all triangles <span style={{ color: RED }}>−</span> bad ones
        <div style={{ fontSize: 38, color: C.muted, fontWeight: 700 }}>bad = uses a side</div>
      </Card>
      <div style={{ opacity: cardO }}>
        <EqRev x={PX} y={310} start={t(1, 0.05)} revAt={wt(scene, 1, 'three hundred')} pre="8 \times 7 \times 6 =" post="336" size={60} />
        <EqRev x={PX} y={410} start={wt(scene, 2, 'three times two')} revAt={wt(scene, 2, 'three times two', 1)} pre="3 \times 2 \times 1 =" post="6" size={60} />
        <EqRev x={PX} y={520} start={wt(scene, 2, 'Over six')} revAt={wt(scene, 2, 'fifty-six')} pre="\dfrac{336}{6} =" post="56" size={60} />
        <Say x={PX + 330} y={545} start={wt(scene, 2, 'fifty-six')} size={44} color={C.muted}>triangles</Say>
      </div>
      {/* sorting table */}
      <Say x={1040} y={150} start={tb} size={40} color={C.muted}>sides used</Say>
      <Say x={1480} y={150} start={tb} size={40} color={C.muted}>how many</Say>
      {rowsY.map((y, i) => (
        <Card key={i} x={1000} y={y} w={700} start={tb + 6 + i * 8} style={{ height: 86, padding: '0 30px', display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 800 }}>
          {labels[i]}
        </Card>
      ))}
      {cell(rowsY[0], '8', wt(scene, 4, 'eight triangles'))}
      {cell(rowsY[1], '32', wt(scene, 6, 'thirty-two'))}
      {cell(rowsY[2], '—', wt(scene, 7, 'can\'t happen'))}
      {/* L5-L7 */}
      <Tag x={1000} y={560} start={wt(scene, 5, 'eight sides')} end={l6} color={RED} size={46}>8 sides</Tag>
      <EqRev x={PX} y={560} start={wt(scene, 6, 'Eight minus four')} revAt={wt(scene, 6, 'leaves four')} end={l7} pre="8 - 4 =" post="4" size={60} />
      <EqRev x={1420} y={560} start={wt(scene, 6, 'eight times four')} revAt={wt(scene, 6, 'thirty-two')} end={l7} pre="8 \times 4 =" post="32" size={60} />
      <Tag x={1000} y={560} start={wt(scene, 7, 'Three sides')} end={t(8)} color={VIO} size={44}>all 3 neighbors: can't happen</Tag>
      <EqRev x={PX} y={630} start={t(8, 0.02)} revAt={wt(scene, 8, 'Sixteen')} pre="56 - 8 - 32 =" post="16" size={64} postColor={C.green} />
      <MarkIcon ok start={wt(scene, 8, 'Sixteen')} size={58} x={1600} y={638} />
      <Tag x={1000} y={745} start={t(9, 0.1)} color={VIO} size={44}>bad cases sort into neat groups</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ s: number; e?: number; letter?: string; value?: string; color?: string; h?: number; children?: React.ReactNode }> = ({ s, e, letter, value, color = RED, h = 600, children }) => (
  <Card x={1000} y={130} w={880} start={s} end={e} color={color} style={{ height: h, padding: 0 }}>
    {letter && value && <ChoiceChip x={30} y={26} letter={letter} value={value} start={s + 4} end={e} size={64} />}
    {letter && <MarkIcon ok={false} x={790} y={34} size={60} start={s + 8} />}
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [l0, l1, l2, l3, l4, l5, l6] = range(7).map((i) => t(i));
  const one = wt(scene, 0, 'exactly ONE side');
  const sw = Math.sin(f * 0.6) > 0 ? 18 : 12;
  const tw = wt(scene, 4, 'But two-side');
  const visTri = (a: number, b: number) => f >= a && f < b;
  return (
    <Bg>
      <Oct
        kids={(i) => ({ ring: f >= wt(scene, 3, 'six other corners') && f < l4 && i >= 2 ? GOLD : undefined, glow: 0 })}
        under={
          <>
            <Rope P={P8} tri={[0, 1, 4]} p={ease(f, l0 + 6, 24)} o={visTri(0, l2) ? (1 - ease(f, l2, 10)) : 0} bad={[{ e: 0, p: ease(f, one, 12) }]} />
            <Rope P={P8} tri={[7, 0, 1]} p={ease(f, l2 + 6, 24)} o={visTri(l2, l3) ? 1 - ease(f, l3, 10) : 0} bad={[{ e: 0, p: ease(f, l2 + 30, 10) }, { e: 1, p: ease(f, l2 + 36, 10) }]} />
            <Links sides={[[0, ease(f, wt(scene, 3, 'each side'), 12)]]} o={f >= l3 && f < l4 ? 1 : 0} />
            <Rope P={P8} tri={[7, 0, 1]} p={ease(f, l4 + 6, 20)} o={visTri(l4, l5) ? 1 - ease(f, l5, 10) : 0} bad={[{ e: 0, p: ease(f, tw, 10), w: sw }, { e: 1, p: ease(f, tw, 10), w: sw }]} />
          </>
        }
      />
      <Trap s={l0} e={l1} letter="D" value="32">
        <Say x={30} y={170} start={one} size={60} color={RED}>exactly 1 side</Say>
      </Trap>
      <Trap s={l1} e={l2} letter="C" value="24">
        <EqRev x={30} y={170} start={l1 + 8} revAt={wt(scene, 1, 'fifty-six minus')} pre="56 - 32 =" post="24" size={72} />
        <Say x={30} y={310} start={wt(scene, 1, 'taking away only')} size={44} color={C.muted}>took away only those 32</Say>
      </Trap>
      <Trap s={l2} e={l3} letter="E" value="48">
        <EqRev x={30} y={170} start={wt(scene, 2, 'fifty-six minus')} revAt={wt(scene, 2, 'fifty-six minus', 1)} pre="56 - 8 =" post="48" size={72} />
        <Say x={30} y={290} start={wt(scene, 2, 'only the eight')} size={40} color={C.muted}>minus only the 8 two-side triangles</Say>
        <EqRev x={30} y={400} start={wt(scene, 2, 'Or forgetting')} revAt={wt(scene, 2, 'Or forgetting', 1)} pre="8 \times 6 =" post="48" size={60} />
        <Say x={30} y={510} start={wt(scene, 2, 'divide by three')} size={44} color={C.muted}>forgot to divide by 3</Say>
      </Trap>
      <Trap s={l3} e={l5} letter="A" value="8">
        <Say x={30} y={170} start={wt(scene, 3, 'each side')} size={42} color={RED}>each side + any of the 6 other corners</Say>
        <Say x={30} y={240} start={wt(scene, 3, 'made one bad')} size={44} color={C.muted}>= one bad triangle each</Say>
        <EqRev x={30} y={300} start={wt(scene, 4, 'Eight times six')} revAt={wt(scene, 4, 'forty-eight', 0)} pre="8 \times 6 =" post="48" size={64} />
        <EqRev x={30} y={410} start={wt(scene, 4, 'fifty-six minus')} revAt={wt(scene, 4, 'is eight', 0)} pre="56 - 48 =" post="8" size={64} />
        <Tag x={30} y={510} start={tw} color={RED} size={44}>taken away twice</Tag>
      </Trap>
      <Trap s={l5} e={l6} color={GRN} h={360}>
        <EqRev x={30} y={80} start={wt(scene, 5, 'Add back')} revAt={wt(scene, 5, 'forty bad')} pre="48 - 8 =" post="40" size={72} />
        <Say x={560} y={104} start={wt(scene, 5, 'forty bad')} size={44} color={C.muted}>bad</Say>
        <EqRev x={30} y={240} start={wt(scene, 5, 'Fifty-six minus forty')} revAt={wt(scene, 5, 'sixteen')} pre="56 - 40 =" post="16" size={72} postColor={C.green} />
      </Trap>
      <Card x={1000} y={200} w={880} start={l6} color={GRN} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '28px 36px' }}>
        Taking away cases? Sort them so none goes <span style={{ color: RED }}>twice</span>.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={1000} y={230} w={880} start={start} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3, padding: '18px 32px' }}>
    10 kids at the corners of a convex 10-sided shape. How many rope triangles have no two kids as neighbors?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Oct n={10} popAt={0} numAt={6} />
    <Tag x={1000} y={130} start={wt(scene, 0, 'ten kids')} color={DK} size={46}>10 kids</Tag>
    <VCard start={at(scene, 1, 0.05)} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Oct n={10} numAt={-10} />
    <Tag x={1000} y={130} start={-10} color={DK} size={46}>10 kids</Tag>
    <VCard start={-10} />
    <Scaled><Countdown scene={scene} seconds={5} x={1440} y={780} tick={TICK} /></Scaled>
  </Bg>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const out = wt(scene, 0, 'Kids two and ten');
  const leave = wt(scene, 0, 'That leaves');
  const slide = wt(scene, 1, 'in a row');
  const RX = (j: number) => 1060 + j * 125;
  const RY = 300;
  const l3 = t(3);
  const l4 = t(4);
  const rowO = 1 - ease(f, l3, 10);
  const gaps = range(6).map((j) => wt(scene, 2, 'six neighbor pairs') + j * 6);
  const ansAt = l3 + 170;
  const fiftyAt = l3 + 133;
  const two = wt(scene, 5, 'two-side');
  const one = wt(scene, 5, 'Each of the ten sides');
  return (
    <Bg>
      <Oct
        n={10}
        numAt={-30}
        kids={(i) => ({
          cross: (i === 1 || i === 9) && f >= out && f < l4 ? true : undefined,
          glow: i >= 2 && i <= 8 && f >= leave && f < slide + 40 ? pulse(f, leave + (i - 2) * 4) : 0,
          ring: i === 0 && f < l4 ? GOLD : undefined,
        })}
        under={
          <>
            <Links n={10} sides={[[0, ease(f, out, 10)], [9, ease(f, out, 10)]]} o={f < l4 ? 1 - ease(f, slide, 10) : 0} />
            <Rope P={P10} tri={[9, 0, 1]} p={ease(f, two + 4, 24)} o={f >= two && f < one ? 1 : 0} bad={[{ e: 0, p: ease(f, two + 24, 10) }, { e: 1, p: ease(f, two + 30, 10) }]} />
            <Rope P={P10} tri={[0, 1, 5]} p={ease(f, one + 4, 24)} o={f >= one && f < t(6) ? 1 : 0} bad={[{ e: 0, p: ease(f, one + 26, 10) }]} />
          </>
        }
      />
      <Tag x={1000} y={160} start={out} end={t(1)} color={RED} size={46}>2 and 10 are out</Tag>
      <Tag x={1000} y={260} start={leave} end={t(1)} color={GRN} size={46}>left: 3 to 9</Tag>
      <RowToks P={P10} idx={[2, 3, 4, 5, 6, 7, 8]} rx={RX} ry={RY} slideAt={slide} o={rowO} r0={31} r={46} />
      <Gaps count={6} rx={RX} ry={RY} r={46} starts={gaps} o={rowO} />
      <Tag x={1000} y={350} start={wt(scene, 2, 'six neighbor pairs')} end={l3} color={RED} size={44}>6 neighbor pairs</Tag>
      <EqRev x={PX} y={445} start={wt(scene, 1, 'Seven times six')} revAt={wt(scene, 1, 'twenty-one')} end={l4} pre="\dfrac{7 \times 6}{2} =" post="21" size={60} />
      <Say x={PX + 420} y={470} start={wt(scene, 1, 'twenty-one')} end={l4} size={44} color={C.muted}>pairs</Say>
      <EqRev x={PX} y={600} start={wt(scene, 2, 'Twenty-one minus six')} revAt={wt(scene, 2, 'fifteen')} end={l4} pre="21 - 6 =" post="15" size={60} />
      <EqRev x={PX} y={700} start={l3 + 4} revAt={fiftyAt} end={l4} pre="\dfrac{10 \times 15}{3} =" post="50" size={64} postColor={C.green} />
      {f < l4 && <Confetti x={1700} y={560} start={ansAt} seed={9} />}
      {f < l4 && <Answer x={1700} y={560} value="50" start={ansAt} chime={CHIME} />}
      <EqRev x={PX} y={160} start={t(4, 0.05)} revAt={wt(scene, 4, 'one hundred twenty')} pre="\dfrac{10 \times 9 \times 8}{6} =" post="120" size={60} />
      <Eq x={PX} y={350} start={two} tex="10" size={64} />
      <Say x={PX + 110} y={366} start={two} size={46} color={C.muted}>two-side</Say>
      <EqRev x={PX} y={470} start={wt(scene, 5, 'ten minus four')} revAt={wt(scene, 5, 'sixty')} pre="10 \times (10 - 4) =" post="60" size={60} />
      <Say x={PX + 640} y={488} start={wt(scene, 5, 'ten minus four')} size={46} color={C.muted}>one-side</Say>
      <EqRev x={PX} y={640} start={t(6, 0.03)} revAt={wt(scene, 6, 'is fifty')} pre="120 - 10 - 60 =" post="50" size={64} postColor={C.green} />
      <MarkIcon ok start={wt(scene, 6, 'is fifty')} size={58} x={1740} y={650} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Oct under={<Rope P={P8} tri={[0, 3, 5]} p={ease(f, t(0, 0.3), 26)} />} />
      <Card x={1000} y={150} w={880} start={t(0, 0.1)} color={GRN} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '24px 36px' }}>
        no side shared = no two corners are neighbors
      </Card>
      <Card x={1000} y={460} w={880} start={t(1, 0.05)} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '20px 30px' }}>
        triangles at one corner × corners ÷ 3
      </Card>
      <Card x={1000} y={620} w={880} start={t(1, 0.55)} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '20px 30px' }}>
        all triangles <span style={{ color: RED }}>−</span> bad ones, sorted
      </Card>
      <SignOff start={t(2, 0.1)} text="Test it with friends!" />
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: kids and a rope, one good triangle, one with a side along the octagon ----------
export const Thumb: React.FC = () => {
  const g: Geo = { cx: 330, cy: 320, R: 250 };
  const Q = pts(8, g);
  const r = 36;
  const path = (a: number[]) => `M ${a.map((k) => Q[k].join(' ')).join(' L ')} Z`;
  const mid = [(Q[0][0] + Q[1][0]) / 2, (Q[0][1] + Q[1][1]) / 2];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>No two</span>, <span key="b" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>neighbors<span style={{ color: RED }}>?</span></span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <path d={path(range(8))} fill="none" stroke={DK} strokeWidth={8} strokeLinejoin="round" />
        <path d={path([0, 3, 5])} fill={GRN} fillOpacity={0.18} stroke={ROPE} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={Q[0][0]} y1={Q[0][1]} x2={Q[1][0]} y2={Q[1][1]} stroke={RED} strokeWidth={20} strokeLinecap="round" />
        {range(8).map((i) => (
          <circle key={i} cx={Q[i][0]} cy={Q[i][1]} r={r} fill={KID} />
        ))}
        <XMark x={mid[0] + 26} y={mid[1] - 26} r={30} />
        <circle cx={330} cy={375} r={44} fill={C.green} />
        <path d="M 308 376 L 325 393 L 354 358" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};
