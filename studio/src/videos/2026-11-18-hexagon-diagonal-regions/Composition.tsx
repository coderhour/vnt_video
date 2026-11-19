import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import type { Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Confetti, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import {
  Badge, Card, CENTER, CROSSINGS, Chip, Diag, Dot, Eq, ERR, Flash, GRN, Hexagon, H7, H7_DIAGS, Labels, MarkIcon, MiniHex, ORDER, OK, P, P_REG, Ring,
  SLUG, Say, Stg, TICK, TRow, Tag, Tint, VIO, Vis, X, crossers, freshOf, type V6,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const RX = 1000;
const CHS = [16, 21, 24, 25, 31];
const Q = <>A convex hexagon has all 9 of its diagonals drawn, and no three diagonals meet at one point. Into how many regions do the diagonals divide the inside of the hexagon?</>;
const pulse = (f: number, s: number, dur = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / dur)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const draw = (f: number, s: number, dur = 16) => ease(f, s, dur);

/** Pop-in crossing dot at a given frame. */
const PDot: React.FC<{ pt: Pt; start: number; r?: number; big?: number }> = ({ pt, start, r = 8, big = 0 }) => {
  const f = useCurrentFrame();
  return <Dot pt={pt} s={pop(f, start)} r={r + big} />;
};

/** The hexagon with all nine diagonals (the question figure). */
const FigAll: React.FC<{ o?: number; w?: number; labels?: number; V?: V6; hl?: Record<string, number> }> = ({ o = 1, w = 5, labels = 1, V = P, hl = {} }) => (
  <>
    <Hexagon V={V} />
    {ORDER.map((n) => <Diag key={n} n={n} w={w + (hl[n] ?? 0)} o={o} V={V} />)}
    <Labels V={V} o={labels} />
  </>
);

/** Choices as a wrapping grid (fits the right panel). */
const Chs: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CHS.map((c, i) => {
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: C.card, borderRadius: 18, padding: '12px 28px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = ease(f, 12, 32);
  const V: V6 = { ...P, A: [lerp(P_REG.A[0], P.A[0], s), lerp(P_REG.A[1], P.A[1], s)] };
  const tri = [X('AD', 'BE', V), X('AD', 'CF', V), X('BE', 'CF', V)];
  const t0 = at(scene, 0, 0.62);
  const to = ease(f, t0, 14);
  return (
    <Bg>
      <Stg>
        <Hexagon V={V} />
        <Tint poly={tri.filter((p): p is Pt => !!p)} o={to * 0.4} />
        {ORDER.map((n) => <Diag key={n} n={n} w={5} V={V} />)}
        <Ring pt={CENTER} r={22} o={1 - ease(f, 12, 14)} color={ERR} />
        <Ring pt={[610, 446]} r={46} o={to * (0.55 + 0.45 * pulse(f, t0, 30))} color={GRN} />
        {to > 0 && <line x1={650} y1={436} x2={895} y2={440} stroke={GRN} strokeWidth={5} strokeLinecap="round" opacity={to} />}
        <Labels V={V} />
      </Stg>
      <Tag x={900} y={405} start={t0} size={54} color={GRN}>+1 region</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Stg><FigAll /></Stg>
    <Card x={RX} y={150} w={860} start={0} style={{ fontSize: 43, fontWeight: 600, lineHeight: 1.32, padding: '22px 32px' }}>
      A convex hexagon has all 9 of its diagonals drawn, and <Mark on={at(scene, 1, 0.25)}>no three diagonals meet at one point</Mark>. Into <Mark on={at(scene, 2, 0.3)}>how many regions</Mark> do the diagonals divide the <Mark on={at(scene, 2, 0.5)}>inside</Mark> of the hexagon?
    </Card>
    <Chs x={RX} y={560} start={(i) => 6 + 4 * i} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const sideO = pulse(f, a(1, 0.35), 40);
  const xp = X('AD', 'BE') as Pt;
  return (
    <Bg>
      <Stg>
        <Hexagon />
        {ORDER.map((n) => <Diag key={n} n={n} w={n === 'AC' ? 5 + 5 * ease(f, a(1, 0.1), 10) : 5} o={n === 'AC' ? 1 : 1 - 0.72 * ease(f, a(1, 0.08), 10)} />)}
        <line x1={P.A[0]} y1={P.A[1]} x2={P.B[0]} y2={P.B[1]} stroke="#9aa1b0" strokeWidth={16} strokeLinecap="round" opacity={sideO} />
        <Ring pt={xp} r={26 + 10 * pulse(f, a(2, 0.15), 30)} o={ease(f, a(2, 0.15), 8)} color={ERR} />
        <Dot pt={xp} s={ease(f, a(2, 0.15), 8)} r={10} />
        <Labels />
      </Stg>
      <Card x={RX} y={150} w={860} start={0} end={a(1, 0.05)} style={{ fontSize: 43, fontWeight: 600, lineHeight: 1.32, padding: '22px 32px' }}>{Q}</Card>
      <Card x={RX} y={170} w={860} start={a(1, 0.1)} color={VIO} style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.25, padding: '12px 26px' }}>
        <b style={{ color: VIO }}>diagonal:</b> joins corners that are not next to each other
      </Card>
      <Card x={RX} y={350} w={860} start={a(1, 0.38)} style={{ fontSize: 42, fontWeight: 700, padding: '12px 26px' }}>
        <b style={{ color: C.muted }}>side AB:</b> a side, not a diagonal
      </Card>
      <Card x={RX} y={470} w={860} start={a(1, 0.7)} style={{ fontSize: 42, fontWeight: 700, padding: '12px 26px' }}>
        <b style={{ color: GRN }}>convex:</b> no corner dents in
      </Card>
      <Card x={RX} y={600} w={860} start={a(2, 0.15)} color={ERR} style={{ fontSize: 42, fontWeight: 700, padding: '12px 26px' }}>
        every crossing: <b style={{ color: ERR }}>2 diagonals</b>
      </Card>
      <Card x={RX} y={720} w={860} start={a(2, 0.6)} color={GRN} style={{ fontSize: 46, fontWeight: 800, padding: '12px 26px' }}>
        Count the regions inside: <b style={{ color: GRN }}>?</b>
      </Card>
    </Bg>
  );
};

// ---------- pause 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q}</Card>
    <Choices x={130} y={540} start={() => 4} items={CHS} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- solution 1: long diagonals ----------
const Sol1Long: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const hexPoly = 'ABCDEF'.split('').map((c) => P[c]);
  const fade = 1 - ease(f, a(0, 0.5), 14);
  const pAD = draw(f, a(2, 0.28), 22), pBE = draw(f, a(3, 0.0), 18), pCF = draw(f, a(6, 0.0), 18);
  const m = a(7, 0.15), mEnd = a(8, 0.2);
  const tri = [X('AD', 'BE'), X('AD', 'CF'), X('BE', 'CF')] as Pt[];
  const mt = ease(f, m, 12) * (1 - ease(f, mEnd, 10));
  return (
    <Bg>
      <Stg>
        <Hexagon />
        <Flash polys={[hexPoly]} f={f} start={a(1, 0.45)} hold={30} />
        <Flash polys={freshOf(1)} f={f} start={a(2, 0.8)} />
        <Flash polys={freshOf(2)} f={f} start={a(4, 0.45)} />
        <Flash polys={freshOf(3)} f={f} start={a(6, 0.62)} />
        {/* the nine diagonals fade out of the question figure, then the long ones are drawn one by one */}
        {fade > 0.01 && ORDER.map((n) => <Diag key={n} n={n} w={5} o={fade} />)}
        <Diag n="AD" p={pAD} w={8} />
        <Diag n="BE" p={pBE} w={8} cutBy={f < a(5, 0) ? ['AD'] : []} />
        <Diag n="CF" p={pCF} w={8} cutBy={f < a(7, 0) ? ['AD', 'BE'] : []} />
        <PDot pt={tri[0]} start={a(3, 0.38)} r={10} />
        <PDot pt={tri[1]} start={a(6, 0.26)} r={10} />
        <PDot pt={tri[2]} start={a(6, 0.34)} r={10} />
        <Tint poly={tri} o={0.4 * mt} color={VIO} />
        <Ring pt={[610, 446]} r={64} o={mt * (0.6 + 0.4 * pulse(f, m, 30))} color={VIO} />
        <Labels />
      </Stg>
      <Card x={RX} y={160} w={860} start={a(5, 0.3)} color={GRN} style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.25, padding: '12px 28px' }}>
        A new diagonal adds <b style={{ color: GRN }}>1 + its crossings</b>
      </Card>
      <TRow y={340} start={a(1, 0.4)} name="start" cross="" pieces="" plus="1" plusAt={a(1, 0.55)} />
      <TRow y={405} start={a(2, 0.3)} name="AD" cross="" pieces="" plus="+1" plusAt={a(2, 0.88)} />
      <TRow y={470} start={a(3, 0.0)} name="BE" cross="1 crossing" crossAt={a(3, 0.38)} pieces="2 pieces" pieceAt={a(3, 0.72)} plus="+2" plusAt={a(4, 0.8)} />
      <TRow y={535} start={a(6, 0.0)} name="CF" cross="2 crossings" crossAt={a(6, 0.26)} pieces="3 pieces" pieceAt={a(6, 0.46)} plus="+3" plusAt={a(6, 0.85)} />
      <Say x={RX} y={700} start={a(8, 0.15)} end={a(9, 0)} size={44} color={C.muted}>regular: 1 region fewer</Say>
      <Vis a={a(8, 0.1)} b={a(9, 0)}>
        <Stg><MiniHex cx={1730} cy={730} r={95} diags /></Stg>
      </Vis>
      <Eq x={RX} y={635} start={a(9, 0.35)} tex="1 + 1 + 2 + 3 = 7" size={66} color={GRN} />
    </Bg>
  );
};

