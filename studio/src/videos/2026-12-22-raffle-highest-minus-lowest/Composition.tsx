import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Check, Mark } from '../../lib/ui';

export const SLUG = '2026-12-22-raffle-highest-minus-lowest';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary;
const PUR = C.violet;
const AMB = '#f59e0b';
const RED = C.red;
const OK = C.green;
const GREY = '#cfd6dc';
const BLU = C.blue;
const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sx = (i: number) => 132 + (i - 1) * 57;
const PICK = [4, 9, 17, 26];
const spansOf = (pick: number[], n = 30): [number, number][] => {
  const e = [0, ...pick, n + 1];
  return range(e.length - 1).map((k): [number, number] => [e[k] + 1, e[k + 1] - 1]);
};
const SPANS = spansOf(PICK);
const COUNTS = [3, 4, 7, 8, 4];

// ---------------------------------------------------------------- small helpers
const Tc: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; o?: number; s?: number }> = ({ x, y, tex, size = 60, color = C.ink, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: o, whiteSpace: 'nowrap', fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Tt: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; weight?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, size = 52, color = C.ink, o = 1, weight = 800, children, style }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...style }}>{children}</div>
  );

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = G, size = 54, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 50, width: w, minHeight: 100, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(f, start)})`, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

// ---------------------------------------------------------------- number row
type RowP = {
  pick: number[]; y?: number; n?: number; xs?: (i: number) => number; build?: [number, number]; tilesAt?: number[]; pulse?: [number, number];
  ends?: boolean; q?: boolean; below?: boolean; dr?: number; op?: number; ts?: number; lab?: boolean; dotColor?: string;
};
const NumRow: React.FC<RowP> = ({ pick, y = 360, n = 30, xs = sx, build, tilesAt, pulse, ends = true, q = false, below = false, dr = 13, op = 1, ts = 50, lab = true, dotColor = GREY }) => {
  const f = useCurrentFrame();
  const bump = pulse ? Math.abs(Math.sin(Math.max(0, Math.min(1, (f - pulse[0]) / (pulse[1] - pulse[0]))) * Math.PI * 3)) : 0;
  return (
    <g opacity={op}>
      {range(n).map((j) => {
        const i = j + 1;
        const k = pick.indexOf(i);
        const x = xs(i);
        const b = build ? ease(f, build[0] + (j * (build[1] - build[0])) / n, 8) : 1;
        const ta = tilesAt ? tilesAt[k] : -9999;
        if (k < 0 || (tilesAt && f < ta)) return b > 0 ? <circle key={i} cx={x} cy={y} r={dr * b * (1 + 0.45 * bump)} fill={dotColor} /> : null;
        const s = pop(f, ta);
        return (
          <g key={i}>
            <rect x={x - (ts / 2) * s} y={y - (ts / 2) * s} width={ts * s} height={ts * s} rx={11} fill={G} />
            {q ? <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={ts * 0.72 * s} fontWeight={900} fill="#fff">?</text> : (
              <text x={x} y={below ? y + 74 : y - 72} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={C.ink} opacity={Math.min(1, s)}>{i}</text>
            )}
          </g>
        );
      })}
      {ends && lab && (
        <>
          <text x={xs(1)} y={y + 70} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={C.muted}>1</text>
          <text x={xs(n)} y={y + 70} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={C.muted}>{n}</text>
        </>
      )}
    </g>
  );
};

const Brackets: React.FC<{ spans: [number, number][]; y?: number; draw: number[]; counts?: number[]; countAt?: number[]; emph?: { at: number; mid: boolean[] }; showCounts?: boolean }> = ({ spans, y = 470, draw, counts = COUNTS, countAt = [], emph, showCounts = true }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {spans.map(([a, b], i) => {
        const p = ease(f, draw[i], 14);
        if (p <= 0) return null;
        const e = emph ? ease(f, emph.at, 12) : 0;
        const mid = emph ? emph.mid[i] : false;
        const o = emph && !mid ? 1 - 0.72 * e : 1;
        const x1 = sx(a) - 24, x2 = sx(b) + 24;
        const w = emph && mid ? 9 + 5 * e : 9;
        const co = ease(f, countAt[i] ?? 9999, 8);
        return (
          <g key={i} opacity={o}>
            {mid && e > 0 && <rect x={x1} y={y - 8} width={x2 - x1} height={90} rx={14} fill={PUR} opacity={0.16 * e} />}
            <path d={`M ${x1} ${y - 14} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - 14}`} fill="none" stroke={PUR} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            {showCounts && co > 0 && <text x={(x1 + x2) / 2} y={y + 56} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={PUR} transform={`translate(0 ${(1 - co) * 12})`} opacity={co}>{counts[i]}</text>}
          </g>
        );
      })}
    </g>
  );
};

/** Amber step arc from x1 to x2 (an arrow landing on x2). dir -1 = above the line. */
const Arc: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string; lift?: number; sw?: number; dir?: number; label?: string; labelSize?: number; o?: number }> = ({ x1, x2, y, start, color = AMB, lift = 70, sw = 8, dir = -1, label, labelSize = 52, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  const xm = (x1 + x2) / 2, yc = y + dir * lift * 2;
  const tx = x2 - xm, ty = y - yc, tl = Math.hypot(tx, ty), ux = tx / tl, uy = ty / tl;
  const hs = 20;
  const bx = x2 - ux * hs, by = y - uy * hs;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y} Q ${xm} ${yc} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <polygon points={`${x2},${y} ${bx - uy * hs * 0.6},${by + ux * hs * 0.6} ${bx + uy * hs * 0.6},${by - ux * hs * 0.6}`} fill={color} opacity={ease(f, start + 8, 6)} />
      {label && <text x={xm} y={y + dir * lift - dir * -0 + (dir < 0 ? -40 : 44)} textAnchor="middle" dominantBaseline="central" fontSize={labelSize} fontWeight={900} fill={color} opacity={ease(f, start + 6, 8)}>{label}</text>}
    </g>
  );
};

/** Two-headed arrow with a label. */
const Dbl: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string; sw?: number; o?: number }> = ({ x1, x2, y, start, color = PUR, sw = 9, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p <= 0) return null;
  const xm = (x1 + x2) / 2, hw = ((x2 - x1) / 2) * p;
  return (
    <g opacity={o} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={xm - hw} y1={y} x2={xm + hw} y2={y} />
      <path d={`M ${xm - hw + 26} ${y - 20} L ${xm - hw} ${y} L ${xm - hw + 26} ${y + 20}`} />
      <path d={`M ${xm + hw - 26} ${y - 20} L ${xm + hw} ${y} L ${xm + hw - 26} ${y + 20}`} />
    </g>
  );
};

// ---------------------------------------------------------------- question card (shared by question + try1)
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => <Mark on={on}>{children}</Mark>;
const QCard: React.FC<{ scene: Scene; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ scene, hl = true, x = 80, y = 120, w = 1760, size = 52 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <Hl on={hl ? L(scene, 1, 0.25) : -99}>Four different numbers are chosen at random</Hl> from <Tex tex="1, 2, 3, \dots, 30" size={size} />.{' '}
    What is the <Hl on={hl ? L(scene, 2, 0.45) : -99}>expected value of the largest chosen number minus the smallest</Hl>?
  </div>
);
const CHS = ['\\dfrac{62}{5}', '\\dfrac{87}{5}', '\\dfrac{88}{5}', '\\dfrac{93}{5}', '\\dfrac{124}{5}'];
const ChoiceRow: React.FC<{ x: number; y: number; at: (i: number) => number; w?: number; size?: number; gap?: number }> = ({ x, y, at: a, w = 300, size = 56, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHS.map((c, i) => {
        const lit = ease(f, a(i), 10);
        return (
          <div key={i} style={{ width: w, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: lit > 0 ? 'rgba(123,97,255,0.12)' : C.card, border: `5px solid ${lit > 0 ? PUR : C.line}`, borderRadius: 22, padding: '10px 14px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * Math.sin(lit * Math.PI)})` }}>
            <span style={{ color: C.muted, fontSize: 40 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ============================================================ intro
const Hat: React.FC = () => (
  <g>
    <rect x={95} y={540} width={150} height={110} rx={10} fill="#3a3f4f" />
    <rect x={95} y={610} width={150} height={26} fill={PUR} />
    <ellipse cx={170} cy={546} rx={75} ry={18} fill="#2b2f3c" />
    <ellipse cx={170} cy={656} rx={125} ry={26} fill="#3a3f4f" />
  </g>
);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const DUR = 20;
  const tk = PICK.map((_, k) => L(scene, 0, 0.12 + 0.2 * k));
  return (
    <>
      <Stage>
        <NumRow pick={PICK} tilesAt={tk.map((t) => t + DUR)} build={[0, 20]} />
        <Hat />
        {PICK.map((p, k) => {
          const e = ease(f, tk[k], DUR);
          if (f < tk[k] || f >= tk[k] + DUR) return null;
          const x = lerp(170, sx(p), e), y = lerp(540, 360, e) - 190 * Math.sin(Math.PI * e);
          return (
            <g key={p} transform={`rotate(${(1 - e) * -20} ${x} ${y})`}>
              <rect x={x - 38} y={y - 28} width={76} height={56} rx={10} fill={G} />
              <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill="#fff">{p}</text>
            </g>
          );
        })}
        <Dbl x1={sx(4)} x2={sx(26)} y={480} start={L(scene, 1, 0.1)} />
        <text x={(sx(4) + sx(26)) / 2} y={580} textAnchor="middle" dominantBaseline="central" fontSize={110} fontWeight={900} fill={RED} opacity={ease(f, L(scene, 1, 0.2), 10)}>?</text>
      </Stage>
      <Chip x={960} y={150} start={0} color={PUR} size={48}>Tickets 1 to 30</Chip>
      <Chip x={1180} y={700} start={L(scene, 1, 0.45)} color={G} size={64}>on average?</Chip>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const pill = [L(scene, 4, 0.05), L(scene, 4, 0.55), L(scene, 5, 0.05), L(scene, 5, 0.55), L(scene, 6, 0.1)];
  return (
    <>
      <QCard scene={scene} />
      <ChoiceRow x={90} y={470} at={(i) => pill[i]} />
      <Stage>
        <NumRow pick={[]} y={690} build={[L(scene, 0, 0.5), L(scene, 0, 0.9)]} />
      </Stage>
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.2);
  return (
    <>
      <Stage>
        <NumRow pick={PICK} tilesAt={PICK.map((_, k) => k * 4)} />
        <Dbl x1={sx(4)} x2={sx(26)} y={470} start={t0} />
      </Stage>
      <Tc x={(sx(4) + sx(26)) / 2} y={545} tex="26 - 4 = 22" size={64} color={PUR} o={ease(f, L(scene, 0, 0.55), 10)} />
      <Card x={960} y={660} w={1760} start={L(scene, 1, 0.05)} color={PUR} size={46}>Expected value = average of (largest − smallest) over every pick</Card>
      <Tc x={600} y={790} tex="C(30,4) = 27{,}405\text{ picks}" size={64} o={ease(f, L(scene, 2, 0.35), 10)} />
      <Tt x={1450} y={790} size={54} color={f >= L(scene, 2, 0.7) ? RED : C.muted} o={ease(f, L(scene, 2, 0.55), 10)} style={{ textDecoration: f >= L(scene, 2, 0.7) ? 'line-through' : 'none', textDecorationThickness: 7 }}>list them all</Tt>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} w={1150} size={40} y={110} />
    <ChoiceRow x={80} y={500} at={() => -99} w={218} size={52} gap={12} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-gaps
const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tiles = PICK.map((_, k) => L(scene, 0, 0.7) + k * 6);
  const draw = SPANS.map((_, i) => L(scene, 1, 0.35 + 0.12 * i));
  const countAt = [0.08, 0.4, 0.52, 0.64, 0.85].map((t) => L(scene, 2, t));
  const tWalk = L(scene, 3, 0.3);
  const wp = ease(f, L(scene, 3, 0.38), L(scene, 3, 0.9) - L(scene, 3, 0.38));
  const wx = lerp(sx(4), sx(26), wp);
  const arcs: [number, number, number][] = [[4, 9, 0.38], [9, 17, 0.58], [17, 26, 0.8]];
  return (
    <>
      <Stage>
        <NumRow pick={PICK} build={[0, L(scene, 0, 0.65)]} tilesAt={tiles} pulse={[L(scene, 1, 0.05), L(scene, 1, 0.5)]} />
        <Brackets spans={SPANS} draw={draw} countAt={countAt} emph={{ at: tWalk, mid: [false, true, true, true, false] }} />
        {f >= tWalk && f < L(scene, 4, 0) + 10 && (
          <g opacity={ease(f, tWalk, 8) * (1 - ease(f, L(scene, 4, 0), 10))}>
            <polygon points={`${wx - 24},${195} ${wx + 24},${195} ${wx},${236}`} fill={AMB} />
          </g>
        )}
        {arcs.map(([a, b, t], i) => <Arc key={i} x1={sx(a)} x2={sx(b)} y={262} start={L(scene, 4, t)} lift={62} label="+1" />)}
      </Stage>
      <Tc x={960} y={620} tex="3 + 4 + 7 + 8 + 4 = 26" size={64} o={ease(f, L(scene, 2, 0.88), 10) * (1 - ease(f, L(scene, 3, 0.3), 10))} />
      <Tc x={600} y={620} tex="4 + 7 + 8 + 3 = 22" size={64} o={ease(f, L(scene, 5, 0.12), 10)} />
      <Check x={1000} y={590} start={L(scene, 5, 0.6)}><Tex tex="26 - 4 = 22" size={56} /></Check>
      <Card x={960} y={755} w={1640} start={L(scene, 6, 0.15)} color={PUR} size={48}>
        <Tex tex="\text{largest}-\text{smallest}=(\text{3 middle gaps})+3" size={56} />
      </Card>
    </>
  );
};

// ============================================================ sol1-equal
const VALS = [3, 4, 7, 8, 4];
const ORDERS = [[0, 1, 2, 3, 4], [3, 1, 2, 0, 4], [3, 1, 0, 2, 4], [3, 1, 0, 4, 2]];
const BX = (p: number) => 225 + p * 235;
const pickOfVals = (v: number[]) => {
  let c = 0;
  return range(4).map((k) => (c += v[k] + 1));
};
const GapBox: React.FC<{ x: number; y: number; w?: number; h?: number; tex?: string; num?: number; o?: number; hot?: boolean; color?: string; tsz?: number }> = ({ x, y, w = 190, h = 140, tex, num, o = 1, hot = false, color = PUR, tsz = 56 }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${color}`, background: hot ? 'rgba(123,97,255,0.22)' : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, fontSize: 76, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
    {tex ? <Tex tex={tex} size={tsz} color={color} /> : num}
  </div>
);
const SolEqual: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const DUR = 16;
  const sw = [L(scene, 2, 0.12), L(scene, 2, 0.4), L(scene, 2, 0.68)];
  const t3 = L(scene, 3, 0), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0);
  const inShuffle = f < t3;
  const done = sw.filter((t) => f >= t + DUR).length;
  const prog = done < 3 && f >= sw[done] ? ease(f, sw[done], DUR) : 0;
  const stateIdx = inShuffle ? done : 0;
  const vals = ORDERS[stateIdx].map((id) => VALS[id]);
  const rowChange = inShuffle ? (done > 0 ? sw[done - 1] + DUR : 0) : t3 - 400;
  const e3 = ease(f, t3, 18), e4 = ease(f, t4, 10), e5 = ease(f, t5, 18);
  const boxY = lerp(lerp(230, 190, e3), 310, e5);
  const rowY = lerp(620, 540, e3);
  const pk = pickOfVals(vals);
  const rowOp = 1 - e4;
  const bPick = pickOfVals([4, 3, 7, 8, 4]);
  return (
    <>
      {range(5).map((id) => {
        const cur = ORDERS[stateIdx].indexOf(id);
        let p = cur;
        let lift = 0;
        if (inShuffle && prog > 0 && done < 3) {
          const nxt = ORDERS[done + 1].indexOf(id);
          p = lerp(cur, nxt, prog);
          if (nxt !== cur) lift = -34 * Math.sin(Math.PI * prog);
        }
        const hot = (f >= t4 && f < t5 && id < 2) || (f >= L(scene, 4, 0.5) && f < t5);
        const isTex = f >= L(scene, 5, 0.25);
        return <GapBox key={id} x={BX(p)} y={boxY + lift} h={isTex ? 175 : 140} tsz={50} num={VALS[id]} tex={isTex ? '\\dfrac{26}{5}' : undefined} hot={hot} o={ease(f, id * 3, 8)} />;
      })}
      <Tt x={1480} y={boxY} size={64} color={C.ink} o={ease(f, 20, 10) * (1 - e5)}>sum 26</Tt>
      <Tt x={640} y={boxY - 120} size={52} color={PUR} o={e5}>26 ÷ 5 gaps</Tt>
      {/* list B: the first two gaps swapped */}
      {[4, 3, 7, 8, 4].map((v, p) => <GapBox key={'b' + p} x={BX(p)} y={340} num={v} o={e3 * (1 - e4)} color={p < 2 ? AMB : PUR} />)}
      <Tt x={960} y={420} size={54} color={PUR} o={win(f, L(scene, 1, 0.1), t3 - 4)}>pick ⟷ gap list</Tt>
      <Stage>
        <NumRow pick={pk} y={rowY} op={rowOp * ease(f, 4, 8)} tilesAt={pk.map(() => rowChange)} />
        <NumRow pick={bPick} y={715} below op={e3 * (1 - e4)} ends={false} tilesAt={bPick.map(() => t3)} />
        {PICK.map((a, k) => {
          const o = ease(f, L(scene, 3, 0.55), 12) * (1 - e4);
          return o > 0 ? <line key={a} x1={sx(a)} y1={rowY + 30} x2={sx(bPick[k])} y2={715 - 34} stroke={PUR} strokeWidth={7} strokeLinecap="round" opacity={o} /> : null;
        })}
      </Stage>
      <Card x={960} y={450} w={1500} start={L(scene, 4, 0.1)} end={t5} color={PUR} size={56}>gap 1 and gap 2: same average</Card>
      <Card x={960} y={600} w={1500} start={L(scene, 4, 0.55)} end={t5} color={PUR} size={56}>any two gaps: same average</Card>
      <Tc x={960} y={560} tex="26 \div 5 = \dfrac{26}{5}" size={72} color={PUR} o={ease(f, L(scene, 5, 0.55), 12)} />
    </>
  );
};

// ============================================================ sol1-add
const SolAdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const midX = [1, 2, 3].map((k) => (sx(SPANS[k][0]) + sx(SPANS[k][1])) / 2);
  const mT = [0.08, 0.25, 0.42].map((t) => L(scene, 0, t));
  return (
    <>
      <Stage>
        <NumRow pick={PICK} y={230} />
        <Brackets spans={SPANS} y={340} draw={[0, 0, 0, 0, 0]} showCounts={false} emph={{ at: 0, mid: [false, true, true, true, false] }} />
        {[9, 17, 26].map((p, i) => {
          const o = ease(f, L(scene, 1, 0.3 + 0.2 * i), 8);
          return o > 0 ? <circle key={p} cx={sx(p)} cy={230} r={40} fill="none" stroke={AMB} strokeWidth={8} opacity={o} /> : null;
        })}
      </Stage>
      {midX.map((x, i) => <Tc key={i} x={x} y={425} tex="\dfrac{26}{5}" size={48} color={PUR} o={ease(f, mT[i], 10)} />)}
      {[9, 17, 26].map((p, i) => <Tt key={p} x={sx(p)} y={300} size={44} color={AMB} o={ease(f, L(scene, 1, 0.35 + 0.2 * i), 8)}>+1</Tt>)}
      <Tc x={310} y={590} tex="3 \times \dfrac{26}{5} = \dfrac{78}{5}" size={56} o={ease(f, L(scene, 0, 0.62), 12)} />
      <Tc x={830} y={590} tex="3 = \dfrac{15}{5}" size={56} color={AMB} o={ease(f, L(scene, 1, 0.55), 12)} />
      <Tc x={1400} y={590} tex="\dfrac{78}{5} + \dfrac{15}{5} = \dfrac{93}{5}" size={56} o={ease(f, L(scene, 2, 0.55), 12)} />
      {f >= L(scene, 3, 0.2) && (
        <>
          <div style={{ position: 'absolute', left: 700, top: 690, display: 'flex', alignItems: 'center', gap: 22, background: OK, color: '#fff', borderRadius: 36, padding: '8px 36px', transform: `scale(${pop(f, L(scene, 3, 0.2))})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transformOrigin: 'left center' }}>
            <span style={{ fontSize: 80, fontWeight: 900 }}>D</span>
            <Tex tex="\dfrac{93}{5}" size={56} color="#fff" />
          </div>
          <Tt x={1180} y={765} size={60} color={C.muted} o={ease(f, L(scene, 3, 0.55), 10)}>≈ 18.6</Tt>
          <Sequence from={L(scene, 3, 0.8)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
        </>
      )}
    </>
  );
};

