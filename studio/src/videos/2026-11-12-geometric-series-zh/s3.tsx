import { useCurrentFrame } from 'remotion';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { F, Txt } from './fig';
import { at, AMB, Chime, Chips, Eq, GRN, Mk, ORG, Say, Tag, TICK, VIO, pulse, tA, tN, tQ, tR, tS, type ChipState } from './parts';

// ---------------------------------------------------------------- Figure B: blocks of ten
const BX = 140;
const PITCH = 42;
const CELL = 36;
const BY = [300, 400, 500, 600, 700];
const bx = (c: number) => BX + c * PITCH;
const LABX = 620;

const Rows: React.FC<{ lit: number[]; row4Dash?: number; row5?: number; sep?: number }> = ({ lit, row4Dash = 0, row5 = 0, sep = 0 }) => (
  <>
    {[0, 1, 2, 3].map((i) =>
      Array.from({ length: 10 }, (_, c) => (
        <rect key={`${i}-${c}`} x={bx(c)} y={BY[i]} width={CELL} height={CELL} rx={7} fill={i === 3 && row4Dash > 0 && lit[3] < 0.05 ? '#fff' : C.primary} fillOpacity={i === 3 && row4Dash > 0 && lit[3] < 0.05 ? 1 : 0.1 + 0.4 * lit[i]} stroke={lit[i] > 0.05 ? '#2f9d77' : C.line} strokeWidth={2.5} />
      )),
    )}
    {row4Dash > 0 && lit[3] < 0.05 && <rect x={BX - 10} y={BY[3] - 10} width={9 * PITCH + CELL + 20} height={CELL + 20} rx={14} fill="none" stroke={AMB} strokeWidth={5} strokeDasharray="14 9" opacity={row4Dash} />}
    {row5 > 0 &&
      Array.from({ length: 10 }, (_, c) => <rect key={`5-${c}`} x={bx(c)} y={BY[4]} width={CELL} height={CELL} rx={7} fill="none" stroke={C.red} strokeWidth={3} strokeDasharray="8 6" opacity={row5} />)}
    {[0, 1, 2].map((i) => (
      <line key={i} x1={BX - 14} x2={bx(9) + CELL + 14} y1={(BY[i] + BY[i + 1] + CELL) / 2} y2={(BY[i] + BY[i + 1] + CELL) / 2} stroke={AMB} strokeWidth={4} strokeDasharray="10 8" opacity={sep * (i === 0 ? 1 : 1)} />
    ))}
  </>
);

