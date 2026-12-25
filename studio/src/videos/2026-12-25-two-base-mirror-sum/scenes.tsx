import { interpolate, useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark, Pill } from '../../lib/ui';
import { Arc, BASE, Box, ChipBox, ChipRow, Chime, ChoiceRow, CR, Cross, Dashed, Fade, Gone, L, ListFig, NEVER, TICK, CHIME, Tick, Tiles, TrapCard, Tx, type StEntry, type StateMap } from './parts';

const MULT4 = [4, 8, 16, 20, 28, 40, 52, 56, 68, 80, 100, 112, 160, 164];
const SIG = (s: string) => ({ __html: s });
void SIG;

/** Same state for each n, frames spread from a to b. */
const seq = (ns: number[], k: StEntry[0], a: number, b: number, m: StateMap = {}): StateMap => {
  ns.forEach((n, i) => { m[n] = [k, Math.round(a + ((b - a) * i) / Math.max(1, ns.length - 1))]; });
  return m;
};
const all = (ns: number[], k: StEntry[0], a: number, m: StateMap = {}): StateMap => {
  for (const n of ns) m[n] = [k, a];
  return m;
};

// ============================================================ intro
const Robot: React.FC<{ x: number; color: string; label: string; lit: number; card?: { at: number; d: string[]; base: 3 | 4 } }> = ({ x, color, label, lit, card }) => {
  const f = useCurrentFrame();
  const p = ease(f, lit, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 220, width: 300, height: 400 }}>
        <div style={{ position: 'absolute', left: 70, top: 0, width: 160, height: 130, borderRadius: 34, background: '#fff', border: `8px solid ${color}`, boxSizing: 'border-box', boxShadow: p > 0 ? `0 0 ${50 * p}px ${14 * p}px ${color}77` : undefined }}>
          <div style={{ position: 'absolute', left: 30, top: 44, width: 28, height: 28, borderRadius: '50%', background: p > 0.3 ? color : C.ink }} />
          <div style={{ position: 'absolute', right: 30, top: 44, width: 28, height: 28, borderRadius: '50%', background: p > 0.3 ? color : C.ink }} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 150, width: 300, height: 250, borderRadius: 40, background: '#fff', border: `8px solid ${color}`, boxSizing: 'border-box', transform: `scale(${1 + 0.04 * p})`, boxShadow: p > 0 ? `0 0 ${50 * p}px ${14 * p}px ${color}55` : '0 6px 20px rgba(30,40,80,0.1)' }}>
          <div style={{ marginTop: 70, textAlign: 'center', fontSize: 56, fontWeight: 900, color }}>{label}</div>
        </div>
      </div>
      {card && (
        <div style={{ position: 'absolute', left: x + 5, top: 650, width: 420, ...fadeUp(f, card.at) }}>
          <Tiles x={0} y={0} d={card.d} base={card.base} start={card.at} size={90} label={false} step={4} />
        </div>
      )}
    </>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marbles = [[0, 0], [60, 10], [120, 0], [30, -50], [90, -50], [60, -100], [-40, 20], [160, 20]];
  const cols = [C.violet, C.primary, C.amber, C.blue, C.red];
  return (
    <>
      <Robot x={170} color={BASE[3]} label="base 3" lit={L(scene, 0, 0.55)} card={{ at: L(scene, 1, 0.1), d: ['?', '?', '?'], base: 3 }} />
      <Robot x={1450} color={BASE[4]} label="base 4" lit={L(scene, 0, 0.8)} card={{ at: L(scene, 1, 0.1), d: ['?', '?', '?'], base: 4 }} />
      {marbles.map(([mx, my], i) => (
        <div key={i} style={{ position: 'absolute', left: 840 + mx, top: 520 + my, width: 56, height: 56, borderRadius: '50%', background: cols[i % cols.length], boxShadow: 'inset -8px -8px 14px rgba(0,0,0,0.18)', opacity: 1 }} />
      ))}
      <Fade from={L(scene, 1, 0.3)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d="M650 740 L1270 740 M650 740 L690 712 M650 740 L690 768 M1270 740 L1230 712 M1270 740 L1230 768" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Fade>
      <Tx x={960} y={160} w={900} align="center" start={L(scene, 0, 0.1)} size={62} color={C.ink}>Two robots, one pile</Tx>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: 0 * f }} />
    </>
  );
};

// ============================================================ question
const QCard: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; mark?: boolean; size?: number; y?: number; w?: number; x?: number }> = ({ scene, mark = true, size = 48, y = 140, w = 1680, x = 120 }) => (
  <Box x={x} y={y} w={w} start={2} style={{ fontSize: size, lineHeight: 1.35 }}>
    What is the <Mk on={mark ? L(scene, 2, 0.1) : NEVER}>sum</Mk> of all <Mk on={mark ? L(scene, 0, 0.3) : NEVER}>positive integers less than 200</Mk> that <Mk on={mark ? L(scene, 1, 0.1) : NEVER}>read the same forwards and backwards</Mk> in <Mk on={mark ? L(scene, 1, 0.5) : NEVER}>base 3</Mk> and also in <Mk on={mark ? L(scene, 1, 0.8) : NEVER}>base 4</Mk>?
  </Box>
);
const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => <Mark on={on}>{children}</Mark>;

