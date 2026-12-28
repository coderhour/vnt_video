import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BLU, Card, Chime, Chip, ChoiceRow, GRN, Mk, NEVER, OK, PUR, Pl, QPrompt, RED, Row, SLATE, SLUG, Say, TICK, tG, tP, tR, tS, type Kind } from './parts';
import WORDS from './words.json';

export { SLUG };

const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the first word of a spoken phrase in line i (word timing, words.json). Throws when absent. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

/** Two rows at one spot: `a` until `sb`, then `b` (a longer version of a). */
const Two: React.FC<{ x: number; y: number; a: string; b: string; sa: number; sb: number; out?: number; size?: number; color?: string }> = ({ x, y, a, b, sa, sb, out, size = 72, color }) => {
  const swapped = useCurrentFrame() >= sb;
  return <Row x={x} y={y} tex={swapped ? b : a} start={sa} out={out} size={size} color={color} />;
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, k = 0) => wf(scene, i, p, n, k);
  const t = tt(scene);
  const gone = t(1, 0);
  return (
    <>
      <Row x={960} y={130} center tex={`\\text{divisors of } ${tG('28')}`} start={-100} out={gone} size={100} />
      {[1, 2, 4, 7, 14, 28].map((d, i) => (
        <Chip key={d} x={960 + (i - 2.5) * 230} y={430} v={d} start={-100} w={190} h={130} size={64} out={gone} />
      ))}
      <Row x={250} y={580} tex="1 + 2 + 4 + 7 + 14 + 28 =" start={w(0, 'add up')} out={gone} size={80} />
      <Row x={1365} y={575} tex={tR('56')} start={w(0, 'fifty six')} out={gone} size={110} />
      <Chip x={540} y={450} v="n = ?" start={t(1, 0)} w={520} h={260} size={110} />
      <Row x={900} y={380} tex="\Longrightarrow" start={t(1, 0.3)} size={130} />
      <Row x={1170} y={290} tex={tG('72')} start={w(1, 'seventy two')} size={280} />
    </>
  );
};

