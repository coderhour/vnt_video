import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer } from '../../lib/ui';
import { Card, CHIME, Chime, Chip, GRN, MUTED, RED, SLUG, TICK, Tick, Txt, TexRow, VIO } from './kit';
import { Brace, Choices, RowLabel, TH, TW, Tiles, X0, Y1, Y2, plan, type TS } from './parts';

export { SLUG };

const L = at;
const CELL = 80;
const BX = 300; // work-bar left edge

const Ann = (t: string) => <span style={{ color: GRN }}>{t}</span>;
const Ben = (t: string) => <span style={{ color: VIO }}>{t}</span>;

/** Both plan rows (time tiles), with optional braces, labels and "job done" ticks. */
const Rows: React.FC<{ s1?: number; s2?: number; braces?: number; braces2?: number; braceEnd?: number; done?: number; doneEnd?: number; labels?: boolean; mod?: (r: 1 | 2, i: number, t: TS) => TS }> = ({ s1 = 0, s2 = 14, braces, braces2 = braces, braceEnd, done, doneEnd, labels = true, mod = (_r, _i, t) => t }) => {
  const r1 = plan(X0, Y1, TW, 3, 6, s1).map((t, i) => mod(1, i, t));
  const r2 = plan(X0, Y2, TW, 5, 2, s2).map((t, i) => mod(2, i, t));
  const bt = (y: number, a: number, b: number, e = braces) => (
    <>
      <Brace x={X0 + (a * TW) / 2 + 0} y={y} w={a * TW - 16} text={`${a} h`} color={GRN} start={e ?? 0} end={braceEnd} />
      <Brace x={X0 + a * TW + (b * TW) / 2} y={y} w={b * TW - 16} text={`${b} h`} color={VIO} start={e ?? 0} end={braceEnd} />
    </>
  );
  return (
    <>
      {labels && <RowLabel y={Y1} text="Plan 1" start={s1} />}
      {labels && <RowLabel y={Y2} text="Plan 2" start={s2} />}
      <Tiles specs={r1} />
      <Tiles specs={r2} />
      {braces !== undefined && (
        <>
          {bt(Y1 + TH + 10, 3, 6)}
          {bt(Y2 + TH + 10, 5, 2, braces2)}
        </>
      )}
      {done !== undefined && (
        <>
          <Tick x={X0 + 9 * TW + 16} y={Y1 + 10} start={done} end={doneEnd} />
          <Txt x={X0 + 9 * TW + 92} y={Y1 + 14} start={done} end={doneEnd} size={40} color={GRN}>job done</Txt>
          <Tick x={X0 + 7 * TW + 16} y={Y2 + 10} start={done + 10} end={doneEnd} />
          <Txt x={X0 + 7 * TW + 92} y={Y2 + 14} start={done + 10} end={doneEnd} size={40} color={GRN}>job done</Txt>
        </>
      )}
    </>
  );
};

