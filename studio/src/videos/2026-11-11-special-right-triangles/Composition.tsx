import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  A_P, A_Q, B_S, B_T, E1, E2, E3, E3_F, E3_RHO, FigA, FigB, FigH, P1, P2, RATIO30, RATIO45, TexS, kH, kL, kV, S3, T2at,
} from './figs';
import { AMB, CHIME, Chime, Eq, GRN, Lbl, Mk, Pg, Say, Seg, SLUG, Tag, TICK, TokRow, VIO, pulse, view, win, type Tok } from './parts';

export { SLUG };

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const RED = '#ef4343';

// ---------- fixed views ----------
const MA = view(230, 570, 100); // figure A (left)
const MB = view(1130, 570, 100); // figure B (right)

// ---------- small helpers ----------
const AnswerBox: React.FC<{ x: number; y: number; w: number; tex: string; size: number; start: number }> = ({ x, y, w, tex, size, start }) => {
  const f = useCurrentFrame();
  const rp = pop(f, start, 30);
  if (rp <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', transform: `scale(${0.5 + 0.5 * rp})`, opacity: Math.min(1, rp * 1.5), background: C.card, borderRadius: 36, padding: '22px 0', boxShadow: `0 0 0 8px ${C.green}, 0 24px 80px rgba(33,196,93,0.35)` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

type TC = { tex: string; start: number; wrong?: number; right?: number; dim?: number };
/** Answer chips on a grid (any number of columns), each with an optional small tag. */
const TChips: React.FC<{ x: number; y: number; items: TC[]; cols?: number; w?: number; h?: number; gx?: number; gy?: number; out?: number; tags?: Record<number, { text: string; start: number }>; tagRight?: boolean }> = ({
  x, y, items, cols = 5, w = 300, h = 84, gx = 22, gy = 18, out, tags, tagRight,
}) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  return (
    <div style={{ opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#8a91a0' : C.ink;
        const col = i % cols;
        const row = Math.floor(i / cols);
        const px = x + col * (w + gx);
        const py = y + row * (h + gy);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: px, top: py, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
              <span style={{ opacity: 0.6, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
              <Tex tex={c.tex} size={48} />
            </div>
            {tags?.[i] && (
              <div style={{ position: 'absolute', left: tagRight ? px + w + 24 : px, top: tagRight ? py + h / 2 - 22 : py + h + 8, width: tagRight ? 520 : w, textAlign: tagRight ? 'left' : 'center', fontSize: 36, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, tags[i].start, 8) * fo }}>
                {tags[i].text}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; children: React.ReactNode }> = ({ x = 880, y = 140, w = 960, size = 50, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 38px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
const T = (s: string, size = 48) => <Tex tex={s} size={size} />;

const Pause: React.FC<{ scene: Scene; fig: React.ReactNode; chips: React.ReactNode; q: string; qx?: number; qy?: number; qw?: number; cx?: number; cy?: number }> = ({ scene, fig, chips, q, qx = 150, qy = 120, qw = 1000, cx = 1400, cy = 430 }) => (
  <>
    <Stage>{fig}</Stage>
    <Say x={qx} y={qy} start={0} size={52} weight={900} w={qw}>{q}</Say>
    {chips}
    <Countdown scene={scene} seconds={5} x={cx} y={cy} tick={TICK} />
  </>
);

// =====================================================================================
// Intro
// =====================================================================================
const MH = view(710, 720, 100);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const sqO = 1 - F(f, t(1, 0), 10);
  const titleS = t(1, 0.02);
  const icons = F(f, t(1, 0.4));
  const mI1 = view(700, 740, 60);
  const mI2 = view(1090, 740, 60);
  return (
    <>
      <div style={{ opacity: sqO }}>
        <Stage>
          <FigH m={MH} diag={F(f, t(0, 0.33), 14)} q10={F(f, t(0, 0.45), 8)} x10={F(f, t(0, 0.58), 6)} path={F(f, t(0, 0.72), 14)} pulse={pulse(f, t(0, 0.86), t(0, 0.97))} />
        </Stage>
        <Eq x={190} y={330} start={t(0, 0.72)} tex={'{\\color{#ef4343}5 + 5 = 10}'} size={64} />
      </div>
      <Say x={960} y={230} start={titleS} w={1700} size={112} weight={900} align="center">
        Special <span style={{ color: VIO }}>Right</span> Triangles
      </Say>
      <div style={{ opacity: icons }}>
        <Stage>
          <FigA m={mI1} />
          <FigB m={mI2} />
        </Stage>
      </div>
    </>
  );
};

// =====================================================================================
// Names
// =====================================================================================
const Names45: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigA m={MA} tri={F(f, 0, 30)} angs={F(f, at(scene, 0, 0.45))} rm={F(f, at(scene, 0, 0.8))} legs={F(f, at(scene, 1, 0.3))} hyp={F(f, at(scene, 2, 0.15))} />
      </Stage>
      <Eq x={232} y={655} start={at(scene, 2, 0.55)} tex={RATIO45} size={80} />
    </>
  );
};

const Names30: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigA m={MA} angs={1} legs={1} hyp={1} />
        <FigB m={MB} tri={F(f, 0, 30)} angs={F(f, at(scene, 0, 0.5))} rm={F(f, at(scene, 0, 0.8))} short={F(f, at(scene, 1, 0.3))} arrow={F(f, at(scene, 1, 0.55))} hyp={F(f, at(scene, 2, 0.1))} long={F(f, at(scene, 2, 0.58))} />
      </Stage>
      <Eq x={232} y={655} start={0} tex={RATIO45} size={80} />
      <Eq x={1010} y={655} start={at(scene, 3, 0.3)} tex={RATIO30} size={80} />
      <Tag x={1290} y={772} start={at(scene, 3, 0.78)} color={C.primary} size={40}>longest</Tag>
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mA = view(200, 560, 80);
  const mB = view(740, 560, 80);
  const g1 = pulse(f, at(scene, 0, 0.55), at(scene, 0, 0.7));
  const g2 = pulse(f, at(scene, 0, 0.7), at(scene, 0, 0.85));
  const g3 = pulse(f, at(scene, 0, 0.85), at(scene, 0, 1.0) + 6);
  const rowsOut = at(scene, 1, 0);
  const row1: Tok[] = [
    { tex: `${kV('1')}^2 + (${kL('\\sqrt3')})^2`, show: F(f, at(scene, 1, 0.1), 10) },
    { tex: '= 1 + 3', show: F(f, at(scene, 1, 0.42), 10) },
    { tex: '= 4', show: F(f, at(scene, 1, 0.58), 10) },
  ];
  return (
    <>
      <Stage>
        <FigA m={mA} angs={1} legs={1} hyp={1} fs={52} />
        <FigB m={mB} angs={1} short={1} hyp={1} long={1} fs={52}>
          <Seg a={mB([2, 0])} b={mB([0, 2 * S3])} color={GRN} w={28} o={0.35 * g1} />
          <Seg a={mB([0, 0])} b={mB([0, 2 * S3])} color={AMB} w={28} o={0.35 * g2} />
          <Seg a={mB([0, 0])} b={mB([2, 0])} color={VIO} w={28} o={0.35 * g3} />
        </FigB>
      </Stage>
      <Tag x={120} y={125} start={at(scene, 0, 0.08)} color={VIO} size={44}>only these exact angles</Tag>
      <Eq x={1020} y={230} start={at(scene, 0, 0.55)} out={rowsOut} tex={`90^\\circ \\to ${kH('2x')}`} size={68} />
      <Eq x={1020} y={340} start={at(scene, 0, 0.7)} out={rowsOut} tex={`60^\\circ \\to ${kL('x\\sqrt3')}`} size={68} />
      <Eq x={1020} y={450} start={at(scene, 0, 0.85)} out={rowsOut} tex={`30^\\circ \\to ${kV('x')}`} size={68} />
      <div style={{ opacity: 1 - 0 }}>
        <TokRow x={1020} y={250} toks={row1.map((t) => ({ ...t, show: (t.show ?? 1) * F(f, rowsOut + 2, 6) }))} size={64} />
      </div>
      <Eq x={1020} y={380} start={at(scene, 1, 0.75)} tex={`(${kH('2')})^2 = 4`} size={64} />
      <Mk x={1330} y={398} ok start={at(scene, 1, 0.92)} />
    </>
  );
};

// =====================================================================================
// Proof 1: half a square
// =====================================================================================
const M1 = view(300, 740, 100);
const PX1 = 1050;
const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const tf = t(2, 0.42);
  const fold = F(f, tf, 35) - F(f, tf + 52, 35);
  const match = pulse(f, tf + 30, tf + 54);
  const rm4 = F(f, t(1, 0.82)) * (1 - F(f, t(4, 0), 8)) * (1 - Math.min(1, fold * 5));
  const slide = F(f, t(4, 0.04), 35);
  const arcs4 = F(f, t(3, 0.15)) * (1 - F(f, t(4, 0), 8));
  const hyp = F(f, t(4, 0.62));
  const fade = 1 - 0.85 * F(f, t(7, 0), 12);
  const icons = win(f, t(0, 0.45), t(1, 0));
  const rowsOut = t(7, 0);
  const mI = view(1500, 200, 1);
  void mI;
  return (
    <>
      <div style={{ opacity: icons }}>
        <Stage>
          <rect x={1300} y={150} width={200} height={200} fill={C.card} stroke={C.ink} strokeWidth={8} />
          <line x1={1300} y1={150} x2={1500} y2={350} stroke={C.muted} strokeWidth={8} strokeDasharray="16 12" />
          <polygon points="1580,350 1840,350 1710,125" fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <line x1={1710} y1={125} x2={1710} y2={350} stroke={C.muted} strokeWidth={8} strokeDasharray="16 12" />
        </Stage>
      </div>
      <Stage>
        <g opacity={fade}>
          <P1
            m={M1}
            sq={F(f, t(1, 0.3), 30)}
            lab={F(f, t(1, 0.72))}
            rm4={rm4}
            rm1={F(f, t(4, 0.05))}
            diag={F(f, t(2, 0.05))}
            cut={F(f, t(2, 0.3), 10)}
            fold={fold}
            match={match}
            slide={slide}
            ghost={1 - 0.7 * slide}
            arcs4={arcs4}
            arcs2={F(f, t(4, 0.3))}
            legs={F(f, t(4, 0.3))}
            hyp={hyp}
            dLab={hyp}
            rootLab={F(f, t(6, 0.58))}
          />
        </g>
        {f >= t(7, 0) - 4 && (
          <g opacity={F(f, t(7, 0.0), 12)}>
            <FigH m={view(1350, 720, 80)} diag={1} rootLab={F(f, t(7, 0.5))} fs={52} />
          </g>
        )}
      </Stage>
      <Eq x={PX1} y={300} start={t(3, 0.6)} out={t(4, 0)} tex="45^\circ + 45^\circ = 90^\circ" size={60} />
      <Eq x={PX1} y={300} start={t(5, 0.3)} out={rowsOut} tex={`${kV('x')}^2 + ${kV('x')}^2 = ${kH('d')}^2`} size={64} />
      <Eq x={PX1} y={400} start={t(6, 0.15)} out={rowsOut} tex={`${kH('d')}^2 = 2${kV('x')}^2`} size={64} />
      <Eq x={PX1} y={500} start={t(6, 0.55)} out={rowsOut} tex={`${kH('d')} = ${kH('x\\sqrt2')}`} size={64} />
      <Eq x={1100} y={170} start={t(7, 0.1)} tex={'\\text{diagonal} = \\text{side}\\times\\sqrt2'} size={58} />
    </>
  );
};

// =====================================================================================
// Proof 2: half an equilateral triangle
// =====================================================================================
const M2 = view(500, 700, 100);
const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const rowsOut = t(6, 0);
  const finalOut = t(9, 0);
  const mainO = 1 - F(f, finalOut, 10);
  const hText = f > t(8, 0.6) ? 'x\\sqrt3' : 'h';
  const algX = 1000;
  const mini = F(f, t(9, 0.05), 6);
  const p1 = pop(f, t(9, 0.08), 30);
  const p2 = pop(f, t(9, 0.28), 30);
  const sc = (cx: number, cy: number, s: number) => `translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`;
  const mM1 = view(250, 590, 70);
  const mM2 = view(1290, 590, 70);
  return (
    <>
      <div style={{ opacity: mainO }}>
        <Stage>
          <P2
            m={M2}
            tri={F(f, 0, 30)}
            sides={F(f, t(0, 0.5))}
            arcs60={F(f, t(1, 0.35))}
            hDash={F(f, t(2, 0.15))}
            hSolid={F(f, t(2, 0.6))}
            rmR={F(f, t(2, 0.8))}
            rmL={F(f, t(4, 0.0))}
            tints={F(f, t(3, 0.0), 12)}
            pulseHyp={pulse(f, t(3, 0.25), t(3, 0.45))}
            pulseH={pulse(f, t(3, 0.45), t(3, 0.62))}
            split={F(f, t(3, 0.72))}
            ang30={F(f, t(4, 0.5))}
            leftO={1 - 0.75 * F(f, t(5, 0.0), 14)}
            angO={1 - F(f, t(6, 0.0), 10)}
            hLab={F(f, t(6, 0.2))}
            hText={hText}
          />
        </Stage>
        <Eq x={algX} y={200} start={t(1, 0.6)} out={rowsOut} tex="180^\circ \div 3 = 60^\circ" size={62} />
        <Eq x={algX} y={300} start={t(4, 0.55)} out={rowsOut} tex="180^\circ - 60^\circ - 90^\circ = 30^\circ" size={62} />
        <Tag x={algX} y={410} start={t(5, 0.1)} out={rowsOut} color={VIO} size={46}>30-60-90</Tag>
        <Eq x={algX} y={500} start={t(5, 0.55)} out={rowsOut} bg tex={`${kH('2x')} \\to ${kV('x')}\\quad\\text{half!}`} size={60} />
        <Eq x={algX} y={200} start={t(6, 0.5)} tex={`${kV('x')}^2 + ${kL('h')}^2 = (${kH('2x')})^2`} size={62} />
        <Eq x={algX} y={295} start={t(7, 0.15)} tex={`(${kH('2x')})^2 = 4${kV('x')}^2`} size={62} />
        <Eq x={algX} y={390} start={t(7, 0.55)} tex={`${kL('h')}^2 = 4${kV('x')}^2 - ${kV('x')}^2`} size={62} />
        <Eq x={algX} y={485} start={t(8, 0.2)} tex={`${kL('h')}^2 = 3${kV('x')}^2`} size={62} />
        <Eq x={algX} y={580} start={t(8, 0.6)} tex={`${kL('h')} = ${kL('x\\sqrt3')}`} size={62} />
      </div>
      {mini > 0.01 && (
        <div style={{ opacity: mini }}>
          <Stage>
            <g transform={sc(380, 380, Math.min(1.08, 0.7 + 0.38 * p1))}>
              <P1 m={mM1} cut={1} slide={1} ghost={0.3} lab={1} legs={1} hyp={1} rootLab={1} rm1={1} fs={44} />
            </g>
            <g transform={sc(1290, 400, Math.min(1.08, 0.7 + 0.38 * p2))}>
              <P2 m={mM2} tints={1} sides={1} split={1} hSolid={1} rmR={1} rmL={1} hLab={1} hText="x\sqrt3" hLabX={-0.8} angO={0} fs={44} />
            </g>
          </Stage>
          <Say x={175} y={745} start={t(9, 0.1)} w={700} size={46} weight={900} color={C.muted}>half a square</Say>
          <Say x={1000} y={745} start={t(9, 0.3)} w={900} size={46} weight={900} color={C.muted}>half an equilateral triangle</Say>
          <Eq x={175} y={655} start={t(9, 0.45)} tex={RATIO45} size={72} />
          <Eq x={1060} y={655} start={t(9, 0.6)} tex={RATIO30} size={72} />
        </div>
      )}
      <Chime at={t(9, 0.92)} />
    </>
  );
};

// =====================================================================================
// Example 1: two in one
// =====================================================================================
const ME1 = view(560, 690, 52);
const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <Stage>
        <E1 m={ME1} tri={F(f, 0, 30)} angs={F(f, t(0, 0.5))} height={F(f, t(1, 0.15))} dl={F(f, t(1, 0.45))} brace={F(f, t(1, 0.72))} />
      </Stage>
      <QCard x={100} y={120} w={1720} size={48}>
        In triangle {T('ABC')}, <Mark on={t(0, 0.45)}>{T('\\angle B = 45^\\circ')}</Mark> and <Mark on={t(0, 0.75)}>{T('\\angle C = 30^\\circ')}</Mark>. The <Mark on={t(1, 0.1)}>height from A is {T('6')}</Mark> and meets {T('BC')} at {T('D')}. <Mark on={t(1, 0.68)}>How long is {T('BC')}?</Mark>
      </QCard>
    </>
  );
};

const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const rev = t(4, 0.5);
  return (
    <>
      <Stage>
        <E1
          m={ME1}
          bsw={F(f, t(4, 0.5))}
          angs={1}
          height={1}
          dl={1}
          brace={1}
          tintABD={F(f, t(0, 0.3))}
          rmD={F(f, t(0, 0.6))}
          arcA1={F(f, t(1, 0.15))}
          bd={F(f, t(1, 0.7))}
          hyps={F(f, t(1, 0.75))}
          tintACD={F(f, t(2, 0.1))}
          arcA2={F(f, t(2, 0.6))}
          dc={F(f, t(3, 0.55))}
          hypsC={F(f, t(3, 0.75))}
        />
      </Stage>
      <Tag x={1230} y={150} start={t(1, 0.3)} out={t(2, 0)} color={VIO} size={46}>45-45-90</Tag>
      <Tag x={1230} y={150} start={t(2, 0.6)} color={AMB} size={46}>30-60-90</Tag>
      <Eq x={1230} y={250} start={t(3, 0.15)} tex={`${kV('x')} = 6`} size={64} />
      <Eq x={1230} y={350} start={t(3, 0.55)} tex={`${kL('x\\sqrt3')} = ${kL('6\\sqrt3')}`} size={64} />
      <AnswerBox x={1200} y={480} w={640} tex="BC = 6 + 6\sqrt3" size={70} start={rev} />
      <Confetti x={1500} y={560} start={rev + 4} seed={7} />
      <Chime at={t(4, 1)} />
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

// =====================================================================================
// Example 2: the hidden height
// =====================================================================================
const ME2 = view(150, 610, 130);
const CH2 = ['2\\sqrt3-2', '4\\sqrt3-4', '8\\sqrt3-8', '4\\sqrt3+4', '8\\sqrt3+8'];
const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const starts = [t(2, 0.22), t(2, 0.5), t(2, 0.8), t(3, 0.25), t(3, 0.7)];
  return (
    <>
      <Stage>
        <E2 m={ME2} tri={F(f, 0, 30)} a30={F(f, t(0, 0.6))} b135={F(f, t(1, 0.3))} bc4={F(f, t(1, 0.3))} />
      </Stage>
      <QCard>
        In triangle {T('ABC')}, <Mark on={t(0, 0.6)}>{T('\\angle A = 30^\\circ')}</Mark>, <Mark on={t(1, 0.25)}>{T('\\angle B = 135^\\circ')}</Mark>, and <Mark on={t(1, 0.4)}>{T('BC = 4')}</Mark>. <Mark on={t(1, 0.72)}>What is the area</Mark> of triangle {T('ABC')}?
      </QCard>
      <TChips x={150} y={700} items={CH2.map((tex, i) => ({ tex, start: starts[i] }))} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="What is the area of triangle ABC?" fig={<E2 m={ME2} a30={1} b135={1} bc4={1} />} chips={<TChips x={150} y={700} items={CH2.map((tex) => ({ tex, start: 0 }))} />} />
);

const SolveRows: React.FC<{ x: number; rows: [string, number, number?][]; size?: number; y0?: number; dy?: number }> = ({ x, rows, size = 58, y0 = 200, dy = 90 }) => (
  <>
    {rows.map(([tex, start, out], i) => (
      <Eq key={i} x={x} y={y0 + i * dy} start={start} out={out} tex={tex} size={size} />
    ))}
  </>
);

const Ex2Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const o3 = t(3, 0);
  return (
    <>
      <Stage>
        <E2
          m={ME2}
          a30={1}
          bc4={1}
          b135={1}
          ext={F(f, t(0, 0.15))}
          ch={F(f, t(0, 0.55))}
          chSolid={F(f, t(2, 0.3))}
          arcCBH={F(f, t(1, 0.1))}
          cbhText={f >= t(2, 0.1) ? '45°' : undefined}
          tintCBH={F(f, t(2, 0.45))}
          chLab={F(f, t(4, 0.3))}
        />
      </Stage>
      <Eq x={1000} y={200} start={t(1, 0.5)} out={o3} tex="135^\circ + \angle CBH = 180^\circ" size={58} />
      <Eq x={1000} y={290} start={t(2, 0.15)} out={o3} tex="\angle CBH = 45^\circ" size={58} />
      <Tag x={1000} y={390} start={t(2, 0.5)} out={o3} color={VIO} size={44}>45-45-90</Tag>
      <Eq x={1000} y={190} start={t(3, 0.0)} tex={`${kH('x\\sqrt2')} = 4`} size={58} />
      <Eq x={1000} y={290} start={t(3, 0.28)} tex={`${kV('x')} = \\dfrac{4}{\\sqrt2}`} size={58} />
      <Eq x={1000} y={440} start={t(3, 0.55)} tex={`= \\dfrac{4}{\\sqrt2}\\cdot\\dfrac{\\sqrt2}{\\sqrt2}`} size={58} />
      <Eq x={1000} y={640} start={t(3, 0.82)} tex={`= ${kV('2\\sqrt2')}`} size={58} />
    </>
  );
};

const Ex2Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const o3 = t(3, 0);
  const o7 = t(7, 0);
  const X = 1000;
  const mA = view(1000, 312, 30);
  const mB = view(1215 - 2.071 * 30, 312, 30);
  const mC = view(1420, 312, 30);
  const poly = (m: (p: Pt) => Pt, pts: Pt[], fill: string) => <Pg p={pts} m={m} fill={fill} fo={1} stroke={C.ink} w={3} />;
  const A: Pt = [0, 0];
  const B: Pt = [2 * Math.sqrt(6) - 2 * Math.SQRT2, 0];
  const H: Pt = [2 * Math.sqrt(6), 0];
  const Cc: Pt = [2 * Math.sqrt(6), 2 * Math.SQRT2];
  const miniO = F(f, t(3, 0.45)) * (1 - F(f, o7, 10));
  const ahText = f > t(2, 0.8) ? '2\\sqrt6' : '?';
  const rev = t(7, 0.55);
  const chipsStart = t(7, 0.35);
  const chips: TC[] = CH2.map((tex, i) => ({
    tex,
    start: chipsStart,
    right: i === 1 ? rev : undefined,
    dim: i === 2 ? t(8, 0.35) : i === 3 ? t(9, 0.35) : i === 4 ? t(10, 0.35) : i === 0 ? t(11, 0.3) : undefined,
  }));
  return (
    <>
      <Stage>
        <E2
          m={ME2}
          a30={1}
          bc4={1}
          ext={1}
          ch={1}
          chSolid={1}
          tintCBH={1}
          tintACH={F(f, t(0, 0.2))}
          chLab={1}
          chShort={F(f, t(1, 0.1))}
          ahLab={F(f, t(1, 0.55))}
          ahText={ahText}
        />
        <g opacity={miniO}>
          {poly(mA, [A, H, Cc], '#fdecc8')}
          {poly(mB, [B, H, Cc], '#e6e1ff')}
          {poly(mC, [A, B, Cc], C.card)}
          <text x={1175} y={274} fontSize={56} fontWeight={900} textAnchor="middle" fill={C.ink}>−</text>
          <text x={1366} y={274} fontSize={56} fontWeight={900} textAnchor="middle" fill={C.ink}>=</text>
        </g>
      </Stage>
      <Eq x={X} y={200} start={t(1, 0.4)} out={o3} tex={`${kL('AH')} = \\sqrt3 \\times ${kV('CH')}`} size={58} />
      <Eq x={X} y={290} start={t(2, 0.1)} out={o3} tex={`${kV('2\\sqrt2')} \\times \\sqrt3 = ${kL('2\\sqrt6')}`} size={58} />
      <Eq x={X} y={140} start={t(3, 0.3)} out={o7} tex="[ABC] = [ACH] - [BCH]" size={56} />
      <Eq x={X} y={320} start={t(4, 0.1)} out={o7} tex={`[ACH] = \\dfrac12\\cdot ${kL('2\\sqrt6')}\\cdot ${kV('2\\sqrt2')}`} size={54} />
      <Eq x={X} y={460} start={t(5, 0.2)} out={o7} tex="= 2\sqrt{12}" size={54} />
      <Eq x={X} y={540} start={t(5, 0.6)} out={o7} tex="= 2\cdot 2\sqrt3 = 4\sqrt3" size={54} />
      <TokRow
        x={X}
        y={630}
        out={o7}
        size={54}
        toks={[
          { tex: `[BCH] = \\dfrac12\\cdot ${kV('2\\sqrt2')}\\cdot ${kV('2\\sqrt2')}`, show: F(f, t(6, 0.1), 10) },
          { tex: '= 4', show: F(f, t(6, 0.8), 10) },
        ]}
      />
      <Eq x={X} y={160} start={rev} tex="[ABC] = 4\sqrt3 - 4" size={72} color={C.green} />
      <TChips
        x={X}
        y={290}
        cols={1}
        w={330}
        h={84}
        gy={12}
        items={chips}
        tagRight
        tags={{
          2: { text: 'forgot the ½', start: t(8, 0.35) },
          3: { text: 'added, not subtracted', start: t(9, 0.35) },
          4: { text: 'both slips', start: t(10, 0.35) },
        }}
      />
      <div style={{ position: 'absolute', left: X + 354, top: 290 + 12, opacity: F(f, t(11, 0.3)) }}>
        <div style={{ background: '#fdeaea', border: `4px solid ${C.red}`, borderRadius: 22, padding: '10px 24px', whiteSpace: 'nowrap' }}>
          <Tex tex="CH = BH = 4 \div 2 = 2" size={38} color={C.red} />
          <span style={{ fontSize: 34, fontWeight: 900, color: C.red, marginLeft: 12 }}>✗</span>
        </div>
        <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, marginTop: 8 }}>that's the 30-60-90 rule</div>
      </div>
      <Confetti x={1300} y={420} start={rev + 4} seed={9} />
      <Chime at={t(7, 0.93)} />
    </>
  );
};

