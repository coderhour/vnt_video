import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-16-digits-2-and-5';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const BL = C.blue; // digit 2
const AM = C.amber; // digit 5
const VI = C.violet; // overlap / neither
const GR = C.primary; // tallies
const RD = C.red; // traps
const OK = C.green; // the answer
const TEAL = '#0ea5a4'; // variant digit 0
const GREY = '#9aa3b5';
const NEVER = 1e6;

// ---------- numbers (same as verify.py) ----------
const four = (n: number) => String(n).length === 4;
let both = 0;
for (let n = 1000; n < 10000; n++) if (four(n) && String(n).includes('2') && String(n).includes('5')) both++;
if (both !== 920) throw new Error('count changed');

const dcol = (d: string) => (d === '2' ? BL : d === '5' ? AM : GREY);

// ---------- pieces ----------
const Tile: React.FC<{ x: number; y: number; d: string; size?: number; col?: string; o?: number; s?: number; ring?: string; ghost?: boolean; glow?: number }> = ({ x, y, d, size = 110, col, o = 1, s = 1, ring, ghost, glow = 0 }) => {
  if (o <= 0 || s <= 0) return null;
  const c = col ?? dcol(d);
  const h = size / 2;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 && <rect x={-h - 14} y={-h - 14} width={size + 28} height={size + 28} rx={size * 0.28} fill={c} opacity={0.3 * glow} />}
      {ghost ? <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill="#fff" stroke={c} strokeWidth={5} strokeDasharray="10 8" /> : <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill={c} />}
      {ring && <rect x={-h - 6} y={-h - 6} width={size + 12} height={size + 12} rx={size * 0.24} fill="none" stroke={ring} strokeWidth={6} />}
      <text y={size * 0.03} fill={ghost ? c : '#fff'} fontFamily={NUNITO} fontWeight={900} fontSize={size * 0.64} textAnchor="middle" dominantBaseline="central">
        {d}
      </text>
    </g>
  );
};

/** A number as a row of tiles; tile i at x + i*gap. */
const NRow: React.FC<{ s: string; x: number; y: number; size?: number; gap?: number; start?: number; o?: number; cols?: Record<number, string>; ring?: Record<number, string> }> = ({ s, x, y, size = 84, gap, start, o = 1, cols, ring }) => {
  const f = useCurrentFrame();
  const g = gap ?? size * 1.18;
  return (
    <>
      {s.split('').map((c, i) => (
        <Tile key={i} d={c} x={x + i * g} y={y} size={size} o={o} col={cols?.[i]} ring={ring?.[i]} s={start !== undefined ? pop(f, start + i * 3) : 1} />
      ))}
    </>
  );
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 24 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RD} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={OK} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 60, color, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)` }}>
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

/** A centered chip (width-independent). */
const CChip: React.FC<{ y: number; start: number; color?: string; size?: number; end?: number; children: React.ReactNode }> = ({ y, start, color = C.ink, size = 56, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `translateY(${(1 - ease(f, start, 10)) * 20}px)` }}>
      <div style={{ background: C.card, border: `5px solid ${color}`, color, borderRadius: 999, padding: '6px 38px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );
};

// ---------- Figure A: the digit slots ----------
type Fill = { i: number; d: string; col?: string; s: number; e?: number };
type Cnt = { i: number; t: string; s: number; c?: string; e?: number };
const sx = (i: number, cx: number, k: number, n = 4) => cx + (i - (n - 1) / 2) * 174 * k;

const SlotFig: React.FC<{ cx: number; cy: number; k?: number; n?: number; o?: number; not0?: number; strike0?: number; glow?: number; fills?: Fill[]; chips?: Cnt[] }> = ({ cx, cy, k = 1, n = 4, o = 1, not0, strike0, glow = 0, fills = [], chips = [] }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const w = 150 * k;
  const h = 170 * k;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          {i === 0 && glow > 0 && <rect x={sx(0, cx, k, n) - w / 2 - 12} y={cy - h / 2 - 12} width={w + 24} height={h + 24} rx={30 * k} fill={VI} opacity={0.28 * glow} />}
          <rect x={sx(i, cx, k, n) - w / 2} y={cy - h / 2} width={w} height={h} rx={26 * k} fill="#eef0f5" stroke={i === 0 && glow > 0 ? VI : '#c9cfdb'} strokeWidth={5} strokeDasharray="12 9" />
        </g>
      ))}
      {fills.map((q, j) => (
        <Tile key={j} d={q.d} col={q.col} x={sx(q.i, cx, k, n)} y={cy} size={140 * k} s={pop(f, q.s)} o={q.e !== undefined ? fadeTo(f, q.e, 0, 8) : 1} />
      ))}
      {strike0 !== undefined && (
        <g opacity={ease(f, strike0, 10)}>
          <Tile d="0" col={RD} x={sx(0, cx, k, n)} y={cy} size={140 * k} ghost />
          <line x1={sx(0, cx, k, n) - 62 * k} y1={cy + 62 * k} x2={sx(0, cx, k, n) + 62 * k} y2={cy - 62 * k} stroke={RD} strokeWidth={9} strokeLinecap="round" />
        </g>
      )}
      {not0 !== undefined && <Lbl p={[sx(0, cx, k, n), cy - h / 2 - 34]} text="not 0" size={48} color={C.muted} o={ease(f, not0, 10)} />}
      {chips.map((q, j) => {
        const p = pop(f, q.s);
        const op = q.e !== undefined ? fadeTo(f, q.e, 0, 8) : 1;
        const x = sx(q.i, cx, k, n);
        const y = cy + h / 2 + 56;
        return (
          <g key={j} opacity={op} transform={`translate(${x} ${y}) scale(${p})`}>
            <rect x={-56} y={-36} width={112} height={72} rx={36} fill={C.card} stroke={q.c ?? GR} strokeWidth={5} />
            <text fill={q.c ?? GR} fontFamily={NUNITO} fontWeight={900} fontSize={q.t.length > 3 ? 40 : 52} textAnchor="middle" dominantBaseline="central" y={2}>
              {q.t}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** Digits that can't be: small tiles with red crosses, label before. */
const Struck: React.FC<{ x: number; y: number; ds: { d: string; col?: string }[]; start: number; end?: number; label?: string }> = ({ x, y, ds, start, end, label = "can't be" }) => {
  const f = useCurrentFrame();
  const op = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <g opacity={op}>
      <Lbl p={[x, y]} text={label} size={48} color={C.muted} anchor="start" />
      {ds.map((q, i) => (
        <g key={i}>
          <Tile d={q.d} col={q.col} x={x + 250 + i * 112} y={y} size={88} s={pop(f, start + 4 + i * 4)} />
          <line x1={x + 250 + i * 112 - 54} y1={y + 54} x2={x + 250 + i * 112 + 54} y2={y - 54} stroke={RD} strokeWidth={7} strokeLinecap="round" opacity={0.75 * ease(f, start + 12 + i * 4, 8)} />
        </g>
      ))}
    </g>
  );
};

// ---------- question card ----------
const CHOICES = ['840', '920', '974', '1200', '1432'];
const CW = 300;
const CGAP = 30;
const cx5 = (i: number) => (1920 - (5 * CW + 4 * CGAP)) / 2 + CW / 2 + i * (CW + CGAP);

const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; pulse?: (i: number) => number; red?: number; size?: number; w?: number; gap?: number; x?: number; hi?: number }> = ({ y, start, pulse, red, size = 56, w = CW, gap = CGAP, x, hi }) => {
  const f = useCurrentFrame();
  const left = x ?? (1920 - (5 * w + 4 * gap)) / 2;
  return (
    <div style={{ position: 'absolute', left, top: y, display: 'flex', gap }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const isRed = red !== undefined && i === 2 ? ease(f, red, 8) : 0;
        const act = hi === i ? 1 : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), width: w, justifyContent: 'center', background: isRed > 0 ? '#fdeaea' : C.card, borderRadius: 18, padding: '8px 0', display: 'flex', alignItems: 'center', boxShadow: isRed > 0 ? `0 0 0 ${5 * Math.max(isRed, on)}px ${RD}` : on > 0.05 || act ? `0 0 0 ${5 * Math.max(on, act)}px ${VI}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.68, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900, color: isRed > 0 ? RD : C.ink }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const Sweep: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: p > 0 ? 900 : 600 }}>{children}</span>
  );
};

