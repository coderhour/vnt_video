import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import { Card, Chime, Chip, FB, GRN, MUTED, OK, RED, SLUG, TICK, Txt, VIO, bump, cue, cues, NUNITO, type Pt } from './kit';
import { AMB, GREY, Grid, LArr, LS, PLbl, PathS, PopRing, Poly, Ring, Tag, Taxi, XMark, analyse, posAt, px, walk, type Lt } from './lat';
import { CAT, CatStrip, Choices, Glyph, HX, QCard, TrapCard } from './parts';

export { SLUG };

const BLU = C.blue;
const ORG = '#e8710a';
const E2 = 'RRUUUURRRRUURU';
const E0 = 'RRURURRUUURURU';
const E1B = 'RRUUUURURRURUR';
const BOUNCE = 'RURURRRRRUUUUU';
const THUMB_WORD = 'UURRRRUUUURRUR';
const BPATH = 'RUURRRUURURURU';

// ---------- counting table (zeros above the line, left + below) ----------
const TB: Record<string, number> = {};
for (let y = 0; y <= 7; y++)
  for (let x = 0; x <= 7; x++) TB[`${x},${y}`] = y > x ? 0 : x === 0 && y === 0 ? 1 : (TB[`${x - 1},${y}`] ?? 0) + (TB[`${x},${y - 1}`] ?? 0);
const tb = (x: number, y: number) => TB[`${x},${y}`] ?? 0;
const TKEY = (x: number, y: number) => `${x},${y}`;

/** Table value tags on and below the line: `times[key]` = pop frame (missing = hidden). */
const TableTags: React.FC<{ L?: Lt; times: Record<string, number>; o?: number; hi?: Record<string, number> }> = ({ L = LS, times, o = 1, hi = {} }) => (
  <g>
    {Object.keys(times).map((k) => {
      const [x, y] = k.split(',').map(Number);
      const zero = y > x;
      const v = tb(x, y);
      return <Tag key={k} L={L} p={[x, y]} v={v} at={times[k]} o={o} size={zero ? 44 : 48} plain={zero} color={zero ? '#aab2c0' : y === 0 ? GRN : C.ink} ring={hi[k] ? AMB : undefined} grow={hi[k] ?? 0} />;
    })}
  </g>
);

const flip = (p: Pt, k: number): Pt => [p[0] + (p[1] - p[0]) * k, p[1] + (p[0] - p[1]) * k];

