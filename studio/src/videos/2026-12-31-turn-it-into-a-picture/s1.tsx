import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { para, PL, plot, slant, zig, ZB, ZIG } from './graphs';
import { AMB, Arrow, Axes, BLU, BLU_T, Dot, Draw, GRN, Lens, line, map, mix, Ov, type P, Pill, poly, pulse, PUR, range, span, T } from './kit';
import { Chime, col, EqZ, Hi, Mk, Row, Say, wf } from './parts';

const PARA = plot(para, -0.2, 4.6, [], 60);
const SLANT = plot(slant, -0.2, 4.6);
const ABS: P[] = plot(Math.abs, -2, 2, [0]);

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hook = 1 - ease(f, L(2) + 22, 9);
  const up = ease(f, wf(scene, 1, "don't"), 22);
  const tD = wf(scene, 1, 'draw', 0, -8);
  const tVan = wf(scene, 2, 'vantee', 0, -10);
  const tTitle = wf(scene, 3, 'turn', 0, -4);
  const bar = (i: number, w: string) => mix(ease(f, wf(scene, 0, w), 6), C.ink, BLU);
  const bars = [bar(0, 'one'), bar(1, 'inside'), bar(2, 'another')];
  const m = map(560, 640, 100);
  const tC = wf(scene, 3, 'count');
  const tM = wf(scene, 3, 'measure');
  const a = map(330, 740, 85);
  const b = map(1250, 740, 85);
  return (
    <>
      {hook > 0 && (
        <div style={{ opacity: hook }}>
          <Ov>
            <Axes ox={560} oy={640} u={100} skip={[-1]} skipY={[]} x={[-4.2, 7.3]} y={[-2, 4.2]} o={ease(f, L(1) + 8, 14)} />
            <Draw pts={ZIG.map(m)} p={ease(f, tD, 26)} c={BLU} w={7} />
            {/* the line y = x/2 stays out: with it, the answer to Example 2 can be counted here */}
          </Ov>
          <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 420px', transform: `translate(${640 * up}px, ${-225 * up}px) scale(${1 - 0.62 * up})` }}>
            <EqZ x={160} y={300} w={1600} size={170} bars={bars} />
          </div>
          <div style={{ position: 'absolute', left: 0, width: 1920, top: 620, textAlign: 'center', fontSize: 100, fontWeight: 900, color: mix(ease(f, wf(scene, 0, 'how'), 8), C.ink, BLU), opacity: 1 - ease(f, L(1), 10) }}>How many solutions?</div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, tVan, 8) * (1 - ease(f, tTitle - 12, 10)), transform: `scale(${pop(f, tVan)})` }}>
        <BrandMark size={150} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 128, textAlign: 'center', fontSize: 132, fontWeight: 900, color: BLU, opacity: ease(f, tTitle, 12) }}>Turn it into a picture</div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center', fontSize: 64, fontWeight: 800 }}>
        <span style={{ opacity: ease(f, tC, 8) }}>count it</span> <span style={{ opacity: ease(f, tM - 10, 8) }}>or measure it</span>
      </div>
      <Ov>
        <Axes ox={330} oy={740} u={85} x={[-0.3, 4.9]} y={[-0.3, 3.8]} lab={0} o={ease(f, tTitle + 10, 12)} names={false} />
        <Draw pts={PARA.map(a)} p={ease(f, tTitle + 18, 34)} c={BLU} w={7} />
        <Draw pts={SLANT.map(a)} p={ease(f, tTitle + 26, 34)} c={C.ink} w={6} />
        {PL.map((p, i) => <Dot key={i} at={a(p)} p={pop(f, tC + 7 * i)} r={17 + 6 * pulse(f, wf(scene, 3, 'algebra') + 8 * i, 26)} />)}
        <Axes ox={1250} oy={740} u={85} x={[-0.3, 4.9]} y={[-0.3, 3.8]} lab={0} o={ease(f, tTitle + 16, 12)} names={false} />
        <path d={poly([[1, 1], [4, 1], [4, 3]].map((p) => b(p as P)))} fill={BLU_T} opacity={ease(f, tM, 12)} />
        <Draw pts={[[1, 1], [4, 1], [4, 3], [1, 1]].map((p) => b(p as P))} p={ease(f, tTitle + 34, 36)} c={BLU} w={7} />
        <Arrow a={b([1, 0.55])} b={b([4, 0.55])} both c={GRN} w={7} o={ease(f, tM, 8)} />
      </Ov>
    </>
  );
};

