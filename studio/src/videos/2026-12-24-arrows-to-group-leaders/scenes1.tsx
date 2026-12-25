import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, CHIME, Chip, Choices5, E5, G1, G2, G3, Lbl, NEVER, NumLine, QCard, Svg, TexAt, TICK, win, type Arr, type Disc, DX } from './parts';

const L = at;
const S = -100; // static (already drawn)
export const EF = [1, 2, 1, 2, 2]; // example E: f(k) = EF[k-1]
export const eArrows = (t: (k: number) => number, extra?: (k: number) => Partial<Arr>): Arr[] => EF.map((b, i) => ({ a: i + 1, b, t: t(i + 1), ...(extra ? extra(i + 1) : {}) }));

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const pulse = 1 + 0.07 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(scene, 1, 0.45)) / 40)));
  const ring = ease(f, L(scene, 1, 0.45), 8) * (1 - ease(f, L(scene, 1, 0.45) + 40, 8));
  const rule = (y: number, tex: string, k = 1, hi = 0) => (
    <div style={{ position: 'absolute', left: 1060, top: y, background: '#fff', border: `5px solid ${hi > 0 ? C.violet : C.line}`, borderRadius: 24, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `scale(${k})`, transformOrigin: 'left center' }}>
      <Tex tex={tex} size={64} />
    </div>
  );
  return (
    <>
      <Svg><NumLine g={E5} /></Svg>
      <Lbl x={1060} y={150} size={44} color={C.muted} start={0}>Two rules</Lbl>
      {rule(220, 'f(x)\\le x')}
      {rule(380, 'f(f(x))=f(x)', pulse, ring)}
      <TexAt x={560} y={700} w={1000} size={72} start={L(scene, 0, 0.3)} end={l1} tex={'1\\times2\\times3\\times4\\times5=\\color{#ef4343}{120\\,?}'} />
      <TexAt x={560} y={700} w={1000} size={72} start={l1} tex={'1\\times2\\times3\\times4\\times5=\\color{#ef4343}{\\cancel{120}}'} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [L(scene, 2, 0.1), L(scene, 2, 0.4), L(scene, 2, 0.7), L(scene, 3, 0.1), L(scene, 3, 0.55)];
  return (
    <>
      <QCard x={100} y={100} w={1720} m1={L(scene, 1, 0.12)} m2={L(scene, 1, 0.55)} />
      <Choices5 x={100} y={470} show={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.1);
  const cx = (k: number) => 360 + k * 150;
  return (
    <>
      <Lbl x={100} y={170} size={52} color={C.muted} start={t0}>input x</Lbl>
      <Lbl x={100} y={300} size={52} color={C.muted} start={t0}>output f(x)</Lbl>
      {range(5).map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: cx(k) + 150, top: 150, width: 120, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, t0 + k * 3, 10) }}>{k + 1}</div>
          <div style={{ position: 'absolute', left: cx(k) + 150, top: 280, width: 120, height: 96, boxSizing: 'border-box', border: `5px dashed ${C.violet}`, borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.violet, opacity: ease(f, t0 + 6 + k * 3, 10) }}>?</div>
        </div>
      ))}
      <Lbl x={870} y={390} w={700} align="center" size={48} color={C.violet} start={L(scene, 0, 0.55)}>one output each</Lbl>
      <Chip x={100} y={470} color={C.violet} size={56} tex={'f(x)\\le x'} start={L(scene, 1, 0.1)} />
      <Lbl x={500} y={482} size={50} start={L(scene, 1, 0.3)}>output never bigger than input</Lbl>
      <Chip x={100} y={590} color={C.violet} size={56} tex={'f(f(x))=f(x)'} start={L(scene, 2, 0.1)} />
      <Lbl x={720} y={602} size={50} start={L(scene, 2, 0.3)}>twice = once</Lbl>
      <Chip x={100} y={710} color={C.primary} solid size={52} start={L(scene, 2, 0.6)}>Count the functions</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1200} size={44} />
    <Choices5 x={100} y={470} w={1200} size={54} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-arrows
export const SolArrows: SceneComponent = ({ scene }) => {
  const tt = (k: number) => L(scene, 0, 0.12 + 0.17 * (k - 1));
  const left = L(scene, 1, 0.2);
  const stay = L(scene, 1, 0.6);
  const arrows = eArrows(tt, (k) => ({ glow: EF[k - 1] === k ? stay : left, gc: EF[k - 1] === k ? G2 : G1 }));
  return (
    <>
      <Svg><NumLine g={E5} arrows={arrows} /></Svg>
      {EF.map((v, i) => (
        <TexAt key={i} x={1100} y={140 + i * 84} w={420} align="left" size={56} start={tt(i + 1) + 6} tex={`f(${i + 1})=${v}`} />
      ))}
      {EF.map((v, i) => (
        <Lbl key={i} x={1400} y={148 + i * 84} size={46} color={v === i + 1 ? G2 : G1} start={v === i + 1 ? stay : left}>{v === i + 1 ? 'itself' : 'left'}</Lbl>
      ))}
    </>
  );
};

