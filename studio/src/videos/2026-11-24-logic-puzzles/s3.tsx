import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arrow, Chime, Eq, GRN, Mk, RED, Say, Strike, TICK, Tag, Thud, VIO, Win, lineEnd, wf } from './parts';
import { AssumeCard, BSt, Bubble, CASE, Chc, KC, LC, P3, PCOL, Person, QCard, Stamp, TagFr, TypeDot } from './kit';

// ---------------------------------------------------------------- Example 3 board
const Board: React.FC<{ y: number; pitch?: number; w?: number; noTag?: boolean; starts?: number[]; bstarts?: number[]; tags?: TagFr[]; st?: BSt[]; pulse?: ([number, number] | undefined)[]; ok?: number[]; bsize?: number }> = ({ y, pitch = 460, w = 420, noTag, starts, bstarts, tags, st, pulse, ok, bsize = 48 }) => (
  <>
    {P3.map((p, i) => (
      <div key={p.n}>
        <Person x={40 + i * pitch} y={y} w={w} name={p.n} i={i} noTag={noTag} start={starts?.[i]} tags={tags?.[i]} />
        <Bubble x={40 + i * pitch} y={y + 140} w={w} tail={Math.round(w / 2) - 14} size={bsize} text={p.q} start={bstarts?.[i]} st={st?.[i]} pulse={pulse?.[i]} ok={ok?.[i]} />
      </div>
    ))}
  </>
);
const CH3 = ['0', '1', '2', '3', '4'];

