import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cal-and-dee-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type P = [number, number];
const NEVER = 1e9;
const lerpP = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Position of a token that starts at `home` and slides to each target in turn (each move starts at its frame). */
const seq = (f: number, home: P, moves: [number, P][], dur = 14): P => {
  let cur = home;
  for (const [s, t] of moves) {
    const p = ease(f, s, dur);
    if (p <= 0) break;
    if (p < 1) return lerpP(cur, t, p);
    cur = t;
  }
  return cur;
};

// ---------- the seven people ----------
const GREY = '#9aa3b5';
const NAMES = ['Ana', 'Ben', 'Cal', 'Dee', '', '', ''];
const COLS = [C.primary, C.violet, C.amber, C.blue, GREY, GREY, GREY];
const HX = (i: number) => 330 + 210 * i;
const CH3 = (j: number, y = 640): P => [800 + 160 * j, y];
const CH4 = (j: number, y = 680): P => [735 + 150 * j, y];

type PS = { p?: P; s?: number; op?: number; dim?: number; glow?: number; ring?: string; cross?: number; nameOp?: number; nameDy?: number };

const Person: React.FC<PS & { x: number; y: number; i: number; fs?: number; col?: string }> = ({ x, y, i, s = 100, op = 1, dim = 0, glow = 0, ring, cross = 0, nameOp = 1, nameDy = 0, fs = 48, col }) => {
  const c = dim > 0.5 ? '#c6ccd9' : col ?? COLS[i];
  return (
    <g opacity={op * (dim > 0.5 ? 0.55 : 1)}>
      {glow > 0 && <circle cx={x} cy={y} r={0.72 * s} fill={ring ?? C.amber} opacity={0.22 * glow} stroke={ring ?? C.amber} strokeWidth={5} strokeOpacity={glow} />}
      <circle cx={x} cy={y - 0.22 * s} r={0.2 * s} fill={c} />
      <path d={`M ${x - 0.36 * s} ${y + 0.4 * s} Q ${x - 0.36 * s} ${y + 0.02 * s} ${x} ${y + 0.02 * s} Q ${x + 0.36 * s} ${y + 0.02 * s} ${x + 0.36 * s} ${y + 0.4 * s} Z`} fill={c} />
      {NAMES[i] && nameOp > 0 && (
        <text x={x} y={y - 0.42 * s - 14 + nameDy} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={C.ink} opacity={nameOp}>{NAMES[i]}</text>
      )}
      {cross > 0 && (
        <g stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={cross}>
          <line x1={x - 0.45 * s} y1={y - 0.45 * s} x2={x + 0.45 * s} y2={y + 0.45 * s} />
          <line x1={x + 0.45 * s} y1={y - 0.45 * s} x2={x - 0.45 * s} y2={y + 0.45 * s} />
        </g>
      )}
    </g>
  );
};

/** Seven people in a row at height y (state per person from `st`); `ids` limits who is drawn. */
const Folk: React.FC<{ y: number; s?: number; st?: (i: number) => PS; ids?: number[]; behind?: React.ReactNode; front?: React.ReactNode }> = ({ y, s = 100, st = (): PS => ({}), ids = range(7), behind, front }) => (
  <Stage>
    {behind}
    {ids.map((i) => {
      const o = st(i);
      const [x, py] = o.p ?? [HX(i), y];
      return <Person key={i} i={i} x={x} y={py} s={o.s ?? s} {...o} />;
    })}
    {front}
  </Stage>
);

/** One-way arrow Ana -> Ben (under the row) and the red "not both" bar between Cal and Dee. */
const Arrow: React.FC<{ y: number; op?: number }> = ({ y, op = 1 }) => {
  if (op <= 0) return null;
  const a: P = [HX(0) + 30, y + 62], b: P = [HX(1) - 30, y + 62], c: P = [(a[0] + b[0]) / 2, y + 130];
  const dx = b[0] - c[0], dy = b[1] - c[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  return (
    <g opacity={op} stroke={C.violet} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} />
      <path d={`M ${b[0] - 28 * ux + 18 * uy} ${b[1] - 28 * uy - 18 * ux} L ${b[0]} ${b[1]} L ${b[0] - 28 * ux - 18 * uy} ${b[1] - 28 * uy + 18 * ux}`} />
    </g>
  );
};
const Bar: React.FC<{ y: number; op?: number; dx?: number; label?: boolean }> = ({ y, op = 1, dx = 0, label = false }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <line x1={HX(2) + 55 + dx} y1={y + 18} x2={HX(3) - 55 + dx} y2={y + 18} stroke={C.red} strokeWidth={16} strokeLinecap="round" />
      {label && <text x={(HX(2) + HX(3)) / 2 + dx} y={y + 120} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.red}>not both</text>}
    </g>
  );

