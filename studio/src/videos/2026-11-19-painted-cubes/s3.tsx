import { useCurrentFrame } from 'remotion';
import { ease, fadeTo } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import {
  AMB, BLU, Brk, CATC, CHIME, ChoiceRow, ChTag, Card, Chime, Chip, Cube1, FormulaCard, G, GREY, H, INK, IsoBox, IsoCubes, Lbl, Line, N, N2, OK, PAINT, RED, SHADES, SH_AMB, TAN, TANC, TAND, TEAL, TICK, Tag, Tick, Tick2, Tx, VIO,
  mkProj, paintCount, pts, rng, tl, visibleEdges, type CubeFill, type Shade,
} from './parts';

void FormulaCard;
const lerp = (a: number, b: number, q: number) => a + (b - a) * q;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// ================= ex1 =================
const K6 = mkProj(6, 6, 6, 40, 560, 560);
const E6 = visibleEdges(6);
const QW = 1680;
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  // the highlighted edge: left vertical edge (0, 5, m)
  const first = E6.findIndex((e) => e.cubes[0][0] === 0 && e.cubes[0][1] === 5 && e.ends[0][2] === 0);
  const fill = (i: number, j: number, k: number): CubeFill => {
    const e = E6.findIndex((ed) => ed.cubes.some((c) => c[0] === i && c[1] === j && c[2] === k));
    const en = E6.findIndex((ed) => ed.ends.some((c) => c[0] === i && c[1] === j && c[2] === k));
    if (e >= 0) {
      const t = e === first ? s(3, 0.45) : s(4, 0.0) + (e < first ? e + 1 : e) * 6;
      return { s: SHADES[2], o: ease(f, t, 8) };
    }
    if (en >= 0) {
      // violet ends: the highlighted edge's ends first, the rest with their edges
      const owner = E6.findIndex((ed) => ed.ends.some((c) => c[0] === i && c[1] === j && c[2] === k) && (ed === E6[first] || true));
      const t = E6[first].ends.some((c) => c[0] === i && c[1] === j && c[2] === k) ? s(3, 0.3) : s(4, 0.0) + (owner < first ? owner + 1 : owner) * 6;
      return { s: SHADES[3], o: ease(f, t, 8) };
    }
    return undefined;
  };
  return (
    <>
      <Stage>
        <IsoCubes p={K6} n={6} fill={fill} sw={2.4} />
        <G t={s(3, 0.5)}>
          <Brk a={K6(0, 6, 1)} b={K6(0, 6, 5)} off={[-26, 0]} label="6 − 2 = 4" size={40} anchor="end" gap={1.3} />
        </G>
      </Stage>
      <Card x={120} y={120} w={QW} size={46} t={-30}>
        A <Mark on={s(0, 0.5)}>6 × 6 × 6</Mark> cube is painted on <Mark on={s(0, 0.8)}>all six faces</Mark> and cut into unit cubes. How many have <Mark on={s(1, 0.55)}>exactly two painted faces</Mark>?
      </Card>
      <Chip x={1000} y={330} t={s(2, 0.45)} color={BLU} size={40}>
        2 faces
      </Chip>
      <H t={s(2, 0.6)}>
        <Tx x={1230} y={322} tex={`\\text{edges: } 12${N2}`} size={56} />
      </H>
      <H t={s(3, 0.12)}>
        <Tx x={1000} y={440} tex={`${N} = 6`} size={64} />
      </H>
      <Tag x={1000} y={540} t={s(4, 0.1)} size={40} color={BLU}>
        4 top + 4 bottom + 4 standing
      </Tag>
      <Tag x={1480} y={452} t={s(4, 0.05)} size={52} color={BLU}>
        × 12
      </Tag>
      <H t={s(4, 0.45)}>
        <Tx x={1000} y={620} tex={`12 \\times 4 = 48`} size={80} />
      </H>
      <Confetti x={1720} y={700} start={s(4, 0.82)} seed={11} />
      <Answer x={1720} y={700} value="48" start={s(4, 0.82)} chime={CHIME} />
    </>
  );
};

// ================= ex2 / try2 =================
const K7 = mkProj(7, 7, 7, 34, 400, 500);
const Q2 = (
  <>
    A big cube is painted on all six faces and cut into unit cubes. Exactly <b>150</b> of them have exactly <b>one painted face</b>. How many have <b>no paint</b>?
  </>
);
const VALS2 = ['64', '125', '150', '216', '343'];
const START2 = [0.02, 0.18, 0.4, 0.58, 0.77];

