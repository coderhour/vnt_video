import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  BEADS, BIG, BLUE, BeadRow, CHOICES, CKX, CKY, CY, CardBox, Check, Chime, Chip, ChipRow, Chk, GREY, GRN, House, INK, L, Lbl, lerp, lerpM, M, NEVER, OK, ORG, P1, P3, P4, P8, PUR,
  PathDraw, Pillbox, QCard, RED, Row, SX, StreetMap, Svg, T, TICK, endOf, win,
} from './parts';

const cardCh = (w: string) => w.split('') as ('R' | 'U')[];
const seq = (w: string) => { let r = 0, u = 0; return w.split('').map((c) => (c === 'R' ? ++r : ++u)); };

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <StreetMap m={BIG} cols={6} rows={4} />
      <PathDraw m={BIG} word={P3} start={L(scene, 1, 0.05)} per={9} />
      <House m={BIG} x={0} y={0} color={GRN} />
      <House m={BIG} x={6} y={4} color={PUR} />
    </Svg>
    <Lbl x={105} y={775} start={4} size={44} color={C.muted}>(0, 0)</Lbl>
    <Lbl x={735} y={225} start={4} size={44} color={C.muted}>(6, 4)</Lbl>
    <Lbl x={480} y={790} center start={L(scene, 0, 0.3)} size={56} color={BLUE}>6 east →</Lbl>
    <Lbl x={830} y={500} start={L(scene, 0, 0.65)} size={56} color={ORG}>4 north ↑</Lbl>
    <Lbl x={1000} y={330} start={L(scene, 1, 0.08)} size={100} weight={900}>How many turns,<br />on average?</Lbl>
  </>
);

