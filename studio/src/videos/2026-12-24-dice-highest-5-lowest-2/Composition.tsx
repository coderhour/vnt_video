import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-dice-highest-5-lowest-2';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VI = '#7b61ff'; // high end
const GN = '#0cc281'; // low end
const AM = '#f59e0b'; // middle
const GREY = '#9aa3b5';
const RD = C.red;
const NEVER = 1e6;

// ---------- numbers (same as verify.py) ----------
{
  let n = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) for (let d = 1; d <= 6; d++) {
    const m = [a, b, c, d];
    if (Math.max(...m) === 5 && Math.min(...m) === 2) n++;
  }
  if (n !== 110) throw new Error('count changed');
}

const pc = (v: number, hi = 5) => (v === hi ? VI : v === 2 ? GN : v >= 3 && v <= 5 ? AM : GREY);

// ---------- pieces ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]],
};

/** A pip die centred at (x, y). v = 0 draws an empty dashed slot (with an optional "?"). */
const Die: React.FC<{ x: number; y: number; v: number; size?: number; hi?: number; ring?: string; o?: number; s?: number; rot?: number; q?: boolean; col?: string }> = ({ x, y, v, size = 130, hi = 5, ring, o = 1, s = 1, rot = 0, q, col }) => {
  if (o <= 0 || s <= 0) return null;
  const h = size / 2;
  const c = col ?? pc(v, hi);
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {v === 0 ? (
        <>
          <rect x={-h} y={-h} width={size} height={size} rx={size * 0.17} fill="#eef0f5" stroke="#c9cfdb" strokeWidth={5} strokeDasharray="12 9" />
          {q && (
            <text fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={size * 0.6} textAnchor="middle" dominantBaseline="central" y={size * 0.03}>
              ?
            </text>
          )}
        </>
      ) : (
        <>
          <rect x={-h} y={-h} width={size} height={size} rx={size * 0.17} fill="#fff" stroke={C.ink} strokeWidth={4} />
          {PIPS[v].map(([a, b], i) => (
            <circle key={i} cx={a * size * 0.27} cy={b * size * 0.27} r={size * 0.09} fill={c} />
          ))}
        </>
      )}
      {ring && <rect x={-h - 9} y={-h - 9} width={size + 18} height={size + 18} rx={size * 0.22} fill="none" stroke={ring} strokeWidth={7} />}
    </g>
  );
};

/** Row of dice, roll i at x0 + i*gap. */
const DiceRow: React.FC<{ vals: number[]; x0: number; y: number; gap?: number; size?: number; hi?: number; o?: number; start?: number; q?: boolean; rings?: Record<number, [string, number]> }> = ({ vals, x0, y, gap = 170, size = 130, hi = 5, o = 1, start, q, rings = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const r = rings[i];
        return <Die key={i} v={v} q={q} x={x0 + i * gap} y={y} size={size} hi={hi} o={o} s={start !== undefined ? pop(f, start + i * 3) : 1} ring={r && f >= r[1] ? r[0] : undefined} />;
      })}
    </>
  );
};

/** Square number tile (strips and chips). */
const Tile: React.FC<{ x: number; y: number; d: string; size?: number; col?: string; o?: number; s?: number; ghost?: boolean; ring?: string }> = ({ x, y, d, size = 110, col = GREY, o = 1, s = 1, ghost, ring }) => {
  if (o <= 0 || s <= 0) return null;
  const h = size / 2;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {ghost ? <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill="#fff" stroke={col} strokeWidth={5} strokeDasharray="10 8" /> : <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill={col} />}
      {ring && <rect x={-h - 7} y={-h - 7} width={size + 14} height={size + 14} rx={size * 0.24} fill="none" stroke={ring} strokeWidth={6} />}
      <text y={size * 0.03} fill={ghost ? col : '#fff'} fontFamily={NUNITO} fontWeight={900} fontSize={size * 0.64} textAnchor="middle" dominantBaseline="central">
        {d}
      </text>
    </g>
  );
};

