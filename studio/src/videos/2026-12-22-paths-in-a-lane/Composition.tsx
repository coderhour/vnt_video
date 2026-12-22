import { useCurrentFrame } from 'remotion';
import { ease, fadeTo } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Card, Chime, Chip, Cross, FB, GRN, MUTED, OK, RED, SLUG, TICK, Tick, Txt, VIO, bump, cue } from './kit';
import { AMB, Choices, GREY, Glyph, HX, L0, LArr, LaneGrid, P, PathS, QCard, Ring, T6, Tag, TagGrid, WORD, XMark, Zeros, countOutside, gv, inLane, kf, makeT, type Lt } from './parts';

export { SLUG };

const TG = '{\\color{#0cc281}'; // tex colours: left / below
const TP = '{\\color{#7b61ff}';
const TR = '{\\color{#ef4343}';
const TK = '{\\color{#333333}';
const TO = '{\\color{#21c45d}';
const panel = (children: React.ReactNode, color = GRN, w = 880) => (
  <div style={{ boxSizing: 'border-box', width: w, background: C.card, borderRadius: 26, padding: '16px 34px', borderLeft: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = at(scene, 1, 0);
  const c = cue(scene, 0, 'over half', 0);
  return (
    <>
      <Stage>
        <LaneGrid hot={bump(f, 4, 40)} />
        <PathS word="RRR" prog={ease(f, 112, 34)} color={RED} w={18} />
        <PathS word={WORD} prog={ease(f, 16, 86)} />
        <XMark at={P(3, 0)} start={148} />
      </Stage>
      <Chip x={HX} y={300} start={c} end={d + 2} color={AMB} size={60}>over ½ of all paths fit?</Chip>
      <Chip x={HX} y={300} start={d + 4} color={GRN} solid size={72}>Let's count!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = [s(1, 0.35), s(2, 0.05), s(3, 0.2), s(4, 0.05)];
  const t0 = s(1, 0.4);
  const t1 = s(1, 0.8);
  const p = s(2, 0.1);
  const pl = bump(f, s(3, 0.3), 50);
  return (
    <>
      <Stage>
        <LaneGrid hot={pl} />
        <PathS word={WORD} prog={ease(f, p, 70)} />
        <Ring p={[0, 0]} color={GRN} r={34} o={ease(f, t0, 8)} />
        <Ring p={[6, 6]} color={GRN} r={34} o={ease(f, t1, 8)} />
        <Tag p={[0, 0]} v="(0, 0)" at={t0} size={40} plain dx={-92} dy={0} color={GRN} />
        <Tag p={[6, 6]} v="(6, 6)" at={t1} size={40} plain dx={30} dy={-60} color={GRN} />
      </Stage>
      <QCard x={HX} y={130} w={880} m={m} start={0} />
      <FB x={HX} y={500} start={s(2, 0.15)} end={s(5, 0)}>
        <div style={{ display: 'flex', gap: 40, fontSize: 52, fontWeight: 900 }}>
          <span style={{ color: GRN }}><Glyph ch="R" size={80} /> right</span>
          <span style={{ color: VIO }}><Glyph ch="U" size={80} /> up</span>
        </div>
      </FB>
      <Choices x={HX} y={640} start={s(5, 0.55)} size={44} wrapW={880} />
    </>
  );
};

// ---------- asked ----------
const DIAG_END: [number, [number, number]][] = [[-2, [4, 6]], [-1, [5, 6]], [0, [6, 6]], [1, [6, 5]], [2, [6, 4]]];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const lab = [0.06, 0.2, 0.34, 0.48, 0.62].map((t) => s(1, t));
  const eqAt = s(1, 0.55);
  return (
    <>
      <Stage>
        <LaneGrid />
        <line x1={P(0, 0)[0]} y1={P(0, 0)[1]} x2={P(6, 6)[0]} y2={P(6, 6)[1]} stroke={GREY} strokeWidth={6} strokeDasharray="16 14" strokeLinecap="round" opacity={ease(f, s(0, 0.3), 20)} />
        {DIAG_END.map(([k, [ex, ey]], i) => {
          const y0 = Math.max(0, -k);
          const y1 = Math.min(6, 6 - k);
          const [ax, ay] = P(y0 + k, y0);
          const [bx, by] = P(y1 + k, y1);
          const o = ease(f, lab[i], 10);
          const lx = k <= 0 ? 0 : 66;
          const ly = k <= 0 ? -56 : 0;
          return (
            <g key={k}>
              {k !== 0 && <line x1={ax} y1={ay} x2={bx} y2={by} stroke={GRN} strokeWidth={5} opacity={0.7 * o} strokeLinecap="round" />}
              <Tag p={[ex, ey]} v={k < 0 ? `−${-k}` : String(k)} at={lab[i]} size={44} color={GRN} ring={GRN} dx={lx} dy={ly} />
            </g>
          );
        })}
      </Stage>
      <Txt x={300} y={96} start={lab[0]} size={40} color={MUTED}>x − y =</Txt>
      <FB x={HX} y={250} start={eqAt}>
        <Tex tex={'-2\\le x-y\\le 2'} size={96} />
      </FB>
      <FB x={HX} y={470} start={s(2, 0.15)}>
        <Tex tex={`12\\text{ steps}=${TG}6\\rightarrow}+${TP}6\\uparrow}`} size={68} />
      </FB>
    </>
  );
};

// ---------- pause 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <LaneGrid />
      <Tag p={[0, 0]} v="(0, 0)" plain size={40} dx={-92} dy={0} color={GRN} />
      <Tag p={[6, 6]} v="(6, 6)" plain size={40} dx={30} dy={-60} color={GRN} />
    </Stage>
    <QCard x={930} y={130} w={500} size={30} start={-30} m={[-1, -1, -1, -1]} />
    <Choices x={930} y={560} start={-30} size={40} wrapW={500} />
    <Countdown scene={scene} seconds={5} x={1670} y={500} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cl = cue(scene, 1, 'left', 0);
  const cb = cue(scene, 1, 'below', 0);
  const n = countOutside();
  const zt = Array.from({ length: n }, (_, k) => s(3, 0.12 + (0.6 * k) / n));
  const gone = s(2, 0);
  return (
    <>
      <Stage>
        <LaneGrid />
        <Zeros times={zt} />
        <Tag p={[2, 1]} v="?" at={s(0, 0.35)} color={VIO} ring={VIO} />
        <g opacity={fadeTo(f, s(3, 0), 0, 10)}>
          <LArr a={[1, 1]} b={[2, 1]} color={GRN} start={cl} gap={26} w={10} />
          <LArr a={[2, 0]} b={[2, 1]} color={VIO} start={cb} gap={26} w={10} />
          <Ring p={[1, 1]} color={GRN} o={ease(f, cl, 8)} r={38} />
          <Ring p={[2, 0]} color={VIO} o={ease(f, cb, 8)} r={38} />
        </g>
      </Stage>
      <Txt x={HX} y={160} start={s(0, 0.3)} size={44} w={880}>number on a dot = paths that reach it</Txt>
      <Txt x={HX} y={300} start={cl} end={gone} size={52} color={GRN}><Glyph ch="R" /> from the left</Txt>
      <Txt x={HX} y={390} start={cb} end={gone} size={52} color={VIO}><Glyph ch="U" /> from below</Txt>
      <FB x={HX} y={330} start={s(2, 0.3)}>
        {panel(<Tex tex={`\\text{dot}=${TG}\\text{left}}+${TP}\\text{below}}`} size={72} />)}
      </FB>
      <Txt x={HX} y={540} start={s(3, 0.2)} size={58} color={RED}>outside the lane = 0</Txt>
    </>
  );
};

// ---------- solution 1: fill ----------
type Ev = { x: number; y: number; eq: number; pop: number; end: number };
const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pops: Record<string, number> = {};
  const first: [number, number][] = [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]];
  first.forEach((p, k) => (pops[`${p}`] = s(0, 0.08 + 0.15 * k)));
  const evs: Ev[] = [
    { x: 1, y: 1, eq: s(1, 0.05), pop: s(1, 0.6), end: s(2, 0) },
    { x: 2, y: 1, eq: s(2, 0.1), pop: s(2, 0.7), end: s(3, 0) },
    { x: 3, y: 1, eq: s(3, 0.08), pop: s(3, 0.75), end: s(4, 0) },
    { x: 2, y: 2, eq: s(4, 0.05), pop: s(4, 0.6), end: s(5, 0) },
  ];
  evs.forEach((e) => (pops[`${e.x},${e.y}`] = e.pop));
  // L6: rest by anti-diagonal
  const grpT = (g: number) => s(5, 0.05 + (0.8 * (g - 3)) / 8);
  for (let g = 1; g <= 11; g++)
    for (let x = 0; x <= 6; x++) {
      const y = g - x;
      if (y < 0 || y > 6 || !inLane(x, y, 2)) continue;
      const k = `${x},${y}`;
      if (!(k in pops)) pops[k] = grpT(Math.max(3, g));
    }
  const qAt = s(0, 0.05);
  const eight = s(7, 0.05);
  const nine = s(8, 0.45);
  const diag = [0, 1, 2, 3, 4, 5].map((k) => s(6, 0.08 + 0.13 * k));
  const diagVals = [1, 2, 6, 18, 54, 162];
  return (
    <>
      <Stage>
        <LaneGrid />
        <Zeros o={0.55} />
        <TagGrid T={T6} n={6} show={(x, y) => (x === 6 && y === 6 ? undefined : pops[`${x},${y}`])} />
        <Tag p={[6, 6]} v="?" at={qAt} color={VIO} ring={VIO} o={fadeTo(f, nine, 0, 6)} />
        {/* arrows for the first sums */}
        {evs.map((e, i) => {
          const o = ease(f, e.eq, 8) * (1 - ease(f, e.end, 10));
          const below = gv(T6, e.x, e.y - 1);
          return (
            <g key={i}>
              <Ring p={[e.x, e.y]} color={C.ink} r={46} o={o * 0.7} w={5} />
              <LArr a={[e.x - 1, e.y]} b={[e.x, e.y]} color={GRN} start={e.eq} end={e.end} gap={30} w={10} />
              <Ring p={[e.x - 1, e.y]} color={GRN} r={42} o={o} />
              {below > 0 ? (
                <>
                  <LArr a={[e.x, e.y - 1]} b={[e.x, e.y]} color={VIO} start={e.eq + 4} end={e.end} gap={30} w={10} />
                  <Ring p={[e.x, e.y - 1]} color={VIO} r={42} o={o} />
                </>
              ) : (
                <g opacity={o}>
                  <XMark at={P(e.x, e.y - 1)} start={e.eq + 4} size={26} />
                </g>
              )}
            </g>
          );
        })}
        {/* anti-diagonal sweep */}
        {[3, 4, 5, 6, 7, 8, 9, 10, 11].map((g) => {
          const x0 = Math.max(0, g - 6);
          const x1 = Math.min(6, g);
          const [ax, ay] = P(x0, g - x0);
          const [bx, by] = P(x1, g - x1);
          return <line key={g} x1={ax} y1={ay} x2={bx} y2={by} stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={0.55 * bump(f, grpT(g) - 2, 16)} />;
        })}
        {/* L7 diagonal dots */}
        {diag.map((a, k) => (
          <Ring key={k} p={[k, k]} color={VIO} r={50} o={ease(f, a, 8) * (1 - ease(f, s(7, 0), 10))} w={7} />
        ))}
        {/* L8 */}
        <g>
          <LArr a={[5, 6]} b={[6, 6]} color={GRN} start={eight} end={s(8, 0.95)} gap={30} w={11} />
          <LArr a={[6, 5]} b={[6, 6]} color={VIO} start={eight + 5} end={s(8, 0.95)} gap={30} w={11} />
          <Ring p={[5, 6]} color={GRN} r={42} o={ease(f, eight, 8) * (1 - ease(f, s(8, 0.95), 10))} />
          <Ring p={[6, 5]} color={VIO} r={42} o={ease(f, eight, 8) * (1 - ease(f, s(8, 0.95), 10))} />
        </g>
        <Tag p={[6, 6]} v={486} at={nine} grow={bump(f, nine, 24)} ring={OK} color={OK} size={44} />
        <Ring p={[6, 6]} color={OK} r={58} o={ease(f, nine, 10)} w={7} />
      </Stage>
      {/* panels */}
      <Txt x={HX} y={170} start={s(0, 0.2)} end={s(1, 0)} size={52} w={880} wrap>one way along each edge</Txt>
      {evs.map((e, i) => {
        const l = gv(T6, e.x - 1, e.y);
        const b = gv(T6, e.x, e.y - 1);
        const bt = b === 0 ? `${TR}0}` : `${TP}${b}}`;
        const r = gv(T6, e.x, e.y);
        return (
          <div key={i}>
            <Txt x={HX} y={230} start={e.eq} end={e.end} size={44} color={MUTED}>point ({e.x}, {e.y})</Txt>
            <FB x={HX} y={290} start={e.eq} end={e.pop}>
              <Tex tex={`${TG}${l}}+${bt}=${TP}?}`} size={88} />
            </FB>
            <FB x={HX} y={290} start={e.pop} end={e.end}>
              <Tex tex={`${TG}${l}}+${bt}=${TK}${r}}`} size={88} />
            </FB>
          </div>
        );
      })}
      <FB x={HX} y={290} start={s(7, 0.04)} end={s(8, 0)}>
        <Tex tex={`${TG}243}+${TP}243}`} size={96} />
      </FB>
      <FB x={HX} y={290} start={s(8, 0.04)}>
        <Tex tex={`${TG}243}+${TP}243}=${TO}486}`} size={96} />
      </FB>
      <FB x={HX} y={500} start={nine}>
        <div style={{ background: OK, color: '#fff', borderRadius: 30, padding: '8px 54px', fontSize: 104, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>B · 486</div>
      </FB>
      {/* L7 row */}
      <FB x={HX} y={300} start={diag[0]} end={s(7, 0)}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 70, fontWeight: 900 }}>
          {diagVals.map((v, k) => (
            <span key={k} style={{ opacity: ease(f, diag[k], 8), color: VIO }}>{v}{k < 5 ? ',' : ''}</span>
          ))}
        </div>
      </FB>
      <Txt x={HX} y={420} start={diag[0]} end={s(7, 0)} size={44} color={MUTED}>the middle dots</Txt>
      <Chime at={s(8, 0.88)} />
    </>
  );
};

