import { Audio, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-gcf-nine-lcm-270';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const BIG = 1e9;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken phrase in line i. Hyphenated words stay whole, so "six" never matches "thirty-six". */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const from = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (answer chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small helpers ----------

const Chime: React.FC<{ at: number }> = ({ at: start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** One row of maths whose pieces appear one by one; x omitted = centred on the stage. */
const Eq: React.FC<{ x?: number; y: number; size?: number; color?: string; parts: [string, number][] }> = ({ x, y, size = 76, color = C.ink, parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x ?? 0, width: x === undefined ? 1920 : undefined, top: y, display: 'flex', justifyContent: 'center', gap: size * 0.27, whiteSpace: 'nowrap' }}>
      {parts.map(([tex, start], i) => (
        <div key={i} style={fadeUp(f, start)}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

/** A full-stage layer that is visible from `show` until `hide` (frames in the scene). */
const Grp: React.FC<{ show?: number; hide?: number; children: React.ReactNode }> = ({ show = 0, hide = BIG, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: (show ? ease(f, show, 10) : 1) * (1 - ease(f, hide, 10)) }}>{children}</div>;
};

const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; color: string; label: string; start: number; size?: number; op?: number }> = ({ x, y, w = 150, h = 92, color, label, start, size = 56, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, opacity: op, boxShadow: '0 6px 16px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>
      {/^[abxy]$/.test(label) ? <Tex tex={label} size={size + 10} color="#fff" /> : label}
    </div>
  );
};

/** The two numbers as blocks: a = [9][x], b = [9][y]. */
const Blocks: React.FC<{ x: number; y: number; starts: [number, number, number, number] }> = ({ x, y, starts }) => (
  <>
    {(['x', 'y'] as const).map((v, i) => (
      <div key={v}>
        <Tile x={x} y={y + i * 120} color={C.primary} label="9" start={starts[i * 2]} />
        <Tile x={x + 166} y={y + i * 120} color={C.violet} label={v} start={starts[i * 2 + 1]} />
      </div>
    ))}
  </>
);

const NoShare: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={C.violet} style={{ fontSize: 56, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex="x" size={56} color="#fff" /> and <Tex tex="y" size={56} color="#fff" /> share no factor bigger than 1
    </Pill>
  );
};

/** A maths chip (white rounded box) that can be struck out in red. */
const MathChip: React.FC<{ x: number; y: number; w: number; tex: string; start: number; strikeAt?: number; op?: number }> = ({ x, y, w, tex, start, strikeAt = BIG, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const k = ease(f, strikeAt, 10);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 26, background: C.card, border: `4px solid ${k > 0 ? C.red : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: op, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      <div style={{ opacity: 1 - 0.55 * k }}>
        <Tex tex={tex} size={64} />
      </div>
      {k > 0 && (
        <svg width={w} height={100} style={{ position: 'absolute', left: -4, top: -4 }}>
          <line x1={14} y1={90} x2={14 + (w - 28) * k} y2={90 - 80 * k} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** A pair card "(a, b)": each number is "?" until it is said; `row` = where it comes from. */
const PairCard: React.FC<{ x: number; y: number; w?: number; start: number; a: number; aAt?: number; b: number; bAt?: number; row?: string; ghost?: boolean; op?: number; strikeAt?: number; tickAt?: number }> = ({ x, y, w = 420, start, a, aAt = 0, b, bAt = 0, row, ghost, op = 1, strikeAt = BIG, tickAt = BIG }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const h = row ? 230 : 130;
  const k = ease(f, strikeAt, 12);
  const tk = pop(f, tickAt);
  const n = (v: number, t: number) => <span style={{ color: f >= t ? C.ink : C.muted }}>{f >= t ? v : '?'}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `4px ${ghost ? 'dashed' : 'solid'} ${k > 0 ? C.red : tk > 0 ? C.green : ghost ? C.muted : C.line}`, transform: `scale(${s})`, opacity: op, boxShadow: '0 8px 24px rgba(30,40,80,0.09)', textAlign: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ marginTop: row ? 14 : 16, lineHeight: '90px', fontSize: row ? 76 : 64, fontWeight: 900, opacity: 1 - 0.5 * k }}>
        ({n(a, aAt)}, {n(b, bAt)})
      </div>
      {row && (
        <div style={{ marginTop: 14 }}>
          <Tex tex={row} size={56} color={C.muted} />
        </div>
      )}
      {k > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: -4, top: -4 }}>
          <line x1={24} y1={h - 20} x2={24 + (w - 48) * k} y2={h - 20 - (h - 40) * k} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
      {tk > 0 && (
        <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', right: -18, top: -26, transform: `scale(${tk})` }}>
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

const CountPill: React.FC<{ x: number; y: number; w: number; text: string; start: number }> = ({ x, y, w, text, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, borderRadius: 55, background: C.green, color: '#fff', fontSize: 74, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{text}</div>
  );
};

// ---------- the question card and choices ----------

/** Fixed line breaks: a highlighted phrase turns bold and must not reflow the card. */
const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; variant?: boolean; two?: boolean; mPairs?: number; mG?: number; mL?: number }> = ({ x, y, w, size, variant, two, mPairs = BIG, mG = BIG, mL = BIG }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: two ? '16px 40px' : '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
      How many pairs of positive integers <Mark on={mPairs}><Tex tex="a < b" size={size} /></Mark>
      <br />
      have <Mark on={mG}>greatest common factor {variant ? 5 : 9}</Mark>
      {two ? ' ' : <br />}
      and <Mark on={mL}>least common multiple {variant ? 180 : 270}</Mark>?
    </div>
  );
};

const CHOICES = [2, 3, 4, 6, 8];

const ChoiceRow: React.FC<{ x: number; y: number; scale?: number; center?: boolean; start: (i: number) => number; rightAt?: number; pulse?: number[] }> = ({ x, y, scale = 1, center, start, rightAt = BIG, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: `${center ? 'translateX(-50%) ' : ''}scale(${scale})`, transformOrigin: center ? '50% 0' : '0 0' }}>
      {CHOICES.map((c, i) => {
        const on = i === 2 && f >= rightAt;
        const t = pulse ? f - pulse[i] : -1;
        const p = t >= 0 && t < 18 ? 1 + 0.14 * Math.sin((t / 18) * Math.PI) : 1;
        return (
          <div key={c} style={{ position: 'relative', ...fadeUp(f, start(i), 10), scale: String(p), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 26px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
            {/* outside the chip's flow, so the row doesn't shift */}
            {on && <span style={{ position: 'absolute', left: 0, right: 0, top: -58, textAlign: 'center', color: C.green, fontSize: 56, fontWeight: 900, lineHeight: 1 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The pause-card figure: two unknown blocks and the two clues. */
const ClueFig: React.FC<{ x: number; y: number; g: number; l: number }> = ({ x, y, g, l }) => {
  const f = useCurrentFrame();
  const clue = (t: string, color: string) => <div style={{ border: `5px solid ${color}`, color, background: C.card, borderRadius: 24, padding: '10px 30px', fontSize: 56, fontWeight: 900 }}>{t}</div>;
  return (
    <>
      <Tile x={x} y={y} w={120} h={104} color={C.ink} label="a" start={6} />
      <div style={{ position: 'absolute', left: x + 120, top: y, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: '100px', ...fadeUp(f, 6) }}>&lt;</div>
      <Tile x={x + 200} y={y} w={120} h={104} color={C.ink} label="b" start={6} />
      <div style={{ position: 'absolute', left: x + 400, top: y, display: 'flex', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, 8) }}>
        {clue(`GCF ${g}`, C.primary)}
        {clue(`LCM ${l}`, C.violet)}
      </div>
    </>
  );
};

// ---------- scenes ----------

/** Two blank tiles in one frame: a pair nobody knows yet. */
const BlankPair: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <div style={{ flex: 'none', display: 'flex', gap: 16 * k, padding: 18 * k, borderRadius: 34 * k, background: C.card, border: `4px solid ${C.line}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
    {[0, 1].map((i) => (
      <div key={i} style={{ width: 130 * k, height: 130 * k, borderRadius: 24 * k, background: C.violetSoft, color: C.violet, fontSize: 84 * k, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
    ))}
  </div>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // both cards are there from frame 0; each bumps on its word
  const bump = (t: number) => (f >= t && f < t + 18 ? 1 + 0.12 * Math.sin(((f - t) / 18) * Math.PI) : 1);
  const clue = (t: string, color: string, x: number, start: number) => (
    <div style={{ position: 'absolute', left: x, top: 160, width: 420, height: 220, borderRadius: 40, background: color, color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 30px rgba(30,40,80,0.16)', transform: `scale(${bump(start)})` }}>{t}</div>
  );
  return (
    <>
      {clue('GCF', C.primary, 510, wf(scene, 0, 'gcf'))}
      {clue('LCM', C.violet, 990, wf(scene, 0, 'lcm'))}
      {/* the line of pairs runs off the right edge, so nobody can count them */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = ease(f, wf(scene, 0, 'one', 1) + 8 + i * 9, 22);
        return (
          <div key={i} style={{ position: 'absolute', left: 90 + i * 360 + 700 * (1 - p), top: 460, opacity: p }}>
            <BlankPair />
          </div>
        );
      })}
      <Text x={960} y={700} w={1200} size={76} weight={900} color={C.violet} align="center" style={fadeUp(f, wf(scene, 0, 'how many'))}>
        How many pairs?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const pulse = ['two', 'three', 'four', 'six', 'eight'].map((w) => wf(scene, 3, w));
  return (
    <>
      <PromptCard x={260} y={190} w={1400} size={64} mPairs={wf(scene, 1, 'a less')} mG={wf(scene, 2, 'greatest')} mL={wf(scene, 2, 'least')} />
      <ChoiceRow center x={960} y={640} scale={1.4} start={(i) => 8 + i * 4} pulse={pulse} />
    </>
  );
};

const Def: React.FC<{ y: number; color: string; short: string; start: number; defAt: number; children: React.ReactNode }> = ({ y, color, short, start, defAt, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 170, textAlign: 'center', background: color, color: '#fff', borderRadius: 22, padding: '8px 0', fontSize: 52, fontWeight: 900 }}>{short}</div>
      <div style={{ fontSize: 50, fontWeight: 700, opacity: ease(f, defAt, 12) }}>{children}</div>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const v = (t: string) => <Tex tex={t} size={52} />;
  const tag = (x: number, start: number, color: string, t: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x, top: 710, height: 100, boxSizing: 'border-box', border: `5px solid ${color}`, color, background: C.card, borderRadius: 26, padding: '0 32px', fontSize: 56, lineHeight: '88px', fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{t}</div>
  );
  return (
    <>
      <PromptCard two x={100} y={133} w={1720} size={50} />
      <ChoiceRow x={100} y={340} start={() => 6} />
      <Def y={455} color={C.primary} short="GCF" start={c(0, 'greatest')} defAt={c(0, 'biggest')}>the biggest number that goes into both {v('a')} and {v('b')}</Def>
      <Def y={565} color={C.violet} short="LCM" start={c(1, 'least')} defAt={c(1, 'smallest')}>the smallest positive number that both {v('a')} and {v('b')} go into</Def>
      {/* the unknown pair and its clues, until a real pair takes their place */}
      <Grp hide={c(2, 'eighteen')}>
        <ClueFig x={100} y={706} g={9} l={270} />
      </Grp>
      <Tile x={100} y={710} w={170} h={100} size={64} color={C.ink} label="18" start={c(2, 'eighteen')} />
      <Tile x={290} y={710} w={170} h={100} size={64} color={C.ink} label="27" start={c(2, 'twenty-seven')} />
      {tag(530, c(2, 'nine'), C.green, 'GCF 9 ✓')}
      {tag(880, c(2, 'fifty-four'), C.red, 'LCM 54 ✗')}
      <Text x={1250} y={722} w={500} size={56} weight={900} color={C.red} style={fadeUp(f, c(2, 'fifty-four') + 14)}>
        not 270
      </Text>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={100} y={140} w={1130} size={52} />
    <ClueFig x={100} y={500} g={9} l={270} />
    <ChoiceRow x={100} y={690} scale={1.2} start={() => 6} />
    <Countdown scene={scene} seconds={5} x={1560} y={490} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PromptCard variant x={100} y={140} w={1130} size={52} />
      <ClueFig x={100} y={500} g={5} l={180} />
      <Text x={100} y={690} w={1000} size={60} weight={900} color={C.violet} style={fadeUp(f, 10)}>Same idea. New numbers!</Text>
      <Countdown scene={scene} seconds={5} x={1560} y={490} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------

const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L2 = from(scene, 2);
  const lcmAt = c(3, 'it'); // the "too big" result stays up until here
  const merge = ease(f, c(2, 'eighteen'), 16);
  return (
    <>
      <Grp hide={lcmAt}>
        <Eq x={200} y={140} parts={[['a =', 4], [T`9 \times x`, c(0, 'nine', 1)]]} />
        <Eq x={200} y={260} parts={[['b =', 4], [T`9 \times y`, c(0, 'nine', 2)]]} />
        <Blocks x={760} y={142} starts={[c(0, 'nine'), c(0, 'x'), c(0, 'nine') + 6, c(0, 'y')]} />
        <NoShare x={200} y={395} start={c(1, "can't")} />
      </Grp>
      <Grp show={L2} hide={lcmAt}>
        {[540, 660].map((y, i) => (
          <div key={y}>
            <Tile x={200} y={y} color={C.primary} label="9" start={c(2, 'both')} op={1 - merge} />
            <Tile x={366} y={y} color={C.violet} label="2" start={c(2, 'two')} op={1 - merge} />
            {merge > 0 && <Tile x={200} y={y} w={316} color={C.red} label="18" start={c(2, 'eighteen')} op={merge} />}
            <Text x={550} y={y + 8} w={300} size={56} weight={800} color={C.muted} style={{ opacity: ease(f, c(2, 'both'), 10) }}>
              in <Tex tex={i ? 'b' : 'a'} size={62} />
            </Text>
          </div>
        ))}
        <Text x={760} y={548} w={1000} size={56} weight={800} style={fadeUp(f, c(2, 'would'))}>
          18 goes into both <Tex tex="a" size={60} /> and <Tex tex="b" size={60} />
        </Text>
        <Pill x={760} y={658} color={C.red} style={{ fontSize: 56, ...fadeUp(f, c(2, 'too')) }}>
          bigger than GCF 9 ✗
        </Pill>
      </Grp>
      <Grp show={lcmAt}>
        <Text x={200} y={140} w={1000} size={56} weight={900} color={C.muted} style={fadeUp(f, lcmAt)}>
          the LCM needs
        </Text>
        <Tile x={200} y={235} w={220} h={120} size={72} color={C.primary} label="9" start={c(3, 'nine')} />
        <Tile x={436} y={235} w={300} h={120} size={72} color={C.violet} label="x" start={c(3, 'x')} />
        <Tile x={752} y={235} w={300} h={120} size={72} color={C.violet} label="y" start={c(3, 'y')} />
        <Pill x={1120} y={252} color={C.violet} style={{ fontSize: 52, whiteSpace: 'nowrap', ...fadeUp(f, c(4, 'share')) }}>
          <Tex tex="x" size={56} color="#fff" /> and <Tex tex="y" size={56} color="#fff" /> share nothing
        </Pill>
        <Eq x={200} y={400} size={80} parts={[[T`\text{LCM} = 9 \times x \times y`, c(4, 'nine')]]} />
        <Eq x={200} y={540} size={80} parts={[[T`9 \times xy`, c(5, 'nine')], ['= 270', c(5, 'two')]]} />
        <Eq x={200} y={680} size={80} color={C.primary} parts={[[T`xy = 270 \div 9`, c(5, 'divide')], ['= 30', c(5, 'thirty')]]} />
      </Grp>
    </>
  );
};

const SX = [60, 520, 980, 1440]; // four columns of width 420
const SPLITS: [number, number][] = [[1, 30], [2, 15], [3, 10], [5, 6]];

const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const starts = [c(0, 'one'), c(0, 'two'), c(0, 'three'), c(0, 'five')];
  const nine = c(3, 'nine', 1);
  const cards: [number, number][] = [
    [nine, c(3, 'two')],
    [c(3, 'eighteen'), c(3, 'one')],
    [c(4, 'twenty-seven'), c(4, 'ninety')],
    [c(4, 'forty-five'), c(4, 'fifty-four')],
  ];
  const hideL2 = nine - 24;
  return (
    <>
      {/* behind everything, so it never covers the answer */}
      <Confetti x={960} y={600} start={c(5, 'choice')} seed={9} />
      {SPLITS.map(([x, y], i) => (
        <MathChip key={x} x={SX[i] + 50} y={135} w={320} tex={T`${x} \times ${y}`} start={starts[i]} />
      ))}
      <Grp hide={from(scene, 1) - 4}>
        <Eq y={400} size={96} color={C.primary} parts={[[T`x \times y = 30`, 0]]} />
      </Grp>
      <Grp hide={from(scene, 2) + 24}>
        <div style={{ position: 'absolute', left: SX[3], top: 240, width: 420, textAlign: 'center', fontSize: 72, fontWeight: 900, lineHeight: '80px', color: C.muted, opacity: ease(f, c(1, 'flip'), 10) }}>⇅</div>
        <MathChip x={SX[3] + 50} y={325} w={320} tex={T`6 \times 5`} start={c(1, 'flip')} op={0.55} />
        <Text x={900} y={338} w={540} size={56} weight={800} color={C.muted} style={fadeUp(f, c(1, 'flip'))}>
          the same split,<br />turned around
        </Text>
        <Pill x={200} y={345} color={C.primary} style={{ fontSize: 60, ...fadeUp(f, c(1, 'list')) }}>
          the list is done
        </Pill>
      </Grp>
      <Grp show={from(scene, 2) + 30} hide={hideL2}>
        <Eq x={500} y={345} size={90} parts={[['30 =', from(scene, 2) + 28]]} />
        {([['2', 'two', C.primary], ['3', 'three', C.violet], ['5', 'five', C.amber]] as const).map(([n, w, col], i) => (
          <div key={n}>
            {i > 0 && <div style={{ position: 'absolute', left: 750 + i * 200 - 60, top: 350, width: 60, textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: '104px', opacity: ease(f, c(2, w), 8) }}>×</div>}
            <Tile x={750 + i * 200} y={350} w={140} h={110} size={72} color={col} label={n} start={c(2, w)} />
          </div>
        ))}
        <Text x={960} y={500} w={1400} size={60} weight={800} align="center" style={fadeUp(f, c(2, 'just'))}>
          each prime just once
        </Text>
        <Text x={960} y={600} w={1400} size={64} weight={900} align="center" color={C.green} style={fadeUp(f, c(2, 'no'))}>
          no split shares a factor ✓
        </Text>
      </Grp>
      {cards.map(([a, b], i) => {
        const [x, y] = SPLITS[i];
        return (
          <div key={x}>
            <div style={{ position: 'absolute', left: SX[i], top: 240, width: 420, textAlign: 'center', fontSize: 60, fontWeight: 900, lineHeight: '90px', color: C.primary, opacity: ease(f, hideL2 + 8, 10) }}>× 9 ↓</div>
            <PairCard x={SX[i]} y={340} start={a} a={9 * x} aAt={a} b={9 * y} bAt={b} row={T`9 \times (${x},\ ${y})`} />
          </div>
        );
      })}
      <CountPill x={260} y={660} w={400} text="4 pairs" start={c(5, 'four')} />
      <ChoiceRow x={760} y={670} scale={1.15} start={() => c(5, 'four')} rightAt={c(5, 'choice')} />
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- Solution 2: the folded list ----------

const F30 = [1, 2, 3, 5, 6, 10, 15, 30];
const COL = (i: number) => 460 + i * 180; // centre of strip column i
const ARC = [C.primary, C.violet, C.blue, C.amber];
const STRIP_Y = 725;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L3 = from(scene, 3);
  const L6 = from(scene, 6);
  const say = ['nine', 'eighteen', 'twenty-seven', 'forty-five', 'fifty-four', 'ninety', 'one', 'two'].map((w) => c(2, w));
  const y = interpolate(ease(f, L3 - 4, 22), [0, 1], [540, STRIP_Y]);
  const inward = c(4, 'work');
  const arcs = [c(4, 'smallest'), inward, inward + 10, inward + 20];
  return (
    <>
      <Grp hide={c(1, 'thirty', 1) - 4}>
        <Eq x={690} y={400} parts={[['a =', 4]]} />
        <Eq x={690} y={520} parts={[['b =', 4]]} />
        <Blocks x={870} y={402} starts={[6, 6, 10, 10]} />
      </Grp>
      <Grp hide={L3 - 6}>
        <Text x={960} y={130} w={1700} size={64} weight={900} align="center" style={fadeUp(f, c(0, 'multiples'))}>
          multiples of <span style={{ color: C.primary }}>9</span> that go into <span style={{ color: C.violet }}>270</span>
        </Text>
        <Text x={960} y={245} w={1700} size={60} weight={800} align="center" style={fadeUp(f, c(1, 'nine'))}>
          each one = 9 × (a factor of 30)
        </Text>
        <Text x={50} y={384} w={330} size={50} weight={800} color={C.muted} style={{ whiteSpace: 'nowrap', ...fadeUp(f, c(1, 'thirty', 1)) }}>
          factors of 30
        </Text>
        {F30.map((d, i) => (
          <Text key={d} x={COL(i)} y={380} w={160} size={56} weight={900} align="center" color={C.muted} style={fadeUp(f, c(1, 'thirty', 1) + i * 5)}>
            {d}
          </Text>
        ))}
        <Text x={50} y={466} w={330} size={60} weight={900} color={C.primary} style={fadeUp(f, c(1, 'list'))}>
          × 9 ↓
        </Text>
      </Grp>
      <Grp show={L3} hide={L6 - 4}>
        <Eq y={125} parts={[[T`a \times b`, c(3, 'a')], [T`= 9x \times 9y`, c(3, 'nine')], [T`= 9 \times 9xy`, c(3, 'nine', 2)]]} />
        <Grp hide={c(4, 'every') - 4}>
          <Eq y={235} color={C.violet} parts={[[T`9xy = \text{LCM}`, c(3, 'least')]]} />
        </Grp>
        <Eq y={235} color={C.violet} parts={[[T`a \times b = 9 \times 270 = 2430`, c(4, 'same')]]} />
      </Grp>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {arcs.map((t, i) => {
          const p = ease(f, t, 22);
          const h = 340 - i * 85;
          return p > 0 && <path key={i} d={`M ${COL(i)} ${STRIP_Y - 4} A ${(COL(7 - i) - COL(i)) / 2} ${h} 0 0 1 ${COL(7 - i)} ${STRIP_Y - 4}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={ARC[i]} strokeWidth={9} />;
        })}
      </svg>
      {F30.map((d, i) => {
        const j = Math.min(i, 7 - i);
        const k = f >= arcs[j];
        return <Tile key={d} x={COL(i) - 80} y={y} w={160} h={92} color={k ? ARC[j] : C.ink} label={String(9 * d)} start={say[i]} />;
      })}
      {arcs.map((_, i) => {
        const s = pop(f, c(5, 'nine') + i * 6);
        return (
          <div key={i} style={{ position: 'absolute', left: 1090 - 85, top: STRIP_Y - 4 - (340 - i * 85) - 31, width: 170, height: 62, borderRadius: 31, background: C.card, border: `4px solid ${ARC[i]}`, boxSizing: 'border-box', fontSize: 48, lineHeight: '52px', fontWeight: 900, textAlign: 'center', whiteSpace: 'nowrap', transform: `scale(${s})` }}>GCF 9</div>
        );
      })}
      <CountPill x={60} y={560} w={330} text="4 pairs" start={c(5, 'four')} />
      <div style={{ position: 'absolute', left: 360, top: 160, width: 1200, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 34, padding: '22px 0', textAlign: 'center', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, L6 + 6) }}>
        Like real numbers? <span style={{ color: C.violet }}>Fold the list.</span>
      </div>
    </>
  );
};

// ---------- traps ----------

const TrapHead: React.FC<{ letter: string; value: number; start: number; strikeAt: number }> = ({ letter, value, start, strikeAt }) => {
  const f = useCurrentFrame();
  const k = ease(f, strikeAt, 12);
  return (
    <div style={{ position: 'absolute', left: 90, top: 170, width: 340, height: 210, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${C.red}`, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, ...fadeUp(f, start) }}>
      <span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>{letter}</span>
      <span style={{ fontSize: 130, fontWeight: 900, color: C.red }}>{value}</span>
      {k > 0 && (
        <svg width={340} height={210} style={{ position: 'absolute', left: -6, top: -6 }}>
          <line x1={30} y1={184} x2={30 + 280 * k} y2={184 - 160 * k} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

const PAIRS = SPLITS.map(([x, y]) => [9 * x, 9 * y]);
const PX = (i: number) => 490 + i * 348;

const Big: React.FC<{ y: number; start: number; color?: string; children: React.ReactNode }> = ({ y, start, color = C.red, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 490, width: 1374, top: y, textAlign: 'center', fontSize: 64, fontWeight: 900, color, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L = [0, 1, 2, 3, 4].map((i) => from(scene, i));
  const noLimit = c(3, "there's");
  const counts = c(2, 'greatest');
  const toD = c(4, 'six') - 14; // trap A's "no such limit" needs its 2 s
  return (
    <>
      {/* E: both orders */}
      <Grp hide={L[1]}>
        <TrapHead letter="E" value={8} start={2} strikeAt={c(0, 'less')} />
        {PAIRS.map(([a, b], i) => (
          <div key={a}>
            <PairCard x={PX(i)} y={170} w={330} start={c(0, 'eight') + i * 4} a={a} b={b} />
            <PairCard x={PX(i)} y={330} w={330} start={c(0, 'both') + i * 4} a={b} b={a} strikeAt={c(0, 'less')} />
          </div>
        ))}
        <Big y={500} start={c(0, 'orders')}><Tex tex={T`4 \times 2 = 8`} size={76} /></Big>
        <Big y={630} start={c(0, 'less')} color={C.violet}><Tex tex="a < b" size={72} />, so one order</Big>
      </Grp>
      {/* B: (9, 270) left out */}
      <Grp show={L[1]} hide={L[3]}>
        <TrapHead letter="B" value={3} start={0} strikeAt={counts} />
        {PAIRS.slice(1).map(([a, b], i) => (
          <PairCard key={a} x={PX(i + 1)} y={170} w={330} start={0} a={a} b={b} />
        ))}
        <PairCard x={PX(0)} y={170} w={330} start={c(1, 'left')} a={9} aAt={c(1, 'nine')} b={270} bAt={c(1, 'two')} ghost={f < counts} op={f < counts ? 0.75 : 1} tickAt={counts} />
        <Grp hide={counts - 6}>
          <div style={{ position: 'absolute', left: PX(0), top: 312, width: 330, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.red, ...fadeUp(f, c(1, 'left')) }}>left out</div>
        </Grp>
        <Big y={440} start={c(2, 'goes')} color={C.ink}><Tex tex={T`270 = 9 \times 30`} size={76} /></Big>
        <Big y={580} start={c(2, 'greatest')} color={C.green}>GCF 9 ✓<span style={{ display: 'inline-block', width: 90 }} />LCM 270 ✓</Big>
      </Grp>
      {/* A: only two-digit pairs */}
      <Grp show={L[3]} hide={toD}>
        <TrapHead letter="A" value={2} start={0} strikeAt={noLimit} />
        {PAIRS.map(([a, b], i) => (
          <PairCard key={a} x={PX(i)} y={170} w={330} start={0} a={a} b={b} ghost={i < 2 && f < noLimit} op={i < 2 ? 1 - 0.6 * ease(f, c(3, 'kept'), 10) * (1 - ease(f, noLimit, 10)) : 1} />
        ))}
        <Big y={390} start={c(3, 'only')}><span style={{ textDecoration: f >= noLimit ? 'line-through' : 'none' }}>only two-digit numbers</span></Big>
        <Big y={510} start={noLimit} color={C.violet}>no such limit</Big>
      </Grp>
      {/* D: more than the four splits */}
      <Grp show={toD}>
        <TrapHead letter="D" value={6} start={0} strikeAt={c(4, 'too')} />
        <Grp hide={c(4, 'eight')}>
          <Big y={175} start={0}>6 pairs?</Big>
          <div style={{ position: 'absolute', left: 494, top: 280, display: 'flex', gap: 20 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => <BlankPair key={i} k={0.65} />)}
          </div>
        </Grp>
        <Big y={175} start={c(4, 'eight')} color={C.muted}>the 8 factors of 30</Big>
        {F30.map((d, i) => (
          <Tile key={d} x={510 + i * 170} y={280} w={150} color={ARC[Math.min(i, 7 - i)]} label={String(d)} start={c(4, 'eight') + i * 3} />
        ))}
        {SPLITS.map(([a, b], i) => (
          <MathChip key={a} x={PX(i)} y={430} w={330} tex={T`${a} \times ${b}`} start={c(4, 'make') + i * 4} />
        ))}
        <Big y={580} start={c(4, 'four')} color={C.violet}>only 4 splits</Big>
      </Grp>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => (
  <>
    <PromptCard variant x={260} y={190} w={1400} size={64} mG={wf(scene, 0, 'greatest')} mL={wf(scene, 0, 'least')} mPairs={wf(scene, 1, 'smaller')} />
    <ClueFig x={470} y={650} g={5} l={180} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L1 = from(scene, 1);
  const X = (i: number) => 95 + i * 350;
  const splits: [number, number, number, number?, number?][] = [ // x, y, start, shared factor, said at
    [1, 36, c(1, 'one')],
    [2, 18, c(1, 'two'), 2, c(2, 'two', 1)],
    [3, 12, c(1, 'three'), 3, c(2, 'three', 1)],
    [4, 9, c(1, 'four')],
    [6, 6, c(1, 'six'), 6, c(2, 'six', 2)],
  ];
  return (
    <>
      <Grp hide={L1 - 6}>
        <Eq y={260} size={96} parts={[[T`180 \div 5`, 4], ['= 36', c(0, 'thirty-six')]]} />
        <Eq y={450} size={110} color={C.primary} parts={[[T`x \times y`, c(0, 'x')], ['= 36', c(0, 'thirty-six', 1)]]} />
      </Grp>
      <Grp show={L1}>
        <Eq y={120} color={C.primary} parts={[[T`x \times y = 36`, L1]]} />
        {splits.map(([x, y, start, d, t], i) => (
          <div key={x}>
            <MathChip x={X(i)} y={250} w={320} tex={T`${x} \times ${y}`} start={start} strikeAt={t} />
            {d && t && <div style={{ position: 'absolute', left: X(i), top: 365, width: 320, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.red, ...fadeUp(f, t) }}>share a {d}</div>}
          </div>
        ))}
        <PairCard x={X(0) - 45} y={455} w={410} start={c(3, 'five')} a={5} b={180} bAt={c(3, 'one')} row={T`5 \times (1,\ 36)`} />
        <PairCard x={X(3) - 45} y={455} w={410} start={c(3, 'twenty')} a={20} b={45} bAt={c(3, 'forty-five')} row={T`5 \times (4,\ 9)`} />
        <CountPill x={760} y={715} w={400} text="2 pairs" start={c(4, 'two')} />
      </Grp>
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const g = c(0, 'greatest');
  const p = c(0, 'partner');
  return (
    <>
      <Text x={960} y={135} w={1400} size={68} weight={900} align="center" style={fadeUp(f, 4)}>
        number = <span style={{ color: C.primary }}>GCF</span> × <span style={{ color: C.violet }}>partner</span>
      </Text>
      <Eq x={690} y={270} parts={[['a =', g]]} />
      <Eq x={690} y={390} parts={[['b =', g]]} />
      <Blocks x={870} y={272} starts={[g, p, g + 6, p + 6]} />
      <Eq y={530} size={84} parts={[[T`x \times y`, c(1, 'multiply')], [T`= \text{LCM}`, c(1, 'lcm')], [T`\div\ \text{GCF}`, c(1, 'over')]]} />
      <NoShare x={440} y={680} start={c(1, 'share')} />
      <SignOff start={at(scene, 2, 0.4)} text="Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': Sol1Split,
  'sol1-pairs': Sol1Pairs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): the two clues over a line of unknown pairs that runs off the edge; no pairs, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', 'Two', <span style={{ color: C.red }}>Clues</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', gap: 60 }}>
      <div style={{ display: 'flex', gap: 28 }}>
        {[['GCF', 9], ['LCM', 270]].map(([t, n], i) => (
          <div key={t} style={{ width: 300, height: 250, borderRadius: 40, background: i ? C.violet : C.primary, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, lineHeight: 1.05 }}>
            <div style={{ fontSize: 76 }}>{t}</div>
            <div style={{ fontSize: 124 }}>{n}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 28 }}>
        {[0, 1, 2].map((i) => <BlankPair key={i} k={0.95} />)}
      </div>
    </div>
  </ThumbFrame>
);
