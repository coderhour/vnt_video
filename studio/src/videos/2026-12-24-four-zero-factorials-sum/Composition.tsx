import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-zero-factorials-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GRN = C.primary; // works
const VIO = C.violet; // fives, cards, variant
const RED = C.red; // fails, traps
const BLU = C.blue; // twos
const GT = 'rgba(12, 194, 129, 0.16)';
const RT = 'rgba(239, 67, 67, 0.12)';
const CHOICES = [90, 100, 110, 114, 120];
const FIVE = [20, 21, 22, 23, 24];

// ---------- timing ----------

const words = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if it isn't spoken there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = words(s, i);
  const toks = phrase.split(/[ -]/);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++)
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- helpers ----------

/** Visible from `a` to `b`; the exit starts at `b`, so the next picture cross-fades in and the stage never goes blank. */
const Fade: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : fadeTo(f, b, 0, 10));
  return o <= 0.001 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Pieces on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Parts: React.FC<{ x?: number; y: number; center?: boolean; size?: number; gap?: number; parts: [React.ReactNode, number, string?][] }> = ({ x = 0, y, center, size = 72, gap = 18, parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, right: center ? 0 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', alignItems: 'center', gap, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900 }}>
      {parts.map(([t, s, color = C.ink], i) => (
        <span key={i} style={{ color, ...fadeUp(f, s, 10) }}>{typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}</span>
      ))}
    </div>
  );
};

const Tag: React.FC<{ x?: number; y: number; start: number; color?: string; center?: boolean; size?: number; children: React.ReactNode }> = ({ x = 0, y, start, color = C.muted, center, size = 52, children }) => (
  <Parts x={x} y={y} center={center} size={size} parts={[[<span key="t">{children}</span>, start, color]]} />
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; border: string; children: React.ReactNode }> = ({ x, y, w, h, start, border, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${border}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; label: React.ReactNode; start?: number; fill?: string; ink?: string; border?: string; size?: number; dashed?: boolean }> = ({ x, y, w = 130, h = 104, label, start = 0, fill = C.card, ink = C.ink, border = 'transparent', size = 56, dashed }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${border}`, boxShadow: dashed ? 'none' : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: ink, ...fadeUp(f, start, 10) }}>
      {label}
    </div>
  );
};

/** A coin marked 5 that drops in at `start`. */
const Coin: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 80 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - (1 - Math.min(1, pop(f, start))) * 60, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: VIO, color: '#fff', border: '4px solid rgba(255,255,255,0.7)', boxShadow: '0 4px 10px rgba(30,40,80,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, opacity: ease(f, start, 4) }}>
      5
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; size?: number; start: number }> = ({ x, y, size = 80, start }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) }} width={size} height={size} viewBox="0 0 70 70">
      <path d="M10 10 L60 60 M60 10 L10 60" stroke={RED} strokeWidth={11} strokeLinecap="round" />
    </svg>
  );
};

/** A red line drawn through the words of a wrong idea. */
const Struck: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '52%', height: 8, borderRadius: 4, width: `calc(${ease(f, on, 14) * 100}% + ${ease(f, on, 14) * 12}px)`, background: RED }} />
    </span>
  );
};

/** Choice chips; chip i is outlined for a moment while it is read out at `say(i)`. */
const Chips: React.FC<{ say?: (i: number) => number }> = ({ say }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 430, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const t = say ? (f - say(i)) / 26 : -1;
        const p = t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0;
        return (
          <div key={c} style={{ background: C.card, borderRadius: 20, padding: '8px 26px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${1 + 0.07 * p})`, outline: p > 0.01 ? `${6 * p}px solid ${VIO}` : 'none', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ zeros: number; define?: number; sum?: number; exact?: number }> = ({ zeros, define = 1e6, sum = 1e6, exact = 1e6 }) => (
  <div style={{ position: 'absolute', left: 100, top: 130, width: 1270, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '12px 44px', fontSize: 52, fontWeight: 600, lineHeight: 1.3, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    {zeros === 4 && <div>Here <Mark on={define}><Tex tex={T`n!`} size={56} /> means <Tex tex={T`1\cdot2\cdot3\cdots n`} size={56} /></Mark>.</div>}
    <div>What is the <Mark on={sum}>sum</Mark> of all positive integers <Tex tex="n" size={56} /></div>
    <div>such that <Tex tex={T`n!`} size={56} /> ends in <Mark on={exact}>exactly {zeros} zeros</Mark>?</div>
  </div>
);

/** n! = ???0000: the last digits, `zeros` of them 0. */
const Tail: React.FC<{ y: number; zeros: number; start: number; zeroAt: number }> = ({ y, zeros, start, zeroAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Parts x={110} y={y + 4} size={92} parts={[[T`n!=`, start]]} />
      {range(3 + zeros).map((i) => (
        <Tile key={i} x={350 + i * 94} y={y} w={86} h={124} size={76} label={i < 3 ? '?' : 0} start={i < 3 ? start : zeroAt + (i - 3) * 4} fill={i < 3 ? '#e6e8ef' : GRN} ink={i < 3 ? C.muted : '#fff'} />
      ))}
      <div style={{ position: 'absolute', left: 350 + 3 * 94, top: y + 136, width: zeros * 94 - 8, height: 10, borderRadius: 5, background: GRN, opacity: ease(f, zeroAt + 16, 8) }} />
    </>
  );
};

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, wf(scene, 0, 'one number'), 30);
  const Plus = (x: number) => <Tag x={x} y={372} start={0} color={C.ink} size={90}>+</Tag>;
  return (
    <>
      <Tag x={190} y={360} start={0} color={C.muted} size={90}>…</Tag>
      {Plus(310)}
      {range(3).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: 0, transformOrigin: `${490 + i * 270}px 430px`, transform: i === 1 ? `translateY(${drop * 300}px) rotate(${drop * 28}deg)` : undefined, opacity: i === 1 ? 1 - drop * 0.45 : 1 }}>
          <Tile x={410 + i * 270} y={350} w={160} h={160} label="?" size={104} fill={i === 1 && drop > 0 ? RT : C.card} ink={i === 1 && drop > 0 ? RED : VIO} />
        </div>
      ))}
      {Plus(600)}
      {Plus(870)}
      {Plus(1140)}
      <Tile x={680} y={350} w={160} h={160} label="" dashed fill="transparent" border={C.muted} start={wf(scene, 0, 'here')} />
      <Tag x={1230} y={360} start={0} color={C.muted} size={90}>…</Tag>
      <Tag x={1350} y={372} start={0} color={C.ink} size={90}>=</Tag>
      <Tile x={1450} y={340} w={270} h={180} label="sum" size={90} border={f >= wf(scene, 0, 'wrong') ? RED : VIO} />
      <Cross x={1510} y={550} size={150} start={wf(scene, 0, 'wrong')} />
    </>
  );
};

