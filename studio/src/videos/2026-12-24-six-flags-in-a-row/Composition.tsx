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

export const SLUG = '2026-12-24-six-flags-in-a-row';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

const RED = C.red;
const GOOD = C.green;
const GREY = '#6f7787';
const GLUE = '#fff3c4';
const VALS = ['6', '24', '30', '36', '90'];
type Col = 'R' | 'B' | 'G' | 'Y';
const FILL: Record<Col, string> = { R: '#e8604c', B: '#3b82f6', G: '#2f9e6e', Y: '#f2b632' };
const RIM: Record<Col, string> = { R: '#b03a29', B: '#1d4fae', G: '#1d6e4b', Y: '#b07c0c' };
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

// ---------- flags on a string ----------
const Over: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
/** One pennant; (x, y) = its top-left corner, where it meets the string. */
const Flag: React.FC<{ x: number; y: number; w?: number; h?: number; c: Col; sub?: string; scale?: number; sway?: number }> = ({ x, y, w = 140, h = 164, c, sub, scale = 1, sway = 0 }) => (
  <g transform={`translate(${x + w / 2} ${y}) rotate(${sway}) translate(0 ${h / 2}) scale(${scale})`}>
    <path d={`M ${-w / 2 + 3} ${-h / 2} H ${w / 2 - 3} V ${h * 0.24} L 0 ${h / 2 - 3} L ${-w / 2 + 3} ${h * 0.24} Z`} fill={FILL[c]} stroke={RIM[c]} strokeWidth={w > 90 ? 6 : 4} strokeLinejoin="round" />
    <text y={h * 0.1} textAnchor="middle" fontSize={Math.max(48, w * 0.52)} fontWeight={900} fill={INK[c]}>
      {c}{sub && <tspan fontSize={48} dx={2} dy={10}>{sub}</tspan>}
    </text>
  </g>
);

type Geo = { w?: number; h?: number; gap?: number };
/** "RR B B G G" from left to right; a doubled letter = one glued pair. */
const place = (seq: string, x: number, { w = 140, gap = 30 }: Geo = {}) => {
  let p = x;
  return seq.split(' ').map((t) => {
    const q = { c: t[0] as Col, glued: t.length === 2, x: p, w: t.length * w };
    p += q.w + gap;
    return q;
  });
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
const SAG = 16;
const sagAt = (cx: number, x: number, span: number) => {
  const t = (cx - x + 40) / (span + 80);
  return 4 * SAG * t * (1 - t);
};
/** The string: pegs 40 px outside the flags. */
const Line: React.FC<{ x: number; y: number; span: number }> = ({ x, y, span }) => (
  <g>
    <path d={`M ${x - 40} ${y} Q ${x + span / 2} ${y + 2 * SAG} ${x + span + 40} ${y}`} stroke="#8d6e4f" strokeWidth={7} fill="none" strokeLinecap="round" />
    <circle cx={x - 40} cy={y} r={11} fill="#8d6e4f" /><circle cx={x + span + 40} cy={y} r={11} fill="#8d6e4f" />
  </g>
);

type RowProps = Geo & {
  seq: string; x?: number; y?: number; span?: number; start?: number | number[]; subs?: string[];
  touch?: number | Partial<Record<Col, number>>; count?: number; glueAt?: number; loose?: Partial<Record<Col, number>>; looseText?: Partial<Record<Col, number>>;
};
/** A hung row: glued pairs, red brackets under touching twins, violet piece numbers above, arcs joining loose twins below. */
const FlagRow: React.FC<RowProps> = ({ seq, x = FX, y = FY, span = 990, start = -99, subs, touch, count, glueAt = -99, loose, looseText, ...g }) => {
  const f = useCurrentFrame();
  const { w = 140, h = 164 } = g;
  const ps = place(seq, x, g);
  const mid = (p: { x: number; w: number }) => p.x + p.w / 2;
  const by = y + SAG + h + 12;
  return (
    <g>
      <Line x={x} y={y} span={span} />
      {ps.map((p, i) => {
        const e = ease(f, Array.isArray(start) ? start[i] : start, 9);
        const cx = mid(p);
        const fy = y + sagAt(cx, x, span);
        return (
          <g key={i} opacity={e} transform={`translate(0 ${(1 - e) * -30})`}>
            {p.glued ? (
              <g transform={`translate(${cx} ${fy + h / 2}) scale(${0.9 + 0.1 * pop(f, glueAt)}) translate(${-cx} ${-fy - h / 2})`}>
                <rect x={p.x - 7} y={fy - 7} width={p.w + 14} height={h + 14} rx={16} fill="#fff" stroke={C.ink} strokeWidth={6} />
                <Flag x={p.x} y={fy} w={w} h={h} c={p.c} /><Flag x={cx} y={fy} w={w} h={h} c={p.c} />
                <rect x={cx - 10} y={fy + h * 0.2} width={20} height={h * 0.4} rx={10} fill={GLUE} stroke={C.ink} strokeWidth={4} />
              </g>
            ) : <Flag x={p.x} y={fy} w={w} h={h} c={p.c} sub={subs?.[i]} />}
          </g>
        );
      })}
      {ps.map((p, i) => {
        const n = ps[i + 1];
        const s = typeof touch === 'number' ? touch : touch?.[p.c];
        if (s === undefined || !n || n.c !== p.c) return null;
        return <path key={`t${i}`} d={`M ${mid(p)} ${by} V ${by + 22} H ${mid(n)} V ${by}`} stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s, 6)} />;
      })}
      {count !== undefined && ps.map((p, i) => (
        <text key={`n${i}`} x={mid(p)} y={y - 20} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.violet} opacity={ease(f, count + 5 * i, 6)}>{i + 1}</text>
      ))}
      {loose && (Object.keys(loose) as Col[]).map((c) => {
        const [a, b] = ps.filter((p) => p.c === c).map(mid);
        const t = looseText?.[c];
        return (
          <g key={c}>
            <path d={`M ${a} ${by} C ${a} ${by + 40}, ${b} ${by + 40}, ${b} ${by} M ${a - 14} ${by + 15} L ${a} ${by} L ${a + 14} ${by + 15} M ${b - 14} ${by + 15} L ${b} ${by} L ${b + 14} ${by + 15}`} stroke={RIM[c]} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, loose[c]!, 8)} />
            {t !== undefined && <text x={(a + b) / 2} y={by + 88} textAnchor="middle" fontSize={54} fontWeight={900} fill={RIM[c]} opacity={ease(f, t, 8)}>÷2</text>}
          </g>
        );
      })}
    </g>
  );
};
/** Main row spot: 6 slots of 140 px, pitch 170, x 100–1090, string at y 230. */
const FX = 100;
const FY = 230;
const MX = 1180; // left edge of the side panel

