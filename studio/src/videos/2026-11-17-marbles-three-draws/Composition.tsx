import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { pop } from '../../lib/anim';

export const SLUG = '2026-11-17-marbles-three-draws';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const GR = C.primary;
const SLATE = '#64748b';
const GREY = '#e9ecef';
const GL = '#cfd4da';
const PAST = -9999;

const W = (a: number, b: number, f: number, d = 12) => ease(f, a, d) * (1 - ease(f, b, d)); // fade in at a, out at b
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- marbles, bag, kids ----------
type Col = 'R' | 'B';
const MC: Record<Col, { f: string; rim: string }> = {
  R: { f: '#e8505b', rim: '#a8283a' },
  B: { f: '#3b82f6', rim: '#1d4eb5' },
};
const BAG_COL: Record<number, Col[]> = {
  8: ['R', 'B', 'B', 'R', 'B', 'R', 'R', 'B'],
  10: ['R', 'B', 'B', 'R', 'B', 'R', 'R', 'B', 'B', 'R'],
};
const BAG_POS: Record<number, [number, number][]> = {
  8: [0, 1, 2, 3].map((i): [number, number] => [180 + 80 * i, 500]).concat([0, 1, 2, 3].map((i): [number, number] => [180 + 80 * i, 590])),
  10: [0, 1, 2].map((i): [number, number] => [220 + 80 * i, 435]).concat([0, 1, 2, 3].map((i): [number, number] => [180 + 80 * i, 520])).concat([0, 1, 2].map((i): [number, number] => [220 + 80 * i, 605])),
};
const KX: Record<number, number[]> = { 3: [900, 1250, 1600], 4: [840, 1110, 1380, 1650] };
const NAMES: Record<number, string[]> = { 3: ['Amy', 'Ben', 'Cal'], 4: ['Kid 1', 'Kid 2', 'Kid 3', 'Kid 4'] };
const SLOT_Y = 450;
const slotXY = (n: number, kid: number, pos: number): [number, number] => [KX[n][kid] + (pos ? 52 : -52), SLOT_Y];

type Draw = { t: number; slot: number; kid: number; pos: number; dur: number };
/** Turn [start frame, kid, position, color] into draws, picking each marble from the bag by color. */
const mk = (bag: 8 | 10, list: [number, number, number, Col][], dur = 22): Draw[] => {
  const used = new Set<number>();
  return list.map(([t, kid, pos, c]) => {
    const slot = BAG_COL[bag].findIndex((x, i) => x === c && !used.has(i));
    used.add(slot);
    return { t, slot, kid, pos, dur };
  });
};

const Marble: React.FC<{ x: number; y: number; c: Col; r?: number; op?: number; ghost?: boolean; flat?: number }> = ({ x, y, c, r = 34, op = 1, ghost, flat = 0 }) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r} fill={ghost ? `${MC[c].f}44` : MC[c].f} stroke={MC[c].rim} strokeWidth={ghost ? 5 : 5 * (1 - flat)} strokeDasharray={ghost ? '10 8' : undefined} />
    {!ghost && flat < 1 && <ellipse cx={x - r * 0.32} cy={y - r * 0.36} rx={r * 0.24} ry={r * 0.16} fill="#fff" opacity={0.6 * (1 - flat)} transform={`rotate(-30 ${x - r * 0.32} ${y - r * 0.36})`} />}
  </g>
);
const Glow: React.FC<{ x: number; y: number; op: number }> = ({ x, y, op }) =>
  op > 0 ? <circle cx={x} cy={y} r={47} fill="none" stroke={VIO} strokeWidth={9} opacity={op} /> : null;

const BAG_PATH = 'M235 290 L365 290 C365 340 480 360 480 450 L480 600 Q480 670 410 670 L190 670 Q120 670 120 600 L120 450 C120 360 235 340 235 290 Z';

const ReturnArrow: React.FC<{ op?: number; cross?: number }> = ({ op = 1, cross = 0 }) => (
  <g opacity={op}>
    <path d="M700 430 C690 250 440 215 335 285" fill="none" stroke={SLATE} strokeWidth={9} strokeLinecap="round" strokeDasharray="4 16" />
    <path d="M335 285 L378 270 M335 285 L352 326" stroke={SLATE} strokeWidth={9} strokeLinecap="round" fill="none" />
    {cross > 0 && (
      <g stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={cross}>
        <line x1={530} y1={215} x2={600} y2={285} />
        <line x1={600} y1={215} x2={530} y2={285} />
      </g>
    )}
  </g>
);