const Pair: React.FC<{ x: number; y: number; start: number; end?: number; mid?: string; a?: string; b?: string }> = ({ x, y, start, end, mid, a = 'Ann', b = 'Ben' }) => (
  <>
    <Chip x={x} y={y} start={start} end={end} color={GRN} solid size={48}>{a}</Chip>
    {mid && <Txt x={x + 190} y={y - 6} start={start + 6} end={end} size={80} color={MUTED}>{mid}</Txt>}
    <Chip x={x + (mid ? 290 : 190)} y={y} start={start + 4} end={end} color={VIO} solid size={48}>{b}</Chip>
  </>
);

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Rows s1={0} s2={20} labels={false} />
    <Pair x={560} y={560} start={L(scene, 0, 0.55)} mid="?" />
  </>
);

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Pair x={X0} y={520} start={0} />
    <Txt x={X0 + 440} y={528} start={L(scene, 1, 0.55)} size={50} color={MUTED}>steady rates</Txt>
    <RowLabel y={Y1} text="Plan 1" start={L(scene, 2, 0.1)} />
    <RowLabel y={Y2} text="Plan 2" start={L(scene, 3, 0.1)} />
    <Rows s1={0} s2={0} labels={false} braces={L(scene, 2, 0.45)} braces2={L(scene, 3, 0.45)} />
    <Txt x={1340} y={340} start={L(scene, 3, 0.55)} size={38} color={MUTED}>tiles = time, not work</Txt>
    <Txt x={X0} y={625} start={L(scene, 4, 0.2)} size={60}>together = <span style={{ color: C.violet }}>? hours</span></Txt>
    <Choices x={X0} y={715} start={L(scene, 5, 0.25)} step={10} />
  </>
);

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Rows s1={0} s2={0} braces={0} done={2} />
    <Chip x={1340} y={268} start={L(scene, 0, 0.3)} color={C.blue} size={44}>= same job =</Chip>
    <Chip x={X0} y={560} start={L(scene, 1, 0.1)} color={GRN} solid size={48}>Ann</Chip>
    <Txt x={X0 + 190} y={548} start={L(scene, 1, 0.3)} size={80} color={MUTED}>?</Txt>
    <Chip x={X0 + 290} y={560} start={L(scene, 1, 0.5)} color={VIO} solid size={48}>Ben</Chip>
    <Txt x={X0} y={675} start={L(scene, 1, 0.55)} size={48} color={MUTED}>who is faster? how much faster?</Txt>
  </>
);

// ================================================================ pause 1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Rows s1={0} s2={0} braces={0} />
    <Pair x={X0 + 560} y={550} start={0} />
    <Txt x={X0} y={560} start={4} size={52}>together = <span style={{ color: C.violet }}>? hours</span></Txt>
    <Choices x={X0} y={650} start={8} step={3} />
    <Countdown scene={scene} seconds={5} x={1660} y={430} tick={TICK} />
  </>
);

// ================================================================ sol1-compare
const Compare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lx = X0 + 3 * TW;
  const o = ease(f, L(scene, 0, 0.3), 12);
  return (
    <>
      <Rows
        s1={0}
        s2={0}
        mod={(r, i, t) => {
          if (i < 3) return { ...t, glow: L(scene, 0, 0.4) };
          if (r === 2 && (i === 3 || i === 4)) return { ...t, lift: [L(scene, 1, 0.35), 24] };
          return t;
        }}
      />
      <div style={{ position: 'absolute', left: lx - 2, top: Y1 - 20, height: Y2 + TH + 20 - (Y1 - 20), width: 0, borderLeft: `6px dashed ${C.ink}`, opacity: 0.35 * o }} />
      <Tiles specs={Array.from({ length: 4 }, (_, k) => ({ x: X0 + (7 + k) * TW, y: Y2, w: TW, h: TH, c: VIO, s: L(scene, 2, 0.15 + 0.12 * k), ghost: true }))} />
      <Txt x={X0 + 3 * TW - 60} y={Y2 + TH + 24} start={L(scene, 1, 0.4)} size={52} color={GRN}>Ann: +2 h</Txt>
      <Txt x={X0 + 7 * TW} y={Y2 + TH + 24} start={L(scene, 2, 0.3)} size={52} color={VIO}>Ben: −4 h</Txt>
      <Card x={X0} y={565} w={880} start={L(scene, 3, 0.6)} size={56} color={C.blue}>{Ann('2 Ann hours')} = {Ben('4 Ben hours')}</Card>
      <Card x={X0} y={690} w={880} start={L(scene, 4, 0.5)} size={56} color={C.blue}>{Ann('1 Ann hour')} = {Ben('2 Ben hours')}</Card>
    </>
  );
};

