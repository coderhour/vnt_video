import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Bar, Bundle, Chime, Choices5, Chip, Desk, EqSplit, Lbl, lerp, lineEnd, NAVY, ORD, Pencil, PURPLE, QCard, SC, Spot, Svg, TICK, wf, sq, tG } from './parts';

export const IX = [360, 760, 1160, 1560];
const X9 = (k: number) => 480 + 120 * k;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Bundle cx={960} cy={250} w={190} start={2} stag={5} />
        {IX.map((x, i) => <Desk key={i} cx={x} ty={470} i={i} sc={1.2} t="?" tsize={96} op={ease(f, 6 + i * 4, 10)} />)}
      </Svg>
      <Lbl x={960} y={105} w={800} align="center" size={56} start={wf(scene, 0, 'six')} color={C.ink}>6 pencils</Lbl>
      <Lbl x={960} y={385} w={800} align="center" size={56} start={wf(scene, 0, 'four')} color={C.ink}>4 students</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kx = [1250, 1420, 1590, 1760];
  const o = ease(f, 6, 12);
  const pl = [wf(scene, 3, 'ten'), wf(scene, 3, 'fifty six'), wf(scene, 3, 'eighty four'), wf(scene, 3, 'one hundred'), wf(scene, 3, 'four thousand')];
  return (
    <>
      <QCard x={90} y={135} w={1060} size={48} start={0} hl={[wf(scene, 1, 'six identical'), wf(scene, 1, 'four students'), wf(scene, 2, 'may get')]} />
      <Svg>
        <g opacity={o}><Bundle cx={1505} cy={200} w={100} start={6} stag={3} /></g>
        {kx.map((x, i) => <Desk key={i} cx={x} ty={330} i={i} sc={0.75} t="?" tsize={56} op={o} />)}
      </Svg>
      <Choices5 x={110} y={620} start={(i) => 14 + i * 6} size={64} gap={34} pulse={pl} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bx = [880, 1060, 1240, 1420];
  const r1 = wf(scene, 1, 'all six'), r2 = wf(scene, 1, 'all six', 0, 0, 1);
  const rows: [number, number[], number][] = [[495, [6, 0, 0, 0], r1], [665, [0, 0, 0, 6], r2]];
  const nm = ease(f, r1 - 6, 12);
  return (
    <>
      <QCard x={90} y={135} w={1740} size={48} hl={[wf(scene, 0, 'identical'), wf(scene, 1, 'students'), 1e9]} />
      <Choices5 x={90} y={320} start={() => 0} always size={52} gap={30} />
      <Svg><Bundle cx={340} cy={570} w={110} start={4} stag={3} />{bx.map((x, i) => <Desk key={i} cx={x} ty={500} i={i} sc={0.8} t="?" tsize={56} op={1 - ease(f, r1 - 16, 10)} />)}</Svg>
      <Chip x={90} y={740} start={wf(scene, 0, 'only the amounts')} color={PURPLE} solid size={48}>only the amounts matter</Chip>
      {bx.map((x, i) => <div key={i} style={{ position: 'absolute', left: x - 90, top: 430, width: 180, textAlign: 'center', fontSize: 48, fontWeight: 900, color: SC[i], opacity: nm }}>{ORD[i]}</div>)}
      {rows.map(([y, v, t], r) => v.map((n, i) => {
        const o = ease(f, t, 12);
        return (
          <div key={`${r}-${i}`} style={{ position: 'absolute', left: bx[i] - 75, top: y, width: 150, height: 120, boxSizing: 'border-box', borderRadius: 20, border: `4px solid ${n ? C.primary : C.line}`, background: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: n ? C.primary : C.muted, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{n}</div>
        );
      }))}
      <Chip x={1530} y={600} start={wf(scene, 1, 'not the same')} color={C.red} solid size={56}>different</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={135} w={1180} size={48} />
    <Svg>
      <Bundle cx={230} cy={480} w={80} start={0} />
      {[480, 680, 880, 1080].map((x, i) => <Desk key={i} cx={x} ty={400} i={i} sc={0.6} t="?" tsize={48} />)}
    </Svg>
    <Choices5 x={110} y={640} start={() => 0} always size={50} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-row
const RY = 300;
const PX0 = [0, 1, 2, 3, 4, 5].map((p) => 660 + 120 * p);
const PX1 = [0, 1, 3, 4, 5, 6].map((k) => 600 + 120 * k);
const PX2 = [0, 1, 3, 4, 6, 8].map((k) => X9(k));
const DX2 = [2, 5, 7].map(X9);
const PARTS2 = [[0, 1], [2, 3], [4], [5]];
const Band: React.FC<{ x0: number; x1: number; i: number; t: number; label?: boolean; hold?: number }> = ({ x0, x1, i, t, label = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <rect x={x0 - 58} y={RY - 85} width={x1 - x0 + 116} height={170} rx={22} fill={`${SC[i]}22`} stroke={SC[i]} strokeWidth={5} />
      {label && <text x={(x0 + x1) / 2} y={RY + 85 + 56} textAnchor="middle" fontSize={48} fontWeight={900} fill={SC[i]}>{ORD[i]}</text>}
    </g>
  );
};
export const Row: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g1 = ease(f, wf(scene, 1, 'slip in'), 24);
  const g2 = ease(f, wf(scene, 2, 'only three', 1, -4), 24);
  const px = (p: number) => lerp(lerp(PX0[p], PX1[p], g1), PX2[p], g2);
  const dx0 = lerp(840, DX2[0], g2);
  const tD = [wf(scene, 1, 'dividers', 0, 6), wf(scene, 2, 'dividers', 0, 6), wf(scene, 2, 'dividers', 0, 18)];
  const dy = (t: number) => RY - 190 * (1 - ease(f, t, 14));
  const vis = 1 - ease(f, a(3, 0) - 2, 8);
  const tB = [wf(scene, 1, 'first student'), wf(scene, 2, 'dividers', 0, 24), wf(scene, 2, 'dividers', 0, 32), wf(scene, 2, 'last student')];
  const tPen = wf(scene, 0, 'lay the six');
  // idx3: the row "PP|P||PPP", built word by word
  const A3P = [0, 1, 3, 6, 7, 8];
  const t2p = wf(scene, 3, 'two pencils'), t1p = wf(scene, 3, 'one pencil'), t3p = wf(scene, 3, 'three pencils');
  const A3t = [t2p, t2p + 7, t1p, t3p, t3p + 8, t3p + 16];
  const A3b = [2, 4, 5], A3bt = [0, 1, 2].map((n) => wf(scene, 3, 'divider', 0, 0, n));
  const tb4 = wf(scene, 4, 'two dividers');
  const glow = ease(f, wf(scene, 4, 'side by side'), 12);
  const cnt = [2, 1, 0, 3];
  const tc = [wf(scene, 4, 'nothing sits'), wf(scene, 4, 'nothing sits', 0, 8), wf(scene, 4, 'gets none', 1), wf(scene, 4, 'nothing sits', 0, 16)];
  const ar = ease(f, a(5, 0) + 10, 14);
  return (
    <>
      <Svg>
        <g opacity={vis}>
          {tB[0] < 1e8 && <Band x0={px(0)} x1={px(1)} i={0} t={tB[0]} />}
          {PARTS2.slice(1).map((pp, k) => <Band key={k} x0={px(pp[0])} x1={px(pp[pp.length - 1])} i={k + 1} t={tB[k + 1]} />)}
          {range(6).map((p) => <Pencil key={p} cx={px(p)} cy={RY} w={100} s={pop(f, tPen + p * 5, 30)} op={f < tPen + p * 5 ? 0 : 1} />)}
          {f >= tD[0] && <Bar cx={dx0} cy={dy(tD[0])} />}
          {[1, 2].map((d) => f >= tD[d] && <Bar key={d} cx={DX2[d]} cy={dy(tD[d])} />)}
        </g>
        {/* idx4: the four parts */}
        {f >= tb4 && <>
          <Band x0={X9(0)} x1={X9(1)} i={0} t={tb4} />
          <Band x0={X9(3)} x1={X9(3)} i={1} t={tb4 + 6} />
          <Band x0={X9(6)} x1={X9(8)} i={3} t={tb4 + 12} />
          <rect x={X9(4) - 40} y={RY - 80} width={X9(5) - X9(4) + 80} height={160} rx={20} fill={C.red} opacity={0.18 * glow} stroke={C.red} strokeWidth={5 * glow} />
          <text x={(X9(4) + X9(5)) / 2} y={RY + 85 + 56} textAnchor="middle" fontSize={48} fontWeight={900} fill={SC[2]} opacity={ease(f, tb4 + 9, 10)}>{ORD[2]}</text>
        </>}
        {/* idx3 row */}
        {A3P.map((k, p) => f >= A3t[p] && <Pencil key={`p${p}`} cx={X9(k)} cy={RY} w={100} s={pop(f, A3t[p], 30)} />)}
        {A3b.map((k, d) => f >= A3bt[d] && <Bar key={`b${d}`} cx={X9(k)} cy={RY} s={pop(f, A3bt[d], 30)} />)}
        {/* idx5: row <-> desks */}
        <g opacity={ar} stroke={PURPLE} strokeWidth={8} strokeLinecap="round" fill="none">
          <path d="M960 470 V548 M930 495 L960 462 L990 495 M930 523 L960 556 L990 523" />
        </g>
        {f >= tb4 && IX.map((x, i) => <Desk key={i} cx={x} ty={575} i={i} sc={0.9} dash={i === 2 && f >= tc[2]} t={f >= tc[i] ? String(cnt[i]) : undefined} op={ease(f, tb4 + 4, 12)} />)}
      </Svg>
      <Chip x={1020} y={120} center start={wf(scene, 4, 'gets none')} color={C.red} solid size={52}>3rd: 0</Chip>
      <Chip x={1040} y={472} start={wf(scene, 5, 'count rows')} color={PURPLE} solid size={48}>count the rows</Chip>
    </>
  );
};

// ============================================================ sol1-count
const DS = [1, 4, 6];
const CS = [2, 5, 7];
export const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tSp = wf(scene, 0, 'nine spots');
  const tHold = wf(scene, 0, 'hold the dividers');
  const fade0 = 1 - ease(f, a(1, 0), 8);
  const dt = [wf(scene, 1, 'first divider'), wf(scene, 1, 'eight'), wf(scene, 1, 'seven')];
  const sw = ease(f, wf(scene, 2, 'placing them'), 30);
  const e1 = sq(scene, 1, 'nine eight seven five');
  const e3 = [wf(scene, 3, 'three times'), wf(scene, 3, 'two', 0), wf(scene, 3, 'one orders'), wf(scene, 3, 'six')];
  const [tFive, tDiv, tIs] = [wf(scene, 4, 'five hundred four'), wf(scene, 4, 'divided'), wf(scene, 4, 'is')];
  const t84 = wf(scene, 5, 'eighty four');
  const bars: [number, number][] = [[CS[0], dt[0]], [CS[1], dt[1]], [CS[2], dt[2]]];
  const dropY = (t: number) => 250 - 160 * (1 - ease(f, t, 14));
  // swap: bars in slot 2 and 5 hop over each other
  const bx = (k: number) => {
    if (k === CS[0]) return lerp(X9(CS[0]), X9(CS[1]), sw);
    if (k === CS[1]) return lerp(X9(CS[1]), X9(CS[0]), sw);
    return X9(k);
  };
  const hop = -70 * Math.sin(sw * Math.PI);
  return (
    <>
      <EqSplit x={480} y={445} size={60} end={a(1, 0)} parts={[['6\\ \\text{pencils}', wf(scene, 0, 'six pencils')], ['+\\ 3\\ \\text{dividers}', wf(scene, 0, 'three dividers')], ['=\\ 9\\ \\text{spots}', tSp]]} />
      <Svg>
        {range(9).map((k) => <Spot key={k} cx={X9(k)} cy={250} w={100} n={f < a(1, 0) || (f >= dt[CS.indexOf(k)] && CS.includes(k)) ? undefined : k + 1} op={ease(f, tSp + k * 3, 10)} />)}
        <g opacity={fade0}>
          {range(9).map((k) => {
            const bi = DS.indexOf(k);
            const t = tHold + k * 2;
            if (f < t) return null;
            return bi >= 0 ? <Bar key={k} cx={X9(k)} cy={250} h={120} s={pop(f, t, 30)} /> : <Pencil key={k} cx={X9(k)} cy={250} w={90} s={pop(f, t, 30)} />;
          })}
        </g>
        {f >= a(1, 0) && bars.map(([k, t], b) => f >= t && <Bar key={b} cx={bx(k)} cy={dropY(t) + (k === CS[0] || k === CS[1] ? hop : 0)} h={120} />)}
      </Svg>
      <Chip x={480} y={335} start={wf(scene, 0, 'choose')} end={a(1, 0)} color={PURPLE} solid size={48}>choose 3 spots</Chip>
      <Chip x={1130} y={335} start={wf(scene, 2, 'same row')} color={C.green} solid size={48}>same row!</Chip>
      <EqSplit x={480} y={380} size={64} parts={[['9', e1[0]], ['\\times 8', e1[1]], ['\\times 7', e1[2]], ['=\\ 504', e1[3]]]} />
      <EqSplit x={480} y={490} size={64} parts={[['3', e3[0]], ['\\times 2', e3[1]], ['\\times 1', e3[2]], ['=\\ 6\\ \\text{orders}', e3[3]]]} />
      <EqSplit x={480} y={600} size={64} parts={[['504', tFive], ['\\div 6', tDiv], [f >= t84 ? `=\\ ${tG('84')}` : '=\\ ?', tIs]]} />
      <Choices5 x={110} y={735} start={() => 0} always size={52} gap={24} green={2} greenT={wf(scene, 5, 'choice c')} />
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};
void NAVY;
