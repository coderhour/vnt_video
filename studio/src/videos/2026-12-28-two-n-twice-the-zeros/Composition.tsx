import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { PACIFICO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-two-n-twice-the-zeros';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G5 = C.primary; // fives / rule one
const P25 = C.violet; // twenty-fives / rule two
const RED = C.red; // spill / crossed out
const OK = C.green; // survivors / answer
const INK = C.ink;
export const CHOICES = ['24', '26', '30', '36', '60'];

type Words = Record<string, [string, number][]>;
const WS = (sc: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${sc.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not spoken there. */
const wf = (sc: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(sc, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return sc.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${sc.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (sc: Scene, i: number) => {
  const ws = WS(sc, i);
  return Math.min(sc.lines[i].from + sc.lines[i].frames - 4, sc.lines[i].from + ws[ws.length - 1][1] + 14);
};

const FL = (a: string, b: string) => `\\biggl\\lfloor\\dfrac{${a}}{${b}}\\biggr\\rfloor`;

// ---------- helpers ----------

/** Fades a whole layer in at `a` and out at `b`. Children use absolute full-frame coordinates. */
const Fade: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : fadeTo(f, b, 0, 12));
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Parts: React.FC<{ x: number; y: number; parts: [number, string, string?][]; size?: number; center?: boolean; gap?: number }> = ({ x, y, parts, size = 52, center = false, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>
      {parts.map(([start, tex, color], i) => (
        <div key={i} style={fadeUp(f, start)}>
          <Tex tex={tex} size={size} color={color ?? INK} />
        </div>
      ))}
    </div>
  );
};

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean }> = ({ x = 0, y, tex, start, size = 52, color, center }) => (
  <Parts x={x} y={y} center={center} size={size} parts={[[start, tex, color]]} />
);

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; w?: number; center?: boolean }> = ({ x, y, start, color, children, size = 44, w, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, width: w, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', textAlign: center ? 'center' : 'left', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ x, y, start, color, children, size = 48, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; border?: string; fill?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, border = 'transparent', fill = C.card, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 28, border: `6px solid ${border}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

/** Digits with the last k zeros coloured. */
const ZR = (s: string, k: number, col: string) => `${s.slice(0, s.length - k)}{\\color{${col}}${s.slice(s.length - k)}}`;

// ---------- the two "fives" rows kept on top of fives + double ----------

const TopRows: React.FC<{ t1: number; t1b: number; t2: number; t2b: number }> = ({ t1, t1b, t2, t2b }) => (
  <>
    <Parts x={100} y={122} size={48} parts={[[t1, '\\text{fives in }n!='], [t1, FL('n', '5'), G5], [t1b, `{}+${FL('n', '25')}`, P25]]} />
    <Parts
      x={100}
      y={270}
      size={48}
      parts={[[t2, '\\text{fives in }(2n)!='], [t2, FL('2n', '5'), G5], [t2, `{}+${FL('2n', '25')}`, P25], [t2b, `{}+${FL('2n', '125')}`, RED]]}
    />
  </>
);

// ---------- the question card (question scene, pause card, variant) ----------

const QCard: React.FC<{ y: number; w: number; compact?: boolean; def?: boolean; mult?: 3; max?: number; marks?: [number, number, number]; start?: number; size?: number }> = ({ y, w, compact, def, mult, max = 100, marks, start = 4, size = 52 }) => {
  const f = useCurrentFrame();
  const m = marks ?? [1e9, 1e9, 1e9];
  const k = mult === 3 ? '3n' : '2n';
  const how = mult === 3 ? 'three times' : 'twice';
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 52px', fontSize: size, fontWeight: 700, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', lineHeight: 1.4, ...fadeUp(f, start) }}>
      {def && (
        <div style={{ whiteSpace: 'nowrap' }}>
          <Mark on={m[0]}>
            <Tex tex="n!=1\times2\times3\times\cdots\times n" size={56} />
          </Mark>
        </div>
      )}
      {compact ? (
        <>
          <div style={{ whiteSpace: 'nowrap' }}>
            For how many <Mark on={m[1]}>integers <Tex tex={`n\\text{ with }1\\le n\\le${max}`} size={size} /></Mark>
          </div>
          <div style={{ whiteSpace: 'nowrap' }}>
            <Mark on={m[2]}>
              does <Tex tex={`(${k})!`} size={size} /> end in exactly {how} as many
            </Mark>
          </div>
          <div style={{ whiteSpace: 'nowrap' }}>
            <Mark on={m[2]}>
              zeros as <Tex tex="n!" size={size} />
            </Mark>
            ?
          </div>
        </>
      ) : (
        <>
          <div style={{ whiteSpace: 'nowrap' }}>
            For how many <Mark on={m[1]}>integers <Tex tex={`n\\text{ with }1\\le n\\le${max}`} size={56} /></Mark> does
          </div>
          <div style={{ whiteSpace: 'nowrap' }}>
            <Mark on={m[2]}>
              <Tex tex={`(${k})!`} size={56} /> end in exactly {how} as many zeros as <Tex tex="n!" size={56} />
            </Mark>
            ?
          </div>
        </>
      )}
    </div>
  );
};

/** Choice chips A-E (letter 48 px, value 56 px); `pulse(i)` = frame where chip i pulses once. */
const ChoiceRow: React.FC<{ x: number; y: number; pulse?: (i: number) => number }> = ({ x, y, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => {
        const p = pulse ? pulse(i) : 1e9;
        const s = f >= p && f < p + 24 ? 1 + 0.14 * Math.sin(((f - p) / 24) * Math.PI) : 1;
        const on = f >= p && f < p + 24;
        return (
          <div key={c} style={{ ...fadeUp(f, 6 + i, 10), background: C.card, borderRadius: 18, padding: '10px 28px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${on ? G5 : 'transparent'}`, transform: `scale(${s})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const x0 = 140;
  return (
    <>
      <Parts x={x0} y={205} size={68} parts={[[wf(scene, 0, 'ten factorial', 0, -4), `10!=${ZR('3628800', 2, G5)}`]]} />
      <Chip x={1180} y={215} start={wf(scene, 0, 'two zeros')} color={G5} size={48}>2 zeros</Chip>
      <Parts x={x0} y={405} size={68} parts={[[wf(scene, 0, 'twenty factorial', 0, -4), `20!=${ZR('2432902008176640000', 4, G5)}`]]} />
      <Chip x={1180} y={415} start={wf(scene, 0, 'in four')} color={G5} size={48}>4 zeros</Chip>
      <Tag x={1250} y={320} start={wf(scene, 0, 'twice')} color={OK} size={56}>×2</Tag>
    </>
  );
};

// ---------- Scene: question ----------

const Question: SceneComponent = ({ scene }) => (
  <>
    <Pill x={100} y={130} color={C.violet} style={{ ...fadeUp(useCurrentFrame(), 0), fontSize: 48 }}>
      Question
    </Pill>
    <QCard y={215} w={1720} def marks={[wf(scene, 1, 'n factorial'), wf(scene, 2, 'whole numbers'), wf(scene, 3, 'exactly')]} />
    <ChoiceRow x={150} y={640} pulse={(i) => at(scene, 4, 0.2 + i * 0.14)} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fall = (start: number, y1: number) => {
    const p = ease(f, start, 20);
    return { opacity: ease(f, start, 6), y: 420 + (y1 - 420) * p };
  };
  const a10 = fall(wf(scene, 0, 'works', 1, 6), 285);
  const a8 = fall(wf(scene, 1, 'so eight'), 285);
  const goalIn = at(scene, 2, 0.05);
  return (
    <>
      <Card x={150} y={190} w={700} h={380} start={wf(scene, 0, 'sort')} border={OK} fill="rgba(33,196,93,0.08)" />
      <Card x={1070} y={190} w={700} h={380} start={wf(scene, 0, 'sort', 0, 8)} border={RED} fill="rgba(239,67,67,0.07)" />
      <Text x={500} y={200} w={600} size={48} weight={900} color={OK} align="center" style={fadeUp(f, wf(scene, 0, 'works'))}>
        works ✓
      </Text>
      <Text x={1420} y={200} w={600} size={48} weight={900} color={RED} align="center" style={fadeUp(f, wf(scene, 0, "doesn't"))}>
        doesn't ✗
      </Text>
      <div style={{ position: 'absolute', left: 500 - 60, top: a10.y, width: 120, textAlign: 'center', opacity: a10.opacity, background: OK, color: '#fff', borderRadius: 999, fontSize: 52, fontWeight: 900, padding: '4px 0' }}>10</div>
      <Parts x={400} y={400} size={60} parts={[[wf(scene, 0, 'works', 1, 24), '2\\to4', OK]]} />
      <div style={{ position: 'absolute', left: 1420 - 60, top: a8.y, width: 120, textAlign: 'center', opacity: a8.opacity, background: RED, color: '#fff', borderRadius: 999, fontSize: 52, fontWeight: 900, padding: '4px 0' }}>8</div>
      <Parts x={1320} y={380} size={60} parts={[[wf(scene, 1, 'so eight', 0, 20), '1\\to3', RED]]} />
      <Parts x={1290} y={465} size={56} parts={[[wf(scene, 1, 'so eight', 0, 30), '3>2\\times1', RED]]} />
      <Fade b={goalIn}>
        <Parts x={150} y={610} size={56} parts={[[wf(scene, 1, 'eight factorial'), `8!=${ZR('40320', 1, G5)}`]]} />
        <Chip x={860} y={612} start={wf(scene, 1, 'one zero')} color={G5} size={48}>1 zero</Chip>
        <Parts x={150} y={715} size={56} parts={[[wf(scene, 1, 'sixteen factorial'), `16!=${ZR('20922789888000', 3, RED)}`]]} />
        <Chip x={860} y={717} start={wf(scene, 1, 'three')} color={RED} size={48}>3 zeros</Chip>
      </Fade>
      <Fade a={goalIn}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 660, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
          Count the <Tex tex="n" size={56} /> in <Tex tex="1\ldots100" size={56} /> that land in <span style={{ color: OK }}>✓</span>
        </div>
      </Fade>
    </>
  );
};

// ---------- pauses ----------

const makePause = (mult: 3 | undefined, withChoices: boolean, seconds: number): SceneComponent => ({ scene }) => (
  <>
    <QCard y={140} w={1230} compact mult={mult} max={mult === 3 ? 200 : 100} size={48} />
    {withChoices && <ChoiceRow x={100} y={560} />}
    <Countdown scene={scene} seconds={seconds} x={1600} y={520} tick={TICK} />
  </>
);

// ---------- Scene: fives ----------

const Fives: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0);
  const l3 = at(scene, 2, 0);
  const l4 = at(scene, 3, 0);
  const l5 = at(scene, 4, 0);
  const mults = range(10).map((i) => (i + 1) * 5);
  const cx = (i: number) => 130 + i * 168;
  return (
    <>
      <Fade a={2} b={l2}>
        <Parts x={0} y={170} center size={72} parts={[[4, `10!=${ZR('3628800', 2, G5)}`]]} />
        <Parts x={0} y={330} center size={96} parts={[[wf(scene, 0, 'factor of ten', 2), '10=2\\times5']]} />
        <Parts x={0} y={530} center size={64} parts={[[wf(scene, 0, 'two times five'), `\\text{one zero}\\;=\\;\\text{one pair }\\left({\\color{#3c83f6}2},\\,{\\color{${G5}}5}\\right)`]]} />
      </Fade>
      <Fade a={l2} b={l3}>
        <Tag x={400} y={180} start={l2 + 4} color={C.muted} size={48}>in 20!</Tag>
        <Text x={150} y={285} w={300} size={52} weight={900} color="#3c83f6" style={fadeUp(f, wf(scene, 1, 'twos'))}>twos</Text>
        <Text x={150} y={405} w={300} size={52} weight={900} color={G5} style={fadeUp(f, wf(scene, 1, 'fives'))}>fives</Text>
        {range(18).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 400 + i * 40, top: 290, width: 28, height: 56, borderRadius: 8, background: '#3c83f6', opacity: ease(f, wf(scene, 1, 'twos') + i * 1.5, 6) }} />
        ))}
        {range(4).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 400 + i * 40, top: 410, width: 28, height: 56, borderRadius: 8, background: G5, opacity: ease(f, wf(scene, 1, 'fives') + i * 3, 6) }} />
        ))}
        <Tag x={0} y={590} center start={wf(scene, 1, 'count')} color={C.amber} size={56}>zeros = number of fives</Tag>
      </Fade>

      {/* the two term rows grow over lines 2-4 */}
      <Fade a={l3 - 6}>
        <TopRows t1={wf(scene, 2, 'n over five')} t1b={wf(scene, 3, 'n over twenty five')} t2={wf(scene, 4, 'factorial')} t2b={wf(scene, 4, 'one hundred twenty five')} />
      </Fade>
      <Tag x={800} y={160} start={wf(scene, 2, 'rounded down')} color={C.amber} size={48}>rounded down</Tag>

      <Fade a={l3} b={l5}>
        {mults.map((m, i) => {
          const two = m % 25 === 0;
          const t = l3 + 20 + i * 4;
          return (
            <div key={m}>
              <div style={{ position: 'absolute', left: cx(i), top: 440, width: 140, height: 80, borderRadius: 18, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, ...fadeUp(f, t, 10) }}>
                {m}
              </div>
              <div style={{ position: 'absolute', left: cx(i) + 70 - 14 - (two ? 22 : 0), top: 540, width: 28, height: 28, borderRadius: '50%', background: G5, opacity: ease(f, t + 6, 8) }} />
              {two && <div style={{ position: 'absolute', left: cx(i) + 70 - 14 + 22, top: 540, width: 28, height: 28, borderRadius: '50%', background: P25, opacity: ease(f, wf(scene, 3, 'extra') + (m / 25) * 10, 8) }} />}
            </div>
          );
        })}
      </Fade>
      <Fade a={wf(scene, 4, 'two hundred')}>
        <Parts x={100} y={450} size={52} parts={[[wf(scene, 4, 'two hundred'), '2n\\le200\\Rightarrow(2n)!\\text{ gets a }125\\text{ term}', RED]]} />
      </Fade>
    </>
  );
};