type Ghost = { kid: number; pos: number; c: Col; op: number };
type MarkO = { ok?: number; bad?: number; grey?: number };
type BoardProps = {
  n?: 3 | 4;
  bag?: 8 | 10;
  draws?: Draw[];
  kids?: boolean;
  bagOp?: number;
  counterOp?: number;
  counterOv?: [number, number];
  hot?: (kid: number) => number;
  ghosts?: Ghost[];
  glows?: { c: Col; op: number }[];
  slotOp?: (slot: number) => number;
  bagExtra?: { slot: number; op: number }[];
  drawOp?: (i: number) => number;
  markOv?: (kid: number) => MarkO;
  autoMarks?: boolean;
  tf?: { tx: number; ty: number; s: number };
  children?: React.ReactNode;
};
const Board: React.FC<BoardProps> = ({ n = 3, bag = 8, draws = [], kids = true, bagOp = 1, counterOp = 1, counterOv, hot = () => 0, ghosts = [], glows = [], slotOp = () => 1, bagExtra = [], drawOp = () => 1, markOv, autoMarks = true, tf = { tx: 0, ty: 0, s: 1 }, children }) => {
  const f = useCurrentFrame();
  const cols = BAG_COL[bag];
  const bp = BAG_POS[bag];
  const gone = new Set(draws.filter((d) => f >= d.t).map((d) => d.slot));
  const landed = draws.filter((d) => f >= d.t + d.dur);
  let r = cols.filter((c) => c === 'R').length - landed.filter((d) => cols[d.slot] === 'R').length;
  let b = cols.filter((c) => c === 'B').length - landed.filter((d) => cols[d.slot] === 'B').length;
  if (counterOv) [r, b] = counterOv;
  const inBag = cols.map((c, i) => ({ c, i, op: (gone.has(i) ? 0 : 1) * slotOp(i) })).concat(bagExtra.map((e) => ({ c: cols[e.slot], i: e.slot, op: e.op })));
  const kx = KX[n];
  const names = NAMES[n];
  const mark = (k: number): MarkO => {
    if (markOv) return markOv(k);
    if (!autoMarks) return {};
    const ds = draws.map((d, i) => ({ d, i })).filter((x) => x.d.kid === k && f >= x.d.t + x.d.dur);
    if (ds.length < 2) return {};
    const same = cols[ds[0].d.slot] === cols[ds[1].d.slot];
    const o = ease(f, Math.max(ds[0].d.t + ds[0].d.dur, ds[1].d.t + ds[1].d.dur), 10);
    return same ? { bad: o } : { ok: o };
  };
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <g transform={`translate(${tf.tx} ${tf.ty}) scale(${tf.s})`}>
        <g opacity={bagOp}>
          <path d={BAG_PATH} fill="#f1f3f5" stroke="#adb5bd" strokeWidth={4} strokeLinejoin="round" />
          <rect x={228} y={288} width={144} height={22} rx={11} fill="#adb5bd" />
          {inBag.map((m, k) => (
            <g key={k}>
              <Marble x={bp[m.i][0]} y={bp[m.i][1]} c={m.c} op={m.op} />
              {glows.filter((g) => g.c === m.c).map((g, j) => (
                <Glow key={j} x={bp[m.i][0]} y={bp[m.i][1]} op={g.op * m.op} />
              ))}
            </g>
          ))}
          {counterOp > 0 && (
            <g opacity={counterOp}>
              <rect x={95} y={700} width={410} height={66} rx={33} fill="#fff" stroke={GL} strokeWidth={3} />
              <text x={300} y={747} textAnchor="middle" fontSize={46} fontWeight={800} fontFamily={NUNITO} fill={C.ink}>
                <tspan fill={MC.R.rim}>{r} red</tspan>
                <tspan fill={C.muted}> · </tspan>
                <tspan fill={MC.B.rim}>{b} blue</tspan>
              </text>
            </g>
          )}
        </g>
        {kids &&
          kx.map((x, k) => {
            const h = hot(k);
            const mk2 = mark(k);
            return (
              <g key={k}>
                <rect x={x - 120} y={290} width={240} height={76} rx={24} fill={h > 0 ? VIO : '#fff'} fillOpacity={h > 0 ? 0.15 + 0.85 * h : 1} stroke={VIO} strokeWidth={6} />
                <text x={x} y={343} textAnchor="middle" fontSize={48} fontWeight={900} fontFamily={NUNITO} fill={h > 0.5 ? '#fff' : VIO}>
                  {names[k]}
                </text>
                {[0, 1].map((p) => {
                  const [sx, sy] = slotXY(n, k, p);
                  return <circle key={p} cx={sx} cy={sy} r={38} fill="none" stroke="#adb5bd" strokeWidth={4} strokeDasharray="9 9" />;
                })}
                {(mk2.ok ?? 0) > 0 && <Badge x={x} y={534} ok op={mk2.ok!} />}
                {(mk2.bad ?? 0) > 0 && <Badge x={x} y={534} op={mk2.bad!} />}
                {(mk2.grey ?? 0) > 0 && <Badge x={x} y={534} ok grey op={mk2.grey!} />}
              </g>
            );
          })}
        {kids &&
          ghosts.map((g, i) => {
            const [gx, gy] = slotXY(n, g.kid, g.pos);
            return <Marble key={i} x={gx} y={gy} c={g.c} ghost op={g.op} />;
          })}
        {draws.map((d, i) => {
          if (f < d.t) return null;
          const p = ease(f, d.t, d.dur);
          const [fx, fy] = bp[d.slot];
          const [tx, ty] = slotXY(n, d.kid, d.pos);
          const arc = Math.sin(Math.PI * p) * 110;
          return <Marble key={i} x={lerp(fx, tx, p)} y={lerp(fy, ty, p) - arc} c={cols[d.slot]} op={drawOp(i)} />;
        })}
        {children}
      </g>
    </svg>
  );
};

