import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { AMB, Bar, Bracket, CHIME, Card, ChoiceRow, Chip, GRN, Lbl, Mk, PUR, QCard, TICK, TexAt, Tiles, win, type TileSpec } from './base';

const L = at;
const D = ['2', '0', '2', '6'];
/** 2 0 2 6 A B (letters when `letters`, else values for A, B). */
const six = (o: { ab?: [string, string]; colors?: (string | undefined)[]; start?: (i: number) => number }): TileSpec[] =>
  [...D, ...(o.ab ?? ['A', 'B'])].map((t, i) => ({ t, color: o.colors?.[i] ?? (i >= 4 ? AMB : undefined), start: o.start?.(i) ?? 0 }));

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cloth = ease(f, L(scene, 0, 0.55), 14);
  return (
    <>
      <Tiles x={535} y={300} size={130} tiles={[...D.map((t) => ({ t, start: -10 })), { t: '', start: 0, end: 1 }, { t: '', start: 0, end: 1 }]} />
      <div style={{ position: 'absolute', left: 535 + 4 * 144 - 8, top: 292, width: 290, height: 146, borderRadius: 30, background: PUR, opacity: cloth, transform: `translateY(${(1 - cloth) * -60}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 90, fontWeight: 900 }}>? ?</div>
      <Chip x={770} y={560} color={PUR} start={L(scene, 0, 0.75)}>multiple of 99</Chip>
    </>
  );
};

// ============================================================ question + try1
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, L(scene, 1, 0.6), 14);
  return (
    <>
      <Tiles x={565} y={110} size={120} tiles={six({ start: (i) => (i < 4 ? 0 : L(scene, 1, 0.55)) })} />
      {lift < 1 && <div style={{ position: 'absolute', left: 565 + 4 * 134 - 8, top: 102, width: 270, height: 136, borderRadius: 30, background: PUR, opacity: 1 - lift, transform: `translateY(${-lift * 50}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 80, fontWeight: 900 }}>? ?</div>}
      <QCard x={260} y={330} w={1400} marks={{ mult: L(scene, 2, 0.2), sum: L(scene, 2, 0.7) }} />
      <ChoiceRow x={340} y={620} show={L(scene, 3, 0)} light={(i) => L(scene, 3, 0.1 + 0.17 * i)} />
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1200} size={48} />
    <ChoiceRow x={100} y={560} size={44} />
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const strip = ease(f, L(scene, 0, 0.25), 12) * (1 - ease(f, l1 - 6, 8));
  const segs = [0, 1, 2, 3];
  return (
    <>
      <Tiles x={565} y={110} size={120} tiles={six({})} />
      <div style={{ position: 'absolute', left: 300, top: 330, display: 'flex', gap: 14, opacity: strip }}>
        {Array.from({ length: 10 }, (_, d) => (
          <div key={d} style={{ width: 120, height: 120, borderRadius: 20, background: C.violetSoft, border: `5px solid ${AMB}`, boxSizing: 'border-box', fontSize: 70, fontWeight: 900, color: AMB, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
        ))}
      </div>
      <Lbl x={970} y={480} w={1000} start={L(scene, 0, 0.5)} end={l1 - 6} color={AMB} size={56} align="center">A and B: one digit each, 0 to 9</Lbl>
      {segs.map((i) => {
        const o = win(f, L(scene, 1, 0.1 + 0.12 * i));
        return o > 0 ? <div key={i} style={{ position: 'absolute', left: 300 + i * 330, top: 520, width: 310, height: 130, borderRadius: 24, background: 'rgba(33,196,93,0.14)', border: `5px solid ${GRN}`, boxSizing: 'border-box', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: GRN }}>99</div> : null;
      })}
      <Chip x={770} y={690} color={GRN} solid start={L(scene, 1, 0.65)}>nothing left over</Chip>
    </>
  );
};

// ============================================================ sol1-split
export const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const tiles: TileSpec[] = six({});
  const sq = ease(f, l(2, 0.1), 20);
  return (
    <>
      <Tiles x={565} y={125} size={120} tiles={tiles} />
      <Bracket x={565} y={125} i={0} j={1} color={PUR} start={l(0, 0.35)} label="20" />
      <Bracket x={565} y={125} i={2} j={3} color={GRN} start={l(0, 0.6)} label="26" />
      <Bracket x={565} y={125} i={4} j={5} color={AMB} start={l(0, 0.85)} label="AB" />
      <Lbl x={960} y={350} w={400} size={48} color={GRN} start={l(3, 0.1)} end={l(4, 0)} align="center">hundreds</Lbl>
      <Lbl x={692} y={350} w={400} size={48} color={PUR} start={l(4, 0.1)} end={l(5, 0)} align="center">ten thousands</Lbl>
      <TexAt x={120} y={430} w={800} align="left" size={64} start={l(1, 0.3)} tex={'100 = 99 + 1'} />
      <TexAt x={120} y={535} w={1100} align="left" size={60} start={l(3, 0.3)} tex={'26 \\times 100 \\to 26 \\text{ left}'} />
      <TexAt x={120} y={640} w={1200} align="left" size={60} start={l(4, 0.4)} tex={'10{,}000 = 101 \\times 99 + 1'} />
      <TexAt x={120} y={745} w={1200} align="left" size={60} start={l(5, 0.3)} tex={'20 \\times 10{,}000 \\to 20 \\text{ left}'} />
      {sq > 0 && (
        <>
          <div style={{ position: 'absolute', left: 1480, top: 380, width: 300, height: 300, opacity: sq, display: 'grid', gridTemplateColumns: 'repeat(10, 30px)', gridTemplateRows: 'repeat(10, 30px)' }}>
            {Array.from({ length: 100 }, (_, i) => <div key={i} style={{ boxSizing: 'border-box', border: '1.5px solid #fff', background: i === 99 ? AMB : GRN }} />)}
          </div>
          <Lbl x={1540} y={700} w={500} size={48} color={GRN} start={l(2, 0.5)} align="center">99</Lbl>
          <Lbl x={1700} y={700} w={500} size={48} color={AMB} start={l(2, 0.6)} align="center">+ 1</Lbl>
        </>
      )}
    </>
  );
};

