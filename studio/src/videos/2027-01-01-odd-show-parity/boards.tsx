import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { COLOR, FortyThree } from './cast';

// What the studio screen shows during each line: viewBox 820 × 450. `n` = frames of the line, `f` = frames since it started.
type P = { f: number; n: number; mouth: number };
const W = '#fff', G = '#4be3a8', R = '#ff6b6b', Y = '#ffd24a', DIM = '#a79fd0';
const T: React.FC<{ x: number; y: number; s: number; c?: string; o?: number; a?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, s, c = W, o = 1, a = 'middle', children }) => (
  <text x={x} y={y} fontSize={s} fill={c} opacity={o} textAnchor={a} fontWeight={900} fontFamily={NUNITO}>{children}</text>
);
const Card: React.FC<{ x: number; y: number; t: string; c?: string; w?: number; p?: number }> = ({ x, y, t, c = W, w = 120, p = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${p})`}><rect x={-w / 2} y={-62} width={w} height={124} rx={20} fill="#352a6b" stroke={c} strokeWidth={6} /><T x={0} y={27} s={78} c={c}>{t}</T></g>
);
const Cross: React.FC<{ x: number; y: number; r: number; p: number }> = ({ x, y, r, p }) => (
  <g transform={`translate(${x} ${y})`} stroke={R} strokeWidth={11} strokeLinecap="round" opacity={p > 0 ? 1 : 0}>
    <line x1={-r} y1={-r} x2={-r + 2 * r * Math.min(1, p * 2)} y2={-r + 2 * r * Math.min(1, p * 2)} /><line x1={r} y1={-r} x2={r - 2 * r * Math.max(0, p * 2 - 1)} y2={-r + 2 * r * Math.max(0, p * 2 - 1)} />
  </g>
);

const Sum: React.FC<{ parts: [string, string?][]; total: string; y?: number; title?: string; p?: number }> = ({ parts, total, y = 245, title, p = 1 }) => {
  const step = parts.length > 2 ? 185 : 215, w = step * parts.length + 130, x0 = 410 - w / 2 + 60;
  return (
    <>
      {title && <T x={410} y={Math.min(92, y - 92)} s={48} c={DIM}>{title}</T>}
      {parts.map(([t, c], i) => <g key={i}><Card x={x0 + step * i} y={y} t={t} c={c} p={p} /><T x={x0 + step * (i + 0.5)} y={y + 24} s={70}>{i < parts.length - 1 ? '+' : '='}</T></g>)}
      <T x={x0 + step * parts.length} y={y + 29} s={86} c={Y}>{total}</T>
    </>
  );
};

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
const Lineup: React.FC<P & { count?: boolean }> = ({ f, count }) => (
  <>
    <T x={410} y={80} s={46} c={DIM}>{count ? 'Primes under 45: 14' : 'Primes under 45'}</T>
    {PRIMES.map((q, i) => {
      const p = count ? 1 : pop(f, 6 + i * 3);
      return <g key={q} transform={`translate(${92 + (i % 7) * 106} ${190 + Math.floor(i / 7) * 130}) scale(${p})`}><rect x={-46} y={-50} width={92} height={100} rx={14} fill="#352a6b" stroke={DIM} strokeWidth={4} /><T x={0} y={17} s={50}>{q}</T></g>;
    })}
  </>
);

/** Seven and five as pairs of dots, one left over each; the leftovers slide together. */
const Dots: React.FC<P & { still?: boolean }> = ({ f, n, still }) => {
  const join = still ? 1 : ease(f, n * 0.68, 24), glow = still ? 1 : ease(f, n * 0.3, 10);
  const group = (x0: number, pairs: number, c: string) => range(pairs * 2).map((i) => <circle key={i} cx={x0 + Math.floor(i / 2) * 58} cy={200 + (i % 2) * 58} r={21} fill={c} />);
  return (
    <>
      <T x={185} y={125} s={52} c={COLOR.TWO}>odd</T><T x={635} y={125} s={52} c={COLOR.FORTYTHREE}>odd</T><T x={410} y={245} s={74}>+</T>
      {group(100, 3, COLOR.TWO)}{group(606, 2, COLOR.FORTYTHREE)}
      <circle cx={274 + join * 107} cy={200 + join * 130} r={21} fill={COLOR.TWO} stroke={Y} strokeWidth={glow * 8} />
      <circle cx={722 - join * 283} cy={200 + join * 130} r={21} fill={COLOR.FORTYTHREE} stroke={Y} strokeWidth={glow * 8} />
      <T x={410} y={420} s={54} c={G} o={join}>all paired up: even</T>
    </>
  );
};

const Halves: React.FC<P> = ({ f, n }) => {
  const p = ease(f, n * 0.1, 18);
  return (
    <>
      <T x={410} y={120} s={96} c={COLOR.ZERO}>0</T>
      {[-1, 1].map((k) => <g key={k} opacity={p}><line x1={410 + k * 30} y1={140} x2={410 + k * 130} y2={190} stroke={DIM} strokeWidth={6} /><T x={410 + k * 160} y={265} s={84} c={COLOR.ZERO}>0</T></g>)}
      <T x={410} y={335} s={42} c={DIM} o={ease(f, n * 0.45, 10)}>two equal halves, 0 left over</T>
      <T x={410} y={415} s={60} c={G} o={ease(f, n * 0.78, 8)}>even ✓</T>
    </>
  );
};

/** Two's suspects: crossed out as soon as it turns out who divides them. */
const Suspects: React.FC<P & { shown: number; out: number; fresh?: 'shown' | 'out' }> = ({ f, n, shown, out, fresh }) => (
  <>
    <T x={410} y={78} s={50} c={DIM}>Other even suspects</T>
    {[['4', '2 × 2'], ['6', '2 × 3'], ['1,000,000', '2 × 500,000']].slice(0, shown).map(([t, by], i) => {
      const inn = fresh === 'shown' && i === shown - 1 ? pop(f, n * 0.15) : 1;
      const x = i < out ? (fresh === 'out' && i === out - 1 ? ease(f, 3, 12) : 1) : 0;
      return <g key={t} transform={`translate(0 ${165 + i * 112})`} opacity={inn}><T x={60} y={22} s={66} a="start">{t}</T><line x1={46} x2={46 + (t.length > 1 ? 330 : 66) * x} y1={2} y2={2} stroke={R} strokeWidth={10} strokeLinecap="round" opacity={x > 0 ? 1 : 0} /><T x={760} y={20} s={54} c={COLOR.TWO} a="end" o={x}>{`= ${by}`}</T></g>;
    })}
  </>
);

const OnlyTwo: React.FC<P> = ({ f }) => (
  <>
    <T x={410} y={82} s={50} c={DIM}>Even primes</T><g transform={`translate(410 360) scale(${pop(f, 2) * 0.82})`}><T x={0} y={0} s={330} c={COLOR.TWO}>2</T></g>
    <T x={410} y={430} s={44} c={G} o={ease(f, 16, 8)}>That's the whole list.</T>
  </>
);

const Call: React.FC<P & { mood: 'happy' | 'fear' | 'surprised' | 'calm' }> = ({ f, mouth, mood }) => (
  <>
    <rect width={820} height={450} fill="#123a5c" /><g transform="translate(410 415) scale(0.95)"><FortyThree mood={mood} mouth={mouth} /></g>
    <rect x={24} y={22} width={250} height={54} rx={27} fill="#0009" /><circle cx={54} cy={49} r={10} fill={f % 30 < 18 ? '#ff4d4d' : '#803030'} /><T x={78} y={63} s={34} a="start">video call</T>
  </>
);

const Check43: React.FC<P & { done?: boolean }> = ({ f, n, done }) => {
  const k = (t: number) => (done ? 1 : ease(f, n * t, 8));
  return (
    <>
      <T x={410} y={84} s={58} c={COLOR.FORTYTHREE}>Is 43 prime?</T>
      {[['43 = 2 × 21 + 1', 0.13], ['43 = 3 × 14 + 1', 0.22], ['43 = 5 × 8 + 3', 0.3]].map(([t, at], i) => <T key={i} x={70} y={165 + i * 66} s={50} a="start" o={k(at as number)}>{t}</T>)}
      <T x={600} y={225} s={46} c={Y} o={k(0.48)}>7 × 7 = 49</T><T x={600} y={280} s={40} c={Y} o={k(0.6)}>too big, stop</T>
      <T x={410} y={410} s={70} c={G} o={k(0.84)}>43 is prime ✓</T>
    </>
  );
};

const News: React.FC<P> = ({ f, n }) => (
  <>
    <rect width={820} height={450} fill="#b3202a" /><rect y={290} width={820} height={100} fill="#fff" />
    <T x={410} y={130} s={84}>BREAKING</T><T x={410} y={220} s={50} c="#ffd9dc">a second account</T>
    <g opacity={ease(f, n * 0.62, 8)}><T x={410} y={360} s={56} c="#b3202a">It only roasts Two!</T></g>
  </>
);

const Q31: React.FC<P & { ask?: boolean; timer?: number }> = ({ f, n, ask, timer }) => (
  <>
    <Sum parts={[['?'], ['?'], ['?']]} total="31" y={215} title="3 different primes" p={ask ? 1 : pop(f, 4)} />
    <T x={timer === undefined ? 410 : 340} y={385} s={66} c={COLOR.TWO} o={ask ? 1 : ease(f, n * 0.72, 10)}>Is 2 one of them?</T>
    {timer !== undefined && <g transform="translate(690 362)"><circle r={50} fill="none" stroke="#4b3d8f" strokeWidth={12} /><circle r={50} fill="none" stroke={Y} strokeWidth={12} strokeDasharray={314} strokeDashoffset={314 * (timer / 150)} transform="rotate(-90)" /><T x={0} y={19} s={54}>{Math.max(1, 5 - Math.floor(timer / 30))}</T></g>}
  </>
);

const Try2: React.FC<P & { stage: 0 | 1 | 2 | 3 }> = ({ f, n, stage }) => (
  <>
    <Sum parts={[['2', COLOR.TWO], [stage ? '2' : '?', stage ? COLOR.TWO : undefined], ['?']]} total="31" y={170} title={stage > 1 ? undefined : 'What if 2 is in?'} />
    {stage === 0 && <g opacity={ease(f, n * 0.34, 10)}><path d="M290 250 V268 H590 V250" fill="none" stroke={Y} strokeWidth={6} /><T x={440} y={335} s={60} c={Y}>these two make 29</T><T x={440} y={405} s={50} c={Y} o={ease(f, n * 0.82, 8)}>29 is odd</T></g>}
    {stage === 1 && <T x={410} y={345} s={50} c={Y}>2 primes, odd total: one is 2</T>}
    {stage > 1 && <><T x={410} y={335} s={60} c={R}>2 twice? Not different!</T><T x={410} y={415} s={48} c={G} o={stage === 3 ? 1 : ease(f, n * 0.62, 8)}>2 is out. (Try 3 + 5 + 23.)</T></>}
  </>
);

const Rule: React.FC<P> = ({ f, n }) => (
  <>
    <Sum parts={[['2', COLOR.TWO], ['?']]} total="odd" y={225} title="Two primes, odd total?" p={pop(f, 4)} /><T x={410} y={395} s={68} c={G} o={ease(f, n * 0.78, 8)}>One of them is 2!</T>
  </>
);

const Idle: React.FC<P> = () => <><T x={410} y={205} s={104}>THE <tspan fill={Y}>ODD</tspan></T><T x={410} y={320} s={104}>SHOW</T></>;
const Who2: React.FC<P & { parts: [string, string?][]; title?: string }> = ({ f, parts, title }) => <Sum parts={parts} total="45" title={title} p={pop(f, 2)} />;
const OddOdd: React.FC<P> = ({ f }) => <><T x={410} y={245} s={92}>odd + odd = <tspan fill={Y}>?</tspan></T><T x={410} y={90} s={46} c={DIM} o={ease(f, 2)}>Say both are odd</T></>;
const Is45: React.FC<P & { even?: boolean }> = ({ f, n, even }) => (
  <>
    <T x={410} y={130} s={72}>odd + odd = <tspan fill={G}>even</tspan></T><T x={410} y={230} s={72} c={Y}>45 is odd</T>
    {even && <><Cross x={170} y={107} r={46} p={ease(f, n * 0.2, 10)} /><T x={410} y={365} s={72} c={COLOR.TWO} o={ease(f, n * 0.6, 8)}>So one is even!</T></>}
  </>
);
const NotPrime: React.FC<P> = ({ f, n }) => <><T x={410} y={130} s={56} c={DIM}>Primes: 2, 3, 5, 7, 11 …</T><T x={410} y={225} s={56} o={ease(f, n * 0.3, 8)}>always bigger than 1</T><T x={410} y={370} s={110} c={COLOR.ZERO}>0</T><Cross x={410} y={332} r={50} p={ease(f, n * 0.6, 10)} /></>;
const Minus: React.FC<P & { full?: boolean }> = ({ f, n }) => <><T x={410} y={225} s={100}>45 − <tspan fill={COLOR.TWO}>2</tspan> = <tspan fill={COLOR.FORTYTHREE} opacity={ease(f, n * 0.38, 8)}>43</tspan></T><T x={410} y={345} s={50} c={DIM} o={ease(f, n * 0.66, 8)}>Calling 43…</T></>;
const Nine33: React.FC<P> = ({ f, n }) => <T x={410} y={260} s={120} c={COLOR.NINE}>9 <tspan fill={W} opacity={ease(f, n * 0.35, 8)}>= 3 × 3</tspan></T>;

/** Board of line i (script order), including the silence after it. */
export const Board: React.FC<{ i: number; n: number; mouth: number; start: number }> = ({ i, n, mouth, start }) => {
  const p: P = { f: useCurrentFrame() - start, n, mouth };
  if (i < 10) return <Idle {...p} />;
  if (i === 10) return <Who2 {...p} parts={[['?'], ['?']]} title="Who runs the account?" />;
  if (i <= 13) return <Lineup {...p} count={i > 11} />;
  if (i <= 17) return <Who2 {...p} f={99} parts={[['?'], ['?']]} title="Who runs the account?" />;
  if (i === 18) return <OddOdd {...p} />;
  if (i === 19) return <Dots {...p} />;
  if (i <= 23) return <Is45 {...p} f={i > 21 ? 999 : p.f} even={i > 20} />;
  if (i <= 25) return <Halves {...p} f={i > 24 ? 999 : p.f} />;
  if (i <= 27) return <NotPrime {...p} f={i > 26 ? 999 : p.f} />;
  if (i <= 30) return <Suspects {...p} shown={1} out={0} fresh={i === 28 ? 'shown' : undefined} />;
  if (i === 31) return <Suspects {...p} shown={1} out={1} fresh="out" />;
  if (i <= 33) return <Suspects {...p} shown={2} out={1} fresh={i === 32 ? 'shown' : undefined} />;
  if (i === 34) return <Suspects {...p} shown={2} out={2} fresh="out" />;
  if (i <= 36) return <Suspects {...p} shown={3} out={2} fresh={i === 35 ? 'shown' : undefined} />;
  if (i <= 40) return <Suspects {...p} shown={3} out={3} fresh={i === 37 ? 'out' : undefined} />;
  if (i === 41) return <OnlyTwo {...p} />;
  if (i === 42) return <Minus {...p} />;
  if (i <= 47) return <Call {...p} mood={i === 43 ? 'happy' : i === 45 ? 'fear' : i > 45 ? 'surprised' : 'calm'} />;
  if (i <= 50) return <Nine33 {...p} f={i > 48 ? 999 : p.f} />;
  if (i <= 52) return <Check43 {...p} done={i > 51} />;
  if (i <= 54) return <News {...p} f={i > 53 ? 999 : p.f} />;
  if (i <= 56) return <Q31 {...p} ask={i > 55} timer={i === 56 && p.f > n ? p.f - n : undefined} />;
  if (i <= 61) return <Try2 {...p} stage={i === 57 ? 0 : i === 58 ? 1 : i <= 60 ? 2 : 3} f={i === 59 ? 0 : p.f} />;
  if (i <= 63) return <Rule {...p} f={i > 62 ? 999 : p.f} />;
  return <Idle {...p} />;
};
