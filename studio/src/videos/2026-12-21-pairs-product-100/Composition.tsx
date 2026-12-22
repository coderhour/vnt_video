import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-21-pairs-product-100';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TWO = C.violet; // twos are purple coins
const FIVE = C.primary; // fives are teal coins
const THREE = C.amber; // threes (variant)
const BLUE = C.blue;
const AMBER = C.amber;
const COL: Record<number, string> = { 2: TWO, 5: FIVE, 3: THREE };
const CHOICES = ['245', '250', '255', '260', '520'];
const T = String.raw;
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;
const GREEN_D = '#0f7a37';

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: number }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out, center,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const pos: React.CSSProperties = center === undefined ? { left: x } : { left: 0, width: center * 2, display: 'flex', justifyContent: 'center' };
  if (center !== undefined) pos.left = x - center;
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform, ...pos }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; out?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 44, w, center, out, weight = 900, children,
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

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; radius?: number; out?: number; dim?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, radius = 22, out, dim, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10)) * (dim === undefined ? 1 : fadeTo(f, dim, 0.3, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `5px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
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
const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number; out?: number }> = ({ kind, x, y, start, size = 72, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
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

/** A round coin: purple 2, teal 5, amber 3, or grey. Inline (not absolutely positioned). */
const Coin: React.FC<{ n: number | string; size?: number; start?: number; color?: string }> = ({ n, size = 56, start, color }) => {
  const f = useCurrentFrame();
  const s = start === undefined ? 1 : pop(f, start);
  return (
    <span style={{ display: 'inline-flex', width: size, height: size, borderRadius: '50%', background: color ?? COL[Number(n)] ?? C.muted, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }}>
      {n}
    </span>
  );
};

/**
 * The factor rack: one slot per prime factor of the target (100 = 2×2×5×5). A product works when its numbers' coins
 * fill every slot. `fill[i]` = frame when slot i gets its coin (null = empty).
 */
const Rack: React.FC<{
  x: number; y: number; parts?: number[]; fill?: (number | null)[]; slot?: number; label?: boolean;
  start?: number; out?: number; flash?: { from: number; idx: number[] }; lit?: { from: number; n: number };
}> = ({ x, y, parts = [2, 2, 5, 5], fill = [], slot = 110, label = true, start = -100, out, flash, lit }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 12));
  if (o <= 0) return null;
  const gap = 16;
  const prod = parts.reduce((a, b) => a * b, 1);
  const lab = `${prod}=${parts.map((p) => tc(COL[p], String(p))).join('\\times')}`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {label && (
        <div style={{ position: 'absolute', left: 0, top: -slot * 0.78, whiteSpace: 'nowrap' }}>
          <Tex tex={lab} size={Math.max(48, slot * 0.46)} />
        </div>
      )}
      <div style={{ display: 'flex', gap }}>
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
const Strip: React.FC<{ x: number; y: number; nums: number[]; w: number; gap: number; size: number; start: number; lit?: { set: number[]; from: number; color: string }[]; out?: number }> = ({
  x, y, nums, w, gap, size, start, lit = [], out,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {nums.map((n) => {
        const g = lit.find((l) => l.set.includes(n) && f >= l.from);
        return (
          <div key={n} style={{ width: w, height: w, borderRadius: 14, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, background: g ? g.color : C.card, color: g ? '#fff' : C.ink, border: `3px solid ${g ? g.color : C.line}`, transform: g ? `scale(${1 + 0.08 * (1 - ease(f, g.from, 8))})` : undefined }}>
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
      How many pairs <Tex tex="(a,b)" size={t} /> with <Tex tex={T`1\le a<b\le100`} size={t} /> have <Tex tex={T`a\times b`} size={t} /> divisible by <Tex tex="100" size={t} />?
    </div>
  );
};

const VariantCard: React.FC<{ start: number; x?: number; y?: number; w?: number; size?: number }> = ({ start, x = 100, y = 170, w = 1700, size = 54 }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: `5px solid ${THREE}`, ...fadeUp(f, start) }}>
      Now <Tex tex={T`1\le a<b\le36`} size={t} />. How many pairs have <Tex tex={T`a\times b`} size={t} /> divisible by <Tex tex="36" size={t} />?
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

const NumCard: React.FC<{ x: number; y: number; letter: string; color: string; start: number; w?: number; h?: number }> = ({ x, y, letter, color, start, w = 300, h = 150 }) => (
  <Box x={x} y={y} w={w} h={h} start={start} border={color} radius={30}>
    <span style={{ fontSize: 96, color }}>{letter}</span>
    <span style={{ fontSize: 52, color: C.muted }}>1 – 100</span>
  </Box>
);

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <NumCard x={130} y={170} letter="a" color={BLUE} start={-100} />
      <NumCard x={470} y={170} letter="b" color={AMBER} start={-100} />
      <Eq x={880} y={190} start={-100} size={84} tex={T`a\times b\div100\,?`} />
      <div style={{ position: 'absolute', left: 130, top: 400, fontSize: 230, fontWeight: 900, color: C.red, lineHeight: 1, ...fadeUp(f, 4) }}>260</div>
      <Mk kind="no" x={780} y={500} start={at(scene, 0, 0.35)} size={130} />
      <Rack x={1150} y={480} fill={[]} start={at(scene, 1, 0.2)} />
    </>
  );
};

// ---------- Scene: question / name / try ----------

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={100} y={160} w={1700} size={52} start={at(scene, 0, 0)} />
    <ChoiceRow x={110} y={560} size={56} start={(i) => (i < 3 ? at(scene, 2, 0.12 + i * 0.25) : at(scene, 3, 0.12 + (i - 3) * 0.4))} />
  </>
);

const NameScene: SceneComponent = () => (
  <>
    <QuestionCard x={100} y={160} w={1700} size={52} start={-100} />
    <ChoiceRow x={110} y={560} size={56} start={() => -100} />
  </>
);

const PauseScene = (seconds: number): SceneComponent => ({ scene }) => (
  <>
    <QuestionCard x={60} y={150} w={1330} size={40} start={-100} />
    <ChoiceRow x={60} y={470} size={46} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const sw3 = at(scene, 3, 0);
  const sw2 = at(scene, 2, 0);
  return (
    <>
      <Tag x={110} y={160} start={at(scene, 0, 0.15)} size={60} color={BLUE}>a &lt; b</Tag>
      <Tag x={380} y={160} start={at(scene, 0, 0.35)} size={52}>→ different numbers, each pair counts once</Tag>
      <Rack x={110} y={440} start={at(scene, 1, 0.15)} out={sw3} fill={[at(scene, 2, 0.25), at(scene, 2, 0.35), at(scene, 2, 0.55), at(scene, 2, 0.7)]} />
      <Rack x={110} y={440} start={sw3} label={false} fill={[at(scene, 3, 0.25), null, at(scene, 3, 0.4), at(scene, 3, 0.55)]} flash={{ from: at(scene, 3, 0.7), idx: [1] }} />
      <Out at={sw3}>
        <Eq x={760} y={340} start={sw2 + 8} size={70} tex={T`20\times5=100`} />
        <Eq x={760} y={450} start={at(scene, 2, 0.3)} size={52} tex={`(${tc(TWO, '2')}\\times${tc(TWO, '2')}\\times${tc(FIVE, '5')})\\times${tc(FIVE, '5')}`} />
        <Mk kind="ok" x={1620} y={380} start={at(scene, 2, 0.8)} />
      </Out>
      <Eq x={760} y={340} start={sw3 + 8} size={70} tex={T`10\times15=150`} />
      <Eq x={760} y={450} start={at(scene, 3, 0.3)} size={52} tex={`(${tc(TWO, '2')}\\times${tc(FIVE, '5')})\\times(${tc('#9aa1b0', '3')}\\times${tc(FIVE, '5')})`} />
      <Tag x={760} y={560} start={at(scene, 3, 0.65)} size={42} color={C.red}>one purple slot stays empty</Tag>
      <Mk kind="no" x={1700} y={380} start={at(scene, 3, 0.8)} />
    </>
  );
};

// ---------- Scene: Solution 1, case 1 ----------

const Case1: SceneComponent = ({ scene }) => {
  const odd = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  const one2 = [2, 6, 10, 14, 18];
  return (
    <>
      <Out at={at(scene, 1, 0)}>
        <Rack x={700} y={400} fill={[null, null, null, null]} start={at(scene, 0, 0.1)} lit={{ from: at(scene, 0, 0.5), n: 5 }} />
      </Out>
      <Box x={110} y={150} w={840} h={110} start={at(scene, 1, 0.2)} border={FIVE} bg={C.card}>
        <span style={{ fontSize: 40, color: FIVE }}>Case 1</span>
        <span style={{ fontSize: 38 }}>both multiples of 5</span>
      </Box>
      <Box x={980} y={150} w={840} h={110} start={at(scene, 1, 0.55)} border={C.muted} bg={C.card} out={at(scene, 2, 0.2)}>
        <span style={{ fontSize: 40, color: C.muted }}>Case 2</span>
        <span style={{ fontSize: 38 }}>only one multiple of 5</span>
      </Box>
      <Out at={at(scene, 4, 0)}>
        <Eq x={110} y={310} start={at(scene, 2, 0.45)} size={64} tex={`a=${tc(FIVE, '5')}x,\\;\\;b=${tc(FIVE, '5')}y`} />
        <Eq x={110} y={430} start={at(scene, 3, 0.45)} size={64} tex={`ab=${tc(FIVE, '25')}xy`} />
        <Eq x={1000} y={316} start={at(scene, 3, 0.1)} size={56} tex={T`1\le x<y\le20`} />
        <Tag x={780} y={440} start={at(scene, 3, 0.7)} size={46}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>xy needs two <Coin n={2} size={52} /><Coin n={2} size={52} />s</span>
        </Tag>
      </Out>
      <Eq x={110} y={300} start={at(scene, 4, 0.2)} size={62} tex={T`20\times19\div2=190`} />
      <Tag x={900} y={314} start={at(scene, 4, 0.6)} size={42} color={C.muted}>all pairs x &lt; y</Tag>
      <Strip x={80} y={410} nums={range(20).map((i) => i + 1)} w={82} gap={6} size={38} start={at(scene, 5, 0.02)} lit={[{ set: odd, from: at(scene, 5, 0.1), color: C.red }, { set: one2, from: at(scene, 6, 0.4), color: AMBER }]} />
      <Tag x={110} y={530} start={at(scene, 5, 0.3)} size={42} color={C.red}>both odd: fails</Tag>
      <Eq x={940} y={520} start={at(scene, 5, 0.55)} size={58} tex={T`10\times9\div2=45`} />
      <Tag x={110} y={620} start={at(scene, 6, 0.55)} size={38} color={GREEN_D} w={800}>one odd, one with exactly one 2: fails</Tag>
      <Eq x={940} y={620} start={at(scene, 7, 0.5)} size={58} tex={T`10\times5=50`} />
      <Eq x={110} y={715} start={at(scene, 8, 0.45)} size={66} color={GREEN_D} tex={T`190-45-50=95`} />
    </>
  );
};

// ---------- Scene: Solution 1, case 2 ----------

const Case2: SceneComponent = ({ scene }) => {
  const cols = [330, 760, 1190, 1620];
  const chips = ['25', '50', '75', '100'];
  const cStart = [0.1, 0.3, 0.5, 0.7];
  return (
    <>
      <Rack x={700} y={400} start={at(scene, 0, 0.1)} out={at(scene, 1, 0)} lit={{ from: at(scene, 0, 0.5), n: 5 }} fill={[]} />
      <Tag x={960} y={150} start={at(scene, 0, 0.3)} center w={1500} size={52} out={at(scene, 1, 0)}>one number brings both fives</Tag>
      {chips.map((c, i) => (
        <Box key={c} x={cols[i] - 150} y={250} w={300} h={170} start={at(scene, 1, cStart[i])} border={FIVE} radius={26}>
          <div style={{ textAlign: 'center', lineHeight: 1 }}>
            <div style={{ fontSize: 76, fontWeight: 900 }}>{c}</div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}><Coin n={5} size={46} /><Coin n={5} size={46} /></div>
          </div>
        </Box>
      ))}
      <Out at={at(scene, 3, 0)}>
        <Tag x={960} y={450} start={at(scene, 2, 0.15)} center w={1500} size={46}>its partner is not a multiple of 5</Tag>
        <Eq x={960} center={400} y={545} start={at(scene, 2, 0.6)} size={64} tex={T`100-20=80`} />
      </Out>
      {[0, 2].map((i) => (
        <Tag key={i} x={cols[i]} y={450} start={at(scene, 3, 0.15 + i * 0.1)} center w={400} size={38} color={TWO}>odd: partner is a multiple of 4</Tag>
      ))}
      {[0, 2].map((i) => (
        <Eq key={i} x={cols[i]} center={200} y={560} start={at(scene, 4, 0.2 + i * 0.1)} size={52} tex={T`25-5=20`} />
      ))}
      <Tag x={cols[1]} y={450} start={at(scene, 5, 0.1)} center w={400} size={38} color={TWO}>one 2: partner must be even</Tag>
      <Eq x={cols[1]} center={200} y={560} start={at(scene, 5, 0.5)} size={52} tex={T`50-10=40`} />
      <Tag x={cols[3]} y={450} start={at(scene, 6, 0.1)} center w={400} size={38} color={GREEN_D}>already has every factor</Tag>
      <Eq x={cols[3]} center={200} y={560} start={at(scene, 6, 0.5)} size={52} tex={T`\text{all }80`} />
      <Eq x={960} center={600} y={690} start={at(scene, 7, 0.1)} size={66} out={at(scene, 8, 0.55)} tex={T`20+20+40+80=160`} />
      <Eq x={960} center={600} y={690} start={at(scene, 8, 0.6)} size={78} color={GREEN_D} tex={T`95+160=255`} />
      <ChoiceRow x={330} y={130} size={50} start={() => at(scene, 8, 0.45)} glow={{ i: 2, from: at(scene, 8, 0.7) }} />
      <Sfx start={at(scene, 8, 0.88)} />
    </>
  );
};

// ---------- Scene: Solution 2, count partners ----------

const Partners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    ['40\\times1=40', '20\\times2=40', '20\\times4=80'],
    ['8\\times5=40', '4\\times10=40', '4\\times20=80'],
    ['2\\times25=50', '1\\times50=50', '1\\times100=100'],
  ];
  const X0 = 520;
  const CW = 410;
  const Y0 = 210;
  const RH = 160;
  const tbl = at(scene, 3, 0);
  const cellStart = (r: number, c: number) => {
    if (r === 0 && c === 0) return at(scene, 4, 0.55);
    if (r === 0 && c === 2) return at(scene, 5, 0.65);
    const k = r * 3 + c; // sweep the rest in during line 6
    return at(scene, 6, 0.02 + k * 0.045);
  };
  const glowAt = at(scene, 6, 0.62);
  const sweep = (c: number) => (c === 0 ? 'no twos' : c === 1 ? 'one 2' : 'two 2s');
  return (
    <>
      <Out at={tbl}>
        <Tag x={960} y={150} start={at(scene, 0, 0.2)} center w={1700} size={52}>count each number's partners</Tag>
        <Rack x={110} y={310} parts={[2, 2, 5, 5]} fill={[at(scene, 1, 0.3), null, at(scene, 1, 0.4), null]} flash={{ from: at(scene, 1, 0.55), idx: [1, 3] }} start={at(scene, 1, 0.1)} label={false} slot={96} />
        <Eq x={700} y={310} start={at(scene, 1, 0.1)} size={60} tex={`30=${tc(TWO, '2')}\\times3\\times${tc(FIVE, '5')}`} />
        <Tag x={700} y={410} start={at(scene, 1, 0.4)} size={42} w={1100} color={C.red}>missing one 2 and one 5</Tag>
        <Eq x={110} y={560} start={at(scene, 2, 0.1)} size={56} tex={`${tc(TWO, '2')}\\times${tc(FIVE, '5')}=10:\\;\\text{partners are multiples of }10`} />
        <div style={{ position: 'absolute', left: 110, top: 665, display: 'flex', gap: 10 }}>
          {range(10).map((i) => (
            <div key={i} style={{ ...fadeUp(f, at(scene, 2, 0.35 + i * 0.045), 8), width: 150, height: 90, borderRadius: 16, background: C.card, border: `4px solid ${i === 0 ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, boxSizing: 'border-box' }}>
              {(i + 1) * 10}
            </div>
          ))}
        </div>
      </Out>
      {/* the 3x3 table: twos across, fives down */}
      {[0, 1, 2].map((c) => (
        <div key={c} style={{ position: 'absolute', left: X0 + c * CW, top: Y0 - 80, width: CW - 20, textAlign: 'center', fontSize: 40, fontWeight: 900, ...fadeUp(f, tbl + 4 + c * 4) }}>
          <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            {range(c).map((k) => <Coin key={k} n={2} size={44} />)}
            <span style={{ marginLeft: 6 }}>{sweep(c)}</span>
          </span>
        </div>
      ))}
      {[0, 1, 2].map((r) => (
        <div key={r} style={{ position: 'absolute', left: 60, top: Y0 + r * RH, width: X0 - 80, height: RH - 20, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6, fontSize: 40, fontWeight: 900, ...fadeUp(f, tbl + 8 + r * 4) }}>
          {range(r).map((k) => <Coin key={k} n={5} size={44} />)}
          <span style={{ marginLeft: 8 }}>{r === 0 ? 'no fives' : r === 1 ? 'one 5' : 'two 5s'}</span>
        </div>
      ))}
      {rows.map((row, r) =>
        row.map((tex, c) => {
          const s = cellStart(r, c);
          const isGlow = r === 1 && c === 1;
          const g = isGlow ? ease(f, glowAt, 10) : 0;
          return (
            <div key={`${r}${c}`}>
              <div style={{ position: 'absolute', left: X0 + c * CW, top: Y0 + r * RH, width: CW - 20, height: RH - 20, borderRadius: 22, boxSizing: 'border-box', background: g > 0 ? 'rgba(33,196,93,0.14)' : C.card, border: `${g > 0 ? 6 : 4}px solid ${g > 0 ? C.green : C.line}`, boxShadow: g > 0 ? '0 0 28px rgba(33,196,93,0.5)' : '0 4px 12px rgba(30,40,80,0.05)', opacity: ease(f, tbl + 6 + (r + c) * 3, 10) }} />
              <Eq x={X0 + c * CW + (CW - 20) / 2} center={(CW - 20) / 2} y={Y0 + r * RH + 40} start={s} size={48} tex={tex} />
            </div>
          );
        }),
      )}
      <Tag x={X0 + 700} y={Y0 + 3 * RH + 38} start={glowAt + 4} w={560} size={40} color={GREEN_D}>30, 10, 70, 90 live in the green cell</Tag>
      <Eq x={X0 + 40} y={Y0 + 3 * RH + 20} start={at(scene, 6, 0.85)} size={72} color={GREEN_D} tex={T`\text{total}=520`} />
    </>
  );
};

