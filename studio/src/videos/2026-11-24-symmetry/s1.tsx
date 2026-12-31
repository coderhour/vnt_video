import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ANN, Av, BEN, Chip, CYC, LINK, Link, Loop, Mirror, Ov, swapAt, TIE } from './kit';
import { Chime, Eq, Hi, Mk, parts, QCard, Say, sq, wf } from './parts';

// ---------------------------------------------------------------- intro
const SPLITS: [number, number, number][] = [];
for (let c = 0; c <= 8; c++) for (let a = 0; a <= 8 - c; a++) SPLITS.push([a, 8 - c - a, c]);

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [tI, tH] = sq(scene, 1, 'five half');
  const flickA = L(1, 0);
  const flickB = tI + 6; // "five" said: the counter has reached 45
  const k = Math.min(44, Math.floor(ease(f, flickA, flickB - flickA) * 45));
  const sp = SPLITS[f < flickA ? 0 : k];
  const count = f < flickA ? 0 : k + 1;
  const hook = 1 - ease(f, L(1, 0), 8);
  const flickO = ease(f, L(1, 0), 8) * (1 - ease(f, L(2, 0), 10));
  const tTitle = wf(scene, 3, 'symmetry', 0, -6);
  const titleO = ease(f, tTitle, 14);
  const tVan = wf(scene, 2, 'vantee', 0, -4);
  return (
    <>
      {hook > 0 && (
        <>
          <QCard x={160} y={128} w={1600} size={54} o={hook}>Ann, Ben and Cy share 8 candies. In how many ways does Ann get more than Ben?</QCard>
          {[ANN, BEN, CYC].map((c, i) => (
            <div key={i} style={{ opacity: hook }}>
              <Av x={560 + i * 400} y={430} s={150} l={'ABC'[i]} color={c} />
              <div style={{ position: 'absolute', left: 560 + i * 400 - 100, width: 200, top: 512, textAlign: 'center', fontSize: 52, fontWeight: 800 }}>{['Ann', 'Ben', 'Cy'][i]}</div>
            </div>
          ))}
          {Array.from({ length: 8 }, (_, i) => {
            const row = i < 3 ? 0 : i < 6 ? 1 : 2;
            const col = i < 3 ? i : i < 6 ? i - 3 : i - 6;
            const n = row === 2 ? 2 : 3;
            const x = 960 + (col - (n - 1) / 2) * 84;
            const y = 640 + row * 62;
            return <div key={i} style={{ position: 'absolute', left: x - 30, top: y - 22, width: 60, height: 44, borderRadius: 22, background: i % 2 ? '#f472b6' : TIE, opacity: hook, boxShadow: '0 3px 8px rgba(30,40,80,0.2)' }} />;
          })}
        </>
      )}
      {flickO > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 170, textAlign: 'center', opacity: flickO }}>
          <div style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>Ann | Ben | Cy</div>
          <div style={{ fontSize: 150, fontWeight: 900, color: C.ink, marginTop: 10, letterSpacing: 4 }}>{sp[0]} | {sp[1]} | {sp[2]}</div>
          <div style={{ fontSize: 84, fontWeight: 900, color: ANN, marginTop: 30 }}>{count} ways</div>
          <div style={{ marginTop: 40, display: 'flex', justifyContent: 'center' }}>
            <div style={{ transform: `scale(${pop(f, tH - 6)})`, background: LINK, color: '#fff', borderRadius: 999, padding: '4px 54px', fontSize: 100, fontWeight: 900 }}>÷ 2 ?</div>
          </div>
        </div>
      )}
      <Say x={960} y={190} w={1200} align="center" start={L(2, 0)} out={tTitle - 10} size={110} color={C.ink} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, tVan, 12) * (1 - ease(f, tTitle - 10, 10)), transform: `scale(${pop(f, tVan)})` }}>
        <BrandMark size={150} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, textAlign: 'center', opacity: titleO, transform: `translateY(${(1 - titleO) * 30}px)` }}>
        <div style={{ fontSize: 190, fontWeight: 900, color: LINK, lineHeight: 1.1 }}>Symmetry</div>
        <div style={{ fontSize: 84, fontWeight: 800, color: C.ink, marginTop: 30, opacity: ease(f, wf(scene, 3, 'two things'), 12) }}>
          <span style={{ color: ANN }}>swap</span> → <span style={{ color: LINK }}>pair</span> → <span style={{ color: BEN }}>halve</span>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- signals