// ============================== question ==============================
const QuestionCard: React.FC<{ scene: Scene; compact?: boolean; marks?: boolean; target?: number }> = ({ scene, compact, marks, target = 72 }) => {
  if (compact) {
    return (
      <Card x={80} y={126} w={1250} start={-100}>
        <div style={{ padding: '14px 28px' }}>
          <QPrompt size={48} target={target} />
        </div>
      </Card>
    );
  }
  return (
    <Card x={100} y={130} w={1720} start={6}>
      <div style={{ padding: '18px 40px' }}>
        <QPrompt size={56} target={target} markA={marks ? wf(scene, 1, 'positive divisors') : NEVER} markB={marks ? wf(scene, 1, 'seventy two') : NEVER} />
      </div>
    </Card>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard scene={scene} marks />
    <ChoiceRow x={150} y={500} start={(i) => 10 + i * 4} size={72} w={290} gap={28} />
  </>
);

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tt(scene);
  const w = (i: number, p: string, n = 0, k = 0) => wf(scene, i, p, n, k);
  const n2 = t(2, 0);
  const cs = w(2, 'but testing');
  const ce = w(2, 'slow') - 8;
  const cnt = Math.max(1, Math.min(41, Math.round(1 + ((f - cs) / (ce - cs)) * 40)));
  const stopped = f >= ce;
  const six = [1, 2, 3, 6];
  const sixAt = [w(0, 'one', 0, 0), w(0, 'two'), w(0, 'three'), w(0, 'and six')];
  return (
    <>
      <QuestionCard scene={scene} compact />
      <ChoiceRow x={80} y={318} start={() => -100} size={52} w={206} gap={14} />
      {six.map((d, i) => (
        <Chip key={d} x={170 + i * 190} y={540} v={d} start={sixAt[i]} w={150} h={100} size={60} out={n2} />
      ))}
      <Row x={100} y={620} tex="1 + 2 + 3 + 6 =" start={w(0, 'add up')} out={n2} size={72} />
      <Row x={720} y={615} tex={tG('12')} start={w(0, 'twelve')} out={n2} size={90} />
      <Row x={100} y={740} tex={`6 \\to ${tG('12')}`} start={w(1, 'twelve')} out={n2} size={80} />
      <Row x={620} y={740} tex={`n \\to ${tG('72')}`} start={w(1, 'seventy two')} out={n2} size={80} />
      <Pl cx={1560} y={660} start={w(1, 'every')} color={BLU} size={64} out={n2}>find ALL n</Pl>
      {/* line 2: n is one of its own divisors, so n < 72 */}
      <Chip x={160} y={640} v={1} start={w(2, 'one')} w={110} h={90} size={56} kind="g" to={w(2, 'one')} />
      <Chip x={900} y={640} v="n" start={w(2, 'and n')} w={110} h={90} size={56} kind="g" to={w(2, 'and n')} />
      <Chip x={1100} y={640} v="72" start={w(2, 'seventy two')} w={130} h={90} size={56} />
      <div style={{ position: 'absolute', left: 100, top: 706, width: 1060, height: 8, borderRadius: 4, background: SLATE, opacity: ease(f, w(2, 'one'), 10) }} />
      <Row x={100} y={440} tex={`n < ${tG('72')}`} start={w(2, 'seventy two')} size={100} />
      {f >= cs - 6 && (
        <div style={{ position: 'absolute', left: 1420, top: 330, width: 330, height: 220, borderRadius: 32, background: '#fff', border: `6px solid ${stopped ? RED : SLATE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: C.ink, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: ease(f, cs - 6, 6) }}>
          {cnt}
        </div>
      )}
      <Pl cx={1585} y={590} start={w(2, 'slow')} color={RED} size={64}>slow!</Pl>
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard scene={scene} compact />
    <ChoiceRow x={80} y={318} start={() => -100} size={52} w={206} gap={14} />
    {[1, 2, 3, 6].map((d, i) => (
      <Chip key={d} x={170 + i * 190} y={540} v={d} start={-100} w={150} h={100} size={60} />
    ))}
    <Row x={100} y={620} tex={`1 + 2 + 3 + 6 = ${tG('12')}`} start={-100} size={72} />
    <Row x={100} y={740} tex={`6 \\to ${tG('12')}`} start={-100} size={80} />
    <Row x={620} y={740} tex={`n \\to ${tG('72')}`} start={-100} size={80} />
    <Countdown scene={scene} seconds={5} x={1570} y={580} tick={TICK} />
  </>
);

// ============================== sol1-formula ==============================
const Formula: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = (i: number, p: string, n = 0, k = 0) => wf(scene, i, p, n, k);
  const o4 = w(4, 'one plus') - 12;
  const rv = [1, 2, 4];
  const cv = [1, 3];
  const gx = 700;
  const gy = 430;
  const cw = 190;
  const rh = 100;
  return (
    <>
      <Row x={110} y={130} tex="12 = 4 \times 3" start={w(0, 'four times')} out={t(1, 0.05)} size={72} />
      <Row x={110} y={130} tex={`12 = ${tP('2^2')} \\times ${tG('3')}`} start={t(1, 0.05)} size={72} />
      <Row x={110} y={235} tex={`(${tP('1 + 2 + 4')})\\,(${tG('1 + 3')})`} start={w(1, 'one plus two')} size={80} />
      {rv.map((r, i) => (
        <Row key={`r${i}`} x={600} y={gy + i * rh + 20} tex={tP(String(r))} start={t(2, 0.02)} size={56} out={o4} />
      ))}
      {cv.map((c, j) => (
        <Row key={`c${j}`} x={gx + j * cw + cw / 2 - 16} y={gy - 80} tex={j === 0 ? tS('1') : tG('3')} start={t(2, 0.02)} size={56} out={o4} />
      ))}
      {rv.map((r, i) =>
        cv.map((c, j) => {
          const idx = i * 2 + j;
          const v = r * c;
          return <Chip key={`${i}-${j}`} x={gx + j * cw + cw / 2} y={gy + i * rh + rh / 2} v={v} start={t(2, 0.12 + (idx / 6) * 0.7)} w={170} h={86} size={52} kind={v === 12 ? 'g' : 'n'} to={w(3, 'twenty eight')} out={o4} />;
        }),
      )}
      <Row x={1230} y={430} tex={`${tP('7')} \\times ${tG('4')}`} start={w(3, 'seven times')} out={o4} size={80} />
      <Row x={1230} y={530} tex={`= ${tG('28')}`} start={w(3, 'twenty eight')} out={o4} size={90} />
      <Two x={700} y={750} a="1 + 2 + 3 + 4 + 6 + 12" b="1 + 2 + 3 + 4 + 6 + 12 = 28" sa={w(3, 'divisor sum')} sb={w(3, 'twenty eight')} out={o4} size={56} color={C.muted} />
      {/* generic block templates */}
      <Chip x={320} y={520} v={<Tex tex="1 + p" size={72} />} start={w(4, 'one plus')} w={330} h={150} kind="g" to={w(4, 'one plus')} />
      <Chip x={800} y={520} v={<Tex tex="1 + p + p^2" size={72} />} start={w(4, 'one plus', 1)} w={460} h={150} kind="g" to={w(4, 'one plus', 1)} />
      <Chip x={1460} y={520} v={<Tex tex="1 + p + p^2 + p^3" size={64} />} start={w(4, 'and so')} w={560} h={150} kind="g" to={w(4, 'and so')} />
      <Say x={960} y={650} w={1500} start={w(4, 'and so') + 20} size={56} color={C.muted} align="center">a block = one prime power</Say>
    </>
  );
};

// ============================== sol1-blocks ==============================
const D72 = [1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72];
type Spec = { kind: Kind; label?: string; to: (s: Scene) => number };
const SPEC: Record<number, Spec> = {
  1: { kind: 'd', to: (s) => wf(s, 5, 'plus one') },
  2: { kind: 'x', label: '1+1', to: (s) => wf(s, 5, 'plus one') },
  3: { kind: 'p', label: '1+2', to: (s) => wf(s, 1, 'one plus two') },
  4: { kind: 'g', label: '1+3', to: (s) => wf(s, 1, 'three', 1) },
  6: { kind: 'g', label: '1+5', to: (s) => wf(s, 1, 'five') },
  8: { kind: 'g', label: '1+7', to: (s) => wf(s, 1, 'seven') },
  9: { kind: 'x', label: '1+8', to: (s) => wf(s, 4, 'eight') },
  12: { kind: 'g', label: '1{+}11', to: (s) => wf(s, 2, 'eleven') },
  18: { kind: 'g', label: '1{+}17', to: (s) => wf(s, 2, 'seventeen') },
  24: { kind: 'g', label: '1{+}23', to: (s) => wf(s, 2, 'twenty three') },
  36: { kind: 'x', label: '1{+}35', to: (s) => wf(s, 4, 'thirty five') },
  72: { kind: 'g', label: '1{+}71', to: (s) => wf(s, 3, 'seventy one') },
};
const Blocks: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, k = 0) => wf(scene, i, p, n, k);
  const longer = [
    { tex: '1 + 2 + 4 = 7', s: w(6, 'one plus') },
    { tex: '1 + 3 + 9 = 13', s: w(6, 'thirteen') },
    { tex: '1 + 2 + 4 + 8 = 15', s: w(6, 'fifteen') },
    { tex: '1 + 5 + 25 = 31', s: w(6, 'thirty one') },
    { tex: '1 + 3 + 9 + 27 = 40', s: w(6, 'few more') },
  ];
  const crossAt = w(7, 'none');
  return (
    <>
      <Row x={100} y={555} tex="\text{blocks multiply to } 72" start={w(0, 'multiply')} size={64} />
      <Row x={100} y={640} tex="\Rightarrow\; \text{each block divides } 72" start={w(0, 'each block')} size={64} />
      {D72.map((v, i) => {
        const sp = SPEC[v];
        return <Chip key={v} x={140 + (i % 6) * 190} y={240 + Math.floor(i / 6) * 200} v={v} kind={sp.kind} label={sp.label} to={sp.to(scene)} start={w(0, 'its divisors') + i * 5} w={184} h={170} />;
      })}
      <Pl cx={1560} y={150} start={w(6, 'longer')} color={SLATE} size={52}>longer blocks</Pl>
      {longer.map((l, i) => (
        <div key={l.tex}>
          <Row x={1240} y={235 + i * 85} tex={l.tex} start={l.s} size={56} />
          <Mk x={1826} y={243 + i * 85} ok={false} start={crossAt + i * 4} size={46} />
        </div>
      ))}
      <Say x={1240} y={665} w={640} start={w(6, 'few more') + 12} size={48} weight={700} color={C.muted}>and 57, 63</Say>
      <Pl cx={1560} y={740} start={crossAt} color={RED} size={52}>none divides 72</Pl>
      <Pl cx={700} y={740} start={w(7, 'every prime')} color={PUR} size={56}>each prime in n: once</Pl>
    </>
  );
};

// ============================== sol1-build ==============================
const TILES = [
  { v: 3, k: 'p' }, { v: 4, k: 'g' }, { v: 6, k: 'g' }, { v: 8, k: 'g' }, { v: 12, k: 'g' }, { v: 18, k: 'g' }, { v: 24, k: 'g' }, { v: 72, k: 'g' },
] as const;
const BOARD = [71, 46, 51, 55, 30];
const Build: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, k = 0) => wf(scene, i, p, n, k);
  const rings: { v: number; a: number; b: number; col: string }[] = [
    { v: 72, a: t(1, 0.1), b: t(2, 0), col: GRN },
    { v: 3, a: t(2, 0.1), b: t(3, 0), col: PUR },
    { v: 24, a: t(2, 0.1), b: t(3, 0), col: GRN },
    { v: 4, a: t(3, 0.1), b: t(4, 0), col: GRN },
    { v: 18, a: t(3, 0.1), b: t(4, 0), col: GRN },
    { v: 6, a: t(4, 0.1), b: t(5, 0), col: GRN },
    { v: 12, a: t(4, 0.1), b: t(5, 0), col: GRN },
    { v: 8, a: t(5, 0.1), b: t(6, 0), col: RED },
    { v: 3, a: t(6, 0.1), b: t(7, 0), col: PUR },
    { v: 4, a: t(6, 0.1), b: t(7, 0), col: GRN },
    { v: 6, a: t(6, 0.1), b: t(7, 0), col: GRN },
    { v: 3, a: t(7, 0.1), b: t(8, 0), col: RED },
    { v: 8, a: t(7, 0.1), b: t(8, 0), col: RED },
    { v: 3, a: t(8, 0.1), b: t(9, 0), col: RED },
    { v: 4, a: t(8, 0.1), b: t(9, 0), col: RED },
    { v: 6, a: t(8, 0.1), b: t(9, 0), col: RED },
    { v: 8, a: t(8, 0.1), b: t(9, 0), col: RED },
  ];
  const slotAt = [w(1, 'seventy one'), w(2, 'forty six'), w(3, 'fifty one'), w(4, 'fifty five'), w(6, 'thirty')];
  const done = w(9, 'so five');
  const badgeAt = w(9, 'c');
  const nextOut = (l: number) => t(l + 1, 0);
  return (
    <>
      {TILES.map((tl, i) => (
        <Chip key={tl.v} x={170 + i * 130} y={190} v={tl.v} kind={tl.k} to={-100} start={-100} w={118} h={100} size={52} />
      ))}
      {rings.map((r, i) => (
        <RingAt key={i} idx={TILES.findIndex((x) => x.v === r.v)} a={r.a} b={r.b} col={r.col} />
      ))}
      {/* line 0: one prime, one block */}
      <Chip x={480} y={600} v={6} kind="g" label="1+5" to={w(0, 'one prime')} start={w(0, 'one prime')} w={190} h={170} out={t(1, 0)} />
      <Row x={410} y={715} tex={`p = ${tG('5')}`} start={w(0, 'one prime', 0)} out={t(1, 0)} size={64} />
      <Chip x={760} y={600} v={6} kind="x" label="1+5" to={w(0, 'twice')} start={w(0, 'same block')} w={190} h={170} out={t(1, 0)} />
      <Pl cx={620} y={370} start={w(0, 'one prime')} out={t(1, 0)} color={PUR} size={56}>one prime, one block</Pl>
      <Row x={110} y={340} tex={`\\text{one block: } ${tG('72')}`} start={t(1, 0.1)} out={nextOut(1)} size={72} />
      <Row x={110} y={450} tex={`n = ${tG('71')}`} start={w(1, 'seventy one')} out={nextOut(1)} size={72} />
      <Row x={110} y={340} tex="3 \times 24 = 72" start={w(2, 'three times')} out={nextOut(2)} size={72} />
      <Two x={110} y={450} a="n = 2 \times 23" b={`n = 2 \\times 23 = ${tG('46')}`} sa={w(2, 'n equals')} sb={w(2, 'forty six')} out={nextOut(2)} />
      <Row x={110} y={340} tex="4 \times 18 = 72" start={w(3, 'four times')} out={nextOut(3)} size={72} />
      <Two x={110} y={450} a="n = 3 \times 17" b={`n = 3 \\times 17 = ${tG('51')}`} sa={w(3, 'three times')} sb={w(3, 'fifty one')} out={nextOut(3)} />
      <Row x={110} y={340} tex="6 \times 12 = 72" start={w(4, 'six times')} out={nextOut(4)} size={72} />
      <Two x={110} y={450} a="n = 5 \times 11" b={`n = 5 \\times 11 = ${tG('55')}`} sa={w(4, 'five times')} sb={w(4, 'fifty five')} out={nextOut(4)} />
      {/* line 5: 8 x 9 is out */}
      <Row x={110} y={340} tex={`{\\color{${RED}}\\cancel{8 \\times 9}}`} start={w(5, 'eight times')} out={nextOut(5)} size={72} />
      <Row x={110} y={450} tex={`{\\color{${RED}}\\cancel{2 \\times 36}}`} start={w(5, 'because')} out={nextOut(5)} size={56} color={C.muted} />
      <Chip x={700} y={640} v={9} kind="x" label="1+8" to={w(5, 'nine', 1)} start={w(5, 'nine', 1)} w={190} h={170} out={nextOut(5)} />
      <Row x={110} y={340} tex="3 \times 4 \times 6 = 72" start={w(6, 'three times')} out={nextOut(6)} size={72} />
      <Row x={110} y={450} tex={`n = 2 \\times 3 \\times 5 = ${tG('30')}`} start={w(6, 'two times')} out={nextOut(6)} size={72} />
      {/* line 7: 3 x 3 x 8 uses block 3 twice */}
      <Row x={110} y={340} tex={`{\\color{${RED}}\\cancel{3 \\times 3 \\times 8}}`} start={w(7, 'three times')} out={nextOut(7)} size={72} />
      <Chip x={420} y={640} v={3} kind="p" label="1+2" to={w(7, 'the block')} start={w(7, 'the block')} w={190} h={170} out={nextOut(7)} />
      <Chip x={700} y={640} v={3} kind="p" label="1+2" to={w(7, 'twice')} start={w(7, 'twice')} w={190} h={170} out={nextOut(7)} />
      <Row x={900} y={620} tex={`${tP('p = 2')}\\ \\text{twice}`} start={w(7, 'twice')} out={nextOut(7)} size={64} />
      <Two x={110} y={340} a="3 \times 4 \times 6 \times 8" b={`3 \\times 4 \\times 6 \\times 8 = ${tR('576')} > 72`} sa={w(8, 'three times')} sb={w(8, 'five hundred')} out={nextOut(8)} />
      {/* results board: fills one by one */}
      <Pl cx={1690} y={245} start={slotAt[0]} color={SLATE} size={48}>n found</Pl>
      {BOARD.map((n, i) => {
        const p = pop(f, slotAt[i]);
        if (p <= 0.01) return null;
        return (
          <div key={n} style={{ position: 'absolute', left: 1570, top: 350 + i * 80, width: 240, height: 66, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `5px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${p})`, opacity: Math.min(1, p * 2), boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {n}
          </div>
        );
      })}
      {f >= done && (
        <div style={{ position: 'absolute', left: 150, top: 330, width: 1300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <div style={{ opacity: ease(f, done, 10), transform: `scale(${pop(f, done)})` }}>
            <Tex tex={`71,\\ 46,\\ 51,\\ 55,\\ 30`} size={72} color={C.muted} />
          </div>
          <div style={{ background: OK, color: '#fff', borderRadius: 40, padding: '10px 70px', fontSize: 150, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', opacity: ease(f, badgeAt, 8), transform: `scale(${pop(f, badgeAt)})` }}>C &nbsp;5</div>
        </div>
      )}
      <Chime at={lineEnd(scene, 9)} />
    </>
  );
};
const RingAt: React.FC<{ idx: number; a: number; b: number; col: string }> = ({ idx, a, b, col }) => {
  const f = useCurrentFrame();
  const r = ease(f, a, 8) * (1 - ease(f, b, 10));
  if (r <= 0.01 || idx < 0) return null;
  return <div style={{ position: 'absolute', left: 170 + idx * 130 - 59 - 9, top: 190 - 50 - 9, width: 118 + 18, height: 100 + 18, boxSizing: 'border-box', border: `8px solid ${col}`, borderRadius: 24, opacity: r }} />;
};

// ============================== sol2 ==============================
const SHAPES = ['p', 'p \\times q', 'p \\times q \\times r', 'p^2 \\times \\cdots'];
const Sol2: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = (i: number, p: string, n = 0, k = 0) => wf(scene, i, p, n, k);
  const X = 810;
  const pairs: [number, number][] = [[3, 24], [4, 18], [6, 12], [8, 9]];
  const lr = (i: number) => 150 + i * 130;
  return (
    <>
      {SHAPES.map((s, i) => (
        <Row key={i} x={90} y={lr(i)} tex={s} start={t(0, 0.2 + i * 0.12)} size={56} />
      ))}
      <Row x={380} y={lr(0)} tex={tG('71')} start={w(1, 'seventy one')} size={56} />
      <Mk x={700} y={lr(0) + 6} ok start={w(1, 'seventy one') + 6} size={46} />
      <Row x={380} y={lr(1)} tex={tG('46,')} start={w(4, 'forty six')} size={56} />
      <Row x={490} y={lr(1)} tex={tG('51,')} start={w(4, 'fifty one')} size={56} />
      <Row x={600} y={lr(1)} tex={tG('55')} start={w(4, 'fifty five')} size={56} />
      <Mk x={705} y={lr(1) + 6} ok start={w(4, 'fifty five') + 6} size={46} />
      <Row x={380} y={lr(2)} tex={tG('30')} start={w(5, 'thirty')} size={56} />
      <Mk x={700} y={lr(2) + 6} ok start={w(5, 'thirty') + 6} size={46} />
      <Say x={380} y={lr(3) - 2} w={300} start={w(6, 'none')} size={48} weight={800} color="#8a91a0">no fit</Say>
      <Mk x={700} y={lr(3) + 6} ok={false} start={w(6, 'none') + 6} size={46} />
      <div style={{ position: 'absolute', left: 765, top: 130, width: 6, height: 640, background: C.line, borderRadius: 3 }} />
      {/* line 1: a prime */}
      <Row x={X} y={200} tex="\text{divisor sum of } p = p + 1" start={w(1, 'p plus one')} out={t(2, 0)} size={64} />
      <Row x={X} y={320} tex={`p + 1 = 72 \\Rightarrow p = ${tG('71')}`} start={w(1, 'seventy one')} out={t(2, 0)} size={72} />
      <Pl cx={1350} y={470} start={w(1, 'is prime')} out={t(2, 0)} color={OK} size={52}>71 is prime</Pl>
      {/* line 2: two primes */}
      <Row x={X} y={200} tex="(p + 1)(q + 1) = 72" start={w(2, 'two factors')} out={t(3, 0)} size={72} />
      <Say x={X} y={330} w={1000} start={w(2, 'one more')} out={t(3, 0)} size={52} color={C.muted}>each factor is a prime plus 1</Say>
      {/* line 3: the pairs */}
      <Row x={X} y={140} tex="1 \times 72" start={w(3, 'skip')} out={t(4, 0)} size={56} color="#8a91a0" />
      <Row x={X} y={240} tex="2 \times 36" start={w(3, 'skip')} out={t(4, 0)} size={56} color="#8a91a0" />
      <Say x={1330} y={160} w={540} start={w(3, 'skip') + 10} out={t(4, 0)} size={48} weight={700} color={C.muted}>each factor is 3 or more</Say>
      {pairs.map(([a, b], i) => {
        const s = w(3, 'four pairs') + i * 12;
        const bad = a === 8;
        return (
          <Row key={a} x={X} y={340 + i * 100} tex={bad ? `8 \\times 9 \\to 7,\\ ${tR('8')}` : `${a} \\times ${b} \\to ${a - 1},\\ ${b - 1}`} start={s} out={t(4, 0)} size={56} color={bad ? '#8a91a0' : C.ink} />
        );
      })}
      <Mk x={1240} y={346 + 300} ok={false} start={w(3, 'fails')} out={t(4, 0)} size={46} />
      {/* line 4: the three products */}
      <Row x={X} y={200} tex={`2 \\times 23 = ${tG('46')}`} start={w(4, 'forty six')} out={t(5, 0)} size={72} />
      <Row x={X} y={320} tex={`3 \\times 17 = ${tG('51')}`} start={w(4, 'fifty one')} out={t(5, 0)} size={72} />
      <Row x={X} y={440} tex={`5 \\times 11 = ${tG('55')}`} start={w(4, 'fifty five')} out={t(5, 0)} size={72} />
      {/* line 5: three primes */}
      <Row x={X} y={200} tex="(3,\ 4,\ 6) \to 2,\ 3,\ 5" start={w(5, 'only three')} out={t(6, 0)} size={72} />
      <Row x={X} y={320} tex={`n = 2 \\times 3 \\times 5 = ${tG('30')}`} start={w(5, 'thirty')} out={t(6, 0)} size={72} />
      <Row x={X} y={470} tex={`{\\color{${RED}}\\cancel{(3,\\ 3,\\ 8)}}`} start={w(5, 'that gives')} out={t(6, 0)} size={56} color={C.muted} />
      <Say x={1230} y={475} w={640} start={w(5, 'that gives')} out={t(6, 0)} size={48} weight={700} color={C.muted}>same prime twice</Say>
      {/* line 6: repeated prime */}
      <Row x={X} y={200} tex="7,\ 13,\ 15,\ 31,\ 40,\ 57,\ 63" start={w(6, 'longer')} out={t(7, 0)} size={72} />
      <Say x={X} y={330} w={1000} start={w(6, 'none')} out={t(7, 0)} size={56} weight={900} color={RED}>none divides 72</Say>
      {/* line 7: same five */}
      <Row x={X} y={200} tex={tG('30,\ 46,\ 51,\ 55,\ 71')} start={w(7, 'same five')} size={80} />
      <Pl cx={1340} y={350} start={w(7, 'double check')} color={BLU} size={52}>use it to double-check</Pl>
      <Row x={X} y={480} tex="\text{4 primes: } 3 \times 4 \times 6 \times 8 = 576 > 72" start={w(7, 'when would')} size={56} color="#8a91a0" />
    </>
  );
};

// ============================== traps ==============================
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, k = 0) => wf(scene, i, p, n, k);
  const f = useCurrentFrame();
  const t = tt(scene);
  const letters = [
    { l: 'A', v: '3', s: w(0, 'choice a'), kind: 'bad' },
    { l: 'B', v: '4', s: w(2, 'choice b'), kind: 'bad' },
    { l: 'C', v: '5', s: -100, kind: 'ok' },
    { l: 'D', v: '6', s: w(4, 'choice d'), kind: 'bad' },
    { l: 'E', v: '7', s: w(6, 'choice e'), kind: 'bad' },
  ];
  const cardX = 140;
  const cardW = 1600;
  const cardY = 260;
  const cardH = 520;
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 130, display: 'flex', gap: 24 }}>
        {letters.map((c, i) => {
          const r = ease(f, c.s, 8);
          const bad = c.kind === 'bad' && r > 0;
          const ok = c.kind === 'ok';
          return (
            <div key={i} style={{ width: 200, boxSizing: 'border-box', borderRadius: 20, padding: '8px 0', textAlign: 'center', fontSize: 54, fontWeight: 900, background: bad ? RED : ok ? 'rgba(33,196,93,0.2)' : C.card, color: bad ? '#fff' : C.ink, border: `4px solid ${ok ? OK : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ opacity: 0.6, fontSize: 48, marginRight: 10 }}>{c.l}</span>
              {c.v}
            </div>
          );
        })}
      </div>
      <Mk x={780} y={110} ok start={-100} size={50} />
      {/* A: only the two-block numbers */}
      <Card x={cardX} y={cardY} w={cardW} h={cardH} start={t(0, 0.05)} out={t(2, 0)} color={RED} />
      <Row x={200} y={285} tex={`5 - 2 = ${tR('3')}`} start={w(0, 'a three', 0, 1)} out={t(2, 0)} size={72} />
      {[
        { v: 46, s: w(0, 'forty six') },
        { v: 51, s: w(0, 'fifty one') },
        { v: 55, s: w(0, 'fifty five') },
      ].map((c, i) => (
        <Chip key={c.v} x={330 + i * 260} y={470} v={c.v} kind="g" to={c.s} start={c.s} w={200} h={120} size={64} out={t(2, 0)} />
      ))}
      <Chip x={1110} y={470} v={71} kind="d" to={w(1, 'one block')} start={w(1, 'one block')} w={200} h={120} size={64} out={t(2, 0)} />
      <Chip x={1370} y={470} v={30} kind="d" to={w(1, 'three blocks')} start={w(1, 'three blocks')} w={200} h={120} size={64} out={t(2, 0)} />
      <Say x={960} y={600} w={1400} start={w(1, 'count too')} out={t(2, 0)} size={56} weight={900} color={RED} align="center">1 block and 3 blocks count too!</Say>
      {/* B: leaves out 71 */}
      <Card x={cardX} y={cardY} w={cardW} h={cardH} start={t(2, 0.05)} out={t(4, 0)} color={RED} />
      <Row x={200} y={285} tex={`5 - 1 = ${tR('4')}`} start={w(2, 'b four', 0, 1)} out={t(4, 0)} size={72} />
      {[46, 51, 55, 30].map((v, i) => (
        <Chip key={v} x={330 + i * 240} y={450} v={v} kind="g" to={w(2, 'left out')} start={w(2, 'left out')} w={190} h={110} size={60} out={t(4, 0)} />
      ))}
      <Chip x={1290} y={450} v={71} kind="x" to={w(2, 'seventy one')} start={w(2, 'seventy one')} w={190} h={110} size={60} out={t(4, 0)} />
      <Row x={200} y={550} tex="\text{divisors of a prime: } 1,\ p" start={w(3, 'two divisors')} out={t(4, 0)} size={64} />
      <Row x={200} y={650} tex={`1 + 71 = ${tG('72')}`} start={w(3, 'one plus')} out={t(4, 0)} size={80} />
      {/* D: allows 8 x 9 */}
      <Card x={cardX} y={cardY} w={cardW} h={cardH} start={t(4, 0.05)} out={t(6, 0)} color={RED} />
      <Row x={200} y={285} tex={`5 + 1 = ${tR('6')}`} start={w(4, 'd six', 0, 1)} out={t(6, 0)} size={72} />
      <Row x={200} y={410} tex="8 \times 9 = 72" start={w(4, 'eight times')} out={t(6, 0)} size={80} />
      <Row x={200} y={540} tex={`9 = 1 + ${tR('8')}`} start={w(5, 'one plus')} out={t(6, 0)} size={80} />
      <Pl cx={920} y={550} start={w(5, 'is not')} out={t(6, 0)} color={RED} size={52}>8 is not prime</Pl>
      {/* E: allows 3 x 3 x 8 */}
      <Card x={cardX} y={cardY} w={cardW} h={cardH} start={t(6, 0.05)} color={RED} />
      <Row x={200} y={285} tex={`5 + 2 = ${tR('7')}`} start={w(6, 'e seven', 0, 1)} size={72} />
      <Row x={200} y={375} tex="3 \times 3 \times 8 = 72" start={w(6, 'three times')} size={72} />
      <Two x={200} y={465} a="n = 2 \times 2 \times 7" b="n = 2 \times 2 \times 7 = 28" sa={w(6, 'n is')} sb={w(7, 'twenty eight')} />
      <Row x={200} y={562} tex={`1 + 2 + 4 + 7 + 14 + 28 = ${tR('56')}`} start={w(7, 'add up')} size={64} />
      <Row x={200} y={650} tex={`${tR('56')} \\neq 72`} start={w(7, 'not')} size={72} />
    </>
  );
};

