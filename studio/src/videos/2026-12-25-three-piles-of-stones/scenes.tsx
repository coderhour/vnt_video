import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  AMB, Badge, Card, Chime, Chip, Clock, CX, endOf, GRN, Hl, Hopper, INK, L, Lbl, Log, NLine, OK, PC, PileG, Piles, RED, Row, SvgChip, T, TICK, VIO, win,
  type Move, type Tok, type Tri,
} from './parts';

const RX = 1200;
const GREY = '#9aa1b2';
const P579: Tri = [5, 7, 9];
const MUTED = C.muted;
const mn = (n: number) => (n < 0 ? `−${-n}` : `${n}`);

const SvgFull: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

/** Text anchored in the piles' design space (inside the Piles group). */
const GTx: React.FC<{ x: number; y: number; t: string; color?: string; size?: number; start: number; end?: number }> = ({ x, y, t, color = INK, size = 48, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} opacity={o} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">{t}</text>;
};
const Arrow: React.FC<{ x: number; y: number; start: number; end?: number; color?: string }> = ({ x, y, start, end, color = GRN }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <polygon points={`${x - 30},${y - 24} ${x + 30},${y - 24} ${x},${y + 22}`} fill={color} opacity={o} transform={`translate(0 ${6 * Math.sin(f / 5)})`} />;
};

