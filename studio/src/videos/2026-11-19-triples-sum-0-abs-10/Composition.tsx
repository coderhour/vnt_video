import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import { Badge, Card, ChoiceRow, Chime, ERR, Eq, Fade, INK, MarkIcon, NEG, OK, Pieces, POS, Rules, SLUG, Say, Slot, Strike, Sv, TICK, Tag, Team, Tile, W, ZERO, endV, segStart, win } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const MINUS = '−';

/** The bench: a gray circle holding the zero. */
const Bench: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x - 95, top: y - 95, width: 190, height: 190, borderRadius: '50%', border: `6px dashed ${ZERO}`, background: 'rgba(154,160,166,0.14)', color: ZERO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, opacity: o, transform: `scale(${0.9 + 0.1 * o})` }}>
      0
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t = W(scene, 0, 'How many');
  return (
    <Bg>
      <Rules x={960} y1={250} y2={410} size={96} />
      <Tag x={960} y={610} start={t} color={NEG} size={92} center>
        ?
      </Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Say x={960} y={140} start={-10} center size={56} weight={800}>
      Ordered triples of integers (a, b, c)
    </Say>
    <Rules x={960} y1={250} y2={410} size={96} m1={W(scene, 1, 'a plus b')} m2={W(scene, 2, 'the absolute')} />
    <ChoiceRow
      x={960}
      y={620}
      size={58}
      start={-10}
      pulse={[W(scene, 3, 'twelve'), W(scene, 3, 'eighteen'), W(scene, 3, 'twenty-four'), W(scene, 3, 'thirty, and'), W(scene, 3, 'thirty-six')]}
    />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tFar = W(scene, 0, 'how far');
  const tBr = W(scene, 0, 'from zero');
  const tSize = W(scene, 0, 'The size');
  const br = ease(f, tBr, 18);
  const tEnd = W(scene, 1, 'Integers');
  return (
    <Bg>
      <Fade a={-10} b={tEnd}>
        <Card x={600} y={150} w={720} start={W(scene, 0, 'Absolute value')} style={{ textAlign: 'center' }}>
          <Tex tex={'|x| = \\text{size of } x'} size={56} />
        </Card>
        <Sv>
          <g stroke={INK} strokeWidth={6} strokeLinecap="round">
            <line x1={440} y1={450} x2={1480} y2={450} />
            {range(11).map((i) => (
              <line key={i} x1={460 + i * 100} y1={436} x2={460 + i * 100} y2={464} strokeWidth={5} />
            ))}
          </g>
          <circle cx={660} cy={450} r={22} fill={NEG} opacity={ease(f, tFar, 10)} />
          <path d={`M660 390 V366 H${660 + 300 * br} V390`} stroke={NEG} strokeWidth={8} fill="none" strokeLinecap="round" opacity={br > 0 ? 1 : 0} />
        </Sv>
        <Say x={960} y={475} start={-10} center size={48} color={INK}>0</Say>
        <Say x={660} y={475} start={tFar} center size={48} color={NEG}>{`${MINUS}3`}</Say>
        <Say x={810} y={290} start={tSize} center size={56} color={NEG}>size 3</Say>
        <Eq x={1330} y={290} start={tSize + 8} center tex={'|{-3}| = 3'} size={72} />
      </Fade>
      <Eq x={960} y={200} start={tEnd} end={W(scene, 2, 'So the')} center tex={'\\ldots,\\ -2,\\ -1,\\ 0,\\ 1,\\ 2,\\ \\ldots'} size={60} />
      <Fade a={W(scene, 1, 'Ordered')} b={W(scene, 2, 'So the')}>
        <Card x={170} y={400} w={620} start={W(scene, 1, 'Ordered')} style={{ textAlign: 'center' }}>
          <Tex tex={'(5,\\ -2,\\ -3)'} size={68} />
        </Card>
        <Say x={960} y={405} start={W(scene, 1, 'differs')} center size={110} color={ERR}>≠</Say>
        <Card x={1130} y={400} w={620} start={W(scene, 1, 'differs')} style={{ textAlign: 'center' }}>
          <Tex tex={'(-2,\\ 5,\\ -3)'} size={68} />
        </Card>
      </Fade>
      <Say x={310} y={330} start={W(scene, 2, 'numbers')} size={54} color={POS}>numbers</Say>
      <Eq x={640} y={310} start={W(scene, 2, 'numbers')} tex={'a + b + c = 0'} size={72} />
      <Say x={310} y={490} start={W(scene, 2, 'sizes')} size={54} color={NEG}>sizes</Say>
      <Eq x={640} y={470} start={W(scene, 2, 'sizes')} tex={'|a| + |b| + |c| = 10'} size={72} />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Rules x={620} y1={250} y2={400} size={78} start={-10} />
    <ChoiceRow x={90} y={600} size={50} center={false} start={-10} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: two teams ----------
const S1T: SceneComponent = ({ scene }) => {
  const tBox = W(scene, 0, 'two teams');
  const tPos = W(scene, 0, 'positives');
  const tNeg = W(scene, 0, 'negatives');
  const tL2 = at(scene, 2, 0);
  const tL3 = W(scene, 3, 'Those');
  const fiveSplit = W(scene, 3, 'each one');
  const f = useCurrentFrame();
  const barP = ease(f, W(scene, 3, 'whole ten'), 22);
  const split = ease(f, fiveSplit, 10);
  const cell = (i: number) => {
    const col = i < 5 ? POS : NEG;
    return (
      <div key={i} style={{ position: 'absolute', left: 480 + i * 96, top: 560, width: 92, height: 84, borderRadius: 14, background: split > 0.02 ? col : '#c4cad6', opacity: split > 0.02 ? 0.55 + 0.45 * split : 1, display: i / 10 < barP ? 'block' : 'none' }} />
    );
  };
  return (
    <Bg>
      <Team x={120} y={230} w={560} h={210} color={POS} label="Positives" start={tBox} />
      <Team x={740} y={230} w={560} h={210} color={NEG} label="Negatives" start={tBox + 6} />
      <Tile v="5" color={POS} x={330} y={285} start={tPos} />
      <Tile v={`${MINUS}2`} color={NEG} x={850} y={285} start={tNeg} />
      <Tile v={`${MINUS}3`} color={NEG} x={1000} y={285} start={tNeg + 6} />
      <Bench x={1570} y={335} start={at(scene, 1, 0)} />
      <Say x={1570} y={450} start={W(scene, 1, 'It adds')} center size={44} color={ZERO}>adds nothing</Say>
      <Eq x={960} y={500} start={W(scene, 2, 'add to zero')} end={tL3} center tex={'5 + (-2) + (-3) = 0'} size={66} />
      <Say x={960} y={600} start={W(scene, 2, 'Their totals')} end={tL3} center size={46}>positive total and negative total: same size</Say>
      {range(10).map(cell)}
      <Eq x={960} y={670} start={fiveSplit} center tex={'10 = 5 + 5'} size={72} />
      <Say x={390} y={455} start={at(scene, 4, 0.05)} center size={44} color={POS}>positives add to 5</Say>
      <Say x={1020} y={455} start={W(scene, 4, 'the negatives')} center size={44} color={NEG}>{`negatives add to ${MINUS}5`}</Say>
    </Bg>
  );
};

// ---------- sol1-zero ----------
const ORDERS = ['(5,\\ -5,\\ 0)', '(5,\\ 0,\\ -5)', '(-5,\\ 5,\\ 0)', '(-5,\\ 0,\\ 5)', '(0,\\ 5,\\ -5)', '(0,\\ -5,\\ 5)'];
const S1Z: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tQ = W(scene, 0, 'Two zeros');
  const tT = W(scene, 0, 'zero too');
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const sw = ease(f, tT, 10);
  const orderT = (k: number) => W(scene, 3, 'Five,') + 6 + k * 15;
  return (
    <Bg>
      {/* L0-L1: two zeros force a third */}
      <Fade a={-10} b={l2}>
        <div style={{ position: 'absolute', left: 960, top: 190, transform: 'translateX(-50%)', opacity: win(f, tQ) * (1 - sw), whiteSpace: 'nowrap' }}>
          <Tex tex={'(0,\\ 0,\\ ?)'} size={100} />
        </div>
        <Eq x={960} y={190} start={tT} center tex={'(0,\\ 0,\\ 0)'} size={100} strike={W(scene, 1, 'not ten')} />
        <Eq x={960} y={350} start={W(scene, 1, 'sizes add')} center tex={'|0| + |0| + |0| = 0 \\neq 10'} size={72} strike={W(scene, 1, 'not ten')} />
        <Tag x={960} y={530} start={W(scene, 1, 'So a triple')} center size={60} color={NEG}>one zero, or none</Tag>
      </Fade>
      {/* L2: case 1 */}
      <Say x={960} y={165} start={l2} center size={62} weight={900} color={INK}>Case 1: one zero</Say>
      <Team x={160} y={320} w={440} h={210} color={POS} label="Positives" start={l2 + 4} end={l3 + 20} />
      <Team x={660} y={320} w={440} h={210} color={NEG} label="Negatives" start={l2 + 10} end={l3 + 20} />
      <Tile v="5" color={POS} x={328} y={375} start={W(scene, 2, 'five and')} end={l3 + 20} />
      <Tile v={`${MINUS}5`} color={NEG} x={828} y={375} start={W(scene, 2, 'negative five.')} end={l3 + 20} />
      <Bench x={1380} y={425} start={l2 + 14} end={l3 + 20} />
      {/* L3: the six orders */}
      {ORDERS.map((t, k) => (
        <Eq key={k} x={k < 3 ? 230 : 800} y={260 + (k % 3) * 100} start={orderT(k)} tex={t} size={62} />
      ))}
      <Pieces
        x={1250}
        y={300}
        size={70}
        items={[
          ['3', W(scene, 3, 'Three choices')],
          ['\\times', W(scene, 3, 'two for')],
          ['2', W(scene, 3, 'two for')],
          ['\\times', W(scene, 3, 'one left')],
          ['1', W(scene, 3, 'one left')],
          ['=', W(scene, 3, 'Six!')],
          ['6', W(scene, 3, 'Six!')],
        ]}
        gap={18}
      />
      <Badge x={1500} y={560} r={95} start={W(scene, 3, 'Six!', 4)} text="6" />
    </Bg>
  );
};

// ---------- sol1-nozero ----------
const S1N: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const tFlip = W(scene, 4, 'flip every');
  const pairs: [string, number, number, number][] = [
    ['(-1,\\ -4)', 700, 560, W(scene, 2, 'negative one')],
    ['(-2,\\ -3)', 700, 650, W(scene, 2, 'negative two')],
    ['(-4,\\ -1)', 1020, 560, W(scene, 3, 'Each pair') + 6],
    ['(-3,\\ -2)', 1020, 650, W(scene, 3, 'Each pair') + 14],
  ];
  // the 5 steps through the three spots
  const spots = [1440, 1570, 1700];
  const tS = [W(scene, 3, 'five can'), W(scene, 3, 'any of'), W(scene, 3, 'three spots')];
  const sIdx = f >= tS[2] ? 2 : f >= tS[1] ? 1 : 0;
  const tTot = W(scene, 5, 'Six');
  const tThirty = segStart(scene, 5, 2, -2);
  return (
    <Bg>
      {/* L5 is a fresh composition; everything else fades out at its start */}
      <Fade a={-10} b={l5}>
        <Say x={960} y={165} start={-10} center size={62} weight={900} color={INK}>Case 2: no zeros</Say>
        <Fade a={-10} b={l1}>
          <Eq x={960} y={250} start={W(scene, 0, 'All three')} center tex={'(1,\\ 2,\\ 7)'} size={72} strike={W(scene, 0, 'never add')} />
          <Eq x={960} y={350} start={W(scene, 0, 'never add')} center tex={'1 + 2 + 7 = 10 \\neq 0'} size={52} color={ERR} />
        </Fade>
        <Team x={160} y={320} w={500} h={200} color={POS} label="Positives" start={l1 + 2} />
        <Team x={720} y={320} w={500} h={200} color={NEG} label="Negatives" start={l1 + 8} />
        {/* before the flip: lonely positive 5 + two blank spots */}
        <Fade a={-10} b={tFlip}>
          <Tile v="5" color={POS} x={358} y={372} start={W(scene, 1, 'It carries')} />
          <Slot x={810} y={372} start={W(scene, 1, 'alone') + 4} />
          <Slot x={960} y={372} start={W(scene, 1, 'alone') + 8} />
        </Fade>
        {/* after the flip: lonely negative 5 + two blank spots */}
        <Fade a={tFlip} b={l5}>
          <Slot x={310} y={372} start={-10} />
          <Slot x={460} y={372} start={-10} />
          <Tile v={`${MINUS}5`} color={NEG} x={918} y={372} start={tFlip} />
        </Fade>
        {pairs.map(([t, x, y, s], i) => (
          <Eq key={i} x={x} y={y} start={s} end={tFlip} tex={t} size={58} />
        ))}
        <Tag x={1350} y={600} start={W(scene, 3, 'four pairs')} end={tFlip} color={NEG} size={46}>4 pairs</Tag>
        {/* three spots, the 5 steps through them */}
        {spots.map((x, i) => (
          <Slot key={i} x={x} y={330} start={W(scene, 3, 'The five')} end={l4 + 40} />
        ))}
        <Tile v="5" color={POS} x={spots[0]} y={330} start={tS[0]} end={tS[1]} />
        <Tile v="5" color={POS} x={spots[1]} y={330} start={tS[1]} end={tS[2]} />
        <Tile v="5" color={POS} x={spots[2]} y={330} start={tS[2]} end={l4 + 40} />
        <Pieces
          x={960}
          y={720}
          center
          size={72}
          items={[
            ['4', W(scene, 4, 'Four times')],
            ['\\times', W(scene, 4, 'times three')],
            ['3', W(scene, 4, 'three is')],
            ['=', W(scene, 4, 'is twelve')],
            ['12', W(scene, 4, 'twelve.')],
          ]}
        />
        <Tag x={1400} y={725} start={W(scene, 4, 'twelve more')} color={NEG} size={46}>12 more</Tag>
      </Fade>
      {/* L5: total */}
      <Fade a={l5}>
        {tTot > 0 && (
          <Pieces
            x={960}
            y={230}
            center
            size={104}
            gap={26}
            lastColor={OK}
            items={[
              ['6', tTot],
              ['+', W(scene, 5, 'plus twelve plus')],
              ['12', W(scene, 5, 'twelve plus')],
              ['+', W(scene, 5, 'plus twelve is')],
              ['12', W(scene, 5, 'twelve is')],
              ['=', tThirty - 10],
              ['30', tThirty],
            ]}
          />
        )}
        <Confetti x={1190} y={640} start={segStart(scene, 5, 3)} seed={5} />
        <ChoiceRow x={960} y={520} size={64} start={at(scene, 5, 0.1)} hi={3} hiAt={segStart(scene, 5, 3)} />
        <MarkIcon ok x={1490} y={534} size={60} start={segStart(scene, 5, 3) + 4} />
      </Fade>
      <Chime at={endV(scene, 5)} />
    </Bg>
  );
};

