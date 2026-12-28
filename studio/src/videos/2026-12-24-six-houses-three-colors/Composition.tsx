import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-six-houses-three-colors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

const RED = C.red;
const GOOD = C.green;
const GREY = '#6f7787';
const VALS = ['18', '24', '30', '36', '90'];
type Col = 'R' | 'B' | 'G' | 'Y';
const FILL: Record<Col, string> = { R: '#e8604c', B: '#3b82f6', G: '#2f9e6e', Y: '#f2b632' };
const RIM: Record<Col, string> = { R: '#b03a29', B: '#1d4fb0', G: '#1d6e4b', Y: '#b07c0c' };
const INK: Record<Col, string> = { R: '#fff', B: '#fff', G: '#fff', Y: '#4a3500' };

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json); `skip` = count from the phrase's n-th word. Throws when not found. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  for (let k = 0; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1];
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let k = -1;
  return words.split(' ').map((w) => {
    k = ws.findIndex(([v], j) => j > k && v === w);
    if (k < 0) throw new Error(`word "${w}" of "${words}" not in line ${i} of ${s.id}`);
    return s.lines[i].from + ws[k][1];
  });
};
const L = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(L(s, i) + s.lines[i].frames - 4, L(s, i) + ws[ws.length - 1][1] + 16);
};
const bump = (f: number, s: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- houses and streets ----------
const Over: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const ROOF = 0.45; // roof height / house width
/** One house (cx = centre, base = ground line); no colour = unpainted, painted from frame `paint` on. */
const House: React.FC<{ cx: number; base: number; w: number; h?: number; c?: Col; paint?: number; sub?: string }> = ({ cx, base, w, h = w, c, paint = -99, sub }) => {
  const f = useCurrentFrame();
  const sw = Math.max(4, w * 0.04);
  const fs = Math.max(48, w * 0.55);
  const draw = (body: string, roof: string, rim: string) => (
    <>
      <rect x={-w / 2 + sw / 2} y={-h} width={w - sw} height={h} fill={body} stroke={rim} strokeWidth={sw} />
      <path d={`M ${-w * 0.56} ${-h} L 0 ${-h - w * ROOF} L ${w * 0.56} ${-h} Z`} fill={roof} stroke={rim} strokeWidth={sw} strokeLinejoin="round" />
    </>
  );
  return (
    <g transform={`translate(${cx} ${base})`}>
      {draw('#fff', '#e3e6ee', '#a9b0c0')}
      <rect x={-w * 0.13} y={-w * 0.46} width={w * 0.26} height={w * 0.46} fill="#e3e6ee" stroke="#a9b0c0" strokeWidth={sw} />
      {c && (
        <g opacity={ease(f, paint, 8)}>
          {draw(FILL[c], RIM[c], RIM[c])}
          <text y={-h / 2 + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={INK[c]}>{c}{sub && <tspan fontSize={48} dy={10}>{sub}</tspan>}</text>
        </g>
      )}
    </g>
  );
};
/** Two houses under one wide roof. */
const Twin: React.FC<{ cx: number; base: number; w: number; c: Col; at: number }> = ({ cx, base, w, c, at }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${cx} ${base}) scale(${0.9 + 0.1 * pop(f, at)})`}>
      <rect x={-w} y={-w} width={2 * w} height={w} fill={FILL[c]} stroke={C.ink} strokeWidth={6} />
      <path d={`M 0 0 V ${-w}`} stroke={C.ink} strokeWidth={4} strokeDasharray="10 8" />
      <path d={`M ${-w * 1.07} ${-w} L ${-w * 0.55} ${-w * (1 + ROOF)} H ${w * 0.55} L ${w * 1.07} ${-w} Z`} fill={RIM[c]} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {[-0.5, 0.5].map((k) => <text key={k} x={k * w} y={-w / 2 + w * 0.2} textAnchor="middle" fontSize={w * 0.55} fontWeight={900} fill={INK[c]}>{c}</text>)}
    </g>
  );
};

type Geo = { x: number; base: number; w: number; pitch: number };
/** Centre of house i (0-based) of an unglued street. */
const hx = (g: Geo, i: number) => g.x + g.w / 2 + i * g.pitch;
/** A centred street of n houses. */
const mid = (n: number, base: number, w: number, pitch: number): Geo => ({ x: 960 - ((n - 1) * pitch + w) / 2, base, w, pitch });
type Piece = { c?: Col; twin: boolean; cx: number };
/** "RR B . G": a doubled letter = glued pair, "." = unpainted. A glued pair keeps the centre of its two places. */
const place = (seq: string, g: Geo): Piece[] => {
  let k = 0;
  return seq.split(' ').map((t) => {
    const n = t.length;
    const cx = hx(g, k + (n - 1) / 2);
    k += n;
    return { c: t[0] === '.' ? undefined : (t[0] as Col), twin: n === 2, cx };
  });
};
type StreetProps = { g: Geo; seq: string; paint?: number | number[]; nums?: number; subs?: number; touch?: Partial<Record<Col, number>>; count?: number; glueAt?: number; loose?: Partial<Record<Col, number>> };
/** Street of houses: house numbers (`nums`), red brackets on touching twins, violet piece numbers (`count`), swap arcs on loose twins. */
const Street: React.FC<StreetProps> = ({ g, seq, paint, nums, subs, touch, count, glueAt = -99, loose }) => {
  const f = useCurrentFrame();
  const ps = place(seq, g);
  const top = g.base - g.w * (1 + ROOF) - 14;
  const seen: Partial<Record<Col, number>> = {};
  return (
    <g>
      <rect x={g.x - g.w * 0.2} y={g.base} width={g.pitch * (seq.replace(/ /g, '').length - 1) + g.w * 1.4} height={10} rx={5} fill="#b9c0cf" />
      {ps.map((p, i) => {
        const n = p.c ? (seen[p.c] = (seen[p.c] ?? 0) + 1) : 0;
        return p.twin
          ? <Twin key={i} cx={p.cx} base={g.base} w={g.w} c={p.c!} at={glueAt} />
          : <House key={i} cx={p.cx} base={g.base} w={g.w} c={p.c} paint={Array.isArray(paint) ? paint[i] : paint} sub={subs !== undefined && f >= subs ? String(n) : undefined} />;
      })}
      {ps.map((p, i) => {
        const s = p.c && touch?.[p.c];
        const n = ps[i + 1];
        if (s === undefined || !n || n.c !== p.c) return null;
        return <path key={`t${i}`} d={`M ${p.cx} ${top} V ${top - 24} H ${n.cx} V ${top}`} stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s, 6)} />;
      })}
      {nums !== undefined && ps.map((p, i) => <text key={`h${i}`} x={p.cx} y={g.base + 58} textAnchor="middle" fontSize={50} fontWeight={800} fill={GREY} opacity={ease(f, nums, 6)}>{i + 1}</text>)}
      {count !== undefined && ps.map((p, i) => <text key={`n${i}`} x={p.cx} y={g.base + 62} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.violet} opacity={ease(f, count + 5 * i, 6)}>{i + 1}</text>)}
      {loose && (Object.keys(loose) as Col[]).map((c) => {
        const [a, b] = ps.filter((p) => p.c === c && !p.twin).map((p) => p.cx);
        return <path key={c} d={`M ${a} ${top} C ${a + 20} ${top - 44}, ${b - 20} ${top - 44}, ${b} ${top} M ${a - 4} ${top - 24} L ${a} ${top} L ${a + 24} ${top - 8} M ${b + 4} ${top - 24} L ${b} ${top} L ${b - 24} ${top - 8}`} stroke={RIM[c]} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, loose[c]!, 8)} />;
      })}
    </g>
  );
};
/** Number of ways, above house (or point) cx. */
const Ways: React.FC<{ cx: number; y: number; n: number | string; start: number; o?: number }> = ({ cx, y, n, start, o = 1 }) => {
  const f = useCurrentFrame();
  return <text x={cx} y={y} textAnchor="middle" fontSize={76} fontWeight={900} fill={C.violet} opacity={ease(f, start, 7) * o}>{n}</text>;
};
const Pot: React.FC<{ cx: number; cy: number; c: Col; start: number; r?: number }> = ({ cx, cy, c, start, r = 48 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${cx} ${cy}) scale(${pop(f, start)})`}>
      <path d={`M ${-r} ${-r * 0.5} A ${r} ${r * 1.25} 0 0 1 ${r} ${-r * 0.5}`} fill="none" stroke={GREY} strokeWidth={6} />
      <path d={`M ${-r} ${-r * 0.5} H ${r} L ${r * 0.85} ${r} H ${-r * 0.85} Z`} fill={FILL[c]} stroke={RIM[c]} strokeWidth={6} strokeLinejoin="round" />
      <text y={r * 0.25 + 19} textAnchor="middle" fontSize={54} fontWeight={900} fill={INK[c]}>{c}</text>
    </g>
  );
};
const XMark: React.FC<{ cx: number; cy: number; s?: number; start: number }> = ({ cx, cy, s = 60, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const h = s * 0.4;
  return <path transform={`translate(${cx} ${cy}) scale(${pop(f, start)})`} d={`M ${-h} ${-h} L ${h} ${h} M ${h} ${-h} L ${-h} ${h}`} stroke={RED} strokeWidth={s * 0.18} strokeLinecap="round" />;
};
const Tick: React.FC<{ cx: number; cy: number; s?: number; start: number }> = ({ cx, cy, s = 70, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <path transform={`translate(${cx} ${cy}) scale(${pop(f, start)})`} d={`M ${-0.4 * s} 0 L ${-0.1 * s} ${0.3 * s} L ${0.42 * s} ${-0.32 * s}`} stroke={GOOD} strokeWidth={s * 0.18} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};

// ---------- maths and labels ----------
type Part = [tex: string, start: number, color?: string, box?: boolean];
/** KaTeX parts on one line, each fading in when it is spoken; a leading operator gets `{}` so KaTeX spaces it on both sides. */
const Eq: React.FC<{ x: number; y: number; size?: number; o?: number; gap?: number; mid?: boolean; parts: Part[] }> = ({ x, y, size = 60, o = 1, gap = 0, mid, parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...(mid && { width: 1920 - 2 * x, justifyContent: 'center' }), display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o }}>
      {parts.map(([tex, s, color, box], i) => (
        <div key={i} style={{ ...fadeUp(f, s, 9), ...(box && { border: `6px solid ${GOOD}`, borderRadius: 22, padding: '4px 24px', marginLeft: gap ? 0 : 18, background: '#fff' }) }}><Tex tex={/^(\\times|\\div|[-+=]) /.test(tex) ? `{}${tex}` : tex} size={size} color={color} /></div>
      ))}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at }) => <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.25} /></Sequence>;