// ---------------------------------------------------------------- question cards
const QCard: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; v?: boolean; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ scene, v, hl = true, x = 1010, y = 100, w = 850, size = 40 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {v ? (
        <>Three piles hold <b>4, 7 and 10</b> stones. <Hl on={h(0, 0.55)}>The same move</Hl> is allowed. <Hl on={h(1, 0.4)}>What is the largest number of stones that one pile can ever hold?</Hl></>
      ) : (
        <>Three piles hold <b>5, 7 and 9</b> stones. <Hl on={h(1, 0.1)}>A move takes one stone from each of two piles and puts both stones on the third pile.</Hl>{' '}
          <Hl on={h(2, 0.3)}>What is the largest number of stones that one pile can ever hold?</Hl></>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; cols?: number }> = ({ x, y, start, w = 250, size = 48, cols = 3 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['17', '18', '19', '20', '21'].map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + 30), top: y + Math.floor(i / cols) * 104, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', ...fadeUp(f, start(i), 10), background: '#fff', color: INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${C.line}` }}>
          <span style={{ color: MUTED, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: size }}>{c}</span>
        </div>
      ))}
    </>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, L(scene, 1, 0.05), 10);
  return (
    <>
      <Piles init={P579} tx={0} ty={-40} s={1} />
      <Lbl x={620} y={70} start={L(scene, 1, 0.05)} size={150} color={RED} center w={200}>?</Lbl>
      <Chip x={RX} y={130} start={L(scene, 0, 0.08)} color={VIO} solid size={60}>21 stones</Chip>
      <Card x={RX} y={270} w={660} start={L(scene, 0, 0.15)} color={VIO} size={46}>One move: −1 −1 → +2</Card>
      <Card x={RX} y={440} w={640} start={L(scene, 0, 0.3)} color={C.line} size={50}>all 21 in one pile</Card>
      <SvgFull>
        <g opacity={ease(f, L(scene, 0, 0.55), 8)}>
          <circle cx={1760} cy={487} r={50} fill="#fff" stroke={RED} strokeWidth={8} />
          <path d="M1735 462 L1785 512 M1785 462 L1735 512" stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </g>
      </SvgFull>
      <Lbl x={RX} y={570} start={L(scene, 0, 0.62)} size={72} color={RED}>NEVER!</Lbl>
      <div style={{ opacity: 0 * q }} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const moves: Move[] = [{ t: L(scene, 1, 0.4), g: 1 }, { t: L(scene, 2, 0.02), set: P579 }];
  return (
    <>
      <QCard scene={scene} />
      <Piles init={P579} tx={40} ty={80} s={0.8} moves={moves} pulse={L(scene, 0, 0.3)} />
      <ChoiceRow x={1010} y={640} start={(i) => L(scene, 2, 0.45 + 0.07 * i)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hop = [0.05, 0.2, 0.35].map((t) => L(scene, 1, t));
  const pos = f < hop[1] ? 0 : f < hop[2] ? 1 : 2;
  const aw = ease(f, L(scene, 1, 0.5), 8);
  return (
    <>
      <Piles init={P579} ty={-40}>
        <g opacity={ease(f, L(scene, 0, 0.25), 8) * (1 - ease(f, L(scene, 1, 0.0), 8))}>
          <SvgChip x={CX[0]} y={205} t="−1" color={RED} />
          <SvgChip x={CX[1]} y={205} t="−1" color={RED} />
          <SvgChip x={CX[2]} y={205} t="+2" color={OK} />
        </g>
        {f >= hop[0] && f < L(scene, 1, 0.55) && <Arrow x={CX[pos]} y={460} start={hop[0]} color={PC[pos]} />}
        {f >= hop[0] && f < L(scene, 1, 0.55) && <GTx x={CX[pos]} y={400} t="grows?" size={44} color={PC[pos]} start={hop[0]} />}
      </Piles>
      <Card x={RX} y={150} w={640} start={L(scene, 1, 0.3)} color={VIO} size={46}>Goal: make one pile as big as possible</Card>
      <SvgFull>
        <g opacity={aw} transform="translate(1530 640)">
          <line x1={-150} y1={0} x2={150} y2={0} stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 22" />
          <text x={0} y={-60} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK}>0</text>
          <text x={0} y={78} textAnchor="middle" fontSize={50} fontWeight={900} fill={RED}>can't give</text>
        </g>
      </SvgFull>
    </>
  );
};

// ============================================================ try
const MiniQ: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; v?: boolean; init: Tri }> = ({ scene, v, init }) => (
  <>
    <QCard scene={scene} hl={false} v={v} x={80} y={130} w={1180} size={38} />
    <Piles init={init} tx={40} ty={370} s={0.5} counts={false} />
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {init.map((n, i) => <text key={i} x={40 + 0.5 * CX[i]} y={780} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={PC[i]}>{n}</text>)}
    </svg>
    <ChoiceRow x={720} y={520} start={() => -99} w={270} size={46} cols={2} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
export const Try1: SceneComponent = ({ scene }) => <MiniQ scene={scene} init={P579} />;
export const Try2: SceneComponent = ({ scene }) => <MiniQ scene={scene} init={[4, 7, 10]} v />;

// ============================================================ sol1-play
const PLAY: Tri[] = [[4, 6, 11], [3, 5, 13], [2, 4, 15], [1, 3, 17], [0, 2, 19]];
export const Play: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mt = [L(scene, 1, 0.05), L(scene, 2, 0.04), L(scene, 2, 0.26), L(scene, 2, 0.48), L(scene, 2, 0.7)];
  const moves: Move[] = mt.map((t) => ({ t, g: 2 }));
  const grey = ease(f, L(scene, 3, 0.05), 10);
  return (
    <>
      <Piles init={P579} moves={moves} ty={-40} showMove>
        <GTx x={CX[2]} y={100} t="grow me" size={48} color={GRN} start={L(scene, 0, 0.3)} end={L(scene, 3, 0.05)} />
        <Arrow x={CX[2]} y={150} start={L(scene, 0, 0.3)} end={L(scene, 3, 0.05)} />
        <Arrow x={CX[2]} y={150} start={L(scene, 3, 0.05)} color={GREY} />
        <GTx x={CX[0]} y={690} t="can't give" size={46} color={RED} start={L(scene, 3, 0.25)} />
      </Piles>
      <Lbl x={RX} y={120} start={L(scene, 1, 0.1)} size={40} color={MUTED}>left, middle, right</Lbl>
      <Log x={RX} y={180} rows={PLAY.map((p, i) => ({ t: `${i + 1}.   ${p.join(', ')}`, start: mt[i] + 22 }))} />
      <Chip x={RX} y={600} start={L(scene, 3, 0.1)} color={RED} size={64}>Stuck at 19?</Chip>
      <div style={{ opacity: 0 * grey }} />
    </>
  );
};

// ============================================================ sol1-unstick
const ROWS7 = [...PLAY, [2, 1, 18] as Tri, [1, 0, 20] as Tri];
export const Unstick: SceneComponent = ({ scene }) => {
  const m6 = L(scene, 1, 0.12), m7 = L(scene, 2, 0.12);
  const moves: Move[] = [{ t: m6, g: 0 }, { t: m7, g: 2 }];
  return (
    <>
      <Piles init={[0, 2, 19]} moves={moves} ty={-40} moveBase={5} showMove>
        <Arrow x={CX[0]} y={400} start={L(scene, 0, 0.2)} end={m6 + 22} />
        <GTx x={CX[0]} y={345} t="refill" size={48} color={VIO} start={L(scene, 0, 0.2)} end={m6 + 22} />
      </Piles>
      <Log x={RX} y={180} rows={ROWS7.map((p, i) => ({ t: `${i + 1}.   ${p.join(', ')}`, start: i < 5 ? -99 : (i === 5 ? m6 : m7) + 22 }))} />
      <Lbl x={RX} y={120} start={L(scene, 0, 0.3)} size={40} color={MUTED}>one step back</Lbl>
      <Chip x={RX} y={640} start={L(scene, 3, 0.1)} color={VIO} size={64}>20 reached</Chip>
      <Lbl x={1640} y={642} start={L(scene, 3, 0.55)} size={80} color={MUTED}>21?</Lbl>
    </>
  );
};

