import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-same-divisor-count-pair';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const RED = C.red;
const VIO = C.violet;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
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

// ---------- building blocks ----------

/** A stage layer visible from `show` until `hide` (scene frames). */
const Grp: React.FC<{ show?: number; hide?: number; children: React.ReactNode }> = ({ show = 0, hide = INF, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 8) * (1 - ease(f, hide - 8, 8));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

/** A white box (or coloured chip) with centred content. */
const Box: React.FC<{ x: number; y: number; w: number; h?: number; at?: number; size?: number; bg?: string; color?: string; border?: string; strikeAt?: number; goodAt?: number; children: React.ReactNode }> = ({ x, y, w, h = 100, at: a = 0, size = 56, bg = C.card, color = C.ink, border = C.line, strikeAt = INF, goodAt = INF, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, a, 30);
  if (s <= 0) return null;
  const k = ease(f, strikeAt, 10);
  const g = f >= goodAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: g ? '#e3f7ea' : bg, color, border: `${k > 0 || g ? 7 : 3}px solid ${k > 0 ? RED : g ? C.green : border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      <span style={{ opacity: 1 - 0.5 * k }}>{children}</span>
      {k > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: -7, top: -7, overflow: 'visible' }}>
          <line x1={16} y1={h - 12} x2={16 + (w - 32) * k} y2={h - 12 - (h - 24) * k} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

const Line: React.FC<{ y: number; at: number; size?: number; color?: string; x?: number; w?: number; children: React.ReactNode }> = ({ y, at: a, size = 60, color = C.ink, x = 0, w = 1920, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', ...fadeUp(f, a) }}>{children}</div>;
};

/** The divisor counter: a round violet badge. `label` null = empty. */
const Counter: React.FC<{ x: number; y: number; d?: number; at: number; label?: React.ReactNode; valAt?: number }> = ({ x, y, d = 110, at: a, label, valAt = 0 }) => {
  const f = useCurrentFrame();
  const s = pop(f, a, 30);
  if (s <= 0) return null;
  const on = label != null && f >= valAt;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y, width: d, height: d, borderRadius: '50%', background: on ? VIO : '#fff', border: `7px solid ${VIO}`, boxSizing: 'border-box', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.52, fontWeight: 900, transform: `scale(${on && valAt ? Math.max(0.6, pop(f, valAt, 30)) : s})` }}>
      {on ? label : ''}
    </div>
  );
};

const CX = [55, 509, 963, 1417];
const CW = 440;
const PAIRS: [number, number][] = [[12, 360], [24, 180], [36, 120], [60, 72]];

type Cnt = { at: number; label?: React.ReactNode; valAt?: number };
/** A candidate pair: two numbers side by side, each optionally with its divisor counter. */
const Pair: React.FC<{ x: number; y: number; w?: number; a: number; b: number; at: number; bAt?: number; cnt?: [Cnt, Cnt]; strikeAt?: number; goodAt?: number; op?: number; boxA?: number; boxB?: number }> = ({ x, y, w = CW, a, b, at: s0, bAt = 0, cnt, strikeAt = INF, goodAt = INF, op = 1, boxA = INF, boxB = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, s0, 30);
  if (s <= 0) return null;
  const h = cnt ? 290 : 150;
  const k = ease(f, strikeAt, 12);
  const g = f >= goodAt;
  const sq = (t: number) => (f >= t ? { boxShadow: `0 0 0 6px ${VIO}`, borderRadius: 10 } : {});
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${s})`, opacity: op }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 30, background: k > 0 ? '#fff0f0' : g ? '#e9f9ee' : C.card, border: `${k > 0 || g ? 7 : 3}px solid ${k > 0 ? RED : g ? C.green : C.line}`, boxShadow: '0 8px 24px rgba(30,40,80,0.09)' }} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.45 * k }}>
        {[a, b].map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: i * (w / 2), width: w / 2, top: 30, textAlign: 'center', fontSize: 72, fontWeight: 900, opacity: i ? ease(f, bAt, 8) : 1 }}>
            <span style={{ display: 'inline-block', padding: '0 12px', lineHeight: 1.2, ...sq(i ? boxB : boxA) }}>{v}</span>
          </div>
        ))}
        {cnt && cnt.map((c, i) => <Counter key={i} x={w / 4 + (i * w) / 2} y={145} {...c} />)}
      </div>
      {k > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <line x1={28} y1={h - 24} x2={28 + (w - 56) * k} y2={h - 24 - (h - 48) * k} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; at: number; w?: number; children: React.ReactNode }> = ({ x, y, at: a, w = 200, children }) => (
  <Box x={x} y={y} w={w} h={120} at={a} bg={C.green} border={C.green} color="#fff" size={70}>{children}</Box>
);

