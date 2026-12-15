import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-12-15-slide-line-w-hits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- colours ----------
const WCOL = '#0cc281';
const LCOL = '#7b61ff';
const HIT = '#f5a524';
const TRAP = C.red;
const OK = C.green;
const PIECE = ['#3c83f6', '#0cc281', '#f97316', '#d946ef']; // left arm, rising, falling, right arm
const PNAME = ['left arm', 'rising piece', 'falling piece', 'right arm'];

// ---------- the plane (shared by every scene): x -6..16, y -4..10.5, 46 px per unit ----------
const X = (x: number) => 70 + (x + 6) * 46;
const Y = (y: number) => 80 + (10.5 - y) * 46;
type Pt = [number, number];
const P = (x: number, y: number): Pt => [X(x), Y(y)];
const PL = { x0: 70, y0: 80, x1: 1082, y1: 747 };
const PX = 1140; // right panel

// ---------- maths (same piecewise formulas as verify.py) ----------
type Hit = { x: number; y: number; piece: number };
/** Exact meeting points of W = ||x - c| - r| with the line y = (x + k)/2, ascending in x. */
const hitsOf = (k: number, c = 2, r = 3, skipLeft = false): Hit[] => {
  const E = 1e-9;
  const a = c - r;
  const b = c + r;
  const cand: [number, boolean, number][] = [
    [(2 * a - k) / 3, (2 * a - k) / 3 <= a + E, 0],
    [2 * a + k, 2 * a + k >= a - E && 2 * a + k <= c + E, 1],
    [(2 * b - k) / 3, (2 * b - k) / 3 >= c - E && (2 * b - k) / 3 <= b + E, 2],
    [2 * b + k, 2 * b + k >= b - E, 3],
  ];
  const out: Hit[] = [];
  for (const [x, ok, piece] of cand.sort((p, q) => p[0] - q[0])) {
    if (!ok || (skipLeft && piece === 0)) continue;
    const y = (x + k) / 2;
    if (x < -6 || x > 16 || y > 10.5 || y < -4) continue;
    if (out.length && Math.abs(x - out[out.length - 1].x) < 0.03) continue;
    out.push({ x, y, piece });
  }
  return out;
};
const CORNERS: Pt[] = [[-1, 0], [2, 3], [5, 0]];

/** Interpolate k over keyframes [frame, k]; frames are forced strictly increasing. */
const kf = (f: number, keys: [number, number][]) => {
  const xs: number[] = [];
  const ys: number[] = [];
  let last = -1e9;
  for (const [a, b] of keys) {
    const x = Math.max(a, last + 1);
    xs.push(x);
    ys.push(b);
    last = x;
  }
  return interpolate(f, xs, ys, { ...clamp, easing: Easing.inOut(Easing.cubic) });
};

// ---------- plot plumbing ----------
const PlaneBase: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => {
  const vs = [];
  for (let x = -6; x <= 16; x++) vs.push(x);
  const hs = [];
  for (let y = -4; y <= 10; y++) hs.push(y);
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id="pl">
          <rect x={PL.x0} y={PL.y0} width={PL.x1 - PL.x0} height={PL.y1 - PL.y0} rx={22} />
        </clipPath>
      </defs>
      <rect x={PL.x0} y={PL.y0} width={PL.x1 - PL.x0} height={PL.y1 - PL.y0} rx={22} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g clipPath="url(#pl)">
        {vs.map((x) => <line key={`v${x}`} x1={X(x)} y1={PL.y0} x2={X(x)} y2={PL.y1} stroke="#eef0f5" strokeWidth={2} />)}
        {hs.map((y) => <line key={`h${y}`} x1={PL.x0} y1={Y(y)} x2={PL.x1} y2={Y(y)} stroke="#eef0f5" strokeWidth={2} />)}
        <line x1={PL.x0} y1={Y(0)} x2={PL.x1} y2={Y(0)} stroke="#aab1c3" strokeWidth={3.5} />
        <line x1={X(0)} y1={PL.y0} x2={X(0)} y2={PL.y1} stroke="#aab1c3" strokeWidth={3.5} />
      </g>
    </g>
  );
};
const Clip: React.FC<{ children: React.ReactNode }> = ({ children }) => <g clipPath="url(#pl)">{children}</g>;

const ptsPath = (pts: Pt[]) => 'M ' + pts.map((p) => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' L ');

/** Polyline in maths coordinates, optionally self-drawing or dashed. */
const Poly: React.FC<{ pts: Pt[]; color: string; width?: number; progress?: number; opacity?: number; dashed?: boolean }> = ({ pts, color, width = 8, progress = 1, opacity = 1, dashed }) => {
  if (progress <= 0 || opacity <= 0) return null;
  const d = ptsPath(pts);
  return dashed ? (
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray="14 11" strokeLinecap="round" strokeLinejoin="round" opacity={opacity * progress} />
  ) : (
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} opacity={opacity} />
  );
};

/** The four pieces of W = ||x - c| - r| as maths-coordinate segments. */
const pieceSegs = (c: number, r: number): Pt[][] => {
  const w = (x: number) => Math.abs(Math.abs(x - c) - r);
  return [
    [[-6, w(-6)], [c - r, 0]],
    [[c - r, 0], [c, r]],
    [[c, r], [c + r, 0]],
    [[c + r, 0], [16, w(16)]],
  ];
};
const wPts = (c: number, r: number): Pt[] => {
  const s = pieceSegs(c, r);
  return [s[0][0], s[0][1], s[1][1], s[2][1], s[3][1]];
};

const WGraph: React.FC<{ c?: number; r?: number; color?: string; width?: number; progress?: number; opacity?: number }> = ({ c = 2, r = 3, color = WCOL, width = 9, progress = 1, opacity = 1 }) => (
  <Clip>
    <Poly pts={wPts(c, r)} color={color} width={width} progress={progress} opacity={opacity} />
  </Clip>
);

/** Colour each piece separately (mix = how strongly the piece colours show), `ops` = per-piece opacity. */
const PieceGraph: React.FC<{ c?: number; r?: number; mix?: number; ops?: number[]; width?: number; dashedLeft?: boolean }> = ({ c = 2, r = 3, mix = 1, ops = [1, 1, 1, 1], width = 10, dashedLeft }) => (
  <Clip>
    {pieceSegs(c, r).map((s, i) => (
      <Poly key={i} pts={s} color={PIECE[i]} width={width} opacity={mix * ops[i]} dashed={dashedLeft && i === 0} />
    ))}
  </Clip>
);

