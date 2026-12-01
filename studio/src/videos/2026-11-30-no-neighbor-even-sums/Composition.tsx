import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { Brace, RedX, type St, Tile, cx } from './nl';
import { Card, Chime, ERR, Eq, EqRev, GRN, OK, SLUG, Say, TICK, Tag, VIO, posAt, range } from './parts';

export { SLUG };

const AMB = '#f5a524';
const AMBT = '#c47d00'; // amber for text on white
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};
/** Frame (relative to the scene) a few frames before the end of line i (for the chime). */
const endOf = (s: Scene, i: number, before = 14) => s.lines[i].from + s.lines[i].frames - before;

const RA = 300; // centre y of the 1-16 row
const RB = 560; // centre y of the squeezed row
const TS = 92; // tile size
const oe = (i: number): St => (i % 2 ? 'odd' : 'even');
const PICKS = [2, 5, 9, 14];

/** A row of tiles 1..n whose centre y is `yc`; `blank` tiles show no number. */
const Row: React.FC<{ n: number; yc: number; size?: number; st?: (i: number, f: number) => St; appear?: (i: number) => number; end?: number; blank?: number[] }> = ({ n, yc, size = TS, st, appear, end, blank = [] }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (out < 0.01) return null;
  return (
    <>
      {range(n).map((k) => {
        const i = k + 1;
        return <Tile key={i} n={blank.includes(i) ? '' : i} x={cx(i)} y={yc - size / 2} size={size} st={st ? st(i, f) : 'plain'} o={(appear ? ease(f, appear(i), 10) : 1) * out} />;
      })}
    </>
  );
};

