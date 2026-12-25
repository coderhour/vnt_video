import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, CHIME, Choices5, Chip, FL, Graph, GR, Lbl, Mk, NEVER, PU, QCard, RD, Svg, TexAt, tc, TICK, win } from './parts';

const L = at;
const EQ = `${tc(GR, FL('x^2'))}=${tc(PU, '4x-3')}`;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={960} y={150} w={1500} size={120} start={0} tex={EQ} />
    <Lbl x={960} y={360} w={1200} align="center" size={64} start={0}>Sum of all x?</Lbl>
    <Chip x={800} y={500} color={RD} size={84} start={L(scene, 0, 0.12)} strike={L(scene, 0, 0.42)}>4?</Chip>
    {[0, 1, 2].map((k) => <Chip key={k} x={470 + k * 330} y={690} color={C.muted} size={60} start={L(scene, 0, 0.78 + k * 0.05)}>x = ?</Chip>)}
    <Lbl x={1500} y={690} w={200} size={80} color={C.muted} start={L(scene, 0, 0.93)}>…</Lbl>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1720} />
    <Choices5 x={100} y={450} show={() => 0} />
    <TexAt x={100} y={660} w={1720} align="left" size={56} start={L(scene, 1, 0.25)} tex={`\\lfloor y\\rfloor=\\text{greatest whole number}\\le y`} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (v: number) => 500 + (v - 2) * 900;
  return (
    <>
      <TexAt x={100} y={125} w={1700} align="left" size={64} start={L(scene, 0, 0.1)} tex={`x=\\dfrac32:\\ \\ \\left(\\dfrac32\\right)^2=\\dfrac94,\\ \\ ${tc(GR, FL('\\dfrac94') + '=2')}`} />
      <Svg>
        <g opacity={ease(f, L(scene, 0, 0.45), 12)}>
          <line x1={X(2)} y1={480} x2={X(3)} y2={480} stroke={C.muted} strokeWidth={6} />
          {[2, 2.25, 2.5, 2.75, 3].map((v) => <line key={v} x1={X(v)} y1={468} x2={X(v)} y2={492} stroke={C.muted} strokeWidth={4} />)}
          <circle cx={X(2.25)} cy={480} r={13} fill={C.ink} />
        </g>
        <g opacity={ease(f, L(scene, 0, 0.8), 12)}>
          <path d={`M ${X(2.25)} 440 Q ${X(2.12)} 410 ${X(2)} 440`} stroke={GR} strokeWidth={6} fill="none" />
          <circle cx={X(2)} cy={480} r={15} fill={GR} />
        </g>
      </Svg>
      <TexAt x={X(2.25) + 50} y={372} w={200} size={56} start={L(scene, 0, 0.45)} tex={'9/4'} />
      <Lbl x={X(2)} y={510} w={100} align="center" size={48} color={C.muted} start={L(scene, 0, 0.45)}>2</Lbl>
      <Lbl x={X(3)} y={510} w={100} align="center" size={48} color={C.muted} start={L(scene, 0, 0.45)}>3</Lbl>
      <TexAt x={100} y={590} w={1200} align="left" size={64} start={L(scene, 1, 0.3)} tex={`${tc(PU, '4\\cdot\\dfrac32-3=3')}\\quad\\Rightarrow\\quad ${tc(RD, '2\\ne3')}`} />
      <Mk x={1250} y={620} ok={false} start={L(scene, 1, 0.75)} />
      <Card x={1000} y={720} w={850} start={L(scene, 2, 0.3)} border={C.primary} bg={C.primarySoft} size={48}>find every matching x, then add</Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1250} size={46} />
    <Choices5 x={100} y={460} w={1250} size={58} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1640} y={480} tick={TICK} />
  </>
);