// ---------- question, asked, pauses ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const said = ['ninety', 'one hundred', 'one hundred ten', 'one hundred fourteen', 'one hundred twenty'];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, 0, 12) }}>
      <QCard zeros={4} define={wf(scene, 1, 'n')} sum={wf(scene, 2, 'sum')} exact={wf(scene, 3, 'exactly')} />
      <Chips say={(i) => wf(scene, 4, said[i])} />
      <Tail y={600} zeros={4} start={wf(scene, 3, 'n factorial')} zeroAt={wf(scene, 3, 'four')} />
    </div>
  );
};

const AskedFig: React.FC<{ t?: number[] }> = ({ t = range(6).map(() => -20) }) => (
  <>
    <Parts x={130} y={555} size={96} parts={[[T`6!`, t[0]], [T`=72{\color{#0cc281}0}`, t[1]], [<span key="z" style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 56, marginLeft: 40 }}>1 zero</span>, t[2]]]} />
    <Parts x={130} y={725} size={56} parts={[
      [<span key="a">every <Tex tex="n" size={60} /> with 4 zeros</span>, t[3], VIO],
      [<span key="b">→ add the <Tex tex="n" size={60} />,</span>, t[4], GRN],
      [<span key="c">not the <Tex tex="n!" size={60} /></span>, t[5], RED],
    ]} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard zeros={4} />
    <Chips />
    <AskedFig t={[wf(scene, 0, 'six factorial'), wf(scene, 0, 'seven hundred twenty'), wf(scene, 0, 'one zero'), wf(scene, 1, 'every n'), wf(scene, 1, 'add'), wf(scene, 1, 'not')]} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard zeros={4} />
    <Chips />
    <AskedFig />
    <Countdown scene={scene} seconds={5} x={1625} y={480} tick={TICK} />
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, 0, 12) }}>
      <QCard zeros={8} sum={wf(scene, 0, 'sum')} exact={wf(scene, 1, 'exactly')} />
      <Tail y={480} zeros={8} start={wf(scene, 1, 'n factorial')} zeroAt={wf(scene, 1, 'eight')} />
    </div>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard zeros={8} />
    <Tail y={480} zeros={8} start={-40} zeroAt={-60} />
    <Countdown scene={scene} seconds={5} x={1625} y={480} tick={TICK} />
  </>
);

