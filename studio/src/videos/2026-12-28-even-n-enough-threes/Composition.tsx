import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-even-n-enough-threes';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G3 = C.primary; // threes, coins
const PUR = C.violet; // remainders
const RED = C.red; // traps
const OK = C.green; // correct
const INK = C.ink;
export const CHOICES = ['6', '15', '16', '20', '21'];

const FL = (a: string, b: string) => `\\lfloor ${a}/${b}\\rfloor`;
const QEXP = '3^{n/2-1}\\ \\text{divides}\\ n!\\,?';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const tk = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (throws when the phrase isn't there). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tk(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tk(after);
    cur = -1;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) {
        cur = k + toks.length;
        break;
      }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return tk(words).map((w) => {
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

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; center?: boolean }> = ({ x, y, start, color, children, size = 48, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', textAlign: center ? 'center' : 'left', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; border?: string; fill?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, border = 'transparent', fill = C.card, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 28, border: `6px solid ${border}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Coin: React.FC<{ x: number; y: number; d: number; v: string; start: number; color?: string; size?: number; ring?: number }> = ({ x, y, d, v, start, color = G3, size, ring = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', fontSize: Math.max(48, size ?? Math.round(d * 0.46)), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: ring > 0.01 ? `0 0 0 ${Math.round(10 * ring)}px rgba(33,196,93,${0.55 * ring})` : '0 6px 16px rgba(30,40,80,0.15)', ...fadeUp(f, start, 10) }}>
      {v}
    </div>
  );
};

const Qcard: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: 'absolute', left: 100, width: 1720, background: C.card, borderRadius: 32, padding: '22px 52px', fontSize: 52, fontWeight: 700, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', lineHeight: 1.45, ...style }}>{children}</div>
);

const ChoiceRow: React.FC<{ x: number; y: number; start: number; gap?: number; letter?: number; num?: number; marks?: number[] }> = ({ x, y, start, gap = 22, letter = 48, num = 56, marks }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start + i * 2, 10), background: C.card, borderRadius: 18, padding: '10px 28px', fontSize: num, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: letter, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {marks ? <Mark on={marks[i]}>{c}</Mark> : c}
        </div>
      ))}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; d: number; start: number }> = ({ x, y, d, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 8) }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; d: number; start: number }> = ({ x, y, d, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 8) }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Dot: React.FC<{ x: number; y: number; d?: number; v: string; start: number; color?: string }> = ({ x, y, d = 110, v, start, color = OK }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start) }}>
      {v}
    </div>
  );
};

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={100} w={1200} size={84} weight={900} align="center" style={fadeUp(f, 2)}>
        Guess first!
      </Text>
      <Card x={400} y={250} w={500} h={200} start={3} border={G3}>
        <Tex tex="20!" size={120} />
      </Card>
      <Card x={1020} y={250} w={500} h={200} start={3} border={G3}>
        <Tex tex="3^9" size={120} />
      </Card>
      <Tag x={0} y={520} center start={wf(scene, 0, 'is')} color={C.amber} size={80}>
        Is 20! divisible by 3<sup style={{ fontSize: '0.62em', lineHeight: 0 }}>9</sup>?
      </Tag>
    </>
  );
};

// ---------- Scene: question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const ch = sq(s, 4, 'six fifteen sixteen twenty twenty');
  return (
    <>
      <Pill x={100} y={130} color={PUR} style={{ ...fadeUp(f, 0), fontSize: 40 }}>
        Question
      </Pill>
      <Qcard style={{ top: 215, ...fadeUp(f, 2) }}>
        <div style={{ whiteSpace: 'nowrap' }}>
          <Mark on={wf(s, 1, 'n factorial')}>
            <Tex tex="n!=1\times2\times3\times\cdots\times n" size={56} />
          </Mark>
        </div>
      </Qcard>
      <Qcard style={{ top: 365, height: 290, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, 4) }}>
        <div>
          For how many <Mark on={wf(s, 2, 'positive')}>positive even integers <Tex tex="n\le500" size={60} /></Mark>
        </div>
        <div>
          does{' '}
          <Mark on={wf(s, 2, 'cut')}>
            <Tex tex="3^{n/2-1}" size={76} />
          </Mark>{' '}
          <Mark on={wf(s, 3, 'divide')}>
            divide <Tex tex="n!" size={60} />
          </Mark>
          ?
        </div>
      </Qcard>
      <ChoiceRow x={100} y={700} start={10} marks={ch} />
    </>
  );
};

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  return (
    <>
      <Card x={100} y={130} w={1720} h={170} start={4} border={G3}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 44, fontSize: 56, fontWeight: 900 }}>
          <Tex tex="3^k\ \text{divides}\ n!" size={76} />
          <span style={{ color: C.muted }}>means</span>
          <Mark on={wf(s, 0, 'at least')}>n! has at least k 3s</Mark>
        </div>
      </Card>
      <Card x={160} y={330} w={1600} h={130} start={wf(s, 0, 'threes')} border={PUR}>
        <div style={{ fontSize: 52, fontWeight: 900, color: PUR }}>
          Count even n ≤ 500 with enough 3s
        </div>
      </Card>
      <div style={{ position: 'absolute', left: 100, top: 520, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 700, ...fadeUp(f, 6) }}>
        For how many even <Tex tex="n\le500" size={58} /> does <Tex tex="3^{n/2-1}" size={70} /> divide <Tex tex="n!" size={58} />?
      </div>
      <ChoiceRow x={100} y={650} start={8} />
    </>
  );
};