// ================================================================ sol1-trade
const WY = 160;
const Trade: SceneComponent = ({ scene }) => {
  const split = L(scene, 0, 0.45);
  const ann = Array.from({ length: 3 }, (_, i) => ({ x: BX + i * 2 * CELL, y: WY, w: 2 * CELL, h: TH, c: GRN, s: 0, e: split, text: 'Ann' }));
  const cells = Array.from({ length: 12 }, (_, k) => ({ x: BX + k * CELL, y: WY, w: CELL, h: TH, c: VIO, s: k < 6 ? split + 3 * k : 0 }));
  const strip: TS[] = [
    { x: BX, y: 360, w: CELL, h: TH, c: VIO, s: L(scene, 3, 0.3) },
    { x: BX + CELL, y: 360, w: CELL, h: TH, c: VIO, s: L(scene, 3, 0.3) },
    { x: BX + 2 * CELL, y: 360, w: CELL, h: TH, c: VIO, s: L(scene, 3, 0.55) },
  ];
  const row2: TS[] = [
    ...Array.from({ length: 5 }, (_, i) => ({ x: BX + i * 2 * CELL, y: 650, w: 2 * CELL, h: TH, c: GRN, s: L(scene, 7, 0.1 + 0.06 * i), text: 'Ann' })),
    ...Array.from({ length: 2 }, (_, j) => ({ x: BX + 10 * CELL + j * CELL, y: 650, w: CELL, h: TH, c: VIO, s: L(scene, 7, 0.45 + 0.06 * j) })),
  ];
  const f = useCurrentFrame();
  const groups = Array.from({ length: 4 }, (_, k) => (
    <div key={k} style={{ position: 'absolute', left: BX + k * 3 * CELL - 4, top: WY - 10, width: 3 * CELL + 2, height: TH + 20, boxSizing: 'border-box', border: `6px solid ${C.ink}`, borderRadius: 18, opacity: ease(f, L(scene, 5, 0.05 + 0.15 * k), 8) }} />
  ));
  return (
    <>
      <Tiles specs={ann} />
      <Tiles specs={cells} />
      <Brace x={BX + 3 * CELL * 1} y={WY + TH + 10} w={6 * CELL - 16} text="3 × 2 = 6" color={VIO} start={L(scene, 1, 0.2)} end={L(scene, 2, 0.1)} />
      <Brace x={BX + 9 * CELL} y={WY + TH + 10} w={6 * CELL - 16} text="+ 6" color={VIO} start={L(scene, 1, 0.6)} end={L(scene, 2, 0.1)} />
      <Brace x={BX + 6 * CELL} y={WY + TH + 10} w={12 * CELL - 16} text="12 Ben hours" color={C.ink} start={L(scene, 2, 0.5)} end={L(scene, 5, 0)} size={52} />
      {groups}
      <Tiles specs={strip} />
      <Brace x={BX + CELL} y={454} w={2 * CELL - 14} text="Ann" color={GRN} start={L(scene, 3, 0.35)} size={48} />
      <Brace x={BX + 2.5 * CELL} y={454} w={CELL - 14} text="Ben" color={VIO} start={L(scene, 3, 0.6)} size={48} />
      <Txt x={BX + 3 * CELL + 50} y={372} start={L(scene, 3, 0.65)} size={56}>2 + 1 = 3 cells</Txt>
      <TexRow x={BX} y={535} tex="12 \div 3 = ?" size={80} start={L(scene, 4, 0.3)} />
      <Answer x={1620} y={330} value="4" start={L(scene, 5, 0.85)} chime={CHIME} />
      <Txt x={1560} y={460} start={L(scene, 5, 0.55)} size={52} color={C.green}>hours</Txt>
      <Chip x={1330} y={540} start={L(scene, 6, 0.3)} color={C.green} solid size={56}>Choice A</Chip>
      <Tiles specs={row2} />
      <Tick x={BX + 12 * CELL + 16} y={660} start={L(scene, 7, 0.75)} />
      <TexRow x={BX + 12 * CELL + 100} y={655} tex="5 \times 2 + 2 = 12" size={56} start={L(scene, 7, 0.65)} />
    </>
  );
};