const Seats: React.FC<{ at: (j: number) => P; n: number; op?: number; size?: number; tint?: number; q?: boolean }> = ({ at: pos, n, op = 1, size = 112, tint = 0, q = false }) => (
  <Stage>
    <g opacity={op}>
      {range(n).map((j) => {
        const [x, y] = pos(j);
        return (
          <g key={j}>
            <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={24} fill={j < tint ? C.violetSoft : 'none'} stroke={j < tint ? C.violet : '#c3c9d6'} strokeWidth={5} strokeDasharray="12 10" />
            {q && <text x={x} y={y + 22} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={C.muted}>?</text>}
          </g>
        );
      })}
    </g>
  </Stage>
);

// ---------- small UI helpers ----------
const Card: React.FC<{ x: number; y: number; w: number; h: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box', ...style }}>{children}</div>
);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end = NEVER, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 700, width: 1400, textAlign: 'center', top: y, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Shows `pre` until `swap`, then `post` (a spoken result never shows before it is said). */
const Reveal: React.FC<{ x: number; y: number; pre: string; post: string; start: number; swap: number; end?: number; size?: number; color?: string; postColor?: string }> = ({ x, y, pre, post, start, swap, end = NEVER, size = 64, color = C.ink, postColor }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 12) * (1 - ease(f, end, 8));
  const out = ease(f, swap, 5), b = ease(f, swap + 5, 6);
  if (a <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 700, width: 1400, textAlign: 'center', top: y, whiteSpace: 'nowrap', opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
      <div style={{ opacity: 1 - out }}><Tex tex={pre} size={size} color={color} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, opacity: b }}><Tex tex={post} size={size} color={postColor ?? color} /></div>
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 800, start, end = NEVER, color = C.ink, size = 50, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return <Text x={x} y={y} w={w} size={size} weight={900} color={color} align="center" style={{ transform: s.transform, opacity: o, whiteSpace: 'nowrap' }}>{children}</Text>;
};

const Cell: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; border?: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, w, h = 70, start, color = C.ink, border = C.line, size = 54, end = NEVER, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = 1 - ease(f, end, 8);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, borderRadius: 16, background: C.card, border: `5px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.04, p)})`, opacity: o }}>{children}</div>
  );
};

/** Case chip (x = centre); `lit` fills it with its colour. */
const Chip: React.FC<{ x: number; y: number; w?: number; start: number; color: string; lit?: number; size?: number; children: React.ReactNode }> = ({ x, y, w = 420, start, color, lit = 0, size = 50, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 70, borderRadius: 999, boxSizing: 'border-box', background: lit > 0.5 ? color : C.card, border: `5px solid ${color}`, color: lit > 0.5 ? '#fff' : color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const CHOICES = ['16', '20', '21', '25', '30'];
/** Answer chips, 56 px. `lit(i)` 0..1, `color(i)` fill when lit. */
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: (i: number) => number; color?: (i: number) => string }> = ({ x, y, show, lit = () => 0, color = () => C.primary }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const l = lit(i);
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), background: l > 0.5 ? color(i) : C.card, color: l > 0.5 ? '#fff' : C.ink, border: `5px solid ${l > 0.5 ? color(i) : C.line}`, borderRadius: 20, padding: '8px 26px', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; h: number; size?: number; children: React.ReactNode }> = ({ x, y, w, h, size = 46, children }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} h={h} style={fadeUp(f, 0)}>
      <div style={{ position: 'absolute', left: 44, right: 44, top: 26, fontSize: size, fontWeight: 600, lineHeight: 1.4 }}>{children}</div>
    </Card>
  );
};