// ---------------------------------------------------------------- signals
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const ys = [130, 336, 542];
  const hs = [190, 190, 298];
  const v = map(1700, 292, 62);
  const g = map(1450, 510, 40);
  const q = map(1470, 800, 46);
  const [tA, tU] = [wf(scene, 3, 'across'), wf(scene, 3, 'up')];
  const dot: P = [3.4 * ease(f, tA - 6, 26), 2.6 * ease(f, tU - 4, 26)];
  const o3 = ease(f, wf(scene, 3, 'let'), 10);
  const tMeet = wf(scene, 1, 'meet');
  const [tR, tPt] = [wf(scene, 2, 'two random'), wf(scene, 2, 'a point')];
  const o2 = 1 - ease(f, L(3) - 8, 8);
  const mv = (f - tPt) / 26;
  const body: [React.ReactNode, React.ReactNode][] = [
    [<>…<Hi on={wf(scene, 0, 'absolute')}><Tex tex={col('|x| + |y|')} size={58} /></Hi> is at most…</>, <><span style={{ opacity: ease(f, wf(scene, 0, 'distance'), 8) }}>a distance</span><span style={{ opacity: ease(f, wf(scene, 0, 'corner'), 8) }}>, or a sharp corner</span></>],
    [<>…<Hi on={wf(scene, 1, 'how many')}>How many solutions</Hi> does it have?…</>, <><span style={{ opacity: ease(f, wf(scene, 1, 'draw'), 8) }}>draw both sides</span><span style={{ opacity: ease(f, wf(scene, 1, 'count'), 8) }}>, count where they meet</span></>],
    [<>…<Hi on={wf(scene, 2, 'two random')}>two random numbers</Hi>… <span style={{ opacity: ease(f, wf(scene, 2, 'a point'), 8) }}>point <i>P</i> <Hi on={wf(scene, 2, 'moves')}>moves</Hi> so that…</span></>, null],
  ];
  return (
    <>
      {body.map(([b, t], i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: ys[i], width: 1760, height: hs[i], background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, L(i), 14) }}>
          <div style={{ position: 'absolute', left: 28, top: 42, width: 96, height: 96, borderRadius: '50%', background: BLU, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: 156, top: 16, fontSize: 52, fontWeight: 700, whiteSpace: 'nowrap' }}>{b}</div>
          <div style={{ position: 'absolute', left: 156, top: 104, fontSize: 50, fontWeight: 900, color: BLU, whiteSpace: 'nowrap' }}>{t}</div>
        </div>
      ))}
      <Ov>
        {/* a distance: between two dots */}
        <g opacity={ease(f, wf(scene, 0, 'distance'), 8)}>
          <Draw pts={[[1230, 225], [1470, 225]]} p={ease(f, wf(scene, 0, 'distance'), 18)} c={BLU} w={9} />
          {[1230, 1470].map((x) => <Dot key={x} at={[x, 225]} c={C.ink} r={15} />)}
        </g>
        <Draw pts={ABS.map(v)} p={ease(f, wf(scene, 0, 'graph'), 20)} c={BLU} w={8} />
        <Dot at={v([0, 0])} c={AMB} r={15} p={pop(f, wf(scene, 0, 'corner'))} />
        <Axes ox={1450} oy={510} u={40} x={[-0.2, 5]} y={[-0.2, 3.9]} lab={0} names={false} o={ease(f, wf(scene, 1, 'draw'), 10)} />
        <Draw pts={PARA.map(g)} p={ease(f, wf(scene, 1, 'both'), 22)} c={BLU} w={6} />
        <Draw pts={SLANT.map(g)} p={ease(f, wf(scene, 1, 'sides'), 22)} c={C.ink} w={5} />
        {PL.map((p, i) => <Dot key={i} at={g(p)} p={pop(f, tMeet + 6 * i - 8)} r={12} />)}
        {/* two numbers that change, then a point that moves */}
        {[PUR, AMB].map((c, i) => (
          <g key={c} opacity={ease(f, tR + 8 * i, 8) * o2}>
            <path d={line([[270, 740 + 56 * i], [900, 740 + 56 * i]])} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
            <circle cx={585 + 280 * Math.sin((f - tR) / (19 + 8 * i) + 2 * i)} cy={740 + 56 * i} r={18} fill={c} />
          </g>
        ))}
        <g opacity={ease(f, tPt, 8) * o2}>
          <circle cx={1600} cy={690} r={100} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 10" />
          <Dot at={[1600 + 100 * Math.cos(mv), 690 - 100 * Math.sin(mv)]} c={BLU} r={17} />
          <T x={1600 + 58 * Math.cos(mv)} y={690 - 58 * Math.sin(mv)} s={44} halo="#fff" c={BLU}><tspan fontStyle="italic">P</tspan></T>
        </g>
        <Axes ox={1470} oy={800} u={46} x={[-0.3, 5.6]} y={[-0.3, 4.6]} lab={0} o={ease(f, L(3) - 6, 10)} />
        <g opacity={o3}>
          <Draw pts={[q([0, 0]), q([dot[0], 0])]} p={1} c={PUR} w={8} />
          <Draw pts={[q([dot[0], 0]), q(dot)]} p={1} c={AMB} w={8} o={ease(f, tU - 4, 6)} />
          <Dot at={q(dot)} c={BLU} r={14} />
          <T x={q(dot)[0] + 50} y={q(dot)[1] - 36} s={44} halo="#fff" o={ease(f, wf(scene, 3, 'now'), 8)}>(<tspan fill={PUR} fontStyle="italic">x</tspan>, <tspan fill={AMB} fontStyle="italic">y</tspan>)</T>
        </g>
        <path d={poly([[930, 818], [930, 738], [1000, 690], [1060, 740], [1060, 818]])} fill={BLU_T} stroke={BLU} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, wf(scene, 3, 'region'), 8)} />
        <path d="M 1210 818 A 72 64 0 1 1 1300 818" fill="none" stroke={BLU} strokeWidth={8} strokeLinecap="round" opacity={ease(f, wf(scene, 3, 'curve'), 8)} />
      </Ov>
      <Say x={256} y={630} w={1100} start={wf(scene, 2, 'numbers')} size={38} color={C.muted}>Core Formula: Geometric probability</Say>
      <Say x={256} y={728} w={700} start={wf(scene, 3, 'now')} size={52} weight={900} color={BLU}>now it&apos;s a region</Say>
      <Say x={1118} y={728} w={100} align="center" start={wf(scene, 3, 'or')} size={52} weight={900} color={BLU}>or</Say>
    </>
  );
};

