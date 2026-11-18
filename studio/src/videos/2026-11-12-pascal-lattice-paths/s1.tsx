import { useCurrentFrame } from 'remotion';
import { fadeUp } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arr, F, GREY, P, PathL, Word, eio, glowBg, sm, Streets, Dots, A_B, Nums, Tick, type Num, L } from './lat';
import { GS, GH, PASCAL, PATH_L, PATH_R, TriOutline, hNums, HFig, lowerOp } from './figs';
import { AMB, BLU, GRN, Lbl, Mk, Say, Tag, TEAL, TokRow, VIO, cl, type Tok } from './parts';

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const tilt = eio(f, T(0, 0.62), 40);
  const g = { ...GH, tilt };
  const t1 = T(0, 0.05);
  const t2 = T(0, 0.22);
  const glow = F(f, T(1, 0.04), 14);
  const nums: Num[] = hNums(t1, t2).map((n) => ({ ...n, bg: glowBg(glow) }));
  const lo = 1 - 0.75 * glow;
  return (
    <>
      {[2, 3, 4, 5].map((s) => <Tick key={s} at={t2 + (s - 2) * 9} />)}
      <Stage>
        <TriOutline g={g} o={glow * (tilt > 0.99 ? 1 : 0)} />
        <HFig g={g} nums={nums} lo={lo} />
      </Stage>
      <div style={{ position: 'absolute', left: 980, top: 300, fontSize: 104, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, T(1, 0.12)) }}>
        <div>Lattice Paths</div>
        <div><span style={{ color: GRN }}>+ Pascal&apos;s Rule</span></div>
      </div>
    </>
  );
};

