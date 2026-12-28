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
const CH = [3, 27, 43, 83, 87];
const AMBER_TEX = '{\\color{#f59f0a}01}';
const VT = (t: string) => `{\\color{#7b61ff}${t}}`;
const GT = (t: string) => `{\\color{#0cc281}${t}}`;
const BIG = 'rgba(0,0,0,0)';
void BIG;

/** The question prompt as a card: "What is the remainder when 3^(3^27) is divided by 100?" */
const Prompt: React.FC<{ size: number; mark?: number; base: string }> = ({ size, mark, base }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.26, whiteSpace: 'nowrap', fontSize: size, fontWeight: 700 }}>
    <span>What is the remainder when</span>
    <span style={{ display: 'inline-flex', alignItems: 'flex-start', lineHeight: 1 }}>
      <span style={{ marginTop: size * 0.45 }}>
        <Tex tex={base} size={size * 1.5} />
      </span>
      <Tex tex="3^{27}" size={size * 1.4} />
    </span>
    <span>is divided by {mark !== undefined ? <Mark on={mark}>100</Mark> : '100'}?</span>
  </div>
);
const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; mark?: number; base?: string; start?: number }> = ({ x, y, w, size, mark, base = '3', start = 0 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: `${size * 0.28}px 30px`, display: 'flex', justifyContent: 'center' }}>
    <Prompt size={size} mark={mark} base={base} />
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
      <Tag x={760} y={720} center start={wf(scene, 0, 'three trillion')} color={VIO} size={56}>over 3 trillion digits</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulse = sq(scene, 2, 'three twenty forty eighty eighty');
  return (
    <Bg>
      <PromptCard x={160} y={150} w={1600} size={52} mark={wf(scene, 1, 'hundred')} start={4} />
      <ChoiceRow x={480} y={335} items={CH} size={56} start={() => 4} read={(i) => pulse[i] - 4} pulse={(i) => pulse[i]} />
      <Tower cx={780} y={475} s={0.6} glow={wf(scene, 1, 'raised')} divAt={wf(scene, 1, 'divided')} />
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
      <ChoiceRow x={560} y={298} items={CH} size={48} start={() => -10} />
      <Vis b={s2}>
        <Tower cx={420} y={425} s={0.8} boxAt={wf(scene, 0, 'giant')} tagAt={nT} />
        <Eq x={880} y={420} start={nT} tex={`= 3^{${VT('N')}}`} size={130} />
        <Eq x={880} y={600} start={wf(scene, 1, 'n is')} tex={`${VT('N')} = 3^{27}`} size={100} />
        <Tag x={880} y={740} start={wf(scene, 1, 'more than')} color={VIO} size={52}>more than 7 trillion</Tag>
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
const GX = 110;
const GY = 215;
const Keep: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const c14 = sq(scene, 1, 'three nine twenty eighty');
  const [tT, d2, d4, d3] = sq(scene, 1, 'times two forty three', 'next');
  const cellT: Record<number, number> = { 1: c14[0], 2: c14[1], 3: c14[2], 4: c14[3], 5: w(2, 'forty'), 6: w(4, 'twenty', 0, 0, 1) };
  const [s6, s0, s0b] = sq(scene, 3, 'six hundred', 'times');
  void s0b;
  const [o1, o2, o9] = sq(scene, 4, 'one twenty nine', 'is');
  return (
    <Bg>
      <Grid x={GX} y={GY} show={0} fill={(k) => cellT[k] ?? 1e9} />
      <Tag x={GX} y={128} start={w(0, 'keep')} color={GRN} size={48}>keep the last two digits</Tag>
      <CalcRow x={1060} y={215} start={sq(scene, 1, 'eighty', 'next')[0]} lead="81 \times 3 =" digits={[{ ch: '2', mode: 'drop', at: d2 }, { ch: '4', mode: 'keep', at: d4 }, { ch: '3', mode: 'keep', at: d3 }]} markAt={w(2, 'keep')} />
      <Tag x={1060} y={345} start={w(2, 'drop')} color={VIO} size={48}>drop the 200?</Tag>
      <CalcRow x={1060} y={445} start={w(3, 'two hundred')} lead="200 \times 3 =" digits={[{ ch: '6', mode: 'drop', at: s6 }, { ch: '0', mode: 'drop', at: s0 }, { ch: '0', mode: 'drop', at: s0 }]} markAt={w(3, 'whole')} />
      <Card x={1060} y={565} w={800} start={w(3, 'whole hundreds')} color={GREY} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.2, padding: '12px 20px' }}>
        whole hundreds stay
        <br />
        whole hundreds
      </Card>
      <CalcRow x={1060} y={740} start={w(4, 'times')} lead="43 \times 3 =" digits={[{ ch: '1', mode: 'drop', at: o1 }, { ch: '2', mode: 'keep', at: o2 }, { ch: '9', mode: 'keep', at: o9 }]} markAt={w(4, 'keep')} />
      <div style={{ display: 'none' }}>{tT}</div>
    </Bg>
  );
};

