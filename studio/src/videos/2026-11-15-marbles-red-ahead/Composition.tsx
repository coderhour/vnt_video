import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-marbles-red-ahead';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const GOLD = C.amber;
const RED = '#e8505b'; // red marble (not the trap red)
const RED_D = '#b93640';
const BLU = '#3b82f6';
const BLU_D = '#2459b8';
const GREY = '#c9cfdb';

// ---------- numbers (same as verify.py) ----------
/** Walks from (0,0) to (x,y) that never have more ups than rights. */
const wall = (x: number, y: number): number => (y > x ? 0 : x === 0 || y === 0 ? 1 : wall(x - 1, y) + wall(x, y - 1));
const binom = (x: number, y: number): number => (x === 0 || y === 0 ? 1 : binom(x - 1, y) + binom(x, y - 1));

// ---------- small drawing helpers ----------
const Marble: React.FC<{ x: number; y: number; c: 'R' | 'B'; r?: number; o?: number; s?: number }> = ({ x, y, c, r = 40, o = 1, s = 1 }) =>
  o <= 0 || s <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill={c === 'R' ? RED : BLU} stroke={c === 'R' ? RED_D : BLU_D} strokeWidth={r * 0.1} />
      <circle cx={-r * 0.5} cy={-r * 0.52} r={r * 0.13} fill="#fff" opacity={0.8} />
      <text y={r * 0.04} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.1} textAnchor="middle" dominantBaseline="central">
        {c}
      </text>
    </g>
  );