// ---------- pauses ----------

const makePause = (tex: string, withChoices: boolean, seconds: number, prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={130} y={250} start={4} size={76} tex={tex} />
      <Text x={130} y={400} w={1200} size={50} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {withChoices && <ChoiceRow x={130} y={520} start={8} gap={20} letter={48} num={52} />}
      <Countdown scene={scene} seconds={seconds} x={1500} y={560} tick={TICK} />
    </>
  );
};

// ---------- Scene: sol1-count ----------

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const [t27, t81] = [wf(s, 2, 'twenty seven'), wf(s, 2, 'eighty one')];
  return (
    <>
      <Tag x={0} y={130} center start={wf(s, 0, 'count')} color={C.muted} size={52}>
        How many 3s are in n!?
      </Tag>
      <Parts
        x={0}
        y={330}
        center
        size={60}
        gap={4}
        parts={[
          [wf(s, 3, 'call'), 'F={}', INK],
          [wf(s, 1, 'n over three'), FL('n', '3'), G3],
          [wf(s, 2, 'nine'), `{}+${FL('n', '9')}`, G3],
          [t27, `{}+${FL('n', '27')}`, G3],
          [t81, `{}+${FL('n', '81')}`, G3],
          [wf(s, 2, 'forty three'), `{}+${FL('n', '243')}`, G3],
        ]}
      />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 225, display: 'flex', justifyContent: 'center', gap: 14, fontSize: 48, fontWeight: 900, color: G3, whiteSpace: 'nowrap' }}>
        {[['multiples of 3', wf(s, 1, 'multiple')] as const, ['· of 9', wf(s, 2, 'nine')] as const, ['· of 27', t27] as const, ['· of 81', t81] as const, ['· of 243', wf(s, 2, 'forty three')] as const].map(([lab, a]) => (
          <span key={lab} style={fadeUp(f, a)}>{lab}</span>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 960 - 785, top: 450, width: 1570, height: 40, borderLeft: `8px solid ${G3}`, borderRight: `8px solid ${G3}`, borderBottom: `8px solid ${G3}`, borderRadius: '0 0 24px 24px', opacity: ease(f, wf(s, 3, 'call'), 14) }} />
      <Tag x={0} y={520} center start={wf(s, 3, 'number of')} color={G3} size={64}>
        F = threes in n!
      </Tag>
    </>
  );
};

// ---------- Scene: sol1-test ----------

const SolTest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  return (
    <>
      <Eq x={0} y={140} center start={wf(s, 0, 'at least')} size={76} tex="F\ge\dfrac{n}{2}-1" />
      <Eq x={0} y={330} center start={wf(s, 1, 'double')} size={76} tex="2F\ge n-2" />
      <Eq x={0} y={510} center start={wf(s, 2, 'n minus')} size={80} color={OK} tex="n-2F\le2" />
      <div style={{ position: 'absolute', left: 960 - 330, top: 505, width: 660, height: 132, border: `6px solid ${OK}`, borderRadius: 24, opacity: ease(f, wf(s, 2, 'our test'), 12) }} />
      <Tag x={0} y={680} center start={wf(s, 2, 'our test')} color={OK} size={56}>
        our test
      </Tag>
    </>
  );
};

// ---------- Scene: sol1-twenty ----------

const SolTwenty: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const sx = (i: number) => 480 + 120 * i;
  const eight = wf(s, 1, 'eight');
  const no = wf(s, 1, 'so');
  return (
    <>
      <Parts
        x={0}
        y={140}
        center
        size={72}
        gap={24}
        parts={[
          [wf(s, 0, 'back'), 'n=20:', INK],
          [wf(s, 0, 'half'), '20\\div2-1', INK],
          [wf(s, 0, 'is nine', 1), '=9', G3],
        ]}
      />
      <Tag x={0} y={265} center start={wf(s, 0, 'we need')} color={RED} size={56}>
        need 9 threes
      </Tag>
      {range(9).map((i) => {
        const filled = i < 8;
        const st = filled ? eight + i * 4 : eight + 14;
        return (
          <div key={i} style={{ position: 'absolute', left: sx(i) - 45, top: 380, width: 90, height: 90, borderRadius: '50%', border: `6px dashed ${i === 8 && f >= st ? RED : '#b6bcc9'}`, opacity: ease(f, wf(s, 0, 'we need'), 10) }}>
            {filled && f >= st && (
              <div style={{ position: 'absolute', inset: -6, borderRadius: '50%', background: G3, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, st, 8) }}>3</div>
            )}
          </div>
        );
      })}
      <Parts
        x={0}
        y={510}
        center
        size={64}
        gap={4}
        parts={[
          [wf(s, 1, 'here'), 'F=\\lfloor20/3\\rfloor+\\lfloor20/9\\rfloor', INK],
          [wf(s, 1, 'six'), '{}=6', G3],
          [wf(s, 1, 'plus'), '{}+2', G3],
          [eight, '{}=8', G3],
        ]}
      />
      <Tag x={0} y={640} center start={eight} color={G3} size={56}>
        have 8
      </Tag>
      <Eq x={0} y={730} center start={no} size={72} color={RED} tex="3^9\ \text{does not divide}\ 20!" />
      <Cross x={1395} y={728} d={90} start={no} />
    </>
  );
};