export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <ChoiceRow x={150} y={480} start={NEVER} stagger={(i) => L(scene, 2, 0.45 + i * 0.07)} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const struck = ease(f, L(scene, 3, 0.7), 10);
  return (
    <>
      <Box x={70} y={130} w={560} start={L(scene, 0, 0.1)} style={{ fontSize: 54, fontWeight: 900, color: C.violet }}>Hi, I'm Vantee!</Box>
      <Box x={680} y={130} w={1170} start={L(scene, 1, 0.15)} color={C.primary} style={{ fontSize: 50 }}>palindrome = same both ways</Box>
      <div style={{ position: 'absolute', left: 1450, top: 330, width: 300, textAlign: 'center', fontSize: 240, fontWeight: 900, color: C.violet, lineHeight: 1, ...fadeUp(f, L(scene, 1, 0.55)) }}>
        <span style={{ position: 'relative' }}>5{struck > 0 && <span style={{ position: 'absolute', left: -10, right: -10, top: 150, height: 14, background: C.red, borderRadius: 7, transform: `scaleX(${struck})`, transformOrigin: 'left' }} />}</span>
      </div>
      <Tiles x={70} y={400} d={['1', '1']} base={4} start={L(scene, 2, 0.05)} places={['4', '1']} />
      <Tx x={620} y={405} start={L(scene, 2, 0.35)} tex="5 = 4 + 1" size={62} />
      <Tick x={1010} y={410} start={L(scene, 2, 0.8)} />
      <Tiles x={70} y={620} d={['1', '2']} base={3} start={L(scene, 3, 0.05)} places={['3', '1']} />
      <Tx x={620} y={625} start={L(scene, 3, 0.35)} tex="5 = 3 + 2" size={62} />
      <Cross x={1010} y={630} start={L(scene, 3, 0.65)} />
      <Box x={330} y={735} w={1250} start={L(scene, 4, 0.1)} align="center" style={{ fontSize: 46 }}>
        <span style={{ color: BASE[3] }}>base 3</span> <Tick2 /> and <span style={{ color: BASE[4] }}>base 4</span> <Tick2 /> → add
      </Box>
    </>
  );
};
const Tick2: React.FC = () => (
  <svg width={46} height={46} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={C.green} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} mark={false} size={44} y={120} w={1100} x={70} />
    <ChoiceRow x={70} y={560} start={6} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ============================================================ sol1-plan
export const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0);
  const b = L(scene, 2, 0);
  const planO = 1 - ease(f, a, 10);
  const r2 = L(scene, 2, 0.35);
  return (
    <>
      <div style={{ opacity: planO }}>
        <Box x={150} y={300} w={760} start={L(scene, 0, 0.3)} style={{ fontSize: 64, fontWeight: 900 }}><span style={{ color: C.violet }}>1</span> List in base 3</Box>
        <Tx x={950} y={315} start={L(scene, 0, 0.5)} size={80} color={C.muted}>→</Tx>
        <Box x={1050} y={300} w={720} start={L(scene, 0, 0.7)} style={{ fontSize: 64, fontWeight: 900 }}><span style={{ color: C.primary }}>2</span> Test in base 4</Box>
      </div>
      <Fade from={a} to={b}>
        <Tx x={350} y={190} start={a + 4} size={56} color={BASE[3]}>base 3 digits</Tx>
        {['0', '1', '2'].map((d, i) => (
          <Tiles key={d} x={350 + i * 200} y={310} d={[d]} base={3} start={a + 8 + i * 14} size={150} label={false} />
        ))}
      </Fade>
      <ListFig rowAt={[b, r2]} />
      <Tiles x={60} y={690} d={['1', '1']} base={3} start={L(scene, 2, 0.5)} places={['3', '1']} />
      <Tx x={475} y={705} start={L(scene, 2, 0.6)} tex="11_3 = 3 + 1 = 4" size={48} />
      <Tiles x={960} y={690} d={['2', '2']} base={3} start={L(scene, 2, 0.8)} places={['3', '1']} />
      <Tx x={1360} y={705} start={L(scene, 2, 0.9)} tex="22_3 = 6 + 2 = 8" size={48} />
    </>
  );
};