const Badge: React.FC<{ x: number; y: number; ok?: boolean; grey?: boolean; op?: number }> = ({ x, y, ok, grey, op = 1 }) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={27} fill={grey ? '#adb5bd' : ok ? OK : RED} />
    {ok ? <path d={`M${x - 12} ${y + 1} L${x - 4} ${y + 10} L${x + 13} ${y - 10}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M${x - 11} ${y - 11} L${x + 11} ${y + 11} M${x + 11} ${y - 11} L${x - 11} ${y + 11}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />}
  </g>
);

// ---------- html helpers ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; end?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w = 900, size = 48, color = C.ink, start, end, weight = 800, align = 'center', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      {children}
    </div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; color?: string; center?: boolean; strike?: number }> = ({ x, y, tex, size = 64, start, end, color, center, strike = 0 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: center ? x - 800 : x, top: y, width: center ? 1600 : undefined, display: center ? 'flex' : undefined, justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <div style={{ position: 'relative' }}>
        <Tex tex={tex} size={size} color={color} />
        {strike > 0 && <div style={{ position: 'absolute', left: -12, top: '50%', width: `calc(${strike * 100}% + 24px)`, height: 9, marginTop: -4, borderRadius: 5, background: RED, transform: 'rotate(-1.5deg)' }} />}
      </div>
    </div>
  );
};

/** Equation whose result appears later (the "=" stays glued to the left part). */
const EqReveal: React.FC<{ x: number; y: number; left: string; right: string; start: number; reveal: number; size?: number; center?: boolean; rightColor?: string }> = ({ x, y, left, right, start, reveal, size = 64, center, rightColor = OK }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const r = ease(f, reveal, 10);
  return (
    <div style={{ position: 'absolute', left: center ? x - 800 : x, top: y, width: center ? 1600 : undefined, display: 'flex', justifyContent: center ? 'center' : undefined, gap: 22, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <Tex tex={left} size={size} />
      <span style={{ opacity: r, transform: `scale(${0.85 + 0.15 * r})` }}>
        <Tex tex={right} size={size} color={rightColor} />
      </span>
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start) }}>
      <svg width={size} height={size} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Pillbox: React.FC<{ x: number; y: number; start: number; end?: number; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, bg = VIO, size = 44, children }) => {
  const f = useCurrentFrame();
  const a = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>{children}</div>
  );
};

/** Round answer badge (smaller digits than lib/ui Answer so "8/35" fits); chime at `start`. */
const Badge2: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Fades its children in at a and out at b. */
const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = b === undefined ? ease(f, a, 12) : W(a, b, f);
  return <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const CH = ['\\dfrac18', '\\dfrac{64}{343}', '\\dfrac{8}{35}', '\\dfrac{12}{35}', '\\dfrac47'];
const ChoiceRow: React.FC<{ x: number; y: number; fs?: number; show: (i: number) => number; hl?: (i: number) => number; hlColor?: (i: number) => string; gap?: number }> = ({ x, y, fs = 56, show, hl = () => 0, hlColor = () => GR, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap' }}>
      {CH.map((v, i) => {
        const h = hl(i);
        return (
          <div
            key={i}
            style={{
              ...fadeUp(f, show(i), 10),
              display: 'flex',
              alignItems: 'center',
              background: h > 0 ? `color-mix(in srgb, ${hlColor(i)} ${Math.round(h * 22)}%, #fff)` : C.card,
              border: `5px solid ${h > 0 ? hlColor(i) : 'transparent'}`,
              borderRadius: 18,
              padding: `4px ${Math.round(fs * 0.3)}px`,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              transform: `translateY(${(1 - ease(f, show(i), 10)) * 24}px) scale(${1 + 0.07 * h})`,
            }}
          >
            <span style={{ color: C.muted, fontSize: fs * 0.6, fontWeight: 800, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={fs} />
          </div>
        );
      })}
    </div>
  );
};

/** Gauge: "above?" [1/4] "below?" — nothing says which side until `below` lights. */
const Hook: React.FC<{ cx: number; y: number; start: number; below?: number }> = ({ cx, y, start, below = 0 }) => {
  const f = useCurrentFrame();
  const pill = (up: boolean, lit: number, label: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: lit > 0 ? OK : GREY, color: lit > 0 ? '#fff' : SLATE, borderRadius: 999, padding: '8px 28px', fontSize: 48, fontWeight: 900 }}>
      <svg width={34} height={34} viewBox="0 0 34 34">
        <path d={up ? 'M17 4 L31 28 L3 28 Z' : 'M17 30 L31 6 L3 6 Z'} fill="currentColor" />
      </svg>
      {label}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: cx - 700, top: y, width: 1400, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {pill(true, 0, 'above?')}
      <div style={{ background: '#fff', border: `8px solid ${VIO}`, borderRadius: 32, padding: '4px 36px' }}>
        <Tex tex="\dfrac14" size={72} color={VIO} />
      </div>
      {pill(false, below, 'below?')}
    </div>
  );
};