const LineL: React.FC<{ k: number; color?: string; width?: number; opacity?: number; dashed?: boolean }> = ({ k, color = LCOL, width = 7, opacity = 1, dashed }) => (
  <Clip>
    <Poly pts={[[-6, (k - 6) / 2], [16, (16 + k) / 2]]} color={color} width={width} opacity={opacity} dashed={dashed} />
  </Clip>
);

const Dot: React.FC<{ p: Pt; color?: string; r?: number; hollow?: boolean; opacity?: number }> = ({ p, color = HIT, r = 14, hollow, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <circle cx={p[0]} cy={p[1]} r={r} fill={hollow ? '#fff' : color} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 5 : 4} opacity={opacity} />
  );

const HitDots: React.FC<{ k: number; c?: number; r?: number; byPiece?: boolean; skipLeft?: boolean; opacity?: number }> = ({ k, c = 2, r = 3, byPiece, skipLeft, opacity = 1 }) => (
  <Clip>
    {hitsOf(k, c, r, skipLeft).map((h, i) => (
      <Dot key={i} p={P(h.x, h.y)} color={byPiece ? PIECE[h.piece] : HIT} opacity={opacity} />
    ))}
  </Clip>
);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0.01 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Ring: React.FC<{ p: Pt; color?: string; r?: number; opacity?: number }> = ({ p, color = C.ink, r = 28, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} opacity={opacity} />;

/** Repeating pulse ring between frames [a, b]. */
const Pulse: React.FC<{ p: Pt; a: number; b: number; color?: string }> = ({ p, a, b, color = TRAP }) => {
  const f = useCurrentFrame();
  if (f < a || f > b) return null;
  const ph = ((f - a) % 28) / 28;
  return <circle cx={p[0]} cy={p[1]} r={18 + 34 * ph} fill="none" stroke={color} strokeWidth={6} opacity={1 - ph} />;
};

// ---------- html helpers ----------
const HitsPill: React.FC<{ n: number; red?: number; start?: number }> = ({ n, red = 0, start = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 96, top: 122, ...s, background: red > 0.5 ? TRAP : C.ink, color: '#fff', borderRadius: 18, padding: '6px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 6px 18px rgba(30,40,80,0.22)', whiteSpace: 'nowrap' }}>
      hits: <span style={{ color: red > 0.5 ? '#fff' : HIT, fontWeight: 900 }}>{n}</span>
    </div>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end, x = PX, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; end?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, color, end, size = 48, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${color}`, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 16, ...s, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const Note: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; size?: number; color?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x = PX, y, w = 740, start, end, size = 46, color = C.ink, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} align={align} style={{ ...s, opacity: o }}>
      {children}
    </Text>
  );
};

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 12);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 6px', display: 'inline-flex', alignItems: 'center' }}>
      {children}
    </span>
  );
};

const CHOICES = ['2', '3', '4', '5', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulse?: (i: number) => number }> = ({ x, y, start = 14, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const pt = pulse ? (f - pulse(i)) / 36 : -1;
        const inten = pt >= 0 && pt <= 1 ? Math.sin(Math.PI * pt) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${inten > 0 ? `rgba(123,97,255,${inten})` : 'transparent'}`, transform: `scale(${1 + 0.08 * inten})` }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;
