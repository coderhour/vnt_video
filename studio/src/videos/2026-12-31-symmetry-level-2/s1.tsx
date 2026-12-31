import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Arc, Avatar, Card, DKG, FIG, Flip, FRI, HandMirror, Mirror, mix, Ov, type P, Pill, play, Poly, PUR, pulse, Seg, span, Squares, T, Tags, YOU } from './kit';
import { Chime, Eq, Hi, Say, wf } from './parts';

/** A board with two matching halves (never the row of the hook game). */
const Board: React.FC<{ x: number; y: number; s: number; line?: number }> = ({ x, y, s, line = 0 }) => (
  <g>
    {range(16).map((i) => <rect key={i} x={x + (i % 4 - 2) * s} y={y + (Math.floor(i / 4) - 2) * s} width={s} height={s} fill={(i + Math.floor(i / 4)) % 2 ? '#e3e6ee' : '#fff'} stroke={C.ink} strokeWidth={3} />)}
    <Seg a={[x, y - 2 * s - 14]} b={[x, y + 2 * s + 14]} p={line} c={PUR} dash w={6} />
  </g>
);
/** A bent path that touches a wall, and (p → 1) its straightened twin. */
const Bent: React.FC<{ x: number; y: number; k?: number; up?: number; o?: number }> = ({ x, y, k = 1, up = 0, o = 1 }) => {
  const q = (a: number, b: number): P => [x + a * k, y + b * k];
  return (
    <g opacity={o}>
      <Seg a={q(-120, 0)} b={q(120, 0)} w={8} />
      <Poly pts={[q(-90, -60), q(-20, 0), q(50, -60)]} c={YOU} w={8} o={1 - 0.6 * up} />
      {up > 0 && <Poly pts={[q(-90, -60), q(-20, 0), q(50, 60 * (2 * up - 1))]} c={YOU} w={8} />}
      <circle cx={q(-90, -60)[0]} cy={q(-90, -60)[1]} r={11} fill={C.ink} /><circle cx={q(50, -60)[0]} cy={q(50, -60)[1]} r={11} fill={C.ink} />
    </g>
  );
};

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0, off = 0) => wf(scene, i, s, skip, off);
  const hook = 1 - ease(f, L(2) - 8, 8);
  const tLast = w(0, 'last move');
  const mv = play(FIG.games.hook, [w(0, 'one'), w(0, 'two')]);
  const on = f < mv[0].t - 12 ? (f % 60 < 30 && f > w(0, 'take') ? 'friend' : 'you') : f < mv[1].t - 8 ? 'friend' : f < tLast - 8 ? 'you' : undefined;
  const mir = ease(f, w(1, 'think'), 10);
  const tV = w(2, 'vantee', 0, -4);
  const tT = w(3, 'symmetry', 0, -4);
  const dimmed = (i: number) => ease(f, tT + 10 + 5 * i, 10) * (0.2 + 0.8 * ease(f, ic[i], 8));
  const ic = [w(3, 'win a'), w(3, 'shorten'), w(3, 'share')];
  return (
    <>
      {hook > 0 && (
        <div style={{ opacity: hook }}>
          <Tags on={on} />
          <Ov>
            <Squares hl={(k) => pulse(f, k * 3, 16) * 0.9} />
            <g opacity={1 - ease(f, tLast - 8, 8)}><Squares moves={mv} nums={0} /></g>
            {mir > 0 && <g opacity={mir}><HandMirror x={1600} y={722} k={0.85} shine={ease(f, w(1, 'mirror') - 6, 26)} /></g>}
          </Ov>
          <Say x={960} y={640} w={1500} align="center" start={tLast} out={L(1) - 2} size={96} weight={900}>Last move wins!</Say>
          <Say x={400} y={650} w={640} align="center" start={L(1)} size={88} weight={900}>Want to win?</Say>
          <Say x={1120} y={655} w={780} align="center" start={w(1, 'mirror')} size={76} weight={900} color={PUR}>Think like a mirror!</Say>
        </div>
      )}
      <Say x={960} y={190} w={1200} align="center" start={L(2)} out={L(3)} size={110} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, tV, 12) * (1 - ease(f, L(3), 10)), transform: `scale(${pop(f, tV)})` }}>
        <BrandMark size={150} />
      </div>
      <Say x={960} y={180} w={1600} align="center" start={L(3) + 6} out={tT - 8} size={90} weight={900} color={C.muted}>Today&apos;s strategy</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 140, textAlign: 'center', fontSize: 130, fontWeight: 900, opacity: ease(f, tT, 12) }}>Symmetry<span style={{ opacity: ease(f, w(3, 'level'), 8) }}>, <span style={{ color: PUR }}>Level 2</span></span></div>
      {['win a game', 'shorten a path', 'share chances'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 110 + i * 590, top: 380, width: 520, height: 420, boxSizing: 'border-box', background: C.card, borderRadius: 34, border: `7px solid ${mix(ease(f, ic[i], 8), '#ffffff', PUR)}`, boxShadow: '0 8px 26px rgba(30,40,80,0.1)', textAlign: 'center', paddingTop: 300, fontSize: 62, fontWeight: 900, opacity: ease(f, tT + 10 + 5 * i, 10), transform: `scale(${1 + 0.05 * pulse(f, ic[i], 20)})` }}>
          <span style={{ opacity: ease(f, ic[i], 8) }}>{t}</span>
        </div>
      ))}
      <Ov>
        {f > tT + 10 && <g opacity={dimmed(0)}><Board x={370} y={530} s={54} /></g>}
        <Bent x={980} y={590} k={1.35} o={dimmed(1)} />
        {range(3).map((i) => <Card key={i} x={1430 + 120 * i} y={535} c="B" up={0} o={dimmed(2)} />)}
      </Ov>
    </>
  );
};