// ---------- solution 1: short diagonals ----------
const Sol1Short: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const longDots = [X('AD', 'BE'), X('AD', 'CF'), X('BE', 'CF')] as Pt[];
  const sh1 = ['AC', 'CE', 'EA'], sh2 = ['BD', 'DF', 'FB'];
  const at1 = [a(0, 0.3), a(0, 0.5), a(0, 0.7)];
  const at2 = [a(3, 0.2), a(3, 0.42), a(3, 0.64)];
  const drawn1 = ['AD', 'BE', 'CF'];
  const pdots1 = [{ n: 'AC', m: 'BE', s: a(1, 0.1) }, { n: 'CE', m: 'AD', s: a(1, 0.4) }, { n: 'EA', m: 'CF', s: a(1, 0.7) }];
  const drawn2 = [...drawn1, ...sh1];
  const hl = (n: string, s: number, e: number) => 1.0 * ease(f, s, 8) * (1 - ease(f, e, 10));
  return (
    <Bg>
      <Stg>
        <Hexagon />
        <Flash polys={freshOf(4, 5, 6)} f={f} start={a(2, 0.15)} />
        <Flash polys={freshOf(7, 8, 9)} f={f} start={a(4, 0.5)} />
        {['AD', 'BE', 'CF'].map((n) => <Diag key={n} n={n} w={6} />)}
        {sh1.map((n, i) => <Diag key={n} n={n} p={draw(f, at1[i], 14)} w={6 + 3 * hl(n, at1[i], at1[i] + 20)} />)}
        {sh2.map((n, i) => <Diag key={n} n={n} p={draw(f, at2[i], 14)} w={6 + 3 * hl(n, at2[i], at2[i] + 24)} />)}
        {longDots.map((p, i) => <Dot key={i} pt={p} r={9} />)}
        {pdots1.map(({ n, m, s }) => <PDot key={n} pt={X(n, m) as Pt} start={s} r={9} big={4 * pulse(f, s, 24)} />)}
        {sh2.flatMap((n, i) => crossers(n, drawn2).map((m, j) => <PDot key={n + m} pt={X(n, m) as Pt} start={at2[i] + 12 + 5 * j} r={9} />))}
        <Labels />
      </Stg>
      <Confetti x={1720} y={705} start={a(5, 0.8)} seed={7} />
      <Card x={RX} y={160} w={860} start={0} color={GRN} style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.25, padding: '12px 28px' }}>
        A new diagonal adds <b style={{ color: GRN }}>1 + its crossings</b>
      </Card>
      <TRow y={340} start={0} end={a(3, 0)} name="so far" cross="" plus="7" />
      <Tag x={1480} y={338} start={a(0, 0.02)} end={a(3, 0)} size={42}>skip one corner</Tag>
      <TRow y={405} start={at1[0]} end={a(3, 0)} name="AC" cross="1 crossing" crossAt={a(1, 0.1)} plus="+2" plusAt={a(1, 0.22)} color={VIO} />
      <TRow y={470} start={at1[1]} end={a(3, 0)} name="CE" cross="1 crossing" crossAt={a(1, 0.4)} plus="+2" plusAt={a(1, 0.52)} color={VIO} />
      <TRow y={535} start={at1[2]} end={a(3, 0)} name="EA" cross="1 crossing" crossAt={a(1, 0.7)} plus="+2" plusAt={a(1, 0.82)} color={VIO} />
      <Eq x={RX} y={610} start={a(2, 0.15)} end={a(3, 0)} tex="7 + 2 + 2 + 2 = 13" size={60} />
      <TRow y={340} start={a(3, 0)} name="so far" cross="" plus="13" />
      <TRow y={405} start={at2[0]} name="BD" cross="3 crossings" crossAt={at2[0] + 14} plus="+4" plusAt={a(4, 0.1)} color={VIO} />
      <TRow y={470} start={at2[1]} name="DF" cross="3 crossings" crossAt={at2[1] + 14} plus="+4" plusAt={a(4, 0.2)} color={VIO} />
      <TRow y={535} start={at2[2]} name="FB" cross="3 crossings" crossAt={at2[2] + 14} plus="+4" plusAt={a(4, 0.3)} color={VIO} />
      <Eq x={RX} y={610} start={a(4, 0.55)} tex="4 + 4 + 4 = 12" size={60} />
      <Eq x={RX} y={695} start={a(5, 0.45)} tex="13 + 12 = 25" size={66} color={OK} />
      <Badge x={1720} y={705} d={230} start={a(5, 0.8)} sub="Choice D" value="25" />
    </Bg>
  );
};