// ---------- Scene: sol1-split ----------

const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const L = (i: number, t = 0) => at(scene, i, t);
  const cols: { tex: string; at: number; lab: number }[] = [
    { tex: `(n-3${FL('n', '3')})`, at: L(2, 0.05), lab: wf(s, 2, 'remainder') },
    { tex: `(${FL('n', '3')}-3${FL('n', '9')})`, at: wf(s, 3, 'next'), lab: wf(s, 3, 'remainder') },
    { tex: `(${FL('n', '9')}-3${FL('n', '27')})`, at: wf(s, 3, 'every'), lab: wf(s, 3, 'every', 0, 14) },
  ];
  return (
    <>
      <Fade a={0} b={L(2)}>
        <Tag x={0} y={125} center start={wf(s, 0, 'slow')} color={C.muted} size={52}>
          250 even numbers: too slow
        </Tag>
        <Parts x={0} y={240} center size={56} parts={[[wf(s, 0, 'regroup'), `n-2${FL('n', '3')}-2${FL('n', '9')}-2${FL('n', '27')}-\\cdots`]]} />
        <Eq x={0} y={390} center start={wf(s, 1, 'minus')} size={56} tex={`-2${FL('n', '3')}=-3${FL('n', '3')}+${FL('n', '3')}`} color={PUR} />
        <Eq x={0} y={500} center start={wf(s, 1, 'plus')} size={56} tex={`-2${FL('n', '9')}=-3${FL('n', '9')}+${FL('n', '9')}`} color={PUR} />
        <Eq x={0} y={610} center start={wf(s, 1, 'back')} size={56} tex={`-2${FL('n', '27')}=-3${FL('n', '27')}+${FL('n', '27')}`} color={PUR} />
        <Tag x={0} y={720} center start={wf(s, 1, 'back', 0, 6)} color={C.muted} size={52}>…and so on</Tag>
      </Fade>
      <Fade a={L(2)}>
        <div style={{ position: 'absolute', left: 60, right: 60, top: 150, display: 'flex', justifyContent: 'center', gap: 22, alignItems: 'flex-start', whiteSpace: 'nowrap' }}>
          {cols.map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 22 }}>
              {i > 0 && <div style={{ ...fadeUp(f, c.at), paddingTop: 4 }}><Tex tex="+" size={56} /></div>}
              <div style={{ textAlign: 'center' }}>
                <div style={fadeUp(f, c.at)}>
                  <Tex tex={c.tex} size={52} color={ease(f, c.at, 10) > 0.5 ? PUR : INK} />
                </div>
                <div style={{ marginTop: 8, fontSize: 48, fontWeight: 900, color: PUR, ...fadeUp(f, c.lab) }}>remainder</div>
              </div>
            </div>
          ))}
          <div style={fadeUp(f, wf(s, 3, 'every'))}><Tex tex="+\cdots" size={56} /></div>
        </div>
        <Tag x={0} y={400} center start={wf(s, 2, 'divided')} color={C.muted} size={48}>example: n = 20</Tag>
        <Eq x={0} y={480} center start={wf(s, 2, 'divided', 0, 8)} size={66} color={INK} tex="20-3\cdot6=2" />
      </Fade>
      <Card x={160} y={640} w={1600} h={150} start={wf(s, 4, 'sum')} border={PUR} fill="rgba(123,97,255,0.08)">
        <Tex tex="n-2F=\text{sum of the remainders}" size={64} color={PUR} />
      </Card>
    </>
  );
};

// ---------- Scene: sol1-ladder ----------

