import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-lily-reading-plans';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const L = (s: Scene, i: number, t = 0.08) => at(s, i, t);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;
const tw = (f: number, t: number, d: number, a: number, b: number) => a + (b - a) * ease(f, t, d);
const RED = C.red;
const GRN = C.primary;
const VIO = C.violet;
const AMB = C.amber;

/** Absolute box, fades up at `a`, fades out at `b`. */
const P: React.FC<{ x: number; y: number; a: number; b?: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, a, b, w, style, children }) => {
  const f = useCurrentFrame();
  const o = b == null ? 1 : 1 - ease(f, b, 10);
  if (f < a || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, ...fadeUp(f, a), opacity: ease(f, a, 12) * o, ...style }}>{children}</div>;
};
/** Full-frame layer that fades in at a and out at b. */
const Layer: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b == null ? 1 : 1 - ease(f, b, 12));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};
const T: React.FC<{ s: string; size?: number; color?: string }> = ({ s, size = 56, color }) => <Tex tex={s} size={size} color={color} />;

// ---------------------------------------------------------------- plan bars (26 px per page, baseline y = 780)
const S = 26;
const BASE = 780;
const BW = 110;
const GAP = 40;
const barX = (x0: number, i: number) => x0 + i * (BW + GAP);

const Bars: React.FC<{ x0?: number; vals: number[]; nums?: boolean; ceil?: number | null; ceilLabel?: string; days?: string[]; ghost?: number }> = ({ x0 = 70, vals, nums = false, ceil = null, ceilLabel, days, ghost = 0 }) => {
  const n = vals.length;
  const y = (v: number) => BASE - v * S;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={x0 - 20} y1={BASE} x2={barX(x0, n - 1) + BW + 20} y2={BASE} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
      {/* before the bars, so the numbers' outline masks the dashes */}
      {ceil != null && (
        <g>
          <line x1={x0 - 20} y1={y(ceil)} x2={barX(x0, n - 1) + BW + 20} y2={y(ceil)} stroke={AMB} strokeWidth={6} strokeDasharray="22 14" />
          {ceilLabel && <text x={x0 - 14} y={y(ceil) - 16} fontSize={36} fontWeight={800} fill={AMB}>{ceilLabel}</text>}
        </g>
      )}
      {vals.map((v, i) => {
        const bx = barX(x0, i);
        const whole = Math.abs(v - Math.round(v)) < 0.02;
        return (
          <g key={i}>
            {v > 0.05 && <rect x={bx} y={y(v)} width={BW} height={v * S} rx={10} fill={i === 0 ? VIO : GRN} />}
            {i === 0 && ghost > 0 && <rect x={bx} y={y(v) - v * S * ghost} width={BW} height={v * S * ghost} rx={10} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={4} strokeDasharray="12 8" />}
            {nums && v > 0.05 && whole && <text x={bx + BW / 2} y={y(v) - 14} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.ink} stroke={C.bg} strokeWidth={9} paintOrder="stroke">{Math.round(v)}</text>}
            <text x={bx + BW / 2} y={BASE + 46} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted}>{days ? days[i] : `Day ${i + 1}`}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- cells, plans, tally
const Cell: React.FC<{ v?: string | number; day1?: boolean; last?: boolean; w?: number; tone?: string }> = ({ v = '', day1, last, w = 92, tone }) => (
  <div style={{ width: w, height: 72, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, background: day1 ? VIO : C.card, color: day1 ? '#fff' : (tone ?? C.ink), border: last ? `6px solid ${GRN}` : `3px solid ${day1 ? VIO : C.line}` }}>{v}</div>
);
const Plan: React.FC<{ x: number; y: number; a: number; b?: number; nums: number[]; tone?: string; w?: number }> = ({ x, y, a, b, nums, tone, w }) => (
  <P x={x} y={y} a={a} b={b}>
    <div style={{ display: 'flex', gap: 8 }}>
      {nums.map((v, i) => <Cell key={i} v={v} w={w} day1={i === 0} last={i === nums.length - 1} tone={tone} />)}
    </div>
  </P>
);
const Empty: React.FC<{ x: number; y: number; a: number; n: number; sep?: string }> = ({ x, y, a, n, sep }) => (
  <P x={x} y={y} a={a}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      {range(n).map((i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 92, height: 72, boxSizing: 'border-box', borderRadius: 16, border: `4px dashed ${C.muted}`, background: i === 0 ? C.violetSoft : C.card }} />
          {sep && i < n - 1 && <span style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>{sep}</span>}
        </div>
      ))}
    </div>
  </P>
);

type Slot = { label: string; a?: number; count?: number; miss?: boolean };
const Tally: React.FC<{ x: number; y: number; slots: Slot[]; b?: number }> = ({ x, y, slots, b }) => {
  const f = useCurrentFrame();
  return (
    <>
      {slots.map((s, i) => {
        const on = s.a != null && f >= s.a;
        return (
          <P key={i} x={x + i * 250} y={y} a={-99} b={b}>
            <div style={{ width: 230, height: 112, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', background: on ? C.card : 'transparent', border: `4px ${on || s.miss ? 'solid' : 'dashed'} ${on ? (s.miss ? RED : GRN) : s.miss ? RED : C.line}`, boxShadow: on ? '0 4px 14px rgba(30,40,80,0.08)' : 'none' }}>
              <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>day 1 =<br />{s.label}</div>
              <div style={{ fontSize: 76, fontWeight: 900, color: s.miss ? RED : GRN, opacity: on ? 1 : 0, transform: `scale(${on ? 0.8 + 0.2 * ease(f, s.a ?? 0, 10) : 0.8})` }}>{s.count}</div>
            </div>
          </P>
        );
      })}
    </>
  );
};

const Strip: React.FC<{ x: number; y: number; a: number; from: number; to: number; green: number[]; greenA: number; cw?: number }> = ({ x, y, a, from, to, green, greenA, cw = 130 }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenA, 12);
  return (
    <P x={x} y={y} a={a}>
      <div style={{ display: 'flex', gap: 14 }}>
        {range(to - from + 1).map((i) => {
          const v = from + i;
          const on = green.includes(v);
          return <div key={v} style={{ width: cw, height: 110, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, border: `4px solid ${on && g > 0.5 ? GRN : C.line}`, background: on && g > 0.5 ? GRN : C.card, color: on && g > 0.5 ? '#fff' : C.muted }}>{v}</div>;
        })}
      </div>
    </P>
  );
};

const Choices: React.FC<{ x: number; y: number; a: number; green?: number; chime?: number }> = ({ x, y, a, green, chime }) => {
  const f = useCurrentFrame();
  const vals = [6, 8, 10, 12, 14];
  const g = green != null && f >= green;
  return (
    <>
      <P x={x} y={y} a={a}>
        <div style={{ display: 'flex', gap: 20 }}>
          {vals.map((v, i) => {
            const e = i === 4 && g;
            return <div key={i} style={{ background: e ? GRN : C.card, color: e ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><span style={{ fontSize: 34, marginRight: 10, opacity: 0.6 }}>{'ABCDE'[i]}</span>{v}</div>;
          })}
        </div>
      </P>
      {chime != null && <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>}
    </>
  );
};

const Cross: React.FC<{ x: number; y: number; w: number; h: number; a: number }> = ({ x, y, w, h, a }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={x} y1={y} x2={x + w * p} y2={y + h * p} stroke={RED} strokeWidth={12} strokeLinecap="round" />
      <line x1={x + w} y1={y} x2={x + w - w * p} y2={y + h * p} stroke={RED} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- question card
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => <Mark on={on}>{children}</Mark>;
const QCard: React.FC<{ scene: Scene; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ scene, hl = true, x = 160, y = 120, w = 1600, size = 58 }) => {
  const h = (i: number, t = 0.3) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 38px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Lily reads a <Hl on={h(0)}>60-page book in 5 days</Hl>. Each day she reads <Hl on={h(1)}>a whole number of pages, more than the day before</Hl>. On no day does she read <Hl on={h(2)}>more than twice as many pages as on the first day</Hl>. <Hl on={h(3)}>How many different reading plans are possible?</Hl>
    </div>
  );
};

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.06);
  const tq = L(scene, 1, 0.55);
  const cx = barX(70, 4) + BW / 2;
  const cy = BASE - 16 * S;
  return (
    <>
      <Bars vals={[8, 9, 12, 15, 16]} ceil={16} ceilLabel="the ceiling" />
      <P x={900} y={150} a={0} style={{ fontSize: 44, color: C.muted }}>60 pages · 5 days · how many plans?</P>
      <P x={1000} y={260} a={L(scene, 0, 0.1)}><div style={{ background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '10px 50px', fontSize: 130, fontWeight: 900, color: RED }}>8 ?</div></P>
      <Cross x={990} y={250} w={330} h={190} a={L(scene, 0, 0.62)} />
      <P x={1000} y={520} a={t1} style={{ fontSize: 88, fontWeight: 900 }}><Mark on={t1 + 6}>more than twice</Mark></P>
      {f >= tq && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={cx} cy={cy} r={34 * ease(f, tq, 10)} fill="none" stroke={RED} strokeWidth={8} />
          <text x={cx + 66} y={cy - 24} fontSize={80} fontWeight={900} fill={RED} opacity={ease(f, tq + 4, 8)}>?</text>
        </svg>
      )}
    </>
  );
};

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <Choices x={160} y={640} a={L(scene, 4, 0.02)} />
  </>
);

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.1);
  return (
    <>
      <Empty x={880} y={180} a={L(scene, 0, 0.05)} n={5} sep="<" />
      <P x={880} y={275} a={L(scene, 0, 0.5)} style={{ fontSize: 60, fontWeight: 900 }}>all five add to 60</P>
      <Bars vals={[8, 9, 12, 15, 16]} ghost={ease(f, t1 + 6, 20)} ceil={ease(f, t1 + 24, 10) > 0.5 ? 16 : null} ceilLabel="ceiling = 2 × day 1" />
      <P x={880} y={470} a={t1 + 10} style={{ fontSize: 50 }}>day 1 copied on top of itself</P>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} x={80} y={110} w={1100} size={38} />
    <Choices x={80} y={560} a={0} />
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);

