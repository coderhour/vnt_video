import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-ordered-pairs-100-divides-ab';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TWO = C.violet; // twos are purple coins
const FIVE = C.primary; // fives are teal coins
const BLUE = C.blue;
const AMBER = C.amber;
const COL: Record<number, string> = { 2: TWO, 5: FIVE, 3: '#9aa1b0' };
const CHOICES = ['217', '265', '400', '520', '640'];
const T = String.raw;
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;
const GREEN_D = '#0f7a37';
const INF = 1e9;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of single words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: number }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out, center,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const pos: React.CSSProperties = center === undefined ? { left: x } : { left: x - center, width: center * 2, display: 'flex', justifyContent: 'center' };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform, ...pos }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({
  x, y, parts, size = 64, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={/^[-+=]/.test(t) ? `{}${t}` : t} size={Math.max(56, size)} color={color} />
        </span>
      ))}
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
    <div style={{ position: 'absolute', left: center ? x - (w ?? 800) / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: Math.max(48, size), fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; radius?: number; out?: number; column?: boolean; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, radius = 22, out, column, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `5px solid ${border}`, boxSizing: 'border-box', display: 'flex', flexDirection: column ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: column ? 6 : 16, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Fades a whole group of children out from frame `a`. */
const Out: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, a, 0, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Check or cross, popping in at `start`. (x, y) = centre. */
const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number }> = ({ kind, x, y, start, size = 72 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = kind === 'ok' ? C.green : C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? (
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

const Sfx: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; start: number; color: string; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, soft, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A round coin: purple 2, teal 5, grey 3. Inline (not absolutely positioned). */
const Coin: React.FC<{ n: number | string; size?: number; start?: number }> = ({ n, size = 56, start }) => {
  const f = useCurrentFrame();
  const s = start === undefined ? 1 : pop(f, start);
  return (
    <span style={{ display: 'inline-flex', width: size, height: size, borderRadius: '50%', background: COL[Number(n)] ?? C.muted, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }}>
      {n}
    </span>
  );
};

/** The factor rack: one slot per prime factor of the target. `fill[i]` = frame when slot i gets its coin (null = empty). */
const Rack: React.FC<{
  x: number; y: number; parts?: number[]; fill?: (number | null)[]; slot?: number; label?: boolean;
  start?: number; out?: number; flash?: { from: number; idx: number[] }; lit?: { from: number; n: number };
}> = ({ x, y, parts = [2, 2, 5, 5], fill = [], slot = 110, label = true, start = -100, out, flash, lit }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 12));
  if (o <= 0) return null;
  const prod = parts.reduce((a, b) => a * b, 1);
  const lab = `${prod}=${parts.map((p) => tc(COL[p], String(p))).join('\\times')}`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {label && (
        <div style={{ position: 'absolute', left: 0, top: -slot * 0.78, whiteSpace: 'nowrap' }}>
          <Tex tex={lab} size={Math.max(56, slot * 0.46)} />
        </div>
      )}
      <div style={{ display: 'flex', gap: 16 }}>
        {parts.map((p, i) => {
          const fl = fill[i];
          const filled = fl !== null && fl !== undefined && f >= fl;
          const isLit = lit && f >= lit.from && p === lit.n;
          const isFlash = flash && f >= flash.from && flash.idx.includes(i) && !filled;
          const pulse = isFlash ? 0.5 + 0.5 * Math.sin((f - flash!.from) / 4) : 0;
          return (
            <div
              key={i}
              style={{
                width: slot, height: slot, borderRadius: slot * 0.22, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isLit ? `${COL[p]}33` : isFlash ? `rgba(239,67,67,${0.06 + 0.1 * pulse})` : C.card,
                border: `${isLit ? 7 : 5}px ${filled || isLit ? 'solid' : 'dashed'} ${isFlash ? C.red : COL[p]}${filled || isLit || isFlash ? '' : '99'}`,
                boxShadow: isLit ? `0 0 24px ${COL[p]}66` : '0 3px 10px rgba(30,40,80,0.05)',
              }}
            >
              {filled ? <Coin n={p} size={slot * 0.74} start={fl!} /> : <span style={{ fontSize: slot * 0.5, fontWeight: 900, color: `${COL[p]}55` }}>{p}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** A strip of numbered cells. `lit` groups light up (cell background = colour) from their frame. */
const Strip: React.FC<{ x: number; y: number; nums: number[]; w: number; gap: number; size: number; start: number; lit?: { set: number[]; from: number; color: string }[] }> = ({
  x, y, nums, w, gap, size, start, lit = [],
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {nums.map((n) => {
        const g = lit.find((l) => l.set.includes(n) && f >= l.from);
        return (
          <div key={n} style={{ width: w, height: w, borderRadius: 14, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size), fontWeight: 900, background: g ? g.color : C.card, color: g ? '#fff' : C.ink, border: `3px solid ${g ? g.color : C.line}`, transform: g ? `scale(${1 + 0.08 * (1 - ease(f, g.from, 8))})` : undefined }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card + choices ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      How many ordered pairs <Tex tex="(a,b)" size={t} /> of integers with <Tex tex={T`{1\le a\le100}`} size={t} /> and <Tex tex={T`{1\le b\le100}`} size={t} /> have <Tex tex="ab" size={t} /> divisible by <Tex tex="100" size={t} />?
    </div>
  );
};

const VariantCard: React.FC<{ start: number; x?: number; y?: number; w?: number; size?: number }> = ({ start, x = 100, y = 170, w = 1700, size = 54 }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: `5px solid ${AMBER}`, ...fadeUp(f, start) }}>
      Now <Tex tex={T`{1\le a\le20}`} size={t} /> and <Tex tex={T`{1\le b\le20}`} size={t} />. How many ordered pairs have <Tex tex="ab" size={t} /> divisible by <Tex tex="20" size={t} />?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: (i: number) => number; gap?: number; glow?: { i: number; from: number } }> = ({ x, y, size, start, gap = 22, glow }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const g = glow && glow.i === i ? ease(f, glow.from, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0 ? `rgba(33,196,93,${0.12 * g})` : C.card, border: `${g > 0 ? 5 : 3}px solid ${g > 0 ? C.green : C.line}`, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: g > 0 ? `0 0 ${30 * g}px rgba(33,196,93,0.5)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const NumCard: React.FC<{ x: number; y: number; letter: string; color: string; start: number; w?: number; h?: number }> = ({ x, y, letter, color, start, w = 330, h = 150 }) => (
  <Box x={x} y={y} w={w} h={h} start={start} border={color} radius={30}>
    <span style={{ fontSize: 96, color }}>{letter}</span>
    <span style={{ fontSize: 52, color: C.muted }}>1 – 100</span>
  </Box>
);

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene: s }) => (
  <>
    <NumCard x={130} y={170} letter="a" color={BLUE} start={-100} />
    <NumCard x={500} y={170} letter="b" color={AMBER} start={-100} />
    <Eq x={130} y={400} start={wf(s, 0, 'ten')} size={84} tex={T`100\times100=10{,}000`} />
    <Tag x={130} y={540} start={wf(s, 0, 'ordered')} size={56} color={C.muted}>ordered pairs (a, b)</Tag>
    <Eq x={910} y={190} start={wf(s, 0, 'product')} size={72} tex={T`a\times b\ \text{divisible by }100\,?`} />
    <Rack x={1150} y={560} fill={[]} start={wf(s, 0, 'divisible')} />
  </>
);

// ---------- Scene: question / name / try ----------

const Question: SceneComponent = () => (
  <>
    <QuestionCard x={100} y={160} w={1700} size={52} start={0} />
    <ChoiceRow x={110} y={580} size={56} start={(i) => i * 2} />
  </>
);

const NameScene: SceneComponent = () => (
  <>
    <QuestionCard x={100} y={160} w={1700} size={52} start={-100} />
    <ChoiceRow x={110} y={580} size={56} start={() => -100} />
  </>
);

const PauseScene = (seconds: number): SceneComponent => ({ scene }) => (
  <>
    <QuestionCard x={60} y={140} w={1330} size={48} start={-100} />
    <ChoiceRow x={60} y={560} size={48} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene: s }) => {
  const sw3 = at(s, 3, 0);
  const sw2 = at(s, 2, 0);
  return (
    <>
      <Out at={sw2}>
        <Eq x={110} y={160} start={wf(s, 0, 'twenty with five')} size={72} tex={T`(20,5)`} />
        <Mk kind="ok" x={410} y={205} start={wf(s, 0, 'twenty with five', 2)} size={80} />
        <Eq x={640} y={160} start={wf(s, 0, 'five with twenty')} size={72} tex={T`(5,20)`} />
        <Mk kind="ok" x={940} y={205} start={wf(s, 0, 'five with twenty', 2)} size={80} />
        <Tag x={1100} y={165} start={wf(s, 0, 'two different')} size={56} color={C.green}>2 different pairs</Tag>
        <Eq x={110} y={330} start={wf(s, 1, 'ten with ten')} size={72} tex={T`(10,10)`} />
        <Mk kind="ok" x={450} y={375} start={wf(s, 1, 'ten with ten', 2)} size={80} />
        <Tag x={700} y={335} start={wf(s, 1, 'equal')} size={56} color={C.muted}>a = b is allowed</Tag>
        <Tag x={1300} y={335} start={wf(s, 1, 'counts once')} size={56} color={C.green}>1 pair</Tag>
      </Out>
      <Rack x={110} y={440} start={sw2 + 4} out={sw3} fill={sq(s, 2, 'two two five five')} />
      <Out at={sw3}>
        <Eq x={760} y={340} start={wf(s, 2, 'so')} size={70} tex={T`20\times5=100`} />
        <Eq x={760} y={450} start={wf(s, 2, 'needs')} size={56} tex={`(${tc(TWO, '2')}\\times${tc(TWO, '2')}\\times${tc(FIVE, '5')})\\times${tc(FIVE, '5')}`} />
        <Mk kind="ok" x={1310} y={380} start={wf(s, 2, 'fives')} />
      </Out>
      <Rack x={110} y={440} start={sw3} label={false} fill={[wf(s, 3, 'ten'), null, wf(s, 3, 'ten') + 8, wf(s, 3, 'fifteen')]} flash={{ from: wf(s, 3, 'only'), idx: [1] }} />
      <Eq x={760} y={340} start={wf(s, 3, 'ten times')} size={70} tex={T`10\times15=150`} />
      <Eq x={760} y={450} start={wf(s, 3, 'fifty')} size={56} tex={`(${tc(TWO, '2')}\\times${tc(FIVE, '5')})\\times(${tc('#9aa1b0', '3')}\\times${tc(FIVE, '5')})`} />
      <Tag x={760} y={570} start={wf(s, 3, 'one two')} size={52} color={C.red}>one purple slot stays empty</Tag>
      <Mk kind="no" x={1350} y={380} start={wf(s, 3, 'fails')} />
    </>
  );
};

// ---------- Scene: Solution 1, partners ----------

const Partners: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tens = range(10).map((i) => (i + 1) * 10);
  const c0 = wf(s, 2, 'from'), c1 = wf(s, 2, 'one hundred', 0, 0);
  return (
    <>
      <Out at={at(s, 1, 0)}>
        <Box x={110} y={160} w={260} h={150} start={wf(s, 0, 'fix')} border={BLUE} radius={30}>
          <span style={{ fontSize: 96, color: BLUE }}>a</span>
        </Box>
        <Tag x={400} y={185} start={wf(s, 0, 'fix')} size={52} color={C.muted}>stays fixed</Tag>
        {[0, 1, 2].map((i) => (
          <Box key={i} x={110 + i * 300} y={380} w={260} h={150} start={wf(s, 0, 'every') + i * 8} border={AMBER} radius={30}>
            <span style={{ fontSize: 96, color: AMBER }}>b</span>
          </Box>
        ))}
        <Tag x={1030} y={410} start={wf(s, 0, 'works')} size={52} w={800}>partners: every b that works</Tag>
      </Out>
      <Out at={at(s, 2, 0)}>
        <Eq x={700} y={300} start={wf(s, 1, 'thirty')} size={60} tex={`30=${tc(TWO, '2')}\\times3\\times${tc(FIVE, '5')}`} />
        <Rack x={110} y={290} parts={[2, 2, 5, 5]} fill={[sq(s, 1, 'two')[0], null, sq(s, 1, 'five')[0], null]} flash={{ from: wf(s, 1, 'missing'), idx: [1, 3] }} start={wf(s, 1, 'thirty')} label={false} slot={110} />
        <Tag x={700} y={420} start={wf(s, 1, 'missing')} size={52} w={1100} color={C.red}>missing one 2 and one 5</Tag>
      </Out>
      <Out at={at(s, 4, 0)}>
        <Eq x={110} y={160} start={wf(s, 2, 'multiple')} size={56} tex={`${tc(TWO, '2')}\\times${tc(FIVE, '5')}=10:\\;\\text{partners are multiples of }10`} />
        <div style={{ position: 'absolute', left: 110, top: 290, display: 'flex', gap: 10 }}>
          {tens.map((n, i) => (
            <div key={n} style={{ ...fadeUp(f, c0 + Math.round(((c1 - c0) * i) / 9) - 4, 8), width: 150, height: 90, borderRadius: 16, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, boxSizing: 'border-box' }}>
              {n}
            </div>
          ))}
        </div>
        <Tag x={110} y={410} start={wf(s, 2, 'ten partners')} size={56} color={GREEN_D}>10 partners</Tag>
        <Eq x={110} y={540} start={wf(s, 3, 'greatest')} size={64} tex={T`\gcd(30,100)=10`} />
        <Tag x={800} y={550} start={wf(s, 3, 'count')} size={56} color={GREEN_D}>= the 10 partners</Tag>
      </Out>
      <Eq x={110} y={170} start={wf(s, 4, 'call')} size={64} tex={T`g=\gcd(a,100)`} />
      <Eq x={110} y={330} start={wf(s, 4, 'partners')} size={64} tex={T`\dfrac{100}{g},\;2\cdot\dfrac{100}{g},\;\dots,\;100`} />
      <Tag x={110} y={560} start={wf(s, 4, 'exactly')} size={72} color={GREEN_D}>exactly g of them</Tag>
    </>
  );
};

// ---------- Scene: Solution 1, the table ----------

const TableScene: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const X = [290, 750, 1210];
  const Y = [190, 367, 544];
  const BW = 450;
  const BH = 165;
  const prod = [
    [T`40\times1=40`, T`20\times2=40`, T`20\times4=80`],
    [T`8\times5=40`, T`4\times10=40`, T`4\times20=80`],
    [T`2\times25=50`, T`1\times50=50`, T`1\times100=100`],
  ];
  const ex = [
    ['1, 3, 7…', '2, 6, 14…', '4, 8, 12…'],
    ['5, 15, 35…', '10, 30, 70, 90', '20, 40, 60, 80'],
    ['25, 75', '50', '100'],
  ];
  const cnt = [
    [40, 20, 20],
    [8, 4, 4],
    [2, 1, 1],
  ];
  const r0 = sq(s, 1, 'forty twenty twenty');
  const r1 = sq(s, 5, 'eight four four');
  const countStart: (number | null)[][] = [
    [r0[0], r0[1], r0[2]],
    [r1[0], r1[1], r1[2]],
    [wf(s, 7, 'seventy'), null, null],
  ];
  const l6 = sq(s, 6, 'five ten twenty');
  const prodStart = [
    [wf(s, 2, 'just'), wf(s, 4, 'two partners'), wf(s, 3, 'four partners')],
    [l6[0], l6[1], l6[2]],
    [wf(s, 7, 'fifty'), wf(s, 8, 'fifty gets fifty', 2), wf(s, 8, 'all one', 1)],
  ];
  const sums: [number, number][] = [
    [160, wf(s, 4, 'one hundred sixty')],
    [160, wf(s, 6, 'one hundred sixty')],
    [200, wf(s, 8, 'two hundred pairs')],
  ];
  const gridAt = wf(s, 0, 'table');
  const why: [string, number, number][] = [
    ['50 odd numbers, minus 10 with a 5: 40', r0[0], r0[1]],
    ['25 with just one 2, minus 5 with a 5: 20', r0[1], r0[2]],
    ['25 multiples of 4, minus 5 with a 5: 20', r0[2], at(s, 2, 0)],
    ['5, 15, 35, 45, 55, 65, 85, 95', r1[0], at(s, 6, 0)],
  ];
  const colH = ['no 2', 'one 2', 'two or more 2s'];
  const rowH = ['no 5', 'one 5', 'two 5s'];
  return (
    <>
      {colH.map((t, c) => (
        <Tag key={c} x={X[c] + BW / 2} y={122} center w={BW} start={wf(s, 0, 'twos') + c * 6} size={48} color={TWO}>{t}</Tag>
      ))}
      {rowH.map((t, r) => (
        <Tag key={r} x={190} y={Y[r] + 50} center w={300} start={wf(s, 0, 'fives') + r * 6} size={48} color={FIVE}>{t}</Tag>
      ))}
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => {
          const cs = countStart[r][c];
          const ps = prodStart[r][c];
          const co = cs === null ? 0 : ease(f, cs, 8) * (1 - ease(f, ps - 2, 6));
          return (
            <div key={`${r}${c}`}>
              <div style={{ position: 'absolute', left: X[c], top: Y[r], width: BW, height: BH, borderRadius: 22, boxSizing: 'border-box', background: C.card, border: `4px solid ${f >= ps ? '#b9c3d6' : C.line}`, boxShadow: '0 4px 12px rgba(30,40,80,0.05)', opacity: ease(f, gridAt + r * 4 + c * 4, 10) }} />
              {co > 0 && (
                <div style={{ position: 'absolute', left: X[c], top: Y[r] + 50, width: BW, textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.muted, opacity: co }}>
                  {cnt[r][c]} numbers
                </div>
              )}
              <Eq x={X[c] + BW / 2} center={BW / 2} y={Y[r] + 8} start={ps} size={56} tex={prod[r][c]} />
              <Tag x={X[c] + BW / 2} y={Y[r] + 90} center w={BW} start={ps + 6} size={48} color={C.muted} weight={700}>{ex[r][c]}</Tag>
            </div>
          );
        }),
      )}
      <Tag x={1775} y={122} center w={200} start={sums[0][1]} size={48} color={GREEN_D}>pairs</Tag>
      {sums.map(([v, st], r) => (
        <Tag key={r} x={1775} y={Y[r] + 40} center w={200} start={st} size={72} color={GREEN_D}>{v}</Tag>
      ))}
      {why.map(([t, a, b]) => <Tag key={t} x={960} y={735} center w={1700} start={a} out={b - 6} size={52} color={C.muted}>{t}</Tag>)}
      <EqSplit x={110} y={735} size={64} parts={[[T`160`, wf(s, 9, 'one hundred sixty')], [T`+160`, wf(s, 9, 'twice')], [T`+200`, wf(s, 9, 'two hundred')], [T`=520`, wf(s, 9, 'five hundred twenty')]]} color={GREEN_D} />
      <Chip x={1150} y={730} start={wf(s, 9, 'is d', 1)} color={C.green}>Choice D</Chip>
      <Sfx start={lineEnd(s, 9)} />
    </>
  );
};

// ---------- Scene: Solution 2, case 1 ----------

const Grid: React.FC<{ x: number; y: number; pitch: number; red: number; amber: number; start: number }> = ({ x, y, pitch, red, amber, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const cells = [];
  for (let j = 1; j <= 20; j++) {
    for (let i = 1; i <= 20; i++) {
      const bad = i % 2 === 1 && j % 2 === 1 && f >= red;
      const mix = ((i % 2 === 1 && j % 4 === 2) || (j % 2 === 1 && i % 4 === 2)) && f >= amber;
      cells.push(<div key={`${i},${j}`} style={{ position: 'absolute', left: (i - 1) * pitch, top: (j - 1) * pitch, width: pitch - 2, height: pitch - 2, borderRadius: 3, background: bad ? C.red : mix ? AMBER : '#cfd6e4' }} />);
    }
  }
  return <div style={{ position: 'absolute', left: x, top: y, width: 20 * pitch, height: 20 * pitch, opacity: o }}>{cells}</div>;
};

const Case1: SceneComponent = ({ scene: s }) => {
  const c1 = wf(s, 0, 'both');
  const odd = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  const once = [2, 6, 10, 14, 18];
  const l6 = [wf(s, 6, 'four hundred'), wf(s, 6, 'minus one'), wf(s, 6, 'minus one', 0, 1), wf(s, 6, 'two hundred')];
  const [, k1, k2] = sq(s, 1, 'write five five');
  return (
    <>
      <Box x={110} y={140} w={840} h={150} start={c1} border={FIVE} column>
        <span style={{ fontSize: 48, color: FIVE }}>Case 1</span>
        <span style={{ fontSize: 48 }}>both multiples of 5</span>
      </Box>
      <Box x={980} y={140} w={840} h={150} start={wf(s, 0, 'only')} border={C.muted} out={at(s, 2, 0)} column>
        <span style={{ fontSize: 48, color: C.muted }}>Case 2</span>
        <span style={{ fontSize: 48 }}>only one multiple of 5</span>
      </Box>
      <Eq x={110} y={305} start={wf(s, 1, 'write')} size={56} tex={`a=${tc(FIVE, '5')}x,\\;\\;b=${tc(FIVE, '5')}y`} />
      <Rack x={760} y={330} parts={[2, 2, 5, 5]} fill={[null, null, k1, k2]} start={wf(s, 1, 'write')} out={at(s, 2, 0)} label={false} slot={110} />
      <Eq x={110} y={390} start={wf(s, 2, 'but')} size={56} tex={`ab=${tc(FIVE, '25')}xy`} />
      <Grid x={110} y={490} pitch={17} start={wf(s, 2, 'now')} red={wf(s, 3, 'odd')} amber={wf(s, 5, 'ten')} />
      <Out at={at(s, 4, 0)}>
        <Eq x={700} y={300} start={wf(s, 2, 'now')} size={56} tex={T`1\le x\le20,\;\;1\le y\le20`} />
        <Eq x={700} y={390} start={wf(s, 2, 'four hundred')} size={64} tex={T`20\times20=400`} />
        <Tag x={700} y={490} start={wf(s, 2, 'needs')} size={52}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>xy needs <Coin n={2} size={56} /><Coin n={2} size={56} /></span>
        </Tag>
        <Tag x={700} y={600} start={wf(s, 3, 'odd')} size={52} color={C.red}>both odd: fails</Tag>
        <Eq x={700} y={690} start={wf(s, 3, 'ten times')} size={64} tex={T`10\times10=100`} />
      </Out>
      <Strip x={700} y={310} nums={range(10).map((i) => i + 1)} w={96} gap={8} size={48} start={wf(s, 4, 'odd')} lit={[{ set: odd, from: wf(s, 4, 'odd'), color: C.red }, { set: once, from: wf(s, 4, 'exactly'), color: AMBER }]} />
      <Strip x={700} y={420} nums={range(10).map((i) => i + 11)} w={96} gap={8} size={48} start={wf(s, 4, 'odd')} lit={[{ set: odd, from: wf(s, 4, 'odd'), color: C.red }, { set: once, from: wf(s, 4, 'exactly'), color: AMBER }]} />
      <Tag x={700} y={540} start={wf(s, 4, 'odd')} size={48} color={C.red}>odd numbers</Tag>
      <Tag x={1100} y={540} start={wf(s, 4, 'exactly')} size={48} color={AMBER}>exactly one 2</Tag>
      <Eq x={700} y={640} start={wf(s, 5, 'ten')} out={at(s, 6, 0)} size={64} tex={T`10\times5=50`} />
      <Eq x={1200} y={640} start={wf(s, 5, 'either')} out={at(s, 6, 0)} size={64} tex={T`2\times50=100`} />
      <EqSplit x={600} y={700} size={64} parts={[[T`400`, l6[0]], [T`-100`, l6[1]], [T`-100`, l6[2]], [T`=200`, l6[3]]]} color={GREEN_D} />
      <Box x={1420} y={690} w={440} h={110} start={l6[3]} border={C.green}>
        <span style={{ fontSize: 52, color: GREEN_D }}>Case 1: 200</span>
      </Box>
    </>
  );
};

// ---------- Scene: Solution 2, case 2 ----------

const Case2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const cols = [330, 760, 1190, 1620];
  const chips = ['25', '50', '75', '100'];
  const cStart = [wf(s, 1, 'twenty five'), wf(s, 1, 'fifty'), wf(s, 1, 'seventy five'), wf(s, 1, 'one hundred')];
  const mini = [
    { t: '40 odd numbers', glow: [[wf(s, 4, 'one hundred'), at(s, 5, 0)]] as [number, number][] },
    { t: '20 with one 2', glow: [[wf(s, 4, 'even'), at(s, 5, 0)], [wf(s, 4, 'one hundred'), at(s, 5, 0)]] as [number, number][] },
    { t: '20 multiples of 4', glow: [[wf(s, 3, 'multiple'), at(s, 4, 0)], [wf(s, 4, 'even'), at(s, 5, 0)], [wf(s, 4, 'one hundred'), at(s, 5, 0)]] as [number, number][] },
  ];
  const miniAt = wf(s, 2, 'top');
  const l5 = sq(s, 5, 'twenty twenty forty eighty');
  const l7 = [wf(s, 7, 'two hundred'), wf(s, 7, 'three hundred twenty'), wf(s, 7, 'five hundred twenty')];
  return (
    <>
      <Box x={460} y={150} w={1000} h={150} start={wf(s, 0, 'case')} border={FIVE} out={at(s, 1, 0)}>
        <Coin n={5} size={80} start={wf(s, 0, 'both')} />
        <Coin n={5} size={80} start={wf(s, 0, 'fives')} />
        <span style={{ fontSize: 52 }}>one number brings both</span>
      </Box>
      {chips.map((c, i) => (
        <Box key={c} x={cols[i] - 150} y={150} w={300} h={165} start={cStart[i]} border={FIVE} radius={26}>
          <div style={{ textAlign: 'center', lineHeight: 1 }}>
            <div style={{ fontSize: 76, fontWeight: 900 }}>{c}</div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}><Coin n={5} size={46} /><Coin n={5} size={46} /></div>
          </div>
        </Box>
      ))}
      <Tag x={960} y={345} start={wf(s, 2, 'no five')} center w={1500} size={48} out={at(s, 3, 0)}>its partner is not a multiple of 5</Tag>
      {mini.map((m, i) => {
        const g = Math.max(0, ...m.glow.map(([a, b]) => ease(f, a, 10) * (1 - ease(f, b - 6, 6))));
        return (
          <Box key={i} x={110 + i * 590} y={440} w={540} h={125} start={miniAt + i * 12} border={g > 0.05 ? C.green : C.line} bg={g > 0.05 ? 'rgba(33,196,93,0.14)' : C.card}>
            <span style={{ fontSize: 48 }}>{m.t}</span>
          </Box>
        );
      })}
      <EqSplit x={110} y={590} size={64} end={at(s, 5, 0)} parts={[[T`40`, wf(s, 2, 'eighty')], [T`+20`, wf(s, 2, 'eighty') + 10], [T`+20`, wf(s, 2, 'eighty') + 20], [T`=80`, wf(s, 2, 'eighty') + 30]]} />
      <Eq x={cols[0]} center={150} y={330} start={wf(s, 3, 'twenty each')} size={64} color={GREEN_D} tex="20" />
      <Eq x={cols[2]} center={150} y={330} start={wf(s, 3, 'twenty each') + 8} size={64} color={GREEN_D} tex="20" />
      <Eq x={cols[1]} center={200} y={330} start={wf(s, 4, 'twenty plus')} size={56} color={GREEN_D} tex={T`20+20=40`} />
      <Eq x={cols[3]} center={150} y={330} start={wf(s, 4, 'eighty')} size={64} color={GREEN_D} tex="80" />
      <EqSplit x={110} y={590} size={64} end={at(s, 6, 0)} parts={[[T`20`, l5[0]], [T`+20`, l5[1]], [T`+40`, l5[2]], [T`+80`, l5[3]], [T`=160`, wf(s, 5, 'one hundred sixty')]]} />
      <Tag x={1000} y={600} start={wf(s, 5, 'with')} size={48} color={FIVE} out={at(s, 6, 0)}>multiple of 5 first</Tag>
      <EqSplit x={110} y={590} size={64} end={at(s, 7, 0)} parts={[[T`2\times160`, wf(s, 6, 'double')], [T`=320`, wf(s, 6, 'three hundred twenty')]]} />
      <Box x={1300} y={590} w={520} h={110} start={wf(s, 6, 'three hundred twenty')} border={C.green}>
        <span style={{ fontSize: 52, color: GREEN_D }}>Case 2: 320</span>
      </Box>
      <EqSplit x={110} y={590} size={72} parts={[[T`200`, l7[0]], [T`+320`, l7[1]], [T`=520`, l7[2]]]} color={GREEN_D} />
      <Chip x={920} y={597} start={l7[2]} color={C.green}>D = 520</Chip>
      <Sfx start={lineEnd(s, 7)} />
      <Chip x={960 - 330} y={722} start={wf(s, 8, 'one prime')} color={FIVE} soft>one rare prime? follow it</Chip>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const Row: React.FC<{ y: number; letter: string; val: string; start: number }> = ({ y, letter, val, start }) => (
    <div style={{ position: 'absolute', left: 90, top: y, display: 'flex', alignItems: 'center', gap: 14, background: C.card, border: `3px solid ${C.line}`, borderRadius: 18, padding: '8px 22px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <span style={{ color: C.muted, fontSize: 48 }}>{letter}</span>{val}
    </div>
  );
  return (
    <>
      <Row y={145} letter="A" val="217" start={wf(s, 0, 'choice a')} />
      <Eq x={390} y={145} start={wf(s, 0, 'adds')} size={56} tex={T`1+2+4+5+10+20+25+50+100=217`} />
      <Mk kind="no" x={335} y={185} start={wf(s, 0, 'once', 0, 1)} size={64} />
      <Tag x={390} y={225} start={wf(s, 0, 'per number')} size={48} color={C.red}>40 numbers have 1 partner, not just 1 number</Tag>
      <Row y={320} letter="B" val="265" start={wf(s, 1, 'choice b')} />
      <Eq x={390} y={320} start={wf(s, 2, 'ten')} size={56} tex={T`10+510\div2=265`} />
      <Mk kind="no" x={335} y={360} start={wf(s, 2, 'half')} size={64} />
      <Tag x={390} y={400} start={wf(s, 1, 'order')} size={48} color={C.red}>(20, 5) and (5, 20) become one pair</Tag>
      <Row y={495} letter="C" val="400" start={wf(s, 3, 'choice c')} />
      <Eq x={390} y={495} start={wf(s, 3, 'every')} size={56} tex={T`20\times20=400`} />
      <Eq x={890} y={495} start={wf(s, 3, 'five with five')} size={56} tex={T`(5,5)\to25`} />
      <Mk kind="no" x={335} y={535} start={wf(s, 3, 'five with five', 2)} size={64} />
      <Tag x={390} y={575} start={wf(s, 3, 'five with five', 2)} size={48} color={C.red}>also misses pairs like (4, 25)</Tag>
      <Row y={670} letter="E" val="640" start={wf(s, 4, 'choice e')} />
      <Eq x={390} y={670} start={wf(s, 4, 'both cases')} size={56} tex={T`320+320=640`} />
      <Mk kind="no" x={335} y={710} start={wf(s, 4, 'three hundred twenty')} size={64} />
      <Tag x={390} y={750} start={wf(s, 4, 'three hundred twenty')} size={48} color={C.red}>Case 1 is only 200</Tag>
    </>
  );
};

// ---------- Scene: variant ----------

const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <VariantCard start={wf(s, 0, 'your')} />
    <Rack x={110} y={560} parts={[2, 2, 5]} start={wf(s, 1, 'divisible')} fill={[]} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} x={60} y={150} w={1330} size={48} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-sol ----------

const VariantSol: SceneComponent = ({ scene: s }) => {
  const X = [110, 930, 1410];
  const W = [780, 440, 440];
  const l1 = sq(s, 1, 'eight four four');
  const l2a = wf(s, 2, 'five and fifteen');
  const l2b = wf(s, 2, 'ten gets ten');
  const l2c = wf(s, 2, 'twenty gets twenty');
  const row = (y: number, sets: string[], starts: number[], col: string) =>
    sets.map((t, i) => (
      <Box key={`${y}${i}`} x={X[i]} y={y} w={W[i]} h={100} start={starts[i]} border={col} radius={22}>
        <span style={{ fontSize: 48 }}>{t}</span>
      </Box>
    ));
  return (
    <>
      <Out at={at(s, 1, 0)}>
        <Rack x={110} y={190} parts={[2, 2, 5]} slot={110} start={wf(s, 0, 'sort')} fill={[]} label={false} />
        <Eq x={700} y={205} start={wf(s, 0, 'sort')} size={64} tex={`20=${tc(TWO, '2')}\\times${tc(TWO, '2')}\\times${tc(FIVE, '5')}`} />
        <Eq x={110} y={380} start={wf(s, 0, 'greatest')} size={64} tex={T`\text{partners}=\gcd(a,20)`} />
      </Out>
      <EqSplit x={110} y={150} size={60} parts={[[T`8\times1`, l1[0]], [T`+4\times2`, wf(s, 1, 'four with two')], [T`+4\times4`, wf(s, 1, 'four with four')], [T`=32`, wf(s, 1, 'thirty two')]]} />
      {row(250, ['1, 3, 7, 9, 11, 13, 17, 19', '2, 6, 14, 18', '4, 8, 12, 16'], [l1[0], wf(s, 1, 'four with two'), wf(s, 1, 'four with four')], BLUE)}
      <EqSplit x={110} y={400} size={60} parts={[[T`2\times5`, wf(s, 2, 'get five', 1)], [T`+1\times10`, wf(s, 2, 'ten gets ten', 2)], [T`+1\times20`, wf(s, 2, 'twenty gets twenty', 2)], [T`=40`, wf(s, 2, 'forty')]]} />
      {row(500, ['5, 15', '10', '20'], [l2a, l2b, l2c], FIVE)}
      <EqSplit x={110} y={680} size={80} color={GREEN_D} parts={[[T`32`, wf(s, 3, 'thirty two')], [T`+40`, wf(s, 3, 'plus')], [T`=72`, wf(s, 3, 'seventy two')]]} />
      <Chip x={1000} y={685} start={wf(s, 3, 'seventy two')} color={C.green}>72 pairs</Chip>
      <Sfx start={lineEnd(s, 3)} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tag x={960} y={130} start={wf(s, 0, 'five hundred twenty')} center w={1700} size={100} color={GREEN_D}>520 ordered pairs</Tag>
      <QuestionCard x={170} y={260} w={1580} size={48} start={wf(s, 0, 'product')} />
      <Box x={170} y={490} w={1580} h={340} start={at(s, 1, 0.05)} border={FIVE} radius={32}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '0 40px' }}>
          <div style={{ fontSize: 52, fontWeight: 900, color: FIVE }}>Fix one number</div>
          <div style={{ fontSize: 48, fontWeight: 800, opacity: ease(f, wf(s, 1, 'count'), 10) }}>Count its partners</div>
          <div style={{ fontSize: 48, fontWeight: 800, opacity: ease(f, wf(s, 1, 'add'), 10) }}>Add them all up</div>
          <div style={{ fontSize: 48, fontWeight: 800, color: C.red, opacity: ease(f, wf(s, 1, 'halving'), 10) }}>Ordered pairs: no halving</div>
        </div>
      </Box>
      <SignOff start={at(s, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: NameScene,
  asked: Asked,
  try1: PauseScene(5),
  'sol1-partners': Partners,
  'sol1-table': TableScene,
  'sol2-case1': Case1,
  'sol2-case2': Case2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-28-ordered-pairs-100-divides-ab-thumb`): the a / b cards, a×b and the empty 2-2-5-5 rack. No answer.
export const Thumb: React.FC = () => {
  const card = (letter: string, color: string) => (
    <div style={{ width: 250, height: 130, borderRadius: 26, background: '#fff', border: `6px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>
      <span style={{ fontSize: 84, color }}>{letter}</span>
      <span style={{ fontSize: 44, color: C.muted }}>1–100</span>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['10,000', 'to', <span key="n" style={{ color: C.red }}>Check?</span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        <div style={{ display: 'flex', gap: 24 }}>{card('a', BLUE)}{card('b', AMBER)}</div>
        <div style={{ marginTop: 18 }}><Tex tex={T`a\times b`} size={92} /></div>
        <div style={{ marginTop: 28, display: 'flex', gap: 14 }}>
          {[2, 2, 5, 5].map((p, i) => (
            <div key={i} style={{ width: 118, height: 118, borderRadius: 26, boxSizing: 'border-box', border: `6px dashed ${COL[p]}99`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: `${COL[p]}66` }}>{p}</div>
          ))}
        </div>
      </div>
    </ThumbFrame>
  );
};
