import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Choices as ChoiceRow, Mark } from '../../lib/ui';
import { Ab, Arrow, Card, Chime, Chip, Discs, GR, GREY, HEX, jumps, Lbl, LoopList, Mk, NEVER, ON, OR, PU, RD, SelfLoop, Svg, TexAt, TICK, Token, Tri } from './parts';

const L = at;
const CH = ['41', '72', '80', '81', '121'];
const F3 = String.raw`f(f(f(x)))=x`;
const SETS = String.raw`\{1,2,3,4,5,6\}`;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Svg><Discs pos={HEX} /></Svg>
    <Ab x={1440} y={140} start={ON} align="center" style={{ border: `6px solid ${PU}`, background: '#fff', borderRadius: 28, padding: '8px 36px' }}>
      <Tex tex={F3} size={76} color={PU} />
    </Ab>
    <TexAt x={1440} y={300} start={L(scene, 0, 0.2)} align="center" tex={String.raw`6^6=46{,}656`} size={96} />
    <Lbl x={1440} y={430} start={L(scene, 0, 0.45)} align="center" size={56}>functions</Lbl>
    <Card x={1000} y={560} w={420} start={L(scene, 1, 0.15)} border={GR} style={{ fontSize: 44, textAlign: 'center', padding: '12px 10px' }}>more than 100?</Card>
    <Card x={1450} y={560} w={420} start={L(scene, 1, 0.5)} border={OR} style={{ fontSize: 44, textAlign: 'center', padding: '12px 10px' }}>fewer?</Card>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={120} w={1720} h={490} start={ON} />
    <Ab x={150} y={160} start={ON} style={{ fontSize: 50, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 14 }}>
      How many functions <i>f</i> from <Tex tex={SETS} size={50} /> to <Tex tex={SETS} size={50} />
    </Ab>
    <Ab x={150} y={265} start={ON} style={{ fontSize: 50, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 14 }}>
      satisfy <Mark on={L(scene, 1, 0.35)}><Tex tex={F3} size={56} /></Mark> <Mark on={L(scene, 1, 0.65)}>for every <i>x</i></Mark>?
    </Ab>
    <ChoiceRow x={150} y={400} start={(i) => [L(scene, 2, 0.1), L(scene, 2, 0.4), L(scene, 2, 0.7), L(scene, 3, 0.15), L(scene, 3, 0.55)][i]} items={CH} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <Ab x={110} y={150} start={ON} style={{ fontSize: 60, fontWeight: 900 }}><i>x</i></Ab>
      <Ab x={90} y={290} start={L(scene, 0, 0.1)} style={{ fontSize: 60, fontWeight: 900 }}><Tex tex="f(x)" size={60} /></Ab>
      {range(6).map((i) => (
        <div key={i}>
          <Ab x={330 + i * 170} y={135} start={ON} style={{ width: 140, height: 90, boxSizing: 'border-box', border: `5px solid ${GREY}`, background: '#fff', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>{i + 1}</Ab>
          <Ab x={330 + i * 170} y={275} start={L(scene, 0, 0.1 + 0.05 * i)} style={{ width: 140, height: 90, boxSizing: 'border-box', border: `5px dashed ${PU}`, background: '#fff', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: PU }}>?</Ab>
        </div>
      ))}
      <Lbl x={330} y={385} start={L(scene, 0, 0.45)} color={C.muted} size={44} weight={700}>sharing is allowed</Lbl>
      <TexAt x={330} y={470} start={L(scene, 0, 0.6)} tex={String.raw`6\times6\times6\times6\times6\times6=46{,}656`} size={72} />
      <Chip x={330} y={620} start={L(scene, 1, 0.1)} color={PU} size={52}>3 times → back to the start</Chip>
      <Chip x={330} y={730} start={L(scene, 1, 0.55)} color={GR} solid size={52}>Count the functions</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={120} w={1250} h={420} start={ON} />
    <Ab x={140} y={150} start={ON} style={{ fontSize: 46, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 12 }}>
      How many functions <i>f</i> from <Tex tex={SETS} size={46} /> to itself
    </Ab>
    <Ab x={140} y={240} start={ON} style={{ fontSize: 46, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 12 }}>satisfy <Tex tex={F3} size={52} /> for every <i>x</i>?</Ab>
    <ChoiceRow x={140} y={380} start={() => ON} items={CH} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ============================================================ solution 1: walk
const ROWS = [String.raw`1\to1\to1\to1`, String.raw`1\to2\to1\to2`, String.raw`1\to2\to2\to2`, String.raw`1\to2\to3\to1`];
export const SolWalk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const HOP = 18;
  const T = [L(scene, 2, 0.45), L(scene, 4, 0.3), L(scene, 5, 0.3), L(scene, 6, 0.72)];
  const OK = [true, false, false, true];
  let ep = -1;
  T.forEach((t, k) => { if (f >= t - 8) ep = k; });
  const hop = ep === 3 ? 14 : HOP;
  const c = ep < 0 ? 0 : jumps(f, T[ep], hop);
  const lit = (k: number) => (ep >= 0 && c >= (k === 4 ? 3 : k) ? (k === 4 ? (OK[ep] ? GR : RD) : PU) : GREY);
  const RT = [L(scene, 2, 0.8), L(scene, 4, 0.85), L(scene, 5, 0.85), L(scene, 6, 0.95)];
  return (
    <>
      <Svg>
        <Discs pos={HEX} />
        <Arrow pos={HEX} a={0} b={1} t={L(scene, 0, 0.15)} end={L(scene, 0, 0.85)} />
        <SelfLoop pos={HEX} i={0} t={L(scene, 2, 0.2)} end={L(scene, 3, 0.05)} color={GR} />
        <Arrow pos={HEX} a={0} b={1} t={L(scene, 3, 0.15)} end={L(scene, 6, 0.05)} off={12} />
        <Arrow pos={HEX} a={1} b={0} t={L(scene, 4, 0.1)} end={L(scene, 5, 0.05)} off={12} />
        <SelfLoop pos={HEX} i={1} t={L(scene, 5, 0.1)} end={L(scene, 6, 0.05)} color={C.ink} />
        <Arrow pos={HEX} a={0} b={1} t={L(scene, 6, 0.1)} color={PU} />
        <Arrow pos={HEX} a={1} b={2} t={L(scene, 6, 0.35)} color={PU} />
        <Arrow pos={HEX} a={2} b={0} t={L(scene, 6, 0.65)} color={PU} />
        {T.map((t, k) => <Token key={k} pos={HEX} path={[[0, 0, 0, 0], [0, 1, 0, 1], [0, 1, 1, 1], [0, 1, 2, 0]][k]} t={t} hop={k === 3 ? 14 : HOP} end={k < 3 ? [L(scene, 3, 0.05), L(scene, 5, 0.05), L(scene, 6, 0.05)][k] : undefined} />)}
      </Svg>
      <Lbl x={600} y={168} start={L(scene, 0, 0.15)} end={L(scene, 0, 0.85)} size={56}><Tex tex="f(1)=2" size={56} /></Lbl>
      <Lbl x={780} y={300} start={L(scene, 3, 0.4)} end={L(scene, 4, 0.1)} size={72} color={C.muted}>?</Lbl>
      <TexAt x={1000} y={130} start={L(scene, 1, 0.1)} tex={String.raw`x\to f(x)\to f(f(x))\to f(f(f(x)))`} size={48} />
      <Ab x={1000} y={225} start={L(scene, 1, 0.5)} style={{ display: 'flex', gap: 14, fontSize: 40, fontWeight: 900 }}>
        {[1, 2, 3, 4].map((k) => (
          <div key={k} style={{ border: `5px solid ${lit(k)}`, color: lit(k) === GREY ? C.muted : lit(k), background: '#fff', borderRadius: 999, padding: '2px 22px' }}>{k < 4 ? `jump ${k}` : '= x: home'}</div>
        ))}
      </Ab>
      {ROWS.map((r, k) => (
        <div key={k}>
          <TexAt x={1000} y={345 + k * 105} start={RT[k] - 14} tex={r} size={56} />
          <Mk x={1480} y={352 + k * 105} start={RT[k] + 8} ok={OK[k]} />
          <Lbl x={1555} y={352 + k * 105} start={RT[k] + 8} size={44} color={OK[k] ? C.green : RD}>{OK[k] ? 'home' : 'not home'}</Lbl>
        </div>
      ))}
    </>
  );
};

// ============================================================ solution 1: rule
const IconSelf: React.FC = () => (
  <svg width={100} height={100} viewBox="0 0 100 100"><circle cx={50} cy={62} r={22} fill="#fff" stroke={GR} strokeWidth={6} /><circle cx={50} cy={62} r={7} fill={GR} /><circle cx={50} cy={20} r={14} fill="none" stroke={GR} strokeWidth={6} /><polygon points="62,28 76,28 69,40" fill={GR} /></svg>
);
const IconTri: React.FC = () => (
  <svg width={100} height={100} viewBox="0 0 100 100"><path d="M50 14 L88 78 L12 78 Z" fill="none" stroke={PU} strokeWidth={6} strokeLinejoin="round" />{[[50, 14], [88, 78], [12, 78]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill="#fff" stroke={PU} strokeWidth={6} />)}</svg>
);
export const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = ease(f, L(scene, 0, 0.15), 14);
  const one = ease(f, L(scene, 2, 0.1), 12);
  return (
    <>
      <Svg>
        <Discs pos={HEX} stroke={(i) => (i < 3 && glow > 0.3 ? PU : i === 0 && one > 0.3 ? PU : undefined)} tint={(i) => (i < 3 && glow > 0.3 ? C.violetSoft : undefined)} />
        <Tri pos={HEX} ids={[0, 1, 2]} t={ON} color={PU} w={8 + 4 * glow * (1 - one)} />
        <Arrow pos={HEX} a={4} b={0} t={L(scene, 1, 0.1)} end={L(scene, 1, 0.95)} color={RD} dash />
        <Token pos={HEX} path={[4, 0, 1, 2]} t={L(scene, 1, 0.38)} hop={20} end={L(scene, 1, 0.95)} />
        <Arrow pos={HEX} a={0} b={3} t={L(scene, 2, 0.45)} color={GREY} dash w={6} />
      </Svg>
      <Card x={1000} y={130} w={400} h={130} start={L(scene, 0, 0.35)} border={GR} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px' }}><IconSelf />stays put</Card>
      <Card x={1440} y={130} w={440} h={130} start={L(scene, 0, 0.65)} border={PU} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px' }}><IconTri />loop of 3</Card>
      <TexAt x={1000} y={330} start={L(scene, 1, 0.55)} end={L(scene, 2, 0.0)} tex={String.raw`5\to1\to2\to3`} size={64} />
      <Mk x={1570} y={345} start={L(scene, 1, 0.85)} end={L(scene, 2, 0.0)} ok={false} />
      <Lbl x={1645} y={348} start={L(scene, 1, 0.85)} end={L(scene, 2, 0.0)} size={48} color={RD}>not 5</Lbl>
      <Mk x={452} y={452} start={L(scene, 2, 0.6)} ok={false} size={56} />
      <Lbl x={1000} y={330} start={L(scene, 2, 0.2)} size={60}>1 arrow out each</Lbl>
    </>
  );
};