const CHOICES = [120, 132, 156, 204, 372];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hiAt?: number; w?: number; x?: number; gap?: number }> = ({ y, start, hiAt = INF, w = 1920, x = 0, gap = 30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap }}>
      {CHOICES.map((c, i) => {
        const on = i === 1 && f >= hiAt;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 22, padding: '14px 36px', fontSize: 58, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

type Marks = { lt: number; g: number; l: number; same: number; sum: number };
const NOMARK: Marks = { lt: INF, g: INF, l: INF, same: INF, sum: INF };
const Prompt: React.FC<{ y: number; at: number; m: Marks; x?: number; w?: number }> = ({ y, at: a, m, x = 160, w = 1600 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '36px 56px', fontSize: 58, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, a) }}>
      Two positive integers <Mark on={m.lt}><i>a</i> &lt; <i>b</i></Mark> have <Mark on={m.g}>greatest common factor 12</Mark> and <Mark on={m.l}>least common multiple 360</Mark>, and they have the <Mark on={m.same}>same number of positive divisors</Mark>. What is <span style={{ whiteSpace: 'nowrap' }}><Mark on={m.sum}><i>a</i> + <i>b</i></Mark>?</span>
    </div>
  );
};

const VPrompt: React.FC<{ y: number; at: number; g: number; l: number; same: number; sum: number; x?: number; w?: number }> = ({ y, at: a, g, l, same, sum, x = 160, w = 1600 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '36px 56px', fontSize: 58, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, a) }}>
      Two whole numbers have <Mark on={g}>greatest common factor 3</Mark>, <Mark on={l}>least common multiple 180</Mark>, and the <Mark on={same}>same number of divisors</Mark>. <Mark on={sum}>What is their sum?</Mark>
    </div>
  );
};