// ---------- maths and labels ----------
type Part = [tex: string, start: number, color?: string, box?: boolean];
/** KaTeX parts on one line, each fading in when it is spoken; a leading operator gets `{}` so KaTeX spaces it on both sides. */
const Eq: React.FC<{ x: number; y: number; size?: number; o?: number; gap?: number; parts: Part[] }> = ({ x, y, size = 60, o = 1, gap = 0, parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o }}>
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
const RULE = 'How many rows have no two flags of the same color side by side?';

const LooseRow: React.FC<{ x: number; y: number; cols: string; w?: number; h?: number; gap?: number; pulse?: Partial<Record<Col, number>>; start?: number[] }> = ({ x, y, cols, w = 120, h = 140, gap = 34, pulse, start }) => {
  const f = useCurrentFrame();
  return <>{[...cols].map((c, i) => <g key={i} opacity={start ? ease(f, start[i], 8) : 1}><Flag x={x + i * (w + gap)} y={y} w={w} h={h} c={c as Col} scale={1 + (pulse?.[c as Col] === undefined ? 0 : 0.16 * bump(f, pulse[c as Col]!))} /></g>)}</>;
};

/** "R touch 30" chips of solution 2, stacked in the side panel; `minus` adds a −1 beside a chip. */
const TouchChips: React.FC<{ start: number[]; y?: number; o?: number; minus?: (number | null)[] }> = ({ start, y = 180, o = 1, minus }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: o }}>
      {(['R', 'B', 'G'] as Col[]).map((c, i) => {
        const m = minus?.[i];
        return (
          <div key={c} style={{ position: 'absolute', left: MX, top: y + i * 112, width: 420, height: 96, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `6px solid ${FILL[c]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start[i], 9), transform: `scale(${1 + (m == null ? 0 : 0.06 * bump(f, m, 30))})` }}>
            <span><span style={{ color: RIM[c] }}>{c}{c}</span> touch: 30</span>
            {m != null && <div style={{ position: 'absolute', left: 450, top: -4, fontSize: 80, lineHeight: 1, color: RED, opacity: ease(f, m, 6), transform: `scale(${pop(f, m)})` }}>−1</div>}
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols: Col[] = ['R', 'B', 'B', 'G', 'R', 'G'];
  const say = sq(scene, 0, 'red blue green');
  const hit = wf(scene, 0, 'matching');
  const p = ease(f, hit - 14, 12);
  const [X, Y, W, H] = [210, 300, 200, 234];
  return (
    <AbsoluteFill>
      <Over>
        <Line x={X} y={Y} span={1500} />
        {cols.map((c, i) => {
          const x = X + i * 260 + (i === 1 ? 30 * p : i === 2 ? -30 * p : 0);
          return <Flag key={i} x={x} y={Y + sagAt(x + W / 2, X, 1500)} w={W} h={H} c={c} sway={(i === 1 || i === 2 ? 1 - p : 1) * 5 * Math.sin(f / 13 + i * 0.7)} scale={1 + 0.1 * bump(f, say['RBG'.indexOf(c)], 20)} />;
        })}
        <path d={`M 600 ${Y + H + 34} v 30 h 200 v -30`} stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, hit, 6)} />
        <XMark cx={700} cy={690} s={130} start={hit + 4} />
      </Over>
    </AbsoluteFill>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const say = sq(scene, 1, 'red blue green');
  const tint = (c: Col, s: number, t: string) => <span style={{ color: f >= s ? RIM[c] : C.ink, fontWeight: 800 }}>{t}</span>;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 42px', fontSize: 54, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        Six flags hang in a row: {tint('R', say[0], '2 red')}, {tint('B', say[1], '2 blue')} and {tint('G', say[2], '2 green')}. Flags of the same color look the same. <Mark on={wf(scene, 3, 'no two')}><span style={{ fontWeight: 600 }}>No two flags of the same color may hang next to each other.</span></Mark> <Mark on={wf(scene, 3, 'how many')}><span style={{ fontWeight: 600 }}>How many different rows are possible?</span></Mark>
      </div>
      <Over><LooseRow x={515} y={525} cols="RRBBGG" pulse={{ R: say[0], B: say[1], G: say[2] }} /></Over>
      <ChRow x={345} y={705} w={230} gap={20} pulse={sq(scene, 4, 'six twenty-four thirty thirty-six ninety')} />
    </AbsoluteFill>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 350;
  const words = sq(scene, 0, 'red blue red green blue green');
  const bad = sq(scene, 0, 'but red blue blue').slice(1);
  const swap = wf(scene, 1, 'swapping');
  const sw = ease(f, swap + 6, 44);
  const lift = Math.sin(Math.PI * sw) * 150;
  const same = wf(scene, 1, 'same row');
  const o1 = 1 - ease(f, L(scene, 1) + 24, 8);
  return (
    <AbsoluteFill>
      <Text x={100} y={122} w={1760} size={54} weight={800}>{RULE}</Text>
      <Over>
        <Line x={FX} y={Y} span={990} />
        {(['R', 'B', 'R', 'G', 'B', 'G'] as Col[]).map((c, i) => {
          const px = FX + 170 * (i === 0 ? 2 * sw : i === 2 ? 2 - 2 * sw : i);
          const dy = i === 0 ? -lift : i === 2 ? lift : 0;
          return <g key={i} opacity={ease(f, words[i], 8)}><Flag x={px} y={Y + sagAt(px + 70, FX, 990) + dy} c={c} /></g>;
        })}
        <Tick cx={590} cy={600} s={100} start={wf(scene, 0, 'works')} />
      </Over>
      <Over o={o1}>
        <g opacity={ease(f, bad[0] - 6, 8)}><FlagRow seq="R B B" x={1290} y={Y} span={480} start={bad} touch={bad[2] + 10} /></g>
        <XMark cx={1615} cy={632} s={90} start={wf(scene, 0, 'out')} />
      </Over>
      <Pill x={1240} y={390} color={GOOD} style={{ fontSize: 60, opacity: ease(f, same, 8), transform: `scale(${pop(f, same)})` }}>= same row</Pill>
      <ChRow x={345} y={705} w={230} gap={20} />
    </AbsoluteFill>
  );
};

const PauseQ: React.FC<{ scene: Scene; cols: string; head: string; chips?: boolean }> = ({ scene, cols, head, chips }) => (
  <AbsoluteFill>
    <Text x={100} y={130} w={1760} size={54} weight={800}>{RULE}</Text>
    <Text x={100} y={270} w={1200} size={54} weight={700} color={GREY}>{head}</Text>
    <Over><LooseRow x={100} y={385} cols={cols} w={140} h={164} gap={40} /></Over>
    {chips && <ChRow x={100} y={620} w={212} gap={16} />}
    <Countdown scene={scene} seconds={5} x={1590} y={590} tick={TICK} />
  </AbsoluteFill>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} cols="RRBBGG" chips head="2 red, 2 blue, 2 green" />;
const Try2: SceneComponent = ({ scene }) => <PauseQ scene={scene} cols="RRBBGY" head="2 red, 2 blue, 1 green, 1 yellow" />;

const SolStart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const three = wf(S, 1, 'three colors');
  const two = wf(S, 1, 'has two', 1);
  const starts = wf(S, 1, 'six starts');
  const [r, b] = sq(S, 2, 'red blue');
  const other = wf(S, 2, 'any other');
  const swapped = wf(S, 2, 'color names');
  const back = L(S, 3);
  const finish = wf(S, 3, 'ways to');
  const alt = f >= swapped && f < back;
  const hung: [Col, Col] = alt ? ['G', 'R'] : ['R', 'B'];
  const flip = alt ? pop(f, swapped) : f >= back ? pop(f, back) : 1;
  const multiply = wf(S, 3, 'multiply');
  return (
    <AbsoluteFill>
      <Over>
        <Line x={FX} y={FY} span={990} />
        {range(6).map((i) => {
          const x = FX + i * 170;
          const y = FY + sagAt(x + 70, FX, 990);
          const q = i > 1 ? bump(f, finish + 7 * (i - 2), 30) : 0;
          return (
            <g key={i}>
              <path d={`M ${x + 3} ${y} V ${y + 121} L ${x + 70} ${y + 161} L ${x + 137} ${y + 121} V ${y}`} fill={C.violet} fillOpacity={0.35 * q} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" opacity={ease(f, 8 + 6 * i, 8)} />
              {i < 2 && <text x={x + 70} y={y + 108} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.violet} opacity={ease(f, [three, two][i], 7) * (1 - ease(f, [r, b][i] - 4, 6))}>{[3, 2][i]}</text>}
              {i < 2 && f >= [r, b][i] && <g opacity={ease(f, [r, b][i], 8)}><Flag x={x} y={y} c={hung[i]} scale={0.8 + 0.2 * flip} /></g>}
              {i > 1 && <text x={x + 70} y={y + 105} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.violet} opacity={ease(f, finish, 8)}>?</text>}
            </g>
          );
        })}
        {/* the six starts */}
        {['RB', 'RG', 'BR', 'BG', 'GR', 'GB'].map((p, i) => {
          const x = MX + 20 + (i % 3) * 225;
          const y = 200 + Math.floor(i / 3) * 150;
          const on = i === 0 ? f >= r && !alt : p === 'GR' && alt;
          return (
            <g key={p} opacity={ease(f, starts + 4 * i, 7)}>
              <rect x={x - 14} y={y - 16} width={188} height={124} rx={18} fill={on ? '#efecff' : '#fff'} stroke={on ? C.violet : C.line} strokeWidth={5} />
              {[0, 1].map((j) => <Flag key={j} x={x + 82 * j} y={y} w={76} h={92} c={p[j] as Col} scale={1 + 0.12 * bump(f, other + 5 * i, 24)} />)}
            </g>
          );
        })}
      </Over>
      <Eq x={FX} y={480} size={70} parts={[['3', three], [T`\times 2`, two], [T`= 6 \text{ starts}`, starts, C.violet]]} />
      <Eq x={FX} y={620} size={70} parts={[[T`6 \text{ starts}`, multiply, C.violet], [T`\times {?} \text{ finishes}`, multiply + 9]]} />
    </AbsoluteFill>
  );
};

// ---------- the tree ----------
const NW = 76;
const NH = 92;
/** Tree node: a mini flag centred on (cx, cy); struck = ruled out. */
const Node: React.FC<{ cx: number; cy: number; c: Col; start: number; struck?: number }> = ({ cx, cy, c, start, struck }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start, 8)}>
      <g opacity={struck === undefined ? 1 : 1 - 0.35 * ease(f, struck, 8)}><Flag x={cx - NW / 2} y={cy - NH / 2} w={NW} h={NH} c={c} /></g>
      {struck !== undefined && <path d={`M ${cx - 44} ${cy - 50} L ${cx + 44} ${cy + 46} M ${cx + 44} ${cy - 50} L ${cx - 44} ${cy + 46}`} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={ease(f, struck, 6)} />}
    </g>
  );
};
const Link: React.FC<{ a: [number, number]; b: [number, number]; start: number }> = ({ a, b, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 9);
  const [x1, y1, x2, y2] = [a[0] + 48, a[1], b[0] - 48, b[1]];
  return <path d={`M ${x1} ${y1} L ${x1 + (x2 - x1) * p} ${y1 + (y2 - y1) * p}`} stroke={GREY} strokeWidth={6} strokeLinecap="round" opacity={p > 0 ? 1 : 0} />;
};
const Bank: React.FC<{ y: number; cols: string; start: number[]; end: number; pulse?: Partial<Record<Col, number>> }> = ({ y, cols, start, end, pulse }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start[0] - 6, 8) * (1 - ease(f, end - 8, 8))}>
      <rect x={1210} y={y - 140} width={620} height={280} rx={26} fill="#fff" stroke={C.line} strokeWidth={5} />
      <text x={1520} y={y - 78} textAnchor="middle" fontSize={50} fontWeight={800} fill={GREY}>left over</text>
      <LooseRow x={1520 - (cols.length * 134 - 24) / 2} y={y - 40} cols={cols} w={110} h={134} gap={24} start={start} pulse={pulse} />
    </g>
  );
};

const SolTree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const [r0, b0, , r1, , b1, , g1] = sq(S, 0, 'red blue one red one blue two greens');
  const [noB, okR, okG] = sq(S, 1, 'blue red green');
  const [u1, u2, u3] = sq(S, 3, 'green blue green');
  const [noG, forkR, forkB] = sq(S, 5, 'green red blue');
  const works = wf(S, 6, 'either order');
  const c1 = sq(S, 2, 'one blue two');
  const c2 = sq(S, 4, 'now one red one blue one green');
  const A: [number, number] = [220, 450];
  const [R3, G3]: [number, number][] = [[430, 250], [430, 631]];
  const [R4, B4]: [number, number][] = [[600, 532], [600, 730]];
  const up: [number, number][] = [[600, 250], [750, 250], [900, 250]];
  const leaves: [[number, number], [number, number], string][] = [[R4, [770, 483], 'BG'], [R4, [770, 581], 'GB'], [B4, [770, 681], 'RG'], [B4, [770, 779], 'GR']];
  const two = wf(S, 6, 'two ways');
  return (
    <AbsoluteFill>
      <Over>
        <Node cx={110} cy={450} c="R" start={r0} /><Node cx={A[0] - 26} cy={450} c="B" start={b0} />
        <Link a={A} b={[430, 450]} start={noB - 16} />
        <g opacity={f < okG + 30 ? 1 : 0.7}><Node cx={430} cy={450} c="B" start={noB - 10} struck={noB + 4} /></g>
        <Link a={A} b={R3} start={okR - 6} /><Node cx={R3[0]} cy={R3[1]} c="R" start={okR} />
        <Link a={A} b={G3} start={okG - 6} /><Node cx={G3[0]} cy={G3[1]} c="G" start={okG} />
        {up.map((p, i) => <g key={i}><Link a={i ? up[i - 1] : R3} b={p} start={[u1, u2, u3][i] - 6} /><Node cx={p[0]} cy={p[1]} c={'GBG'[i] as Col} start={[u1, u2, u3][i]} /></g>)}
        <Node cx={600} cy={631} c="G" start={noG - 10} struck={noG + 4} />
        <Link a={G3} b={R4} start={forkR - 6} /><Node cx={R4[0]} cy={R4[1]} c="R" start={forkR} />
        <Link a={G3} b={B4} start={forkB - 6} /><Node cx={B4[0]} cy={B4[1]} c="B" start={forkB} />
        {leaves.map(([a, p, s], i) => {
          const at = works + (i % 2) * 12 + (i > 1 ? 4 : 0);
          return <g key={s}><Link a={a} b={p} start={at - 4} /><Node cx={p[0]} cy={p[1]} c={s[0] as Col} start={at} /><Node cx={p[0] + 86} cy={p[1]} c={s[1] as Col} start={at + 3} /></g>;
        })}
        {[532, 730].map((y, i) => <path key={y} d={`M 915 ${y - 88} q 24 0 24 24 v 128 q 0 24 -24 24`} stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(f, two + 6 * i, 8)} />)}
        <Bank y={450} cols="RBGG" start={[r1, b1, g1, g1 + 4]} end={L(S, 2)} />
        <Bank y={330} cols="BGG" start={[c1[1], c1[2], c1[2] + 6]} end={L(S, 4)} pulse={{ B: wf(S, 2, 'only the', 1), G: wf(S, 2, 'greens apart') }} />
        <Bank y={600} cols="RBG" start={[c2[2], c2[4], c2[6]]} end={L(S, 7)} />
      </Over>
      <Text x={345} y={130} w={200} align="left" size={54} weight={900} color={C.violet} style={{ opacity: ease(f, wf(S, 2, 'case one'), 8) }}>Case 1</Text>
      <Text x={305} y={692} w={200} align="left" size={54} weight={900} color={C.violet} style={{ opacity: ease(f, wf(S, 4, 'case two'), 8) }}>Case 2</Text>
      <Text x={980} y={214} w={200} size={54} weight={900} color={C.violet} style={{ opacity: ease(f, wf(S, 3, 'one way'), 8) }}>1 way</Text>
      {[532, 730].map((y, i) => <Text key={y} x={965} y={y - 36} w={200} size={54} weight={900} color={C.violet} style={{ opacity: ease(f, two + 6 * i, 8) }}>2 ways</Text>)}
      <Eq x={1230} y={590} size={76} parts={[['2', wf(S, 7, 'two times')], [T`\times 2`, wf(S, 7, 'times two', 1)], [T`= 4 \text{ ways}`, wf(S, 7, 'four ways'), C.violet]]} />
    </AbsoluteFill>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const [one, four, five] = sq(S, 0, 'one four five');
  const thirty = wf(S, 1, 'thirty rows');
  const end = lineEnd(S, 1);
  const makes = wf(S, 0, 'makes');
  return (
    <AbsoluteFill>
      <Eq x={420} y={170} size={92} parts={[['1', one], ['+ 4', four], [T`= 5 \text{ finishes}`, five, C.violet]]} />
      <Eq x={420} y={360} size={92} parts={[[T`6 \text{ starts}`, wf(S, 0, 'six starts')], [T`\times 5`, wf(S, 0, 'five finishes'), C.violet], ['{}=', makes]]} />
      <div style={{ position: 'absolute', left: 1120, top: 350, width: 210, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `6px ${f >= thirty ? 'solid' : 'dashed'} ${f >= thirty ? GOOD : C.muted}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, makes, 8) }}>
        <div style={{ transform: `scale(${pop(f, thirty)})`, opacity: f >= thirty ? 1 : 0 }}><Tex tex="30" size={92} color={GOOD} /></div>
      </div>
      <ChRow x={345} y={640} w={230} gap={20} ok={[2, wf(S, 1, 'choice c')]} />
      <Confetti x={1560} y={420} start={end} seed={7} />
      <Chime at={end} />
    </AbsoluteFill>
  );
};

const SolGlue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const diff = wf(S, 1, 'were different', 1);
  const six = wf(S, 1, 'six times');
  const w6 = sq(S, 1, 'times five four three two one').slice(1);
  const swap = wf(S, 2, 'can swap', 1);
  const dv = [wf(S, 2, 'by two', 1), wf(S, 2, 'three times'), wf(S, 2, 'three times', 1)];
  const glue = wf(S, 3, 'glue');
  const loose = wf(S, 3, 'loose pairs');
  const w5 = sq(S, 4, 'five four three two one');
  const by4 = wf(S, 4, 'by four', 1);
  const z = sq(S, 5, 'ninety minus three times thirty is zero');
  const early = 1 - ease(f, glue - 8, 8);
  const L4 = L(S, 3);
  return (
    <AbsoluteFill>
      <div style={{ opacity: early }}>
        <Pill x={MX} y={178} color={C.violet} style={{ fontSize: 54, opacity: ease(f, wf(S, 0, 'every row'), 8) }}>every row</Pill>
        <Text x={MX + 10} y={288} w={60} size={72} weight={900} color={RED} style={{ opacity: ease(f, wf(S, 0, 'take away'), 8) }}>−</Text>
        <Pill x={MX + 70} y={298} color={RED} style={{ fontSize: 54, opacity: ease(f, wf(S, 0, 'bad ones'), 8) }}>bad rows</Pill>
        <Eq x={FX} y={540} parts={[['6', six], ...[5, 4, 3, 2, 1].map((n, i): Part => [T`\times ${n}`, w6[i]]), ['= 720', wf(S, 1, 'seven hundred'), C.violet]]} />
        <Eq x={FX} y={680} parts={[['720', wf(S, 2, 'so divide')], ...dv.map((s): Part => [T`\div 2`, s]), [T`= 90 \text{ rows}`, wf(S, 2, 'ninety'), C.violet]]} />
      </div>
      <Over>
        {f < L4 && <FlagRow seq="R R B B G G" start={range(6).map((i) => 6 * i)} subs={f >= diff ? ['1', '2', '1', '2', '1', '2'] : undefined} loose={{ R: swap, B: swap + 6, G: swap + 12 }} looseText={{ R: dv[0], B: dv[1], G: dv[2] }} />}
        {f >= L4 && f < glue && <FlagRow seq="R R B B G G" touch={{ R: wf(S, 3, 'touch') }} />}
        {f >= glue && <FlagRow seq="RR B B G G" glueAt={glue} count={wf(S, 3, 'five pieces')} loose={{ B: loose, G: loose + 8 }} looseText={{ B: by4, G: by4 + 6 }} />}
      </Over>
      <Eq x={FX} y={520} parts={[['5', w5[0]], ...[4, 3, 2, 1].map((n, i): Part => [T`\times ${n}`, w5[i + 1]]), ['= 120', wf(S, 4, 'one hundred'), C.violet]]} />
      <Eq x={FX} y={622} parts={[['120', wf(S, 4, 'divide')], [T`\div 4`, by4], [T`= 30 \text{ bad rows}`, wf(S, 4, 'thirty'), RED]]} />
      <TouchChips start={[wf(S, 4, 'bad rows'), wf(S, 5, 'blues'), wf(S, 5, 'greens')]} />
      <Eq x={FX} y={735} size={70} parts={[['90', z[0]], ['- 3', z[1], RED], [T`\times 30`, z[4]], ['= 0', z[6], RED]]} />
      <Pill x={860} y={738} color={RED} style={{ fontSize: 54, opacity: ease(f, wf(S, 5, 'is zero', 1) + 6, 8) }}>too much!</Pill>
    </AbsoluteFill>
  );
};

