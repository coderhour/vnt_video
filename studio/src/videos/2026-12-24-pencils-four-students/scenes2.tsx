import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bar, Card, Chime, Chip, Desk, EqSplit, Eraser, Lbl, lerp, lineEnd, Mk, ORD, Pencil, PURPLE, SC, Spot, Svg, TexRow, TICK, sq, tG, wf } from './parts';

const IX = [360, 760, 1160, 1560];
const X9 = (k: number) => 480 + 120 * k;

// ============================================================ sol2-pair
export const Pair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const FX = [420, 700, 1220, 1500];
  const tF = wf(scene, 0, 'front pair'), tB = wf(scene, 0, 'back pair');
  const chips: [string, string, number][] = [['0', '2', wf(scene, 1, 'zero')], ['1', '1', wf(scene, 1, 'one', 0, 0, 1)], ['2', '0', wf(scene, 1, 'two', 0, 0, 1)]];
  const hi = ease(f, wf(scene, 1, 'how can'), 12);
  return (
    <>
      <Svg>
        <rect x={300} y={130} width={520} height={255} rx={26} fill={`${SC[0]}12`} stroke={hi > 0 ? PURPLE : SC[0]} strokeWidth={hi > 0 ? 8 : 5} opacity={ease(f, tF, 10)} />
        <rect x={1110} y={130} width={520} height={255} rx={26} fill={`${SC[3]}12`} stroke={SC[3]} strokeWidth={5} opacity={ease(f, tB, 10)} />
        {FX.map((x, i) => <Desk key={i} cx={x} ty={150} i={i} sc={0.9} tray op={1} />)}
        <Pencil cx={190} cy={530} w={110} s={pop(f, wf(scene, 1, 'two pencils'), 30)} op={f < wf(scene, 1, 'two pencils') ? 0 : 1} />
        <Pencil cx={190} cy={600} w={110} s={pop(f, wf(scene, 1, 'two pencils', 0, 6), 30)} op={f < wf(scene, 1, 'two pencils', 0, 6) ? 0 : 1} />
      </Svg>
      <Lbl x={560} y={395} w={400} align="center" size={52} color={SC[0]} start={tF}>front pair</Lbl>
      <Lbl x={1370} y={395} w={400} align="center" size={52} color={SC[3]} start={tB}>back pair</Lbl>
      {chips.map(([p, q, t], i) => (
        <Chip key={i} x={340 + i * 300} y={520} start={t} color={C.ink} size={64}>
          <span style={{ color: SC[0] }}>{p}</span> + <span style={{ color: SC[1] }}>{q}</span>
        </Chip>
      ))}
      <Chip x={1250} y={520} start={wf(scene, 1, 'three ways')} color={C.primary} solid size={64}>3 ways</Chip>
      <TexRow x={340} y={690} size={64} start={wf(scene, 2, 'the ways are')} tex={'\\text{ways} = \\text{pencils} + 1'} />
    </>
  );
};

