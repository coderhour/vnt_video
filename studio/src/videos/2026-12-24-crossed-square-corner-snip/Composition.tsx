import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at as z } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Confetti, Text } from '../../lib/ui';
import {
  A, B, Bo, CHIME, CHOICES, ChipRow, Cc, CORNER, Counter, Cross, D, Dot, Fig, GRN, HALVES, INK, L, M, Par, type Pt, type PF, Poly, QUARTERS, QuestionCard, R, Seq, SLUG, T, TICK, Tag, U, VIO, X, Y, countAt, pts, win,
} from './parts';

export { SLUG };
const RX = 880;
const rowIn = (f: number, t: number) => fadeUp(f, t, 12);

// ------------------------------------------------------------ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return <Fig ox={680} oy={800} cutP={ease(f, z(scene, 0, 0.42), 22)} cut={ease(f, z(scene, 0, 0.42), 4)} />;
};

// ------------------------------------------------------------ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = ease(f, z(scene, 2, 0.3));
  return (
    <>
      <Fig pulseDiag={win(f, z(scene, 1, 0.55), z(scene, 1, 0.9))} pulseCut={win(f, z(scene, 2, 0.55), z(scene, 2, 0.95))}>
        {(P) => <><Dot P={P} p={L} a={dots} c={GRN} /><Dot P={P} p={Bo} a={dots} c={GRN} /></>}
      </Fig>
      <QuestionCard x={RX} y={130} w={990} size={44} o={ease(f, z(scene, 0, 0.1), 14)} />
      <ChipRow x={RX} y={470} show={(i) => z(scene, 4, 0.12 + 0.15 * i)} />
    </>
  );
};

// ------------------------------------------------------------ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const half = ease(f, z(scene, 1, 0.3), 14);
  return (
    <>
      <Fig>
        {(P) => (
          <>
            <Poly P={P} ps={[D, Cc, B]} c={C.muted} fill={0.2} a={half} w={6} />
            <Poly P={P} ps={QUARTERS[0]} draw={ease(f, z(scene, 0, 0.15), 60)} a={1 - half * 0.5} />
            <Poly P={P} ps={QUARTERS[1]} a={half} c={C.muted} fill={0.15} w={6} />
          </>
        )}
      </Fig>
      <Text x={RX} y={250} w={980} size={50} style={rowIn(f, z(scene, 0, 0.1))}>Every side of the triangle must lie on a line we drew.</Text>
      <Text x={RX} y={470} w={980} size={50} style={rowIn(f, z(scene, 1, 0.1))}>Small pieces can join up into a bigger triangle.</Text>
    </>
  );
};

// ------------------------------------------------------------ try1 / try2
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig />
    <QuestionCard x={760} y={100} w={620} size={36} />
    <div style={{ position: 'absolute', left: 760, top: 450, width: 620, display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 48, fontWeight: 800 }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ background: C.card, border: `4px solid ${C.line}`, borderRadius: 16, padding: '6px 16px' }}><span style={{ color: C.muted, fontSize: 34, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}</div>
      ))}
    </div>
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ------------------------------------------------------------ sol1-old
const Old: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q0 = z(scene, 1, 0.08), qs = 40, h0 = z(scene, 2, 0.1), hs = 38;
  const nq = countAt(f, q0, qs, 4), nh = countAt(f, h0, hs, 4);
  const x3 = ease(f, z(scene, 3, 0.25), 12);
  return (
    <>
      <Fig cut={1 - ease(f, z(scene, 0, 0.45), 18)}>
        {(P) => (
          <>
            <Seq P={P} items={QUARTERS} start={q0} step={qs} end={z(scene, 2, 0)} />
            <Seq P={P} items={HALVES} start={h0} step={hs} end={z(scene, 3, 0)} />
            <g opacity={x3 * (1 - 0 * x3)}>
              <Poly P={P} ps={QUARTERS[0]} c={C.red} fill={0.15} a={x3} />
              <Poly P={P} ps={QUARTERS[1]} c={C.red} fill={0.15} a={x3} />
              <Poly P={P} ps={QUARTERS[2]} c={C.red} fill={0.15} a={x3} />
            </g>
            <Cross x={P(M)[0] + 2 * U * 0.5} y={P(M)[1] + 2 * U * 0.1} a={x3} />
          </>
        )}
      </Fig>
      {nq > 0 && f < z(scene, 2, 0.05) && <Counter x={RX + 100} y={250} n={nq} label="quarters" />}
      {nh > 0 && f >= z(scene, 2, 0.05) && f < z(scene, 3, 0.1) && <Counter x={RX + 100} y={250} n={nh} label="half squares" />}
      <Text x={RX} y={250} w={980} size={50} style={rowIn(f, z(scene, 3, 0.05))}>Three quarters together: not a triangle.</Text>
      <div style={{ position: 'absolute', left: RX + 100, top: 520, whiteSpace: 'nowrap', ...rowIn(f, z(scene, 3, 0.6)) }}><Tex tex="4 + 4 = 8" size={110} color={INK} /></div>
    </>
  );
};