// ================================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const benBar: TS[] = Array.from({ length: 12 }, (_, k) => ({ x: BX + k * CELL, y: 170, w: CELL, h: TH, c: VIO, s: L(scene, 1, 0.3) + k, glow: k === 0 ? L(scene, 3, 0.55) : undefined }));
  const annBar: TS[] = Array.from({ length: 6 }, (_, k) => ({ x: BX + k * 2 * CELL, y: 300, w: 2 * CELL, h: TH, c: GRN, s: L(scene, 2, 0.3) + 2 * k, glow: k === 0 ? L(scene, 3, 0.2) : undefined }));
  const quarters: TS[] = Array.from({ length: 4 }, (_, k) => ({ x: BX + k * 3 * CELL, y: 480, w: 3 * CELL, h: 130, c: C.blue, s: L(scene, 5, 0.1 + 0.17 * k) }));
  return (
    <>
      <Card x={BX} y={170} w={1000} start={L(scene, 0, 0.2)} end={L(scene, 1, 0)} size={56} color={C.blue}>Use fractions of the job</Card>
      <Tiles specs={benBar} />
      <Txt x={BX + 12 * CELL + 30} y={180} start={L(scene, 1, 0.5)} size={46} color={VIO}>Ben alone: 12 h</Txt>
      <Tiles specs={annBar} />
      <Txt x={BX + 12 * CELL + 30} y={310} start={L(scene, 2, 0.5)} size={46} color={GRN}>Ann alone: 6 h</Txt>
      <TexRow x={BX} y={440} tex="\text{Ann: } \dfrac{1}{6}" size={76} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} color={GRN} />
      <TexRow x={BX + 600} y={440} tex="\text{Ben: } \dfrac{1}{12}" size={76} start={L(scene, 3, 0.55)} end={L(scene, 4, 0)} color={VIO} />
      <TexRow x={BX} y={402} tex="\dfrac{1}{6} = \dfrac{2}{12}" size={64} start={L(scene, 4, 0.1)} end={L(scene, 5, 0)} color={GRN} />
      <TexRow x={BX} y={590} tex="\dfrac{2}{12} + \dfrac{1}{12} = \dfrac{3}{12} = \dfrac{1}{4}" size={64} start={L(scene, 4, 0.45)} end={L(scene, 5, 0)} />
      <Tiles specs={quarters} />
      {quarters.map((q, k) => <TexRow key={k} x={q.x + q.w / 2 - 22} y={474} tex="\dfrac{1}{4}" size={56} start={q.s + 6} color="#fff" />)}
      <Chip x={BX + 12 * CELL + 30} y={485} start={L(scene, 5, 0.8)} color={C.green} solid size={52}>4 h in all</Chip>
      <Card x={BX} y={640} w={1300} start={L(scene, 6, 0.2)} size={50} color={C.blue}>Know each worker's time alone? Use fractions.</Card>
      <Chime at={L(scene, 5, 0.85)} />
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => (
  <>
    <Rows s1={0} s2={0} labels={false} />
    {/* B: Ann alone */}
    <Chip x={60} y={500} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} color={RED} size={52}>B · 6</Chip>
    <Tiles specs={Array.from({ length: 6 }, (_, i) => ({ x: X0 + i * TW, y: 500, w: TW, h: TH, c: GRN, s: L(scene, 0, 0.12 + 0.03 * i), e: L(scene, 1, 0) }))} />
    <Txt x={X0 + 6 * TW + 30} y={512} start={L(scene, 0, 0.2)} end={L(scene, 1, 0)} size={52} color={GRN}>Ann alone</Txt>
    <Txt x={X0} y={625} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} size={54}>together: less than 6 h</Txt>
    {/* E: Ben alone */}
    <Chip x={60} y={500} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} color={RED} size={52}>E · 12</Chip>
    <Tiles specs={Array.from({ length: 12 }, (_, i) => ({ x: X0 + i * TW, y: 500, w: TW, h: TH, c: VIO, s: L(scene, 1, 0.12 + 0.03 * i), e: L(scene, 2, 0) }))} />
    <Txt x={X0 + 12 * TW + 24} y={512} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} size={52} color={VIO}>Ben alone</Txt>
    {/* D, C: totals of each plan */}
    <Card x={1300} y={Y1 - 6} w={480} start={L(scene, 2, 0.5)} size={50} color={RED}>D · 9 = 3 + 6</Card>
    <Card x={1100} y={Y2 - 6} w={480} start={L(scene, 3, 0.5)} size={50} color={RED}>C · 7 = 5 + 2</Card>
    {/* one at a time vs side by side */}
    <Tiles specs={[
      { x: 330, y: 520, w: 80, h: TH, c: GRN, s: L(scene, 4, 0.1) }, { x: 410, y: 520, w: 80, h: TH, c: GRN, s: L(scene, 4, 0.12) },
      { x: 490, y: 520, w: 80, h: TH, c: VIO, s: L(scene, 4, 0.2) }, { x: 570, y: 520, w: 80, h: TH, c: VIO, s: L(scene, 4, 0.22) },
      { x: 1000, y: 520, w: 80, h: TH, c: GRN, s: L(scene, 4, 0.55) }, { x: 1080, y: 520, w: 80, h: TH, c: GRN, s: L(scene, 4, 0.57) },
      { x: 1000, y: 616, w: 80, h: TH, c: VIO, s: L(scene, 4, 0.6) }, { x: 1080, y: 616, w: 80, h: TH, c: VIO, s: L(scene, 4, 0.62) },
    ]} />
    <Txt x={330} y={630} start={L(scene, 4, 0.2)} size={46}>one at a time</Txt>
    <Txt x={1000} y={715} start={L(scene, 4, 0.6)} size={46}>both at once</Txt>
  </>
);

