import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { AMB, Badge, Card, Chime, ChoiceChip, ChoiceRow, ERR, Eq, GREY, GRN, MarkIcon, SLUG, Strip, Tag, TICK, Tower, VIO, Vis, lineEnd, sq, wf } from './parts';
import { CalcRow, Clock, Grid, Wheel } from './figs';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [13, 37, 53, 73, 97];
const AMBER_TEX = '{\\color{#f59f0a}01}';
const VT = (t: string) => `{\\color{#7b61ff}${t}}`;
const GT = (t: string) => `{\\color{#0cc281}${t}}`;

/** The question prompt as a card: "What is the remainder when 13^(13^13) is divided by 100?" */
const Prompt: React.FC<{ size: number; mark?: number; base: string; exp: string }> = ({ size, mark, base, exp }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.26, whiteSpace: 'nowrap', fontSize: size, fontWeight: 700 }}>
    <span>What is the remainder when</span>
    <span style={{ display: 'inline-flex', alignItems: 'flex-start', lineHeight: 1 }}>
      <span style={{ marginTop: size * 0.45 }}>
        <Tex tex={base} size={size * 1.5} />
      </span>
      <Tex tex={exp} size={size * 1.4} />
    </span>
    <span>is divided by {mark !== undefined ? <Mark on={mark}>100</Mark> : '100'}?</span>
  </div>
);
const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; mark?: number; base?: string; exp?: string; start?: number }> = ({ x, y, w, size, mark, base = '13', exp = '13^{13}', start = 0 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: `${size * 0.28}px 30px`, display: 'flex', justifyContent: 'center' }}>
    <Prompt size={size} mark={mark} base={base} exp={exp} />
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = wf(scene, 0, 'number');
  return (
    <Bg>
      <Tower cx={960} y={100} o={ease(f, 2, 12)} />
      <Strip y={560} right={1560} o={ease(f, n, 14)} pulseAt={wf(scene, 0, 'how it ends')} />
      <Tag x={760} y={720} center start={wf(scene, 0, 'trillion')} color={VIO} size={56}>over 300 trillion digits</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulse = sq(scene, 2, 'thirteen thirty fifty seventy ninety');
  return (
    <Bg>
      <PromptCard x={160} y={150} w={1600} size={52} mark={wf(scene, 1, 'hundred')} start={4} />
      <ChoiceRow x={496} y={335} items={CH} size={56} start={() => 4} read={(i) => pulse[i] - 4} pulse={(i) => pulse[i]} />
      <Tower cx={700} y={475} s={0.6} glow={wf(scene, 1, 'raised')} divAt={wf(scene, 1, 'divided')} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s2 = at(scene, 2, 0);
  const nT = wf(scene, 0, 'power n', 1);
  return (
    <Bg>
      <PromptCard x={160} y={130} w={1600} size={48} start={-10} />
      <ChoiceRow x={532} y={298} items={CH} size={48} start={() => -10} />
      <Vis b={s2}>
        <Tower cx={420} y={425} s={0.8} boxAt={wf(scene, 0, 'giant')} tagAt={nT} />
        <Eq x={920} y={420} start={nT} tex={`= 13^{${VT('N')}}`} size={130} />
        <Eq x={920} y={600} start={wf(scene, 1, 'n is')} tex={`${VT('N')} = 13^{13}`} size={100} />
        <Tag x={920} y={740} start={wf(scene, 1, 'over')} color={VIO} size={52}>over 300 trillion</Tag>
      </Vis>
      <Vis a={s2}>
        <Strip y={450} right={1560} fadeAt={wf(scene, 2, 'remainder')} greenAt={wf(scene, 2, 'last two digits')} />
        <Tag x={960} y={640} center start={wf(scene, 2, 'remainder')} color={GRN} size={56}>remainder = last two digits</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <PromptCard x={160} y={140} w={1600} size={52} />
    <ChoiceRow x={160} y={325} items={CH} size={56} start={() => 4} />
    <Tower cx={460} y={460} s={0.75} divAt={-10} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- keep ----------
const GX = 120;
const GY = 215;
const Keep: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const [a1, a6, a9] = sq(scene, 1, 'one sixty nine', 'is');
  const keep1 = w(1, 'sixty', 0, 0, 1);
  const [h13, h0] = sq(scene, 2, 'thirteen hundreds', 'is');
  const [b8, b9, b7] = sq(scene, 3, 'eight ninety seven', 'is');
  const cellT: Record<number, number> = { 1: w(0, 'thirteen'), 2: keep1, 3: w(3, 'keep') };
  return (
    <Bg>
      <Grid x={GX} y={GY} show={0} hops={false} fill={(k) => cellT[k] ?? 1e9} />
      <Tag x={GX} y={128} start={w(0, 'keep')} color={GRN} size={48}>keep the last two digits</Tag>
      <CalcRow x={1060} y={215} start={w(1, 'times')} lead="13 \times 13 =" digits={[{ ch: '1', mode: 'drop', at: a1 }, { ch: '6', mode: 'keep', at: a6 }, { ch: '9', mode: 'keep', at: a9 }]} markAt={keep1} />
      <Tag x={1060} y={345} start={w(1, 'drop')} color={VIO} size={48}>drop the 100?</Tag>
      <CalcRow x={1060} y={445} start={w(2, 'times')} lead="100 \times 13 =" digits={[{ ch: '1', mode: 'drop', at: h13 }, { ch: '3', mode: 'drop', at: h13 }, { ch: '0', mode: 'drop', at: h0 }, { ch: '0', mode: 'drop', at: h0 }]} markAt={w(2, 'whole')} />
      <Card x={1060} y={565} w={800} start={w(2, 'whole hundreds')} color={GREY} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.2, padding: '12px 20px' }}>
        whole hundreds stay
        <br />
        whole hundreds
      </Card>
      <CalcRow x={1060} y={740} start={w(3, 'times')} lead="69 \times 13 =" digits={[{ ch: '8', mode: 'drop', at: b8 }, { ch: '9', mode: 'keep', at: b9 }, { ch: '7', mode: 'keep', at: b7 }]} markAt={w(3, 'keep')} />
    </Bg>
  );
};