// ============================================================ sol2
const CARD_W = 46, CARD_H = 66;
const RED_SLOTS = PICK;
const makePlan = () => {
  const r = mulberry32(11);
  const blueSlots = range(30).map((i) => i + 1).filter((s) => !RED_SLOTS.includes(s));
  for (let i = blueSlots.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [blueSlots[i], blueSlots[j]] = [blueSlots[j], blueSlots[i]]; }
  return range(30).map((k) => ({
    start: k + 1, end: k < 4 ? RED_SLOTS[k] : blueSlots[k - 4], red: k < 4, delay: r() * 0.35, amp: (r() < 0.5 ? -1 : 1) * (40 + r() * 70),
  }));
};
const PLAN = makePlan();
const PanelCard: React.FC<{ x: number; y: number; color: string; s?: number; o?: number; glow?: boolean }> = ({ x, y, color, s = 1, o = 1, glow }) => (
  <div style={{ position: 'absolute', left: x - 36 * s, top: y - 50 * s, width: 72 * s, height: 100 * s, borderRadius: 14 * s, background: color, opacity: o, border: '5px solid rgba(255,255,255,0.7)', boxSizing: 'border-box', boxShadow: glow ? `0 0 0 6px rgba(60,131,246,0.3), 0 12px 30px rgba(60,131,246,0.5)` : '0 4px 12px rgba(30,40,80,0.18)' }} />
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.18), tdur = L(scene, 0, 0.78) - t0;
  const bl12 = PLAN.findIndex((c) => !c.red && c.end === 12);
  const eLift = ease(f, L(scene, 2, 0.3), 16);
  const fadeO = 1 - 0.8 * eLift;
  const pAt = [0.12, 0.3, 0.5, 0.7, 0.88].map((t) => L(scene, 3, t));
  const SLX = [420, 720, 960, 1200, 1500], REDX = [570, 840, 1080, 1350], PY = 640;
  const step = pAt.filter((t) => f >= t).length - 1;
  const hop = step >= 1 ? ease(f, pAt[step], 7) : 1;
  const bx = step < 0 ? SLX[0] : lerp(SLX[step - 1 < 0 ? 0 : step - 1], SLX[step], hop);
  const by = PY - 90 * Math.sin(Math.PI * Math.min(1, hop)) * (step >= 1 && hop < 1 ? 1 : 0);
  const panelO = ease(f, L(scene, 3, 0), 12) * (1 - ease(f, L(scene, 5, 0), 12));
  const tIn = L(scene, 4, 0.2);
  return (
    <>
      {PLAN.map((c, k) => {
        const p = ease(f, t0 + c.delay * tdur, tdur * 0.62);
        const x = lerp(sx(c.start), sx(c.end), p);
        let y = 360 + c.amp * Math.sin(Math.PI * p);
        const isB12 = k === bl12;
        const o = ease(f, k, 6) * (c.red || isB12 ? 1 : fadeO);
        y += isB12 ? -80 * eLift : 0;
        const s = isB12 ? 1 + 0.4 * eLift : 1;
        return (
          <div key={k} style={{ position: 'absolute', left: x - (CARD_W / 2) * s, top: y - (CARD_H / 2) * s, width: CARD_W * s, height: CARD_H * s, borderRadius: 9, background: c.red ? RED : BLU, opacity: o, border: '4px solid rgba(255,255,255,0.75)', boxSizing: 'border-box', boxShadow: isB12 && eLift > 0 ? `0 0 ${24 * eLift}px ${BLU}` : '0 3px 8px rgba(30,40,80,0.15)', zIndex: isB12 ? 5 : 1 }} />
        );
      })}
      <Stage>
        {PICK.map((p) => <text key={p} x={sx(p)} y={285} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={RED} opacity={ease(f, L(scene, 1, 0.2), 10)}>{p}</text>)}
        {panelO > 0 && (
          <g opacity={panelO}>
            {SLX.map((x, i) => {
              const inside = i >= 1 && i <= 3;
              const e = ease(f, tIn, 10);
              return (
                <g key={i}>
                  <rect x={x - 90} y={PY - 110} width={180} height={220} rx={22} fill={f >= tIn ? (inside ? 'rgba(33,196,93,0.2)' : 'rgba(138,145,160,0.18)') : 'rgba(255,255,255,0.8)'} stroke={f >= tIn ? (inside ? OK : C.muted) : C.line} strokeWidth={6} strokeDasharray={f >= tIn ? undefined : '14 10'} />
                  <text x={x} y={PY + 140} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={inside ? OK : C.muted} opacity={e}>{inside ? 'inside' : 'outside'}</text>
                  {step >= i && <text x={x} y={PY - 150} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={PUR} opacity={ease(f, pAt[i], 8)}>1/5</text>}
                </g>
              );
            })}
          </g>
        )}
      </Stage>
      {panelO > 0 && (
        <div style={{ opacity: panelO }}>
          {REDX.map((x, i) => <PanelCard key={i} x={x} y={PY} color={RED} />)}
          {f >= pAt[0] && <PanelCard x={bx} y={by} color={BLU} glow />}
        </div>
      )}
      <Tc x={270} y={590} tex="P = \dfrac{3}{5}" size={64} color={PUR} o={ease(f, L(scene, 5, 0.45), 12)} />
      <Tc x={830} y={590} tex="26 \times \dfrac{3}{5} = \dfrac{78}{5}" size={64} o={ease(f, L(scene, 6, 0.55), 12)} />
      <Tc x={1440} y={590} tex="\dfrac{78}{5} + 3 = \dfrac{93}{5}" size={64} o={ease(f, L(scene, 7, 0.45), 12)} />
      <Check x={1740} y={563} start={L(scene, 7, 0.8)}><span /></Check>
      <Card x={960} y={790} w={900} start={L(scene, 8, 0.5)} color={G} size={48}>one item’s chance × count</Card>
    </>
  );
};

