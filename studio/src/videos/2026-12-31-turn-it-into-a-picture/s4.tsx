import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { A, B, CC, D, diamond, FAR, GRID13, HALF, half, M, MEET8, OCT, OCT1, onQ, plot, SOL, ugly, UGLY, zig, ZB, ZIG } from './graphs';
import { AMB, Axes, BLU, BLU_T, Dot, Draw, GRN, GRN_T, map, mix, Ov, type P, Pill, poly, pulse, PUR, range, span, T, Win } from './kit';
import { Chime, Row, Say, Snap, wf } from './parts';

const DKG = '#0a9f6a';
const RED = C.red;
const RED_T = '#fde8e8';

const Head: React.FC<{ n?: string; t: string; start: number; tt: number; out?: number }> = ({ n, t, start, tt, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 60, top: 126, height: 82, boxSizing: 'border-box', padding: '4px 34px', borderRadius: 22, background: RED_T, border: `4px solid ${RED}`, color: RED, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      {n}<span style={{ color: C.ink, opacity: ease(f, tt, 8) }}> {t}</span>
    </div>
  );
};

// ================================================================= TRAPS
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const o1 = 1 - ease(f, L(3) - 8, 8);
  // trap 1: full view, a zoom into the first quarter, full view again
  const z = ease(f, L(2) - 14, 26) * (1 - ease(f, w(2, 'each side'), 26));
  const [ox, oy, u] = [430 - 290 * z, 530 + 270 * z, 41 + 49 * z];
  const m = map(ox, oy, u);
  const tT = w(1, 'touch');
  const tw = w(2, 'twice');
  const RX = 960;
  // trap 2: the page ends at x = 4, then grows
  const o2 = span(f, L(3), L(4) - 8);
  const tMiss = w(3, 'you miss');
  const wide = ease(f, tMiss, 26);
  const m2 = map(560, 640, 100);
  const edge = 960 + 310 * wide;
  // trap 3
  const o3 = span(f, L(4), L(6) - 8);
  const m3 = map(470, 540, 118);
  const dia = diamond(2);
  const tArea = w(4, 'the area', 1);
  const row0 = w(5, 'thirteen');
  // when not to
  const o4 = ease(f, L(6), 8);
  const m4 = map(300, 600, 150);
  const tEx = w(6, 'exact');
  return (
    <>
      <Head n="Trap 1:" t="trusting your eyes near a touch" start={0} tt={w(0, 'trusting')} out={L(3) - 8} />
      <Head n="Trap 2:" t="stopping too early" start={L(3)} tt={w(3, 'stopping')} out={L(4) - 8} />
      <Head n="Trap 3:" t="mixing up area and dots" start={L(4)} tt={w(4, 'mixing')} out={L(6) - 8} />
      <Head n="When NOT to draw:" t="exact values" start={L(6)} tt={tEx} />
      <Ov>
        <Win id="t1" x={60} y={222} w={860} h={622} o={o1}>
          <Axes ox={ox} oy={oy} u={u} x={[-7.6, 7.8]} y={[-7.4, 7.4]} lab={0} names={false} o={ease(f, w(0, 'near'), 14)} />
          <Draw pts={range(181).map((i): P => m([5 * Math.cos((i * Math.PI) / 90), 5 * Math.sin((i * Math.PI) / 90)]))} p={ease(f, w(0, 'circle'), 40)} c={BLU} w={5} />
          <Draw pts={[...diamond(7), diamond(7)[0]].map(m)} p={ease(f, w(1, 'the diamond'), 46)} c={C.ink} w={4} />
          {([[5, 0, 24, 30, 'equals', 0], [0, 5, 24, -24, 'equals', 0], [7, 0, 26, 30, 'equals', 1], [0, 7, 34, 0, 'equals', 1]] as [number, number, number, number, string, number][]).map(([x, y, dx, dy, p, i]) => <T key={`${x},${y}`} x={m([x, y])[0] + dx} y={m([x, y])[1] + dy} s={34} c={y ? AMB : PUR} o={ease(f, w(i, p, 1), 8)}>{x + y}</T>)}
          {MEET8.map((p, i) => {
            const [x, y] = p;
            const first = x > 0 && y > 0;
            return <Dot key={i} at={m(p)} r={13} p={pop(f, first ? (x < y ? w(2, 'three four') : w(2, 'four three')) : tw + 4 * i)} />;
          })}
        </Win>
        <g opacity={o1}>
          {[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b], i) => <T key={i} x={430 + a * 262} y={530 - b * 210} s={46} c={RED} o={span(f, tT + 3 * i, L(2) - 14)}>touch?</T>)}
          <T x={m([3, 4])[0] + 84} y={m([3, 4])[1] - 34} s={46} o={span(f, w(2, 'three four'), w(2, 'each side'))}>(3, 4)</T>
          <T x={m([4, 3])[0] + 84} y={m([4, 3])[1] - 34} s={46} o={span(f, w(2, 'four three'), w(2, 'each side'))}>(4, 3)</T>
        </g>

        <Win id="t2" x={130} y={226} w={edge - 130} h={616} card o={o2}>
          <Axes ox={560} oy={640} u={100} skip={[-1, 4]} skipY={[]} x={[-4.2, 6.7]} y={[-1.95, 4.1]} />
          <T x={936} y={677} s={34} c={PUR} w={800}>4</T>
          <Draw pts={ZIG.map(m2)} p={1} c={BLU} w={6} />
          <Draw pts={HALF.map(m2)} p={1} c={C.ink} w={5} />
          {SOL.map((p, i) => <Dot key={i} at={m2(p)} r={16} p={pop(f, i < 2 ? w(3, 'sketch') + 6 * i : w(3, 'six'))} />)}
        </Win>
        <path d="M 960 226 V 842" stroke={RED} strokeWidth={8} strokeDasharray="20 14" opacity={o2 * ease(f, w(3, 'ends'), 8)} />

        <g opacity={o3}>
          <path d={poly(dia.map(m3))} fill={BLU_T} opacity={ease(f, w(4, 'at most'), 14)} />
          <Axes ox={470} oy={540} u={118} x={[-3, 3.1]} y={[-2.5, 2.6]} size={32} o={ease(f, L(4), 12)} skip={[-3, -2, 2]} />
          {([[-2, 0, -32, 28, '−2'], [2, 0, 28, 28, '2'], [0, 2, -28, -18, '2'], [0, -2, -38, 14, '−2']] as [number, number, number, number, string][]).map(([x, y, dx, dy, t]) => <T key={`${x},${y}`} x={m3([x, y])[0] + dx} y={m3([x, y])[1] + dy} s={32} c={y ? AMB : PUR} o={ease(f, L(4), 12)}>{t}</T>)}
          <Draw pts={[...dia, dia[0]].map(m3)} p={ease(f, w(4, 'absolute x'), 40)} c={BLU} w={6} />
          {GRID13.map((r, i) => r.map((p) => {
            const edgeDot = Math.abs(p[0]) + Math.abs(p[1]) === 2;
            return <Dot key={p.join()} at={m3(p)} r={16 + (edgeDot ? 8 * pulse(f, w(5, 'counting'), 34) : 0)} p={pop(f, row0 + 9 * i)} />;
          }))}
        </g>

        <g opacity={o4}>
          <Axes ox={300} oy={600} u={150} x={[-0.8, 3.95]} y={[-1.4, 2.2]} lab={0} o={1} size={40} />
          <Draw pts={plot(ugly, -0.5, 3.85, [], 80).map(m4)} p={ease(f, w(6, 'draw'), 34)} c={BLU} w={15} o={0.8} />
          {UGLY.map((x, i) => <g key={i}><Dot at={m4([x, 0])} c={RED} r={15} p={pop(f, tEx + 6 * i)} /><T x={m4([x, 0])[0] + (i ? -46 : 42)} y={m4([x, 0])[1] - 52} s={64} c={RED} o={ease(f, tEx + 6 * i, 8)}>?</T></g>)}
        </g>
      </Ov>

      <div style={{ opacity: o1 }}>
        <Row x={RX} y={250} size={66} ps={[{ t: 'x^2', at: w(0, 'x squared'), }, { t: '{}+y^2', at: w(0, 'plus y') }, { t: '{}=25', at: w(0, 'equals') }]} />
        <Row x={RX} y={350} size={66} ps={[{ t: '|x|', at: w(1, 'absolute x') }, { t: '{}+|y|', at: w(1, 'plus') }, { t: '{}=7', at: w(1, 'equals') }]} />
        <Row x={RX} y={470} size={58} ps={[{ t: '(3,4):\\ ', at: w(2, 'three four') }, { t: '9+16=25', at: w(2, 'is on') }, { t: ',\\ \\ 3+4=7', at: w(2, 'both') }]} />
        <Row x={RX} y={550} size={58} ps={[{ t: '(4,3):\\ ', at: w(2, 'four three') }, { t: '16+9=25', at: w(2, 'four three') + 12 }, { t: ',\\ \\ 4+3=7', at: w(2, 'four three') + 20 }]} />
        <Say x={RX} y={640} w={860} start={w(2, 'crosses')} size={42} color={C.muted}>A line meets a circle at most twice.</Say>
        <Say x={RX} y={705} w={420} start={w(2, 'eight points')} size={88} weight={900} color={DKG}>8 points</Say>
        <Row x={RX + 460} y={722} size={76} ps={[{ t: '4', at: w(2, 'not four'), c: RED, strike: w(2, 'not four', 1) }]} />
      </div>
      <div style={{ opacity: o2 }}>
        <EqLine y={250} start={w(3, 'if your')} />
        <Say x={1310} y={400} w={560} start={w(3, 'ends')} out={tMiss} size={56} weight={900} color={RED}>ends at x = 4</Say>
        <Say x={1310} y={480} w={560} start={w(3, 'x equals')} out={tMiss} size={96} weight={900} color={RED}>2?</Say>
        <Say x={1310} y={400} w={560} start={tMiss} size={56} weight={900}>keep going!</Say>
        <Say x={1310} y={480} w={560} start={w(3, 'six')} size={64} weight={900} color={DKG}>x = 6 too</Say>
      </div>
      <div style={{ opacity: o3 }}>
        <Row x={RX} y={250} size={66} ps={[{ t: '|x|', at: w(4, 'absolute x') }, { t: '{}+|y|', at: w(4, 'plus') }, { t: '{}\\le 2', at: w(4, 'at most') }]} />
        <Row x={RX} y={350} size={64} ps={[{ t: '\\text{area}={}', at: tArea }, { t: '\\dfrac12\\cdot4\\cdot4', at: tArea + 6 }, { t: '{}=8', at: w(4, 'is eight', 1), c: BLU }]} />
        <Row x={RX} y={510} size={60} ps={range(5).map((i) => ({ t: `${i ? '{}+' : ''}${GRID13[i].length}`, at: row0 + 9 * i }))} />
        <Say x={RX + 462} y={506} w={460} start={w(5, 'points')} size={62} weight={900} color={DKG}>= 13 points</Say>
        <Say x={RX} y={600} w={860} start={w(5, 'counting')} size={48} color={C.muted}>edge points count too</Say>
        <Pill x={RX} y={710} t="Area, or how many points?" size={56} color={RED} solid={false} o={ease(f, w(5, 'read'), 10)} />
      </div>
      <div style={{ opacity: o4 }}>
        <Say x={RX} y={250} w={860} start={w(6, 'exact')} size={60} weight={900} color={RED}>You can&apos;t read exact values.</Say>
        <Say x={RX} y={440} w={860} start={w(7, 'the sum')} size={56} weight={900}>Sum of a quadratic&apos;s solutions:</Say>
        <Pill x={RX} y={540} t="Core Formula: Vieta's formulas" size={50} color={PUR} o={ease(f, w(7, "vieta's"), 8)} />
        <Say x={RX} y={650} w={860} start={w(7, 'faster')} size={60} weight={900} color={DKG}>faster than any graph</Say>
      </div>
      <Snap at={tMiss + 24} />
      <Chime at={w(2, 'eight points')} />
    </>
  );
};
const EqLine: React.FC<{ y: number; start: number }> = ({ y, start }) => <Say x={1310} y={y} w={560} start={start} size={56} weight={900} color={BLU}>Example 2</Say>;

