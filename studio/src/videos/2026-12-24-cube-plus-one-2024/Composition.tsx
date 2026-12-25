import { useCurrentFrame } from 'remotion';
import { ease, fadeTo } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Card, Chime, Chip, FB, GRN, MUTED, RED, SLUG, TICK, Tick, TexRow, Txt, VIO, bump } from './kit';

export { SLUG };

const L = at;
const AMB = C.amber;
const BLU = C.blue;
const CH: [string, string][] = [['A', '2023'], ['B', '2024'], ['C', '2025'], ['D', '2026'], ['E', '4049']];

/** The giant fraction: top green, bottom violet. Pure div (also used in the Thumb). */
const FracBody: React.FC<{ topTex?: string; botTex?: string; size: number; top?: number; bot?: number; hiTop?: number; hiBot?: number; glow?: number }> = ({ topTex = "2024^3 + 1", botTex = "2024^2 - 2023", size, top = 1, bot = 1, hiTop = 0, hiBot = 0, glow = 0 }) => (
  <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', filter: glow ? `drop-shadow(0 0 ${glow * 22}px ${AMB})` : undefined }}>
    <div style={{ whiteSpace: 'nowrap', opacity: top, padding: '4px 22px', borderRadius: 18, background: `rgba(12,194,129,${0.18 * hiTop})` }}><Tex tex={topTex} size={size} color={GRN} /></div>
    <div style={{ height: 8, alignSelf: 'stretch', background: C.ink, borderRadius: 4, margin: '8px 0' }} />
    <div style={{ whiteSpace: 'nowrap', opacity: bot, padding: '4px 22px', borderRadius: 18, background: `rgba(123,97,255,${0.16 * hiBot})` }}><Tex tex={botTex} size={size} color={VIO} /></div>
  </div>
);
const Frac: React.FC<{ topTex?: string; botTex?: string; x: number; y: number; start: number; size?: number; botAt?: number; hiTop?: number; hiBot?: number; glowAt?: number; end?: number }> = ({ topTex, botTex, x, y, start, size = 84, botAt, hiTop, hiBot, glowAt, end }) => {
  const f = useCurrentFrame();
  return (
    <FB x={x} y={y} start={start} end={end}>
      <FracBody
        topTex={topTex}
        botTex={botTex}
        size={size}
        bot={botAt === undefined ? 1 : ease(f, botAt, 10)}
        hiTop={hiTop === undefined ? 0 : ease(f, hiTop, 10)}
        hiBot={hiBot === undefined ? 0 : ease(f, hiBot, 10)}
        glow={glowAt === undefined ? 0 : bump(f, glowAt, 40) + bump(f, glowAt + 60, 40)}
      />
    </FB>
  );
};
const Choices: React.FC<{ y: number; starts: number[] }> = ({ y, starts }) => (
  <>
    {CH.map(([l, v], i) => (
      <Chip key={l} x={150 + i * 340} y={y} start={starts[i]} color={C.ink} size={48}>{l} · {v}</Chip>
    ))}
  </>
);

/** Fades its children out from frame `end`. */
const Group: React.FC<{ end: number; children: React.ReactNode }> = ({ end, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, end, 0, 10) }}>{children}</div>;
};