const QCard: React.FC<{ y?: number; w?: number; h2?: number; m2?: number; m5?: number }> = ({ y = 140, w = 1720, h2, m2 = NEVER, m5 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: (1920 - w) / 2, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: 54, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 6), minHeight: h2 }}>
      How many four-digit numbers contain{' '}
      <Sweep on={m2} color="rgba(60,131,246,0.28)">at least one digit 2</Sweep> and{' '}
      <Sweep on={m5} color="rgba(245,159,10,0.32)">at least one digit 5</Sweep>?
    </div>
  );
};

const FigY = 660;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (t: number) => at(scene, 0, t);
  const drop = ease(f, s(0.55), 18);
  const bob = (ph: number) => Math.sin((f + ph) / 16) * 6;
  return (
    <>
      <QCard />
      <ChoiceRow y={400} start={(i) => 8 + i * 3} red={s(0.2)} />
      <Chip x={cx5(2) - 110} y={496} start={s(0.22)} color={RD} size={44} pad={22}>tempting</Chip>
      <Stage>
        <SlotFig cx={960} cy={FigY} fills={[]} />
        <Tile d="2" x={330} y={FigY + bob(0)} size={120} s={pop(f, 6)} />
        <Tile d="5" x={1590} y={FigY + bob(8)} size={120} s={pop(f, 9)} />
        {drop > 0 && <Tile d="0" col={RD} x={sx(0, 960, 1)} y={FigY - 330 + 330 * drop} size={140} o={Math.min(1, drop * 3)} />}
        <Lbl p={[sx(0, 960, 1) + 78, FigY - 98]} text="?" size={80} color={RD} o={ease(f, s(0.8), 10)} />
      </Stage>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard m2={s(1, 0.55)} m5={s(1, 0.8)} />
      <ChoiceRow y={400} start={() => 0} pulse={(i) => s(2, [0.1, 0.26, 0.42, 0.64, 0.82][i])} />
      <Stage>
        <SlotFig cx={960} cy={FigY} />
        <Tile d="2" x={330} y={FigY} size={120} />
        <Tile d="5" x={1590} y={FigY} size={120} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 800, opacity: 0 * f }} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const fig = fadeTo(f, s(1, 0.05), 0, 10);
  return (
    <>
      <Eq x={640} y={150} tex={'1000 \\;\\text{to}\\; 9999'} start={s(0, 0.15)} size={84} />
      <Stage>
        <SlotFig cx={960} cy={500} o={fig} not0={s(0, 0.45)} strike0={s(0, 0.5)} />
        {/* 5222 counts */}
        <g opacity={ease(f, s(1, 0.12), 10)}>
          <rect x={150} y={380} width={780} height={330} rx={30} fill={C.card} stroke={OK} strokeWidth={5} />
          <NRow s="5222" x={270} y={510} size={110} gap={126} start={s(1, 0.12)} />
          <CK x={820} y={510} o={ease(f, s(1, 0.3), 8)} s={36} />
          <Lbl p={[540, 640]} text="has a 2 and a 5" size={48} color={OK} o={ease(f, s(1, 0.32), 8)} />
        </g>
        <g opacity={ease(f, s(1, 0.5), 10)}>
          <rect x={990} y={380} width={780} height={330} rx={30} fill={C.card} stroke={RD} strokeWidth={5} />
          <NRow s="2200" x={1110} y={510} size={110} gap={126} start={s(1, 0.5)} />
          <XS x={1660} y={510} s={34} o={ease(f, s(1, 0.68), 8)} />
          <Lbl p={[1380, 640]} text="no 5" size={50} color={RD} o={ease(f, s(1, 0.7), 8)} />
        </g>
      </Stage>
    </>
  );
};