// ---------- list ----------
const List: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const T: Record<number, number> = {};
  sq(scene, 0, 'sixty ninety zero seventeen twenty seventy forty').forEach((t, i) => (T[4 + i] = t));
  sq(scene, 1, 'thirty eighty fifty eighty fifty', 'next').forEach((t, i) => (T[11 + i] = t));
  sq(scene, 2, 'forty thirty twenty seventy zero').forEach((t, i) => (T[16 + i] = t));
  const flip = w(4, 'endings');
  const clockT = (j: number) => flip + 6 + j * 2;
  const one = w(3, 'is thirteen', 1);
  return (
    <Bg>
      <Grid
        x={GX}
        y={GY}
        show={-100}
        hops={false}
        fill={(k) => (k <= 3 ? -100 : (T[k] ?? 1e9))}
        fadeAt={flip}
        pulse={(k) => (k === 10 ? w(1, 'ten') : k === 20 ? w(2, 'twentieth') : k === 1 ? w(3, 'started') : undefined)}
      />
      <CalcRow x={1060} y={250} start={w(3, 'zero')} end={flip} lead={`${AMBER_TEX} \\times 13 =`} digits={[{ ch: '1', color: C.ink, at: one }, { ch: '3', color: C.ink, at: one }]} size={84} />
      <Tag x={1060} y={400} start={w(1, 'ten')} end={at(scene, 2, 0)} color={VIO} size={54}>10 steps so far</Tag>
      <Eq x={1060} y={400} start={w(2, 'twentieth')} end={flip} tex={`13^{20} \\text{ ends in } ${AMBER_TEX}`} size={76} />
      <Clock cx={520} cy={495} R={300} appear={clockT} arrowAt={flip + 50} />
      <Tag x={1060} y={400} start={w(4, 'repeat')} color={AMB} size={54}>20 steps per lap</Tag>
    </Bg>
  );
};

