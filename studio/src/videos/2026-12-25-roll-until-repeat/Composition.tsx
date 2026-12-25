import { interpolateColors, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Arc, Card, Chart, Chip, ChoiceRow, CHIME, Die, GREY, GROUPS, Lbl, Mini, Mk, NEVER, QBox, SLUG, Stop, Svg, TC, Tile, Tot, TexAt, TICK, clen, dx, dy, gOf, win } from './parts';

export { SLUG };
const L = at;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const t = [L(scene, 0, 0.4), L(scene, 0, 0.55), L(scene, 0, 0.7)];
  const X = [980, 1130, 1280];
  return (
    <>
      <Svg>
        <Die cx={520} cy={430} s={1.7} hops={t} />
        <Arc x1={X[0]} x2={X[2]} y={360} h={80} start={L(scene, 0, 0.82)} end={l1} />
      </Svg>
      {X.map((x, i) => <Tile key={i} x={x} y={430} n={0} ghost start={0} end={t[i]} />)}
      {X.map((x, i) => <Tile key={'t' + i} x={x} y={430} n={[2, 4, 2][i]} start={t[i] + 6} end={l1} />)}
      <Lbl x={1130} y={380} w={600} align="center" size={110} color={C.violet} start={l1 + 4}>? rolls</Lbl>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 1, 0.3), L(scene, 2, 0.0), L(scene, 2, 0.6)];
  const tl = [L(scene, 0, 0.55), L(scene, 0, 0.68), L(scene, 0, 0.8), L(scene, 0, 0.92)];
  return (
    <>
      <Svg><Die cx={380} cy={330} s={1.3} hops={tl} /></Svg>
      {[1, 2, 3, 4].map((n, i) => <Tile key={n} x={190 + 150 * i} y={640} n={n} size={100} start={tl[i]} />)}
      <QBox x={800} y={110} w={1080} size={46} marks={marks} />
      <ChoiceRow x={800} y={600} start={(i) => [L(scene, 3, 0.0), L(scene, 3, 0.4), L(scene, 3, 0.75), L(scene, 4, 0.0), L(scene, 4, 0.55)][i]} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = [700, 860, 1020, 1180], N = [3, 1, 4, 1];
  const t = [0.18, 0.3, 0.42, 0.54].map((q) => L(scene, 1, q));
  const cnt = t.filter((s) => f >= s).length;
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  return (
    <>
      <Svg>
        <Die cx={330} cy={420} s={1.1} hops={t} />
        <Arc x1={X[1]} x2={X[3]} y={350} h={85} start={L(scene, 1, 0.6)} />
      </Svg>
      {X.map((x, i) => <Tile key={i} x={x} y={430} n={N[i]} start={t[i] + 4} ring={i === 2 ? GREY : undefined} ringAt={L(scene, 2, 0.15)} pulse={i < 3 ? L(scene, 2, 0.45) : undefined} />)}
      <Stop x={1262} y={398} start={L(scene, 1, 0.66)} />
      <Lbl x={700} y={570} w={700} size={64} color={C.violet} start={t[0]}>{cnt} {cnt === 1 ? 'roll' : 'rolls'}</Lbl>
      <Lbl x={1020} y={505} w={400} align="center" size={40} color={GREY} start={L(scene, 2, 0.15)} end={l3}>not only this one</Lbl>
      <Card x={260} y={690} w={1400} start={l3 + 6} border={C.violet} size={46}>expected number = average over many games</Card>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QBox x={800} y={110} w={1080} size={40} marks={[0, 0, 0]} />
    <ChoiceRow x={800} y={500} start={() => 0} size={50} />
    <Countdown scene={scene} seconds={5} x={430} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-range
const SX = [380, 680, 980, 1280, 1580];
const Sol1Range: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const glow = ease(f, l2 + 4, 10);
  const roll = [L(scene, 1, 0.1), L(scene, 1, 0.3), L(scene, 1, 0.5), L(scene, 1, 0.68)];
  const hl2 = ease(f, L(scene, 0, 0.7), 10);
  return (
    <>
      {SX.map((x, i) => <Lbl key={i} x={x} y={285} w={260} align="center" size={44} color={C.muted} start={0}>roll {i + 1}</Lbl>)}
      {SX.map((x, i) => <Tile key={i} x={x} y={420} n={0} ghost size={150} start={0} hl={i === 1 ? hl2 : i > 0 ? glow : 0} />)}
      {[2, 4, 1, 3].map((n, i) => <Tile key={'t' + i} x={SX[i]} y={420} n={n} start={i === 0 ? L(scene, 0, 0.15) : roll[i]} />)}
      {[1, 2, 3, 4].map((n, i) => <Mini key={'m' + i} x={SX[4] + (i % 2 ? 34 : -34)} y={420 + (i < 2 ? -34 : 34)} n={n} start={L(scene, 1, 0.8)} used={L(scene, 1, 0.85)} />)}
      <Lbl x={SX[0]} y={510} w={300} align="center" size={42} color={C.muted} start={L(scene, 0, 0.35)}>can't repeat</Lbl>
      <Lbl x={SX[1]} y={510} w={300} align="center" size={42} color={C.violet} start={L(scene, 0, 0.72)} end={l2}>earliest end</Lbl>
      <Lbl x={SX[4]} y={510} w={300} align="center" size={42} color={C.red} start={L(scene, 1, 0.9)}>must repeat</Lbl>
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: glow }} viewBox="0 0 1920 1080">
        <path d={`M${SX[1] - 70} 262 V240 H${SX[4] + 70} V262`} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Lbl x={(SX[1] + SX[4]) / 2} y={170} w={700} align="center" size={52} color={C.violet} start={l2 + 6}>the game ends here</Lbl>
    </>
  );
};

