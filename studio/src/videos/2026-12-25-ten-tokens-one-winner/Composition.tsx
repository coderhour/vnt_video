import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-ten-tokens-one-winner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ANA = '#f59e0b';
const BEN = '#0cc281';
const CAL = '#7b61ff';
const ZOE = C.blue;
const PUR = C.violet;
const OK = C.green;
const RED = C.red;
const PC = [ANA, BEN, CAL];
const NM = ['Ana', 'Ben', 'Cal'];

const win = (f: number, a?: number, b?: number) => (a === undefined ? 1 : ease(f, a, 8)) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

/** A layer that is visible from frame `a` to frame `b` (HTML children). */
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const VisG: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};

/** Text or maths centred on (x, y) (or left-anchored at x). */
const At: React.FC<{ x: number; y: number; start?: number; out?: number; left?: boolean; children: React.ReactNode }> = ({ x, y, start = 0, out, left, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${left ? '0' : '-50%'}, -50%)`, whiteSpace: 'nowrap' }}>
      <div style={{ ...s, opacity: o }}>{children}</div>
    </div>
  );
};
const T = (s: string, size = 56, color?: string) => <Tex tex={s} size={size} color={color} />;

const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ x, y, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; w?: number; o?: number; p?: number; dash?: string }> = ({ x1, y1, x2, y2, color, w = 8, o = 1, p = 1, dash }) =>
  o <= 0 || p <= 0 ? null : <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Arr: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; p: number; w?: number }> = ({ x1, y1, x2, y2, color, p, w = 10 }) => {
  if (p <= 0) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const L = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / L, dy = (y2 - y1) / L;
  const hx = ex - dx * 30, hy = ey - dy * 30;
  return (
    <g opacity={Math.min(1, p * 4)}>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${ex} ${ey} L ${hx - dy * 16} ${hy + dx * 16} L ${hx + dy * 16} ${hy - dx * 16} Z`} fill={color} />
    </g>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 920, y, w = 940, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number; center?: boolean }> = ({ x, y, start, color, out, children, size = 44, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translate(-50%, -50%)' : undefined }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>{children}</div>
    </div>
  );
};