const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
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

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={C.green} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 72, color, end }) => {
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

/** Centered card with a coloured left edge. */
const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, w, start, color = C.ink, size = 44, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '22px 36px', borderLeft: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 900, color: C.ink, lineHeight: 1.25, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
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

// ---------- question card + choices ----------
const CHOICES = ['47/648', '55/648', '175/1296', '4/27', '16/81'];

const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; x?: number; w?: number; gap?: number; size?: number; hi?: number; hiStart?: number; wrap?: number }> = ({ y, start, x, w = 330, gap = 24, size = 52, hi, hiStart = 0, wrap }) => {
  const f = useCurrentFrame();
  const left = x ?? (1920 - (5 * w + 4 * gap)) / 2;
  return (
    <div style={{ position: 'absolute', left, top: y, display: 'flex', gap, ...(wrap ? { flexWrap: 'wrap', width: wrap } : {}) }}>
      {CHOICES.map((v, i) => {
        const act = hi === i ? ease(f, hiStart, 10) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), width: w, justifyContent: 'center', whiteSpace: 'nowrap', background: act > 0 ? 'rgba(33,196,93,0.16)' : C.card, borderRadius: 18, padding: '8px 0', display: 'flex', alignItems: 'center', boxShadow: act > 0 ? `0 0 0 ${6 * act}px ${C.green}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * act})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.68, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; mMax?: number; mMin?: number }> = ({ x = 100, y = 150, w = 1720, size = 50, mMax = NEVER, mMin = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 6) }}>
      A fair die is rolled 4 times. What is the probability that the{' '}
      <Sweep on={mMax} color="rgba(123,97,255,0.25)">largest number rolled is exactly 5</Sweep>, and the{' '}
      <Sweep on={mMin} color="rgba(12,194,129,0.28)">smallest is exactly 2</Sweep>?
    </div>
  );
};

// ---------- treasure chest ----------
/** Chest with its bottom centre at (cx, by). open 0..1 lifts the lid. */
const Chest: React.FC<{ cx: number; by: number; k: number; open?: number; dice?: number[]; wob?: number }> = ({ cx, by, k, open = 0, dice, wob = 0 }) => (
  <g transform={`translate(${cx} ${by}) scale(${k})`}>
    {open > 0 && (
      <g opacity={open}>
        <rect x={-270} y={-250} width={540} height={60} rx={20} fill="#ffd54a" />
        {[-180, -60, 60, 180].map((a) => (
          <line key={a} x1={a} y1={-260} x2={a * 1.5} y2={-260 - 150 * open} stroke="#ffd54a" strokeWidth={14} strokeLinecap="round" />
        ))}
      </g>
    )}
    <rect x={-300} y={-220} width={600} height={220} rx={26} fill="#b9772f" stroke="#7a4a16" strokeWidth={8} />
    <rect x={-300} y={-110} width={600} height={22} fill="#7a4a16" opacity={0.45} />
    <g transform={`rotate(${-open * 62} -300 -220)`}>
      <path d="M -300 -220 L -300 -270 Q -300 -360 -190 -360 L 190 -360 Q 300 -360 300 -270 L 300 -220 Z" fill="#c98a3d" stroke="#7a4a16" strokeWidth={8} />
    </g>
    {open < 0.5 && (
      <g transform={`rotate(${wob} 0 -215)`}>
        <rect x={-250} y={-300} width={500} height={170} rx={26} fill="#f3d9a4" stroke="#8a5a1f" strokeWidth={7} />
        {dice && dice.map((v, i) => <Die key={i} v={v} x={-180 + i * 120} y={-215} size={100} />)}
      </g>
    )}
  </g>
);

// ---------- Venn: all rolls 2-5, circles "no 5" / "no 2" (schematic) ----------
// Unit coordinates: rectangle x 90-930, y 150-800; circles r 215 at (390, 490) and (630, 490).
const Venn: React.FC<{ id: string; X: number; Y: number; k: number; left?: number; right?: number; lens?: number; outside?: number; pulse?: number; dots?: boolean }> = ({ id, X, Y, k, left = 1, right = 1, lens = 0, outside = 0, pulse = 0 }) => (
  <g transform={`translate(${X} ${Y}) scale(${k}) translate(-90 -150)`}>
    <clipPath id={id}>
      <circle cx={630} cy={490} r={215} />
    </clipPath>
    <rect x={90} y={150} width={840} height={650} rx={34} fill={C.card} stroke={C.line} strokeWidth={6} />
    <rect x={90} y={150} width={840} height={650} rx={34} fill={GN} opacity={0.2 * outside} />
    <circle cx={390} cy={490} r={215} fill="#fdeaea" stroke={RD} strokeWidth={6} opacity={left} />
    <circle cx={630} cy={490} r={215} fill="#fdeaea" stroke={RD} strokeWidth={6} opacity={right} />
    {left > 0 && right > 0 && <circle cx={390} cy={490} r={215} fill="#f4b3b3" opacity={Math.min(left, right) * lens} clipPath={`url(#${id})`} />}
    {pulse > 0 && <ellipse cx={510} cy={490} rx={95 + 20 * pulse} ry={190 + 10 * pulse} fill="none" stroke={RD} strokeWidth={8} opacity={pulse} />}
  </g>
);

// ---------- scenes ----------
// intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const wob = Math.sin(f / 2.2) * 5 * Math.max(0, Math.min(1, (f - s(0, 0.45)) / 6)) * (1 - ease(f, s(0, 0.45) + 40, 10));
  return (
    <>
      <Stage>
        <Chest cx={960} by={830} k={1.25} dice={[2, 5, 3, 5]} wob={wob} />
        <Lbl x={960} y={400} text="?" size={110} color={VI} o={ease(f, s(0, 0.45), 10)} />
        {[0, 1].map((j) => {
          const x = j === 0 ? 640 : 1280;
          const st = j === 0 ? s(1, 0.75) : s(1, 0.3);
          const col = j === 0 ? GN : VI;
          const tx = j === 0 ? 735 : 1185;
          return (
            <g key={j} opacity={ease(f, st, 10)}>
              <line x1={x} y1={380} x2={tx} y2={490} stroke={col} strokeWidth={7} strokeLinecap="round" />
            </g>
          );
        })}
        <rect x={1185 - 82} y={561 - 82} width={164} height={164} rx={30} fill="none" stroke={VI} strokeWidth={7} opacity={ease(f, s(1, 0.3), 10)} />
        <rect x={885 - 82} y={561 - 82} width={164} height={164} rx={30} fill="none" stroke={VI} strokeWidth={7} opacity={ease(f, s(1, 0.3), 10)} />
        <rect x={735 - 82} y={561 - 82} width={164} height={164} rx={30} fill="none" stroke={GN} strokeWidth={7} opacity={ease(f, s(1, 0.75), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1280 - 190, top: 300, ...fadeUp(f, s(1, 0.3)), background: C.card, border: `6px solid ${VI}`, color: VI, borderRadius: 999, padding: '4px 30px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>highest = 5</div>
      <div style={{ position: 'absolute', left: 640 - 190, top: 300, ...fadeUp(f, s(1, 0.75)), background: C.card, border: `6px solid ${GN}`, color: GN, borderRadius: 999, padding: '4px 30px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>lowest = 2</div>
    </>
  );
};

// question
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard mMax={s(1, 0.5)} mMin={s(1, 0.8)} />
      <ChoiceRow y={540} start={(i) => [s(3, 0.1), s(3, 0.5), s(4, 0.1), s(5, 0.1), s(5, 0.55)][i]} />
      <Stage>
        <DiceRow vals={[0, 0, 0, 0]} x0={640} y={780} />
      </Stage>
    </>
  );
};

// asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rows = fadeTo(f, s(2, 0), 0, 12);
  const slot = ease(f, s(2, 0.05), 12);
  return (
    <>
      <Stage>
        <g opacity={rows}>
          <DiceRow vals={[2, 5, 3, 5]} x0={640} y={300} start={0} rings={{ 1: [VI, s(0, 0.4)], 3: [VI, s(0, 0.4)], 0: [GN, s(0, 0.65)] }} />
          {[0, 1, 2, 3].map((i) => (
            <Lbl key={i} x={640 + i * 170} y={410} text={`roll ${i + 1}`} size={48} color={C.muted} o={ease(f, 6, 10)} />
          ))}
          <CK x={1320} y={300} o={ease(f, s(0, 0.8), 8)} />
          <Lbl x={1380} y={300} text="max 5, min 2" size={48} color={GN} anchor="start" o={ease(f, s(0, 0.82), 8)} />
          <g opacity={ease(f, s(1, 0.05), 10)}>
            <DiceRow vals={[3, 5, 4, 5]} x0={640} y={620} start={s(1, 0.05)} rings={{ 0: [RD, s(1, 0.4)] }} />
            <XS x={1320} y={620} o={ease(f, s(1, 0.55), 8)} s={30} />
            <Lbl x={1380} y={620} text="min = 3" size={48} color={RD} anchor="start" o={ease(f, s(1, 0.57), 8)} />
          </g>
        </g>
        <g opacity={slot}>
          <DiceRow vals={[0, 0, 0, 0]} x0={640} y={330} q />
          {[0, 1, 2, 3].map((i) => (
            <Lbl key={i} x={640 + i * 170} y={470} text="6" size={64} color={C.ink} o={ease(f, s(2, 0.3 + i * 0.08), 8)} />
          ))}
        </g>
      </Stage>
      <Eq x={420} y={560} tex={'6 \\times 6 \\times 6 \\times 6 = 6^4 = 1296'} start={s(2, 0.55)} size={88} />
    </>
  );
};

// pause
const Pause: React.FC<{ scene: Scene; head: string; chips?: boolean; variant?: boolean }> = ({ scene, head, chips, variant }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1130, background: C.card, borderRadius: 32, padding: '30px 46px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginBottom: 8 }}>{head}</div>
        {variant ? (
          <>
            A fair die is rolled <b>3</b> times. What is the probability that the largest is exactly <b style={{ color: VI }}>6</b> and the smallest is exactly <b style={{ color: GN }}>2</b>?
          </>
        ) : (
          <>
            A fair die is rolled 4 times. Largest exactly <b style={{ color: VI }}>5</b>, smallest exactly <b style={{ color: GN }}>2</b>. Probability?
          </>
        )}
      </div>
      {chips && <ChoiceRow y={590} start={() => 8} size={48} w={350} gap={16} x={100} wrap={1130} />}
      {variant && (
        <Stage>
          <DiceRow vals={[0, 0, 0]} x0={380} y={640} gap={180} q />
        </Stage>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} head="Four dice" chips />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} head="Your turn" variant />;

// sol1-translate
const Translate: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const sentence = fadeTo(f, s(0, 0.8), 0.25, 14);
  const tileX = (i: number) => 960 + (i - 2.5) * 170;
  const strip = fadeTo(f, s(3, 0), 0, 10);
  const SX = (i: number) => 480 + i * 320;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, textAlign: 'center', fontSize: 64, fontWeight: 900, opacity: sentence * ease(f, 4, 10) }}>
        <span style={{ color: VI }}>largest = 5</span>
        <span style={{ color: C.muted }}>{'  ,  '}</span>
        <span style={{ color: GN }}>smallest = 2</span>
      </div>
      <Card x={100} y={260} w={830} start={s(0, 0.75)} color={AM}>
        <span style={{ color: C.muted, fontSize: 44 }}>Rule 1 </span>
        {f >= s(1, 0.3) ? <span>every roll is 2, 3, 4 or 5</span> : <span style={{ color: C.line }}>. . .</span>}
      </Card>
      <Card x={990} y={260} w={830} start={s(0, 0.85)} color={VI}>
        <span style={{ color: C.muted, fontSize: 44 }}>Rule 2 </span>
        {f >= s(2, 0.15) ? (
          <span>
            a <span style={{ color: VI }}>5</span> AND a <span style={{ color: GN }}>2</span> must appear
          </span>
        ) : (
          <span style={{ color: C.line }}>. . .</span>
        )}
      </Card>
      <Stage>
        <g opacity={ease(f, s(1, 0.05), 10) * strip}>
          {[1, 2, 3, 4, 5, 6].map((d, i) => (
            <Tile key={d} d={String(d)} x={tileX(i)} y={560} size={120} col={d === 1 || d === 6 ? GREY : pc(d)} o={d === 1 || d === 6 ? 1 - 0.5 * ease(f, s(1, 0.35), 10) : 1} s={pop(f, s(1, 0.05) + i * 2)} />
          ))}
          {[1, 6].map((d, j) => (
            <g key={d} opacity={ease(f, s(1, 0.4 + j * 0.08), 8)}>
              <line x1={tileX(d - 1) - 70} y1={560 + 70} x2={tileX(d - 1) + 70} y2={560 - 70} stroke={RD} strokeWidth={9} strokeLinecap="round" />
            </g>
          ))}
        </g>
        <g opacity={ease(f, s(3, 0.02), 10)}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <Die v={0} x={SX(i)} y={500} />
              {[2, 3, 4, 5].map((d, j) => (
                <Tile key={d} d={String(d)} x={SX(i) - 105 + j * 70} y={625} size={62} col={pc(d)} s={pop(f, s(3, 0.08 + i * 0.05) + j * 2)} />
              ))}
            </g>
          ))}
        </g>
      </Stage>
      <Eq x={430} y={700} tex={'4 \\times 4 \\times 4 \\times 4 = 4^4 = 256'} start={s(3, 0.5)} size={80} />
    </>
  );
};

