import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLU, Chime, Chips, Eq, GRN, PINK, RED, SLT, Say, TEAL, TICK, Tag, TokRow, VIO, cl, fl, pulse, t2, t3, t5, t7, tA, tG, tP, type ChipState, type Tok } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const G = (f: number, at0: number, tex: string) => (f >= at0 ? tG(tex) : `{\\color{transparent}${tex}}`);

// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PX = 900;
  const v1 = at(scene, 1, 0.86);
  const v2 = at(scene, 2, 0.22);
  const v3 = at(scene, 2, 0.93);
  const v4 = at(scene, 3, 0.55);
  const col = (c: string, t: number, tex: string) => (f >= t ? cl(c, tex) : `{\\color{transparent}${tex}}`);
  return (
    <>
      <Eq x={160} y={190} start={4} size={160} tex="125!" bg />
      <Say x={160} y={440} w={760} size={52} start={at(scene, 0, 0.35)}>
        How many zeros at the end?
      </Say>
      <Tag x={160} y={600} start={at(scene, 1, 0.1)} out={at(scene, 1, 0.55)} color={TEAL} size={56}>
        count the 5s
      </Tag>
      <Eq x={PX} y={160} start={at(scene, 1, 0.55)} tex={`${fl(125, 5, '#0ea5a4')} = ${col('#0ea5a4', v1, '25')}`} size={50} />
      <Eq x={PX} y={325} start={at(scene, 2, 0.05)} tex={`${fl(125, 25, '#f59f0a')} = ${col('#f59f0a', v2, '5')}`} size={50} />
      <Tag x={1360} y={385} start={at(scene, 2, 0.42)} color={C.ink} size={46}>
        <Tex tex="125 = 5^3" size={46} />
      </Tag>
      <Eq x={PX} y={490} start={at(scene, 2, 0.62)} tex={`${fl(125, 125, '#ec4899')} = ${col('#ec4899', v3, '1')}`} size={50} />
      <Tag x={1360} y={550} start={at(scene, 2, 0.97)} color={C.ink} size={44}>
        <Tex tex="625 > 125 \to \text{stop}" size={44} />
      </Tag>
      <Eq x={PX} y={680} start={at(scene, 3, 0.05)} tex={`${t5('25')} + ${tA('5')} + ${tP('1')} = ${G(f, v4, '31')}`} size={76} />
      <Answer31 start={v4} />
      <Chime at={at(scene, 3, 0.97)} />
      <Tag x={PX} y={790} start={at(scene, 4, 0.1)} color={RED} size={46}>
        bottom row only: 25 &#10007;
      </Tag>
    </>
  );
};

