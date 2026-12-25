import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Card, Chime, Chip, Cross, GRN, MUTED, RED, SLUG, TICK, Tick, TexRow, Txt, VIO } from './kit';
import { ALM, Arrow, Bag, Brace, CAS, CAS_INK, Parts, Scoop, Seg } from './parts';

export { SLUG };

const L = at;
const BX = 300; // weight bars: 800 g = 1200 px (1.5 px per gram)
const BH = 110;
const VALS: [string, string][] = [['A', '100'], ['B', '120'], ['C', '160'], ['D', '200'], ['E', '320']];
const Al = (t: string) => <span style={{ color: ALM }}>{t}</span>;
const Ca = (t: string) => <span style={{ color: CAS_INK }}>{t}</span>;

const Choices: React.FC<{ y: number; start: number; step?: number; x?: number }> = ({ y, start, step = 8, x = 260 }) => (
  <>
    {VALS.map(([l, v], i) => (
      <Chip key={l} x={x + i * 280} y={y} start={start + i * step} color={C.ink} size={48}>{l} · {v}</Chip>
    ))}
  </>
);

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Bag x={330} y={150} />
    <Scoop x={1000} y={260} s={1.1} />
    <Arrow x={720} y={230} w={260} start={L(scene, 0, 0.35)} color={C.ink} />
    <Txt x={760} y={160} start={L(scene, 0, 0.35)} size={50} color={MUTED}>out</Txt>
    <Arrow x={720} y={420} w={260} dir={-1} start={L(scene, 0, 0.6)} color={GRN} />
    <Txt x={770} y={490} start={L(scene, 0, 0.6)} size={50} color={GRN}>in</Txt>
    <Txt x={1250} y={160} start={L(scene, 0, 0.5)} size={130} color={RED} weight={900}>?</Txt>
  </>
);