// ================================================================= TIPS
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const s = map(480, 540, 56);
  const [tQ, tM] = [w(0, 'draw one'), w(0, 'mirror')];
  const [fx, fy] = [ease(f, tM - 6, 18), ease(f, tM + 14, 18)];
  const flip = (k: number) => 1 - 2 * k;
  const q = (sx: number, sy: number) => poly(OCT1.map(([x, y]) => s([x * sx, y * sy])));
  // tip 2: a side-4 square (3-4-5 tilt) turns and slides until a corner is at (0, 0) and two sides lie on the axes
  const g = map(1150, 740, 78);
  const [tPut, tS] = [w(1, 'put'), w(1, 'sides')];
  const [mv, tn] = [ease(f, tPut, 28), ease(f, w(1, 'corner'), 40)];
  const an = Math.atan2(3, 4) * (1 - tn);
  const c0: P = [3.7 * (1 - mv), 0.7 * (1 - mv)];
  const sq = ([[0, 0], [4, 0], [4, 4], [0, 4]] as P[]).map(([x, y]) => g([c0[0] + x * Math.cos(an) - y * Math.sin(an), c0[1] + x * Math.sin(an) + y * Math.cos(an)]));
  const done = ease(f, tS, 10);
  return (
    <>
      <Say x={480} y={126} w={840} align="center" start={0} size={52} weight={900} color={BLU}>{f < tQ ? '2 quick tips' : '1. One quarter, then mirror'}</Say>
      <Say x={1420} y={126} w={840} align="center" start={L(1)} size={52} weight={900} color={BLU}>2. You place the grid</Say>
      <Row x={60} w={840} y={200} size={48} ps={([['|x|', 1], ['{}\\le4,\\ \\ ', 0], ['|y|', 1], ['{}\\le4,\\ \\ ', 0], ['|x|', 1], ['{}+{}', 0], ['|y|', 1], ['{}\\le6', 0]] as [string, number][]).map(([t, h]) => ({ t, at: w(0, 'every x'), hi: h ? w(0, 'alone') : undefined }))} />
      <Ov>
        <Axes ox={480} oy={540} u={56} x={[-5.6, 5.6]} y={[-4.6, 4.6]} lab={0} o={ease(f, 4, 14)} />
        <path d={q(1, 1)} fill={BLU_T} stroke={BLU} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, tQ, 14)} />
        {fx > 0 && <path d={q(flip(fx), 1)} fill={BLU_T} stroke={BLU} strokeWidth={6} strokeLinejoin="round" />}
        {fy > 0 && [1, -1].map((e) => <path key={e} d={q(e, flip(fy))} fill={BLU_T} stroke={BLU} strokeWidth={6} strokeLinejoin="round" />)}
        <Axes ox={1150} oy={740} u={78} x={[-0.8, 8.7]} y={[-0.8, 6.6]} lab={0} o={ease(f, w(1, 'the grid'), 14)} />
        <path d={poly(sq)} fill={BLU_T} fillOpacity={0.75} stroke={mix(done, BLU, GRN)} strokeWidth={7} strokeLinejoin="round" opacity={ease(f, L(1), 12)} />
        <Dot at={sq[0]} r={16} c={mix(mv, BLU, GRN)} p={pop(f, w(1, 'corner'))} />
        <T x={1210} y={790} s={44} o={ease(f, w(1, 'zero zero'), 8)}>(0, 0)</T>
      </Ov>
      <Snap at={tM + 30} />
      <Snap at={w(1, 'corner') + 38} />
    </>
  );
};