/** Stacked bar of the 3432 paths: 429 | 429 | 572 | 572 | 1430. */
const BAR_SEGS = [
  { v: 429, c: GRN },
  { v: 429, c: VIO },
  { v: 572, c: AMB },
  { v: 572, c: '#f7c46a' },
  { v: 1430, c: '#94a3b8' },
];
const BarSvg: React.FC<{ x: number; y: number; w: number; h?: number; labelAt: number[]; lastLabel?: string; lastColor?: string; removed?: (i: number) => number; o?: number }> = ({ x, y, w, h = 120, labelAt, lastLabel, lastColor, removed = () => 0, o = 1 }) => {
  const f = useCurrentFrame();
  let cx = x;
  return (
    <g opacity={o}>
      {BAR_SEGS.map((s, i) => {
        const sw = (s.v / 3432) * w;
        const x0 = cx;
        cx += sw;
        const sc = pop(f, labelAt[i] ?? -99);
        const rm = removed(i);
        const col = i === 4 && lastColor ? lastColor : s.c;
        const lab = i === 4 ? lastLabel ?? '?' : String(s.v);
        if (sc <= 0.01) return null;
        return (
          <g key={i} opacity={Math.min(1, sc * 2)}>
            <rect x={x0 + 2} y={y} width={sw - 4} height={h} rx={14} fill={col} opacity={0.9 - 0.55 * rm} />
            <text x={x0 + sw / 2} y={y + h / 2 + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={i === 4 ? 56 : 40} fill="#fff" opacity={1 - 0.5 * rm} stroke="rgba(0,0,0,0.18)" strokeWidth={1}>
              {lab}
            </text>
            {rm > 0.02 && (
              <g opacity={rm}>
                <rect x={x0 + 2} y={y} width={sw - 4} height={h} rx={14} fill="none" stroke={RED} strokeWidth={6} />
                <path d={`M${x0 + 12} ${y + 12} L${x0 + sw - 12} ${y + h - 12} M${x0 + sw - 12} ${y + 12} L${x0 + 12} ${y + h - 12}`} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};
const barX = (i: number, x: number, w: number) => x + BAR_SEGS.slice(0, i).reduce((a, s) => a + (s.v / 3432) * w, 0);

const AllBadge: React.FC<{ start: number }> = ({ start }) => (
  <Chip x={HX} y={96} start={start} color={BLU} size={44}>
    all paths = 3432
  </Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pts = walk(E2);
  const { sw } = analyse(pts);
  const t0 = at(scene, 1, 0.05);
  const t1 = at(scene, 1, 0.97);
  const k = interpolate(f, [t0, t1], [0, 14], clamp);
  const tAt = (i: number) => t0 + (i / 14) * (t1 - t0);
  const count = sw.filter((s) => f >= tAt(s.i)).length;
  const tp = px(LS, ...posAt(pts, k));
  return (
    <>
      <Stage>
        <Grid tracksLbl={ease(f, at(scene, 0, 0.45), 10)} />
        <Poly pts={pts} prog={k / 14} w={12} />
        {sw.map((s) => (
          <PopRing key={s.i} p={s.p} a={tAt(s.i)} r={34} w={9} />
        ))}
        <Taxi x={tp[0]} y={tp[1] - 22} />
      </Stage>
      <FB x={HX} y={330} start={at(scene, 1, 0)}>
        <div style={{ background: '#fff', borderRadius: 36, padding: '14px 44px', fontSize: 84, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: `6px solid ${count > 0 ? AMB : C.line}` }}>
          crossings: <span style={{ color: AMB }}>{count}</span>
        </div>
      </FB>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = [s(0, 0.05), s(1, 0.1), s(2, 0.05), s(3, 0.05), s(4, 0.05)];
  const pts = walk(E2);
  const off = pts.map((p, i) => ({ p, i })).filter((q) => q.p[0] !== q.p[1]);
  const a = s(3, 0.04);
  const b = s(3, 0.62);
  const tAt = (i: number) => a + (i / 14) * (b - a);
  const k = interpolate(f, [a, b], [0, 14], clamp);
  const gapAt = s(3, 0.72);
  const cs = cues(scene, 5, ['one thousand four hundred thirty', 'two thousand two,', 'two thousand two hundred', 'two thousand five', 'three thousand three'], 0);
  const labAt = s(2, 0.45);
  const dotX = 66;
  const strip = off.map((q, j) => ({ ...q, j, x: HX + 4 + j * dotX }));
  const unders = [3, 6]; // colour changes after the 3rd and 6th dot
  return (
    <>
      <Stage>
        <Grid lbl={ease(f, labAt, 10)} />
        <Ring p={[0, 0]} color={GRN} r={30 + 8 * bump(f, m[0], 24)} o={ease(f, m[0], 8)} />
        <Ring p={[7, 7]} color={GRN} r={30 + 8 * bump(f, m[0] + 20, 24)} o={ease(f, m[0] + 20, 8)} />
        <PLbl p={[0, 0]} text="start" dx={-36} dy={34} anchor="end" o={ease(f, m[0], 8)} />
        <PLbl p={[7, 7]} text="end" dx={-30} dy={52} anchor="end" o={ease(f, m[0] + 20, 8)} />
        <Poly pts={pts} prog={k / 14} w={12} o={0.9} />
        {off.map((q) => (
          <circle key={q.i} cx={px(LS, q.p[0], q.p[1])[0]} cy={px(LS, q.p[0], q.p[1])[1]} r={15} fill={q.p[1] > q.p[0] ? VIO : GRN} stroke="#fff" strokeWidth={4} opacity={ease(f, tAt(q.i), 6)} />
        ))}
        <PopRing p={[2, 2]} a={gapAt + 4} r={34} w={9} />
        <PopRing p={[4, 4]} a={gapAt + 14} r={34} w={9} />
      </Stage>
      <Chip x={400} y={56} start={s(1, 0.2)} end={s(2, 0)} color={BLU} size={44}>
        14 steps: <Glyph ch="R" size={52} /> or <Glyph ch="U" size={52} />
      </Chip>
      <Chip x={380} y={56} start={s(4, 0.3)} color={AMB} size={44}>
        at least 2 switches
      </Chip>
      <QCard x={HX} y={130} w={900} m={m} />
      {/* strip of the off-line points */}
      {strip.map((q) => (
        <div key={q.j} style={{ position: 'absolute', left: q.x, top: 560, width: 50, height: 50, borderRadius: '50%', background: q.p[1] > q.p[0] ? VIO : GRN, transform: `scale(${pop(f, tAt(q.i))})` }} />
      ))}
      {unders.map((u, i) => {
        const o = ease(f, gapAt + i * 10, 10);
        return <div key={i} style={{ position: 'absolute', left: HX + 4 + (u - 1) * dotX + 14, top: 622, width: dotX + 22, height: 10, borderRadius: 5, background: AMB, opacity: o }} />;
      })}
      <Choices x={HX} y={670} start={s(5, 0)} wrapW={900} marks={cs} markEnd={s(6, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const p2 = walk(E2);
  const { sw } = analyse(p2);
  const pB = walk(BOUNCE);
  const redraw = s(1, 0.03);
  const k1 = ease(f, redraw, 90);
  const c1 = cue(scene, 1, 'crosses at', 0);
  const c2 = cue(scene, 1, 'crosses back', 0);
  const bn = s(1, 0.86);
  const fadeE = s(2, 0);
  const bounceA = s(2, 0.12);
  return (
    <>
      <Stage>
        <Grid />
        {/* line 0: E2 drawn with pulsing rings; line 1: replay */}
        <Poly pts={p2} prog={ease(f, 6, 50)} w={12} o={fadeTo(f, fadeE - 4, 0, 10) * (f < redraw ? 1 : 0.3)} />
        {f >= redraw && <Poly pts={p2} prog={k1} w={12} o={fadeTo(f, fadeE - 4, 0, 10)} />}
        {sw.map((q, i) => (
          <Ring key={i} p={q.p} r={34 + 6 * bump(f, s(0, 0.55), 30)} w={9} o={f < s(1, 0) ? ease(f, s(0, 0.5), 8) : 0} />
        ))}
        {sw.map((q, i) => (
          <g key={`r${i}`} opacity={fadeTo(f, fadeE - 4, 0, 10)}>
            <PopRing p={q.p} a={i === 0 ? c1 + 6 : c2 + 6} r={34} w={9} />
            <g transform={`translate(${px(LS, q.p[0], q.p[1])[0] - 50} ${px(LS, q.p[0], q.p[1])[1] - 50}) scale(${pop(f, i === 0 ? c1 + 6 : c2 + 6)})`}>
              <circle r={24} fill={AMB} />
              <text y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={34} fill="#fff">{i + 1}</text>
            </g>
          </g>
        ))}
        <g opacity={fadeTo(f, fadeE - 4, 0, 10)}>
          <PopRing p={[6, 6]} a={bn} color={GREY} r={30} w={8} />
          <g opacity={ease(f, bn, 8)}>
            <PLbl p={[6, 6]} text="bounce" dx={-46} dy={-42} anchor="end" color="#64748b" size={38} />
          </g>
        </g>
        {/* line 2: the bounce path */}
        <Poly pts={pB} prog={ease(f, bounceA, 70)} w={12} />
        <PopRing p={[1, 1]} a={bounceA + 8} color={GREY} r={30} w={8} />
        <PopRing p={[2, 2]} a={bounceA + 20} color={GREY} r={30} w={8} />
      </Stage>
      <Txt x={HX} y={190} start={s(0, 0.2)} size={56} color={AMB}>
        switch = crossing the line
      </Txt>
      <Txt x={HX} y={290} start={s(0, 0.5)} size={46} color={MUTED}>like the taxi over the tracks</Txt>
      <Chip x={HX} y={440} start={s(2, 0.6)} color={'#64748b'} size={70}>
        0 switches
      </Chip>
      <Card x={HX} y={640} w={880} start={s(3, 0.1)} color={AMB} size={50}>
        count paths with 2 or more switches
      </Card>
    </>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Grid lbl={1} />
    </Stage>
    <Card x={HX} y={120} w={880} start={4} color={BLU} size={40}>
      How many paths from (0, 0) to (7, 7) switch sides of y = x at least 2 times?
    </Card>
    <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
  </>
);

// ---------- sol1-plan ----------
const SolPlan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const many = [2, 3, 4, 5, 6];
  const gone = s(1, 0);
  const slotsAt = s(2, 0.3);
  const lastGone = s(3, 0.0);
  const eq = s(3, 0.0);
  return (
    <>
      <Stage>
        <Grid />
      </Stage>
      {many.map((n, i) => (
        <Chip key={n} x={HX + (i % 3) * 300} y={200 + Math.floor(i / 3) * 96} start={s(0, 0.3 + i * 0.1)} end={gone} color={GREY} size={44}>
          {n} switches
        </Chip>
      ))}
      <FB x={HX} y={170} start={gone + 4} end={lastGone} w={880}>
        <div style={{ width: 880, boxSizing: 'border-box', border: `6px dashed ${GRN}`, borderRadius: 32, padding: '58px 30px 22px', position: 'relative', display: 'flex', gap: 24, justifyContent: 'center' }}>
          <div style={{ position: 'absolute', left: 30, top: 8, fontSize: 36, fontWeight: 800, color: GRN }}>the opposite</div>
          <div style={{ background: '#fff', border: `5px solid ${GRN}`, borderRadius: 999, padding: '4px 30px', fontSize: 48, fontWeight: 900, color: GRN }}>0 switches</div>
          <div style={{ background: '#fff', border: `5px solid ${GRN}`, borderRadius: 999, padding: '4px 30px', fontSize: 48, fontWeight: 900, color: GRN }}>1 switch</div>
        </div>
      </FB>
      <FB x={HX} y={350} start={s(1, 0.55)} end={lastGone}>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 50, fontWeight: 900 }}>answer = all − (0) − (1)</div>
      </FB>
      {/* L17: all = C(14,7), 14 step slots */}
      <FB x={HX} y={450} start={s(2, 0.05)} end={lastGone}>
        <Tex tex="\text{all}=C(14,7)" size={70} />
      </FB>
      <FB x={HX} y={560} start={s(2, 0.25)} end={lastGone}>
        <div style={{ display: 'flex', gap: 8 }}>
          {Array.from({ length: 14 }, (_, i) => {
            const on = i < 7;
            const o = ease(f, slotsAt + (on ? i * 5 : 40 + i * 2), 8);
            return (
              <div key={i} style={{ width: 56, height: 72, borderRadius: 14, border: `4px solid ${on && o > 0.5 ? GRN : C.line}`, background: on && o > 0.5 ? 'rgba(12,194,129,0.14)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {on && o > 0.5 && <Glyph ch="R" size={44} />}
              </div>
            );
          })}
        </div>
      </FB>
      <FB x={HX} y={650} start={s(2, 0.55)} end={lastGone}>
        <span style={{ fontSize: 42, fontWeight: 800, color: MUTED }}>pick which 7 of the 14 steps go right</span>
      </FB>
      <FB x={HX} y={240} start={eq + 6}>
        <Tex tex="C(14,7)=3432" size={84} />
      </FB>
      <AllBadge start={s(3, 0.55)} />
    </>
  );
};

// ---------- sol1-table ----------
const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const e0 = walk(E0);
  const times: Record<string, number> = {};
  // zeros and ones (line 3)
  let zi = 0;
  for (let y = 1; y <= 7; y++) for (let x = 0; x < y; x++) times[TKEY(x, y)] = s(3, 0.04 + 0.012 * zi++);
  const ones = cue(scene, 3, 'bottom row', 0);
  for (let x = 0; x <= 7; x++) times[TKEY(x, 0)] = ones + x * 4;
  for (let x = 1; x <= 7; x++) times[TKEY(x, 1)] = s(4, 0.3 + (0.6 * (x - 1)) / 7);
  for (let x = 2; x <= 7; x++) times[TKEY(x, 2)] = s(5, 0.35 + (0.6 * (x - 2)) / 6);
  let ri = 0;
  for (let y = 3; y <= 6; y++) for (let x = y; x <= 7; x++) times[TKEY(x, y)] = s(6, 0.06 + 0.056 * ri++);
  times[TKEY(7, 7)] = cue(scene, 8, 'four hundred twenty-nine', 0);
  // (7,7) is pre-set: hide it before then
  const diagAt = cues(scene, 7, ['one, one', 'two', 'five', 'fourteen', 'forty-two', 'one hundred'], 0);
  const hi: Record<string, number> = {};
  [0, 1, 2, 3, 4, 5, 6].forEach((d) => {
    const t = d === 0 ? s(7, 0.12) : d === 1 ? s(7, 0.3) : diagAt[d - 1];
    hi[TKEY(d, d)] = bump(f, t, 40);
  });
  const goldRing = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ d, t: d === 0 ? s(7, 0.12) : d === 1 ? s(7, 0.3) : diagAt[d - 1] }));
  const stripT = [0, 1, 2, 3, 4, 5, 6].map((d) => goldRing[d].t).concat([times[TKEY(7, 7)] + 10]);
  const sample = s(2, 0.1);
  const pv = f >= s(5, 0.9);
  void pv;
  return (
    <>
      <Stage>
        <Grid greyAbove={ease(f, s(1, 0.1), 14)} />
        <Poly pts={e0} prog={ease(f, s(0, 0.08), 70)} w={13} o={fadeTo(f, s(1, 0), 0, 10)} />
        <PopRing p={[5, 5]} a={s(0, 0.8)} color={GREY} r={28} w={8} o={fadeTo(f, s(1, 0), 0, 10)} />
        <PopRing p={[6, 6]} a={s(0, 0.9)} color={GREY} r={28} w={8} o={fadeTo(f, s(1, 0), 0, 10)} />
        {/* line 2: the rule at (3,2) */}
        <g opacity={ease(f, sample - 10, 10) * fadeTo(f, s(3, 0), 0, 10)}>
          <LArr a={[2, 2]} b={[3, 2]} color={BLU} start={s(2, 0.45)} gap={24} w={13} />
          <LArr a={[3, 1]} b={[3, 2]} color={BLU} start={s(2, 0.6)} gap={24} w={13} />
          <Tag p={[3, 2]} v="?" at={sample} color={VIO} ring={VIO} />
          <PLbl p={[2, 2]} text="left" dx={-36} dy={-46} color={BLU} size={36} o={ease(f, s(2, 0.45), 8)} anchor="middle" />
          <PLbl p={[3, 1]} text="below" dx={50} dy={44} color={BLU} size={36} o={ease(f, s(2, 0.6), 8)} anchor="start" />
        </g>
        <TableTags times={times} hi={hi} />
        <Ring p={[7, 7]} r={46} w={8} o={ease(f, times[TKEY(7, 7)] + 8, 10)} />
      </Stage>
      <AllBadge start={-5} />
      <Chip x={HX} y={190} start={s(0, 0.5)} end={s(1, 0.0)} color={GRN} size={46}>stays on one side</Chip>
      <Chip x={HX} y={190} start={s(1, 0.3)} end={s(2, 0)} color={GRN} size={46}>on or below the line</Chip>
      <Card x={HX} y={190} w={880} start={s(2, 0.3)} color={BLU} size={50}>number = left + below</Card>
      <FB x={HX} y={340} start={s(5, 0.4)}><Tex tex="0+2=2" size={62} /></FB>
      <FB x={HX + 380} y={340} start={s(5, 0.4)}><Tex tex="2+3=5" size={62} /></FB>
      <Txt x={HX} y={410} start={s(5, 0.4)} size={34} color={MUTED}>at (2, 2)</Txt>
      <Txt x={HX + 380} y={410} start={s(5, 0.4)} size={34} color={MUTED}>at (3, 2)</Txt>
      <Chip x={HX} y={500} start={s(6, 0.1)} end={s(7, 0)} color={BLU} size={46}>same rule, row by row</Chip>
      <Chip x={HX} y={500} start={s(7, 0.3)} color={AMB} size={46}>the numbers on the line</Chip>
      <FB x={HX} y={500} start={s(8, 0.1)}>
        <div style={{ background: '#fff', borderRadius: 26, padding: '6px 34px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          <Tex tex="\text{at }(7,7):\ 0+429=429" size={56} />
        </div>
      </FB>
      <FB x={HX} y={680} start={s(9, 0.1)}><span style={{ fontSize: 46, fontWeight: 900, color: VIO }}>Catalan numbers</span></FB>
      <CatStrip x={HX} y={735} starts={stripT} hl={goldRing.map((g) => ({ i: g.d, at: g.t, end: g.t + 34 })).concat([{ i: 7, at: stripT[7], end: stripT[7] + 40 }])} />
    </>
  );
};

// ---------- sol1-zero ----------
const SolZero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const e0 = walk(E0);
  const k = ease(f, s(0, 0.32), 40);
  const fp = e0.map((p) => flip(p, k));
  const col = k < 0.5 ? GRN : VIO;
  return (
    <>
      <Stage>
        <Grid tint={1 + 1.2 * ease(f, s(0, 0.05), 12)} below={1} />
        <Poly pts={e0} prog={ease(f, s(0, 0.05), 24)} w={13} color={col} o={k > 0.001 ? 0 : 1} />
        <Poly pts={fp} prog={1} w={13} color={col} o={k > 0.001 ? 1 : 0} />
        <PopRing p={[6, 6]} a={s(0, 0.2)} color={GREY} r={28} w={8} />
        <PopRing p={[5, 5]} a={s(0, 0.2)} color={GREY} r={28} w={8} />
      </Stage>
      <AllBadge start={-5} />
      <FB x={HX} y={220} start={s(0, 0.12)}><div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 62, fontWeight: 900 }}>429 stay below</div></FB>
      <FB x={HX} y={340} start={s(0, 0.6)}><div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 62, fontWeight: 900 }}>429 stay above</div></FB>
      <FB x={HX} y={520} start={s(1, 0.25)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: MUTED, width: 250 }}>0 switches:</div>
          <Tex tex="2\times429=858" size={74} />
        </div>
      </FB>
    </>
  );
};

// ---------- sol1-one ----------
const ROWS = [
  { a: 1, l: 1, r: 132 },
  { a: 2, l: 2, r: 42 },
  { a: 3, l: 5, r: 14 },
  { a: 4, l: 14, r: 5 },
  { a: 5, l: 42, r: 2 },
  { a: 6, l: 132, r: 1 },
];
const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pts = walk(E1B);
  const cut = s(1, 0.12);
  const sep = ease(f, cut, 14) * 10;
  const dimA = s(2, 0.0);
  const eraseP = s(5, 0.0);
  const pathO = f < dimA ? 1 : f < eraseP ? 0.3 : fadeTo(f, eraseP, 0, 10) * 0.3;
  const pathVis = f < eraseP + 10;
  const cand = ROWS.map((_, i) => s(2, 0.28 + i * 0.07));
  const rowT = cues(scene, 5, ['one hundred thirty-two', 'eighty-four', 'seventy', 'seventy', 'eighty-four', 'one hundred thirty-two'], 0);
  const box1 = ease(f, s(3, 0.08), 12) * (1 - ease(f, s(4, 0), 10));
  const box2 = ease(f, s(4, 0.05), 12) * (1 - ease(f, s(5, 0), 10));
  const o0 = px(LS, 0, 0);
  const o2 = px(LS, 2, 2);
  const o7 = px(LS, 7, 7);
  const stripT = CAT.map(() => -99);
  const hl = [
    { i: 2, at: s(3, 0.35), end: s(4, 0) },
    { i: 5, at: s(4, 0.3), end: s(5, 0) },
  ];
  const rowY = (i: number) => 180 + i * 54;
  const yS = 510;
  return (
    <>
      <Stage>
        <Grid />
        <rect x={o0[0]} y={o2[1]} width={o2[0] - o0[0]} height={o0[1] - o2[1]} fill={GRN} opacity={0.2 * box1} stroke={GRN} strokeWidth={5} strokeDasharray="14 8" />
        <rect x={o2[0]} y={o7[1]} width={o7[0] - o2[0]} height={o2[1] - o7[1]} fill={VIO} opacity={0.2 * box2} stroke={VIO} strokeWidth={5} strokeDasharray="14 8" />
        {pathVis && (
          <g opacity={pathO}>
            <Poly pts={pts} prog={ease(f, s(0, 0.1), 70)} to={3} dx={-sep} dy={sep} w={13} />
            <Poly pts={pts} prog={ease(f, s(0, 0.1), 70)} from={3} dx={sep} dy={-sep} w={13} />
            <PopRing p={[2, 2]} a={s(0, 0.5)} r={34} w={9} dx={-sep} dy={sep} />
            {f >= cut && <PopRing p={[2, 2]} a={cut} r={34} w={9} dx={sep} dy={-sep} />}
            <PopRing p={[5, 5]} a={s(1, 0.6)} color={GREY} r={28} w={8} dx={sep} dy={-sep} />
            <PopRing p={[6, 6]} a={s(1, 0.7)} color={GREY} r={28} w={8} dx={sep} dy={-sep} />
          </g>
        )}
        <g opacity={ease(f, s(0, 0.5), 10) * fadeTo(f, s(2, 0), 0, 10)}>
          <PLbl p={[2, 2]} text="(a, a)" dx={78} dy={40} color={ORG} size={46} />
        </g>
        {/* candidates */}
        {ROWS.map((r, i) => (
          <PopRing key={i} p={[r.a, r.a]} a={cand[i]} r={36 + 6 * bump(f, rowT[i], 26)} w={8} o={ease(f, s(2, 0.2), 6) * fadeTo(f, s(3, 0.0), 0, 12)} />
        ))}
        {f >= s(3, 0) && ROWS.map((r, i) => <PopRing key={`b${i}`} p={[r.a, r.a]} a={rowT[i] - 8} r={36} w={8} o={f < s(7, 0.2) ? 0.9 : 0.25} />)}
        <XMark x={o0[0] + 36} y={o0[1] - 36} at={s(2, 0.55)} />
        <XMark x={o7[0] - 36} y={o7[1] + 36} at={s(2, 0.62)} />
      </Stage>
      <AllBadge start={-5} />
      <Txt x={HX} y={176} start={s(2, 0.55)} end={s(3, 0)} size={42} color={RED} w={880} wrap>each piece needs a point off the line</Txt>
      <Card x={HX} y={176} w={880} start={s(3, 0.15)} end={s(4, 0)} color={GRN} size={44}>first piece: C2 = 2 ways</Card>
      <Card x={HX} y={176} w={880} start={s(4, 0.1)} end={s(5, 0)} color={VIO} size={44}>second piece: C5 = 42 ways</Card>
      <FB x={HX} y={290} start={s(4, 0.7)} end={s(5, 0)}><Tex tex="2\times42=84" size={72} /></FB>
      {ROWS.map((r, i) => (
        <FB key={i} x={HX} y={rowY(i)} start={rowT[i] - 6}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 170, fontSize: 48, fontWeight: 800, color: MUTED }}>({r.a}, {r.a})</div>
            <Tex tex={`${r.l}\\times${r.r}=${r.l * r.r}`} size={50} />
          </div>
        </FB>
      ))}
      <FB x={HX} y={yS} start={s(6, 0.25)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <Tex tex="132+84+70+70+84+132=572" size={44} />
        </div>
      </FB>
      <Chip x={HX} y={yS + 62} start={s(6, 0.55)} color={GRN} size={36}>start below: 572</Chip>
      <Chip x={HX + 400} y={yS + 62} start={s(7, 0.1)} color={VIO} size={36}>start above: 572</Chip>
      <FB x={HX} y={yS + 130} start={s(7, 0.55)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: MUTED }}>1 switch:</div>
          <Tex tex="2\times572=1144" size={56} />
        </div>
      </FB>
      <CatStrip x={HX} y={735} starts={stripT} hl={hl} cw={100} fs={44} />
    </>
  );
};

// ---------- sol1-answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const rev = cue(scene, 1, 'one thousand', 0);
  const lab = [s(0, 0.05), s(0, 0.1), s(0, 0.45), s(0, 0.5), s(0, 0.05)];
  const BX = 100;
  const BW = 780;
  return (
    <>
      <Stage>
        <BarSvg x={BX} y={300} w={BW} labelAt={lab} lastLabel={f >= rev ? '1430' : '?'} lastColor={f >= rev ? C.green : undefined} />
        <g opacity={ease(f, s(0, 0.12), 10)}>
          <text x={BX + BW / 2} y={250} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={C.ink}>all paths: 3432</text>
          <path d={`M${BX + 4} 450 H${barX(2, BX, BW) - 6}`} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
          <text x={(BX + barX(2, BX, BW)) / 2} y={496} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={GRN}>858</text>
        </g>
        <g opacity={ease(f, s(0, 0.5), 10)}>
          <path d={`M${barX(2, BX, BW) + 6} 450 H${barX(4, BX, BW) - 6}`} stroke={AMB} strokeWidth={7} strokeLinecap="round" />
          <text x={(barX(2, BX, BW) + barX(4, BX, BW)) / 2} y={496} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={AMB}>1144</text>
        </g>
      </Stage>
      <AllBadge start={-5} />
      <FB x={HX} y={230} start={s(0, 0.02)}>
        <Tex tex="3432-858-1144=\,{\color{#7b61ff}?}" size={64} />
      </FB>
      <FB x={HX} y={340} start={rev}>
        <Tex tex="=\ {\color{#21c45d}1430}" size={110} />
      </FB>
      <Choices x={HX} y={520} start={s(1, 0)} wrapW={900} okAt={rev + 10} />
      <FB x={HX} y={735} start={rev + 14}><div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 60, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>Choice A: 1430</div></FB>
      <Confetti x={1420} y={400} start={rev} seed={5} />
      <Chime at={s(1, 0.88)} />
    </>
  );
};

