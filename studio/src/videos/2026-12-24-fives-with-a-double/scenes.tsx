import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, Ban, Card, ChoiceRow, Chip, Cnt, GRN, Lbl, Mk, PUR, QCard, Shape, SplitBar, TICK, CHIME, TexAt, Tiles, win, type TileSpec } from './base';

const L = at;
const X4 = 699; // 4 tiles centred
const X3 = 766; // 3 tiles centred

// ============================================================ intro: 2 2 1 5, twins glow
export const Intro: SceneComponent = ({ scene }) => {
  const g = L(scene, 0, 0.45);
  return (
    <>
      <Tiles x={639} y={300} size={150} tiles={['2', '2', '1', '5'].map((t, i) => ({ t, start: -10, color: i < 2 ? AMB : undefined, bg: i < 2 ? 'rgba(245,159,10,0.22)' : undefined }))} />
      <Chip x={638} y={560} color={AMB} start={g}>twins inside</Chip>
    </>
  );
};

// ============================================================ question + try1
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={260} y={135} w={1400} marks={{ mult: L(scene, 1, 0.55), same: L(scene, 1, 0.8) }} />
    <ChoiceRow x={300} y={450} show={L(scene, 2, 0)} light={(i) => (i < 3 ? L(scene, 2, 0.2 + 0.25 * i) : L(scene, 3, 0.15 + 0.4 * (i - 3)))} />
    <Tiles x={X4} y={620} size={120} tiles={['?', '?', '?', '?'].map((t) => ({ t, start: L(scene, 1, 0.3), color: PUR }))} />
  </>
);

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
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const zero = f < L(scene, 0, 0.55);
  const rows = [
    { on: [0, 2], label: 'twins', t: 0.3 },
    { on: [0, 1, 3], label: 'triplets', t: 0.55 },
    { on: [0, 1, 2, 3], label: 'all four', t: 0.78 },
  ];
  return (
    <>
      <Tiles x={X4} y={110} size={120} tiles={[
        { t: '', start: 0, end: l2 }, { t: '', start: 0, end: l2 }, { t: '', start: 0, end: l2 }, { t: '', start: 0, end: l2, color: PUR },
        { t: '0', pos: 3, start: 0, end: L(scene, 0, 0.55), color: GRN }, { t: '5', pos: 3, start: L(scene, 0, 0.55), end: l2, color: GRN },
      ]} />
      <Chip x={zero ? 838 : 805} y={290} color={GRN} start={L(scene, 0, 0.3)} end={l1 - 6}>{zero ? 'ends in 0' : 'or ends in 5'}</Chip>
      {rows.map((r, i) => (
        <div key={i}>
          <Lbl x={330} y={330 + i * 130} w={420} size={56} weight={900} color={AMB} align="right" start={L(scene, 1, r.t)} end={l2 - 6}>{r.label}</Lbl>
          <Shape x={800} y={322 + i * 130} on={r.on} size={92} start={L(scene, 1, r.t)} end={l2 - 6} />
        </div>
      ))}
      <Chip x={1330} y={340} color={PUR} start={L(scene, 1, 0.85)} end={l2 - 6} size={44}>not always side by side</Chip>
      <Tiles x={X4} y={130} size={120} tiles={['5', '2', '3', '5'].map((t, i) => ({ t, start: L(scene, 2, 0.15), color: i % 3 === 0 ? AMB : undefined, bg: i % 3 === 0 ? 'rgba(245,159,10,0.22)' : undefined }))} />
      <Mk x={1250} y={162} ok start={L(scene, 2, 0.35)} />
      <Tiles x={X4} y={400} size={120} tiles={['3', '7', '2', '0'].map((t) => ({ t, start: L(scene, 2, 0.6) }))} />
      <Mk x={1250} y={432} ok={false} start={L(scene, 2, 0.85)} />
    </>
  );
};

// ============================================================ opposite
const PILE: number[][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3], [0, 1, 2, 3]];
export const Opposite: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      {PILE.map((on, i) => (
        <Shape key={i} x={330 + (i % 3) * 460 + (i > 8 ? 230 : 0)} y={130 + Math.floor(i / 3) * 120} on={on} size={80} start={l(0, 0.35 + 0.05 * i)} end={l(1, 0)} />
      ))}
      <Lbl x={960} y={640} w={1200} size={56} color={C.muted} align="center" start={l(0, 0.8)} end={l(1, 0)}>too many cases</Lbl>
      <SplitBar x={400} y={140} start={l(1, 0.15)} lit={l(1, 0.5)} end={l(2, 0)} />
      <Lbl x={960} y={470} w={1400} size={52} color={GRN} align="center" start={l(1, 0.7)} end={l(2, 0)}>count these, take them away</Lbl>
      <Tiles x={X4} y={120} size={120} tiles={[0, 1, 2, 3].map(() => ({ t: '', start: l(2, 0.05), color: PUR }))} />
      <Cnt x={X4} y={120} pos={0} start={l(2, 0.3)} color={PUR}>9</Cnt>
      <Cnt x={X4} y={120} pos={1} start={l(2, 0.5)} color={PUR}>10</Cnt>
      <Cnt x={X4} y={120} pos={2} start={l(2, 0.62)} color={PUR}>10</Cnt>
      <Cnt x={X4} y={120} pos={3} start={l(2, 0.8)} color={PUR}>2</Cnt>
      <TexAt x={960} y={420} w={1500} size={80} start={l(3, 0.3)} tex={'9 \\times 10 \\times 10 \\times 2 = 1800'} />
    </>
  );
};