// ================================================================ sol1-first
const SolFirst: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.1), t2 = L(scene, 2, 0.1), t4 = L(scene, 4, 0.1), t6 = L(scene, 6, 0.0);
  const bars1 = [7, 7 + (11 - 7) * ease(f, t2, 16) * 1, 0, 0, 0];
  const v2 = [7, tw(f, t2, 16, 0, 11), tw(f, t2 + 4, 16, 0, 12), tw(f, t2 + 8, 16, 0, 13), tw(f, t2 + 12, 16, 0, 14)];
  const v4 = [tw(f, t4, 16, 7, 11), tw(f, t4, 16, 11, 12), tw(f, t4, 16, 12, 13), tw(f, t4, 16, 13, 14), tw(f, t4, 16, 14, 15)];
  const vals = f < t1 ? [0, 0, 0, 0, 0] : f < t4 ? (f < t2 ? [7, 0, 0, 0, 0] : v2) : v4;
  void bars1;
  return (
    <>
      <Layer a={0} b={t6 - 4}>
        <Bars vals={vals} nums ceil={f >= t1 && f < t4 ? 14 : null} ceilLabel="ceiling = 2 × day 1" />
        <P x={860} y={140} a={L(scene, 0, 0.1)} style={{ fontSize: 70, fontWeight: 900 }}>Day 1 = ?</P>
        <P x={860} y={260} a={t2 + 10}><T s="7 + 11 + 12 + 13 + 14 = 57" size={58} /></P>
        <P x={860} y={350} a={L(scene, 3, 0.05)} style={{ color: RED, fontSize: 56 }}>57 &lt; 60: too few</P>
        <P x={860} y={440} a={L(scene, 3, 0.45)} style={{ color: C.muted, fontSize: 54 }}>← 7, 6, 5, …</P>
        <Cross x={850} y={430} w={320} h={80} a={L(scene, 3, 0.7)} />
        <P x={860} y={560} a={t4 + 12}><T s="11 + 12 + 13 + 14 + 15 = 65" size={58} /></P>
        <P x={860} y={650} a={L(scene, 5, 0.05)} style={{ color: RED, fontSize: 56 }}>65 &gt; 60: too many</P>
        <P x={860} y={740} a={L(scene, 5, 0.5)} style={{ color: C.muted, fontSize: 54 }}>11, 12, 13, … →</P>
        <Cross x={850} y={730} w={400} h={80} a={L(scene, 5, 0.75)} />
      </Layer>
      <P x={500} y={170} a={t6} style={{ fontSize: 56, color: C.muted }}>day 1 can only be</P>
      <Strip x={460} y={300} a={t6} from={6} to={12} green={[8, 9, 10]} greenA={t6 + 18} />
    </>
  );
};

