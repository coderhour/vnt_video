import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { AF, AM, Bar, Brace, BL, BlkTags, ClassBars, GR, Hl, K, SLOTS, TotalBrace, V, VF, bx, cloud, type Div } from './figs';
import { Chime, Dot, Eq, GRN, Lbl, Mk, Say, Tag, TokRow, VIO, AMB, cl, pulse, win, type Tok } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const tV = (s: string) => cl('#7b61ff', s);
export const tA = (s: string) => cl('#f59f0a', s);
export const tG = (s: string) => cl('#0cc281', s);
export const tK = (s: string) => cl('#3c83f6', s);
export const tR = (s: string) => cl('#ef4343', s);
export const FORM = `${tV('a')} = \\dfrac{${tV('m')}}{${tV('m')}+${tA('n')}}\\cdot ${tG('\\text{total}')}`;
export const FORMB = `${tA('b')} = \\dfrac{${tA('n')}}{${tV('m')}+${tA('n')}}\\cdot ${tG('\\text{total}')}`;

const PX = 1010; // right panel x

/** "40 kids" label next to the green brace of Figure 1. */
export const KidsLabel: React.FC<{ o?: number; text?: React.ReactNode }> = ({ o = 1, text = '40 kids' }) => (
  <div style={{ position: 'absolute', left: 815, top: 345, fontSize: 48, fontWeight: 900, color: GRN, opacity: o, whiteSpace: 'nowrap', lineHeight: 1.1 }}>{text}</div>
);

const QMark: React.FC<{ size?: number; o?: number }> = ({ size = 84, o = 1 }) => <Lbl p={[K.x + 150, K.by - 40]} text="?" color={V} size={size} o={o} />;

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 1, 0.0);
  const pl = pulse(f, at(scene, 0, 0.7), at(scene, 0, 0.93));
  const cardO = 1 - F(f, t2, 10);
  return (
    <>
      <Stage>
        <ClassBars />
        <Hl x={K.x} y={K.by} w={300} h={K.h} color={V} fo={0.25} o={pl} />
        <Hl x={K.x} y={K.gy} w={500} h={K.h} color={AM} fo={0.25} o={pl} />
        <QMark size={84 + 14 * pl} />
        <TotalBrace />
      </Stage>
      <KidsLabel />
      {cardO > 0 && (
        <div style={{ position: 'absolute', left: 1020, top: 190, width: 820, background: C.card, borderRadius: 32, padding: '28px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: cardO }}>
          <Tex tex={`${tV('\\text{Boys}')} : ${tA('\\text{Girls}')} = ${tV('3')} : ${tA('5')}`} size={64} />
          <div style={{ fontSize: 52, fontWeight: 700, marginTop: 14 }}>
            <span style={{ color: GRN, fontWeight: 900 }}>40 kids</span> in all
          </div>
          <div style={{ fontSize: 56, fontWeight: 900, marginTop: 10 }}>How many boys?</div>
        </div>
      )}
      <Say x={1020} y={320} start={t2 + 6} size={100} weight={900} w={820}>
        <span style={{ color: VIO }}>Ratio</span> and
        <br />
        <span style={{ color: AMB }}>Proportion</span>
      </Say>
    </>
  );
};

export const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = pulse(f, at(scene, 0, 0.35), at(scene, 0, 0.8));
  const qp = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.6));
  return (
    <>
      <Stage>
        <ClassBars />
        <QMark size={84 + 30 * qp} />
        <TotalBrace />
      </Stage>
      <KidsLabel />
      <div style={{ position: 'absolute', left: PX, top: 190, ...fadeUp(f, 4), padding: '4px 30px', borderRadius: 28, background: C.card, boxShadow: `0 6px 22px rgba(30,40,80,0.08), 0 0 0 ${8 * glow}px rgba(123,97,255,${0.35 * glow})` }}>
        <Tex tex={`${tV('3')} : ${tA('5')}`} size={120} />
      </div>
      <Say x={K.x} y={590} start={at(scene, 0, 0.55)} size={46} w={820}>
        for every <b style={{ color: VIO }}>3</b> boys → <b style={{ color: AMB }}>5</b> girls
      </Say>
      <Eq x={PX} y={400} start={at(scene, 2, 0.35)} tex={`${tV('a')} : ${tA('b')} = ${tV('m')} : ${tA('n')}`} size={88} />
      <Say x={PX} y={540} start={at(scene, 2, 0.6)} size={56} weight={900}>
        <span style={{ color: VIO }}>a</span> = boys
      </Say>
      <Say x={PX} y={620} start={at(scene, 2, 0.85)} size={56} weight={900}>
        <span style={{ color: AMB }}>b</span> = girls
      </Say>
      <Tag x={480} y={318} start={at(scene, 2, 0.6)} color={V} size={40}>a</Tag>
      <Tag x={680} y={458} start={at(scene, 2, 0.85)} color={AM} size={40}>b</Tag>
    </>
  );
};

