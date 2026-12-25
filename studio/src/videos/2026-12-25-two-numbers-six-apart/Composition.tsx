import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as L, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Check } from '../../lib/ui';

export const SLUG = '2026-12-25-two-numbers-six-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OK = C.primary; // works
const BAD = C.red; // out
const PC = C.violet; // p
const NEU = '#c9ced6';
const AMB = C.amber;

/** 0 before a, 1 between a and b, 0 after b (fades of 10 frames). */
const vis = (f: number, a: number, b = 1e9) => ease(f, a, 10) * (1 - ease(f, b, 10));

// ------------------------------------------------------------------ pieces
type St = { at: number; top?: string; big?: string; color?: string };

/** A rounded box (seat / chip): optional small line above a big value; states switch on frames; strike = red + slash. */
const Cell: React.FC<{
  x: number; y: number; w?: number; h?: number; st: St[]; strike?: number; pulse?: number; end?: number; dashed?: boolean;
  topSize?: number; bigSize?: number; z?: number;
}> = ({ x, y, w = 240, h = 170, st, strike, pulse, end, dashed, topSize = 44, bigSize = 64 }) => {
  const f = useCurrentFrame();
  const cur = [...st].reverse().find((s) => s.at <= f) ?? st[0];
  const struck = strike !== undefined && f >= strike;
  const col = struck ? BAD : cur.color ?? NEU;
  const sc = pulse !== undefined && f >= pulse && f < pulse + 24 ? 1 + 0.1 * Math.sin(((f - pulse) / 24) * Math.PI) : 1;
  const o = ease(f, st[0].at, 12) * (end !== undefined ? 1 - ease(f, end, 10) : 1);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - ease(f, st[0].at, 12)) * 20}px) scale(${sc})`, boxSizing: 'border-box', border: `6px ${dashed ? 'dashed' : 'solid'} ${col}`, borderRadius: 24, background: struck ? 'rgba(239,67,67,0.10)' : col === NEU ? '#fff' : `${col}22`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', color: struck ? BAD : C.ink, fontWeight: 800 }}>
      {cur.top !== undefined && <div style={{ fontSize: topSize, fontWeight: 800, color: struck ? BAD : C.muted, lineHeight: 1.1, marginBottom: 2 }}>{cur.top}</div>}
      {cur.big !== undefined && <Tex tex={cur.big} size={bigSize} color={struck ? BAD : cur.color && cur.color !== NEU ? cur.color : C.ink} />}
      {struck && (
        <svg width={w} height={h} style={{ position: 'absolute', left: -6, top: -6 }}>
          <line x1={w * 0.12} y1={h * 0.86} x2={w * 0.88} y2={h * (cur.top ? 0.42 : 0.18)} stroke={BAD} strokeWidth={5} strokeLinecap="round" opacity={0.85 * ease(f, strike!, 8)} />
        </svg>
      )}
    </div>
  );
};

/** Text card (white, soft shadow), fades up at `start`, out at `end`. */
const Note: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w = 900, start, end, color, size = 46, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? 1 - ease(f, end, 10) : 1);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, background: C.card, borderRadius: 22, padding: '12px 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.3, textAlign: align, boxSizing: 'border-box', ...(color ? { borderLeft: `10px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

/** One KaTeX row, fades in at `start`, out at `end`. */
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Red dashed "no seat" box. */
const NoSeat: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; tex?: string; label?: string }> = ({ x, y, w = 240, h = 120, start, end, tex, label = 'no seat' }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, boxSizing: 'border-box', border: `6px dashed ${BAD}`, borderRadius: 22, background: 'rgba(239,67,67,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: BAD, fontWeight: 900, fontSize: 44, whiteSpace: 'nowrap' }}>
      {tex && <Tex tex={tex} size={60} color={BAD} />}
      {label}
    </div>
  );
};

const FadeOut: React.FC<{ end: number; children: React.ReactNode }> = ({ end, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: 1 - ease(f, end, 10) }}>{children}</div>;
};

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', whiteSpace: 'nowrap', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