const Bracket: React.FC<{ y0: number; y1: number; x?: number; o: number; color?: string }> = ({ y0, y1, x = 584, o, color = C.ink }) =>
  o <= 0 ? null : <path d={`M ${x - 12} ${y0} H ${x} V ${y1} H ${x - 12}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

/** A label whose text changes over time: entries [startFrame, tex, color?]. */
const SeqLab: React.FC<{ x: number; y: number; seq: [number, string, string?][]; size?: number }> = ({ x, y, seq, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 40, whiteSpace: 'nowrap' }}>
      {seq.map(([s, tex, col], i) => {
        const next = seq[i + 1]?.[0];
        const o = F(f, s, 8) * (next === undefined ? 1 : 1 - F(f, next, 8));
        return (
          <span key={i} style={{ position: 'absolute', left: 0, top: -14, opacity: o }}>
            <Tex tex={tex} size={size} color={col ?? C.ink} />
          </span>
        );
      })}
    </div>
  );
};

export const FigB: React.FC<{ lit: number[]; row4Dash?: number; row5?: number; sep?: number }> = (p) => (
  <Stage>
    <Rows {...p} />
  </Stage>
);

const choices3 = (start: (i: number) => number): ChipState[] => ['-200', '80', '150', '230', '310'].map((label, i) => ({ label: label.replace('-', '−'), start: start(i) }));

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const lit = [g(0, 0.55), g(1, 0.3), g(1, 0.36), 0];
  const br3 = g(1, 0.3);
  return (
    <>
      <FigB lit={lit} row4Dash={g(1, 0.66)} />
      <Stage>
        <Bracket y0={BY[0]} y1={BY[0] + CELL} o={g(0, 0.68)} color={GRN} />
        <Bracket y0={BY[0]} y1={BY[2] + CELL} x={740} o={br3} color={GRN} />
        <Txt x={BX - 50} y={BY[3] + 18} size={70} color={AMB} o={g(1, 0.66)}>?</Txt>
      </Stage>
      <SeqLab x={LABX} y={BY[0] + 18} seq={[[at(scene, 0, 0.7), '10', '#0cc281']]} />
      <Eq x={900} y={200} start={at(scene, 0, 0.72)} size={64} tex={`${tS('S_{10}')} = ${tS('10')}`} />
      <Eq x={900} y={310} start={at(scene, 1, 0.4)} size={64} tex={`${tS('S_{30}')} = ${tS('70')}`} />
      <Eq x={900} y={420} start={at(scene, 1, 0.78)} size={64} tex={`${tS('S_{40}')} = ?`} />
      <Chips x={900} y={700} items={choices3((i) => at(scene, 2, 0.34 + i * 0.12))} />
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <FigB lit={[1, 1, 1, 0]} row4Dash={1} />
    <Stage>
      <Bracket y0={BY[0]} y1={BY[2] + CELL} x={740} o={1} color={GRN} />
      <Txt x={BX - 50} y={BY[3] + 18} size={70} color={AMB}>?</Txt>
    </Stage>
    <SeqLab x={LABX} y={BY[0] + 18} seq={[[-30, '10', '#0cc281']]} />
    <Eq x={830} y={190} start={-20} size={60} tex={`${tS('S_{10}')} = ${tS('10')}`} />
    <Eq x={830} y={280} start={-20} size={60} tex={`${tS('S_{30}')} = ${tS('70')}`} />
    <Eq x={830} y={370} start={-20} size={60} tex={`${tS('S_{40}')} = ?`} />
    <Chips x={900} y={700} items={choices3(() => -20)} />
    <Countdown scene={scene} seconds={5} x={1520} y={430} tick={TICK} label={<span style={{ fontFamily: ZH_FONT }}>暂停，试一试！</span>} />
  </>
);

const Arc2: React.FC<{ x: number; y0: number; y1: number; o: number; color: string; label?: string; side?: number }> = ({ x, y0, y1, o, color, label, side = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${x} ${y0} Q ${x + 46 * side} ${(y0 + y1) / 2} ${x} ${y1 - 4}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
      <path d={`M ${x - 14} ${y1 - 24} L ${x} ${y1 - 3} L ${x + 14} ${y1 - 24}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      {label && <text x={x + 62 * side} y={(y0 + y1) / 2} fontFamily="inherit" fontWeight={900} fontSize={46} fill={color} dominantBaseline="central" textAnchor="start">{label}</text>}
    </g>
  );

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const hit = at(scene, 6, 0.9);
  const popC = f >= hit ? 1 + 0.25 * Math.sin(Math.min(1, (f - hit) / 22) * Math.PI) : 1;
  const chips: ChipState[] = [
    { label: '−200', start: -20, dim: at(scene, 7, 0.2) },
    { label: '80', start: -20, dim: at(scene, 8, 0.2) },
    { label: '150', start: -20, right: hit },
    { label: '230', start: -20, dim: at(scene, 9, 0.2) },
    { label: '310', start: -20, dim: at(scene, 8, 0.55) },
  ];
  const sepP = pulse(f, at(scene, 0, 0.34), at(scene, 0, 0.62));
  const arc1 = pulse(f, at(scene, 1, 0.22), at(scene, 1, 0.5)) + g(1, 0.5) * 0.0;
  const arc2 = g(1, 0.5);
  const arcAll = g(1, 0.2) * (1 - g(2, 0.1));
  const cx = (c: number) => bx(c) + CELL / 2;
  const qArcs = g(2, 0.55) * (1 - g(6, 0.1));
  const rowsA = at(scene, 5, 0.0);
  const rowsB = at(scene, 7, 0.0);
  const rowsC = at(scene, 8, 0.0);
  const rowsD = at(scene, 9, 0.0);
  return (
    <>
      <FigB lit={[1, 1, 1, 1]} row5={g(8, 0.35)} sep={sepP} />
      <Stage>
        {[0, 1, 2, 3].map((i) => <Bracket key={i} y0={BY[i]} y1={BY[i] + CELL} o={g(0, 0.8)} />)}
        <Bracket y0={BY[4]} y1={BY[4] + CELL} o={g(8, 0.4)} color={C.red} />
        {/* ten hops between block 1 and block 2 */}
        <Arc2 x={cx(2) - 4} y0={BY[0] + CELL + 4} y1={BY[1] - 2} o={arcAll * g(1, 0.2) * (arc1 + (1 - arc1) * 1)} color={ORG} side={-1} />
        <Arc2 x={cx(7) - 4} y0={BY[0] + CELL + 4} y1={BY[1] - 2} o={arc2 * (1 - g(2, 0.1))} color={ORG} side={-1} />
        {/* x q between labels */}
        {[0, 1, 2].map((i) => (
          <Arc2 key={i} x={840} y0={BY[i] + 40} y1={BY[i + 1] + 8} o={qArcs * g(2, 0.55 + i * 0.1)} color={ORG} label="×q" />
        ))}
      </Stage>
      <div style={{ position: 'absolute', left: cx(2) + 26, top: BY[0] + CELL + 2, opacity: arcAll * (1 - g(2, 0.1)) * g(1, 0.2), whiteSpace: 'nowrap' }}>
        <Tex tex={`\\color{#ea580c}\\times r^{10}`} size={50} />
      </div>
      <SeqLab x={LABX} y={BY[0] + 18} seq={[[at(scene, 0, 0.8), '10', '#0cc281'], [at(scene, 6, 0.1), '10', '#0cc281']]} />
      <SeqLab x={LABX} y={BY[1] + 18} seq={[[at(scene, 0, 0.85), '?', '#8a91a0'], [at(scene, 1, 0.85), `${tR('r')}^{10} \\times 10`], [at(scene, 2, 0.5), `10${tQ()}`], [at(scene, 6, 0.28), '20', '#ea580c']]} />
      <SeqLab x={LABX} y={BY[2] + 18} seq={[[at(scene, 0, 0.85), '?', '#8a91a0'], [at(scene, 2, 0.6), `10${tQ()}^2`], [at(scene, 6, 0.4), '40', '#ea580c']]} />
      <SeqLab x={LABX} y={BY[3] + 18} seq={[[at(scene, 0, 0.85), '?', '#8a91a0'], [at(scene, 2, 0.7), `10${tQ()}^3`], [at(scene, 6, 0.52), '80', '#ea580c']]} />
      <SeqLab x={LABX} y={BY[4] + 18} seq={[[at(scene, 8, 0.45), '160', '#ef4343']]} />

      {/* right panel */}
      <Eq x={1010} y={170} start={at(scene, 2, 0.2)} out={rowsB} size={64} tex={`${tQ()} = ${tR('r')}^{10}`} />
      <Eq x={1010} y={290} start={at(scene, 3, 0.18)} out={rowsA} size={56} tex={`10 + 10${tQ()} + 10${tQ()}^2 = 70`} />
      <Eq x={1010} y={390} start={at(scene, 3, 0.6)} out={rowsA} size={56} tex={`1 + ${tQ()} + ${tQ()}^2 = 7`} />
      <Eq x={1010} y={490} start={at(scene, 4, 0.12)} out={rowsA} size={56} tex={`${tQ()}^2 + ${tQ()} - 6 = 0`} />
      <Eq x={1010} y={590} start={at(scene, 4, 0.55)} out={rowsA} size={56} tex={`(${tQ()} + 3)(${tQ()} - 2) = 0`} />
      <Tag x={1010} y={290} start={at(scene, 5, 0.1)} out={rowsB} color={ORG} size={52}>q = 2</Tag>
      <Mk x={1240} y={298} ok start={at(scene, 5, 0.85)} out={rowsB} />
      <Tag x={1330} y={290} start={at(scene, 5, 0.2)} out={rowsB} color={ORG} size={52}>q = −3</Tag>
      <Mk x={1630} y={298} ok={false} start={at(scene, 5, 0.6)} out={rowsB} />
      <div style={{ position: 'absolute', left: 1330, top: 380, opacity: g(5, 0.6) * (1 - g(7, 0)), whiteSpace: 'nowrap' }}>
        <Tex tex={`\\color{#ef4343}${tR('r')}^{10} \\ge 0`} size={56} />
      </div>
      <Eq x={1010} y={480} start={at(scene, 6, 0.62)} out={rowsB} size={72} tex={`70 + 80 = ${tS('150')}`} />
      <Eq x={1010} y={200} start={at(scene, 7, 0.2)} out={rowsC} size={52} tex={`\\color{#ef4343}10(1 - 3 + 9 - 27) = -200`} />
      <Eq x={1010} y={310} start={at(scene, 7, 0.55)} out={rowsC} size={56} tex={`1 - 3 + 9 = 7\\ \\checkmark`} />
      <Say x={1010} y={420} w={900} start={at(scene, 7, 0.75)} out={rowsC} size={46} color={C.red} weight={800}>可是 q 不能是负数</Say>
      <Eq x={1010} y={200} start={at(scene, 8, 0.5)} out={rowsD} size={56} tex={`150 + 160 = 310`} />
      <Eq x={1010} y={200} start={at(scene, 9, 0.4)} size={52} tex={`\\color{#ef4343}70 + 10${tQ()}^4 = 70 + 160 = 230`} />
      <div style={{ transform: `scale(${popC})`, transformOrigin: '1480px 740px', position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <Chips x={900} y={700} items={chips} tags={{ 1: { text: '只算第四组', start: at(scene, 8, 0.25) }, 3: { text: '多跳了一次', start: at(scene, 9, 0.5) } }} />
      </div>
      <Chime at={at(scene, 6, 0.97)} />
      <Confetti x={1480} y={760} start={hit + 2} seed={3} />
    </>
  );
};
void [VIO, tA, tN];