// sol1-misses
const Misses: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const X = 90;
  const Y = 150;
  const k = 1;
  const rectO = ease(f, 2, 12);
  const left = ease(f, s(1, 0.1), 14);
  const right = ease(f, s(2, 0.1), 14);
  const lensO = ease(f, s(3, 0.5), 12);
  const flown = ease(f, s(3, 0.3), 24);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(3, 0.5)) / 24)));
  const fillOut = ease(f, s(5, 0.55), 16);
  const dx = (i: number) => 1010 + i * 100;
  const vals = [3, 4, 4, 3];
  const lens: [number, number][] = [[472, 440], [548, 440], [472, 540], [548, 540]];
  return (
    <>
      <Stage>
        <g opacity={rectO}>
          <Venn id="vm" X={X} Y={Y} k={k} left={left} right={right} lens={lensO} outside={fillOut} pulse={pulse * 0.8} />
        </g>
        <Lbl x={110} y={190} text="all 2 to 5: 256" size={48} color={C.ink} anchor="start" o={rectO} />
        <Lbl x={300} y={430} text="no 5" size={52} color={RD} o={left} />
        <Lbl x={300} y={535} text="{2, 3, 4}" size={48} color={C.ink} o={ease(f, s(1, 0.4), 10)} />
        <Lbl x={720} y={430} text="no 2" size={52} color={RD} o={right} />
        <Lbl x={720} y={535} text="{3, 4, 5}" size={48} color={C.ink} o={ease(f, s(2, 0.4), 10)} />
        {/* leaders: each 81 counts its whole circle, so it sits outside */}
        <g opacity={ease(f, s(1, 0.6), 10)}>
          <line x1={250} y1={650} x2={205} y2={740} stroke={RD} strokeWidth={5} strokeLinecap="round" />
          <Lbl x={160} y={768} text="81" size={56} color={RD} />
        </g>
        <g opacity={ease(f, s(2, 0.6), 10)}>
          <line x1={770} y1={650} x2={815} y2={740} stroke={RD} strokeWidth={5} strokeLinecap="round" />
          <Lbl x={860} y={768} text="81" size={56} color={RD} />
        </g>
        <Lbl x={510} y={762} text="has a 2 and a 5" size={52} color={GN} o={fillOut} />
        <Lbl x={910} y={190} text="not to scale" size={40} color={C.muted} anchor="end" o={ease(f, s(1, 0.1), 10)} />
        {/* mini dice 3, 4, 4, 3 fly from the panel into the lens */}
        {vals.map((v, i) => (
          <Die key={i} v={v} size={74} x={dx(i) + (lens[i][0] - dx(i)) * flown} y={410 + (lens[i][1] - 410) * flown} o={ease(f, s(3, 0.3), 8) * fadeTo(f, s(4, 0.35), 0, 10)} />
        ))}
        <Lbl x={510} y={490} text="16" size={64} color={RD} o={ease(f, s(4, 0.5), 10)} />
        {/* removed twice / added once */}
        <g opacity={ease(f, s(5, 0.15), 10)}>
          <Lbl x={1010} y={640} text="removed twice" size={52} color={RD} anchor="start" />
          <Lbl x={1440} y={640} text="− −" size={64} color={RD} anchor="start" />
        </g>
        <g opacity={ease(f, s(5, 0.4), 10)}>
          <Lbl x={1010} y={730} text="add back once" size={52} color={GN} anchor="start" />
          <Lbl x={1440} y={730} text="+" size={64} color={GN} anchor="start" />
        </g>
      </Stage>
      <Eq x={1000} y={150} tex={'\\text{no 5: }\\; 3^4 = 81'} start={s(1, 0.5)} size={64} />
      <Eq x={1000} y={260} tex={'\\text{no 2: }\\; 3^4 = 81'} start={s(2, 0.5)} size={64} />
      <Eq x={1000} y={490} tex={'\\text{only 3 or 4: }\\; 2^4 = 16'} start={s(4, 0.3)} size={64} />
    </>
  );
};