// ------------------------------------------------------------ sol1-new
const LINES = ['left', 'bottom', 'diagonal'];
const New: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.75 * ease(f, z(scene, 2, 0.45));
  const par = ease(f, z(scene, 2, 0.15));
  const nHalf = countAt(f, z(scene, 5, 0.12), z(scene, 5, 0.5) - z(scene, 5, 0.12), 2);
  const n = f < z(scene, 4, 0.1) ? 0 : f < z(scene, 5, 0.12) ? 1 : 1 + nHalf;
  const pr = (i: number, t: number, s: string) => <Tag key={i} x={RX} y={500 + 90 * i} start={t} size={44}>{s}</Tag>;
  return (
    <>
      <Fig cutC={VIO} cutP={ease(f, z(scene, 0, 0.2), 24)} cut={ease(f, z(scene, 0, 0.2), 4)} dim={dim}>
        {(P) => (
          <>
            {[L, Bo, X].map((p, i) => <Dot key={i} P={P} p={p} a={ease(f, z(scene, 1, 0.3 + 0.22 * i), 8)} />)}
            <Par P={P} p={[0.5, 1.5]} a={par} />
            <Par P={P} p={[3, 1]} a={par} />
            <Poly P={P} ps={CORNER} c={VIO} a={ease(f, z(scene, 4, 0.2), 12) * (1 - 0.6 * ease(f, z(scene, 5, 0.1), 10))} />
            <Poly P={P} ps={[A, L, X]} c={VIO} a={win(f, z(scene, 5, 0.12), z(scene, 5, 0.46))} />
            <Poly P={P} ps={[A, Bo, X]} c={VIO} a={ease(f, z(scene, 5, 0.5), 10)} />
          </>
        )}
      </Fig>
      {LINES.map((s, i) => <Tag key={s} x={RX + i * 260 - (i === 2 ? 0 : 0)} y={260} start={z(scene, 3, 0.15 + 0.25 * i)} size={46}>{s}</Tag>)}
      {pr(0, z(scene, 4, 0.2), 'left + bottom')}
      {pr(1, z(scene, 5, 0.15), 'left + diagonal')}
      {pr(2, z(scene, 5, 0.55), 'bottom + diagonal')}
      <Counter x={1440} y={470} n={n} label="new triangles" c={VIO} />
    </>
  );
};

