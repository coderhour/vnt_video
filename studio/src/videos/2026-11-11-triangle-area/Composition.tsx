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
  Box2, Box3, FA, FB, FP, Grid, HookFig, MiniTri, P3, Proof1Fig, Proof2Fig, Proof3Fig, RtFig, RX, RY, rotAll,
  type Box2S, type Box3S,
} from './figs';
import {
  AMB, BLUE, CHIME, Chime, Chips, Cross, Dotc, GRN, Lbl, Mk, PINK, Pg, RightMark, Say, SLATE, SLUG, Seg, TEAL, Tag, TICK, Ticks, TokRow, VIO, cl, kOf, pulse, tA, tB, tE, tH, view, win,
  type ChipState, type Tok,
} from './parts';

export { SLUG };

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = `${tA()} = \\dfrac{1}{2}\\,${tB()}\\,${tH()}`;
const HALF = '\\dfrac12';
const D = '16 12';

// ---------- shared small components ----------

/** Centred formula row. */
const CEq: React.FC<{ y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ y, tex, start, out, size = 80, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...s, opacity: op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Row of Tex in the right panel. */
const Row: React.FC<{ x?: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; ok?: boolean; bad?: boolean; mx?: number }> = ({ x = 900, y, tex, start, out, size = 56, color = C.ink, ok, bad, mx = 720 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * o;
  if (op <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: op }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
      {(ok || bad) && <Mk x={x + mx} y={y + 8} ok={!!ok} start={start + 14} out={out} />}
    </>
  );
};

/** Centred pill. */
const CTag: React.FC<{ y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ y, start, out, color, size = 46, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', ...s, opacity: op }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20 }}>{children}</div>
    </div>
  );
};



const AnsChip: React.FC<{ x: number; y: number; tex: string; start: number }> = ({ x, y, tex, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 2), transform: `scale(${p})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 14px 36px rgba(33,196,93,0.35)' }}>
      <Tex tex={tex} size={80} color="#fff" />
    </div>
  );
};

const Ring: React.FC<{ p: Pt; o: number; r?: number; color?: string }> = ({ p, o, r = 40, color = C.primary }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r + 14 * (1 - o)} fill="none" stroke={color} strokeWidth={8} opacity={o} />;

const QCard: React.FC<{ y?: number; size?: number; children: React.ReactNode }> = ({ y = 140, size = 50, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 880, top: y, width: 960, background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
const QL: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 14}px)`, display: p > 0 ? 'block' : 'none' }}>{children}</div>;
};
const T = (s: string) => <Tex tex={s} size={50} />;
const T4 = (s: string) => <Tex tex={s} size={46} />;

const bn = (s: string) => cl('#f59f0a', s); // base number
const hn = (s: string) => cl('#7b61ff', s); // height number

// Figure-1 views
const M1 = view(472, 580, 75);
const M1s = view(1190, 560, 45);

// =====================================================================================
// Intro
// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ab = pulse(f, at(scene, 0, 0.02), at(scene, 0, 0.16));
  const par = pulse(f, at(scene, 0, 0.18), at(scene, 0, 0.4));
  const q = F(f, at(scene, 0, 0.74));
  const t2 = at(scene, 1, 0);
  const qo = q * (1 - F(f, t2, 8));
  const title = F(f, t2 + 4, 14);
  return (
    <>
      <Stage>
        <HookFig m={M1} ab={ab} par={par} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 70, textAlign: 'center', fontSize: 190, fontWeight: 900, color: C.violet, lineHeight: 1.1, opacity: qo, transform: `scale(${0.6 + 0.4 * pop(f, at(scene, 0, 0.74))})` }}>?</div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 110, textAlign: 'center', fontSize: 120, fontWeight: 900, opacity: title, transform: `translateY(${(1 - title) * 24}px)` }}>Triangle Area</div>
      <CTag y={690} start={at(scene, 0, 0.78)} out={t2} color={C.card}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 16, color: C.ink }}><Dotc c={BLUE} s={44} />blue?</span>
        <span style={{ width: 24 }} />
        <span style={{ display: 'flex', alignItems: 'center', gap: 16, color: C.ink }}><Dotc c={PINK} s={44} />pink?</span>
      </CTag>
    </>
  );
};

// =====================================================================================
// Names
// =====================================================================================
const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ab = F(f, at(scene, 0, 0.35));
  const h = F(f, at(scene, 1, 0.3));
  const mk = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.5));
  return (
    <>
      <Stage>
        <HookFig m={M1} pink={0.25} ab={ab} h={h}>
          <Lbl p={M1([3, -0.75])} text="b" color={AMB} size={72} o={ab} />
          <Lbl p={M1([3.55, 2])} text="h" color={VIO} size={72} o={F(f, at(scene, 1, 0.6))} anchor="start" />
          <Lbl p={M1([3.75, -0.7])} text="90°" color={C.ink} size={52} o={F(f, at(scene, 2, 0.4))} anchor="start" />
          <Ring p={M1([2.8, 0.25])} o={mk} r={46} />
        </HookFig>
      </Stage>
    </>
  );
};

