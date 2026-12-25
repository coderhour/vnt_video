import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Check, Choices } from '../../lib/ui';

export const SLUG = '2026-12-24-four-equal-gaps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PURPLE = C.violet;
const GREEN = C.primary;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const NEVER = 1e9;

// ------------------------------------------------------------------ plots (same formula as verify.py)
type Plot = { f: (x: number) => number; px: (x: number) => number; py: (y: number) => number; x0: number; x1: number; xs: (h: number) => number[]; barY: number };
const BOX = { x: 110, y: 190, w: 665, h: 620 };
const uniq = (a: number[]) => a.sort((p, q) => p - q).filter((v, i, r) => i === 0 || Math.abs(v - r[i - 1]) > 1e-9);
const roots = (mid: number, d: number) => {
  if (d < 0) return [];
  const s = Math.sqrt(d);
  return uniq([mid - s, mid + s].filter((t) => t >= 0).flatMap((t) => [-Math.sqrt(t), Math.sqrt(t)]));
};
const P_MAIN: Plot = {
  f: (x) => (x * x - 2) * (x * x - 8),
  px: (x) => 442.5 + 95 * x,
  py: (y) => 590 - 20 * y,
  x0: -3.5,
  x1: 3.5,
  xs: (h) => roots(5, 9 + h), // x^2 = 5 +- sqrt(9 + h)
  barY: 798,
};
const P_VAR: Plot = {
  f: (x) => (x * x - 6) * (x * x - 34),
  px: (x) => 442.5 + (665 / 14) * x,
  py: (y) => 190 + ((240 - y) * 620) / 460,
  x0: -7,
  x1: 7,
  xs: (h) => roots(20, 196 + h),
  barY: 798,
};
const curvePath = (P: Plot) =>
  range(401).map((i) => { const x = P.x0 + ((P.x1 - P.x0) * i) / 400; return `${i ? 'L' : 'M'}${P.px(x).toFixed(1)} ${P.py(P.f(x)).toFixed(1)}`; }).join(' ');
const PATHS = new Map<Plot, string>([[P_MAIN, curvePath(P_MAIN)], [P_VAR, curvePath(P_VAR)]]);

/** Piecewise h(f): keys are [frame, h], frames strictly increasing. */
const track = (f: number, keys: [number, number][]) => interpolate(f, keys.reduce<number[]>((r, k) => [...r, Math.max(k[0], (r[r.length - 1] ?? -1e9) + 1)], []), keys.map((k) => k[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });

type GProps = {
  P?: Plot; id: string; h: number; curve?: number; lw?: number; lineOp?: number; lineColor?: string; label?: string | null; dots?: number; dotColor?: string;
  bars?: number; midOnly?: boolean; marks?: string; eq?: boolean; drops?: number; ticks?: number[]; tickOp?: number; axes?: boolean; labelX?: number; // labelX: px right of the y-axis
};
/** The W graph (clipped to BOX), the line y = h, its crossing dots and the three gap bars. */
const GraphG: React.FC<GProps> = ({ P = P_MAIN, id, h, curve = 1, lw = 7, lineOp = 1, lineColor = C.red, label = 'y = c', dots = 0, dotColor = C.red, bars = 0, midOnly, marks, eq, drops = 0, ticks, tickOp = 0, axes = true, labelX = 0 }) => {
  const xs = P.xs(h);
  const ly = P.py(h);
  const four = xs.length === 4;
  const segs: [number, number, string][] = four ? [[xs[0], xs[1], GREEN], [xs[1], xs[2], PURPLE], [xs[2], xs[3], GREEN]] : [];
  const col = (c: string) => (eq ? C.green : c);
  const by = P.barY;
  return (
    <>
      <defs><clipPath id={`clip-${id}`}><rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} /></clipPath></defs>
      <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={18} fill="#fff" stroke={C.line} strokeWidth={3} />
      {axes && (
        <g stroke="#c8cddb" strokeWidth={3}>
          <line x1={BOX.x} x2={BOX.x + BOX.w} y1={P.py(0)} y2={P.py(0)} />
          <line x1={P.px(0)} x2={P.px(0)} y1={BOX.y} y2={BOX.y + BOX.h} />
        </g>
      )}
      <g clipPath={`url(#clip-${id})`}>
        <path d={PATHS.get(P)} fill="none" stroke={GREEN} strokeWidth={lw} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - curve} />
        {lineOp > 0 && <line x1={BOX.x} x2={BOX.x + BOX.w} y1={ly} y2={ly} stroke={lineColor} strokeWidth={lw} opacity={lineOp} />}
      </g>
      {lineOp > 0 && label && (
        <g opacity={lineOp}>
          <rect x={P.px(0) + labelX - 6 - 12 * label.length} y={ly - 66} width={12 + 24 * label.length} height={56} rx={12} fill="#fff" opacity={0.92} />
          <text x={P.px(0) + labelX} y={ly - 21} textAnchor="middle" fontSize={48} fontWeight={900} fill={lineColor} fontFamily={NUNITO}>{label}</text>
        </g>
      )}
      {drops > 0 && xs.map((x, i) => <line key={i} x1={P.px(x)} x2={P.px(x)} y1={ly} y2={by} stroke="#9aa1b3" strokeWidth={3} strokeDasharray="6 8" opacity={drops} />)}
      {bars > 0 && four && segs.map(([a, b, c], i) => {
        if (midOnly && i !== 1) return null;
        const x1 = P.px(a), x2 = P.px(b), mx = (x1 + x2) / 2;
        const colr = col(c);
        return (
          <g key={i} opacity={bars}>
            <line x1={x1 + 6} x2={x2 - 6} y1={by} y2={by} stroke={colr} strokeWidth={8} strokeLinecap="round" />
            <polygon points={`${x1},${by} ${x1 + 16},${by - 10} ${x1 + 16},${by + 10}`} fill={colr} />
            <polygon points={`${x2},${by} ${x2 - 16},${by - 10} ${x2 - 16},${by + 10}`} fill={colr} />
            {marks && (marks !== '≠' || i === 1) && (
              <>
                <circle cx={mx} cy={by} r={29} fill="#fff" stroke={marks === '≠' ? C.red : colr} strokeWidth={5} />
                <text x={mx} y={by + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={marks === '≠' ? C.red : colr} fontFamily={NUNITO}>{marks}</text>
              </>
            )}
          </g>
        );
      })}
      {ticks && tickOp > 0 && ticks.map((x) => (
        <text key={x} x={P.px(x)} y={P.py(0) + 50} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink} opacity={tickOp} fontFamily={NUNITO}
          stroke="#fff" strokeWidth={8} paintOrder="stroke">{x < 0 ? `−${-x}` : x}</text>
      ))}
      {dots > 0 && xs.map((x, i) => <circle key={i} cx={P.px(x)} cy={ly} r={14 * Math.max(0, Math.min(1.15, dots * 1.8 - i * 0.2))} fill={dotColor} stroke="#fff" strokeWidth={4} />)}
    </>
  );
};
const Graph: React.FC<GProps> = (p) => <Stage><GraphG {...p} /></Stage>;