// ---------- list ----------
const List: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const T: Record<number, number> = {};
  sq(scene, 0, 'eighty sixty eighty forty').forEach((t, i) => (T[7 + i] = t));
  sq(scene, 1, 'forty forty twenty sixty zero twenty').forEach((t, i) => (T[11 + i] = t));
  sq(scene, 2, 'sixty eighty sixty zero').forEach((t, i) => (T[17 + i] = t));
  const flip = w(4, 'endings');
  const clockT = (j: number) => flip + 6 + j * 2;
  return (
    <Bg>
      <Grid
        x={GX}
        y={GY}
        show={-100}
        fill={(k) => (k <= 6 ? -100 : (T[k] ?? 1e9))}
        fadeAt={flip}
        pulse={(k) => (k === 10 ? w(0, 'tenth') : k === 20 ? w(2, 'twentieth') : k === 1 ? w(3, 'started') : undefined)}
      />
      <CalcRow x={1060} y={250} start={w(3, 'zero')} end={flip} lead={`${AMBER_TEX} \\times 3 =`} digits={[{ ch: '0', color: C.ink }, { ch: '3', color: C.ink, at: w(3, 'is zero', 1) }]} size={84} />
      <Clock cx={520} cy={495} R={300} appear={clockT} arrowAt={flip + 50} />
      <Tag x={1060} y={400} start={w(4, 'repeat')} color={AMB} size={54}>20 steps per lap</Tag>
    </Bg>
  );
};

