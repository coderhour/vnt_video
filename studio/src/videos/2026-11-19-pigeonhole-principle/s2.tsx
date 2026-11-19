import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { AMB, BLU, BLU_D, Chime, ChoiceRow, Cross, Eq, EqSplit, F, GRN, GRN_D, Kid, Lbl, QCard, Say, TICK, Tag, VIO, cl, pulse, tK, tM, win, type Choice } from './parts';

const PX = 1150;

// ---------- a number tile ----------
const Tile: React.FC<{ x: number; y: number; s?: number; n: number; fill?: string; stroke?: string; o?: number; ink?: string; fs?: number }> = ({ x, y, s = 84, n, fill = '#fff', stroke = C.line, o = 1, ink = C.ink, fs = 44 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={14} fill={fill} stroke={stroke} strokeWidth={4} />
      <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={800} fontSize={fs} fill={ink} textAnchor="middle" dominantBaseline="central">
        {n}
      </text>
    </g>
  );

// =====================================================================================
const T0X = 120;
const T0Y = 262;
const tileC = (n: number): [number, number] => [T0X + 92 * ((n - 1) % 10) + 42, T0Y + 92 * Math.floor((n - 1) / 10) + 42];
const BOXT = 630;
const boxC = (col: number, slot: number): [number, number] => [T0X + 92 * col + 42, BOXT + 50 + 82 * slot];

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = at(scene, 0, 0);
  const tilesO = F(f, at(scene, 0, 0.55), 14);
  const bt = (c: number) => at(scene, 3, 0.04 + c * 0.045);
  const tQ = at(scene, 2, 0.8);
  const qO = win(f, tQ, at(scene, 3, 0.02));
  const tm = (n: number) => at(scene, 4, 0.34) + 8 * (n - 1);
  const slide = (n: number) => ease(f, tm(n), 22);
  const t23 = at(scene, 5, 0.12);
  const s23 = ease(f, t23, 26);
  const land23 = t23 + 26;
  return (
    <>
      <QCard x={100} y={110} w={1720} size={44} pad="8px 34px" o={F(f, q, 12)}>
        Whole numbers are picked from 1 to 30, no repeats. Fewest picks to be sure two have the same ones digit?
      </QCard>
      <Stage>
        {range(30).map((i) => {
          const n = i + 1;
          const [x, y] = tileC(n);
          const moved = n <= 10 ? slide(n) : 0;
          const is23 = n === 23;
          const ghost = is23 ? 1 - 0.75 * s23 : 1 - 0.75 * moved;
          return <Tile key={n} x={x} y={y} n={n} o={tilesO * ghost} />;
        })}
        {range(10).map((c) => {
          const o = F(f, bt(c), 10);
          if (o <= 0) return null;
          const l = T0X + 92 * c;
          const p = pulse(f, land23 + 2, 50);
          return (
            <g key={c} opacity={o}>
              <rect x={l} y={BOXT} width={84} height={200} rx={14} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
              {c === 2 && p > 0 && <rect x={l - 6 * p} y={BOXT - 6 * p} width={84 + 12 * p} height={200 + 12 * p} rx={18} fill="none" stroke={AMB} strokeWidth={4 + 6 * p} opacity={p} />}
              <Lbl p={[l + 42, BOXT - 30]} text={String((c + 1) % 10)} color={VIO} size={48} />
            </g>
          );
        })}
        {/* worst-case tiles in the boxes */}
        {range(10).map((i) => {
          const n = i + 1;
          const m = slide(n);
          if (m <= 0) return null;
          const [x0, y0] = tileC(n);
          const [x1, y1] = boxC(i, 0);
          const moving = f >= tm(n) && f < tm(n) + 22;
          return <Tile key={n} x={x0 + (x1 - x0) * m} y={y0 + (y1 - y0) * m} s={moving ? 84 : 76} n={n} fill={moving ? '#7fe3bd' : GRN} stroke={GRN_D} ink="#fff" />;
        })}
        {s23 > 0 && (() => {
          const [x0, y0] = tileC(23);
          const [x1, y1] = boxC(2, 1);
          return <Tile x={x0 + (x1 - x0) * s23} y={y0 + (y1 - y0) * s23} s={s23 < 1 ? 84 : 76} n={23} fill={BLU} stroke={BLU_D} ink="#fff" />;
        })()}
        <Lbl p={[570, 730]} text="?" color={VIO} size={180} o={qO} />
      </Stage>
      <Tag x={PX} y={270} start={at(scene, 3, 0.58)} color={VIO} size={56}>k = 10</Tag>
      <Tag x={PX} y={360} start={at(scene, 3, 0.9)} color={AMB} size={56}>m = 2</Tag>
      <Tag x={PX} y={450} start={at(scene, 4, 0.62)} color={GRN} size={44} outline>worst case: 10 picks</Tag>
      <EqSplit x={PX} y={540} start={at(scene, 5, 0.6)} start2={at(scene, 5, 0.82)} size={72} left={`${tK('10')}\\cdot 1${cl(BLU, '+1')}`} right="=11" />
      <AnswerPop x={1660} y={730} start={at(scene, 5, 0.86)} value="11" />
    </>
  );
};

