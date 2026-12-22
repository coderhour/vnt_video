import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { BlockRow, CardRow, CutLine, mk, Chime, ChoicePills, Chip, CutTable, L, Lbl, Mk, NEVER, PUR, RED, TexRow, CUT, win, type Blk } from './parts';

const n = (t: string, w: number): Blk => ({ t, w, k: 'n' });
const p = (t: string, w: number): Blk => ({ t, w, k: 'p' });
const q = (t: string, w: number): Blk => ({ t, w, k: 'q' });

// ============================================================ sol1-four
export const Four: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={100} y={140} tex={'4\\text{ cards: } 4! = 24\\text{ orders}'} size={62} start={L(scene, 0, 0.25)} />
    <BlockRow x={100} y={280} blocks={[n('1', 90), q('? ? ?', 230)]} start={L(scene, 1, 0.35)} />
    <TexRow x={700} y={288} tex={'1\\times3! = 1\\times6 = 6'} size={54} start={L(scene, 1, 0.75)} />
    <BlockRow x={100} y={420} blocks={[p('2 1 cut-free', 330), q('? ?', 170)]} start={L(scene, 2, 0.25)} />
    <TexRow x={700} y={428} tex={'1\\times2! = 1\\times2 = 2'} size={54} start={L(scene, 2, 0.75)} />
    <BlockRow x={100} y={560} blocks={[p('3 cut-free', 300), n('4', 90)]} start={L(scene, 3, 0.25)} />
    <TexRow x={700} y={568} tex={'3\\times1! = 3\\times1 = 3'} size={54} start={L(scene, 3, 0.75)} />
    <TexRow x={100} y={720} tex={'6+2+3=11'} size={60} start={L(scene, 4, 0.1)} />
    <TexRow x={700} y={720} tex={'24-11=13'} size={60} start={L(scene, 4, 0.5)} color={PUR} />
    <CutTable start={-999} vals={[-999, -999, -999, L(scene, 4, 0.85), NEVER]} />
  </>
);

// ============================================================ sol1-five
const FIVE: { b: Blk[]; tex: string; row: number }[] = [
  { b: [p('1 card', 190), q('? ? ? ?', 270)], tex: '1\\times4! = 1\\times24', row: 0 },
  { b: [p('2 cards', 210), q('? ? ?', 230)], tex: '1\\times3! = 1\\times6', row: 1 },
  { b: [p('3 cards', 210), q('? ?', 170)], tex: '3\\times2! = 3\\times2', row: 2 },
  { b: [p('4 cards', 230), q('?', 90)], tex: '13\\times1! = 13\\times1', row: 3 },
];
export const Five: SceneComponent = ({ scene }) => {
  const dt = [0.12, 0.35, 0.6, 0.85];
  return (
    <>
      {FIVE.map((r, i) => (
        <div key={i}>
          <BlockRow x={100} y={180 + i * 110} blocks={r.b} start={L(scene, 0, 0.45 + i * 0.15)} />
          <TexRow x={640} y={186 + i * 110} tex={r.tex} size={54} start={L(scene, 1, dt[i])} />
        </div>
      ))}
      <TexRow x={100} y={660} tex={'24+6+6+13=49'} size={60} start={L(scene, 2, 0.3)} />
      <TexRow x={100} y={745} tex={'120-49=71'} size={60} start={L(scene, 2, 0.65)} color={PUR} />
      <CutTable start={-999} vals={[-999, -999, -999, -999, L(scene, 2, 0.9)]} hl={FIVE.map((r, i) => ({ row: r.row, t: L(scene, 1, dt[i]), end: i < 3 ? L(scene, 1, dt[i + 1]) : L(scene, 2, 0) }))} />
    </>
  );
};