// ---------- cycle20 ----------
const Cycle20: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const L1 = at(scene, 1, 0);
  const L4 = at(scene, 4, 0);
  const L6 = at(scene, 6, 0);
  const t3 = w(1, 'three');
  const t9 = w(1, 'nine');
  const t7 = w(1, 'leaves seven', 1);
  const t1 = w(2, 'leaves one', 1);
  const close = w(3, 'back');
  // wheel marker (L5): 3, 9, 7
  const [m3, m9, m7] = sq(scene, 5, 'three nine seven', 'steps');
  const mark = f >= m7 ? 3 : f >= m9 ? 2 : f >= m3 ? 1 : null;
  // clock marker (L6, L7): starts on 01, then seven steps
  const st = [...sq(scene, 6, 'three nine twenty eighty forty twenty', 'steps'), w(7, 'eighty')];
  const pos = f < w(6, 'steps') ? null : st.reduce((a, t) => a + ease(f, t, 9), 0);
  const ans = w(7, 'eighty');
  const chipRead = sq(scene, 7, 'choice', '');
  void chipRead;
  const eT = w(7, 'choice e', 1);
  return (
    <Bg>
      <Vis b={L6}>
        <Eq x={120} y={150} start={w(0, "n's")} end={w(5, 'leaves seven')} tex={`${VT('N')} \\text{ divided by } ${VT('20')} \\text{ leaves } ?`} size={64} />
        <Eq x={120} y={150} start={w(5, 'leaves seven')} tex={`${VT('N')} \\text{ divided by } ${VT('20')} \\text{ leaves } ${VT('7')}`} size={64} />
        <Vis b={L1}>
          <Tower cx={330} y={300} s={0.8} boxAt={w(0, 'floor')} />
        </Vis>
        <Wheel cx={1450} cy={450} show={w(0, 'trick')} fill={[t1, t3, t9, t7]} arc={[close, t9, t7, t1]} mark={mark} />
        <Vis a={L1} b={L4}>
          <Eq x={120} y={250} start={t3} tex="3 \text{ leaves } 3" size={64} />
          <Eq x={120} y={340} start={t9} tex="9 \text{ leaves } 9" size={64} />
          <Eq x={120} y={430} start={w(1, 'twenty')} tex="27 = 20 + 7 \text{ leaves } 7" size={64} />
          <Eq x={120} y={520} start={w(2, 'twenty one')} tex="7 \times 3 = 21 = 20 + 1 \text{ leaves } 1" size={64} />
          <Card x={120} y={610} w={900} start={w(2, 'full')} color={VIO} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', padding: '12px 20px' }}>
            full twenties stay full twenties
          </Card>
          <Eq x={120} y={722} start={w(3, 'one times')} tex="1 \times 3 = 3" size={64} />
        </Vis>
        <Tag x={1450} y={725} center start={w(3, 'cycle')} color={AMB} size={56}>cycle of 4</Tag>
        <Vis a={L4}>
          <Eq x={120} y={290} start={w(4, 'our')} tex={`N = 3^{27}`} size={72} />
          <Eq x={120} y={420} start={w(4, 'six')} tex="27 = 6 \times 4 + 3" size={72} />
        </Vis>
      </Vis>
      <Vis a={L6}>
        <ChoiceRow x={1000} y={150} items={CH} size={48} gap={14} start={() => -10} lit={(i) => (i === 4 ? eT : 1e9)} />
        <Clock cx={520} cy={495} R={300} appear={() => -100} pos={pos} glow={{ j: 7, at: ans }} />
        <Tag x={1000} y={330} start={at(scene, 6, 0.05)} color={VIO} size={56}>N leaves 7: 7 steps</Tag>
        <Badge x={1440} y={620} start={ans} text="87" />
        <Chime at={lineEnd(scene, 7)} />
      </Vis>
    </Bg>
  );
};

// ---------- check ----------
const Check: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  return (
    <Bg>
      <Eq x={960} y={170} center start={w(0, "let's")} tex="3^{3^{3}} = 3^{27}" size={130} />
      <Eq x={960} y={380} center start={w(1, 'twenty')} tex="27 = 20 + 7" size={100} />
      <Tag x={960} y={520} center start={w(1, 'eighty')} color={GRN} size={60}>{'predict ...87'}</Tag>
      <Eq x={900} y={640} center start={w(2, 'written')} tex={`7{,}625{,}597{,}484{,}9${GT('87')}`} size={100} />
      <div style={{ position: 'absolute', left: 1450, top: 660 }}>
        <MarkIcon ok size={84} start={w(2, 'works')} />
      </div>
    </Bg>
  );
};