// ============================================================ solution 1: one (0 / 1 loop)
const PERMS = ['123', '132', '213', '231', '312', '321'];
export const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tint = (i: number) => (i < 3 && f >= L(scene, 2, 0.15 + 0.2 * i) && f < L(scene, 4, 0) ? C.violetSoft : undefined);
  const stroke = (i: number) => (tint(i) ? PU : undefined);
  const e = [L(scene, 2, 0.5), L(scene, 2, 0.7), L(scene, 2, 0.85)];
  return (
    <>
      <Svg>
        <Discs pos={HEX} tint={tint} stroke={stroke} />
        {range(6).map((i) => <SelfLoop key={i} pos={HEX} i={i} t={L(scene, 1, 0.15 + 0.07 * i)} end={i < 3 ? L(scene, 2, 0) : undefined} />)}
        <Tri pos={HEX} ids={[0, 1, 2]} t={L(scene, 4, 0.15)} end={L(scene, 4, 0.5)} color={PU} />
        <Tri pos={HEX} ids={[0, 1, 2]} t={L(scene, 4, 0.5)} color={PU} rev />
      </Svg>
      <LoopList show={L(scene, 0, 0.2)} hdr={[L(scene, 0, 0.2), L(scene, 0, 0.45), L(scene, 0, 0.7)]} vals={[['1', L(scene, 1, 0.6)], ['40', L(scene, 4, 0.75)]]} />
      <TexAt x={1000} y={430} start={L(scene, 2, 0.15)} end={e[0]} tex="6" size={72} />
      <TexAt x={1000} y={430} start={e[0]} end={e[1]} tex={String.raw`6\times5`} size={72} />
      <TexAt x={1000} y={430} start={e[1]} end={e[2]} tex={String.raw`6\times5\times4`} size={72} />
      <TexAt x={1000} y={430} start={e[2]} end={L(scene, 4, 0)} tex={String.raw`6\times5\times4=120`} size={72} />
      {PERMS.map((p, i) => (
        <Ab key={p} x={1000 + (i % 3) * 190} y={560 + Math.floor(i / 3) * 84} start={L(scene, 3, 0.1 + 0.07 * i)} end={L(scene, 4, 0)} style={{ border: `4px solid ${PU}`, borderRadius: 18, padding: '2px 22px', fontSize: 46, fontWeight: 900, background: '#fff', color: PU }}>{p}</Ab>
      ))}
      <TexAt x={1000} y={740} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} tex={String.raw`120\div6=20`} size={64} />
      <Lbl x={1500} y={752} start={L(scene, 3, 0.7)} end={L(scene, 4, 0)} size={48} color={C.muted}>groups</Lbl>
      <TexAt x={1000} y={430} start={L(scene, 4, 0.4)} tex={String.raw`20\times2=40`} size={72} />
    </>
  );
};