// ---------- Solution 2: the hexagon ----------
const HX = (a: number) => 480 + 52 * a;
const HY = (b: number) => 470 - 52 * b;
const CORN: [number, number][] = [[5, 0], [0, 5], [-5, 5], [-5, 0], [0, -5], [5, -5]];
const CLK: [number, number][] = [[5, 0], [5, -5], [0, -5], [-5, 0], [-5, 5], [0, 5]];
const sideDots = (k: number): [number, number][] => {
  const [x0, y0] = CLK[k];
  const [x1, y1] = CLK[(k + 1) % 6];
  return range(5).map((i) => [x0 + ((x1 - x0) / 5) * i, y0 + ((y1 - y0) / 5) * i]);
};
const SIDE_COL = ['#3c83f6', '#f59f0a', '#ec4899', '#14b8a6', '#7b61ff', '#0cc281'];
const tr = (a: number, b: number) => `(${a},\\ ${b},\\ ${-(a + b)})`;

const Dot: React.FC<{ a: number; b: number; start: number; color: string; r?: number; ring?: boolean }> = ({ a, b, start, color, r = 10, ring }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  if (p <= 0) return null;
  return ring ? (
    <g opacity={p}>
      <circle cx={HX(a)} cy={HY(b)} r={r + 6} fill="none" stroke={color} strokeWidth={6} />
      <circle cx={HX(a)} cy={HY(b)} r={r - 2} fill={color} />
    </g>
  ) : (
    <circle cx={HX(a)} cy={HY(b)} r={r * (0.5 + 0.5 * p)} fill={color} opacity={p} />
  );
};

