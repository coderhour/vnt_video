import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { Eqb, F, Pillx, Tk } from './kit';
import { AMB, B, BLU, Cc, Chime, Chips, Eq, MAG, Mk, R, S, SLT, Say, Tag, TICK, TokRow, VIO, type ChipState } from './parts';

const INK = '#333333';
const PAUSE = <span style={{ fontFamily: ZH_FONT }}>暂停，试一试！</span>;
const T = (s: string, size = 54) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={size} /></span>;

const QCard: React.FC<{ x?: number; y?: number; w?: number; children: React.ReactNode }> = ({ x = 90, y = 130, w = 1100, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 36px', fontSize: 52, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

// =====================================================================================
// Example 1: 1/r + 1/s for 3x^2 - 7x - 2
// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => (
  <>
    <Eqb centre={960} x={0} y={220} start={at(scene, 0, 0.2)} size={72} tex={`3x^2 - 7x - 2 = 0\\ \\text{的两个根：}\\quad ${R('r')},\\ ${S('s')}`} />
    <Eqb centre={960} x={0} y={470} start={at(scene, 1, 0.1)} size={110} tex={`\\dfrac{1}{${R('r')}} + \\dfrac{1}{${S('s')}} = \\ ?`} />
  </>
);

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const q = `\\dfrac{1}{${R('r')}} + \\dfrac{1}{${S('s')}}`;
  const cancel = (c: string) => `{\\color{#ef4343}\\cancel{${c}}}`;
  const ans = a(4, 0.04);
  void f;
  return (
    <>
      <Eq x={90} y={130} start={a(0, 0.0)} tex={`3x^2 ${B('- 7')}x ${Cc('- 2')} = 0`} size={60} />
      <Tag x={90} y={235} start={a(0, 0.55)} color={INK} size={38}>a = 3</Tag>
      <Tag x={260} y={235} start={a(0, 0.72)} color={BLU} size={38}>{'b = −7'}</Tag>
      <Tag x={500} y={235} start={a(0, 0.88)} color={MAG} size={38}>{'c = −2'}</Tag>
      <Eqb x={1000} y={120} start={-30} out={ans} size={60} tex={`${q} = \\ ?`} />
      <Eqb x={1000} y={120} start={ans} size={60} tex={`${q} = -\\dfrac{7}{2}`} box={C.green} pop />
      <Tk at={ans} />
      <Chime at={a(4, 0.95)} />
      {/* left column: sum and product */}
      <Eqb x={90} y={330} start={a(1, 0.04)} out={a(1, 0.5)} tex={`${R()} + ${S()} = -\\dfrac{${B('-7')}}{3}`} box={BLU} label="和" size={54} />
      <Eqb x={90} y={330} start={a(1, 0.5)} tex={`${R()} + ${S()} = -\\dfrac{${B('-7')}}{3} = \\dfrac{7}{3}`} box={BLU} label="和" size={54} />
      <Eqb x={90} y={520} start={a(1, 0.68)} tex={`${R()}\\,${S()} = \\dfrac{${Cc('-2')}}{3} = -\\dfrac{2}{3}`} box={MAG} label="积" size={54} />
      {/* right column: flip and add */}
      <Eq x={880} y={330} start={a(2, 0.05)} tex={`${q} = \\dfrac{${S('s')}}{${R('r')}${S('s')}} + \\dfrac{${R('r')}}{${R('r')}${S('s')}}`} size={54} />
      <Eq x={880} y={490} start={a(2, 0.55)} tex={`= \\dfrac{${S('s')} + ${R('r')}}{${R('r')}${S('s')}}`} size={60} />
      <Eq x={880} y={650} start={a(3, 0.05)} out={a(3, 0.42)} tex="= \dfrac{7}{3} \div \dfrac{-2}{3}" size={54} />
      <Eq x={880} y={650} start={a(3, 0.42)} out={a(3, 0.76)} tex={`= \\dfrac{7}{${cancel('3')}} \\div \\dfrac{-2}{${cancel('3')}}`} size={54} />
      <Eq x={880} y={650} start={a(3, 0.76)} tex={`= \\dfrac{7}{3} \\div \\dfrac{-2}{3} = \\dfrac{7}{-2}`} size={54} />
      <Pillx x={90} y={730} start={a(4, 0.45)} color={C.primary} size={44}>没求 r，也没求 s</Pillx>
    </>
  );
};