// ============================================================ ends-zero
export const EndsZero: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Chip x={430} y={130} color={GRN} solid start={l(0, 0.45)}>ends in 0</Chip>
      <Chip x={1010} y={130} color={PUR} solid start={l(0, 0.7)} end={l(1, 0)}>ends in 5</Chip>
      <Tiles x={X4} y={290} size={120} tiles={[{ t: '', start: l(1, 0.05) }, { t: '', start: l(1, 0.05) }, { t: '', start: l(1, 0.05) }, { t: '0', start: l(1, 0.05), color: GRN }]} />
      <Cnt x={X4} y={290} pos={0} start={l(1, 0.4)} color={PUR}>9</Cnt>
      <Cnt x={X4} y={290} pos={1} start={l(1, 0.62)} color={PUR}>8</Cnt>
      <Cnt x={X4} y={290} pos={2} start={l(1, 0.82)} color={PUR}>7</Cnt>
      <TexAt x={960} y={640} w={1400} size={80} start={l(2, 0.35)} tex={'9 \\times 8 \\times 7 = 504'} />
    </>
  );
};

// ============================================================ ends-five
export const EndsFive: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const T: TileSpec[] = [{ t: '', start: 0 }, { t: '', start: 0 }, { t: '', start: 0 }, { t: '5', start: 0, color: PUR }];
  return (
    <>
      <Chip x={800} y={110} color={PUR} solid start={0} size={44}>ends in 5</Chip>
      <Tiles x={X4} y={330} size={120} tiles={T} />
      <Ban x={X4 - 20} y={200} items={[{ t: '0', start: l(0, 0.3), end: l(1, 0) }, { t: '5', start: l(0, 0.5), end: l(1, 0) }]} />
      <Cnt x={X4} y={330} pos={0} start={l(0, 0.8)} color={PUR}>8</Cnt>
      <Ban x={X4 + 134 - 20} y={200} items={[{ t: '5', start: l(1, 0.15), end: l(2, 0) }, { t: '1st', start: l(1, 0.3), end: l(2, 0) }]} />
      <Lbl x={X4 + 134 + 215} y={205} w={400} size={48} color={GRN} start={l(1, 0.62)} end={l(2, 0)} weight={900}>0 is back!</Lbl>
      <Cnt x={X4} y={330} pos={1} start={l(1, 0.85)} color={PUR}>8</Cnt>
      <Ban x={X4 + 268 - 20} y={200} items={[{ t: '5', start: l(2, 0.3) }, { t: '1st', start: l(2, 0.45) }, { t: '2nd', start: l(2, 0.6) }]} />
      <Cnt x={X4} y={330} pos={2} start={l(2, 0.85)} color={PUR}>7</Cnt>
      <TexAt x={960} y={650} w={1400} size={80} start={l(3, 0.4)} tex={'8 \\times 8 \\times 7 = 448'} />
    </>
  );
};