// ---------- Scene: Solution 2, fix the double counting ----------

const Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tens = range(10).map((i) => (i + 1) * 10);
  return (
    <>
      <Out at={at(scene, 2, 0)}>
        <Eq x={110} y={170} start={at(scene, 0, 0.1)} size={64} tex={T`(30,10)\;\&\;(10,30)`} />
        <Tag x={1000} y={178} start={at(scene, 0, 0.5)} size={46} color={C.red}>one pair, counted twice</Tag>
        <Eq x={110} y={320} start={at(scene, 1, 0.15)} size={64} tex={T`(10,10)`} />
        <Tag x={560} y={328} start={at(scene, 1, 0.5)} size={46} color={C.red}>a number paired with itself</Tag>
      </Out>
      <Out at={at(scene, 3, 0)}>
        <Rack x={110} y={400} parts={[2, 5, 2, 5]} slot={110} label={false} start={at(scene, 2, 0.1)} fill={[at(scene, 2, 0.4), at(scene, 2, 0.5), at(scene, 2, 0.65), at(scene, 2, 0.75)]} />
        <Eq x={760} y={380} start={at(scene, 2, 0.1)} size={70} tex={T`n\times n`} />
        <Tag x={760} y={500} start={at(scene, 2, 0.6)} size={44} w={1000}>n needs a <Coin n={2} size={50} /> and a <Coin n={5} size={50} /></Tag>
      </Out>
      <Strip x={90} y={270} nums={tens} w={150} gap={12} size={52} start={at(scene, 3, 0.1)} lit={[{ set: tens, from: at(scene, 3, 0.35), color: C.red }]} out={at(scene, 5, 0)} />
      <Tag x={960} y={440} start={at(scene, 3, 0.7)} center w={1400} size={54} color={C.red} out={at(scene, 5, 0)}>10 self-pairs</Tag>
      <Eq x={960} center={500} y={540} start={at(scene, 4, 0.2)} size={70} out={at(scene, 5, 0)} tex={T`520-10=510`} />
      <Eq x={960} center={500} y={650} start={at(scene, 4, 0.6)} size={78} color={GREEN_D} out={at(scene, 5, 0)} tex={T`510\div2=255`} />
      <Box x={260} y={260} w={1400} h={300} start={at(scene, 5, 0.1)} border={FIVE} radius={32}>
        <div style={{ textAlign: 'center', padding: '0 40px' }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: FIVE }}>Count partners,</div>
          <div style={{ fontSize: 52, fontWeight: 800, marginTop: 14, opacity: ease(f, at(scene, 5, 0.4), 10) }}>then fix the order and the doubles</div>
        </div>
      </Box>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Row: React.FC<{ y: number; letter: string; val: string; start: number }> = ({ y, letter, val, start }) => (
    <div style={{ position: 'absolute', left: 90, top: y, display: 'flex', alignItems: 'center', gap: 14, background: C.card, border: `3px solid ${C.line}`, borderRadius: 18, padding: '8px 22px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <span style={{ color: C.muted, fontSize: 36 }}>{letter}</span>{val}
    </div>
  );
  return (
    <>
      <Row y={145} letter="E" val="520" start={at(scene, 0, 0.05)} />
      <Eq x={430} y={150} start={at(scene, 0, 0.3)} size={60} tex={T`520=2\times255+10`} />
      <Tag x={1250} y={160} start={at(scene, 0, 0.55)} size={38} color={C.muted}>partner total</Tag>
      <Row y={300} letter="D" val="260" start={at(scene, 1, 0.05)} />
      <Eq x={430} y={305} start={at(scene, 1, 0.3)} size={60} tex={T`520\div2=260`} />
      <Mk kind="no" x={960} y={335} start={at(scene, 1, 0.65)} size={64} />
      <Eq x={1030} y={305} start={at(scene, 2, 0.5)} size={56} color={GREEN_D} tex={T`(520-10)\div2=255`} />
      <Row y={455} letter="B" val="250" start={at(scene, 3, 0.05)} />
      <Eq x={430} y={460} start={at(scene, 3, 0.3)} size={60} tex={T`520\div2-10=250`} />
      <Mk kind="no" x={1130} y={490} start={at(scene, 3, 0.65)} size={64} />
      <Row y={610} letter="A" val="245" start={at(scene, 4, 0.05)} />
      <Eq x={430} y={615} start={at(scene, 4, 0.3)} size={60} tex={T`(520-10)\div2-10=245`} />
      <Mk kind="no" x={1350} y={645} start={at(scene, 4, 0.65)} size={64} />
    </>
  );
};

// ---------- Scene: variant ----------

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={at(scene, 0, 0.05)} />
    <Rack x={110} y={580} parts={[2, 2, 3, 3]} start={at(scene, 1, 0.5)} fill={[]} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} x={60} y={150} w={1330} size={44} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-sol ----------