// ---------- pause ----------
const Pause: React.FC<{ scene: Scene; head: string; chips?: boolean; children?: React.ReactNode }> = ({ scene, head, chips, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 180, width: 1040, background: C.card, borderRadius: 32, padding: '34px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 42, fontWeight: 700, color: C.muted, marginBottom: 10 }}>{head}</div>
        {children}
      </div>
      {chips && <ChoiceRow y={640} start={() => 8} size={44} w={196} gap={14} x={100} />}
      <Countdown scene={scene} seconds={5} x={1520} y={480} tick={TICK} />
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene} head="Four-digit numbers" chips>
    At least one digit <span style={{ color: BL }}>2</span> and at least one digit <span style={{ color: AM }}>5</span>. How many?
  </Pause>
);
const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} head="Your turn">
    Three-digit numbers with at least one <span style={{ color: TEAL }}>0</span> and at least one <span style={{ color: AM }}>5</span>. How many?
  </Pause>
);

// ---------- Solution 1 ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const ch = (i: number, t: number, v: string): Cnt => ({ i, t: v, s: s(1, t) });
  return (
    <>
      <CChip y={150} start={s(0, 0.45)} color={GR} size={56}>
        count the misses = <span style={{ color: BL }}>no 2</span>, or <span style={{ color: AM }}>no 5</span>
      </CChip>
      <Stage>
        <SlotFig cx={960} cy={480} not0={0} chips={[ch(0, 0.3, '9'), ch(1, 0.42, '10'), ch(2, 0.54, '10'), ch(3, 0.66, '10')]} />
      </Stage>
      <Eq x={440} y={660} tex={'9 \\times 10 \\times 10 \\times 10 = 9000'} start={s(1, 0.76)} size={84} color={GR} />
      <div style={{ position: 'absolute', left: 1530, top: 112, background: GR, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 46, fontWeight: 900, ...fadeUp(f, s(1, 0.82), 10) }}>total 9000</div>
    </>
  );
};

// Venn: the 9000 numbers as a rectangle, the two "miss" piles as circles
const VX = { x0: 1000, y0: 215, w: 860, h: 575, r: 225, cy: 505, ax: 1290, bx: 1570 };
type VennT = { blue?: number; amber?: number; lens?: number; lensTag?: number; neither?: number; twice?: number; misses?: number; rest?: number };
const Venn: React.FC<VennT & { id: string }> = ({ id, blue = NEVER, amber = NEVER, lens = NEVER, lensTag = NEVER, neither = NEVER, twice = NEVER, misses = NEVER, rest = NEVER }) => {
  const f = useCurrentFrame();
  const { x0, y0, w, h, r, cy, ax, bx } = VX;
  const lensX = (ax + bx) / 2;
  const flash = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - twice) / 40)));
  return (
    <g>
      <defs>
        <clipPath id={`${id}a`}>
          <circle cx={ax} cy={cy} r={r} />
        </clipPath>
        <mask id={`${id}m`}>
          <rect x={x0} y={y0} width={w} height={h} fill="#fff" />
          <circle cx={ax} cy={cy} r={r} fill="#000" />
          <circle cx={bx} cy={cy} r={r} fill="#000" />
        </mask>
      </defs>
      <rect x={x0} y={y0} width={w} height={h} rx={28} fill={C.card} stroke={C.line} strokeWidth={5} />
      <rect x={x0} y={y0} width={w} height={h} rx={28} fill={OK} opacity={0.16 * ease(f, rest, 14)} mask={`url(#${id}m)`} />
      <circle cx={ax} cy={cy} r={r} fill={BL} opacity={0.2 * ease(f, blue, 14) + 0.18 * ease(f, misses, 14)} />
      <circle cx={bx} cy={cy} r={r} fill={AM} opacity={0.22 * ease(f, amber, 14) + 0.18 * ease(f, misses, 14)} />
      <circle cx={bx} cy={cy} r={r} fill={VI} opacity={0.42 * ease(f, lens, 14) + 0.5 * flash} clipPath={`url(#${id}a)`} />
      <circle cx={ax} cy={cy} r={r} fill="none" stroke={BL} strokeWidth={8} opacity={ease(f, 0, 14)} />
      <circle cx={bx} cy={cy} r={r} fill="none" stroke={AM} strokeWidth={8} opacity={ease(f, 0, 14)} />
      <Lbl p={[ax - 90, cy - 22]} text="no 2" size={50} color={BL} o={ease(f, blue, 10)} />
      <Lbl p={[ax - 90, cy + 34]} text="5832" size={56} color={BL} o={ease(f, blue, 10)} />
      <Lbl p={[bx + 90, cy - 22]} text="no 5" size={50} color="#c27c00" o={ease(f, amber, 10)} />
      <Lbl p={[bx + 90, cy + 34]} text="5832" size={56} color="#c27c00" o={ease(f, amber, 10)} />
      <Lbl p={[lensX, cy - 105]} text="neither" size={48} color={VI} o={ease(f, neither, 10)} />
      <Lbl p={[lensX, cy - 55]} text="3584" size={50} color={VI} o={ease(f, neither, 10)} />
      <g transform={`translate(${lensX} ${cy + 60}) scale(${1 + 0.15 * flash})`} opacity={ease(f, twice, 8)}>
        <circle r={46} fill={VI} />
        <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central">
          ×2
        </text>
      </g>
      <Lbl p={[x0 + w / 2, y0 + 38]} text="misses: 8080" size={54} color={RD} o={ease(f, misses, 10)} />
      {lensTag < NEVER && (
        <g opacity={ease(f, lensTag, 10)}>
          <g transform={`translate(${lensX} ${cy - 40 + (1 - pop(f, lensTag)) * -200}) scale(${Math.max(0.01, pop(f, lensTag))})`}>
            <rect x={-82} y={-38} width={164} height={76} rx={18} fill={VI} />
            <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central">
              3100
            </text>
          </g>
          <Lbl p={[lensX, cy + 32]} text="both" size={48} color={VI} />
        </g>
      )}
    </g>
  );
};