const SolFix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const [reds, blues, taken, twice] = sq(S, 0, 'reds blues taken twice');
  const glue2 = wf(S, 1, 'glue two');
  const l3 = L(S, 3);
  const all3 = wf(S, 3, 'three pairs');
  const glue3 = wf(S, 4, 'three glued');
  const [n3, n2, n1, n6] = sq(S, 4, 'make three two one six').slice(1);
  const o0 = 1 - ease(f, glue2 - 8, 8);
  const mid = 1 - ease(f, wf(S, 3, 'three times') - 14, 8);
  const tallies: [string, string, string, number][] = [
    ['−3', RED, 'taken away', wf(S, 3, 'three times')],
    ['+3', GOOD, 'added back', wf(S, 3, 'back three', 1)],
    ['−1', RED, 'once more', wf(S, 4, 'once more')],
  ];
  const when = wf(S, 5, 'when the');
  return (
    <AbsoluteFill>
      <Over>
        {f < glue2 && <FlagRow seq="G R R B B G" start={range(6).map((i) => wf(S, 0, 'a row') - 20 + 4 * i)} touch={{ R: reds, B: blues }} />}
        {f >= glue2 && f < l3 && <FlagRow seq="RR BB G G" glueAt={glue2} count={wf(S, 1, 'four pieces')} loose={{ G: wf(S, 1, 'loose') }} looseText={{ G: wf(S, 2, 'over two') }} />}
        {f >= l3 && f < glue3 && <FlagRow seq="R R B B G G" start={l3} touch={{ R: all3, B: all3 + 7, G: all3 + 14 }} />}
        {f >= glue3 && <FlagRow seq="RR BB GG" glueAt={glue3} count={glue3 + 12} />}
      </Over>
      <TouchChips start={[-99, -99, -99]} y={305} o={o0} minus={[taken, twice, null]} />
      <Pill x={FX} y={540} color={RED} style={{ fontSize: 60, opacity: ease(f, twice, 8) * o0 }}>taken away twice!</Pill>
      <div style={{ opacity: mid }}>
        <Pill x={MX} y={190} color={GOOD} style={{ fontSize: 54, opacity: ease(f, wf(S, 1, 'add those'), 8) }}>add them back: +</Pill>
        <Eq x={FX} y={520} parts={[[T`4 \times 3 \times 2 \times 1`, wf(S, 1, 'loose')], ['= 24', wf(S, 2, 'twenty-four'), C.violet]]} />
        <Eq x={FX} y={622} parts={[['24', wf(S, 2, 'over two') - 8], [T`\div 2`, wf(S, 2, 'over two')], ['= 12', wf(S, 2, 'twelve'), C.violet]]} />
        <Eq x={FX} y={735} size={70} parts={[[T`3 \times 12`, wf(S, 2, 'so add')], ['= 36', wf(S, 2, 'thirty-six'), GOOD]]} />
        {['RB', 'RG', 'BG'].map((p, i) => (
          <div key={p} style={{ position: 'absolute', left: MX + i * 215, top: 500, width: 190, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${C.line}`, background: C.card, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: ease(f, [wf(S, 2, 'three ways'), wf(S, 2, 'pick'), wf(S, 2, 'two pairs')][i], 8) }}>
            {[...p].map((c) => <span key={c} style={{ color: RIM[c as Col] }}>{c}</span>)}
          </div>
        ))}
        <Text x={MX} y={615} w={680} size={54} weight={800} color={GREY} style={{ opacity: ease(f, wf(S, 2, 'three ways'), 8) }}>3 ways to pick 2 pairs</Text>
      </div>
      {tallies.map(([t, c, l, s], i) => (
        <div key={t} style={{ position: 'absolute', left: FX + i * 345, top: 465, width: 320, textAlign: 'center', opacity: ease(f, s, 6), transform: `scale(${pop(f, s)})` }}>
          <div style={{ fontSize: 124, fontWeight: 900, color: c, lineHeight: 1.1 }}>{t}</div>
          <div style={{ fontSize: 52, fontWeight: 800, color: GREY }}>{l}</div>
        </div>
      ))}
      <Eq x={MX} y={250} size={66} parts={[['3', n3], [T`\times 2`, n2], [T`\times 1`, n1], ['= 6', n6, RED]]} />
      <Eq x={MX} y={480} size={76} parts={[['36', wf(S, 4, 'thirty-six')], ['- 6', wf(S, 4, 'minus six', 1), RED], ['{}=', wf(S, 4, 'is')], ['30', wf(S, 4, 'thirty again'), GOOD, true]]} />
      <Pill x={FX} y={735} color={C.violet} style={{ fontSize: 54, whiteSpace: 'nowrap', opacity: ease(f, when, 10) }}>Good for a long row with too many cases to follow</Pill>
    </AbsoluteFill>
  );
};

/** A wrong choice, struck out at `strike`. */
const Chip: React.FC<{ ch: string; v: string; strike: number }> = ({ ch, v, strike }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap', padding: '0 14px' }}>
      <span style={{ color: GREY, fontSize: 54, marginRight: 18 }}>{ch}</span>{v}
      <span style={{ position: 'absolute', left: 0, top: '50%', height: 9, borderRadius: 5, background: RED, width: `${100 * ease(f, strike, 10)}%` }} />
    </span>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const card = (i: number, ch: string, v: string, note: string, noteAt: number) => {
    const s = wf(S, i, `choice ${ch.toLowerCase()}`);
    return (
      <div style={{ position: 'absolute', left: i % 2 ? 980 : 70, top: i > 1 ? 490 : 125, width: 870, height: 345, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${RED}`, opacity: ease(f, s, 9) }}>
        <div style={{ position: 'absolute', left: 26, top: 14 }}><Chip ch={ch} v={v} strike={noteAt} /></div>
        <div style={{ position: 'absolute', left: 40, bottom: 18, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', color: RED, opacity: ease(f, noteAt, 9) }}>{note}</div>
      </div>
    );
  };
  const d = sq(S, 1, 'is ninety minus ninety plus thirty-six').slice(1);
  const six3 = wf(S, 3, 'six starts');
  const g = wf(S, 3, 'five finishes');
  return (
    <AbsoluteFill>
      {card(0, 'E', '90', 'matching flags can’t touch', wf(S, 0, 'forgets'))}
      {card(1, 'D', '36', 'never takes away the last 6', wf(S, 1, 'never'))}
      {card(2, 'B', '24', 'those 6 taken away twice', wf(S, 2, 'twice'))}
      {card(3, 'A', '6', 'stopped at the starts', wf(S, 3, 'stopped'))}
      <Over>
        <g opacity={ease(f, wf(S, 0, 'counts every'), 8)}>
          <FlagRow seq="B R R G B G" x={390} y={162} w={70} h={86} gap={10} span={470} touch={wf(S, 0, 'touch')} />
        </g>
      </Over>
      <Eq x={1020} y={240} size={62} parts={[['90', d[0]], ['- 90', d[1], RED], ['+ 36', d[3], GOOD], ['= 36', d[4] + 14]]} />
      <Eq x={110} y={605} size={62} parts={[['36', wf(S, 2, 'is what')], ['- 6', wf(S, 2, 'took'), RED], ['- 6', wf(S, 2, 'twice'), RED], ['= 24', wf(S, 2, 'twice') + 10]]} />
      <Eq x={1020} y={605} size={62} parts={[[T`6 \text{ starts}`, six3]]} />
      <div style={{ position: 'absolute', left: 1320, top: 596, border: `5px dashed ${GOOD}`, borderRadius: 20, padding: '2px 24px 8px', opacity: ease(f, g, 8), transform: `scale(${pop(f, g)})` }}><Tex tex={T`\times \; 5 \text{ finishes}`} size={56} color={GOOD} /></div>
    </AbsoluteFill>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [b, r, bl, g, y] = [wf(scene, 0, 'six flags'), ...sq(scene, 0, 'red blue green yellow')];
  return (
    <AbsoluteFill>
      <Text x={960} y={170} w={1700} align="center" size={64} weight={900}>
        {([['2 red', r], ['2 blue', bl], ['1 green', g], ['1 yellow', y]] as [string, number][]).map(([t, s], i) => <span key={t} style={{ opacity: ease(f, s - 6, 8), color: RIM['RBGY'[i] as Col] }}>{t}{i < 3 ? ', ' : ''}</span>)}
      </Text>
      <Over><LooseRow x={450} y={340} cols="RRBBGY" w={140} h={164} gap={36} start={range(6).map((i) => b + 4 * i)} pulse={{ R: r, B: bl, G: g, Y: y }} /></Over>
      <Text x={960} y={600} w={1400} align="center" size={62} weight={600} style={{ opacity: ease(f, L(scene, 1), 9) }}>How many rows have <Mark on={wf(scene, 1, "can't hang")}>no two flags of the same color side by side</Mark>?</Text>
    </AbsoluteFill>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const g1 = L(S, 1);
  const g2 = wf(S, 1, 'blues');
  const g3 = L(S, 2);
  const swap = wf(S, 0, 'can swap', 1);
  const [n180, m, n120, p, n24] = sq(S, 3, 'one minus one plus twenty-four');
  const end = lineEnd(S, 4);
  const more = wf(S, 1, 'sixty more');
  const tag = f < g1 ? 'all rows' : f < g2 ? 'reds touch' : f < g3 ? 'blues touch' : 'both pairs touch';
  return (
    <AbsoluteFill>
      <Over>
        {f < g1 && <FlagRow seq="R R B B G Y" start={range(6).map((i) => 4 * i)} loose={{ R: swap, B: swap + 6 }} />}
        {f >= g1 && f < g2 && <FlagRow seq="RR B B G Y" glueAt={g1} count={wf(S, 1, 'five pieces')} loose={{ B: wf(S, 1, 'loose') }} />}
        {f >= g2 && f < g3 && <FlagRow seq="R R BB G Y" glueAt={g2} count={g2 + 6} loose={{ R: g2 + 14 }} />}
        {f >= g3 && <FlagRow seq="RR BB G Y" glueAt={g3} count={wf(S, 2, 'four different')} />}
      </Over>
      <Pill x={MX} y={260} color={C.violet} style={{ fontSize: 58, whiteSpace: 'nowrap' }}>{tag}</Pill>
      <Eq x={FX} y={470} parts={[['720', wf(S, 0, 'seven hundred')], [T`\div 4`, wf(S, 0, 'four')], ['= 180', wf(S, 0, 'one hundred'), C.violet]]} />
      <Eq x={FX} y={560} parts={[['120', wf(S, 1, 'one hundred')], [T`\div 2`, wf(S, 1, 'two is')], ['= 60', wf(S, 1, 'sixty'), C.violet]]} />
      <Eq x={760} y={560} parts={[['60 + 60', more], ['= 120', wf(S, 1, 'more'), RED]]} />
      <Eq x={FX} y={650} parts={[[T`4 \times 3 \times 2 \times 1`, wf(S, 2, 'four different')], ['= 24', wf(S, 2, 'twenty-four rows'), GOOD]]} />
      <Text x={860} y={653} w={660} size={54} weight={800} color={GOOD} style={{ opacity: ease(f, wf(S, 2, 'add them'), 8) }}>add back once</Text>
      <Eq x={FX} y={742} size={62} gap={18} parts={[['180', n180], ['-', m, RED], ['120', n120], ['+', p, GOOD], ['24', n24], ['=', wf(S, 3, "that's")], ['84', wf(S, 4, 'eighty-four'), GOOD, true]]} />
      <Confetti x={1560} y={560} start={end} seed={11} />
      <Chime at={end} />
    </AbsoluteFill>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const start = wf(S, 0, 'every start');
  const fin = wf(S, 0, 'the finishes');
  const o0 = 1 - ease(f, L(S, 1) - 8, 8);
  const glue = wf(S, 1, 'glue');
  const signs = [wf(S, 1, 'take away'), wf(S, 1, 'add back'), wf(S, 1, 'away until')];
  return (
    <AbsoluteFill>
      <Over o={o0}>
        <g opacity={ease(f, start, 8)}><Flag x={330} y={300} c="R" /><Flag x={490} y={300} c="B" /></g>
        {range(5).map((i) => {
          const q = ease(f, fin + 5 * i, 9);
          const y = 190 + i * 96;
          return <g key={i} opacity={q}><path d={`M 660 382 L 940 ${y}`} stroke={GREY} strokeWidth={6} strokeLinecap="round" /><circle cx={966} cy={y} r={22} fill={C.violet} /></g>;
        })}
      </Over>
      <div style={{ opacity: o0 }}>
        <Text x={480} y={500} w={400} align="center" size={56} weight={900} style={{ opacity: ease(f, start, 8) }}>one start</Text>
        <Text x={1040} y={345} w={500} size={56} weight={900} color={C.violet} style={{ opacity: ease(f, fin, 8) }}>5 finishes</Text>
        <Eq x={470} y={680} size={84} parts={[[T`6 \text{ starts}`, wf(S, 0, 'for one')], [T`\times 5 \text{ finishes}`, wf(S, 0, 'for one', 1) + 6, C.violet]]} />
      </div>
      <Over>
        {f >= L(S, 1) && <FlagRow seq="RR" x={330} y={200} w={150} h={176} span={300} start={L(S, 1)} glueAt={glue} />}
      </Over>
      <Text x={760} y={240} w={1100} size={70} weight={900} style={{ opacity: ease(f, glue, 9) }}>Glue the pairs that touch</Text>
      {signs.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: 330 + i * 440, top: 490, width: 380, textAlign: 'center', opacity: ease(f, s, 6), transform: `scale(${pop(f, s)})` }}>
          <div style={{ margin: '0 auto', width: 130, height: 130, borderRadius: '50%', background: i % 2 ? GOOD : RED, color: '#fff', fontSize: 110, fontWeight: 900, lineHeight: '122px' }}>{i % 2 ? '+' : '−'}</div>
          <div style={{ marginTop: 14, fontSize: 54, fontWeight: 800 }}>{['1 pair', '2 pairs', '3 pairs'][i]}</div>
        </div>
      ))}
      <SignOff start={wf(S, 2, 'see you')} text="See you at the next one!" />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-start': SolStart,
  'sol1-tree': SolTree,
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
  <ThumbFrame chip="AMC 8 Practice" lines={['No', 'Matching', <span key="c" style={{ color: RED }}>Neighbors</span>]}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d="M 590 210 Q 922 270 1256 210" stroke="#8d6e4f" strokeWidth={10} fill="none" strokeLinecap="round" />
      {(['R', 'G', 'G', 'B', 'R', 'B'] as Col[]).map((c, i) => {
        const x = 606 + i * 107 + (i === 1 ? 3 : i === 2 ? -3 : 0);
        const t = (x + 50 - 590) / 666;
        return <Flag key={i} x={x} y={210 + 120 * t * (1 - t)} w={100} h={190} c={c} />;
      })}
      <path d="M 766 442 v 34 h 101 v -34" stroke={RED} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 766 516 l 100 100 m 0 -100 l -100 100" stroke={RED} strokeWidth={26} strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);
