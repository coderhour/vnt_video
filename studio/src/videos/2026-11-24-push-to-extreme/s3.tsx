import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ChipAt, Chs } from './choices';
import { AMB, Brace, GRN, GRN_D, OK, PIZ, PUR, PizzaGrid, RED, Rule, SlotChip, Stamp, STEPS, TAC, WALL, WallLine, slotX } from './kit';
import { Chime, Eq, EqSplit, F, Say, TICK, Tag, Thunk, lineEnd, wf } from './parts';
import { SlotLabels } from './s1';

const Q3 = 'Seven positive whole numbers have a mean of 10 and a median of 9. The number 12 appears more often than any other number. What is the greatest possible value of the smallest number?';
const CH3 = ['5', '6', '7', '8', '9'];
const SY = 380; // slot row y in the working scenes
const sx = (i: number) => slotX(i);

/** the seven slots; vals[i] = [text, frame, colour] or undefined (empty) */
const Seven: React.FC<{ y: number; vals: ([string, number, string] | undefined)[]; ring?: Record<number, string>; o?: number; dy?: Record<number, number> }> = ({ y, vals, ring = {}, o = 1, dy = {} }) => (
  <>
    {vals.map((v, i) => (
      <SlotChip key={i} x={sx(i)} y={y} dy={dy[i] ?? 0} v={v?.[0]} start={v?.[1] ?? 0} color={v?.[2]} ring={ring[i]} o={o} font={v?.[0] === '?' ? 84 : v && v[0].length > 1 ? 64 : undefined} />
    ))}
  </>
);

// ================================================================= EXAMPLE 3
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulse = 1 + 0.08 * Math.sin(f / 5);
  const tCh = 30;
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 124, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, 6, 12) }}>
        Seven positive whole numbers have a mean of 10 and a median of 9. The number 12 appears more often than any other number. What is the <span style={{ color: PUR, fontWeight: 900 }}>greatest possible</span> value of the smallest number?
      </div>
      <Chs x={140} y={380} size={72} gap={22} items={CH3.map((c, i) => ({ label: c, start: tCh + i * 5 }))} />
      <div style={{ position: 'absolute', left: sx(0), top: 540, transform: `scale(${pulse})`, transformOrigin: '60px 60px' }}>
        <SlotChip x={0} y={0} v="?" color={PUR} font={84} ring={PUR} />
      </div>
      {[1, 2, 4, 5, 6].map((i) => <SlotChip key={i} x={sx(i)} y={540} />)}
      <SlotChip x={sx(3)} y={540} v="9" color={GRN} />
      <SlotLabels y={690} start={L(1, 0.1)} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 124, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '18px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{Q3}</div>
    <Chs x={100} y={470} size={64} gap={16} items={CH3.map((c) => ({ label: c, start: 0 }))} />
    <SlotChip x={sx(0)} y={700} v="?" color={PUR} font={84} ring={PUR} />
    {[1, 2, 4, 5, 6].map((i) => <SlotChip key={i} x={sx(i)} y={700} />)}
    <SlotChip x={sx(3)} y={700} v="9" color={GRN} />
    <Countdown scene={scene} seconds={5} x={1630} y={400} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex3-nine