// ---------- solution 2: track x - y ----------
const NLX = 1000;
const NLW = 120;
const slotX = (k: number) => NLX + (k + 3) * NLW + NLW / 2;
const NumLine: React.FC<{ y: number; o: number; pulseAt?: number; token?: [number, number][]; ghost?: [number, number][] }> = ({ y, o, pulseAt, token, ghost }) => {
  const f = useCurrentFrame();
  const pl = pulseAt !== undefined ? bump(f, pulseAt, 30) : 0;
  return (
    <g opacity={o}>
      {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
        const bad = Math.abs(k) === 3;
        return (
          <g key={k}>
            <rect x={slotX(k) - 52} y={y - 50} width={104} height={100} rx={20} fill={bad ? 'rgba(239,67,67,0.14)' : `rgba(12,194,129,${0.16 + 0.2 * pl})`} stroke={bad ? RED : GRN} strokeWidth={5 + 3 * pl} strokeDasharray={bad ? '10 8' : undefined} />
            <text x={slotX(k)} y={y + 4} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={bad ? RED : C.ink}>
              {k < 0 ? `−${-k}` : k}
            </text>
          </g>
        );
      })}
      {ghost?.map(([a, k], i) => f >= a && (
        <circle key={i} cx={slotX(k)} cy={y - 88} r={20} fill={VIO} opacity={0.5} />
      ))}
      {token && <circle cx={slotX(kf(f, token))} cy={y - 88} r={26} fill={VIO} />}
    </g>
  );
};