/** A coloured block of the "GCF × partner" picture. */
const Tile: React.FC<{ x: number; y: number; w?: number; color: string; at: number; children: React.ReactNode }> = ({ x, y, w = 150, color, at: a, children }) => (
  <Box x={x} y={y} w={w} h={96} at={a} bg={color} border={color} color="#fff" size={60}>{children}</Box>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const s = wf(scene, 0, 'secret');
  const e = wf(scene, 0, 'equally');
  return (
    <>
      <Box x={420} y={240} w={380} h={260} at={Math.min(s, 6)} size={180}>?</Box>
      <Box x={1120} y={240} w={380} h={260} at={Math.min(s, 6) + 4} size={180}>?</Box>
      <Counter x={610} y={560} d={180} at={e} />
      <Counter x={1310} y={560} d={180} at={e} />
      <Line y={570} at={e + 6} size={130} color={VIO}>=</Line>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <Line y={130} at={0} size={52} color={C.muted}>AMC 8-style question</Line>
    <Prompt y={230} at={0} m={{ lt: wf(scene, 1, 'a is less than b'), g: wf(scene, 1, 'greatest common factor'), l: wf(scene, 2, 'least common multiple'), same: wf(scene, 2, 'same number'), sum: wf(scene, 3, 'a plus b') }} />
    <ChoiceRow y={720} start={(i) => 10 + i * 4} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const d = sq(scene, 0, 'one two three six', 'divisors');
  return (
    <>
      <Box x={230} y={140} w={220} h={220} at={wf(scene, 0, 'six')} size={130}>6</Box>
      {[1, 2, 3, 6].map((v, i) => (
        <Box key={v} x={520 + i * 180} y={200} w={140} at={d[i]} border={VIO} size={60}>{v}</Box>
      ))}
      <Counter x={1430} y={185} d={130} at={wf(scene, 0, 'four')} label={4} />
      <Line x={1500} w={320} y={220} at={wf(scene, 0, 'four')} size={52} color={VIO}>divisors</Line>
      <Box x={230} y={430} w={1460} h={170} at={wf(scene, 1, 'greatest')} size={52}>
        <div style={{ textAlign: 'center', lineHeight: 1.35 }}>
          <span style={{ color: C.primary }}>greatest common factor (GCF)</span><br />= biggest number that goes into both a and b
        </div>
      </Box>
      <Box x={230} y={640} w={1460} h={170} at={wf(scene, 2, 'least')} size={52}>
        <div style={{ textAlign: 'center', lineHeight: 1.35 }}>
          <span style={{ color: VIO }}>least common multiple (LCM)</span><br />= smallest positive number that a and b both go into
        </div>
      </Box>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Prompt x={80} w={1240} y={130} at={0} m={NOMARK} />
    <ChoiceRow x={80} w={1240} gap={18} y={700} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1610} y={450} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VPrompt x={80} w={1240} y={200} at={0} g={INF} l={INF} same={INF} sum={INF} />
    <Countdown scene={scene} seconds={5} x={1610} y={450} tick={TICK} />
  </>
);

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = sq(scene, 0, 'a twelve x b twelve y', 'so');
  const two = sq(scene, 2, 'two twelve two twenty both big');
  const merge = two[3];
  const L2 = scene.lines[2].from;
  const L3 = scene.lines[3].from;
  const bar = sq(scene, 3, 'twelve x y');
  const l4 = sq(scene, 4, 'twelve x y');
  const xy = wf(scene, 5, 'thirty');
  return (
    <>
      {[['a', 'x', 0], ['b', 'y', 1]].map(([n, p, i]) => {
        const k = Number(i) * 3;
        const y = 130 + Number(i) * 120;
        return (
          <div key={String(n)}>
            <Line x={480} w={260} y={y + 10} at={a[k]} size={72}><i>{n}</i> =</Line>
            <Tile x={760} y={y} color={C.primary} at={a[k + 1]}>12</Tile>
            <Tile x={926} y={y} color={VIO} at={a[k + 2]}><i>{p}</i></Tile>
          </div>
        );
      })}
      <Grp hide={scene.lines[1].from}>
        <Line y={390} at={wf(scene, 0, 'goes')} size={56} color={C.primary}>12 goes into both <i>a</i> and <i>b</i></Line>
      </Grp>
      <Line y={390} at={wf(scene, 1, "can't")} size={56} color={VIO}><i>x</i> and <i>y</i> share no factor bigger than 1</Line>
      <Grp show={L2} hide={L3 + 40}>
        {f < merge ? (
          [500, 620].map((y) => (
            <div key={y}>
              <Tile x={760} y={y} color={C.primary} at={two[1]}>12</Tile>
              <Tile x={926} y={y} color={VIO} at={two[0]}>2</Tile>
            </div>
          ))
        ) : (
          [500, 620].map((y) => <Tile key={y} x={760} y={y} w={316} color={C.primary} at={merge}>24</Tile>)
        )}
        <Line x={1100} w={760} y={560} at={two[4]} size={56}>24 goes into both</Line>
        <Box x={1280} y={660} w={400} at={two[5]} bg={RED} border={RED} color="#fff">Too big! ✗</Box>
      </Grp>
      <Grp show={L3 + 36}>
        <Line x={200} w={500} y={505} at={L3 + 36} size={64}>LCM needs</Line>
        <Tile x={760} y={500} color={C.primary} at={bar[0]}>12</Tile>
        <Tile x={926} y={500} color={VIO} at={bar[1]}><i>x</i></Tile>
        <Tile x={1092} y={500} color={VIO} at={bar[2]}><i>y</i></Tile>
        <Line y={630} at={l4[0]} size={70}>LCM = 12 × <i>x</i> × <i>y</i></Line>
        <Line y={740} at={wf(scene, 5, 'equals')} x={0} w={960} size={64}>12 × <i>xy</i> = 360</Line>
        <Line y={740} x={960} w={960} at={wf(scene, 5, 'divide')} size={64} color={C.primary}><i>xy</i> = 360 ÷ 12{f >= xy ? ' = 30' : ''}</Line>
      </Grp>
    </>
  );
};

