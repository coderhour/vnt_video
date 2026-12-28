import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import { Badge, Box, CW, CHT, Card, Chime, Choices, CHOICE_TEX, Chip, ERR, Eq, Eqs, GCOL, GRN, MarkIcon, PCard, SLUG, Say, TICK, Tag, VIO, Vis, cue, gc, lineEnd, mv } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const END = 1e9;

// ---------- shared layout ----------
const ROW_X0 = 345; // the nine cards in a row, 110 wide, 30 apart
const rowX = (n: number) => ROW_X0 + (n - 1) * 140;
const PCX = [400, 960, 1520]; // centres of the three remainder panels
/** Position of card n inside its remainder panel (N cards in the box, card scale s). */
const panelPos = (n: number, N: number, s: number, y: number) => {
  const r = n % 3;
  const list = range(N).map((i) => i + 1).filter((m) => m % 3 === r);
  const k = list.indexOf(n);
  const w = CW * s;
  const gap = 22 * s;
  const total = list.length * w + (list.length - 1) * gap;
  return { x: PCX[r] - total / 2 + k * (w + gap), y };
};
const PanelBg: React.FC<{ r: number; y: number; h: number; w?: number; start: number; end?: number; label?: string; labelAt?: number }> = ({ r, y, h, w = 440, start, end, label, labelAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: PCX[r] - w / 2, top: y, width: w, height: h, borderRadius: 28, background: `${GCOL[r]}22`, border: `5px solid ${GCOL[r]}`, opacity: o }}>
      {label && labelAt !== undefined && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: -90, textAlign: 'center', opacity: ease(f, labelAt, 12), transform: `translateY(${(1 - ease(f, labelAt, 12)) * 12}px)` }}>
          <span style={{ background: GCOL[r], color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>{label}</span>
        </div>
      )}
    </div>
  );
};

const QTEXT = 'Three different numbers are chosen at random from 1, 2, 3, …,\u00a09. What is the probability that their sum is a multiple of\u00a03?';
const VTEXT = "Three different numbers from 1 to 7 are picked. What's the chance their sum is a multiple of 3?";

const TextFrac: React.FC<{ x: number; y: number; num: string; den: string; start: number; end?: number; size?: number }> = ({ x, y, num, den, start, end, size = 60 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', opacity: o, textAlign: 'center', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>
      <div style={{ padding: '0 24px 8px', borderBottom: `6px solid ${C.ink}` }}>{num}</div>
      <div style={{ paddingTop: 8 }}>{den}</div>
    </div>
  );
};

/** "÷ 6" bubble. */
const DivTag: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <Tag x={x} y={y} start={start} color={VIO} size={52}>÷ 6</Tag>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lifted = [700, 860, 1020];
  const t = cue(scene, 0, 'three numbers');
  const d = cue(scene, 0, 'divide their');
  return (
    <Bg>
      {range(9).map((i) => (
        <PCard key={i} m={0} n={i + 1} x={rowX(i + 1)} y={590} o={ease(f, i * 2, 10)} />
      ))}
      {lifted.map((x, k) => (
        <PCard key={x} m={0} back x={x} y={290 + 40 * (1 - ease(f, t + 8 * k, 14))} o={ease(f, t + 8 * k, 14)} />
      ))}
      <Say x={835} y={310} center start={d} size={80} weight={900}>+</Say>
      <Say x={995} y={310} center start={d} size={80} weight={900}>+</Say>
      <Tag x={1190} y={322} start={d} size={56} color={GRN}>÷ 3 ?</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Mark: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const p = ease(useCurrentFrame(), start, 14);
  return <span style={{ borderRadius: 10, padding: '0 4px', margin: '0 -4px', background: `rgba(123,97,255,${0.24 * p})` }}>{children}</span>;
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chosen = [2, 4, 9];
  const tray = [1230, 1370, 1510];
  const s = 0.8;
  const starts = [cue(scene, 1, 'different'), cue(scene, 1, 'numbers'), cue(scene, 1, 'chosen')];
  return (
    <Bg>
      <Card x={120} y={160} w={1680} start={0} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.4, padding: '24px 40px' }}>
        <Mark start={cue(scene, 1, 'three different')}>Three different numbers</Mark> are chosen at random from 1, 2, 3, …,{'\u00a0'}9. What is the probability that their sum is a <Mark start={cue(scene, 2, 'multiple of three')}>multiple of 3</Mark>?
      </Card>
      {range(9).map((i) => {
        const n = i + 1;
        const k = chosen.indexOf(n);
        const x0 = 120 + i * (CW * s + 24);
        const m = k >= 0 ? ease(f, starts[k], 22) : 0;
        return (
          <span key={n}>
            {k >= 0 && <PCard m={0} ghost x={x0} y={460} s={s} o={m} />}
            <PCard m={0} n={n} x={k >= 0 ? mv(f, starts[k], 22, x0, tray[k]) : x0} y={k >= 0 ? mv(f, starts[k], 22, 460, 440) - 90 * Math.sin(Math.PI * m) : 460} s={s} o={ease(f, 4 + i * 2, 10)} />
          </span>
        );
      })}
      <Say x={1414} y={560} center start={cue(scene, 1, 'chosen')} size={50} color={C.muted}>3 different numbers</Say>
      <Choices x={960} y={664} center texs={CHOICE_TEX} start={2} pulse={(i) => cue(scene, 2, 'Here are the choices') + 8 * i} />
    </Bg>
  );
};