export const Ex3: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  return (
    <>
      <Board y={125}
        starts={[w(0, 'ava'), w(0, 'bob'), w(0, 'cora'), w(0, 'dan')]}
        bstarts={[w(1, 'ava says', 1), w(1, 'bob says', 1), w(2, 'cora says', 1), w(2, 'dan says', 1)]} />
      <QCard x={80} y={525} w={1760} start={1}>
        Each is a knight or a liar.{' '}
        <span style={{ color: VIO }}>How many are knights?</span>
      </QCard>
      {CH3.map((c, i) => (
        <Chc key={c} x={80 + i * 230} y={660} letter={'ABCDE'[i]} label={c} w={170} h={90} size={64} start={Math.min(L(1, 0), 200)} />
      ))}
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Board y={125} pitch={320} w={300} noTag />
    <QCard x={40} y={600} w={1240}>
      Each is a knight or a liar. <span style={{ color: VIO }}>How many are knights?</span>
    </QCard>
    {CH3.map((c, i) => (
      <Chc key={c} x={40 + i * 215} y={700} letter={'ABCDE'[i]} label={c} w={160} h={90} size={64} start={0} />
    ))}
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- ex3-solve
const LaneX = [40, 980];
const Lane3: React.FC<{ i: number; start: number; label: string; tags: TagFr[]; count?: [number, string]; stamp?: number; flash?: number; good?: number; dim?: number }> = ({ i, start, label, tags, count, stamp, flash, good, dim }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  const x = LaneX[i];
  const d = dim === undefined ? 0 : ease(f, dim, 14);
  const g = good !== undefined && f >= good;
  const pos = [[30, 80], [470, 80], [30, 172], [470, 172]];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: p * (1 - 0.55 * d) }}>
      <div style={{ position: 'absolute', left: x, top: 480, width: 900, height: 345, boxSizing: 'border-box', background: C.card, border: `7px solid ${g ? GRN : 'transparent'}`, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.10)' }} />
      <div style={{ position: 'absolute', left: x + 30, top: 492, background: CASE[i + 1], color: '#fff', borderRadius: 999, padding: '0 28px', height: 68, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
      {P3.map((pp, k) => (
        <div key={pp.n}>
          <Person x={x + pos[k][0]} y={480 + pos[k][1]} w={340} name={pp.n} i={k} tags={tags[k]} flash={flash !== undefined && pp.n === 'Dan' ? [flash] : []} />
        </div>
      ))}
      {count && f >= count[0] && (
        <div style={{ position: 'absolute', left: x + 30, top: 750, fontSize: 50, lineHeight: 1.15, fontWeight: 900, whiteSpace: 'nowrap' }}>
          knights: <span style={{ display: 'inline-block', color: '#fff', background: KC, borderRadius: 999, minWidth: 70, textAlign: 'center', transform: `scale(${Math.min(1.1, pop(f, count[0]))})` }}>{count[1]}</span>
        </div>
      )}
      {stamp !== undefined && <Stamp x={x + 640} y={522} start={stamp} size={48} rot={-3} />}
    </div>
  );
};

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const tCora = w(0, "cora's");
  const rows = [w(1, 'if cora is a knight'), w(1, 'if cora is a liar')];
  const tLanes = w(2, 'two cases');
  const sA = w(5, 'contradiction');
  const tAvaL = w(3, 'both are liars', 2);
  const tBobK = w(3, 'bob is a knight', 3);
  const tDanL = w(4, 'dan is a liar', 3);
  const tAvaK = w(6, 'are knights', 1);
  const tBobK2 = w(6, 'bob is a knight too', 3);
  const tDanL2 = w(7, 'dan is a liar', 3);
  const bridge = ease(f, w(2, 'ava'), 10) * (1 - ease(f, tLanes, 10));
  const rowO = (k: number) => ease(f, rows[k], 10) * (1 - ease(f, L(2, 0), 10));
  return (
    <>
      {/* a clue turns green (true) / red (false) in the case being tried */}
      <Board y={120} pulse={[undefined, undefined, [tCora, tCora + 30], undefined]}
        st={[
          [[w(3, "ava's clue is false", 3), 'r'], [L(6, 0), 'n'], [w(6, "ava's clue is true", 3), 'g']],
          [[w(4, 'bob tells the truth', 3), 'g'], [L(6, 0), 'n'], [w(7, 'bob tells the truth', 3), 'g']],
          [[tAvaL + 6, 'r'], [L(6, 0), 'n'], [tAvaK + 6, 'g']],
          [[w(5, "dan's clue true", 2), 'g'], [L(6, 0), 'n'], [w(8, 'false'), 'r']],
        ]} />
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: rowO(k) }}>
          <Person x={540} y={535 + k * 130} w={340} name="Cora" i={2} tags={[[w(1, k ? 'cora is a liar' : 'cora is a knight', 3), k ? 'L' : 'K']]} />
          <div style={{ position: 'absolute', left: 900, top: 535 + k * 130, fontSize: 80, fontWeight: 900, color: VIO, lineHeight: '96px' }}>→</div>
          <Person x={1000} y={535 + k * 130} w={340} name="Ava" i={0} tags={[[w(1, k ? 'ava is a liar' : 'ava is a knight', 3), k ? 'L' : 'K']]} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: bridge }}>
        <Person x={440} y={560} w={340} name="Ava" i={0} />
        <div style={{ position: 'absolute', left: 800, top: 548, fontSize: 90, fontWeight: 900, color: VIO, lineHeight: '96px', width: 100, textAlign: 'center' }}>=</div>
        <Person x={920} y={560} w={340} name="Cora" i={2} />
        <Say x={1290} y={564} w={520} start={w(2, 'same type')} size={56} color={GRN} weight={900}>same type</Say>
      </div>
      <Lane3 i={0} start={tLanes} label="Both liars" dim={sA + 25} stamp={sA} flash={sA}
        tags={[[[tAvaL, 'L']], [[tBobK, 'K']], [[tAvaL, 'L']], [[tDanL, 'L']]]}
        count={[w(4, 'only knight', 1), '1']} />
      <Lane3 i={1} start={tLanes + 6} label="Both knights" good={w(8, 'just right')}
        tags={[[[tAvaK, 'K']], [[tBobK2, 'K']], [[tAvaK, 'K']], [[tDanL2, 'L']]]}
        count={[w(7, 'three knights', 1), '3']} />
      <Thud at={sA} />
    </>
  );
};

