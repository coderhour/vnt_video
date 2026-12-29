import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Eq, RED, BLU, GRE, Say, Tag } from './parts';

const TAN = '#c9a26b';

export const Marble: React.FC<{ x: number; y: number; r: number; c: string; o?: number }> = ({ x, y, r, c, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={r} fill={c} stroke="#fff" strokeWidth={r * 0.12} />
    <circle cx={-r * 0.32} cy={-r * 0.34} r={r * 0.22} fill="#fff" opacity={0.7} />
  </g>
);

// The marbles peeking out of the bag, back to front: [x, y, colour, leaves?]. The rest are hidden, so nothing can be counted.
const PEEK: [number, number, string, boolean][] = [
  [-16, -246, BLU, true], [16, -246, RED, false],
  [-62, -217, BLU, true], [-31, -217, RED, false], [0, -217, BLU, false], [31, -217, GRE, false], [62, -217, BLU, true],
  [-78, -186, RED, false], [-47, -186, GRE, false], [-16, -186, BLU, false], [16, -186, RED, false], [47, -186, BLU, false], [78, -186, GRE, false],
];
/** An open cloth bag standing on (cx, base), about 280 × 275 at s = 1. `gone` 0→1: some blue marbles fly out to the right. */
export const Bag: React.FC<{ cx: number; base: number; s?: number; o?: number; gone?: number }> = ({ cx, base, s = 1, o = 1, gone = 0 }) => (
  <g transform={`translate(${cx} ${base}) scale(${s})`} opacity={o}>
    <ellipse cy={-172} rx={104} ry={20} fill="#a9844f" />
    {PEEK.map(([x, y, c, leaves], i) => {
      const g = leaves ? gone : 0;
      return <Marble key={i} x={x + g * (240 - i * 12)} y={y - Math.sin(g * Math.PI * 0.8) * (36 + i * 6)} r={25} c={c} o={1 - ease(g, 0.7, 0.3)} />;
    })}
    <path d="M -106 -172 Q 0 -138 106 -172 Q 150 -92 138 -36 Q 130 0 84 0 H -84 Q -130 0 -138 -36 Q -150 -92 -106 -172 Z" fill="#fbf3e4" stroke={TAN} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -121 -132 Q 0 -98 121 -132" fill="none" stroke="#7b61ff" strokeWidth={9} strokeLinecap="round" />
  </g>
);

export type BarTimes = {
  f1?: number; f1b?: number; f2?: number; bar1?: number; red1?: number; bar2?: number; red2?: number;
  join?: number; same?: [number, number?]; lift?: number; liftNum?: number; each?: number; redSum?: number; hot?: number; restSum?: number; cut?: number; ask?: number; half?: number;
};
const X0 = 640;
const Y1 = 225;
const Y2 = 570;
const H = 130;
/** Before bar (n parts) over after bar (n − 1 parts), both starting with 2 red parts of the same width. Every number has its own cue. */
export const Bars: React.FC<{ n: number; fr: [string, string, string]; part: number; t: BarTimes }> = ({ n, fr, part, t }) => {
  const f = useCurrentFrame();
  const p = (a?: number, d = 12) => (a === undefined ? 0 : ease(f, a, d));
  const w = 1200 / n;
  const lift = p(t.lift, 24);
  const cut = p(t.cut, 16);
  const X2 = X0 + 2 * w;
  const rest = (n - 3) * w; // blue + green after
  const mid = X2 + rest / 2;
  const block = (i: number, y: number, a: number | undefined, red: number | undefined, o = 1) => {
    const isRed = i < 2;
    return (
      <g key={`${y}${i}`} opacity={p(a === undefined ? undefined : a + i * 2, 8) * o}>
        <rect x={X0 + i * w} y={y} width={w} height={H} fill="#eef0f6" stroke="#fff" strokeWidth={6} />
        <rect x={X0 + i * w} y={y} width={w} height={H} fill={isRed ? RED : 'url(#bg)'} stroke="#fff" strokeWidth={6} opacity={p(red)} />
        <text x={X0 + (i + 0.5) * w} y={y + H / 2 + 21} textAnchor="middle" fontSize={60} fontWeight={900} fill={isRed ? '#fff' : C.ink} opacity={p(t.each)}>{part}</text>
      </g>
    );
  };
  const lab = (x: number, y: number, c: string, o: number, text: React.ReactNode) => <text x={x} y={y} textAnchor="middle" fontSize={50} fontWeight={900} fill={c} opacity={o}>{text}</text>;
  const redLab = <>red<tspan opacity={p(t.redSum)}>: {2 * part}</tspan></>;
  return (
    <>
      <Say x={90} y={140} start={t.f1 ?? 0} size={52}>Before</Say>
      <Eq x={90} y={220} start={t.f1 ?? 0} tex={fr[0]} size={64} color={RED} />
      {t.f1b !== undefined && <Eq x={170} y={220} start={t.f1b} tex={`=\\,${fr[1]}`} size={64} color={RED} />}
      <Say x={90} y={485} start={t.f2 ?? 0} size={52}>After</Say>
      <Eq x={90} y={565} start={t.f2 ?? 0} tex={fr[2]} size={64} color={RED} />
      <Stage>
        <defs>
          <pattern id="bg" width={44} height={44} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={44} height={44} fill="#cfe0fd" />
            <rect width={22} height={44} fill="#c9f1d8" />
          </pattern>
        </defs>
        {range(n - 1).map((i) => block(i, Y1, t.bar1, t.red1))}
        {block(n - 1, Y1, t.bar1, t.red1, 1 - p(t.lift, 6))}
        {t.lift !== undefined && <rect x={X0 + (n - 1) * w + 4} y={Y1 + 4} width={w - 8} height={H - 8} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={lift} />}
        {range(n - 1).map((i) => block(i, Y2, t.bar2, t.red2, i < 2 ? 1 : 1 - cut))}
        {/* the red parts line up */}
        {[0, 1, 2].map((k) => <line key={k} x1={X0 + k * w} x2={X0 + k * w} y1={Y1 + H + 6} y2={Y1 + H + 6 + (Y2 - Y1 - H - 12) * p(t.join, 20)} stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={p(t.join, 3)} />)}
        {/* the three (or five) other parts after */}
        <rect x={X2} y={Y2 - 4} width={rest} height={H + 8} rx={8} fill="none" stroke={C.amber} strokeWidth={9} opacity={p(t.hot) * (1 - cut)} />
        {/* cut in half: blue | green */}
        {([[BLU, X2 - 6 * cut], [GRE, mid + 6 * cut]] as const).map(([c, x], k) => (
          <g key={c} opacity={cut}>
            <rect x={x} y={Y2} width={rest / 2} height={H} fill={c} stroke="#fff" strokeWidth={6} />
            {k === 1 && <text x={x + rest / 4} y={Y2 + 89} textAnchor="middle" fontSize={72} fontWeight={900} fill="#fff" opacity={p(t.ask) * (1 - p(t.half, 4))}>?</text>}
            <text x={x + rest / 4} y={Y2 + 89} textAnchor="middle" fontSize={72} fontWeight={900} fill="#fff" opacity={p(t.half, 6)}>{((n - 3) * part) / 2}</text>
          </g>
        ))}
        {/* the part that left */}
        {t.lift !== undefined && f >= t.lift && (
          <g transform={`translate(${X0 + (n - 1) * w} ${Y1 + 172 * lift})`}>
            <rect width={w} height={H} fill="url(#bg)" stroke="#fff" strokeWidth={6} />
            <rect width={w} height={H} fill={BLU} stroke="#fff" strokeWidth={6} opacity={p(t.liftNum)} />
            <text x={w / 2} y={60} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff" opacity={p(t.liftNum)}>{part}</text>
            <text x={w / 2} y={110} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff" opacity={p(t.liftNum)}>blue</text>
          </g>
        )}
        {lab(X0 + w, Y1 - 22, RED, p(t.red1), redLab)}
        {lab(X2 + ((n - 2 - lift) * w) / 2, Y1 - 22, C.ink, p(t.red1), 'blue + green')}
        {lab(X0 + w, Y2 + H + 58, RED, p(t.red2), redLab)}
        {lab(mid, Y2 + H + 58, C.ink, p(t.red2) * (1 - cut), <>blue + green<tspan opacity={p(t.restSum)}>: {(n - 3) * part}</tspan></>)}
        {lab(X2 + rest / 4, Y2 + H + 58, BLU, cut, 'blue')}
        {lab(X2 + (rest * 3) / 4, Y2 + H + 58, GRE, cut, 'green')}
        {/* halo in the page colour, so the middle dashed line stops at the words */}
        <text x={X0 + w} y={480} textAnchor="middle" fontSize={50} fontWeight={900} fill={RED} stroke={C.bg} strokeWidth={22} strokeLinejoin="round" paintOrder="stroke" opacity={p(t.join)}>same red</text>
      </Stage>
      {t.same && <Tag x={1290} y={424} start={t.same[0]} end={t.same[1]} center size={50}>same size parts</Tag>}
    </>
  );
};

type Row4 = [number, number, number, number];
export type Cell = 'red' | 'blue0' | 'blue' | 'green' | 'out' | 'rest';
const COLX = [560, 850, 1140, 1450];
/** Before / after table: red, blue, green, total. `t1`/`t2` = when each number of a row appears. `gap` leaves room for "−10" in the blue column. */
export const Table: React.FC<{ y: number; pitch: number; t1?: Row4; t2?: Row4; t2lab?: number; out?: boolean; ring?: [Cell, number, number?][] }> = ({ y, pitch, t1 = [-20, -20, -20, -20], t2 = [-20, -20, -20, -20], t2lab = -20, out, ring = [] }) => {
  const f = useCurrentFrame();
  const Y = [y + 80, y + 80 + pitch];
  const nums = [[20, 25, 15, 60], [20, 15, 15, 50]];
  const cols = [RED, BLU, GRE, C.ink];
  const box: Record<Cell, [number, number, number, number]> = {
    red: [COLX[0], Y[1], 190, 124], blue0: [COLX[1], Y[0], 190, 124], blue: [COLX[1], Y[1], 190, 124], green: [COLX[2], Y[1], 190, 124],
    out: [COLX[1], (Y[0] + Y[1]) / 2, 220, 90], rest: [(COLX[1] + COLX[2]) / 2, Y[1], 500, 124],
  };
  return (
    <Stage>
      {Y.map((yy, r) => (
        <g key={r}>
          <g opacity={r ? ease(f, t2lab, 10) : 1}>
            <rect x={110} y={yy} width={1470} height={124} rx={26} fill={C.card} stroke={C.line} strokeWidth={3} />
            <text x={150} y={yy + 80} fontSize={56} fontWeight={900} fill={C.ink}>{r ? 'After' : 'Before'}</text>
          </g>
          {nums[r].map((v, k) => <text key={k} x={COLX[k]} y={yy + 87} textAnchor="middle" fontSize={72} fontWeight={900} fill={cols[k]} opacity={ease(f, (r ? t2 : t1)[k], 8)}>{v}</text>)}
        </g>
      ))}
      {['red', 'blue', 'green', 'total'].map((h, k) => <text key={h} x={COLX[k]} y={y + 54} textAnchor="middle" fontSize={54} fontWeight={900} fill={cols[k]}>{h}</text>)}
      {out && <text x={COLX[1]} y={(Y[0] + Y[1] + 124) / 2 + 20} textAnchor="middle" fontSize={56} fontWeight={900} fill={BLU}>− 10</text>}
      {ring.map(([c, a, b], i) => {
        const [x, yy, w, h] = box[c];
        const o = ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
        const top = c === 'out' ? yy + 62 - h / 2 : yy;
        return <rect key={i} x={x - w / 2} y={top} width={w} height={h} rx={26} fill="none" stroke={c === 'green' ? C.green : C.red} strokeWidth={9} opacity={o} />;
      })}
    </Stage>
  );
};
