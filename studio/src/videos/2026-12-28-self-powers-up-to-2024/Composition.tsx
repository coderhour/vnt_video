import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import {
  ACC, AMB, Arrow, Bar, Block, BX, Brace, Card, ChoiceRow, Chime, ERR, Fx, Hop, Loop, MarkIcon, OK, PTile, Rulers, Rw, SLUG, Slot, Spot, Strike, TICK, Tag, U20, Vis, W, X,
  type SlotSpec,
} from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- spoken-word cues (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; `skip` picks a later word of the phrase, `nth` the nth occurrence. A missing phrase throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, optionally only after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    let found = false;
    for (let k = 0; k + t.length <= ws.length && !found; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) {
        cur = k + t.length;
        found = true;
      }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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

// ---------- shared pieces ----------
const QSum: React.FC<{ size?: number; a?: number; b?: number }> = ({ size = 66, a = 1e9, b = 1e9 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
    <Mark on={a}><Tex tex="1^{1} + 2^{2} + 3^{3}" size={size} /></Mark>
    <Tex tex="+ \cdots +" size={size} />
    <Mark on={b}><Tex tex="2024^{2024}" size={size} /></Mark>
    <Tex tex="?" size={size} />
  </span>
);
const SUM = '1^{1} + 2^{2} + 3^{3} + \\cdots + 2024^{2024}';
const ChipsAt = (s: number) => [s, s, s, s, s];
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end, color = ACC, children }) => (
  <div style={{ position: 'absolute', left: x - 70, top: y - 38, width: 140, textAlign: 'center' }}>
    <Fx start={start} end={end} style={{ background: '#fff', border: `5px solid ${color}`, borderRadius: 20, padding: '2px 22px', fontSize: 56, fontWeight: 900, color }}>{children}</Fx>
  </div>
);
/** The trap's arithmetic (true, so never struck), then the wrong claim it leads to, struck. */
const WrongRow: React.FC<{ x: number; y: number; at: number; claim?: string; claimAt?: number; strikeAt?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, at: a, claim, claimAt = 0, strikeAt = 0, c, children }) => (
  <Rw x={x} y={y} c={c} gap={50}>
    <Fx start={a}>{children}</Fx>
    {claim && (
      <Fx start={claimAt}>
        <Strike at={strikeAt}><span style={{ fontSize: 60, fontWeight: 900, color: ERR }}>{claim}</span></Strike>
      </Fx>
    )}
  </Rw>
);
/** `a^{e}` --(-4 x n)--> `a^{e - 4n}` row, left edge x. */
const HopRow: React.FC<{ x: number; y: number; base: string; e: number; n: number; a: number; hopAt: number; toAt: number; tail?: React.ReactNode; tailAt?: number }> = ({ x, y, base, e, n, a, hopAt, toAt, tail, tailAt = 0 }) => (
  <Rw x={x} y={y} gap={22}>
    <X tex={`${base}^{${e}}`} size={60} start={a} />
    <Hop n={n} start={hopAt} />
    <X tex={`${base}^{${e - 4 * n}}`} size={60} start={toAt} />
    {tail && <Fx start={tailAt} style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>{tail}</Fx>}
  </Rw>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tagAt = wf(scene, 0, 'six thousand');
  const ringAt = wf(scene, 0, 'very last');
  const N = 22;
  const cx0 = 960 - (N * 76 - 12) / 2;
  const pop = ease(f, ringAt, 12);
  return (
    <Bg>
      <Rw x={960} y={330} c gap={18}>
        <Tex tex={SUM} size={72} />
      </Rw>
      <div style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: N }, (_, k) => {
          const last = k === N - 1;
          return (
            <div key={k} style={{ position: 'absolute', left: cx0 + 76 * k, top: 520, width: 64, height: 90, borderRadius: 16, background: last ? '#fff' : '#d4d9e4', filter: last ? undefined : 'blur(4px)', border: last ? `${6 * pop + 2}px dashed ${ACC}` : undefined, boxSizing: 'border-box', color: ACC, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: last ? `scale(${1 + 0.15 * pop})` : undefined }}>
              {last && <span style={{ opacity: pop }}>?</span>}
            </div>
          );
        })}
      </div>
      <Tag x={960} y={660} c start={tagAt} size={52} color={C.amber}>more than 6,000 digits</Tag>
    </Bg>
  );
};

// ---------- question ----------
const QCard: React.FC<{ y?: number; start: number; marks?: { u?: number; a?: number; b?: number } }> = ({ y = 150, start, marks = {} }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '26px 40px' }}>
    <div style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.3 }}>
      What is the <Mark on={marks.u ?? 1e9}>units digit</Mark> of
    </div>
    <div style={{ marginTop: 16, textAlign: 'center' }}>
      <QSum size={70} a={marks.a} b={marks.b} />
    </div>
  </Card>
);

