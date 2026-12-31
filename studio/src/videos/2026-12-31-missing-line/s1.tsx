import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { AMB, beside, BLU, Corner, DKG, Dot, FigQ, GRN, HH, line, map, Miss, mQ, Ov, type P, PUR, pulse, quad, RAD, Seg, Shape, SS, T, TH, Tick, TT, Wedge } from './kit';
import { Chime, Hi, Mk, Say, wf } from './parts';

const q0 = quad();
const [O, Pp, Q, R] = [q0.O, q0.P, q0.Q, q0.R].map(mQ);

// ---------------------------------------------------------------- intro
/** The odd title shape: two right triangles on either side of the segment from (0, 0) to (0, 4). */
const tm = map(860, 755, 100);
const TX: Record<string, P> = { a: tm([0, 0]), b: tm([0, 4]), l: tm([-2 * Math.cos(0.35), 2 - 2 * Math.sin(0.35)]), r: tm([5, 0]) };
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hook = 1 - ease(f, L(2) - 8, 8);
  const tTitle = wf(scene, 3, 'draw', 0, -4);
  const tL = wf(scene, 3, 'one extra');
  const tO = ease(f, tTitle, 12);
  const sp = ease(f, wf(scene, 1, 'one') + 2, 52); // the spark's way round the edge
  const edge = 2 * RAD + (Math.PI / 2) * RAD;
  const s = sp * edge;
  const spark: P = s < RAD ? [s, 0] : s < edge - RAD ? [RAD * Math.cos((s - RAD) / RAD), RAD * Math.sin((s - RAD) / RAD)] : [0, edge - s];
  const [sx, sy] = mQ(spark);
  const ok = ease(f, wf(scene, 3, 'into'), 12);
  const tV = wf(scene, 2, 'vantee', 0, -4);
  return (
    <>
      {hook > 0 && (
        <div style={{ opacity: hook }}>
          <Ov>
            <FigQ />
            <Seg a={R} b={Pp} c={BLU} w={9 + 7 * Math.abs(Math.sin(f / 14))} />
            <T at={beside(R, Pp, 0.33, 50)} s={72} c={BLU}>?</T>
            {sp > 0 && sp < 1 && <g><circle cx={sx} cy={sy} r={26} fill={AMB} opacity={0.35} /><circle cx={sx} cy={sy} r={13} fill={AMB} /></g>}
          </Ov>
          <Say x={1090} y={300} w={800} start={wf(scene, 0, 'radius')} size={84} weight={900}>Radius = 10</Say>
          <Say x={1090} y={420} w={800} start={wf(scene, 0, 'how')} size={84} weight={900} color={BLU}>How long is blue?</Say>
        </div>
      )}
      <Say x={960} y={190} w={1200} align="center" start={L(2)} out={L(3)} size={110} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, tV, 12) * (1 - ease(f, L(3), 10)), transform: `scale(${pop(f, tV)})` }}>
        <BrandMark size={150} />
      </div>
      <Say x={960} y={180} w={1600} align="center" start={L(3) + 6} out={tTitle - 6} size={90} weight={900} color={C.muted}>Today&apos;s strategy</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 130, textAlign: 'center', fontSize: 130, fontWeight: 900, opacity: tO }}>Draw the <span style={{ color: AMB }}>missing line</span></div>
      <Ov>
        <g opacity={tO}>
          <Shape pts={[TX.a, TX.r, TX.b, TX.l]} fill={C.card} c={C.ink} w={7} />
          <Shape pts={[TX.a, TX.b, TX.l]} fill={GRN} o={0.18 * ok} />
          <Shape pts={[TX.a, TX.b, TX.r]} fill={GRN} o={0.18 * ease(f, wf(scene, 3, 'shapes'), 12)} />
          <Shape pts={[TX.a, TX.r, TX.b, TX.l]} c={GRN} w={9} o={ok} />
          <Miss a={TX.b} b={TX.a} t={tL} d={26} w={10} />
          <Corner v={TX.a} a={TX.b} b={TX.r} s={34} o={ease(f, wf(scene, 3, 'shapes'), 10)} />
          <Corner v={TX.l} a={TX.a} b={TX.b} s={34} o={ok} />
        </g>
      </Ov>
    </>
  );
};

