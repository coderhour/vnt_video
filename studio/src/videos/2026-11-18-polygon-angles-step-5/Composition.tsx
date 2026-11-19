import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, Fade, MarkIcon, OK, SLUG, Say, TICK, Tag, range, win } from './parts';
import { SPEECH } from './speech';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame (relative to the scene) where `phrase` starts (w = 0) or ends (w = 1) in line i, mapped onto the speech-only time of the WAV. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  const segs: number[][] = SPEECH[s.id]?.[i] ?? [[0, s.lines[i].frames]];
  const total = segs.reduce((a, g) => a + (g[1] - g[0]), 0);
  let target = Math.min(0.985, Math.max(0, (k + w * phrase.length) / t.length)) * total;
  for (const g of segs) {
    const len = g[1] - g[0];
    if (target <= len) return s.lines[i].from + Math.round(g[0] + target);
    target -= len;
  }
  return s.lines[i].from + s.lines[i].frames - 4;
};

const IN = C.violet; // inside angles
const OUT = '#f08a00'; // outside angles
const D = '^{\\circ}';
type P = [number, number];

// ---------- geometry ----------
const V: P[] = [[404, 677], [602, 677], [729, 496], [677, 302], [540, 223], [417, 244], [340, 322], [311, 430], [333, 554]];
const EXT = [60, 55, 50, 45, 40, 35, 30, 25, 20];
const dirTo = (a: P, b: P) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const wrap = (d: number) => {
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};
const at9 = (i: number) => V[((i % 9) + 9) % 9];
const arcD = (c: P, a0: number, a1: number, r: number) => {
  const d = wrap(a1 - a0);
  const p0 = [c[0] + r * Math.cos(a0), c[1] + r * Math.sin(a0)];
  const p1 = [c[0] + r * Math.cos(a0 + d), c[1] + r * Math.sin(a0 + d)];
  return `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p1[0]} ${p1[1]}`;
};
const bis = (c: P, a0: number, a1: number, r: number): P => {
  const m = a0 + wrap(a1 - a0) / 2;
  return [c[0] + r * Math.cos(m), c[1] + r * Math.sin(m)];
};
const ext = (i: number) => ({ a0: dirTo(at9(i - 1), at9(i)), a1: dirTo(at9(i), at9(i + 1)) });
const int = (i: number) => ({ a0: dirTo(at9(i), at9(i + 1)), a1: dirTo(at9(i), at9(i - 1)) });

const SvgText: React.FC<{ x: number; y: number; size?: number; color: string; start: number; end?: number; anchor?: 'middle' | 'start'; children: React.ReactNode }> = ({ x, y, size = 48, color, start, end, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.01) return null;
  return (
    <text x={x} y={y + 14} fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} textAnchor={anchor} opacity={o} stroke={C.bg} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
};

const ExtArc: React.FC<{ i: number; start: number; end?: number; label?: string; labelStart?: number; r?: number; w?: number; hot?: number }> = ({ i, start, end, label, labelStart, r = 54, w = 8, hot = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.01) return null;
  const { a0, a1 } = ext(i);
  const c = at9(i);
  const lp = bis(c, a0, a1, r + 56);
  return (
    <>
      <path d={arcD(c, a0, a1, r)} fill="none" stroke={OUT} strokeWidth={w + 6 * hot} strokeLinecap="round" opacity={o} />
      {label && <SvgText x={lp[0] + 14} y={lp[1]} size={46} color={OUT} start={labelStart ?? start} end={end}>{label}</SvgText>}
    </>
  );
};
const IntArc: React.FC<{ i: number; start: number; end?: number; label?: string; labelStart?: number; r?: number; dist?: number }> = ({ i, start, end, label, labelStart, r = 44, dist = 84 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.01) return null;
  const { a0, a1 } = int(i);
  const c = at9(i);
  const lp = bis(c, a0, a1, dist);
  return (
    <>
      <path d={arcD(c, a0, a1, r)} fill="none" stroke={IN} strokeWidth={8} strokeLinecap="round" opacity={o} />
      {label && <SvgText x={lp[0]} y={lp[1]} size={46} color={IN} start={labelStart ?? start} end={end}>{label}</SvgText>}
    </>
  );
};
const Ray: React.FC<{ i: number; start: number; end?: number }> = ({ i, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.01) return null;
  const { a0 } = ext(i);
  const c = at9(i);
  const L = 100 * o;
  return <line x1={c[0]} y1={c[1]} x2={c[0] + L * Math.cos(a0)} y2={c[1] + L * Math.sin(a0)} stroke={C.muted} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />;
};
const Nine: React.FC<{ start: number; dur?: number; dim?: number }> = ({ start, dur = 70, dim = 1 }) => {
  const f = useCurrentFrame();
  const p = start < 0 ? 1 : ease(f, start, dur);
  return <Poly pts={V} progress={p} color={C.primary} fill={C.primary} fillOpacity={0.12 * dim} width={8} />;
};