// ============================================================ sol1-gap
export const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const br = ease(f, L(scene, 2, 0.3), 10);
  const gm: Move[] = [{ t: L(scene, 3, 0.15), g: 2 }, { t: L(scene, 4, 0.02), set: P579 }, { t: L(scene, 4, 0.12), g: 0 }, { t: L(scene, 4, 0.5), set: P579 }, { t: L(scene, 4, 0.55), g: 1 }];
  return (
    <>
      <Piles init={P579} ty={-40} moves={gm}>
        <g opacity={br * (1 - ease(f, L(scene, 3, 0), 6))}>
          <path d={`M${CX[0]} 470 L${CX[0]} 435 L${CX[1]} 435 L${CX[1]} 470`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <text x={(CX[0] + CX[1]) / 2} y={390} textAnchor="middle" dominantBaseline="central" fontSize={54} fontWeight={900} fill={INK}>gap 2</text>
        </g>
      </Piles>
      <Row x={1130} y={100} start={L(scene, 0, 0.35)} tex={T`5 + 7 + 9 = 21`} size={58} />
      <Row x={1130} y={180} start={L(scene, 1, 0.45)} tex={T`\text{all in one pile: } 0,\ 0,\ 21`} size={48} color={GREY} />
      <Row x={1130} y={250} start={L(scene, 1, 0.65)} tex={T`0 - 0 = 0`} size={52} />
      <Chip x={1470} y={252} start={L(scene, 1, 0.8)} color={RED} size={44}>gap 0</Chip>
      <Row x={1130} y={340} start={L(scene, 2, 0.4)} tex={T`\text{middle} - \text{left} = 7 - 5 = 2`} size={46} />
      <Row x={1130} y={430} start={L(scene, 3, 0.3)} tex={T`(7-1)-(5-1) = 6-4 = 2`} size={46} />
      <Chip x={1130} y={505} start={L(scene, 3, 0.7)} color={OK} size={44}>gap +0</Chip>
      <Row x={1130} y={600} start={L(scene, 4, 0.3)} tex={T`\text{left grows: } 6 - 7 = -1 \;(\text{gap } {-3})`} size={42} />
      <Row x={1130} y={690} start={L(scene, 4, 0.62)} tex={T`\text{middle grows: } 9 - 4 = 5 \;(\text{gap } {+3})`} size={42} />
    </>
  );
};