// ============================================================ sol1-name
const Q = `${tc(GR, FL('\\dfrac{m^2}{16}'))}=${tc(PU, 'm-3')}`;
const QS = `${tc(GR, FL('m^2/16'))}=${tc(PU, 'm-3')}`;
export const SolName: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (v: number) => 360 + v * 300;
  return (
    <>
      <TexAt x={960} y={50} w={1500} size={72} start={0} tex={EQ} />
      <Chip x={600} y={165} color={GR} size={44} start={L(scene, 0, 0.35)}>whole</Chip>
      <Chip x={1080} y={165} color={PU} size={44} start={L(scene, 0, 0.7)}>whole</Chip>
      <TexAt x={960} y={250} w={1400} size={64} start={L(scene, 1, 0.05)} tex={`4x-3+3\\ \\Rightarrow\\ ${tc(PU, '4x')}\\text{ is whole}`} />
      <TexAt x={1500} y={250} w={400} align="left" size={64} start={L(scene, 1, 0.65)} tex={`${tc(PU, 'm')}=4x`} />
      <TexAt x={1500} y={370} w={400} align="left" size={64} start={L(scene, 2, 0.05)} tex={'x=\\dfrac m4'} />
      <Svg>
        <g opacity={ease(f, L(scene, 2, 0.35), 12)}>
          <line x1={X(0)} y1={730} x2={X(4)} y2={730} stroke={C.muted} strokeWidth={6} />
          {range(17).map((k) => <line key={k} x1={X(k / 4)} y1={730 - (k % 4 === 0 ? 20 : 12)} x2={X(k / 4)} y2={730 + (k % 4 === 0 ? 20 : 12)} stroke={C.muted} strokeWidth={k % 4 === 0 ? 5 : 3} />)}
          {range(5).map((k) => <text key={k} x={X(k)} y={795} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{k}</text>)}
        </g>
      </Svg>
      <Lbl x={X(0.5)} y={660} w={700} align="center" size={44} color={C.muted} start={L(scene, 2, 0.6)}>quarters</Lbl>
      <TexAt x={960} y={400} w={1500} size={64} start={L(scene, 3, 0.35)} tex={Q} />
    </>
  );
};

// ============================================================ the table
const RV = (m: number) => ({ q: Math.floor((m * m) / 16), need: m - 3, ok: Math.floor((m * m) / 16) === m - 3 });
const CW = [90, 240, 120, 210, 170];
const bx = (m: number) => (m <= 8 ? 30 : 970);
const colX = (m: number, c: number) => bx(m) + CW.slice(0, c).reduce((a, b) => a + b, 0);
const ry = (m: number) => 180 + 106 * ((m - 3) % 6);
type T5 = [number, number, number, number, number];
const Table: React.FC<{ t: Record<number, T5>; tag?: boolean }> = ({ t, tag }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TexAt x={1000} y={16} w={1000} size={60} start={0} tex={QS} />
      {[3, 9].map((m0) => (
        <div key={m0}>
          {['m', 'm²/16', 'floor', 'm − 3'].map((h, c) => (
            <div key={c} style={{ position: 'absolute', left: colX(m0, c), top: 120, width: CW[c], textAlign: 'center', fontSize: 48, fontWeight: 900, color: c === 2 ? GR : c === 3 ? PU : C.muted, whiteSpace: 'nowrap' }}>{h}</div>
          ))}
        </div>
      ))}
      {range(12).map((i) => {
        const m = i + 3;
        const tt = t[m];
        if (!tt) return null;
        const r = RV(m);
        const o = ease(f, tt[0], 8);
        const cell = (c: number, node: React.ReactNode, at0: number) => (
          <div key={c} style={{ position: 'absolute', left: colX(m, c), top: ry(m), width: CW[c], height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, opacity: ease(f, at0, 8) }}>{node}</div>
        );
        const lit = ease(f, tt[4], 10);
        return (
          <div key={m} style={{ opacity: o }}>
            <div style={{ position: 'absolute', left: bx(m), top: ry(m), width: 920, height: 100, borderRadius: 12, background: r.ok && lit > 0 ? 'rgba(33,196,93,0.18)' : m % 2 ? '#fff' : '#eef0f7' }} />
            {cell(0, m, tt[0])}
            {cell(1, <Tex tex={`${m * m}/16`} size={52} />, tt[1])}
            {cell(2, <span style={{ color: GR }}>{r.q}</span>, tt[2])}
            {cell(3, <span style={{ color: PU }}>{r.need}</span>, tt[3])}
            <Mk x={colX(m, 4) + 4} y={ry(m) + 22} ok={r.ok} start={tt[4]} size={56} />
            {tag && m >= 6 && m <= 11 && <div style={{ position: 'absolute', left: colX(m, 4) + 76, top: ry(m) + 26, fontSize: 44, fontWeight: 900, color: RD, whiteSpace: 'nowrap', opacity: ease(f, tt[4] + 4, 8) }}>1 short</div>}
          </div>
        );
      })}
    </>
  );
};
const NEVER5: T5 = [NEVER, NEVER, NEVER, NEVER, NEVER];
void NEVER5;
const ALL: T5 = [0, 0, 0, 0, 0];
const row = (s: any, i: number, a: number[]): T5 => a.map((p) => L(s, i, p)) as T5;

