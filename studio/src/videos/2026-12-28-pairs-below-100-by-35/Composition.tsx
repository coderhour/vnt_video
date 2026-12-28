import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-pairs-below-100-by-35';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GOOD = C.green;
const TRAP = C.red;
const FIVE = C.violet; // the 5 part
const SEVEN = C.primary; // the 7 part
const AMBER = C.amber;
const BLUE = C.blue;
const GREY = '#9aa1b0';
const DKGREEN = '#0f7a37';
const CHOICES = ['28', '54', '55', '110', '190'];
const T = String.raw;
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;
const f35 = (a: number, b: number, m: number) => (a * a + a * b + b * b) % m;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of words said in order (others skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- helpers ----------
const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One equation whose pieces appear when spoken, so a total never shows early. Pieces starting with an operator keep binary spacing. */
const Parts: React.FC<{ x: number; y: number; size?: number; color?: string; parts: [string, number][]; out?: number }> = ({ x, y, size = 64, color = C.ink, parts, out }) => {
  const f = useCurrentFrame();
  const g = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (g <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: g }}>
      {parts.map(([tex, st], i) => {
        const s = fadeUp(f, st, 10);
        if ((s.opacity as number) <= 0) return null;
        return (
          <span key={i} style={{ ...s, display: 'inline-block' }}>
            <Tex tex={/^[+\-=]|^\\(times|div|Rightarrow)/.test(tex) ? `{}${tex}` : tex} size={size} color={color} />
          </span>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; out?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 48, w, center, out, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 800) / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; radius?: number; out?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, radius = 18, out, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `4px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Fades a whole group of children out from frame `at`. */
const Out: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, a, 0, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Check or cross, popping in at `start`. (x, y) = centre. */
const Mk: React.FC<{ kind: 'ok' | 'no' | 'grey'; x: number; y: number; start: number; size?: number }> = ({ kind, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = kind === 'ok' ? C.green : kind === 'no' ? C.red : GREY;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? (
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : kind === 'no' ? (
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : (
        <text x={27} y={40} fontFamily={NUNITO} fontWeight={900} fontSize={38} textAnchor="middle" fill="#fff">?</text>
      )}
    </svg>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    {children}
  </svg>
);

const Sfx: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Ring round a grid cell (pulsing when `pulse`). */
const Ring: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; pulse?: boolean }> = ({ x, y, w, h = w, start, color = FIVE, pulse }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  if (p <= 0) return null;
  const o = pulse ? 0.55 + 0.45 * Math.sin((f - start) * 0.45) : 1;
  return <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx={12} fill="none" stroke={color} strokeWidth={8} opacity={p * o} />;
};

// ---------- remainder grid ----------
const Grid: React.FC<{
  n: number; vals: number[][]; ox: number; oy: number; cell: number; fs: number; rowName: string; colName: string;
  headStart: number; numStart: (r: number) => number; green: (r: number, c: number) => number | null; stroke?: (r: number, c: number) => string;
}> = ({ n, vals, ox, oy, cell, fs, rowName, colName, headStart, numStart, green, stroke }) => {
  const f = useCurrentFrame();
  const W = n * cell;
  const h = ease(f, headStart, 10);
  return (
    <g opacity={h}>
      {range(n).flatMap((r) => range(n).map((c) => {
        const gs = vals[r][c] === 0 ? green(r, c) : null;
        const p = gs === null ? 0 : Math.min(1, pop(f, gs));
        const no = ease(f, numStart(r) + c * 2, 8);
        return (
          <g key={`${r}-${c}`}>
            <rect x={ox + c * cell} y={oy + r * cell} width={cell} height={cell} fill="#fff" stroke={C.line} strokeWidth={2} />
            {p > 0 && <rect x={ox + c * cell + 3} y={oy + r * cell + 3} width={cell - 6} height={cell - 6} rx={10} fill="rgba(33,196,93,0.38)" stroke={stroke ? stroke(r, c) : GOOD} strokeWidth={6} opacity={p} />}
            <text x={ox + (c + 0.5) * cell} y={oy + (r + 0.5) * cell + fs * 0.33} fontFamily={NUNITO} fontWeight={p > 0.5 ? 900 : 700} fontSize={fs} textAnchor="middle" fill={p > 0.5 ? DKGREEN : C.ink} opacity={no}>{vals[r][c]}</text>
          </g>
        );
      }))}
      {range(n).map((i) => (
        <g key={i}>
          <text x={ox + (i + 0.5) * cell} y={oy - 14} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" fill={C.ink}>{i}</text>
          <text x={ox - 18} y={oy + (i + 0.5) * cell + 16} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="end" fill={C.ink}>{i}</text>
        </g>
      ))}
      <text x={ox + W + 18} y={oy - 14} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="start" fill={C.ink}>{colName}</text>
      <text x={ox - 18} y={oy - 70} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="end" fill={C.ink}>{rowName}</text>
      <rect x={ox} y={oy} width={W} height={W} fill="none" stroke={C.ink} strokeOpacity={0.35} strokeWidth={3} />
    </g>
  );
};

const V5 = range(5).map((a) => range(5).map((b) => f35(a, b, 5)));
const V7 = range(7).map((a) => range(7).map((b) => f35(a, b, 7)));

// ---------- question card + choices ----------
const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; wrap?: boolean; mark?: { expr?: number; div?: number } }> = ({ x, y, w, size, start, wrap, mark = {} }) => {
  const f = useCurrentFrame();
  const M = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  const t = size * 1.05;
  const ws = wrap ? 'normal' : 'nowrap';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ whiteSpace: ws }}>
        Pick integers <Tex tex="a" size={t} /> and <Tex tex="b" size={t} />, with <Tex tex="1\le a<b\le100" size={t} />.
      </div>
      <div style={{ whiteSpace: ws }}>
        For how many pairs <Tex tex="(a,b)" size={t} /> is <span style={{ whiteSpace: 'nowrap' }}>{M(mark.expr, <Tex tex="a^2+ab+b^2" size={t} />)}</span> <span style={{ whiteSpace: 'nowrap' }}>{M(mark.div, <>divisible by <Tex tex="35" size={t} />?</>)}</span>
      </div>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start: (i: number) => number; ok?: number; okStart?: number; gap?: number }> = ({ x, y, size = 48, start, ok, okStart = 0, gap = 20 }) => {
  const f = useCurrentFrame();
  const g = ok === undefined ? 0 : ease(f, okStart, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isOk = i === ok && g > 0.5;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isOk ? 'rgba(33,196,93,0.2)' : C.card, border: `4px solid ${isOk ? C.green : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: isOk ? '0 0 30px rgba(33,196,93,0.55)' : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.8, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- a < b cards ----------
const LetterCard: React.FC<{ x: number; y: number; letter: string; color: string }> = ({ x, y, letter, color }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 360, height: 330, background: C.card, border: `5px solid ${color}`, borderRadius: 32, boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ fontSize: 170, fontWeight: 900, color, lineHeight: 1.1 }}>{letter}</div>
    <div style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>1 – 100</div>
  </div>
);

const AB: React.FC<{ x: number; y: number; start: number; scale?: number }> = ({ x, y, start, scale = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 330, transform: `scale(${scale})`, transformOrigin: 'top left', opacity: ease(f, start, 10) }}>
      <LetterCard x={0} y={0} letter="a" color={BLUE} />
      <div style={{ position: 'absolute', left: 360, top: 90, width: 160, textAlign: 'center', fontSize: 140, fontWeight: 900, color: C.ink }}>&lt;</div>
      <LetterCard x={520} y={0} letter="b" color={AMBER} />
    </div>
  );
};

// ---------- Scene: intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <AB x={100} y={190} start={-100} />
    <Eq x={1090} y={190} start={-100} size={100} tex="a^2+ab+b^2" />
    <Box x={1090} y={380} w={640} h={170} start={-100} border={FIVE} bg={C.violetSoft} radius={32}>
      <span style={{ fontSize: 100, fontWeight: 900, color: FIVE }}>÷ 35 ?</span>
    </Box>
    <Tag x={1090} y={620} start={wf(scene, 0, 'almost')} size={64} color={C.muted}>almost 5,000 pairs</Tag>
    <Mk kind="grey" x={1808} y={465} start={wf(scene, 1, 'pass')} size={110} />
  </>
);

