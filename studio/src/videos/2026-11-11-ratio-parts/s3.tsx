import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { AF, AM, Bar, Brace, BL, BlkTags, ClassBars, GR, Hl, K, V, VF, bx, type Div } from './figs';
import { Chime, Chips, Eq, GRN, Lbl, Mk, Say, Tag, TICK, VIO, AMB, pulse, type ChipState } from './parts';
import { FORM, KidsLabel, tA, tG, tK, tR, tV } from './s1';
import { QCard, Rev } from './s2';

const F = (f: number, a: number, d = 12) => ease(f, a, d);

// =====================================================================================
// Example 3: the club (Figure 4, to scale: 15 px per kid)
// =====================================================================================
const X0 = 220;
const STG = [
  { y: 250, bw: 60, nb: 3, ng: 5 },
  { y: 460, bw: 120, nb: 2, ng: 3 },
  { y: 670, bw: 120, nb: 3, ng: 4 },
];
const BH = 50;
/** After the cut every block is 60 px. */
export const cutN = (s: number) => [[3, 5], [4, 6], [6, 8]][s];
const mid = (s: number) => STG[s].y + BH + 5; // vertical centre of a pair
export const pairMid = (s: number) => STG[s].y + BH + 5;

const Club: React.FC<{ f: number; o: number[]; cut?: { start: number; solid: number }; labs?: string[]; stageLabs?: string[]; children?: React.ReactNode }> = ({ f, o, cut, labs = ['3 : 5', '2 : 3', '3 : 4'], stageLabs = ['start', '+4 each', '+? each'], children }) => (
  <>
    {STG.map((s, k) => {
      const mk = (n: number, y: number): Div[] => [
        ...Array.from({ length: n - 1 }, (_, i) => ({ x: X0 + (i + 1) * s.bw, p: 1 })),
        ...(k > 0 && cut ? Array.from({ length: n }, (_, i) => ({ x: X0 + i * s.bw + s.bw / 2, p: F(f, cut.start + i * 3 + (y > s.y ? 8 : 0), 12), dash: f < cut.solid })) : []),
      ];
      return (
        <g key={k} opacity={o[k]}>
          <Bar x={X0} y={s.y} w={s.nb * s.bw} h={BH} color={V} fill={VF} divs={mk(s.nb, s.y)} />
          <Bar x={X0} y={s.y + BH + 10} w={s.ng * s.bw} h={BH} color={AM} fill={AF} divs={mk(s.ng, s.y + BH + 10)} />
          <Lbl p={[200, mid(k)]} text={stageLabs[k]} color={C.muted} size={36} anchor="end" />
          <Lbl p={[760, mid(k)]} text={labs[k]} color={C.ink} size={48} anchor="start" />
        </g>
      );
    })}
    {children}
  </>
);
const bEnd = (_k: number, n: number) => X0 + n * 60; // after the cut every block is 60 px
const gEnd = (_k: number, n: number) => X0 + n * 60;
const rowY = (k: number, girls: boolean) => STG[k].y + (girls ? BH + 10 : 0);

const CH3 = ['8', '12', '16', '20', '24'];
const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const PillPlus: React.FC<{ x: number; y: number; color: string; text: string; start: number; out?: number }> = ({ x, y, color, text, start, out }) => (
  <Tag x={x} y={y} start={start} out={out} color={color} size={36}>{text}</Tag>
);

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Club f={f} o={[F(f, at(scene, 0, 0.25)), F(f, at(scene, 1, 0.35)), F(f, at(scene, 2, 0.45))]} />
      </Stage>
      <PillPlus x={540} y={382} color={VIO} text="+4" start={at(scene, 1, 0.5)} />
      <PillPlus x={640} y={382} color={AMB} text="+4" start={at(scene, 1, 0.6)} />
      <PillPlus x={620} y={592} color={VIO} text="+?" start={at(scene, 2, 0.6)} />
      <PillPlus x={710} y={592} color={AMB} text="+?" start={at(scene, 2, 0.7)} />
      <QCard x={1000} y={100} w={850}>
        <div style={{ fontSize: 46 }}>
          <div>
            A club has <b style={{ color: VIO }}>boys</b> and <b style={{ color: AMB }}>girls</b> in the ratio 3 : 5.
          </div>
          <Rev start={at(scene, 1, 0.1)}>Then 4 boys and 4 girls join, and the ratio becomes 2 : 3.</Rev>
          <Rev start={at(scene, 2, 0.1)}>Later, the same number of boys and girls join again. Now the ratio is 3 : 4.</Rev>
          <Rev start={at(scene, 3, 0.05)}>How many people joined the second time?</Rev>
        </div>
      </QCard>
      <Chips x={900} y={730} gap={16} items={chips3((i) => at(scene, 3, 0.4 + i * 0.1))} />
    </>
  );
};

