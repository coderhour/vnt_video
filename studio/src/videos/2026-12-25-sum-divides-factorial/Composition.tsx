import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-sum-divides-factorial';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const SUMC = C.violet;
const PRODC = C.primary;
const AMB = C.amber;
const RED = C.red;
const GRN = C.green;
const am = (s: string) => `\\textcolor{#f59f0a}{${s}}`;

// ---------- small shared pieces ----------
/** Shows its children from frame `a` until `b` (fade in, fade out). */
const Show: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 10));
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - ease(f, a, 12)) * 20}px)` }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string }> = ({ x, y, tex, size = 64, color = C.ink }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Card: React.FC<{ x: number; y: number; w?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, color, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, whiteSpace: 'nowrap' }}>{children}</div>
);

const Cross: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const Tick: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={GRN} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const QTEXT = 'For how many integers n with 1 ≤ n ≤ 50 does 1 + 2 + … + n divide n!?';
const CHOICES = ['34', '35', '36', '37', '50'];

// ---------- the fifty board ----------
const FAILS = [2, 4, 6, 10, 12, 16, 18, 22, 28, 30, 36, 40, 42, 46];
const BX = 190;
const BY = 250;

type BoardProps = {
  n: number;
  start: number;
  redAt?: Record<number, number>;
  greenAt?: number; // all non-red tiles turn green
  smallGreen?: boolean; // n <= 10 passes are green from the start
  qAt?: number; // "?" shimmer on the unknown tiles (n > 10, not red)
  tags?: boolean;
  pulseN?: number;
  pulseAt?: number;
  scaleN?: number; // tiles above this are dimmed away (variant: none)
};
const Board: React.FC<BoardProps> = ({ n, start, redAt = {}, greenAt, smallGreen, qAt, tags, pulseN, pulseAt = 0 }) => {
  const f = useCurrentFrame();
  const show = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: show }}>
      {range(n).map((i) => {
        const k = i + 1;
        const row = Math.floor(i / 10);
        const col = i % 10;
        const r = redAt[k] !== undefined ? ease(f, redAt[k], 8) : 0;
        const g = r === 0 && ((greenAt !== undefined && ease(f, greenAt, 10)) || (smallGreen && k <= 10 ? 1 : 0)) ? 1 : 0;
        const unknown = qAt !== undefined && r === 0 && k > 10 ? ease(f, qAt, 10) : 0;
        const pulse = pulseN === k ? Math.sin(Math.min(1, Math.max(0, (f - pulseAt) / 40)) * Math.PI * 3) ** 2 : 0;
        const bg = r > 0 ? `rgba(239,67,67,${0.12 + 0.12 * r})` : g ? 'rgba(33,196,93,0.2)' : C.card;
        const bd = r > 0 ? RED : g ? GRN : unknown > 0 ? `rgba(245,158,11,${0.25 + 0.6 * Math.abs(Math.sin(f / 9 + k))})` : C.line;
        return (
          <div key={k} style={{ position: 'absolute', left: BX - 42 + 96 * col, top: BY - 42 + 96 * row, width: 84, height: 84, borderRadius: 16, background: bg, border: `4px solid ${bd}`, transform: `scale(${1 + 0.18 * pulse})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: r > 0 ? RED : C.ink, boxSizing: 'border-box' }}>
            {k}
            {tags && r > 0 && <span style={{ position: 'absolute', bottom: 0, right: 6, fontSize: 26, color: AMB, opacity: r }}>+1</span>}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: BX - 42, top: BY - 42 + 96 * Math.ceil(n / 10) + 4, fontSize: 40, fontWeight: 800, color: C.muted }}>tile = n</div>
    </div>
  );
};

const PRIMES = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
const primeList = (scene: Scene, f: number, from: number, to: number, line: (k: number) => number, y: number) => (
  <div style={{ position: 'absolute', left: 1180, top: y, width: 620, display: 'flex', flexWrap: 'wrap', gap: '6px 22px', fontSize: 56, fontWeight: 900, color: AMB }}>
    {PRIMES.slice(from, to).map((p, k) => (
      <span key={p} style={{ opacity: ease(f, line(k), 8) }}>
        {p}
        {k < to - from - 1 ? ',' : ''}
      </span>
    ))}
  </div>
);

