import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-to-five-no-neighbors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const GREEN = C.primary;
const GOLD = C.amber;
const DC: Record<string, string> = { '1': '#0cc281', '2': '#7b61ff', '3': '#f59e0b', '4': '#0ea5e9', '5': '#ec4899', '7': '#64748b' };

// ---------- numbers (same as verify.py) ----------
const okNum = (s: string) => s.split('').every((c, i) => i === 0 || Math.abs(+c - +s[i - 1]) !== 1);
const ALL = (digits: string): string[] => {
  const out: string[] = [];
  const go = (cur: string, rest: string) => {
    if (!rest) return void (okNum(cur) && out.push(cur));
    for (let i = 0; i < rest.length; i++) go(cur + rest[i], rest.slice(0, i) + rest.slice(i + 1));
  };
  go('', digits);
  return out;
};
if (ALL('12345').length !== 14 || ALL('13457').length !== 36) throw new Error('row counts changed');

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of word `skip` of a spoken phrase in line i (words.json); throws if the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  for (let k = 0; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1];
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return s.lines[i].from + ws[ws.length - 1][1] + 14;
};

// ---------- helpers ----------
const mix = (a: Pt, b: Pt, e: number): Pt => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
const pent = (cx: number, cy: number, R: number, k: number): Pt => {
  const a = ((-90 + 72 * k) * Math.PI) / 180;
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};
const REV = (s: string) => s.split('').reverse().join('');
const bump = (f: number, start: number, dur = 26) => Math.sin(Math.PI * interpolate(f, [start, start + dur], [0, 1], clamp));
/** Colored digits as text, for the small rows on the trap cards. */
const DigitText: React.FC<{ s: string; x: number; y: number }> = ({ s, x, y }) => (
  <>
    {s.split('').map((c, i) => (
      <Lbl key={i} p={[x + i * 62, y]} text={c} size={60} color={DC[c]} />
    ))}
  </>
);

