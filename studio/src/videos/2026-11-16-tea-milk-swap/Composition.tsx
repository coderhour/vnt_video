import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Mark } from '../../lib/ui';
import { BOT, CHIME, Card, ChoiceChips, Chime, Cup, INK, MILK, MILKLN, MILKTX, PourArrow, RIM, S, SLUG, Level, TEA, TICK, Table, Tag, TexAt, VIO, XA, XB, gr, mk, rd, te, tw } from './parts';

export { SLUG };

type P = { scene: Scene };
const W = (a: number, b: number, f: number, d = 12) => ease(f, a, d) * (1 - ease(f, b, d)); // fade in at a, out at b

// ---------- shared pieces ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; show?: number; children: React.ReactNode }> = ({ x, y, w, size, show = 0, children }) => (
  <Card x={x} y={y} w={w} start={show} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: '22px 30px' }}>
    {children}
  </Card>
);

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.0);
  const t2 = at(scene, 0, 0.12);
  const t3 = at(scene, 0, 0.62);
  return (
    <Bg>
      <Stage>
        <Cup x={XA} chip="A" milk={0} tea={100} />
        <Cup x={XB} chip="B" milk={100} tea={0} />
        <PourArrow dir={1} p={ease(f, t1 + 4, 16) * (1 - ease(f, t2 + 14, 8))} tag="20 mL" y={420} />
        <PourArrow dir={-1} p={ease(f, t2 + 20, 20)} tag="30 mL" y={540} />
        <text x={XA + 190} y={262} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={120} fill={VIO} opacity={ease(f, t3, 14)}>
          ?
        </text>
      </Stage>
      <Tag x={1180} y={470} size={46} w={640} start={t3}>
        not all of it is milk!
      </Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Stage>
        <Cup x={XA} chip="A" milk={0} tea={100} teaLab={f >= at(scene, 1, 0.4) ? ['100 tea'] : null} />
        <Cup x={XB} chip="B" milk={100} tea={0} milkLab={f >= at(scene, 2, 0.35) ? ['100 milk'] : null} />
      </Stage>
      <QCard x={1150} y={150} w={710} size={38}>
        Cup A has <Mark on={at(scene, 1, 0.45)}>100 mL of tea</Mark> and cup B has <Mark on={at(scene, 2, 0.35)}>100 mL of milk</Mark>. Zoe <Mark on={at(scene, 3, 0.3)}>pours 20 mL from A into B</Mark> and stirs. Then she{' '}
        <Mark on={at(scene, 4, 0.3)}>pours 30 mL from B into A</Mark> and stirs. <Mark on={at(scene, 5, 0.1)}>What fraction of the liquid in cup A is now milk?</Mark>
      </QCard>
      <ChoiceChips x={1150} y={515} w={620} show={at(scene, 6, 0)} lit={(i) => at(scene, 6, 0.08 + i * 0.17)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = Math.max(0, Math.sin(((f - at(scene, 0, 0.3)) / 18) * Math.PI)) * (f >= at(scene, 0, 0.3) && f < at(scene, 0, 0.95) ? 1 : 0);
  return (
    <Bg>
      <Stage>
        <Cup x={XA} chip="A" milk={0} tea={100} teaLab={['100 tea']} hl={pulse > 0.05 ? VIO : undefined} />
        <Cup x={XB} chip="B" milk={100} tea={0} milkLab={['100 milk']} hl={pulse > 0.05 ? VIO : undefined} />
      </Stage>
      <Tag x={1170} y={240} w={680} size={40} start={at(scene, 0, 0.35)}>
        each pour changes BOTH cups
      </Tag>
      <Card x={1190} y={440} w={640} start={at(scene, 1, 0.3)} color={C.primary} style={{ textAlign: 'center', padding: '26px 20px' }}>
        <Tex tex={`\\dfrac{\\text{milk in A}}{\\text{all liquid in A}}`} size={54} />
      </Card>
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={130} y={150} w={920} size={42}>
      Cup A has 100 mL of tea and cup B has 100 mL of milk. Zoe pours 20 mL from A into B and stirs. Then she pours 30 mL from B into A and stirs. What fraction of the liquid in cup A is now milk?
    </QCard>
    <ChoiceChips x={130} y={560} w={940} show={6} />
    <Countdown scene={scene} seconds={5} x={1480} y={600} tick={TICK} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={130} y={190} w={920} size={44}>
      Same cups: 100 mL of tea in cup A, 100 mL of milk in cup B. Zoe pours 40 mL from A into B and stirs. Then she pours 70 mL from B back into A. What fraction of cup A is milk?
    </QCard>
    <Countdown scene={scene} seconds={5} x={1480} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1 ----------
const Sol1Pour1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = at(scene, 2, 0.3);
  const tB = at(scene, 3, 0.15);
  const teaA = tw(f, tA, 100, 80);
  const teaB = tw(f, tB, 0, 20);
  const arrow = ease(f, at(scene, 2, 0.15), 16) * (1 - ease(f, at(scene, 2, 0.8), 10));
  return (
    <Bg>
      <Stage>
        <Cup x={XA} chip="A" milk={0} tea={teaA} teaLab={f < at(scene, 1, 0.3) ? null : [f < tA + 14 ? '100 tea' : '80 tea']} />
        <Cup
          x={XB}
          chip="B"
          milk={100}
          tea={teaB}
          milkLab={f < at(scene, 1, 0.45) ? null : ['100 milk']}
          teaLab={f < tB + 14 ? null : ['20 tea']}
          total={f < at(scene, 3, 0.6) ? null : '120'}
          swirl={ease(f, at(scene, 4, 0.1), 14)}
        />
        <PourArrow dir={1} p={arrow} tag="20 mL" />
      </Stage>
      <Table
        start={at(scene, 0, 0.25)}
        rows={[
          { label: 'A start', cells: ['0', '100', '100'], at: at(scene, 1, 0.3) },
          { label: 'B start', cells: ['100', '0', '100'], at: at(scene, 1, 0.45) },
          { label: 'A after pour 1', cells: ['0', '80', '80'], at: at(scene, 2, 0.55) },
          { label: 'B after pour 1', cells: ['100', '20', '120'], at: at(scene, 3, 0.6) },
        ]}
      />
      <Tag x={1180} y={740} w={640} size={40} start={at(scene, 4, 0.25)}>
        every sip: same mix
      </Tag>
    </Bg>
  );
};

// Strip of cup B's 120 mL as 20 blocks of 6 cells (5 milk + 1 tea).
const CW6 = 15;
const Block: React.FC<{ x: number; y: number; h?: number; cw?: number; o?: number; flash?: number; stroke?: string }> = ({ x, y, h = 52, cw = CW6, o = 1, flash = 0, stroke }) => (
  <g opacity={o}>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={x + i * cw} y={y} width={cw} height={h} fill={i < 5 ? MILK : TEA} stroke={i < 5 ? MILKLN : '#8d5628'} strokeWidth={1.5} />
    ))}
    {flash > 0 && <rect x={x + 5 * cw - 3} y={y - 3} width={cw + 6} height={h + 6} fill="none" stroke={C.red} strokeWidth={6} opacity={flash} />}
    {stroke && <rect x={x - 5} y={y - 5} width={6 * cw + 10} height={h + 10} rx={8} fill="none" stroke={stroke} strokeWidth={7} />}
  </g>
);
const bx = (b: number) => 110 + (b % 10) * 98;
const by = (b: number) => (b < 10 ? 310 : 385);