// ================================================================ sol1-ten
const SolTen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.45), t1 = L(scene, 1, 0.1);
  return (
    <>
      <Bars vals={[10, tw(f, 4, 16, 0, 11), tw(f, 8, 16, 0, 12), tw(f, 12, 16, 0, 13), tw(f, 16, 16, 0, 14)]} nums ceil={20} ceilLabel="ceiling = 2 × day 1" />
      <Tally x={1060} y={110} slots={[{ label: '8' }, { label: '9' }, { label: '10', a: L(scene, 1, 0.5), count: 1 }]} />
      <P x={860} y={290} a={t0}><T s="10 + 11 + 12 + 13 + 14 = 60" size={60} /></P>
      <P x={860} y={390} a={t0 + 14} style={{ color: GRN }}>✓ exactly 60</P>
      <P x={860} y={510} a={t1} w={900} style={{ fontSize: 46, whiteSpace: 'normal' }}>Any other plan that starts at 10 is bigger.</P>
    </>
  );
};

// ================================================================ table scenes
const TX = { c1: 100, c2: 250, p1: 700, p2: 1250 };
const heads = (a: number, h1: string, h2: string, h3: string) => (
  <>
    <P x={TX.c1} y={222} a={a} style={{ fontSize: 34, color: C.muted }}>{h1}</P>
    <P x={TX.c2 + (h1 === 'last days' ? 30 : 0)} y={222} a={a} style={{ fontSize: 34, color: C.muted }}>{h2}</P>
    <P x={TX.p1} y={222} a={a} style={{ fontSize: 34, color: C.muted }}>{h3}</P>
  </>
);
const RY = (i: number) => 270 + i * 92;

