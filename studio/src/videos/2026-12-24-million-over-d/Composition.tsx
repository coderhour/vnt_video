import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, Badge, Band, BLU, Bubbles, Card, Chime, ChoiceRow, Eq, ERR, Fig, GRN, Grid, OK, Parts, PNK, Rule, Say, SLUG, Stamp, Tag, TICK, Tile, ValuePill, Verdict, VIO, Vis, MarkIcon, wf, wfs } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [16, 20, 21, 25, 49];
const GREY = '#5b6475';
const GC = '#0cc281';
const VC = '#7b61ff';
const AC = '#f59f0a';
const M = '1{,}000{,}000';
const W = '10{,}000';

/** Mark for a fraction: an inline-block, so the sweep covers it from top to bottom. */
const FracMark: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on ?? 1e9, 18);
  return <span style={{ display: 'inline-block', padding: '0 4px', borderRadius: 8, background: `linear-gradient(${C.primarySoft}, ${C.primarySoft}) no-repeat 0 0 / ${p * 100}% 100%` }}>{children}</span>;
};

/** The question text, marks timed per call: [10^6, d, fraction, square, cube]. */
const QText: React.FC<{ size: number; m?: number[] }> = ({ size, m }) => {
  const mk = (i: number, t: React.ReactNode) => (m ? <Mark on={m[i]}>{t}</Mark> : t);
  return (
    <>
      How many positive divisors {mk(1, <Tex tex="d" size={size * 1.15} />)} of {mk(0, <Tex tex="10^6" size={size * 1.1} />)} make <FracMark on={m?.[2]}><Tex tex="\dfrac{10^6}{d}" size={size} /></FracMark> a {mk(3, 'perfect square')} or a {mk(4, 'perfect cube')}?
    </>
  );
};
const VText: React.FC<{ size: number }> = ({ size }) => (
  <>
    How many divisors <Tex tex="d" size={size * 1.15} /> of 10,000 make <Tex tex={`\\dfrac{${W}}{d}`} size={size} /> a perfect square or a perfect cube?
  </>
);
const TextCard: React.FC<{ x?: number; y: number; w?: number; size: number; pad?: string; children: React.ReactNode }> = ({ x = 120, y, w = 1680, size, pad = '24px 36px', children }) => (
  <Card x={x} y={y} w={w} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: pad }}>{children}</Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig x={960} y={290} center num={M} size={140} pulse={[wf(scene, 0, 'square'), wf(scene, 0, 'cube')]} />
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const picks = ['sixteen', 'twenty', 'twenty one', 'twenty five', 'forty nine'].map((p) => wf(scene, 3, p));
  return (
    <Bg>
      <TextCard y={150} size={62}>
        <QText size={62} m={[wf(scene, 1, 'ten'), wf(scene, 1, 'd'), wf(scene, 2, 'one million'), wf(scene, 2, 'perfect square'), wf(scene, 2, 'perfect cube')]} />
      </TextCard>
      <Eq x={160} y={478} start={wf(scene, 1, 'one million')} tex={`10^6 = ${M}`} size={64} color={GREY} />
      <Say x={900} y={478} start={wf(scene, 1, 'or factors')} size={56} color={GREY}>divisor = factor</Say>
      <ChoiceRow x={395} y={650} items={CH} size={64} cw={210} gap={20} start={() => -20} pulse={(i) => picks[i]} />
    </Bg>
  );
};