const Cross: React.FC<{ s?: number; color?: string }> = ({ s = 56, color = RED }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={color} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; color?: string }> = ({ s = 56, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const CH = ['\\dfrac{1}{5}', '\\dfrac{9}{38}', '\\dfrac{3}{10}', '\\dfrac{1}{3}', '\\dfrac{1}{2}'];
const ChoiceRow: React.FC<{ y: number; start: number; x?: number; size?: number }> = ({ y, start, x = 120, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: C.card, borderRadius: 18, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.6, fontSize: size * 0.7, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

// ---------- players, tokens, table ----------
const Face: React.FC<{ x: number; y: number; r: number; color: string; o?: number; glow?: number }> = ({ x, y, r, color, o = 1, glow = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {glow > 0 && <circle cx={x} cy={y} r={r + 18} fill={color} opacity={0.28 * glow} />}
      <circle cx={x} cy={y} r={r} fill={color} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <circle cx={x + s * r * 0.36} cy={y - r * 0.12} r={r * 0.2} fill="#fff" />
          <circle cx={x + s * r * 0.36} cy={y - r * 0.1} r={r * 0.1} fill={C.ink} />
        </g>
      ))}
      <path d={`M ${x - r * 0.4} ${y + r * 0.28} Q ${x} ${y + r * 0.7} ${x + r * 0.4} ${y + r * 0.28}`} fill="none" stroke="#fff" strokeWidth={r * 0.11} strokeLinecap="round" />
    </g>
  );

const Tok: React.FC<{ x: number; y: number; color: string; o?: number }> = ({ x, y, color, o = 1 }) => (
  <g opacity={o}>
    <rect x={x - 55} y={y} width={110} height={44} rx={16} fill={color} stroke="rgba(0,0,0,0.18)" strokeWidth={3} />
    <rect x={x - 38} y={y + 8} width={76} height={9} rx={4.5} fill="#fff" opacity={0.35} />
  </g>
);
const topY = (k: number) => 760 - 44 - 50 * k; // y of the k-th token (0 = bottom)

type Tri = [number, number, number];
type Slide = { from: number; to: number; p: number };
/** The table: players at x 400 / 960 / 1520 (`gap` 560), face y 300, token stacks up from y 760. Scaled by `s` around its middle. */
const Table: React.FC<{ n: Tri; cx?: number; s?: number; ty?: number; gap?: number; fo?: Tri; glow?: Tri; sl?: Slide; lab?: number; faceR?: number; names?: boolean; bigBen?: boolean }> = ({
  n, cx = 960, s = 1, ty = 0, gap = 560, fo = [1, 1, 1], glow = [0, 0, 0], sl, lab = 50, faceR = 90, names = true, bigBen,
}) => {
  const xs = [960 - gap, 960, 960 + gap];
  const m: Tri = [...n];
  let fly: { x: number; y: number } | null = null;
  if (sl && sl.p >= 1) { m[sl.from] -= 1; m[sl.to] += 1; }
  else if (sl && sl.p > 0) {
    m[sl.from] -= 1;
    const e = ease(sl.p * 40, 0, 40);
    fly = {
      x: xs[sl.from] + (xs[sl.to] - xs[sl.from]) * e,
      y: topY(n[sl.from] - 1) + (topY(n[sl.to]) - topY(n[sl.from] - 1)) * e - 170 * Math.sin(Math.PI * e),
    };
  }
  const shown: Tri = sl && sl.p > 0.5 ? m : n;
  return (
    <g transform={`translate(${cx - 960 * s} ${ty}) scale(${s})`}>
      {xs.map((x, i) => (
        <g key={i} opacity={fo[i]}>
          {glow[i] > 0 && <rect x={x - 90} y={760 - 50 * Math.max(m[i], 1) - 34} width={180} height={50 * Math.max(m[i], 1) + 70} rx={34} fill={PC[i]} opacity={0.2 * glow[i]} stroke={PC[i]} strokeWidth={6} strokeOpacity={glow[i]} />}
          <Face x={x} y={300} r={faceR} color={PC[i]} glow={glow[i]} />
          {range(m[i]).map((k) => <Tok key={k} x={x} y={topY(k)} color={PC[i]} />)}
          {names && (
            <text x={x} y={812} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={lab * (bigBen && i === 1 ? 1.3 : 1)} fill={C.ink}>
              <tspan fill={PC[i]}>{NM[i]}</tspan>
              {'  '}
              {shown[i]}
            </text>
          )}
        </g>
      ))}
      {fly && <Tok x={fly.x} y={fly.y} color={PC[sl!.from]} />}
    </g>
  );
};

// ---------- ladder ----------
const LY = (n: number) => 790 - 64 * n;
const VY = (n: number) => 760 - 110 * (n - 2);
type YF = (n: number) => number;
/** Rails x 260 / 480, rungs lo..hi, numbers at x 200. `lit` rungs glow. */
const Ladder: React.FC<{ lo?: number; hi?: number; y?: YF; start?: number; dur?: number; lit?: number[]; litO?: number; ends?: boolean }> = ({ lo = 0, hi = 10, y = LY, start = 0, dur = 30, lit = [], litO = 1, ends = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  return (
    <g>
      <line x1={260} y1={y(lo)} x2={260} y2={y(lo) + (y(hi) - y(lo)) * p} stroke="#b8bdcc" strokeWidth={9} strokeLinecap="round" />
      <line x1={480} y1={y(lo)} x2={480} y2={y(lo) + (y(hi) - y(lo)) * p} stroke="#b8bdcc" strokeWidth={9} strokeLinecap="round" />
      {range(hi - lo + 1).map((k) => {
        const n = lo + k;
        const o = ease(f, start + (k / (hi - lo)) * dur * 0.9, 8);
        const on = lit.includes(n) ? litO : 0;
        return (
          <g key={n} opacity={o}>
            {on > 0 && <rect x={236} y={y(n) - 22} width={268} height={44} rx={20} fill={BEN} opacity={0.22 * on} />}
            <line x1={260} y1={y(n)} x2={480} y2={y(n)} stroke={on > 0 ? BEN : '#b8bdcc'} strokeWidth={on > 0 ? 11 : 7} strokeLinecap="round" />
            <Lbl x={200} y={y(n)} text={`${n}`} size={48} color={on > 0 ? BEN : C.ink} />
          </g>
        );
      })}
      {ends && (
        <>
          <Lbl x={150} y={y(hi)} text="wins all" size={36} color={C.muted} anchor="end" o={ease(f, start + dur, 10)} />
          <Lbl x={150} y={y(lo)} text="out" size={36} color={C.muted} anchor="end" o={ease(f, start + dur, 10)} />
        </>
      )}
    </g>
  );
};
const LadFace: React.FC<{ n: number; y?: YF; color?: string; o?: number; dy?: number }> = ({ n, y = LY, color = BEN, o = 1, dy = 0 }) => <Face x={370} y={y(n) + dy} r={30} color={color} o={o} />;

/** Chance slot to the right of rung n (x 560). */
const Slot: React.FC<{ n: number; y?: YF; start: number; out?: number; tex?: string; q?: boolean; color?: string; size?: number }> = ({ n, y = LY, start, out, tex, q, color = C.ink, size = 50 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 560, top: y(n), transform: `translateY(-50%) scale(${0.85 + 0.15 * s})`, transformOrigin: 'left center', opacity: s, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: q ? C.muted : color }}>
      {q ? '?' : <Tex tex={tex!} size={size} color={color} />}
    </div>
  );
};

/** Vertical bracket between rungs n and n+1 at x. */
const GapBr: React.FC<{ n: number; x?: number; start: number; out?: number; color?: string; y?: YF }> = ({ n, x = 730, start, out, color = BEN, y = LY }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (p <= 0) return null;
  const a = y(n) - 6, b = y(n + 1) + 6;
  return (
    <g opacity={p}>
      <line x1={x} y1={a} x2={x} y2={b} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <line x1={x - 12} y1={a} x2={x + 12} y2={a} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <line x1={x - 12} y1={b} x2={x + 12} y2={b} stroke={color} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/** Ben on rung 3 flips: up to rung 4 or down to rung 2, each 1/2. */
const Branch: React.FC<{ x0: number; y0: number; start: number; out?: number; tag?: string; tagStart?: number; top?: string; bot?: string; mid?: string }> = ({ x0, y0, start, out, tag, tagStart = 0, top = 'rung 4', bot = 'rung 2', mid = 'rung 3' }) => {
  const f = useCurrentFrame();
  const p1 = ease(f, start + 6, 14), p2 = ease(f, start + 14, 14);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const pill = (x: number, y: number, t: string, col: string, st: number) => (
    <Chip x={x} y={y} start={st} color={col} size={44} center>{t}</Chip>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {pill(x0 + 90, y0, mid, BEN, start)}
      {pill(x0 + 420, y0 - 130, top, BEN, start + 4)}
      {pill(x0 + 420, y0 + 130, bot, BEN, start + 12)}
      <At x={x0 + 215} y={y0 - 128} start={start + 12}>{T('\\dfrac{1}{2}', 48)}</At>
      <At x={x0 + 215} y={y0 + 128} start={start + 20}>{T('\\dfrac{1}{2}', 48)}</At>
      {tag && <At x={x0 + 250} y={y0 - 230} start={tagStart}><span style={{ fontSize: 56, fontWeight: 900, color: PC[tag === 'vs Ana' ? 0 : 2] }}>{tag}</span></At>}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Arr x1={x0 + 200} y1={y0 - 22} x2={x0 + 318} y2={y0 - 104} color={C.ink} p={p1} w={8} />
        <Arr x1={x0 + 200} y1={y0 + 22} x2={x0 + 318} y2={y0 + 104} color={C.ink} p={p2} w={8} />
      </svg>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = ease(f, c(1, 0.05), 12);
  const CX = [780, 1140];
  return (
    <>
      <At x={960} y={150} start={c(0, 0.5)} out={c(1, 0)}>
        <div style={{ background: PUR, color: '#fff', borderRadius: 40, padding: '10px 54px', fontSize: 84, fontWeight: 900 }}>10 tokens</div>
      </At>
      {['above', 'below'].map((t, i) => (
        <Card key={t} x={CX[i] - 160} y={72} w={320} start={c(1, 0.15 + 0.1 * i)} size={56}>
          <div style={{ textAlign: 'center', fontWeight: 900 }}>{t}</div>
        </Card>
      ))}
      <At x={960} y={252} start={c(1, 0.5)}>
        <span style={{ fontSize: 76, fontWeight: 900, color: PUR }}>1 in 3</span>
      </At>
      <Stage>
        <Table n={[2, 3, 5]} s={0.78} ty={150} glow={[0, g, 0]} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={100} w={1120} start={4} size={42}>
        Ana, Ben and Cal have <Mark on={c(0, 0.3)}>2, 3 and 5 tokens</Mark>. In each round, <Mark on={c(1, 0.15)}>two of the players who still have tokens are chosen at random</Mark>. They flip a{' '}
        <Mark on={c(1, 0.6)}>fair coin</Mark>, and the loser of the flip <Mark on={c(2, 0.1)}>gives one token to the winner</Mark>. A player with <Mark on={c(2, 0.6)}>no tokens is out</Mark>. The game ends when one player has{' '}
        <Mark on={c(3, 0.1)}>all 10 tokens</Mark>. What is the probability that <Mark on={c(3, 0.6)}>Ben ends</Mark> with all 10 tokens?
      </Card>
      <ChoiceRow x={120} y={610} start={4} size={56} />
      <Stage>
        <Table n={[2, 3, 5]} cx={1560} s={0.4} ty={180} lab={64} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const fade = ease(f, c(1, 0.05), 14);
  return (
    <>
      <Chip x={680} y={480} start={c(2, 0.2)} color={OK} size={52} center>Ben 10 → wins all</Chip>
      <Chip x={1240} y={480} start={c(2, 0.7)} color={C.muted} size={52} center>Ben 0 → out</Chip>
      <Stage>
        <Table n={[2, 3, 5]} fo={[1 - 0.8 * fade, 1, 1 - 0.8 * fade]} glow={[0, fade, 0]} bigBen={fade > 0.5} />
      </Stage>
      <At x={960} y={110} start={c(1, 0.4)}><span style={{ fontSize: 80, fontWeight: 900, color: BEN }}>Ben: 3</span></At>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 124, width: 1680, textAlign: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, 6) }}>
        What is the probability that Ben ends with all 10 tokens?
      </div>
      <ChoiceRow x={528} y={200} start={10} />
      <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
    </>
  );
};

const SolLadder: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const land = ease(f, c(0, 0.72), 14);
  const sl: Slide = { from: 2, to: 0, p: lin(f, c(1, 0.35), c(1, 0.65)) };
  const lit2 = pulse(f, c(2, 0.4), c(3, 0.0)) ;
  return (
    <>
      <Vis a={c(1, 0.0)} b={c(2, 0)}>
        <Chip x={1330} y={190} start={c(1, 0.2)} color={C.muted} size={46} center>Ben not chosen: skip</Chip>
        <At x={1330} y={300} start={c(1, 0.25)}><span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>Ana and Cal flip</span></At>
      </Vis>
      <Branch x0={800} y0={560} start={c(2, 0.05)} tag={f >= c(3, 0) ? 'vs Ana' : undefined} tagStart={c(3, 0.05)} />
      {f >= c(3, 0) && <Branch x0={1340} y0={560} start={c(3, 0.35)} tag="vs Cal" tagStart={c(3, 0.4)} />}
      <Stage>
        <Ladder lit={f >= c(2, 0.3) ? [2, 3, 4] : []} litO={lit2 > 0 ? 1 : 0.6} start={4} />
        <LadFace n={3} o={land} dy={-120 * (1 - land)} />
        <VisG a={c(1, 0)} b={c(2, 0)}>
          <Table n={[2, 3, 5]} cx={1230} s={0.62} ty={290} sl={sl} glow={[0, 0, 0]} lab={46} fo={[1, 0.55, 1]} />
        </VisG>
      </Stage>
    </>
  );
};

const SolEnds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <At x={760} y={92} start={c(0, 0.15)}><span style={{ fontSize: 46, fontWeight: 900, color: C.muted }}>chance of winning</span></At>
      <Slot n={0} start={c(1, 0.12)} tex="0" color={RED} />
      <Slot n={10} start={c(1, 0.6)} tex="1" color={OK} />
      {range(9).map((k) => <Slot key={k} n={k + 1} start={c(2, 0.12 + 0.05 * k)} q />)}
      <Card x={900} y={640} w={980} start={c(1, 0.15)} size={48} border={RED}>rung 0: out, so the chance is 0</Card>
      <Card x={900} y={420} w={980} start={c(1, 0.62)} size={48} border={OK}>rung 10: already won, so the chance is 1</Card>
      <At x={1350} y={250} start={c(2, 0.2)}><span style={{ fontSize: 150, fontWeight: 900, color: PUR }}>? ? ?</span></At>
      <Stage>
        <Ladder start={0} dur={1} />
        <LadFace n={3} />
        <Ring p={pulse(f, c(1, 0.1), c(1, 0.5))} n={0} />
        <Ring p={pulse(f, c(1, 0.6), c(2, 0.0))} n={10} />
      </Stage>
    </>
  );
};
const Ring: React.FC<{ p: number; n: number }> = ({ p, n }) => (p <= 0 ? null : <circle cx={370} cy={LY(n)} r={28} fill="none" stroke={PUR} strokeWidth={8} opacity={p} />);

const SolHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const CLY = (r: number) => (r === 2 ? 640 : r === 3 ? 460 : 280);
  const drop = ease(f, c(2, 0.55), 14);
  const brk = (x: number, y0: number, y1: number, st: number, col = C.ink) => {
    const p = ease(f, st, 12);
    if (p <= 0) return null;
    return (
      <g opacity={p}>
        <line x1={x} y1={y0} x2={x} y2={y0 + (y1 - y0) * p} stroke={col} strokeWidth={9} strokeLinecap="round" />
        <line x1={x - 14} y1={y0} x2={x + 14} y2={y0} stroke={col} strokeWidth={9} strokeLinecap="round" />
        <line x1={x - 14} y1={y0 + (y1 - y0) * p} x2={x + 14} y2={y0 + (y1 - y0) * p} stroke={col} strokeWidth={9} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <>
      <Card x={760} y={96} w={1100} start={c(1, 0.1)} size={44} border={BEN}>chance on 3 = average of the chances on 2 and 4</Card>
      <Vis b={c(2, 0)}><Branch x0={830} y0={560} start={c(0, 0.3)} /></Vis>
      {range(3).map((i) => <Slot key={i} n={i + 2} start={4} q />)}
      <Vis a={c(2, 0.0)}>
        {[2, 4, 3].map((r) => (
          <At key={r} x={1215} y={CLY(r)} left start={r === 3 ? c(2, 0.55) : c(2, 0.15 + (r === 4 ? 0.15 : 0))}>
            <span style={{ fontSize: 50, fontWeight: 900, color: BEN }}>rung {r}</span>
          </At>
        ))}
        <Chip x={1650} y={460} start={c(3, 0.4)} color={BEN} size={48} center>same step</Chip>
      </Vis>
      <Stage>
        <Ladder lit={[2, 3, 4]} start={0} dur={1} />
        <LadFace n={3} />
        <VisG a={c(2, 0)}>
          <line x1={1150} y1={250} x2={1150} y2={670} stroke="#b8bdcc" strokeWidth={9} strokeLinecap="round" />
          {[2, 4].map((r, i) => <circle key={r} cx={1150} cy={CLY(r)} r={26 * ease(f, c(2, 0.15 + 0.15 * i), 8)} fill={BEN} />)}
          <circle cx={1150} cy={CLY(3) - 200 * (1 - drop)} r={26 * drop} fill={PUR} opacity={drop} />
          {brk(1090, 640, 460, c(3, 0.1), C.ink)}
          {brk(1090, 460, 280, c(3, 0.2), C.ink)}
          {brk(1410, 640, 460, c(3, 0.35), BEN)}
          {brk(1410, 460, 280, c(3, 0.45), BEN)}
        </VisG>
        {range(10).map((n) => <GapBr key={n} n={n} x={730} start={c(4, 0.1 + 0.07 * n)} />)}
      </Stage>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ben = (n: number) => f >= c(2, 0.2 + 0.18 * (n - 1));
  const FR = ['1/10', '2/10', '3/10'];
  return (
    <>
      {range(10).map((n) => (
        <At key={n} x={795} y={(LY(n) + LY(n + 1)) / 2} start={c(0, 0.05 + 0.08 * n)} out={c(1, 0.05)}>
          <span style={{ fontSize: 46, fontWeight: 900, color: BEN }}>{n + 1}</span>
        </At>
      ))}
      {range(10).map((n) => (
        <At key={n} x={820} y={(LY(n) + LY(n + 1)) / 2} start={c(1, 0.45 + 0.05 * n)} left>
          <span style={{ fontSize: 48, fontWeight: 900, color: BEN }}>+1/10</span>
        </At>
      ))}
      <At x={1000} y={450} start={c(0, 0.6)} out={c(1, 0.05)} left><span style={{ fontSize: 56, fontWeight: 900 }}>from 0 to 1</span></At>
      <At x={1220} y={150} start={c(1, 0.2)}>{T('1 \\div 10 = \\dfrac{1}{10}', 64)}</At>
      <Slot n={0} start={0} tex="0" color={RED} />
      <Slot n={10} start={0} tex="1" color={OK} />
      {range(9).map((k) => <Slot key={k} n={k + 1} start={0} out={k < 3 ? c(2, 0.2 + 0.18 * k) : undefined} q />)}
      {range(3).map((k) => <Slot key={k} n={k + 1} start={c(2, 0.25 + 0.18 * k)} tex={FR[k]} color={BEN} />)}
      <Badge x={1620} y={330} value="C" start={c(2, 0.85)} />
      <Chime start={Math.max(0, c(3, 0) - 6)} />
      <At x={1400} y={560} start={c(3, 0.15)}>{T('\\dfrac{3}{10} = \\dfrac{9}{30} \\;<\\; \\dfrac{1}{3} = \\dfrac{10}{30}', 56)}</At>
      <Vis a={c(3, 0.55)}>
        <Card x={1000} y={700} w={880} start={c(3, 0.55)} size={48} border={OK}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 16, fontWeight: 900 }}>below <Tick s={52} /></span>
        </Card>
      </Vis>
      <Stage>
        <Ladder start={0} dur={1} />
        <LadFace n={3} />
        <VisG a={c(0, 0)} b={c(1, 0.05)}>{range(10).map((n) => <GapBr key={n} n={n} start={c(0, 0.05 + 0.08 * n)} x={730} />)}</VisG>
        <VisG a={c(1, 0.05)}>{range(10).map((n) => <GapBr key={n} n={n} start={0} x={730} color={ben(n + 1) && n < 3 ? OK : BEN} />)}</VisG>
      </Stage>
    </>
  );
};