// =====================================================================================
// Example 2: b^2 - 2c = 50
// =====================================================================================
const CH2 = ['−1', '7', '8', '15', '35'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const Q2: React.FC<{ scene: Scene }> = ({ scene }) => (
  <QCard>
    方程 {T(`x^2 - bx + c = 0`)} 的两个根是<Mark on={at(scene, 0, 0.6)}>两个不同的正整数</Mark>。而且 <Mark on={at(scene, 1, 0.1)}>{T('b^2 - 2c = 50')}</Mark>。<Mark on={at(scene, 1, 0.6)}>{T('b + c')} 是多少？</Mark>
  </QCard>
);

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <Q2 scene={scene} />
    <Eq x={1300} y={150} start={at(scene, 1, 0.1)} tex="b^2 - 2c = 50" size={72} />
    <Eq x={1300} y={290} start={at(scene, 1, 0.7)} tex="b + c = \ ?" size={96} />
    <Chips x={90} y={580} items={chips2((i) => at(scene, 2, 0.4 + i * 0.1))} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Q2 scene={scene} />
    <Eq x={1300} y={150} start={-30} tex="b^2 - 2c = 50" size={72} />
    <Eq x={1300} y={290} start={-30} tex="b + c = \ ?" size={96} />
    <Chips x={90} y={580} items={chips2(() => -30)} />
    <Countdown scene={scene} seconds={5} x={1520} y={680} tick={TICK} label={PAUSE} />
  </>
);