// ============================== variant / try2 ==============================
const D60 = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60];
const V60: Record<number, { kind: Kind; label?: string }> = {
  1: { kind: 'd' },
  2: { kind: 'x', label: '1+1' },
  3: { kind: 'p', label: '1+2' },
  4: { kind: 'g', label: '1+3' },
  5: { kind: 'x', label: '1+4' },
  6: { kind: 'g', label: '1+5' },
  10: { kind: 'x', label: '1+9' },
  12: { kind: 'g', label: '1+11' },
  15: { kind: 'p' },
  20: { kind: 'g', label: '1+19' },
  30: { kind: 'g', label: '1+29' },
  60: { kind: 'g', label: '1+59' },
};
const Strip60: React.FC<{ x0: number; dx: number; y0: number; dy: number; s: (i: number) => number; flip?: (v: number) => number; w: number; h: number; labels?: boolean }> = ({ x0, dx, y0, dy, s, flip, w, h, labels }) => (
  <>
    {D60.map((v, i) => {
      const sp = V60[v];
      return <Chip key={v} x={x0 + (i % 6) * dx} y={y0 + Math.floor(i / 6) * dy} v={v} kind={labels ? sp.kind : 'n'} label={labels ? sp.label : undefined} to={flip ? flip(v) : NEVER} start={s(i)} w={w} h={h} />;
    })}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, k = 0) => wf(scene, i, p, n, k);
  return (
    <>
      <Card x={100} y={130} w={1720} start={6}>
        <div style={{ padding: '18px 40px' }}>
          <QPrompt size={56} target={60} />
        </div>
      </Card>
      <Row x={960} y={330} center tex={`\\text{divisor sum} = ${tG('60')}`} start={w(0, 'sixty')} size={100} />
      <Strip60 x0={460} dx={200} y0={600} dy={170} s={(i) => w(0, 'positive', 1) + i * 4} w={170} h={130} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={126} w={1250} start={-100}>
      <div style={{ padding: '14px 28px' }}>
        <QPrompt size={48} target={60} />
      </div>
    </Card>
    <Row x={100} y={325} tex={`\\text{divisor sum} = ${tG('60')}`} start={-100} size={80} />
    <Strip60 x0={170} dx={170} y0={530} dy={170} s={() => -100} w={140} h={130} />
    <Countdown scene={scene} seconds={5} x={1570} y={580} tick={TICK} />
  </>
);
const VariantAnswer: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = (i: number, p: string, n = 0, k = 0) => wf(scene, i, p, n, k);
  const blocksAt = w(0, 'three');
  const said: Record<number, number> = { 3: blocksAt, 4: w(0, 'four'), 6: w(0, 'six'), 12: w(0, 'twelve'), 15: w(0, 'fifteen'), 20: w(0, 'twenty'), 30: w(0, 'thirty'), 60: w(0, 'sixty', 1) };
  const flipOf = (v: number) => said[v] ?? said[60];
  const struck = ['2 \\times 30', '5 \\times 12', '6 \\times 10', '3 \\times 4 \\times 5'];
  return (
    <>
      <Strip60 x0={260} dx={280} y0={210} dy={155} s={() => -100} flip={flipOf} w={250} h={140} labels />
      <Row x={110} y={470} tex={tP('15 = 1 + 2 + 4 + 8')} start={w(1, 'one plus')} out={t(2, 0)} size={72} />
      <Pl cx={1250} y={485} start={w(1, 'one plus')} out={t(2, 0)} color={PUR} size={56}>p = 2</Pl>
      <Row x={110} y={470} tex={`60 \\Rightarrow n = ${tG('59')}`} start={w(2, 'fifty nine')} size={64} />
      <Two x={110} y={555} a="3 \times 20 \Rightarrow n = 2 \times 19" b={`3 \\times 20 \\Rightarrow n = 2 \\times 19 = ${tG('38')}`} sa={w(2, 'three times')} sb={w(2, 'thirty eight')} size={64} />
      <Two x={110} y={640} a="4 \times 15 \Rightarrow n = 3 \times 8" b={`4 \\times 15 \\Rightarrow n = 3 \\times 8 = ${tG('24')}`} sa={w(3, 'three times')} sb={w(3, 'twenty four')} size={64} />
      {struck.map((s, i) => (
        <Row key={s} x={1330} y={470 + i * 70} tex={`{\\color{${RED}}\\cancel{${s}}}`} start={w(3, 'no other') + i * 6} size={56} color={C.muted} />
      ))}
      <div style={{ position: 'absolute', left: 110, top: 735, ...fadeUp(useCurrentFrame(), w(4, 'three numbers')) }}>
        <div style={{ display: 'inline-block', background: OK, color: '#fff', borderRadius: 40, padding: '4px 50px', fontSize: 72, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>3 numbers: 24, 38, 59</div>
      </div>
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const w = (i: number, p: string, n = 0, k = 0) => wf(scene, i, p, n, k);
  return (
    <>
      <Card x={160} y={140} w={1600} h={260} start={w(0, 'divisor sum')} color={GRN} />
      <Say x={960} y={165} w={1500} start={w(0, 'divisor sum')} size={52} weight={900} align="center">Divisor sum target</Say>
      <Row x={960} y={255} center tex="\Rightarrow \text{ blocks } 1 + p + p^2 + \cdots \text{ that divide it}" start={w(0, 'find the')} size={60} />
      <Card x={160} y={450} w={1600} h={330} start={t(1, 0.05)} color={PUR} />
      <Say x={960} y={475} w={1500} start={t(1, 0.1)} size={52} weight={900} align="center">Multiply blocks to the target, each prime once</Say>
      <Chip x={620} y={650} v={3} kind="p" label="1+2" to={w(1, 'using')} start={w(1, 'using')} w={190} h={160} />
      <Chip x={900} y={650} v={3} kind="x" label="1+2" to={w(1, 'only')} start={w(1, 'only')} w={190} h={160} />
      <Row x={1180} y={620} tex={tR('p = 2 \\text{ twice}')} start={w(1, 'once')} size={56} />
      <SignOff start={t(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-formula': Formula,
  'sol1-blocks': Blocks,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find Them', <span key="t" style={{ color: RED }}>All</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36, width: '100%' }}>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={tG('72')} size={260} />
      </div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <ThumbTile bg="rgba(12,194,129,0.16)" bd={GRN} w={190}><Tex tex="1 + p" size={52} /></ThumbTile>
        <Tex tex="\times" size={60} />
        <ThumbTile bg="rgba(123,97,255,0.16)" bd={PUR} w={190}><Tex tex="1 + q" size={52} /></ThumbTile>
        <Tex tex="\times" size={60} />
        <ThumbTile bg="#fff" bd={SLATE} w={110}><span style={{ fontSize: 64, fontWeight: 900 }}>?</span></ThumbTile>
      </div>
    </div>
  </ThumbFrame>
);
const ThumbTile: React.FC<{ bg: string; bd: string; w: number; children: React.ReactNode }> = ({ bg, bd, w, children }) => (
  <div style={{ width: w, height: 120, boxSizing: 'border-box', background: bg, border: `6px solid ${bd}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>{children}</div>
);
