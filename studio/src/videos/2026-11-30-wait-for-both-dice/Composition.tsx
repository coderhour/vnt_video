import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-wait-for-both-dice';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN = C.primary; // Ann
const VIO = C.violet; // Bob
const GOLD = '#e39a00'; // both stop
const GREY = '#d3d8e2'; // nobody stops
const RED = C.red;

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

const Die: React.FC<{ cx: number; cy: number; s: number; face: number; color?: string; on?: number; o?: number }> = ({ cx, cy, s, face, color = GREEN, on = 0, o = 1 }) => (
  <g opacity={o}>
    <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill={C.card} stroke={C.line} strokeWidth={s * 0.05} />
    <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill={color} fillOpacity={0.2 * on} stroke={color} strokeOpacity={on} strokeWidth={s * 0.08} />
    {PIPS[face].map(([px, py], i) => (
      <circle key={i} cx={cx + px * s * 0.26} cy={cy + py * s * 0.26} r={s * 0.075} fill={C.ink} />
    ))}
  </g>
);

/** Six faces in a row, the stopping faces outlined in the player's colour. x = left edge. */
const FaceRow: React.FC<{ x: number; y: number; s: number; color: string; stops: number[]; on: number; o?: number }> = ({ x, y, s, color, stops, on, o = 1 }) => (
  <>
    {range(6).map((i) => (
      <Die key={i} cx={x + s / 2 + i * s * 1.3} cy={y} s={s} face={i + 1} color={color} on={stops.includes(i + 1) ? on : 0} o={o} />
    ))}
  </>
);

const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};

const Who: React.FC<{ x: number; y: number; color: string; size?: number; o?: number; children: React.ReactNode }> = ({ x, y, color, size = 64, o = 1, children }) => (
  <Text x={x} y={y} w={300} size={size} weight={900} color={color} style={{ opacity: o }}>{children}</Text>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.3);
  const l1 = at(scene, 1, 0.1);
  const strike = ease(f, at(scene, 1, 0.45), 14);
  return (
    <>
      <Stage>
        <FaceRow x={420} y={290} s={110} color={GREEN} stops={[6]} on={1} />
        <FaceRow x={420} y={510} s={110} color={VIO} stops={[5, 6]} on={1} />
        {strike > 0 && <line x1={720} y1={705} x2={720 + strike * 480} y2={705 - strike * 50} stroke={RED} strokeWidth={14} strokeLinecap="round" />}
      </Stage>
      <Who x={110} y={250} color={GREEN}>Ann</Who>
      <Who x={110} y={470} color={VIO}>Bob</Who>
      <div style={{ position: 'absolute', left: 1320, top: 235, fontSize: 100, fontWeight: 900, color: GREEN, whiteSpace: 'nowrap', ...fadeUp(f, l0) }}>≈ 6</div>
      <div style={{ position: 'absolute', left: 1320, top: 455, fontSize: 100, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.75)) }}>≈ 3</div>
      <div style={{ position: 'absolute', left: 700, top: 630, whiteSpace: 'nowrap', ...fadeUp(f, l1) }}>
        <Tex tex={T`6+3=9`} size={110} />
      </div>
      <div style={{ position: 'absolute', left: 1260, top: 650, fontSize: 64, fontWeight: 900, color: RED, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.45)) }}>
        BOTH ≠ 9
      </div>
    </>
  );
};