const Piles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const CXs = 360;
  const CYs = 290;
  const k = 0.7;
  return (
    <>
      <div style={{ position: 'absolute', left: 1530, top: 112, background: GR, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 46, fontWeight: 900 }}>total 9000</div>
      <Stage>
        <SlotFig cx={CXs} cy={CYs} k={k} not0={0} chips={[{ i: 0, t: '8', s: s(0, 0.55), c: BL }, { i: 1, t: '9', s: s(1, 0.2), c: BL }, { i: 2, t: '9', s: s(1, 0.28), c: BL }, { i: 3, t: '9', s: s(1, 0.36), c: BL }]} />
        <Struck x={110} y={490} start={s(0, 0.2)} end={s(1, 0)} ds={[{ d: '0', col: GREY }, { d: '2' }]} />
        <Venn id="pv" blue={s(1, 0.92)} amber={s(2, 0.7)} lensTag={s(3, 0.35)} />
      </Stage>
      <Eq x={110} y={470} tex={'8 \\times 9 \\times 9 \\times 9 = 5832'} start={s(1, 0.6)} size={64} color={BL} end={s(2, 0)} />
      <Eq x={110} y={590} tex={'8 \\times 9 \\times 9 \\times 9 = 5832'} start={s(2, 0.3)} size={64} color="#c27c00" />
      {f < 0 && null}
    </>
  );
};

const Overlap: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const k = 0.7;
  return (
    <>
      <div style={{ position: 'absolute', left: 1530, top: 112, background: GR, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 46, fontWeight: 900 }}>total 9000</div>
      <Stage>
        <SlotFig cx={360} cy={290} k={k} not0={0} chips={[{ i: 0, t: '7', s: s(0, 0.55), c: VI }, { i: 1, t: '8', s: s(1, 0.2), c: VI }, { i: 2, t: '8', s: s(1, 0.4), c: VI }, { i: 3, t: '8', s: s(1, 0.6), c: VI }]} />
        <Struck x={110} y={490} start={s(0, 0.25)} end={s(1, 0)} ds={[{ d: '0', col: GREY }, { d: '2' }, { d: '5' }]} />
        <Venn id="ov" blue={0} amber={0} neither={s(1, 0.85)} twice={s(2, 0.5)} misses={s(3, 0.5)} rest={s(4, 0.55)} />
      </Stage>
      <Eq x={110} y={470} tex={'7 \\times 8 \\times 8 \\times 8 = 3584'} start={s(1, 0.7)} size={64} color={VI} end={s(2, 0)} />
      <Eq x={110} y={470} tex={'5832 + 5832 = 11664'} start={s(2, 0.45)} size={64} end={s(4, 0.1)} />
      <Eq x={110} y={565} tex={'11664 - 3584 = 8080'} start={s(3, 0.45)} size={64} color={RD} end={s(4, 0.1)} />
      <Eq x={110} y={470} tex={'9000 - 8080 = 920'} start={s(4, 0.45)} size={72} color={OK} />
      <ConfettiAnswer start={s(4, 0.88)} />
    </>
  );
};

const ConfettiAnswer: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Chip x={640} y={640} start={start} color="#fff" bg={OK} size={60}>Choice B</Chip>
    <Answer x={400} y={690} value="920" start={start} chime={CHIME} />
  </>
);

// ---------- Solution 2 ----------
const TY = { root: 235, box: 500, num: 610 };
const BX = [230, 510, 790];