// =====================================================================================
// Example 3: crossed rectangles
// =====================================================================================
const ME3 = view(400, 480, 54);
const CH3 = ['56-\\dfrac{32\\sqrt3}{3}', '56-8\\sqrt3', '56-\\dfrac{16\\sqrt3}{3}', '56-4\\sqrt3', '56-\\dfrac{8\\sqrt3}{3}'];
const C3 = { x: 800, y: 440, cols: 3, w: 340, h: 150, gx: 22, gy: 50 } as const;

const E3_TG: Pt = [390, 470];
const E3_C1 = ME3([0.77, 0.67]); // zoom centre on the triangle P F Q
const E3_C2 = ME3([0, 0]); // zoom-out centre on the rhombus
const lerpP = (a: Pt, b: Pt, u: number): Pt => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
/** Zoom about `c` (which lands on the target) by scale `s`, clipped to the left part of the stage. */
const ZoomClip: React.FC<{ s?: number; c?: Pt; children: React.ReactNode }> = ({ s = 1, c = E3_TG, children }) => {
  const tg = E3_TG;
  return (
    <>
      <defs>
        <clipPath id="zc">
          <rect x={30} y={120} width={720} height={730} />
        </clipPath>
      </defs>
      <g clipPath="url(#zc)">
        <g transform={`translate(${tg[0]} ${tg[1]}) scale(${s}) translate(${-c[0]} ${-c[1]})`}>{children}</g>
      </g>
    </>
  );
};