// ============================================================ sol1-gap-line
export const GapLine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = [380, 570, 760];
  const X = (v: number) => 960 + 90 * v;
  const stops1 = [-7, -4, -1, 2, 5, 8];
  const stops3 = [-5, -2, 1, 4, 7];
  const lit = (stops: number[], y: number, t: number) => (
    <g opacity={ease(f, t, 10)}>{stops.map((v) => <circle key={v} cx={X(v)} cy={y} r={16} fill={AMB} fillOpacity={0.45} stroke={AMB} strokeWidth={4} />)}</g>
  );
  const t4 = L(scene, 4, 0.05);
  return (
    <>
      <SvgFull>
        <NLine y={Y[0]} vmin={-7} vmax={8} start={L(scene, 0, 0.02)} />
        <NLine y={Y[1]} vmin={-7} vmax={8} start={L(scene, 2, 0.02)} label={false} />
        <NLine y={Y[2]} vmin={-7} vmax={8} start={L(scene, 3, 0.02)} label={false} />
        {lit(stops1, Y[0], L(scene, 1, 0.1))}
        {lit(stops1, Y[1], L(scene, 2, 0.5))}
        {lit(stops3, Y[2], L(scene, 3, 0.85))}
        <Hopper y={Y[0]} stops={[2, -1]} times={[L(scene, 0, 0.1), L(scene, 0, 0.7)]} />
        <Hopper y={Y[1]} stops={[2]} times={[L(scene, 2, 0.35)]} />
        <Hopper y={Y[2]} stops={[4, 1, -2]} times={[L(scene, 3, 0.1), L(scene, 3, 0.4), L(scene, 3, 0.7)]} />
      </SvgFull>
      <div style={{ opacity: 1 - ease(f, t4, 8) }}>
        <Lbl x={330} y={125} start={L(scene, 0, 0.02)} size={56}>gap = middle − left</Lbl>
      </div>
      <Lbl x={330} y={125} start={t4} size={56} color={RED}>no two piles equal → 21 ✗</Lbl>
      <Lbl x={330} y={470} start={L(scene, 2, 0.15)} size={46}>right − middle = 9 − 7 = 2</Lbl>
      <Lbl x={330} y={660} start={L(scene, 3, 0.05)} size={46}>right − left = 9 − 5 = 4</Lbl>
      <Badge x={1560} y={225} value="D · 20" start={endOf(scene, 4)} size={76} />
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

// ============================================================ sol2-rows
export const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = [0.12, 0.45, 0.78].map((t) => L(scene, 1, t)) as Tri;
  return (
    <>
      <Piles init={P579} ty={-40} rowsAt={r}>
        {[2, 1, 0].map((v, i) => (
          <g key={i} opacity={ease(f, L(scene, 2, 0.15 + 0.15 * i), 8)}>
            <circle cx={CX[i]} cy={440} r={42} fill="#fff" stroke={INK} strokeWidth={6} />
            <text x={CX[i]} y={443} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={INK}>{v}</text>
          </g>
        ))}
      </Piles>
      <Row x={RX} y={150} start={L(scene, 0, 0.35)} tex={T`\div\, 3 \to \text{remainder?}`} size={64} />
      <Row x={RX} y={280} start={r[0]} tex={T`5 = 3 + 2`} size={64} />
      <Row x={RX} y={380} start={r[1]} tex={T`7 = 3\cdot 2 + 1`} size={64} />
      <Row x={RX} y={480} start={r[2]} tex={T`9 = 3\cdot 3 + 0`} size={64} />
      <Chip x={RX} y={620} start={L(scene, 2, 0.6)} color={VIO} solid size={60}>2, 1, 0: all different</Chip>
    </>
  );
};

// ============================================================ sol2-clock
export const ClockScene: SceneComponent = ({ scene }) => {
  const ev = (a: number, d: number, dur = 18) => ({ a, b: a + dur, d });
  const s1 = L(scene, 1, 0.3), s2 = L(scene, 2, 0.55);
  const m1 = L(scene, 3, 0.25), m2 = L(scene, 3, 0.62);
  const toks: Tok[] = [
    { color: PC[0], idx: 0, n: 1, evs: [ev(s1, 1), ev(s1 + 50, -1), ev(m1 + 20, 1), ev(m2 + 20, 1)] },
    { color: PC[1], idx: 1, n: 1, evs: [ev(m1 + 20, 1), ev(m2 + 20, 1)] },
    { color: PC[2], idx: 2, n: 1, evs: [ev(s2, 1), ev(s2 + 50, -1), ev(m1 + 20, 1), ev(m2 + 20, 1)] },
  ];
  const moves: Move[] = [{ t: m1, g: 2 }, { t: m2, g: 2 }];
  return (
    <>
      <Piles init={P579} moves={moves} ty={-40} showMove />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <Clock cx={1500} cy={475} start={L(scene, 0, 0.1)} arrows={L(scene, 0, 0.5)} toks={toks.map((t) => ({ ...t }))} />
      </svg>
      <Lbl x={1290} y={110} start={L(scene, 0, 0.3)} size={44} color={MUTED}>remainders: 2 → 1 → 0 → 2</Lbl>
      <Lbl x={RX} y={730} start={s1 + 4} end={s1 + 50} size={50} color={VIO}>left: 5 → 4  (2 → 1)</Lbl>
      <Row x={RX + 60} y={665} start={L(scene, 2, 0.1)} end={s2 + 58} tex={T`+2 = -1 + 3`} size={64} />
      <Lbl x={RX} y={755} start={s2 + 4} end={s2 + 56} size={50} color={GRN}>right: 9 → 11  (0 → 2)</Lbl>
      <Lbl x={RX} y={730} start={L(scene, 3, 0.1)} size={46} color={INK}>all three step together</Lbl>
    </>
  );
};

