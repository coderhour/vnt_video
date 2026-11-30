import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, mulberry32, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import {
  Badge, Card, ChoiceRow, Chime, ERR, Eq, Fade, GREEN, INK, LightGrid, MarkIcon, type MK, OFF, OK, ON, Pieces, SLUG, Say, Sv, TICK, Tag, VIO, W,
  addGlow, applyFlips, applyMarks, blank, crossMarks, endV, flipState, hits, pressFlips, voiceStart, win,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const GX = 140;
const GY = 140;
const PX = 860; // right panel x
const AMBER = '#f59f0a';
const cx = (c: number, x = GX, cell = 150) => x + c * cell + cell / 2;
const cy = (r: number, y = GY, cell = 150) => y + r * cell + cell / 2;

/** A small round bulb (not on the grid). */
const Bulb: React.FC<{ x: number; y: number; d: number; on: boolean; at?: number }> = ({ x, y, d, on, at: t }) => {
  const f = useCurrentFrame();
  const b = t === undefined || f < t || f > t + 8 ? 0 : Math.sin(((f - t) / 8) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: on ? ON : OFF, border: `${d / 34}px solid ${on ? '#f2b600' : '#b9bfc7'}`, boxShadow: on ? `0 0 ${d * 0.34}px ${d * 0.12}px rgba(255,210,63,0.6)` : 'none', transform: `scale(${1 + 0.2 * b})` }} />
  );
};

// ---------- intro ----------
const PAT_DIAG = [0, 5, 10, 15];
const PAT_CHECK = [0, 2, 5, 7, 8, 10, 13, 15];
const PAT_X = [0, 3, 5, 6, 9, 10, 12, 15];
const PAT_ONE = [0];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ts = [W(scene, 0, 'A press'), W(scene, 0, 'switches its'), W(scene, 0, 'and column'), W(scene, 0, 'Yet')];
  const pats = [PAT_DIAG, PAT_CHECK, PAT_X, PAT_ONE];
  let k = -1;
  ts.forEach((t, i) => {
    if (f >= t) k = i;
  });
  const cur = k >= 0 ? pats[k] : [];
  const prev = k >= 1 ? pats[k - 1] : [];
  const cells = blank();
  cells.forEach((c, i) => {
    c.on = cur.includes(i);
    c.pulseAt = k >= 0 && cur.includes(i) !== prev.includes(i) ? ts[k] : undefined;
  });
  return (
    <Bg>
      <LightGrid x={400} y={190} cells={cells} />
      <Tag x={1080} y={440} start={W(scene, 0, 'ANY')} color={VIO} size={80}>
        ANY pattern?!
      </Tag>
    </Bg>
  );
};

