import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Arrow, Board, Card, CHIME, Chip, Dots, G, GRN, Lbl, Mk, P, R, Spinner, Svg, TexAt, TICK, Tally, Track, tokAt, win, col, type Arc, type BoxVal } from './parts';
import { rows, ROW_X } from './scenes1';

const L = at;
const V = (tex: string, t = 0): BoxVal => ({ tex, at: t });

// ============================================================ sol2-crowd
const LISTS = ['3 1 4 2', '1 1 2 4', '4 4 1 3', '2 3 3 1'];
export const Sol2Crowd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Svg><Dots appear={L(scene, 0, 0.3)} /></Svg>
      {LISTS.map((t, i) => (
        <Lbl key={i} x={1000} y={150 + i * 76} w={500} align="left" size={56} color={P} start={L(scene, 1, 0.15 + 0.12 * i)} end={L(scene, 3, 0)}>{t}</Lbl>
      ))}
      <TexAt x={1000} y={470} w={900} align="left" size={64} start={L(scene, 1, 0.6)} end={L(scene, 3, 0)} tex={'4\\times4\\times4\\times4=256'} />
      <Lbl x={1000} y={650} w={880} align="left" size={50} color={P} start={L(scene, 2, 0.2)}>256 games, equally likely</Lbl>
      <Lbl x={1000} y={725} w={880} align="left" size={44} color={C.muted} start={L(scene, 2, 0.55)} end={L(scene, 4, 0.2)}>a game may stop before its list runs out</Lbl>
      <Tally x={980} vals={['256', '256', '', '', '']} at={[L(scene, 3, 0.6), L(scene, 4, 0.6), 1e9, 1e9, 1e9]} show={L(scene, 3, 0)} />
      <Lbl x={1000} y={725} w={880} align="left" size={44} start={L(scene, 4, 0.25)}>largest first spin: 4 &lt; 5</Lbl>
    </>
  );
};

