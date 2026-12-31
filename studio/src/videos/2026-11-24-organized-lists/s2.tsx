import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Chs } from './choices';
import { BAD, Badge, Chip, Edge, GOOD, GREY, GreenPill, HT, KeyChip, Node, Opt, QBox, ROW, Svg, Tex } from './kit';
import { Chime, F, Pieces, Say, TICK, Tag, VIO, wf } from './parts';

// ================================================================= EXAMPLE 1
const COLX = [200, 520, 840, 1160];
const LEAF = (k: number) => 240 + 80 * k;
const R1 = 35; // node radius of the coin tree: 8 leaves, 80 apart
const midY = (lvl: number, j: number) => {
  // node j of level lvl (0 root, 3 leaves)
  const span = 2 ** (3 - lvl);
  const ys = Array.from({ length: span }, (_, k) => LEAF(j * span + k));
  return (ys[0] + ys[span - 1]) / 2;
};
const OUT = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'];
const Q1A = 'A fair coin is flipped three times. ';
const Q1B = 'What is the probability that heads comes up at least twice in a row?';

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const qOut = 1 - ease(f, L(3, 0.0), 10);
  const edgeT = [wf(scene, 3, 'splits into'), wf(scene, 3, 'two four eight', 0, 1) - 8, wf(scene, 3, 'two four eight', 0, 2) - 8];
  const nodeColor = (c: string) => (c === 'H' ? ROW[0] : ROW[1]);
  const cntT = [0, 1, 2].map((k) => wf(scene, 3, 'two four eight', 0, k));
  const goodT = [0, 1, 2].map((k) => wf(scene, 5, 'works', k));
  const good = [0, 1, 4];
  const otherT = [0, 1, 2, 3].map((k) => wf(scene, 7, 'four ends') + k * 10);
  const notT = wf(scene, 6, 'not in a row');
  const pT = wf(scene, 8, 'three eighths');
  const pO = pop(f, pT);
  return (
    <>
      {qOut > 0 && (
        <QBox x={100} y={130} w={1720} size={54} o={qOut}>
          <span style={{ opacity: ease(f, wf(scene, 0, 'a fair coin'), 12) }}>{Q1A}</span>
          <span style={{ opacity: ease(f, wf(scene, 1, 'what is'), 12) }}>{Q1B}</span>
        </QBox>
      )}
      {/* reminder of the question while the tree grows */}
      <Say x={100} y={135} w={330} start={L(3, 0.0)} size={50} color={VIO} weight={900}>2 heads<br />in a row?</Say>
      {/* counter 2 → 4 → 8 above the levels */}
      {[2, 4, 8].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: COLX[i + 1] - 50, top: 122, width: 100, display: 'flex', justifyContent: 'center', opacity: ease(f, cntT[i], 8), transform: `scale(${pop(f, cntT[i])})` }}>
          <GreenPill size={50}>{n}</GreenPill>
        </div>
      ))}
      <Svg>
        {/* edges */}
        {[1, 2, 3].map((lv) =>
          Array.from({ length: 2 ** lv }, (_, j) => (
            <Edge key={`${lv}-${j}`} a={[COLX[lv - 1], midY(lv - 1, j >> 1)]} b={[COLX[lv], midY(lv, j)]} start={edgeT[lv - 1]} color={GREY} r={R1} />
          )),
        )}
        <Node p={[COLX[0], midY(0, 0)]} t="" r={R1} start={wf(scene, 2, 'grow a tree')} color={VIO} fill={VIO} />
        {[1, 2, 3].map((lv) =>
          Array.from({ length: 2 ** lv }, (_, j) => {
            const c = j % 2 === 0 ? 'H' : 'T';
            return <Node key={`${lv}-${j}`} p={[COLX[lv], midY(lv, j)]} t={c} r={R1} start={edgeT[lv - 1] + 8} color={nodeColor(c)} />;
          }),
        )}
        {/* the 8 ends */}
        {OUT.map((o, k) => {
          const isGood = good.includes(k);
          const gi = good.indexOf(k);
          const rest = [3, 5, 6, 7].indexOf(k);
          return (
            <g key={o}>
              {isGood && <Badge p={[1450, LEAF(k)]} ok start={goodT[gi]} size={46} />}
              {k === 2 && <Badge p={[1450, LEAF(k)]} ok={false} start={notT} size={46} />}
              {rest >= 0 && <Badge p={[1450, LEAF(k)]} ok={false} grey start={otherT[rest]} size={46} />}
            </g>
          );
        })}
      </Svg>
      {OUT.map((o, k) => {
        const s = wf(scene, 4, 'each of the') + 9 * k;
        const isGood = good.includes(k);
        const gi = good.indexOf(k);
        const ringO = isGood ? ease(f, goodT[gi], 8) : 0;
        const redO = k === 2 ? ease(f, notT, 8) : 0;
        return (
          <div key={o} style={{ position: 'absolute', left: 1250, top: LEAF(k) - 31, width: 150, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8), transform: `translateX(${(1 - ease(f, s, 8)) * -20}px)`, border: `5px solid ${ringO > 0 ? GOOD : redO > 0 ? BAD : 'transparent'}`, borderRadius: 16, boxSizing: 'border-box', background: ringO > 0 ? 'rgba(33,196,93,0.12)' : 'transparent' }}>
            <HT s={o} size={48} />
          </div>
        );
      })}
      {/* the HH run underlined in each good end */}
      {good.map((k, gi) => {
        const x0 = k === 4 ? 1250 + 12 + 34 : 1250 + 12;
        return <div key={k} style={{ position: 'absolute', left: x0 + 4, top: LEAF(k) + 22, width: 68, height: 8, borderRadius: 4, background: GOOD, opacity: ease(f, goodT[gi] + 6, 8) }} />;
      })}
      <Tag x={1520} y={LEAF(2) - 48} start={notT} out={L(7, 0)} color={BAD} size={48} outline>
        <span style={{ display: 'inline-block', lineHeight: 1.15, whiteSpace: 'normal', width: 330, textAlign: 'center' }}>two heads, not in a row</span>
      </Tag>
      <div style={{ position: 'absolute', left: 1500, top: 500, opacity: pO, transform: `scale(${0.7 + 0.3 * pO})`, transformOrigin: 'left center', background: C.green, borderRadius: 40, padding: '30px 28px', whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(33,196,93,0.35)' }}>
        <Tex tex="P=\dfrac{3}{8}" size={74} color="#fff" />
      </div>
      <Chime at={pT} />
      <Confetti x={1640} y={500} start={pT} seed={5} />
    </>
  );
};