// ============================================================ question
const SMALLQ: M = { ox: 1400, oy: 410, b: 55 };
export const Question: SceneComponent = ({ scene }) => {
  const c1: M = { ox: 1290, oy: 620, b: 110 };
  const c2: M = { ox: 1600, oy: 620, b: 110 };
  const t = L(scene, 2, 0.3);
  const pill = [0.45, 0.62, 0.86].map((x) => L(scene, 4, x));
  const pill2 = [0.2, 0.55].map((x) => L(scene, 5, x));
  return (
    <>
      <QCard scene={scene} x={60} y={120} w={1150} size={40} />
      <Svg>
        <StreetMap m={SMALLQ} cols={6} rows={4} />
        <PathDraw m={SMALLQ} word={P3} start={-99} />
        <House m={SMALLQ} x={0} y={0} color={GRN} />
        <House m={SMALLQ} x={6} y={4} color={PUR} />
        <PathDraw m={c1} word="RU" start={t} per={12} rings={t + 26} />
        <PathDraw m={c2} word="UR" start={t + 36} per={12} rings={t + 62} />
      </Svg>
      <Lbl x={c1.ox + 55} y={455} center start={t} size={44}>→ then ↑</Lbl>
      <Lbl x={c2.ox + 55} y={455} center start={t + 36} size={44}>↑ then →</Lbl>
      <Lbl x={c1.ox + 55} y={670} center start={t + 30} size={46} color={PUR}>turn</Lbl>
      <Lbl x={c2.ox + 55} y={670} center start={t + 66} size={46} color={PUR}>turn</Lbl>
      <ChipRow x={60} y={710} w={335} start={(i) => (i < 3 ? pill[i] : pill2[i - 3])} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const mp: M = { ox: 980, oy: 640, b: 55 };
  const mq: M = { ox: 1420, oy: 640, b: 55 };
  return (
    <>
      <Svg>
        <StreetMap m={BIG} cols={6} rows={4} />
        <PathDraw m={BIG} word={P3} start={L(scene, 2, 0.05)} per={8} rings={L(scene, 2, 0.4)} gap={22} />
        <House m={BIG} x={0} y={0} color={GRN} />
        <House m={BIG} x={6} y={4} color={PUR} />
        <StreetMap m={mp} cols={6} rows={4} op={ease(useCurrentFrame(), L(scene, 3, 0), 10)} />
        <StreetMap m={mq} cols={6} rows={4} op={ease(useCurrentFrame(), L(scene, 3, 0.45), 10)} />
        <PathDraw m={mp} word={P1} start={L(scene, 3, 0.05)} per={5} rings={L(scene, 3, 0.36)} />
        <PathDraw m={mq} word={P8} start={L(scene, 3, 0.5)} per={4} rings={L(scene, 3, 0.7)} gap={3} />
        <House m={mp} x={0} y={0} color={GRN} start={L(scene, 3, 0)} />
        <House m={mp} x={6} y={4} color={PUR} start={L(scene, 3, 0)} />
        <House m={mq} x={0} y={0} color={GRN} start={L(scene, 3, 0.45)} />
        <House m={mq} x={6} y={4} color={PUR} start={L(scene, 3, 0.45)} />
      </Svg>
      <Pillbox x={960} y={150} w={860} start={L(scene, 1, 0.1)} size={50}>expected = average over all the paths</Pillbox>
      <Lbl x={1100} y={460} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} size={84} color={PUR} weight={900}>3 turns</Lbl>
      <Lbl x={mp.ox + 165} y={700} center start={L(scene, 3, 0.4)} size={52} color={PUR}>1 turn</Lbl>
      <Lbl x={mq.ox + 165} y={700} center start={L(scene, 3, 0.88)} size={52} color={PUR}>8 turns</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => {
  const m: M = { ox: 960, oy: 830, b: 50 };
  const f = useCurrentFrame();
  return (
    <>
      <QCard scene={scene} hl={false} x={80} y={120} w={1100} size={36} />
      <ChipRow x={80} y={500} w={270} size={44} cols={3} start={() => 0} />
      <Svg>
        <StreetMap m={m} cols={6} rows={4} />
        <PathDraw m={m} word={P3} start={-99} />
        <House m={m} x={0} y={0} color={GRN} />
        <House m={m} x={6} y={4} color={PUR} />
      </Svg>
      <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ============================================================ sol1-tiny
const TW = ['RRU', 'RUR', 'URR'];
const RY = [330, 470, 610];
const mA = (i: number): M => ({ ox: 120 + 420 * i, oy: 470, b: 170 });
const mB = (i: number): M => ({ ox: 120, oy: RY[i] + 30, b: 60 });
const AX = [540, 800, 1060];
const CXs = [670, 930];
const isTurn = (w: string, c: number) => w[c] !== w[c + 1];

export const Tiny: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, L(scene, 3, 0), 40);
  const tag = ['1 turn', '2 turns', '1 turn'];
  const pulseOn = f >= L(scene, 5, 0) && f < L(scene, 6, 0.6);
  const pulse = pulseOn ? 1 + 0.14 * Math.max(0, Math.sin((f - L(scene, 5, 0)) / 4)) : 1;
  return (
    <>
      <Svg>
        {range(3).map((i) => {
          const m = lerpM(mA(i), mB(i), k);
          const st = L(scene, 1, 0.04 + 0.27 * i);
          return (
            <g key={i}>
              <StreetMap m={m} cols={2} rows={1} op={i === 0 ? 1 : ease(f, L(scene, 1, 0), 10)} />
              <PathDraw m={m} word={TW[i]} start={st} per={12} rings={st + 38} />
              <House m={m} x={0} y={0} color={GRN} start={i === 0 ? -99 : L(scene, 1, 0)} />
              <House m={m} x={2} y={1} color={PUR} start={i === 0 ? -99 : L(scene, 1, 0)} />
            </g>
          );
        })}
        {range(3).map((r) =>
          range(2).map((c) => {
            const tick = isTurn(TW[r], c);
            const t = L(scene, 4, c * 0.5 + 0.05 + r * 0.05);
            const on = f >= t;
            return <Chk key={`${r}${c}`} cx={CXs[c]} cy={RY[r]} r={24} start={L(scene, 3, 0.55)} fill={on && tick ? PUR : undefined} label={on ? (tick ? '✓' : '–') : undefined} scale={on && tick ? pulse : 1} />;
          }),
        )}
      </Svg>
      {range(3).map((i) => <Lbl key={`t${i}`} x={mA(i).ox + 170} y={565} center start={L(scene, 1, 0.45 + 0.2 * i)} end={L(scene, 3, 0)} size={52} color={PUR}>{tag[i]}</Lbl>)}
      <Row x={700} y={710} center tex={T`\dfrac{1+2+1}{3} = \dfrac{4}{3}`} size={72} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} />
      {range(2).map((c) => <Lbl key={`h${c}`} x={CXs[c]} y={270} center start={L(scene, 3, 0.45 + 0.1 * c)} size={34} color={PUR}>checkpoint {c + 1}</Lbl>)}
      {range(3).map((r) =>
        range(3).map((a) => (
          <Lbl key={`a${r}${a}`} x={AX[a]} y={RY[r]} center start={L(scene, 3, 0.5 + 0.03 * (r * 3 + a))} size={84} weight={900} color={TW[r][a] === 'R' ? BLUE : ORG}>{TW[r][a] === 'R' ? '→' : '↑'}</Lbl>
        )),
      )}
      {range(2).map((c) => <Row key={`f${c}`} x={CXs[c]} y={745} center tex={T`\dfrac{2}{3}`} size={60} color={PUR} start={L(scene, 4, 0.5 * c + 0.45)} />)}
      <Row x={1180} y={400} tex={T`\dfrac{2}{3} + \dfrac{2}{3} = \dfrac{4}{3}`} size={64} start={L(scene, 5, 0.12)} />
      <Lbl x={1180} y={520} start={L(scene, 5, 0.5)} size={40}>same 4 turns, counted by column</Lbl>
      <Pillbox x={1160} y={620} w={700} start={L(scene, 6, 0.1)} size={42}>chance of a turn at each checkpoint → add</Pillbox>
    </>
  );
};

// ============================================================ sol1-cards
const SMALL: M = { ox: 1300, oy: 825, b: 55 };
const posOf = (w: string) => {
  const R: number[] = [], U: number[] = [];
  w.split('').forEach((c, i) => (c === 'R' ? R : U).push(i));
  return [...R, ...U];
};
export const Cards: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, L(scene, 1, 0), 30);
  const m = lerpM(BIG, SMALL, k);
  const t1 = ease(f, L(scene, 1, 0.5), 40);
  const t2 = ease(f, L(scene, 2, 0.12), 36);
  const p0 = posOf(P1), p1 = posOf(P3), p2 = posOf(P4);
  return (
    <>
      <Svg>
        <StreetMap m={m} cols={6} rows={4} />
        <PathDraw m={m} word={P3} start={L(scene, 0, 0.05)} per={13} end={L(scene, 1, 0.05)} />
        <PathDraw m={m} word={P3} start={L(scene, 1, 0.62)} per={7} end={L(scene, 2, 0.1)} />
        <PathDraw m={m} word={P4} start={L(scene, 2, 0.42)} per={7} />
        <House m={m} x={0} y={0} color={GRN} />
        <House m={m} x={6} y={4} color={PUR} />
        {range(9).map((i) => <Chk key={i} cx={CKX(i)} cy={CKY} n={i + 1} start={L(scene, 3, 0.05 + 0.07 * i)} />)}
      </Svg>
      <Lbl x={950} y={230} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} size={76} color={BLUE} weight={900}>6 right</Lbl>
      <Lbl x={950} y={335} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} size={76} color={ORG} weight={900}>4 up</Lbl>
      <Row x={950} y={455} tex={T`6 + 4 = 10 \text{ steps}`} size={64} start={L(scene, 0, 0.78)} end={L(scene, 1, 0)} />
      {range(10).map((id) => {
        const lift = (p0[id] !== p1[id] ? Math.sin(Math.PI * t1) : 0) + (p1[id] !== p2[id] ? Math.sin(Math.PI * t2) : 0);
        const s = lerp(lerp(p0[id], p1[id], t1), p2[id], t2);
        return <CardBox key={id} cx={SX(s)} cy={CY - 70 * lift} ch={id < 6 ? 'R' : 'U'} start={L(scene, 1, 0.02 + 0.02 * id)} />;
      })}
      <Chip x={800} y={235} color={PUR} solid size={52} start={L(scene, 1, 0.45)} end={L(scene, 1, 0.78)}>shuffle!</Chip>
      <Chip x={800} y={235} color={PUR} solid size={52} start={L(scene, 2, 0.06)} end={L(scene, 2, 0.4)}>shuffle!</Chip>
      <Lbl x={960} y={225} center start={L(scene, 2, 0.5)} size={54}>every order equally likely</Lbl>
      <Row x={300} y={720} tex={T`10 - 1 = 9`} size={72} start={L(scene, 3, 0.6)} />
      <Lbl x={760} y={720} start={L(scene, 3, 0.65)} size={50} color={PUR}>checkpoints</Lbl>
    </>
  );
};