const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const starts = [t(2, 0.35), t(2, 0.55), t(2, 0.75), t(3, 0.3), t(3, 0.75)];
  return (
    <>
      <Stage>
        <ZoomClip>
          <E3 m={ME3} r1={F(f, t(0, 0.3))} r2={F(f, t(0, 0.55))} nums={F(f, t(0, 0.72))} nums2={F(f, t(0, 0.8))} a60={F(f, t(1, 0.15))} outline={F(f, t(1, 0.4), 40)} />
        </ZoomClip>
      </Stage>
      <Tag x={400} y={760} start={t(1, 0.62)} color={C.ink} size={40}>Perimeter = ?</Tag>
      <QCard x={800} y={130} w={1060} size={46}>
        Two {T('2\\times12', 46)} rectangles share a <Mark on={t(0, 0.8)}>center</Mark>. Their long sides <Mark on={t(1, 0.1)}>cross at {T('60^\\circ', 46)}</Mark>. <Mark on={t(1, 0.55)}>What is the perimeter</Mark> of the shape they cover?
      </QCard>
      <TChips {...C3} items={CH3.map((tex, i) => ({ tex, start: starts[i] }))} />
    </>
  );
};

const Try3: SceneComponent = ({ scene }) => (
  <Pause
    scene={scene}
    q="What is the perimeter of the shape they cover?"
    qx={800}
    qy={120}
    qw={600}
    cx={1650}
    cy={400}
    fig={<E3 m={ME3} nums={1} nums2={1} a60={1} outline={1} />}
    chips={<TChips x={800} y={330} cols={2} w={310} h={150} gx={20} gy={10} items={CH3.map((tex) => ({ tex, start: 0 }))} />}
  />
);