// ================================================================ question / asked / try1
const Question: SceneComponent = ({ scene }) => (
  <>
    <Bag x={80} y={140} s={0.85} />
    <Txt x={520} y={140} start={L(scene, 1, 0.1)} size={64}>800 g</Txt>
    <Txt x={520} y={235} start={L(scene, 1, 0.5)} size={56}>{Al('almonds')} : {Ca('cashews')} = 5 : 3</Txt>
    <Txt x={520} y={345} start={L(scene, 2, 0.15)} size={54}>out: <span style={{ color: VIO }}>? g</span> mix</Txt>
    <Txt x={520} y={425} start={L(scene, 2, 0.6)} size={54}>in: <span style={{ color: VIO }}>? g</span> {Ca('cashews')} only</Txt>
    <Txt x={520} y={530} start={L(scene, 3, 0.3)} size={56}>{Al('almonds')} = {Ca('cashews')}</Txt>
    <Txt x={520} y={625} start={L(scene, 4, 0.2)} size={60}>scoop = <span style={{ color: VIO }}>? g</span></Txt>
    <Choices y={740} start={L(scene, 5, 0.2)} step={16} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Bag x={80} y={140} s={0.85} start={-30} />
    <Txt x={520} y={150} start={L(scene, 0, 0.2)} size={72}>800 g</Txt>
    <Arrow x={760} y={160} w={200} start={L(scene, 0, 0.4)} />
    <Txt x={1000} y={150} start={L(scene, 0, 0.5)} size={72}>800 g</Txt>
    <Scoop x={520} y={330} s={0.9} start={L(scene, 1, 0.1)} />
    <Txt x={800} y={380} start={L(scene, 1, 0.3)} size={56}>scoop: {Al('almonds')} : {Ca('cashews')}</Txt>
    <Txt x={800} y={460} start={L(scene, 1, 0.5)} size={72}>= 5 : 3</Txt>
    <Choices y={740} start={-30} step={0} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Bag x={80} y={140} s={0.85} start={-30} />
    <Txt x={520} y={140} start={-30} size={64}>800 g</Txt>
    <Txt x={520} y={235} start={-30} size={56}>{Al('almonds')} : {Ca('cashews')} = 5 : 3</Txt>
    <Txt x={520} y={345} start={-30} size={54}>out: <span style={{ color: VIO }}>? g</span> mix</Txt>
    <Txt x={520} y={425} start={-30} size={54}>in: <span style={{ color: VIO }}>? g</span> {Ca('cashews')} only</Txt>
    <Txt x={520} y={530} start={-30} size={56}>{Al('almonds')} = {Ca('cashews')}</Txt>
    <Txt x={520} y={625} start={-30} size={60}>scoop = <span style={{ color: VIO }}>? g</span></Txt>
    <Choices y={740} start={-30} step={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={400} tick={TICK} />
  </>
);

// ================================================================ sol1-lost
const Lost: SceneComponent = ({ scene }) => {
  const BY = 170;
  const lines = Array.from({ length: 7 }, (_, k) => (
    <Seg key={k} x={BX + 150 * (k + 1) - 3} y={BY} w={6} h={BH} c="#fff" start={L(scene, 1, 0.1 + 0.03 * k)} />
  ));
  return (
    <>
      <Txt x={60} y={BY + 25} start={L(scene, 0, 0.3)} size={44} color={MUTED}>start</Txt>
      <Seg x={BX} y={BY} w={750} h={BH} c={ALM} start={L(scene, 0, 0.2)} ring={L(scene, 0, 0.5)} />
      <Seg x={BX + 750} y={BY} w={450} h={BH} c={CAS} tc="#5a4310" start={L(scene, 0, 0.25)} />
      <Txt x={BX + 20} y={BY - 62} start={L(scene, 0, 0.4)} size={48} color={ALM}>almonds</Txt>
      <Txt x={BX + 790} y={BY - 62} start={L(scene, 0, 0.45)} size={48} color={CAS_INK}>cashews</Txt>
      {lines}
      <Brace x={BX + 375} y={BY + BH + 10} w={736} text="500 g" color={ALM} start={L(scene, 2, 0.4)} />
      <Brace x={BX + 975} y={BY + BH + 10} w={436} text="300 g" color={CAS_INK} start={L(scene, 2, 0.6)} />
      <TexRow x={BX} y={410} tex="5 + 3 = 8" size={64} start={L(scene, 1, 0.15)} end={L(scene, 3, 0)} />
      <TexRow x={BX + 500} y={410} tex="800 \div 8 = 100" size={64} start={L(scene, 1, 0.5)} end={L(scene, 3, 0)} />
      <Txt x={60} y={565} start={L(scene, 3, 0.3)} size={44} color={MUTED}>end</Txt>
      <Seg x={BX} y={540} w={600} h={BH} c={ALM} start={L(scene, 3, 0.3)} text="almonds" />
      <Seg x={BX + 600} y={540} w={600} h={BH} c={CAS} tc="#5a4310" start={L(scene, 3, 0.35)} text="cashews" />
      <Brace x={BX + 300} y={660} w={580} text="400 g" color={ALM} start={L(scene, 3, 0.7)} />
      <Brace x={BX + 900} y={660} w={580} text="400 g" color={CAS_INK} start={L(scene, 3, 0.8)} />
      <TexRow x={BX} y={410} tex="800 \div 2 = 400" size={64} start={L(scene, 3, 0.45)} end={L(scene, 4, 0)} />
      <Seg x={BX + 600} y={BY} w={150} h={BH} c="transparent" start={L(scene, 4, 0.5)} ring={L(scene, 4, 0.5)} ringColor={RED} />
      <Txt x={BX + 570} y={BY - 70} start={L(scene, 4, 0.5)} size={50} color={RED}>− 100 g</Txt>
      <TexRow x={BX} y={410} tex="500 - 400 = 100" size={64} start={L(scene, 4, 0.2)} />
    </>
  );
};

// ================================================================ sol1-scoop
const ScoopS: SceneComponent = ({ scene }) => (
  <>
    <Parts x={BX} y={170} b={130} a={5} n={8} start={L(scene, 0, 0.1)} step={4} labels="20 g" labelStart={L(scene, 1, 0.75)} />
    <Brace x={BX + 325} y={310} w={630} text="5 parts" color={ALM} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)} />
    <Brace x={BX + 845} y={310} w={370} text="3 parts" color={CAS_INK} start={L(scene, 0, 0.75)} end={L(scene, 1, 0)} />
    <Txt x={BX} y={400} start={L(scene, 1, 0.15)} size={60}>5 parts = <span style={{ color: ALM }}>100 g</span></Txt>
    <Txt x={BX} y={485} start={L(scene, 1, 0.55)} size={60}>1 part = 20 g</Txt>
    <TexRow x={BX} y={590} tex="8 \times 20 = ?" size={76} start={L(scene, 2, 0.2)} />
    <Chip x={900} y={600} start={L(scene, 3, 0.2)} color={C.green} solid size={110}>160 g</Chip>
    <Chip x={1380} y={630} start={L(scene, 3, 0.45)} color={C.green} size={56}>C · 160</Chip>
    <Tick x={1690} y={638} start={L(scene, 3, 0.55)} />
    <Chime at={L(scene, 3, 0.95)} />
  </>
);