/** Answer choices A–E. `ok` = [index, frame] turns green. */
const ChRow: React.FC<{ x: number; y: number; w?: number; gap?: number; pulse?: number[]; ok?: [number, number] }> = ({ x, y, w = 210, gap = 18, pulse, ok }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, i) => {
        const good = ok && ok[0] === i && f >= ok[1];
        const p = pulse ? bump(f, pulse[i]) : 0;
        return (
          <div key={v} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: 92, boxSizing: 'border-box', borderRadius: 20, background: good ? '#e8f9ee' : C.card, border: `5px solid ${good ? GOOD : p > 0.01 ? C.violet : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 54, fontWeight: 900, transform: `scale(${1 + 0.08 * p + (good ? 0.08 * pop(f, ok![1]) : 0)})` }}>
            <span style={{ color: good ? GOOD : GREY, fontSize: 48 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </>
  );
};
const ASK = 'How many ways can the houses be painted?';
const R1 = 'Neighbors must be different colors.';
const R2 = 'No color is used more than twice.';
const box = (left: number, top: number, width: number, height: number, border: string): React.CSSProperties => ({ position: 'absolute', left, top, width, height, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${border}` });

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mid(6, 660, 190, 265);
  const bad = wf(scene, 0, 'two neighbors');
  const hit = wf(scene, 0, 'same');
  const fix = wf(scene, 0, 'color') + 20;
  return (
    <Over>
      <Street g={g} seq="R B G R R G" paint={[4, 11, 18, 25, bad, 32]} touch={f < fix ? { R: hit } : undefined} />
      {f < fix && <XMark cx={(hx(g, 3) + hx(g, 4)) / 2} cy={270} s={120} start={hit + 4} />}
      <House cx={hx(g, 4)} base={g.base} w={g.w} c={f >= fix ? 'B' : 'R'} paint={f >= fix ? fix : bad} />
    </Over>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const pots = sq(scene, 1, 'red blue green');
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 42px', fontSize: 54, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        Six houses stand in a row. Each house is red, blue or green. <Mark on={wf(scene, 2, 'houses next')}>Houses next to each other must be different colors</Mark>, and<br /><Mark on={wf(scene, 2, 'no color')}>no color is used more than twice</Mark>.<br />How many ways can the houses be painted?
      </div>
      <Over>
        <Street g={{ x: 330, base: 680, w: 104, pitch: 140 }} seq=". . . . . ." />
        {(['R', 'B', 'G'] as Col[]).map((c, i) => <Pot key={c} cx={1300 + i * 140} cy={630} c={c} start={pots[i]} />)}
      </Over>
      <ChRow x={345} y={735} w={230} gap={20} pulse={sq(scene, 4, 'eighteen twenty-four thirty thirty-six ninety')} />
    </AbsoluteFill>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1);
  const o1 = 1 - ease(f, l2 - 8, 8);
  const [three, , , two] = sq(scene, 1, 'three colors most two');
  const exact = wf(scene, 1, 'exactly');
  const six = wf(scene, 1, 'enough for six', 2);
  const [n1, n2] = [wf(scene, 0, 'neighbors'), wf(scene, 0, 'three houses')];
  return (
    <AbsoluteFill>
      <Text x={100} y={122} w={1700} size={54} weight={800}>{ASK}</Text>
      <Over><Street g={{ x: 130, base: 345, w: 88, pitch: 125 }} seq=". . . . . ." /></Over>
      <Eq x={1050} y={240} size={84} parts={[['3', three], [T`\times 2`, two], ['= 6', six, C.violet]]} />
      <div style={{ opacity: o1 }}>
        {[[90, n1, 'neighbors can’t match'], [980, n2, '3 of one color: too many']].map(([x, s, t], i) => (
          <div key={i} style={{ ...box(x as number, 400, 850, 300, RED), opacity: ease(f, s as number, 9), textAlign: 'center', fontSize: 54, fontWeight: 900, paddingTop: 8 }}>{t}</div>
        ))}
        <Over>
          <g opacity={ease(f, n1, 9)}><Street g={{ x: 330, base: 675, w: 96, pitch: 130 }} seq="R R" touch={{ R: wf(scene, 0, "can't match") }} /></g>
          <XMark cx={680} cy={610} s={100} start={wf(scene, 0, 'match')} />
          <g opacity={ease(f, n2, 9)}><Street g={{ x: 1120, base: 675, w: 96, pitch: 150 }} seq="R R R" /></g>
          <XMark cx={1650} cy={610} s={100} start={n2 + 14} />
        </Over>
      </div>
      {(['R', 'B', 'G'] as Col[]).map((c, i) => (
        <div key={c} style={{ ...box(90 + i * 590, 400, 560, 300, FILL[c]), opacity: ease(f, three + 6 * i, 8) * (f >= l2 ? 1 : 0), textAlign: 'center', fontSize: 54, fontWeight: 900, paddingTop: 8, color: f >= exact ? RIM[c] : GREY }}>{f >= exact ? 'exactly 2' : 'at most 2'}</div>
      ))}
      <Over>
        {(['R', 'B', 'G'] as Col[]).map((c, i) => (
          <g key={c} opacity={ease(f, two + 6 * i, 8)}>
            <House cx={300 + i * 590} base={675} w={104} c={c} />
            <House cx={440 + i * 590} base={675} w={104} c={c} />
          </g>
        ))}
      </Over>
      <ChRow x={345} y={735} w={230} gap={20} />
    </AbsoluteFill>
  );
};