const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const z = F(f, t(3, 0.05), 30);
  const inside = pulse(f, t(0, 0.6), t(0, 0.9));
  const pulseSide = (): number => {
    const a = t(2, 0.35);
    const step = Math.round(scene.lines[2].frames * 0.15);
    for (let i = 0; i < 4; i++) if (f >= a + i * step && f < a + (i + 1) * step) return i + 1;
    return 0;
  };
  return (
    <>
      <Stage>
        <ZoomClip s={1 + 1.7 * z} c={lerpP(E3_TG, E3_C1, z)}>
          <E3
            m={ME3}
            outline={1 - F(f, t(0, 0.5), 10)}
            inside={inside}
            rho={F(f, t(2, 0.1))}
            rhoSide={pulseSide()}
            pf={F(f, t(3, 0.55))}
            zlab={[F(f, t(3, 0.7)), 0, 0, F(f, t(4, 0.6))]}
            zoomTri={F(f, t(4, 0.1))}
            marks={F(f, t(4, 0.2))}
            fq={F(f, t(4, 0.2))}
            pq={F(f, t(4, 0.2))}
            nums={1 - z}
            nums2={1 - z}
          />
        </ZoomClip>
      </Stage>
      <Say x={800} y={170} start={t(0, 0.1)} size={54} weight={900} w={1000}>
        <span style={{ color: VIO }}>both perimeters</span> added
      </Say>
      <Say x={800} y={250} start={t(0, 0.55)} size={54} weight={900} w={1000} color={C.red}>− the edges inside</Say>
      <Eq x={800} y={380} start={t(1, 0.5)} tex="2 + 12 + 2 + 12 = 28" size={62} />
      <Eq x={800} y={480} start={t(1, 0.8)} tex="2 \times 28 = 56" size={62} />
      <Tag x={800} y={600} start={t(2, 0.1)} color={C.primary} size={46}>4 sides inside</Tag>
    </>
  );
};