// ---------- cycle20 ----------
/** One equation whose parts appear at their own frames (earlier parts are phantoms, so nothing shifts). */
const Steps: React.FC<{ y: number; parts: string[]; at: number[] }> = ({ y, parts, at: a }) => (
  <>
    {parts.map((p, i) => (
      <Eq key={i} x={120} y={y} start={a[i]} tex={`${i ? `\\phantom{${parts.slice(0, i).join(' ')}} ` : ''}${p}`} size={60} />
    ))}
  </>
);
const Cycle20: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const L1 = at(scene, 1, 0);
  const L5 = at(scene, 5, 0);
  const L6 = at(scene, 6, 0);
  const t13 = w(1, 'thirteen');
  const t9 = w(1, 'leaves nine', 1);
  const t17 = w(2, 'leaves seventeen', 1);
  const t1 = w(3, 'leaves one', 1);
  const close = w(4, 'back');
  // wheel marker (L5): one step to 13
  const m13 = w(5, 'is thirteen', 1, 0, 1);
  const mark = f >= m13 ? 1 : null;
  // clock marker (L6, L7, L8): starts on 01, then thirteen steps
  const st = [...sq(scene, 6, 'thirteen sixty ninety sixty ninety zero', 'steps'), ...sq(scene, 7, 'seventeen twenty seventy forty thirty eighty'), w(8, 'fifty')];
  const pos = f < w(6, 'steps') ? null : st.reduce((a, t) => a + ease(f, t, 9), 0);
  const ans = w(8, 'fifty');
  const cT = w(8, 'choice', 1);
  return (
    <Bg>
      <Vis b={L6}>
        <Eq x={120} y={150} start={w(0, "n's")} end={w(5, 'leaves thirteen')} tex={`${VT('N')} \\text{ divided by } ${VT('20')} \\text{ leaves } ?`} size={64} />
        <Eq x={120} y={150} start={w(5, 'leaves thirteen')} tex={`${VT('N')} \\text{ divided by } ${VT('20')} \\text{ leaves } ${VT('13')}`} size={64} />
        <Vis b={L1}>
          <Tower cx={330} y={300} s={0.8} boxAt={w(0, 'floor')} />
        </Vis>
        <Wheel cx={1560} cy={450} R={165} show={w(0, 'trick')} fill={[t1, t13, t9, t17]} arc={[close, t9, t17, t1]} mark={mark} />
        <Vis a={L1} b={L5}>
          <Eq x={120} y={250} start={t13} tex="13 \text{ leaves } 13" size={64} />
          <Steps y={340} parts={['13 \\times 13', '= 169', '= 8 \\times 20 + 9', '\\to 9']} at={[w(1, 'times'), w(1, 'is one', 1), w(1, 'eight'), t9]} />
          <Steps y={430} parts={['9 \\times 13', '= 117 = 5 \\times 20 + 17', '\\to 17']} at={[w(2, 'multiply'), w(2, 'one'), t17]} />
          <Steps y={520} parts={['17 \\times 13', '= 221', '= 11 \\times 20 + 1', '\\to 1']} at={[w(3, 'times'), w(3, 'is two', 1), w(3, 'eleven'), t1]} />
          <Card x={120} y={610} w={900} start={w(2, 'full')} color={VIO} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', padding: '12px 20px' }}>
            full twenties stay full twenties
          </Card>
          <Eq x={120} y={722} start={w(4, 'times')} tex="1 \times 13 = 13" size={64} />
        </Vis>
        <Tag x={1560} y={725} center start={w(4, 'cycle')} color={AMB} size={56}>cycle of 4</Tag>
        <Vis a={L5}>
          <Eq x={120} y={290} start={w(5, 'our')} tex="N = 13^{13}" size={72} />
          <Eq x={120} y={420} start={w(5, 'three groups')} tex="13 = 3 \times 4 + 1" size={72} />
        </Vis>
      </Vis>
      <Vis a={L6}>
        <ChoiceRow x={960} y={150} items={CH} size={48} gap={12} start={() => -10} lit={(i) => (i === 2 ? cT : 1e9)} />
        <Clock cx={520} cy={495} R={300} appear={() => -100} pos={pos} glow={{ j: 13, at: ans }} />
        <Tag x={960} y={330} start={at(scene, 6, 0.05)} color={VIO} size={56}>N leaves 13: 13 steps</Tag>
        <Badge x={1440} y={620} start={ans} text="53" />
        <Chime at={lineEnd(scene, 8)} />
      </Vis>
    </Bg>
  );
};