export const SolLow: SceneComponent = ({ scene }) => {
  const t: Record<number, T5> = {
    3: [L(scene, 0, 0.55), L(scene, 1, 0.0), L(scene, 1, 0.3), L(scene, 1, 0.6), L(scene, 1, 0.9)],
    4: row(scene, 2, [0.0, 0.3, 0.5, 0.75, 0.92]),
    5: row(scene, 3, [0.0, 0.3, 0.55, 0.75, 0.92]),
  };
  return (
    <>
      <Table t={t} />
      <TexAt x={1030} y={200} w={800} align="left" size={60} start={L(scene, 0, 0.15)} end={L(scene, 1, 0.0)} tex={'\\dfrac{m^2}{16}\\ge0'} />
      <TexAt x={1030} y={360} w={800} align="left" size={60} start={L(scene, 0, 0.45)} end={L(scene, 1, 0.0)} tex={'m-3\\ge0'} />
      <TexAt x={1030} y={470} w={800} align="left" size={64} start={L(scene, 0, 0.75)} end={L(scene, 1, 0.0)} tex={tc(PU, 'm\\ge3')} />
    </>
  );
};

export const SolHigh: SceneComponent = ({ scene }) => {
  const t: Record<number, T5> = { 3: ALL, 4: ALL, 5: ALL };
  range(6).forEach((i) => {
    const s = L(scene, 0, 0.04 + i * 0.14);
    t[6 + i] = [s, s + 4, s + 8, s + 12, s + 16];
  });
  t[12] = row(scene, 1, [0.05, 0.2, 0.4, 0.62, 0.9]);
  t[13] = row(scene, 2, [0.05, 0.2, 0.5, 0.72, 0.92]);
  t[14] = row(scene, 3, [0.05, 0.2, 0.45, 0.75, 0.92]);
  return <Table t={t} tag />;
};

// ============================================================ stop
export const SolStop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 100;
  const x0 = 120;
  return (
    <>
      <TexAt x={960} y={22} w={1500} size={64} start={0} tex={QS} />
      <TexAt x={x0} y={125} w={700} align="left" size={56} start={0} tex={tc(PU, 'm-3=11')} />
      <TexAt x={x0} y={268} w={1000} align="left" size={56} start={0} tex={tc(GR, 'm^2/16=196/16=12\\dfrac14')} />
      <Svg>
        <rect x={x0} y={205} width={11 * U} height={60} rx={10} fill={PU} />
        <rect x={x0} y={415} width={12.25 * U} height={60} rx={10} fill={GR} />
        <rect x={x0 + 11 * U} y={205} width={U} height={60} rx={10} fill="none" stroke={PU} strokeWidth={5} strokeDasharray="14 10" opacity={win(f, L(scene, 0, 0.5))} />
        <g opacity={win(f, L(scene, 1, 0.25))}>
          <line x1={x0 + 11 * U} y1={270} x2={x0 + 11 * U} y2={475} stroke={RD} strokeWidth={3} strokeDasharray="8 8" />
          <path d={`M ${x0 + 11 * U} 505 v 20 H ${x0 + 12.25 * U} v -20`} stroke={RD} strokeWidth={6} fill="none" strokeLinejoin="round" />
        </g>
        <rect x={x0 + 12.25 * U} y={415} width={(29 / 16) * U} height={60} rx={10} fill="none" stroke={GR} strokeWidth={5} strokeDasharray="14 10" opacity={win(f, L(scene, 2, 0.25))} />
      </Svg>
      <Lbl x={x0 + 11 * U} y={130} w={U} align="center" size={48} color={PU} start={L(scene, 0, 0.5)}>+1</Lbl>
      <TexAt x={x0 + 11.6 * U} y={535} w={300} size={56} start={L(scene, 1, 0.3)} tex={tc(RD, '1\\dfrac14')} />
      <Lbl x={x0 + 13.3 * U} y={545} w={500} size={44} color={RD} start={L(scene, 1, 0.55)}>more than one</Lbl>
      <TexAt x={x0 + 14.2 * U} y={340} w={400} size={52} start={L(scene, 2, 0.25)} tex={tc(GR, '+29/16')} />
      <TexAt x={x0} y={690} w={1500} align="left" size={56} start={L(scene, 2, 0.5)} tex={`14\\to15:\\ 225/16-196/16=29/16>1`} />
      <Lbl x={x0} y={775} w={900} size={44} color={C.muted} start={L(scene, 2, 0.7)}>later steps add even more</Lbl>
      <Chip x={1400} y={690} color={RD} size={52} solid start={L(scene, 2, 0.85)}>no more matches</Chip>
    </>
  );
};