// ---------- sol2 ----------
const L2: Lt = { X0: 330, Y0: 815, u: 85 };
const mir = (p: Pt): Pt => [p[1] - 1, p[0] + 1];
const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pts = walk(BPATH);
  const FIRST = 3; // points 0..3 are before the first touch of y = x + 1
  const kIn = ease(f, s(2, 0.35), 40);
  const kOut = ease(f, s(4, 0.1), 40);
  const k = Math.max(0, kIn - kOut);
  const mp = pts.map((p, i) => {
    if (i > FIRST) return p;
    const m = mir(p);
    return [p[0] + (m[0] - p[0]) * k, p[1] + (m[1] - p[1]) * k] as Pt;
  });
  const flipping = f >= s(2, 0.3);
  const cf = (p: Pt, q: Pt, i: number) => {
    if (flipping && i < FIRST) return ORG;
    if ((p[1] > p[0] || q[1] > q[0]) && !flipping) return ORG;
    return p[1] > p[0] || q[1] > q[0] ? VIO : GRN;
  };
  const a41 = s(0, 0.25);
  const mlab = ease(f, s(2, 0.8), 10) * fadeTo(f, s(4, 0.1), 0, 10);
  const c0 = px(L2, -1, 1);
  return (
    <>
      <Stage>
        <Grid L={L2} xmin={-1} lbl={0} tracksLbl={ease(f, s(0, 0.3), 10)} tracksAt={[5.6, 1.5]} />
        {/* y = x + 1 dashed */}
        <line x1={px(L2, -1, 0)[0]} y1={px(L2, -1, 0)[1]} x2={px(L2, 6, 7)[0]} y2={px(L2, 6, 7)[1]} stroke={ORG} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" opacity={ease(f, s(1, 0.3), 14)} />
        <PLbl L={L2} p={[1.1, 6.4]} text="y = x + 1" color={ORG} size={42} o={ease(f, s(1, 0.4), 10)} anchor="start" />
        <Poly L={L2} pts={mp} prog={ease(f, s(1, 0.05), 60)} w={13} color={cf} />
        <PopRing L={L2} p={[1, 2]} a={s(1, 0.6)} color={ORG} r={32} w={9} />
        <circle cx={c0[0]} cy={c0[1]} r={16} fill={ORG} opacity={mlab} />
        <PLbl L={L2} p={[-1, 1]} text="(−1, 1)" dx={-24} dy={14} color={ORG} size={42} o={mlab} anchor="end" />
        <Ring L={L2} p={[7, 7]} color={GRN} r={30} o={ease(f, s(3, 0.2), 10)} />
        <Ring L={L2} p={[0, 0]} color={GRN} r={30} o={ease(f, s(1, 0.05), 10) * (1 - mlab)} />
      </Stage>
      <AllBadge start={-5} />
      <FB x={HX} y={170} start={a41}>
        <div style={{ background: '#fff', border: `5px solid ${GRN}`, borderRadius: 999, padding: '4px 36px', fontSize: 58, fontWeight: 900, color: GRN }}>429 = ?</div>
      </FB>
      <Chip x={HX} y={255} start={s(3, 0.3)} color={ORG} size={46}>
        8 <Glyph ch="R" size={50} /> and 6 <Glyph ch="U" size={50} />
      </Chip>
      <Card x={HX} y={340} w={880} start={s(4, 0.25)} color={ORG} size={44}>bad paths ⇄ paths from (−1, 1)</Card>
      <FB x={HX} y={460} start={s(5, 0.25)}><Tex tex="C(14,6)=3003\text{ bad paths}" size={58} /></FB>
      <FB x={HX} y={550} start={s(6, 0.3)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tex tex="3432-3003=" size={66} />
          <div style={{ border: `6px solid ${C.green}`, borderRadius: 28, padding: '0 22px', color: C.green, fontSize: 70, fontWeight: 900, transform: `scale(${1 + 0.1 * bump(f, s(6, 0.55), 26)})` }}>429</div>
        </div>
      </FB>
      <Card x={HX} y={660} w={880} start={cue(scene, 7, 'one big', 0)} color={ORG} size={40}>one big Catalan number: the mirror</Card>
      <Card x={HX} y={750} w={880} start={cue(scene, 7, 'the table gives', 0)} color={VIO} size={40}>the whole list: the table</Card>
    </>
  );
};