const Chime: React.FC<{ at: number }> = ({ at: fr }) => (
  <Sequence from={Math.max(0, fr)} durationInFrames={70} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const AnswerChip: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 90, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${s})`, whiteSpace: 'nowrap', background: OK, color: '#fff', borderRadius: 40, padding: '10px 50px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {children}
    </div>
  );
};

// ---------- equation card ----------
const EqRow: React.FC<{ c: number; r: number; hl?: [number, number, number, number]; size?: number; color?: boolean }> = ({ c, r, hl, size = 60, color }) => {
  const H = (i: 0 | 1 | 2 | 3, ch: React.ReactNode) => (hl ? <Hl on={hl[i]}>{ch}</Hl> : <>{ch}</>);
  const lc = color ? WCOL : 'inherit';
  const rc = color ? LCOL : 'inherit';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
      {H(2, <Tex tex="\big|" size={size} color={lc} />)}
      {H(0, <Tex tex={`|x-${c}|`} size={size} color={lc} />)}
      {H(1, <Tex tex={`-${r}`} size={size} color={lc} />)}
      {H(2, <Tex tex="\big|" size={size} color={lc} />)}
      <Tex tex="=" size={size} />
      {H(3, <Tex tex="\dfrac{x+k}{2}" size={size} color={rc} />)}
    </div>
  );
};

const QCard: React.FC<{ y: number; c?: number; r?: number; hl?: [number, number, number, number]; children?: React.ReactNode }> = ({ y, c = 2, r = 3, hl, children }) => {
  const f = useCurrentFrame();
  const s = ease(f, 0, 16);
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 740, background: C.card, borderRadius: 30, padding: '26px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: s, transform: `translateX(${(1 - s) * 80}px)` }}>
      <EqRow c={c} r={r} hl={hl} />
      <div style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.35, marginTop: 14 }}>{children}</div>
    </div>
  );
};

const SMALL_Q = (
  <>
    For how many integers <Tex tex="k" size={48} /> does this have at least three real solutions?
  </>
);

// ============================ scenes ============================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = kf(f, [
    [0, -8],
    [at(scene, 0, 0.97), 2.5],
    [at(scene, 1, 0), 2.5],
    [at(scene, 1, 0.34), 4],
    [at(scene, 1, 0.42), 4],
    [at(scene, 1, 0.8), 5],
  ]);
  const n = hitsOf(k).length;
  const red = ease(f, at(scene, 1, 0.1), 6) * (1 - ease(f, at(scene, 1, 0.1) + 60, 10));
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph />
        <LineL k={k} />
        <HitDots k={k} />
      </Stage>
      <HitsPill n={n} red={red} start={2} />
      <div style={{ position: 'absolute', left: PX + 40, top: 330, fontSize: 96, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, at(scene, 1, 0.05)), color: C.ink }}>
        higher line,<br />
        <span style={{ color: TRAP }}>fewer</span> hits?
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph />
        <LineL k={1.4} opacity={0.55} />
      </Stage>
      <QCard y={110} hl={[at(scene, 1, 0.35), at(scene, 1, 0.75), at(scene, 2, 0.1), at(scene, 2, 0.6)]}>
        {SMALL_Q}
      </QCard>
      <ChoiceRow x={PX} y={470} pulse={(i) => at(scene, 4, 0.12 + i * 0.17)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const meet = ease(f, at(scene, 0, 0.6), 10);
  const pulseAt = at(scene, 0, 0.62);
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph />
        <LineL k={2} />
        <Lbl p={P(-3.2, 4.3)} text="graph 1" color={WCOL} opacity={ease(f, at(scene, 0, 0.1), 10)} />
        <Lbl p={P(11, 8.9)} text="graph 2" color={LCOL} opacity={ease(f, at(scene, 0, 0.3), 10)} />
        <Dot p={P(0, 1)} r={15 * meet} />
        <Pulse p={P(0, 1)} a={pulseAt} b={pulseAt + 80} color={HIT} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 130, ...fadeUp(f, 0), background: C.card, borderRadius: 30, padding: '26px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <EqRow c={2} r={3} color />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 40, fontWeight: 900, marginTop: 10 }}>
          <span style={{ color: WCOL, opacity: ease(f, at(scene, 0, 0.1), 10) }}>graph 1</span>
          <span style={{ color: LCOL, opacity: ease(f, at(scene, 0, 0.3), 10) }}>graph 2</span>
        </div>
      </div>
      <Chip x={PX} y={440} start={at(scene, 0, 0.55)} color={HIT} size={48}>
        a meeting spot = a solution
      </Chip>
      <div style={{ position: 'absolute', left: PX, top: 570, width: 740, fontSize: 48, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, at(scene, 1, 0.02)) }}>
        How many <Mark on={at(scene, 1, 0.25)}>integers <Tex tex="k" size={52} /></Mark> give <Mark on={at(scene, 1, 0.55)}>at least three</Mark> meeting spots?
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph />
        <LineL k={0} opacity={0.6} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 100, ...fadeUp(f, 4) }}>
        <div style={{ background: C.card, borderRadius: 26, padding: '12px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <EqRow c={2} r={3} size={54} />
        </div>
      </div>
      <ChoiceRow x={PX} y={258} start={8} />
      <Countdown scene={scene} seconds={5} x={1510} y={610} tick={TICK} />
    </>
  );
};

const Sol1Graph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, 10, 60);
  const s = ease(f, at(scene, 1, 0.15), 44);
  const afterZeros = f >= at(scene, 2, 0);
  const t = ease(f, at(scene, 3, 0.15), 48);
  const tipY = -3 * (1 - 2 * t);
  const vPts: Pt[] = [[-6, 8 - 3 * s], [2, -3 * s], [16, 14 - 3 * s]];
  const wd: Pt[] = [[-6, 5], [-1, 0], [2, tipY], [5, 0], [16, 11]];
  const zeros = ease(f, at(scene, 2, 0.25), 10);
  const zerosOut = 1 - ease(f, at(scene, 3, 0.05), 10);
  const corners = ease(f, at(scene, 4, 0.1), 10);
  const lab0 = ease(f, at(scene, 0, 0.55), 10) * (1 - ease(f, at(scene, 1, 0.1), 8));
  const lab1 = ease(f, at(scene, 1, 0.65), 10) * (1 - ease(f, at(scene, 2, 0), 8));
  return (
    <>
      <Stage>
        <PlaneBase />
        <Clip>
          {!afterZeros ? <Poly pts={vPts} color={WCOL} progress={draw} /> : <Poly pts={wd} color={WCOL} width={9} />}
          {afterZeros && t > 0.02 && <Poly pts={[[-1, 0], [2, -3], [5, 0]]} color="#aab1c3" width={6} dashed opacity={0.8 * (1 - t * 0.5)} />}
        </Clip>
        <Dot p={P(2, -3 * s)} color={WCOL} opacity={ease(f, at(scene, 0, 0.5), 8) * (afterZeros ? 0 : 1)} />
        <Lbl p={P(2, -0.95)} text="(2, 0)" opacity={lab0} />
        <Lbl p={[X(2) + 34, Y(-3)]} text="(2, −3)" anchor="start" opacity={lab1} />
        <Dot p={P(-1, 0)} opacity={Math.max(zeros, corners)} />
        <Dot p={P(5, 0)} opacity={Math.max(zeros, corners)} />
        <Dot p={P(2, 3)} opacity={corners} />
        <Lbl p={P(-2.4, -0.95)} text="x = −1" opacity={zeros * zerosOut} />
        <Lbl p={P(6.4, -0.95)} text="x = 5" opacity={zeros * zerosOut} />
        <Lbl p={P(-2.6, -0.95)} text="(−1, 0)" opacity={corners} />
        <Lbl p={P(2, 4.35)} text="(2, 3)" opacity={corners} />
        <Lbl p={P(6.6, -0.95)} text="(5, 0)" opacity={corners} />
      </Stage>
      <Eq y={120} tex="y=|x-2|" start={at(scene, 0, 0.1)} size={64} />
      <Eq y={230} tex="y=|x-2|-3" start={at(scene, 1, 0.1)} size={64} />
      <Eq y={340} tex="|x-2|-3=0" start={at(scene, 2, 0.15)} size={56} />
      <Eq y={430} tex="x=-1,\ 5" start={at(scene, 2, 0.3)} size={56} />
      <Eq y={560} tex="y=\big||x-2|-3\big|" start={at(scene, 3, 0.2)} size={64} color={WCOL} />
    </>
  );
};

const Sol1Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slideA = at(scene, 0, 0.55);
  const k = kf(f, [
    [0, 2],
    [slideA, 2],
    [slideA + 22, 3.2],
    [slideA + 48, 1],
    [slideA + 72, 2],
  ]);
  const tri = ease(f, at(scene, 0, 0.18), 14) * (1 - ease(f, at(scene, 0, 0.5), 10));
  const mix = ease(f, at(scene, 1, 0.05), 14);
  const lineOp = 1 - 0.55 * ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph opacity={1 - mix * 0.2} />
        <PieceGraph mix={mix} />
        <LineL k={k} opacity={lineOp} />
        {/* slope triangle on L(2): 2 across, 1 up */}
        <g opacity={tri}>
          <line x1={X(6)} y1={Y(4)} x2={X(8)} y2={Y(4)} stroke={C.ink} strokeWidth={6} />
          <line x1={X(8)} y1={Y(4)} x2={X(8)} y2={Y(5)} stroke={C.ink} strokeWidth={6} />
          <Dot p={P(6, 4)} color={C.ink} r={9} />
          <Dot p={P(8, 5)} color={C.ink} r={9} />
        </g>
        <Lbl p={P(7, 3.4)} text="2" opacity={tri} />
        <Lbl p={P(8.6, 4.5)} text="1" opacity={tri} />
        <Lbl p={P(4.1, 5.2)} text="slope 1/2" color={LCOL} opacity={tri} />
        <Lbl p={P(-3.2, 3.0)} text="−1" color={PIECE[0]} size={52} opacity={mix} />
        <Lbl p={P(0.1, 2.5)} text="1" color={PIECE[1]} size={52} opacity={mix} />
        <Lbl p={P(3.9, 2.5)} text="−1" color={PIECE[2]} size={52} opacity={mix} />
        <Lbl p={P(9.6, 2.7)} text="1" color={PIECE[3]} size={52} opacity={mix} />
        {CORNERS.map((c, i) => (
          <g key={i}>
            <Dot p={P(c[0], c[1])} opacity={ease(f, at(scene, 2, 0.4), 8)} />
            <Pulse p={P(c[0], c[1])} a={at(scene, 2, 0.5)} b={at(scene, 2, 0.5) + 130} color={C.ink} />
          </g>
        ))}
      </Stage>
      <Eq y={120} tex="y=\dfrac{x+k}{2}" start={at(scene, 0, 0.05)} size={70} color={LCOL} />
      <Chip x={PX} y={310} start={at(scene, 0, 0.3)} color={LCOL} size={48}>
        line: slope <Tex tex="1/2" size={52} />
      </Chip>
      <Chip x={PX} y={430} start={at(scene, 1, 0.1)} color={C.ink} size={48}>
        each piece: slope <Tex tex="1" size={50} /> or <Tex tex="-1" size={50} />
      </Chip>
      <Chip x={PX} y={545} start={at(scene, 1, 0.55)} color={LCOL} size={48}>
        <Tex tex="1/2<1" size={52} /> <span style={{ color: LCOL }}>flatter</span>
      </Chip>
      <Note y={670} start={at(scene, 2, 0.1)} size={48}>
        <Tex tex="\le 1" size={50} /> hit per piece
      </Note>
      <Note y={745} start={at(scene, 2, 0.55)} size={48} color={C.muted}>
        count changes only at corners
      </Note>
    </>
  );
};

const Sol1Sweep: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = kf(f, [
    [0, -7],
    [at(scene, 0, 0.9), -7],
    [at(scene, 1, 0.4), -5],
    [at(scene, 2, 0.05), -5],
    [at(scene, 2, 0.4), -3],
    [at(scene, 3, 0.05), -3],
    [at(scene, 3, 0.85), 1],
    [at(scene, 5, 0.05), 1],
    [at(scene, 5, 0.5), 2.5],
    [at(scene, 6, 0.05), 2.5],
    [at(scene, 6, 0.9), 4],
    [at(scene, 7, 0.9), 4],
    [at(scene, 8, 0.05), 4],
    [at(scene, 8, 0.55), 5],
  ]);
  // the pill counts what the voice has said: hold 4 until the merge line
  const kc = f < at(scene, 7, 0.05) && k > 3.96 ? 3.9 : k;
  const n = hitsOf(kc).length;
  const byPiece = f >= at(scene, 5, 0.45);
  const kRow = ease(f, at(scene, 1, 0.45), 10) * (1 - ease(f, at(scene, 2, 0.05), 8));
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph opacity={0.85} />
        <LineL k={k} />
        <HitDots k={k} byPiece={byPiece} />
        {f >= at(scene, 4, 0) && f < at(scene, 5, 0.1) && (
          <>
            <Ring p={P(-1, 0)} opacity={ease(f, at(scene, 4, 0.1), 8) * (1 - ease(f, at(scene, 5, 0), 8))} />
            <Ring p={P(3, 2)} color={LCOL} r={26} opacity={ease(f, at(scene, 4, 0.4), 8) * (1 - ease(f, at(scene, 5, 0), 8))} />
            <Ring p={P(11, 6)} color={LCOL} r={26} opacity={ease(f, at(scene, 4, 0.4), 8) * (1 - ease(f, at(scene, 5, 0), 8))} />
          </>
        )}
        {f >= at(scene, 7, 0.15) && <Pulse p={P(2, 3)} a={at(scene, 7, 0.15)} b={at(scene, 7, 0.15) + 110} color={HIT} />}
        <Lbl p={P(9.5, 1.5)} text="always 2" color={C.muted} opacity={ease(f, at(scene, 8, 0.5), 10)} />
      </Stage>
      <HitsPill n={n} start={2} />
      <Eq y={130} tex="k=-5" start={at(scene, 1, 0.42)} end={at(scene, 2, 0.05)} size={64} color={LCOL} />
      <Eq y={130} tex="0=\dfrac{-1+k}{2}" start={at(scene, 3, 0.5)} size={60} />
      <Eq y={285} tex="k=1" start={at(scene, 3, 0.8)} size={64} color={OK} />
      <Chip x={PX} y={380} start={at(scene, 4, 0.1)} color={C.ink} size={48} end={at(scene, 5, 0)}>
        corner: 1 hit
      </Chip>
      <Chip x={PX} y={490} start={at(scene, 4, 0.45)} color={LCOL} size={48} end={at(scene, 5, 0)}>
        right side: 2 hits
      </Chip>
      <Chip x={PX} y={380} start={at(scene, 5, 0.5)} color={C.ink} size={48} end={at(scene, 6, 0.3)}>
        one hit per piece
      </Chip>
      <Eq y={440} tex="3=\dfrac{2+k}{2}" start={at(scene, 6, 0.4)} size={60} />
      <Eq y={595} tex="k=4" start={at(scene, 6, 0.7)} size={64} color={OK} />
      <Chip x={PX} y={720} start={at(scene, 7, 0.3)} color={HIT} size={48}>
        two hits become one
      </Chip>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kx = (k: number) => 960 + k * 110;
  const y = 400;
  const pops = [at(scene, 0, 0.5), at(scene, 0, 0.62), at(scene, 0, 0.74), at(scene, 0, 0.86)];
  const bar = ease(f, at(scene, 0, 0.2), 30);
  const tks = [];
  for (let k = -6; k <= 6; k++) tks.push(k);
  return (
    <>
      <Stage>
        <line x1={kx(-6.4)} y1={y} x2={kx(6.4)} y2={y} stroke="#aab1c3" strokeWidth={6} strokeLinecap="round" />
        {tks.map((k) => (
          <g key={k}>
            <line x1={kx(k)} y1={y - 14} x2={kx(k)} y2={y + 14} stroke="#aab1c3" strokeWidth={5} />
            <text x={kx(k)} y={y + 90} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>{k < 0 ? `−${-k}` : k}</text>
          </g>
        ))}
        <line x1={kx(1)} y1={y} x2={kx(1) + (kx(4) - kx(1)) * bar} y2={y} stroke={OK} strokeWidth={16} strokeLinecap="round" opacity={0.55} />
        {[1, 2, 3, 4].map((k, i) => {
          const order = k === 1 ? 0 : k === 2 ? 1 : k === 3 ? 2 : 3;
          const s = pop(f, pops[order]);
          return <circle key={k} cx={kx(k)} cy={y} r={26 * s} fill={OK} stroke="#fff" strokeWidth={5} />;
        })}
        {[1, 4].map((k) => (
          <circle key={k} cx={kx(k)} cy={y} r={40} fill="none" stroke={OK} strokeWidth={5} opacity={ease(f, at(scene, 0, 0.3), 10) * 0.8} />
        ))}
      </Stage>
      <Note x={960} y={150} w={1200} start={at(scene, 0, 0.1)} size={54} align="center">
        every integer <Tex tex="k" size={58} /> that works
      </Note>
      <AnswerChip x={960} y={600} start={endOf(scene, 1) - 14}>
        4 integers · C
      </AnswerChip>
      <Chime at={endOf(scene, 1) - 10} />
      <Confetti x={960} y={520} start={endOf(scene, 1) - 10} seed={5} />
    </>
  );
};

// ---------- sol2 ----------
type RowDef = { y: number; tex: string; s: number; e: number; color?: string; size?: number };
const kX = (k: number) => 960 + k * 100;
const BAR_Y = [230, 305, 380, 455];
const BARS: [number, number | null][] = [[1, null], [1, 4], [-5, 4], [-5, null]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g8 = at(scene, 8, 0);
  const planeOp = 1 - ease(f, g8 - 8, 10);
  const barsOn = ease(f, g8, 6);
  const cur = f < at(scene, 4, 0) ? 0 : f < at(scene, 5, 0) ? 1 : f < at(scene, 7, 0) ? 2 : 3;
  const active = f >= at(scene, 1, 0.1);
  const ops = [0, 1, 2, 3].map((i) => (active ? (i === cur ? 1 : 0.2) : 0.9));
  const e4 = at(scene, 4, 0);
  const e5 = at(scene, 5, 0);
  const e7 = at(scene, 7, 0);
  const e8 = at(scene, 8, 0);
  const rows: RowDef[] = [
    { y: 130, tex: 'x\\le-1:\\ \\ -x-1', s: at(scene, 1, 0.45), e: e4 },
    { y: 215, tex: '-x-1=\\dfrac{x+k}{2}', s: at(scene, 2, 0.1), e: e4 },
    { y: 380, tex: '-2x-2=x+k', s: at(scene, 2, 0.4), e: e4 },
    { y: 465, tex: 'x=\\dfrac{-k-2}{3}', s: at(scene, 2, 0.7), e: e4 },
    { y: 640, tex: '\\dfrac{-k-2}{3}\\le-1\\Rightarrow k\\ge1', s: at(scene, 3, 0.2), e: e4, color: OK },
    { y: 130, tex: '-1\\le x\\le2:\\ \\ x+1', s: at(scene, 4, 0.05), e: e5 },
    { y: 215, tex: 'x+1=\\dfrac{x+k}{2}', s: at(scene, 4, 0.2), e: e5 },
    { y: 385, tex: 'x=k-2', s: at(scene, 4, 0.38), e: e5 },
    { y: 480, tex: '-1\\le k-2\\le2', s: at(scene, 4, 0.62), e: e5 },
    { y: 590, tex: '\\Rightarrow\\ 1\\le k\\le4', s: at(scene, 4, 0.8), e: e5, color: OK },
    { y: 130, tex: '2\\le x\\le5:\\ \\ 5-x', s: at(scene, 5, 0.05), e: e7 },
    { y: 215, tex: '5-x=\\dfrac{x+k}{2}', s: at(scene, 5, 0.3), e: e7 },
    { y: 380, tex: 'x=\\dfrac{10-k}{3}', s: at(scene, 5, 0.6), e: e7 },
    { y: 560, tex: '2\\le\\dfrac{10-k}{3}\\le5', s: at(scene, 6, 0.0), e: e7 },
    { y: 740, tex: '\\Rightarrow\\ -5\\le k\\le4', s: at(scene, 6, 0.5), e: e7, color: OK },
    { y: 130, tex: 'x\\ge5:\\ \\ x-5', s: at(scene, 7, 0.05), e: e8 },
    { y: 215, tex: 'x-5=\\dfrac{x+k}{2}', s: at(scene, 7, 0.25), e: e8 },
    { y: 385, tex: 'x=k+10', s: at(scene, 7, 0.5), e: e8 },
    { y: 470, tex: 'k+10\\ge5\\Rightarrow k\\ge-5', s: at(scene, 7, 0.75), e: e8, color: OK },
  ];
  const segX: [number, number][] = [[-6, -1], [-1, 2], [2, 5], [5, 16]];
  const bAppear = (i: number) => ease(f, at(scene, 8, 0.05 + i * 0.1), 14);
  const band = ease(f, at(scene, 8, 0.5), 14);
  const g9 = ease(f, at(scene, 9, 0.05), 10) * (1 - ease(f, at(scene, 10, 0), 8));
  const g10 = ease(f, at(scene, 10, 0.05), 10) * (1 - ease(f, at(scene, 11, 0), 8));
  return (
    <>
      <div style={{ opacity: planeOp, position: 'absolute', inset: 0 }}>
        <Stage>
          <PlaneBase />
          <PieceGraph ops={ops} width={11} />
          {active && (
            <line x1={X(segX[cur][0])} y1={Y(0)} x2={X(Math.min(segX[cur][1], 16))} y2={Y(0)} stroke={PIECE[cur]} strokeWidth={16} strokeLinecap="round" opacity={0.7} />
          )}
        </Stage>
        <Note y={110} start={at(scene, 0, 0.1)} end={at(scene, 1, 0.3)} size={48}>
          Solve on each piece · keep it only if it lands there
        </Note>
        {rows.map((r, i) => (
          <Eq key={i} y={r.y} tex={r.tex} start={r.s} end={r.e} size={r.size ?? 56} color={r.color} />
        ))}
      </div>
      {barsOn > 0 && (
        <div style={{ opacity: barsOn * (1 - ease(f, at(scene, 11, 0.7), 10) * 0.0), position: 'absolute', inset: 0 }}>
          <Stage>
            <rect x={kX(1)} y={195} width={kX(4) - kX(1)} height={300} rx={18} fill={OK} opacity={0.14 * band} />
            <rect x={kX(1)} y={195} width={kX(4) - kX(1)} height={300} rx={18} fill="none" stroke={OK} strokeWidth={5} strokeDasharray="14 10" opacity={band} />
            {BARS.map(([a, b], i) => {
              const p = bAppear(i);
              const x0 = kX(a);
              const x1 = b === null ? kX(7.4) : kX(b);
              const w = (x1 - x0) * p;
              return (
                <g key={i} opacity={p > 0 ? 1 : 0}>
                  <rect x={x0} y={BAR_Y[i] - 18} width={Math.max(0, w)} height={36} rx={18} fill={PIECE[i]} />
                  <circle cx={x0} cy={BAR_Y[i]} r={22 * p} fill={PIECE[i]} stroke="#fff" strokeWidth={5} />
                  {b === null ? (
                    <path d={`M ${x1 - 6} ${BAR_Y[i] - 26} L ${x1 + 30} ${BAR_Y[i]} L ${x1 - 6} ${BAR_Y[i] + 26} Z`} fill={PIECE[i]} opacity={p} />
                  ) : (
                    <circle cx={x0 + w} cy={BAR_Y[i]} r={22 * p} fill={PIECE[i]} stroke="#fff" strokeWidth={5} />
                  )}
                  <text x={x0 - 44} y={BAR_Y[i] + 2} textAnchor="end" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={PIECE[i]} opacity={p}>
                    {PNAME[i]}
                  </text>
                </g>
              );
            })}
            <line x1={kX(-7.3)} y1={535} x2={kX(7.4)} y2={535} stroke="#aab1c3" strokeWidth={6} strokeLinecap="round" />
            {Array.from({ length: 15 }, (_, i) => i - 7).map((k) => (
              <g key={k}>
                <line x1={kX(k)} y1={521} x2={kX(k)} y2={549} stroke="#aab1c3" strokeWidth={5} />
                <text x={kX(k)} y={595} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>{k < 0 ? `−${-k}` : k}</text>
              </g>
            ))}
            <Ring p={[kX(1), BAR_Y[0]]} color={C.ink} r={30} opacity={g9} />
            <Ring p={[kX(1), BAR_Y[1]]} color={C.ink} r={30} opacity={g9} />
            <Ring p={[kX(4), BAR_Y[1]]} color={C.ink} r={30} opacity={g10} />
            <Ring p={[kX(4), BAR_Y[2]]} color={C.ink} r={30} opacity={g10} />
            <line x1={kX(1)} y1={195} x2={kX(1)} y2={535} stroke={C.ink} strokeWidth={5} strokeDasharray="10 8" opacity={g9} />
            <line x1={kX(4)} y1={195} x2={kX(4)} y2={535} stroke={C.ink} strokeWidth={5} strokeDasharray="10 8" opacity={g10} />
          </Stage>
          <Chip x={kX(-2.5) - 100} y={640} start={at(scene, 8, 0.8)} color={C.muted} size={48} end={at(scene, 11, 0)}>≤ 2 bars</Chip>
          <Chip x={kX(5.5) - 100} y={640} start={at(scene, 8, 0.85)} color={C.muted} size={48} end={at(scene, 11, 0)}>≤ 2 bars</Chip>
          <Chip x={kX(2.5) - 110} y={640} start={at(scene, 8, 0.6)} color={OK} size={48} end={at(scene, 11, 0)}>
            all 4 bars
          </Chip>
          <Note x={260} y={118} w={1400} start={at(scene, 9, 0.1)} end={at(scene, 10, 0)} size={48}>
            <Tex tex="k=1" size={48} />: left arm and rising piece both give <Tex tex="x=-1" size={48} /> → 3 solutions
          </Note>
          <Note x={260} y={118} w={1400} start={at(scene, 10, 0.1)} end={at(scene, 11, 0)} size={48}>
            <Tex tex="k=4" size={48} />: rising and falling pieces both give <Tex tex="x=2" size={48} /> → 3 solutions
          </Note>
          <Chip x={960} y={735} start={at(scene, 10, 0.6)} color={OK} size={52} end={at(scene, 11, 0)} style={{ transform: 'translateX(-50%)' }}>
            <Tex tex="k=1,2,3,4" size={54} /> → 4 values
          </Chip>
          <div style={{ position: 'absolute', left: 360, top: 645, width: 1200, ...fadeUp(f, at(scene, 11, 0.1)), background: C.card, border: `5px solid ${LCOL}`, borderRadius: 30, padding: '22px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: LCOL }}>When would you pick this one?</div>
            <div style={{ fontSize: 46, fontWeight: 700, marginTop: 8 }}>the graph is hard to draw · double-check a picture</div>
          </div>
        </div>
      )}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = (a: number) => f >= a;
  // lines per phase
  const kA = f < at(scene, 0, 0.6) ? 2 : 3;
  const kB = f < at(scene, 1, 0.55) ? 1 : 4;
  const phase = f < at(scene, 1, 0) ? 'A0' : f < at(scene, 2, 0) ? 'A1' : f < at(scene, 4, 0) ? 'B' : 'DE';
  const kDE = f < at(scene, 5, 0.5) ? 0 : 5;
  const k = phase === 'A0' ? kA : phase === 'A1' ? kB : phase === 'B' ? 4 : f < at(scene, 5, 0) ? 2.5 : kDE;
  const leftOp = phase === 'B' ? 1 - 0.7 * ease(f, at(scene, 2, 0.5), 14) : 1;
  const showLine = !(phase === 'DE' && f < at(scene, 5, 0));
  const skipLeft = phase === 'B' && f >= at(scene, 3, 0);
  const n = showLine ? hitsOf(k, 2, 3, skipLeft).length : 0;
  const gh = phase === 'DE' ? ease(f, at(scene, 4, 0.2), 14) * (1 - ease(f, at(scene, 5, 0), 8)) : 0;
  const lbl = (txt: string, color: string, p: Pt, o = 1) => <Lbl p={p} text={txt} color={color} opacity={o} />;
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph opacity={phase === 'B' ? 0 : 1} />
        {phase === 'B' && (
          <Clip>
            <Poly pts={pieceSegs(2, 3)[0]} color={WCOL} width={9} dashed opacity={leftOp} />
            <Poly pts={[[-1, 0], [2, 3], [5, 0], [16, 11]]} color={WCOL} width={9} />
          </Clip>
        )}
        {phase === 'DE' && (
          <>
            <LineL k={0} color={LCOL} opacity={0.35 * gh} dashed />
            <LineL k={5} color={LCOL} opacity={0.35 * gh} dashed />
          </>
        )}
        {showLine && <LineL k={k} />}
        {showLine && <HitDots k={k} skipLeft={skipLeft} />}
        {phase === 'B' && skipLeft && <Dot p={P(-2, 1)} color={TRAP} hollow r={16} opacity={ease(f, at(scene, 3, 0.35), 8)} />}
        {phase === 'B' && lbl('forgotten', TRAP, P(-2.9, 5.3), ease(f, at(scene, 2, 0.45), 10))}
        {phase === 'A0' && lbl(`k = ${kA}`, LCOL, P(12.4, 9.6))}
        {phase === 'A1' && lbl(`k = ${kB}`, LCOL, P(12.4, 9.6))}
        {phase === 'B' && skipLeft && lbl('k = 4', LCOL, P(12.4, 9.8))}
        {phase === 'DE' && showLine && lbl(`k = ${kDE}`, LCOL, kDE === 0 ? P(11.6, 7.6) : P(11.6, 9.4))}
      </Stage>
      {showLine && <HitsPill n={n} start={2} red={phase === 'DE' || (phase === 'B' && skipLeft) ? 1 : 0} />}
      {/* card A */}
      {sw(0) && phase.startsWith('A') && (
        <>
          <Chip x={PX} y={120} start={4} color={TRAP} size={54}>
            <span style={{ color: TRAP }}>A</span> · 2
          </Chip>
          <Chip x={PX} y={250} start={at(scene, 0, 0.55)} color={TRAP} size={48} end={at(scene, 1, 0)}>
            <Tex tex="k=2,3" size={48} /> only → 2 values ✗
          </Chip>
          <Chip x={PX} y={250} start={at(scene, 1, 0.05)} color={OK} size={48}>
            <Tex tex="k=1" size={48} />: 3 hits, 3 ≥ 3 ✓
          </Chip>
          <Chip x={PX} y={370} start={at(scene, 1, 0.6)} color={OK} size={48}>
            <Tex tex="k=4" size={48} />: 3 hits, 3 ≥ 3 ✓
          </Chip>
        </>
      )}
      {phase === 'B' && (
        <>
          <Chip x={PX} y={120} start={at(scene, 2, 0.02)} color={TRAP} size={54}>
            <span style={{ color: TRAP }}>B</span> · 3
          </Chip>
          <Note y={250} start={at(scene, 2, 0.4)} size={48} color={TRAP}>
            if you forget the left arm…
          </Note>
          <Chip x={PX} y={360} start={at(scene, 3, 0.3)} color={TRAP} size={48}>
            <Tex tex="k=4" size={48} />: only 2 hits
          </Chip>
          <Chip x={PX} y={470} start={at(scene, 3, 0.6)} color={TRAP} size={48}>
            <Tex tex="k=1,2,3" size={48} /> → 3 values ✗
          </Chip>
        </>
      )}
      {phase === 'DE' && (
        <>
          <Chip x={PX} y={120} start={at(scene, 4, 0.02)} color={TRAP} size={54}>
            <span style={{ color: TRAP }}>D</span> · 5 &nbsp; <span style={{ color: TRAP }}>E</span> · 6
          </Chip>
          <Note y={250} start={at(scene, 4, 0.5)} size={48}>
            they need more values of <Tex tex="k" size={48} />
          </Note>
          <Chip x={PX} y={360} start={at(scene, 5, 0.18)} color={TRAP} size={48}>
            <Tex tex="k=0" size={48} />: 2 hits ✗
          </Chip>
          <Chip x={PX} y={470} start={at(scene, 5, 0.58)} color={TRAP} size={48}>
            <Tex tex="k=5" size={48} />: 2 hits ✗
          </Chip>
          <Note y={600} start={at(scene, 5, 0.8)} size={48} color={C.muted}>
            ← never back to 3 →
          </Note>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph c={1} r={4} opacity={0.3} />
      </Stage>
      <QCard y={150} c={1} r={4} hl={[at(scene, 0, 0.35), at(scene, 0, 0.7), at(scene, 0, 0.85), at(scene, 1, 0.1)]}>
        {SMALL_Q}
      </QCard>
      <div style={{ opacity: ease(f, 20, 10) }} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph c={1} r={4} opacity={0.3} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 100, ...fadeUp(f, 4) }}>
        <div style={{ background: C.card, borderRadius: 26, padding: '12px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <EqRow c={1} r={4} size={54} />
        </div>
      </div>
      <Countdown scene={scene} seconds={5} x={1510} y={610} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = kf(f, [
    [0, 0],
    [at(scene, 1, 0), 0],
    [at(scene, 1, 0.4), 3],
    [at(scene, 2, 0), 3],
    [at(scene, 2, 0.4), 7],
  ]);
  const lineOn = ease(f, at(scene, 1, 0), 10);
  const kx = (v: number) => 1460 + (v - 5) * 130;
  const ny = 625;
  const c3 = ease(f, at(scene, 3, 0.25), 8);
  const dots = [3, 4, 5, 6, 7];
  const cor = ease(f, at(scene, 0, 0.3), 10);
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph c={1} r={4} />
        {lineOn > 0 && <LineL k={k} opacity={lineOn} />}
        {lineOn > 0 && <HitDots k={k} c={1} r={4} opacity={lineOn} />}
        {[[-3, 0], [1, 4], [5, 0]].map((p, i) => (
          <Dot key={i} p={P(p[0], p[1])} opacity={cor} />
        ))}
        <Lbl p={P(-4.0, -0.95)} text="(−3, 0)" opacity={cor} />
        <Lbl p={P(1, 5.3)} text="(1, 4)" opacity={cor} />
        <Lbl p={P(6.6, -0.95)} text="(5, 0)" opacity={cor} />
        {/* k number line 3..7: only the end ticks are labelled */}
        {c3 > 0 && (
          <g opacity={c3}>
            <line x1={kx(2.4)} y1={ny} x2={kx(7.6)} y2={ny} stroke="#aab1c3" strokeWidth={6} strokeLinecap="round" />
            <line x1={kx(3)} y1={ny} x2={kx(7)} y2={ny} stroke={OK} strokeWidth={16} strokeLinecap="round" opacity={0.55} />
            {dots.map((d, i) => (
              <circle key={d} cx={kx(d)} cy={ny} r={24 * pop(f, at(scene, 3, 0.3 + i * 0.1))} fill={OK} stroke="#fff" strokeWidth={5} />
            ))}
            <text x={kx(3)} y={ny + 66} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>3</text>
            <text x={kx(7)} y={ny + 66} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>7</text>
          </g>
        )}
      </Stage>
      <Eq y={100} tex="0=\dfrac{-3+k}{2}" start={at(scene, 1, 0.5)} size={58} />
      <Eq y={245} tex="k=3" start={at(scene, 1, 0.8)} size={60} color={OK} />
      <Eq y={345} tex="4=\dfrac{1+k}{2}" start={at(scene, 2, 0.45)} size={58} />
      <Eq y={490} tex="k=7" start={at(scene, 2, 0.8)} size={60} color={OK} />
      <AnswerChip x={1510} y={725} start={endOf(scene, 4) - 12} size={74}>
        5 values
      </AnswerChip>
      <Chime at={endOf(scene, 4) - 8} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = kf(f, [
    [0, 0.5],
    [at(scene, 1, 0.9), 4.2],
  ]);
  const arrow = ease(f, at(scene, 0, 0.45), 14);
  const card = (y: number, start: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: PX, top: y, width: 740, background: C.card, borderRadius: 26, padding: '18px 30px', fontSize: 46, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
  return (
    <>
      <Stage>
        <PlaneBase />
        <WGraph />
        <LineL k={k} />
        <HitDots k={k} />
        <g opacity={arrow}>
          <line x1={X(14.6)} y1={Y(0.8)} x2={X(14.6)} y2={Y(3.8)} stroke={LCOL} strokeWidth={14} strokeLinecap="round" />
          <path d={`M ${X(14.6) - 28} ${Y(3.8) + 30} L ${X(14.6)} ${Y(3.8) - 12} L ${X(14.6) + 28} ${Y(3.8) + 30}`} fill="none" stroke={LCOL} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      {card(130, at(scene, 0, 0.1), <>draw the broken-line graph, then <span style={{ color: LCOL }}>slide the line</span></>)}
      {card(330, at(scene, 1, 0.1), <>line flatter than every piece <span style={{ color: OK }}>⇒</span> the count changes only at corners</>)}
      {card(580, at(scene, 2, 0.1), <>find <Tex tex="k" size={50} /> for each corner · <span style={{ color: OK }}>keep the ends</span></>)}
      <SignOff start={at(scene, 3, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-graph': Sol1Graph,
  'sol1-line': Sol1Line,
  'sol1-sweep': Sol1Sweep,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the big W with the line L(0), two faint ghost lines and an up arrow. No hit dots, no numbers, no answer.
export const Thumb: React.FC = () => {
  const u = 44;
  const T = (x: number, y: number): Pt => [30 + (x + 4) * u, 480 - y * u];
  const w = (x: number) => Math.abs(Math.abs(x - 2) - 3);
  const wp = [-4, -1, 2, 5, 9.8].map((x) => T(x, w(x)));
  const wd = 'M ' + wp.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L ');
  const ln = (k: number) => {
    const a = T(-4, (-4 + k) / 2);
    const b = T(9.8, (9.8 + k) / 2);
    return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] };
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="t"><span style={{ color: TRAP }}>2</span>?</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <defs>
          <clipPath id="tc">
            <rect x={0} y={0} width={660} height={640} rx={28} />
          </clipPath>
        </defs>
        <g clipPath="url(#tc)">
          {[-4, 4].map((k) => (
            <line key={k} {...ln(k)} stroke={LCOL} strokeWidth={9} strokeLinecap="round" strokeDasharray="4 16" opacity={0.5} />
          ))}
          <path d={wd} fill="none" stroke={WCOL} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
          <line {...ln(0)} stroke={LCOL} strokeWidth={14} strokeLinecap="round" />
          <line x1={92} y1={290} x2={92} y2={90} stroke={LCOL} strokeWidth={18} strokeLinecap="round" />
          <path d="M 52 140 L 92 80 L 132 140" fill="none" stroke={LCOL} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </ThumbFrame>
  );
};