/** Three points on a line (true to scale, 100 px per unit) with gap brackets and a long "6 apart" bracket. */
const Gap: React.FC<{ y: number; xs: number[]; labels: string[]; gaps: string[]; start: number; longAt?: number; end?: number; compact?: boolean; total?: string }> = ({ y, xs, labels, gaps, start, longAt, end, compact, total = '6 apart' }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const lo = longAt ?? start;
  const bracket = (x1: number, x2: number, by: number, col: string, op: number) => (
    <div style={{ position: 'absolute', left: x1, top: by, width: x2 - x1, height: 22, boxSizing: 'border-box', borderLeft: `6px solid ${col}`, borderRight: `6px solid ${col}`, borderBottom: `6px solid ${col}`, opacity: op }} />
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: xs[0] - 60, top: y - 3, width: xs[2] - xs[0] + 120, height: 6, background: C.line }} />
      {xs.map((x, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: 14, background: i === 1 ? PC : OK }} />
          <div style={{ position: 'absolute', left: x - 100, top: y - (compact ? 88 : 100), width: 200, textAlign: 'center' }}>
            <Tex tex={labels[i]} size={56} color={i === 1 ? PC : C.ink} />
          </div>
        </div>
      ))}
      {[0, 1].map((i) => (
        <div key={i}>
          {bracket(xs[i], xs[i + 1], y + 28, C.muted, 1)}
          <div style={{ position: 'absolute', left: xs[i], width: xs[i + 1] - xs[i], top: y + 54, textAlign: 'center' }}>
            <Tex tex={gaps[i]} size={52} color={C.muted} />
          </div>
        </div>
      ))}
      <div style={{ opacity: ease(f, lo, 12) }}>
        {bracket(xs[0], xs[2], y + (compact ? 106 : 130), AMB, 1)}
        <div style={{ position: 'absolute', left: compact ? xs[2] + 24 : xs[0], width: compact ? 400 : xs[2] - xs[0], top: y + (compact ? 94 : 160), textAlign: compact ? 'left' : 'center', fontSize: 56, fontWeight: 900, color: AMB }}>{total}</div>
      </div>
    </div>
  );
};

const PChip: React.FC<{ x: number; y: number; p: string | number; start: number; color?: string; strike?: number; to?: { at: number; color: string }; end?: number }> = ({ x, y, p, start, color = PC, strike, to, end }) => (
  <Cell x={x} y={y} w={150} h={130} topSize={32} bigSize={54} strike={strike} end={end} st={[{ at: start, top: 'p', big: String(p), color }, ...(to ? [{ at: to.at, top: 'p', big: String(p), color: to.color }] : [])]} />
);

const CHOICES = ['6', '7', '8', '9', '10'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start) }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** The four-seat widget. vals: tex per seat; fill: frame each seat fills; cols: colour per seat. */
const SX = [300, 580, 860, 1140];
const SW = [240, 240, 240, 460];
const Seats: React.FC<{ y: number; start: number; vals: string[]; fill: number[]; colors?: string[]; end?: number; strikes?: (number | undefined)[]; to?: ({ at: number; big: string; color: string } | undefined)[]; pulse?: (number | undefined)[]; h?: number }> = ({ y, start, vals, fill, colors = [OK, OK, OK, OK], end, strikes = [], to = [], pulse = [], h = 170 }) => (
  <>
    {vals.map((v, i) => (
      <Cell key={i} x={SX[i]} y={y} w={SW[i]} h={h} end={end} strike={strikes[i]} pulse={pulse[i]} dashed={false} bigSize={i === 3 ? 52 : 64}
        st={[{ at: start, big: '?', color: NEU }, { at: fill[i], big: v, color: colors[i] }, ...(to[i] ? [{ at: to[i]!.at, big: to[i]!.big, color: to[i]!.color }] : [])]} />
    ))}
  </>
);

const Shape: React.FC<{ x: number; y: number; w: number; h?: number; start: number; tex: string; sub: string; ex: string; lit?: number; pulse?: number }> = ({ x, y, w, h = 190, start, tex, sub, ex, lit, pulse }) => {
  const f = useCurrentFrame();
  const l = lit !== undefined ? ease(f, lit, 12) : 0;
  const sc = pulse !== undefined && f >= pulse && f < pulse + 30 ? 1 + 0.06 * Math.sin(((f - pulse) / 30) * Math.PI) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', ...fadeUp(f, start), transform: `scale(${sc})`, border: `6px solid ${l > 0.5 ? OK : NEU}`, background: l > 0.5 ? `${OK}22` : '#fff', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '0 20px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={72} color={PC} />
      <div>
        <div style={{ fontSize: 40, fontWeight: 800 }}>{sub}</div>
        <div style={{ marginTop: 6 }}><Tex tex={ex} size={52} /></div>
      </div>
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; text: React.ReactNode }> = ({ x, y, w, size, text }) => (
  <Note x={x} y={y} w={w} start={0} size={size}>{text}</Note>
);

const MainQ = (scene: Scene, a = -1, b = -1, c = -1, d = -1) => (
  <>
    For how many <Hl on={a}>primes p {'<'} 200</Hl> does <Hl on={b}>(p + 4)(p − 2)</Hl> have <Hl on={c}>exactly 4 positive divisors</Hl>?
    {void [scene, d]}
  </>
);