export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ga = pulse(f, at(scene, 0, 0.2), at(scene, 0, 0.4));
  const gt = pulse(f, at(scene, 0, 0.8), at(scene, 0, 1.0));
  const gb = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.4));
  const toks: Tok[] = [
    { tex: tV('a'), show: F(f, at(scene, 0, 0.22), 10), hl: ga },
    { tex: '=', show: F(f, at(scene, 0, 0.32), 10) },
    { tex: `\\dfrac{${tV('m')}}{${tV('m')}+${tA('n')}}`, show: F(f, at(scene, 0, 0.45), 10) },
    { tex: '\\cdot', show: F(f, at(scene, 0, 0.68), 10) },
    { tex: tG('\\text{total}'), show: F(f, at(scene, 0, 0.78), 10), hl: gt },
  ];
  const toks2: Tok[] = [
    { tex: tA('b'), show: F(f, at(scene, 1, 0.12), 10) },
    { tex: '=', show: F(f, at(scene, 1, 0.2), 10) },
    { tex: `\\dfrac{${tA('n')}}{${tV('m')}+${tA('n')}}`, show: F(f, at(scene, 1, 0.3), 10) },
    { tex: '\\cdot', show: F(f, at(scene, 1, 0.55), 10) },
    { tex: tG('\\text{total}'), show: F(f, at(scene, 1, 0.65), 10) },
  ];
  return (
    <>
      <Stage>
        <ClassBars />
        <Hl x={K.x} y={K.by} w={300} h={K.h} color={V} fo={0.3} o={ga} />
        <Hl x={K.x} y={K.gy} w={500} h={K.h} color={AM} fo={0.3} o={gb} />
        <QMark />
        <TotalBrace />
      </Stage>
      <KidsLabel text="total" />
      <TokRow x={PX - 70} y={230} toks={toks} size={96} />
      <TokRow x={PX - 70} y={510} toks={toks2} size={72} />
    </>
  );
};

export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <ClassBars o={1 - 0.65 * F(f, at(scene, 1, 0.05))} />
        <Bar x={200} y={640} w={200} h={90} color={V} fill={VF} o={F(f, at(scene, 1, 0.05))} />
        <Bar x={200} y={745} w={200} h={90} color={AM} fill={AF} o={F(f, at(scene, 1, 0.1))} />
        <Lbl p={[300, 685]} text="5" color={BL} size={64} o={F(f, at(scene, 1, 0.75))} />
        <Lbl p={[300, 790]} text="5" color={BL} size={64} o={F(f, at(scene, 1, 0.8))} />
        <Lbl p={[300, 595]} text="1 : 1" color={C.ink} size={56} o={F(f, at(scene, 1, 0.1))} />
      </Stage>
      <Tag x={PX - 60} y={190} start={at(scene, 0, 0.3)} color={VIO} size={42}>order: first number ↔ first thing named</Tag>
      <Tag x={PX - 60} y={290} start={at(scene, 0, 0.7)} color={GRN} size={42}>total = a + b</Tag>
      <Eq x={PX - 60} y={430} start={at(scene, 1, 0.1)} tex={`1 : 1,\\ \\text{total } 10 \\;\\Rightarrow\\; \\dfrac{1}{2}\\cdot 10 = ${tK('5')}`} size={64} />
      <Say x={PX - 60} y={600} start={at(scene, 1, 0.78)} size={52} weight={900} color={C.green}>each gets 5 ✓</Say>
    </>
  );
};