// ---------------------------------------------------------------- signals
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const cards: { body: React.ReactNode; tag: [string, number][] }[] = [
    { body: <>…a circle <Hi on={w(0, 'touching')}>touched</Hi> by a point or a line…</>, tag: [['radius to that spot', w(0, 'draw')], [', or join centers', w(0, 'or join')]] },
    { body: <>…an odd shape with a <span style={{ opacity: ease(f, w(1, 'sixty'), 8) }}><Hi on={w(1, 'sixty')}>60° angle</Hi>…</span></>, tag: [['stretch the sides', w(1, 'stretch')], [' until they meet', w(1, 'until')]] },
    { body: <>…<Hi on={w(2, 'equal')}>equal sides</Hi> and <Hi on={w(2, 'right')}>right angles</Hi>…</>, tag: [['drop a height', w(2, 'drop')], [', match pieces', w(2, 'look')]] },
  ];
  const [cx, cy, r] = [1450, 236, 66];
  const mt = map(1610, 302, 7.4);
  const mh = map(1540, 570, 9.6);
  const ms = map(1500, 806, 20);
  const s = (k: keyof typeof SS) => ms(SS[k]);
  const h = (k: keyof typeof HH) => mh(HH[k]);
  const look = ease(f, w(2, 'matching'), 10);
  return (
    <>
      {cards.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 135 + i * 240, width: 1720, height: 216, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, at(scene, i), 14) }}>
          <div style={{ position: 'absolute', left: 30, top: 58, width: 100, height: 100, borderRadius: '50%', background: C.ink, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: 170, top: 24, fontSize: 56, fontWeight: 700, whiteSpace: 'nowrap' }}>{c.body}</div>
          <div style={{ position: 'absolute', left: 170, top: 118, fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', color: AMB }}>
            {c.tag.map(([t, a]) => <span key={t} style={{ opacity: ease(f, a, 10) }}>{t}</span>)}
          </div>
        </div>
      ))}
      <Ov>
        <g opacity={ease(f, w(0, 'circle'), 10)}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.ink} strokeWidth={5} />
          <circle cx={cx} cy={cy} r={6} fill={C.ink} />
        </g>
        <Seg a={[cx - 90, cy + r]} b={[cx + 90, cy + r]} p={ease(f, w(0, 'line touching'), 14)} />
        <Miss a={[cx, cy]} b={[cx, cy + r]} t={w(0, 'radius')} w={5} />
        <Dot p={[cx, cy + r]} o={ease(f, w(0, 'point'), 8)} ring={pulse(f, w(0, 'spot'), 20)} r={9} />
        <g opacity={ease(f, w(0, 'or join') - 6, 10)}>
          <circle cx={mt(TT.O1)[0]} cy={mt(TT.O1)[1]} r={9 * 7.4} fill="none" stroke={C.ink} strokeWidth={5} />
          <circle cx={mt(TT.O2)[0]} cy={mt(TT.O2)[1]} r={4 * 7.4} fill="none" stroke={C.ink} strokeWidth={5} />
          <Dot p={mt(TT.O1)} r={6} /><Dot p={mt(TT.O2)} r={6} />
        </g>
        <Miss a={mt(TT.O1)} b={mt(TT.O2)} t={w(0, 'join') + 4} w={5} />

        <g opacity={ease(f, w(1, 'an odd'), 10)}>
          <Shape pts={[h('A'), h('B'), h('C'), h('D')]} c={C.ink} />
          <Wedge v={h('A')} a={h('B')} b={h('D')} r={30} c={C.ink} open o={ease(f, w(1, 'friendly'), 8)} />
        </g>
        <T x={1480} y={546} s={48} halo={C.card} o={ease(f, w(1, 'sixty'), 8)}>60°</T>
        <Miss a={h('D')} b={h('E')} t={w(1, 'stretch')} d={24} w={5} />
        <Miss a={h('C')} b={h('E')} t={w(1, 'sides')} d={24} w={5} />
        <Shape pts={[h('A'), h('B'), h('E')]} fill={GRN} o={0.18 * ease(f, w(1, 'meet'), 10)} />

        <Shape pts={[s('A'), s('F'), s('D')]} fill={PUR} o={0.3 * look} />
        <Shape pts={[s('A'), s('E'), s('B')]} fill={PUR} o={0.3 * look} />
        <g opacity={ease(f, w(2, 'equal'), 10)}>
          <Shape pts={[s('A'), s('B'), s('C'), s('D')]} c={C.ink} />
          <Tick a={s('A')} b={s('B')} h={10} w={5} /><Tick a={s('A')} b={s('D')} h={10} w={5} />
          <Corner v={s('A')} a={s('B')} b={s('D')} s={16} w={4} o={ease(f, w(2, 'right'), 8)} />
          <Corner v={s('C')} a={s('B')} b={s('D')} s={16} w={4} o={ease(f, w(2, 'right'), 8)} />
        </g>
        <Miss a={s('A')} b={s('F')} t={w(2, 'drop')} w={5} />
        <Miss a={s('B')} b={s('E')} t={w(2, 'look')} d={10} w={5} />
        <Miss a={s('A')} b={s('E')} t={w(2, 'look')} d={10} w={5} />
      </Ov>
    </>
  );
};