export const Ex2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <IsoBox p={K7} d={[7, 7, 7]} />
        <G t={s(0, 0.5)}>
          <circle cx={K7(0, 7, 3.5)[0]} cy={K7(0, 7, 3.5)[1]} r={38} fill={C.card} stroke={TEAL} strokeWidth={7} />
          <Lbl p={[K7(0, 7, 3.5)[0], K7(0, 7, 3.5)[1] + 3]} text="?" size={56} color={TEAL} stroke={false} />
        </G>
      </Stage>
      <Card x={700} y={130} w={1160} size={46} t={s(0, 0.05)}>
        A big cube is painted on all <Mark on={s(0, 0.7)}>six faces</Mark> and cut into unit cubes. Exactly <Mark on={s(1, 0.15)}>150</Mark> of them have <Mark on={s(1, 0.3)}>exactly one painted face</Mark>. How many have{' '}
        <Mark on={s(1, 0.75)}>no paint</Mark>?
      </Card>
      <ChoiceRow y={470} values={VALS2} start={(i) => s(2, START2[i])} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={700} y={130} w={1160} size={46} t={-30}>
      A big cube is painted on all <Mark on={-30}>six faces</Mark> and cut into unit cubes. Exactly <Mark on={-30}>150</Mark> of them have <Mark on={-30}>exactly one painted face</Mark>. How many have <Mark on={-30}>no paint</Mark>?
    </Card>
    <ChoiceRow y={470} values={VALS2} />
    <Countdown scene={scene} seconds={5} x={400} y={560} tick={TICK} />
  </>
);
void Q2;

const G2 = { green: 0 };
void G2;
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const core = ease(f, s(2, 0.2), 20);
  const st = (i: number) => {
    if (i === 1) return { green: ease(f, s(2, 0.7), 14) };
    if (i === 2) return { red: ease(f, s(3, 0.1), 12) };
    if (i === 4) return { red: ease(f, s(3, 0.55), 12) };
    if (i === 3) return { red: ease(f, s(4, 0.1), 12) };
    if (i === 0) return { red: ease(f, s(5, 0.12), 12) };
    return {};
  };
  return (
    <>
      <Stage>
        <IsoBox p={K7} d={[7, 7, 7]} opacity={1 - 0.75 * core} />
        {core > 0 && (
          <g opacity={core}>
            <IsoBox p={K7} d={[5, 5, 5]} off={[1, 1, 1]} base={TAN} grid sw={2.4} />
            <Brk a={K7(1, 6, 1)} b={K7(6, 6, 1)} off={[0, 30]} label="5" size={52} gap={1.4} />
          </g>
        )}
      </Stage>
      <Chip x={1000} y={190} t={s(0, 0.18)} color={AMB} size={40}>
        1 face
      </Chip>
      <H t={s(0, 0.5)}>
        <Tx x={1210} y={182} tex={`6${N2}^2 = 150`} size={60} />
      </H>
      <H t={s(1, 0.22)}>
        <Tx x={1000} y={290} tex={`${N2}^2 = 25`} size={60} />
      </H>
      <H t={s(1, 0.68)}>
        <Tx x={1000} y={380} tex={`${tl('n-2')} = 5`} size={60} />
      </H>
      <H t={s(2, 0.45)}>
        <Tx x={1000} y={470} tex={`${N2}^3 = 5^3 = {\\color{${OK}}125}`} size={60} />
      </H>
      <H t={s(3, 0.5)} out={s(4, 0.1)}>
        <Tx x={1000} y={560} tex={`n = 7`} size={56} color={C.muted} />
      </H>
      <H t={s(5, 0.35)}>
        <Tx x={1000} y={560} tex={`(n-1)^2 = 25 \\Rightarrow n = 6`} size={52} color={RED} />
      </H>
      <ChoiceRow y={650} values={VALS2} state={st} />
      <ChTag i={2} y={752} t={s(3, 0.18)}>one-face count</ChTag>
      <ChTag i={4} y={752} t={s(3, 0.62)}>7³ = every cube</ChTag>
      <ChTag i={3} y={752} t={s(4, 0.2)}>6³: n − 1</ChTag>
      <ChTag i={0} y={752} t={s(5, 0.2)}>4³: if n = 6</ChTag>
      <Chime at={s(2, 0.93)} />
    </>
  );
};

