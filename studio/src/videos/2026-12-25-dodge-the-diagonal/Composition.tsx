import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import { Card, Chime, Chip, FB, GRN, GREY, MUTED, RED, SLUG, TICK, Tick, Txt, VIO, bump, cue, cues, type Pt } from './kit';
import { AMB, Grid, LArr, LS, PLbl, Poly, PopRing, Ring, Tag, XMark, px, walk, type Lt } from './lat';
import { Choices, Glyph, HX, QCard, TrapCard } from './parts';

export { SLUG };

const GOOD = 'RRURRUURURUU';
const BAD = 'RRURUURRRUUU';
const MIDW = 'RUUURRRURU';
const TWINW = 'URRURRRURU';
const ZIG = 'RURURURUUURR';

const LB: Lt = LS;
const LV: Lt = { X0: 130, Y0: 700, u: 110 };

const tbl = (x: number, y: number): number => (y >= x ? (x === 0 && y === 0 ? 1 : 0) : (x > 0 ? tbl(x - 1, y) : 0) + (y > 0 ? tbl(x, y - 1) : 0));
const swp = (p: Pt, k: number): Pt => [p[0] + (p[1] - p[0]) * k, p[1] + (p[0] - p[1]) * k];
const mir = (pts: Pt[]): Pt[] => pts.map((p) => [p[1], p[0]]);

// ---------- figure pieces ----------
type BaseP = { L?: Lt; nx?: number; ny?: number; ta?: number; tb?: number; lbl?: number; hollow?: number; fin?: Pt; red?: number; labels?: boolean; dot?: number };
const Base: React.FC<BaseP> = ({ L = LB, nx = 6, ny = 6, ta = 1, tb = 1, lbl = 1, hollow = 5, fin = [6, 6], red = 0, labels = true, dot = 7 }) => {
  const o = px(L, 0, 0);
  const e = px(L, fin[0], fin[1]);
  return (
    <g>
      <Grid L={L} nx={nx} ny={ny} ta={ta} tb={tb} lbl={lbl} nums={false} dot={dot} />
      {Array.from({ length: hollow }, (_, i) => {
        const c = px(L, i + 1, i + 1);
        return <circle key={i} cx={c[0]} cy={c[1]} r={dot + 6} fill="#fff" stroke="#334155" strokeWidth={4} />;
      })}
      {red > 0 && Array.from({ length: hollow }, (_, i) => <Ring key={i} L={L} p={[i + 1, i + 1]} color={RED} r={dot + 15} w={7} o={red} />)}
      <circle cx={o[0]} cy={o[1]} r={dot + 7} fill="#1e293b" />
      <circle cx={e[0]} cy={e[1]} r={dot + 7} fill="#1e293b" />
      {labels && <PLbl L={L} p={[0, 0]} text="(0, 0)" dx={-44} dy={0} anchor="end" size={48} />}
      {labels && L === LB && <PLbl L={L} p={fin} text="(6, 6)" dx={-20} dy={-50} anchor="end" size={48} />}
    </g>
  );
};

const Walker: React.FC<{ L?: Lt; at: Pt; o?: number }> = ({ L = LB, at: p, o = 1 }) => {
  const c = px(L, p[0], p[1]);
  return <circle cx={c[0]} cy={c[1]} r={17} fill="#fff" stroke={C.ink} strokeWidth={6} opacity={o} />;
};

/** Counting-table tags on the dots with x > y (blank until their time). */
const Tbl: React.FC<{ L?: Lt; nx?: number; ny?: number; times: Record<string, number>; k?: number; blank?: number; size?: number; vio?: boolean }> = ({ L = LB, nx = 6, ny = 5, times, k = 0, blank = 1, size = 48, vio = false }) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (let y = 0; y <= ny; y++)
    for (let x = y + 1; x <= nx; x++) {
      const key = `${x},${y}`;
      const t = times[key];
      const p = swp([x, y], k);
      if (blank > 0 && (t === undefined || f < t)) out.push(<Tag key={`b${key}`} L={L} p={p} v="  " at={-30} o={blank} size={size} />);
      if (t !== undefined) out.push(<Tag key={key} L={L} p={p} v={tbl(x, y)} at={t} color={vio ? VIO : y === 0 ? GRN : C.ink} size={size} />);
    }
  return <>{out}</>;
};
const Zeros: React.FC<{ at: number }> = ({ at: a }) => {
  const out: React.ReactNode[] = [];
  let i = 0;
  for (let y = 1; y <= 5; y++) for (let x = 0; x <= y; x++) out.push(<Tag key={`${x},${y}`} p={[x, y]} v={0} at={a + i++ * 2} color={GREY} plain size={48} />);
  return <>{out}</>;
};

/** Sums listed in the right panel, each at its frame. */
const Sums: React.FC<{ x?: number; y: number; dy?: number; size?: number; items: { tex: string; at: number; end?: number }[]; end?: number }> = ({ x = HX, y, dy = 76, size = 60, items, end }) => (
  <>
    {items.map((it, i) => (
      <FB key={i} x={x} y={y + i * dy} start={it.at} end={it.end ?? end}>
        <Tex tex={it.tex} size={size} />
      </FB>
    ))}
  </>
);

