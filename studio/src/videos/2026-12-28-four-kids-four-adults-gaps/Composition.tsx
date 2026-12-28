import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-four-kids-four-adults-gaps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN = C.primary; // adults
const VIO = C.violet; // kids
const RED = C.red;
const OK = C.green;
const GREY = '#cfd4da';
const FLOOR = '#e9ecef';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clampI = (v: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor(v)));

// ---------- word timing (words.json); a phrase that is not found throws ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) {
        cur = k + t.length;
        break;
      }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central">
      {text}
    </text>
  );

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={OK} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** A soft floor mark (150 px at k = 1) under a spot in the row, centred on (x, y). */
const Spot: React.FC<{ x: number; y: number; k?: number; o?: number }> = ({ x, y, k = 1, o = 1 }) =>
  o <= 0 ? null : <rect x={x - 75 * k} y={y + 66 * k} width={150 * k} height={16 * k} rx={8 * k} fill={FLOOR} stroke={GREY} strokeWidth={2} opacity={o} />;

/** A person token, centred on (x, y). A = tall green, K = shorter violet. */
const Person: React.FC<{ x: number; y: number; kind: 'A' | 'K'; k?: number; o?: number; s?: number; ring?: boolean; hair?: string }> = ({ x, y, kind, k = 1, o = 1, s = 1, ring, hair }) => {
  if (o <= 0 || s <= 0) return null;
  const col = kind === 'A' ? GREEN : VIO;
  const adult = kind === 'A';
  const hy = adult ? -46 : -14;
  const hr = adult ? 25 : 21;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * s})`} opacity={o}>
      <circle cy={hy} r={hr} fill={col} />
      {hair && <path d={`M ${-hr} ${hy} A ${hr} ${hr} 0 0 1 ${hr} ${hy} Z`} fill={hair} />}
      <rect x={adult ? -41 : -35} y={adult ? -16 : 10} width={adult ? 82 : 70} height={adult ? 80 : 54} rx={adult ? 30 : 25} fill={col} />
      <text y={adult ? 30 : 38} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={adult ? 56 : 50} textAnchor="middle" dominantBaseline="central">
        {kind}
      </text>
      {ring && <rect x={-42} y={-44} width={84} height={114} rx={26} fill="none" stroke={RED} strokeWidth={8} />}
      {ring && (
        <g transform="translate(0 -58)">
          <circle r={24} fill={RED} />
          <path d="M -10 -10 L 10 10 M 10 -10 L -10 10" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** A row of spots with people: pat chars A / K / '.' (empty). First spot centre (x0, y), pitch 174 k. */
const Row8: React.FC<{ x0: number; y: number; k: number; pat: string; ring?: number[]; o?: number; starts?: number[]; hairs?: (string | undefined)[]; people?: boolean }> = ({ x0, y, k, pat, ring = [], o = 1, starts, hairs = [], people = true }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {pat.split('').map((c, i) => {
        const x = x0 + i * 174 * k;
        return (
          <g key={i}>
            <Spot x={x} y={y} k={k} />
            {people && c !== '.' && <Person x={x} y={y} kind={c as 'A' | 'K'} k={k} s={starts ? pop(f, starts[i]) : 1} ring={ring.includes(i)} hair={hairs[i]} />}
          </g>
        );
      })}
    </g>
  );
};

/** Pattern chip (labels only): 8 squares of `sq`, 6 apart. (x, y) = top-left. `t`: a square shows its letter at that frame. */
const PatChip: React.FC<{ pat: string; x: number; y: number; sq?: number; o?: number; rings?: { i: number; c: string }[]; cross?: boolean; t?: number[]; fs?: number }> = ({ pat, x, y, sq = 44, o = 1, rings = [], cross, t, fs }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const pitch = sq + 6;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      {pat.split('').map((c, i) => {
        const on = !t || f >= t[i];
        return (
          <g key={i} transform={`translate(${i * pitch} 0)`}>
            <rect width={sq} height={sq} rx={sq * 0.25} fill={on ? (c === 'A' ? GREEN : VIO) : FLOOR} stroke={on ? 'none' : GREY} strokeWidth={3} />
            {on && (
              <text x={sq / 2} y={sq / 2 + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={fs ?? sq * 0.77} textAnchor="middle" dominantBaseline="central">
                {c}
              </text>
            )}
          </g>
        );
      })}
      {rings.map((r) => (
        <rect key={r.i} x={r.i * pitch - 5} y={-5} width={sq + 10} height={sq + 10} rx={sq * 0.35} fill="none" stroke={r.c} strokeWidth={6} />
      ))}
      {cross && (
        <g stroke={RED} strokeWidth={9} strokeLinecap="round">
          <line x1={-10} y1={-10} x2={pat.length * pitch} y2={sq + 10} />
          <line x1={pat.length * pitch} y1={-10} x2={-10} y2={sq + 10} />
        </g>
      )}
    </g>
  );
};

const Link: React.FC<{ a: Pt; b: Pt; p: number; color?: string; w?: number; bend?: number }> = ({ a, b, p, color = GREEN, w = 12, bend = -34 }) =>
  p <= 0 ? null : (
    <path d={`M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + bend} ${b[0]} ${b[1]}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
  );

const Badge: React.FC<{ x: number; y: number; start: number; text: string; color?: string; r?: number; end?: number }> = ({ x, y, start, text, color = OK, r = 36, end = INF }) => {
  const f = useCurrentFrame();
  const s = f >= end ? 0 : pop(f, start);
  const w = text.length > 2 ? text.length * r * 0.62 + r : r * 2;
  return s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-r} width={w} height={r * 2} rx={r} fill={color} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.15} textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  );
};

/** Position of a token hopping from a to b (arc height `lift`), progress e in 0..1. */
const hop = (a: Pt, b: Pt, e: number, lift = 130): Pt => [lerp(a[0], b[0], e), lerp(a[1], b[1], e) - Math.sin(Math.PI * e) * lift];

// ---------- HTML helpers ----------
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

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 60, color, end }) => (
  <Eq x={x} y={y} parts={[{ tex, start, color }]} size={size} end={end} />
);

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, end, w, center, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 1000) / 2 : x, top: y, width: w, textAlign: center ? 'center' : undefined, whiteSpace: w ? 'normal' : 'nowrap', fontSize: Math.max(48, size), fontWeight: weight, color, lineHeight: 1.25, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