// ---------- square ----------
const Square: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const [a2, a4, a3] = sq(scene, 1, 'two forty three', 'together');
  const [b1, b8, b4, b9] = sq(scene, 3, 'one eight forty nine', 'is');
  const [c2, c4, c0, c1] = sq(scene, 4, 'two four hundred one', 'is');
  return (
    <Bg>
      <Tag x={120} y={130} start={w(0, 'jump')} color={VIO} size={48}>jump ahead by squaring</Tag>
      <CalcRow x={120} y={225} start={w(1, 'three')} lead="3^{5} = 3 \times 3 \times 3 \times 3 \times 3 =" digits={[{ ch: '2', at: a2 }, { ch: '4', at: a4 }, { ch: '3', at: a3 }]} size={68} />
      <CalcRow x={120} y={340} start={w(2, 'times')} lead="3^{5} \times 3^{5} = 3^{10}" digits={[]} size={68} />
      <Tag x={1050} y={355} start={w(2, 'ten')} color={C.blue} size={48}>5 + 5 = 10 threes</Tag>
      <CalcRow x={120} y={460} start={w(2, 'ending')} lead="3^{5} \to" digits={[{ ch: '2', mode: 'drop' }, { ch: '4', mode: 'keep' }, { ch: '3', mode: 'keep' }]} markAt={w(2, 'square')} size={68} />
      <CalcRow x={120} y={585} start={w(3, 'times')} lead="43 \times 43 =" digits={[{ ch: '1', mode: 'drop', at: b1 }, { ch: '8', mode: 'drop', at: b8 }, { ch: '4', mode: 'keep', at: b4 }, { ch: '9', mode: 'keep', at: b9 }]} markAt={w(3, 'so')} size={68} />
      <Card x={1010} y={585} w={800} start={w(3, 'ends')} color={GRN} style={{ padding: '10px 28px' }}>
        <Tex tex="3^{10} \text{ ends in } 49" size={60} color={GRN} />
      </Card>
      <CalcRow x={120} y={710} start={w(4, 'times')} lead="49 \times 49 =" digits={[{ ch: '2', mode: 'drop', at: c2 }, { ch: '4', mode: 'drop', at: c4 }, { ch: '0', mode: 'keep', color: AMB, at: c0 }, { ch: '1', mode: 'keep', color: AMB, at: c1 }]} markAt={w(4, 'one', 0, 12)} size={68} />
      <Card x={1010} y={710} w={800} start={w(4, 'one', 0, 14)} color={AMB} style={{ padding: '10px 28px' }}>
        <Tex tex={`3^{20} \\text{ ends in } ${AMBER_TEX}`} size={60} />
      </Card>
    </Bg>
  );
};