const ClubStatic: React.FC = () => (
  <>
    <Stage>
      <Club f={0} o={[1, 1, 1]} />
    </Stage>
    <PillPlus x={540} y={382} color={VIO} text="+4" start={-99} />
    <PillPlus x={640} y={382} color={AMB} text="+4" start={-99} />
    <PillPlus x={620} y={592} color={VIO} text="+?" start={-99} />
    <PillPlus x={710} y={592} color={AMB} text="+?" start={-99} />
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <ClubStatic />
    <Say x={1000} y={90} start={0} size={52} weight={900} w={850}>How many people joined the second time?</Say>
    <Chips x={900} y={775} gap={16} items={chips3(() => 0)} />
    <Countdown scene={scene} seconds={5} x={1440} y={520} tick={TICK} />
  </>
);

export const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gap2 = at(scene, 1, 0.3);
  const cutS = at(scene, 3, 0.25);
  const solid = at(scene, 4, 0.0);
  const gapO = F(f, gap2) * (1 - F(f, cutS, 10) * 0);
  const cnt = F(f, at(scene, 2, 0.35));
  const cnt2 = f >= at(scene, 4, 0.3);
  const flash = pulse(f, at(scene, 5, 0.3), at(scene, 5, 0.8));
  const lab2 = f >= at(scene, 4, 0.35);
  const ov: [number, number][] = [[400, 520], [460, 580], [580, 700]];
  const X = 1000;
  return (
    <>
      <Stage>
        <Club f={f} o={[1, 1, 1]} cut={{ start: cutS, solid }} labs={['3 : 5', lab2 ? '4 : 6' : '2 : 3', lab2 ? '6 : 8' : '3 : 4']} stageLabs={['start', '+4 each', '+? each']}>
          {ov.map(([a, b], k) => (
            <g key={k}>
              <Hl x={a} y={rowY(k, true)} w={b - a} h={BH} color={AM} fo={0.4} o={gapO} />
              <Brace x1={a} y1={rowY(k, true) + BH + 4} x2={b} dir="down" color={AM} d={18} o={gapO} />
              <Lbl p={[(a + b) / 2, rowY(k, false) + BH / 2]} text="gap" color={AM} size={36} o={gapO} />
            </g>
          ))}
          {STG.map((_, k) => (
            <g key={`f${k}`}>
              <Hl x={X0} y={rowY(k, false)} w={cutN(k)[0] * 60} h={BH} color={BL} fo={0.25} o={flash} />
              <Hl x={X0} y={rowY(k, true)} w={cutN(k)[1] * 60} h={BH} color={BL} fo={0.25} o={flash} />
            </g>
          ))}
        </Club>
      </Stage>
      <PillPlus x={540} y={382} color={VIO} text="+4" start={-99} />
      <PillPlus x={640} y={382} color={AMB} text="+4" start={-99} />
      <PillPlus x={620} y={592} color={VIO} text="+?" start={-99} />
      <PillPlus x={710} y={592} color={AMB} text="+?" start={-99} />
      <Tag x={X} y={150} start={at(scene, 0, 0.5)} out={at(scene, 1, 0.0)} color={VIO} size={44}>equal numbers join</Tag>
      <Tag x={X} y={150} start={at(scene, 1, 0.55)} color={C.red} size={44}>gap stays fixed</Tag>
      {[0, 1, 2].map((k) => {
        const txt = k === 0 || cnt2 ? '2 blocks' : '1 block';
        return (
          <div key={k} style={{ position: 'absolute', left: 900, top: mid(k) - 28, fontSize: 44, fontWeight: 900, color: AMB, opacity: cnt * (k === 0 ? 1 : 1), whiteSpace: 'nowrap' }}>
            {txt}
          </div>
        );
      })}
      <Eq x={1150} y={400} start={at(scene, 4, 0.1)} tex={`${tV('2')} : ${tA('3')} = 4 : 6`} size={64} />
      <Eq x={1150} y={510} start={at(scene, 4, 0.55)} tex={`${tV('3')} : ${tA('4')} = 6 : 8`} size={64} />
    </>
  );
};