const PauseQ: React.FC<{ scene: Scene; n: number; head: string; chips?: boolean }> = ({ scene, n, head, chips }) => (
  <AbsoluteFill>
    <Text x={100} y={125} w={1250} size={54} weight={800}>{ASK}</Text>
    <Text x={100} y={225} w={1250} size={54} weight={700} color={C.violet}>{head}</Text>
    <Text x={100} y={300} w={1250} size={54} weight={700}>{R1}</Text>
    <Text x={100} y={375} w={1250} size={54} weight={700}>{R2}</Text>
    <Over><Street g={{ x: 130, base: 660, w: 120, pitch: 178 }} seq={range(n).map(() => '.').join(' ')} /></Over>
    {chips && <ChRow x={100} y={725} w={212} gap={16} />}
    <Countdown scene={scene} seconds={5} x={1590} y={590} tick={TICK} />
  </AbsoluteFill>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} n={6} chips head="6 houses: red, blue or green" />;
const Try2: SceneComponent = ({ scene }) => <PauseQ scene={scene} n={5} head="5 houses: red, blue, green or yellow" />;

// ---------- solution 1 ----------
const SolFree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mid(6, 590, 150, 230);
  const later = wf(scene, 0, 'then take');
  const first = wf(scene, 1, 'three colors');
  const two = wf(scene, 1, 'two');
  const s = [first, ...range(5).map((i) => two + 7 * i)];
  const [t3, t2, five, times, over] = sq(scene, 2, 'three two five times over');
  return (
    <AbsoluteFill>
      <Pill x={250} y={140} color={C.violet} style={{ fontSize: 52, opacity: ease(f, wf(scene, 0, 'only the'), 8) }}>1. neighbors differ</Pill>
      <Pill x={860} y={140} color="#8a91a0" style={{ fontSize: 52, opacity: ease(f, later, 8) }}>2. later: remove overused colors</Pill>
      <Over>
        <Street g={g} seq="R G B G R B" paint={s.map((k) => k + 8)} nums={0} />
        {s.map((k, i) => <Ways key={i} cx={hx(g, i)} y={345} n={i ? 2 : 3} start={k} />)}
      </Over>
      <Eq mid x={0} y={690} size={84} parts={[['3', t3], ...[t2, five, times, over, over + 10].map((k): Part => [T`\times 2`, k]), ['= 96', wf(scene, 2, 'ninety-six'), C.violet]]} />
    </AbsoluteFill>
  );
};