/** Pill chip; (x, y) = left/top, or centre x when `cx` is set. */
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${cx ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 24}px)`, opacity: p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), background: bg, border: `5px solid ${color}`, color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14 }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: t }) => (
  <Sequence from={t} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.28} />
  </Sequence>
);

// ---------- question text ----------
const VALUES = ['2,880', '11,520', '14,976', '17,280', '25,920'];
const PROMPT = 'Four different adults and four different kids stand in a row. Every kid must stand next to at least one adult. How many rows are possible?';

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; red?: (i: number) => [number, number] | null; good?: number }> = ({ x, y, start, pulse, size = 50, red, good }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {VALUES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const r = red?.(i);
        const isRed = !!r && f >= r[0] && f < r[1];
        const isGood = good !== undefined && i === 2 && f >= good;
        const c = isGood ? OK : isRed ? RED : VIO;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: isGood ? OK : isRed ? '#fdecec' : C.card, color: isGood ? '#fff' : C.ink, border: `4px solid ${isRed ? RED : 'transparent'}`, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, boxShadow: on > 0.05 ? `0 0 0 ${6 * on}px ${c}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: isGood ? '#fff' : C.muted, fontSize: size * 0.8, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ y: number; start?: number; w?: number; x?: number; size?: number; children: React.ReactNode }> = ({ y, start = 0, w = 1680, x = 120, size = 52, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

/** The 4 adults and the kids waiting side by side (not a row yet), with labels: what A and K stand for. */
const Groups: React.FC<{ cx: number; y: number; kids: number }> = ({ cx, y, kids }) => {
  const P = 104;
  const left = cx - (4 * P + 110 + kids * P) / 2;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <Person key={i} x={left + (i + 0.5) * P} y={y} kind="A" k={0.9} />
      ))}
      {Array.from({ length: kids }, (_, i) => (
        <Person key={i} x={left + 4 * P + 110 + (i + 0.5) * P} y={y} kind="K" k={0.9} />
      ))}
      <Lbl p={[left + 2 * P, y + 98]} text="4 different adults" color={GREEN} />
      <Lbl p={[left + 4 * P + 110 + (kids * P) / 2, y + 98]} text={`${kids} different kids`} color={VIO} />
    </g>
  );
};

// ---------- the gaps diagram (diagram coordinates: x 80..1840, y 330..480), symmetric about x = 960 ----------
const GA = [333, 751, 1169, 1587]; // adult x
const GS = [179, 542, 960, 1378, 1741]; // slot centres
const GW = [150, 260, 260, 260, 150]; // slot widths
const GCAP = ['≤ 1', '≤ 2', '≤ 2', '≤ 2', '≤ 1'];
const GLAB = ['end', 'middle', 'middle', 'middle', 'end'];
const GY = 405; // adult centre y
const KY = 411; // kid centre y (same floor as the adults)
const INF = 1e9;

const Gaps: React.FC<{ k: number; top: number; adultT?: number[]; slotT?: number[]; labT?: number; capT?: number[]; capText?: string[]; capRed?: boolean; labels?: boolean; grey?: number[]; children?: React.ReactNode }> = ({
  k, top, adultT = [-99, -99, -99, -99], slotT = [-99, -99, -99, -99, -99], labT = -99, capT = [INF, INF, INF, INF, INF], capText = GCAP, capRed = true, labels = false, grey = [], children,
}) => {
  const f = useCurrentFrame();
  const sz = Math.max(48, 48 / k);
  return (
    <g transform={`translate(${960 - 960 * k} ${top - 330 * k}) scale(${k})`}>
      <rect x={74} y={330} width={16} height={150} rx={6} fill="#d7dbe0" opacity={ease(f, slotT[0], 12)} />
      <rect x={1830} y={330} width={16} height={150} rx={6} fill="#d7dbe0" opacity={ease(f, slotT[0], 12)} />
      {GS.map((x, i) => {
        const o = ease(f, slotT[i], 12);
        return o <= 0 ? null : (
          <g key={i} opacity={o}>
            <rect x={x - GW[i] / 2} y={330} width={GW[i]} height={150} rx={26} fill="#eef0f5" stroke={GREY} strokeWidth={5} strokeDasharray="14 10" />
            {labels && <Lbl p={[x, 522]} text={GLAB[i]} size={48} color={C.muted} weight={800} o={ease(f, labT, 10)} />}
          </g>
        );
      })}
      {GA.map((x, i) => (
        <Person key={i} x={x} y={GY} kind="A" s={pop(f, adultT[i])} />
      ))}
      {grey.map((i) => (
        <rect key={i} x={GS[i] - GW[i] / 2} y={330} width={GW[i]} height={150} rx={26} fill="#fff" opacity={0.75} />
      ))}
      {GS.map((x, i) => {
        const p = capT[i] >= INF ? 0 : pop(f, capT[i]);
        if (p <= 0) return null;
        const end = i === 0 || i === 4;
        const col = capRed ? (end ? RED : GREEN) : VIO;
        const h = sz * 1.5;
        const cy = labels ? 606 : 490 + h / 2;
        return (
          <g key={i} transform={`translate(${x} ${cy}) scale(${p})`}>
            <rect x={-sz * 1.3} y={-h / 2} width={sz * 2.6} height={h} rx={h / 2} fill={C.card} stroke={col} strokeWidth={7} />
            <Lbl p={[0, 2]} text={capText[i]} size={sz} color={col} />
          </g>
        );
      })}
      {children}
    </g>
  );
};

/** A kid token inside the gaps diagram (diagram coordinates). */
const GKid: React.FC<{ x: number; y?: number; o?: number; ring?: boolean }> = ({ x, y = KY, o = 1, ring }) => <Person x={x} y={y} kind="K" k={0.9} o={o} ring={ring} />;
/** x of kid `idx` of `n` standing in slot j. */
const kx = (j: number, n: number, idx: number, spread = 62) => (n === 1 ? GS[j] : GS[j] + (idx === 0 ? -spread : spread));

// ---------- scenes ----------
const SY = 420;
const SPOTX = (i: number) => 351 + 174 * i;