// ---------- Scene: double ----------

const dx = (i: number, x0: number) => x0 + i * 64 + Math.floor(i / 5) * 32;

/** n dots in groups of five. Leftovers (after the full groups) are drawn in `left`. */
const DotRow: React.FC<{ n: number; x0: number; y: number; start: number; left?: string; stagger?: number }> = ({ n, x0, y, start, left = INK, stagger = 2 }) => {
  const f = useCurrentFrame();
  const groups = Math.floor(n / 5);
  return (
    <g>
      {range(groups).map((g) => (
        <rect key={g} x={dx(g * 5, x0) - 32} y={y - 38} width={5 * 64 + 4} height={76} rx={24} fill="none" stroke={G5} strokeWidth={6} opacity={ease(f, start + g * 5 * stagger + 8, 10)} />
      ))}
      {range(n).map((i) => {
        const left_ = i >= groups * 5;
        return <circle key={i} cx={dx(i, x0)} cy={y} r={22 * ease(f, start + i * stagger, 8)} fill={left_ ? left : G5} />;
      })}
    </g>
  );
};

const Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // line 3: the spill
  const slide = ease(f, L(2, 0.3), 26);
  const six = range(6).map((j) => {
    const sx = j < 3 ? 520 + j * 64 : 1020 + (j - 3) * 64;
    const tx = 760 + j * 64 + (j === 5 ? 32 : 0);
    return sx + (tx - sx) * slide;
  });
  const spill = ease(f, L(2, 0.62), 14);
  return (
    <>
      <TopRows t1={-50} t1b={-50} t2={-50} t2b={-50} />

      {/* line 0: does each term double? */}
      <Fade a={L(0)} b={L(1)}>
        <Eq y={424} center start={wf(scene, 0, 'each')} size={50} color={G5} tex={`${FL('n', '5')}\\xrightarrow{\\times2\\,?}${FL('2n', '5')}`} />
        <Eq y={584} center start={wf(scene, 0, 'each', 0, 20)} size={50} color={P25} tex={`${FL('n', '25')}\\xrightarrow{\\times2\\,?}${FL('2n', '25')}`} />
      </Fade>

      {/* lines 1-2: 8 and 16 */}
      <Fade a={L(1)} b={L(2)}>
        <Stage>
          <DotRow n={8} x0={130} y={500} start={L(1, 0.05)} left={C.amber} />
          <DotRow n={16} x0={130} y={630} start={L(1, 0.4)} left={C.amber} stagger={1.5} />
        </Stage>
        <Parts x={1000} y={455} size={52} parts={[[L(1, 0.25), '8=1\\times5+3']]} />
        <Parts x={1290} y={585} size={52} parts={[[L(1, 0.5), '16=3\\times5+1']]} />
        <Parts x={130} y={715} size={52} parts={[[wf(scene, 1, 'five is three', 2), '\\text{got }3', RED], [wf(scene, 1, 'not two'), '\\text{expected }{\\color{#ef4343}\\cancel{2}}', INK]]} gap={50} />
      </Fade>

      {/* line 3: spill */}
      <Fade a={L(2)} b={L(3)}>
        <Stage>
          <rect x={dx(0, 760) - 32} y={452} width={5 * 64 + 4} height={76} rx={24} fill="rgba(239,67,67,0.12)" stroke={RED} strokeWidth={6} opacity={spill} />
          {six.map((x, j) => (
            <circle key={j} cx={x} cy={490} r={22} fill={j < 5 && spill > 0.5 ? RED : C.amber} />
          ))}
        </Stage>
        <Parts x={370} y={570} size={56} parts={[[L(2, 0.2), '3+3=6\\ge5', RED]]} />
        <Tag x={1000} y={572} start={L(2, 0.7)} color={RED} size={52}>spill!</Tag>
        <Tag x={0} y={690} center start={L(2, 0.8)} color={RED} size={48}>remainder 3 → 6: a new group of five</Tag>
      </Fade>

      {/* line 4: 7 -> 14 */}
      <Fade a={L(3)} b={L(4)}>
        <Stage>
          <DotRow n={7} x0={130} y={500} start={L(3, 0.05)} left={C.amber} />
          <DotRow n={14} x0={130} y={630} start={L(3, 0.3)} left={C.amber} stagger={1.5} />
        </Stage>
        <Parts x={760} y={455} size={52} parts={[[L(3, 0.15), '7=1\\times5+2']]} />
        <Parts x={1200} y={585} size={52} parts={[[L(3, 0.45), '14=2\\times5+4']]} />
        <Parts x={130} y={715} size={52} parts={[[L(3, 0.6), '2+2=4<5', OK]]} />
        <Chip x={620} y={722} start={L(3, 0.65)} color={OK} size={48}>no spill</Chip>
        <Parts x={900} y={715} size={56} parts={[[L(3, 0.78), '1\\to2\\ \\checkmark', OK]]} />
      </Fade>

      {/* line 5: rule one */}
      <Fade a={L(4)} b={L(5)}>
        <Eq y={424} center start={L(4, 0.1)} size={50} color={G5} tex={`\\text{remainder }0,1,2\\;\\Rightarrow\\;${FL('2n', '5')}=2${FL('n', '5')}`} />
        {range(5).map((r) => {
          const good = r <= 2;
          return (
            <div key={r}>
              <div style={{ position: 'absolute', left: 560 + r * 150 + (r > 2 ? 20 : 0), top: 590, width: 110, height: 110, borderRadius: 24, background: good ? G5 : RED, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(4, 0.3 + r * 0.08)) }}>
                {r}
              </div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 1160, top: 715, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
          <div style={fadeUp(f, L(4, 0.7))}>
            <Tex tex="3\to6,\ \ 4\to8" size={52} color={RED} />
          </div>
        </div>
        <Text x={100} y={610} w={420} size={48} weight={800} color={C.muted} style={fadeUp(f, L(4, 0.25))}>remainder</Text>
        
      </Fade>

      {/* line 5: rule two */}
      <Fade a={L(5)} b={L(6)}>
        <Tag x={0} y={445} center start={L(5, 0.05)} color={P25} size={48}>remainder by 25</Tag>
        {range(25).map((r) => {
          const good = r <= 12;
          const t = good ? wf(scene, 5, 'twelve') : wf(scene, 5, 'thirteen');
          return (
            <div key={r} style={{ position: 'absolute', left: 135 + r * 66 + (r > 12 ? 8 : 0), top: 540, width: 62, height: 78, borderRadius: 14, background: good ? P25 : RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(5, 0.12) + r * 0.6, 8) * (f >= t ? 1 : 0.35) }}>
              {r}
            </div>
          );
        })}
        <Parts x={135} y={680} size={56} parts={[[wf(scene, 5, 'twelve'), '12+12<25\\ \\checkmark', OK]]} />
        <Parts x={1000} y={680} size={56} parts={[[wf(scene, 5, 'thirteen'), '13+13\\ge25\\text{ spills}', RED]]} />
      </Fade>

      {/* line 7: never short */}
      <Fade a={L(6)} b={L(7)}>
        <Parts x={0} y={440} center size={52} parts={[[L(6, 0.1), `${FL('2n', '5')}\\ge2${FL('n', '5')}`, G5], [L(6, 0.1), ',\\quad'], [L(6, 0.1), `${FL('2n', '25')}\\ge2${FL('n', '25')}`, P25]]} />
        <Tag x={0} y={640} center start={L(6, 0.5)} color={C.amber} size={52}>never short ⇒ every term must be exact</Tag>
      </Fade>

      {/* line 7: no 125 term in n! */}
      <Fade a={L(7)} b={L(8)}>
        <Eq y={430} center start={wf(scene, 7, 'one hundred')} size={56} color={RED} tex={`${FL('n', '125')}=0`} />
        <Eq y={630} center start={wf(scene, 7, 'twice')} size={56} color={RED} tex="2\times0=0" />
      </Fade>

      {/* line 8: rule three */}
      <Fade a={L(8)}>
        <Eq y={440} center start={wf(scene, 8, 'two n')} size={54} color={RED} tex={`${FL('2n', '125')}=0\\iff2n<125`} />
        <Eq y={630} center start={wf(scene, 8, 'at most')} size={64} color={RED} tex="n\le62" />
      </Fade>
    </>
  );
};

// ---------- Scene: count (the grid) ----------

const CELL = 62;
const BGAP = 18;
const GX0 = 150;
const GY0 = 230;
const RH = 90;
const colX = (c: number) => GX0 + c * CELL + Math.floor(c / 5) * BGAP;
const rowY = (r: number) => GY0 + r * RH;
const passes = (n: number) => n >= 1 && n % 5 <= 2 && n % 25 <= 12 && n <= 62;

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cells = range(100).map((n) => ({ n, r: Math.floor(n / 25), c: n % 25 }));
  cells.push({ n: 100, r: 4, c: 0 });
  const cutY = rowY(2) + CELL + (RH - CELL) / 2;
  return (
    <>
      <Stage>
        {cells.map(({ n, r, c }) => {
          const x = colX(c) + (CELL - 56) / 2;
          const y = n === 100 ? rowY(3) + RH + 0 : rowY(r);
          const w = n === 100 ? 80 : 56;
          const appear = ease(f, L(0, 0.05) + r * 10 + c * 0.5, 8);
          const out1 = c % 5 >= 3 ? ease(f, L(1, 0.12) + c * 2.2, 10) : 0;
          const out2 = c >= 13 && c % 5 <= 2 ? ease(f, L(2, 0.15) + (c - 13) * 3, 10) : 0;
          const out3 = (n > 62 && passes2(n) ? ease(f, L(3, 0.35) + (n > 100 ? 0 : (n - 75) * 0.5), 10) : 0);
          const eliminated = Math.max(out1, out2);
          const keepOutline = c % 5 <= 2 ? ease(f, L(1, 0.12) + c * 2.2, 10) : 0;
          const survive = passes(n) ? ease(f, L(5, 0.05) + n * 0.4, 10) : 0;
          const isZero = n === 0;
          const pulse = (n === 1 || n === 2) && f >= L(4, 0.1) && f < L(4, 0.1) + 40 ? 1 + 0.18 * Math.sin(((f - L(4, 0.1)) / 40) * Math.PI * 2) : 1;
          const gone = Math.max(eliminated, out3);
          const border = survive > 0 ? OK : keepOutline > 0 && !gone ? G5 : C.line;
          const fill = survive > 0 ? `rgba(33,196,93,${0.1 + 0.25 * survive})` : gone > 0 ? `rgba(239,67,67,${0.14 * gone})` : C.card;
          const bw = survive > 0 ? 4 : keepOutline > 0 && gone === 0 ? 4 : 2;
          const op = appear * (isZero ? 0.38 : 1) * (1 - 0.35 * gone);
          return (
            <g key={n} opacity={op} transform={`translate(${x + w / 2} ${y + 28}) scale(${pulse}) translate(${-(x + w / 2)} ${-(y + 28)})`}>
              <rect x={x} y={y} width={w} height={56} rx={10} fill={fill} stroke={border} strokeWidth={bw} />
              <text x={x + w / 2} y={y + 40} textAnchor="middle" fontSize={34} fontWeight={800} fill={gone > 0.5 ? RED : survive > 0.5 ? '#14803a' : INK} style={{ fontFamily: 'inherit' }}>
                {n}
              </text>
              {gone > 0 && (
                <line x1={x + 6} y1={y + 6} x2={x + w - 6} y2={y + 50} stroke={RED} strokeWidth={out3 > 0 ? 5 : 3} strokeLinecap="round" opacity={gone} />
              )}
              {out3 > 0 && (
                <line x1={x + w - 6} y1={y + 6} x2={x + 6} y2={y + 50} stroke={RED} strokeWidth={5} strokeLinecap="round" opacity={out3} />
              )}
            </g>
          );
        })}
        {/* rule two divider */}
        <line x1={colX(13)} y1={GY0 - 14} x2={colX(13)} y2={rowY(3) + 56 + 14} stroke={P25} strokeWidth={6} strokeLinecap="round" opacity={ease(f, L(2, 0.5), 12)} />
        {/* rule three cut */}
        <line x1={colX(0) - 14} y1={cutY} x2={colX(24) + CELL + 6} y2={cutY} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(f, L(3, 0.2), 14)} />
      </Stage>
      {/* row counts */}
      {[8, 9, 9].map((v, r) => (
        <div key={r} style={{ position: 'absolute', left: 1800, top: rowY(r) - 4, width: 80, fontSize: 60, fontWeight: 900, color: OK, ...fadeUp(f, r === 0 ? wf(scene, 5, 'keeps eight', 1) : wf(scene, 5, 'keep nine', 1, r * 14 - 14)) }}>
          {v}
        </div>
      ))}
      {/* rule tags */}
      <Fade a={L(0, 0.2)} b={L(1)}>
        <Tag x={0} y={700} center start={L(0, 0.2)} color={C.muted} size={48}>the numbers 0 to 100, in rows of 25</Tag>
      </Fade>
      <Fade a={L(1, 0.2)} b={L(2)}>
        <Tag x={0} y={700} center start={L(1, 0.2)} color={G5} size={48}>remainder by 5 is 0, 1 or 2</Tag>
      </Fade>
      <Fade a={L(2, 0.2)} b={L(3)}>
        <Tag x={0} y={700} center start={L(2, 0.2)} color={P25} size={48}>remainder by 25 is 12 or less</Tag>
      </Fade>
      <Fade a={L(3, 0.2)} b={L(4)}>
        <Parts x={0} y={700} center size={52} parts={[[L(3, 0.2), 'n\\le62', RED]]} />
      </Fade>
      <Fade a={L(4, 0.1)} b={L(5)}>
        <Parts x={0} y={700} center size={52} parts={[[L(4, 0.2), '2!=2'], [L(4, 0.3), '4!=24'], [L(4, 0.5), '\\text{no zeros: }0=2\\times0\\ \\checkmark', OK]]} gap={44} />
      </Fade>
    </>
  );
};

