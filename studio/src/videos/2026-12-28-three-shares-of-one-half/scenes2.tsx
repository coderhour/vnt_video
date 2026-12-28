import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Ab, AM, BarSeq, CHIME, Choices, Chip, EqSplit, GR, Lbl, ON, OK, PU, RED, TabStrip, Tally, TableH, TexAt, Tri, lineEnd, tc, win, wf, type Col } from './parts';

const eqX = 100;
const RA = 125, RB = 303, TY = 490;
const ES = 56;
const BX = 1010, BY = 500; // the small bar: 1/2 = 800 px
const ls = (s: Parameters<SceneComponent>[0]['scene'], i: number) => s.lines[i].from;
type Sc = Parameters<SceneComponent>[0]['scene'];

/** One calc row: `lhs` when its words are said, `=rhs` when the result is said. */
const Calc: React.FC<{ y?: number; x?: number; lhs: string; rhs: string; t0: number; t1: number; end?: number; color?: string }> = ({ y = RB, x = eqX, lhs, rhs, t0, t1, end, color }) => (
  <EqSplit x={x} y={y} size={ES} end={end} color={color} parts={[[lhs, t0], [`=${rhs}`, t1]]} />
);
/** Small bar of the current triple + its chip under it. */
const Panel: React.FC<{ seq: [number, number[]][]; end?: number }> = ({ seq, end }) => {
  const f = useCurrentFrame();
  const cur = seq.reduce<[number, number[]] | null>((k, q) => (f >= q[0] ? q : k), null);
  return (
    <>
      <BarSeq x={BX} y={BY} U={1600} tot={2} seq={seq} end={end} noLab={60} />
      {cur && f < (end ?? 1e9) && <Ab x={BX + 400} y={BY + 235} start={cur[0]} end={end} align="center" style={{ fontSize: 64, fontWeight: 900 }}><Tri t={cur[1]} sum /></Ab>}
    </>
  );
};