const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <QCard start={2} marks={{ a: wf(scene, 1, 'take one'), b: wf(scene, 2, 'two thousand'), u: wf(scene, 3, 'units digit') }} />
      <Tag x={960} y={440} c start={wf(scene, 2, 'each number')} end={l(3, 0)} size={48}>each number to its own power</Tag>
      <ChoiceRow y={560} size={60} starts={ChipsAt(4)} pulse={sq(scene, 3, 'zero two four six eight')} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Card x={120} y={150} w={1680} start={-99} style={{ padding: '14px 40px', textAlign: 'center' }}>
        <QSum size={60} />
      </Card>
      <Vis a={l(0, 0.05)}>
        {[780, 900, 1020, 1140].map((x, i) => (
          <div key={x} style={{ position: 'absolute', left: x - 50, top: 370, width: 100, height: 110, borderRadius: 20, background: '#fff', border: `5px solid ${i === 3 ? ACC : '#d3d8e0'}`, boxShadow: i === 3 ? '0 0 0 8px rgba(123,97,255,0.2)' : undefined, boxSizing: 'border-box' }} />
        ))}
        <Rw x={960} y={565} c><W size={56} start={wf(scene, 0, 'last digit')} color={ACC}>units digit = ones place</W></Rw>
      </Vis>
      <ChoiceRow y={710} size={56} starts={ChipsAt(-99)} />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px' }}>
      <div style={{ fontSize: 52, fontWeight: 600 }}>What is the units digit of</div>
      <div style={{ marginTop: 14, textAlign: 'center' }}>
        <Tex tex={`${SUM}\\,?`} size={52} />
      </div>
    </Card>
    <ChoiceRow x={130} y={520} size={52} starts={ChipsAt(4)} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1-idea ----------
const Sol1Idea: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Card x={290} y={150} w={1340} start={l(0, 0.1)} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, padding: '14px 30px' }}>
        Add or multiply: <span style={{ color: ACC }}>only the last digits matter</span>
      </Card>
      <Vis a={l(1, 0.02)}>
        <Rw x={470} y={380} c gap={20}>
          <X tex="27 + 16 =" size={64} start={wf(scene, 1, 'try')} />
          <Fx start={wf(scene, 1, 'forty three', 1)}><Spot s="43" size={76} at={wf(scene, 1, 'forty three', 1, 12)} /></Fx>
        </Rw>
        <Rw x={1400} y={380} c gap={20}>
          <X tex="7 + 6 =" size={64} start={wf(scene, 1, 'seven plus six')} />
          <Fx start={wf(scene, 1, 'thirteen')}><Spot s="13" size={76} at={wf(scene, 1, 'thirteen', 0, 12)} /></Fx>
        </Rw>
        <Rw x={960} y={490} c gap={16}>
          <W size={52} color={ACC} start={wf(scene, 1, 'both')}>both end in 3</W>
          <Fx start={wf(scene, 1, 'end in three', 2)}><MarkIcon ok size={54} start={wf(scene, 1, 'end in three', 2)} /></Fx>
        </Rw>
      </Vis>
      <Vis a={l(2, 0.02)}>
        <Rw x={470} y={640} c gap={20}>
          <X tex="16 \times 16 =" size={64} start={wf(scene, 2, 'sixteen times')} />
          <Fx start={wf(scene, 2, 'two hundred')}><Spot s="256" size={76} at={wf(scene, 2, 'fifty six', 1, 6)} /></Fx>
        </Rw>
        <Rw x={1400} y={640} c gap={20}>
          <X tex="6 \times 6 =" size={64} start={wf(scene, 2, 'and six times', 1)} />
          <Fx start={wf(scene, 2, 'thirty six')}><Spot s="36" size={76} at={wf(scene, 2, 'thirty six', 1, 6)} /></Fx>
        </Rw>
        <Rw x={960} y={750} c gap={16}>
          <W size={52} color={ACC} start={wf(scene, 2, 'both')}>both end in 6</W>
          <Fx start={wf(scene, 2, 'end in six', 2)}><MarkIcon ok size={54} start={wf(scene, 2, 'end in six', 2)} /></Fx>
        </Rw>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-period ----------
const Sol1Period: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const [one, eleven, twenty] = sq(scene, 0, 'one eleven twenty', 'numbers');
  const endIn = wf(scene, 0, 'end in');
  const every = wf(scene, 0, 'every ten');
  const dots = sq(scene, 1, 'three nine seven one', 'end in');
  const [s1, s2, s4] = sq(scene, 2, 'one two four', 'takes');
  const tA = wf(scene, 3, 'ten');
  const bA = wf(scene, 3, 'four');
  const twentyW = wf(scene, 3, 'is twenty', 1);
  return (
    <Bg>
      {/* L0: 1, 11, 21 */}
      <Vis b={l(1, 0)}>
        {[[one, 560, '1'], [eleven, 960, '11'], [twenty, 1360, '21']].map(([a, x, s]) => (
          <Rw key={s as string} x={x as number} y={360} c>
            <Fx start={a as number}><Spot s={s as string} size={96} at={endIn} /></Fx>
          </Rw>
        ))}
        {[760, 1160].map((x) => (
          <Rw key={x} x={x} y={360} c><Arrow start={every} w={150} /></Rw>
        ))}
        {[760, 1160].map((x) => (
          <Rw key={x} x={x} y={285} c><W size={52} color={ACC} start={every}>+10</W></Rw>
        ))}
        <Tag x={960} y={500} c start={wf(scene, 0, 'repeat')} size={52}>bottom number: every 10</Tag>
      </Vis>
      {/* L1: powers of 3 */}
      <Loop cx={480} cy={600} base="powers of 3" digits={['3', '9', '7', '1']} start={l(1, 0.05)} end={l(2, 0)} dotAt={dots} hops={[...dots, wf(scene, 1, 'repeat')]} lapLabel />
      <Tag x={800} y={560} start={wf(scene, 1, 'of four')} end={l(2, 0)} size={52}>one lap = 4</Tag>
      {/* L2: 1, 2 or 4 steps */}
      <Vis a={l(2, 0.02)} b={l(3, 0)}>
        <Rw x={960} y={330} c gap={34}>
          {[['1 step', s1], ['2 steps', s2], ['4 steps', s4]].map(([t, a]) => (
            <Fx key={t as string} start={a as number} style={{ background: '#fff', border: `5px solid ${ACC}`, borderRadius: 22, padding: '6px 30px', fontSize: 56, fontWeight: 900, color: ACC }}>{t}</Fx>
          ))}
        </Rw>
        <Card x={300} y={520} w={1320} start={wf(scene, 2, 'adding')} color={ACC} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800 }}>
          power + 4 → <span style={{ color: ACC }}>same last digit</span>
        </Card>
      </Vis>
      {/* L3: two rulers */}
      <Rulers y0={380} start={l(3, 0.02)} end={l(4, 0)} topAt={[tA, tA + 14]} botAt={[0, 1, 2, 3, 4].map((k) => bA - 4 + 4 * k)} endAt={twentyW} />
      {/* L4: 2^2 and 22^22 */}
      <Vis a={l(4, 0.02)}>
        <PTile x={520} y={400} tex="2^{2}" size={60} w={200} h={120} />
        <PTile x={1400} y={400} tex="22^{22}" size={60} w={260} h={120} />
        <Slot x={520} y={540} size={90} spec={{ d: '4', at: wf(scene, 4, 'end in four', 2) } as SlotSpec} />
        <Slot x={1400} y={540} size={90} spec={{ d: '4', at: wf(scene, 4, 'end in four', 2, 8) } as SlotSpec} />
        <Rw x={960} y={420} c><Arrow start={wf(scene, 4, 'twenty two')} w={380} /></Rw>
        <Rw x={960} y={335} c><W size={56} color={ACC} start={wf(scene, 4, 'twenty two')}>+ 20</W></Rw>
        <Tag x={960} y={680} c start={wf(scene, 4, 'repeat')} size={56}>repeats every 20</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-terms ----------