const LAB: { p: [number, number]; al: 'l' | 'c'; dx: number; dy: number }[] = [
  { p: [5, 0], al: 'l', dx: 26, dy: -32 },
  { p: [0, 5], al: 'l', dx: 22, dy: -70 },
  { p: [-5, 5], al: 'c', dx: 0, dy: -78 },
  { p: [-5, 0], al: 'l', dx: -210, dy: -70 },
  { p: [0, -5], al: 'c', dx: 0, dy: 26 },
  { p: [5, -5], al: 'l', dx: 26, dy: -32 },
];

const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const l6 = at(scene, 6, 0);
  const tCorner = (k: number) => W(scene, 2, 'zero triples') + k * 8;
  const tHex = W(scene, 2, 'a hexagon');
  const hexP = ease(f, tHex, 40);
  // L3: the marker steps down the right side, 6 positions
  const t3 = W(scene, 3, 'while');
  const t3e = W(scene, 3, 'one step') + 24;
  const stepLen = (t3e - t3) / 6;
  const k3 = Math.max(0, Math.min(5, Math.floor((f - t3) / stepLen)));
  const show3 = f >= t3 && f < l4 + 6;
  const l4dots = range(5).map((i) => W(scene, 4, 'five new') + i * 7);
  const l5t = (k: number) => W(scene, 5, 'Six sides') + 4 + k * 14;
  const hex6 = [[6, 0], [0, 6], [-6, 6], [-6, 0], [0, -6], [6, -6]] as [number, number][];
  const tBig = W(scene, 6, 'numbers grow');
  const bigP = ease(f, tBig, 36);
  return (
    <Bg>
      <Eq x={900} y={170} start={at(scene, 0, 0.1)} tex={'c = -(a + b)'} size={74} />
      <Eq x={900} y={300} start={W(scene, 0, 'whatever')} tex={'a = 5,\\ \\ b = -2\\ \\ \\to\\ \\ c = -3'} size={62} />
      <Fade a={l1} >
        <Sv>
          {range(13).flatMap((i) => range(13).map((j) => <circle key={`${i}-${j}`} cx={HX(i - 6)} cy={HY(j - 6)} r={5} fill="#cdd2de" />))}
          <g stroke={INK} strokeWidth={4} strokeLinecap="round" fill={INK}>
            <line x1={120} y1={470} x2={832} y2={470} />
            <path d="M840 470 l-18 -10 v20 z" stroke="none" />
            <line x1={480} y1={800} x2={480} y2={140} />
            <path d="M480 132 l-10 18 h20 z" stroke="none" />
          </g>
          <text x={860} y={482} fontSize={48} fontWeight={800} fill={INK}>a</text>
          <text x={425} y={150} fontSize={48} fontWeight={800} fill={INK}>b</text>
          {/* the example dot (5, -2) */}
          <Dot a={5} b={-2} start={W(scene, 1, 'a steps')} color={NEG} r={13} ring />
          {/* corners */}
          {CORN.map(([a, b], k) => <Dot key={k} a={a} b={b} start={tCorner(k)} color={POS} r={13} ring />)}
          <path
            d={`M${CORN.map(([a, b]) => `${HX(a)} ${HY(b)}`).join(' L')} Z`}
            fill="none"
            stroke={POS}
            strokeWidth={7}
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - hexP}
            opacity={hexP > 0 ? 1 : 0}
          />
          {/* the bigger hexagon, outline only */}
          <path
            d={`M${hex6.map(([a, b]) => `${HX(a)} ${HY(b)}`).join(' L')} Z`}
            fill="none"
            stroke={NEG}
            strokeWidth={6}
            strokeDasharray="14 12"
            strokeLinejoin="round"
            opacity={bigP * 0.9}
          />
          {/* L3 trail and marker */}
          {show3 && (
            <g opacity={ease(f, t3 - 4, 6) * (1 - ease(f, l4 - 4, 8))}>
              <line x1={HX(5)} y1={HY(0)} x2={HX(5)} y2={HY(-k3)} stroke="#f59f0a" strokeWidth={8} strokeLinecap="round" />
              <circle cx={HX(5)} cy={HY(-k3)} r={17} fill="#f59f0a" />
            </g>
          )}
          {/* L4: five new dots on that side */}
          {l4dots.map((t, i) => <Dot key={`n${i}`} a={5} b={-i} start={t} color="#f59f0a" r={11} />)}
          {/* L5: all six sides, each its own tint */}
          {range(6).flatMap((k) => sideDots(k).map(([a, b], i) => <Dot key={`s${k}-${i}`} a={a} b={b} start={l5t(k) + i * 2} color={SIDE_COL[k]} r={11} />))}
        </Sv>
        {/* corner labels */}
        {LAB.map((l, k) => {
          const o = ease(f, tCorner(k) + 4, 10);
          if (o <= 0) return null;
          return (
            <div key={k} style={{ position: 'absolute', left: HX(l.p[0]) + l.dx, top: HY(l.p[1]) + l.dy, transform: l.al === 'c' ? 'translateX(-50%)' : undefined, background: 'rgba(255,255,255,0.92)', borderRadius: 14, padding: '2px 12px', opacity: o, whiteSpace: 'nowrap' }}>
              <Tex tex={tr(l.p[0], l.p[1])} size={48} />
            </div>
          );
        })}
        <Eq x={770} y={540} start={W(scene, 1, 'a steps')} end={l3} tex={'(5,\\ -2,\\ -3)'} size={48} />
      </Fade>
      {/* L3: readout and note */}
      <Eq x={1100} y={450} start={t3} end={l4} tex={'5\\ \\text{stays put}'} size={56} color={INK} />
      {range(6).map((k) => {
        const s = t3 + k * stepLen;
        const e = k === 5 ? l4 : t3 + (k + 1) * stepLen;
        return <Eq key={k} x={1100} y={560} start={s} end={e} tex={`(5,\\ ${-k},\\ ${-(5 - k)})`} size={72} />;
      })}
      {/* L4 */}
      <Eq x={1100} y={450} start={W(scene, 4, 'zero and five')} end={l5} tex={'\\text{sizes: } 0, 5 \\to 5, 0'} size={58} />
      <Tag x={1100} y={560} start={W(scene, 4, 'five steps')} end={l5} color={'#f59f0a'} size={50}>5 steps</Tag>
      {/* L5 */}
      <Pieces
        x={1100}
        y={540}
        size={88}
        gap={22}
        lastColor={OK}
        items={[
          ['6', W(scene, 5, 'Six times')],
          ['\\times', W(scene, 5, 'times five')],
          ['5', W(scene, 5, 'five is')],
          ['=', W(scene, 5, 'is thirty') - 4],
          ['30', W(scene, 5, 'thirty')],
        ]}
      />
      <Tag x={1100} y={670} start={W(scene, 5, 'Same')} end={l6} color={OK} size={54}>Same answer!</Tag>
      {/* L6 */}
      <Say x={1100} y={680} start={W(scene, 6, 'When the')} size={46} color={INK}>when the numbers grow</Say>
      <Say x={1100} y={750} start={W(scene, 6, 'Bigger teams')} size={46} color={NEG}>bigger teams, longer sides</Say>
      <Chime at={endV(scene, 5)} volume={0.22} />
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; letter: string; value: string; tex: string; note: string; dim?: number }> = ({ y, start, letter, value, tex, note, dim }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (dim === undefined ? 1 : 1 - 0.6 * ease(f, dim, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: 90, top: y, width: 1180, height: 132, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${ERR}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, display: 'flex', alignItems: 'center', padding: '0 26px', gap: 26 }}>
      <div style={{ background: ERR, color: '#fff', borderRadius: 18, padding: '4px 20px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
        {letter} {value}
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0 }}>
        <Tex tex={tex} size={56} />
        <div style={{ fontSize: 36, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap' }}>{note}</div>
      </div>
      <MarkIcon ok={false} size={56} start={start + 6} />
    </div>
  );
};

const RING_U = 50;
const RX = (a: number) => 1590 + RING_U * a;
const RY = (b: number) => 395 - RING_U * b;
const ringPts = (): [number, number][] => range(6).flatMap((k) => sideDots(k));

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0);
  const l1 = at(scene, 1, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const zeroTriples = ['(5,\\ -5,\\ 0)', '(5,\\ 0,\\ -5)', '(-5,\\ 5,\\ 0)', '(-5,\\ 0,\\ 5)', '(0,\\ 5,\\ -5)', '(0,\\ -5,\\ 5)'];
  const tSide = (k: number) => W(scene, 3, 'six dots') + 8 + k * 24;
  const sideNow = Math.max(-1, Math.min(5, Math.floor((f - tSide(0)) / 24)));
  const flash = ease(f, W(scene, 4, 'counted twice'), 8) * (1 - ease(f, W(scene, 4, 'counted twice') + 50, 20));
  return (
    <Bg>
      <TrapCard y={170} start={l0} letter="C" value="24" tex={'12 + 12 = 24'} note="left out the zero triples" dim={l4} />
      <TrapCard y={316} start={l1} letter="A" value="12" tex={'4 \\times 3 = 12'} note="only a lonely 5 with two negatives" dim={l4} />
      <TrapCard y={462} start={at(scene, 2, 0)} letter="B" value="18" tex={'6 + 12 = 18'} note="mirror forgotten" dim={l4} />
      <TrapCard y={608} start={l3} letter="E" value="36" tex={'6 \\times 6 = 36'} note="corners counted on both sides" dim={l4} />
      {/* L0: the zero triples that were left out */}
      <Fade a={l0 + 20} b={l1}>
        <div style={{ position: 'absolute', left: 1340, top: 215, width: 380, height: 520, boxSizing: 'border-box', border: `6px dashed ${ERR}`, borderRadius: 28, opacity: 0.9 }} />
        {zeroTriples.map((t, i) => (
          <Eq key={i} x={1380} y={245 + i * 78} start={l0 + 20 + i * 5} tex={t} size={50} color={ZERO} />
        ))}
        <Tag x={1530} y={170} start={W(scene, 0, 'leave out')} center color={ERR} size={44}>left out</Tag>
      </Fade>
      {/* L3-L4: the hexagon with six dots a side */}
      <Fade a={l3} b={9999}>
        <Sv>
          <path d={`M${CORN.map(([a, b]) => `${RX(a)} ${RY(b)}`).join(' L')} Z`} fill="none" stroke={C.line} strokeWidth={6} strokeLinejoin="round" />
          {ringPts().map(([a, b], i) => (
            <circle key={i} cx={RX(a)} cy={RY(b)} r={9} fill="#b9c0cf" />
          ))}
          {range(6).map((k) => {
            if (sideNow < k) return null;
            const cur = sideNow === k;
            const [x0, y0] = CLK[k];
            const [x1, y1] = CLK[(k + 1) % 6];
            return range(6).map((i) => (
              <circle key={`${k}-${i}`} cx={RX(x0 + ((x1 - x0) / 5) * i)} cy={RY(y0 + ((y1 - y0) / 5) * i)} r={cur ? 14 : 11} fill={ERR} opacity={cur ? 1 : 0.5} />
            ));
          })}
          {CORN.map(([a, b], i) => (
            <circle key={`c${i}`} cx={RX(a)} cy={RY(b)} r={16 + 12 * flash} fill="none" stroke="#f59f0a" strokeWidth={7} opacity={flash} />
          ))}
        </Sv>
      </Fade>
      <Tag x={1590} y={660} start={W(scene, 4, 'counted twice')} center color="#f59f0a" size={44}>corners counted twice</Tag>
      <Pieces
        x={1590}
        y={735}
        center
        size={64}
        lastColor={OK}
        gap={16}
        items={[
          ['36', W(scene, 4, 'Thirty-six')],
          ['-', W(scene, 4, 'minus')],
          ['6', W(scene, 4, 'minus six')],
          ['=', W(scene, 4, 'is thirty') - 4],
          ['30', W(scene, 4, 'thirty.')],
        ]}
      />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Rules x={960} y1={230} y2={390} size={90} ten="14" m2={W(scene, 0, 'fourteen')} start={at(scene, 0, 0)} />
    <Say x={960} y={600} start={at(scene, 1, 0.05)} center size={64} weight={900}>How many ordered triples?</Say>
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Rules x={620} y1={250} y2={400} size={78} ten="14" start={-10} />
    <Say x={620} y={580} start={-10} center size={56} weight={900}>How many ordered triples?</Say>
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </Bg>
);

const VLIST = ['(-1,\\ -6)', '(-2,\\ -5)', '(-3,\\ -4)', '(-4,\\ -3)', '(-5,\\ -2)', '(-6,\\ -1)'];
const VA: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const tAns = segStart(scene, 4, 3);
  const f = useCurrentFrame();
  const hx = (a: number) => 1450 + 36 * a;
  const hy = (b: number) => 470 - 36 * b;
  const V6: [number, number][] = [[7, 0], [0, 7], [-7, 7], [-7, 0], [0, -7], [7, -7]];
  const hp = ease(f, W(scene, 5, 'Hexagon'), 36);
  return (
    <Bg>
      <Fade a={-10} b={l4}>
        <Eq x={960} y={170} start={at(scene, 0, 0.02)} center tex={'14 = 7 + 7'} size={80} />
        <Fade a={-10} b={l1}>
          <Say x={520} y={330} start={W(scene, 0, 'seven and')} center size={52} color={POS}>positives add to 7</Say>
          <Say x={1400} y={330} start={W(scene, 0, 'negative seven')} center size={52} color={NEG}>{`negatives add to ${MINUS}7`}</Say>
        </Fade>
        <Fade a={l1} b={l2}>
          <Card x={640} y={330} w={640} start={W(scene, 1, 'seven,')} style={{ textAlign: 'center' }}>
            <Tex tex={'(7,\\ -7,\\ 0)'} size={88} />
          </Card>
          <Tag x={960} y={520} start={W(scene, 1, 'six orders')} center color={POS} size={56}>6 orders</Tag>
        </Fade>
        {VLIST.map((t, k) => (
          <Eq key={k} x={k < 3 ? 330 : 840} y={330 + (k % 3) * 95} start={W(scene, 2, 'The first') + k * 14} end={l4} tex={t} size={62} />
        ))}
        <Badge x={1500} y={470} r={90} start={W(scene, 2, 'Six ways')} end={l4} text="6" />
        <Pieces
          x={960}
          y={690}
          center
          size={76}
          end={l4}
          gap={22}
          items={[
            ['6', W(scene, 3, 'Times')],
            ['\\times', W(scene, 3, 'Times')],
            ['3', W(scene, 3, 'three spots')],
            ['=', W(scene, 3, 'is eighteen') - 2],
            ['18', W(scene, 3, 'eighteen')],
          ]}
        />
        <Tag x={1330} y={695} start={W(scene, 3, 'Flip')} end={l4} color={NEG} size={46}>18 more</Tag>
      </Fade>
      <Fade a={l4} b={l5}>
        <Confetti x={960} y={560} start={tAns} seed={9} />
        <Pieces
          x={960}
          y={290}
          center
          size={104}
          gap={26}
          lastColor={OK}
          items={[
            ['6', W(scene, 4, 'Six')],
            ['+', W(scene, 4, 'plus eighteen plus')],
            ['18', W(scene, 4, 'eighteen plus')],
            ['+', W(scene, 4, 'plus eighteen is')],
            ['18', W(scene, 4, 'eighteen is')],
            ['=', tAns - 10],
            ['42', tAns],
          ]}
        />
      </Fade>
      <Fade a={l5}>
        <Pieces
          x={150}
          y={360}
          size={96}
          gap={22}
          lastColor={OK}
          items={[
            ['6', W(scene, 5, 'Six times')],
            ['\\times', W(scene, 5, 'times seven')],
            ['7', W(scene, 5, 'seven is')],
            ['=', W(scene, 5, 'is forty') - 4],
            ['42', W(scene, 5, 'forty-two again')],
          ]}
        />
        <Say x={150} y={520} start={W(scene, 5, 'six sides')} size={48} color={NEG}>6 sides of 7 steps</Say>
        <Sv>
          <path d={`M${V6.map(([a, b]) => `${hx(a)} ${hy(b)}`).join(' L')} Z`} fill="none" stroke={NEG} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - hp} />
          {V6.map(([a, b], i) => (
            <circle key={i} cx={hx(a)} cy={hy(b)} r={13} fill={POS} opacity={ease(f, W(scene, 5, 'Hexagon') + i * 5, 8)} />
          ))}
        </Sv>
      </Fade>
      <Chime at={endV(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tHalf = W(scene, 0, 'half');
  const p = ease(f, tHalf, 24);
  return (
    <Bg>
      <Card x={140} y={170} w={1640} start={at(scene, 0, 0.05)} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        numbers add to 0 → positives and negatives each carry <span style={{ color: POS }}>half</span> the total size
      </Card>
      <div style={{ position: 'absolute', left: 460, top: 420, width: 1000, height: 100, display: 'flex', opacity: p > 0 ? 1 : 0 }}>
        <div style={{ width: 500 * p, background: POS, borderRadius: '24px 0 0 24px', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>half</div>
        <div style={{ width: 500 * p, background: NEG, borderRadius: '0 24px 24px 0', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>half</div>
      </div>
      <Say x={960} y={540} start={tHalf + 20} center size={44} color={C.muted}>the total size</Say>
      <Tag x={420} y={690} start={W(scene, 1, 'two teams')} center color={POS} size={50}>two teams</Tag>
      <Tag x={960} y={690} start={W(scene, 1, 'sort by')} center color={NEG} size={50}>sort by zeros</Tag>
      <Tag x={1500} y={690} start={W(scene, 1, 'count every')} center color="#f59f0a" size={50}>count every order</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-teams': S1T,
  'sol1-zero': S1Z,
  'sol1-nozero': S1N,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the two rules, big ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How Many</span>, <span key="b">Triples?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start' }}>
      <div style={{ background: C.card, borderRadius: 28, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
        <Tex tex={'a + b + c = 0'} size={72} />
      </div>
      <div style={{ background: C.card, borderRadius: 28, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
        <Tex tex={'|a| + |b| + |c| = 10'} size={60} />
      </div>
      <div style={{ background: NEG, color: '#fff', borderRadius: 28, padding: '6px 34px', fontSize: 72, fontWeight: 900 }}>(a, b, c) = ?</div>
    </div>
  </ThumbFrame>
);
void Strike;
void Slot;
