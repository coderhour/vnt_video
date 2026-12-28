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
import WORDS from './words.json';

export const SLUG = '2026-12-28-four-dice-gap-exactly-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VI = '#7b61ff'; // high end of a window
const GN = '#0cc281'; // low end
const AM = '#f59e0b'; // middle
const GREY = '#9aa3b5';
const RD = C.red;
const NEVER = 1e6;

// ---------- numbers (same as verify.py) ----------
{
  const gaps = [0, 0, 0, 0, 0, 0];
  const inside = [0, 0, 0, 0];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) for (let d = 1; d <= 6; d++) {
    const m = [a, b, c, d];
    const g = Math.max(...m) - Math.min(...m);
    gaps[g]++;
    if (Math.max(...m) === 5 && Math.min(...m) === 2) inside[0]++;
  }
  if (gaps.join() !== '6,70,200,330,388,302' || inside[0] !== 110) throw new Error('count changed');
}

const pc = (v: number) => (v === 5 ? VI : v === 2 ? GN : v >= 3 && v <= 4 ? AM : GREY);

// ---------- spoken-word cues (words.json) ----------
const WD: Record<string, (string | number)[][]> = WORDS;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = WD[`${s.id}:${i}`];
  if (!raw) throw new Error(`no words for ${s.id}:${i}`);
  return raw.flatMap(([w, f]) => String(w).split('-').map((p): [string, number] => [p, Number(f)]));
};
/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (the answer chime goes here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
const Die: React.FC<{ x: number; y: number; v: number; size?: number; ring?: string; o?: number; s?: number; q?: boolean; col?: string }> = ({ x, y, v, size = 130, ring, o = 1, s = 1, q, col }) => {
  if (o <= 0 || s <= 0) return null;
  const h = size / 2;
  const c = col ?? pc(v);
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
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

/** Row of dice, die i at x0 + i*gap. */
const DiceRow: React.FC<{ vals: number[]; x0: number; y: number; gap?: number; size?: number; o?: number; start?: number; q?: boolean; rings?: Record<number, [string, number]> }> = ({ vals, x0, y, gap = 170, size = 130, o = 1, start, q, rings = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const r = rings[i];
        return <Die key={i} v={v} q={q} x={x0 + i * gap} y={y} size={size} o={o} s={start !== undefined ? pop(f, start + i * 3) : 1} ring={r && f >= r[1] ? r[0] : undefined} />;
      })}
    </>
  );
};

/** Square number tile (strips). */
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

/** Window position (tile number, fractional while it slides) from [frame, a] keys: one quick slide per key. */
const winPos = (f: number, keys: [number, number][]) => {
  let pos = keys[0][1];
  for (let k = 1; k < keys.length; k++) {
    const p = ease(f, keys[k][0], 9);
    pos = pos + (keys[k][1] - pos) * p;
  }
  return pos;
};

/** Number strip 1..6 centred at (cx, cy) with a window frame of `len` tiles starting at tile `a` (a = 0: no frame). */
const Strip: React.FC<{ cx: number; cy: number; size?: number; a: number; len?: number; o?: number; frame?: boolean; ghost7?: number; ring?: number; crossed?: number[]; cross?: number }> = ({ cx, cy, size = 120, a, len = 4, o = 1, frame = true, ghost7 = 0, ring = 0, crossed = [], cross = 1 }) => {
  if (o <= 0) return null;
  const step = (size * 7) / 6;
  const tx = (n: number) => cx + (n - 3.5) * step;
  const r = Math.round(a);
  return (
    <g opacity={o}>
      {[1, 2, 3, 4, 5, 6].map((n) => {
        const inW = frame && n >= r && n <= r + len - 1;
        const col = !inW ? GREY : n === r ? GN : n === r + len - 1 ? VI : AM;
        return (
          <g key={n}>
            <Tile d={String(n)} x={tx(n)} y={cy} size={size} col={col} o={inW ? 1 : 0.5} />
            {crossed.includes(n) && <line x1={tx(n) - size * 0.55} y1={cy + size * 0.55} x2={tx(n) + size * 0.55} y2={cy - size * 0.55} stroke={RD} strokeWidth={9} strokeLinecap="round" opacity={cross} />}
          </g>
        );
      })}
      {ghost7 > 0 && (
        <g opacity={ghost7}>
          <Tile d="7" x={tx(7)} y={cy} size={size} col={RD} ghost />
          <line x1={tx(7) - size * 0.55} y1={cy + size * 0.55} x2={tx(7) + size * 0.55} y2={cy - size * 0.55} stroke={RD} strokeWidth={9} strokeLinecap="round" />
        </g>
      )}
      {ring > 0 && <rect x={tx(Math.round(a)) - size / 2 - 11} y={cy - size / 2 - 11} width={size + 22} height={size + 22} rx={size * 0.26} fill="none" stroke={C.ink} strokeWidth={7} opacity={ring} />}
      {frame && a > 0 && <rect x={tx(a) - size / 2 - 10} y={cy - size / 2 - 12} width={len * step - (step - size) + 20} height={size + 24} rx={size * 0.26} fill="none" stroke={C.ink} strokeWidth={7} />}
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

/** Several KaTeX parts on one baseline, each fading in when it is said. */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; end?: number }> = ({ x, y, parts, size = 64, end }) => {
  const f = useCurrentFrame();
  const out = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: out }}>
      {parts.map(([t, st, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          {/* the empty group keeps binary spacing around a leading sign */}
          <Tex tex={i > 0 ? `{}${t}` : t} size={size} color={col} />
        </span>
      ))}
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
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: 700 }}>{children}</span>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['47/216', '55/216', '101/216', '16/27', '85/108'];