/** A fixed-width term cell (columns in solution 2). */
const Cell: React.FC<{ x: number; y: number; tex: string; start: number; color: string; cancel?: number; w?: number; size?: number }> = ({ x, y, tex, start, color, cancel, w = 220, size = 56 }) => {
  const f = useCurrentFrame();
  const k = cancel === undefined ? 0 : ease(f, cancel, 12);
  const col = k > 0.5 ? AMB : color;
  return (
    <FB x={x} y={y} start={start}>
      <div style={{ position: 'relative', boxSizing: 'border-box', width: w, height: 96, border: `5px solid ${col}`, borderRadius: 24, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - 0.4 * k, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
        <Tex tex={tex} size={size} color={col} />
        {k > 0 && <div style={{ position: 'absolute', left: 14, top: '50%', height: 7, width: `${k * (w - 28)}px`, background: AMB, borderRadius: 4, marginTop: -3 }} />}
      </div>
    </FB>
  );
};
const Rect: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = VIO }) => (
  <FB x={x} y={y} start={start}>
    <div style={{ boxSizing: 'border-box', width: w, height: 116, borderRadius: 30, border: `6px solid ${color}`, background: `${color}14` }} />
  </FB>
);
/** The bottom as a block carrying three chips. */
const Block: React.FC<{ x: number; y: number; starts: [number, number, number]; color?: string; end?: number; w?: number; size?: number }> = ({ x, y, starts, color = VIO, end, w = 190, size = 52 }) => (
  <>
    <FB x={x} y={y} start={starts[0] - 6} end={end}>
      <div style={{ boxSizing: 'border-box', width: 3 * w + 4 * 20, height: 116, borderRadius: 30, border: `6px solid ${color}`, background: `${color}14` }} />
    </FB>
    {(['n^2', '-n', '+1'] as const).map((t, i) => (
      <FB key={t} x={x + 20 + i * (w + 20)} y={y + 10} start={starts[i]} end={end}>
        <div style={{ boxSizing: 'border-box', width: w, height: 96, border: `5px solid ${color}`, borderRadius: 24, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={t} size={size} color={color} />
        </div>
      </FB>
    ))}
  </>
);

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <Frac x={560} y={150} start={2} size={110} glowAt={L(scene, 0, 0.45)} />
);

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Frac x={300} y={130} start={0} size={84} hiTop={L(scene, 1, 0.5)} hiBot={L(scene, 2, 0.4)} />
    <Txt x={1120} y={220} start={L(scene, 3, 0.3)} size={130} weight={900}>= ?</Txt>
    <Choices y={720} starts={[L(scene, 4, 0.1), L(scene, 4, 0.4), L(scene, 4, 0.7), L(scene, 5, 0.1), L(scene, 5, 0.6)]} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={150} y={110} tex="2024^3 + 1 > 8{,}000{,}000{,}000" size={76} start={L(scene, 0, 0.15)} />
    <Chip x={300} y={420} start={L(scene, 1, 0.45)} color={VIO} size={80}>2023</Chip>
    <Chip x={700} y={420} start={L(scene, 1, 0.55)} color={VIO} size={80}>2024</Chip>
    <Txt x={590} y={436} start={L(scene, 1, 0.6)} size={64} color={MUTED}>&lt;</Txt>
    <Txt x={1060} y={440} start={L(scene, 1, 0.7)} size={60} color={AMB}>one less</Txt>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Frac x={300} y={130} start={-30} size={84} />
    <Txt x={1120} y={220} start={-30} size={130} weight={900}>= ?</Txt>
    <Choices y={720} starts={[-30, -30, -30, -30, -30]} />
    <Countdown scene={scene} seconds={5} x={1560} y={400} tick={TICK} />
  </>
);

// ================================================================ sol1
const Sol1: SceneComponent = ({ scene }) => (
  <>
    <Chip x={100} y={90} start={L(scene, 0, 0.3)} strike={L(scene, 0, 0.5)} color={VIO} size={60}>2024</Chip>
    <TexRow x={380} y={96} tex="\to" size={72} start={L(scene, 0, 0.5)} />
    <Chip x={520} y={90} start={L(scene, 0, 0.55)} color={GRN} solid size={60}>3</Chip>
    <TexRow x={100} y={200} tex="\dfrac{3^3 + 1}{3^2 - 2} = \dfrac{27 + 1}{9 - 2}" size={56} start={L(scene, 1, 0.3)} />
    <TexRow x={640} y={215} tex="= \dfrac{28}{7} = 4" size={56} start={L(scene, 2, 0.2)} />
    <TexRow x={100} y={380} tex="\dfrac{4^3 + 1}{4^2 - 3} = \dfrac{64 + 1}{16 - 3} = \dfrac{65}{13} = 5" size={56} start={L(scene, 3, 0.2)} />
    <TexRow x={100} y={560} tex="\dfrac{10^3 + 1}{10^2 - 9} = \dfrac{1000 + 1}{100 - 9} = \dfrac{1001}{91} = 11" size={56} start={L(scene, 4, 0.2)} />
    <TexRow x={1230} y={110} tex="3 \xrightarrow{+1} 4" size={64} start={L(scene, 5, 0.15)} />
    <TexRow x={1230} y={215} tex="4 \xrightarrow{+1} 5" size={64} start={L(scene, 5, 0.4)} />
    <TexRow x={1230} y={320} tex="10 \xrightarrow{+1} 11" size={64} start={L(scene, 5, 0.65)} />
    <TexRow x={1230} y={470} tex="2024 \to \;?" size={64} start={L(scene, 6, 0.1)} end={L(scene, 7, 0.5)} />
    <Chip x={1230} y={460} start={L(scene, 7, 0.5)} color={GRN} solid size={78}>2025</Chip>
    <Chip x={1230} y={605} start={L(scene, 7, 0.75)} color={C.green} size={52}>C · 2025</Chip>
    <Tick x={1600} y={617} start={L(scene, 7, 0.85)} />
    <Chime at={L(scene, 7, 1)} />
    <FB x={1560} y={475} start={L(scene, 8, 0.4)}>
      <div style={{ background: '#fff4c2', border: `5px solid ${AMB}`, borderRadius: 18, padding: '8px 36px', fontSize: 60, fontWeight: 900, color: C.ink, transform: 'rotate(-2deg)', boxShadow: '0 8px 20px rgba(30,40,80,0.15)' }}>why?</div>
    </FB>
  </>
);