const s1End = (s: Scene) => s.lines[1].from + s.lines[1].frames + 1;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const FIN = [0, 4, 5, 6, 1, 2, 7, 3]; // slot -> person (0-3 adults, 4-7 kids): A K K K A A K A
  const O1 = [4, 0, 5, 1, 6, 2, 7, 3];
  const O2 = [1, 2, 4, 5, 6, 7, 0, 3];
  const seq = [FIN, O1, O2, FIN];
  const hops: [number, number][] = [[16, 40], [56, 80], [98, 120]];
  const pos = (p: number): Pt => {
    let cur = seq[0].indexOf(p);
    let y = SY;
    for (let j = 0; j < 3; j++) {
      const e = ease(f, hops[j][0] + p, hops[j][1] - hops[j][0]);
      const nxt = seq[j + 1].indexOf(p);
      if (e > 0 && e < 1) y = SY - Math.sin(Math.PI * e) * (70 + 12 * p);
      cur = lerp(cur, nxt, e);
    }
    return [SPOTX(cur), y];
  };
  const card = s1End(scene); // the card and choices enter in the silent tail, so they are up by frame 240
  if (f >= card)
    return (
      <>
        <QCard y={120} start={card}>
          {PROMPT}
        </QCard>
        <ChoiceRow x={306} y={705} start={(i) => card + i} />
      </>
    );
  return (
    <>
      <Stage>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Spot key={i} x={SPOTX(i)} y={SY} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((p) => {
          const q = pos(p);
          return <Person key={p} x={q[0]} y={q[1]} kind={p < 4 ? 'A' : 'K'} ring={p === 5 && f >= at(scene, 1, 0.12)} />;
        })}
      </Stage>
      <Chip x={960} y={610} cx start={wf(scene, 0, 'more than')} color={VIO} size={60} pad={36}>
        more than 40,000 ways
      </Chip>
      <Chip x={960} y={730} cx start={at(scene, 1, 0.45)} color={RED} size={60} pad={36}>
        How many keep the rule?
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pul = [wf(scene, 3, 'two thousand'), wf(scene, 3, 'eleven thousand'), wf(scene, 3, 'fourteen thousand'), wf(scene, 3, 'seventeen thousand'), wf(scene, 3, 'twenty five thousand')];
  return (
    <>
      <QCard y={120} start={-99}>
        <Mark on={wf(scene, 1, 'four different adults')}>Four different adults</Mark> and <Mark on={wf(scene, 1, 'four different kids')}>four different kids</Mark> stand in a row. <Mark on={wf(scene, 2, 'next to at least')}>Every kid must stand next to at least one adult.</Mark>{' '}
        <Mark on={wf(scene, 2, 'how many rows')}>How many rows are possible?</Mark>
      </QCard>
      <Stage>
        <g opacity={ease(f, 4, 12)}>
          <Groups cx={960} y={500} kids={4} />
        </g>
      </Stage>
      <ChoiceRow x={306} y={705} start={() => -99} pulse={(i) => pul[i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const k = 0.7;
  const P = 122;
  const rows: { cx: number; pat: string; label: string; t: number; link: [number, number][] }[] = [
    { cx: 380, pat: 'AK', label: 'adult on the left', t: wf(scene, 0, 'on the left'), link: [[0, 1]] },
    { cx: 960, pat: 'KA', label: 'adult on the right', t: wf(scene, 0, 'the right'), link: [[0, 1]] },
    { cx: 1540, pat: 'AKA', label: 'adults on both sides', t: wf(scene, 0, 'or both'), link: [[0, 1], [1, 2]] },
  ];
  const fadeL1 = fadeTo(f, s(2, 0), 0, 10);
  const EY = 628;
  const SY2 = 560;
  const ex = (i: number) => 700 + i * 150;
  const SWX = (i: number) => 960 + (i - 1.5) * 174;
  const sw = ease(f, wf(scene, 2, 'swapping two kids'), 26);
  const kA: Pt = hop([SWX(0), SY2], [SWX(2), SY2], sw, 175);
  const kB: Pt = hop([SWX(2), SY2], [SWX(0), SY2], sw, 130);
  return (
    <>
      <QCard y={122} start={-99} size={48} x={80} w={1760}>
        {PROMPT}
      </QCard>
      <Stage>
        {rows.map((r, ri) => {
          const o = ease(f, r.t, 12) * fadeL1;
          const n = r.pat.length;
          const x0 = r.cx - ((n - 1) * P) / 2;
          return (
            <g key={ri} opacity={o}>
              {r.pat.split('').map((c, i) => (
                <g key={i}>
                  <Spot x={x0 + i * P} y={400} k={k} />
                  <Person x={x0 + i * P} y={400} kind={c as 'A' | 'K'} k={k} />
                </g>
              ))}
              {r.link.map(([a, b], li) => (
                <Link key={li} a={[x0 + a * P + 34, 380]} b={[x0 + b * P - 34, 380]} p={ease(f, r.t + 8 + li * 4, 10)} w={9} bend={-24} />
              ))}
              <Lbl p={[r.cx, 492]} text={r.label} size={48} color={GREEN} />
            </g>
          );
        })}
        {/* L1: a kid at the end of the row */}
        <g opacity={fadeL1 * ease(f, s(1, 0.04), 10)}>
          <line x1={ex(0) - 100} y1={EY - 70} x2={ex(0) - 100} y2={EY + 76} stroke="#9aa1ab" strokeWidth={6} strokeDasharray="12 10" />
          {[0, 1].map((i) => (
            <Spot key={i} x={ex(i)} y={EY} k={0.9} />
          ))}
          <Person x={ex(0)} y={EY} kind="K" k={0.9} s={pop(f, wf(scene, 1, 'a kid at the end'))} />
          <Person x={ex(1)} y={EY} kind="A" k={0.9} s={pop(f, wf(scene, 1, 'so that neighbor'))} />
          <Link a={[ex(0) + 46, EY - 24]} b={[ex(1) - 46, EY - 24]} p={ease(f, wf(scene, 1, 'so that neighbor', 1), 10)} w={11} bend={-28} />
        </g>
        {/* L2: swapping two kids */}
        <g opacity={ease(f, s(2, 0), 10)}>
          {[0, 1, 2, 3].map((i) => (
            <Spot key={i} x={SWX(i)} y={SY2} />
          ))}
          <Person x={SWX(1)} y={SY2} kind="A" />
          <Person x={SWX(3)} y={SY2} kind="A" />
          <Person x={kA[0]} y={kA[1]} kind="K" hair="#3a2410" />
          <Person x={kB[0]} y={kB[1]} kind="K" hair="#f4c542" />
        </g>
      </Stage>
      <TextRow x={1000} y={592} start={wf(scene, 1, 'one neighbor')} size={52} end={s(2, 0)} color={VIO}>
        end of the row: 1 neighbor
      </TextRow>
      <TextRow x={1360} y={535} start={wf(scene, 2, 'a new row', 1)} size={56} color={OK}>
        new row!
      </TextRow>
      <ChoiceRow x={325} y={742} start={() => -99} size={48} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; head: string; text: string; kids: number }> = ({ scene, head, text, kids }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 122, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: VIO, marginBottom: 6 }}>{head}</div>
        <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.35 }}>{text}</div>
      </div>
      <Stage>
        <Groups cx={650} y={550} kids={kids} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Pause scene={scene} head="Try it" text={PROMPT} kids={4} />
    <ChoiceRow x={100} y={752} start={() => -99} size={48} />
  </>
);