// ------------------------------------------------------------ sol1-total
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = z(scene, 1, 0.3);
  return (
    <>
      <Fig cutC={VIO} />
      <div style={{ position: 'absolute', left: RX, top: 270, whiteSpace: 'nowrap', display: 'flex', gap: 40, alignItems: 'center' }}>
        <div style={rowIn(f, z(scene, 0, 0.2))}><Tex tex="8 + 3" size={130} color={INK} /></div>
        <div style={rowIn(f, z(scene, 1, 0.1))}><Tex tex="= 11" size={130} color={C.green} /></div>
      </div>
      <ChipRow x={RX} y={560} show={() => -30} good={3} goodAt={d} />
      <Confetti x={1300} y={420} start={d} seed={11} />
      <Sequence from={z(scene, 1, 0.9)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ------------------------------------------------------------ sol2: six pieces
type Piece = { id: string; ps: Pt[] };
const PIECES: Piece[] = [
  { id: 't1', ps: [A, L, X] }, { id: 't2', ps: [A, Bo, X] }, { id: 'top', ps: [D, Cc, M] },
  { id: 'right', ps: [B, Cc, M] }, { id: 'left', ps: [L, D, M, X] }, { id: 'bottom', ps: [Bo, B, M, X] },
];
const cen = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
const PiecesFig: React.FC<{ apart: number; col: Record<string, string>; grey?: number; dots?: number }> = ({ apart, col, grey = 0, dots = 0 }) => (
  <Fig cut={0} diag={0} dim={0} sides={0}>
    {(P: PF) => (
      <>
        {PIECES.map(({ id, ps }) => {
          const c = cen(ps), o: Pt = [(c[0] - 2) * 0.1 * apart, (c[1] - 2) * 0.1 * apart];
          const Q: PF = ([x, y]) => P([x + o[0], y + o[1]]);
          const four = ps.length === 4, k = col[id];
          return (
            <g key={id}>
              <Poly P={Q} ps={ps} c={k ?? (four && grey > 0 ? C.muted : INK)} fill={k ? 0.32 : four && grey ? 0.18 : 0} w={k ? 9 : 5} />
              {four && ps.map((p, i) => <Dot key={i} P={Q} p={p} c={C.muted} a={dots} r={11} />)}
            </g>
          );
        })}
      </>
    )}
  </Fig>
);
const TRow: React.FC<{ y: number; k: string; v: string; start: number }> = ({ y, k, v, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 30, alignItems: 'baseline', fontSize: 54, fontWeight: 800, ...rowIn(f, start) }}>
      <div style={{ width: 280 }}>{k}</div><div style={{ color: C.muted }}>→</div><div style={{ color: GRN, fontSize: 70, fontWeight: 900 }}>{v}</div>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = GRN, V = VIO, col: Record<string, string> = {};
  const one = (id: string, t: number, t2?: number) => { if (f >= t && (t2 === undefined || f < t2)) col[id] = G; };
  // line 2: the four one-piece triangles in turn, then the two four-sided ones go grey
  const s1 = (i: number) => z(scene, 1, 0.1 + 0.17 * i);
  ['top', 'right', 't1', 't2'].forEach((id, i) => { if (f >= s1(i) && f < z(scene, 2, 0)) col[id] = i === countAt(f, s1(0), s1(1) - s1(0), 4) - 1 ? G : '#9be3c6'; });
  const grey = ease(f, z(scene, 1, 0.78), 10) * (1 - ease(f, z(scene, 2, 0), 6) * 0);
  const hl = (ids: string[], a: number, b: number, c = V) => { if (f >= a && f < b) ids.forEach((id) => (col[id] = c)); };
  hl(['t1', 't2'], z(scene, 2, 0.1), z(scene, 2, 0.5)); hl(['top', 'right'], z(scene, 2, 0.5), z(scene, 3, 0));
  hl(['t1', 'left'], z(scene, 3, 0.1), z(scene, 3, 0.55)); hl(['t2', 'bottom'], z(scene, 3, 0.55), z(scene, 4, 0));
  hl(['top', 't1', 'left'], z(scene, 5, 0.15), z(scene, 5, 0.5)); hl(['bottom', 't2', 'right'], z(scene, 5, 0.5), z(scene, 6, 0));
  hl(['t1', 't2', 'left', 'bottom'], z(scene, 6, 0.15), z(scene, 7, 0));
  void one;
  return (
    <>
      <PiecesFig apart={ease(f, z(scene, 0, 0.45), 24)} col={col} grey={grey} dots={grey} />
      <TRow y={240} k="1 piece" v="4" start={z(scene, 4, 0.2)} />
      <TRow y={330} k="2 pieces" v="4" start={z(scene, 4, 0.65)} />
      <TRow y={420} k="3 pieces" v="2" start={z(scene, 5, 0.85)} />
      <TRow y={510} k="4 pieces" v="1" start={z(scene, 6, 0.8)} />
      <div style={{ position: 'absolute', left: RX, top: 610, whiteSpace: 'nowrap', ...rowIn(f, z(scene, 7, 0.1)) }}><Tex tex="4 + 4 + 2 + 1 = 11" size={86} color={C.green} /></div>
      <Tag x={RX} y={745} start={z(scene, 8, 0.45)} c={GRN} size={40}>Best when you can see every piece</Tag>
    </>
  );
};

// ------------------------------------------------------------ traps
const Card: React.FC<{ a: number; b?: number; letter: string; n: string; line1: string; line2?: string }> = ({ a, b, letter, n, line1, line2 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: RX, top: 230, opacity: o }}>
      <div style={{ fontSize: 100, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}><span style={{ color: C.muted, fontSize: 64, marginRight: 20 }}>{letter}</span>{n}</div>
      <div style={{ fontSize: 48, fontWeight: 700, width: 980, marginTop: 14 }}>{line1}</div>
      {line2 && <div style={{ fontSize: 48, fontWeight: 700, width: 980, marginTop: 10, color: C.red }}>{line2}</div>}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = z(scene, 1, 0), t2 = z(scene, 2, 0), t3 = z(scene, 3, 0), t4 = z(scene, 4, 0);
  const noCut = f < t1;
  const pair = (i: number, s: string, t: number) => <Tag key={i} x={RX} y={580 + 88 * i} start={t} size={44}>{s}</Tag>;
  return (
    <>
      <Fig cutC={VIO} cut={noCut ? 0 : 1} pulseDiag={win(f, z(scene, 0, 0.3), z(scene, 0, 0.8))}>
        {(P) => (
          <>
            <Poly P={P} ps={CORNER} c={GRN} a={win(f, t1 + 20, t2)} />
            <Poly P={P} ps={[A, L, X]} c={C.red} a={win(f, t1 + 60, t2)} fill={0.15} dash />
            <Poly P={P} ps={[A, Bo, X]} c={C.red} a={win(f, t1 + 60, t2)} fill={0.15} dash />
            <Poly P={P} ps={[A, L, X]} c={GRN} a={win(f, t2 + 20, t3)} />
            <Poly P={P} ps={[A, Bo, X]} c={GRN} a={win(f, t2 + 20, t3)} />
            <Poly P={P} ps={CORNER} c={C.red} a={win(f, t2 + 60, t3)} fill={0.1} dash />
          </>
        )}
      </Fig>
      <Card a={0} b={t1} letter="A" n="8" line1="Only the diagonals. The short segment is ignored." />
      <Card a={t1} b={t2} letter="B" n="9" line1="The corner triangle is counted." line2="Its two halves are missing." />
      <Card a={t2} b={t3} letter="C" n="10" line1="The two halves are counted." line2="The whole corner triangle is missing." />
      <Card a={t3} letter="E" n="12" line1="A 4th new triangle?" />
      {LINES.map((s, i) => <Tag key={s} x={RX + i * 260} y={480} start={t3 + 40 + 20 * i} size={42}>{s}</Tag>)}
      {pair(0, 'left + bottom', t4 + 20)}
      {pair(1, 'left + diagonal', z(scene, 4, 0.3))}
      {pair(2, 'bottom + diagonal', z(scene, 4, 0.45))}
      <Tag x={1400} y={668} start={z(scene, 4, 0.7)} c={C.red} size={44}>no 4th pair</Tag>
    </>
  );
};

// ------------------------------------------------------------ variant / try2 / answer
const VQ: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: 'absolute', left: 760, top: 110, width: 620, opacity: o, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: 40, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Add one more segment, joining the midpoints of the top side and the right side. How many triangles are in the figure now?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig cutC={VIO} cut2P={ease(f, z(scene, 0, 0.45), 24)} />
      <VQ o={ease(f, z(scene, 0, 0.1), 12)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig cutC={VIO} cut2P={1} />
    <VQ />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);
const VRow: React.FC<{ y: number; k: string; v: string; start: number; c?: string }> = ({ y, k, v, start, c = INK }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 30, alignItems: 'baseline', fontSize: 50, fontWeight: 800, ...rowIn(f, start) }}>
      <div style={{ width: 400 }}>{k}</div><div style={{ color: c, fontSize: 80, fontWeight: 900 }}>{v}</div>
    </div>
  );
};
const TR_TOP: Pt[][] = [[T, Cc, R], [T, Cc, Y], [R, Cc, Y]];
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const par = ease(f, z(scene, 2, 0.25));
  const n = countAt(f, z(scene, 1, 0.12), 38, 3);
  const d = z(scene, 4, 0.5);
  return (
    <>
      <Fig cutC={VIO} cut2P={1}>
        {(P) => (
          <>
            <Poly P={P} ps={CORNER} c={VIO} a={win(f, z(scene, 0, 0.6), z(scene, 1, 0))} />
            <Seq P={P} items={TR_TOP} start={z(scene, 1, 0.12)} step={38} c={VIO} end={z(scene, 2, 0)} />
            <Par P={P} p={[0.5, 1.5]} a={par} />
            <Par P={P} p={[2.5, 3.5]} a={par} />
          </>
        )}
      </Fig>
      <VRow y={230} k="old lines" v="8" start={z(scene, 0, 0.15)} />
      <VRow y={330} k="first segment" v="3" start={z(scene, 0, 0.65)} c={VIO} />
      <VRow y={430} k="second segment" v="3" start={z(scene, 1, 0.7)} c={VIO} />
      {f < z(scene, 2, 0) && <Counter x={1500} y={230} n={n} label="top right" c={VIO} />}
      <Text x={RX} y={560} w={980} size={46} style={rowIn(f, z(scene, 2, 0.4))}>Parallel: they never meet.</Text>
      <div style={{ position: 'absolute', left: RX, top: 640, whiteSpace: 'nowrap', display: 'flex', gap: 40, alignItems: 'center' }}>
        <div style={rowIn(f, z(scene, 3, 0.45))}><Tex tex="8 + 3 + 3" size={100} color={INK} /></div>
        <div style={rowIn(f, z(scene, 4, 0.1))}><Tex tex="= 14" size={100} color={C.green} /></div>
      </div>
      <Confetti x={1500} y={700} start={d} seed={5} />
      <Sequence from={z(scene, 4, 0.9)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ------------------------------------------------------------ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, z(scene, 2, 0), 10);
  return (
    <>
      <div style={{ opacity: out }}>
        <Fig cutC={VIO}>{(P) => [L, Bo, X].map((p, i) => <Dot key={i} P={P} p={p} a={ease(f, z(scene, 0, 0.5 + 0.12 * i), 8)} />)}</Fig>
        <Tag x={RX} y={260} start={z(scene, 0, 0.1)} c={INK} size={48}>old lines: count first</Tag>
        <Tag x={RX} y={380} start={z(scene, 0, 0.5)} c={VIO} size={48}>new line: what does it add?</Tag>
        <Tag x={RX} y={540} start={z(scene, 1, 0.2)} c={VIO} size={48}>use the lines it touches</Tag>
      </div>
      <SignOff start={z(scene, 2, 0.1)} text="Happy snipping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-old': Old, 'sol1-new': New, 'sol1-total': Total,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the plain figure, big, the short segment in purple. No triangle filled, no number. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Did You', 'Miss', <span key="s" style={{ color: C.red }}>Some?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Fig w={660} h={600} ox={50} oy={580} lw={8} cutC={VIO} />
    </div>
  </ThumbFrame>
);