// ============================================================ sol2-count
const PAIRS: [number, number][] = [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [3, 1]];
export const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gridOn = win(f, L(scene, 1, 0), L(scene, 2, 0));
  const fieldO = 1 - win(f, L(scene, 1, 0), L(scene, 2, 0)) * 1;
  const CS = 110, GX = 230, GY = 250;
  return (
    <>
      <Svg><Dots o={fieldO} s1={L(scene, 2, 0.3)} s2={L(scene, 4, 0.3)} s3={L(scene, 5, 0.3)} appear={-100} /></Svg>
      {gridOn > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: gridOn }}>
          <div style={{ position: 'absolute', left: GX, top: 130, width: CS * 4, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>second spin</div>
          <div style={{ position: 'absolute', left: 20, top: GY + CS * 2 - 25, width: 190, textAlign: 'right', fontSize: 40, fontWeight: 800, color: C.muted }}>first spin</div>
          {range(4).map((k) => (
            <div key={k}>
              <div style={{ position: 'absolute', left: GX + k * CS, top: GY - 50, width: CS, textAlign: 'center', fontSize: 44, fontWeight: 900, color: P }}>{k + 1}</div>
              <div style={{ position: 'absolute', left: GX - 50, top: GY + k * CS + 25, width: 40, textAlign: 'center', fontSize: 44, fontWeight: 900, color: P }}>{k + 1}</div>
            </div>
          ))}
          {range(16).map((i) => {
            const a = Math.floor(i / 4) + 1, b = (i % 4) + 1;
            const k = PAIRS.findIndex(([x, y]) => x === a && y === b);
            const lit = k >= 0 ? ease(f, L(scene, 1, 0.3 + 0.1 * k), 8) : 0;
            return (
              <div key={i} style={{ position: 'absolute', left: GX + (b - 1) * CS + 4, top: GY + (a - 1) * CS + 4, width: CS - 8, height: CS - 8, boxSizing: 'border-box', borderRadius: 16, background: lit > 0 ? `rgba(12,194,129,${0.12 + 0.2 * lit})` : '#fff', border: `4px solid ${lit > 0 ? G : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: lit > 0 ? G : C.muted }}>
                {a + b}
              </div>
            );
          })}
        </div>
      )}
      <Tally x={980} vals={['256', '256', '96', '16', '1']} at={[0, 0, L(scene, 2, 0.7), L(scene, 4, 0.7), L(scene, 5, 0.6)]} />
      <TexAt x={1000} y={650} w={860} align="left" size={56} start={L(scene, 0, 0.3)} end={L(scene, 2, 0)} tex={'\\text{first two spins}\\le4'} />
      <TexAt x={1000} y={650} w={860} align="left" size={60} start={L(scene, 2, 0.15)} end={L(scene, 3, 0)} tex={'\\dfrac{6}{16}\\times256=96'} />
      <TexAt x={1000} y={620} w={860} align="left" size={52} start={L(scene, 3, 0.05)} end={L(scene, 4, 0)} tex={'\\text{first three spins}\\le4'} />
      <Lbl x={1000} y={692} w={860} align="left" size={48} color={P} start={L(scene, 3, 0.3)} end={L(scene, 4, 0)}>1 1 1 &nbsp; 1 1 2 &nbsp; 1 2 1 &nbsp; 2 1 1</Lbl>
      <TexAt x={1000} y={755} w={860} align="left" size={52} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} tex={'4\\text{ of }4\\times4\\times4=64'} />
      <TexAt x={1000} y={650} w={860} align="left" size={60} start={L(scene, 4, 0.15)} end={L(scene, 5, 0)} tex={'\\dfrac{4}{64}\\times256=16'} />
      <Lbl x={1000} y={640} w={860} align="left" size={56} color={P} start={L(scene, 5, 0.15)}>1 1 1 1</Lbl>
      <TexAt x={1000} y={705} w={860} align="left" size={56} start={L(scene, 5, 0.3)} tex={'1+1+1+1=4'} />
      <Lbl x={1000} y={780} w={880} align="left" size={44} color={G} start={L(scene, 5, 0.6)}>a fifth spin lands on 5 or more</Lbl>
    </>
  );
};

// ============================================================ sol2-add
export const Sol2Add: SceneComponent = ({ scene }) => (
  <>
    <Tally x={120} vals={['256', '256', '96', '16', '1']} at={[0, 0, 0, 0, 0]} />
    <TexAt x={540} y={640} w={900} size={64} start={L(scene, 0, 0.3)} tex={'256+256+96+16+1=625'} />
    <TexAt x={1400} y={190} w={800} size={64} start={L(scene, 1, 0.2)} tex={'\\dfrac{625\\text{ spins}}{256\\text{ games}}'} />
    <Answer x={1400} y={560} value="C" start={L(scene, 1, 1)} chime={CHIME} />
    <Card x={210} y={735} w={1500} start={L(scene, 2, 0.5)} border={P} size={44}><div style={{ textAlign: 'center' }}>Few spins possible: count the games still going</div></Card>
  </>
);

// ============================================================ traps
const STRIP = ['A', 'B', 'C', 'D', 'E'];
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (k: string) => k;
  const struck = [L(scene, 2, 0.75), L(scene, 1, 0.9), 1e9, L(scene, 4, 0.8), L(scene, 5, 0.35)];
  const g0 = L(scene, 1, 0.6);
  const hops: [number, number, number, number][] = [[L(scene, 1, 0.1), 22, 0, 4], [L(scene, 1, 0.5), 8, 4, 0], [g0, 10, 0, 1], [g0 + 12, 10, 1, 2], [g0 + 24, 10, 2, 6]];
  const arcs: Arc[] = [{ a: 0, b: 4, p: ease(f, hops[0][0], 22) * (1 - ease(f, hops[1][0], 8)) }, { a: 0, b: 1, p: ease(f, g0, 10) }, { a: 1, b: 2, p: ease(f, g0 + 12, 10) }, { a: 2, b: 6, p: ease(f, g0 + 24, 12) }];
  const board: BoxVal[] = [V('1'), V('\\dfrac54'), V('\\dfrac{25}{16}'), V('\\dfrac{125}{64}'), V('\\dfrac{625}{256}')];
  const bo = L(scene, 5, 0.45);
  return (
    <>
      {STRIP.map((s, i) => (
        <div key={s}>
          <div style={{ position: 'absolute', left: 650 + i * 130, top: 14, width: 100, height: 64, borderRadius: 18, background: '#fff', border: `4px solid ${i === 2 ? G : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: i === 2 ? G : C.muted, opacity: 1 - 0.55 * ease(f, struck[i], 8) }}>{s}</div>
          {i !== 2 && <Mk x={650 + i * 130 + 62} y={4} ok={false} start={struck[i]} size={44} />}
        </div>
      ))}
      <Svg><Track o={win(f, L(scene, 1, 0), L(scene, 2, 0))} green={1} left={0} fin={1} chest={1} arcs={arcs} tok={tokAt(f, hops)} /></Svg>
      <TexAt x={960} y={95} size={52} start={L(scene, 0, 0.1)} end={L(scene, 2, 0)} tex={'(1+2+3+4)\\div4=\\dfrac52'} />
      <TexAt x={960} y={215} size={52} start={L(scene, 0, 0.55)} end={L(scene, 2, 0)} tex={'5\\div\\dfrac52=2'} />
      <Lbl x={960} y={362} size={46} start={L(scene, 1, 0.4)} end={L(scene, 2, 0)}>one spin reaches 4 at most: 2 spins or more</Lbl>
      <Chip x={40} y={235} color={P} size={40} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)}>game 1, 1, 4 takes 3 spins</Chip>
      <TexAt x={1450} y={410} w={600} size={56} color={R} start={L(scene, 1, 0.8)} end={L(scene, 2, 0)} tex={'\\text{average}>2'} />
      <TexAt x={960} y={120} size={64} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} tex={'\\dfrac{125}{64}<\\dfrac{128}{64}=2'} />
      <Board vals={board} show={L(scene, 3, 0)} end={L(scene, 4, 0)} hl={{ 3: 1 }} tag={false} />
      <Chip x={420} y={360} color={C.amber} size={48} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)}>4 away: stopping one step too soon</Chip>
      <TexAt x={960} y={120} size={64} start={L(scene, 4, 0.1)} end={L(scene, 5, 0)} tex={'\\dfrac{1+2+3+4}{4}=\\dfrac52'} />
      <Chip x={420} y={330} color={R} size={48} start={L(scene, 4, 0.5)} end={L(scene, 5, 0)}>size of a spin, not how many spins</Chip>
      <TexAt x={960} y={120} size={64} start={L(scene, 5, 0.05)} end={bo} tex={'\\left(\\dfrac54\\right)^5=\\dfrac{3125}{1024}'} />
      <Board vals={board} show={bo} tag={false} />
      {range(4).map((i) => <Arrow key={i} i={i} label={`${i + 1}`} start={bo + 6 + i * 10} />)}
      <TexAt x={960} y={500} size={72} start={L(scene, 5, 0.75)} tex={'\\left(\\dfrac54\\right)^4'} />
      <span hidden>{X('')}</span>
    </>
  );
};

