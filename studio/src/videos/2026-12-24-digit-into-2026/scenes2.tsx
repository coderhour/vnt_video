import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chip, GRN, Label, Mk, Pieces, RED, SUC, VIO, AMB, tG, tV } from '../2026-11-15-abcabc-div-88/parts';
import { CHIME, ChoiceRow, Ph, QuestionCard, Rows, Slots, Strip, TICK, Z, baseCells, cellsOf, x0 } from './parts';

const B4 = baseCells('2026');

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = Z(scene, 1, 0), e = Z(scene, 4, 0);
  const steps = [0, 1, 2, 3, 4, 5];
  const stepT = (d: number) => Z(scene, 3, 0.05 + 0.15 * d);
  const hit = Z(scene, 3, 0.85);
  const T4 = [
    { l: 'spot 1', lo: '2', st: '+1', dg: '9', ok: true },
    { l: 'spot 2', lo: '6', st: '-1', dg: '6', ok: true },
    { l: 'spot 4', lo: '10', st: '-1', dg: '', ok: false },
    { l: 'spot 5', lo: '9', st: '+1', dg: '2', ok: true },
  ];
  return (
    <>
      <Ph a={0} b={e}>
        <Strip x={x0(5) + 40} y={100} cells={cellsOf('2026', 2, '0')} />
        <Chip x={960} w={900} y={300} start={Z(scene, 0, 0.55)} end={Z(scene, 1, 0)} color={AMB} size={52}>zero in the new place first</Chip>
        <Pieces x={960} w={1700} y={290} size={64} pieces={[{ tex: '20026\\ \\text{leaves}\\ 6', t: Z(scene, 1, 0.45), box: AMB }]} />
        <Pieces x={960} w={1700} y={400} size={60} pieces={[{ tex: '+100 = 99 + 1', t: Z(scene, 2, 0.45) }]} />
        <Chip x={960} w={900} y={500} start={Z(scene, 2, 0.8)} color={GRN} size={50}>99 is a multiple of 11: leftover +1</Chip>
        {steps.map((d) => (
          <div key={d} style={{ position: 'absolute', left: 300 + d * 215, top: 620, width: 200, whiteSpace: 'nowrap', opacity: ease(f, stepT(d), 8), textAlign: 'center' }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>digit {d}</div>
            <div style={{ fontSize: 60, fontWeight: 900, color: d === 5 ? SUC : C.ink, border: `5px solid ${d === 5 && f >= hit ? SUC : 'transparent'}`, borderRadius: 16 }}>{d === 5 ? '11' : 6 + d}</div>
          </div>
        ))}
        <Pieces x={1450} y={110} size={60} pieces={[{ tex: '20526', t: hit, box: GRN }]} end={Z(scene, 4, 0)} />
      </Ph>
      <Ph a={e}>
        {T4.map((r, i) => (
          <div key={i} style={{ position: 'absolute', left: 230, top: 150 + i * 120, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 36, fontSize: 52, fontWeight: 800, opacity: ease(f, Z(scene, 4, 0.1 + 0.2 * i), 10) }}>
            <span style={{ color: C.muted, width: 150 }}>{r.l}</span>
            <span style={{ width: 330 }}>leftover <b>{r.lo}</b></span>
            <span style={{ width: 260, color: r.st === '+1' ? GRN : VIO, fontWeight: 900 }}>{r.st} a step</span>
            <span style={{ width: 260, fontWeight: 900, color: r.ok ? SUC : RED }}>{r.ok ? `digit ${r.dg}` : 'needs 10'}</span>
          </div>
        ))}
        <Mk x={1380} y={150} ok start={Z(scene, 4, 0.6)} />
        <Mk x={1380} y={270} ok start={Z(scene, 4, 0.7)} />
        <Mk x={1380} y={390} ok={false} start={Z(scene, 4, 0.8)} />
        <Mk x={1380} y={510} ok start={Z(scene, 4, 0.9)} />
        <Chip x={960} w={1500} y={650} start={Z(scene, 5, 0.45)} color={AMB} size={50}>forgot the team rule? You can still divide</Chip>
      </Ph>
    </>
  );
};

// ============================================================ traps
const CY = [110, 280, 450, 620];
const Card: React.FC<{ i: number; letter: string; v: number; start: number }> = ({ i, letter, v, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: 150, top: CY[i], width: 1620, height: 150, boxSizing: 'border-box', background: C.card, border: `4px solid ${C.line}`, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: o, display: 'flex', alignItems: 'center', paddingLeft: 36, fontSize: 64, fontWeight: 900, color: RED }}>
      <span style={{ color: C.muted, fontSize: 46, marginRight: 14 }}>{letter}</span>{v}
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const cy = (i: number) => CY[i] + 38;
  return (
    <>
      <Card i={1} letter="B" v={3} start={Z(scene, 0, 0.05)} />
      <Chip x={420} y={cy(1)} start={Z(scene, 0, 0.45)} color={RED} size={48}>front left out</Chip>
      <Chip x={800} y={cy(1)} start={Z(scene, 0, 0.75)} color={GRN} size={48}>92026 works</Chip>
      <Card i={0} letter="A" v={2} start={Z(scene, 1, 0.05)} />
      <Chip x={420} y={cy(0)} start={Z(scene, 1, 0.5)} color={RED} size={48}>only ties</Chip>
      <Chip x={700} y={cy(0)} start={Z(scene, 1, 0.7)} color={VIO} size={48}>26026</Chip>
      <Chip x={910} y={cy(0)} start={Z(scene, 1, 0.85)} color={VIO} size={48}>20262</Chip>
      <Label x={1130} y={cy(0) + 4} size={48} color={GRN} start={Z(scene, 2, 0.35)}>lead 11:</Label>
      <Chip x={1340} y={cy(0)} start={Z(scene, 2, 0.5)} color={GRN} size={48}>92026</Chip>
      <Chip x={1550} y={cy(0)} start={Z(scene, 2, 0.8)} color={GRN} size={48}>20526</Chip>
      <Card i={2} letter="D" v={5} start={Z(scene, 3, 0.05)} />
      <Chip x={420} y={cy(2)} start={Z(scene, 3, 0.45)} color={RED} size={48}>a digit in every place</Chip>
      <Chip x={1000} y={cy(2)} start={Z(scene, 3, 0.8)} color={RED} size={48}>spot 4: none</Chip>
      <Card i={3} letter="E" v={8} start={Z(scene, 4, 0.05)} />
      <Chip x={420} y={cy(3)} start={Z(scene, 4, 0.5)} color={RED} size={48}>lead moves 9 at most</Chip>
      <Chip x={1000} y={cy(3)} start={Z(scene, 5, 0.2)} color={RED} size={48}>11 apart</Chip>
      <Chip x={1270} y={cy(3)} start={Z(scene, 5, 0.55)} color={GRN} size={48}>one digit a place</Chip>
    </>
  );
};