// sol1-total
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const terms: [string, number, string][] = [
    ['256', s(0, 0.05), C.ink],
    ['− 81', s(0, 0.3), RD],
    ['− 81', s(0, 0.5), RD],
    ['+ 16', s(0, 0.7), GN],
    ['= 110', s(0, 0.9), C.green],
  ];
  const open = ease(f, s(2, 0.3), 30);
  const X = 60;
  const Y = 180;
  const k = 0.66;
  const vp = (ux: number, uy: number): [number, number] => [X + (ux - 90) * k, Y + (uy - 150) * k];
  const land = ease(f, s(0, 0.92), 14);
  return (
    <>
      <Stage>
        <Venn id="vt" X={X} Y={Y} k={k} lens={1} outside={ease(f, 4, 12)} />
        {[[250, 205, 160, 0.3], [770, 815, 860, 0.5]].map(([ax, bx, lx, st], j) => (
          <g key={j} opacity={ease(f, s(0, st), 8)}>
            <line x1={vp(ax, 650)[0]} y1={vp(ax, 650)[1]} x2={vp(bx, 740)[0]} y2={vp(bx, 740)[1]} stroke={RD} strokeWidth={4} strokeLinecap="round" />
            <Lbl x={vp(lx, 768)[0]} y={vp(lx, 768)[1]} text="−81" size={48} color={RD} />
          </g>
        ))}
        <Lbl x={vp(510, 490)[0]} y={vp(510, 490)[1]} text="+16" size={48} color={GN} o={ease(f, s(0, 0.7), 8)} />
        <Lbl x={vp(510, 210)[0]} y={vp(510, 210)[1] - 4 + (1 - land) * -30} text="110" size={64} color={C.green} o={land} />
        <Chest cx={1680} by={810} k={0.58} open={open} dice={[2, 5, 3, 5]} />
      </Stage>
      <div style={{ position: 'absolute', left: 700, top: 180, whiteSpace: 'nowrap', fontSize: 80, fontWeight: 900, display: 'flex', gap: 26 }}>
        {terms.map(([t, st, col], i) => (
          <span key={i} style={{ color: col, ...fadeUp(f, st, 10) }}>
            {t}
          </span>
        ))}
      </div>
      <Eq x={700} y={330} tex={'\\dfrac{110}{1296}'} start={s(1, 0.05)} size={84} />
      <TextRow x={960} y={300} start={s(1, 0.55)} size={48} color={C.muted}>÷ 2</TextRow>
      <TextRow x={960} y={440} start={s(1, 0.6)} size={48} color={C.muted}>÷ 2</TextRow>
      <Stage>
        <g opacity={ease(f, s(1, 0.55), 10)}>
          <path d="M 930 380 L 1070 380" stroke={C.muted} strokeWidth={6} strokeLinecap="round" markerEnd="url(#ar)" />
          <path d="M 1040 372 L 1070 380 L 1040 388" stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Eq x={1100} y={330} tex={'= \\dfrac{55}{648}'} start={s(2, 0.15)} size={84} color={C.green} />
      <ChoiceRow y={590} x={700} w={350} gap={16} wrap={730} size={48} start={() => s(2, 0)} hi={1} hiStart={s(2, 0.3)} />
      <Sequence from={Math.max(0, s(2, 1))} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// sol2-sort
const Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const sx = [600, 820, 980, 1200];
  const vals = [2, 3, 4, 5];
  const stripO = fadeTo(f, s(2, 0), 0.4, 12);
  const colX = [380, 960, 1540];
  return (
    <>
      <TextRow x={960} y={160} w={1920} align="center" start={s(0, 0.1)} size={64}>Sort by the middle numbers</TextRow>
      <Stage>
        <g opacity={ease(f, s(1, 0.05), 10) * stripO}>
          {vals.map((d, i) => (
            <Tile key={d} d={String(d)} x={sx[i]} y={440} size={130} col={pc(d)} s={pop(f, s(1, 0.05) + i * 3)} />
          ))}
          <line x1={710} y1={370} x2={710} y2={510} stroke={C.muted} strokeWidth={5} />
          <line x1={1090} y1={370} x2={1090} y2={510} stroke={C.muted} strokeWidth={5} />
          <g opacity={ease(f, s(1, 0.55), 10)}>
            <path d="M 760 360 L 760 336 L 1040 336 L 1040 360" stroke={AM} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Lbl x={900} y={302} text="middle" size={52} color={AM} />
          </g>
        </g>
        {colX.map((cx, c) => (
          <g key={c} opacity={ease(f, s(2, 0.1 + c * 0.12), 12)}>
            <Lbl x={cx} y={560} text={`${c} middle`} size={56} color={C.ink} />
            {[0, 1, 2, 3].map((i) => {
              const x = cx - 195 + i * 130;
              const free = i >= 4 - c;
              return i === 0 ? (
                <Die key={i} v={2} x={x} y={690} size={100} o={ease(f, s(2, 0.45), 10)} />
              ) : i === 1 ? (
                <Die key={i} v={5} x={x} y={690} size={100} o={ease(f, s(2, 0.55), 10)} />
              ) : (
                <g key={i}>
                  <rect x={x - 50} y={640} width={100} height={100} rx={17} fill="#fff" stroke={free ? AM : C.muted} strokeWidth={5} strokeDasharray="12 9" />
                  <Lbl x={x} y={692} text={free ? '?' : '2/5'} size={free ? 64 : 40} color={free ? AM : C.muted} />
                </g>
              );
            })}
          </g>
        ))}
      </Stage>
    </>
  );
};