// ---------------------------------------------------------------- steps
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const starts = [0, at(scene, 1), w(2, 'step three'), w(2, 'step four')];
  const said = [w(0, 'mark'), w(1, 'which'), w(2, 'draw'), w(2, 'solve')];
  const txt = ['Mark what you know and want', 'Which shape is almost there?', 'Draw the line that finishes it', 'Solve with the new shape'];
  const y = (i: number) => 140 + i * 172;
  // icons: every shape still lacks its last side
  const rect: P[] = [[1160, 372], [1160, 452], [1320, 452], [1320, 372]];
  const tri: P[] = [[1420, 352], [1420, 452], [1580, 452]];
  const sq: P[] = [[1680, 352], [1680, 452], [1780, 452], [1780, 352]];
  const icon = (p: P[], t: number) => <g opacity={ease(f, t, 8)}><path d={line(p)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" /><Seg a={p[p.length - 1]} b={p[0]} c={C.muted} dash w={4} /></g>;
  const t3: P[] = [[1160, 520], [1160, 626], [1340, 626]];
  const t4: P[] = t3.map(([a, b]) => [a, b + 172]);
  const fin = w(2, 'finishes');
  return (
    <>
      {txt.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 60, top: y(i), width: 1800, height: 156, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, starts[i], 12) }}>
          <div style={{ position: 'absolute', left: 28, top: 33, width: 90, height: 90, borderRadius: '50%', background: i === 2 ? AMB : C.ink, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: 150, top: 40, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, said[i], 10) }}>{t}</div>
        </div>
      ))}
      <Ov>
        <g opacity={ease(f, w(0, 'know'), 8)}><Seg a={[1160, 218]} b={[1400, 218]} w={8} /><Mark x={1430} /></g>
        <g opacity={ease(f, w(0, 'want'), 8)}><Seg a={[1560, 218]} b={[1740, 218]} c={BLU} w={9} /><T x={1785} y={218} s={64} c={BLU} halo={C.card}>?</T></g>
        {icon(rect, w(1, 'a rectangle'))}
        {icon(tri, w(1, 'a right'))}
        {icon(sq, w(1, 'a square'))}
        <g opacity={ease(f, starts[2] + 6, 8)}><path d={line(t3)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" /></g>
        <Miss a={t3[0]} b={t3[2]} t={w(2, 'the line', 1)} />
        <Shape pts={t3} fill={GRN} o={0.18 * ease(f, fin, 10)} />
        <g opacity={ease(f, w(2, 'solve'), 8)}><Shape pts={t4} fill={GRN} c={GRN} w={6} o={1} /><Shape pts={t4} c={C.ink} w={4} /><Corner v={t4[1]} a={t4[0]} b={t4[2]} s={22} w={4} o={ease(f, w(2, 'new'), 8)} /></g>
      </Ov>
    </>
  );
};
const Mark: React.FC<{ x: number }> = ({ x }) => <path d={`M ${x} 218 l 14 16 l 28 -34`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />;

// ---------------------------------------------------------------- demo
const CHIP = ['Mark it', 'What’s almost there?', 'Draw the line', 'Solve'];
const deg = Math.PI / 180;
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const act = [L(1), L(2), w(3, 'draw'), L(4), 99999];
  // line 5: the corner slides along the arc and comes home; P and R follow it exactly
  const s0 = w(5, 'slide');
  const th = TH + (62 * deg - TH) * ease(f, s0, 42) - 40 * deg * ease(f, s0 + 44, 46) + (TH - 22 * deg) * ease(f, s0 + 94, 36);
  const q = quad(th);
  const [p, c, r] = [mQ(q.P), mQ(q.Q), mQ(q.R)];
  const green = ease(f, w(4, "rectangle's"), 12);
  const t10 = w(4, 'ten');
  const tM = w(3, 'draw');
  const beat = (t0: number, t1: number) => (f > t0 && f < t1 ? 0.5 - 0.5 * Math.cos((f - t0) / 5) : 0);
  const gap = beat(w(2, 'a corner'), tM);
  return (
    <>
      <Ov>
        <FigQ th={th} green={green} />
        <Shape pts={[O, p, c, r]} c={C.ink} w={13} o={pulse(f, w(0, 'rectangle'), 40)} />
        <Seg a={r} b={p} c={BLU} w={9 + 8 * Math.max(pulse(f, w(1, 'blue'), 30), pulse(f, w(4, 'blue'), 30))} />
        <Miss a={O} b={c} t={tM} w={8} />
        <Tick a={O} b={c} t={0.75} o={ease(f, w(4, 'equal'), 8)} />
        <Tick a={r} b={p} t={0.75} o={ease(f, w(4, 'equal'), 8)} />
        <T at={beside(r, p, 0.33, 48)} s={64} c={BLU} o={1 - ease(f, t10 - 2, 6)}>?</T>
        <T at={beside(r, p, 0.33, 48)} s={56} c={BLU} o={ease(f, t10, 8)}>10</T>
        <T at={beside(O, c, 0.33, 46)} s={56} o={ease(f, w(3, 'ten'), 8)}>10</T>
        <Seg a={O} b={[O[0] + 600, O[1]]} w={13} o={pulse(f, w(1, 'radius'), 40)} />
        <Dot p={O} o={ease(f, w(0, 'corner at') , 8)} ring={Math.max(gap, pulse(f, w(0, 'center'), 26))} />
        <Dot p={c} o={ease(f, w(0, 'opposite'), 8)} ring={Math.max(gap, pulse(f, w(0, 'arc'), 26))} />
        <T x={268} y={760} s={50} o={ease(f, w(0, 'center'), 8)}>center</T>
        <T x={960} y={375} s={50} o={ease(f, w(0, 'arc'), 8) * (1 - ease(f, s0, 8))}>arc</T>
      </Ov>
      {CHIP.map((t, i) => {
        const on = f >= act[i] && f < act[i + 1];
        const was = f >= act[i + 1];
        return <div key={i} style={{ position: 'absolute', left: 1110, top: 140 + i * 96, width: 720, boxSizing: 'border-box', background: on ? (i === 2 ? AMB : C.ink) : C.card, color: on ? '#fff' : was ? C.ink : C.muted, borderRadius: 22, padding: '8px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, 4 * i, 12) }}>{i + 1}. {t}</div>;
      })}
      <Say x={1110} y={560} w={760} start={w(2, 'but no')} out={tM} size={60} weight={900} color={AMB}>No radius joins them!</Say>
      <Say x={1110} y={560} w={760} start={w(3, 'other')} out={L(4)} size={60} weight={900} color={AMB}>the other diagonal</Say>
      <Say x={1110} y={560} w={760} start={w(4, 'equal')} size={60} weight={900}>equal diagonals</Say>
      <Say x={1110} y={650} w={760} start={t10} size={84} weight={900} color={BLU}>blue = 10</Say>
      <Say x={1110} y={760} w={760} start={w(5, 'both')} size={56} weight={900} color={DKG}>always!</Say>
      <Chime at={t10 + 8} />
    </>
  );
};

// ---------------------------------------------------------------- safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const o0 = 1 - ease(f, L(1) - 8, 8);
  const o1 = ease(f, L(1), 8);
  const tA = w(0, 'add');
  const blink = f < tA + 28 ? 1 : 0.5 + 0.5 * Math.cos((f - tA - 28) / 9);
  const [A, B]: P[] = [[300, 640], [720, 360]];
  const [V, F]: P[] = [[1400, 330], [1400, 660]];
  return (
    <>
      {o0 > 0 && (
        <div style={{ opacity: o0 }}>
          <Ov>
            <FigQ />
            <Miss a={O} b={Q} t={tA} w={8} o={blink} />
          </Ov>
          <Say x={1110} y={170} w={740} start={0} size={64} weight={900}>May we add a line?</Say>
          <Say x={1110} y={280} w={740} start={w(0, 'yes')} size={110} weight={900} color={DKG}>Yes!</Say>
          <Mk x={1110} y={470} ok start={w(0, 'no length')} size={64} />
          <Say x={1200} y={465} w={660} start={w(0, 'no length')} size={60}>same lengths</Say>
          <Mk x={1110} y={580} ok start={w(0, 'no angle')} size={64} />
          <Say x={1200} y={575} w={660} start={w(0, 'no angle')} size={60}>same angles</Say>
        </div>
      )}
      <div style={{ opacity: o1 }}>
        {[100, 1000].map((x) => <div key={x} style={{ position: 'absolute', left: x, top: 240, width: 820, height: 580, background: C.card, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }} />)}
        <Ov>
          <Dot p={A} r={15} ring={pulse(f, w(1, 'points'), 26)} />
          <Dot p={B} r={15} ring={pulse(f, w(1, 'points') + 5, 26)} />
          <Miss a={A} b={B} t={w(1, 'join')} d={24} w={10} />
          <Seg a={[1090, 660]} b={[1730, 660]} w={7 + 6 * pulse(f, w(1, 'a line'), 26)} />
          <Dot p={V} r={15} ring={pulse(f, w(1, 'a point'), 26)} />
          <Miss a={V} b={F} t={w(1, 'drop')} d={24} w={10} />
          <Corner v={F} a={V} b={[1730, 660]} s={36} o={ease(f, w(1, 'height') + 12, 8)} />
        </Ov>
        <Say x={510} y={720} w={800} align="center" start={w(1, 'join')} size={60} weight={900} color={AMB}>join two points</Say>
        <Say x={1410} y={720} w={800} align="center" start={w(1, 'drop')} size={60} weight={900} color={AMB}>drop a height</Say>
        <Say x={960} y={135} w={1500} align="center" start={w(1, 'make')} size={68} weight={900}>Make sure the line exists</Say>
      </div>
    </>
  );
};