export const Ex3Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'push');
  const t9 = wf(scene, 1, 'try nine', 1);
  const t4 = wf(scene, 2, 'first four');
  const t4b = wf(scene, 2, 'four', 0, 0, 1);
  const t12 = wf(scene, 3, 'twelve');
  const tNo = wf(scene, 3, 'happen');
  const up = ease(f, t9, 14);
  const bounce = Math.sin(f / 4) * 8 * ease(f, t0, 10) * (1 - ease(f, t9, 6));
  return (
    <>
      <Tag x={100} y={130} start={0} color={PUR} size={52} outline>greatest possible → push the smallest UP</Tag>
      <Stage>
        <WallLine x1={sx(0) - 10} y1={SY - 40} x2={sx(3) + 130} y2={SY - 40} o={ease(f, wf(scene, 1, 'middle'), 10)} />
        <Brace x1={sx(0)} x2={sx(3) + 120} y={SY + 150} up={false} o={ease(f, t4b, 10)} />
        {f >= t0 && f < t9 && (
          <g stroke={GRN_D} strokeWidth={10} strokeLinecap="round" fill="none" opacity={ease(f, t0, 8) * (1 - ease(f, wf(scene, 1, 'middle') - 8, 8))} transform={`translate(0 ${bounce})`}>
            <line x1={sx(0) + 60} y1={SY - 30} x2={sx(0) + 60} y2={SY - 130} />
            <path d={`M ${sx(0) + 30} ${SY - 100} L ${sx(0) + 60} ${SY - 130} L ${sx(0) + 90} ${SY - 100}`} />
          </g>
        )}
      </Stage>
      <Say x={sx(0)} y={SY - 130} w={560} start={wf(scene, 1, 'middle')} size={52} color={WALL} weight={900}>nothing above 9</Say>
      <SlotChip x={sx(0)} y={SY} v={f >= t9 ? '9' : '?'} color={PUR} ring={PUR} font={f >= t9 ? undefined : 84} dy={(1 - up) * 60} />
      <SlotChip x={sx(1)} y={SY} v={f >= t4 ? '9' : undefined} color={GRN} start={t4} />
      <SlotChip x={sx(2)} y={SY} v={f >= t4 ? '9' : undefined} color={GRN} start={t4 + 4} />
      <SlotChip x={sx(3)} y={SY} v="9" color={GRN} ring={f >= wf(scene, 1, 'middle') ? PUR : undefined} />
      {[4, 5, 6].map((i) => (
        <SlotChip key={i} x={sx(i)} y={SY} v={f >= t12 ? '12' : undefined} color={AMB} start={t12 + (i - 4) * 4} font={64} />
      ))}
      <Say x={(sx(0) + sx(3) + 120) / 2} y={SY + 192} w={240} align="center" start={t4b} size={56} color={GRN_D} weight={900}>four 9s</Say>
      <Tag x={sx(4)} y={SY - 116} start={wf(scene, 3, 'three')} color={AMB} size={52}>only 3 spots</Tag>
      <Rule x={1240} y={SY + 190} center start={wf(scene, 3, 'five')} size={56}>12 needs at least 5 copies</Rule>
      <Stamp x={560} y={SY + 300} ok={false} start={tNo} text="9 can’t happen" size={88} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-eight
export const Ex3Eight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t8 = wf(scene, 0, 'eight');
  const t12 = wf(scene, 1, 'twelve');
  const t89 = wf(scene, 3, 'eight and nine');
  return (
    <>
      <Stage>
        <Brace x1={sx(0)} x2={sx(6) + 120} y={SY - 30} up o={ease(f, wf(scene, 0, 'seven'), 10)} />
      </Stage>
      <EqSplit x={740} y={SY - 188} left="7 \times 10" right="= 70" start={wf(scene, 0, 'seven', 0, 0, 1)} start2={wf(scene, 0, 'seventy')} size={72} />
      <SlotChip x={sx(0)} y={SY} v="8" color={PUR} ring={PUR} start={t8} />
      <SlotChip x={sx(1)} y={SY} v={f >= t89 ? '8' : undefined} color={GRN} start={t89} />
      <SlotChip x={sx(2)} y={SY} v={f >= wf(scene, 3, 'eight and nine', 2) ? '9' : undefined} color={GRN} start={wf(scene, 3, 'eight and nine', 2)} />
      <SlotChip x={sx(3)} y={SY} v="9" color={GRN} />
      {[4, 5, 6].map((i) => (
        <SlotChip key={i} x={sx(i)} y={SY} v={f >= t12 ? '12' : undefined} color={AMB} start={t12 + (i - 4) * 5} font={64} />
      ))}
      <Eq x={sx(4) - 40} y={SY + 160} tex="3 \times 12 = 36" start={wf(scene, 1, 'thirty six')} size={64} color={AMB} />
      <Eq x={sx(0)} y={SY + 160} tex="70 - 36 - 9 = 25" start={wf(scene, 2, 'twenty five')} size={64} />
      <EqSplit x={sx(0)} y={SY + 280} left="{\color{#089a66}25 - 8 = 17}" right="{\color{#089a66}\;= 8 + 9}" start={wf(scene, 3, 'seventeen')} start2={t89} size={64} />
      <Chime at={t89 + 10} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = ['8', '8', '9', '9', '12', '12', '12'];
  const t = [0, 1, 2, 3, 4, 5, 6].map((i) => (i < 2 ? wf(scene, 0, 'eight', 0, 0, i) : i < 4 ? wf(scene, 0, 'nine', 0, 0, i - 2) : wf(scene, 0, 'twelve', 0, 0, i - 4)));
  const tChoice = wf(scene, 1, 'eight');
  const reasons: [number, string, number][] = [[4, 'nine', 2]];
  return (
    <>
      {vals.map((v, i) => (
        <SlotChip key={i} x={sx(i)} y={150} v={v} start={t[i]} color={i === 0 ? PUR : i < 4 ? GRN : AMB} font={v.length > 1 ? 64 : undefined} ring={i === 3 && f >= wf(scene, 0, 'median') ? C.ink : undefined} />
      ))}
      <Tag x={sx(3) + 60} y={285} center start={wf(scene, 0, 'median')} color={C.ink} size={48} outline>median 9</Tag>
      <Eq x={sx(0)} y={390} tex="70 \div 7 = 10" start={wf(scene, 0, 'mean')} size={64} />
      <Say x={sx(3) + 60} y={400} w={900} start={wf(scene, 1, 'three times')} size={56} color={GRN_D} weight={900}>two 8s, two 9s, three 12s</Say>
      <Stamp x={1700} y={398} ok start={wf(scene, 1, 'three times', 1, 14)} size={72} />
      {[0, 1, 2, 3, 4].map((i) => (
        <ChipAt key={i} cx={300 + 300 * i} y={540} i={i} size={72} c={{ label: CH3[i], start: 0, right: i === 3 ? tChoice : undefined, red: i === 4 ? wf(scene, 2, 'nine') : undefined, dim: i < 3 ? wf(scene, 3, 'smaller') : undefined }} />
      ))}
      <Say x={1500} y={670} w={500} align="center" start={wf(scene, 2, 'nine') + 6} size={48} color={RED} weight={800}>breaks the 12 rule</Say>
      {[0, 1, 2].map((i) => (
        <Say key={i} x={300 + 300 * i} y={670} w={300} align="center" start={wf(scene, 3, 'smaller') + 6} size={52} color="#7d8493" weight={900}>{'< 8'}</Say>
      ))}
      <Chime at={lineEnd(scene, 1)} v={0.4} />
      <Thunk at={0} />
    </>
  );
};

// ================================================================= TRAPS
const TY = 475; // slot row in the trap scenes
const tx = (i: number) => 100 + 200 * i;
const TrapCard: React.FC<{ q: string; start: number }> = ({ q, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 220, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '14px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: ease(f, start, 12) }}>{q}</div>
  );
};

export const Trap1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1a = wf(scene, 3, 'one');
  const t1b = wf(scene, 3, 'one', 0, 0, 1);
  const t10 = wf(scene, 3, 'ten', 0, 0, 1);
  const tDiff = wf(scene, 3, 'different');
  const tMed = wf(scene, 1, 'ten');
  const t5 = scene.lines[5].from;
  const tTwo = wf(scene, 5, 'two');
  const tEl = wf(scene, 5, 'eleven');
  const t36 = wf(scene, 5, 'thirty six');
  const bad = (until: number) => (f >= tDiff && f < until ? RED : undefined);
  return (
    <>
      <Tag x={100} y={124} start={0} color={RED} size={52}>Trap 1: pushing past a rule</Tag>
      <TrapCard start={wf(scene, 1, 'five')} q="Five different positive whole numbers have a median of 10 and a mean of 12. How big can the largest be?" />
      <SlotChip x={tx(0)} y={TY} v={f >= t1a ? '1' : undefined} color={GRN} start={t1a} ring={bad(t5)} />
      <SlotChip x={tx(1)} y={TY} v={f >= tTwo ? '2' : f >= t1b ? '1' : undefined} color={GRN} start={f >= tTwo ? tTwo : t1b} ring={bad(tTwo)} />
      <SlotChip x={tx(2)} y={TY} v={f >= tMed ? '10' : undefined} color={GRN} start={tMed} font={64} ring={f >= tMed ? C.ink : undefined} />
      <SlotChip x={tx(3)} y={TY} v={f >= tEl ? '11' : f >= t10 ? '10' : undefined} color={GRN} start={f >= tEl ? tEl : t10} font={64} ring={bad(tEl)} />
      <SlotChip x={tx(4)} y={TY} v={f >= t36 ? '36' : '?'} color={PUR} ring={PUR} font={f >= t36 ? 64 : 84} start={f >= t36 ? t36 : 0} />
      <Tag x={tx(2) + 60} y={TY + 125} center start={tMed} color={C.ink} size={48} outline>median</Tag>
      <Rule x={100} y={TY + 218} start={tDiff} out={t5} size={52}>must be different</Rule>
      {/* the fixed total */}
      <Tag x={1100} y={TY - 90} start={wf(scene, 2, 'five times')} color={PUR} size={48} outline>fixed total</Tag>
      <EqSplit x={1100} y={TY - 10} left="5 \times 12" right="= 60" start={wf(scene, 2, 'five times')} start2={wf(scene, 2, 'sixty')} size={72} />
      {/* the trap sum: true arithmetic, wrong case, so a cross beside it and no strike */}
      <div style={{ opacity: 1 - ease(f, t5, 10) }}>
        <EqSplit x={1100} y={TY + 130} left="{\color{#ef4343}60 - 22}" right="{\color{#ef4343}\;= 38}" start={wf(scene, 4, 'sixty')} start2={wf(scene, 4, 'thirty eight')} size={64} />
        <Stamp x={1580} y={TY + 135} ok={false} start={wf(scene, 4, 'thirty eight') + 12} size={72} />
      </div>
      <Eq x={100} y={TY + 268} tex="1+2+10+11=24" start={tEl + 8} size={60} />
      <EqSplit x={1100} y={TY + 130} left="{\color{#089a66}60 - 24}" right="{\color{#089a66}\;= 36}" start={wf(scene, 5, 'sixty minus')} start2={t36} size={64} />
      <Stamp x={1580} y={TY + 135} ok start={t36 + 8} size={72} />
      <Chime at={t36 + 8} />
    </>
  );
};