const Sol2Track: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const diagT = [0, 1, 2, 3, 4, 5].map((k) => s(0, 0.45 + 0.09 * k));
  const vals = [2, 6, 18, 54, 162, 486];
  const isDiagDot = (x: number, y: number) => x === y && x >= 1;
  const rowEnd = s(1, 0);
  const nlO = ease(f, s(1, 0.15), 12);
  const hop = s(2, 0.25);
  const tok: [number, number][] = [
    [0, 0],
    [hop, 0],
    [hop + 18, 1],
    [hop + 55, 1],
    [hop + 73, 0],
    [hop + 110, 0],
    [hop + 128, -1],
    [hop + 165, -1],
    [hop + 183, 0],
  ];
  const s5 = s(4, 0.3);
  const tok5: [number, number][] = [[0, 0]];
  return (
    <>
      <Stage>
        <LaneGrid />
        <TagGrid T={T6} n={6} show={(x, y) => (isDiagDot(x, y) ? -99 : undefined)} />
        {[1, 2, 3, 4, 5, 6].map((k, i) => (
          <Ring key={k} p={[k, k]} color={VIO} r={50} o={ease(f, diagT[i], 8) * (1 - ease(f, rowEnd, 10))} w={7} />
        ))}
        <NumLine y={440} o={nlO} pulseAt={s(3, 0.3)} token={f < s(4, 0) ? tok : tok5} ghost={[[s5 + 20, 1], [s5 + 38, -1]]} />
        {/* step 1 arrows */}
        <g opacity={ease(f, s5, 10)}>
          <path d={`M${slotX(0) + 10} ${440 + 60} Q${(slotX(0) + slotX(1)) / 2 + 20} ${440 + 130} ${slotX(1) - 6} ${440 + 56}`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M${slotX(0) - 10} ${440 + 60} Q${(slotX(0) + slotX(-1)) / 2 - 20} ${440 + 130} ${slotX(-1) + 6} ${440 + 56}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      </Stage>
      {/* L1 row 2 x3 6 x3 18 ... 486 */}
      <FB x={HX - 20} y={190} start={diagT[0]} end={rowEnd}>
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 46, fontWeight: 900 }}>
          {vals.map((v, k) => (
            <span key={k} style={{ display: 'flex', alignItems: 'center' }}>
              {k > 0 && <span style={{ opacity: ease(f, diagT[k], 8), color: AMB, fontSize: 36, margin: '0 8px', whiteSpace: 'nowrap' }}>×3</span>}
              <span style={{ opacity: ease(f, diagT[k], 8), color: VIO, background: '#fff', borderRadius: 14, padding: '2px 12px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{v}</span>
            </span>
          ))}
        </div>
      </FB>
      <Txt x={HX} y={290} start={diagT[2]} end={rowEnd} size={44} color={MUTED}>each middle dot is 3 × the one before</Txt>
      <Txt x={HX} y={150} start={s(1, 0.1)} size={56}>the number x − y</Txt>
      <FB x={HX} y={590} start={s(2, 0.1)} end={s(3, 0)}>
        <div style={{ fontSize: 56, fontWeight: 900, display: 'flex', gap: 50 }}>
          <span style={{ color: GRN }}><Glyph ch="R" /> : +1</span>
          <span style={{ color: VIO }}><Glyph ch="U" /> : −1</span>
        </div>
      </FB>
      <Txt x={HX} y={590} start={s(3, 0.1)} end={s(4, 0)} size={52} color={GRN} w={880} wrap>the lane keeps x − y in the green slots</Txt>
      <Txt x={HX} y={640} start={s5 + 30} size={64} color={C.ink}>step 1: 2 choices</Txt>
    </>
  );
};