// ---------------------------------------------------------------- steps
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [wf(scene, 0, 'translate'), wf(scene, 1, 'draw'), wf(scene, 2, 'read'), wf(scene, 2, 'check')];
  const cards = [0, wf(scene, 1, 'step'), wf(scene, 2, 'step'), wf(scene, 2, 'step four')];
  const txt = ['Translate', 'Draw the key points', 'Read off the answer', 'Check close calls with numbers'];
  const y = (i: number) => 134 + i * 176;
  const v = map(1480, 268, 52);
  const z = map(1150, 446, 84);
  const g = map(1150, 624, 34);
  const zz = plot(zig, 0, 4.3, ZB);
  const key = [wf(scene, 1, 'corners'), wf(scene, 1, 'ends')];
  const c = 1380;
  return (
    <>
      {txt.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 60, top: y(i), width: 1800, height: 160, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, cards[i], 12) }}>
          <div style={{ position: 'absolute', left: 28, top: 35, width: 90, height: 90, borderRadius: '50%', background: BLU, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: 150, top: 42, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, starts[i], 10) }}>{t}</div>
        </div>
      ))}
      <Row x={1010} y={164} size={76} ps={[{ t: '|x|', at: wf(scene, 0, 'each part') }]} />
      <Ov>
        <Arrow a={[1150, 214]} b={[1150 + 170 * ease(f, wf(scene, 0, 'looks'), 16), 214]} c={C.muted} o={ease(f, wf(scene, 0, 'looks'), 6)} />
        <Draw pts={ABS.map(v)} p={ease(f, wf(scene, 0, 'in a picture'), 20)} c={BLU} w={8} />
        {/* key points first, then the graph through them */}
        <Draw pts={zz.map(z)} p={ease(f, key[1] + 12, 30)} c={BLU} w={7} />
        {zz.map((p, i) => <Dot key={i} at={z(p)} c={BLU} r={13} p={pop(f, i === 0 || i === zz.length - 1 ? key[1] + i : key[0] + 4 * i)} />)}
        <Axes ox={1150} oy={624} u={34} x={[-0.2, 5]} y={[-0.2, 3.7]} lab={0} names={false} o={ease(f, starts[2] - 6, 10)} />
        <Draw pts={PARA.map(g)} p={ease(f, starts[2], 22)} c={BLU} w={6} />
        <Draw pts={SLANT.map(g)} p={ease(f, starts[2] + 6, 22)} c={C.ink} w={5} />
        {PL.map((p, i) => <Dot key={i} at={g(p)} p={pop(f, wf(scene, 2, 'answer') + 8 * i)} r={12} />)}
        <g opacity={ease(f, wf(scene, 2, 'close'), 8)}>
          <path d={line([[c - 44, 786], [c, 724], [c + 44, 786]])} fill="none" stroke={BLU} strokeWidth={9} />
          <path d={line([[c - 50, 744], [c + 50, 702]])} fill="none" stroke={C.ink} strokeWidth={7} />
        </g>
        <Lens x={c} y={738} r={52} o={ease(f, wf(scene, 2, 'close'), 8)} />
      </Ov>
      <Mk x={1580} y={716} ok start={wf(scene, 2, 'numbers')} size={64} />
    </>
  );
};

