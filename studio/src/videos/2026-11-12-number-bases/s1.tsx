import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, BaseChip, CarryArrow, Chart, type Col, Chime, Click, F, Glow, GRN, Mk, Odo, Say, Tag, Toks, type TokS, VIO, num, pulse, tB, tD, tP, tV, wheelsFrom, win, FORM, wx } from './parts';

const FS = 80;
const X4 = 604; // 4-column chart: left edge (columns at 604, 788, 972, 1156)
const CY = 430; // box top

// =====================================================================================
/** The hook equation 10 + 10 = 100, with violet subscripts that drop in. */
export const HookEq: React.FC<{ f: number; tTrue: number; tSub: number; size?: number; showQ?: boolean; compact?: boolean }> = ({ f, tTrue, tSub, size = 150, showQ = true, compact = false }) => {
  const s = (k: number) => pop(f, tSub + k * 6);
  const part = (t: string, k: number) => (
    <>
      <Tex tex={t} size={size} />
      <span style={{ display: 'inline-block', width: compact && s(k) <= 0 ? 0 : size * 0.38, fontSize: size * 0.48, fontWeight: 900, color: VIO, transform: `translateY(${(1 - Math.min(1, s(k))) * -50 + size * 0.2}px) scale(${s(k)})`, opacity: Math.min(1, s(k) * 2), transformOrigin: 'left bottom' }}>2</span>
    </>
  );
  const q = ease(f, tTrue, 8);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.1, whiteSpace: 'nowrap' }}>
      {part('10', 0)}
      <Tex tex="+" size={size} />
      {part('10', 1)}
      <Tex tex="=" size={size} />
      {part('100', 2)}
      {showQ && (
        <span style={{ position: 'relative', display: 'inline-block', width: size * 0.7, height: size, marginLeft: size * 0.1 }}>
          <span style={{ position: 'absolute', left: 0, top: size * 0.1, fontSize: size * 0.62, fontWeight: 900, color: '#a0a6b4', opacity: 1 - q }}>?</span>
          <svg width={size * 0.7} height={size * 0.7} viewBox="0 0 54 54" style={{ position: 'absolute', left: 0, top: size * 0.15, opacity: q, transform: `scale(${0.6 + 0.4 * q})` }}>
            <circle cx={27} cy={27} r={27} fill={C.primary} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )}
    </div>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = F(f, at(scene, 1, 0.0), 22);
  const W = 1400;
  const x = (1920 - W) / 2 + (90 - (1920 - W) / 2) * sh;
  const y = 330 + (130 - 330) * sh;
  const sc = 1 - 0.62 * sh;
  const tt = at(scene, 1, 0.12);
  const ev: [number, number][] = [[0, 0], [at(scene, 1, 0.35), 1], [at(scene, 1, 0.5), 2], [at(scene, 1, 0.65), 3], [at(scene, 1, 0.8), 4]];
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: W, transform: `scale(${sc})`, transformOrigin: 'left top' }}>
        <HookEq f={f} tTrue={at(scene, 0, 0.5)} tSub={at(scene, 0, 0.8)} showQ />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center', fontSize: 130, fontWeight: 900, opacity: ease(f, tt, 12), transform: `translateY(${(1 - ease(f, tt, 12)) * 30}px)` }}>
        Number <span style={{ color: VIO }}>Bases</span>
      </div>
      <div style={{ opacity: ease(f, tt + 8, 12) }}>
        <Odo cx={960} cy={650} chs={wheelsFrom(2, 3, ev)} w={110} h={140} pitch={140} fs={90} />
      </div>
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 2, 0.0);
  const lit = (k: number) => pulse(f, at(scene, 2, 0.58 + k * 0.1), at(scene, 2, 0.68 + k * 0.1)); // k = 0 ones, 1 b, 2 b^2, 3 b^3
  const cols: Col[] = [
    { head2: 'b^3', headAt: t2 + 6, swapAt: t2, slot: true, digit: undefined, digit2: '', digitAt: t2, hl: lit(3) },
    { head: '100', head2: 'b^2', swapAt: t2, digit: '3', digit2: '', digitAt: at(scene, 0, 0.45), slot: true, prod: '\\text{hundreds}', prod2: '', prodAt: at(scene, 0, 0.5), headAt: at(scene, 0, 0.3), hl: lit(2) },
    { head: '10', head2: 'b', swapAt: t2, digit: '4', digit2: '', digitAt: at(scene, 0, 0.62), slot: true, prod: '\\text{tens}', prod2: '', prodAt: at(scene, 0, 0.66), headAt: at(scene, 0, 0.4), hl: lit(1) },
    { head: '1', head2: '1', swapAt: t2, digit: '5', digit2: '', digitAt: at(scene, 0, 0.8), slot: true, prod: '\\text{ones}', prod2: '', prodAt: at(scene, 0, 0.84), headAt: at(scene, 0, 0.5), hl: lit(0) },
  ];
  // column 0 only appears on line 3 (its head2 shows from headAt)
  cols[0].headAt = t2 + 6;
  const formAt = (t: number) => at(scene, 3, t);
  const toks: TokS[] = [
    { tex: `(${tD('d_k')} \\ldots ${tD('d_1')}${tD('d_0')})_{${tB()}}`, at: formAt(0.8) },
    { tex: '=', at: formAt(0.8) },
    { tex: `${tD('d_k')}\\,${tP('b^k')}`, at: formAt(0.6) },
    { tex: '+', at: formAt(0.6) },
    { tex: '\\cdots', at: formAt(0.45) },
    { tex: '+', at: formAt(0.45) },
    { tex: `${tD('d_1')}\\,${tP('b')}`, at: formAt(0.3) },
    { tex: '+', at: formAt(0.3) },
    { tex: tD('d_0'), at: formAt(0.12) },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 80, textAlign: 'center', opacity: win(f, at(scene, 0, 0.0), at(scene, 2, 0.0)) }}>
        <Tex tex={tV('345')} size={130} />
      </div>
      <Chart
        x={535}
        y={CY + 40}
        gap={70}
        prodSize={44}
        cols={cols}
        arrows={[
          { at: at(scene, 2, 0.2), label: '×b' },
          { at: at(scene, 1, 0.45), label: '×10', label2: '×b', swapAt: t2 },
          { at: at(scene, 1, 0.75), label: '×10', label2: '×b', swapAt: t2 },
        ]}
      />
      <Toks y={130} toks={toks} size={FS} bg />
      <Tag x={330} y={735} start={at(scene, 4, 0.15)} color={VIO} size={52}>
        <Tex tex="b = 2, 3, 4, \ldots" size={52} color="#fff" />
      </Tag>
      <Tag x={900} y={735} start={at(scene, 4, 0.55)} color={AMB} size={52}>
        <Tex tex="\text{digits: } 0, 1, \ldots, b - 1" size={52} color="#fff" />
      </Tag>
    </>
  );
};