// ============================================================ sol1-chance
export const Chance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const face = (card: 0 | 1): 'R' | 'U' | '?' => {
    if (f >= L(scene, 3, card === 0 ? 0.05 : 0.45)) return card === 0 ? 'U' : 'R';
    if (card === 0 && f >= L(scene, 1, 0.4)) return 'R';
    if (card === 1 && f >= L(scene, 2, 0.3)) return 'U';
    return '?';
  };
  return (
    <>
      <Svg>
        {range(9).map((i) => <Chk key={i} cx={CKX(i)} cy={CKY} n={i + 1} ring={i === 0} />)}
      </Svg>
      {range(10).map((i) => (i > 1 ? <CardBox key={i} cx={SX(i)} ch="?" /> : <CardBox key={i} cx={SX(i)} ch={face(i as 0 | 1)} s={1.2} word ring={undefined} />))}
      {/* row 1 (left panel) */}
      <Lbl x={100} y={645} start={L(scene, 1, 0.35)} end={L(scene, 2, 0.05)} size={36} color={C.muted}>pool: 6 right + 4 up</Lbl>
      <Lbl x={100} y={645} start={L(scene, 2, 0.1)} size={36} color={C.muted}>pool: 5 right + 4 up = 9</Lbl>
      <Row x={100} y={750} tex={T`\dfrac{6}{10}`} size={56} start={L(scene, 1, 0.6)} end={L(scene, 2, 0.5)} />
      <Row x={100} y={750} tex={T`\dfrac{6}{10}\times\dfrac{4}{9} = \dfrac{24}{90}`} size={56} start={L(scene, 2, 0.55)} />
      {/* row 2 (right panel) */}
      <Lbl x={1000} y={645} start={L(scene, 3, 0.1)} size={36} color={C.muted}>pool: 6 right + 3 up</Lbl>
      <Row x={1000} y={750} tex={T`\dfrac{4}{10}\times\dfrac{6}{9} = \dfrac{24}{90}`} size={56} start={L(scene, 3, 0.5)} />
      {/* total */}
      <Row x={260} y={235} tex={T`\dfrac{24}{90}+\dfrac{24}{90} = \dfrac{48}{90}`} size={60} start={L(scene, 4, 0.05)} />
      <Lbl x={790} y={178} start={L(scene, 4, 0.45)} size={38} color={PUR}>÷ 6</Lbl>
      <Lbl x={790} y={292} start={L(scene, 4, 0.45)} size={38} color={PUR}>÷ 6</Lbl>
      <Row x={880} y={235} tex={T`= \dfrac{8}{15}`} size={60} box={PUR} start={L(scene, 4, 0.55)} />
    </>
  );
};