// =====================================================================================
// Proof 1: forty kids sorted into groups, then dropped into the blocks
// =====================================================================================
const COLS = [1140, 1280, 1420, 1560, 1700];
const CLOUD = cloud(40, 1090, 1760, 245, 590);
type KidDot = { violet: boolean; g: number; row: number; ci: number; cloud: [number, number]; col: [number, number]; blk: [number, number]; order: number };
const KIDS: KidDot[] = Array.from({ length: 40 }, (_, k) => {
  const violet = k < 15;
  const j = violet ? k : k - 15;
  const g = j % 5;
  const row = Math.floor(j / 5);
  return {
    violet,
    g,
    row,
    ci: k,
    cloud: CLOUD[k],
    col: [COLS[g], violet ? 230 + 40 * row : 370 + 40 * row],
    blk: [K.x + row * K.bw + SLOTS[g][0], (violet ? K.by : K.gy) + SLOTS[g][1]],
    order: violet ? row : 3 + row, // position inside its group (0…7)
  };
});

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s5 = at(scene, 4, 0.05);
  const gStart = (g: number) => (g === 0 ? s5 : s5 + 8 * 6 + 14 + (g - 1) * 10);
  const dotStart = (d: KidDot) => (d.g === 0 ? s5 + d.order * 6 : gStart(d.g));
  const cut = at(scene, 3, 0.05);
  const boysP = [0, 1].map((i) => F(f, cut + i * 6, 10));
  const girlsP = [0, 1, 2, 3].map((i) => F(f, cut + 18 + i * 6, 10));
  const tagP = Array.from({ length: 8 }, (_, i) => F(f, at(scene, 5, 0.4) + i * 3, 8));
  const rev = at(scene, 6, 0.55);
  const done = F(f, rev, 8);
  const flash = pulse(f, rev, rev + 22);
  const letters = f >= at(scene, 8, 0.15);
  const rowsOut = at(scene, 8, 0.0);
  const fBeat = at(scene, 9, 0.35);
  const rp = pop(f, fBeat, 30);
  const hl1 = pulse(f, at(scene, 2, 0.05), at(scene, 2, 0.95));
  const cardOut = f >= rev;
  return (
    <>
      <Stage>
        <ClassBars boysP={boysP} girlsP={girlsP} tags={{ text: '5', ps: tagP.map((p) => p * (1 - F(f, rowsOut + 4, 8))) }}>
          <Brace x1={K.x} y1={K.by + K.h + 6} x2={K.x + 300} dir="down" color={V} d={22} o={F(f, at(scene, 6, 0.1))} />
          <Brace x1={K.x} y1={K.gy + K.h + 6} x2={K.x + 500} dir="down" color={AM} d={22} o={F(f, at(scene, 7, 0.1))} />
        </ClassBars>
        <Hl x={K.x} y={K.by} w={300} h={K.h} color={GR} fo={0.2} o={flash} />
        {/* group outlines */}
        {COLS.map((cx, g) => {
          const o = F(f, at(scene, 1, 0.5) + g * 4, 14) * (1 - F(f, gStart(g) + 30, 14));
          const first = g === 0 ? hl1 : 0;
          return o <= 0 ? null : (
            <rect key={g} x={cx - 34} y={205} width={68} height={360} rx={24} fill={first ? GR : 'none'} fillOpacity={0.1 * first} stroke={first ? GR : C.line} strokeWidth={first ? 6 : 3} opacity={o} />
          );
        })}
        {KIDS.map((d, k) => {
          const o = F(f, at(scene, 0, 0.35) + (k % 8) * 3, 12);
          const tc = F(f, at(scene, 1, 0.25) + d.g * 4 + (k % 3) * 2, 22);
          const tb = F(f, dotStart(d), 22);
          const px = (1 - tb) * ((1 - tc) * d.cloud[0] + tc * d.col[0]) + tb * d.blk[0];
          const py = (1 - tb) * ((1 - tc) * d.cloud[1] + tc * d.col[1]) + tb * d.blk[1];
          return <Dot key={k} p={[px, py]} color={d.violet ? V : AM} r={10} o={o} />;
        })}
        {/* the hook's "?" turns into 15 */}
        <QMark o={1 - done} />
        <Lbl p={[K.x + 150, K.by - 40]} text="15" color={V} size={84 + 20 * (1 - done)} o={done} />
        <TotalBrace o={F(f, at(scene, 7, 0.55))} />
      </Stage>
      <KidsLabel o={F(f, at(scene, 7, 0.55)) * (letters ? 0 : 1)} />
      <div style={{ position: 'absolute', left: 815, top: 335, fontSize: 44, fontWeight: 900, color: GRN, opacity: letters ? F(f, at(scene, 8, 0.2)) : 0, whiteSpace: 'nowrap', lineHeight: 1.15 }}>
        m + n blocks
        <br />= total
      </div>
      {/* shrunk question card */}
      <div style={{ position: 'absolute', left: 1180, top: 108, background: C.card, borderRadius: 22, padding: '8px 26px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 16px rgba(30,40,80,0.08)', ...fadeUp(f, 4), whiteSpace: 'nowrap' }}>
        {cardOut ? <span style={{ color: VIO }}>15 boys <span style={{ color: C.green }}>✓</span></span> : <><span style={{ color: GRN }}>40</span> kids · <span style={{ color: VIO }}>3</span> : <span style={{ color: AMB }}>5</span> · boys?</>}
      </div>
      <div style={{ position: 'absolute', left: 1090, top: 585, ...fadeUp(f, at(scene, 2, 0.4)), opacity: F(f, at(scene, 2, 0.4)) * (1 - F(f, at(scene, 3, 0.0), 10)) }}>
        <Tex tex={`${tV('3')} + ${tA('5')} = 8`} size={64} />
      </div>
      <Say x={K.x} y={620} start={at(scene, 4, 0.35)} out={at(scene, 6, 0.0)} size={46} w={880}>
        1 kid per group in every block
      </Say>
      {/* labels of the braces */}
      <div style={{ position: 'absolute', left: K.x + 320, top: K.by + 25, fontSize: 44, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: F(f, at(scene, 6, 0.2)) }}>{letters ? 'm blocks' : '3 blocks'}</div>
      <div style={{ position: 'absolute', left: K.x, width: 500, top: K.gy + K.h + 36, textAlign: 'center', fontSize: 44, fontWeight: 900, color: AMB, opacity: F(f, at(scene, 7, 0.2)) }}>{letters ? 'n blocks' : '5 blocks'}</div>
      {/* rows */}
      {(() => {
        const out = rowsOut;
        return (
          <>
            <Eq x={PX + 70} y={270} start={at(scene, 5, 0.3)} out={out} tex={`${tG('40')} \\div 8 = ${tK('5')}`} size={72} />
            <Eq x={PX + 70} y={380} start={at(scene, 6, 0.1)} out={out} tex={`${tV('3')} \\times ${tK('5')} = ${tV('15')}`} size={72} />
            <Eq x={PX + 70} y={480} start={at(scene, 7, 0.1)} out={out} tex={`${tA('5')} \\times ${tK('5')} = ${tA('25')}`} size={72} />
            <Eq x={PX + 70} y={580} start={at(scene, 7, 0.55)} out={out} tex={`${tV('15')} + ${tA('25')} = ${tG('40')}`} size={72} />
            <Mk x={PX + 590} y={598} ok start={at(scene, 7, 0.85)} out={out} />
          </>
        );
      })()}
      <Eq x={PX + 130} y={300} start={at(scene, 8, 0.4)} tex={`${tK('\\text{each block}')} = \\dfrac{${tG('\\text{total}')}}{${tV('m')}+${tA('n')}}`} size={60} />
      {rp > 0 && (
        <div style={{ position: 'absolute', left: PX - 60, width: 900, top: 500, textAlign: 'center', transform: `scale(${0.5 + 0.5 * rp})`, opacity: Math.min(1, rp * 1.5), background: C.card, borderRadius: 40, padding: '24px 0', boxShadow: `0 0 0 8px ${GRN}, 0 24px 80px rgba(12,194,129,0.35)` }}>
          <Tex tex={FORM} size={80} />
        </div>
      )}
      <Confetti x={1390} y={600} start={fBeat + 6} seed={3} />
      <Chime at={at(scene, 6, 0.93)} />
      <Chime at={at(scene, 9, 0.93)} />
    </>
  );
};