// ---------- solution 2: the average ----------
const Dot: React.FC<{ x: number; y: number; t: string; color?: string; start: number; out?: number; r?: number; size?: number }> = ({ x, y, t, color = BEN, start, out, r = 46, size = 56 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (p <= 0) return null;
  return (
    <g opacity={Math.min(1, p)}>
      <circle cx={x} cy={y} r={r * p} fill={color} />
      <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill="#fff">{t}</text>
    </g>
  );
};

const ROWS = [['3', '4', '5', '…', '10'], ['3', '2', '1', '…', '0'], ['3', '2', '3', '…', '0'], ['3', '4', '3', '…', '10']];
const TR: [number, number][] = [[300, 460], [620, 600], [620, 320], [940, 670], [940, 530], [940, 390], [940, 250]];

const Sol2Avg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const edge = (a: number, b: number, st: number, lab?: boolean) => {
    const [x1, y1] = TR[a], [x2, y2] = TR[b];
    const p = ease(f, st, 12);
    const L = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    return (
      <g key={`${a}${b}`}>
        <Seg x1={x1 + ux * 48} y1={y1 + uy * 48} x2={x2 - ux * 48} y2={y2 - uy * 48} color="#9aa1b3" w={7} p={p} />
        {lab && p > 0.6 && <Lbl x={(x1 + x2) / 2 - uy * 34} y={(y1 + y2) / 2 + ux * 34} text="1/2" size={48} color={C.muted} o={p} />}
      </g>
    );
  };
  const flat = ease(f, c(4, 0.35), 16);
  return (
    <>
      <Vis b={c(1, 0)}>
        {ROWS.map((row, r) => (
          <div key={r} style={{ position: 'absolute', left: 120, top: 120 + r * 130, display: 'flex', gap: 14, ...fadeUp(f, c(0, 0.45 + 0.1 * r)) }}>
            {row.map((t, i) => (
              <div key={i} style={{ width: 92, height: 92, borderRadius: 46, background: t === '…' ? 'transparent' : BEN, color: t === '…' ? C.muted : '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
            ))}
          </div>
        ))}
        <At x={1260} y={400} start={c(0, 0.75)}><span style={{ fontSize: 96, fontWeight: 900, color: PUR }}>average tokens?</span></At>
      </Vis>
      <At x={1330} y={190} start={c(1, 0.55)}>{T('(2 + 4) \\div 2 = 3', 64)}</At>
      <At x={1330} y={330} start={c(3, 0.15)}>{T('1 + 3 + 3 + 5 = 12', 64)}</At>
      <At x={1330} y={450} start={c(3, 0.6)}>{T('12 \\div 4 = 3', 64, BEN)}</At>
      <At x={1480} y={640} start={c(4, 0.4)}><span style={{ fontSize: 64, fontWeight: 900, color: BEN }}>average = 3</span></At>
      <Chip x={1480} y={790} start={c(4, 0.7)} color={C.muted} size={44} center>not chosen: no change</Chip>
      <Stage>
        <VisG a={c(1, 0.0)}>
          {edge(0, 1, c(1, 0.4), true)}
          {edge(0, 2, c(1, 0.4), true)}
          {edge(1, 3, c(2, 0.2), true)}
          {edge(1, 4, c(2, 0.2), true)}
          {edge(2, 5, c(2, 0.3), true)}
          {edge(2, 6, c(2, 0.3), true)}
          <Dot x={300} y={460} t="3" start={c(1, 0.2)} />
          <Dot x={620} y={600} t="2" start={c(1, 0.5)} />
          <Dot x={620} y={320} t="4" start={c(1, 0.5)} />
          <Dot x={940} y={670} t="1" start={c(2, 0.4)} />
          <Dot x={940} y={530} t="3" start={c(2, 0.4)} />
          <Dot x={940} y={390} t="3" start={c(2, 0.5)} />
          <Dot x={940} y={250} t="5" start={c(2, 0.5)} />
        </VisG>
        <Seg x1={1120} y1={730} x2={1840} y2={730} color={BEN} w={12} p={flat} />
        <Arr x1={1700} y1={730} x2={1850} y2={730} color={BEN} p={flat} w={12} />
      </Stage>
    </>
  );
};

const Sol2End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const box = (y: number, label: string, st: number, col: string) => (
    <Chip x={1090} y={y} start={st} color={col} size={56} center>{label}</Chip>
  );
  return (
    <>
      <Vis b={c(3, 0)}>
        <At x={440} y={230} start={4}><span style={{ fontSize: 60, fontWeight: 900, color: BEN }}>average = 3</span></At>
        {box(180, '10 tokens', c(0, 0.5), BEN)}
        {box(340, '0 tokens', c(0, 0.75), C.muted)}
        <At x={1330} y={180} start={c(1, 0.3)} left><span style={{ fontSize: 76, fontWeight: 900, color: PUR }}>p</span></At>
        <At x={1330} y={340} start={c(1, 0.5)} left>{T('1 - p', 76, PUR)}</At>
        <At x={960} y={530} start={c(1, 0.7)}>{T('10 \\times p + 0 \\times (1 - p) = 10p', 68)}</At>
        <At x={560} y={700} start={c(2, 0.35)}>{T('10p = 3', 80)}</At>
        <At x={1180} y={700} start={c(2, 0.7)}>{T('p = \\dfrac{3}{10}', 84, OK)}</At>
        <At x={1560} y={700} start={c(2, 0.9)}><Tick s={96} /></At>
      </Vis>
      <Chime start={Math.max(0, c(3, 0) - 6)} />
      <Vis a={c(3, 0.1)}>
        <Card x={170} y={130} w={720} start={c(3, 0.15)} size={50} border={BEN}><b>Ladder</b>: see every step</Card>
        <Card x={1030} y={130} w={720} start={c(3, 0.55)} size={50} border={PUR}><b>Average</b>: be quick</Card>
      </Vis>
      <Stage>
        <VisG b={c(3, 0)}>
          <Seg x1={120} y1={300} x2={760} y2={300} color={BEN} w={12} p={ease(f, 4, 20)} />
          <Seg x1={760} y1={300} x2={900} y2={180} color={BEN} w={8} p={ease(f, c(0, 0.4), 12)} o={0.7} />
          <Seg x1={760} y1={300} x2={900} y2={340} color={BEN} w={8} p={ease(f, c(0, 0.65), 12)} o={0.7} />
        </VisG>
        <VisG a={c(3, 0.1)}>
          <Ladder lo={0} hi={4} y={(n) => 800 - 100 * n} start={c(3, 0.2)} dur={20} ends={false} />
          <Seg x1={1200} y1={560} x2={1700} y2={560} color={PUR} w={12} p={ease(f, c(3, 0.6), 20)} />
        </VisG>
      </Stage>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gA = pulse(f, c(0, 0.1), c(1, 0.0));
  const gE = pulse(f, c(1, 0.1), c(2, 0.0));
  return (
    <>
      <Vis b={c(3, 0)}>
        <Card x={820} y={140} w={1040} start={c(0, 0.15)} size={56} border={RED}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 20 }}><b>A</b>{T('\\dfrac{1}{5} = \\dfrac{2}{10}', 60)}<span style={{ color: ANA, fontWeight: 900 }}>Ana</span></span>
        </Card>
        <Card x={820} y={340} w={1040} start={c(1, 0.15)} size={56} border={RED}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 20 }}><b>E</b>{T('\\dfrac{1}{2} = \\dfrac{5}{10}', 60)}<span style={{ color: CAL, fontWeight: 900 }}>Cal</span></span>
        </Card>
        <Card x={820} y={540} w={1040} start={c(2, 0.2)} size={56} border={RED}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 20, fontWeight: 900 }}>fair coin → 50–50? <Cross s={60} /></span>
        </Card>
      </Vis>
      <Vis b={c(3, 0)}>
        <Stage><Table n={[2, 3, 5]} cx={440} s={0.42} ty={230} lab={72} glow={[gA, 0, gE]} /></Stage>
      </Vis>
      <Vis a={c(3, 0)} b={c(4, 0)}>
        <At x={880} y={374} start={c(3, 0.45)} left><span style={{ fontSize: 60, fontWeight: 900, color: RED }}>7 up</span></At>
        <At x={880} y={694} start={c(3, 0.6)} left><span style={{ fontSize: 60, fontWeight: 900, color: RED }}>3 down</span></At>
        <Stage>
          <Ladder start={c(3, 0.0)} dur={12} lit={[3]} />
          <LadFace n={3} />
          {[[150, 598, 'up'], [598, 790, 'down']].map(([y0, y1, k], i) => {
            const p = ease(f, c(3, 0.45 + 0.15 * i), 14);
            return (
              <g key={k as string} opacity={p}>
                <line x1={800} y1={y0 as number} x2={800} y2={y1 as number} stroke={RED} strokeWidth={9} strokeLinecap="round" />
                <line x1={786} y1={y0 as number} x2={814} y2={y0 as number} stroke={RED} strokeWidth={9} strokeLinecap="round" />
                <line x1={786} y1={y1 as number} x2={814} y2={y1 as number} stroke={RED} strokeWidth={9} strokeLinecap="round" />
              </g>
            );
          })}
        </Stage>
      </Vis>
      <Vis a={c(4, 0)} b={c(6, 0)}>
        {[0, 1, 2].map((i) => (
          <Card key={i} x={[400, 960, 1520][i] - 200} y={340} w={400} start={c(4, 0.15 + 0.12 * i)} size={56} border={RED}>
            <div style={{ textAlign: 'center' }}>{T('\\dfrac{1}{3}', 76)}</div>
          </Card>
        ))}
        <Stage>{[0, 1, 2].map((i) => <Face key={i} x={[400, 960, 1520][i]} y={200} r={70} color={PC[i]} glow={i === 0 ? pulse(f, c(5, 0.1), c(6, 0)) : 0} />)}</Stage>
        <Chip x={400} y={620} start={c(5, 0.15)} color={ANA} size={50} center>Ana starts with 2</Chip>
        <At x={880} y={745} start={c(5, 0.5)}>{T('10 \\times \\dfrac{1}{3} = 3\\tfrac{1}{3}', 80)}</At>
        <Chip x={1490} y={745} start={c(5, 0.9)} color={RED} size={56} center>more than 2</Chip>
      </Vis>
      <Vis a={c(6, 0)}>
        <At x={960} y={220} start={c(6, 0.35)}>{T('\\dfrac{3^2}{2^2 + 3^2 + 5^2} = \\dfrac{9}{4 + 9 + 25} = \\dfrac{9}{38}', 68)}</At>
        <At x={960} y={470} start={c(7, 0.15)}>{T('10 \\times \\dfrac{9}{38} = \\dfrac{90}{38}', 68)}</At>
        <At x={960} y={680} start={c(7, 0.6)}>{T('\\dfrac{90}{38} < \\dfrac{114}{38} = 3', 68, RED)}</At>
      </Vis>
    </>
  );
};