// ------------------------------------------------------------------ scenes
const Intro: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 120, top: 190, width: 700, textAlign: 'center' }}><Tex tex="37{,}627" size={140} /></div>
    <div style={{ position: 'absolute', left: 1040, top: 190, width: 700, textAlign: 'center' }}><Tex tex="6" size={140} /></div>
    <Note x={290} y={395} w={360} start={L(scene, 0, 0.3)} align="center" size={48}>4 divisors</Note>
    <Note x={1210} y={395} w={360} start={L(scene, 0, 0.4)} align="center" size={48}>4 divisors</Note>
    {range(4).map((i) => <Cell key={i} x={150 + i * 172} y={510} w={150} h={130} st={[{ at: 0, big: '?', color: NEU }]} bigSize={64} />)}
    {range(4).map((i) => <Cell key={i} x={1070 + i * 172} y={510} w={150} h={130} st={[{ at: 0, big: '?', color: NEU }, { at: L(scene, 0, 0.62 + i * 0.08), big: ['1', '2', '3', '6'][i], color: OK }]} bigSize={64} />)}
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={150} w={1600} size={60} text={MainQ(scene, L(scene, 1, 0.15), L(scene, 1, 0.5), L(scene, 2, 0.45), L(scene, 2, 0.1))} />
    <ChoiceRow x={160} y={560} start={0} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const fills = [0.45, 0.6, 0.72, 0.85].map((t) => L(scene, 2, t));
  return (
    <>
      <TexRow x={380} y={165} tex="6 \to" start={L(scene, 0, 0.1)} size={80} />
      {range(4).map((i) => <Cell key={i} x={640 + i * 180} y={150} w={150} h={120} st={[{ at: L(scene, 0, 0.1), big: '?', color: NEU }, { at: L(scene, 0, 0.45 + i * 0.12), big: ['1', '2', '3', '6'][i], color: OK }]} />)}
      <PChip x={140} y={340} p={7} start={L(scene, 1, 0.1)} to={{ at: L(scene, 2, 0.85), color: OK }} />
      <TexRow x={340} y={360} tex="(7 + 4)(7 - 2) = 11 \times 5 = 55" start={L(scene, 1, 0.3)} size={68} />
      {range(4).map((i) => <Cell key={i} x={340 + i * 190} y={540} w={170} h={130} st={[{ at: L(scene, 2, 0.1), big: '?', color: NEU }, { at: fills[i], big: ['1', '5', '11', '55'][i], color: OK }]} />)}
      <Check x={1190} y={565} start={L(scene, 2, 0.85)}>7 works</Check>
      <Note x={340} y={730} w={900} start={L(scene, 2, 0.6)} size={44} color={PC}>goal: count the primes p that work</Note>
    </>
  );
};

const VarQ: React.FC<{ scene: Scene; w: number; size: number; x?: number; y?: number; hl?: boolean }> = ({ scene, w, size, x = 160, y = 150, hl = true }) => (
  <QCard x={x} y={y} w={w} size={size} text={<>For how many primes p with <Hl on={hl ? L(scene, 1, 0.3) : -1}>4 {'<'} p {'<'} 100</Hl> does <Hl on={hl ? L(scene, 0, 0.5) : -1}>(p + 2)(p − 4)</Hl> have exactly 4 positive divisors?</>} />
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1050} size={52} text={MainQ(scene)} />
    <ChoiceRow x={100} y={520} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

const SolSeats: SceneComponent = ({ scene }) => {
  const Y = 330;
  const fill = [L(scene, 1, 0.2), L(scene, 2, 0.15), L(scene, 2, 0.3), L(scene, 1, 0.5)];
  const l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  return (
    <>
      <Seats y={Y} start={L(scene, 0, 0.3)} vals={['1', 'p - 2', 'p + 4', '(p - 2)(p + 4)']} fill={fill} colors={[OK, PC, PC, OK]}
        to={[undefined, { at: L(scene, 5, 0.35), big: '1', color: BAD }, { at: L(scene, 5, 0.35), big: '7', color: OK }, { at: L(scene, 5, 0.35), big: '7', color: BAD }]} />
      <Note x={760} y={175} w={400} start={L(scene, 2, 0.7)} end={L(scene, 3, 0)} align="center" color={OK} size={46}>all full</Note>
      <Note x={420} y={175} w={1000} start={L(scene, 3, 0.1)} end={l4} color={C.blue} size={48}>all four must be different</Note>
      <PChip x={100} y={560} p={2} start={L(scene, 3, 0.45)} strike={L(scene, 4, 0.85)} />
      <PChip x={100} y={710} p={3} start={L(scene, 3, 0.65)} strike={L(scene, 5, 0.85)} />
      <TexRow x={340} y={565} tex="(2 + 4)(2 - 2) = 6 \times 0 = 0" start={L(scene, 4, 0.2)} end={l5} size={64} />
      <TexRow x={340} y={665} tex="0 \div 1 = 0,\; 0 \div 2 = 0,\; 0 \div 3 = 0,\; \ldots" start={L(scene, 4, 0.5)} end={l5} size={52} />
      <Note x={340} y={740} w={760} start={L(scene, 4, 0.7)} end={l5} color={BAD} size={46}>every one divides 0</Note>
      <TexRow x={340} y={565} tex="(3 + 4)(3 - 2) = 7 \times 1 = 7" start={L(scene, 5, 0.2)} size={64} />
      <Note x={340} y={680} w={1000} start={L(scene, 5, 0.45)} color={BAD} size={46}>p − 2 = 1 is not a new number</Note>
    </>
  );
};

