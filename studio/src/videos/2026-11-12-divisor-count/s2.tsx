import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLU, Chime, Chips, F, GRN, Mk, P1, Pl, RED, Row, Say, SLATE, TEAL, TICK, Tile, VIO, tA, tB, tG, tR, tT, tV, type ChipState } from './parts';

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** A note card: a grey choice chip + one or more lines of text. */
const Note: React.FC<{ x: number; y: number; w?: number; chip?: string; start: number; out?: number; children: React.ReactNode }> = ({ x, y, w = 780, chip, start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: 26, padding: '14px 26px', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', whiteSpace: 'nowrap', ...s, opacity: o }}>
      {chip && <div style={{ background: '#d9dce4', color: '#7d8494', borderRadius: 16, padding: '6px 20px', fontSize: 44, fontWeight: 800 }}>{chip}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 44, fontWeight: 800 }}>{children}</div>
    </div>
  );
};

const QCard: React.FC<{ x?: number; y: number; w?: number; start: number; size?: number; children: React.ReactNode }> = ({ x = 100, y, w = 1150, start, size = 62, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '18px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

// ======================= Example 1 =======================
const DX = 1330;
const DY = 440;
const DP = 64;
const RN = [1, 2, 4, 8, 16];
const CN_ = [1, 3, 9, 27, 81];
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const sixX = [370, 510, 650, 790];
  const l3out = t(3, 0);
  const dots = Array.from({ length: 25 }, (_, n) => ({ i: Math.floor(n / 5), j: n % 5 }));
  const ans = t(4, 0.55);
  return (
    <>
      <Chime at={t(4, 0.97)} />
      <div style={{ position: 'absolute', left: 80, top: 130, background: C.card, borderRadius: 30, padding: '0 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <Tex tex="6^4" size={150} />
      </div>
      <Say x={470} y={190} start={t(0, 0.35)} size={60} weight={800} w={1000}>How many positive divisors?</Say>
      {/* L2 */}
      <Row x={100} y={370} tex={`${tR('6 \\text{ is not prime}')}`} start={t(1, 0.62)} out={t(2, 0)} size={72} />
      <Mk x={720} y={382} ok={false} start={t(1, 0.66)} out={t(2, 0)} />
      <Pl cx={440} y={480} start={t(1, 0.25)} out={t(2, 0)} color={VIO} size={52}>primes first</Pl>
      {/* L3 */}
      <Row x={100} y={370} tex="6^4 =" start={t(2, 0.0)} out={l3out} size={80} />
      {sixX.map((x, i) => (
        <Row key={i} x={x} y={370} tex="6" start={t(2, 0.12 + i * 0.08)} out={l3out} size={80} />
      ))}
      {[0, 1, 2].map((i) => (
        <Row key={`x${i}`} x={sixX[i] + 62} y={370} tex="\times" start={t(2, 0.14 + i * 0.08)} out={l3out} size={80} />
      ))}
      {sixX.map((x, i) => (
        <div key={`p${i}`}>
          <Row x={x - 2} y={480} tex={tB('2')} start={t(2, 0.55 + i * 0.1)} out={l3out} size={80} />
          <Row x={x - 2} y={565} tex={tV('3')} start={t(2, 0.6 + i * 0.1)} out={l3out} size={80} />
        </div>
      ))}
      {/* L4 */}
      <Row x={100} y={370} tex={`6^4 = ${tB('2^4')} \\times ${tV('3^4')}`} start={t(3, 0.05)} size={84} />
      <Row x={100} y={485} tex={`= (${tB('4')}${P1})(${tV('4')}${P1})`} start={t(3, 0.5)} size={84} />
      {/* L5 */}
      <Row x={100} y={600} tex={`= 5 \\times 5${f >= ans ? ` = ${tG('25')}` : ''}`} start={t(4, 0.0)} size={84} />
      {/* dot grid */}
      <Stage>
        {RN.map((r, i) => (
          <text key={`r${i}`} x={DX - 40} y={DY + i * DP} textAnchor="end" dominantBaseline="central" fontSize={40} fontWeight={900} fill={BLU} opacity={F(f, t(4, 0.0), 8)}>{r}</text>
        ))}
        {CN_.map((c, j) => (
          <text key={`c${j}`} x={DX + j * DP} y={DY - 52} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill={VIO} opacity={F(f, t(4, 0.0), 8)}>{c}</text>
        ))}
        {dots.map(({ i, j }) => {
          const s = t(4, 0.08 + (i + j) * 0.05);
          const p = ease(f, s, 6);
          return (
            <g key={`${i}${j}`}>
              <circle cx={DX + j * DP} cy={DY + i * DP} r={20} fill="none" stroke={C.line} strokeWidth={4} opacity={F(f, t(4, 0.0), 8)} />
              <circle cx={DX + j * DP} cy={DY + i * DP} r={20 * p} fill={GRN} />
            </g>
          );
        })}
      </Stage>
      <div style={{ position: 'absolute', left: DX - 100, width: DP * 4 + 200, top: 735, display: 'flex', justifyContent: 'center', opacity: pop(f, ans) > 0 ? 1 : 0, transform: `scale(${pop(f, ans)})` }}>
        <div style={{ background: OKC, color: '#fff', borderRadius: 40, padding: '0 56px', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>25</div>
      </div>
      <Confetti x={DX + 120} y={DY + 300} start={ans + 2} seed={4} />
      {/* L6 */}
      <Row x={100} y={720} tex={tR('6^4 \\to 4 + 1 = 5')} start={t(5, 0.35)} size={72} />
      <Mk x={720} y={732} ok={false} start={t(5, 0.62)} />
    </>
  );
};
const OKC = C.green;

// ======================= Example 2 =======================
const CH2 = ['3', '4', '5', '6', '18'];
const chips2 = (starts: (i: number) => number, st: Partial<Record<number, Partial<ChipState>>> = {}): ChipState[] => CH2.map((label, i) => ({ label, start: starts(i), ...st[i] }));

const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    {children}
    <Countdown scene={scene} seconds={5} x={1570} y={640} tick={TICK} />
  </>
);

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <QCard y={200} start={at(scene, 0, 0.05)} size={66}>How many positive factors of <b>360</b> are odd?</QCard>
    <Chips x={100} y={500} items={chips2((i) => at(scene, 1, 0.1 + i * 0.12))} size={64} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <QCard y={200} start={-100} size={66}>How many positive factors of <b>360</b> are odd?</QCard>
    <Chips x={100} y={500} items={chips2(() => -100)} size={64} />
  </Pause>
);

const BX = [820, 1160, 1500];
const BY = 420;
const BoxN: React.FC<{ x: number; title: string; color: string; value: string; start: number; valAt: number; out?: number }> = ({ x, title, color, value, start, valAt, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (p <= 0) return null;
  const v = pop(f, valAt);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 85, width: 170, top: BY - 165, textAlign: 'center', fontSize: 54, fontWeight: 900, color, opacity: p }}>{title}</div>
      <div style={{ position: 'absolute', left: x - 85, top: BY - 85, width: 170, height: 170, boxSizing: 'border-box', borderRadius: 28, border: `7px solid ${color}`, background: C.card, opacity: p, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: C.ink }}>
        <span style={{ transform: `scale(${v})`, opacity: valAt > 99999 ? 0 : Math.min(1, v * 2) }}>{value}</span>
      </div>
    </>
  );
};
const TileSet: React.FC<{ x: number; y: number; n: number; color: string; start: (k: number) => number; lit: (k: number) => number; strike?: (k: number) => number; out?: number }> = ({ x, y, n, color, start, lit, strike, out }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const l = lit(k) < 99999 ? ease(f, lit(k), 8) : 0;
        const st = strike ? strike(k) : 99999;
        return (
          <Tile key={k} x={x + (k - (n - 1) / 2) * 90} y={y} text={String(k)} start={start(k)} out={out} w={76} h={76} size={46} color={k === 0 ? C.ink : C.ink} outline={k === 0 && l > 0 ? AMB : l > 0 ? color : SLATE} fill={l > 0 ? (k === 0 ? '#fff4dc' : `${color}22`) : '#fff'} strike={st < 99999 ? ease(f, st, 10) : 0} />
        );
      })}
    </>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const l6 = t(5, 0);
  const l7 = t(6, 0);
  const l8 = t(7, 0);
  const l9 = t(8, 0);
  const ans = t(4, 0.62);
  const six = [1, 3, 5, 9, 15, 45];
  const chipsRow: Partial<Record<number, Partial<ChipState>>> = {
    0: { dim: t(6, 0.0) },
    1: { dim: t(7, 0.0) },
    2: { dim: t(6, 0.0) },
    3: { right: ans },
    4: { dim: t(8, 0.0) },
  };
  return (
    <>
      <Chips x={700} y={125} items={chips2(() => -100, chipsRow)} size={42} />
      <Chime at={t(4, 0.97)} />
      {/* left rows */}
      <Row x={70} y={240} tex="360 = 8 \times 45" start={t(0, 0.4)} out={l6} size={56} />
      <Row x={70} y={320} tex={`8 = ${tB('2^3')}`} start={t(1, 0.12)} out={l6} size={56} />
      <Row x={70} y={400} tex={`45 = ${tV('3^2')} \\times ${tT('5')}`} start={t(1, 0.5)} out={l6} size={56} />
      <Row x={70} y={480} tex={`360 = ${tB('2^3')} \\times ${tV('3^2')} \\times ${tT('5')}`} start={t(1, 0.82)} out={l6} size={56} />
      {/* boxes */}
      <BoxN x={BX[0]} title="2s" color={BLU} value="1" start={t(2, 0.05)} valAt={t(2, 0.85)} out={l6} />
      <BoxN x={BX[1]} title="3s" color={VIO} value="3" start={t(3, 0.0)} valAt={t(3, 0.45)} out={l6} />
      <BoxN x={BX[2]} title="5s" color={TEAL} value="2" start={t(3, 0.55)} valAt={t(3, 0.85)} out={l6} />
      {[0, 1].map((k) => <Row key={k} x={BX[k] + 130} y={BY - 36} tex="\times" start={k === 0 ? t(3, 0.0) : t(3, 0.55)} size={60} out={l6} />)}
      <TileSet x={BX[0]} y={590} n={4} color={BLU} start={() => t(2, 0.05)} lit={(k) => (k === 0 ? t(2, 0.55) : 99999)} strike={(k) => (k === 0 ? 99999 : t(2, 0.3 + k * 0.08))} out={l6} />
      <TileSet x={BX[1]} y={590} n={3} color={VIO} start={() => t(3, 0.0)} lit={(k) => t(3, 0.12 + k * 0.1)} out={l6} />
      <TileSet x={BX[2]} y={590} n={2} color={TEAL} start={() => t(3, 0.55)} lit={(k) => t(3, 0.62 + k * 0.1)} out={l6} />
      <Pl cx={BX[0] + 150} y={650} start={t(2, 0.6)} out={l6} color={AMB} size={46}>odd = no 2s</Pl>
      <Row x={BX[0] - 20} y={730} tex={`1 \\times 3 \\times 2${f >= ans ? ` = ${tG('6')}` : ''}`} start={t(4, 0.02)} out={l6} size={80} />
      <Confetti x={1160} y={780} start={ans + 2} seed={6} />
      {/* L6: the six odd divisors */}
      {six.map((n, i) => (
        <Tile key={n} x={960 + (i - 2.5) * 150} y={420} text={String(n)} start={t(5, 0.2 + i * 0.12)} badge={String(i + 1)} badgeAt={t(5, 0.24 + i * 0.12)} color={C.ink} outline={GRN} />
      ))}
      <Row x={960} y={510} center tex={`45 = ${tV('3^2')} \\times ${tT('5')}`} start={t(5, 0.02)} size={64} />
      {/* notes */}
      <Note x={110} y={690} w={760} chip="A 3" start={t(6, 0.2)} out={l8}><Tex tex={`${tV('3^2')} \\text{ only} \\to 3`} size={44} /></Note>
      <Note x={1000} y={690} w={760} chip="C 5" start={t(6, 0.55)} out={l8}><Tex tex={tR('3 + 2 = 5')} size={44} /></Note>
      <Note x={380} y={690} w={1160} chip="B 4" start={t(7, 0.1)} out={l9}>
        <span>choices for the <span style={{ color: BLU }}>2s</span>: 0, 1, 2, 3</span>
      </Note>
      <Row x={90} y={680} tex={`${tB('4')} \\times ${tV('3')} \\times ${tT('2')} = 24`} start={t(8, 0.1)} size={56} />
      <Row x={720} y={680} tex={`24 - 6 = ${tR('18')}`} start={t(8, 0.5)} size={56} />
      <Note x={1130} y={670} w={650} chip="E 18" start={t(8, 0.78)}><span>even factors</span></Note>
    </>
  );
};