// ============================================================ sol1-three
export const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mid = (l: number) => (f < L(scene, l, 0.35) ? 'm' : f < L(scene, l, 0.55) ? '0' : f < L(scene, l, 0.75) ? '1' : '2');
  const chipAt: Record<number, number> = {
    10: L(scene, 1, 0.38), 13: L(scene, 1, 0.58), 16: L(scene, 1, 0.78),
    20: L(scene, 2, 0.38), 23: L(scene, 2, 0.58), 26: L(scene, 2, 0.78),
  };
  const bounce = interpolate(f, [L(scene, 0, 0.55), L(scene, 0, 0.7), L(scene, 0, 0.85)], [560, 700, 570], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bo = ease(f, L(scene, 0, 0.55), 6) * (1 - ease(f, L(scene, 0, 0.9), 8));
  const x0 = 60 + 190;
  const tile = (i: number) => x0 + i * 94 + 42;
  return (
    <>
      <ListFig rowAt={[0, 0]} chipAt={chipAt} />
      <Fade from={0} to={L(scene, 1, 0)}>
        <Tiles x={60} y={690} d={['a', 'm', 'a']} base={3} start={L(scene, 0, 0.05)} places={['9', '3', '1']} />
        <Arc x1={tile(0)} x2={tile(2)} y={790} h={22} color={C.violet} start={L(scene, 0, 0.3)} arrow />
        <Tx x={560} y={700} start={L(scene, 0, 0.4)} size={46} color={C.violet}>last copies first</Tx>
        <div style={{ position: 'absolute', left: tile(0) - 30, top: bounce, fontSize: 80, fontWeight: 900, color: C.red, opacity: bo }}>0</div>
        <Tx x={560} y={770} start={L(scene, 0, 0.6)} size={46} color={C.red}>can't start with 0</Tx>
      </Fade>
      <Fade from={L(scene, 1, 0)} to={L(scene, 2, 0)}>
        <Tiles x={60} y={690} d={['1', mid(1), '1']} base={3} start={L(scene, 1, 0.05)} places={['9', '3', '1']} />
        <Tx x={560} y={700} start={L(scene, 1, 0.15)} tex="9 + 1 = 10" size={62} />
        <Tx x={960} y={705} start={L(scene, 1, 0.55)} size={50} color={C.violet}>middle +3 each step</Tx>
      </Fade>
      <Fade from={L(scene, 2, 0)}>
        <Tiles x={60} y={690} d={['2', mid(2), '2']} base={3} start={L(scene, 2, 0.05)} places={['9', '3', '1']} />
        <Tx x={560} y={700} start={L(scene, 2, 0.15)} tex="18 + 2 = 20" size={62} />
        <Tx x={960} y={705} start={L(scene, 2, 0.5)} size={50} color={C.violet}>+3 again</Tx>
      </Fade>
    </>
  );
};

// ============================================================ sol1-four
export const Four: SceneComponent = ({ scene }) => {
  const chipAt = { 28: L(scene, 1, 0.12), 40: L(scene, 1, 0.25), 52: L(scene, 1, 0.38), 56: L(scene, 1, 0.6), 68: L(scene, 1, 0.72), 80: L(scene, 1, 0.84) };
  const x0 = 250;
  const c = (i: number) => x0 + i * 94 + 42;
  return (
    <>
      <ListFig rowAt={[0, 0, 0]} chipAt={chipAt} />
      <Tiles x={60} y={690} d={['a', 'b', 'b', 'a']} base={3} start={L(scene, 0, 0.05)} places={['27', '9', '3', '1']} />
      <Arc x1={c(0)} x2={c(3)} y={788} h={20} color={C.violet} start={L(scene, 0, 0.3)} />
      <Arc x1={c(1)} x2={c(2)} y={788} h={12} color={C.amber} start={L(scene, 0, 0.55)} />
      <Fade from={0} to={L(scene, 1, 0)}>
        <Tx x={760} y={650} start={L(scene, 0, 0.3)} tex="27 + 1 = 28" size={58} color={C.violet} />
        <Tx x={760} y={745} start={L(scene, 0, 0.55)} tex="9 + 3 = 12" size={58} color={C.amber} />
      </Fade>
      <Fade from={L(scene, 1, 0)}>
        <Tx x={760} y={650} start={L(scene, 1, 0.15)} tex="28 \to 40 \to 52 \quad (+12)" size={54} />
        <Tx x={760} y={745} start={L(scene, 1, 0.55)} tex="2 \times 28 = 56 \to 56, 68, 80" size={54} />
      </Fade>
    </>
  );
};