// ============================================================ a = 3
export const SolThree: SceneComponent = ({ scene }) => {
  const s = scene;
  const t7 = wf(s, 1, 'seven'), t12 = wf(s, 1, 'twelve');
  const tb = (k: number) => Math.round(t7 + ((t12 - t7) * k) / 5);
  const L4 = ls(s, 4), L5 = ls(s, 5);
  const cols: Col[] = [
    { b: '7', left: String.raw`\dfrac{1}{42}`, c: '42', tb: tb(0), tl: wf(s, 2, 'one over forty'), tc: wf(s, 2, 'forty two', 0, 0, 1) },
    { b: '8', left: String.raw`\dfrac{1}{24}`, c: '24', tb: tb(1), tl: wf(s, 3, 'twenty four'), tc: wf(s, 3, 'twenty four', 0, 8) },
    { b: '9', left: String.raw`\dfrac{1}{18}`, c: '18', tb: tb(2), tl: wf(s, 3, 'eighteen'), tc: wf(s, 3, 'eighteen', 0, 8) },
    { b: '10', left: String.raw`\dfrac{1}{15}`, c: '15', tb: tb(3), tl: wf(s, 3, 'fifteen'), tc: wf(s, 3, 'fifteen', 0, 8) },
    { b: '11', left: String.raw`\dfrac{5}{66}`, c: '13.2', bad: true, tb: tb(4), tl: wf(s, 4, 'five over'), tc: wf(s, 4, 'fails') },
    { b: '12', left: String.raw`\dfrac{1}{12}`, c: '12', tb: tb(5), tl: wf(s, 5, 'goes'), tc: wf(s, 5, 'twelve', 0, 0, 1) },
  ];
  return (
    <>
      <TabStrip x={640} y={36} active={[[ON, 0]]} />
      <Tally items={[[3, 5, wf(s, 5, 'five sorted')]]} />
      <EqSplit x={eqX} y={RA} size={ES} parts={[[String.raw`\dfrac12-\dfrac13`, wf(s, 0, 'one half')], [String.raw`=\dfrac16`, wf(s, 0, 'leaves')]]} />
      <TexAt x={640} y={RA} start={wf(s, 0, 'for b')} tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{6}`} size={ES} />
      <TexAt x={eqX} y={RB} start={wf(s, 1, 'less than')} end={ls(s, 2)} tex={String.raw`\dfrac{1}{b}<\dfrac{1}{6}\ \to\ b>6`} size={ES} />
      <TexAt x={700} y={RB} start={wf(s, 1, 'at least')} end={ls(s, 2)} tex={String.raw`\dfrac{1}{b}\ge\dfrac{1}{12}\ \to\ b\le12`} size={ES} />
      <Lbl x={1010} y={455} start={wf(s, 1, 'at least')} end={ls(s, 2)} size={48} color={C.muted}>b ≤ c, so <i>1/b</i> is at least half of it</Lbl>
      <TexAt x={640} y={RB + 32} start={ls(s, 2)} end={L4} tex={String.raw`7\le b\le12`} size={ES} color={C.muted} />
      <TableH y={TY} cols={cols} />
      <Calc lhs={String.raw`\dfrac16-\dfrac17`} rhs={String.raw`\dfrac1{42}`} t0={wf(s, 2, 'seven')} t1={cols[0].tl ?? 0} end={ls(s, 3)} />
      <Calc lhs={String.raw`\dfrac16-\dfrac18`} rhs={String.raw`\dfrac1{24}`} t0={wf(s, 3, 'eight')} t1={cols[1].tl ?? 0} end={wf(s, 3, 'nine')} />
      <Calc lhs={String.raw`\dfrac16-\dfrac19`} rhs={String.raw`\dfrac1{18}`} t0={wf(s, 3, 'nine')} t1={cols[2].tl ?? 0} end={wf(s, 3, 'ten')} />
      <Calc lhs={String.raw`\dfrac16-\dfrac1{10}`} rhs={String.raw`\dfrac1{15}`} t0={wf(s, 3, 'ten')} t1={cols[3].tl ?? 0} end={L4} />
      <Calc lhs={String.raw`\dfrac16-\dfrac1{11}`} rhs={String.raw`\dfrac5{66}`} t0={wf(s, 4, 'eleven')} t1={cols[4].tl ?? 0} end={L5} color={RED} />
      <TexAt x={760} y={RB + 32} start={wf(s, 4, 'not one over')} end={L5} tex={String.raw`c=\dfrac{66}{5}=13.2`} size={ES} color={RED} />
      <Calc lhs={String.raw`\dfrac16-\dfrac1{12}`} rhs={String.raw`\dfrac1{12}`} t0={wf(s, 5, 'twelve')} t1={cols[5].tl ?? 0} />
      <Panel seq={[
        [(cols[0].tc ?? 0), [3, 7, 42]],
        [(cols[1].tc ?? 0), [3, 8, 24]],
        [(cols[2].tc ?? 0), [3, 9, 18]],
        [(cols[3].tc ?? 0), [3, 10, 15]],
        [(cols[5].tc ?? 0), [3, 12, 12]],
      ]} end={undefined} />
    </>
  );
};

// ============================================================ a = 4
export const SolFour: SceneComponent = ({ scene }) => {
  const s = scene;
  const t5 = wf(s, 0, 'five'), t8 = wf(s, 0, 'eight');
  const tb = (k: number) => Math.round(t5 + ((t8 - t5) * k) / 3);
  const cols: Col[] = [
    { b: '5', left: String.raw`\dfrac{1}{20}`, c: '20', tb: tb(0), tl: wf(s, 1, 'twenty'), tc: wf(s, 1, 'twenty', 0, 8) },
    { b: '6', left: String.raw`\dfrac{1}{12}`, c: '12', tb: tb(1), tl: wf(s, 1, 'twelve'), tc: wf(s, 1, 'twelve', 0, 8) },
    { b: '7', left: String.raw`\dfrac{3}{28}`, c: '28/3', bad: true, tb: tb(2), tl: wf(s, 2, 'three over'), tc: wf(s, 2, 'fails') },
    { b: '8', left: String.raw`\dfrac{1}{8}`, c: '8', tb: tb(3), tl: wf(s, 1, 'eight', 0, 0, 1), tc: wf(s, 1, 'eight', 0, 8, 1) },
  ];
  const L2 = ls(s, 2);
  return (
    <>
      <TabStrip x={640} y={36} active={[[ON, 1]]} />
      <Tally items={[[3, 5, ON], [4, 3, wf(s, 2, 'three more')]]} />
      <EqSplit x={eqX} y={RA} size={ES} parts={[[String.raw`\dfrac12-\dfrac14`, wf(s, 0, 'let a')], [String.raw`=\dfrac14`, wf(s, 0, 'one over four')]]} />
      <TexAt x={640} y={RA} start={wf(s, 0, 'is left')} tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{4}`} size={ES} />
      <TexAt x={eqX} y={RB} start={wf(s, 0, 'goes from')} end={ls(s, 1)} tex={String.raw`\dfrac{1}{8}\le\dfrac{1}{b}<\dfrac{1}{4}\ \to\ b=5,6,7,8`} size={ES} />
      <TexAt x={640} y={RB + 32} start={ls(s, 1)} tex={String.raw`5\le b\le8`} size={ES} color={C.muted} />
      <TableH y={TY} cols={cols} />
      <Calc lhs={String.raw`\dfrac14-\dfrac15`} rhs={String.raw`\dfrac1{20}`} t0={wf(s, 1, 'five')} t1={cols[0].tl ?? 0} end={wf(s, 1, 'six')} />
      <Calc lhs={String.raw`\dfrac14-\dfrac16`} rhs={String.raw`\dfrac1{12}`} t0={wf(s, 1, 'six')} t1={cols[1].tl ?? 0} end={wf(s, 1, 'and eight')} />
      <Calc lhs={String.raw`\dfrac14-\dfrac18`} rhs={String.raw`\dfrac18`} t0={wf(s, 1, 'and eight', 1)} t1={cols[3].tl ?? 0} end={L2} />
      <Calc lhs={String.raw`\dfrac14-\dfrac17`} rhs={String.raw`\dfrac3{28}`} t0={wf(s, 2, 'seven')} t1={cols[2].tl ?? 0} color={RED} />
      <Panel end={L2} seq={[
        [cols[0].tc ?? 0, [4, 5, 20]],
        [cols[1].tc ?? 0, [4, 6, 12]],
        [cols[3].tc ?? 0, [4, 8, 8]],
      ]} />
    </>
  );
};