// ================= ex3 / try3 =================
const K5E = mkProj(5, 5, 5, 40, 330, 440);
const VALS3 = ['27', '36', '44', '89', '98'].map((v) => <Tex key={v} tex={`\\dfrac{${v}}{125}`} size={52} />);
const START3 = [0.31, 0.5, 0.61, 0.72, 0.84];
const Q3 = (
  <>
    A 5 × 5 × 5 cube is painted on all six faces and cut into unit cubes. One unit cube is picked at random and rolled like a die. What is the probability that at least one of its five visible faces is painted?
  </>
);
const TBL_Y = 712;
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const q = ease(f, s(1, 0.35), 40);
  const cx = lerp(560, 640, q);
  const cy = lerp(520, TBL_Y - 64, q) - 70 * Math.sin(Math.PI * q);
  const ang = 240 * q;
  const arrow = ease(f, s(1, 0.1), 14);
  return (
    <>
      <Stage>
        <IsoBox p={K5E} d={[5, 5, 5]} grid sw={2.4} />
        <g opacity={arrow}>
          <Line a={[520, 400]} b={[570, 470]} color={C.muted} w={7} head />
        </g>
        {f >= s(1, 0.1) && (
          <g transform={`rotate(${ang} ${cx} ${cy})`}>
            <Cube1 x={cx} y={cy} u={64} sh={GREY} />
          </g>
        )}
        <G t={s(1, 0.5)}>
          <Line a={[500, TBL_Y]} b={[780, TBL_Y]} color={INK} w={8} />
        </G>
      </Stage>
      <Card x={770} y={110} w={1090} size={42} t={s(0, 0.05)}>
        A <Mark on={s(0, 0.55)}>5 × 5 × 5</Mark> cube is painted on all six faces and cut into unit cubes. One unit cube is <Mark on={s(1, 0.15)}>picked at random and rolled like a die</Mark>. What is the probability that{' '}
        <Mark on={s(2, 0.45)}>at least one of its five visible faces is painted</Mark>?
      </Card>
      <ChoiceRow x={770} y={590} values={VALS3} size={56} start={(i) => s(3, START3[i])} />
    </>
  );
};
void Q3;

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Card x={770} y={110} w={1090} size={42} t={-30}>
      A <Mark on={-30}>5 × 5 × 5</Mark> cube is painted on all six faces and cut into unit cubes. One unit cube is <Mark on={-30}>picked at random and rolled like a die</Mark>. What is the probability that{' '}
      <Mark on={-30}>at least one of its five visible faces is painted</Mark>?
    </Card>
    <ChoiceRow x={770} y={590} values={VALS3} size={56} />
    <Countdown scene={scene} seconds={5} x={400} y={560} tick={TICK} />
  </>
);