// ============================================================ sol1-key
export const SolKey: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const un = ease(f, L(scene, 3, 0), 14);
  const dim = 0.22 + 0.78 * un;
  const l2 = L(scene, 2, 0.3);
  const l3 = L(scene, 3, 0.1);
  const discs: Disc[] = [
    { op: dim, lead: L(scene, 3, 0.35) },
    { lead: l2 },
    { op: dim },
    {},
    { op: dim },
  ];
  const hl = L(scene, 3, 0.6);
  discs[0].halo = hl;
  discs[1].halo = hl;
  const arrows: Arr[] = [
    { a: 4, b: 2, t: L(scene, 0, 0.1) },
    { a: 2, b: 2, t: L(scene, 2, 0.1) },
    { a: 3, b: 1, t: l3 },
    { a: 5, b: 2, t: l3 + 8 },
    { a: 1, b: 1, t: L(scene, 3, 0.3) },
  ];
  return (
    <>
      <Svg><NumLine g={E5} discs={discs} arrows={arrows} /></Svg>
      <Lbl x={DX(E5, 2)} y={662} w={160} align="center" size={40} color={C.primary} start={L(scene, 2, 0.55)}>leader</Lbl>
      <TexAt x={1060} y={140} w={800} align="left" size={60} start={L(scene, 0, 0.35)} tex={'f(4)=2'} />
      <TexAt x={1060} y={240} w={800} align="left" size={60} start={L(scene, 1, 0.1)} tex={'f(f(4))=f(2)'} />
      <TexAt x={1060} y={340} w={800} align="left" size={60} start={L(scene, 1, 0.55)} tex={'f(f(4))=f(4)=2'} />
      <TexAt x={1060} y={460} w={800} align="left" size={60} color={C.primary} start={L(scene, 2, 0.3)} tex={'f(2)=2'} />
      <Card x={1060} y={600} w={800} border={C.primary} size={44} start={L(scene, 3, 0.45)}><Tex tex={'f(x)=y\\Rightarrow f(y)=y'} size={56} /></Card>
    </>
  );
};

// ============================================================ sol1-groups
const NEW_G: (string | undefined)[] = [G3, G1, G2, G1, G2]; // {1},{2,4},{3,5}
const OLD_G: (string | undefined)[] = [G1, G2, G1, G2, G2]; // {1,3},{2,4,5}
export const SolGroups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ph2 = f >= L(scene, 2, 0);
  const cl = L(scene, 2, 0);
  const lead3 = [L(scene, 3, 0.1), L(scene, 3, 0.3), L(scene, 3, 0.5)];
  const discs: Disc[] = range(5).map((i) => (ph2 ? { tint: NEW_G[i], lead: i < 3 ? lead3[i] : undefined } : { tint: OLD_G[i], lead: i < 2 ? S : undefined, circ: i < 2 ? L(scene, 1, 0.3) : undefined }));
  const arrows: Arr[] = ph2
    ? [
        { a: 1, b: 1, t: lead3[0], col: G3 },
        { a: 2, b: 2, t: lead3[1], col: G1 },
        { a: 3, b: 3, t: lead3[2], col: G2 },
        { a: 4, b: 2, t: L(scene, 3, 0.68), col: G1 },
        { a: 5, b: 3, t: L(scene, 3, 0.84), col: G2 },
      ]
    : eArrows(() => S, () => ({ out: cl }));
  const chip = (txt: string, x: number, col: string, start: number, end?: number) => <Chip key={txt + start} x={x} y={725} center color={col} size={52} tex={txt} start={start} end={end} />;
  return (
    <>
      <Svg><NumLine g={E5} discs={discs} arrows={arrows} /></Svg>
      {chip('\\{1,3\\}', 330, G1, L(scene, 0, 0.3), cl)}
      {chip('\\{2,4,5\\}', 720, G2, L(scene, 0, 0.45), cl)}
      {chip('\\{1\\}', 200, G3, L(scene, 2, 0.45))}
      {chip('\\{2,4\\}', 500, G1, L(scene, 2, 0.6))}
      {chip('\\{3,5\\}', 820, G2, L(scene, 2, 0.75))}
      <Card x={1060} y={200} w={820} border={C.violet} size={50} start={L(scene, 1, 0.5)} end={cl}>each leader is the smallest in its group</Card>
      <Card x={1060} y={200} w={820} border={C.primary} start={L(scene, 4, 0.2)}><Tex tex={'\\text{1 split}\\leftrightarrow\\text{1 function}'} size={56} /></Card>
      <Chip x={1060} y={360} color={C.primary} solid size={52} start={L(scene, 4, 0.55)}>Count the splits</Chip>
    </>
  );
};