// ============================================================ sol1-answer
const RY = [125, 215, 305, 395, 485];
export const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = [L(scene, 0, 0.35), L(scene, 1, 0.3), L(scene, 2, 0.35), L(scene, 3, 0.1), L(scene, 3, 0.55)];
  const tP = [L(scene, 0, 0.75), L(scene, 1, 0.75), L(scene, 2, 0.8), L(scene, 3, 0.3), L(scene, 3, 0.75)];
  const tabRow = [4, 3, 2, 3, 4];
  const arc = ease(f, L(scene, 3, 0.85), 18);
  const win5 = L(scene, 5, 0);
  return (
    <>
      <BlockRow x={100} y={RY[0]} blocks={[n('1', 90), p('2–6 cut-free', 340)]} start={tA[0]} h={80} />
      <TexRow x={850} y={RY[0] + 2} tex={'1\\times71=71'} size={50} start={tP[0]} />
      <BlockRow x={100} y={RY[1]} blocks={[n('2 1', 150), p('3–6 cut-free', 340)]} start={tA[1]} h={80} />
      <TexRow x={850} y={RY[1] + 2} tex={'1\\times13=13'} size={50} start={tP[1]} />
      <BlockRow x={100} y={RY[2]} blocks={[p('1–3 cut-free', 340), p('4–6 cut-free', 340)]} start={tA[2]} h={80} />
      <TexRow x={850} y={RY[2] + 2} tex={'3\\times3=9'} size={50} start={tP[2]} />
      <BlockRow x={100} y={RY[3]} blocks={[p('1–4 cut-free', 340), n('6 5', 130)]} start={tA[3]} h={80} />
      <TexRow x={850} y={RY[3] + 2} tex={'13\\times1=13'} size={50} start={tP[3]} />
      <BlockRow x={100} y={RY[4]} blocks={[p('1–5 cut-free', 340), n('6', 90)]} start={tA[4]} h={80} />
      <TexRow x={850} y={RY[4] + 2} tex={'71\\times1=71'} size={50} start={tP[4]} />
      {arc > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: arc }} width={1920} height={1080}>
          <path d={`M 1165 ${RY[0] + 40} C 1290 ${RY[0] + 40}, 1290 ${RY[4] + 40}, 1165 ${RY[4] + 40}`} fill="none" stroke={C.amber} strokeWidth={7} strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - arc)} />
          <path d={`M 1165 ${RY[1] + 40} C 1240 ${RY[1] + 40}, 1240 ${RY[3] + 40}, 1165 ${RY[3] + 40}`} fill="none" stroke={C.amber} strokeWidth={7} strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - arc)} />
        </svg>
      )}
      <Chip x={900} y={578} start={L(scene, 3, 0.88)} color={C.amber} size={48}>mirror</Chip>
      <TexRow x={100} y={655} tex={'71+13+9+13+71=?'} size={62} start={L(scene, 4, 0.2)} end={win5} />
      <TexRow x={100} y={655} tex={'71+13+9+13+71=177'} size={62} start={L(scene, 5, 0.08)} color={C.green} glow={L(scene, 5, 0.08)} />
      <ChoicePills x={100} y={760} start={() => -999} always green={2} greenT={L(scene, 5, 0.12)} size={44} gap={16} />
      <Confetti x={640} y={690} start={L(scene, 5, 0.1)} seed={7} />
      <Chime start={L(scene, 5, 0.9)} />
      <CutTable start={-999} vals={[-999, -999, -999, -999, -999]} hl={tabRow.map((r, i) => ({ row: r, t: tA[i], end: i < 4 ? tA[i + 1] : L(scene, 4, 0) }))} />
    </>
  );
};