// ================================================================= SUMMARY
const SIG = ['absolute values', 'how many solutions?', 'two things that change'];
const STP = ['Translate', 'Draw the key points', 'Read off the answer', 'Check close calls'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const tS = [w(0, 'absolute'), w(0, 'how many'), w(0, 'two things')];
  const tT = [w(1, 'translate'), w(1, 'draw'), w(1, 'read'), w(1, 'check')];
  const th = [w(2, 'trimmed'), w(2, 'counted'), w(2, 'found')];
  const a = map(210, 650, 19);
  const z = map(770, 700, 34);
  const q = map(1400, 602, 11.5);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 124, width: 1800, height: 716, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '8px 50px' }}>
        <div style={{ fontSize: 76, fontWeight: 900, color: BLU, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Turn it into a picture</div>
        <div style={{ display: 'flex', gap: 30, marginTop: 6 }}>
          <div style={{ width: 860, ...fadeUp(f, w(0, 'signals'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: PUR, letterSpacing: 3 }}>SIGNALS</div>
            {SIG.map((x, i) => <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap', opacity: ease(f, tS[i], 10) }}><span style={{ color: PUR }}>● </span>{x}</div>)}
          </div>
          <div style={{ flex: 1, ...fadeUp(f, w(1, 'steps'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: BLU, letterSpacing: 3 }}>STEPS</div>
            {STP.map((x, i) => <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap', opacity: ease(f, tT[i], 10) }}><span style={{ color: BLU }}>{i + 1}. </span>{x}</div>)}
          </div>
        </div>
      </div>
      <Ov>
        <g opacity={ease(f, th[0], 8)}>
          <path d={poly(OCT.map(a))} fill={GRN_T} stroke={GRN} strokeWidth={5} strokeLinejoin="round" />
        </g>
        <g opacity={ease(f, th[1], 8)}>
          <Draw pts={plot(zig, -3, 6.8, ZB).map(z)} p={ease(f, th[1], 26)} c={BLU} w={5} />
          <Draw pts={plot(half, -0.8, 6.8).map(z)} p={ease(f, th[1] + 4, 26)} c={C.ink} w={4} />
          {SOL.map((p, i) => <Dot key={i} at={z(p)} r={10} p={pop(f, w(2, 'crossings') + 5 * i)} />)}
        </g>
        <g opacity={ease(f, th[2], 8)}>
          <path d={poly([A, B, CC, D].map(q))} fill={BLU_T} stroke={C.ink} strokeWidth={4} />
          <Draw pts={range(91).map((i) => q(onQ(90 - 4 * i)))} p={ease(f, w(2, 'a hidden'), 26)} c={BLU} w={5} />
          <Draw pts={[q(D), q(FAR)]} p={ease(f, w(2, 'circle'), 16)} c={GRN} w={5} />
          <Dot at={q(M)} c={C.ink} r={7} o={ease(f, w(2, 'circle'), 8)} />
        </g>
        <T x={210} y={650} s={60} c={DKG} halo={GRN_T} o={ease(f, w(2, 'a square'), 8)}>56</T>
        <T x={1080} y={640} s={76} c={DKG} halo="#fff" o={ease(f, w(2, 'crossings') + 10, 8)}>3</T>
      </Ov>
      <Row x={1520} y={600} size={60} ps={[{ t: '8+4\\sqrt2', at: w(2, 'circle'), c: DKG }]} />
      <Say x={960} y={748} w={1700} align="center" start={w(3, 'what')} size={64} weight={900} color={BLU}>What does it look like?</Say>
      <SignOff start={w(3, 'see')} text="Keep sketching!" />
    </>
  );
};