export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gl = (i: number) => pulse(f, at(scene, 0, 0.1 + i * 0.28), at(scene, 0, 0.36 + i * 0.28));
  const cntO = F(f, at(scene, 0, 0.1)) * (1 - F(f, at(scene, 2, 0.1), 10));
  const four = F(f, at(scene, 1, 0.45), 8);
  const newBlk = F(f, at(scene, 1, 0.2));
  const tagsP = (k: number) => Array.from({ length: cutN(k)[0] + cutN(k)[1] }, (_, i) => F(f, at(scene, 1, 0.6) + (k * 8 + i) * 2, 8));
  const labs = F(f, at(scene, 2, 0.15));
  const hl3 = F(f, at(scene, 3, 0.15));
  const hl3g = F(f, at(scene, 4, 0.1));
  const rev = at(scene, 4, 0.85);
  const done = F(f, rev, 8);
  const rp = pop(f, at(scene, 4, 0.6), 30);
  const X = 1000;
  const plusT = f >= rev ? '+8' : '+?';
  const l8 = at(scene, 7, 0.0);
  return (
    <>
      <Stage>
        <Club f={f} o={[1, 1, 1]} cut={{ start: -100, solid: -50 }} labs={['3 : 5', '4 : 6', '6 : 8']} stageLabs={['start', '+4 each', f >= rev ? '+8 each' : '+? each']}>
          {[0, 1, 2].map((k) => (
            <Hl key={k} x={X0} y={rowY(k, false)} w={cutN(k)[0] * 60} h={BH} color={V} fo={0.3} o={gl(k)} />
          ))}
          <Hl x={400} y={rowY(1, false)} w={60} h={BH} color={V} fo={0.5} sw={6} o={newBlk} />
          <Hl x={460} y={rowY(2, false)} w={120} h={BH} color={V} fo={0.5} sw={6} o={hl3} />
          <Hl x={580} y={rowY(2, true)} w={120} h={BH} color={AM} fo={0.5} sw={6} o={hl3g} />
          {[0, 1, 2].map((k) => (
            <g key={`t${k}`}>
              <BlkTags x0={X0} y={rowY(k, false)} bw={60} n={cutN(k)[0]} text="4" ps={tagsP(k).slice(0, cutN(k)[0])} size={32} />
              <BlkTags x0={X0} y={rowY(k, true)} bw={60} n={cutN(k)[1]} text="4" ps={tagsP(k).slice(cutN(k)[0])} size={32} />
            </g>
          ))}
          {[0, 1, 2].map((k) => (
            <Lbl key={`c${k}`} p={[bEnd(k, cutN(k)[0]) + 16, rowY(k, false) + BH / 2]} text={`${cutN(k)[0]} blocks`} color={V} size={36} anchor="start" o={cntO} />
          ))}
          <Lbl p={[bEnd(0, 3) + 18, rowY(0, false) + BH / 2]} text="12" color={V} size={48} anchor="start" o={labs} />
          <Lbl p={[gEnd(0, 5) + 18, rowY(0, true) + BH / 2]} text="20" color={AM} size={48} anchor="start" o={labs} />
          <Lbl p={[bEnd(1, 4) + 18, rowY(1, false) + BH / 2]} text="16" color={V} size={48} anchor="start" o={F(f, at(scene, 2, 0.6))} />
          <Lbl p={[gEnd(1, 6) + 18, rowY(1, true) + BH / 2]} text="24" color={AM} size={48} anchor="start" o={F(f, at(scene, 2, 0.6))} />
        </Club>
      </Stage>
      <PillPlus x={540} y={382} color={VIO} text="+4" start={-99} />
      <PillPlus x={640} y={382} color={AMB} text="+4" start={-99} />
      <PillPlus x={620} y={592} color={VIO} text={plusT} start={-99} />
      <PillPlus x={710} y={592} color={AMB} text={plusT} start={-99} />
      <Tag x={X} y={150} start={at(scene, 1, 0.5)} out={at(scene, 2, 0.0)} color={VIO} size={40}>+4 boys = 1 block</Tag>
      <Eq x={X} y={150} start={at(scene, 2, 0.3)} out={l8} tex={`12,\\ 20 \\;\\xrightarrow{\\ +4\\text{ each}\\ }\\; 16,\\ 24`} size={56} />
      <Eq x={X} y={240} start={at(scene, 2, 0.7)} out={l8} tex={`16 : 24 = 2 : 3\\ \\checkmark`} size={60} />
      <Eq x={X} y={330} start={at(scene, 3, 0.4)} out={l8} tex={`${tV('6')} - ${tV('4')} = 2\\ \\text{blocks}`} size={60} />
      <Eq x={X} y={410} start={at(scene, 3, 0.75)} out={l8} tex={`2 \\times ${tK('4')} = 8\\ \\text{boys}`} size={60} />
      {rp > 0 && (
        <div style={{ position: 'absolute', left: X, top: 505, width: 560, textAlign: 'center', transform: `scale(${0.6 + 0.4 * rp})`, opacity: Math.min(1, rp * 1.5) * (1 - F(f, l8, 10)), background: C.card, borderRadius: 36, padding: '14px 0', boxShadow: `0 0 0 8px ${C.green}, 0 20px 60px rgba(33,196,93,0.3)` }}>
          <Tex tex="8 + 8 = 16" size={84} />
        </div>
      )}
      <Chips
        x={900}
        y={660}
        gap={16}
        items={chips3(() => -20, [{ dim: at(scene, 5, 0.5) }, { dim: at(scene, 5, 0.75) }, { right: rev }, { dim: at(scene, 5, 0.9) }, { dim: at(scene, 6, 0.5) }])}
        tags={{ 0: { text: 'boys who joined', start: at(scene, 5, 0.55) }, 1: { text: 'boys at start', start: at(scene, 5, 0.78) }, 3: { text: 'girls at start', start: at(scene, 5, 0.92) }, 4: { text: 'girls before 2nd join', start: at(scene, 6, 0.55) } }}
      />
      <Tag x={X} y={290} start={at(scene, 7, 0.2)} color={VIO} size={44}>find what stays fixed → scale to match</Tag>
      <Chime at={at(scene, 4, 0.95)} />
      {done > 0 && <Confetti x={1280} y={600} start={rev} seed={13} />}
      <div style={{ opacity: four }} />
    </>
  );
};