// ============================================================ solution 1: two loops
const SPLITS = ['123|456', '124|356', '125|346', '126|345', '134|256', '135|246', '136|245', '145|236', '146|235', '156|234'];
const Seat: React.FC<{ col: string; filled?: string }> = ({ col, filled }) => (
  <div style={{ width: 76, height: 76, borderRadius: '50%', boxSizing: 'border-box', border: filled ? `6px solid ${col}` : `5px dashed ${col}`, background: filled ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: col }}>{filled}</div>
);
export const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tint = (i: number) => (i === 0 && f < L(scene, 1, 0) ? C.violetSoft : undefined);
  const tie = L(scene, 2, 0.88);
  return (
    <>
      <Svg>
        <Discs pos={HEX} tint={tint} stroke={(i) => (tint(i) ? PU : undefined)} />
        <Tri pos={HEX} ids={[0, 1, 2]} t={L(scene, 2, 0.05)} end={L(scene, 2, 0.4)} color={PU} />
        <Tri pos={HEX} ids={[0, 1, 2]} t={L(scene, 2, 0.4)} color={PU} rev />
        <Tri pos={HEX} ids={[3, 4, 5]} t={L(scene, 2, 0.2)} end={L(scene, 2, 0.6)} color={OR} />
        <Tri pos={HEX} ids={[3, 4, 5]} t={L(scene, 2, 0.6)} color={OR} rev />
      </Svg>
      <LoopList show={ON} vals={[['1', ON], ['40', ON], ['40', L(scene, 2, 0.8)]]} tie={tie} />
      <Card x={1000} y={440} w={420} h={170} start={L(scene, 0, 0.2)} end={L(scene, 1, 0)} border={PU}>
        <div style={{ fontSize: 38, color: PU }}>team A</div>
        <div style={{ display: 'flex', gap: 14 }}><Seat col={PU} filled="1" /><Seat col={PU} /><Seat col={PU} /></div>
      </Card>
      <Card x={1460} y={440} w={420} h={170} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} border={OR}>
        <div style={{ fontSize: 38, color: OR }}>team B</div>
        <div style={{ display: 'flex', gap: 14 }}><Seat col={OR} /><Seat col={OR} /><Seat col={OR} /></div>
      </Card>
      <TexAt x={1000} y={430} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} tex={String.raw`5\times4=20`} size={64} />
      <TexAt x={1420} y={430} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} tex={String.raw`20\div2=10`} size={64} />
      {SPLITS.map((s, i) => (
        <Ab key={s} x={1000 + (i % 4) * 220} y={540 + Math.floor(i / 4) * 82} start={L(scene, 1, 0.5 + 0.045 * i)} end={L(scene, 2, 0)} style={{ border: `4px solid ${C.muted}`, borderRadius: 16, padding: '2px 8px', fontSize: 48, fontWeight: 900, background: '#fff' }}>{s}</Ab>
      ))}
      <TexAt x={860} y={430} start={L(scene, 2, 0.45)} align="center" tex={String.raw`\times2`} size={64} color={PU} />
      <TexAt x={125} y={430} start={L(scene, 2, 0.65)} align="center" tex={String.raw`\times2`} size={64} color={OR} />
      <TexAt x={1000} y={430} start={L(scene, 2, 0.45)} end={L(scene, 4, 0)} tex={String.raw`10\times2\times2=40`} size={72} />
      <TexAt x={1000} y={540} start={L(scene, 3, 0.25)} end={L(scene, 3, 0.53)} tex={String.raw`1+40+40`} size={80} color={C.green} />
      <TexAt x={1000} y={540} start={L(scene, 3, 0.53)} end={L(scene, 4, 0)} tex={String.raw`1+40+40=81`} size={80} color={C.green} />
      <Chip x={1000} y={670} start={L(scene, 3, 0.85)} end={L(scene, 4, 0)} color={C.green} solid size={60}>D&nbsp; 81</Chip>
      <Chime at={L(scene, 3, 1)} />
      <Card x={1000} y={440} w={420} start={L(scene, 4, 0.1)} border={OR} style={{ fontSize: 50, textAlign: 'center' }}>fewer?</Card>
      <Mk x={1450} y={450} start={L(scene, 4, 0.35)} ok />
      <TexAt x={1000} y={570} start={L(scene, 4, 0.5)} tex={String.raw`81<100`} size={80} />
    </>
  );
};