// ---------------------------------------------------------------- signals
const Wing: React.FC = () => (
  <g stroke={C.ink} strokeWidth={6} strokeLinejoin="round">
    <path d="M 966 450 C 1040 250 1290 210 1300 340 C 1306 440 1120 500 966 480 Z" fill="#c9bdff" />
    <path d="M 966 490 C 1100 500 1220 560 1180 650 C 1130 740 990 640 966 530 Z" fill="#9f8bff" />
    <circle cx={1180} cy={340} r={34} fill="#ffd98a" /><circle cx={1100} cy={595} r={24} fill="#ffd98a" />
  </g>
);
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0, off = 0) => wf(scene, i, s, skip, off);
  const tLook = w(0, 'look for');
  const fly = 1 - ease(f, tLook - 8, 8);
  const flip = ease(f, w(0, 'flip'), 24);
  const sw = ease(f, w(0, 'swap'), 30);
  const cards = [
    <>…the <Hi on={w(1, 'shortest')}>shortest path</Hi> that <span style={{ opacity: ease(f, w(1, 'touch') - 6, 8) }}><Hi on={w(1, 'touch')}>touches</Hi> the wall…</span></>,
    <>…two players <Hi on={w(2, 'take')}>take turns</Hi> on a board…</>,
    <>…in a <Hi on={w(3, 'random')}>random order</Hi>…</>,
  ];
  const tag = ['a line to touch', 'two matching halves', 'no spot is special'];
  const tt = [w(1, 'a line'), w(2, 'matching'), w(3, 'no card')];
  return (
    <>
      {fly > 0 && (
        <div style={{ opacity: fly }}>
          <Ov>
            <Flip at={960} p={sw}><g>
              <Wing />
              {flip > 0 && <Flip at={960} p={flip}><Wing /></Flip>}
            </g></Flip>
            <rect x={946} y={420} width={28} height={190} rx={14} fill={C.ink} /><circle cx={960} cy={404} r={22} fill={C.ink} />
            <Mirror t={w(0, 'means')} y0={170} y1={740} />
          </Ov>
          <Say x={960} y={750} w={1500} align="center" start={w(0, 'nothing')} size={64} weight={900} color={PUR}>nothing that matters changes</Say>
        </div>
      )}
      {cards.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 135 + i * 240, width: 1720, height: 216, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, tLook + 6 * i, 12) }}>
          <div style={{ position: 'absolute', left: 30, top: 58, width: 100, height: 100, borderRadius: '50%', background: C.ink, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: 170, top: 24, fontSize: 56, fontWeight: 700, whiteSpace: 'nowrap', opacity: ease(f, at(scene, i + 1) + 10, 10) }}>{c}</div>
          <div style={{ position: 'absolute', left: 170, top: 116, fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', color: PUR, opacity: ease(f, tt[i], 10) }}>{tag[i]}</div>
        </div>
      ))}
      <Ov>
        <Bent x={1600} y={285} k={1.1} o={ease(f, w(1, 'path'), 10)} />
        {f > w(2, 'board') - 4 && <g opacity={ease(f, w(2, 'board') - 4, 8)}><Board x={1600} y={483} s={43} line={ease(f, w(2, 'halves') - 8, 16)} /></g>}
        {range(3).map((i) => <Card key={i} x={1490 + 115 * i} y={723 - 14 * pulse(f, w(3, 'card') + 14 * i, 24)} c="B" up={0} o={ease(f, w(3, 'random') + 5 * i, 8)} />)}
      </Ov>
    </>
  );
};