const Sol1Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, at(scene, 2, 0.35), 24);
  const L1 = at(scene, 0, 0.0);
  return (
    <Bg>
      <Stage>
        {Array.from({ length: 20 }, (_, b) => {
          const lifted = b < 5;
          const px = lifted ? bx(b) + (130 + b * 98 - bx(b)) * lift : bx(b);
          const py = lifted ? by(b) + (540 - by(b)) * lift : by(b);
          const o = ease(f, L1 + b, 8);
          return (
            <g key={b}>
              {lifted && lift > 0.02 && <rect x={bx(b)} y={by(b)} width={6 * CW6} height={52} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="8 6" />}
              <Block x={px} y={py} o={o} stroke={b === 11 ? VIO : undefined} />
            </g>
          );
        })}
        {/* highlight ring for one block (line 2) */}
        <rect x={bx(11) - 6} y={by(11) - 6} width={6 * CW6 + 12} height={64} rx={8} fill="none" stroke={VIO} strokeWidth={8} opacity={W(at(scene, 1, 0.1), at(scene, 2, 0.3), f)} />
        {/* pile outline */}
        <rect x={116} y={528} width={5 * 98 - 8 + 28} height={76} rx={14} fill={VIO} fillOpacity={0.08} stroke={VIO} strokeWidth={6} opacity={ease(f, at(scene, 2, 0.6), 12)} />
      </Stage>
      <div style={{ position: 'absolute', left: 110, top: 190, display: 'flex', alignItems: 'flex-end', gap: 22, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, L1 + 4) }}>
        {[
          ['100', MILKTX],
          [':', INK],
          ['20', TEA],
        ].map(([t, c], i) => (
          <div key={i} style={{ position: 'relative', color: c }}>
            {t}
            {i !== 1 && (
              <div style={{ position: 'absolute', left: -6, top: -50, fontSize: 38, color: VIO, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 0, 0.6), 12) }}>÷ 20</div>
            )}
          </div>
        ))}
        <div style={{ opacity: ease(f, at(scene, 0, 0.62), 12), display: 'flex', gap: 22 }}>
          <span>=</span>
          <span style={{ color: MILKTX }}>5</span>
          <span>:</span>
          <span style={{ color: TEA }}>1</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 110, top: 460, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, opacity: W(at(scene, 1, 0.35), at(scene, 2, 0.3), f) }}>
        6 mL = <span style={{ color: MILKTX }}>5 milk</span> + <span style={{ color: TEA }}>1 tea</span>
      </div>
      <div style={{ position: 'absolute', left: 660, top: 538, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color: VIO, ...fadeUp(f, at(scene, 2, 0.65)) }}>30 = 5 × 6</div>
      <TexAt x={130} y={630} tex={mk(`5 \\times 5 = 25 \\text{ milk}`)} start={at(scene, 3, 0.25)} size={58} />
      <TexAt x={130} y={715} tex={te(`5 \\times 1 = 5 \\text{ tea}`)} start={at(scene, 3, 0.62)} size={58} />
      <Check x={700} y={690} start={at(scene, 4, 0.35)}>
        <Tex tex="25 + 5 = 30" size={54} />
      </Check>
      <Table
        start={-100}
        rows={[
          { label: 'A start', cells: ['0', '100', '100'], at: -100 },
          { label: 'B start', cells: ['100', '0', '100'], at: -100 },
          { label: 'A after pour 1', cells: ['0', '80', '80'], at: -100 },
          { label: 'B after pour 1', cells: ['100', '20', '120'], at: -100 },
          { label: 'poured back', cells: ['25', '5', '30'], at: at(scene, 3, 0.8) },
        ]}
      />
    </Bg>
  );
};

