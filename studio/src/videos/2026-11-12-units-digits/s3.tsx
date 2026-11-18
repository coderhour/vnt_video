import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, Ans, BLU, Chime, Chip, Chips, Eq, F, FRow, Fly, GRN, GRY, Mk, Ring, Say, Tag, TICK, VIO, pulse, tB, tE, tG, tR, tX, type ChipState, type FT, type Hop } from './parts';

/** Flex row of Tex pieces that fade in one by one. */
const Seq: React.FC<{ x: number; y: number; size: number; items: { tex: string; start: number }[]; center?: boolean }> = ({ x, y, size, items, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, width: center ? 1920 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : undefined, whiteSpace: 'nowrap' }}>
      {items.map((it, i) => (
        <div key={i} style={fadeUp(f, it.start, 10)}>
          <Tex tex={it.tex} size={size} />
        </div>
      ))}
    </div>
  );
};

// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 190, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0, 14) }}>
        <Tex tex={`${tB('2')}^{${tE('2026')}}`} size={230} />
      </div>
      <Say x={960} y={560} w={1200} align="center" start={at(scene, 0, 0.55)} size={84} weight={900}>
        <span style={{ color: GRN }}>units digit</span> = ?
      </Say>
    </>
  );
};

// =====================================================================================
const RC: [number, number] = [1380, 430];
const NUMS = ['2', '4', '8', '16', '32'];
const cardX = (i: number) => 100 + i * 170;
export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardT = [0.5, 0.6, 0.7, 0.8, 0.9].map((t) => at(scene, 0, t));
  const spotT = [0.28, 0.4, 0.52, 0.64].map((t) => at(scene, 1, t));
  const show = [0, 1, 2, 3].map((i) => F(f, spotT[i], 8));
  const hit = at(scene, 3, 0.55);
  const hops: Hop[] = [
    { t: at(scene, 3, 0.05), spot: 0 },
    { t: at(scene, 3, 0.3), spot: 1 },
  ];
  return (
    <>
      <Chime at={at(scene, 3, 0.97)} />
      <Stage>
        <Ring cx={RC[0]} cy={RC[1]} digits={[2, 4, 8, 6]} show={show} lab={1} hops={f >= hops[0].t ? hops : undefined} big={{ spot: 1, t: at(scene, 3, 0.4) }} />
      </Stage>
      <Chip x={430} y={170} start={at(scene, 0, 0.05)} color={C.ink} size={50}>
        big power → find the cycle
      </Chip>
      {NUMS.map((n, i) => {
        const s = ease(f, cardT[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: cardX(i), top: 250, width: 150, opacity: s, transform: `translateY(${(1 - s) * 20}px)` }}>
            <div style={{ background: C.card, borderRadius: 24, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.09)', fontSize: 80, fontWeight: 900, color: C.muted }}>
              {n.slice(0, -1)}
              <span style={{ color: GRN, border: `5px solid ${GRN}`, borderRadius: 14, padding: '0 8px', marginLeft: n.length > 1 ? 4 : 0, lineHeight: 1.1 }}>{n.slice(-1)}</span>
            </div>
            <div style={{ textAlign: 'center', marginTop: 8 }}>
              <Tex tex={`${tB('2')}^{${tE(String(i + 1))}}`} size={46} />
            </div>
          </div>
        );
      })}
      <Fly from={[cardX(4) + 108, 315]} to={[RC[0], RC[1] - 210]} t0={at(scene, 1, 0.52)} d={20} text="2" size={80} />
      <Chip x={RC[0]} y={RC[1]} start={at(scene, 1, 0.85)} out={at(scene, 2, 0.0)} color={GRN} size={46}>
        cycle of 4
      </Chip>
      <Tag x={110} y={520} start={at(scene, 2, 0.0)} color={BLU} size={60}>
        ÷ 4
      </Tag>
      <Eq x={100} y={610} start={at(scene, 2, 0.45)} size={72} tex={`${tE('2026')} \\div ${tR('4')} = 506 \\text{ R } ${tR('2')}`} />
      <Eq x={800} y={80} start={-30} size={72} tex={`${tB('2')}^{${tE('2026')}}`} />
      <Ans x={RC[0]} y={RC[1]} value="4" start={hit} size={170} />
      <Confetti x={RC[0]} y={RC[1]} start={hit + 3} seed={4} />
    </>
  );
};