const Coin: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 100, borderRadius: '50%', background: TIE, border: '6px solid #d4830a', boxSizing: 'border-box', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>H</div>
);
const Die: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={100} height={100} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y }}>
    <rect x={4} y={4} width={92} height={92} rx={18} fill="#fff" stroke={C.ink} strokeWidth={6} />
    {[[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={C.ink} />)}
  </svg>
);
const SquareIcon: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <svg width={190} height={170} viewBox="0 0 190 170" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
    <rect x={30} y={20} width={130} height={130} fill="#fff" stroke={C.ink} strokeWidth={7} />
    <circle cx={95} cy={85} r={65} fill="none" stroke={C.ink} strokeWidth={6} />
    <path d="M 168 20 A 80 80 0 0 1 176 96" fill="none" stroke={LINK} strokeWidth={9} strokeLinecap="round" />
    <path d="M 160 84 L 176 100 L 186 80" fill="none" stroke={LINK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards: { body: React.ReactNode; tag: string; at: number }[] = [
    {
      body: (
        <>
          …Ann gets <Hi on={wf(scene, 0, 'more than')}>more than</Hi> Ben… …Eva <Hi on={wf(scene, 0, 'in front of')}>in front of</Hi> Finn…
        </>
      ),
      tag: 'two equal partners',
      at: wf(scene, 0, 'two equal'),
    },
    { body: <>A <Hi on={wf(scene, 1, 'fair')}>fair</Hi> coin is flipped 6 times…</>, tag: 'equally likely', at: wf(scene, 1, 'equally') },
    { body: <>…the figure <Hi on={wf(scene, 2, 'looks')}>looks the same</Hi> after a turn…</>, tag: 'same after a flip or turn', at: wf(scene, 2, 'flip') },
  ];
  return (
    <>
      {cards.map((c, i) => {
        const y = 150 + i * 240;
        const st = L(i, 0);
        const p = ease(f, st, 14);
        return (
          <div key={i} style={{ position: 'absolute', left: 120, top: y, width: 1680, height: 200, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
            <div style={{ position: 'absolute', left: 30, top: 50, width: 100, height: 100, borderRadius: '50%', background: LINK, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: 170, top: 12, fontSize: 56, fontWeight: 600, whiteSpace: 'nowrap' }}>{c.body}</div>
            <div style={{ position: 'absolute', left: 170, top: 104, opacity: ease(f, c.at, 10) }}>
              <div style={{ background: '#fff', color: LINK, border: `4px solid ${LINK}`, borderRadius: 999, padding: '0 24px', fontSize: 48, fontWeight: 900 }}>{c.tag}</div>
            </div>
          </div>
        );
      })}
      <div style={{ opacity: ease(f, wf(scene, 1, 'coins'), 10) }}><Coin x={1440} y={440} /></div>
      <div style={{ opacity: ease(f, wf(scene, 1, 'dice'), 10) }}><Die x={1580} y={440} /></div>
      <SquareIcon x={1520} y={645} o={ease(f, wf(scene, 2, 'figure'), 10)} />
    </>
  );
};

// ---------------------------------------------------------------- steps
const STEP_TXT = ['Find the swap', 'Check it keeps every rule', 'Set aside the ties', 'Split the rest evenly'];
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [wf(scene, 0, 'find'), wf(scene, 1, 'check'), wf(scene, 2, 'set aside'), wf(scene, 2, 'split')];
  const MX = 1500;
  const tShow = wf(scene, 0, 'swap');
  const tSwap = wf(scene, 0, 'trade');
  const a0: [number, number] = [MX - 170, 340];
  const b0: [number, number] = [MX + 170, 340];
  const pa = swapAt(f, tSwap, a0, b0, -1);
  const pb = swapAt(f, tSwap, b0, a0, 1);
  const tTie = wf(scene, 2, 'ties');
  const drop = ease(f, wf(scene, 2, 'cases'), 20);
  const half = pop(f, starts[3] + 6);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 140, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 40, padding: '24px 40px', boxShadow: '0 8px 28px rgba(30,40,80,0.1)', opacity: ease(f, 0, 12) }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: LINK, marginBottom: 14 }}>Symmetry in 4 steps</div>
        {STEP_TXT.map((s, i) => (
          <div key={i} style={{ ...fadeUp(f, starts[i], 12), display: 'flex', alignItems: 'center', gap: 28, minHeight: 130 }}>
            <div style={{ flex: 'none', width: 84, height: 84, borderRadius: '50%', background: LINK, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.15 }}>{s}</div>
          </div>
        ))}
      </div>
      <Ov>
        <Mirror x={MX} y1={262} y2={680} o={ease(f, tShow, 10)} />
        <Link a={[MX - 170, 512]} b={[MX + 170, 512]} p={ease(f, wf(scene, 1, 'matches'), 20)} bend={-70} w={8} />
        <rect x={MX - 230} y={700} width={460} height={110} rx={20} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, starts[2], 10)} />
      </Ov>
      <Av x={pa[0]} y={pa[1]} s={120} l="A" color={ANN} o={ease(f, tShow, 10)} />
      <Av x={pb[0]} y={pb[1]} s={120} l="B" color={BEN} o={ease(f, tShow, 10)} />
      <Chip x={MX - 300} y={435} w={260} t="one side" color={LINK} o={ease(f, wf(scene, 1, 'one side'), 8)} />
      <Chip x={MX + 40} y={435} w={260} t="the other" color={LINK} o={ease(f, wf(scene, 1, 'the other'), 8)} />
      <Chip x={MX - 50} y={585 + 135 * drop} w={100} t="tie" color={TIE} solid o={ease(f, tTie, 8)} />
      <Say x={MX - 210} y={724} w={140} start={starts[2]} size={48} color={C.muted}>ties</Say>
      <div style={{ position: 'absolute', left: MX - 150, top: 150, width: 300, textAlign: 'center', opacity: half, transform: `scale(${half})`, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: LINK, color: '#fff', borderRadius: 999, padding: '0 40px', fontSize: 72, fontWeight: 900 }}>÷ 2</div>
      </div>
      <Chime at={starts[3] + 10} />
    </>
  );
};

