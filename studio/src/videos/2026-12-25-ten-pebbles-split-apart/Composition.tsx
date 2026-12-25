import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-ten-pebbles-split-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PEB = C.amber; // every pebble is identical
const MOVER = C.violet; // the pair being split
const GAIN = C.green;
const LOSS = C.red;
const FONT = 'Nunito, sans-serif';
const col = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const minus = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

// ---------- pebble line ----------
type Cnt = Record<number, number>;
type Geo = { ox: number; sp: number; ly: number; u?: number };
const X = (g: Geo, v: number) => g.ox + g.sp * v;
const BIG: Geo = { ox: 960, sp: 140, ly: 640 };
const SIDE: Geo = { ox: 480, sp: 80, ly: 640 };

/** Centre of pebble k of n at point v: two columns, the odd top one centred. */
const pos = (g: Geo, v: number, k: number, n: number) => {
  const u = g.u ?? 1;
  const single = n % 2 === 1 && k === n - 1;
  return { x: X(g, v) + (single ? 0 : (k % 2 === 0 ? -24 : 24) * u), y: g.ly - 24 * u - 46 * u * Math.floor(k / 2) };
};

const HOP = 26;
type Mv = { v: number; t: number };
/** Counts after the moves that have finished by frame f, plus the move in the air (if any). */
const simulate = (init: Cnt, mv: Mv[], f: number) => {
  const c: Cnt = { ...init };
  let act: { v: number; p: number } | null = null;
  for (const m of mv) {
    if (f >= m.t + HOP) {
      c[m.v] -= 2;
      c[m.v - 1] = (c[m.v - 1] ?? 0) + 1;
      c[m.v + 1] = (c[m.v + 1] ?? 0) + 1;
    } else if (f >= m.t) {
      c[m.v] -= 2;
      act = { v: m.v, p: ease(f, m.t, HOP) };
    }
  }
  return { c, act };
};

const Pebbles: React.FC<{ g: Geo; c: Cnt; act?: { v: number; p: number } | null; o?: number; glow?: number[]; ghost?: boolean }> = ({ g, c, act, o = 1, glow = [], ghost }) => {
  const r = 22 * (g.u ?? 1);
  const dots: React.ReactNode[] = [];
  Object.keys(c).forEach((key) => {
    const v = Number(key);
    const n = c[v];
    for (let k = 0; k < n; k++) {
      const p = pos(g, v, k, n);
      dots.push(<circle key={`${v}-${k}`} cx={p.x} cy={p.y} r={r} fill={ghost ? 'none' : PEB} stroke={ghost ? C.violet : '#fff'} strokeWidth={ghost ? 4 : 3} strokeDasharray={ghost ? '8 7' : undefined} />);
    }
  });
  const hop: React.ReactNode[] = [];
  if (act) {
    const n0 = c[act.v] + 2;
    [-1, 1].forEach((d, i) => {
      const from = pos(g, act.v, n0 - 2 + i, n0);
      const tn = (c[act.v + d] ?? 0) + 1;
      const to = pos(g, act.v + d, tn - 1, tn);
      const p = act.p;
      hop.push(<circle key={`h${i}`} cx={from.x + (to.x - from.x) * p} cy={from.y + (to.y - from.y) * p - 4 * 80 * (g.u ?? 1) * p * (1 - p)} r={r} fill={MOVER} stroke="#fff" strokeWidth={3} />);
    });
  }
  return (
    <g opacity={o}>
      {glow.map((v) => (
        <circle key={`g${v}`} cx={X(g, v)} cy={g.ly - 24 * (g.u ?? 1)} r={36 * (g.u ?? 1)} fill={C.primary} opacity={0.3} />
      ))}
      {dots}
      {hop}
    </g>
  );
};

const NLine: React.FC<{ g: Geo; lo: number; hi: number; labels?: number[]; x1?: number; o?: number; red?: number[] }> = ({ g, lo, hi, labels, x1, o = 1, red = [] }) => (
  <g opacity={o} fontFamily={FONT} fontWeight={800} fontSize={48} fill={C.muted} textAnchor="middle">
    <line x1={X(g, lo) - 50} x2={x1 ?? X(g, hi) + 50} y1={g.ly} y2={g.ly} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
    {range(hi - lo + 1).map((i) => {
      const v = lo + i;
      return (
        <g key={v}>
          <line x1={X(g, v)} x2={X(g, v)} y1={g.ly - 8} y2={g.ly + 12} stroke={C.line} strokeWidth={6} />
          {(!labels || labels.includes(v)) && <text x={X(g, v)} y={g.ly + 62} fill={red.includes(v) ? C.red : C.muted}>{minus(v)}</text>}
        </g>
      );
    })}
  </g>
);

const Rings: React.FC<{ g: Geo; pts: number[]; o?: number; r?: number; color?: string }> = ({ g, pts, o = 1, r = 30, color = C.muted }) => (
  <g opacity={o}>
    {pts.map((v) => (
      <circle key={v} cx={X(g, v)} cy={g.ly - 24 * (g.u ?? 1)} r={r * (g.u ?? 1)} fill="none" stroke={color} strokeWidth={5} strokeDasharray="9 8" />
    ))}
  </g>
);