// ---------- asked ----------
const Chip: React.FC<{ x: number; y: number; w: number; start: number; color: string; parts: [string, number][]; label: string }> = ({ x, y, w, start, color, parts, label }) => (
  <Card x={x} y={y} w={w} start={start} color={color} style={{ height: 112 }}>
    <div style={{ position: 'absolute', left: 30, top: 16, fontSize: 52, fontWeight: 800, color }}>{label}</div>
    <Parts x={250} y={12} parts={parts} size={64} />
  </Card>
);
const Asked: SceneComponent = ({ scene }) => {
  const a = wfs(scene, 0, 'three times three nine');
  const b = wfs(scene, 1, 'two times two times two eight');
  return (
    <Bg>
      <TextCard y={125} size={48} pad="12px 30px"><QText size={48} /></TextCard>
      <ChoiceRow x={435} y={356} items={CH} size={50} cw={190} gap={20} start={() => -20} />
      <Chip x={120} y={472} w={740} start={wf(scene, 0, 'square')} color={GC} label="square" parts={[['3', a[0]], ['{}\\times 3', a[2]], ['{}= 9', a[3]]]} />
      <Chip x={940} y={472} w={860} start={wf(scene, 1, 'cube')} color={VC} label="cube" parts={[['2', b[0]], ['{}\\times 2', b[2]], ['{}\\times 2', b[4]], ['{}= 8', b[5]]]} />
      <Bubbles cx={720} cy={719} r={114} start={wf(scene, 2, 'square')} labels={false} />
      <Say x={400} y={684} center start={wf(scene, 2, 'square')} size={52} color={GRN}>squares</Say>
      <Say x={1015} y={684} center start={wf(scene, 2, 'cube')} size={52} color={VIO}>cubes</Say>
      <Tag x={1190} y={678} start={wf(scene, 2, 'that divisor')} color={GREY} size={54}>count each d once</Tag>
    </Bg>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <TextCard y={140} w={1080} size={48}><QText size={48} /></TextCard>
    <ChoiceRow x={120} y={476} items={CH} size={50} cw={192} gap={20} start={() => -20} />
    <Fig x={160} y={606} num="10^6" size={78} />
    <Countdown scene={scene} seconds={5} x={1530} y={560} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <TextCard y={140} w={1080} size={48}><VText size={48} /></TextCard>
    <Fig x={160} y={580} num={W} size={92} />
    <Countdown scene={scene} seconds={5} x={1530} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1: flip ----------
const D_COL = ['1', '2', '4', '5', '8', '⋮', '1,000,000'];
const R_COL = ['1', '⋮', '125,000', '200,000', '250,000', '500,000', '1,000,000'];
const PAIRS = [[0, 6], [1, 5], [2, 4], [3, 3], [4, 2], [6, 0]]; // d row -> result row (d × result = 1,000,000)
const Sol1Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const tens = wf(scene, 0, 'six tens');
  const pair = wf(scene, 2, 'pair');
  const pt = (k: number) => pair + k * 11;
  const RY = (k: number) => 270 + k * 78;
  const gone = 1 - ease(f, wf(scene, 3, 'hunt'), 14);
  const cell = (key: string, x: number, k: number, t: string, start: number, col: string) => (
    <Say key={key} x={x} y={RY(k) - 37} center start={start} size={54} color={t === '⋮' ? C.muted : col}>{t}</Say>
  );
  return (
    <Bg>
      <Vis b={l1}>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <div key={k}>
            <Tile x={375 + k * 210} y={300} v={10} size={120} fs={62} start={tens + k * 7} />
            {k < 5 && <Say x={375 + k * 210 + 165} y={316} center start={tens + k * 7 + 4} size={64} color={C.muted}>×</Say>}
          </div>
        ))}
        <Eq x={960} y={520} center start={wf(scene, 0, 'one million')} tex={`10^6 = ${M}`} size={96} />
      </Vis>
      <Vis a={l1} b={l2}>
        <Tag x={150} y={190} start={wf(scene, 1, 'd equals')} color={GREY} size={60}>test d = 8</Tag>
        <Parts x={150} y={340} size={84} parts={[[`${M} \\div 8`, wf(scene, 1, 'one million')], ['{}= 125{,}000', wf(scene, 1, 'one hundred')]]} />
        <Parts x={150} y={490} size={84} parts={[[`125{,}000 = 50 \\times 50 \\times 50`, wf(scene, 1, 'fifty cubed')]]} />
        <Tag x={1230} y={500} start={wf(scene, 1, 'cubed')} color={VIO} size={56}>cube</Tag>
        <Verdict x={150} y={660} start={wf(scene, 1, 'eight works')} ok text="d = 8 works" size={64} />
      </Vis>
      <Vis a={l2}>
        <div style={{ opacity: gone }}>
          <Say x={300} y={135} center start={l2} size={56} color={GREY}><Tex tex="d" size={66} /></Say>
          {D_COL.map((t, k) => {
            const i = PAIRS.findIndex((p) => p[0] === k);
            return cell(`d${k}`, 300, k, t, i < 0 ? pair + 20 : pt(i), C.ink);
          })}
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            {PAIRS.map(([d, r], i) => {
              const p = ease(f, pt(i) + 4, 14);
              if (p < 0.02) return null;
              const [x1, y1, x2, y2] = [450, RY(d), 740, RY(r)];
              const L = Math.hypot(x2 - x1, y2 - y1);
              const [ux, uy] = [(x2 - x1) / L, (y2 - y1) / L];
              const col = [GREY, BLU, GRN, PNK, VIO, AMB][i];
              const [hx, hy] = [x1 + (x2 - x1) * p, y1 + (y2 - y1) * p];
              return (
                <g key={i} stroke={col} strokeWidth={6} strokeLinecap="round" fill="none">
                  <path d={`M ${x1} ${y1} L ${hx} ${hy}`} />
                  <path d={`M ${hx - 24 * ux + 13 * uy} ${hy - 24 * uy - 13 * ux} L ${hx} ${hy} L ${hx - 24 * ux - 13 * uy} ${hy - 24 * uy + 13 * ux}`} />
                </g>
              );
            })}
          </svg>
          <Say x={1120} y={270} start={wf(scene, 2, 'multiply')} size={60}><Tex tex="d" size={70} /> × result</Say>
          <Eq x={1120} y={360} start={wf(scene, 2, 'one million')} tex={`= ${M}`} size={76} />
          <Tag x={1120} y={530} start={wf(scene, 2, 'exactly one')} color={GREY} size={54}>one d for each factor</Tag>
        </div>
        <Say x={900} y={140} center start={l2} size={56} color={GREY}>result</Say>
        {R_COL.map((t, k) => {
          const i = PAIRS.findIndex((p) => p[1] === k);
          return cell(`r${k}`, 900, k, t, i < 0 ? pair + 30 : pt(i) + 14, C.ink);
        })}
        <Say x={1180} y={300} start={wf(scene, 3, 'count')} size={72}>Count the results:</Say>
        <Say x={1180} y={420} start={wf(scene, 3, 'squares')} size={72} color={GRN}>squares</Say>
        <Say x={1180} y={520} start={wf(scene, 3, 'or cubes')} size={72}>or <span style={{ color: VIO }}>cubes</span></Say>
      </Vis>
    </Bg>
  );
};

