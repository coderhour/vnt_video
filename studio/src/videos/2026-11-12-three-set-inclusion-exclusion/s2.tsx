import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLU, Chime, Chips, GRN, PINK, Say, SLATE, TICK, VIO, cl, tC, tG, type ChipState } from './parts';
import { bump, Chip, F, mkT, Row } from './ui2';
import { NUM, V3, Venn3, T3 } from './venn3';

const RED = C.red;
const vio = (s: string) => cl('#7b61ff', s);
const A_ = (s: string) => cl('#3c83f6', s);
const B_ = (s: string) => cl('#f59f0a', s);

const Card: React.FC<{ x?: number; y: number; w?: number; start?: number; size?: number; children: React.ReactNode }> = ({ x = 960, y, w = 920, start = 0, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      {children}
    </div>
  );
};

const Ans: React.FC<{ x: number; y: number; start: number; value: string; size?: number }> = ({ x, y, start, value, size = 110 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 200, top: y, width: 400, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, opacity: Math.min(1, s * 2) }}>
      <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '2px 44px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
    </div>
  );
};

/** A region number on the figure (SVG). */
const NUM_S: Record<string, [number, number]> = { A: [-3.0, 1.5], B: [3.0, 1.5] };
const N: React.FC<{ r: string; t: string; color?: string; size?: number; o?: number }> = ({ r, t, color = C.ink, size = 60, o = 1 }) => <T3 p={V3(NUM_S[r] ?? NUM[r])} t={t} color={color} size={size} o={o} />;

// =====================================================================================
// Example 1: 2, 3 or 5 (1..90)
// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene);
  const a = F(f, T(0, 0.5), 22);
  const b = F(f, T(0, 0.62), 22);
  const c = F(f, T(0, 0.74), 22);
  return (
    <>
      <Stage>
        <Venn3 dots={null} m={V3} k={75} uid="e1" a={a} b={b} c={c} names={1} nameTexts={['÷2', '÷3', '÷5']} />
      </Stage>
      <Chip x={1420} y={125} start={2} color={SLATE} size={64}>1 to 90</Chip>
      <Card y={250} start={T(0, 0.05)}>
        How many numbers from 1 to 90 are divisible by <b>at least one</b> of 2, 3 and 5?
      </Card>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene);
  const out6 = T(5, 0.0);
  const lab = (base: string, t: number, v: string) => (f >= t ? `${base}: ${v}` : base);
  const names: [string, string, string] = [lab('÷2', T(1, 0.36), '45'), lab('÷3', T(1, 0.64), '30'), lab('÷5', T(1, 0.93), '18')];
  const lensAB = bump(f, T(2, 0.2), T(3, 0.0));
  const sw = (cond: boolean, x: string, y: string) => (cond ? y : x);
  void sw;
  const reg = {
    lensAB: { color: VIO, o: Math.max(F(f, T(2, 0.2), 12), 0) * (1 - F(f, T(5, 0.3), 10) * 0.5) },
    lensAC: { color: VIO, o: F(f, T(3, 0.02), 12) * (1 - F(f, T(5, 0.3), 10) * 0.5) },
    lensBC: { color: VIO, o: F(f, T(3, 0.5), 12) * (1 - F(f, T(5, 0.3), 10) * 0.5) },
    ABC: { color: GRN, o: F(f, T(4, 0.02), 12) },
  };
  void lensAB;
  const Rw = (y: number, s: number, tex: string, res: string, rs: number, color?: string) => <Row x={1390} y={y} start={s} out={out6} tex={tex} res={res} resAt={rs} size={58} color={color} />;
  return (
    <>
      <Stage>
        <Venn3 dots={null} m={V3} k={75} uid="e1s" names={1} nameTexts={names} union={F(f, T(0, 0.3), 14) * (1 - F(f, T(1, 0.0), 10))} reg={reg} />
        <T3 p={V3([0, 4.35])} t={f >= T(2, 0.9) ? '÷6: 15' : '÷6'} color={VIO} size={48} o={F(f, T(2, 0.55), 8)} />
        <T3 p={V3([-4.2, -2.8])} t={f >= T(3, 0.45) ? '÷10: 9' : '÷10'} color={VIO} size={48} o={F(f, T(3, 0.25), 8)} />
        <T3 p={V3([4.2, -2.8])} t={f >= T(3, 0.92) ? '÷15: 6' : '÷15'} color={VIO} size={48} o={F(f, T(3, 0.72), 8)} />
        <N r="ABC" t={f >= T(4, 0.85) ? '3' : '÷30'} color={GRN} o={F(f, T(4, 0.2), 8)} />
      </Stage>
      <Chip x={1420} y={125} start={2} color={SLATE} size={56}>1 to 90</Chip>
      <Chip x={1420} y={215} start={T(0, 0.1)} out={T(1, 0.0)} color={C.ink} size={50}>at least one → 3-set formula</Chip>
      {Rw(215, T(1, 0.12), '90 \\div 2 =', '45', T(1, 0.36))}
      {Rw(285, T(1, 0.46), '90 \\div 3 =', '30', T(1, 0.64))}
      {Rw(355, T(1, 0.7), '90 \\div 5 =', '18', T(1, 0.93))}
      {Rw(440, T(2, 0.5), '90 \\div 6 =', '15', T(2, 0.9), '#7b61ff')}
      {Rw(510, T(3, 0.22), '90 \\div 10 =', '9', T(3, 0.45), '#7b61ff')}
      {Rw(580, T(3, 0.7), '90 \\div 15 =', '6', T(3, 0.92), '#7b61ff')}
      {[30, 60, 90].map((n, i) => (
        <Chip key={n} x={1260 + i * 150} y={670} start={T(4, 0.4 + i * 0.12)} out={out6} color={GRN} size={56} popIn>
          {n}
        </Chip>
      ))}
      <Row x={1390} y={230} start={T(5, 0.02)} tex={`${A_('45')} + ${B_('30')} + ${tC('18')} =`} res="93" resAt={T(5, 0.3)} size={64} />
      <Row x={1390} y={330} start={T(5, 0.45)} tex={`${vio('15 + 9 + 6')} =`} res={vio('30')} resAt={T(5, 0.92)} size={64} />
      <Row x={1390} y={450} start={T(6, 0.05)} tex="93 - 30 =" res="63" resAt={T(6, 0.3)} size={64} />
      <Row x={1390} y={550} start={T(6, 0.42)} tex={`63 + ${tG('3')} =`} res="66" resAt={T(6, 0.88)} size={64} />
      <Ans x={1390} y={650} start={T(6, 0.88)} value="66" />
      <Chime at={T(6, 0.97)} />
      <Confetti x={1390} y={740} start={T(6, 0.9)} seed={5} />
    </>
  );
};