// ============================================================ sol1-five
export const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipAt: Record<number, number> = {
    82: L(scene, 1, 0.1), 91: L(scene, 1, 0.45), 100: L(scene, 1, 0.8),
    112: L(scene, 2, 0.15), 121: L(scene, 2, 0.28), 130: L(scene, 2, 0.4),
    142: L(scene, 2, 0.65), 151: L(scene, 2, 0.77), 160: L(scene, 2, 0.89),
    164: L(scene, 3, 0.15), 173: L(scene, 3, 0.3), 182: L(scene, 3, 0.45), 194: L(scene, 3, 0.6),
  };
  const st: StateMap = { 82: ['glow', L(scene, 1, 0.1), L(scene, 1, 0.45)], 91: ['glow', L(scene, 1, 0.45), L(scene, 1, 0.8)], 100: ['glow', L(scene, 1, 0.8), L(scene, 2, 0)] };
  const c = (i: number) => 250 + i * 94 + 42;
  void f;
  return (
    <>
      <ListFig rowAt={[0, 0, 0, 0]} chipAt={chipAt} st={st} />
      <Tiles x={60} y={690} d={['a', 'b', 'm', 'b', 'a']} base={3} start={L(scene, 0, 0.05)} places={['81', '27', '9', '3', '1']} />
      <Arc x1={c(0)} x2={c(4)} y={788} h={20} color={C.violet} start={L(scene, 0, 0.25)} />
      <Arc x1={c(1)} x2={c(3)} y={788} h={12} color={C.amber} start={L(scene, 0, 0.5)} />
      <Fade from={0} to={L(scene, 1, 0)}>
        <Tx x={860} y={625} start={L(scene, 0, 0.25)} tex="81 + 1 = 82" size={54} color={C.violet} />
        <Tx x={860} y={690} start={L(scene, 0, 0.5)} tex="27 + 3 = 30" size={54} color={C.amber} />
        <Tx x={860} y={755} start={L(scene, 0, 0.75)} tex="\text{middle} = 9" size={54} />
      </Fade>
      <Fade from={L(scene, 1, 0)} to={L(scene, 2, 0)}>
        <Tx x={860} y={650} start={L(scene, 1, 0.1)} tex="82 \to 91 \to 100 \quad (+9)" size={54} />
      </Fade>
      <Fade from={L(scene, 2, 0)} to={L(scene, 3, 0)}>
        <Tx x={860} y={650} start={L(scene, 2, 0.1)} tex="+30: 112, 121, 130" size={54} color={C.amber} />
        <Tx x={860} y={735} start={L(scene, 2, 0.6)} tex="+30: 142, 151, 160" size={54} color={C.amber} />
      </Fade>
      <Fade from={L(scene, 3, 0)} to={L(scene, 4, 0)}>
        <Tx x={860} y={640} start={L(scene, 3, 0.05)} tex="2 \times 82 = 164" size={54} color={C.violet} />
        <ChipBox x={860} y={725} n={203} show={L(scene, 3, 0.7)} st={['crossed', L(scene, 3, 0.8)]} />
        <Tx x={1000} y={730} start={L(scene, 3, 0.8)} tex="203 > 200" size={54} color={CR} />
      </Fade>
      <Fade from={L(scene, 4, 0)}>
        <Tx x={860} y={650} start={L(scene, 4, 0.1)} tex="2 + 2 + 6 + 6 + 13 = 29" size={60} />
        <Tx x={860} y={740} start={L(scene, 4, 0.55)} tex="29, \text{ not } 199" size={60} color={C.violet} />
      </Fade>
    </>
  );
};