// ---------- question ----------
const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; t: [number, number, number] }> = ({ x, y, w, size, t }) => {
  const f = useCurrentFrame();
  const o = (i: number) => 0.3 + 0.7 * ease(f, t[i] - 4, 10);
  return (
    <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 800, lineHeight: 1.25 }}>
      <div style={{ opacity: o(0) }}>A 4 × 4 grid of lights starts all off.</div>
      <div style={{ opacity: o(1), marginTop: 10 }}>Pressing a light switches it and every other light in its row and its column (on ↔ off).</div>
      <div style={{ opacity: o(2), marginTop: 10, color: o(2) > 0.9 ? INK : INK }}>Fewest presses so that only the top-left light is on?</div>
    </Card>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const cells = blank();
  cells[0].target = W(scene, 2, 'top-left');
  const p = (i: number) => W(scene, 2, 'Here are') + i * 7;
  return (
    <Bg>
      <LightGrid x={GX} y={GY} cells={cells} />
      <QuestionCard x={PX - 30} y={170} w={1000} size={50} t={[at(scene, 0, 0), at(scene, 1, 0), at(scene, 2, 0)]} />
      <ChoiceRow x={PX - 30} y={690} size={50} center={false} start={-10} pulse={[p(0), p(1), p(2), p(3), p(4)]} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = W(scene, 0, 'This light');
  const tRow = W(scene, 0, 'its row');
  const tCol = W(scene, 0, 'its column');
  const tF = tCol + 22;
  const tReset = at(scene, 1, 0) + 4;
  const cells = blank();
  applyFlips(cells, f, pressFlips([[1, 2, tF], [1, 2, tReset]]));
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      const cell = cells[r * 4 + c];
      if (r === 1) cell.tint = [tRow - 4, tF + 12];
      if (c === 2) cell.tint = cell.tint ? [tRow - 4, tF + 12] : [tCol - 4, tF + 12];
    }
  cells[1 * 4 + 2].mark = tA;
  cells[1 * 4 + 2].markEnd = tReset;
  cells[0].target = W(scene, 1, 'the top-left');
  let n = 0;
  cells.forEach((c, i) => {
    if (i !== 0) c.offTag = W(scene, 1, 'other fifteen') + n++ * 2;
  });
  return (
    <Bg>
      <LightGrid x={GX} y={GY} cells={cells} />
      <Say x={PX} y={250} start={W(scene, 1, 'the top-left')} size={60}>
        top-left light
      </Say>
      <Tag x={PX + 420} y={250} start={W(scene, 1, 'on,')} color={ON} textColor={INK} size={56}>
        ON
      </Tag>
      <Say x={PX} y={380} start={W(scene, 1, 'other fifteen')} size={60}>
        the other 15
      </Say>
      <Tag x={PX + 420} y={380} start={W(scene, 1, 'off,')} color="#9aa0a6" size={56}>
        OFF
      </Tag>
      <Tag x={PX} y={510} start={W(scene, 1, 'as few')} color={GREEN} size={56}>
        fewest presses
      </Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => {
  const cells = blank();
  cells[0].target = -10;
  return (
    <Bg>
      <LightGrid x={100} y={190} cell={130} cells={cells} />
      <Card x={680} y={180} w={660} start={-10} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
        Fewest presses so that only the top-left light is on?
      </Card>
      <ChoiceRow x={680} y={520} size={46} center={false} start={-10} />
      <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
    </Bg>
  );
};

// ---------- Solution 1: the hits rules ----------
const MiniPair: React.FC<{ x: number; y: number; t0: number; order: 0 | 1 }> = ({ x, y, t0, order }) => {
  const f = useCurrentFrame();
  const A: [number, number] = [1, 1];
  const B: [number, number] = [2, 3];
  const tA = t0 + (order === 0 ? 0 : 26);
  const tB = t0 + (order === 0 ? 26 : 0);
  const cells = blank();
  applyFlips(cells, f, pressFlips([[...A, tA], [...B, tB]]));
  cells[A[0] * 4 + A[1]].mark = tA;
  cells[A[0] * 4 + A[1]].markColor = GREEN;
  cells[B[0] * 4 + B[1]].mark = tB;
  cells[B[0] * 4 + B[1]].markColor = VIO;
  return <LightGrid x={x} y={y} cell={100} cells={cells} />;
};

const S1R: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L1: one bulb counting its hits
  const flips = [W(scene, 0, 'only cares'), W(scene, 0, 'how many'), W(scene, 0, 'switched')];
  const st = flipState(f, flips);
  const tEnd1 = at(scene, 1, 0);
  const l1 = win(f, -10, tEnd1);
  // L3: press the same light twice
  const t1 = W(scene, 2, 'pressing a light');
  const t2 = W(scene, 2, 'twice') + 14;
  const cells = blank();
  applyFlips(cells, f, pressFlips([[1, 1, t1], [1, 1, t2]]));
  const touched = (r: number, c: number) => r === 1 || c === 1;
  let n = 0;
  cells.forEach((cell, i) => {
    const r = Math.floor(i / 4);
    const c = i % 4;
    if (touched(r, c)) {
      cell.tint = [t1 - 2, t2 + 14];
      cell.plus2 = W(scene, 2, 'two more') + n++ * 3;
    }
  });
  cells[5].mark = t1;
  cells[5].markColor = GREEN;
  cells[5].mark2 = t2;
  cells[5].mark2Color = VIO;
  const tPair = W(scene, 1, 'So the order');
  const tEnd2 = at(scene, 2, 0);
  return (
    <Bg>
      {/* line 1 */}
      <div style={{ opacity: l1 }}>
        <Bulb x={480} y={470} d={260} on={st.on} at={st.pulseAt} />
        {flips.map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: 720 + i * 56, top: 380, width: 14, height: 190, borderRadius: 7, background: INK, opacity: ease(f, t + 4, 6) }} />
        ))}
      </div>
      <Tag x={250} y={650} start={W(scene, 0, 'call those')} end={tEnd1} color={VIO} size={52}>
        hits = times switched
      </Tag>
      {/* line 2 */}
      <Card x={160} y={170} w={740} start={W(scene, 1, 'An even')} end={tEnd2} style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 56, fontWeight: 800, padding: '14px 30px' }}>
        <div style={{ width: 70, height: 70, borderRadius: '50%', background: OFF, border: '3px solid #b9bfc7', flex: '0 0 auto' }} />
        <span>even hits → OFF</span>
      </Card>
      <Card x={1000} y={170} w={760} start={W(scene, 1, 'Odd,')} end={tEnd2} style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 56, fontWeight: 800, padding: '14px 30px' }}>
        <div style={{ width: 70, height: 70, borderRadius: '50%', background: ON, border: '3px solid #f2b600', boxShadow: '0 0 24px 8px rgba(255,210,63,0.6)', flex: '0 0 auto' }} />
        <span>odd hits → ON</span>
      </Card>
      <Fade a={tPair} b={tEnd2}>
        <MiniPair x={300} y={350} t0={tPair + 10} order={0} />
        <MiniPair x={1220} y={350} t0={tPair + 10} order={1} />
        <Say x={960} y={470} start={tPair} size={120} center color={INK}>
          =
        </Say>
      </Fade>
      <Tag x={960} y={770} start={W(scene, 1, "doesn't matter")} end={tEnd2} color={GREEN} size={52} center>
        order doesn't matter
      </Tag>
      {/* line 3 */}
      <LightGrid x={200} y={210} cell={120} cells={cells} opacity={win(f, tEnd2)} />
      <Tag x={900} y={440} start={W(scene, 2, "same as")} color={VIO} size={68}>
        twice = not at all
      </Tag>
    </Bg>
  );
};

