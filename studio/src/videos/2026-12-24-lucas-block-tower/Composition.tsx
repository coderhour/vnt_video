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

export const SLUG = '2026-12-24-lucas-block-tower';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

const RED = C.red;
const GOOD = C.green;
const GREY = '#6f7787';
const GLUE = '#fff3c4';
const VALS = ['24', '30', '36', '48', '90'];
type Col = 'R' | 'G' | 'Y';
const FILL: Record<Col, string> = { R: '#e8604c', G: '#2f9e6e', Y: '#f2b632' };
const RIM: Record<Col, string> = { R: '#b03a29', G: '#1d6e4b', Y: '#b07c0c' };
const INK: Record<Col, string> = { R: '#fff', G: '#fff', Y: '#4a3500' };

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

// ---------- blocks and towers ----------
const Over: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Blk: React.FC<{ x: number; y: number; w?: number; h?: number; c: Col; sub?: string; scale?: number }> = ({ x, y, w = 170, h = 84, c, sub, scale = 1 }) => (
  <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${scale})`}>
    <rect x={-w / 2 + 3} y={-h / 2 + 3} width={w - 6} height={h - 6} rx={h * 0.16} fill={FILL[c]} stroke={RIM[c]} strokeWidth={6} />
    <text y={h > 70 ? 20 : 17} textAnchor="middle" fontSize={Math.max(48, h * 0.66)} fontWeight={900} fill={INK[c]}>
      {c}{sub && <tspan fontSize={48} dx={4} dy={8}>{sub}</tspan>}
    </text>
  </g>
);

type Geo = { w?: number; h?: number; gap?: number; dir?: 'v' | 'h' };
type Piece = { c: Col; glued: boolean; x: number; y: number; w: number; h: number };
/** "RR G G Y Y": pieces bottom to top (dir h: left to right); a doubled letter = one glued block. (x, base) = the bottom-left corner. */
const place = (seq: string, x: number, base: number, { w = 170, h = 84, gap = 6, dir = 'v' }: Geo = {}): Piece[] => {
  let p = 0;
  return seq.split(' ').map((t) => {
    const n = t.length;
    const q = dir === 'v'
      ? { x, y: base - p - n * h, w, h: n * h }
      : { x: x + p, y: base - h, w: n * w, h };
    p += n * (dir === 'v' ? h : w) + gap;
    return { c: t[0] as Col, glued: n === 2, ...q };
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

type TowerProps = Geo & {
  seq: string; x: number; base: number; start?: number | number[]; subs?: string[];
  touch?: number | Partial<Record<Col, number>>; count?: number; glueAt?: number; loose?: Partial<Record<Col, number>>; looseText?: Partial<Record<Col, number>>;
};
/** A tower: glued blocks, red brackets on touching twins, violet piece numbers (left), arcs joining loose twins (right). */
const Tower: React.FC<TowerProps> = ({ seq, x, base, start = -99, subs, touch, count, glueAt = -99, loose, looseText, ...g }) => {
  const f = useCurrentFrame();
  const v = (g.dir ?? 'v') === 'v';
  const ps = place(seq, x, base, g);
  return (
    <g>
      {ps.map((p, i) => {
        const e = ease(f, Array.isArray(start) ? start[i] : start, 9);
        const cw = v ? p.w : p.w / 2;
        const ch = v ? p.h / 2 : p.h;
        const cx = p.x + p.w / 2;
        const cy = p.y + p.h / 2;
        return (
          <g key={i} opacity={e} transform={`translate(0 ${(1 - e) * -34})`}>
            {p.glued ? (
              <g transform={`translate(${cx} ${cy}) scale(${0.9 + 0.1 * pop(f, glueAt)}) translate(${-cx} ${-cy})`}>
                <rect x={p.x + 3} y={p.y + 3} width={p.w - 6} height={p.h - 6} rx={14} fill={RIM[p.c]} />
                <Blk x={p.x} y={p.y} w={cw} h={ch} c={p.c} />
                <Blk x={v ? p.x : p.x + cw} y={v ? p.y + ch : p.y} w={cw} h={ch} c={p.c} />
                <rect x={p.x + 3} y={p.y + 3} width={p.w - 6} height={p.h - 6} rx={14} fill="none" stroke={C.ink} strokeWidth={6} />
                {v ? <rect x={cx - 44} y={cy - 9} width={88} height={18} rx={9} fill={GLUE} stroke={C.ink} strokeWidth={4} /> : <rect x={cx - 9} y={cy - 30} width={18} height={60} rx={9} fill={GLUE} stroke={C.ink} strokeWidth={4} />}
              </g>
            ) : <Blk x={p.x} y={p.y} w={p.w} h={p.h} c={p.c} sub={subs?.[i]} />}
          </g>
        );
      })}
      {ps.map((p, i) => {
        const n = ps[i + 1];
        const s = typeof touch === 'number' ? touch : touch?.[p.c];
        if (s === undefined || !n || n.c !== p.c) return null;
        const a = v ? p.y + p.h / 2 : p.x + p.w / 2;
        const b = v ? n.y + n.h / 2 : n.x + n.w / 2;
        const e = v ? p.x + p.w + 8 : p.y + p.h + 8;
        return <path key={`t${i}`} d={v ? `M ${e} ${a} H ${e + 20} V ${b} H ${e}` : `M ${a} ${e} V ${e + 20} H ${b} V ${e}`} stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s, 6)} />;
      })}
      {count !== undefined && ps.map((p, i) => (
        <text key={`n${i}`} x={p.x - 40} y={p.y + p.h / 2 + 19} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.violet} opacity={ease(f, count + 5 * i, 6)}>{i + 1}</text>
      ))}
      {loose && (Object.keys(loose) as Col[]).map((c) => {
        const [a, b] = ps.filter((p) => p.c === c);
        const x0 = a.x + a.w + 10;
        const y1 = a.y + a.h / 2;
        const y2 = b.y + b.h / 2;
        const t = looseText?.[c];
        return (
          <g key={c}>
            <path d={`M ${x0} ${y1} C ${x0 + 50} ${y1}, ${x0 + 50} ${y2}, ${x0} ${y2} M ${x0 + 16} ${y1 - 14} L ${x0} ${y1} L ${x0 + 16} ${y1 + 12} M ${x0 + 16} ${y2 - 12} L ${x0} ${y2} L ${x0 + 16} ${y2 + 14}`} stroke={RIM[c]} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, loose[c]!, 8)} />
            {t !== undefined && <text x={x0 + 56} y={(y1 + y2) / 2 + 18} fontSize={54} fontWeight={900} fill={RIM[c]} opacity={ease(f, t, 8)}>÷2</text>}
          </g>
        );
      })}
    </g>
  );
};
const Plate: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 250 }) => <rect x={x} y={y} width={w} height={16} rx={8} fill="#b9c0cf" />;
/** Tower spot used all through: x 300–470, base y 800. */
const TX = 300;
const TB = 800;
const ToTop: React.FC<{ x: number; start: number }> = ({ x, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 24);
  return (
    <g opacity={p > 0 ? 1 : 0}>
      <path d={`M ${x} ${TB} V ${TB - 520 * p}`} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${x - 18} ${TB - 520 * p + 22} L ${x} ${TB - 520 * p} L ${x + 18} ${TB - 520 * p + 22}`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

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
const RULE = 'How many towers have no two blocks of the same color touching?';