const Frac: React.FC<{ x: number; y: number; scene: Scene; size?: number }> = ({ x, y, scene, size = 74 }) => {
  const f = useCurrentFrame();
  const a = at(scene, 2, 0.55);
  const b = at(scene, 3, 0.2);
  const g = at(scene, 3, 0.6);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
      <div style={fadeUp(f, a)}>
        <Tex tex={`\\dfrac{${mk('25')}}{110}`} size={size} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ease(f, b, 12) }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: VIO, height: 52 }}>÷ 5</div>
        <Tex tex="=" size={size} />
        <div style={{ fontSize: 40, fontWeight: 900, color: VIO, height: 52 }}>÷ 5</div>
      </div>
      <div style={{ opacity: ease(f, g, 12), transform: `scale(${0.9 + 0.1 * ease(f, g, 12)})` }}>
        <Tex tex={`\\dfrac{5}{22}`} size={size} color={C.green} />
      </div>
    </div>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tT = at(scene, 0, 0.3);
  const tM = at(scene, 1, 0.1);
  const teaA = tw(f, tT, 80, 85, 20);
  const teaB = tw(f, tT, 20, 15, 20);
  const milkA = tw(f, tM, 0, 25, 24);
  const milkB = tw(f, tM, 100, 75, 24);
  const arrow1 = ease(f, at(scene, 0, 0.15), 14) * (1 - ease(f, at(scene, 0, 0.85), 10));
  const arrow2 = ease(f, at(scene, 1, 0.0), 14) * (1 - ease(f, at(scene, 1, 0.4), 10));
  const answerAt = at(scene, 3, 0.86);
  const tableO = 1 - ease(f, at(scene, 2, 0.0), 10);
  return (
    <Bg>
      <Confetti x={1740} y={700} start={answerAt} seed={5} />
      <Stage>
        <Cup
          x={XA}
          chip="A"
          milk={milkA}
          tea={teaA}
          teaLab={f < at(scene, 0, 0.05) ? null : f < at(scene, 0, 0.5) ? ['80 tea'] : f < at(scene, 1, 0.3) ? ['80 + 5', '= 85 tea'] : ['85 tea']}
          milkLab={f < at(scene, 1, 0.25) ? null : ['25 milk']}
          total={f < at(scene, 1, 0.6) ? null : '85 + 25 = 110'}
        />
        <Cup x={XB} chip="B" milk={milkB} tea={teaB} total={f < at(scene, 4, 0.2) ? null : '120 − 30 = 90'} hl={f >= at(scene, 4, 0.0) && f < at(scene, 4, 0.9) ? VIO : undefined} />
        <PourArrow dir={-1} p={Math.max(arrow1, arrow2)} tag="30 mL" />
      </Stage>
      <Table
        start={-100}
        o={tableO}
        rows={[
          { label: 'A start', cells: ['0', '100', '100'], at: -100 },
          { label: 'B start', cells: ['100', '0', '100'], at: -100 },
          { label: 'A after pour 1', cells: ['0', '80', '80'], at: -100 },
          { label: 'B after pour 1', cells: ['100', '20', '120'], at: -100 },
          { label: 'poured back', cells: ['25', '5', '30'], at: -100 },
          { label: 'A at end', cells: ['25', '85', '110'], at: at(scene, 1, 0.6) },
        ]}
      />
      <Frac x={1190} y={230} scene={scene} />
      <TexAt x={1190} y={500} tex="110 + 90 = 200" size={54} start={at(scene, 4, 0.6)} />
      <Answer x={1740} y={700} value="C" start={answerAt} chime={CHIME} />
    </Bg>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 1, 0.12);
  const t2b = at(scene, 1, 0.55);
  const teaA = tw(f, t2, 100, 80, 20);
  const extraA = tw(f, t2b, 0, 30, 20);
  const t4 = at(scene, 3, 0.1);
  const teaB = tw(f, t4, 0, 20, 20);
  const dimB = f < t4 ? 0.3 : 1;
  const arrowA = ease(f, t2, 12) * (1 - ease(f, at(scene, 3, 0.0), 8));
  const arrowB = ease(f, t2b, 12) * (1 - ease(f, at(scene, 3, 0.0), 8));
  const arrow3 = ease(f, at(scene, 3, 0.45), 12) * (1 - ease(f, at(scene, 3, 0.98), 8));
  const l5 = at(scene, 4, 0.35);
  const l7 = at(scene, 6, 0.0);
  const old = 1 - ease(f, l7, 10);
  return (
    <Bg>
      <Stage>
        <Cup x={XA} chip="A" milk={0} tea={teaA} extra={extraA} total={f < at(scene, 2, 0.7) ? null : '110'} />
        <Cup
          x={XB}
          chip="B"
          milk={100}
          tea={teaB}
          dim={dimB}
          hl={f >= t4 && f < at(scene, 7, 0) ? VIO : undefined}
          total={f < l5 ? null : '120'}
          quarters={W(at(scene, 4, 0.45), at(scene, 5, 0.0), f)}
          vsplit={W(at(scene, 5, 0.1), at(scene, 7, 0.0), f)}
          vpick={3}
        />
        <PourArrow dir={1} p={arrowA} tag="−20" y={440} />
        <PourArrow dir={-1} p={arrowB} tag="+30" y={580} />
        <PourArrow dir={-1} p={arrow3} tag="pour 2" />
      </Stage>
      <Tag x={1180} y={160} size={44} start={at(scene, 0, 0.3)}>
        total first, then milk
      </Tag>
      <TexAt x={1190} y={250} tex="100 - 20 + 30 = 110" size={58} start={at(scene, 2, 0.4)} o={old} />
      <Tag x={1190} y={335} size={38} color={C.primary} start={at(scene, 2, 0.6)} o={old}>
        no mixing needed
      </Tag>
      <TexAt x={1190} y={440} tex="120 \div 4 = 30" size={58} start={at(scene, 4, 0.5)} o={old} />
      <TexAt x={1190} y={520} tex={`30 = \\dfrac{1}{4}\\text{ of the cup}`} size={58} start={at(scene, 4, 0.75)} o={old} />
      <Tag x={1190} y={680} w={660} size={38} start={at(scene, 5, 0.35)} o={old}>
        1/4 of the cup → 1/4 of the milk
      </Tag>
      <TexAt x={1190} y={240} tex={mk(`\\dfrac{1}{4} \\times 100 = 25`)} size={60} start={at(scene, 6, 0.1)} />
      <Check x={1190} y={425} start={at(scene, 6, 0.55)}>
        <Tex tex="\dfrac{25}{110}" size={62} />
        <span style={{ fontSize: 40 }}>same as before</span>
      </Check>
      <Card x={1170} y={650} w={690} start={at(scene, 7, 0.35)} color={C.primary} style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.25, padding: '16px 26px' }}>
        Only one cup matters, and the pour is a tidy part of it
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCell: React.FC<{ x: number; y: number; letter: string; tex: string; start: number }> = ({ x, y, letter, tex, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 50, height: 50, borderRadius: 25, background: C.red, color: '#fff', fontSize: 32, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <Tex tex={tex} size={56} color={C.red} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const startState = f >= at(scene, 7, 0.0);
  const cupsO = startState ? ease(f, at(scene, 7, 0.0), 10) : 1 - ease(f, at(scene, 6, 0.0), 8);
  const pileO = W(at(scene, 6, 0.05), at(scene, 7, 0.0), f);
  const tB = at(scene, 3, 0.0);
  const mB = tw(f, tB, 75, 100, 16);
  const tB2 = tw(f, tB, 15, 20, 16);
  const A = startState ? { m: 0, t: tw(f, at(scene, 8, 0.45), 100, 80, 20) } : { m: 25, t: 85 };
  const B = startState ? { m: 100, t: 0 } : { m: mB, t: tB2 };
  const wrongRing = (i: number) => (i === 2 ? C.green : C.red);
  return (
    <Bg>
      <Stage>
        <g opacity={cupsO}>
          <Cup
            x={XA}
            chip="A"
            milk={A.m}
            tea={A.t}
            total={startState ? (f >= at(scene, 8, 0.1) ? '100 before pouring' : null) : f >= at(scene, 2, 0.25) ? '110' : null}
            hl={startState && f >= at(scene, 8, 0.1) ? C.red : undefined}
          />
          <Cup x={XB} chip="B" milk={B.m} tea={B.t} total={f >= at(scene, 4, 0.1) && !startState ? '120' : null} hl={f >= at(scene, 4, 0.1) && f < at(scene, 5, 0.9) && !startState ? C.red : undefined} />
          {!startState && <Level x={XA} ml={100} label="100" color={C.red} o={ease(f, at(scene, 2, 0.45), 12) * (1 - ease(f, at(scene, 3, 0.0), 8))} />}
          {startState && <PourArrow dir={1} p={ease(f, at(scene, 8, 0.2), 14)} tag="20 mL" />}
        </g>
        <g opacity={pileO}>
          {[0, 1, 2, 3, 4].map((k) => (
            <Block key={k} x={150 + k * 170} y={440} h={84} cw={26} flash={f >= at(scene, 6, 0.5) && f < at(scene, 7, 0.0) ? 0.6 + 0.4 * Math.sin(f / 4) : 0} />
          ))}
          <line x1={150} x2={150 + 4 * 170 + 156} y1={405} y2={405} stroke={VIO} strokeWidth={7} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 150, top: 330, width: 836, textAlign: 'center', fontSize: 58, fontWeight: 900, color: VIO, opacity: pileO }}>30</div>
      <div style={{ position: 'absolute', left: 150, top: 560, width: 836, textAlign: 'center', fontSize: 58, fontWeight: 900, color: C.red, opacity: pileO * ease(f, at(scene, 6, 0.5), 12) }}>5 tea</div>
      <Tag x={800} y={140} size={42} color={C.red} start={at(scene, 4, 0.55)} o={1 - ease(f, at(scene, 5, 0.0), 8)}>
        wrong cup!
      </Tag>
      <Tag x={480} y={140} size={42} color={C.red} start={at(scene, 8, 0.5)}>
        that pour was tea!
      </Tag>
      <ChoiceChips x={1170} y={150} w={620} show={at(scene, 0, 0.1)} ring={wrongRing} ringAt={at(scene, 0, 0.35)} />
      <TrapCell x={1158} y={540} letter="D" tex={`\\dfrac{25}{100}`} start={at(scene, 1, 0.55)} />
      <TrapCell x={1330} y={540} letter="B" tex={`\\dfrac{25}{120}`} start={at(scene, 3, 0.55)} />
      <TrapCell x={1502} y={540} letter="E" tex={`\\dfrac{30}{110}`} start={at(scene, 5, 0.55)} />
      <TrapCell x={1674} y={540} letter="A" tex={`\\dfrac{20}{100}`} start={at(scene, 7, 0.55)} />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Stage>
        <Cup x={XA} chip="A" milk={0} tea={100} teaLab={f < at(scene, 0, 0.3) ? null : ['100 tea']} />
        <Cup x={XB} chip="B" milk={100} tea={0} milkLab={f < at(scene, 0, 0.6) ? null : ['100 milk']} />
      </Stage>
      <QCard x={1150} y={150} w={710} size={38}>
        Same cups: 100 mL of tea in cup A, 100 mL of milk in cup B. Zoe <Mark on={at(scene, 1, 0.45)}>pours 40 mL from A into B</Mark> and stirs. Then she <Mark on={at(scene, 2, 0.1)}>pours 70 mL from B back into A</Mark>. What fraction of cup A is milk?
      </QCard>
    </Bg>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.25);
  const teaA = tw(f, t1, 100, 60, 24);
  const teaB = tw(f, t1, 0, 40, 24);
  const extraA = tw(f, at(scene, 2, 0.45), 0, 70, 24);
  const arrow = ease(f, at(scene, 0, 0.12), 14) * (1 - ease(f, at(scene, 0, 0.7), 10));
  const arrow2 = ease(f, at(scene, 2, 0.3), 14) * (1 - ease(f, at(scene, 2, 0.85), 10));
  const ansAt = at(scene, 3, 0.88);
  const gAt = at(scene, 3, 0.55);
  return (
    <Bg>
      <Stage>
        <Cup x={XA} chip="A" milk={0} tea={teaA} extra={extraA} total={f < at(scene, 2, 0.8) ? null : '130'} />
        <Cup
          x={XB}
          chip="B"
          milk={100}
          tea={teaB}
          milkLab={f < at(scene, 0, 0.6) ? null : ['100 milk']}
          teaLab={f < at(scene, 0, 0.6) ? null : ['40 tea']}
          labO={1 - ease(f, at(scene, 1, 0.1), 10)}
          total={f < at(scene, 0, 0.8) ? null : '140'}
          vsplit={ease(f, at(scene, 1, 0.1), 12)}
          vparts={2}
          vpick={1}
        />
        <PourArrow dir={1} p={arrow} tag="40 mL" />
        <PourArrow dir={-1} p={arrow2} tag="70 mL" />
      </Stage>
      <TexAt x={1190} y={200} tex="140 \div 2 = 70" size={58} start={at(scene, 1, 0.35)} />
      <TexAt x={1190} y={300} tex={mk(`\\dfrac{1}{2} \\times 100 = 50`)} size={58} start={at(scene, 1, 0.75)} />
      <TexAt x={1190} y={490} tex="100 - 40 + 70 = 130" size={58} start={at(scene, 2, 0.75)} />
      <div style={{ position: 'absolute', left: 1190, top: 600, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
        <div style={fadeUp(f, at(scene, 3, 0.15))}>
          <Tex tex={`\\dfrac{${mk('50')}}{130}`} size={74} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ease(f, at(scene, 3, 0.4), 12) }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: VIO, height: 52 }}>÷ 10</div>
          <Tex tex="=" size={74} />
          <div style={{ fontSize: 40, fontWeight: 900, color: VIO, height: 52 }}>÷ 10</div>
        </div>
        <div style={{ opacity: ease(f, gAt, 12), transform: `scale(${0.9 + 0.1 * ease(f, gAt, 12)})` }}>
          <Tex tex={`\\dfrac{5}{13}`} size={74} color={C.green} />
        </div>
      </div>
      <Chime at={ansAt} />
    </Bg>
  );
};