const SolRule: SceneComponent = ({ scene }) => {
  const Y = 330;
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l6 = L(scene, 6, 0);
  const full = [L(scene, 0, 0), L(scene, 0, 0), L(scene, 0, 0), L(scene, 0, 0)];
  const gen = (s: number, e: number, pulse?: number) => <Seats y={Y} start={s} vals={['1', 'p - 2', 'p + 4', '(p - 2)(p + 4)']} fill={full.map(() => s)} colors={[OK, PC, PC, OK]} end={e} pulse={[undefined, undefined, pulse, undefined]} />;
  return (
    <>
      <TexRow x={120} y={160} tex="p \ge 5" start={L(scene, 0, 0.1)} end={l4} size={84} color={PC} />
      {gen(0, l1)}
      <NoSeat x={720} y={190} w={400} h={110} start={L(scene, 0, 0.5)} end={l1} label="no 5th seat" />
      {/* p = 17 */}
      <Seats y={Y} start={l1} end={l2} vals={['1', '15', '21', '315']} fill={[l1 + 4, L(scene, 1, 0.55), L(scene, 1, 0.65), l1 + 4]} colors={[OK, PC, PC, OK]} />
      <NoSeat x={400} y={175} w={240} h={140} start={L(scene, 1, 0.75)} end={l2} tex="3" />
      <TexRow x={340} y={555} tex="(17 + 4)(17 - 2) = 21 \times 15 = 315" start={L(scene, 1, 0.3)} end={l2} size={60} />
      <TexRow x={340} y={655} tex="15 = 3 \times 5" start={L(scene, 1, 0.6)} end={l2} size={60} />
      {/* p - 2 prime, p + 4 pulses, divisor between */}
      {gen(l2, l4, L(scene, 3, 0.1))}
      <FadeOut end={l4}><Check x={460} y={190} start={L(scene, 2, 0.5)}>p − 2 is prime</Check></FadeOut>
      <Note x={340} y={620} w={1200} start={L(scene, 3, 0.2)} end={l4} color={C.blue} size={46}>a divisor between 1 and p + 4?</Note>
      <Note x={580} y={520} w={240} start={L(scene, 3, 0.6)} end={l4} align="center" size={40} color={OK}>↑ seated</Note>
      {/* gap line */}
      <Gap y={300} xs={[560, 760, 1160]} labels={['p - 2', 'p', 'p + 4']} gaps={['2', '4']} start={l4} longAt={L(scene, 4, 0.2)} end={l5} />
      <TexRow x={560} y={560} tex="(p + 4) - (p - 2) = 6" start={L(scene, 4, 0.45)} end={l5} size={64} />
      <Note x={320} y={690} w={1300} start={L(scene, 4, 0.7)} end={l5} color={AMB} size={46}>if p − 2 divides p + 4, it divides 6</Note>
      {/* divisors of 6 */}
      <Note x={300} y={160} w={560} start={l5} end={l6} size={46}>divisors of 6</Note>
      {[1, 2, 3, 6].map((d, i) => (
        <Cell key={d} x={300 + i * 200} y={290} w={170} h={140} end={l6} strike={d === 2 ? L(scene, 5, 0.18) : d === 6 ? L(scene, 5, 0.26) : d === 1 ? L(scene, 5, 0.34) : undefined}
          st={[{ at: l5 + 4 + i * 4, big: String(d), color: d === 3 ? OK : NEU }]} />
      ))}
      <Note x={1130} y={310} w={560} start={L(scene, 5, 0.22)} end={l6} size={42} color={BAD}>even, so 2 and 6 are out</Note>
      <Note x={1130} y={400} w={560} start={L(scene, 5, 0.34)} end={l6} size={42} color={BAD}>p − 2 is prime, so not 1</Note>
      <TexRow x={300} y={500} tex="p - 2 = 3 \to p = 5" start={L(scene, 5, 0.45)} end={l6} size={64} />
      <TexRow x={300} y={610} tex="9 \times 3 = 27" start={L(scene, 5, 0.75)} end={l6} size={64} />
      {/* 1, 3, 9, 27 */}
      <Seats y={Y} start={l6} vals={['1', '3', '9', '27']} fill={[l6 + 4, L(scene, 6, 0.12), L(scene, 6, 0.2), L(scene, 6, 0.3)]} colors={[OK, OK, OK, OK]} />
      <PChip x={100} y={Y + 20} p={5} start={l6} to={{ at: L(scene, 6, 0.4), color: OK }} />
      <Note x={340} y={600} w={1200} start={L(scene, 6, 0.65)} size={50} color={PC}>p {'>'} 5: p + 4 must be prime</Note>
    </>
  );
};