// sol2-cases
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const CX = [330, 900, 1560];
  const o0 = fadeTo(f, s(2, 0), 0.5, 14);
  const o1 = fadeTo(f, s(5, 0), 0.5, 14);
  const dr = (c: number, vals: number[], st: number) => <DiceRow vals={vals} x0={CX[c] - 165} y={300} gap={110} size={85} start={st} />;
  // amber ring steps through the four places, then rests on the 3
  const stepT = [0.2, 0.32, 0.44, 0.56].map((t) => s(2, t));
  const place = f < stepT[0] ? -1 : f < stepT[1] ? 0 : f < stepT[2] ? 1 : f < stepT[3] ? 2 : 1;
  // the six place pairs
  const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  return (
    <>
      <Stage>
        {/* column 0 */}
        <g opacity={o0}>
          <Lbl x={CX[0]} y={200} text="0 middle" size={52} o={ease(f, 2, 10)} />
          <g opacity={ease(f, s(0, 0.15), 10)}>{dr(0, [2, 5, 5, 2], s(0, 0.15))}</g>
          {[[250, 2], [520, 5]].map(([x, v], j) => (
            <g key={j} opacity={ease(f, s(1, 0.05 + j * 0.1), 10)}>
              {[0, 1, 2, 3].map((i) => (
                <Die key={i} v={v} x={x - 87 + i * 58} y={520} size={50} />
              ))}
              <line x1={x - 120} y1={555} x2={x + 120} y2={485} stroke={RD} strokeWidth={8} strokeLinecap="round" opacity={ease(f, s(1, 0.2 + j * 0.1), 8)} />
            </g>
          ))}
        </g>
        {/* column 1 */}
        <g opacity={o1}>
          <Lbl x={CX[1]} y={200} text="1 middle" size={52} o={ease(f, s(2, 0.05), 10)} />
          <g opacity={ease(f, s(2, 0.1), 10)}>{dr(1, [5, 3, 2, 5], s(2, 0.1))}</g>
          {place >= 0 && f < s(3, 0) && <rect x={CX[1] - 165 + place * 110 - 52} y={300 - 52} width={104} height={104} rx={20} fill="none" stroke={AM} strokeWidth={8} />}
          {f >= s(3, 0) && <rect x={CX[1] - 165 + 110 - 52} y={300 - 52} width={104} height={104} rx={20} fill="none" stroke={AM} strokeWidth={8} />}
        </g>
        {/* column 2 */}
        <Lbl x={CX[2]} y={200} text="2 middle" size={52} o={ease(f, s(5, 0.05), 10)} />
        <g opacity={ease(f, s(5, 0.1), 10)}>{dr(2, [3, 2, 4, 5], s(5, 0.1))}</g>
        {pairs.map(([a, b], j) => {
          const col = j % 3;
          const row = Math.floor(j / 3);
          const x0 = CX[2] - 250 + col * 190;
          const y = 405 + row * 60;
          return (
            <g key={j} opacity={ease(f, s(5, 0.3 + j * 0.08), 8)}>
              {[0, 1, 2, 3].map((i) => (
                <circle key={i} cx={x0 + i * 38} cy={y} r={14} fill={i === a || i === b ? AM : '#d9dde8'} />
              ))}
            </g>
          );
        })}
        <g opacity={ease(f, s(7, 0.1), 10)}>
          <Die v={2} x={1350} y={690} size={56} />
          <Die v={5} x={1416} y={690} size={56} />
          <Die v={5} x={1510} y={690} size={56} o={ease(f, s(7, 0.5), 10)} />
          <Die v={2} x={1576} y={690} size={56} o={ease(f, s(7, 0.5), 10)} />
        </g>
      </Stage>
      {/* column 0 maths */}
      <Eq x={CX[0] - 150} y={375} tex={'2^4 = 16'} start={s(0, 0.6)} size={60} />
      <Eq x={CX[0] - 190} y={600} tex={'16 - 2 = 14'} start={s(1, 0.55)} size={68} color={C.ink} />
      {/* column 1 maths */}
      <Eq x={CX[1] - 215} y={375} tex={'4 \\text{ places}'} start={s(2, 0.3)} size={56} end={NEVER} />
      <Eq x={CX[1] - 215} y={445} tex={'2 \\text{ choices: } 3 \\text{ or } 4'} start={s(2, 0.65)} size={52} />
      <Eq x={CX[1] - 215} y={535} tex={'2^3 - 2 = 8 - 2 = 6'} start={s(3, 0.45)} size={56} />
      <Eq x={CX[1] - 215} y={650} tex={'4 \\times 2 \\times 6 = 48'} start={s(4, 0.2)} size={68} />
      {/* column 2 maths */}
      <Eq x={CX[2] - 250} y={510} tex={'6 \\text{ ways}'} start={s(5, 0.75)} size={56} />
      <Eq x={CX[2] - 250} y={575} tex={'2 \\times 2 = 4 \\text{ ways}'} start={s(6, 0.35)} size={56} />
      <Eq x={1630} y={655} tex={'2 \\text{ ways}'} start={s(7, 0.7)} size={50} />
      <Eq x={CX[2] - 250} y={745} tex={'6 \\times 4 \\times 2 = 48'} start={s(8, 0.35)} size={64} />
    </>
  );
};