// =====================================================================================
// Example 2: exactly one of 6, 10, 15 (1..1000)
// =====================================================================================
const CH2 = ['200', '233', '266', '299', '332'];
const E2Question: React.FC<{ s: number }> = ({ s }) => (
  <Card y={235} start={s}>
    How many integers from 1 to 1000 are divisible by <b>exactly one</b> of 6, 10 and 15?
  </Card>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene);
  const tint = F(f, T(1, 0.4), 14);
  const chips: ChipState[] = CH2.map((label, i) => ({ label, start: [T(2, 0.2), T(2, 0.45), T(2, 0.78), T(3, 0.1), T(3, 0.55)][i] }));
  return (
    <>
      <Stage>
        <Venn3 dots={null} m={V3} k={75} uid="e2" a={F(f, 6, 18)} b={F(f, 12, 18)} c={F(f, 18, 18)} names={1} nameTexts={['÷6', '÷10', '÷15']} reg={{ A: { color: BLU, o: 0.5 * tint }, B: { color: AMB, o: 0.5 * tint }, C: { color: PINK, o: 0.5 * tint } }} />
      </Stage>
      <Chip x={1420} y={125} start={2} color={SLATE} size={56}>1 to 1000</Chip>
      <E2Question s={T(1, 0.02)} />
      <Chip x={1420} y={455} start={T(1, 0.4)} color={C.ink} size={52} popIn>exactly one</Chip>
      <Chips x={930} y={600} items={chips} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Venn3 dots={null} m={V3} k={75} uid="t2" names={1} nameTexts={['÷6', '÷10', '÷15']} reg={{ A: { color: BLU, o: 0.5 }, B: { color: AMB, o: 0.5 }, C: { color: PINK, o: 0.5 } }} />
    </Stage>
    <Card y={125} start={-10}>
      How many integers from 1 to 1000 are divisible by <b>exactly one</b> of 6, 10 and 15?
    </Card>
    <Chips x={930} y={370} items={CH2.map((label) => ({ label, start: -10 }))} />
    <Countdown scene={scene} seconds={5} x={1420} y={750} tick={TICK} />
  </>
);