const SPLITS = ['1 × 30', '2 × 15', '3 × 10', '5 × 6'];

const Pairs: SceneComponent = ({ scene }) => {
  const t = sq(scene, 0, 'one two three five', 'is');
  const n = sq(scene, 1, 'twelve three twenty one thirty one sixty seventy', 'twelve');
  return (
    <>
      <Line y={140} at={wf(scene, 0, 'thirty')} size={72}><i>x</i> × <i>y</i> = 30</Line>
      {SPLITS.map((s, i) => (
        <Box key={s} x={CX[i] + 60} y={290} w={320} at={t[i]} size={64}>{s}</Box>
      ))}
      <Line y={420} at={wf(scene, 0, 'shared')} size={52} color={VIO}>no shared factors</Line>
      <Line y={520} at={wf(scene, 1, 'times')} size={64} color={C.primary}>× 12</Line>
      {PAIRS.map(([a, b], i) => (
        <Pair key={a} x={CX[i]} y={630} a={a} b={b} at={n[2 * i]} bAt={n[2 * i + 1]} />
      ))}
    </>
  );
};

/** Slot row for one prime: the allowed exponents, then how many ways. */
const Slots: React.FC<{ y: number; name: string; opts: number[]; at: number; optAt: number[]; waysAt: number }> = ({ y, name, opts, at: a, optAt, waysAt }) => (
  <>
    <Line x={360} w={320} y={y + 3} at={a} size={52}>{name}:</Line>
    {opts.map((o, i) => (
      <Box key={o} x={700 + i * 130} y={y} w={104} h={76} at={optAt[i]} border={VIO} size={52}>{o}</Box>
    ))}
    <Line x={1240} w={320} y={y + 3} at={waysAt} size={52} color={VIO}>{opts.length} ways</Line>
  </>
);

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const e = wf(scene, 0, 'count');
  const c60 = wf(scene, 2, 'twelve');
  const c72 = wf(scene, 3, 'twelve');
  const glow = wf(scene, 3, 'match');
  const cnt: [Cnt, Cnt][] = [
    [{ at: e, label: 6, valAt: wf(scene, 4, 'six') }, { at: e, label: 24, valAt: wf(scene, 4, 'twenty-four') }],
    [{ at: e, label: 8, valAt: wf(scene, 5, 'eight') }, { at: e, label: 18, valAt: wf(scene, 5, 'eighteen') }],
    [{ at: e, label: 9, valAt: wf(scene, 5, 'nine') }, { at: e, label: 16, valAt: wf(scene, 5, 'sixteen') }],
    [{ at: e, label: 12, valAt: c60 }, { at: e, label: 12, valAt: c72 }],
  ];
  const fade = 1 - 0.75 * ease(f, L(6), 14);
  const w2 = sq(scene, 1, 'zero one two', 'use');
  const t3 = sq(scene, 3, 'three two', 'is');
  const total = wf(scene, 7, 'one hundred');
  const ch = wf(scene, 7, 'choice');
  const rows = (x: number, y: number, t: string, a: number) => <Line x={x} w={440} y={y} at={a} size={52}>{t}</Line>;
  return (
    <>
      {PAIRS.map(([a, b], i) => (
        <Pair key={a} x={CX[i]} y={120} a={a} b={b} at={0} cnt={cnt[i]} op={i < 3 ? fade : 1} goodAt={i === 3 ? glow : INF} />
      ))}
      <Line y={416} at={e} size={50} color={VIO}>number of divisors</Line>
      <Grp show={L(1)} hide={L(3)}>
        <Line y={478} at={wf(scene, 1, 'sixty')} size={68}>60 = 2 × 2 × 3 × 5</Line>
        <Slots y={572} name="twos" opts={[0, 1, 2]} at={w2[0]} optAt={w2} waysAt={wf(scene, 2, 'three ways')} />
        <Slots y={658} name="three" opts={[0, 1]} at={wf(scene, 2, 'use the three')} optAt={[wf(scene, 2, 'use the three'), wf(scene, 2, 'use the three') + 6]} waysAt={wf(scene, 2, 'or not')} />
        <Slots y={744} name="five" opts={[0, 1]} at={wf(scene, 2, 'five')} optAt={[wf(scene, 2, 'five'), wf(scene, 2, 'five') + 6]} waysAt={wf(scene, 2, 'or not', 0, 0, 1)} />
        <Box x={1520} y={646} w={360} at={wf(scene, 2, 'three times two')} size={52} border={VIO}>3×2×2{f >= c60 ? ' = 12' : ''}</Box>
      </Grp>
      <Grp show={L(3)} hide={L(4)}>
        <Line y={500} at={L(3)} size={68}>72 = 2 × 2 × 2 × 3 × 3</Line>
        <Slots y={630} name="twos" opts={[0, 1, 2, 3]} at={t3[0]} optAt={[0, 1, 2, 3].map((i) => wf(scene, 3, 'zero') + i * 5)} waysAt={wf(scene, 3, 'four ways')} />
        <Slots y={730} name="threes" opts={[0, 1, 2]} at={t3[1]} optAt={[0, 1, 2].map((i) => wf(scene, 3, 'three ways') + i * 5)} waysAt={wf(scene, 3, 'three ways')} />
        <Box x={1520} y={680} w={360} at={wf(scene, 3, 'times')} size={52} border={VIO}>4 × 3{f >= c72 ? ' = 12' : ''}</Box>
      </Grp>
      <Grp show={L(4)} hide={L(6) + 30}>
        {rows(CX[0], 530, '12: 3×2', wf(scene, 4, 'six'))}
        {rows(CX[0], 620, '360: 4×3×2', wf(scene, 4, 'twenty-four'))}
        {rows(CX[1], 530, '24: 4×2', wf(scene, 5, 'eight'))}
        {rows(CX[1], 620, '180: 3×3×2', wf(scene, 5, 'eighteen'))}
        {rows(CX[2], 530, '36: 3×3', wf(scene, 5, 'nine'))}
        {rows(CX[2], 620, '120: 4×2×2', wf(scene, 5, 'sixteen'))}
      </Grp>
      <Grp show={L(6) + 30}>
        <Line x={200} w={900} y={500} at={wf(scene, 6, 'so a is')} size={90}>
          60 + 72
          {f >= total && <span style={{ color: C.green }}> = 132</span>}
        </Line>
        <Badge x={1260} y={495} w={420} at={ch}>Choice B</Badge>
        <ChoiceRow y={660} start={(i) => L(6) + 34 + i * 3} hiAt={ch} />
        <Confetti x={1470} y={520} start={ch} seed={3} />
      </Grp>
      <Chime at={lineEnd(scene, 7)} />
    </>
  );
};