const CH = [T`\dfrac94`, '6', T`\dfrac{27}{4}`, T`\dfrac{15}{2}`, '9'];
const choiceItems = CH.map((c, i) => <Tex key={i} tex={c} size={56} />);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = ['Ann and Bob play a dice game, in rounds.', 'Each round, everyone still playing rolls a fair die.', 'Ann stops after her first 6. Bob stops after his first 5 or 6.', 'The game ends when both have stopped. Expected number of rounds?'];
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 120, width: 1700, height: 380, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: ease(f, at(scene, 0, 0), 12) }} />
      {L.map((t, i) => (
        <div key={'h' + i} style={{ position: 'absolute', left: 135, top: 140 + i * 85, width: 1650, height: 80, borderRadius: 18, background: 'rgba(123,97,255,0.13)', opacity: f >= at(scene, i, 0) && f < at(scene, i + 1, 0) ? 1 : 0 }} />
      ))}
      {L.map((t, i) => (
        <Text key={i} x={160} y={150 + i * 85} w={1600} size={48} weight={700} style={fadeUp(f, at(scene, 0, 0))}>
          {t.split(/(Ann|Bob)/).map((p, k) => (p === 'Ann' ? <span key={k} style={{ color: GREEN, fontWeight: 900 }}>{p}</span> : p === 'Bob' ? <span key={k} style={{ color: VIO, fontWeight: 900 }}>{p}</span> : p))}
        </Text>
      ))}
      <Choices x={140} y={535} start={(i) => at(scene, 4, 0.3 + i * 0.1)} items={choiceItems} />
      <Stage>
        <FaceRow x={300} y={745} s={70} color={GREEN} stops={[6]} on={ease(f, at(scene, 2, 0.1), 12)} o={ease(f, at(scene, 2, 0), 10)} />
        <FaceRow x={1070} y={745} s={70} color={VIO} stops={[5, 6]} on={ease(f, at(scene, 2, 0.5), 12)} o={ease(f, at(scene, 2, 0), 10)} />
      </Stage>
      <Who x={130} y={715} color={GREEN} size={52} o={ease(f, at(scene, 2, 0), 10)}>Ann</Who>
      <Who x={900} y={715} color={VIO} size={52} o={ease(f, at(scene, 2, 0), 10)}>Bob</Who>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bob = ease(f, at(scene, 1, 0.1), 12);
  const ann = ease(f, at(scene, 1, 0.58), 12);
  return (
    <>
      <Text x={960} y={125} w={1600} size={56} weight={800} align="center" style={fadeUp(f, 4)}>
        Expected number = the average over many games
      </Text>
      <Stage>
        <FaceRow x={450} y={330} s={120} color={GREEN} stops={[6]} on={ann} />
        <FaceRow x={450} y={540} s={120} color={VIO} stops={[5, 6]} on={bob} />
      </Stage>
      <Who x={110} y={290} color={GREEN} size={68}>Ann</Who>
      <Who x={110} y={500} color={VIO} size={68}>Bob</Who>
      <div style={{ position: 'absolute', left: 1500, top: 295, fontSize: 64, fontWeight: 900, color: GREEN, whiteSpace: 'nowrap', opacity: ann }}>1 of 6</div>
      <div style={{ position: 'absolute', left: 1500, top: 505, fontSize: 64, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: bob }}>2 of 6</div>
      <Text x={960} y={650} w={1600} size={54} weight={700} align="center" style={fadeUp(f, at(scene, 2, 0))}>
        The game ends when <Mark on={at(scene, 2, 0.1)}>both have stopped</Mark>
      </Text>
      <Pill x={660} y={735} color={GOLD} style={fadeUp(f, at(scene, 2, 0.5))}>ends at the LATER stop</Pill>
    </>
  );
};

const makePause = (prompt: React.ReactNode[], withChoices: boolean, extra?: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={110} y={150 + i * 100} w={1050} size={50} weight={700} style={fadeUp(f, 6 + i * 4)}>{p}</Text>
      ))}
      {withChoices && <Choices x={110} y={640} start={() => 8} items={choiceItems} />}
      {extra}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const Try1 = makePause(
  [
    <><b style={{ color: GREEN }}>Ann</b> stops after her first 6.</>,
    <><b style={{ color: VIO }}>Bob</b> stops after his first 5 or 6.</>,
    'Expected number of rounds until both have stopped?',
  ],
  true,
);