const Sol1Terms: SceneComponent = ({ scene }) => {
  const l = L(scene);
  // tile index -> line that handles it
  const lineOf = [0, 0, 0, 1, 2, 2, 4, 4, 5, 5, 5, 6, 7, 8, 8, 8, 9, 9, 10, 10];
  const litAt = lineOf.map((k) => l(k, 0));
  const glow: Record<number, [number, number]> = {};
  lineOf.forEach((k, i) => (glow[i] = [l(k, 0), k === 10 ? scene.frames : l(k + 1, 0)]));
  const digitAt: number[] = [
    wf(scene, 0, 'first is one', 2), wf(scene, 0, 'squared is four', 2), wf(scene, 0, 'ends in seven', 2),
    wf(scene, 1, 'so six', 1),
    wf(scene, 2, 'ends in five', 2), wf(scene, 2, 'ends in six', 2),
    wf(scene, 4, 'forty three', 1), wf(scene, 4, 'ninety six', 1),
    wf(scene, 5, 'just nine', 1), wf(scene, 5, 'one hundred', 1), wf(scene, 5, 'thirty one', 1),
    wf(scene, 6, 'fourth sixteen', 1),
    wf(scene, 7, 'ends in three', 2),
    wf(scene, 8, 'so six', 1), wf(scene, 8, 'ends in five', 2), wf(scene, 8, 'sixteenth in six', 2),
    wf(scene, 9, 'first seven', 1), wf(scene, 9, 'sixty four', 1),
    wf(scene, 10, 'ends in nine', 2), wf(scene, 10, 'ends in zero', 2),
  ];
  const four = sq(scene, 1, 'four six four six', 'end in');
  const nine = sq(scene, 10, 'nine one nine one', 'end in');
  const stopChips = [wf(scene, 3, 'from one'), wf(scene, 3, 'from one', 1, 8), wf(scene, 3, 'from one', 1, 16), wf(scene, 3, 'to four', 1)];
  return (
    <Bg>
      <Block litAt={litAt} glow={glow} digitAt={digitAt} />
      {/* L0 */}
      <Vis a={l(0, 0.05)} b={l(1, 0)}>
        <Rw x={960} y={700} c gap={110}>
          <X tex="1^{1} = 1" size={64} start={wf(scene, 0, 'one to the first')} />
          <X tex="2^{2} = 4" size={64} start={wf(scene, 0, 'two squared')} />
          <Fx start={wf(scene, 0, 'three cubed')} style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>
            <Tex tex="3^{3} =" size={64} />
            <Spot s="27" size={76} at={wf(scene, 0, 'twenty seven', 1)} />
          </Fx>
        </Rw>
      </Vis>
      {/* L1 */}
      <Loop cx={480} cy={730} base="powers of 4" digits={['4', '6']} start={l(1, 0.05)} end={l(2, 0)} dotAt={[four[0], four[1]]} hops={four} land={{ k: 1, at: wf(scene, 1, 'so six', 1) }} />
      <Tag x={760} y={690} start={wf(scene, 1, 'even power')} end={l(2, 0)} size={52}>power 4 is even → 6</Tag>
      {/* L2 */}
      <Loop cx={330} cy={740} base="powers of 5" digits={['5']} start={wf(scene, 2, 'five')} end={l(3, 0)} />
      <Loop cx={760} cy={740} base="powers of 6" digits={['6']} start={wf(scene, 2, 'six')} end={l(3, 0)} />
      <Tag x={1000} y={700} start={wf(scene, 2, 'never')} end={l(3, 0)} size={52}>never change</Tag>
      {/* L3 */}
      <Vis a={l(3, 0.02)} b={l(4, 0)}>
        <Rw x={960} y={630} c><W size={60} color={ACC} start={wf(scene, 3, 'take')}>take away 4s</W></Rw>
        <Rw x={960} y={760} c gap={22}>
          <W size={52} start={wf(scene, 3, 'stop at')}>stop at power</W>
          {[1, 2, 3, 4].map((p, i) => (
            <Fx key={p} start={stopChips[i]} style={{ background: '#fff', border: `4px solid ${ACC}`, borderRadius: 16, padding: '2px 22px', fontSize: 52, fontWeight: 900, color: ACC }}>{p}</Fx>
          ))}
          <Fx start={stopChips[3] + 14} style={{ position: 'relative' }}>
            <span style={{ background: '#fff', border: `4px solid ${ERR}`, borderRadius: 16, padding: '2px 22px', fontSize: 52, fontWeight: 900, color: ERR, display: 'inline-block' }}>
              <Strike at={stopChips[3] + 20}>0</Strike>
            </span>
          </Fx>
        </Rw>
      </Vis>
      {/* L4 */}
      <Vis a={l(4, 0.02)} b={l(5, 0)}>
        <HopRow x={120} y={620} base="7" e={7} n={1} a={wf(scene, 4, 'seven to the seventh')} hopAt={wf(scene, 4, 'becomes')} toAt={wf(scene, 4, 'seven cubed')}
          tail={<><Tex tex="= " size={60} /><Spot s="343" size={72} at={wf(scene, 4, 'forty three', 1)} /></>} tailAt={wf(scene, 4, 'three hundred')} />
        <HopRow x={120} y={750} base="8" e={8} n={1} a={wf(scene, 4, 'eight to the eighth')} hopAt={wf(scene, 4, 'becomes', 0, 0, 1)} toAt={wf(scene, 4, 'eight to the fourth')}
          tail={<><Tex tex="= " size={60} /><Spot s="4,096" size={72} at={wf(scene, 4, 'ninety six', 1)} /></>} tailAt={wf(scene, 4, 'four thousand')} />
      </Vis>
      {/* L5 */}
      <Vis a={l(5, 0.02)} b={l(6, 0)}>
        <HopRow x={120} y={590} base="9" e={9} n={2} a={wf(scene, 5, 'nine to the ninth')} hopAt={wf(scene, 5, 'becomes')} toAt={wf(scene, 5, 'just nine')}
          tail={<Tex tex="= 9" size={60} />} tailAt={wf(scene, 5, 'just nine', 1)} />
        <HopRow x={120} y={685} base="10" e={10} n={2} a={wf(scene, 5, 'ten to the tenth')} hopAt={wf(scene, 5, 'becomes', 0, 0, 1)} toAt={wf(scene, 5, 'ten squared')}
          tail={<><Tex tex="= " size={60} /><Spot s="100" size={72} at={wf(scene, 5, 'one hundred', 1)} /></>} tailAt={wf(scene, 5, 'one hundred')} />
        <HopRow x={120} y={780} base="11" e={11} n={2} a={wf(scene, 5, 'eleven to the eleventh')} hopAt={wf(scene, 5, 'becomes', 0, 0, 2)} toAt={wf(scene, 5, 'eleven cubed')}
          tail={<><Tex tex="= " size={60} /><Spot s="1,331" size={72} at={wf(scene, 5, 'thirty one', 1)} /></>} tailAt={wf(scene, 5, 'thirteen hundred')} />
      </Vis>
      {/* L6 */}
      <Vis a={l(6, 0.02)} b={l(7, 0)}>
        <HopRow x={120} y={640} base="12" e={12} n={2} a={wf(scene, 6, 'twelve to the twelfth')} hopAt={wf(scene, 6, 'becomes')} toAt={wf(scene, 6, 'twelve to the fourth')} />
        <Rw x={120} y={770} gap={18}>
          <W size={52} color={C.muted} start={wf(scene, 6, 'ends like')}>ends like</W>
          <X tex="2^{4} =" size={64} start={wf(scene, 6, 'two to the fourth')} />
          <Fx start={wf(scene, 6, 'fourth sixteen', 1)}><Spot s="16" size={76} at={wf(scene, 6, 'fourth sixteen', 1, 6)} /></Fx>
        </Rw>
      </Vis>
      {/* L7 */}
      <Vis a={l(7, 0.02)} b={l(8, 0)}>
        <Rw x={120} y={600}><W size={56} color={ACC} start={l(7, 0.05)}>Knock off 4s</W></Rw>
        <HopRow x={120} y={730} base="13" e={13} n={3} a={wf(scene, 7, 'thirteen to the thirteenth')} hopAt={wf(scene, 7, 'becomes')} toAt={wf(scene, 7, 'thirteen to the first')}
          tail={<W size={52} color={ACC}>ends in 3</W>} tailAt={wf(scene, 7, 'ends in three')} />
      </Vis>
      {/* L8 */}
      <Vis a={l(8, 0.02)} b={l(9, 0)}>
        {[['14^{14}', 330, 'fourteen to the fourteenth', 'even power → 6', wf(scene, 8, 'even power')], ['15^{15}', 960, 'fifteen to the fifteenth', 'ends in 5', wf(scene, 8, 'ends in five', 2)], ['16^{16}', 1590, 'sixteen to the sixteenth', 'ends in 6', wf(scene, 8, 'in six')]].map(([t, x, ph, lab, la]) => (
          <div key={t as string}>
            <Vis a={wf(scene, 8, ph as string)}><PTile x={x as number} y={660} tex={t as string} size={56} w={230} h={120} /></Vis>
            <Rw x={x as number} y={790} c><W size={52} color={ACC} start={la as number}>{lab as string}</W></Rw>
          </div>
        ))}
      </Vis>
      {/* L9 */}
      <Vis a={l(9, 0.02)} b={l(10, 0)}>
        <HopRow x={120} y={640} base="17" e={17} n={4} a={wf(scene, 9, 'seventeen to the seventeenth')} hopAt={wf(scene, 9, 'becomes')} toAt={wf(scene, 9, 'seventeen to the first')}
          tail={<W size={52} color={ACC}>ends in 7</W>} tailAt={wf(scene, 9, 'first seven', 1)} />
        <HopRow x={120} y={770} base="18" e={18} n={4} a={wf(scene, 9, 'eighteen to the eighteenth')} hopAt={wf(scene, 9, 'ends like', 0, -10)} toAt={wf(scene, 9, 'ends like', 0, -4)}
          tail={<><W size={52} color={C.muted}>ends like</W><Tex tex="8^{2} =" size={64} /><Spot s="64" size={76} at={wf(scene, 9, 'sixty four', 1)} /></>} tailAt={wf(scene, 9, 'eight squared')} />
      </Vis>
      {/* L10 */}
      <Loop cx={400} cy={722} base="powers of 9" digits={['9', '1']} start={l(10, 0.03)} dotAt={[nine[0], nine[1]]} hops={nine} />
      <Tag x={720} y={640} start={wf(scene, 10, 'odd')} size={52}>odd power → 9</Tag>
      <Vis a={wf(scene, 10, 'twenty to the twentieth')}>
        <Rw x={1000} y={780} gap={22}>
          <Tex tex="20^{20}" size={60} />
          <W size={52} color={ACC}>ends in 0</W>
        </Rw>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-add ----------
const Sol1Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const slide = ease(f, l(0, 0.04), 24);
  const blockO = 1 - ease(f, l(2, 0), 10);
  const t47a = wf(scene, 0, 'forty seven');
  const t47b = wf(scene, 0, 'so do');
  const leftDigits = sq(scene, 4, 'one four seven six', 'powers');
  const twoGreen = f >= wf(scene, 5, 'digit is two', 2);
  const BY = 330;
  return (
    <Bg>
      <Block dx={-85 * slide} o={blockO} digitAt={U20.map(() => -99)} />
      <Vis b={l(2, 0)}>
        {[[184, t47a], [399, t47b]].map(([y, a]) => (
          <div key={y}>
            <Rw x={1790} y={y} c><W size={48} color={C.muted} start={a}>sum</W></Rw>
            <Rw x={1790} y={y + 95} c><W size={64} color={ACC} start={a} weight={900}>47</W></Rw>
          </div>
        ))}
      </Vis>
      {/* L1 */}
      <Vis a={l(1, 0.02)} b={l(2, 0)}>
        <Rw x={960} y={680} c gap={20}>
          <X tex="47 + 47 =" size={64} start={wf(scene, 1, 'forty seven')} />
          <Fx start={wf(scene, 1, 'ninety four')}><Spot s="94" size={84} at={wf(scene, 1, 'ends in four', 2)} /></Fx>
        </Rw>
        <Tag x={960} y={770} c start={wf(scene, 1, 'twenty')} size={52}>one block of 20</Tag>
      </Vis>
      {/* L2..L5: the bar */}
      <Bar start={l(2, 0.04)} leftAt={wf(scene, 2, 'four more')} digits={leftDigits} y={BY} />
      <Vis a={wf(scene, 2, 'one hundred one')}>
        <Brace x1={160} x2={1150} y={BY + 66} start={wf(scene, 2, 'one hundred one')} />
        <Rw x={655} y={BY + 160} c gap={20}>
          <W size={56} color={ACC} start={wf(scene, 2, 'one hundred one')}>101 blocks</W>
          <W size={56} color={ACC} start={wf(scene, 2, 'two thousand twenty', 2)}>→ 2020</W>
        </Rw>
      </Vis>
      <Tag x={1475} y={BY + 170} c start={wf(scene, 2, 'four more')} end={l(4, 0)} color={AMB} size={48}>4 powers left</Tag>
      {/* L3 */}
      <Vis a={l(3, 0.02)} b={wf(scene, 4, 'first four', 0, -8)}>
        <Rw x={960} y={650} c gap={20}>
          <X tex="101 \times 4 =" size={64} start={wf(scene, 3, 'one hundred one')} />
          <Fx start={wf(scene, 3, 'four hundred four')}><Spot s="404" size={84} at={wf(scene, 3, 'end in four', 2)} /></Fx>
        </Rw>
        <Tag x={960} y={740} c start={wf(scene, 3, 'end in four', 2)} size={52}>blocks end in 4</Tag>
      </Vis>
      {/* L4 */}
      <Vis a={l(4, 0.02)} b={l(5, 0)}>
        <Rw x={960} y={650} c gap={20}>
          <X tex="1 + 4 + 7 + 6 =" size={64} start={wf(scene, 4, 'first four')} />
          <Fx start={wf(scene, 4, 'eighteen')}><Spot s="18" size={84} at={wf(scene, 4, 'so eight', 1)} /></Fx>
        </Rw>
      </Vis>
      <Tag x={960} y={740} c start={wf(scene, 4, 'so eight', 1)} end={wf(scene, 5, 'digit is two', 2, -10)} size={52} color={AMB}>leftovers end in 8</Tag>
      {/* L5 */}
      <ChoiceRow y={150} size={48} starts={ChipsAt(l(5, 0.02))} lit={1} litAt={wf(scene, 5, 'choice')} />
      <Vis a={l(5, 0.02)}>
        <Rw x={960} y={650} c gap={20}>
          <X tex="4 + 8 =" size={64} start={wf(scene, 5, 'four plus')} />
          <Fx start={wf(scene, 5, 'is twelve', 1)}><Spot s="12" size={84} at={wf(scene, 5, 'is twelve', 1, 6)} ring={twoGreen ? OK : ACC} color={twoGreen ? OK : ACC} /></Fx>
        </Rw>
        <Rw x={960} y={770} c><W size={60} color={OK} start={wf(scene, 5, 'digit is two', 2)}>units digit = 2</W></Rw>
      </Vis>
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const PAIR = [2, 10, 10, 12, 10, 12, 10, 10, 18, 0];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const pairAt = wf(scene, 0, 'pair');
  const laterAt = wf(scene, 0, 'later');
  const outAt = (c: number) => pairAt + Math.round(((laterAt - pairAt) * c) / 10);
  const chipAt: Record<number, number> = {};
  chipAt[1] = wf(scene, 1, 'make ten');
  sq(scene, 2, 'three five seven eight', 'start at').forEach((t, k) => (chipAt[[2, 4, 6, 7][k]] = t));
  chipAt[9] = wf(scene, 2, 'makes zero', 1);
  sq(scene, 3, 'two twelve twelve eighteen', 'make').forEach((t, k) => (chipAt[[0, 3, 5, 8][k]] = t));
  const hiAt: Record<number, number> = { 1: wf(scene, 1, 'two squared') };
  sq(scene, 2, 'three five seven eight', 'start at').forEach((t, k) => (hiAt[[2, 4, 6, 7][k]] = t));
  hiAt[9] = wf(scene, 2, 'starts at ten', 2);
  sq(scene, 3, 'one four six nine', 'start at').forEach((t, k) => (hiAt[[0, 3, 5, 8][k]] = t));
  const dimT = wf(scene, 3, 'leaves');
  const dimAt: Record<number, number> = {};
  [1, 2, 4, 6, 7, 9].forEach((c) => (dimAt[c] = dimT));
  const eqGreen = f >= wf(scene, 4, 'still two', 1);
  const digitAt = U20.map(() => -99);
  return (
    <Bg>
      <Block digitAt={digitAt} dimAt={dimAt} />
      {/* column outlines + pair sums */}
      {PAIR.map((p, c) => {
        const hi = hiAt[c] !== undefined && f >= hiAt[c];
        const dim = dimAt[c] !== undefined ? 1 - 0.68 * ease(f, dimAt[c], 10) : 1;
        return (
          <div key={c}>
            <div style={{ position: 'absolute', left: BX(c) - 80, top: 130, width: 160, height: 402, borderRadius: 26, border: `${hi ? 6 : 4}px ${hi ? 'solid' : 'dashed'} ${hi ? ACC : '#c4cad6'}`, boxSizing: 'border-box', opacity: ease(f, outAt(c), 10) * dim, background: hi ? 'rgba(123,97,255,0.06)' : undefined }} />
            {chipAt[c] !== undefined && <Chip x={BX(c)} y={600} start={chipAt[c]} color={p === 0 ? C.muted : ACC}>{p}</Chip>}
          </div>
        );
      })}
      {/* L1 */}
      <Vis a={l(1, 0.02)} b={l(2, 0)}>
        <Rw x={960} y={730} c gap={16}>
          <X tex="4 \;+" size={64} start={wf(scene, 1, 'ends in four', 2)} />
          <X tex="6" size={64} start={wf(scene, 1, 'ends in six', 2)} />
          <X tex="= 10" size={64} start={wf(scene, 1, 'make ten')} />
        </Rw>
      </Vis>
      {/* L4 */}
      <Vis a={l(4, 0.02)} b={wf(scene, 5, 'making tens', 0, -8)}>
        <Rw x={540} y={740} c gap={20}>
          <X tex="2 + 12 + 12 + 18 =" size={64} start={wf(scene, 4, 'those add')} />
          <Fx start={wf(scene, 4, 'forty four')}><Spot s="44" size={80} at={wf(scene, 4, 'ends in four', 2)} /></Fx>
        </Rw>
        <Rw x={1400} y={740} c gap={20}>
          <W size={48} color={C.muted} start={wf(scene, 4, 'so the answer')}>as before:</W>
          <X tex="4 + 8 =" size={64} start={wf(scene, 4, 'so the answer')} />
          <Fx start={wf(scene, 4, 'still two')}><Spot s="12" size={80} at={wf(scene, 4, 'still two', 1)} ring={eqGreen ? OK : ACC} color={eqGreen ? OK : ACC} /></Fx>
        </Rw>
      </Vis>
      <Chime at={lineEnd(scene, 4)} />
      {/* L5 */}
      <Card x={360} y={690} w={1200} start={wf(scene, 5, 'making tens')} color={ACC} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800 }}>
        Making tens = fewer slips
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const BY = 340;
  const bad = [
    { i: 2, at: l(0, 0.04) },
    { i: 4, at: l(1, 0.04) },
    { i: 3, at: l(2, 0.04) },
    { i: 0, at: l(5, 0.04) },
  ];
  const leftO = f < l(1, 0) ? 1 - 0.75 * ease(f, wf(scene, 0, 'stopped'), 10) : 0.25 + 0.75 * ease(f, l(1, 0), 10);
  const blocksO = 1 - 0.75 * ease(f, l(1, 0), 10);
  return (
    <Bg>
      <ChoiceRow y={150} size={48} starts={ChipsAt(-99)} bad={bad} />
      {/* L0, L1: the bar */}
      <Vis b={l(2, 0)}>
        <Bar start={-99} leftAt={-99} y={BY} blocksO={blocksO} leftO={leftO} />
      </Vis>
      <Vis a={wf(scene, 0, 'stopped')} b={l(1, 0)}>
        <Rw x={655} y={BY + 130} c><W size={56} color={ACC} start={wf(scene, 0, 'stopped')}>stops at 2020</W></Rw>
        <Tag x={1475} y={BY + 66} c start={wf(scene, 0, 'still count')} color={AMB} size={48}>4 left out!</Tag>
      </Vis>
      <Vis a={wf(scene, 1, 'leftovers')} b={l(2, 0)}>
        <Tag x={1475} y={BY + 66} c start={wf(scene, 1, 'leftovers')} color={AMB} size={48}>only these 4</Tag>
      </Vis>
      <Tag x={960} y={BY + 160} c start={wf(scene, 1, 'but')} end={l(2, 0)} size={52}>blocks end in 4, not 0</Tag>
      {/* L2 */}
      <Vis a={l(2, 0.03)} b={l(3, 0)}>
        <Vis a={wf(scene, 2, 'nine to the ninth')}><PTile x={560} y={450} tex="9^{9}" size={64} w={200} h={120} /><Slot x={560} y={600} size={90} spec={{ d: '1', at: wf(scene, 2, 'ended in one', 0), color: ERR }} /></Vis>
        <Vis a={wf(scene, 2, 'nineteen to the nineteenth')}><PTile x={1240} y={450} tex="19^{19}" size={64} w={240} h={120} /><Slot x={1240} y={600} size={90} spec={{ d: '1', at: wf(scene, 2, 'ended in one', 0, 6), color: ERR }} /></Vis>
        <Fx start={wf(scene, 2, 'ended in one', 0, 12)} style={{ position: 'absolute', left: 1330, top: 560 }}><MarkIcon ok={false} size={60} start={wf(scene, 2, 'ended in one', 0, 12)} /></Fx>
      </Vis>
      {/* L3 */}
      <Loop cx={470} cy={640} base="powers of 9" digits={['9', '1']} start={l(3, 0.03)} end={l(4, 0)} dotAt={[l(3, 0.03), l(3, 0.05)]} />
      <Tag x={760} y={520} start={wf(scene, 3, 'even')} end={l(4, 0)} size={52}>even power → 1</Tag>
      <Tag x={760} y={620} start={wf(scene, 3, 'only for', 1)} end={l(4, 0)} size={52}>odd power → 9</Tag>
      <Vis a={wf(scene, 3, 'each block')} b={l(4, 0)}>
        <Rw x={760} y={780} gap={20}>
          <W size={52} start={wf(scene, 3, 'each block')}>with 1s, one block:</W>
          <Fx start={wf(scene, 3, 'seventy eight')}><Strike at={wf(scene, 3, 'seventy eight', 1, 10)}><span style={{ fontSize: 64, fontWeight: 900, color: ERR }}>78</span></Strike></Fx>
        </Rw>
      </Vis>
      {/* L4 */}
      <Vis a={l(4, 0.03)} b={wf(scene, 5, 'very last', 0, -8)}>
        <Rw x={960} y={560} c><W size={52} color={C.muted} start={wf(scene, 4, 'blocks end in eight')}>blocks would end in 8</W></Rw>
        <WrongRow x={960} y={690} c at={wf(scene, 4, 'eight plus eight')} claim="ends in 6" claimAt={wf(scene, 4, 'sixteen six', 1)} strikeAt={wf(scene, 4, 'sixteen six', 1, 12)}>
          <Tex tex="8 + 8 = 16" size={72} />
        </WrongRow>
      </Vis>
      {/* L5 */}
      <Vis a={wf(scene, 5, 'very last')} b={l(6, 0)}>
        <PTile x={600} y={500} tex="2024^{2024}" size={60} w={420} h={130} />
        <Slot x={890} y={500} size={96} spec={{ d: '4', at: wf(scene, 5, 'ended in four', 2), color: ERR }} />
        <Tag x={970} y={460} start={wf(scene, 5, 'bottom number')} size={48}>just like its bottom number</Tag>
      </Vis>
      {/* L6 */}
      <Loop cx={400} cy={640} base="powers of 4" digits={['4', '6']} start={l(6, 0.03)} dotAt={[l(6, 0.03), l(6, 0.05)]} land={{ k: 1, at: wf(scene, 6, 'ends in six', 2) }} />
      <Tag x={760} y={510} start={wf(scene, 6, 'even')} size={52}>even → 6</Tag>
      <WrongRow x={760} y={660} at={wf(scene, 6, 'leftovers make')}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}><Tex tex="1 + 4 + 7 \;+" size={60} /><Tex tex="4" size={60} color={ERR} /><Tex tex="= 16" size={60} /></span>
      </WrongRow>
      <WrongRow x={760} y={770} at={wf(scene, 6, 'four plus six')} claim="ends in 0" claimAt={wf(scene, 6, 'ten zero', 1, -6)} strikeAt={wf(scene, 6, 'ten zero', 1, 8)}>
        <Tex tex="4 + 6 = 10" size={60} />
      </WrongRow>
    </Bg>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ start: number; mark?: number; x?: number; w?: number }> = ({ start, mark = 1e9, x = 160, w = 1600 }) => (
  <Card x={x} y={200} w={w} start={start} style={{ padding: '30px 40px' }}>
    <div style={{ fontSize: 52, fontWeight: 600 }}>What is the units digit of</div>
    <div style={{ marginTop: 20, textAlign: 'center' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
        <Tex tex="1^{1} + 2^{2} + \cdots +" size={66} />
        <Mark on={mark}><Tex tex="65^{65}" size={66} /></Mark>
        <Tex tex="?" size={66} />
      </span>
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VQ start={at(scene, 0, 0.02)} mark={wf(scene, 0, 'sixty five')} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VQ start={0} x={120} w={1180} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VBAR_Y = 300;
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const d5 = sq(scene, 2, 'one four seven six five', 'end in');
  const done = f >= wf(scene, 3, 'is five', 1);
  const oneOnly = ease(f, l(4, 0), 10);
  const g = wf(scene, 1, 'end in two', 2);
  return (
    <Bg>
      {/* the bar, to scale: 24 px per term */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 180 + 480 * k + 2, top: VBAR_Y - 55, width: 476, height: 110, borderRadius: 18, background: OK, opacity: k === 0 ? 1 : 1 - 0.7 * oneOnly, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>20</div>
        ))}
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 1620 + 24 * k, top: VBAR_Y - 55, width: 22, height: 110, borderRadius: 6, background: AMB }} />
        ))}
      </div>
      <Vis a={l(0, 0.04)}>
        <Brace x1={180} x2={1620} y={VBAR_Y + 66} start={wf(scene, 0, 'three blocks')} />
        <Rw x={900} y={VBAR_Y + 160} c gap={20}>
          <W size={56} color={ACC} start={wf(scene, 0, 'three blocks')}>3 blocks</W>
          <W size={56} color={ACC} start={wf(scene, 0, 'reach sixty', 1)}>→ 60</W>
        </Rw>
        <Tag x={1680} y={VBAR_Y + 105} c start={wf(scene, 0, 'five powers')} color={AMB} size={48}>5 powers</Tag>
      </Vis>
      {/* L1 */}
      <Vis a={l(1, 0.02)} b={wf(scene, 2, 'end in', 0, -8)}>
        <Rw x={900} y={600} c gap={20}>
          <X tex="3 \times 4 =" size={64} start={wf(scene, 1, 'three times four')} />
          <Fx start={wf(scene, 1, 'is twelve', 1)}><Spot s="12" size={84} at={g} /></Fx>
        </Rw>
      </Vis>
      {/* L2 */}
      <Vis a={wf(scene, 2, 'end in')} b={l(3, 0)}>
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k}>
            <PTile x={330 + 230 * k} y={560} tex={`${61 + k}^{${61 + k}}`} size={56} w={200} h={110} />
            <Slot x={330 + 230 * k} y={680} size={76} spec={{ d: String(U20[k]), at: d5[k] }} />
          </div>
        ))}
        <Rw x={1530} y={575} c><W size={48} color={C.muted} start={wf(scene, 2, 'twenty three')}>sum</W></Rw>
        <Rw x={1530} y={680} c gap={14}>
          <Fx start={wf(scene, 2, 'twenty three')}><Spot s="23" size={84} at={wf(scene, 2, 'so three', 1)} /></Fx>
        </Rw>
        <Rw x={790} y={790} c gap={0}><W size={48} color={AMB} start={wf(scene, 2, 'leftovers')}>the 5 leftovers: 61 to 65</W></Rw>
      </Vis>
      {/* L3 */}
      <Vis a={l(3, 0.02)} b={wf(scene, 4, 'that counts', 0, -8)}>
        <Rw x={960} y={650} c gap={20}>
          <X tex="2 + 3 =" size={64} start={wf(scene, 3, 'two plus three')} />
          <Fx start={wf(scene, 3, 'is five', 1)}><Spot s="5" size={92} at={wf(scene, 3, 'is five', 1, 4)} ring={done ? OK : ACC} color={done ? OK : ACC} /></Fx>
        </Rw>
        <Rw x={960} y={780} c><W size={60} color={OK} start={wf(scene, 3, 'is five', 1)}>units digit = 5</W></Rw>
      </Vis>
      <Chime at={lineEnd(scene, 3)} />
      {/* L4 */}
      <Vis a={l(4, 0.02)}>
        <WrongRow x={960} y={650} c at={wf(scene, 4, 'that counts')} claim="units digit 7" claimAt={wf(scene, 4, 'that counts')} strikeAt={wf(scene, 4, 'one block')}>
          <Tex tex="4 + 3 = 7" size={72} />
        </WrongRow>
        <Tag x={960} y={760} c start={wf(scene, 4, 'one block')} size={52}>1 block, not 3</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Card x={260} y={170} w={1400} start={l(0, 0.1)} color={ACC} style={{ textAlign: 'center', fontSize: 60, fontWeight: 800 }}>
          full blocks + short leftover
        </Card>
        <Vis a={wf(scene, 0, 'split')}>
          {[300, 520, 740, 1100].map((x) => (
            <div key={x} style={{ position: 'absolute', left: x, top: 420, width: 200, height: 110, borderRadius: 18, background: OK, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>block</div>
          ))}
          <div style={{ position: 'absolute', left: 960, top: 420, width: 120, height: 110, fontSize: 64, fontWeight: 900, color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⋯</div>
          <div style={{ position: 'absolute', left: 1320, top: 420, width: 300, height: 110, borderRadius: 18, background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>leftover</div>
        </Vis>
      </Vis>
      <Rulers y0={470} start={l(1, 0.04)} end={l(2, 0)} topAt={[l(1, 0.15), l(1, 0.3)]} botAt={[0, 1, 2, 3, 4].map((k) => l(1, 0.2 + 0.07 * k))} endAt={wf(scene, 1, 'twenty')} />
      <SignOff start={l(2, 0.1)} text="Keep that pencil moving!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-idea': Sol1Idea,
  'sol1-period': Sol1Period,
  'sol1-terms': Sol1Terms,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Ends in</span>, <span key="b" style={{ color: ERR }}>What?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <Tex tex="1^{1} + 2^{2} + \cdots +" size={54} />
      <Tex tex="2024^{2024}" size={100} />
      <div style={{ marginTop: 26, display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 80, fontWeight: 900, color: C.muted, marginRight: 6 }}>=</span>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{ width: 56, height: 84, borderRadius: 14, background: '#d4d9e4', filter: 'blur(3px)' }} />
        ))}
        <div style={{ width: 84, height: 112, borderRadius: 18, border: `7px dashed ${ACC}`, color: ACC, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(123,97,255,0.08)' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);