// ---------- Scene: sol1-fives ----------

const Fives: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const row = (y: number, every: number, color: string, tint: string, on: number) => range(10).map((i) => {
    const n = i + 1;
    const hit = n % every === 0;
    return (
      <div key={`${every}-${n}`}>
        <Tile x={560 + i * 124} y={y} w={112} label={n} ink={C.muted} start={at(scene, 1)} />
        {hit && <Tile x={560 + i * 124} y={y} w={112} label={n} start={on + n * 2} fill={tint} ink={color} border={color} />}
      </div>
    );
  });
  return (
    <>
      <Fade b={at(scene, 1)}>
        <Tile x={470} y={300} w={150} h={190} label="0" size={130} fill={GRN} ink="#fff" start={w(0, 'zero')} />
        <Parts x={670} y={320} size={110} parts={[[T`\leftarrow10`, w(0, 'ten')], [T`=2\times{\color{#7b61ff}5}`, w(0, 'ten', 1)]]} />
        <Tag center y={580} start={w(0, 'a ten')}>a zero at the end comes from a ten</Tag>
      </Fade>
      <Fade a={at(scene, 1)} b={w(2, 'five')}>
        <Tag x={110} y={267} start={w(1, 'even')} color={BLU}>even numbers</Tag>
        {row(250, 2, BLU, 'rgba(60,131,246,0.14)', w(1, 'even'))}
        <Tag x={110} y={467} start={w(1, 'multiples')} color={VIO}>multiples of 5</Tag>
        {row(450, 5, VIO, C.violetSoft, w(1, 'multiples'))}
        <Tag center y={650} start={w(1, 'there')} color={BLU} size={60}>plenty of twos</Tag>
      </Fade>
      <Fade a={w(2, 'five')}>
        <Coin x={610} y={260} size={190} start={w(2, 'five')} />
        <Parts x={850} y={280} size={110} parts={[[T`\to`, w(2, 'makes')]]} />
        <Tile x={1060} y={250} w={170} h={210} label="0" size={150} fill={GRN} ink="#fff" start={w(2, 'one zero')} />
        <Parts center y={590} size={60} parts={[[<span key="a">number of fives</span>, w(2, 'count'), VIO], ['=', w(2, 'counted')], [<span key="b">number of zeros</span>, w(2, 'counted'), GRN]]} />
      </Fade>
    </>
  );
};

// ---------- Scene: sol1-grow ----------

const Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const X = (n: number) => 100 + ((n - 1) % 5) * 146;
  const Y = (n: number) => 145 + Math.floor((n - 1) / 5) * 136;
  const five: Record<number, number> = { 5: w(1, 'five'), 10: w(1, 'ten'), 15: w(1, 'fifteen'), 20: w(1, 'twenty'), 25: w(4, 'twenty five') };
  const from = (n: number) => (n < 5 ? w(0, 'one number') + n * 8
    : n in five ? five[n]
    : n < 20 ? five[Math.ceil(n / 5) * 5] - 26 + (n % 5) * 5
    : w(3, ['twenty one', 'twenty two', 'twenty three', 'twenty four'][n - 21]));
  const coins = [5, 10, 15, 20].map((n) => five[n] + 12);
  const jump = w(5, 'six');
  const hits = [...coins, jump];
  const bump = Math.max(0, ...hits.filter((t) => f >= t));
  const count = coins.filter((t) => f >= t).length + (f >= jump ? 2 : 0);
  const firstOn = f >= w(2, 'twenty');
  const s = 1 + (bump ? 0.14 * Math.max(0, 1 - (f - bump) / 12) : 0);
  return (
    <>
      {range(25).map((i) => {
        const n = i + 1;
        const four = (n === 20 && firstOn) || (n > 20 && n < 25);
        return <Tile key={n} x={X(n)} y={Y(n)} label={n} start={from(n)} fill={four ? GT : n % 5 === 0 ? C.violetSoft : C.card} border={four ? GRN : n % 5 === 0 ? VIO : 'transparent'} ink={four ? GRN : n % 5 === 0 ? VIO : C.muted} />;
      })}
      {coins.map((t, i) => <Coin key={i} x={840} y={Y(i * 5 + 5) + 12} start={t} />)}
      <Coin x={840} y={Y(25) + 12} start={w(4, 'two fives')} />
      <Coin x={932} y={Y(25) + 12} start={w(4, 'two fives') + 8} />
      <div style={{ position: 'absolute', left: 1210, top: 150, width: 500, height: 320, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${GRN}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', textAlign: 'center', ...fadeUp(f, 0) }}>
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, marginTop: 20 }}>zeros at the end</div>
        <div style={{ fontSize: 180, fontWeight: 900, color: GRN, lineHeight: 1.1, transform: `scale(${s})` }}>{count}</div>
      </div>
      <Fade a={w(0, 'up to four')} b={at(scene, 1)}><Tag x={1120} y={550} start={0}>1 to 4: no five yet</Tag></Fade>
      <Fade a={w(1, 'five')} b={at(scene, 2)}><Tag x={1120} y={550} start={0} color={VIO}>each multiple of 5: +1</Tag></Fade>
      <Fade a={w(2, 'twenty')} b={at(scene, 3)}>
        <Parts x={1120} y={540} size={64} parts={[[T`20!`, 0, GRN], [<span key="a" style={{ fontSize: 52 }}>is the first with 4 zeros</span>, w(2, 'first'), GRN]]} />
      </Fade>
      <Fade a={w(3, 'bring')} b={w(4, 'twenty five')}>
        <Tag x={1120} y={530} start={0} color={GRN}>21 to 24: no new five</Tag>
        <Tag x={1120} y={620} start={w(3, 'stays')} color={GRN}>the count stays at 4</Tag>
      </Fade>
      <Fade a={w(4, 'five', 1)}>
        <Parts x={1120} y={530} size={76} parts={[[T`25=5\times5`, 0, VIO]]} />
        <Tag x={1120} y={640} start={w(4, 'two fives')} color={VIO}>two fives at once!</Tag>
        <Tag x={1120} y={740} start={w(5, 'never')}>it never goes back down</Tag>
      </Fade>
    </>
  );
};

// ---------- Scene: sol1-sum ----------