// ---------- intro / question / asked ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={300} y={135} color={SUMC}>
        <Tex tex={'1+2+3+\\cdots+n'} size={76} color={SUMC} />
      </Card>
      <div style={{ position: 'absolute', left: 300, width: 834, top: 315, textAlign: 'center', fontSize: 64, fontWeight: 900 }}>
        divides <span style={{ color: RED }}>?</span>
      </div>
      <Card x={300} y={425} color={PRODC}>
        <Tex tex={'1\\times2\\times3\\times\\cdots\\times n'} size={76} color={PRODC} />
      </Card>
      <div style={{ position: 'absolute', left: 300, top: 600, fontSize: 64, fontWeight: 800, ...fadeUp(f, at(scene, 1, 0.1)) }}>n = 1 to 50</div>
      <Pill x={700} y={600} color={C.blue} style={{ fontSize: 52, padding: '12px 36px', ...fadeUp(f, at(scene, 1, 0.45)) }}>Mostly YES?</Pill>
      <Pill x={1130} y={600} color={SUMC} style={{ fontSize: 52, padding: '12px 36px', ...fadeUp(f, at(scene, 1, 0.6)) }}>Mostly NO?</Pill>
    </>
  );
};

const QuestionCard: React.FC<{ marks?: number[]; text: React.ReactNode }> = ({ text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 200, top: 130, width: 1520, background: C.card, borderRadius: 32, padding: '34px 50px', fontSize: 58, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>{text}</div>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard
      text={
        <>
          For how many integers <Mark on={at(scene, 1, 0.35)}>n with 1 ≤ n ≤ 50</Mark> does <Mark on={at(scene, 1, 0.6)}>1 + 2 + … + n</Mark> divide <Mark on={at(scene, 1, 0.85)}>n!</Mark>?
        </>
      }
    />
    <Choices x={200} y={520} start={(i) => at(scene, 2, 0.15 + i * 0.17)} items={CHOICES} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={200} y={150} tex={'n! = 1\\times2\\times3\\times\\cdots\\times n'} color={PRODC} size={76} />
      <div style={{ position: 'absolute', left: 200, top: 330, ...fadeUp(f, at(scene, 1, 0.1)), display: 'flex', alignItems: 'center', gap: 36 }}>
        <Tex tex={'\\dfrac{n!}{1+2+\\cdots+n}'} size={76} />
        <span style={{ fontSize: 56, fontWeight: 800 }}>= a whole number?</span>
      </div>
      <Pill x={200} y={640} color={C.primary} style={{ fontSize: 56, ...fadeUp(f, at(scene, 2, 0.15)) }}>Count the n that pass</Pill>
    </>
  );
};