// ---------- texts ----------
const QTEXT = (
  <>
    A bag has <Mark on={0}>4 red and 4 blue</Mark> marbles. Amy, Ben and Cal each draw two marbles at random without replacement, in that order. What is the probability that each of them gets one red and one blue marble?
  </>
);
const QPLAIN = 'A bag has 4 red and 4 blue marbles. Amy, Ben and Cal each draw two marbles at random without replacement, in that order. What is the probability that each of them gets one red and one blue marble?';
const VPLAIN = 'A bag has 5 red and 5 blue marbles. Four kids each draw two at random without replacement, in order. What is the chance that every kid gets one red and one blue marble?';
const SMALL = { tx: 316, ty: 170, s: 0.7 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (p: number) => W(at(scene, 0, p), at(scene, 0, p + 0.34), f, 8);
  const ghosts: Ghost[] = [0, 1, 2].flatMap((k) => [
    { kid: k, pos: 0, c: 'R' as Col, op: g(0.28) },
    { kid: k, pos: 1, c: 'B' as Col, op: g(0.28) },
  ]);
  return (
    <Bg>
      <Board counterOp={0} ghosts={ghosts} tf={{ tx: 0, ty: 40, s: 1 }} />
      <Hook cx={1150} y={90} start={at(scene, 0, 0.6)} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = [0.1, 0.24, 0.52, 0.67, 0.82];
  const win = (i: number) => W(at(scene, 4, c[i]), at(scene, 4, i < 4 ? c[i + 1] : 1), f, 8);
  const noBack = W(at(scene, 2, 0.5), at(scene, 3, 0), f, 10);
  return (
    <Bg>
      <Card x={110} y={125} w={1700} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>
        A bag has <Mark on={at(scene, 1, 0.55)}>4 red and 4 blue</Mark> marbles. Amy, Ben and Cal <Mark on={at(scene, 2, 0.1)}>each draw two</Mark> marbles at random <Mark on={at(scene, 2, 0.5)}>without replacement</Mark>, in that order. What is the probability that each of them gets{' '}
        <Mark on={at(scene, 3, 0.3)}>one red and one blue</Mark> marble?
      </Card>
      <Board counterOp={0} tf={SMALL}>
        <ReturnArrow op={noBack} cross={ease(f, at(scene, 2, 0.62), 10) * noBack} />
      </Board>
      <Pillbox x={640} y={640} start={at(scene, 2, 0.55)} end={at(scene, 3, 0)} bg={RED} size={44}>No marble goes back</Pillbox>
      <ChoiceRow x={160} y={700} show={(i) => at(scene, 4, c[i] - 0.04)} hl={win} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const ghosts: Ghost[] = [0, 1, 2].flatMap((k) => {
    const o = W(t(0, 0.12 + k * 0.1), t(1, 0), f, 10);
    const miss = k === 1 ? ease(f, t(0, 0.66), 10) : 0;
    return [
      { kid: k, pos: 0, c: 'R' as Col, op: o },
      { kid: k, pos: 1, c: (miss > 0.5 ? 'R' : 'B') as Col, op: o },
    ];
  });
  const miss = ease(f, t(0, 0.66), 10);
  const markOv = (k: number): MarkO => {
    const o = W(t(0, 0.2 + k * 0.1), t(1, 0), f, 10);
    if (k === 1) return { ok: o * (1 - miss), bad: o * miss };
    return { ok: o * (1 - 0.7 * miss), grey: o * 0.7 * miss };
  };
  const out = (a: number, b: number) => (i: number) => (i === a || i === b ? 1 - ease(f, t(1, i === a ? 0.5 : 0.78), 12) : 1);
  const fo = out(2, 3);
  const slotOp = (s: number) => (s === 2 || s === 3 ? fo(s) : s === 4 || s === 5 ? 1 - ease(f, t(1, 0.78), 12) : 1);
  return (
    <Bg>
      <Board counterOp={0} ghosts={ghosts} markOv={markOv} slotOp={slotOp} />
      <Pillbox x={780} y={600} start={t(0, 0.72)} end={t(1, 0)} bg={RED} size={48}>one miss = fail</Pillbox>
      {[0, 1, 2].map((k) => (
        <Say key={k} x={KX[3][k]} y={560} w={300} size={52} color={VIO} start={t(1, [0.22, 0.52, 0.8][k])}>
          {[8, 6, 4][k]} in the bag
        </Say>
      ))}
      <ChoiceRow x={160} y={700} fs={46} show={() => 0} />
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={125} w={1100} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3 }}>
      {QPLAIN}
    </Card>
    <ChoiceRow x={110} y={510} fs={48} gap={14} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={570} tick={TICK} />
  </Bg>
);

// ---------- Solution 1 ----------

const Sol1Amy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const draws = mk(8, [
    [t(1, 0.5), 0, 0, 'R'],
    [t(4, 0.3), 0, 1, 'B'],
  ]);
  const altA = t(3, 0.1);
  const alt = W(altA, t(3, 0.86), f, 10);
  const glowB = W(t(2, 0.3), t(3, 0.1), f, 10);
  const glowR = alt > 0.5 ? alt : 0;
  const redSlot = draws[0].slot;
  const hideSlot = draws[1].slot;
  const afterFirst = f >= draws[0].t + draws[0].dur;
  const counterOv: [number, number] | undefined = alt > 0.5 ? [4, 3] : undefined;
  void afterFirst;
  return (
    <Bg>
      <Board
        draws={draws}
        hot={(k) => (k === 0 ? ease(f, t(0, 0.5), 10) : 0)}
        glows={[
          { c: 'B', op: glowB },
          { c: 'R', op: glowR },
        ]}
        bagExtra={[{ slot: redSlot, op: alt }]}
        slotOp={(s) => (s === hideSlot ? 1 - alt : 1)}
        drawOp={(i) => (i === 0 ? 1 - alt : 1)}
        ghosts={[{ kid: 0, pos: 0, c: 'B', op: alt }]}
        counterOv={counterOv}
      />
      <Pillbox x={800} y={190} start={t(1, 0.05)} end={t(2, 0)} bg={VIO} size={48}>partner trick</Pillbox>
      <Say x={900} y={498} w={400} size={44} color={SLATE} start={t(1, 0.62)} end={t(2, 0.1)}>any color</Say>
      <Pillbox x={500} y={370} start={t(2, 0.5)} end={t(3, 0.1)} bg={VIO} size={48}>4 of 7</Pillbox>
      <Pillbox x={500} y={370} start={t(3, 0.4)} end={t(3, 0.86)} bg={VIO} size={48}>4 of 7</Pillbox>
      <Pillbox x={800} y={190} start={t(3, 0.7)} end={t(4, 0)} bg={OK} size={48}>same thing!</Pillbox>
      <TexAt x={900} y={575} center tex="\dfrac47" size={72} start={t(4, 0.55)} />
    </Bg>
  );
};

const Sol1BenCal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const draws = mk(8, [
    [PAST, 0, 0, 'R'],
    [PAST, 0, 1, 'B'],
    [t(1, 0.12), 1, 0, 'B'],
    [t(1, 0.8), 1, 1, 'R'],
    [t(2, 0.3), 2, 0, 'R'],
    [t(3, 0.2), 2, 1, 'B'],
  ]);
  return (
    <Bg>
      <Board
        draws={draws}
        hot={(k) => (k === 1 ? W(t(0, 0.3), t(2, 0), f, 10) : k === 2 ? W(t(2, 0), t(4, 0), f, 10) : 0)}
        glows={[
          { c: 'R', op: W(t(1, 0.45), t(2, 0), f, 10) },
          { c: 'B', op: W(t(2, 0.7), t(3, 0.2), f, 10) },
        ]}
      />
      <TexAt x={900} y={575} center tex="\dfrac47" size={72} start={-1} />
      <Pillbox x={500} y={370} start={t(1, 0.45)} end={t(2, 0)} bg={VIO} size={48}>3 of 5</Pillbox>
      <TexAt x={1250} y={575} center tex="\dfrac35" size={72} start={t(1, 0.82)} />
      <Pillbox x={500} y={370} start={t(2, 0.7)} end={t(3, 0.2)} bg={VIO} size={48}>2 of 3</Pillbox>
      <TexAt x={1600} y={575} center tex="\dfrac23" size={72} start={t(3, 0.5)} />
    </Bg>
  );
};