export const Trap2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t13 = wf(scene, 2, 'thirteen');
  const mid = ['9', '10', '11', '12'];
  const tMid = [wf(scene, 2, 'nine'), wf(scene, 2, 'ten'), wf(scene, 2, 'eleven'), wf(scene, 2, 'twelve')];
  const tUp = wf(scene, 1, 'up');
  const t14 = wf(scene, 4, 'fourteen');
  const t14b = wf(scene, 4, 'fourteen', 0, 0, 1);
  const tFin = wf(scene, 4, 'makes sixty');
  const t4 = scene.lines[4].from;
  return (
    <>
      <Tag x={100} y={124} start={0} color={RED} size={52}>Trap 2: pushing the wrong way</Tag>
      <TrapCard start={wf(scene, 0, 'six')} q="Six different whole numbers have a mean of 10, and the smallest is 4. How SMALL can the largest be?" />
      <SlotChip x={tx(0)} y={TY} v="4" color={GRN} start={wf(scene, 0, 'four')} />
      {mid.map((v, k) => (
        <SlotChip key={k} x={tx(k + 1)} y={TY} v={f >= tMid[k] ? v : undefined} color={GRN} start={tMid[k]} font={v.length > 1 ? 64 : undefined} />
      ))}
      <SlotChip x={tx(5)} y={TY} v={f >= t14 ? '14' : f >= t13 ? '13' : '?'} color={PUR} ring={PUR} start={f >= t14 ? t14 : f >= t13 ? t13 : 0} font={f >= t13 ? 64 : 84} />
      <Stage>
        {[1, 2, 3, 4].map((i) => {
          const o = ease(f, tUp + i * 3, 8) * (1 - ease(f, t13, 10));
          return o > 0 && (
            <g key={i} stroke={GRN_D} strokeWidth={10} strokeLinecap="round" fill="none" opacity={o} transform={`translate(0 ${-Math.sin(f / 4 + i) * 6})`}>
              <line x1={tx(i) + 60} y1={TY - 18} x2={tx(i) + 60} y2={TY - 80} />
              <path d={`M ${tx(i) + 36} ${TY - 56} L ${tx(i) + 60} ${TY - 80} L ${tx(i) + 84} ${TY - 56}`} />
            </g>
          );
        })}
      </Stage>
      <Tag x={1300} y={TY - 90} start={wf(scene, 0, 'mean')} color={PUR} size={48} outline>fixed total</Tag>
      <EqSplit x={1300} y={TY - 10} left="6 \times 10" right="= 60" start={wf(scene, 0, 'mean')} start2={wf(scene, 3, 'sixty')} size={72} />
      <Tag x={1290} y={TY + 150} start={t14b} color={OK} size={56}>answer 14</Tag>
      {/* line 3: 59 is too small */}
      <div style={{ opacity: ease(f, wf(scene, 3, 'only'), 10) * (1 - ease(f, t4, 10)) }}>
        <Eq x={100} y={TY + 268} tex="4+9+10+11+12+13 = 59" start={wf(scene, 3, 'only')} color={RED} size={60} />
      </div>
      <Rule x={1120} y={TY + 270} start={wf(scene, 3, 'sixty')} out={t4} size={52}>{'59 < 60'}</Rule>
      <Eq x={100} y={TY + 268} tex="4+9+10+11+12+14 = 60" start={tFin} color={GRN_D} size={60} />
      <Stamp x={1120} y={TY + 270} ok start={tFin + 14} size={72} />
      <Chime at={tFin + 14} />
    </>
  );
};