// ---------- jump ----------
const Dots: React.FC<{ x: number; y: number; times: number[] }> = ({ x, y, times }) => {
  const f = useCurrentFrame();
  return (
    <>
      {times.map((t, g) => {
        const n = g < 6 ? 4 : 3;
        const o = ease(f, t, 10);
        return Array.from({ length: n }, (_, d) => (
          <div key={`${g}-${d}`} style={{ position: 'absolute', left: x + g * 140 + (d % 2) * 54, top: y + Math.floor(d / 2) * 54, width: 44, height: 44, borderRadius: '50%', background: g < 6 ? VIO : GRN, opacity: o, transform: `scale(${0.5 + 0.5 * o})` }} />
        ));
      })}
    </>
  );
};
const Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const L2 = at(scene, 2, 0);
  const L3 = at(scene, 3, 0);
  const L5 = at(scene, 5, 0);
  const slide = ease(f, w(1, 'full'), 14);
  const rSlide = ease(f, w(1, 'away'), 14);
  const fade81 = ease(f, w(4, 'only'), 14);
  const grp = sq(scene, 3, 'six groups four three more threes', 'twenty seven');
  const dotT = [...Array.from({ length: 6 }, (_, g) => grp[1] + g * 7), grp[4]];
  const [d2, d1, d8, d7] = sq(scene, 5, 'two one eighty seven', 'is');
  return (
    <Bg>
      <Vis b={L2}>
        <CalcRow x={120} y={150} start={w(0, 'zero')} lead={`\\cdots ${AMBER_TEX} \\times \\cdots ${AMBER_TEX} = \\cdots ${AMBER_TEX}`} digits={[]} size={72} />
        <CalcRow x={120} y={265} start={w(1, 'twenty')} lead={`3^{20 + r} \\text{ ends like } 3^{r}`} digits={[]} size={64} />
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
        <CalcRow x={120} y={200} start={w(2, 'three')} lead="3^{4} = 81 = 4 \times 20 + 1" digits={[]} size={76} />
        <CalcRow x={120} y={340} start={w(2, 'times')} lead={`81 \\times k = ${VT('80k')} + k`} digits={[]} size={76} />
        <Tag x={120} y={470} start={w(2, 'keeps')} color={VIO} size={48}>80k = full twenties</Tag>
      </Vis>
      <Vis a={L3} b={L5}>
        <Dots x={120} y={170} times={dotT} />
        <div style={{ position: 'absolute', left: 120, top: 340, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: ease(f, dotT[6], 12) }}>
          <Tex tex={`${VT('N')} =`} size={64} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ opacity: 1 - 0.75 * fade81 }}>
              <Tex tex="81 \times" size={64} />
            </div>
          ))}
          <Tex tex="27" size={64} />
        </div>
        <Eq x={120} y={500} start={w(3, 'the big')} end={at(scene, 4, 0)} tex={`${VT('N')} = 3^{27}`} size={72} />
        <CalcRow x={120} y={500} start={w(4, 'make')} lead="27 = 20 + 7" digits={[]} size={72} />
        <Tag x={120} y={620} start={w(4, 'so n')} color={VIO} size={56}>N leaves 7</Tag>
      </Vis>
      <Vis a={L5}>
        <CalcRow x={120} y={200} start={w(5, 'now')} lead="3^{7} = 3^{5} \times 3^{2} = 243 \times 9 =" digits={[{ ch: '2', mode: 'drop', at: d2 }, { ch: '1', mode: 'drop', at: d1 }, { ch: '8', mode: 'keep', at: d8 }, { ch: '7', mode: 'keep', at: d7 }]} markAt={d8} size={70} />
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
const Traps: SceneComponent = ({ scene }) => {
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const s = (l: number) => at(scene, l, 0);
  const CX = TX + 50;
  const X = (start: number) => <MarkIcon ok={false} size={64} x={CX + 260} y={TY + 42} start={start} />;
  const marks = [
    { j: 1, color: ERR, at: w(1, 'step'), end: s(2) },
    { j: 3, color: ERR, at: w(2, 'cubed'), end: s(4) },
    { j: 9, color: ERR, at: w(4, 'step'), end: s(5) },
    { j: 5, color: ERR, at: w(5, 'step'), end: 1e9 },
  ];
  const wA = at(scene, 4, 0.3);
  return (
    <Bg>
      <Clock cx={385} cy={505} R={285} appear={() => -100} marks={marks} />
      {/* A */}
      <TrapCard a={s(0)} b={s(2)}>
        <ChoiceChip x={CX} y={TY + 40} letter="A" value={3} start={w(0, 'three')} />
        <CalcRow x={CX} y={TY + 150} start={w(0, 'three cubed')} lead="(3^{3})^{27} = 3^{81}" digits={[]} size={76} />
        <CalcRow x={CX} y={TY + 270} start={w(1, 'four')} lead="81 = 4 \times 20 + 1" digits={[]} size={68} />
        <Eq x={CX} y={TY + 410} start={w(1, 'but')} tex="3^{3^{27}}" size={96} />
        <Tag x={CX + 330} y={TY + 440} start={w(1, 'top')} color={VIO} size={48}>top power first</Tag>
        {X(w(1, 'but'))}
      </TrapCard>
      {/* B */}
      <TrapCard a={s(2)} b={s(4)}>
        <ChoiceChip x={CX} y={TY + 40} letter="B" value={27} start={w(2, 'twenty')} />
        <CalcRow x={CX} y={TY + 150} start={w(2, 'divided')} lead={`N \\text{ divided by } 4 \\text{ leaves } 3`} digits={[]} size={64} />
        <CalcRow x={CX} y={TY + 260} start={w(2, 'cubed')} lead="3^{3} = 27" digits={[]} size={72} />
        <Tag x={CX} y={TY + 390} start={w(3, 'last')} color={GRN} size={48}>last digit: cycle of 4</Tag>
        <Tag x={CX} y={TY + 480} start={w(3, 'last', 0, 0, 1)} color={VIO} size={48}>last two digits: cycle of 20</Tag>
        {X(w(3, 'for'))}
      </TrapCard>
      {/* D */}
      <TrapCard a={s(4)} b={s(5)}>
        <ChoiceChip x={CX} y={TY + 40} letter="D" value={83} start={w(4, 'eighty')} />
        <CalcRow x={CX} y={TY + 160} start={w(4, 'step')} lead="3^{9} \to 83" digits={[]} size={84} />
        <Tag x={CX} y={TY + 300} start={w(4, 'stopping')} color={ERR} size={48}>stopped at 9</Tag>
        <Wheel cx={1560} cy={540} R={130} r={48} show={s(4)} fill={[wA, wA, wA, wA]} arc={[wA, wA, wA, wA]} mark={2} markHue={ERR} xLabel={false} />
        {X(w(4, 'stopping'))}
      </TrapCard>
      {/* C */}
      <TrapCard a={s(5)}>
        <ChoiceChip x={CX} y={TY + 40} letter="C" value={43} start={w(5, 'forty')} />
        <CalcRow x={CX} y={TY + 160} start={w(5, 'step')} lead="3^{5} \to 43" digits={[]} size={84} />
        <CalcRow x={CX} y={TY + 290} start={w(5, 'made')} lead="N = 3 \times 3 \times \cdots \times 3" digits={[]} size={68} />
        <Tag x={CX} y={TY + 420} start={w(5, 'so')} color={ERR} size={48}>{"5 can't divide N"}</Tag>
        {X(w(5, 'but'))}
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => (
  <Bg>
    <PromptCard x={160} y={230} w={1600} size={52} base="7" />
    <Tower cx={760} y={430} s={0.9} base="7" divAt={-10} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <PromptCard x={160} y={140} w={1600} size={52} base="7" />
    <Tower cx={560} y={360} s={0.9} base="7" divAt={-10} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const V7 = ['7', '49', '43', '01'];
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (l: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, l, p, skip, off, nth);
  const L3 = at(scene, 3, 0);
  const L4 = at(scene, 4, 0);
  const cellT = [w(0, 'seven'), w(0, 'forty'), w(1, 'forty', 0, 0, 2), w(2, 'zero')];
  const [e4, e9] = sq(scene, 0, 'forty nine', 'is');
  const [f3, f4, f3b] = sq(scene, 1, 'three forty three', 'is');
  const [g3, g0, g1] = sq(scene, 2, 'three hundred one', 'is');
  const [p1, p2, p3, p4] = sq(scene, 3, 'three one three one', 'leave');
  const [h1, h2] = sq(scene, 4, 'seven forty', 'steps');
  const h3 = w(5, 'forty');
  const pos = f < w(4, 'steps') ? null : ease(f, h1, 9) + ease(f, h2, 9) + ease(f, h3, 9);
  const ans = h3;
  const cx = 1500;
  const cy = 410;
  const R = 170;
  const r = 56;
  const sp = (j: number) => {
    const a = ((-90 + 90 * j) * Math.PI) / 180;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
  };
  const clockOn = w(2, 'loop');
  const labels = ['01', '7', '49', '43'];
  return (
    <Bg>
      {V7.map((e, i) => {
        const amber = e === '01';
        const v = ease(f, cellT[i], 10);
        return (
          <div key={e} style={{ position: 'absolute', left: 110 + i * 240, top: 150, width: 170, height: 122, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `5px solid ${v > 0.5 && amber ? AMB : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', textAlign: 'center' }}>
            <div style={{ marginTop: -3, color: GREY, lineHeight: 1 }}>
              <Tex tex={`7^{${i + 1}}`} size={48} />
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: -4, fontSize: 56, fontWeight: 900, lineHeight: 1, color: amber ? AMB : GRN, opacity: v, transform: `scale(${0.6 + 0.4 * v})` }}>{e}</div>
          </div>
        );
      })}
      <Vis b={L4}>
        <CalcRow x={120} y={315} end={L3} start={w(0, 'times')} lead="7 \times 7 =" digits={[{ ch: '4', at: e4 }, { ch: '9', at: e9 }]} size={70} />
        <CalcRow x={120} y={425} end={L3} start={w(1, 'times')} lead="49 \times 7 =" digits={[{ ch: '3', mode: 'drop', at: f3 }, { ch: '4', mode: 'keep', at: f4 }, { ch: '3', mode: 'keep', at: f3b }]} markAt={w(1, 'keep')} size={70} />
        <CalcRow x={120} y={535} end={L3} start={w(2, 'times')} lead="43 \times 7 =" digits={[{ ch: '3', mode: 'drop', at: g3 }, { ch: '0', mode: 'keep', color: AMB, at: g0 }, { ch: '1', mode: 'keep', color: AMB, at: g1 }]} markAt={w(2, 'that')} size={70} />
        <Vis a={L3}>
          {[p1, p2, p3, p4].map((t, i) => (
            <Eq key={i} x={120 + i * 245} y={470} start={t} tex={`3^{${i + 1}} \\to ${i % 2 ? 1 : 3}`} size={56} />
          ))}
          <Tag x={120} y={350} start={w(3, 'powers')} color={GREY} size={48}>remainders when divided by 4</Tag>
          <Tag x={120} y={590} start={w(3, 'odd')} color={VIO} size={48}>odd power leaves 3</Tag>
        </Vis>
      </Vis>
      <Vis a={clockOn}>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={6} />
        </svg>
        {[0, 1, 2, 3].map((j) => {
          const p = sp(j);
          const amber = j === 0;
          return (
            <div key={j} style={{ position: 'absolute', left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: C.card, border: `5px solid ${amber ? AMB : GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: amber ? AMB : GRN }}>
              {labels[j]}
            </div>
          );
        })}
        {pos !== null && (() => {
          const a = ((-90 + 90 * pos) * Math.PI) / 180;
          return <div style={{ position: 'absolute', left: cx + R * Math.cos(a) - r - 10, top: cy + R * Math.sin(a) - r - 10, width: 2 * r + 20, height: 2 * r + 20, boxSizing: 'border-box', borderRadius: '50%', border: `9px solid ${VIO}`, boxShadow: '0 0 18px rgba(123,97,255,0.45)' }} />;
        })()}
      </Vis>
      <Tag x={cx} y={690} center start={w(2, 'four')} color={VIO} size={48}>loop of 4</Tag>
      <Vis a={L4}>
        <Card x={120} y={420} w={900} start={w(4, 'twenty')} color={VIO} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>
          27 is odd, so N leaves 3
        </Card>
        <Badge x={560} y={700} start={ans} text="43" />
        <Chime at={lineEnd(scene, 5)} />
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
    <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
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
  check: Check,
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
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={glue(timeline)} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null);

// ---------- thumbnail: the tower over blank digit slots ending in "? ?" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[<span key="a">Climb</span>, <span key="b">This</span>, <span key="c" style={{ color: ERR }}>Tower</span>]}
  >
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Tower cx={185} y={40} s={1.05} />
      <div style={{ position: 'absolute', left: 380, top: 270, whiteSpace: 'nowrap', fontSize: 66, fontWeight: 900, color: GRN, lineHeight: 1.05 }}>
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