// ---------- Solution 1: the cross plan ----------
const S1C: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tRowM = W(scene, 0, 'top row');
  const tColM = W(scene, 0, 'left column');
  const marks: MK[] = [
    ...range(4).map((c) => ({ r: 0, c, start: tRowM + c * 8 })),
    ...range(3).map((i) => ({ r: i + 1, c: 0, start: tColM + i * 8 })),
  ];
  const cells = blank();
  applyMarks(cells, marks);
  const tOn = W(scene, 3, 'ends on');
  const st = flipState(f, [tOn]);
  cells[0].on = st.on;
  cells[0].pulseAt = st.pulseAt;
  // L3: top-left row, then column
  const tR3 = W(scene, 2, 'four presses');
  const tC3 = W(scene, 2, 'four in its column');
  const tO3 = W(scene, 2, 'Its own');
  const tE3 = W(scene, 2, 'seven hits') + 20;
  for (let c = 1; c < 4; c++) addGlow(cells, 0, c, tR3, tC3 - 2);
  for (let r = 1; r < 4; r++) addGlow(cells, r, 0, tC3, tE3);
  addGlow(cells, 0, 0, tR3, tE3);
  void tO3;
  // L5: top-row light (0, 2)
  const tR5 = W(scene, 4, 'Its row');
  const tC5 = W(scene, 4, 'Its column');
  for (let c = 0; c < 4; c++) addGlow(cells, 0, c, tR5, tC5 - 2);
  addGlow(cells, 0, 2, tC5, at(scene, 5, 0));
  // L7: inside light (2, 3)
  const tRow7 = W(scene, 6, 'one press');
  const tCol7 = W(scene, 6, 'one in its column');
  const e7 = at(scene, 7, 0);
  addGlow(cells, 2, 0, tRow7, e7);
  addGlow(cells, 0, 3, tCol7, e7);
  cells[2 * 4 + 3].tint = [tRow7 - 6, e7 + 20];
  // L9: whole cross
  const t9 = W(scene, 8, 'Our cross');
  for (const m of marks) addGlow(cells, m.r, m.c, t9, t9 + 50);
  // badges
  cells[0].badge = { text: '7', tone: 'odd', start: W(scene, 3, 'Seven is odd') };
  cells[2].badge = { text: '4', tone: 'even', start: W(scene, 5, 'four hits'), end: at(scene, 6, 0) };
  [[0, 1], [0, 3], [1, 0], [2, 0], [3, 0]].forEach(([r, c], i) => {
    cells[r * 4 + c].badge = { text: '4', tone: 'even', start: W(scene, 5, 'left column') + i * 4, end: at(scene, 6, 0) };
  });
  let n = 0;
  for (let r = 1; r < 4; r++)
    for (let c = 1; c < 4; c++) cells[r * 4 + c].badge = { text: '2', tone: 'even', start: W(scene, 7, 'two hits') + n++ * 2, end: at(scene, 8, 0) };
  // link lines for L7
  const lr = ease(f, tRow7, 14) * (1 - ease(f, e7, 8));
  const lc = ease(f, tCol7, 14) * (1 - ease(f, e7, 8));
  const x3 = cx(3);
  const y2 = cy(2);
  return (
    <Bg>
      <LightGrid x={GX} y={GY} cells={cells} />
      <Sv>
        <line x1={x3} y1={y2} x2={x3 + (cx(0) - x3) * lr} y2={y2} stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeDasharray="4 14" opacity={lr > 0 ? 1 : 0} />
        <line x1={x3} y1={y2} x2={x3} y2={y2 + (cy(0) - y2) * lc} stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeDasharray="4 14" opacity={lc > 0 ? 1 : 0} />
      </Sv>
      <Tag x={PX} y={215} start={W(scene, 0, 'a cross')} color={VIO} size={56}>
        cross
      </Tag>
      <Tag x={PX} y={305} start={at(scene, 1, 0.1)} end={at(scene, 8, 0)} color="#fff" textColor={INK} size={46}>
        hits = presses in its row or its column
      </Tag>
      {/* L3 */}
      <Pieces
        x={PX}
        y={420}
        size={84}
        gap={18}
        end={at(scene, 4, 0)}
        lastColor={OK}
        items={[
          ['4', tR3],
          ['+', tC3 - 6],
          ['4', tC3],
          ['-', W(scene, 2, 'minus one') - 4],
          ['1', W(scene, 2, 'minus one') + 8],
          ['=', W(scene, 2, 'seven hits') - 8],
          ['7', W(scene, 2, 'seven hits')],
        ]}
      />
      <Say x={PX} y={540} start={W(scene, 2, 'Its own')} end={at(scene, 4, 0)} size={46} color={VIO}>
        own press counted twice
      </Say>
      <Tag x={PX} y={630} start={W(scene, 3, 'odd')} end={at(scene, 4, 0)} color={ON} textColor={INK} size={56}>
        odd → ON
      </Tag>
      {/* L5 */}
      <Say x={PX} y={420} start={W(scene, 4, 'Its row')} end={at(scene, 5, 0)} size={64} color={GREEN}>
        4 in its row
      </Say>
      <Say x={PX} y={520} start={W(scene, 4, 'Its column')} end={at(scene, 5, 0)} size={64} color={VIO}>
        1 in its column (itself)
      </Say>
      {/* L6 */}
      <Say x={PX} y={420} start={W(scene, 5, 'four hits')} end={at(scene, 6, 0)} size={64}>
        4 hits
      </Say>
      <Tag x={PX} y={520} start={W(scene, 5, 'Even')} end={at(scene, 6, 0)} color="#9aa0a6" size={56}>
        even → OFF
      </Tag>
      {/* L7 */}
      <Say x={PX} y={420} start={tRow7} end={e7} size={64} color={GREEN}>
        1 in its row
      </Say>
      <Say x={PX} y={520} start={tCol7} end={e7} size={64} color={VIO}>
        1 in its column
      </Say>
      {/* L8 */}
      <Say x={PX} y={420} start={W(scene, 7, 'two hits')} end={at(scene, 8, 0)} size={64}>
        2 hits
      </Say>
      <Tag x={PX} y={520} start={W(scene, 7, 'even')} end={at(scene, 8, 0)} color="#9aa0a6" size={56}>
        even → OFF
      </Tag>
      {/* L9 */}
      <Pieces
        x={PX}
        y={420}
        size={84}
        gap={18}
        start={at(scene, 8, 0)}
        lastColor={OK}
        items={[
          ['4', W(scene, 8, 'four presses')],
          ['+', W(scene, 8, 'four in the column') - 6],
          ['4', W(scene, 8, 'four in the column')],
          ['-', W(scene, 8, 'minus the corner') - 4],
          ['1', W(scene, 8, 'minus the corner') + 8],
          ['=', W(scene, 8, 'seven') - 8],
          ['7', W(scene, 8, 'seven')],
          ['\\text{presses}', W(scene, 8, 'seven') + 12],
        ]}
      />
      <Say x={PX} y={540} start={W(scene, 8, 'counted twice')} size={46} color={VIO}>
        corner counted twice, so minus 1
      </Say>
      <Tag x={PX} y={620} start={W(scene, 8, 'could fewer')} color={VIO} size={68}>
        Fewer?
      </Tag>
    </Bg>
  );
};