export const Trap3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = wf(scene, 1, 'seventy');
  const t2 = wf(scene, 2, 'how many');
  return (
    <>
      <Tag x={100} y={124} start={0} color={RED} size={52}>Trap 3: not knowing when to stop pushing</Tag>
      <Stage>
        <PizzaGrid x={140} y={250} cell={36} ps={0} te={99} o={ease(f, 0, 12)} />
      </Stage>
      <Tag x={640} y={320} start={L(0, 0.55)} color={AMB} size={56}>Push?</Tag>
      <Eq x={640} y={440} tex="70 + 80 - 100 = 50" start={t1} size={72} />
      <Tag x={640} y={560} start={wf(scene, 1, 'inclusion')} color={OK} size={50} outline>Core Formula: inclusion-exclusion</Tag>
      <div style={{ position: 'absolute', left: 640, top: 680, opacity: ease(f, t2, 10), display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
        <div style={{ background: '#fff', border: `5px solid ${PUR}`, color: PUR, borderRadius: 999, padding: '0 28px', fontSize: 52, fontWeight: 900 }}>How many values?</div>
        <span style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>→</span>
        <div style={{ background: PUR, color: '#fff', borderRadius: 24, padding: '4px 30px', opacity: ease(f, wf(scene, 2, 'casework'), 10) }}>
          <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>Casework</div>
          <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.1 }}>Core Strategy #1</div>
        </div>
      </div>
    </>
  );
};

