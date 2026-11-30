import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-11-19-die-vs-larger-of-two';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ANN = C.primary; // Ann = green
const BEN = C.violet; // Ben = purple
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MUTED = C.muted;
const ANN_SOFT = 'rgba(12, 194, 129, 0.16)';
const BEN_SOFT = 'rgba(123, 97, 255, 0.16)';

const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// ---------- helpers ----------
const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ x, y, text, color = C.ink, size = 52, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central">
      {text}
    </text>
  );

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 52, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 600, top: y, width: 1200, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

/** A row of mixed pieces (Tex, chips, text), each fading in at its own frame. */
const Parts: React.FC<{ x: number; y: number; items: { start: number; node: React.ReactNode }[]; end?: number; gap?: number }> = ({ x, y, items, end, gap = 18 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {items.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

/** Fades a block of HTML in at `from` and out at `to`. */
const WinD: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const WinG: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <g opacity={o}>{children}</g>;
};

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.27, 0.24], [0.73, 0.24], [0.27, 0.5], [0.73, 0.5], [0.27, 0.76], [0.73, 0.76]],
};

/** A pip die with its top-left corner at (x, y), side s. face 0 = "?". */
const Die: React.FC<{ x: number; y: number; s: number; face: number; color: string; o?: number; ring?: string; ringO?: number }> = ({ x, y, s, face, color, o = 1, ring, ringO = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {ring && ringO > 0 && <rect x={x - s * 0.07} y={y - s * 0.07} width={s * 1.14} height={s * 1.14} rx={s * 0.22} fill="none" stroke={ring} strokeWidth={s * 0.06} opacity={ringO} />}
      <rect x={x} y={y} width={s} height={s} rx={s * 0.18} fill="#fff" stroke={color} strokeWidth={Math.max(5, s * 0.05)} />
      {face === 0 ? (
        <Lbl x={x + s / 2} y={y + s / 2 + s * 0.02} text="?" color={color} size={s * 0.62} />
      ) : (
        PIPS[face].map((p, i) => <circle key={i} cx={x + p[0] * s} cy={y + p[1] * s} r={s * 0.078} fill={color} />)
      )}
    </g>
  );

const Crown: React.FC<{ x: number; y: number; w: number; o?: number; color?: string }> = ({ x, y, w, o = 1, color = AMB }) => {
  const h = w * 0.62;
  return o <= 0 ? null : (
    <path d={`M ${x - w / 2} ${y + h} L ${x - w / 2} ${y + h * 0.2} L ${x - w / 4} ${y + h * 0.58} L ${x} ${y} L ${x + w / 4} ${y + h * 0.58} L ${x + w / 2} ${y + h * 0.2} L ${x + w / 2} ${y + h} Z`} fill={color} stroke="#fff" strokeWidth={4} strokeLinejoin="round" opacity={o} />
  );
};

/** Bracket under dice centred at x1..x2 (centres), at height y. */
const Bracket: React.FC<{ x1: number; x2: number; y: number; color: string; o?: number }> = ({ x1, x2, y, color, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${x1} ${y - 16} V ${y} H ${x2} V ${y - 16}`} />
      <path d={`M ${(x1 + x2) / 2} ${y} V ${y + 28}`} />
    </g>
  );

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.32} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 30 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={OK} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

// ---------- the 6x6 grid ----------
const GX = 240;
const GY = 250;
const CELL = 78;
const gcx = (c: number) => GX + CELL * (c + 0.5);
const gcy = (r: number) => GY + CELL * (r + 0.5);

/** The big grid. `fill(r, c)` gives each cell's green opacity; `ring(r, c)` an outline opacity (red). */
const BigGrid: React.FC<{ o?: number; left: string; top: string; fill?: (r: number, c: number) => number; ring?: (r: number, c: number) => number; band?: number; hi?: number; fillColor?: string }> = ({ o = 1, left, top, fill, ring, band = 0, hi = 0, fillColor = ANN }) => {
  const f = useCurrentFrame();
  void f;
  const cells = [];
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 6; c++) {
      const a = fill ? fill(r, c) : 0;
      const g = ring ? ring(r, c) : 0;
      cells.push(
        <g key={`${r}-${c}`}>
          <rect x={GX + c * CELL} y={GY + r * CELL} width={CELL} height={CELL} fill={a > 0 ? fillColor : '#fff'} fillOpacity={a > 0 ? 0.25 + 0.5 * a : 1} stroke={C.line} strokeWidth={3} />
          {g > 0 && <rect x={GX + c * CELL + 5} y={GY + r * CELL + 5} width={CELL - 10} height={CELL - 10} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="10 8" opacity={g} rx={6} />}
        </g>,
      );
    }
  return (
    <g opacity={o}>
      {cells}
      <rect x={GX} y={GY} width={CELL * 6} height={CELL * 6} fill="none" stroke={C.ink} strokeWidth={5} opacity={0.5} />
      {band > 0 && (
        <g opacity={band}>
          <rect x={GX} y={GY} width={CELL * 6} height={CELL * 3} fill={AMB} opacity={0.2} />
          <rect x={GX} y={GY} width={CELL * 3} height={CELL * 6} fill={AMB} opacity={0.2} />
        </g>
      )}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <Lbl x={GX - 36} y={gcy(i)} text={String(i + 1)} size={52} color={hi > 0 && i < 3 ? OK : C.ink} weight={hi > 0 && i < 3 ? 900 : 800} />
          <Lbl x={gcx(i)} y={GY - 32} text={String(i + 1)} size={52} color={hi > 0 && i < 3 ? OK : C.ink} weight={hi > 0 && i < 3 ? 900 : 800} />
        </g>
      ))}
      <Lbl x={GX + CELL * 3} y={GY - 88} text={top} size={44} color={BEN} />
      <g transform={`translate(${GX - 112} ${GY + CELL * 3}) rotate(-90)`}>
        <Lbl x={0} y={0} text={left} size={44} color={left.startsWith('Ann') ? ANN : BEN} />
      </g>
    </g>
  );
};

/** Mini 6x6 thumbnail with the top-left k x k square filled. */
const Mini: React.FC<{ x: number; y: number; cell: number; k: number; o?: number; pop?: number }> = ({ x, y, cell, k, o = 1, pop = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {[0, 1, 2, 3, 4, 5].flatMap((r) =>
        [0, 1, 2, 3, 4, 5].map((c) => <rect key={`${r}-${c}`} x={x + c * cell} y={y + r * cell} width={cell} height={cell} fill={r < k && c < k ? ANN : '#fff'} fillOpacity={r < k && c < k ? 0.55 : 1} stroke={C.line} strokeWidth={2} />)
      )}
      <rect x={x} y={y} width={cell * 6} height={cell * 6} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.5} />
      {pop > 0 && k > 0 && <rect x={x - 3} y={y - 3} width={cell * k + 6} height={cell * k + 6} fill="none" stroke={OK} strokeWidth={6} opacity={pop} rx={4} />}
    </g>
  );

// ---------- isometric cubes ----------
const Cubes: React.FC<{ cx: number; cy: number; u: number; n: number; layer: (k: number) => number }> = ({ cx, cy, u, n, layer }) => {
  const a = 0.866 * u;
  const b = 0.5 * u;
  const out: React.ReactNode[] = [];
  for (let s = 0; s <= 2 * (n - 1); s++)
    for (let k = 0; k < n; k++)
      for (let i = 0; i < n; i++) {
        const j = s - i;
        if (j < 0 || j >= n) continue;
        const o = layer(k);
        if (o <= 0) continue;
        const px = cx + (i - j) * a;
        const py = cy + (i + j) * b - (k + 1) * u;
        out.push(
          <g key={`${i}-${j}-${k}`} opacity={o} stroke="#fff" strokeWidth={3} strokeLinejoin="round">
            <polygon points={`${px},${py - b} ${px + a},${py} ${px},${py + b} ${px - a},${py}`} fill="#b9acff" />
            <polygon points={`${px - a},${py} ${px},${py + b} ${px},${py + b + u} ${px - a},${py + u}`} fill="#8f7aff" />
            <polygon points={`${px},${py + b} ${px + a},${py} ${px + a},${py + u} ${px},${py + b + u}`} fill="#6a4fe6" />
          </g>,
        );
      }
  return <>{out}</>;
};

// ---------- choices ----------
const CHOICES = ['\\dfrac{55}{216}', '\\dfrac{5}{12}', '\\dfrac{91}{216}', '\\dfrac{1}{2}', '\\dfrac{125}{216}'];
type Mk = { i: number; from: number; color: string; fill?: boolean; x?: boolean };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; marks?: Mk[]; o?: number }> = ({ x, y, start, pulse, size = 52, marks = [], o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: o }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * cv((f - pulse(i)) / 26, 0, 1)) : 0;
        let ring = on > 0.05 ? `0 0 0 ${5 * on}px ${BEN}` : '0 4px 14px rgba(30,40,80,0.07)';
        let bg: string = C.card;
        let fg: string = C.ink;
        let xo = 0;
        for (const m of marks) {
          if (m.i !== i) continue;
          const p = ease(f, m.from, 8);
          if (p > 0.05) {
            ring = `0 0 0 ${7 * p}px ${m.color}`;
            if (m.fill) {
              bg = m.color;
              fg = '#fff';
            }
            if (m.x) xo = p;
          }
        }
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, start(i), 10), background: bg, color: fg, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', boxShadow: ring, transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: bg === C.card ? MUTED : '#fff', fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
            {xo > 0 && (
              <svg width={44} height={44} viewBox="-22 -22 44 44" style={{ position: 'absolute', right: -14, top: -20, opacity: xo }}>
                <circle r={21} fill={RED} />
                <path d="M -9 -9 L 9 9 M 9 -9 L -9 9" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number, number] }> = ({ x, y, w, size = 46, start = 0, m = [-999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <ColMark on={m[0]} bg={ANN_SOFT}>Ann rolls one fair six-sided die.</ColMark> <ColMark on={m[1]} bg={BEN_SOFT}>Ben rolls two fair dice and keeps the larger number</ColMark>, or the shared number if they match. What is the probability that Ann's number is{' '}
      <ColMark on={m[2]} bg={C.primarySoft}>greater than</ColMark> Ben's number?
    </div>
  );
};

/** Ben's two dice + bracket; returns SVG. `a`,`b` faces; larger one glows. */
const BenPair: React.FC<{ x: number; y: number; s: number; a: number; b: number; o?: number; bracket?: number; glow?: number; gap?: number }> = ({ x, y, s, a, b, o = 1, bracket = 1, glow = 1, gap = 30 }) => {
  const x2 = x + s + gap;
  const big = a >= b ? 0 : 1;
  return (
    <g opacity={o}>
      <Die x={x} y={y} s={s} face={a} color={BEN} ring={AMB} ringO={big === 0 || a === b ? glow * bracket : 0} />
      <Die x={x2} y={y} s={s} face={b} color={BEN} ring={AMB} ringO={big === 1 || a === b ? glow * bracket : 0} />
      <Bracket x1={x + s / 2} x2={x2 + s / 2} y={y + s + 26} color={AMB} o={bracket} />
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const br = ease(f, s(0, 0.45), 12);
  const q = ease(f, s(0, 0.8), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 170, textAlign: 'center', fontSize: 84, fontWeight: 900 }}>
        <span style={{ color: ANN }}>1 die</span> vs the <span style={{ color: BEN }}>best of 2</span>
      </div>
      <Stage>
        <Die x={330} y={380} s={210} face={4} color={ANN} />
        <Lbl x={435} y={340} text="Ann" color={ANN} size={52} />
        <Lbl x={1250} y={340} text="Ben" color={BEN} size={52} />
        <BenPair x={1050} y={380} s={210} a={3} b={6} bracket={br} glow={br} gap={80} />
        <Lbl x={1250} y={690} text="keeps the larger" color={AMB} size={56} o={br} />
        <Lbl x={780} y={485} text="?" color={C.ink} size={230} o={q} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const annO = 0.35 + 0.65 * ease(f, s(0, 0.2), 10);
  const benO = 0.35 + 0.65 * ease(f, s(1, 0.2), 10);
  return (
    <>
      <QCard x={100} y={150} w={1720} start={3} m={[s(0, 0.3), s(1, 0.3), s(2, 0.45)]} />
      <ChoiceRow x={100} y={440} start={(i) => 8 + i * 2} pulse={(i) => s(2, 0.78 + i * 0.04)} />
      <Stage>
        <Die x={110} y={630} s={130} face={4} color={ANN} o={annO} />
        <BenPair x={620} y={630} s={130} a={2} b={5} o={benO} bracket={ease(f, s(1, 0.6), 10)} gap={30} />
      </Stage>
      <div style={{ position: 'absolute', left: 270, top: 650, fontSize: 46, fontWeight: 900, color: ANN, opacity: annO }}>Ann · one die</div>
      <div style={{ position: 'absolute', left: 970, top: 632, fontSize: 46, fontWeight: 900, color: BEN, lineHeight: 1.25, opacity: benO }}>
        Ben · two dice
        <br />
        <span style={{ color: AMB }}>keeps the larger</span>
      </div>
      <div style={{ position: 'absolute', left: 1500, top: 660, ...fadeUp(f, s(3, 0.1)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: BEN }}>Vantee</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const two = ease(f, s(0, 0.12), 12);
  const tie = ease(f, s(0, 0.5), 12);
  const goal = ease(f, s(1, 0.1), 12);
  return (
    <>
      <Stage>
        <Lbl x={300} y={225} text="Ann" color={ANN} size={52} />
        <Die x={195} y={290} s={210} face={4} color={ANN} />
        <Lbl x={1250} y={225} text="Ben" color={BEN} size={52} />
        <BenPair x={1050} y={290} s={210} a={4} b={2} gap={80} glow={0.35 + 0.65 * two} />
        <Lbl x={760} y={395} text="=" color={RED} size={150} o={tie} />
        <XS x={300} y={600} o={tie} s={34} />
      </Stage>
      <Chip x={1250} y={640} start={s(0, 0.14)} color={AMB} size={56} cx>
        2 tries
      </Chip>
      <div style={{ position: 'absolute', left: 80, width: 640, top: 650, textAlign: 'center', fontSize: 50, fontWeight: 900, color: RED, opacity: tie }}>a tie is not a win</div>
      <div style={{ position: 'absolute', left: 280, top: 740, width: 1360, background: C.card, border: `6px solid ${ANN}`, borderRadius: 26, padding: '10px 36px', fontSize: 52, fontWeight: 900, textAlign: 'center', opacity: goal, transform: `translateY(${(1 - goal) * 24}px)` }}>
        Ann's number &gt; Ben's larger number
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={170} w={1020} size={42} start={-30} />
    <ChoiceRow x={100} y={600} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

// ---- Solution 1 ----
const Sol1Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const c0 = s(0, 0.12);
  const cyc = f < s(0, 0.78) ? 1 + (Math.floor(Math.max(0, f - c0) / 13) % 6) : 0;
  const face = f < c0 ? 0 : cyc;
  const leftO = fadeTo(f, s(2, 0.0), 0, 10);
  const rule1 = ease(f, s(1, 0.1), 12);
  const rule2 = ease(f, s(1, 0.28), 12);
  const rule3 = ease(f, s(1, 0.42), 12);
  const ex1 = ease(f, s(1, 0.62), 10);
  const ex2 = ease(f, s(1, 0.82), 10);
  const g = ease(f, s(2, 0.0), 14);
  return (
    <>
      <WinG from={0} to={s(2, 0.0)}>
        <Stage>
          <Lbl x={260} y={250} text="Ann" color={ANN} size={52} />
          <Die x={150} y={320} s={220} face={face} color={ANN} />
        </Stage>
      </WinG>
      <div style={{ opacity: leftO }}>
        <div style={{ position: 'absolute', left: 150, top: 590, width: 400, textAlign: 'center', fontSize: 46, fontWeight: 800, color: ANN, opacity: ease(f, s(0, 0.78), 10) }}>Ann's number</div>
        <div style={{ position: 'absolute', left: 640, top: 190, fontSize: 54, fontWeight: 800, color: BEN, opacity: rule1, transform: `translateY(${(1 - rule1) * 18}px)` }}>Ben's larger number is below Ann's</div>
        <div style={{ position: 'absolute', left: 640, top: 270, fontSize: 44, fontWeight: 700, color: MUTED, opacity: rule2 }}>exactly when</div>
        <div style={{ position: 'absolute', left: 640, top: 330, fontSize: 54, fontWeight: 900, color: OK, opacity: rule3, transform: `translateY(${(1 - rule3) * 18}px)` }}>BOTH of Ben's dice are below Ann's</div>
        <Stage>
          <Die x={640} y={470} s={120} face={4} color={ANN} o={ex1} />
          <Die x={820} y={470} s={120} face={2} color={BEN} o={ex1} />
          <Die x={970} y={470} s={120} face={3} color={BEN} o={ex1} />
          <CK x={1190} y={530} o={ex1} s={36} />
          <Die x={640} y={640} s={120} face={4} color={ANN} o={ex2} />
          <Die x={820} y={640} s={120} face={2} color={BEN} o={ex2} />
          <Die x={970} y={640} s={120} face={5} color={BEN} o={ex2} />
          <XS x={1190} y={700} o={ex2} s={30} />
        </Stage>
      </div>
      <Stage>
        <BigGrid o={g} left="Ben's 1st die" top="Ben's 2nd die" />
      </Stage>
      <Parts
        x={900}
        y={360}
        gap={22}
        items={[
          { start: s(2, 0.2), node: <span style={{ fontSize: 66, fontWeight: 900, color: BEN }}>36 pairs</span> },
          { start: s(2, 0.5), node: <Tex tex="= 6 \times 6" size={76} /> },
        ]}
      />
    </>
  );
};

const GRID_EVENTS = [
  { a: 4, t: 0, fillAt: 1, slotAt: 1, k: 3 },
  { a: 1, t: 2, fillAt: 2, slotAt: 2, k: 0 },
  { a: 2, t: 2, fillAt: 2, slotAt: 2, k: 1 },
  { a: 3, t: 3, fillAt: 3, slotAt: 3, k: 2 },
  { a: 5, t: 3, fillAt: 3, slotAt: 3, k: 4 },
  { a: 6, t: 4, fillAt: 4, slotAt: 4, k: 5 },
];
const SLOT_X = (i: number) => 905 + i * 158;
const Sol1Grids: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  // [time Ann's value appears, time the square fills, time count/slot shows]
  const ev = [
    { a: 4, t: s(0, 0.0), fill: s(1, 0.2), slot: s(1, 0.82), tex: '3 \\times 3 = 9', texAt: s(1, 0.3) },
    { a: 1, t: s(2, 0.0), fill: s(2, 0.1), slot: s(2, 0.33), tex: '0', texAt: s(2, 0.3) },
    { a: 2, t: s(2, 0.4), fill: s(2, 0.62), slot: s(2, 0.85), tex: '1 \\times 1 = 1', texAt: s(2, 0.78) },
    { a: 3, t: s(3, 0.0), fill: s(3, 0.1), slot: s(3, 0.4), tex: '2 \\times 2 = 4', texAt: s(3, 0.3) },
    { a: 5, t: s(3, 0.5), fill: s(3, 0.6), slot: s(3, 0.9), tex: '4 \\times 4 = 16', texAt: s(3, 0.8) },
    { a: 6, t: s(4, 0.0), fill: s(4, 0.1), slot: s(4, 0.5), tex: '5 \\times 5 = 25', texAt: s(4, 0.4) },
  ];
  let cur = ev[0];
  for (const e of ev) if (f >= e.t) cur = e;
  const k = cur.a - 1;
  const band = ease(f, s(0, 0.5), 12) * fadeTo(f, s(1, 0.7), 0, 10);
  const hi = band;
  const fill = (r: number, c: number) => (r < k && c < k ? ease(f, cur.fill + (r + c) * 2, 8) : 0);
  const count = SLOT_COUNT;
  const sq = ease(f, s(4, 0.72), 12);
  return (
    <>
      <Stage>
        <BigGrid left="Ben's 1st die" top="Ben's 2nd die" fill={fill} band={band} hi={hi} />
        <Lbl x={955} y={225} text="Ann" color={ANN} size={50} anchor="middle" />
        <Die x={900} y={265} s={130} face={f >= ev[0].t ? cur.a : 0} color={ANN} />
        {ev.map((e) => {
          const p = ease(f, e.slot, 10);
          const x = SLOT_X(e.a - 1);
          const kk = e.a - 1;
          return (
            <g key={e.a}>
              <Die x={x + 40} y={500} s={70} face={e.a} color={ANN} o={p} />
              <Mini x={x} y={585} cell={25} k={kk} o={p} pop={sq * 0.9} />
            </g>
          );
        })}
      </Stage>
      {ev.map((e) => {
        const p = ease(f, e.slot, 10);
        return (
          <div key={e.a} style={{ position: 'absolute', left: SLOT_X(e.a - 1), width: 150, top: 742, textAlign: 'center', opacity: p }}>
            <Tex tex={String(count[e.a - 1])} size={64} color={C.ink} />
          </div>
        );
      })}
      {ev.map((e) => {
        const on = cur === e;
        const p = ease(f, e.texAt, 10);
        return on && p > 0 ? (
          <div key={e.a} style={{ position: 'absolute', left: 1080, top: 285, opacity: p, whiteSpace: 'nowrap' }}>
            <Tex tex={e.tex} size={84} color={ANN} />
          </div>
        ) : null;
      })}
      <Parts x={1000} y={400} items={[{ start: s(1, 0.62), node: <Tex tex="9 \text{ of } 36" size={66} color={C.ink} /> }]} end={s(2, 0.0)} />
      <Chip x={1180} y={392} start={s(4, 0.72)} color={ANN} size={56} solid>
        squares!
      </Chip>
    </>
  );
};
const SLOT_COUNT = [0, 1, 4, 9, 16, 25];

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const l0 = at(scene, 0, 0);
  const fr = (sec: number) => l0 + Math.round(sec * 30);
  const SX = (i: number) => 250 + i * 270;
  const gridsOut = fadeTo(f, s(3, 0.27), 0, 10);
  const c36 = ease(f, s(1, 0.3), 10);
  const reveal = s(4, 0.1);
  const rv = ease(f, reveal, 12);
  const ask = ease(f, s(3, 0.0), 10) * (1 - rv);
  return (
    <>
      <div style={{ opacity: gridsOut }}>
        <Parts
          x={330}
          y={140}
          gap={20}
          items={[
            { start: fr(0.1), node: <Tex tex="0" size={80} /> },
            { start: fr(1.4), node: <Tex tex="+\,1" size={80} /> },
            { start: fr(2.5), node: <Tex tex="+\,4" size={80} /> },
            { start: fr(3.8), node: <Tex tex="+\,9" size={80} /> },
            { start: fr(5.0), node: <Tex tex="+\,16" size={80} /> },
            { start: fr(6.3), node: <Tex tex="+\,25" size={80} /> },
            { start: fr(7.6), node: <Tex tex="=\,55" size={80} color={OK} /> },
          ]}
        />
        <Stage>
          {[1, 2, 3, 4, 5, 6].map((a, i) => {
            const p = ease(f, fr(0.3 + i * 0.1) - 10 + (i === 0 ? 0 : 0), 10);
            return (
              <g key={a}>
                <Die x={SX(i) + 50} y={250} s={80} face={a} color={ANN} o={p} />
                <Mini x={SX(i)} y={345} cell={30} k={a - 1} o={p} />
              </g>
            );
          })}
        </Stage>
        {SLOT_COUNT.map((n, i) => (
          <div key={i} style={{ position: 'absolute', left: SX(i), width: 180, top: 535, textAlign: 'center', opacity: ease(f, fr(0.3 + i * 0.1), 10) }}>
            <Tex tex={String(n)} size={60} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 250, width: 1620, top: 625, textAlign: 'center', fontSize: 50, fontWeight: 900, color: ANN, opacity: c36 }}>36 squares in each grid</div>
        <div style={{ position: 'absolute', left: 250, width: 1620, top: 615, textAlign: 'left', fontSize: 0 }} />
        <Parts
          x={450}
          y={705}
          items={[
            { start: s(2, 0.05), node: <Tex tex="6 \times 36 = 216" size={78} /> },
          ]}
        />
        <Parts
          x={450}
          y={800}
          items={[
            { start: s(2, 0.55), node: <Tex tex="55 \text{ wins out of } 216" size={72} color={OK} /> },
          ]}
        />
      </div>
      {/* the answer */}
      <div style={{ position: 'absolute', left: 560, top: 185, width: 800, height: 350, borderRadius: 40, border: `8px solid ${OK}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ask * 0.9 }}>
        <span style={{ fontSize: 170, fontWeight: 900, color: MUTED }}>?</span>
      </div>
      {f >= reveal && <Confetti x={960} y={360} start={reveal} seed={7} />}
      <div style={{ position: 'absolute', left: 560, top: 185, width: 800, height: 350, borderRadius: 40, background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: rv, transform: `scale(${0.85 + 0.15 * rv})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
        <Tex tex="\dfrac{55}{216}" size={125} color="#fff" />
      </div>
      <ChoiceRow x={330} y={575} start={() => s(3, 0.0)} size={52} marks={[{ i: 0, from: reveal + 4, color: OK, fill: true }]} o={ease(f, s(3, 0.0), 10)} />
      <Chip x={960} y={752} start={s(5, 0.55)} color={AMB} size={54} cx>
        a bit more than 1 time in 4
      </Chip>
      <Chime at={s(4, 0.9)} />
    </>
  );
};

// ---- Solution 2 ----
const Sol2Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const dice = ease(f, s(0, 0.2), 12);
  const crown = ease(f, s(1, 0.2), 12);
  const row = ease(f, s(0, 0.45), 10) * fadeTo(f, s(1, 0.0), 0, 10);
  const strict = ease(f, s(1, 0.2), 12);
  const tie = ease(f, s(1, 0.62), 12);
  return (
    <>
      <Stage>
        <Lbl x={580} y={275} text="Ann" color={ANN} size={50} o={dice} />
        <Lbl x={1030} y={275} text="Ben" color={BEN} size={50} o={dice} />
        <Die x={480} y={320} s={200} face={5} color={ANN} o={dice} />
        <Die x={800} y={320} s={200} face={3} color={BEN} o={dice} />
        <Die x={1060} y={320} s={200} face={2} color={BEN} o={dice} />
        <Crown x={580} y={170} w={120} o={crown} />
        {/* tie example */}
        <Die x={560} y={690} s={100} face={4} color={ANN} o={tie} />
        <Die x={720} y={690} s={100} face={4} color={BEN} o={tie} />
        <Die x={850} y={690} s={100} face={2} color={BEN} o={tie} />
        <XS x={1060} y={740} o={tie} s={30} />
      </Stage>
      <Parts
        x={470}
        y={570}
        end={s(1, 0.0)}
        gap={14}
        items={[
          { start: s(0, 0.45), node: <Tex tex="6" size={90} /> },
          { start: s(0, 0.58), node: <Tex tex="\times\,6" size={90} /> },
          { start: s(0, 0.7), node: <Tex tex="\times\,6" size={90} /> },
          { start: s(0, 0.84), node: <Tex tex="=\,216" size={90} color={ANN} /> },
        ]}
      />
      <div style={{ position: 'absolute', left: 400, width: 1100, top: 575, textAlign: 'center', fontSize: 58, fontWeight: 900, color: ANN, opacity: strict * fadeTo(f, s(1, 0.55), 1, 10) }}>strictly the highest of the 3</div>
      <div style={{ position: 'absolute', left: 1130, top: 705, fontSize: 48, fontWeight: 900, color: RED, opacity: tie }}>a tie at the top: no win</div>
      <div style={{ position: 'absolute', left: 160, top: 400, fontSize: 0, opacity: row }} />
    </>
  );
};

const Sol2Distinct: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cnt = fadeTo(f, s(1, 0.0), 0, 10);
  const crowns = ease(f, s(1, 0.1), 12);
  const hiC = ease(f, s(1, 0.45), 12);
  return (
    <>
      <Stage>
        <Die x={420} y={250} s={170} face={5} color={ANN} />
        <Die x={700} y={250} s={170} face={2} color={BEN} />
        <Die x={980} y={250} s={170} face={3} color={BEN} />
        <Crown x={505} y={160} w={100} o={crowns * (0.35 + 0.65 * hiC)} color={AMB} />
        <Crown x={785} y={160} w={100} o={crowns * 0.35} color={AMB} />
        <Crown x={1065} y={160} w={100} o={crowns * 0.35} color={AMB} />
      </Stage>
      {[6, 5, 4].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 420 + i * 280, width: 170, top: 430, textAlign: 'center', opacity: ease(f, s(0, 0.25 + i * 0.12), 10) * cnt }}>
          <Tex tex={String(n)} size={96} color={i === 0 ? ANN : BEN} />
        </div>
      ))}
      <Parts
        x={440}
        y={590}
        end={s(1, 0.55)}
        gap={14}
        items={[
          { start: s(0, 0.5), node: <Tex tex="6" size={92} /> },
          { start: s(0, 0.6), node: <Tex tex="\times\,5" size={92} /> },
          { start: s(0, 0.7), node: <Tex tex="\times\,4" size={92} /> },
          { start: s(0, 0.82), node: <Tex tex="=\,120" size={92} color={ANN} /> },
        ]}
      />
      <div style={{ position: 'absolute', left: 1250, top: 275, opacity: hiC }}>
        <Tex tex="\dfrac{1}{3}" size={110} color={AMB} />
      </div>
      <Parts x={440} y={570} items={[{ start: s(1, 0.68), node: <Tex tex="\dfrac{120}{3} = 40" size={84} color={ANN} /> }]} />
      <Chip x={1060} y={640} start={s(1, 0.88)} color={ANN} size={52} solid>
        Ann on top: 40
      </Chip>
    </>
  );
};

const Sol2Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  // L0: Ben's dice 1,1; Ann steps 2..6
  const steps = [0.42, 0.5, 0.58, 0.66, 0.74].map((t) => s(0, t));
  const n = steps.filter((t) => f >= t).length;
  const annFace = n === 0 ? 0 : n + 1;
  const l0 = fadeTo(f, s(1, 0.0), 0, 10);
  const l1 = ease(f, s(1, 0.0), 10) * fadeTo(f, s(2, 0.0), 0, 10);
  const l2 = ease(f, s(2, 0.0), 10) * fadeTo(f, s(3, 0.0), 0, 10);
  const l3 = ease(f, s(3, 0.0), 10) * fadeTo(f, s(4, 0.0), 0, 10);
  const l4 = ease(f, s(4, 0.0), 10);
  const rows = [5, 4, 3, 2, 1];
  const rt = [0.05, 0.2, 0.35, 0.5, 0.62];
  return (
    <>
      <div style={{ opacity: l0 }}>
        <Stage>
          <Lbl x={310} y={205} text="Ben's dice match" color={BEN} size={48} />
          <Die x={160} y={250} s={150} face={1} color={BEN} />
          <Die x={340} y={250} s={150} face={1} color={BEN} />
          <Lbl x={800} y={325} text="&lt;" color={MUTED} size={100} o={0} />
          <Lbl x={1000} y={205} text="Ann" color={ANN} size={48} />
          <Die x={925} y={250} s={150} face={annFace} color={ANN} />
          {[2, 3, 4, 5, 6].map((a, i) => (
            <Die key={a} x={420 + i * 190} y={520} s={110} face={a} color={ANN} o={ease(f, steps[i], 8)} />
          ))}
        </Stage>
        <Chip x={960} y={680} start={s(0, 0.8)} color={ANN} size={60} solid cx>
          5 ways
        </Chip>
      </div>
      <div style={{ opacity: l1 }}>
        <Stage>
          {rows.map((_, i) => (
            <g key={i} opacity={ease(f, s(1, rt[i]), 10)}>
              <Die x={150} y={175 + i * 125} s={90} face={i + 1} color={BEN} />
              <Die x={260} y={175 + i * 125} s={90} face={i + 1} color={BEN} />
            </g>
          ))}
        </Stage>
        {rows.map((r, i) => (
          <div key={i} style={{ position: 'absolute', left: 390, top: 180 + i * 125, opacity: ease(f, s(1, rt[i]), 10) }}>
            <Tex tex={`\\to ${r}`} size={72} color={ANN} />
          </div>
        ))}
        <Parts
          x={760}
          y={330}
          gap={14}
          items={[
            { start: s(1, 0.55), node: <Tex tex="5" size={86} /> },
            { start: s(1, 0.6), node: <Tex tex="+\,4" size={86} /> },
            { start: s(1, 0.66), node: <Tex tex="+\,3" size={86} /> },
            { start: s(1, 0.72), node: <Tex tex="+\,2" size={86} /> },
            { start: s(1, 0.78), node: <Tex tex="+\,1" size={86} /> },
            { start: s(1, 0.9), node: <Tex tex="=\,15" size={86} color={ANN} /> },
          ]}
        />
      </div>
      <div style={{ opacity: l2 }}>
        <Stage>
          <Die x={320} y={230} s={120} face={4} color={ANN} />
          <Die x={520} y={230} s={120} face={4} color={BEN} ring={AMB} ringO={ease(f, s(2, 0.2), 8)} />
          <Die x={670} y={230} s={120} face={2} color={BEN} />
          <XS x={940} y={290} s={32} o={ease(f, s(2, 0.25), 10)} />
          <Die x={320} y={500} s={120} face={3} color={ANN} />
          <Die x={520} y={500} s={120} face={5} color={BEN} ring={AMB} ringO={ease(f, s(2, 0.6), 8)} />
          <Die x={670} y={500} s={120} face={2} color={BEN} />
          <XS x={940} y={560} s={32} o={ease(f, s(2, 0.65), 10)} />
        </Stage>
        <div style={{ position: 'absolute', left: 1020, top: 258, fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, s(2, 0.25), 10) }}>ties one of Ben's</div>
        <div style={{ position: 'absolute', left: 1020, top: 528, fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, s(2, 0.65), 10) }}>sits below one</div>
      </div>
      <div style={{ opacity: l3 }}>
        <Parts
          x={420}
          y={230}
          items={[
            { start: s(3, 0.05), node: <Tex tex="40 + 15 = 55" size={110} /> },
          ]}
        />
        <Parts x={420} y={420} items={[{ start: s(3, 0.5), node: <Tex tex="\dfrac{55}{216}" size={110} color={OK} /> }]} />
        <Parts x={820} y={450} items={[{ start: s(3, 0.8), node: <span style={{ fontSize: 56, fontWeight: 900, color: OK }}>matches Solution 1!</span> }]} />
        <Stage>
          <CK x={1700} y={470} o={ease(f, s(3, 0.8), 10)} s={40} />
        </Stage>
      </div>
      <div style={{ opacity: l4 }}>
        <div style={{ position: 'absolute', left: 260, top: 200, width: 1400, background: C.card, borderRadius: 28, borderLeft: `14px solid ${AMB}`, padding: '26px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 58, fontWeight: 900, lineHeight: 1.3, color: C.ink }}>
          Ask a fair question:
          <br />
          <span style={{ color: AMB }}>which of the 3 dice is on top?</span>
        </div>
        <Stage>
          <Die x={560} y={520} s={150} face={5} color={ANN} />
          <Die x={800} y={520} s={150} face={2} color={BEN} />
          <Die x={1040} y={520} s={150} face={3} color={BEN} />
          <Crown x={635} y={440} w={100} color={AMB} />
          <Crown x={875} y={440} w={100} color={AMB} o={0.35} />
          <Crown x={1115} y={440} w={100} color={AMB} o={0.35} />
        </Stage>
      </div>
    </>
  );
};

// ---- traps ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const B = [s(0, 0.0), s(2, 0.0)];
  const Cc = [s(2, 0.0), s(4, 0.0)];
  const D = [s(4, 0.0), s(5, 0.0)];
  const E = [s(5, 0.0), s(7, 0.0)];
  const H = s(7, 0.0);
  const rowFill = (r: number, c: number) => (c < r ? ease(f, s(1, 0.06 + r * 0.09) + c * 2, 8) : 0);
  const sq3 = (r: number, c: number) => (r < 3 && c < 3 ? ease(f, s(3, 0.02), 10) : 0);
  const ringStrip = (r: number, c: number) => ((r === 3 && c <= 3) || (c === 3 && r <= 3) ? ease(f, s(3, 0.1), 10) : 0);
  const beam = ease(f, s(4, 0.1), 20) * 9;
  const rad = (beam * Math.PI) / 180;
  const BX = 960;
  const BY = 470;
  const L = 300;
  const endL: [number, number] = [BX - L * Math.cos(rad), BY - L * Math.sin(rad)];
  const endR: [number, number] = [BX + L * Math.cos(rad), BY + L * Math.sin(rad)];
  return (
    <>
      <ChoiceRow
        x={830}
        y={135}
        start={() => -30}
        size={50}
        marks={[
          { i: 1, from: s(0, 0.12), color: RED, x: true },
          { i: 2, from: s(2, 0.12), color: RED, x: true },
          { i: 3, from: s(4, 0.12), color: RED, x: true },
          { i: 4, from: s(5, 0.12), color: RED, x: true },
        ]}
      />
      {/* B: Ben rolls one die */}
      <WinD from={B[0]} to={B[1]}>
        <Stage>
          <BigGrid left="Ann's die" top="Ben's die" fill={rowFill} />
          <Die x={900} y={335} s={120} face={4} color={ANN} />
          <Die x={1090} y={335} s={120} face={3} color={BEN} />
        </Stage>
        <div style={{ position: 'absolute', left: 1240, top: 360, fontSize: 52, fontWeight: 900, color: BEN }}>just one die</div>
        {[0, 1, 2, 3, 4, 5].map((r) => (
          <div key={r} style={{ position: 'absolute', left: GX + CELL * 6 + 24, top: GY + r * CELL + 8, fontSize: 52, fontWeight: 900, color: ANN, opacity: ease(f, s(1, 0.06 + r * 0.09), 8) }}>
            {r}
          </div>
        ))}
        <Parts x={900} y={530} items={[{ start: s(1, 0.7), node: <Tex tex="\dfrac{15}{36}" size={110} /> }, { start: s(1, 0.88), node: <Tex tex="= \dfrac{5}{12}" size={110} color={RED} /> }]} />
      </WinD>
      {/* C: ties counted as wins */}
      <WinD from={Cc[0]} to={Cc[1]}>
        <Stage>
          <BigGrid left="Ben's 1st die" top="Ben's 2nd die" fill={sq3} ring={ringStrip} fillColor={ANN} o={ease(f, s(3, 0.0), 10)} />
          <Die x={900} y={330} s={130} face={4} color={ANN} />
          <Die x={1090} y={330} s={130} face={4} color={BEN} ring={RED} ringO={ease(f, s(2, 0.4), 10)} />
          <Die x={1250} y={330} s={130} face={2} color={BEN} />
        </Stage>
        <div style={{ position: 'absolute', left: 900, top: 495, fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, s(2, 0.45), 10) }}>a tie counted as a win</div>
        <Parts
          x={840}
          y={590}
          gap={12}
          items={[
            { start: s(3, 0.08), node: <Tex tex="1" size={64} /> },
            { start: s(3, 0.2), node: <Tex tex="+\,4" size={64} /> },
            { start: s(3, 0.32), node: <Tex tex="+\,9" size={64} /> },
            { start: s(3, 0.45), node: <Tex tex="+\,16" size={64} /> },
            { start: s(3, 0.58), node: <Tex tex="+\,25" size={64} /> },
            { start: s(3, 0.7), node: <Tex tex="+\,36" size={64} /> },
            { start: s(3, 0.88), node: <Tex tex="=\,91" size={64} color={RED} /> },
          ]}
        />
      </WinD>
      {/* D: not a fair game */}
      <WinD from={D[0]} to={D[1]}>
        <Stage>
          <path d={`M ${BX} ${BY} L ${BX - 90} ${BY + 170} H ${BX + 90} Z`} fill="#d9dcea" />
          <line x1={endL[0]} y1={endL[1]} x2={endR[0]} y2={endR[1]} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
          <circle cx={BX} cy={BY} r={20} fill={C.ink} />
          <g>
            <line x1={endL[0]} y1={endL[1]} x2={endL[0] - 90} y2={endL[1] + 110} stroke={C.ink} strokeWidth={6} />
            <line x1={endL[0]} y1={endL[1]} x2={endL[0] + 90} y2={endL[1] + 110} stroke={C.ink} strokeWidth={6} />
            <rect x={endL[0] - 110} y={endL[1] + 108} width={220} height={16} rx={8} fill={ANN} />
            <Die x={endL[0] - 65} y={endL[1] - 22} s={130} face={4} color={ANN} />
          </g>
          <g>
            <line x1={endR[0]} y1={endR[1]} x2={endR[0] - 110} y2={endR[1] + 110} stroke={C.ink} strokeWidth={6} />
            <line x1={endR[0]} y1={endR[1]} x2={endR[0] + 110} y2={endR[1] + 110} stroke={C.ink} strokeWidth={6} />
            <rect x={endR[0] - 130} y={endR[1] + 108} width={260} height={16} rx={8} fill={BEN} />
            <Die x={endR[0] - 120} y={endR[1] - 22} s={115} face={6} color={BEN} />
            <Die x={endR[0] + 5} y={endR[1] - 22} s={115} face={3} color={BEN} />
          </g>
        </Stage>
        <div style={{ position: 'absolute', left: 260, width: 1400, top: 700, textAlign: 'center', fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, s(4, 0.6), 12) }}>Not a fair game: Ben gets 2 tries</div>
      </WinD>
      {/* E: Ben's chance */}
      <WinD from={E[0]} to={E[1]}>
        <Stage>
          <Die x={300} y={330} s={130} face={3} color={ANN} />
          <BenPair x={520} y={330} s={130} a={6} b={2} gap={40} bracket={ease(f, s(5, 0.2), 10)} />
          <Lbl x={700} y={560} text="Ben's chance of beating her" color={BEN} size={54} o={ease(f, s(5, 0.25), 10)} />
        </Stage>
        <Parts x={1250} y={330} items={[{ start: s(5, 0.38), node: <Tex tex="\dfrac{125}{216}" size={120} color={BEN} /> }]} />
        <Parts x={300} y={625} gap={14} items={[{ start: s(6, 0.1), node: <Tex tex="216" size={84} /> }, { start: s(6, 0.3), node: <Tex tex="-\,91" size={84} color={RED} /> }, { start: s(6, 0.55), node: <Tex tex="=\,125" size={84} color={BEN} /> }]} />
        <div style={{ position: 'absolute', left: 300, top: 735, fontSize: 50, fontWeight: 800, color: RED, opacity: ease(f, s(6, 0.3), 10) }}>91: she ties or wins</div>
      </WinD>
      {/* habit */}
      <WinD from={H}>
        <div style={{ position: 'absolute', left: 230, top: 330, width: 1460, background: C.card, borderRadius: 32, borderLeft: `16px solid ${ANN}`, padding: '34px 54px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 56, fontWeight: 800, lineHeight: 1.35 }}>
          <div style={{ opacity: ease(f, H + 18, 12) }}>The larger of some dice is below a number</div>
          <div style={{ opacity: ease(f, s(7, 0.4), 12), color: MUTED, fontSize: 44 }}>only when</div>
          <div style={{ opacity: ease(f, s(7, 0.5), 12), color: ANN, fontWeight: 900, fontSize: 62 }}>EVERY die is below it</div>
        </div>
        <Stage>
          <Die x={520} y={630} s={120} face={2} color={BEN} o={ease(f, s(7, 0.6), 10)} />
          <Die x={700} y={630} s={120} face={1} color={BEN} o={ease(f, s(7, 0.66), 10)} />
          <Die x={880} y={630} s={120} face={3} color={BEN} o={ease(f, s(7, 0.72), 10)} />
          <Die x={1060} y={630} s={120} face={2} color={BEN} o={ease(f, s(7, 0.78), 10)} />
        </Stage>
      </WinD>
    </>
  );
};

// ---- variant ----
const VariantFig: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) => {
  const gap = s * 0.2;
  const bx = x + s + s * 1.0;
  const c1 = bx + s / 2;
  const c3 = bx + 2 * (s + gap) + s / 2;
  return (
    <g opacity={o}>
      <Die x={x} y={y} s={s} face={4} color={ANN} />
      <Die x={bx} y={y} s={s} face={2} color={BEN} ring={AMB} ringO={0} />
      <Die x={bx + s + gap} y={y} s={s} face={5} color={BEN} ring={AMB} ringO={1} />
      <Die x={bx + 2 * (s + gap)} y={y} s={s} face={3} color={BEN} />
      <Bracket x1={c1} x2={c3} y={y + s + 26} color={AMB} />
    </g>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const a = ease(f, s(0, 0.15), 14);
  const q = ease(f, s(0, 0.6), 12);
  return (
    <>
      <Stage>
        <VariantFig x={230} y={250} s={180} o={a} />
        <Lbl x={320} y={205} text="Ann" color={ANN} size={50} o={a} />
        <Lbl x={1070} y={205} text="Ben · 3 dice" color={BEN} size={50} o={a} />
        <Lbl x={1070} y={545} text="keeps the largest" color={AMB} size={54} o={a} />
      </Stage>
      <div style={{ position: 'absolute', left: 160, width: 1600, top: 640, textAlign: 'center', fontSize: 62, fontWeight: 900, opacity: q, transform: `translateY(${(1 - q) * 18}px)` }}>
        Is Ann's number <span style={{ color: ANN }}>greater</span> than Ben's largest?
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <g transform="translate(60 120) scale(0.72)">
        <VariantFig x={120} y={280} s={180} />
      </g>
    </Stage>
    <div style={{ position: 'absolute', left: 120, width: 1000, top: 560, textAlign: 'center', fontSize: 54, fontWeight: 900 }}>
      Ben rolls 3 dice and keeps the largest. Is Ann's number <span style={{ color: ANN }}>greater</span>?
    </div>
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const SX = (i: number) => 150 + i * 290;
  const reveal = s(6, 0.1);
  const rv = ease(f, reveal, 12);
  const ask = ease(f, s(5, 0.0), 10) * (1 - rv);
  const outEarly = fadeTo(f, s(5, 0.0), 0, 10);
  const cubeO = ease(f, s(1, 0.0), 10) * fadeTo(f, s(2, 0.0), 0, 10);
  const counts = ['0', '1', '8', '27', '64', '125'];
  const ct = [0.03, 0.15, 0.27, 0.4, 0.54, 0.66].map((t) => s(2, t));
  return (
    <>
      <div style={{ opacity: ease(f, s(0, 0.1), 10) * fadeTo(f, s(1, 0.0), 0, 10) }}>
        <Stage>
          <VariantFig x={230} y={240} s={170} />
          <Lbl x={315} y={195} text="Ann" color={ANN} size={50} />
        </Stage>
        <div style={{ position: 'absolute', left: 160, width: 1600, top: 600, textAlign: 'center', fontSize: 58, fontWeight: 900, color: OK, opacity: ease(f, s(0, 0.4), 12) }}>all 3 of Ben's dice below Ann's number</div>
      </div>
      <div style={{ opacity: cubeO }}>
        <Stage>
          <Lbl x={235} y={225} text="Ann" color={ANN} size={50} />
          <Die x={160} y={265} s={150} face={4} color={ANN} />
          <Cubes cx={760} cy={520} u={78} n={3} layer={(k) => ease(f, s(1, 0.08 + k * 0.14), 8)} />
        </Stage>
        <Parts x={1100} y={300} items={[{ start: s(1, 0.45), node: <Tex tex="3 \times 3 \times 3 = 27" size={92} color={BEN} /> }]} />
        <Chip x={1280} y={470} start={s(1, 0.8)} color={BEN} size={64} solid>
          cubes!
        </Chip>
      </div>
      <div style={{ opacity: ease(f, s(2, 0.0), 10) * fadeTo(f, s(3, 0.0), 0, 10) }}>
        {counts.map((c, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: SX(i), top: 250, width: 250, height: 280, borderRadius: 28, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
            <div style={{ position: 'absolute', left: SX(i), width: 250, top: 400, textAlign: 'center', opacity: ease(f, ct[i], 10) }}>
              <Tex tex={c} size={100} color={i === 5 ? ANN : C.ink} />
            </div>
          </div>
        ))}
        <Stage>
          {counts.map((_, i) => (
            <Die key={i} x={SX(i) + 80} y={285} s={90} face={i + 1} color={ANN} />
          ))}
        </Stage>
        <Parts x={620} y={600} items={[{ start: s(2, 0.82), node: <Tex tex="=\,225" size={130} color={OK} /> }]} />
      </div>
      <div style={{ opacity: ease(f, s(3, 0.0), 10) * fadeTo(f, s(4, 0.0), 0, 10) }}>
        <Stage>
          <Die x={360} y={220} s={150} face={4} color={ANN} />
          <Die x={580} y={220} s={150} face={2} color={BEN} />
          <Die x={780} y={220} s={150} face={5} color={BEN} />
          <Die x={980} y={220} s={150} face={3} color={BEN} />
        </Stage>
        <div style={{ position: 'absolute', left: 1180, top: 255, fontSize: 56, fontWeight: 900, color: C.ink, opacity: ease(f, s(3, 0.05), 10) }}>4 dice</div>
        <Parts
          x={330}
          y={470}
          gap={12}
          items={[
            { start: s(3, 0.3), node: <Tex tex="6" size={92} /> },
            { start: s(3, 0.4), node: <Tex tex="\times\,6" size={92} /> },
            { start: s(3, 0.5), node: <Tex tex="\times\,6" size={92} /> },
            { start: s(3, 0.6), node: <Tex tex="\times\,6" size={92} /> },
            { start: s(3, 0.8), node: <Tex tex="=\,1296" size={92} color={BEN} /> },
          ]}
        />
      </div>
      <div style={{ opacity: ease(f, s(4, 0.0), 10) * outEarly }}>
        <Parts x={560} y={250} items={[{ start: s(4, 0.05), node: <Tex tex="\dfrac{225}{1296}" size={150} /> }]} />
        <Chip x={1100} y={290} start={s(4, 0.6)} color={AMB} size={64} solid>
          ÷ 9
        </Chip>
        <Chip x={1100} y={470} start={s(4, 0.75)} color={AMB} size={64} solid>
          ÷ 9
        </Chip>
      </div>
      <div style={{ position: 'absolute', left: 560, top: 185, width: 800, height: 350, borderRadius: 40, border: `8px solid ${OK}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ask * 0.9 }}>
        <span style={{ fontSize: 170, fontWeight: 900, color: MUTED }}>?</span>
      </div>
      {f >= reveal && <Confetti x={960} y={360} start={reveal} seed={11} />}
      <div style={{ position: 'absolute', left: 560, top: 185, width: 800, height: 350, borderRadius: 40, background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: rv, transform: `scale(${0.85 + 0.15 * rv})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
        <Tex tex="\dfrac{25}{144}" size={125} color="#fff" />
      </div>
      <Chime at={s(6, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards = [
    { head: "Fix one player's number", sub: "count the other player's ways to land below it", color: ANN, i: 0 },
    { head: 'Add the counts for every number', sub: 'then divide by all the outcomes', color: OK, i: 1 },
  ];
  return (
    <>
      {cards.map((c) => (
        <div key={c.i} style={{ position: 'absolute', left: 140, top: 190 + c.i * 270, width: 1640, background: C.card, borderRadius: 28, padding: '26px 50px', borderLeft: `14px solid ${c.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, c.i, 0.15)) }}>
          <div style={{ fontSize: 58, fontWeight: 900, color: c.color, lineHeight: 1.25 }}>{c.head}</div>
          <div style={{ fontSize: 50, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}>{c.sub}</div>
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Roll some dice and test it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-key': Sol1Key,
  'sol1-grids': Sol1Grids,
  'sol1-total': Sol1Total,
  'sol2-three': Sol2Three,
  'sol2-distinct': Sol2Distinct,
  'sol2-match': Sol2Match,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): one die vs the best of two. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ color: ANN }}>1 Die</span>, 'vs Best', 'of 2']}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Die x={5} y={225} s={190} face={5} color={ANN} />
      <Lbl x={270} y={320} text="?" color={C.ink} size={170} />
      <Die x={340} y={70} s={170} face={3} color={BEN} />
      <Die x={340} y={340} s={170} face={6} color={BEN} ring={AMB} />
      <path d="M 550 155 H 580 V 425 H 550" fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 580 290 H 602" stroke={AMB} strokeWidth={12} strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void GRID_EVENTS;