// ---------------------------------------------------------------- steps
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const said = [w(0, 'find'), w(1, 'check'), w(2, 'use')];
  const txt = ['Find the mirror or the swap', 'Check every rule', 'Use it'];
  const sub: [string, number][][] = [[], [['same lengths', w(1, 'same lengths')], [' · same moves', w(1, 'same moves')], [' · same chances', w(1, 'same chances')]], [['straighten', w(2, 'straighten')], [' · copy', w(2, 'copy')], [' · share equally', w(2, 'share')]]];
  const u = ease(f, w(2, 'copy'), 25);
  return (
    <>
      {txt.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 60, top: 135 + i * 238, width: 1800, height: 216, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, at(scene, i), 12) }}>
          <div style={{ position: 'absolute', left: 32, top: 56, width: 104, height: 104, borderRadius: '50%', background: C.ink, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: 176, top: i ? 22 : 66, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, said[i], 10) }}>{t}</div>
          <div style={{ position: 'absolute', left: 176, top: 116, fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', color: PUR }}>{sub[i].map(([s, a]) => <span key={s} style={{ opacity: ease(f, a, 8) }}>{s}</span>)}</div>
        </div>
      ))}
      <Ov>
        <g opacity={ease(f, w(0, 'mirror'), 8)}><HandMirror x={1390} y={222} k={0.62} shine={ease(f, w(0, 'mirror'), 26)} /></g>
        <Arc a={[1560, 250]} b={[1740, 250]} h={60} p={ease(f, w(0, 'swap'), 14)} two />
        <circle cx={1560} cy={285} r={22} fill={C.ink} opacity={ease(f, w(0, 'swap'), 8)} /><circle cx={1740} cy={285} r={22} fill={C.ink} opacity={ease(f, w(0, 'swap'), 8)} />
        {['same lengths', 'same moves', 'same chances'].map((s, i) => <g key={s} opacity={ease(f, w(1, s), 8)} transform={`translate(${1470 + 145 * i} 481)`}><circle r={44} fill={C.primary} /><path d="M -20 2 L -6 17 L 20 -14" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>)}
        <Bent x={1230} y={719} k={0.95} o={ease(f, w(2, 'straighten'), 8)} up={ease(f, w(2, 'straighten') + 4, 20)} />
        <g opacity={ease(f, w(2, 'copy') - 6, 8)}>
          <Seg a={[1475, 650]} b={[1475, 790]} c={PUR} dash />
          <path d="M 1455 760 L 1395 760 L 1455 680 Z" fill={FRI} />
          {u > 0 && <Flip at={1475} p={u}><path d="M 1455 760 L 1395 760 L 1455 680 Z" fill={mix(u, FRI, YOU)} /></Flip>}
        </g>
        {range(3).map((i) => <Card key={i} x={1640 + 74 * i} y={719} k={0.62} c="B" up={0} o={ease(f, w(2, 'share') + 5 * i, 8)} />)}
      </Ov>
    </>
  );
};

// ---------------------------------------------------------------- demo
const KX = [420, 780, 1140, 1500];
const ORD = ['1st', '2nd', '3rd', '4th'];
const LONG = 200;
const Straw: React.FC<{ x: number; y: number; short?: boolean; hot?: number; k?: number; o?: number }> = ({ x, y, short, hot = 1, k = 1, o = 1 }) =>
  o <= 0 ? null : <rect x={x - 13 * k} y={y} width={26 * k} height={(short ? LONG * 0.5 : LONG) * k} rx={8 * k} fill={short ? mix(hot, '#cfe0f5', FRI) : '#cfe0f5'} stroke={C.ink} strokeWidth={Math.max(3, 4 * k)} opacity={o} />;