// ============================================================ sol1-fours
export const Fours: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = seq(MULT4, 'crossed', L(scene, 1, 0.4), L(scene, 1, 0.95));
  const tx = (i: number) => 60 + 190 + i * 94 + 42;
  void tx;
  return (
    <>
      <ListFig rowAt={[0, 0, 0, 0, 0]} st={st} boxRow={{ r: 3, at: L(scene, 2, 0.05) }} />
      <Fade from={0} to={L(scene, 2, 0)}>
        <Tiles x={40} y={690} d={['1', '1', '0']} base={4} start={L(scene, 0, 0.05)} places={['16', '4', '1']} glow={{ at: L(scene, 0, 0.55), idx: [2] }} />
        <Tx x={560} y={700} start={L(scene, 0, 0.3)} tex="20 = 16 + 4" size={52} />
      </Fade>
      <Fade from={L(scene, 1, 0)} to={L(scene, 2, 0)}>
        <Tiles x={960} y={690} d={['0', '1', '1']} base={4} start={L(scene, 1, 0.05)} ring={{ at: L(scene, 1, 0.2), color: CR, idx: [0] }} />
        <Cross x={1530} y={700} start={L(scene, 1, 0.3)} size={72} />
        <Tx x={960} y={795} start={L(scene, 1, 0.12)} size={40} color={C.muted}>read backwards</Tx>
      </Fade>
      <Fade from={L(scene, 2, 0)}>
        <Tx x={100} y={700} start={L(scene, 2, 0.3)} tex="29 - 14 = 15 \text{ left}" size={76} color={C.violet} />
      </Fade>
      <Fade from={0} to={L(scene, 1, 0)}>
        <Tx x={560} y={775} start={L(scene, 0, 0.6)} size={48} color={C.primary}>last digit 0 in base 4</Tx>
      </Fade>
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

// ============================================================ sol1-ends
const CARRY: StateMap = all(MULT4, 'crossed', 0);
export const Ends: SceneComponent = ({ scene }) => {
  const st: StateMap = { ...CARRY };
  all([1, 2], 'win', L(scene, 0, 0.3), st);
  st[10] = ['win', L(scene, 2, 0.45)];
  st[13] = ['crossed', L(scene, 2, 0.8)];
  all([23, 26], 'crossed', L(scene, 3, 0.7), st);
  seq([82, 91, 151, 173, 194], 'crossed', L(scene, 4, 0.45), L(scene, 4, 0.95), st);
  const mini = [
    { n: 82, d: ['1', '1', '0', '2'] }, { n: 91, d: ['1', '1', '2', '3'] }, { n: 151, d: ['2', '1', '1', '3'] }, { n: 173, d: ['2', '2', '3', '1'] }, { n: 194, d: ['3', '0', '0', '2'] },
  ];
  return (
    <>
      <ListFig rowAt={[0, 0, 0, 0, 0]} st={st} />
      <Fade from={L(scene, 1, 0)} to={L(scene, 2, 0)}>
        <Tiles x={40} y={690} d={['first', '...', 'last']} base={4} start={L(scene, 1, 0.1)} ring={{ at: L(scene, 1, 0.45), color: C.violet, idx: [0, 2] }} />
        <Tx x={820} y={700} start={L(scene, 1, 0.3)} size={50}>last digit = remainder ÷ 4</Tx>
      </Fade>
      <Fade from={L(scene, 2, 0)} to={L(scene, 3, 0)}>
        <Tiles x={40} y={670} d={['2', '2']} base={4} start={L(scene, 2, 0.1)} places={['4', '1']} />
        <Tx x={230} y={774} start={L(scene, 2, 0.25)} tex="10 = 2 \times 4 + 2" size={48} />
        <Tick x={470} y={680} start={L(scene, 2, 0.45)} />
        <Tiles x={980} y={670} d={['3', '1']} base={4} start={L(scene, 2, 0.55)} places={['4', '1']} />
        <Tx x={1170} y={774} start={L(scene, 2, 0.65)} tex="13 = 3 \times 4 + 1" size={48} />
        <Cross x={1410} y={680} start={L(scene, 2, 0.85)} />
      </Fade>
      <Fade from={L(scene, 3, 0)} to={L(scene, 4, 0)}>
        <Tiles x={40} y={670} d={['1', '1', '3']} base={4} start={L(scene, 3, 0.1)} places={['16', '4', '1']} ring={{ at: L(scene, 3, 0.5), color: CR, idx: [0, 2] }} />
        <Tx x={230} y={774} start={L(scene, 3, 0.25)} tex="23 = 16 + 4 + 3" size={48} />
        <Cross x={565} y={680} start={L(scene, 3, 0.65)} />
        <Tiles x={980} y={670} d={['1', '2', '2']} base={4} start={L(scene, 3, 0.3)} places={['16', '4', '1']} ring={{ at: L(scene, 3, 0.55), color: CR, idx: [0, 2] }} />
        <Tx x={1170} y={774} start={L(scene, 3, 0.4)} tex="26 = 16 + 8 + 2" size={48} />
        <Cross x={1505} y={680} start={L(scene, 3, 0.8)} />
      </Fade>
      <Fade from={L(scene, 4, 0)}>
        {mini.map((m, i) => {
          const s = L(scene, 4, 0.05 + i * 0.1);
          return (
            <div key={m.n}>
              <Tiles x={30 + i * 376} y={680} d={m.d} base={4} size={78} step={3} label={false} start={s} places={i === 0 ? ['64', '', '', ''] : undefined} ring={{ at: s + 14, color: CR, idx: [0, 3] }} />
              <Tx x={30 + i * 376} y={772} start={s + 8} tex={`${m.n}`} size={48} />
              <Cross x={30 + i * 376 + 255} y={774} start={L(scene, 4, 0.45 + i * 0.1)} size={52} />
            </div>
          );
        })}
      </Fade>
    </>
  );
};

// ============================================================ sol1-last
const CARRY2 = (scene: Parameters<SceneComponent>[0]['scene']): StateMap => {
  const st: StateMap = { ...CARRY };
  all([1, 2, 10], 'win', 0, st);
  all([13, 23, 26, 82, 91, 151, 173, 194], 'crossed', 0, st);
  void scene;
  return st;
};
export const Last: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = CARRY2(scene);
  st[121] = ['crossed', L(scene, 1, 0.22)];
  st[142] = ['crossed', L(scene, 1, 0.34)];
  st[182] = ['crossed', L(scene, 1, 0.46)];
  st[130] = ['win', L(scene, 1, 0.85)];
  const cols = [
    { n: 121, d: ['1', '3', '2', '1'], u: 0.12 },
    { n: 130, d: ['2', '0', '0', '2'], u: 0.65 },
    { n: 142, d: ['2', '0', '3', '2'], u: 0.24 },
    { n: 182, d: ['2', '3', '1', '2'], u: 0.36 },
  ];
  const gone = f >= L(scene, 1, 0.55);
  const terms = [1, 2, 10, 130];
  const tAt = [0.12, 0.3, 0.47, 0.64];
  return (
    <>
      <ListFig rowAt={[0, 0, 0, 0, 0]} st={st} />
      <Fade from={0} to={L(scene, 2, 0)}>
        {cols.map((c, i) => {
          const x = 60 + i * 440;
          const open = f >= L(scene, 1, c.u);
          const fail = c.n !== 130;
          const o = fail && gone ? 1 - ease(f, L(scene, 1, 0.55), 10) : 1;
          return (
            <div key={c.n} style={{ opacity: o }}>
              <Tx x={x} y={625} start={L(scene, 0, 0.1 + i * 0.1)} size={36} color={BASE[4]}>base 4</Tx>
              <Tiles x={x} y={680} d={open ? c.d : [c.d[0], '?', '?', c.d[3]]} base={4} size={80} step={3} label={false} start={L(scene, 0, 0.1 + i * 0.1)} covered={open ? [] : [1, 2]} ring={{ at: L(scene, 0, 0.5), color: C.green, idx: [0, 3] }} />
              <Tx x={x} y={774} start={L(scene, 0, 0.2 + i * 0.1)} tex={`= ${c.n}`} size={48} />
              {open && fail && <Cross x={x + 200} y={776} start={L(scene, 1, c.u + 0.06)} size={52} />}
              {open && !fail && <Tick x={x + 200} y={776} start={L(scene, 1, c.u + 0.12)} size={52} />}
            </div>
          );
        })}
        <Tx x={960} y={622} start={L(scene, 1, 0.62)} tex="2 \times 64 + 2 = 130" size={54} color={C.green} />
        <Tiles x={960} y={752} d={['1', '1', '2', '1', '1']} base={3} size={78} start={L(scene, 1, 0.75)} places={['81', '27', '9', '3', '1']} />
      </Fade>
      <Fade from={L(scene, 2, 0)}>
        <div style={{ position: 'absolute', left: 80, top: 640, display: 'flex', alignItems: 'center', gap: 20, fontSize: 80, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
          {terms.map((t, i) => {
            const s = L(scene, 2, tAt[i]);
            const p = ease(f, s, 12);
            return (
              <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                {i > 0 && <span style={{ opacity: p }}>+</span>}
                <span style={{ opacity: p, transform: `translateY(${(1 - p) * -120}px)`, background: C.green, color: '#fff', borderRadius: 18, padding: '0 22px', display: 'inline-block' }}>{t}</span>
              </span>
            );
          })}
          <span style={{ opacity: ease(f, L(scene, 2, 0.8), 10) }}>= 143</span>
        </div>
        <Pill x={110} y={760} color={C.green} style={{ opacity: ease(f, L(scene, 2, 0.9), 10) }}>Choice C</Pill>
      </Fade>
      <Answer x={1700} y={730} value="143" start={L(scene, 2, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-five
export const Rule: SceneComponent = ({ scene }) => {
  const c = (i: number) => 250 + i * 110 + 50;
  return (
    <>
      <Box x={60} y={130} w={1000} start={L(scene, 0, 0.1)} color={BASE[4]} style={{ fontSize: 46 }}>a four-digit palindrome in base 4</Box>
      <Tiles x={60} y={350} d={['a', 'b', 'b', 'a']} base={4} size={100} start={L(scene, 0, 0.3)} places={['64', '16', '4', '1']} />
      <Arc x1={c(0)} x2={c(3)} y={470} h={30} color={C.violet} start={L(scene, 1, 0.1)} />
      <Arc x1={c(1)} x2={c(2)} y={470} h={16} color={C.amber} start={L(scene, 1, 0.55)} />
      <Tx x={950} y={290} start={L(scene, 1, 0.2)} tex="64 + 1 = 65" size={64} color={C.violet} />
      <Tx x={950} y={390} start={L(scene, 1, 0.65)} tex="16 + 4 = 20" size={64} color={C.amber} />
      <Tx x={950} y={500} start={L(scene, 2, 0.1)} tex="65 \times a + 20 \times b" size={64} />
      <Tx x={950} y={600} start={L(scene, 2, 0.3)} tex="65 = 5 \times 13" size={60} color={C.violet} />
      <Tx x={950} y={690} start={L(scene, 2, 0.45)} tex="20 = 5 \times 4" size={60} color={C.amber} />
      <Fade from={L(scene, 2, 0.7)}>
        <div style={{ position: 'absolute', left: 1330, top: 640, border: `8px solid ${C.green}`, color: C.green, borderRadius: 18, padding: '6px 26px', fontSize: 56, fontWeight: 900, transform: 'rotate(-6deg)', whiteSpace: 'nowrap' }}>multiple of 5</div>
      </Fade>
    </>
  );
};

// ============================================================ sol2-use
export const Use: SceneComponent = ({ scene }) => {
  const R5 = [82, 91, 100, 112, 121, 130, 142, 151, 160, 164, 173, 182, 194];
  const other10 = R5.filter((n) => ![100, 130, 160].includes(n));
  const st: StateMap = {};
  seq(other10, 'crossed', L(scene, 1, 0.4), L(scene, 1, 0.75), st);
  all([130], 'glow', L(scene, 1, 0.2), st);
  st[130] = [['glow', L(scene, 1, 0.2), L(scene, 3, 0.2)], ['win', L(scene, 3, 0.2)]] as unknown as StEntry[];
  st[100] = [['glow', L(scene, 1, 0.2)], ['crossed', L(scene, 2, 0.35)]] as unknown as StEntry[];
  st[160] = [['glow', L(scene, 1, 0.2)], ['crossed', L(scene, 2, 0.7)]] as unknown as StEntry[];
  all([28, 40, 52, 56, 68, 80], 'crossed', L(scene, 3, 0.2), st);
  all([4, 8, 16, 20], 'crossed', L(scene, 3, 0.4), st);
  all([13, 23, 26], 'crossed', L(scene, 3, 0.6), st);
  all([1, 2, 10], 'win', L(scene, 3, 0.75), st);
  const p = (k: number) => k;
  void p;
  return (
    <>
      <ListFig rowAt={[0, 0, 0, 0, 0]} st={st} boxRow={{ r: 4, at: L(scene, 0, 0.15) }} />
      <Fade from={0} to={L(scene, 1, 0)}>
        <Tx x={100} y={700} start={L(scene, 0, 0.3)} tex="64 \text{ to } 255: \text{ four digits in base 4}" size={58} color={BASE[4]} />
      </Fade>
      <Fade from={L(scene, 1, 0)} to={L(scene, 2, 0)}>
        <Tx x={100} y={700} start={L(scene, 1, 0.1)} tex="\text{multiple of 5? keep: } 100, 130, 160" size={58} color={C.green} />
      </Fade>
      <Fade from={L(scene, 2, 0)} to={L(scene, 3, 0)}>
        <Tx x={100} y={655} start={L(scene, 2, 0.3)} tex="100 = 4 \times 25" size={58} color={CR} />
        <Tx x={100} y={735} start={L(scene, 2, 0.65)} tex="160 = 4 \times 40" size={58} color={CR} />
      </Fade>
      <Fade from={L(scene, 3, 0)} to={L(scene, 4, 0)}>
        <Tx x={100} y={636} start={L(scene, 3, 0.05)} tex="130 = 2002_4" size={54} color={C.green} />
        <Tick x={540} y={640} start={L(scene, 3, 0.1)} size={56} />
        <Tx x={1000} y={650} start={L(scene, 3, 0.25)} size={48} color={CR}>row 4: all multiples of 4</Tx>
        <Tx x={100} y={706} start={L(scene, 3, 0.6)} tex="13 = 31_4, \; 23 = 113_4, \; 26 = 122_4" size={48} color={CR} />
        <Tx x={100} y={766} start={L(scene, 3, 0.82)} tex="1 + 2 + 10 + 130 = 143" size={52} color={C.green} />
      </Fade>
      <Chime at={L(scene, 3, 0.98)} />
      <Fade from={L(scene, 4, 0)}>
        <Box x={260} y={680} w={1400} start={L(scene, 4, 0.1)} color={C.primary} align="center" style={{ fontSize: 60, fontWeight: 900 }}>Long list? One rule clears most of it.</Box>
      </Fade>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const T = (s: string) => <Tex tex={s} size={50} />;
  return (
    <>
      <TrapCard x={60} y={120} start={L(scene, 0, 0.05)} letter="A" sub="133 = missing the 10"
        note={<Tex tex="10 = 101_3 = 22_4" size={48} color={C.primary} />}>
        {T('1 + 2')}<Gone>+ 10</Gone>{T('{+}\\; 130 = 133')}
      </TrapCard>
      <TrapCard x={980} y={120} start={L(scene, 1, 0.05)} letter="B" sub="142 = missing the 1"
        note={<Tx2>a single digit counts too</Tx2>}>
        <Gone>1 +</Gone>{T('2 + 10 + 130 = 142')}
      </TrapCard>
      <TrapCard x={60} y={440} start={L(scene, 2, 0.05)} letter="D" sub="what you'd get adding 10 twice"
        note={<Tex tex="143 + 10 = 153" size={48} color={C.muted} />}>
        {T('1 + 2\\;{+}\\;')}<Dashed>10</Dashed>{T('\\;{+}\\;')}<Dashed>10</Dashed>{T('\\;{+}\\; 130')}
      </TrapCard>
      <TrapCard x={980} y={440} start={L(scene, 3, 0.05)} letter="E" sub="what you'd get adding 130 twice"
        note={<Tex tex="143 + 130 = 273" size={48} color={C.muted} />}>
        {T('1 + 2 + 10\\;{+}\\;')}<Dashed>130</Dashed>{T('\\;{+}\\;')}<Dashed>130</Dashed>
      </TrapCard>
      <Pill x={170} y={758} color={BASE[3]} style={{ opacity: ease(useCurrentFrame(), L(scene, 4, 0.1), 10) }}>base 3 list</Pill>
      <ChipBox x={650} y={752} n={10} show={L(scene, 4, 0.15)} st={['win', L(scene, 4, 0.15)]} />
      <Pill x={800} y={758} color={BASE[4]} style={{ opacity: ease(useCurrentFrame(), L(scene, 4, 0.3), 10) }}>base 4 list</Pill>
      <Tx x={1120} y={758} start={L(scene, 4, 0.5)} size={56} color={C.violet}>add it once</Tx>
    </>
  );
};
const Tx2: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{children}</div>;

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; start: number; size?: number }> = ({ x, y, w, start, size = 54 }) => (
  <Box x={x} y={y} w={w} start={start} style={{ fontSize: size, lineHeight: 1.35 }}>
    What is the sum of all positive integers less than 50 that read the same forwards and backwards in <span style={{ color: BASE[3] }}>base 3</span> and also in <span style={{ color: BASE[5] }}>base 5</span>?
  </Box>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fade from={0}>
      <Tx x={960} y={170} w={1600} align="center" start={L(scene, 0, 0.1)} size={64} color={C.violet}>Your turn!</Tx>
    </Fade>
    <VCard x={120} y={560} w={1680} start={L(scene, 1, 0.05)} />
  </>
);

// ============================================================ try2
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <ListFig rowAt={[0, 0, 0, 0]} rows={4} />
    <VCard x={70} y={590} w={1150} start={4} size={42} />
    <Countdown scene={scene} seconds={5} x={1560} y={440} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const ns = [1, 2, 4, 8, 10, 13, 16, 20, 23, 26, 28, 40];
  const st: StateMap = {};
  seq([10, 20, 40], 'crossed', L(scene, 1, 0.5), L(scene, 1, 0.9), st);
  seq([1, 2, 4], 'win', L(scene, 2, 0.4), L(scene, 2, 0.8), st);
  seq([8, 13, 16, 23], 'crossed', L(scene, 3, 0.35), L(scene, 3, 0.9), st);
  st[28] = ['crossed', L(scene, 4, 0.4)];
  st[26] = ['win', L(scene, 4, 0.8)];
  const d3 = [['1', '3', '8'], ['2', '3', '13'], ['3', '1', '16'], ['4', '3', '23']];
  return (
    <>
      <ChipRow x={80} y={140} ns={ns} start={L(scene, 0, 0.1)} st={st} pitch={146} />
      <Fade from={L(scene, 1, 0)} to={L(scene, 2, 0)}>
        <Tx x={100} y={400} start={L(scene, 1, 0.1)} size={54}>in base 5, multiples of 5 end in 0</Tx>
        <Tiles x={100} y={520} d={['2', '0']} base={5} start={L(scene, 1, 0.2)} places={['5', '1']} />
        <Tx x={560} y={525} start={L(scene, 1, 0.3)} tex="10 = 2 \times 5 + 0 = 20_5" size={56} />
      </Fade>
      <Fade from={L(scene, 2, 0)} to={L(scene, 3, 0)}>
        <Tiles x={100} y={500} d={['4']} base={5} start={L(scene, 2, 0.3)} />
        <Tx x={470} y={510} start={L(scene, 2, 0.5)} tex="4 = 11_3 = 4_5" size={60} color={C.green} />
      </Fade>
      <Fade from={L(scene, 3, 0)} to={L(scene, 4, 0)}>
        <Tx x={40} y={395} start={L(scene, 3, 0.05)} size={38} color={BASE[5]}>BASE 5</Tx>
        {d3.map((m, i) => (
          <div key={m[2]}>
            <Tiles x={40 + i * 470} y={500} d={[m[0], m[1]]} base={5} start={L(scene, 3, 0.1 + i * 0.12)} label={false} places={['5', '1']} />
            <Tx x={40 + i * 470} y={598} start={L(scene, 3, 0.15 + i * 0.12)} tex={`= ${m[2]}`} size={48} />
            <Cross x={40 + i * 470 + 200} y={510} start={L(scene, 3, 0.35 + i * 0.14)} size={56} />
          </div>
        ))}
      </Fade>
      <Fade from={L(scene, 4, 0)} to={L(scene, 5, 0)}>
        <Tiles x={40} y={500} d={['1', '0', '3']} base={5} start={L(scene, 4, 0.1)} places={['25', '5', '1']} />
        <Tx x={540} y={510} start={L(scene, 4, 0.2)} tex="28 = 25 + 3" size={52} />
        <Cross x={540} y={600} start={L(scene, 4, 0.4)} size={56} />
        <Tiles x={980} y={500} d={['1', '0', '1']} base={5} start={L(scene, 4, 0.55)} places={['25', '5', '1']} label={false} />
        <Tx x={1300} y={510} start={L(scene, 4, 0.65)} tex="26 = 25 + 1" size={52} color={C.green} />
        <Tick x={1300} y={600} start={L(scene, 4, 0.8)} size={56} />
        <Tx x={1380} y={605} start={L(scene, 4, 0.85)} tex="= 222_3" size={50} color={BASE[3]} />
      </Fade>
      <Fade from={L(scene, 5, 0)}>
        <Tx x={150} y={520} start={L(scene, 5, 0.1)} tex="1 + 2 + 4 + 26 = 33" size={84} color={C.green} />
      </Fade>
      <Answer x={1700} y={580} value="33" start={L(scene, 5, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Box x={110} y={190} w={800} start={L(scene, 0, 0.15)} color={BASE[3]} style={{ fontSize: 54, fontWeight: 900 }}>List with one rule</Box>
    <Tx x={940} y={195} start={L(scene, 0, 0.4)} size={80} color={C.muted}>→</Tx>
    <Box x={1030} y={190} w={780} start={L(scene, 0, 0.6)} color={BASE[4]} style={{ fontSize: 54, fontWeight: 900 }}>test with the other</Box>
    <Fade from={L(scene, 1, 0)}>
      <Tiles x={110} y={470} d={['1', '1', '0']} base={4} start={L(scene, 1, 0.1)} places={['16', '4', '1']} ring={{ at: L(scene, 1, 0.45), color: CR, idx: [2] }} />
      <Tx x={620} y={480} start={L(scene, 1, 0.25)} tex="20 = 16 + 4" size={58} />
      <Cross x={1010} y={485} start={L(scene, 1, 0.6)} />
      <Tx x={110} y={640} start={L(scene, 1, 0.5)} size={50} color={CR}>multiple of 4: ends in 0, out</Tx>
    </Fade>
    <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);