const Sq: React.FC<{ x: number; base: number; k: number; cell: number; color?: string; o?: number; sw?: number }> = ({ x, base, k, cell, color = C.blue, o = 1, sw = 3 }) => {
  const w = k * cell;
  const lines = [];
  for (let i = 1; i < k; i++) {
    lines.push(<line key={`h${i}`} x1={x} x2={x + w} y1={base - i * cell} y2={base - i * cell} stroke={color} strokeWidth={1.5} opacity={0.45} />);
    lines.push(<line key={`v${i}`} x1={x + i * cell} x2={x + i * cell} y1={base - w} y2={base} stroke={color} strokeWidth={1.5} opacity={0.45} />);
  }
  return (
    <g opacity={o}>
      <rect x={x} y={base - w} width={w} height={w} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={sw} />
      {lines}
    </g>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // line 7 of the first script was split in two (after "eight or seven."): map old cues to the new lines
  const a = (i: number, t = 0) => (i === 7 ? (t < 0.45 ? at(scene, 7, t / 0.45) : at(scene, 8, (t - 0.45) / 0.55)) : at(scene, i, t));
  const CELL = 26;
  const GAP = 14;
  const X0 = 1000;
  const xs: number[] = [];
  let acc = X0;
  for (let k = 1; k <= 7; k++) {
    xs.push(acc);
    acc += k * CELL + GAP;
  }
  const BASE = 330;
  const fadeLeft = 1 - F(f, a(3, 0), 10);
  const sqOut = 1 - F(f, a(5, 0), 10);
  const p1 = F(f, a(3, 0.5), 10);
  const p2 = F(f, a(3, 0.78), 10);
  const grey = F(f, a(4, 0.1), 10);
  const hit = a(5, 0.3);
  const revealed = F(f, a(5, 0.3), 6);
  void revealed;
  return (
    <>
      <Tk at={a(3, 0.5)} />
      <Tk at={a(3, 0.78)} />
      <Chime at={a(5, 0.4)} />
      {/* left: derivation */}
      <div style={{ opacity: fadeLeft }}>
        <Eq x={70} y={130} start={a(0, 0.0)} tex={`x^2 - ${B('b')}x + ${Cc('c')} = 0`} size={60} />
        <Tag x={70} y={225} start={a(0, 0.12)} color={INK} size={38}>a = 1</Tag>
        <Tag x={250} y={225} start={a(0, 0.4)} color={BLU} size={38}>{'中间项：−b'}</Tag>
        <Eqb x={70} y={310} start={a(0, 0.62)} tex={`${R()} + ${S()} = ${B('b')}`} box={BLU} size={54} />
        <Eqb x={470} y={310} start={a(0, 0.85)} tex={`${R()}\\,${S()} = ${Cc('c')}`} box={MAG} size={54} />
        <TokRow x={70} y={430} size={50} toks={[
          { tex: `${B('b')}^2 = (${R()} + ${S()})^2`, show: F(f, a(1, 0.08), 10) },
          { tex: `= ${R()}^2`, show: F(f, a(1, 0.45), 10) },
          { tex: `+ 2${R()}${S()}`, show: F(f, a(1, 0.62), 10) },
          { tex: `+ ${S()}^2`, show: F(f, a(1, 0.8), 10) },
        ]} />
        <TokRow x={70} y={545} size={50} toks={[
          { tex: `${B('b')}^2 - 2${Cc('c')}`, show: F(f, a(2, 0.05), 10) },
          { tex: `= ${R()}^2`, show: F(f, a(2, 0.2), 10) },
          { tex: `+ 2${R()}${S()}`, show: F(f, a(2, 0.2), 10), strike: F(f, a(2, 0.5), 12) },
          { tex: `+ ${S()}^2`, show: F(f, a(2, 0.2), 10) },
          { tex: `- 2${R()}${S()}`, show: F(f, a(2, 0.38), 10), strike: F(f, a(2, 0.5), 12) },
        ]} />
        <Eq x={70} y={655} start={a(2, 0.68)} tex={`= ${R()}^2 + ${S()}^2`} size={64} />
      </div>
      {/* idx3-4 left */}
      <Eq x={70} y={140} start={a(3, 0.05)} out={a(5, 0)} tex={`${R()}^2 + ${S()}^2 = 50`} size={76} />
      <Eq x={70} y={290} start={a(4, 0.3)} tex={`${R('r = 1')},\\quad ${S('s = 7')}`} size={64} />
      <Eqb x={70} y={410} start={a(4, 0.62)} tex={`${B('b')} = 1 + 7 = 8`} box={BLU} size={60} />
      <Eqb x={70} y={530} start={a(4, 0.85)} tex={`${Cc('c')} = 1 \\times 7 = 7`} box={MAG} size={60} />
      <Eq x={70} y={680} start={a(5, 0.25)} tex={`${B('b')} + ${Cc('c')} = 15`} size={84} color={C.green} />
      {/* squares */}
      <div style={{ opacity: sqOut }}>
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible' }}>
          {xs.map((x, i) => (
            <g key={i} opacity={F(f, a(3, 0.02 + i * 0.04), 8)}>
              <Sq x={x} base={BASE} k={i + 1} cell={CELL} />
            </g>
          ))}
          {/* pair 1: 1 and 49 */}
          <g opacity={p1}>
            <Sq x={1000} base={610} k={1} cell={CELL} color={C.amber} />
            <Sq x={1050} base={610} k={7} cell={CELL} color={C.amber} />
          </g>
          {/* pair 2: 25 and 25 */}
          <g opacity={p2 * (1 - 0.65 * grey)}>
            <Sq x={1000} base={795} k={5} cell={CELL} color={grey > 0.5 ? C.muted : C.violet} />
            <Sq x={1160} base={795} k={5} cell={CELL} color={grey > 0.5 ? C.muted : C.violet} />
          </g>
        </svg>
        {xs.map((x, i) => (
          <div key={i} style={{ position: 'absolute', left: x + ((i + 1) * CELL) / 2 - 50, width: 100, top: BASE + 8, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.ink, opacity: F(f, a(3, 0.05 + i * 0.04), 8) }}>
            {(i + 1) * (i + 1)}
          </div>
        ))}
        <Eq x={1310} y={520} start={a(3, 0.5)} tex="1 + 49 = 50" size={60} />
        <Eq x={1340} y={700} start={a(3, 0.78)} tex="25 + 25 = 50" size={60} color={grey > 0.5 ? C.muted : C.ink} />
        <Tag x={1340} y={785} start={a(4, 0.1)} out={a(5, 0)} color={C.muted} size={36}>不是不同的根</Tag>
      </div>
      {/* check */}
      <Eqb x={990} y={240} start={a(5, 0.62)} tex={`${B('b')}^2 - 2${Cc('c')} = 64 - 14 = 50`} size={54} />
      <Mk x={1720} y={285} ok start={a(5, 0.92)} />
      {/* choices */}
      <Chips
        x={980}
        y={560}
        items={chips2(
          () => a(5, 0.0),
          [{ dim: a(7, 0.8) }, { dim: at(scene, 7, 0.85) }, { dim: at(scene, 7, 0.5) }, { right: hit }, { dim: a(6, 0.2) }],
        )}
        tags={{
          0: { text: <>{'−8 + 7'}<br />符号错</>, start: a(7, 0.82), dy: 6 },
          1: { text: <>只算<br />了 c</>, start: at(scene, 7, 0.85) },
          2: { text: <>只算<br />了 b</>, start: at(scene, 7, 0.5) },
          4: { text: <>10 + 25<br />5 和 5</>, start: a(6, 0.22), dy: 6 },
        }}
      />
    </>
  );
};

// =====================================================================================
// Example 3: Vieta twice
// =====================================================================================
type CRow = { tex: string; size: number; top: number; show: number; hide?: number };
const Cardx: React.FC<{ x: number; y: number; w?: number; glow?: number; rows: CRow[] }> = ({ x, y, w = 830, glow = 0, rows }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 190, background: C.card, borderRadius: 28, boxShadow: glow > 0 ? `0 0 ${50 * glow}px ${C.green}` : '0 8px 30px rgba(30,40,80,0.08)', border: glow > 0 ? `5px solid ${C.green}` : '5px solid transparent' }}>
      {rows.map((r, i) => {
        const o = F(f, r.show, 10) * (r.hide === undefined ? 1 : 1 - F(f, r.hide, 10));
        return (
          <div key={i} style={{ position: 'absolute', left: 28, top: r.top, opacity: o, whiteSpace: 'nowrap' }}>
            <Tex tex={r.tex} size={r.size} />
          </div>
        );
      })}
    </div>
  );
};