// ---------- sol1: grid ----------
const GN = { n: 7, sp: 78, ox: 300, oy: 680, r: 22 };
const TOP = GN.oy - 6 * GN.sp;
const RIGHT = GN.ox + 6 * GN.sp;
const evenEven = (a: number, b: number) => a % 2 === 0 && b % 2 === 0;
const cubeCube = (a: number, b: number) => a % 3 === 0 && b % 3 === 0;
const corner6 = (a: number, b: number) => (a === 0 || a === 6) && (b === 0 || b === 6);
const GRID_DONE = { dotAt: () => -100, xLabels: -100, yLabels: -100, titles: -100 } as const;
const SQ_DONE: Rule = { kind: 'fill', test: evenEven, at: -100 };
const CU_DONE: Rule = { kind: 'ring', test: cubeCube, at: -100 };
const DotTag: React.FC<{ start: number }> = ({ start }) => <Tag x={940} y={748} start={start} color={GREY} size={48}>each dot = one result</Tag>;
/** One band per index, each at its own frame. */
const bandsAt = (kind: 'col' | 'row', idx: number[], color: string, t: number[], end?: number): Band[] => idx.map((i, k) => ({ kind, idx: [i], color, at: t[k] ?? t[0], end }));

const Sol1Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = wf(scene, 0, 'two times five');
  const gather = wf(scene, 0, 'six twos');
  const g = ease(f, gather, 22);
  const tx = (k: number) => 120 + k * (150 - 38 * g);
  const ks = [0, 1, 2, 3, 4, 5];
  const tw = wf(scene, 1, 'twos');
  const fv = wf(scene, 1, 'fives');
  const dim = (keep: boolean, t: number) => (keep ? 0 : 0.6 * ease(f, t, 12));
  const dash = (top: number, w: number, t: number) => <div style={{ position: 'absolute', left: 108, top, width: w, height: 124, borderRadius: 24, border: `6px dashed ${C.ink}`, opacity: ease(f, t, 12), boxSizing: 'border-box' }} />;
  const l3 = at(scene, 3);
  const dots = wf(scene, 3, 'that makes');
  const sv = wfs(scene, 3, 'seven by seven');
  return (
    <Bg>
      <Vis b={at(scene, 2)}>
        {ks.map((k) => (
          <div key={k}>
            <Tile x={120 + k * 150} y={300} v={10} fs={52} start={-20} end={split + k * 4} />
            {k < 5 && <Say x={120 + k * 150 + 125} y={310} center start={-20} end={split} size={56} color={C.muted}>×</Say>}
            <Tile x={tx(k)} y={300} v={2} start={split + 4 + k * 4} dim={dim(k < 2, tw)} />
            <Tile x={tx(k)} y={440} v={5} start={split + 4 + k * 4} dim={dim(k < 1, fv)} />
          </div>
        ))}
        <Parts x={1060} y={270} size={76} parts={[['10', wf(scene, 0, 'ten')], ['{}= 2 \\times 5', split]]} />
        <Say x={1060} y={410} start={gather} size={56} color={BLU}>six twos</Say>
        <Say x={1305} y={410} start={wf(scene, 0, 'six fives')} size={56}>× <span style={{ color: PNK }}>six fives</span></Say>
        <Eq x={1060} y={510} start={wf(scene, 0, 'six fives')} tex={'2^6 \\times 5^6'} size={64} color={C.muted} />
        {dash(288, 236, tw)}
        {dash(428, 124, fv)}
        <Tag x={120} y={590} start={wf(scene, 1, 'factor')} color={GREY} size={50}>one factor uses some</Tag>
      </Vis>
      <Grid {...GN} dotAt={(a, b) => dots + (b * 7 + a) * 1.1} xLabels={wf(scene, 2, 'zero')} yLabels={wf(scene, 2, 'zero', 1)} titles={wf(scene, 2, 'twos')} titleY={wf(scene, 2, 'fives')} />
      <Tag x={940} y={290} start={wf(scene, 2, 'seven options')} color={BLU} size={54}>twos: 7 options</Tag>
      <Tag x={940} y={395} start={wf(scene, 2, 'seven options', 1)} color={PNK} size={54}>fives: 7 options</Tag>
      <Parts x={940} y={530} size={76} parts={[['7', sv[0]], ['{}\\times 7', sv[2]], ['{}= 49 \\text{ factors}', wf(scene, 3, 'forty nine')]]} />
      <DotTag start={l3 + 60} />
    </Bg>
  );
};