const Slot: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 46, o = 1 }) => (
  <circle cx={x} cy={y} r={r} fill="#eef0f5" stroke={GREY} strokeWidth={5} strokeDasharray="12 9" opacity={o} />
);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; dash?: string; o?: number; p?: number }> = ({ a, b, color, w = 7, dash, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number; trim?: number }> = ({ a, b, color, o = 1, w = 9, trim = 48 }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const s: Pt = [a[0] + ux * trim, a[1] + uy * trim];
  const e: Pt = [b[0] - ux * trim, b[1] - uy * trim];
  const h = 26;
  const head = `${e[0]},${e[1]} ${e[0] - ux * h - uy * h * 0.6},${e[1] - uy * h + ux * h * 0.6} ${e[0] - ux * h + uy * h * 0.6},${e[1] - uy * h - ux * h * 0.6}`;
  return (
    <g opacity={o}>
      <line x1={s[0]} y1={s[1]} x2={e[0] - ux * h * 0.5} y2={e[1] - uy * h * 0.5} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={head} fill={color} />
    </g>
  );
};

/** Red cross (trap marks are shapes, not just colour). */
const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={C.green} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => <rect x={x} y={y} width={w} height={h} rx={26} fill={C.card} opacity={o} />;

// ---------- HTML rows ----------
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 56, color, end }) => (
  <Eq x={x} y={y} parts={[{ tex, start, color }]} size={size} end={end} />
);

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, border: `5px solid ${color}`, color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), ...(end !== undefined && { opacity: ease(f, start, 10) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const MarbleIcon: React.FC<{ c: 'R' | 'B'; size?: number }> = ({ c, size = 64 }) => (
  <svg width={size} height={size} viewBox="-40 -40 80 80">
    <Marble x={0} y={0} c={c} r={36} />
  </svg>
);

// ---------- the bag ----------
const BAG_POS: Pt[] = [[-52, 35], [6, 22], [62, 40], [-24, 92], [38, 96], [-6, -32]];
const BAG_R = 26;
const bagMarble = (x: number, y: number, k: number, i: number): Pt => [x + BAG_POS[i][0] * k, y + BAG_POS[i][1] * k];

const Bag: React.FC<{ x: number; y: number; k?: number; cols: string; gone?: number[]; o?: number }> = ({ x, y, k = 1, cols, gone = [], o = 1 }) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M -62 -78 C -95 -40 -125 30 -118 100 C -112 150 -70 160 0 160 C 70 160 112 150 118 100 C 125 30 95 -40 62 -78 Z" fill="#e3cfa6" stroke="#b89a68" strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={0} cy={-80} rx={66} ry={16} fill="#c9ae7c" stroke="#b89a68" strokeWidth={6} />
    {cols.split('').map((c, i) => (gone.includes(i) ? null : <Marble key={i} x={BAG_POS[i][0]} y={BAG_POS[i][1]} c={c as 'R' | 'B'} r={BAG_R} />))}
    <path d="M -64 -68 Q 0 -44 64 -68" stroke="#a8683a" strokeWidth={11} fill="none" strokeLinecap="round" />
  </g>
);

/** A row of small marbles (letters stay inside). */
const MarbleRow: React.FC<{ s: string; x: number; y: number; r?: number; gap?: number; starts?: number[]; o?: number }> = ({ s, x, y, r = 30, gap = 72, starts, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {s.split('').map((c, i) => (
        <Marble key={i} x={x + i * gap} y={y} c={c as 'R' | 'B'} r={r} o={o} s={starts ? pop(f, starts[i]) : 1} />
      ))}
    </>
  );
};

// ---------- question text ----------
const ANSWERS = ['\\dfrac{1}{20}', '\\dfrac{1}{6}', '\\dfrac{1}{4}', '\\dfrac{1}{3}', '\\dfrac{1}{2}'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number }> = ({ x, y, start, pulse, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {ANSWERS.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 20px', display: 'flex', alignItems: 'center', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: 38, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const ORDER = 'RBRRBB';

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BAG = { x: 330, y: 470, k: 1.4 };
  const SLOT = (i: number): Pt => [620 + i * 130, 640];
  const t0 = (i: number) => 4 + i * 24;
  const FLY = 18;
  // which bag marble each draw takes
  const used: number[] = [];
  const pick = ORDER.split('').map((c) => {
    const idx = 'RBRBRB'.split('').findIndex((q, j) => q === c && !used.includes(j));
    used.push(idx);
    return idx;
  });
  const started = ORDER.split('').map((_, i) => f >= t0(i));
  const landed = ORDER.split('').map((_, i) => f >= t0(i) + FLY);
  const reds = ORDER.split('').filter((c, i) => c === 'R' && landed[i]).length;
  const blues = ORDER.split('').filter((c, i) => c === 'B' && landed[i]).length;
  const coin = pop(f, at(scene, 1, 0.1));
  return (
    <>
      <Stage>
        <Bag x={BAG.x} y={BAG.y} k={BAG.k} cols="RBRBRB" gone={pick.filter((_, i) => started[i])} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Slot key={i} x={SLOT(i)[0]} y={SLOT(i)[1]} />
        ))}
        {ORDER.split('').map((c, i) => {
          if (!started[i]) return null;
          const p = Math.min(1, (f - t0(i)) / FLY);
          const e = ease(f, t0(i), FLY);
          const from = bagMarble(BAG.x, BAG.y, BAG.k, pick[i]);
          const to = SLOT(i);
          const x = from[0] + (to[0] - from[0]) * e;
          const y = from[1] + (to[1] - from[1]) * e - Math.sin(Math.PI * p) * 130;
          return <Marble key={i} x={x} y={y} c={c as 'R' | 'B'} r={BAG_R * BAG.k + (46 - BAG_R * BAG.k) * e} />;
        })}
        {/* live scoreboard */}
        <Marble x={760} y={330} c="R" r={44} />
        <Lbl p={[830, 330]} text={String(reds)} size={84} anchor="start" />
        <Marble x={1000} y={330} c="B" r={44} />
        <Lbl p={[1070, 330]} text={String(blues)} size={84} anchor="start" />
        {/* coin */}
        {coin > 0 && (
          <g transform={`translate(1620 470) scale(${coin})`}>
            <circle r={70} fill={GOLD} stroke="#c77f00" strokeWidth={8} />
            <text fontFamily={NUNITO} fontWeight={900} fontSize={84} fill="#fff" textAnchor="middle" dominantBaseline="central">
              ½
            </text>
          </g>
        )}
      </Stage>
      {['Better than ½?', 'Worse?'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 1400, top: i === 0 ? 250 : 600, background: '#e9ebf2', color: C.ink, borderRadius: 999, padding: '6px 34px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, [0.25, 0.5][i]), 10) }}>
          {t}
        </div>
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 700, top: 205, width: 1160, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A bag has <Tex tex="3" size={48} /> red and <Tex tex="3" size={48} /> blue marbles. All six are drawn one at a time without replacement.{' '}
        <Mark on={at(scene, 3, 0.25)}>What is the probability that at every moment during the drawing, at least as many red marbles as blue marbles have been drawn?</Mark>
      </div>
      <ChoiceRow x={700} y={650} start={(i) => 8 + i * 3} pulse={(i) => at(scene, 4, 0.2 + i * 0.16)} />
      <Stage>
        <Bag x={270} y={330} k={1} cols="RBRBRB" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Slot key={i} x={110 + i * 80} y={570} r={32} />
        ))}
      </Stage>
      <div style={{ position: 'absolute', left: 700, top: 770, ...fadeUp(f, at(scene, 5, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const tie = f >= s(1, 0.3);
  return (
    <>
      <Stage>
        <Marble x={200} y={230} c="R" r={46} o={ease(f, s(0, 0.05), 10)} />
        <Lbl p={[265, 230]} text="red marbles so far" size={54} anchor="start" o={ease(f, s(0, 0.1), 10)} />
        <Lbl p={[905, 230]} text=":" size={96} o={ease(f, s(0, 0.4), 10)} />
        <Marble x={990} y={230} c="B" r={46} o={ease(f, s(0, 0.45), 10)} />
        <Lbl p={[1055, 230]} text="blue marbles so far" size={54} anchor="start" o={ease(f, s(0, 0.5), 10)} />
        {/* demo 1: R, B -> tie, fine */}
        <Marble x={330} y={420} c="R" r={44} s={pop(f, s(1, 0.05))} />
        <Marble x={440} y={420} c="B" r={44} s={pop(f, s(1, 0.2))} />
        <Lbl p={[560, 420]} text={tie ? '1 : 1' : '1 : 0'} size={76} anchor="start" o={ease(f, s(1, 0.08), 8)} />
        <CK x={820} y={420} o={ease(f, s(1, 0.35), 8)} />
        <Lbl p={[870, 420]} text="tie is OK" size={54} color={C.green} anchor="start" o={ease(f, s(1, 0.35), 8)} />
        {/* demo 2: B first -> blue ahead */}
        <Marble x={330} y={570} c="B" r={44} s={pop(f, s(1, 0.55))} />
        <Lbl p={[560, 570]} text="0 : 1" size={76} anchor="start" o={ease(f, s(1, 0.6), 8)} />
        <XS x={820} y={570} o={ease(f, s(1, 0.7), 8)} />
        <Lbl p={[870, 570]} text="blue is ahead" size={54} color={C.red} anchor="start" o={ease(f, s(1, 0.7), 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: 330, top: 650, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${VIO}`, borderRadius: 24, padding: '8px 34px', ...fadeUp(f, s(2, 0.45)) }}>
        <Tex tex={'P(\\text{blue never leads}) = \\;?'} size={60} />
      </div>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; lines: React.ReactNode[]; head: string }> = ({ scene, lines, head }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 190, width: 980, background: C.card, borderRadius: 32, padding: '36px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 16 }}>{head}</div>
        {lines.map((l, i) => (
          <div key={i} style={{ marginBottom: 10, fontSize: 50, fontWeight: 900 }}>{l}</div>
        ))}
      </div>
      <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Pause scene={scene} head="Bag of marbles" lines={['3 red, 3 blue, all six drawn', 'Reds never behind blues?']} />
    <ChoiceRow x={100} y={650} start={() => 10} size={52} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const SX = (i: number) => 330 + i * 140;
  const SY = 370;
  const E5 = s(5, 0);
  const fade5 = fadeTo(f, E5, 0, 10);
  const redSpots = [0, 2, 3];
  return (
    <>
      <TextRow x={160} y={150} start={s(0, 0.2)} size={72} weight={900} color={GREEN}>Make an organized list</TextRow>
      <Stage>
        <g opacity={fade5}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Slot key={i} x={SX(i)} y={SY} r={52} o={ease(f, s(1, 0.02), 8)} />
          ))}
          {ORDER.split('').map((c, i) => (
            <Marble key={i} x={SX(i)} y={SY} c={c as 'R' | 'B'} r={52} s={pop(f, s(1, 0.12 + i * 0.12))} o={fadeTo(f, s(2, 0.0), 0, 8)} />
          ))}
          {redSpots.map((i, j) => (
            <Marble key={i} x={SX(i)} y={SY} c="R" r={52} s={pop(f, s(2, 0.3 + j * 0.2))} />
          ))}
        </g>
        {/* the first draw (tree root) */}
        <Marble x={700} y={400} c="R" r={80} s={pop(f, s(5, 0.35))} />
        <CK x={810} y={320} o={ease(f, s(5, 0.4), 8)} s={36} />
        <Lbl p={[700, 530]} text="red: safe" size={54} color={C.green} o={ease(f, s(5, 0.4), 10)} />
        <Marble x={1150} y={400} c="B" r={80} o={0.35 * ease(f, s(5, 0.55), 8)} />
        <XS x={1150} y={400} o={ease(f, s(5, 0.7), 8)} s={54} />
        <Lbl p={[1150, 530]} text="blue leads at once" size={54} color={C.red} o={ease(f, s(5, 0.7), 10)} />
      </Stage>
      <TextRow x={SX(0) - 52} y={440} start={s(2, 0.15)} size={50} color={RED_D} end={E5}>pick 3 spots for red (their order doesn't matter)</TextRow>
      <Eq
        x={330}
        y={530}
        end={E5}
        size={68}
        parts={[
          { tex: '\\dfrac{6\\cdot 5\\cdot 4}{3\\cdot 2\\cdot 1}', start: s(3, 0.15) },
          { tex: '= 20', start: s(4, 0.1), color: GREEN },
        ]}
      />
      <TextRow x={330} y={715} start={s(4, 0.45)} size={50} color={C.ink} end={E5}>20 color orders, all equally likely</TextRow>
    </>
  );
};

// ---- the tree of good orders ----
const LEAVES = ['RRRBBB', 'RRBRBB', 'RRBBRB', 'RBRRBB', 'RBRBRB'];
const ROW_Y = (i: number) => 215 + 112 * i;
const COL_X = (d: number) => 170 + (d - 1) * 210;
const PREFIXES = Array.from(new Set(LEAVES.flatMap((l) => l.split('').map((_, i) => l.slice(0, i + 1)))));
const nodeY = (p: string) => {
  const rows = LEAVES.map((l, i) => (l.startsWith(p) ? i : -1)).filter((i) => i >= 0);
  return (ROW_Y(Math.min(...rows)) + ROW_Y(Math.max(...rows))) / 2;
};
const nodePos = (p: string): Pt => [COL_X(p.length), nodeY(p)];
const score = (p: string) => ({ r: p.split('').filter((c) => c === 'R').length, b: p.split('').filter((c) => c === 'B').length });
// when each node appears: [line, fraction]
const REVEAL: Record<string, [number, number]> = {
  R: [0, 0], RR: [0, 0.12], RRR: [0, 0.26], RRRB: [0, 0.4], RRRBB: [0, 0.52], RRRBBB: [0, 0.64],
  RRB: [1, 0.15], RRBR: [1, 0.62], RRBB: [1, 0.75],
  RRBRB: [2, 0.1], RRBRBB: [2, 0.22], RRBBR: [2, 0.45], RRBBRB: [2, 0.6],
  RB: [3, 0.2], RBR: [3, 0.7],
  RBRR: [4, 0.1], RBRRB: [4, 0.2], RBRRBB: [4, 0.3], RBRB: [4, 0.5], RBRBR: [4, 0.62], RBRBRB: [4, 0.74],
};
const LEAF_AT: [number, number][] = [[0, 0.8], [2, 0.32], [2, 0.8], [4, 0.4], [4, 0.88]];

const Sol1Tree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const glow = ease(f, s(5, 0.1), 12);
  const ghostP: Pt = [COL_X(3), nodePos('RB')[1] + 130];
  const gAt = s(3, 0.5);
  return (
    <>
      <Stage>
        {/* edges */}
        {PREFIXES.filter((p) => p.length > 1).map((p) => {
          const a = nodePos(p.slice(0, -1));
          const b = nodePos(p);
          const t = s(...REVEAL[p]);
          return <Seg key={`e${p}`} a={[a[0] + 36, a[1]]} b={[b[0] - 36, b[1]]} color={GREY} w={6} p={ease(f, t, 8)} />;
        })}
        <Seg a={[nodePos('RB')[0] + 30, nodePos('RB')[1] + 20]} b={[ghostP[0] - 34, ghostP[1] - 10]} color={GREY} w={6} dash="10 9" p={ease(f, gAt, 8)} />
        {/* nodes */}
        {PREFIXES.map((p) => {
          const [x, y] = nodePos(p);
          const t = s(...REVEAL[p]);
          const sc = score(p);
          const tieNode = sc.r === sc.b;
          return (
            <g key={p}>
              <Marble x={x} y={y} c={p[p.length - 1] as 'R' | 'B'} r={34} s={pop(f, t)} />
              <Lbl p={[x, y + 56]} text={`${sc.r}–${sc.b}${tieNode ? ' tie' : ''}`} size={32} weight={800} color={tieNode ? C.green : C.muted} o={ease(f, t + 4, 8)} />
            </g>
          );
        })}
        {/* the ghost: blue would lead */}
        <Marble x={ghostP[0]} y={ghostP[1]} c="B" r={34} o={0.4 * ease(f, gAt, 8)} />
        <XS x={ghostP[0]} y={ghostP[1]} s={30} o={ease(f, gAt + 6, 8)} />
        <Lbl p={[ghostP[0], ghostP[1] + 56]} text="1–2 blue leads" size={32} weight={800} color={C.red} o={ease(f, gAt + 8, 8)} />
        {/* leaf numbers */}
        {LEAVES.map((_, i) => {
          const t = s(...LEAF_AT[i]);
          const sc = pop(f, t);
          const g = 1 + 0.18 * glow;
          return (
            <g key={i} transform={`translate(1330 ${ROW_Y(i)}) scale(${sc * g})`}>
              <circle r={38} fill={glow > 0.01 ? GREEN : C.card} stroke={GREEN} strokeWidth={6} />
              <text fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={glow > 0.01 ? '#fff' : GREEN} textAnchor="middle" dominantBaseline="central">
                {i + 1}
              </text>
            </g>
          );
        })}
      </Stage>
      <TexRow x={1450} y={190} start={s(5, 0.4)} size={54} tex={'\\dfrac{5\\text{ good}}{20\\text{ in all}}'} />
      <Eq x={1450} y={400} size={62} parts={[{ tex: '\\dfrac{5}{20}', start: s(6, 0.1) }, { tex: '= \\dfrac{1}{4}', start: s(6, 0.55), color: GREEN }]} />
      <Answer x={1700} y={730} value="C" start={s(6, 0.82)} chime={CHIME} />
    </>
  );
};

// ---- Solution 2: the grid ----
const GX = (x: number) => 230 + 150 * x;
const GY = (y: number) => 700 - 150 * y;
const gp = (x: number, y: number): Pt => [GX(x), GY(y)];
const WALK: [number, number][] = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3]];

type NumAt = Record<string, [number, number]>;
const NUM_AT: NumAt = {
  '0,0': [6, 0.15], '1,0': [6, 0.35], '2,0': [6, 0.55], '3,0': [6, 0.75],
  '0,1': [7, 0.55], '0,2': [7, 0.62], '0,3': [7, 0.69], '1,2': [7, 0.76], '1,3': [7, 0.83], '2,3': [7, 0.9],
  '1,1': [8, 0.75], '2,1': [9, 0.35], '3,1': [9, 0.85], '2,2': [10, 0.4], '3,2': [10, 0.9], '3,3': [11, 0.5],
};

/** A numbered dot: grey while it is walled off, white once the wall is gone. `c` 0→1 swaps walled value for the free one. */
const NumDot: React.FC<{ p: Pt; wallv: number; freev: number; t: number; c: number; r?: number; hi?: number }> = ({ p, wallv, freev, t, c, r = 44, hi = 0 }) => {
  const f = useCurrentFrame();
  const sc = pop(f, t);
  if (sc <= 0.01) return null;
  const off = wallv === 0;
  const greyO = off ? 1 - c : 0;
  const txt = (v: number, o: number, col: string) => (
    <text opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={col} textAnchor="middle" dominantBaseline="central">
      {v}
    </text>
  );
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${sc})`}>
      {hi > 0 && <circle r={r + 16 * hi} fill="none" stroke={C.green} strokeWidth={9} opacity={hi} />}
      <circle r={r} fill="#eef0f5" stroke={GREY} strokeWidth={5} opacity={greyO} />
      <circle r={r} fill={C.card} stroke={C.ink} strokeWidth={5} opacity={1 - greyO} />
      {off ? (
        <>
          {txt(0, greyO, C.muted)}
          {txt(freev, c, C.ink)}
        </>
      ) : (
        <>
          {txt(wallv, 1 - c, C.ink)}
          {txt(freev, c, C.ink)}
        </>
      )}
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const E12 = s(12, 0.02);
  const diag = ease(f, s(4, 0.1), 22);
  const lineFade = fadeTo(f, s(12, 0.1), 0, 14);
  const offList: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const tint = ease(f, s(4, 0.5), 14) * lineFade;
  const walkO = fadeTo(f, s(2, 0.0), 0, 14);
  const rings: { k: string; from: number; to: number }[] = [
    { k: '1,1', from: s(8, 0.2), to: s(9, 0.0) },
    { k: '2,1', from: s(9, 0.1), to: s(9, 0.6) },
    { k: '3,1', from: s(9, 0.6), to: s(10, 0.0) },
    { k: '2,2', from: s(10, 0.1), to: s(10, 0.55) },
    { k: '3,2', from: s(10, 0.55), to: s(11, 0.0) },
    { k: '3,3', from: s(11, 0.2), to: s(12, 0.0) },
  ];
  return (
    <>
      <Stage>
        <Card x={110} y={170} w={700} h={650} />
        {/* off-limits tint */}
        {offList.map(([x, y]) => (
          <circle key={`t${x}${y}`} cx={GX(x)} cy={GY(y)} r={50} fill="rgba(232,80,91,0.18)" opacity={tint} />
        ))}
        {/* dashed diagonal y = x */}
        <Seg a={[GX(0) - 26, GY(0) + 26]} b={[GX(3) + 26, GY(3) - 26]} color={GOLD} w={8} dash="16 12" p={diag} o={lineFade} />
        {/* plain dots */}
        {[0, 1, 2, 3].flatMap((y) =>
          [0, 1, 2, 3].map((x) => {
            const n = NUM_AT[`${x},${y}`];
            return f >= s(n[0], n[1]) ? null : <circle key={`d${x}${y}`} cx={GX(x)} cy={GY(y)} r={13} fill={C.ink} opacity={ease(f, 2, 10)} />;
          }),
        )}
        {/* sample walk */}
        {WALK.slice(1).map((q, i) => {
          const a = gp(...WALK[i]);
          const b = gp(...q);
          const isR = q[0] > WALK[i][0];
          const t = s(0, 0.12 + i * 0.12);
          const mid: Pt = [(a[0] + b[0]) / 2 + (isR ? 0 : 44), (a[1] + b[1]) / 2 - (isR ? 44 : 0)];
          return (
            <g key={i}>
              <Seg a={a} b={b} color={isR ? RED : BLU} w={13} p={ease(f, t, 9)} o={walkO} />
              <Lbl p={mid} text={isR ? 'R' : 'B'} size={50} color={isR ? RED_D : BLU_D} o={ease(f, t + 6, 8) * walkO} />
            </g>
          );
        })}
        {/* start / finish */}
        <circle cx={GX(0)} cy={GY(0)} r={30} fill="none" stroke={GREEN} strokeWidth={8} opacity={ease(f, s(2, 0.15), 8) * fadeTo(f, s(6, 0.1), 0, 8)} />
        <circle cx={GX(3)} cy={GY(3)} r={30} fill="none" stroke={VIO} strokeWidth={8} opacity={ease(f, s(2, 0.55), 8) * fadeTo(f, s(11, 0.45), 0, 8)} />
        <Lbl p={[GX(0) + 20, GY(0) + 78]} text="Start" color={GREEN} o={ease(f, s(2, 0.15), 8)} />
        <Lbl p={[GX(3) - 10, GY(3) - 92]} text="Finish" color={VIO} o={ease(f, s(2, 0.55), 8)} />
        {/* adding rule arrows into (2,1) */}
        <Arrow a={gp(1, 1)} b={gp(2, 1)} color={RED} o={ease(f, s(7, 0.2), 8) * fadeTo(f, s(8, 0.15), 0, 8)} />
        <Arrow a={gp(2, 0)} b={gp(2, 1)} color={BLU} o={ease(f, s(7, 0.38), 8) * fadeTo(f, s(8, 0.15), 0, 8)} />
        {/* numbers */}
        {Object.entries(NUM_AT).map(([k, [li, fr]]) => {
          const [x, y] = k.split(',').map(Number);
          const ring = rings.find((r) => r.k === k);
          const hi = ring ? ease(f, ring.from, 8) * fadeTo(f, ring.to, 0, 8) : 0;
          const c = y === 0 ? 0 : ease(f, s(12, 0.08 + 0.1 * (x + y)), 12);
          return <NumDot key={k} p={gp(x, y)} wallv={wall(x, y)} freev={binom(x, y)} t={s(li, fr)} c={c} hi={hi} />;
        })}
      </Stage>

      {/* right panel */}
      <Chip x={900} y={185} start={s(1, 0.2)} color={RED_D} end={E12}><MarbleIcon c="R" /> = step right →</Chip>
      <Chip x={900} y={285} start={s(1, 0.55)} color={BLU_D} end={E12}><MarbleIcon c="B" /> = step up ↑</Chip>
      <TextRow x={900} y={395} start={s(3, 0.35)} size={52} color={VIO} end={E12}>ups ≤ rights, at every step</TextRow>
      <TextRow x={900} y={480} start={s(4, 0.55)} size={48} color={C.green} end={E12}>touching the line is OK</TextRow>
      <TextRow x={900} y={565} start={s(5, 0.3)} size={46} color={C.ink} end={E12}>number on a dot = walks that reach it</TextRow>
      <TexRow x={900} y={645} start={s(7, 0.25)} size={52} color={VIO} tex={'\\text{dot} = \\text{left} + \\text{below}'} end={E12} />
      <TexRow x={900} y={735} start={s(8, 0.4)} size={62} tex={'0 + 1 = 1'} end={s(9, 0.05)} />
      <TexRow x={900} y={735} start={s(9, 0.1)} size={62} tex={'1 + 1 = 2'} end={s(10, 0.0)} />
      <TexRow x={1250} y={735} start={s(9, 0.6)} size={62} tex={'2 + 1 = 3'} end={s(10, 0.0)} />
      <TexRow x={900} y={735} start={s(10, 0.1)} size={62} tex={'0 + 2 = 2'} end={s(11, 0.0)} />
      <TexRow x={1250} y={735} start={s(10, 0.55)} size={62} tex={'2 + 3 = 5'} end={s(11, 0.0)} />
      <TexRow x={900} y={735} start={s(11, 0.3)} size={62} tex={'0 + 5 = 5'} end={E12} />
      {/* line 12: no wall */}
      <TextRow x={900} y={230} start={s(12, 0.25)} size={52} color={C.ink} end={s(13, 0)}>no line: 20 walks in all</TextRow>
      <TexRow x={900} y={330} start={s(12, 0.6)} size={60} color={GREEN} tex={'\\dfrac{5\\text{ good}}{20\\text{ in all}}'} end={s(13, 0)} />
      <Chip x={900} y={300} start={s(13, 0.15)} color={VIO}>list: small cases</Chip>
      <Chip x={900} y={430} start={s(13, 0.55)} color={GREEN}>grid: big cases</Chip>
    </>
  );
};

// ---- traps ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Card x={60} y={140} w={1010} h={330} o={ease(f, 3, 12)} />
        <Card x={1090} y={140} w={770} h={330} o={ease(f, s(2, 0), 12)} />
        <Card x={60} y={490} w={1010} h={310} o={ease(f, s(4, 0), 12)} />
        <Card x={1090} y={490} w={770} h={310} o={ease(f, s(6, 0), 12)} />
        {/* card A: 1/6 and 1/3 are not k/20 */}
        <XS x={430} y={365} o={ease(f, s(1, 0.3), 8)} />
        <XS x={900} y={365} o={ease(f, s(1, 0.85), 8)} />
        {/* card B */}
        <XS x={1620} y={235} o={ease(f, s(2, 0.8), 8)} />
        <CK x={1790} y={385} o={ease(f, s(3, 0.5), 8)} />
        {/* card C */}
        <MarbleRow s="RRRBBB" x={350} y={570} starts={[0, 1, 2, 3, 4, 5].map((i) => s(4, 0.3 + i * 0.05))} />
        <XS x={250} y={570} o={ease(f, s(4, 0.65), 8)} />
        <MarbleRow s="RBRBRB" x={350} y={725} starts={[0, 1, 2, 3, 4, 5].map((i) => s(5, 0.05 + i * 0.05))} />
        <CK x={800} y={725} o={ease(f, s(5, 0.55), 8)} />
        {/* card D */}
        <Marble x={1290} y={570} c="R" r={30} s={pop(f, s(6, 0.4))} />
        <XS x={1800} y={570} o={ease(f, s(6, 0.75), 8)} />
        <MarbleRow s="RBB" x={1150} y={725} starts={[0, 1, 2].map((i) => s(7, 0.2 + i * 0.12))} />
        <Lbl p={[1370, 725]} text="1 : 2" size={58} anchor="start" o={ease(f, s(7, 0.55), 8)} />
        <XS x={1580} y={725} o={ease(f, s(7, 0.7), 8)} s={24} />
        <Lbl p={[1620, 725]} text="blue ahead" size={44} color={C.red} anchor="start" o={ease(f, s(7, 0.72), 8)} />
      </Stage>
      <TexRow x={90} y={155} start={s(0, 0.3)} size={52} tex={'20\\text{ equal orders}\\;\\Rightarrow\\;\\text{answer} = \\dfrac{k}{20}'} />
      <Eq x={90} y={285} size={56} parts={[{ tex: '\\dfrac{1}{6} = \\dfrac{3\\tfrac13}{20}', start: s(1, 0.1), color: C.red }]} />
      <Eq x={520} y={285} size={56} parts={[{ tex: '\\dfrac{1}{3} = \\dfrac{6\\tfrac23}{20}', start: s(1, 0.6), color: C.red }]} />
      <Eq x={1120} y={160} size={52} parts={[{ tex: '\\dfrac{1}{3} = \\dfrac{5\\text{ good}}{15\\text{ bad}}', start: s(2, 0.3), color: C.red }]} />
      <Eq x={1120} y={310} size={52} parts={[{ tex: '\\dfrac{5\\text{ good}}{20\\text{ all}}', start: s(3, 0.35), color: C.green }]} />
      <TextRow x={1450} y={350} start={s(3, 0.4)} size={44} color={C.green}>divide by ALL</TextRow>
      <Eq x={90} y={505} size={56} parts={[{ tex: '\\dfrac{1}{20}', start: s(4, 0.15), color: C.red }]} />
      <TextRow x={90} y={700} start={s(5, 0.05)} size={40} color={C.ink}>also good:</TextRow>
      <TextRow x={850} y={700} start={s(5, 0.55)} size={44} color={C.green}>ties are OK</TextRow>
      <Eq x={1120} y={505} size={56} parts={[{ tex: '\\dfrac{1}{2}', start: s(6, 0.2), color: C.red }]} />
      <TextRow x={1340} y={545} start={s(6, 0.5)} size={40} color={C.ink}>only draw 1 checked</TextRow>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 210, width: 1000, background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: 52, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        Now the bag has <Tex tex="4" size={54} /> red and <Tex tex="2" size={54} /> blue marbles. All six are drawn.
        <div style={{ marginTop: 10, fontWeight: 900 }}>
          <Mark on={at(scene, 1, 0.3)}>P(blue never ahead of red) = ?</Mark>
        </div>
      </div>
      <Stage>
        <Bag x={1500} y={420} k={1.7} cols="RRBRRB" o={ease(f, at(scene, 0, 0.1), 12)} />
      </Stage>
      <Pill x={100} y={560} color={VIO} style={fadeUp(f, at(scene, 0, 0.3))}>same idea, new bag</Pill>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} head="New bag" lines={['4 red, 2 blue, all six drawn', 'Blue never ahead of red?']} />;

// ---- variant solution grid (5 x 3) ----
const VX = (x: number) => 210 + 150 * x;
const VY = (y: number) => 600 - 150 * y;
const VNUM: NumAt = {
  '0,0': [1, 0.05], '1,0': [1, 0.1], '2,0': [1, 0.15], '3,0': [1, 0.2], '4,0': [1, 0.25],
  '0,1': [1, 0.35], '0,2': [1, 0.4], '1,2': [1, 0.45],
  '1,1': [1, 0.5], '2,1': [1, 0.62], '3,1': [1, 0.74], '4,1': [1, 0.86],
  '2,2': [2, 0.15], '3,2': [2, 0.5], '4,2': [2, 0.85],
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const diag = ease(f, s(0, 0.5), 16);
  const offs: [number, number][] = [[0, 1], [0, 2], [1, 2]];
  return (
    <>
      <Stage>
        <Card x={110} y={190} w={800} h={500} />
        {offs.map(([x, y]) => (
          <circle key={`t${x}${y}`} cx={VX(x)} cy={VY(y)} r={50} fill="rgba(232,80,91,0.18)" opacity={ease(f, s(0, 0.75), 14)} />
        ))}
        <Seg a={[VX(0) - 26, VY(0) + 26]} b={[VX(2) + 26, VY(2) - 26]} color={GOLD} w={8} dash="16 12" p={diag} />
        {[0, 1, 2, 3, 4].flatMap((x) =>
          [0, 1, 2].map((y) => {
            const n = VNUM[`${x},${y}`];
            return f >= s(n[0], n[1]) ? null : <circle key={`d${x}${y}`} cx={VX(x)} cy={VY(y)} r={13} fill={C.ink} opacity={ease(f, 2, 10)} />;
          }),
        )}
        {Object.entries(VNUM).map(([k, [li, fr]]) => {
          const [x, y] = k.split(',').map(Number);
          const hi = x === 4 && y === 2 ? ease(f, s(2, 0.9), 8) * fadeTo(f, s(4, 0), 0, 8) : 0;
          return <NumDot key={k} p={[VX(x), VY(y)]} wallv={wall(x, y)} freev={wall(x, y)} t={s(li, fr)} c={0} hi={hi} />;
        })}
      </Stage>
      <Chip x={960} y={180} start={s(0, 0.25)} color={RED_D}><MarbleIcon c="R" /> × 4 → right</Chip>
      <Chip x={960} y={275} start={s(0, 0.6)} color={BLU_D}><MarbleIcon c="B" /> × 2 ↑ up</Chip>
      <Eq x={960} y={390} size={62} parts={[{ tex: '\\dfrac{6\\cdot 5}{2\\cdot 1}', start: s(3, 0.25) }, { tex: '= 15', start: s(3, 0.8) }]} />
      <Eq x={960} y={580} size={62} parts={[{ tex: '\\dfrac{9}{15}', start: s(4, 0.1) }, { tex: '= \\dfrac{3}{5}', start: s(4, 0.55), color: GREEN }]} />
      <Answer x={1600} y={600} value="3/5" start={s(4, 0.86)} chime={CHIME} />
      <TextRow x={960} y={770} start={s(5, 0.25)} size={44} color={C.muted}>more reds, fewer ways to fall behind</TextRow>
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { text: string; color: string }[] = [
    { text: 'Order matters? Turn it into a walk on a grid.', color: GREEN },
    { text: 'Walks never above the line ÷ all walks', color: VIO },
  ];
  const RX = (x: number) => 1330 + 140 * x;
  const RY = (y: number) => 640 - 140 * y;
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 220 + i * 250, width: 1050, background: C.card, borderRadius: 28, padding: '34px 44px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 900, color: r.color, lineHeight: 1.25, ...fadeUp(f, at(scene, i, 0.15)) }}>
          {r.text}
        </div>
      ))}
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.5), 14)}>
          <Card x={1220} y={180} w={560} h={560} />
          <Seg a={[RX(0) - 24, RY(0) + 24]} b={[RX(2) + 24, RY(2) - 24]} color={GOLD} w={8} dash="16 12" />
          {[0, 1, 2].flatMap((x) =>
            [0, 1, 2].map((y) => <NumDot key={`${x}${y}`} p={[RX(x), RY(y)]} wallv={wall(x, y)} freev={wall(x, y)} t={at(scene, 0, 0.55 + 0.02 * (x + y))} c={0} r={42} />),
          )}
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  'sol1-tree': Sol1Tree,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the bag and the first three draws, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Red never', <span key="b" style={{ color: VIO }}>behind?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Bag x={340} y={190} k={1.5} cols="RBRBRB" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <Slot x={80 + i * 104} y={520} r={44} />
          {i < 3 ? (
            <Marble x={80 + i * 104} y={520} c={'RBR'[i] as 'R' | 'B'} r={44} />
          ) : (
            <text x={80 + i * 104} y={522} fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={C.muted} textAnchor="middle" dominantBaseline="central">
              ?
            </text>
          )}
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