// n > 62 rows that still look like survivors of rules one and two (row 4 and 100)
const passes2 = (n: number) => n % 5 <= 2 && n % 25 <= 12;

// ---------- Scene: reveal ----------

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = lineEnd(scene, 0);
  const e = wf(scene, 0, 'eight');
  const n1 = wf(scene, 0, 'nine');
  const n2 = wf(scene, 0, 'nine', 0, 0, 1);
  return (
    <>
      <Parts x={0} y={300} center size={130} parts={[[e, '8', G5], [e, '+'], [n1, '9', P25], [n1, '+'], [n2, '9', P25], [wf(scene, 0, 'twenty six'), '{}=26', OK]]} gap={20} />
      <Tag x={0} y={520} center start={e} color={C.muted} size={48}>row 1 + row 2 + row 3</Tag>
      <Pill x={1361} y={756} color={C.green} style={{ ...fadeUp(f, done), fontSize: 52 }}>
        Choice B
      </Pill>
      <Answer x={1500} y={620} value="26" chime={CHIME} start={done} />
      <Confetti x={1500} y={620} start={done} seed={7} />
    </>
  );
};

// ---------- Scene: base5 ----------

const BX = [110, 380, 650];
const BOXW = 230;

const Digit: React.FC<{ i: number; x: number; digit: string; color: string; start: number; label: string; hint: string; hintStart: number }> = ({ x, digit, color, start, label, hint, hintStart }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={x + BOXW / 2} y={225} w={BOXW + 60} size={48} weight={800} color={C.muted} align="center" style={fadeUp(f, 4)}>{label}</Text>
      <div style={{ position: 'absolute', left: x, top: 290, width: BOXW, height: 200, borderRadius: 28, background: C.card, border: `7px solid ${color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color, ...fadeUp(f, 4) }}>
        <span style={{ opacity: ease(f, start, 8) }}>{digit}</span>
      </div>
      <Text x={x + BOXW / 2} y={510} w={BOXW + 60} size={48} weight={800} color={C.muted} align="center" style={fadeUp(f, hintStart)}>{hint}</Text>
    </>
  );
};

const Base5: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l4 = L(4);
  const l6 = L(6);
  const first = f < l4 ? '1' : f < l6 ? '2' : '0';
  const rest = f < l6 ? '2' : '0';
  const showDigits = (i: number) => wf(scene, 1, ['twenty five', 'two fives', 'two ones'][i]);
  const hintsAll = L(4, 0.5);
  const digitCol = (i: number) => (i === 0 ? INK : i === 1 ? P25 : G5);
  const col0 = f >= l6 ? RED : digitCol(0);
  const col1 = f >= l6 ? RED : digitCol(1);
  const col2 = f >= l6 ? RED : digitCol(2);
  return (
    <>
      <Digit i={0} x={BX[0]} digit={first} color={col0} start={f < l4 ? showDigits(0) : f < l6 ? l4 : l6} label="twenty-fives" hint="0 1 2 3 4" hintStart={L(0, 0.5)} />
      <Digit i={1} x={BX[1]} digit={rest} color={col1} start={f < l6 ? showDigits(1) : l6} label="fives" hint="0 1 2 3 4" hintStart={L(0, 0.6)} />
      <Digit i={2} x={BX[2]} digit={rest} color={col2} start={f < l6 ? showDigits(2) : l6} label="ones" hint="0 1 2 3 4" hintStart={L(0, 0.7)} />
      {/* after line 4 every box allows 0, 1, 2 only */}
      <Fade a={hintsAll}>
        <div style={{ position: 'absolute', left: BX[0] - 20, top: 506, width: BX[2] + BOXW - BX[0] + 40, height: 70, background: C.bg }} />
        {BX.map((x, i) => (
          <Text key={i} x={x + BOXW / 2} y={510} w={BOXW + 60} size={48} weight={800} color={digitCol(i)} align="center">0 1 2</Text>
        ))}
      </Fade>

      <Fade a={L(1)} b={l4}>
        <Eq x={1010} y={290} start={L(1, 0.2)} size={52} tex="37=25+2\times5+2" />
        <Eq x={1010} y={400} start={L(1, 0.6)} size={60} tex="37=122_5" />
      </Fade>
      <Parts x={BX[2] + 62} y={595} size={56} parts={[[L(2, 0.3), '\\le2', G5]]} />
      <Tag x={BX[2] - 20} w={BOXW + 40} y={685} start={L(2, 0.45)} color={G5} size={48}><div style={{ textAlign: 'center' }}>rule one</div></Tag>
      <Parts x={BX[1] + 62} y={595} size={56} parts={[[L(3, 0.3), '\\le2', P25]]} />
      <Tag x={BX[1] - 20} w={BOXW + 40} y={685} start={L(3, 0.45)} color={P25} size={48}><div style={{ textAlign: 'center' }}>rule two</div></Tag>
      <Fade a={L(3, 0.2)} b={l4}>
        <Eq x={1010} y={520} start={L(3, 0.15)} size={48} tex="\text{remainder by }25" />
        <Eq x={1010} y={600} start={L(3, 0.3)} size={48} tex="=5\times\text{fives}+\text{ones}\le12" />
        <Eq x={1010} y={700} start={L(3, 0.7)} size={52} color={RED} tex="3\times5=15>12" />
      </Fade>
      <Parts x={BX[0] + 62} y={595} size={56} parts={[[L(4, 0.35), '\\le2', INK]]} />
      <Tag x={BX[0] - 20} w={BOXW + 40} y={685} start={L(4, 0.5)} color={RED} size={48}><div style={{ textAlign: 'center' }}>rule three</div></Tag>
      <Fade a={l4} b={L(5)}>
        <Eq x={1010} y={290} start={L(4, 0.1)} size={50} tex="62=2\times25+2\times5+2" />
        <Eq x={1010} y={400} start={L(4, 0.3)} size={60} tex="62=222_5" />
        <Tag x={1010} y={540} start={L(4, 0.65)} color={OK} size={48}>
          doubled digits stay ≤ 4: no carries
        </Tag>
      </Fade>
      <Fade a={L(5)} b={l6}>
        <Parts x={1010} y={340} size={80} gap={8} parts={[[wf(scene, 5, 'three times'), '3\\times3\\times3', OK], [wf(scene, 5, 'twenty seven'), '{}=27', OK]]} />
        <Tag x={1010} y={500} start={L(5, 0.05)} color={C.muted} size={48}>3 choices for each digit</Tag>
      </Fade>
      <Fade a={l6}>
        <div style={{ position: 'absolute', left: 1010, top: 330, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, L(6, 0.1)) }}>
          <Tex tex="\cancel{000_5}" size={70} color={RED} />
          <span style={{ fontSize: 52, fontWeight: 900, color: RED }}>✗</span>
        </div>
        <Parts x={1010} y={450} size={80} gap={8} parts={[[wf(scene, 6, 'since'), '27-1', OK], [wf(scene, 6, 'twenty six'), '{}=26', OK]]} />
      </Fade>
      <Fade a={L(7)}>
        <Card x={1010} y={600} w={800} h={170} start={L(7, 0.25)} border={C.violet}>
          <div style={{ fontSize: 48, fontWeight: 900, color: C.violet, textAlign: 'center', lineHeight: 1.3, whiteSpace: 'nowrap' }}>Doubling + fives?<br />Think base five: no carries.</div>
        </Card>
      </Fade>
    </>
  );
};

// ---------- Scene: traps ----------

type TrapRow = { letter: string; value: string; cue: number };

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: TrapRow[] = [
    { letter: 'A', value: '24', cue: wf(scene, 0, 'skipped') },
    { letter: 'C', value: '30', cue: wf(scene, 1, 'last digit') },
    { letter: 'D', value: '36', cue: wf(scene, 3, 'rules one and two') },
    { letter: 'E', value: '60', cue: wf(scene, 5, 'sixty') },
  ];
  const unstrike = wf(scene, 0, 'count');
  const sevenWorks = wf(scene, 2, 'seven');
  const eighty = wf(scene, 4, 'eighty');
  const fifteen = wf(scene, 5, 'fifteen');
  const right = (i: number) => {
    if (i === 0) return f >= unstrike ? <span style={{ color: OK }}>they count!</span> : 'skipped 1 and 2';
    if (i === 1) return f >= sevenWorks ? <span style={{ color: OK }}>7 works too</span> : 'base ten, not five';
    if (i === 2) return f >= eighty ? 'an extra five' : 'forgot rule three';
    return f >= fifteen ? '15 fails rule two' : 'only rule one';
  };
  const mid = (i: number) => {
    if (i === 0)
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <Tex tex="26-2=24" size={52} color={f >= unstrike ? INK : RED} />
          {['n=1', 'n=2'].map((t) => (
            <span key={t} style={{ fontSize: 48, fontWeight: 900, color: f >= unstrike ? OK : RED, textDecoration: f >= unstrike ? 'none' : 'line-through', textDecorationThickness: 5 }}>
              {t}
            </span>
          ))}
          <span style={{ opacity: ease(f, unstrike, 10) }}>
            <Tex tex="0=2\times0\ \checkmark" size={52} color={OK} />
          </span>
        </div>
      );
    if (i === 1)
      return f >= sevenWorks ? <Tex tex="7!\to1\text{ zero},\ 14!\to2\ \checkmark" size={52} color={OK} /> : <Tex tex="\text{last digit }0,1,2\;\to\;10+10+10" size={52} color={RED} />;
    if (i === 2)
      return f >= eighty ? <Tex tex="2\times80=160\ge125" size={52} color={RED} /> : <Tex tex="\text{rules one, two: }8+9+9+9+1" size={52} color={RED} />;
    return f >= fifteen ? <Tex tex="\text{remainder by }25:\ 15>12" size={52} color={RED} /> : <Tex tex="\text{rule one only: }20\times3" size={52} color={RED} />;
  };
  return (
    <>
      {rows.map((r, i) => {
        const y = 130 + i * 150;
        const wrong = f >= r.cue;
        return (
          <div key={r.letter} style={{ position: 'absolute', left: 100, top: y, width: 1720, height: 130, background: C.card, borderRadius: 28, border: `6px solid ${wrong ? RED : 'transparent'}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', padding: '0 36px', gap: 36, ...fadeUp(f, L(0, 0.02 + i * 0.1)) }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, width: 50 }}>{r.letter}</div>
            <div style={{ fontSize: 64, fontWeight: 900, color: wrong ? RED : INK, width: 110 }}>{r.value}</div>
            <div style={{ flex: 1, whiteSpace: 'nowrap', opacity: ease(f, r.cue - 10, 12) }}>{mid(i)}</div>
            <div style={{ width: 440, flexShrink: 0, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: RED, textAlign: 'right', ...fadeUp(f, r.cue + 8) }}>{right(i)}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- Scene: variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  return (
    <>
      <Pill x={120} y={130} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 48 }}>
        Your turn!
      </Pill>
      <Fade b={l1}>
        <Eq y={400} center start={wf(scene, 0, 'triple')} size={90} color={C.violet} tex="n\to3n,\quad n\le200" />
      </Fade>
      <Fade a={l1}>
        <QCard y={260} w={1720} mult={3} max={200} start={l1} marks={[1e9, wf(scene, 1, 'how many'), wf(scene, 1, 'factorial')]} />
      </Fade>
    </>
  );
};