// ============================================================ sol2-finish
const LOG8: Tri[] = [[5, 7, 9], ...ROWS7];
export const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0);
  const co = 1 - ease(f, t2, 10);
  const stack: Tok[] = [0, 1, 2].map((j) => ({ color: PC[j], idx: 2, n: j })); // all on the 0 spot
  const diff: Tok[] = [{ color: PC[0], idx: 1, n: 1 }, { color: PC[1], idx: 2, n: 1 }, { color: PC[2], idx: 0, n: 1 }];
  const sw = L(scene, 1, 0.0);
  return (
    <>
      <Piles init={[0, 0, 21]} moves={[{ t: sw, set: [1, 0, 20] }]} ty={-40}>
      </Piles>
      <div style={{ opacity: co }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <Clock cx={1500} cy={400} start={L(scene, 0, 0.0)} arrows={L(scene, 0, 0.0)} toks={f < sw ? stack : diff} />
          <g opacity={ease(f, L(scene, 0, 0.6), 8) * (1 - ease(f, sw, 6))}>
            <path d="M1470 370 L1530 430 M1530 370 L1470 430" stroke={RED} strokeWidth={14} strokeLinecap="round" />
          </g>
        </svg>
        <Row x={RX} y={640} start={L(scene, 0, 0.25)} end={sw} tex={T`21, 0, 0 \to 0, 0, 0`} size={56} />
        <Row x={RX} y={640} start={sw + 6} tex={T`20, 1, 0 \to 2, 1, 0`} size={56} />
        <Chip x={RX} y={725} start={L(scene, 1, 0.55)} color={OK} size={48}>allowed</Chip>
      </div>
      <Log x={RX} y={110} dy={52} size={46} rows={LOG8.map((p, i) => ({ t: p.join(', '), start: t2 + 6 + 10 * i }))} />
      <Lbl x={1560} y={110} start={t2 + 6} size={40} color={MUTED}>7 moves</Lbl>
      <Badge x={1700} y={340} value="D · 20" start={endOf(scene, 2)} size={76} />
      <Chime start={endOf(scene, 2)} />
      <Card x={RX} y={640} w={660} start={L(scene, 3, 0.25)} color={VIO} size={44}>Need to rule out an ending? Check remainders.</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => L(scene, i, 0);
  const e = (i: number) => (i >= 3 ? 1e9 : L(scene, i + 1, 0) - 2);
  const moves: Move[] = [{ t: s(1), set: [0, 2, 19] }, { t: s(2), set: [2, 1, 18] }, { t: s(3), set: [0, 17, 4] }];
  const rr = ease(f, L(scene, 1, 0.55), 10) * (1 - ease(f, s(2), 6));
  return (
    <>
      <Piles init={[0, 0, 21]} moves={moves} ty={-40}>
        <GTx x={CX[0]} y={690} t="equal ✗" size={44} color={RED} start={L(scene, 0, 0.55)} end={s(1)} />
        <GTx x={CX[1]} y={690} t="equal ✗" size={44} color={RED} start={L(scene, 0, 0.55)} end={s(1)} />
        <g opacity={rr}>
          <path d={`M${CX[2] - 60} 330 C 700 80, 340 80, ${CX[0]} 600`} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 12" />
          <polygon points={`${CX[0] - 22},590 ${CX[0] + 22},590 ${CX[0]},636`} fill={RED} />
        </g>
      </Piles>
      <Chip x={RX} y={150} start={s(0)} end={e(0)} color={RED} size={64}>E · 21</Chip>
      <Row x={RX} y={290} start={L(scene, 0, 0.3)} end={e(0)} tex={T`5 + 7 + 9 = 21`} size={72} />
      <Chip x={RX} y={150} start={s(1)} end={e(1)} color={RED} size={64}>C · 19</Chip>
      <Row x={RX} y={290} start={L(scene, 1, 0.3)} end={e(1)} tex={T`9 + 5\cdot 2 = 19`} size={72} />
      <Lbl x={RX} y={420} start={L(scene, 1, 0.6)} end={e(1)} size={46} color={RED}>refill the left pile</Lbl>
      <Chip x={RX} y={150} start={s(2)} end={e(2)} color={RED} size={64}>B · 18</Chip>
      <Row x={RX} y={290} start={L(scene, 2, 0.3)} end={e(2)} tex={T`19 - 1 = 18`} size={72} />
      <Lbl x={RX} y={420} start={L(scene, 2, 0.6)} end={e(2)} size={46} color={RED}>one more move → 20</Lbl>
      <Chip x={RX} y={150} start={s(3)} color={RED} size={64}>A · 17</Chip>
      <Row x={RX} y={290} start={L(scene, 3, 0.3)} tex={T`7 + 5\cdot 2 = 17`} size={72} />
      <Lbl x={RX} y={420} start={L(scene, 3, 0.55)} size={44} color={RED}>middle grew 5 times</Lbl>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} v />
    <Piles init={[4, 7, 10]} tx={40} ty={80} s={0.8} pulse={L(scene, 0, 0.3)} />
    <Row x={1010} y={500} start={L(scene, 0, 0.6)} tex={T`4 + 7 + 10 = 21 \text{ stones}`} size={58} />
    <Chip x={1010} y={620} start={L(scene, 1, 0.1)} color={VIO} size={56}>−1  −1  +2</Chip>
  </>
);

// ============================================================ variant-sol
const VM: Tri[] = [[3, 6, 12], [2, 5, 14], [1, 4, 16], [0, 3, 18], [2, 2, 17], [1, 1, 19], [0, 0, 21]];
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mt = [0.03, 0.28, 0.53, 0.78].map((t) => L(scene, 2, t));
  const m5 = L(scene, 3, 0.12), m6 = L(scene, 4, 0.1), m7 = L(scene, 4, 0.5);
  const moves: Move[] = [...mt.map((t) => ({ t, g: 2 })), { t: m5, g: 0 }, { t: m6, g: 2 }, { t: m7, g: 2 }];
  const times = [...mt, m5, m6, m7];
  const t2 = L(scene, 2, 0);
  const co = 1 - ease(f, t2, 10);
  const toks: Tok[] = [0, 1, 2].map((j) => ({ color: PC[j], idx: 1, n: j }));
  return (
    <>
      <Piles init={[4, 7, 10]} moves={moves} ty={-40} showMove>
        <GTx x={(CX[0] + CX[1]) / 2} y={250} t="gap 3" size={48} color={INK} start={L(scene, 0, 0.2)} end={t2} />
      </Piles>
      <div style={{ opacity: co }}>
        <Row x={RX} y={110} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} tex={T`7 - 4 = 3`} size={64} />
        <SvgFull>
          <g opacity={1 - ease(f, L(scene, 1, 0), 8)}>
            <NLine y={360} vmin={-3} vmax={3} x0={1500} start={L(scene, 0, 0.4)} />
            <Hopper y={360} stops={[3, 0]} times={[L(scene, 0, 0.5), L(scene, 0, 0.8)]} x0={1500} />
          </g>
          <Clock cx={1530} cy={370} R={150} start={L(scene, 1, 0.1)} toks={toks} />
        </SvgFull>
        <Row x={1290} y={590} start={L(scene, 1, 0.45)} tex={T`4 = 3 + 1`} size={54} />
        <Row x={1290} y={655} start={L(scene, 1, 0.62)} tex={T`7 = 3\cdot 2 + 1`} size={54} />
        <Row x={1290} y={720} start={L(scene, 1, 0.8)} tex={T`10 = 3\cdot 3 + 1`} size={54} />
      </div>
      <Log x={RX} y={110} dy={54} size={46} rows={[{ t: '4, 7, 10', start: t2 + 6 }, ...VM.map((p, i) => ({ t: p.join(', '), start: times[i] + 22 }))]} />
      <Chip x={1520} y={110 + 54 * 5 - 2} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} color={VIO} size={44}>2 = 2</Chip>
      <Badge x={1700} y={700} value="21" start={endOf(scene, 5)} size={96} />
      <Chime start={endOf(scene, 5)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.3), b = L(scene, 1, 0.3), c = L(scene, 1, 0.68);
  const ev = (t: number) => ({ a: t + 20, b: t + 38, d: 1 });
  const toks: Tok[] = [0, 1, 2].map((j) => ({ color: PC[j], idx: j, n: 1, evs: [ev(b), ev(c)] }));
  const moves: Move[] = [{ t: a, g: 2 }, { t: L(scene, 0, 0.8), set: P579 }, { t: b, g: 2 }, { t: c, g: 2 }];
  return (
    <>
      <Piles init={P579} moves={moves} tx={40} ty={80} s={0.8} />
      <Lbl x={1000} y={120} start={L(scene, 0, 0.1)} size={74} color={VIO}>What never changes?</Lbl>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <Clock cx={1500} cy={560} start={L(scene, 1, 0.0)} toks={toks} />
      </svg>
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
void [VIO, PileG];