const CH3 = ['−3', '−2', '−1', '0', '3'];
const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <Cardx x={90} y={130} rows={[{ tex: 'x^2 + px + q = 0', size: 60, top: 18, show: -30 }, { tex: `\\text{两根：} ${R()},\\ ${S()}`, size: 52, top: 105, show: at(scene, 0, 0.5) }]} />
    <Pillx x={650} y={152} start={at(scene, 0, 0.78)} color={SLT} size={40}>{'p ≠ 0'}</Pillx>
    <Cardx x={990} y={130} rows={[{ tex: 'x^2 + qx + p = 0', size: 60, top: 18, show: at(scene, 1, 0.1) }, { tex: `\\text{两根：} ${R()} + ${S()},\\ \\ ${R()}${S()}`, size: 52, top: 105, show: at(scene, 1, 0.35) }]} />
    <Eq x={90} y={430} start={at(scene, 1, 0.7)} tex="p + q = \ ?" size={110} />
    <Chips x={90} y={752} items={chips3((i) => at(scene, 2, 0.4 + i * 0.1))} />
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Cardx x={90} y={130} rows={[{ tex: 'x^2 + px + q = 0', size: 60, top: 18, show: -30 }, { tex: `\\text{两根：} ${R()},\\ ${S()}`, size: 52, top: 105, show: -30 }]} />
    <Pillx x={650} y={152} start={-30} color={SLT} size={40}>{'p ≠ 0'}</Pillx>
    <Cardx x={990} y={130} rows={[{ tex: 'x^2 + qx + p = 0', size: 60, top: 18, show: -30 }, { tex: `\\text{两根：} ${R()} + ${S()},\\ \\ ${R()}${S()}`, size: 52, top: 105, show: -30 }]} />
    <Eq x={90} y={430} start={-30} tex="p + q = \ ?" size={110} />
    <Chips x={90} y={752} items={chips3(() => -30)} />
    <Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} label={PAUSE} />
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // line 8 of the first script was split in two (after "three."): map old cues to the new lines
  const a = (i: number, t = 0) => (i < 8 ? at(scene, i, t) : i === 8 ? (t < 0.6 ? at(scene, 8, t / 0.6) : at(scene, 9, (t - 0.6) / 0.4)) : at(scene, 10, t));
  const rev = a(6, 0.78);
  const glow = F(f, rev, 10) * (1 - F(f, a(7, 0), 20));
  const oldOut = a(7, 0);
  const oldOut2 = a(8, 0);
  const fly = F(f, a(1, 0.12), 28);
  const fo = 1 - F(f, a(1, 0.5), 8);
  const lx = 90;
  const rx = 990;
  return (
    <>
      <Chime at={a(6, 0.95)} />
      <Tk at={a(1, 0.12)} />
      <Cardx
        x={90} y={130} glow={glow}
        rows={[
          { tex: 'x^2 + px + q = 0', size: 60, top: 18, show: -30, hide: a(7, 0.05) },
          { tex: 'x^2 - 2x - 1 = 0', size: 60, top: 18, show: a(7, 0.05) },
          { tex: `\\text{两根：} ${R()},\\ ${S()}`, size: 52, top: 105, show: -30 },
        ]}
      />
      <Pillx x={650} y={152} start={-30} color={SLT} size={40}>{'p ≠ 0'}</Pillx>
      <Cardx
        x={990} y={130} glow={glow}
        rows={[
          { tex: 'x^2 + qx + p = 0', size: 60, top: 18, show: -30, hide: a(7, 0.42) },
          { tex: 'x^2 - x - 2 = (x - 2)(x + 1)', size: 52, top: 22, show: a(7, 0.42) },
          { tex: `\\text{两根：} ${R()} + ${S()},\\ \\ ${R()}${S()}`, size: 52, top: 105, show: -30, hide: a(1, 0.3) },
          { tex: `\\text{两根：} -p,\\ \\ q`, size: 52, top: 105, show: a(1, 0.3), hide: a(7, 0.7) },
          { tex: `\\text{两根：} 2,\\ -1`, size: 52, top: 105, show: a(7, 0.7) },
        ]}
      />
      {/* idx0: Vieta on the first equation */}
      <Eqb x={lx} y={350} start={a(0, 0.3)} out={oldOut} tex={`${R()} + ${S()} = -p`} box={BLU} size={56} />
      <Eqb x={lx} y={475} start={a(0, 0.72)} out={oldOut} tex={`${R()}\\,${S()} = q`} box={MAG} size={56} />
      {/* idx1: the two results fly to the second card */}
      <div style={{ position: 'absolute', left: lx + 20 + (1200 - lx - 20) * fly, top: 350 + (225 - 350) * fly, opacity: Math.min(1, F(f, a(1, 0.12), 3)) * fo * (fly > 0 ? 1 : 0), fontSize: 56 }}>
        <Tex tex="-p" size={56} />
      </div>
      <div style={{ position: 'absolute', left: lx + 20 + (1400 - lx - 20) * fly, top: 475 + (225 - 475) * fly, opacity: Math.min(1, F(f, a(1, 0.12), 3)) * fo * (fly > 0 ? 1 : 0) }}>
        <Tex tex="q" size={56} />
      </div>
      {/* idx2-5 on the right */}
      <Eqb x={rx} y={345} start={a(2, 0.4)} out={a(6, 0)} tex={`(-p) + q = -q`} box={BLU} label="和" size={56} />
      <Eqb x={rx} y={470} start={a(3, 0.45)} out={a(6, 0)} tex="2q = p" size={56} />
      <Eqb x={rx} y={585} start={a(4, 0.4)} out={a(6, 0)} tex={`(-p)\\,q = p`} box={MAG} label="积" size={56} />
      <Pillx x={1560} y={600} start={a(5, 0.1)} out={a(6, 0)} color={SLT} size={40}>{'p ≠ 0'}</Pillx>
      <TokRow x={rx} y={715} size={56} out={oldOut} toks={[
        { tex: '\\div p:', show: F(f, a(5, 0.12), 10) },
        { tex: '-q = 1', show: F(f, a(5, 0.5), 10) },
        { tex: '\\Rightarrow\\ q = -1', show: F(f, a(5, 0.86), 10) },
      ]} />
      {/* idx6 */}
      <TokRow x={rx} y={345} size={64} out={oldOut} toks={[{ tex: 'p = 2q', show: F(f, a(6, 0.2), 10) }, { tex: '= -2', show: F(f, a(6, 0.42), 10) }]} />
      <TokRow x={rx} y={470} size={80} out={oldOut} toks={[
        { tex: 'p + q', show: F(f, a(6, 0.5), 10) },
        { tex: '= -3', show: F(f, rev, 8), color: C.green },
      ]} />
      <Confetti x={1250} y={540} start={rev} seed={5} />
      {/* idx7 (check): sum 2, product -1, links */}
      <Eqb x={lx} y={350} start={a(7, 0.08)} out={a(8, 0)} tex={`${R()} + ${S()} = 2`} box={BLU} size={56} />
      <Eqb x={lx} y={475} start={a(7, 0.22)} out={a(8, 0)} tex={`${R()}\\,${S()} = -1`} box={MAG} size={56} />
      <Mk x={lx + 330} y={365} ok start={a(7, 0.85)} out={a(8, 0)} />
      <Mk x={lx + 330} y={490} ok start={a(7, 0.92)} out={a(8, 0)} />
      {/* idx8: the pq = p trap */}
      <Eq x={lx} y={560} start={a(8, 0.12)} out={a(9, 0)} tex={`{\\color{#ef4343}pq = p \\Rightarrow q = 1,\\ p = 2,\\ p + q = 3}`} size={56} />
      <Mk x={lx + 1000} y={575} ok={false} start={a(8, 0.5)} out={a(9, 0)} />
      {/* idx9: the p = 0 trap */}
      <Eq x={lx} y={560} start={a(9, 0.35)} tex={`{\\color{#8a91a0}p = 0 \\Rightarrow q = 0,\\ p + q = 0}`} size={56} />
      <Pillx x={lx + 780} y={567} start={a(9, 0.6)} color={SLT} size={40}>{'p ≠ 0'}</Pillx>
      <Mk x={lx + 1000} y={575} ok={false} start={a(9, 0.75)} />
      <Chips
        x={90}
        y={752}
        items={chips3(() => a(0, 0), [{}, { dim: a(8, 0.72) }, { dim: a(8, 0.85) }, { dim: a(9, 0.7) }, { dim: a(8, 0.5) }].map((c, i) => (i === 0 ? { right: rev } : c)))}
        tags={{
          1: { text: '只是 p', start: a(8, 0.74), top: true },
          2: { text: '只是 q', start: a(8, 0.87), top: true },
        }}
      />
    </>
  );
};

void [ease, AMB, VIO, Say, oldOutUnused];
function oldOutUnused() {
  return null;
}