/** Row of factors that appear one by one. */
const Fac: React.FC<{ x: number; y: number; w?: number; items: string[]; times: number[]; size?: number; color?: string }> = ({ x, y, w, items, times, size = 64, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, width: w, justifyContent: w ? 'center' : undefined, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>
      {items.map((it, i) => (
        <span key={i} style={{ opacity: ease(f, times[i], 8), transform: `scale(${0.8 + 0.2 * ease(f, times[i], 8)})` }}>
          {i > 0 ? '· ' : ''}
          {it}
        </span>
      ))}
    </div>
  );
};

const Boxes: React.FC<{ x: number; y: number; n: number; start: number }> = ({ x, y, n, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8 }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ width: 80, height: 80, borderRadius: 16, border: `5px solid ${C.line}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: '#aab2c0', opacity: ease(f, start + i * 3, 8) }}>
          {i + 1}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const LA: Lt = { X0: 1150, Y0: 600, u: 75 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Base />
        <Poly L={LB} pts={walk(GOOD)} w={14} />
        <Grid L={LA} nx={6} ny={6} nums={false} lbl={0} dot={5} />
        <Poly L={LA} pts={walk(BAD)} prog={ease(f, s(0, 0.5), 50)} w={10} />
        <PopRing L={LA} p={[3, 3]} a={s(0, 0.82)} color={RED} r={24} w={8} />
      </Stage>
      <Chip x={430} y={92} start={4} color={GRN} size={44}>
        dodges
      </Chip>
      <Chip x={1150} y={40} start={s(0, 0.5)} color={RED} size={44}>
        bumps
      </Chip>
      <Chip x={1000} y={670} start={s(1, 0.05)} color={GRN} size={64}>
        Dodge
      </Chip>
      <Txt x={1300} y={652} start={s(1, 0.2)} size={96} color={VIO}>
        ?
      </Txt>
      <Chip x={1400} y={670} start={s(1, 0.3)} color={RED} size={64}>
        Bump
      </Chip>
      <Chip x={1120} y={815} start={s(1, 0.6)} color={VIO} solid size={52}>
        Guess now!
      </Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = [s(0, 0.35), s(1, 0.1), s(2, 0.45)];
  const cs = cues(scene, 3, ['forty-two', 'eighty-four', 'one hundred thirty-two', 'two hundred sixty-four', 'nine hundred twenty-four'], 0);
  const p = 1 + 0.06 * bump(f, s(2, 0.1), 30);
  return (
    <>
      <Stage>
        <Base />
        <Ring p={[0, 0]} color={GRN} r={24 + 8 * bump(f, m[0], 24)} o={ease(f, m[0], 8)} />
        <Ring p={[6, 6]} color={GRN} r={30 + 8 * bump(f, m[0] + 20, 24)} o={ease(f, m[0] + 20, 8)} />
        <LArr a={[0, 0]} b={[1, 0]} color={GRN} start={s(1, 0.25)} w={11} gap={18} />
        <LArr a={[0, 0]} b={[0, 1]} color={VIO} start={s(1, 0.55)} w={11} gap={18} />
        <g opacity={ease(f, s(2, 0.1), 10) * fadeTo(f, s(3, 0), 0, 10)}>
          <line x1={px(LB, 0, 0)[0]} y1={px(LB, 0, 0)[1]} x2={px(LB, 6, 6)[0]} y2={px(LB, 6, 6)[1]} stroke={AMB} strokeWidth={9 * p} strokeLinecap="round" opacity={0.7} />
          <Ring p={[0, 0]} color={AMB} r={26} w={9} />
          <Ring p={[6, 6]} color={AMB} r={32} w={9} />
        </g>
      </Stage>
      <QCard x={HX} y={100} w={900} m={m} />
      <Chip x={HX} y={640} start={s(1, 0.25)} end={s(2, 0)} color={GRN} size={44}>
        <Glyph ch="R" size={52} /> 1 unit right
      </Chip>
      <Chip x={HX + 440} y={640} start={s(1, 0.55)} end={s(2, 0)} color={VIO} size={44}>
        <Glyph ch="U" size={52} /> 1 unit up
      </Chip>
      <Choices x={HX} y={430} start={s(3, 0)} wrapW={900} marks={cs} markEnd={s(4, 0)} />
      <Txt x={HX} y={720} start={s(4, 0.1)} size={52} color={GRN}>
        Hi, I'm Vantee!
      </Txt>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const gd = fadeTo(f, s(1, 0.02), 0, 10);
  return (
    <>
      <Stage>
        <Base red={ease(f, s(2, 0.2), 10)} />
        <Poly pts={walk(GOOD)} prog={ease(f, s(0, 0.12), 80)} w={14} o={gd} />
        <Ring p={[0, 0]} color={GRN} r={24} w={9} o={ease(f, s(0, 0.7), 8) * gd} />
        <Ring p={[6, 6]} color={GRN} r={30} w={9} o={ease(f, s(0, 0.85), 8) * gd} />
        <Poly pts={walk(BAD)} prog={ease(f, s(1, 0.08), 70)} w={14} o={fadeTo(f, s(2, 0), 0.25, 10)} />
        <PopRing p={[3, 3]} a={s(1, 0.55)} color={RED} r={30} w={9} />
        <PLbl p={[3, 3]} text="touch at (3, 3)" dx={-26} dy={-40} anchor="end" color={RED} size={40} o={ease(f, s(1, 0.55), 8) * fadeTo(f, s(2, 0), 0, 8)} />
        <XMark x={px(LB, 3, 3)[0] + 44} y={px(LB, 3, 3)[1] + 44} at={s(1, 0.7)} r={26} />
      </Stage>
      <Chip x={HX} y={150} start={s(0, 0.5)} color={GRN} size={48}>
        counts
      </Chip>
      <Tick x={HX + 230} y={142} start={s(0, 0.85)} />
      <Chip x={HX} y={290} start={s(1, 0.5)} color={RED} size={48}>
        doesn't count
      </Chip>
      <Card x={HX} y={480} w={880} start={s(2, 0.45)} color={RED} size={48}>
        no touches in between
      </Card>
    </>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Base ta={0} tb={0} />
    </Stage>
    <Card x={HX} y={100} w={880} start={4} color={VIO} size={36}>
      A path goes from (0, 0) to (6, 6). Each step moves 1 unit right or 1 unit up. How many paths touch y = x only at their two endpoints?
    </Card>
    <Choices x={HX} y={360} start={4} wrapW={900} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.72) translateY(10px)', transformOrigin: '1430px 650px' }}>
      <Countdown scene={scene} seconds={5} x={1430} y={650} tick={TICK} />
    </div>
  </>
);

// ---------- sol1-side ----------
const SolSide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const g = walk(GOOD);
  const k = ease(f, s(3, 0.08), 45);
  const land = cue(scene, 1, 'land on the line', 0);
  const hide2 = fadeTo(f, s(2, 0.35), 0, 10);
  const flipPts = g.map((p) => swp(p, k));
  return (
    <>
      <Stage>
        <Base ta={ease(f, s(3, 0.45), 20)} tb={ease(f, s(0, 0.4), 20)} />
        <Poly pts={walk('R')} prog={ease(f, s(0, 0.3), 14)} w={14} o={f < s(2, 0.35) ? 1 : 0} />
        <g opacity={ease(f, s(1, 0.05), 8) * hide2}>
          <Walker at={[3, 2]} />
          <LArr a={[3, 2]} b={[4, 2]} color={GRN} start={s(1, 0.2)} w={11} gap={24} />
          <LArr a={[3, 2]} b={[3, 3]} color={AMB} start={s(1, 0.35)} w={11} gap={24} />
          <PopRing p={[3, 3]} a={s(1, 0.4)} color={AMB} r={30} w={9} />
          <PLbl p={[3, 3]} text="on the line" dx={-28} dy={-30} anchor="end" color={AMB} size={40} o={ease(f, s(1, 0.4), 8)} />
          <LArr a={[3, 3]} b={[3, 4]} color={VIO} start={land} w={11} gap={24} />
          <PLbl p={[3, 4]} text="above" dx={-28} dy={-6} anchor="end" color={VIO} size={40} o={ease(f, land, 8)} />
          <XMark x={px(LB, 3, 3.5)[0]} y={px(LB, 3, 3.5)[1]} at={s(2, 0.05)} r={26} />
        </g>
        <Poly pts={g} prog={ease(f, s(2, 0.4), 70)} w={14} o={f >= s(3, 0.08) ? 0.35 : 1} />
        {f >= s(3, 0.08) && <Poly pts={flipPts} w={14} color={k < 0.5 ? GRN : VIO} />}
      </Stage>
      <Chip x={HX} y={130} start={s(0, 0.5)} color={GRN} size={48}>
        below the line
      </Chip>
      <Txt x={HX} y={250} start={s(1, 0.25)} end={s(2, 0)} size={46} color={MUTED}>
        1 step = 1 unit
      </Txt>
      <Chip x={HX} y={250} start={s(2, 0.05)} end={s(3, 0)} color={RED} size={46}>
        not allowed
      </Chip>
      <Chip x={HX} y={370} start={cue(scene, 2, 'stuck below', 0)} color={GRN} size={48}>
        stuck below
      </Chip>
      <Chip x={HX} y={490} start={cue(scene, 3, 'stays above', 0)} color={VIO} size={48}>
        stays above
      </Chip>
      <Chip x={HX} y={650} start={cue(scene, 4, 'count the paths', 0)} color={GRN} solid size={64}>
        below × 2
      </Chip>
    </>
  );
};

// ---------- sol1-rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const rule = s(1, 0.1);
  const ones = cue(scene, 3, 'bottom row', 0);
  const times: Record<string, number> = { '1,0': s(3, 0.1) };
  for (let x = 2; x <= 6; x++) times[`${x},0`] = ones + (x - 2) * 6;
  return (
    <>
      <Stage>
        <Base />
        <Tbl times={times} blank={ease(f, s(0, 0.4), 12)} />
        <g opacity={ease(f, rule, 10) * fadeTo(f, s(2, 0), 0, 10)}>
          <LArr a={[3, 2]} b={[4, 2]} color={C.blue} start={rule + 4} gap={24} w={13} />
          <LArr a={[4, 1]} b={[4, 2]} color={C.blue} start={rule + 18} gap={24} w={13} />
          <PLbl p={[3, 2]} text="left" dx={-4} dy={-48} color={C.blue} size={40} anchor="middle" o={ease(f, rule + 4, 8)} />
          <PLbl p={[4, 1]} text="below" dx={56} dy={46} color={C.blue} size={40} anchor="start" o={ease(f, rule + 18, 8)} />
        </g>
        <Zeros at={cue(scene, 2, 'off limits', 0)} />
      </Stage>
      <Card x={HX} y={130} w={880} start={s(0, 0.3)} color={VIO} size={46}>
        number = good paths to that dot
      </Card>
      <Card x={HX} y={290} w={880} start={s(1, 0.1)} color={C.blue} size={50}>
        number = left + below
      </Card>
      <Chip x={HX} y={470} start={cue(scene, 2, 'off limits', 0)} color={MUTED} size={46}>
        line and above: 0
      </Chip>
      <Chip x={HX} y={600} start={s(3, 0.1)} color={GRN} size={46}>
        first step: 1 way
      </Chip>
    </>
  );
};

// ---------- sol1-fill ----------
const ROWS: Record<number, number[]> = { 1: [2, 3, 4, 5, 6], 2: [3, 4, 5, 6], 3: [4, 5, 6], 4: [5, 6], 5: [6] };
const SolFill: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const times: Record<string, number> = {};
  for (let x = 1; x <= 6; x++) times[`${x},0`] = -30;
  const c0 = cues(scene, 0, ['first dot', 'is two', 'then three', 'four', 'five'], 0);
  const c1 = cues(scene, 1, ['copy the two', 'is five', 'is nine', 'is fourteen'], 0);
  const c2 = cues(scene, 2, ['copy the five', 'is fourteen', 'is twenty-eight'], 0);
  const c3 = cues(scene, 3, ['copy the fourteen', 'is forty-two'], 0);
  const c4 = cue(scene, 4, 'copies', 0);
  c0.forEach((t, i) => (times[`${i + 2},1`] = t));
  c1.forEach((t, i) => (times[`${i + 3},2`] = t));
  c2.forEach((t, i) => (times[`${i + 4},3`] = t));
  c3.forEach((t, i) => (times[`${i + 5},4`] = t));
  times['6,5'] = c4;
  const e = [s(1, 0), s(2, 0), s(3, 0), s(4, 0), 999999];
  const cp = (a: Pt, b: Pt, t: number, end: number) => <LArr key={`${b}`} a={a} b={b} color={AMB} start={t - 8} end={end} gap={26} w={12} />;
  return (
    <>
      <Stage>
        <Base />
        <Zeros at={-60} />
        <Tbl times={times} />
        {cp([2, 0], [2, 1], c0[0], e[0])}
        {cp([3, 1], [3, 2], c1[0], e[1])}
        {cp([4, 2], [4, 3], c2[0], e[2])}
        {cp([5, 3], [5, 4], c3[0], e[3])}
        {cp([6, 4], [6, 5], c4, e[4])}
      </Stage>
      <Sums y={130} end={e[0]} items={[{ tex: '0+1=1', at: c0[0] }, { tex: '1+1=2', at: c0[1] }, { tex: '2+1=3', at: c0[2] }, { tex: '3+1=4', at: c0[3] }, { tex: '4+1=5', at: c0[4] }]} />
      <Sums y={130} end={e[1]} items={[{ tex: '0+2=2', at: c1[0] }, { tex: '2+3=5', at: c1[1] }, { tex: '5+4=9', at: c1[2] }, { tex: '9+5=14', at: c1[3] }]} />
      <Sums y={130} end={e[2]} items={[{ tex: '0+5=5', at: c2[0] }, { tex: '5+9=14', at: c2[1] }, { tex: '14+14=28', at: c2[2] }]} />
      <Sums y={130} end={e[3]} items={[{ tex: '0+14=14', at: c3[0] }]} />
      <Sums y={206} end={e[3]} items={[{ tex: '14+28=?', at: cue(scene, 3, 'then fourteen', 0), end: c3[1] }]} />
      <Sums y={206} end={e[3]} items={[{ tex: '14+28=42', at: c3[1] }]} />
      <Sums y={130} end={e[4]} items={[{ tex: '0+42=42', at: c4 }]} />
    </>
  );
};

// ---------- sol1-answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const times: Record<string, number> = {};
  for (let y = 0; y <= 5; y++) for (let x = y + 1; x <= 6; x++) times[`${x},${y}`] = -30;
  const k = ease(f, s(1, 0.1), 45);
  const rev = scene.lines[1].from + 186; // measured: '84' is voiced after the short pause
  return (
    <>
      <Stage>
        <Base ta={ease(f, s(1, 0.3), 20)} />
        <Zeros at={-60} />
        <Tbl times={times} blank={0} />
        <LArr a={[6, 5]} b={[6, 6]} color={AMB} start={s(0, 0.1)} w={13} gap={26} />
        {k > 0 && <Tbl times={times} blank={0} k={k} vio={k > 0.5} />}
      </Stage>
      <Chip x={HX} y={130} start={cue(scene, 0, 'forty-two', 0)} color={GRN} size={52}>
        below: 42
      </Chip>
      <Chip x={HX} y={260} start={cue(scene, 1, 'more above', 0)} color={VIO} size={52}>
        above: 42
      </Chip>
      <FB x={HX} y={400} start={cue(scene, 1, 'forty-two times', 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Tex tex="42\times 2=" size={84} />
          <div style={{ visibility: f >= rev ? 'visible' : 'hidden', background: C.green, color: '#fff', borderRadius: 24, padding: '0 28px', fontSize: 88, fontWeight: 900, transform: `scale(${pop(f, rev)})` }}>84</div>
          {f < rev && <span style={{ fontSize: 84, fontWeight: 900, color: VIO }}>?</span>}
        </div>
      </FB>
      <FB x={HX} y={560} start={cue(scene, 1, 'choice b', 0)}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 60, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>B · 84</div>
      </FB>
      <Confetti x={1420} y={450} start={rev} seed={7} />
      <Chime at={scene.lines[1].from + 238} />
    </>
  );
};

// ---------- sol2-middle ----------
const SolMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const mid = walk(MIDW, [1, 0]);
  const nf = cues(scene, 3, ['ten choices', 'nine', 'eight', 'seven', 'six'], 0);
  const df = cues(scene, 4, ['five times', 'four', 'three', 'two', 'one'], 0);
  const r = cue(scene, 5, 'two hundred fifty-two', 0);
  const lock = ease(f, s(1, 0.3), 12);
  return (
    <>
      <Stage>
        <Base />
        <Poly pts={walk('R')} prog={lock} w={22} o={f < s(1, 0) ? 0 : 1} />
        <Poly pts={walk('U', [6, 5])} prog={lock} w={22} o={f < s(1, 0) ? 0 : 1} />
        <Poly pts={mid} prog={ease(f, s(5, 0.5), 60)} w={13} />
        <PLbl p={[1, 0]} text="(1, 0)" dx={0} dy={-50} anchor="middle" size={48} o={ease(f, s(2, 0.15), 8)} />
        <PLbl p={[6, 5]} text="(6, 5)" dx={-26} dy={40} anchor="end" size={48} o={ease(f, s(2, 0.3), 8)} />
        <Ring p={[2, 2]} color={RED} r={30} w={9} o={ease(f, s(5, 0.8), 8)} />
        <Ring p={[3, 3]} color={RED} r={30} w={9} o={ease(f, s(5, 0.88), 8)} />
      </Stage>
      <Card x={HX} y={110} w={880} start={s(0, 0.2)} color={GRN} size={46}>
        below paths first
      </Card>
      <Boxes x={HX} y={230} n={10} start={s(2, 0.3)} />
      <Chip x={HX} y={340} start={s(2, 0.65)} color={MUTED} size={42}>
        5 × <Glyph ch="R" size={46} />, 5 × <Glyph ch="U" size={46} />
      </Chip>
      <Fac x={HX + 20} y={440} w={450} items={['10', '9', '8', '7', '6']} times={nf} />
      <FB x={HX + 20} y={528} start={s(4, 0.1)}>
        <div style={{ width: 450, height: 7, background: C.ink, borderRadius: 4 }} />
      </FB>
      <Fac x={HX + 20} y={545} w={450} items={['5', '4', '3', '2', '1']} times={df} />
      <FB x={HX + 500} y={490} start={s(4, 0.1)}>
        <span style={{ fontSize: 76, fontWeight: 900, color: VIO }}>= </span>
        <span style={{ fontSize: 76, fontWeight: 900, color: VIO }}>{f >= r ? '' : '?'}</span>
        {f >= r && <span style={{ background: C.green, color: '#fff', borderRadius: 24, padding: '0 24px', fontSize: 76, fontWeight: 900, display: 'inline-block', transform: `scale(${pop(f, r)})` }}>252</span>}
      </FB>
      <Txt x={HX} y={690} start={s(5, 0.7)} size={46} color={RED}>
        some of them touch the line
      </Txt>
      <Txt x={HX + 500} y={620} start={s(4, 0.45)} size={36} color={MUTED}>
        same 5 picks, other order
      </Txt>
    </>
  );
};

// ---------- sol2-flip ----------
const SolFlip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const mid = walk(MIDW, [1, 0]);
  const twin = walk(TWINW, [0, 1]);
  const k = ease(f, s(1, 0.2), 40) - ease(f, cue(scene, 3, 'flip the part', 0), 40);
  const piece = mid.slice(0, 4).map((p) => swp(p, k));
  return (
    <>
      <Stage>
        <Base />
        <Poly pts={piece} prog={ease(f, s(0, 0.25), 30)} w={14} color={k > 0.5 ? VIO : GRN} />
        <Poly pts={mid.slice(3)} prog={ease(f, s(0, 0.5), 40)} w={14} color={GREY} />
        <Poly pts={twin.slice(3)} prog={ease(f, s(2, 0.3), 60)} w={14} o={f >= s(2, 0.3) ? 1 : 0} />
        <PopRing p={[2, 2]} a={s(0, 0.7)} color={AMB} r={30} w={9} />
        <PLbl p={[2, 2]} text="first touch" dx={-30} dy={-36} anchor="end" color={AMB} size={40} o={ease(f, s(0, 0.7), 8)} />
        <circle cx={px(LB, 3, 3)[0]} cy={px(LB, 3, 3)[1]} r={9} fill={AMB} opacity={ease(f, s(0, 0.8), 8)} />
        <PLbl p={[0, 1]} text="(0, 1)" dx={-30} dy={-6} anchor="end" size={48} o={ease(f, s(1, 0.7), 8)} />
        <PLbl p={[0, 1]} text="above" dx={-30} dy={-52} anchor="end" color={VIO} size={38} o={ease(f, s(2, 0.3), 8) * fadeTo(f, s(3, 0), 0, 8)} />
        <PLbl p={[6, 5]} text="(6, 5)" dx={-26} dy={40} anchor="end" size={48} o={ease(f, s(2, 0.45), 8)} />
        <PLbl p={[6, 5]} text="below" dx={-26} dy={90} anchor="end" color={GRN} size={38} o={ease(f, s(2, 0.55), 8)} />
        <PopRing p={[2, 2]} a={s(3, 0.1)} color={AMB} r={38} w={9} />
      </Stage>
      <Chip x={HX} y={130} start={s(0, 0.1)} color={GRN} size={46}>
        a bad middle
      </Chip>
      <Card x={HX} y={250} w={880} start={s(1, 0.2)} color={VIO} size={44}>
        flip the part before the touch
      </Card>
      <Card x={HX} y={400} w={880} start={cue(scene, 3, 'flip the part', 0)} color={GRN} size={44}>
        flip it back: a bad middle
      </Card>
      <Card x={HX} y={540} w={410} start={s(4, 0.1)} color={GRN} size={36}>
        {"bad middles from (1,\u00a00)"}
      </Card>
      <Txt x={HX + 418} y={590} start={s(4, 0.3)} size={50} color={MUTED}>
        ↔
      </Txt>
      <Card x={HX + 470} y={540} w={410} start={s(4, 0.45)} color={VIO} size={36}>
        {'all paths from (0,\u00a01)'}
      </Card>
      <Txt x={HX} y={720} start={s(4, 0.7)} size={44} color={C.ink}>
        both end at (6, 5)
      </Txt>
    </>
  );
};

// ---------- sol2-count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const twin = walk(TWINW, [0, 1]);
  const r210 = cue(scene, 1, 'two hundred ten', 0);
  const r42 = cue(scene, 2, 'forty-two below', 0);
  const r84 = cue(scene, 2, 'eighty-four', 0);
  const green = (t: number, v: string) => (
    <div style={{ background: C.green, color: '#fff', borderRadius: 22, padding: '0 22px', fontSize: 72, fontWeight: 900, transform: `scale(${pop(f, t)})`, visibility: f >= t ? 'visible' : 'hidden' }}>{v}</div>
  );
  return (
    <>
      <Stage>
        <Base />
        <Poly pts={twin} prog={ease(f, s(0, 0.2), 60)} w={13} o={0.9} />
        <PLbl p={[0, 1]} text="(0, 1)" dx={-30} dy={-6} anchor="end" size={48} />
        <PLbl p={[6, 5]} text="(6, 5)" dx={-26} dy={40} anchor="end" size={48} />
      </Stage>
      <Chip x={HX} y={110} start={s(0, 0.5)} color={MUTED} size={46}>
        6 × <Glyph ch="R" size={50} />, 4 × <Glyph ch="U" size={50} />
      </Chip>
      <FB x={HX} y={220} start={s(1, 0.05)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Tex tex="\dfrac{10\cdot9\cdot8\cdot7}{4\cdot3\cdot2\cdot1}=" size={64} />
          {f < r210 && <span style={{ fontSize: 70, fontWeight: 900, color: VIO }}>?</span>}
          {green(r210, '210')}
        </div>
      </FB>
      <FB x={HX} y={410} start={s(2, 0.1)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Tex tex="252-210=" size={72} />
          {f < r42 && <span style={{ fontSize: 72, fontWeight: 900, color: VIO }}>?</span>}
          {green(r42, '42')}
        </div>
      </FB>
      <FB x={HX} y={510} start={cue(scene, 2, 'double it', 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Tex tex="42\times 2=" size={72} />
          {f < r84 && <span style={{ fontSize: 72, fontWeight: 900, color: VIO }}>?</span>}
          {green(r84, '84')}
        </div>
      </FB>
      <Card x={HX} y={660} w={430} start={s(3, 0.3)} color={GRN} size={36}>
        small grid: the table
      </Card>
      <Card x={HX + 450} y={660} w={430} start={s(3, 0.7)} color={VIO} size={36}>
        big grid: the mirror
      </Card>
      <Chime at={s(2, 0.92)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const st = [s(0, 0.05), s(1, 0), s(2, 0), s(3, 0), s(4, 0), s(5, 0)];
  const cur = st.filter((t) => f >= t).length - 1;
  const g = walk(GOOD);
  const b = walk(BAD);
  const z = walk(ZIG);
  const r924 = cue(scene, 4, 'eight hundred forty', 0);
  const bar = ease(f, st[5] + 6, 40);
  return (
    <>
      <Stage>
        <Base red={0} />
        {cur === 0 && <Poly pts={g} prog={ease(f, st[0] + 4, 40)} w={13} />}
        {cur === 0 && <Poly pts={mir(g)} prog={1} w={13} color={GREY} o={0.45 * ease(f, st[0] + 30, 10)} />}
        {cur === 0 && <PLbl p={[1.5, 4.5]} text="missing" color={MUTED} size={40} o={ease(f, st[0] + 30, 10)} anchor="middle" />}
        {cur === 1 && <Poly pts={b} prog={ease(f, st[1] + 4, 40)} w={13} />}
        {cur === 1 && <PopRing p={[3, 3]} a={st[1] + 40} color={RED} r={30} w={9} />}
        {cur === 2 && <Poly pts={b} prog={1} w={13} />}
        {cur === 2 && <Poly pts={mir(b)} prog={ease(f, st[2] + 4, 40)} w={13} />}
        {cur === 2 && <PopRing p={[3, 3]} a={st[2] + 10} color={RED} r={30} w={9} />}
        {cur === 3 && <Poly pts={g} prog={ease(f, st[3] + 4, 30)} w={11} />}
        {cur === 3 && <Poly pts={b} prog={ease(f, st[3] + 14, 30)} w={11} />}
        {cur === 3 && <Poly pts={z} prog={ease(f, st[3] + 24, 30)} w={11} />}
      </Stage>
      <TrapCard y={110} start={st[0]} end={st[4]} letter="A" title="42" sub="below only: the mirror is missing" />
      <TrapCard y={290} start={st[1]} end={st[4]} letter="C" title="132" sub="below, but touching allowed" />
      <TrapCard y={470} start={st[2]} end={st[4]} letter="D" title="132 × 2 = 264" sub="touches are still in" />
      <TrapCard y={650} start={st[3]} end={st[4]} letter="E" title="924" sub="every path, no rule" />
      <FB x={HX} y={150} start={st[4] + 6}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Tex tex="924-84=" size={80} />
          <div style={{ visibility: f >= r924 ? 'visible' : 'hidden', background: RED, color: '#fff', borderRadius: 24, padding: '0 28px', fontSize: 80, fontWeight: 900, transform: `scale(${pop(f, r924)})` }}>840</div>
        </div>
      </FB>
      <Chip x={HX} y={300} start={st[4] + 40} color={RED} size={52}>
        Bump: 840
      </Chip>
      <Chip x={HX} y={400} start={st[4] + 55} color={GRN} size={52}>
        Dodge: 84
      </Chip>
      <FB x={HX} y={560} start={st[5] + 4}>
        <div style={{ width: 880 * bar, height: 70, background: RED, borderRadius: 16 }} />
      </FB>
      <FB x={HX} y={650} start={st[5] + 4}>
        <div style={{ width: 88 * bar, height: 70, background: GRN, borderRadius: 16 }} />
      </FB>
    </>
  );
};

// ---------- variant ----------
const VBase: React.FC<{ ta?: number; tb?: number; red?: number }> = ({ ta = 0, tb = 0, red = 0 }) => <Base L={LV} nx={7} ny={3} hollow={3} fin={[7, 3]} ta={ta} tb={tb} lbl={1} red={red} labels={false} />;
const VLabels: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <>
    <PLbl L={LV} p={[0, 0]} text="(0, 0)" dx={0} dy={62} anchor="middle" size={48} o={o} />
    <PLbl L={LV} p={[7, 3]} text="(7, 3)" dx={0} dy={-62} anchor="middle" size={48} o={o} />
  </>
);
const VCard = 'A path goes from (0, 0) to (7, 3). Each step moves 1 unit right or 1 unit up. How many paths touch the line y = x only at the starting point?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <VBase red={ease(f, s(1, 0.5), 10)} />
        <Ring L={LV} p={[0, 0]} color={GRN} r={32} w={9} o={ease(f, s(1, 0.35), 8)} />
        <Ring L={LV} p={[7, 3]} color={AMB} r={30 + 8 * bump(f, s(2, 0.1), 26)} w={9} o={ease(f, s(2, 0.1), 8)} />
        <VLabels />
      </Stage>
      <Card x={HX} y={110} w={880} start={4} color={VIO} size={38}>
        {VCard}
      </Card>
      <Chip x={HX} y={440} start={s(1, 0.4)} color={GRN} size={44}>
        start touch: allowed
      </Chip>
      <Chip x={HX} y={540} start={s(1, 0.6)} color={RED} size={44}>
        no other touches
      </Chip>
      <Chip x={HX} y={680} start={s(2, 0.15)} color={AMB} size={44}>
        look at the finish
      </Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <VBase />
      <VLabels />
    </Stage>
    <Card x={HX} y={110} w={880} start={4} color={VIO} size={38}>
      {VCard}
    </Card>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1430px 600px' }}>
      <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
    </div>
  </>
);

// ---------- variant-sol ----------
const SolVariant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const t3 = s(2, 0.05);
  const times: Record<string, number> = {};
  for (let x = 1; x <= 6; x++) times[`${x},0`] = t3 + x * 3;
  for (let y = 1; y <= 3; y++) for (let x = y + 1; x <= 6; x++) if (!(x === 6 && y === 3) || true) times[`${x},${y}`] = t3 + 20 + y * 10 + x * 2;
  const c = cues(scene, 2, ['another one', 'is six'], 0);
  const d = cues(scene, 3, ['is twenty', 'forty-eight'], 0);
  times['7,0'] = c[0];
  times['7,1'] = c[1];
  times['7,2'] = d[0];
  d[1] = scene.lines[3].from + 209; // measured: '48' is voiced after the short pause
  times['7,3'] = d[1];
  const half = fadeTo(f, s(1, 0), 0, 10);
  const strike = cue(scene, 1, 'no doubling', 0);
  return (
    <>
      <Stage>
        <VBase tb={ease(f, s(1, 0.3), 20)} />
        <VLabels o={f < t3 ? 1 : 0} />
        <Poly L={LV} pts={walk('UURR')} prog={ease(f, s(0, 0.1), 40)} w={13} color={VIO} o={half} />
        <g opacity={half}>
          <PopRing L={LV} p={[2, 2]} a={s(0, 0.45)} color={RED} r={30} w={9} />
          <XMark x={px(LV, 2, 2)[0] + 40} y={px(LV, 2, 2)[1] - 40} at={s(0, 0.55)} r={26} />
        </g>
        <PLbl L={LV} p={[7, 3]} text="below" dx={0} dy={-112} anchor="middle" color={GRN} size={38} o={ease(f, s(0, 0.7), 8) * half} />
        <Poly L={LV} pts={walk('R')} prog={ease(f, s(1, 0.15), 14)} w={20} o={f < t3 ? 1 : 0} />
        <Tbl L={LV} nx={7} ny={3} times={times} blank={ease(f, t3 - 10, 10)} size={48} />
      </Stage>
      <Card x={HX} y={110} w={880} start={s(0, 0.5)} color={GRN} size={44}>
        the finish is below the line
      </Card>
      <Chip x={HX} y={250} start={s(1, 0.15)} color={GRN} size={44}>
        first step: right
      </Chip>
      <Chip x={HX + 420} y={250} start={s(1, 0.5)} color={MUTED} size={44} strike={strike}>
        × 2
      </Chip>
      <Sums y={340} items={[{ tex: '5+1=6', at: c[1] }, { tex: '14+6=20', at: d[0] }]} dy={84} />
      <Sums y={508} items={[{ tex: '28+20=?', at: cue(scene, 3, 'twenty-eight', 0), end: d[1] }]} />
      <Sums y={508} items={[{ tex: '28+20=48', at: d[1] }]} />
      <FB x={HX} y={730} start={d[1] + 8}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '8px 54px', fontSize: 70, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>48</div>
      </FB>
      <Confetti x={1500} y={700} start={d[1]} seed={5} />
      <Chime at={scene.lines[3].from + 247} />
    </>
  );
};

// ---------- recap ----------
const M1: Lt = { X0: 1000, Y0: 700, u: 55 };
const M2: Lt = { X0: 1470, Y0: 700, u: 55 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = ease(f, s(1, 0.1), 12);
  return (
    <>
      <Stage>
        <Base />
        <Poly pts={walk(GOOD)} prog={ease(f, s(0, 0.2), 60)} w={14} />
        <g opacity={m}>
          <Grid L={M1} nx={6} ny={6} nums={false} lbl={0} dot={4} />
          <Poly L={M1} pts={walk(GOOD)} w={8} />
          <Poly L={M1} pts={mir(walk(GOOD))} w={8} />
          <Grid L={M2} nx={7} ny={3} nums={false} lbl={0} dot={4} ta={0} />
          <Poly L={M2} pts={walk('RRRURRURUR')} w={8} />
        </g>
      </Stage>
      <Card x={HX} y={110} w={880} start={s(0, 0.3)} color={VIO} size={48}>
        stuck on one side
      </Card>
      <Txt x={1000} y={740} start={s(1, 0.3)} size={38} color={GRN} w={400} wrap>
        6 × 6: both sides reach it, so × 2
      </Txt>
      <Txt x={1470} y={740} start={s(1, 0.7)} size={38} color={VIO} w={400} wrap>
        7 × 3: one side only
      </Txt>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-side': SolSide,
  'sol1-rule': SolRule,
  'sol1-fill': SolFill,
  'sol1-answer': SolAnswer,
  'sol2-middle': SolMiddle,
  'sol2-flip': SolFlip,
  'sol2-count': SolCount,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': SolVariant,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: no numbers, no mirror ----------
const LT: Lt = { X0: 60, Y0: 600, u: 90 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Only two</span>, <span key="b" style={{ color: RED }}>touches?</span>]}>
    <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
      <Grid L={LT} nx={6} ny={6} nums={false} lbl={0} dot={6} ta={0} />
      <Poly L={LT} pts={walk(GOOD)} w={20} />
      <Ring L={LT} p={[0, 0]} color={C.ink} r={22} w={9} />
      <Ring L={LT} p={[6, 6]} color={C.ink} r={22} w={9} />
    </svg>
  </ThumbFrame>
);