// ---------- solution 2: the counting shortcut ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const allOn = pulse(f, a(0, 0.25), 40);
  const dotsOn = pulse(f, a(0, 0.62), 40);
  const dotsAll = pulse(f, a(7, 0.8), 40);
  const lit = (n: string, s: number, e: number, col = GRN) => {
    const o = ease(f, s, 8) * (1 - ease(f, e, 10));
    return o > 0.01 ? <Diag key={n + s} n={n} w={11} color={col} o={o} /> : null;
  };
  const corner = (c: string, s: number, e: number, col = GRN) => <Ring key={c + s} pt={P[c]} r={34} o={ease(f, s, 8) * (1 - ease(f, e, 10))} color={col} width={8} />;
  const quad = ['A', 'B', 'C', 'D'].map((c) => P[c]);
  const qo = ease(f, a(5, 0.1), 12) * (1 - ease(f, a(7, 0), 12));
  const xq = X('AC', 'BD') as Pt;
  const grey = ease(f, a(6, 0.5), 10) * (1 - ease(f, a(7, 0), 12));
  return (
    <Bg>
      <Stg>
        <Hexagon />
        <Tint poly={quad} o={qo * 0.2} color={VIO} />
        {ORDER.map((n) => <Diag key={n} n={n} w={5 + 6 * allOn} o={0.5 + 0.5 * allOn} />)}
        {CROSSINGS.map((p, i) => <Dot key={i} pt={p} r={8 + 6 * Math.max(dotsOn, dotsAll)} />)}
        {lit('AC', a(2, 0.35), a(3, 0))}
        {lit('AD', a(2, 0.5), a(3, 0.9))}
        {lit('EA', a(2, 0.65), a(3, 0))}
        {corner('A', a(2, 0.3), a(3, 0))}
        {corner('A', a(3, 0.2), a(3, 0.95))}
        {corner('D', a(3, 0.3), a(3, 0.95))}
        {lit('AC', a(4, 0.15), a(6, 0), VIO)}
        {corner('A', a(4, 0.1), a(5, 0))}
        {lit('BD', a(4, 0.55), a(6, 0), VIO)}
        {['A', 'B', 'C', 'D'].map((c) => corner(c, a(4, 0.6), a(6, 0), VIO))}
        <Ring pt={xq} r={24} o={ease(f, a(5, 0.35), 10) * (1 - ease(f, a(6, 0), 10))} color={VIO} width={7} />
        {['E', 'F'].map((c) => <Ring key={c} pt={P[c]} r={34} o={grey} color="#9aa1b0" width={8} />)}
        <Labels />
      </Stg>
      <Eq x={RX} y={160} start={a(1, 0.3)} tex="\text{regions} = 1 + \text{diagonals} + \text{crossings}" size={44} />
      <Say x={RX} y={250} start={a(2, 0.0)} size={40} color={C.muted}>diagonals</Say>
      <Eq x={RX} y={300} start={a(2, 0.75)} tex="6 \times 3 = 18" size={54} />
      <Eq x={RX} y={380} start={a(3, 0.5)} tex="18 \div 2 = 9" size={54} color={OK} />
      <Say x={1450} y={250} start={a(4, 0.0)} size={40} color={C.muted}>crossings</Say>
      <Eq x={1450} y={300} start={a(7, 0.15)} tex="6 \times 5 = 30" size={54} />
      <Eq x={1450} y={380} start={a(7, 0.55)} tex="30 \div 2 = 15" size={54} color={OK} />
      <Say x={RX} y={500} start={a(5, 0.3)} end={a(6, 0.05)} size={50} color={VIO}>4 corners → exactly 1 crossing</Say>
      {range(6).map((i) => <Chip key={i} x={RX + i * 98} y={480} start={a(6, 0.1 + 0.05 * i)} label={'ABCDEF'[i]} grey={i >= 4} greyAt={a(6, 0.5)} />)}
      <Say x={RX} y={585} start={a(6, 0.6)} size={42} color={C.muted}>group of 4 = leave 2 out</Say>
      <Eq x={RX} y={650} start={a(8, 0.45)} tex="1 + 9 + 15 = 25" size={72} color={OK} />
      <Tag x={RX} y={760} start={a(9, 0.35)} size={42}>too many to draw? use the shortcut</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; h: number; start: number; letter: string; value: string; tex: string; note: string; children?: React.ReactNode }> = ({ x, y, h, start, letter, value, tex, note, children }) => (
  <Card x={x} y={y} w={820} start={start} color={ERR} style={{ height: h, padding: '18px 30px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <span style={{ fontSize: 54, fontWeight: 900, color: ERR }}>{letter}</span>
      <span style={{ fontSize: 66, fontWeight: 900 }}>{value}</span>
      <MarkIcon ok={false} size={50} start={start + 8} />
    </div>
    <div style={{ marginTop: 14 }}><Tex tex={tex} size={58} /></div>
    <div style={{ marginTop: 10, fontSize: 40, fontWeight: 700, color: C.muted }}>{note}</div>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const sidesGlow = ease(f, a(4, 0.45), 10);
  const hexIcon = (cx: number, cy: number, r: number) => range(6).map((i): Pt => [cx + r * Math.sin((i * Math.PI) / 3), cy - r * Math.cos((i * Math.PI) / 3)]);
  return (
    <Bg>
      <TCard x={100} y={150} h={300} start={a(0, 0.05)} letter="A" value="16" tex="1 + 15 = 16" note="nothing per diagonal" />
      <TCard x={1000} y={150} h={300} start={a(1, 0.0)} letter="B" value="21" tex="6 + 15 = 21" note="points, not regions" />
      <Vis a={a(1, 0.2)}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          <MiniHex cx={1670} cy={310} r={90} corners dots />
        </svg>
      </Vis>
      <TCard x={100} y={480} h={340} start={a(2, 0.0)} letter="C" value="24" tex="9 + 15 = 24" note="forgot the starting 1" />
      <Vis a={a(3, 0.05)}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          <MiniHex cx={760} cy={610} r={78} diags />
        </svg>
      </Vis>
      <Say x={760} y={700} center start={a(3, 0.3)} size={36} color={C.ink}>regular → 24</Say>
      <Say x={130} y={755} start={a(3, 0.6)} size={38} color={ERR}>ruled out: no three at one point</Say>
      <TCard x={1000} y={480} h={340} start={a(4, 0.0)} letter="E" value="31" tex="25 + 6 = 31" note="sides don't cut the inside" />
      <Vis a={a(4, 0.45)}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          <path d={`M ${hexIcon(1680, 650, 85).map((p) => p.join(' ')).join(' L ')} Z`} fill="#fff" stroke={ERR} strokeWidth={5 + 8 * sidesGlow} strokeLinejoin="round" />
        </svg>
      </Vis>
    </Bg>
  );
};

// ---------- variant: heptagon ----------
const Hept: React.FC<{ tx?: number; ty?: number; k?: number; w?: number; hl?: { from: number; s: number; e?: number } }> = ({ tx = 0, ty = 0, k = 1, w = 4, hl }) => {
  const f = useCurrentFrame();
  const T = (p: Pt) => `${tx + p[0] * k},${ty + p[1] * k}`;
  const o = hl ? ease(f, hl.s, 8) * (hl.e === undefined ? 1 : 1 - ease(f, hl.e, 10)) : 0;
  return (
    <g>
      <path d={`M ${H7.map(T).join(' L ')} Z`} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {H7_DIAGS.map(([i, j]) => <line key={`${i}-${j}`} x1={tx + H7[i][0] * k} y1={ty + H7[i][1] * k} x2={tx + H7[j][0] * k} y2={ty + H7[j][1] * k} stroke={GRN} strokeWidth={w} strokeLinecap="round" opacity={0.85} />)}
      {hl && o > 0.01 && <g opacity={o}>{[2, 3, 4, 5].map((j) => <line key={j} x1={tx + H7[0][0] * k} y1={ty + H7[0][1] * k} x2={tx + H7[j][0] * k} y2={ty + H7[j][1] * k} stroke={VIO} strokeWidth={10} strokeLinecap="round" />)}
        <circle cx={tx + H7[0][0] * k} cy={ty + H7[0][1] * k} r={26} fill="none" stroke={VIO} strokeWidth={8} /></g>}
    </g>
  );
};
const VQ1 = 'A convex heptagon (7 corners) has all its diagonals drawn.';
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Stg><Hept /></Stg>
    <Card x={RX} y={200} w={860} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '24px 34px' }}>
      <div>{VQ1}</div>
      <div style={{ marginTop: 18, opacity: ease(useCurrentFrame(), at(scene, 1, 0.05), 12) }}>No three diagonals meet at one point. How many regions inside?</div>
    </Card>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.32, padding: '20px 34px' }}>
      A convex heptagon (7 corners) has all its diagonals drawn. No three diagonals meet at one point. How many regions inside?
    </Card>
    <Stg><Hept tx={290} ty={370} k={0.6} w={3} /></Stg>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

