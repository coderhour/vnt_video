import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { Arrow, Chime, Eq, F, GRN, Mk, RED, Say, Tag, Thud, VIO, Win, lineEnd, wf } from './parts';
import { AssumeCard, Bubble, CASE, KLTable, P3, Person, Stamp, StepDots, TypeDot } from './kit';

const bits = (n: number) => [3, 2, 1, 0].map((b) => (n >> b) & 1); // 1 = L

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const chipsO = 1 - ease(f, L(1, 0), 8);
  const gridO = ease(f, L(1, 0), 8) * (1 - ease(f, L(2, 0), 8));
  const a = w(1, 'checking');
  const b = w(1, 'sixteen');
  const frozen = w(1, 'slow');
  const shown = (k: number) => f >= a + ((b - a) * k) / 16;
  const count = Array.from({ length: 16 }, (_, k) => k).filter(shown).length;
  const tick = Math.floor(f / 3);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: chipsO }}>
        {P3.map((p, i) => (
          <div key={p.n}>
            <Person x={40 + i * 460} y={150} w={420} name={p.n} i={i} />
            <Bubble x={40 + i * 460} y={290} w={420} text="…" tail={190} />
          </div>
        ))}
        <Say x={960} y={520} w={1500} align="center" start={w(0, 'how many')} size={84} color={VIO} weight={900}>How many tell the truth?</Say>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: gridO }}>
        {Array.from({ length: 16 }, (_, k) => {
          const p = shown(k) ? pop(f, a + ((b - a) * k) / 16) : 0;
          const n = f >= frozen ? k : (k * 5 + tick * 7 + (k >> 1) * tick) % 16;
          return (
            <div key={k} style={{ position: 'absolute', left: 255 + (k % 4) * 360, top: 150 + Math.floor(k / 4) * 112, width: 330, height: 92, boxSizing: 'border-box', borderRadius: 22, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, transform: `scale(${Math.min(1, p)})`, opacity: Math.min(1, p) }}>
              {bits(n).map((v, j) => (
                <span key={j} style={{ fontSize: 56, fontWeight: 900, color: v ? RED : GRN }}>{v ? 'L' : 'K'}</span>
              ))}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 615, textAlign: 'center', fontSize: 88, fontWeight: 900, opacity: ease(f, a, 8) }}>
          <span style={{ color: VIO, display: 'inline-block', minWidth: 120, textAlign: 'right' }}>{count}</span> mixes
        </div>
        <Say x={255} y={640} w={400} start={a} size={56}><span style={{ color: GRN }}>K</span> = truth</Say>
        <Say x={1395} y={640} w={400} start={a} size={56}><span style={{ color: RED }}>L</span> = lies</Say>
        <Eq y={745} start={frozen}>
          <Tex tex="2\times2\times2\times2=16" size={64} color={C.ink} />
        </Eq>
      </div>
      <Say x={960} y={190} w={1200} align="center" start={L(2, 0)} out={L(3, 0)} size={110} color={C.ink} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, L(2, 0.05), 12) * (1 - ease(f, L(3, 0), 10)), transform: `scale(${pop(f, L(2, 0.05))})` }}>
        <BrandMark size={150} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 260, textAlign: 'center', ...fadeUp(f, L(3, 0), 14) }}>
        <div style={{ fontSize: 180, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>Logic Puzzles</div>
        <div style={{ fontSize: 84, fontWeight: 800, color: C.ink, marginTop: 30 }}>
          <span style={{ color: CASE[1] }}>clues</span> → <span style={{ color: CASE[0] }}>facts</span>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- signals
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const SIG = [
    { body: <>…<Mark on={w(0, 'who finished second')}>who finished second</Mark>?</>, tag: 'who, which one, what order' },
    { body: <>…a knight <Mark on={w(1, 'always tell the truth')}>always tells the truth</Mark>, a liar <Mark on={w(1, 'always lie')}>always lies</Mark>…</>, tag: 'truth-tellers and liars' },
    { body: <><Mark on={w(2, 'exactly one')}>Exactly one</Mark> of them is lying.</>, tag: 'a count of liars' },
  ];
  return (
    <>
      {SIG.map((s, i) => {
        const st = L(i, 0);
        const p = ease(f, st, 14);
        const tg = ease(f, st + 40, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 120, top: 140 + i * 235, width: 1680, height: 205, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
            <div style={{ position: 'absolute', left: 30, top: 52, width: 100, height: 100, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: 170, top: 14, fontSize: 58, fontWeight: 600, whiteSpace: 'nowrap' }}>{s.body}</div>
            <div style={{ position: 'absolute', left: 170, top: 106, opacity: tg, transform: `translateY(${(1 - tg) * 10}px)` }}>
              <div style={{ background: '#fff', color: CASE[1], border: `4px solid ${CASE[1]}`, borderRadius: 999, padding: '0 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{s.tag}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- steps
export const STEPS = ['Make a table', 'Start with the strongest clue', 'Assume a case → contradiction? Cross it out', 'Check every clue'];
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const starts = [w(0, 'step one'), w(1, 'step two'), w(2, 'step three'), w(3, 'step four')];
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 140, width: 1150, boxSizing: 'border-box', background: C.card, borderRadius: 36, padding: '20px 40px', boxShadow: '0 8px 28px rgba(30,40,80,0.1)' }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: VIO, marginBottom: 6, ...fadeUp(f, 0, 12) }}>Logic puzzles in 4 steps</div>
        {STEPS.map((s, i) => (
          <div key={i} style={{ ...fadeUp(f, starts[i], 12), display: 'flex', alignItems: 'center', gap: 28, minHeight: 130 }}>
            <div style={{ flex: 'none', width: 84, height: 84, borderRadius: '50%', background: i === 2 ? CASE[1] : C.primary, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.15 }}>{s}</div>
          </div>
        ))}
      </div>
      <Win from={starts[0]} to={starts[1]}>
        <KLTable x={1290} y={200} names={['Ivy', 'Jay', 'Kai']} cells={[]} start={starts[0]} />
      </Win>
      <Win from={starts[1]} to={starts[2]}>
        <Tag x={1550} y={260} center start={starts[1]} color={C.amber} size={56} outline>★ most facts</Tag>
      </Win>
      <Win from={starts[2]} to={starts[3]}>
        <AssumeCard x={1290} y={250} w={560} start={w(2, 'assume')} text="Assume a case" dim={w(2, 'contradiction') + 8} />
        <Stamp x={1570} y={470} start={w(2, 'contradiction')} size={48} />
      </Win>
      <Win from={starts[3]}>
        {[0, 1, 2, 3].map((k) => (
          <Mk key={k} x={1310 + k * 140} y={280} ok start={w(3, 'check') + k * 8} size={110} />
        ))}
        <Say x={1570} y={430} w={560} align="center" start={w(3, 'every clue')} size={52} color={GRN} weight={900}>every clue</Say>
      </Win>
    </>
  );
};

// ---------------------------------------------------------------- demo
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const Y = [150, 340, 530];
  const reset = L(5, 0);
  const tAssume = w(3, 'assume');
  const tStamp = w(4, 'contradiction');
  const dashed = f >= tAssume && f < reset;
  const tIvyK = w(3, 'ivy is a knight', 3);
  const tJayL = w(3, 'jay is a liar', 3);
  const tKaiK = w(3, 'kai is a knight', 3);
  const tIvyL = w(5, 'ivy is a liar', 3);
  const tJayK = w(5, 'jay is a knight', 3);
  const tKaiL = w(5, 'makes kai a liar', 3);
  const tOnly = w(6, 'only jay');
  return (
    <>
      <Person x={60} y={Y[0]} name="Ivy" i={0} start={w(1, 'ivy says')} dashed={dashed} tags={[[tIvyK, 'K'], [reset, '?'], [tIvyL, 'L']]} />
      <Person x={60} y={Y[1]} name="Jay" i={1} start={w(1, 'jay says')} dashed={dashed} tags={[[tJayL, 'L'], [reset, '?'], [tJayK, 'K']]} ring={[tOnly, 1e9, GRN]} />
      <Person x={60} y={Y[2]} name="Kai" i={2} start={w(2, 'kai says')} dashed={dashed} tags={[[tKaiK, 'K'], [reset, '?'], [tKaiL, 'L']]} flash={[tStamp]} />
      <Bubble x={410} y={Y[0] + 4} w={780} side text="Jay is a liar." start={w(1, 'ivy says', 1)} st={[[w(5, 'her clue is false', 3), 'r']]} />
      <Bubble x={410} y={Y[1] + 4} w={780} side text="Kai is a liar." start={w(1, 'jay says', 1)} st={[[w(3, 'his clue is false', 3), 'r'], [reset, 'n'], [w(5, 'his clue makes', 1), 'g']]} />
      <Bubble x={410} y={Y[2] + 4} w={780} side text="Ivy and Jay are both liars." start={w(2, 'kai says', 1)} st={[[w(4, 'are both liars', 2), 'r'], [reset, 'n'], [w(6, 'no'), 'r']]} flash={[tStamp]} />
      <Win from={w(3, 'then jay')} to={reset}>
        <Arrow a={[225, Y[0] + 100]} b={[225, Y[1] - 6]} color={VIO} start={w(3, 'then jay')} />
        <Arrow a={[225, Y[1] + 100]} b={[225, Y[2] - 6]} color={VIO} start={w(3, 'and kai')} />
      </Win>
      <div style={{ position: 'absolute', left: 60, top: 700, display: 'flex', gap: 40, ...fadeUp(f, w(0, 'knight'), 12) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800 }}><TypeDot t="K" size={76} />tells the truth</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800 }}><TypeDot t="L" size={76} />lies</div>
      </div>
      <StepDots x={1330} y={140} start={L(1, 0)} cur={[[L(1, 0), 0], [L(3, 0), 2], [L(6, 0), 3]]} />
      <KLTable x={1330} y={230} names={['Ivy', 'Jay', 'Kai']} start={w(2, 'who is a knight')}
        cells={[
          { r: 0, c: 0, ok: false, at: w(5, 'ivy is a liar') },
          { r: 0, c: 1, ok: true, at: tIvyL },
          { r: 1, c: 0, ok: true, at: tJayK },
          { r: 1, c: 1, ok: false, at: tJayK + 6 },
          { r: 2, c: 1, ok: true, at: tKaiL },
          { r: 2, c: 0, ok: false, at: tKaiL + 6 },
        ]} />
      <Win from={0} to={reset + 10}>
        <AssumeCard x={1260} y={626} w={600} h={80} start={tAssume} text="Assume: Ivy = K" dim={tStamp + 14} />
        <Stamp x={1560} y={775} start={tStamp} size={52} rot={-4} />
      </Win>
      <Tag x={1260} y={670} start={tOnly} color={GRN} size={72}>Only Jay</Tag>
      <Thud at={tStamp} />
      <Chime at={lineEnd(scene, 6)} />
    </>
  );
};

// ---------------------------------------------------------------- safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const tCross = w(1, 'cross');
  const tRight = w(1, 'must be right');
  const tStamp = w(0, 'contradiction');
  return (
    <>
      <AssumeCard x={100} y={140} w={760} h={120} start={w(0, 'case')} text="Assume: Ivy = K" dim={tStamp + 10} />
      <Stamp x={480} y={365} start={tStamp} size={52} />
      <AssumeCard x={1060} y={140} w={760} h={120} start={w(1, 'ivy')} text="Assume: Ivy = L" ok={tRight} />
      <Eq y={450} start={w(0, "can't")}>
        <Tex tex="\text{contradiction} \Rightarrow \text{impossible}" size={64} color={C.ink} />
      </Eq>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 590, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 60, ...fadeUp(f, w(1, 'two types'), 12) }}>
        <div style={{ fontSize: 64, fontWeight: 900 }}>Ivy is</div>
        <div style={{ opacity: f >= tCross ? 0.45 : 1 }}><TypeDot t="K" size={150} crossed={f >= tCross} /></div>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>or</div>
        <TypeDot t="L" size={150} s={f >= tRight ? 1 + 0.12 * Math.min(1, pop(f, tRight)) : 1} />
        <div style={{ width: 100, height: 100 }} />
      </div>
      <Mk x={1330} y={615} ok start={tRight} size={100} />
      <Chime at={tRight + 10} v={0.2} />
    </>
  );
};