const SolNine: SceneComponent = ({ scene }) => {
  const rows: [string, string, number[][]][] = [
    ['18', '51 − 18 = 33', [[9, 10, 11, 12, 18]]],
    ['17', '51 − 17 = 34', [[9, 10, 11, 13, 17]]],
    ['16', '51 − 16 = 35', [[9, 10, 11, 14, 16], [9, 10, 12, 13, 16]]],
    ['15', '51 − 15 = 36', [[9, 10, 12, 14, 15], [9, 11, 12, 13, 15]]],
  ];
  return (
    <>
      <P x={100} y={120} a={L(scene, 0, 0.05)}><T s="60 - 9 = 51" size={62} /></P>
      <P x={560} y={128} a={L(scene, 0, 0.5)} style={{ color: AMB, fontSize: 48 }}>ceiling = 18</P>
      <Tally x={1060} y={105} slots={[{ label: '8' }, { label: '9', a: L(scene, 5, 0.75), count: 6 }, { label: '10', a: 0, count: 1 }]} />
      {heads(L(scene, 1, 0), 'last day', 'the middle three add to', 'plans')}
      {rows.map(([c1, c2, ps], i) => {
        const a = L(scene, i + 1, 0.1);
        return (
          <div key={i}>
            <P x={TX.c1} y={RY(i) + 6} a={a} style={{ fontSize: 56, fontWeight: 900 }}>{c1}</P>
            <P x={TX.c2} y={RY(i) + 10} a={a + 5}><T s={c2.replace('−', '-')} size={52} /></P>
            {ps.map((p, j) => <Plan key={j} x={j ? TX.p2 : TX.p1} y={RY(i)} a={a + 12 + j * 14} nums={p} />)}
          </div>
        );
      })}
      <P x={TX.c1} y={RY(4) + 6} a={L(scene, 5, 0.05)} style={{ fontSize: 56, fontWeight: 900 }}>14</P>
      <P x={TX.c2} y={RY(4) + 10} a={L(scene, 5, 0.1)}><T s="51 - 14 = 37" size={52} /></P>
      <P x={TX.p1} y={RY(4) + 8} a={L(scene, 5, 0.3)} style={{ color: RED, fontSize: 48 }}>biggest middle: 11 + 12 + 13 = 36 &lt; 37</P>
      <P x={TX.p1} y={RY(4) + 90} a={L(scene, 5, 0.45)} style={{ color: RED, fontSize: 80, fontWeight: 900 }}>STOP</P>
    </>
  );
};

const SolEight: SceneComponent = ({ scene }) => {
  const rows: [string, string, number[][], number][] = [
    ['16, 15', '36 - 15 = 21', [[8, 9, 12, 15, 16], [8, 10, 11, 15, 16]], 1],
    ['16, 14', '36 - 14 = 22', [[8, 9, 13, 14, 16], [8, 10, 12, 14, 16]], 2],
    ['16, 13', '36 - 13 = 23', [[8, 11, 12, 13, 16]], 3],
    ['16, 12', '36 - 12 = 24', [], 3],
    ['15', '52 - 15 = 37', [[8, 10, 13, 14, 15], [8, 11, 12, 14, 15]], 4],
  ];
  const ry = (i: number) => 270 + i * 80;
  const t6 = L(scene, 6, 0.02), tE = lineEnd(scene, 6);
  const f = useCurrentFrame();
  return (
    <>
      <P x={100} y={120} a={L(scene, 0, 0.05)}><T s="60 - 8 = 52" size={62} /></P>
      <P x={560} y={128} a={L(scene, 0, 0.5)} b={L(scene, 1, 0)} style={{ color: AMB, fontSize: 48 }}>ceiling = 16</P>
      <P x={560} y={122} a={L(scene, 1, 0.08)}><T s="52 - 16 = 36" size={56} /></P>
      <Tally x={1060} y={105} slots={[{ label: '8', a: L(scene, 5, 0.8), count: 7 }, { label: '9', a: 0, count: 6 }, { label: '10', a: 0, count: 1 }]} />
      {heads(L(scene, 1, 0), 'last days', 'left to share', 'plans')}
      {rows.map(([c1, c2, ps, ln], i) => {
        const a = L(scene, ln, i === 3 ? 0.5 : 0.1);
        return (
          <div key={i}>
            <P x={TX.c1} y={ry(i) + 6} a={a} style={{ fontSize: 52, fontWeight: 900 }}>{c1}</P>
            <P x={TX.c2 + 30} y={ry(i) + 10} a={a + 5}><T s={c2} size={48} /></P>
            {ps.map((p, j) => <Plan key={j} x={j ? TX.p2 : TX.p1} y={ry(i)} a={a + 12 + j * 14} nums={p} />)}
          </div>
        );
      })}
      <P x={TX.p1} y={ry(3) + 8} a={L(scene, 3, 0.55)} style={{ color: RED, fontSize: 48 }}>10 + 11 = 21 &lt; 24: stop</P>
      <P x={TX.p2 + 60} y={ry(3) + 4} a={L(scene, 3, 0.7)} style={{ color: GRN, fontSize: 52 }}>5 so far</P>
      <P x={TX.c1} y={ry(5) + 6} a={L(scene, 5, 0.05)} style={{ fontSize: 52, fontWeight: 900 }}>14</P>
      <P x={TX.c2 + 30} y={ry(5) + 12} a={L(scene, 5, 0.1)} style={{ color: RED }}><T s="11 + 12 + 13 + 14 = 50 < 52" size={50} color={RED} /></P>
      <P x={1330} y={ry(5) - 10} a={L(scene, 5, 0.4)} b={t6} style={{ color: RED, fontSize: 70, fontWeight: 900 }}>STOP</P>
      <P x={1000} y={760} a={t6}><T s={f < tE ? '7 + 6 + 1' : '7 + 6 + 1 = 14'} size={72} /></P>
      <Choices x={60} y={764} a={t6} green={tE} chime={tE} />
    </>
  );
};