// ============================================================ sol2-add
const ROWS: [number, number, string][] = [[0, 6, '1 \\times 7 = 7'], [1, 5, '2 \\times 6 = 12'], [2, 4, '3 \\times 5 = 15'], [3, 3, '4 \\times 4 = 16'], [4, 2, '5 \\times 3 = 15'], [5, 1, '6 \\times 2 = 12'], [6, 0, '7 \\times 1 = 7']];
export const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const c0 = sq(scene, 0, 'none six'), k0 = sq(scene, 0, 'one seven seven');
  const c1 = sq(scene, 1, 'one five'), k1 = sq(scene, 1, 'two six twelve');
  const c2 = wf(scene, 1, 'next'), k2 = sq(scene, 1, 'three five fifteen', 'next');
  const c3 = wf(scene, 2, 'three pencils'), k3 = sq(scene, 2, 'four four sixteen');
  const cm = wf(scene, 2, 'mirrors');
  const f4 = wf(scene, 2, 'fifteen'), f5 = wf(scene, 2, 'twelve'), f6 = wf(scene, 2, 'seven', 0, 0, 0);
  const cells: [number, number][] = [[c0[0], c0[1]], [c1[0], c1[1]], [c2, c2 + 6], [c3, c3 + 4], [cm, cm + 4], [cm + 6, cm + 10], [cm + 12, cm + 16]];
  const calc: number[][] = [[k0[0], k0[1], k0[2]], k1, k2, k3, [f4, f4 + 4, f4 + 8], [f5, f5 + 4, f5 + 8], [f6, f6 + 4, f6 + 8]];
  const vals = ['7', '+12', '+15', '+16', '+15', '+12', '+7'];
  const sums = sq(scene, 3, 'seven twelve fifteen sixteen fifteen twelve seven');
  const tUp = wf(scene, 3, 'add up');
  const t84 = wf(scene, 4, 'eighty four');
  const Cell: React.FC<{ x: number; w: number; t: number; children: React.ReactNode; y: number }> = ({ x, w, t, children, y }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, boxSizing: 'border-box', border: `4px solid ${C.line}`, borderRadius: 16, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, t, 10) }}>{children}</div>
  );
  return (
    <>
      {[['front', 110, 170], ['back', 290, 170], ['ways', 470, 480]].map(([h, x, w]) => (
        <div key={h as string} style={{ position: 'absolute', left: x as number, top: 138, width: w as number, height: 70, boxSizing: 'border-box', border: `4px solid ${C.line}`, borderRadius: 16, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, 0, 10) }}>{h}</div>
      ))}
      {ROWS.map(([p, q, tex], r) => {
        const y = 218 + r * 80;
        return (
          <div key={r}>
            <Cell x={110} y={y} w={170} t={cells[r][0]}><span style={{ color: SC[0] }}>{p}</span></Cell>
            <Cell x={290} y={y} w={170} t={cells[r][1]}><span style={{ color: SC[3] }}>{q}</span></Cell>
            <Cell x={470} y={y} w={480} t={calc[r][0]}><span /></Cell>
            <EqSplit x={500} y={y - 3} size={52} parts={splitCalc(tex).map((s, k) => [s, calc[r][k]] as [string, number])} />
          </div>
        );
      })}
      <EqSplit x={1010} y={290} size={56} parts={vals.slice(0, 4).map((v, i) => [v, sums[i]] as [string, number])} />
      <EqSplit x={1010} y={380} size={56} parts={[...vals.slice(4).map((v, i) => [i ? v : `{}${v}`, sums[i + 4]] as [string, number]), [f >= t84 ? `=\\ ${tG('84')}` : '=\\ ?', tUp]]} />
      <Mk x={1700} y={388} ok start={t84 + 10} size={64} />
      <Chip x={1040} y={560} start={wf(scene, 5, 'when would')} color={PURPLE} solid size={52}>When to use it</Chip>
      <Chip x={1040} y={660} start={wf(scene, 5, 'more students')} color={C.primary} solid size={52}>more students? one row</Chip>
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};
/** "a × b = c" -> ["a", "\times b", "= c"] */
const splitCalc = (t: string) => {
  const [l, r] = t.split(' = ');
  const [x, y] = l.split(' \\times ');
  return [x, `\\times ${y}`, `=\\ ${r}`];
};

