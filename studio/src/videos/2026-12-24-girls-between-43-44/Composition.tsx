import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { AMB, CHIME, Card, ChoiceRow, type Dot, GREY, GRN, HLine, MarkIcon, OK, Person, QBadge, RED, SLUG, Strip, TICK, Table, Tag, TexAt, type TRow, VIO, VLine, VX, cue, hx, vy } from './parts';

export { SLUG };

const T = String.raw;
const qStyle = { fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '18px 34px' } as const;
const WIN = { lo: 43, hi: 44, at: 0 }; // the window, already drawn
const NEVER = 1e6;

/** The question, word for word; the marks light up at the given frames. */
const Prompt: React.FC<{ more?: number; less?: number; small?: number }> = ({ more = NEVER, less = NEVER, small = NEVER }) => (
  <>
    In a class, the girls make up <Mark on={more}>more than 43%</Mark> but <Mark on={less}>less than 44%</Mark> of the students. What is the{' '}
    <Mark on={small}>smallest possible number of students</Mark> in the class?
  </>
);
const VariantPrompt: React.FC<{ more?: number; less?: number; small?: number }> = ({ more = NEVER, less = NEVER, small = NEVER }) => (
  <>
    In another class, <Mark on={more}>more than 46%</Mark> but <Mark on={less}>less than 47%</Mark> of the students play soccer. What is the <Mark on={small}>smallest possible number of students</Mark>?
  </>
);
const Students: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <div style={{ position: 'absolute', left: x - 150, top: y, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 800, color: OK, opacity: ease(useCurrentFrame(), start, 12) }}>students</div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = 70 * ease(f, cue(scene, 0, 'window') - 10, 18);
  return (
    <>
      <Strip x={260} y={165} start={0} />
      <QBadge x={1560} y={290} start={cue(scene, 0, 'how')} size={170} />
      <Stage>
        <line x1={360} y1={690} x2={1560} y2={690} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <rect x={960 - w} y={630} width={2 * w} height={120} rx={14} fill={C.violetSoft} stroke={VIO} strokeWidth={4} opacity={w > 0 ? 1 : 0} />
        {[-1, 1].map((d) => (
          <circle key={d} cx={960 + d * w} cy={690} r={18} fill={C.card} stroke={VIO} strokeWidth={7} opacity={w / 70} />
        ))}
      </Stage>
      <Tag x={960} y={530} start={cue(scene, 0, 'window')} center>
        percent window
      </Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={70} y={135} w={1780} start={0} style={qStyle}>
      <Prompt more={cue(scene, 1, 'more')} less={cue(scene, 1, 'less')} small={cue(scene, 2, 'smallest')} />
    </Card>
    <ChoiceRow x={130} y={370} start={4} said={['seven', 'sixteen', 'twenty-three', 'twenty-five', 'one'].map((w) => cue(scene, 3, w))} />
    <Strip x={130} y={540} s={0.95} start={6} />
    <QBadge x={1420} y={660} start={cue(scene, 2, 'what')} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const X = hx(42, 45);
  return (
    <>
      <Card x={70} y={130} w={1780} start={0} style={{ ...qStyle, padding: '10px 34px' }}>
        <Prompt small={cue(scene, 0, 'smallest')} />
      </Card>
      <ChoiceRow x={130} y={305} start={0} />
      <Strip x={1130} y={330} s={0.62} start={0} />
      <Card x={130} y={415} w={900} start={cue(scene, 0, 'girls')} color={GRN} style={{ textAlign: 'center', padding: '36px 20px', whiteSpace: 'nowrap' }}>
        <Tex tex={T`43\% < \dfrac{\text{girls}}{\text{students}} < 44\%`} size={52} />
      </Card>
      <HLine y={748} lo={42} hi={45} start={cue(scene, 0, 'lands')} band={{ lo: 43, hi: 44, at: cue(scene, 0, 'between') }} />
      <Tag x={X(43) - 130} y={640} start={cue(scene, 1, 'forty-three')} color={RED} center>
        43%: out
      </Tag>
      <Tag x={X(44) + 130} y={640} start={cue(scene, 1, 'forty-four')} color={RED} center>
        44%: out
      </Tag>
    </>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={135} w={1050} start={0} style={qStyle}>
      <Prompt />
    </Card>
    <ChoiceRow x={100} y={530} start={0} />
    <Strip x={100} y={660} s={0.72} start={0} />
    <QBadge x={1040} y={745} start={6} />
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={150} w={1050} start={0} style={qStyle}>
      <VariantPrompt />
    </Card>
    <Strip x={100} y={600} s={0.85} start={0} ball />
    <QBadge x={1140} y={710} start={6} />
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </>
);

// ---------- landmark ----------
const Landmark: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = hx(42, 46);
  const arrow = cue(scene, 2, 'more');
  const p = ease(f, arrow, 16);
  return (
    <>
      <Stage>
        {range(7).map((i) => (
          <Person key={i} x={150 + i * 82} y={195} s={1.1 * pop(f, cue(scene, 0, 'landmark') + i * 3)} color={i < 3 && f >= cue(scene, 0, 'three') ? GRN : GREY} />
        ))}
      </Stage>
      <TexAt x={750} y={122} tex={T`\dfrac{3}{7}`} start={cue(scene, 0, 'three')} size={46} />
      <TexAt x={960} y={122} tex={T`\vphantom{\dfrac{2}{7}}100 \div 7`} start={cue(scene, 1, 'one')} size={46} />
      <TexAt x={1215} y={122} tex={T`= 14\dfrac{2}{7}`} start={cue(scene, 1, 'fourteen')} size={46} />
      <TexAt x={960} y={248} tex={T`3 \times 14\dfrac{2}{7}`} start={cue(scene, 1, 'three')} size={46} />
      <TexAt x={1215} y={248} tex={T`= 42\dfrac{6}{7}\,\%`} start={cue(scene, 1, 'forty-two')} size={46} />
      <TexAt x={120} y={248} tex={T`\dfrac{\text{class}}{\text{girls}} = \dfrac{7}{3} = 2\dfrac{1}{3}`} start={cue(scene, 3, 'two')} size={46} />
      <TexAt x={120} y={374} tex={T`\text{more than } \dfrac{3}{7} \;\Rightarrow\; \text{class} < 2\dfrac{1}{3} \times \text{girls}`} start={cue(scene, 3, 'more')} size={46} color={VIO} />
      <TexAt x={120} y={500} tex={T`\dfrac{2}{3} > \dfrac{2}{4} > \dfrac{2}{5}`} start={cue(scene, 4, 'same')} size={46} />
      <Tag x={560} y={527} start={cue(scene, 4, 'same')} end={cue(scene, 4, 'test') - 8}>
        same girls, bigger class: smaller percent
      </Tag>
      <Tag x={560} y={527} start={cue(scene, 4, 'test')} end={at(scene, 5) - 6} color={GRN}>
        test the biggest class under the limit
      </Tag>
      <Tag x={560} y={527} start={cue(scene, 5, 'too')} color={AMB}>
        too high? smaller classes are higher still
      </Tag>
      <HLine y={748} lo={42} hi={46} start={0} band={WIN} dots={[{ v: 42 + 6 / 7, c: RED, at: cue(scene, 2, 'just'), label: "3/7", dx: -48 }]} />
      <Stage>
        <path d={`M${X(42.95)} 673 H${X(42.95) + 110 * p} m-22 -18 l22 18 l-22 18`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />
      </Stage>
      <div style={{ position: 'absolute', left: X(42.95) + 130, top: 640, fontSize: 48, fontWeight: 800, color: VIO, opacity: p }}>a bit more</div>
    </>
  );
};

// ---------- table + vertical number line ----------
const HEADS = ['girls', 'class under', 'biggest class', 'percent'];
const WIDTHS = [150, 300, 330, 310];
type Spec = { cells: string[]; cues: [string, number?][]; mark: string; v: number; h: number };
const SPEC: Spec[] = [
  { cells: ['1', T`2\dfrac{1}{3}`, '2', T`50\%`], cues: [['one'], ['two and'], ['two students'], ['fifty']], mark: 'too', v: 50, h: 114 },
  { cells: ['2', T`4\dfrac{2}{3}`, '4', T`50\%`], cues: [['two girls'], ['four and'], ['four students'], ['fifty']], mark: 'again', v: 50, h: 114 },
  { cells: ['3', '7', '6', T`50\%`], cues: [['three'], ['seven'], ['six'], ['fifty']], mark: 'once', v: 50, h: 62 },
  { cells: ['4', T`9\dfrac{1}{3}`, '9', T`44\dfrac{4}{9}\,\%`], cues: [['four'], ['nine and'], ['nine', 1], ['four ninths']], mark: 'so', v: 44 + 4 / 9, h: 114 },
  { cells: ['5', T`11\dfrac{2}{3}`, '11', T`> 45\%`], cues: [['five'], ['eleven and'], ['eleven', 1], ['more']], mark: 'percent', v: 45 + 5 / 11, h: 114 },
  { cells: ['6', '14', '13', T`> 46\%`], cues: [['six'], ['fourteen'], ['thirteen'], ['more']], mark: 'percent', v: 46 + 2 / 13, h: 62 },
];
const tableRows = (cueOf: (line: number, phrase: string, nth?: number) => number, flash?: [number, number]) => {
  const rows: TRow[] = SPEC.map((s, i) => ({ cells: s.cells, at: s.cues.map(([p, n]) => cueOf(i + 1, p, n)), res: cueOf(i + 1, s.mark, s.mark === 'so' ? 1 : 0), ok: false, h: s.h, flash }));
  const dots: Dot[] = SPEC.map((s, i) => ({ v: s.v, c: RED, at: rows[i].res }));
  return { rows, dots };
};

const TableScene: SceneComponent = ({ scene }) => {
  const { rows, dots } = tableRows((i, p, n) => cue(scene, i, p, n));
  return (
    <>
      <Table x={60} y={122} heads={HEADS} widths={WIDTHS} start={cue(scene, 0, 'table')} rows={rows} />
      <TexAt x={90} y={215} tex={T`0 \text{ girls} \to 0\%: \text{ too low}`} start={cue(scene, 0, 'zero')} end={at(scene, 1) - 8} color={RED} />
      <VLine lo={42} hi={51} start={0} band={WIN} dots={dots} />
      <Tag x={VX + 44} y={vy(42, 51)(44 + 4 / 9) - 36} start={cue(scene, 4, 'so', 1)} end={at(scene, 5, 0.3)} color={AMB}>
        so close!
      </Tag>
    </>
  );
};

const Smallest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { rows, dots } = tableRows(() => -60, [cue(scene, 1, 'table'), cue(scene, 1, 'so')]);
  const gone = cue(scene, 1, 'works') + 16; // the table leaves, the class comes in
  const add = cue(scene, 2, 'one');
  const slide = ease(f, add, 22);
  const reveal = cue(scene, 3, 'students') + 14; // chime after "students", before "Choice B"
  const up = ease(f, cue(scene, 1, 'even'), 16);
  const y15 = vy(42, 51)(100 * (7 / 15));
  const px = (i: number) => 130 + (i % 8) * 106;
  const py = (i: number) => 205 + Math.floor(i / 8) * 130;
  const oldDots = fadeTo(f, gone, 0);
  return (
    <>
      <Table x={60} y={122} heads={HEADS} widths={WIDTHS} start={-60} rows={rows} o={oldDots} />
      {f < gone + 6 ? (
        <VLine lo={42} hi={51} start={-60} band={{ ...WIN, at: -60 }} dots={[...dots, { v: 100 * (7 / 15), c: RED, at: cue(scene, 0, 'over') }]} />
      ) : (
        // zoomed in: the dot must sit clear of the hollow end at 44%
        <VLine lo={42} hi={45} start={gone + 6} band={{ ...WIN, at: gone + 6 }} dots={[{ v: 43.75, c: OK, at: cue(scene, 4, 'three'), label: T`43\dfrac{3}{4}\,\%` }]} />
      )}
      <Stage>
        <path d={`M${VX + 60} ${y15} v${-130 * up} m-20 24 l20 -24 l20 24`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={up * oldDots} />
      </Stage>
      <div style={{ position: 'absolute', left: VX + 95, top: y15 - 130, fontSize: 48, lineHeight: 1.15, fontWeight: 800, color: RED, opacity: up * oldDots }}>more<br />girls</div>
      <TexAt x={90} y={768} tex={T`7 \text{ girls, class} \le 15:`} start={cue(scene, 0, 'seven')} end={cue(scene, 1, 'so') - 4} size={48} />
      <TexAt x={640} y={768} tex={T`\text{at least } 7/15 > 46\%`} start={cue(scene, 0, 'at')} end={cue(scene, 1, 'so') - 4} size={48} color={RED} />
      <Tag x={90} y={768} start={cue(scene, 1, 'no')} end={gone} color={RED}>
        class of 15 or fewer: none
      </Tag>
      <Stage>
        {range(15).map((i) => (
          <Person key={i} x={px(i)} y={py(i)} s={1.25 * pop(f, gone + 6 + (i % 8))} color={i < 7 ? GRN : GREY} />
        ))}
        <Person x={px(15) + (1 - slide) * 260} y={py(15)} s={1.25} color={GREY} o={slide} />
      </Stage>
      <QBadge x={1160} y={260} start={cue(scene, 2, 'does')} end={reveal - 4} size={170} />
      <Confetti x={1160} y={260} start={reveal} seed={4} />
      <Answer x={1160} y={260} value="16" start={reveal} chime={CHIME} />
      <Students x={1160} y={385} start={reveal} />
      <TexAt x={90} y={470} tex={T`\vphantom{\dfrac{1}{4}}100 \div 16`} start={cue(scene, 4, 'one')} />
      <TexAt x={390} y={470} tex={T`= 6\dfrac{1}{4}`} start={cue(scene, 4, 'six')} />
      <TexAt x={690} y={470} tex={T`7 \times 6\dfrac{1}{4}`} start={cue(scene, 4, 'seven')} />
      <TexAt x={940} y={470} tex={T`= 43\dfrac{3}{4}\,\%`} start={cue(scene, 4, 'forty-three')} color={OK} />
      <ChoiceRow x={90} y={680} start={gone + 6} lit={1} litAt={cue(scene, 3, 'choice')} />
    </>
  );
};

// ---------- Solution 2: mix ----------
const GW = 560;
const GY = 130;
const GX = [60, 680, 1300];
/** Centre of icon i in the card with left edge x (n icons, `cols` per row, `sp` apart). */
const spot = (x: number, i: number, n: number, cols: number, sp: number): [number, number] => {
  const inRow = Math.min(cols, n - Math.floor(i / cols) * cols);
  return [x + GW / 2 + ((i % cols) - (inRow - 1) / 2) * sp, GY + 106 + Math.floor(i / cols) * 66];
};
const Group: React.FC<{ x: number; start: number; title: string; color?: string; children?: React.ReactNode }> = ({ x, start, title, color, children }) => (
  <Card x={x} y={GY} w={GW} start={start} color={color ?? C.card} style={{ height: 420, padding: 0, textAlign: 'center' }}>
    <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: '66px' }}>{title}</div>
    {children}
  </Card>
);
const MixScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = cue(scene, 1, 'three');
  const c2 = cue(scene, 2, 'four');
  const merge = cue(scene, 3, 'together') - 8;
  const p = ease(f, merge, 40);
  const inside = cue(scene, 4, 'inside');
  const L = range(7).map((i) => ({ p: spot(GX[0], i, 7, 5, 92), girl: i < 3, at: c1 }));
  const R = range(9).map((i) => ({ p: spot(GX[2], i, 9, 5, 92), girl: i < 4, at: c2 }));
  const all = [...L, ...R];
  const order = [...all.filter((a) => a.girl), ...all.filter((a) => !a.girl)];
  return (
    <>
      <Group x={GX[0]} start={cue(scene, 0, 'two')} title="group 1" />
      <Group x={GX[2]} start={cue(scene, 0, 'two') + 10} title="group 2" />
      <Group x={GX[1]} start={cue(scene, 3, 'put')} title="together" color={f >= inside ? OK : undefined} />
      <TexAt x={GX[0] + GW / 2} y={GY + 212} tex={T`\dfrac{3}{7} < 43\%`} start={c1} size={44} center />
      <TexAt x={GX[2] + GW / 2} y={GY + 212} tex={T`\dfrac{4}{9} > 44\%`} start={c2} size={44} center />
      <Tag x={GX[0] + GW / 2} y={GY + 336} start={cue(scene, 1, 'too')} color={C.blue} center>a bit too low</Tag>
      <Tag x={GX[2] + GW / 2} y={GY + 336} start={cue(scene, 2, 'too')} color={RED} center>a bit too high</Tag>
      <TexAt x={GX[1] + 110} y={GY + 212} tex={T`\dfrac{3+4}{7+9}`} start={cue(scene, 3, 'add')} size={44} />
      <TexAt x={GX[1] + 310} y={GY + 212} tex={T`= \dfrac{7}{16}`} start={cue(scene, 3, 'seven')} size={44} />
      <Tag x={GX[1] + GW / 2} y={GY + 336} start={inside} color={OK} center>in the window!</Tag>
      <Stage>
        {all.map((a, i) => (
          <Person key={i} x={a.p[0]} y={a.p[1]} s={0.85 * pop(f, a.at + i % 9)} color={a.girl ? GRN : GREY} o={1 - 0.6 * p} />
        ))}
        {p > 0 && order.map((a, i) => {
          const [x, y] = spot(GX[1], i, 16, 8, 64);
          return <Person key={i} x={a.p[0] + (x - a.p[0]) * p} y={a.p[1] + (y - a.p[1]) * p} s={0.85} color={a.girl ? GRN : GREY} />;
        })}
      </Stage>
      <Tag x={90} y={560} start={cue(scene, 5, 'find')} color={GRN}>mixing finds one fast</Tag>
      <Tag x={800} y={560} start={cue(scene, 5, 'table')}>the table proves it’s the smallest</Tag>
      <HLine
        y={748}
        lo={42}
        hi={46}
        start={0}
        band={WIN}
        dots={[
          { v: 42 + 6 / 7, c: C.blue, at: cue(scene, 1, 'under'), label: '3/7' },
          { v: 44 + 4 / 9, c: RED, at: cue(scene, 2, 'over'), label: '4/9' },
          { v: 43.75, c: OK, at: inside, label: '7/16' },
        ]}
      />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; i: number; val: string; start: number; kind: 'no' | 'but'; mark: number; children: React.ReactNode }> = ({ x, y, i, val, start, kind, mark, children }) => (
  <Card x={x} y={y} w={880} start={start} color={kind === 'but' ? AMB : RED} style={{ height: 236, padding: 0 }}>
    <div style={{ position: 'absolute', left: 10, top: 16, width: 190, textAlign: 'center' }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: C.muted, lineHeight: 1.1 }}>{'ABCDE'[i]}</div>
      <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1.1 }}>{val}</div>
    </div>
    {children}
    <div style={{ position: 'absolute', right: 22, bottom: 14, height: 54, opacity: ease(useCurrentFrame(), mark, 10) }}>
      <MarkIcon kind={kind} />
    </div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fail = cue(scene, 5, 'fails');
  return (
    <>
      <TrapCard x={60} y={125} i={0} val="7" start={at(scene, 0)} kind="no" mark={cue(scene, 1, "can't")}>
        <TexAt x={215} y={16} tex={T`\dfrac{3}{7} = 42\dfrac{6}{7}\,\%`} start={cue(scene, 0, 'three')} size={46} />
        <TexAt x={600} y={16} tex={T`\dfrac{4}{7} > 50\%`} start={cue(scene, 1, 'four')} size={46} />
        <Tag x={215} y={146} start={cue(scene, 0, "isn't")} color={RED}>not more than 43%</Tag>
      </TrapCard>
      <TrapCard x={980} y={125} i={2} val="23" start={at(scene, 2)} kind="but" mark={cue(scene, 2, 'but')}>
        <TexAt x={215} y={16} tex={T`\dfrac{10}{23}`} start={cue(scene, 2, 'ten')} size={46} />
        <TexAt x={420} y={44} tex={T`16 < 23`} start={cue(scene, 2, 'smaller')} />
        <Tag x={215} y={146} start={cue(scene, 2, 'but')} color={AMB}>works, but…</Tag>
      </TrapCard>
      <TrapCard x={60} y={378} i={3} val="25" start={at(scene, 3)} kind="no" mark={cue(scene, 3, 'need')}>
        <TexAt x={215} y={16} tex={T`\dfrac{11}{25}`} start={cue(scene, 3, 'eleven')} size={46} />
        <TexAt x={308} y={16} tex={T`\vphantom{\dfrac{11}{25}} = 44\%`} start={cue(scene, 3, 'exactly')} size={46} />
        <Tag x={215} y={146} start={cue(scene, 3, 'edge')} color={RED}>on the edge: out</Tag>
      </TrapCard>
      <TrapCard x={980} y={378} i={4} val="100" start={at(scene, 4)} kind="no" mark={fail}>
        <div style={{ position: 'absolute', left: 215, top: 10, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 4, 'percent')) }}>
          % needs 100 students?
          <div style={{ position: 'absolute', left: 0, top: 34, height: 6, borderRadius: 3, background: RED, width: `${100 * ease(f, fail, 14)}%` }} />
        </div>
        <TexAt x={215} y={74} tex={T`43 < \text{girls} < 44`} start={cue(scene, 5, 'between')} size={48} />
        <Tag x={215} y={150} start={cue(scene, 5, 'there')} color={RED}>no whole number</Tag>
      </TrapCard>
      <HLine
        y={748}
        lo={42}
        hi={46}
        start={0}
        band={WIN}
        dots={[
          { v: 42 + 6 / 7, c: RED, at: cue(scene, 0, 'three') + 6, label: T`\mathbf{A}` },
          { v: 1000 / 23, c: AMB, at: cue(scene, 2, 'ten') + 6, label: T`\mathbf{C}` },
          { v: 44, c: RED, at: cue(scene, 3, 'exactly'), label: T`\mathbf{D}` },
        ]}
      />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={130} y={135} w={1660} start={0} color={VIO} style={qStyle}>
      <VariantPrompt more={cue(scene, 0, 'more')} less={cue(scene, 0, 'less')} small={cue(scene, 1, 'smallest')} />
    </Card>
    <Strip x={260} y={410} s={0.95} start={4} ball />
    <QBadge x={1540} y={530} start={cue(scene, 1, 'number')} />
    <HLine y={760} lo={45} hi={48} start={0} band={{ lo: 46, hi: 47, at: cue(scene, 0, 'forty-seven') }} />
  </>
);