const Single: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const eA = ease(f, at(scene, 1, 0.1), 12);
  const eB = ease(f, at(scene, 1, 0.45), 12);
  const loop = ease(f, at(scene, 2, 0.1), 30);
  const rows = at(scene, 3, 0);
  const bobT = at(scene, 4, 0);
  const rowOp = fadeTo(f, bobT, 0, 10);
  return (
    <>
      <Stage>
        <Die cx={190} cy={170} s={110} face={6} color={GREEN} on={1} o={ease(f, 0, 10)} />
        {/* edges */}
        <line x1={300} y1={450} x2={615} y2={345} stroke={GREEN} strokeWidth={8} strokeLinecap="round" opacity={eA} />
        <line x1={300} y1={510} x2={615} y2={595} stroke={C.muted} strokeWidth={8} strokeLinecap="round" opacity={eB} />
        <circle cx={230} cy={480} r={70} fill={C.card} stroke={C.ink} strokeWidth={8} opacity={ease(f, l1, 10)} />
        <circle cx={700} cy={320} r={80} fill={GREEN} opacity={eA} />
        <circle cx={700} cy={610} r={80} fill={GREY} opacity={eB} />
        <path d="M 700 692 C 700 790, 230 790, 230 552" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - loop} opacity={loop > 0 ? 1 : 0} />
        {loop > 0.98 && <path d="M 230 552 l -16 30 M 230 552 l 16 30" stroke={RED} strokeWidth={8} strokeLinecap="round" fill="none" />}
        <g fontFamily={NUNITO} fontWeight={900} textAnchor="middle" dominantBaseline="central">
          <text x={230} y={480} fontSize={44} fill={C.ink} opacity={ease(f, l1, 10)}>Start</text>
          <text x={700} y={320} fontSize={64} fill="#fff" opacity={eA}>6!</text>
          <text x={700} y={610} fontSize={44} fill={C.ink} opacity={eB}>no 6</text>
          <text x={430} y={360} fontSize={56} fill={GREEN} opacity={eA}>1/6</text>
          <text x={440} y={610} fontSize={56} fill={C.muted} opacity={eB}>5/6</text>
        </g>
      </Stage>
      <Text x={300} y={115} w={700} size={52} weight={800} style={fadeUp(f, 4)}>How long until a 6?</Text>
      <Text x={300} y={172} w={700} size={48} weight={800} color={C.muted} style={fadeUp(f, l1)}>E = average wait</Text>
      <Text x={800} y={285} w={220} size={48} weight={900} color={GREEN} style={{ opacity: eA }}>stop</Text>
      <Text x={800} y={580} w={230} size={44} weight={800} color={C.muted} style={{ opacity: eB }}>back to start</Text>
      <Text x={465} y={778} w={700} size={46} weight={800} color={RED} align="center" style={{ opacity: loop }}>dice have no memory</Text>
      <div style={{ position: 'absolute', left: 1070, top: 200, ...fu(f, rows, rowOp) }}><Tex tex={T`E = 1 + \dfrac56\,E`} size={66} /></div>
      <div style={{ position: 'absolute', left: 1070, top: 360, ...fu(f, at(scene, 3, 0.35), rowOp) }}><Tex tex={T`\dfrac16\,E = 1`} size={66} /></div>
      <div style={{ position: 'absolute', left: 1070, top: 520, ...fu(f, at(scene, 3, 0.65), rowOp) }}><Tex tex={T`E = 6`} size={78} color={C.green} /></div>
      <div style={{ position: 'absolute', left: 1000, top: 200, whiteSpace: 'nowrap', ...fadeUp(f, bobT) }}><Tex tex={T`\text{Bob: }\dfrac26=\dfrac13\text{ each round}`} size={56} color={VIO} /></div>
      <div style={{ position: 'absolute', left: 1000, top: 360, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 4, 0.35)) }}><Tex tex={T`\dfrac13\text{ each round}\Rightarrow 3\text{ rounds}`} size={56} /></div>
      <div style={{ position: 'absolute', left: 1000, top: 520, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 4, 0.65)) }}><Tex tex={T`\dfrac16\Rightarrow 6,\quad\dfrac13\Rightarrow 3`} size={56} /></div>
    </>
  );
};

// ---------- the 6x6 grid (x = Ann's die, y = Bob's die) ----------
const GX = (a: number) => 700 + 90 * (a - 1);
const GY = (b: number) => 200 + 90 * (b - 1);

type CellStyle = { fill: string; stroke: string; o: number };
const GridBoard: React.FC<{ cell: (a: number, b: number) => CellStyle; head: number; appear?: (a: number, b: number) => number; dim?: number }> = ({ cell, head, appear, dim = 1 }) => {
  return (
    <Stage>
      <g opacity={dim}>
        {range(6).flatMap((bi) =>
          range(6).map((ai) => {
            const a = ai + 1;
            const b = bi + 1;
            const s = cell(a, b);
            const p = appear ? appear(a, b) : 1;
            return <rect key={`${a}-${b}`} x={GX(a)} y={GY(b)} width={84} height={84} rx={14} fill={s.fill} stroke={s.stroke} strokeWidth={4} opacity={s.o * p} />;
          }),
        )}
        <g fontFamily={NUNITO} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontSize={48} opacity={head}>
          {range(6).map((i) => (
            <text key={`c${i}`} x={GX(i + 1) + 42} y={165} fill={i === 5 ? GREEN : C.ink}>{i + 1}</text>
          ))}
          {range(6).map((i) => (
            <text key={`r${i}`} x={650} y={GY(i + 1) + 42} fill={i >= 4 ? VIO : C.ink}>{i + 1}</text>
          ))}
          <text x={GX(1) + 267} y={112} fill={GREEN} fontSize={50}>Ann's die →</text>
          <text transform={`translate(565 ${GY(1) + 227}) rotate(-90)`} fill={VIO} fontSize={50}>← Bob's die</text>
        </g>
      </g>
    </Stage>
  );
};