// ============================================================ total
export const Total: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexAt x={960} y={150} w={1500} size={80} start={l(0, 0.3)} tex={'504 + 448 = 952'} />
      <Chip x={817} y={290} color={GRN} start={l(0, 0.65)}>no repeats</Chip>
      <TexAt x={960} y={450} w={1500} size={80} start={l(1, 0.1)} end={l(2, 0.3)} tex={'1800 - 952 = ?'} />
      <TexAt x={960} y={450} w={1500} size={80} start={l(2, 0.3)} tex={'1800 - 952 = 848'} />
      <Answer x={960} y={720} value="848" start={l(2, 0.8)} chime={CHIME} />
      <Chip x={1120} y={680} color={GRN} solid start={l(2, 0.85)}>Choice C</Chip>
    </>
  );
};

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const E = l(7, 0);
  const slot = (pos: number, t: number): TileSpec => ({ t: '', pos, start: 0, end: E, color: AMB, bg: undefined });
  void slot;
  return (
    <>
      <Tiles x={X4} y={130} size={120} tiles={[
        { t: '', pos: 0, start: 0, end: E }, { t: '', pos: 1, start: 0, end: E }, { t: '', pos: 2, start: 0, end: E }, { t: '', pos: 3, start: 0, end: E },
        { t: '', pos: 0, start: l(0, 0.45), end: E, color: AMB, bg: 'rgba(245,159,10,0.22)' }, { t: '', pos: 3, start: l(0, 0.7), end: E, color: AMB, bg: 'rgba(245,159,10,0.22)' },
        { t: '5', pos: 0, start: l(1, 0.1), end: l(2, 0), color: GRN }, { t: '5', pos: 3, start: l(1, 0.1), end: l(2, 0), color: GRN },
      ]} />
      <Lbl x={X4 + 60} y={265} w={160} size={44} color={AMB} start={l(0, 0.5)} end={E} align="center">first</Lbl>
      <Lbl x={X4 + 3 * 134 + 60} y={265} w={160} size={44} color={AMB} start={l(0, 0.75)} end={E} align="center">last</Lbl>
      {/* case A: both ends 5 */}
      <Lbl x={120} y={330} w={700} size={52} color={GRN} start={l(1, 0.2)} end={E}>both ends are 5</Lbl>
      <TexAt x={120} y={410} w={700} size={64} align="left" start={l(1, 0.5)} end={E} tex={'10 \\times 10 = 100'} />
      {/* case B: ends differ */}
      <Lbl x={900} y={330} w={900} size={52} color={PUR} start={l(2, 0.15)} end={E}>the ends differ</Lbl>
      <TexAt x={900} y={405} w={950} size={56} align="left" start={l(2, 0.3)} end={E} tex={'\\text{end }0\\!: 9 \\quad \\text{end }5\\!: 8'} />
      <TexAt x={900} y={490} w={950} size={64} align="left" start={l(2, 0.65)} end={E} tex={'9 + 8 = 17 \\text{ pairs}'} />
      <Lbl x={900} y={600} w={480} size={44} color={C.muted} start={l(3, 0.15)} end={E}>2nd copies an end</Lbl>
      <TexAt x={900} y={655} w={480} size={60} align="left" start={l(3, 0.5)} end={E} tex={'2 \\times 10 = 20'} />
      <Lbl x={1400} y={600} w={480} size={44} color={C.muted} start={l(4, 0.15)} end={E}>2nd is new</Lbl>
      <TexAt x={1400} y={655} w={450} size={60} align="left" start={l(4, 0.5)} end={E} tex={'8 \\times 3 = 24'} />
      <TexAt x={900} y={760} w={950} size={60} align="left" start={l(5, 0.2)} end={E} tex={'20 + 24 = 44'} />
      <TexAt x={120} y={560} w={700} size={60} align="left" start={l(5, 0.55)} end={E} tex={'17 \\times 44 = 748'} />
      <TexAt x={120} y={680} w={700} size={64} align="left" start={l(6, 0.2)} end={E} tex={'748 + 100 = 848'} />
      <Card x={300} y={330} w={1320} start={E + 6} border={PUR} size={56}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, justifyContent: 'center' }}>
          <span style={{ color: AMB }}>&ldquo;at least&rdquo;</span> <span style={{ color: C.muted }}>&rarr;</span> <span style={{ color: GRN }}>count the opposite</span>
        </div>
      </Card>
    </>
  );
};