// =====================================================================================
// Traps (the class again)
// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 1010;
  const swap = F(f, at(scene, 1, 0.2), 6) * (1 - F(f, at(scene, 2, 0.0), 6));
  const dimT = 1 - 0.65 * F(f, at(scene, 2, 0.0), 10) * (1 - F(f, at(scene, 4, 0.0), 10));
  const trapO = F(f, at(scene, 2, 0.2)) * (1 - F(f, at(scene, 4, 0.0), 10));
  const realO = F(f, at(scene, 3, 0.1)) * (1 - F(f, at(scene, 4, 0.0), 10));
  const plus = F(f, at(scene, 4, 0.4));
  const rowsOut = at(scene, 4, 0.0);
  const lab: [string, string] = swap > 0.5 ? ['Girls', 'Boys'] : ['Boys', 'Girls'];
  const labC: [string, string] = swap > 0.5 ? [C.red, C.red] : [V, AM];
  return (
    <>
      <Stage>
        <g opacity={dimT}>
          <ClassBars boysP={[1, 1]} girlsP={[1, 1, 1, 1]} tags={{ text: '5', ps: [1, 1, 1, 1, 1, 1, 1, 1] }} labs={lab} labColors={labC} />
          <Bar x={K.x + 300} y={K.by} w={100} h={K.h} color={C.red} fill="rgba(239,67,67,0.1)" dash="12 8" o={plus} />
          <Bar x={K.x + 500} y={K.gy} w={100} h={K.h} color={C.red} fill="rgba(239,67,67,0.1)" dash="12 8" o={plus} />
          <Lbl p={[K.x + 350, K.by + 45]} text="+1" color={C.red} size={44} o={plus} />
          <Lbl p={[K.x + 550, K.gy + 45]} text="+1" color={C.red} size={44} o={plus} />
        </g>
        {/* the trap picture: forty cut into five */}
        <g opacity={trapO}>
          <Bar x={K.x} y={620} w={500} h={80} color={C.red} fill="rgba(239,67,67,0.08)" dash="12 8" divs={[1, 2, 3, 4].map((i) => ({ x: bx(i), p: 1, dash: true }))} />
          <Hl x={K.x} y={620} w={300} h={80} color={C.red} fo={0.25} dash="12 8" />
          <Lbl p={[146, 660]} text="40" color={C.red} size={44} anchor="end" />
        </g>
        <g opacity={realO}>
          <Bar x={K.x} y={730} w={300} h={80} color={V} fill={VF} divs={[1, 2].map((i) => ({ x: bx(i), p: 1 }))} />
          <Bar x={K.x + 300} y={730} w={500} h={80} color={AM} fill={AF} divs={[1, 2, 3, 4].map((i) => ({ x: bx(i + 3), p: 1 }))} />
          <Lbl p={[146, 770]} text="40" color={GR} size={44} anchor="end" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: X, top: 180, background: C.card, borderRadius: 24, padding: '4px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', ...fadeUp(f, 6) }}>
        <Tex tex={`${tV('3')} : ${tA('5')},\\ ${tG('40')}\\text{ kids}`} size={56} />
      </div>
      <Eq x={X} y={310} start={at(scene, 1, 0.45)} out={at(scene, 2, 0.0)} tex={`${tR('5')} \\times 5 = 25\\ \\text{boys}`} size={64} />
      <Mk x={X + 560} y={326} ok={false} start={at(scene, 1, 0.75)} out={at(scene, 2, 0.0)} />
      <Eq x={X} y={290} start={at(scene, 2, 0.45)} out={at(scene, 3, 0.0)} tex={`${tR('\\dfrac{3}{5}')}\\cdot 40 = 24`} size={64} />
      <Mk x={X + 420} y={330} ok={false} start={at(scene, 2, 0.8)} out={at(scene, 3, 0.0)} />
      <Eq x={X} y={300} start={at(scene, 3, 0.2)} out={rowsOut} tex={`\\dfrac{3}{5} = \\dfrac{\\text{boys}}{\\text{girls}}`} size={60} />
      <Eq x={X} y={480} start={at(scene, 3, 0.6)} out={rowsOut} tex={`\\dfrac{3}{8} = \\dfrac{\\text{boys}}{\\text{class}}`} size={60} color={C.green} />
      <Eq x={X} y={290} start={at(scene, 4, 0.6)} tex={`${tV('3')} + 1 : ${tA('5')} + 1 = 4 : 6`} size={64} />
      <Eq x={X} y={410} start={at(scene, 5, 0.2)} tex={`4 : 6 = 2 : 3 \\ne ${tV('3')} : ${tA('5')}`} size={64} color={C.red} />
      <Mk x={X + 700} y={426} ok={false} start={at(scene, 5, 0.5)} />
      <Tag x={X} y={560} start={at(scene, 5, 0.55)} color={C.green} size={44}>× keeps a ratio ✓</Tag>
      <Tag x={X} y={650} start={at(scene, 5, 0.8)} color={C.red} size={44}>+ can break it ✗</Tag>
    </>
  );
};

