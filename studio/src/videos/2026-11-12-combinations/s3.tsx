import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { Chp, F, Pl, SvgText, Tk, lerp, rng } from './fig';
import { AMB, BLU, Chime, Chips, Eq, GRN, Mk, ROSE, SLT, Say, Tag, TEAL, TICK, TokRow, VIO, pulse, ta, tg, tk, tn, tro, tsl, tt, win, type ChipState } from './parts';

// =====================================================================================
// Figure E1: library books.
const SHADES = ['#dfe3ec', '#d6dbe6', '#e6e3d8', '#dcd8cb', '#e2e6e0', '#d4dbd6', '#e5dfe6', '#dad5df'];
const Books: React.FC<{ shelfO?: number; appear: number[]; lift?: number[]; lines?: Record<number, string>; frame?: { idx: number[]; o: number; label?: boolean }; dim?: number }> = ({ shelfO = 1, appear, lift = [], lines = {}, frame, dim = 0 }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <line x1={100} y1={520} x2={900} y2={520} stroke={SLT} strokeWidth={6} strokeLinecap="round" opacity={shelfO} />
      {rng(8).map((i) => {
        const o = ease(f, appear[i], 8);
        const ly = -(lift[i] ?? 0) * 44;
        return (
          <g key={i} opacity={o * (1 - dim)} transform={`translate(0 ${ly})`}>
            <rect x={140 + 90 * i} y={310} width={70} height={210} rx={8} fill={SHADES[i]} stroke={lines[i] ?? '#a7afbf'} strokeWidth={lines[i] ? 7 : 3} />
            <line x1={140 + 90 * i + 14} y1={350} x2={140 + 90 * i + 56} y2={350} stroke="#b8bfce" strokeWidth={5} />
            <line x1={140 + 90 * i + 14} y1={470} x2={140 + 90 * i + 56} y2={470} stroke="#b8bfce" strokeWidth={5} />
          </g>
        );
      })}
      {frame && frame.o > 0 && (() => {
        const a = Math.min(...frame.idx);
        const b = Math.max(...frame.idx);
        return (
          <g opacity={frame.o}>
            <rect x={140 + 90 * a - 16} y={250 - 44} width={90 * (b - a) + 70 + 32} height={290} rx={26} fill="rgba(12,194,129,0.12)" stroke={GRN} strokeWidth={7} strokeDasharray="16 12" />
            <SvgText x={140 + 90 * a + (90 * (b - a) + 70) / 2} y={590} t="a group" size={54} color={C.ink} />
          </g>
        );
      })()}
    </Stage>
  );
};
const bookAppear = (scene: Scene) => rng(8).map((i) => at(scene, 0, 0.2) + i * 4);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = [1, 2, 3];
  const g2 = [5, 6, 7];
  const w1 = win(f, at(scene, 1, 0.12), at(scene, 1, 0.42));
  const w2 = win(f, at(scene, 1, 0.46), at(scene, 1, 0.9));
  const lift = rng(8).map((i) => (g1.includes(i) ? w1 : g2.includes(i) ? w2 : 0));
  const lines: Record<number, string> = {};
  g1.forEach((i) => { if (w1 > 0.3) lines[i] = GRN; });
  g2.forEach((i) => { if (w2 > 0.3) lines[i] = GRN; });
  const q = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.99));
  return (
    <>
      <Say x={140} y={118} start={0} size={66} weight={900} w={900}>Ava's trip</Say>
      <Books shelfO={ease(f, 0, 14)} appear={bookAppear(scene)} lift={lift} lines={lines} frame={w1 > 0.1 ? { idx: g1, o: w1 } : { idx: g2, o: w2 }} />
      <Eq x={1100} y={230} start={at(scene, 0, 0.45)} tex={`\\text{take } ${tk('3')}`} size={84} />
      <Tag x={1480} y={238} start={at(scene, 0, 0.62)} color={BLU} size={50}>8 books</Tag>
      <div style={{ position: 'absolute', left: 1100, top: 400, width: 220, fontSize: 200, fontWeight: 900, color: GRN, opacity: Math.max(q, F(f, at(scene, 1, 0.55), 10)) }}>?</div>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const nO = pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.62));
  const kO = g(1, 0.78);
  const lines: Record<number, string> = {};
  rng(8).forEach((i) => { if (nO > 0.3) lines[i] = BLU; });
  [0, 1, 2].forEach((i) => { if (kO > 0.3) lines[i] = VIO; });
  const lift = [kO, kO, kO, 0, 0, 0, 0, 0];
  const rev = at(scene, 3, 0.88);
  const pp = pop(f, rev);
  return (
    <>
      <Say x={140} y={118} start={0} size={66} weight={900} w={900}>Ava's trip</Say>
      <Books appear={rng(8).map(() => -20)} lift={lift} lines={lines} />
      <Pl f={f} x={1100} y={120} color={GRN} start={at(scene, 0, 0.5)} size={46}>order doesn't matter → choose</Pl>
      <Eq x={1100} y={200} start={at(scene, 1, 0.3)} tex={`${tn('n')} = ${tn('8')}`} size={72} />
      <Eq x={1440} y={200} start={at(scene, 1, 0.75)} tex={`${tk('k')} = ${tk('3')}`} size={72} />
      <TokRow x={1100} y={295} size={72} toks={[
        { tex: tt('8'), show: g(2, 0.32) },
        { tex: '\\times', show: g(2, 0.4) },
        { tex: tt('7'), show: g(2, 0.44) },
        { tex: '\\times', show: g(2, 0.52) },
        { tex: tt('6'), show: g(2, 0.56) },
        { tex: '=', show: g(2, 0.72) },
        { tex: tt('336'), show: g(2, 0.8) },
      ]} />
      <Eq x={1100} y={385} start={at(scene, 3, 0.08)} tex={`${ta('3 \\times 2 \\times 1')} = ${ta('6')}`} size={72} />
      <Eq x={1100} y={470} start={at(scene, 3, 0.48)} tex={`${tt('336')} \\div ${ta('6')} = ${tg('56')}`} size={72} />
      <Eq x={1100} y={555} start={at(scene, 3, 0.74)} tex={`\\binom{${tn('8')}}{${tk('3')}} = ${tg('56')}`} size={72} />
      {pp > 0 && (
        <div style={{ position: 'absolute', left: 1520, top: 570, background: C.green, color: '#fff', borderRadius: 36, padding: '4px 40px', fontSize: 92, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${pp})` }}>56</div>
      )}
      <Chime at={at(scene, 3, 0.97)} />
      <Mk x={1790} y={311} ok={false} start={at(scene, 4, 0.45)} />
      <Tag x={1100} y={720} start={at(scene, 4, 0.5)} color={C.red} size={44}>336: every book in every order</Tag>
    </>
  );
};

// =====================================================================================
// Figure E2: the committee.
const BX = (i: number) => 160 + 110 * i;
const CH2 = ['90', '114', '115', '130', '195'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const QCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: 60, top: 112, width: 1800, background: C.card, borderRadius: 28, padding: '12px 30px', fontSize: 42, fontWeight: 600, lineHeight: 1.28, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
);

const E2Fig: React.FC<{ boys?: number[]; girls?: number[]; rb?: number[]; rg?: number[]; lab?: number; dim?: number }> = ({ boys = [1, 1, 1, 1, 1, 1], girls = [1, 1, 1, 1], rb = [], rg = [], lab = 1, dim = 0 }) => (
  <Stage>
    <g opacity={1 - dim}>
      {boys.map((o, i) => <Tk key={`b${i}`} cx={BX(i)} cy={330} r={40} sq fill="#cbd5e1" outline={SLT} o={o} ring={rb[i] ?? 0} ringColor={SLT} />)}
      {girls.map((o, i) => <Tk key={`g${i}`} cx={BX(i)} cy={470} r={40} fill="#fbcfe0" outline={ROSE} o={o} ring={rg[i] ?? 0} ringColor={ROSE} />)}
      <SvgText x={BX(5) + 70} y={330} t="6 boys" size={48} color={SLT} o={lab * boys[5]} anchor="start" />
      <SvgText x={BX(3) + 70} y={470} t="4 girls" size={48} color={ROSE} o={lab * girls[3]} anchor="start" />
    </g>
  </Stage>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bo = rng(6).map((i) => F(f, at(scene, 0, 0.55 + i * 0.03), 8));
  const go = rng(4).map((i) => F(f, at(scene, 0, 0.78 + i * 0.04), 8));
  return (
    <>
      <QCard>
        A <Mark on={at(scene, 0, 0.1)}>committee of 4</Mark> is chosen from <Mark on={at(scene, 0, 0.55)}>6 boys and 4 girls</Mark>. It must have <Mark on={at(scene, 1, 0.1)}>at least 2 girls</Mark>. <Mark on={at(scene, 1, 0.6)}>How many committees are possible?</Mark>
      </QCard>
      <E2Fig boys={bo} girls={go} />
      <Pl f={f} x={1000} y={320} color={VIO} start={at(scene, 0, 0.18)} size={50}>committee of 4</Pl>
      <Pl f={f} x={1000} y={430} color={ROSE} start={at(scene, 1, 0.45)} size={50}>at least 2 girls</Pl>
      <Chips x={40} y={580} items={chips2((i) => at(scene, 2, 0.2 + i * 0.15))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard>
      A committee of 4 is chosen from 6 boys and 4 girls. It must have at least 2 girls. How many committees are possible?
    </QCard>
    <E2Fig />
    <Pl f={0} x={1000} y={320} color={VIO} start={-20} size={50}>committee of 4</Pl>
    <Pl f={0} x={1000} y={430} color={ROSE} start={-20} size={50}>at least 2 girls</Pl>
    <Chips x={40} y={580} items={chips2(() => -20)} />
    <Countdown scene={scene} seconds={5} x={1650} y={700} tick={TICK} />
  </>
);

/** Two scenes: part 1 = lines 0-5 (ends on the 115 reveal, then a hold), part 2 = lines 6-11. L() takes the original line numbers. */
const Ex2SolveImpl: React.FC<{ scene: Scene; part: 1 | 2 }> = ({ scene, part }) => {
  const f = useCurrentFrame();
  const L = (o: number, t = 0) => (part === 2 ? (o < 6 ? -1000 : at(scene, o - 6, t)) : at(scene, o, t));
  const g = (i: number, t: number, d = 10) => F(f, L(i, t), d);
  const caseOut = 1 - g(6, 0.0, 10);
  const rg = [0, 1, 2, 3].map((i) => (f < L(3, 0) ? (i < 2 ? win(f, L(1, 0.5), L(3, 0.0)) : 0) : f < L(4, 0) ? (i < 3 ? win(f, L(3, 0.4), L(4, 0.0)) : 0) : f < L(6, 0) ? win(f, L(4, 0.25), L(6, 0.0)) : 0));
  const rb = [0, 1, 2, 3, 4, 5].map((i) => (f < L(3, 0) ? (i < 2 ? win(f, L(1, 0.7), L(3, 0.0)) : 0) : f < L(4, 0) ? (i < 1 ? win(f, L(3, 0.55), L(4, 0.0)) : 0) : 0));
  const rev = L(5, 0.95);
  const rt = L(5, 0.72);
  const X = 900;
  const col = [900, 1250, 1580];
  return (
    <>
      <E2Fig rg={rg} rb={rb} lab={0} />
      <div style={{ opacity: caseOut }}>
        {['2 girls', '3 girls', '4 girls'].map((t, i) => (
          <Tag key={t} x={col[i]} y={250} start={g(0, 0.25 + i * 0.2) > 0 ? L(0, 0.25 + i * 0.2) : 0} color={ROSE} size={42}>{t}</Tag>
        ))}
        <Say x={col[0] + 205} y={246} start={L(0, 0.45)} w={50} size={56} weight={900} color={C.muted}>+</Say>
        <Say x={col[1] + 205} y={246} start={L(0, 0.65)} w={50} size={56} weight={900} color={C.muted}>+</Say>
        <Eq x={col[0]} y={330} start={L(1, 0.3)} tex={`\\binom{${tro('4')}}{2} = ${tro('6')}`} size={52} />
        <Eq x={col[0]} y={430} start={L(1, 0.72)} tex={`\\binom{${tsl('6')}}{2} = ${tsl('15')}`} size={52} />
        <Eq x={col[0]} y={540} start={L(2, 0.5)} tex={`${tro('6')} \\times ${tsl('15')} = ${tg('90')}`} size={48} />
        <Eq x={col[1]} y={330} start={L(3, 0.2)} tex={`\\binom{${tro('4')}}{3} = ${tro('4')}`} size={52} />
        <Eq x={col[1]} y={430} start={L(3, 0.45)} tex={`\\binom{${tsl('6')}}{1} = ${tsl('6')}`} size={52} />
        <Eq x={col[1]} y={540} start={L(3, 0.75)} tex={`${tro('4')} \\times ${tsl('6')} = ${tg('24')}`} size={48} />
        <Eq x={col[2] + 60} y={340} start={L(4, 0.5)} tex={`${tg('1')}`} size={110} />
        <Eq x={X} y={680} start={L(5, 0.3)} tex={`${tg('90')} + ${tg('24')} + ${tg('1')} = ${f >= rt ? tg('115') : '{\\color{transparent}115}'}`} size={64} />
      </div>
      <Pl f={f} x={X} y={250} color={GRN} start={L(6, 0.3)} size={46}>all − bad</Pl>
      <Eq x={X} y={340} start={L(7, 0.15)} tex={`\\binom{10}{4} = ${tt('210')}`} size={56} />
      <Eq x={X} y={440} start={L(7, 0.6)} tex={`\\text{no girls: }\\binom{6}{4} = ${tsl('15')}`} size={52} />
      <Eq x={X} y={550} start={L(8, 0.2)} tex={`\\text{one girl: } 4 \\times \\binom{6}{3} = 4 \\times 20 = ${tsl('80')}`} size={48} />
      <Eq x={X} y={660} start={L(9, 0.3)} tex={`${tt('210')} - ${tsl('15')} - ${tsl('80')} = ${tg('115')}`} size={60} />
      <Mk x={X + 660} y={680} ok start={L(9, 0.8)} />
      <Chips
        x={40}
        y={580}
        items={chips2(() => -20, [{ dim: L(10, 0.4) }, { dim: L(10, 0.85) }, { right: rev }, { dim: L(11, 0.45) }, { dim: L(11, 0.9) }])}
        tags={{ 0: { text: 'exactly 2 only', start: L(10, 0.45) }, 1: { text: '90 + 24', start: L(10, 0.9), dy: 52 }, 3: { text: '210 − 80', start: L(11, 0.5) }, 4: { text: '210 − 15', start: L(11, 0.95), dy: 52 } }}
      />
      {part === 1 && <Chime at={L(5, 0.96)} />}
    </>
  );
};
export const Ex2Solve: SceneComponent = ({ scene }) => <Ex2SolveImpl scene={scene} part={1} />;
export const Ex2Solve2: SceneComponent = ({ scene }) => <Ex2SolveImpl scene={scene} part={2} />;
void [lerp, Chp];
