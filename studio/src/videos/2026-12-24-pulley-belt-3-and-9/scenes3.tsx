import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Check } from '../../lib/ui';
import { Arc, BASE, Belt, CHIME, Card, Chip, Dot, Eq, G0, GV, L, Lbl, ML, Poly, Pulleys, S0, SV, Seg, Square, TICK, V, VAR, win, pulse, PUR, GRN, ORG, BLUE, RED, GREY, YEL } from './parts';
import { Vert } from './scenes1';
import { at } from '../../lib/Explainer';

const { O1, O2, T1, T2 } = G0;

const RedX: React.FC = () => (
  <svg width={58} height={58} viewBox="0 0 58 58" style={{ flex: 'none' }}>
    <circle cx={29} cy={29} r={29} fill={RED} />
    <path d="M18 18 L40 40 M40 18 L18 40" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
  </svg>
);

/** One red trap card: choice letter, lines of maths. */
const Trap: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; i: number; letter: string; lines: string[]; size?: number }> = ({ scene, i, letter, lines, size = 50 }) => {
  const f = useCurrentFrame();
  const o = win(f, L(scene, i, 0.05), i < 4 ? L(scene, i + 1, 0.0) : undefined);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 980, top: 120, width: 900, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', display: 'flex', gap: 24, alignItems: 'center' }}>
      <div style={{ fontSize: 100, fontWeight: 900, color: RED, lineHeight: 1 }}>{letter}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>{lines.map((t, k) => <Tex key={k} tex={t} size={size} />)}</div>
      <RedX />
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BASE;
  const seg = (i: number) => win(f, L(scene, i, 0.0), i < 4 ? L(scene, i + 1, 0.0) : undefined);
  const e0 = seg(0), e1 = seg(1), e2 = seg(2), e3 = seg(3), e4 = seg(4);
  const small: V = { s: 64, ox: 1210, oy: 560 };
  const rem = ease(f, L(scene, 3, 0.5), 12);
  const flash = 0.25 + 0.75 * pulse(f, L(scene, 4, 0.5), 18);
  return (
    <>
      <Stage>
        <Pulleys v={v} />
        <Belt v={v} top={{ op: e4 > 0 ? 1 : e2 > 0 || e3 > 0 ? 0.35 : 0.25 }} bot={{ op: e4 > 0 ? 0 : e2 > 0 || e3 > 0 ? 0.35 : 0.25 }} big={{ op: e3 > 0 ? 0.35 : 0.25 }} small={{ op: e3 > 0 ? 0.35 : 0.25 }} />
        {/* C: half of each pulley, straight lines between the half circles */}
        <Arc v={v} c={O2} r={9} a0={-90} a1={90} color={RED} w={12} dash="16 10" op={e0 + e1} />
        <Arc v={v} c={O1} r={3} a0={90} a1={270} color={RED} w={12} dash="16 10" op={e0 + e1} />
        <Seg v={v} a={[0, 3]} b={[12, 9]} color={RED} w={12} dash="16 10" op={e0 + e1} />
        <Seg v={v} a={[0, -3]} b={[12, -9]} color={RED} w={12} dash="16 10" op={e0 + e1} />
        {/* D: straight pieces "12" */}
        <ML v={v} x={2.4} y={6.9} color={RED} op={e1}>12</ML>
        <ML v={v} x={2.4} y={-6.9} color={RED} op={e1}>12</ML>
        {/* line 3: the right triangle */}
        <Poly v={v} pts={[O1, S0, O2]} fill={YEL} op={e2} />
        <Seg v={v} a={O1} b={S0} color={PUR} w={10} op={e2} />
        <Seg v={v} a={O2} b={S0} color={BLUE} w={8} op={e2} />
        <Seg v={v} a={O1} b={O2} color={C.ink} w={5} op={e2} />
        <Square v={v} at={S0} u={[-0.866, -0.5]} w={[0.5, -0.866]} op={e2} />
        <ML v={v} x={6} y={-1.2} op={e2}>12</ML>
        <ML v={v} x={4.05} y={3.35} color={PUR} tex="6\sqrt3" op={e2} />
        {/* A: the two angles swapped */}
        <Arc v={v} c={O2} r={9} a0={60} a1={-60} color={RED} w={22} dash="22 12" op={e3 * 0.9 * (1 - rem)} />
        <Arc v={v} c={O1} r={3} a0={300} a1={60} color={RED} w={22} dash="14 8" op={e3 * 0.9 * (1 - rem)} />
        <Arc v={v} c={O2} r={9} a0={120} a1={-120} color={GRN} w={22} op={e3 * 0.9 * rem} />
        <Arc v={v} c={O1} r={3} a0={240} a1={120} color={ORG} w={22} op={e3 * 0.9 * rem} />
        <ML v={v} x={16.6} y={0} color={rem > 0.5 ? GRN : RED} op={e3} bg>{rem > 0.5 ? 'big: 240°' : 'big: 120°'}</ML>
        <ML v={v} x={1} y={-5.5} color={rem > 0.5 ? ORG : RED} op={e3} size={48} bg>{rem > 0.5 ? 'small: 120°' : 'small: 240°'}</ML>
        {/* B: only the top piece */}
        <Seg v={v} a={T1} b={T2} color={PUR} w={18} op={e4} />
        <Seg v={v} a={G0.T1b} b={G0.T2b} color={RED} w={14} dash="14 10" op={e4 * flash} />
      </Stage>
      <Trap scene={scene} i={0} letter="C" lines={['12\\sqrt3+9\\pi+3\\pi', '=12\\sqrt3+12\\pi']} />
      <Trap scene={scene} i={1} letter="D" lines={['2\\times12+9\\pi+3\\pi', '=24+12\\pi']} />
      <Trap scene={scene} i={2} letter="" lines={['\\text{straight piece}=6\\sqrt3<12']} />
      <Trap scene={scene} i={3} letter="A" lines={['12\\sqrt3+\\dfrac13\\cdot18\\pi+\\dfrac23\\cdot6\\pi', '=12\\sqrt3+6\\pi+4\\pi', '=12\\sqrt3+10\\pi']} size={44} />
      <Trap scene={scene} i={4} letter="B" lines={['6\\sqrt3+14\\pi']} />
      {/* line 1: two equal pulleys, where half works */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: e0 }}>
        <circle cx={small.ox} cy={small.oy} r={1.5 * 64} fill="rgba(110,125,175,0.10)" stroke="#b9bfce" strokeWidth={3} />
        <circle cx={small.ox + 4 * 64} cy={small.oy} r={1.5 * 64} fill="rgba(110,125,175,0.10)" stroke="#b9bfce" strokeWidth={3} />
        <Seg v={small} a={[0, 1.5]} b={[4, 1.5]} color={C.green} w={10} />
        <Seg v={small} a={[0, -1.5]} b={[4, -1.5]} color={C.green} w={10} />
        <Arc v={small} c={[0, 0]} r={1.5} a0={90} a1={270} color={C.green} w={10} />
        <Arc v={small} c={[4, 0]} r={1.5} a0={-90} a1={90} color={C.green} w={10} />
      </svg>
      <div style={{ opacity: e0 }}><Check x={1000} y={690} start={L(scene, 0, 0.5)}>half works here</Check></div>
      <Lbl x={980} y={350} size={52} color={C.muted} start={L(scene, 0, 0.3)} end={L(scene, 1, 0.0)}>two equal pulleys:</Lbl>
      {/* line 3 notes */}
      <Lbl x={980} y={300} size={56} color={BLUE} start={L(scene, 2, 0.2)} end={L(scene, 3, 0.0)}>12 = longest side</Lbl>
      <Lbl x={980} y={400} size={52} color={PUR} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.0)}>the straight piece is a shorter leg</Lbl>
      <Eq x={960} y={440} tex={'\\text{big pulley}\\to\\text{big angle: }240^\\circ>120^\\circ'} size={48} start={L(scene, 3, 0.55)} end={L(scene, 4, 0.0)} />
      <Lbl x={980} y={330} size={56} color={C.green} start={L(scene, 4, 0.6)}>the belt has two!</Lbl>
    </>
  );
};