// ---------------------------------------------------------------- ex3-reveal
export const Ex3Reveal: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const t0 = w(0, 'every clue');
  const tEnd = lineEnd(scene, 0);
  const tg = (ty: 'K' | 'L'): TagFr => [[0, ty]];
  return (
    <>
      <Board y={125} tags={[tg('K'), tg('K'), tg('K'), tg('L')]}
        st={[[[t0, 'g']], [[t0, 'g']], [[t0, 'g']], [[t0, 'r']]]}
        ok={[t0 + 8, t0 + 16, t0 + 24, t0 + 32]} />
      <QCard x={80} y={525} w={1760}>
        <span style={{ color: VIO }}>How many are knights?</span>
      </QCard>
      {CH3.map((c, i) => (
        <Chc key={c} x={80 + i * 230} y={660} letter={'ABCDE'[i]} label={c} w={170} h={90} size={64} start={0} right={i === 3 ? tEnd : undefined} />
      ))}
      <Chime at={tEnd} />
    </>
  );
};

// ---------------------------------------------------------------- ex3-check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const N: [number | undefined, string | undefined][] = [
    [w(0, 'zero'), 'all liars, so Ava\u2019s clue is true'],
    [w(1, 'one'), 'believes Dan'],
    [w(1, 'two'), 'forgot Bob'],
    [undefined, '3 knights'],
    [w(1, 'four'), 'Dan\u2019s clue is false, so Dan lies'],
  ];
  return (
    <>
      {CH3.map((c, i) => (
        <Chc key={c} x={110} y={150 + i * 130} letter={'ABCDE'[i]} label={c} w={190} h={84} size={60} start={0} right={i === 3 ? 0 : undefined} red={N[i][0]} note={N[i][1]} noteAt={i === 3 ? 0 : N[i][0]} />
      ))}
    </>
  );
};

