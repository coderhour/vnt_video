import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Proof1Fig, Proof2Fig, Proof3Fig, BLUE, type P1, type P2, type P3 } from './figs';
import { AMB, CHIME, Chime, Eq, Mk, Say, Tag, TokRow, VIO, cl, pulse, tA, tB, view, win, type Tok } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
const A = tA();
const B = tB();

// ---------- the three formula rows (formulas scene, summary, thumbnail) ----------
const ROW_TEX: Record<1 | 2 | 3, string[]> = {
  1: [`(${A}+${B})^2`, '=', `${A}^2`, '+', `2${A}${B}`, '+', `${B}^2`],
  2: [`(${A}-${B})^2`, '=', `${A}^2`, '-', `2${A}${B}`, '+', `${B}^2`],
  3: [`${A}^2`, '-', `${B}^2`, '=', `(${A}-${B})`, `(${A}+${B})`],
};
/** show: per token, 0..1 (default all shown). hl: per token highlight 0..1. */
export const rowToks = (k: 1 | 2 | 3, show: number[] = [], hl: number[] = []): Tok[] =>
  ROW_TEX[k].map((tex, i) => ({ tex, show: show[i] ?? 1, hl: hl[i] ?? 0 }));

export const NumBadge: React.FC<{ n: number; x: number; y: number; start: number; size?: number }> = ({ n, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, background: C.violet, color: '#fff', fontSize: size * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...s }}>
      {n}
    </div>
  );
};

const Center: React.FC<{ y: number; start: number; out?: number; children: React.ReactNode }> = ({ y, start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 70, whiteSpace: 'nowrap', ...s, opacity: o }}>
      {children}
    </div>
  );
};

const Stopwatch: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
    <svg width={130} height={150} viewBox="0 0 130 150">
      <rect x={52} y={4} width={26} height={16} rx={5} fill={C.ink} />
      <circle cx={65} cy={86} r={54} fill={C.card} stroke={C.ink} strokeWidth={9} />
      <path d="M65 86 L65 50" stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
      <path d="M65 86 L88 98" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
    </svg>
    <span style={{ fontSize: 76, fontWeight: 900 }}>10 s</span>
  </div>
);
const NoCalc: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
    <svg width={130} height={150} viewBox="0 0 130 150">
      <rect x={16} y={8} width={98} height={134} rx={14} fill={C.card} stroke={C.ink} strokeWidth={8} />
      <rect x={30} y={22} width={70} height={26} rx={6} fill={C.line} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={40 + c * 25} cy={72 + r * 26} r={7} fill={C.ink} />))}
      <path d="M10 140 L120 10" stroke={C.red} strokeWidth={13} strokeLinecap="round" />
    </svg>
    <span style={{ fontSize: 60, fontWeight: 900, color: C.red }}>no calculator</span>
  </div>
);

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const t2 = at(scene, 1, 0.0);
  const rowSize = 54;
  return (
    <>
      <Center y={150} start={0}>
        <Tex tex="101^2 - 99^2 = \;?" size={140} />
      </Center>
      <Center y={420} start={at(scene, 0, 0.45)} out={t2}>
        <Stopwatch />
        <NoCalc />
      </Center>
      <Center y={330} start={t2 + 4}>
        <span style={{ fontSize: 108, fontWeight: 900 }}>
          Factoring <span style={{ color: VIO }}>Identities</span>
        </span>
      </Center>
      {[1, 2, 3].map((k) => (
        <Center key={k} y={480 + (k - 1) * 105} start={t2 + 18 + k * 10}>
          <div style={{ position: 'relative', width: 720, height: 90 }}>
            <TokRow x={0} y={0} toks={rowToks(k as 1 | 2 | 3)} size={rowSize} />
          </div>
        </Center>
      ))}
    </>
  );
};

// ---------- small figure thumbnails ----------
export const MiniFigs: React.FC<{ x: number; y: number; k: number; start: number; label?: boolean }> = ({ x, y, k, start, label }) => {
  const f = useCurrentFrame();
  const m = view(x, y, k === 3 ? 17 : 18);
  const fs = label ? 20 : 0.01;
  return (
    <g opacity={ease(f, start, 12)}>
      <g>
        {k === 1 && <Proof1Fig m={m} p={{ tint: 1, fs }} />}
        {k === 2 && <Proof2Fig m={m} p={{ tgt: 0, topTint: 1, top: 1, rightTint: 1, right: 1, fs }} />}
        {k === 3 && <Proof3Fig m={m} p={{ cut: 1, cfade: 1, s1: 1, s2: 1, s3: 1, s4: 1, green: 1, fs }} />}
      </g>
    </g>
  );
};