// ================================================================ sol1-check
const Check: SceneComponent = ({ scene }) => (
  <>
    <Txt x={BX} y={150} start={L(scene, 0, 0.3)} size={64}>{Al('almonds')}: − 100 g</Txt>
    <Txt x={BX} y={240} start={L(scene, 0, 0.6)} size={64}>{Ca('cashews')}: − 60 g</Txt>
    <TexRow x={BX} y={360} tex="300 - 60 + 160 = 400" size={68} start={L(scene, 1, 0.2)} color={CAS_INK} />
    <Seg x={BX} y={520} w={600} h={BH} c={ALM} start={L(scene, 1, 0.55)} text="almonds · 400 g" size={48} />
    <Seg x={BX} y={650} w={600} h={BH} c={CAS} tc="#5a4310" start={L(scene, 1, 0.6)} text="cashews · 400 g" size={48} />
    <Tick x={960} y={600} start={L(scene, 1, 0.85)} />
  </>
);

// ================================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const B = 110;
  return (
    <>
      <Chip x={BX} y={128} start={L(scene, 0, 0.15)} color={C.blue} size={44}>after the scoop</Chip>
      {Array.from({ length: 5 }, (_, i) => <Seg key={'a' + i} x={BX + i * B} y={200} w={B} h={B} c={ALM} start={L(scene, 0, 0.3 + 0.05 * i)} />)}
      {Array.from({ length: 3 }, (_, i) => <Seg key={'c' + i} x={BX + i * B} y={450} w={B} h={B} c={CAS} start={L(scene, 0, 0.5 + 0.05 * i)} />)}
      <Brace x={BX + 4 * B} y={318} w={2 * B - 12} text="2 extra" color={RED} start={L(scene, 1, 0.2)} />
      {Array.from({ length: 2 }, (_, i) => <Seg key={'n' + i} x={BX + (3 + i) * B} y={450} w={B} h={B} c={CAS} ring={L(scene, 1, 0.6)} ringColor={GRN} start={L(scene, 1, 0.55 + 0.1 * i)} />)}
      <TexRow x={BX} y={610} tex="5 + 3 + 2 = 10" size={68} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} />
      <TexRow x={BX} y={600} tex="800 \div 10 = 80" size={68} start={L(scene, 3, 0.2)} />
      <TexRow x={BX} y={695} tex="2 \times 80 = 160" size={68} start={L(scene, 3, 0.6)} />
      <Card x={1040} y={200} w={820} start={L(scene, 4, 0.2)} size={48} color={GRN}>after scoop: 1 part = 80 g</Card>
      <Card x={1040} y={310} w={820} start={L(scene, 4, 0.5)} size={48} color={MUTED}>full bag: 1 part = 100 g</Card>
      <Card x={1040} y={450} w={820} start={L(scene, 4, 0.7)} size={48} color={C.blue}>smaller parts: we split what was left</Card>
      <Card x={1040} y={620} w={820} start={L(scene, 5, 0.4)} size={48} color={GRN}>use it when the swap makes both equal</Card>
    </>
  );
};

