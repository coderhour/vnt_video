import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Arrow, Card, Cell, CHIME, ChoiceRow, Chip, Lbl, Levels, Mini, Mk, P1, P2, P3, PathPic, QCard, Slot, Svg, TCOL, TexAt, TICK, TROW3, LC, LOW, HIGH, GREEN, RED, win, lx } from './parts';

const L = at;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.0), b = L(scene, 1, 0.5);
  const o1 = 1 - ease(f, a, 10), o2 = ease(f, a, 10) * (1 - ease(f, b, 10)), o3 = ease(f, b, 10);
  return (
    <>
      <Svg>
        <Levels words />
        <PathPic vals={P1} o={o1} />
        <PathPic vals={P2} o={o2} />
        <PathPic vals={P3} o={o3} />
      </Svg>
      <Card x={1500} y={190} w={380} start={0} border={RED} size={110}><span style={{ position: 'relative', color: RED }}>111?</span></Card>
      <Chip x={1500} y={400} color={RED} solid start={L(scene, 0, 0.55)}>It's wrong</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 0, 0.45), L(scene, 0, 0.8), L(scene, 1, 0.4), L(scene, 1, 0.75)];
  return (
    <>
      <QCard x={120} y={130} w={1680} size={52} marks={marks} />
      <Svg><Levels at={[0, 300]} s={0.45} short fs={40} /><PathPic vals={P1} at={[0, 300]} s={0.45} nums={false} thick={1.4} /></Svg>
      <ChoiceRow x={760} y={500} start={(i) => (i < 3 ? L(scene, 2, 0.15 + 0.3 * i) : L(scene, 3, 0.1 + 0.4 * (i - 3)))} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0.0), l2 = L(scene, 2, 0.0), l3 = L(scene, 3, 0.0);
  const redraw = ease(f, l1 + 70, 10);
  const n = 1 + 5 * ease(f, l1 + 90, 70);
  const second = ease(f, L(scene, 3, 0.55), 10);
  const ringsP1 = [{ spot: 2, o: ease(f, l3 + 6, 8) * (1 - second) }, { spot: 5, o: ease(f, l3 + 36, 8) * (1 - second) }];
  const ringsP2 = [{ spot: 4, o: second }, { spot: 1, o: second }];
  return (
    <>
      <Svg>
        <Levels words />
        {/* first line: the path stays; line 1: it is rebuilt from the tiles */}
        <PathPic vals={P1} o={(1 - ease(f, l1 + 50, 10) + redraw) * (1 - second)} n={f < l1 + 60 ? 99 : n} rings={ringsP1} />
        <PathPic vals={P2} o={second} rings={ringsP2} />
      </Svg>
      {P1.map((v, i) => (
        <Slot key={i} x={lx(i + 1) - 45} y={150} w={90} h={90} color={LC[v]} size={56} start={l1 + 8 * i} end={l2}>{v}</Slot>
      ))}
      <Lbl x={lx(1) - 45} y={248} start={l1 + 60} end={l2} size={44} color={C.muted}>tiles become dots</Lbl>
      {[['same', 330], ['up 1', 700], ['down 1', 1070]].map(([t, x], i) => (
        <span key={t as string}>
          <Chip x={x as number} y={150} start={l2 + 6 + 28 * i} end={l3} color={GREEN} size={48}>{t}</Chip>
          <Mk x={(x as number) + [195, 190, 250][i]} y={158} ok start={l2 + 22 + 28 * i} end={l3} size={48} />
        </span>
      ))}
      <Chip x={1440} y={150} start={l2 + 100} end={l3} color={RED} size={48}>1 → 3</Chip>
      <Mk x={1650} y={158} ok={false} start={l2 + 112} end={l3} size={48} />
      <Chip x={330} y={150} start={l3 + 6} color={GREEN} size={48}>touches 1 ✓</Chip>
      <Chip x={770} y={150} start={l3 + 36} color={GREEN} size={48}>touches 3 ✓</Chip>
      <Chip x={1210} y={150} start={L(scene, 3, 0.7)} color={LOW} solid size={48}>either order</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={120} w={1180} size={48} />
    <ChoiceRow x={80} y={440} start={() => 0} size={48} />
    <Svg><Levels at={[0, 470]} s={0.4} short fs={36} /><PathPic vals={P1} at={[0, 470]} s={0.4} nums={false} thick={1.5} /></Svg>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-tally
const COLS: number[][] = [[1, 1, 1], [2, 3, 2], [5, 7, 5], [12, 17, 12], [29, 41, 29], [70, 99, 70]]; // [level1, level2, level3] per column
const cx = (n: number, lvl: number): [number, number] => [TCOL(n), TROW3(lvl)];
export const SolTally: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const col = (n: number, lvl: number, s: number, e?: number) => <Cell key={`${n}${lvl}`} x={TCOL(n)} y={TROW3(lvl)} v={COLS[n - 1][lvl - 1]} start={s} end={e} color={LC[lvl]} />;
  const arrows = (n: number, lvl: number, s: number, e = s + 260) => {
    const froms = lvl === 2 ? [1, 2, 3] : lvl === 1 ? [1, 2] : [2, 3];
    return froms.map((fl) => <Arrow key={`${n}${lvl}${fl}`} a={[TCOL(n - 1) + 60, TROW3(fl) - 20]} b={[TCOL(n) - 70, TROW3(lvl) - 20]} start={s} end={e} color={LC[fl]} />);
  };
  const px = 1520;
  return (
    <>
      <Card x={760} y={96} w={860} start={l(0, 0.25)} border={LOW} size={40}>all gentle paths − miss 1 − miss 3</Card>
      {/* tally frame: reuse level lines but at tally rows */}
      <Svg>
        <g opacity={ease(f, l(1, 0.0), 10)}>
          {[1, 2, 3].map((v) => <text key={v} x={340} y={TROW3(v) + 16} textAnchor="end" fontSize={48} fontWeight={900} fill={LC[v]}>{v}</text>)}
          {range(6).map((i) => <text key={i} x={TCOL(i + 1)} y={238} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>{i + 1}</text>)}
          <text x={340} y={238} textAnchor="end" fontSize={40} fontWeight={800} fill={C.muted}>numbers</text>
        </g>
        {/* mini paths of line 1: single dots */}
        {[1, 2, 3].map((v, i) => <circle key={v} cx={TCOL(1) + 70} cy={TROW3(v) - 18} r={14} fill={LC[v]} opacity={win(f, l(1, 0.4 + 0.15 * i), l(2, 0))} />)}
        {arrows(2, 1, l(2, 0.15), l(3, 0))}
        {arrows(2, 2, l(3, 0.1), l(4, 0))}
        {arrows(3, 1, l(5, 0.0), l(6, 0))}{arrows(3, 2, l(5, 0.35), l(6, 0))}
        {arrows(4, 1, l(6, 0.0), l(7, 0))}{arrows(4, 2, l(6, 0.2), l(7, 0))}{arrows(5, 1, l(6, 0.5), l(7, 0))}{arrows(5, 2, l(6, 0.7), l(7, 0))}
        {arrows(6, 1, l(7, 0.0), l(7, 0.95))}{arrows(6, 2, l(7, 0.2), l(7, 0.95))}
        <g opacity={win(f, l(4, 0.1), l(5, 0))} stroke={C.violet} strokeWidth={5} strokeDasharray="10 8"><line x1={TCOL(2) - 110} y1={TROW3(2) - 20} x2={TCOL(2) - 40} y2={TROW3(2) - 20} /><line x1={TCOL(2) + 40} y1={TROW3(2) - 20} x2={TCOL(2) + 110} y2={TROW3(2) - 20} /></g>
        {/* mini paths in the side panel */}
        <Mini vals={[1, 1]} x={px + 20} y={420} start={l(2, 0.3)} end={l(3, 0)} />
        <Mini vals={[2, 1]} x={px + 200} y={420} start={l(2, 0.45)} end={l(3, 0)} />
        <Mini vals={[1, 2]} x={px - 10} y={420} start={l(3, 0.3)} end={l(4, 0)} pitch={50} />
        <Mini vals={[2, 2]} x={px + 130} y={420} start={l(3, 0.4)} end={l(4, 0)} pitch={50} />
        <Mini vals={[3, 2]} x={px + 270} y={420} start={l(3, 0.5)} end={l(4, 0)} pitch={50} />
      </Svg>
      {/* column 1 */}
      {[1, 2, 3].map((v, i) => <Cell key={v} x={TCOL(1)} y={TROW3(v)} v={1} start={l(1, 0.3 + 0.12 * i)} color={LC[v]} />)}
      {/* column 2 */}
      {col(2, 1, l(2, 0.5))}{col(2, 2, l(3, 0.55))}{col(2, 3, l(4, 0.55))}
      {/* column 3 */}
      {col(3, 1, l(5, 0.2))}{col(3, 2, l(5, 0.55))}{col(3, 3, l(5, 0.85))}
      {/* column 4, 5, 6 */}
      {col(4, 1, l(6, 0.1))}{col(4, 2, l(6, 0.3))}{col(4, 3, l(6, 0.4))}
      {col(5, 1, l(6, 0.6))}{col(5, 2, l(6, 0.8))}{col(5, 3, l(6, 0.9))}
      {col(6, 1, l(7, 0.1))}{col(6, 2, l(7, 0.3))}{col(6, 3, l(7, 0.4))}
      {/* equations */}
      <TexAt x={960} y={690} w={700} size={64} start={l(2, 0.35)} end={l(3, 0)} tex={'1+1=2'} />
      <TexAt x={960} y={690} w={700} size={64} start={l(3, 0.35)} end={l(4, 0)} tex={'1+1+1=3'} />
      <Chip x={px - 20} y={300} start={l(4, 0.4)} end={l(5, 0)} color={C.violet} size={48}>top = bottom</Chip>
      <TexAt x={620} y={690} w={600} size={64} start={l(5, 0.2)} end={l(6, 0)} tex={'2+3=5'} />
      <TexAt x={1290} y={690} w={700} size={64} start={l(5, 0.55)} end={l(6, 0)} tex={'2+3+2=7'} />
      <TexAt x={620} y={690} w={600} size={64} start={l(6, 0.15)} end={l(6, 0.5)} tex={'5+7=12'} />
      <TexAt x={1290} y={690} w={700} size={64} start={l(6, 0.3)} end={l(6, 0.5)} tex={'5+7+5=17'} />
      <TexAt x={620} y={690} w={600} size={64} start={l(6, 0.62)} end={l(7, 0)} tex={'12+17=29'} />
      <TexAt x={1290} y={690} w={700} size={64} start={l(6, 0.78)} end={l(7, 0)} tex={'12+17+12=41'} />
      <TexAt x={620} y={690} w={600} size={64} start={l(7, 0.1)} end={l(7, 0.7)} tex={'29+41=70'} />
      <TexAt x={1290} y={690} w={700} size={64} start={l(7, 0.3)} end={l(7, 0.7)} tex={'29+41+29=99'} />
      <TexAt x={960} y={690} w={1100} size={80} start={l(7, 0.72)} color={GREEN} tex={'70+99+70=239'} />
    </>
  );
};

// ============================================================ sol1-remove
const S = 0.55, AT: [number, number] = [-90, 70];
export const SolRemove: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const miss1 = [2, 3, 3, 2, 2, 3], miss3 = [1, 1, 2, 1, 2, 2], flat = [2, 2, 2, 2, 2, 2];
  const stage = (i: number) => (i === 0 ? 1 : 0);
  void stage;
  const g1 = win(f, l(0, 0.05), l(3, 0.0)), g2 = win(f, l(3, 0.05), l(5, 0.0)), g3 = win(f, l(5, 0.05));
  const crossLvl = [
    { lvl: 1, o: ease(f, l(0, 0.1), 10) * (1 - ease(f, l(3, 0), 10)) },
    { lvl: 3, o: ease(f, l(3, 0.1), 10) * (1 - ease(f, l(5, 0), 10)) },
    { lvl: 1, o: ease(f, l(5, 0.05), 10) },
    { lvl: 3, o: ease(f, l(5, 0.05), 10) },
  ];
  const cross = [{ lvl: 1, o: Math.max(crossLvl[0].o, crossLvl[2].o) }, { lvl: 3, o: Math.max(crossLvl[1].o, crossLvl[3].o) }];
  const sl = (k: number, i: number, text: string, color: string) => <Slot key={`${k}${i}`} x={800 + 160 * i} y={310} w={150} h={84} start={l(k, 0.1 + 0.08 * i)} end={k === 1 ? l(3, 0) : l(4, 0)} color={color} size={44}>{text}</Slot>;
  return (
    <>
      <Svg>
        <Levels at={AT} s={S} short fs={40} cross={cross} />
        <PathPic vals={miss1} at={AT} s={S} n={1 + 5 * ease(f, l(0, 0.2), 80)} o={g1} fs={48} thick={1.4} />
        <PathPic vals={miss3} at={AT} s={S} n={1 + 5 * ease(f, l(3, 0.2), 80)} o={g2} fs={48} thick={1.4} />
        <PathPic vals={flat} at={AT} s={S} n={1 + 5 * ease(f, l(5, 0.1), 80)} o={g3} dotColor={GREEN} fs={48} thick={1.4} />
        {/* two circles */}
        <g opacity={win(f, l(4, 0.1))}>
          <circle cx={1120} cy={400} r={165} fill="rgba(123,97,255,0.14)" stroke={LOW} strokeWidth={6} />
          <circle cx={1380} cy={400} r={165} fill="rgba(47,128,237,0.14)" stroke={HIGH} strokeWidth={6} />
          <circle cx={1250} cy={400} r={22} fill={GREEN} opacity={ease(f, l(5, 0.6), 10)} stroke="#fff" strokeWidth={4} />
        </g>
      </Svg>
      <Card x={780} y={140} w={520} start={l(0, 0.5)} border={LOW} size={48}>misses 1{f > l(2, 0.5) && <span style={{ color: LOW }}>: 64</span>}</Card>
      <Card x={1340} y={140} w={520} start={l(3, 0.4)} border={HIGH} size={48}>misses 3{f > l(3, 0.9) && <span style={{ color: HIGH }}>: 64</span>}</Card>
      {range(6).map((i) => sl(1, i, '2 or 3', LOW))}
      <TexAt x={1320} y={430} w={700} size={80} start={l(2, 0.15)} end={l(3, 0)} tex={'2^6=64'} />
      {range(6).map((i) => <Slot key={i} x={800 + 160 * i} y={310} w={150} h={84} start={l(3, 0.15 + 0.07 * i)} end={l(4, 0)} color={HIGH} size={44}>1 or 2</Slot>)}
      <TexAt x={1320} y={430} w={700} size={80} start={l(3, 0.7)} end={l(4, 0)} tex={'2^6=64'} />
      <Lbl x={1040} y={370} w={200} align="center" start={l(4, 0.15)} size={64} color={LOW}>64</Lbl>
      <Lbl x={1460} y={370} w={200} align="center" start={l(4, 0.2)} size={64} color={HIGH}>64</Lbl>
      <Lbl x={1250} y={357} w={120} align="center" start={l(4, 0.3)} end={l(5, 0.5)} size={72} color={RED}>?</Lbl>
      <Lbl x={1250} y={578} w={600} align="center" start={l(5, 0.7)} size={48} color={GREEN}>the flat path: 2, 2, 2, 2, 2, 2</Lbl>
      <Chip x={1000} y={648} start={l(6, 0.2)} color={RED} size={52}>− 1</Chip>
      <Chip x={1190} y={648} start={l(6, 0.4)} color={RED} size={52}>− 1</Chip>
      <Chip x={1380} y={648} start={l(6, 0.65)} color={GREEN} solid size={52}>+ 1</Chip>
      <Card x={700} y={735} w={1180} start={l(0, 0.1)} end={l(6, 0.55)} size={44} border={LOW}>all gentle paths − miss 1 − miss 3</Card>
      <Card x={700} y={735} w={1180} start={l(6, 0.55)} size={44} border={GREEN}>all − miss 1 − miss 3 <b style={{ color: GREEN }}>+ both</b></Card>
    </>
  );
};

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexAt x={760} y={150} w={1000} size={96} start={l(0, 0.4)} tex={'239-64=175'} />
      <TexAt x={760} y={310} w={1000} size={96} start={l(1, 0.4)} tex={'175-64=111'} />
      <Chip x={1330} y={320} start={l(1, 0.5)} color={RED} solid size={56}>trap</Chip>
      <TexAt x={760} y={470} w={1000} size={96} start={l(2, 0.35)} color={GREEN} tex={'111+1=112'} />
      <ChoiceRow x={330} y={680} start={() => 0} lit={2} litAt={l(2, 1.0)} />
      <Answer x={1690} y={400} value="C" start={l(2, 1.0)} chime={CHIME} />
    </>
  );
};
void [Mk, Card];