const Tile: React.FC<{ x: number; y: number; d: string | number; size?: number; o?: number; s?: number; glow?: number; ring?: string; ghost?: boolean; sx?: number }> = ({ x, y, d, size = 110, o = 1, s = 1, glow = 0, ring, ghost, sx = 1 }) => {
  if (o <= 0 || s <= 0) return null;
  const col = DC[String(d)];
  const h = size / 2;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s * sx} ${s})`}>
      {glow > 0 && <rect x={-h - 14} y={-h - 14} width={size + 28} height={size + 28} rx={size * 0.28} fill={col} opacity={0.3 * glow} />}
      {ghost ? (
        <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill="#fff" stroke={col} strokeWidth={5} strokeDasharray="10 8" />
      ) : (
        <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill={col} />
      )}
      {ring && <rect x={-h - 6} y={-h - 6} width={size + 12} height={size + 12} rx={size * 0.24} fill="none" stroke={ring} strokeWidth={6} />}
      <text y={size * 0.03} fill={ghost ? col : '#fff'} fontFamily={NUNITO} fontWeight={900} fontSize={size * 0.64} textAnchor="middle" dominantBaseline="central">
        {d}
      </text>
    </g>
  );
};

/** A number as a row of tiles; tile i at x + i*gap. `starts[i]` = pop frame. */
const NRow: React.FC<{ s: string; x: number; y: number; size?: number; gap?: number; starts?: number[]; o?: number; start?: number; ring?: (i: number) => string | undefined; glow?: number }> = ({ s, x, y, size = 84, gap, starts, o = 1, start, ring, glow }) => {
  const f = useCurrentFrame();
  const g = gap ?? size * 1.18;
  return (
    <>
      {s.split('').map((c, i) => (
        <Tile key={i} d={c} x={x + i * g} y={y} size={size} o={o} s={starts ? pop(f, starts[i]) : start !== undefined ? pop(f, start + i * 3) : 1} ring={ring?.(i)} glow={glow} />
      ))}
    </>
  );
};

const Slot: React.FC<{ x: number; y: number; size?: number; o?: number }> = ({ x, y, size = 110, o = 1 }) => (
  <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={size * 0.2} fill="#eef0f5" stroke="#c9cfdb" strokeWidth={5} strokeDasharray="12 9" opacity={o} />
);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; dash?: string; o?: number; p?: number }> = ({ a, b, color, w = 7, dash, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 24 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 22 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={C.green} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** One equation in parts, each part shown at its own frame (a total appears only when it is spoken). */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 64, color, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map(([tex, start], i) => (
        <span key={i} style={{ opacity: ease(f, start, 8) }}>
          <Tex tex={`{}${tex}`} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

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

// ---------- question text ----------
const CHOICES = ['10', '12', '14', '16', '20'];
const CARD: React.CSSProperties = { position: 'absolute', background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; hi?: number; hiAt?: number }> = ({ x, y, start, pulse, size = 56, hi, hiAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const win = hi === i ? ease(f, hiAt, 10) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: win > 0 ? C.green : C.card, color: win > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on + 0.1 * win})` }}>
            <span style={{ color: win > 0 ? '#fff' : C.muted, fontSize: 48, fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

/** The question, word for word. */
const Prompt: React.FC<{ size: number; mark?: [number, number] }> = ({ size, mark = [1e6, 1e6] }) => {
  const n = (t: string) => <Tex tex={t} size={size + 4} />;
  return (
    <>
      <Mark on={mark[1]}>How many ways</Mark> can the numbers {n('1')} to {n('5')} be written in a row so that <Mark on={mark[0]}>no two consecutive numbers</Mark>, like {n('3')} and {n('4')}, are next to each other?
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = wf(scene, 0, 'some neighbors', 1);
  const push = bump(f, hit, 16) * 34; // 3 and 4 bump…
  const apart = ease(f, hit + 14, 12) * 26; // …and back off
  return (
    <Stage>
      {[1, 2, 3, 4, 5].map((d) => (
        <Tile key={d} d={d} x={960 + (d - 3) * 210 + (d === 3 ? push : d === 4 ? -push : 0) + (d <= 3 ? -apart : apart)} y={430} size={140} o={ease(f, 0, 6)} />
      ))}
      <XS x={1065} y={430} s={34} o={ease(f, wf(scene, 0, "don't"), 6)} />
    </Stage>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = sq(scene, 2, 'ten twelve fourteen sixteen twenty');
  return (
    <>
      <div style={{ ...CARD, left: 100, top: 180, width: 1720, padding: '32px 48px', fontSize: 60, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, 0) }}>
        <Prompt size={60} mark={[wf(scene, 1, 'no two consecutive'), wf(scene, 2, 'how many ways')]} />
      </div>
      <ChoiceRow x={100} y={560} start={(i) => 10 + i * 3} pulse={(i) => pulse[i]} />
      <Stage>
        <NRow s="12345" x={150} y={745} size={96} gap={116} start={4} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 680, ...fadeUp(f, wf(scene, 0, 'vantee')) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginLeft: 24 }}>your math tutor</span>
      </div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pairAt = [wf(scene, 0, 'one and two'), wf(scene, 0, 'two and three'), wf(scene, 0, 'three and four'), wf(scene, 0, 'four and five')];
  const check = wf(scene, 1, 'check');
  const nod = wf(scene, 2, 'single digit');
  return (
    <>
      <div style={{ ...CARD, left: 100, top: 135, width: 1720, padding: '20px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.4 }}>
        <Prompt size={48} />
      </div>
      <TextRow x={120} y={385} start={scene.lines[0].from} size={50} color={C.red}>can't be neighbors:</TextRow>
      <Stage>
        {['12', '23', '34', '45'].map((p, i) => {
          const cx = 760 + i * 310;
          return (
            <g key={p}>
              <Tile d={p[0]} x={cx - 80} y={420} size={100} s={pop(f, pairAt[i])} />
              <Tile d={p[1]} x={cx + 80} y={420} size={100} s={pop(f, pairAt[i])} />
              <XS x={cx} y={420} o={ease(f, pairAt[i] + 10, 8)} s={20} />
            </g>
          );
        })}
        {sq(scene, 1, 'one three five two four').map((st, i) => (
          <Tile key={i} d={'13524'[i]} x={620 + i * 170} y={610 - 14 * bump(f, nod + i * 6, 20)} size={110} s={pop(f, st)} />
        ))}
        {[0, 1, 2, 3].map((j) => (
          <CK key={j} x={705 + j * 170} y={610} o={ease(f, check + j * 9, 8)} s={24} />
        ))}
      </Stage>
      <ChoiceRow x={100} y={738} start={() => 0} size={52} />
    </>
  );
};

// ---------- pause ----------
const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ ...CARD, left: 100, top: 180, width: 1010, padding: '30px 44px', fontSize: 52, fontWeight: 600, lineHeight: 1.3, ...fadeUp(f, 0) }}>
        <Prompt size={52} />
      </div>
      <Stage>
        <NRow s="12345" x={190} y={652} size={96} gap={150} start={4} />
      </Stage>
      <ChoiceRow x={100} y={738} start={() => 6} size={52} />
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ ...CARD, left: 100, top: 180, width: 1010, padding: '30px 44px', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0) }}>
        <div>How many ways can these numbers be written in a row, with no two consecutive numbers next to each other?</div>
      </div>
      <Stage>
        <NRow s="13457" x={190} y={640} size={110} gap={150} start={4} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const NB: Record<number, string> = { 1: '345', 2: '45', 3: '15', 4: '12', 5: '123' };