const WHITE: CellStyle = { fill: C.card, stroke: C.line, o: 1 };
const LIGHT: CellStyle = { fill: 'rgba(60,131,246,0.20)', stroke: C.blue, o: 1 };
const GREYC: CellStyle = { fill: GREY, stroke: '#bfc5d2', o: 1 };
const inBlock = (a: number, b: number) => a <= 5 && b <= 4;

const Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0.1);
  const grey = ease(f, l2, 14);
  const someone = ease(f, at(scene, 2, 0.5), 14);
  return (
    <>
      <GridBoard
        head={ease(f, at(scene, 1, 0), 12)}
        appear={(a, b) => ease(f, 6 + (a + b) * 2, 10)}
        cell={(a, b) => {
          if (inBlock(a, b)) return grey > 0.5 ? GREYC : WHITE;
          return someone > 0.5 ? LIGHT : WHITE;
        }}
      />
      <div style={{ position: 'absolute', left: GX(1), top: GY(1), width: 444, height: 354, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: grey, whiteSpace: 'nowrap' }}>
        <Tex tex={T`5\times 4=20`} size={72} />
        <div style={{ fontSize: 52, fontWeight: 900, color: C.ink }}>nobody stops</div>
      </div>
      <Text x={1300} y={230} w={580} size={52} weight={800} style={fadeUp(f, at(scene, 1, 0.4))}>36 equally likely</Text>
      <div style={{ position: 'absolute', left: 1300, top: 330, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.55)) }}><Tex tex={T`\dfrac{16}{36}\text{ someone stops}`} size={52} color={C.blue} /></div>
      <div style={{ position: 'absolute', left: 1300, top: 470, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.1)) }}><Tex tex={T`\dfrac{16}{36}=\dfrac49`} size={60} /></div>
      <div style={{ position: 'absolute', left: 1300, top: 600, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.5)) }}><Tex tex={T`\text{first stop: }\dfrac94\text{ rounds}`} size={54} color={C.green} /></div>
    </>
  );
};

const Tag: React.FC<{ y: number; color: string; start: number; o: number; children: React.ReactNode }> = ({ y, color, start, o, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1290, top: y, width: 590, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      <div style={{ width: 34, height: 34, borderRadius: 10, background: color }} />
      {children}
    </div>
  );
};

const Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = ease(f, at(scene, 1, 0.1), 12);
  const g2 = ease(f, at(scene, 2, 0.1), 12);
  const g3 = ease(f, at(scene, 3, 0.1), 12);
  const l7 = at(scene, 7, 0);
  const tagsOp = fadeTo(f, at(scene, 4, 0.3), 0, 10);
  const calcOp = fadeTo(f, l7, 0, 10);
  return (
    <>
      <GridBoard
        head={1}
        cell={(a, b) => {
          if (inBlock(a, b)) return GREYC;
          if (a === 6 && b <= 4) return g1 > 0.5 ? { fill: 'rgba(12,194,129,0.35)', stroke: GREEN, o: 1 } : LIGHT;
          if (a < 6 && b >= 5) return g2 > 0.5 ? { fill: 'rgba(123,97,255,0.30)', stroke: VIO, o: 1 } : LIGHT;
          return g3 > 0.5 ? { fill: 'rgba(227,154,0,0.40)', stroke: GOLD, o: 1 } : LIGHT;
        }}
      />
      <Tag y={175} color={GREEN} start={at(scene, 1, 0.1)} o={tagsOp}>4 cells · Bob left · +3</Tag>
      <Tag y={250} color={VIO} start={at(scene, 2, 0.1)} o={tagsOp}>10 cells · Ann left · +6</Tag>
      <Tag y={325} color={GOLD} start={at(scene, 3, 0.1)} o={tagsOp}>2 cells · both · +0</Tag>
      <div style={{ position: 'absolute', left: 1290, top: 190, whiteSpace: 'nowrap', ...fu(f, at(scene, 4, 0.45), calcOp) }}><Tex tex={T`\dfrac{4\cdot 3+10\cdot 6+2\cdot 0}{16}`} size={54} /></div>
      <div style={{ position: 'absolute', left: 1290, top: 370, whiteSpace: 'nowrap', ...fu(f, at(scene, 5, 0.3), calcOp) }}><Tex tex={T`=\dfrac{72}{16}=\dfrac92`} size={58} /></div>
      <div style={{ position: 'absolute', left: 1290, top: 540, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 6, 0.1)) }}><span style={{ display: 'inline-block' }}><Tex tex={T`\dfrac94+\dfrac92`} size={58} color={C.green} /></span><span style={{ display: 'inline-block', marginLeft: 12, ...fadeUp(f, at(scene, 6, 0.6)) }}><Tex tex={T`=\dfrac{27}{4}`} size={58} color={C.green} /></span></div>
      <Answer x={330} y={440} value="C" start={at(scene, 6, 0.92)} chime={CHIME} />
      <div style={{ position: 'absolute', left: 1290, top: 190, width: 580, background: C.card, border: `6px solid ${C.amber}`, borderRadius: 26, padding: '16px 24px', boxShadow: '0 8px 24px rgba(245,159,10,0.15)', textAlign: 'center', ...fadeUp(f, l7) }}>
        <Tex tex={T`\dfrac{3+6}{2}=\dfrac92`} size={54} />
        <div style={{ fontSize: 44, fontWeight: 900, color: C.amber }}>luck, not a rule</div>
      </div>
    </>
  );
};

// ---------- later = Ann + Bob - earlier ----------
const TX = (r: number) => 340 + 125 * (r - 1);