const SPOTS: number[][] = [[1, 3, 5], [1, 3, 6], [1, 4, 6], [2, 4, 6]];
const reds = (s: number[]) => range(6).map((i) => (s.includes(i + 1) ? 'R' : '.')).join(' ');
const SolWhere: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mid(6, 400, 130, 215);
  const pairs = [wf(scene, 0, 'one and'), wf(scene, 0, 'three and'), wf(scene, 0, 'five and')];
  const one = [wf(scene, 1, 'one red'), wf(scene, 1, 'in every'), wf(scene, 1, 'every pair', 1)];
  const right = wf(scene, 2, 'right');
  const right2 = wf(scene, 2, 'right too');
  const next = wf(scene, 2, 'next red');
  const or = wf(scene, 2, 'reds touch');
  const l4 = wf(scene, 3, 'place the');
  const say = sq(scene, 3, 'one three five one three six one four six two four six');
  const seq = f >= l4 ? '. . . . . .' : f >= or ? '. R R . . .' : '. R . R . .';
  return (
    <AbsoluteFill>
      <Over>
        <Street g={g} seq={seq} paint={f >= or ? or : [0, right, 0, next, 0, 0]} nums={0} touch={f < l4 && f >= or ? { R: or + 8 } : undefined} />
        {f >= or && f < l4 && <House cx={hx(g, 1)} base={g.base} w={g.w} c="R" />}
        {f < or && <Tick cx={hx(g, 3) + 107} cy={340} s={74} start={right2 + 8} />}
        {f < l4 && <XMark cx={hx(g, 2) + 107} cy={340} s={72} start={or + 14} />}
        {pairs.map((s, i) => {
          const [a, b] = [hx(g, 2 * i) - 70, hx(g, 2 * i + 1) + 70];
          return <path key={i} d={`M ${a} 476 V 500 H ${b} V 476`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s, 7)} />;
        })}
      </Over>
      {one.map((s, i) => <Text key={i} x={(hx(g, 2 * i) + hx(g, 2 * i + 1)) / 2} y={510} w={340} align="center" size={54} weight={900} color={RIM.R} style={{ opacity: ease(f, s, 7) }}>1 red</Text>)}
      <Over>
        {SPOTS.map((s, i) => {
          const m: Geo = { x: 75 + i * 455, base: 740, w: 58, pitch: 69 };
          return <g key={i} opacity={ease(f, say[3 * i] - 5, 7)}><Street g={m} seq={reds(s)} paint={range(6).map((k) => (s.includes(k + 1) ? say[3 * i + s.indexOf(k + 1)] : 0))} nums={0} /></g>;
        })}
      </Over>
    </AbsoluteFill>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const g: Geo = { x: 95, base: 450, w: 130, pitch: 190 };
  const l4 = L(S, 3);
  const a = sq(S, 0, 'one three five');
  const b = sq(S, 1, 'one three six');
  const [blue, green, each, eight] = sq(S, 0, 'blue green each eight');
  const differ = wf(S, 1, 'differ');
  const pair2 = wf(S, 1, 'two ways');
  const h2 = wf(S, 1, 'two for house');
  const f1 = wf(S, 1, 'two four', 1);
  const [mir, four, eight2] = sq(S, 2, 'mirror four eight');
  const [l2, l3, sum] = [b[0] - 8, mir - 8, wf(S, 2, "that's")]; // each street and its product stay long enough to read
  const got = [eight, f1, four, eight2];
  const swapped = f >= pair2;
  const mini = (x: number, base: number): Geo => ({ x, base, w: 66, pitch: 82 });
  const both = (y: number, s: number) => <path d={`M 590 ${y} H 670 M 608 ${y - 16} L 590 ${y} L 608 ${y + 16} M 652 ${y - 16} L 670 ${y} L 652 ${y + 16}`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s, 8)} />;
  const lines: [Col, string, number][] = [['R', '3 reds', l4], ['B', '3 blues', wf(S, 3, 'blues')], ['G', '3 greens', wf(S, 3, 'greens')]];
  return (
    <AbsoluteFill>
      <Over>
        {f < l2 && <>
          <Street g={g} seq="R . R . R ." paint={[a[0], 0, a[1], 0, a[2], 0]} nums={0} />
          {[1, 3, 5].map((i, k) => <Ways key={i} cx={hx(g, i)} y={235} n={2} start={[blue, green, each][k]} />)}
        </>}
        {f >= l2 && f < l3 && <>
          <Street g={g} seq={swapped ? 'R . R G B R' : 'R . R B G R'} paint={[b[0], 0, b[1], swapped ? pair2 : differ, swapped ? pair2 : differ, b[2]]} nums={0} />
          <path d={`M ${hx(g, 3)} 248 V 226 H ${hx(g, 4)} V 248`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, wf(S, 1, 'touch'), 7)} />
          <Ways cx={(hx(g, 3) + hx(g, 4)) / 2} y={205} n={2} start={pair2} />
          <Ways cx={hx(g, 1)} y={235} n={2} start={h2} />
        </>}
        {f >= l3 && f < l4 && <>
          <Street g={mini(80, 270)} seq={reds(SPOTS[1])} nums={0} />
          <Street g={mini(80, 470)} seq={reds(SPOTS[0])} nums={0} />
          {both(238, mir)}{both(438, mir)}
          <g opacity={ease(f, mir, 9)}><Street g={mini(705, 270)} seq={reds(SPOTS[2])} nums={0} /><Street g={mini(705, 470)} seq={reds(SPOTS[3])} nums={0} /></g>
        </>}
      </Over>
      {f >= l4 && lines.map(([c, t, s], i) => (
        <div key={c} style={{ ...box(80 + i * 380, 170, 355, 330, FILL[c]), opacity: ease(f, s, 8), textAlign: 'center', paddingTop: 170, fontSize: 54, fontWeight: 900, lineHeight: 1.25 }}>
          <span style={{ color: RIM[c] }}>{t}</span><br />24 rows
        </div>
      ))}
      <Over>{f >= l4 && lines.map(([c, , s], i) => <g key={c} opacity={ease(f, s, 8)}>{[0, 1, 2].map((k) => <House key={k} cx={157 + i * 380 + k * 100} base={325} w={76} c={c} />)}</g>)}</Over>
      <div style={{ ...box(1270, 135, 580, 400, C.line) }} />
      {SPOTS.map((s, i) => (
        <div key={i}>
          <Text x={1310} y={152 + i * 92} w={330} size={58} weight={900} color={RIM.R} style={{ opacity: ease(f, [a[0], b[0], mir, mir + 8][i], 8) }}>{s.join(', ')}</Text>
          <Text x={1580} y={152 + i * 92} w={260} size={58} weight={900} color={C.violet} style={{ opacity: ease(f, got[i], 7) }}>{i % 3 ? 4 : 8} ways</Text>
        </div>
      ))}
      <Eq x={95} y={600} size={84} o={f < l2 ? 1 : 0} parts={[['2', blue], [T`\times 2`, green], [T`\times 2`, each], ['= 8', eight, C.violet]]} />
      <Eq x={95} y={600} size={84} o={f >= l2 && f < sum ? 1 : 0} parts={[['2', pair2], [T`\times 2`, h2], ['= 4', f1, C.violet]]} />
      <Eq x={95} y={585} size={76} o={f >= sum ? 1 : 0} parts={[['8 + 4 + 4 + 8', sum], ['= 24', wf(S, 2, 'twenty-four'), C.violet]]} />
      <Eq x={95} y={715} size={84} parts={[['3', wf(S, 3, 'three times')], [T`\times 24`, wf(S, 3, 'twenty-four')], ['= 72', wf(S, 3, 'seventy-two'), RED]]} />
    </AbsoluteFill>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const g = mid(6, 430, 140, 205);
  const [p3, p2] = [wf(S, 1, 'three choices'), wf(S, 1, 'two for')];
  const l4 = L(S, 3);
  const o = 1 - ease(f, l4 - 8, 8);
  const pill: React.CSSProperties = { fontSize: 54 };
  const [n96, m, n66, eq] = sq(S, 3, 'ninety-six minus sixty-six leaves');
  const s30 = wf(S, 4, 'thirty');
  const end = lineEnd(S, 4);
  return (
    <AbsoluteFill>
      <div style={{ opacity: o }}>
        <Over>
          <Street g={g} seq="R B R B R B" paint={sq(S, 0, 'red blue red blue red blue')} />
          <Ways cx={hx(g, 0)} y={200} n={3} start={p3} />
          <Ways cx={hx(g, 1)} y={200} n={2} start={p2} />
        </Over>
        <Pill x={370} y={475} color={FILL.R} style={{ ...pill, opacity: ease(f, wf(S, 0, 'three reds'), 8) }}>3 reds ✓</Pill>
        <Pill x={740} y={475} color={FILL.B} style={{ ...pill, opacity: ease(f, wf(S, 0, 'three blues'), 8) }}>3 blues ✓</Pill>
        <Pill x={1130} y={475} color={RED} style={{ ...pill, opacity: ease(f, wf(S, 0, 'counted'), 8) }}>counted twice!</Pill>
        <Eq mid x={0} y={600} size={76} parts={[['3', p3], [T`\times 2`, p2], ['= 6', wf(S, 1, 'six'), RED]]} />
      </div>
      <Eq mid x={0} y={720} size={84} o={1 - ease(f, eq, 8)} parts={[['72', wf(S, 2, 'seventy-two')], ['- 6', wf(S, 2, 'minus')], ['= 66', wf(S, 2, 'sixty-six'), RED]]} />
      {f >= l4 && <>
        <Eq mid x={0} y={260} size={120} gap={30} parts={[['96', n96], ['-', m, RED], ['66', n66], ['=', eq]]} />
        <div style={{ position: 'absolute', left: 1290, top: 270, width: 210, height: 160, boxSizing: 'border-box', borderRadius: 24, border: `7px ${f >= s30 ? 'solid' : 'dashed'} ${f >= s30 ? GOOD : C.muted}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, eq, 8) }}>
          <div style={{ opacity: ease(f, s30, 5), transform: `scale(${pop(f, s30)})` }}><Tex tex="30" size={110} color={GOOD} /></div>
        </div>
        <ChRow x={345} y={590} w={230} gap={20} ok={[2, wf(S, 4, 'choice c')]} />
        <Confetti x={1650} y={430} start={end} seed={7} />
      </>}
      <Chime at={end} />
    </AbsoluteFill>
  );
};

// ---------- solution 2 ----------
const G2 = mid(6, 420, 150, 215);
/** "R touch" cards, optional −1 marks. */
const TouchPills: React.FC<{ y: number; start: number[]; tail?: string; minus?: (number | null)[] }> = ({ y, start, tail = '', minus }) => {
  const f = useCurrentFrame();
  return (
    <>
      {(['R', 'B', 'G'] as Col[]).map((c, i) => {
        const m = minus?.[i];
        return (
          <div key={c} style={{ ...box(200 + i * 520, y, 480, 100, FILL[c]), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'pre', opacity: ease(f, start[i], 9), transform: `scale(${1 + 0.08 * (m == null ? 0 : bump(f, m, 30))})` }}>
            <span style={{ color: RIM[c] }}>{c}</span>{` touch${tail}`}
            {m != null && <div style={{ position: 'absolute', left: 180, top: 104, fontSize: 84, lineHeight: 1, color: RED, opacity: ease(f, m, 6) }}>−1</div>}
          </div>
        );
      })}
    </>
  );
};

const SolGlue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const [r, b, gr] = [wf(S, 0, 'two reds'), wf(S, 0, 'two blues'), wf(S, 0, 'two greens')];
  const w = sq(S, 1, 'six times five four three two one').slice(2);
  const swap = wf(S, 1, 'swap');
  const [, , d1, d2] = sq(S, 1, 'pairs by two three');
  const dv = [d1, d2, d2 + 14];
  const [l3, l5] = [L(S, 2), L(S, 4)];
  const glue = wf(S, 2, 'glue');
  const loose = wf(S, 2, 'loose');
  const v = sq(S, 3, 'five four three two one');
  const [bl, gn] = [wf(S, 4, 'blues'), wf(S, 4, 'greens')];
  return (
    <AbsoluteFill>
      <Over>
        {f < glue && <Street g={G2} seq="R R B B G G" paint={[r, r + 6, b, b + 6, gr, gr + 6]} subs={f < l3 ? wf(S, 1, 'different') : undefined} loose={f >= swap && f < l3 ? { R: swap, B: swap + 6, G: swap + 12 } : undefined} touch={{ R: wf(S, 2, 'touch') }} />}
        {f >= glue && f < bl && <Street g={G2} seq="RR B B G G" glueAt={glue} count={wf(S, 2, 'five pieces')} loose={{ B: loose, G: loose + 8 }} />}
        {f >= bl && f < gn && <Street g={G2} seq="R R BB G G" glueAt={bl} />}
        {f >= gn && <Street g={G2} seq="R R B B GG" glueAt={gn} />}
      </Over>
      {f < glue && <>
        <Eq mid x={0} y={520} size={72} parts={[['6', wf(S, 1, 'six times')], ...[5, 4, 3, 2, 1].map((n, i): Part => [T`\times ${n}`, w[i]]), ['= 720', wf(S, 1, 'seven hundred'), C.violet]]} />
        <Eq mid x={0} y={660} size={72} parts={[['720', wf(S, 1, 'divide')], ...dv.map((s): Part => [T`\div 2`, s]), ['= 90', wf(S, 1, 'ninety'), C.violet]]} />
      </>}
      {f >= glue && f < l5 && <>
        <Eq mid x={0} y={505} size={72} parts={[['5', v[0]], ...[4, 3, 2, 1].map((n, i): Part => [T`\times ${n}`, v[i + 1]]), ['= 120', wf(S, 3, 'one hundred'), C.violet]]} />
        <Eq mid x={0} y={645} size={72} parts={[[T`\dfrac{120}{4}`, wf(S, 3, 'over four')], ['= 30', wf(S, 3, 'thirty'), RED], [T`\;\text{rows: reds touch}`, wf(S, 3, 'rows'), GREY]]} />
      </>}
      {f >= l5 && <>
        <TouchPills y={510} start={[l5, bl, gn]} tail=": 30" />
        <Eq mid x={0} y={680} size={96} gap={20} parts={[['90', wf(S, 4, 'ninety')], ['-', wf(S, 4, 'minus'), RED], [T`3 \times 30`, wf(S, 4, 'three times')], ['= 0', wf(S, 4, 'zero'), RED], [T`\;\text{?!}`, wf(S, 4, 'too much'), RED]]} />
      </>}
    </AbsoluteFill>
  );
};

const PairChip: React.FC<{ x: number; y: number; p: string; start: number }> = ({ x, y, p, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...box(x, y, 190, 96, C.line), fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: ease(f, start, 8) }}>
      {[...p].map((c) => <span key={c} style={{ color: RIM[c as Col] }}>{c}</span>)}
    </div>
  );
};

const SolFix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const [rd, bl] = sq(S, 0, 'reds blues');
  const [taken, twice] = sq(S, 0, 'taken twice');
  const [l2, l3] = [L(S, 1), L(S, 2)];
  const four = wf(S, 1, 'four pieces');
  const all = wf(S, 2, 'all three');
  const glue3 = wf(S, 3, 'three glued');
  const [n24, over, n12, ways, pick, n36] = sq(S, 1, 'twenty-four over twelve three pick thirty-six');
  const [s3, s2, s1, s6] = sq(S, 3, 'make three two one six').slice(1);
  const [t36, tm, t30] = sq(S, 3, 'thirty-six minus thirty');
  const tallies: [string, string, string, number][] = [
    ['−3', RED, 'taken away', wf(S, 2, 'three times')],
    ['+3', GOOD, 'added back', wf(S, 2, 'back three', 1)],
    ['−1', RED, 'once more', wf(S, 3, 'once more')],
  ];
  const when = wf(S, 4, 'know exactly');
  const o3 = 1 - ease(f, when - 10, 8);
  return (
    <AbsoluteFill>
      <Over>
        {f < l2 && <Street g={G2} seq="G R R B B G" touch={{ R: rd, B: bl }} />}
        {f >= l2 && f < l3 && <Street g={G2} seq="RR BB G G" glueAt={l2} count={four} loose={{ G: wf(S, 1, 'loose') }} />}
        {f >= l3 && f < glue3 && <Street g={G2} seq="R R B B G G" touch={{ R: all, B: all + 7, G: all + 14 }} />}
        {f >= glue3 && <Street g={G2} seq="RR BB GG" glueAt={glue3} count={glue3 + 12} />}
      </Over>
      {f < four && <>
        <TouchPills y={490} start={[-99, -99, -99]} minus={[taken, twice, null]} />
        <Pill x={560} y={730} color={GOOD} style={{ fontSize: 60, opacity: ease(f, wf(S, 0, 'add it'), 8) }}>so add it back once: +1</Pill>
      </>}
      {f >= four && f < wf(S, 2, 'taken') - 4 && <>
        <Eq x={200} y={505} size={68} parts={[[T`4 \times 3 \times 2 \times 1`, n24 - 12], ['= 24', n24, C.violet]]} />
        <Eq x={200} y={630} size={68} parts={[[T`\dfrac{24}{2}`, over], ['= 12', n12, C.violet]]} />
        <Pill x={1080} y={500} color={GOOD} style={{ fontSize: 56 }}>add them back: +</Pill>
        {['RB', 'RG', 'BG'].map((p, i) => <PairChip key={p} x={1080 + i * 215} y={610} p={p} start={[ways, wf(S, 1, 'ways'), pick][i]} />)}
        <Eq x={1080} y={720} size={84} parts={[[T`3 \times 12`, pick + 8], ['= 36', n36, GOOD]]} />
      </>}
      <div style={{ opacity: o3 }}>
        {tallies.map(([t, c, l, s], i) => (
          <div key={t} style={{ position: 'absolute', left: 330 + i * 440, top: 505, width: 380, textAlign: 'center', opacity: ease(f, s, 6), transform: `scale(${pop(f, s)})` }}>
            <div style={{ fontSize: 120, fontWeight: 900, color: c, lineHeight: 1.05 }}>{t}</div>
            <div style={{ fontSize: 52, fontWeight: 800, color: GREY }}>{l}</div>
          </div>
        ))}
        <Eq x={330} y={720} size={72} parts={[['3', s3], [T`\times 2`, s2], [T`\times 1`, s1], ['= 6', s6, RED]]} />
        <Eq x={1080} y={703} size={72} parts={[['36', t36], ['- 6', tm, RED], ['{}=', wf(S, 3, 'is thirty')], ['30', t30, GOOD, true]]} />
      </div>
      <Pill x={330} y={590} color={C.violet} style={{ fontSize: 60, width: 1260, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, when, 9) }}>Know each color’s exact count? Glue!</Pill>
      <Chime at={lineEnd(S, 3)} />
    </AbsoluteFill>
  );
};

/** A wrong choice, struck out at `strike`. */
const Chip: React.FC<{ ch: string; v: string; strike: number }> = ({ ch, v, strike }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', padding: '0 14px' }}>
      <span style={{ color: GREY, fontSize: 52, marginRight: 18 }}>{ch}</span>{v}
      <span style={{ position: 'absolute', left: 0, top: '50%', height: 9, borderRadius: 5, background: RED, width: `${100 * ease(f, strike, 10)}%` }} />
    </span>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const at = [wf(S, 0, 'choice e'), wf(S, 1, 'choice d'), wf(S, 2, 'choice b'), wf(S, 3, 'choice a')];
  const strike = [wf(S, 0, 'forgets'), wf(S, 1, 'stops'), wf(S, 2, 'took'), wf(S, 3, 'took')];
  const say = ['neighbors can’t match!', 'the last − 6 is missing', 'took those 6 away twice', 'took them away 3 times'];
  const sayAt = [wf(S, 0, 'neighbors'), wf(S, 1, 'never takes'), wf(S, 2, 'twice'), wf(S, 3, 'three times')];
  const g: Geo = { x: 140, base: 384, w: 78, pitch: 118 };
  return (
    <AbsoluteFill>
      {at.map((s, i) => {
        const [x, y] = [90 + (i % 2) * 885, i < 2 ? 125 : 487];
        return (
          <div key={i} style={{ ...box(x, y, 855, 345, RED), opacity: ease(f, s, 9) }}>
            <div style={{ position: 'absolute', left: 24, top: 10 }}><Chip ch={'EDBA'[i]} v={['90', '36', '24', '18'][i]} strike={strike[i]} /></div>
            <Text x={422} y={258} w={840} align="center" size={52} weight={900} color={RED} style={{ opacity: ease(f, sayAt[i], 8) }}>{say[i]}</Text>
          </div>
        );
      })}
      <Over o={ease(f, at[0], 9)}>
        <Street g={g} seq="R R B G B G" touch={{ R: sayAt[0] }} />
        <XMark cx={890} cy={327} s={68} start={wf(S, 0, 'match')} />
      </Over>
      <Eq x={1060} y={240} size={76} parts={[['90 - 90', at[1] + 12], ['+ 36', wf(S, 1, 'adds'), GOOD]]} />
      <Eq x={175} y={605} size={76} parts={[[T`36 - 2 \times 6`, strike[2]], ['= 24', sayAt[2]]]} />
      <Eq x={1060} y={605} size={76} parts={[[T`36 - 3 \times 6`, strike[3]], ['= 18', sayAt[3]]]} />
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mid(5, 440, 130, 230);
  const five = wf(scene, 0, 'five houses');
  const pots = sq(scene, 0, 'red blue green yellow');
  const line = (y: number, s: number, t: string, w = 700) => <Text x={960} y={y} w={1500} align="center" size={58} weight={w} style={{ opacity: ease(f, s, 9) }}>{t}</Text>;
  return (
    <AbsoluteFill>
      {line(130, five, '5 houses, 4 colors', 900)}
      <Over>
        <g opacity={ease(f, five, 9)}><Street g={g} seq=". . . . ." /></g>
        {(['R', 'B', 'G', 'Y'] as Col[]).map((c, i) => <Pot key={c} cx={690 + i * 180} cy={560} c={c} start={pots[i]} />)}
      </Over>
      {line(612, wf(scene, 1, 'neighbors'), R1)}
      {line(684, wf(scene, 1, 'no color'), R2)}
      {line(756, wf(scene, 1, 'how many'), 'How many ways?', 900)}
    </AbsoluteFill>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const g = mid(5, 420, 140, 225);
  const [four, three, each, next] = sq(S, 0, 'four three each next');
  const s = [four, three, each, next, next + 7];
  const l2 = L(S, 1);
  const r = sq(S, 1, 'at one three five').slice(1);
  const tw = wf(S, 2, 'two');
  const fr = wf(S, 2, 'four each');
  const [th, nine] = sq(S, 2, 'three nine');
  const t = [wf(S, 3, 'three times'), wf(S, 3, 'takes six'), wf(S, 3, 'six')];
  const end = lineEnd(S, 5);
  return (
    <AbsoluteFill>
      <Over>
        <Street g={g} seq="R . R . R" paint={[r[0], 0, r[1], 0, r[2]]} nums={0} />
        {s.map((k, i) => <Ways key={i} cx={hx(g, i)} y={195} n={i ? 3 : 4} start={k} o={1 - ease(f, l2, 8)} />)}
        <Ways cx={hx(g, 1)} y={195} n={3} start={Math.max(tw, th)} />
        <Ways cx={hx(g, 3)} y={195} n={3} start={Math.max(fr, th) + 5} />
      </Over>
      <Eq mid x={0} y={500} size={68} parts={[['4', four], ...s.slice(1).map((k): Part => [T`\times 3`, k]), ['= 324', wf(S, 0, 'three hundred'), C.violet]]} />
      <Eq x={420} y={605} size={68} parts={[[T`3 \times 3`, th], ['= 9', nine, C.violet]]} />
      <Eq x={1080} y={605} size={68} parts={[[T`4 \times 9`, wf(S, 2, 'four colors')], ['= 36', wf(S, 2, 'thirty-six'), RED]]} />
      <Eq x={420} y={738} size={68} o={1 - ease(f, L(S, 4) - 8, 8)} parts={[['3 + 3', t[0]], ['= 6', t[2], RED], [T`\;\text{houses, but we have only 5}`, t[2] + 10]]} />
      <Eq mid x={0} y={712} size={84} gap={22} parts={[['324', wf(S, 4, 'three hundred')], ['-', wf(S, 4, 'minus'), RED], ['36', wf(S, 4, 'thirty-six')], ['=', wf(S, 4, 'is')], ['288', wf(S, 5, 'two hundred'), GOOD, true]]} />
      <Confetti x={1700} y={480} start={end} seed={11} />
      <Chime at={end} />
    </AbsoluteFill>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: [string, string, number][] = [['1', 'Easier rule first', wf(scene, 0, 'start with')], ['2', 'Take away the rule breakers', wf(scene, 0, 'take away')], ['?', 'Any row taken away twice?', wf(scene, 1, 'did')]];
  return (
    <AbsoluteFill>
      {cards.map(([n, t, s], i) => (
        <div key={n} style={{ ...box(400, 140 + i * 150, 1120, 128, i === 2 ? C.violet : C.line), display: 'flex', alignItems: 'center', gap: 34, paddingLeft: 30, fontSize: 64, fontWeight: 900, ...fadeUp(f, s, 9) }}>
          <span style={{ width: 84, height: 84, borderRadius: '50%', background: C.violet, color: '#fff', textAlign: 'center', lineHeight: '84px' }}>{n}</span>{t}
        </div>
      ))}
      <SignOff start={wf(scene, 1, 'happy painting')} text="Happy painting!" />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-free': SolFree,
  'sol1-where': SolWhere,
  'sol1-count': SolCount,
  'sol1-sum': SolSum,
  'sol2-glue': SolGlue,
  'sol2-fix': SolFix,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: only the greens touch ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Paint', 'This', <span key="c" style={{ color: RED }}>Street</span>]}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', left: 0, top: 0 }}>
      <rect x={560} y={620} width={700} height={16} rx={8} fill="#b9c0cf" />
      {(['R', 'B', 'R', 'G', 'G', 'B'] as Col[]).map((c, i) => <House key={i} cx={624 + i * 114} base={620} w={102} h={230} c={c} />)}
      <path d="M 966 326 v -34 h 114 v 34" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* paint roller */}
      <g transform="translate(770 130) rotate(-14)">
        <path d="M 110 0 h 34 v 62 h -144 v 34" stroke={GREY} strokeWidth={14} fill="none" strokeLinejoin="round" />
        <rect x={-110} y={-38} width={220} height={76} rx={18} fill={FILL.G} stroke={RIM.G} strokeWidth={6} />
        <rect x={-15} y={88} width={30} height={56} rx={12} fill={C.ink} />
      </g>
    </svg>
  </ThumbFrame>
);