// ---------- the open chain (before the pause: never a closed polygon) ----------
const CH: P[] = [[300, 640], [560, 640], [720, 480], [760, 300], [700, 170]];
const CL: P[] = [[511, 520], [606, 417], [631, 314]];
const Chain: React.FC<{ texts: string[]; times: number[]; pulse?: number[]; id: string; dim?: number; arrows?: number[]; arrowLabel?: string }> = ({ texts, times, pulse = [], id, dim = 1, arrows, arrowLabel = '+5' }) => {
  const f = useCurrentFrame();
  const corners = [1, 2, 3];
  return (
    <g opacity={dim}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={CH[3][0]} y1={CH[3][1]} x2={CH[4][0]} y2={CH[4][1]}>
          <stop offset="0" stopColor={C.primary} stopOpacity={1} />
          <stop offset="1" stopColor={C.primary} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polyline points={CH.slice(0, 4).map((p) => p.join(',')).join(' ')} fill="none" stroke={C.primary} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={CH[3][0]} y1={CH[3][1]} x2={CH[4][0]} y2={CH[4][1]} stroke={`url(#${id})`} strokeWidth={9} strokeDasharray="16 14" strokeLinecap="round" />
      <text x={CH[4][0] + 50} y={CH[4][1] + 25} fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={C.muted} opacity={0.7}>…</text>
      {corners.map((ci, k) => {
        const c = CH[ci];
        const a0 = dirTo(c, CH[ci - 1]);
        const a1 = dirTo(c, CH[ci + 1]);
        const pu = pulse[k] === undefined ? 0 : ease(f, pulse[k], 6) * (1 - ease(f, pulse[k] + 10, 16));
        return (
          <g key={k}>
            <path d={arcD(c, a0, a1, 46)} fill="none" stroke={IN} strokeWidth={8 + 5 * pu} strokeLinecap="round" opacity={win(f, times[k])} />
            <g transform={`translate(${CL[k][0]} ${CL[k][1]}) scale(${1 + 0.22 * pu}) translate(${-CL[k][0]} ${-CL[k][1]})`}>
              <SvgText x={CL[k][0]} y={CL[k][1]} size={52} color={IN} start={times[k]}>{texts[k]}</SvgText>
            </g>
          </g>
        );
      })}
      {arrows &&
        [0, 1].map((k) => {
          const b = CL[k + 1];
          const o = win(f, arrows[k]);
          if (o < 0.01) return null;
          return (
            <text key={k} x={b[0] - 112} y={b[1] + 14} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={OUT} textAnchor="middle" stroke={C.bg} strokeWidth={9} paintOrder="stroke">
              {arrowLabel}
            </text>
          );
        })}
    </g>
  );
};

// ---------- cards ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; m?: (number | undefined)[]; variant?: boolean }> = ({ x, y, w, size, start = -10, m = [], variant }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '18px 32px' }}>
      {variant ? (
        <>
          A convex polygon's <M on={m[0]}>inside angles</M>: <M on={m[1]}>95°, 105°, 115°, …</M> <M on={m[2]}>Each 10° more.</M> <M on={m[3]}>How many sides?</M>
        </>
      ) : (
        <>
          The <M on={m[0]}>interior angles of a convex polygon, from smallest to largest,</M> are <M on={m[1]}>120°, 125°, 130°, and so on,</M> <M on={m[2]}>each 5° more</M> than the one before. <M on={m[3]}>How many sides</M> does the polygon have?
        </>
      )}
    </Card>
  );
};
const CHOICES = ['8', '9', '12', '16', '25'];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const T = (p: string, w = 0) => wt(scene, 0, p, w);
  const f = useCurrentFrame();
  const cardAt = T('rules it out', 0.5);
  const chipsOut = 1 - ease(f, cardAt - 14, 10);
  const p16 = pop(f, T('Sixteen'));
  const pc = ease(f, T('one small word'), 12);
  return (
    <Bg>
      <Stage>
        <Chain id="g-intro" texts={['120°', '125°', '130°']} times={[-1, -1, -1]} />
      </Stage>
      <div style={{ opacity: chipsOut }}>
        <div style={{ position: 'absolute', left: 1010, top: 190, transform: `scale(${p16})`, transformOrigin: 'left top', background: ERR, color: '#fff', borderRadius: 40, padding: '6px 54px', fontSize: 140, fontWeight: 900, whiteSpace: 'nowrap' }}>16 sides?</div>
        <Tag x={1010} y={400} start={T('add up')} color={OK} size={60}>✓ angles add up</Tag>
        <div style={{ position: 'absolute', left: 1010, top: 540, opacity: pc, transform: `translateY(${(1 - pc) * 20}px)`, background: C.violetSoft, border: `6px solid ${IN}`, borderRadius: 36, padding: '8px 48px', fontSize: 110, fontWeight: 900, color: IN, whiteSpace: 'nowrap' }}>convex ?</div>
      </div>
      <QCard x={980} y={140} w={880} size={44} start={cardAt - 2} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  return (
    <Bg>
      <Stage>
        <Chain id="g-q" texts={['120°', '125°', '130°']} times={[-1, -1, -1]} pulse={[T(1, 'one hundred twenty,'), T(1, 'one hundred twenty-five'), T(1, 'one hundred thirty')]} />
      </Stage>
      <QCard x={980} y={140} w={880} size={44} start={-10} m={[T(0, 'interior'), T(1, 'one hundred twenty,'), T(2, 'Each angle'), T(2, 'How many')]} />
      <ChoiceRow x={1000} y={560} items={CHOICES} size={52} start={() => -5} pulse={(i) => T(3, ['eight', 'nine', 'twelve', 'sixteen', 'twenty-five'][i])} />
    </Bg>
  );
};

// ---------- small shapes for "convex = no dents" ----------
const Shapes: React.FC<{ s1: number; s2: number }> = ({ s1, s2 }) => {
  const f = useCurrentFrame();
  const pent: P[] = range(5).map((k) => [1150 + 90 * Math.cos(-Math.PI / 2 + (k * 2 * Math.PI) / 5), 560 + 90 * Math.sin(-Math.PI / 2 + (k * 2 * Math.PI) / 5)]);
  const dart: P[] = [[1550, 470], [1650, 640], [1550, 575], [1450, 640]];
  return (
    <>
      <Stage>
        <Poly pts={pent} progress={ease(f, s1, 18)} color={C.primary} fill={C.primary} width={8} />
        <Poly pts={dart} progress={ease(f, s2, 18)} color={ERR} fill={ERR} width={8} />
      </Stage>
      <MarkIcon ok x={1250} y={520} start={s1 + 14} size={64} />
      <MarkIcon ok={false} x={1680} y={520} start={s2 + 14} size={64} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  return (
    <Bg>
      <Stage>
        <Chain id="g-a" texts={['120°', '125°', '130°']} times={[-1, -1, -1]} arrows={[T(1, 'How many angles'), T(1, 'How many angles', 0.3)]} />
      </Stage>
      <QCard x={980} y={140} w={880} size={34} />
      <Tag x={980} y={372} start={T(0, 'Convex means')} color={IN} size={52}>convex = no dents</Tag>
      <Shapes s1={T(0, 'Convex means', 0.4)} s2={T(0, 'no dents')} />
      <EqRev x={980} y={668} start={T(0, 'Every inside angle')} revAt={T(0, 'one hundred eighty')} pre={`\\text{every inside angle} <`} post={`180${D}`} size={54} />
      <Tag x={980} y={745} start={T(1, 'How many angles')} color={OK} size={44}>how many angles? = how many sides</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Chain id="g-t1" texts={['120°', '125°', '130°']} times={[-1, -1, -1]} />
    </Stage>
    <QCard x={820} y={110} w={1040} size={36} />
    <ChoiceRow x={90} y={730} items={CHOICES} size={44} start={() => -5} />
    <Countdown scene={scene} seconds={5} x={1420} y={620} tick={TICK} />
  </Bg>
);

// ---------- sol1 ----------
const PX = 980; // right panel
const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end, color, children }) => (
  <Tag x={x} y={y} start={start} end={end} color={color} size={52}>{children}</Tag>
);