// ================================================================= SUMMARY
const SUM_SIG = ['“least” / “greatest” possible', '“at most” or “at least”', 'a fixed total (mean, sum)'];

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 120, width: 1720, height: 715, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '20px 50px' }}>
        <div style={{ fontSize: 92, fontWeight: 900, color: PUR, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Push to the Extreme</div>
        <div style={{ display: 'flex', gap: 40, marginTop: 4 }}>
          <div style={{ flex: 1, ...fadeUp(f, L(0, 0.05), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: GRN_D, letterSpacing: 3, marginBottom: 4 }}>SIGNALS</div>
            {SUM_SIG.map((s, i) => (
              <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.4, opacity: ease(f, L(0, 0.2 + 0.22 * i), 10) }}>
                <span style={{ color: GRN }}>● </span>{s}
              </div>
            ))}
          </div>
          <div style={{ flex: 1.1, ...fadeUp(f, L(1, 0.05), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: PUR, letterSpacing: 3, marginBottom: 4 }}>STEPS</div>
            {STEPS.map((s, i) => (
              <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.4, opacity: ease(f, L(1, 0.12 + 0.2 * i), 10) }}>
                <span style={{ color: PUR }}>{i + 1}. </span>{s}
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 26, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, L(2, 0.1), 12) }}>
          <svg width={200} height={90} viewBox="0 0 200 90">
            <rect x={0} y={20} width={145} height={50} rx={14} fill={GRN} />
            <line x1={150} y1={5} x2={150} y2={85} stroke={WALL} strokeWidth={8} strokeDasharray="16 10" strokeLinecap="round" />
          </svg>
          <div style={{ background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '2px 34px', fontSize: 48, fontWeight: 900 }}>The push finds the limit. The check proves it’s real.</div>
        </div>
        <div style={{ marginTop: 26, fontSize: 56, fontWeight: 900, color: C.ink, ...fadeUp(f, L(3, 0.0), 12) }}>Push it to the edge, then make sure it holds.</div>
      </div>
      <SignOff start={L(3, 0.5)} text="Push it to the edge!" />
    </>
  );
};

void [pop, Stage, F, PIZ, TAC, WALL, WallLine, Stamp];