// ---------- recap ----------
const MiniCups: React.FC = () => (
  <svg width={190} height={150} viewBox="0 0 190 150">
    <path d="M10 20 L10 120 Q10 134 24 134 L56 134 Q70 134 70 120 L70 20" fill="none" stroke={INK} strokeWidth={6} opacity={0.6} />
    <path d="M120 20 L120 120 Q120 134 134 134 L166 134 Q180 134 180 120 L180 20" fill="none" stroke={INK} strokeWidth={6} opacity={0.6} />
    <rect x={13} y={60} width={54} height={71} fill={TEA} />
    <rect x={123} y={60} width={54} height={71} fill={MILK} />
    <path d="M82 50 L108 50 M100 42 L108 50 L100 58" stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M108 94 L82 94 M90 86 L82 94 L90 102" stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const MiniTable: React.FC = () => (
  <div style={{ display: 'flex', gap: 10, fontSize: 30, fontWeight: 900 }}>
    <span style={{ color: MILKTX }}>milk</span>
    <span style={{ color: TEA }}>tea</span>
    <span>total</span>
  </div>
);
const MiniQuarter: React.FC = () => (
  <svg width={190} height={150} viewBox="0 0 190 150">
    <path d="M45 10 L45 118 Q45 134 61 134 L129 134 Q145 134 145 118 L145 10" fill="none" stroke={INK} strokeWidth={6} opacity={0.6} />
    <rect x={48} y={56} width={94} height={75} fill={MILK} />
    <rect x={48} y={32} width={94} height={24} fill={TEA} />
    <rect x={48} y={32} width={24} height={99} fill={VIO} opacity={0.3} />
    <rect x={50} y={34} width={20} height={95} fill="none" stroke={VIO} strokeWidth={5} />
  </svg>
);