// ============================================================ sol1-new
const ROLLS = [2, 4, 1];
const Sol1New: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = [L(scene, 1, 0.05), L(scene, 2, 0.0), L(scene, 3, 0.0)];
  const chipAt = [L(scene, 1, 0.08), L(scene, 1, 0.38), L(scene, 2, 0.32), L(scene, 3, 0.32)];
  const fracAt = [NEVER, L(scene, 1, 0.75), L(scene, 2, 0.78), L(scene, 3, 0.78)];
  const FR = ['', '\\dfrac34', '\\dfrac24', '\\dfrac14'];
  return (
    <>
      {SX.slice(0, 4).map((x, i) => <Lbl key={i} x={x} y={190} w={260} align="center" size={44} color={C.muted} start={0}>roll {i + 1}</Lbl>)}
      {SX.slice(0, 4).map((x, i) => <Tile key={i} x={x} y={320} n={0} ghost size={150} start={0} />)}
      {ROLLS.map((n, i) => <Tile key={'t' + i} x={SX[i]} y={320} n={n} start={s[i]} />)}
      {SX.slice(0, 4).map((x, i) =>
        [1, 2, 3, 4].map((n) => {
          const used = i === 0 ? false : ROLLS.slice(0, i).includes(n);
          return <Mini key={`${i}-${n}`} x={x - 105 + (n - 1) * 70} y={470} n={n} start={chipAt[i]} used={used ? chipAt[i] + 10 : NEVER} />;
        }))}
      {FR.map((t, i) => i > 0 && <TexAt key={i} x={SX[i]} y={525} w={260} size={64} start={fracAt[i]} tex={t} color={C.violet} />)}
      <Lbl x={SX[0]} y={540} w={300} align="center" size={44} color={C.green} start={L(scene, 1, 0.15)}>always new</Lbl>
      <Card x={300} y={720} w={1300} start={0} border={C.violet} size={46}><b>new</b> = not seen yet, keep going</Card>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ============================================================ sol1-games
const PX = [300, 660, 1020, 1380], OX = [480, 840, 1200, 1560];
const PLAY = [32, 24, 12, 3], OVER = [8, 12, 9, 3];
const Sol1Games: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ps = [L(scene, 0, 0.3), L(scene, 1, 0.75), L(scene, 2, 0.75), L(scene, 3, 0.75)];
  const as = [L(scene, 1, 0.1), L(scene, 2, 0.05), L(scene, 3, 0.05), L(scene, 4, 0.0)];
  const os = [L(scene, 1, 0.45), L(scene, 2, 0.45), L(scene, 3, 0.45), L(scene, 4, 0.3)];
  const FR = ['\\dfrac14', '\\dfrac24', '\\dfrac34', ''];
  return (
    <>
      <Svg>
        {PX.map((x, i) => <rect key={i} x={x - 90} y={245} width={180} height={150} rx={26} fill="#fff" stroke={C.violet} strokeWidth={5} opacity={ease(f, ps[i], 10)} />)}
        {OX.map((x, i) => <rect key={i} x={x - 90} y={545} width={180} height={150} rx={26} fill="rgba(239,67,67,0.08)" stroke={C.red} strokeWidth={5} opacity={ease(f, os[i], 10)} />)}
        {OX.map((x, i) => {
          const p = ease(f, as[i], 12);
          const x2 = i < 3 ? PX[i + 1] - 100 : 1650;
          return (
            <g key={i} opacity={p}>
              <line x1={PX[i] + 100} y1={320} x2={PX[i] + 100 + (x2 - PX[i] - 100) * p} y2={320} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
              <line x1={x} y1={330} x2={x} y2={330 + 195 * p} stroke={C.red} strokeWidth={7} strokeLinecap="round" />
            </g>
          );
        })}
      </Svg>
      {PX.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 90, top: 245, width: 180, height: 150, textAlign: 'center', opacity: ease(f, ps[i], 10), fontWeight: 900, color: C.violet }}>
          <div style={{ fontSize: 84, lineHeight: 1.1, marginTop: 10 }}>{PLAY[i]}</div>
          <div style={{ fontSize: 40, color: C.muted, lineHeight: 1 }}>games</div>
        </div>
      ))}
      {OX.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 90, top: 545, width: 180, height: 150, textAlign: 'center', opacity: ease(f, os[i], 10), fontWeight: 900, color: C.red }}>
          <div style={{ fontSize: 84, lineHeight: 1.1, marginTop: 10 }}>{OVER[i]}</div>
          <div style={{ fontSize: 40, lineHeight: 1 }}>{i + 2} rolls</div>
        </div>
      ))}
      {PX.map((x, i) => <Lbl key={i} x={i < 3 ? (x + PX[i + 1]) / 2 : 1560} y={258} w={260} align="center" size={42} color={C.muted} start={as[i]}>roll {i + 2}</Lbl>)}
      {FR.map((t, i) => t && <TexAt key={i} x={OX[i] + 100} y={420} w={200} size={60} start={as[i] + 6} tex={t} color={C.red} align="left" />)}
      <Lbl x={OX[1] + 190} y={455} w={200} size={44} color={C.muted} start={L(scene, 2, 0.55)}>= half</Lbl>
    </>
  );
};