// ---------- asked ----------
const SumRow: React.FC<{ y: number; ns: number[]; res: string; at: number[]; resAt: number; ok: boolean; tagAt: number; tag: string }> = ({ y, ns, res, at, resAt, ok, tagAt, tag }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ns.map((n, k) => (
        <PCard key={k} n={n} x={260 + k * 190} y={y} o={ease(f, at[k], 10)} />
      ))}
      {[0, 1].map((k) => (
        <Say key={k} x={260 + k * 190 + 150} y={y + 28} center start={at[k + 1]} size={80} weight={900}>+</Say>
      ))}
      <Eq x={830} y={y + 10} start={resAt} tex={`=\\;${res}`} size={100} color={ok ? C.ink : ERR} />
      <div style={{ position: 'absolute', left: 1165, top: y + 40, display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', color: ok ? GRN : ERR, ...fadeUp(f, tagAt, 10) }}>
        <MarkIcon ok={ok} size={64} start={tagAt} />
        {tag}
      </div>
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = cue(scene, 1) - 6;
  const l2 = cue(scene, 2, 'three-card'); // the "no good" row stays 2 s
  const write = cue(scene, 0, 'write each');
  const draw = cue(scene, 0, 'draw three');
  return (
    <Bg>
      <Say x={960} y={145} center start={0} size={48} weight={700}>3 different numbers from 1 to 9: how likely is a sum that is a multiple of 3?</Say>
      {/* line 0: the number tiles become cards, three are drawn */}
      <Vis b={l1}>
        {range(9).map((i) => {
          const n = i + 1;
          const k = [2, 4, 9].indexOf(n);
          const up = k >= 0 ? ease(f, draw + k * 8, 20) : 0;
          return <PCard key={n} n={n} m={ease(f, write + i * 5, 14)} x={rowX(n)} y={460 - 180 * up} ring={up > 0.5 ? VIO : undefined} />;
        })}
      </Vis>
      <Vis a={l1} b={l2}>
        <SumRow y={250} ns={[2, 4, 9]} res="15" at={[cue(scene, 1, 'two, four'), cue(scene, 1, 'four and'), cue(scene, 1, 'nine:')]} resAt={cue(scene, 1, 'fifteen')} ok tagAt={cue(scene, 1, 'a multiple')} tag="multiple of 3" />
        <SumRow y={455} ns={[1, 2, 4]} res="7" at={[cue(scene, 1, 'Draw one'), cue(scene, 1, 'two and'), cue(scene, 1, 'four: seven')]} resAt={cue(scene, 1, 'seven')} ok={false} tagAt={cue(scene, 1, 'No good')} tag="no good" />
      </Vis>
      <TextFrac x={960} y={290} num="good draws" den="all 3-card draws" size={84} start={l2 + 6} />
      <Choices x={960} y={660} center texs={CHOICE_TEX} start={0} />
    </Bg>
  );
};

// ---------- pause ----------
const PauseQ: React.FC<{ text: string; choices: boolean; scene: Scene }> = ({ text, choices, scene }) => (
  <Bg>
    <Card x={120} y={140} w={1080} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{text}</Card>
    {choices ? range(9).map((i) => <PCard key={i} m={0} n={i + 1} x={120 + i * 114} y={450} s={0.8} />) : range(7).map((i) => <PCard key={i} n={i + 1} x={120 + i * 140} y={480} />)}
    {choices && <Choices x={110} y={620} texs={CHOICE_TEX} size={48} start={0} />}
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} choices text={QTEXT} />;
const Try2: SceneComponent = ({ scene }) => <PauseQ scene={scene} choices={false} text={VTEXT} />;

// ---------- sol1-total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const orders = [[2, 4, 9], [2, 9, 4], [4, 2, 9], [4, 9, 2], [9, 2, 4], [9, 4, 2]];
  const s2 = cue(scene, 2, 'six orders') - 10; // 504 stays 2 s
  const slots = [
    { x: 430, t: cue(scene, 1, 'nine choices'), label: '9 choices', v: '9' },
    { x: 810, t: cue(scene, 1, 'then eight'), label: '8', v: '8' },
    { x: 1190, t: cue(scene, 1, 'then seven'), label: '7', v: '7' },
  ];
  return (
    <Bg>
      <Say x={960} y={170} center start={cue(scene, 0, 'how many')} end={s2} size={64}>How many sets of 3 cards?</Say>
      <Vis b={s2}>
        {slots.map((q, i) => (
          <div key={i} style={{ position: 'absolute', left: q.x, top: 290, width: 300, height: 170, borderRadius: 24, border: `6px dashed ${VIO}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 58, fontWeight: 900, color: VIO, opacity: ease(f, q.t, 10), transform: `scale(${0.8 + 0.2 * ease(f, q.t, 10)})` }}>
            {q.label}
          </div>
        ))}
        <Eqs x={960} y={520} center size={96} parts={[{ t: '9 \\times 8 \\times 7\\;', at: cue(scene, 1, 'Nine times') }, { t: '=\\;504', at: cue(scene, 1, 'five hundred four') }]} />
        <Say x={960} y={680} center start={cue(scene, 1, 'In order')} size={52} color={C.muted}>(in order)</Say>
      </Vis>
      {orders.map((o, k) => {
        const gx = 491 + (k % 3) * 360;
        const gy = 170 + Math.floor(k / 3) * 110;
        const t = cue(scene, 2, 'six orders') + k * 8;
        return (
          <span key={k}>
            {o.map((n, j) => (
              <PCard key={j} n={n} x={gx + j * 74} y={gy} s={0.62} o={ease(f, t, 10) * ease(f, s2, 10)} />
            ))}
          </span>
        );
      })}
      <Eqs x={960} y={400} center size={72} parts={[{ t: '3 \\times 2 \\times 1\\;', at: cue(scene, 2, 'three times') }, { t: '=\\;6', at: cue(scene, 2, 'Five hundred') }]} />
      <Eqs x={960} y={545} center size={96} parts={[{ t: '\\dfrac{504}{6}\\;', at: cue(scene, 2, 'Five hundred four over six') }, { t: '=\\;84\\text{ sets}', at: cue(scene, 2, 'eighty-four') }]} />
    </Bg>
  );
};

// ---------- sol1-groups ----------
const Sol1Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slideAt = (n: number) => {
    const g = n % 3;
    const ph = ['Three, six', 'One, four', 'Two, five'][g];
    return cue(scene, 1, ph) + Math.floor(((n - 1) / 3)) * 10;
  };
  const labAt = [cue(scene, 1, 'remainder zero'), cue(scene, 1, 'leave one'), cue(scene, 1, 'leave two')];
  const l2 = cue(scene, 2) - 6;
  const l3 = cue(scene, 3) - 6;
  const l4 = cue(scene, 4) - 6;
  const l5 = cue(scene, 5, 'all from one') - 10; // the 0, 1, 2 row stays 2 s
  const ex = [2, 4, 9];
  const exX = [300, 500, 700];
  // line 4: remainders of each card then number line
  const nlX = (k: number) => 360 + k * 200;
  // line 5: chip rows
  const rowY = [200, 380, 560];
  return (
    <Bg>
      <Vis b={l2}>
        {range(9).map((i) => {
          const n = i + 1;
          const t = slideAt(n);
          const p = panelPos(n, 9, 1, 250);
          const e = ease(f, t, 22);
          return <PCard key={n} n={n} x={mv(f, t, 22, rowX(n), p.x)} y={mv(f, t, 22, 560, 250)} color={e > 0.15 ? gc(n) : null} o={ease(f, 2 + i * 2, 10)} />;
        })}
        {[0, 1, 2].map((r) => (
          <PanelBg key={r} r={r} y={225} h={200} start={[cue(scene, 1, 'Three, six') - 6, cue(scene, 1, 'One, four') - 6, cue(scene, 1, 'Two, five') - 6][r]} label={`remainder ${r}`} labelAt={labAt[r]} />
        ))}
        <Say x={960} y={180} center start={0} end={cue(scene, 1) - 4} size={56} color={C.muted}>84 sets in all</Say>
        <Say x={960} y={380} center start={cue(scene, 0, 'Only each')} end={cue(scene, 1) - 4} size={60}>only the remainder after ÷ 3 matters</Say>
      </Vis>
      {/* line 2: the asked draw */}
      <Vis a={l2} b={l3}>
        {ex.map((n, k) => (
          <PCard key={n} n={n} x={exX[k]} y={190} color={gc(n)} o={ease(f, cue(scene, 2, 'The cards') + k * 5, 10)} />
        ))}
        {[0, 1].map((k) => <Say key={k} x={exX[k] + 155} y={218} center start={cue(scene, 2, 'The cards')} size={80} weight={900}>+</Say>)}
        <Eq x={830} y={200} start={cue(scene, 2, 'add to')} tex={'=\\;15'} size={100} />
        {ex.map((n, k) => <Chip key={n} r={n % 3} x={exX[k] + 10} y={380} size={90} start={cue(scene, 2, 'exactly when')} />)}
        {[0, 1].map((k) => <Say key={k} x={exX[k] + 155} y={390} center start={cue(scene, 2, 'exactly when')} size={72} weight={900}>+</Say>)}
        <Eq x={830} y={375} start={cue(scene, 2, 'their remainders')} tex={'=\\;3'} size={100} />
        <div style={{ position: 'absolute', left: 1160, top: 235, display: 'flex', alignItems: 'center', gap: 18, fontSize: 48, fontWeight: 800, color: GRN, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 2, 'multiple of three'), 10) }}>
          <MarkIcon ok size={56} start={cue(scene, 2, 'multiple of three')} />multiple of 3
        </div>
        <div style={{ position: 'absolute', left: 1160, top: 405, display: 'flex', alignItems: 'center', gap: 18, fontSize: 48, fontWeight: 800, color: GRN, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 2, 'their remainders'), 10) }}>
          <MarkIcon ok size={56} start={cue(scene, 2, 'their remainders')} />multiple of 3
        </div>
        <Say x={960} y={560} center start={cue(scene, 2, 'exactly when')} size={50}>the cards add to a multiple of 3 exactly when the remainders do</Say>
        {[0, 1, 2].map((r) => <Tag key={r} x={PCX[r]} y={690} center start={l2} color={GCOL[r]} size={48}>{`remainder ${r}`}</Tag>)}
      </Vis>
      {/* line 3: totals */}
      <Vis a={l3} b={l4}>
        <Say x={360} y={215} start={cue(scene, 3, 'Each remainder')} size={54}>each remainder:</Say>
        {[0, 1, 2].map((r) => <Chip key={r} r={r} x={800 + r * 130} y={200} size={96} start={cue(scene, 3, 'zero, one or two') + r * 10} />)}
        <Stage>
          <line x1={nlX(0)} y1={480} x2={nlX(6)} y2={480} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, cue(scene, 3, 'so three'), 14)} />
          {range(7).map((k) => <line key={k} x1={nlX(k)} y1={462} x2={nlX(k)} y2={498} stroke={C.ink} strokeWidth={6} opacity={ease(f, cue(scene, 3, 'so three') + k * 3, 10)} />)}
          {[0, 3, 6].map((k, i) => {
            const t = cue(scene, 3, ['Zero, three', 'three and', 'and six'][i]);
            return <circle key={k} cx={nlX(k)} cy={480} r={56} fill="none" stroke={GRN} strokeWidth={10} opacity={ease(f, t, 10)} />;
          })}
        </Stage>
        {range(7).map((k) => (
          <div key={k} style={{ position: 'absolute', left: nlX(k) - 40, top: 540, width: 80, textAlign: 'center', fontSize: 60, fontWeight: 900, color: k % 3 === 0 && f >= cue(scene, 3, ['Zero, three', 'three and', 'and six'][k / 3]) ? GRN : C.ink, opacity: ease(f, cue(scene, 3, 'so three') + k * 3, 10) }}>{k}</div>
        ))}
        <Say x={960} y={640} center start={cue(scene, 3, 'total zero')} size={50} color={C.muted}>total of the 3 remainders</Say>
      </Vis>
      {/* line 4: chip rows */}
      <Vis a={l4} b={l5}>
        {[
          { y: rowY[0], lab: '0', chips: [0, 0, 0], at: cue(scene, 4, 'Zero is'), c: cue(scene, 4, 'zero, zero, zero') },
          { y: rowY[1], lab: '6', chips: [2, 2, 2], at: cue(scene, 4, 'Six is'), c: cue(scene, 4, 'two, two, two') },
          { y: rowY[2], lab: '3', chips: [1, 1, 1], at: cue(scene, 4, 'Three is'), c: cue(scene, 4, 'one, one, one') },
        ].map((r) => (
          <span key={r.y}>
            <Eq x={300} y={r.y - 8} start={r.at} tex={`${r.lab}\\;=`} size={92} />
            {r.chips.map((q, k) => <Chip key={k} r={q} x={590 + k * 110} y={r.y} size={90} start={r.c + k * 10} />)}
          </span>
        ))}
        <Say x={960} y={rowY[2] + 14} start={cue(scene, 4, 'or zero')} size={56}>or</Say>
        {[0, 1, 2].map((q, k) => <Chip key={k} r={q} x={1070 + k * 110} y={rowY[2]} size={90} start={cue(scene, 4, 'zero, one, two') - 8 + k * 6} />)}
      </Vis>
      {/* line 5: the two kinds */}
      <Box x={190} y={190} w={700} h={500} start={cue(scene, 5, 'all from one')} label="all from one group" color={VIO}>
        {[0, 2, 1].map((q, i) => range(3).map((k) => <Chip key={`${i}${k}`} r={q} x={179 + k * 120} y={120 + i * 120} size={90} start={cue(scene, 5, 'all from one') + 6 + i * 8} />))}
      </Box>
      <Box x={1030} y={190} w={700} h={500} start={cue(scene, 5, 'one from each')} label="one from each group" color={GRN}>
        {[0, 1, 2].map((q, k) => <Chip key={k} r={q} x={179 + k * 120} y={240} size={90} start={cue(scene, 5, 'one from each') + 6 + k * 8} />)}
      </Box>
    </Bg>
  );
};

// ---------- sol1-count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = cue(scene, 1) - 6;
  const l3 = cue(scene, 2) - 6;
  const PY = 250;
  const picks = [[3, 1, 2], [6, 4, 8], [9, 7, 5]];
  const pickAt = [cue(scene, 1, 'three choices') - 12, cue(scene, 1, 'times three'), cue(scene, 1, 'times three', 0, 1)];
  const ansAt = cue(scene, 4, 'five');
  return (
    <Bg>
      <Confetti x={1560} y={520} start={ansAt + 4} seed={7} />
      <Vis b={l3}>
        {range(9).map((i) => {
          const n = i + 1;
          const p = panelPos(n, 9, 1, PY);
          const k = pickAt.reduce((a, t, j) => (f >= t ? j : a), -1);
          const picked = l2 > 0 && f >= l2 && k >= 0 && picks[k].includes(n);
          return <PCard key={n} n={n} x={p.x} y={PY} color={gc(n)} ring={picked ? C.ink : undefined} o={ease(f, 2 + i, 10)} />;
        })}
        {[0, 1, 2].map((r) => <PanelBg key={r} r={r} y={225} h={200} start={0} />)}
        {/* line 0: one set per group */}
        {[0, 1, 2].map((r) => <Tag key={r} x={PCX[r]} y={450} center start={cue(scene, 0, 'just one set') + r * 6} end={l2} color={GCOL[r]} size={48}>1 set</Tag>)}
        <Say x={960} y={136} center start={cue(scene, 0)} end={l2} size={54} color={VIO}>all from one group</Say>
        <Say x={960} y={600} center start={cue(scene, 0, 'Three groups')} end={l2} size={80} weight={900}>3 sets</Say>
        {/* line 1: one from each */}
        <Say x={960} y={720} center start={l2} size={50} color={VIO}>all from one group: 3 sets</Say>
        <Say x={960} y={136} center start={l2} size={54} color={GRN}>one from each group</Say>
        <Eqs x={960} y={560} center size={96} parts={[
          { t: '3', at: cue(scene, 1, 'three choices') },
          { t: '\\;\\mathord{\\times}\\;3', at: cue(scene, 1, 'times three') },
          { t: '\\;\\mathord{\\times}\\;3', at: cue(scene, 1, 'times three', 0, 1) },
          { t: '\\;=\\;27\\text{ sets}', at: cue(scene, 1, 'twenty-seven') },
        ]} />
      </Vis>
      {/* lines 2 to 4 */}
      <Eqs x={960} y={170} center size={72} parts={[
        { t: '27\\;', at: cue(scene, 2, 'Twenty-seven') },
        { t: '+\\;3\\;', at: cue(scene, 2, 'plus three') },
        { t: '=\\;30\\text{ good sets}', at: cue(scene, 2, 'is thirty') },
      ]} />
      <Eqs x={400} y={330} size={120} parts={[
        { t: '\\dfrac{30}{84}\\hspace{2.2em}', at: cue(scene, 2, 'out of eighty-four') },
        { t: '=\\;\\dfrac{5}{14}', at: ansAt },
      ]} />
      <DivTag x={640} y={337} start={cue(scene, 2, 'Divide both')} />
      <DivTag x={640} y={533} start={cue(scene, 2, 'Divide both') + 8} />
      <Badge x={1560} y={520} start={cue(scene, 4, 'Choice C')} text="C" />
      <Choices x={960} y={680} center texs={CHOICE_TEX} start={l3} glow={2} glowAt={cue(scene, 4, 'Choice C')} />
      <Chime at={lineEnd(scene, 4)} />
    </Bg>
  );
};

// ---------- sol2 (tree) ----------
const RX0 = 120;
const RY = 175;
const RS = 0.8;
const rowSlot = (n: number) => ({ x: RX0 + (n - 1) * (CW * RS + 20), y: RY });
const TS = 0.75;
const TW = CW * TS;
const TH = CHT * TS;
const NODE = {
  root: { x: 110, y: 585 },
  u2: { x: 470, y: 430 },
  u3: { x: 820, y: 430 },
  l2: { x: 470, y: 650 },
  l3: [0, 1, 2].map((k) => ({ x: 820 + k * (TW + 14), y: 650 })),
};
const Edge: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; start: number; color?: string; w?: number }> = ({ a, b, start, color = C.muted, w = 6 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p < 0.002) return null;
  const x1 = a.x + TW;
  const y1 = a.y + TH / 2;
  const x2 = b.x;
  const y2 = b.y + TH / 2;
  return (
    <Stage>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" />
    </Stage>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = cue(scene, 0, 'a four');
  const t7 = cue(scene, 2, 'a seven');
  const t5 = cue(scene, 4, 'a five');
  const back7 = cue(scene, 4) - 4;
  const l7 = cue(scene, 6) - 6;
  const ringT1 = cue(scene, 1, 'Two share');
  const ringT2 = cue(scene, 2, 'only card one');
  const ringT3 = cue(scene, 4, 'three, six or nine');
  const ringEnd1 = t7 - 10;
  const ringEnd3 = cue(scene, 5) - 2;
  const ringEnd2 = back7;
  const fly = (n: number, t: number, to: { x: number; y: number }) => {
    const a = rowSlot(n);
    return { x: mv(f, t, 22, a.x, to.x), y: mv(f, t, 22, a.y, to.y) };
  };
  const copyIn = (n: number, t: number, to: { x: number; y: number }) => <PCard key={`c${n}`} n={n} x={to.x} y={to.y} s={TS} color={gc(n)} o={ease(f, t, 12)} />;
  const rowRing = (n: number): { ring?: string; dim: number } => {
    if (f >= ringT1 && f < ringEnd1) return n === 1 || n === 7 ? { ring: VIO, dim: 0 } : { ring: '#b9bfcc', dim: 0.15 };
    if (f >= ringT2 && f < ringEnd2) return n === 1 ? { ring: VIO, dim: 0 } : { dim: 0.1 };
    if (f >= ringT3 && f < ringEnd3) return n === 3 || n === 6 || n === 9 ? { ring: GRN, dim: 0 } : { dim: 0.45 };
    return { dim: 0 };
  };
  const away = (n: number) => (n === 4 ? f >= t4 : n === 7 ? f >= t7 && f < back7 : n === 5 ? f >= t5 : false);
  return (
    <Bg>
      <Vis b={l7}>
        {/* the row of cards */}
        {range(9).map((i) => {
          const n = i + 1;
          const a = rowSlot(n);
          const rr = rowRing(n);
          const gone = away(n);
          return (
            <span key={n}>
              {gone && <PCard ghost x={a.x} y={a.y} s={RS} />}
              {!gone && <PCard n={n} x={a.x} y={a.y} s={RS} color={gc(n)} ring={rr.ring} dim={rr.dim} o={ease(f, 2 + i * 2, 10)} />}
            </span>
          );
        })}
        {/* flying cards (row -> tree) */}
        {(() => {
          const r = fly(4, t4, NODE.root);
          return <PCard n={4} x={r.x} y={r.y} s={mv(f, t4, 22, RS, TS)} color={gc(4)} o={ease(f, t4, 4)} />;
        })()}
        {(() => {
          const r = fly(7, t7, NODE.u2);
          return <PCard n={7} x={r.x} y={r.y} s={mv(f, t7, 22, RS, TS)} color={gc(7)} o={ease(f, t7, 4)} />;
        })()}
        {(() => {
          const r = fly(5, t5, NODE.l2);
          return <PCard n={5} x={r.x} y={r.y} s={mv(f, t5, 22, RS, TS)} color={gc(5)} o={ease(f, t5, 4)} />;
        })()}
        {copyIn(1, cue(scene, 2, 'only card one'), NODE.u3)}
        {[3, 6, 9].map((n, k) => copyIn(n, ringT3 + k * 6, NODE.l3[k]))}
        <Say x={RX0} y={310} start={ringT1} end={ringEnd1} size={48} color={VIO}>2 share its group</Say>
        <Say x={RX0 + 560} y={310} start={cue(scene, 1, 'The other six')} end={ringEnd1} size={48} color={C.muted}>6 don't</Say>
        <Say x={1140} y={205} start={cue(scene, 1, 'Eight cards')} end={ringEnd1} size={48} color={C.muted}>8 cards left</Say>
        {/* tree */}
        <Say x={NODE.root.x - 20} y={NODE.root.y - 70} start={t4 + 18} size={48} color={C.muted}>1st card</Say>
        <Say x={NODE.u2.x} y={NODE.u2.y - 190 + 70} start={t7 + 18} end={t5} size={48} color={C.muted}>2nd</Say>
        <Edge a={NODE.root} b={NODE.u2} start={cue(scene, 2, 'second card')} />
        <Edge a={NODE.u2} b={NODE.u3} start={cue(scene, 2, 'only card one')} />
        <Edge a={NODE.root} b={NODE.l2} start={cue(scene, 4, 'second card')} />
        <Edge a={NODE.l2} b={NODE.l3[0]} start={ringT3} />
        <Eq x={305} y={378} start={t7} tex={'\\dfrac{2}{8}'} size={60} color={VIO} />
        <Eq x={640} y={316} start={cue(scene, 2, 'one of the seven')} tex={'\\dfrac{1}{7}'} size={60} color={VIO} />
        <Eq x={230} y={672} start={cue(scene, 5, 'Six over eight')} tex={'\\dfrac{6}{8}'} size={60} color={GRN} />
        <Eq x={640} y={535} start={cue(scene, 5, 'three of seven')} tex={'\\dfrac{3}{7}'} size={60} color={GRN} />
        {/* products */}
        <Eqs x={1230} y={400} size={64} parts={[
          { t: '\\dfrac{2}{8}', at: cue(scene, 3, 'two over eight') },
          { t: '\\times\\dfrac{1}{7}', at: cue(scene, 3, 'one over seven') },
          { t: '=\\dfrac{2}{56}', at: cue(scene, 3, 'two over fifty-six') },
        ]} />
        <Eqs x={1230} y={620} size={64} parts={[
          { t: '\\dfrac{6}{8}', at: cue(scene, 5, 'Six over eight') },
          { t: '\\times\\dfrac{3}{7}', at: cue(scene, 5, 'times three over seven') },
          { t: '=\\dfrac{18}{56}', at: cue(scene, 5, 'eighteen over') },
        ]} />
      </Vis>
      <Eqs x={960} y={230} center size={84} parts={[
        { t: '\\dfrac{2}{56}', at: cue(scene, 6, 'Two plus') },
        { t: '+\\dfrac{18}{56}', at: cue(scene, 6, 'eighteen is') },
        { t: '=\\dfrac{20}{56}', at: cue(scene, 6, 'twenty over') },
        { t: '=\\dfrac{5}{14}', at: cue(scene, 6, 'five over') },
      ]} />
      <div style={{ position: 'absolute', left: 0, top: 475, width: 1920, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 60, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 6, 'again'), 10) }}>
        <MarkIcon ok size={70} start={cue(scene, 6, 'again')} />again!
      </div>
      <Card x={260} y={580} w={1400} start={cue(scene, 7, 'When would')} color={VIO} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.3, textAlign: 'center', padding: '22px 30px' }}>
        pick this one when following the cards one by one feels easier than counting sets
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const ChoiceCard: React.FC<{ letter: string; tex: string; start: number; end: number }> = ({ letter, tex, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 130, top: 200, width: 340, height: 360, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `6px solid ${ERR}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: ERR, marginBottom: 16 }}>choice {letter}</div>
      <Tex tex={tex} size={84} />
    </div>
  );
};
const Block: React.FC<{ x: number; y: number; w: number; h: number; color: string; o: number; children?: React.ReactNode }> = ({ x, y, w, h, color, o, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.min(18, h / 2), background: `${color}22`, border: `5px solid ${color}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, opacity: o }}>{children}</div>
);
/** A group box with its number of sets. */
const SetBox: React.FC<{ x: number; w: number; start: number; label: string; color: string; sets: string; at: number }> = ({ x, w, start, label, color, sets, at }) => (
  <Box x={x} y={200} w={w} h={300} start={start} label={label} color={color}>
    <Say x={w / 2} y={110} center start={at} size={90} weight={900}>{sets}</Say>
  </Box>
);
/** Trap D: solution 2's tree; 3/7 belongs to the lower path only. */
const MiniTree: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.62;
  const w = CW * s;
  const h = CHT * s;
  const P = { root: { x: 600, y: 350 }, u2: { x: 880, y: 200 }, u3: { x: 1160, y: 200 }, l2: { x: 880, y: 500 } };
  const l3 = [0, 1, 2].map((k) => ({ x: 1160 + k * (w + 14), y: 500 }));
  const start = cue(scene, 4) + 6;
  const o = ease(f, start, 14);
  const path = ease(f, cue(scene, 5, 'first two cards'), 12);
  const good = f >= cue(scene, 4, 'three good');
  const line = (a: { x: number; y: number }, b: { x: number; y: number }, c: string, sw = 6) => (
    <line x1={a.x + w} y1={a.y + h / 2} x2={b.x} y2={b.y + h / 2} stroke={c} strokeWidth={sw} strokeLinecap="round" />
  );
  return (
    <>
      <Stage>
        <g opacity={o}>
          {line(P.root, P.u2, C.muted)}
          {line(P.u2, P.u3, C.muted)}
          {line(P.root, P.l2, path > 0.3 ? C.ink : C.muted, 6 + 6 * path)}
          {line(P.l2, l3[0], C.muted)}
        </g>
      </Stage>
      <PCard n={4} {...P.root} s={s} color={gc(4)} o={o} />
      <PCard n={7} {...P.u2} s={s} color={gc(7)} o={o} dim={0.6 * path} />
      <PCard n={1} {...P.u3} s={s} color={gc(1)} o={o} dim={0.6 * path} />
      <PCard n={5} {...P.l2} s={s} color={gc(5)} o={o} />
      {[3, 6, 9].map((n, k) => <PCard key={n} n={n} {...l3[k]} s={s} color={gc(n)} o={o} ring={good ? C.ink : undefined} ringW={6} />)}
      <Tag x={1430} y={508} start={cue(scene, 4, 'stopping')} color={ERR} size={52}>stopped here</Tag>
      <Eq x={1025} y={560} start={cue(scene, 4, 'three good')} tex={'\\dfrac{3}{7}'} size={60} color={ERR} />
      <Eq x={680} y={520} start={cue(scene, 5, 'six times')} tex={'\\dfrac{6}{8}'} size={60} color={GRN} />
      <Say x={600} y={735} start={cue(scene, 5, 'only when')} size={50}>only when the first 2 come from different groups</Say>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = [cue(scene, 0), cue(scene, 2), cue(scene, 4), cue(scene, 6), END];
  const at = (t: number) => ease(f, t, 12);
  const real = ease(f, cue(scene, 7, 'thirty sets'), 24);
  const wW = 600 + (1200 * 30 / 84 - 600) * real;
  return (
    <Bg>
      {/* A: 24 good sets needed, but one from each group alone gives 27 */}
      <Vis a={g[0]} b={g[1] - 4}>
        <ChoiceCard letter="A" tex={'\\dfrac{2}{7}'} start={g[0]} end={g[1] - 4} />
        <SetBox x={600} w={560} start={cue(scene, 0, 'would mean')} label="choice A means" color={ERR} sets="24 sets" at={cue(scene, 0, 'twenty-four')} />
        <Eqs x={880} y={550} center size={84} parts={[{ t: '\\dfrac{24}{84}\\;', at: cue(scene, 0, 'eighty-four') }, { t: '=\\;\\dfrac{2}{7}', at: cue(scene, 0, 'eighty-four') + 14 }]} />
        <SetBox x={1240} w={560} start={cue(scene, 1, 'one from each')} label="one from each group" color={GRN} sets="27 sets" at={cue(scene, 1, 'twenty-seven')} />
        <Eq x={1520} y={575} center start={cue(scene, 1, 'so choice')} tex={'27 > 24'} size={92} />
        <MarkIcon ok={false} size={90} x={255} y={595} start={cue(scene, 1, 'too small')} />
      </Vis>
      {/* B: the all-one-group sets forgotten */}
      <Vis a={g[1]} b={g[2] - 4}>
        <ChoiceCard letter="B" tex={'\\dfrac{9}{28}'} start={g[1]} end={g[2] - 4} />
        <SetBox x={600} w={560} start={cue(scene, 2, 'only counted')} label="one from each group" color={GRN} sets="27 sets" at={cue(scene, 2, 'twenty-seven')} />
        <Eqs x={880} y={550} center size={84} parts={[{ t: '\\dfrac{27}{84}\\;', at: cue(scene, 3, 'Twenty-seven over') }, { t: '=\\;\\dfrac{9}{28}', at: cue(scene, 3, 'nine over') }]} />
        <SetBox x={1240} w={560} start={cue(scene, 3, 'But the three')} label="all from one group" color={VIO} sets="3 sets" at={cue(scene, 3, 'the three')} />
        <Tag x={1520} y={550} center start={cue(scene, 3, 'all-one-group')} color={ERR} size={56}>forgot these!</Tag>
      </Vis>
      {/* D: solution 2's last step alone */}
      <Vis a={g[2]} b={g[3] - 4}>
        <ChoiceCard letter="D" tex={'\\dfrac{3}{7}'} start={g[2]} end={g[3] - 4} />
        <MiniTree scene={scene} />
      </Vis>
      {/* E: two outcomes, not two equal halves */}
      <Vis a={g[3]} b={END}>
        <ChoiceCard letter="E" tex={'\\dfrac{1}{2}'} start={g[3]} end={END} />
        <Block x={580} y={300} w={wW} h={190} color={GRN} o={at(cue(scene, 6, 'works'))}>
          <div>works</div>
          {real > 0.6 && <div>30 sets</div>}
        </Block>
        <Block x={580 + wW} y={300} w={1200 - wW} h={190} color={ERR} o={at(cue(scene, 6, "doesn't"))}>
          <div>{"doesn't"}</div>
          {real > 0.6 && <div>54 sets</div>}
        </Block>
        <Say x={1180} y={200} center start={cue(scene, 6, 'chances')} end={cue(scene, 7, 'thirty sets')} size={60} color={ERR}>equal chances?</Say>
        <Card x={580} y={580} w={1200} start={cue(scene, 7, 'Two outcomes')} color={ERR} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center' }}>
          2 outcomes don't have to be equally likely
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Say x={960} y={165} center start={cue(scene, 0, 'just seven')} size={60}>just 7 numbers</Say>
      {range(7).map((i) => (
        <PCard key={i} n={i + 1} x={485 + i * 140} y={290} o={ease(f, cue(scene, 0, 'just seven') + i * 6, 10)} />
      ))}
      <Card x={210} y={540} w={1500} start={cue(scene, 1)} style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.3, textAlign: 'center', padding: '24px 34px' }}>{VTEXT}</Card>
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.9;
  const PYV = 250;
  const l1 = cue(scene, 1) - 6;
  const l2 = cue(scene, 2) - 6;
  const l3 = cue(scene, 3) - 6;
  const l4 = cue(scene, 4, 'twelve'); // "1 set" stays 2 s
  const groupAt = [cue(scene, 1, 'Three and'), cue(scene, 1, 'One, four'), cue(scene, 1, 'Two and')];
  const slideAt: Record<number, number> = {
    3: groupAt[0], 6: cue(scene, 1, 'six'), 1: groupAt[1], 4: cue(scene, 1, 'four'), 7: cue(scene, 1, 'seven'), 2: groupAt[2], 5: cue(scene, 1, 'five'),
  };
  const labAt = [cue(scene, 1, 'remainder zero'), cue(scene, 1, 'leave one'), cue(scene, 1, 'leave two')];
  const setAt = cue(scene, 3, 'one, four, seven');
  return (
    <Bg>
      <Vis b={l1}>
        <Eqs x={960} y={240} center size={110} parts={[
          { t: '\\dfrac{7 \\times 6 \\times 5}{6}\\;', at: cue(scene, 0, 'Seven times') },
          { t: '=\\;35\\text{ sets}', at: cue(scene, 0, 'thirty-five') },
        ]} />
        <Tag x={722} y={428} start={cue(scene, 0, 'six orders')} size={56}>6 orders</Tag>
      </Vis>
      <Vis a={l1} b={l4}>
        {[0, 1, 2].map((r) => (
          <PanelBg key={r} r={r} y={PYV - 25} h={CHT * s + 50} start={groupAt[r] - 6} label={`remainder ${r}`} labelAt={labAt[r]} />
        ))}
        {range(7).map((i) => {
          const n = i + 1;
          const p = panelPos(n, 7, s, PYV);
          const e = ease(f, slideAt[n], 22);
          const lift = n % 3 === 1 ? ease(f, setAt, 14) : 0;
          return <PCard key={n} n={n} x={mv(f, slideAt[n], 22, 485 + i * 140, p.x)} y={mv(f, slideAt[n], 22, 600, PYV)} s={s} color={e > 0.15 ? gc(n) : null} ring={lift > 0.5 ? C.ink : undefined} o={ease(f, l1 + 2, 10)} />;
        })}
        <Say x={PCX[0]} y={140} center start={l1} size={50} color={C.muted}>35 sets in all</Say>
        <Say x={1300} y={140} center start={l3} size={50} color={GRN}>one from each group: 12 sets</Say>
        <Say x={960} y={530} center start={cue(scene, 2, 'One from each')} end={l3} size={52} color={GRN}>one from each group</Say>
        <Eqs x={960} y={620} center size={96} end={l3} parts={[
          { t: '2', at: cue(scene, 2, 'two times three') },
          { t: '\\;\\mathord{\\times}\\;3', at: cue(scene, 2, 'times three') },
          { t: '\\;\\mathord{\\times}\\;2', at: cue(scene, 2, 'times two') },
          { t: '\\;=\\;12\\text{ sets}', at: cue(scene, 2, 'twelve') },
        ]} />
        <Say x={960} y={530} center start={cue(scene, 3, 'All from one')} size={52} color={VIO}>all from one group</Say>
        {[0, 2].map((r) => <Tag key={r} x={PCX[r]} y={640} center start={cue(scene, 3, 'needs three')} color={GCOL[r]} size={56}>only 2 cards</Tag>)}
        <Tag x={PCX[1]} y={640} center start={cue(scene, 3, 'one set')} color={VIO} size={64}>1 set</Tag>
      </Vis>
      {/* lines 4 and 5: one fraction, its bottom number on its own word */}
      <Eq x={500} y={270} start={l4 + 8} tex={'\\dfrac{12+1}{\\phantom{35}}'} size={140} />
      <Eq x={500} y={270} start={cue(scene, 4, 'thirty-five')} tex={'\\dfrac{\\phantom{12+1}}{35}'} size={140} />
      <Eq x={1020} y={270} start={cue(scene, 5)} tex={'=\\;\\dfrac{13}{35}'} size={140} color={GRN} />
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = cue(scene, 1) - 6;
  return (
    <Bg>
      <Vis b={l2}>
        {range(9).map((i) => {
          const n = i + 1;
          const p = panelPos(n, 9, 1, 215);
          return <PCard key={n} n={n} x={p.x} y={215} color={gc(n)} o={ease(f, 2 + i * 2, 10)} />;
        })}
        {[0, 1, 2].map((r) => <PanelBg key={r} r={r} y={190} h={200} start={0} label={`remainder ${r}`} labelAt={4} />)}
        <Card x={210} y={530} w={1500} start={cue(scene, 0, 'sort by')} color={VIO} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.3, textAlign: 'center', padding: '22px 30px' }}>
          sort by remainder, then count the sets whose remainders add to a multiple of 3
        </Card>
      </Vis>
      <Say x={960} y={165} center start={cue(scene, 1, 'For three')} size={52} color={C.muted}>3 cards, ÷ 3</Say>
      <Box x={190} y={250} w={700} h={500} start={cue(scene, 1, 'all from one')} label="all from one group" color={VIO}>
        {[0, 2, 1].map((q, i) => range(3).map((k) => <Chip key={`${i}${k}`} r={q} x={179 + k * 120} y={120 + i * 120} size={90} start={cue(scene, 1, 'all from one') + 6 + i * 8} />))}
      </Box>
      <Box x={1030} y={250} w={700} h={500} start={cue(scene, 1, 'one from each')} label="one from each group" color={GRN}>
        {[0, 1, 2].map((q, k) => <Chip key={k} r={q} x={179 + k * 120} y={240} size={90} start={cue(scene, 1, 'one from each') - 4 + k * 4} />)}
      </Box>
      <SignOff start={cue(scene, 2, 'draw three')} text="Happy counting!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': Sol1Total,
  'sol1-groups': Sol1Groups,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: nine plain number tiles, three chosen ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Divides</span>, <span key="b" style={{ color: ERR }}>Evenly?</span>]}>
    <svg viewBox="0 0 620 600" style={{ width: '100%', height: '100%' }}>
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <circle cx={110 + k * 200} cy={80} r={68} fill="#5b6477" stroke="#3d4556" strokeWidth={5} />
          <text x={110 + k * 200} y={110} textAnchor="middle" fontSize={84} fontWeight={900} fill="#fff">?</text>
          {k < 2 && <text x={210 + k * 200} y={104} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.ink}>+</text>}
        </g>
      ))}
      {range(9).map((i) => {
        const cx = 110 + (i % 3) * 200;
        const cy = 240 + Math.floor(i / 3) * 142;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={62} fill="#fff" stroke={C.ink} strokeWidth={5} />
            <text x={cx} y={cy + 28} textAnchor="middle" fontSize={80} fontWeight={900} fill={C.ink}>{i + 1}</text>
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);