// ---------------------------------------------------------------- demo
const LEFT = ['ABC', 'ACB', 'CAB'];
const RIGHT = ['BAC', 'BCA', 'CBA'];
const KID: Record<string, string> = { A: ANN, B: BEN, C: CYC };
const RY = [370, 480, 590];
const CS = 110; // chip spacing
const LX = 560;
const RX = 1360;
const cx = (base: number, k: number) => base + (k - 1) * CS;

export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const row = (word: string, base: number, y: number, o: number, hi: boolean) =>
    word.split('').map((ch, k) => <Av key={k} x={cx(base, k)} y={y} s={92} l={ch} color={KID[ch]} o={o} ring={hi ? LINK : undefined} />);
  const tHi = wf(scene, 2, 'ann ben cy');
  const tSwap = wf(scene, 2, 'becomes');
  const tEnd = wf(scene, 2, 'cy', 0, 20, 1);
  const sw = f >= tSwap && f < tSwap + 30;
  // overlay chips: A and B of row 1 trade places and land in BAC
  const oa = swapAt(f, tSwap, [cx(LX, 0), RY[0]], [cx(RX, 1), RY[0]], -1, 90, 28);
  const ob = swapAt(f, tSwap, [cx(LX, 1), RY[0]], [cx(RX, 0), RY[0]], 1, 90, 28);
  const links = [wf(scene, 3, 'every order'), wf(scene, 3, 'exactly one'), wf(scene, 3, 'partner')];
  const tHead = wf(scene, 3, 'each pair');
  const tTick = wf(scene, 3, 'ann is in front');
  const tAll = wf(scene, 1, 'are');
  const names = sq(scene, 0, 'ann ben cy');
  const [t6, tHalf, t3] = sq(scene, 4, 'six half three');
  const eq = ['6', '\\div 2', '=3'];
  return (
    <>
      <QCard x={60} y={124} w={1800} size={50} pad="20px 40px">Ann, Ben and Cy line up. In how many orders is Ann in front of Ben?</QCard>
      {['A', 'B', 'C'].map((ch, i) => (
        <Av key={ch} x={760 + 200 * i} y={500} s={150} l={ch} color={KID[ch]} o={ease(f, names[i], 10) * (1 - ease(f, L(1, 0), 8))} />
      ))}
      <Ov>
        <Mirror x={960} y1={310} y2={650} o={ease(f, L(2, 0), 10)} />
        {links.map((t, i) => <Link key={i} a={[cx(LX, 2) + 70, RY[i]]} b={[cx(RX, 0) - 70, RY[i]]} p={ease(f, t, 16)} bend={0} />)}
      </Ov>
      <Say x={LX} y={246} w={440} align="center" start={tHead} size={48} color={ANN} weight={900}>Ann in front</Say>
      <Say x={RX} y={246} w={440} align="center" start={tHead} size={48} color={BEN} weight={900}>Ben in front</Say>
      {LEFT.map((w, i) => <div key={i}>{row(w, LX, RY[i], ease(f, tAll + 5 * i, 8), i === 0 && f >= tHi && f < tEnd)}</div>)}
      {RIGHT.map((w, i) => <div key={i}>{row(w, RX, RY[i], ease(f, tAll + 15 + 5 * i, 8), i === 0 && f >= tSwap + 28 && f < tEnd)}</div>)}
      {sw && (
        <>
          <Av x={oa[0]} y={oa[1]} s={92} l="A" color={ANN} ring={LINK} />
          <Av x={ob[0]} y={ob[1]} s={92} l="B" color={BEN} ring={LINK} />
        </>
      )}
      {LEFT.map((_, i) => <Mk key={i} x={310} y={RY[i] - 32} ok start={tTick + 6 * i} size={64} />)}
      <div style={{ position: 'absolute', left: 120, top: 700, width: 360, height: 90, boxSizing: 'border-box', border: `5px dashed ${C.muted}`, borderRadius: 18, fontSize: 52, fontWeight: 800, color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 4, 'no ties'), 10) }}>ties: 0</div>
      {[t6, tHalf, t3].map((t, i) => <Eq key={i} x={780} y={685} start={t} size={88} color={i === 2 ? C.green : C.ink} tex={parts(eq, i)} />)}
      <Chime at={t3 + 4} />
    </>
  );
};