const Sol1Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arc = (x1: number, x2: number, y: number, up: boolean, col: string, t: number) => (
    <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + (up ? -110 : 110)} ${x2} ${y}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - ease(f, t, 20))} opacity={f >= t ? 1 : 0} />
  );
  const evens = [0, 2, 4, 6];
  const ev = wfs(scene, 1, 'zero two four or six').filter((_, k) => k !== 3);
  const fo = wfs(scene, 2, 'four times four is sixteen');
  const num = wf(scene, 0, 'number times itself');
  const bands = [...bandsAt('col', evens, GRN, ev), ...bandsAt('row', evens, GRN, [wf(scene, 2, 'fives')])];
  return (
    <Bg>
      <Grid {...GN} {...GRID_DONE} bands={bands} rules={[{ kind: 'fill', test: evenEven, at: fo[0], stagger: 0.7 }]} />
      <DotTag start={-100} />
      <Vis b={wf(scene, 1, 'even') - 8}>
        {[0, 1].map((g) => (
          <div key={g}>
            <Tile x={940 + g * 260} y={290} v={2} size={90} start={num + g * 13} />
            <Tile x={1040 + g * 260} y={290} v={5} size={90} start={num + g * 13} />
          </div>
        ))}
        <Say x={1165} y={302} center start={num + 13} size={60} color={C.muted}>×</Say>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          {arc(985, 1245, 282, true, BLU, wf(scene, 0, 'twos'))}
          {arc(1085, 1345, 388, false, PNK, wf(scene, 0, 'fives'))}
        </svg>
        <Tag x={1450} y={296} start={wf(scene, 0, 'pairs')} color={GRN} size={54}>pairs</Tag>
      </Vis>
      <Say x={940} y={240} start={wf(scene, 1, 'even')} size={60} color={GRN}>even:</Say>
      {evens.map((n, k) => <Say key={n} x={1130 + k * 80} y={240} start={ev[k]} size={60} color={GRN}>{n}{k < 3 ? ',' : ''}</Say>)}
      <Tag x={940} y={325} start={wf(scene, 1, 'four options')} color={BLU} size={52}>twos: 4 options</Tag>
      <Tag x={940} y={425} start={wf(scene, 2, 'four options')} color={PNK} size={52}>fives: 4 options</Tag>
      <Parts x={940} y={525} size={84} color={GC} parts={[['4', fo[0]], ['{}\\times 4', fo[2]], ['{}= 16', fo[4]]]} />
      <Tag x={940} y={655} start={wf(scene, 2, 'square factors')} color={GRN} size={52}>square factors</Tag>
    </Bg>
  );
};

const Sol1Cubes: SceneComponent = ({ scene }) => {
  const th = [0, 3, 6];
  const ts = wfs(scene, 1, 'zero three or six').filter((_, k) => k !== 2);
  const row = wf(scene, 1, 'fives');
  const mu = wfs(scene, 1, 'three times three nine');
  const bands = [...bandsAt('col', th, VIO, ts), ...bandsAt('row', th, VIO, [row])];
  const used = wf(scene, 0, 'number used');
  return (
    <Bg>
      <Grid {...GN} {...GRID_DONE} bands={bands} rules={[SQ_DONE, { kind: 'ring', test: cubeCube, at: mu[0], stagger: 0.7 }]} />
      <DotTag start={-100} />
      <Vis b={at(scene, 1)}>
        {[0, 1, 2].map((k) => (
          <div key={k}>
            <Tile x={940 + k * 170} y={230} v={2} size={96} start={used + k * 9} />
            <Tile x={940 + k * 170} y={336} v={5} size={96} start={used + k * 9} />
            {k < 2 && <Say x={940 + k * 170 + 133} y={290} center start={used + k * 9 + 6} size={60} color={C.muted}>×</Say>}
          </div>
        ))}
        <Tag x={940} y={490} start={wf(scene, 0, 'groups')} color={BLU} size={52}>twos: groups of 3</Tag>
        <Tag x={940} y={590} start={wf(scene, 0, 'fives')} color={PNK} size={52}>fives: groups of 3</Tag>
      </Vis>
      {th.map((n, k) => <Say key={n} x={940 + k * 90} y={250} start={ts[k]} size={68} color={VIO}>{n}{k < 2 ? ',' : ''}</Say>)}
      <Parts x={940} y={370} size={84} color={VC} parts={[['3', mu[0]], ['{}\\times 3', mu[2]], ['{}= 9', mu[3]]]} />
      <Tag x={940} y={500} start={wf(scene, 1, 'cube factors')} color={VIO} size={52}>cube factors</Tag>
    </Bg>
  );
};

