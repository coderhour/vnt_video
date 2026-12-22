import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { binom, Card, CHIME, Choices5, Coin, Chip, Lbl, NEVER, QCard, Svg, TexAt, TICK, win } from './parts';

const L = at;
const MIXED = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0]; // H T H H T H T H H T

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  return (
    <>
      <Svg>
        {range(10).map((k) => <Coin key={k} cx={960 + (k - 4.5) * 110} cy={170} r={46} h={k % 2 === 0} />)}
        {range(11).map((k) => {
          const h = (binom(10, k) * 290) / 252;
          const g = ease(f, L(scene, 0, 0.3) + k * 3, 16);
          const cx = 960 + (k - 5) * 110;
          const hi = k === 5;
          return (
            <g key={k}>
              <rect x={cx - 36} y={790 - h * g} width={72} height={h * g} rx={10} fill={hi ? C.primary : '#cfc8ff'} />
              <text x={cx} y={790 - h * g - 14} textAnchor="middle" fontSize={hi ? 48 : 40} fontWeight={900} fill={hi ? C.primary : C.muted} opacity={g}>{binom(10, k)}</text>
              <text x={cx} y={836} textAnchor="middle" fontSize={40} fontWeight={800} fill={hi ? C.primary : C.muted}>{k}</text>
            </g>
          );
        })}
      </Svg>
      <Lbl x={960} y={236} w={1500} align="center" size={50} start={3} end={l1}>5–5 tie: the most likely result</Lbl>
      <Lbl x={150} y={800} size={36} color={C.muted} start={L(scene, 0, 0.3)}>heads</Lbl>
      <TexAt x={960} y={232} w={1500} size={72} start={l1 + 4} tex={'\\dfrac{252}{1024} < \\dfrac{256}{1024} = \\dfrac14'} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = [L(scene, 4, 0.1), L(scene, 4, 0.55), L(scene, 5, 0.1), L(scene, 5, 0.42), L(scene, 5, 0.74)];
  return (
    <>
      <QCard x={100} y={110} w={1720} t={[0, 0, 0]} />
      <Choices5 x={100} y={500} show={() => L(scene, 3, 0.5)} light={(i) => sh[i]} />
      <Svg>{MIXED.map((h, k) => <Coin key={k} cx={960 + (k - 4.5) * 110} cy={790} r={42} h={h === 1} op={ease(f, L(scene, 1, 0.1) + k * 3, 10)} />)}</Svg>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.05);
  const cxk = (k: number) => 960 + (k - 4.5) * 120;
  return (
    <>
      <Svg>
        {range(10).map((k) => <Coin key={k} cx={cxk(k)} cy={250} r={50} h={k < 6} op={ease(f, t0 + k * 3, 10)} />)}
        <g opacity={ease(f, L(scene, 0, 0.45), 12)}>
          <path d={`M ${cxk(0) - 54} 330 v 22 H ${cxk(5) + 54} v -22`} stroke={C.primary} strokeWidth={8} fill="none" strokeLinejoin="round" />
          <path d={`M ${cxk(6) - 54} 330 v 22 H ${cxk(9) + 54} v -22`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinejoin="round" />
        </g>
      </Svg>
      <Lbl x={(cxk(0) + cxk(5)) / 2} y={366} w={500} align="center" size={52} color={C.primary} start={L(scene, 0, 0.45)}>6 heads</Lbl>
      <Lbl x={(cxk(6) + cxk(9)) / 2} y={366} w={500} align="center" size={52} color={C.violet} start={L(scene, 0, 0.55)}>4 tails</Lbl>
      <TexAt x={960} y={460} size={92} start={L(scene, 0, 0.75)} tex={'6-4=2 \\quad\\Rightarrow\\quad D=2'} />
      <Lbl x={960} y={640} w={1700} align="center" size={52} start={L(scene, 1, 0.45)}>expected value = the average D over many rounds of 10 flips</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1200} size={46} t={[0, 0, 0]} />
    <Choices5 x={100} y={500} w={1200} size={58} show={() => 0} light={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ the table
const X0 = 80;
const CW = [170, 300, 300, 400];
const colX = (c: number) => X0 + CW.slice(0, c).reduce((a, b) => a + b, 0);
const RY = (k: number) => 114 + 64 * k;
const GAPS = range(11).map((k) => Math.abs(2 * k - 10));
const WAYS = range(11).map((k) => binom(10, k));
type Tbl = { tK: number[]; tG: number[]; tW: number[]; tP?: number[]; grey?: number; flash?: [number, number][]; tint?: [number, number][]; hdr: number[] };
const Table: React.FC<Tbl> = ({ tK, tG, tW, tP, grey = NEVER, flash = [], tint = [], hdr }) => {
  const f = useCurrentFrame();
  const heads = ['heads k', 'gap |2k − 10|', 'ways C(10,k)', 'gap × ways'];
  const ncol = tP ? 4 : 3;
  return (
    <>
      {range(ncol).map((c) => (
        <div key={c} style={{ position: 'absolute', left: colX(c), top: 58, width: CW[c], height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 900, color: C.violet, opacity: ease(f, hdr[c], 10) }}>{heads[c]}</div>
      ))}
      {range(11).map((k) => {
        const o = ease(f, tK[k], 8);
        const gr = 1 - 0.65 * ease(f, k === 5 ? grey : NEVER, 12);
        const pulse = Math.max(0, ...flash.filter(([r]) => r === k).map(([, t]) => Math.sin(Math.min(1, Math.max(0, (f - t) / 40)) * Math.PI)));
        const tn = Math.max(0, ...tint.filter(([r]) => r === k).map(([, t]) => ease(f, t, 10)));
        const bg = pulse > 0 ? `rgba(245,159,10,${0.1 + 0.3 * pulse})` : tn > 0 ? C.violetSoft : k % 2 ? '#fff' : '#f0f2f8';
        const cell = (c: number, txt: React.ReactNode, vis: number) => (
          <div key={c} style={{ position: 'absolute', left: colX(c), top: RY(k), width: CW[c], height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, opacity: vis }}>{txt}</div>
        );
        return (
          <div key={k} style={{ opacity: o * gr }}>
            <div style={{ position: 'absolute', left: X0, top: RY(k), width: CW.slice(0, ncol).reduce((a, b) => a + b, 0), height: 64, borderRadius: 10, background: bg }} />
            {cell(0, k, 1)}
            {cell(1, GAPS[k], ease(f, tG[k], 8))}
            {cell(2, WAYS[k], ease(f, tW[k], 8))}
            {tP && k >= 6 && cell(3, <span style={{ fontSize: 46 }}>{GAPS[k]} × {WAYS[k]} = <b style={{ color: C.primary }}>{GAPS[k] * WAYS[k]}</b></span>, ease(f, tP[k], 8))}
          </div>
        );
      })}
    </>
  );
};

export const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tK = range(11).map((k) => L(scene, 0, 0.35) + k * 4);
  const tG = range(11).map((k) => L(scene, 2, 0.08) + k * 3);
  const w = [0.15, 0.27, 0.38, 0.5, 0.62, 0.74, 0.8, 0.85, 0.89, 0.93, 0.97];
  const tW = range(11).map((k) => L(scene, 4, w[k]));
  const hdr = [L(scene, 0, 0.3), L(scene, 2, 0.02), L(scene, 3, 0.4)];
  void f;
  return (
    <>
      <Table tK={tK} tG={tG} tW={tW} hdr={hdr} flash={[[0, L(scene, 2, 0.45)], [5, L(scene, 2, 0.78)]]} />
      <Chip x={1180} y={140} color={C.violet} size={52} start={L(scene, 1, 0.05)} end={L(scene, 3, 0.02)}>tails = 10 − k</Chip>
      <TexAt x={1180} y={260} w={700} align="left" size={60} start={L(scene, 2, 0.05)} end={L(scene, 3, 0.02)} tex={'\\text{gap}=|2k-10|'} />
      <Lbl x={1375} y={280} w={900} align="center" size={44} color={C.muted} start={L(scene, 3, 0.0)}>Pascal's triangle, row 10</Lbl>
      <Card x={880} y={350} w={990} start={L(scene, 3, 0.05)} border={C.violet} bg={C.violetSoft} size={56}>{'\u00a0'}</Card>
      {[1, 10, 45, 120, 210, 252].map((v, i) => (
        <Lbl key={i} x={950 + i * 140} y={366} w={140} align="center" size={56} color={C.violet} start={L(scene, 3, 0.12 + i * 0.1)}>{v}</Lbl>
      ))}
      <Lbl x={950 + 6 * 140} y={366} w={140} align="center" size={56} color={C.violet} start={L(scene, 3, 0.8)}>…</Lbl>
      <TexAt x={920} y={680} w={900} align="left" size={56} start={L(scene, 5, 0.25)} tex={'\\text{total}=2^{10}=1024'} />
    </>
  );
};

// ============================================================ the sum
export const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, 0, 1) * 0;
  void z;
  const prodAt: number[] = [NEVER, NEVER, NEVER, NEVER, NEVER, NEVER, L(scene, 3, 0.6), L(scene, 4, 0.6), L(scene, 5, 0.6), L(scene, 6, 0.2), L(scene, 6, 0.7)];
  const arcO = win(f, L(scene, 0, 0.3), L(scene, 2, 0.0));
  const rowMid = (k: number) => RY(k) + 32;
  const br = ease(f, L(scene, 2, 0.25), 14);
  return (
    <>
      <Table tK={range(11).map(() => 0)} tG={range(11).map(() => 0)} tW={range(11).map(() => 0)} tP={prodAt} hdr={[0, 0, 0, L(scene, 3, 0.2)]} grey={L(scene, 1, 0.3)} tint={[[4, L(scene, 0, 0.35)], [6, L(scene, 0, 0.5)]]} />
      <Svg>
        <path d={`M ${colX(3) - 10} ${rowMid(4)} C ${colX(3) + 80} ${rowMid(4)}, ${colX(3) + 80} ${rowMid(6)}, ${colX(3) - 10} ${rowMid(6)}`} stroke={C.violet} strokeWidth={7} fill="none" strokeLinecap="round" opacity={arcO} />
        <path d={`M ${colX(3) + CW[3] + 14} ${RY(6)} h 18 v ${64 * 5} h -18`} stroke={C.primary} strokeWidth={8} fill="none" strokeLinejoin="round" opacity={br} />
      </Svg>
      <Lbl x={colX(3) + 112} y={rowMid(5) - 28} w={190} size={44} color={C.violet} start={L(scene, 0, 0.5)} end={L(scene, 2, 0)}>both 2</Lbl>
      <Lbl x={1290} y={RY(5) + 8} w={600} size={44} color={C.muted} start={L(scene, 1, 0.5)}>5 heads: gap 0 adds 0</Lbl>
      <Lbl x={colX(3) + CW[3] + 60} y={RY(8) - 8} w={560} size={50} color={C.primary} start={L(scene, 2, 0.35)}>this side, then × 2</Lbl>
      <TexAt x={1290} y={140} w={620} align="left" size={52} start={L(scene, 7, 0.35)} tex={'420+480+270'} />
      <TexAt x={1290} y={205} w={620} align="left" size={52} start={L(scene, 7, 0.35)} tex={'+80+10=1260'} />
      <TexAt x={1290} y={300} w={620} align="left" size={72} start={L(scene, 8, 0.35)} tex={'\\times 2 = 2520'} />
    </>
  );
};

// ============================================================ answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const mk = L(scene, 2, 0.85);
  return (
    <>
      <TexAt x={100} y={150} w={1200} align="left" size={72} start={L(scene, 0, 0.55)} tex={'E[D]=\\dfrac{2520}{1024}'} />
      <TexAt x={100} y={360} w={1400} align="left" size={56} start={L(scene, 1, 0.45)} tex={'\\dfrac{2520\\div 8}{1024\\div 8}=\\dfrac{315}{128}'} />
      <TexAt x={100} y={520} w={1200} align="left" size={56} start={L(scene, 2, 0.2)} tex={'\\dfrac{315}{128}<\\dfrac52'} />
      <TexAt x={500} y={570} w={700} align="left" size={52} start={L(scene, 2, 0.35)} tex={'\\text{just under }2\\tfrac12'} />
      <Choices5 x={100} y={705} size={48} gap={18} w={1720} show={() => L(scene, 2, 0.1)} light={() => NEVER} markC={mk} />
      <Answer x={1600} y={300} value="C" start={mk} chime={CHIME} />
    </>
  );
};
void [pop, Tex];