// ---------- solution 2: pairs ----------
const fmt = (n: number) => (n < 0 ? `−${-n}` : String(n));
const PairCard: React.FC<{ x: number; y: number; start: number; t1: number; t2: number; seq: [number, number, number]; steps: ['R' | 'U', 'R' | 'U']; name: string; bad?: boolean; hi?: number }> = ({ x, y, start, t1, t2, seq, steps, name, bad, hi }) => {
  const f = useCurrentFrame();
  const w = 760;
  const h = 270;
  const h0 = hi !== undefined ? ease(f, hi, 10) : 0;
  const col = bad ? RED : C.ink;
  return (
    <>
      <FB x={x} y={y} start={start}>
        <div style={{ boxSizing: 'border-box', width: w, height: h, background: C.card, borderRadius: 28, padding: '18px 34px', borderLeft: `14px solid ${bad ? RED : GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <div style={{ fontSize: 46, fontWeight: 800, color: MUTED }}>{name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 28, fontSize: 92, fontWeight: 900 }}>
            <span style={{ color: VIO }}>{fmt(seq[0])}</span>
            <span style={{ opacity: ease(f, t1, 8) }}><Glyph ch={steps[0]} size={84} /></span>
            <span style={{ opacity: ease(f, t1 + 4, 8), color: C.ink }}>{fmt(seq[1])}</span>
            <span style={{ opacity: ease(f, t2, 8) }}><Glyph ch={steps[1]} size={84} /></span>
            <span style={{ opacity: ease(f, t2 + 4, 8), color: col, borderRadius: 16, padding: '0 14px', boxShadow: h0 > 0 ? `0 0 0 ${6 * h0}px ${VIO}` : undefined }}>{fmt(seq[2])}</span>
          </div>
        </div>
      </FB>
      {bad ? <Cross x={x + w - 110} y={y + h - 110} start={t2 + 10} /> : <Tick x={x + w - 110} y={y + h - 110} start={t2 + 10} />}
    </>
  );
};

const Sol2Pairs: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const hi = s(6, 0.1);
  return (
    <>
      <FB x={300} y={150} start={s(0, 0.3)} end={s(1, 0)}>
        <div style={{ fontSize: 76, fontWeight: 900, color: VIO }}>start: x − y = +1</div>
      </FB>
      <PairCard x={290} y={130} start={s(1, 0.02)} t1={s(1, 0.3)} t2={s(1, 0.6)} seq={[1, 2, 3]} steps={['R', 'R']} name="right, right" bad />
      <PairCard x={1070} y={130} start={s(2, 0.02)} t1={s(2, 0.25)} t2={s(2, 0.55)} seq={[1, 2, 1]} steps={['R', 'U']} name="right, up" hi={hi} />
      <PairCard x={290} y={420} start={s(3, 0.02)} t1={s(3, 0.25)} t2={s(3, 0.55)} seq={[1, 0, 1]} steps={['U', 'R']} name="up, right" hi={hi + 6} />
      <PairCard x={1070} y={420} start={s(4, 0.02)} t1={s(4, 0.25)} t2={s(4, 0.55)} seq={[1, 0, -1]} steps={['U', 'U']} name="up, up" hi={hi + 12} />
      <FB x={300} y={725} start={s(5, 0.1)}>
        <div style={{ fontSize: 64, fontWeight: 900, color: OK }}>3 of 4 pairs work</div>
      </FB>
      <FB x={1070} y={715} start={s(5, 0.55)}>
        <div style={{ width: 760, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '8px 30px', borderLeft: `14px solid ${VIO}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 24 }}>
          <span style={{ fontSize: 44, fontWeight: 800, color: MUTED }}>mirror</span>
          <Tex tex={`${TP}-1}\\to -2\\to ${TR}-3}`} size={62} />
        </div>
      </FB>
      <FB x={300} y={725} start={s(6, 0.05)}>
        <div style={{ background: C.card, borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 900, color: VIO, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>every ✓ ends on +1 or −1</div>
      </FB>
    </>
  );
};

// ---------- solution 2: total ----------
const COLS = ['2', '3', '3', '3', '3', '3', '1'];
const LBL = ['1', '2–3', '4–5', '6–7', '8–9', '10–11', '12'];
const ProductRow: React.FC<{ x: number; y: number; cols: string[]; lbl: string[]; times: number[]; cw: number; end?: number; glow?: number; size?: number }> = ({ x, y, cols, lbl, times, cw, end, glow, size = 100 }) => {
  const f = useCurrentFrame();
  const g = glow !== undefined ? ease(f, glow, 12) : 0;
  return (
    <FB x={x} y={y} start={times[0] - 6} end={end}>
      <div style={{ position: 'relative', display: 'flex' }}>
        {g > 0 && <div style={{ position: 'absolute', left: -14, right: -14, top: -10, height: size * 1.1 + 6, background: `rgba(12,194,129,${0.14 * g})`, borderRadius: 30, border: `${4 * g}px solid rgba(12,194,129,${0.7 * g})` }} />}
        {cols.map((c, k) => (
          <div key={k} style={{ width: cw, textAlign: 'center', position: 'relative', opacity: ease(f, times[k], 10) }}>
            <div style={{ fontSize: size, fontWeight: 900, lineHeight: 1.1, color: k === 0 ? AMB : k === cols.length - 1 ? GRN : VIO }}>{k > 0 && <span style={{ color: MUTED, fontSize: size * 0.6, marginRight: 14 }}>×</span>}{c}</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: MUTED, marginTop: 14 }}>{lbl[k]}</div>
          </div>
        ))}
      </div>
    </FB>
  );
};