const P1 = [7, 13, 19, 31, 43, 61, 73];
const P2 = [103, 109, 139, 151, 181, 193, 199];
const FAC: Record<number, string> = { 31: '5×7', 61: '5×13', 151: '5×31', 181: '5×37', 73: '7×11', 199: '7×29', 139: '11×13' };

const SolList: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l6 = L(scene, 6, 0), l7 = L(scene, 7, 0);
  const strikeAt: Record<number, number> = {
    31: L(scene, 2, 0.6), 61: L(scene, 3, 0.2), 151: L(scene, 3, 0.45), 181: L(scene, 3, 0.7),
    73: L(scene, 4, 0.2), 199: L(scene, 4, 0.6), 139: L(scene, 5, 0.6),
  };
  const all = [...P1, ...P2];
  const pass = all.filter((p) => !(p in strikeAt));
  return (
    <>
      <Gap y={230} xs={[560, 760, 1160]} labels={['p - 2', 'p', 'p + 4']} gaps={['2', '4']} start={0} end={l1} longAt={L(scene, 0, 0.1)} />
      <TexRow x={1300} y={170} tex="\text{all prime}" start={L(scene, 0, 0.3)} end={l1} size={60} color={OK} />
      <Note x={360} y={540} w={1300} start={L(scene, 0, 0.7)} end={l1} size={46} color={C.blue}>two different primes multiplied → exactly 4 divisors</Note>
      {all.map((p, i) => {
        const col = i % 7, row = Math.floor(i / 7);
        const sa = strikeAt[p];
        const pi = pass.indexOf(p);
        const states: St[] = [{ at: l1 + col * 3 + row * 8, top: `p − 2 = ${p - 2}`, big: String(p), color: PC }];
        if (sa !== undefined) states.push({ at: sa, top: `${p + 4} = ${FAC[p]}`, big: String(p), color: BAD });
        else if (pi >= 0) states.push({ at: L(scene, 6, 0.12 + pi * 0.07), top: `+4 → ${p + 4}`, big: String(p), color: OK });
        return <Cell key={p} x={90 + col * 250} y={150 + row * 190} w={236} h={170} st={states} strike={sa} topSize={36} bigSize={64} />;
      })}
      <Note x={200} y={545} w={760} start={L(scene, 1, 0.55)} end={l2} size={44} color={PC}>p and p − 2 both prime</Note>
      <TexRow x={200} y={550} tex="+\,4" start={L(scene, 2, 0.1)} size={80} color={AMB} />
      <Note x={1000} y={560} w={380} start={L(scene, 5, 0.75)} end={l6} size={44} color={AMB} align="center">looks prime!</Note>
      <Note x={1000} y={560} w={380} start={L(scene, 6, 0.55)} size={50} color={OK} align="center">7 left</Note>
      <Cell x={300} y={680} w={260} h={150} topSize={32} bigSize={54} st={[{ at: l1 + 30, top: 'cube', big: '5', color: PC }, { at: L(scene, 6, 0.75), top: 'cube', big: '5', color: OK }]} pulse={L(scene, 6, 0.75)} />
      <TexRow x={620} y={660} tex="7 + 1" start={L(scene, 7, 0.15)} size={100} />
      <TexRow x={940} y={660} tex="= 8" start={L(scene, 7, 0.82)} size={100} color={OK} />
      <Answer x={1660} y={750} value="8" start={L(scene, 7, 0.86)} chime={CHIME} />
      <Note x={1170} y={705} w={320} start={L(scene, 7, 0.86)} size={50} color={OK} align="center">Choice C</Note>
    </>
  );
};

const SolShapes: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  return (
    <>
      <TexRow x={300} y={150} tex="12 = 2^2 \times 3^1 \to (2 + 1)(1 + 1) = 6" start={L(scene, 0, 0.3)} end={l3} size={60} />
      <TexRow x={300} y={270} tex="4 = 2 \times 2 = (1 + 1)(1 + 1)" start={L(scene, 1, 0.2)} end={l3} size={60} />
      <TexRow x={300} y={380} tex="4 = 3 + 1" start={L(scene, 1, 0.6)} end={l3} size={60} />
      <Shape x={200} y={640} w={700} start={l2 + 4} tex="a \times b" sub="two different primes" ex="6 = 2 \times 3" lit={l5} pulse={l5} />
      <Shape x={980} y={640} w={700} start={L(scene, 2, 0.5)} tex="a^3" sub="one prime cubed" ex="27 = 3^3" lit={l4 + 20} pulse={l4 + 20} />
      <Gap y={235} xs={[560, 760, 1160]} labels={['p - 2', 'p', 'p + 4']} gaps={['2', '4']} start={l3} end={l5} compact longAt={L(scene, 3, 0.2)} />
      <Note x={200} y={430} w={760} start={L(scene, 3, 0.4)} end={l4} size={44} color={AMB}>a shared prime divides 6</Note>
      <Cell x={1000} y={420} w={110} h={100} end={l4} strike={L(scene, 3, 0.8)} st={[{ at: L(scene, 3, 0.5), big: '2', color: NEU }]} bigSize={56} />
      <Cell x={1130} y={420} w={110} h={100} end={l4} st={[{ at: L(scene, 3, 0.55), big: '3', color: OK }]} bigSize={56} />
      <Note x={1270} y={430} w={500} start={L(scene, 3, 0.8)} end={l4} size={40} color={BAD}>both odd: not 2</Note>
      <TexRow x={300} y={460} tex="3 \times 3 \times \cdots" start={L(scene, 4, 0.2)} end={l5} size={64} />
      <TexRow x={300} y={550} tex="27 = 3 \times 9,\; p = 5" start={L(scene, 4, 0.6)} end={l5} size={64} />
      <TexRow x={300} y={470} tex="\text{no shared prime, } p \ge 5 \to" start={L(scene, 5, 0.15)} size={56} />
      <TexRow x={300} y={550} tex="p - 2 \text{ and } p + 4 \text{ both prime}" start={L(scene, 5, 0.4)} size={56} color={OK} />
    </>
  );
};