const Sol1Both: SceneComponent = ({ scene }) => {
  const l4 = at(scene, 4);
  const l5 = at(scene, 5);
  const zs = [wf(scene, 1, 'zero'), wf(scene, 1, 'six', 1)];
  const bands = [...bandsAt('col', [0, 6], AMB, zs, l4), ...bandsAt('row', [0, 6], AMB, zs, l4)];
  const tt = wfs(scene, 2, 'two times two four');
  const ans = wf(scene, 5, 'twenty one');
  const badge = wf(scene, 5, 'choice c');
  return (
    <Bg>
      <Grid {...GN} {...GRID_DONE} bands={bands} rules={[SQ_DONE, CU_DONE, { kind: 'amber', test: corner6, at: wf(scene, 0, 'squares and cubes') }]} dim={{ at: at(scene, 3), end: l5, keep: corner6 }} />
      <Vis b={l5}>
        <ValuePill x={GN.ox} y={GN.oy} start={wf(scene, 3, 'one')} text="1" />
        <ValuePill x={RIGHT} y={GN.oy} start={wf(scene, 3, 'sixty four')} text="64" />
        <ValuePill x={GN.ox} y={TOP} start={wf(scene, 3, 'fifteen')} text="15,625" anchor="l" />
        <ValuePill x={RIGHT} y={TOP} start={wf(scene, 3, 'one million')} text="1,000,000" anchor="r" />
        <Tag x={RIGHT - 200} y={GN.oy - 122} start={wf(scene, 3, 'six twos')} color={BLU} size={48}>six twos</Tag>
        <Tag x={GN.ox - 20} y={TOP + 46} start={wf(scene, 3, 'six fives')} color={PNK} size={48}>six fives</Tag>
      </Vis>
      <Vis b={l4}>
        <DotTag start={-100} />
        <Tag x={940} y={240} start={wf(scene, 0, 'counted')} color={AMB} size={54}>counted twice</Tag>
        <Say x={940} y={345} start={wf(scene, 1, 'even')} size={54}>even</Say>
        <Say x={1080} y={345} start={wf(scene, 1, 'and a multiple')} size={54}>AND a multiple of 3:</Say>
        <Say x={940} y={420} start={zs[0]} size={72} color={AC}>0</Say>
        <Say x={1000} y={420} start={zs[1]} size={72} color={AC}>or 6</Say>
        <Parts x={940} y={545} size={84} color={AC} parts={[['2', tt[0]], ['{}\\times 2', tt[2]], ['{}= 4', tt[3]]]} />
      </Vis>
      <Confetti x={1450} y={620} start={ans} seed={21} />
      <Parts x={940} y={290} size={96} parts={[
        [`\\textcolor{${GC}}{16}`, wf(scene, 4, 'sixteen')], [`{}+ \\textcolor{${VC}}{9}`, wf(scene, 4, 'plus nine')], [`{}- \\textcolor{${AC}}{4}`, wf(scene, 4, 'minus')],
        [`{}= \\textcolor{${OK}}{21}`, ans]]} />
      <Tag x={1230} y={430} start={wf(scene, 4, 'counted twice')} end={l5} color={AMB} size={52}>counted twice</Tag>
      <Badge x={1400} y={620} start={badge} text="C: 21" />
      <Chime at={badge + 12} />
    </Bg>
  );
};