const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const E = s(2, 0);
  const gone = fadeTo(f, E, 0, 12);
  const arrive = (t0: number, dur = 16) => ease(f, t0, dur);
  const adults = [0, 1, 2, 3].map((i) => wf(scene, 2, 'four adults', 1) + i * 6);
  const endsT = wf(scene, 2, 'two at the ends', 3);
  const midT = wf(scene, 2, 'in the middle', 2);
  // L3: two kids in the left end slot
  const t3 = wf(scene, 3, 'two kids');
  const a3 = arrive(t3);
  const leave3 = ease(f, wf(scene, 3, 'so an end', 0), 14);
  const o3 = a3 * (1 - leave3);
  const y3 = lerp(150, KY, a3) - leave3 * 120;
  // L4: two kids in middle 1
  const a4 = arrive(wf(scene, 4, 'two kids'));
  // L5: a third kid joins
  const a5 = arrive(wf(scene, 5, 'three kids'));
  const leave5 = ease(f, wf(scene, 5, 'so a middle'), 12);
  const spread = a5 * (1 - leave5);
  const mid = (j: number): number => GS[1] + (j === 0 ? -1 : 1) * lerp(62, 88, spread);
  const hot5 = f >= wf(scene, 5, 'center kid') && leave5 === 0;
  const link4 = ease(f, wf(scene, 4, 'each touches'), 10) * (1 - a5 * (1 - leave5));
  const patT = Array.from({ length: 8 }, (_, i) => wf(scene, 0, 'adult spots') + i * 6);
  return (
    <>
      <Chip x={960} y={130} cx start={s(0, 0.05)} color={VIO} size={52} end={E}>
        Step 1: the pattern
      </Chip>
      <Stage>
        <g opacity={gone}>
          <PatChip pat="KAKAKAKA" x={960 - 4 * 100 + 2} y={250} sq={94} t={patT} fs={72} o={ease(f, s(0, 0.05), 8)} />
          <Lbl p={[960, 410]} text="pattern = which spots are A and which are K" size={48} o={ease(f, s(0, 0.8), 12)} />
          <g opacity={ease(f, wf(scene, 1, 'real people'), 12)}>
            <rect x={620} y={470} width={680} height={90} rx={45} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="14 10" />
            <Lbl p={[960, 516]} text="Step 2: the real people" size={50} color={C.muted} weight={800} />
          </g>
        </g>
        <Gaps k={1} top={330} adultT={adults} slotT={[endsT, midT, midT + 6, midT + 12, endsT + 6]} labT={midT + 12} labels capT={[wf(scene, 3, 'at most one', 2), wf(scene, 5, 'at most two', 2), wf(scene, 5, 'at most two', 2), wf(scene, 5, 'at most two', 2), wf(scene, 3, 'at most one', 2)]}>
          {o3 > 0 && (
            <>
              <GKid x={141} y={y3} o={o3} ring={f >= wf(scene, 3, 'outer kid') && leave3 === 0} />
              <GKid x={217} y={y3} o={o3} />
            </>
          )}
          {a4 > 0 && (
            <>
              <GKid x={mid(0)} y={lerp(150, KY, a4)} o={a4} />
              <GKid x={mid(1)} y={lerp(150, KY, a4)} o={a4} />
              {a5 > 0 && leave5 < 1 && <GKid x={GS[1]} y={lerp(150, KY, a5)} o={a5 * (1 - leave5)} ring={hot5} />}
              <Link a={[mid(0) - 20, 395]} b={[GA[0] + 44, 395]} p={ease(f, wf(scene, 4, 'each touches'), 10) * (1 - a5 * (1 - leave5))} w={11} bend={-14} />
              <Link a={[mid(1) + 20, 395]} b={[GA[1] - 44, 395]} p={link4} w={11} bend={-14} />
              <CK x={GS[1]} y={290} o={ease(f, wf(scene, 4, 'touches an adult', 2), 8) * (1 - a5 * (1 - leave5))} />
            </>
          )}
        </Gaps>
      </Stage>
    </>
  );
};