// ---------------------------------------------------------------- traps
const TeamChip: React.FC<{ x: number; y: number; l: string; v: string; start: number; vAt: number; col: string; good?: boolean }> = ({ x, y, l, v, start, vAt, col, good }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 220, height: 96, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 14}px)`, background: '#fff', border: `6px solid ${good ? GRN : 'transparent'}`, borderRadius: 999, display: 'flex', alignItems: 'center', gap: 14, padding: '0 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <div style={{ width: 62, height: 62, borderRadius: '50%', background: col, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{l}</div>
      <div style={{ fontSize: 56, fontWeight: 900, color: good ? GRN : C.ink, opacity: f >= vAt ? 1 : 0, transform: `scale(${f >= vAt ? Math.min(1.15, pop(f, vAt)) : 0})` }}>{v}</div>
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const T2 = L(3, 0);
  const T3 = L(4, 0);
  const T4 = L(5, 0);
  
  const tAtLeast = w(2, 'at least one');
  const teamV: [string, string, number][] = [['A', '3', w(6, 'a wins three', 2)], ['B', '2', w(6, 'b wins two', 2)], ['C', '1', w(6, 'c wins one', 2)], ['D', '?', w(6, 'does d win')]];
  const tZero = w(8, 'zero');
  const sum: [string, number][] = [['3', w(8, 'three')], ['{}+2', w(8, 'two')], ['{}+1', w(8, 'one')], ['{}=6', w(8, 'is six')]];
  const form: [string, number][] = [['\\dfrac{4 \\times 3}{2}', w(7, 'four times three')], ['=6', w(7, 'is six')]];
  const arcO = ease(f, w(4, 'in between'), 12);
  return (
    <>
      {/* trap 1 */}
      <Win from={0} to={T2}>
        <Tag x={60} y={130} start={1} color={RED} size={56}>Trap 1: flipping a lie</Tag>
        <Person x={60} y={290} w={330} name="Kai" i={2} noTag start={w(0, 'flipping')} />
        <Bubble x={420} y={294} w={740} side text="Ivy and Jay are both liars." start={w(0, 'flipping')} st={[[w(0, 'lie'), 'r']]} />
        <Tag x={1200} y={290} start={w(0, 'lie')} color={RED} size={56} outline>FALSE</Tag>
        <div style={{ position: 'absolute', left: 60, top: 450, width: 620, height: 100, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: RED, ...fadeUp(f, w(1, 'not'), 10) }}>both knights</div>
        <Strike x={60} y={450} w={620} h={100} start={w(1, 'both are knights', 2)} />
        <div style={{ position: 'absolute', left: 760, top: 450, width: 860, height: 100, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: GRN, ...fadeUp(f, tAtLeast, 10) }}>at least one knight</div>
        <Mk x={1650} y={472} ok start={tAtLeast + 8} size={60} />
        <Person x={60} y={640} w={330} name="Ivy" i={0} start={w(2, 'ivy was')} tags={[[w(2, 'ivy was a liar', 3), 'L']]} />
        <Person x={460} y={640} w={330} name="Jay" i={1} start={w(2, 'jay was')} tags={[[w(2, 'jay was a knight', 3), 'K']]} />
      </Win>
      {/* trap 2 */}
      <Win from={T2} to={T3}>
        <Tag x={60} y={130} start={T2 + 1} color={RED} size={56}>Trap 2: forgetting a rule</Tag>
        <Say x={60} y={280} w={1700} start={w(3, 'exactly one')} size={64} color={GRN} weight={900}>Rule: exactly one is lying</Say>
        <Chc x={60} y={450} letter="C" label="Dee, Amy, Cal, Ben" w={640} h={84} size={52} start={w(3, 'choice c')} red={w(3, 'choice c')} note="0 liars" noteAt={w(3, 'no liar')} />
      </Win>
      {/* trap 3 */}
      <Win from={T3} to={T4}>
        <Tag x={60} y={130} start={T3 + 1} color={RED} size={56}>Trap 3: ahead of</Tag>
        {['Dee', 'Amy', 'Ben', 'Cal'].map((n, k) => (
          <Person key={n} x={40 + k * 460} y={380} w={380} name={n} i={[3, 0, 1, 2][k]} noTag start={w(4, 'amy finished')} />
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: arcO }}>
          <path d="M 690 365 C 690 230, 1610 230, 1610 365" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <path d="M 1580 330 L 1610 368 L 1636 326" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Eq y={540} start={w(4, 'trap three')} x={960}>
          <Tex tex="\text{ahead of} \neq \text{right ahead of}" size={72} color={C.ink} />
        </Eq>
      </Win>
      {/* when NOT to use a table */}
      <Win from={T4}>
        <Tag x={60} y={130} start={T4 + 1} color={VIO} size={56}>When NOT to use a table</Tag>
        {teamV.map(([l, v, t], k) => (
          <TeamChip key={l} x={60 + k * 250} y={236} l={l} v={l === 'D' && f >= tZero ? '0' : v} start={w(5, 'four teams')} vAt={l === 'D' && f >= tZero ? tZero : t} col={PCOL[k]} good={l === 'D' && f >= tZero} />
        ))}
        {/* D's ? becomes 0 */}
        <Say x={60} y={342} w={1000} start={w(5, 'every other team')} size={48} color={C.muted} weight={800}>every team plays every other team once</Say>
        <div style={{ position: 'absolute', left: 1150, top: 150, width: 700, opacity: 0.55 * ease(f, w(7, 'work out'), 10) }}>
          {['', 'A', 'B', 'C', 'D'].map((h, r) => (
            <div key={r} style={{ display: 'flex' }}>
              {['', 'A', 'B', 'C', 'D'].map((hh, c) => (
                <div key={c} style={{ width: 140, height: 84, boxSizing: 'border-box', border: r && c ? '3px solid #c4c9d6' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>{r === 0 ? hh : c === 0 ? h : r === c ? '–' : ''}</div>
              ))}
            </div>
          ))}
        </div>
        <Strike x={1150} y={150} w={700} h={420} start={w(7, 'beat whom')} />
        <Tag x={60} y={412} start={w(7, 'combinations')} color={CASE[1]} size={52}>Combinations formula</Tag>
        <div style={{ position: 'absolute', left: 60, top: 520, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
          {form.map(([t, s], k) => (
            <span key={k} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}><Tex tex={t} size={64} color={k ? GRN : C.ink} /></span>
          ))}
          <span style={{ opacity: ease(f, form[0][1], 8), fontSize: 52, fontWeight: 900, color: C.muted, marginLeft: 10 }}>games</span>
        </div>
        <div style={{ position: 'absolute', left: 60, top: 700, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
          {sum.map(([t, s], k) => (
            <span key={k} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}><Tex tex={t} size={72} color={k === 3 ? GRN : C.ink} /></span>
          ))}
          <span style={{ opacity: ease(f, sum[3][1], 8), fontSize: 52, fontWeight: 900, color: C.muted, marginLeft: 20 }}>wins in all</span>
        </div>
      </Win>
      <Chime at={tZero + 10} v={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- tips
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const tK = w(1, 'knight would');
  const tL = w(1, 'liar would');
  return (
    <>
      <Tag x={60} y={125} start={1} color={VIO} size={52}>Tip 1</Tag>
      <Say x={290} y={125} w={1560} start={w(0, 'if one')} size={52} color={C.ink} weight={900}>X says “Y is a knight” → X and Y are the same type</Say>
      <Person x={60} y={265} w={330} name="Cora" i={2} noTag start={w(0, 'another')} />
      <Bubble x={420} y={269} w={520} side text="Ava is a knight." start={w(0, 'another')} />
      <div style={{ position: 'absolute', left: 975, top: 262, fontSize: 90, fontWeight: 900, color: VIO, lineHeight: '96px', opacity: ease(f, w(0, 'same type'), 10) }}>=</div>
      <Person x={1080} y={265} w={330} name="Ava" i={0} noTag start={w(0, 'same type')} />
      <Tag x={1450} y={270} start={w(0, 'same type', 1)} color={GRN} size={52}>same type</Tag>
      <Tag x={60} y={475} start={w(1, 'nobody')} color={VIO} size={52}>Tip 2</Tag>
      <Bubble x={60} y={600} w={620} size={64} text="I am a liar." tail={50} start={w(1, 'i am a liar')} />
      <div style={{ position: 'absolute', left: 720, top: 585, opacity: f >= tK ? 1 : 0, ...fadeUp(f, tK, 10) }}><TypeDot t="K" size={110} crossed={f >= tK + 6} /></div>
      <div style={{ position: 'absolute', left: 880, top: 585, ...fadeUp(f, tL, 10) }}><TypeDot t="L" size={110} crossed={f >= tL + 6} /></div>
      <Say x={1030} y={605} w={820} start={tL + 14} size={52} color={RED} weight={900}>nobody can say it</Say>
    </>
  );
};

// ---------------------------------------------------------------- summary
const SUM_SIG = ['Who, or what order', 'Knights and liars', 'A count of liars'];
const SUM_STEPS = ['Make a table', 'Start with the strongest clue', 'Assume a case', 'Check every clue'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string) => wf(scene, i, p);
  const sigAt = [w(0, 'who or what order'), w(0, 'truth tellers'), w(0, 'a count')];
  const stepAt = [w(1, 'make a table'), w(1, 'start with'), w(1, 'assume'), w(1, 'check every')];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 124, width: 1720, height: 690, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '14px 50px' }}>
        <div style={{ fontSize: 80, fontWeight: 900, color: VIO, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Logic Puzzles</div>
        <div style={{ display: 'flex', gap: 60, marginTop: 6 }}>
          <div style={{ flex: 1, ...fadeUp(f, L(0, 0.05), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: CASE[0], letterSpacing: 3, marginBottom: 4 }}>SIGNALS</div>
            {SUM_SIG.map((s, i) => (
              <div key={i} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, sigAt[i], 10) }}><span style={{ color: CASE[0] }}>● </span>{s}</div>
            ))}
          </div>
          <div style={{ flex: 1.2, ...fadeUp(f, L(1, 0.05), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: CASE[1], letterSpacing: 3, marginBottom: 4 }}>STEPS</div>
            {SUM_STEPS.map((s, i) => (
              <div key={i} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, stepAt[i], 10) }}><span style={{ color: CASE[1] }}>{i + 1}. </span>{s}</div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 22, display: 'inline-block', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '2px 34px', fontSize: 56, fontWeight: 900, ...fadeUp(f, w(2, 'contradiction'), 12) }}>Contradiction → cross the case out</div>
        <div style={{ marginTop: 14, fontSize: 60, lineHeight: 1.2, fontWeight: 900, color: C.ink, ...fadeUp(f, w(3, 'one safe'), 12) }}>One safe step at a time.</div>
      </div>
      <SignOff start={w(3, 'keep reasoning')} text="Keep reasoning!" />
    </>
  );
};

void [AssumeCard, Arrow, LC, TypeDot];