// sol2-total
const Total2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Eq x={460} y={190} tex={'14 + 48 + 48 = 110'} start={s(0, 0.3)} size={104} />
      <div style={{ position: 'absolute', left: 700, top: 360, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900, color: C.green, whiteSpace: 'nowrap', ...fadeUp(f, s(0, 0.7)) }}>
        <svg width={70} height={70} viewBox="-35 -35 70 70"><CK x={0} y={0} s={32} /></svg>
        same as Solution 1
      </div>
      <Eq x={600} y={480} tex={'\\dfrac{110}{1296} = \\dfrac{55}{648}'} start={s(0, 0.82)} size={80} />
      <Card x={160} y={725} w={1600} start={s(1, 0.4)} color={VI} size={50}>
        Few rolls: sort into cases. Many rolls: remove the misses.
      </Card>
    </>
  );
};

// traps
const TrapHead: React.FC<{ t: string; start: number; end?: number }> = ({ t, start, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, textAlign: 'center', fontSize: 56, fontWeight: 900, color: RD, opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>{t}</div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = (a: number, b?: number) => ease(f, a, 10) * (b !== undefined ? fadeTo(f, b, 0, 10) : 1);
  const xs = (i: number) => 640 + i * 170;
  return (
    <>
      {/* E */}
      <TrapHead t="Choice E" start={s(0, 0.05)} end={s(2, 0)} />
      <Eq x={560} y={260} tex={'\\dfrac{256}{1296} = \\dfrac{16}{81}'} start={s(0, 0.45)} size={88} end={s(2, 0)} />
      <Stage>
        <g opacity={g(s(1, 0.05), s(2, 0))}>
          <DiceRow vals={[3, 4, 4, 3]} x0={640} y={600} />
          <XS x={1320} y={600} s={32} o={ease(f, s(1, 0.55), 8)} />
          <Lbl x={1390} y={600} text="no 2, no 5" size={52} color={RD} anchor="start" o={ease(f, s(1, 0.6), 8)} />
        </g>
        {/* C */}
        <g opacity={g(s(2, 0.5), s(3, 0))}>
          <DiceRow vals={[3, 5, 4, 5]} x0={640} y={600} />
          <XS x={1320} y={600} s={32} o={ease(f, s(2, 0.8), 8)} />
          <Lbl x={1390} y={600} text="no 2!" size={52} color={RD} anchor="start" o={ease(f, s(2, 0.82), 8)} />
        </g>
        {/* D */}
        <g opacity={g(s(4, 0.1), s(6, 0))}>
          {[0, 1, 2, 3].map((i) => {
            const fill = i === 1 ? 2 : i === 3 ? 5 : 0;
            const st = i === 1 ? s(4, 0.35) : s(4, 0.6);
            return fill ? (
              <Die key={i} v={fill} x={xs(i)} y={330} s={pop(f, st)} />
            ) : (
              <g key={i}>
                <Die v={0} x={xs(i)} y={330} />
                <Lbl x={xs(i)} y={330} text="2–5" size={52} color={C.muted} o={ease(f, s(4, 0.8), 10)} />
              </g>
            );
          })}
        </g>
        {/* same outcome twice */}
        <g opacity={g(s(6, 0.05))}>
          <DiceRow vals={[2, 5, 5, 3]} x0={640} y={320} rings={{ 1: [VI, s(6, 0.35)] }} />
          <DiceRow vals={[2, 5, 5, 3]} x0={640} y={540} rings={{ 2: [VI, s(6, 0.6)] }} />
          <Lbl x={1330} y={320} text="placed 5: roll 2" size={48} color={VI} anchor="start" o={ease(f, s(6, 0.4), 8)} />
          <Lbl x={1330} y={540} text="placed 5: roll 3" size={48} color={VI} anchor="start" o={ease(f, s(6, 0.65), 8)} />
          <Lbl x={960} y={720} text="same outcome, counted twice" size={60} color={RD} o={ease(f, s(6, 0.75), 10)} />
        </g>
      </Stage>
      {/* C text */}
      <TrapHead t="Choice C" start={s(2, 0.05)} end={s(3, 0)} />
      <Eq x={420} y={260} tex={'256 - 81 = 175 \\qquad \\dfrac{175}{1296}'} start={s(2, 0.3)} size={84} end={s(3, 0)} />
      {/* A */}
      <TrapHead t="Choice A" start={s(3, 0.05)} end={s(4, 0)} />
      <Eq x={420} y={240} tex={'256 - 81 - 81 = 94'} start={s(3, 0.3)} size={84} end={s(4, 0)} />
      <Eq x={420} y={400} tex={'\\dfrac{94}{1296} = \\dfrac{47}{648}'} start={s(3, 0.55)} size={84} end={s(4, 0)} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 620, textAlign: 'center', fontSize: 72, fontWeight: 900, color: RD, opacity: g(s(3, 0.8), s(4, 0)) }}>+16 missing!</div>
      {/* D */}
      <TrapHead t="Choice D" start={s(4, 0.05)} end={s(6, 0)} />
      <Eq x={520} y={470} tex={'4 \\times 3 \\times 4 \\times 4 = 192'} start={s(5, 0.1)} size={80} end={s(6, 0)} />
      <Eq x={520} y={620} tex={'\\dfrac{192}{1296} = \\dfrac{4}{27}'} start={s(5, 0.45)} size={80} end={s(6, 0)} />
      <div style={{ position: 'absolute', left: 1300, top: 650, fontSize: 72, fontWeight: 900, color: RD, whiteSpace: 'nowrap', opacity: g(s(5, 0.75), s(6, 0)) }}>192 &gt; 110</div>
    </>
  );
};