// =====================================================================================
const CH2 = ['0', '3', '6', '7', '9'];
const chips2 = (top: boolean, st: (i: number) => Partial<ChipState>, start = (i: number) => 3 + i * 4): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...st(i) }));

const QTop: React.FC<{ y?: number; size?: number; terms: number[]; qmark: number; side?: boolean }> = ({ y = 110, size = 72, terms, qmark, side }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Seq
        x={0}
        y={y}
        size={size}
        center
        items={[
          { tex: `${tB('7')}`, start: terms[0] },
          { tex: `\\,+\\,${tB('7')}^{${tE('2')}}`, start: terms[1] },
          { tex: `\\,+\\,${tB('7')}^{${tE('3')}}`, start: terms[2] },
          { tex: `\\,+\\,\\cdots`, start: terms[3] },
          { tex: `\\,+\\,${tB('7')}^{${tE('2026')}}`, start: terms[4] },
        ]}
      />
      <div style={{ position: 'absolute', left: side ? 1420 : 0, width: side ? 440 : 1920, top: side ? y + 8 : y + size * 1.5, textAlign: side ? 'left' : 'center', fontSize: size * 0.85, fontWeight: 900, ...fadeUp(f, qmark) }}>
        <span style={{ color: GRN }}>units digit</span> = ?
      </div>
    </>
  );
};

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <QTop y={150} size={84} terms={[0.3, 0.5, 0.68, 0.88].map((t) => at(scene, 0, t)).concat([at(scene, 1, 0.45)])} qmark={at(scene, 1, 0.78)} />
    <Chips x={560} y={520} items={chips2(true, () => ({}), (i) => at(scene, 2, 0.35 + i * 0.1))} />
  </>
);

const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <QTop y={90} size={64} terms={[-30, -30, -30, -30, -30]} qmark={-30} />
    <Chips x={560} y={290} items={chips2(true, () => ({}), () => -30)} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} />;