// =====================================================================================
// Pro tips
// =====================================================================================
const MiniBars: React.FC<{ x: number; y: number; a: number; b: number; hl?: 'gap' | 'one' | 'total'; o: number }> = ({ x, y, a, b, hl, o }) => (
  <g opacity={o}>
    <Bar x={x} y={y} w={a} h={44} color={V} fill={VF} />
    <Bar x={x} y={y + 58} w={b} h={44} color={AM} fill={AF} />
    {hl === 'gap' && <Hl x={x + Math.min(a, b)} y={y + (a < b ? 58 : 0)} w={Math.abs(a - b)} h={44} color={AM} fo={0.5} />}
    {hl === 'total' && <Brace x1={x + Math.max(a, b) + 10} y1={y} y2={y + 102} dir="right" color={GR} d={18} />}
    {hl === 'one' && <Hl x={x} y={y} w={Math.min(a, b)} h={44} color={V} fo={0.5} />}
    {hl === 'one' && <Hl x={x} y={y + 58} w={Math.min(a, b)} h={44} color={V} fo={0.5} />}
  </g>
);

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = at(scene, 3, 0.0);
  const topO = 1 - F(f, out, 10);
  const cards: [string, string, 'total' | 'gap' | 'one', number, number][] = [
    ['total fixed (Ex 2)', 'Ex 2', 'total', 300, 300],
    ['gap fixed (Ex 3)', 'Ex 3', 'gap', 180, 300],
    ['one amount fixed', '', 'one', 180, 300],
  ];
  return (
    <>
      <Tag x={160} y={180} start={at(scene, 0, 0.4)} out={out} color={VIO} size={46}>whole things → lowest terms</Tag>
      {cards.map(([t], i) => {
        const sx = 130 + i * 590;
        const st = at(scene, 3, 0.2 + i * 0.22);
        void t;
        return <div key={i} style={{ position: 'absolute', left: sx, top: 520, width: 520, height: 300, borderRadius: 28, background: C.card, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, st) }} />;
      })}
      <Stage>
        <g opacity={F(f, at(scene, 1, 0.2)) * topO}>
          <Bar x={K.x} y={330} w={300} h={90} color={V} fill={VF} divs={[1, 2].map((i) => ({ x: bx(i), p: 1 }))} />
          <Bar x={K.x + 300} y={330} w={500} h={90} color={AM} fill={AF} divs={[1, 2, 3, 4].map((i) => ({ x: bx(i + 3), p: 1 }))} />
        </g>
        {cards.map(([, , hl, a, b], i) => {
          const sx = 130 + i * 590;
          return <MiniBars key={i} x={sx + 50} y={640} a={a * 1.1} b={b * 1.1} hl={hl} o={F(f, at(scene, 3, 0.2 + i * 0.22)) } />;
        })}
      </Stage>
      <div style={{ opacity: topO }}>
        <Tag x={K.x} y={450} start={at(scene, 1, 0.5)} color={GRN} size={44}>total = multiple of 8</Tag>
        <Eq x={K.x} y={570} start={at(scene, 2, 0.15)} tex={`${tG('40')} = 8 \\times 5`} size={64} />
        <Mk x={K.x + 400} y={588} ok start={at(scene, 2, 0.4)} />
        <Eq x={K.x} y={670} start={at(scene, 2, 0.6)} tex={`${tR('42')} \\div 8\\ \\text{is not whole}`} size={64} />
        <Mk x={K.x + 700} y={688} ok={false} start={at(scene, 2, 0.85)} />
      </div>
      {cards.map(([t], i) => {
        const sx = 130 + i * 590;
        const st = at(scene, 3, 0.2 + i * 0.22);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: sx, top: 540, width: 520, textAlign: 'center', fontSize: 46, fontWeight: 900, ...fadeUp(f, st + 4) }}>{t}</div>
          </div>
        );
      })}
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bw = 70;
  const x0 = 140;
  const brace = F(f, at(scene, 1, 0.3));
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <g opacity={F(f, 4, 14)}>
          <Bar x={x0} y={260} w={3 * bw} h={60} color={V} fill={VF} divs={[1, 2].map((i) => ({ x: x0 + i * bw, p: 1 }))} />
          <Bar x={x0} y={340} w={5 * bw} h={60} color={AM} fill={AF} divs={[1, 2, 3, 4].map((i) => ({ x: x0 + i * bw, p: 1 }))} />
        </g>
        <Lbl p={[x0 + 3 * bw + 20, 290]} text="m" color={V} size={56} anchor="start" o={brace} />
        <Lbl p={[x0 + 5 * bw + 20, 370]} text="n" color={AM} size={56} anchor="start" o={brace} />
        <Brace x1={x0 + 5 * bw + 80} y1={260} y2={400} dir="right" color={GR} o={brace} />
        <Lbl p={[x0 + 5 * bw + 130, 330]} text="m + n" color={GR} size={56} anchor="start" o={brace} />
      </Stage>
      <Eq x={880} y={190} start={s(2, 0.15)} tex={FORM} size={96} />
      <Say x={880} y={430} start={s(2, 0.65)} size={50} w={980} color={C.ink}>gap = bigger − smaller, in blocks</Say>
      <Eq x={880} y={520} start={s(3, 0.1)} tex={`${tV('a')} : ${tA('b')} = ${tK('k')}${tV('a')} : ${tK('k')}${tA('b')}`} size={68} />
      <Tag x={880} y={640} start={s(3, 0.6)} color={C.red} size={46}>adding can break it</Tag>
      {[['Dollars: count blocks', VIO], ['Candies: match totals', AMB], ['Club: match gaps', GRN]].map(([t, c], i) => (
        <Tag key={t} x={[90, 700, 1290][i]} y={745} start={s(4, 0.2 + i * 0.22)} color={c} size={44}>
          {t}
        </Tag>
      ))}
      <SignOff start={s(5, 0.6)} text="Now go try one without me!" />
    </>
  );
};

void [Hl, Brace, KidsLabel, pop, ClassBars, Chime, Chips, Say, Tag, GR];