const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const u = F(f, t(3, 0.02), 30);
  const zo = 1 - F(f, t(3, 0.0), 18);
  const o3 = t(3, 0);
  const rev = t(3, 0.55);
  const chips: TC[] = CH3.map((tex, i) => ({
    tex,
    start: t(3, 0.45),
    right: i === 2 ? rev : undefined,
    dim: i === 3 ? t(4, 0.3) : i === 1 ? t(5, 0.3) : i === 0 ? t(6, 0.3) : i === 4 ? t(7, 0.3) : undefined,
  }));
  return (
    <>
      <Stage>
        <ZoomClip s={2.7 - 1.25 * u} c={lerpP(E3_C1, E3_C2, u)}>
          <E3
            m={ME3}
            zoomTri={zo}
            marks={zo}
            pf={zo}
            fq={zo}
            pq={zo}
            outline={F(f, t(3, 0.1), 20)}
            zlab={[zo, F(f, t(0, 0.55)) * zo, F(f, t(1, 0.1)) * zo, zo]}
            sideLabs={F(f, t(3, 0.25))}
            rho={1}
            nums={0}
            nums2={0}
            slS={40}
          />
        </ZoomClip>
      </Stage>
      <Eq x={800} y={130} start={t(0, 0.1)} out={o3} tex={`${kL('x\\sqrt3')} = 2`} size={62} />
      <Eq x={800} y={230} start={t(0, 0.5)} out={o3} tex={`${kV('x')} = \\dfrac{2}{\\sqrt3}`} size={62} />
      <Eq x={800} y={430} start={t(1, 0.4)} out={o3} tex={`${kH('2x')} = \\dfrac{4}{\\sqrt3}`} size={62} />
      <Eq x={800} y={620} start={t(2, 0.2)} out={o3} tex={`\\dfrac{4}{\\sqrt3}\\cdot\\dfrac{\\sqrt3}{\\sqrt3} = ${kH('\\dfrac{4\\sqrt3}{3}')}`} size={62} />
      <Eq x={800} y={130} start={t(3, 0.45)} tex="56 - 4\cdot\dfrac{4\sqrt3}{3} = 56 - \dfrac{16\sqrt3}{3}" size={54} />
      <TChips
        {...C3}
        y={345}
        items={chips}
        tags={{
          3: { text: '2 as hypotenuse', start: t(4, 0.3) },
          1: { text: 'side = 2·√3', start: t(5, 0.3) },
          0: { text: '8 sides', start: t(6, 0.3) },
          4: { text: 'only 2 sides', start: t(7, 0.3) },
        }}
      />
      <Confetti x={1000} y={520} start={rev + 4} seed={13} />
      <Chime at={t(3, 1)} />
    </>
  );
};