const TY = (i: number) => 295 + i * 104;

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const list = wf(scene, 1, 'each digit');
  const hop0 = ease(f, wf(scene, 3, 'at an end') - 6, 20);
  const hop1 = ease(f, wf(scene, 3, 'the middle') - 6, 20);
  const SX = (i: number) => 1060 + i * 170;
  const p = mix(mix([150, TY(2)], [SX(0), 500], hop0), [SX(2), 500], hop1);
  const placed = hop0 > 0;
  const take = wf(scene, 2, 'take three', 1);
  const only = [wf(scene, 2, 'are one', 1), wf(scene, 2, 'and five', 1)];
  return (
    <>
      <Chip x={960} y={200} start={wf(scene, 0, 'place')} color={GREEN}>Place the pickiest digit first</Chip>
      <TextRow x={100} y={150} start={list} size={48} color={C.muted}>each digit can sit next to:</TextRow>
      <Stage>
        {[1, 2, 3, 4, 5].map((d, i) => {
          const end = d === 1 || d === 5;
          const hi = ease(f, end ? wf(scene, 1, 'one and five') : wf(scene, 1, 'two three'), 10);
          const hi3 = d === 3 ? ease(f, take, 10) : 0;
          return (
            <g key={d}>
              <rect x={70} y={TY(i) - 48} width={780} height={96} rx={24} fill={end ? C.primarySoft : C.violetSoft} opacity={hi} />
              <rect x={70} y={TY(i) - 48} width={780} height={96} rx={24} fill="none" stroke={GOLD} strokeWidth={6} opacity={hi3} />
              {d === 3 && placed ? <Slot x={150} y={TY(i)} size={80} /> : <Tile d={d} x={150} y={TY(i)} size={80} s={pop(f, 4 + i * 3)} />}
              <g opacity={ease(f, list + 6 + i * 9, 10)}>
              <Lbl p={[235, TY(i)]} text="→" color={C.muted} anchor="start" />
              {NB[d].split('').map((c, j) => (
                <Tile key={j} d={c} x={350 + j * 90} y={TY(i)} size={76} s={d === 3 ? 1 + 0.18 * bump(f, only[j]) : 1} />
              ))}
              </g>
              <Lbl p={[640, TY(i)]} text={end ? '3 each' : 'only 2'} color={end ? '#078a5b' : VIO} anchor="start" o={hi} />
            </g>
          );
        })}
        <g opacity={ease(f, scene.lines[3].from, 10)}>
          <rect x={SX(1) - 78} y={422} width={340 + 156} height={156} rx={34} fill={C.violetSoft} opacity={hop1} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Slot key={i} x={SX(i)} y={500} />
          ))}
        </g>
        {placed && <Tile d={3} x={p[0]} y={p[1]} size={110} glow={1} />}
        <Lbl p={[SX(0) + 60, 630]} text="end: 1 neighbor" color={C.muted} o={ease(f, wf(scene, 3, 'one neighbor'), 8) * fadeTo(f, wf(scene, 3, 'or in'), 0, 8)} />
        <Lbl p={[SX(2), 630]} text="middle: 2 neighbors" color={C.muted} o={ease(f, wf(scene, 3, 'with two', 1), 8)} />
      </Stage>
    </>
  );
};

// ---------- solution 1: three at an end ----------
const Sol1Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const RY = (r: number) => 230 + r * 125;
  const [three, one, five] = sq(scene, 0, 'three one five');
  const [l1four, l1five] = sq(scene, 1, 'four five');
  const l2 = sq(scene, 2, 'forces two five forces two four');
  const [l3one, l3two] = sq(scene, 3, 'comes one two').slice(1);
  const l4 = sq(scene, 4, 'forces four two forces four one');
  const rows: [string, number[]][] = [
    ['31425', [three, one, l1four, l2[1], l2[2]]],
    ['31524', [three, one, l1five, l2[4], l2[5]]],
    ['35142', [three, five, l3one, l4[1], l4[2]]],
    ['35241', [three, five, l3two, l4[4], l4[5]]],
  ];
  const back = wf(scene, 5, 'backwards');
  const no = (d: number, t: number, start: number, end: number, y = RY(1)) => (
    <g opacity={ease(f, start, 10) * fadeTo(f, end, 0, 10)}>
      <Tile d={d} x={1030} y={y} size={96} ghost />
      <Lbl p={[1110, y]} text={`can't touch ${t}`} size={56} color={C.red} anchor="start" />
    </g>
  );
  return (
    <>
      <Stage>
        {rows.map(([n, st], r) => (
          <g key={n}>
            {n.split('').map((c, j) => (
              <Tile key={j} d={c} x={200 + j * 108} y={RY(r)} size={90} s={pop(f, st[j])} />
            ))}
            {REV(n).split('').map((c, j) => {
              const t = back + r * 14 + j * 3;
              return <Tile key={`b${j}`} d={c} x={1000 + j * 108} y={RY(r)} size={90} s={pop(f, t)} sx={Math.max(0.05, ease(f, t, 10))} />;
            })}
          </g>
        ))}
        {no(2, 1, wf(scene, 1, "two can't"), scene.lines[2].from)}
        {no(5, 4, l2[0], scene.lines[3].from, RY(0))}
        {no(4, 5, l2[3], scene.lines[3].from, RY(1))}
        {no(4, 5, wf(scene, 3, "four can't"), scene.lines[4].from, RY(2))}
        {no(2, 1, l4[0], scene.lines[5].from, RY(2))}
        {no(1, 2, l4[3], scene.lines[5].from, RY(3))}
        <Lbl p={[416, 725]} text="3 first: 4 rows" size={60} color={GREEN} o={ease(f, wf(scene, 5, 'four rows'), 10)} />
        <Lbl p={[1216, 725]} text="3 last: 4 more" size={60} color={GREEN} o={ease(f, wf(scene, 5, 'four more'), 10)} />
      </Stage>
      <Chip x={1540} y={370} start={wf(scene, 5, 'eight')} color={GREEN} size={60}>ends: 8</Chip>
    </>
  );
};

