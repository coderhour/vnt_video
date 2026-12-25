import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import { Card, Chime, Chip, FB, GRN, MUTED, NUNITO, RED, SLUG, TICK, Tick, Txt, VIO, bump, cue, cues, type Pt } from './kit';
import { AMB, Grid, LArr, LS, PLbl, Poly, PopRing, Ring, Tag, XMark, posAt, px, walk, type Lt } from './lat';
import { Choices, Glyph, HX, QCard, TrapCard } from './parts';

export { SLUG };

const GOOD = 'RRUUUURR';
const LOW = 'RRURUURU';
const HIGH = 'UURURRUR';

// ---------- counting table (left + below, dots above the line blocked) ----------
const tbl = (x: number, y: number): number => (y > x ? 0 : x === 0 && y === 0 ? 1 : (x > 0 ? tbl(x - 1, y) : 0) + (y > 0 ? tbl(x, y - 1) : 0));
const swap = (p: Pt, k: number): Pt => [p[0] + (p[1] - p[0]) * k, p[1] + (p[0] - p[1]) * k];

const Walker: React.FC<{ L?: Lt; at: Pt; o?: number }> = ({ L = LS, at: p, o = 1 }) => {
  const c = px(L, p[0], p[1]);
  return <circle cx={c[0]} cy={c[1]} r={17} fill="#fff" stroke={C.ink} strokeWidth={6} opacity={o} />;
};

/** A white label pill on a lattice point. */
const GLbl: React.FC<{ L?: Lt; p: Pt; text: string; color: string; size?: number; o?: number }> = ({ L = LS, p, text, color, size = 42, o = 1 }) => {
  if (o <= 0.01) return null;
  const c = px(L, p[0], p[1]);
  const w = text.length * size * 0.54 + 36;
  return (
    <g opacity={o}>
      <rect x={c[0] - w / 2} y={c[1] - size * 0.75} width={w} height={size * 1.5} rx={size * 0.75} fill="#fff" stroke={color} strokeWidth={5} />
      <text x={c[0]} y={c[1] + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color}>
        {text}
      </text>
    </g>
  );
};