const Answer31: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 560, transform: `scale(${s})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 50, padding: '10px 50px', fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      31 zeros
    </div>
  );
};

// =====================================================================================
const CH2 = ['40', '45', '49', '50', '55'];
const CH3 = ['15', '24', '30', '36', '270'];

const QText: React.FC<{ kind: 2 | 3; start: number }> = ({ kind, start }) => (
  <Say x={160} y={170} w={1600} size={70} weight={900} start={start}>
    {kind === 2 ? (
      <>
        What is the smallest <Tex tex="n" size={74} /> for which <Tex tex="n!" size={74} /> ends in exactly 10 zeros?
      </>
    ) : (
      <>
        How many positive divisors of <Tex tex="10!" size={74} /> are perfect squares?
      </>
    )}
  </Say>
);

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <QText kind={2} start={at(scene, 0, 0.1)} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(1.45)', transformOrigin: '160px 480px' }}><Chips x={160} y={480} items={CH2.map((label, i) => ({ label, start: at(scene, 1, 0.22 + i * 0.14) }))} /></div>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QText kind={2} start={0} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(1.2)', transformOrigin: '160px 480px' }}><Chips x={160} y={480} items={CH2.map((label) => ({ label, start: 0 }))} /></div>
    <Countdown scene={scene} seconds={5} x={1620} y={650} tick={TICK} />
  </>
);

// ---------- Example 2 solution ----------
const TX = [1075, 1275, 1475, 1700]; // table column centres
const TROW = [415, 515, 645];
const TCOL = ['n', '\\left\\lfloor \\tfrac{n}{5} \\right\\rfloor', '\\left\\lfloor \\tfrac{n}{25} \\right\\rfloor', '\\text{zeros}'];

const Cell: React.FC<{ x: number; y: number; start: number; tex: string; color?: string; size?: number }> = ({ x, y, start, tex, color, size = 64 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 8);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 90, width: 180, top: y, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TableRow: React.FC<{ y: number; vals: string[]; times: number[]; colors?: (string | undefined)[]; hl?: number }> = ({ y, vals, times, colors = [], hl = 0 }) => (
  <>
    {hl > 0 && <div style={{ position: 'absolute', left: 985, top: y - 8, width: 850, height: 102, borderRadius: 22, background: `rgba(33,196,93,${0.16 * hl})`, boxShadow: `0 0 0 ${5 * hl}px rgba(33,196,93,${hl})` }} />}
    {vals.map((v, i) => (
      <Cell key={i} x={TX[i]} y={y} start={times[i]} tex={v} color={colors[i]} />
    ))}
  </>
);

// number line 40..50
const NX = (n: number) => 140 + (n - 40) * 70;
const NY = (h: number) => 760 - (h - 8) * 90;

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 4, 0);
  const wrongD = at(scene, 1, 0.82);
  const rightB = at(scene, 5, 0.86);
  const chips: ChipState[] = CH2.map((label, i) => {
    const c: ChipState = { label, start: 0 };
    if (i === 0) c.dim = at(scene, 5, 0.42);
    if (i === 1) c.right = rightB;
    if (i === 2) c.dim = at(scene, 6, 0.3);
    if (i === 3) c.wrong = wrongD;
    if (i === 4) c.dim = at(scene, 7, 0.5);
    return c;
  });
  // number line
  const seg1 = F(f, at(scene, 4, 0.1), 16);
  const up1 = F(f, at(scene, 4, 0.32), 10);
  const seg2 = F(f, at(scene, 4, 0.38), 16);
  const up2 = F(f, at(scene, 4, 0.58), 10);
  const seg3 = F(f, at(scene, 4, 0.64), 10);
  const brk = F(f, at(scene, 4, 0.8), 10);
  const nlO = F(f, l4, 10);
  const ring = F(f, at(scene, 5, 0.86), 8);
  const d49 = F(f, at(scene, 6, 0.1), 8);
  const hlAns = F(f, rightB, 10);
  return (
    <>
      <Chips x={160} y={140} items={chips} />
      <Tag x={160} y={245} start={wrongD + 4} out={at(scene, 5, 0.4)} color={RED} size={42}>D 50: too many (12)</Tag>
      <Tag x={160} y={245} start={at(scene, 5, 0.45)} out={at(scene, 6, 0.3)} color={C.muted} size={42}>A 40: 9 zeros</Tag>
      <Tag x={160} y={245} start={at(scene, 6, 0.32)} out={at(scene, 7, 0.45)} color={C.muted} size={42}>C 49: 9 + 1 = 10, not the smallest</Tag>
      <Tag x={160} y={245} start={at(scene, 7, 0.5)} color={C.muted} size={42}>E 55: 11 + 2 = 13</Tag>
      {/* L1 guess */}
      <Eq x={160} y={330} start={at(scene, 0, 0.22)} out={l4} tex="10 \text{ zeros} = 10 \text{ fives}" size={64} />
      <Tag x={160} y={445} start={at(scene, 0, 0.68)} out={l4} color={C.ink} size={56}>
        <Tex tex="10 \times 5 = 50 \;?" size={56} />
      </Tag>
      {/* L3 */}
      <Tag x={160} y={550} start={at(scene, 2, 0.1)} out={l4} color={AMB} size={50}>
        <Tex tex="50 = 2 \times 25" size={50} />
      </Tag>
      <Tag x={160} y={645} start={at(scene, 2, 0.4)} out={l4} color={VIO} size={50}>
        adds two 5s at once
      </Tag>
      <Tag x={160} y={740} start={at(scene, 2, 0.72)} out={l4} color={C.ink} size={50}>
        step back to 45
      </Tag>
      {/* table */}
      <div style={{ position: 'absolute', left: 970, top: 270, width: 880, height: 520, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, at(scene, 1, 0), 10) }} />
      {TCOL.map((t, i) => (
        <Cell key={i} x={TX[i]} y={285} start={at(scene, 1, 0)} tex={t} color={i === 1 ? TEAL : i === 2 ? AMB : i === 3 ? GRN : C.ink} size={i === 1 || i === 2 ? 68 : 56} />
      ))}
      <TableRow y={TROW[0]} vals={['50', '10', '2', '12']} times={[at(scene, 1, 0.02), at(scene, 1, 0.22), at(scene, 1, 0.46), at(scene, 1, 0.7)]} colors={[undefined, TEAL, AMB, RED]} />
      <TableRow y={TROW[1]} vals={['45', '9', '1', '10']} times={[at(scene, 3, 0.0), at(scene, 3, 0.14), at(scene, 3, 0.46), at(scene, 3, 0.76)]} colors={[undefined, TEAL, AMB, GRN]} hl={hlAns} />
      <TableRow y={TROW[2]} vals={['40', '8', '1', '9']} times={[at(scene, 5, 0.04), at(scene, 5, 0.2), at(scene, 5, 0.3), at(scene, 5, 0.46)]} colors={[undefined, TEAL, AMB, C.ink]} />
      <Tag x={1365} y={592} start={at(scene, 3, 0.34)} out={at(scene, 5, 0)} color={VIO} size={36}>
        round down
      </Tag>
      {/* number line */}
      <Stage>
        <g opacity={nlO}>
          <line x1={NX(40) - 20} x2={NX(50) + 60} y1={770} y2={770} stroke="#94a3b8" strokeWidth={4} />
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={NX(40 + i)} x2={NX(40 + i)} y1={760} y2={780} stroke="#94a3b8" strokeWidth={4} />
          ))}
          {[40, 45, 50].map((n) => (
            <text key={n} x={NX(n)} y={812} fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.ink} textAnchor="middle" dominantBaseline="central">
              {n}
            </text>
          ))}
          {/* flat segments with step-ups at 45 and 50 */}
          <line x1={NX(40)} x2={NX(40) + (NX(45) - NX(40)) * seg1} y1={NY(9)} y2={NY(9)} stroke={TEAL} strokeWidth={12} strokeLinecap="round" />
          <line x1={NX(45)} x2={NX(45)} y1={NY(9)} y2={NY(9) - (NY(9) - NY(10)) * up1} stroke="#94a3b8" strokeWidth={5} strokeDasharray="10 8" />
          <line x1={NX(45)} x2={NX(45) + (NX(50) - NX(45)) * seg2} y1={NY(10)} y2={NY(10)} stroke={TEAL} strokeWidth={12} strokeLinecap="round" opacity={up1} />
          <line x1={NX(50)} x2={NX(50)} y1={NY(10)} y2={NY(10) - (NY(10) - NY(12)) * up2} stroke="#94a3b8" strokeWidth={5} strokeDasharray="10 8" />
          <line x1={NX(50)} x2={NX(50) + 60 * seg3} y1={NY(12)} y2={NY(12)} stroke={TEAL} strokeWidth={12} strokeLinecap="round" opacity={up2} />
          <text x={(NX(40) + NX(45)) / 2} y={NY(9) - 44} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={seg1 * F(f, at(scene, 5, 0.04), 10)}>9</text>
          <text x={(NX(45) + NX(50)) / 2} y={NY(10) - 44} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={seg2}>10</text>
          <text x={NX(50) + 30} y={NY(12) - 44} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={seg3}>12</text>
          {/* 41-44 same as 40 */}
          <g opacity={brk}>
            <path d={`M ${NX(41)} 684 V 698 H ${NX(44)} V 684`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            <text x={(NX(41) + NX(44)) / 2} y={724} fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={VIO} textAnchor="middle" dominantBaseline="central">
              41&#8211;44: same as 40
            </text>
          </g>
          {/* 49 and 45 markers */}
          <circle cx={NX(49)} cy={NY(10)} r={13} fill={AMB} opacity={d49} />
          <circle cx={NX(45)} cy={NY(10)} r={26} fill="none" stroke={C.green} strokeWidth={8} opacity={ring} />
        </g>
      </Stage>
      <Chime at={at(scene, 5, 0.97)} />
    </>
  );
};

// =====================================================================================
export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <QText kind={3} start={at(scene, 0, 0.1)} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(1.45)', transformOrigin: '160px 480px' }}><Chips x={160} y={480} items={CH3.map((label, i) => ({ label, start: at(scene, 1, 0.2 + i * 0.14) }))} /></div>
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <QText kind={3} start={0} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(1.2)', transformOrigin: '160px 480px' }}><Chips x={160} y={480} items={CH3.map((label) => ({ label, start: 0 }))} /></div>
    <Countdown scene={scene} seconds={5} x={1620} y={650} tick={TICK} />
  </>
);

// ---------- Example 3 solution ----------
type Tile3 = { n: number; on: boolean };
const RowTiles: React.FC<{ scene: Scene; y: number; label: string; color: string; count: number; lit: number[]; tiles: number; showAt: number; litAt: number[]; greyAt: number; countAt: number; value: number }> = ({ y, label, color, tiles, lit, showAt, litAt, greyAt, countAt, value }) => {
  const f = useCurrentFrame();
  const o = F(f, showAt, 10);
  const grey = F(f, greyAt, 10);
  const c = pop(f, countAt, 30);
  if (o <= 0) return null;
  return (
    <>
      <Stage>
        <g opacity={o}>
          <text x={150} y={y + 38} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={color} dominantBaseline="central">{label}</text>
          {Array.from({ length: tiles }, (_, i) => {
            const x = 270 + i * 86;
            const li = lit.indexOf(i);
            const k = li >= 0 ? F(f, litAt[li], 8) : 0;
            const odd = li < 0;
            const gg = odd ? grey : 0;
            return (
              <g key={i} opacity={1 - 0.6 * gg}>
                <rect x={x} y={y} width={76} height={76} rx={14} fill={k > 0 ? color : '#fff'} fillOpacity={k > 0 ? 0.28 * k + 0.0 : 1} stroke={k > 0 ? color : C.line} strokeWidth={k > 0 ? 6 : 3} />
                <text x={x + 38} y={y + 40} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={k > 0 ? color : C.ink} textAnchor="middle" dominantBaseline="central">{i}</text>
                {gg > 0 && <line x1={x + 10} y1={y + 10} x2={x + 66} y2={y + 66} stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={gg} />}
              </g>
            );
          })}
        </g>
      </Stage>
      {c > 0 && (
        <div style={{ position: 'absolute', left: 270 + tiles * 86 + 10, top: y - 2, transform: `scale(${c})`, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 52, fontWeight: 900, color: C.muted }}>&rarr;</span>
          <div style={{ minWidth: 80, height: 80, borderRadius: 20, background: C.green, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{value}</div>
        </div>
      )}
    </>
  );
};
void ([] as Tile3[]);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 3, 0.98);
  const l5 = at(scene, 4, 0);
  const right = at(scene, 7, 0.8);
  const chips: ChipState[] = CH3.map((label, i) => {
    const c: ChipState = { label, start: 0 };
    if (i === 0) c.dim = at(scene, 10, 0.62);
    if (i === 1) c.dim = at(scene, 9, 0.5);
    if (i === 2) c.right = right;
    if (i === 3) c.dim = at(scene, 10, 0.12);
    if (i === 4) c.dim = at(scene, 8, 0.55);
    return c;
  });
  const v = (t: number, c: string, tex: string) => (f >= t ? cl(c, tex) : `{\\color{transparent}${tex}}`);
  const bigToks: Tok[] = [
    { tex: '10! =', show: F(f, at(scene, 3, 0.08), 10) },
    { tex: t2('2^8'), show: F(f, at(scene, 3, 0.3), 10) },
    { tex: '\\times', show: F(f, at(scene, 3, 0.45), 10) },
    { tex: t3('3^4'), show: F(f, at(scene, 3, 0.5), 10) },
    { tex: '\\times', show: F(f, at(scene, 3, 0.62), 10) },
    { tex: t5('5^2'), show: F(f, at(scene, 3, 0.68), 10) },
    { tex: '\\times', show: F(f, at(scene, 3, 0.8), 10) },
    { tex: t7('7'), show: F(f, at(scene, 3, 0.88), 10) },
  ];
  const pulseBox = pulse(f, right, right + 16);
  return (
    <>
      <Chips x={160} y={140} items={chips} />
      {/* L1-L3 */}
      <Tag x={1330} y={330} start={at(scene, 0, 0.05)} out={l4} color={VIO} size={46}>both formulas</Tag>
      <Eq x={160} y={295} start={at(scene, 0, 0.5)} out={l4} tex={`${fl(10, 2, '#3c83f6')} = ${v(at(scene, 0, 0.62), '#3c83f6', '5')}`} size={50} />
      <Eq x={560} y={295} start={at(scene, 0, 0.7)} out={l4} tex={`${fl(10, 4, '#3c83f6')} = ${v(at(scene, 0, 0.8), '#3c83f6', '2')}`} size={50} />
      <Eq x={960} y={295} start={at(scene, 0, 0.86)} out={l4} tex={`${fl(10, 8, '#3c83f6')} = ${v(at(scene, 0, 0.95), '#3c83f6', '1')}`} size={50} />
      <Eq x={160} y={465} start={at(scene, 1, 0.3)} out={l4} tex={`${t2('5 + 2 + 1')} = ${v(at(scene, 1, 0.75), '#3c83f6', '8')}`} size={64} />
      <Eq x={160} y={575} start={at(scene, 2, 0.08)} out={l4} tex={`${fl(10, 3, '#7b61ff')} + ${fl(10, 9, '#7b61ff')} = ${v(at(scene, 2, 0.27), '#7b61ff', '3')} + ${v(at(scene, 2, 0.48), '#7b61ff', '1')} = ${v(at(scene, 2, 0.62), '#7b61ff', '4')}`} size={46} />
      <Eq x={1100} y={575} start={at(scene, 2, 0.7)} out={l4} tex={`${fl(10, 5, '#0ea5a4')} = ${t5('2')}`} size={46} />
      <Eq x={1480} y={575} start={at(scene, 2, 0.82)} out={l4} tex={`${fl(10, 7, '#64748b')} = ${t7('1')}`} size={46} />
      <TokRow x={160} y={745} toks={bigToks} size={70} />
      {/* L5 */}
      <Eq x={240} y={310} start={at(scene, 4, 0.12)} out={at(scene, 5, 0)} tex={`(${t2('2^a')}\\,${t3('3^b')})^2 = ${t2('2^{2a}')}\\,${t3('3^{2b}')}`} size={84} />
      <Tag x={240} y={460} start={at(scene, 4, 0.62)} out={at(scene, 5, 0)} color={C.ink} size={58}>
        square &hArr; every exponent is even
      </Tag>
      {/* L6-L8 tile rows */}
      <RowTiles scene={scene} y={285} label="2s" color={BLU} count={5} lit={[0, 2, 4, 6, 8]} tiles={9} showAt={at(scene, 5, 0.02)} litAt={[0.08, 0.14, 0.2, 0.26, 0.32].map((t) => at(scene, 5, t))} greyAt={at(scene, 5, 0.38)} countAt={at(scene, 5, 0.46)} value={5} />
      <RowTiles scene={scene} y={385} label="3s" color={VIO} count={3} lit={[0, 2, 4]} tiles={5} showAt={at(scene, 5, 0.58)} litAt={[0.68, 0.74, 0.8].map((t) => at(scene, 5, t))} greyAt={at(scene, 5, 0.84)} countAt={at(scene, 5, 0.9)} value={3} />
      <RowTiles scene={scene} y={485} label="5s" color={TEAL} count={2} lit={[0, 2]} tiles={3} showAt={at(scene, 6, 0.02)} litAt={[0.1, 0.2].map((t) => at(scene, 6, t))} greyAt={at(scene, 6, 0.28)} countAt={at(scene, 6, 0.38)} value={2} />
      <RowTiles scene={scene} y={585} label="7s" color={SLT} count={1} lit={[0]} tiles={2} showAt={at(scene, 6, 0.55)} litAt={[at(scene, 6, 0.66)]} greyAt={at(scene, 6, 0.74)} countAt={at(scene, 6, 0.84)} value={1} />
      {/* L8 */}
      <Eq x={1190} y={345} start={at(scene, 7, 0.1)} tex={`${t2('5')} \\times ${t3('3')} \\times ${t5('2')} \\times ${t7('1')} = ${G(f, right, '30')}`} size={66} />
      <div style={{ position: 'absolute', left: 150, top: 580, width: 1000, height: 100, borderRadius: 26, boxShadow: `0 0 0 ${6 * pulseBox}px rgba(12,194,129,${pulseBox})`, pointerEvents: 'none' }} />
      <Confetti x={600} y={230} start={right + 2} seed={7} />
      <Chime at={at(scene, 7, 0.97)} />
      {/* wrong choices */}
      <Tag x={900} y={470} start={at(scene, 8, 0.4)} color={C.muted} size={48}>
        <Tex tex="(8+1)(4+1)(2+1)(1+1) = 270" size={48} />
      </Tag>
      <Tag x={960} y={570} start={at(scene, 9, 0.4)} color={RED} size={48}>
        <Tex tex="2^7 \to 4 \times 3 \times 2 \times 1 = 24" size={48} />
      </Tag>
      <Tag x={960} y={670} start={at(scene, 10, 0.1)} color={RED} size={48}>
        <Tex tex="2^{10} \to 6 \times 3 \times 2 = 36" size={48} />
      </Tag>
      <Tag x={960} y={770} start={at(scene, 10, 0.6)} color={RED} size={48}>
        <Tex tex="5^1 \to 5 \times 3 \times 1 \times 1 = 15" size={48} />
      </Tag>
    </>
  );
};

void [PINK, tP, ease];