// ============================================================ sum
export const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, L(scene, 2, 0.05), 30);
  const ox = 130, oy = 705, ux = 290, uy = 46;
  const X = (x: number) => ox + x * ux;
  const Y = (y: number) => oy - y * uy;
  const ms = [3, 4, 12, 13];
  const xs = ['\\dfrac34', '1', '3', '3\\dfrac14'];
  const xt = [0.3, 0.52, 0.7, 0.9];
  const hits: [number, number][] = [[0.75, 0], [1, 1], [3, 9], [3.25, 10]];
  const hv = ease(f, L(scene, 2, 0.6), 12);
  return (
    <>
      <TexAt x={100} y={250} w={1100} align="left" size={64} start={0} end={L(scene, 2, 0.0)} tex={Q} />
      {ms.map((m, i) => { const yy = [105, 250, 345, 445][i]; return (
        <div key={m}>
          <TexAt x={1330} y={yy} w={330} align="left" size={60} start={L(scene, 0, 0.3 + i * 0.12)} tex={`${m}\\xrightarrow{\\ \\div4\\ }`} />
          <TexAt x={1700} y={yy} w={180} align="left" size={60} start={L(scene, 1, xt[i])} tex={tc(PU, xs[i])} />
        </div>
      ); })}
      <Svg>
        <g opacity={g}>
          <Graph ox={ox} oy={oy} ux={ux} uy={uy} xmax={3.6} ymin={-3} ymax={12} dots={[]} progress={g} lineProg={g} />
        </g>
        <g opacity={hv}>
          {hits.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r={11} fill={C.ink} stroke="#fff" strokeWidth={3} />)}
        </g>
      </Svg>
      <TexAt x={X(0.75) + 45} y={Y(0) + 12} w={100} size={48} start={L(scene, 2, 0.6)} tex={'\\dfrac34'} />
      <TexAt x={X(1) - 60} y={Y(1) - 100} w={100} size={48} start={L(scene, 2, 0.65)} tex={'1'} />
      <TexAt x={X(3) - 70} y={Y(9) - 90} w={100} size={48} start={L(scene, 2, 0.7)} tex={'3'} />
      <TexAt x={X(3.25) + 55} y={Y(10) + 30} w={120} size={48} start={L(scene, 2, 0.75)} tex={'3\\dfrac14'} />
      <TexAt x={1330} y={585} w={560} align="left" size={56} start={L(scene, 3, 0.1)} tex={tc(PU, '\\dfrac34+3\\dfrac14=4')} />
      <TexAt x={1330} y={705} w={300} align="left" size={56} start={L(scene, 3, 0.6)} tex={tc(GR, '1+3=4')} />
      <TexAt x={1330} y={805} w={400} align="left" size={60} start={L(scene, 4, 0.4)} tex={'4+4=8'} />
      <Answer x={420} y={270} value="D" start={L(scene, 4, 0.98)} chime={CHIME} />
    </>
  );
};
void [Mk, Card, ease];