/** "R touch 120/4" chips of solution 1. */
const TouchChips: React.FC<{ y: number; start: number[]; o?: number; minus?: (number | null)[] }> = ({ y, start, o = 1, minus }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: o }}>
      {(['R', 'G', 'Y'] as Col[]).map((c, i) => {
        const m = minus?.[i];
        const p = m == null ? 0 : bump(f, m, 30);
        return (
          <div key={c} style={{ position: 'absolute', left: 700 + i * 392, top: y, width: 372, height: 150, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `6px solid ${FILL[c]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start[i], 9), transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: RIM[c] }}>{c}</span>touch<Tex tex={T`\dfrac{120}{4}`} size={48} />
            {m != null && <div style={{ position: 'absolute', left: 150, top: 160, fontSize: 76, lineHeight: 1, color: RED, opacity: ease(f, m, 6), transform: `scale(${pop(f, m)})` }}>−1</div>}
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = 230;
  const H = 112;
  const cols: Col[] = ['R', 'G', 'Y', 'R', 'Y', 'G'];
  const [d1, d2, hit] = [wf(scene, 0, 'and no'), wf(scene, 0, 'matching'), wf(scene, 0, 'touch')];
  const apart = ease(f, hit + 20, 14);
  const col = sq(scene, 0, 'three colors')[0];
  return (
    <AbsoluteFill>
      <Over>
        <Plate x={780} y={790} w={360} />
        {cols.map((c, i) => {
          const x0 = 135 + i * 284;
          const top = i === 3;
          const p = i === 0 ? ease(f, d1 - 12, 22) : top ? ease(f, d2, 22) : 0;
          const x1 = 845 + (top ? 170 * apart : -170 * apart);
          const y1 = top ? 790 - 2 * H - 130 * Math.sin(Math.PI * 0.5 * apart) : 790 - H - 60 * apart;
          const y = 230 + (p > 0 ? 0 : 8 * Math.sin((f + i * 9) / 11));
          return <g key={i} opacity={ease(f, i * 3 - 6, 8)}><Blk x={x0 + (x1 - x0) * p} y={y + (y1 - y) * p} w={W} h={H} c={c} scale={1 + 0.1 * bump(f, col + 8 * 'RGY'.indexOf(c), 20)} /></g>;
        })}
        {f >= hit - 6 && (
          <g opacity={1 - ease(f, hit + 18, 6)}>
            <path d={`M 1088 ${790 - 1.5 * H} h 26 v ${H} h -26`} stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        <XMark cx={1230} cy={680} s={120} start={hit - 2} />
      </Over>
    </AbsoluteFill>
  );
};

const LooseRow: React.FC<{ x: number; y: number; cols: string; w?: number; gap?: number; pulse?: Partial<Record<Col, number>>; start?: number[] }> = ({ x, y, cols, w = 170, gap = 34, pulse, start }) => {
  const f = useCurrentFrame();
  return <>{[...cols].map((c, i) => <g key={i} opacity={start ? ease(f, start[i], 8) : 1}><Blk x={x + i * (w + gap)} y={y} w={w} c={c as Col} scale={1 + (pulse?.[c as Col] === undefined ? 0 : 0.16 * bump(f, pulse[c as Col]!))} /></g>)}</>;
};

const Question: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <div style={{ position: 'absolute', left: 100, top: 135, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '26px 42px', fontSize: 54, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Lucas stacks 2 identical red, 2 identical green and 2 identical yellow blocks in a tower. How many towers have <Mark on={wf(scene, 3, 'no two')}>no two blocks of the same color touching</Mark>?
    </div>
    <Over>
      <LooseRow x={365} y={515} cols="RRGGYY" pulse={{ R: wf(scene, 2, 'red'), G: wf(scene, 2, 'green'), Y: wf(scene, 2, 'yellow') }} />
    </Over>
    <ChRow x={345} y={690} w={230} gap={20} pulse={sq(scene, 4, 'twenty-four thirty thirty-six forty-eight ninety')} />
  </AbsoluteFill>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 640;
  const bx = (i: number) => X + i * 206;
  const sw = ease(f, wf(scene, 1, 'swapping'), 34);
  const lift = Math.sin(Math.PI * sw) * 62;
  const tw = wf(scene, 0, 'are twins', 1);
  const words = sq(scene, 2, 'red green red yellow green yellow');
  const never = wf(scene, 0, 'never touch');
  const same = wf(scene, 1, 'same tower');
  return (
    <AbsoluteFill>
      <Text x={100} y={125} w={1760} size={54} weight={800}>{RULE}</Text>
      <Over>
        <Plate x={TX - 40} y={TB} />
        <ToTop x={210} start={wf(scene, 2, 'bottom to')} />
        <Tower seq="R G R Y G Y" x={TX} base={TB} start={words} />
        <Tick cx={545} cy={530} s={90} start={words[5] + 14} />
        {(['R', 'G', 'Y'] as Col[]).map((c, j) => {
          const a = bx(2 * j) + 85;
          const b = bx(2 * j + 1) + 85;
          const p = ease(f, tw + 8 * j, 12);
          return <path key={c} d={`M ${a} 322 Q ${(a + b) / 2} 210 ${b} 322`} stroke={RIM[c]} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - p)} opacity={p > 0 ? (j === 0 ? 1 - Math.min(1, lift / 20) : 1) : 0} />;
        })}
        {[2, 3, 4, 5].map((i) => <Blk key={i} x={bx(i)} y={335} c={'RRGGYY'[i] as Col} />)}
        <Blk x={bx(0) + 206 * sw} y={335 - lift} c="R" />
        <Blk x={bx(1) - 206 * sw} y={335 + lift} c="R" />
      </Over>
      <Pill x={X} y={505} color={RED} style={{ fontSize: 54, opacity: ease(f, never, 8) * (1 - ease(f, L(scene, 1), 8)), transform: `scale(${pop(f, never)})` }}>twins never touch</Pill>
      <Pill x={X} y={505} color={GOOD} style={{ fontSize: 54, opacity: ease(f, same, 8), transform: `scale(${pop(f, same)})` }}>swap twins = same tower</Pill>
      <ChRow x={X} y={680} w={226} gap={18} />
    </AbsoluteFill>
  );
};

const PauseQ: React.FC<{ scene: Scene; cols: string; head: string; chips?: boolean }> = ({ scene, cols, head, chips }) => (
  <AbsoluteFill>
    <Text x={100} y={135} w={1700} size={54} weight={800}>{RULE}</Text>
    <Text x={100} y={280} w={1200} size={54} weight={700} color={GREY}>{head}</Text>
    <Over><LooseRow x={100} y={400} cols={cols} w={160} gap={30} /></Over>
    {chips && <ChRow x={100} y={610} w={212} gap={16} />}
    <Countdown scene={scene} seconds={5} x={1590} y={590} tick={TICK} />
  </AbsoluteFill>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} cols="RRGGYY" chips head="2 red, 2 green, 2 yellow" />;
const Try2: SceneComponent = ({ scene }) => <PauseQ scene={scene} cols="RRGGY" head="2 red, 2 green, 1 yellow" />;

const EX = 700; // left edge of the maths panel
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const diff = wf(scene, 1, 'were different', 1);
  const six = wf(scene, 1, 'six times');
  const w = sq(scene, 1, 'five four three two one');
  const swap = wf(scene, 2, 'can swap', 1);
  const dv = [wf(scene, 2, 'by two', 1), wf(scene, 2, 'three times'), wf(scene, 2, 'three times', 1)];
  return (
    <AbsoluteFill>
      <Pill x={EX} y={150} color={C.violet} style={{ fontSize: 54, opacity: ease(f, wf(scene, 0, 'every tower'), 8) }}>every tower</Pill>
      <Text x={1115} y={148} w={60} size={72} weight={900} color={RED} style={{ opacity: ease(f, wf(scene, 0, 'take away'), 8) }}>−</Text>
      <Pill x={1185} y={150} color={RED} style={{ fontSize: 54, opacity: ease(f, wf(scene, 0, 'the bad'), 8) }}>bad towers</Pill>
      <Over>
        <Plate x={TX - 40} y={TB} />
        <Tower seq="R R G G Y Y" x={TX} base={TB} start={range(6).map((i) => 6 * i)} subs={f >= diff ? ['1', '2', '1', '2', '1', '2'] : undefined} loose={{ R: swap, G: swap + 6, Y: swap + 12 }} looseText={{ R: dv[0], G: dv[1], Y: dv[2] }} />
      </Over>
      <Eq x={EX} y={310} parts={[['6', six], ...[5, 4, 3, 2, 1].map((n, i): Part => [T`\times ${n}`, w[i]]), ['= 720', wf(scene, 1, 'seven hundred'), C.violet]]} />
      <Eq x={EX} y={450} parts={[['720', dv[0] - 14], ...dv.map((s): Part => [T`\div 2`, s])]} />
      <Eq x={EX} y={580} parts={[[T`\dfrac{720}{8}`, dv[2] + 12], ['= 90', wf(scene, 2, 'ninety'), C.violet]]} />
      <Text x={1130} y={620} w={600} size={54} weight={800} color={GREY} style={{ opacity: ease(f, wf(scene, 2, 'towers'), 8) }}>towers in all</Text>
    </AbsoluteFill>
  );
};

const SolGlue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glue = wf(scene, 0, 'glue');
  const w = sq(scene, 1, 'five four three two one');
  const loose = wf(scene, 1, 'loose pairs');
  const fourA = wf(scene, 1, 'by four', 1);
  return (
    <AbsoluteFill>
      <Over>
        <Plate x={TX - 40} y={TB} />
        {f < glue
          ? <Tower seq="R R G G Y Y" x={TX} base={TB} touch={{ R: wf(scene, 0, 'touch') }} />
          : <Tower seq="RR G G Y Y" x={TX} base={TB} glueAt={glue} count={wf(scene, 0, 'five pieces')} loose={{ G: loose, Y: loose + 8 }} />}
      </Over>
      <Eq x={EX} y={150} parts={[['5', w[0]], ...[4, 3, 2, 1].map((n, i): Part => [T`\times ${n}`, w[i + 1]]), ['= 120', wf(scene, 1, 'hundred twenty'), C.violet]]} />
      <Eq x={EX} y={265} parts={[[T`120 \div 2 \div 2`, wf(scene, 1, 'can swap')], [T`= \dfrac{120}{4}`, fourA]]} />
      <TouchChips y={455} start={[fourA + 14, wf(scene, 2, 'greens'), wf(scene, 2, 'yellows')]} />
      <Eq x={EX} y={650} parts={[[T`3 \times \dfrac{120}{4}`, wf(scene, 2, 'three times')], ['= 90', wf(scene, 2, 'ninety'), RED]]} />
    </AbsoluteFill>
  );
};

const PairChip: React.FC<{ x: number; y: number; p: string; start: number }> = ({ x, y, p, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 190, height: 96, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${C.line}`, background: C.card, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: ease(f, start, 8) }}>
      {[...p].map((c) => <span key={c} style={{ color: RIM[c as Col] }}>{c}</span>)}
    </div>
  );
};

const SolFix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = sq(scene, 0, 'ninety take ninety is zero');
  const found = wf(scene, 0, 'found');
  const [reds, greens] = sq(scene, 1, 'reds greens');
  const [taken, twice] = sq(scene, 1, 'taken twice');
  const glue2 = wf(scene, 2, 'glue two');
  const l5 = wf(scene, 4, 'three pairs');
  const glue3 = wf(scene, 5, 'three glued');
  const [s3, s2, s1, s6] = sq(scene, 5, 'three two one six');
  const L1o = 1 - ease(f, L(scene, 1), 8);
  const L2o = ease(f, L(scene, 1), 8) * (1 - ease(f, glue2 - 4, 8));
  const mid = 1 - ease(f, l5, 8);
  const tallies: [string, string, string, number][] = [
    ['−3', RED, 'taken away', wf(scene, 4, 'three times')],
    ['+3', GOOD, 'added back', wf(scene, 4, 'back three', 1)],
    ['−1', RED, 'once more', wf(scene, 5, 'once more')],
  ];
  const at2 = wf(scene, 1, 'a tower');
  const at5 = wf(scene, 4, 'a tower');
  return (
    <AbsoluteFill>
      <Over>
        <Plate x={TX - 40} y={TB} />
        {f < L(scene, 1) && <><Tower seq="R G R Y G Y" x={TX} base={TB} start={range(6).map((i) => found - 20 + 4 * i)} /><Tick cx={550} cy={530} s={90} start={wf(scene, 0, 'good')} /></>}
        {f >= at2 && f < glue2 && <Tower seq="Y R R G G Y" x={TX} base={TB} start={at2} touch={{ R: reds, G: greens }} />}
        {f >= glue2 && f < at5 && <Tower seq="RR GG Y Y" x={TX} base={TB} glueAt={glue2} count={wf(scene, 2, 'four pieces')} loose={{ Y: wf(scene, 2, 'loose') }} />}
        {f >= at5 && f < glue3 && <Tower seq="R R G G Y Y" x={TX} base={TB} start={at5} touch={{ R: l5, G: l5 + 7, Y: l5 + 14 }} />}
        {f >= glue3 && <Tower seq="RR GG YY" x={TX} base={TB} glueAt={glue3} count={glue3 + 12} />}
      </Over>
      {/* L1 */}
      <Eq x={EX} y={300} size={96} o={L1o} parts={[['90', z[0]], ['- 90', z[1], RED], ['= 0', z[4]]]} />
      <Text x={1500} y={270} w={200} size={150} weight={900} color={RED} style={{ opacity: ease(f, wf(scene, 0, 'but'), 8) * L1o }}>?</Text>
      {/* L2 */}
      <TouchChips y={275} start={[-99, -99, -99]} o={L2o} minus={[taken, twice, null]} />
      <Pill x={EX} y={600} color={RED} style={{ fontSize: 60, opacity: ease(f, twice, 8) * L2o }}>taken away twice!</Pill>
      {/* L3-L4 */}
      <div style={{ opacity: mid }}>
        <Pill x={EX} y={150} color={GOOD} style={{ fontSize: 56, opacity: ease(f, wf(scene, 2, 'add those'), 8) }}>add them back: +</Pill>
        <Eq x={EX} y={268} parts={[[T`4 \times 3 \times 2 \times 1`, wf(scene, 3, 'twenty-four') - 12], ['= 24', wf(scene, 3, 'twenty-four'), C.violet]]} />
        <Eq x={EX} y={392} parts={[[T`\dfrac{24}{2}`, wf(scene, 3, 'over two')], ['= 12', wf(scene, 3, 'twelve'), C.violet]]} />
        {['RG', 'RY', 'GY'].map((p, i) => <PairChip key={p} x={EX + i * 220} y={574} p={p} start={[wf(scene, 3, 'three ways'), wf(scene, 3, 'pick'), wf(scene, 3, 'two pairs')][i]} />)}
        <Eq x={EX} y={700} parts={[[T`3 \times 12`, wf(scene, 3, 'so add')], ['= 36', wf(scene, 3, 'thirty-six'), GOOD]]} />
      </div>
      {/* L5-L6: how often the all-touching towers were counted */}
      {tallies.map(([t, c, l, s], i) => (
        <div key={t} style={{ position: 'absolute', left: EX + i * 380, top: 220, width: 350, textAlign: 'center', opacity: ease(f, s, 6), transform: `scale(${pop(f, s)})` }}>
          <div style={{ fontSize: 130, fontWeight: 900, color: c, lineHeight: 1.1 }}>{t}</div>
          <div style={{ fontSize: 52, fontWeight: 800, color: GREY }}>{l}</div>
        </div>
      ))}
      <Eq x={EX + 40} y={560} size={72} parts={[['3', s3], [T`\times 2`, s2], [T`\times 1`, s1], ['= 6', s6, RED]]} />
    </AbsoluteFill>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const [a, m, b, p, c, n, d] = sq(scene, 0, 'ninety minus ninety plus thirty-six minus six');
  const s30 = wf(scene, 1, 'thirty towers');
  const end = lineEnd(scene, 1);
  return (
    <AbsoluteFill>
      <Eq x={330} y={260} size={100} gap={26} parts={[['90', a], ['-', m, RED], ['90', b], ['+', p, GOOD], ['36', c], ['-', n, RED], ['6', d], ['=', wf(scene, 0, 'that leaves')], ['30', s30, GOOD, true]]} />
      <ChRow x={365} y={570} w={222} gap={20} ok={[1, wf(scene, 1, 'choice b')]} />
      <Confetti x={1720} y={460} start={end} seed={7} />
      <Chime at={end} />
    </AbsoluteFill>
  );
};

const SolSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const open = ease(f, wf(scene, 1, 'the gaps', 1), 14);
  const gap = 6 + 40 * open;
  const base = 790 - 46 * open;
  const five = wf(scene, 1, 'make five', 1);
  const [top, bottom] = sq(scene, 1, 'top bottom');
  const st = wf(scene, 0, 'first stack');
  const demo = wf(scene, 2, 'need different', 1);
  const demoIn = wf(scene, 2, 'the yellows', 1);
  const each = wf(scene, 2, 'each yellow');
  const split = wf(scene, 2, 'split one');
  const sp = ease(f, split, 16);
  const eqO = 1 - ease(f, L(scene, 2) - 8, 8);
  const slotY = (j: number) => 790 + 7 - 46 * open + 6 - j * (84 + gap); // j = 0 bottom … 4 top
  const ty = (i: number) => 800 - (i + 1) * 84 - i * 6 - (i > 1 ? 90 * sp : 0);
  return (
    <AbsoluteFill>
      <Over>
        <Plate x={TX - 40} y={TB + 6} />
        <Tower seq="R G G R" x={TX} base={base} gap={gap} start={range(4).map((i) => st + 9 * i)} />
        {range(5).map((j) => {
          const s = five + 6 * j;
          const g = Math.max(j === 4 ? bump(f, top, 30) : 0, j === 0 ? bump(f, bottom, 30) : 0);
          return (
            <g key={j} opacity={ease(f, s, 8)}>
              <rect x={TX - 20} y={slotY(j) - 0} width={210} height={26} rx={10} fill={FILL.Y} fillOpacity={0.2 + 0.7 * g} stroke={RIM.Y} strokeWidth={5} strokeDasharray="12 8" />
              <text x={TX + 232} y={slotY(j) + 31} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.violet}>{j + 1}</text>
            </g>
          );
        })}
      </Over>
      <div style={{ opacity: eqO }}>
        <Eq x={EX} y={300} parts={[[T`4 \times 3 \times 2 \times 1`, wf(scene, 0, 'twenty-four') - 12], ['= 24', wf(scene, 0, 'twenty-four'), C.violet]]} />
        <Eq x={EX} y={430} parts={[[T`\dfrac{24}{4}`, wf(scene, 0, 'over four')], [T`= 6 \text{ stacks}`, wf(scene, 0, 'six stacks'), C.violet]]} />
        <Text x={EX} y={640} w={1000} size={56} weight={800} color={GREY} style={{ opacity: ease(f, wf(scene, 1, 'five gaps'), 8) }}>4 blocks make 5 gaps</Text>
      </div>
      {/* L3: same gap = touch; a yellow splits a touching pair */}
      <Over>
        {f >= demoIn && (
          <g opacity={ease(f, demoIn, 8)}>
            <Plate x={800} y={TB} />
            <Tower seq="R G Y Y G R" x={840} base={TB} touch={{ Y: demo }} />
            <XMark cx={1105} cy={530} s={90} start={wf(scene, 2, 'touch')} />
          </g>
        )}
        {f >= each && (
          <g opacity={ease(f, each, 8)}>
            <Plate x={1360} y={TB} />
            {(['R', 'G', 'G', 'R'] as Col[]).map((c, i) => <Blk key={i} x={1400} y={ty(i)} c={c} />)}
            <g opacity={ease(f, split, 6)}><Blk x={1400 + 260 * (1 - sp)} y={800 - 3 * 84 - 12} c="Y" /></g>
            {sp < 0.4 && <path d={`M 1580 ${ty(1) + 42} h 20 V ${ty(2) + 42} h -20`} stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            <Tick cx={1660} cy={590} s={90} start={wf(scene, 2, 'pair')} />
          </g>
        )}
      </Over>
      <Text x={925} y={170} w={560} align="center" size={52} weight={900} color={RED} style={{ opacity: ease(f, wf(scene, 2, 'or they\'d'), 8) }}>same gap: touch</Text>
      <Text x={1500} y={170} w={560} align="center" size={52} weight={900} color={GOOD} style={{ opacity: ease(f, split, 8) }}>a yellow splits it</Text>
    </AbsoluteFill>
  );
};

/** One red-green stack of the case table, with gap arrows on the left. `yel` = gaps a yellow must take, `free` = the other open gaps. */
const Stack: React.FC<{ x: number; seq: string; start: number | number[]; touch?: number; yel?: [number[], number]; free?: [number[], number] }> = ({ x, seq, start, touch, yel, free }) => {
  const f = useCurrentFrame();
  const arrow = (j: number, s: number, fill: string, stroke: string) => {
    const y = 468 - j * 65 + (j === 0 ? 0 : j === 4 ? 5 : 2.5);
    const g = 1 + 0.35 * bump(f, s, 26);
    return <path key={`${j}${fill}`} transform={`translate(${x - 12} ${y}) scale(${g})`} d="M 0 0 L -34 -17 L -34 17 Z" fill={fill} stroke={stroke} strokeWidth={4} strokeLinejoin="round" opacity={ease(f, s, 7)} />;
  };
  return (
    <g>
      <Tower seq={seq} x={x} base={468} w={130} h={60} gap={5} start={start} touch={touch} />
      {free && free[0].map((j, k) => arrow(j, free[1] + 4 * k, '#cfc5ff', C.violet))}
      {yel && yel[0].map((j) => arrow(j, yel[1], FILL.Y, RIM.Y))}
    </g>
  );
};

const CX = [70, 670, 1270];
const SolDrop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const from = [0, L(S, 2), L(S, 4)];
  const act = f >= L(S, 5) ? -1 : f >= from[2] ? 2 : f >= from[1] ? 1 : 0;
  const [r1, g1] = sq(S, 0, 'red green');
  const rggr = sq(S, 2, 'red green green red');
  const grrg = sq(S, 2, 'red green green red green red red green').slice(4);
  const five = wf(S, 1, 'five gaps');
  const [, t5, t4, tq2, t10] = sq(S, 1, 'gaps five four two ten');
  const must = wf(S, 3, 'must split', 1);
  const other = wf(S, 3, 'four other');
  const [reds, greens] = sq(S, 4, 'reds greens');
  const flip = wf(S, 4, 'flipped');
  const ey = wf(S, 4, 'splits');
  const end = lineEnd(S, 5);
  const when = wf(S, 6, 'when the');
  return (
    <AbsoluteFill>
      {CX.map((x, i) => (
        <div key={x} style={{ position: 'absolute', left: x, top: 122, width: 580, height: 604, boxSizing: 'border-box', borderRadius: 26, background: act === i ? '#efecff' : '#fff', border: `4px solid ${act === i ? C.violet : C.line}`, opacity: ease(f, from[i], 10) }}>
          <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, marginTop: -6 }}>{['no touch', '1 touch', '2 touches'][i]}</div>
        </div>
      ))}
      <Over>
        <Stack x={CX[0] + 110} seq="R G R G" start={[r1, g1, g1 + 8, g1 + 14]} free={[[0, 1, 2, 3, 4], five]} />
        <Stack x={CX[0] + 370} seq="G R G R" start={range(4).map((i) => wf(S, 0, 'either') + 5 * i)} free={[[0, 1, 2, 3, 4], five]} />
        <Stack x={CX[1] + 110} seq="R G G R" start={rggr} touch={rggr[2] + 8} yel={[[2], must]} free={[[0, 1, 3, 4], other]} />
        <Stack x={CX[1] + 370} seq="G R R G" start={grrg} touch={grrg[2] + 8} yel={[[2], must]} free={[[0, 1, 3, 4], other]} />
        <Stack x={CX[2] + 110} seq="R R G G" start={[reds, reds + 6, greens, greens + 6]} touch={greens + 12} yel={[[1, 3], ey]} />
        <Stack x={CX[2] + 370} seq="G G R R" start={flip} touch={flip + 8} yel={[[1, 3], ey]} />
      </Over>
      <Eq x={CX[0] + 60} y={498} size={56} parts={[['5', t5], [T`\times 4`, t4], [T`\div 2`, tq2], ['= 10', t10, C.violet]]} />
      <Eq x={CX[0] + 60} y={612} size={56} parts={[[T`2 \times 10`, wf(S, 1, 'two stacks')], ['= 20', wf(S, 1, 'twenty'), C.violet]]} />
      <Text x={CX[1] + 60} y={503} w={500} size={50} weight={800} color={C.violet} style={{ opacity: ease(f, other, 8) }}>4 other gaps</Text>
      <Eq x={CX[1] + 60} y={612} size={56} parts={[[T`2 \times 4`, wf(S, 3, 'two times')], ['= 8', wf(S, 3, 'eight'), C.violet]]} />
      <Text x={CX[2] + 60} y={503} w={500} size={50} weight={800} color={RIM.Y} style={{ opacity: ease(f, wf(S, 4, 'one way'), 8) }}>1 way each</Text>
      <Eq x={CX[2] + 60} y={612} size={56} parts={[[T`2 \times 1`, wf(S, 4, 'each so')], ['= 2', wf(S, 4, 'so two', 1), C.violet]]} />
      <Eq x={90} y={733} size={60} parts={[['20', wf(S, 5, 'twenty')], ['+ 8', wf(S, 5, 'eight')], ['+ 2', wf(S, 5, 'two')], ['{}=', wf(S, 5, 'is')], ['30', wf(S, 5, 'thirty'), GOOD, true]]} />
      <Pill x={910} y={742} color={C.violet} style={{ fontSize: 50, whiteSpace: 'nowrap', opacity: ease(f, when, 10) }}>Good when one pair drops in last</Pill>
      <Chime at={end} />
    </AbsoluteFill>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nodes: [string, string, string][] = [['90', '', GREY], ['0', '−90', RED], ['36', '+36', GOOD], ['30', '−6', RED]];
  const mark = [wf(scene, 0, 'ninety'), -99, wf(scene, 1, 'thirty-six'), -99];
  const card = (x: number, i: number, ch: string, v: string, s: number, body: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x, top: 320, width: 570, height: 190, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `5px solid ${RED}`, opacity: ease(f, s, 9), textAlign: 'center', paddingTop: 12 }}>
      <Chip ch={ch} v={v} strike={s + 24} />
      <div style={{ marginTop: 6, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, i, 9) }}>{body}</div>
    </div>
  );
  const [d3, d2a, d2d, d1, dt] = sq(scene, 3, 'three two four one top');
  const rg = sq(scene, 4, 'red green red green');
  const yel = wf(scene, 4, 'yellows');
  return (
    <AbsoluteFill>
      {nodes.map(([v, t, c], i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 260 + i * 410, top: 160, width: 170, height: 104, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `5px solid ${i === 3 ? GOOD : C.line}`, color: i === 3 ? GOOD : C.ink, fontSize: 66, fontWeight: 900, textAlign: 'center', lineHeight: '92px', opacity: ease(f, 4 * i, 8), transform: `scale(${1 + 0.14 * bump(f, mark[i], 30)})` }}>{v}</div>
          {i > 0 && <div style={{ position: 'absolute', left: 260 + i * 410 - 230, top: 142, width: 220, textAlign: 'center', fontSize: 54, fontWeight: 900, color: c, opacity: ease(f, 4 * i, 8) }}>{t}</div>}
        </div>
      ))}
      <Over>
        {[1, 2, 3].map((i) => <path key={i} d={`M ${260 + i * 410 - 220} 228 h 194 m -22 -16 l 22 16 l -22 16`} stroke={nodes[i][2]} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, 4 * i, 8)} />)}
      </Over>
      {card(70, wf(scene, 0, 'counts every'), 'E', '90', wf(scene, 0, 'choice e'), 'no rule at all')}
      {card(675, wf(scene, 1, 'stops'), 'C', '36', wf(scene, 1, 'choice c'), 'forgot the last − 6')}
      {card(1280, wf(scene, 2, 'took'), 'A', '24', wf(scene, 2, 'choice a'), 'took 6 away twice')}
      <div style={{ position: 'absolute', left: 70, top: 535, width: 1780, height: 290, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `5px solid ${RED}`, opacity: ease(f, wf(scene, 3, 'choice d'), 9) }}>
        <div style={{ position: 'absolute', left: 40, top: 26 }}><Chip ch="D" v="48" strike={wf(scene, 4, 'those')} /></div>
      </div>
      <Eq x={124} y={685} size={56} parts={[['3', d3], [T`\times 2`, d2a], [T`\times 2`, Math.round(d2a + (d2d - d2a) / 3)], [T`\times 2`, Math.round(d2a + (2 * (d2d - d2a)) / 3)], [T`\times 2`, d2d], [T`\times 1`, d1], ['= 48', dt + 6]]} />
      <Text x={1110} y={545} w={700} size={48} weight={800} color={GREY} style={{ opacity: ease(f, wf(scene, 4, 'after'), 8) }}>bottom → top</Text>
      <Over>
        <Tower dir="h" seq="R G R G Y Y" x={1110} base={705} w={106} h={86} gap={6} start={[...rg, yel, yel + 6]} touch={{ Y: wf(scene, 4, 'those') }} />
        <XMark cx={1784} cy={762} s={70} start={wf(scene, 4, 'touch')} />
      </Over>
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

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [b, r, g, y] = [wf(scene, 0, 'five blocks'), ...sq(scene, 0, 'red green yellow')];
  return (
    <AbsoluteFill>
      <Text x={960} y={200} w={1500} align="center" size={64} weight={900} style={{ opacity: ease(f, b, 9) }}>2 red, 2 green, 1 yellow</Text>
      <Over><LooseRow x={422} y={390} cols="RRGGY" w={190} start={range(5).map((i) => b + 4 * i)} pulse={{ R: r, G: g, Y: y }} /></Over>
      <Text x={960} y={600} w={1300} align="center" size={62} weight={600} style={{ opacity: ease(f, L(scene, 1), 9) }}>How many towers have <Mark on={wf(scene, 1, 'no two')}>no two blocks of the same color touching</Mark>?</Text>
    </AbsoluteFill>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const g1 = L(S, 1);
  const g2 = wf(S, 1, 'greens');
  const g3 = wf(S, 2, 'glue both');
  const pairs = wf(S, 0, 'two pairs');
  const [t30, m, t24, p, s6] = sq(S, 3, 'thirty minus twenty-four plus six');
  const end = lineEnd(S, 4);
  return (
    <AbsoluteFill>
      <Over>
        <Plate x={TX - 40} y={TB} />
        {f < g1 && <Tower seq="R R G G Y" x={TX} base={TB} start={range(5).map((i) => 4 * i)} count={wf(S, 0, 'five blocks')} loose={{ R: pairs, G: pairs + 6 }} />}
        {f >= g1 && f < g2 && <Tower seq="RR G G Y" x={TX} base={TB} glueAt={g1} count={wf(S, 1, 'four pieces')} loose={{ G: wf(S, 1, 'over two') }} />}
        {f >= g2 && f < g3 && <Tower seq="R R GG Y" x={TX} base={TB} glueAt={g2} count={g2 + 6} loose={{ R: g2 + 20 }} />}
        {f >= g3 && <Tower seq="RR GG Y" x={TX} base={TB} glueAt={g3} count={wf(S, 2, 'three pieces')} />}
      </Over>
      <Eq x={EX} y={125} parts={[[T`\dfrac{5 \times 4 \times 3 \times 2 \times 1}{4}`, wf(S, 0, 'one hundred')], [T`= \dfrac{120}{4}`, wf(S, 0, 'four')], ['= 30', wf(S, 0, 'thirty'), C.violet]]} />
      <Eq x={EX} y={297} parts={[[T`4 \times 3 \times 2 \times 1`, wf(S, 1, 'four pieces')], ['= 24', wf(S, 1, 'twenty-four orders'), C.violet]]} />
      <Eq x={EX} y={412} parts={[[T`\dfrac{24}{2}`, wf(S, 1, 'over two')], [T`+ \dfrac{24}{2}`, wf(S, 1, 'match')], ['= 24', wf(S, 1, 'together twenty-four', 1), RED]]} />
      <Eq x={EX} y={590} parts={[[T`3 \times 2 \times 1`, wf(S, 2, 'three pieces')], ['= 6', wf(S, 2, 'six'), GOOD]]} />
      <Text x={1210} y={595} w={660} size={50} weight={800} color={GOOD} style={{ opacity: ease(f, wf(S, 2, 'add them'), 8) }}>add back once</Text>
      <Eq x={EX} y={705} size={76} gap={22} parts={[['30', t30], ['-', m, RED], ['24', t24], ['+', p, GOOD], ['6', s6], ['=', wf(S, 3, "that's")], ['12', wf(S, 4, 'twelve'), GOOD, true]]} />
      <Confetti x={1740} y={440} start={end} seed={11} />
      <Chime at={end} />
    </AbsoluteFill>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const signs = [wf(scene, 1, 'take away', 1), wf(scene, 1, 'add back'), wf(scene, 1, 'away the')];
  const glue = wf(scene, 0, 'glue');
  return (
    <AbsoluteFill>
      <Over>
        <g opacity={ease(f, 2, 8)}>
          {f < glue ? <Tower seq="R R" x={330} base={400} w={210} h={104} touch={8} /> : <Tower seq="RR" x={330} base={400} w={210} h={104} glueAt={glue} />}
        </g>
      </Over>
      <Text x={700} y={250} w={1150} size={70} weight={900} style={{ opacity: ease(f, glue, 9) }}>Glue the twins that touch</Text>
      {signs.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: 330 + i * 440, top: 490, width: 380, textAlign: 'center', opacity: ease(f, s, 6), transform: `scale(${pop(f, s)})` }}>
          <div style={{ margin: '0 auto', width: 130, height: 130, borderRadius: '50%', background: i % 2 ? GOOD : RED, color: '#fff', fontSize: 110, fontWeight: 900, lineHeight: '122px' }}>{i % 2 ? '+' : '−'}</div>
          <div style={{ marginTop: 14, fontSize: 54, fontWeight: 800 }}>{['1 pair', '2 pairs', '3 pairs'][i]}</div>
        </div>
      ))}
      <SignOff start={wf(scene, 2, 'see you')} text="See you at the next one!" />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': SolTotal,
  'sol1-glue': SolGlue,
  'sol1-fix': SolFix,
  'sol1-sum': SolSum,
  'sol2-setup': SolSetup,
  'sol2-drop': SolDrop,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: only the yellows touch ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Matching?', <span key="b">Don&apos;t</span>, <span key="c" style={{ color: RED }}>Touch</span>]}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', left: 0, top: 0 }}>
      <rect x={660} y={668} width={360} height={18} rx={9} fill="#b9c0cf" />
      {place('R G Y Y R G', 700, 666, { w: 280, h: 98, gap: 6 }).map((p, i) => <Blk key={i} x={p.x} y={p.y} w={p.w} h={p.h} c={p.c} />)}
      <path d="M 996 409 h 34 v -104 h -34" stroke={RED} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 1090 307 l 100 100 m 0 -100 l -100 100" stroke={RED} strokeWidth={26} strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);