const R1 = [13, 43, 73, 103, 133, 163, 193];
const R2 = [19, 49, 79, 109, 139, 169, 199];
const SolSieve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l7 = L(scene, 7, 0), l8 = L(scene, 8, 0);
  // the 8 strikes run from "seven" (line 5) into line 6; sevens first, then 11 and 13
  const s0 = L(scene, 5, 0.3), step = (L(scene, 6, 0.3) - s0) / 7;
  const why: Record<number, [string, number]> = {
    49: ['49 = 7×7', 0], 73: ['77 = 7×11', 1], 79: ['77 = 7×11', 2], 133: ['133 = 7×19', 3],
    163: ['161 = 7×23', 4], 199: ['203 = 7×29', 5], 139: ['143 = 11×13', 6], 169: ['169 = 13×13', 7],
  };
  const grid = (arr: number[], row: number) => arr.map((p, i) => {
    const w = why[p];
    const sa = w ? Math.round(s0 + w[1] * step) : undefined;
    const x = 110 + i * 245, y = 150 + row * 220;
    return (
      <div key={p}>
        <Cell x={x} y={y} w={225} h={104} end={l7} strike={sa} st={[{ at: i === 0 ? L(scene, 4, 0.08 + row * 0.12) : L(scene, 4, 0.35) + i * 12, big: String(p), color: PC }, ...(sa === undefined ? [{ at: L(scene, 6, 0.55), big: String(p), color: OK }] : [])]} bigSize={60} />
        {w && <div style={{ position: 'absolute', left: x, top: y + 106, width: 225, textAlign: 'center', fontSize: 48, lineHeight: 1.05, fontWeight: 800, color: BAD, opacity: ease(f, sa!, 10) * (1 - ease(f, l7, 10)) }}>{w[0].split(' = ')[0]} =<br />{w[0].split(' = ')[1]}</div>}
      </div>
    );
  });
  return (
    <>
      {/* L0: the strip */}
      <div style={{ position: 'absolute', left: 300, top: 195, width: 1300, height: 14, borderRadius: 7, background: PC, opacity: vis(f, 4, l4) }} />
      <TexRow x={240} y={225} tex="8" start={4} end={l4} size={52} color={C.muted} />
      <TexRow x={1560} y={225} tex="200" start={4} end={l4} size={52} color={C.muted} />
      <FadeOut end={l4}>
        <Check x={300} y={310} start={L(scene, 0, 0.4)}>p is not a multiple of 3</Check>
        <Check x={300} y={410} start={L(scene, 0, 0.7)}>p − 2 is not a multiple of 3</Check>
      </FadeOut>
      {/* L1-L3: digits */}
      {[1, 3, 7, 9].map((d, i) => (
        <Cell key={d} x={200 + i * 170} y={600} w={140} h={120} end={l4} strike={d === 1 ? L(scene, 1, 0.6) : d === 7 ? L(scene, 2, 0.7) : undefined}
          st={[{ at: l1 + i * 4, big: String(d), color: PC }, ...(d === 3 || d === 9 ? [{ at: l3 + 8, big: String(d), color: OK }] : [])]} />
      ))}
      <Note x={200} y={505} w={620} start={l1} end={l4} size={42}>last digit of p</Note>
      <TexRow x={900} y={605} tex="\ldots 1 + 4 = \ldots 5" start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} size={64} />
      <TexRow x={900} y={605} tex="\ldots 7 - 2 = \ldots 5" start={L(scene, 2, 0.2)} end={l3} size={64} />
      <Note x={900} y={730} w={700} start={L(scene, 2, 0.75)} end={l3} size={44} color={AMB}>7 → 5 is prime</Note>
      <Note x={900} y={505} w={700} start={l3 + 4} end={l4} size={42}>remainder of p ÷ 3</Note>
      {[0, 1, 2].map((r, i) => (
        <Cell key={r} x={900 + i * 200} y={600} w={170} h={120} end={l4} strike={r === 0 ? L(scene, 3, 0.35) : r === 2 ? L(scene, 3, 0.6) : undefined}
          st={[{ at: l3 + 6 + i * 4, big: String(r), color: r === 1 ? OK : NEU }]} />
      ))}
      <Note x={900} y={740} w={400} start={L(scene, 3, 0.4)} end={l4} size={40} color={BAD}>0: 3 divides p</Note>
      <Note x={1320} y={740} w={460} start={L(scene, 3, 0.65)} end={l4} size={40} color={BAD}>2: 3 divides p − 2</Note>
      {/* L4-L6: the fourteen, strikes, 6 left */}
      {grid(R1, 0)}
      {grid(R2, 1)}
      <Note x={110} y={620} w={1180} start={L(scene, 4, 0.35)} end={l5} size={46} color={PC}>+30 keeps the last digit and the remainder ÷ 3</Note>
      <Note x={1330} y={620} w={400} start={L(scene, 4, 0.85)} end={l5} size={46} align="center">14 numbers</Note>
      <Note x={110} y={610} w={1180} start={L(scene, 5, 0.05)} end={l7} size={46} color={AMB}>out if p − 2, p, or p + 4 is not prime</Note>
      <Note x={110} y={715} w={1180} start={L(scene, 5, 0.6)} end={l7} size={46} color={C.blue}>17 × 17 = 289 {'>'} 203, so 7, 11, 13 are enough</Note>
      <Note x={1330} y={660} w={400} start={L(scene, 6, 0.55)} end={l7} size={56} color={OK} align="center">6 left</Note>
      {/* L7: add back 5 and 7 */}
      {[13, 19, 43, 103, 109, 193].map((p, i) => <Cell key={p} x={200 + i * 190} y={200} w={170} h={110} end={l8} st={[{ at: l7 + 2 + i * 3, big: String(p), color: OK }]} bigSize={60} />)}
      <Cell x={1340} y={200} w={150} h={110} end={l8} st={[{ at: L(scene, 7, 0.25), big: '5', color: PC }]} bigSize={60} />
      <Cell x={1510} y={200} w={150} h={110} end={l8} st={[{ at: L(scene, 7, 0.4), big: '7', color: PC }]} bigSize={60} />
      <TexRow x={560} y={400} tex="6 + 2 = 8" start={L(scene, 7, 0.55)} end={l8} size={72} color={OK} />
      {/* L8: two cards */}
      <Note x={260} y={300} w={640} start={L(scene, 8, 0.1)} size={54} color={PC} align="center">Seats: see why</Note>
      <Note x={1000} y={300} w={640} start={L(scene, 8, 0.55)} size={54} color={AMB} align="center">Last digits: long lists</Note>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { tag: string; tex: string; chips: { t: string; c: string; s?: boolean }[] }[] = [
    { tag: 'B) 7', tex: '27 = 3^3 \\to 1, 3, 9, 27', chips: [{ t: '5', c: PC, s: true }] },
    { tag: 'A) 6', tex: '13, 19, 43, 103, 109, 193', chips: [{ t: '5', c: PC, s: true }, { t: '7', c: PC, s: true }] },
    { tag: 'D) 9', tex: '8 + 1 \\quad 7 \\times 1 = 7 \\to 1, 7', chips: [{ t: '3', c: BAD, s: true }] },
    { tag: 'E) 10', tex: '8 + 2 \\quad 143 = 11 \\times 13 \\quad 203 = 7 \\times 29', chips: [{ t: '139', c: BAD, s: true }, { t: '199', c: BAD, s: true }] },
  ];
  return (
    <>
      {cards.map((c, i) => {
        const s = L(scene, i, 0.05);
        const dim = i < 3 ? 1 - 0.55 * ease(f, L(scene, i + 1, 0), 12) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: 160, top: 140 + i * 175, width: 1640, height: 150, boxSizing: 'border-box', ...fadeUp(f, s), opacity: ease(f, s, 14) * dim, background: C.card, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', borderLeft: `12px solid ${BAD}`, display: 'flex', alignItems: 'center', gap: 28, padding: '0 28px', whiteSpace: 'nowrap' }}>
            <div style={{ background: BAD, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: 48, fontWeight: 900 }}>{c.tag}</div>
            <Tex tex={c.tex} size={i === 3 ? 48 : 54} />
            {c.chips.map((ch, j) => (
              <div key={j} style={{ position: 'relative', border: `5px solid ${BAD}`, background: 'rgba(239,67,67,0.1)', color: BAD, borderRadius: 18, padding: '4px 20px', fontSize: 50, fontWeight: 900, textDecoration: 'line-through' }}>{ch.t}</div>
            ))}
          </div>
        );
      })}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarQ scene={scene} w={1600} size={60} />
    <Note x={160} y={470} w={760} start={L(scene, 1, 0.5)} size={46} color={PC}>count the primes p that work</Note>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1050} size={52} text={<>For how many primes p with 4 {'<'} p {'<'} 100 does (p + 2)(p − 4) have exactly 4 positive divisors?</>} />
    {range(4).map((i) => <Cell key={i} x={100 + i * 270} y={560} w={240} h={150} st={[{ at: 6, big: '?', color: NEU }]} />)}
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