// ============================================================ traps
const Row: React.FC<{ tex: string; start: number; color?: string }> = ({ tex, start, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  return o > 0 ? <div style={{ opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', marginTop: 8 }}><Tex tex={tex} size={56} color={color ?? C.ink} /></div> : null;
};

export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const head = (c: string, v: string) => <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>{c}: {v}</div>;
  return (
    <>
      <Card x={80} y={130} w={900} start={l(0, 0)} border={C.red}>
        {head('D', '952')}
        <Row tex={'504 + 448 = 952'} start={l(0, 0.35)} />
        <Row tex={'\\text{all different: the opposite}'} start={l(0, 0.65)} />
      </Card>
      <Mk x={880} y={140} ok={false} start={l(0, 0.85)} size={64} />
      <Card x={1010} y={130} w={830} start={l(1, 0)} border={C.red}>
        {head('A', '504')}
        <Row tex={'\\text{ends in } 0 \\text{ only}'} start={l(1, 0.4)} />
        <Row tex={'9 \\times 8 \\times 7 = 504'} start={l(1, 0.7)} />
      </Card>
      <Mk x={1730} y={140} ok={false} start={l(1, 0.9)} size={64} />
      <Card x={80} y={430} w={900} start={l(2, 0)} border={C.red}>
        {head('E', '1296')}
        <Row tex={'1800 - 504 = 1296'} start={l(2, 0.45)} />
        <Row tex={'\\text{only one ending taken away}'} start={l(2, 0.7)} />
      </Card>
      <Mk x={880} y={440} ok={false} start={l(2, 0.9)} size={64} />
      <Card x={1010} y={430} w={830} start={l(3, 0)} border={C.red}>
        {head('B', '792')}
        <Row tex={'1800 - 504 - 504 = 792'} start={l(3, 0.4)} />
        <Row tex={'\\text{both endings: } 504 \\text{ each}'} start={l(3, 0.7)} />
      </Card>
      <Mk x={1730} y={440} ok={false} start={l(3, 0.92)} size={64} />
      <Tiles x={200} y={737} size={96} gap={12} tiles={[{ t: '0', color: C.red, strike: l(4, 0.25), start: l(4, 0.05) }, { t: '', start: l(4, 0.05) }, { t: '', start: l(4, 0.05) }, { t: '5', color: PUR, start: l(4, 0.05) }]} />
      <Lbl x={640} y={752} w={900} size={52} weight={900} color={C.ink} start={l(4, 0.55)}>448 &lt; 504</Lbl>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={260} y={135} w={1400} three marks={{ mult: L(scene, 0, 0.5), same: L(scene, 0, 0.75) }} />
    <Tiles x={X3} y={450} size={120} tiles={[{ t: '', start: L(scene, 0, 0.3) }, { t: '', start: L(scene, 0, 0.35) }, { t: '', start: L(scene, 0, 0.4), color: PUR }]} />
    <Chip x={730} y={640} color={PUR} start={L(scene, 0, 0.55)}>last digit is even</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1200} size={48} three />
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const ev = ['2', '4', '6', '8'];
  return (
    <>
      <Tiles x={X3} y={125} size={110} gap={14} tiles={[
        { t: '', pos: 0, start: 0 }, { t: '', pos: 1, start: 0 }, { t: '', pos: 2, start: 0, color: PUR },
        { t: '0', pos: 2, start: l(1, 0.1), end: l(2, 0), color: GRN },
        ...ev.map((t, k): TileSpec => ({ t, pos: 2, start: l(2, 0.1 + 0.12 * k), end: k === 3 ? l(3, 0) : l(2, 0.1 + 0.12 * (k + 1)), color: GRN })),
      ]} />
      <Cnt x={X3} y={125} size={110} pos={0} start={l(0, 0.3)} end={l(1, 0.1)} color={PUR}>9</Cnt>
      <Cnt x={X3} y={125} size={110} pos={1} start={l(0, 0.5)} end={l(1, 0.1)} color={PUR}>10</Cnt>
      <Cnt x={X3} y={125} size={110} pos={2} start={l(0, 0.7)} end={l(1, 0.1)} color={PUR}>5</Cnt>
      <Cnt x={X3} y={125} size={110} pos={0} start={l(1, 0.2)} end={l(2, 0)} color={PUR}>9</Cnt>
      <Cnt x={X3} y={125} size={110} pos={0} start={l(2, 0.1)} end={l(3, 0)} color={PUR}>8</Cnt>
      <Cnt x={X3} y={125} size={110} pos={1} start={l(1, 0.3)} end={l(2, 0)} color={PUR}>8</Cnt>
      <Cnt x={X3} y={125} size={110} pos={1} start={l(2, 0.1)} end={l(3, 0)} color={PUR}>8</Cnt>
      <TexAt x={960} y={380} w={1500} size={64} start={l(0, 0.85)} tex={'9 \\times 10 \\times 5 = 450'} />
      <TexAt x={960} y={470} w={1500} size={64} start={l(1, 0.5)} tex={'\\text{end } 0\\!: 9 \\times 8 = 72'} />
      <TexAt x={960} y={560} w={1500} size={64} start={l(2, 0.55)} tex={'\\text{end } 2,4,6,8\\!: 4 \\times 8 \\times 8 = 256'} />
      <TexAt x={760} y={670} w={1300} size={72} start={l(3, 0.15)} end={l(4, 0.2)} tex={'450 - 72 - 256 = ?'} />
      <TexAt x={760} y={670} w={1300} size={72} start={l(4, 0.2)} tex={'450 - 72 - 256 = 122'} />
      <Answer x={1640} y={640} value="122" start={l(4, 0.75)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <SplitBar x={400} y={150} start={l(0, 0.1)} lit={l(0, 0.5)} />
      <Chip x={430} y={560} color={GRN} solid start={l(1, 0.3)}>ends in 0: 9 first digits</Chip>
      <Chip x={430} y={680} color={PUR} solid start={l(1, 0.6)}>ends in 5: only 8 (no 0, no 5)</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you next time!" />
    </>
  );
};