// ============================================================ sol2-cross
const CR: { b: Blk[]; tex: string }[] = [
  { b: [q('?', 90), q('? ? ?', 230)], tex: '1!\\times3! = 6' },
  { b: [q('? ?', 170), q('? ?', 170)], tex: '2!\\times2! = 2\\times2 = 4' },
  { b: [q('? ? ?', 230), q('?', 90)], tex: '3!\\times1! = 6' },
];
const G4 = mk(100, 230, 90, 120);
const PAIRS = ['\\text{cuts 1, 2: } 1!\\times1!\\times2! = 2', '\\text{cuts 1, 3: } 1!\\times2!\\times1! = 2', '\\text{cuts 2, 3: } 2!\\times1!\\times1! = 2'];
export const Cross: SceneComponent = ({ scene }) => {
  const rt = [0.3, 0.55, 0.8];
  const pt = [0.25, 0.5, 0.75];
  const GY = (i: number) => 230 + i * 100;
  // mini four-card row with three cuts, drawn with blocks of single cards
  return (
    <>
      <Lbl x={100} y={130} start={L(scene, 0, 0.3)} size={56} w={1100} color={RED}>cross out the orders with a cut</Lbl>
      {CR.map((r, i) => (
        <div key={i}>
          <BlockRow x={100} y={GY(i)} blocks={r.b} start={L(scene, 1, rt[i])} end={L(scene, 3, 0)} h={76} />
          <TexRow x={600} y={GY(i) - 4} tex={r.tex} size={52} start={L(scene, 1, rt[i] + 0.05)} end={L(scene, 3, 0)} />
        </div>
      ))}
      {PAIRS.map((t, i) => <TexRow key={i} x={100} y={GY(i) - 4} tex={t} size={52} start={L(scene, 3, pt[i])} end={L(scene, 4, 0)} />)}
      <TexRow x={100} y={545} tex={'6+4+6=16'} size={60} start={L(scene, 2, 0.3)} />
      <Chip x={620} y={548} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} color={C.amber} size={46}>2-cut orders counted twice</Chip>
      <Chip x={600} y={548} start={L(scene, 3, 0.85)} color={RED} solid size={56}>− 6</Chip>
      <CardRow g={G4} vals={[1, 2, 3, 4]} start={() => L(scene, 4, 0.1)} end={L(scene, 5, 0)} />
      {[1, 2, 3].map((k) => <CutLine key={k} g={G4} k={k} start={L(scene, 4, 0.1 + 0.1 * k)} end={L(scene, 5, 0)} />)}
      <Lbl x={620} y={250} start={L(scene, 4, 0.1)} end={L(scene, 5, 0)} size={48} w={600} color={CUT} weight={900}>three cuts: after 1, 2 and 3</Lbl>
      <Chip x={100} y={400} start={L(scene, 4, 0.3)} end={L(scene, 5, 0)} color={CUT} size={52}>+3 singles</Chip>
      <Chip x={440} y={400} start={L(scene, 4, 0.6)} end={L(scene, 5, 0)} color={RED} size={52}>−3 pairs</Chip>
      <Chip x={760} y={400} start={L(scene, 4, 0.9)} end={L(scene, 5, 0)} color={PUR} size={52}>+1 all</Chip>
      <TexRow x={100} y={660} tex={'16-6+1=11'} size={60} start={L(scene, 5, 0.2)} />
      <TexRow x={680} y={660} tex={'24-11=13'} size={60} start={L(scene, 5, 0.55)} color={PUR} />
      <Mk x={1090} y={664} ok start={L(scene, 5, 0.8)} />
      <CutTable start={-999} vals={[-999, -999, -999, -999, -999]} hl={[{ row: 3, t: L(scene, 5, 0.6) }]} />
    </>
  );
};

// ============================================================ sol2-five
export const Cross5: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={100} y={140} tex={'\\text{singles: } 24+12+12+24=72'} size={52} start={L(scene, 0, 0.03)} />
    <TexRow x={100} y={230} tex={'\\text{pairs: } 6+4+6+4+4+6=30'} size={52} start={L(scene, 0, 0.12)} />
    <TexRow x={100} y={320} tex={'\\text{triples: } 2+2+2+2=8'} size={52} start={L(scene, 0, 0.21)} />
    <TexRow x={100} y={410} tex={'\\text{all four: } 1'} size={52} start={L(scene, 0, 0.3)} />
    <TexRow x={100} y={530} tex={'72-30+8-1=49'} size={60} start={L(scene, 0, 0.42)} />
    <TexRow x={100} y={630} tex={'120-49=71'} size={60} start={L(scene, 0, 0.8)} color={PUR} />
    <Mk x={560} y={636} ok start={L(scene, 0, 0.92)} />
    <Chip x={100} y={750} start={L(scene, 1, 0.3)} color={C.amber} size={52}>slower, great for checking</Chip>
    <CutTable start={-999} vals={[-999, -999, -999, -999, -999]} hl={[{ row: 4, t: L(scene, 0, 0.9), end: L(scene, 1, 0) }]} />
  </>
);

export { win };