const Knock: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const out1 = wf(scene, 1, 'out');
  const out3 = wf(scene, 3, 'out');
  const out5 = wf(scene, 5, 'out');
  const ok = wf(scene, 6, 'checks');
  const d24 = sq(scene, 4, 'one two three four six eight twelve twenty', 'divisors');
  const d180 = sq(scene, 5, 'one two three four five six nine ten twelve', 'has');
  const chips = (vals: number[], at0: number[], y: number) => vals.map((v, i) => (
    <Box key={v} x={960 - (vals.length * 130) / 2 + i * 130 + 10} y={y} w={110} h={100} at={at0[i]} border={VIO}>{v}</Box>
  ));
  const fp = (name: string, list: string[], y: number) => (
    <>
      <Line x={60} w={200} y={y + 6} at={wf(scene, 6, 'each')} size={60}>{name}:</Line>
      {list.map((p, i) => (
        <Box key={p} x={280 + i * 230} y={y} w={210} h={90} at={wf(scene, 6, 'each') + i * 5} size={52}>{p}</Box>
      ))}
    </>
  );
  return (
    <>
      {PAIRS.map(([a, b], i) => (
        <Pair key={a} x={CX[i]} y={130} a={a} b={b} at={i * 3} strikeAt={[out1, out5, out3, INF][i]} goodAt={i === 3 ? ok : INF} />
      ))}
      <Grp show={0} hide={L(2)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={960} cy={585} r={255} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={8} opacity={ease(f, wf(scene, 0, 'every'), 10)} />
          <circle cx={860} cy={610} r={125} fill="rgba(12,194,129,0.20)" stroke={C.primary} strokeWidth={8} opacity={ease(f, wf(scene, 0, 'twelve'), 10)} />
        </svg>
        <Line x={735} w={250} y={546} at={wf(scene, 0, 'every')} size={48}>1 2 3</Line>
        <Line x={735} w={250} y={606} at={wf(scene, 0, 'every')} size={48}>4 6 12</Line>
        <Line x={1240} w={600} y={560} at={wf(scene, 0, 'every')} size={52} color={VIO}>divisors of 360</Line>
        <Line x={100} w={560} y={560} at={wf(scene, 0, 'twelve')} size={52} color={C.primary}>divisors of 12</Line>
        <Box x={990} y={470} w={180} at={wf(scene, 1, 'itself')} border={VIO}>360</Box>
      </Grp>
      <Grp show={L(2)} hide={L(4)}>
        <Line y={330} at={wf(scene, 2, 'thirty-six')} size={60}>36 = 6 × 6, a square</Line>
        {['1 · 36', '2 · 18', '3 · 12', '4 · 9'].map((p, i) => (
          <Box key={p} x={200 + i * 260} y={440} w={230} at={wf(scene, 2, 'divisors') + i * 6}>{p}</Box>
        ))}
        <Box x={1300} y={440} w={420} at={wf(scene, 2, 'six pairs')} border={VIO} size={52}>6 · itself ↻</Box>
        <Line x={200} w={720} y={560} at={wf(scene, 2, 'odd')} size={64} color={VIO}>36: odd count</Line>
        <Line x={1000} w={720} y={560} at={wf(scene, 3, 'even')} size={64} color={C.primary}>120: even count</Line>
        <Line x={1000} w={720} y={645} at={wf(scene, 3, 'square')} size={52} color={C.muted}>not a square</Line>
        <Line y={730} at={wf(scene, 3, 'equal')} size={64} color={RED}>odd ≠ even</Line>
      </Grp>
      <Grp show={L(4)} hide={L(6)}>
        <Line y={340} at={L(4)} size={52}>divisors of 24</Line>
        {chips([1, 2, 3, 4, 6, 8, 12, 24], d24, 420)}
        <Counter x={1640} y={415} at={d24[7]} label={8} />
        <Line y={590} at={L(5)} size={52}>divisors of 180</Line>
        {chips([1, 2, 3, 4, 5, 6, 9, 10, 12], d180, 670)}
        <Line x={1540} w={80} y={690} at={d180[8] + 6} size={60}>…</Line>
        <Counter x={1700} y={665} at={wf(scene, 5, 'already')} label="9+" />
      </Grp>
      <Grp show={L(6)}>
        <Line y={340} at={wf(scene, 6, 'each')} size={52} color={VIO}>6 factor pairs each</Line>
        {fp('60', ['1 · 60', '2 · 30', '3 · 20', '4 · 15', '5 · 12', '6 · 10'], 450)}
        {fp('72', ['1 · 72', '2 · 36', '3 · 24', '4 · 18', '6 · 12', '8 · 9'], 580)}
        <Line y={730} at={wf(scene, 6, 'twelve')} size={72} color={C.green}>6 × 2 = 12 divisors each ✓</Line>
      </Grp>
    </>
  );
};