export const Formulas: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = (l: number, fr: number[]) => fr.map((t) => F(f, at(scene, l, t), 10));
  const rows: [1 | 2 | 3, number[]][] = [
    [1, [0.2, 0.38, 0.42, 0.55, 0.62, 0.78, 0.83]],
    [2, [0.2, 0.38, 0.42, 0.55, 0.62, 0.78, 0.83]],
    [3, [0.32, 0.42, 0.46, 0.62, 0.68, 0.84]],
  ];
  const hlA = (l: number, fr: number[]) => fr.map((t) => pulse(f, at(scene, l, t), at(scene, l, t + 0.08)));
  const y = (k: number) => 190 + k * 165;
  const arrow = F(f, at(scene, 3, 0.5));
  return (
    <>
      {rows.map(([k, fr], i) => (
        <div key={k}>
          <NumBadge n={k} x={70} y={y(i) + 18} start={at(scene, i, 0.05)} />
          <TokRow x={160} y={y(i)} toks={rowToks(k, sh(i, fr), hlA(i, fr))} size={72} />
        </div>
      ))}
      <Stage>
        <MiniFigs x={1500} y={y(0) + 118} k={1} start={at(scene, 0, 0.6)} />
        <MiniFigs x={1500} y={y(1) + 118} k={2} start={at(scene, 1, 0.6)} />
        <MiniFigs x={1450} y={y(2) + 118} k={3} start={at(scene, 2, 0.8)} />
      </Stage>
      <Tag x={170} y={y(2) + 130} start={at(scene, 2, 0.2)} color={VIO} size={46}>
        difference of squares
      </Tag>
      <Tag x={170} y={y(2) + 225} start={at(scene, 3, 0.15)} color={C.primary} size={52}>
        any numbers a, b
      </Tag>
      <div style={{ position: 'absolute', left: 800, top: y(2) + 124, display: 'flex', gap: 40, opacity: arrow, fontSize: 48, fontWeight: 900 }}>
        <span style={{ color: C.muted }}>→ multiply out</span>
        <span style={{ color: C.muted }}>← factor</span>
      </div>
    </>
  );
};

// =====================================================================================
// check: 101² − 99²
// =====================================================================================
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = F(f, at(scene, 2, 0.55), 8);
  const X = 1000;
  const sz = 56;
  const tagBox = (x: number, color: string, txt: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: 150, width: 56, height: 56, borderRadius: 28, background: color, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start) }}>{txt}</div>
  );
  return (
    <>
      <Eq x={90} y={215} start={at(scene, 0, 0.3)} tex="101^2 - 99^2" size={80} />
      {tagBox(138, VIO, 'a', at(scene, 0, 0.55))}
      {tagBox(431, AMB, 'b', at(scene, 0, 0.8))}
      <Eq x={90} y={350} start={at(scene, 1, 0.15)} tex={`= (101 - 99)(101 + 99)`} size={72} />
      <Eq x={90} y={480} start={at(scene, 2, 0.1)} tex="= 2 \times 200" size={72} />
      <Eq x={90} y={610} start={at(scene, 2, 0.55)} tex="= 400" size={110} color={C.green} />
      {done > 0 && <Confetti x={430} y={680} start={at(scene, 2, 0.55)} seed={3} />}
      <Chime at={at(scene, 2, 0.94)} />
      <Tag x={X} y={150} start={at(scene, 3, 0.0)} color={C.muted} size={44}>
        check
      </Tag>
      <Eq x={X} y={260} start={at(scene, 3, 0.2)} tex="101^2 = 10201" size={sz} />
      <Eq x={X} y={365} start={at(scene, 3, 0.45)} tex="99^2 = 9801" size={sz} />
      <Eq x={X} y={500} start={at(scene, 3, 0.75)} tex="10201 - 9801 = 400" size={sz} />
      <Mk x={X + 660} y={510} ok start={at(scene, 3, 0.95)} />
    </>
  );
};