// ======================= Example 3 =======================
const CH3 = ['48', '72', '96', '108', '144'];
const chips3 = (starts: (i: number) => number, st: Partial<Record<number, Partial<ChipState>>> = {}): ChipState[] => CH3.map((label, i) => ({ label, start: starts(i), ...st[i] }));
export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <QCard y={160} start={at(scene, 0, 0.05)} w={1200}><i>n</i> has only 2s and 3s as prime factors.</QCard>
    <QCard y={310} start={at(scene, 1, 0.05)} w={1200}><i>n</i> has 12 positive divisors; 2<i>n</i> has 15. What is <i>n</i>?</QCard>
    <Chips x={100} y={600} items={chips3((i) => at(scene, 2, 0.35 + i * 0.1))} size={64} />
  </>
);
export const Try3: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <QCard y={160} start={-100} w={1200}><i>n</i> has only 2s and 3s as prime factors.</QCard>
    <QCard y={310} start={-100} w={1200}><i>n</i> has 12 positive divisors; 2<i>n</i> has 15. What is <i>n</i>?</QCard>
    <Chips x={100} y={600} items={chips3(() => -100)} size={64} />
  </Pause>
);

const Brace: React.FC<{ x: number; y0: number; y1: number; color: string; dir: 'l' | 't'; o?: number }> = ({ x, y0, y1, color, dir, o = 1 }) => {
  if (o <= 0) return null;
  // dir 'l': brace at left of a vertical span x, y0..y1. dir 't': brace above a horizontal span (x = y, y0..y1 = x range).
  const m = (y0 + y1) / 2;
  const d =
    dir === 'l'
      ? `M ${x + 16} ${y0} Q ${x} ${y0} ${x} ${y0 + 16} L ${x} ${m - 16} Q ${x} ${m} ${x - 14} ${m} Q ${x} ${m} ${x} ${m + 16} L ${x} ${y1 - 16} Q ${x} ${y1} ${x + 16} ${y1}`
      : `M ${y0} ${x + 16} Q ${y0} ${x} ${y0 + 16} ${x} L ${m - 16} ${x} Q ${m} ${x} ${m} ${x - 14} Q ${m} ${x} ${m + 16} ${x} L ${y1 - 16} ${x} Q ${y1} ${x} ${y1} ${x + 16}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" opacity={o} />;
};

const RX = 200;
const RY = 290;
const RW = 480;
const RH = 360;
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const ans = t(6, 0.8);
  const l8 = t(7, 0);
  const rowOut = l8;
  const strikeIn = F(f, t(2, 0.4), 14);
  const stripOut = F(f, t(5, 0.0), 10);
  const strip = strikeIn * (1 - stripOut);
  const rectO = F(f, t(1, 0.0), 12);
  const split = ease(f, t(3, 0.45), 8) * (1 - stripOut);
  const colLines = ease(f, t(3, 0.65), 14);
  const rowLines = ease(f, t(5, 0.3), 16);
  const glow = ease(f, ans, 8) * (1 - ease(f, ans + 40, 20));
  const rows: [string, number][] = [
    [`n = ${tB('2^{a}')} \\times ${tV('3^{b}')}`, t(0, 0.45)],
    [`(${tB('a')}${P1})(${tV('b')}${P1}) = 12`, t(1, 0.8)],
    [`2n = ${tB('2^{a+1}')} \\times ${tV('3^{b}')}`, t(2, 0.2)],
    [`(${tB('a')}${tA('+2')})(${tV('b')}${P1}) = 15`, t(2, 0.7)],
    [`${tV('b')} + 1 = 3 \\Rightarrow ${tV('b')} = 2`, t(4, 0.4)],
    [`12 \\div 3 = 4`, t(5, 0.3)],
    [`${tB('a')} + 1 = 4 \\Rightarrow ${tB('a')} = 3`, t(5, 0.65)],
  ];
  const rowY = (k: number) => 268 + 66 * k;
  const aLab = f >= t(2, 0.45) && f < t(5, 0.0) ? 'a + 2 rows' : 'a + 1 rows';
  const chipsRow: Partial<Record<number, Partial<ChipState>>> = {
    0: { dim: t(11, 0.0) },
    1: { right: ans },
    2: { dim: t(9, 0.0) },
    3: { dim: t(10, 0.0) },
    4: { dim: t(8, 0.0) },
  };
  const cellTot = 4;
  void cellTot;
  return (
    <>
      <Chips x={800} y={120} items={chips3(() => -100, chipsRow)} size={42} />
      <Chime at={t(6, 0.97)} />
      <Pl cx={1250} y={345} start={t(0, 0.1)} out={t(1, 0.0)} color={VIO} size={44}>run it backwards</Pl>
      {/* Figure X */}
      <Stage>
        <g opacity={rectO}>
          <rect x={RX} y={RY} width={RW} height={RH} fill={GRN} fillOpacity={0.16 + 0.3 * glow} stroke={SLATE} strokeWidth={4} />
          {/* columns (L4): dashed through the rectangle, solid once the strip is gone */}
          {[1, 2].map((k) => (
            <line key={`c${k}`} x1={RX + (RW / 3) * k} x2={RX + (RW / 3) * k} y1={RY + RH + 96 * strip} y2={lerp(RY + RH, RY, colLines)} stroke={SLATE} strokeWidth={4} strokeDasharray={stripOut > 0.9 ? undefined : '14 10'} opacity={colLines > 0 ? 1 : 0} />
          ))}
          {/* rows (L6) */}
          {[1, 2, 3].map((k) => (
            <line key={`r${k}`} x1={RX} x2={RX + RW * rowLines} y1={RY + (RH / 4) * k} y2={RY + (RH / 4) * k} stroke={SLATE} strokeWidth={4} />
          ))}
        </g>
        {/* the amber strip */}
        {strip > 0.01 && (
          <g opacity={strip} transform={`translate(0 ${(1 - strikeIn) * -40})`}>
            <rect x={RX} y={RY + RH + 10} width={RW} height={86} fill={AMB} fillOpacity={0.32} stroke={AMB} strokeWidth={5} />
            {split > 0 && [1, 2].map((k) => <line key={k} x1={RX + (RW / 3) * k} x2={RX + (RW / 3) * k} y1={RY + RH + 10} y2={RY + RH + 96} stroke={AMB} strokeWidth={5} opacity={split} />)}
          </g>
        )}
        <Brace x={RX - 36} y0={RY} y1={RY + RH + (strip > 0.5 ? 96 : 0)} color={BLU} dir="l" o={ease(f, t(1, 0.25), 10)} />
        <Brace x={RY - 40} y0={RX} y1={RX + RW} color={VIO} dir="t" o={ease(f, t(1, 0.5), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: RX - 250, top: RY + RH / 2 - 30, width: 300, textAlign: 'center', transform: 'rotate(-90deg)', transformOrigin: 'center', fontSize: 44, fontWeight: 900, color: BLU, opacity: ease(f, t(1, 0.3), 10), whiteSpace: 'nowrap' }}>
        {aLab}
      </div>
      <div style={{ position: 'absolute', left: RX, width: RW, top: RY - 112, textAlign: 'center', fontSize: 44, fontWeight: 900, color: VIO, opacity: ease(f, t(1, 0.55), 10), whiteSpace: 'nowrap' }}>b + 1 columns</div>
      <div style={{ position: 'absolute', left: RX, width: RW, top: RY + RH / 2 - 36, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.ink, opacity: ease(f, t(1, 0.82), 10) * (1 - ease(f, t(3, 0.6), 8)) }}>12 cells</div>
      <div style={{ position: 'absolute', left: RX, width: RW, top: RY + RH + 26, textAlign: 'center', fontSize: 44, fontWeight: 900, color: '#a86a00', opacity: strip * (1 - ease(f, t(3, 0.1), 8)) }}>one more row</div>
      <div style={{ position: 'absolute', left: RX, width: RW, top: RY + RH + 108, textAlign: 'center', opacity: strip * ease(f, t(3, 0.15), 8) }}>
        <Tex tex="15 - 12 = 3" size={46} />
      </div>
      {/* rows on the right */}
      {rows.map(([tex, s], k) => (
        <Row key={k} x={820} y={rowY(k)} tex={tex} start={s} out={rowOut} size={54} />
      ))}
      <Row x={820} y={rowY(7)} tex={`n = ${tB('2^3')} \\times ${tV('3^2')} = 8 \\times 9${f >= ans ? ` = ${tG('72')}` : ''}`} start={t(6, 0.1)} out={rowOut} size={54} />
      <Confetti x={440} y={450} start={ans + 2} seed={11} />
      {/* L8: check, then the wrong choices */}
      <Row x={820} y={270} tex={`2n = 144 = ${tB('2^4')} \\times ${tV('3^2')}`} start={t(7, 0.15)} size={60} />
      <Row x={820} y={355} tex={`5 \\times 3 = 15`} start={t(7, 0.6)} size={60} />
      <Mk x={1260} y={362} ok start={t(7, 0.78)} />
      <Note x={820} y={500} w={760} chip="E 144" start={t(8, 0.1)} out={t(9, 0)}><span>that's 2<i>n</i></span></Note>
      <Note x={820} y={470} w={1010} chip="C 96" start={t(9, 0.1)} out={t(10, 0)}>
        <Tex tex={`96 = ${tB('2^5')} \\times ${tV('3')} \\to 12`} size={48} />
        <Tex tex={`192 = ${tB('2^6')} \\times ${tV('3')} \\to 7 \\times 2 = 14`} size={48} />
      </Note>
      <Mk x={1770} y={485} ok start={t(9, 0.35)} out={t(10, 0)} />
      <Mk x={1770} y={555} ok={false} start={t(9, 0.7)} out={t(10, 0)} />
      <Note x={820} y={470} w={1010} chip="D 108" start={t(10, 0.1)} out={t(11, 0)}>
        <Tex tex={`108 = ${tB('2^2')} \\times ${tV('3^3')} \\to 12`} size={48} />
        <Tex tex={`216 \\to 4 \\times 4 = 16`} size={48} />
      </Note>
      <Mk x={1770} y={485} ok start={t(10, 0.3)} out={t(11, 0)} />
      <Mk x={1770} y={555} ok={false} start={t(10, 0.65)} out={t(11, 0)} />
      <Note x={820} y={500} w={1010} chip="A 48" start={t(11, 0.1)}>
        <Tex tex={`48 = ${tB('2^4')} \\times ${tV('3')} \\to 5 \\times 2 = 10`} size={48} />
      </Note>
      <Mk x={1770} y={515} ok={false} start={t(11, 0.55)} />
    </>
  );
};

void [BLU, tA, Chips, RED];