// ---------- square ----------
const Square: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const [r1a, r1b, r1c] = sq(scene, 1, 'one sixty nine', 'is');
  const [r2a, r2b, r2c, r2d] = sq(scene, 2, 'four seven sixty one', 'is');
  const [r3a, r3b, r3c, r3d] = sq(scene, 3, 'three seven twenty one', 'eighth');
  const [r4a, r4b, r4c] = sq(scene, 4, 'four forty one', 'sixteenth');
  const [r5a, r5b, r5c, r5d] = sq(scene, 5, 'two five hundred one', 'is');
  const end = (t: number) => t + 16;
  const Ends: React.FC<{ y: number; start: number; k: string; v: string; color: string }> = ({ y, start, k, v, color }) => (
    <Card x={1090} y={y} w={780} start={start} color={color} style={{ padding: '6px 28px' }}>
      <Tex tex={`13^{${k}} \\text{ ends in } ${v}`} size={60} color={color} />
    </Card>
  );
  return (
    <Bg>
      <Tag x={120} y={130} start={w(0, 'jump')} end={at(scene, 5, 0)} color={VIO} size={48}>square to jump ahead</Tag>
      <Tag x={120} y={130} start={w(5, 'sixteen')} color={C.blue} size={48}>16 + 4 = 20</Tag>
      <CalcRow x={120} y={215} start={w(1, 'thirteen')} lead="13^{2} =" digits={[{ ch: '1', mode: 'drop', at: r1a }, { ch: '6', mode: 'keep', at: r1b }, { ch: '9', mode: 'keep', at: r1c }]} markAt={w(1, 'keep')} size={68} />
      <CalcRow x={120} y={330} start={w(2, 'times')} lead="13^{4} \to 69 \times 69 =" digits={[{ ch: '4', mode: 'drop', at: r2a }, { ch: '7', mode: 'drop', at: r2b }, { ch: '6', mode: 'keep', at: r2c }, { ch: '1', mode: 'keep', at: r2d }]} markAt={end(r2d)} size={68} />
      <CalcRow x={120} y={445} start={w(3, 'square')} lead="13^{8} \to 61 \times 61 =" digits={[{ ch: '3', mode: 'drop', at: r3a }, { ch: '7', mode: 'drop', at: r3b }, { ch: '2', mode: 'keep', at: r3c }, { ch: '1', mode: 'keep', at: r3d }]} markAt={end(r3d)} size={68} />
      <CalcRow x={120} y={560} start={w(4, 'square')} lead="13^{16} \to 21 \times 21 =" digits={[{ ch: '4', mode: 'drop', at: r4a }, { ch: '4', mode: 'keep', at: r4b }, { ch: '1', mode: 'keep', at: r4c }]} markAt={end(r4c)} size={68} />
      <CalcRow x={120} y={675} start={w(5, 'multiply')} lead="13^{20} \to 41 \times 61 =" digits={[{ ch: '2', mode: 'drop', at: r5a }, { ch: '5', mode: 'drop', at: r5b }, { ch: '0', mode: 'keep', color: AMB, at: r5c }, { ch: '1', mode: 'keep', color: AMB, at: r5d }]} markAt={end(r5d)} size={68} />
      <Ends y={215} start={w(1, 'keep')} k="2" v="69" color={GRN} />
      <Ends y={330} start={end(r2d) + 10} k="4" v="61" color={GRN} />
      <Ends y={445} start={end(r3d) + 10} k="8" v="21" color={GRN} />
      <Ends y={560} start={end(r4c) + 10} k="16" v="41" color={GRN} />
      <Card x={1090} y={675} w={780} start={end(r5d) + 10} color={AMB} style={{ padding: '6px 28px' }}>
        <Tex tex={`13^{20} \\text{ ends in } ${AMBER_TEX}`} size={60} />
      </Card>
    </Bg>
  );
};