// ============================================================ sol1-total
const ARC = `M${CKX(0)} 594 Q${(CKX(0) + CKX(1)) / 2} 656 ${CKX(1)} 594`;
export const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 4 * ease(f, L(scene, 0, 0.3), 16) + 4 * ease(f, L(scene, 0, 0.62), 16);
  const fx = SX(s) - 80, fw = 160 + 150 + 8;
  const rowsT: [string, string][] = [['RRU', '2'], ['RUR', '2'], ['URR', '2']];
  void rowsT;
  const ins = ['RRU', 'RUR', 'URR'];
  return (
    <>
      <Svg>
        {range(9).map((i) => <Chk key={i} cx={CKX(i)} cy={CKY} n={i + 1} />)}
        <rect x={SX(s) - 70} y={CY - 90} width={SX(1) - SX(0) + 140} height={180} rx={22} fill="none" stroke={PUR} strokeWidth={8} opacity={win(f, 0, L(scene, 1, 0.1))} />
        <path d={ARC} fill="none" stroke={PUR} strokeWidth={7} strokeDasharray="2 14" strokeLinecap="round" opacity={win(f, L(scene, 2, 0.1))} />
        {/* number line */}
        <g opacity={win(f, L(scene, 5, 0.05))}>
          <line x1={160} y1={200} x2={1360} y2={200} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {range(10).map((i) => <line key={i} x1={160 + i * (1200 / 9)} y1={184} x2={160 + i * (1200 / 9)} y2={216} stroke={INK} strokeWidth={5} />)}
          <circle cx={160 + 4.8 * (1200 / 9)} cy={200} r={18 * Math.min(1.2, pop(f, L(scene, 5, 0.3)))} fill={OK} />
        </g>
      </Svg>
      {range(10).map((i) => <CardBox key={i} cx={SX(i)} ch="?" op={1} />)}
      {range(9).map((i) => <Row key={i} x={CKX(i)} y={695} center tex={T`\dfrac{8}{15}`} size={56} color={PUR} start={L(scene, 1, 0.05 + 0.07 * i)} />)}
      <Lbl x={400} y={808} center start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} size={44} color={PUR}>can affect each other</Lbl>
      <div style={{ position: 'absolute', left: 900, top: 100, width: 950, height: 225, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 26, opacity: win(f, L(scene, 2, 0.4), L(scene, 3, 0)), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        {ins.map((w, r) => (
          <div key={r} style={{ position: 'absolute', left: 30, top: 24 + r * 58, fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>
            {w.split('').map((c, a) => (
              <span key={a} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: c === 'R' ? BLUE : ORG }}>{c === 'R' ? '→' : '↑'}</span>
                {a < 2 && <span style={{ color: isTurn(w, a) ? PUR : GREY, width: 34, textAlign: 'center' }}>{isTurn(w, a) ? '✓' : '–'}</span>}
              </span>
            ))}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 300, top: 18 }}><Tex tex={T`\dfrac{2}{3}+\dfrac{2}{3}=\dfrac{4}{3}`} size={52} /></div>
        <div style={{ position: 'absolute', left: 300, top: 160, fontSize: 40, fontWeight: 900, color: PUR }}>averages still add</div>
      </div>
      <Row x={140} y={235} tex={T`9 \times \dfrac{8}{15} = \dfrac{72}{15}`} size={60} start={L(scene, 3, 0.3)} end={L(scene, 5, 0)} />
      <Lbl x={640} y={178} start={L(scene, 4, 0.12)} end={L(scene, 5, 0)} size={38} color={PUR}>÷ 3</Lbl>
      <Lbl x={640} y={292} start={L(scene, 4, 0.12)} end={L(scene, 5, 0)} size={38} color={PUR}>÷ 3</Lbl>
      <Row x={740} y={235} tex={T`= \dfrac{24}{5}`} size={60} color={OK} start={L(scene, 4, 0.5)} end={L(scene, 5, 0)} />
      <Chip x={1120} y={235} color={OK} solid size={60} start={L(scene, 4, 0.75)} end={L(scene, 5, 0)}>Choice C</Chip>
      <Chime start={endOf(scene, 4)} />
      {range(10).map((i) => <Lbl key={i} x={160 + i * (1200 / 9)} y={250} center start={L(scene, 5, 0.05)} size={40} weight={800}>{i}</Lbl>)}
      <Row x={1470} y={200} tex={T`\dfrac{24}{5} < 5`} size={60} start={L(scene, 5, 0.4)} />
      <div style={{ display: 'none' }}>{fx + fw}</div>
    </>
  );
};

// ============================================================ sol2-pair
export const Pair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ch = cardCh(P3);
  const nums = seq(P3);
  const links = [2, 4, 7];
  const fade = 1 - ease(f, L(scene, 3, 0), 10);
  return (
    <>
      <Svg>
        {links.map((i, j) => {
          const o = win(f, L(scene, 1, 0.2 + 0.25 * j), L(scene, 2, 0));
          return o > 0 ? <rect key={i} x={SX(i) + 52} y={CY - 16} width={56} height={32} rx={16} fill={PUR} opacity={o} /> : null;
        })}
        {/* ten empty slots */}
        {range(10).map((i) => (
          <rect key={i} x={SX(i) - 60} y={CY - 80} width={120} height={160} rx={18} fill="#fff" stroke={C.line} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, L(scene, 3, 0.05), 10)} />
        ))}
        {range(9).map((j) => {
          const a = SX(0), b = SX(j + 1), H = 30 + 36 * (j + 1);
          const o = win(f, L(scene, 3, 0.3 + 0.05 * j), L(scene, 4, 0));
          return o > 0 ? <path key={j} d={`M${a} ${CY - 84} Q${(a + b) / 2} ${CY - 84 - H} ${b} ${CY - 84}`} fill="none" stroke={PUR} strokeWidth={6} strokeLinecap="round" opacity={o * 0.65} /> : null;
        })}
        {range(9).map((j) => {
          const o = win(f, L(scene, 4, 0.05 + 0.05 * j));
          return o > 0 ? <rect key={j} x={SX(j) + 52} y={CY - 16} width={56} height={32} rx={16} fill={PUR} opacity={o} /> : null;
        })}
      </Svg>
      {range(10).map((i) => {
        const sel = i === 1 || i === 8;
        const lift = sel ? 90 * ease(f, L(scene, 2, 0.1), 14) : 0;
        const dim = f >= L(scene, 2, 0.1) && !sel ? 0.4 : 1;
        return <CardBox key={i} cx={SX(i)} cy={CY - lift} ch={ch[i]} num={f >= L(scene, 0, 0.3 + 0.04 * i) ? nums[i] : undefined} op={fade * dim} ring={sel && lift > 0 ? PUR : undefined} />;
      })}
      <Lbl x={820} y={190} center start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} size={64} color={PUR}>side by side?</Lbl>
      <Row x={300} y={680} tex={T`\dfrac{10 \times 9}{2} = 45`} size={64} start={L(scene, 3, 0.62)} />
      <Lbl x={300} y={800} start={L(scene, 3, 0.75)} size={48} color={PUR}>10 places × 9 others, each pair counted twice</Lbl>
      <Row x={1000} y={680} tex={T`\dfrac{9}{45} = \dfrac{1}{5}`} size={64} start={L(scene, 4, 0.62)} />
    </>
  );
};