// ================================================================ sol2-nine
const Slab: React.FC<{ x: number; y: number; a?: number }> = ({ x, y, a = 0 }) => (
  <P x={x} y={y} a={a}><div style={{ width: BW, height: S, borderRadius: 6, background: AMB }} /></P>
);
const SplitTable: React.FC<{ rows: { split: string; ex: number[]; plan: number[]; a: number; dim?: boolean }[]; head: string; countA: number; count: string; yStep?: number }> = ({ rows, head, countA, count, yStep = 95 }) => (
  <>
    <P x={100} y={165} a={rows[0].a - 8} style={{ fontSize: 34, color: C.muted }}>split</P>
    <P x={440} y={165} a={rows[0].a - 8} style={{ fontSize: 32, color: C.muted }}>{head}</P>
    <P x={900} y={165} a={rows[0].a - 8} style={{ fontSize: 34, color: C.muted }}>the plan</P>
    {rows.map((r, i) => (
      <div key={i}>
        <P x={100} y={225 + i * yStep + 6} a={r.a}><T s={r.split.replace(/\+/g, '+')} size={52} /></P>
        <P x={480} y={225 + i * yStep + 4} a={r.a + 6}><div style={{ display: 'flex', gap: 14 }}>{r.ex.map((e, j) => <span key={j} style={{ width: 52, textAlign: 'center', fontSize: 56, fontWeight: 900, color: e ? AMB : C.line }}>{e}</span>)}</div></P>
        <Plan x={900} y={225 + i * yStep} a={r.a + 12} nums={r.plan} />
      </div>
    ))}
    <P x={1480} y={225} a={countA} style={{ fontSize: 150, fontWeight: 900, color: GRN }}>{count}</P>
  </>
);