const Sol1: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const E = (i: number) => at(scene, i, 0);
  const clr = T(4, 'Inside angles') - 4;
  return (
    <Bg>
      <Stage>
        <Nine start={at(scene, 0, 0.12)} dur={90} />
        <Ray i={0} start={T(0, 'stretch one side')} />
        <ExtArc i={0} start={T(1, 'The angle between')} label="60°" labelStart={T(3, "That's sixty")} />
        <IntArc i={0} start={T(2, 'An inside angle')} label="120°" labelStart={T(3, 'one hundred twenty inside')} />
        <ExtArc i={1} start={T(4, 'fifty-five')} label="55°" r={54} />
        <ExtArc i={2} start={T(4, 'fifty, and')} label="50°" r={54} />
      </Stage>
      <Pill x={PX} y={190} start={T(1, 'exterior angle')} end={clr} color={OUT}>outside (exterior)</Pill>
      <Pill x={PX} y={290} start={T(2, 'An inside angle')} end={clr} color={IN}>inside (interior)</Pill>
      <EqRev x={PX} y={410} start={T(2, 'make a straight')} revAt={T(2, 'one hundred eighty degrees')} end={clr} pre={`\\text{inside} + \\text{outside} =`} post={`180${D}`} size={54} />
      <EqRev x={PX} y={530} start={T(3, 'one hundred eighty minus')} revAt={T(3, "That's sixty")} end={clr} pre={`180${D} - 120${D} =`} post={`60${D}`} size={58} postColor={OUT} />
      {/* table */}
      <Fade a={clr}>
        <TwoRows t={[T(4, 'Inside angles'), T(4, 'go UP'), T(4, 'DOWN'), T(4, 'sixty,'), T(4, 'fifty-five'), T(4, 'fifty, and')]} />
      </Fade>
    </Bg>
  );
};