// ================================================================ traps
const TrapChips: React.FC<{ scene: Scene }> = ({ scene }) => {
  const turn = [L(scene, 0, 0.1), L(scene, 4, 0.1), 0, L(scene, 1, 0.1), L(scene, 2, 0.1)]; // A B C D E (C is right: never red)
  return (
    <>
      {VALS.map(([l, v], i) => (
        <span key={l}>
          <Chip x={260 + i * 280} y={120} start={-30} end={turn[i] || undefined} color={C.ink} size={48}>{l} · {v}</Chip>
          {turn[i] > 0 && <Chip x={260 + i * 280} y={120} start={turn[i]} color={RED} solid size={48}>{l} · {v}</Chip>}
        </span>
      ))}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const B = 110;
  const e = L(scene, 3, 0.25);
  return (
    <>
      <TrapChips scene={scene} />
      {/* A: almonds lost only */}
      <Parts x={BX} y={290} b={B} a={5} n={8} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} step={2} ghostRest />
      <Brace x={BX + 275} y={408} w={540} text="100 g of almonds" color={ALM} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)} />
      <Txt x={BX} y={540} start={L(scene, 0, 0.65)} end={L(scene, 1, 0)} size={52} color={CAS_INK}>the cashews in the scoop are left out</Txt>
      {/* D: half and half, crossed, then 5/8 */}
      <Parts x={BX} y={290} b={B} a={4} n={8} start={L(scene, 1, 0.12)} end={L(scene, 2, 0)} step={2} />
      <Cross x={BX + 8 * B + 30} y={318} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} />
      <Parts x={BX} y={470} b={B} a={5} n={8} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} step={2} />
      <TexRow x={BX + 8 * B + 40} y={480} tex="\dfrac{5}{8}" size={84} start={L(scene, 1, 0.8)} end={L(scene, 2, 0)} />
      <TexRow x={BX} y={640} tex="100 \div \tfrac{1}{2} = 200" size={60} start={L(scene, 1, 0.4)} end={L(scene, 2, 0)} color={RED} />
      {/* E: the whole gap */}
      <Seg x={BX} y={290} w={750} h={90} c={ALM} start={L(scene, 2, 0.2)} end={L(scene, 4, 0)} wEnd={[e, e + 40, 600]} text="almonds" size={44} />
      <Seg x={BX} y={410} w={450} h={90} c={CAS} tc="#5a4310" start={L(scene, 2, 0.3)} end={L(scene, 4, 0)} wEnd={[e, e + 40, 600]} text="cashews" size={44} />
      <Txt x={1130} y={298} start={L(scene, 2, 0.25)} end={L(scene, 3, 0.1)} size={52} color={ALM}>500 g</Txt>
      <Txt x={1130} y={418} start={L(scene, 2, 0.35)} end={L(scene, 3, 0.1)} size={52} color={CAS_INK}>300 g</Txt>
      <TexRow x={BX} y={540} tex="500 - 300 = 200" size={68} start={L(scene, 2, 0.6)} end={L(scene, 4, 0)} color={RED} />
      <Txt x={1130} y={298} start={e + 40} end={L(scene, 4, 0)} size={52} color={ALM}>400 g</Txt>
      <Txt x={1130} y={418} start={e + 40} end={L(scene, 4, 0)} size={52} color={CAS_INK}>400 g</Txt>
      <TexRow x={BX + 700} y={540} tex="200 \div \tfrac{5}{8} = 320" size={60} start={L(scene, 2, 0.9)} end={L(scene, 3, 0.1)} color={RED} />
      <Txt x={BX} y={640} start={e + 20} end={L(scene, 4, 0)} size={52}>they meet in the middle</Txt>
      {/* B: 75 g */}
      <Txt x={BX} y={290} start={L(scene, 4, 0.2)} size={60}>{Al('almonds')} out: <span style={{ fontFamily: 'inherit' }}>5/8 × 120 = 75</span></Txt>
      <TexRow x={BX} y={390} tex="500 - 75 = 425" size={68} start={L(scene, 4, 0.4)} color={ALM} />
      <Txt x={BX} y={520} start={L(scene, 4, 0.65)} size={60} color={RED}>425 g left: need 400 g</Txt>
      <Cross x={BX + 760} y={518} start={L(scene, 4, 0.75)} />
    </>
  );
};