/** Four spots with the short straw in spot `s` (0–3), small. */
const Mini: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) => o <= 0 ? null : (
  <g opacity={o}>
    <rect x={x - 340} y={y - 130} width={680} height={340} rx={30} fill={C.card} />
    {range(4).map((i) => <g key={i}><Avatar x={x - 240 + 160 * i} y={y - 50} i={i} k={0.8} /><Straw x={x - 240 + 160 * i} y={y + 18} k={0.8} short={i === s} /></g>)}
  </g>
);
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0, off = 0) => wf(scene, i, s, skip, off);
  const kids = w(0, 'four');
  const pull = [w(0, 'each'), w(0, 'a straw'), w(0, 'one after'), w(0, 'another')];
  const tHot = w(0, 'is short');
  const p = ease(f, w(2, 'trade'), 40);
  const two = span(f, L(3), L(4) - 4);
  const big = 1 - two;
  const calc = ease(f, L(5), 10);
  const share = span(f, w(4, 'one fourth'), L(5) - 4);
  const three = w(5, 'three long');
  const facs = [w(5, 'three fourths'), w(5, 'two thirds'), w(5, 'one half')];
  const tA = w(5, 'one fourth');
  const swap = (i: number) => (i === 0 ? KX[0] + (KX[3] - KX[0]) * p : i === 3 ? KX[3] - (KX[3] - KX[0]) * p : KX[i]);
  const lift = Math.sin(Math.PI * p);
  const dem = L(3);
  // in line 5 the long straws are drawn again at "three long straws", then one factor under each
  return (
    <>
      <Say x={960} y={300} w={1500} align="center" start={0} out={kids - 6} size={90} weight={900}>Let&apos;s try a small one</Say>
      {big > 0 && (
        <div style={{ opacity: big }}>
          <Ov>
            {KX.map((x, i) => (
              <g key={i} opacity={ease(f, kids + 5 * i, 8)}>
                <circle cx={x} cy={290} r={78} fill={PUR} opacity={0.35 * Math.max(i === 0 ? pulse(f, w(1, 'first'), 30) : 0, i === 3 ? pulse(f, w(1, 'last'), 30) : 0, i === 3 ? pulse(f, w(5, 'last'), 40) : 0, pulse(f, w(4, 'spots') + 6 * i, 30))} />
                <T x={x} y={180} s={58} c={C.muted}>{ORD[i]}</T>
                <Avatar x={x} y={290} i={i} />
              </g>
            ))}
            {f < dem && range(4).map((i) => {
              const x = swap(i);
              const o = ease(f, pull[i], 8);
              const dy = (1 - ease(f, pull[i], 14)) * 60 + (i === 0 ? 150 * lift : i === 3 ? 70 * lift : 0);
              return <Straw key={i} x={x} y={370 + dy} short={i === 3} hot={ease(f, tHot, 10)} o={o} />;
            })}
            {f >= dem && f < L(5) && KX.map((x, i) => <g key={i} opacity={ease(f, L(4), 10)}><Straw x={x} y={370} short={i === 0} /></g>)}
            {f >= L(5) && KX.map((x, i) => <g key={i}>{i < 3 ? <Straw x={x} y={370 + (1 - ease(f, three + 6 * i, 12)) * 60} o={ease(f, three + 6 * i, 8)} /> : <Straw x={x} y={370} short o={ease(f, tA, 8)} />}</g>)}
            <Arc a={[KX[0], 640]} b={[KX[3], 640]} h={-70} p={ease(f, w(2, 'trade'), 24)} o={1 - ease(f, L(3) - 8, 8)} two />
          </Ov>
          <Say x={960} y={740} w={1200} align="center" start={w(0, 'exactly')} out={L(1) - 4} size={64} weight={900}>4 straws, <span style={{ color: '#b86e00', opacity: ease(f, tHot, 8) }}>1 short</span></Say>
          <Say x={960} y={700} w={1200} align="center" start={w(1, 'luckier')} out={L(2) - 2} size={84} weight={900} color={PUR}>luckier?</Say>
          <Say x={960} y={765} w={1200} align="center" start={w(2, 'just')} out={L(3) - 8} size={60} weight={900} color={PUR}>just as likely</Say>
          <Say x={960} y={740} w={1300} align="center" start={w(4, 'share')} out={L(5) - 4} size={64} weight={900} color={PUR}>equal chances</Say>
          {KX.map((x, i) => <div key={i} style={{ position: 'absolute', left: x - 100, width: 200, top: 590, textAlign: 'center', opacity: share, transform: `translateY(${-50 * (1 - ease(f, w(4, 'one fourth') + 4 * i, 12))}px)` }}><span style={{ fontSize: 72, fontWeight: 900, color: DKG }}>1/4</span></div>)}
        </div>
      )}
      {two > 0 && (
        <div style={{ opacity: two }}>
          <Say x={490} y={190} w={700} align="center" start={w(3, 'last')} size={64} weight={900}>short last</Say>
          <Say x={1430} y={190} w={700} align="center" start={w(3, 'first')} size={64} weight={900}>short first</Say>
          <Say x={960} y={390} w={200} align="center" start={w(3, 'just')} size={120} weight={900} color={PUR}>=</Say>
          <Ov>
            <Mini x={490} y={430} s={3} />
            <Mini x={1430} y={430} s={0} />
            {([[0, 1], [1, 2], [2, 3], [0, 2], [1, 3]] as P[]).map(([a, b], i) => {
              const t = w(3, 'that works') + 11 * i;
              return [490, 1430].map((c) => <Arc key={`${i}${c}`} a={[c - 240 + 160 * a, 665]} b={[c - 240 + 160 * b, 665]} h={-(24 + 22 * (b - a))} p={ease(f, t, 10)} o={i < 3 ? 1 : 0.6} />);
            })}
          </Ov>
          <Say x={960} y={755} w={900} align="center" start={w(3, 'any')} size={60} weight={900} color={PUR}>any 2 spots</Say>
        </div>
      )}
      {calc > 0 && (
        <>
          {['\\dfrac34', '\\dfrac23', '\\dfrac12'].map((t, i) => <Eq key={t} x={KX[i] - 24} y={610} tex={t} start={facs[i]} size={78} />)}
          <Eq x={KX[0] + 154} y={640} tex="\times" start={w(5, 'times')} size={72} />
          <Eq x={KX[1] + 154} y={640} tex="\times" start={wf(scene, 5, 'times', 0, 0, 1)} size={72} />
          <Eq x={KX[2] + 154} y={640} tex="=" start={tA - 4} size={72} />
          <Eq x={KX[3] - 24} y={610} tex="\dfrac14" start={tA} size={78} color={DKG} />
          <Chime at={tA + 2} />
        </>
      )}
    </>
  );
};

