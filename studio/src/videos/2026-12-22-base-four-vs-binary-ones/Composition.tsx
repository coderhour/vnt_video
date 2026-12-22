import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BG, BIG, BITS, BW, Bx, DIG, GRN, PS, PUR, PW, PairBrackets, Row2, Row4, SwitchRow, X0, bx, dx } from './boxes';
import { BLU, CHIME, Card, Chime, Fx, LTable, NEVER, Pl, RED, Row, SLATE, SLUG, Say, TICK, type TRow } from './parts';

export { SLUG };

const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const sub = (s: string) => <span style={{ fontSize: '0.6em', verticalAlign: 'sub' }}>{s}</span>;
const OKG = C.green;

// ---------- question text + choices ----------
const hlStyle = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const QP: React.FC<{ size?: number; m1?: number; m2?: number }> = ({ size = 54, m1 = NEVER, m2 = NEVER }) => {
  const f = useCurrentFrame();
  const a = ease(f, m1, 18);
  const b = ease(f, m2, 18);
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      For how many positive integers <i>n</i> <span style={hlStyle(a)}>below 1024</span> is the sum of the base-4 digits of <i>n</i> <span style={hlStyle(b)}>exactly 3 more</span> than the number of 1s in the base-2 form of <i>n</i>?
    </div>
  );
};
const CH = ['40', '80', '160', '320', '1280'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number }> = ({ x, y, start, size = 60, w = 290, gap = 28 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: C.card, border: '5px solid transparent', borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** A card with a small label and one KaTeX line (or text). */
const Calc: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string; label: string; tex?: string; size?: number; text?: React.ReactNode }> = ({ x, y, w, h, start, out, color, label, tex, size = 68, text }) => (
  <Card x={x} y={y} w={w} h={h} start={start} out={out} color={color}>
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <div style={{ fontSize: 38, fontWeight: 800, color: SLATE, whiteSpace: 'nowrap' }}>{label}</div>
      {tex ? <Tex tex={tex} size={size} /> : <div style={{ fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>}
    </div>
  </Card>
);

const BigBadge: React.FC<{ x: number; y: number; text: string; start: number; out?: number; chimeAt?: number; d?: number; size?: number; pill?: boolean }> = ({ x, y, text, start, out, chimeAt, d = 240, size = 120, pill }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <>
      {chimeAt !== undefined && <Chime at={chimeAt} />}
      {s > 0 && o > 0.01 && (
        <div style={{ position: 'absolute', left: pill ? x - 260 : x - d / 2, top: y - d / 2, width: pill ? 520 : d, height: d, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: o }}>
          <div style={{ background: OKG, color: '#fff', borderRadius: pill ? 60 : '50%', width: pill ? undefined : d, height: pill ? undefined : d, padding: pill ? '8px 50px' : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{text}</div>
        </div>
      )}
    </>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; out?: number; w?: number }> = ({ x, y, start, out, w = 400 }) => (
  <Say x={x + w / 2} y={y} w={w} start={start} out={out} size={72} weight={900} color={C.ink} align="center">932 =</Say>
);

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const mx = Array.from({ length: 5 }, (_, i) => 147 + i * 144);
  const lx = Array.from({ length: 10 }, (_, i) => 1073 + i * 70);
  return (
    <>
      <Card x={100} y={120} w={800} h={470} start={4}>
        <></>
      </Card>
      <Say x={140} y={140} w={400} start={t(0, 0.05)} size={64} weight={900} color={PUR}>Maya</Say>
      <Pl cx={730} y={150} start={t(0, 0.1)} color={PUR} size={38}>base 4</Pl>
      <Row4 y={260} h={140} size={72} w={130} xs={mx} texts={DIG} start={(k) => t(0, 0.08 + k * 0.06)} />
      <Say x={500} y={440} w={800} start={t(0, 0.4)} size={76} weight={900} color={PUR} align="center">sum = ?</Say>
      <Card x={1020} y={120} w={800} h={470} start={t(0, 0.45)}>
        <></>
      </Card>
      <Say x={1060} y={140} w={400} start={t(0, 0.5)} size={64} weight={900} color={GRN}>Leo</Say>
      <Pl cx={1650} y={150} start={t(0, 0.52)} color={GRN} size={38}>binary</Pl>
      <Row2 y={280} h={110} size={50} w={64} xs={lx} vals={BITS} start={(j) => t(0, 0.52 + j * 0.03)} />
      <Say x={1420} y={440} w={800} start={t(0, 0.85)} size={76} weight={900} color={GRN} align="center">ones = ?</Say>
      <Pl cx={960} y={630} start={t(1, 0.25)} color={BLU} size={64}>Maya − Leo = 3</Pl>
      <Pl cx={960} y={735} start={t(1, 0.6)} color={PUR} size={64}>How often?</Pl>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={100} y={110} w={1720} start={6}>
        <div style={{ padding: '18px 40px' }}>
          <QP size={56} m1={t(0, 0.3)} m2={t(1, 0.15)} />
        </div>
      </Card>
      <Chips x={150} y={520} start={(i) => t(2, 0.05 + i * 0.17)} />
      <Say x={960} y={700} w={1000} start={t(3, 0.1)} size={72} weight={900} color={BLU} align="center">Hi, I'm Vantee.</Say>
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const ones = BITS.map((b, j) => (b ? j : -1)).filter((j) => j >= 0);
  const lit = (j: number) => {
    const n = ones.indexOf(j);
    return n < 0 ? NEVER : t(1, 0.3 + n * 0.1);
  };
  return (
    <>
      <Eq x={60} y={140} start={t(0, 0.02)} />
      <Row4 y={130} texts={DIG} start={(k) => t(0, 0.05 + k * 0.05)} />
      <Say x={1456} y={150} w={80} start={t(0, 0.05)} size={64} weight={900}>{sub('4')}</Say>
      <Pl cx={1700} y={160} start={t(0, 0.1)} color={PUR} size={38}>base 4</Pl>
      <Row x={140} y={425} tex="3+2+2+1+0=8" size={80} start={t(0, 0.62)} />
      <Eq x={60} y={277} start={t(1, 0.02)} />
      <Row2 y={270} vals={BITS} start={(j) => t(1, 0.04 + j * 0.02)} litAt={lit} />
      <Say x={1456} y={290} w={80} start={t(1, 0.05)} size={64} weight={900}>{sub('2')}</Say>
      <Pl cx={1700} y={300} start={t(1, 0.1)} color={GRN} size={38}>binary</Pl>
      <Pl cx={1420} y={440} start={t(1, 0.8)} color={GRN} size={60}>5 ones</Pl>
      <Row x={960} y={560} center tex={`8 - 5 = 3 \\quad \\textcolor{#21c45d}{\\checkmark}`} size={110} start={t(2, 0.08)} />
      <Pl cx={960} y={730} start={t(2, 0.55)} color={BLU} size={46}>count n from 1 to 1023 with (digit sum) − (ones) = 3</Pl>
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130}>
      <div style={{ padding: '14px 28px' }}>
        <QP size={46} />
      </div>
    </Card>
    <Chips x={80} y={520} start={() => -100} size={48} w={212} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-pairs ==============================
const KEYS: [string, string][] = [['11', '3'], ['10', '2'], ['01', '1'], ['00', '0']];
const Pairs: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const o4 = t(4, 0);
  return (
    <>
      <Row x={960} y={290} center tex="4 = 2 \times 2" size={150} start={t(0, 0.2)} out={t(1, 0)} />
      <Eq x={60} y={277} start={t(1, 0.02)} out={o4} />
      <Row2 y={270} vals={BITS} start={(j) => t(1, 0.04 + j * 0.02)} out={o4} />
      <PairBrackets y={382} n={10} x0={X0} start={(p) => t(1, 0.4 + (4 - p) * 0.12)} out={o4} />
      {KEYS.map(([b, d], i) => (
        <Card key={b} x={190 + i * 390} y={470} w={340} h={130} start={t(2, 0.02 + i * 0.22)} out={o4}>
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ color: GRN }}>{b}</span>
            <span style={{ margin: '0 22px', color: SLATE }}>→</span>
            <span style={{ color: PUR }}>{d}</span>
          </div>
        </Card>
      ))}
      <Row4 y={130} texts={DIG} start={(k) => t(3, 0.05 + k * 0.12)} out={o4} />
      <Pl cx={960} y={650} start={t(3, 0.75)} out={o4} color={OKG} size={52}>✓ same base-4 digits!</Pl>
      <Row x={960} y={130} center tex="1024 = 2^{10} = 4^{5}" size={100} start={t(4, 0.15)} />
      <Row4 y={290} texts={['', '', '', '', '']} dashed start={(k) => t(4, 0.3 + k * 0.06)} />
      <Row2 y={430} vals={BITS} dashed start={(j) => t(4, 0.4 + j * 0.03)} />
      <PairBrackets y={542} n={10} x0={X0} start={(p) => t(4, 0.5 + p * 0.06)} />
      <Pl cx={960} y={620} start={t(4, 0.62)} color={BLU} size={52}>≤ 10 bits = 5 pairs = 5 base-4 digits</Pl>
    </>
  );
};

// ============================== sol1-gap ==============================
const Gap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g0 = <span style={{ color: '#9aa0ad' }}>0</span>;
  const g1 = <span style={{ color: BIG }}>1</span>;
  const d = (s: string, big = false) => <span style={{ color: big ? BIG : C.ink }}>{s}</span>;
  const p = (s: string) => <span style={{ color: GRN }}>{s}</span>;
  const rows: TRow[] = [
    { cells: [d('0'), p('00'), '0', g0], start: t(1, 0.08), cellAt: t(1, 0.35) },
    { cells: [d('1'), p('01'), '1', g0], start: t(1, 0.45), cellAt: t(1, 0.8) },
    { cells: [d('2', true), p('10'), '1', g1], start: t(2, 0.15), cellAt: t(2, 0.6) },
    { cells: [d('3', true), p('11'), '2', g1], start: t(3, 0.1), cellAt: t(3, 0.6) },
  ];
  return (
    <>
      <LTable x={360} y={110} widths={[200, 260, 260, 260]} heads={['digit', 'pair', 'ones in pair', 'gap']} rows={rows} rowH={90} size={54} headStart={t(0, 0.2)} />
      <div style={{ position: 'absolute', left: 1352, top: 362, width: 24, height: 166, boxSizing: 'border-box', borderRight: `7px solid ${BIG}`, borderTop: `7px solid ${BIG}`, borderBottom: `7px solid ${BIG}`, borderRadius: '0 14px 14px 0', opacity: ease(useCurrentFrame(), t(4, 0.1), 12) }} />
      <Pl cx={1650} y={415} start={t(4, 0.15)} color={BIG} size={42}>big digits: gap 1</Pl>
      <Pl cx={960} y={565} start={t(4, 0.5)} color={BLU} size={50}>total gap = number of digits that are 2 or 3</Pl>
      <Eq x={60} y={660} start={t(5, 0.02)} />
      <Row4 y={660} h={110} texts={DIG} start={(k) => t(5, 0.05 + k * 0.08)} codedAt={(k) => (k < 3 ? t(5, 0.35 + k * 0.12) : t(5, 0.7))} glowAt={(k) => (k < 3 ? t(5, 0.35 + k * 0.12) : NEVER)} />
      <Pl cx={1700} y={685} start={t(5, 0.8)} color={OKG} size={52}>gap 3 ✓</Pl>
    </>
  );
};

// ============================== sol1-count ==============================
const KINDS: ('big' | 'small')[] = ['big', 'small', 'big', 'big', 'small'];
const Count: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Row4 y={140} h={130} texts={['?', '?', '?', '?', '?']} kinds={KINDS} start={(k) => t(0, 0.02 + k * 0.05)} codedAt={(k) => t(0, 0.3 + k * 0.1)} glowAt={(k) => (KINDS[k] === 'small' ? t(1, 0.3) : NEVER)} />
      {KINDS.map((kd, k) => (
        <Pl key={k} cx={dx(k) + PW / 2} y={290} start={t(0, 0.35 + k * 0.1)} color={kd === 'big' ? BIG : '#9aa0ad'} size={40}>{kd === 'big' ? '2 or 3' : '0 or 1'}</Pl>
      ))}
      <Calc x={100} y={380} w={540} h={230} start={t(1, 0.1)} label="the 2 left-out spots" tex="\dfrac{5\times4}{2}=10" color={BLU} size={60} />
      <Calc x={690} y={380} w={540} h={230} start={t(2, 0.15)} label="3 big digits" tex="2\times2\times2=8" color={BIG} />
      <Calc x={1280} y={380} w={540} h={230} start={t(3, 0.15)} label="2 small digits" tex="2\times2=4" color="#9aa0ad" />
      <Row x={960} y={625} center tex="10 \times 8 \times 4 = 320" size={100} start={t(4, 0.15)} />
      <Say x={960} y={770} w={1500} size={44} weight={800} color={SLATE} align="center" start={t(5, 0.1)}>every one has a nonzero digit, so it is positive</Say>
      <BigBadge x={1650} y={700} text="D · 320" start={t(5, 0.85)} chimeAt={t(5, 0.98)} d={150} size={72} pill />
    </>
  );
};