// ================================================================ variant
const VW = 64;
const VRows: React.FC<{ s1?: number; s2?: number; braces?: number; braces2?: number; braceEnd?: number; mod?: (r: 1 | 2, i: number, t: TS) => TS }> = ({ s1 = 0, s2 = 0, braces, braces2 = braces, braceEnd, mod = (_r, _i, t) => t }) => {
  const r1 = plan(X0, Y1, VW, 2, 14, s1, 1).map((t, i) => mod(1, i, t));
  const r2 = plan(X0, Y2, VW, 4, 8, s2, 1).map((t, i) => mod(2, i, t));
  return (
    <>
      <RowLabel y={Y1} text="Plan 1" start={s1} />
      <RowLabel y={Y2} text="Plan 2" start={s2} />
      <Tiles specs={r1} />
      <Tiles specs={r2} />
      {braces !== undefined && (
        <>
          <Brace x={X0 + VW} y={Y1 + TH + 10} w={2 * VW - 14} text="2 h" color={GRN} start={braces} end={braceEnd} />
          <Brace x={X0 + 2 * VW + 7 * VW} y={Y1 + TH + 10} w={14 * VW - 14} text="14 h" color={VIO} start={braces} end={braceEnd} />
          <Brace x={X0 + 2 * VW} y={Y2 + TH + 10} w={4 * VW - 14} text="4 h" color={GRN} start={braces2 ?? 0} end={braceEnd} />
          <Brace x={X0 + 4 * VW + 4 * VW} y={Y2 + TH + 10} w={8 * VW - 14} text="8 h" color={VIO} start={braces2 ?? 0} end={braceEnd} />
        </>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Pair x={X0} y={520} start={L(scene, 0, 0.1)} a="Cal" b="Dia" />
    <Txt x={X0 + 440} y={528} start={L(scene, 2, 0.3)} size={50} color={MUTED}>steady rates</Txt>
    <VRows s1={L(scene, 0, 0.3)} s2={L(scene, 1, 0.2)} braces={L(scene, 0, 0.45)} braces2={L(scene, 1, 0.45)} />
    <Txt x={X0} y={640} start={L(scene, 2, 0.5)} size={56}>together = <span style={{ color: C.violet }}>? hours</span></Txt>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VRows braces={0} />
    <Pair x={X0} y={660} start={0} a="Cal" b="Dia" />
    <Txt x={X0} y={560} start={4} size={52}>together = <span style={{ color: C.violet }}>? hours</span></Txt>
    <Countdown scene={scene} seconds={5} x={1660} y={430} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => (
  <>
    <VRows
      mod={(r, i, t) => {
        if (r === 2 && (i === 2 || i === 3)) return { ...t, lift: [L(scene, 0, 0.2), 24] };
        return t;
      }}
    />
    <Tiles specs={Array.from({ length: 6 }, (_, k) => ({ x: X0 + (12 + k) * VW, y: Y2, w: VW, h: TH, c: VIO, s: L(scene, 0, 0.45 + 0.05 * k), ghost: true }))} />
    <Txt x={X0 + 2 * VW - 30} y={Y2 + TH + 24} start={L(scene, 0, 0.25)} size={52} color={GRN}>Cal: +2 h</Txt>
    <Txt x={X0 + 12 * VW} y={Y2 + TH + 24} start={L(scene, 0, 0.5)} size={52} color={VIO}>Dia: −6 h</Txt>
    <Card x={200} y={570} w={780} start={L(scene, 0, 0.7)} end={L(scene, 2, 0)} size={48} color={C.blue}>{Ann('1 Cal hour')} = {Ben('3 Dia hours')}</Card>
    <Card x={1020} y={570} w={800} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} size={48} color={C.blue}>job = 6 + 14 = 20 Dia hours</Card>
    <Card x={200} y={570} w={560} start={L(scene, 2, 0.25)} size={52} color={C.blue}>3 + 1 = 4</Card>
    <Card x={800} y={570} w={600} start={L(scene, 2, 0.6)} size={52} color={C.blue}>20 ÷ 4 = ?</Card>
    <Answer x={1660} y={660} value="5" start={L(scene, 3, 0.85)} chime={CHIME} />
  </>
);

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Rows s1={0} s2={8} labels={false} />
    <Card x={X0} y={470} w={900} start={L(scene, 0, 0.5)} size={52} color={C.blue}>{Ann('1 Ann hour')} = {Ben('2 Ben hours')}</Card>
    <Tiles specs={Array.from({ length: 12 }, (_, k) => ({ x: BX + k * CELL, y: 620, w: CELL, h: TH, c: VIO, s: L(scene, 1, 0.1) + k }))} />
    <Txt x={BX + 12 * CELL + 30} y={632} start={L(scene, 1, 0.5)} size={46}>12 Ben hours</Txt>
    <SignOff start={L(scene, 2, 0.1)} text="Until next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-compare': Compare,
  'sol1-trade': Trade,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the two equal-tile plan rows and a third "?" row with both workers. Hook "Both at Once?". No 4, 12 or trade. */
export const Thumb: React.FC = () => {
  const t = 62;
  const row = (n: number, k: number) => (
    <div style={{ display: 'flex', marginBottom: 26 }}>
      {Array.from({ length: n + k }, (_, i) => (
        <div key={i} style={{ width: t, height: t, background: i < n ? GRN : VIO, border: '3px solid #fff', boxSizing: 'border-box', borderRadius: 10 }} />
      ))}
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Both at</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Once?</span>]}>
      <div style={{ width: 620 }}>
        {row(3, 6)}
        {row(5, 2)}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, border: `6px dashed ${C.violet}`, borderRadius: 20, padding: '14px 24px', width: 560, boxSizing: 'border-box' }}>
          <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>Ann</div>
          <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>Ben</div>
          <div style={{ fontSize: 96, fontWeight: 900, color: '#ef4343', lineHeight: 1, marginLeft: 'auto' }}>?</div>
        </div>
      </div>
    </ThumbFrame>
  );
};