const Tree: React.FC<{ hi?: [number, number, number]; show: number; nums?: (number | null)[]; seven?: boolean }> = ({ hi = [NEVER, NEVER, NEVER], show, nums = [], seven }) => {
  const f = useCurrentFrame();
  const col = [BL, AM, VI];
  return (
    <g opacity={ease(f, show, 12)}>
      {BX.map((x, i) => (
        <line key={i} x1={510} y1={TY.root + 45} x2={x} y2={TY.box - 55} stroke="#c9cfdb" strokeWidth={6} strokeLinecap="round" />
      ))}
      <rect x={360} y={TY.root - 45} width={300} height={90} rx={45} fill={C.card} stroke={C.ink} strokeWidth={5} />
      <Lbl p={[510, TY.root]} text="first digit" size={48} />
      {BX.map((x, i) => {
        const on = ease(f, hi[i], 10);
        const w = i === 2 ? 270 : 190;
        return (
          <g key={i}>
            {on > 0 && <rect x={x - w / 2 - 12} y={TY.box - 67} width={w + 24} height={134} rx={34} fill={col[i]} opacity={0.22 * on} />}
            <rect x={x - w / 2} y={TY.box - 55} width={w} height={110} rx={28} fill={C.card} stroke={col[i]} strokeWidth={on > 0 ? 9 : 5} />
            <Lbl p={[x, TY.box]} text={i === 2 ? (seven ? 'other 7' : 'other') : i === 0 ? '2' : '5'} size={i === 2 ? 52 : 76} color={col[i]} />
            {nums[i] != null && <Lbl p={[x, TY.num]} text={String(nums[i])} size={76} color={GR} />}
          </g>
        );
      })}
    </g>
  );
};

const Case12: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const mini = (d: string, c: string, tag: string, tagC: string, st: number, en: number) => (
    <g opacity={ease(f, st, 10) * fadeTo(f, en, 0, 10)}>
      <SlotFig cx={1430} cy={270} k={0.62} fills={[{ i: 0, d, col: c, s: st }]} />
      <Lbl p={[1430, 400]} text={tag} size={50} color={tagC} />
    </g>
  );
  return (
    <>
      <Stage>
        <Tree show={s(0, 0.2)} hi={[s(1, 0.1), s(4, 0.1), NEVER]} nums={[f >= s(3, 0.7) ? 271 : null, f >= s(4, 0.6) ? 271 : null, null]} />
        {/* L1: the first slot of Figure A glows */}
        <g opacity={fadeTo(f, s(1, 0.05), 0, 10)}>
          <SlotFig cx={1430} cy={270} k={0.62} glow={ease(f, s(0, 0.5), 12)} not0={NEVER} />
        </g>
        {mini('2', BL, 'need a 5', AM, s(1, 0.2), s(4, 0))}
        {mini('5', AM, 'need a 2', BL, s(4, 0.25), NEVER)}
      </Stage>
      <Eq x={1000} y={450} tex={'10 \\times 10 \\times 10 = 1000'} start={s(2, 0.2)} size={60} end={s(4, 0)} />
      <TextRow x={1670} y={466} start={s(2, 0.4)} size={48} color={C.muted} end={s(4, 0)}>endings</TextRow>
      <Eq x={1000} y={545} tex={'9 \\times 9 \\times 9 = 729'} start={s(2, 0.7)} size={60} color={RD} end={s(4, 0)} />
      <TextRow x={1670} y={561} start={s(2, 0.88)} size={48} color={C.muted} end={s(4, 0)}>no 5</TextRow>
      <Eq x={1000} y={640} tex={'1000 - 729 = 271'} start={s(3, 0.45)} size={66} color={GR} end={s(4, 0)} />
    </>
  );
};

const OTHERS = ['1', '3', '4', '6', '7', '8', '9'];
const XL = ['0', '1', '3', '4', '6', '7', '8', '9'];
const ORDERS = ['25x', '2x5', '52x', '5x2', 'x25', 'x52'];
const oc = (c: string) => (c === '2' ? BL : c === '5' ? AM : VI);