const Trick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const trackOp = fadeTo(f, l3, 0, 10);
  const flagB = ease(f, at(scene, 1, 0.45), 10);
  const flagA = ease(f, at(scene, 1, 0.8), 10);
  const bars = ease(f, at(scene, 2, 0.05), 14);
  const bars2 = ease(f, at(scene, 2, 0.5), 14);
  const U = 60;
  const EARLY = '#8d96a8';
  return (
    <>
      <Stage>
        <g opacity={trackOp}>
          {[{ y: 300, c: GREEN, flag: 8, fo: flagA }, { y: 470, c: VIO, flag: 2, fo: flagB }].map((t) => (
            <g key={t.y}>
              <line x1={TX(1) - 30} y1={t.y} x2={TX(10) + 30} y2={t.y} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
              {range(10).map((i) => (
                <g key={i} opacity={ease(f, 4 + i * 2, 10)}>
                  <circle cx={TX(i + 1)} cy={t.y} r={42} fill={C.card} stroke={t.c} strokeWidth={5} />
                  {t.flag === i + 1 && <circle cx={TX(i + 1)} cy={t.y} r={42} fill={t.c} opacity={t.fo} stroke={t.c} strokeWidth={5} />}
                  <text x={TX(i + 1)} y={t.y} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central" fill={t.flag === i + 1 && t.fo > 0.5 ? '#fff' : C.ink}>{i + 1}</text>
                </g>
              ))}
              <g opacity={t.fo} transform={`translate(0 ${(1 - t.fo) * -30})`}>
                <line x1={TX(t.flag)} y1={t.y - 42} x2={TX(t.flag)} y2={t.y - 118} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
                <path d={`M ${TX(t.flag)} ${t.y - 118} l 62 22 l -62 22 z`} fill={RED} />
              </g>
            </g>
          ))}
        </g>
        {/* bars: 10 units wide */}
        <g opacity={bars}>
          <rect x={300} y={540} width={8 * U * bars} height={48} rx={10} fill={GOLD} />
          <rect x={300 + 8 * U} y={540} width={2 * U * bars} height={48} rx={10} fill={EARLY} opacity={bars > 0.9 ? 1 : 0} />
        </g>
        <g opacity={bars2}>
          <rect x={300} y={620} width={8 * U} height={48} rx={10} fill={GREEN} />
          <rect x={300 + 8 * U} y={620} width={2 * U} height={48} rx={10} fill={VIO} />
        </g>
      </Stage>
      <Text x={90} y={290} w={200} size={56} weight={900} color={GREEN} style={{ opacity: trackOp }}>Ann</Text>
      <Text x={90} y={460} w={200} size={56} weight={900} color={VIO} style={{ opacity: trackOp }}>Bob</Text>
      <div style={{ position: 'absolute', left: 940, top: 518, whiteSpace: 'nowrap', opacity: bars }}><Tex tex={T`\text{later }8+\text{earlier }2=10`} size={50} /></div>
      <div style={{ position: 'absolute', left: 940, top: 598, whiteSpace: 'nowrap', opacity: bars2 }}><Tex tex={T`\text{Ann }8+\text{Bob }2=10`} size={50} /></div>
      <div style={{ position: 'absolute', left: 300, top: 170, whiteSpace: 'nowrap', ...fadeUp(f, l3) }}>
        <Tex tex={T`\text{later}=\text{Ann}+\text{Bob}-\text{earlier}`} size={64} />
      </div>
      <div style={{ position: 'absolute', left: 300, top: 285, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
        <div style={fadeUp(f, at(scene, 4, 0.3))}><Tex tex={T`6+3-\dfrac94`} size={66} /></div>
        <div style={fadeUp(f, at(scene, 5, 0.2))}><Tex tex={T`=\dfrac{27}{4}`} size={66} color={C.green} /></div>
      </div>
      <Check x={1160} y={302} start={at(scene, 5, 0.4)}>same answer</Check>
      <Pill x={620} y={720} color={C.violet} style={fadeUp(f, at(scene, 6, 0.3))}>need the LATER? find the earlier</Pill>
    </>
  );
};

// ---------- traps ----------
const X0 = 130;
const U9 = 90;
const NX = (v: number) => X0 + v * U9;

const TrapCard: React.FC<{ y: number; h: number; letter: string; start: number; dim?: number; children: React.ReactNode }> = ({ y, h, letter, start, dim = 0, children }) => {
  const f = useCurrentFrame();
  const col = dim > 0.5 ? '#a9afbd' : RED;
  return (
    <div style={{ position: 'absolute', left: 1090, top: y, width: 780, height: h, background: C.card, border: `6px solid ${col}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px', boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - dim * 0.6) }}>
      <div style={{ width: 70, height: 70, borderRadius: '50%', background: col, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      {children}
    </div>
  );
};

const NOTE: React.CSSProperties = { fontSize: 38, fontWeight: 800, color: C.muted, lineHeight: 1.2 };
const CardTex: React.FC<{ tex: string; size: number }> = ({ tex, size }) => (
  <div style={{ flex: 'none', whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} /></div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, at(scene, 1, 0.05), 28);
  const bobX = NX(6) - slide * NX(6) + slide * X0;
  const rolling = ease(f, at(scene, 2, 0.35), 18);
  const firstStop = ease(f, at(scene, 3, 0.4), 12);
  const l6 = at(scene, 6, 0);
  const barOp = fadeTo(f, l6, 0, 10);
  const dim = ease(f, at(scene, 6, 0.55), 10);
  const d5 = ease(f, at(scene, 5, 0), 12);
  const chips: [string, number][] = [['A', 2.25], ['B', 6], ['C', 6.75], ['D', 7.5], ['E', 9]];
  return (
    <>
      <Stage>
        {/* axis */}
        <line x1={NX(0)} y1={480} x2={NX(10)} y2={480} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        {range(11).map((i) => (
          <g key={i}>
            <line x1={NX(i)} y1={470} x2={NX(i)} y2={492} stroke={C.muted} strokeWidth={5} />
            <text x={NX(i)} y={535} fontFamily={NUNITO} fontWeight={800} fontSize={42} textAnchor="middle" fill={C.muted}>{i}</text>
          </g>
        ))}
        <g opacity={barOp}>
          <rect x={NX(0)} y={250} width={6 * U9} height={70} rx={14} fill={GREEN} />
          <text x={NX(0) + 20} y={285} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill="#fff" dominantBaseline="central">Ann 6</text>
          <rect x={bobX} y={340} width={3 * U9} height={70} rx={14} fill={VIO} />
          <text x={bobX + 20} y={375} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill="#fff" dominantBaseline="central">Bob 3</text>
          {rolling > 0 && (
            <>
              <rect x={X0 + 3 * U9} y={340} width={5 * U9 * rolling} height={70} rx={14} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 12" />
              <line x1={NX(6)} y1={225} x2={NX(6)} y2={440} stroke={GREEN} strokeWidth={6} strokeDasharray="10 8" opacity={rolling} />
            </>
          )}
          {firstStop > 0 && <line x1={NX(2.25)} y1={215} x2={NX(2.25)} y2={445} stroke={GOLD} strokeWidth={8} opacity={firstStop} />}
        </g>
        {/* number line for the last line */}
        {range(5).map((i) => {
          const [ch, v] = chips[i];
          const dimmed = 'ABE'.includes(ch) && dim > 0.5;
          const p = ease(f, l6 + i * 4, 10);
          return (
            <g key={ch} opacity={p}>
              <circle cx={NX(v)} cy={415} r={30} fill={dimmed ? '#cfd4de' : ch === 'C' || ch === 'D' ? C.ink : RED} />
              <text x={NX(v)} y={415} fontFamily={NUNITO} fontWeight={900} fontSize={38} fill="#fff" textAnchor="middle" dominantBaseline="central">{ch}</text>
              <line x1={NX(v)} y1={445} x2={NX(v)} y2={478} stroke={dimmed ? '#cfd4de' : C.ink} strokeWidth={4} />
            </g>
          );
        })}
        <g opacity={ease(f, l6 + 24, 12)}>
          <path d={`M ${NX(6)} 345 L ${NX(6)} 320 L ${NX(9)} 320 L ${NX(9)} 345`} fill="none" stroke={GOLD} strokeWidth={8} strokeLinejoin="round" />
        </g>
      </Stage>
      <Text x={NX(0)} y={150} w={700} size={46} weight={900} color={RED} style={{ opacity: barOp * ease(f, 2, 10) * fadeTo(f, at(scene, 2, 0), 0, 8) }}>
        {slide < 0.02 ? 'end to end: 6 + 3' : 'overlapping!'}
      </Text>
      <Text x={NX(4.4)} y={352} w={300} size={42} weight={800} color={VIO} align="center" style={{ opacity: rolling * barOp }}>still rolling</Text>
      <Text x={NX(2.25) - 130} y={158} w={260} size={44} weight={900} color={GOLD} align="center" style={{ opacity: firstStop * barOp }}>first stop</Text>
      <Text x={(NX(6) + NX(9)) / 2} y={255} w={600} size={52} weight={900} color={GOLD} align="center" style={{ opacity: ease(f, l6 + 24, 12) }}>
        between 6 and 9
      </Text>
      <TrapCard y={95} h={140} letter="E" start={at(scene, 0, 0.05)} dim={dim}>
        <CardTex tex={T`6+3=9`} size={52} />
        <div style={NOTE}>waits end to end</div>
      </TrapCard>
      <TrapCard y={245} h={140} letter="B" start={at(scene, 2, 0.05)} dim={dim}>
        <CardTex tex="6" size={56} />
        <div style={NOTE}>Bob may still be rolling</div>
      </TrapCard>
      <TrapCard y={395} h={140} letter="A" start={at(scene, 3, 0.05)} dim={dim}>
        <CardTex tex={T`\dfrac94`} size={52} />
        <div style={NOTE}>first stop, not the last</div>
      </TrapCard>
      <TrapCard y={545} h={270} letter="D" start={at(scene, 4, 0.05)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ position: 'relative', height: 130, width: 560 }}>
            <div style={{ position: 'absolute', left: 0, top: 10, whiteSpace: 'nowrap', opacity: 1 - d5 }}><Tex tex="3" size={56} /></div>
            <div style={{ position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', opacity: d5 }}><Tex tex={T`{\color{#ef4343}\cancel{3}}+\dfrac92=\dfrac{15}{2}`} size={54} /></div>
          </div>
          <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, height: 96 }}>
            {d5 < 0.5 ? "Bob's 3 as the first stop?" : "real first stop: 9/4"}
          </div>
        </div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Coin: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#f7c948" stroke={GOLD} strokeWidth={8} />
    <text x={cx} y={cy} fontFamily={NUNITO} fontWeight={900} fontSize={r} fill="#8a5a00" textAnchor="middle" dominantBaseline="central">H</text>
  </g>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, at(scene, 0, 0.3), 12);
  const b = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Stage>
        <g opacity={a}><Coin cx={250} cy={300} r={70} /></g>
        <FaceRow x={180} y={545} s={110} color={VIO} stops={[5, 6]} on={b} o={b} />
      </Stage>
      <Text x={380} y={250} w={800} size={54} weight={900} color={GREEN} style={{ opacity: a }}>Cara: stop on heads</Text>
      <div style={{ position: 'absolute', left: 1320, top: 225, whiteSpace: 'nowrap', opacity: a }}><Tex tex={T`\dfrac12`} size={76} color={GREEN} /></div>
      <Text x={180} y={420} w={1000} size={54} weight={900} color={VIO} style={{ opacity: b }}>Dan: stop on 5 or 6</Text>
      <div style={{ position: 'absolute', left: 1320, top: 480, whiteSpace: 'nowrap', opacity: b }}><Tex tex={T`\dfrac13`} size={76} color={VIO} /></div>
      <Text x={960} y={685} w={1700} size={54} weight={800} align="center" style={fadeUp(f, at(scene, 2, 0))}>Expected rounds until both have stopped?</Text>
    </>
  );
};

const Try2 = makePause(
  [
    <><b style={{ color: GREEN }}>Cara</b> flips a coin: stops on heads.</>,
    <><b style={{ color: VIO }}>Dan</b> rolls a die: stops on 5 or 6.</>,
    'Expected number of rounds until both have stopped?',
  ],
  false,
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 110, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <Tex tex={T`\text{Cara: }2\qquad\text{Dan: }3`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 200, top: 250, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.4)) }}>
        <Tex tex={T`\dfrac12\cdot\dfrac23=\dfrac13`} size={56} />
      </div>
      <Text x={850} y={310} w={700} size={48} weight={900} color={C.muted} style={fadeUp(f, at(scene, 1, 0.6))}>nobody stops</Text>
      <div style={{ position: 'absolute', left: 200, top: 400, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.1)) }}>
        <Tex tex={T`1-\dfrac13=\dfrac23`} size={56} />
      </div>
      <div style={{ position: 'absolute', left: 850, top: 400, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.6)) }}>
        <Tex tex={T`\text{first stop: }\dfrac32`} size={54} color={C.blue} />
      </div>
      <div style={{ position: 'absolute', left: 200, top: 560, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.1)) }}>
        <span style={{ display: 'inline-block' }}><Tex tex={T`2+3-\dfrac32`} size={60} color={C.green} /></span><span style={{ display: 'inline-block', marginLeft: 12, ...fadeUp(f, at(scene, 3, 0.6)) }}><Tex tex={T`=\dfrac72`} size={60} color={C.green} /></span>
      </div>
      <Answer x={1480} y={600} value="7/2" start={at(scene, 3, 0.92)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.15)) }}>
        <div style={{ background: C.card, borderRadius: 28, padding: '26px 56px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`\text{later}=\text{wait}_1+\text{wait}_2-\text{earlier}`} size={64} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.15)) }}>
        <div style={{ background: C.card, borderRadius: 28, padding: '26px 56px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`\text{earlier}=\dfrac{1}{P(\text{someone stops})}`} size={64} />
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  single: Single,
  grid: Grid,
  left: Left,
  trick: Trick,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the hook + two dice over two round tracks, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Wait for', <span key="b"><span style={{ color: GREEN }}>BOTH</span>?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Die cx={170} cy={140} s={210} face={6} color={GREEN} on={1} />
      <Die cx={500} cy={140} s={210} face={5} color={VIO} on={1} />
      <g fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle">
        <text x={170} y={296} fill={GREEN}>Ann</text>
        <text x={500} y={296} fill={VIO}>Bob</text>
      </g>
      {[{ y: 405, c: GREEN }, { y: 545, c: VIO }].map((t) => (
        <g key={t.y}>
          <line x1={34} y1={t.y} x2={560} y2={t.y} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
          {range(9).map((i) => (
            <g key={i}>
              <circle cx={40 + i * 62} cy={t.y} r={27} fill={C.card} stroke={t.c} strokeWidth={5} />
              <text x={40 + i * 62} y={t.y} fontFamily={NUNITO} fontWeight={900} fontSize={30} textAnchor="middle" dominantBaseline="central" fill={C.ink}>{i + 1}</text>
            </g>
          ))}
          <line x1={625} y1={t.y + 26} x2={625} y2={t.y - 60} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <path d={`M 625 ${t.y - 60} l 50 0 l 0 40 l -50 0 z`} fill={RED} />
          <text x={650} y={t.y - 39} fontFamily={NUNITO} fontWeight={900} fontSize={36} fill="#fff" textAnchor="middle" dominantBaseline="central">?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