// =====================================================================================
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.0);
  const l1 = at(scene, 1, 0.0);
  const l2 = at(scene, 2, 0.0);
  const out1 = 1 - F(f, l2, 10);
  const head = ['8', '4', '2', '1'];
  const headT = [0.9, 0.8, 0.68, 0.55];
  const dig = ['1', '0', '1', '1'];
  const prod = ['8', '0', '2', '1'];
  const prodT = [0.42, 0.55, 0.7, 0.84];
  const cols: Col[] = head.map((h, i) => ({
    head: h,
    headAt: at(scene, 0, headT[i]),
    digit: dig[i],
    digitAt: at(scene, 1, 0.03 + i * 0.07),
    prod: prod[i],
    prodAt: at(scene, 1, prodT[i]),
  }));
  const toks: TokS[] = [
    { tex: num('1011', 2), at: at(scene, 1, 0.3) },
    { tex: `= ${tP('8')} + ${tP('0')} + ${tP('2')} + ${tP('1')}`, at: at(scene, 1, 0.8) },
    { tex: `= ${tV('11')}`, at: at(scene, 1, 0.93) },
  ];
  const c3: Col[] = [
    { head: '4', headAt: at(scene, 2, 0.62), digit: '1', digitAt: at(scene, 2, 0.82) },
    { head: '2', headAt: at(scene, 2, 0.62), digit: '0', digitAt: at(scene, 2, 0.82) },
    { head: '1', headAt: at(scene, 2, 0.62), digit: '0', digitAt: at(scene, 2, 0.82) },
  ];
  return (
    <>
      <div style={{ opacity: out1 }}>
        <BaseChip x={270} y={CY + 40} start={a0 + 4} size={60}>base 2</BaseChip>
        <Chart x={X4} y={CY} cols={cols} />
        <Toks y={700} toks={toks} size={72} />
      </div>
      <Toks y={290} x={250} toks={[{ tex: `${num('10', 2)} = ${tV('2')}`, at: at(scene, 2, 0.22) }]} size={84} />
      <Toks y={430} x={250} toks={[{ tex: `${tV('2')} + ${tV('2')} = ${tV('4')}`, at: at(scene, 2, 0.45) }]} size={84} />
      <Toks y={570} x={250} toks={[{ tex: `${tV('4')} = ${num('100', 2)}`, at: at(scene, 2, 0.78) }]} size={84} />
      <Mk x={900} y={598} ok start={at(scene, 2, 0.95)} />
      <div style={{ opacity: F(f, l2, 10) }}>
        <Chart x={1140} y={CY} cols={c3} />
      </div>
      <Chime at={at(scene, 2, 0.97)} />
      <div style={{ display: 'none' }}>{String(l1)}</div>
    </>
  );
};