// ---------- Scene: question / name / try ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={100} y={160} w={1700} size={50} start={-100} mark={{ expr: wf(scene, 1, 'squared', 0, -6), div: wf(scene, 1, 'divisible') }} />
    <ChoiceRow x={110} y={420} size={56} start={() => -100} />
  </>
);

const NameScene: SceneComponent = () => (
  <>
    <QuestionCard x={100} y={160} w={1700} size={50} start={-100} />
    <ChoiceRow x={110} y={420} size={56} start={() => -100} />
  </>
);

const PauseScene = (seconds: number): SceneComponent => ({ scene }) => (
  <>
    <QuestionCard x={60} y={130} w={1330} size={48} start={-100} wrap />
    <ChoiceRow x={60} y={520} size={48} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------
const Pair: React.FC<{ x: number; y: number; tex: string; color: string; start: number }> = ({ x, y, tex, color, start }) => (
  <Box x={x} y={y} w={380} h={130} start={start} border={color}><Tex tex={tex} size={72} /></Box>
);

const Asked: SceneComponent = ({ scene }) => {
  const [p1, p2, p3] = [wf(scene, 0, 'one and two'), wf(scene, 0, 'make one pair'), wf(scene, 0, 'and equal')];
  return (
    <>
      <Pair x={130} y={190} tex="(1,2)" color={GOOD} start={p1} />
      <Mk kind="ok" x={560} y={255} start={p2 + 10} size={70} />
      <Tag x={130} y={345} start={p2 + 10} color={DKGREEN}>one pair</Tag>
      <Pair x={720} y={190} tex="(2,1)" color={TRAP} start={wf(scene, 0, 'one pair', 1)} />
      <Mk kind="no" x={1150} y={255} start={wf(scene, 0, 'not two')} size={70} />
      <Tag x={720} y={345} start={wf(scene, 0, 'not two')} color={TRAP}>same pair</Tag>
      <Pair x={1310} y={190} tex="(5,5)" color={TRAP} start={p3} />
      <Mk kind="no" x={1740} y={255} start={wf(scene, 0, 'numbers are out', 2)} size={70} />
      <Tag x={1310} y={345} start={wf(scene, 0, 'numbers are out', 2)} color={TRAP}>equal: out</Tag>
      <Parts x={130} y={520} size={96} parts={[
        [T`\dfrac{100\times99}{2}`, wf(scene, 1, 'one hundred')],
        ['=4950', wf(scene, 1, 'four thousand')],
      ]} />
      <Tag x={1080} y={620} start={wf(scene, 1, 'pairs to test')} size={56} color={C.muted}>pairs to test</Tag>
    </>
  );
};

// ---------- Scene: sol1-five ----------
const Five: SceneComponent = ({ scene }) => {
  const ex = sq(scene, 3, 'one plus two plus four seven', 'gives');
  return (
    <>
      <Parts x={100} y={150} size={84} parts={[
        ['35', wf(scene, 0, 'thirty five')],
        ['=' + tc(FIVE, '5'), wf(scene, 0, 'five times')],
        [T`\times` + tc(SEVEN, '7'), wf(scene, 0, 'times seven', 1)],
      ]} />
      <Tag x={720} y={175} start={wf(scene, 0, 'five first')} color={FIVE} size={52}>5 first</Tag>
      <Eq x={100} y={285} start={wf(scene, 1, 'adding')} size={60} tex={T`a\to a+5`} />
      <Eq x={100} y={365} start={wf(scene, 1, 'changes')} size={60} tex={T`10a+25+5b`} />
      <Tag x={560} y={378} start={wf(scene, 1, 'multiple')} color={FIVE}>multiple of 5</Tag>
      <Tag x={100} y={455} start={wf(scene, 1, 'only remainders')} color={C.muted}>so only remainders by 5 matter</Tag>
      <Svg>
        <Grid
          n={5} vals={V5} ox={1050} oy={240} cell={104} fs={52} rowName="a ↓" colName="b →"
          headStart={wf(scene, 2, 'five by five') - 5}
          numStart={(r) => wf(scene, 2, 'with') + r * 16}
          green={(r, c) => (r === 0 && c === 0 ? wf(scene, 4, 'corner') : null)}
        />
        <Ring x={1050 + 2 * 104} y={240 + 104} w={104} start={wf(scene, 3, 'a is one')} />
      </Svg>
      <Parts x={100} y={545} size={64} parts={[
        ['1', ex[0]], ['+2', ex[1]], ['+4', ex[2]], ['=7', ex[3]],
      ]} />
      <Eq x={100} y={625} start={wf(scene, 3, 'remainder two')} size={64} tex="7=5+2" />
      <Box x={100} y={722} w={880} h={100} start={wf(scene, 5, 'both')} border={FIVE} bg={C.violetSoft} radius={26}>
        <span style={{ fontSize: 52, fontWeight: 900, color: FIVE }}>a and b: BOTH multiples of 5</span>
      </Box>
    </>
  );
};

// ---------- Scene: sol1-table ----------
const Table: SceneComponent = ({ scene }) => {
  const l3 = at(scene, 3, 0);
  const rowGreen = (r: number) => wf(scene, 5, 'green cells') + (r - 1) * 9;
  return (
    <>
      <Out at={l3}>
        <Eq x={100} y={150} start={wf(scene, 0, 'five x')} size={64} tex={T`a=5x,\;b=5y`} />
        <Eq x={100} y={235} start={wf(scene, 0, 'one to twenty')} size={56} tex={T`1\le x<y\le20`} />
        <Parts x={100} y={330} size={56} parts={[
          [T`a^2+ab+b^2`, wf(scene, 1, 'the sum')],
          [T`=25\,`, wf(scene, 1, 'twenty five')],
          [T`\,\boxed{x^2+xy+y^2}`, wf(scene, 1, 'x squared')],
        ]} />
        <Tag x={100} y={425} start={wf(scene, 1, 'twenty five')} color={C.muted}>25: no factor of 7</Tag>
        <Tag x={100} y={490} start={wf(scene, 1, 'inner part')} color={SEVEN}>inner part: needs a 7</Tag>
        <Eq x={100} y={590} start={wf(scene, 2, 'adding')} size={60} tex={T`x\to x+7`} />
        <Eq x={500} y={594} start={wf(scene, 2, 'changes')} size={56} tex={T`14x+49+7y`} />
        <Tag x={100} y={680} start={wf(scene, 2, 'multiple')} color={SEVEN}>multiple of 7</Tag>
        <Tag x={100} y={750} start={wf(scene, 2, 'only remainders')} color={C.muted}>only remainders by 7 matter</Tag>
      </Out>
      <Svg>
        <Grid
          n={7} vals={V7} ox={1000} oy={190} cell={92} fs={50} rowName="x ↓" colName="y →"
          headStart={at(scene, 3, -0.05)}
          numStart={(r) => at(scene, 3, 0.1 + r * 0.11)}
          green={(r) => (r === 0 ? wf(scene, 4, 'green') : rowGreen(r))}
          stroke={(r, c) => (r === 0 ? GOOD : c === (2 * r) % 7 ? BLUE : AMBER)}
        />
      </Svg>
      <Eq x={100} y={170} start={at(scene, 3, 0.2)} size={56} tex={T`x^2+xy+y^2\bmod 7`} />
      <Tag x={100} y={270} start={wf(scene, 3, 'green means')} color={DKGREEN}>green = remainder 0</Tag>
      <Eq x={100} y={350} start={wf(scene, 4, 'x at zero')} size={56} tex={T`x=0:\;y^2`} />
      <Box x={100} y={470} w={300} h={84} start={wf(scene, 5, 'y equals two')} border={BLUE}><span style={{ fontSize: 52, color: BLUE, fontWeight: 900 }}>y = 2x</span></Box>
      <Box x={440} y={470} w={300} h={84} start={wf(scene, 5, 'y equals four')} border={AMBER}><span style={{ fontSize: 52, color: AMBER, fontWeight: 900 }}>y = 4x</span></Box>
      <Tag x={100} y={575} start={wf(scene, 5, 'four x')} color={C.muted}>2x and 4x by remainder</Tag>
      <Eq x={100} y={650} start={wf(scene, 6, 'x squared', 0, 0)} size={56} tex={T`x^2+x(2x)+(2x)^2`} out={at(scene, 7, 0)} />
      <Parts x={100} y={730} size={56} out={at(scene, 7, 0)} parts={[
        [T`=x^2+2x^2+4x^2`, wf(scene, 6, 'plus two')],
        [T`=7x^2`, wf(scene, 6, 'seven x')],
      ]} />
      <Eq x={100} y={650} start={wf(scene, 7, 'y equal')} size={56} tex={T`x^2+x(4x)+(4x)^2`} />
      <Parts x={100} y={730} size={56} parts={[
        [T`=x^2+4x^2+16x^2`, wf(scene, 7, 'gives')],
        [T`=21x^2`, wf(scene, 7, 'twenty one')],
      ]} />
    </>
  );
};

// ---------- Scene: sol1-count ----------
const COUNT_GRID = { ox: 160, oy: 230, cell: 70 };
const cellXY = (r: number, c: number) => ({ x: COUNT_GRID.ox + c * COUNT_GRID.cell, y: COUNT_GRID.oy + r * COUNT_GRID.cell });

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { ox, oy, cell } = COUNT_GRID;
  const lists = [1, 2, 3, 4, 5, 6, 0];
  const diag = ease(f, wf(scene, 4, 'never equal'), 12);
  const corner = cellXY(0, 0);
  return (
    <>
      <Svg>
        <Grid
          n={7} vals={V7} ox={ox} oy={oy} cell={cell} fs={48} rowName="x ↓" colName="y →"
          headStart={-100} numStart={() => -100}
          green={() => -100}
          stroke={(r, c) => (r === 0 ? GOOD : c === (2 * r) % 7 ? BLUE : AMBER)}
        />
        <Ring x={cellXY(1, 2).x} y={cellXY(1, 2).y} w={cell} start={wf(scene, 2, 'three times three')} />
        <Ring x={cellXY(1, 2).x} y={cellXY(1, 2).y} w={cell} start={wf(scene, 3, 'both orders')} color={C.red} pulse />
        <Ring x={cellXY(2, 1).x} y={cellXY(2, 1).y} w={cell} start={wf(scene, 3, 'both orders')} color={C.red} pulse />
        {range(7).map((i) => <rect key={i} x={cellXY(i, i).x + 2} y={cellXY(i, i).y + 2} width={cell - 4} height={cell - 4} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="10 7" opacity={diag * 0.8} />)}
        <Ring x={corner.x} y={corner.y} w={cell} start={wf(scene, 5, 'corner cell')} color={DKGREEN} />
      </Svg>
      {lists.map((k, i) => {
        const nums = range(20).map((n) => n + 1).filter((n) => n % 7 === k);
        const st = k === 0 ? wf(scene, 1, 'seven') : wf(scene, 0, 'each') + i * 10;
        return (
          <Tag key={k} x={820} y={140 + i * 82} start={st} size={50}>
            <span style={{ color: C.muted }}>{k}: </span>{nums.slice(0, 3).join(', ')}
          </Tag>
        );
      })}
      <Tag x={1330} y={190} start={wf(scene, 0, 'three times')} out={at(scene, 2, 0)} color={C.muted}>3 numbers each</Tag>
      <Parts x={1330} y={190} size={64} parts={[[T`3\times3=9`, wf(scene, 2, 'three times three')]]} />
      <Tag x={1330} y={280} start={wf(scene, 2, 'six rows')} color={C.muted}>6 rows × 2 cells</Tag>
      <Parts x={1330} y={350} size={64} parts={[
        ['12', wf(scene, 3, 'twelve')],
        [T`\times9`, wf(scene, 3, 'nine')],
        ['=108', wf(scene, 3, 'one hundred eight')],
      ]} />
      <Tag x={1330} y={440} w={540} start={wf(scene, 3, 'both orders')} color={TRAP}>same pair, both orders</Tag>
      <Parts x={1330} y={540} size={72} parts={[[T`108\div2=54`, wf(scene, 4, 'half')]]} />
      <Tag x={1330} y={640} start={wf(scene, 5, 'seven and fourteen')} color={DKGREEN}>corner: (7, 14)</Tag>
      <Parts x={1330} y={720} size={80} out={wf(scene, 6, 'fifty five')} parts={[[T`54+1=\;?`, wf(scene, 5, 'one more')]]} />
      <Parts x={1330} y={720} size={80} color={DKGREEN} parts={[[T`54+1=55`, wf(scene, 6, 'fifty five')]]} />
      <ChoiceRow x={150} y={740} size={48} gap={14} start={() => -100} ok={2} okStart={wf(scene, 6, 'is c', 1)} />
      <Sfx start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- Scene: sol2-cubes ----------
const Cubes: SceneComponent = ({ scene }) => {
  const cw = wf(scene, 0, 'cancel');
  const nw = sq(scene, 2, 'zero one two three four');
  const rw = sq(scene, 2, 'zero one three two four', 'remainders');
  const cubes = [0, 1, 8, 27, 64];
  const rem = [0, 1, 3, 2, 4];
  const rows: [string, number[], number[]][] = [['n', range(5), nw], ['n³', cubes, nw.map((x) => x + 14)], ['mod 5', rem, rw]];
  return (
    <>
      <Eq x={100} y={150} start={wf(scene, 0, 'multiply')} size={64} tex={T`(a-b)(a^2+ab+b^2)`} />
      <Eq x={100} y={240} start={wf(scene, 0, 'minus')} size={64} out={cw} tex={T`=a^3+a^2b+ab^2-a^2b-ab^2-b^3`} />
      <Eq x={100} y={240} start={cw} size={64}
        tex={T`=a^3${tc('#ef4343', T`+\cancel{a^2b}+\cancel{ab^2}-\cancel{a^2b}-\cancel{ab^2}`)}-b^3`} />
      <Eq x={100} y={335} start={wf(scene, 1, 'a cubed')} size={72} tex={T`=a^3-b^3`} />
      <Parts x={100} y={430} size={56} parts={[
        [T`5\mid a^2+ab+b^2`, wf(scene, 1, 'five divides')],
        [T`\Rightarrow5\mid a^3-b^3`, wf(scene, 1, 'cubes match')],
      ]} />
      <Tag x={100} y={505} start={wf(scene, 1, 'remainder')} color={FIVE}>so the cubes have the same remainder by 5</Tag>
      {rows.map(([label, vals, st], r) => (
        <div key={label}>
          <Tag x={100} y={590 + r * 78} start={st[0]} w={300} color={C.muted}>{label}</Tag>
          {vals.map((v, i) => (
            <Tag key={i} x={430 + i * 130} y={590 + r * 78} start={st[i]} w={110} center color={r === 2 ? FIVE : C.ink}>{v}</Tag>
          ))}
        </div>
      ))}
      <Tag x={1180} y={510} start={wf(scene, 2, 'all different')} color={DKGREEN} w={700}>all different!</Tag>
      <Out at={at(scene, 4, 0)}>
        <Tag x={1180} y={590} start={wf(scene, 3, 'same remainder')} color={FIVE}>a and b: same remainder</Tag>
        <Eq x={1180} y={670} start={wf(scene, 3, 'three a')} size={56} tex={T`a^2+a^2+a^2=3a^2`} />
      </Out>
      <Eq x={1180} y={590} start={wf(scene, 4, 'five must')} size={56} tex={T`5\mid3a^2\Rightarrow5\mid a`} />
      <Eq x={1180} y={665} start={wf(scene, 4, 'and b')} size={56} tex={T`5\mid a,\;5\mid b`} />
      <Eq x={1180} y={745} start={wf(scene, 4, 'five x')} size={64} color={FIVE} tex={T`a=5x,\;b=5y`} />
    </>
  );
};

// ---------- Scene: sol2-families ----------
const FAM = { A: { cx: 430, nums: [1, 2, 4], col: FIVE, rem: 1 }, B: { cx: 1110, nums: [3, 5, 6], col: AMBER, rem: 6 } };
const NumChip: React.FC<{ x: number; y: number; n: number; color: string; start: number }> = ({ x, y, n, color, start }) => (
  <Box x={x - 60} y={y} w={120} h={96} start={start} border={color} radius={22}><span style={{ fontSize: 60, fontWeight: 900, color }}>{n}</span></Box>
);

const Families: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = {
    A: wf(scene, 0, 'one family', 0, -10), B: wf(scene, 1, 'the second family', 0, -10),
    g: wf(scene, 4, 'zero\'s'), links: wf(scene, 6, 'pairs of remainders'),
  };
  const bub = (k: 'A' | 'B') => {
    const { cx, col } = FAM[k];
    const p = ease(f, t[k] - 20, 14);
    return (
      <g opacity={p}>
        <ellipse cx={cx} cy={455} rx={330} ry={150} fill={col === FIVE ? 'rgba(123,97,255,0.10)' : 'rgba(245,159,10,0.12)'} stroke={col} strokeWidth={6} />
      </g>
    );
  };
  const arcs = (k: 'A' | 'B') => {
    const { cx, col } = FAM[k];
    const x = [cx - 160, cx, cx + 160];
    const pairs: [number, number][] = [[0, 1], [1, 2], [0, 2]];
    return pairs.map(([i, j], n) => {
      const p = ease(f, t.links + n * 18, 12);
      const dep = j - i === 2 ? 44 : 22;
      return <path key={`${k}${n}`} d={`M${x[i]} 455 Q${(x[i] + x[j]) / 2} ${455 + dep * 2} ${x[j]} 455`} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" opacity={p} />;
    });
  };
  const gp = ease(f, t.g - 10, 14);
  const cubes = (k: 'A' | 'B', tex: string, st: number) => <Eq x={k === 'A' ? 100 : 960} y={630} start={st} size={56} out={at(scene, 2, 0)} tex={tex} />;
  return (
    <>
      <Eq x={100} y={130} start={-100} size={56} tex={T`\boxed{x^2+xy+y^2}`} />
      <Eq x={640} y={134} start={wf(scene, 2, 'seven divides')} size={56} tex={T`(x-y)(x^2+xy+y^2)=x^3-y^3`} />
      <Svg>
        {bub('A')}
        {bub('B')}
        <g opacity={gp}>
          <ellipse cx={1640} cy={455} rx={140} ry={150} fill="rgba(154,161,176,0.16)" stroke={GREY} strokeWidth={6} />
        </g>
        {arcs('A')}
        {arcs('B')}
      </Svg>
      {FAM.A.nums.map((n, i) => <NumChip key={n} x={FAM.A.cx - 160 + i * 160} y={355} n={n} color={FIVE} start={sq(scene, 0, 'one two four', 'cubes of').slice(i)[0] - 5} />)}
      {FAM.B.nums.map((n, i) => <NumChip key={n} x={FAM.B.cx - 160 + i * 160} y={355} n={n} color={AMBER} start={sq(scene, 1, 'three five six', 'cubes of')[i] - 5} />)}
      <Tag x={FAM.A.cx} y={510} w={600} center start={wf(scene, 0, 'remainder one')} color={FIVE}>cube remainder 1</Tag>
      <Tag x={FAM.B.cx} y={510} w={600} center start={wf(scene, 1, 'remainder six')} color={AMBER}>cube remainder 6</Tag>
      {cubes('A', T`1^3=1,\;2^3=8,\;4^3=64`, sq(scene, 0, 'one two four', 'cubes of')[2])}
      {cubes('B', T`3^3=27,\;5^3=125,\;6^3=216`, sq(scene, 1, 'three five six', 'cubes of')[2])}
      <NumChip x={1640} y={355} n={0} color={GREY} start={t.g} />
      <Tag x={1450} y={615} start={wf(scene, 4, 'cube matches')} color={C.muted} out={at(scene, 5, 0)}>0³ → remainder 0</Tag>
      <Out at={at(scene, 6, 0)}>
        <Eq x={100} y={660} start={wf(scene, 2, 'seven divides')} size={56} tex={T`2^3-1^3=8-1=7`} />
        <Tag x={720} y={672} start={wf(scene, 2, 'seven divides')} color={DKGREEN}>7 divides it</Tag>
        <Eq x={100} y={740} start={wf(scene, 2, 'x minus y')} size={56} tex={T`2-1=1`} />
        <Tag x={400} y={752} start={wf(scene, 2, 'but not')} color={TRAP}>not by 7</Tag>
      </Out>
      <Out at={at(scene, 4, 0)}>
        <Eq x={1100} y={640} start={wf(scene, 3, 'divide')} size={56} tex={T`7\mid x^2+xy+y^2`} />
        <Eq x={1100} y={720} start={wf(scene, 3, 'those pairs')} size={64} tex={T`1+2+4=7`} />
        <Mk kind="ok" x={1640} y={755} start={wf(scene, 3, 'work')} size={64} />
      </Out>
      <Out at={at(scene, 5, 0)}>
        <Eq x={1100} y={720} start={wf(scene, 4, 'different families')} size={64} tex={T`1+3+9=13`} />
        <Mk kind="no" x={1640} y={755} start={wf(scene, 4, 'fail')} size={64} />
      </Out>
      <Eq x={1100} y={640} start={wf(scene, 5, 'we get')} size={56} tex={T`x^2+x^2+x^2=3x^2`} out={at(scene, 6, 0)} />
      <Eq x={1100} y={720} start={wf(scene, 5, 'both are')} size={56} tex={T`7\mid3x^2\Rightarrow7\mid x`} out={at(scene, 6, 0)} />
      <Tag x={1640} y={460} w={260} center start={wf(scene, 5, 'both are')} color={C.muted}>7, 14</Tag>
      <Parts x={100} y={650} size={64} parts={[[T`3\times3=9`, wf(scene, 6, 'three times three', 0, 0)]]} />
      <Parts x={480} y={650} size={64} parts={[[T`3\times9=27`, wf(scene, 6, 'twenty seven')]]} />
      <Parts x={1000} y={625} size={84} color={DKGREEN} parts={[
        ['27', wf(scene, 7, 'twenty seven')],
        ['+27', wf(scene, 7, 'twenty seven', 0, 0, 1)],
        ['+1', wf(scene, 7, 'seven and fourteen')],
        ['=55', wf(scene, 7, 'fifty five')],
      ]} />
      <Sfx start={lineEnd(scene, 7)} />
      <Box x={100} y={750} w={1720} h={90} start={wf(scene, 8, 'think cubes', 0, -40)} border={SEVEN} bg={C.primarySoft}>
        <span style={{ fontSize: 52, color: C.ink }}>See a² + ab + b²? Think a³ − b³.</span>
      </Box>
    </>
  );
};

// ---------- Scene: traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; title: string; mark: number; children: React.ReactNode }> = ({ x, y, start, title, mark, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 820, height: 340, borderRadius: 28, background: '#fff', border: `5px solid ${TRAP}`, boxSizing: 'border-box', padding: '14px 30px', boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: TRAP }}>{title}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>{children}</div>
      </div>
      <Mk kind="no" x={x + 750} y={y + 55} start={mark} size={64} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const body = (st: number): React.CSSProperties => ({ fontSize: 48, fontWeight: 800, lineHeight: 1.2, opacity: ease(f, st, 10) });
  return (
    <>
      <TrapCard x={100} y={130} start={wf(scene, 0, 'choice')} title="Choice A: 28" mark={wf(scene, 0, 'one of')}>
        <div style={{ opacity: ease(f, wf(scene, 0, 'twenty seven'), 10) }}><Tex tex={T`27+1=28`} size={64} /></div>
        <div style={body(wf(scene, 0, 'only one'))}>only one of the two families</div>
      </TrapCard>
      <TrapCard x={980} y={130} start={wf(scene, 1, 'choice')} title="Choice B: 54" mark={wf(scene, 1, 'forgets')}>
        <div style={{ opacity: ease(f, wf(scene, 1, 'fifty four'), 10) }}><Tex tex={T`27+27=54`} size={64} /></div>
        <div style={body(wf(scene, 1, 'corner pair'))}>the pair (35, 70) is missing</div>
      </TrapCard>
      <TrapCard x={100} y={490} start={wf(scene, 2, 'choice')} title="Choice D: 110" mark={wf(scene, 2, 'counts')}>
        <div style={{ opacity: ease(f, wf(scene, 2, 'one hundred ten'), 10) }}><Tex tex={T`55\times2=110`} size={64} /></div>
        <div style={body(wf(scene, 2, 'both orders'))}>both orders, but a &lt; b</div>
      </TrapCard>
      <TrapCard x={980} y={490} start={wf(scene, 3, 'choice')} title="Choice E: 190" mark={wf(scene, 3, 'uses')}>
        <div style={{ opacity: ease(f, wf(scene, 3, 'one hundred ninety'), 10) }}><Tex tex={T`20\times19\div2=190`} size={64} /></div>
        <div style={body(wf(scene, 3, 'only the five'))}>the 7 was never tested</div>
      </TrapCard>
    </>
  );
};