// =====================================================================================
// proof 1: (a + b)²
// =====================================================================================
const M1 = view(190, 745, 80);
const PX1 = 930;
export const proof1State = (f: number, scene: Scene): P1 => {
  const t0 = at(scene, 2, 0.12);
  const slide = (i: number) => F(f, t0 + i * 36, 28);
  const back = F(f, at(scene, 3, 0.86), 24);
  const sep = [0, 1, 2, 3].map((i) => slide(i) * (1 - back)) as [number, number, number, number];
  const gl = (a: number, b: number) => pulse(f, at(scene, 3, a), at(scene, 3, b));
  return {
    draw: F(f, at(scene, 0, 0.0), 26),
    ab: F(f, at(scene, 0, 0.35)),
    centre: F(f, at(scene, 0, 0.55)),
    seg: F(f, at(scene, 1, 0.12)),
    cuts: F(f, at(scene, 1, 0.5), 26),
    tint: F(f, at(scene, 2, 0.0), 20),
    lab: F(f, at(scene, 2, 0.12)),
    sep,
    glow: [gl(0.2, 0.33), gl(0.78, 0.9), Math.max(gl(0.42, 0.62), 0), gl(0.42, 0.62)],
  };
};
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = proof1State(f, scene);
  const fr = [0.12, 0.22, 0.33, 0.42, 0.62, 0.68];
  const toks: Tok[] = [
    { tex: `(${A}+${B})^2`, show: F(f, at(scene, 3, 0.08), 10) },
    { tex: '=', show: F(f, at(scene, 3, 0.14), 10) },
    { tex: `${A}^2`, show: F(f, at(scene, 3, fr[1]), 10), hl: st.glow![0] },
    { tex: '+', show: F(f, at(scene, 3, fr[2]), 10) },
    { tex: `2${A}${B}`, show: F(f, at(scene, 3, fr[3]), 10), hl: st.glow![3] },
    { tex: '+', show: F(f, at(scene, 3, fr[4]), 10) },
    { tex: `${B}^2`, show: F(f, at(scene, 3, fr[5]), 10), hl: st.glow![1] },
  ];
  return (
    <>
      <Stage>
        <Proof1Fig m={M1} p={st} />
      </Stage>
      <Eq x={PX1} y={170} start={at(scene, 0, 0.62)} tex={`\\text{area} = (${A}+${B})^2`} size={64} />
      <Tag x={PX1} y={300} start={at(scene, 1, 0.5)} out={at(scene, 2, 0.0)} color={C.muted} size={40}>
        cut along the dashed lines
      </Tag>
      <TokRow x={PX1} y={430} toks={toks} size={60} />
      <Mk x={PX1 + 20} y={540} ok start={at(scene, 3, 0.92)} />
    </>
  );
};

// =====================================================================================
// proof 2: (a − b)²
// =====================================================================================
const M2 = view(170, 745, 80);
const PX2 = 990;
export const proof2State = (f: number, scene: Scene): P2 => ({
  draw: F(f, at(scene, 0, 0.0), 24),
  sideA: F(f, at(scene, 0, 0.2)),
  inA2: F(f, at(scene, 0, 0.45)),
  tgt: F(f, at(scene, 1, 0.15)),
  topTint: F(f, at(scene, 2, 0.0), 12),
  top: F(f, at(scene, 2, 0.08), 32),
  rightTint: F(f, at(scene, 3, 0.0), 12),
  right: F(f, at(scene, 3, 0.08), 32),
  ghost: F(f, at(scene, 4, 0.25), 16),
  pulse: pulse(f, at(scene, 5, 0.6), at(scene, 5, 0.95)),
  centre: F(f, at(scene, 5, 0.65)),
});
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = proof2State(f, scene);
  const hlLast = pulse(f, at(scene, 6, 0.05), at(scene, 6, 0.42));
  const row1: Tok[] = [
    { tex: `(${A}-${B})^2`, show: F(f, at(scene, 1, 0.5), 10) },
    { tex: '=', show: F(f, at(scene, 1, 0.55), 10) },
    { tex: `${A}^2`, show: F(f, at(scene, 2, 0.05), 10) },
    { tex: `- ${A}${B}`, show: F(f, at(scene, 2, 0.65), 10) },
    { tex: `- (${A}${B} - ${B}^2)`, show: F(f, at(scene, 5, 0.45), 10), hl: hlLast },
  ];
  const row2: Tok[] = [
    { tex: '=', show: F(f, at(scene, 6, 0.42), 10) },
    { tex: `${A}^2`, show: F(f, at(scene, 6, 0.46), 10) },
    { tex: `- 2${A}${B}`, show: F(f, at(scene, 6, 0.55), 10) },
    { tex: `+ ${B}^2`, show: F(f, at(scene, 6, 0.7), 10), hl: F(f, at(scene, 6, 0.7), 10) * (1 - F(f, at(scene, 6, 0.9), 10)) },
  ];
  return (
    <>
      <Stage>
        <Proof2Fig m={M2} p={st} />
      </Stage>
      <TokRow x={PX2} y={170} toks={row1} size={54} />
      <TokRow x={PX2} y={265} toks={row2} size={54} />
      <Eq x={PX2} y={390} start={at(scene, 4, 0.55)} tex={`${B}(${A}-${B}) = ${A}${B} - ${B}^2`} size={56} />
      <Say x={PX2} y={490} start={at(scene, 4, 0.35)} size={42} color={C.muted} w={880}>
        <div style={{ whiteSpace: 'nowrap' }}>strip + b² fills a b × a rectangle</div>
      </Say>
      <Mk x={PX2 + 20} y={560} ok start={at(scene, 6, 0.93)} />
    </>
  );
};