// ============================================================ sol1-add
export const SolAdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const ticks = [
    { v: 0, label: '0', start: l(1, 0.4), cross: l(3, 0.5) },
    { v: 99, label: '99', start: l(1, 0.5), color: GRN },
    { v: 198, label: '198', start: l(1, 0.6), cross: l(3, 0.7) },
    { v: 46, label: '46', start: l(3, 0.1), color: PUR },
    { v: 145, label: '145', start: l(2, 0.45), color: AMB },
  ];
  return (
    <>
      <TexAt x={960} y={110} w={1500} size={64} start={l(0, 0.3)} tex={'20 + 26 + AB = 46 + AB'} />
      <Chip x={620} y={235} color={PUR} start={l(1, 0.1)}>= a multiple of 99</Chip>
      <TexAt x={1550} y={225} w={600} size={60} start={l(2, 0.5)} end={l(4, 0)} tex={'46 + 99 = 145'} />
      <Bar y={520} start={l(1, 0.35)} ticks={ticks} band={{ from: 46, to: 145, start: l(2, 0.5) }} />
      <TexAt x={520} y={320} w={700} size={64} start={l(4, 0.2)} tex={'99 - 46 = 53'} />
      <TexAt x={1560} y={395} w={600} size={64} start={l(5, 0.25)} end={l(6, 0.1)} tex={'5 + 3 = ?'} />
      <Tiles x={960} y={335} size={90} tiles={[{ t: '5', color: f >= l(6, 0.1) ? GRN : AMB, start: l(5, 0.1) }, { t: '3', color: f >= l(6, 0.1) ? GRN : AMB, start: l(5, 0.1) }]} />
      <TexAt x={1560} y={395} w={600} size={64} start={l(6, 0.1)} tex={'5 + 3 = 8'} />
      <Answer x={1550} y={760} value="8" start={l(6, 0.8)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const g1 = l(3, 0);
  const signs = ['+', '−', '+', '−', '+', '−'];
  const sg = Array.from({ length: 6 }, (_, i) => ({ t: signs[i], start: l(3, 0.2 + 0.1 * i) }));
  return (
    <>
      <Tiles x={565} y={190} size={120} tiles={six({})} />
      {sg.map((s, i) => <Lbl key={i} x={625 + i * 134} y={112} w={120} size={64} align="center" color={i % 2 ? C.red : GRN} start={s.start}>{s.t}</Lbl>)}
      <TexAt x={560} y={340} w={900} size={64} start={l(0, 0.4)} end={g1} tex={'99 = 9 \\times 11'} />
      <TexAt x={560} y={435} w={900} size={64} start={l(1, 0.3)} end={g1} tex={'2 + 0 + 2 + 6 = 10'} />
      <TexAt x={560} y={530} w={900} size={64} start={l(1, 0.7)} end={g1} tex={'10 + A + B'} />
      <Chip x={1000} y={532} color={PUR} start={l(1, 0.8)} end={g1}>multiple of 9</Chip>
      <TexAt x={560} y={625} w={900} size={64} start={l(2, 0.3)} end={g1} tex={'18 \\text{ or } 27'} />
      <TexAt x={560} y={720} w={900} size={64} start={l(2, 0.7)} end={g1} tex={'A + B = 8 \\text{ or } 17'} />
      <TexAt x={640} y={340} w={1100} size={64} start={l(3, 0.5)} tex={'2 - 0 + 2 - 6 + A - B'} />
      <TexAt x={640} y={445} w={1200} size={64} start={l(4, 0.1)} tex={'A - B - 2'} end={l(4, 0.7)} />
      <TexAt x={640} y={445} w={1200} size={64} start={l(4, 0.7)} tex={'A - B - 2 = 0 \\text{ or } {-11}'} />
      <TexAt x={640} y={550} w={1200} size={52} color={C.muted} start={l(4, 0.45)} end={l(5, 0)} tex={'\\text{from } 0-9-2=-11 \\text{ to } 9-0-2=7'} />
      <TexAt x={400} y={550} w={600} size={64} start={l(5, 0.1)} tex={'A = B + 2'} />
      <TexAt x={1250} y={550} w={800} size={56} color={C.muted} start={l(5, 0.45)} tex={'A=0,\\ B=9:\\ \\text{sum } 9'} />
      <Mk x={1620} y={545} ok={false} start={l(5, 0.8)} size={64} />
      <TexAt x={400} y={660} w={600} size={64} start={l(6, 0.1)} tex={'17'} color={C.red} />
      <Mk x={470} y={650} ok={false} start={l(6, 0.2)} size={64} />
      <TexAt x={1000} y={660} w={900} size={64} start={l(6, 0.55)} tex={'5 + 3 = 8'} />
      <Chip x={380} y={760} color={GRN} solid start={l(7, 0.3)} size={44}>asked for a digit sum? start with the nine test</Chip>
    </>
  );
};

// ============================================================ traps
const Row: React.FC<{ tex: string; start: number; color?: string }> = ({ tex, start, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  return o > 0 ? <div style={{ opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', marginTop: 8 }}><TexInline tex={tex} color={color} /></div> : null;
};
import { Tex } from '../../lib/Tex';
const TexInline: React.FC<{ tex: string; color?: string }> = ({ tex, color }) => <Tex tex={tex} size={56} color={color ?? C.ink} />;

export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const head = (c: string, v: string, col: string) => <div style={{ fontSize: 56, fontWeight: 900, color: col }}>{c}: {v}</div>;
  return (
    <>
      <Card x={80} y={125} w={900} start={l(0, 0)} border={C.red}>
        {head('E', '17', C.red)}
        <Row tex={'A, B = 8, 9 \\text{ in some order}'} start={l(0, 0.5)} />
        <Row tex={'20 + 26 + 89 = 135'} start={l(1, 0.15)} />
        <Row tex={'20 + 26 + 98 = 144'} start={l(1, 0.5)} />
      </Card>
      <Mk x={880} y={135} ok={false} start={l(1, 0.85)} size={64} />
      <Card x={1010} y={125} w={830} start={l(2, 0)} border={C.red}>
        {head('C', '10', C.red)}
        <Row tex={'99 - 26 = 73'} start={l(2, 0.5)} />
        <Row tex={'7 + 3 = 10'} start={l(2, 0.75)} />
      </Card>
      <Card x={80} y={530} w={900} start={l(3, 0)} border={C.red}>
        {head('A', '4', C.red)}
        <Row tex={'10 + 4 = 14'} start={l(3, 0.25)} />
        <Row tex={'14 \\text{ is not a multiple of } 9'} start={l(4, 0.1)} />
      </Card>
      <Card x={1010} y={530} w={830} start={l(3, 0.45)} border={C.red}>
        {head('D', '12', C.red)}
        <Row tex={'10 + 12 = 22'} start={l(3, 0.7)} />
        <Row tex={'22 \\text{ is not a multiple of } 9'} start={l(4, 0.4)} />
      </Card>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Tiles x={645} y={110} size={120} tiles={['7', '1', '8', 'A', 'B'].map((t, i) => ({ t, color: i > 2 ? AMB : undefined, start: L(scene, 0, 0.3 + 0.1 * i) }))} />
    <QCard x={260} y={360} w={1400} five marks={{ mult: L(scene, 1, 0.3), sum: L(scene, 1, 0.75) }} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1200} size={48} five />
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const ticks = [
    { v: 0, label: '0', start: l(2, 0.2), cross: l(2, 0.7) },
    { v: 25, label: '25', start: l(2, 0.2), color: PUR },
    { v: 99, label: '99', start: l(2, 0.5), color: GRN },
    { v: 124, label: '124', start: l(2, 0.3), color: AMB },
    { v: 198, label: '198', start: l(2, 0.2), cross: l(2, 0.8) },
  ];
  return (
    <>
      <Tiles x={645} y={110} size={120} tiles={['7', '1', '8', 'A', 'B'].map((t, i) => ({ t, color: i > 2 ? AMB : undefined }))} />
      <Bracket x={645} y={110} i={0} j={0} color={PUR} start={l(0, 0.5)} label="7" />
      <Bracket x={645} y={110} i={1} j={2} color={GRN} start={l(0, 0.65)} label="18" />
      <Bracket x={645} y={110} i={3} j={4} color={AMB} start={l(0, 0.8)} label="AB" />
      <TexAt x={480} y={420} w={800} size={64} start={l(1, 0.35)} end={l(3, 0)} tex={'7 + 18 = 25'} />
      <TexAt x={1050} y={420} w={500} size={64} start={l(1, 0.6)} end={l(3, 0)} tex={'25 + AB'} />
      <Chip x={1300} y={425} color={PUR} start={l(1, 0.8)} end={l(3, 0)}>multiple of 99</Chip>
      <Bar y={600} start={l(2, 0.1)} ticks={ticks} band={{ from: 25, to: 124, start: l(2, 0.3) }} />
      <TexAt x={560} y={420} w={800} size={64} start={l(3, 0.15)} tex={'99 - 25 = 74'} />
      <TexAt x={1250} y={420} w={600} size={64} start={l(3, 0.6)} end={l(4, 0)} tex={'7 + 4 = ?'} />
      <TexAt x={1250} y={420} w={600} size={64} start={l(4, 0.1)} tex={'7 + 4 = 11'} />
      <Answer x={1600} y={300} value="11" start={l(4, 0.75)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const d = ['2', '0', '2', '6', '5', '3'];
  const cols = [PUR, PUR, GRN, GRN, AMB, AMB];
  return (
    <>
      <Tiles x={565} y={110} size={120} tiles={d.map((t, i) => ({ t, color: cols[i], start: 0 }))} />
      <Bracket x={565} y={110} i={4} j={5} color={AMB} start={l(0, 0.35)} label="53" />
      <Bracket x={565} y={110} i={2} j={3} color={GRN} start={l(0, 0.55)} label="26" />
      <Bracket x={565} y={110} i={0} j={1} color={PUR} start={l(0, 0.75)} label="20" />
      <TexAt x={960} y={470} w={1300} size={64} start={l(1, 0.15)} tex={'20 + 26 + 53 = 99'} />
      <Chip x={430} y={590} color={GRN} solid start={l(1, 0.5)}>blocks add to a multiple of 99</Chip>
      <Chip x={430} y={700} color={PUR} solid start={l(1, 0.75)}>so the number is one too</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};