const AnswerPop: React.FC<{ x: number; y: number; start: number; value: string; size?: number }> = ({ x, y, start, value, size = 200 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime at={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

// =====================================================================================
const Die: React.FC<{ x: number; y: number; n: 3 | 5 }> = ({ x, y, n }) => {
  const P: Record<number, [number, number][]> = {
    3: [[-22, -22], [0, 0], [22, 22]],
    5: [[-22, -22], [22, -22], [0, 0], [-22, 22], [22, 22]],
  };
  return (
    <g>
      <rect x={x - 48} y={y - 48} width={96} height={96} rx={18} fill="#fff" stroke={C.ink} strokeWidth={5} />
      {P[n].map((d, i) => (
        <circle key={i} cx={x + d[0]} cy={y + d[1]} r={9} fill={C.ink} />
      ))}
    </g>
  );
};

const CH = ['12', '22', '23', '24', '34'];
const Q2A = 'Two dice are rolled again and again, and the sum is written down each time.';
const Q2B = 'What is the fewest rolls needed to be sure some sum is written at least 3 times?';

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items: Choice[] = CH.map((c, i) => ({ label: c, start: at(scene, 3, 0.35 + 0.14 * i) }));
  return (
    <>
      <Tag x={160} y={120} start={at(scene, 0, 0.3)} color={VIO} size={44}>AMC 8-style</Tag>
      <QCard x={160} y={210} w={1600} size={52} pad="34px 300px 34px 44px" o={F(f, at(scene, 1, 0.05), 12)}>
        <div>{Q2A}</div>
        <div style={{ opacity: F(f, at(scene, 2, 0.05), 12), marginTop: 10 }}>{Q2B}</div>
      </QCard>
      <Stage>
        <g opacity={F(f, at(scene, 1, 0.05), 12)}>
          <Die x={1530} y={290} n={3} />
          <Die x={1650} y={290} n={5} />
        </g>
      </Stage>
      <ChoiceRow x={160} y={620} items={items} size={56} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={160} w={1100} size={44} pad="26px 36px">
      <div>{Q2A}</div>
      <div style={{ marginTop: 8 }}>{Q2B}</div>
    </QCard>
    <ChoiceRow x={100} y={520} items={CH.map((c) => ({ label: c, start: 0 }))} size={50} gap={14} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

// =====================================================================================
const GX = 120;
const GY = 300;
const CELL = 64;
const cellC = (a: number, b: number): [number, number] => [GX + (a - 1) * CELL + CELL / 2, GY + (b - 1) * CELL + CELL / 2];
const SBX = (i: number) => 560 + 114 * i;
const SBT = 270;
const rollC = (i: number, s: number): [number, number] => [SBX(i) + 50, 410 - 50 * s];

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tChk = L(5, 0);
  const gridO = F(f, L(2, 0.88), 16) * -0.75 + 1;
  const gridOut = 1 - F(f, tChk, 10);
  const gO = gridO * gridOut;
  const diagT = (s: number) => L(2, 0.04 + 0.075 * (s - 2));
  const rollT = (t: number) => L(3, 0.08) + 3 * t;
  const t7 = L(4, 0.1);
  const land7 = t7 + 22;
  const kmO = 1 - F(f, tChk, 10);
  const boxes = range(11);
  const dim = (i: number) => L(5 + i, 0.05);
  const items: Choice[] = CH.map((c, i) => ({ label: c, start: 0, right: i === 2 ? L(4, 0.86) : undefined, dim: i === 1 ? dim(0) : i === 0 ? dim(1) : i === 3 ? dim(2) : i === 4 ? dim(3) : undefined }));
  const glowAll = F(f, L(5, 0.22), 8) * (1 - F(f, L(6, 0.0), 10));
  const ghost = F(f, L(7, 0.12), 10);
  return (
    <>
      <QCard x={100} y={112} w={940} size={38} pad="8px 26px">Fewest rolls to be sure some sum is written at least 3 times?</QCard>
      <ChoiceRow x={1090} y={120} items={items} size={42} gap={12} />
      <Stage>
        {/* the 6 x 6 grid of outcomes */}
        <g opacity={gO}>
          {range(6).map((a) => (
            <Lbl key={`t${a}`} p={[cellC(a + 1, 1)[0], GY - 24]} text={String(a + 1)} size={40} color={C.muted} o={F(f, L(0, 0.2), 10)} />
          ))}
          {range(6).map((b) => (
            <Lbl key={`l${b}`} p={[GX - 24, cellC(1, b + 1)[1]]} text={String(b + 1)} size={40} color={C.muted} o={F(f, L(0, 0.2), 10)} />
          ))}
          {range(36).map((i) => {
            const a = (i % 6) + 1;
            const b = Math.floor(i / 6) + 1;
            const [x, y] = cellC(a, b);
            const s = a + b;
            const hi = win(f, diagT(s), diagT(s) + 26, 6);
            const rest = F(f, diagT(s) + 26, 10);
            const corner = (a === 1 && b === 1 ? win(f, L(1, 0.1), L(1, 0.6)) : 0) + (a === 6 && b === 6 ? win(f, L(1, 0.45), L(2, 0.0)) : 0);
            return (
              <g key={i} opacity={F(f, L(0, 0.15 + 0.01 * i), 8)}>
                <rect x={x - CELL / 2 + 2} y={y - CELL / 2 + 2} width={CELL - 4} height={CELL - 4} rx={8} fill="#fff" stroke={C.line} strokeWidth={3} />
                <rect x={x - CELL / 2 + 2} y={y - CELL / 2 + 2} width={CELL - 4} height={CELL - 4} rx={8} fill={VIO} opacity={0.5 * hi + 0.16 * rest} />
                {corner > 0 && <rect x={x - CELL / 2} y={y - CELL / 2} width={CELL} height={CELL} rx={10} fill="none" stroke={AMB} strokeWidth={8} opacity={corner} />}
                <Lbl p={[x, y + 2]} text={String(s)} size={42} />
              </g>
            );
          })}
        </g>
        {/* sum boxes */}
        {boxes.map((i) => {
          const s = i + 2;
          const o = F(f, diagT(s) + 8, 10);
          if (o <= 0) return null;
          const pu = i === 5 ? pulse(f, land7 + 2, 50) : 0;
          const full = i === 5 ? 0 : glowAll;
          return (
            <g key={i} opacity={o}>
              <rect x={SBX(i)} y={SBT} width={100} height={230} rx={16} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
              {full > 0 && <rect x={SBX(i)} y={SBT} width={100} height={230} rx={16} fill={AMB} opacity={0.25 * full} stroke={AMB} strokeWidth={5} />}
              {pu > 0 && <rect x={SBX(i) - 6 * pu} y={SBT - 6 * pu} width={100 + 12 * pu} height={230 + 12 * pu} rx={20} fill="none" stroke={AMB} strokeWidth={4 + 6 * pu} opacity={pu} />}
              <Lbl p={[SBX(i) + 50, SBT + 202]} text={String(s)} color={VIO} size={48} />
            </g>
          );
        })}
        {/* ghost 12th box with a sum of 1 */}
        {ghost > 0 && (
          <g opacity={ghost}>
            <rect x={446} y={SBT} width={100} height={230} rx={16} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="14 10" />
            <Lbl p={[496, SBT + 202]} text="1" color={C.red} size={48} />
            <Cross at={[496, SBT + 110]} o={F(f, L(7, 0.55), 8)} size={60} />
          </g>
        )}
        {/* rolls */}
        {range(22).map((t) => {
          const i = Math.floor(t / 2);
          const s = t % 2;
          const p = ease(f, rollT(t), 10);
          if (p <= 0) return null;
          const [x, y] = rollC(i, s);
          return <Kid key={t} x={x} y={y - (1 - p) * 40} r={18} o={p} />;
        })}
        {(() => {
          const p = ease(f, t7, 22);
          if (p <= 0) return null;
          const [x, y] = rollC(5, 2);
          return <Kid x={x} y={y - (1 - p) * 70} r={18} color={BLU} moving={p < 1} o={1 - 0.75 * glowAll} />;
        })()}
      </Stage>
      {/* 36 ways */}
      <div style={{ position: 'absolute', left: 540, top: 320, opacity: win(f, L(0, 0.58), L(2, 0.0)), fontSize: 60, fontWeight: 900, color: C.ink }}>
        36 ways
        <div style={{ position: 'absolute', left: -6, right: -6, top: 38, height: 8, borderRadius: 4, background: C.red, transform: `scaleX(${F(f, L(0, 0.78), 8)})`, transformOrigin: 'left' }} />
      </div>
      <Eq x={120} y={696} start={L(1, 0.2)} out={tChk} size={56} tex="1+1=2" />
      <Eq x={120} y={766} start={L(1, 0.6)} out={tChk} size={56} tex="6+6=12" />
      <div style={{ opacity: kmO }}>
        <Tag x={560} y={540} start={L(2, 0.7)} color={VIO} size={46}>k = 11</Tag>
        <Tag x={800} y={540} start={L(2, 0.9)} color={AMB} size={46}>m = 3</Tag>
        <Eq x={560} y={630} start={L(3, 0.55)} size={62} tex={`${tK('11')}\\times 2=22`} />
        <Tag x={1100} y={645} start={L(3, 0.7)} out={L(4, 0.1)} color={C.muted} size={40}>no sum has 3 yet</Tag>
        <EqSplit x={560} y={720} start={L(4, 0.45)} start2={L(4, 0.7)} size={62} left={`${tK('11')}\\times 2+${cl(BLU, '1')}`} right="=23" />
        <Tag x={1250} y={722} start={L(4, 0.86)} color={C.green} size={60}>C  23</Tag>
      </div>
      <Chime at={L(4, 0.92)} />
      <Confetti x={1400} y={500} start={L(4, 0.9)} seed={7} />
      {/* checks */}
      <Eq x={640} y={555} start={L(5, 0.18)} size={54} tex="\text{B}\quad 22=\text{worst case}" />
      <EqSplit x={640} y={625} start={L(6, 0.18)} start2={L(6, 0.72)} size={54} left="\text{A}\quad 11+1=12" right="\Rightarrow\text{twice}" />
      <EqSplit x={640} y={695} start={L(7, 0.18)} start2={L(7, 0.68)} size={54} left="\text{D}\quad 12\times 2=24" right="\;\;\text{no sum of }1" />
      <EqSplit x={640} y={765} start={L(8, 0.18)} start2={L(8, 0.85)} size={54} left="\text{E}\quad 11\times 3+1=34" right="\Rightarrow\text{four times}" />
    </>
  );
};

void [fadeUp, GRN, Say, tM];