const CX = [1260, 1460, 1660];
const TwoRows: React.FC<{ t: number[] }> = ({ t }) => {
  const f = useCurrentFrame();
  const arc = (x0: number, x1: number, y: number, color: string, label: string, s: number) => {
    const o = ease(f, s, 10);
    return (
      <g opacity={o}>
        <path d={`M ${x0 + 14} ${y} Q ${(x0 + x1) / 2} ${y - 56} ${x1 - 14} ${y}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${x1 - 34} ${y - 10} L ${x1 - 14} ${y} L ${x1 - 36} ${y + 8}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
        <text x={(x0 + x1) / 2} y={y - 54} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={color}>{label}</text>
      </g>
    );
  };
  const ins = ['120°', '125°', '130°'];
  const outs = ['60°', '55°', '50°'];
  return (
    <>
      <Say x={PX - 10} y={290} start={t[0]} size={48} color={IN}>inside</Say>
      <Say x={PX - 10} y={560} start={t[3]} size={48} color={OUT}>outside</Say>
      {ins.map((s, k) => <Say key={s} x={CX[k]} y={290} center start={[t[0], t[1], t[1] + 14][k]} size={60} color={IN}>{s}</Say>)}
      <Say x={1830} y={290} center start={t[1] + 24} size={60} color={IN}>…</Say>
      {outs.map((s, k) => <Say key={s} x={CX[k]} y={560} center start={[t[3], t[4], t[5]][k]} size={60} color={OUT}>{s}</Say>)}
      <Say x={1830} y={560} center start={t[5] + 14} size={60} color={OUT}>…</Say>
      <Stage>
        {arc(CX[0] + 60, CX[1] - 60, 270, IN, '+5', t[1])}
        {arc(CX[1] + 60, CX[2] - 60, 270, IN, '+5', t[1] + 14)}
        {arc(CX[0] + 60, CX[1] - 60, 540, OUT, '−5', t[2])}
        {arc(CX[1] + 60, CX[2] - 60, 540, OUT, '−5', t[2] + 14)}
      </Stage>
    </>
  );
};

// ---------- sol1-walk ----------
const WALK_PER = 24; // frames per side
const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const t0 = T(0, 'walking');
  const perSide = Math.max(14, Math.floor((at(scene, 1, 0) - 6 - t0) / 9));
  const k = Math.max(0, Math.min(8.999, (f - t0) / perSide));
  const side = Math.floor(k);
  const u = k - side;
  const a = at9(side), b = at9(side + 1);
  const turn = 0.22; // fraction of a side spent turning at the end
  const pos: P = [a[0] + (b[0] - a[0]) * Math.min(1, u / (1 - turn)), a[1] + (b[1] - a[1]) * Math.min(1, u / (1 - turn))];
  const h0 = dirTo(a, b);
  const h1 = dirTo(b, at9(side + 2));
  const tk = Math.max(0, (u - (1 - turn)) / turn);
  const heading = h0 + wrap(h1 - h0) * tk;
  const show = f >= t0 - 6;
  const R = 40;
  const tri = [[R, 0], [-R * 0.7, R * 0.75], [-R * 0.7, -R * 0.75]].map(([x, y]) => [pos[0] + x * Math.cos(heading) - y * Math.sin(heading), pos[1] + x * Math.sin(heading) + y * Math.cos(heading)]);
  // fan
  const fc: P = [1400, 420];
  const fR = 190;
  const fs = T(1, 'One trip around');
  let cum = -90;
  const wedges = EXT.map((e, i) => {
    const a0 = (cum * Math.PI) / 180;
    cum += e;
    const a1 = (cum * Math.PI) / 180;
    const p0 = [fc[0] + fR * Math.cos(a0), fc[1] + fR * Math.sin(a0)];
    const p1 = [fc[0] + fR * Math.cos(a1), fc[1] + fR * Math.sin(a1)];
    const o = ease(f, fs + i * 6, 10);
    return <path key={i} d={`M ${fc[0]} ${fc[1]} L ${p0[0]} ${p0[1]} A ${fR} ${fR} 0 0 1 ${p1[0]} ${p1[1]} Z`} fill={i % 2 ? '#ffc766' : OUT} stroke="#fff" strokeWidth={4} opacity={o} />;
  });
  return (
    <Bg>
      <Stage>
        <Nine start={-1} />
        {range(9).map((i) => (
          <ExtArc key={i} i={i} start={i === 0 ? -1 : t0 + i * perSide - 6} r={i === 0 ? 54 : 54} />
        ))}
        {show && <polygon points={tri.map((p) => p.join(',')).join(' ')} fill={IN} stroke="#fff" strokeWidth={4} />}
        {wedges}
        <circle cx={fc[0]} cy={fc[1]} r={fR} fill="none" stroke={OUT} strokeWidth={6} opacity={ease(f, fs + 54, 12)} />
        <circle cx={fc[0]} cy={fc[1]} r={84} fill="#fff" opacity={ease(f, T(1, 'three hundred sixty'), 8)} />
        <SvgText x={fc[0]} y={fc[1]} size={72} color={C.ink} start={T(1, 'three hundred sixty')}>360°</SvgText>
      </Stage>
      <EqRev x={PX + 40} y={700} start={T(1, 'they add up')} revAt={T(1, 'three hundred sixty')} pre={`\\text{outside angles add to}`} post={`360${D}`} size={56} />
    </Bg>
  );
};

// ---------- sol1-list ----------
const RunTable: React.FC<{ rows: [number, number][]; sA: number[]; sT: number[]; top?: number; step?: number; cnt?: number[]; hl?: number }> = ({ rows, sA, sT, top = 235, step = 54, cnt, hl }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Say x={1200} y={top - 70} center start={sA[0] - 10} size={44} color={OUT}>outside angle</Say>
      <Say x={1600} y={top - 70} center start={sA[0] - 10} size={44} color={C.ink}>running total</Say>
      {rows.map(([a, t], i) => {
        const last = i === rows.length - 1;
        const col = last ? OK : C.ink;
        return (
          <div key={i}>
            <Say x={1200} y={top + i * step} center start={sA[i]} size={48} color={OUT}>{`${a}°`}</Say>
            <Say x={1600} y={top + i * step} center start={sT[i]} size={48} color={col}>{`${t}°`}</Say>
            {cnt && <Say x={1050} y={top + i * step} center start={cnt[i]} size={42} color={C.muted}>{i + 1}</Say>}
            {last && f > sT[i] + 4 && <MarkIcon ok x={1700} y={top + i * step + 2} start={sT[i] + 6} size={44} />}
          </div>
        );
      })}
    </>
  );
};
const List: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const f = useCurrentFrame();
  const sA = [T(0, 'Sixty'), T(0, 'fifty-five'), T(0, 'Plus fifty,'), T(1, 'forty-five'), T(1, 'Plus forty,'), T(1, 'Plus thirty-five'), T(2, 'Plus thirty,'), T(2, 'Plus twenty-five'), T(2, 'Plus twenty:')];
  const sT = [T(0, 'Sixty'), T(0, 'one hundred fifteen'), T(0, 'one hundred sixty-five'), T(1, 'two hundred ten'), T(1, 'two hundred fifty'), T(1, 'two hundred eighty-five'), T(2, 'three hundred fifteen'), T(2, 'three hundred forty'), T(2, 'three hundred sixty')];
  const c0 = T(3, 'We added'), c1 = T(3, 'exterior angles');
  const cnt = range(9).map((i) => Math.round(c0 + ((c1 - c0) * i) / 9));
  const chipAt = T(3, 'Choice B');
  const l5 = at(scene, 4, 0);
  const move = ease(f, l5, 20);
  return (
    <Bg>
      <Stage>
        <Nine start={-1} />
        {range(9).map((i) => {
          const s = i < 3 ? -1 : sA[i] - 4;
          return <ExtArc key={i} i={i} start={s} hot={ease(f, sA[i], 6) * (1 - ease(f, sA[i] + 22, 10))} />;
        })}
        <IntArc i={8} start={T(4, 'largest inside')} label="160°" dist={118} />
      </Stage>
      <Confetti x={1420} y={700} start={chipAt} seed={7} />
      <RunTable rows={EXT.map((e, i) => [e, [60, 115, 165, 210, 250, 285, 315, 340, 360][i]])} sA={sA} sT={sT} cnt={cnt} />
      <div style={{ position: 'absolute', left: 1010, top: 735 + (48 - 735) * move, opacity: pop(f, chipAt), transform: `scale(${0.85 + 0.15 * pop(f, chipAt)})`, transformOrigin: 'left top', background: OK, color: '#fff', borderRadius: 40, padding: '8px 44px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(33,196,93,0.3)' }}>
        9 sides · Choice B
      </div>
      <Chime at={at(scene, 3, 0) + scene.lines[3].frames - 22} />
      <EqRev x={PX + 20} y={745} start={T(4, 'one hundred eighty minus')} revAt={T(4, 'one hundred sixty.')} pre={`180${D} - 20${D} =`} post={`160${D} < 180${D}`} size={54} />
      <Tag x={90} y={750} start={T(4, 'Under one')} color={OK} size={50}>convex ✓</Tag>
    </Bg>
  );
};

// ---------- sol2 ----------
const HexFan: React.FC<{ s: number }> = ({ s }) => {
  const f = useCurrentFrame();
  const c: P = [520, 470];
  const pts: P[] = range(6).map((k) => [c[0] + 230 * Math.cos(-Math.PI / 2 + (k * Math.PI) / 3), c[1] + 230 * Math.sin(-Math.PI / 2 + (k * Math.PI) / 3)]);
  const tris = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]];
  const cols = [C.primary, IN, C.blue, OUT];
  return (
    <Stage>
      <Poly pts={pts} progress={ease(f, s - 40, 30)} color={C.primary} fill={C.primary} width={8} />
      {tris.map((t, i) => <polygon key={i} points={t.map((k) => pts[k].join(',')).join(' ')} fill={cols[i]} opacity={0.22 * ease(f, s + i * 8, 10)} stroke={cols[i]} strokeWidth={5} />)}
    </Stage>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const E = (i: number) => at(scene, i, 0);
  const end = E(7);
  const n0 = T(3, 'Nine angles');
  const n1 = T(3, 'so the last');
  const nl = range(9).map((i) => 1000 + i * 100);
  return (
    <Bg>
      <Fade a={-1} b={end}>
        <HexFan s={T(1, 'You get')} />
        <Say x={520} y={745} center start={T(1, 'Cut a polygon')} size={52} color={C.ink}>n sides</Say>
      </Fade>
      <Tag x={PX} y={175} start={E(0) + 4} end={end} color={IN} size={46}>inside-angle sum</Tag>
      <Eq x={PX} y={250} start={T(1, 'You get')} end={end} tex={`n \\text{ sides} \\to n - 2 \\text{ triangles}`} size={52} />
      <EqRev x={PX} y={340} start={T(2, 'So the inside')} revAt={T(2, 'times one hundred eighty')} end={end} pre={`\\text{sum} = (n - 2) \\times`} post={`180${D}`} size={52} />
      <Tag x={PX} y={440} start={T(3, 'Try nine')} end={end} color={C.primary} size={46}>Try n = 9</Tag>
      {/* number line, lines 4 */}
      <Fade a={n0 - 6} b={E(4)}>
        <Stage>
          <line x1={nl[0]} y1={620} x2={nl[8]} y2={620} stroke={C.muted} strokeWidth={5} />
          {nl.map((x, i) => <circle key={i} cx={x} cy={620} r={13} fill={IN} />)}
        </Stage>
        <JumpArcs xs={nl} y={620} s0={T(3, 'eight jumps')} s1={T(3, 'one hundred twenty plus')} />
        <Say x={nl[0]} y={650} center start={T(3, 'one hundred twenty plus')} size={48} color={IN}>120°</Say>
        <Say x={nl[8]} y={650} center start={T(3, 'one hundred sixty.')} size={48} color={IN}>160°</Say>
        <EqRev x={PX + 30} y={730} start={T(3, 'one hundred twenty plus')} revAt={T(3, 'one hundred sixty.')} pre={`120${D} + 8 \\times 5${D} =`} post={`160${D}`} size={52} />
      </Fade>
      <EqRev x={PX} y={520} start={T(4, 'the average')} revAt={T(4, 'one hundred forty')} end={end} pre={`\\text{average} = \\dfrac{120${D} + 160${D}}{2} =`} post={`140${D}`} size={52} />
      <EqRev x={PX} y={655} start={T(5, 'Nine angles times')} revAt={T(5, 'one thousand')} end={end} pre={`9 \\times 140${D} =`} post={`1260${D}`} size={52} />
      <EqRev x={PX - 10} y={750} start={T(6, 'Nine minus two')} revAt={T(6, 'also')} end={end} pre={`(9 - 2) \\times 180${D} = 7 \\times 180${D} =`} post={`1260${D}`} size={42} />
      <Fade a={T(6, 'also')} b={end}><MarkIcon ok x={1800} y={760} start={T(6, 'also')} size={48} /></Fade>
      <Tag x={PX} y={300} start={E(7)} color={IN} size={60}>test one choice fast</Tag>
    </Bg>
  );
};
const JumpArcs: React.FC<{ xs: number[]; y: number; s0: number; s1: number }> = ({ xs, y, s0 }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {xs.slice(0, -1).map((x, i) => {
        const x1 = xs[i + 1];
        const o = ease(f, s0 + i * 8, 8);
        return (
          <g key={i} opacity={o}>
            <path d={`M ${x + 8} ${y - 14} Q ${(x + x1) / 2} ${y - 76} ${x1 - 8} ${y - 14}`} fill="none" stroke={OUT} strokeWidth={5} strokeLinecap="round" />
            <text x={(x + x1) / 2} y={y - 58} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={OUT}>+5</text>
          </g>
        );
      })}
    </Stage>
  );
};

// ---------- traps ----------
const CW = 108;
const ChipRow: React.FC<{ vals: number[]; x0?: number; y: number; start: (i: number) => number; color?: (i: number) => string; green?: boolean }> = ({ vals, x0 = 80, y, start, color }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const o = ease(f, start(i), 8);
        if (o < 0.01) return null;
        const col = color ? color(i) : v < 0 ? ERR : OUT;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * CW, top: y + (1 - o) * 14, width: CW - 6, height: 70, boxSizing: 'border-box', borderRadius: 16, background: C.card, border: `4px solid ${col}`, color: col, fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, whiteSpace: 'nowrap' }}>
            {v < 0 ? `−${-v}` : v}°
          </div>
        );
      })}
    </>
  );
};
const cx = (i: number, x0 = 80) => x0 + i * CW + (CW - 6) / 2;
const TrapCard: React.FC<{ s: number; e: number; letter: string; value: string; children: React.ReactNode }> = ({ s, e, letter, value, children }) => (
  <Fade a={s} b={e}>
    <div style={{ position: 'absolute', left: 60, top: 160, width: 1800, height: 665, boxSizing: 'border-box', borderRadius: 36, border: `7px solid ${ERR}`, background: 'rgba(239,67,67,0.04)' }} />
    <ChoiceChip x={100} y={185} letter={letter} value={value} start={s} size={64} />
    <MarkIcon ok={false} x={310} y={200} start={s + 6} size={60} />
    {children}
  </Fade>
);
const OUTS = [60, 55, 50, 45, 40, 35, 30, 25, 20];
const Traps: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const E = (i: number) => at(scene, i, 0);
  const f = useCurrentFrame();
  const sA = T(0, 'Choice A'), eA = E(2);
  const sC = T(2, 'Choice C'), eC = E(4);
  const sD = T(4, 'Choice D'), eD = E(7);
  const sE = T(7, 'Choice E'), eE = E(10);
  const Y = 410;
  const jumpsAt = T(1, 'eight jumps of five');
  const jump = (i: number) => jumpsAt + i * 5;
  const dI = [60, 55, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5, 0, -5, -10, -15];
  const dStart = (i: number) => (i < 9 ? sD + 6 + i * 2 : i < 12 ? T(4, 'keep the outside list') + (i - 9) * 6 : [T(4, 'Zero'), T(4, 'negative five'), T(4, 'negative ten'), T(4, 'negative fifteen')][i - 12]);
  const inside = [120, 125, 130, 135, 140, 145, 150, 155, 160, 165, 170, 175];
  const arcsD = [
    { i: 11, j: 13, h: 60, s: T(5, 'cancel') },
    { i: 10, j: 14, h: 110, s: T(5, 'ten and') },
    { i: 9, j: 15, h: 160, s: T(5, 'fifteen') },
  ];
  return (
    <Bg>
      {/* A */}
      <TrapCard s={sA} e={eA} letter="A" value="8">
        <ChipRow vals={OUTS} y={Y} start={(i) => T(0, "what you'd get") + i * 3} color={() => OUT} />
        {range(8).map((i) => (
          <Fade key={i} a={jump(i)} b={eA}>
            <Stage>
              <path d={`M ${cx(i) + 14} ${Y - 8} Q ${(cx(i) + cx(i + 1)) / 2} ${Y - 54} ${cx(i + 1) - 14} ${Y - 8}`} fill="none" stroke={ERR} strokeWidth={5} strokeLinecap="round" />
            </Stage>
            <Say x={(cx(i) + cx(i + 1)) / 2} y={Y - 100} center start={jump(i)} size={42} color={ERR}>{i + 1}</Say>
          </Fade>
        ))}
        {range(9).map((i) => <Say key={i} x={cx(i)} y={Y + 80} center start={T(1, 'But eight') + i * 4} size={42} color={OK}>{i + 1}</Say>)}
        <EqRev x={160} y={560} start={T(1, 'forty degrees') - 20} revAt={T(1, 'forty degrees')} end={eA} pre={`60${D} - 20${D} =`} post={`40${D}`} size={52} />
        <EqRev x={160} y={640} start={jumpsAt} revAt={jumpsAt + 10} end={eA} pre={`40${D} \\div 5${D} =`} post={`8 \\text{ jumps}`} size={52} />
        <Say x={160} y={720} start={T(1, 'But eight')} size={52} color={OK}>8 jumps, 9 angles</Say>
      </TrapCard>
      {/* C */}
      <TrapCard s={sC} e={eC} letter="C" value="12">
        <ChipRow vals={inside} y={Y} start={(i) => (i < 9 ? sC + 6 + i * 2 : T(2, 'up to one hundred') + (i - 9) * 8)} color={() => IN} />
        <Tag x={160} y={520} start={T(2, 'under one hundred eighty')} end={E(3)} color={IN} size={46}>all less than 180°</Tag>
        {[15, 10, 5].map((v, k) => (
          <Say key={v} x={cx(9 + k)} y={Y + 80} center start={T(3, ['fifteen,', 'ten and', 'five:'][k])} size={38} color={OUT}>{`+${v}°`}</Say>
        ))}
        <Eq x={160} y={520} start={T(3, 'Three more')} end={eC} tex={`9 + 3 = 12 \\text{ angles}`} size={52} />
        <EqRev x={160} y={620} start={T(3, 'But past')} revAt={T(3, 'three hundred ninety')} end={eC} pre={`360${D} + 15${D} + 10${D} + 5${D} =`} post={`390${D}`} size={52} />
        <Tag x={1100} y={628} start={T(3, 'three hundred ninety')} end={eC} color={ERR} size={46}>≠ 360</Tag>
      </TrapCard>
      {/* D */}
      <TrapCard s={sD} e={eD} letter="D" value="16">
        <ChipRow vals={dI} y={Y} start={dStart} color={(i) => (dI[i] < 0 ? ERR : OUT)} />
        <Fade a={T(5, 'cancel')} b={eD}>
          <Stage>
            {arcsD.map((a, k) => {
              const x0 = cx(a.i), x1 = cx(a.j);
              const o = ease(f, a.s, 10);
              const yy = Y - 8;
              return <path key={k} opacity={o} d={`M ${x0} ${yy} C ${x0} ${yy - a.h * 1.3} ${x1} ${yy - a.h * 1.3} ${x1} ${yy}`} fill="none" stroke={IN} strokeWidth={6} strokeLinecap="round" />;
            })}
          </Stage>
        </Fade>
        <EqRev x={160} y={520} start={T(5, 'The total')} revAt={T(5, 'three hundred sixty')} end={eD} pre={`\\text{total} =`} post={`360${D}`} size={52} postColor={OK} />
        <Tag x={620} y={528} start={T(5, 'with sixteen')} end={eD} color={OK} size={46}>16 angles</Tag>
        <EqRev x={160} y={620} start={T(6, 'A minus turn')} revAt={T(6, 'one hundred ninety-five')} end={eD} pre={`180${D} - (-15${D}) = 180${D} + 15${D} =`} post={`195${D} > 180${D}`} size={50} />
        <Tag x={1380} y={730} start={T(6, 'Not convex')} end={eD} color={ERR} size={52}>not convex ✗</Tag>
        <DentIcon x={1600} y={520} start={T(6, 'A minus turn')} end={eD} />
      </TrapCard>
      {/* E */}
      <TrapCard s={sE} e={eE} letter="E" value="25">
        <Eq x={160} y={300} start={T(7, 'angles adding to')} end={E(8)} tex={`\\text{sum} = n \\times 180${D}`} size={58} />
        <Fade a={T(7, 'forgot the minus two')} b={E(8)}>
          <div style={{ position: 'absolute', left: 160, top: 410, opacity: 0.55 }}>
            <Tex tex={`\\text{needs } (n \\; \\textcolor{#ef4343}{\\boxed{-\\,2}}\\;) \\times 180${D}`} size={58} />
          </div>
        </Fade>
        <NumLine s={[T(8, 'The first'), T(8, 'one hundred eighty.'), T(8, 'sixty below'), T(8, 'sixty above'), T(8, 'two hundred forty')]} e={eE} />
        <EqRev x={160} y={600} start={T(9, 'to two hundred forty')} revAt={T(9, 'to two hundred forty', 0.8)} end={eE} pre={`240${D} - 120${D} =`} post={`120${D}`} size={50} />
        <EqRev x={160} y={680} start={T(9, 'twenty-four jumps')} revAt={T(9, 'so twenty-five')} end={eE} pre={`120${D} \\div 5${D} = 24 \\text{ jumps}`} post={`\\to 25 \\text{ angles}`} size={50} />
        <Tag x={1150} y={640} start={T(9, 'Not convex')} end={eE} color={ERR} size={46}>240° &gt; 180°, not convex ✗</Tag>
      </TrapCard>
      {/* closing */}
      <Fade a={eE - 4}>
        <Card x={260} y={250} w={1400} start={eE} style={{ textAlign: 'center', padding: '30px 40px' }}>
          <div style={{ fontSize: 88, fontWeight: 900 }}>check every word</div>
        </Card>
        <Tag x={960} y={470} start={T(10, 'like convex')} color={IN} size={80} center>convex</Tag>
        <EqRev x={960} y={620} center start={T(10, 'like convex') + 8} revAt={T(10, 'like convex') + 24} pre={`\\text{every inside angle} <`} post={`180${D}`} size={62} />
      </Fade>
    </Bg>
  );
};
const NumLine: React.FC<{ s: number[]; e: number }> = ({ s, e }) => {
  const xs = [300, 900, 1500];
  const y = 440;
  return (
    <Fade a={s[0] - 8} b={e}>
      <Stage>
        <line x1={xs[0]} y1={y} x2={xs[2]} y2={y} stroke={C.muted} strokeWidth={6} />
        {xs.map((x, i) => <circle key={i} cx={x} cy={y} r={16} fill={i === 1 ? OK : IN} />)}
        <Br x0={xs[0]} x1={xs[1]} y={y - 40} s={s[2]} />
        <Br x0={xs[1]} x1={xs[2]} y={y - 40} s={s[3]} />
      </Stage>
      <Say x={xs[0]} y={y + 36} center start={s[0]} size={52} color={IN}>120°</Say>
      <Say x={xs[1]} y={y + 36} center start={s[1]} size={52} color={OK}>180°</Say>
      <Say x={xs[2]} y={y + 36} center start={s[4]} size={52} color={IN}>240°</Say>
      <Say x={xs[1]} y={y - 140} center start={s[1]} size={46} color={OK}>average</Say>
      <Say x={(xs[0] + xs[1]) / 2} y={y - 130} center start={s[2]} size={46} color={OUT}>60 below</Say>
      <Say x={(xs[1] + xs[2]) / 2} y={y - 130} center start={s[3]} size={46} color={OUT}>60 above</Say>
    </Fade>
  );
};
const Br: React.FC<{ x0: number; x1: number; y: number; s: number }> = ({ x0, x1, y, s }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12);
  return <path d={`M ${x0} ${y} L ${x0} ${y - 16} L ${x1} ${y - 16} L ${x1} ${y}`} fill="none" stroke={OUT} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};
const DentIcon: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  const pts: P[] = [[x + 100, y], [x + 200, y + 170], [x + 100, y + 105], [x, y + 170]];
  return <Fade a={start} b={end}><Stage><Poly pts={pts} progress={ease(f, start, 16)} color={ERR} fill={ERR} width={8} /></Stage></Fade>;
};

// ---------- variant ----------
const VAR_T = ['95°', '105°', '115°'];
const Variant: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  return (
    <Bg>
      <Stage>
        <Chain id="g-v" texts={VAR_T} times={[T(0, 'ninety-five'), T(0, 'one hundred five'), T(0, 'one hundred fifteen')]} />
      </Stage>
      <VCard s={[T(0, 'Your turn'), T(1, 'Each angle'), T(1, 'How many')]} />
    </Bg>
  );
};
const VCard: React.FC<{ s: number[] }> = ({ s }) => (
  <Card x={980} y={170} w={880} start={s[0]} style={{ padding: '24px 36px' }}>
    <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
      A convex polygon's inside angles: <span style={{ color: IN, fontWeight: 900 }}>95°, 105°, 115°, …</span>
    </div>
    <VLine s={s[1]} text="each 10° more" color={OUT} />
    <VLine s={s[2]} text="How many sides?" color={C.ink} />
  </Card>
);
const VLine: React.FC<{ s: number; text: string; color: string }> = ({ s, text, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12);
  if (o < 0.01) return null;
  return <div style={{ fontSize: 56, fontWeight: 900, color, opacity: o, marginTop: 14, transform: `translateY(${(1 - o) * 14}px)` }}>{text}</div>;
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Chain id="g-t2" texts={VAR_T} times={[-1, -1, -1]} />
    </Stage>
    <Card x={980} y={110} w={880} start={-5} style={{ padding: '20px 36px' }}>
      <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>
        A convex polygon's inside angles: <span style={{ color: IN, fontWeight: 900 }}>95°, 105°, 115°, …</span>
      </div>
      <div style={{ fontSize: 48, fontWeight: 900, color: OUT, marginTop: 8 }}>each 10° more · How many sides?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1420} y={620} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const f = useCurrentFrame();
  const sA = [T(0, 'eighty-five.'), T(0, 'seventy-five'), T(0, 'sixty-five'), T(1, 'Plus sixty-five'), T(1, 'Plus fifty-five'), T(2, 'Plus forty-five')];
  const outs = [85, 75, 65, 55, 45, 35];
  const sAll = [T(0, 'eighty-five.'), T(0, 'seventy-five'), T(0, 'sixty-five'), T(1, 'Plus sixty-five'), T(1, 'Plus fifty-five') + 0, T(2, 'Plus forty-five')];
  void sA;
  // line 2: 85 -> 85; 75 -> 160; 65 -> 225; 55 -> 280. line 3: 45 -> 325; 35 -> 360
  const sTot = [T(1, 'Eighty-five'), T(1, 'one hundred sixty'), T(1, 'two hundred twenty-five'), T(1, 'two hundred eighty'), T(2, 'three hundred twenty-five'), T(2, 'three hundred sixty')];
  const sAng = [T(0, 'eighty-five.'), T(0, 'seventy-five'), T(0, 'sixty-five'), T(1, 'Plus fifty-five'), T(2, 'Plus forty-five'), T(2, 'Plus thirty-five')];
  void sAll;
  const tots = [85, 160, 225, 280, 325, 360];
  const c0 = T(2, 'That\'s six'), c1 = T(2, 'six angles', 1);
  const cnt = range(6).map((i) => Math.round(c0 + ((c1 - c0) * i) / 6));
  const chipAt = T(2, 'six sides', 0.25);
  const top = 330;
  const step = 62;
  return (
    <Bg>
      <Confetti x={1420} y={600} start={chipAt} seed={5} />
      <Stage>
        <Chain id="g-va" texts={VAR_T} times={[-1, -1, -1]} dim={0.45} />
      </Stage>
      <EqRev x={PX} y={120} start={at(scene, 0, 0.05)} revAt={T(0, 'eighty-five.')} pre={`180${D} - 95${D} =`} post={`85${D}`} size={54} postColor={OUT} />
      <Say x={1200} y={top - 66} center start={sAng[0] - 10} size={44} color={OUT}>outside angle</Say>
      <Say x={1600} y={top - 66} center start={sTot[0] - 10} size={44} color={C.ink}>running total</Say>
      {outs.map((a, i) => (
        <div key={i}>
          <Say x={1200} y={top + i * step} center start={sAng[i]} size={50} color={OUT}>{`${a}°`}</Say>
          {i > 0 && <Say x={1320} y={top + i * step - 30} center start={sAng[i]} size={36} color={C.muted}>−10</Say>}
          <Say x={1600} y={top + i * step} center start={sTot[i]} size={50} color={i === 5 ? OK : C.ink}>{`${tots[i]}°`}</Say>
          <Say x={1050} y={top + i * step} center start={cnt[i]} size={42} color={C.muted}>{i + 1}</Say>
        </div>
      ))}
      {f > sTot[5] + 4 && <MarkIcon ok x={1700} y={top + 5 * step + 2} start={sTot[5] + 6} size={44} />}
      <div style={{ position: 'absolute', left: 1010, top: 735, opacity: pop(f, chipAt), transform: `scale(${0.85 + 0.15 * pop(f, chipAt)})`, transformOrigin: 'left top', background: OK, color: '#fff', borderRadius: 40, padding: '8px 44px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(33,196,93,0.3)' }}>
        6 sides
      </div>
      <Chime at={at(scene, 2, 0) + scene.lines[2].frames - 22} />
      <EqRev x={140} y={690} start={T(3, 'one hundred eighty minus')} revAt={T(3, 'one hundred forty-five')} pre={`180${D} - 35${D} =`} post={`145${D} < 180${D}`} size={54} />
      <Tag x={140} y={775} start={T(3, 'No dents')} color={OK} size={44}>convex ✓</Tag>
    </Bg>
  );
};