// ---------- Scene: variant ----------
const VariantCard: React.FC<{ start: number; mark?: number; w?: number; size?: number }> = ({ start, mark, w = 1700, size = 54 }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: 100, top: 190, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <Tex tex="1\le a<b\le28" size={t} />. How many pairs make{' '}
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex="a^2+ab+b^2" size={t} /></span>{' '}
      <span style={{ whiteSpace: 'nowrap' }}>{mark === undefined ? <>divisible by <Tex tex="14" size={t} /></> : <Mark on={mark}>divisible by <Tex tex="14" size={t} /></Mark>}?</span>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => <VariantCard start={wf(scene, 0, 'now')} mark={wf(scene, 1, 'divisible')} />;

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} w={1270} size={48} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-sol ----------
const VariantSol: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const t3 = sq(scene, 2, 'three two two twelve');
  const odd = wf(scene, 0, 'is odd', 1);
  const row = (y: number, label: string, st: number, mk: 'ok' | 'no', mst: number) => (
    <>
      <Tag x={110} y={y} start={st} size={50} color={mk === 'ok' ? DKGREEN : C.ink}>{label}</Tag>
      <Mk kind={mk} x={1290} y={y + 32} start={mst} size={60} />
    </>
  );
  return (
    <>
      <Parts x={110} y={150} size={72} parts={[
        ['14', wf(scene, 0, 'fourteen')], ['=2', wf(scene, 0, 'two times')], [T`\times` + tc(SEVEN, '7'), wf(scene, 0, 'times seven', 1)],
      ]} />
      <Out at={l1}>
        {row(300, 'odd, odd: odd + odd + odd = odd', wf(scene, 0, 'if'), 'no', odd)}
        {row(390, 'one odd: one odd term + two even terms', wf(scene, 0, 'or b'), 'no', odd + 8)}
        {row(480, 'even, even: every term even', wf(scene, 0, 'both numbers'), 'ok', wf(scene, 0, 'even'))}
      </Out>
      <Eq x={110} y={270} start={wf(scene, 1, 'two x')} size={64} tex={T`a=2x,\;b=2y`} />
      <Eq x={110} y={360} start={wf(scene, 1, 'up to')} size={56} tex={T`1\le x<y\le14`} />
      {[1, 2, 3, 4, 5, 6, 0].map((k, i) => (
        <Tag key={k} x={1150} y={150 + i * 82} start={k === 0 ? wf(scene, 1, 'twice') : wf(scene, 1, 'each remainder') + i * 8} size={50}>
          <span style={{ color: C.muted }}>{k}: </span>{k === 0 ? '7, 14' : `${k}, ${k + 7}`}
        </Tag>
      ))}
      <Tag x={110} y={455} start={wf(scene, 1, 'twice')} color={C.muted} w={900}>each remainder shows up twice</Tag>
      <Tag x={1450} y={150} start={wf(scene, 2, 'each family')} size={50} color={C.muted}>families</Tag>
      <Tag x={1450} y={232} start={wf(scene, 2, 'each family')} size={56} color={FIVE}>1, 2, 4</Tag>
      <Tag x={1450} y={314} start={wf(scene, 2, 'each family')} size={56} color={AMBER}>3, 5, 6</Tag>
      <Parts x={110} y={570} size={72} parts={[
        ['3', t3[0]], [T`\times2`, t3[1]], [T`\times2`, t3[2]], ['=12', t3[3]],
      ]} />
      <Parts x={110} y={690} size={90} color={DKGREEN} parts={[
        ['12', wf(scene, 3, 'twelve')], ['+12', wf(scene, 3, 'twelve', 0, 0, 1)], ['+1', wf(scene, 3, 'seven and fourteen')], ['=25', wf(scene, 3, 'twenty five')],
      ]} />
      <Sfx start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- Scene: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tag x={150} y={150} start={wf(scene, 0, 'four thousand')} size={80}>4,950 pairs</Tag>
      <Tag x={150} y={270} start={wf(scene, 0, 'fifty five')} size={92} color={DKGREEN}>55 pass the test</Tag>
      <Box x={150} y={430} w={1620} h={380} start={wf(scene, 1, 'big')} border={FIVE} bg={C.card} radius={32}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, whiteSpace: 'normal', padding: '0 40px' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: FIVE }}>Split the divisor: 35 = 5 × 7</div>
          <div style={{ fontSize: 50, opacity: ease(f, wf(scene, 1, 'five forces'), 10) }}>5 → a and b are both multiples of 5</div>
          <div style={{ fontSize: 50, opacity: ease(f, lineEnd(scene, 1) - 20, 10) }}>7 → families by cube remainder</div>
        </div>
      </Box>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: NameScene,
  asked: Asked,
  try1: PauseScene(5),
  'sol1-five': Five,
  'sol1-table': Table,
  'sol1-count': Count,
  'sol2-cubes': Cubes,
  'sol2-families': Families,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-28-pairs-below-100-by-35-thumb`): cards a < b and the sum, big. No answer, no 5 x 7 split.
export const Thumb: React.FC = () => {
  const card = (letter: string, color: string) => (
    <div style={{ width: 230, height: 190, borderRadius: 28, background: '#fff', border: `6px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color, boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>{letter}</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Divisible', 'by', <span key="n" style={{ color: C.red }}>35?</span>]}>
      <div style={{ width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {card('a', BLUE)}
          <span style={{ fontSize: 120, fontWeight: 900, color: C.ink }}>&lt;</span>
          {card('b', AMBER)}
        </div>
        <Tex tex="a^2+ab+b^2" size={92} />
      </div>
    </ThumbFrame>
  );
};