// ============================== sol2 ==============================
const ON = (spot: number) => [9, 8, 7, 5, 2].includes(spot);
const Sol2: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const o5 = t(5, 0);
  return (
    <>
      <SwitchRow y={160} n={10} x0={X0} on={ON} start={(s) => t(0, 0.35 + (9 - s) * 0.04)} labelAt={(s) => t(1, 0.05 + s * 0.085)} tintAt={(s) => (s % 2 === 0 ? [t(2, 0.1), GRN] : [t(3, 0.1), PUR])} ringAt={(s) => (s % 2 === 1 && ON(s) ? t(5, 0.45 + (9 - s) * 0.05) : NEVER)} />
      <PairBrackets y={405} n={10} x0={X0} start={(p) => t(0, 0.6 + p * 0.05)} color="#c9cedb" thick={4} />
      <Pl cx={650} y={465} start={t(2, 0.4)} out={o5} color={GRN} size={46}>right half: +1 to its digit</Pl>
      <Pl cx={1290} y={465} start={t(3, 0.4)} out={o5} color={PUR} size={46}>left half: +2 to its digit</Pl>
      <Card x={140} y={570} w={780} h={210} start={t(4, 0.35)} out={o5} color={GRN}>
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: GRN }}>Leo</div>
          <div style={{ fontSize: 46, fontWeight: 800 }}>+1 for every ON switch</div>
        </div>
      </Card>
      <Card x={1000} y={570} w={780} h={210} start={t(4, 0.6)} out={o5} color={PUR}>
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: PUR }}>Maya</div>
          <div style={{ fontSize: 46, fontWeight: 800 }}>+1 on even, +2 on odd</div>
        </div>
      </Card>
      <Pl cx={960} y={570} start={t(5, 0.15)} color={BLU} size={56}>gap = ON switches in odd spots</Pl>
      <Row x={960} y={685} center tex={'\\text{932: odd spots }9,\\ 7,\\ 5\\text{ are ON}\\ \\to\\ 3\\ {\\color{#21c45d}\\checkmark}'} size={64} start={t(5, 0.5)} />
    </>
  );
};

