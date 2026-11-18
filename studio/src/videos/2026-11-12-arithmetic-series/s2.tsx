import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLU, Chime, Eq, GRN, PINK, TICK, TokRow, VIO, cl, pulse, tA1, tAn, tD, tN, tR, tS, type Tok } from './parts';
import { Brace, F, FENCE_Y, Fence, Hop, NthCard, PillTag, SLATE, SumCard, T, mixc, type PostSpec } from './stair';

// ------------------------------------------------------------------ shared: question card + choice row
const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; children: React.ReactNode }> = ({ x, y, w, size, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

type Ch = { label: string; start: number; right?: number; dim?: number; tag?: string[]; tagStart?: number; tagOut?: number };
const ChoiceRow: React.FC<{ x: number; y: number; items: Ch[]; size?: number; gap?: number }> = ({ x, y, items, size = 48, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0.01 ? C.green : dim > 0.01 ? '#d9dce4' : C.card;
        const fg = right > 0.01 ? '#fff' : dim > 0.01 ? '#9aa0ad' : C.ink;
        const sc = right > 0 ? 1 + 0.18 * Math.sin(Math.min(1, right) * Math.PI) : 1;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), transform: `${fadeUp(f, c.start, 10).transform} scale(${sc})`, background: bg, color: fg, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
            {c.tag && (
              <div style={{ position: 'absolute', left: -40, right: -40, top: size * 1.75, textAlign: 'center', fontWeight: 800, color: C.muted, opacity: ease(f, c.tagStart ?? 0, 8) * (c.tagOut === undefined ? 1 : 1 - ease(f, c.tagOut, 8)), lineHeight: 1.15 }}>
                <div style={{ fontSize: 40 }}>{c.tag[0]}</div>
                {c.tag[1] && <div style={{ fontSize: 34, color: C.red === '' ? '' : SLATE }}>{c.tag[1]}</div>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const Mark: React.FC<{ x: number; y: number; ok: boolean; o: number; s?: number }> = ({ x, y, ok, o, s = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {ok ? <path d="M-14 0 L-4 11 L16 -12" stroke={C.green} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#a3aab8" strokeWidth={8} fill="none" strokeLinecap="round" />}
    </g>
  );

const FX = [300, 560, 820, 1080];
const baseFence = (t: number[], extra: Partial<PostSpec>[] = []): PostSpec[] => FX.map((x, i) => ({ x, val: ['7', '11', '15', '19'][i], place: ['1st', '2nd', '3rd', '4th'][i], t: t[i], placeT: t[i] + 6, ...extra[i] }));

// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tp = [0.25, 0.42, 0.6, 0.78].map((t) => at(scene, 0, t));
  const ta = [0.34, 0.52, 0.7].map((t) => at(scene, 0, t));
  const q = at(scene, 0, 0.9);
  const dots = F(f, at(scene, 0, 0.88));
  return (
    <>
      <Stage>
        <Fence posts={[...baseFence(tp), { x: 1600, val: '?', place: '20th', valColor: GRN, t: q, placeT: q + 6 }]} arcs={ta.map((t, i) => ({ i, label: '+4', t }))} lineX1={1760} />
        <T x={1340} y={FENCE_Y - 50} text="…" size={72} color={C.muted} o={dots} />
      </Stage>
      <div style={{ position: 'absolute', left: 200, top: 700, display: 'flex', gap: 60 }}>
        <div style={{ background: C.card, borderRadius: 24, padding: '10px 36px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 1, 0.18)) }}>
          <Tex tex={`${tAn('20\\text{th term}')} = ?`} size={60} />
        </div>
        <div style={{ background: C.card, borderRadius: 24, padding: '10px 36px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 1, 0.6)) }}>
          <Tex tex={`\\text{sum of first } ${tN('20')} = ?`} size={60} />
        </div>
      </div>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rev = at(scene, 2, 0.6);
  const tf = `translate(960 430) scale(0.7) translate(-960 -560)`;
  const chipsOut = F(f, at(scene, 1, 0.0), 8);
  const bo = F(f, at(scene, 1, 0.1));
  const val = f >= rev ? '83' : '?';
  const popv = f >= rev ? 1 + 0.25 * Math.sin(Math.min(1, ease(f, rev, 14)) * Math.PI) : 1;
  const sx = (x: number) => 960 + (x - 960) * 0.7;
  return (
    <>
      <Chime at={at(scene, 2, 0.97)} />
      <Chime at={at(scene, 5, 0.97)} />
      <Stage>
        <g style={{ transformOrigin: `${sx(1600)}px 300px` }}>
          <Fence
            tf={tf}
            lineX1={1760}
            posts={[...baseFence([0, 0, 0, 0], [{ valColor: BLU }, {}, {}, {}]), { x: 1600, val, place: '20th', valColor: GRN, t: 0 }]}
            arcs={[0, 1, 2].map((i) => ({ i, label: '+4', t: 0 }))}
          />
        </g>
        <T x={sx(1340)} y={430 - 0.7 * 50} text="…" size={56} color={C.muted} />
        <Brace x0={sx(300)} x1={sx(1600)} y={196} dir={-1} color={AMB} o={bo} />
        <T x={(sx(300) + sx(1600)) / 2} y={140} text="19 steps" color={AMB} size={58} o={bo} />
        {f >= rev && <circle cx={sx(1600)} cy={430 - 0.7 * 154} r={60 * popv} fill="none" stroke={GRN} strokeWidth={6} opacity={1 - ease(f, rev + 6, 16)} />}
      </Stage>
      <div style={{ opacity: 1 - chipsOut }}>
        <div style={{ position: 'absolute', left: 300, top: 130, display: 'flex', gap: 36 }}>
          {[tA1('a_1 = 7'), tD('d = 4'), tN('n = 20')].map((t, i) => (
            <div key={i} style={{ background: C.card, borderRadius: 22, padding: '8px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.45 + 0.17 * i)) }}>
              <Tex tex={t} size={60} />
            </div>
          ))}
        </div>
      </div>
      <Eq x={230} y={540} start={at(scene, 1, 0.78)} tex={`19 \\times ${tD('4')} = 76`} size={72} />
      <Eq x={230} y={650} start={at(scene, 2, 0.73)} tex={`${tAn('a_{20}')} = ${tA1('7')} + 76 = ${tAn('83')}`} size={72} />
      <Eq x={1000} y={490} start={at(scene, 3, 0.55)} tex={`${tS()} = \\dfrac{${tN('20')}\\,(${tA1('7')} + ${tAn('83')})}{2}`} size={64} />
      <Eq x={1000} y={690} start={at(scene, 4, 0.27)} tex={`${tA1('7')} + ${tAn('83')} = 90`} size={64} />
      <Eq x={1000} y={770} start={at(scene, 4, 0.65)} tex={`${tN('20')} \\times 90 = 1800`} size={64} />
      <Eq x={230} y={760} start={at(scene, 5, 0.58)} tex={`1800 \\div 2 = ${tS('900')}`} size={84} />
      <Confetti x={600} y={800} start={at(scene, 5, 0.85)} seed={4} />
    </>
  );
};

// ------------------------------------------------------------------ Example 2
const NL_Y = 600;
const nx = (v: number) => 300 + 16.5 * (v - 5);

const NumLine: React.FC<{ y: number; o?: number; lastVal?: string; lastColor?: string; markerPulse?: number; showMarker?: number; scale?: number }> = ({ y, o = 1, lastVal = '?', lastColor = GRN, markerPulse = 0, showMarker = 1 }) => {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <line x1={250} y1={y} x2={1680} y2={y} stroke={SLATE} strokeWidth={6} strokeLinecap="round" />
      <rect x={nx(5) - 8} y={y - 110} width={16} height={110} rx={3} fill={BLU} />
      <T x={nx(5)} y={y - 154} text="5" color={BLU} size={56} />
      <rect x={nx(85) - 8} y={y - 110} width={16} height={110} rx={3} fill={GRN} />
      <T x={nx(85)} y={y - 154} text={lastVal} color={lastColor} size={56} />
      <line x1={nx(45)} y1={y - 124} x2={nx(45)} y2={y + 30} stroke={GRN} strokeWidth={6 + 4 * markerPulse} strokeDasharray="14 10" opacity={showMarker} />
      <T x={nx(45)} y={y + 70} text="mean 45" color={GRN} size={46 + 6 * markerPulse} o={showMarker} />
    </g>
  );
};

const CH2 = ['11', '20', '21', '22', '41'];
const QTEXT2 = (
  <>
    The first <i>n</i> terms of 5, 9, 13, 17, … have a mean of 45. What is <i>n</i>?
  </>
);

export const Ex2: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard x={240} y={120} w={1440} size={52} start={at(scene, 0, 0.08)}>{QTEXT2}</QCard>
      <ChoiceRow x={560} y={290} items={CH2.map((l, i) => ({ label: l, start: at(scene, 1, 0.45 + 0.1 * i) }))} />
      <Stage>
        <NumLine y={NL_Y + 40} lastVal="?" showMarker={1} />
      </Stage>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={240} y={120} w={1440} size={52} start={-20}>{QTEXT2}</QCard>
      <ChoiceRow x={560} y={290} items={CH2.map((l) => ({ label: l, start: -20 }))} />
      <Countdown scene={scene} seconds={5} x={960} y={660} tick={TICK} />
      {void f}
    </>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const NL = 500;
  const pA = (s: number) => (1 - F(f, at(scene, 2, 0.0), 8)) * F(f, s, 10);
  const pB = (s: number) => (1 - F(f, at(scene, 4, 0.0), 8)) * F(f, s, 10);
  const pC = (s: number) => (1 - F(f, at(scene, 6, 0.0), 8)) * F(f, s, 10);
  const cancel = F(f, at(scene, 1, 0.1), 10);
  const rev = f >= at(scene, 3, 0.7);
  const mp = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.9));
  const ans = at(scene, 5, 0.78);
  const dimAt = [at(scene, 7, 0.0), at(scene, 6, 0.0), 0, at(scene, 8, 0.0), at(scene, 9, 0.0)];
  const cardOut = (a: number, b: number) => F(f, a, 8) * (1 - F(f, b, 8));
  const brO = F(f, at(scene, 4, 0.7)) * (1 - F(f, at(scene, 6, 0), 8));
  const abs = (x: number, y: number, o: number, tex: string, size = 60) => (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  return (
    <>
      <Chime at={at(scene, 5, 0.97)} />
      <QCard x={285} y={100} w={1350} size={42} start={-20}>
        First <i>n</i> terms of 5, 9, 13, 17, … have mean 45. <i>n</i> = ?
      </QCard>
      <ChoiceRow
        x={560}
        y={190}
        items={[
          { label: '11', start: -20, dim: dimAt[0], tag: ['45 as the last term'], tagStart: at(scene, 7, 0.1), tagOut: at(scene, 8, 0.0) },
          { label: '20', start: -20, dim: dimAt[1], tag: ['steps, not terms'], tagStart: at(scene, 6, 0.1), tagOut: at(scene, 7, 0.0) },
          { label: '21', start: -20, right: ans },
          { label: '22', start: -20, dim: dimAt[3] },
          { label: '41', start: -20, dim: dimAt[4] },
        ]}
      />
      <Stage>
        <NumLine y={NL} lastVal={rev ? '85' : '?'} markerPulse={mp} showMarker={1 - F(f, at(scene, 4, 0.0), 8)} />
        <Brace x0={nx(5)} x1={nx(85)} y={NL - 40} dir={-1} color={AMB} o={brO} />
        <T x={(nx(5) + nx(85)) / 2} y={NL - 100} text="80" color={AMB} size={56} o={brO} />
      </Stage>
      <PillTag x={690} y={300} start={at(scene, 1, 0.55)} out={at(scene, 3, 0.0)} color={GRN} size={44}>halfway between first and last</PillTag>
      {/* phase A: L0-L1 */}
      {abs(250, 575, pA(at(scene, 0, 0.3)) * (1 - cancel), `\\text{mean} = \\dfrac{${tS()}}{${tN('n')}} = \\dfrac{${tN('n')}\\,(${tA1('a_1')} + ${tAn('a_n')})}{2\\,${tN('n')}}`, 50)}
      {abs(250, 575, pA(at(scene, 0, 0.3)) * cancel, `\\text{mean} = \\dfrac{${tS()}}{${tR('\\cancel{n}')}} = \\dfrac{${tR('\\cancel{n}')}\\,(${tA1('a_1')} + ${tAn('a_n')})}{2\\,${tR('\\cancel{n}')}}`, 50)}
      {abs(250, 705, pA(at(scene, 1, 0.5)), `\\text{mean} = \\dfrac{${tA1('a_1')} + ${tAn('a_n')}}{2}`, 50)}
      {/* phase B: L2-L3 */}
      {abs(250, 615, pB(at(scene, 2, 0.43)), `\\dfrac{5 + ${tAn('a_n')}}{2} = 45`, 60)}
      {abs(250, 735, pB(at(scene, 2, 0.88)), `5 + ${tAn('a_n')} = 90`, 60)}
      {abs(1000, 690, pB(at(scene, 3, 0.54)), `${tAn('a_n')} = 90 - 5 = ${tAn('85')}`, 72)}
      {/* phase C: L4-L5 */}
      {abs(250, 650, pC(at(scene, 4, 0.77)), '85 - 5 = 80', 64)}
      {abs(250, 740, pC(at(scene, 4, 0.89)), `80 \\div ${tD('4')} = ${tN('20')}\\ \\text{steps}`, 64)}
      {abs(1000, 700, pC(at(scene, 5, 0.35)), `${tN('n')} = ${tN('20')} + 1 = ${tN('21')}`, 84)}
      {/* L7-L9 check cards share one slot */}
      {abs(700, 660, cardOut(at(scene, 7, 0.82), at(scene, 8, 0.0)), '\\dfrac{45 - 5}{4} + 1 = 11', 60)}
      <div style={{ position: 'absolute', left: 700, top: 555, whiteSpace: 'nowrap', opacity: cardOut(at(scene, 8, 0.52), at(scene, 9, 0.0)) }}>
        <Tex tex={`${tAn('a_{22}')} = 89`} size={60} />
        <br />
        <Tex tex="\dfrac{5 + 89}{2} = 47 \ne 45" size={60} />
      </div>
      <div style={{ position: 'absolute', left: 700, top: 555, whiteSpace: 'nowrap', opacity: cardOut(at(scene, 9, 0.47), 99999) }}>
        <Tex tex={`${tAn('a_{41}')} = 165`} size={60} />
        <br />
        <Tex tex="\dfrac{5 + 165}{2} = 85 \ne 45" size={60} />
      </div>
    </>
  );
};

// ------------------------------------------------------------------ Example 3
const CH3 = ['10200', '10455', '10710', '10965', '20910'];
const QTEXT3 = (
  <>
    Sequence 7, 11, 15, 19, … What is the sum of all its terms that are less than 500 and are multiples of 3?
  </>
);
const CH3X = 400;

export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <QCard x={210} y={120} w={1500} size={46} start={at(scene, 1, 0.05)}>{QTEXT3}</QCard>
    <ChoiceRow x={CH3X} y={290} items={CH3.map((l, i) => ({ label: l, start: i < 3 ? at(scene, 2, 0.2 + 0.28 * i) : at(scene, 3, 0.08 + 0.4 * (i - 3)) }))} />
    <Stage>
      <Fence posts={baseFence([0, 1, 2, 3].map((i) => at(scene, 0, 0.1 + 0.1 * i)))} arcs={[0, 1, 2].map((i) => ({ i, label: '+4', t: at(scene, 0, 0.2 + 0.1 * i) }))} tf="translate(960 620) scale(0.8) translate(-960 -560)" lineX1={1500} />
    </Stage>
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <QCard x={210} y={120} w={1500} size={46} start={-20}>{QTEXT3}</QCard>
    <ChoiceRow x={CH3X} y={290} items={CH3.map((l) => ({ label: l, start: -20 }))} />
    <Countdown scene={scene} seconds={5} x={960} y={720} tick={TICK} />
  </>
);

const GX = [300, 510, 720];
const GY = [340, 410, 480, 550];
const TERMS = [7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51];

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const shrink = F(f, at(scene, 5, 0.0), 24);
  const s = 1 - 0.7 * shrink;
  const gtf = `translate(${300 + (60 - 300) * shrink} ${340 + (295 - 340) * shrink}) scale(${s}) translate(-300 -340)`;
  const termAt = (i: number) => (i < 6 ? at(scene, 1, 0.03 + 0.155 * i) : at(scene, 1, 0.93) + (i - 6) * 3);
  const markAt = (i: number) => at(scene, 1, 0.09 + 0.155 * i);
  const yes = [false, false, true, false, false, true];
  const sweep = F(f, at(scene, 2, 0.05), 20);
  const rem = [0, 1, 2].map((c) => F(f, at(scene, 3, 0.1 + 0.2 * c), 10));
  const arr = [F(f, at(scene, 3, 0.5), 12), F(f, at(scene, 3, 0.68), 12), F(f, at(scene, 3, 0.86), 12)];
  const lift = F(f, at(scene, 4, 0.05), 24);
  const hops = [F(f, at(scene, 4, 0.5), 12), F(f, at(scene, 4, 0.62), 12)];
  const LX = [1000, 1250, 1500];
  const gridFadeAfterLift = 1 - 0.7 * lift;
  const lbl = f >= at(scene, 3, 0) && f < at(scene, 5, 0) + 1;
  const nlO = F(f, at(scene, 5, 0.1), 12) * (1 - F(f, at(scene, 8, 0.0), 8));
  const nl = (v: number) => 300 + ((v - 15) / 485) * 1300;
  const g1 = (s2: number) => (1 - F(f, at(scene, 8, 0.0), 8)) * F(f, s2, 10);
  const g2o = F(f, at(scene, 8, 0.0), 8);
  const g3out = F(f, at(scene, 10, 0.0), 8);
  const ans = at(scene, 11, 0.8);
  const flash = pulse(f, at(scene, 11, 0.55), at(scene, 11, 0.98));
  const colSweepX = GX[2] - 70;
  const dimAt = [at(scene, 12, 0.0), 0, at(scene, 12, 0.55), at(scene, 13, 0.0), at(scene, 13, 0.55)];
  const tagAt = [at(scene, 12, 0.1), 0, at(scene, 12, 0.65), at(scene, 13, 0.1), at(scene, 13, 0.65)];
  return (
    <>
      <Chime at={at(scene, 11, 0.97)} />
      <Confetti x={880} y={430} start={ans + 4} seed={21} />
      <QCard x={210} y={100} w={1500} size={40} start={-20}>
        Sum of terms of 7, 11, 15, … less than 500 that are multiples of 3
      </QCard>
      <ChoiceRow
        x={560}
        y={190}
        items={CH3.map((l, i) => ({ label: l, start: -20, dim: dimAt[i] || undefined, right: i === 1 ? ans : undefined, tagStart: tagAt[i], tag: [['40 × 255', 'fence slip'], undefined, ['42 × 255'], ['43 × 255'], ['41 × 510', 'no ÷ 2']][i] as string[] | undefined }))}
      />
      {/* the grid + lifted row (SVG, shrinks to a thumbnail at L5) */}
      <Stage>
        <g transform={gtf}>
          <g opacity={gridFadeAfterLift * 0 + 1}>
            {/* highlighter sweep over the third column */}
            <rect x={colSweepX} y={GY[0] - 34} width={140 * sweep} height={4 * 70 + 10} rx={14} fill="rgba(12,194,129,0.16)" />
            {TERMS.map((t, i) => {
              const r = Math.floor(i / 3);
              const c = i % 3;
              const o = F(f, termAt(i), 8);
              const lifted = c === 2 ? lift : 0;
              return (
                <g key={i}>
                  <T x={GX[c]} y={GY[r]} text={String(t)} size={54} color={yes[i] ? GRN : C.ink} o={o * (1 - 0.65 * lifted)} />
                  {i < 6 && <Mark x={GX[c] + 62} y={GY[r] - 20} ok={yes[i]} o={F(f, markAt(i), 6)} s={0.62} />}
                </g>
              );
            })}
            <T x={GX[0]} y={600} text="⋮" size={60} color={C.muted} o={F(f, at(scene, 1, 0.97), 8)} />
            <T x={GX[1]} y={600} text="⋮" size={60} color={C.muted} o={F(f, at(scene, 1, 0.97), 8)} />
            <T x={GX[2]} y={600} text="⋮" size={60} color={C.muted} o={F(f, at(scene, 1, 0.97), 8)} />
            {/* remainder labels */}
            {[1, 2, 0].map((r, c) => (
              <g key={c} opacity={rem[c]}>
                <T x={GX[c]} y={650} text="remainder" size={38} color={C.muted} weight={800} />
                <T x={GX[c]} y={692} text={String(r)} size={54} color={VIO} />
              </g>
            ))}
            {/* amber arrows between remainder labels */}
            <ArrowH x0={GX[0] + 40} x1={GX[1] - 40} y={692} o={arr[0]} />
            <T x={(GX[0] + GX[1]) / 2} y={742} text="+1" size={40} color={AMB} o={arr[0]} />
            <ArrowH x0={GX[1] + 40} x1={GX[2] - 40} y={692} o={arr[1]} />
            <T x={(GX[1] + GX[2]) / 2} y={742} text="+1" size={40} color={AMB} o={arr[1]} />
            <ArrowH x0={GX[2] + 40} x1={GX[2] + 130} y={692} o={arr[2]} />
            <T x={GX[2] + 170} y={692} text="1" size={54} color={VIO} o={arr[2] * 0.55} />
            <T x={GX[2] + 85} y={742} text="+1" size={40} color={AMB} o={arr[2]} />
            {/* lifted row */}
            {[15, 27, 39].map((t, i) => (
              <g key={t} opacity={lift}>
                <T x={LX[i] + (GX[2] - LX[0]) * (1 - lift)} y={GY[0] + 60 + 40 * (1 - lift)} text={String(t)} size={60} color={i === 0 ? BLU : GRN} o={lift} />
              </g>
            ))}
            <T x={1700} y={GY[0] + 60} text="…" size={60} color={C.muted} o={hops[1]} />
            <Hop x0={LX[0] + 40} y0={GY[0] + 22} x1={LX[1] - 40} y1={GY[0] + 22} peak={46} label="+12" draw={hops[0]} size={40} />
            <Hop x0={LX[1] + 40} y0={GY[0] + 22} x1={LX[2] - 40} y1={GY[0] + 22} peak={46} label="+12" draw={hops[1]} size={40} />
          </g>
        </g>
        {/* L5: number line */}
        <g opacity={nlO}>
          <line x1={260} y1={520} x2={1700} y2={520} stroke={SLATE} strokeWidth={6} strokeLinecap="round" />
          <circle cx={nl(15)} cy={520} r={14} fill={BLU} />
          <T x={nl(15)} y={475} text="15" color={BLU} size={52} />
          <line x1={nl(500)} y1={480} x2={nl(500)} y2={560} stroke={C.red} strokeWidth={6} strokeDasharray="10 8" />
          <T x={nl(500)} y={445} text="500" color={C.red} size={52} />
          <Brace x0={nl(15)} x1={nl(500)} y={565} dir={1} color={SLATE} o={F(f, at(scene, 5, 0.45))} />
          <T x={(nl(15) + nl(500)) / 2} y={625} text="500 − 15 = 485" color={SLATE} size={52} o={F(f, at(scene, 5, 0.5))} />
        </g>
        {/* L11 flash on the thumbnail */}
        <rect x={40} y={282} width={500} height={200} rx={20} fill="none" stroke={GRN} strokeWidth={8} opacity={flash} />
      </Stage>
      <PillTag x={1000} y={400} start={at(scene, 0, 0.2)} out={at(scene, 1, 0.0)} color={SLATE} size={52}>make a list</PillTag>
      <Eq x={1000} y={400} start={at(scene, 2, 0.77)} out={at(scene, 4, 0.0)} tex={`4 = 3 + 1`} size={76} />
      <Eq x={1000} y={560} start={at(scene, 3, 0.68)} out={at(scene, 4, 0.0)} tex="2 + 1 = 3 \to {\color{#7b61ff}0}" size={64} />
      <Eq x={1000} y={560} start={at(scene, 4, 0.92)} out={at(scene, 5, 0.0)} tex={`3 \\times ${tD('4')} = 12`} size={72} />
      {/* L6 rows */}
      <Eq x={240} y={670} start={at(scene, 6, 0.25)} out={at(scene, 8, 0.0)} tex={`${tN('40')} \\times 12 = 480 \\le 485\\ \\checkmark`} size={60} />
      <Eq x={240} y={742} start={at(scene, 6, 0.87)} out={at(scene, 8, 0.0)} tex={`{\\color{#8a91a0}41 \\times 12 = 492 > 485\\ \\times}`} size={60} />
      {/* L7 */}
      <Eq x={1110} y={670} start={at(scene, 7, 0.35)} out={at(scene, 8, 0.0)} tex={`${tAn('a_n')} = ${tA1('15')} + 480 = ${tAn('495')}`} size={64} />
      <PillTag x={1110} y={752} start={at(scene, 7, 0.7)} out={at(scene, 8, 0.0)} color={VIO} size={46}>40 steps → 41 terms</PillTag>
      {/* L8: sum card; L9 rows; L10-11 */}
      <div style={{ opacity: g2o }}>
        <SumCard x={300} y={500} size={84} t0={at(scene, 8, 0.1)} dt={0} />
        <div style={{ position: 'absolute', left: 300, top: 600, width: 1, height: 1 }} />
      </div>
      <div style={{ position: 'absolute', left: 300, top: 790, opacity: 0 }} />
      <div style={{ opacity: g2o }}>
        <Eq x={1050} y={500} start={at(scene, 9, 0.39)} out={at(scene, 10, 0.0)} tex={`${tA1('15')} + ${tAn('495')} = 510`} size={64} />
        <Eq x={1050} y={600} start={at(scene, 9, 0.77)} out={at(scene, 10, 0.0)} tex={`510 \\div 2 = 255`} size={64} />
        <Eq x={1050} y={500} start={at(scene, 10, 0.34)} tex={`${tN('40')} \\times 255 = 10200`} size={64} />
        <div style={{ position: 'absolute', left: 1050, top: 610, opacity: F(f, at(scene, 10, 0.55), 10), whiteSpace: 'nowrap' }}>
          <Tex tex="10200 + 255" size={64} />
          <span style={{ opacity: F(f, at(scene, 11, 0.1), 8) }}>
            <Tex tex={`= ${tS('10455')}`} size={72} />
          </span>
        </div>
      </div>
      <i style={{ display: 'none' }}>{g1(0) + g3out}</i>
    </>
  );
};

const ArrowH: React.FC<{ x0: number; x1: number; y: number; o: number }> = ({ x0, x1, y, o }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={AMB} strokeWidth={6} strokeLinecap="round" fill="none">
      <line x1={x0} y1={y} x2={x0 + (x1 - x0) * o} y2={y} />
      <path d={`M ${x1 - 16} ${y - 12} L ${x1} ${y} L ${x1 - 16} ${y + 12}`} />
    </g>
  );