// ================================================================ sol2
const C1 = 380, C2 = 640, C3 = 900, C4 = 1160;
const Sol2: SceneComponent = ({ scene }) => {
  const e6 = L(scene, 6, 0);
  const cx1 = L(scene, 5, 0.15), cx2 = L(scene, 5, 0.45);
  return (
    <>
      <Group end={e6}>
        <TexRow x={C1} y={90} tex="n = 2024" size={68} start={L(scene, 0, 0.55)} />
        <TexRow x={C3 + 20} y={90} tex="-2023 = -(n - 1) = -n + 1" size={60} start={L(scene, 1, 0.55)} />
        <Txt x={100} y={262} start={L(scene, 2, 0.1)} size={48} color={VIO}>bottom</Txt>
        <Block x={C2 - 20} y={240} starts={[L(scene, 2, 0.35), L(scene, 2, 0.6), L(scene, 2, 0.8)]} />
        <Txt x={100} y={412} start={L(scene, 3, 0.1)} size={48} color={BLU}>n copies</Txt>
        <Cell x={C1} y={400} tex="n^3" start={L(scene, 3, 0.45)} color={BLU} />
        <Cell x={C2} y={400} tex="-n^2" start={L(scene, 3, 0.6)} color={BLU} cancel={cx1} />
        <Cell x={C3} y={400} tex="+n" start={L(scene, 3, 0.8)} color={BLU} cancel={cx2} />
        <Txt x={100} y={552} start={L(scene, 4, 0.1)} size={48} color={VIO}>+ 1 copy</Txt>
        <Cell x={C2} y={540} tex="n^2" start={L(scene, 4, 0.3)} color={VIO} cancel={cx1} />
        <Cell x={C3} y={540} tex="-n" start={L(scene, 4, 0.55)} color={VIO} cancel={cx2} />
        <Cell x={C4} y={540} tex="+1" start={L(scene, 4, 0.8)} color={VIO} />
        <FB x={C1} y={668} start={L(scene, 5, 0.7)}><div style={{ width: 1000, height: 6, background: C.ink, borderRadius: 3 }} /></FB>
        <Cell x={C1} y={700} tex="n^3" start={L(scene, 5, 0.75)} color={GRN} />
        <Cell x={C4} y={700} tex="+1" start={L(scene, 5, 0.8)} color={GRN} />
        <Txt x={C4 + 250} y={715} start={L(scene, 5, 0.9)} size={52} color={GRN}>= the top</Txt>
      </Group>
      {/* n + 1 blocks */}
      <Txt x={100} y={120} start={L(scene, 6, 0.1)} end={L(scene, 7, 0)} size={52} color={GRN}>the top holds</Txt>
      <Block x={100} y={230} starts={[L(scene, 6, 0.12), L(scene, 6, 0.12), L(scene, 6, 0.12)]} end={L(scene, 7, 0)} />
      <Block x={760} y={230} starts={[L(scene, 6, 0.25), L(scene, 6, 0.25), L(scene, 6, 0.25)]} end={L(scene, 7, 0)} />
      <Txt x={1420} y={250} start={L(scene, 6, 0.35)} end={L(scene, 7, 0)} size={72} color={MUTED}>…</Txt>
      <Txt x={100} y={400} start={L(scene, 6, 0.45)} end={L(scene, 7, 0)} size={56} color={VIO}>n + 1 blocks</Txt>
      <TexRow x={100} y={560} tex="n + 1 = 2024 + 1 = 2025" size={76} color={GRN} start={L(scene, 6, 0.6)} end={L(scene, 7, 0)} />
      <Card x={100} y={160} w={1560} start={L(scene, 7, 0.1)} size={50} color={GRN}>
        <Tex tex="n^3 + 1 = (n + 1)(n^2 - n + 1)" size={74} color={C.ink} />
      </Card>
      <Txt x={100} y={400} start={L(scene, 7, 0.5)} size={56} color={BLU}>one case of the sum of cubes rule</Txt>
      <TexRow x={100} y={540} tex="\text{cube} + 1 \;\Rightarrow\; (\text{number} + 1) \text{ is a factor}" size={60} color={C.ink} start={L(scene, 7, 0.7)} />
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const e = (i: number) => L(scene, i, 0);
  const lastRow = [
    ['A', '…3'], ['B', '…4'], ['C', '…5'], ['D', '…6'], ['E', '…9'],
  ];
  return (
    <>
      <Card x={150} y={90} w={1500} start={L(scene, 0, 0.1)} end={e(1)} size={52} color={RED}>B · 2024: dropped the +1 and the −2023</Card>
      <TexRow x={150} y={300} tex="\dfrac{2024^3}{2024^2} = 2024" size={84} start={L(scene, 0, 0.5)} end={e(1)} />

      <Card x={150} y={90} w={1500} start={L(scene, 1, 0.1)} end={e(2)} size={52} color={RED}>A · 2023: one down, not one up</Card>
      <TexRow x={150} y={300} tex="2024 \xrightarrow{-1} 2023" size={84} start={L(scene, 1, 0.5)} end={e(2)} />

      <Card x={150} y={90} w={1500} start={L(scene, 2, 0.1)} end={e(3)} size={52} color={RED}>D · 2026: one block too many</Card>
      <Block x={150} y={290} starts={[L(scene, 2, 0.4), L(scene, 2, 0.4), L(scene, 2, 0.4)]} end={e(3)} />
      <Txt x={150} y={450} start={L(scene, 2, 0.45)} end={e(3)} size={54} color={VIO}>2025 blocks = the top</Txt>
      <Txt x={830} y={310} start={L(scene, 2, 0.5)} end={e(3)} size={72} color={MUTED}>…</Txt>
      <Block x={950} y={290} starts={[L(scene, 2, 0.6), L(scene, 2, 0.6), L(scene, 2, 0.6)]} end={e(3)} color={RED} />
      <Txt x={950} y={450} start={L(scene, 2, 0.7)} end={e(3)} size={54} color={RED}>+1 more: past the top</Txt>

      <Card x={150} y={90} w={1500} start={L(scene, 3, 0.1)} end={e(4)} size={52} color={RED}>E · 4049: 2024 + 2025</Card>
      <TexRow x={150} y={300} tex="2024 + 2025 = 4049" size={84} start={L(scene, 3, 0.5)} end={e(4)} />

      <Card x={150} y={90} w={1500} start={L(scene, 4, 0.1)} size={52} color={BLU}>Quick check: last digits</Card>
      <TexRow x={150} y={250} tex="4^3 = 64" size={68} start={L(scene, 4, 0.45)} />
      <TexRow x={150} y={380} tex="\ldots 4 + 1 = \ldots 5" size={68} start={L(scene, 4, 0.75)} />
      <TexRow x={1000} y={250} tex="4^2 = 16" size={68} start={L(scene, 5, 0.1)} />
      <TexRow x={1000} y={380} tex="\ldots 6 - 3 = \ldots 3" size={68} start={L(scene, 5, 0.4)} />
      <TexRow x={1000} y={510} tex="3 \times ? = \ldots 5" size={68} start={L(scene, 5, 0.75)} />
      {lastRow.map(([l, d], i) => (
        <Chip key={l} x={150 + i * 330} y={680} start={L(scene, 6, 0.1 + 0.08 * i)} strike={l === 'C' ? undefined : L(scene, 6, 0.55)} color={l === 'C' ? C.green : C.ink} size={52}>{l} · {d}</Chip>
      ))}
      <Txt x={150} y={560} start={L(scene, 6, 0.05)} size={50} color={MUTED}>last digits of the choices</Txt>
    </>
  );
};

// ================================================================ variant
const VT = '50^3 - 1', VB = '50^2 + 51';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Frac x={560} y={150} start={L(scene, 0, 0.3)} size={110} topTex={VT} botTex={VB} botAt={L(scene, 1, 0.3)} />
    <Txt x={1160} y={250} start={L(scene, 1, 0.9)} size={130} weight={900}>= ?</Txt>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Frac x={400} y={150} start={-30} size={110} topTex={VT} botTex={VB} />
    <Txt x={1000} y={250} start={-30} size={130} weight={900}>= ?</Txt>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={100} y={130} tex="\dfrac{10^3 - 1}{10^2 + 11} = \dfrac{999}{111} = 9" size={64} start={L(scene, 0, 0.3)} />
    <TexRow x={100} y={350} tex="50^2 + 51 = 50^2 + 50 + 1" size={60} start={L(scene, 1, 0.1)} />
    <TexRow x={1180} y={170} tex="10 \xrightarrow{-1} 9" size={64} start={L(scene, 0, 0.75)} />
    <Txt x={1180} y={280} start={L(scene, 0, 0.85)} size={52} color={AMB}>one less</Txt>
    <Txt x={1180} y={350} start={L(scene, 0, 0.95)} size={48} color={MUTED}>51 = 50 + 1, so 11 = 10 + 1</Txt>
    <TexRow x={100} y={455} tex="50 \times (50^2 + 50 + 1) = 50^3 + 50^2 + 50" size={64} start={L(scene, 1, 0.45)} />
    <TexRow x={100} y={570} tex="50 \text{ copies} - 1 \text{ copy}" size={64} start={L(scene, 2, 0.15)} />
    <TexRow x={760} y={570} tex="= 50^3 - 1" size={64} start={L(scene, 2, 0.45)} />
    <Txt x={1120} y={582} start={L(scene, 2, 0.7)} size={52} color={MUTED}>= the top</Txt>
    <Chip x={1200} y={690} start={L(scene, 3, 0.15)} color={C.green} solid size={100}>49</Chip>
    <Txt x={1420} y={716} start={L(scene, 3, 0.3)} size={50} color={C.green}>copies</Txt>
    <Chime at={L(scene, 3, 0.9)} />
  </>
);

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={110} w={1500} start={L(scene, 0, 0.2)} size={50} color={GRN}>
      <Tex tex="n^3 + 1 = (n + 1)(n^2 - n + 1)" size={74} color={C.ink} />
    </Card>
    <TexRow x={100} y={330} tex="3 \to 4" size={72} start={L(scene, 1, 0.45)} />
    <TexRow x={560} y={330} tex="4 \to 5" size={72} start={L(scene, 1, 0.6)} />
    <TexRow x={1020} y={330} tex="10 \to 11" size={72} start={L(scene, 1, 0.75)} />
    <Txt x={100} y={500} start={L(scene, 1, 0.85)} size={56} color={BLU}>small numbers first, then ask why</Txt>
    <SignOff start={L(scene, 2, 0.1)} text="Small numbers first, giants later!" />
  </>
);

const RAW: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

// every scene sits 36 px lower, clear of the chapter pill
const SCENES: Record<string, SceneComponent> = Object.fromEntries(
  Object.entries(RAW).map(([k, C0]) => [k, (p) => <div style={{ position: 'absolute', inset: 0, transform: 'translateY(36px)' }}><C0 {...p} /></div>]),
);

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the giant fraction with "= ?". Hook "Monster Division!". No factoring, no +1 arrows, no choice. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Monster</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Division!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <FracBody size={64} />
      <div style={{ fontSize: 120, fontWeight: 900 }}>= ?</div>
    </div>
  </ThumbFrame>
);