// ---------- sol2 ----------
const ROOTS = [1, 2, 4, 5, 10, 20, 25, 50, 100];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const dbl = w(1, 'doubles');
  const ff = wfs(scene, 2, 'four times four sixteen');
  const trip = w(3, 'three times');
  const list = wfs(scene, 4, 'factors one two four five ten twenty twenty five fifty one hundred nine');
  const rootAt = [1, 2, 3, 4, 5, 6, 7, 9, 10].map((k) => list[k]);
  const last = wfs(scene, 6, 'one two five or ten four');
  const six = w(5, 'used six');
  const clearCubes = w(5, 'every count');
  return (
    <Bg>
      <Tag x={120} y={150} start={w(2, 'sixteen squares')} color={GRN} size={52}>squares: 16</Tag>
      <Tag x={580} y={150} start={list[12]} color={VIO} size={52}>cubes: 9</Tag>
      <Tag x={950} y={150} start={last[5]} color={AMB} size={52}>both: 4</Tag>

      {/* squares */}
      <Vis b={L(1)}>
        <Say x={960} y={270} center start={w(0, 'square factor')} size={66} color={GRN}>square factor =</Say>
        <Eq x={960} y={390} center start={w(0, 'whole number')} tex={'\\text{number} \\times \\text{number}'} size={100} />
        <Say x={960} y={560} center start={w(0, 'call that')} size={62}>that number is the <span style={{ color: GRN }}>root</span></Say>
      </Vis>
      <Vis a={L(1)} b={L(2)}>
        <Say x={150} y={315} start={dbl} size={54} color={GREY}>root</Say>
        <Tile x={400} y={300} v={2} size={96} start={dbl} />
        <Tile x={506} y={300} v={5} size={96} start={dbl + 6} />
        <Say x={150} y={495} start={dbl + 20} size={54} color={GREY}>doubled</Say>
        {[2, 5, 2, 5].map((v, k) => <Tile key={k} x={400 + k * 106 + (k > 1 ? 70 : 0)} y={480} v={v} size={96} start={dbl + 22 + k * 6} />)}
        <Say x={647} y={492} center start={dbl + 32} size={60} color={C.muted}>×</Say>
        <Say x={1050} y={495} start={w(1, 'six or fewer')} size={60}>6 or fewer each</Say>
        <Say x={1050} y={315} start={w(1, 'three or fewer')} size={60} color={GRN}>3 or fewer each</Say>
      </Vis>
      <Vis a={L(2)} b={L(3)}>
        <Say x={150} y={310} start={w(2, 'zero')} size={62}>0 to 3 of each</Say>
        <Parts x={150} y={430} size={92} color={GC} parts={[['4', ff[0]], ['{}\\times 4', ff[2]], ['{}= 16 \\text{ roots}', ff[3]]]} />
        <Verdict x={150} y={610} start={w(2, 'sixteen squares')} ok text="16 squares, same as before" size={60} />
      </Vis>

      {/* cubes */}
      <Vis a={L(3)} b={L(4)}>
        <Say x={150} y={280} start={w(3, 'root')} size={60}>root used 3 times</Say>
        {[0, 1, 2].map((g) => (
          <div key={g}>
            <Tile x={150 + g * 300} y={385} v={2} size={96} start={trip + 7 * g} />
            <Tile x={252 + g * 300} y={385} v={5} size={96} start={trip + 7 * g} />
            {g < 2 && <Say x={150 + g * 300 + 249} y={398} center start={trip + 7 * g + 5} size={60} color={C.muted}>×</Say>}
          </div>
        ))}
        <Say x={150} y={550} start={w(3, 'tripled')} size={60}>tripled: 6 or fewer each</Say>
        <Say x={150} y={650} start={w(3, 'two or fewer')} size={60} color={VIO}>root: 2 or fewer each</Say>
      </Vis>
      <Vis a={L(4)} b={clearCubes}>
        <Parts x={150} y={290} size={80} parts={[['2 \\times 2', w(4, 'two twos')], ['{}\\times 5 \\times 5', w(4, 'two fives')], ['{}= 100', w(4, 'one hundred')]]} />
        <Say x={150} y={430} start={list[0]} size={58} color={VIO}>factors of 100 = the roots</Say>
        {ROOTS.map((r, k) => <Tile key={r} x={130 + k * 185} y={550} v={r} size={150} fs={64} color={VC} start={rootAt[k]} />)}
      </Vis>

      {/* both */}
      <Vis a={clearCubes} b={L(7)}>
        <Say x={150} y={290} start={w(5, 'multiple')} end={L(6)} size={60}>every count: a multiple of 6</Say>
        <Say x={150} y={290} start={w(6, 'at most')} size={60}>root: at most one 2 and one 5</Say>
        {[0, 1, 2, 3, 4, 5].map((g) => (
          <div key={g}>
            <Tile x={150 + g * 275} y={420} v={2} size={84} start={six + 4 * g} />
            <Tile x={240 + g * 275} y={420} v={5} size={84} start={six + 4 * g} />
            {g < 5 && <Say x={150 + g * 275 + 225} y={428} center start={six + 4 * g} size={56} color={C.muted}>×</Say>}
          </div>
        ))}
        <Say x={150} y={550} start={six} end={L(6)} size={60} color={AC}>root used 6 times</Say>
      </Vis>
      <Vis a={L(6)} b={w(7, 'pick')}>
        <Say x={150} y={610} start={w(6, 'root')} size={60} color={AC}>root:</Say>
        {[1, 2, 5, 10].map((r, k) => <Tile key={r} x={350 + k * 185} y={575} v={r} size={150} fs={64} color={AC} start={[last[0], last[1], last[2], last[4]][k]} />)}
      </Vis>

      {/* sum */}
      <Vis a={L(7)}>
        <Parts x={960} y={350} center size={120} parts={[
          [`\\textcolor{${GC}}{16}`, w(7, 'sixteen')], [`{}+ \\textcolor{${VC}}{9}`, w(7, 'plus nine')], [`{}- \\textcolor{${AC}}{4}`, w(7, 'minus')], ['{}= 21', w(7, 'twenty one')]]} />
        <MarkIcon ok size={90} x={1480} y={385} start={w(7, 'twenty one')} />
        <Say x={960} y={620} center start={w(7, 'pick')} size={62}>good when listing small factors</Say>
        <Say x={960} y={705} center start={w(7, 'beats')} size={62}>beats drawing a grid</Say>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ a: number; b?: number; letter: string; value: number; children: React.ReactNode }> = ({ a, b, letter, value, children }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 135, width: 1720, height: 690, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${ERR}`, background: 'rgba(255,255,255,0.7)' }} />
    <div style={{ position: 'absolute', left: 150, top: 180, background: C.card, borderRadius: 24, border: `6px solid ${ERR}`, padding: '10px 40px', fontSize: 92, fontWeight: 900 }}>
      <span style={{ color: C.muted, fontSize: 64, marginRight: 18 }}>{letter}</span>
      {value}
    </div>
    {children}
  </Vis>
);
const TG = { n: 7, sp: 66, ox: 1310, oy: 670, r: 19 };
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L = (i: number) => at(scene, i);
  const thumb = (rules: Rule[]) => <Grid {...TG} dotAt={() => -100} rules={rules} />;
  const one = w(1, 'one square');
  return (
    <Bg>
      <TrapCard a={-1} b={L(1)} letter="A" value={16}>
        {thumb([{ kind: 'fill', test: evenEven, at: w(0, 'squares'), stagger: 0.4 }])}
        <Say x={150} y={400} start={w(0, 'only')} size={64} color={GRN}>squares only</Say>
        <Verdict x={150} y={520} start={w(0, 'leaving')} text="cubes left out" size={72} />
      </TrapCard>
      <TrapCard a={L(1)} b={L(2)} letter="B" value={20}>
        {thumb([SQ_DONE, CU_DONE, { kind: 'amber', test: (a, b) => a + b === 0, at: one }])}
        <Parts x={560} y={200} size={80} parts={[['21 - 1 = 20', w(1, 'missed')]]} />
        <Verdict x={150} y={360} start={w(1, 'missed')} text="missed d = 1,000,000" size={64} />
        <Parts x={150} y={480} size={72} parts={[[`${M} \\div ${M}`, w(1, 'one million')], ['{}= 1', one]]} />
        <Eq x={150} y={600} start={one + 8} tex={'1 = 1 \\times 1'} size={72} color={GC} />
        <Say x={760} y={610} start={one + 8} size={60} color={GRN}>square</Say>
        <Eq x={150} y={705} start={w(1, 'square')} tex={'1 = 1 \\times 1 \\times 1'} size={72} color={VC} />
        <Say x={760} y={715} start={w(1, 'square')} size={60} color={VIO}>cube</Say>
      </TrapCard>
      <TrapCard a={L(2)} b={L(4)} letter="D" value={25}>
        {thumb([{ kind: 'fill', test: evenEven, at: w(2, 'sixteen'), stagger: 0.3 }, { kind: 'ring', test: cubeCube, at: w(2, 'nine'), stagger: 0.3 }, { kind: 'amber', test: corner6, at: w(3, 'both lists') }])}
        <Parts x={150} y={390} size={100} parts={[[`\\textcolor{${GC}}{16}`, w(2, 'sixteen')], [`{}+ \\textcolor{${VC}}{9}`, w(2, 'plus nine')], ['{}= 25', w(2, 'nine') + 12]]} />
        <Verdict x={150} y={580} start={w(3, 'counted twice')} text="4 counted twice" size={72} />
      </TrapCard>
      <TrapCard a={L(4)} letter="E" value={49}>
        {thumb([{ kind: 'fill', test: () => true, at: w(4, 'counts every'), stagger: 0.5, color: GREY }])}
        <Say x={560} y={215} start={w(4, 'counts every')} size={64}>every d</Say>
        <Parts x={150} y={400} size={80} parts={[[`${M} \\div 2`, w(4, 'd equals')], ['{}= 500{,}000', w(4, 'five hundred')]]} />
        <Verdict x={150} y={560} start={w(4, 'not a square')} text="not a square" size={68} />
        <Verdict x={150} y={670} start={w(4, 'not a cube')} text="not a cube" size={68} />
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <TextCard y={150} size={62}><VText size={62} /></TextCard>
    <Fig x={960} y={500} center num={W} size={115} pulse={[wf(scene, 0, 'square'), wf(scene, 0, 'cube')]} />
  </Bg>
);

// ---------- variant-answer ----------
const VG = { n: 5, sp: 104, ox: 330, oy: 660, r: 28 };
const VA: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const tens = w(0, 'four tens');
  const sq = wfs(scene, 1, 'zero two or four').filter((_, k) => k !== 2);
  const each = w(1, 'each');
  const s9 = wfs(scene, 1, 'three times three is nine');
  const cu = wfs(scene, 1, 'zero or three').filter((_, k) => k !== 1);
  const c4 = wfs(scene, 1, 'two times two is four');
  const cubes = w(1, 'cubes');
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const l4 = at(scene, 4);
  const ans = w(4, 'twelve');
  const X0 = 960;
  const bands = [
    ...bandsAt('col', [0, 2, 4], GRN, sq, cubes), ...bandsAt('row', [0, 2, 4], GRN, [each], cubes),
    ...bandsAt('col', [0, 3], VIO, cu, l2), ...bandsAt('row', [0, 3], VIO, cu, l2),
  ];
  return (
    <Bg>
      <Confetti x={1340} y={250} start={ans} seed={37} />
      <Grid {...VG} dotAt={(a, b) => w(0, 'four fives') + (a + b) * 2} bands={bands} xLabels={w(0, 'four twos')} yLabels={w(0, 'four fives')} titles={w(0, 'four twos')} titleY={w(0, 'four fives')}
        rules={[{ kind: 'fill', test: evenEven, at: s9[0], stagger: 1 }, { kind: 'ring', test: cubeCube, at: c4[0], stagger: 1 }, { kind: 'amber', test: (a, b) => a + b === 0, at: w(2, 'only the number') }]} />
      <ValuePill x={VG.ox} y={VG.oy} start={w(2, 'one is in')} text="1" />
      <Vis b={l4}>
        {[0, 1, 2, 3].map((k) => (
          <div key={k}>
            <Tile x={X0 + k * 150} y={150} v={10} fs={52} start={tens + k * 5} />
            {k < 3 && <Say x={X0 + k * 150 + 125} y={160} center start={tens + k * 5 + 3} size={56} color={C.muted}>×</Say>}
          </div>
        ))}
        <Say x={X0} y={270} start={w(0, 'four twos')} size={56} color={BLU}>four twos</Say>
        <Say x={X0 + 270} y={270} start={w(0, 'four fives')} size={56}>× <span style={{ color: PNK }}>four fives</span></Say>
      </Vis>
      <Tag x={X0} y={385} start={w(0, 'count')} end={at(scene, 1)} color={GREY} size={50}>each dot = one result</Tag>
      <Say x={X0} y={395} start={w(1, 'squares')} size={56} color={GRN}>squares</Say>
      <Parts x={X0 + 250} y={385} size={76} color={GC} parts={[['3', s9[0]], ['{}\\times 3', s9[2]], ['{}= 9', s9[4]]]} />
      <Say x={X0} y={505} start={cubes} size={56} color={VIO}>cubes</Say>
      <Parts x={X0 + 250} y={495} size={76} color={VC} parts={[['2', c4[0]], ['{}\\times 2', c4[2]], ['{}= 4', c4[4]]]} />
      <Vis a={l2} b={l3}>
        <Tag x={X0} y={630} start={w(2, 'zero works')} color={AMB} size={54}>both: 0 works</Tag>
        <Tag x={X0 + 460} y={630} start={w(2, 'only have')} color={GREY} size={54}>6 is past 4</Tag>
      </Vis>
      <Parts x={X0} y={640} size={100} parts={[
        [`\\textcolor{${GC}}{9}`, w(3, 'nine')], [`{}+ \\textcolor{${VC}}{4}`, w(3, 'plus four')], [`{}- \\textcolor{${AC}}{1}`, w(3, 'minus')], ['{}=', w(3, 'that makes')], [`\\;\\textcolor{${OK}}{12}`, ans]]} />
      <Badge x={1340} y={250} start={ans} text="12" />
      <Chime at={w(4, 'd') + 10} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const pr = wf(scene, 0, 'primes');
  const card = { fontSize: 54, fontWeight: 800, padding: '10px 30px' };
  return (
    <Bg>
      <Say x={960} y={150} center start={wf(scene, 0, 'break')} size={56}>break into primes, count each prime</Say>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <div key={k}>
          <Tile x={610 + k * 120} y={250} v={2} size={96} start={pr + k * 4} />
          <Tile x={610 + k * 120} y={356} v={5} size={96} start={pr + 12 + k * 4} />
        </div>
      ))}
      <Card x={420} y={490} w={1080} start={wf(scene, 1, 'squares')} color={GRN} style={card}>squares: even counts</Card>
      <Card x={420} y={606} w={1080} start={wf(scene, 1, 'cubes')} color={VIO} style={card}>cubes: multiples of 3</Card>
      <Card x={420} y={722} w={1080} start={wf(scene, 1, 'subtract')} color={AMB} style={card}>subtract the overlap</Card>
      <SignOff start={wf(scene, 2, 'try counting')} text="Count the results!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-flip': Sol1Flip,
  'sol1-grid': Sol1Grid,
  'sol1-squares': Sol1Squares,
  'sol1-cubes': Sol1Cubes,
  'sol1-both': Sol1Both,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Which <span style={{ color: GRN }}>d</span></span>, 'Works?']}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div style={{ background: C.card, borderRadius: 44, padding: '20px 90px', boxShadow: '0 12px 40px rgba(30,40,80,0.12)' }}>
        <Tex tex="\dfrac{10^6}{d}" size={110} />
      </div>
      <div style={{ display: 'flex', gap: 60 }}>
        <Stamp kind="square" size={215} />
        <Stamp kind="cube" size={215} />
      </div>
    </div>
  </ThumbFrame>
);