// ============================================================ sol1-avg
const Sol1Avg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gs: Record<number, number> = { 2: L(scene, 1, 0.12), 3: L(scene, 1, 0.58), 4: L(scene, 2, 0.1), 5: L(scene, 2, 0.58) };
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const prods = [
    { x: 330, y: 640, tex: '8\\times2=16', s: L(scene, 1, 0.3), col: GREY },
    { x: 330, y: 730, tex: '12\\times3=36', s: L(scene, 1, 0.8), col: '#0cc281' },
    { x: 1000, y: 640, tex: '9\\times4=36', s: L(scene, 2, 0.3), col: '#7b61ff' },
    { x: 1000, y: 730, tex: '3\\times5=15', s: L(scene, 2, 0.8), col: '#f59e0b' },
  ];
  return (
    <>
      <Svg><Chart fill={(c) => { const g = gOf(c); return [g.col, ease(f, gs[g.rolls], 10)]; }} /></Svg>
      {prods.map((p, i) => <Tot key={i} x={p.x} y={p.y} tex={p.tex} start={p.s} end={l3} color={p.col} size={64} />)}
      <TexAt x={760} y={625} w={1100} size={68} start={l3 + 4} tex={'16+36+36+15=103'} />
      <Tot x={1330} y={645} tex={'\\dfrac{103}{32}'} start={L(scene, 3, 0.45)} end={l4} size={74} color={C.green} />
      <TexAt x={1040} y={730} w={1100} size={62} start={l4 + 6} tex={'\\dfrac{96}{32}=3\\ <\\ \\dfrac{103}{32}'} />
      <Answer x={1700} y={730} value="B" start={L(scene, 3, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-rows
const TOT = [32, 32, 24, 12, 3];
const Sol2Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rs = [L(scene, 2, 0.1), L(scene, 2, 0.5), L(scene, 3, 0.55), L(scene, 4, 0.1), L(scene, 4, 0.6)];
  const l1 = L(scene, 1, 0), l5 = L(scene, 5, 0);
  const col = 4;
  const byGame = win(f, l1, L(scene, 1, 0.55)), byRow = win(f, L(scene, 1, 0.55));
  return (
    <>
      <Svg>
        <Chart fill={(c, r) => [interpolateColors(ease(f, rs[r - 1], 10), [0, 1], ['#94a3b8', C.violet]), 1]} />
        <rect x={dx(28) - 24} y={dy(1) - 28} width={48} height={dy(2) - dy(1) + 56} rx={16} fill="none" stroke={C.red} strokeWidth={5} opacity={win(f, L(scene, 0, 0.35), l1)} />
        <circle cx={dx(28)} cy={dy(2)} r={26} fill="none" stroke={C.amber} strokeWidth={6} opacity={win(f, L(scene, 0, 0.7), l1)} />
        <g opacity={byGame}><path d="M600 625 V700" stroke={C.ink} strokeWidth={9} strokeLinecap="round" /><path d="M580 680 L600 704 L620 680" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></g>
        <g opacity={byRow * (1 - ease(f, l5, 8))}><path d="M520 665 H700" stroke={C.ink} strokeWidth={9} strokeLinecap="round" /><path d="M676 645 L702 665 L676 685" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></g>
      </Svg>
      <Lbl x={dx(28)} y={dy(2) + 40} w={300} align="center" size={44} color={C.red} start={L(scene, 0, 0.35)} end={l1}>1 game</Lbl>
      <Lbl x={dx(28)} y={dy(2) + 98} w={300} align="center" size={44} color={C.amber} start={L(scene, 0, 0.7)} end={l1}>1 roll</Lbl>
      <Lbl x={720} y={625} w={500} size={52} start={l1} end={L(scene, 1, 0.55)}>add game by game</Lbl>
      <Lbl x={720} y={625} w={500} size={52} color={C.violet} start={L(scene, 1, 0.55)} end={l5}>add row by row</Lbl>
      {TOT.map((t, i) => <Tot key={i} x={1710} y={dy(i + 1) - 43} tex={String(t)} start={rs[i] + 8} size={60} color={C.violet} pulse={l5 + 20 + i * 24} />)}
      <Lbl x={1370} y={dy(3) - 40} w={330} size={36} color={C.violet} start={rs[2] + 10} end={l5}>first 2 rolls<br />different</Lbl>
      <Lbl x={850} y={dy(4) - 24} w={420} size={40} color={C.violet} start={rs[3] + 10} end={l5}>first 3 different</Lbl>
      <Lbl x={450} y={dy(5) - 24} w={420} size={40} color={C.violet} start={rs[4] + 10} end={l5}>first 4 different</Lbl>
      <TexAt x={960} y={730} w={1300} size={68} start={L(scene, 5, 0.6)} tex={'32+32+24+12+3=103'} />
      <div style={{ display: 'none' }}>{col}</div>
    </>
  );
};

// ============================================================ sol2-chances
const VALS = ['32/32', '32/32', '24/32', '12/32', '3/32'];
const EQ = ['1', '1', '24/32=3/4', '12/32=3/8', '3/32'];
const VX = [1700, 1700, 1390, 860, 460];
const Sol2Chances: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const es = [0.12, 0.27, 0.45, 0.62, 0.8].map((q) => L(scene, 1, q));
  return (
    <>
      <Svg><Chart fill={() => [C.violet, 1]} /></Svg>
      {VALS.map((t, i) => <Tot key={'a' + i} x={VX[i]} y={dy(i + 1) - 30} tex={t} start={L(scene, 0, 0.35 + 0.08 * i)} end={es[i]} size={52} color={C.violet} />)}
      {EQ.map((t, i) => <Tot key={'b' + i} x={VX[i]} y={dy(i + 1) - 30} tex={t} start={es[i]} end={l4} size={52} color={C.violet} />)}
      <Tot x={250} y={655} tex={'1+1+\\dfrac34+\\dfrac38+\\dfrac{3}{32}'} start={L(scene, 1, 0.72)} end={l3} size={58} />
      <Tot x={910} y={655} tex={'=\\dfrac{103}{32}'} start={l2 + 4} end={l3} size={58} color={C.green} />
      {f < l4 && <Answer x={1700} y={690} value="B" start={L(scene, 2, 0.95)} chime={CHIME} />}
      <Card x={330} y={690} w={1200} start={l3 + 6} end={l4} border={C.violet} size={46}>average = add the chance that each roll happens</Card>
      <Card x={80} y={640} w={820} start={l4 + 8} border={C.red} size={44}>who just stopped? <b>8, 12, 9, 3</b></Card>
      <Card x={960} y={640} w={920} start={l4 + 38} border={C.green} size={44}>who is still playing? <b>32, 24, 12, 3</b></Card>
      <div style={{ display: 'none' }}>{f}{l1}</div>
    </>
  );
};

// ============================================================ traps
const BX = [360, 600, 840, 1080];
const Bars: React.FC<{ start: number; end?: number; glow?: [number, number]; tags?: number }> = ({ start, end, glow, tags = NEVER }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const gl = glow ? ease(f, glow[1], 10) : 0;
  return (
    <>
      <Svg>
        <g opacity={o}>
          {BX.map((x, i) => {
            const h = OVER[i] * 26, hi = glow && (i === 1 || i === 3) ? gl : 0;
            return <rect key={i} x={x - 75} y={770 - h} width={150} height={h} rx={16} fill={GROUPS[i].col} opacity={0.55 + 0.45 * Math.max(hi, glow ? 0 : 1)} stroke={hi > 0 ? C.ink : 'none'} strokeWidth={6} />;
          })}
        </g>
      </Svg>
      {BX.map((x, i) => <Lbl key={i} x={x} y={770 - OVER[i] * 26 - 62} w={150} align="center" size={52} color={C.ink} start={start} end={end}>{OVER[i]}</Lbl>)}
      {BX.map((x, i) => <Lbl key={'r' + i} x={x} y={785} w={190} align="center" size={40} color={C.muted} start={start} end={end}>{i + 2} rolls</Lbl>)}
      <Lbl x={BX[0]} y={770 - 8 * 26 + 12} w={140} align="center" size={32} color="#fff" start={tags} end={end}>really<br />2 rolls</Lbl>
      <Lbl x={BX[2]} y={770 - 9 * 26 + 12} w={140} align="center" size={32} color="#fff" start={tags} end={end}>really<br />4 rolls</Lbl>
    </>
  );
};
const Park: React.FC<{ i: number; letter: string; tex: string; start: number }> = ({ i, letter, tex, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 130 + 430 * i, top: 128, opacity: o, background: '#fff', border: `4px solid ${C.red}`, borderRadius: 20, padding: '4px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ color: C.red, fontSize: 40, fontWeight: 900 }}>{letter}</span>
      <Tex tex={tex} size={48} />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, q = 0) => L(scene, i, q);
  const brk = ease(f, l(3, 0.5), 12) * (1 - ease(f, l(4, 0), 8));
  return (
    <>
      <Park i={0} letter="A" tex={'\\dfrac{71}{32}'} start={l(1)} />
      <Park i={1} letter="C" tex={'\\dfrac72'} start={l(2)} />
      <Park i={2} letter="D" tex={'\\dfrac{15}{4}'} start={l(6)} />
      {/* A */}
      <Card x={300} y={260} w={1320} start={0} end={l(1)} border={C.red} size={44}>Choice A <Tex tex={'\\dfrac{103}{32}-1=\\dfrac{71}{32}'} size={70} /></Card>
      {[3, 1, 4].map((n, i) => <Tile key={i} x={720 + 160 * i} y={560} n={n} start={l(0, 0.5)} end={l(1)} />)}
      <Tile x={1200} y={560} n={1} dashed start={l(0, 0.62)} end={l(1)} />
      <Lbl x={1200} y={640} w={300} align="center" size={44} color={C.red} start={l(0, 0.7)} end={l(1)}>left out</Lbl>
      {/* C */}
      <Card x={300} y={260} w={1320} start={l(1, 0.05)} end={l(2)} border={C.red} size={44}>Choice C <Tex tex={'\\dfrac{2+3+4+5}{4}=\\dfrac{14}{4}=\\dfrac72'} size={70} /></Card>
      {/* bars */}
      <Bars start={l(2, 0.1)} end={l(6)} glow={undefined} tags={l(5, 0.2)} />
      <div style={{ display: 'none' }}>{brk}</div>
      <Lbl x={1260} y={300} w={620} size={48} color={C.red} start={l(2, 0.45)} end={l(3)}>not equally likely</Lbl>
      <Card x={1260} y={215} w={620} start={l(3, 0.05)} end={l(6)} border={C.red} size={44}>Choice D <Tex tex={'\\dfrac{15}{4}'} size={52} /></Card>
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: brk }} viewBox="0 0 1920 1080"><path d={`M${BX[0] - 75} 390 V365 H${BX[1] + 75} V390`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg>
      <TexAt x={(BX[0] + BX[1]) / 2} y={270} w={400} size={62} start={l(3, 0.55)} end={l(4)} tex={'8+12=20'} />
      <Tot x={1260} y={400} tex={'20\\times3=60'} start={l(4, 0.3)} end={l(6)} size={56} />
      <Tot x={1260} y={475} tex={'12\\times5=60'} start={l(4, 0.55)} end={l(6)} size={56} />
      <Tot x={1260} y={550} tex={'60+60=120'} start={l(4, 0.8)} end={l(6)} size={56} />
      <Tot x={1260} y={630} tex={'\\dfrac{120}{32}=\\dfrac{15}{4}'} start={l(5, 0.1)} end={l(6)} size={60} />
      <Chip x={1625} y={670} color={C.red} solid size={38} start={l(5, 0.7)} end={l(6)}>D is too big</Chip>
      {/* E */}
      <Card x={420} y={400} w={1080} start={l(6, 0.05)} border={C.red} size={44}>Choice E <Tex tex={'\\dfrac{17}{4}>\\dfrac{15}{4}'} size={78} /></Card>
      <Mk x={1530} y={440} ok={false} start={l(6, 0.55)} size={80} />
    </>
  );
};