// =====================================================================================
// Figure O in the proof: wheels at x = 660, 860, 1060 (left = highest place), y = 380.
const OX = 860;
const OY = 380;
const OP = 200;
const HEADS = [660, 860, 1060];

const Pillbox: React.FC<{ x: number; y: number; o: number; children: React.ReactNode; color?: string; size?: number }> = ({ x, y, o, children, color = BLU, size = 56 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - 90, top: y, width: 180, height: 70, borderRadius: 20, background: 'rgba(60,131,246,0.14)', border: `4px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, whiteSpace: 'nowrap', transform: `translateY(${(1 - o) * -14}px)` }}>
      <Tex tex={String(children)} size={size} color={color} />
    </div>
  );

const WordLbl: React.FC<{ x: number; y: number; o: number; children: React.ReactNode }> = ({ x, y, o, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - 200, width: 400, top: y, textAlign: 'center', fontSize: 52, fontWeight: 900, color: BLU, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>{children}</div>
  );

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t: number) => at(scene, i, t);
  const ev: [number, number][] = [[0, 0], [T(1, 0.2), 1], [T(1, 0.3), 2], [T(1, 0.42), 3], [T(2, 0.45), 4], [T(2, 0.55), 5], [T(2, 0.65), 6], [T(2, 0.76), 7], [T(2, 0.88), 8], [T(3, 0.4), 9]];
  const clickEv: [number, number][] = [[0, 0], [T(1, 0.2), 1], [T(1, 0.3), 2], [T(1, 0.42), 3], [T(2, 0.45), 4], [T(2, 0.55), 5], [T(2, 0.65), 6], [T(2, 0.76), 7], [T(2, 0.88), 8], [T(3, 0.9), 9]];
  let clicks = 0;
  clickEv.forEach(([t, n]) => {
    if (f >= t) clicks = n;
  });
  const lastClick = Math.max(...clickEv.filter(([t]) => f >= t).map(([t]) => t));
  const cp = pulse(f, lastClick, lastClick + 12);
  const eightP = pulse(f, T(3, 0.08), T(3, 0.3));
  const bump = 1 + 0.08 * pulse(f, T(3, 0.4), T(3, 0.4) + 20);
  const gen = F(f, T(7, 0.0), 12);
  const chips = (a: string, b: string) => (gen < 0.5 ? a : b);
  const chip = chips('base 3', 'base b');
  const strip = gen < 0.5 ? 'each wheel: 0 1 2' : 'each wheel: 0 1 … b−1';
  const hOk = (i: number) => F(f, [T(5, 0.75), T(4, 0.5), T(5, 0.05)][i], 10); // headers: left, middle, right
  void hOk;
  const hr = F(f, T(5, 0.55), 10); // ones header
  const hm = F(f, T(4, 0.45), 10);
  const hl = F(f, T(5, 0.1), 10);
  const arrow = (xa: number, xb: number, o: number, label: string) =>
    o <= 0 ? null : (
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <path d={`M ${xa - 20} 690 Q ${(xa + xb) / 2} 760 ${xb + 24} 694`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${xb + 54} 700 L ${xb + 22} 692 L ${xb + 40} 664`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <text x={(xa + xb) / 2} y={800} fill={VIO} fontSize={52} fontWeight={900} textAnchor="middle" fontFamily="inherit">{label}</text>
      </svg>
    );
  return (
    <>
      <Odo cx={OX} cy={OY} chs={wheelsFrom(3, 3, ev)} pitch={OP} scale={bump} glow={[0, 0, 0].map(() => 0)} />
      <CarryArrow x0={wx(OX, 3, OP, 0)} x1={wx(OX, 3, OP, 1)} y={OY} t={T(1, 0.42)} />
      <CarryArrow x0={wx(OX, 3, OP, 0)} x1={wx(OX, 3, OP, 1)} y={OY} t={T(2, 0.65)} />
      <CarryArrow x0={wx(OX, 3, OP, 0)} x1={wx(OX, 3, OP, 1)} y={OY} t={T(3, 0.4)} />
      <CarryArrow x0={wx(OX, 3, OP, 1)} x1={wx(OX, 3, OP, 2)} y={OY} t={T(3, 0.4)} />
      {[T(1, 0.2), T(1, 0.3), T(1, 0.42), T(2, 0.45), T(2, 0.55), T(2, 0.65), T(2, 0.76), T(2, 0.88), T(3, 0.4)].map((t, i) => <Click key={i} at={t} />)}
      <Chime at={T(3, 0.4) + 6} />
      <BaseChip x={110} y={170} start={T(0, 0.55)} size={56}>{chip}</BaseChip>
      <Say x={110} y={290} start={T(0, 0.75)} w={440} size={46} color={C.muted}>{strip}</Say>
      <div style={{ position: 'absolute', left: 1330, top: 300, fontSize: 64, fontWeight: 900, color: GRN, opacity: F(f, T(0, 0.3)) * (1 - gen), transform: `scale(${1 + 0.15 * cp})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
        clicks: <span style={{ display: 'inline-block', minWidth: 50 }}>{clicks}</span>
      </div>
      <div style={{ position: 'absolute', left: 1330, top: 385, width: 500, fontSize: 44, fontWeight: 900, color: GRN, opacity: eightP * 0.0 }} />
      {/* readings */}
      <Toks y={185} x={1330} toks={[{ tex: `${num('10', 3)} = ${tV('3')}`, at: T(2, 0.28) }]} size={72} out={T(2, 0.4)} />
      <Toks y={185} x={1330} toks={[{ tex: `${num('100', 3)} = ${tV('9')}`, at: T(3, 0.9) }]} size={72} out={T(4, 0.0)} />
      {/* labels under the wheels */}
      <WordLbl x={HEADS[1]} y={520} o={F(f, T(4, 0.35)) * (1 - gen)}>threes</WordLbl>
      <WordLbl x={HEADS[0]} y={520} o={F(f, T(5, 0.0)) * (1 - gen)}>nines</WordLbl>
      <WordLbl x={HEADS[2]} y={520} o={F(f, T(5, 0.5)) * (1 - gen)}>ones</WordLbl>
      <Pillbox x={HEADS[1]} y={600} o={hm}>{gen < 0.5 ? '3' : 'b'}</Pillbox>
      <Pillbox x={HEADS[0]} y={600} o={hl} size={46}>{gen < 0.5 ? '9 = 3^2' : 'b^2'}</Pillbox>
      <Pillbox x={HEADS[2]} y={600} o={hr}>1</Pillbox>
      {arrow(HEADS[2], HEADS[1], F(f, T(4, 0.5)), gen < 0.5 ? '×3' : '×b')}
      {arrow(HEADS[1], HEADS[0], F(f, T(5, 0.15)), gen < 0.5 ? '×3' : '×b')}
      <Say x={1240} y={440} start={T(6, 0.35)} w={640} size={46} out={T(7, 0.0)} color={VIO}>
        first 3-digit number:
        <div style={{ marginTop: 6 }}><Tex tex={`${num('100', 3)} = ${tV('9')} = ${tP('3^2')}`} size={60} /></div>
      </Say>
      <Toks y={640} x={1240} toks={[{ tex: `${num('10', 3)} = ${tP('3')}`, at: T(6, 0.62) }]} size={60} out={T(7, 0.0)} />
      <Toks y={730} x={1240} toks={[{ tex: `${num('100', 3)} = ${tP('3^2')}`, at: T(6, 0.78) }]} size={60} out={T(7, 0.0)} />
      <div style={{ position: 'absolute', left: 1240, top: 450, transform: 'scale(0.42)', transformOrigin: 'left top', opacity: gen, whiteSpace: 'nowrap', background: C.card, borderRadius: 30, padding: '10px 30px' }}>
        <Tex tex={FORM} size={80} />
      </div>
      <Glow x={1230} y={442} w={620} h={80} start={T(7, 0.1)} />
    </>
  );
};

// =====================================================================================
const loose = (i: number): [number, number] => [200 + 80 * i, 330];
const clusterC = [260, 480, 700];
const tri: [number, number][] = [[0, -28], [-32, 24], [32, 24]];
const gridPos = (i: number): [number, number] => [480 + ((i % 3) - 1) * 66, 470 + (Math.floor(i / 3) - 1) * 66];

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t: number) => at(scene, i, t);
  const slide1 = (g: number) => F(f, T(0, 0.52) + g * 8, 36);
  const slide2 = (i: number) => F(f, T(1, 0.08) + (i % 3) * 3, 34);
  const dots = Array.from({ length: 11 }, (_, i) => {
    let p = loose(i);
    if (i < 9) {
      const g = Math.floor(i / 3);
      const cp: [number, number] = [clusterC[g] + tri[i % 3][0], 470 + tri[i % 3][1]];
      const s1 = slide1(g);
      p = [p[0] + (cp[0] - p[0]) * s1, p[1] + (cp[1] - p[1]) * s1];
      const s2 = slide2(i);
      const gp = gridPos(i);
      p = [p[0] + (gp[0] - p[0]) * s2, p[1] + (gp[1] - p[1]) * s2];
    }
    return p;
  });
  const dotsO = 1 - F(f, T(3, 0.0), 12);
  const clusO = F(f, T(0, 0.52) + 36, 10) * (1 - F(f, T(1, 0.08), 8));
  const bigO = F(f, T(1, 0.08) + 34, 10);
  const colsC: Col[] = [
    { head: '9', headAt: T(2, 0.0), digit: '1', digitAt: T(2, 0.22) },
    { head: '3', headAt: T(2, 0.0), digit: '0', digitAt: T(2, 0.34) },
    { head: '1', headAt: T(2, 0.0), digit: '2', digitAt: T(2, 0.46) },
  ];
  const cardO = F(f, T(3, 0.2), 12);
  return (
    <>
      <div style={{ opacity: dotsO }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {clusterC.map((c, g) => (
            <circle key={g} cx={c} cy={470} r={72} fill="rgba(60,131,246,0.10)" stroke={BLU} strokeWidth={6} opacity={clusO} />
          ))}
          <rect x={480 - 112} y={470 - 112} width={224} height={224} rx={40} fill="rgba(60,131,246,0.12)" stroke="#2456c4" strokeWidth={9} opacity={bigO} />
          {dots.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={22} fill="#fff" stroke={i >= 9 ? AMB : '#64748b'} strokeWidth={i >= 9 ? 4 : 2} />
          ))}
        </svg>
        <Say x={110} y={150} start={0} w={400} size={64} weight={900} color={GRN}>11 dots</Say>
        <Chip2 x={130} y={620} start={T(0, 0.82)} out={T(1, 0.0)} color={BLU}>3 bundles, 2 left</Chip2>
        <Say x={600} y={438} start={T(1, 0.5)} w={200} size={80} weight={900} color="#2456c4">9</Say>
        <Chip2 x={90} y={620} start={T(1, 0.4)} color="#2456c4">1 big bundle</Chip2>
        <Chip2 x={450} y={620} start={T(1, 0.62)} color={BLU}>0 bundles</Chip2>
        <Chip2 x={770} y={620} start={T(1, 0.82)} color={AMB}>2 dots</Chip2>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: F(f, T(2, 0.0), 8) }}>
        <Chart x={1180} y={420} cols={colsC} />
      </div>
      <Toks y={735} cx={960} toks={[{ tex: num('102', 3), at: T(2, 0.5) }, { tex: `= ${tP('9')} + ${tP('0')} + ${tP('2')}`, at: T(2, 0.72) }, { tex: `= ${tV('11')}`, at: T(2, 0.88) }]} size={68} />
      <div style={{ position: 'absolute', left: 110, top: 300, width: 900, padding: '34px 44px', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.10)', border: `5px solid ${GRN}`, fontSize: 68, fontWeight: 900, textAlign: 'center', opacity: cardO, transform: `translateY(${(1 - cardO) * 24}px)` }}>
        It's just <span style={{ color: BLU }}>bundling</span> in groups of <span style={{ color: VIO }}>b</span>.
      </div>
    </>
  );
};

const Chip2: React.FC<{ x: number; y: number; start: number; out?: number; color: string; children: React.ReactNode }> = ({ x, y, start, out, color, children }) => (
  <Tag x={x} y={y} start={start} out={out} color={color} size={46}>
    {children}
  </Tag>
);