// ================================================================ variant
const PEA = '#d9a769';
const RAI = '#5b3a6e';
const Pea = (t: string) => <span style={{ color: '#a8702b' }}>{t}</span>;
const Rai = (t: string) => <span style={{ color: RAI }}>{t}</span>;

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Bag x={80} y={140} s={0.85} mix="snack" />
    <Txt x={520} y={140} start={L(scene, 0, 0.3)} size={64}>900 g</Txt>
    <Txt x={520} y={235} start={L(scene, 0, 0.6)} size={56}>{Pea('peanuts')} : {Rai('raisins')} = 2 : 1</Txt>
    <Txt x={520} y={345} start={L(scene, 1, 0.15)} size={54}>out: <span style={{ color: VIO }}>? g</span> mix</Txt>
    <Txt x={520} y={425} start={L(scene, 1, 0.6)} size={54}>in: <span style={{ color: VIO }}>? g</span> {Rai('raisins')} only</Txt>
    <Txt x={520} y={530} start={L(scene, 2, 0.1)} size={56}>{Pea('peanuts')} = {Rai('raisins')}</Txt>
    <Txt x={520} y={625} start={L(scene, 2, 0.55)} size={60}>scoop = <span style={{ color: VIO }}>? g</span></Txt>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Bag x={80} y={140} s={0.85} mix="snack" start={-30} />
    <Txt x={520} y={140} start={-30} size={64}>900 g</Txt>
    <Txt x={520} y={235} start={-30} size={56}>{Pea('peanuts')} : {Rai('raisins')} = 2 : 1</Txt>
    <Txt x={520} y={345} start={-30} size={54}>out: <span style={{ color: VIO }}>? g</span> mix</Txt>
    <Txt x={520} y={425} start={-30} size={54}>in: <span style={{ color: VIO }}>? g</span> {Rai('raisins')} only</Txt>
    <Txt x={520} y={530} start={-30} size={56}>{Pea('peanuts')} = {Rai('raisins')}</Txt>
    <Txt x={520} y={625} start={-30} size={60}>scoop = <span style={{ color: VIO }}>? g</span></Txt>
    <Countdown scene={scene} seconds={5} x={1560} y={400} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={BX} y={140} tex="\dfrac{2}{3} \times 900 = 600" size={68} start={L(scene, 0, 0.35)} />
    <TexRow x={BX} y={325} tex="900 \div 2 = 450" size={64} start={L(scene, 1, 0.1)} />
    <TexRow x={BX} y={410} tex="600 - 450 = 150" size={64} start={L(scene, 1, 0.5)} />
    <Txt x={BX} y={500} start={L(scene, 2, 0.45)} size={56}>2 parts = 150 g</Txt>
    <Txt x={BX} y={572} start={L(scene, 2, 0.75)} size={56}>1 part = 75 g</Txt>
    <Seg x={1100} y={250} w={140} h={140} c={PEA} tc="#4a2f10" start={L(scene, 2, 0.1)} label="75 g" labelStart={L(scene, 2, 0.8)} size={48} />
    <Seg x={1240} y={250} w={140} h={140} c={PEA} tc="#4a2f10" start={L(scene, 2, 0.15)} label="75 g" labelStart={L(scene, 2, 0.8)} size={48} />
    <Seg x={1380} y={250} w={140} h={140} c={RAI} start={L(scene, 2, 0.2)} label="75 g" labelStart={L(scene, 2, 0.8)} size={48} />
    <TexRow x={BX} y={650} tex="3 \times 75 = ?" size={72} start={L(scene, 3, 0.25)} />
    <Chip x={1000} y={640} start={L(scene, 4, 0.2)} color={C.green} solid size={110}>225 g</Chip>
    <Chime at={L(scene, 4, 0.95)} />
  </>
);

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Parts x={BX} y={170} b={130} a={5} n={8} start={L(scene, 0, 0.2)} />
    <Card x={BX} y={400} w={1300} start={L(scene, 1, 0.3)} size={58} color={C.blue}>lost weight ÷ share of the scoop</Card>
    <SignOff start={L(scene, 2, 0.1)} text="Happy snacking!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-lost': Lost,
  'sol1-scoop': ScoopS,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: bag of nuts, the scoop with "?" and an 800 g tag. Hook "Weigh the Swap?". No part boxes, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Weigh the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Swap?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Bag x={10} y={60} s={1.15} />
      <Scoop x={360} y={40} s={1.05} />
      <div style={{ position: 'absolute', left: 520, top: -30, fontSize: 150, fontWeight: 900, color: '#ef4343', lineHeight: 1 }}>?</div>
      <div style={{ position: 'absolute', left: 130, top: 500, background: C.violet, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 56, fontWeight: 900 }}>800 g</div>
    </div>
  </ThumbFrame>
);