// ============================================================ sol2-total
export const Total2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colX = (j: number) => 470 + 100 * j;
  const rowY = (i: number) => 250 + 78 * i;
  return (
    <>
      <Svg>
        {range(6).flatMap((i) =>
          range(4).map((j) => {
            const idx = i * 4 + j;
            const o = ease(f, L(scene, 0, 0.4 + 0.02 * idx), 8);
            const d = pop(f, L(scene, 1, 0.05 + 0.014 * idx));
            return (
              <g key={idx}>
                <rect x={colX(j) - 50} y={rowY(i) - 39} width={100} height={78} fill="#fff" stroke={C.line} strokeWidth={4} opacity={o} />
                {f >= L(scene, 1, 0.05 + 0.014 * idx) && <circle cx={colX(j)} cy={rowY(i)} r={14 * Math.min(1.2, d)} fill={PUR} />}
              </g>
            );
          }),
        )}
      </Svg>
      {range(4).map((j) => <Lbl key={`c${j}`} x={colX(j)} y={185} center start={L(scene, 0, 0.1 + 0.05 * j)} size={46} color={ORG} weight={900}>↑{j + 1}</Lbl>)}
      {range(6).map((i) => <Lbl key={`r${i}`} x={345} y={rowY(i)} center start={L(scene, 0, 0.12 + 0.04 * i)} size={46} color={BLUE} weight={900}>→{i + 1}</Lbl>)}
      <Row x={960} y={280} tex={T`6 \times 4 = 24`} size={76} start={L(scene, 0, 0.62)} />
      <Row x={960} y={420} tex={T`\text{each cell adds } \dfrac{1}{5}`} size={56} start={L(scene, 1, 0.1)} />
      <Row x={960} y={590} tex={T`24 \times \dfrac{1}{5} = \dfrac{24}{5}`} size={64} start={L(scene, 1, 0.55)} />
      <Check x={960} y={740} start={L(scene, 1, 0.8)}>matches Solution 1</Check>
      <Pillbox x={960} y={140} w={800} start={L(scene, 2, 0.1)} size={42}>neighbors in a shuffled row</Pillbox>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ letter: string; a: number; b?: number; children: React.ReactNode }> = ({ letter, a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 90, top: 125, width: 1740, height: 700, boxSizing: 'border-box', borderRadius: 36, border: `8px solid ${RED}`, background: '#fff', boxShadow: '0 8px 30px rgba(239,67,67,0.12)' }} />
      <div style={{ position: 'absolute', left: 125, top: 150, width: 92, height: 92, borderRadius: '50%', background: RED, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      {children}
    </div>
  );
};
const miniCards = (n: number, x0: number, y: number, start: number, dimFirst?: boolean, dx = 110, sc = 0.62) =>
  range(n).map((i) => <CardBox key={i} cx={x0 + dx * i} cy={y} ch="?" s={sc} start={start} op={dimFirst && i === 0 ? 0.3 : 1} />);