const Case3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const lo = fadeTo(f, s(8, 0), 0, 10);
  const R = (a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10);
  return (
    <>
      <Stage>
        <Tree seven show={0} hi={[NEVER, NEVER, s(0, 0.1)]} nums={[271, 271, f >= s(6, 0.7) ? 378 : null]} />
        {/* L1: the seven other digits */}
        <g opacity={lo}>
          {OTHERS.map((d, i) => (
            <Tile key={d} d={d} col={GREY} x={170 + i * 82} y={735} size={64} s={pop(f, s(0, 0.35 + i * 0.05))} />
          ))}
          <Lbl p={[800, 735]} text="7" size={72} color={GR} anchor="start" o={ease(f, s(0, 0.82), 10)} />
        </g>
        {/* L2: mini slots */}
        <g opacity={R(s(1, 0.5), s(2, 0))}>
          <SlotFig cx={1430} cy={270} k={0.62} fills={[]} />
          <Lbl p={[1430, 400]} text="need a 2 AND a 5" size={50} color={C.ink} />
        </g>
        {/* L3: the three tiles 2 5 x, and x's 8 choices */}
        <g opacity={R(s(2, 0.1), s(3, 0))}>
          <Tile d="2" x={1100} y={270} size={90} s={pop(f, s(2, 0.12))} />
          <Tile d="5" x={1220} y={270} size={90} s={pop(f, s(2, 0.2))} />
          <Tile d="x" col={VI} x={1340} y={270} size={90} s={pop(f, s(2, 0.28))} />
          <Lbl p={[1620, 270]} text="8 choices" size={52} color={VI} o={ease(f, s(2, 0.45), 10)} />
        </g>
        <g opacity={R(s(2, 0.5), s(3, 0))}>
          {XL.map((d, i) => (
            <Tile key={d} d={d} col={d === '0' ? RD : GREY} x={1030 + i * 98} y={430} size={78} s={pop(f, s(2, 0.52 + i * 0.03))} ring={d === '0' ? RD : undefined} />
          ))}
          <Lbl p={[1030, 520]} text="0 included" size={48} color={RD} anchor="start" o={ease(f, s(2, 0.82), 10)} />
        </g>
        {/* L4: six orders */}
        {ORDERS.map((o, i) => (
          <g key={o} opacity={R(s(3, 0.2 + i * 0.07), s(4, 0))}>
            {o.split('').map((c, j) => (
              <Tile key={j} d={c} col={oc(c)} x={1060 + (i % 3) * 270 + j * 78} y={310 + Math.floor(i / 3) * 100} size={68} />
            ))}
          </g>
        ))}
        {/* L5: the repeated-digit endings */}
        {[['225', '252', '522'], ['552', '525', '255']].map((row, r) => (
          <g key={r} opacity={R(s(4, 0.2 + r * 0.45), s(5, 0))}>
            {row.map((n, i) => (
              <g key={n}>
                {n.split('').map((c, j) => (
                  <Tile key={j} d={c} col={oc(c)} x={1050 + i * 260 + j * 70} y={330 + r * 95} size={62} />
                ))}
              </g>
            ))}
            <Lbl p={[1830, 330 + r * 95]} text="3" size={62} color={GR} anchor="end" o={ease(f, s(4, 0.3 + r * 0.45), 10)} />
          </g>
        ))}
      </Stage>
      <Eq x={1000} y={490} tex={'3 \\times 2 \\times 1 = 6'} start={s(3, 0.5)} size={60} end={s(4, 0)} />
      <Eq x={1000} y={575} tex={'8 \\times 6 = 48'} start={s(3, 0.85)} size={60} end={s(5, 0.5)} />
      <Eq x={1000} y={570} tex={'48 + 3 + 3 = 54'} start={s(5, 0.5)} size={66} color={GR} />
      <TextRow x={1580} y={592} start={s(5, 0.7)} size={48} color={C.muted}>endings</TextRow>
      <Eq x={1000} y={655} tex={'7 \\times 54 = 378'} start={s(6, 0.5)} size={66} color={VI} />
      <Eq x={1060} y={740} tex={'271 + 271 + 378 = 920'} start={s(7, 0.6)} size={64} color={OK} />
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
        <CK x={1020} y={782} o={ease(f, s(7, 0.85), 8)} s={30} />
      </svg>
      <Chip x={90} y={700} start={s(8, 0.45)} color={GR} size={38} pad={22}>
        One spot with its own rules? Split on it.
      </Chip>
    </>
  );
};