// ============================================================ variant
const B3 = baseCells('486');
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Strip x={x0(3)} y={250} cells={B3} />
    <Slots y={250} n={3} start={(k) => Z(scene, 0, 0.5 + 0.1 * k)} />
    <Chip x={960} w={700} y={560} start={Z(scene, 1, 0.3)} color={GRN} size={60}><Tex tex="\div 11\ ?" size={60} color={GRN} /></Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={90} w={1180} size={44} variant />
    <Strip x={170} y={420} cells={B3} s={0.85} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sx = x0(4) + 140 - 140;
  const ph = [Z(scene, 0, 0), Z(scene, 1, 0), Z(scene, 2, 0), Z(scene, 4, 0)];
  const rows = [
    { label: 'spot 1', num: '2486', start: Z(scene, 0, 0.7) },
    { label: 'spot 2', num: '4686', start: Z(scene, 1, 0.7) },
    { label: 'spot 3', bad: true, start: Z(scene, 3, 0.7) },
    { label: 'spot 4', num: '4862', start: Z(scene, 4, 0.35) },
  ];
  return (
    <>
      <Rows items={rows} />
      <Ph a={ph[0]} b={ph[1]}>
        <Strip x={sx + 220} y={110} cells={cellsOf('486', 0, '2', true)} />
        <Pieces x={700} y={340} size={64} pieces={[{ tex: tG('2 + 8 = 10'), t: Z(scene, 0, 0.55) }]} />
        <Pieces x={700} y={440} size={64} pieces={[{ tex: tV('4 + 6 = 10'), t: Z(scene, 0, 0.8) }]} />
      </Ph>
      <Ph a={ph[1]} b={ph[2]}>
        <Strip x={sx + 220} y={110} cells={cellsOf('486', 1, '6', true)} />
        <Pieces x={700} y={340} size={64} pieces={[{ tex: tG('4 + 8 = 12'), t: Z(scene, 1, 0.55) }]} />
        <Pieces x={700} y={440} size={64} pieces={[{ tex: tV('6 + 6 = 12'), t: Z(scene, 1, 0.8) }]} />
      </Ph>
      <Ph a={ph[2]} b={ph[3]}>
        <Strip x={sx + 220} y={110} cells={cellsOf('486', 2, '?', true)} />
        <Pieces x={700} y={340} size={64} pieces={[{ tex: tV('8 + 6 = 14'), t: Z(scene, 2, 0.4) }]} />
        <Pieces x={700} y={440} size={64} pieces={[{ tex: tG('4 + {?}'), t: Z(scene, 2, 0.85) }]} />
        <Pieces x={700} y={560} size={64} pieces={[{ tex: '\\text{lead} = 1 \\text{ to } 10', t: Z(scene, 3, 0.2) }]} />
        <Chip x={700} y={680} start={Z(scene, 3, 0.45)} color={RED} size={48}>no tie, no 11</Chip>
        <Mk x={1130} y={685} ok={false} start={Z(scene, 3, 0.7)} />
      </Ph>
      <Ph a={ph[3]}>
        <Strip x={sx + 220} y={110} cells={cellsOf('486', 3, f >= Z(scene, 4, 0.13) ? '2' : '?', true)} />
        <Pieces x={700} y={340} size={64} pieces={[{ tex: tG('4 + 6 = 10'), t: Z(scene, 4, 0.2) }]} />
        <Pieces x={700} y={440} size={64} pieces={[{ tex: tV('8 + {?}'), t: Z(scene, 4, 0.35) }]} />
        <Pieces x={700} y={560} size={64} pieces={[{ tex: '10 = 8 + 2', t: Z(scene, 4, 0.45), box: GRN }]} />
      </Ph>
      <Answer x={1700} y={420} value="3" start={Z(scene, 5, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Strip x={x0(4)} y={170} cells={B4} />
    <Slots y={170} n={4} start={(k) => Z(scene, 0, 0.25 + 0.12 * k)} numStart={Z(scene, 0, 0.2)} color
      marks={(k) => <Mk x={0} y={0} ok={k !== 3} start={Z(scene, 1, 0.2 + 0.15 * k)} size={56} />} />
    <Label x={960} w={1600} align="center" y={600} size={56} color={C.ink} start={Z(scene, 1, 0.75)}>{'each spot gets its own test'}</Label>
    <SignOff start={Z(scene, 2, 0.1)} text="See you next time!" />
  </>
);