// ---------- jump ----------
const Dots: React.FC<{ x: number; y: number; times: number[]; dim: number }> = ({ x, y, times, dim }) => {
  const f = useCurrentFrame();
  return (
    <div>
      {times.map((t, g) => {
        const n = g < 3 ? 4 : 1;
        const o = ease(f, t, 10);
        return Array.from({ length: n }, (_, d) => (
          <div key={`${g}-${d}`} style={{ position: 'absolute', left: x + g * 260 + (d % 2) * 94, top: y + Math.floor(d / 2) * 94, width: 84, height: 84, borderRadius: '50%', background: g < 3 ? VIO : GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * (g < 3 ? 1 - 0.65 * dim : 1), transform: `scale(${0.5 + 0.5 * o})` }}>
            13
          </div>
        ));
      })}
    </div>
  );
};
const Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const L2 = at(scene, 2, 0);
  const L3 = at(scene, 3, 0);
  const L4 = at(scene, 4, 0);
  const L5 = at(scene, 5, 0);
  const slide = ease(f, w(1, 'full'), 14);
  const rSlide = ease(f, w(1, 'away'), 14);
  const dim = ease(f, w(3, 'so'), 14);
  const g3 = w(3, 'groups');
  const dotT = [g3, g3 + 7, g3 + 14, w(3, 'more')];
  const leaves = w(3, 'each');
  const [, , d1, d2, d8, d1b] = sq(scene, 4, 'sixty one one two eighty one', 'times');
  const [e1, e5, e3] = sq(scene, 5, 'one fifty three', 'is');
  const e0 = w(5, 'thousand');
  return (
    <Bg>
      <Vis b={L2}>
        <CalcRow x={120} y={150} start={w(0, 'zero')} lead={`\\cdots ${AMBER_TEX} \\times \\cdots ${AMBER_TEX} = \\cdots ${AMBER_TEX}`} digits={[]} size={72} />
        <CalcRow x={120} y={265} start={w(1, 'twenty')} lead={`13^{20 + r} \\text{ ends like } 13^{r}`} digits={[]} size={64} />
        <div style={{ opacity: ease(f, w(1, 'ending'), 12) }}>
          <Tag x={120} y={375} start={-100} color={VIO} size={48}>N</Tag>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 230 + i * 250, top: 375, width: 230, height: 80, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${VIO}`, background: C.violetSoft, color: VIO, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - slide, transform: `translateY(${90 * slide}px)` }}>
              20
            </div>
          ))}
          <div style={{ position: 'absolute', left: 230 + 3 * 250 - 250 * rSlide * 3, top: 375, width: 200, height: 80, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${GRN}`, background: C.primarySoft, color: GRN, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            r
          </div>
        </div>
      </Vis>
      <Vis a={L2} b={L3}>
        <Tag x={120} y={130} start={w(2, 'divide')} color={VIO} size={48}>divided by 20</Tag>
        <CalcRow x={120} y={220} start={w(2, 'thirteen')} lead="13^{2} = 169 \to 9" digits={[]} size={76} />
        <CalcRow x={120} y={350} start={w(2, 'squared', 0, 0, 1)} lead="9 \times 9 = 81 \to 1" digits={[]} size={76} />
        <CalcRow x={120} y={480} start={w(2, 'fourth')} lead="13^{4} \to 1" digits={[]} size={76} />
      </Vis>
      <Vis a={L3} b={L4}>
        <Dots x={120} y={170} times={dotT} dim={dim} />
        {[0, 1, 2].map((g) => (
          <Tag key={g} x={120 + g * 260} y={365} start={leaves + g * 8} color={VIO} size={48}>
            leaves 1
          </Tag>
        ))}
        <div style={{ opacity: 1 - 0.65 * dim }}>
          <Eq x={120} y={475} start={g3} tex={`${VT('N')} = 13^{4} \\times 13^{4} \\times 13^{4} \\times 13`} size={64} />
        </div>
        <Tag x={120} y={600} start={w(3, 'leaves')} color={VIO} size={56}>N leaves 13</Tag>
      </Vis>
      <Vis a={L4} b={L5}>
        <Eq x={120} y={150} start={w(4, 'thirteen')} tex="13 = 8 + 4 + 1" size={72} />
        <Eq x={120} y={270} start={w(4, 'plus', 0, 0, 1)} tex="13^{13} = 13^{8} \times 13^{4} \times 13" size={72} />
        <CalcRow x={120} y={410} start={w(4, 'twenty')} lead="13^{8} \times 13^{4} \to 21 \times 61 =" digits={[{ ch: '1', mode: 'drop', at: d1 }, { ch: '2', mode: 'drop', at: d2 }, { ch: '8', mode: 'keep', at: d8 }, { ch: '1', mode: 'keep', at: d1b }]} markAt={d8} size={64} />
      </Vis>
      <Vis a={L5}>
        <Tag x={120} y={150} start={w(5, 'keep')} color={GRN} size={56}>keep 81</Tag>
        <CalcRow x={120} y={250} start={w(5, 'times')} lead="81 \times 13 =" digits={[{ ch: '1', mode: 'drop', at: e1 }, { ch: '0', mode: 'drop', at: e0 }, { ch: '5', mode: 'keep', at: e5 }, { ch: '3', mode: 'keep', at: e3 }]} markAt={e5} size={70} />
        <Badge x={1440} y={280} start={w(5, 'fifty', 0, 0, 1)} text="53" />
        <Chime at={lineEnd(scene, 5)} />
        <Card x={460} y={440} w={1000} start={at(scene, 6, 0.3)} color={VIO} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>
          long list? square to jump ahead
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TX = 730;
const TY = 170;
const TrapCard: React.FC<{ a: number; b?: number; color?: string; children: React.ReactNode }> = ({ a, b, color = ERR, children }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: TX, top: TY, width: 1110, height: 640, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${color}`, background: 'rgba(255,255,255,0.7)' }} />
    {children}
  </Vis>
);
/** The right half of the 20-spot clock (10 steps) shaded. */
const HalfLap: React.FC<{ cx: number; cy: number; R: number; at: number; end: number }> = ({ cx, cy, R, at: a, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (1 - ease(f, end, 8));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 0.3 * o }}>
      <path d={`M ${cx} ${cy - R} A ${R} ${R} 0 0 1 ${cx} ${cy + R}`} fill="none" stroke={AMB} strokeWidth={100} />
    </svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const s = (l: number) => at(scene, l, 0);
  const CX = TX + 50;
  const X = (start: number) => <MarkIcon ok={false} size={64} x={CX + 260} y={TY + 42} start={start} />;
  const marks = [
    { j: 1, color: ERR, at: w(0, 'one step'), end: s(2) },
    { j: 3, color: ERR, at: w(2, 'step'), end: s(3) },
    { j: 9, color: ERR, at: w(4, 'nine'), end: s(5) },
    { j: 11, color: ERR, at: w(5, 'step'), end: 1e9 },
  ];
  const f = useCurrentFrame();
  const [wt13, wt9, wt17, wt1] = sq(scene, 5, 'thirteen nine seventeen one', 'only');
  return (
    <Bg>
      <HalfLap cx={385} cy={505} R={285} at={w(2, 'half')} end={s(3)} />
      <Clock cx={385} cy={505} R={285} appear={() => -100} marks={marks} />
      {/* A */}
      <TrapCard a={s(0)} b={s(2)}>
        <ChoiceChip x={CX} y={TY + 40} letter="A" value={13} start={w(0, 'thirteen')} />
        <CalcRow x={CX} y={TY + 150} start={w(0, 'divided')} lead="N \text{ divided by } 4 \text{ leaves } 1" digits={[]} size={64} />
        <CalcRow x={CX} y={TY + 270} start={w(0, 'one step')} lead="\text{step } 1 \to 13" digits={[]} size={76} />
        <Tag x={CX} y={TY + 390} start={w(1, 'last')} color={GRN} size={48}>last digit: cycle of 4</Tag>
        <Tag x={CX} y={TY + 480} start={w(1, 'last', 0, 0, 1)} color={VIO} size={48}>last two digits: cycle of 20</Tag>
        {X(w(1, 'for', 0, 0, 1))}
      </TrapCard>
      {/* E */}
      <TrapCard a={s(2)} b={s(3)}>
        <ChoiceChip x={CX} y={TY + 40} letter="E" value={97} start={w(2, 'ninety')} />
        <CalcRow x={CX} y={TY + 150} start={w(2, 'divided')} lead="N \text{ divided by } 10 \text{ leaves } 3" digits={[]} size={64} />
        <CalcRow x={CX} y={TY + 270} start={w(2, 'step')} lead="\text{step } 3 \to 97" digits={[]} size={76} />
        <Tag x={CX} y={TY + 420} start={w(2, 'half')} color={VIO} size={52}>10 steps = half a lap</Tag>
        {X(w(2, 'but'))}
      </TrapCard>
      {/* D */}
      <TrapCard a={s(3)} b={s(5)}>
        <ChoiceChip x={CX} y={TY + 40} letter="D" value={73} start={w(3, 'seventy')} />
        <CalcRow x={CX} y={TY + 150} start={w(3, 'climbing')} lead="(13^{13})^{13}" digits={[]} size={76} />
        <CalcRow x={CX} y={TY + 280} start={w(4, 'thirteen')} lead="= 13^{169}" digits={[]} size={76} />
        <CalcRow x={CX} y={TY + 370} start={w(4, 'eight')} lead="169 = 8 \times 20 + 9" digits={[]} size={64} />
        <Eq x={CX + 620} y={TY + 370} start={w(4, 'nine')} tex="\text{step } 9 \to 73" size={64} color={ERR} />
        <Eq x={CX} y={TY + 460} start={w(4, 'but')} tex="13^{13^{13}}" size={96} />
        <Tag x={CX + 430} y={TY + 490} start={w(4, 'top')} color={VIO} size={48}>top power first</Tag>
        {X(w(4, 'but'))}
      </TrapCard>
      {/* B */}
      <TrapCard a={s(5)}>
        <ChoiceChip x={CX} y={TY + 40} letter="B" value={37} start={w(5, 'thirty')} />
        <CalcRow x={CX} y={TY + 150} start={w(5, 'step')} lead="\text{step } 11 \to 37" digits={[]} size={76} />
        <Tag x={CX} y={TY + 290} start={w(5, 'only')} color={VIO} size={48}>N leaves 13, 9, 17 or 1</Tag>
        <Wheel cx={1560} cy={450} R={130} r={48} show={w(5, 'only')} fill={[wt1, wt13, wt9, wt17]} arc={[wt13, wt9, wt17, wt1]} xLabel={false} />
        <div style={{ position: 'absolute', left: 1560 - 55, top: 720 - 55, width: 110, height: 110, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${ERR}`, color: ERR, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, w(5, 'never'), 10) }}>
          11
          <svg width={110} height={110} style={{ position: 'absolute', left: -6, top: -6 }}>
            <path d="M 12 98 L 98 12" stroke={ERR} strokeWidth={8} strokeLinecap="round" />
          </svg>
        </div>
        {X(w(5, 'but'))}
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => (
  <Bg>
    <PromptCard x={160} y={230} w={1600} size={52} base="9" exp="9^{9}" />
    <Tower cx={760} y={430} s={0.9} base="9" exp="9^{9}" divAt={-10} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <PromptCard x={160} y={140} w={1600} size={52} base="9" exp="9^{9}" />
    <Tower cx={560} y={360} s={0.9} base="9" exp="9^{9}" divAt={-10} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const W9 = [9, 81, 29, 61, 49, 41, 69, 21, 89, 1];
const lab9 = (k: number) => { const e = W9[k - 1]; return e < 10 ? `0${e}` : String(e); };
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const L2 = at(scene, 2, 0);
  const L3 = at(scene, 3, 0);
  const L4 = at(scene, 4, 0);
  const [e8, e1, e7, e2, e9] = sq(scene, 0, 'eighty one seven twenty nine', 'is');
  const fill: number[] = [0, w(0, 'nine'), e8, w(0, 'twenty', 0, 0, 1), ...sq(scene, 1, 'sixty forty forty sixty twenty eighty zero')];
  const s0 = w(3, 'steps');
  const s1 = w(3, 'before');
  const gap = Math.max(6, Math.floor((s1 - s0 - 8) / 8));
  const ans = w(4, 'eighty');
  const steps = [...Array.from({ length: 8 }, (_, i) => s0 + i * gap), ans];
  const pos = f < s0 ? null : steps.reduce((a, t) => a + ease(f, t, 9), 0);
  const cx = 560;
  const cy = 465;
  const R = 300;
  const r = 62;
  const sp = (j: number) => {
    const a = ((-90 + 36 * j) * Math.PI) / 180;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
  };
  const g = ease(f, ans, 10);
  return (
    <Bg>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={6} opacity={ease(f, w(0, 'same'), 14)} />
      </svg>
      {Array.from({ length: 10 }, (_, j) => {
        const k = j === 0 ? 10 : j;
        const p = sp(j);
        const v = ease(f, fill[k], 8);
        const amber = k === 10;
        const gl = k === 9 ? g : 0;
        return (
          <div key={j} style={{ position: 'absolute', left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: gl > 0.3 ? C.primarySoft : C.card, border: `5px solid ${amber ? AMB : GRN}`, boxShadow: gl > 0.02 ? `0 0 ${34 * gl}px ${8 * gl}px rgba(12,194,129,${0.55 * gl})` : '0 3px 10px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: amber ? AMB : GRN, opacity: v, transform: `scale(${(0.5 + 0.5 * v) * (1 + 0.18 * gl)})` }}>
            {lab9(k)}
          </div>
        );
      })}
      {pos !== null && (() => {
        const p = sp(pos);
        return <div style={{ position: 'absolute', left: p.x - r - 11, top: p.y - r - 11, width: 2 * r + 22, height: 2 * r + 22, boxSizing: 'border-box', borderRadius: '50%', border: `9px solid ${VIO}`, boxShadow: '0 0 18px rgba(123,97,255,0.45)' }} />;
      })()}
      <Tag x={cx} y={445} center start={w(1, 'loop')} color={AMB} size={56}>loop of 10</Tag>
      <Vis b={L2}>
        <CalcRow x={1000} y={250} start={w(0, 'times')} lead="9 \times 9 =" digits={[{ ch: '8', at: e8 }, { ch: '1', at: e1 }]} size={70} />
        <CalcRow x={1000} y={370} start={w(0, 'times', 0, 0, 1)} lead="81 \times 9 =" digits={[{ ch: '7', mode: 'drop', at: e7 }, { ch: '2', mode: 'keep', at: e2 }, { ch: '9', mode: 'keep', at: e9 }]} markAt={w(0, 'keep')} size={70} />
      </Vis>
      <Vis a={L2} b={L3}>
        <Eq x={1000} y={190} start={w(2, 'divide')} tex="9^{9} \text{ divided by } 10" size={64} />
        {[`9^{1} = ${GT('9')}`, `9^{2} = 8${GT('1')}`, `9^{3} = 72${GT('9')}`, `9^{4} = 656${GT('1')}`].map((t, i) => (
          <Eq key={i} x={1000} y={290 + i * 80} start={w(2, 'odd') + i * 8} tex={t} size={60} />
        ))}
        <Tag x={1000} y={640} start={w(2, 'end')} color={GRN} size={52}>odd power ends in 9</Tag>
        <Tag x={1000} y={730} start={w(2, 'leaves')} color={VIO} size={52}>leaves 9</Tag>
      </Vis>
      <Vis a={L3}>
        <Tag x={1000} y={330} start={at(scene, 3, 0.05)} color={VIO} size={56}>leaves 9: take 9 steps</Tag>
      </Vis>
      <Vis a={L4}>
        <Badge x={1440} y={620} start={ans} text="89" />
        <Chime at={lineEnd(scene, 4)} />
      </Vis>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={180} y={190} w={1560} start={wf(scene, 0, 'find')} color={GRN} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '20px 36px' }}>
      find the cycle length first
    </Card>
    <Card x={180} y={350} w={1560} start={wf(scene, 1, 'then')} color={AMB} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '20px 36px' }}>
      only the exponent's remainder matters
      <div style={{ marginTop: 8 }}>power on top? it has its own cycle</div>
    </Card>
    <Tower cx={960} y={590} s={0.65} glow={wf(scene, 1, 'power')} />
    <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  keep: Keep,
  list: List,
  cycle20: Cycle20,
  square: Square,
  jump: Jump,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