// ---------------------------------------------------------------- demo: |x − 1| + |x − 5| = 4 on the number line
const NX = (v: number) => 300 + 188.6 * v;
const NY = 610;
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const xv = 2 - ease(f, w(3, 'one'), 14) + 4 * ease(f, w(3, 'two'), 88) + ease(f, L(4) + 10, 60);
  const [a, b] = [NX(1), NX(5)];
  const X = NX(xv);
  const out = xv > 5.001;
  const segO = 1 - ease(f, L(5), 10);
  const [s1, s2] = [ease(f, w(1, 'the distance'), 22), ease(f, w(1, 'the second', 1), 22)];
  const m1 = (a + X) / 2;
  const m2 = (b + X) / 2;
  const sixO = ease(f, L(4) + 10, 12);
  const [l1, l2] = [Math.min(m1, X - 105), Math.max(m2, X + 105)];
  const nums = [w(5, 'one'), w(5, 'two'), w(5, 'three'), w(5, 'four'), w(5, 'or five', 1)];
  const lineP = ease(f, L(1) - 2, 26);
  const tot = ease(f, w(3, 'the total', 1), 8);
  const brO = ease(f, w(2, 'four apart'), 10);
  return (
    <>
      <Say x={960} y={330} w={1200} align="center" start={0} out={w(0, 'absolute') + 4} size={100} weight={900}>Let&apos;s try it!</Say>
      <Row x={60} w={1800} y={116} size={100} ps={[
        { t: '|x-1|', at: w(0, 'absolute'), hi: w(1, 'the first') },
        { t: '{}+{}', at: w(0, 'plus') },
        { t: '|x-5|', at: w(0, 'plus absolute', 1), hi: w(1, 'the second') },
        { t: '{}=4', at: w(0, 'equals') },
      ]} />
      <Say x={960} y={246} w={1400} align="center" start={w(0, 'how many')} size={60}>How many whole numbers <i style={{ color: PUR }}>x</i>?</Say>
      <Ov>
        <Draw pts={[[250, NY], [1690, NY]]} p={lineP} c={C.ink} w={6} />
        {/* outside: too big */}
        {[[250, a], [b, 1690]].map(([p, q], i) => <rect key={i} x={p} y={NY - 16} width={q - p} height={32} fill={C.red} opacity={0.28 * ease(f, w(4, 'outside'), 10) * segO} />)}
        {range(8).map((v) => (
          <g key={v} opacity={ease(f, L(1) + 3 * v, 8)}>
            <line x1={NX(v)} x2={NX(v)} y1={NY - 14} y2={NY + 14} stroke={C.ink} strokeWidth={5} />
            <T x={NX(v)} y={NY + 56} s={50} c={PUR}>{v}</T>
          </g>
        ))}
        {[1, 5].map((v, i) => <Dot key={v} at={[NX(v), NY]} c={C.ink} r={17 + 8 * pulse(f, w(2, i ? 'five' : 'one'), 26)} p={pop(f, i ? w(1, 'to five') - 6 : w(1, 'to one') - 6)} />)}
        {/* the brace 1 to 5 */}
        <g opacity={brO * segO}>
          <path d={`M ${a} 430 q 0 -26 26 -26 H ${NX(3) - 26} q 26 0 26 -26 q 0 26 26 26 H ${b - 26} q 26 0 26 26`} fill="none" stroke={C.ink} strokeWidth={5} />
          <T x={NX(3)} y={352} s={54}>4</T>
        </g>
        <g opacity={segO}>
          <Draw pts={[[a, 545], [X, 545]]} p={s1} c={BLU} w={14} />
          <Draw pts={[[b, out ? 510 : 545], [X, out ? 510 : 545]]} p={s2} c={C.ink} w={14} />
          <path d={line([[X, 500], [X, NY]])} stroke={PUR} strokeWidth={4} strokeDasharray="9 8" opacity={ease(f, L(1) + 16, 8)} />
          <Dot at={[X, NY]} c={PUR} r={17} p={pop(f, L(1) + 16)} />
          <T x={X} y={NY + 112} s={56} c={PUR} o={ease(f, L(1) + 16, 8)}><tspan fontStyle="italic">x</tspan></T>
          <T x={NX(3)} y={502} s={48} c={BLU} o={ease(f, w(4, 'five plus'), 8)}>5</T>
          <T x={NX(5.5)} y={470} s={48} o={ease(f, w(4, 'one'), 8)}>1</T>
        </g>
        {nums.map((t, i) => <Dot key={i} at={[NX(i + 1), NY]} p={pop(f, t)} r={27} />)}
      </Ov>
      <div style={{ opacity: segO * (1 - sixO) }}>
        <Row x={l1 - 150} w={300} y={464} size={46} ps={[{ t: '|x-1|', at: w(1, 'distance'), c: BLU }]} />
        <Row x={l2 - 150} w={300} y={464} size={46} ps={[{ t: '|x-5|', at: w(1, 'the second'), c: C.ink }]} />
      </div>
      <Say x={960} y={752} w={900} align="center" start={w(3, 'the total')} out={L(4) + 6} size={64} weight={900} color="#0a9f6a">total <span style={{ opacity: tot }}>= 4</span></Say>
      <Say x={620} y={752} w={420} align="center" start={w(4, 'too big')} out={L(5)} size={64} weight={900} color={C.red}>too big</Say>
      <Row x={1010} y={748} size={72} out={L(5)} ps={[{ t: '5', at: w(4, 'five plus'), c: C.red }, { t: '{}+1', at: w(4, 'plus one'), c: C.red }, { t: '{}=6', at: w(4, 'one six', 1), c: C.red }]} />
      <Say x={960} y={742} w={1200} align="center" start={w(5, 'five whole')} size={72} weight={900} color="#0a9f6a">5 whole numbers</Say>
      <Chime at={w(5, 'five whole')} />
    </>
  );
};