// ---------- variant answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  const reveal = c(5, 'thirteen');
  const badge = c(5, 'students') + 14; // chime after the spoken answer
  const row = (cells: string[], a: number[], h = 72, ok = false): TRow => ({ cells, at: a, res: a[2] + 10, ok, h });
  const rows = [
    row(['1', '3', T`\approx 33\%`], [c(1, 'one'), c(1, 'three'), c(1, 'about')]),
    row(['2', '5', T`= 40\%`], [c(1, 'two'), c(1, 'five'), c(1, 'forty')]),
    row(['3', '7', T`\approx 43\%`], [c(2, 'three'), c(2, 'seven'), c(2, 'about')]),
    row(['4', '9', T`\approx 44\%`], [c(2, 'four'), c(2, 'nine'), c(2, 'about', 1)]),
    row(['5', '11', T`= 45\dfrac{5}{11}\,\%`], [c(3, 'five'), c(3, 'eleven'), c(3, 'forty-five')], 114),
    row(['6', f < reveal ? '{?}' : '13', T`= 46\dfrac{2}{13}\,\%`], [c(4, 'six'), c(4, 'six') + 4, c(6, 'forty-six')], 114, true),
  ];
  const zoom = at(scene, 4); // 45% to 47%, so the 6/13 dot sits clear of the hollow end at 46%
  const near = f >= zoom;
  return (
    <>
      <TexAt x={90} y={135} tex={T`\text{class} > 2 \times \text{players}`} start={c(0, 'more')} end={c(0, 'try') - 6} />
      <TexAt x={90} y={135} tex={T`\text{try: class} = 2 \times \text{players} + 1`} start={c(0, 'try')} color={VIO} />
      <Table x={60} y={222} heads={['players', 'class', 'percent']} widths={[230, 210, 390]} start={c(0, 'double', 1)} rows={rows} />
      <VLine
        lo={near ? 45 : 40}
        hi={near ? 47 : 50}
        start={near ? zoom : 0}
        band={{ lo: 46, hi: 47, at: near ? zoom : 6 }}
        dots={[40, 300 / 7, 400 / 9, 500 / 11].map((v, i): Dot => ({ v, c: RED, at: rows[i + 1].res })).filter((d) => !near || d.v > 45).concat({ v: 600 / 13, c: OK, at: rows[5].res, label: T`\dfrac{6}{13}` })}
      />
      <Card x={990} y={560} w={390} start={c(3, 'bigger')} end={at(scene, 4)} color={RED} style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, lineHeight: 1.25 }}>
        bigger class:
        <br />
        even lower
      </Card>
      <Confetti x={1180} y={330} start={badge} seed={9} />
      <Answer x={1180} y={330} value="13" start={badge} chime={CHIME} />
      <Students x={1180} y={455} start={badge} />
      <Card x={990} y={560} w={390} start={c(6, 'smaller')} color={VIO} style={{ textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.2, padding: '12px 10px' }}>
        smaller class:
        <div style={{ opacity: ease(f, c(6, 'six', 1), 12) }}>
          <Tex tex={T`\dfrac{6}{12} = 50\%`} size={48} />
          <div>or higher</div>
        </div>
      </Card>
    </>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; icon: React.ReactNode; children: React.ReactNode }> = ({ y, start, icon, children }) => (
  <div style={{ position: 'absolute', left: 260, top: y, width: 1400, height: 240, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 50, padding: '0 50px', ...fadeUp(useCurrentFrame(), start) }}>
    {icon}
    <div style={{ fontSize: 60, fontWeight: 800 }}>{children}</div>
  </div>
);
const Recap: SceneComponent = ({ scene }) => (
  <>
    <RecapRow
      y={190}
      start={cue(scene, 0, 'go')}
      icon={
        <svg width={280} height={140} viewBox="0 0 280 140">
          <Person x={45} y={78} s={1.3} color={GREY} />
          <Person x={125} y={78} s={1.3} color={GRN} />
          <path d="M190 72 H250 M220 42 V102" stroke={VIO} strokeWidth={12} strokeLinecap="round" />
        </svg>
      }
    >
      Go up one person at a time.
    </RecapRow>
    <RecapRow
      y={490}
      start={cue(scene, 0, 'check')}
      icon={
        <svg width={280} height={140} viewBox="0 0 280 140">
          <line x1={10} y1={70} x2={270} y2={70} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <rect x={85} y={25} width={110} height={90} rx={10} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
          {[85, 195].map((x) => <circle key={x} cx={x} cy={70} r={15} fill={C.card} stroke={VIO} strokeWidth={7} />)}
        </svg>
      }
    >
      Check both edges of the window.
    </RecapRow>
    <SignOff start={at(scene, 1)} text="Happy hunting!" />
  </>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  landmark: Landmark,
  table: TableScene,
  smallest: Smallest,
  mix: MixScene,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: the window with hollow ends, "some class" fading out, a big "?" (never a class size) ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Squeezed', <span key="h" style={{ color: RED }}>In!</span>]}>
    <svg viewBox="0 0 660 620" style={{ width: '100%', height: '100%' }} fontFamily="Nunito, sans-serif" fontWeight={900} textAnchor="middle">
      <line x1={20} y1={170} x2={640} y2={170} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <rect x={190} y={90} width={280} height={160} rx={20} fill={C.violetSoft} stroke={VIO} strokeWidth={7} />
      {[190, 470].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={170} r={26} fill="#fff" stroke={VIO} strokeWidth={12} />
          <text x={x} y={335} fontSize={84} fill={VIO}>{43 + i}%</text>
        </g>
      ))}
      {range(10).map((i) => (
        <Person key={i} x={60 + (i % 5) * 90} y={435 + Math.floor(i / 5) * 115} s={1.2} color={[0, 2, 6, 8].includes(i) ? GRN : GREY} o={[1, 1, 0.8, 0.5, 0.2][i % 5]} />
      ))}
      <circle cx={560} cy={490} r={92} fill={VIO} />
      <text x={560} y={537} fontSize={134} fill="#fff">?</text>
    </svg>
  </ThumbFrame>
);