// ---------------------------------------------------------------- safe
/** The six orders with the short straw (S) last; the swap of spots 1 and 4 gives the six orders with it first. */
const LAST = ['ABCS', 'ACBS', 'BACS', 'BCAS', 'CABS', 'CBAS'];
const swp = (o: string) => o[3] + o[1] + o[2] + o[0];
/** A straw on its tile; the long ones carry a letter, so every order looks different. */
const Face: React.FC<{ c: string }> = ({ c }) => c === 'S' ? <rect x={-10} y={-20} width={20} height={40} rx={6} fill="#fff" /> : (
  <><rect x={-34} y={-36} width={18} height={72} rx={6} fill="#fff" /><T x={14} y={3} s={56} halo="none">{c}</T></>
);
const Order: React.FC<{ o: string; x: number; y: number; k: number }> = ({ o, x, y, k }) => (
  <g>
    {[...o].map((c, i) => (
      <g key={i} transform={`translate(${x + (i - 1.5) * 104 * k} ${y}) scale(${k})`}>
        <rect x={-47} y={-47} width={94} height={94} rx={14} fill={c === 'S' ? FRI : '#cfe0f5'} stroke={C.ink} strokeWidth={4} />
        <Face c={c} />
      </g>
    ))}
  </g>
);
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const o1 = span(f, -10, L(1) - 6);
  const o2 = span(f, L(1), L(2) - 6);
  const s1 = w(0, 'partner') - 8;
  const [t1, t2] = [w(0, 'swapping'), w(0, 'brings')];
  // the two end tiles trade once, then trade back
  const p = ease(f, t1, 24) - ease(f, t2, 22);
  const X = (i: number) => 960 + (i - 1.5) * 190;
  const c = ease(f, w(2, 'never'), 10);
  return (
    <>
      {o1 > 0 && (
        <div style={{ opacity: o1 }}>
          <Say x={960} y={140} w={1500} align="center" start={0} size={80} weight={900}>Why is this safe?</Say>
          <Ov>
            {f < t1 - 6 ? (
              <>
                <g opacity={ease(f, w(0, 'every'), 8)}><Order o="ABCS" x={500} y={480} k={1.4} /></g>
                <g opacity={ease(f, s1, 8)}><Order o={swp('ABCS')} x={1420} y={480} k={1.4} /></g>
                <Arc a={[800, 480]} b={[1120, 480]} h={0} p={ease(f, w(0, 'gets'), 14)} two w={9} />
              </>
            ) : (
              <g opacity={ease(f, t1 - 6, 6)}>
                {[1, 2, 0, 3].map((i) => {
                  const e = i === 0 || i === 3;
                  const x = i === 0 ? X(0) + (X(3) - X(0)) * p : i === 3 ? X(3) - (X(3) - X(0)) * p : X(i);
                  return <g key={i} transform={`translate(${x} ${480 + (e ? (i ? 1 : -1) * 150 * Math.sin(Math.PI * p) : 0)}) scale(1.8)`}>
                    <rect x={-47} y={-47} width={94} height={94} rx={14} fill={i === 3 ? FRI : '#cfe0f5'} stroke={C.ink} strokeWidth={4} />
                    <Face c={'ABCS'[i]} />
                  </g>;
                })}
              </g>
            )}
          </Ov>
          <Say x={960} y={640} w={900} align="center" start={w(0, 'one partner')} out={t1 - 8} size={64} weight={900} color={PUR}>one partner each</Say>
          <Say x={960} y={740} w={1200} align="center" start={t1} size={64} weight={900} color={PUR}>swap<span style={{ opacity: ease(f, t2, 8) }}>, swap back</span></Say>
        </div>
      )}
      {o2 > 0 && (
        <div style={{ opacity: o2 }}>
          <Say x={440} y={118} w={700} align="center" start={L(1)} size={60} weight={900}>short last</Say>
          <Say x={1480} y={118} w={700} align="center" start={L(1) + 8} size={60} weight={900}>short first</Say>
          <Ov>
            {[440, 1480].map((x) => <rect key={x} x={x - 210} y={196} width={420} height={634} rx={26} fill={C.card} stroke={PUR} strokeWidth={9 * pulse(f, w(1, 'the two'), 50)} />)}
            {LAST.map((o, i) => (
              <g key={o} opacity={ease(f, L(1) + 5 * i, 8)}>
                <Order o={o} x={440} y={256 + 103 * i} k={0.85} />
                <Order o={swp(o)} x={1480} y={256 + 103 * i} k={0.85} />
                <Arc a={[670, 256 + 103 * i]} b={[1250, 256 + 103 * i]} h={0} p={ease(f, L(1) + 6 + 5 * i, 12)} two o={ease(f, w(1, 'the two') - 8, 10) ? 0.3 : 0.8} />
              </g>
            ))}
          </Ov>
          <Say x={960} y={330} w={560} align="center" start={w(1, 'nothing')} out={w(1, 'the two') - 6} size={60} weight={900} color={PUR}><span style={{ background: C.bg, padding: '0 18px' }}>nothing lost</span></Say>
          <Say x={960} y={536} w={560} align="center" start={w(1, 'nothing is counted')} out={w(1, 'the two') - 6} size={60} weight={900} color={PUR}><span style={{ background: C.bg, padding: '0 18px' }}>nothing twice</span></Say>
          <Say x={960} y={390} w={300} align="center" start={w(1, 'must')} size={190} weight={900} color={PUR}><span style={{ background: C.bg, padding: '0 20px' }}>=</span></Say>
        </div>
      )}
      {f >= L(2) - 2 && (
        <>
          <Say x={960} y={170} w={1700} align="center" start={L(2)} size={68} weight={900}>true only if the swap keeps <span style={{ color: PUR, opacity: ease(f, w(2, 'every'), 8) }}>every rule</span></Say>
          <div style={{ position: 'absolute', left: 260, top: 340, width: 1400, height: 330, background: C.card, border: `${6 + 6 * c}px solid ${mix(c, '#e3e6ee', PUR)}`, boxSizing: 'border-box', borderRadius: 36, transform: `scale(${1 + 0.05 * pulse(f, w(2, 'never'), 36)})`, opacity: ease(f, w(2, 'the swap'), 10) }}>
            <div style={{ position: 'absolute', left: 44, top: 90, width: 130, height: 130, borderRadius: '50%', background: C.ink, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
            <div style={{ position: 'absolute', left: 226, top: 62, fontSize: 84, fontWeight: 900 }}>Check every rule</div>
            <div style={{ position: 'absolute', left: 226, top: 186, fontSize: 56, fontWeight: 900, color: PUR, whiteSpace: 'nowrap' }}>same lengths · moves · chances</div>
          </div>
          <Pill x={710} y={730} w={500} t="never skip it!" color={PUR} size={58} o={ease(f, w(2, 'never'), 8)} />
        </>
      )}
    </>
  );
};