// ============================================================ traps
const JX = [200, 520, 840, 1160, 1480];
const VAL = ['0', '\\dfrac{31}{5}', '\\dfrac{62}{5}', '\\dfrac{93}{5}', '\\dfrac{124}{5}'];
const ROLE = ['', 'smallest', '2nd', '3rd', 'largest'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const LY = 380;
  const lineO = 1 - ease(f, L(scene, 5, 0), 10);
  const tj = [L(scene, 0, 0.5), L(scene, 2, 0.15), L(scene, 2, 0.4), L(scene, 2, 0.65)];
  const tFull = L(scene, 1, 0.55);
  const strike = ease(f, L(scene, 3, 0.4), 12);
  const g1 = ease(f, L(scene, 4, 0.2), 12);
  const r1 = ease(f, L(scene, 4, 0.7), 12);
  // stick (B)
  const sO = win(f, L(scene, 5, 0.05), L(scene, 7, 0.0));
  const bx1 = 200, bx2 = 1720, pw = (bx2 - bx1) / 5;
  const cutO = ease(f, L(scene, 6, 0.1), 10);
  // true picture
  const tpO = win(f, L(scene, 7, 0.0), L(scene, 8, 0.0));
  const PW = 270, TW = 50;
  const piecex = (k: number) => 200 + k * (PW + TW);
  const tile = (k: number) => piecex(k) - TW / 2;
  const tArc = [0.3, 0.5, 0.7].map((t) => L(scene, 7, t));
  // C
  const cO = ease(f, L(scene, 8, 0), 10);
  return (
    <>
      <div style={{ opacity: lineO }}>
        <Stage>
          <line x1={JX[0]} y1={LY} x2={JX[4] + 60} y2={LY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, 0, 10)} />
          {JX.map((x, i) => i < 1 || f >= (tj[i - 1] ?? 0) ? <circle key={i} cx={x} cy={LY} r={14} fill={i === 4 && f >= tj[3] ? RED : C.ink} opacity={i === 0 ? 1 : ease(f, (tj[i - 1] ?? 0) + 8, 8)} /> : null)}
          {range(4).map((i) => <Arc key={i} x1={JX[i]} x2={JX[i + 1]} y={LY - 14} start={tj[i]} lift={62} sw={9} color={i === 0 && strike > 0 ? RED : AMB} o={i === 0 ? 1 - 0.4 * strike : 1} />)}
          {strike > 0 && <g stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={strike}><line x1={JX[0] + 120} y1={LY - 95} x2={JX[1] - 120} y2={LY - 40} /><line x1={JX[1] - 120} y1={LY - 95} x2={JX[0] + 120} y2={LY - 40} /></g>}
          {g1 > 0 && <path d={`M ${JX[1]} 600 L ${JX[1]} 620 L ${JX[1] + (JX[4] - JX[1]) * g1} 620 L ${JX[1] + (JX[4] - JX[1]) * g1} 600`} fill="none" stroke={OK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
          {r1 > 0 && <path d={`M ${JX[1]} 790 L ${JX[1]} 810 L ${JX[1] + (JX[3] - JX[1]) * r1} 810 L ${JX[1] + (JX[3] - JX[1]) * r1} 790`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
        </Stage>
        {range(4).map((i) => (
          <div key={i} style={{ position: 'absolute', left: (JX[i] + JX[i + 1]) / 2, top: 200, transform: 'translate(-50%,-50%)', opacity: i === 0 ? (f < tFull ? ease(f, tj[0] + 6, 8) : 1) : ease(f, tj[i] + 8, 8) }}>
            {i === 0 && f < tFull ? <span style={{ fontSize: 48, fontWeight: 800, color: AMB }}>1 gap + 1</span> : (i === 0 ? <Tex tex="\dfrac{26}{5}+1=\dfrac{31}{5}" size={52} color={AMB} /> : <Tex tex="+\dfrac{31}{5}" size={52} color={AMB} />)}
          </div>
        ))}
        {[1, 2, 3, 4].map((i) => (
          <Tc key={i} x={JX[i]} y={480} tex={VAL[i]} size={56} o={i === 1 ? ease(f, tFull, 10) : ease(f, tj[i - 1] + 10, 10)} color={i === 4 ? RED : C.ink} />
        ))}
        <Tc x={JX[0]} y={480} tex="0" size={56} o={ease(f, 4, 8)} />
        {[1, 2, 3, 4].map((i) => <Tt key={i} x={JX[i]} y={580} size={44} color={C.muted} o={ease(f, tj[i - 1] + 14, 8)}>{ROLE[i]}</Tt>)}
        <Chip x={JX[4] + 140} y={480} start={L(scene, 2, 0.8)} color={RED} size={48}>E</Chip>
        <Chip x={960} y={680} start={L(scene, 3, 0.3)} end={L(scene, 4, 0.1)} color={RED} size={46}>E forgets: the first jump is the smallest</Chip>
        <Tc x={JX[1] + (JX[4] - JX[1]) / 2} y={700} tex="\text{3 jumps}=\dfrac{93}{5}" size={52} color={OK} o={g1} />
        <Tt x={JX[3] + 330} y={800} size={48} color={RED} o={r1}>A: 62/5 = 2 jumps</Tt>
      </div>
      {/* B: the stick */}
      {sO > 0 && (
        <div style={{ opacity: sO }}>
          <Stage>
            <rect x={bx1} y={LY - 30} width={bx2 - bx1} height={60} rx={14} fill="rgba(60,131,246,0.28)" stroke={BLU} strokeWidth={6} />
            {range(4).map((k) => <line key={k} x1={bx1 + pw * (k + 1)} y1={LY - 30} x2={bx1 + pw * (k + 1)} y2={LY + 30} stroke={BLU} strokeWidth={6} opacity={cutO} />)}
            <text x={bx1} y={LY + 80} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={C.muted}>1</text>
            <text x={bx2} y={LY + 80} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={C.muted}>30</text>
            {cutO > 0 && <path d={`M ${bx1} 590 L ${bx1} 610 L ${bx1 + 3 * pw} 610 L ${bx1 + 3 * pw} 590`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, L(scene, 6, 0.55), 10)} />}
          </Stage>
          <Tt x={960} y={280} size={52} color={BLU} o={ease(f, L(scene, 5, 0.4), 10)}>29 long</Tt>
          {range(5).map((k) => <Tc key={k} x={bx1 + pw * (k + 0.5)} y={495} tex="\dfrac{29}{5}" size={52} color={BLU} o={cutO} />)}
          <Tc x={bx1 + 1.5 * pw} y={715} tex="3 \times \dfrac{29}{5} = \dfrac{87}{5}" size={64} color={RED} o={ease(f, L(scene, 6, 0.6), 10)} />
          <Chip x={bx1 + 3 * pw + 110} y={715} start={L(scene, 6, 0.75)} color={RED} size={48}>B</Chip>
        </div>
      )}
      {/* the true picture */}
      {tpO > 0 && (
        <div style={{ opacity: tpO }}>
          <Stage>
            {range(5).map((k) => <rect key={k} x={piecex(k) - (k === 0 ? 0 : 0)} y={LY - 30} width={PW} height={60} rx={14} fill={k === 0 || k === 4 ? 'rgba(123,97,255,0.12)' : 'rgba(123,97,255,0.3)'} stroke={PUR} strokeWidth={6} opacity={k === 0 || k === 4 ? 0.5 : 1} />)}
            {range(4).map((k) => <rect key={'t' + k} x={piecex(k) + PW + 0} y={LY - 30} width={TW} height={60} rx={12} fill={G} />)}
            {[0, 1, 2].map((k) => <Arc key={k} x1={piecex(k) + PW + TW / 2} x2={piecex(k + 1) + PW + TW / 2} y={LY - 40} start={tArc[k]} lift={44} sw={8} label="+1" labelSize={46} />)}
          </Stage>
          {range(5).map((k) => <Tc key={k} x={piecex(k) + PW / 2} y={500} tex="\dfrac{26}{5}" size={52} color={PUR} o={(k === 0 || k === 4 ? 0.5 : 1) * ease(f, L(scene, 7, 0.1), 10)} />)}
          <Tt x={960} y={640} size={50} color={AMB} o={ease(f, L(scene, 7, 0.75), 10)}>the 3 steps sit in the middle pieces only</Tt>
        </div>
      )}
      {/* C */}
      {cO > 0 && (
        <div style={{ opacity: cO }}>
          <Stage>
            <NumRow pick={[4, 26]} tilesAt={[0, 0]} />
            <rect x={sx(5) - 30} y={LY - 46} width={sx(25) - sx(5) + 60} height={92} rx={18} fill="rgba(239,67,67,0.08)" stroke={RED} strokeWidth={6} strokeDasharray="16 10" opacity={ease(f, L(scene, 8, 0.5), 12)} />
            {range(22).map((k) => <Arc key={k} x1={sx(4 + k)} x2={sx(5 + k)} y={LY + 30} start={L(scene, 9, 0.12 + 0.02 * k) * 1} dir={1} lift={22} sw={5} color={OK} />)}
          </Stage>
          <Tt x={sx(15)} y={500} size={54} color={RED} o={ease(f, L(scene, 8, 0.55), 10)}>21 in between</Tt>
          <Chip x={1650} y={500} start={L(scene, 8, 0.7)} color={RED} size={48}>C: 88/5</Chip>
          <Tc x={560} y={660} tex="2 + \dfrac{78}{5} = \dfrac{88}{5}" size={64} color={RED} o={ease(f, L(scene, 8, 0.8), 10)} />
          <Tc x={1400} y={660} tex="26 - 4 = 22" size={72} color={OK} o={ease(f, L(scene, 9, 0.55), 10)} />
        </div>
      )}
    </>
  );
};

// ============================================================ variant
const VX = (i: number) => 200 + (i - 1) * 80;
const VPICK = [5, 11, 17];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={960} y={210} w={1500} start={0} color={PUR} size={56}>
      <span>3 different numbers are chosen from 1 to 20.<br />Expected largest − smallest?</span>
    </Card>
    <Stage>
      <NumRow pick={VPICK} y={470} n={20} xs={VX} dr={15} ts={56} q build={[L(scene, 0, 0.3), L(scene, 0, 0.7)]} tilesAt={VPICK.map((_, k) => L(scene, 1, 0.1 + 0.15 * k))} />
    </Stage>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={640} y={190} w={1100} start={-99} color={PUR} size={44}>3 different numbers are chosen from 1 to 20.<br />Expected largest − smallest?</Card>
    <Stage>
      <NumRow pick={VPICK} y={520} n={20} xs={(i) => 130 + (i - 1) * 56} dr={12} ts={46} q tilesAt={VPICK.map(() => -99)} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hot = ease(f, L(scene, 2, 0.1), 10);
  const BXV = (p: number) => 330 + p * 420;
  return (
    <>
      <Stage>
        <NumRow pick={VPICK} y={180} n={20} xs={VX} dr={15} ts={56} q tilesAt={VPICK.map(() => -99)} />
        {[0, 1].map((k) => <Arc key={k} x1={BXV(k) + 210} x2={BXV(k + 1) + 210} y={470} start={L(scene, 2, 0.45 + 0.25 * k)} lift={44} label="+1" labelSize={52} />)}
      </Stage>
      <Tt x={960} y={310} size={56} color={PUR} o={ease(f, L(scene, 0, 0.2), 10)}>17 left over → 4 gaps</Tt>
      {range(4).map((p) => (
        <GapBox key={p} x={BXV(p)} y={570} w={300} h={170} tex={f >= L(scene, 1, 0.3) ? '\\dfrac{17}{4}' : undefined} num={undefined} hot={hot > 0.5 && (p === 1 || p === 2)} o={ease(f, L(scene, 0, 0.35 + 0.1 * p), 10)} />
      ))}
      <Tc x={470} y={770} tex="2 \times \dfrac{17}{4} = \dfrac{17}{2}" size={64} o={ease(f, L(scene, 3, 0.2), 10)} />
      <Tc x={1150} y={770} tex="\dfrac{17}{2} + 2 = \dfrac{21}{2}" size={64} o={ease(f, L(scene, 3, 0.55), 10)} />
      {f >= L(scene, 3, 0.75) && (
        <>
          <div style={{ position: 'absolute', left: 1580, top: 700, display: 'flex', alignItems: 'center', background: OK, color: '#fff', borderRadius: 32, padding: '10px 34px', transform: `scale(${pop(f, L(scene, 3, 0.75))})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="\dfrac{21}{2}" size={56} color="#fff" />
          </div>
          <Sequence from={L(scene, 3, 0.9)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
        </>
      )}
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={960} y={300} w={1700} start={L(scene, 0, 0.1)} color={PUR} size={54}>Random picks → the leftover numbers form gaps of equal average size</Card>
    <Card x={960} y={540} w={1700} start={L(scene, 1, 0.1)} color={G} size={54}>Add the gaps you cross + the steps</Card>
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);

// ============================================================ sheet
const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-gaps': SolGaps, 'sol1-equal': SolEqual, 'sol1-add': SolAdd, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ============================================================ thumb
export const Thumb: React.FC = () => {
  const px = (i: number) => 24 + (i - 1) * 21.4, y = 230;
  const q = [4, 9, 17, 26];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Biggest</span>, <span key="b" style={{ fontSize: 84, whiteSpace: 'nowrap' }}><span style={{ color: PUR }}>−</span>Smallest?</span>]}>
      <svg width={670} height={500} viewBox="0 0 670 500">
        {range(30).map((j) => !q.includes(j + 1) && <circle key={j} cx={px(j + 1)} cy={y} r={8.5} fill="#b9c2cb" />)}
        {q.map((p) => (
          <g key={p}>
            <rect x={px(p) - 25} y={y - 25} width={50} height={50} rx={11} fill={G} />
            <text x={px(p)} y={y + 3} textAnchor="middle" dominantBaseline="central" fontSize={42} fontWeight={900} fill="#fff">?</text>
          </g>
        ))}
        <g stroke={PUR} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1={px(4) + 6} y1={y + 85} x2={px(26) - 6} y2={y + 85} />
          <path d={`M ${px(4) + 40} ${y + 55} L ${px(4) + 6} ${y + 85} L ${px(4) + 40} ${y + 115}`} />
          <path d={`M ${px(26) - 40} ${y + 55} L ${px(26) - 6} ${y + 85} L ${px(26) - 40} ${y + 115}`} />
        </g>
        <text x={(px(4) + px(26)) / 2} y={y + 190} textAnchor="middle" dominantBaseline="central" fontSize={150} fontWeight={900} fill={RED}>?</text>
      </svg>
    </ThumbFrame>
  );
};
void [clamp, fadeUp];