const Try: React.FC<{ scene: Scene; text: string; choices?: boolean }> = ({ scene, text, choices }) => (
  <>
    <div style={{ position: 'absolute', left: 120, top: 150, width: 1000, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 50, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{text}</div>
    {choices && <Choices x={120} y={560} start={() => 2} items={CHOICES} />}
    <Countdown scene={scene} seconds={5} x={1500} y={430} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = [150, 330, 560, 950];
  const row = (i: number, n: number, sum: number, fact: number, ok: boolean, note?: React.ReactNode) => {
    const y = 150 + i * 110;
    const s = at(scene, i, 0.15);
    return (
      <div key={n} style={{ position: 'absolute', inset: 0, ...fadeUp(f, s) }}>
        {[n, sum, fact].map((v, c) => (
          <div key={c} style={{ position: 'absolute', left: X[c], top: y, fontSize: 60, fontWeight: 900, color: c === 1 ? SUMC : c === 2 ? PRODC : C.ink }}>{v}</div>
        ))}
        <div style={{ position: 'absolute', left: X[3], top: y }}>{ok ? <Tick /> : <Cross />}</div>
        <div style={{ position: 'absolute', left: 1130, top: y - 4, fontSize: 48, fontWeight: 800 }}>{note}</div>
      </div>
    );
  };
  const strip = ease(f, at(scene, 5, 0.05), 12);
  const OKS = [1, 3, 5, 7, 8, 9];
  return (
    <>
      <Show a={0} b={at(scene, 5, 0)}>
        <div style={{ position: 'absolute', left: X[0], top: 150, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
          <span style={{ position: 'absolute', left: 0 }}>n</span>
          <span style={{ position: 'absolute', left: X[1] - X[0], color: SUMC }}>sum</span>
          <span style={{ position: 'absolute', left: X[2] - X[0], color: PRODC }}>n!</span>
          <span style={{ position: 'absolute', left: X[3] - X[0] }}>divides?</span>
        </div>
        {row(1, 3, 6, 6, true)}
        {row(2, 4, 10, 24, false, <Tex tex={'24 = 2\\times10 + 4'} size={52} />)}
        {row(3, 5, 15, 120, true, <Tex tex={'120 = 15\\times8'} size={52} />)}
        {row(4, 6, 21, 720, false, <span style={{ fontSize: 44, lineHeight: 1.2, display: 'inline-block' }}>21 needs a 7;<br />720 has none</span>)}
      </Show>
      <div style={{ position: 'absolute', inset: 0, opacity: strip, pointerEvents: 'none' }}>
        {range(10).map((i) => {
          const k = i + 1;
          const ok = OKS.includes(k);
          return (
            <div key={k} style={{ position: 'absolute', left: 150 + 150 * i, top: 330, width: 120, textAlign: 'center' }}>
              <div style={{ fontSize: 64, fontWeight: 900, color: ok ? C.ink : RED }}>{k}</div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14, opacity: ease(f, at(scene, 5, 0.3 + i * 0.05), 6) }}>{ok ? <Tick size={64} /> : <Cross size={64} />}</div>
            </div>
          );
        })}
      </div>
    </>
  );
};

const ROW1 = range(10).map((i) => i + 1);
const SolWhy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = (k: number) => 250 + 150 * (k - 1);
  const rowsOut = at(scene, 4, 0);
  const colAt = (k: number) => at(scene, 2, 0.1 + k * 0.05);
  return (
    <>
      <Show a={0} b={at(scene, 1, 0)}>
        {[2, 4, 6, 10].map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: 250 + i * 400, top: 280, width: 300, whiteSpace: 'nowrap', textAlign: 'center', opacity: ease(f, 2, 8) }}>
            <div style={{ fontSize: 76, fontWeight: 900, color: RED }}>{n}</div>
            <div style={{ fontSize: 60, color: AMB, fontWeight: 900, marginTop: 6, opacity: ease(f, at(scene, 0, 0.15 + i * 0.12), 8) }}>+1 → {n + 1}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 560, textAlign: 'center', fontSize: 64, fontWeight: 900, color: AMB, opacity: ease(f, at(scene, 0, 0.7), 10) }}>odd primes!</div>
      </Show>
      <Show a={at(scene, 1, 0)} b={rowsOut}>
        {ROW1.map((k) => (
          <div key={k} style={{ position: 'absolute', left: xs(k) - 60, top: 140, width: 120, textAlign: 'center', fontSize: 62, fontWeight: 900, color: SUMC }}>{k}</div>
        ))}
        {ROW1.map((k) => (
          <div key={k} style={{ position: 'absolute', left: xs(k) - 60 + (1 - ease(f, at(scene, 1, 0.1), 20)) * 400, top: 250, width: 120, textAlign: 'center', fontSize: 62, fontWeight: 900, color: SUMC, opacity: ease(f, at(scene, 1, 0.1), 10) }}>{11 - k}</div>
        ))}
        {ROW1.map((k) => (
          <div key={k} style={{ position: 'absolute', left: xs(k) - 60, top: 370, width: 120, textAlign: 'center', fontSize: 62, fontWeight: 900, color: AMB, opacity: ease(f, colAt(k), 8) }}>11</div>
        ))}
        <div style={{ position: 'absolute', left: 250 - 60, top: 470, width: 9 * 150 + 120, opacity: ease(f, at(scene, 2, 0.6), 10) }}>
          <div style={{ height: 10, borderRadius: 5, background: AMB }} />
          <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, marginTop: 12 }}>
            each column adds to <span style={{ color: AMB }}>n + 1</span>, and there are <span style={{ color: SUMC }}>n</span> columns
          </div>
        </div>
      </Show>
      <Show a={at(scene, 3, 0.15)} b={rowsOut}>
        <Eq x={250} y={610} tex={'1+2+\\cdots+n = \\dfrac{n(n+1)}{2}'} size={68} color={SUMC} />
      </Show>
      <Show a={rowsOut} b={at(scene, 7, 0)}>
        <Eq x={250} y={170} tex={`\\dfrac{10\\times${am('11')}}{2} = 55 = 5\\times${am('11')}`} size={74} />
      </Show>
      <Show a={at(scene, 5, 0.05)}>
        <div style={{ position: 'absolute', left: 250, top: 390, display: 'flex', gap: 22, alignItems: 'baseline', fontSize: 66, fontWeight: 900, color: PRODC }}>
          <span>10! =</span>
          {ROW1.map((k) => {
            const lit = 1 - ease(f, at(scene, 5, 0.4 + k * 0.045), 6) * 0.65;
            return <span key={k} style={{ opacity: 1 - (1 - lit) * 0.4, transform: `scale(${1 + 0.35 * Math.max(0, 1 - Math.abs(f - at(scene, 5, 0.3 + k * 0.045)) / 6)})` }}>{k}{k < 10 ? ' ×' : ''}</span>;
          })}
        </div>
        <div style={{ position: 'absolute', left: 250, top: 500, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, at(scene, 5, 0.8), 10) }}>
          <span style={{ fontSize: 66, fontWeight: 900, color: AMB }}>11</span>
          <Cross size={64} />
          <span style={{ fontSize: 52, fontWeight: 800, color: RED }}>not in the list</span>
        </div>
      </Show>
      <Show a={at(scene, 6, 0.1)}>
        <Card x={250} y={620} color={C.blue}>
          <div style={{ fontSize: 50, fontWeight: 800 }}>
            A prime divides a product only if it divides <span style={{ color: C.blue }}>one of the numbers</span>
          </div>
        </Card>
      </Show>
      <Show a={at(scene, 7, 0.1)}>
        <Eq x={250} y={170} tex={`\\dfrac{n\\times ${am('p')}}{2} = \\dfrac{n}{2}\\times ${am('p')}`} size={80} />
        <div style={{ position: 'absolute', left: 1230, top: 190, fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
          <span style={{ color: AMB }}>p = n + 1</span>, an odd prime
          <br />
          n is even, so 2 divides n
        </div>
      </Show>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const redAt: Record<number, number> = {};
  FAILS.forEach((n, k) => {
    const line = k < 7 ? 1 : 2;
    redAt[n] = at(scene, line, 0.1 + (k % 7) * 0.12);
  });
  return (
    <>
      <Board n={50} start={0} redAt={redAt} smallGreen qAt={at(scene, 4, 0.1)} />
      <div style={{ position: 'absolute', left: 1180, top: 100, ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <Tex tex={'n:\\ 1\\to50'} size={56} color={C.ink} />
        <br />
        <Tex tex={`n${am('+1')}:\\ 2\\to51`} size={56} />
      </div>
      {primeList(scene, f, 0, 7, (k) => at(scene, 1, 0.1 + k * 0.12), 320)}
      {primeList(scene, f, 7, 14, (k) => at(scene, 2, 0.1 + k * 0.12), 440)}
      <Show a={at(scene, 3, 0.45)}>
        <Eq x={1180} y={650} tex={'50 - 14 = 36'} size={78} />
        <div style={{ position: 'absolute', left: 1180, top: 770, border: `4px dashed ${C.muted}`, borderRadius: 18, padding: '4px 18px', fontSize: 40, fontWeight: 800, color: C.muted }}>if all the others pass</div>
      </Show>
    </>
  );
};

// ---------- solution 2 ----------
const CANCEL = [
  '\\dfrac{n!}{n(n+1)/2}',
  '\\dfrac{2\\cdot n!}{n(n+1)}',
  '\\dfrac{2\\cdot(n-1)!\\cdot\\cancel{n}}{\\cancel{n}\\,(n+1)}',
  '\\dfrac{2\\cdot(n-1)!}{n+1}',
];
const SolCancel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CANCEL.map((t, i) => (
        <Show key={i} a={at(scene, i, 0.12)} b={i < 3 ? at(scene, i + 1, 0.0) : undefined}>
          <div style={{ position: 'absolute', left: 0, width: 1920, top: 220, textAlign: 'center' }}>
            <Tex tex={t} size={120} />
          </div>
        </Show>
      ))}
      <Show a={at(scene, 3, 0.1)}>
        <div style={{ position: 'absolute', left: 560, top: 190, width: 800, height: 380, border: `8px solid ${GRN}`, borderRadius: 26 }} />
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 610, textAlign: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, at(scene, 3, 0.6), 10) }}>
          is this a <span style={{ color: GRN }}>whole number</span>?
        </div>
      </Show>
      <Show a={at(scene, 1, 0.3)} b={at(scene, 2, 0.0)}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 560, textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.muted }}>the 2 flips up</div>
      </Show>
    </>
  );
};