const Sol2Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = L(scene, 3, 0.05), t4 = L(scene, 4, 0.0);
  const lift = ease(f, t3, 14) * (1 - ease(f, t3 + 55, 14));
  const v = [9, 10 + lift, 11, 12, 13];
  const sp = [['5', [0, 0, 0, 5], [9, 10, 11, 12, 18]], ['4+1', [0, 0, 1, 4], [9, 10, 11, 13, 17]], ['3+2', [0, 0, 2, 3], [9, 10, 11, 14, 16]], ['3+1+1', [0, 1, 1, 3], [9, 10, 12, 13, 16]], ['2+2+1', [0, 1, 2, 2], [9, 10, 12, 14, 15]], ['2+1+1+1', [1, 1, 1, 2], [9, 11, 12, 13, 15]]] as const;
  const x2 = barX(70, 1), x3 = barX(70, 2);
  return (
    <>
      <Layer a={0} b={t4 - 2}>
        <P x={860} y={140} a={L(scene, 0, 0.05)} style={{ fontSize: 56 }}>tight plan, then fix the total</P>
        <Bars vals={f >= L(scene, 1, 0.05) ? v : [0, 0, 0, 0, 0]} nums />
        <P x={860} y={260} a={L(scene, 1, 0.4)}><T s="9 + 10 + 11 + 12 + 13 = 55" size={58} /></P>
        <P x={860} y={370} a={L(scene, 2, 0.1)}><T s="60 - 55 = 5" size={66} /></P>
        {range(5).map((i) => {
          const moved = i === 4 ? lift : 0;
          const yy = BASE - 10 * S - S * (1 + 0) - 0; // slab sits on bar 2 when lifted
          void yy;
          return <Slab key={i} x={tw(f, 0, 1, 880 + (i % 3) * 130, 880 + (i % 3) * 130) * (1 - moved) + x2 * moved} y={(620 + Math.floor(i / 3) * 40) * (1 - moved) + (BASE - 10 * S - S) * moved} a={L(scene, 2, 0.4) + i * 4} />;
        })}
        <P x={1300} y={640} a={L(scene, 2, 0.5)} style={{ fontSize: 40, color: C.muted }}>5 extra pages</P>
        {f >= t3 + 8 && f < t3 + 55 && (
          <P x={x2 + 20} y={BASE - 11 * S - 150} a={t3 + 8} b={t3 + 50} style={{ color: RED, fontSize: 56 }}>tie! 11 = 11</P>
        )}
      </Layer>
      <Layer a={t4}>
        <SplitTable
          head="extras for days 2, 3, 4, 5"
          rows={sp.map(([split, ex, plan], i) => ({ split, ex: [...ex], plan: [...plan], a: L(scene, 4, 0.04 + i * 0.13) }))}
          countA={L(scene, 4, 0.86)}
          count="6"
        />
        <P x={1450} y={460} a={L(scene, 4, 0.9)} w={400} style={{ fontSize: 36, color: C.muted, whiteSpace: 'normal' }}>the top one touches the ceiling, 18</P>
      </Layer>
      <div style={{ display: 'none' }}>{x3}</div>
    </>
  );
};