// =====================================================================================
// Proof 2: the gap, and cutting blocks in half
// =====================================================================================
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut0 = at(scene, 3, 0.12);
  const solid = at(scene, 3, 0.5);
  const merge = at(scene, 5, 0.0);
  const mid = (row: 'b' | 'g', i: number, idx: number): Div => {
    const p = F(f, cut0 + idx * 4, 12) * (1 - F(f, merge + idx * 2, 12));
    return { x: bx(i) + 50, p, dash: f < solid };
  };
  const boys: Div[] = [
    ...[1, 2].map((i) => ({ x: bx(i), p: 1 })),
    ...[0, 1, 2].map((i) => mid('b', i, i)),
  ];
  const girls: Div[] = [
    ...[1, 2, 3, 4].map((i) => ({ x: bx(i), p: 1 })),
    ...[0, 1, 2, 3, 4].map((i) => mid('g', i, 3 + i)),
  ];
  const tagsO = 1 - F(f, at(scene, 3, 0.0), 8);
  const braceO = 1 - F(f, at(scene, 3, 0.3), 10);
  const gapHl = F(f, at(scene, 0, 0.3), 10) * (1 - F(f, at(scene, 3, 0.0), 10));
  const rowsOut = at(scene, 3, 0.0);
  const pl = pulse(f, at(scene, 3, 0.7), at(scene, 3, 1.0));
  const cnt = F(f, at(scene, 3, 0.55)) * (1 - F(f, merge, 10));
  const last = F(f, at(scene, 6, 0.0), 12);
  return (
    <>
      <Stage>
        <Bar x={K.x} y={K.by} w={300} h={K.h} color={V} fill={VF} divs={boys} />
        <Bar x={K.x} y={K.gy} w={500} h={K.h} color={AM} fill={AF} divs={girls} />
        <Lbl p={[146, K.by + K.h / 2]} text="Boys" color={V} size={44} anchor="end" />
        <Lbl p={[146, K.gy + K.h / 2]} text="Girls" color={AM} size={44} anchor="end" />
        <BlkTags x0={K.x} y={K.by} bw={K.bw} n={3} text="5" ps={[1, 1, 1].map((p) => p * tagsO)} />
        <BlkTags x0={K.x} y={K.gy} bw={K.bw} n={5} text="5" ps={[1, 1, 1, 1, 1].map((p) => p * tagsO)} />
        <Hl x={bx(3)} y={K.gy} w={200} h={K.h} color={AM} fo={0.35} o={gapHl} />
        <Brace x1={K.x} y1={K.by + K.h + 6} x2={K.x + 300} dir="down" color={V} d={22} o={braceO} />
        <Brace x1={K.x} y1={K.gy + K.h + 6} x2={K.x + 500} dir="down" color={AM} d={22} o={braceO} />
        <Hl x={K.x} y={K.by} w={300} h={K.h} color={C.ink} fo={0} sw={7} o={pl} />
        <Hl x={K.x} y={K.gy} w={500} h={K.h} color={C.ink} fo={0} sw={7} o={pl} />
        <Lbl p={[560, 417]} text="?" color={AM} size={52} o={F(f, at(scene, 0, 0.5)) * (1 - F(f, at(scene, 1, 0.3), 8))} />
        <Lbl p={[560, 417]} text="gap = 10" color={AM} size={44} o={F(f, at(scene, 1, 0.55)) * tagsO} />
        <Lbl p={[490, 345]} text="6" color={V} size={64} anchor="start" o={cnt} />
        <Lbl p={[690, 485]} text="10" color={AM} size={64} anchor="start" o={cnt} />
      </Stage>
      <div style={{ opacity: tagsO }}>
        <div style={{ position: 'absolute', left: K.x + 320, top: K.by + 25, fontSize: 44, fontWeight: 900, color: VIO, opacity: braceO }}>3 blocks</div>
        <div style={{ position: 'absolute', left: K.x, width: 500, top: K.gy + K.h + 36, textAlign: 'center', fontSize: 44, fontWeight: 900, color: AMB, opacity: braceO }}>5 blocks</div>
      </div>
      <Eq x={PX} y={190} start={at(scene, 1, 0.3)} out={rowsOut} tex={`${tA('5')} - ${tV('3')} = 2\\ \\text{blocks}`} size={64} />
      <Eq x={PX} y={290} start={at(scene, 1, 0.65)} out={rowsOut} tex={`2 \\times ${tK('5')} = 10\\ \\text{kids}`} size={64} />
      <Eq x={PX} y={420} start={at(scene, 2, 0.2)} out={rowsOut} tex="\text{gap} = (\text{bigger} - \text{smaller})\ \text{blocks}" size={52} />
      <Eq x={PX} y={500} start={at(scene, 2, 0.65)} out={rowsOut} tex={`\\text{gap} = (${tA('n')} - ${tV('m')})\\ \\text{blocks}`} size={52} />
      <Eq x={PX} y={290} start={at(scene, 3, 0.62)} out={at(scene, 5, 0.0)} tex={`${tV('3')} : ${tA('5')} = ${tV('6')} : ${tA('10')}`} size={72} />
      <Eq x={PX} y={430} start={at(scene, 4, 0.45)} out={at(scene, 5, 0.3)} tex={`${tV('m')} : ${tA('n')} = ${tK('k')}${tV('m')} : ${tK('k')}${tA('n')}`} size={72} />
      <Eq x={PX} y={400} start={at(scene, 5, 0.25)} out={at(scene, 6, 0.0)} tex={`15 : 25 \\xrightarrow{\\ \\div 5\\ } 3 : 5`} size={68} />
      <Say x={PX - 10} y={330} start={at(scene, 6, 0.15)} size={84} weight={900} w={830} color={C.ink}>
        <span style={{ color: VIO }}>equal blocks</span>, counted
      </Say>
      <div style={{ opacity: last }} />
    </>
  );
};