// =====================================================================================
const RECAP_ROW: (T: (i: number, t?: number) => number, f: number) => Tok[] = (T, f) => {
  const g = (t: number) => F(f, T(0, t), 10);
  return [
    { tex: '\\binom{5}{2}', show: g(0.4) },
    { tex: '=', show: g(0.55) },
    { tex: '\\dfrac{5 \\times 4}{2}', show: g(0.66) },
    { tex: '=', show: g(0.9) },
    { tex: '10', show: g(0.93), color: GRN },
  ];
};

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = GS;
  const shrink = eio(f, T(1, 0.0), 22);
  const k = 1 - 0.38 * shrink;
  const tx = 560 + (1000 - 560) * shrink;
  const ty = 110 + (125 - 110) * shrink;
  const go = F(f, T(1, 0.0), 16);
  // the walking dot (line 1)
  const w1 = sm(f, T(1, 0.5), T(1, 0.62));
  const w2 = sm(f, T(1, 0.72), T(1, 0.84));
  const walkO = 1 - F(f, T(2, 0.0), 10);
  const head = w2 > 0 ? P(g, 1, w2) : P(g, w1, 0);
  // the path word (line 3)
  const st = [0.68, 0.76, 0.82, 0.89, 0.96].map((t) => F(f, T(3, t), 8));
  const prog3 = st.reduce((a, b) => a + b, 0) / 5;
  const PW = [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 1],
    [3, 1],
    [3, 2],
  ] as [number, number][];
  const PW2 = [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 2],
    [2, 2],
    [3, 2],
  ] as [number, number][];
  const a = P(g, 1.5, 0);
  const b = P(g, 0, 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${tx - 560 * k}px, ${ty - 110 * k}px) scale(${k})`, transformOrigin: '0 0' }}>
        <div style={{ position: 'absolute', left: 560, top: 110, opacity: F(f, T(0, 0.04), 10), whiteSpace: 'nowrap' }}>
          <Tex tex="\binom{n}{k}" size={96} />
        </div>
        <div style={{ position: 'absolute', left: 560, top: 285, fontSize: 48, fontWeight: 800, color: GREY, whiteSpace: 'nowrap', opacity: F(f, T(0, 0.18), 10) * (1 - shrink) }}>pick k of n, order doesn&apos;t matter</div>
        <TokRow x={560} y={350} toks={RECAP_ROW(T, f)} size={84} />
        <div style={{ position: 'absolute', left: 560, top: 540, fontSize: 52, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: F(f, T(0, 0.72), 10) * (1 - shrink) }}>÷ 2: AB = BA</div>
      </div>
      <Stage>
        <Streets g={g} o={() => go} />
        <Dots g={g} o={() => go} />
        <A_B g={g} o={go} />
        <PathL g={g} pts={[[0, 0], [1, 0], [1, 1]]} prog={(w1 + w2) / 2} o={walkO * (w1 > 0 ? 1 : 0)} />
        {w1 > 0 && walkO > 0 && <circle cx={head[0]} cy={head[1]} r={20} fill={w2 > 0 ? AMB : BLU} opacity={walkO} />}
        <PathL g={g} pts={PW} prog={prog3} />
        <PathL g={g} pts={PW2} prog={F(f, T(4, 0.5), 30)} dash="22 16" />
      </Stage>
      <L p={[a[0], a[1] + 62]} text="3 across" color={BLU} size={52} o={F(f, T(2, 0.14), 10)} />
      <L p={[b[0] - 24, b[1]]} text="2 up" color={AMB} size={52} anchor="end" o={F(f, T(2, 0.35), 10)} />
      <Tag x={1010} y={410} start={T(2, 0.72)} color="#64748b" size={46}>5 steps</Tag>
      <Tag x={1300} y={410} start={T(3, 0.18)} color={BLU} size={46}>R = right</Tag>
      <Tag x={1590} y={410} start={T(3, 0.42)} color={AMB} size={46}>U = up</Tag>
      <Word x={1030} y={500} w="RURRU" n={st.reduce((s, v) => s + v, 0)} size={76} gap={0.5} />
      <Tag x={1030} y={585} start={T(4, 0.18)} color={BLU} size={46}>3 × R</Tag>
      <Tag x={1290} y={585} start={T(4, 0.34)} color={AMB} size={46}>2 × U</Tag>
      <Word x={1030} y={670} w="UURRR" n={F(f, T(4, 0.5), 20) * 5} size={76} gap={0.5} />
      <Tag x={1030} y={760} start={T(4, 0.72)} color={GRN} size={40}>same letters, new order</Tag>
    </>
  );
};

// =====================================================================================
const CARD_X = 970;

export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = GS;
  const a = P(g, 1.5, 0);
  const b = P(g, 0, 1);
  const q = (i: number, t: number) => F(f, T(i, t), 10);
  const pathToks: Tok[] = [
    { tex: PATH_L, show: q(0, 0.72) },
    { tex: '=', show: q(1, 0.1) },
    { tex: PATH_R, show: q(1, 0.35) },
  ];
  const pascalToks: Tok[] = [
    { tex: '\\binom{n}{k}', show: q(3, 0.3) },
    { tex: '=', show: q(3, 0.38) },
    { tex: cl(TEAL, '\\binom{n-1}{k-1}'), show: q(3, 0.55) },
    { tex: '+', show: q(3, 0.7) },
    { tex: cl(VIO, '\\binom{n-1}{k}'), show: q(3, 0.8) },
  ];
  const out3 = T(3, 0.0);
  const chk: Tok[] = [
    { tex: cl(TEAL, '\\binom{4}{1}'), show: q(4, 0.42) },
    { tex: '+', show: q(4, 0.52) },
    { tex: cl(VIO, '\\binom{4}{2}'), show: q(4, 0.58) },
    { tex: '=', show: q(4, 0.7) },
    { tex: '4 + 6', show: q(4, 0.78) },
    { tex: '=', show: q(4, 0.9) },
    { tex: '10', show: q(4, 0.92), color: GRN },
  ];
  return (
    <>
      <Stage>
        <Streets g={g} />
        <Dots g={g} />
        <A_B g={g} />
      </Stage>
      <L p={[a[0], a[1] + 62]} text="a = 3" color={BLU} size={56} o={q(0, 0.3)} />
      <L p={[b[0] - 24, b[1]]} text="b = 2" color={AMB} size={56} anchor="end" o={q(0, 0.5)} />
      <div style={{ position: 'absolute', left: CARD_X - 30, top: 105, width: 880, height: 175, background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: q(0, 0.68) * (1 - q(3, 0.0, 8)) }} />
      <div style={{ opacity: 1 - q(3, 0.0, 8) }}>
        <TokRow x={CARD_X} y={148} toks={pathToks} size={96} />
      </div>
      <Tag x={CARD_X} y={310} start={T(2, 0.12)} out={out3} color="#475569" size={44}>each step: 1 right or 1 up</Tag>
      <Tag x={CARD_X} y={390} start={T(2, 0.48)} out={out3} color="#475569" size={44}>full grid</Tag>
      <Tag x={CARD_X} y={470} start={T(2, 0.7)} out={out3} color="#475569" size={44}>nothing blocked</Tag>
      <div style={{ position: 'absolute', left: CARD_X - 30, top: 105, width: 910, height: 170, background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: q(3, 0.25) }} />
      <TokRow x={CARD_X} y={146} toks={pascalToks} size={84} />
      <TokRow x={CARD_X} y={325} toks={[{ tex: '\\binom{5}{2}', show: q(4, 0.15) }, { tex: '=', show: q(4, 0.25) }, { tex: '10', show: q(4, 0.3), color: GRN }]} size={64} />
      <TokRow x={CARD_X} y={435} toks={chk} size={64} />
      <Mk x={CARD_X + 840} y={450} ok start={T(4, 0.94)} />
      <Say x={CARD_X} y={585} start={T(5, 0.18)} size={50} w={500}>
        <Tex tex="1 \le k \le n-1" size={64} />
      </Say>
      <TokRow x={CARD_X} y={685} toks={[{ tex: '\\binom{n}{0} = \\binom{n}{n} = 1', show: q(5, 0.6) }]} size={64} />
    </>
  );
};

void [Arr, Nums, lowerOp, BLU, AMB];