const Sol2Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const times = [s(0, 0.05), ...[0.25, 0.4, 0.55, 0.7, 0.85].map((t) => s(0, t)), s(1, 0.55)];
  const rowEnd = s(4, 0);
  const insetO = ease(f, s(1, 0.08), 12) * (1 - ease(f, rowEnd, 10));
  const U2: Lt = { ox: 330, oy: 740, u: 160 };
  const one = [[1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5]] as const;
  const oneT = one.map((_, k) => s(4, 0.1 + 0.14 * k));
  const gridO = ease(f, rowEnd, 12);
  return (
    <>
      <Stage>
        {/* inset */}
        <g opacity={insetO}>
          {[[5, 6], [6, 6], [6, 5]].map(([x, y]) => {
            const [px, py] = [U2.ox + (x - 5) * 220, 520 + (6 - y) * 200];
            return <circle key={`${x}${y}`} cx={px} cy={py} r={20} fill={x === 6 && y === 6 ? VIO : C.ink} />;
          })}
          <line x1={330 + 36} y1={520} x2={550 - 36} y2={520} stroke={GRN} strokeWidth={11} strokeLinecap="round" opacity={ease(f, s(1, 0.3), 10)} />
          <path d={`M${514 - 22} ${520 - 20} L${514} ${520} L${514 - 22} ${520 + 20}`} stroke={GRN} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s(1, 0.3), 10)} />
          <line x1={550} y1={720 - 36} x2={550} y2={520 + 36} stroke={VIO} strokeWidth={11} strokeLinecap="round" opacity={ease(f, s(1, 0.4), 10)} />
          <path d={`M${550 - 20} ${556 + 22} L${550} ${556} L${550 + 20} ${556 + 22}`} stroke={VIO} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s(1, 0.4), 10)} />
        </g>
        {/* grid with the table */}
        <g opacity={gridO}>
          <LaneGrid />
          <TagGrid T={T6} n={6} show={(x, y) => (x - y === 1 ? -99 : undefined)} />
          {one.map(([x, y], k) => (
            <g key={k}>
              <Ring p={[x, y]} color={VIO} r={50} o={ease(f, oneT[k], 8)} w={7} />
              <Tag p={[x, y]} v={`3${'⁰¹²³⁴⁵'[k]}`} at={s(5, 0.1 + 0.1 * k)} plain size={34} color={VIO} dy={56} dx={0} />
            </g>
          ))}
        </g>
      </Stage>
      <ProductRow x={300} y={190} cols={COLS} lbl={LBL} times={times} cw={218} end={rowEnd} glow={s(2, 0.05)} />
      <FB x={300} y={130} start={times[0]} end={rowEnd}>
        <span style={{ fontSize: 38, fontWeight: 800, color: MUTED }}>steps</span>
      </FB>
      {/* inset labels */}
      <FB x={262} y={440} start={s(1, 0.1)} end={rowEnd}><span style={{ fontSize: 48, fontWeight: 800 }}>(5, 6)</span></FB>
      <FB x={480} y={440} start={s(1, 0.1)} end={rowEnd}><span style={{ fontSize: 48, fontWeight: 800, color: VIO }}>(6, 6)</span></FB>
      <FB x={590} y={690} start={s(1, 0.1)} end={rowEnd}><span style={{ fontSize: 48, fontWeight: 800 }}>(6, 5)</span></FB>
      <FB x={1000} y={480} start={s(3, 0.35)} end={rowEnd}>
        <Tex tex={`=${TK}2}\\times${TP}243}=${TO}486}`} size={104} />
      </FB>
      {/* L5-7 */}
      <FB x={HX} y={160} start={oneT[0]} end={s(6, 0)}>
        <div style={{ fontSize: 46, fontWeight: 800, color: VIO }}>one step right of the middle:</div>
      </FB>
      <FB x={HX} y={240} start={oneT[0]} end={s(6, 0)}>
        <div style={{ display: 'flex', gap: 22, fontSize: 70, fontWeight: 900, color: VIO }}>
          {[1, 3, 9, 27, 81, 243].map((v, k) => (
            <span key={k} style={{ opacity: ease(f, oneT[k], 8) }}>{v}{k < 5 ? ',' : ''}</span>
          ))}
        </div>
      </FB>
      <FB x={HX} y={380} start={s(5, 0.1)} end={s(6, 0)}>
        <Tex tex={`${TP}3^0,\\ 3^1,\\ 3^2,\\ 3^3,\\ 3^4,\\ 3^5}`} size={74} />
      </FB>
      <Txt x={HX} y={500} start={s(5, 0.5)} end={s(6, 0)} size={52} color={VIO}>powers of 3</Txt>
      <Card x={HX} y={200} w={880} start={s(6, 0.1)} color={GRN} size={50}>dot by dot: always works</Card>
      <Card x={HX} y={400} w={880} start={s(6, 0.45)} color={VIO} size={50}>pairs: narrow lane, repeating choices</Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end?: number; letter: string; value: string; note?: string }> = ({ start, end, letter, value, note }) => (
  <FB x={HX} y={140} start={start} end={end}>
    <div style={{ width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 30 }}>
      <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 24px', fontSize: 74, fontWeight: 900 }}>{letter}</span>
      <span style={{ fontSize: 96, fontWeight: 900, color: RED }}>{value}</span>
      {note && <span style={{ fontSize: 46, fontWeight: 800, color: MUTED }}>{note}</span>}
    </div>
  </FB>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const e1 = s(1, 0);
  const a1 = s(3, 0);
  const d1 = s(4, 0);
  const o = (a: number, b?: number) => ease(f, a, 10) * (b !== undefined ? 1 - ease(f, b, 10) : 1);
  const pw = [1, 3, 9, 27, 81, 243, 729];
  const pwT = pw.map((_, k) => s(5, 0.1 + 0.09 * k));
  return (
    <>
      <Stage>
        <LaneGrid w={null} o={o(0, e1)} />
        <LaneGrid w={1} o={o(e1, a1)} />
        <LaneGrid w={3} o={o(a1, d1)} />
        <LaneGrid w={2} o={o(d1)} />
      </Stage>
      {/* E */}
      <TrapCard start={s(0, 0.05)} end={e1} letter="E" value="924" note="no lane" />
      <FB x={HX} y={340} start={s(0, 0.55)} end={e1}>
        <Tex tex={'\\dbinom{12}{6}=924'} size={104} />
      </FB>
      {/* A */}
      <TrapCard start={e1 + 4} end={a1} letter="A" value="64" note="|x − y| ≤ 1" />
      <FB x={HX} y={350} start={s(2, 0.05)} end={a1}>
        <div style={{ display: 'flex', gap: 30, fontSize: 80, fontWeight: 900 }}>
          <span style={{ background: '#fff', borderRadius: 24, padding: '0 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}><Glyph ch="R" size={90} /><Glyph ch="U" size={90} /></span>
          <span style={{ background: '#fff', borderRadius: 24, padding: '0 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}><Glyph ch="U" size={90} /><Glyph ch="R" size={90} /></span>
          <span style={{ color: MUTED, fontSize: 52, alignSelf: 'center' }}>only 2 pairs</span>
        </div>
      </FB>
      <FB x={HX} y={540} start={s(2, 0.45)} end={a1}>
        <Tex tex={'2^6=64'} size={110} />
      </FB>
      {/* D */}
      <TrapCard start={a1 + 4} end={d1} letter="D" value="792" note="|x − y| ≤ 3" />
      {/* C */}
      <TrapCard start={d1 + 4} letter="C" value="540" note="close, but…" />
      <FB x={HX} y={350} start={s(4, 0.45)} end={s(5, 0)}>
        <Tex tex={`486=2\\times 3^5`} size={86} />
      </FB>
      <FB x={HX} y={350} start={s(5, 0.05)}>
        <Tex tex={`540\\div 2=${TR}270}`} size={86} />
      </FB>
      <FB x={HX} y={540} start={pwT[0]}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 56, fontWeight: 900 }}>
          {pw.flatMap((v, k) => {
            const items = [
              <span key={v} style={{ opacity: ease(f, pwT[k], 8), color: VIO }}>{v}</span>,
            ];
            if (k === 5)
              items.push(
                <span key="x" style={{ opacity: ease(f, s(5, 0.65), 8), background: RED, color: '#fff', borderRadius: 999, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 8 }}>270 ✕</span>,
              );
            return items;
          })}
        </div>
      </FB>
    </>
  );
};

// ---------- variant ----------
const LV: Lt = { ox: 260, oy: 800, u: 100 };
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <LaneGrid n={5} L={LV} />
        <Tag p={[0, 0]} v="(0, 0)" plain size={40} dx={-92} dy={0} color={GRN} at={s(0, 0.5)} />
        <Tag p={[5, 5]} v="(5, 5)" plain size={40} dx={30} dy={-60} color={GRN} at={s(0, 0.7)} />
      </Stage>
      <QCard x={HX} y={160} w={880} start={0} variant m={[s(0, 0.4), s(1, 0.05), s(1, 0.6)]} />
      <FB x={HX} y={470} start={s(1, 0.1)}>
        <Tex tex={'|x-y|\\le 2'} size={104} />
      </FB>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <LaneGrid n={5} L={LV} />
      <Tag p={[0, 0]} v="(0, 0)" plain size={40} dx={-92} dy={0} color={GRN} />
      <Tag p={[5, 5]} v="(5, 5)" plain size={40} dx={30} dy={-60} color={GRN} />
    </Stage>
    <QCard x={930} y={160} w={500} size={30} variant start={-30} m={[-1, -1, -1]} />
    <FB x={930} y={420} start={-30}>
      <Tex tex={'|x-y|\\le 2'} size={80} />
    </FB>
    <Countdown scene={scene} seconds={5} x={1670} y={500} tick={TICK} />
  </>
);

// ---------- variant solution ----------
const VCOLS = ['2', '3', '3', '3', '3', '1'];
const VLBL = ['1', '2–3', '4–5', '6–7', '8–9', '10'];
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const rowEnd = s(3, 0);
  const times = [s(0, 0.55), ...[0.15, 0.35, 0.55, 0.75].map((t) => s(1, t)), s(2, 0.05)];
  const gridO = ease(f, rowEnd, 12);
  const fl = bump(f, rowEnd + 8, 40);
  return (
    <>
      <Stage>
        <g opacity={gridO}>
          <LaneGrid n={5} />
          <TagGrid T={T6} n={5} show={() => -99} />
          <Ring p={[5, 5]} color={OK} r={56 + 10 * fl} o={ease(f, rowEnd + 8, 10)} w={8} />
        </g>
      </Stage>
      <Txt x={300} y={120} start={s(0, 0.05)} end={rowEnd} size={44} color={MUTED}>10 steps</Txt>
      <ProductRow x={300} y={190} cols={VCOLS} lbl={VLBL} times={times} cw={246} end={rowEnd} />
      <FB x={400} y={500} start={s(2, 0.4)} end={rowEnd}>
        <Tex tex={`=${TK}2}\\times 3^4=${TO}162}`} size={120} />
      </FB>
      <Txt x={HX} y={300} start={rowEnd + 10} size={56} w={880} wrap>the middle dot (5, 5) says 162 too</Txt>
      <Chime at={s(2, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <LaneGrid />
        <PathS word={WORD} prog={1} />
      </Stage>
      <Card x={HX} y={200} w={880} start={s(0, 0.2)} color={GRN} size={54}>narrow lane → track x − y</Card>
      <Card x={HX} y={420} w={880} start={s(1, 0.15)} color={VIO} size={54}>pairs of steps × same choices → multiply</Card>
      <SignOff start={s(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': SolRule,
  'sol1-fill': SolFill,
  'sol2-track': Sol2Track,
  'sol2-pairs': Sol2Pairs,
  'sol2-total': Sol2Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: no numbers, no answer ----------
const LT: Lt = { ox: 46, oy: 610, u: 82 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Many', 'Fit?']}>
    <svg viewBox="0 0 560 690" style={{ width: '100%', height: '100%' }}>
      <LaneGrid L={LT} />
      <PathS L={LT} word="RRR" prog={1} color={RED} w={20} />
      <PathS L={LT} word={WORD} prog={1} w={16} />
      <XMark at={P(3, 0, LT)} start={0} size={32} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void makeT;