const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; x?: number; w?: number; gap?: number; size?: number; hi?: number; hiStart?: number; wrap?: number }> = ({ y, start, x, w = 330, gap = 24, size = 52, hi, hiStart = 0, wrap }) => {
  const f = useCurrentFrame();
  const left = x ?? (1920 - (5 * w + 4 * gap)) / 2;
  return (
    <div style={{ position: 'absolute', left, top: y, display: 'flex', gap, ...(wrap ? { flexWrap: 'wrap', width: wrap } : {}) }}>
      {CHOICES.map((v, i) => {
        const act = hi === i ? ease(f, hiStart, 10) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), width: w, justifyContent: 'center', whiteSpace: 'nowrap', background: act > 0 ? 'rgba(33,196,93,0.16)' : C.card, borderRadius: 18, padding: '8px 0', display: 'flex', alignItems: 'center', boxShadow: act > 0 ? `0 0 0 ${6 * act}px ${C.green}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * act})` }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ mDiff: number; mExact: number }> = ({ mDiff, mExact }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: 50, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 6) }}>
      Four fair six-sided dice are rolled. What is the probability that the{' '}
      <Sweep on={mDiff} color="rgba(123,97,255,0.25)">largest number rolled minus the smallest number rolled</Sweep> is{' '}
      <Sweep on={mExact} color="rgba(245,159,11,0.32)">exactly&nbsp;3</Sweep>?
    </div>
  );
};

// ---------- Venn: all dice 2 to 5, circles "no 5" / "no 2" (schematic) ----------
// Unit coordinates: rectangle x 90-930, y 150-800; circles r 215 at (390, 490) and (630, 490).
const Venn: React.FC<{ id: string; X: number; Y: number; k: number; outL?: number; outR?: number; fillL?: number; fillR?: number; lens?: number; outside?: number; pulse?: number }> = ({ id, X, Y, k, outL = 1, outR = 1, fillL = 1, fillR = 1, lens = 0, outside = 0, pulse = 0 }) => (
  <g transform={`translate(${X} ${Y}) scale(${k}) translate(-90 -150)`}>
    <clipPath id={id}>
      <circle cx={630} cy={490} r={215} />
    </clipPath>
    <rect x={90} y={150} width={840} height={650} rx={34} fill={C.card} stroke={C.line} strokeWidth={6} />
    <rect x={90} y={150} width={840} height={650} rx={34} fill={GN} opacity={0.2 * outside} />
    {/* only the region outside both circles is the goal */}
    <circle cx={390} cy={490} r={215} fill={C.card} opacity={outL} />
    <circle cx={630} cy={490} r={215} fill={C.card} opacity={outR} />
    <circle cx={390} cy={490} r={215} fill="#fdeaea" opacity={fillL} />
    <circle cx={630} cy={490} r={215} fill="#fdeaea" opacity={fillR} />
    <circle cx={390} cy={490} r={215} fill="none" stroke={RD} strokeWidth={6} opacity={outL} />
    <circle cx={630} cy={490} r={215} fill="none" stroke={RD} strokeWidth={6} opacity={outR} />
    {fillL > 0 && fillR > 0 && <circle cx={390} cy={490} r={215} fill="#f4b3b3" opacity={Math.min(fillL, fillR) * lens} clipPath={`url(#${id})`} />}
    {pulse > 0 && <ellipse cx={510} cy={490} rx={95 + 20 * pulse} ry={190 + 10 * pulse} fill="none" stroke={RD} strokeWidth={8} opacity={pulse} />}
  </g>
);