const END = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
const ENDC: Cnt = Object.fromEntries(END.map((v) => [v, 1]));

// ---------- layout helpers ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;

const TexAt: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; end?: number }> = ({ x, y, start, tex, size = 56, color = C.ink, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * 24}px)`, opacity: p }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, end, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  return <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap' }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, w, start, color, end, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
      {children}
    </div>
  );
};

const Pilly: React.FC<{ x: number; y: number; start: number; color: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, end, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: p }}>
      {children}
    </div>
  );
};

/** SVG text, centred. */
const T: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; o?: number; children: React.ReactNode }> = ({ x, y, start = 0, end, size = 48, color = C.ink, o = 1, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  return p <= 0 ? null : (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} opacity={p} stroke={C.bg} strokeWidth={9} paintOrder="stroke">
      {children}
    </text>
  );
};

/** Arc arrow between two points above the line. */
const Arc: React.FC<{ x0: number; y0: number; x1: number; y1: number; h?: number; color: string; start: number; end?: number; dashed?: boolean; w?: number }> = ({ x0, y0, x1, y1, h = 60, color, start, end, dashed, w = 7 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  if (p <= 0) return null;
  const mx = (x0 + x1) / 2;
  const my = Math.min(y0, y1) - h;
  const dx = x1 - mx;
  const dy = y1 - my;
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  return (
    <g opacity={p}>
      <path d={`M ${x0} ${y0} Q ${mx} ${my - h * 0.35} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} />
      <path d={`M ${x1 - ux * 22 - uy * 14} ${y1 - uy * 22 + ux * 14} L ${x1} ${y1} L ${x1 - ux * 22 + uy * 14} ${y1 - uy * 22 - ux * 14}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const Gate: React.FC<{ x: number; start: number; end?: number; glow?: number; o?: number }> = ({ x, start, end, glow = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  const h = 260 * p;
  return p <= 0 ? null : (
    <g opacity={o}>
      <rect x={x - 8 - glow * 6} y={640 - h} width={16 + glow * 12} height={h} rx={8} fill={C.primary} opacity={0.3 + 0.4 * glow} />
      <line x1={x} x2={x} y1={640 - h} y2={640} stroke={C.primary} strokeWidth={6} strokeDasharray="16 10" />
    </g>
  );
};

const NumBox: React.FC<{ x: number; start?: number; v?: string | number; color?: string }> = ({ x, start, v, color = C.ink }) => {
  const f = useCurrentFrame();
  const p = start === undefined ? 0 : ease(f, start, 10);
  return (
    <g>
      <rect x={x - 52} y={290} width={104} height={84} rx={18} fill={C.card} stroke={C.line} strokeWidth={5} />
      {p > 0 && (
        <text x={x} y={350} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={color} opacity={p}>
          {v}
        </text>
      )}
    </g>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: number; hl?: number }> = ({ x, y, start, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {['10', '25', '45', '55', '110'].map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: hl === i ? C.green : C.card, color: hl === i ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: hl === i ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ y?: number; marks?: number[]; variant?: boolean }> = ({ y = 115, marks = [-1, -1, -1, -1], variant }) => (
  <Card x={70} y={y} w={1780} start={0}>
    <div style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
      {variant ? (
        <>
          <Mark on={marks[0]}>Seven pebbles sit at 3 on a number line.</Mark> <Mark on={marks[1]}>A move works the same way: two pebbles at the same point x go to x − 1 and x + 1.</Mark>{' '}
          <Mark on={marks[2]}>The moves end with one pebble on each of 0, 1, 2, 3, 4, 5, 6.</Mark> <Mark on={marks[3]}>How many moves were made?</Mark>
        </>
      ) : (
        <>
          <Mark on={marks[0]}>Ten pebbles sit at 0 on a number line.</Mark>{' '}
          <Mark on={marks[1]}>A move picks two pebbles at the same point x and moves one to x − 1 and the other to x + 1.</Mark>{' '}
          <Mark on={marks[2]}>The moves end with the pebbles at −5, −4, −3, −2, −1, 1, 2, 3, 4, 5.</Mark> <Mark on={marks[3]}>How many moves were made?</Mark>
        </>
      )}
    </div>
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = (1 - ease(f, 0, 14)) * -26;
  const mv: Mv[] = [{ v: 0, t: at(scene, 1, 0.05) }, { v: 0, t: at(scene, 1, 0.3) }];
  const { c, act } = simulate({ 0: 10 }, mv, f);
  return (
    <Bg>
      <Stage>
        <NLine g={BIG} lo={-5} hi={5} />
        <Rings g={BIG} pts={END} o={ease(f, at(scene, 1, 0.68), 14)} />
        <g transform={`translate(0 ${drop})`}>
          <Pebbles g={BIG} c={c} act={act} />
        </g>
      </Stage>
      <Say x={100} y={160} start={0} size={84}>10 pebbles, 1 pile</Say>
      <Say x={100} y={270} start={at(scene, 1, 0.05)} size={64} color={C.primary}>how many moves?</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks = [at(scene, 0, 0.3), at(scene, 1, 0.2), at(scene, 2, 0.2), at(scene, 3, 0.1)];
  const t = at(scene, 1, 0.6);
  const { c, act } = simulate({ 0: 10 }, [{ v: 0, t }], f);
  const lab = ease(f, t - 5, 10) * (1 - ease(f, at(scene, 2, 0), 10));
  return (
    <Bg>
      <Stage>
        <NLine g={BIG} lo={-5} hi={5} />
        <Rings g={BIG} pts={END} o={ease(f, at(scene, 2, 0.15), 14)} />
        <Pebbles g={BIG} c={c} act={act} />
        <T x={820} y={560} size={52} color={MOVER} o={lab}>x − 1</T>
        <T x={1100} y={560} size={52} color={MOVER} o={lab}>x + 1</T>
        <T x={960} y={758} size={48} color={C.red} start={at(scene, 2, 0.75)}>empty</T>
      </Stage>
      <QCard marks={marks} />
      <ChoiceRow x={70} y={770} start={at(scene, 3, 0.1)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const sw = ease(f, t1, 14);
  const { c, act } = simulate({ 0: 10 }, [{ v: 0, t: at(scene, 0, 0.45) }], f);
  const gS: Geo = { ox: 480, sp: 60, ly: 580, u: 0.75 };
  const gE: Geo = { ox: 1440, sp: 60, ly: 580, u: 0.75 };
  return (
    <Bg>
      <div style={{ opacity: 1 - sw }}>
        <Stage>
          <NLine g={BIG} lo={-5} hi={5} />
          <Pebbles g={BIG} c={c} act={act} />
        </Stage>
        <Pilly x={560} y={200} start={at(scene, 0, 0.1)} color={MOVER} size={52}>1 move = one ← and one →</Pilly>
      </div>
      <div style={{ opacity: sw }}>
        <Stage>
          <NLine g={gS} lo={-5} hi={5} labels={[-5, 0, 5]} />
          <Pebbles g={gS} c={{ 0: 10 }} />
          <NLine g={gE} lo={-5} hi={5} labels={[-5, 0, 5]} />
          <Pebbles g={gE} c={ENDC} />
          <Rings g={gE} pts={[0]} color={C.red} r={30} o={0.0} />
        </Stage>
        <Say x={300} y={270} start={t1} size={64} color={C.primary}>Start</Say>
        <Say x={1330} y={270} start={t1} size={64} color={C.primary}>End</Say>
        <Say x={810} y={470} start={t1 + 20} size={64} color={C.muted}>order: ?</Say>
      </div>
    </Bg>
  );
};

// ---------- pause ----------
const TG: Geo = { ox: 700, sp: 100, ly: 640 };
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <NLine g={TG} lo={-5} hi={5} />
      <Pebbles g={TG} c={{ 0: 10 }} />
      <Rings g={TG} pts={END} />
    </Stage>
    <QCard />
    <ChoiceRow x={70} y={750} start={0} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </Bg>
);

// ---------- solution 1: hunt ----------
const Sol1Hunt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Geo = { ox: 200, sp: 100, ly: 560 };
  const { c, act } = simulate({ 3: 2 }, [{ v: 3, t: at(scene, 1, 0.35) }], f);
  const t3 = at(scene, 3, 0);
  const t4 = at(scene, 4, 0);
  return (
    <Bg>
      <Stage>
        <NLine g={g} lo={0} hi={6} labels={[0, 1, 2, 3, 4, 5, 6]} />
        <Pebbles g={g} c={c} act={act} />
        <T x={X(g, 3) - 100} y={470} size={48} color={C.muted} start={at(scene, 1, 0.8)}>2</T>
        <T x={X(g, 3) + 100} y={470} size={48} color={C.muted} start={at(scene, 1, 0.8)}>4</T>
      </Stage>
      <Say x={940} y={130} start={at(scene, 0, 0.1)} end={t3} size={56} color={C.primary}>find: same change every move</Say>
      <Say x={940} y={130} start={t3 + 6} size={56} color={C.primary}>square, then add</Say>
      <TexAt x={940} y={250} start={at(scene, 2, 0.05)} end={t3} tex={`\\text{before: }3+3=6`} size={60} />
      <TexAt x={940} y={350} start={at(scene, 2, 0.4)} end={t3} tex={`\\text{after: }2+4=6`} size={60} />
      <Pilly x={940} y={470} start={at(scene, 2, 0.7)} end={t3} color={C.muted} size={48}>no change</Pilly>
      <TexAt x={940} y={250} start={t4 + 4} tex={`\\text{before: }3^2+3^2=9+9=18`} size={60} />
      <TexAt x={940} y={350} start={at(scene, 4, 0.4)} tex={`\\text{after: }2^2+4^2=4+16=20`} size={60} />
      <Pilly x={940} y={480} start={at(scene, 4, 0.82)} color={GAIN} size={72}>+2</Pilly>
    </Bg>
  );
};

// ---------- solution 1: tiles ----------
const TS = 60;
const Tile: React.FC<{ x: number; y: number; start: number; color: string; end?: number }> = ({ x, y, start, color, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const gone = end === undefined ? 0 : ease(f, end, 16);
  return p <= 0 ? null : (
    <rect x={x + 2} y={y + 2} width={TS - 4} height={TS - 4} rx={8} fill={gone > 0 ? LOSS : color} fillOpacity={(1 - gone * 0.85) * p} stroke={gone > 0 ? LOSS : '#fff'} strokeWidth={gone > 0 ? 4 : 2} strokeDasharray={gone > 0.5 ? '8 6' : undefined} />
  );
};

const Sol1Tiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const A = { x: 110, y: 330 };
  const B = { x: 560, y: 330 };
  const t4 = k(4, 0);
  const t6 = k(6, 0);
  const tilesO = 1 - ease(f, t6, 12);
  const gm: Geo = { ox: 640, sp: 100, ly: 520 };
  const mv = simulate({ [-3]: 2 }, [{ v: -3, t: k(6, 0.5) }], f);
  const lab9 = 1 - ease(f, k(1, 0), 10);
  return (
    <Bg>
      <Stage>
        <g opacity={tilesO}>
          {range(3).flatMap((r) => range(3).map((c) => <Tile key={`a${r}${c}`} x={A.x + c * TS} y={A.y + r * TS} start={2 + c * 2 + r * 2} color={C.violet} />))}
          {range(3).flatMap((r) => range(3).map((c) => <Tile key={`b${r}${c}`} x={B.x + c * TS} y={B.y + r * TS} start={4 + c * 2 + r * 2} color={C.amber} end={r === 2 ? k(2, 0.15 + c * 0.05) : c === 2 && r < 2 ? k(2, 0.55 + r * 0.1) : undefined} />))}
          {/* A grows */}
          {range(3).map((r) => <Tile key={`ac${r}`} x={A.x + 3 * TS} y={A.y + r * TS} start={k(1, 0.12 + r * 0.04)} color={GAIN} />)}
          {range(3).map((c) => <Tile key={`ar${c}`} x={A.x + c * TS} y={A.y + 3 * TS} start={k(1, 0.4 + c * 0.04)} color={GAIN} />)}
          <Tile x={A.x + 3 * TS} y={A.y + 3 * TS} start={k(1, 0.65)} color={GAIN} />
          <T x={A.x + 90} y={610} size={64} start={6} end={k(1, 0)}>9</T>
          <T x={B.x + 90} y={610} size={64} start={8} end={k(1, 0)}>9</T>
          <g opacity={ease(f, t4, 12) * 1}>
            <T x={A.x + 90} y={310} size={52} color={C.violet} start={t4}>x</T>
            <T x={A.x - 40} y={A.y + 110} size={52} color={C.violet} start={t4}>x</T>
            <T x={A.x + 90} y={A.y + 4 * TS + 52} size={52} color={GAIN} start={k(4, 0.2)}>x</T>
            <T x={A.x + 3 * TS + 78} y={A.y + 100} size={52} color={GAIN} start={k(4, 0.35)}>x</T>
            <T x={A.x + 3 * TS + 30} y={A.y + 4 * TS + 52} size={52} color={GAIN} start={k(4, 0.5)}>1</T>
            <T x={B.x + 90} y={B.y + 3 * TS + 52} size={52} color={LOSS} start={k(4, 0.6)}>x</T>
            <T x={B.x + 3 * TS + 62} y={B.y + 60} size={48} color={LOSS} start={k(4, 0.75)}>x − 1</T>
          </g>
        </g>
        <g opacity={1 - tilesO}>
          <NLine g={gm} lo={-5} hi={-1} />
          <Pebbles g={gm} c={mv.c} act={mv.act} />
          <T x={X(gm, -4)} y={420} size={48} color={C.muted} start={k(6, 0.75)}>16</T>
          <T x={X(gm, -2)} y={420} size={48} color={C.muted} start={k(6, 0.75)}>4</T>
        </g>
      </Stage>
      <div style={{ opacity: lab9 }} />
      {/* right panel */}
      <TexAt x={980} y={130} start={k(1, 0.7)} end={t4} tex={`${col(GAIN, '+3+3+1')}=+7`} size={60} />
      <TexAt x={980} y={230} start={k(2, 0.75)} end={t4} tex={`${col(LOSS, '-3-2')}=-5`} size={60} />
      <TexAt x={980} y={350} start={k(3, 0.35)} end={t4} tex={`+7-5=${col(GAIN, '+2')}`} size={72} />
      <TexAt x={980} y={130} start={k(4, 0.15)} end={k(5, 0.1)} tex={`\\text{gain: }x+x+1`} size={60} />
      <TexAt x={980} y={225} start={k(4, 0.55)} end={k(5, 0.1)} tex={`\\text{loss: }x+x-1`} size={60} />
      <TexAt x={980} y={330} start={k(4, 0.8)} end={k(5, 0.1)} tex={`(2x+1)-(2x-1)=2`} size={60} />
      <Pilly x={980} y={540} start={k(5, 0.15)} end={t6} color={GAIN} size={56}>every move: +2</Pilly>
      <TexAt x={980} y={650} start={k(5, 0.55)} end={t6} tex={`0^2+0^2=0\\to(-1)^2+1^2=2`} size={52} />
      <TexAt x={980} y={200} start={k(6, 0.1)} tex={`(-3)^2=9=3^2`} size={64} />
      <TexAt x={980} y={320} start={k(6, 0.6)} tex={`9+9=18\\to16+4=20`} size={64} />
    </Bg>
  );
};

// ---------- solution 1: count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const sums = ['1+1=2', '4+4=8', '9+9=18', '16+16=32', '25+25=50'];
  const endO = ease(f, k(1, 0), 14);
  const fade2 = 1 - 0.7 * ease(f, k(2, 0), 14);
  return (
    <Bg>
      <Stage>
        <NLine g={g} lo={-5} hi={5} />
        <Pebbles g={g} c={{ 0: 10 }} o={1 - endO} />
        <Pebbles g={g} c={ENDC} o={endO} />
        <g opacity={fade2}>
          {range(5).map((i) => {
            const j = i + 1;
            const apex = 595 - (50 + 60 * j);
            const t = k(1, 0.1 + i * 0.16);
            return (
              <g key={j}>
                <Arc x0={X(g, -j)} y0={595} x1={X(g, j)} y1={595} h={(595 - apex) / 0.675} color={C.violet} start={t} w={5} />
                <T x={960} y={apex + 18} size={44} color={C.ink} start={t + 6}>{sums[i]}</T>
              </g>
            );
          })}
        </g>
      </Stage>
      <Say x={100} y={150} start={k(0, 0.3)} end={k(1, 0)} size={64} color={C.primary}>start total: 0</Say>
      <TexAt x={430} y={120} start={k(2, 0.2)} end={k(3, 0.05)} tex={`2+8+18+32+50=110`} size={64} />
      <TexAt x={560} y={120} start={k(3, 0.45)} tex={`110\\div2`} size={64} />
      <TexAt x={560} y={120} start={k(3, 0.86)} tex={`\\phantom{110\\div2}=${col(C.green, '55')}\\text{ moves}`} size={64} />
      <ChoiceRow x={70} y={750} start={k(3, 0.7)} hl={f >= k(3, 0.86) ? 3 : undefined} />
      <Answer x={1740} y={270} value="55" start={k(3, 1)} chime={CHIME} />
    </Bg>
  );
};

// ---------- solution 2: gates ----------
const GX = (v: number) => 960 + 140 * (v + 0.5);
const Sol2Gate: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const g = BIG;
  const redO = ease(f, k(2, 0.4), 12) * (1 - ease(f, k(4, 0), 14));
  const boxes = range(6).map((v) => X(g, v));
  const ext = ease(f, k(2, 0.3), 14);
  return (
    <Bg>
      <Stage>
        <NLine g={g} lo={-5} hi={5} x1={1710 + 170 * ext * (1 - ease(f, k(4, 0), 14))} />
        <g opacity={ext * (1 - ease(f, k(4, 0), 14))}>
          <line x1={X(g, 5) + 80} x2={1800} y1={640} y2={640} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
          <line x1={1800} x2={1800} y1={632} y2={652} stroke={C.line} strokeWidth={6} />
          <T x={1800} y={702} size={48} color={C.red}>6</T>
        </g>
        <Pebbles g={g} c={ENDC} />
        {boxes.map((x, v) => (
          <NumBox key={v} x={x} start={v === 5 ? k(4, 0.35) : v === 4 ? k(4, 0.75) : undefined} v={v === 5 ? 0 : 1} color={v === 5 ? C.muted : C.green} />
        ))}
        <Gate x={GX(4)} start={k(1, 0.1)} />
        {/* line 1: ghost arrow 4 -> 5 */}
        <Arc x0={X(g, 4)} y0={570} x1={X(g, 5)} y1={570} h={55} color={MOVER} dashed start={k(1, 0.45)} end={k(2, 0)} />
        {/* line 2: ghost pair at 5 and a red arrow to 6 */}
        <g opacity={redO}>
          <circle cx={X(g, 5) - 24} cy={568} r={22} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="8 7" />
          <circle cx={X(g, 5) + 24} cy={568} r={22} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="8 7" />
          <circle cx={1800} cy={616} r={22} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="8 7" opacity={1 - ease(f, k(3, 0.15), 10)} />
        </g>
        <Arc x0={X(g, 5) + 20} y0={540} x1={1790} y1={585} h={40} color={C.red} start={k(2, 0.4)} end={k(4, 0)} />
        {/* line 3: ghost at 6 splits further */}
        <g opacity={ease(f, k(3, 0.15), 12) * (1 - ease(f, k(4, 0), 14))}>
          <circle cx={1776} cy={568} r={22} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="8 7" />
          <circle cx={1824} cy={568} r={22} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="8 7" />
        </g>
        <Arc x0={1830} y0={540} x1={1890} y1={585} h={20} color={C.red} start={k(3, 0.25)} end={k(4, 0)} w={6} />
        {/* line 4: one green arrow through the gate */}
        <Arc x0={X(g, 4)} y0={570} x1={X(g, 5)} y1={570} h={55} color={GAIN} start={k(4, 0.15)} />
        <T x={X(g, 0) + 280} y={346} size={44} color={C.muted} start={k(0, 0.5)}>{''}</T>
      </Stage>
      <Say x={100} y={130} start={k(0, 0.1)} size={64} color={C.primary}>work backwards</Say>
      <Say x={540} y={308} start={k(0, 0.6)} size={44} color={C.muted}>moves here →</Say>
      <Say x={100} y={410} start={k(3, 0.45)} end={k(4, 0)} size={52} color={C.red}>the farthest point only moves outward</Say>
      <Stage>
        <Arc x0={1560} y0={230} x1={1160} y1={230} h={20} color={C.primary} start={k(0, 0.55)} w={9} />
      </Stage>
    </Bg>
  );
};

// ---------- solution 2: climb ----------
const Sol2Climb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const g = BIG;
  const vals = [0, 1, 3, 6, 10, 15]; // box at point v for v = 5..0
  const spoken = [-1, -1, k(1, 0.82), k(2, 0.82), k(3, 0.82), k(4, 0.82)];
  const gate = (i: number) => (i === 1 ? 3 : i === 2 ? 2 : i === 3 ? 1 : 0);
  const rows = [
    { past: 2, back: 1, right: 3 },
    { past: 3, back: 3, right: 6 },
    { past: 4, back: 6, right: 10 },
    { past: 5, back: 10, right: 15 },
  ];
  return (
    <Bg>
      <Stage>
        <NLine g={g} lo={-5} hi={5} />
        <Pebbles g={g} c={ENDC} />
        {range(6).map((v) => {
          const idx = 5 - v;
          return <NumBox key={v} x={X(g, v)} start={idx < 2 ? 0 : spoken[idx]} v={vals[idx]} color={idx < 2 ? (idx ? C.green : C.muted) : C.green} />;
        })}
        {[1, 2, 3, 4].map((i) => {
          const gv = gate(i);
          const s = k(i === 1 ? 0 : i, 0);
          const e = i === 4 ? undefined : k(i + 1, 0);
          const glowP = ease(f, k(i, 0.3), 10) * (1 - ease(f, k(i, 0.62), 10));
          return (
            <g key={i}>
              <Gate x={GX(gv)} start={s} end={e} glow={glowP} />
              {/* pebbles past the gate glow */}
              <g opacity={glowP * ease(f, s, 8) * (e === undefined ? 1 : 1 - ease(f, e, 10))}>
                {range(5 - gv).map((j) => (
                  <circle key={j} cx={X(g, gv + 1 + j)} cy={616} r={34} fill={C.primary} opacity={0.35} />
                ))}
              </g>
              {/* arrows over this gate: right (green), back (purple) */}
              <Arc x0={X(g, gv)} y0={560} x1={X(g, gv + 1)} y1={560} h={50} color={GAIN} start={i === 1 ? k(0, 0.3) : k(i, 0.62)} end={e} />
              <Arc x0={X(g, gv + 1)} y0={500} x1={X(g, gv)} y1={500} h={50} color={MOVER} start={i === 1 ? k(0, 0.65) : k(i, 0.45)} end={e} />
            </g>
          );
        })}
      </Stage>
      {rows.map((r, i) => {
        const s = k(i + 1, 0.12);
        const e = i === 3 ? undefined : k(i + 2, 0.02);
        return (
          <div key={i}>
            <TexAt x={100} y={130} start={k(i + 1, 0.35)} end={e} tex={`${col(C.primary, String(r.past))}+${col(MOVER, String(r.back))}`} size={72} />
            <TexAt x={100} y={130} start={k(i + 1, i === 0 ? 0.45 : 0.82)} end={e} tex={`\\phantom{${r.past}+${r.back}}=${col(C.green, String(r.right))}`} size={72} />
            <Say x={100} y={215} start={s + 8} end={e} size={44} color={C.muted}>ended past + came back = went right</Say>
          </div>
        );
      })}
    </Bg>
  );
};

// ---------- solution 2: total ----------
const Sol2Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const g = BIG;
  const right = [0, 1, 3, 6, 10, 15]; // at v = 5..0
  const tri = ease(f, k(2, 0), 14) * (1 - ease(f, k(3, 0), 14));
  const base = 1 - ease(f, k(2, 0), 14);
  const left = [0, 1, 3, 6, 10]; // at v = -5..-1
  const tip = ease(f, k(3, 0.05), 14);
  return (
    <Bg>
      <Stage>
        <g opacity={base}>
          <NLine g={g} lo={-5} hi={5} />
          <Pebbles g={g} c={ENDC} o={0.8} />
          {range(5).map((i) => <Gate key={i} x={GX(i)} start={0} o={0.25} />)}
          {range(11).map((i) => {
            const v = i - 5;
            const tl = v < 0 ? k(0, 0.3 + (4 - (5 + v)) * 0.12) : 0;
            return <NumBox key={v} x={X(g, v)} start={tl} v={v < 0 ? left[5 + v] : right[5 - v]} color={v === 0 ? C.primary : C.green} />;
          })}
        </g>
        {/* five small dot triangles */}
        <g opacity={tri}>
          {[1, 3, 6, 10, 15].map((n, idx) => {
            const rowsN = [1, 2, 3, 4, 5][idx];
            const cx = 330 + idx * 330;
            return (
              <g key={n}>
                {range(rowsN).flatMap((r) =>
                  range(r + 1).map((c) => <circle key={`${r}${c}`} cx={cx + (c - r / 2) * 40} cy={330 + r * 40} r={14} fill={C.violet} />),
                )}
                <T x={cx} y={600} size={64} color={C.ink}>{n}</T>
              </g>
            );
          })}
        </g>
      </Stage>
      <TexAt x={1150} y={205} start={k(1, 0.1)} end={k(2, 0)} tex={`1+3+6+10=20`} size={52} />
      <Say x={500} y={205} start={k(1, 0.38)} end={k(2, 0)} size={56} color={C.green}>20</Say>
      <Say x={925} y={205} start={k(1, 0.6)} end={k(2, 0)} size={56} color={C.primary}>15</Say>
      <TexAt x={560} y={118} start={k(1, 0.72)} end={k(2, 0)} tex={`20+20+15=${col(C.green, '55')}`} size={64} />
      <div style={{ opacity: 1 - ease(f, k(2, 0), 10) }}>
        <Answer x={960} y={520} value="55" start={k(1, 0.97)} chime={CHIME} />
      </div>
      <div style={{ opacity: tip }}>
        <Card x={300} y={260} w={1320} start={k(3, 0.05)}>
          <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.6 }}>
            Where did the moves happen? <span style={{ color: C.primary }}>→ gates</span>
            <br />
            Just the total? <span style={{ color: C.violet }}>→ squares</span>
          </div>
        </Card>
      </div>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const g = SIDE;
  const hops = Math.min(5, Math.floor(ease(f, k(0, 0.45), 120) * 5.999));
  const bx = (v: number) => X(g, v);
  const cardY = 130;
  const fades = (i: number) => ({ start: k(i, 0.02), end: i < 3 ? k(i + 1, 0) : undefined });
  return (
    <Bg>
      <Stage>
        <NLine g={g} lo={-5} hi={5} />
        {/* A: one pebble hops 0 -> 5 */}
        <g opacity={(1 - ease(f, k(1, 0), 10))}>
          <Pebbles g={g} c={{ [hops]: 1 }} />
          {range(5).map((i) => <T key={i} x={(bx(i) + bx(i + 1)) / 2} y={500} size={44} color={C.red} start={k(0, 0.45) + i * 24}>{i + 1}</T>)}
        </g>
        {/* B: only the pebble at 5 glows */}
        <g opacity={ease(f, k(1, 0), 10) * (1 - ease(f, k(2, 0), 10))}>
          <Pebbles g={g} c={ENDC} glow={[5]} />
        </g>
        {/* C: the pile of ten */}
        <g opacity={ease(f, k(2, 0), 10) * (1 - ease(f, k(3, 0), 10))}>
          <Pebbles g={g} c={{ 0: 10 }} />
        </g>
        {/* E: the end state */}
        <g opacity={ease(f, k(3, 0), 10)}>
          <Pebbles g={g} c={ENDC} />
        </g>
      </Stage>
      <Card x={980} y={cardY} w={880} {...fades(0)} color={C.red}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.red }}>A · 10</div>
        <Tex tex={`10\\text{ pebbles}\\times1=10`} size={60} />
        <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginTop: 6 }}>one pebble needs 5 moves to reach 5</div>
      </Card>
      <Card x={980} y={cardY} w={880} {...fades(1)} color={C.red}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.red }}>B · 25</div>
        <Tex tex={`5^2=25`} size={64} />
        <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginTop: 6 }}>only one pebble&apos;s part</div>
      </Card>
      <Card x={980} y={cardY} w={880} {...fades(2)} color={C.red}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.red }}>C · 45</div>
        <div style={{ marginTop: 16 }}><Tex tex={`\\dfrac{10\\cdot9}{2}=45\\text{ pairs}`} size={64} /></div>
        <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginTop: 6 }}>no rule says each pair splits once</div>
      </Card>
      <Card x={980} y={cardY} w={880} {...fades(3)} color={C.red}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.red }}>E · 110</div>
        <Tex tex={`${col(C.red, '\\cancel{110}')}\\ \\to\\ 110${col(C.green, '\\div2')}`} size={64} />
        <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginTop: 6 }}>that is the total of the squares</div>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VG: Geo = { ox: 540, sp: 140, ly: 640 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const marks = [k(0, 0.4), k(0, 0.7), k(1, 0.2), k(2, 0.1)];
  return (
    <Bg>
      <Stage>
        <NLine g={VG} lo={-1} hi={7} />
        <Pebbles g={VG} c={{ 3: 7 }} />
        <Rings g={VG} pts={[0, 1, 2, 3, 4, 5, 6]} o={ease(f, k(1, 0.45), 14)} />
      </Stage>
      <QCard variant marks={marks} y={115} />
      <Pilly x={100} y={760} start={k(2, 0.1)} color={C.primary} size={52}>goal: how many moves?</Pilly>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <NLine g={VG} lo={-1} hi={6} />
      <Pebbles g={VG} c={{ 3: 7 }} />
      <Rings g={VG} pts={[0, 1, 2, 3, 4, 5, 6]} />
      <rect x={VG.ox + VG.sp * 3 - 80} y={420} width={160} height={230} rx={30} fill="none" stroke={C.primary} strokeWidth={7} strokeDasharray="16 12" />
    </Stage>
    <QCard variant />
    <Countdown scene={scene} seconds={5} x={1640} y={580} tick={TICK} />
  </Bg>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const e = ease(f, k(1, 0), 16);
  const endc: Cnt = Object.fromEntries(range(7).map((v) => [v, 1]));
  return (
    <Bg>
      <Stage>
        <NLine g={VG} lo={-1} hi={7} />
        <Pebbles g={VG} c={{ 3: 7 }} o={1 - e} />
        <Pebbles g={VG} c={endc} o={e} />
      </Stage>
      <TexAt x={100} y={125} start={k(0, 0.3)} tex={`\\text{start: }7\\times3^2=7\\times9`} size={56} />
      <TexAt x={100} y={125} start={k(0, 0.88)} tex={`\\phantom{\\text{start: }7\\times3^2=7\\times9}=63`} size={56} />
      <TexAt x={100} y={215} start={k(1, 0.35)} tex={`\\text{end: }0+1+4+9+16+25+36`} size={56} />
      <TexAt x={100} y={215} start={k(1, 0.9)} tex={`\\phantom{\\text{end: }0+1+4+9+16+25+36}=91`} size={56} />
      <TexAt x={100} y={305} start={k(2, 0.3)} tex={`91-63=28`} size={56} />
      <TexAt x={100} y={395} start={k(3, 0.2)} tex={`28\\div2`} size={56} />
      <TexAt x={100} y={395} start={k(3, 0.55)} tex={`\\phantom{28\\div2}=${col(C.green, '14')}\\text{ moves}`} size={56} />
      <Answer x={1600} y={330} value="14" start={k(3, 1)} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const cyc = 50;
  const ph = Math.max(0, f - 6) % cyc;
  const p = ease(ph, 0, 22);
  const on = f >= 6 && f < k(1, 0);
  const plus = ease(ph, 22, 8) * (1 - ease(ph, 42, 8));
  const g = BIG;
  return (
    <Bg>
      <Stage>
        <NLine g={g} lo={-3} hi={3} />
        <g opacity={1 - ease(f, k(1, 0), 12)}>
          {on && (
            <>
              <circle cx={X(g, -p)} cy={616 - 70 * p * (1 - p) * 2} r={22} fill={MOVER} stroke="#fff" strokeWidth={3} />
              <circle cx={X(g, p)} cy={616 - 70 * p * (1 - p) * 2} r={22} fill={MOVER} stroke="#fff" strokeWidth={3} />
            </>
          )}
          {!on && f < 6 && <Pebbles g={g} c={{ 0: 2 }} />}
          <T x={960} y={430} size={150} color={C.green} o={plus} start={0}>+2</T>
        </g>
      </Stage>
      <Say x={100} y={150} start={k(0, 0.3)} end={k(1, 0)} size={64} color={C.primary}>the total changes by the same amount</Say>
      <TexAt x={260} y={300} start={k(1, 0.2)} tex={`\\text{moves}=\\text{total change}\\div\\text{change per move}`} size={64} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-hunt': Sol1Hunt,
  'sol1-tiles': Sol1Tiles,
  'sol1-count': Sol1Count,
  'sol2-gate': Sol2Gate,
  'sol2-climb': Sol2Climb,
  'sol2-total': Sol2Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const g: Geo = { ox: 350, sp: 62, ly: 420 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a"><span style={{ color: C.red }}>One</span> move</span>, 'each?']}>
      <svg viewBox="0 0 700 560" style={{ width: '100%', height: '100%' }}>
        <line x1={X(g, -5) - 40} x2={X(g, 5) + 40} y1={g.ly} y2={g.ly} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        <Rings g={g} pts={END} r={26} />
        <Pebbles g={g} c={{ 0: 8 }} />
        <circle cx={X(g, -1)} cy={g.ly - 24} r={22} fill={MOVER} stroke="#fff" strokeWidth={3} />
        <circle cx={X(g, 1)} cy={g.ly - 24} r={22} fill={MOVER} stroke="#fff" strokeWidth={3} />
        <path d={`M ${X(g, 0) - 30} 190 Q ${X(g, -1)} 120 ${X(g, -1)} ${g.ly - 80}`} fill="none" stroke={MOVER} strokeWidth={10} strokeLinecap="round" />
        <path d={`M ${X(g, 0) + 30} 190 Q ${X(g, 1)} 120 ${X(g, 1)} ${g.ly - 80}`} fill="none" stroke={MOVER} strokeWidth={10} strokeLinecap="round" />
        <path d={`M ${X(g, -1) - 18} ${g.ly - 100} L ${X(g, -1)} ${g.ly - 78} L ${X(g, -1) + 18} ${g.ly - 100}`} fill="none" stroke={MOVER} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${X(g, 1) - 18} ${g.ly - 100} L ${X(g, 1)} ${g.ly - 78} L ${X(g, 1) + 18} ${g.ly - 100}`} fill="none" stroke={MOVER} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};