const BoxedTop = () => (
  <>
    <div style={{ position: 'absolute', left: 150, top: 120, width: 500, height: 250, border: `6px solid ${GRN}`, borderRadius: 22 }} />
    <Eq x={190} y={140} tex={'\\dfrac{2\\cdot(n-1)!}{n+1}'} size={72} />
  </>
);

const NumBar: React.FC<{ f: number; at0: number }> = ({ f, at0 }) => {
  const o = ease(f, at0, 12);
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <line x1={250} y1={500} x2={1600} y2={500} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <text x={250} y={590} fontSize={52} fontWeight={800} textAnchor="middle" fill={C.ink}>1</text>
      <text x={1600} y={590} fontSize={52} fontWeight={800} textAnchor="middle" fill={C.ink}>n − 1</text>
      <line x1={925} y1={460} x2={925} y2={540} stroke={AMB} strokeWidth={8} />
      <text x={925} y={410} fontSize={48} fontWeight={800} textAnchor="middle" fill={AMB}>half of n + 1</text>
      <circle cx={600} cy={500} r={20} fill={SUMC} stroke="#fff" strokeWidth={4} />
      <circle cx={800} cy={500} r={20} fill={PRODC} stroke="#fff" strokeWidth={4} />
      <text x={600} y={580} fontSize={52} fontWeight={900} textAnchor="middle" fill={SUMC}>a</text>
      <text x={800} y={580} fontSize={52} fontWeight={900} textAnchor="middle" fill={PRODC}>b</text>
    </svg>
  );
};