// ================================================================ sol2-eight
const Sol2Eight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.1), t2 = L(scene, 2, 0.15), t3 = L(scene, 3, 0.0);
  const drop = ease(f, t2, 18);
  const v = [8, 13 - 4 * drop, 14, 15, 16];
  const sp = [['4+2', [4, 2, 0, 0], [8, 9, 12, 15, 16]], ['4+1+1', [4, 1, 1, 0], [8, 9, 13, 14, 16]], ['3+3', [3, 3, 0, 0], [8, 10, 11, 15, 16]], ['3+2+1', [3, 2, 1, 0], [8, 10, 12, 14, 16]], ['3+1+1+1', [3, 1, 1, 1], [8, 10, 13, 14, 15]], ['2+2+2', [2, 2, 2, 0], [8, 11, 12, 13, 16]], ['2+2+1+1', [2, 2, 1, 1], [8, 11, 12, 14, 15]]] as const;
  const hx = barX(70, 1);
  return (
    <>
      <Layer a={0} b={t3 - 2}>
        <Bars vals={v} nums ceil={16} ceilLabel="ceiling = 2 × day 1" />
        <P x={860} y={150} a={L(scene, 0, 0.5)}><T s="8 + 13 + 14 + 15 + 16 = 66" size={58} /></P>
        <P x={860} y={270} a={t1}><T s="66 - 60 = 6" size={66} /></P>
        {range(6).map((i) => <Slab key={i} x={900 + (i % 3) * 130} y={400 + Math.floor(i / 3) * 40} a={t1 + 6 + i * 3} />)}
        <P x={860} y={470} a={t1 + 22} style={{ fontSize: 42, color: AMB }}>take 6 pages back</P>
        <P x={860} y={525} a={t1 + 30} style={{ fontSize: 42 }}>day 2 loses the most</P>
        {f >= t2 && (
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <line x1={hx - 40} y1={BASE - 8 * S} x2={800} y2={BASE - 8 * S} stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, t2, 10)} />
          </svg>
        )}
        <P x={810} y={BASE - 8 * S + 10} a={t2 + 8} style={{ color: RED, fontSize: 40 }}>must stay above 8</P>
        <P x={hx + 6} y={BASE - 13 * S - 70} a={t2 + 6} b={t2 + 40} style={{ color: RED, fontSize: 52 }}>−4</P>
      </Layer>
      <Layer a={t3}>
        <SplitTable
          head="pages off days 2, 3, 4, 5"
          yStep={82}
          rows={sp.map(([split, ex, plan], i) => ({ split, ex: [...ex], plan: [...plan], a: L(scene, 3, 0.03 + i * 0.1) }))}
          countA={L(scene, 3, 0.82)}
          count="7"
        />
        {['6', '5 + 1'].map((t, i) => (
          <P key={t} x={1450} y={410 + i * 62} a={L(scene, 3, 0.75)} style={{ color: RED, fontSize: 48 }}>✗ {t} <span style={{ position: 'absolute', left: 190, color: C.muted }}>over 4</span></P>
        ))}
        <P x={1450} y={560} a={L(scene, 4, 0.05)}><T s="7 + 6 + 1 = 14" size={54} color={f >= L(scene, 4, 0.5) ? GRN : undefined} /></P>
        <P x={1450} y={655} a={L(scene, 5, 0.05)} w={410} style={{ whiteSpace: 'normal', fontSize: 36, background: C.violetSoft, borderRadius: 30, padding: '14px 28px', color: VIO }}>Pick it when the smallest or biggest plan is close to 60.</P>
      </Layer>
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0.05) => L(scene, i, x);
  const e = (i: number) => (i < 4 ? L(scene, i + 1, 0) - 3 : undefined);
  const titles = ['Choice B: 8', 'Choice B: 8', 'Choice A: 6', 'Choice D: 12', 'Choice C: 10'];
  const cx = barX(120, 1) + BW / 2;
  const lost = [[8, 9, 12, 15, 16], [8, 10, 11, 15, 16], [8, 9, 13, 14, 16], [8, 10, 12, 14, 16], [8, 11, 12, 13, 16], [9, 10, 11, 12, 18]];
  return (
    <>
      {titles.map((s, i) => <P key={i} x={100} y={120} a={t(i)} b={e(i)} style={{ fontSize: 60, fontWeight: 900, color: i === 2 ? AMB : RED }}>{s}</P>)}
      <Layer a={t(0)} b={e(0)}>
        <Bars x0={120} vals={[8, 16]} nums ceil={16} ceilLabel="ceiling" days={['Day 1', 'Day 5']} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g opacity={ease(f, L(scene, 0, 0.6), 10)}>
            <circle cx={cx} cy={BASE - 16 * S - 100} r={34} fill={GRN} />
            <path d={`M${cx - 15} ${BASE - 16 * S - 100} l10 11 l20 -23`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
          </g>
        </svg>
        <P x={640} y={260} a={t(0, 0.1)} style={{ color: GRN, fontSize: 58 }}>exactly twice: allowed ✓</P>
        <P x={640} y={380} a={t(0, 0.4)} style={{ color: RED, fontSize: 58 }}>more than twice: not allowed ✗</P>
      </Layer>
      <Layer a={t(1)} b={e(1)}>
        {lost.map((p, i) => <Plan key={i} x={i < 3 ? 100 : 700} y={260 + (i % 3) * 100} a={t(1, 0.08 + i * 0.1)} nums={p} />)}
        <P x={1300} y={330} a={t(1, 0.78)}><T s="14 - 6 = 8" size={84} color={RED} /></P>
      </Layer>
      <Layer a={t(2)} b={e(2)}>
        <Tally x={300} y={300} slots={[{ label: '8', a: t(2, 0.3), count: 7, miss: true }, { label: '9', a: 0, count: 6 }, { label: '10', a: t(2, 0.5), count: 1, miss: true }]} />
        <P x={300} y={460} a={t(2, 0.5)} style={{ color: RED, fontSize: 52 }}>missing: the 7 and the 1</P>
      </Layer>
      <Layer a={t(3)} b={e(3)}>
        <Plan x={100} y={270} a={t(3, 0.1)} nums={[8, 10, 13, 14, 15]} tone={C.muted} />
        <Plan x={100} y={370} a={t(3, 0.2)} nums={[8, 11, 12, 14, 15]} tone={C.muted} />
        <P x={680} y={290} a={t(3, 0.3)} style={{ color: RED, fontSize: 48 }}>missed</P>
        <P x={680} y={390} a={t(3, 0.3)} style={{ color: RED, fontSize: 48 }}>missed</P>
        <P x={1000} y={320} a={t(3, 0.6)}><T s="14 - 2 = 12" size={84} color={RED} /></P>
      </Layer>
      <Layer a={t(4)}>
        <P x={100} y={300} a={t(4, 0.2)}><T s="14 - 4 = 10" size={90} color={RED} /></P>
        <P x={100} y={470} a={t(4, 0.5)} style={{ color: GRN, fontSize: 50 }}>a list in order: last day, top down</P>
      </Layer>
    </>
  );
};