// ---------- Solution 2: only one plan ----------
const DOTS = 8;
const dotY = (i: number) => 230 + i * 52;
const PL = 700;
const PT = 1220;

const Dots: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const a = W(scene, 6, 'line them up');
  const redA = at(scene, 7, 0);
  const redB = W(scene, 7, 'So each');
  const red = f >= redA && f < redB;
  const o = win(f, a, at(scene, 8, 0));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <Say x={PL} y={120} start={a} size={58} center color={GREEN}>
        plans
      </Say>
      <Say x={PT} y={120} start={a} size={58} center color={VIO}>
        patterns
      </Say>
      <Sv>
        {range(DOTS).map((i) => {
          const p = ease(f, a + 4 + i * 3, 8);
          const bad = red && i === 2;
          const tgt = bad ? 1 : i;
          const col = bad ? ERR : INK;
          return (
            <g key={i} opacity={p}>
              <circle cx={PL} cy={dotY(i)} r={20} fill={GREEN} />
              <circle cx={PT} cy={dotY(i)} r={20} fill={VIO} />
              {!(red && i === 1) || true ? null : null}
              <line x1={PL + 30} y1={dotY(i)} x2={PT - 30} y2={dotY(tgt)} stroke={col} strokeWidth={bad ? 7 : 4} strokeLinecap="round" opacity={bad ? 1 : 0.55} />
              <polygon points={`${PT - 30},${dotY(tgt)} ${PT - 48},${dotY(tgt) - 10} ${PT - 48},${dotY(tgt) + 10}`} fill={col} opacity={bad ? 1 : 0.55} />
            </g>
          );
        })}
        {[PL, PT].map((x, j) => (
          <text key={j} x={x} y={dotY(DOTS - 1) + 62} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle" opacity={ease(f, a + 4 + DOTS * 3, 8)}>
            ⋮
          </text>
        ))}
        {red && <line x1={PL + 30} y1={dotY(1)} x2={PT - 30} y2={dotY(1)} stroke={ERR} strokeWidth={7} strokeLinecap="round" />}
      </Sv>
      {red && (
        <Say x={PT + 50} y={dotY(2) - 36} start={redA} size={64} color={ERR}>
          ?
        </Say>
      )}
    </div>
  );
};

