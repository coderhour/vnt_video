import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ab, AM, Bar, Card, Chip, Choices, Cross, EqSplit, GR, Lbl, NEVER, ON, OK, PU, RED, Svg, TexAt, TICK, Under, wf, lineEnd, win } from './parts';

void lineEnd;
const X0 = 160, U = 3200; // the big bar: 1/2 = 1600 px, 1/n = 3200/n px

/** Bracket over the whole bar, with the total on top. */
const Total: React.FC<{ y: number; start: number; tex: string; end?: number }> = ({ y, start, tex, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return (
    <>
      <Svg><g stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none" opacity={o}><path d={`M ${X0} ${y + 40} V ${y + 10} H 1760 V ${y + 40}`} /></g></Svg>
      <TexAt x={960} y={y - 190} start={start} end={end} tex={tex} size={72} align="center" />
    </>
  );
};

// ============================================================ intro: the share bar
export const Intro: SceneComponent = ({ scene }) => {
  const q = String.raw`\dfrac{1}{?}`;
  const card = scene.lines[1].from; // the question card takes over here, so it is up before frame 240
  return (
    <>
      <Total y={330} start={wf(scene, 0, 'one half')} end={card} tex={String.raw`\dfrac12`} />
      <Bar x={X0} y={390} U={U} tot={2} h={110} labSize={72} end={card} pieces={[
        { n: 3, col: GR, t: wf(scene, 0, 'three'), lab: q },
        { n: 10, col: PU, t: wf(scene, 0, 'each'), lab: q },
        { n: 15, col: AM, t: wf(scene, 0, 'over'), lab: q },
      ]} />
      <QCard start={card} />
      <Choices x={100} y={600} size={56} show={() => card} />
      <Chip x={560} y={725} start={wf(scene, 1, 'more than')} color={C.muted} size={56} align="center">More than 20</Chip>
      <Chip x={1360} y={725} start={wf(scene, 1, 'fewer')} color={C.muted} size={56} align="center">20 or fewer</Chip>
    </>
  );
};

// ============================================================ question
const EQ = String.raw`\dfrac1a+\dfrac1b+\dfrac1c=\dfrac12`;
/** The full prompt; the marks are the frames at which its key words light up. */
const QCard: React.FC<{ start: number; ordered?: number; positive?: number; eq?: number }> = ({ start, ordered = NEVER, positive = NEVER, eq = NEVER }) => (
  <>
    <Card x={100} y={130} w={1720} h={420} start={start} />
    <Ab x={150} y={155} start={start} style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.4 }}>
      How many <Under on={ordered}>ordered triples</Under> (<i>a</i>, <i>b</i>, <i>c</i>) of{' '}
      <Under on={positive}>positive integers</Under> satisfy
    </Ab>
    <Ab x={960} y={275} start={start} align="center"><Under block on={eq}><Tex tex={`${EQ}\\,?`} size={88} /></Under></Ab>
  </>
);
const CHW = ['ten', 'thirty six', 'forty five', 'forty six', 'sixty'];
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard start={ON} positive={wf(scene, 0, 'positive whole')} eq={wf(scene, 1, 'one over a')} ordered={wf(scene, 1, 'ordered triples')} />
    <Choices x={100} y={600} size={56} show={() => ON} glow={(i) => [wf(scene, 2, CHW[i]), wf(scene, 2, CHW[i], 0, 22)]} />
    <Chip x={960} y={740} start={wf(scene, 3, 'vantee')} color={GR} align="center">Hi, I&apos;m Vantee.</Chip>
  </>
);

// ============================================================ asked: (4, 8, 8) and (8, 4, 8)
const w4 = U / 4, w8 = U / 8;
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t4, t8a, t8b] = [wf(scene, 0, 'four'), wf(scene, 0, 'eight'), wf(scene, 0, 'eight', 0, 0, 1)];
  const sw = ease(f, wf(scene, 1, 'eight four eight'), 22);
  const colL = (p: number) => X0 + p;
  const y = 200, h = 90;
  const box = (l: number, w: number, c: string, t: number, tex: string) => {
    const o = ease(f, t, 10);
    return o > 0 && (
      <div key={tex + l} style={{ opacity: o }}>
        <div style={{ position: 'absolute', left: colL(l), top: y, width: w, height: h, boxSizing: 'border-box', background: `${c}73`, border: `5px solid ${c}`, borderRadius: 14 }} />
        <div style={{ position: 'absolute', left: colL(l) + w / 2, top: y + h + 14, transform: 'translateX(-50%)' }}><Tex tex={tex} size={56} color={c} /></div>
      </div>
    );
  };
  return (
    <>
      <div style={{ position: 'absolute', left: X0, top: y, width: U / 2, height: h, boxSizing: 'border-box', border: `5px solid ${C.ink}`, borderRadius: 14 }} />
      {box(sw * w8, w4, GR, t4, String.raw`\dfrac14`)}
      {box(w4 * (1 - sw) + 0 * sw, w8, PU, t8a, String.raw`\dfrac18`)}
      {box(w4 + w8, w8, AM, t8b, String.raw`\dfrac18`)}
      <EqSplit x={960} y={470} align="center" size={64} parts={[
        [String.raw`\textcolor{#0cc281}{\dfrac14}`, wf(scene, 0, 'one over four')],
        [String.raw`+\textcolor{#7b61ff}{\dfrac18}`, wf(scene, 0, 'plus one over eight')],
        [String.raw`+\textcolor{#f59f0a}{\dfrac18}`, wf(scene, 0, 'plus one over eight', 0, 0, 1)],
        [String.raw`=\dfrac12`, wf(scene, 0, 'one half', 0, 0, 0)],
      ]} />
      <Chip x={420} y={640} start={wf(scene, 0, 'four eight eight')} color={GR} size={72} align="center">(4, 8, 8)</Chip>
      <Chip x={1500} y={640} start={wf(scene, 1, 'eight four eight')} color={PU} size={72} align="center">(8, 4, 8)</Chip>
      <TexAt x={960} y={650} start={wf(scene, 1, 'eight four eight')} tex={String.raw`\ne`} size={80} align="center" />
      <Lbl x={960} y={770} start={wf(scene, 1, 'different triple')} size={52} color={PU} align="center">different triple</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={100} y={150} start={ON} size={52} weight={700} style={{ whiteSpace: 'normal', width: 1150, lineHeight: 1.35 }}>
      How many ordered triples (<i>a</i>, <i>b</i>, <i>c</i>) of positive integers satisfy
    </Lbl>
    <TexAt x={100} y={325} start={ON} tex={`${EQ}\\,?`} size={72} />
    <Choices x={100} y={580} size={56} show={() => ON} />
    <Countdown scene={scene} seconds={5} x={1500} y={540} tick={TICK} />
  </>
);