const Score: React.FC<{ x: number; y: number; start: number; g: number; p: number; size?: number; ahead?: boolean }> = ({ x, y, start, g, p, size = 76, ahead = false }) => {
  const col = g > p ? GRN : p > g ? VIO : MUTED;
  return (
    <FB x={x} y={y} start={start}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ background: '#fff', borderRadius: 36, padding: '8px 36px', fontSize: size, fontWeight: 900, border: `6px solid ${col}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ color: GRN, fontSize: size * 0.5 }}>GREEN </span>
          <span style={{ color: GRN }}>{g}</span> – <span style={{ color: VIO }}>{p}</span>
          <span style={{ color: VIO, fontSize: size * 0.5 }}> PURPLE</span>
        </div>
        {ahead && (
          <div style={{ background: col, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap' }}>{g > p ? 'Green ahead' : p > g ? 'Purple ahead' : 'tie'}</div>
        )}
      </div>
    </FB>
  );
};

/** Row of R/U arrow glyphs for a word. */
const Word: React.FC<{ w: string; size?: number }> = ({ w, size = 44 }) => (
  <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
    {w.split('').map((c, i) => (
      <Glyph key={i} ch={c as 'R' | 'U'} size={size} />
    ))}
  </span>
);
const SidePill: React.FC<{ x: number; y: number; start: number; above: boolean; label?: string }> = ({ x, y, start, above, label }) => (
  <Chip x={x} y={y} start={start} color={above ? VIO : GRN} size={30} pad="0 22px" style={{}}>
    {label ?? (above ? 'above' : 'below')}
  </Chip>
);

/** The two separate groups: LOW "never above" and HIGH "never below", each in its own circle. */
const MA: Lt = { X0: 1040, Y0: 560, u: 70 };
const MB: Lt = { X0: 1516, Y0: 560, u: 70 };
const MissPair: React.FC<{ aAt: number; bAt: number; circAt: number; titles?: boolean; end?: number }> = ({ aAt, bAt, circAt, titles = true, end }) => {
  const f = useCurrentFrame();
  const fade = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  const lo = walk(LOW);
  const hi = walk(HIGH);
  const circ = ease(f, circAt, 14);
  return (
    <>
      <Stage>
        <g opacity={ease(f, aAt, 10) * fade}>
          <Grid L={MA} nums={false} lbl={0} dot={5} />
          <Poly L={MA} pts={lo} prog={ease(f, aAt + 4, 40)} w={9} />
        </g>
        <g opacity={ease(f, bAt, 10) * fade}>
          <Grid L={MB} nums={false} lbl={0} dot={5} />
          <Poly L={MB} pts={hi} prog={ease(f, bAt + 4, 40)} w={9} />
        </g>
        <circle cx={1180} cy={420} r={212} fill="none" stroke={GRN} strokeWidth={8} strokeDasharray="18 12" opacity={circ * fade} />
        <circle cx={1656} cy={420} r={212} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="18 12" opacity={circ * fade} />
      </Stage>
      {titles && (
        <>
          <Txt x={1040} y={118} start={aAt} end={end} size={46} color={GRN}>
            never above
          </Txt>
          <Txt x={1516} y={118} start={bAt} end={end} size={46} color={VIO}>
            never below
          </Txt>
        </>
      )}
    </>
  );
};

const QWORDS = {
  in: ['RRRU', 'RRUR', 'RURR', 'URRR'],
  out: ['RUUU', 'URUU', 'UURU', 'UUUR'],
  mid: ['RRUU', 'RURU', 'RUUR', 'URRU', 'URUR', 'UURR'],
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pts = walk(GOOD);
  const t0 = at(scene, 0, 0.05);
  const t1 = at(scene, 0, 0.95);
  const k = interpolate(f, [t0, t1], [0, 8], clamp);
  const n = Math.min(8, Math.floor(k + 0.02));
  const [g, p] = pts[n];
  return (
    <>
      <Stage>
        <Grid axes={ease(f, 20, 10)} />
        <Poly pts={pts} prog={k / 8} />
        <Walker at={posAt(pts, k)} />
        <Ring p={[0, 0]} color={GRN} r={30} />
        <Ring p={[4, 4]} color={GRN} r={30} o={ease(f, t1 - 10, 8)} />
      </Stage>
      <Score x={HX} y={200} start={0} g={g} p={p} ahead />
      <FB x={HX} y={400} start={at(scene, 1, 0.1)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <span style={{ fontSize: 220, fontWeight: 900, color: VIO, transform: `scale(${1 + 0.08 * bump(f, at(scene, 1, 0.1), 30)})`, display: 'inline-block' }}>?</span>
          <span style={{ fontSize: 66, fontWeight: 900, color: C.ink }}>scoring orders</span>
        </div>
      </FB>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = [s(0, 0.3), s(1, 0.1), s(2, 0.35), s(3, 0.1)];
  const cs = cues(scene, 4, ['fourteen', 'twenty-eight', 'forty-two', 'fifty-six', 'seventy'], 0);
  return (
    <>
      <Stage>
        <Grid ta={ease(f, s(2, 0.1), 16)} tb={ease(f, s(3, 0.05), 16)} />
        <Ring p={[0, 0]} color={GRN} r={30 + 8 * bump(f, m[0], 24)} o={ease(f, m[0], 8)} />
        <Ring p={[4, 4]} color={GRN} r={30 + 8 * bump(f, m[0] + 20, 24)} o={ease(f, m[0] + 20, 8)} />
        <PLbl p={[0, 0]} text="(0, 0)" dx={20} dy={-36} o={ease(f, m[0], 8)} size={38} />
        <PLbl p={[4, 4]} text="(4, 4)" dx={-20} dy={-44} anchor="end" o={ease(f, m[0] + 20, 8)} size={38} />
        <LArr a={[0, 0]} b={[1, 0]} color={GRN} start={s(1, 0.25)} w={11} gap={20} />
        <LArr a={[0, 0]} b={[0, 1]} color={VIO} start={s(1, 0.55)} w={11} gap={20} />
      </Stage>
      <QCard x={HX} y={130} w={900} m={m} />
      <Chip x={HX} y={640} start={s(1, 0.25)} end={s(2, 0)} color={GRN} size={44}>
        <Glyph ch="R" size={52} /> 1 unit right
      </Chip>
      <Chip x={HX + 440} y={640} start={s(1, 0.55)} end={s(2, 0)} color={VIO} size={44}>
        <Glyph ch="U" size={52} /> 1 unit up
      </Chip>
      <Choices x={HX} y={470} start={0} wrapW={900} marks={cs} markEnd={s(4, 0.97)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const lab = cues(scene, 2, ['below the line', 'above it', 'on the line'], 0);
  const lo = walk(LOW);
  const LM: Lt = { X0: 1240, Y0: 760, u: 85 };
  return (
    <>
      <Stage>
        <Grid axes={ease(f, s(1, 0.1), 10)} lbl={0} />
        {f < s(3, 0) && <Poly pts={walk('R')} prog={ease(f, s(1, 0.35), 14)} w={14} />}
        {f < s(3, 0) && <Poly pts={walk('U')} prog={ease(f, s(1, 0.65), 14)} w={14} />}
        <GLbl p={[2.9, 0.55]} text="Green ahead" color={GRN} o={ease(f, lab[0], 8) * fadeTo(f, s(3, 0), 0, 8)} />
        <GLbl p={[1.05, 3.45]} text="Purple ahead" color={VIO} o={ease(f, lab[1], 8) * fadeTo(f, s(3, 0), 0, 8)} />
        <GLbl p={[2, 2]} text="tie" color="#475569" size={36} o={ease(f, lab[2], 8) * fadeTo(f, s(3, 0), 0, 8)} />
        <Poly pts={walk(GOOD)} prog={ease(f, s(3, 0.1), 60)} w={14} />
        <g opacity={ease(f, s(3, 0.5), 10)}>
          <Grid L={LM} nx={4} ny={4} nums={false} lbl={0} dot={5} ta={1} tb={1} />
          <Poly L={LM} pts={lo} w={9} />
          <XMark x={px(LM, 4, 4)[0] - 10} y={px(LM, 4, 4)[1] - 10} at={s(3, 0.55)} r={30} />
        </g>
      </Stage>
      <Txt x={HX} y={130} start={s(0, 0.1)} size={56} color={MUTED}>
        Hello!
      </Txt>
      <Chip x={HX} y={130} start={s(1, 0.2)} color={GRN} size={46}>
        <Glyph ch="R" size={52} /> = goal for Green
      </Chip>
      <Chip x={HX} y={230} start={s(1, 0.55)} color={VIO} size={46}>
        <Glyph ch="U" size={52} /> = goal for Purple
      </Chip>
      <Tick x={820} y={165} start={s(3, 0.6)} />
      <Txt x={1130} y={810} start={s(3, 0.55)} size={40} color={RED}>
        only one side
      </Txt>
    </>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Grid ta={0} tb={0} />
    </Stage>
    <Card x={HX} y={130} w={880} start={4} color={VIO} size={38}>
      How many paths from (0, 0) to (4, 4) have a point above y = x and a point below it?
    </Card>
    <Choices x={HX} y={300} start={4} wrapW={900} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1430px 640px' }}>
      <Countdown scene={scene} seconds={5} x={1430} y={640} tick={TICK} />
    </div>
  </>
);

// ---------- sol1-all ----------
const AllBadge: React.FC<{ start: number }> = ({ start }) => (
  <Chip x={HX} y={40} start={start} color={VIO} size={42}>
    All paths: 70
  </Chip>
);
const Boxes: React.FC<{ x: number; y: number; n: number; word: string; times: number[]; size?: number; gap?: number; w?: number }> = ({ x, y, n, word, times, size = 64, gap = 8, w = 100 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {Array.from({ length: n }, (_, i) => {
        const on = f >= times[i];
        return (
          <div key={i} style={{ width: w, height: 100, borderRadius: 18, border: `5px solid ${on ? (word[i] === 'U' ? VIO : GRN) : C.line}`, background: on ? (word[i] === 'U' ? 'rgba(123,97,255,0.12)' : 'rgba(12,194,129,0.12)') : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: '#aab2c0' }}>
            {on ? <Glyph ch={word[i] as 'R' | 'U'} size={size} /> : i + 1}
          </div>
        );
      })}
    </div>
  );
};

const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const a = s(1, 0.2);
  const b = s(1, 0.92);
  const k = interpolate(f, [a, b], [0, 8], clamp);
  const pts = walk(GOOD);
  const times = Array.from({ length: 8 }, (_, i) => a + ((i + 0.6) / 8) * (b - a));
  const rev = cue(scene, 3, 'seventy', 0);
  return (
    <>
      <Stage>
        <Grid />
        <Poly pts={pts} prog={k / 8} color={(p, q) => (q[1] > p[1] ? VIO : GRN)} />
        {k > 0 && k < 8 && <Walker at={posAt(pts, k)} />}
      </Stage>
      <Card x={HX} y={120} w={880} start={s(0, 0.2)} color={VIO} size={44}>
        Count the opposite: paths that miss a side
      </Card>
      <Boxes x={HX} y={360} n={8} word={GOOD} times={times} />
      <FB x={HX} y={500} start={s(2, 0.05)} end={rev}>
        <Tex tex="\dfrac{8\cdot7\cdot6\cdot5}{4\cdot3\cdot2\cdot1}=\,?" size={70} />
      </FB>
      <FB x={HX} y={500} start={rev}>
        <Tex tex="\dfrac{8\cdot7\cdot6\cdot5}{4\cdot3\cdot2\cdot1}=70" size={70} />
      </FB>
      <Txt x={HX + 610} y={510} start={s(2, 0.1)} size={36} color={GRN} w={290} wrap>
        top: the picks
      </Txt>
      <Txt x={HX + 610} y={580} start={s(2, 0.65)} size={36} color={VIO} w={290} wrap>
        bottom: same 4 picks, other order
      </Txt>
      <AllBadge start={rev + 8} />
    </>
  );
};

// ---------- sol1-miss ----------
const SolMiss: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const dEnd = s(1, 0.6);
  const dk = ease(f, s(1, 0.3), 40);
  const e = px(LS, 4, 4);
  const o = px(LS, 0, 0);
  const l3 = s(2, 0.15);
  return (
    <>
      <Stage>
        <Grid />
        {/* L2: a walker tries to stay on the line */}
        <g opacity={fadeTo(f, l3, 0, 8)}>
          <line x1={o[0]} y1={o[1]} x2={o[0] + (e[0] - o[0]) * dk} y2={o[1] + (e[1] - o[1]) * dk} stroke={RED} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" opacity={f < s(1, 0.3) ? 0 : 1} />
          {f >= s(1, 0.3) && <Walker at={[4 * dk, 4 * dk]} />}
        </g>
        <GLbl p={[2, 2]} text="?" color={RED} o={ease(f, dEnd, 8) * fadeTo(f, l3, 0, 8)} size={46} />
        {/* L3: the only first steps */}
        <LArr a={[0, 0]} b={[1, 0]} color={GRN} start={l3} w={12} gap={20} />
        <LArr a={[0, 0]} b={[0, 1]} color={VIO} start={l3 + 14} w={12} gap={20} />
        <PopRing p={[1, 0]} a={l3 + 12} color={GRN} r={30} w={9} />
        <PopRing p={[0, 1]} a={l3 + 26} color={VIO} r={30} w={9} />
      </Stage>
      <MissPair aAt={s(0, 0.12)} bAt={cue(scene, 0, 'others', 0)} circAt={s(2, 0.45)} />
      <Chip x={1330} y={700} start={s(2, 0.7)} color={RED} size={44}>
        no path in both
      </Chip>
      <AllBadge start={-5} />
    </>
  );
};

// ---------- sol1-table ----------
const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const times: Record<string, number> = {};
  times['0,0'] = s(0, 0.6);
  const ones = cue(scene, 2, 'bottom row', 0);
  for (let x = 1; x <= 4; x++) times[`${x},0`] = ones + x * 6;
  const r1 = cue(scene, 2, 'next row', 0);
  for (let x = 1; x <= 4; x++) times[`${x},1`] = r1 + (x - 1) * 12;
  const c3 = cues(scene, 3, ['two', 'five', 'nine', 'five and fourteen'], 0);
  times['2,2'] = c3[0];
  times['3,2'] = c3[1];
  times['4,2'] = c3[2];
  times['3,3'] = c3[3] + 4;
  times['4,3'] = cue(scene, 3, 'fourteen', 0);
  times['4,4'] = cue(scene, 4, 'copies', 0);
  const blockAt = cue(scene, 1, 'blocked', 0);
  const blocked: Pt[] = [];
  for (let y = 1; y <= 4; y++) for (let x = 0; x < y; x++) blocked.push([x, y]);
  const lowO = fadeTo(f, s(1, 0), 0.0, 10) * 0.5;
  const rule = s(1, 0.05);
  return (
    <>
      <Stage>
        <Grid ta={0.5} numDy={72} />
        <Poly pts={walk(LOW)} prog={ease(f, s(0, 0.1), 60)} w={13} o={lowO} />
        <g opacity={ease(f, rule, 10) * fadeTo(f, s(2, 0), 0, 10)}>
          <LArr a={[2, 2]} b={[3, 2]} color={C.blue} start={rule + 4} gap={24} w={13} />
          <LArr a={[3, 1]} b={[3, 2]} color={C.blue} start={rule + 18} gap={24} w={13} />
          <Tag p={[3, 2]} v="?" at={rule} color={VIO} ring={VIO} />
          <PLbl p={[2, 2]} text="left" dx={-30} dy={-44} color={C.blue} size={38} anchor="middle" o={ease(f, rule + 4, 8)} />
          <PLbl p={[3, 1]} text="below" dx={62} dy={44} color={C.blue} size={38} anchor="start" o={ease(f, rule + 18, 8)} />
        </g>
        {blocked.map(([x, y], i) => {
          const c = px(LS, x, y);
          const o = ease(f, blockAt + i * 2, 8);
          return (
            <path key={i} d={`M${c[0] - 15} ${c[1] - 15} L${c[0] + 15} ${c[1] + 15} M${c[0] + 15} ${c[1] - 15} L${c[0] - 15} ${c[1] + 15}`} stroke="#9aa5b1" strokeWidth={7} strokeLinecap="round" opacity={o} />
          );
        })}
        {Object.keys(times).map((k) => {
          const [x, y] = k.split(',').map(Number);
          return <Tag key={k} p={[x, y]} v={tbl(x, y)} at={times[k]} color={y === 0 ? GRN : C.ink} ring={k === '4,3' || k === '4,4' ? AMB : undefined} grow={k === '4,3' ? bump(f, times[k], 26) : 0} />;
        })}
        <LArr a={[4, 3]} b={[4, 4]} color={AMB} start={cue(scene, 4, 'copies', 0) - 8} gap={26} w={13} />
      </Stage>
      <AllBadge start={-5} />
      <Card x={HX} y={120} w={880} start={s(1, 0.1)} color={C.blue} size={50}>
        number = left + below
      </Card>
      <FB x={HX} y={290} start={s(3, 0.15)}>
        <Tex tex="2+3=5" size={64} />
      </FB>
      <FB x={HX} y={370} start={s(3, 0.35)}>
        <Tex tex="5+4=9" size={64} />
      </FB>
      <FB x={HX} y={450} start={times['4,3'] - 6}>
        <Tex tex="5+9=14" size={64} />
      </FB>
      <Chip x={HX} y={580} start={cue(scene, 4, 'So fourteen', 0)} color={GRN} size={54}>
        never above: 14
      </Chip>
    </>
  );
};

// ---------- sol1-answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const k = ease(f, s(0, 0.4), 40);
  const lo = walk(LOW).map((p) => swap(p, k));
  const col = k < 0.5 ? GRN : VIO;
  const rev = cue(scene, 3, 'forty-two', 0);
  return (
    <>
      <Stage>
        <Grid />
        <Poly pts={lo} prog={ease(f, 2, 30)} w={14} color={col} />
        <Ring p={[4, 4]} color={GRN} r={30} />
      </Stage>
      <AllBadge start={-5} />
      <FB x={HX} y={120} start={s(0, 0.45)}>
        <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
          <Chip x={0} y={0} start={s(0, 0.45)} color={GRN} size={44} style={{ position: 'relative', left: 0, top: 0 }}>
            <Glyph ch="R" size={48} /> becomes <Glyph ch="U" size={48} />
          </Chip>
          <Chip x={0} y={0} start={s(0, 0.6)} color={VIO} size={44} style={{ position: 'relative', left: 0, top: 0 }}>
            <Glyph ch="U" size={48} /> becomes <Glyph ch="R" size={48} />
          </Chip>
        </div>
      </FB>
      <Card x={HX} y={260} w={880} start={s(0, 0.3)} color={GRN} size={44}>
        never above: 14
      </Card>
      <Card x={HX} y={375} w={880} start={s(1, 0.15)} color={VIO} size={44}>
        never below: 14
      </Card>
      <FB x={HX} y={495} start={s(2, 0.1)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Tex tex="14+14=28" size={66} />
          <span style={{ fontSize: 44, fontWeight: 900, color: RED }}>miss a side</span>
        </div>
      </FB>
      <FB x={HX} y={590} start={s(3, 0.05)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Tex tex="70-28=" size={76} />
          <div style={{ visibility: f >= rev ? 'visible' : 'hidden', background: C.green, color: '#fff', borderRadius: 24, padding: '0 28px', fontSize: 80, fontWeight: 900, transform: `scale(${pop(f, rev)})` }}>42</div>
          {f < rev && <span style={{ fontSize: 76, fontWeight: 900, color: VIO }}>?</span>}
        </div>
      </FB>
      <FB x={HX} y={740} start={rev + 12}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 58, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>Answer: C · 42</div>
      </FB>
      <Confetti x={1420} y={420} start={rev} seed={7} />
      <Chime at={s(3, 0.88)} />
    </>
  );
};

// ---------- sol2-half ----------
const HALF: Pt[] = [[0, 4], [1, 3], [2, 2], [3, 1], [4, 0]];
const SolHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const k = interpolate(f, [s(0, 0.3), s(0, 0.78)], [0, 4], clamp);
  const gp = walk('RRUU');
  const a = px(LS, 0, 4);
  const b = px(LS, 4, 0);
  const band = ease(f, s(1, 0.15), 30);
  const stamp = pop(f, s(0, 0.82));
  const lit = cues(scene, 1, ['five dots'], 0)[0];
  return (
    <>
      <Stage>
        <Grid axes={1} />
        <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * band} y2={a[1] + (b[1] - a[1]) * band} stroke={AMB} strokeWidth={8} strokeDasharray="2 18" strokeLinecap="round" />
        {HALF.map((p, i) => (
          <PopRing key={i} p={p} a={s(1, 0.2 + i * 0.12)} r={30} w={9} />
        ))}
        {f < s(1, 0) + 1 || true ? <Poly pts={gp} prog={k / 4} w={14} o={fadeTo(f, s(1, 0.5), 0, 10)} /> : null}
        {k < 4 && k > 0 && <Walker at={posAt(gp, k)} o={fadeTo(f, s(1, 0.5), 0, 10)} />}
        <Poly pts={walk('RRRRUUUU')} prog={ease(f, s(2, 0.05), 80)} w={14} o={fadeTo(f, s(3, 0), 0, 10)} />
        <Poly pts={walk('UUUURRRR')} prog={ease(f, s(3, 0.05), 80)} w={14} />
        <Tag p={[4, 0]} v={0} at={s(2, 0.45)} color={RED} ring={RED} />
        <Tag p={[0, 4]} v={0} at={s(3, 0.4)} color={RED} ring={RED} />
        <Ring p={[2, 2]} color={AMB} r={34} o={ease(f, s(0, 0.78), 6) * fadeTo(f, lit, 0, 8)} />
      </Stage>
      <FB x={HX + 20} y={150} start={s(0, 0.8)}>
        <div style={{ border: `8px solid ${AMB}`, color: AMB, borderRadius: 24, padding: '4px 36px', fontSize: 80, fontWeight: 900, transform: `rotate(-5deg) scale(${stamp})` }}>halftime</div>
      </FB>
      <Txt x={HX} y={330} start={s(0, 0.82)} size={46} color={MUTED}>
        after 4 steps
      </Txt>
      <Chip x={HX} y={410} start={s(1, 0.15)} color={AMB} size={46}>
        4 goals so far
      </Chip>
      <Card x={HX} y={520} w={880} start={s(2, 0.3)} color={RED} size={42}>
        never above: not a good path
      </Card>
      <Chip x={HX} y={720} start={s(3, 0.55)} color={RED} size={46}>
        both corners: 0 good paths
      </Chip>
    </>
  );
};

// ---------- sol2-side ----------
const SolSide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const inW = QWORDS.in;
  const outW = QWORDS.out;
  const rowY = (i: number) => 190 + i * 62;
  const XB = HX + 470;
  const mk = (i: number, side: 'in' | 'out') => (side === 'in' ? s(3, 0.08 + i * 0.1) : s(3, 0.55 + i * 0.1));
  const rev7 = cue(scene, 4, 'leaves', 0);
  return (
    <>
      <Stage>
        <Grid />
        <Ring p={[3, 1]} color={f >= s(2, 0) ? GRN : AMB} r={36} w={10} o={ease(f, 4, 8)} />
        <Poly pts={walk('URRR')} prog={ease(f, s(3, 0.1), 30)} w={13} o={fadeTo(f, s(3, 0.5), 0, 10)} />
        <Poly pts={walk('UUUR', [3, 1])} prog={ease(f, s(3, 0.58), 30)} w={13} o={fadeTo(f, s(4, 0), 0, 10)} />
        <Tag p={[3, 1]} v={7} at={rev7} color={C.green} ring={C.green} grow={bump(f, rev7, 24)} />
        <Tag p={[1, 3]} v={7} at={s(5, 0.6)} color={C.green} ring={C.green} grow={bump(f, s(5, 0.6), 24)} />
      </Stage>
      <Txt x={HX} y={125} start={s(0, 0.1)} size={42} color={GRN}>
        4 ways in
      </Txt>
      <Txt x={XB} y={125} start={s(1, 0.05)} size={42} color={VIO}>
        4 ways out
      </Txt>
      {inW.map((w, i) => (
        <FB key={w} x={HX} y={rowY(i)} start={s(0, 0.35 + i * 0.14)}>
          <Word w={w} />
        </FB>
      ))}
      {outW.map((w, i) => (
        <FB key={w} x={XB} y={rowY(i)} start={s(1, 0.1 + i * 0.12)}>
          <Word w={w} />
        </FB>
      ))}
      {inW.map((w, i) => (
        <SidePill key={w} x={HX + 235} y={rowY(i) - 16} start={mk(i, 'in')} above={i === 3} />
      ))}
      {outW.map((w, i) => (
        <SidePill key={w} x={XB + 235} y={rowY(i) - 16} start={mk(i, 'out')} above={i === 3} />
      ))}
      <FB x={HX} y={470} start={s(1, 0.7)}>
        <Tex tex="4\times4=16" size={66} />
      </FB>
      <Chip x={XB} y={470} start={s(1, 0.3)} color={MUTED} size={38}>
        symmetry: in ⇄ out
      </Chip>
      <Chip x={HX} y={590} start={s(2, 0.15)} end={s(4, 0)} color={GRN} size={44}>
        (3, 1) is already below ✓
      </Chip>
      <Card x={HX} y={680} w={880} start={s(2, 0.55)} end={s(4, 0)} color={RED} size={42}>
        a miss = never goes above
      </Card>
      <FB x={HX} y={590} start={s(4, 0.1)}>
        <Tex tex="3\times3=9" size={70} />
      </FB>
      <FB x={HX} y={690} start={cue(scene, 4, 'sixteen', 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tex tex="16-9=" size={70} />
          <div style={{ visibility: f >= rev7 ? 'visible' : 'hidden', background: C.green, color: '#fff', borderRadius: 22, padding: '0 26px', fontSize: 70, fontWeight: 900 }}>7</div>
        </div>
      </FB>
    </>
  );
};

// ---------- sol2-middle ----------
const SolMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const W = QWORDS.mid;
  const rowY = (i: number) => 190 + i * 58;
  const XB = HX + 540;
  const r28 = cue(scene, 2, 'leaves', 0);
  return (
    <>
      <Stage>
        <Grid />
        <Poly pts={walk('RRUU')} prog={ease(f, s(1, 0.1), 30)} w={13} o={fadeTo(f, s(2, 0), 0, 10)} />
        <Poly pts={walk('UURR')} prog={ease(f, s(2, 0.05), 30)} w={13} o={fadeTo(f, r28, 0, 10)} />
        <Ring p={[2, 2]} color={AMB} r={36} w={10} o={ease(f, 4, 8)} />
        <Tag p={[3, 1]} v={7} at={-30} color={C.green} ring={C.green} />
        <Tag p={[1, 3]} v={7} at={-30} color={C.green} ring={C.green} />
        <Tag p={[2, 2]} v={28} at={r28} color={C.green} ring={C.green} grow={bump(f, r28, 24)} />
      </Stage>
      <Txt x={HX} y={125} start={s(0, 0.05)} size={42} color={MUTED}>
        6 ways in (and 6 out)
      </Txt>
      {W.map((w, i) => (
        <FB key={w} x={HX} y={rowY(i)} start={s(0, 0.15 + i * 0.07)}>
          <Word w={w} />
        </FB>
      ))}
      {[0, 1].map((i) => (
        <Chip key={i} x={HX + 245} y={rowY(i) - 16} start={s(1, 0.2 + i * 0.1)} color={GRN} size={30} pad="0 20px">
          never above
        </Chip>
      ))}
      {[4, 5].map((i) => (
        <Chip key={i} x={HX + 245} y={rowY(i) - 16} start={s(2, 0.1 + (i - 4) * 0.1)} color={VIO} size={30} pad="0 20px">
          never below
        </Chip>
      ))}
      <FB x={XB} y={190} start={s(0, 0.6)}>
        <Tex tex="6\times6=36" size={54} />
      </FB>
      <FB x={XB} y={270} start={s(1, 0.5)}>
        <Tex tex="2\times2=4" size={54} color={GRN} />
      </FB>
      <FB x={XB} y={350} start={s(2, 0.3)}>
        <Tex tex="2\times2=4" size={54} color={VIO} />
      </FB>
      <FB x={XB} y={440} start={cue(scene, 2, 'thirty-six', 0)}>
        <Tex tex="36-8=28" size={54} />
      </FB>
      <FB x={HX} y={590} start={s(3, 0.05)}>
        <Tex tex="7+28+7=42" size={76} />
      </FB>
      <Card x={HX} y={690} w={430} start={s(4, 0.1)} color={GRN} size={34}>
        subtract from 70: fast
      </Card>
      <Card x={HX + 450} y={690} w={430} start={s(4, 0.55)} color={AMB} size={34}>
        halftime: a check
      </Card>
      <Chime at={s(3, 0.88)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const st = [s(0, 0.05), s(1, 0), s(2, 0), s(3, 0)];
  const lo = walk(LOW);
  const hi = walk(HIGH);
  const go = walk(GOOD);
  const cur = f >= st[3] ? 3 : f >= st[2] ? 2 : f >= st[1] ? 1 : 0;
  const lowO = cur === 0 || cur === 1 || cur === 3 ? 1 : 0.22;
  const highO = cur === 0 ? 0 : 1;
  return (
    <>
      <Stage>
        <Grid />
        <Poly pts={lo} prog={ease(f, st[0] + 4, 40)} w={13} o={lowO} />
        <Poly pts={hi} prog={ease(f, st[1] + 4, 40)} w={13} o={highO} />
        {cur === 3 && <Poly pts={go} prog={ease(f, st[3] + 6, 40)} w={13} />}
        {cur === 2 && <XMark x={px(LS, 3, 2)[0] + 40} y={px(LS, 3, 2)[1] + 40} at={st[2] + 8} r={30} />}
        {cur >= 1 && cur !== 2 && (
          <g transform={`translate(880 470)`} opacity={cur === 1 ? ease(f, st[1] + 30, 10) : 0}>
            <path d="M-34 -30 H34 L28 44 H-28 Z M-44 -34 H44 M-14 -50 H14" stroke={RED} strokeWidth={8} fill="rgba(239,67,67,0.12)" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        )}
      </Stage>
      <TrapCard y={110} start={st[0]} letter="A" title="14" sub="only the paths that never go above" />
      <TrapCard y={290} start={st[1]} letter="B" title="14 + 14 = 28" sub="these are the misses themselves" />
      <TrapCard y={470} start={st[2]} letter="D" title="70 − 14 = 56" sub="never below was not removed" />
      <TrapCard y={650} start={st[3]} letter="E" title="70" sub="every path, no rule at all" />
    </>
  );
};

// ---------- variant ----------
const LV: Lt = { X0: 210, Y0: 740, u: 150 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const ta = ease(f, s(1, 0.1), 14);
  const tb = ease(f, s(1, 0.55), 14);
  return (
    <>
      <Stage>
        <Grid L={LV} nx={4} ny={3} ta={ta} tb={tb} />
        <Ring L={LV} p={[0, 0]} color={GRN} r={30} o={ease(f, 6, 8)} />
        <Ring L={LV} p={[4, 3]} color={GRN} r={30} o={ease(f, s(0, 0.2), 8)} />
        <PLbl L={LV} p={[4, 3]} text="finish" dx={0} dy={56} anchor="middle" size={36} o={ease(f, s(0, 0.2), 8)} />
      </Stage>
      <Card x={HX} y={120} w={880} start={4} color={VIO} size={36}>
        A path goes from (0, 0) to (4, 3). Each step goes 1 unit right or 1 unit up. How many paths have at least one point above y = x and at least one point below it?
      </Card>
      <Score x={HX} y={480} start={s(0, 0.2)} g={4} p={3} size={64} />
      <FB x={HX} y={620} start={s(2, 0.15)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 62, height: 62, borderRadius: 14, border: `6px solid ${VIO}`, background: '#fff' }} />
          <span style={{ fontSize: 50, fontWeight: 900, color: VIO }}>miss above?</span>
        </div>
      </FB>
      <FB x={HX} y={710} start={s(2, 0.55)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 62, height: 62, borderRadius: 14, border: `6px solid ${GRN}`, background: '#fff' }} />
          <span style={{ fontSize: 50, fontWeight: 900, color: GRN }}>miss below?</span>
        </div>
      </FB>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Grid L={LV} nx={4} ny={3} ta={0} tb={0} />
      <Ring L={LV} p={[4, 3]} color={GRN} r={30} />
    </Stage>
    <Card x={HX} y={130} w={880} start={4} color={VIO} size={38}>
      From (0, 0) to (4, 3): how many paths have a point above y = x and a point below it?
    </Card>
    <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const a = s(0, 0.05);
  const b = s(0, 0.6);
  const word = 'RRUURUR';
  const times = Array.from({ length: 7 }, (_, i) => a + ((i + 0.6) / 7) * (b - a));
  const r35 = cue(scene, 0, 'thirty-five', 0);
  const tAt = s(2, 0.25);
  const t14 = cue(scene, 2, 'fourteen', 0);
  const rev = cue(scene, 3, 'twenty-one', 0);
  const rows: [number, number][] = [];
  for (let y = 0; y <= 3; y++) for (let x = y; x <= 4; x++) if (!(x === 4 && y === 3)) rows.push([x, y]);
  return (
    <>
      <Stage>
        <Grid L={LV} nx={4} ny={3} numDy={72} />
        <Ring L={LV} p={[4, 3]} color={AMB} r={38} w={10} o={ease(f, s(1, 0.1), 8)} />
        {rows.map(([x, y], i) => (
          <Tag key={`${x},${y}`} L={LV} p={[x, y]} v={tbl(x, y)} at={tAt + i * 3} color={y === 0 ? GRN : C.ink} />
        ))}
        <Tag L={LV} p={[4, 3]} v={14} at={t14} ring={AMB} grow={bump(f, t14, 26)} />
      </Stage>
      <Boxes x={HX} y={140} n={7} word={word} times={times} w={110} size={60} gap={10} />
      <FB x={HX} y={290} start={s(0, 0.5)} end={r35}>
        <Tex tex="\dfrac{7\cdot6\cdot5}{3\cdot2\cdot1}=\,?" size={66} />
      </FB>
      <FB x={HX} y={290} start={r35}>
        <Tex tex="\dfrac{7\cdot6\cdot5}{3\cdot2\cdot1}=35" size={66} />
      </FB>
      <Chip x={HX} y={470} start={s(1, 0.5)} color={GRN} size={44}>
        finish is below: never below = 0
      </Chip>
      <Chip x={HX} y={570} start={t14} color={AMB} size={44}>
        never above: 14
      </Chip>
      <FB x={HX} y={680} start={s(3, 0.05)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Tex tex="35-14=" size={76} />
          <div style={{ visibility: f >= rev ? 'visible' : 'hidden', background: C.green, color: '#fff', borderRadius: 24, padding: '0 28px', fontSize: 80, fontWeight: 900, transform: `scale(${pop(f, rev)})` }}>21</div>
        </div>
      </FB>
      <Chime at={s(3, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const c1 = s(1, 0);
  return (
    <>
      <Stage>
        <Grid />
        <Poly pts={walk(GOOD)} prog={ease(f, s(0, 0.2), 60)} w={14} />
      </Stage>
      <Card x={HX} y={160} w={880} start={s(0, 0.15)} end={c1} color={VIO} size={50}>
        both sides = all − misses
      </Card>
      <FB x={HX} y={320} start={s(0, 0.5)} end={c1}>
        <Tex tex="70-14-14=42" size={86} />
      </FB>
      <MissPair aAt={c1 + 4} bAt={c1 + 10} circAt={c1 + 18} />
      <Txt x={HX} y={690} start={s(1, 0.3)} size={44} color={C.ink} w={880} wrap>
        Can one path miss both ways?
      </Txt>
      <Chip x={HX + 640} y={680} start={cue(scene, 1, 'none', 0)} color={RED} size={54}>
        no
      </Chip>
      <SignOff start={s(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-all': SolAll,
  'sol1-miss': SolMiss,
  'sol1-table': SolTable,
  'sol1-answer': SolAnswer,
  'sol2-half': SolHalf,
  'sol2-side': SolSide,
  'sol2-middle': SolMiddle,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: no numbers except the hook ----------
const LT: Lt = { X0: 80, Y0: 590, u: 125 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Who’s</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Ahead?</span>]}>
    <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
      <Grid L={LT} nums={false} lbl={0} dot={7} />
      <Poly L={LT} pts={walk(GOOD)} w={22} />
      <Ring L={LT} p={[0, 0]} color={C.ink} r={24} w={9} />
      <Ring L={LT} p={[4, 4]} color={C.ink} r={24} w={9} />
    </svg>
  </ThumbFrame>
);