// ---------- recap ----------
const RuleRow: React.FC<{ y: number; label: string; color: string; sign: string; s: number }> = ({ y, label, color, sign, s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Say x={260} y={y} start={s} size={56} color={color}>{label}</Say>
      {range(4).map((k) => {
        const o = ease(f, s + 4 + k * 8, 8);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 620 + k * 290, top: y + 4, width: 70, height: 70, borderRadius: '50%', background: color, opacity: o }} />
            {k < 3 && <div style={{ position: 'absolute', left: 700 + k * 290, top: y + 10, width: 200, textAlign: 'center', fontSize: 42, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap' }}>{sign} →</div>}
          </div>
        );
      })}
    </>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  return (
    <Bg>
      <Fade a={-1} b={at(scene, 1, 0)}>
        <Card x={160} y={190} w={1600} start={-1} style={{ padding: '40px 40px', height: 460 }}>{null}</Card>
        <RuleRow y={270} label="inside" color={IN} sign="+ step" s={T(0, 'The big idea')} />
        <RuleRow y={450} label="outside" color={OUT} sign="− step" s={T(0, 'the outside angles drop')} />
      </Fade>
      <Fade a={at(scene, 1, 0.02)} b={at(scene, 2, 0)}>
        <Tag x={960} y={250} start={at(scene, 1, 0.02)} color={OUT} size={64} center>add the outside angles until 360°</Tag>
        <Tag x={960} y={420} start={T(1, 'Then check')} color={OK} size={64} center>check: every inside angle &lt; 180°</Tag>
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="Happy angle hunting!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-walk': Walk,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: open chain only ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a"><span style={{ color: ERR }}>16</span> Sides</span>, <span key="b">Fit?</span>]}>
    <svg viewBox="0 0 680 620" style={{ width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id="thg" gradientUnits="userSpaceOnUse" x1={480} y1={230} x2={430} y2={80}>
          <stop offset="0" stopColor={C.primary} stopOpacity={1} />
          <stop offset="1" stopColor={C.primary} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polyline points="40,540 280,540 430,400 480,230" fill="none" stroke={C.primary} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={480} y1={230} x2={430} y2={80} stroke="url(#thg)" strokeWidth={22} strokeDasharray="30 24" strokeLinecap="round" />
      <path d="M 232 540 A 48 48 0 0 0 250 501" fill="none" stroke={IN} strokeWidth={14} strokeLinecap="round" />
      <path d="M 399 372 A 46 46 0 0 0 392 428" fill="none" stroke={IN} strokeWidth={14} strokeLinecap="round" />
      <path d="M 466 276 A 48 48 0 0 0 433 252" fill="none" stroke={IN} strokeWidth={14} strokeLinecap="round" />
      <g fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={64} fill={IN} stroke="#f6f7fb" strokeWidth={12} paintOrder="stroke">
        <text x={170} y={470} textAnchor="middle">120°</text>
        <text x={320} y={355} textAnchor="middle">125°</text>
        <text x={380} y={238} textAnchor="middle">130°</text>
      </g>
    </svg>
  </ThumbFrame>
);

void Mark;