const Sol1Multiply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const gx = 140;
  const gy = 215;
  const cw = 86;
  const rh = 66;
  const end = t(4, 0.9);
  const reveal = t(4, 0.4);
  const amy = ease(f, t(0, 0.3), 12);
  const ben = ease(f, t(0, 0.66), 12);
  return (
    <Bg>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g opacity={ease(f, t(0, 0.05), 12)}>
          {Array.from({ length: 7 }, (_, c) =>
            Array.from({ length: 5 }, (_, r) => {
              const inA = c < 4;
              const inB = inA && r < 3;
              const fill = inB ? `rgba(33,196,93,${0.18 + 0.55 * ben})` : inA ? `rgba(12,194,129,${0.18 * amy})` : '#fff';
              return <rect key={`${c}-${r}`} x={gx + c * cw} y={gy + r * rh} width={cw} height={rh} fill={fill} stroke={GL} strokeWidth={3} />;
            }),
          )}
          <rect x={gx} y={gy} width={7 * cw} height={5 * rh} fill="none" stroke={SLATE} strokeWidth={5} rx={6} />
          <rect x={gx} y={gy} width={4 * cw} height={5 * rh} fill="none" stroke={GR} strokeWidth={8} opacity={amy} />
          <rect x={gx} y={gy} width={4 * cw} height={3 * rh} fill="none" stroke={OK} strokeWidth={8} opacity={ben} />
        </g>
      </svg>
      <Say x={gx} y={150} w={620} size={46} color={GR} start={t(0, 0.3)} align="left">4 out of 7</Say>
      <Say x={gx} y={565} w={700} size={46} color={OK} start={t(0, 0.66)} align="left">3 out of 5 of those</Say>
      <Pillbox x={gx} y={630} start={t(1, 0.2)} bg={VIO} size={44}>fraction of a fraction: multiply</Pillbox>
      <TexAt x={940} y={135} tex="\dfrac47 \times \dfrac35 \times \dfrac23" size={68} start={t(2, 0.5)} />
      <TexAt x={940} y={325} tex="4 \times 3 \times 2 = 24" size={60} start={t(3, 0.3)} />
      <TexAt x={940} y={405} tex="7 \times 5 \times 3 = 105" size={60} start={t(3, 0.66)} />
      <EqReveal x={940} y={495} left="\dfrac{24}{105}" right="\overset{\div 3}{=} \dfrac{8}{35}" start={t(3, 0.9)} reveal={reveal} size={72} />
      <Confetti x={1700} y={380} start={end} seed={7} />
      <Badge2 x={1700} y={460} value="8/35" start={end} />
      <ChoiceRow x={300} y={705} fs={48} show={(i) => t(4, 0.02) + i * 3} hl={(i) => (i === 2 ? ease(f, t(4, 0.8), 10) : 0)} hlColor={() => OK} />
    </Bg>
  );
};

const Sol1Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <Bg>
      <Hook cx={1150} y={90} start={t(0, 0.02)} below={ease(f, t(1, 0.82), 10)} />
      <TexAt x={960} y={330} center tex="\dfrac14 = \dfrac{8}{32}" size={96} start={t(0, 0.55)} end={t(1, 0)} />
      <TexAt x={560} y={305} center tex="\dfrac{\colorbox{#e4dfff}{8}}{35}" size={90} start={t(1, 0.08)} />
      <TexAt x={1360} y={305} center tex="\dfrac{\colorbox{#e4dfff}{8}}{32}" size={90} start={t(1, 0.08)} />
      <Pillbox x={850} y={390} start={t(1, 0.22)} bg={VIO} size={44}>same top</Pillbox>
      <Pillbox x={640} y={555} start={t(1, 0.42)} bg={SLATE} size={44}>bigger bottom: 35 &gt; 32</Pillbox>
      <TexAt x={960} y={640} center tex="\dfrac{8}{35} < \dfrac14" size={64} start={t(1, 0.7)} color={OK} />
    </Bg>
  );
};

// ---------- Solution 2: the strip of 8 spots ----------
const SX = (i: number) => 560 + i * 150;
const EX: Col[] = ['R', 'R', 'B', 'B', 'R', 'B', 'R', 'B']; // an example pattern
const GOOD: Col[] = ['R', 'B', 'B', 'R', 'R', 'B', 'R', 'B'];
const srcSlot = (cols: Col[], i: number) => {
  const list = BAG_COL[8].map((c, k) => (c === cols[i] ? k : -1)).filter((k) => k >= 0);
  return list[cols.slice(0, i).filter((c) => c === cols[i]).length];
};