// ---------- solution 1: three in the middle ----------
/** Dashed box around the three tiles centered on digit `mid`. */
const BlockBox: React.FC<{ n: string; mid: string; x: number; y: number; size: number; gap: number; o: number }> = ({ n, mid, x, y, size, gap, o }) => (
  <rect x={x + (n.indexOf(mid) - 1) * gap - size / 2 - 7} y={y - size / 2 - 7} width={2 * gap + size + 14} height={size + 14} rx={size * 0.28} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="12 9" opacity={o} />
);

const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const fly1 = ease(f, wf(scene, 0, 'be one', 1) - 6, 20);
  const fly5 = ease(f, wf(scene, 0, 'and five', 1) - 6, 20);
  const flip = ease(f, wf(scene, 1, 'backwards'), 16) * (1 - ease(f, wf(scene, 1, 'block') + 14, 16));
  const arc = Math.sin(Math.PI * flip) * 135;
  const lerp = (a: number, b: number, e: number) => a + (b - a) * e;
  const back = wf(scene, 5, 'backwards');
  const seq = (t: number) => [0, 1, 2, 3, 4].map((k) => t + k * 3);
  const front = sq(scene, 3, 'one three five two four five three one four two');
  const center = sq(scene, 4, 'four one three five two two five three one four');
  const groups: { name: string; from: number; rows: [string, number[]][] }[] = [
    { name: 'front', from: wf(scene, 3, 'front'), rows: [['13524', front.slice(0, 5)], ['53142', front.slice(5)]] },
    { name: 'center', from: wf(scene, 4, 'center'), rows: [['41352', center.slice(0, 5)], ['25314', center.slice(5)]] },
    { name: 'back', from: wf(scene, 5, 'back'), rows: [['42531', seq(back)], ['24135', seq(back + 16)]] },
  ];
  const each = wf(scene, 5, 'two each');
  const spots = wf(scene, 5, 'three spots');
  const said = wf(scene, 7, 'fourteen');
  return (
    <>
      <Stage>
        <g opacity={fadeTo(f, L(3), 0, 10)}>
          <Slot x={800} y={380} o={ease(f, wf(scene, 0, 'two neighbors'), 10) * (1 - fly1)} size={120} />
          <Slot x={1120} y={380} o={ease(f, wf(scene, 0, 'two neighbors'), 10) * (1 - fly5)} size={120} />
          <Tile d={3} x={960} y={380} size={120} glow={1} s={pop(f, wf(scene, 0, 'three'))} />
          <Tile d={1} x={lerp(300, lerp(800, 1120, flip), fly1)} y={380 - arc} size={120} o={fly1} />
          <Tile d={5} x={lerp(1620, lerp(1120, 800, flip), fly5)} y={380 + arc} size={120} o={fly5} />
          <rect x={715} y={300} width={490} height={160} rx={40} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, wf(scene, 1, 'stick'), 10) * (1 - Math.min(1, arc / 40))} />
          <Lbl p={[960, 515]} text="the block" size={56} color={VIO} o={ease(f, wf(scene, 1, 'block'), 10)} />
        </g>
        {groups.map((g, gi) => {
          const x = [110, 740, 1370][gi];
          return (
            <g key={g.name}>
              <Lbl p={[x + 200, 185]} text={g.name} size={50} color={C.muted} o={ease(f, g.from, 10)} />
              {g.rows.map(([n, st], r) => (
                <g key={n}>
                  <NRow s={n} x={x} y={280 + r * 120} size={84} gap={100} starts={st} />
                  <BlockBox n={n} mid="3" x={x} y={280 + r * 120} size={84} gap={100} o={ease(f, st[4] + 4, 10)} />
                </g>
              ))}
              <Lbl p={[x + 200, 505]} text="2" size={64} color={GREEN} o={ease(f, each + gi * 8, 10)} />
            </g>
          );
        })}
      </Stage>
      <Chip x={390} y={630} start={wf(scene, 2, "four can't")} color={C.red} end={L(5)}>4 can't touch 5</Chip>
      <Chip x={1060} y={630} start={wf(scene, 2, "two can't")} color={C.red} end={L(5)}>2 can't touch 1</Chip>
      <Eq x={130} y={600} parts={[['2+2+2', spots], ['=6', wf(scene, 5, 'six')]]} color={GREEN} />
      <Eq x={860} y={600} parts={[['8', wf(scene, 6, 'eight')], ['+6', wf(scene, 6, 'plus')], ['=14', said]]} size={76} />
      <ChoiceRow x={100} y={738} start={() => L(6)} size={52} hi={2} hiAt={said} />
      <Answer x={1690} y={700} value="14" start={lineEnd(scene, 7)} chime={CHIME} />
    </>
  );
};

// ---------- solution 2: the friendship map ----------
const MC: Pt = [1190, 480];
const MR = 270;
const EDGES: [number, number][] = [[1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 5]];
const RING = [1, 3, 5, 2, 4];
const circP = (d: number): Pt => pent(MC[0], MC[1], MR, d - 1);
const ringP = (d: number): Pt => pent(MC[0], MC[1], MR, RING.indexOf(d));
const isShortcut = (a: number, b: number) => a + b === 6 && a * b === 5;
/** Trip progress 0..4 (dots reached), landing on each dot at its frame. */
const walk = (f: number, st: number[]) => interpolate(f, st, [0, 1, 2, 3, 4], clamp);