const Q3 = (on: (n: number) => number) => (
  <>
    A committee of <Mark on={on(0)}>3</Mark> is chosen from <Mark on={on(0)}>7</Mark> people, including Ana, Ben, Cal and Dee. If Ana is on the committee, Ben must be too. Cal and Dee will not serve together. How many committees are possible?
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.25), t2 = at(scene, 0, 0.55);
  const apart = ease(f, t2, 14);
  const Y = 480;
  return (
    <>
      <Folk y={Y} s={130} st={(i) => (i === 2 ? { p: [HX(2) - 45 * apart, Y] } : i === 3 ? { p: [HX(3) + 45 * apart, Y] } : i === 0 ? { glow: ease(f, t1, 10), ring: C.primary } : {})}
        behind={<><Arrow y={Y + 20} op={ease(f, t1, 10)} /><Bar y={Y + 20} dx={0} op={apart} label /></>} />
      <div style={{ position: 'absolute', left: HX(0) - 100, top: 250, ...fadeUp(f, t1, 10) }}>
        <div style={{ background: C.card, border: `5px solid ${C.primary}`, borderRadius: 30, padding: '8px 30px', fontSize: 60, fontWeight: 900, color: C.primary, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>but…</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 640;
  const a = (n: number) => ease(f, at(scene, 1, n), 10);
  const L3 = at(scene, 2, 0.1), L3b = at(scene, 2, 0.6);
  return (
    <>
      <QCard x={300} y={125} w={1500} h={240} size={44}>{Q3((n) => at(scene, 1, 0.3 + n))}</QCard>
      <ChoiceRow x={300} y={395} show={(i) => at(scene, 3, 0.25 + 0.12 * i)} />
      <Folk y={Y} s={88} st={() => ({ op: a(0.1) })} behind={<><Arrow y={Y} op={ease(f, L3, 10)} /><Bar y={Y} op={ease(f, L3b, 10)} label /></>} />
      <Seats at={(j) => [1250 + 150 * j, 775]} n={3} size={84} op={ease(f, at(scene, 1, 0.55), 10)} />
      <Tag x={1085} y={745} w={240} start={at(scene, 1, 0.6)} color={C.muted} size={48}>3 chairs</Tag>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 330;
  const chip = (x: number, start: number, text: string, good: boolean, w = 330) => (
    <Chip x={x} y={560} w={w} start={start} color={good ? C.green : C.red} lit={1} size={48}>{text} {good ? '✓' : '✗'}</Chip>
  );
  const fadeChips = 1 - ease(f, L(2, 0.0), 8);
  return (
    <>
      <Folk y={Y} s={110} st={(i) => (i === 1 ? { glow: f >= L(0, 0.55) && f < L(1) ? 1 : 0, ring: C.green } : i >= 4 ? { glow: f >= L(2, 0.35) ? 1 : 0, ring: C.primary } : {})}
        behind={<><Arrow y={Y} op={ease(f, L(0, 0.05), 10)} /><Bar y={Y} op={ease(f, L(1, 0.1), 10)} /></>} />
      <Tag x={HX(0) + 90} y={470} w={760} start={L(0, 0.1)} end={L(1)} color={C.violet} size={48}>Ana needs Ben</Tag>
      <Tag x={960} y={560} w={900} start={L(0, 0.6)} end={L(1)} color={C.green} size={52}>Ben alone is fine ✓</Tag>
      <div style={{ opacity: fadeChips }}>
        {chip(HX(0) + 90, L(1, 0.15), 'Cal only', true)}
        {chip(HX(0) + 90 + 370, L(1, 0.3), 'Dee only', true)}
        {chip(HX(0) + 90 + 740, L(1, 0.45), 'neither', true, 300)}
        {chip(HX(0) + 90 + 1080, L(1, 0.75), 'both', false, 260)}
      </div>
      <Tag x={960} y={560} w={1200} start={L(2, 0.3)} color={C.primary} size={54}>3 people, no rules</Tag>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => (
  <>
    {variant ? (
      <QCard x={110} y={150} w={1150} h={400} size={46}>
        A committee of <Mark on={0}>4</Mark> is chosen from the same 7 people. If Ana is on the committee, Ben must be too. Cal and Dee will not serve together. How many committees are possible?
      </QCard>
    ) : (
      <>
        <QCard x={110} y={150} w={1150} h={370} size={46}>{Q3(() => 0)}</QCard>
        <ChoiceRow x={110} y={555} show={() => 0} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- solution 1 ----------

const Sol1With: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 340;
  const ana = seq(f, [HX(0), Y], [[L(1, 0.15), CH3(0)]]);
  const ben = seq(f, [HX(1), Y], [[L(1, 0.4), CH3(1)]]);
  const c0 = L(2, 0.12), c1 = L(2, 0.68);
  const pr = Math.min(0.999, Math.max(0, (f - c0) / (c1 - c0)));
  const idx = f >= c0 ? Math.min(4, Math.floor(pr * 5)) : -1;
  const guest = idx >= 0 ? idx + 2 : -1;
  const seat = ease(f, L(1, 0.05), 10);
  const up = (a: number) => -28 * ease(f, a, 14); // clear the dashed seat edge
  return (
    <>
      <Chip x={700} y={135} start={L(0, 0.5)} color={C.primary} lit={f >= L(1) ? 1 : 0} w={400}>Ana is in</Chip>
      <Chip x={1200} y={135} start={L(0, 0.8)} color={C.muted} w={400}>Ana is out</Chip>
      <Folk y={Y} st={(i) => (i === 0 ? { p: ana, nameDy: up(L(1, 0.15)) } : i === 1 ? { p: ben, nameDy: up(L(1, 0.4)) } : i === guest ? { glow: 1 } : { nameOp: 1 })} behind={<Bar y={Y} />} />
      <Seats at={(j) => CH3(j)} n={3} op={seat} tint={0} />
      <Stage>
        {guest >= 0 && <Person i={guest} x={CH3(2)[0]} y={CH3(2)[1]} s={100} nameOp={0} />}
      </Stage>
      <Tag x={CH3(2)[0]} y={730} w={600} start={L(1, 0.7)} end={L(2, 0.1)} color={C.violet} size={50}>1 seat left</Tag>
      <Tag x={1480} y={620} w={520} start={L(2, 0.15)} color={C.green} size={56}>{`${Math.max(1, idx + 1)} way${idx >= 1 ? 's' : ''}`}</Tag>
    </>
  );
};

const Sol1Without: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 340;
  const cal = seq(f, [HX(2), Y], [[L(3, 0.1), CH3(0)]]);
  const dee = seq(f, [HX(3), Y], [[L(3, 0.2), CH3(1)]]);
  const c0 = L(3, 0.35), c1 = L(3, 0.85);
  const pr = Math.min(0.999, Math.max(0, (f - c0) / (c1 - c0)));
  const idx = f >= c0 ? Math.min(3, Math.floor(pr * 4)) : -1;
  const guest = idx >= 0 ? [1, 4, 5, 6][idx] : -1;
  const inTrip = f >= L(3, 0.1);
  const up = (a: number) => -28 * ease(f, a, 14);
  const TRIO = [1, 2, 4], PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const pi = Math.min(5, Math.max(0, Math.floor(((f - L(2, 0.1)) / (L(2, 0.85) - L(2, 0.1))) * 6)));
  return (
    <>
      <Chip x={700} y={135} start={0} color={C.muted} w={400}>Ana is in</Chip>
      <Chip x={1200} y={135} start={0} color={C.violet} lit={1} w={400}>Ana is out</Chip>
      <Folk y={Y} st={(i) => (i === 0 ? { dim: 1, cross: ease(f, 0, 10) } : i === 2 ? { p: cal, nameDy: up(L(3, 0.1)) } : i === 3 ? { p: dee, nameDy: up(L(3, 0.2)) } : i === guest ? { glow: 1, ring: C.red } : {})} behind={<Bar y={Y} op={inTrip ? 0 : 1} />} />
      <Seats at={(j) => CH3(j)} n={3} op={ease(f, L(0, 0.5), 10)} />
      <Stage>
        {guest >= 0 && <Person i={guest} x={CH3(2)[0]} y={CH3(2)[1]} s={100} nameOp={0} cross={1} />}
        {f >= L(2, 0.1) && f < L(3) && PERMS[pi].map((k, j) => <Person key={j} i={TRIO[k]} x={CH3(j)[0]} y={650} s={70} fs={44} nameDy={-34} />)}
      </Stage>
      <Eq x={960} y={400} tex="6 \times 5 \times 4 = 120" start={L(1, 0.55)} end={L(2, 0.0)} size={58} />
      <Reveal x={960} y={400} pre="120 \div 6" post="120 \div 6 = 20" start={L(2, 0.35)} swap={L(2, 0.85)} end={L(3, 0.0)} size={58} />
      <Tag x={960} y={735} w={800} start={L(2, 0.1)} end={L(3)} color={C.violet} size={48}>3 × 2 × 1 = 6 orders</Tag>
      <Tag x={CH3(2)[0]} y={730} w={700} start={L(3, 0.5)} end={L(4)} color={C.red} size={50}>{`${idx >= 0 ? idx + 1 : 1} bad group${idx >= 1 ? 's' : ''}`}</Tag>
      <Reveal x={960} y={410} pre="20 - 4 = \;?" post="20 - 4 = 16" start={L(4, 0.0)} swap={L(4, 0.72)} size={72} postColor={C.green} />
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lit = (i: number) => (i === 2 && f >= L(1, 0.4) ? 1 : 0);
  return (
    <>
      <Cell x={700} y={190} w={460} start={L(0, 0.05)} color={C.primary} border={C.primary}>with Ana: 5</Cell>
      <Cell x={1250} y={190} w={520} start={L(0, 0.45)} color={C.violet} border={C.violet}>without Ana: 16</Cell>
      <Reveal x={960} y={340} pre="5 + 16" post="5 + 16 = 21" start={L(0, 0.75)} swap={L(1, 0.15)} size={110} postColor={C.green} />
      <ChoiceRow x={300} y={620} show={() => 0} lit={lit} color={() => C.green} />
      <Chime start={L(1, 1)} />
      <Confetti x={960} y={400} start={L(1, 0.5)} seed={7} />
    </>
  );
};

// ---------- solution 2 ----------

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 290;
  const inL = (a: number, b: number) => (f >= a && f < b ? 1 : 0);
  const st = (i: number): PS => {
    const g = (list: number[], a: number, b: number, ring = C.amber): PS => (list.includes(i) ? { glow: inL(a, b), ring } : {});
    let o: PS = {};
    if (f >= L(1, 0.1) && f < L(2)) o = g(range(7), L(1, 0.1), L(2));
    else if (f >= L(2) && f < L(4)) o = i === 0 ? { glow: 1, ring: C.primary } : i === 1 ? { cross: ease(f, L(2, 0.35), 8), glow: 0 } : g([2, 3, 4, 5, 6], L(2, 0.5), L(4));
    else if (f >= L(4) && f < L(5)) o = i === 2 || i === 3 ? { glow: 1, ring: C.red } : g([0, 1, 4, 5, 6], L(4, 0.3), L(5));
    else if (f >= L(5) && f < L(6)) o = i === 0 || i === 2 || i === 3 ? { glow: 1, ring: C.red } : { dim: 1 };
    return o;
  };
  const v = ease(f, L(5, 0.1), 12);
  const vo = 1 - ease(f, L(7, 0.0), 8);
  return (
    <>
      <Folk y={Y} s={100} st={st} behind={<><Arrow y={Y} op={ease(f, L(2, 0.0), 10)} /><Bar y={Y} /></>} />
      <Tag x={760} y={425} w={800} start={L(0, 0.4)} end={L(1, 0.3)} color={C.violet} size={56}>all − bad ones</Tag>
      <Reveal x={760} y={425} pre="(7 \times 6 \times 5) \div 6" post="(7 \times 6 \times 5) \div 6 = 35" start={L(1, 0.5)} swap={L(1, 0.82)} size={56} />
      <Reveal x={760} y={510} pre="(5 \times 4) \div 2" post="(5 \times 4) \div 2 = 10" start={L(3, 0.0)} swap={L(3, 0.7)} end={L(6, 0)} size={56} color={C.red} />
      <Reveal x={760} y={580} pre="\text{Cal, Dee} + \text{one of 5}" post="\text{Cal, Dee} + \text{one of 5} = 5" start={L(4, 0.5)} swap={L(4, 0.9)} end={L(6, 0)} size={52} color={C.red} />
      <Reveal x={760} y={510} pre="10 + 5 - 1" post="10 + 5 - 1 = 14" start={L(6, 0.05)} swap={L(6, 0.4)} size={60} color={C.red} />
      <Reveal x={760} y={600} pre="35 - 14" post="35 - 14 = 21" start={L(6, 0.45)} swap={L(6, 0.8)} size={64} postColor={C.green} />
      <div style={{ opacity: v * vo }}>
        <Stage>
          <circle cx={1380} cy={610} r={150} fill={C.violetSoft} stroke={C.violet} strokeWidth={6} />
          <circle cx={1520} cy={610} r={150} fill="rgba(245,159,10,0.16)" stroke={C.amber} strokeWidth={6} />
          <text x={1450} y={640} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.red} opacity={ease(f, L(5, 0.4), 8)}>★</text>
        </Stage>
        <Tag x={1270} y={400} w={420} start={L(5, 0.15)} color={C.violet} size={48}>Ana, no Ben<span style={{ opacity: ease(f, L(6, 0.1), 8) }}>: 10</span></Tag>
        <Tag x={1660} y={400} w={360} start={L(5, 0.25)} color="#c87d00" size={48}>Cal + Dee<span style={{ opacity: ease(f, L(6, 0.2), 8) }}>: 5</span></Tag>
        <Tag x={1450} y={775} w={560} start={L(5, 0.45)} color={C.red} size={48}>★ Ana, Cal, Dee</Tag>
      </div>
      <Tag x={960} y={740} w={1300} start={L(7, 0.2)} color={C.primary} size={54}>Pick it when the bad ones are quick to count</Tag>
    </>
  );
};

// ---------- traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const wrong = (i: number) => {
    const marks: [number, number][] = [[L(0, 0.05), L(1)], [L(1, 0.05), L(2)], [L(2, 0.05), L(4)], [L(4, 0.05), NEVER]];
    const idx = [0, 3, 1, 4].indexOf(i);
    if (idx < 0) return 0;
    return f >= marks[idx][0] && f < marks[idx][1] ? 1 : 0;
  };
  const Y = 710;
  const rowOp = ease(f, L(3, 0.1), 10);
  return (
    <>
      <ChoiceRow x={300} y={145} show={() => 0} lit={wrong} color={() => C.red} />
      {/* A */}
      <Cell x={760} y={330} w={500} start={L(0, 0.3)} end={L(1)} color={C.violet} border={C.violet}>without Ana: 16</Cell>
      <Cell x={1330} y={330} w={460} start={L(0, 0.6)} end={L(1)} color={C.red} border={C.red}>with Ana: 5</Cell>
      <Tag x={1330} y={430} w={500} start={L(0, 0.75)} end={L(1)} color={C.red} size={50}>left out!</Tag>
      {/* D */}
      <Eq x={960} y={320} tex="20 + 5 = 25" start={L(1, 0.2)} end={L(2)} size={72} />
      <Tag x={960} y={430} w={1000} start={L(1, 0.55)} end={L(2)} color={C.red} size={50}>the 4 bad groups are still in</Tag>
      {/* B */}
      <Eq x={960} y={320} tex="35 - 10 - 5 = 20" start={L(2, 0.25)} end={L(4)} size={72} />
      <Tag x={960} y={430} w={1100} start={L(3, 0.1)} end={L(4)} color={C.red} size={50}>Ana, Cal, Dee: taken away twice</Tag>
      <Tag x={960} y={500} w={800} start={L(3, 0.65)} end={L(4)} color={C.green} size={50}>so 1 must come back</Tag>
      {/* E */}
      <Eq x={960} y={320} tex="35 - 5 = 30" start={L(4, 0.35)} size={72} />
      <Tag x={960} y={430} w={1000} start={L(5, 0.0)} color={C.red} size={52}>Ana needs Ben!</Tag>
      <div style={{ opacity: rowOp }}>
        <Folk y={Y} s={100} ids={f >= L(5) ? [0, 1] : f >= L(4) ? [2, 3] : [0, 2, 3]}
          st={(i) => ({ glow: f < L(5) ? 1 : 1, ring: f < L(5) ? C.red : C.violet })}
          behind={f >= L(5) ? <Arrow y={Y} /> : f >= L(4) ? <Bar y={Y} /> : undefined} />
      </div>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 340;
  return (
    <>
      <Tag x={960} y={150} w={1100} start={at(scene, 0, 0.2)} color={C.violet} size={64}>a committee of 4</Tag>
      <Folk y={Y} s={100} behind={<><Arrow y={Y} /><Bar y={Y} /></>} st={() => ({ op: ease(f, 0, 12) })} />
      <Seats at={(j) => CH4(j)} n={4} op={ease(f, at(scene, 0, 0.6), 10)} q />
      <Tag x={960} y={520} w={1000} start={at(scene, 1, 0.2)} color={C.ink} size={58}>How many committees?</Tag>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 330;
  const inL = (a: number, b: number) => f >= a && f < b;
  const st = (i: number): PS => {
    if (inL(L(0), L(1))) return i < 2 ? { glow: 1, ring: C.primary } : i >= 2 ? { glow: 0.6, ring: C.amber } : {};
    if (inL(L(1), L(2))) return i === 2 || i === 3 ? { glow: 1, ring: C.red } : {};
    if (inL(L(2), L(3))) return i === 0 ? { dim: 1, cross: 1 } : i >= 5 ? (f >= L(2, 0.45) ? { dim: 1, cross: ease(f, L(2, 0.45), 8) } : {}) : f >= L(2, 0.45) ? { glow: 1, ring: C.amber } : {};
    if (inL(L(3), L(4))) return i === 0 ? { dim: 1, cross: 1 } : i === 2 || i === 3 ? { glow: 1, ring: C.red } : {};
    if (f >= L(4)) return i === 0 ? { dim: ease(f, L(4), 6), cross: 1 } : {};
    return {};
  };
  const lit = (x: number) => (f >= L(x) ? 1 : 0);
  return (
    <>
      <Chip x={800} y={135} start={0} color={C.primary} lit={lit(0)} w={400}>Ana is in</Chip>
      <Chip x={1450} y={135} start={0} color={C.violet} lit={lit(2)} w={400}>Ana is out</Chip>
      <Folk y={Y} s={80} st={st} behind={<Bar y={Y} />} />
      <Reveal x={800} y={470} pre="(5 \times 4) \div 2" post="(5 \times 4) \div 2 = 10" start={L(0, 0.35)} swap={L(0, 0.8)} size={56} />
      <Reveal x={800} y={560} pre="10 - 1" post="10 - 1 = 9" start={L(1, 0.4)} swap={L(1, 0.8)} size={56} postColor={C.green} />
      <Tag x={1450} y={575} w={700} start={L(2, 0.1)} end={L(3)} color={C.violet} size={48}>pick the 2 who stay off</Tag>
      <Reveal x={1450} y={470} pre="(6 \times 5) \div 2" post="(6 \times 5) \div 2 = 15" start={L(2, 0.4)} swap={L(2, 0.9)} size={56} />
      <Reveal x={1450} y={560} pre="(4 \times 3) \div 2" post="(4 \times 3) \div 2 = 6" start={L(3, 0.4)} swap={L(3, 0.8)} size={56} color={C.red} />
      <Reveal x={1450} y={650} pre="15 - 6" post="15 - 6 = 9" start={L(4, 0.3)} swap={L(4, 0.8)} size={56} postColor={C.green} />
      <Reveal x={960} y={735} pre="9 + 9" post="9 + 9 = 18" start={L(5, 0.5)} swap={L(6, 0.5)} size={68} postColor={C.green} />
      <Chime start={L(6, 1)} />
      <Confetti x={960} y={560} start={L(6, 0.6)} seed={11} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const e1 = ease(f, L(0, 0.45), 12);
  return (
    <>
      <Stage>
        <Person i={0} x={960} y={300} s={140} fs={56} />
        <g stroke={C.muted} strokeWidth={8} strokeLinecap="round" opacity={e1}>
          <line x1={900} y1={380} x2={640} y2={500} />
          <line x1={1020} y1={380} x2={1280} y2={500} />
        </g>
      </Stage>
      <Chip x={620} y={520} w={520} start={L(0, 0.5)} color={C.primary} lit={1}>Ana is in</Chip>
      <Chip x={1300} y={520} w={520} start={L(0, 0.7)} color={C.violet} lit={1}>Ana is out</Chip>
      <Cell x={620} y={640} w={560} start={L(1, 0.3)} color={C.red} border={C.red} size={48}>− the bad groups</Cell>
      <Cell x={1300} y={640} w={560} start={L(1, 0.5)} color={C.red} border={C.red} size={48}>− the bad groups</Cell>
      <SignOff start={L(2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-with': Sol1With,
  'sol1-without': Sol1Without,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Cal and Dee either side of a red bar, three empty chairs, no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Not', <span key="n" style={{ color: C.red }}>Together!</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Person i={2} x={140} y={190} s={190} fs={64} />
      <Person i={3} x={540} y={190} s={190} fs={64} />
      <line x1={340} y1={80} x2={340} y2={330} stroke={C.red} strokeWidth={26} strokeLinecap="round" />
      {range(3).map((j) => (
        <g key={j}>
          <rect x={60 + j * 200} y={430} width={160} height={160} rx={30} fill="none" stroke="#c3c9d6" strokeWidth={7} strokeDasharray="16 12" />
          <text x={140 + j * 200} y={535} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={100} fill={C.muted}>?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