const Ex2SolveFn: React.FC<{ scene: Scene; base: number }> = ({ scene, base }) => {
  const f = useCurrentFrame();
  const T = mkT(scene, base);
  const first = base < 9;
  const out6 = T(5, 0.0);
  // region glow timeline
  const gl = (t: number) => bump(f, t, t + 20);
  const lensOf = (t: number, end?: number) => F(f, t, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  const outer = F(f, T(5, 0.0), 12);
  const reg: Record<string, { color: string; o: number }> = {
    A: { color: BLU, o: Math.max(gl(T(0, 0.12)), outer * 0.55) },
    B: { color: AMB, o: Math.max(gl(T(0, 0.3)), outer * 0.55) },
    C: { color: PINK, o: Math.max(gl(T(0, 0.46)), outer * 0.55) },
    ABC: { color: GRN, o: Math.max(F(f, T(1, 0.0), 12) * 0.8, 0) },
    lensAB: { color: VIO, o: lensOf(T(3, 0.02), T(3, 0.99)) * 0.8 },
    lensAC: { color: VIO, o: lensOf(T(4, 0.05), T(4, 0.6)) * 0.8 },
    lensBC: { color: VIO, o: lensOf(T(4, 0.25), T(4, 0.8)) * 0.8 },
  };
  const unionO = base >= 9 ? bump(f, T(9, 0.45), T(10, 0.0)) : 0;
  // --- the 233 reveal ---
  const rev = T(8, 0.9);
  // --- right-panel rows ---
  const lab6 = (t: number, a: string, b: string) => (
    <T3 p={V3([0, 0])} t="" o={0} key={a + b + t} />
  );
  void lab6;
  const mini = (y: number, s: number, tex: string) => <Row x={1390} y={y} start={s} out={T(5, 0)} tex={tex} size={48} color={C.muted} />;
  const rowA = (y: number, s: number, tex: string, res: string, rs: number, color?: string) => <Row x={1390} y={y} start={s} tex={tex} res={res} resAt={rs} size={52} color={color} />;
  const list = [
    { n: '200', y: 245 },
    { n: '233', y: 345 },
    { n: '266', y: 445 },
    { n: '299', y: 560 },
    { n: '332', y: 650 },
  ];
  const chipAt: Record<string, number> = { '233': -9999, '332': T(9, 0.05), '266': T(9, 0.5), '299': T(10, 0.05), '200': T(10, 0.5) };
  const ChoiceRow = (n: string, i: number, y: number, tag: React.ReactNode, tagAt: number) => {
    const o = ease(f, chipAt[n], 8);
    const ok = n === '233';
    return (
      <div key={n} style={{ position: 'absolute', left: 960, top: y, display: 'flex', alignItems: 'center', gap: 26, opacity: o, whiteSpace: 'nowrap' }}>
        <div style={{ background: ok ? C.green : f >= tagAt + 0 && n === '200' ? RED : '#d9dce4', color: ok || n === '200' ? '#fff' : '#6b7280', borderRadius: 18, padding: '8px 24px', fontSize: 52, fontWeight: 800, minWidth: 200 }}>
          <span style={{ opacity: 0.7, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {n}
        </div>
        <div style={{ opacity: ease(f, tagAt, 8), fontSize: 46, fontWeight: 800, color: C.ink }}>{tag}</div>
      </div>
    );
  };
  return (
    <>
      <Stage>
        <Venn3 dots={null} m={V3} k={75} uid={`e2s${base}`} names={1} nameTexts={['÷6', '÷10', '÷15']} union={unionO} reg={reg} />
        {first && (
          <>
            <N r="A" t="6 alone" color={BLU} size={50} o={F(f, T(0, 0.12), 8) * (1 - F(f, T(5, 0.6), 8))} />
            <N r="B" t="10 alone" color={AMB} size={50} o={F(f, T(0, 0.3), 8) * (1 - F(f, T(6, 0.1), 8))} />
            <N r="C" t="15 alone" color={PINK} size={50} o={F(f, T(0, 0.46), 8) * (1 - F(f, T(7, 0.1), 8))} />
          </>
        )}
        {!first && null}
        <N r="ABC" t="33" color={GRN} size={64} o={F(f, T(2, 0.85), 8)} />
        <N r="A" t="133" color={BLU} size={64} o={F(f, T(5, 0.9), 8)} />
        <N r="B" t="67" color={AMB} size={64} o={F(f, T(6, 0.9), 8)} />
        <N r="C" t="33" color={PINK} size={64} o={F(f, T(7, 0.9), 8)} />
        {/* lens totals (L4-L5), gone at L6 */}
        <T3 p={V3([0, 4.35])} t="6&10: 33" color={VIO} size={48} o={F(f, T(3, 0.88), 8) * (1 - F(f, out6, 8))} />
        <T3 p={V3([-4.2, -2.8])} t="6&15: 33" color={VIO} size={48} o={F(f, T(4, 0.2), 8) * (1 - F(f, out6, 8))} />
        <T3 p={V3([4.2, -2.8])} t="10&15: 33" color={VIO} size={48} o={F(f, T(4, 0.4), 8) * (1 - F(f, out6, 8))} />
        {(['AB', 'AC', 'BC'] as const).map((r) => (
          <N key={r} r={r} t="0" color={SLATE} size={56} o={F(f, T(4, 0.7), 8)} />
        ))}
      </Stage>
      <Chip x={1420} y={125} start={2} color={SLATE} size={50}>exactly one of 6, 10, 15</Chip>
      {first && (
        <>
          <Chip x={1420} y={215} start={T(0, 0.72)} out={T(1, 0.0)} color={C.ink} size={48}>fill from the middle out</Chip>
          {mini(215, T(1, 0.93), '30 \\div 6 = 5')}
          {mini(275, T(1, 0.96), '30 \\div 10 = 3')}
          {mini(335, T(1, 0.99), '30 \\div 15 = 2')}
          <Chip x={1420} y={400} start={T(1, 0.9)} out={out6} color={GRN} size={52}>smallest: 30</Chip>
          <Row x={1390} y={490} start={T(2, 0.05)} out={out6} tex="1000 \div 30 =" res="33 \text{ r } 10" resAt={T(2, 0.35)} size={52} />
          <Row x={1390} y={552} start={T(3, 0.3)} out={out6} tex="\text{lcm}(6, 10) = 30" size={50} />
          <Row x={1390} y={612} start={T(4, 0.1)} out={out6} tex="\text{lcm}(6, 15) = 30" size={50} />
          <Row x={1390} y={672} start={T(4, 0.3)} out={out6} tex="\text{lcm}(10, 15) = 30" size={50} />
          <Chip x={1420} y={740} start={T(4, 0.85)} out={out6} color={SLATE} size={48}>pair parts: empty</Chip>
          {rowA(212, T(5, 0.05), '1000 \\div 6 =', '166 \\text{ r } 4', T(5, 0.5))}
          {rowA(274, T(5, 0.6), '166 - 33 =', '133', T(5, 0.9), '#3c83f6')}
          <Row x={1390} y={352} start={T(6, 0.05)} tex="1000 \div 10 = 100" size={46} color={C.muted} />
          {rowA(414, T(6, 0.35), '100 - 33 =', '67', T(6, 0.9), '#d97706')}
          <Row x={1390} y={497} start={T(7, 0.1)} tex="1000 \div 15 = 66 \text{ r } 10" size={46} color={C.muted} />
          {rowA(559, T(7, 0.4), '66 - 33 =', '33', T(7, 0.9), '#ec4899')}
          <Row x={1390} y={645} start={T(8, 0.05)} tex={`${A_('133')} + ${B_('67')} + ${tC('33')} =`} res={tG('233')} resAt={rev} size={56} />
          <Ans x={1390} y={720} start={rev} value="233" size={100} />
          <Chime at={T(8, 0.97)} />
          <Confetti x={1390} y={760} start={rev + 2} seed={9} />
        </>
      )}
      {!first && (
        <>
          {list.map((l, i) => {
            const n = l.n;
            const tag: React.ReactNode =
              n === '332' ? <Tex tex="166 + 100 + 66" size={46} /> :
              n === '266' ? <div><Tex tex="332 - 99 + 33" size={46} /><div style={{ fontSize: 36, color: C.muted, marginTop: -4 }}>at least one · 99 = 33 × 3</div></div> :
              n === '299' ? <Tex tex="332 - 33" size={46} /> :
              n === '200' ? <><Tex tex="332 - 99" size={46} /><span style={{ border: `5px solid ${RED}`, borderRadius: 26, padding: '2px 14px', marginLeft: 8, display: 'inline-block' }}><Tex tex="-\,33" size={46} color={RED} /></span></> :
              <span style={{ color: C.green }}>✓ the answer</span>;
            const tagAt = n === '233' ? -9999 : chipAt[n] + 6;
            return ChoiceRow(n, i, l.y, tag, tagAt);
          })}
        </>
      )}
    </>
  );
};
export const Ex2Solve: SceneComponent = ({ scene }) => <Ex2SolveFn scene={scene} base={0} />;
export const Ex2Solve2: SceneComponent = ({ scene }) => <Ex2SolveFn scene={scene} base={9} />;

// =====================================================================================
// Example 3: the sports
// =====================================================================================
const CH3 = ['3', '7', '11', '14', '25'];
const SPORTS: [string, string, string] = ['Soccer', 'Basketball', 'Tennis'];
const E3Fig: React.FC<{ uid: string; counts?: [number, number, number]; countAt?: [number, number, number]; f: number; a?: [number, number, number]; reg?: Record<string, { color: string; o: number }>; box?: number; q?: number; mid?: string; midAt?: number; midPulse?: number; qOut?: Record<string, number> }> = ({ uid, f, a = [1, 1, 1], reg, box = 1, q = 1, mid = '?', midPulse = 0, countAt = [-9999, -9999, -9999], qOut = {} }) => {
  const lbl: [number, number][] = [[-4.0, 3.9], [3.5, 3.9], [3.0, -4.3]];
  const nums = [30, 25, 20];
  const x0 = V3([-5.6, 4.3]);
  const x1 = V3([5.7, -4.9]);
  return (
    <Stage>
      <rect x={x0[0]} y={x0[1]} width={x1[0] - x0[0]} height={x1[1] - x0[1]} rx={22} fill="none" stroke={SLATE} strokeWidth={5} opacity={box} />
      <Venn3 dots={null} m={V3} k={75} uid={uid} a={a[0]} b={a[1]} c={a[2]} names={0} reg={reg} />
      {[0, 1, 2].map((i) => {
        const col = [BLU, AMB, PINK][i];
        const p = V3(lbl[i]);
        const sh = a[i] > 0.5;
        const has = f >= countAt[i];
        return (
          <g key={i}>
            <T3 p={i === 2 ? p : [p[0], p[1] + 0]} t={SPORTS[i]} color={col} size={46} o={sh ? 1 : 0} />
            {has && <T3 p={i === 2 ? [p[0] + 135, p[1] + 0] : [p[0], p[1] + 52]} t={String(nums[i])} color={col} size={58} />}
          </g>
        );
      })}
      {(['A', 'B', 'C', 'AB', 'AC', 'BC'] as const).map((r) => (
        <N key={r} r={r} t="?" color={SLATE} size={64} o={q * (1 - (qOut[r] ?? 0))} />
      ))}
      <T3 p={V3(NUM.ABC)} t={mid} color={GRN} size={mid === '?' ? 64 + 20 * midPulse : 96} o={q} />
    </Stage>
  );
};

const E3Head: React.FC<{ s?: number }> = ({ s = 2 }) => (
  <>
    <Chip x={1440} y={125} start={s} color={SLATE} size={56}>50 students</Chip>
    <Say x={1000} y={215} start={s} size={44} w={880} weight={700}>each plays at least one sport</Say>
  </>
);

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene);
  const reg = { AB: { color: VIO, o: F(f, T(1, 0.85), 12) }, AC: { color: VIO, o: F(f, T(1, 0.85), 12) }, BC: { color: VIO, o: F(f, T(1, 0.85), 12) } };
  const chips: ChipState[] = CH3.map((label, i) => ({ label, start: [T(3, 0.25), T(3, 0.4), T(3, 0.55), T(3, 0.72), T(3, 0.9)][i] }));
  const pulse = f >= T(2, 0.2) ? Math.abs(Math.sin(((f - T(2, 0.2)) / 16) * Math.PI)) : 0;
  return (
    <>
      <E3Fig uid="e3" f={f} a={[F(f, 6, 18), F(f, 12, 18), F(f, 18, 18)]} reg={reg} box={F(f, T(0, 0.7), 12)} countAt={[T(1, 0.15), T(1, 0.42), T(1, 0.62)]} midPulse={pulse} />
      <Chip x={225} y={790} start={T(0, 0.7)} color={SLATE} size={36}>nobody outside</Chip>
      <E3Head s={T(0, 0.05)} />
      <Chip x={1440} y={300} start={T(1, 0.88)} color={VIO} size={52} popIn>exactly two: 11</Chip>
      <Say x={1000} y={400} start={T(2, 0.05)} size={60} w={880} weight={900}>How many play all three?</Say>
      <Chips x={1000} y={540} items={chips} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <E3Fig uid="t3" f={9999} reg={{ AB: { color: VIO, o: 1 }, AC: { color: VIO, o: 1 }, BC: { color: VIO, o: 1 } }} />
    <Chip x={1440} y={120} start={-10} color={SLATE} size={56}>50 students</Chip>
    <Say x={1000} y={214} start={-10} size={42} w={880} weight={700}>each plays at least one sport</Say>
    <Chip x={1440} y={274} start={-10} color={VIO} size={52}>exactly two: 11</Chip>
    <Say x={1000} y={362} start={-10} size={54} w={880} weight={900}>How many play all three?</Say>
    <Chips x={1000} y={442} items={CH3.map((label) => ({ label, start: -10 }))} />
    <Countdown scene={scene} seconds={5} x={1440} y={790} tick={TICK} />
  </>
);

const Ex3SolveFn: React.FC<{ scene: Scene; base: number }> = ({ scene, base }) => {
  const f = useCurrentFrame();
  const T = mkT(scene, base);
  const out6 = T(5, 0.0);
  const rev = T(5, 0.45);
  const revF = F(f, rev, 8);
  const reg: Record<string, { color: string; o: number }> = {
    AB: { color: VIO, o: 0.6 },
    AC: { color: VIO, o: 0.6 },
    BC: { color: VIO, o: 0.6 },
    ABC: { color: GRN, o: revF * (0.5 + 0.5 * bump(f, rev, rev + 24)) },
    A: { color: BLU, o: 0.55 * F(f, T(6, 0.85), 12) },
    B: { color: AMB, o: 0.55 * F(f, T(6, 0.85), 12) },
    C: { color: PINK, o: 0.55 * F(f, T(6, 0.85), 12) },
  };
  const mid = f >= rev ? '7' : '?';
  const gone = 1 - F(f, T(8, 0.0), 8); // table + rows fade when the choices come back
  // table
  const lx = 1000;
  const cellX = [1250, 1500];
  const RY = [298, 383, 468];
  const tcell = (r: number, c: number, s: number, text: string, color = C.ink, ring = 0) => (
    <div key={`${r}${c}`} style={{ position: 'absolute', left: cellX[c], top: RY[r], width: 230, height: 76, borderRadius: 16, background: '#fff', border: `3px solid ${ring > 0 ? RED : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: ring > 0 ? 62 : 52, fontWeight: 900, color, opacity: ease(f, s, 8), boxShadow: ring > 0 ? '0 0 0 6px rgba(239,67,67,0.3)' : 'none' }}>
      {text}
    </div>
  );
  const rowLab = (r: number, text: string, s: number) => (
    <div style={{ position: 'absolute', left: lx, top: RY[r] + 12, width: 230, fontSize: 46, fontWeight: 800, textAlign: 'right', opacity: ease(f, s, 8) }}>{text}</div>
  );
  const eq = (y: number, s: number, tex: string, res?: string, rs = 0, out?: number, size = 54) => <Row x={1440} y={y} start={s} out={out} tex={tex} res={res} resAt={rs} size={size} />;
  const list = ['3', '7', '11', '14', '25'];
  const chipAt: Record<string, number> = { '7': -9999, '14': T(8, 0.05), '25': T(8, 0.5), '11': T(9, 0.05), '3': T(9, 0.45) };
  const tagOf = (n: string): React.ReactNode =>
    n === '14' ? <><Tex tex="25 - 11" size={46} /> <span style={{ fontSize: 38, color: C.muted }}> (1 extra each?)</span></> :
    n === '25' ? <><Tex tex="75 - 50" size={46} /> <span style={{ fontSize: 38, color: C.muted }}> (stickers)</span></> :
    n === '11' ? <span style={{ color: VIO }}>exactly two</span> :
    n === '3' ? <span style={{ color: RED }}><Tex tex="25 - 2 \times 11" size={46} color={RED} /></span> :
    <span style={{ color: C.green }}>✓ the answer</span>;
  return (
    <>
      <E3Fig uid={`s3${base}`} f={9999} reg={reg} mid={mid} />
      <Chip x={1440} y={125} start={2} color={SLATE} size={56}>50 students</Chip>
      <Chip x={1440} y={228} start={T(0, 0.05)} out={T(1, 0.0)} color={C.ink} size={50} popIn>count stickers</Chip>
      <div style={{ opacity: gone }}>
        <div style={{ position: 'absolute', left: cellX[0], top: 218, width: 230, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, T(2, 0.05), 8) }}>stickers</div>
        <div style={{ position: 'absolute', left: cellX[1], top: 218, width: 230, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, T(2, 0.05), 8) }}>extra</div>
        {rowLab(0, '1 sport', T(2, 0.3))}
        {tcell(0, 0, T(2, 0.3), '1')}
        {tcell(0, 1, T(2, 0.45), '0')}
        {rowLab(1, '2 sports', T(3, 0.1))}
        {tcell(1, 0, T(3, 0.1), '2')}
        {tcell(1, 1, T(3, 0.42), '1')}
        {rowLab(2, '3 sports', T(4, 0.08))}
        {tcell(2, 0, T(4, 0.08), '3')}
        {tcell(2, 1, T(4, 0.3), '2', RED, 1)}
        {base === 0 && (
          <>
            {eq(560, T(1, 0.1), '30 + 25 + 20 =', '75 \\text{ stickers}', T(1, 0.75), out6)}
            {eq(624, T(2, 0.1), '75 - 50 =', '25 \\text{ extra}', T(2, 0.75), out6)}
            {eq(688, T(3, 0.55), '11 \\times 1 =', '11', T(3, 0.9), out6)}
            {eq(752, T(4, 0.5), '25 - 11 =', '14', T(4, 0.9), out6)}
          </>
        )}
        {base === 0 && eq(580, T(5, 0.05), '14 \\div 2 =', tG('7'), rev, undefined, 72)}
        {base === 6 && (
          <>
            {eq(560, T(6, 0.05), `${vio('7 + 11')} =`, '18', T(6, 0.35))}
            {eq(630, T(6, 0.45), '50 - 18 =', '32 \\text{ one sport}', T(6, 0.8))}
                        {eq(700, T(7, 0.05), '32 \\times 1 + 11 \\times 2 + 7 \\times 3', undefined, 0, undefined, 50)}
            {eq(770, T(7, 0.55), '= 32 + 22 + 21 =', '75', T(7, 0.93), undefined, 54)}
          </>
        )}
      </div>
      {base === 0 && (
        <>
          <Ans x={1440} y={682} start={rev} value="7" size={110} />
          <Chime at={T(5, 0.97)} />
          <Confetti x={1440} y={760} start={rev + 2} seed={3} />
        </>
      )}
      {base === 6 &&
        list.map((n, i) => {
          const ok = n === '7';
          const y = 300 + i * 92;
          return (
            <div key={n} style={{ position: 'absolute', left: 1000, top: y, display: 'flex', alignItems: 'center', gap: 26, opacity: ease(f, chipAt[n], 8) * (1 - gone), whiteSpace: 'nowrap' }}>
              <div style={{ background: ok ? C.green : '#d9dce4', color: ok ? '#fff' : '#6b7280', borderRadius: 18, padding: '8px 24px', fontSize: 52, fontWeight: 800, minWidth: 190 }}>
                <span style={{ opacity: 0.7, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
                {n}
              </div>
              <div style={{ opacity: ease(f, chipAt[n] + 8, 8), fontSize: 46, fontWeight: 800 }}>{tagOf(n)}</div>
            </div>
          );
        })}
    </>
  );
};
export const Ex3Solve: SceneComponent = ({ scene }) => <Ex3SolveFn scene={scene} base={0} />;
export const Ex3Solve2: SceneComponent = ({ scene }) => <Ex3SolveFn scene={scene} base={6} />;
void [AMB, NUNITO, B_, A_];