// ---------- scenes ----------
// intro: dice 6, 2, 4, 2 (a gap of 4), then the question mark replaces them
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tLow = wf(scene, 0, 'lowest');
  const tHigh = wf(scene, 0, 'highest');
  const tGap = wf(scene, 1, 'the gap', 1);
  const tags = fadeTo(f, tGap, 0, 10);
  const blank = ease(f, tGap + 4, 12);
  const vals = [6, 2, 4, 2];
  const x = (i: number) => 705 + i * 170;
  return (
    <>
      <Stage>
        {vals.map((v, i) => (
          <Die key={i} v={v} x={x(i)} y={420} col={i === 0 && f >= tHigh ? VI : i === 1 && f >= tLow ? GN : C.ink} o={1 - blank} ring={i === 0 && f >= tHigh && tags > 0 ? VI : i === 1 && f >= tLow && tags > 0 ? GN : undefined} />
        ))}
        <DiceRow vals={[0, 0, 0, 0]} x0={705} y={420} q o={blank} />
      </Stage>
      <div style={{ position: 'absolute', left: x(1) - 120, top: 520, ...fadeUp(f, tLow), opacity: ease(f, tLow, 10) * tags, background: C.card, border: `6px solid ${GN}`, color: GN, borderRadius: 999, width: 240, textAlign: 'center', padding: '2px 0', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>lowest</div>
      <div style={{ position: 'absolute', left: x(0) - 120, top: 250, ...fadeUp(f, tHigh), opacity: ease(f, tHigh, 10) * tags, background: C.card, border: `6px solid ${VI}`, color: VI, borderRadius: 999, width: 240, textAlign: 'center', padding: '2px 0', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>highest</div>
      <Eq x={427} y={640} tex={'\\text{highest} - \\text{lowest} = 3\\ ?'} start={tGap + 6} size={92} />
    </>
  );
};

// question
const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard mDiff={wf(scene, 1, 'largest')} mExact={wf(scene, 1, 'exactly')} />
      <ChoiceRow y={530} start={() => 0} />
      <Stage>
        <DiceRow vals={[0, 0, 0, 0]} x0={705} y={735} />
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
  const t0 = wf(scene, 0, 'because');
  const t1 = wf(scene, 1, 'only');
  const six = sq(scene, 2, 'six six fourth');
  return (
    <>
      <Stage>
        <g opacity={rows}>
          <DiceRow vals={[2, 5, 3, 5]} x0={705} y={260} start={4} rings={{ 1: [VI, wf(scene, 0, 'five', 0, 0, 0)], 3: [VI, wf(scene, 0, 'five', 0, 0, 0)], 0: [GN, wf(scene, 0, 'two', 0, 0, 1)] }} />
          <CK x={1376} y={260} o={ease(f, t0, 8)} />
          <g opacity={ease(f, s(1, 0.05), 10)}>
            <DiceRow vals={[3, 5, 4, 5]} x0={705} y={520} start={s(1, 0.05)} rings={{ 0: [RD, wf(scene, 1, 'five', 0, 0, 1)], 1: [VI, s(1, 0.1)], 3: [VI, s(1, 0.1)] }} />
            <XS x={1376} y={520} o={ease(f, t1, 8)} s={30} />
          </g>
        </g>
        <g opacity={slot}>
          <DiceRow vals={[0, 0, 0, 0]} x0={705} y={300} q />
          {[0, 1, 2, 3].map((i) => (
            <Lbl key={i} x={705 + i * 170} y={420} text={`die ${i + 1}`} size={48} color={C.muted} o={ease(f, s(2, 0.05) + i * 4, 10)} />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <Lbl key={i} x={705 + i * 170} y={490} text="6" size={64} color={C.ink} o={ease(f, six[0] + i * 6, 8)} />
          ))}
        </g>
      </Stage>
      <Eq x={1450} y={210} tex={'5 - 2 = 3'} start={t0} size={72} color={C.green} end={s(2, 0)} />
      <Eq x={1450} y={470} tex={'5 - 3 = 2'} start={t1} size={72} color={RD} end={s(2, 0)} />
      <Eq x={400} y={570} tex={'6 \\times 6 \\times 6 \\times 6 = 6^4 = 1296'} start={six[2]} size={88} />
    </>
  );
};

// pause
const Pause: React.FC<{ scene: Scene; head: string; chips?: boolean; variant?: boolean }> = ({ scene, head, chips, variant }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1130, background: C.card, borderRadius: 32, padding: '30px 46px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginBottom: 8 }}>{head}</div>
        {variant ? (
          <>
            Roll 3 fair dice. What is the probability that the largest minus the smallest is exactly <b style={{ color: AM }}>2</b>?
          </>
        ) : (
          <>
            Roll 4 fair dice. Largest minus smallest is exactly <b style={{ color: AM }}>3</b>. Probability?
          </>
        )}
      </div>
      {chips && <ChoiceRow y={620} start={() => 8} size={48} w={350} gap={16} x={100} wrap={1130} />}
      {chips && (
        <Stage>
          <DiceRow vals={[0, 0, 0, 0]} x0={440} y={520} gap={150} size={100} q />
        </Stage>
      )}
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

// sol1-windows
const Windows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const tOne = wf(scene, 0, 'one');
  const [t2, t3, t4] = [wf(scene, 1, 'two'), wf(scene, 1, 'three'), wf(scene, 1, 'four')];
  const t7 = wf(scene, 1, 'seven');
  const tWin = wf(scene, 2, 'windows');
  const keys: [number, number][] = [[0, 1], [t2, 2], [t3, 3], [t4, 4]];
  const a = winPos(f, keys);
  const big = fadeTo(f, tWin - 8, 0, 8) * ease(f, 2, 8); // the crossed 7 stays up until the three strips come;
  const ghost = ease(f, t7 - 6, 8);
  const [w1, w2, w3] = sq(scene, 2, 'one two three');
  const tSame = wf(scene, 3, 'same');
  const grow = ease(f, tSame, 14);
  const dim = 1 - 0.6 * grow;
  const o3 = ease(f, s(2, 0.03), 10);
  const SZ = 84;
  // before the sentence names a tile, the strip has no colours: the frame shows a = 0 (none) until "one" / "four"
  const showFrame = f >= tOne;
  return (
    <>
      <Eq x={580} y={160} tex={'\\text{largest} - \\text{smallest} = 3'} start={4} size={64} />
      <Stage>
        <g opacity={big}>
          <Strip cx={960} cy={440} a={showFrame ? a : 0} frame={showFrame} ghost7={ghost} crossed={[]} />
        </g>
        <g opacity={o3}>
          {[0, 1, 2].map((k) => (
            <g key={k} opacity={k === 1 ? 1 : dim}>
              <Strip cx={640} cy={330 + k * 145} size={k === 1 ? SZ + 20 * grow : SZ} a={k + 1} o={ease(f, [w1, w2, w3][k], 10)} />
            </g>
          ))}
          <Lbl x={1080} y={330} text="same count" size={56} color={C.muted} anchor="start" o={ease(f, tSame, 10) * 0.9} />
          <Lbl x={1080} y={620} text="same count" size={56} color={C.muted} anchor="start" o={ease(f, tSame, 10) * 0.9} />
          <Lbl x={1100} y={475} text="3 windows" size={72} color={C.ink} anchor="start" o={ease(f, tWin, 10) * fadeTo(f, tSame - 4, 0, 10)} />
        </g>
      </Stage>
    </>
  );
};

// sol1-misses
const Misses: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const X = 90;
  const Y = 150;
  const rectO = ease(f, 2, 12);
  const t256 = wf(scene, 0, 'fifty six');
  const tFour = sq(scene, 0, 'two three four five');
  const tTake = wf(scene, 1, 'take out');
  const tMiss = wf(scene, 1, 'misses');
  const tNo5 = wf(scene, 2, 'no five');
  const t81a = wf(scene, 2, 'eighty one');
  const tNo2 = wf(scene, 3, 'no two');
  const t81b = wf(scene, 3, 'eighty one');
  const tLook = wf(scene, 4, 'look at');
  const tBoth = wf(scene, 4, 'both groups');
  const t16 = wf(scene, 5, 'sixteen');
  const tTwice = wf(scene, 6, 'twice');
  const tBack = wf(scene, 6, 'add them back');
  const [e256, eM1, eM2, ePlus, eEq] = [wf(scene, 7, 'two hundred'), wf(scene, 7, 'minus'), wf(scene, 7, 'minus', 0, 0, 1), wf(scene, 7, 'plus'), wf(scene, 7, 'hundred ten')];
  const outL = ease(f, tTake, 12);
  const outR = ease(f, tTake + 6, 12);
  const fillL = ease(f, tNo5, 14);
  const fillR = ease(f, tNo2, 14);
  const lensO = ease(f, tBoth, 12);
  const flown = ease(f, tLook + 10, 24);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tBoth) / 24)));
  const fillOut = ease(f, tMiss, 16);
  const dx = (i: number) => 1010 + i * 100;
  const vals = [3, 4, 4, 3];
  const lens: [number, number][] = [[472, 440], [548, 440], [472, 540], [548, 540]];
  const fin = e256 - 6; // the right panel clears before the sum is read
  const panel = fadeTo(f, fin, 0, 10);
  const land = ease(f, eEq + 8, 14);
  return (
    <>
      <Stage>
        <g opacity={rectO}>
          <Venn id="vm" X={X} Y={Y} k={1} outL={outL} outR={outR} fillL={fillL} fillR={fillR} lens={lensO} outside={fillOut} pulse={pulse * 0.8} />
        </g>
        <Lbl x={110} y={190} text="all dice 2 to 5" size={48} color={C.ink} anchor="start" o={rectO} />
        {[2, 3, 4, 5].map((n, i) => (
          <Tile key={n} d={String(n)} x={285 + i * 150} y={440} size={120} col={pc(n)} s={pop(f, tFour[i])} o={fadeTo(f, tTake - 8, 0, 8)} />
        ))}
        <Lbl x={510} y={590} text="4 choices for each die" size={52} o={ease(f, wf(scene, 0, 'four to'), 10) * fadeTo(f, tTake - 8, 0, 8)} />
        <Lbl x={300} y={430} text="no 5" size={52} color={RD} o={fillL} />
        <Lbl x={300} y={535} text="{2, 3, 4}" size={48} color={C.ink} o={ease(f, wf(scene, 2, 'two'), 10)} />
        <Lbl x={720} y={430} text="no 2" size={52} color={RD} o={fillR} />
        <Lbl x={720} y={535} text="{3, 4, 5}" size={48} color={C.ink} o={ease(f, wf(scene, 3, 'three'), 10)} />
        {/* leaders: each 81 counts its whole circle, so it sits outside */}
        <g opacity={ease(f, t81a, 10)}>
          <line x1={250} y1={650} x2={205} y2={740} stroke={RD} strokeWidth={5} strokeLinecap="round" />
          <Lbl x={160} y={768} text="81" size={56} color={RD} />
        </g>
        <g opacity={ease(f, t81b, 10)}>
          <line x1={770} y1={650} x2={815} y2={740} stroke={RD} strokeWidth={5} strokeLinecap="round" />
          <Lbl x={860} y={768} text="81" size={56} color={RD} />
        </g>
        <Lbl x={322 - 62 * land} y={762} text="has a 5 and a 2" size={52} color={GN} anchor="start" o={fillOut} />
        <Lbl x={632} y={762} text=": 110" size={52} color={GN} anchor="start" o={ease(f, eEq + 20, 8)} />
        <Lbl x={910} y={240} text="not to scale" size={48} color={C.muted} anchor="end" o={ease(f, tTake, 10)} />
        {/* mini dice 3, 4, 4, 3 fly from the panel into the lens */}
        {vals.map((v, i) => (
          <Die key={i} v={v} size={74} x={dx(i) + (lens[i][0] - dx(i)) * flown} y={480 + (lens[i][1] - 480) * flown} o={ease(f, tLook + 10, 8) * fadeTo(f, t16 - 2, 0, 10) * panel} />
        ))}
        <Lbl x={510} y={490} text="16" size={64} color={RD} o={ease(f, t16, 10)} />
        {/* removed twice / added once */}
        <g opacity={ease(f, tTwice, 10) * panel}>
          <Lbl x={1010} y={650} text="removed twice" size={52} color={RD} anchor="start" />
        </g>
        <g opacity={ease(f, tBack, 10) * panel}>
          <Lbl x={1010} y={740} text="+16 once" size={52} color={GN} anchor="start" />
        </g>
      </Stage>
      <Eq x={1000} y={150} tex={'4^4 = 256'} start={t256} size={64} end={fin} />
      <Eq x={1000} y={250} tex={'\\text{no 5: }\\; 3^4 = 81'} start={t81a} size={64} end={fin} />
      <Eq x={1000} y={350} tex={'\\text{no 2: }\\; 3^4 = 81'} start={t81b} size={64} end={fin} />
      <Eq x={1000} y={500} tex={'\\text{only 3 or 4: }\\; 2^4 = 16'} start={t16} size={64} end={fin} />
      <EqSplit x={970} y={300} size={64} parts={[['256', e256], ['- 81', eM1, '#ef4343'], ['- 81', eM2, '#ef4343'], ['+ 16', ePlus, '#0cc281'], ['= 110', eEq, '#21c45d']]} />
    </>
  );
};