// ================================================================= EXAMPLE 2
const CH2 = ['5', '7', '8', '9', '36'];
export const Q2 = 'A box has whole-number edges and a volume of 36 cubic centimeters. Boxes with the same three edges in a different order count as the same. How many different boxes are possible?';

/** a = depth, b = height, c = width: drawn so that a < b < c, letters on the EDGES. */
const BoxSketch: React.FC<{ o: number; dx?: number; dy?: number }> = ({ o, dx = 520, dy = -50 }) => (
  <Svg>
    <g opacity={o} transform={`translate(${dx} ${dy})`}>
      <polygon points="760,640 1060,640 1160,570 860,570" fill="#e3e6ee" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <polygon points="1060,640 1160,570 1160,730 1060,800" fill="#c9cede" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <rect x={760} y={640} width={300} height={160} fill="#fff" stroke={C.ink} strokeWidth={6} />
      <text x={1150} y={796} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={64} fill={ROW[0]} textAnchor="middle" dominantBaseline="central">a</text>
      <text x={1198} y={650} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={64} fill={ROW[1]} textAnchor="middle" dominantBaseline="central">b</text>
      <text x={910} y={838} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={64} fill={ROW[2]} textAnchor="middle" dominantBaseline="central">c</text>
    </g>
  </Svg>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QBox x={100} y={120} w={1720} size={52} o={F(f, wf(scene, 0, 'example two'), 12)}>
        {Q2}
      </QBox>
      <Chs x={100} y={500} size={72} gap={22} items={CH2.map((c, i) => ({ label: c, start: wf(scene, 0, 'cubic centimeters') + 4 * i }))} />
      <BoxSketch o={F(f, wf(scene, 0, 'a box'), 14)} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QBox x={100} y={130} w={1200} size={48}>{Q2}</QBox>
    <Chs x={100} y={600} size={56} gap={10} items={CH2.map((c) => ({ label: c, start: 0 }))} />
    <BoxSketch o={1} dx={112} dy={-80} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex2-solve
const RY = [335, 440, 545, 650];
const EXPR = [
  ['1×1×36', '1×2×18', '1×3×12', '1×4×9', '1×6×6'],
  ['2×2×9', '2×3×6'],
  ['3×3×4'],
];
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const keyT = ['one', 'two', 'three', 'four'].map((n, k) => wf(scene, [1, 3, 5, 6][k], `smallest edge ${n}`, 0, 2));
  const itemT = [
    ['one by one', 'one by two', 'one by three', 'one by four', 'one by six'].map((p) => wf(scene, 2, p)),
    ['two by two', 'two by three'].map((p) => wf(scene, 4, p)),
    [wf(scene, 5, 'three by three')],
  ];
  const pillT = [wf(scene, 2, 'five boxes'), wf(scene, 4, 'two more'), wf(scene, 5, 'by four', 0, 1) + 10];
  // the rule for the row being listed; each number shows when it is said
  const BAN: [string, number][][] = [
    [['smallest edge first: ', wf(scene, 0, 'smallest edge first')], ['a ≤ b ≤ c', wf(scene, 0, 'smallest edge first', 0, 2)]],
    [['a = 1:  ', keyT[0]], ['b × c = 36', wf(scene, 1, 'thirty six')]],
    [['a = 2:  ', keyT[1]], ['b × c = 18', wf(scene, 3, 'eighteen')], [',  b ≥ 2', wf(scene, 3, 'at least two')]],
    [['a = 3:  ', keyT[2]], ['b × c = 12', wf(scene, 5, 'twelve')], [',  b ≥ 3', wf(scene, 5, 'at least three')]],
    [['a = 4:  ', keyT[3]], ['too big', wf(scene, 6, 'already too big')]],
  ];
  const bT = BAN.map((b) => b[0][1]);
  const bi = bT.reduce((a, t, i) => (f >= t ? i : a), 0);
  const sumT = wf(scene, 7, 'five plus two');
  const cT = wf(scene, 7, 'answer is c', 0, 2);
  const chs = CH2.map((c, i) => ({ label: c, start: 0, right: i === 2 ? cT : undefined }));
  const bo = ease(f, bT[bi], 1) * (1 - ease(f, sumT - 6, 8));
  return (
    <>
      <QBox x={100} y={118} w={1720} size={48} o={1}>Box volume 36 · whole edges · same edges in any order = one box</QBox>
      <Chs x={100} y={230} size={48} gap={14} items={chs} />
      <div style={{ position: 'absolute', left: 900, top: 224, opacity: bo }}>
        <Pieces size={56} color={bi === 4 ? BAD : VIO} items={BAN[bi]} />
      </div>
      {EXPR.map((r, ri) => (
        <div key={ri}>
          <KeyChip x={100} y={RY[ri]} w={220} t={`edge ${ri + 1}`} color={ROW[ri]} start={keyT[ri]} h={78} />
          {r.map((e, k) => (
            <Chip key={k} x={360 + k * 260} y={RY[ri]} w={240} t={e} start={itemT[ri][k]} size={50} color={C.ink} />
          ))}
          <div style={{ position: 'absolute', left: 360 + r.length * 260 + 10, top: RY[ri], opacity: ease(f, pillT[ri], 8), transform: `scale(${pop(f, pillT[ri])})` }}>
            <GreenPill size={58}>{[5, 2, 1][ri]}</GreenPill>
          </div>
        </div>
      ))}
      {/* edge 4 */}
      <KeyChip x={100} y={RY[3]} w={220} t="edge 4" color={ROW[3]} start={keyT[3]} />
      <Chip x={360} y={RY[3]} w={560} t={<Pieces size={50} color={BAD} items={[['4×4×4', 0], [' = 64', wf(scene, 6, 'sixty four')], [' > 36', wf(scene, 6, 'already too big')]]} />} start={wf(scene, 6, 'four times four')} ring={BAD} />
      <div style={{ position: 'absolute', left: 100, top: 748, width: 1720 * ease(f, wf(scene, 6, 'we stop'), 14), height: 12, borderRadius: 6, background: GREY }} />
      <Say x={100} y={770} w={700} start={wf(scene, 6, 'we stop', 0, 1)} size={48} color={GREY} weight={900}>stop</Say>
      <div style={{ position: 'absolute', left: 1100, top: 500 }}>
        <Pieces size={96} color={C.green} items={[['5', sumT], [' + 2', wf(scene, 7, 'plus two')], [' + 1', wf(scene, 7, 'plus one')], [' = 8', wf(scene, 7, 'is eight')]]} />
      </div>
      <Chime at={cT} />
      <Confetti x={1400} y={480} start={cT} seed={9} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const DIV = [1, 2, 3, 4, 6, 9, 12, 18, 36];
  return (
    <>
      <Opt x={1480} y={130} i={2} label="8" start={0} green />
      <Opt x={100} y={130} i={0} label="5" start={wf(scene, 0, 'a five')} />
      <Say x={380} y={142} w={1050} start={wf(scene, 0, 'stops after')} size={52} color={BAD} weight={900}>stopped after edge 1</Say>
      <Opt x={100} y={250} i={1} label="7" start={wf(scene, 1, 'b seven')} />
      <Say x={380} y={262} w={1050} start={wf(scene, 1, 'forgets')} size={52} color={BAD} weight={900}>forgot 3×3×4</Say>
      <Opt x={100} y={370} i={3} label="9" start={wf(scene, 2, 'd nine')} />
      <Say x={380} y={382} w={1450} start={wf(scene, 2, 'divisors')} size={52} color={BAD} weight={900}>divisors of 36: one edge, not a box</Say>
      {DIV.map((d, k) => (
        <div key={d} style={{ position: 'absolute', left: 100 + k * 130, top: 470, width: 112, height: 70, borderRadius: 18, background: '#fff', border: '5px solid #d3d8e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, wf(scene, 2, 'thirty six') + 5 * k, 8) }}>{d}</div>
      ))}
      <Opt x={100} y={610} i={4} label="36" start={wf(scene, 3, 'thirty six')} />
      <Say x={380} y={622} w={1450} start={wf(scene, 3, 'every box')} size={52} color={BAD} weight={900}>every order counted</Say>
      <Chip x={100} y={710} w={250} t="1×2×18" start={wf(scene, 3, 'one by two')} size={48} />
      <Chip x={380} y={710} w={250} t="2×1×18" start={wf(scene, 3, 'two by one')} size={48} strike={wf(scene, 3, 'eighteen', 1) + 10} />
    </>
  );
};