// ============================================================ variant + try2
const VARCARD = (
  <>
    Spinner: <b>1, 2 or 3</b>, all equally likely. Add the numbers. What is the expected number of spins until the total is <b>at least 4</b>?
  </>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Spinner cx={330} cy={330} n={3} />
      <Track n={7} goal={4} green={ease(useCurrentFrame(), L(scene, 1, 0.1), 14)} left={1} fin={ease(useCurrentFrame(), L(scene, 1, 0.1), 14)} />
    </Svg>
    <Card x={640} y={140} w={1180} start={L(scene, 0, 0.3)} size={50}>{VARCARD}</Card>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Spinner cx={330} cy={330} n={3} />
      <Track n={7} goal={4} green={1} left={1} fin={1} />
    </Svg>
    <Card x={640} y={140} w={760} start={0} size={46}>{VARCARD}</Card>
    <Countdown scene={scene} seconds={5} x={1655} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const X = '\\times\\dfrac43';
  const vals: BoxVal[] = [V('1', L(scene, 0, 0.15)), V('\\dfrac43', L(scene, 0, 0.7)), V('\\dfrac{16}{9}', L(scene, 2, 0.2)), V('\\dfrac{64}{27}', L(scene, 2, 0.68)), null];
  return (
    <>
      <Board n={4} vals={vals} show={0} />
      <Arrow i={0} label={X} start={L(scene, 1, 0.3)} color={P} />
      <Arrow i={1} label={X} start={L(scene, 1, 0.5)} color={P} />
      <Arrow i={2} label={X} start={L(scene, 1, 0.7)} color={P} />
      <TexAt x={560} y={450} w={900} size={72} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)} tex={'1+\\dfrac13=\\dfrac43'} />
      <TexAt x={560} y={520} w={1200} align="left" size={60} start={L(scene, 1, 0.1)} tex={'E_{n+1}=E_n+\\dfrac13E_n=\\dfrac43E_n'} />
      <Chip x={1420} y={520} color={G} size={44} start={L(scene, 1, 0.5)}>up to 4 away</Chip>
      <TexAt x={560} y={690} w={1200} align="left" size={64} start={L(scene, 2, 0.4)} end={L(scene, 2, 0.66)} tex={'\\dfrac43\\cdot\\dfrac{16}{9}'} />
      <TexAt x={560} y={690} w={1200} align="left" size={64} start={L(scene, 2, 0.66)} tex={'\\dfrac43\\cdot\\dfrac{16}{9}=\\dfrac{64}{27}'} />
      <Sequence from={L(scene, 2, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals: BoxVal[] = [V('1', L(scene, 0, 0.08)), V('\\dfrac54', L(scene, 0, 0.28)), V('\\dfrac{25}{16}', L(scene, 0, 0.48)), V('\\dfrac{125}{64}', L(scene, 0, 0.68)), V('\\dfrac{625}{256}', L(scene, 0, 0.88))];
  const hops: [number, number, number, number][] = [[L(scene, 0, 0.2), 14, 4, 3], [L(scene, 0, 0.4), 14, 3, 2], [L(scene, 0, 0.6), 14, 2, 1], [L(scene, 0, 0.8), 14, 1, 0]];
  const A = rows(true), B = rows(false);
  const tr = 1 - win(f, L(scene, 1, 0), 1e9) ;
  return (
    <>
      <Svg><Track o={tr} green={1} left={1} fin={1} tok={tokAt(f, hops)} chest={1} /></Svg>
      <Board vals={vals} show={0} q={[]} />
      <TexAt x={ROW_X} y={365} w={1200} align="left" size={52} start={L(scene, 1, 0.15)} end={L(scene, 1, 0.6)} tex={A.r1} />
      <TexAt x={ROW_X} y={365} w={1200} align="left" size={52} start={L(scene, 1, 0.6)} tex={B.r1} />
      <TexAt x={ROW_X} y={515} w={1200} align="left" size={50} start={L(scene, 1, 0.3)} end={L(scene, 1, 0.6)} tex={A.r2} />
      <TexAt x={ROW_X} y={515} w={1200} align="left" size={50} start={L(scene, 1, 0.6)} tex={B.r2} />
      <div style={{ position: 'absolute', left: 196, top: 115, width: 14, height: 220, borderRadius: 7, background: R, opacity: ease(f, L(scene, 1, 0.75), 10) }} />
      <SignOff start={L(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
void Tex; void col; void GRN; void P; void G;