// =====================================================================================
const CX = 120;
const cardW = 130;
const cardPitch = 150;
const CARDS = ['7^{1}', '7^{2}', '7^{3}', '7^{4}', '7^{5}', '7^{6}', '7^{7}', '7^{8}', '\\cdots', '7^{2025}', '7^{2026}'];
const CARD_DIG: (string | number)[] = [7, 9, 3, 1, 7, 9, 3, 1, '', '?', '?'];
const cardTex = (i: number) => {
  const m = CARDS[i].match(/^7\^\{(\d+)\}$/);
  return m ? `${tB('7')}^{${tE(m[1])}}` : CARDS[i];
};
const CARD_Y = 215;

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const dig = [w(1, 0.42), w(1, 0.5), w(1, 0.58), w(1, 0.66), w(1, 0.74), w(1, 0.78), w(1, 0.82), w(1, 0.86)];
  const reveal = [w(4, 0.55), w(4, 0.8)];
  const hit = w(5, 0.88);
  const g1 = F(f, w(2, 0.1), 10);
  const g2 = F(f, w(2, 0.8), 10);
  const stack = F(f, w(2, 0.93), 10);
  const hopsR: Hop[] = [
    { t: reveal[0], spot: 0 },
    { t: reveal[1], spot: 1 },
  ];
  const rows: FT[] = [
    { tex: `${tG('7')} + ${tG('9')} + ${tG('3')} + ${tG('1')} = 2`, w: 9.075 * 56, show: F(f, w(2, 0.3), 10) },
    { tex: '0', color: GRN, box: GRN, show: F(f, w(2, 0.6), 8) },
  ];
  const c1: FT[] = [
    { tex: `${tG('7')} + ${tG('9')} =`, w: 4.3 * 56, show: F(f, w(5, 0.1), 10) },
    { tex: '1', color: GRN, show: F(f, w(5, 0.42), 8) },
    { tex: '6', color: GRN, box: GRN, show: F(f, w(5, 0.5), 8) },
  ];
  const cs: ChipState[] = CH2.map((label, i) => ({
    label,
    start: -30,
    right: i === 2 ? hit : undefined,
    dim: i === 0 ? w(6, 0.5) : i === 3 ? w(7, 0.3) : i === 4 ? w(7, 0.7) : i === 1 ? w(8, 0.8) : undefined,
  }));
  const bx = (i0: number, i1: number) => ({ x: CX + i0 * cardPitch - 10, w: (i1 - i0) * cardPitch + cardW + 20 });
  const b1 = bx(0, 3);
  const b2 = bx(4, 7);
  return (
    <>
      <Chime at={w(5, 0.97)} />
      <QTop y={95} size={56} terms={[-30, -30, -30, -30, -30]} qmark={-30} side />
      <Say x={120} y={250} w={1600} start={w(0, 0.35)} out={w(1, 0.0)} size={52} weight={800}>
        <span style={{ color: GRY }}>tens and up</span> never change the <span style={{ color: GRN }}>units digit</span>
      </Say>
      {CARDS.map((_, i) => {
        const o = ease(f, w(1, 0.04 + i * 0.025), 10);
        const dg = i < 8 ? ease(f, dig[i], 8) : i === 8 ? o : 1;
        let d = CARD_DIG[i];
        if (i === 9 && f >= reveal[0]) d = 7;
        if (i === 10 && f >= reveal[1]) d = 9;
        const isQ = d === '?';
        return (
          <div key={i} style={{ position: 'absolute', left: CX + i * cardPitch, top: CARD_Y, width: cardW, height: 150, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
            <div style={{ position: 'absolute', inset: 0, background: C.card, borderRadius: 20, boxShadow: '0 5px 16px rgba(30,40,80,0.08)' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: 14, textAlign: 'center' }}>
              <Tex tex={cardTex(i)} size={i >= 9 ? 40 : 46} />
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center', fontSize: 64, fontWeight: 900, color: isQ ? C.muted : GRN, opacity: isQ ? o : dg, transform: `scale(${isQ ? 1 : 0.7 + 0.3 * dg})` }}>{d}</div>
          </div>
        );
      })}
      <Stage>
        <rect x={b1.x} y={CARD_Y - 10} width={b1.w} height={170} rx={26} fill="rgba(123,97,255,0.07)" stroke={VIO} strokeWidth={6} opacity={g1} />
        <rect x={b2.x} y={CARD_Y - 10} width={b2.w} height={170} rx={26} fill="rgba(123,97,255,0.07)" stroke={VIO} strokeWidth={6} opacity={g2} />
        {[0, 1, 2].map((k) => (
          <rect key={k} x={CX + 8 * cardPitch - 8 + k * 7} y={CARD_Y - 10 - k * 7} width={cardW + 16} height={170} rx={26} fill="none" stroke={VIO} strokeWidth={4} opacity={stack * (0.9 - k * 0.25)} />
        ))}
        <Ring cx={1650} cy={545} k={0.5} digits={[7, 9, 3, 1]} spotR={75} hops={hopsR} o={F(f, w(4, 0.5), 10) * (1 - F(f, w(6, 0.0), 10))} />
      </Stage>
      <FRow x={CX} y={405} size={56} toks={rows} />
      <Tag x={CX + 660} y={418} start={w(2, 0.75)} color={GRN} size={44}>
        ends in 0!
      </Tag>
      <Tag x={b2.x + b2.w - 80} y={CARD_Y + 168} start={w(2, 0.88)} color={GRY} size={40}>
        0
      </Tag>
      <Eq x={CX} y={485} start={w(3, 0.45)} size={56} tex={`${tE('2026')} \\div ${tR('4')} = 506 \\text{ R } ${tR('2')}`} />
      <Eq x={CX + 680} y={485} start={w(4, 0.15)} size={56} tex={`506 \\text{ groups} \\to 0`} />
      <FRow x={CX} y={565} size={56} toks={c1} />
      <Eq x={CX + 700} y={565} start={w(8, 0.25)} size={56} tex={`${tX('7 \\times 9 = 63')}`} />
      <Mk x={CX + 1130} y={580} ok={false} start={w(8, 0.5)} />
      <Tag x={CX + 1200} y={575} start={w(8, 0.55)} color={C.red} size={38}>
        multiplied
      </Tag>
      <Chips
        x={CX}
        y={655}
        items={cs}
        tags={{
          0: { text: 'dropped the leftovers', start: w(6, 0.5), out: w(7, 0.0), color: GRY, dx: 110 },
          3: { text: 'first leftover only', start: w(7, 0.3), color: GRY, dx: -90 },
          4: { text: 'last term only', start: w(7, 0.7), color: GRY, dx: 90 },
        }}
      />
      <Confetti x={CX + 280} y={700} start={hit + 3} seed={6} />
    </>
  );
};
void [AMB, pop, pulse];