// ============================================================ solution 1: sort, then the smallest number is small
const Strike: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Cross x={x} y={y} start={start} size={90} slash />;
export const SolLimit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e3 = wf(scene, 3, 'if'), e4 = wf(scene, 4, 'one over two') - 6;
  const steps = (
    <>
      <Chip x={760} y={275} start={wf(scene, 0, 'sort', 0, 0, 0)} end={e3} color={GR} solid size={56} align="center">1 sort</Chip>
      <Chip x={1160} y={275} start={wf(scene, 0, 'shuffle')} end={e3} color={PU} size={56} align="center">2 shuffle</Chip>
    </>
  );
  const chips = [1, 2, 3, 4, 5, 6];
  const cx = (i: number) => 585 + i * 150;
  return (
    <>
      <TexAt x={960} y={90} start={ON} tex={EQ} size={64} align="center" />
      {steps}
      <TexAt x={960} y={390} start={wf(scene, 1, 'at most')} end={e3} tex={String.raw`a\le b\le c`} size={80} align="center" />
      {/* L2: the green piece is the longest or tied */}
      <Bar x={X0} y={540} U={U} tot={2} start={wf(scene, 2, 'now') - 10} end={e3} labSize={56} pieces={[
        { n: 4, col: GR, t: wf(scene, 2, 'now'), lab: String.raw`\dfrac1a` },
        { n: 8, col: PU, t: wf(scene, 2, 'biggest') - 20, lab: String.raw`\dfrac1b` },
        { n: 8, col: AM, t: wf(scene, 2, 'biggest') - 10, lab: String.raw`\dfrac1c` },
      ]} />
      <Lbl x={X0 + 400} y={554} start={wf(scene, 2, 'biggest share')} end={e3} size={52} color={C.ink} align="center">biggest</Lbl>
      {/* L3: three shares of 1/7 do not fill the half */}
      <Bar x={X0} y={330} U={U} tot={2} start={e3} end={e4} labSize={56} pieces={[
        { n: 7, col: GR, t: wf(scene, 3, 'seven'), lab: String.raw`\dfrac17` },
        { n: 7, col: PU, t: wf(scene, 3, 'seven') + 8, lab: String.raw`\dfrac17` },
        { n: 7, col: AM, t: wf(scene, 3, 'seven') + 16, lab: String.raw`\dfrac17` },
      ]} />
      {f >= wf(scene, 3, 'less than') && f < e4 && (
        <div style={{ position: 'absolute', left: X0 + 3 * (U / 7), top: 330, width: U / 2 - 3 * (U / 7), height: 90, boxSizing: 'border-box', background: `${RED}33`, border: `5px dashed ${RED}`, borderRadius: 14, opacity: ease(f, wf(scene, 3, 'less than'), 10) }} />
      )}
      <EqSplit x={960} y={610} align="center" size={72} end={e4} color={RED} parts={[
        [String.raw`\dfrac37`, wf(scene, 3, 'three over seven')],
        [String.raw`<\dfrac12`, wf(scene, 3, 'less than')],
      ]} />
      {/* L4: 1/2 alone fills the bar */}
      <Bar x={X0} y={330} U={U} tot={2} start={e4} labSize={56} pieces={[{ n: 2, col: C.muted, t: wf(scene, 4, 'uses up'), lab: String.raw`\dfrac12` }]} />
      {chips.map((v, i) => {
        const bad = v <= 2;
        const t = bad ? wf(scene, 4, 'alone') : wf(scene, 4, ['three', 'four', 'five', 'six'][i - 2]);
        return (
          <Ab key={v} x={cx(i)} y={610} start={t} align="center">
            <div style={{ width: 120, height: 110, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: bad ? '#fff' : GR, color: bad ? RED : '#fff', border: `5px solid ${bad ? RED : GR}` }}>{v}</div>
          </Ab>
        );
      })}
      {[0, 1].map((i) => <Strike key={i} x={cx(i)} y={665} start={wf(scene, 4, 'more than') + i * 6} />)}
      <Lbl x={960} y={760} start={wf(scene, 4, 'six')} size={52} color={GR} align="center">a is 3, 4, 5 or 6</Lbl>
    </>
  );
};
void NEVER; void OK; void AM;