const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const says = ['twenty', 'twenty one', 'twenty two', 'twenty three', 'twenty four'].map((p) => w(0, p));
  const mid = w(2, 'twenty two');
  const X = (i: number) => 330 + i * 230; // left edge of tile i, 180 wide
  const outer = ease(f, w(1, 'twenty plus'), 24);
  const inner = ease(f, w(1, 'twenty one'), 24);
  const said = w(3, 'one hundred ten');
  const badge = pop(f, w(3, 'choice c'));
  const pair = (i: number) => (i === 0 || i === 4 ? [w(1, 'twenty plus'), BLU, 'rgba(60,131,246,0.14)'] : i === 2 ? [mid, GRN, GT] : [w(1, 'twenty one'), VIO, C.violetSoft]) as [number, string, string];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} fill="none" strokeWidth={8} strokeLinecap="round">
        <path d={`M${X(0) + 90} 288 C ${X(0) + 90} 188, ${X(4) + 90} 188, ${X(4) + 90} 288`} stroke={BLU} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - outer} opacity={outer > 0 ? 1 : 0} />
        <path d={`M${X(1) + 90} 432 C ${X(1) + 90} 510, ${X(3) + 90} 510, ${X(3) + 90} 432`} stroke={VIO} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - inner} opacity={inner > 0 ? 1 : 0} />
      </svg>
      {FIVE.map((n, i) => {
        const [on, color, tint] = pair(i);
        return <Tile key={n} x={X(i)} y={300} w={180} h={120} size={76} label={n} start={says[i]} fill={f >= on ? tint : C.card} ink={f >= on ? color : C.ink} border={f >= on ? color : 'transparent'} />;
      })}
      <Parts x={0} center y={118} size={64} parts={[[T`20+24`, w(1, 'twenty plus'), BLU], [T`=44`, w(1, 'forty four'), BLU]]} />
      <Parts x={0} center y={492} size={64} parts={[[T`21+23`, w(1, 'twenty one'), VIO], [T`=44`, w(1, 'forty four', 1), VIO]]} />
      <Parts x={330} y={600} size={68} parts={[[T`44`, w(2, 'forty four')], [T`+\ 44`, w(2, 'plus')], [T`=88`, w(2, 'eighty eight')]]} />
      <Parts x={330} y={700} size={76} parts={[[T`88`, w(2, 'add')], [T`+\ 22`, mid], [T`=`, w(2, 'sum is')], [f >= said ? '110' : '?', f >= said ? said - 10 : w(2, 'sum is'), f >= said ? GRN : C.ink]]} />
      <Confetti x={1420} y={695} start={w(3, 'choice c')} seed={7} />
      {badge > 0 && <div style={{ position: 'absolute', left: 1310, top: 590, width: 210, height: 210, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${badge})` }}>C</div>}
      <Sequence from={lineEnd(scene, 3)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ---------- Scene: sol2 ----------

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L = (i: number) => at(scene, i);
  // levelling: [bar, level] of each block above 20 that moves -> its new [bar, level], start delay (one after another)
  const move: Record<string, [number, number, number]> = { '3-2': [1, 1, 0], '4-3': [0, 0, 10], '4-2': [0, 1, 20] };
  const go = w(3, 'average');
  const bx = (b: number) => 180 + b * 200;
  const by = (l: number) => 525 - 60 * (l + 1);
  const even = f >= w(3, 'twenty two');
  return (
    <>
      <Fade b={L(3)}>
        <Parts x={110} y={150} size={76} parts={[[T`n\div5`, w(0, 'divide'), VIO], [<span key="r" style={{ fontSize: 56 }}>, round down</span>, w(0, 'round'), VIO], [<span key="m" style={{ fontSize: 56 }}>= how many multiples of 5</span>, w(0, 'counts')]]} />
        <Tag x={110} y={290} start={w(1, 'below')}>below 25: each multiple of 5 brings one five</Tag>
        {FIVE.map((n, i) => (
          <Tile key={n} x={110 + i * 170} y={430} w={156} h={120} size={64} label={n} start={i === 4 ? w(1, 'twenty four') : w(1, 'from twenty') + i * 6} fill={GT} ink={GRN} border={GRN} />
        ))}
        <Tag x={410} y={580} start={w(1, 'twenty four')} color={GRN}>4 zeros</Tag>
        <Card x={1030} y={430} w={560} h={120} start={w(2, 'twenty five')} border={RED}><span style={{ color: RED, fontSize: 60 }}>25, 26, 27, …</span></Card>
        <Tag x={1050} y={580} start={w(2, 'at least')} color={RED}>at least 6 fives</Tag>
        <Cross x={1630} y={435} size={110} start={w(2, 'six')} />
      </Fade>
      <Fade a={L(3)} b={L(5)}>
        {FIVE.map((n, b) => (
          <div key={n}>
            <Tile x={bx(b)} y={530} w={160} h={110} size={56} label="20" fill="#e6e8ef" ink={C.muted} start={L(3)} />
            {range(b).map((l) => {
              const to = move[`${b}-${l}`] ?? [b, l, 0];
              // up, across, down: a straight or arched path clips the neighbour stack
              const s = go + to[2];
              const x = bx(b) + (bx(to[0]) - bx(b)) * ease(f, s + 6, 14);
              const y = to[0] === b ? by(l) : by(l) + (by(b) - by(l)) * ease(f, s, 8) + (by(to[1]) - by(b)) * ease(f, s + 18, 12);
              return <div key={l} style={{ position: 'absolute', left: x, top: y, width: 160, height: 55, boxSizing: 'border-box', borderRadius: 12, background: GRN, color: '#fff', fontSize: 48, lineHeight: '52px', fontWeight: 900, textAlign: 'center', ...fadeUp(f, L(3)), transform: undefined }}>+1</div>;
            })}
            {(f < go || even) && <Tag x={bx(b) + 44} y={(even ? by(1) : by(b - 1)) - 82} start={even ? w(3, 'twenty two') - 6 : L(3)} color={even ? GRN : C.ink} size={64}>{even ? 22 : n}</Tag>}
          </div>
        ))}
        <Tag x={1260} y={330} start={w(3, 'average')} color={GRN} size={60}>average</Tag>
        <Parts x={1260} y={420} size={60} parts={[[<span key="a">= the middle</span>, w(3, 'middle'), GRN]]} />
        <Parts x={180} y={715} size={88} gap={0} parts={[[T`5`, w(4, 'five')], [T`{}\times22`, w(4, 'times')], [T`{}=110`, w(4, 'one hundred ten'), GRN]]} />
      </Fade>
      <Fade a={L(5)}>
        <Card x={260} y={210} w={1400} h={150} start={L(5)} border={VIO}>
          <span style={{ color: VIO, fontSize: 60 }}>When?</span>
          <span style={{ opacity: ease(f, w(5, 'n is big'), 8), fontSize: 60 }}><Tex tex="n" size={66} /> is big</span>
        </Card>
        <Tag x={260} y={480} start={w(5, 'past')} size={60} color={C.ink}>past 24: count the extra fives, too</Tag>
        <Parts x={260} y={620} size={84} parts={[[T`25=5\times5`, w(5, 'extra'), VIO]]} />
        <Coin x={760} y={615} size={110} start={w(5, 'extra') + 6} />
        <Coin x={890} y={615} size={110} start={w(5, 'fives')} />
      </Fade>
    </>
  );
};

// ---------- Scene: traps ----------

const Head: React.FC<{ x?: number; y: number; letter: string; start: number }> = ({ x = 110, y, letter, start }) => (
  <Card x={x} y={y} w={300} h={110} start={start} border={RED}>
    <span style={{ color: C.muted, fontSize: 48 }}>{letter}</span><span style={{ color: RED, fontSize: 60 }}>{CHOICES['ABCDE'.indexOf(letter)]}</span>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L = (i: number) => at(scene, i);
  const out = w(0, 'left out');
  const back = w(1, 'twenty');
  const lit = (n: number): string | null => {
    if (f >= L(4)) return n === 22 && f >= w(4, 'middle') ? GRN : null;
    if (f >= L(3)) return n === 24 && f >= w(3, 'last') ? RED : null;
    if (f >= L(2)) return n === 20 && f >= w(2, 'first') ? RED : null;
    return n === 20 && f >= back ? GRN : null;
  };
  const NX = (v: number) => 360 + (v - 110) * 240;
  return (
    <>
      <Fade b={L(5)}>
        {FIVE.map((n, i) => {
          const c = lit(n);
          const gone = n === 20 && f >= out && f < back;
          return <Tile key={n} x={480 + i * 200} y={150} w={170} h={120} size={68} label={n} dashed={gone} fill={gone ? 'transparent' : c === GRN ? GT : c === RED ? RT : C.card} ink={gone ? '#b9bfcc' : c ?? C.ink} border={gone ? RED : c ?? 'transparent'} />;
        })}
      </Fade>
      <Fade b={L(2)}>
        <Head y={400} letter="A" start={w(0, 'choice a')} />
        <Tag x={480} y={418} start={out} color={RED}>20 left out</Tag>
        <Parts x={480} y={530} size={72} parts={[[T`21+22+23+24`, w(0, 'added')], [T`=90`, w(0, 'twenty four')]]} />
        <Coin x={480} y={680} size={96} start={w(1, 'fourth')} />
        <Tag x={610} y={692} start={w(1, 'fourth')} color={GRN}>20 brings the fourth five: keep it</Tag>
      </Fade>
      <Fade a={L(2)} b={L(5)}>
        <Head y={370} letter="B" start={L(2)} />
        <Parts x={480} y={378} size={72} parts={[[T`5\times20=100`, w(2, 'twenty')]]} />
        <Tag x={1010} y={390} start={w(2, 'first')} color={RED}><Struck on={w(4, 'not')}>5 times the first</Struck></Tag>
        <Head y={530} letter="E" start={L(3)} />
        <Parts x={480} y={538} size={72} parts={[[T`5\times24=120`, w(3, 'twenty four')]]} />
        <Tag x={1010} y={550} start={w(3, 'last')} color={RED}><Struck on={w(4, 'not')}>5 times the last</Struck></Tag>
        <Tag x={480} y={710} start={w(4, 'average')} color={GRN} size={60}>average = the middle number</Tag>
      </Fade>
      <Fade a={L(5)} b={w(6, 'find')}>
        <Head y={170} letter="D" start={L(5)} />
        <Tag x={480} y={190} start={w(5, 'our sum')} color={GRN} size={58}>our sum = 5 × the middle number</Tag>
        <div style={{ position: 'absolute', left: NX(110), top: 496, width: NX(115) - NX(110), height: 8, borderRadius: 4, background: C.muted, ...fadeUp(f, L(5) + 6) }} />
        {range(6).map((i) => {
          const v = 110 + i;
          const m = i % 5 === 0;
          const c = m ? GRN : v === 114 ? RED : C.muted;
          return (
            <div key={v} style={fadeUp(f, m ? w(5, 'multiple') : L(5) + 10)}>
              <div style={{ position: 'absolute', left: NX(v) - 14, top: 486, width: 28, height: 28, borderRadius: '50%', background: c }} />
              <Tag x={NX(v) - 48} y={530} start={0} color={c} size={58}>{v}</Tag>
              {m && <Parts x={NX(v) - 82} y={620} size={60} parts={[[T`5\times${22 + i / 5}`, 0, GRN]]} />}
            </div>
          );
        })}
        <Cross x={NX(114) - 45} y={370} size={90} start={w(5, "can't")} />
        <Tag center y={740} start={w(5, 'a multiple')} color={GRN}>so it must be a multiple of 5</Tag>
      </Fade>
      <Fade a={w(6, 'find')}>
        {FIVE.map((n, i) => {
          const on = (n === 20 && f >= w(6, 'first')) || (n === 24 && f >= w(6, 'last'));
          return <Tile key={n} x={360 + i * 246} y={270} w={210} h={150} size={88} label={n} fill={on ? GT : C.card} ink={on ? GRN : C.muted} border={on ? GRN : 'transparent'} />;
        })}
        <Tag x={410} y={450} start={w(6, 'first')} color={GRN} size={60}>first</Tag>
        <Tag x={1400} y={450} start={w(6, 'last')} color={GRN} size={60}>last</Tag>
        <Card x={560} y={610} w={800} h={140} start={w(6, 'include')} border={GRN}><span style={{ color: GRN, fontSize: 60 }}>include them both</span></Card>
      </Fade>
    </>
  );
};

// ---------- Scene: variant-answer ----------

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  // n, number of fives, x, tile frame, count frame
  const cols: [number, number, number, number, number][] = [
    [25, 6, 280, w(0, 'twenty five'), w(0, 'six')],
    [30, 7, 500, w(0, 'thirty'), w(0, 'seventh')],
    [35, 8, 720, w(0, 'thirty five'), w(0, 'eighth')],
    ...range(4).map((i): [number, number, number, number, number] => [36 + i, 8, 895 + i * 175, i === 3 ? w(1, 'thirty nine') : w(1, 'thirty six') + i * 8, w(1, 'no five')]),
    [40, 9, 1595, w(1, 'forty'), w(1, 'ninth')],
  ];
  const band = w(2, 'thirty five');
  const mid = w(2, 'thirty seven');
  const said = w(4, 'one hundred eighty five');
  return (
    <>
      <Tag x={130} y={175} start={0} size={64}><Tex tex="n" size={72} /></Tag>
      <Tag x={90} y={318} start={0} color={VIO}>fives</Tag>
      {cols.map(([n, c, x, a, b]) => {
        const ok = n >= 35 && n <= 39 && f >= band;
        const m = n === 37 && f >= mid;
        return (
          <div key={n}>
            <Tile x={x} y={160} w={155} h={120} size={68} label={n} start={a} fill={m ? GRN : ok ? GT : C.card} ink={m ? '#fff' : ok ? GRN : n % 5 ? C.muted : VIO} border={ok ? GRN : n % 5 ? 'transparent' : VIO} />
            <Tag x={x + 58} y={305} start={b} color={n % 5 ? C.muted : VIO} size={68}>{c}</Tag>
          </div>
        );
      })}
      <Tag x={446} y={180} start={w(0, 'thirty')} size={60}>…</Tag>
      <Tag x={666} y={180} start={w(0, 'thirty five')} size={60}>…</Tag>
      <div style={{ position: 'absolute', left: 720, top: 420, width: 855, height: 16, borderRadius: 8, background: GRN, opacity: ease(f, band, 10) }} />
      <Tag x={1015} y={450} start={w(2, 'five numbers')} color={GRN}>5 numbers</Tag>
      <Parts center y={600} size={120} gap={0} parts={[[T`5`, w(3, 'five')], [T`{}\times37`, w(3, 'times')], [T`{}={}`, w(3, 'is')], [f >= said ? '185' : '?', f >= said ? said - 10 : w(3, 'is'), f >= said ? GRN : C.ink]]} />
      <Sequence from={lineEnd(scene, 4)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const X = (n: number) => 130 + n * 58;
  const Y = (z: number) => 720 - z * 80;
  const z = (n: number) => Math.floor(n / 5) + Math.floor(n / 25);
  const a = w(1, 'starts');
  const b = w(1, 'ends');
  const every = w(1, 'every');
  const goes = w(0, 'goes up');
  return (
    <>
      <Fade b={at(scene, 2) + 4}>
        <Tag x={130} y={150} start={w(0, 'the zero count')} color={GRN} size={56}>the zero count goes up only at multiples of 5</Tag>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, fontFamily: 'inherit' }}>
          <line x1={X(0)} x2={X(30)} y1={Y(0) + 34} y2={Y(0) + 34} stroke={C.muted} strokeWidth={5} opacity={ease(f, 4, 10)} />
          {range(29).map((i) => {
            const n = i + 1;
            const four = FIVE.includes(n);
            const on = four && f >= (n === 20 ? a : n === 24 ? b : every);
            return <circle key={n} cx={X(n)} cy={Y(z(n))} r={on ? 24 : 17} fill={on ? GRN : n % 5 === 0 ? VIO : '#b9bfcc'} opacity={ease(f, 6 + n * 2, 8)} />;
          })}
          {[5, 10, 15, 20, 25].map((n) => (
            <g key={n} opacity={ease(f, goes, 10)}>
              <line x1={X(n)} x2={X(n)} y1={Y(z(n)) + 30} y2={Y(z(n - 1)) + 8} stroke={VIO} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" />
              <text x={X(n)} y={Y(0) + 96} fontSize={52} fontWeight={900} textAnchor="middle" fill={VIO}>{n}</text>
            </g>
          ))}
        </svg>
        <Tag x={X(29) - 14} y={Y(0) + 26} start={4}><Tex tex="n" size={64} /></Tag>
        <Tag x={X(20) - 110} y={Y(4) - 100} start={a} color={GRN}>first</Tag>
        <Tag x={X(24) - 30} y={Y(4) + 34} start={b} color={GRN}>last</Tag>
      </Fade>
      <SignOff start={at(scene, 2)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-fives': Fives,
  'sol1-grow': Grow,
  'sol1-sum': Sum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four end zeros and a sum of unknowns; no n, no count of n, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Catch', 'them', <span key="t" style={{ color: RED }}>all</span>]}>
    <div style={{ width: 640, fontWeight: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Tex tex={T`n!=`} size={80} />
        {['…', 0, 0, 0, 0].map((d, i) => (
          <div key={i} style={{ flexShrink: 0, width: i ? 80 : 100, height: 130, borderRadius: 16, background: i ? GRN : '#e6e8ef', color: i ? '#fff' : C.muted, fontSize: 88, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 90, fontSize: 92, color: VIO }}>
        {['?', '+', '?', '+', '…'].map((d, i) => (d === '?' ? <div key={i} style={{ width: 130, height: 140, borderRadius: 20, background: C.card, border: `7px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div> : <span key={i} style={{ color: C.ink }}>{d}</span>))}
      </div>
    </div>
  </ThumbFrame>
);