const SolCases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, d = 0) => at(scene, i, d);
  const hl = (s: string) => `\\textcolor{#0cc281}{\\mathbf{${s}}}`;
  return (
    <>
      <BoxedTop />
      <Show a={L(0, 0.1)} b={L(1, 0)}>
        <Eq x={190} y={400} tex={'n+1 = 15 = 3\\times5'} size={84} />
      </Show>
      <Show a={L(1, 0.1)} b={L(2, 0)}>
        <Eq x={190} y={380} tex={'n=14:\\quad 13! = 1\\cdot2\\cdot' + hl('3') + '\\cdot4\\cdot' + hl('5') + '\\cdots13'} size={68} />
        <div style={{ position: 'absolute', left: 190, top: 520 }}><Check x={0} y={0} start={L(1, 0.8)}>Pass!</Check></div>
      </Show>
      <Show a={L(2, 0.1)} b={L(3, 0)}>
        <Eq x={190} y={400} tex={'n+1 = a\\times b,\\quad a\\ne b'} size={78} />
        <div style={{ position: 'absolute', left: 190, top: 530, fontSize: 52, fontWeight: 800, color: C.muted }}>a and b are bigger than 1</div>
      </Show>
      <Show a={L(3, 0.0)} b={L(4, 0)}>
        <NumBar f={f} at0={L(3, 0.05)} />
        <Eq x={190} y={650} tex={'a, b \\le \\dfrac{n+1}{2}\\ \\Rightarrow\\ \\text{both are in } 1, 2, \\ldots, n-1'} size={52} />
      </Show>
      <Show a={L(4, 0.1)} b={L(6, 0)}>
        <Eq x={190} y={370} tex={'n+1 = 25 = 5\\times5'} size={78} />
      </Show>
      <Show a={L(5, 0.05)} b={L(6, 0)}>
        <Eq x={190} y={500} tex={'n=24:\\ ' + hl('5') + ',\\ ' + hl('10') + '\\ \\text{in}\\ 23!'} size={66} />
        <Eq x={190} y={620} tex={'9 = 3\\times3:\\ \\ ' + hl('3') + ',\\ ' + hl('6') + '\\ \\text{in}\\ 7!'} size={58} />
        <Eq x={190} y={720} tex={'49 = 7\\times7:\\ ' + hl('7') + ',\\ ' + hl('14') + '\\ \\text{in}\\ 47!'} size={58} />
      </Show>
      <Show a={L(6, 0.1)} b={L(7, 0)}>
        <Eq x={190} y={370} tex={'n+1=4,\\ n=3:\\quad \\dfrac{2\\cdot 2!}{4} = \\dfrac{4}{4} = 1'} size={72} />
        <div style={{ position: 'absolute', left: 190, top: 560 }}><Check x={0} y={0} start={L(6, 0.8)}>Pass!</Check></div>
      </Show>
      <Show a={L(7, 0.1)}>
        <Eq x={190} y={400} tex={'n+1=2,\\ n=1:\\quad 1 \\div 1 = 1'} size={78} />
        <div style={{ position: 'absolute', left: 190, top: 560 }}><Check x={0} y={0} start={L(7, 0.8)}>Pass!</Check></div>
      </Show>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const redAt: Record<number, number> = {};
  FAILS.forEach((n, k) => (redAt[n] = at(scene, 0, 0.05 + k * 0.02)));
  const done = at(scene, 0, 0.5);
  return (
    <>
      <Show a={0} b={at(scene, 1, 0.0)}>
        <Board n={50} start={0} redAt={redAt} greenAt={done} />
        <Eq x={1180} y={170} tex={'50 - 14 = 36'} size={80} />
        <div style={{ position: 'absolute', left: 1180, top: 330, display: 'flex', flexWrap: 'wrap', gap: 14, width: 620, opacity: ease(f, at(scene, 0, 0.7), 10) }}>
          {CHOICES.map((c, i) => (
            <div key={c} style={{ background: i === 2 ? GRN : C.card, color: i === 2 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ fontSize: 34, marginRight: 10, opacity: 0.7 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          ))}
        </div>
        <Pill x={680} y={706} color={GRN} style={{ fontSize: 48, opacity: ease(f, at(scene, 0, 0.6), 10) }}>Mostly YES</Pill>
        <Answer x={1480} y={690} value="36" start={at(scene, 0, 0.9)} chime={CHIME} />
      </Show>
      <Show a={at(scene, 1, 0.05)}>
        <Card x={250} y={250} color={SUMC}>
          <div style={{ fontSize: 56, fontWeight: 900, color: SUMC }}>Small cases</div>
          <div style={{ fontSize: 48, fontWeight: 700 }}>find the pattern</div>
        </Card>
        <Card x={1060} y={250} color={PRODC}>
          <div style={{ fontSize: 56, fontWeight: 900, color: PRODC }}>Cancel</div>
          <div style={{ fontSize: 48, fontWeight: 700 }}>prove it</div>
        </Card>
      </Show>
    </>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ i: number; letter: string; value: string; a: number; children?: React.ReactNode }> = ({ i, letter, value, a, children }) => (
  <Show a={a}>
    <div style={{ position: 'absolute', left: 110, top: 125 + i * 180, width: 1700, height: 166, background: C.card, borderRadius: 26, border: `5px solid ${RED}`, boxShadow: '0 6px 20px rgba(239,67,67,0.12)' }}>
      <div style={{ position: 'absolute', left: 28, top: 44, fontSize: 56, fontWeight: 900, color: RED }}>
        {letter} <span style={{ color: C.ink }}>{value}</span>
      </div>
      {children}
    </div>
  </Show>
);
const At: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800 }}>{children}</div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, d = 0) => at(scene, i, d);
  return (
    <>
      <TrapRow i={0} letter="E" value="50" a={L(0, 0.1)}>
        <At x={330} y={50}><Tex tex={'50\\ \\text{numbers, all counted}'} size={52} /></At>
        <At x={1050} y={54}><span style={{ color: RED }}>no check at all</span></At>
      </TrapRow>
      <TrapRow i={1} letter="B" value="35" a={L(1, 0.1)}>
        <At x={330} y={50}><Tex tex={'50 - 15 = 35'} size={52} /></At>
        <At x={760} y={14}>
          <span style={{ position: 'relative' }}>
            <Tex tex={'2,\\ 3,\\ 5,\\ 7,\\ \\ldots,\\ 47'} size={52} />
            <span style={{ position: 'absolute', left: 6, top: '48%', width: 36, height: 7, borderRadius: 4, background: RED, transform: `rotate(-35deg) scaleX(${ease(f, L(2, 0.05), 8)})` }} />
          </span>
          <span style={{ marginLeft: 20, color: C.muted, fontSize: 40 }}>15 primes</span>
        </At>
        <At x={760} y={92}>
          <span style={{ opacity: ease(f, L(2, 0.3), 10), display: 'flex', alignItems: 'center', gap: 18 }}>
            <Tex tex={'n = 1:\\ 1 \\div 1 = 1'} size={48} />
            <Tick size={42} />
          </span>
        </At>
      </TrapRow>
      <TrapRow i={2} letter="A" value="34" a={L(3, 0.1)}>
        <At x={330} y={8}><Tex tex={`\\dfrac{${am('\\square')}\\,(n-1)!}{n+1}`} size={46} /></At>
        <At x={650} y={50}><Tex tex={'50 - 16 = 34'} size={52} /></At>
        <At x={1040} y={22}>
          <span style={{ opacity: ease(f, L(4, 0.2), 10), display: 'flex', alignItems: 'center', gap: 16, color: RED }}>
            <Tex tex={'n{=}1:\\dfrac12,\\ \\ n{=}3:\\dfrac24'} size={46} />
            <span style={{ fontSize: 40, lineHeight: 1.1 }}>look like<br />fails</span>
          </span>
        </At>
      </TrapRow>
      <TrapRow i={3} letter="D" value="37" a={L(5, 0.1)}>
        <At x={330} y={50}><Tex tex={'50 - 13 = 37'} size={52} /></At>
        <At x={760} y={54}>
          <span style={{ color: RED }}>47 forgotten</span>
        </At>
      </TrapRow>
    </>
  );
};