const OC = [VIO, '#3c83f6', C.amber];
const VA: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const ords = [[0, 1, 2], [1, 0, 2], [2, 1, 0], [0, 2, 1], [1, 2, 0], [2, 0, 1]];
  return (
    <Bg>
      <Stg><Hept hl={{ from: 0, s: a(0, 0.15), e: a(1, 0) }} /></Stg>
      <Confetti x={1760} y={650} start={a(4, 0.82)} seed={11} />
      <Say x={RX} y={118} start={a(0, 0.1)} size={38} color={C.muted}>diagonals</Say>
      <Eq x={RX} y={165} start={a(0, 0.35)} tex="7 \times 4 = 28" size={52} />
      <Eq x={1400} y={165} start={a(0, 0.72)} tex="28 \div 2 = 14" size={52} color={OK} />
      <Say x={RX} y={285} start={a(1, 0.05)} size={38} color={C.muted}>crossings: leave out 3 corners</Say>
      {range(7).map((i) => <Chip key={i} x={RX + i * 92} y={345} size={78} start={a(1, 0.1 + 0.04 * i)} grey={i >= 4} greyAt={a(1, 0.45)} />)}
      <Eq x={RX} y={450} start={a(1, 0.7)} tex="7 \times 6 \times 5 = 210" size={46} />
      <Eq x={1480} y={450} start={a(3, 0.4)} tex="210 \div 6 = 35" size={46} color={OK} />
      <OrderDots rows={ords} start={(r) => a(2, 0.1 + 0.07 * r)} />
      <Eq x={1420} y={585} start={a(2, 0.55)} tex="3 \times 2 \times 1 = 6" size={52} />
      <Eq x={RX} y={735} start={a(4, 0.3)} tex="1 + 14 + 35 = 50" size={66} color={OK} />
      <Badge x={1760} y={650} d={230} start={a(4, 0.82)} value="50" />
    </Bg>
  );
};
/** Three coloured dots per row, so the six orders of the same three corners are visible. */
const OrderDots: React.FC<{ rows: number[][]; start: (r: number) => number }> = ({ rows, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((o, r) => o.map((k, c) => (
        <div key={`${r}${c}`} style={{ position: 'absolute', left: RX + (r >= 3 ? 200 : 0) + c * 55 + 5, top: 545 + (r % 3) * 55 + 5, width: 38, height: 38, borderRadius: '50%', background: OC[k], opacity: ease(f, start(r), 10) }} />
      )))}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Stg>
        <Hexagon />
        {ORDER.map((n) => <Diag key={n} n={n} w={5} />)}
        {CROSSINGS.map((p, i) => <Dot key={i} pt={p} r={8} />)}
        <Labels />
      </Stg>
      <Card x={RX} y={170} w={860} start={a(0, 0.2)} color={GRN} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.25, padding: '18px 30px' }}>
        A new diagonal adds <b style={{ color: GRN }}>1 + its crossings</b>
        <div style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginTop: 8 }}>(no three meet at one point)</div>
      </Card>
      <Eq x={RX} y={470} start={a(1, 0.35)} tex="\text{regions} = 1 + \text{diagonals} + \text{crossings}" size={44} />
      <SignOff start={a(2, 0.1)} text="Try a pentagon next!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-long': Sol1Long,
  'sol1-short': Sol1Short,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the hexagon with every diagonal and the little middle triangle ----------
export const Thumb: React.FC = () => {
  const tri = [X('AD', 'BE'), X('AD', 'CF'), X('BE', 'CF')] as Pt[];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How many</span>, <span key="b" style={{ color: GRN }}>regions?</span>]}>
      <svg viewBox="214 90 692 720" style={{ width: '100%', height: '100%' }}>
        <Hexagon width={9} />
        <Tint poly={tri} o={0.7} color={C.amber} />
        {ORDER.map((n) => <Diag key={n} n={n} w={10} />)}
      </svg>
    </ThumbFrame>
  );
};