/** A trip drawn on the map: an amber trail and a marker that moves along the lines. */
const Trip: React.FC<{ n: string; st: number[]; end: number }> = ({ n, st, end }) => {
  const f = useCurrentFrame();
  if (f < st[0]) return null;
  const q = walk(f, st);
  const pts = n.split('').map((c) => ringP(+c));
  const i = Math.min(3, Math.floor(q));
  const m = mix(pts[i], pts[i + 1], q - i);
  return (
    <g opacity={fadeTo(f, end, 0, 8)}>
      {[0, 1, 2, 3].map((k) => (
        <Seg key={k} a={pts[k]} b={pts[k + 1]} color={GOLD} w={22} p={Math.min(1, Math.max(0, q - k))} />
      ))}
      <circle cx={m[0]} cy={m[1]} r={60} fill="none" stroke={C.ink} strokeWidth={9} />
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const e = ease(f, wf(scene, 3, 'slide'), 42);
  const P = (d: number): Pt => mix(circP(d), ringP(d), e);
  const l2 = sq(scene, 2, 'one three four five two four five three five');
  const edgeAt = [l2[1], l2[2], l2[3], l2[5], l2[6], l2[8]];
  const order = sq(scene, 3, 'one three five two four');
  const green = ease(f, wf(scene, 4, 'side'), 12);
  const short = ease(f, wf(scene, 4, 'shortcut'), 12);
  const spread = (a: number, b: number) => [0, 1, 2, 3, 4].map((k) => a + ((b - a) * k) / 4);
  const t1 = spread(wf(scene, 5, 'walks'), wf(scene, 5, 'around'));
  const t2 = spread(wf(scene, 5, 'two directions'), wf(scene, 5, 'ten') + 8);
  const starts = wf(scene, 5, 'five starts');
  const l7 = sq(scene, 7, 'three one five two four three five one four two');
  const tA = l7.slice(0, 5);
  const tB = l7.slice(5);
  const back = wf(scene, 7, 'backwards');
  const ringOut = wf(scene, 6, 'so one');
  // line 6: 1 and 5 stay glued, 3 can't get between them and goes to an end
  const glued = ease(f, wf(scene, 6, 'one and five'), 10) * fadeTo(f, L(7) + 60, 0, 10);
  const cant = wf(scene, 6, "can't sit");
  const slide = ease(f, wf(scene, 6, 'goes'), 18);
  const G = (k: number) => 140 + k * 104;
  const three = mix(mix([G(1) + 52, 250], [G(1) + 52, 330], bump(f, cant, 24)), [G(0), 250], slide);
  three[1] += (440 - 250) * ease(f, wf(scene, 6, 'goes') + 18, 12); // over to the side first, then down into the end spot
  const glow = ease(f, wf(scene, 6, 'shortcut'), 10) * fadeTo(f, L(7), 0, 8);
  const LX = 130;
  return (
    <>
      <Chip x={90} y={150} start={wf(scene, 0, 'friendship')} color={VIO} end={L(5)}>Friendship map</Chip>
      <Stage>
        <NRow s="12345" x={950} y={480} size={96} gap={120} start={2} o={fadeTo(f, wf(scene, 1, 'put'), 0, 14)} />
        {EDGES.map(([a, b], i) => {
          const sc = isShortcut(a, b);
          const on = sc ? short : green;
          const p = ease(f, edgeAt[i], 14);
          return (
            <g key={i}>
              {sc && <Seg a={P(a)} b={P(b)} color={GOLD} w={30} o={glow * 0.55} />}
              <Seg a={P(a)} b={P(b)} color="#9aa3b5" w={8} p={p} />
              <Seg a={P(a)} b={P(b)} color={sc ? VIO : GREEN} w={12} o={on} />
            </g>
          );
        })}
        <Trip n="13524" st={t1} end={starts} />
        <Trip n="14253" st={t2} end={L(6)} />
        <Trip n="31524" st={tA} end={tB[0] - 8} />
        <Trip n="35142" st={tB} end={L(8)} />
        {[1, 2, 3, 4, 5].map((d) => {
          const p = P(d);
          const k = RING.indexOf(d);
          const s = 1 + 0.22 * Math.max(bump(f, order[k], 20), bump(f, starts + k * 7, 16));
          return (
            <g key={d} opacity={ease(f, wf(scene, 1, 'put') + d * 8, 10)} transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
              <circle r={48} fill={DC[String(d)]} stroke="#fff" strokeWidth={5} />
              <text y={2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central">
                {d}
              </text>
            </g>
          );
        })}
        <Lbl p={[1650, 300]} text="pentagon!" size={66} color={VIO} o={ease(f, wf(scene, 3, 'pentagon'), 10)} />
        <Lbl p={[1128, 480]} text="shortcut" size={50} color={VIO} o={short} />
        {/* ring trips */}
        <g opacity={fadeTo(f, ringOut, 0, 8)}>
          <NRow s="13524" x={LX} y={260} size={78} gap={90} starts={t1} />
          <NRow s="14253" x={LX} y={360} size={78} gap={90} starts={t2} />
        </g>
        {/* 1 5 glued, 3 at an end */}
        <g opacity={glued}>
          {[3, 4].map((k) => (
            <Slot key={k} x={G(k)} y={440} size={90} o={slide} />
          ))}
          <Tile d={1} x={G(1)} y={440} size={90} />
          <Tile d={5} x={G(2)} y={440} size={90} />
          <rect x={G(1) - 57} y={383} width={104 + 114} height={114} rx={28} fill="none" stroke={VIO} strokeWidth={6} />
          <Tile d={3} x={three[0]} y={three[1]} size={90} o={ease(f, wf(scene, 6, 'then three', 1) - 6, 8)} />
          <XS x={G(1) + 150} y={250} o={ease(f, cant, 8) * (1 - slide)} s={24} />
          <Lbl p={[LX - 35, 560]} text="3 at an end" size={52} color={C.ink} anchor="start" o={ease(f, wf(scene, 6, 'end'), 8)} />
        </g>
        {/* shortcut trips */}
        <NRow s="31524" x={LX} y={200} size={78} gap={90} starts={tA} />
        <NRow s="35142" x={LX} y={292} size={78} gap={90} starts={tB} />
        <NRow s="42513" x={LX} y={400} size={78} gap={90} start={back} />
        <NRow s="24153" x={LX} y={492} size={78} gap={90} start={back + 10} />
        <Lbl p={[LX - 35, 590]} text="shortcut trips: 4" size={52} color={VIO} anchor="start" o={ease(f, wf(scene, 7, 'four more'), 8)} />
      </Stage>
      <Eq x={LX - 30} y={450} parts={[['5', wf(scene, 5, 'five starts')], [String.raw`\times 2`, wf(scene, 5, 'two directions')], ['=10', wf(scene, 5, 'ten')]]} size={72} end={ringOut} />
      <Eq x={LX - 30} y={630} parts={[['10', wf(scene, 8, 'ten')], ['+4', wf(scene, 8, 'plus')], ['=14', wf(scene, 8, 'fourteen')]]} size={72} color={GREEN} />
      <Stage>
        <CK x={600} y={680} o={ease(f, wf(scene, 8, 'again'), 8)} s={28} />
      </Stage>
      <Chip x={90} y={752} start={wf(scene, 8, 'who sits')} color={VIO} size={48} pad={26}>who sits next to whom → draw the map</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CY = (i: number) => 130 + i * 178;
  const cards = [
    { v: '10', label: 'only trips around the ring', fix: 'left out the 1–5 shortcut', at: wf(scene, 0, 'left out') },
    { v: '12', label: '8 + front 2 + back 2', fix: 'the block fits in the center too', at: wf(scene, 1, 'forgot') },
    { v: '16', label: '8 ends + 8 middle', fix: '3 middle spots, 2 each', at: wf(scene, 2, 'three spots') },
    { v: '20', label: '5 digits, 4 rows each', fix: '1 starts only 2 rows', at: wf(scene, 3, 'one starts') },
  ];
  const mini = (k: number): Pt => pent(1450, CY(0) + 90, 66, k);
  const cut = wf(scene, 0, 'shortcut');
  const two = wf(scene, 2, 'two each');
  const only = wf(scene, 3, 'only two');
  return (
    <Stage>
      {cards.map((t, i) => {
        const o = ease(f, scene.lines[i].from, 10);
        const y = CY(i);
        return (
          <g key={t.v} opacity={o} transform={`translate(0 ${(1 - o) * 20})`}>
            <rect x={100} y={y} width={1720} height={164} rx={28} fill={C.card} />
            <rect x={100} y={y} width={14} height={164} rx={7} fill={C.red} />
            <text x={150} y={y + 86} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={108} dominantBaseline="central">
              {t.v}
            </text>
            <line x1={142} y1={y + 112} x2={284} y2={y + 52} stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={ease(f, t.at, 8)} />
            <text x={360} y={y + 50} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} dominantBaseline="central">
              {t.label}
            </text>
            <text x={360} y={y + 116} fill={C.muted} fontFamily={NUNITO} fontWeight={700} fontSize={48} dominantBaseline="central" opacity={ease(f, t.at, 10)}>
              {t.fix}
            </text>
          </g>
        );
      })}
      {/* 10: the ring without its shortcut */}
      <g opacity={ease(f, wf(scene, 0, 'the map'), 10)}>
        {[0, 1, 2, 3, 4].map((k) => (
          <Seg key={k} a={mini(k)} b={mini((k + 1) % 5)} color={GREEN} w={7} />
        ))}
        <Seg a={mini(0)} b={mini(2)} color={C.red} w={7} dash="10 11" o={ease(f, cut, 8)} />
        {RING.map((d, k) => (
          <circle key={d} cx={mini(k)[0]} cy={mini(k)[1]} r={14} fill={DC[String(d)]} />
        ))}
      </g>
      {/* 12: the two rows that were forgotten */}
      <g opacity={ease(f, wf(scene, 1, 'the center'), 10)}>
        <rect x={1270} y={CY(1) + 8} width={360} height={148} rx={22} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="12 9" />
        <DigitText s="41352" x={1326} y={CY(1) + 48} />
        <DigitText s="25314" x={1326} y={CY(1) + 118} />
      </g>
      {/* 16: what the three middle spots really give */}
      <g opacity={ease(f, wf(scene, 2, 'the middle'), 10)}>
        {[0, 1, 2, 3, 4].map((j) => (
          <g key={j}>
            <Slot x={1240 + j * 105} y={CY(2) + 82} size={88} />
            {j > 0 && j < 4 && <Lbl p={[1240 + j * 105, CY(2) + 84]} text="2" size={60} color={VIO} o={ease(f, two + j * 5, 8)} />}
          </g>
        ))}
      </g>
      {/* 20: the only rows that start with 1 */}
      <g opacity={ease(f, only, 10)}>
        <DigitText s="13524" x={1326} y={CY(3) + 48} />
        <DigitText s="14253" x={1326} y={CY(3) + 118} />
      </g>
    </Stage>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ ...CARD, left: 160, top: 190, width: 1600, padding: '34px 48px', fontSize: 60, fontWeight: 800, textAlign: 'center', ...fadeUp(f, wf(scene, 0, 'same rule')) }}>
        Same rule: no two consecutive numbers side by side
      </div>
      <Stage>
        <NRow s="13457" x={580} y={480} size={140} gap={190} starts={sq(scene, 0, 'one three four five seven')} />
      </Stage>
      <Chip x={670} y={650} start={wf(scene, 0, 'how many')} color={VIO} size={64}>How many ways?</Chip>
    </>
  );
};