// ---------- case lists (sol1-count) ----------
const NO = ['AKKAKKAA', 'AKKAAKKA', 'AAKKAKKA', 'AKKAKAKA', 'AKAKKAKA', 'AKAKAKKA'];
const LEFT = ['KAKAKAKA', 'KAKKAKAA', 'KAKKAAKA', 'KAKAKKAA', 'KAAKKAKA', 'KAKAAKKA', 'KAAKAKKA'];
const RIGHT = LEFT.map((p) => p.split('').reverse().join(''));
const BOTH = ['KAKKAAAK', 'KAAKKAAK', 'KAAAKKAK', 'KAKAKAAK', 'KAKAAKAK', 'KAAKAKAK'];
const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => Math.round(a + ((b - a) * i) / Math.max(1, n)));

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const hT = wf(scene, 0, 'sorted');
  const t1 = wf(scene, 1, 'three ways');
  const t2 = wf(scene, 2, 'three more');
  const t3 = wf(scene, 3, 'is one pattern');
  const t4 = wf(scene, 4, 'three gaps');
  const t4e = wf(scene, 4, 'six more');
  const t5 = wf(scene, 5, 'works');
  const t5e = wf(scene, 5, 'seven more');
  const t6 = wf(scene, 6, 'together');
  const t7 = wf(scene, 7, 'three more');
  const cols: { h: string; x: number; pats: string[]; t: number[]; badge: string; tb: number }[] = [
    {
      h: 'no ends', x: 82, pats: NO,
      t: [...spread(wf(scene, 1, 'fill two'), t1 + 24, 3), ...spread(wf(scene, 2, 'a pair'), t2 + 24, 3)],
      badge: '', tb: 0,
    },
    { h: 'left end', x: 536, pats: LEFT, t: [t3, ...spread(t4, t4e, 6)], badge: '7', tb: wf(scene, 4, 'so seven', 1) },
    { h: 'right end', x: 990, pats: RIGHT, t: spread(t5, t5e, 7), badge: '7', tb: wf(scene, 5, 'seven more', 2) },
    { h: 'both ends', x: 1444, pats: BOTH, t: [...spread(t6 + 12, wf(scene, 6, 'pick from'), 3), ...spread(wf(scene, 7, 'they leave'), t7, 3)], badge: '', tb: 0 },
  ];
  // badges that count a part of the list (3 + 3, 3 + 3) show when their half is spoken
  const half: { x: number; y: number; text: string; t: number }[] = [
    { x: 82 + 200, y: 0, text: '3', t: wf(scene, 1, 'do that', 1, 4) },
    { x: 82 + 200, y: 0, text: '6', t: wf(scene, 2, 'six patterns') },
    { x: 1444 + 200, y: 0, text: '3', t: wf(scene, 6, 'pick from', 1, 4) },
    { x: 1444 + 200, y: 0, text: '6', t: wf(scene, 7, 'six') },
  ];
  const BY = 736;
  const total = sq(scene, 8, 'six seven seven six');
  const t26 = wf(scene, 8, 'twenty six');
  const kidT = sq(scene, 0, 'kids');
  // the newest pattern on the list, shown in the diagram: kids in each of the five gaps
  const last = cols.flatMap((c) => c.pats.map((p, i) => ({ p, t: c.t[i] }))).filter((c) => f >= c.t).pop();
  const inGap = last && f < s(8, 0) ? last.p.split('A').map((g) => g.length) : [];
  return (
    <>
      <Stage>
        <Gaps k={0.6} top={124} capT={[-99, -99, -99, -99, -99]}>
          {inGap.flatMap((n, j) => Array.from({ length: n }, (_, q) => <GKid key={`${j}-${q}`} x={kx(j, n, q)} />))}
        </Gaps>
        {!last &&
          [0, 1, 2, 3].map((i) => <Person key={i} x={1560 + i * 80} y={190} kind="K" k={0.8} s={pop(f, kidT[0] + i * 6)} />)}
        {cols.map((c, ci) => (
          <g key={ci}>
            <Lbl p={[c.x + 200, 326]} text={c.h} size={52} color={C.muted} weight={900} o={ease(f, hT + ci * 8, 10)} />
            {c.pats.map((p, i) => {
              const o = ease(f, c.t[i], 10);
              return <PatChip key={i} pat={p} x={c.x + 6} y={356 + i * 49} sq={42} o={o} />;
            })}
            {c.badge && <Badge x={c.x + 200} y={BY} start={c.tb} text={c.badge} r={32} />}
          </g>
        ))}
        {half.map((h, i) => (
          <Badge key={i} x={h.x} y={BY} start={h.t} text={h.text} r={32} end={i % 2 === 0 ? half[i + 1].t : INF} />
        ))}
      </Stage>
      <TexRow x={560} y={770} tex={'3 \\times 2 = 6'} start={wf(scene, 4, 'two for the single')} size={60} end={s(5, 0)} />
      <Eq x={640} y={775} size={62} parts={[{ tex: '6', start: total[0] }, { tex: '{}+ 7', start: total[1] }, { tex: '{}+ 7', start: total[2] }, { tex: '{}+ 6', start: total[3] }, { tex: '= 26', start: t26, color: GREEN }]} />
    </>
  );
};