// ================================================================ variant
const VCard: React.FC<{ scene: Scene; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ scene, hl = true, x = 200, y = 130, w = 1520, size = 54 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 38px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Sam reads a 36-page book in 4 days. <Mark on={hl ? L(scene, 1, 0.1) : -99}>Climb every day.</Mark> <Mark on={hl ? L(scene, 1, 0.5) : -99}>Never more than twice day one.</Mark> How many plans?
  </div>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} />
    <Empty x={300} y={480} a={L(scene, 1, 0.7)} n={4} sep="<" />
    <P x={300} y={580} a={L(scene, 1, 0.75)} style={{ fontSize: 60, fontWeight: 900 }}>all four add to 36</P>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} hl={false} x={80} y={150} w={1100} size={46} />
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);
const VariantSol: SceneComponent = ({ scene }) => {
  const t3e = lineEnd(scene, 3);
  return (
    <>
      <P x={100} y={110} a={L(scene, 0, 0.1)} style={{ color: RED }}><T s="5 + 8 + 9 + 10 = 32 < 36" size={54} color={RED} /></P>
      <P x={100} y={200} a={L(scene, 0, 0.55)} style={{ color: RED }}><T s="8 + 9 + 10 + 11 = 38 > 36" size={54} color={RED} /></P>
      <P x={100} y={310} a={L(scene, 1, 0.05)} style={{ fontSize: 60, fontWeight: 900 }}><Mark on={L(scene, 1, 0.1)}>day 1 = 6 or 7</Mark></P>
      <P x={100} y={430} a={L(scene, 1, 0.45)}><T s="36 - 6 = 30" size={54} /></P>
      <P x={520} y={434} a={L(scene, 1, 0.8)} style={{ color: AMB, fontSize: 46 }}>ceiling = 12</P>
      <Plan x={100} y={510} a={L(scene, 2, 0.1)} nums={[6, 7, 11, 12].slice(0, 4)} />
      <Plan x={560} y={510} a={L(scene, 2, 0.35)} nums={[6, 8, 10, 12]} />
      <Plan x={1020} y={510} a={L(scene, 2, 0.6)} nums={[6, 9, 10, 11]} />
      <P x={1470} y={500} a={L(scene, 2, 0.85)} style={{ fontSize: 80, fontWeight: 900, color: GRN }}>3</P>
      <P x={100} y={620} a={L(scene, 3, 0.05)}><T s="36 - 7 = 29" size={54} /></P>
      <P x={520} y={624} a={L(scene, 3, 0.2)} style={{ color: AMB, fontSize: 46 }}>ceiling = 14</P>
      <Plan x={100} y={700} a={L(scene, 3, 0.3)} nums={[7, 8, 9, 12]} />
      <Plan x={560} y={700} a={L(scene, 3, 0.5)} nums={[7, 8, 10, 11]} />
      <P x={1010} y={690} a={L(scene, 3, 0.65)} style={{ fontSize: 80, fontWeight: 900, color: GRN }}>2</P>
      <P x={1180} y={690} a={t3e - 10} style={{ fontSize: 84, fontWeight: 900, color: GRN }}>3 + 2 = 5</P>
      <Sequence from={t3e} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <P x={160} y={130} a={L(scene, 0, 0.05)} style={{ fontSize: 64, fontWeight: 900 }}>1. Pin down the first number</P>
    <Strip x={460} y={270} a={L(scene, 0, 0.3)} from={6} to={12} green={[8, 9, 10]} greenA={L(scene, 0, 0.5)} />
    <P x={160} y={450} a={L(scene, 1, 0.05)} style={{ fontSize: 64, fontWeight: 900 }}>2. Test the biggest and smallest totals</P>
    <P x={460} y={560} a={L(scene, 1, 0.3)}><T s="7: 57 < 60" size={56} color={RED} /></P>
    <P x={1000} y={560} a={L(scene, 1, 0.4)}><T s="11: 65 > 60" size={56} color={RED} /></P>
    <P x={160} y={680} a={L(scene, 1, 0.65)} style={{ fontSize: 64, fontWeight: 900 }}>3. List the cases in order</P>
    <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-first': SolFirst,
  'sol1-ten': SolTen,
  'sol1-nine': SolNine,
  'sol1-eight': SolEight,
  'sol2-nine': Sol2Nine,
  'sol2-eight': Sol2Eight,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: five bars (8, 9, 12, 15, 16), no numbers, dashed ceiling "2×", red "?" circle where the last bar touches. */
export const Thumb: React.FC = () => {
  const s = 28, bw = 84, gap = 24, base = 640;
  const vals = [8, 9, 12, 15, 16];
  const bx = (i: number) => 40 + i * (bw + gap);
  const cy = base - 16 * s;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Exactly</span>, <span key="b" style={{ color: RED }}>Double?</span>]}>
      <svg width={600} height={680} viewBox="0 0 600 680">
        <line x1={20} y1={base} x2={580} y2={base} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        {vals.map((v, i) => <rect key={i} x={bx(i)} y={base - v * s} width={bw} height={v * s} rx={10} fill={i === 0 ? VIO : GRN} />)}
        <line x1={20} y1={cy} x2={580} y2={cy} stroke={AMB} strokeWidth={8} strokeDasharray="22 14" />
        <text x={30} y={cy - 18} fontSize={64} fontWeight={900} fill={AMB}>2×</text>
        <circle cx={bx(4) + bw / 2} cy={cy} r={50} fill="none" stroke={RED} strokeWidth={10} />
        <text x={bx(4) + bw / 2} y={cy - 64} textAnchor="middle" fontSize={84} fontWeight={900} fill={RED}>?</text>
      </svg>
    </ThumbFrame>
  );
};