// ---------- variant solution ----------
const V41 = ALL('13457').filter((n) => n.startsWith('41'));
const V47 = ALL('13457').filter((n) => n.startsWith('47'));
const blockRows = (b: string) => [`${b}35`, `${b}53`, `3${b}5`, `5${b}3`, `35${b}`, `53${b}`];
for (const n of [...blockRows('147'), ...blockRows('741')]) if (!okNum(n)) throw new Error(`bad block row ${n}`);
if (V41.length !== 6 || V47.length !== 6) throw new Error('six orders each');

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const o0 = fadeTo(f, L(1) - 8, 0, 8);
  const o1 = ease(f, L(1), 6) * fadeTo(f, L(3) - 6, 0, 8);
  const [no3, no5, f1, f7] = sq(scene, 0, 'touch three five one seven').slice(1);
  const first = wf(scene, 1, 'four first');
  const [p1, p7] = sq(scene, 1, 'comes one seven').slice(1);
  const fill = wf(scene, 1, 'last three');
  const flip = ease(f, wf(scene, 2, 'backwards'), 20);
  const orders = wf(scene, 4, 'in six');
  const said = wf(scene, 5, 'thirty six');
  const b1 = sq(scene, 3, 'one four seven');
  const b2 = wf(scene, 3, 'backwards');
  const CX = [130, 720];
  return (
    <>
      <Stage>
        {/* line 0: who can sit next to 4 */}
        <g opacity={o0}>
          {'13457'.split('').map((c, i) => {
            const bad = c === '3' ? no3 : c === '5' ? no5 : null;
            const x = 520 + i * 220;
            return (
              <g key={c}>
                <Tile d={c} x={x} y={c === '4' ? 400 - 40 * ease(f, wf(scene, 0, 'picky'), 12) : 400} size={150} s={pop(f, i * 2)} glow={c === '4' ? ease(f, wf(scene, 0, 'picky'), 12) : 0} o={bad ? fadeTo(f, bad, 0.4, 10) : 1} />
                {bad && <XS x={x} y={530} s={28} o={ease(f, bad, 8)} />}
                {(c === '1' || c === '7') && <CK x={x} y={530} s={32} o={ease(f, c === '1' ? f1 : f7, 8)} />}
              </g>
            );
          })}
        </g>
        {/* lines 1-2: 4 first, then the same rows backwards */}
        <g opacity={o1}>
          {[V41, V47].map((col, ci) => (
            <g key={ci}>
              {col.map((n, r) => {
                const y = 235 + r * 86;
                return n.split('').map((_, k) => {
                  const c = flip < 0.5 ? n[k] : n[4 - k];
                  const st = r === 0 && k < 2 ? (k === 0 ? first : [p1, p7][ci]) : fill + r * 9;
                  return (
                    <g key={`${n}${k}`}>
                      {r === 0 && k > 1 && f < st + 8 && <Slot x={CX[ci] + k * 90} y={y} size={78} o={ease(f, [p1, p7][ci], 8)} />}
                      <Tile d={c} x={CX[ci] + k * 90} y={y} size={78} s={pop(f, st)} sx={Math.max(0.02, Math.abs(1 - 2 * flip))} />
                    </g>
                  );
                });
              })}
              <Lbl p={[CX[ci] + 180, 160]} text="4 first" size={50} color={C.muted} o={ease(f, first, 8) * (flip < 0.5 ? 1 - 2 * flip : 0)} />
              <Lbl p={[CX[ci] + 180, 160]} text="4 last" size={50} color={C.muted} o={flip > 0.5 ? 2 * flip - 1 : 0} />
              <Lbl p={[CX[ci] + 180, 755]} text="6 orders" size={56} color={GREEN} o={ease(f, wf(scene, 1, 'six orders'), 8)} />
            </g>
          ))}
        </g>
        {/* lines 3-5: 4 in the middle, the block and its six orders */}
        {['147', '741'].map((b, ci) => (
          <g key={b} opacity={ease(f, L(3), 4)}>
            <NRow s={b} x={CX[ci] + 80} y={190} size={90} gap={100} starts={ci === 0 ? b1 : [b2, b2 + 4, b2 + 8]} />
            <BlockBox n={b} mid="4" x={CX[ci] + 80} y={190} size={90} gap={100} o={ease(f, ci === 0 ? wf(scene, 3, 'block') : b2 + 14, 10)} />
            {blockRows(b).map((n, r) => (
              <g key={n}>
                <NRow s={n} x={CX[ci]} y={312 + r * 94} size={76} gap={90} starts={[0, 1, 2, 3, 4].map(() => orders + r * 9)} />
                <BlockBox n={n} mid="4" x={CX[ci]} y={312 + r * 94} size={76} gap={90} o={ease(f, orders + r * 9 + 6, 8)} />
              </g>
            ))}
          </g>
        ))}
        <Lbl p={[1240, 190]} text="2 blocks" size={56} color={VIO} anchor="start" o={ease(f, wf(scene, 3, 'two blocks'), 8)} />
        {/* the three pieces */}
        <g opacity={ease(f, L(4), 6) * fadeTo(f, orders - 6, 0, 8)}>
          <Tile d={3} x={CX[0] + 90} y={400} size={100} s={pop(f, wf(scene, 4, 'the three', 1))} />
          <Tile d={5} x={CX[0] + 230} y={400} size={100} s={pop(f, wf(scene, 4, 'the five', 1))} />
        </g>
      </Stage>
      <Eq x={1240} y={210} parts={[['2', wf(scene, 2, 'two times')], [String.raw`\times 6`, wf(scene, 2, 'times six')], ['=12', wf(scene, 2, 'twelve')]]} size={72} end={L(3) - 6} />
      <TextRow x={1240} y={340} start={wf(scene, 2, 'twelve more')} size={56} color={VIO} end={L(3) - 6}>backwards: 12 more</TextRow>
      <Eq x={1240} y={460} parts={[['12+12', wf(scene, 2, 'the ends')], ['=24', wf(scene, 2, 'twenty four')]]} size={72} color={GREEN} end={wf(scene, 4, 'twenty four') - 12} />
      <Eq x={1240} y={290} parts={[['2', wf(scene, 4, 'two times')], [String.raw`\times 6`, wf(scene, 4, 'times six')], ['=12', wf(scene, 4, 'is twelve', 1)]]} size={72} color={GREEN} />
      <Eq x={1240} y={420} parts={[['24', wf(scene, 4, 'twenty four')], ['+12', wf(scene, 4, 'plus twelve')], ['=36', said]]} size={72} />
      <Answer x={1520} y={690} value="36" start={lineEnd(scene, 5)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { text: "Can't be neighbors? Place the pickiest digit first.", color: GREEN, at: wf(scene, 0, "can't be") },
    { text: 'Try every spot, ends and middle. Count each case.', color: VIO, at: wf(scene, 1, 'try every') },
  ];
  const SX = (i: number) => 1260 + i * 125;
  const hops = [wf(scene, 1, 'the ends', 1), wf(scene, 1, 'and the middle'), wf(scene, 1, 'middle') + 8];
  const x = SX(0) + (SX(4) - SX(0)) * ease(f, hops[0] + 8, 10) - (SX(4) - SX(2)) * ease(f, hops[1] + 6, 12);
  const y = 300 + 180 * ease(f, wf(scene, 1, 'spot'), 14) - 90 * (bump(f, hops[0] + 8, 10) + bump(f, hops[1] + 6, 12));
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ ...CARD, left: 100, top: 210 + i * 260, width: 1000, borderRadius: 28, padding: '34px 44px', borderLeft: `14px solid ${r.color}`, fontSize: 56, fontWeight: 900, color: r.color, lineHeight: 1.25, ...fadeUp(f, r.at) }}>
          {r.text}
        </div>
      ))}
      <Stage>
        {[0, 1, 2, 3, 4].map((i) => (
          <Slot key={i} x={SX(i)} y={480} size={104} o={ease(f, wf(scene, 0, 'place'), 10)} />
        ))}
        <Tile d={3} x={x} y={y} size={104} glow={1} s={pop(f, wf(scene, 0, 'pickiest'))} />
      </Stage>
      <SignOff start={scene.lines[2].from} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  'sol1-ends': Sol1Ends,
  'sol1-middle': Sol1Middle,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): tiles 1 to 5 in a row, a red cross between 2 and 3. No answer, no pentagon.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Keep Them', <span key="b" style={{ color: C.red }}>Apart!</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      {[1, 2, 3, 4, 5].map((d) => (
        <Tile key={d} d={d} x={(d <= 2 ? 62 : 130) + (d - 1) * 122} y={320} size={108} />
      ))}
      <XS x={279} y={320} s={30} />
    </svg>
  </ThumbFrame>
);