// ---------- traps ----------
const CARD = { x: 150, y: 235, w: 1620, h: 550 };

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = (a: number, b: number) => ease(f, a, 12) * fadeTo(f, b, 0, 12);
  const hi = f < s(3, 0) ? 2 : f < s(6, 0) ? 4 : f < s(9, 0) ? 3 : 0;
  const gC = g(s(0, 0), s(3, 0));
  const gE = g(s(3, 0), s(6, 0));
  const gD = g(s(6, 0), s(9, 0));
  const gA = g(s(9, 0), NEVER);
  const TT = (st: number, text: string, end: number) => (
    <TextRow x={200} y={252} start={st} size={52} color={RD} end={end}>
      {text}
    </TextRow>
  );
  // D animation (L8): the 2 hops through 4 spots, then the 5 through 3
  const t8 = Math.max(0, Math.min(1, (f - s(7, 0.05)) / Math.max(1, at(scene, 7, 0.9) - at(scene, 7, 0.05))));
  const twoSpots = [3, 2, 1, 0];
  const fiveSpots = [1, 2, 3];
  const twoI = t8 < 0.3 ? twoSpots[Math.min(3, Math.floor((t8 / 0.3) * 4))] : 0;
  const fiveI = t8 < 0.3 ? -1 : fiveSpots[Math.min(2, Math.floor(((t8 - 0.3) / 0.3) * 3))];
  const phase2 = t8 >= 0.3 && t8 < 0.6;
  const D8 = (x: number) => sx(x, 640, 0.85);
  return (
    <>
      <ChoiceRow y={140} start={(i) => 4 + i} size={44} w={210} gap={16} x={355} hi={hi >= 0 ? hi : undefined} />
      <div style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, 4, 10) }} />
      {/* ---- C 974 ---- */}
      <div style={{ opacity: gC }}>{TT(s(0, 0.1), 'If a number could start with 0', s(3, 0))}</div>
      <Stage>
        <g opacity={ease(f, s(1, 0.1), 12) * fadeTo(f, s(3, 0), 0, 12)}>
          {[250, 430, 640, 840].map((x, i) => (
            <line key={x} x1={540} y1={405} x2={x} y2={500} stroke={i === 3 ? RD : '#c9cfdb'} strokeWidth={6} strokeLinecap="round" />
          ))}
          <rect x={410} y={360} width={260} height={90} rx={45} fill={C.card} stroke={C.ink} strokeWidth={5} />
          <Lbl p={[540, 405]} text="first digit" size={48} />
          {[['2', 250, 130, BL], ['5', 430, 130, AM], ['other', 640, 180, VI], ['0', 840, 120, RD]].map(([t, x, w, c]) => (
            <g key={String(t)}>
              <rect x={Number(x) - Number(w) / 2} y={500} width={Number(w)} height={100} rx={26} fill={C.card} stroke={String(c)} strokeWidth={t === '0' ? 9 : 5} />
              <Lbl p={[Number(x), 550]} text={String(t)} size={t === 'other' ? 50 : 70} color={String(c)} />
            </g>
          ))}
          <Lbl p={[840, 650]} text="54" size={74} color={RD} o={ease(f, s(1, 0.7), 10)} />
        </g>
        <g opacity={ease(f, s(0, 0.4), 10) * fadeTo(f, s(3, 0), 0, 12)}>
          <SlotFig cx={1390} cy={560} k={0.72} fills={[{ i: 0, d: '0', col: RD, s: s(0, 0.45) }, { i: 1, d: '2', s: s(2, 0.6) }, { i: 2, d: '5', s: s(2, 0.62) }, { i: 3, d: '7', col: GREY, s: s(2, 0.64) }]} />
          <g opacity={ease(f, s(2, 0.6), 10)}>
            <line x1={sx(0, 1390, 0.72) - 48} y1={560 + 48} x2={sx(0, 1390, 0.72) + 48} y2={560 - 48} stroke={RD} strokeWidth={9} strokeLinecap="round" />
            <Lbl p={[1390, 700]} text="not a four-digit number" size={48} color={RD} />
          </g>
        </g>
      </Stage>
      <div style={{ opacity: gC }}>
        <Eq x={1030} y={310} tex={'920 + 54 = 974'} start={s(2, 0.15)} size={70} color={RD} end={s(3, 0)} />
      </div>
      {/* ---- E 1432 ---- */}
      <div style={{ opacity: gE }}>{TT(s(3, 0.1), "Forgot 'not 0' in the overlap", s(6, 0))}</div>
      <Eq x={190} y={350} tex={'8 \\times 8 \\times 8 \\times 8 = 4096'} start={s(4, 0.1)} size={60} color={RD} end={s(6, 0)} />
      <Eq x={1000} y={350} tex={'7 \\times 8 \\times 8 \\times 8 = 3584'} start={s(4, 0.3)} size={60} color={VI} end={s(6, 0)} />
      <Eq x={190} y={470} tex={'4096 - 3584 = 512'} start={s(4, 0.62)} size={66} color={RD} end={s(6, 0)} />
      <Eq x={190} y={580} tex={'920 + 512 = 1432'} start={s(5, 0.5)} size={66} color={RD} end={s(6, 0)} />
      {/* ---- D 1200 ---- */}
      <div style={{ opacity: gD }}>{TT(s(6, 0.1), 'Place a 2, place a 5, fill the rest', s(9, 0))}</div>
      <Stage>
        <g opacity={ease(f, s(6, 0.5), 10) * fadeTo(f, s(8, 0), 0, 10)}>
          <SlotFig cx={640} cy={470} k={0.85} chips={[{ i: 1, t: '10', s: s(7, 0.66), c: GR }, { i: 2, t: '10', s: s(7, 0.74), c: GR }]} />
          {t8 > 0 && <Tile d="2" x={D8(twoI)} y={470} size={120} s={pop(f, s(7, 0.05))} />}
          {fiveI >= 0 && <Tile d="5" x={D8(fiveI)} y={470} size={120} s={pop(f, s(7, 0.35))} />}
          <Lbl p={[640, 690]} text={t8 < 0.3 ? '4 spots' : phase2 ? '3 spots' : '4 spots, 3 spots'} size={50} color={t8 < 0.3 ? BL : AM} o={t8 > 0 ? 1 : 0} />
        </g>
      </Stage>
      <div style={{ opacity: gD * fadeTo(f, s(8, 0), 0, 10) }}>
        <Eq x={1010} y={440} tex={'4 \\times 3 \\times 10 \\times 10 = 1200'} start={s(7, 0.82)} size={60} color={RD} end={s(8, 0)} />
      </div>
      <Stage>
        <g opacity={gD * ease(f, s(8, 0.05), 10)}>
          <NRow s="2257" x={260} y={400} size={92} gap={108} ring={{ 0: VI }} />
          <NRow s="2257" x={260} y={520} size={92} gap={108} ring={{ 1: VI }} />
          <Lbl p={[720, 400]} text="first 2 placed" size={48} color={VI} anchor="start" />
          <Lbl p={[720, 520]} text="second 2 placed" size={48} color={VI} anchor="start" />
          <path d="M 1160 370 Q 1210 460 1160 550" stroke={RD} strokeWidth={7} fill="none" strokeLinecap="round" opacity={ease(f, s(8, 0.4), 10)} />
          <Lbl p={[1210, 460]} text="counted twice" size={50} color={RD} anchor="start" o={ease(f, s(8, 0.45), 10)} />
          <NRow s="0257" x={260} y={670} size={92} gap={108} cols={{ 0: RD }} o={ease(f, s(8, 0.75), 10)} />
          <Lbl p={[720, 670]} text="0 sneaks in" size={48} color={RD} anchor="start" o={ease(f, s(8, 0.82), 10)} />
        </g>
      </Stage>
      {/* ---- A 840 ---- */}
      <div style={{ opacity: gA }}>{TT(s(9, 0.1), 'Too small', s(10, 0))}</div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 440, display: 'flex', justifyContent: 'center', gap: 24, opacity: g(s(9, 0.5), s(10, 0)) }}>
        <Tex tex={'840 <'} size={110} color={RD} />
        <Tex tex={'920'} size={110} color={OK} />
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (t: number) => at(scene, 0, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 190, width: 1520, background: C.card, borderRadius: 32, padding: '34px 56px', fontSize: 62, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 6) }}>
        How many three-digit numbers have <Sweep on={s(0.5)} color="rgba(14,165,164,0.28)">at least one 0</Sweep> and <Sweep on={s(0.7)} color="rgba(245,159,10,0.32)">at least one 5</Sweep>?
      </div>
      <Stage>
        <SlotFig cx={960} cy={620} n={3} not0={s(0.3)} />
        <Tile d="0" col={TEAL} x={420} y={620} size={120} s={pop(f, s(0.5))} />
        <Tile d="5" x={1500} y={620} size={120} s={pop(f, s(0.7))} />
      </Stage>
    </>
  );
};