// ================= ex3-solve =================
const CUBE_FACES: Shade[] = [
  SH_AMB,
  { ...SH_AMB, top: PAINT.top },
  { ...SH_AMB, left: PAINT.left },
  { ...SH_AMB, right: PAINT.right },
  { ...SH_AMB, top: PAINT.top },
  { ...SH_AMB, left: PAINT.left },
];
const DX = (i: number) => 130 + i * 112;
const DCY = 572;
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const CX = 770;
  const st = (i: number) => {
    if (i === 3) return { green: ease(f, s(6, 0.85), 14) };
    if (i === 1) return { red: ease(f, s(7, 0.15), 12) };
    if (i === 0) return { red: ease(f, s(7, 0.55), 12) };
    if (i === 2) return { red: ease(f, s(8, 0.1), 12) };
    if (i === 4) return { red: ease(f, s(9, 0.1), 12) };
    return {};
  };
  const chips = [
    { c: 3, v: '8', l: 'corners', t: 0.4 },
    { c: 2, v: '36', l: 'edges', t: 0.54 },
    { c: 1, v: '54', l: 'faces', t: 0.68 },
    { c: 0, v: '27', l: 'inside', t: 0.84 },
  ];
  const ROWX = 960;
  const RA1 = `P(\\text{no paint}) = {\\color{${TAND}}\\dfrac{27}{125}}`;
  const RA2 = `${RA1} + {\\color{#cc8200}\\dfrac{54}{125} \\times \\dfrac{1}{6}}`;
  return (
    <>
      <Stage>
        {/* L2: a 2-face cube on the table */}
        <G t={s(1, 0.1)} out={s(2, 0.05)}>
          <polygon points={pts([[200, 640], [300, 640], [330, 660], [230, 660]])} fill="none" />
          <g transform="translate(0 22)" opacity={0.65}>
            <polygon points={pts([[210, 585], [260, 560], [310, 585], [260, 610]])} fill={PAINT.top} stroke={OK} strokeWidth={5} strokeDasharray="10 8" />
          </g>
          <Cube1 x={260} y={520} u={70} sh={{ top: TAN.top, left: PAINT.left, right: TAN.right }} />
          <Line a={[110, 648]} b={[420, 648]} color={INK} w={8} />
          <Lbl p={[260, 700]} text="paint down" size={36} color={OK} stroke={false} />
        </G>
        {/* L3: the six ways to land: cube bottoms rest on the table line */}
        <G t={s(2, 0.1)}>
          {rng(6).map((i) => (
            <g key={i}>
              <Cube1 x={DX(i)} y={DCY} u={60} sh={CUBE_FACES[i]} opacity={i === 0 ? 0.9 : 1} />
              {i === 0 && <polygon points={pts([[DX(i), DCY], [DX(i) + 52, DCY + 30], [DX(i), DCY + 60], [DX(i) - 52, DCY + 30]])} fill={OK} fillOpacity={0.3} stroke={OK} strokeWidth={6} strokeDasharray="10 8" strokeLinejoin="round" />}
            </g>
          ))}
          <Line a={[60, 640]} b={[760, 640]} color={INK} w={6} />
          <Lbl p={[DX(0), 684]} text="1 in 6" size={40} color={RED} stroke={false} />
          <Lbl p={[DX(3), 684]} text="paint shows" size={40} color={OK} stroke={false} />
        </G>
      </Stage>
      {chips.map((c, i) => (
        <div key={i}>
          <Chip x={120 + i * 190} y={190} t={s(0, c.t)} color={CATC[c.c]} ink={c.c === 0} size={52}>
            {c.v}
          </Chip>
          <Tag x={120 + i * 190} y={274} t={s(0, c.t + 0.02)} size={32} color={C.muted}>
            {c.l}
          </Tag>
        </div>
      ))}
      <Tick2 x={180} y={140} t={s(1, 0.5)} size={46} />
      <Tick2 x={370} y={140} t={s(1, 0.6)} size={46} />
      <Tag x={420} y={470} t={s(1, 0.45)} out={s(2, 0.05)} size={38} color={OK}>
        always shows paint
      </Tag>
      <H t={s(3, 0.35)}>
        <div style={{ position: 'absolute', left: ROWX, top: 130, whiteSpace: 'nowrap' }}>
          <div style={{ position: 'absolute', opacity: 1 - ease(f, s(4, 0.45), 12) }}>
            <Tex tex={RA1} size={52} />
          </div>
          <div style={{ opacity: ease(f, s(4, 0.45), 12) }}>
            <Tex tex={RA2} size={52} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: 1330, top: 276, fontSize: 38, fontWeight: 900, color: TAND, whiteSpace: 'nowrap' }}>inside cube</div>
      </H>
      <H t={s(4, 0.5)}>
        <div style={{ position: 'absolute', left: 1580, top: 276, fontSize: 38, fontWeight: 900, color: '#cc8200', whiteSpace: 'nowrap' }}>paint down</div>
      </H>
      <H t={s(5, 0.4)} out={s(6, 0.3)}>
        <Tx x={ROWX} y={340} tex={`= \\dfrac{27}{125} + \\dfrac{9}{125} = \\dfrac{36}{125}`} size={52} />
      </H>
      <H t={s(6, 0.38)}>
        <Tx x={ROWX} y={340} tex={`P(\\text{paint}) = 1 - \\dfrac{36}{125} = {\\color{${OK}}\\dfrac{89}{125}}`} size={56} />
      </H>
      <ChoiceRow x={CX} y={612} values={VALS3} size={56} state={st} />
      <ChTag i={1} y={738} t={s(7, 0.22)}>opposite</ChTag>
      <ChTag i={0} y={738} t={s(7, 0.62)}>inside cube only</ChTag>
      <ChTag i={2} y={738} t={s(8, 0.18)}>8 + 36 = 44</ChTag>
      <ChTag i={4} y={738} t={s(9, 0.18)} w={330} x={710} size={30}>8 + 36 + 54 = 98: paint can land down</ChTag>
      <Confetti x={1535} y={660} start={s(6, 0.88)} seed={19} />
      <Chime at={s(6, 0.93)} />
    </>
  );
};

void ease;
void fadeTo;
void Chime;
void Tick;
void Line;
void paintCount;
void AMB;
void VIO;
void TANC;
void IsoBox;
void IsoCubes;
void clamp01;
void SHADES;
void N;