const RecapRow: React.FC<{ y: number; start: number; icon: React.ReactNode; children: React.ReactNode }> = ({ y, start, icon, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, height: 190, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 40, padding: '0 44px', ...fadeUp(f, start) }}>
      <div style={{ width: 220, display: 'flex', justifyContent: 'center' }}>{icon}</div>
      <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.2 }}>{children}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapRow y={160} start={at(scene, 0, 0.1)} icon={<MiniCups />}>
      Do the pours one at a time.
    </RecapRow>
    <RecapRow y={385} start={at(scene, 1, 0.1)} icon={<MiniTable />}>
      For each cup, after each pour: milk, tea, total.
    </RecapRow>
    <RecapRow y={610} start={at(scene, 2, 0.1)} icon={<MiniQuarter />}>
      Stirred: any amount you pour has the same mix as the whole cup.
    </RecapRow>
    <SignOff start={at(scene, 3, 0.1)} text="Stir well!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pour1': Sol1Pour1,
  'sol1-groups': Sol1Groups,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the two cups, the two pours, a big "?" (no numbers from the answer) ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How much', <span key="m" style={{ color: TEA }}>is milk?</span>]}>
    <svg viewBox="245 225 830 600" style={{ width: '100%', height: '100%' }}>
      <Cup x={XA} chip="A" milk={0} tea={100} />
      <Cup x={XB} chip="B" milk={100} tea={0} />
      <PourArrow dir={1} p={1} tag="20 mL" y={440} tagSize={50} />
      <PourArrow dir={-1} p={1} tag="30 mL" y={600} tagSize={50} />
      <text x={XA + 190} y={262} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={150} fill={VIO}>
        ?
      </text>
    </svg>
  </ThumbFrame>
);
