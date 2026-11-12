import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { AF, AM, Bar, Brace, BL, BlkTags, GF, GR, GY, GYF, Hl, V, VF, type Div } from './figs';
import { Chime, Chips, Eq, GRN, Lbl, Say, Tag, TICK, VIO, AMB, pulse, type ChipState } from './parts';
import { tA, tG, tK, tV } from './s1';

const F = (f: number, a: number, d = 12) => ease(f, a, d);

/** Question card; children fade in themselves. */
export const QCard: React.FC<{ x?: number; y?: number; w?: number; children: React.ReactNode }> = ({ x = 1080, y = 130, w = 770, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
export const Rev: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, start, 12), marginTop: 6 }}>{children}</div>;
};
const T = (s: string) => <Tex tex={s} size={48} />;

// =====================================================================================
// Example 1: three shares (Figure 2)
// =====================================================================================
const E1 = { x: 160, bw: 110, h: 80, ay: 300, by: 420, cy: 540 };

const Fig2: React.FC<{ f: number; lines?: number; tagP?: number[]; benO?: number; label?: boolean; children?: React.ReactNode }> = ({ f, lines, tagP, benO = 1, children }) => {
  const d = (n: number): Div[] => Array.from({ length: n - 1 }, (_, i) => ({ x: E1.x + (i + 1) * E1.bw, p: lines === undefined ? 0 : F(f, lines + i * 6, 10) }));
  return (
    <>
      <Bar x={E1.x} y={E1.ay} w={E1.bw} h={E1.h} color={V} fill={VF} />
      <g opacity={benO}>
        <Bar x={E1.x} y={E1.by} w={2 * E1.bw} h={E1.h} color={GY} fill={GYF} divs={d(2)} />
      </g>
      <Bar x={E1.x} y={E1.cy} w={5 * E1.bw} h={E1.h} color={AM} fill={AF} divs={d(5)} />
      <Lbl p={[146, E1.ay + 40]} text="Ava" color={V} size={44} anchor="end" />
      <Lbl p={[146, E1.by + 40]} text="Ben" color={GY} size={44} anchor="end" o={benO} />
      <Lbl p={[146, E1.cy + 40]} text="Cara" color={AM} size={44} anchor="end" />
      {tagP && (
        <>
          <BlkTags x0={E1.x} y={E1.ay} bw={E1.bw} n={1} text="15" ps={tagP.slice(0, 1)} />
          <BlkTags x0={E1.x} y={E1.by} bw={E1.bw} n={2} text="15" ps={tagP.slice(1, 3).map((p) => p * benO)} />
          <BlkTags x0={E1.x} y={E1.cy} bw={E1.bw} n={5} text="15" ps={tagP.slice(3)} />
        </>
      )}
      <Brace x1={750} y1={E1.ay} y2={E1.cy + E1.h} dir="right" color={GR} />
      {children}
    </>
  );
};
const Dollars: React.FC = () => (
  <div style={{ position: 'absolute', left: 800, top: 395, fontSize: 46, fontWeight: 900, color: GRN, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
    120
    <br />
    dollars
  </div>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = F(f, at(scene, 1, 0.55));
  return (
    <>
      <Stage>
        <Fig2 f={f}>
          <Hl x={E1.x + E1.bw} y={E1.cy} w={4 * E1.bw} h={E1.h} color={AM} fo={0.12} dash="14 9" o={q} />
          <Lbl p={[490, E1.cy + 40]} text="?" color={AM} size={64} o={q} />
        </Fig2>
      </Stage>
      <Dollars />
      <QCard x={1060} w={790}>
        <div>
          Ava, Ben and Cara share <span style={{ color: GRN, fontWeight: 800 }}>120 dollars</span> in the ratio {T('1 : 2 : 5')}.
        </div>
        <Rev start={at(scene, 1, 0.0)}>How many more dollars does Cara get than Ava?</Rev>
      </QCard>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tagP = Array.from({ length: 8 }, (_, i) => F(f, at(scene, 2, 0.45) + i * 4, 8));
  const hl = F(f, at(scene, 3, 0.2));
  const benO = 1 - 0.55 * F(f, at(scene, 3, 0.2)) - 0.15 * F(f, at(scene, 5, 0.0));
  const rev = at(scene, 4, 0.8);
  const done = F(f, rev, 8);
  const X = 1060;
  return (
    <>
      <Stage>
        <Fig2 f={f} lines={at(scene, 1, 0.05)} tagP={tagP.map((p, i) => (i >= 4 ? p * (1 - done) : p))} benO={benO}>
          <Hl x={E1.x + E1.bw} y={E1.cy} w={4 * E1.bw} h={E1.h} color={AM} fo={0.3} o={hl * (1 - done)} />
          <Hl x={E1.x + E1.bw} y={E1.cy} w={4 * E1.bw} h={E1.h} color={C.green} fo={0.25} o={done} />
          <Lbl p={[490, E1.cy + 56]} text="?" color={AM} size={52} o={(1 - F(f, at(scene, 2, 0.4), 6)) * (1 - done)} />
          <Lbl p={[490, E1.cy + 40]} text="60" color={C.green} size={72 + 14 * (1 - done)} o={done} />
        </Fig2>
      </Stage>
      <Dollars />
      <Tag x={X} y={150} start={at(scene, 0, 0.25)} color={VIO} size={44}>ratio + total → blocks</Tag>
      <Tag x={X} y={235} start={at(scene, 0, 0.7)} color={C.muted} size={40}>3 amounts → 3 bars</Tag>
      <Eq x={X} y={330} start={at(scene, 1, 0.55)} tex={`${tV('1')} + 2 + ${tA('5')} = 8\\ \\text{blocks}`} size={64} />
      <Eq x={X} y={430} start={at(scene, 2, 0.45)} tex={`${tG('120')} \\div 8 = ${tK('15')}`} size={64} />
      <Eq x={X} y={530} start={at(scene, 3, 0.45)} tex={`${tA('5')} - ${tV('1')} = 4\\ \\text{blocks}`} size={64} />
      <Eq x={X} y={630} start={at(scene, 4, 0.1)} out={rev} tex={`4 \\times ${tK('15')}`} size={80} />
      <Eq x={X} y={630} start={rev} tex={`4 \\times ${tK('15')} = 60`} size={80} color={C.green} />
      <Tag x={420} y={E1.by + 8} start={at(scene, 5, 0.1)} color={C.muted} size={36}>not needed</Tag>
      <Chime at={at(scene, 4, 0.95)} />
      {done > 0 && <Confetti x={1300} y={700} start={rev} seed={5} />}
    </>
  );
};

// =====================================================================================
// Example 2: candies (Figure 3)
// =====================================================================================
const E2 = { x: 160, bw: 70, h: 80, ty: 300, by: 460 };

/** Two adjacent bars (violet na blocks + amber nb blocks) of block width bw, with optional half-cuts. */
const Split: React.FC<{ f: number; y: number; bw: number; na: number; nb: number; start: number | null; mids?: { start: number; solid: number }; o?: number; gap?: number }> = ({ f, y, bw, na, nb, start, mids, o = 1, gap = 5 }) => {
  const x0 = E2.x;
  const xb = x0 + na * bw;
  const mk = (xs: number, n: number, off: number): Div[] => [
    ...Array.from({ length: n - 1 }, (_, i) => ({ x: xs + (i + 1) * bw, p: start === null ? 0 : F(f, start + (off + i) * gap, 10) })),
    ...(mids ? Array.from({ length: n }, (_, i) => ({ x: xs + i * bw + bw / 2, p: F(f, mids.start + (off + i) * 3, 12), dash: f < mids.solid })) : []),
  ];
  return (
    <g opacity={o}>
      <Bar x={x0} y={y} w={na * bw} h={E2.h} color={V} fill={VF} divs={mk(x0, na, 0)} />
      <Bar x={xb} y={y} w={nb * bw} h={E2.h} color={AM} fill={AF} divs={mk(xb, nb, na)} />
    </g>
  );
};

const CH2 = ['40', '60', '100', '120', '150'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));
const CHY = 660;

const Total: React.FC = () => (
  <>
    <Brace x1={890} y1={E2.ty} y2={E2.by + E2.h} dir="right" color={GR} />
  </>
);
const TotalLbl: React.FC = () => <div style={{ position: 'absolute', left: 940, top: 375, fontSize: 44, fontWeight: 900, color: GRN }}>total</div>;

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Split f={f} y={E2.ty} bw={70} na={7} nb={3} start={at(scene, 0, 0.7)} gap={4} />
        <Split f={f} y={E2.by} bw={140} na={3} nb={2} start={at(scene, 1, 0.55)} o={F(f, at(scene, 1, 0.2))} gap={6} />
        <Lbl p={[146, E2.ty + 40]} text="7 : 3" color={C.ink} size={44} anchor="end" />
        <Lbl p={[146, E2.by + 40]} text="3 : 2" color={C.ink} size={44} anchor="end" o={F(f, at(scene, 1, 0.2))} />
        <Total />
      </Stage>
      <TotalLbl />
      <QCard>
        <div>
          Ali and Bea share some candies in the ratio {T(`${tV('7')} : ${tA('3')}`)}.
        </div>
        <Rev start={at(scene, 1, 0.3)}>
          If they had shared them {T('3 : 2')} instead, Bea would have gotten <b>12</b> more candies.
        </Rev>
        <Rev start={at(scene, 2, 0.05)}>How many candies?</Rev>
      </QCard>
      <Chips x={160} y={CHY} gap={16} items={chips2((i) => at(scene, 2, 0.25 + i * 0.1))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Split f={0} y={E2.ty} bw={70} na={7} nb={3} start={-100} />
      <Split f={0} y={E2.by} bw={140} na={3} nb={2} start={-100} />
      <Lbl p={[146, E2.ty + 40]} text="7 : 3" color={C.ink} size={44} anchor="end" />
      <Lbl p={[146, E2.by + 40]} text="3 : 2" color={C.ink} size={44} anchor="end" />
      <Total />
    </Stage>
    <TotalLbl />
    <Say x={1080} y={110} start={0} size={60} weight={900} w={780}>How many candies?</Say>
    <Chips x={160} y={CHY} gap={16} items={chips2(() => 0)} />
    <Countdown scene={scene} seconds={5} x={1460} y={520} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const midStart = at(scene, 2, 0.35);
  const solid = at(scene, 2, 0.8);
  const same = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.9));
  const cnt = F(f, at(scene, 1, 0.2));
  const cnt2 = cnt * (1 - F(f, midStart, 8));
  const six = f >= midStart + 14;
  const flash = pulse(f, at(scene, 3, 0.2), at(scene, 3, 0.75));
  const beaG = F(f, at(scene, 4, 0.2));
  const extraO = F(f, at(scene, 4, 0.3));
  const rev = at(scene, 5, 0.85);
  const done = F(f, rev, 8);
  const tag12 = F(f, at(scene, 5, 0.25), 8);
  const tags12 = Array.from({ length: 10 }, (_, i) => F(f, at(scene, 5, 0.45) + i * 3, 8));
  const l7 = at(scene, 6, 0.0);
  const X = 1100;
  const rp = pop(f, rev, 30);
  return (
    <>
      <Stage>
        <Split f={f} y={E2.ty} bw={70} na={7} nb={3} start={-100} />
        <Split f={f} y={E2.by} bw={140} na={3} nb={2} start={-100} mids={{ start: midStart, solid }} />
        <Lbl p={[146, E2.ty + 40]} text="7 : 3" color={C.ink} size={44} anchor="end" />
        <Lbl p={[146, E2.by + 40]} text={six ? '6 : 4' : '3 : 2'} color={C.ink} size={44} anchor="end" />
        <Total />
        <Hl x={E2.x} y={E2.ty} w={700} h={E2.h} color={GR} fo={0.12} o={same} sw={8} />
        <Hl x={E2.x} y={E2.by} w={700} h={E2.h} color={GR} fo={0.12} o={same} sw={8} />
        <Hl x={E2.x} y={E2.ty} w={700} h={E2.h} color={BL} fo={0.2} o={flash} />
        <Hl x={E2.x} y={E2.by} w={700} h={E2.h} color={BL} fo={0.2} o={flash} />
        <Hl x={650} y={E2.ty} w={210} h={E2.h} color={AM} fo={0.3} o={beaG} />
        <Hl x={580} y={E2.by} w={280} h={E2.h} color={AM} fo={0.25} o={beaG} />
        <Hl x={580} y={E2.by} w={70} h={E2.h} color={AM} fo={0.5} sw={6} o={extraO} />
        <BlkTags x0={580} y={E2.by} bw={70} n={1} text="12" ps={[tag12]} size={32} />
        <BlkTags x0={E2.x} y={E2.ty} bw={70} n={10} text="12" ps={tags12} size={32} />
        <Lbl p={[510, 272]} text="10 blocks" color={C.ink} size={44} o={cnt} />
        <Lbl p={[510, 586]} text="5 blocks" color={C.ink} size={44} o={cnt2} />
      </Stage>
      <TotalLbl />
      <Tag x={900} y={190} start={at(scene, 0, 0.15)} out={at(scene, 2, 0.0)} color={GRN} size={44}>same total!</Tag>
      <Eq x={X} y={290} start={at(scene, 2, 0.9)} out={l7} tex={`${tV('3')} : ${tA('2')} = ${tV('6')} : ${tA('4')}`} size={68} />
      <Eq x={X} y={390} start={at(scene, 4, 0.6)} out={l7} tex={`${tA('4')} - ${tA('3')} = 1\\ \\text{block}`} size={64} />
      {rp > 0 && (
        <div style={{ position: 'absolute', left: X - 20, top: 500, width: 720, textAlign: 'center', transform: `scale(${0.6 + 0.4 * rp})`, opacity: Math.min(1, rp * 1.5) * (1 - F(f, l7, 10)), background: C.card, borderRadius: 36, padding: '16px 0', boxShadow: `0 0 0 8px ${C.green}, 0 20px 60px rgba(33,196,93,0.3)` }}>
          <Tex tex={`10 \\times ${tK('12')} = 120`} size={80} />
        </div>
      )}
      <Eq x={X} y={170} start={at(scene, 6, 0.1)} tex={`\\dfrac{3}{10}\\cdot 120 = 36`} size={64} />
      <Eq x={X} y={360} start={at(scene, 6, 0.45)} tex={`\\dfrac{4}{10}\\cdot 120 = 48`} size={64} />
      <Eq x={X} y={550} start={at(scene, 6, 0.8)} tex={`48 - 36 = 12\\ \\checkmark`} size={64} color={C.green} />
      <Chips
        x={160}
        y={CHY}
        gap={16}
        items={chips2(() => -20, [{ dim: at(scene, 7, 0.1) }, { dim: at(scene, 8, 0.1) }, { dim: at(scene, 9, 0.35) }, { right: rev }, { dim: at(scene, 9, 0.6) }])}
        tags={{
          0: { text: '3 blocks of 4', start: at(scene, 7, 0.4) },
          1: { text: '5 × 12 (no doubling)', start: at(scene, 8, 0.4) },
          2: { text: '+10', start: at(scene, 9, 0.4), row: 2 },
          4: { text: '+15', start: at(scene, 9, 0.7), row: 2 },
        }}
      />
      <Chime at={at(scene, 5, 0.95)} />
      {done > 0 && <Confetti x={1330} y={560} start={rev} seed={9} />}
    </>
  );
};

void [GF, Brace];