// =====================================================================================
// proof 3: a² − b²
// =====================================================================================
const M3 = view(170, 735, 78);
const PX3 = 1060;
export const proof3State = (f: number, scene: Scene): P3 => {
  const s1 = at(scene, 2, 0.12);
  const s2 = at(scene, 2, 0.4);
  const s3 = at(scene, 2, 0.62);
  const s4 = s3 + 38;
  const gT = Math.max(at(scene, 3, 0.1), s4 + 30);
  return {
    draw: F(f, at(scene, 0, 0.0), 24),
    sideA: F(f, at(scene, 0, 0.1)),
    inA2: F(f, at(scene, 0, 0.2)),
    cornerLab: F(f, at(scene, 0, 0.32)),
    ctint: F(f, at(scene, 0, 0.42), 14),
    cmove: F(f, at(scene, 0, 0.55), 40),
    cfade: F(f, at(scene, 0, 0.85), 14),
    ghost: F(f, at(scene, 0, 0.6), 10),
    lab1: F(f, at(scene, 1, 0.1)),
    cut: F(f, at(scene, 1, 0.45), 14),
    edges: F(f, at(scene, 1, 0.7)),
    s1: F(f, s1, 28),
    s2: F(f, s2, 32),
    s3: F(f, s3, 34),
    s4: F(f, s4, 34),
    green: F(f, gT, 16),
    fin: F(f, gT + 8, 14),
  };
};
export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = proof3State(f, scene);
  const l6 = at(scene, 5, 0.0);
  const figO = 1 - F(f, l6, 12);
  const rp = pop(f, at(scene, 4, 0.55), 30);
  const rowsOut = 1 - F(f, l6, 10);
  return (
    <>
      <div style={{ opacity: figO }}>
        <Stage>
          <Proof3Fig m={M3} p={st} />
        </Stage>
      </div>
      <div style={{ opacity: rowsOut }}>
        <Eq x={PX3} y={170} start={at(scene, 1, 0.15)} tex={`\\text{area} = ${A}^2 - ${B}^2`} size={60} />
        <Eq x={PX3} y={275} start={at(scene, 3, 0.45)} tex={`\\text{area} = (${A}-${B})(${A}+${B})`} size={60} />
        {rp > 0 && (
          <div style={{ position: 'absolute', left: PX3 - 30, top: 400, width: 800, textAlign: 'center', transform: `scale(${0.5 + 0.5 * rp})`, opacity: Math.min(1, rp * 1.5), background: C.card, borderRadius: 36, padding: '26px 0 18px', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 80px rgba(12,194,129,0.35)` }}>
            <div>
              <Tex tex={`${A}^2 - ${B}^2`} size={80} />
            </div>
            <div>
              <Tex tex={`= (${A}-${B})(${A}+${B})`} size={80} />
            </div>
          </div>
        )}
        <Confetti x={PX3 + 370} y={560} start={at(scene, 4, 0.55) + 6} seed={7} />
      </div>
      <Chime at={at(scene, 4, 0.95)} />
      <Stage>
        <g opacity={F(f, l6 + 6, 14)}>
          <Proof1Fig m={view(150, 560, 40)} p={{ tint: 1, lab: 1, fs: 34 }} />
          <Proof2Fig m={view(720, 560, 40)} p={{ topTint: 1, top: 1, rightTint: 1, right: 1, tgt: 1, fs: 34 }} />
          <Proof3Fig m={view(1250, 560, 34)} p={{ cut: 1, cfade: 1, s1: 1, s2: 1, s3: 1, s4: 1, green: 1, fin: 0, fs: 34 }} />
        </g>
      </Stage>
      {[290, 830, 1370].map((x, i) => (
        <NumBadge key={i} n={i + 1} x={x - 28} y={635} start={l6 + 18 + i * 6} size={56} />
      ))}
      <Say x={960} y={725} w={1500} align="center" start={at(scene, 5, 0.35)} size={64} weight={900}>
        same area, counted two ways
      </Say>
    </>
  );
};

void [BLUE, cl, win, Tag, Chime, CHIME];