// ---------- traps ----------
const TRAPS = [
  { l: 'E', t: '3432 − 429 = 3003', sub: 'forgot the 429 paths above', rm: [0] },
  { l: 'D', t: '3432 − 858 = 2574', sub: 'that counts at least 1 switch', rm: [0, 1] },
  { l: 'C', t: '3432 − 1144 = 2288', sub: 'forgot the 0-switch paths', rm: [2, 3] },
  { l: 'B', t: '3432 − 858 − 572 = 2002', sub: 'one direction only: 572, not 1144', rm: [0, 1, 2] },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const BX = 100;
  const BW = 780;
  const st = [s(0, 0.05), s(1, 0.0), s(2, 0.0), s(3, 0.0)];
  const cur = f >= st[3] ? 3 : f >= st[2] ? 2 : f >= st[1] ? 1 : 0;
  const rm = (i: number) => {
    const t = TRAPS[cur];
    return t.rm.includes(i) ? ease(f, st[cur] + 6, 12) : 0;
  };
  const kept = [0, 1, 2, 3, 4].filter((i) => !TRAPS[cur].rm.includes(i));
  const kx0 = barX(kept[0], BX, BW);
  return (
    <>
      <Stage>
        <BarSvg x={BX} y={330} w={BW} labelAt={[-99, -99, -99, -99, -99]} lastLabel="1430" removed={rm} />
        {/* what each wrong choice keeps */}
        <path d={`M${kx0 + 4} 480 H${BX + BW - 4}`} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(f, st[cur] + 10, 10)} />
        <text x={(kx0 + BX + BW) / 2} y={545} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={RED} opacity={ease(f, st[cur] + 12, 10)}>
          {['3003', '2574', '2288', '2002'][cur]}
        </text>
        <g opacity={0.9}>
          <text x={BX} y={290} fontFamily={NUNITO} fontWeight={800} fontSize={38} fill={MUTED}>all 3432 paths</text>
        </g>
      </Stage>
      {TRAPS.map((t, i) => (
        <TrapCard key={i} y={110 + i * 170} start={st[i]} letter={t.l} title={t.t} sub={t.sub} />
      ))}
    </>
  );
};