export const Traps: SceneComponent = ({ scene }) => {
  const mc: M = { ox: 1300, oy: 700, b: 130 };
  const A = [0, L(scene, 1, 0)], B = [L(scene, 1, 0), L(scene, 3, 0)], D = [L(scene, 3, 0), L(scene, 4, 0)], E = [L(scene, 4, 0)];
  return (
    <>
      <TrapCard letter="A" a={-99} b={A[1]}>
        <Row x={420} y={300} tex={T`9 \times \dfrac{24}{90} = \dfrac{12}{5}`} size={72} start={L(scene, 0, 0.2)} />
        <Lbl x={420} y={470} start={L(scene, 0, 0.35)} size={58} color={RED}>right → up only</Lbl>
        <Svg>
          <PathDraw m={mc} word="UR" start={L(scene, 0, 0.55)} per={12} rings={L(scene, 0, 0.7)} ringColor={RED} />
        </Svg>
        <Lbl x={1470} y={600} start={L(scene, 0, 0.75)} size={52} color={RED}>missed!</Lbl>
        <Lbl x={1300} y={745} center start={L(scene, 0, 0.6)} size={46}>↑ then →</Lbl>
      </TrapCard>
      <TrapCard letter="B" a={B[0]} b={B[1]}>
        <Row x={420} y={265} tex={T`\dfrac{6}{10}\times\dfrac{4}{{\color{#ef4343}10}}`} size={64} start={L(scene, 1, 0.12)} />
        <Row x={420} y={455} tex={T`9 \times 2 \times \dfrac{24}{100} = \dfrac{108}{25}`} size={64} start={L(scene, 1, 0.55)} />
        {miniCards(10, 300, 660, L(scene, 2, 0), true)}
        <Lbl x={300} y={760} center start={L(scene, 2, 0.1)} size={40} color={RED}>gone</Lbl>
        <Row x={1500} y={660} tex={T`{\color{#ef4343}\cancel{10}} \to 9`} size={72} start={L(scene, 2, 0.35)} />
      </TrapCard>
      <TrapCard letter="D" a={D[0]} b={D[1]}>
        <Row x={420} y={300} tex={T`10 \times \dfrac{8}{15} = \dfrac{16}{3}`} size={72} start={L(scene, 3, 0.15)} />
        {miniCards(10, 260, 540, L(scene, 3, 0.3), false, 120, 0.66)}
        <Svg>{range(9).map((i) => <Chk key={i} cx={320 + 120 * i} cy={540} r={13} start={L(scene, 3, 0.4 + 0.04 * i)} />)}</Svg>
        <Lbl x={1420} y={540} start={L(scene, 3, 0.65)} size={56} color={RED}>only 9</Lbl>
      </TrapCard>
      <TrapCard letter="E" a={E[0]}>
        <Row x={420} y={300} tex={T`2 \times \dfrac{24}{5} = \dfrac{48}{5} > 9`} size={72} start={L(scene, 4, 0.2)} />
        <Svg>{range(9).map((i) => <Chk key={i} cx={360 + 130 * i} cy={520} r={34} n={i + 1} start={L(scene, 4, 0.3 + 0.03 * i)} />)}</Svg>
        <Lbl x={420} y={660} start={L(scene, 4, 0.6)} size={54} color={RED}>only 9 places, so at most 9 turns</Lbl>
      </TrapCard>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <BeadRow x0={270} dx={190} y={480} r={58} drop={(i) => L(scene, 0, 0.12 + 0.09 * i)} ringGap={{ i: 0, start: L(scene, 1, 0.3) }} />
    </Svg>
    <Lbl x={960} y={230} center start={L(scene, 0, 0.0)} size={56}>5 red beads + 3 blue beads, random order</Lbl>
    <Lbl x={960} y={700} center start={L(scene, 1, 0.55)} size={52} color={PUR}>places where neighbors differ = ?</Lbl>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 80, top: 130, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', fontSize: 42, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Five red beads and three blue beads are put in a row in random order. What is the expected number of places where two neighboring beads have different colors?
    </div>
    <Svg>
      <BeadRow x0={150} dx={120} y={640} r={38} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const faces: Record<number, string> = {};
  if (f >= L(scene, 1, 0.1) && f < L(scene, 2, 0)) { faces[0] = 'R'; faces[1] = 'B'; }
  if (f >= L(scene, 2, 0.05) && f < L(scene, 3, 0)) { faces[0] = 'B'; faces[1] = 'R'; }
  void BEADS;
  return (
    <>
      <Svg>
        <BeadRow x0={270} dx={190} y={320} r={58} hidden faceUp={faces} />
        {range(7).map((i) => <Chk key={i} cx={270 + 190 * i + 95} cy={320} n={i + 1} start={L(scene, 0, 0.25 + 0.08 * i)} />)}
      </Svg>
      <Row x={160} y={200} tex={T`8 - 1 = 7`} size={64} start={L(scene, 0, 0.7)} />
      <Row x={120} y={470} tex={T`\dfrac{5}{8}\times\dfrac{3}{7} = \dfrac{15}{56}`} size={48} start={L(scene, 1, 0.35)} />
      <Row x={120} y={630} tex={T`\dfrac{3}{8}\times\dfrac{5}{7} = \dfrac{15}{56}`} size={48} start={L(scene, 2, 0.2)} />
      <Row x={640} y={550} tex={T`\text{sum } \dfrac{30}{56} = \dfrac{15}{28}`} size={48} start={L(scene, 2, 0.6)} />
      <Row x={1120} y={480} tex={T`7 \times \dfrac{15}{28} = \dfrac{15}{4}`} size={66} color={OK} box={OK} start={L(scene, 3, 0.4)} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        {range(9).map((i) => <Chk key={i} cx={CKX(i)} cy={420} n={i + 1} start={L(scene, 0, 0.1 + 0.05 * i)} />)}
        <path d={`M${CKX(0)} 456 Q${(CKX(0) + CKX(1)) / 2} 516 ${CKX(1)} 456`} fill="none" stroke={PUR} strokeWidth={7} strokeDasharray="2 14" strokeLinecap="round" opacity={win(f, L(scene, 1, 0.1))} />
      </Svg>
      <Lbl x={960} y={230} center start={L(scene, 0, 0.05)} end={L(scene, 1, 0)} size={62}>chance at each place → add them up</Lbl>
      <Lbl x={960} y={230} center start={L(scene, 1, 0.05)} size={62}>works even when places affect each other</Lbl>
      {range(9).map((i) => <Row key={i} x={CKX(i)} y={600} center tex={T`\dfrac{8}{15}`} size={56} color={PUR} start={L(scene, 0, 0.3 + 0.05 * i)} />)}
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
void [fadeUp, NEVER, CHOICES];