const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells = blank();
  const A: [number, number] = [2, 1];
  const crossA: [number, number] = [1, 1];
  const crossB: [number, number] = [3, 2];
  const tX = W(scene, 5, 'Use all');
  const cnt: Record<string, number> = {};
  const pressed: [number, number][] = [];
  for (const [r0, c0] of [crossA, crossB])
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) if (r === r0 || c === c0) cnt[`${r},${c}`] = (cnt[`${r},${c}`] ?? 0) + 1;
  for (const key of Object.keys(cnt)) if (cnt[key] === 1) pressed.push(key.split(',').map(Number) as [number, number]);
  const par = hits(pressed);
  const rnd = mulberry32(11);
  const pats = range(3).map(() => range(16).map(() => rnd() < 0.45));
  const t0f = W(scene, 2, 'on or off');
  const tf = [t0f, t0f + 26, t0f + 52];
  let k = -1;
  tf.forEach((t, i) => {
    if (f >= t) k = i;
  });
  const t3 = at(scene, 3, 0);
  const tSeven = W(scene, 4, 'seven hits');
  const t5 = at(scene, 5, 0);
  const t6 = at(scene, 6, 0);
  const t8 = at(scene, 8, 0);
  cells.forEach((c, i) => {
    const r = Math.floor(i / 4);
    const col = i % 4;
    const isA = r === A[0] && col === A[1];
    if (f < t3) {
      c.on = k >= 0 ? pats[k][i] : false;
      c.pulseAt = k >= 0 && (k === 0 ? pats[0][i] : pats[k][i] !== pats[k - 1][i]) ? tf[k] : undefined;
    } else if (f < t5) {
      c.on = isA && f >= tSeven;
      c.pulseAt = isA && f >= tSeven ? tSeven : pats[2][i] ? t3 : undefined;
    } else {
      const lit = par[r][col] % 2 === 1;
      c.on = lit && f >= tX + 24;
      c.pulseAt = f >= tX + 24 ? (lit ? tX + 24 : undefined) : isA ? t5 : undefined;
    }
    c.toggle = [W(scene, 0, 'count every plan') + i * 3, t3];
  });
  // line 4: cross of (2, 1); line 5: two crosses together
  if (f < t5) applyMarks(cells, crossMarks(A[0], A[1], W(scene, 3, 'On this grid'), 5, GREEN));
  else applyMarks(cells, [...crossMarks(crossA[0], crossA[1], tX, 0, GREEN), ...crossMarks(crossB[0], crossB[1], tX, 0, VIO)]);
  const tM = W(scene, 3, 'On this grid');
  const tSev = tSeven;
  cells[A[0] * 4 + A[1]].badge = { text: '7', tone: 'odd', start: tSev, end: t5 };
  let n4 = 0;
  let n2 = 0;
  cells.forEach((c, i) => {
    const r = Math.floor(i / 4);
    const col = i % 4;
    if (r === A[0] && col === A[1]) return;
    if (r === A[0] || col === A[1]) c.badge = { text: '4', tone: 'even', start: W(scene, 4, 'four for each') + n4++ * 3, end: t5 };
    else c.badge = { text: '2', tone: 'even', start: W(scene, 4, 'two for every') + n2++ * 2, end: t5 };
  });
  // line 9: the sol1 cross returns
  const crossBack = [...range(4).map((c) => ({ r: 0, c, start: t8 + c * 6, color: GREEN })), ...range(3).map((i) => ({ r: i + 1, c: 0, start: t8 + 24 + i * 6, color: GREEN }))];
  const gridCells = blank();
  const gridO = f < t6 ? 1 : f < t8 ? 1 - ease(f, t6, 10) : ease(f, t8, 10);
  const useBack = f >= t8;
  if (useBack) {
    applyMarks(gridCells, crossBack);
    gridCells[0].on = f >= t8;
    gridCells[0].pulseAt = t8;
  }
  // line 10/11 answer
  const tAns = voiceStart(scene, 10, 2);
  const tC = at(scene, 11, 0);
  const tokens = [GREEN, VIO, GREEN, AMBER];
  const tTok = W(scene, 8, 'Any list');
  const tStrike = W(scene, 8, 'crossing off');
  return (
    <Bg>
      <LightGrid x={GX} y={GY} cells={useBack ? gridCells : cells} opacity={gridO} />
      {/* L1..L3 title + rows */}
      <Say x={PX} y={210} start={W(scene, 0, 'count every plan')} end={t3} size={68}>
        Count every plan
      </Say>
      <Tag x={PX} y={330} start={W(scene, 0, 'Pressing twice')} end={t3} color={VIO} size={50}>
        twice = not at all
      </Tag>
      <Eq x={PX} y={450} start={W(scene, 1, 'two choices')} end={t3} tex={'2 \\text{ choices} \\times 16 \\text{ lights}'} size={62} />
      <Eq x={PX} y={570} start={W(scene, 1, 'Two to the')} end={t3} tex={'2^{16} = 65{,}536 \\text{ plans}'} size={62} color={GREEN} />
      <Eq x={PX} y={690} start={W(scene, 2, 'just as many')} end={t3} tex={'\\phantom{2^{16}} = 65{,}536 \\text{ patterns}'} size={62} color={VIO} />
      {/* L4/L5 labels */}
      <Tag x={PX} y={215} start={tM} end={t5} color={VIO} size={56}>
        cross
      </Tag>
      <Tag x={PX} y={330} start={W(scene, 4, 'seven hits')} end={t5} color={ON} textColor={INK} size={50}>
        7 · itself
      </Tag>
      <Tag x={PX} y={430} start={W(scene, 4, 'four for each')} end={t5} color="#fff" textColor={INK} size={50}>
        4 · its row or column
      </Tag>
      <Tag x={PX} y={530} start={W(scene, 4, 'two for every')} end={t5} color="#9aa0a6" size={50}>
        2 · every other light
      </Tag>
      <Tag x={PX} y={215} start={W(scene, 5, 'Use all')} end={t6} color={VIO} size={56}>
        crosses together
      </Tag>
      <Tag x={PX} y={330} start={W(scene, 5, 'every pattern')} end={t6} color={GREEN} size={56}>
        every pattern has a plan
      </Tag>
      {/* L7/L8 dots */}
      <Dots scene={scene} />
      <Tag x={960} y={680} start={W(scene, 6, 'just as many')} end={at(scene, 7, 0)} color={GREEN} size={52} center>
        just as many
      </Tag>
      <Tag x={960} y={680} start={W(scene, 7, 'exactly ONE')} end={t8} color={GREEN} size={56} center>
        exactly ONE plan each
      </Tag>
      {/* L9 */}
      <Tag x={PX} y={215} start={W(scene, 8, 'So our cross')} end={at(scene, 10, 0)} color={VIO} size={56}>
        cross
      </Tag>
      <Tag x={PX + 220} y={215} start={W(scene, 8, 'only plan')} end={at(scene, 10, 0)} color={GREEN} size={56}>
        the only plan
      </Tag>
      <Say x={PX} y={330} start={tTok} end={at(scene, 10, 0)} size={50}>
        any list of presses that works
      </Say>
      <Sv>
        {tokens.map((col, i) => {
          const p = ease(f, tTok + 6 + i * 8, 8);
          const o = win(f, -1, at(scene, 10, 0));
          const x = PX + 70 + i * 150;
          const s = i === 0 || i === 2 ? ease(f, tStrike, 12) : 0;
          return (
            <g key={i} opacity={p * o}>
              <circle cx={x} cy={470} r={52} fill="none" stroke={col} strokeWidth={14} />
              <circle cx={x + 34} cy={504} r={9} fill={col} />
              <text x={x} y={470 + 20} fontSize={56} fontWeight={900} fill={col} textAnchor="middle">
                {'ABAC'[i]}
              </text>
              {s > 0 && <line x1={x - 62} y1={470 + 62} x2={x - 62 + 124 * s} y2={470 + 62 - 124 * s} stroke={ERR} strokeWidth={10} strokeLinecap="round" />}
            </g>
          );
        })}
        <text x={PX + 70 + 4 * 150 - 20} y={490} fontSize={80} fontWeight={900} fill={INK} opacity={ease(f, tTok + 40, 8) * win(f, -1, at(scene, 10, 0))}>
          …
        </text>
      </Sv>
      {/* L10/L11 answer */}
      <Fade a={tAns - 2} b={tC}>
        <Confetti x={1130} y={400} start={tAns} seed={19} />
        <Badge x={1130} y={400} start={tAns} text="7" r={130} />
        <ChoiceRow x={PX} y={630} size={52} center={false} start={at(scene, 10, 0)} hi={3} hiAt={tAns} />
      </Fade>
      <Card x={PX} y={260} w={900} start={tC} style={{ fontSize: 54, fontWeight: 800 }}>
        find a plan that works
      </Card>
      <Card x={PX} y={430} w={900} start={tC + 4} color={W(scene, 11, 'show nothing') > 0 && f >= W(scene, 11, 'show nothing') ? GREEN : undefined} style={{ fontSize: 54, fontWeight: 800 }}>
        prove nothing shorter works
      </Card>
      <Chime at={endV(scene, 10)} />
    </Bg>
  );
};