// ---------- variant ----------
const L5: Lt = { X0: 250, Y0: 800, u: 120 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Grid L={L5} N={5} tracksLbl={ease(f, s(0, 0.2), 10)} tracksAt={[3.9, 2.0]} />
        <Ring L={L5} p={[0, 0]} color={GRN} r={30} o={ease(f, s(0, 0.4), 8)} />
        <Ring L={L5} p={[5, 5]} color={GRN} r={30} o={ease(f, s(0, 0.5), 8)} />
        <PLbl L={L5} p={[0, 0]} text="start" dx={-36} dy={34} anchor="end" o={ease(f, s(0, 0.4), 8)} />
        <Tag L={L5} p={[5, 5]} v="?" at={s(0, 0.5)} color={VIO} ring={VIO} size={56} />
      </Stage>
      <Card x={HX} y={200} w={880} start={s(0, 0.1)} color={AMB} size={50}>
        Same rules, from (0, 0) to (5, 5). At least 2 switches. How many paths?
      </Card>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Grid L={L5} N={5} />
      <Tag L={L5} p={[5, 5]} v="?" at={0} color={VIO} ring={VIO} size={56} />
    </Stage>
    <Card x={HX} y={120} w={880} start={4} color={AMB} size={40}>
      From (0, 0) to (5, 5): how many paths switch at least 2 times?
    </Card>
    <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const rev = cue(scene, 2, 'seventy-two', 0);
  const st = [0, 1, 2, 3, 4, 5].map((i) => s(0, 0.45 + i * 0.07));
  return (
    <>
      <Stage>
        <Grid L={L5} N={5} />
        <Tag L={L5} p={[5, 5]} v="?" at={-99} color={VIO} ring={VIO} size={56} o={fadeTo(f, rev, 0, 6)} />
        <Tag L={L5} p={[5, 5]} v="72" at={rev} color={C.green} ring={C.green} size={60} grow={bump(f, rev, 24)} />
      </Stage>
      <FB x={HX} y={130} start={s(0, 0.05)}><Tex tex="\text{all: }C(10,5)=252" size={62} /></FB>
      <CatStrip x={HX} y={235} starts={st} n={6} cw={118} fs={46} color={VIO} hl={[{ i: 5, at: s(0, 0.8) }]} />
      <FB x={HX} y={370} start={s(0, 0.75)}><Tex tex="0\text{ switches: }2\times42=84" size={58} /></FB>
      <FB x={HX} y={470} start={s(1, 0.1)}><Tex tex="1\times14+2\times5+5\times2+14\times1" size={52} /></FB>
      <FB x={HX} y={555} start={s(2, 0.05)}><Tex tex="=48,\ \ 2\times48=96" size={58} /></FB>
      <FB x={HX} y={660} start={s(2, 0.45)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Tex tex="252-84-96=" size={66} />
          <div style={{ visibility: f >= rev ? 'visible' : 'hidden', background: C.green, color: '#fff', borderRadius: 24, padding: '0 28px', fontSize: 72, fontWeight: 900, transform: `scale(${pop(f, rev)})` }}>72</div>
        </div>
      </FB>
      <Chime at={s(2, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pts = walk(E1B);
  const sep = ease(f, s(1, 0.2), 14) * 10;
  const o = ease(f, s(1, 0.0), 10);
  const c2 = px(LS, 2, 2);
  return (
    <>
      <Stage>
        <Grid />
        <g opacity={o}>
          <Poly pts={pts} to={3} dx={-sep} dy={sep} w={13} />
          <Poly pts={pts} from={3} dx={sep} dy={-sep} w={13} />
          <PopRing p={[5, 5]} a={s(1, 0.1)} color={GREY} r={28} w={8} dx={sep} dy={-sep} />
          <PopRing p={[6, 6]} a={s(1, 0.1)} color={GREY} r={28} w={8} dx={sep} dy={-sep} />
          <g transform={`translate(${c2[0]} ${c2[1]}) scale(${pop(f, s(1, 0.5))})`}>
            <circle r={32} fill="#fff" stroke={AMB} strokeWidth={7} />
            <text y={3} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={AMB}>×</text>
          </g>
        </g>
      </Stage>
      <Card x={HX} y={200} w={880} start={s(0, 0.2)} color={AMB} size={50}>
        <Tex tex="\text{at least 2}=\text{all}-(0)-(1)" size={52} />
      </Card>
      <Card x={HX} y={400} w={880} start={s(1, 0.3)} color={GRN} size={46}>cut at the crossing, multiply the pieces</Card>
      <SignOff start={s(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': SolPlan,
  'sol1-table': SolTable,
  'sol1-zero': SolZero,
  'sol1-one': SolOne,
  'sol1-answer': SolAnswer,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- thumbnail: no numbers, no answer ----------
const LT: Lt = { X0: 50, Y0: 610, u: 80 };
export const Thumb: React.FC = () => {
  const pts = walk(THUMB_WORD);
  const { sw } = analyse(pts);
  return (
    <ThumbFrame
      chip="AMC 10 Practice"
      lines={[<span key="a" style={{ color: VIO }}>Over,</span>, <span key="b" style={{ color: GRN }}>Under,</span>, <span key="c" style={{ color: VIO }}>Over?</span>]}
    >
      <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
        <Grid L={LT} dots={false} />
        <Poly L={LT} pts={pts} w={17} />
        {sw.map((q) => (
          <Ring key={q.i} L={LT} p={q.p} color={AMB} r={30} w={10} />
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void LArr;
void PathS;
void Taxi;