// ============================================================ sol1-list
const RY = (k: number) => 122 + 81 * k;
const ROWS: { size: string; how: string | null; howTex?: string; ways: number; ex: string }[] = [
  { size: '5', how: 'all together', ways: 1, ex: '\\{1,2,3,4,5\\}' },
  { size: '4+1', how: 'pick who is alone', ways: 5, ex: '\\{1,2,3,4\\},\\{5\\}' },
  { size: '3+2', how: null, howTex: '5\\times4\\div2', ways: 10, ex: '\\{1,2,3\\},\\{4,5\\}' },
  { size: '3+1+1', how: null, howTex: '5\\times4\\div2', ways: 10, ex: '\\{1,2,3\\},\\{4\\},\\{5\\}' },
  { size: '2+2+1', how: null, howTex: '5\\times3', ways: 15, ex: '\\{5\\}\\;\\;12|34,\\;13|24,\\;14|23' },
  { size: '2+1+1+1', how: 'pick the pair', ways: 10, ex: '\\{1,2\\},\\{3\\},\\{4\\},\\{5\\}' },
  { size: '1+1+1+1+1', how: 'all alone', ways: 1, ex: '\\{1\\},\\{2\\},\\{3\\},\\{4\\},\\{5\\}' },
];
export const SolList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [L(scene, 0, 0.3), L(scene, 1, 0.1), L(scene, 2, 0.1), L(scene, 3, 0.1), L(scene, 4, 0.1), L(scene, 6, 0.0), L(scene, 6, 0.55)];
  const howT = [t[0] + 8, t[1] + 8, L(scene, 2, 0.45), L(scene, 3, 0.5), L(scene, 4, 0.35), t[5] + 8, t[6] + 8];
  const waysT = [t[0] + 14, L(scene, 1, 0.7), L(scene, 2, 0.8), L(scene, 3, 0.8), L(scene, 5, 0.75), L(scene, 6, 0.3), L(scene, 6, 0.9)];
  const terms = [1, 5, 10, 10, 15, 10, 1];
  const tm = [0.15, 0.28, 0.4, 0.5, 0.62, 0.77, 0.9].map((p) => L(scene, 7, p));
  const mk = L(scene, 8, 1);
  return (
    <>
      <Lbl x={930} y={72} w={200} size={34} color={C.muted} start={t[0]}>ways</Lbl>
      <Lbl x={1070} y={72} w={500} size={34} color={C.muted} start={t[0]}>one example split</Lbl>
      {ROWS.map((r, k) => {
        const o = ease(f, t[k], 10);
        const o2 = ease(f, howT[k], 10);
        const o3 = ease(f, waysT[k], 10);
        const live = k === 4 && f < L(scene, 5, 0.1);
        return (
          <div key={k} style={{ opacity: o }}>
            <div style={{ position: 'absolute', left: 80, top: RY(k), width: 1780, height: 76, borderRadius: 12, background: k % 2 ? '#fff' : '#eef0f7' }} />
            <div style={{ position: 'absolute', left: 100, top: RY(k) + 6, width: 380, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800 }}><Tex tex={r.size} size={48} /></div>
            <div style={{ position: 'absolute', left: 580, top: RY(k) + 8, width: 380, fontSize: 42, fontWeight: 700, color: C.violet, opacity: o2, whiteSpace: 'nowrap' }}>
              {r.how ?? <Tex tex={live ? '5\\times ?' : r.howTex ?? ''} size={54} />}
            </div>
            <div style={{ position: 'absolute', left: 930, top: RY(k) + 4, width: 110, textAlign: 'center', fontSize: 62, fontWeight: 900, color: C.primary, opacity: o3 }}>{r.ways}</div>
            <div style={{ position: 'absolute', left: 1070, top: RY(k) + 6, opacity: ease(f, k === 4 ? t[4] + 6 : t[k] + 6, 10), whiteSpace: 'nowrap' }}>
              <Tex tex={k === 4 && live ? '\\{5\\}' : r.ex} size={50} />
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 100, top: 700, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        {terms.map((v, i) => (
          <span key={i} style={{ opacity: ease(f, tm[i], 8), color: ease(f, tm[i], 8) > 0.5 && f < tm[i] + 20 ? C.amber : C.ink }}>
            <Tex tex={`${i ? '+' : ''}${v}`} size={68} />
          </span>
        ))}
        <span style={{ opacity: ease(f, L(scene, 8, 0.25), 10), marginLeft: 12, color: C.primary }}><Tex tex={'=52'} size={84} /></span>
      </div>
      <Answer x={1770} y={790} value="C" start={mk} chime={CHIME} />
    </>
  );
};
void [win, NEVER, TexAt, Card];