// ---------- traps ----------
const TG = 190;
const TCELL = 130;
const TX = 780;

const TrapCard: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end }) => (
  <Card x={TX} y={180} w={560} start={start} end={end} color={ERR} style={{ fontSize: 68, fontWeight: 900, textAlign: 'center' }}>
    <span style={{ color: C.muted }}>Choice {letter}: </span>
    {value}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => at(scene, i, 0);
  const cells = blank();
  const g = (r: number, c: number) => cells[r * 4 + c];
  const tP1 = W(scene, 0, 'pressed only');
  const tL1 = W(scene, 0, 'light up');
  const tBelow = W(scene, 2, 'one hit');
  const tSix = W(scene, 4, 'six pressed');
  const tAll = W(scene, 5, 'every light');
  const tL8 = W(scene, 7, 'on at the end');
  const six: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 0], [2, 0], [3, 0]];
  // lights: one list of flip times per cell (A, then B, then C, then E)
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      const fl: number[] = [];
      if (r === 0 || c === 0) fl.push(tL1, t(1));
      if (r >= 1) fl.push(tBelow, t(3));
      const si = six.findIndex(([a, b]) => a === r && b === c);
      if (si >= 0) fl.push(tSix + si * 3, t(5));
      fl.push(tL8);
      const st = flipState(f, fl);
      g(r, c).on = st.on;
      g(r, c).pulseAt = st.pulseAt;
    }
  if (f < t(1)) {
    // line 1: only the top-left pressed
    g(0, 0).mark = tP1;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (r === 0 || c === 0) g(r, c).tint = [tL1 - 4, tL1 + 14];
  } else if (f < t(3)) {
    // lines 2-3: the top row pressed
    for (let c = 0; c < 4; c++) {
      g(0, c).mark = W(scene, 1, 'top row') + c * 7;
      g(0, c).badge = { text: '4', tone: 'even', start: W(scene, 1, 'four hits') + c * 3 };
    }
    g(0, 0).target = t(1);
    g(0, 0).cross = W(scene, 1, 'ends off too');
    for (let r = 1; r < 4; r++) for (let c = 0; c < 4; c++) g(r, c).badge = { text: '1', tone: 'odd', start: tBelow + c * 2 };
  } else if (f < t(5)) {
    // lines 4-5: the cross without the top-left
    const tC = W(scene, 3, 'pressed the cross');
    six.forEach(([r, c], i) => {
      g(r, c).mark = tC + i * 7;
    });
    g(0, 0).missing = W(scene, 3, 'left out');
    g(0, 0).badge = { text: '6', tone: 'even', start: W(scene, 4, 'six hits') };
    g(0, 0).target = W(scene, 4, 'six hits');
    g(0, 0).cross = W(scene, 4, "it's off");
  } else {
    // lines 6-8: every light pressed
    cells.forEach((cell, i) => {
      cell.mark = W(scene, 5, 'pressed') + i * 2;
    });
    const tR = W(scene, 6, 'four hits');
    const tCo = W(scene, 6, 'four from its column');
    for (let c = 0; c < 3; c++) addGlow(cells, 3, c, tR, tCo - 2);
    for (let r = 0; r < 3; r++) addGlow(cells, r, 3, tCo, tL8);
    addGlow(cells, 3, 3, tR, tL8);
    g(3, 3).tint = [t(6), tL8 + 20];
    cells.forEach((cell, i) => {
      cell.badge = { text: '7', tone: 'odd', start: W(scene, 7, 'odd') + i * 2 };
    });
  }
  return (
    <Bg>
      <LightGrid x={140} y={TG} cell={TCELL} cells={cells} opacity={win(f, -10, t(8))} />
      <TrapCard letter="A" value="1" start={t(0)} end={t(1)} />
      <TrapCard letter="B" value="4" start={t(1)} end={t(3)} />
      <TrapCard letter="C" value="6" start={t(3)} end={t(5)} />
      <TrapCard letter="E" value="16" start={t(5)} end={t(8)} />
      {/* L1 counter */}
      <Say x={TX} y={340} start={W(scene, 0, 'seven lights')} end={t(1)} size={64} color={ERR}>
        7 lights on
      </Say>
      <Fade a={W(scene, 0, 'seven lights') + 8} b={t(1)}>
        <MarkIcon ok={false} x={TX + 430} y={348} start={W(scene, 0, 'seven lights') + 8} />
      </Fade>
      {/* L3 row */}
      <Pieces
        x={TX}
        y={340}
        size={72}
        gap={16}
        start={W(scene, 2, 'Three rows')}
        end={t(3)}
        lastColor={ERR}
        items={[
          ['3', W(scene, 2, 'Three rows')],
          ['\\times', W(scene, 2, 'of four') - 4],
          ['4', W(scene, 2, 'of four')],
          ['=', W(scene, 2, 'twelve') - 6],
          ['12', W(scene, 2, 'twelve')],
          ['\\text{on}', W(scene, 2, 'lights on') + 10],
        ]}
      />
      <Fade a={W(scene, 2, 'but not')} b={t(3)}>
        <MarkIcon ok={false} x={TX + 620} y={350} start={W(scene, 2, 'but not')} />
      </Fade>
      {/* L5 */}
      <Tag x={TX} y={340} start={W(scene, 4, 'Six is even')} end={t(5)} color="#9aa0a6" size={56}>
        even → OFF
      </Tag>
      <Fade a={W(scene, 4, "it's off")} b={t(5)}>
        <MarkIcon ok={false} x={TX + 400} y={348} start={W(scene, 4, "it's off")} />
      </Fade>
      {/* L7/L8 */}
      <Pieces
        x={TX}
        y={340}
        size={80}
        gap={18}
        end={t(8)}
        lastColor={ERR}
        items={[
          ['4', W(scene, 6, 'four hits')],
          ['+', W(scene, 6, 'four from its column') - 6],
          ['4', W(scene, 6, 'four from its column')],
          ['-', W(scene, 6, 'minus one') - 4],
          ['1', W(scene, 6, 'minus one') + 8],
          ['=', W(scene, 7, 'seven') - 8],
          ['7', W(scene, 7, 'seven')],
        ]}
      />
      <Say x={TX} y={450} start={W(scene, 6, 'its own press')} end={t(8)} size={46} color={VIO}>
        own press counted twice
      </Say>
      <Say x={TX} y={540} start={W(scene, 7, 'all sixteen')} end={t(8)} size={64} color={ERR}>
        all 16 on
      </Say>
      <Fade a={W(scene, 7, 'all sixteen') + 8} b={t(8)}>
        <MarkIcon ok={false} x={TX + 340} y={548} start={W(scene, 7, 'all sixteen') + 8} />
      </Fade>
      {/* L9 */}
      <Card x={300} y={330} w={1320} start={W(scene, 8, 'count each')} style={{ fontSize: 66, fontWeight: 900, textAlign: 'center', lineHeight: 1.3 }}>
        Count each light's hits.
        <br />
        <span style={{ color: GREEN }}>Only odd or even matters.</span>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const cells = blank();
  cells[0].target = W(scene, 0, 'top-left');
  cells[15].target = W(scene, 0, 'bottom-right');
  return (
    <Bg>
      <LightGrid x={GX} y={GY} cells={cells} />
      <Card x={PX} y={260} w={960} start={at(scene, 0, 0.02)} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        Same grid, all off. Fewest presses so <span style={{ color: VIO }}>ONLY</span> the top-left and bottom-right are on?
      </Card>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const cells = blank();
  cells[0].target = -10;
  cells[15].target = -10;
  return (
    <Bg>
      <LightGrid x={100} y={190} cell={130} cells={cells} />
      <Card x={680} y={180} w={690} start={-10} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.25 }}>
        Same grid, all off. Fewest presses so ONLY the top-left and bottom-right are on?
      </Card>
      <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
    </Bg>
  );
};

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = W(scene, 0, 'the top row');
  const tB = W(scene, 0, 'bottom row');
  const tSh = W(scene, 1, 'But two lights');
  const tPress2 = W(scene, 2, 'pressed twice');
  const tFinal = voiceStart(scene, 4, 0);
  const cells = blank();
  const m1 = crossMarks(0, 0, tA, 6, GREEN, undefined, tA + 4 * 6);
  const m2 = crossMarks(3, 3, tB, 6, VIO, undefined, tB + 4 * 6);
  applyMarks(cells, [...m1, ...m2]);
  // the two shared cells end up unpressed
  [3, 12].forEach((i) => {
    cells[i].tint = [tSh, tSh + 50];
    cells[i].strike = tPress2;
    cells[i].markEnd = tFinal;
    cells[i].mark2 = cells[i].mark2;
  });
  // final lit corners (parity of the 10 presses)
  const pressed: [number, number][] = [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0], [3, 3], [3, 2], [3, 1], [2, 3], [1, 3]];
  const par = hits(pressed);
  cells.forEach((c, i) => {
    const lit = par[Math.floor(i / 4)][i % 4] % 2 === 1;
    const st = flipState(f, lit ? [tFinal + 10] : []);
    c.on = st.on;
    c.pulseAt = st.pulseAt;
  });
  // at the end the two shared cells' marks vanish; mark2 too
  [3, 12].forEach((i) => {
    if (f >= tFinal) {
      cells[i].mark2 = undefined;
    }
  });
  return (
    <Bg>
      <LightGrid x={GX} y={GY} cells={cells} />
      <Pieces
        x={PX}
        y={290}
        size={70}
        gap={16}
        lastColor={OK}
        items={[
          ['7', W(scene, 1, 'Seven presses')],
          ['+', W(scene, 1, 'each makes') - 4],
          ['7', W(scene, 1, 'each makes')],
          ['=', W(scene, 1, 'makes fourteen') + 4],
          ['14', W(scene, 1, 'fourteen')],
        ]}
      />
      <Pieces
        x={PX}
        y={430}
        size={70}
        gap={14}
        lastColor={OK}
        items={[
          ['14', W(scene, 2, 'take away')],
          ['-', W(scene, 2, 'take away') + 6],
          ['2', W(scene, 2, 'two presses')],
          ['\\times', W(scene, 2, 'for each') - 2],
          ['2', W(scene, 2, 'of them')],
          ['=', W(scene, 2, 'fourteen minus') - 6],
          ['14', W(scene, 2, 'fourteen minus')],
          ['-', W(scene, 2, 'minus four') - 4],
          ['4', W(scene, 2, 'minus four') + 14],
          ['=', tFinal - 2],
          ['10', tFinal + 4],
        ]}
      />
      <Confetti x={1560} y={720} start={tFinal + 4} seed={23} />
      <Badge x={1560} y={720} start={tFinal + 4} text="10" r={110} />
      <Chime at={endV(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={140} y={170} w={1640} start={at(scene, 0, 0.05)} style={{ fontSize: 58, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
      Only odd or even matters: <span style={{ color: GREEN }}>pressing twice = not pressing</span>
    </Card>
    <Card x={140} y={430} w={1640} start={at(scene, 1, 0.05)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
      4 × 4: press a light's row + column → <span style={{ color: VIO }}>only that light</span>
    </Card>
    <Tag x={960} y={640} start={W(scene, 1, 'exactly one')} color={GREEN} size={60} center>
      one plan per pattern
    </Tag>
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rules': S1R,
  'sol1-cross': S1C,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the 4 x 4 grid with only the top-left lit ----------
export const Thumb: React.FC = () => {
  const cells = blank();
  cells[0].on = true;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Light Just</span>, <span key="b" style={{ color: C.red }}>ONE?</span>]}>
      <div style={{ position: 'relative', width: 600, height: 600 }}>
        <LightGrid x={0} y={0} cell={150} cells={cells} />
      </div>
    </ThumbFrame>
  );
};
void Tex;