// =====================================================================================
// Formula
// =====================================================================================
const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = (t: number) => F(f, at(scene, 0, t), 10);
  const bh = pulse(f, at(scene, 0, 0.62), at(scene, 0, 1.0));
  const toks: Tok[] = [
    { tex: tA(), show: sh(0.12) },
    { tex: '=', show: sh(0.28) },
    { tex: HALF, show: sh(0.42) },
    { tex: tB(), show: sh(0.62), hl: sh(0.62) * (1 - F(f, at(scene, 0, 0.8), 8)) },
    { tex: tH(), show: sh(0.8), hl: sh(0.8) },
  ];
  const k = 0.55;
  return (
    <>
      <Stage>
        <g opacity={F(f, 4)}>
          <HookFig m={M1s} pink={0.25} ab={1} h={1} lines={0.6}>
            <Lbl p={M1s([3, -1.0])} text="b" color={AMB} size={56} o={sh(0.62)} />
            <Lbl p={M1s([3.6, 2])} text="h" color={VIO} size={56} o={sh(0.8)} anchor="start" />
          </HookFig>
        </g>
        <Ring p={M1s([3, 0])} o={bh * 0} />
      </Stage>
      <TokRow x={110} y={330} toks={toks} size={150} />
      <Say x={110} y={600} start={at(scene, 0, 0.9)} size={52} color={C.muted} w={800}>area = half of base × height</Say>
      <div style={{ display: 'none' }}>{k}</div>
    </>
  );
};

// =====================================================================================
// Check
// =====================================================================================
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = f >= at(scene, 0, 0.3);
  const four = f >= at(scene, 0, 0.72);
  const figOut = 1 - F(f, at(scene, 2, 0), 10);
  const tm = view(0, 0, 60);
  void tm;
  const m1 = (b: number) => view(b, 540, 62);
  const mr = m1(330);
  const mp = m1(840);
  const ml = m1(1320);
  const miniO = F(f, at(scene, 2, 0.05), 12);
  return (
    <>
      <Stage>
        <g opacity={figOut}>
          <HookFig m={M1} pink={0} ab={1} h={1}>
            <Lbl p={M1([3, -0.75])} text={six ? '6' : 'b'} color={AMB} size={72} />
            <Lbl p={M1([3.55, 2])} text={four ? '4' : 'h'} color={VIO} size={72} anchor="start" />
          </HookFig>
        </g>
        <MiniTri m={mr} pts={[[0, 0], [4, 0], [0, 3]]} foot={[0, 0]} right o={miniO} />
        <MiniTri m={mp} pts={[[0, 0], [4, 0], [1.5, 3]]} foot={[1.5, 0]} o={miniO} />
        <MiniTri m={ml} pts={[[0, 0], [3, 0], [5, 3]]} foot={[5, 0]} ext={[3, 0]} o={miniO} />
        <Lbl p={mr([2, -0.9])} text="right" size={56} o={F(f, at(scene, 2, 0.28))} />
        <Lbl p={mp([2, -0.9])} text="pointy" size={56} o={F(f, at(scene, 2, 0.5))} />
        <Lbl p={ml([2.5, -0.9])} text="leaning" size={56} o={F(f, at(scene, 2, 0.72))} />
      </Stage>
      <CEq y={690} tex={`${bn('6')}\\times ${hn('4')} = 24`} start={at(scene, 1, 0.05)} out={at(scene, 1, 0.45)} size={88} />
      <CEq y={690} tex={`24 \\div 2 = 12`} start={at(scene, 1, 0.45)} out={at(scene, 1, 0.78)} size={88} />
      <CEq y={690} tex={`${tA()} = 12`} start={at(scene, 1, 0.78)} out={at(scene, 2, 0)} size={100} />
      <Mk x={1090} y={720} ok start={at(scene, 2, 0.3)} out={at(scene, 2, 0.31)} />
      {[330, 840, 1320].map((x, i) => (
        <Mk key={x} x={x - 20 + (i === 2 ? 40 : 0)} y={250} ok start={at(scene, 2, 0.3 + i * 0.22)} />
      ))}
    </>
  );
};

// =====================================================================================
// Proof 1: right triangle
// =====================================================================================
const PM = view(170, 610, 90);
const PX = 1000;

const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rect = F(f, at(scene, 1, 0.1), 14);
  const diag = F(f, at(scene, 1, 0.42), 8);
  const tri2 = F(f, at(scene, 1, 0.72), 14);
  const s0 = at(scene, 2, 0.08);
  const spin = F(f, s0, 35);
  const land = s0 + 35;
  const flash = pulse(f, land, land + 18);
  const tagT = Math.max(land, at(scene, 2, 0.74));
  return (
    <>
      <Stage>
        <Proof1Fig m={PM} rect={rect} diag={diag} tri2={tri2} spin={spin} flash={flash} />
      </Stage>
      <Say x={PX} y={200} start={at(scene, 1, 0.2)} size={52} w={860} weight={900}>
        <span style={{ color: GRN }}>rectangle</span>: <Tex tex={`${tB()}\\times ${tH()}`} size={56} />
      </Say>
      <Tag x={330} y={745} start={tagT} color={C.green} size={44}>same size</Tag>
      <Row y={360} tex={`\\text{right triangle} = ${HALF}\\,${tB()}${tH()}`} start={at(scene, 3, 0.2)} size={64} ok mx={700} />
    </>
  );
};