const SolLadder: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  const P = (r: string) => `\\textcolor{#7b61ff}{${r}}`;
  const left: { tex: string; r: string; at: number }[] = [
    { tex: `20=3\\cdot6+${P('2')}`, r: '2', at: wf(s, 0, 'divided') },
    { tex: `6=3\\cdot2+${P('0')}`, r: '0', at: wf(s, 0, 'six', 0, 0, 1) },
    { tex: `2=3\\cdot0+${P('2')}`, r: '2', at: wf(s, 1, 'two') },
  ];
  const right: { tex: string; r: string; at: number }[] = [
    { tex: `18=3\\cdot6+${P('0')}`, r: '0', at: wf(s, 2, 'its') },
    { tex: `6=3\\cdot2+${P('0')}`, r: '0', at: wf(s, 2, 'its', 0, 30) },
    { tex: `2=3\\cdot0+${P('2')}`, r: '2', at: wf(s, 2, 'two', 0, 0, 0) },
  ];
  const y = (i: number) => 210 + i * 103;
  const add4 = wf(s, 1, 'four');
  const fails = wf(s, 1, 'fails');
  const works = wf(s, 2, 'works');
  return (
    <>
      <Tag x={60} y={125} start={wf(s, 0, 'try')} color={C.muted} size={52}>n = 20</Tag>
      <Tag x={1000} y={125} start={wf(s, 2, 'now')} color={C.muted} size={52}>n = 18</Tag>
      {left.map((r, i) => (
        <div key={i}>
          <Eq x={60} y={y(i)} start={r.at} size={64} tex={r.tex} />
          <div style={{ position: 'absolute', left: 560, top: y(i) - 6, fontSize: 72, fontWeight: 900, color: PUR, ...fadeUp(f, r.at + 8) }}>{r.r}</div>
        </div>
      ))}
      {right.map((r, i) => (
        <div key={i}>
          <Eq x={1000} y={y(i)} start={r.at} size={64} tex={r.tex} />
          <div style={{ position: 'absolute', left: 1530, top: y(i) - 6, fontSize: 72, fontWeight: 900, color: PUR, ...fadeUp(f, r.at + 8) }}>{r.r}</div>
        </div>
      ))}
      <Parts x={60} y={540} size={64} gap={0} parts={[[wf(s, 1, 'remainders'), '2+0+2', PUR], [add4, '{}=4', PUR]]} />
      <Eq x={60} y={640} start={wf(s, 1, 'over')} size={64} color={RED} tex="4>2" />
      <Cross x={360} y={640} d={72} start={fails} />
      <Eq x={60} y={740} start={fails} size={56} color={C.muted} tex="20-2\cdot8=4" />
      <Parts x={1000} y={540} size={64} gap={0} parts={[[wf(s, 2, 'remainders'), '0+0+2', PUR], [wf(s, 2, 'add'), '{}=2', PUR]]} />
      <Tick x={1000} y={640} d={72} start={works} />
      <Tag x={1100} y={640} start={works} color={OK} size={56}>18 works</Tag>
    </>
  );
};

// ---------- Scene: sol1-exactly ----------