const Trap: React.FC<{ letter: string; value: number; at: number; sum: string; sumAt: number; children: React.ReactNode }> = ({ letter, value, at: a, sum, sumAt, children }) => (
  <>
    <Box x={140} y={180} w={440} h={210} at={a} border={RED} color={RED} size={120}>
      <span style={{ color: C.muted, fontSize: 60, marginRight: 24 }}>{letter}</span>{value}
    </Box>
    <Line x={660} w={1140} y={230} at={sumAt} size={88}>{sum}</Line>
    {children}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  // each trap card stays ~1.3 s into the next line, so its last number is readable
  const L = (i: number) => (i ? (scene.lines[i]?.from ?? INF) + 40 : 0);
  const bad = (i: number, letter: string, value: number, a: number, b: number, na: number, nb: number, w1: string, w2: string) => {
    const t2 = wf(scene, i, w2);
    return (
      <Grp show={L(i)} hide={L(i + 1)}>
        <Trap letter={letter} value={value} at={L(i) + 4} sum={`${a} + ${b}`} sumAt={wf(scene, i, 'is')}>
          <Pair x={930} y={420} w={600} a={a} b={b} at={wf(scene, i, 'is')} cnt={[{ at: wf(scene, i, w1), label: na }, { at: t2, label: nb }]} strikeAt={t2 + 12} />
          <Line x={660} w={1140} y={750} at={t2 + 6} size={72} color={RED}>{na} divisors ≠ {nb} divisors</Line>
        </Trap>
      </Grp>
    );
  };
  const same = wf(scene, 3, 'same');
  return (
    <>
      {bad(0, 'C', 156, 36, 120, 9, 16, 'nine', 'sixteen')}
      {bad(1, 'D', 204, 24, 180, 8, 18, 'eight', 'eighteen')}
      {bad(2, 'E', 372, 12, 360, 6, 24, 'six', 'twenty-four')}
      <Grp show={L(3)}>
        <Trap letter="A" value={120} at={L(3) + 4} sum="60 + 60" sumAt={wf(scene, 3, 'sixty')}>
          <Pair x={930} y={420} w={600} a={60} b={60} at={wf(scene, 3, 'sixty')} cnt={[{ at: same, label: 12 }, { at: same, label: 12 }]} strikeAt={wf(scene, 4, 'not') + 6} />
          <Line x={660} w={1140} y={750} at={wf(scene, 4, 'greatest')} size={64} color={RED}>GCF(60, 60) = 60, not 12</Line>
        </Trap>
      </Grp>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Line y={140} at={0} size={60} color={VIO}>Your turn!</Line>
    <VPrompt y={260} at={4} g={wf(scene, 0, 'greatest')} l={wf(scene, 0, 'least')} same={wf(scene, 1, 'same')} sum={wf(scene, 1, 'what')} />
  </>
);

const VSPLIT = ['1 × 60', '3 × 20', '4 × 15', '5 × 12'];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = sq(scene, 1, 'one three four five', 'factors');
  const n = sq(scene, 2, 'three one nine sixty twelve forty fifteen thirty', 'three');
  const sqs = wf(scene, 3, 'squares');
  const o1 = wf(scene, 3, 'out');
  const o2 = wf(scene, 3, 'out', 0, 0, 1);
  const six = wf(scene, 4, 'six');
  const ans = wf(scene, 5, 'fifty-seven');
  const P: [number, number][] = [[3, 180], [9, 60], [12, 45], [15, 36]];
  const c6: [Cnt, Cnt] = [{ at: six, label: 6 }, { at: six, label: 6 }];
  return (
    <>
      <Line x={160} w={800} y={140} at={wf(scene, 0, 'divided')} size={70}>180 ÷ 3 = 60</Line>
      <Line x={960} w={800} y={140} at={wf(scene, 0, 'x')} size={70} color={C.primary}><i>x</i> × <i>y</i> = 60</Line>
      {VSPLIT.map((s, i) => (
        <Box key={s} x={CX[i] + 60} y={250} w={320} at={t[i]} size={64}>{s}</Box>
      ))}
      <Line y={358} at={scene.lines[2].from} size={52} color={C.primary}>× 3</Line>
      {P.map(([a, b], i) => (
        <Pair
          key={a}
          x={CX[i]}
          y={430}
          a={a}
          b={b}
          at={n[2 * i]}
          bAt={n[2 * i + 1]}
          strikeAt={[o1, o2, INF, o2][i]}
          boxA={i === 1 ? sqs : INF}
          boxB={i === 3 ? sqs : INF}
          goodAt={i === 2 ? scene.lines[4].from + 6 : INF}
          cnt={i === 2 && f >= six ? c6 : undefined}
        />
      ))}
      <Grp show={wf(scene, 3, 'goes')} hide={scene.lines[4].from}>
        <Line x={CX[0]} w={CW} y={600} at={0} size={48} color={RED}>3 goes into 180</Line>
        <Line x={CX[1]} w={CW * 3} y={690} at={sqs} size={52} color={VIO}>9 and 36 are squares, 60 and 15 are not</Line>
      </Grp>
      <Line x={CX[3]} w={CW} y={600} at={six} size={52} color={VIO}>12: 3×2 = 6</Line>
      <Line x={CX[3]} w={CW} y={680} at={six + 6} size={52} color={VIO}>45: 3×2 = 6</Line>
      <Line x={200} w={1000} y={730} at={wf(scene, 4, 'sum')} size={84}>
        12 + 45
        {f >= ans && <span style={{ color: C.green }}> = 57</span>}
      </Line>
      <Confetti x={900} y={760} start={ans} seed={9} />
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const end = scene.lines[2].from;
  const w = sq(scene, 0, 'greatest partner', 'as');
  return (
    <>
      <Grp show={0} hide={end}>
        <Line y={150} at={wf(scene, 0, 'idea')} size={68}>number = <span style={{ color: C.primary }}>GCF</span> × <span style={{ color: VIO }}>partner</span></Line>
        {['x', 'y'].map((p, i) => (
          <div key={p}>
            <Tile x={690} y={280 + i * 120} w={260} color={C.primary} at={w[0] + i * 4}>GCF</Tile>
            <Tile x={966} y={280 + i * 120} w={260} color={VIO} at={w[1] + i * 4}><i>{p}</i></Tile>
          </div>
        ))}
        <Line y={560} at={wf(scene, 1, 'list')} size={60}>list the pairs → test the last clue</Line>
        <Box x={260} y={690} w={1400} h={120} at={wf(scene, 1, 'squares')} border={VIO} color={VIO}>only squares have an odd number of divisors</Box>
      </Grp>
      <SignOff start={at(scene, 2, 0.1)} text="Happy divisor hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': Split,
  'sol1-pairs': Pairs,
  'sol1-count': Count,
  'sol2-knock': Knock,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

const ThumbTile: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
    <div style={{ width: 220, height: 220, borderRadius: 40, background: C.card, border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900 }}>?</div>
    <div style={{ width: 160, height: 160, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900 }}>?</div>
  </div>
);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Find the', <span key="t" style={{ color: RED }}>Twins?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 34 }}>
        <ThumbTile />
        <div style={{ fontSize: 130, fontWeight: 900, color: VIO, height: 160, lineHeight: '150px' }}>=</div>
        <ThumbTile />
      </div>
      <div style={{ display: 'flex', gap: 24 }}>
        {['GCF 12', 'LCM 360'].map((t) => (
          <div key={t} style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