// ============================== sol2-count ==============================
const Sol2Count: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const o3 = t(3, 0);
  return (
    <>
      <SwitchRow y={130} n={10} x0={X0} on={() => null} start={() => 6} labelAt={() => 8} tintAt={(s) => (s % 2 === 1 ? [t(0, 0.05), PUR] : [t(1, 0.05), GRN])} />
      <PairBrackets y={375} n={10} x0={X0} start={() => 12} color="#c9cedb" thick={4} />
      <Calc x={100} y={470} w={540} h={230} start={t(0, 0.4)} out={o3} color={PUR} label="odd spots: exactly 3 ON" tex="\binom{5}{3}=10" />
      <Calc x={690} y={470} w={540} h={230} start={t(1, 0.3)} out={o3} color={GRN} label="even spots: any pattern" tex="2^{5}=32" />
      <Calc x={1280} y={470} w={540} h={230} start={t(2, 0.1)} out={o3} color={BLU} label="multiply" tex="10\times32=320" size={58} />
      <Pl cx={960} y={745} start={t(2, 0.6)} out={o3} color={OKG} size={52}>same answer ✓</Pl>
      <Card x={240} y={470} w={1440} h={270} start={t(3, 0.1)} color={BLU}>
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 60, fontWeight: 900, textAlign: 'center' }}>
          <div>One base is a power of the other (4 = 2 × 2)?</div>
          <div style={{ color: BLU }}>Think in switches.</div>
        </div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const TK: ('big' | 'small')[] = ['big', 'big', 'big', 'small', 'small'];
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const seg = (a: number, b?: number) => ({ start: a, out: b });
  const slots = (texts: string[], a: number, b: number | undefined, extra?: { redAt?: (k: number) => number; swap?: (k: number) => [number, string] | undefined }) => (
    <Row4 y={130} h={120} texts={texts} kinds={TK} start={() => a} out={b} codedAt={() => a} {...extra} />
  );
  const chip = (txt: string, a: number, b?: number) => <Pl cx={420} y={365} start={a} out={b} color={RED} size={54}>{txt}</Pl>;
  const sumRow = (tex: string, a: number, b?: number) => (
    <>
      <Card x={260} y={440} w={1400} h={160} start={a} out={b} color={RED} />
      <Row x={960} y={455} center tex={tex} size={96} start={a + 4} out={b} />
    </>
  );
  const sB = seg(t(0, 0), t(1, 0));
  const sE = seg(t(1, 0), t(3, 0));
  const sC = seg(t(3, 0), t(5, 0));
  const sA = seg(t(5, 0), t(6, 0));
  const s7 = t(6, 0);
  return (
    <>
      <Pl cx={1690} y={165} start={t(0, 0.1)} color={OKG} size={34}>10 × 8 × 4 = 320 ✓</Pl>
      {/* B */}
      {slots(['2|3', '2|3', '2|3', '0', '0'], sB.start, sB.out, { redAt: (k) => (k >= 3 ? t(0, 0.35) : NEVER) })}
      <Pl cx={dx(3) + PW + PS / 2 - 100} y={265} start={t(0, 0.4)} out={sB.out} color={RED} size={38}>stuck at 0</Pl>
      {chip('B · 80 ✗', t(0, 0.05), sB.out)}
      {sumRow('10\\times8=80', t(0, 0.1), sB.out)}
      {/* E */}
      {slots(['2|3', '2|3', '2|3', '0–3', '0–3'], sE.start, sE.out, { swap: (k) => (k === 3 ? [t(2, 0.15), '2'] : undefined), redAt: (k) => (k === 3 ? t(2, 0.15) : NEVER) })}
      {chip('E · 1280 ✗', t(1, 0.05), sE.out)}
      {sumRow('10\\times8\\times16=1280', t(1, 0.15), sE.out)}
      <Pl cx={960} y={640} start={t(2, 0.35)} out={sE.out} color={RED} size={60}>a 2 here: gap becomes 4</Pl>
      {/* C */}
      {slots(['2|3', '2|3', '2|3', '0|1', '0|1'], sC.start, sC.out)}
      {chip('C · 160 ✗', t(3, 0.05), sC.out)}
      {sumRow('10\\times8\\times2=160', t(3, 0.15), sC.out)}
      <Pl cx={960} y={625} start={t(4, 0.15)} out={sC.out} color={RED} size={50}>both small digits together: 2 options</Pl>
      <Pl cx={960} y={708} start={t(4, 0.6)} out={sC.out} color={OKG} size={50}>each one has 2 options: 2 × 2 = 4</Pl>
      {/* A */}
      {slots(['2', '2', '2', '0|1', '0|1'], sA.start, sA.out)}
      {chip('A · 40 ✗', t(5, 0.05), sA.out)}
      {sumRow('10\\times4=40', t(5, 0.15), sA.out)}
      <Pl cx={960} y={640} start={t(5, 0.4)} out={sA.out} color={RED} size={56}>big digits only 2</Pl>
      {/* digit 1 */}
      <Bx x={dx(2)} y={150} w={PW} h={120} text="1" border={PUR} size={72} start={s7 + 4} />
      <Bx x={dx(2)} y={290} w={BW} h={100} text="0" border={GRN} color="#b0b6c3" size={56} start={s7 + 10} />
      <Bx x={dx(2) + BW + BG} y={290} w={BW} h={100} text="1" border={GRN} size={56} start={s7 + 10} />
      <Pl cx={dx(0) + 40} y={190} start={t(6, 0.3)} color={PUR} size={50}>Maya +1</Pl>
      <Pl cx={dx(4) + 140} y={310} start={t(6, 0.45)} color={GRN} size={50}>Leo +1</Pl>
      <Row x={960} y={445} center tex="1 = 01_{2}:\ \ 1-1=0" size={84} start={t(6, 0.6)} />
      <Pl cx={960} y={600} start={t(6, 0.75)} color={BLU} size={52}>digit 1 adds the same to both: gap 0</Pl>
    </>
  );
};