// =====================================================================================
// Proof 2: any triangle
// =====================================================================================
const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hgt = F(f, at(scene, 0, 0.35));
  const rect = F(f, at(scene, 1, 0.05), 14);
  const split = F(f, at(scene, 1, 0.45), 14);
  const s1 = at(scene, 2, 0.04);
  const s2 = s1 + 42;
  return (
    <>
      <Stage>
        <Proof2Fig m={PM} hgt={hgt} rect={rect} split={split} sp1={F(f, s1, 35)} sp2={F(f, s2, 35)} />
      </Stage>
      <Row y={200} tex={`\\text{right triangle} = ${HALF}\\,${tB()}${tH()}`} start={0} size={56} ok mx={640} />
      <Say x={PX} y={400} start={at(scene, 2, 0.1)} size={50} w={850} color={C.ink}>each piece = half of its own rectangle</Say>
      <Row y={540} tex={`\\text{any triangle} = ${HALF}\\,${tB()}${tH()}`} start={at(scene, 3, 0.45)} size={64} ok mx={700} />
    </>
  );
};

// =====================================================================================
// Proof 3: the height lands outside
// =====================================================================================
const P3M = view(130, 580, 90);
const PX3 = 960;
const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hgt = F(f, at(scene, 0, 0.5));
  const gap = F(f, at(scene, 0, 0.7));
  const ext = F(f, at(scene, 1, 0.4), 14);
  const big = F(f, at(scene, 2, 0.4), 14);
  const small = F(f, at(scene, 2, 0.7), 14);
  const sl0 = at(scene, 6, 0.04);
  const slide = F(f, sl0, 40);
  const smallOut = F(f, sl0 + 44, 12);
  const glow = pulse(f, at(scene, 5, 0.45), at(scene, 5, 0.9)) * (1 - slide);
  const strike = F(f, at(scene, 6, 0.4), 14);
  const eh = `${HALF}\\,${tE()}${tH()}`;
  const bh = `${HALF}\\,${tB()}${tH()}`;
  const toks: Tok[] = [
    { tex: bh },
    { tex: '+' },
    { tex: eh, strike },
    { tex: '-' },
    { tex: eh, strike },
    { tex: '=' },
    { tex: bh, hl: F(f, at(scene, 6, 0.55), 8) },
  ];
  return (
    <>
      <Stage>
        <Proof3Fig m={P3M} hgt={hgt} gap={gap} ext={ext} big={big} small={small} slide={slide} smallOut={smallOut}>
          <Pg p={[[4, 0], [6, 0], [6, 3]]} m={P3M} stroke={PINK} w={16} o={glow} />
        </Proof3Fig>
      </Stage>
      <Row x={PX3} y={110} tex={`${cl('#3c83f6', '\\text{ours}')} = ${cl('#64748b', '\\text{big}')} - ${cl('#e0559b', '\\text{small}')}`} start={at(scene, 2, 0.5)} size={52} />
      <Row x={PX3} y={190} tex={`\\text{big} = ${HALF}\\,(${tB()}+${tE()})\\,${tH()}`} start={at(scene, 3, 0.3)} size={52} />
      <Row x={PX3} y={320} tex={`= ${bh} + ${eh}`} start={at(scene, 4, 0.35)} size={52} />
      <Row x={PX3} y={450} tex={`\\text{small} = ${eh}`} start={at(scene, 5, 0.3)} size={52} />
      <TokRow x={PX3 - 60} y={590} toks={toks.map((t, i) => ({ ...t, show: F(f, at(scene, 6, 0.2), 10) * (i >= 0 ? 1 : 1) }))} size={50} />
      <Mk x={1830} y={600} ok start={at(scene, 6, 0.6)} />
      <Tag x={PX3} y={740} start={at(scene, 6, 0.72)} color={C.green} size={46}>every triangle</Tag>
    </>
  );
};