/** Curved arrow between two points with a label near the middle. */
const Curve: React.FC<{ x1: number; y1: number; x2: number; y2: number; label: string; start: number; end?: number; color?: string; dx?: number; size?: number }> = ({ x1, y1, x2, y2, label, start, end, color = C.muted, dx = 50, size = 44 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const p = ease(f, start, 20);
  const qx = x1, qy = y1 + 0.7 * (y2 - y1);
  const a = Math.atan2(y2 - qy, x2 - qx);
  const hl = 26;
  const head = [[x2, y2], [x2 - hl * Math.cos(a - 0.5), y2 - hl * Math.sin(a - 0.5)], [x2 - hl * Math.cos(a + 0.5), y2 - hl * Math.sin(a + 0.5)]];
  const mx = 0.25 * x1 + 0.5 * qx + 0.25 * x2, my = 0.25 * y1 + 0.5 * qy + 0.25 * y2;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <path d={`M ${x1} ${y1} Q ${qx} ${qy} ${x2} ${y2}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
        <polygon points={head.map((q) => q.join(',')).join(' ')} fill={color} opacity={p > 0.92 ? 1 : 0} />
      </svg>
      <div style={{ position: 'absolute', left: mx + dx - 80, width: 160, top: my - size / 2 - 4, textAlign: 'center', fontSize: size, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: o }}>{label}</div>
    </>
  );
};
const AY = RA + TS / 2 + 6; // arrow start under Row A
const BY = RB - TS / 2 - 6; // arrow end above Row B
const down = (a: number, b: number, label: string, start: number, end?: number) => <Curve x1={cx(a)} y1={AY} x2={cx(b)} y2={BY} label={label} start={start} end={end} />;
const up = (b: number, a: number, label: string, start: number, end?: number) => <Curve x1={cx(b)} y1={BY} x2={cx(a)} y2={AY} label={label} start={start} end={end} dx={-64} />;

/** A tile that hops (arc) from tile `a` to tile `b` of a row at centre y `yc`. */
const Hop: React.FC<{ a: number; b: number; yc: number; start: number; dur?: number; size?: number }> = ({ a, b, yc, start, dur = 16, size = TS }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const p = posAt(f, [[start, cx(a), yc - size / 2], [start + dur, cx(b), yc - size / 2, 46]]);
  return <Tile n={b} x={p.x} y={p.y} size={size} st="pick" />;
};

/** Outlined box (scan box, highlight). */
const Box: React.FC<{ x1: number; x2: number; y1: number; y2: number; color?: string; start: number; end?: number }> = ({ x1, x2, y1, y2, color = AMB, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const pulse = 1 + 0.03 * Math.sin(f / 5);
  return <div style={{ position: 'absolute', left: x1, top: y1, width: x2 - x1, height: y2 - y1, boxSizing: 'border-box', borderRadius: 24, border: `8px solid ${color}`, opacity: o, transform: `scale(${pulse})` }} />;
};

/** Pair brackets under a row: 1-2, 3-4, ... */
const PairBraces: React.FC<{ yc: number; start: (k: number) => number; end?: number; color?: (k: number) => string }> = ({ yc, start, end, color }) => (
  <>
    {range(6).map((k) => (
      <Brace key={k} x1={cx(2 * k + 1) - 42} x2={cx(2 * k + 2) + 42} y={yc + TS / 2 + 28} below label="" color={color ? color(k) : k % 2 ? '#b4bccb' : C.muted} start={start(k)} end={end} />
    ))}
  </>
);

/** Choice chips A-E; `green` = frame choice C turns green, `red` = per-chip [start, end?] windows. */
const CH = ['350', '358', '365', '385', '715'];
const Chips: React.FC<{ x: number; y: number; size?: number; green?: number; red?: Record<number, [number, number?]>; pulse?: (i: number) => number }> = ({ x, y, size = 52, green, red = {}, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const g = i === 2 && green !== undefined ? ease(f, green, 8) : 0;
        const r = red[i] ? ease(f, red[i][0], 8) * (red[i][1] === undefined ? 1 : 1 - ease(f, red[i][1]!, 8)) : 0;
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 8, 14)) : 0;
        const bg = g > r ? OK : r > 0 ? ERR : C.card;
        const on = Math.max(g, r);
        return (
          <div key={i} style={{ background: on > 0.02 ? bg : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(123,97,255,${pu})` : '4px solid transparent', transform: `scale(${1 + 0.08 * pu + 0.06 * on})` }}>
            <span style={{ opacity: on > 0.5 ? 0.85 : 1, color: on > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const TagC: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, children }) => (
  <Tag x={x} y={y} start={start} end={end} color={color} size={size} center>{children}</Tag>
);

/** Question text card (a text string with up to four highlighted phrases). */
const QText: React.FC<{ parts: [string, number | undefined][]; x: number; y: number; w: number; size: number; start?: number }> = ({ parts, x, y, w, size, start = -10 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    {parts.map(([t, m], i) => (m === undefined ? <span key={i}>{t}</span> : <Mark key={i} on={m}>{t}</Mark>))}
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bob = (k: number) => Math.sin((f + k * 21) / 14) * 6;
  const tx = wt(scene, 0, 'Not half');
  const pan = (x: number, label: string, k: number) => (
    <div style={{ position: 'absolute', left: x - 190, top: 500 + bob(k) * 0 + bob(k) * 0.0 + bob(k), width: 380, height: 120, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${C.muted}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, color: C.ink, opacity: ease(f, 8, 12), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{label}</div>
  );
  const barO = ease(f, at(scene, 0, 0.6), 12);
  return (
    <Bg>
      <Row n={16} yc={RA} st={(i) => (PICKS.includes(i) ? 'pick' : 'plain')} />
      {range(3).map((k) => (
        <Say key={k} x={(cx(PICKS[k]) + cx(PICKS[k + 1])) / 2} y={350} center start={6 + 6 * k} size={72} color={C.ink}>+</Say>
      ))}
      <Say x={1650} y={350} center start={26} size={72} color={C.ink}>= ?</Say>
      {pan(700, 'EVEN', 0)}
      {pan(1220, 'ODD', 3)}
      <div style={{ position: 'absolute', left: 560, top: 690, width: 800, height: 84, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${C.muted}`, background: C.card, opacity: barO, display: 'flex', fontSize: 52, fontWeight: 800, color: C.muted }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>half</div>
        <div style={{ width: 0, borderLeft: `6px dashed ${C.muted}`, margin: '8px 0' }} />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>half</div>
      </div>
      <div style={{ position: 'absolute', left: 960 - 55, top: 668, opacity: ease(f, tx, 8), transform: `scale(${1.5 - 0.5 * ease(f, tx, 8)})` }}>
        <RedX x={55} y={0} start={tx} size={110} />
      </div>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <Bg>
      <Row n={16} yc={190} size={84} appear={(i) => 4 + i} />
      <QText
        x={160} y={310} w={1600} size={54}
        parts={[
          ['', undefined],
          ['Four different numbers', at(scene, 0, 0.3)],
          [' are chosen from ', undefined],
          ['1, 2, …, 16', wt(scene, 0, 'one to sixteen')],
          [' so that ', undefined],
          ['no two of them are consecutive', wt(scene, 1, 'No two')],
          [' integers. How many such choices have an ', undefined],
          ['even sum', wt(scene, 1, 'even sum')],
          ['?', undefined],
        ]}
      />
      <Chips x={420} y={700} pulse={(i) => at(scene, 2, 0.1) + 14 * i} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t2 = wt(scene, 1, 'Two, five');
  const t3 = at(scene, 2, 0);
  const tbad = wt(scene, 2, 'five and six');
  const st = (i: number, f: number): St => {
    if (f >= t3) {
      if (i === 5 || i === 6) return f >= tbad - 8 ? 'grey' : 'pick';
      return [2, 14].includes(i) ? 'pick' : 'plain';
    }
    return f >= t2 && PICKS.includes(i) ? 'pick' : 'plain';
  };
  const bracket = (a: number, b: number, k: number) => <Brace key={k} x1={cx(a)} x2={cx(b)} y={RA - TS / 2 - 24} label="" color={GRN} start={t2 + 6 + 8 * k} end={t3} />;
  return (
    <Bg>
      <Row n={16} yc={RA} st={st} />
      {bracket(2, 5, 0)}
      {bracket(5, 9, 1)}
      {bracket(9, 14, 2)}
      <EqRev x={960} y={500} center start={t2 + 10} revAt={wt(scene, 1, 'thirty')} end={t3} pre="2 + 5 + 9 + 14 =" post="30" size={80} />
      <Tag x={960} y={620} center color={OK} start={wt(scene, 1, 'even')} end={t3} size={52}>✓ even sum</Tag>
      {/* L3: 2, 5, 6, 14 */}
      <Eq x={960} y={500} center start={t3 + 6} tex="2,\ 5,\ 6,\ 14" size={80} />
      <Brace x1={cx(5)} x2={cx(6)} y={RA + TS / 2 + 26} below label="neighbors" color={ERR} start={tbad - 8} size={48} />
      <RedX x={(cx(5) + cx(6)) / 2} y={RA + TS / 2 + 100} start={tbad} size={70} />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QText
      x={120} y={150} w={1100} size={42}
      parts={[['Four different numbers are chosen from 1, 2, …, 16 so that no two of them are consecutive integers. How many such choices have an even sum?', undefined]]}
    />
    <Chips x={130} y={560} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- squeeze ----------
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const tB = at(scene, 2, 0);
  const t3 = at(scene, 3, 0);
  const t4 = at(scene, 4, 0);
  const t5 = at(scene, 5, 0);
  const SQ: [number, number][] = [[2, 2], [5, 4], [9, 7], [14, 11]];
  const arrT = ['Two,', 'five', 'nine', 'fourteen'].map((p) => wt(scene, 2, p));
  const fillT = ['two, four', 'four, seven', 'seven, eleven', 'eleven.'].map((p) => wt(scene, 2, p));
  const topSt = (i: number): St => (i === 16 && f >= wt(scene, 5, 'sixteen') ? 'glow' : PICKS.includes(i) ? 'pick' : 'plain');
  const botSt = (i: number, ff: number): St => {
    const k = SQ.findIndex(([, b]) => b === i);
    if (k >= 0 && ff >= fillT[k]) return 'pick';
    if (i === 13 && ff >= wt(scene, 5, 'thirteen')) return 'glow';
    return 'plain';
  };
  const lab = ['−0', '−1', '−2', '−3'];
  const labT = ['zero', 'one,', 'two and', 'three.'].map((p) => wt(scene, 1, p));
  return (
    <Bg>
      <Row n={16} yc={RA} st={topSt} />
      <Row n={13} yc={RB} st={botSt} appear={(i) => tB + 2 * i} />
      {/* L2: labels under the picks */}
      {PICKS.map((p, k) => (
        <Say key={p} x={cx(p)} y={RA + TS / 2 + 24} center start={labT[k]} end={tB} size={56} color={VIO}>{lab[k]}</Say>
      ))}
      {/* L3: the curved arrows */}
      {SQ.map(([a, b], k) => down(a, b, lab[k], arrT[k], t5))}
      {/* L4: every gap shrinks by one */}
      <Brace x1={cx(2)} x2={cx(5)} y={RA - TS / 2 - 24} label="" color={C.muted} start={wt(scene, 3, 'Each gap')} end={t5} />
      <Brace x1={cx(5)} x2={cx(9)} y={RA - TS / 2 - 24} label="" color={C.muted} start={wt(scene, 3, 'Each gap') + 6} end={t5} />
      <Brace x1={cx(9)} x2={cx(14)} y={RA - TS / 2 - 24} label="" color={C.muted} start={wt(scene, 3, 'Each gap') + 12} end={t5} />
      <Brace x1={cx(2)} x2={cx(4)} y={RB + TS / 2 + 26} below label="−1" color={VIO} start={wt(scene, 3, 'shrinks')} end={t5} size={48} />
      <Brace x1={cx(4)} x2={cx(7)} y={RB + TS / 2 + 26} below label="−1" color={VIO} start={wt(scene, 3, 'shrinks') + 8} end={t5} size={48} />
      <Brace x1={cx(7)} x2={cx(11)} y={RB + TS / 2 + 26} below label="−1" color={VIO} start={wt(scene, 3, 'shrinks') + 16} end={t5} size={48} />
      <Say x={620} y={745} center start={wt(scene, 3, 'at least two')} end={t4} size={60} color={C.ink}>gap: at least 2</Say>
      <Say x={1210} y={745} center start={wt(scene, 3, 'at least one')} end={t4} size={60} color={VIO}>→ at least 1</Say>
      {/* L5 */}
      <TagC x={560} y={745} start={t4 + 6} end={t5} color={OK} size={48}>still all different</TagC>
      <TagC x={1280} y={745} start={wt(scene, 4, 'neighbors')} end={t5} color={OK} size={48}>neighbors are fine</TagC>
      {/* L6: the biggest */}
      <Curve x1={cx(16)} y1={AY} x2={cx(13)} y2={BY} label="−3" start={at(scene, 5, 0.2)} />
      <EqRev x={960} y={730} center start={t5 + 6} revAt={wt(scene, 5, 'thirteen')} pre="16 - 3 =" post="13" size={72} />
    </Bg>
  );
};

// ---------- back ----------
const Back: SceneComponent = ({ scene }) => {
  const t2 = at(scene, 2, 0);
  const t3 = at(scene, 3, 0);
  const t4 = at(scene, 4, 0);
  const UP: [number, number][] = [[3, 3], [4, 5], [8, 10], [13, 16]];
  const lab = ['+0', '+1', '+2', '+3'];
  const arrT = ['zero', 'one,', 'two and', 'three.'].map((p) => wt(scene, 0, p));
  const fillT = ['three, five', 'five, ten', 'ten, sixteen', 'sixteen.'].map((p) => wt(scene, 0, p));
  const topSt = (i: number, f: number): St => {
    const k = UP.findIndex(([, a]) => a === i);
    return k >= 0 && f >= fillT[k] ? 'pick' : 'plain';
  };
  const botSt = (i: number, f: number): St => ([3, 4, 8, 13].includes(i) && f < t4 ? 'pick' : 'plain');
  return (
    <Bg>
      <Row n={16} yc={RA} st={topSt} end={t4} />
      <Row n={13} yc={RB} st={botSt} />
      {UP.map(([b, a], k) => up(b, a, lab[k], arrT[k], t2))}
      {/* L2 */}
      <Say x={960} y={700} center start={wt(scene, 1, 'So each')} end={t2} size={50} color={C.ink}>no-neighbor picks, 1–16  ⇄  any 4 numbers, 1–13</Say>
      {/* L3 */}
      <EqRev x={960} y={690} center start={wt(scene, 2, 'We took off')} revAt={wt(scene, 2, 'six')} end={t3} pre="0 + 1 + 2 + 3 =" post="6" size={80} />
      {/* L4 */}
      <TagC x={420} y={715} start={t3 + 6} end={t4} color={OK} size={52}>6 is even</TagC>
      <EqRev x={1060} y={690} center start={wt(scene, 3, 'Thirty')} revAt={wt(scene, 3, 'twenty-four')} end={t4} pre="30 - 6 =" post="24" size={80} />
      <TagC x={1610} y={715} start={wt(scene, 3, 'still even')} end={t4} color={OK} size={52}>even → even</TagC>
      {/* L5 */}
      <Say x={960} y={390} center start={t4 + 4} size={68} color={C.ink}>4 numbers from 1–13, even sum</Say>
    </Bg>
  );
};

// ---------- cases ----------
const CY = 446; // card top
const CHH = 340;
const Cases: SceneComponent = ({ scene }) => {
  const c1 = { x: 80, w: 520 }, c2 = { x: 620, w: 660 }, c3 = { x: 1300, w: 540 };
  const Cd = ({ c, k, label }: { c: { x: number; w: number }; k: number; label: string }) => {
    const t = wt(scene, 1, ['zero', 'two or', 'four of'][k]);
    return (
      <>
        <Card x={c.x} y={CY} w={c.w} start={t} style={{ height: CHH, border: `5px solid ${C.line}` }} />
        <Say x={c.x + c.w / 2} y={CY + 8} center start={t + 4} size={56} color={VIO}>{label}</Say>
      </>
    );
  };
  const m1 = c1.x + c1.w / 2, m3 = c3.x + c3.w / 2;
  return (
    <Bg>
      <Chips x={560} y={120} size={48} green={wt(scene, 7, 'Choice C')} />
      <Row n={13} yc={RA} st={(i) => oe(i)} />
      <TagC x={500} y={372} start={at(scene, 0, 0.05)} color={VIO} size={48}>7 odd</TagC>
      <TagC x={1000} y={372} start={wt(scene, 0, 'six even')} color={AMB} size={48}>6 even</TagC>
      {Cd({ c: c1, k: 0, label: '0 odd' })}
      {Cd({ c: c2, k: 1, label: '2 odd' })}
      {Cd({ c: c3, k: 2, label: '4 odd' })}
      {/* L3-L4: zero odds */}
      <Say x={m1} y={CY + 76} center start={wt(scene, 2, 'four of the six')} end={wt(scene, 3, 'That gives')} size={48} color={AMBT}>4 of the 6 evens</Say>
      <Eq x={m1} y={CY + 140} center start={wt(scene, 2, 'In order')} end={wt(scene, 3, 'That gives')} tex="6\times5\times4\times3" size={60} color={AMBT} />
      <TagC x={m1} y={CY + 252} start={wt(scene, 3, 'twenty-four orders')} color={C.muted} size={48}>24 = 4×3×2×1</TagC>
      <EqRev x={m1} y={CY + 108} center start={wt(scene, 3, 'That gives')} revAt={wt(scene, 3, 'fifteen')} pre="\dfrac{6\times5\times4\times3}{24}=" post="15" size={46} postColor={AMBT} />
      {/* L5: two odds, two evens */}
      <EqRev x={c2.x + 12} y={CY + 105} start={wt(scene, 4, 'Two odds')} revAt={wt(scene, 4, 'twenty-one')} pre="\color{#7b61ff}\dfrac{7\times6}{2}=" post="21" size={44} postColor={VIO} />
      <EqRev x={c2.x + 335} y={CY + 105} start={wt(scene, 4, 'Two evens')} revAt={wt(scene, 4, 'is fifteen')} pre="\color{#c47d00}\dfrac{6\times5}{2}=" post="15" size={44} postColor={AMBT} />
      <EqRev x={c2.x + c2.w / 2} y={CY + 240} center start={at(scene, 5, 0.05)} revAt={wt(scene, 5, 'three hundred')} pre="21\times15=" post="315" size={56} />
      {/* L7: four odds */}
      <EqRev x={m3} y={CY + 130} center start={at(scene, 6, 0.1)} revAt={wt(scene, 6, 'thirty-five')} pre="\dfrac{7\times6\times5\times4}{24}=" post="35" size={44} postColor={VIO} />
      {/* L8: the total */}
      <EqRev x={960} y={792} center start={at(scene, 7, 0.04)} revAt={wt(scene, 7, 'three hundred sixty-five')} pre="15 + 315 + 35 =" post="365" size={52} postColor={OK} />
      <Chime at={endOf(scene, 7)} />
    </Bg>
  );
};

// ---------- pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tHop = wt(scene, 4, 'Swap');
  const tScan = wt(scene, 3, 'Find the first');
  const tBox = wt(scene, 4, "That's one");
  const t5 = at(scene, 4, 0);
  const picked = at(scene, 3, 0.1);
  const st = (i: number, ff: number): St => {
    if (ff >= picked && ff < tHop && [2, 3, 4, 9].includes(i)) return 'pick';
    if (ff >= tHop && ff < tHop + 16 && [3, 4, 9].includes(i)) return 'pick';
    if (ff >= tHop + 16 && [1, 3, 4, 9].includes(i)) return 'pick';
    return oe(i);
  };
  const t6 = at(scene, 5, 0);
  void f;
  return (
    <Bg>
      <Row n={13} yc={RA} st={st} />
      <Hop a={2} b={1} yc={RA} start={tHop} />
      {/* L2: all the groups */}
      <EqRev x={960} y={500} center start={at(scene, 1, 0.05)} revAt={wt(scene, 1, 'Seven hundred')} end={at(scene, 5, 0)} pre="\dfrac{13\times12\times11\times10}{24}=" post="715" size={64} />
      {/* L3: partners */}
      <PairBraces yc={RA} start={(k) => (k < 2 ? wt(scene, 2, ['one with two', 'three with four'][k]) : wt(scene, 2, 'up to') + 12 * (k - 2))} />
      <TagC x={cx(13)} y={405} start={wt(scene, 2, 'Thirteen is alone')} color={C.muted} size={40}>no partner</TagC>
      {/* L4-L5: scan, stop on the first split pair */}
      <Box x1={cx(1) - 56} x2={cx(2) + 56} y1={RA - TS / 2 - 14} y2={RA + TS / 2 + 14} color={AMB} start={tScan} />
      <TagC x={Math.max((cx(1) + cx(2)) / 2, 260)} y={425} start={tBox} color={AMB} size={44}>first split pair</TagC>
      {/* L6: the sum drops by one */}
      <EqRev x={760} y={540} center start={t6 + 4} revAt={wt(scene, 5, 'eighteen')} pre="2 + 3 + 4 + 9 =" post="18" size={72} />
      <TagC x={1180} y={645} start={wt(scene, 5, 'drops')} color={ERR} size={52}>−1</TagC>
      <EqRev x={760} y={740} center start={wt(scene, 5, 'to seventeen') - 6} revAt={wt(scene, 5, 'seventeen')} pre="1 + 3 + 4 + 9 =" post="17" size={72} />
      <TagC x={1440} y={760} start={wt(scene, 5, 'Even flips')} color={VIO} size={52}>even → odd</TagC>
    </Bg>
  );
};

// ---------- couples ----------
const Couples: SceneComponent = ({ scene }) => {
  const tHop = wt(scene, 0, 'Swap back');
  const t1 = at(scene, 1, 0);
  const t2 = at(scene, 2, 0);
  const t3 = at(scene, 3, 0);
  const t4 = at(scene, 4, 0);
  const t5 = at(scene, 5, 0);
  const t6 = at(scene, 6, 0);
  const t7 = at(scene, 7, 0);
  const st = (i: number, f: number): St => {
    if (f >= t3) return i === 13 ? 'pick' : oe(i);
    if (f >= t2) return [1, 2, 7, 8].includes(i) ? 'pick' : oe(i);
    if (f < tHop) return [1, 3, 4, 9].includes(i) ? 'pick' : oe(i);
    if (f < tHop + 16) return [3, 4, 9].includes(i) ? 'pick' : oe(i);
    return [2, 3, 4, 9].includes(i) ? 'pick' : oe(i);
  };
  const Grp: React.FC<{ x: number; tex: string; parity: string; col: string; start: number; end: number }> = ({ x, tex, parity, col, start, end }) => (
    <Card x={x} y={540} w={720} start={start} end={end} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, height: 130, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={52} />
      <span style={{ background: col, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 800 }}>{parity}</span>
    </Card>
  );
  const chipX = (k: number) => 960 + (k - 2.5) * 200;
  const f = useCurrentFrame();
  const whole = (k: number) => [0, 3].includes(k);
  const shake = f >= t3 + 10 && f < t4 ? Math.sin((f - t3) * 1.6) * 8 * (1 - ease(f, t4 - 20, 18)) : 0;
  return (
    <Bg>
      <Chips x={560} y={120} size={48} green={wt(scene, 7, 'Choice C')} />
      <Row n={13} yc={RA} st={st} />
      <Hop a={1} b={2} yc={RA} start={tHop} />
      <PairBraces yc={RA} start={() => -20} />
      <PairBraces yc={RA} start={(k) => (whole(k) ? t2 + 10 : 99999)} color={() => OK} />
      {/* L1 */}
      <Box x1={cx(1) - 56} x2={cx(2) + 56} y1={RA - TS / 2 - 14} y2={RA + TS / 2 + 14} color={AMB} start={-10} end={t1} />
      <TagC x={960} y={470} start={wt(scene, 0, 'odd flips')} end={t1} color={AMB} size={56}>odd → even</TagC>
      <TagC x={Math.max((cx(1) + cx(2)) / 2, 260)} y={425} start={wt(scene, 0, 'Always use')} end={t1} color={AMB} size={44}>first split pair</TagC>
      {/* L2: couples */}
      <Grp x={90} tex="\{2,3,4,9\}:\ 18" parity="even" col={AMB} start={t1 + 8} end={t2} />
      <Grp x={1110} tex="\{1,3,4,9\}:\ 17" parity="odd" col={VIO} start={t1 + 8} end={t2} />
      <Say x={960} y={560} center start={t1 + 14} end={t2} size={84} color={C.muted}>⇄</Say>
      {/* L3: whole pairs only */}
      <TagC x={960} y={500} start={wt(scene, 2, 'no split pair')} end={t3} color={OK} size={52}>no split pair</TagC>
      {/* L4: thirteen */}
      <div style={{ position: 'absolute', left: shake, top: 0 }}>
        <Say x={960} y={520} center start={t3 + 8} end={t4} size={56} color={ERR}>13 + 3 others: can't make whole pairs</Say>
      </div>
      <RedX x={370} y={512} start={t3 + 20} end={t4} size={64} />
      {/* L5: choose two of six pairs */}
      {range(6).map((k) => {
        const o = ease(f, t4 + 6 + 4 * k, 10) * (1 - ease(f, t6, 10));
        const sel = k === 0 || k === 3;
        return (
          <div key={k} style={{ position: 'absolute', left: chipX(k) - 90, top: 440, width: 180, height: 84, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${sel ? OK : C.muted}`, background: sel ? 'rgba(33,196,93,0.14)' : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
            {2 * k + 1}–{2 * k + 2}
          </div>
        );
      })}
      <EqRev x={960} y={600} center start={t4 + 30} revAt={wt(scene, 4, 'fifteen')} end={t5} pre="\dfrac{6\times5}{2}=" post="15" size={80} />
      {/* L6: each pair is odd */}
      {range(6).map((k) => {
        const o = ease(f, wt(scene, 5, 'Each pair') + 6 * k, 10) * (1 - ease(f, t6, 10));
        return o < 0.01 ? null : <div key={k} style={{ position: 'absolute', left: chipX(k) - 60, top: 545, width: 120, textAlign: 'center', background: VIO, color: '#fff', borderRadius: 999, fontSize: 40, fontWeight: 800, opacity: o }}>odd</div>;
      })}
      <Say x={960} y={640} center start={wt(scene, 5, 'two odds')} end={t6} size={68} color={C.ink}>odd + odd = even</Say>
      <TagC x={960} y={740} start={wt(scene, 5, 'all fifteen')} end={t6} color={AMB} size={52}>all 15 are even</TagC>
      {/* L7 */}
      <Say x={960} y={470} center start={wt(scene, 6, 'Even sums')} end={t7} size={80} color={C.ink}>even = odd + 15</Say>
      <Eq x={960} y={600} center start={wt(scene, 6, 'Add fifteen')} end={t7} tex="715 + 15" size={96} />
      {/* L8 */}
      <EqRev x={960} y={440} center start={t7 + 4} revAt={wt(scene, 7, 'three hundred sixty-five')} pre="\dfrac{730}{2}=" post="365" size={88} postColor={OK} />
      <Chime at={endOf(scene, 7)} volume={0.2} />
      {/* L9 */}
      <Card x={260} y={712} w={1400} start={at(scene, 8, 0.05)} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', padding: '22px 36px', border: `6px solid ${VIO}` }}>
        Need only even vs odd? Pair up and swap
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TC = { x: 260, y: 215, w: 1400, h: 460 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ts = [0, 1, 2, 3, 4].map((i) => at(scene, i, 0));
  const TCard: React.FC<{ a: number; b?: number }> = ({ a, b }) => <Card x={TC.x} y={TC.y} w={TC.w} start={a + 2} end={b} color={ERR} style={{ height: TC.h }} />;
  return (
    <Bg>
      <Chips x={420} y={700} green={-10} red={{ 0: [ts[0], ts[1]], 1: [ts[1], ts[2]], 3: [ts[2], ts[4]], 4: [ts[4]] }} />
      <TCard a={ts[0]} b={ts[1]} />
      <TCard a={ts[1]} b={ts[2]} />
      <TCard a={ts[2]} b={ts[4]} />
      <TCard a={ts[4]} />
      {/* L1: A */}
      <Eq x={960} y={310} center start={wt(scene, 0, 'counts the odd')} end={ts[1]} tex="715 - 365 = 350" size={88} />
      <TagC x={960} y={470} start={wt(scene, 0, 'counts the odd')} end={ts[1]} color={VIO} size={52}>odd sums</TagC>
      {/* L2: B */}
      <Say x={960} y={290} center start={wt(scene, 1, 'half of')} end={ts[2]} size={64} color={C.ink}>half of 715, rounded up</Say>
      <Say x={960} y={380} center start={wt(scene, 1, 'half of') + 14} end={ts[2]} size={88} color={ERR}>= 358</Say>
      <TagC x={960} y={520} start={wt(scene, 1, 'But the even')} end={ts[2]} color={OK} size={52}>even sums win by 15</TagC>
      {/* L3: D */}
      <div style={{ position: 'absolute', left: 960, top: 260, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, wt(scene, 2, 'picking'), 12) * (1 - ease(f, ts[4], 10)) }}>
        <span>all-even group, from</span>
        <span style={{ color: ERR, fontSize: 96, textDecoration: ease(f, wt(scene, 2, 'seven numbers') + 20, 8) > 0.5 ? 'line-through' : 'none', textDecorationThickness: 9 }}>7</span>
        <span style={{ color: OK, fontSize: 96, opacity: ease(f, wt(scene, 2, 'not six'), 10) }}>6</span>
        <span>numbers</span>
      </div>
      {/* L4 */}
      <div style={{ position: 'absolute', left: 960, top: 390, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 22, fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, wt(scene, 3, 'That makes'), 12) * (1 - ease(f, ts[4], 10)) }}>
        <span style={{ color: ERR }}>35</span>
        <span style={{ fontSize: 52, fontWeight: 800 }}>instead of</span>
        <span style={{ color: OK }}>15</span>
      </div>
      <Eq x={900} y={500} center start={wt(scene, 3, 'the total')} end={ts[4]} tex="35 + 315 + 35 = 385" size={72} />
      <TagC x={1440} y={500} start={wt(scene, 3, 'grows by')} end={ts[4]} color={ERR} size={52}>+20</TagC>
      {/* L5: E */}
      <Eq x={960} y={310} center start={at(scene, 4, 0.1)} tex="365 + 350 = 715" size={88} />
      <TagC x={760} y={430} start={wt(scene, 4, 'even sums')} color={AMB} size={48}>even</TagC>
      <TagC x={1130} y={430} start={wt(scene, 4, 'odd sums')} color={VIO} size={48}>odd</TagC>
      <Say x={960} y={530} center start={wt(scene, 4, 'every pick')} size={52} color={ERR}>all picks, not just the even ones</Say>
    </Bg>
  );
};

// ---------- variant ----------
const VText: React.FC<{ x: number; y: number; w: number; size: number; m?: [number, number] }> = ({ x, y, w, size, m }) => (
  <QText
    x={x} y={y} w={w} size={size}
    parts={[
      ['Choose ', undefined],
      ['3 different numbers from 1 to 11', m?.[0]],
      [' so that ', undefined],
      ['no two are consecutive', m?.[1]],
      ['. How many choices have an even sum?', undefined],
    ]}
  />
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Row n={11} yc={RA} appear={(i) => 4 + i} />
    <VText x={160} y={450} w={1600} size={54} m={[at(scene, 0, 0.3), wt(scene, 1, 'no two')]} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VText x={120} y={190} w={1100} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const t2 = at(scene, 2, 0);
  const t3 = at(scene, 3, 0);
  const t4 = at(scene, 4, 0);
  const t5 = at(scene, 5, 0);
  const gen: [number, number][] = [[2, 2], [5, 4], [9, 7]];
  const lab = ['−0', '−1', '−2'];
  const arrT = ['zero', 'one and', 'two.'].map((p) => wt(scene, 0, p));
  const tB = wt(scene, 0, 'Now');
  const tFill = wt(scene, 0, 'any three');
  const move = ease(f, t3, 24);
  const rb = RB + (RA - RB) * move;
  const colT = wt(scene, 3, 'five odd');
  const topSt = (i: number): St => (gen.some(([a]) => a === i) ? 'pick' : 'plain');
  const botSt = (i: number, ff: number): St => {
    if (ff >= colT) return oe(i);
    if (ff < t3 && ff >= tFill && gen.some(([, b]) => b === i)) return 'pick';
    return 'plain';
  };
  return (
    <Bg>
      <Row n={11} yc={RA} st={topSt} blank={gen.map(([a]) => a)} end={t3} />
      <Row n={9} yc={rb} st={botSt} appear={(i) => tB + 2 * i} blank={f < t3 ? gen.map(([, b]) => b) : []} />
      {gen.map(([a, b], k) => down(a, b, lab[k], arrT[k], t3))}
      {/* L2 */}
      <EqRev x={560} y={635} center start={t1 + 4} revAt={wt(scene, 1, 'three in total')} end={t2} pre="0 + 1 + 2 =" post="3" size={80} />
      <TagC x={1180} y={648} start={wt(scene, 1, 'Three is odd')} end={t2} color={VIO} size={52}>3 is odd</TagC>
      <TagC x={960} y={745} start={wt(scene, 1, 'so even and odd')} end={t2} color={ERR} size={52}>even ↔ odd swap!</TagC>
      {/* L3 */}
      <Say x={960} y={660} center start={t2 + 4} end={t3} size={72} color={C.ink}>even before = odd after</Say>
      {/* L4 */}
      <TagC x={500} y={372} start={wt(scene, 3, 'five odd')} color={VIO} size={48}>5 odd</TagC>
      <TagC x={900} y={372} start={wt(scene, 3, 'four even')} color={AMB} size={48}>4 even</TagC>
      {/* L5 */}
      <Say x={120} y={505} start={wt(scene, 4, 'One odd')} size={44} color={VIO}>1 odd</Say>
      <EqRev x={330} y={460} start={wt(scene, 4, 'One odd')} revAt={wt(scene, 4, 'thirty')} pre="5\times\dfrac{4\times3}{2}=5\times6=" post="30" size={56} />
      <Say x={120} y={680} start={wt(scene, 4, 'Three odds')} size={44} color={VIO}>3 odd</Say>
      <EqRev x={330} y={632} start={wt(scene, 4, 'Three odds')} revAt={wt(scene, 4, 'ten', 1) - 20} pre="\dfrac{5\times4\times3}{6}=" post="10" size={56} />
      {/* L6 */}
      <EqRev x={1490} y={500} center start={t5 + 4} revAt={wt(scene, 5, 'forty')} pre="30 + 10 =" post="40" size={88} postColor={OK} />
      <Card x={1170} y={650} w={640} start={wt(scene, 5, 'Forget')} color={ERR} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', padding: '16px 24px' }}>
        forget the flip: <span style={{ color: ERR }}>44</span>
      </Card>
      <Chime at={endOf(scene, 5)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const mini = (xs: number[], x0: number, t: number) => xs.map((n, k) => <Tile key={k} n={n} x={x0 + k * 130} y={330} size={100} st="pick" o={ease(f, t + 6 * k, 8)} />);
  return (
    <Bg>
      <Card x={160} y={140} w={1600} start={at(scene, 0, 0.1)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        Squeeze out the no-neighbor rule
      </Card>
      {mini([2, 5, 9, 14], 300, at(scene, 0, 0.3))}
      <Say x={960} y={325} center start={at(scene, 0, 0.45)} size={110} color={VIO}>→</Say>
      <Say x={960} y={445} center start={at(scene, 0, 0.45)} size={44} color={C.muted}>squeeze</Say>
      {mini([2, 4, 7, 11], 1160, at(scene, 0, 0.55))}
      <Card x={160} y={540} w={1600} start={wt(scene, 0, 'then check')} end={t1} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        Then check what the squeeze did to the sum
      </Card>
      <Card x={80} y={540} w={860} start={t1 + 6} color={OK} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 30px' }}>
        Take off an even total: even stays even, odd stays odd
      </Card>
      <Card x={980} y={540} w={860} start={wt(scene, 1, 'Take off an odd')} color={VIO} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 30px' }}>
        Take off an odd total: even and odd swap
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  squeeze: Squeeze,
  back: Back,
  cases: Cases,
  pairs: Pairs,
  couples: Couples,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: "Not 50-50!" over the tiles 1-16 with four picks ----------
export const Thumb: React.FC = () => {
  const P = 82, S = 74, X0 = 8;
  const c = (i: number) => X0 + ((i - 1) % 8) * P + S / 2;
  const ry = (i: number) => (i <= 8 ? 120 : 250);
  const pk = [2, 5, 9, 14];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Not</span>, <span key="b" style={{ color: VIO }}>50-50!</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {range(16).map((k) => {
          const i = k + 1;
          const on = pk.includes(i);
          return (
            <g key={i}>
              <rect x={c(i) - S / 2} y={ry(i)} width={S} height={S} rx={14} fill={on ? GRN : '#fff'} stroke={on ? GRN : '#c4cad6'} strokeWidth={4} />
              <text x={c(i)} y={ry(i) + 52} textAnchor="middle" fontSize={42} fontWeight={900} fill={on ? '#fff' : C.ink}>{i}</text>
            </g>
          );
        })}
        <path d={`M ${c(2)} ${120 - 12} V ${120 - 26} H ${c(5)} V ${120 - 12}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${c(9)} ${250 - 12} V ${250 - 26} H ${c(14)} V ${250 - 12}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        <text x={340} y={500} textAnchor="middle" fontSize={120} fontWeight={900} fill={C.ink}>+ … = ?</text>
      </svg>
    </ThumbFrame>
  );
};