const SolExactly: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const vals = ['0', '1', '2'];
  const x0 = (i: number) => 330 + i * 480;
  const cut = [wf(s, 0, 'zero', 0, 24), wf(s, 1, 'no')];
  return (
    <>
      <Tag x={0} y={115} center start={wf(s, 0, 'sum')} color={PUR} size={56}>
        sum of the remainders
      </Tag>
      {vals.map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: x0(i), top: 230, width: 300, height: 190, borderRadius: 28, background: C.card, border: `6px solid ${PUR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', opacity: ease(f, wf(s, 0, 'sum', 0, 10 + i * 6), 10) * (i < 2 ? 1 - 0.55 * ease(f, cut[i], 10) : 1) }}>
          <Tex tex={v} size={120} color={i < 2 && ease(f, cut[i], 10) > 0.5 ? RED : INK} />
        </div>
      ))}
      <Cross x={x0(0) + 210} y={200} d={90} start={cut[0]} />
      <Cross x={x0(1) + 210} y={200} d={90} start={cut[1]} />
      <Tag x={x0(0) - 60} y={450} start={wf(s, 0, 'because')} color={RED} size={48}>n isn't 0</Tag>
      <Eq x={0} y={590} center start={wf(s, 1, 'even')} size={72} color={RED} tex="\text{even}-\text{even}=\text{even}" />
    </>
  );
};

// ---------- Scene: sol1-list ----------

const SolList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const L = (i: number, t = 0) => at(scene, i, t);
  const pw = ['243', '81', '27', '9', '3', '1'];
  const [one, three, nine] = [wf(s, 1, 'ones'), wf(s, 1, 'threes'), wf(s, 1, 'nines')];
  const so = wf(s, 1, 'so on');
  const pwAt = [so, so + 5, so + 10, nine, three, one];
  const [t2, t6, t18, t54] = sq(s, 2, 'two six eighteen fifty', 'power of three');
  const c1: [string, number][] = [['2\\cdot1=2', t2], ['2\\cdot3=6', t6], ['2\\cdot9=18', t18], ['2\\cdot27=54', t54], ['2\\cdot81=162', wf(s, 3, 'one hundred sixty two')], ['2\\cdot243=486', wf(s, 3, 'four hundred eighty six')]];
  const sums: [number, number, string][] = [
    [0, 0, '4'], [0, 1, '10'], [0, 2, '28'], [0, 3, '82'], [0, 4, '244'],
    [1, 1, '12'], [1, 2, '30'], [1, 3, '84'], [1, 4, '246'],
    [2, 2, '36'], [2, 3, '90'], [2, 4, '252'],
    [3, 3, '108'], [3, 4, '270'],
    [4, 4, '324'],
  ];
  const heads = ['3', '9', '27', '81', '243'];
  const rowh = ['1', '3', '9', '27', '81'];
  const tableAt = wf(s, 5, 'pick two');
  const sixtyFive = wf(s, 5, 'six times five');
  const l6 = wf(s, 6, 'even');
  return (
    <>
      <Tag x={0} y={118} center start={wf(s, 0, 'sum')} color={PUR} size={48}>sum of the remainders = 2</Tag>
      <Card x={100} y={188} w={800} h={92} start={wf(s, 0, 'either')} border={PUR}>
        <div style={{ fontSize: 48, fontWeight: 900, color: PUR }}>one remainder is 2</div>
      </Card>
      <Card x={1020} y={188} w={800} h={92} start={wf(s, 0, 'or')} border={PUR}>
        <div style={{ fontSize: 48, fontWeight: 900, color: PUR }}>two remainders are 1</div>
      </Card>
      {/* place-value strip */}
      <Fade a={so - 60} b={tableAt}>
        {pw.map((v, i) => (
          <div key={v} style={{ position: 'absolute', left: 560 + i * 200, top: 298, width: 170, height: 90, borderRadius: 20, background: C.card, border: `5px solid ${G3}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: G3, ...fadeUp(f, pwAt[i], 10) }}>
            {v}
          </div>
        ))}
        <Text x={60} y={316} w={480} size={48} weight={800} color={C.muted}>place value:</Text>
      </Fade>
      {/* case 1 */}
      {c1.map(([t, a], i) => (
        <Eq key={t} x={i < 3 ? 60 : 355} y={415 + (i % 3) * 75} start={a} size={52} tex={t} color={G3} />
      ))}
      <div style={{ position: 'absolute', left: 60, top: 645, whiteSpace: 'nowrap', ...fadeUp(f, wf(s, 3, 'next')) }}>
        <Tex tex="2\cdot729=1458" size={52} color={RED} />
        <span style={{ fontSize: 48, fontWeight: 900, color: RED, marginLeft: 20 }}>too big</span>
      </div>
      <Dot x={60} y={725} d={90} v="6" start={wf(s, 3, 'six numbers')} />
      {/* case 2 */}
      <Fade a={wf(s, 4, 'added')} b={tableAt}>
        <Eq x={0} y={470} center start={wf(s, 4, 'added')} size={80} color={G3} tex="3+1=4" />
      </Fade>
      <Fade a={tableAt}>
        {heads.map((h, j) => (
          <div key={h} style={{ position: 'absolute', left: 800 + j * 190, top: 285, width: 190, height: 56, textAlign: 'center', fontSize: 48, fontWeight: 900, color: G3, ...fadeUp(f, tableAt + j * 2) }}>{h}</div>
        ))}
        {rowh.map((h, i) => (
          <div key={h} style={{ position: 'absolute', left: 700, top: 350 + i * 73, width: 90, height: 73, textAlign: 'right', fontSize: 48, fontWeight: 900, color: G3, lineHeight: '73px', ...fadeUp(f, tableAt + i * 2) }}>{h}</div>
        ))}
        {sums.map(([r, c, v], k) => {
          const hot = v === '324' && f >= l6;
          return (
            <div key={v} style={{ position: 'absolute', left: 800 + c * 190, top: 350 + r * 73, width: 190, height: 73, boxSizing: 'border-box', border: `4px solid ${hot ? OK : G3}`, background: hot ? 'rgba(33,196,93,0.2)' : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, ...fadeUp(f, tableAt + 6 + k * 4, 10) }}>
              {v}
            </div>
          );
        })}
      </Fade>
      <Fade a={sixtyFive} b={l6}>
        <Parts x={800} y={738} size={56} gap={0} parts={[[sixtyFive, '(6\\times5)\\div2', PUR], [wf(s, 5, 'fifteen'), '{}=15', PUR]]} />
      </Fade>
      <Fade a={l6}>
        <Eq x={800} y={738} start={l6} size={56} color={OK} tex="243+81=324\le500" />
        <Tag x={200} y={738} start={wf(s, 6, 'odd')} color={PUR} size={48}>odd + odd = even</Tag>
        <Dot x={1765} y={520} d={100} v="15" start={wf(s, 6, 'fifteen')} />
      </Fade>
    </>
  );
};