// ---------- variant ----------
const VTEXT = 'Zoe has 4 tokens. On each fair flip, she wins one token or loses one token. She stops when she has 7 tokens, or when she is down to 2 tokens. What is the probability that she stops with 7 tokens?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={110} w={1060} start={4} size={46}>
        Zoe has 4 tokens. On each fair flip, she wins one token or loses one token. She stops when she has <Mark on={c(1, 0.3)}>7 tokens</Mark>, or when she is down to <Mark on={c(1, 0.6)}>2 tokens</Mark>.{' '}
        What is the probability that she stops with 7 tokens?
      </Card>
      <Chip x={300} y={640} start={c(1, 0.4)} color={PUR} size={52} center>stops at 7</Chip>
      <Chip x={760} y={640} start={c(1, 0.7)} color={PUR} size={52} center>stops at 2</Chip>
      <Stage>
        <g opacity={ease(f, 8, 12)}>
          <Face x={1500} y={300} r={90} color={ZOE} />
          {range(4).map((k) => <Tok key={k} x={1500} y={topY(k)} color={ZOE} />)}
          <text x={1500} y={812} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={C.ink}><tspan fill={ZOE}>Zoe</tspan>{'  4'}</text>
        </g>
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  return (
    <>
      <Card x={120} y={120} w={1680} start={4} size={44}>{VTEXT}</Card>
      <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
      <At x={1520} y={560} start={10}><span style={{ fontSize: 68, fontWeight: 900, color: PUR }}>draw the ladder</span></At>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gaps = [2, 3, 4, 5, 6];
  return (
    <>
      <Slot n={2} y={VY} start={c(0, 0.45)} tex="0" color={C.muted} />
      <Slot n={7} y={VY} start={c(0, 0.8)} tex="1" color={OK} />
      <Slot n={4} y={VY} start={c(2, 0.82)} tex="\dfrac{2}{5}" color={ZOE} size={52} />
      {gaps.map((n, i) => (
        <At key={n} x={730} y={(VY(n) + VY(n + 1)) / 2} start={c(1, 0.1 + 0.12 * i)}>
          <span style={{ fontSize: 52, fontWeight: 900, color: BEN }}>{i + 1}</span>
        </At>
      ))}
      <At x={1020} y={95} start={c(1, 0.55)} out={c(3, 0)} left>{T('1 \\div 5 = \\dfrac{1}{5}', 60)}</At>
      <At x={1020} y={260} start={c(2, 0.45)} out={c(2, 0.82)} left>{T('2 \\times \\dfrac{1}{5}', 60, ZOE)}</At>
      <At x={1020} y={260} start={c(2, 0.82)} out={c(3, 0)} left>{T('2 \\times \\dfrac{1}{5} = \\dfrac{2}{5}', 60, ZOE)}</At>
      <At x={1020} y={175} start={c(3, 0.45)} left>{T('\\text{stops at 7: } 7 \\times \\dfrac{2}{5} = \\dfrac{14}{5}', 60)}</At>
      <At x={1020} y={360} start={c(4, 0.1)} left>{T('\\text{stops at 2: } 1 - \\dfrac{2}{5} = \\dfrac{3}{5}', 60)}</At>
      <At x={1020} y={545} start={c(4, 0.35)} left>{T('2 \\times \\dfrac{3}{5} = \\dfrac{6}{5}', 60)}</At>
      <At x={1020} y={725} start={c(4, 0.7)} left>{T('\\dfrac{14}{5} + \\dfrac{6}{5} = \\dfrac{20}{5} = 4', 64, OK)}</At>
      <Chime start={Math.max(0, c(3, 0) - 6)} />
      <Stage>
        <Ladder lo={2} hi={7} y={VY} start={0} dur={14} ends={false} />
        <Lbl x={370} y={VY(7) - 50} text="stops" size={40} color={C.muted} o={ease(f, 20, 10)} />
        <Lbl x={370} y={VY(2) + 50} text="stops" size={40} color={C.muted} o={ease(f, 20, 10)} />
        {gaps.map((n, i) => <GapBr key={n} n={n} y={VY} x={650} start={c(1, 0.1 + 0.12 * i)} />)}
        <VisG a={c(2, 0.1)}>
          <Face x={370} y={VY(4)} r={30} color={ZOE} />
          {[2, 3].map((n, i) => <GapBr key={n} n={n} y={VY} x={650} start={c(2, 0.2 + 0.2 * i)} color={ZOE} />)}
        </VisG>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const S = 0.6;
  const X = (i: number) => 960 + (i - 1) * 560 * S;
  const sh = ['\\dfrac{2}{10}', '\\dfrac{3}{10}', '\\dfrac{5}{10}'];
  return (
    <>
      <Vis b={c(1, 0)}>
        <At x={960} y={290} start={c(0, 0.3)}><span style={{ fontSize: 80, fontWeight: 900, color: BEN }}>average never changes</span></At>
        <Stage>
          <Seg x1={300} y1={470} x2={1620} y2={470} color={BEN} w={14} p={ease(f, 4, 28)} />
        </Stage>
      </Vis>
      <Vis a={c(1, 0.0)}>
        {sh.map((t, i) => <At key={i} x={X(i)} y={590} start={c(1, 0.25 + 0.12 * i)}>{T(t, 60, PC[i])}</At>)}
        <At x={960} y={775} start={c(1, 0.75)}>{T('\\dfrac{2 + 3 + 5}{10} = 1', 52)}</At>
        <Stage><Table n={[2, 3, 5]} s={S} ty={40} names={false} /></Stage>
      </Vis>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-ladder': SolLadder,
  'sol1-ends': SolEnds,
  'sol1-halfway': SolHalf,
  'sol1-answer': SolAnswer,
  'sol2-average': Sol2Avg,
  'sol2-end': Sol2End,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "What Are / the Odds?" (neutral), the three players with their 2, 3, 5 tokens, Ben glowing with a "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What Are', <span key="h" style={{ color: RED }}>the Odds?</span>]}>
    <svg viewBox="520 80 880 800" style={{ width: '100%', height: '100%' }}>
      <Table n={[2, 3, 5]} gap={290} glow={[0, 1, 0]} lab={76} faceR={96} />
      <Lbl x={960} y={150} text="?" color={PUR} size={150} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