// ---------------------------------------------------------------- safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ys = [330, 420, 510];
  const LXX = 640;
  const RXX = 1280;
  const tPair = wf(scene, 0, 'pairs');
  const tSame = wf(scene, 1, 'same size');
  const tTies = wf(scene, 1, 'the ties');
  const tilt = -9 * (1 - ease(f, tSame - 6, 20));
  return (
    <>
      <Ov>
        <Mirror x={960} y1={250} y2={570} o={ease(f, 0, 10)} />
        {ys.map((y, i) => <Link key={i} a={[LXX + 40, y]} b={[RXX - 40, y]} p={ease(f, tPair + 18 * i, 16)} bend={0} />)}
        {/* balance scale */}
        <g opacity={ease(f, wf(scene, 1, 'the two sides'), 12)}>
          <path d="M 960 820 L 960 700" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
          <path d="M 880 820 L 1040 820" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
          <g transform={`rotate(${tilt} 960 700)`}>
            <line x1={600} y1={700} x2={1320} y2={700} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
            <rect x={560} y={700} width={160} height={36} rx={14} fill={ANN} />
            <rect x={1200} y={700} width={160} height={36} rx={14} fill={BEN} />
          </g>
        </g>
        <Loop x={1470} y={420} o={ease(f, tTies, 10)} />
      </Ov>
      {ys.map((y, i) => (
        <div key={i}>
          <Av x={LXX} y={y} s={64} l="" color={ANN} o={ease(f, 5 * i, 8)} />
          <Av x={RXX} y={y} s={64} l="" color={BEN} o={ease(f, 5 * i, 8)} />
        </div>
      ))}
      <Say x={LXX} y={225} w={400} align="center" start={wf(scene, 0, 'ann first')} size={48} color={ANN} weight={900}>Ann first</Say>
      <Say x={RXX} y={225} w={400} align="center" start={wf(scene, 0, 'ben first')} size={48} color={BEN} weight={900}>Ben first</Say>
      <Chip x={960 - 130} y={130} w={260} t="1 ↔ 1" color={LINK} solid size={64} o={ease(f, wf(scene, 0, 'exactly one'), 10)} />
      <Say x={960} y={590} w={600} align="center" start={tSame + 12} size={64} color={C.green} weight={900}>left = right</Say>
      <Say x={1520} y={360} w={340} start={tTies} size={48} color={TIE}>ties pair with themselves</Say>
    </>
  );
};