// ---------------------------------------------------------------- safe
const fall = (x: number) => 3.4 - 0.7 * x;
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0, off = 0) => wf(scene, i, s, skip, off);
  const m = map(560, 760, 145);
  const o0 = 1 - ease(f, L(1) - 6, 8);
  // line 0: on the graph, off it, on it again
  const tOff = w(0, 'exactly');
  const off = ease(f, tOff, 14) * (1 - ease(f, w(0, 'make') - 4, 14));
  const x0 = 0.4 + 2.2 * ease(f, w(0, 'point'), 34) + 1.1 * ease(f, w(0, 'make') - 4, 30);
  const p0: P = [x0, para(x0) + 1.15 * off];
  const on = off < 0.02;
  // line 1: where they meet, both are true; elsewhere only one is
  const o1 = span(f, L(1), L(2) - 6);
  // para = fall for x in the window: 0.5x² − 1.3x − 1 = 0 → one positive root
  const xm = 1.3 + Math.sqrt(1.3 * 1.3 + 2);
  const tN = w(1, 'nowhere');
  const x1 = xm - 2.1 * ease(f, tN - 4, 22);
  const p1: P = [x1, fall(x1)];
  const only = ease(f, tN + 14, 8);
  // line 2
  const o2 = ease(f, L(2), 8);
  const tC = w(2, 'close call');
  const c: P = [640, 470];
  const fat = 8 + 26 * ease(f, w(2, 'thick') - 12, 14);
  return (
    <>
      <Ov>
        <Axes ox={560} oy={760} u={145} x={[-0.2, 5]} y={[-0.2, 4]} lab={0} o={Math.max(o0, o1)} size={44} />
        <Draw pts={PARA.map(m)} p={ease(f, 4, 40)} c={BLU} w={7} o={Math.max(o0, o1)} />
        <g opacity={o0}>
          <Dot at={m(p0)} c={on ? GRN : C.muted} r={20} p={pop(f, w(0, 'a point'))} />
          <T x={m(p0)[0] + (on ? 86 : 0)} y={m(p0)[1] + (on ? 26 : -52)} s={50} o={ease(f, w(0, 'point'), 8)}>(<tspan fill={PUR} fontStyle="italic">x</tspan>, <tspan fill={AMB} fontStyle="italic">y</tspan>)</T>
        </g>
        <g opacity={o1}>
          <Draw pts={plot(fall, -0.2, 4.7).map(m)} p={ease(f, w(1, 'two'), 24)} c={C.ink} w={6} />
          <Dot at={m(p1)} p={pop(f, w(1, 'meet'))} r={20} c={only > 0.5 ? C.muted : GRN} />
        </g>
        <g opacity={o2}>
          <path d={line([[c[0] - 330, c[1] + 290], c, [c[0] + 330, c[1] + 290]])} fill="none" stroke={BLU} strokeWidth={fat} strokeLinejoin="round" opacity={0.75} />
          <path d={line([[c[0] - 400, c[1] + 180], [c[0] + 400, c[1] - 180]])} fill="none" stroke={C.ink} strokeWidth={fat} opacity={0.75} />
          <Lens x={c[0]} y={c[1]} r={170} o={ease(f, tC - 6, 8)} />
        </g>
      </Ov>
      <Pill x={1370} y={300} w={320} t="true" size={64} color={GRN} o={o0 * (on ? 1 : 0) * ease(f, w(0, 'true') - 50, 8) * (f >= w(0, 'make') ? 1 : 0)} />
      <Pill x={1370} y={300} w={320} t="false" size={64} color={C.muted} o={o0 * ease(f, tOff + 10, 8) * (on ? 0 : 1)} />
      <Say x={1530} y={190} w={500} align="center" start={w(0, 'on a graph')} out={L(1) - 6} size={56} weight={900} color={on ? '#0a9f6a' : C.muted}>{on ? 'on the graph' : 'off the graph'}</Say>
      {[['blue equation', BLU], ['dark equation', C.ink]].map(([t, cl], i) => (
        <div key={i} style={{ opacity: o1 }}>
          <Mk x={1270} y={240 + 110 * i} ok start={w(1, 'both', 0, 6 * i)} out={i ? undefined : tN + 8} size={70} />
          {i === 0 && <Mk x={1270} y={240} ok={false} start={tN + 14} size={70} />}
          <Say x={1360} y={238 + 110 * i} w={500} start={w(1, 'both', 0, 6 * i)} size={56} weight={900} color={cl}>{t}</Say>
        </div>
      ))}
      {['touch?', 'cross?', 'miss?'].map((t, i) => <Say key={i} x={1130} y={250 + 100 * i} w={500} start={tC + 7 * i} size={72} weight={900} color={C.red}>{t}</Say>)}
      <Pill x={1110} y={600} t="numbers decide" size={68} color={GRN} o={ease(f, w(2, 'numbers'), 8)} />
    </>
  );
};