// ---------- Scene: sol1-reveal ----------

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const done = lineEnd(s, 0);
  const glow = ease(f, done, 10);
  return (
    <>
      <Parts x={0} y={140} center size={140} gap={26} parts={[[wf(s, 0, 'six'), '6', G3], [wf(s, 0, 'plus'), '+'], [wf(s, 0, 'fifteen'), '15', G3], [wf(s, 0, 'twenty one'), '=\\,21', OK]]} />
      <div style={{ position: 'absolute', left: 230, top: 520, display: 'flex', gap: 26 }}>
        {CHOICES.map((c, i) => {
          const d = i === 4;
          return (
            <div key={c} style={{ ...fadeUp(f, 4 + i * 2, 10), background: d && glow > 0.1 ? 'rgba(33,196,93,0.18)' : C.card, border: `6px solid ${d ? `rgba(33,196,93,${glow})` : 'transparent'}`, borderRadius: 22, padding: '14px 36px', fontSize: 64, fontWeight: 900, boxShadow: d ? `0 0 ${40 * glow}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)', opacity: d ? 1 : 1 - 0.55 * glow }}>
              <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
      <Pill x={820} y={700} color={C.green} style={{ ...fadeUp(f, done), fontSize: 52 }}>
        Choice E
      </Pill>
      <Answer x={1590} y={270} value="21" chime={CHIME} start={done} />
      <Confetti x={1590} y={270} start={done} seed={11} />
    </>
  );
};

// ---------- Scene: sol2 ----------

const COINS = [1, 3, 9, 27, 81, 243];
const THREES = ['0', '1', '4', '13', '40', '121'];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const L = (i: number, t = 0) => at(scene, i, t);
  const cx = (i: number) => 360 + i * 240;
  const coinAt = [wf(s, 0, 'worth one', 1), wf(s, 0, 'three'), wf(s, 0, 'nine'), wf(s, 0, 'twenty seven'), wf(s, 0, 'eighty one'), wf(s, 0, 'two hundred forty three')];
  const alike = wf(s, 1, 'alike');
  const twenty = wf(s, 1, 'twenty is');
  const [n1, n2, o1, o2] = sq(s, 1, 'nine nine one one', 'twenty is');
  const four = wf(s, 1, 'four coins');
  const every = wf(s, 3, 'every');
  const big = (v: number | string, k: number, a: number) => (
    <div key={k} style={{ width: 110, height: 110, borderRadius: '50%', background: G3, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, a) }}>{v}</div>
  );
  return (
    <>
      {COINS.map((v, i) => (
        <Coin key={v} x={cx(i)} y={140} d={130} v={String(v)} start={coinAt[i]} size={v > 99 ? 52 : 60} />
      ))}
      {/* threes in each coin (line 3 on) */}
      <Fade a={every}>
        {THREES.map((c, i) => (
          <div key={i} style={{ position: 'absolute', left: cx(i) - 60, top: 282, width: 120, textAlign: 'center', fontSize: 72, fontWeight: 900, color: G3, ...fadeUp(f, every + 8 + i * 6) }}>
            {c}
          </div>
        ))}
        <Text x={40} y={312} w={200} size={48} weight={800} color={G3}>threes:</Text>
      </Fade>

      {/* L1: biggest first */}
      <Fade a={L(1)} b={twenty}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28 }}>
          {[0, 1, 2].map((i) => big(9, i, wf(s, 1, 'three alike') + i * 4))}
          <div style={{ fontSize: 80, fontWeight: 900, color: C.muted, ...fadeUp(f, alike + 8) }}>→</div>
          <div style={{ width: 130, height: 130, borderRadius: '50%', background: G3, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, alike + 12) }}>27</div>
        </div>
        <Tag x={0} y={640} center start={alike + 14} color={RED} size={52}>biggest first: never 3 of a coin</Tag>
      </Fade>
      <Fade a={twenty} b={L(2)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
          <div style={fadeUp(f, twenty)}><Tex tex="20=" size={80} /></div>
          {[9, 9, 1, 1].map((v, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              {i > 0 && <Tex tex="+" size={60} />}
              <div style={{ width: 110, height: 110, borderRadius: '50%', background: G3, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, [n1, n2, o1, o2][i]) }}>{v}</div>
            </div>
          ))}
        </div>
        <Tag x={0} y={585} center start={four} color={G3} size={56}>4 coins</Tag>
      </Fade>

      {/* L2: a 9-coin adds four threes */}
      <Fade a={L(2)} b={L(3)}>
        <Coin x={960} y={390} d={130} v="9" start={L(2, 0.02)} size={60} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 570, display: 'flex', justifyContent: 'center', gap: 60 }}>
          <div style={fadeUp(f, wf(s, 2, 'adds three', 1))}><Tex tex={`${FL('n', '3')}:\\ +3`} size={60} color={G3} /></div>
          <div style={fadeUp(f, wf(s, 2, 'and one', 1))}><Tex tex={`${FL('n', '9')}:\\ +1`} size={60} color={G3} /></div>
          <div style={fadeUp(f, wf(s, 2, 'four'))}><Tex tex="3+1=4" size={60} color={G3} /></div>
        </div>
      </Fade>

      {/* L3: formula per coin */}
      <Fade a={L(3)} b={L(4)}>
        <Eq x={0} y={470} center start={wf(s, 3, 'nine')} size={80} tex="(9-1)\div2=4" color={G3} />
        <Tag x={0} y={640} center start={every} color={C.muted} size={48}>each coin: (value − 1) ÷ 2</Tag>
      </Fade>
      {/* L4: n - 2F = coins */}
      <Fade a={L(4)} b={L(5)}>
        <Eq x={0} y={410} center start={wf(s, 4, 'f')} size={70} tex="F=(n-\text{coins})\div2" />
        <Eq x={0} y={570} center start={wf(s, 4, 'and')} size={70} tex="n-2F=\text{coins}" />
        <div style={{ position: 'absolute', left: 960 - 310, top: 555, width: 620, height: 130, border: `6px solid ${OK}`, borderRadius: 22, opacity: ease(f, wf(s, 4, 'just'), 12) }} />
      </Fade>
      {/* L5: exactly two coins */}
      <Fade a={L(5)} b={L(6)}>
        <Card x={140} y={430} w={760} h={180} start={wf(s, 5, 'one coin')} border={RED}>
          <div style={{ fontSize: 52, fontWeight: 900, color: RED }}>one coin: odd</div>
        </Card>
        <Cross x={820} y={385} d={90} start={wf(s, 5, 'odd')} />
        <Card x={1020} y={430} w={760} h={180} start={wf(s, 5, 'needs')} border={OK}>
          <div style={{ fontSize: 52, fontWeight: 900, color: OK }}>two coins: even</div>
        </Card>
        <Tick x={1700} y={385} d={90} start={wf(s, 5, 'exactly')} />
      </Fade>
      {/* L6: 6 + 15 */}
      <Fade a={L(6)} b={L(7)}>
        <Card x={140} y={430} w={760} h={180} start={wf(s, 6, 'same')} border={G3}>
          <div style={{ fontSize: 52, fontWeight: 900 }}>same coin: <span style={{ color: G3, ...fadeUp(f, wf(s, 6, 'six')) }}>6</span></div>
        </Card>
        <Card x={1020} y={430} w={760} h={180} start={wf(s, 6, 'different')} border={PUR}>
          <div style={{ fontSize: 52, fontWeight: 900 }}>different: <span style={{ color: PUR, ...fadeUp(f, wf(s, 6, 'fifteen')) }}>15</span></div>
        </Card>
        <Eq x={0} y={650} center start={wf(s, 6, 'twenty one')} size={90} color={OK} tex="6+15=21" />
      </Fade>
      <Fade a={L(7)}>
        <Card x={130} y={470} w={1660} h={130} start={wf(s, 7, 'prime meets')} border={PUR} fill="#fff">
          <div style={{ fontSize: 48, fontWeight: 900, color: PUR }}>prime + factorial → coins of that prime</div>
        </Card>
      </Fade>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: { letter: string; value: string; vAt: number; tex: string; tail?: string }[] = [
    { letter: 'A', value: '6', vAt: wf(s, 0, 'six'), tex: '2,\\ 6,\\ 18,\\ 54,\\ 162,\\ 486\\ \\text{only}' },
    { letter: 'B', value: '15', vAt: wf(s, 1, 'fifteen'), tex: '\\text{only the 15 pairs}' },
    { letter: 'C', value: '16', vAt: wf(s, 2, 'sixteen'), tex: '6+(5\\times4)\\div2=6+10', tail: 'no 243 in pairs' },
    { letter: 'D', value: '20', vAt: wf(s, 3, 'twenty'), tex: '21-1=20:\\ \\text{missed }n=2' },
  ];
  return (
    <>
      {rows.map((r, i) => {
        const y = 135 + i * 158;
        return (
          <div key={r.letter} style={{ position: 'absolute', left: 100, top: y, width: 1720, height: 135, background: 'rgba(239,67,67,0.07)', borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', padding: '0 40px', gap: 36, whiteSpace: 'nowrap', ...fadeUp(f, L(i, 0.02)) }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, width: 44 }}>{r.letter}</div>
            <div style={{ fontSize: 76, fontWeight: 900, color: RED, width: 130, opacity: ease(f, r.vAt, 8) }}>{r.value}</div>
            <div style={{ opacity: ease(f, wf(s, i, 'what'), 12) }}>
              <Tex tex={r.tex} size={56} color={RED} />
            </div>
            {r.tail && <div style={{ fontSize: 48, fontWeight: 900, color: RED, opacity: ease(f, wf(s, i, 'out'), 12) }}>{r.tail}</div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- Scene: variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  return (
    <>
      <Pill x={120} y={135} color={PUR} style={{ ...fadeUp(f, 4), fontSize: 40 }}>
        Your turn!
      </Pill>
      <Qcard style={{ top: 250, height: 330, display: 'flex', alignItems: 'center', gap: 70, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>
        <Mark on={wf(s, 1, 'two to the power')}>
          <Tex tex="2^{n-1}\ \text{divides}\ n!\,?" size={88} />
        </Mark>
        <div>
          <Mark on={wf(s, 0, 'from')}>
            <Tex tex="n=1,2,3,\ldots,1000" size={60} />
          </Mark>
          <div style={{ marginTop: 14, fontSize: 52, fontWeight: 800, color: C.muted }}>
            even or odd
          </div>
        </div>
      </Qcard>
    </>
  );
};

// ---------- Scene: variant-answer ----------

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = lineEnd(s, 4);
  const vals = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512];
  const [c1, c2, c4, c8] = sq(s, 1, 'one two four eight', 'coins');
  const coinAt = [c1, c2, c4, c8, ...[16, 32, 64, 128, 256].map((_, k) => wf(s, 1, 'all the way') + k * 5), wf(s, 1, 'five hundred twelve')];
  const lit = wf(s, 4, 'from');
  return (
    <>
      <Parts x={110} y={135} size={64} gap={30} parts={[[wf(s, 0, 'at least'), 'F\\ge n-1'], [wf(s, 0, 'at most'), '\\Rightarrow\\ n-F\\le1', PUR]]} />
      <Tag x={110} y={250} start={wf(s, 0, 'twos')} color={C.muted} size={48}>F = twos in n!</Tag>
      {vals.map((v, i) => (
        <Coin key={v} x={285 + i * 150} y={340} d={130} v={String(v)} start={coinAt[i]} size={v > 99 ? 52 : 60} ring={ease(f, lit + i * 5, 10)} />
      ))}
      <Tag x={0} y={500} center start={wf(s, 1, 'at most')} color={G3} size={50}>at most one of each coin</Tag>
      <Fade a={L(2)} b={L(3)}>
        <Parts x={110} y={610} size={60} gap={0} parts={[[wf(s, 2, 'eight'), '\\dfrac82+\\dfrac84+\\dfrac88', INK], [wf(s, 2, 'four'), '{}=4+2+1', INK], [wf(s, 2, 'seven'), '{}=7', G3], [wf(s, 2, 'less'), '{}=8-1', PUR]]} />
      </Fade>
      <Fade a={L(3)}>
        <Eq x={110} y={610} start={wf(s, 3, 'so')} size={64} tex="n-F=\text{coins}" />
        <Tag x={800} y={625} start={wf(s, 3, 'exactly')} color={OK} size={56}>exactly 1 coin!</Tag>
        <Tag x={110} y={735} start={wf(s, 4, 'twelve')} color={C.muted} size={48}>the next coin, 1024, is over 1000</Tag>
      </Fade>
      <Answer x={1590} y={700} value="10" chime={CHIME} start={done} />
      <Confetti x={1590} y={700} start={done} seed={13} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fade a={0} b={L(1)}>
        <Text x={160} y={130} w={800} size={48} color={C.primary} weight={900} style={fadeUp(f, 4)}>The big idea</Text>
        <Card x={160} y={230} w={1600} h={170} start={wf(s, 0, 'pay')} border={PUR} fill="rgba(123,97,255,0.08)">
          <div style={{ fontSize: 54, fontWeight: 900, color: PUR }}>pay n with the fewest coins 1, 3, 9, 27…</div>
        </Card>
        <Eq x={0} y={470} center start={wf(s, 0, 'n minus')} size={72} color={G3} tex="\text{threes in }n!=\dfrac{n-\text{coins}}{2}" />
      </Fade>
      <SignOff start={L(1, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(QEXP, true, 5, 'How many even n up to 500 work?'),
  'sol1-count': SolCount,
  'sol1-test': SolTest,
  'sol1-twenty': SolTwenty,
  'sol1-split': SolSplit,
  'sol1-ladder': SolLadder,
  'sol1-exactly': SolExactly,
  'sol1-list': SolList,
  'sol1-reveal': Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('2^{n-1}\\ \\text{divides}\\ n!\\,?', false, 5, 'How many whole numbers n from 1 to 1000?'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two cards and nine empty slots. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['20! vs', <span key="b" style={{ color: C.violet }}>3<sup style={{ fontSize: 60 }}>9</sup>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ background: C.card, borderRadius: 28, padding: '10px 26px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', border: `6px solid ${G3}` }}>
          <Tex tex="20!" size={110} />
        </div>
        <div style={{ background: C.card, borderRadius: 28, padding: '10px 26px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', border: `6px solid ${G3}` }}>
          <Tex tex="3^9" size={110} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        {range(9).map((i) => (
          <div key={i} style={{ width: 64, height: 64, borderRadius: '50%', border: '6px dashed #b6bcc9', color: C.muted, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);