const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const PAT = 'KAKAKAKA';
  const hA = ['#7a4b1e', '#e8b53a', '#2d2d2d', '#b5651d'];
  const aT = sq(scene, 1, 'four three two one twenty', 'adult spots');
  const kF = sq(scene, 2, 'twenty four');
  const sy = 330;
  const eqLine = (tt: number[]) => [
    { tex: '4', start: tt[0] },
    { tex: '{}\\times 3', start: tt[1] },
    { tex: '{}\\times 2', start: tt[2] },
    { tex: '{}\\times 1', start: tt[3] },
    { tex: '= 24', start: tt[4] },
  ];
  const kTimes = [wf(scene, 2, 'kids'), wf(scene, 2, 'their spots'), wf(scene, 2, 'same way'), wf(scene, 2, 'so')];
  const t576 = wf(scene, 3, 'seventy six', 1);
  const t26 = wf(scene, 4, 'twenty six');
  const tAns = wf(scene, 4, 'seventy six', 1, 0, 1);
  const aSpots = [1, 3, 5, 7];
  const kSpots = [0, 2, 4, 6];
  return (
    <>
      <Stage>
        <PatChip pat={PAT} x={960 - 200} y={170} sq={44} o={ease(f, 6, 12) * fadeTo(f, s(0, 0.55), 0.35, 12)} />
        {PAT.split('').map((c, i) => (
          <g key={i}>
            <Spot x={SPOTX(i)} y={sy} o={ease(f, s(0, 0.4), 14)} />
            <g opacity={0.28 * ease(f, s(0, 0.45), 14)}>
              <Person x={SPOTX(i)} y={sy} kind={c as 'A' | 'K'} />
            </g>
          </g>
        ))}
        {aSpots.map((si, j) => (
          <Person key={`a${j}`} x={SPOTX(si)} y={sy} kind="A" s={pop(f, aT[Math.min(j, 3)])} hair={hA[j]} />
        ))}
        {kSpots.map((si, j) => (
          <Person key={`k${j}`} x={SPOTX(si)} y={sy} kind="K" s={pop(f, kTimes[Math.min(j, 3)])} hair={hA[(j + 2) % 4]} />
        ))}
      </Stage>
      <TextRow x={100} y={470} start={s(1, 0.1)} size={52} color={GREEN}>
        adults
      </TextRow>
      <Eq x={310} y={462} parts={eqLine(aT)} size={60} />
      <TextRow x={1000} y={470} start={s(2, 0.1)} size={52} color={VIO}>
        kids
      </TextRow>
      <Eq x={1160} y={462} parts={eqLine([kTimes[0] + 4, kTimes[1], kTimes[2], kTimes[3], kF[0]])} size={60} />
      <TextRow x={310} y={560} start={aT[0] + 10} size={48} color={C.muted} end={s(2, 0)}>
        4 choices for the first spot, then 3, then 2, then 1
      </TextRow>
      <Eq x={500} y={570} size={64} parts={[{ tex: '24 \\times 24 =', start: wf(scene, 3, 'twenty four') }, { tex: '576', start: t576, color: C.ink }]} />
      <TextRow x={1180} y={575} start={t576 + 8} size={52} color={C.muted}>
        for each pattern
      </TextRow>
      <Eq x={440} y={680} size={68} parts={[{ tex: '26 \\times 576 =', start: t26 }, { tex: '?', start: t26 + 14 }]} end={tAns} />
      <Eq x={440} y={680} size={68} parts={[{ tex: '26 \\times 576 =', start: tAns }, { tex: '14{,}976', start: tAns, color: OK }]} />
      <Chip x={1280} y={676} start={tAns + 4} color={OK} bg={OK} size={52}>
        <span style={{ color: '#fff' }}>Choice C</span>
      </Chip>
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const stepIdx = (a: number, b: number, n: number) => clampI(((f - a) / Math.max(1, b - a)) * n, n);
  const inL = (i: number) => f >= s(i, 0) && f < s(i + 1, 0);
  const pairAt = (j: number, o = 1) => (
    <>
      <GKid x={kx(j, 2, 0)} o={o} />
      <GKid x={kx(j, 2, 1)} o={o} />
    </>
  );
  // L1: the empty slot slides through the five places
  const e1 = stepIdx(wf(scene, 1, 'one of the five'), wf(scene, 1, 'five patterns'), 5);
  // L2: the pair steps through middle 1, 2, 3
  const p2 = 1 + stepIdx(wf(scene, 2, 'three choices', 0, -50), wf(scene, 2, 'three choices'), 3);
  // L3: two singles pick two of the other four slots
  const combos: [number, number][] = [[0, 2], [0, 3], [0, 4], [2, 3], [2, 4], [3, 4]];
  const c3 = stepIdx(wf(scene, 3, 'four times three'), wf(scene, 3, 'six ways'), 6);
  // L5: two pairs
  const pp: [number, number][] = [[1, 2], [1, 3], [2, 3]];
  const c5 = stepIdx(wf(scene, 5, 'fill two'), wf(scene, 5, 'three patterns'), 3);
  const t26 = wf(scene, 6, 'twenty six');
  return (
    <>
      <Stage>
        <Gaps k={0.6} top={124} capT={[-99, -99, -99, -99, -99]} grey={inL(2) ? [0, 4] : []}>
          {f >= s(0, 0) && f < s(1, 0) && pairAt(1, ease(f, s(0, 0.05), 10))}
          {inL(1) &&
            [0, 1, 2, 3, 4].map((j) => <GKid key={j} x={GS[j]} o={j === e1 ? 0 : 1} />)}
          {inL(1) && <rect x={GS[e1] - GW[e1] / 2} y={330} width={GW[e1]} height={150} rx={26} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="14 10" />}
          {inL(2) && pairAt(p2)}
          {(f >= s(3, 0) && f < s(5, 0)) && (
            <>
              {pairAt(1)}
              {f < s(4, 0) && <GKid x={GS[combos[c3][0]]} />}
              {f < s(4, 0) && <GKid x={GS[combos[c3][1]]} />}
            </>
          )}
          {inL(5) && (
            <>
              {pairAt(pp[c5][0])}
              {pairAt(pp[c5][1])}
            </>
          )}
        </Gaps>
      </Stage>
      <TextRow x={100} y={330} start={s(0, 0.1)} size={52} color={VIO} end={s(1, 0)}>
        pair = two kids in one gap
      </TextRow>
      <TextRow x={100} y={330} start={wf(scene, 1, 'no pairs')} size={52} color={VIO}>
        no pairs
      </TextRow>
      <TexRow x={500} y={322} tex={'5'} start={wf(scene, 1, 'five patterns') + 6} size={64} color={GREEN} />
      <TextRow x={100} y={420} start={wf(scene, 2, 'one pair')} size={52} color={VIO}>
        one pair
      </TextRow>
      <TextRow x={500} y={420} start={wf(scene, 2, 'three choices')} size={52} color={GREEN}>
        3 choices
      </TextRow>
      <TexRow x={500} y={500} tex={'(4 \\times 3) \\div 2 = 6'} start={wf(scene, 3, 'six ways') - 20} size={60} color={GREEN} />
      <TextRow x={100} y={590} start={wf(scene, 3, 'six ways') + 10} size={48} color={C.muted}>
        same 2 gaps in either order = 1 choice, so divide by 2
      </TextRow>
      <TexRow x={1000} y={412} tex={'3 \\times 6 = 18'} start={wf(scene, 4, 'eighteen')} size={60} color={GREEN} />
      <TextRow x={100} y={660} start={wf(scene, 5, 'two pairs')} size={52} color={VIO}>
        two pairs
      </TextRow>
      <TexRow x={500} y={652} tex={'3'} start={wf(scene, 5, 'three patterns')} size={64} color={GREEN} />
      <Eq x={100} y={740} size={62} parts={[{ tex: '5 + 18 + 3 =', start: wf(scene, 6, 'five plus') }, { tex: '26', start: t26, color: GREEN }]} />
      <TexRow x={820} y={740} tex={'26 \\times 576 = 14{,}976'} start={t26 + 20} size={60} color={OK} />
      <Chip x={1480} y={496} cx start={s(7, 0.45)} color={VIO} size={52} end={INF}>
        many gaps → sort by pairs
      </Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const E2 = s(2, 0);
  const E4 = s(4, 0);
  const E6 = s(6, 0);
  const E8 = s(8, 0);
  const win = (a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10);
  const A = wf(scene, 0, 'choice a');
  const B = wf(scene, 2, 'choice b');
  const D = wf(scene, 4, 'choice d');
  const Ee = wf(scene, 6, 'choice e');
  const lit = [A, B, -999, D, Ee];
  const redWin: ((i: number) => [number, number] | null) = (i) => (i === 0 ? [A, E2] : i === 1 ? [B, E4] : i === 3 ? [D, E6] : i === 4 ? [Ee, E8] : null);
  const noPair = ['AKAKAKAK', 'KAAKAKAK', 'KAKAAKAK', 'KAKAKAAK', 'KAKAKAKA'];
  const nt = spread(wf(scene, 0, 'never let'), wf(scene, 1, 'five patterns'), 5);
  const heads = ['no ends', 'left end', 'right end', 'both ends'];
  const nums = ['6', '7', '7', '6'];
  // D: the pair steps through the three middle gaps, then (wrongly) the two ends
  const pairT = wf(scene, 4, 'one pair');
  const anyT = wf(scene, 4, 'any gap');
  const dEnd = f >= anyT + 45 ? 4 : f >= anyT ? 0 : 1 + clampI(((f - pairT) / (anyT - pairT)) * 3, 3);
  return (
    <>
      <ChoiceRow x={325} y={122} start={() => 0} size={48} pulse={(i) => lit[i]} red={redWin} />
      <Stage>
        {/* A: no pair at all */}
        <g opacity={win(A, E2)}>
          {noPair.map((p, i) => (
            <PatChip key={p} pat={p} x={160} y={250 + i * 62} o={ease(f, nt[i], 10)} />
          ))}
          <g opacity={ease(f, wf(scene, 1, 'a pair'), 10)}>
            <PatChip pat="AKKA" x={960} y={560} sq={60} />
            <Link a={[990, 548]} b={[1056, 548]} p={ease(f, wf(scene, 1, 'is fine'), 10)} w={9} bend={-36} />
            <Link a={[1122, 548]} b={[1188, 548]} p={ease(f, wf(scene, 1, 'is fine'), 10)} w={9} bend={-36} />
            <CK x={1280} y={590} o={ease(f, wf(scene, 1, 'is fine'), 8)} s={32} />
          </g>
        </g>
        {/* B: forgot both ends */}
        <g opacity={win(B, E4)}>
          {heads.map((h, i) => (
            <g key={h}>
              <rect x={100 + i * 440} y={240} width={400} height={170} rx={28} fill={C.card} stroke={i === 3 ? RED : GREY} strokeWidth={6} opacity={ease(f, B + 10 + i * 4, 10)} />
              <Lbl p={[300 + i * 440, 285]} text={h} size={52} color={C.muted} o={ease(f, B + 10 + i * 4, 10)} />
              <Lbl p={[300 + i * 440, 362]} text={nums[i]} size={70} color={i === 3 ? RED : OK} o={ease(f, B + 14 + i * 4, 10)} />
              {i === 3 && <XS x={300 + i * 440} y={362} o={ease(f, B + 30, 8)} s={34} />}
            </g>
          ))}
        </g>
        {/* D: one pair, any gap */}
        <g opacity={win(D, E6)}>
          <Gaps k={0.6} top={250} capT={[-99, -99, -99, -99, -99]}>
            {f >= pairT && (
              <>
                <GKid x={kx(dEnd, 2, 0, dEnd === 0 || dEnd === 4 ? 38 : 62)} ring={dEnd === 0} />
                <GKid x={kx(dEnd, 2, 1, dEnd === 0 || dEnd === 4 ? 38 : 62)} ring={dEnd === 4} />
              </>
            )}
          </Gaps>
        </g>
        {/* E: every gap up to two */}
        <g opacity={win(Ee, E8)}>
          <Gaps k={0.6} top={250} capT={[Ee + 6, Ee + 10, Ee + 14, Ee + 18, Ee + 22]} capText={['≤ 2', '≤ 2', '≤ 2', '≤ 2', '≤ 2']} capRed={false}>
            {f >= wf(scene, 7, 'outer kid') && (
              <>
                <GKid x={kx(0, 2, 0, 38)} ring />
                <GKid x={kx(0, 2, 1, 38)} />
              </>
            )}
          </Gaps>
        </g>
        {/* the habit */}
        <g opacity={ease(f, E8, 12)}>
          {['1  pattern', '2  check the rule', '3  the people'].map((t, i) => (
            <g key={t}>
              <rect x={200 + i * 520} y={300} width={480} height={170} rx={30} fill={C.card} stroke={[GREEN, VIO, OK][i]} strokeWidth={7} opacity={ease(f, wf(scene, 8, ['plan', 'check', 'fill'][i]), 10)} />
              <Lbl p={[440 + i * 520, 385]} text={t} size={52} color={[GREEN, VIO, OK][i]} o={ease(f, wf(scene, 8, ['plan', 'check', 'fill'][i]), 10)} />
            </g>
          ))}
        </g>
      </Stage>
      {/* A text */}
      <Eq x={760} y={300} size={62} parts={[{ tex: '5 \\times 576 =', start: wf(scene, 1, 'five patterns') }, { tex: '2{,}880', start: wf(scene, 1, 'five patterns') + 12, color: RED }]} end={E2} />
      <TextRow x={1340} y={558} start={wf(scene, 1, 'but a pair')} size={52} color={OK} end={E2}>
        fine
      </TextRow>
      {/* B text */}
      <TexRow x={640} y={460} tex={'6 + 7 + 7 = 20'} start={wf(scene, 3, 'twenty patterns')} size={64} end={E4} />
      <Eq x={640} y={560} size={64} parts={[{ tex: '20 \\times 576 =', start: wf(scene, 3, 'twenty patterns') + 20 }, { tex: '11{,}520', start: wf(scene, 3, 'hundred twenty', 1), color: RED }]} end={E4} />
      {/* D text */}
      <TexRow x={640} y={450} tex={'5 \\times 6 = 30'} start={wf(scene, 5, 'thirty')} size={64} end={E6} />
      <Eq x={640} y={550} size={64} parts={[{ tex: '30 \\times 576 =', start: wf(scene, 5, 'thirty') + 20 }, { tex: '17{,}280', start: wf(scene, 5, 'hundred eighty', 1), color: RED }]} end={E6} />
      <TextRow x={960} w={1500} center y={680} start={wf(scene, 5, 'that gives', 1, 40)} size={50} color={C.muted} end={E6}>
        rows with no pair or two pairs are missing too
      </TextRow>
      {/* E text */}
      <Eq x={160} y={460} size={62} parts={[{ tex: '5 + 30 + 10 = 45', start: wf(scene, 7, 'forty five') }]} end={E8} />
      <Eq x={160} y={560} size={62} parts={[{ tex: '45 \\times 576 =', start: wf(scene, 7, 'forty five', 1, 20) }, { tex: '25{,}920', start: wf(scene, 7, 'hundred twenty', 1), color: RED }]} end={E8} />
      <TextRow x={760} y={464} start={wf(scene, 7, 'forty five', 1, 6)} size={48} color={C.muted} end={E8}>
        no pair + one pair + two pairs
      </TextRow>
      <TextRow x={225} y={262} start={wf(scene, 7, 'outer kid')} size={56} color={RED} end={E8}>
        stuck!
      </TextRow>
    </>
  );
};

const VPROMPT = 'Four different adults and three different kids stand in a row. Every kid must stand next to at least one adult. How many rows are possible?';

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard y={120} start={0}>
        Four different adults and <Mark on={wf(scene, 0, 'three different')}>three different kids</Mark> stand in a row. Every kid must stand next to at least one adult. How many rows are possible?
      </QCard>
      <Stage>
        <g opacity={ease(f, 10, 12)}>
          <Groups cx={960} y={560} kids={3} />
        </g>
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} head="Your turn" text={VPROMPT} kids={3} />;

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const stepIdx = (a: number, b: number, n: number) => clampI(((f - a) / Math.max(1, b - a)) * n, n);
  const combos: number[][] = [];
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) combos.push([a, b, c]);
  const c0 = stepIdx(wf(scene, 0, 'no pairs') + 20, wf(scene, 0, 'five times four'), 10);
  // L1: the pair in a middle gap, then the last kid in one of the other four
  const m1 = stepIdx(wf(scene, 1, 'three middle gaps'), wf(scene, 1, 'then four'), 3);
  const lastOpts = [0, 1, 2, 4]; // the pair has stopped in the third middle gap
  const o1 = stepIdx(wf(scene, 1, 'then four'), s(2, 0), 4);
  const tAns = wf(scene, 4, 'sixty eight', 1);
  const t22 = wf(scene, 2, 'twenty two');
  return (
    <>
      <Stage>
        <Gaps k={0.6} top={124}>
          {f >= s(0, 0) && f < s(1, 0) && combos[c0].map((j) => <GKid key={j} x={GS[j]} />)}
          {f >= s(1, 0) && f < s(2, 0) && (
            <>
              <GKid x={kx(1 + m1, 2, 0)} />
              <GKid x={kx(1 + m1, 2, 1)} />
              {f >= wf(scene, 1, 'then four') && <GKid x={GS[lastOpts[o1]]} />}
            </>
          )}
        </Gaps>
      </Stage>
      <TextRow x={100} y={335} start={wf(scene, 0, 'no pairs')} size={52} color={VIO}>
        no pairs
      </TextRow>
      <Eq x={400} y={290} size={62} parts={[{ tex: '\\dfrac{5 \\times 4 \\times 3}{3 \\times 2 \\times 1}', start: wf(scene, 0, 'five times four') }, { tex: '= \\dfrac{60}{6} = 10', start: wf(scene, 0, 'is ten') }]} />
      <TextRow x={1140} y={305} start={wf(scene, 0, 'over three')} size={48} color={C.muted} w={720}>
        same 3 gaps in any of 6 orders = 1 choice, so divide by 6
      </TextRow>
      <TextRow x={100} y={497} start={wf(scene, 1, 'one pair')} size={52} color={VIO}>
        one pair
      </TextRow>
      <TextRow x={100} y={582} start={wf(scene, 2, 'ten plus')} size={52} color={VIO}>
        patterns
      </TextRow>
      <Eq x={400} y={490} size={62} parts={[{ tex: '3 \\times 4 = 12', start: wf(scene, 1, 'twelve') }]} />
      <Eq x={400} y={575} size={62} parts={[{ tex: '10 + 12 =', start: wf(scene, 2, 'ten plus') }, { tex: '22', start: t22 + 10, color: GREEN }]} />
      <TextRow x={100} y={660} start={wf(scene, 3, 'adults')} size={52} color={GREEN}>
        adults
      </TextRow>
      <TexRow x={400} y={652} tex={'4 \\times 3 \\times 2 \\times 1 = 24'} start={wf(scene, 3, 'twenty four')} size={58} />
      <TextRow x={1060} y={660} start={wf(scene, 3, 'kids')} size={52} color={VIO}>
        kids
      </TextRow>
      <TexRow x={1240} y={652} tex={'3 \\times 2 \\times 1 = 6'} start={wf(scene, 3, 'is six')} size={58} />
      <Eq x={400} y={745} size={64} parts={[{ tex: '22 \\times 24 \\times 6 = 22 \\times 144 =', start: wf(scene, 4, 'twenty two') }, { tex: '?', start: wf(scene, 4, 'twenty two') + 20 }]} end={tAns} />
      <Eq x={400} y={745} size={64} parts={[{ tex: '22 \\times 24 \\times 6 = 22 \\times 144 =', start: tAns }, { tex: '3{,}168', start: tAns, color: OK }]} />
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Gaps k={1} top={240} adultT={[s(0, 0.05), s(0, 0.1), s(0, 0.15), s(0, 0.2)]} slotT={[-99, -99, -99, -99, -99]} capT={[s(0, 0.55), s(0, 0.6), s(0, 0.65), s(0, 0.7), s(0, 0.75)]} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 520, display: 'flex', justifyContent: 'center', opacity: ease(f, s(1, 0.1), 12) }}>
        <Tex tex={T`\text{patterns} \times \text{adult orders} \times \text{kid orders}`} size={72} color={C.ink} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-gaps': SolGaps,
  'sol1-count': SolCount,
  'sol1-fill': SolFill,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the row of eight, no ring, no links, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Gets', <span key="a" style={{ color: RED }}>Stuck?</span>]}>
    <svg viewBox="0 0 700 260" style={{ width: '100%', height: '100%' }}>
      <Row8 x0={48} y={120} k={0.5} pat="AKKKAAKA" />
    </svg>
  </ThumbFrame>
);

export type { Scene };