// Keep a number glued to the word after it ("last 2 / digits" never splits).
const glue = (t: Timeline): Timeline => ({ ...t, scenes: t.scenes.map((sc) => ({ ...sc, lines: sc.lines.map((l) => ({ ...l, caption: l.caption.replace(/(\d) (?=\S)/g, '$1\u00a0') })) })) });
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={glue(timeline)} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: the tower over blank digit slots ending in "? ?" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[<span key="a">Unlucky</span>, <span key="c" style={{ color: ERR }}>Tower</span>]}
  >
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Tower cx={215} y={40} s={0.85} />
      <div style={{ position: 'absolute', left: 410, top: 270, whiteSpace: 'nowrap', fontSize: 66, fontWeight: 900, color: GRN, lineHeight: 1.05 }}>
        divided
        <br />
        by 100
      </div>
      <svg viewBox="0 0 660 200" style={{ position: 'absolute', left: 0, top: 440, width: '100%', height: 200 }}>
        {[0, 1].map((i) => <rect key={i} x={6 + i * 100} y={20} width={84} height={104} rx={16} fill="#fff" stroke={GREY} strokeWidth={6} opacity={0.6} />)}
        <text x={272} y={90} textAnchor="middle" fontSize={64} fontWeight={900} fill={GREY}>⋯</text>
        <rect x={350} y={20} width={110} height={110} rx={20} fill={C.primarySoft} stroke={GRN} strokeWidth={8} />
        <text x={405} y={103} textAnchor="middle" fontSize={84} fontWeight={900} fill={GRN}>?</text>
        <rect x={490} y={20} width={110} height={110} rx={20} fill={C.primarySoft} stroke={GRN} strokeWidth={8} />
        <text x={545} y={103} textAnchor="middle" fontSize={84} fontWeight={900} fill={GRN}>?</text>
      </svg>
    </div>
  </ThumbFrame>
);