// =====================================================================================
// Proof 4: slide the top corner
// =====================================================================================
const Proof4: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.42);
  const sl = F(f, t0, 60);
  const apex: Pt = [3 + 10 * sl, 4];
  const bGlow = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.45));
  const hGlow = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.95));
  const fl = pulse(f, at(scene, 2, 0.05), at(scene, 2, 0.3));
  const cardT = at(scene, 3, 0.0);
  const figO = 1 - F(f, cardT, 10);
  const sm = view(720, 440, 80);
  const tied = F(f, at(scene, 2, 0.15));
  const k = 75;
  const arrow = (a: Pt, b: Pt) => (
    <>
      <Seg a={a} b={b} color={VIO} w={8 + 6 * hGlow} />
      <path d={`M ${a[0] - 14} ${a[1] - 26} L ${a[0]} ${a[1]} L ${a[0] + 14} ${a[1] - 26}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${b[0] - 14} ${b[1] + 26} L ${b[0]} ${b[1]} L ${b[0] + 14} ${b[1] + 26}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  void k;
  return (
    <>
      <Stage>
        <g opacity={figO}>
          <HookFig m={M1} pink={0.25} ab={1} h={1} teal apex={apex} flash={fl}>
            <Seg a={M1([0, 0])} b={M1([6, 0])} color={AMB} w={14 + 10 * bGlow} />
            <Lbl p={M1([3, -0.75])} text="b" color={AMB} size={72} />
            {arrow(M1([-1, 4]), M1([-1, 0]))}
            <Lbl p={M1([-1.7, 2])} text="h" color={VIO} size={72} />
            <Pg p={[[0, 0], [6, 0], [13, 4]]} m={M1} stroke={PINK} w={5 + 11 * fl} o={0.9} />
          </HookFig>
        </g>
        <g opacity={F(f, cardT + 6, 12)}>
          <Proof2Fig m={sm} hgt={1} rect={1} split={1} sp1={1} sp2={1} fs={56} twin={0.16} />
        </g>
      </Stage>
      {tied > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 690, display: 'flex', justifyContent: 'center', opacity: tied * figO, transform: `scale(${0.6 + 0.4 * pop(f, at(scene, 2, 0.15))})` }}>
          <div style={{ background: C.card, borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22, boxShadow: `0 0 0 6px ${C.green}` }}>
            <Dotc c={BLUE} s={50} /><span>=</span><Dotc c={PINK} s={50} /><span style={{ marginLeft: 14 }}>same area</span>
          </div>
        </div>
      )}
      <Say x={960} y={150} w={1920} align="center" start={at(scene, 2, 0.6)} out={cardT} size={90} weight={900} color={C.green}>It's a tie!</Say>
      <CEq y={500} tex={`${tA()} = \\dfrac12\\times ${tB()}\\times ${tH()}`} start={cardT + 14} size={80} />
      <Say x={960} y={750} w={1920} align="center" start={cardT + 24} size={54} color={C.muted}>half of the b × h rectangle</Say>
      <Chime at={at(scene, 2, 0.96)} />
    </>
  );
};

// =====================================================================================
// Example 1
// =====================================================================================
const RT = view(190, 680, 45);
const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <RtFig m={RT} draw={F(f, 6, 22)} lab={F(f, at(scene, 0, 0.45))} />
      </Stage>
      <QCard>
        A <Mark on={at(scene, 0, 0.2)}>right triangle</Mark> has sides <Mark on={at(scene, 0, 0.45)}>{T('9')}, {T('12')} and {T('15')}</Mark>. <Mark on={at(scene, 0, 0.75)}>What is its area?</Mark>
      </QCard>
    </>
  );
};

const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g12 = F(f, at(scene, 1, 0.25));
  const g9 = F(f, at(scene, 1, 0.65));
  const rect = F(f, at(scene, 3, 0.05));
  const grey = F(f, at(scene, 2, 0.1));
  const ans = at(scene, 4, 0.55);
  return (
    <>
      <Stage>
        <RtFig m={RT} g12={g12} g9={g9} grey15={grey} rect={rect} mark={1 + pulse(f, at(scene, 1, 0.75), at(scene, 1, 0.95))} />
        <Ring p={RT([0.3, 0.3])} o={pulse(f, at(scene, 1, 0.75), at(scene, 1, 0.98))} r={42} />
      </Stage>
      <Row y={120} tex={`${tA()} = ${HALF}\\,${tB()}\\,${tH()}`} start={at(scene, 0, 0.1)} size={64} />
      <Tag x={900} y={285} start={at(scene, 1, 0.25)} color={AMB} size={44}>base 12</Tag>
      <Tag x={1170} y={285} start={at(scene, 1, 0.65)} color={VIO} size={44}>height 9</Tag>
      <Tag x={900} y={365} start={at(scene, 2, 0.3)} color={C.muted} size={44}>15: not a height</Tag>
      <Row y={455} tex={`${HALF}\\times ${bn('12')}\\times ${hn('9')}`} start={at(scene, 3, 0.1)} size={56} />
      <Row y={600} tex={`${bn('12')}\\times ${hn('9')} = 108`} start={at(scene, 3, 0.55)} size={56} />
      <Row y={695} tex={`108 \\div 2 = 54`} start={at(scene, 4, 0.1)} size={56} />
      <AnsChip x={1330} y={685} tex={`${'A'} = 54`} start={ans} />
      <Confetti x={1450} y={720} start={ans + 4} seed={3} />
      <Chime at={at(scene, 4, 0.97)} />
    </>
  );
};

// =====================================================================================
// Example 2: box minus corners
// =====================================================================================
const B2 = view(130, 640, 50);
const CH2 = ['12', '24', '36', '48', '60'];
const chips2 = (scene: Scene, line: number, extra: Partial<ChipState>[] = []): ChipState[] =>
  CH2.map((label, i) => ({ label, start: at(scene, line, 0.15 + i * 0.12), ...(extra[i] ?? {}) }));

const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s: Box2S = { mid: F(f, at(scene, 1, 0.3)), tri: F(f, at(scene, 1, 0.7)), q: F(f, at(scene, 2, 0.5)) };
  return (
    <>
      <Stage>
        <Box2 m={B2} s={s} grid={0.0 + F(f, 2)} />
      </Stage>
      <QCard>
        <QL start={2}>Rectangle <Tex tex="ABCD" size={50} /> has {T('AB = 12')} and {T('BC = 8')}.</QL>
        <QL start={at(scene, 1, 0.1)}>{T('E')} is the midpoint of {T('BC')}, and {T('F')} is the midpoint of {T('CD')}.</QL>
        <QL start={at(scene, 2, 0.1)}><b>What is the area of triangle {T('AEF')}?</b></QL>
      </QCard>
      <Chips x={880} y={600} items={chips2(scene, 3)} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; fig: React.ReactNode; chips: ChipState[]; q: string }> = ({ scene, fig, chips, q }) => (
  <>
    <Stage>{fig}</Stage>
    <Say x={900} y={260} start={0} size={60} weight={900} w={960}>{q}</Say>
    <Chips x={900} y={140} items={chips} />
    <Countdown scene={scene} seconds={5} x={1400} y={640} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="Area of triangle AEF?" chips={chips2(scene, 0, [])} fig={<Box2 m={B2} s={{ mid: 1, tri: 1, q: 1 }} grid={0} />} />
);

const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = (l: number, t = 0) => F(f, at(scene, l, t));
  const done = d(8, 0.55);
  const s: Box2S = {
    mid: 1,
    tri: 1,
    sides: pulse(f, at(scene, 0, 0.2), at(scene, 0, 0.9)),
    rectG: d(1, 0.55) * (1 - d(4, 0)),
    c1: d(4, 0.1),
    c2: d(5, 0.1),
    c3: d(6, 0.1),
    n4: d(3, 0.4),
    l1: pulse(f, at(scene, 4, 0.1), at(scene, 4, 0.55)),
    nums: 1,
    done,
    abFlash: pulse(f, at(scene, 10, 0.35), at(scene, 10, 0.8)),
    n36: d(8, 0.7),
  };
  const items: ChipState[] = CH2.map((label, i) => ({
    label,
    start: 0,
    right: i === 2 ? at(scene, 8, 0.55) : undefined,
    dim: i === 0 || i === 1 || i === 4 ? at(scene, 9, 0.1 + i * 0.1) : i === 3 ? at(scene, 10, 0.1) : undefined,
  }));
  const tags: Record<number, { text: string; start: number; dy?: number }> = {
    0: { text: '1 corner', start: at(scene, 9, 0.15) },
    1: { text: '1 corner', start: at(scene, 9, 0.35) },
    4: { text: 'forgot to subtract', start: at(scene, 9, 0.7), dy: 40 },
    3: { text: '12 × 8 ÷ 2', start: at(scene, 10, 0.1) },
  };
  return (
    <>
      <Stage>
        <Box2 m={B2} s={s} grid={1} />
      </Stage>
      <Chips x={900} y={140} items={items} tags={tags} />
      <Tag x={130} y={745} start={at(scene, 0, 0.3)} out={at(scene, 1, 0)} color={C.ink} size={42}>no side along the rectangle</Tag>
      <Tag x={130} y={745} start={at(scene, 1, 0.1)} out={at(scene, 2, 0)} color={GRN} size={42}>box minus corners</Tag>
      <Tag x={130} y={745} start={at(scene, 10, 0.4)} out={at(scene, 11, 0)} color={C.red} size={42}>not a side of AEF</Tag>
      <Tag x={130} y={745} start={at(scene, 11, 0.15)} color={GRN} size={42}>height hard? box minus corners</Tag>
      <Row x={880} y={290} tex={`12\\times 8 = 96`} start={at(scene, 2, 0.55)} size={48} />
      <Row x={880} y={375} tex={`${HALF}\\times ${bn('12')}\\times ${hn('4')} = 24`} start={at(scene, 4, 0.2)} size={48} />
      <Row x={880} y={510} tex={`${HALF}\\times ${bn('4')}\\times ${hn('6')} = 12`} start={at(scene, 5, 0.25)} size={48} />
      <Row x={1400} y={375} tex={`${HALF}\\times ${bn('6')}\\times ${hn('8')} = 24`} start={at(scene, 6, 0.25)} size={48} />
      <Row x={1400} y={510} tex={`24 + 12 + 24 = 60`} start={at(scene, 7, 0.45)} size={48} />
      <Row x={1400} y={620} tex={`96 - 60 = 36`} start={at(scene, 8, 0.1)} size={48} />
      <Confetti x={1500} y={680} start={at(scene, 8, 0.6)} seed={7} />
      <Chime at={at(scene, 8, 0.97)} />
    </>
  );
};

// =====================================================================================
// Example 3: the point inside
// =====================================================================================
const B3 = view(130, 640, 50);
const CH3 = ['2', '10', '28', '38', '58'];

const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s: Box3S = { p: F(f, at(scene, 1, 0.05)), pab: F(f, at(scene, 1, 0.5)), pbc: F(f, at(scene, 1, 0.85)), pac: F(f, at(scene, 2, 0.1)), q: F(f, at(scene, 2, 0.1)) };
  return (
    <>
      <Stage>
        <Box3 m={B3} s={s} />
      </Stage>
      <QCard size={46}>
        <QL start={2}>Rectangle <Tex tex="ABCD" size={46} /> is {T4('12')} wide and {T4('8')} tall.</QL>
        <QL start={at(scene, 1, 0.1)}>Point {T4('P')} is inside it. Triangle {T4('PAB')} has area {T4('18')}, and triangle {T4('PBC')} has area {T4('20')}.</QL>
        <QL start={at(scene, 2, 0.1)}><b>What is the area of triangle {T4('PAC')}?</b></QL>
      </QCard>
      <Chips x={880} y={680} items={CH3.map((label, i) => ({ label, start: at(scene, 2, 0.5 + i * 0.1) }))} />
    </>
  );
};

const Try3: SceneComponent = ({ scene }) => (
  <Pause
    scene={scene}
    q="Area of triangle PAC?"
    chips={CH3.map((label) => ({ label, start: 0 }))}
    fig={<Box3 m={B3} s={{ pab: 1, pbc: 1, pac: 1, q: 1 }} />}
  />
);

const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = (l: number, t = 0) => F(f, at(scene, l, t));
  const s: Box3S = {
    grid: d(0, 0.02),
    pab: 1,
    pbc: 1,
    ab: pulse(f, at(scene, 0, 0.15), at(scene, 1, 0)),
    bc: pulse(f, at(scene, 2, 0.15), at(scene, 3, 0)),
    h3: d(1, 0.55),
    h5: d(2, 0.75),
    d7: d(3, 0.4),
  };
  const rowsOut = undefined;
  void rowsOut;
  return (
    <>
      <Stage>
        <Box3 m={B3} s={s} />
      </Stage>
      <Tag x={130} y={745} start={at(scene, 0, 0.2)} out={at(scene, 2, 0)} color={AMB} size={42}>base 12</Tag>
      <Tag x={130} y={745} start={at(scene, 2, 0.2)} color={AMB} size={42}>base 8</Tag>
      <Row y={130} tex={`${HALF}\\times ${bn('12')}\\times ${hn('h')} = 18`} start={at(scene, 0, 0.3)} size={50} />
      <Row y={255} tex={`6\\times ${hn('h')} = 18`} start={at(scene, 1, 0.1)} size={50} />
      <Row y={335} tex={`${hn('h')} = 3`} start={at(scene, 1, 0.5)} size={50} />
      <Row y={415} tex={`${HALF}\\times ${bn('8')}\\times ${hn('h')} = 20`} start={at(scene, 2, 0.2)} size={50} />
      <Row y={540} tex={`4\\times ${hn('h')} = 20`} start={at(scene, 2, 0.5)} size={50} />
      <Row y={620} tex={`${hn('h')} = 5`} start={at(scene, 2, 0.8)} size={50} />
      <Row y={715} tex={`12 - 5 = 7`} start={at(scene, 3, 0.45)} size={50} />
    </>
  );
};

const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = (l: number, t = 0) => F(f, at(scene, l, t));
  const win2 = (l1: number, t1: number, l2: number, t2: number) => pulse(f, at(scene, l1, t1), at(scene, l2, t2));
  const s: Box3S = {
    grid: 1,
    diag: d(0, 0.1),
    abc: d(0, 0.35) * (1 - d(4, 0)),
    dots: d(1, 0.15),
    pPulse: win2(1, 0.5, 1, 0.95),
    pab: d(2, 0.1),
    pbc: d(2, 0.4),
    pac: d(2, 0.7),
    q: d(2, 0.7),
    green: d(4, 0.55),
    acd: win2(6, 0.2, 7, 0),
    pda: win2(7, 0.1, 8, 0) + 0,
    p: 1,
  };
  s.pda = Math.min(1, s.pda ?? 0);
  const items: ChipState[] = CH3.map((label, i) => ({
    label,
    start: 0,
    right: i === 1 ? at(scene, 4, 0.55) : undefined,
    dim: i === 0 || i === 3 ? at(scene, 5, 0.1 + i * 0.05) : i === 4 ? at(scene, 6, 0.1) : i === 2 ? at(scene, 7, 0.55) : undefined,
  }));
  const tags: Record<number, { text: string; start: number; dy?: number }> = {
    0: { text: '20 − 18', start: at(scene, 5, 0.2) },
    3: { text: '18 + 20', start: at(scene, 5, 0.6) },
    4: { text: '96 − 18 − 20', start: at(scene, 6, 0.2), dy: 40 },
    2: { text: 'PDA', start: at(scene, 7, 0.6) },
  };
  return (
    <>
      <Stage>
        <Box3 m={B3} s={s} />
      </Stage>
      <Chips x={900} y={140} items={items} tags={tags} />
      <Tag x={130} y={745} start={at(scene, 0, 0.3)} out={at(scene, 1, 0)} color={GRN} size={42}>half the rectangle</Tag>
      <Tag x={130} y={745} start={at(scene, 1, 0.4)} out={at(scene, 2, 0)} color={GRN} size={42}>P is inside ABC</Tag>
      <Tag x={130} y={745} start={at(scene, 6, 0.25)} out={at(scene, 7, 0)} color={C.amber} size={42}>other half + PAC</Tag>
      <Tag x={130} y={745} start={at(scene, 7, 0.15)} color={SLATE} size={42}>a different triangle</Tag>
      <Row y={310} tex={`48 - 18 - 20`} start={at(scene, 3, 0.45)} size={56} />
      <Row y={400} tex={`48 - 18 = 30`} start={at(scene, 4, 0.1)} size={56} />
      <Row y={490} tex={`30 - 20 = 10`} start={at(scene, 4, 0.35)} size={56} />
      <Row y={590} tex={`${HALF}\\times 8\\times 7 = 28`} start={at(scene, 7, 0.45)} size={50} />
      <Confetti x={1100} y={500} start={at(scene, 4, 0.6)} seed={9} />
      <Chime at={at(scene, 4, 0.97)} />
    </>
  );
};

// =====================================================================================
// Traps
// =====================================================================================
const LM = view(180, 600, 70);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = (l: number, t = 0) => F(f, at(scene, l, t));
  const out1 = at(scene, 4, 0);
  const fig1 = 1 - F(f, out1, 10);
  const fig2 = F(f, out1 + 6, 12);
  const { A, B, T: Tp, H } = P3;
  const mk = pulse(f, at(scene, 3, 0.1), at(scene, 3, 0.5));
  const red = d(6, 0.5);
  return (
    <>
      <Stage>
        <g opacity={fig1}>
          <RtFig m={RT} rect={d(1, 0.2)} red15={d(2, 0.2)} g9={d(3, 0.55)} mark={1 + mk} />
          <Ring p={RT([0.3, 0.3])} o={mk} r={42} />
        </g>
        <g opacity={fig2}>
          <Pg p={[A, B, Tp]} m={LM} fill={BLUE} fo={0.16} stroke={BLUE} w={7} />
          <Seg a={LM(A)} b={LM(B)} color={AMB} w={12} />
          <Seg a={LM(B)} b={LM(H)} color={TEAL} w={10} dash={D} />
          <Seg a={LM(B)} b={LM(H)} color={C.red} w={14} o={pulse(f, at(scene, 6, 0.55), at(scene, 6, 0.95))} />
          <Seg a={LM(Tp)} b={LM(H)} color={VIO} w={8} dash={D} />
          <RightMark at={LM(H)} toward={LM(Tp)} along={LM([5, 0])} s={kOf(LM) * 0.3} />
          <Lbl p={LM([2, -0.7])} text="4" color={AMB} size={60} />
          <Lbl p={LM([6.35, 1.5])} text="3" color={VIO} size={60} anchor="start" />
          <Lbl p={LM([5, -0.7])} text="2" color={TEAL} size={60} o={d(6, 0.45)} />
        </g>
      </Stage>
      <Row y={130} tex={`${bn('12')}\\times ${hn('9')} = 108`} start={at(scene, 1, 0.45)} out={out1} size={56} color={C.red} bad mx={560} />
      <Tag x={900} y={215} start={at(scene, 1, 0.7)} out={out1} color={C.muted} size={42}>whole rectangle</Tag>
      <Row y={310} tex={`${HALF}\\times ${bn('12')}\\times 15 = 90`} start={at(scene, 2, 0.35)} out={out1} size={56} color={C.red} bad mx={700} />
      <Tag x={900} y={470} start={at(scene, 3, 0.2)} out={out1} color={C.red} size={42}>15: not at a right angle</Tag>
      <Tag x={900} y={560} start={at(scene, 3, 0.55)} out={out1} color={VIO} size={42}>9: the height ✓</Tag>
      <Row y={130} tex={`${HALF}\\times ${bn('4')}\\times ${hn('3')} = 6`} start={at(scene, 5, 0.45)} size={56} color={C.green} ok mx={560} />
      <Row y={290} tex={`${HALF}\\times ${cl('#ef4343', '6')}\\times 3 = 9`} start={at(scene, 6, 0.25)} size={56} color={C.red} bad mx={560} />
      <Tag x={900} y={440} start={at(scene, 6, 0.55)} color={C.red} size={42}>base ≠ 4 + 2</Tag>
      <div style={{ display: 'none' }}>{red}</div>
    </>
  );
};

// =====================================================================================
// Pro tips
// =====================================================================================
const TM = view(250, 640, 80);
const GM = view(250, 760, 70);
const IM = view(1150, 800, 24);
const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = (l: number, t = 0) => F(f, at(scene, l, t));
  const w1 = at(scene, 1, 0);
  const w3 = at(scene, 3, 0);
  const o0 = 1 - F(f, w1, 10);
  const o1 = d(1, 0.02) * (1 - F(f, w3, 10));
  const tt = Math.min(1, Math.max(0, (f - at(scene, 0, 0.12)) / (scene.lines[0].frames * 0.72)));
  const apex: Pt = [3 + 5 * (1 - Math.cos(2 * Math.PI * tt)), 4];
  const A: Pt = [0, 0], B: Pt = [8, 0], Tt: Pt = [3, 5], M: Pt = [4, 0];
  const halves = d(1, 0.5);
  const tick = d(2, 0.1);
  const L: Pt[] = [[1, 1], [7, 1], [4, 6]];
  const ht = Math.floor(d(3, 0.5) * 5.999);
  void ht;
  return (
    <>
      <Stage>
        <g opacity={o0}>
          <HookFig m={M1} pink={0.25} ab={1} h={1} teal apex={apex}>
            <Lbl p={M1([3, -0.75])} text="b" color={AMB} size={64} />
          </HookFig>
        </g>
        <g opacity={o1}>
          <Pg p={[A, M, Tt]} m={TM} fill={BLUE} fo={0.3 * halves} stroke={BLUE} w={6} o={halves} />
          <Pg p={[M, B, Tt]} m={TM} fill={PINK} fo={0.3 * halves} stroke={PINK} w={6} o={halves} />
          <Pg p={[A, B, Tt]} m={TM} stroke={C.ink} w={7} />
          <Seg a={TM(Tt)} b={TM(M)} color={C.ink} w={6} o={d(1, 0.3)} />
          <Seg a={TM(Tt)} b={TM([3, 0])} color={VIO} w={8} dash={D} o={tick} />
          <RightMark at={TM([3, 0])} toward={TM(Tt)} along={TM([2, 0])} s={24} o={tick} />
          <Seg a={TM(A)} b={TM(M)} color={AMB} w={12} o={tick} />
          <Seg a={TM(M)} b={TM(B)} color={AMB} w={12} o={tick} />
          <Ticks p={TM(A)} q={TM(M)} n={1} color={C.ink} o={tick} />
          <Ticks p={TM(M)} q={TM(B)} n={1} color={C.ink} o={tick} />
          <Lbl p={TM([4, -0.7])} text="M" size={52} o={d(1, 0.3)} />
          <Lbl p={TM([3.4, 2.6])} text="h" color={VIO} size={56} o={tick} anchor="start" />
        </g>
        <g opacity={d(3, 0.02)}>
          <Grid m={GM} o={1} w={8} h={7} />
          <Pg p={L} m={GM} fill={BLUE} fo={0.16} stroke={C.ink} w={7} />
          <Seg a={GM(L[0])} b={GM(L[1])} color={AMB} w={14} o={d(3, 0.25)} />
          <Seg a={GM([4, 1])} b={GM([4, 6])} color={VIO} w={8} dash={D} o={d(3, 0.5)} />
          {[2, 3, 4, 5, 6].map((y, i) => (
            <circle key={y} cx={GM([4, y])[0]} cy={GM([4, y])[1]} r={11} fill={VIO} opacity={F(f, at(scene, 3, 0.5 + i * 0.1), 6)} />
          ))}
        </g>
        <g opacity={d(4, 0.2)}>
          <Pg p={[[0, 0], [12, 0], [12, 8], [0, 8]]} m={IM} stroke={C.ink} w={5} />
          <Pg p={[[0, 0], [12, 0], [7, 3]]} m={IM} fill={BLUE} fo={0.25} stroke={BLUE} w={5} />
          <Seg a={IM([7, 3])} b={IM([7, 0])} color={VIO} w={6} dash="10 8" />
          <circle cx={IM([7, 3])[0]} cy={IM([7, 3])[1]} r={8} fill={C.ink} />
          <Seg a={IM([0, 0])} b={IM([12, 0])} color={AMB} w={8} />
        </g>
      </Stage>
      <CTag y={700} start={at(scene, 0, 0.5)} out={w1} color={GRN} size={50}>same b, same h → same area</CTag>
      <Tag x={1100} y={250} start={at(scene, 1, 0.45)} out={w3} color={GRN} size={46}>cuts the area in half</Tag>
      <Tag x={1100} y={350} start={at(scene, 2, 0.45)} out={w3} color={AMB} size={46}>equal bases, same height</Tag>
      <Tag x={1100} y={250} start={at(scene, 3, 0.2)} out={at(scene, 4, 0)} color={AMB} size={46}>pick a flat base</Tag>
      <Row x={1000} y={260} tex={`${tH()} = \\dfrac{2\\,${tA()}}{${tB()}}`} start={at(scene, 4, 0.35)} size={88} />
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
const SM = view(140, 560, 62);
const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const toks: Tok[] = [
    { tex: tA(), show: F(f, at(scene, 1, 0.25), 10) },
    { tex: '=', show: F(f, at(scene, 1, 0.38), 10) },
    { tex: HALF, show: F(f, at(scene, 1, 0.5), 10) },
    { tex: tB(), show: F(f, at(scene, 1, 0.65), 10) },
    { tex: tH(), show: F(f, at(scene, 1, 0.8), 10) },
  ];
  const cards: [string, string][] = [
    ['Right triangle: straight', VIO],
    ['Box minus corners', AMB],
    ['Point inside: backwards', GRN],
  ];
  return (
    <>
      <Stage>
        <Proof2Fig m={SM} hgt={F(f, 6, 14)} rect={F(f, 12, 14)} split={F(f, 18, 14)} sp1={F(f, 24, 20)} sp2={F(f, 30, 20)} fs={52} />
      </Stage>
      <TokRow x={700} y={130} toks={toks} size={110} />
      <Say x={720} y={450} start={at(scene, 2, 0.15)} size={52} w={1150}>
        <span style={{ color: VIO }}>h</span> meets the base at 90°
      </Say>
      <Say x={720} y={530} start={at(scene, 2, 0.55)} size={52} w={1150}>
        it can <span style={{ color: TEAL }}>land outside</span>
      </Say>
      <Say x={720} y={630} start={at(scene, 3, 0.35)} size={50} w={1150} color={C.muted}>half of its b × h rectangle</Say>
      {cards.map(([t, c], i) => (
        <Tag key={t} x={[140, 740, 1230][i]} y={745} start={at(scene, 4, 0.2 + i * 0.22)} color={c} size={40}>
          {t}
        </Tag>
      ))}
      <SignOff start={at(scene, 5, 0.6)} text="Until next time, keep drawing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  formula: Formula,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  proof3: Proof3,
  proof4: Proof4,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Core Formula" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the proof2 picture, no numbers.
export const Thumb: React.FC = () => {
  const m = view(40, 540, 92);
  return (
    <ThumbFrame
      chip="AMC 8 Formula"
      lines={[
        'Why half',
        <span key="f">
          of <span style={{ color: AMB }}>b</span> × <span style={{ color: VIO }}>h</span>?
        </span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <Proof2Fig m={m} hgt={1} rect={1} split={1} sp1={1} sp2={1} fs={56} twin={0.16} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void [CHIME, Cross, FA, FB, FP, RX, RY, rotAll, Proof1Fig, MiniTri, win, tE, Proof3Fig];