const VP = [11, 17, 23, 41, 47, 71, 83];
const VFAC: Record<number, string> = { 23: '5×5', 47: '7×7', 83: '5×17' };
const VariantSol: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l5 = L(scene, 5, 0);
  const sa: Record<number, number> = { 23: L(scene, 4, 0.05), 47: L(scene, 4, 0.18), 83: L(scene, 4, 0.32) };
  const pass = VP.filter((p) => !(p in sa));
  return (
    <>
      <PChip x={100} y={150} p={5} start={L(scene, 0, 0.1)} strike={L(scene, 0, 0.7)} end={l1} />
      <TexRow x={320} y={165} tex="(5 + 2)(5 - 4) = 7 \times 1 = 7" start={L(scene, 0, 0.3)} end={l1} size={64} />
      <PChip x={100} y={520} p={7} start={L(scene, 1, 0.3)} to={{ at: L(scene, 1, 0.8), color: OK }} end={l3} />
      <Gap y={250} xs={[560, 960, 1160]} labels={['p - 4', 'p', 'p + 2']} gaps={['4', '2']} start={l1} end={l3} longAt={L(scene, 1, 0.1)} />
      <TexRow x={320} y={530} tex="(7 + 2)(7 - 4) = 9 \times 3 = 27" start={L(scene, 1, 0.4)} end={l3} size={64} />
      <TexRow x={320} y={660} tex="p - 4,\; p,\; p + 2 \text{ all prime}" start={l2 + 20} size={64} color={PC} />
      {VP.map((p, i) => {
        const states: St[] = [{ at: L(scene, 3, 0.15) + i * 10, top: `p − 4 = ${p - 4}`, big: String(p), color: PC }];
        if (p in sa) states.push({ at: sa[p], top: `${p + 2} = ${VFAC[p]}`, big: String(p), color: BAD });
        else states.push({ at: L(scene, 5, 0.05 + pass.indexOf(p) * 0.12), top: `+2 → ${p + 2}`, big: String(p), color: OK });
        return <Cell key={p} x={90 + i * 250} y={260} w={236} h={170} st={states} strike={sa[p]} topSize={36} bigSize={64} />;
      })}
      <Note x={320} y={500} w={960} start={L(scene, 3, 0.15)} end={l5} size={48} color={PC}>p and p − 4 both prime: 7 to check</Note>
      <Cell x={300} y={470} w={200} h={150} st={[{ at: L(scene, 5, 0.7), top: 'cube', big: '7', color: OK }]} topSize={32} bigSize={54} />
      <Answer x={1500} y={680} value="5" start={L(scene, 5, 0.88)} chime={CHIME} />
      <Note x={1280} y={440} w={440} start={L(scene, 5, 0.88)} size={50} color={OK} align="center">5 primes</Note>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Shape x={200} y={250} w={700} h={230} start={L(scene, 0, 0.1)} tex="a \times b" sub="two different primes" ex="6 = 2 \times 3" />
    <Shape x={1010} y={250} w={700} h={230} start={L(scene, 0, 0.25)} tex="a^3" sub="one prime cubed" ex="27 = 3^3" pulse={L(scene, 1, 0.3)} lit={L(scene, 1, 0.3)} />
    <Note x={300} y={530} w={500} start={L(scene, 0, 0.5)} size={56} color={OK} align="center">4 divisors</Note>
    <Note x={1110} y={530} w={500} start={L(scene, 0, 0.6)} size={56} color={OK} align="center">4 divisors</Note>
    <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-seats': SolSeats,
  'sol1-rule': SolRule,
  'sol1-list': SolList,
  'sol2-shapes': SolShapes,
  'sol2-sieve': SolSieve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the product above four seats (first "1", rest "?"). Hook "Who Gets a Seat?". No 8, 5, 27, choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Who Gets</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>a <span style={{ color: BAD }}>Seat?</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <Tex tex="(p + 4)(p - 2)" size={84} color={PC} />
      <div style={{ display: 'flex', gap: 16 }}>
        {['1', '?', '?', '?'].map((v, i) => (
          <div key={i} style={{ width: 140, height: 170, boxSizing: 'border-box', border: `8px solid ${i === 0 ? OK : NEU}`, borderRadius: 26, background: i === 0 ? `${OK}22` : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: i === 0 ? OK : C.muted }}>{v}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);
void [clamp];