// ------------------------------------------------------------------ small pieces
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};
const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};
/** White boxed name (p, q, −p, −q) under a crossing point of the y = 3 line. */
const PointName: React.FC<{ x: number; color: string; children: string }> = ({ x, color, children }) => (
  <>
    <rect x={P_MAIN.px(x) - 42} y={P_MAIN.py(3) + 20} width={84} height={60} rx={14} fill="#fff" stroke={color} strokeWidth={4} />
    <text x={P_MAIN.px(x)} y={P_MAIN.py(3) + 63} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>{children}</text>
  </>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <Stage>{children}</Stage>;
const tR = (s: string) => `{\\color{#ef4343}${s}}`;
const tP = (s: string) => `{\\color{#7b61ff}${s}}`;
const tG = (s: string) => `{\\color{#0cc281}${s}}`;
const cancel = (s: string) => `{\\color{#ef4343}\\cancel{${s}}}`;

/** Separate number line on the right panel (true equal spacing). */
const NumLine: React.FC<{ y: number; start: number; labels: string[]; gaps: string; color?: string; size?: number }> = ({ y, start, labels, gaps, color = PURPLE, size = 52 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  if (o <= 0) return null;
  const xs = [1010, 1270, 1530, 1790];
  return (
    <div style={{ opacity: o }}>
      <Svg>
        <line x1={900} x2={1860} y1={y} y2={y} stroke="#9aa1b3" strokeWidth={5} strokeLinecap="round" />
        {xs.map((x, i) => <circle key={i} cx={x} cy={y} r={14} fill={i === 1 || i === 2 ? PURPLE : GREEN} stroke="#fff" strokeWidth={4} />)}
        {[0, 1, 2].map((i) => {
          const a = xs[i], b = xs[i + 1], c = i === 1 ? PURPLE : GREEN;
          return (
            <g key={i}>
              <path d={`M${a + 6} ${y - 26} Q${(a + b) / 2} ${y - 70} ${b - 6} ${y - 26}`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />
              <rect x={(a + b) / 2 - 52} y={y - 112} width={104} height={62} rx={31} fill="#fff" stroke={c} strokeWidth={4} />
              <text x={(a + b) / 2} y={y - 64} textAnchor="middle" fontSize={48} fontWeight={900} fill={c} fontFamily={NUNITO}>{gaps}</text>
            </g>
          );
        })}
      </Svg>
      {xs.map((x, i) => <div key={i} style={{ position: 'absolute', left: x - 80, top: y + 24, width: 160, textAlign: 'center' }}><Tex tex={labels[i]} size={size} /></div>)}
    </div>
  );
};

// ================================================================== scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Graph id="in" h={0} label="y = c" dots={ease(f, L(scene, 1, 0.1), 14)} bars={ease(f, L(scene, 1, 0.45), 14)} marks="≠" drops={ease(f, L(scene, 1, 0.35), 14)} />
      <Chip x={1020} y={330} start={L(scene, 0, 0.05)} color={C.red} solid size={150}>c = 0?</Chip>
      <Badge x={1500} y={355} ok={false} start={L(scene, 0, 0.62)} size={110} />
      <Note x={900} y={560} start={L(scene, 1, 0.5)} color={C.red} size={52}>four points, but the gaps differ</Note>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = track(f, [[0, 3], [1, 3]]);
  const slide = ease(f, L(scene, 1, 0.1), 22);
  const hh = h + (1 - slide) * 12;
  return (
    <>
      <Graph id="q" h={hh} curve={ease(f, L(scene, 0, 0.2), 60)} lineOp={slide} dots={ease(f, L(scene, 1, 0.55), 14)} drops={ease(f, L(scene, 2, 0.15), 14)} bars={ease(f, L(scene, 2, 0.3), 14)} marks="?" />
      {[[193, 700, 0], [292, 640, 1], [372, 720, 2]].map(([y, w, i]) => <div key={i} style={{ position: 'absolute', left: 860, top: y, width: w, height: 84, borderRadius: 16, background: C.primarySoft, opacity: win(f, L(scene, i, 0.1), L(scene, i + 1)) }} />)}
      <TexRow x={880} y={190} tex="y=(x^2-2)(x^2-8)" size={62} start={0} />
      <Note x={880} y={300} start={0}>y = c meets it in 4 points</Note>
      <Note x={880} y={380} start={0}>x-coordinates <span style={{ color: PURPLE }}>equally spaced</span></Note>
      <TexRow x={880} y={470} tex="c=\;?" size={76} start={0} color={C.red} />
      <Choices x={870} y={650} start={(i) => (i < 3 ? L(scene, 3, 0.12 + i * 0.28) : L(scene, 4, 0.1 + (i - 3) * 0.4))} items={['−9', '0', '7', '9', '16'].map((s) => <Tex key={s} tex={s.replace('−', '-')} size={50} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1), b = a + 52, c = b + 80; // down + hold, up + hold (into line 2), back
  const h = track(f, [[a, 3], [a + 24, -6], [b, -6], [b + 26, 12], [c, 12], [c + 24, 3]]);
  return (
    <>
      <Graph id="as" h={h} labelX={interpolate(h, [3, 12], [0, 178], clamp)} dots={1} bars={1} marks="?" drops={1} />
      <Note x={880} y={200} start={L(scene, 0, 0.1)} size={52}>equally spaced =</Note>
      <Note x={880} y={280} start={L(scene, 0, 0.3)} color={PURPLE} size={52}>the 3 gaps match</Note>
      <Chip x={880} y={420} start={a + 12} end={b} color={C.red} size={48}>middle too wide</Chip>
      <Chip x={880} y={420} start={b + 22} end={c} color={C.red} size={48}>middle too narrow</Chip>
      <Chip x={880} y={560} start={L(scene, 2, 0.6)} color={PURPLE} solid size={56}>3 equal gaps → c = ?</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Graph id="t1" h={3} label="y = c" dots={1} />
    <TexRow x={880} y={300} tex="y=(x^2-2)(x^2-8)" size={48} start={0} />
    <Note x={880} y={385} start={0}>4 equally spaced points</Note>
    <Note x={880} y={460} start={0} color={C.red}>c = ?</Note>
    <Choices x={870} y={720} start={() => 0} items={['-9', '0', '7', '9', '16'].map((s) => <Tex key={s} tex={s} size={48} />)} />
    <Countdown scene={scene} seconds={5} x={1665} y={470} tick={TICK} />
  </>
);

const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, L(scene, 1, 0.1), 14);
  const flashR = win(f, L(scene, 1, 0.35), L(scene, 1, 0.55));
  const flashL = win(f, L(scene, 1, 0.6), L(scene, 1, 0.8));
  const xs = P_MAIN.xs(3);
  const lab = ['−q', '−p', 'p', 'q'];
  const lo = ease(f, L(scene, 2, 0.15), 14);
  return (
    <>
      <Graph id="m" h={3} labelX={197} dots={ease(f, 5, 14)} bars={ease(f, L(scene, 3, 0.1), 14)} midOnly marks="" />
      <Svg>
        <rect x={P_MAIN.px(0)} y={BOX.y} width={BOX.x + BOX.w - P_MAIN.px(0)} height={BOX.h} fill={GREEN} opacity={0.16 * flashR} />
        <rect x={BOX.x} y={BOX.y} width={P_MAIN.px(0) - BOX.x} height={BOX.h} fill={PURPLE} opacity={0.16 * flashL} />
        <line x1={P_MAIN.px(0)} x2={P_MAIN.px(0)} y1={BOX.y} y2={BOX.y + BOX.h} stroke={PURPLE} strokeWidth={6} strokeDasharray="14 12" opacity={m} />
        {lo > 0 && xs.map((x, i) => (
          <g key={i} opacity={lo}>
            <PointName x={x} color={i === 1 || i === 2 ? PURPLE : GREEN}>{lab[i]}</PointName>
          </g>
        ))}
      </Svg>
      <TexRow x={900} y={190} tex="(-x)^2=x^2" size={70} start={L(scene, 0, 0.5)} />
      <Note x={900} y={300} start={L(scene, 1, 0.1)} color={PURPLE}>mirror line: the y-axis</Note>
      <TexRow x={900} y={400} tex={`${tP('p-(-p)=2p')}`} size={62} start={L(scene, 3, 0.3)} />
      <TexRow x={900} y={490} tex={`q=p+2p=${tG('3p')}`} size={62} start={L(scene, 4, 0.5)} />
      <NumLine y={716} start={L(scene, 4, 0.15)} labels={['-3p', '-p', 'p', '3p']} gaps="2p" />
    </>
  );
};

const Heights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e5 = l(5, 0);
  const old = (s: number) => win(f, s, e5 - 2);
  const row = (y: number, tex: string, s: number, size = 48) => <TexRow x={880} y={y} tex={tex} size={size} start={s} end={e5 - 2} />;
  const xs = P_MAIN.xs(3);
  return (
    <>
      <Graph id="h" h={3} dots={1} />
      <Svg>
        <line x1={BOX.x} x2={BOX.x + BOX.w} y1={P_MAIN.py(3)} y2={P_MAIN.py(3)} stroke={C.amber} strokeWidth={14} opacity={0.35 * win(f, l(0, 0.1), l(2, 0))} />
        {[2, 3].map((k) => <circle key={k} cx={P_MAIN.px(xs[k])} cy={P_MAIN.py(3)} r={24} fill="none" stroke={C.amber} strokeWidth={6} opacity={win(f, l(0, 0.2))} />)}
        <g opacity={win(f, l(0, 0.2))}>
          <PointName x={xs[2]} color={PURPLE}>p</PointName>
          <PointName x={xs[3]} color={GREEN}>q</PointName>
        </g>
      </Svg>
      <Note x={880} y={190} start={l(0, 0.15)} end={e5 - 2} color={C.amber}>height at p = height at 3p</Note>
      {row(262, '(x^2-2)(x^2-8)=x^4-2x^2-8x^2+16', l(1, 0.35))}
      {row(334, '=x^4-10x^2+16', l(1, 0.65), 50)}
      {row(420, 'at\\ p:\\ \\ p^4-10p^2+16', l(2, 0.5), 50)}
      {row(500, '(3p)^2=9p^2,\\ \\ (3p)^4=81p^4', l(3, 0.4), 48)}
      {row(590, 'at\\ 3p:\\ \\ 81p^4-10\\cdot 9p^2+16', l(4, 0.3), 48)}
      {row(670, '=81p^4-90p^2+16', l(4, 0.65), 50)}
      <TexRow x={880} y={200} tex={`p^4-10p^2+${cancel('16')}=81p^4-90p^2+${cancel('16')}`} size={48} start={e5 + 4} />
      <TexRow x={880} y={310} tex="90p^2-10p^2=81p^4-p^4" size={48} start={l(6, 0.1)} />
      <TexRow x={880} y={400} tex="80p^2=80p^4" size={56} start={l(6, 0.55)} />
      <Chip x={880} y={500} start={l(7, 0.1)} color={C.red} size={48}>p ≠ 0</Chip>
      <TexRow x={1150} y={496} tex="\div\,80p^2\ \text{on both sides}" size={48} start={l(7, 0.5)} />
      <TexRow x={880} y={600} tex="1=p^2" size={62} start={l(8, 0.1)} />
      <TexRow x={880} y={700} tex={`p=1,\\ \\ q=${tG('3')}`} size={62} start={l(8, 0.5)} />
      <Chip x={1150} y={610} start={l(8, 0.5)} color={PURPLE} size={48}>p &gt; 0</Chip>
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.0);
  const h = track(f, [[a, 3], [a + 40, 7]]);
  const reach = ease(f, a + 40, 10);
  return (
    <>
      <Graph id="fi" h={h} dots={1} bars={1} marks={f > a + 44 ? '=' : '?'} eq={f > a + 44} drops={1} label={f > L(scene, 2, 0.78) ? 'c = 7' : 'c'} ticks={[-3, -1, 1, 3]} tickOp={ease(f, L(scene, 0, 0.55), 12) * reach} />
      <Note x={900} y={190} start={L(scene, 0, 0.6)} color={C.green} size={50}>every gap is 2</Note>
      <TexRow x={900} y={290} tex="x=1:\ (1-2)(1-8)" size={54} start={L(scene, 1, 0.25)} />
      <TexRow x={900} y={380} tex="=(-1)(-7)" size={58} start={L(scene, 1, 0.65)} />
      <TexRow x={1330} y={380} tex={`=${tG('7')}`} size={62} start={L(scene, 2, 0.78)} />
      <TexRow x={900} y={490} tex="x=3:\ (9-2)(9-8)=7\cdot 1=7" size={50} start={L(scene, 3, 0.45)} />
      <Check x={900} y={580} start={L(scene, 3, 0.85)}>{''}</Check>
      <Answer x={1600} y={760} value="C" start={L(scene, 4, 1)} chime={CHIME} />
      <Note x={1100} y={730} start={L(scene, 4, 0.8)} color={C.green} size={72}>c = 7</Note>
    </>
  );
};

// ---- sol2: parabola in u = x^2
const UX = (u: number) => 110 + 60 * u;
const UY = (y: number) => 590 - 20 * y;
const PARAB = range(211).map((i) => { const u = i / 20; return `${i ? 'L' : 'M'}${UX(u).toFixed(1)} ${UY((u - 2) * (u - 8)).toFixed(1)}`; }).join(' ');
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const mv = l(5, 0.45);
  const h = track(f, [[l(3, 0.1), 3], [mv, 3], [mv + 36, 7]]);
  const us = [5 - Math.sqrt(9 + h), 5 + Math.sqrt(9 + h)];
  const lineOp = ease(f, l(3, 0.1), 12);
  const out = (s: number) => win(f, s, l(6, 0));
  const fin = f >= mv + 40;
  return (
    <>
      <Svg>
        <defs><clipPath id="cl-u"><rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} /></clipPath></defs>
        <rect x={BOX.x} y={BOX.y} width={630} height={BOX.h} rx={18} fill="#fff" stroke={C.line} strokeWidth={3} />
        <g stroke="#c8cddb" strokeWidth={3}><line x1={BOX.x} x2={BOX.x + 630} y1={UY(0)} y2={UY(0)} /><line x1={UX(0)} x2={UX(0)} y1={BOX.y} y2={BOX.y + BOX.h} /></g>
        <text x={BOX.x + 600} y={UY(0) - 12} textAnchor="end" fontSize={48} fontWeight={900} fill={C.muted} fontFamily={NUNITO}>u</text>
        <g clipPath="url(#cl-u)">
          <path d={PARAB} fill="none" stroke={GREEN} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, l(1, 0.35), 50)} />
          {lineOp > 0 && <line x1={BOX.x} x2={BOX.x + 630} y1={UY(h)} y2={UY(h)} stroke={C.red} strokeWidth={7} opacity={lineOp} />}
        </g>
        {lineOp > 0 && <g opacity={lineOp}><rect x={UX(5) + 19} y={UY(h) - 66} width={132} height={56} rx={12} fill="#fff" opacity={0.92} /><text x={UX(5) + 85} y={UY(h) - 21} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.red} fontFamily={NUNITO}>y = c</text></g>}
        {[2, 8].map((u) => <circle key={u} cx={UX(u)} cy={UY(0)} r={13} fill={PURPLE} stroke="#fff" strokeWidth={4} opacity={ease(f, l(2, 0.15), 10)} />)}
        {[2, 8].map((u) => <text key={u} x={UX(u)} y={UY(0) + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink} fontFamily={NUNITO} opacity={ease(f, l(2, 0.15), 10)} stroke="#fff" strokeWidth={8} paintOrder="stroke">{u}</text>)}
        <line x1={UX(5)} x2={UX(5)} y1={BOX.y} y2={BOX.y + BOX.h} stroke={PURPLE} strokeWidth={5} strokeDasharray="14 12" opacity={ease(f, l(2, 0.5), 14)} />
        <text x={UX(5)} y={UY(0) + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={PURPLE} fontFamily={NUNITO} opacity={ease(f, l(2, 0.6), 10)} stroke="#fff" strokeWidth={8} paintOrder="stroke">5</text>
        {lineOp > 0 && (
          <g opacity={ease(f, l(3, 0.3), 12) * (1 - ease(f, mv, 10))}>
            <line x1={UX(5) + 4} x2={UX(us[1]) - 8} y1={UY(h) + 36} y2={UY(h) + 36} stroke={PURPLE} strokeWidth={6} />
            <line x1={UX(5) - 4} x2={UX(us[0]) + 8} y1={UY(h) + 36} y2={UY(h) + 36} stroke={PURPLE} strokeWidth={6} />
            <text x={(UX(5) + UX(us[1])) / 2} y={UY(h) + 88} textAnchor="middle" fontSize={48} fontWeight={900} fill={PURPLE} fontFamily={NUNITO} stroke="#fff" strokeWidth={8} paintOrder="stroke">d</text>
            <text x={(UX(5) + UX(us[0])) / 2} y={UY(h) + 88} textAnchor="middle" fontSize={48} fontWeight={900} fill={PURPLE} fontFamily={NUNITO} stroke="#fff" strokeWidth={8} paintOrder="stroke">d</text>
          </g>
        )}
        {lineOp > 0 && us.map((u, i) => <circle key={i} cx={UX(u)} cy={UY(h)} r={14 * Math.min(1, ease(f, l(3, 0.15), 10) * 1.2)} fill={C.red} stroke="#fff" strokeWidth={4} />)}
        {fin && [1, 9].map((u) => <text key={u} x={UX(u)} y={UY(0) + 52} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.red} fontFamily={NUNITO} opacity={ease(f, mv + 40, 8)} stroke="#fff" strokeWidth={8} paintOrder="stroke">{u}</text>)}
      </Svg>
      <TexRow x={880} y={190} tex={`${tP('u')}=x^2`} size={66} start={l(0, 0.4)} end={l(6, 0)} />
      <TexRow x={880} y={270} tex="y=(u-2)(u-8)" size={56} start={l(1, 0.15)} end={l(6, 0)} />
      <TexRow x={880} y={350} tex="(2+8)\div 2=5" size={54} start={l(2, 0.6)} end={l(6, 0)} />
      <TexRow x={880} y={430} tex="(5-d)+(5+d)=10" size={54} start={l(3, 0.55)} end={l(6, 0)} />
      <TexRow x={880} y={510} tex="q=3p\ \Rightarrow\ q^2=9p^2" size={52} start={l(4, 0.35)} end={l(6, 0)} />
      <Note x={880} y={585} start={l(4, 0.7)} end={l(6, 0)} color={PURPLE}>big u = 9 × small u</Note>
      {/* 1 + 9 parts bar */}
      <Svg>
        <g opacity={win(f, l(5, 0.08), l(6, 0))}>
          {range(10).map((i) => <rect key={i} x={900 + i * 94} y={700} width={90} height={56} rx={10} fill={i === 0 ? GREEN : PURPLE} opacity={ease(f, l(5, 0.1 + i * 0.03), 8) * (i === 0 ? 1 : 0.85)} />)}
        </g>
      </Svg>
      <Note x={900} y={764} start={l(5, 0.35)} end={l(6, 0)} color={GREEN}>small = 1</Note>
      <Note x={1230} y={764} start={l(5, 0.35)} end={l(6, 0)} color={PURPLE}>big = 9</Note>
      <Note x={1500} y={632} start={l(5, 0.2)} end={l(6, 0)}>total 10</Note>
      <TexRow x={880} y={260} tex="(1-2)(1-8)=(-1)(-7)=7" size={58} start={l(6, 0.45)} />
      <Check x={880} y={350} start={l(6, 0.85)}>{''}</Check>
      <Chip x={880} y={470} start={l(7, 0.3)} color={PURPLE} solid size={48}>only x² and x⁴? → let u = x²</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const A = l(2, 0), D = l(4, 0), E = l(6, 0);
  const h = track(f, [[0, 0], [A - 10, 0], [A + 20, -9], [D - 10, -9], [D + 20, 7], [E - 10, 7], [E + 22, 16]]);
  const xs = P_MAIN.xs(h);
  const y0 = P_MAIN.py(0);
  const card = (s: number, e: number | undefined, title: string, color = C.red) => <Chip x={880} y={190} start={s} end={e} color={color} solid size={48}>{title}</Chip>;
  return (
    <>
      <Graph id="tr" h={h} dots={1} bars={win(f, 0, A - 12)} marks={f < l(1, 0) ? '' : '≠'} drops={win(f, 0, A - 12)} label={null} lineColor={C.red} />
      {card(l(0, 0.05), A - 4, 'B: c = 0')}
      <TexRow x={880} y={290} tex="x^2=2\ \text{or}\ 8" size={54} start={l(0, 0.45)} end={A - 4} />
      <TexRow x={880} y={380} tex="x=\pm\sqrt2,\ \pm2\sqrt2" size={54} start={l(0, 0.8)} end={A - 4} />
      <TexRow x={880} y={500} tex={`\\text{middle: }${tP('2\\sqrt2')}`} size={54} start={l(1, 0.15)} end={A - 4} />
      <TexRow x={880} y={590} tex={`\\text{outer: }2\\sqrt2-\\sqrt2=${tG('\\sqrt2')}`} size={54} start={l(1, 0.4)} end={A - 4} />
      <Chip x={880} y={690} start={l(1, 0.7)} end={A - 4} color={C.red} size={52}>2√2 ≠ √2</Chip>

      {card(l(2, 0.05), D - 4, 'A: c = −9')}
      <TexRow x={880} y={290} tex="x^2=5" size={60} start={l(2, 0.5)} end={D - 4} />
      <TexRow x={880} y={390} tex="(5-2)(5-8)=3\times(-3)=-9" size={52} start={l(2, 0.75)} end={D - 4} />
      <Chip x={880} y={510} start={l(3, 0.35)} end={D - 4} color={C.red} size={52}>2 points, need 4</Chip>
      <Svg>
        <g opacity={win(f, l(2, 0.5), D - 4)}>{xs.map((x, i) => <circle key={i} cx={P_MAIN.px(x)} cy={P_MAIN.py(h)} r={26} fill="none" stroke={C.amber} strokeWidth={5} />)}</g>
      </Svg>

      {card(l(4, 0.05), E - 4, 'D: x² = 9')}
      <Svg>
        <g opacity={win(f, l(4, 0.45), E - 4)}>
          <line x1={P_MAIN.px(0)} x2={P_MAIN.px(3)} y1={y0 + 34} y2={y0 + 34} stroke={PURPLE} strokeWidth={8} strokeLinecap="round" />
          <polygon points={`${P_MAIN.px(3) + 12},${y0 + 34} ${P_MAIN.px(3) - 8},${y0 + 22} ${P_MAIN.px(3) - 8},${y0 + 46}`} fill={PURPLE} />
        </g>
        <g opacity={win(f, l(5, 0.2), E - 4)}>
          <line x1={P_MAIN.px(0) - 34} x2={P_MAIN.px(0) - 34} y1={y0} y2={P_MAIN.py(7) + 8} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
          <polygon points={`${P_MAIN.px(0) - 34},${P_MAIN.py(7) - 6} ${P_MAIN.px(0) - 46},${P_MAIN.py(7) + 14} ${P_MAIN.px(0) - 22},${P_MAIN.py(7) + 14}`} fill={C.red} />
        </g>
      </Svg>
      <TexRow x={880} y={290} tex={`x=3:\\ ${tP('\\text{a position on the x-axis}')}`} size={48} start={l(4, 0.5)} end={E - 4} />
      <TexRow x={880} y={390} tex={`c=7:\\ ${tR('\\text{a height on the y-axis}')}`} size={48} start={l(5, 0.3)} end={E - 4} />
      <Chip x={880} y={510} start={l(5, 0.55)} end={E - 4} color={C.red} size={50}>9 is not the height</Chip>

      {card(E + 4, undefined, 'E: c = 16')}
      <TexRow x={880} y={290} tex="(0-2)(0-8)=16" size={56} start={E + 40} />
      <Chip x={880} y={410} start={E + 80} color={C.red} size={52}>3 points, need 4</Chip>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Graph P={P_VAR} id="v" h={-60} label="y = c" dots={ease(f, L(scene, 1, 0.3), 14)} axes />
      <TexRow x={880} y={200} tex="y=(x^2-6)(x^2-34)" size={62} start={L(scene, 0, 0.4)} />
      <Note x={880} y={320} start={L(scene, 1, 0.1)} size={48}>y = c, 4 equally spaced points</Note>
      <TexRow x={880} y={420} tex="c=\;?" size={80} start={L(scene, 1, 0.6)} color={C.red} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Graph P={P_VAR} id="t2" h={-60} label="y = c" dots={1} />
    <TexRow x={880} y={300} tex="y=(x^2-6)(x^2-34)" size={48} start={0} />
    <Note x={880} y={385} start={0}>4 equally spaced points</Note>
    <Note x={880} y={460} start={0} color={C.red}>c = ?</Note>
    <Chip x={880} y={560} start={L(scene, 0, 0.6)} color={PURPLE} size={48}>hint: u = x²</Chip>
    <Countdown scene={scene} seconds={5} x={1665} y={470} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const mv = l(3, 0.0);
  const h = track(f, [[mv, -60], [mv + 40, 60]]);
  const end1 = l(2, 0);
  return (
    <>
      <Graph P={P_VAR} id="vs" h={h} dots={1} labelX={190} label={f > l(3, 0.55) ? 'c = 60' : 'c'} bars={win(f, mv + 44)} marks="=" eq drops={win(f, mv + 44)} />
      <TexRow x={880} y={190} tex="(6+34)\div 2=20" size={54} start={l(0, 0.1)} end={end1} />
      <TexRow x={880} y={268} tex="\text{small }u+\text{big }u=2\times 20=40" size={56} start={l(0, 0.55)} end={end1} />
      <Svg>
        <g opacity={win(f, l(1, 0.05), end1)}>
          {range(10).map((i) => <rect key={i} x={900 + i * 94} y={420} width={90} height={56} rx={10} fill={i === 0 ? GREEN : PURPLE} opacity={(i === 0 ? 1 : 0.85) * ease(f, l(1, 0.05 + i * 0.03), 8)} />)}
        </g>
      </Svg>
      <Note x={900} y={486} start={l(1, 0.25)} end={end1} color={GREEN}>1 part</Note>
      <Note x={1230} y={486} start={l(1, 0.25)} end={end1} color={PURPLE}>9 parts</Note>
      <Note x={1560} y={352} start={l(1, 0.2)} end={end1}>total 40</Note>
      <Note x={900} y={560} start={l(1, 0.35)} end={end1} color={GREEN}>one part = 4</Note>
      <TexRow x={900} y={650} tex={`u=${tG('4')}\\ \\text{or}\\ ${tP('36')}`} size={60} start={l(1, 0.65)} end={end1} />
      <TexRow x={880} y={210} tex="4-6=-2" size={58} start={l(2, 0.2)} />
      <TexRow x={880} y={300} tex="4-34=-30" size={58} start={l(2, 0.6)} />
      <TexRow x={880} y={410} tex={`c=(-2)(-30)=${tG('60')}`} size={66} start={l(3, 0.52)} />
      <Answer x={1740} y={330} value="60" start={l(3, 1)} chime={CHIME} />
      <NumLine y={720} start={l(4, 0.25)} labels={['-6', '-2', '2', '6']} gaps="4" />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = P_MAIN.xs(7);
  const y7 = P_MAIN.py(7);
  const arcs = [[xs[1], xs[2], PURPLE, 70], [xs[0], xs[3], GREEN, 170]] as const;
  return (
    <>
      <Graph id="rc" h={7} label={null} dots={ease(f, L(scene, 0, 0.1), 14)} bars={ease(f, L(scene, 0, 0.5), 14)} marks="=" eq />
      <Svg>
        {arcs.map(([a, b, c, up], i) => (
          <g key={i} opacity={ease(f, L(scene, 0, 0.3 + i * 0.25), 14)}>
            <path d={`M${P_MAIN.px(a)} ${y7 - 16} Q${P_MAIN.px(0)} ${y7 - up * 1.9} ${P_MAIN.px(b)} ${y7 - 16}`} fill="none" stroke={c} strokeWidth={6} strokeDasharray="12 10" />
          </g>
        ))}
      </Svg>
      <Note x={900} y={200} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} color={PURPLE} size={52}>inner pair: −p and p</Note>
      <Note x={900} y={290} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} color={GREEN} size={52}>outer pair: −q and q</Note>
      <TexRow x={900} y={330} tex="q=3p\ \Rightarrow\ q^2=9p^2" size={60} start={L(scene, 1, 0.4)} />
      <NumLine y={620} start={L(scene, 1, 0.1)} labels={['-3p', '-p', 'p', '3p']} gaps="2p" />
      <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-mirror': Mirror,
  'sol1-heights': Heights,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: big green W, red line on y = 0 with its four dots, three gap bars (middle clearly longer). No answer. */
export const Thumb: React.FC = () => {
  const P = P_MAIN;
  const xs = P.xs(0);
  const y0 = P.py(0);
  const segs: [number, number, string][] = [[xs[0], xs[1], GREEN], [xs[1], xs[2], PURPLE], [xs[2], xs[3], GREEN]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Think</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>It's <span style={{ color: C.red }}>0</span>?</span>]}>
      <svg viewBox={`${BOX.x - 20} ${BOX.y - 10} ${BOX.w + 40} ${BOX.h + 20}`} width={640} height={640}>
        <defs><clipPath id="tc"><rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} /></clipPath></defs>
        <g clipPath="url(#tc)">
          <path d={PATHS.get(P)} fill="none" stroke={GREEN} strokeWidth={20} strokeLinejoin="round" />
          <line x1={BOX.x} x2={BOX.x + BOX.w} y1={y0} y2={y0} stroke={C.red} strokeWidth={14} />
        </g>
        {xs.map((x, i) => <circle key={i} cx={P.px(x)} cy={y0} r={26} fill={C.red} stroke="#fff" strokeWidth={7} />)}
        {segs.map(([a, b, c], i) => (
          <g key={i}>
            <line x1={P.px(a) + 8} x2={P.px(b) - 8} y1={P.barY} y2={P.barY} stroke={c} strokeWidth={18} strokeLinecap="round" />
            <polygon points={`${P.px(a)},${P.barY} ${P.px(a) + 28},${P.barY - 20} ${P.px(a) + 28},${P.barY + 20}`} fill={c} />
            <polygon points={`${P.px(b)},${P.barY} ${P.px(b) - 28},${P.barY - 20} ${P.px(b) - 28},${P.barY + 20}`} fill={c} />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