// variant
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1720, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: 56, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 6) }}>
        A fair die is rolled{' '}
        <Sweep on={s(0, 0.6)} color="rgba(245,159,11,0.32)">3 times</Sweep>. What is the probability that the largest is{' '}
        <Sweep on={s(1, 0.55)} color="rgba(123,97,255,0.25)">exactly 6</Sweep> and the smallest is{' '}
        <Sweep on={s(1, 0.8)} color="rgba(12,194,129,0.28)">exactly 2</Sweep>?
      </div>
      <Stage>
        <DiceRow vals={[0, 0, 0]} x0={780} y={640} gap={180} q start={s(0, 0.4)} />
      </Stage>
    </>
  );
};

// variant-answer
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const SX = (i: number) => 190 + i * 120;
  const cross1 = ease(f, s(0, 0.5), 8);
  const ring6 = ease(f, s(2, 0.2), 8);
  const ring2 = ease(f, s(2, 0.65), 8);
  const mid = ease(f, s(3, 0.3), 10);
  return (
    <>
      <Stage>
        {[1, 2, 3, 4, 5, 6].map((d, i) => (
          <g key={d}>
            <Tile d={String(d)} x={SX(i)} y={300} size={96} col={pc(d, 6)} o={d === 1 ? 1 - 0.5 * cross1 : 1} ring={d === 6 && ring6 > 0 && mid < 0.5 ? RD : d === 2 && ring2 > 0 && mid < 0.5 ? RD : undefined} s={pop(f, 3 + i * 2)} />
            {d === 1 && <line x1={SX(i) - 56} y1={356} x2={SX(i) + 56} y2={244} stroke={RD} strokeWidth={8} strokeLinecap="round" opacity={cross1} />}
            {(d === 6 || d === 2) && mid > 0 && <line x1={SX(i) - 56} y1={356} x2={SX(i) + 56} y2={244} stroke={RD} strokeWidth={8} strokeLinecap="round" opacity={mid} />}
          </g>
        ))}
        <Lbl x={460} y={410} text="2 to 6: 5 choices" size={52} color={C.ink} o={ease(f, s(0, 0.7), 10) * fadeTo(f, s(5, 0), 0, 10)} />
        <g opacity={mid * fadeTo(f, s(5, 0), 0, 10)}>
          {[3, 4, 5].map((d, j) => (
            <Tile key={d} d={String(d)} x={SX(d - 1)} y={530} size={96} col={pc(d, 6)} />
          ))}
          <Lbl x={460} y={630} text="only 3, 4, 5 left" size={52} color={AM} />
        </g>
      </Stage>
      <Eq x={940} y={170} tex={'6^3 = 216'} start={s(0, 0.3)} size={72} />
      <Eq x={940} y={280} tex={'5^3 = 125'} start={s(1, 0.2)} size={72} />
      <Eq x={940} y={390} tex={'\\text{no 6: }\\; 4^3 = 64'} start={s(2, 0.2)} size={64} />
      <Eq x={940} y={490} tex={'\\text{no 2: }\\; 4^3 = 64'} start={s(2, 0.65)} size={64} />
      <Eq x={940} y={590} tex={'\\text{neither: }\\; 3^3 = 27'} start={s(3, 0.3)} size={64} />
      <Eq x={940} y={700} tex={'125 - 64 - 64 + 27 = 24'} start={s(4, 0.2)} size={66} />
      <Eq x={200} y={470} tex={'\\dfrac{24}{216}'} start={s(5, 0.1)} size={92} />
      <Eq x={470} y={470} tex={'= \\dfrac{1}{9}'} start={s(5, 0.8)} size={96} color={C.green} />
      <Sequence from={Math.max(0, s(5, 1))} durationInFrames={36} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const tx = (i: number) => 960 + (i - 2.5) * 170;
  return (
    <>
      <Stage>
        <g opacity={fadeTo(f, s(1, 0.1), 0.35, 12)}>
          {[1, 2, 3, 4, 5, 6].map((d, i) => (
            <Tile key={d} d={String(d)} x={tx(i)} y={260} size={120} col={d === 1 || d === 6 ? GREY : pc(d)} o={d === 1 || d === 6 ? 0.5 : 1} />
          ))}
          <g opacity={ease(f, s(0, 0.45), 10)}>
            <path d={`M ${tx(1) - 66} 350 L ${tx(1) - 66} 378 L ${tx(4) + 66} 378 L ${tx(4) + 66} 350`} stroke={AM} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Lbl x={960} y={440} text="count the range" size={56} color={AM} />
          </g>
        </g>
        <g opacity={ease(f, s(1, 0.1), 12)}>
          <Venn id="vr" X={150} Y={520} k={0.4} lens={1} />
        </g>
      </Stage>
      <TextRow x={700} y={570} start={s(1, 0.35)} size={56} color={RD}>− misses at each end</TextRow>
      <TextRow x={700} y={660} start={s(1, 0.6)} size={56} color={C.green}>+ the overlap, once</TextRow>
      <SignOff start={s(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-translate': Translate,
  'sol1-misses': Misses,
  'sol1-total': Total,
  'sol2-sort': Sort,
  'sol2-cases': Cases,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four pip dice 2, 5, 3, 5 with "max" / "min" tags. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>What’s the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Chance?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Die v={2} x={170} y={200} size={250} ring={GN} />
      <Die v={5} x={510} y={200} size={250} ring={VI} />
      <Die v={3} x={170} y={520} size={250} />
      <Die v={5} x={510} y={520} size={250} />
      <rect x={95} y={20} width={150} height={66} rx={33} fill={GN} />
      <text x={170} y={55} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">min</text>
      <rect x={430} y={20} width={160} height={66} rx={33} fill={VI} />
      <text x={510} y={55} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">max</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
