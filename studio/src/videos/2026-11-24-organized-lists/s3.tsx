import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Chs } from './choices';
import { At, BAD, CaseCard, Chip, Edge, GOOD, Machine, Node, Opt, QBox, ROW, STEPS, Svg, Tex, GreenPill, HT } from './kit';
import { Chime, F, Pieces, Say, TICK, Tag, VIO, wf, win } from './parts';
import type { Pt } from '../../lib/grid';

const CH3 = ['1', '2', '3', '4', '5'];
const Q3 = 'How many starting numbers give exactly 1 after the 6th step?';

// ================================================================= EXAMPLE 3
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Machine x={100} y={130} w={900} h={330} o={F(f, 0, 12)} size={72} />
      <QBox x={1040} y={130} w={780} size={56} o={F(f, wf(scene, 0, 'back to our machine'), 12)}>{Q3}</QBox>
      <Chs x={100} y={540} size={76} gap={22} items={CH3.map((c, i) => ({ label: c, start: wf(scene, 0, 'add one') + 4 * i }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Machine x={100} y={130} w={1000} size={64} />
    <QBox x={100} y={440} w={1200} size={50}>{Q3}</QBox>
    <Chs x={100} y={645} size={64} gap={18} items={CH3.map((c) => ({ label: c, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex3-rule
export const Ex3Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const a0 = win(f, 0, L(1, 0.0), 10);
  const cross = ease(f, wf(scene, 0, 'never end'), 10);
  const back = ease(f, wf(scene, 0, 'backward'), 12);
  return (
    <>
      <div style={{ opacity: a0 }}>
        <Svg>
          <line x1={240} y1={330} x2={1100} y2={330} stroke={ROW[1]} strokeWidth={10} strokeLinecap="round" />
          <path d="M 1060 290 L 1110 330 L 1060 370" fill="none" stroke={ROW[1]} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          <g opacity={cross} stroke={BAD} strokeWidth={16} strokeLinecap="round">
            <line x1={560} y1={270} x2={780} y2={390} />
            <line x1={780} y1={270} x2={560} y2={390} />
          </g>
          <line x1={1700} y1={620} x2={880} y2={620} stroke={ROW[0]} strokeWidth={10} strokeLinecap="round" opacity={back} />
          <path d="M 920 580 L 870 620 L 920 660" fill="none" stroke={ROW[0]} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={back} />
        </Svg>
        <Say x={240} y={170} w={1200} start={wf(scene, 0, 'going forward')} size={64} color={C.ink} weight={900}>forward: <span style={{ color: BAD }}>∞</span> starts</Say>
        <Say x={880} y={470} w={1000} start={wf(scene, 0, 'backward')} size={64} color={ROW[0]} weight={900}>backward from 1</Say>
        <div style={{ position: 'absolute', left: 1700, top: 570, width: 100, height: 100, borderRadius: '50%', background: '#fff', border: `6px solid ${ROW[0]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: back }}>1</div>
      </div>
      <CaseCard x={100} y={140} w={800} h={390} color={ROW[0]} label="back rule 1: undo ÷ 2" start={wf(scene, 1, 'what can')} labelSize={48}>
        <At x={60} y={135} o={F(f, wf(scene, 1, 'its double'), 8)}><Tex tex="\text{before } n:\ 2n" size={84} /></At>
        <At x={60} y={285} o={F(f, wf(scene, 1, 'always works'), 8)}><span style={{ fontSize: 56, fontWeight: 900, color: ROW[0] }}>always works</span></At>
      </CaseCard>
      <CaseCard x={1020} y={140} w={800} h={390} color={ROW[1]} label="back rule 2: undo × 3 + 1" start={wf(scene, 2, 'second way back')} labelSize={48}>
        <At x={60} y={125} o={F(f, wf(scene, 2, 'subtract one'), 8)}><Tex tex="\text{before } n:\ \dfrac{n-1}{3}" size={76} /></At>
      </CaseCard>
      <Tag x={1056} y={555} start={wf(scene, 3, 'only counts')} color={ROW[1]} size={50}>only if odd and whole</Tag>
      {/* why it works from 4 but not from 2 */}
      <Say x={100} y={690} w={840} start={wf(scene, 3, 'only counts', 0, 1)} size={54} weight={900}>from 4: (4 − 1) ÷ 3 = 1 <span style={{ color: GOOD }}>✓ odd</span></Say>
      <Say x={960} y={690} w={900} start={wf(scene, 3, 'odd whole')} size={54} weight={900}>from 2: (2 − 1) ÷ 3 <span style={{ color: BAD }}>✗ not whole</span></Say>
    </>
  );
};

// ----------------------------------------------------------------- ex3-tree
const CX = [1680, 1460, 1240, 1020, 800, 580, 360];
type N = { id: string; c: number; y: number; t: string; par?: string; purple?: boolean; at: number };
export const Ex3Tree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const nodes: N[] = [
    { id: 'r', c: 0, y: 540, t: '1', at: 0 },
    { id: 'a', c: 1, y: 540, t: '2', par: 'r', at: wf(scene, 0, 'only two', 0, 1) },
    { id: 'b', c: 2, y: 540, t: '4', par: 'a', at: wf(scene, 0, 'only four', 0, 1) },
    { id: 'c', c: 3, y: 380, t: '8', par: 'b', at: wf(scene, 1, 'eight') },
    { id: 'd', c: 3, y: 700, t: '1', par: 'b', purple: true, at: wf(scene, 1, 'also one', 0, 1) },
    { id: 'e', c: 4, y: 380, t: '16', par: 'c', at: wf(scene, 3, 'sixteen') + 10 },
    { id: 'g', c: 4, y: 700, t: '2', par: 'd', at: wf(scene, 3, 'two again') },
    { id: 'h', c: 5, y: 300, t: '32', par: 'e', at: wf(scene, 4, 'thirty two') },
    { id: 'i', c: 5, y: 460, t: '5', par: 'e', purple: true, at: wf(scene, 4, 'also five', 0, 1) },
    { id: 'j', c: 5, y: 700, t: '4', par: 'g', at: wf(scene, 4, 'two four', 0, 1) },
    { id: 'k', c: 6, y: 300, t: '64', par: 'h', at: wf(scene, 5, 'sixty four') },
    { id: 'l', c: 6, y: 460, t: '10', par: 'i', at: wf(scene, 5, 'ten') },
    { id: 'm', c: 6, y: 620, t: '8', par: 'j', at: wf(scene, 5, 'eight') },
    { id: 'n', c: 6, y: 780, t: '1', par: 'j', purple: true, at: wf(scene, 5, 'and one', 0, 1) },
  ];
  const P = (n: N): Pt => [CX[n.c], n.y];
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const leaves = ['k', 'l', 'm', 'n'];
  const leafT = ['sixty four', 'ten', 'eight', 'and one'].map((p) => wf(scene, 6, p));
  const dT = wf(scene, 6, 'answer is d', 0, 2);
  const loopO = ease(f, wf(scene, 2, 'one loops'), 10) * (1 - ease(f, L(5, 0), 10));
  const eq1 = ease(f, wf(scene, 1, 'one tripled'), 8) * (1 - ease(f, L(2, 0), 8));
  const eq2 = ease(f, wf(scene, 4, 'five tripled'), 8) * (1 - ease(f, L(5, 0), 8));
  const labs = ['', '1 step\nback', '2 steps\nback', '3 steps\nback', '4 steps\nback', '5 steps\nback', '6 steps\nback'];
  const keepRing = ease(f, wf(scene, 2, 'one loops'), 8) * (1 - ease(f, L(3, 0), 8));
  return (
    <>
      {labs.map((l, c) => (
        <div key={c} style={{ position: 'absolute', left: CX[c] - 110, top: 126, width: 220, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.05, whiteSpace: 'pre-line', opacity: ease(f, c === 0 ? 99999 : nodes.find((n) => n.c === c)!.at - 4, 8) }}>{l}</div>
      ))}
      <Svg>
        {nodes.filter((n) => n.par).map((n) => (
          <Edge key={n.id} a={P(byId[n.par!])} b={P(n)} start={n.at - 2} color={n.purple ? ROW[1] : ROW[0]} w={9} />
        ))}
        {nodes.map((n) => (
          <Node key={n.id} p={P(n)} t={n.t} start={n.at} color={n.purple ? ROW[1] : C.ink} size={48} ring={n.id === 'd' && keepRing > 0 ? ROW[2] : leaves.includes(n.id) && f >= leafT[leaves.indexOf(n.id)] ? GOOD : undefined} />
        ))}
      </Svg>
      <div style={{ position: 'absolute', left: 880, top: 745, opacity: eq1 }}><Tex tex="3\cdot 1+1=4" size={60} color={ROW[1]} /></div>
      <div style={{ position: 'absolute', left: 270, top: 540, opacity: eq2 }}><Tex tex="3\cdot 5+1=16" size={60} color={ROW[1]} /></div>
      <div style={{ position: 'absolute', left: 1100, top: 750, display: 'flex', alignItems: 'center', gap: 24, opacity: loopO, whiteSpace: 'nowrap' }}>
        <div style={{ background: C.card, borderRadius: 22, padding: '4px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>1 → 4 → 2 → 1 ↻</div>
        <div style={{ background: ROW[2], color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, opacity: ease(f, wf(scene, 2, 'keep that branch'), 8) }}>keep it!</div>
      </div>
      {/* tally */}
      <div style={{ position: 'absolute', left: 1190, top: 745, opacity: ease(f, wf(scene, 6, 'four starting numbers'), 10) }}>
        <GreenPill size={60}>4 starting numbers</GreenPill>
      </div>
      <Chs x={1180} y={635} size={48} gap={8} items={CH3.map((c, i) => ({ label: c, start: 0, right: i === 3 ? dT : undefined }))} />
      <Chime at={dT} />
      <Confetti x={1400} y={500} start={dT} seed={13} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seq = ['1', '4', '2', '1', '4', '2', '1'];
  const st = [0, 1, 2, 3, 4, 5, 6].map((k) => wf(scene, 0, 'one four two one four two one', 0, k));
  return (
    <>
      {seq.map((s, i) => (
        <div key={i}>
          <Chip x={140 + i * 240} y={230} w={110} h={100} t={s} start={st[i]} size={64} ring={i === 6 && f >= st[6] ? GOOD : undefined} />
          {i < 6 && (
            <>
              <div style={{ position: 'absolute', left: 140 + i * 240 + 110, top: 238, width: 130, textAlign: 'center', fontSize: 64, fontWeight: 900, color: ROW[0], opacity: ease(f, st[i + 1], 8) }}>→</div>
              <div style={{ position: 'absolute', left: 140 + i * 240 + 135, top: 150, width: 80, height: 70, borderRadius: 999, background: C.violetSoft, color: VIO, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, st[i + 1], 8) }}>{i + 1}</div>
            </>
          )}
        </div>
      ))}
      <Opt x={1480} y={375} i={3} label="4" start={0} green />
      <Opt x={100} y={375} i={2} label="3" start={wf(scene, 1, 'c three')} />
      <Say x={380} y={387} w={1000} start={wf(scene, 1, 'forgets')} size={52} color={BAD} weight={900}>forgot 1 itself</Say>
      <Opt x={100} y={482} i={1} label="2" start={wf(scene, 2, 'b two')} />
      <Say x={380} y={494} w={1100} start={wf(scene, 2, 'misses the loop')} size={52} color={BAD} weight={900}>missed the loop at 4</Say>
      <Opt x={100} y={589} i={0} label="1" start={wf(scene, 3, 'a one')} />
      <Say x={380} y={601} w={1000} start={wf(scene, 3, 'only ever doubles')} size={52} color={BAD} weight={900}>doubling only: 64</Say>
      <Opt x={100} y={696} i={4} label="5" start={wf(scene, 3, 'and five', 0, 1)} />
      <Say x={380} y={708} w={1100} start={wf(scene, 3, 'too many')} size={52} color={BAD} weight={900}>too many: only 4 ends</Say>
    </>
  );
};

// ----------------------------------------------------------------- traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w1 = win(f, 0, L(1, 0.0), 10);
  const w2 = win(f, L(1, 0.0), L(2, 0.0), 10);
  const w3 = win(f, L(2, 0.0), L(3, 0.0), 10);
  const w4 = win(f, L(3, 0.0), undefined, 10);
  const sums = ['3', '4', '5', '5', '6', '7'];
  const sixT = wf(scene, 1, 'six pairs');
  const circ = ease(f, wf(scene, 1, 'five different'), 10);
  const loopT = wf(scene, 2, 'missing the loop');
  const flashP = ease(f, loopT, 6) * (1 - ease(f, loopT + 40, 16));
  const fives = [0, 1, 2].map((k) => wf(scene, 4, 'five times five times five', 0, 2 * k));
  return (
    <>
      <CaseCard x={100} y={130} w={1720} h={600} color={BAD} label="Trap 1: no fixed order" start={0} o={w1}>
        <At x={80} y={170}><span style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>one box:</span></At>
        <Chip x={80} y={260} w={280} t="1×2×18" start={wf(scene, 0, 'one by two')} size={56} h={90} />
        <Chip x={80} y={390} w={280} t="2×18×1" start={wf(scene, 0, 'two by eighteen')} size={56} h={90} strike={wf(scene, 0, 'one box twice')} />
        <At x={420} y={405} o={F(f, wf(scene, 0, 'one box twice'), 8)}><span style={{ fontSize: 60, fontWeight: 900, color: BAD }}>same box twice</span></At>
      </CaseCard>
      <CaseCard x={100} y={130} w={1720} h={600} color={BAD} label="Trap 2: keeping repeats" start={L(1, 0)} o={w2}>
        {sums.map((s, i) => (
          <Chip key={i} x={80 + i * 170} y={200} w={140} t={s} start={wf(scene, 1, 'our sums') + 5 * i} size={64} h={100} />
        ))}
        <div style={{ position: 'absolute', left: 80 + 2 * 170 - 14, top: 186, width: 340, height: 128, borderRadius: 40, border: `7px solid ${BAD}`, boxSizing: 'border-box', opacity: circ }} />
        <At x={80} y={380} o={F(f, sixT, 8)}><Pieces size={76} color={BAD} items={[['6 pairs', sixT], [',  only 5 different sums', wf(scene, 1, 'only five')]]} /></At>
      </CaseCard>
      <CaseCard x={100} y={130} w={1720} h={600} color={BAD} label="Trap 3: stopping too soon" start={L(2, 0)} o={w3}>
        <svg viewBox="0 0 1720 650" style={{ position: 'absolute', left: 0, top: 0, width: 1720, height: 650 }}>
          <g transform="translate(0 0)">
            {/* same direction and edge colours as the tree in example 3; the forgotten branch comes last */}
            <Edge a={[880, 340]} b={[560, 220]} start={L(2, 0) + 10} color={ROW[0]} w={9} />
            <Edge a={[560, 220]} b={[240, 220]} start={L(2, 0) + 22} color={ROW[0]} w={9} />
            <Edge a={[880, 340]} b={[560, 460]} start={loopT} color={ROW[1]} w={9} />
            <Edge a={[560, 460]} b={[240, 460]} start={wf(scene, 2, 'follow every')} color={ROW[0]} w={9} />
            <Node p={[880, 340]} t="4" start={L(2, 0) + 6} />
            <Node p={[560, 220]} t="8" start={L(2, 0) + 16} />
            <Node p={[240, 220]} t="16" start={L(2, 0) + 28} />
            <Node p={[560, 460]} t="1" start={loopT + 8} color={ROW[1]} ring={flashP > 0 ? ROW[2] : undefined} />
            <Node p={[240, 460]} t="2" start={wf(scene, 2, 'follow every') + 8} />
          </g>
        </svg>
        <At x={1100} y={250} o={F(f, loopT, 8)}><span style={{ fontSize: 60, fontWeight: 900, color: BAD }}>missed the loop</span></At>
        <At x={1100} y={350} o={F(f, wf(scene, 2, 'follow every'), 8)}><span style={{ fontSize: 56, fontWeight: 900, color: C.ink }}>follow every branch</span></At>
      </CaseCard>
      <CaseCard x={100} y={130} w={1720} h={600} color={ROW[2]} label="When NOT to list" start={L(3, 0)} o={w4}>
        <At x={80} y={110}><span style={{ fontSize: 56, fontWeight: 800 }}>How many 3-digit numbers use only odd digits?</span></At>
        <At x={80} y={195} o={F(f, wf(scene, 3, 'odd digits'), 8)}><span style={{ fontSize: 52, fontWeight: 800, color: VIO }}>5 odd digits: 1, 3, 5, 7, 9</span></At>
        <Chip x={1290} y={300} w={350} h={120} t="List it?" start={wf(scene, 3, 'not to list')} size={72} color={VIO} strike={wf(scene, 4, "don't list")} />
        <At x={80} y={300}><Pieces size={100} color={C.green} items={[['5', fives[0]], [' × 5', fives[1]], [' × 5', fives[2]], [' = 125', fives[2] + 12]]} /></At>
        <At x={80} y={470} o={F(f, wf(scene, 4, 'multiplication principle'), 8)}><div style={{ display: 'inline-block', background: ROW[2], color: '#fff', borderRadius: 999, padding: '2px 36px', fontSize: 52, fontWeight: 900 }}>Core Formula: Multiplication principle</div></At>
      </CaseCard>
    </>
  );
};

// ----------------------------------------------------------------- tips
const TREE8 = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'];
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const goodT = wf(scene, 1, 'good ends');
  return (
    <>
      <CaseCard x={100} y={130} w={840} h={620} color={ROW[0]} label="Tip 1: know when to stop" start={0}>
        <At x={50} y={130} o={F(f, wf(scene, 0, 'edge cubed'), 8)}><Tex tex="a\le b\le c\ \Rightarrow\ a^3\le 36" size={64} /></At>
        <At x={50} y={250} o={F(f, wf(scene, 0, 'thirty six'), 8)}><Tex tex="3^3=27\le 36" size={80} color={C.green} /></At>
        <At x={50} y={370} o={F(f, wf(scene, 0, "so it's"), 8)}><Tex tex="4^3=64>36" size={80} color={BAD} /></At>
        <At x={50} y={500} o={F(f, wf(scene, 0, 'three at most'), 8)}><span style={{ fontSize: 56, fontWeight: 900, color: C.ink }}>so a is 3 at most</span></At>
      </CaseCard>
      <CaseCard x={980} y={130} w={840} h={620} color={ROW[1]} label="Tip 2: count the ends" start={L(1, 0)}>
        {TREE8.map((s, k) => {
          const good = k === 0 || k === 1 || k === 4;
          return (
            <div key={s} style={{ position: 'absolute', left: 40 + (k % 4) * 190, top: 120 + Math.floor(k / 4) * 100, width: 170, height: 76, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${good && f >= goodT ? GOOD : '#d3d8e4'}`, background: good && f >= goodT ? 'rgba(33,196,93,0.12)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 1, "coin's tree") + 4 * k, 8) }}>
              <HT s={s} size={50} />
            </div>
          );
        })}
        <At x={40} y={405} o={F(f, wf(scene, 1, 'divide by'), 8)}><Tex tex="P=\dfrac{\text{good ends}}{\text{all ends}}" size={72} /></At>
        <At x={40} y={315} o={F(f, wf(scene, 1, 'equally likely'), 8)}><span style={{ fontSize: 54, fontWeight: 900, color: ROW[1] }}>equally likely ends</span></At>
      </CaseCard>
    </>
  );
};

// ----------------------------------------------------------------- summary
const SUM_SIG = ['a small count', 'a choice at each step', "order doesn't matter"];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sigT = ['a small count', 'a choice at', 'order that'].map((p) => wf(scene, 0, p));
  const stepT = ['pick a', 'list or', 'cross out', 'then count'].map((p) => wf(scene, 1, p));
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 125, width: 1720, height: 705, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '20px 50px' }}>
        <div style={{ fontSize: 80, fontWeight: 900, color: VIO, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Organized Lists &amp; Trees</div>
        <div style={{ display: 'flex', gap: 50, marginTop: 8 }}>
          <div style={{ flex: 1, ...fadeUp(f, wf(scene, 0, 'the signals'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: ROW[0], letterSpacing: 3, marginBottom: 4 }}>SIGNALS</div>
            {SUM_SIG.map((s, i) => (
              <div key={i} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, sigT[i], 10) }}>
                <span style={{ color: ROW[0] }}>● </span>{s}
              </div>
            ))}
          </div>
          <div style={{ flex: 1.3, ...fadeUp(f, wf(scene, 1, 'the steps'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: ROW[1], letterSpacing: 3, marginBottom: 4 }}>STEPS</div>
            {STEPS.map((s, i) => (
              <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, stepT[i], 10) }}>
                <span style={{ color: ROW[1] }}>{i + 1}. </span>{s}
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 26, display: 'inline-block', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '2px 34px', fontSize: 56, fontWeight: 900, ...fadeUp(f, wf(scene, 2, 'a fixed order'), 12) }}>A fixed order gives every option one spot</div>
        <div style={{ marginTop: 22, fontSize: 60, fontWeight: 900, color: C.ink, ...fadeUp(f, wf(scene, 3, 'make the list'), 12) }}>Make the list, then trust the list.</div>
      </div>
      <SignOff start={wf(scene, 3, 'keep it tidy')} text="Keep it tidy!" />
    </>
  );
};