// sol1-total
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const tThree = wf(scene, 1, 'three');
  const t330 = wf(scene, 1, 'three hundred', 1);
  const tFrac = wf(scene, 2, 'three hundred');
  const tDiv = wf(scene, 2, 'divide');
  const tRes = wf(scene, 3, 'fifty five');
  const tChoice = wf(scene, 3, 'choice');
  const smalls = sq(scene, 0, 'each smallest windows');
  return (
    <>
      <Stage>
        {[0, 1, 2].map((k) => (
          <g key={k} opacity={ease(f, 4 + k * 4, 10)}>
            <Strip cx={560} cy={210 + k * 112} size={76} a={k + 1} ring={ease(f, smalls[1] + k * 8, 10)} />
            <Lbl x={900} y={210 + k * 112} text={`smallest = ${k + 1}`} size={52} color={C.ink} anchor="start" o={ease(f, smalls[1] + k * 8, 10)} />
            <Lbl x={1290} y={210 + k * 112} text="110" size={64} color={C.green} anchor="start" o={ease(f, tThree + k * 6, 10)} />
          </g>
        ))}
      </Stage>
      <Eq x={130} y={563} tex={'3 \\times 110 = 330'} start={t330} size={72} />
      <Eq x={860} y={520} tex={'\\dfrac{330}{1296}'} start={tFrac} size={76} />
      <TextRow x={1110} y={515} start={tDiv} size={56} color={C.muted}>÷ 6</TextRow>
      <TextRow x={1110} y={620} start={tDiv + 12} size={56} color={C.muted}>÷ 6</TextRow>
      <Eq x={1300} y={520} tex={'= \\dfrac{55}{216}'} start={tRes} size={76} color={C.green} />
      <ChoiceRow y={752} start={() => s(2, 0)} hi={1} hiStart={tChoice} size={48} w={330} />
      <Sequence from={Math.max(0, lineEnd(scene, 3))} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// sol2-sort
const Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const sx = [660, 880, 1040, 1260];
  const vals = [2, 3, 4, 5];
  const stripO = fadeTo(f, wf(scene, 1, 'at most'), 0.4, 12);
  const colX = [380, 960, 1540];
  const tMid = wf(scene, 0, 'middle', 0, 0, 0);
  const tNeed = wf(scene, 1, 'because');
  const tHead = wf(scene, 1, 'at most');
  return (
    <>
      <TextRow x={960} y={160} w={1920} align="center" start={s(0, 0.05)} size={64}>Sort by the middle numbers</TextRow>
      <Stage>
        <g opacity={ease(f, s(0, 0.05) + 10, 10) * stripO}>
          {vals.map((d, i) => (
            <Tile key={d} d={String(d)} x={sx[i]} y={440} size={130} col={pc(d)} s={pop(f, s(0, 0.05) + 10 + i * 3)} />
          ))}
          <line x1={770} y1={370} x2={770} y2={510} stroke={C.muted} strokeWidth={5} />
          <line x1={1150} y1={370} x2={1150} y2={510} stroke={C.muted} strokeWidth={5} />
          <g opacity={ease(f, tMid, 10)}>
            <path d="M 820 360 L 820 336 L 1100 336 L 1100 360" stroke={AM} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Lbl x={960} y={302} text="middle" size={52} color={AM} />
          </g>
        </g>
        {colX.map((cx, c) => (
          <g key={c} opacity={ease(f, tHead + c * 8, 12)}>
            <Lbl x={cx} y={560} text={`${c} middle`} size={56} color={C.ink} />
            {[0, 1, 2, 3].map((i) => {
              const x = cx - 195 + i * 130;
              const free = i >= 4 - c;
              return i === 0 ? (
                <Die key={i} v={2} x={x} y={690} size={100} o={ease(f, tNeed, 10)} />
              ) : i === 1 ? (
                <Die key={i} v={5} x={x} y={690} size={100} o={ease(f, tNeed, 10)} />
              ) : free ? (
                <g key={i}>
                  <rect x={x - 50} y={640} width={100} height={100} rx={17} fill="#fff" stroke={AM} strokeWidth={5} strokeDasharray="12 9" />
                  <Lbl x={x} y={692} text="?" size={64} color={AM} />
                </g>
              ) : (
                // the extra dice are 2s or 5s too: one sample of each
                <Die key={i} v={i === 2 ? 5 : 2} x={x} y={690} size={100} o={ease(f, tNeed, 10)} />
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
  const CX = [340, 860, 1540];
  const o0 = fadeTo(f, s(2, 0), 0.5, 14);
  const o1 = fadeTo(f, s(5, 0), 0.5, 14);
  const dr = (c: number, vals: number[], st: number) => <DiceRow vals={vals} x0={CX[c] - 145.5} y={300} gap={97} size={85} start={st} />;
  const tPlaces = wf(scene, 2, 'four places');
  const stepT = [0, 14, 28, 42].map((t) => tPlaces + t);
  const place = f < stepT[0] ? -1 : f < stepT[1] ? 0 : f < stepT[2] ? 1 : f < stepT[3] ? 2 : f < stepT[3] + 14 ? 3 : 1;
  const tMid = wf(scene, 2, 'a three or a four');
  const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const [t8, t6] = [wf(scene, 3, 'eight minus'), wf(scene, 3, 'six ways')];
  const t6w = wf(scene, 5, 'six ways');
  const t4w = wf(scene, 6, 'four ways');
  const tA = wf(scene, 7, 'a two');
  const tB = wf(scene, 7, 'either');
  const t2w = wf(scene, 7, 'two ways');
  return (
    <>
      <Stage>
        {/* column 0 */}
        <g opacity={o0}>
          <Lbl x={CX[0]} y={200} text="0 middle" size={52} o={ease(f, 2, 10)} />
          <g opacity={ease(f, s(0, 0.15), 10)}>{dr(0, [2, 5, 5, 2], s(0, 0.15))}</g>
          {[2, 5].map((v, j) => (
            <g key={j} opacity={ease(f, s(1, 0.05 + j * 0.1), 10)}>
              {[0, 1, 2, 3].map((i) => (
                <Die key={i} v={v} x={CX[0] - 87 + i * 58} y={480 + j * 70} size={50} />
              ))}
              <line x1={CX[0] - 120} y1={505 + j * 70} x2={CX[0] + 120} y2={455 + j * 70} stroke={RD} strokeWidth={8} strokeLinecap="round" opacity={ease(f, s(1, 0.2 + j * 0.1), 8)} />
            </g>
          ))}
        </g>
        {/* column 1 */}
        <g opacity={o1}>
          <Lbl x={CX[1]} y={200} text="1 middle" size={52} o={ease(f, s(2, 0.05), 10)} />
          <g opacity={ease(f, s(2, 0.1), 10)}>{dr(1, [5, 3, 2, 5], s(2, 0.1))}</g>
          {place >= 0 && f < tMid && <rect x={CX[1] - 145.5 + place * 97 - 52} y={300 - 52} width={104} height={104} rx={20} fill="none" stroke={AM} strokeWidth={8} />}
          {f >= tMid && <rect x={CX[1] - 145.5 + 97 - 52} y={300 - 52} width={104} height={104} rx={20} fill="none" stroke={AM} strokeWidth={8} />}
        </g>
        {/* column 2 */}
        <Lbl x={CX[2]} y={200} text="2 middle" size={52} o={ease(f, s(5, 0.05), 10)} />
        <g opacity={ease(f, s(5, 0.1), 10)}>{dr(2, [3, 2, 4, 5], s(5, 0.1))}</g>
        {pairs.map(([a, b], j) => {
          const col = j % 3;
          const row = Math.floor(j / 3);
          const x0 = CX[2] - 250 + col * 190;
          const y = 395 + row * 45;
          return (
            <g key={j} opacity={ease(f, s(5, 0.3) + j * 5, 8)}>
              {[0, 1, 2, 3].map((i) => (
                <circle key={i} cx={x0 + i * 38} cy={y} r={14} fill={i === a || i === b ? AM : '#d9dde8'} />
              ))}
            </g>
          );
        })}
        <g opacity={ease(f, tA, 10)}>
          <Die v={2} x={1330} y={690} size={56} />
          <Die v={5} x={1396} y={690} size={56} />
        </g>
        <g opacity={ease(f, tB, 10)}>
          <Die v={5} x={1476} y={690} size={56} />
          <Die v={2} x={1542} y={690} size={56} />
        </g>
      </Stage>
      {/* column 0 maths */}
      <Eq x={CX[0] - 150} y={365} tex={'2^4 = 16'} start={wf(scene, 0, 'sixteen')} size={60} />
      <Eq x={CX[0] - 190} y={615} tex={'16 - 2 = 14'} start={wf(scene, 1, 'fourteen')} size={68} />
      {/* column 1 maths */}
      <Eq x={CX[1] - 215} y={365} tex={'4 \\text{ places}'} start={tPlaces} size={56} />
      <Eq x={CX[1] - 215} y={440} tex={'2 \\text{ choices: } 3 \\text{ or } 4'} start={tMid + 14} size={56} />
      <EqSplit x={CX[1] - 215} y={535} size={56} parts={[['2^3 - 2 = 8 - 2', t8], ['= 6', t6]]} />
      <Eq x={CX[1] - 215} y={650} tex={'4 \\times 2 \\times 6 = 48'} start={wf(scene, 4, 'forty eight')} size={68} />
      {/* column 2 maths */}
      <Eq x={CX[2] - 250} y={480} tex={'6 \\text{ ways}'} start={t6w} size={56} />
      <Eq x={CX[2] - 250} y={555} tex={'2 \\times 2 = 4 \\text{ ways}'} start={t4w} size={56} />
      <Eq x={1600} y={655} tex={'2 \\text{ ways}'} start={t2w} size={56} />
      <Eq x={CX[2] - 250} y={745} tex={'6 \\times 4 \\times 2 = 48'} start={wf(scene, 8, 'forty eight')} size={64} />
    </>
  );
};

// sol2-total
const Total2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const [t14, t48a, t48b, t110] = sq(scene, 0, 'fourteen forty forty hundred');
  const tAgree = wf(scene, 0, 'agree');
  return (
    <>
      <EqSplit x={470} y={190} size={104} parts={[['14', t14], ['+ 48', t48a], ['+ 48', t48b], ['= 110', t110]]} />
      <div style={{ position: 'absolute', left: 700, top: 350, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900, color: C.green, whiteSpace: 'nowrap', ...fadeUp(f, tAgree) }}>
        <svg width={70} height={70} viewBox="-35 -35 70 70"><CK x={0} y={0} s={32} /></svg>
        same as Solution 1
      </div>
      <Eq x={270} y={528} tex={'3 \\text{ windows: } 3 \\times 110 = 330'} start={tAgree + 16} size={60} />
      <Eq x={1210} y={485} tex={'\\dfrac{330}{1296} = \\dfrac{55}{216}'} start={tAgree + 30} size={68} />
      <Card x={160} y={725} w={1600} start={s(1, 0.4)} color={VI} size={50}>
        Few dice: sort into cases. Many dice: remove the misses.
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

const GapTable: React.FC<{ gaps: number[]; counts: number[]; bad: number[]; start: number; end: number; y: number }> = ({ gaps, counts, bad, start, end, y }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * fadeTo(f, end, 0, 10);
  const cx = (k: number) => 960 + (k - (gaps.length - 1) / 2) * 230 + 80;
  return (
    <g opacity={o}>
      <Lbl x={cx(0) - 220} y={y} text="gap" size={52} color={C.muted} anchor="middle" />
      <Lbl x={cx(0) - 220} y={y + 90} text="count" size={52} color={C.muted} anchor="middle" />
      {gaps.map((g, k) => (
        <g key={g}>
          <rect x={cx(k) - 95} y={y - 45} width={190} height={190} rx={26} fill={bad.includes(g) ? '#fdeaea' : '#e9f8ef'} stroke={bad.includes(g) ? RD : C.green} strokeWidth={6} />
          <Lbl x={cx(k)} y={y} text={String(g)} size={60} color={bad.includes(g) ? RD : C.green} />
          <Lbl x={cx(k)} y={y + 90} text={String(counts[k])} size={60} color={bad.includes(g) ? RD : C.ink} />
        </g>
      ))}
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = (a: number, b?: number) => ease(f, a, 10) * (b !== undefined ? fadeTo(f, b, 0, 10) : 1);
  const tD = wf(scene, 0, 'what');
  const tA0 = wf(scene, 2, 'forty seven');
  const tA = wf(scene, 2, 'never added');
  const tC0 = s(3, 0.02);
  const tC = wf(scene, 3, 'one hundred one');
  const tC2 = wf(scene, 3, 'sixteen');
  const tE0 = s(4, 0.02);
  const tE = wf(scene, 4, 'eighty five');
  const tE2 = wf(scene, 4, 'hundred eight') + 12;
  const tNo = wf(scene, 1, 'both ends');
  return (
    <>
      {/* D */}
      <TrapHead t="Choice D: 16/27" start={s(0, 0.02)} end={s(2, 0)} />
      <Eq x={640} y={250} tex={'3 \\times 256 = 768'} start={tD} size={88} end={tNo - 14} />
      <Eq x={716} y={400} tex={'\\dfrac{768}{1296} = \\dfrac{16}{27}'} start={tD + 30} size={88} end={tNo - 14} />
      <Stage>
        <g opacity={g(tNo - 6, s(2, 0))}>
          <Strip cx={960} cy={290} size={100} a={2} />
          <DiceRow vals={[3, 4, 4, 3]} x0={705} y={520} />
          <XS x={1340} y={520} s={32} o={ease(f, tNo + 10, 8)} />
          <Lbl x={1400} y={520} text="no 2, no 5" size={52} color={RD} anchor="start" o={ease(f, tNo + 12, 8)} />
        </g>
      </Stage>
      {/* A */}
      <TrapHead t="Choice A: 47/216" start={s(2, 0.02)} end={s(3, 0)} />
      <Eq x={541} y={240} tex={'256 - 81 - 81 = 94'} start={tA0} size={84} end={s(3, 0)} />
      <Eq x={680} y={370} tex={'3 \\times 94 = 282'} start={tA0 + 24} size={84} end={s(3, 0)} />
      <Eq x={715} y={500} tex={'\\dfrac{282}{1296} = \\dfrac{47}{216}'} start={tA0 + 48} size={80} end={s(3, 0)} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 730, textAlign: 'center', fontSize: 72, fontWeight: 900, color: RD, opacity: g(tA + 8, s(3, 0)) }}>+16 missing!</div>
      {/* C */}
      <TrapHead t="Choice C: 101/216" start={s(3, 0.02)} end={s(4, 0)} />
      <Stage>
        <GapTable gaps={[0, 1, 2, 3]} counts={[6, 70, 200, 330]} bad={[0, 1, 2]} start={tC0} end={s(4, 0)} y={300} />
      </Stage>
      <Eq x={535} y={470} tex={'6 + 70 + 200 + 330 = 606'} start={tC} size={64} end={s(4, 0)} />
      <Eq x={726} y={590} tex={'\\dfrac{606}{1296} = \\dfrac{101}{216}'} start={tC2} size={76} end={s(4, 0)} />
      {/* E */}
      <TrapHead t="Choice E: 85/108" start={s(4, 0.02)} />
      <Stage>
        <GapTable gaps={[3, 4, 5]} counts={[330, 388, 302]} bad={[4, 5]} start={tE0} end={NEVER} y={300} />
      </Stage>
      <Eq x={563} y={470} tex={'330 + 388 + 302 = 1020'} start={tE} size={64} />
      <Eq x={726} y={590} tex={'\\dfrac{1020}{1296} = \\dfrac{85}{108}'} start={tE2} size={76} />
    </>
  );
};

// variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1720, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: 56, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 6) }}>
        Roll{' '}
        <Sweep on={wf(scene, 0, 'three')} color="rgba(245,159,11,0.32)">3 fair dice</Sweep>. What is the probability that the largest number minus the smallest number is{' '}
        <Sweep on={wf(scene, 1, 'exactly')} color="rgba(123,97,255,0.25)">exactly 2</Sweep>?
      </div>
      <Stage>
        <DiceRow vals={[0, 0, 0]} x0={780} y={640} gap={180} q start={wf(scene, 0, 'now')} />
      </Stage>
    </>
  );
};

// variant-answer
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t216 = wf(scene, 0, 'two hundred');
  const [, , k2, k3, k4] = sq(scene, 0, 'smallest one two three four');
  const tWin = wf(scene, 1, 'four windows');
  const tTake = wf(scene, 1, 'take two', 1);
  const t27 = wf(scene, 1, 'twenty seven');
  const tNo4 = wf(scene, 2, 'no four');
  const tNo2 = wf(scene, 2, 'no two');
  const t8a = wf(scene, 2, 'two cubed');
  const t8b = wf(scene, 2, 'eight as');
  const tN = wf(scene, 3, 'neither');
  const t1 = wf(scene, 3, 'one outcome');
  const [e27, eM, eM2, eP, e12] = [wf(scene, 4, 'twenty seven'), wf(scene, 4, 'minus eight'), wf(scene, 4, 'minus eight', 0, 0, 1), wf(scene, 4, 'plus one'), wf(scene, 4, 'is twelve', 1)];
  const t48 = wf(scene, 4, 'forty eight');
  const t5 = wf(scene, 5, 'forty eight');
  const tBy = wf(scene, 5, 'is');
  const t9 = wf(scene, 5, 'two over');
  const a = winPos(f, [[0, 1], [k2, 2], [k3, 3], [k4, 4], [tTake, 2]]);
  const early = f < tTake ? a : 2;
  const fin = ease(f, t5 - 10, 10);
  const rest = 1 - fin;
  const tx = (n: number) => 960 + (n - 3.5) * 140;
  const cross2 = ease(f, tNo2, 8);
  const cross4 = ease(f, tNo4, 8);
  return (
    <>
      <Stage>
        <Strip cx={960} cy={250} a={early} len={3} frame crossed={[]} />
        <line x1={tx(4) - 66} y1={316} x2={tx(4) + 66} y2={184} stroke={RD} strokeWidth={9} strokeLinecap="round" opacity={cross4 * rest} />
        <line x1={tx(2) - 66} y1={316} x2={tx(2) + 66} y2={184} stroke={RD} strokeWidth={9} strokeLinecap="round" opacity={cross2 * rest} />
        <g opacity={ease(f, tN, 10) * rest}>
          {[3, 3, 3].map((v, i) => (
            <Die key={i} v={v} x={1100 + i * 120} y={500} size={96} />
          ))}
        </g>
        <Lbl x={1430} y={500} text="1 outcome" size={56} color={C.ink} anchor="start" o={ease(f, t1, 10) * rest} />
        <Lbl x={960} y={375} text="4 windows" size={64} color={C.ink} o={ease(f, tWin, 10) * rest} />
      </Stage>
      <div style={{ opacity: rest }}>
        <Eq x={150} y={470} tex={'6^3 = 216'} start={t216} size={66} />
        <Eq x={150} y={560} tex={'3^3 = 27'} start={t27} size={66} />
        <Eq x={150} y={650} tex={'\\text{no 4: }\\; 2^3 = 8'} start={t8a} size={64} />
        <Eq x={150} y={740} tex={'\\text{no 2: }\\; 2^3 = 8'} start={t8b} size={64} />
        <EqSplit x={1000} y={580} size={66} parts={[['27', e27], ['- 8', eM, '#ef4343'], ['- 8', eM2, '#ef4343'], ['+ 1', eP, '#0cc281'], ['= 12', e12]]} />
        <EqSplit x={1000} y={700} size={72} parts={[['4 \\times 12', wf(scene, 4, 'four windows')], ['= 48', t48]]} />
      </div>
      <Eq x={570} y={420} tex={'\\dfrac{48}{216}'} start={t5} size={112} />
      <TextRow x={830} y={430} start={tBy} size={64} color={C.muted}>÷ 24</TextRow>
      <TextRow x={830} y={590} start={tBy} size={64} color={C.muted}>÷ 24</TextRow>
      <Eq x={1060} y={420} tex={'= \\dfrac{2}{9}'} start={t9} size={116} color={C.green} />
      <Sequence from={Math.max(0, lineEnd(scene, 5))} durationInFrames={36} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const keys: [number, number][] = [[0, 1], [wf(scene, 0, 'window'), 2], [wf(scene, 0, 'fixes'), 3]];
  const a = winPos(f, keys);
  const down = fadeTo(f, s(1, 0.1), 0.35, 12);
  return (
    <>
      <Stage>
        <g opacity={down}>
          <Strip cx={960} cy={260} a={a} />
          <Lbl x={960} y={400} text="slide the window" size={56} color={AM} o={ease(f, wf(scene, 0, 'slide'), 10)} />
        </g>
        <g opacity={ease(f, s(1, 0.1), 12)}>
          <Venn id="vr" X={150} Y={520} k={0.4} lens={1} />
        </g>
      </Stage>
      <TextRow x={700} y={570} start={wf(scene, 1, 'miss')} size={56} color={RD}>− misses at each end</TextRow>
      <TextRow x={700} y={660} start={wf(scene, 1, 'add back')} size={56} color={C.green}>+ the overlap, once</TextRow>
      <SignOff start={s(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-windows': Windows,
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

// YouTube thumbnail (`<slug>-thumb`): four pip dice 2, 5, 3, 5, the two ends ringed, a double arrow and "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Mind the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Gap</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Die v={2} x={150} y={190} size={230} ring={GN} />
      <Die v={5} x={530} y={190} size={230} ring={VI} />
      <Die v={3} x={150} y={500} size={230} />
      <Die v={5} x={530} y={500} size={230} />
      <g stroke={C.ink} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={290} y1={190} x2={390} y2={190} />
        <path d="M 312 160 L 282 190 L 312 220" />
        <path d="M 368 160 L 398 190 L 368 220" />
      </g>
      <text x={340} y={110} fill="#ef4343" fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