// ============================================================ traps
const TrapCard: React.FC<{ y: number; letter: string; tex: string; note: string; start: number }> = ({ y, letter, tex, note, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1050, height: 150, boxSizing: 'border-box', background: 'rgba(239,67,67,0.08)', border: `5px solid ${C.red}`, borderRadius: 24, opacity: o, transform: `translateY(${(1 - o) * 18}px)`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px' }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: C.red, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <Tex tex={tex} size={52} />
      <div style={{ fontSize: 48, fontWeight: 800, color: C.red, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{note}</div>
    </div>
  );
};
const RX = 1250;
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tA = wf(scene, 0, 'at least one'), tAz = wf(scene, 0, 'zero');
  const tB8 = wf(scene, 1, 'only eight'), tBs = sq(scene, 1, 'six three nine', 'but');
  const tD4 = wf(scene, 2, 'four spots'), tD = tD4 - 30; // boxes first, then the bars land in them
  const tE = wf(scene, 4, 'pick any'), tE6 = wf(scene, 4, 'six fours');
  const tF = wf(scene, 5, 'different pencils'), tI = wf(scene, 5, 'identical');
  const box = (k: number, n: number, w: number, y: number, t: number, col = C.line) => (
    <rect key={k} x={RX + 10 + k * (w + 8)} y={y} width={w} height={w} rx={12} fill="#fff" stroke={col} strokeWidth={4} opacity={ease(f, t + k * 3, 8)} />
  );
  const sw1 = ease(f, tF + 12, 30), sw2 = ease(f, wf(scene, 5, 'so most'), 30);
  const e = (g: number, o: number) => 1 - ease(f, g, 8) * o;
  return (
    <>
      <TrapCard y={130} letter="A" tex={'10'} note="everyone gets at least 1" start={wf(scene, 0, 'ten', 0, -4)} />
      <TrapCard y={295} letter="B" tex={'56'} note="picks 3 of only 8 spots" start={wf(scene, 1, 'fifty six', 0, -4)} />
      <TrapCard y={460} letter="D" tex={'126'} note="picks 4 of 9 spots" start={wf(scene, 2, 'one hundred', 0, -4)} />
      <TrapCard y={625} letter="E" tex={'4096'} note="pencils all different" start={wf(scene, 4, 'four thousand', 0, -4)} />
      {/* A: everybody gets one */}
      <div style={{ opacity: e(a(1, 0), 1) }}>
        <Svg>
          {range(4).map((k) => (
            <g key={k}>
              <rect x={RX + k * 150} y={190} width={130} height={90} rx={16} fill="#fff" stroke={SC[k]} strokeWidth={5} opacity={ease(f, tA - 8 + k * 6, 8)} />
              {f >= tA + k * 6 && <Pencil cx={RX + 65 + k * 150} cy={235} w={90} s={pop(f, tA + k * 6, 30)} />}
            </g>
          ))}
        </Svg>
      </div>
      <Lbl x={RX} y={120} start={wf(scene, 0, 'everybody')} end={a(1, 0)} size={48} color={C.ink}>everyone gets 1</Lbl>
      <Chip x={RX} y={330} start={tAz} end={a(1, 0)} color={C.green} solid size={52}>0 is allowed</Chip>
      {/* B: 8 spots vs 9 */}
      <Svg>
        <g opacity={ease(f, a(1, 0), 6) * (1 - ease(f, a(2, 0), 8))}>{range(8).map((k) => box(k, 8, 66, 190, tB8))}</g>
        {f >= tBs[2] && <rect x={RX + 10 + 8 * 74} y={190} width={66} height={66} rx={12} fill="#fff" stroke={C.green} strokeWidth={6} opacity={(1 - ease(f, a(2, 0), 8)) * ease(f, tBs[2], 8)} />}
      </Svg>
      <Lbl x={RX} y={275} start={tB8} end={a(2, 0)} size={48} color={C.red}>8 spots</Lbl>
      <EqSplit x={RX} y={350} size={64} end={a(2, 0)} parts={[['6', tBs[0]], ['+\\ 3', tBs[1]], ['=\\ 9', tBs[2]]]} />
      {/* D: four dividers out of nine */}
      <Svg>
        <g opacity={ease(f, a(2, 0), 6) * (1 - ease(f, a(4, 0), 8))}>
          {range(9).map((k) => box(k, 9, 58, 190, tD))}
          {[1, 3, 5, 7].map((k, b) => f >= tD4 + b * 6 && <Bar key={b} cx={RX + 10 + k * 66 + 29} cy={223} h={50} s={pop(f, tD4 + b * 6, 30)} color={b === 3 && f >= a(3, 0) ? C.red : undefined} />)}
          {f >= a(3, 0) && <path d={`M${RX + 10 + 7 * 66 - 10} 193 l78 60 m0 -60 l-78 60`} stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={ease(f, a(3, 0), 8)} />}
        </g>
      </Svg>
      <Lbl x={RX} y={290} start={wf(scene, 3, 'four parts')} end={a(4, 0)} size={48} color={C.ink}>3 dividers → 4 parts</Lbl>
      {/* E: any of four, six fours */}
      <Svg>
        <g opacity={ease(f, tE, 8) * (1 - ease(f, a(5, 0), 8))}>
          <Pencil cx={RX + 75} cy={200} w={110} />
          {range(4).map((k) => <path key={k} d={`M${RX + 70} 235 L${RX + 68 + k * 155} 320`} stroke={PURPLE} strokeWidth={5} strokeLinecap="round" />)}
        </g>
      </Svg>
      {range(4).map((k) => <Chip key={k} x={RX + k * 155} y={325} start={tE} end={a(5, 0)} color={SC[k]} size={48}>{ORD[k]}</Chip>)}
      <EqSplit x={1195} y={440} size={56} end={a(5, 0)} parts={range(6).map((k) => [k ? '\\times 4' : '4', tE6 + k * 4] as [string, number])} />
      {/* E2: different vs identical pencils */}
      <Lbl x={RX} y={110} start={tF} size={48} color={C.red}>different pencils</Lbl>
      <Svg>
        <g opacity={ease(f, tF - 6, 8)}>
          {[1380, 1620].map((x, i) => <Desk key={i} cx={x} ty={190} i={i} sc={0.5} />)}
          <Pencil cx={lerp(1380, 1620, sw1)} cy={218} w={80} fill="#ef4343" />
          <Pencil cx={lerp(1620, 1380, sw1)} cy={218} w={80} fill="#3c83f6" />
        </g>
        <g opacity={ease(f, tI - 6, 8)}>
          {[1380, 1620].map((x, i) => <Desk key={i} cx={x} ty={470} i={i} sc={0.5} />)}
          <Pencil cx={lerp(1380, 1620, sw2)} cy={498} w={80} />
          <Pencil cx={lerp(1620, 1380, sw2)} cy={498} w={80} />
        </g>
      </Svg>
      <Lbl x={RX} y={395} start={tI} size={48} color={C.green}>identical pencils</Lbl>
      <Chip x={1185} y={655} start={wf(scene, 5, 'counted many')} color={PURPLE} solid size={48}>same amounts, same way</Chip>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} size={size} start={start}>
    Now a teacher gives 7 identical erasers to 3 students. A student may get no erasers. In how many ways can she give out all the erasers?
  </Card>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, wf(scene, 0, 'now', 0, -4), 14);
  const t7 = wf(scene, 0, 'seven');
  return (
    <>
      <VCard x={90} y={135} w={1040} size={50} start={wf(scene, 0, 'now', 0, -10)} />
      <Svg>
        {[1290, 1520, 1750].map((x, i) => <Desk key={i} cx={x} ty={160} i={i} sc={1} t="?" tsize={64} op={o} />)}
        {range(7).map((k) => f >= t7 + k * 4 && <Eraser key={k} cx={190 + 140 * k} cy={640} w={110} s={pop(f, t7 + k * 4, 30)} />)}
      </Svg>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={135} w={1180} size={48} start={-999} />
    <Svg>
      {range(7).map((k) => <Eraser key={k} cx={190 + 140 * k} cy={470} w={100} />)}
      {[380, 620, 860].map((x, i) => <Desk key={i} cx={x} ty={550} i={i} sc={0.8} t="?" tsize={52} />)}
    </Svg>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const V9 = (k: number) => 560 + 100 * k;
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tSp = wf(scene, 0, 'nine spots');
  const tEr = wf(scene, 0, 'seven erasers');
  const tBar = wf(scene, 0, 'two dividers', 0, 0, 1);
  const fadeRow = 1 - ease(f, a(3, 0), 8);
  const e1 = sq(scene, 1, 'nine eight seventy');
  const th = wf(scene, 1, 'half'), tIs = wf(scene, 1, 'half of that is', 3);
  const t36 = wf(scene, 2, 'thirty six');
  const tn = wf(scene, 3, 'takes none');
  const hdr = (k: number) => (k === 0 ? tn : wf(scene, 4, 'first student takes') - 6 + k * 4);
  const val = (k: number) => (k === 0 ? wf(scene, 3, 'eight ways') : wf(scene, 4, 'one way fewer') + k * 5);
  const e4 = sq(scene, 4, 'eight seven down one');
  const t36b = wf(scene, 4, 'thirty six');
  const BX = (k: number) => 380 + 130 * k;
  const ER = [0, 1, 2, 4, 5, 6, 8];
  return (
    <>
      <Svg>
        {[200, 460, 720].map((x, i) => <Desk key={i} cx={x} ty={135} i={i} sc={0.9} t={f < tn ? (f >= tBar + 24 && f < a(3, 0) ? ['3', '3', '1'][i] : undefined) : i === 0 && f < a(4, 0) ? '0' : undefined} dash={i === 0 && f >= tn && f < a(4, 0)} hi={i === 0 && f >= tn} />)}
        <g opacity={fadeRow}>
          {range(9).map((k) => <Spot key={k} cx={V9(k)} cy={480} w={90} op={ease(f, tSp + k * 3, 10)} />)}
          {ER.map((k, n) => f >= tEr + n * 5 && <Eraser key={k} cx={V9(k)} cy={480} w={74} s={pop(f, tEr + n * 5, 30)} />)}
          {[3, 7].map((k, b) => f >= tBar + b * 8 && <Bar key={k} cx={V9(k)} cy={480} h={110} s={pop(f, tBar + b * 8, 30)} />)}
        </g>
      </Svg>
      <Chip x={900} y={190} start={wf(scene, 0, 'two dividers')} color={PURPLE} solid size={48}>3 students → 2 dividers</Chip>
      <div style={{ opacity: fadeRow }}>
        <EqSplit x={110} y={590} size={64} parts={[['9', e1[0]], ['\\times 8', e1[1]], ['=\\ 72', e1[2]]]} end={a(3, 0)} />
        <Chip x={640} y={595} start={wf(scene, 1, 'counted twice')} end={a(3, 0)} color={C.red} solid size={48}>each row counted twice</Chip>
        <EqSplit x={110} y={700} size={64} parts={[['72', th], ['\\div 2', th + 4], [f >= t36 ? `=\\ ${tG('36')}` : '=\\ ?', tIs]]} end={a(3, 0)} />
      </div>
      <Chime at={lineEnd(scene, 2)} />
      {/* check: first student takes none */}
      <Lbl x={110} y={455} start={tn} size={48} color={C.muted}>1st takes</Lbl>
      <Lbl x={110} y={545} start={tn} size={48} color={C.muted}>ways</Lbl>
      {range(8).map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: BX(k), top: 450, width: 118, height: 76, boxSizing: 'border-box', border: `4px solid ${SC[0]}`, borderRadius: 16, background: '#fff', fontSize: 56, fontWeight: 900, color: SC[0], display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, hdr(k), 8) }}>{k}</div>
          <div style={{ position: 'absolute', left: BX(k), top: 540, width: 118, height: 76, boxSizing: 'border-box', border: `4px solid ${C.primary}`, borderRadius: 16, background: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, val(k), 8) }}>{8 - k}</div>
        </div>
      ))}
      <EqSplit x={110} y={680} size={56} parts={[['8', e4[0]], ['+ 7', e4[1]], ['+ 6 + 5 + 4 + 3 + 2', e4[2]], ['+ 1', e4[3]], [`=\\ ${tG('36')}`, t36b]]} />
      <Mk x={1180} y={690} ok start={t36b + 10} size={64} />
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A3P = [0, 1, 3, 6, 7, 8], A3b = [2, 4, 5];
  const tR = wf(scene, 0, 'line them up'), tBr = wf(scene, 0, 'dividers');
  const tS = wf(scene, 1, 'count all');
  const tC = wf(scene, 1, 'choose which');
  return (
    <>
      <Svg>
        {range(9).map((k) => {
          const bar = A3b.includes(k);
          const g1 = ease(f, tS + 2 + k * 3, 10) * (1 - ease(f, tC - 2, 8));
          const g2 = bar ? ease(f, tC + A3b.indexOf(k) * 8, 12) : 0;
          return <Spot key={k} cx={X9(k)} cy={360} w={100} op={ease(f, tS, 10)} glow={Math.max(g1, g2)} />;
        })}
        {A3P.map((k, p) => f >= tR + p * 4 && <Pencil key={k} cx={X9(k)} cy={360} w={90} s={pop(f, tR + p * 4, 30)} />)}
        {A3b.map((k, b) => f >= tBr + b * 5 && <Bar key={k} cx={X9(k)} cy={360} h={120} s={pop(f, tBr + b * 5, 30)} />)}
        {IX.map((x, i) => <Desk key={i} cx={x} ty={560} i={i} sc={0.6} tray={false} op={ease(f, wf(scene, 0, 'share identical') + i * 6, 10)} />)}
      </Svg>
      <TexRow x={480} y={150} size={64} start={wf(scene, 0, 'one fewer')} tex={'4\\ \\text{people} \\to 3\\ \\text{dividers}'} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy sharing!" />
    </>
  );
};