// ================================================================== variant
const VarFig: React.FC<{ r15?: number; s24?: number; sol?: boolean }> = ({ r15 = 1, s24 = 1 }) => (
  <>
    <Pulleys v={VAR} g={GV} line={s24} />
    <Belt v={VAR} g={GV} w={10} />
    <Seg v={VAR} a={GV.O1} b={[0, -3]} color={C.ink} w={5} />
    <Seg v={VAR} a={GV.O2} b={[24, 15]} color={C.ink} w={5} op={r15} />
    <ML v={VAR} x={1.5} y={-1.6} color={PUR}>3</ML>
    <ML v={VAR} x={25.7} y={7.5} color={GRN} op={r15}>15</ML>
    <ML v={VAR} x={6} y={1.8} op={s24}>24</ML>
  </>
);

export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><VarFig r15={win(f, L(scene, 0, 0.7))} s24={win(f, L(scene, 1, 0.3))} /></Stage>
      <Lbl x={1000} y={150} size={64} start={L(scene, 0, 0.5)}>small radius 3</Lbl>
      <Lbl x={1000} y={250} size={64} start={L(scene, 0, 0.75)}>big radius 15</Lbl>
      <Lbl x={1000} y={350} size={64} start={L(scene, 1, 0.3)}>centers 24 apart</Lbl>
      <Lbl x={1000} y={500} size={96} weight={900} start={L(scene, 1, 0.7)}>Belt = ?</Lbl>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage><VarFig /></Stage>
    <Lbl x={1000} y={100} size={64} start={0}>radii 3 and 15,</Lbl>
    <Lbl x={1000} y={180} size={64} start={0}>centers 24 apart</Lbl>
    <Lbl x={1000} y={270} size={80} weight={900} start={0}>Belt = ?</Lbl>
    <Countdown scene={scene} seconds={5} x={1420} y={640} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = VAR;
  const g = GV;
  const a2 = L(scene, 2, 0.1), a3 = L(scene, 3, 0.1);
  const lit = ease(f, L(scene, 1, 0.3), 10);
  return (
    <>
      <Stage>
        <Pulleys v={v} g={g} />
        <Poly v={v} pts={[O1, SV, g.O2]} fill={YEL} op={ease(f, L(scene, 0, 0.25), 12)} />
        <Belt v={v} g={g} w={10} top={{ op: 0.35 + 0.65 * lit }} bot={{ op: 0.35 + 0.65 * lit }} big={{ op: 0.35 }} small={{ op: 0.35 }} />
        <Seg v={v} a={O1} b={g.T1} color={C.ink} w={5} op={win(f, L(scene, 0, 0.1))} />
        <Seg v={v} a={g.O2} b={g.T2} color={C.ink} w={5} op={win(f, L(scene, 0, 0.1))} />
        <Seg v={v} a={O1} b={SV} color={PUR} w={9} op={win(f, L(scene, 0, 0.25))} />
        <Seg v={v} a={g.O2} b={SV} color={BLUE} w={8} op={win(f, L(scene, 0, 0.25))} />
        <Square v={v} at={SV} u={[-0.866, -0.5]} w={[0.5, -0.866]} size={14} op={win(f, L(scene, 0, 0.3))} />
        <ML v={v} x={23.4} y={5.2} color={BLUE} op={win(f, L(scene, 0, 0.3))}>12</ML>
        <Arc v={v} c={g.O2} r={4} a0={120} a1={180} color={BLUE} w={7} p={ease(f, L(scene, 0, 0.6), 14)} />
        <ML v={v} x={18.6} y={2.7} color={BLUE} op={win(f, L(scene, 0, 0.7))}>60°</ML>
        <ML v={v} x={5.5} y={9.8} size={52} color={PUR} tex="12\sqrt3" op={win(f, L(scene, 1, 0.4))} />
        <Arc v={v} c={g.O2} r={15} a0={120} a1={-120} color={GRN} w={20} p={ease(f, a2, 50)} op={0.9} />
        <Arc v={v} c={O1} r={3} a0={240} a1={120} color={ORG} w={20} p={ease(f, a3, 40)} op={0.9} />
      </Stage>
      <Eq x={1000} y={130} tex={'15-3=12=\\tfrac12\\cdot24'} size={72} start={L(scene, 0, 0.3)} />
      <Eq x={1000} y={235} tex={'\\sqrt{24^2-12^2}=\\sqrt{432}=12\\sqrt3'} size={52} start={L(scene, 1, 0.1)} />
      <Eq x={1000} y={315} tex={'2\\times12\\sqrt3=24\\sqrt3'} start={L(scene, 1, 0.6)} />
      <Eq x={1000} y={405} tex={'\\tfrac23\\times30\\pi=20\\pi'} size={68} start={L(scene, 2, 0.5)} />
      <Eq x={1000} y={530} tex={'\\tfrac13\\times6\\pi=2\\pi'} size={68} start={L(scene, 3, 0.5)} />
      <Check x={1000} y={650} start={L(scene, 4, 0.3)}><Tex tex={'24\\sqrt3+22\\pi'} size={64} color={C.green} /></Check>
      <Sequence from={L(scene, 4, 0.8)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ================================================================== recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BASE;
  const a = L(scene, 0, 0.3), b = L(scene, 1, 0.1), c = L(scene, 1, 0.6);
  return (
    <>
      <Stage>
        <Pulleys v={v} />
        <Belt v={v} top={{ op: 0.4 }} bot={{ op: 0.4 }} big={{ op: 0.3 }} small={{ op: 0.3 }} />
        <Poly v={v} pts={[O1, S0, O2]} fill={YEL} />
        <Seg v={v} a={O2} b={S0} color={BLUE} w={12} p={ease(f, a, 14)} />
        <Seg v={v} a={O1} b={O2} color="#111827" w={10} p={ease(f, b, 14)} />
        <Seg v={v} a={O1} b={S0} color={PUR} w={12} p={ease(f, c, 14)} />
        <Square v={v} at={S0} u={[-0.866, -0.5]} w={[0.5, -0.866]} />
        <Arc v={v} c={O2} r={2.4} a0={120} a1={180} color={C.green} w={9} p={ease(f, L(scene, 1, 0.75), 14)} op={0.6 + 0.4 * pulse(f, L(scene, 1, 0.75), 30)} />
      </Stage>
      <Row y={150} color={BLUE} start={a}>difference of radii</Row>
      <Row y={250} color="#111827" start={b}>distance between centers</Row>
      <Row y={350} color={PUR} start={c}>straight piece</Row>
      <Card x={1000} y={480} w={860} start={L(scene, 1, 0.8)}><span style={{ color: C.green, fontSize: 50, fontWeight: 800 }}>Is one leg half of the longest side? Then 60° between them.</span></Card>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const Row: React.FC<{ y: number; color: string; start: number; children: React.ReactNode }> = ({ y, color, start, children }) => (
  <Lbl x={1000} y={y} size={56} color={C.ink} start={start}>
    <span style={{ display: 'inline-block', width: 34, height: 34, borderRadius: 10, background: color, marginRight: 22, verticalAlign: 'middle' }} />
    {children}
  </Lbl>
);
void Chip; void Dot; void T1; void T2; void GREY;