const Brackets: React.FC<{ y: number; start: (k: number) => number; labels?: boolean }> = ({ y, start, labels = true }) => {
  const f = useCurrentFrame();
  const names = ['Amy', 'Ben', 'Cal', 'left in bag'];
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {names.map((nm, k) => {
        const x1 = SX(2 * k) - 56;
        const x2 = SX(2 * k + 1) + 56;
        const col = k === 3 ? '#8a91a0' : k === 2 ? VIO : GR;
        const o = ease(f, start(k), 12);
        return (
          <g key={k} opacity={o}>
            <path d={`M${x1} ${y - 16} V${y} H${x2} V${y - 16}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={k === 3 ? '2 16' : undefined} />
            {labels && (
              <text x={(x1 + x2) / 2} y={y + 56} textAnchor="middle" fontSize={nm === 'left in bag' ? 44 : 50} fontWeight={800} fill={col} fontFamily={NUNITO}>
                {nm}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

type StripProps = {
  y: number;
  numOp?: number;
  cols: Col[];
  fly?: (i: number) => number; // start frame of each marble's flight (undefined = already there)
  flat?: number;
  solid?: (i: number) => number;
  ghost?: (i: number) => number;
  ring?: (i: number) => number;
  order?: (i: number) => Col;
};
const Strip: React.FC<StripProps> = ({ y, numOp = 1, cols, fly, flat = 0, solid = () => 1, ghost = () => 0, ring = () => 0, order }) => {
  const f = useCurrentFrame();
  const bp = BAG_POS[8];
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <circle cx={SX(i)} cy={y} r={58} fill={GREY} stroke={GL} strokeWidth={4} />
          <text x={SX(i)} y={y - 78} textAnchor="middle" fontSize={50} fontWeight={800} fill={C.muted} fontFamily={NUNITO} opacity={numOp}>
            {i + 1}
          </text>
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => {
        const c = order ? order(i) : cols[i];
        const ro = ring(i);
        const gh = ghost(i);
        const so = solid(i);
        let x = SX(i);
        let yy = y;
        let rr = lerp(34, 50, flat);
        if (fly) {
          const st = fly(i);
          const p = ease(f, st, 20);
          if (f < st) return null;
          const [fx, fy] = bp[srcSlot(cols, i)];
          x = lerp(fx, SX(i), p);
          yy = lerp(fy, y, p) - Math.sin(Math.PI * p) * 90;
        }
        return (
          <g key={i}>
            {ro > 0 && <circle cx={SX(i)} cy={y} r={70} fill="none" stroke={VIO} strokeWidth={9} opacity={ro} />}
            {gh > 0 && (
              <>
                <Marble x={x} y={yy} c={c} r={rr} ghost op={gh} />
              </>
            )}
            {so > 0 && <Marble x={x} y={yy} c={c} r={rr} flat={flat} op={so} />}
          </g>
        );
      })}
    </svg>
  );
};

const Sol2Patterns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const reds = [0, 1, 4, 6];
  const pickT = [0.4, 0.52, 0.64, 0.76];
  const first = (k: number) => ease(f, t(3, pickT[k]), 10) * (1 - ease(f, t(4, 0.3), 10));
  const second = (k: number) => ease(f, t(4, 0.36 + k * 0.05), 10);
  const sy = 385;
  return (
    <Bg>
      <Board kids={false} counterOp={0} bagOp={1 - ease(f, t(1, 0), 14)} slotOp={() => 1} draws={EX.map((c, i) => ({ t: t(0, 0.34 + i * 0.07), slot: srcSlot(EX, i), kid: 0, pos: 0, dur: 20 }))} drawOp={() => 0} />
      <Strip y={sy} numOp={ease(f, t(0, 0.05), 12)} cols={EX} fly={(i) => t(0, 0.34 + i * 0.07)} flat={ease(f, t(2, 0.12), 16)} ring={(i) => (reds.includes(i) ? Math.max(first(reds.indexOf(i)), second(reds.indexOf(i))) : 0)} />
      <Brackets y={480} start={(k) => t(1, 0.1 + k * 0.22)} />
      <Pillbox x={560} y={590} start={t(2, 0.55)} end={t(3, 0)} bg={VIO} size={46}>pattern = which 4 spots are red</Pillbox>
      {reds.map((sp, k) => (
        <Say key={`a${k}`} x={SX(sp)} y={178} w={100} size={56} color={VIO} start={t(3, pickT[k])} end={t(4, 0.3)}>
          {[8, 7, 6, 5][k]}
        </Say>
      ))}
      {reds.map((sp, k) => (
        <Say key={`b${k}`} x={SX(sp)} y={178} w={100} size={56} color={OK} start={t(4, 0.36 + k * 0.05)}>
          {[4, 3, 2, 1][k]}
        </Say>
      ))}
      <TexAt x={560} y={585} tex="8 \times 7 \times 6 \times 5 = 1680" size={60} start={t(3, 0.55)} />
      <TexAt x={560} y={665} tex="4 \times 3 \times 2 \times 1 = 24" size={60} start={t(4, 0.5)} />
      <Pillbox x={1180} y={672} start={t(4, 0.7)} bg={GR} size={44}>same pattern</Pillbox>
      <TexAt x={560} y={745} tex="1680 \div 24 = 70" size={60} start={t(5, 0.12)} />
      <Pillbox x={1140} y={752} start={t(5, 0.55)} bg={SLATE} size={44}>each just as likely</Pillbox>
    </Bg>
  );
};

const Sol2Good: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const sy = 330;
  const pair = (i: number) => Math.floor(i / 2);
  const solidAt = (i: number) => {
    const p = pair(i);
    return p < 3 ? ease(f, t(1, 0.12 + p * 0.14), 10) : ease(f, t(1, 0.78), 10);
  };
  const ghostAt = (i: number) => W(t(0, 0.3), t(1, 0.8), f, 10) * (1 - solidAt(i));
  const flip = (p: number) => (f >= t(2, 0.42 + p * 0.04) ? Math.floor((f - t(2, 0.42 + p * 0.04)) / 26) % 2 : 0);
  const order = (i: number): Col => {
    const p = pair(i);
    const base = GOOD[2 * p];
    const other: Col = base === 'R' ? 'B' : 'R';
    const second = i % 2 === 1;
    const fl = flip(p) === 1;
    return (second !== fl ? other : base) as Col;
  };
  const gh = ghostAt(0);
  return (
    <Bg>
      <Strip y={sy} numOp={0} cols={GOOD} order={order} solid={solidAt} ghost={(i) => (i % 2 === 0 ? gh : gh)} />
      <Brackets y={430} start={(k) => -20 + k} />
      <Say x={560} y={520} w={900} size={46} color={VIO} start={t(0, 0.35)} end={t(1, 0)} align="left">each pair: 1 red + 1 blue</Say>
      <Say x={560} y={520} w={900} size={46} color={VIO} start={t(1, 0.4)} end={t(2, 0)} align="left">3 red, 3 blue used</Say>
      <div style={{ opacity: 1 }}>
        <Win a={t(1, 0.86)} b={t(5, 0)}>
          <div style={{ position: 'absolute', left: SX(6) + 75 - 27, top: 513 }}>
            <svg width={54} height={54} viewBox="0 0 54 54">
              <circle cx={27} cy={27} r={27} fill={OK} />
              <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </Win>
      </div>
      {[0, 1, 2, 3].map((k) => (
        <Pillbox key={k} x={SX(2 * k) + 75 - 78} y={570} start={t(2, 0.55 + k * 0.05)} end={t(5, 0)} bg={GR} size={44}>2 ways</Pillbox>
      ))}
      <TexAt x={330} y={690} tex="2 \times 2 \times 2 \times 2 = 16" size={60} start={t(3, 0.3)} end={t(5, 0)} />
      <TexAt x={1040} y={655} tex="\dfrac{16}{70} \overset{\div 2}{=} \dfrac{8}{35}" size={64} start={t(4, 0.05)} end={t(5, 0)} />
      <Win a={-1} b={t(5, 0)}>
        <Tick x={1760} y={700} start={t(4, 0.85)} />
      </Win>
      <Chime at={t(4, 0.9)} />
      <Card x={410} y={560} w={1100} start={t(5, 0.3)} color={OK} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>
        Count all the good outcomes at once
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Chip: React.FC<{ x: number; y: number; letter: string; label: string; start: number; end?: number }> = ({ x, y, letter, label, start, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, background: '#fff', border: `7px solid ${RED}`, borderRadius: 28, padding: '4px 34px', opacity: o, transform: `translateY(${(1 - o) * 18}px)`, whiteSpace: 'nowrap', fontWeight: 900, color: RED }}>
      <span style={{ fontSize: 56 }}>{letter}</span>
      <span style={{ fontSize: 76 }}>{label}</span>
    </div>
  );
};

const Token: React.FC<{ x: number; y: number; name: string; bg: string; fg?: string; start: number; end?: number }> = ({ x, y, name, bg, fg = '#fff', start, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 230, textAlign: 'center', background: bg, color: fg, borderRadius: 22, padding: '4px 0', fontSize: 52, fontWeight: 900, opacity: o }}>{name}</div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const X = 800;
  const back = 1 - ease(f, t(5, 0.05), 12);
  const shr1 = ease(f, t(4, 0.78), 10) * back;
  const shr2 = ease(f, t(4, 0.9), 10) * back;
  const calLit = ease(f, t(6, 0.65), 10);
  return (
    <Bg>
      <Board
        kids={false}
        counterOp={1 - Math.max(shr1, shr2)}
        glows={[{ c: 'B', op: W(t(1, 0.3), t(3, 0), f, 10) }]}
        slotOp={(sl) => (sl === 2 || sl === 3 ? 1 - shr1 : sl === 4 || sl === 5 ? 1 - shr2 : 1)}
      >
        <ReturnArrow op={W(t(0, 0.3), t(3, 0.9), f, 10)} cross={ease(f, t(2, 0.75), 10) * (1 - ease(f, t(3, 0.7), 10))} />
      </Board>
      {/* A */}
      <Chip x={X} y={140} letter="A" label="1/8" start={t(0, 0.12)} end={t(3, 0)} />
      <Pillbox x={X + 320} y={165} start={t(0, 0.55)} end={t(3, 0)} bg={RED} size={46}>marbles put back</Pillbox>
      <TexAt x={X} y={280} tex="\dfrac48 = \dfrac12" size={64} start={t(1, 0.45)} end={t(3, 0)} />
      <TexAt x={X} y={470} tex="\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18" size={64} start={t(2, 0.2)} end={t(3, 0)} strike={ease(f, t(2, 0.82), 12)} />
      <Pillbox x={X} y={660} start={t(2, 0.62)} end={t(3, 0)} bg={SLATE} size={46}>No marble goes back!</Pillbox>
      {/* B */}
      <Chip x={X} y={140} letter="B" label="64/343" start={t(3, 0.1)} end={t(5, 0)} />
      <TexAt x={X} y={285} tex="\dfrac47 \times \dfrac47 \times \dfrac47" size={64} start={t(3, 0.4)} end={t(5, 0)} />
      <Pillbox x={X} y={445} start={t(3, 0.6)} end={t(5, 0)} bg={RED} size={46}>Amy's 4/7 for all 3 kids</Pillbox>
      <TexAt x={X} y={535} tex="= \dfrac{64}{343}" size={64} start={t(4, 0.15)} end={t(5, 0)} />
      <Pillbox x={X + 620} y={560} start={t(4, 0.78)} end={t(5, 0)} bg={SLATE} size={46}>the bag shrinks!</Pillbox>
      {/* D */}
      <Chip x={X} y={140} letter="D" label="12/35" start={t(5, 0.12)} end={t(7, 0)} />
      <Token x={X} y={290} name="Amy" bg={VIO} start={t(5, 0.3)} end={t(7, 0)} />
      <Token x={X + 260} y={290} name="Ben" bg={VIO} start={t(5, 0.3)} end={t(7, 0)} />
      <div style={{ position: 'absolute', inset: 0, opacity: W(t(5, 0.3), t(7, 0), f) }}>
        <div style={{ position: 'absolute', left: X + 520, top: 290, width: 230, textAlign: 'center', background: calLit > 0.5 ? RED : '#cfd4da', color: calLit > 0.5 ? '#fff' : SLATE, borderRadius: 22, padding: '4px 0', fontSize: 52, fontWeight: 900 }}>Cal</div>
      </div>
      <Pillbox x={X + 520} y={385} start={t(5, 0.55)} end={t(6, 0.6)} bg={SLATE} size={44}>stopped after Ben</Pillbox>
      <TexAt x={X} y={470} tex="\dfrac47 \times \dfrac35 = \dfrac{12}{35}" size={64} start={t(6, 0.2)} end={t(7, 0)} />
      <Pillbox x={X} y={650} start={t(6, 0.65)} end={t(7, 0)} bg={RED} size={46}>Cal needs a mixed pair too!</Pillbox>
      {/* E */}
      <Chip x={X} y={140} letter="E" label="4/7" start={t(7, 0.1)} end={t(8, 0)} />
      <Token x={X} y={290} name="Amy" bg={VIO} start={t(7, 0.3)} end={t(8, 0)} />
      <Token x={X + 260} y={290} name="Ben" bg="#cfd4da" fg={SLATE} start={t(7, 0.3)} end={t(8, 0)} />
      <Token x={X + 520} y={290} name="Cal" bg="#cfd4da" fg={SLATE} start={t(7, 0.3)} end={t(8, 0)} />
      <TexAt x={X + 115} y={410} center tex="\dfrac47" size={64} start={t(7, 0.4)} end={t(8, 0)} />
      <Say x={X + 375} y={415} w={230} size={90} color={RED} start={t(7, 0.6)} end={t(8, 0)} weight={900}>?</Say>
      <Say x={X + 635} y={415} w={230} size={90} color={RED} start={t(7, 0.6)} end={t(8, 0)} weight={900}>?</Say>
      {/* habit */}
      <Card x={X - 40} y={300} w={1120} start={t(8, 0.35)} color={OK} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap' }}>
        After each draw, update the bag.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <Bg>
      <Card x={110} y={125} w={1700} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>
        A bag has <Mark on={t(0, 0.5)}>5 red and 5 blue</Mark> marbles. <Mark on={t(1, 0.1)}>Four kids each draw two</Mark> at random without replacement, in order. What is the chance that every kid gets one red and one blue marble?
      </Card>
      <Board n={4} bag={10} tf={SMALL} counterOp={1} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={150} w={1200} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
      {VPLAIN}
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={570} tick={TICK} />
  </Bg>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const d = 14;
  const draws = mk(
    10,
    [
      [t(0, 0.22), 0, 0, 'R'],
      [t(0, 0.95), 0, 1, 'B'],
      [t(1, 0.06), 1, 0, 'R'],
      [t(1, 0.22), 1, 1, 'B'],
      [t(1, 0.5), 2, 0, 'B'],
      [t(1, 0.6), 2, 1, 'R'],
      [t(1, 0.74), 3, 0, 'R'],
      [t(1, 0.86), 3, 1, 'B'],
    ],
    d,
  );
  const board = 1 - ease(f, t(2, 0), 12);
  const s5 = (i: number) => ease(f, t(3, i), 8);
  const cancel = (a: boolean, b: boolean) => `\\dfrac{${a ? '{\\color{#7b61ff}\\cancel{5}}' : '5'}}{9} \\times \\dfrac{4}{7} \\times \\dfrac{${b ? '{\\color{#f59f0a}\\cancel{3}}' : '3'}}{${a ? '{\\color{#7b61ff}\\cancel{5}}' : '5'}} \\times \\dfrac{2}{${b ? '{\\color{#f59f0a}\\cancel{3}}' : '3'}}`;
  const end = t(4, 0.8);
  const reveal = t(4, 0.45);
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: board }}>
        <Board
          n={4}
          bag={10}
          draws={draws}
          glows={[{ c: 'B', op: W(t(0, 0.4), t(0, 0.8), f, 10) }]}
          hot={(k) => (k === 0 ? W(t(0, 0), t(1, 0), f, 10) : 0)}
        />
        <Pillbox x={500} y={370} start={t(0, 0.5)} end={t(0, 0.8)} bg={VIO} size={48}>5 of 9</Pillbox>
        <TexAt x={KX[4][0]} y={575} center tex="\dfrac59" size={72} start={t(0, 0.8)} />
        <TexAt x={KX[4][1]} y={575} center tex="\dfrac47" size={72} start={t(1, 0.42)} />
        <TexAt x={KX[4][2]} y={575} center tex="\dfrac35" size={72} start={t(1, 0.66)} />
        <TexAt x={KX[4][3]} y={575} center tex="\dfrac23" size={72} start={t(1, 0.9)} />
      </div>
      <TexAt x={960} y={140} center tex="\dfrac59 \times \dfrac47 \times \dfrac35 \times \dfrac23" size={80} start={t(2, 0.4)} end={t(3, 0.1)} />
      <TexAt x={960} y={140} center tex={cancel(true, false)} size={80} start={t(3, 0.12)} end={t(3, 0.42)} />
      <TexAt x={960} y={140} center tex={cancel(true, true)} size={80} start={t(3, 0.44)} />
      <TexAt x={960} y={375} center tex="= \dfrac{4 \times 2}{9 \times 7}" size={72} start={t(3, 0.66)} />
      <EqReveal x={960} y={575} left="=" right="\dfrac{8}{63}" start={t(4, 0.05)} reveal={reveal} size={80} center />
      <Confetti x={1620} y={480} start={end} seed={11} />
      <Badge2 x={1620} y={560} value="8/63" start={end} />
      <div style={{ opacity: s5(0) * 0 }} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <Bg>
      <Card x={160} y={190} w={1600} start={t(0, 0.1)} color={GR} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 54, fontWeight: 800 }}>Multiply one draw at a time, with the marbles left</div>
        <div style={{ marginTop: 14 }}>
          <Tex tex="\dfrac47 \to \dfrac35 \to \dfrac23" size={72} />
        </div>
      </Card>
      <Card x={160} y={520} w={1600} start={t(1, 0.1)} color={VIO} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>
        Partner trick: any 1st marble, then the other color
        <svg width={260} height={90} viewBox="0 0 260 90" style={{ display: 'block', margin: '12px auto 0' }}>
          <Marble x={70} y={45} c="R" r={32} />
          <path d="M115 45 H150 M138 33 L152 45 L138 57" stroke={SLATE} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Marble x={200} y={45} c="B" r={32} />
        </svg>
      </Card>
      <SignOff start={t(2, 0.1)} text="See you next time!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-amy': Sol1Amy,
  'sol1-ben-cal': Sol1BenCal,
  'sol1-multiply': Sol1Multiply,
  'sol1-guess': Sol1Guess,
  'sol2-patterns': Sol2Patterns,
  'sol2-good': Sol2Good,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the bag and three kids, each holding a red + blue pair with a "?" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Above or', 'below', <span key="a" style={{ color: VIO }}>1/4?</span>]}>
    <svg viewBox="0 0 660 600" style={{ width: '100%', height: '100%' }}>
      <g transform="translate(-60 -70) scale(0.8)">
        <path d={BAG_PATH} fill="#f1f3f5" stroke="#adb5bd" strokeWidth={5} strokeLinejoin="round" />
        <rect x={228} y={288} width={144} height={22} rx={11} fill="#adb5bd" />
        <Marble x={255} y={560} c="R" r={38} />
        <Marble x={345} y={560} c="B" r={38} />
      </g>
      {['Amy', 'Ben', 'Cal'].map((nm, k) => (
        <g key={nm} transform={`translate(330 ${30 + k * 190})`}>
          <rect x={0} y={0} width={300} height={168} rx={28} fill="#fff" stroke={VIO} strokeWidth={7} />
          <text x={150} y={58} textAnchor="middle" fontSize={50} fontWeight={900} fill={VIO} fontFamily={NUNITO}>{nm}</text>
          <Marble x={60} y={118} c="R" r={34} />
          <Marble x={140} y={118} c="B" r={34} />
          <text x={240} y={142} textAnchor="middle" fontSize={92} fontWeight={900} fill={RED} fontFamily={NUNITO}>?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