// ---------- Scene: variant-answer ----------

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = lineEnd(scene, 6);
  const nums = ['1', '5', '6', '25', '26', '30', '31', '125', '126', '130', '131', '150', '151', '155', '156'];
  return (
    <>
      <Fade a={0} b={L(4)}>
        <Text x={110} y={140} w={400} size={48} weight={800} color={C.muted} style={fadeUp(f, L(0, 0.05))}>remainder by 5</Text>
        {range(5).map((r) => {
          const good = r <= 1;
          return (
            <div key={r} style={{ position: 'absolute', left: 560 + r * 130 + (r > 1 ? 18 : 0), top: 120, width: 100, height: 100, borderRadius: 22, background: good ? G5 : RED, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, wf(scene, 0, 'zero or one') - 30 + r * 8) }}>
              {r}
            </div>
          );
        })}
        <Parts x={1290} y={130} size={52} parts={[[wf(scene, 0, 'under five'), '3r<5', G5], [wf(scene, 0, 'zero or one'), '\\Rightarrow r\\le1', G5]]} />
        <Parts x={110} y={250} size={56} parts={[[wf(scene, 1, 'eight', 0, 4), '3\\times8=24<25\\ \\checkmark', OK], [wf(scene, 1, 'nine'), '3\\times9=27\\ge25', RED]]} gap={50} />
        <Eq x={110} y={360} start={wf(scene, 1, 'eight')} size={56} tex="\text{remainder by }25\le8" color={P25} />
        <Parts x={110} y={470} size={56} parts={[[wf(scene, 2, 'forty one', 0, 4), '3\\times41=123<125\\ \\checkmark', OK], [wf(scene, 2, 'forty two'), '3\\times42=126\\ge125', RED]]} gap={50} />
        <Eq x={110} y={580} start={wf(scene, 2, 'forty one')} size={56} tex="\text{remainder by }125\le41" color={RED} />
        <Eq x={110} y={700} start={wf(scene, 3, 'six hundred')} size={56} tex="3\times200=600<625\ \checkmark" color={OK} />
      </Fade>
      <Fade a={L(4)} b={L(6)}>
        {[0, 1, 2, 3].map((i) => {
          const x = [110, 340, 570, 800][i];
          const col = [RED, INK, P25, G5][i];
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: x, top: 180, width: 200, height: 150, borderRadius: 28, background: C.card, border: `7px solid ${col}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: col, ...fadeUp(f, wf(scene, 4, 'digit') + i * 6) }}>
                0 1
              </div>
              <Text x={x + 100} y={340} w={240} size={48} weight={800} color={C.muted} align="center" style={fadeUp(f, wf(scene, 4, 'digit') + i * 6)}>
                {['125s', '25s', '5s', '1s'][i]}
              </Text>
            </div>
          );
        })}
        <Parts x={1060} y={210} size={72} parts={[[wf(scene, 5, 'two'), '2\\times2\\times2\\times2', OK], [wf(scene, 5, 'sixteen'), '{}=16', OK]]} gap={8} />
        <Parts x={110} y={450} size={56} parts={[[wf(scene, 5, 'biggest'), '1111_5=125+25+5+1'], [wf(scene, 5, 'one hundred fifty six'), '{}=156\\le200']]} gap={8} />
      </Fade>
      <Fade a={L(6)}>
        <Parts x={110} y={130} size={90} parts={[[wf(scene, 6, 'drop'), '16-1', OK], [wf(scene, 6, 'fifteen'), '{}=15', OK]]} gap={8} />
        {nums.map((d, i) => {
          const x = 140 + (i < 7 ? i : i - 7) * 200;
          const y = i < 7 ? 400 : 540;
          const t = wf(scene, 6, 'fifteen', 0, 4 + i * 2);
          return (
            <div key={d} style={{ position: 'absolute', left: x, top: y, width: 170, textAlign: 'center', background: C.card, borderRadius: 22, padding: '6px 0', fontSize: 64, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, t) }}>
              {d}
            </div>
          );
        })}
      </Fade>
      <Answer x={1580} y={240} value="15" chime={CHIME} start={done} />
      <Confetti x={1580} y={240} start={done} seed={9} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fade a={0} b={L(1)}>
        <Text x={160} y={150} w={800} size={48} color={C.primary} weight={900} style={fadeUp(f, 4)}>The big idea</Text>
        <Eq y={300} center start={wf(scene, 0, 'count')} size={62} tex={`\\text{zeros}=${FL('n', '5')}+${FL('n', '25')}+\\cdots`} />
        <Tag x={0} y={520} center start={wf(scene, 0, 'fives')} color={C.amber} size={52}>count the fives</Tag>
      </Fade>
      <Fade a={L(1)} b={L(2)}>
        <div style={{ position: 'absolute', left: 360, top: 250, width: 1200, height: 110, borderRadius: 28, overflow: 'hidden', display: 'flex', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, wf(scene, 1, 'doubling')) }}>
          <div style={{ width: 600, background: OK, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 1, 'less'), 10) * 0.6 + 0.4 }}>no spill</div>
          <div style={{ width: 600, background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 1, 'no'), 10) * 0.6 + 0.4 }}>spill</div>
        </div>
        <Tag x={0} y={400} center start={wf(scene, 1, 'less')} color={OK} size={52}>remainder less than half the divisor</Tag>
        <Chip x={560} y={560} start={wf(scene, 1, 'divisor')} color={G5} size={50}>5: r ≤ 2</Chip>
        <Chip x={960} y={560} start={wf(scene, 1, 'divisor', 0, 12)} color={P25} size={50}>25: r ≤ 12</Chip>
      </Fade>
      <SignOff start={L(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(undefined, true, 5),
  fives: Fives,
  double: Double,
  count: Count,
  reveal: Reveal,
  base5: Base5,
  traps: Traps,
  variant: Variant,
  try2: makePause(3, false, 5),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): two factorials with glowing end zeros, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Does It', <span style={{ color: C.red }}>Match?</span>]}>
    <div style={{ background: C.card, borderRadius: 40, padding: '40px 20px', width: 640, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', textAlign: 'center', whiteSpace: 'nowrap' }}>
      <div><Tex tex={`n!=\\cdots${ZR('00', 2, G5)}`} size={64} /></div>
      <div style={{ margin: '22px 0' }}><Tex tex={`(2n)!=\\cdots${ZR('0000', 4, G5)}\\,?`} size={64} /></div>
    </div>
  </ThumbFrame>
);