// =====================================================================================
// Traps
// =====================================================================================
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const mH = view(200, 640, 80);
  const mB = view(330, 700, 100);
  const X = 940;
  const s0 = 1 - F(f, t(1, 0), 8);
  const s1 = F(f, t(1, 0), 10) * (1 - F(f, t(2, 0), 8));
  const s2 = F(f, t(2, 0), 10) * (1 - F(f, t(3, 0), 8));
  const s3 = F(f, t(3, 0), 10);
  const card = (x: number, o: number, tex: string, sub: string, icon: React.ReactNode) => (
    <g opacity={o}>
      <rect x={x} y={200} width={430} height={470} rx={36} fill={C.card} stroke={C.line} strokeWidth={3} />
      {icon}
      <TexS p={[x + 215, 520]} tex={tex} size={84} w={300} />
      <text x={x + 215} y={620} fontFamily="inherit" fontWeight={900} fontSize={52} textAnchor="middle" fill={C.ink}>{sub}</text>
    </g>
  );
  return (
    <>
      <Stage>
        <g opacity={s0}>
          <FigH m={mH} diag={1} />
        </g>
        <g opacity={s1}>
          <FigB m={mB} short={1} hyp={1} long={1} fs={64} />
        </g>
        <g opacity={s3}>
          <FigB m={mB} short={1} hyp={0} long={1} longText="6" fs={64} />
        </g>
        {card(X, F(f, t(2, 0.3)) * (1 - F(f, t(3, 0), 8)), kH('\\sqrt2'), '45°', <FigA m={view(X + 115, 455, 50)} />)}
        {card(X + 480, F(f, t(2, 0.65)) * (1 - F(f, t(3, 0), 8)), kH('\\sqrt3'), '30° / 60°', <FigB m={view(X + 480 + 165, 455, 50)} />)}
      </Stage>
      <Tag x={X} y={140} start={t(0, 0.1)} out={t(1, 0)} color={C.red} size={44}>Trap 1</Tag>
      <Eq x={X} y={250} start={t(0, 0.4)} out={t(1, 0)} tex={'2\\times5 = 10'} color={C.red} size={68} />
      <Mk x={X + 420} y={268} ok={false} start={t(0, 0.55)} out={t(1, 0)} />
      <Eq x={X} y={370} start={t(0, 0.75)} out={t(1, 0)} tex={`${kH('5\\sqrt2')}`} size={80} />
      <Mk x={X + 330} y={392} ok start={t(0, 0.9)} out={t(1, 0)} />
      <Tag x={X} y={140} start={t(1, 0.1)} out={t(2, 0)} color={C.red} size={44}>Trap 2</Tag>
      <Eq x={X} y={250} start={t(1, 0.35)} out={t(2, 0)} tex={`${kV('x')} = \\tfrac12\\cdot ${kH('2x')}`} size={68} />
      <Mk x={X + 500} y={268} ok start={t(1, 0.5)} out={t(2, 0)} />
      <Eq x={X} y={370} start={t(1, 0.65)} out={t(2, 0)} tex={`\\tfrac12\\times ${kL('x\\sqrt3')}`} color={C.red} size={68} />
      <Mk x={X + 420} y={388} ok={false} start={t(1, 0.82)} out={t(2, 0)} />
      <Tag x={X} y={140} start={t(2, 0.05)} out={t(3, 0)} color={C.red} size={44}>Trap 3</Tag>
      <Tag x={X} y={140} start={t(3, 0.05)} color={C.red} size={44}>Trap 4</Tag>
      <Eq x={X} y={250} start={t(3, 0.5)} tex={`${kV('x')} = \\dfrac{${kL('6')}}{\\sqrt3}`} size={68} />
      <Mk x={X + 330} y={290} ok start={t(3, 0.62)} />
      <Eq x={X} y={490} start={t(3, 0.72)} tex={`${kL('6')}\\sqrt3`} color={C.red} size={68} />
      <Mk x={X + 260} y={508} ok={false} start={t(3, 0.85)} />
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const mA = view(190, 480, 80);
  const mB = view(1090, 480, 80);
  const c1 = F(f, t(0, 0.05));
  const c2 = F(f, t(1, 0.05));
  const cardStyle = (x: number, w: number, o: number): React.CSSProperties => ({ position: 'absolute', left: x, top: 120, width: w, height: 440, borderRadius: 36, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o });
  return (
    <>
      <div style={cardStyle(120, 800, c1)} />
      <div style={cardStyle(980, 820, c2)} />
      <Stage>
        <g opacity={c1}>
          <FigA m={mA} angs={1} legs={1} hyp={1} fs={46} />
        </g>
        <g opacity={c2}>
          <FigB m={mB} angs={1} short={1} hyp={1} long={1} fs={46} />
        </g>
      </Stage>
      <Eq x={535} y={220} start={t(0, 0.5)} tex={RATIO45} size={72} />
      <Say x={535} y={350} start={t(0, 0.2)} size={46} w={340} color={C.muted} weight={900}>half a square</Say>
      <Eq x={1350} y={220} start={t(1, 0.5)} tex={RATIO30} size={72} />
      <Say x={1350} y={350} start={t(1, 0.2)} size={42} w={420} color={C.muted} weight={900}>half an equilateral triangle</Say>
      {['Ex 1: straight', 'Ex 2: hidden height', 'Ex 3: backwards'].map((s, i) => (
        <Tag key={s} x={[160, 600, 1180][i]} y={620} start={t(2, 0.5 + i * 0.15)} color={[VIO, AMB, C.primary][i]} size={44}>{s}</Tag>
      ))}
      <Tag x={330} y={730} start={t(3, 0.5)} color={C.ink} size={46}>45°, 30° or 60° + right angle → special triangle</Tag>
      <SignOff start={t(4, 0.6)} text="Keep exploring, and see you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names45: Names45,
  names30: Names30,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve1': Ex2Solve1,
  'ex2-solve2': Ex2Solve2,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

// YouTube thumbnail (`<slug>-thumb`): half a square and half an equilateral triangle, with their ratios.
export const Thumb: React.FC = () => {
  const m1 = view(40, 250, 58);
  const m2 = view(150, 590, 58);
  return (
    <ThumbFrame
      chip="AMC 10 Formula"
      lines={[
        'The 2',
        'Triangles',
        <span key="y" style={{ fontSize: 64, color: C.red, whiteSpace: "nowrap" }}>You Must Know</span>,
      ]}
    >
      <svg viewBox="0 0 700 700" style={{ width: '100%', height: '100%' }}>
        <P1 m={m1} cut={1} apart={0.22} fs={40} />
        <TexS p={[510, 160]} tex={RATIO45} size={60} w={320} />
        <P2 m={m2} tints={1} gap={0.12} fs={40} />
        <TexS p={[510, 520]} tex={RATIO30} size={60} w={320} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void [A_P, A_Q, B_S, B_T, E3_F, E3_RHO, T2at, Lbl, CHIME, SLUG];