// ============================== variant ==============================
const VQ: React.FC<{ size: number; m1?: number; m2?: number }> = ({ size, m1 = NEVER, m2 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      For how many positive integers <i>n</i> <span style={hlStyle(ease(f, m1, 18))}>below 256</span> is the base-4 digit sum <span style={hlStyle(ease(f, m2, 18))}>exactly 2 more</span> than the number of binary 1s?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <Card x={210} y={300} w={1500} start={t(0, 0.1)} color={BLU}>
      <div style={{ padding: '24px 44px', textAlign: 'center' }}>
        <VQ size={58} m1={t(0, 0.5)} m2={t(1, 0.4)} />
      </div>
    </Card>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130} color={BLU}>
      <div style={{ padding: '20px 36px' }}>
        <VQ size={52} />
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const VK: ('big' | 'small')[] = ['big', 'big', 'small', 'small'];
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const o4 = t(4, 0);
  const vx0 = 570;
  const vxs = [0, 1, 2, 3].map((k) => vx0 + k * PS);
  return (
    <>
      <Row x={960} y={105} center tex="256 = 4^{4}" size={84} start={t(0, 0.05)} out={o4} />
      <Row4 y={230} h={110} xs={vxs} texts={['?', '?', '?', '?']} kinds={VK} start={(k) => t(0, 0.5 + k * 0.1)} codedAt={(k) => t(1, 0.1 + k * 0.05)} out={o4} />
      {VK.map((kd, k) => (
        <Pl key={k} cx={vxs[k] + PW / 2} y={352} start={t(1, 0.2 + k * 0.05)} out={o4} color={kd === 'big' ? BIG : '#9aa0ad'} size={38}>{kd === 'big' ? '2 or 3' : '0 or 1'}</Pl>
      ))}
      <Calc x={100} y={420} w={540} h={195} start={t(1, 0.4)} out={o4} label="the 2 big spots" tex="\dfrac{4\times3}{2}=6" color={BLU} size={54} />
      <Calc x={690} y={420} w={540} h={195} start={t(2, 0.05)} out={o4} label="2 big digits" tex="2\times2=4" color={BIG} size={64} />
      <Calc x={1280} y={420} w={540} h={195} start={t(2, 0.5)} out={o4} label="2 small digits" tex="2\times2=4" color="#9aa0ad" size={64} />
      <Row x={800} y={685} center tex="6\times4\times4=96" size={100} start={t(3, 0.15)} out={o4} />
      <BigBadge x={1480} y={745} text="96" start={t(3, 0.88)} chimeAt={t(3, 0.98)} out={o4} />
      <SwitchRow y={120} n={8} x0={570} on={() => null} start={() => t(4, 0.05)} labelAt={() => t(4, 0.1)} tintAt={(s) => (s % 2 === 1 ? [t(4, 0.2), PUR] : [t(4, 0.55), GRN])} />
      <Calc x={100} y={420} w={540} h={195} start={t(4, 0.25)} label="odd spots: 2 of 4 ON" tex="\binom{4}{2}=6" color={PUR} size={64} />
      <Calc x={690} y={420} w={540} h={195} start={t(4, 0.55)} label="even spots: any" tex="2^{4}=16" color={GRN} size={64} />
      <Calc x={1280} y={420} w={540} h={195} start={t(4, 0.8)} label="multiply" tex="6\times16=96" color={BLU} size={64} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={210} y={110} w={1500} h={150} start={t(0, 0.05)} color={PUR}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900 }}>1 base-4 digit = 2 binary digits</div>
      </Card>
      <Bx x={685} y={330} w={200} h={140} text="3" border={PUR} size={84} start={t(0, 0.45)} />
      <Say x={955} y={335} w={140} start={t(0, 0.6)} size={100} weight={900} color={SLATE} align="center">↔</Say>
      <Bx x={1025} y={330} w={100} h={140} text="1" border={GRN} size={72} start={t(0, 0.7)} />
      <Bx x={1135} y={330} w={100} h={140} text="1" border={GRN} size={72} start={t(0, 0.75)} />
      <Pl cx={785} y={490} start={t(0, 0.5)} color={PUR} size={36}>base 4</Pl>
      <Pl cx={1130} y={490} start={t(0, 0.72)} color={GRN} size={36}>binary</Pl>
      <Card x={210} y={580} w={1500} h={170} start={t(1, 0.15)} color={BLU}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>gap = number of digits that are 2 or 3</div>
      </Card>
      <SignOff start={t(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
void BG;
void bx;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pairs': Pairs,
  'sol1-gap': Gap,
  'sol1-count': Count,
  sol2: Sol2,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => {
  const w = 112;
  const bw = 54;
  const st = 124;
  const x0 = 4;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a"><span style={{ color: PUR }}>8</span> vs <span style={{ color: GRN }}>5.</span></span>, 'How', 'Often?']}>
      <div style={{ position: 'relative', width: 640, height: 560 }}>
        <div style={{ position: 'absolute', left: 0, width: 640, top: 20, textAlign: 'center', fontSize: 60, fontWeight: 900, color: PUR }}>sum 8</div>
        {DIG.map((d, k) => (
          <Bx key={k} x={x0 + k * st} y={100} w={w} h={110} text={d} border={PUR} size={72} />
        ))}
        {BITS.map((b, j) => (
          <Bx key={j} x={x0 + Math.floor(j / 2) * st + (j % 2) * (bw + 4)} y={236} w={bw} h={90} text={String(b)} border={GRN} size={50} color={b ? C.ink : '#b0b6c3'} />
        ))}
        <div style={{ position: 'absolute', left: 0, width: 640, top: 360, textAlign: 'center', fontSize: 60, fontWeight: 900, color: GRN }}>5 ones</div>
        <div style={{ position: 'absolute', left: 0, width: 640, top: 450, textAlign: 'center', fontSize: 48, fontWeight: 800, color: SLATE }}>base 4 over binary</div>
      </div>
    </ThumbFrame>
  );
};
void PS;
void BW;
void CHIME;
void Fx;