const VariantSol: SceneComponent = ({ scene }) => {
  const cols = [330, 760, 1190, 1620];
  const chips = ['9', '18', '27', '36'];
  const part = ['6', '12', '6', '24'];
  return (
    <>
      <Out at={at(scene, 3, 0)}>
        <Rack x={110} y={230} parts={[2, 2, 3, 3]} slot={96} start={at(scene, 0, 0.1)} fill={[]} label={false} />
        <Eq x={700} y={230} start={at(scene, 0, 0.2)} size={64} tex={`36=${tc(TWO, '2')}\\times${tc(TWO, '2')}\\times${tc(THREE, '3')}\\times${tc(THREE, '3')}`} />
        <Eq x={110} y={380} start={at(scene, 1, 0.15)} size={62} tex={`a=${tc(THREE, '3')}x,\\;\\;b=${tc(THREE, '3')}y`} />
        <Eq x={880} y={386} start={at(scene, 1, 0.45)} size={56} tex={T`x<y\le12`} />
        <Tag x={1250} y={392} start={at(scene, 1, 0.7)} size={40} w={600}>xy needs two 2s</Tag>
        <Eq x={110} y={500} start={at(scene, 2, 0.1)} size={54} tex={T`12\times11\div2=66`} />
        <Eq x={110} y={590} start={at(scene, 2, 0.35)} size={54} tex={T`15=6\times5\div2`} />
        <Eq x={760} y={590} start={at(scene, 2, 0.55)} size={54} tex={T`18=6\times3`} />
        <Eq x={110} y={690} start={at(scene, 2, 0.8)} size={66} color={GREEN_D} tex={T`66-15-18=33`} />
      </Out>
      {chips.map((c, i) => (
        <Box key={c} x={cols[i] - 150} y={160} w={300} h={170} start={at(scene, 3, 0.12 + i * 0.12)} border={THREE} radius={26}>
          <div style={{ textAlign: 'center', lineHeight: 1 }}>
            <div style={{ fontSize: 76, fontWeight: 900 }}>{c}</div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}><Coin n={3} size={46} /><Coin n={3} size={46} /></div>
          </div>
        </Box>
      ))}
      <Tag x={960} y={360} start={at(scene, 3, 0.5)} center w={1700} size={44} out={at(scene, 4, 0)}>partners are not multiples of 3: 24 numbers</Tag>
      {chips.map((c, i) => (
        <Eq key={c} x={cols[i]} center={150} y={420} start={at(scene, 4, 0.1 + i * 0.14)} size={72} color={GREEN_D} tex={part[i]} />
      ))}
      {['9-3=6', '18-6=12', '9-3=6', '\\text{all }24'].map((t, i) => (
        <Eq key={i} x={cols[i]} center={200} y={508} start={at(scene, 4, 0.3 + i * 0.14)} size={44} tex={t} />
      ))}
      <Eq x={960} center={600} y={610} start={at(scene, 4, 0.7)} size={66} out={at(scene, 5, 0)} tex={T`6+12+6+24=48`} />
      <Eq x={960} center={600} y={610} start={at(scene, 5, 0.25)} size={80} color={GREEN_D} tex={T`33+48=81`} />
      <Answer x={1560} y={660} value="81" start={at(scene, 5, 0.88)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tag x={960} y={170} start={at(scene, 0, 0.3)} center w={1700} size={110} color={GREEN_D}>255 pairs</Tag>
      <Rack x={716} y={340} start={at(scene, 0, 0.5)} fill={[at(scene, 0, 0.6), at(scene, 0, 0.68), at(scene, 0, 0.76), at(scene, 0, 0.84)]} label={false} />
      <Box x={170} y={510} w={1580} h={290} start={at(scene, 1, 0.1)} border={FIVE} bg={C.card} radius={32}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '0 40px' }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: FIVE }}>Split the target into prime pieces</div>
          <div style={{ fontSize: 46, opacity: ease(f, at(scene, 1, 0.4), 10) }}>Count who brings each piece</div>
          <div style={{ fontSize: 46, opacity: ease(f, at(scene, 1, 0.7), 10) }}>Fix order and doubles last</div>
        </div>
      </Box>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: NameScene,
  asked: Asked,
  try1: PauseScene(5),
  'sol1-case1': Case1,
  'sol1-case2': Case2,
  'sol2-partners': Partners,
  'sol2-fix': Fix,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-21-pairs-product-100-thumb`): the a / b cards, a×b ÷ 100 and the empty 2-2-5-5 rack. No answer.
export const Thumb: React.FC = () => {
  const card = (letter: string, color: string) => (
    <div style={{ width: 250, height: 130, borderRadius: 26, background: '#fff', border: `6px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>
      <span style={{ fontSize: 84, color }}>{letter}</span>
      <span style={{ fontSize: 44, color: C.muted }}>1–100</span>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="n" style={{ color: C.red }}>260?</span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        <div style={{ display: 'flex', gap: 24 }}>{card('a', BLUE)}{card('b', AMBER)}</div>
        <div style={{ marginTop: 18 }}><Tex tex={T`a\times b\div100`} size={92} /></div>
        <div style={{ marginTop: 28, display: 'flex', gap: 14 }}>
          {[2, 2, 5, 5].map((p, i) => (
            <div key={i} style={{ width: 118, height: 118, borderRadius: 26, boxSizing: 'border-box', border: `6px dashed ${COL[p]}99`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: `${COL[p]}66` }}>{p}</div>
          ))}
        </div>
      </div>
    </ThumbFrame>
  );
};