// ============================================================ a = 5 and a = 6
export const SolRest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const e2 = ls(s, 2), e3 = ls(s, 3);
  const cols: Col[] = [
    { b: '5', left: String.raw`\dfrac{1}{10}`, c: '10', tb: wf(s, 1, 'five'), tl: wf(s, 1, 'one over ten'), tc: wf(s, 1, 'ten', 0, 0, 1) },
    { b: '6', left: String.raw`\dfrac{2}{15}`, c: '15/2', bad: true, tb: wf(s, 1, 'six'), tl: wf(s, 1, 'two over fifteen'), tc: wf(s, 1, 'fails') },
  ];
  const sixes = wf(s, 2, 'six six six');
  const sum = wf(s, 3, 'five'), ten = wf(s, 3, 'ten sorted');
  const sp = (c: string, t: string) => `${tc(c, t)}`;
  return (
    <>
      <TabStrip x={640} y={36} active={[[ON, 2], [wf(s, 2, 'let a'), 3]]} />
      <Tally end={e3} items={[[3, 5, ON], [4, 3, ON], [5, 1, cols[1].tc ?? 0], [6, 1, sixes]]} />
      <EqSplit x={eqX} y={RA} size={ES} end={e2} parts={[[String.raw`\dfrac12-\dfrac15`, wf(s, 0, 'let a')], [String.raw`=\dfrac3{10}`, wf(s, 0, 'three over ten')]]} />
      <TexAt x={640} y={RA} start={wf(s, 0, 'is left')} end={e2} tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{3}{10}`} size={ES} />
      <EqSplit x={eqX} y={RB} size={ES} end={ls(s, 1)} parts={[[String.raw`\dfrac17+\dfrac17`, wf(s, 0, 'seven or more')], [String.raw`=\dfrac27`, wf(s, 0, 'two over seven')], [String.raw`<\dfrac3{10}`, wf(s, 0, 'too small')]]} />
      <TexAt x={640} y={RB + 32} start={wf(s, 1, 'five or six')} end={e2} tex={String.raw`5\le b\le6`} size={ES} color={C.muted} />
      <div style={{ opacity: 1 - ease(f, e2, 8) }}><TableH y={TY} cols={cols} /></div>
      <Calc lhs={String.raw`\dfrac3{10}-\dfrac15`} rhs={String.raw`\dfrac1{10}`} t0={wf(s, 1, 'five', 0, 0, 1)} t1={cols[0].tl ?? 0} end={wf(s, 1, 'six', 0, 0, 1)} />
      <Calc lhs={String.raw`\dfrac3{10}-\dfrac16`} rhs={String.raw`\dfrac2{15}`} t0={wf(s, 1, 'six', 0, 0, 1)} t1={cols[1].tl ?? 0} end={e2} color={RED} />
      <Panel end={e2} seq={[[cols[0].tc ?? 0, [5, 5, 10]]]} />
      <EqSplit x={eqX} y={190} size={64} end={e3} parts={[
        [String.raw`\dfrac12-\dfrac16`, wf(s, 2, 'let a')],
        [String.raw`=\dfrac13`, wf(s, 2, 'at least')],
        [String.raw`=\dfrac16+\dfrac16`, sixes],
      ]} />
      <BarSeq x={BX} y={BY} U={1600} tot={2} end={e3} seq={[[sixes, [6, 6, 6]]]} />
      <Ab x={BX + 400} y={BY + 235} start={sixes} end={e3} align="center" style={{ fontSize: 64, fontWeight: 900 }}><Tri t={[6, 6, 6]} sum /></Ab>
      <EqSplit x={960} y={230} size={110} align="center" parts={[
        [sp(GR, '5'), sum],
        [`+${sp(PU, '3')}`, wf(s, 3, 'three')],
        [`+${sp(AM, '1')}`, wf(s, 3, 'one')],
        [`+${sp(OK, '1')}`, wf(s, 3, 'one', 0, 0, 1)],
        [String.raw`=10`, ten],
      ]} />
      <Lbl x={960} y={420} start={wf(s, 3, 'sorted triples')} size={64} color={C.muted} align="center">sorted triples</Lbl>
      <Chip x={760} y={600} start={e3} color={GR} solid size={56} align="center">1 sort</Chip>
      <Chip x={1160} y={600} start={e3} color={PU} size={56} align="center">2 shuffle</Chip>
      <Chip x={1160} y={600} start={wf(s, 3, 'not done')} color={PU} solid size={56} align="center">2 shuffle</Chip>
    </>
  );
};
void win; void CHIME; void Sequence; void Audio; void Choices; void lineEnd; void AM;