const VRows: { y: number; label: string; tex: string; col: string; lab: number; row: number }[] = [];

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rows: [string, string, string, number, number, number][] = [
    ['all three-digit numbers', '9 \\times 10 \\times 10 = 900', C.ink, 0, 0.55, 0],
    ['no 0', '9 \\times 9 \\times 9 = 729', TEAL, 1, 0.5, 0],
    ['no 5', '8 \\times 9 \\times 9 = 648', '#c27c00', 2, 0.4, 0],
    ['neither', '8 \\times 8 \\times 8 = 512', VI, 3, 0.5, 0],
    ['misses', '729 + 648 - 512 = 865', RD, 4, 0.5, 0],
    ['', '900 - 865 = 35', OK, 5, 0.45, 0],
  ];
  const RY = (i: number) => 190 + i * 114;
  const chipSet = (i0: number, a: string, b: string, c: string, c0: string, st: number, en: number): Cnt[] => [
    { i: 0, t: a, s: st, c: c0, e: en },
    { i: 1, t: b, s: st + 4, c: c0, e: en },
    { i: 2, t: c, s: st + 8, c: c0, e: en },
  ];
  void VRows;
  return (
    <>
      <Stage>
        <SlotFig
          cx={470}
          cy={270}
          k={0.85}
          n={3}
          not0={0}
          chips={[
            ...chipSet(0, '9', '10', '10', GR, s(0, 0.3), s(1, 0)),
            ...chipSet(0, '9', '9', '9', TEAL, s(1, 0.3), s(2, 0)),
            ...chipSet(0, '8', '9', '9', '#c27c00', s(2, 0.25), s(3, 0)),
            ...chipSet(0, '8', '8', '8', VI, s(3, 0.3), s(4, 0)),
          ]}
        />
      </Stage>
      {rows.map(([lab, tex, col, li, t, _], i) => (
        <div key={i}>
          {lab && (
            <TextRow x={1000} y={RY(i) - 38} start={s(li, t - 0.1)} size={36} color={C.muted}>
              {lab}
            </TextRow>
          )}
          <Eq x={1000} y={RY(i)} tex={tex} start={s(li, t)} size={i === 5 ? 72 : 58} color={col} />
        </div>
      ))}
      <TextRow x={1560} y={RY(2) + 6} start={s(2, 0.75)} size={42} color={C.ink}>piles differ</TextRow>
      <ConfettiAnswerV start={s(5, 0.88)} />
    </>
  );
};
const ConfettiAnswerV: React.FC<{ start: number }> = ({ start }) => <Answer x={470} y={640} value="35" start={start} chime={CHIME} />;

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const card = (i: number, color: string, children: React.ReactNode, w = 1700) => (
    <div style={{ position: 'absolute', left: 110, top: 190 + i * 200, width: w, background: C.card, borderRadius: 28, padding: '28px 44px', borderLeft: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 900, color, lineHeight: 1.25, ...fadeUp(f, s(i, 0.15)) }}>
      {children}
    </div>
  );
  return (
    <>
      {card(0, GR, 'At least one of each? Count the misses.')}
      {card(1, VI, <Tex tex={'\\text{total} - (\\text{no 2} + \\text{no 5} - \\text{neither})'} size={58} color={VI} />)}
      {card(2, RD, 'First digit: never 0.', 1300)}
      <Stage>
        <g opacity={ease(f, s(2, 0.3), 12)}>
          <SlotFig cx={1630} cy={652} k={0.6} fills={[]} strike0={s(2, 0.45)} />
        </g>
      </Stage>
      <SignOff start={s(3, 0.1)} text="Count smart!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  total: Total,
  piles: Piles,
  overlap: Overlap,
  case12: Case12,
  case3: Case3,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): four digit slots, a red 0 with "?" in the first, a 2 and a 5. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Think it's", <span key="b" style={{ color: C.red }}>974?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <SlotFig cx={340} cy={320} k={1.0} fills={[{ i: 1, d: '2', s: -100 }, { i: 2, d: '5', s: -100 }, { i: 0, d: '0', col: RD, s: -100 }]} />
      <Lbl p={[sx(0, 340, 1) + 70, 320 - 100]} text="?" size={96} color={RD} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