// ---------- variant ----------
const VarQ: SceneComponent = ({ scene }) => (
  <QuestionCard
    text={
      <>
        For how many integers n with 1 ≤ n ≤ <Mark on={at(scene, 0, 0.5)}>30</Mark> does 1 + 2 + … + n divide n!?
      </>
    }
  />
);

const VARFAILS = [2, 4, 6, 10, 12, 16, 18, 22, 28, 30];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const redAt: Record<number, number> = {};
  VARFAILS.forEach((n, k) => (redAt[n] = at(scene, 1, 0.1 + k * 0.085)));
  return (
    <>
      <Board n={30} start={0} redAt={redAt} greenAt={at(scene, 3, 0.0)} pulseN={30} pulseAt={at(scene, 2, 0.1)} />
      <div style={{ position: 'absolute', left: 1180, top: 130, ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <Tex tex={`n${am('+1')}:\\ 2\\to31`} size={64} />
      </div>
      {primeList(scene, f, 0, 10, (k) => at(scene, 1, 0.1 + k * 0.085), 280)}
      <Show a={at(scene, 2, 0.15)} b={at(scene, 3, 0)}>
        <div style={{ position: 'absolute', left: 1180, top: 560, fontSize: 56, fontWeight: 800 }}>
          <Tex tex={`30 + 1 = ${am('31')}`} size={64} />
        </div>
      </Show>
      <Show a={at(scene, 3, 0.1)}>
        <Eq x={1180} y={470} tex={'30 - 10 = 20'} size={84} />
      </Show>
      <Answer x={1560} y={720} value="20" start={at(scene, 3, 1)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 190, textAlign: 'center', ...fadeUp(f, at(scene, 0, 0.15)) }}>
        <Tex tex={'\\dfrac{2\\cdot(n-1)!}{n+1}'} size={120} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 560, textAlign: 'center', fontSize: 64, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        Fails exactly when <span style={{ color: AMB }}>n + 1</span> is an odd prime
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Try scene={scene} text={QTEXT} choices />,
  'sol1-small': SolSmall,
  'sol1-why': SolWhy,
  'sol1-count': SolCount,
  'sol2-cancel': SolCancel,
  'sol2-cases': SolCases,
  'sol2-answer': SolAnswer,
  traps: Traps,
  variant: VarQ,
  try2: ({ scene }) => <Try scene={scene} text={QTEXT.replace('50', '30')} />,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two small cases, one passes, one fails. No 36, no prime, no choices.
const ThumbCard: React.FC<{ sum: string; prod: string; ok: boolean }> = ({ sum, prod, ok }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, background: C.card, borderRadius: 28, padding: '22px 28px', whiteSpace: 'nowrap', border: `7px solid ${ok ? GRN : RED}`, boxShadow: '0 10px 30px rgba(30,40,80,0.1)' }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <Tex tex={sum} size={46} color={SUMC} />
      <Tex tex={prod} size={46} color={PRODC} />
    </div>
    {ok ? <Tick size={72} /> : <Cross size={72} />}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['6 Works.', <span key="s" style={{ color: RED }}>10 Fails?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
      <ThumbCard sum={'1+2+3 = 6'} prod={'1\\times2\\times3 = 6'} ok />
      <ThumbCard sum={'1+2+3+4 = 10'} prod={'1\\times2\\times3\\times4 = 24'} ok={false} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void Sequence;
void Text;