// ============================================================ variant
const COL = [C.red, C.blue, C.amber], NAME = ['red', 'blue', 'gold'];
const Spinner: React.FC<{ cx: number; cy: number; r: number; pulse?: number[]; angle?: number }> = ({ cx, cy, r, pulse = [], angle = 60 }) => {
  const f = useCurrentFrame();
  const P = (deg: number, k = 1): [number, number] => [cx + k * r * Math.sin((deg * Math.PI) / 180), cy - k * r * Math.cos((deg * Math.PI) / 180)];
  const tip = P(angle, 0.42), a1 = P(angle - 140, 0.13), a2 = P(angle + 140, 0.13);
  return (
    <g>
      {COL.map((c, i) => {
        const a = P(120 * i), b = P(120 * i + 120), m = P(120 * i + 60, 0.68);
        const pu = pulse[i] === undefined ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - pulse[i]) / 26)) * Math.PI));
        return (
          <g key={i}>
            <path d={`M${cx} ${cy} L${a[0]} ${a[1]} A${r} ${r} 0 0 1 ${b[0]} ${b[1]} Z`} fill={c} opacity={0.62 + 0.38 * pu} stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
            <text x={m[0]} y={m[1] + 16} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle">{NAME[i]}</text>
          </g>
        );
      })}
      <polygon points={`${tip[0]},${tip[1]} ${a1[0]},${a1[1]} ${a2[0]},${a2[1]}`} fill={C.ink} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={16} fill={C.ink} />
    </g>
  );
};
const VQ: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} border={C.violet} size={size}>
    A spinner has 3 equal parts: red, blue and gold. It is spun again and again until a color appears for the second time. What is the expected number of spins, <b>counting the last one</b>?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ch = [0.25, 0.5, 0.75].map((q) => L(scene, 1, q));
  const ang = [60, 180, 60, 180];
  const angle = f < ch[0] ? 60 : f < ch[1] ? 180 : f < ch[2] ? 60 : 180;
  return (
    <>
      <Svg><Spinner cx={480} cy={430} r={230} pulse={[L(scene, 0, 0.2), L(scene, 0, 0.45), L(scene, 0, 0.7)]} angle={angle} /></Svg>
      {[1, 0, 1].map((c, i) => <Chip key={i} x={980 + 220 * i} y={640} color={COL[c]} solid size={48} start={ch[i]}>{NAME[c]}</Chip>)}
      <Stop x={1640} y={640} start={L(scene, 1, 0.85)} />
      <VQ x={880} y={110} w={1000} size={46} start={L(scene, 2, 0.05)} />
      <div style={{ display: 'none' }}>{ang.length}</div>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Spinner cx={480} cy={430} r={230} /></Svg>
    <VQ x={880} y={110} w={1000} size={40} start={0} />
    <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VRow = [160, 255, 350, 445, 540];
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, q = 0) => L(scene, i, q);
  const dots = (row: number, cs: number[], s: number) => cs.map((c, i) => <div key={`${row}-${i}`} style={{ position: 'absolute', left: 1010 + 90 * i - 32, top: VRow[row] - 4, width: 64, height: 64, borderRadius: 32, background: COL[c], opacity: ease(f, s, 8) }} />);
  return (
    <>
      <Svg><Spinner cx={400} cy={380} r={200} /></Svg>
      {[1, 2, 3, 4, 5].map((n, i) => <Lbl key={n} x={760} y={VRow[i]} w={200} size={46} color={C.muted} start={i === 4 ? l(2) : l(0, 0.1 + 0.15 * Math.min(i, 3))}>spin {n}</Lbl>)}
      <Tot x={1340} y={VRow[0] - 6} tex={'1'} start={l(0, 0.1)} size={60} />
      <Tot x={1340} y={VRow[1] - 6} tex={'1'} start={l(0, 0.35)} size={60} />
      {dots(2, [0, 1], l(0, 0.6))}
      <Tot x={1340} y={VRow[2] - 6} tex={'2/3'} start={l(0, 0.8)} size={60} />
      {dots(3, [0, 1, 2], l(1, 0.1))}
      <Tot x={1340} y={VRow[3] - 6} tex={'2/3\\times1/3=2/9'} start={l(1, 0.55)} size={56} />
      <Tot x={1340} y={VRow[4] - 6} tex={'0'} start={l(2, 0.3)} size={60} color={C.red} />
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(useCurrentFrame(), l(2, 0.5), 10) }} viewBox="0 0 1920 1080"><line x1={740} y1={VRow[4] + 32} x2={920} y2={VRow[4] + 32} stroke={C.red} strokeWidth={8} strokeLinecap="round" /></svg>
      <Tot x={230} y={625} tex={'1+1+\\dfrac23+\\dfrac29'} start={l(3, 0)} size={56} />
      <Tot x={680} y={625} tex={'=\\dfrac{9+9+6+2}{9}'} start={l(3, 0.35)} size={56} />
      <Tot x={1150} y={625} tex={'=\\dfrac{26}{9}'} start={l(3, 0.57)} size={56} />
      <Tot x={1340} y={640} tex={'<\\dfrac{27}{9}=3'} start={l(3, 0.75)} size={50} color={C.muted} />
      <Answer x={1700} y={730} value="OK" start={l(3, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, q = 0) => L(scene, i, q);
  return (
    <>
      <Lbl x={960} y={230} w={1200} align="center" size={90} color={C.violet} start={l(0, 0.3)} end={l(1)}>The big idea</Lbl>
      <Card x={260} y={200} w={1400} start={l(1, 0.1)} border={C.violet} size={56}>average number of steps = add the chance that each step happens</Card>
      {[3, 1, 4].map((n, i) => <Tile key={i} x={620 + 160 * i} y={560} n={n} start={l(2, 0.35 + 0.15 * i)} />)}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(useCurrentFrame(), l(2, 0.8), 10) }} viewBox="0 0 1920 1080"><path d="M1040 560 H1180" stroke={C.ink} strokeWidth={9} strokeLinecap="round" /><path d="M1156 536 L1184 560 L1156 584" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg>
      <Tile x={1300} y={560} n={0} dashed start={l(2, 0.85)} />
      <Lbl x={1110} y={440} w={400} align="center" size={44} color={C.violet} start={l(2, 0.82)}>one more roll</Lbl>
      <Lbl x={960} y={680} w={1400} align="center" size={46} color={C.green} start={l(2, 0.9)}>all different so far</Lbl>
      <SignOff start={l(3, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-range': Sol1Range,
  'sol1-new': Sol1New,
  'sol1-games': Sol1Games,
  'sol1-avg': Sol1Avg,
  'sol2-rows': Sol2Rows,
  'sol2-chances': Sol2Chances,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the die, and a row of tiles 3, 1, 4, ? (no answer, no STOP, no chart). */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Seen It', <span key="b"><span style={{ color: C.red }}>Before</span>?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <svg width={640} height={640} viewBox="0 0 640 640"><Die cx={300} cy={190} s={1.45} /></svg>
      {[3, 1, 4, 0].map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: 10 + 156 * i, top: 440, width: 130, height: 130, borderRadius: 28, background: n ? TC[n] : '#fff', border: n ? undefined : `6px dashed ${C.muted}`, boxSizing: 'border-box', color: n ? '#fff' : C.muted, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n || '?'}</div>
      ))}
    </div>
  </ThumbFrame>
);
void [Mini, clen, range];
