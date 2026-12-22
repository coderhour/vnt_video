import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { Step } from '../../lib/grid';
import {
  AMB, Arc, BLU, Brace, Card, CHIME, Chev, Chip, Dot, G, geo, GRN, HRow, INK, L, Lab, Letters, lp, MG, NEVER, Note, OK, Poly, Pulse, RED, Row, Seg, SLUG, Stack, Svg, T, TICK, Ticks, Trap, VIO, win, XM, type Pt,
} from './parts';

export { SLUG };

const { A, B, C: Cc, D, E, P, G: Gp, M } = MG;
const ABP = [A, B, P] as const;
const EBA = [E, B, A] as const;
const ECG = [E, Cc, Gp] as const;
const GDP = [Gp, D, P] as const;
const ABD = [A, B, D] as const;

/** Extended lines of the trick: DC out to G, and AE out to G. */
const Ext: React.FC<{ g: G; t0: number; dur?: number; letters?: boolean }> = ({ g, t0, dur = 26, letters = true }) => (
  <>
    <Seg a={g.C} b={g.G} c={INK} w={6} dash="14 12" start={t0} dur={dur} />
    <Seg a={g.E} b={g.G} c={INK} w={7} start={t0} dur={dur} />
    <Dot p={g.G} r={12} start={t0 + dur - 4} />
    {letters && <Letters g={g} keys="G" start={t0 + dur - 4} />}
  </>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tChip = L(scene, 0, 0.1);
  const tX = L(scene, 0, 0.35);
  const tGhost = L(scene, 0, 0.6);
  const tPulse = L(scene, 0, 0.8);
  const tXg = L(scene, 0, 0.82);
  return (
    <>
      <Svg>
        <Trap g={MG} />
        <Brace a={B} b={M} side={1} label="½" c={RED} size={52} gap={36} start={tGhost + 4} />
        <Dot p={M} r={15} c={RED} hollow start={tGhost} />
        <XM p={M} size={40} start={tXg} />
        <Pulse p={P} c={GRN} start={tPulse} />
      </Svg>
      <Chip x={1190} y={210} start={tChip} color={RED} size={110}>36 ?</Chip>
      {f >= tX && (
        <Svg>
          <XM p={[1328, 250]} size={130} c={INK} start={tX} />
        </Svg>
      )}
      <Note y={500} start={L(scene, 0, 0.55)} size={52}>Is P halfway along BD?</Note>
      <Note y={590} start={tXg} size={52} color={RED}>No: P sits lower</Note>
    </>
  );
};

// ============================================================ question
const QCard: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; y?: number; size?: number; hl?: boolean }> = ({ scene, y = 110, size = 42, hl = true }) => {
  const k = (s: string) => <Tex tex={s} size={size} />;
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : NEVER);
  return (
    <div style={{ position: 'absolute', left: 1080, top: y, width: 790, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Trapezoid {k('ABCD')} has <Mark on={h(0, 0.3)}>{k('AB \\parallel DC')}</Mark>. <Mark on={h(1, 0.1)}>{k('AB = 12')}, {k('DC = 8')}, area {k('120')}</Mark>. <Mark on={h(2, 0.05)}>{k('E')} is the midpoint of {k('BC')}</Mark>. <Mark on={h(2, 0.55)}>{k('AE')} and {k('BD')} meet at {k('P')}</Mark>. <Mark on={h(3, 0.1)}>What is the area of triangle {k('ABP')}?</Mark>
    </div>
  );
};

const CHOICES = ['24', '27', '30', '32', '36'];
const Pills: React.FC<{ y: number; start: (i: number) => number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const p = ease(f, start(i), 10);
        return (
          <div key={c} style={{ position: 'absolute', left: 1085 + i * 160, top: y, width: 148, boxSizing: 'border-box', textAlign: 'center', background: C.card, borderRadius: 18, padding: '10px 0', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const tAB = L(scene, 0, 0.35);
  const t1 = L(scene, 1, 0.1);
  const tE = L(scene, 2, 0.1);
  const tAE = L(scene, 2, 0.55);
  const tShade = L(scene, 3, 0.2);
  return (
    <>
      <QCard scene={scene} />
      <Svg>
        <Trap g={MG} ae={tAE} bd={tAE + 6} shade={NEVER} pDot={tAE + 14} lets="ABCDE" nums={false} />
        <Lab p={[(A[0] + B[0]) / 2, A[1] + 54]} t="12" start={t1} />
        <Lab p={[(D[0] + Cc[0]) / 2, D[1] - 46]} t="8" start={t1} />
        <Chev a={A} b={B} c={BLU} start={tAB} />
        <Chev a={D} b={Cc} c={BLU} start={tAB} />
        <Ticks a={MG.E} b={B} c={RED} start={tE} />
        <Ticks a={MG.E} b={Cc} c={RED} start={tE} />
        <Poly p={ABP} fill={GRN} fo={0.35} start={tShade} />
        <Lab p={[(D[0] + Cc[0]) / 2 + 74, D[1] + 100]} t="Area" size={46} c="#6b7280" start={t1 + 10} end={tShade} />
        <Lab p={[(D[0] + Cc[0]) / 2 + 74, D[1] + 150]} t="120" size={56} start={t1 + 10} end={tShade} />
        <Letters g={MG} keys="P" start={tAE + 14} />
        <Pulse p={P} c={GRN} start={tShade + 4} beats={2} />
      </Svg>
      <Pills y={500} start={(i) => (i < 3 ? L(scene, 4, 0.05 + i * 0.3) : L(scene, 5, 0.05 + (i - 3) * 0.45))} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.08);
  const tTicks = L(scene, 0, 0.55);
  const t1 = L(scene, 1, 0.05);
  const glow = tTicks > 0 ? 0.5 + 0.5 * Math.sin((f - tTicks) / 6) : 0;
  void glow;
  return (
    <>
      <Svg>
        <Trap g={MG} />
        <Ticks a={MG.E} b={B} c={RED} start={tTicks} />
        <Ticks a={MG.E} b={Cc} c={RED} start={tTicks} />
        <Pulse p={MG.E} c={RED} start={tTicks} beats={2} />
        <Seg a={A} b={B} c={GRN} w={14} start={t1} />
        <Pulse p={P} c={GRN} start={t1 + 6} beats={2} />
      </Svg>
      <Chip x={1090} y={150} start={t0} color={INK}><Tex tex="AB=12" size={50} color="#fff" /></Chip>
      <Chip x={1090} y={260} start={t0 + 8} color={INK}><Tex tex="DC=8" size={50} color="#fff" /></Chip>
      <Chip x={1090} y={370} start={t0 + 16} color={INK}><Tex tex="\text{Area}=120" size={50} color="#fff" /></Chip>
      <Chip x={1090} y={490} start={tTicks} color={RED}><Tex tex="EB=EC" size={50} color="#fff" /></Chip>
      <Chip x={1090} y={620} start={t1} color={GRN}><Tex tex="[ABP]=\ ?" size={56} color="#fff" /></Chip>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} y={90} size={36} hl={false} />
    <Svg>
      <Trap g={MG} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1480} y={620} tick={TICK} />
  </>
);

// ============================================================ sol1-height
const Height: SceneComponent = ({ scene }) => {
  const tH = L(scene, 1, 0.6);
  const foot = MG.m(2, 0);
  return (
    <>
      <Svg>
        <Trap g={MG} ae={NEVER} bd={NEVER} shade={NEVER} pDot={NEVER} lets="ABCDE" />
        <Poly p={ABD} fill={GRN} fo={0.14} stroke={GRN} w={9} start={L(scene, 2, 0.1)} />
        <Seg a={D} b={foot} c={BLU} w={8} dash="14 10" start={tH} dur={20} />
        <Lab p={[D[0] + 38, (D[1] + foot[1]) / 2 - 40]} t="12" c={BLU} start={tH + 12} />
        <Seg a={B} b={D} c={INK} w={7} start={L(scene, 2, 0.1)} />
        <Dot p={P} r={15} start={L(scene, 4, 0.45)} />
        <Pulse p={P} c={GRN} start={L(scene, 4, 0.45)} />
        <Letters g={MG} keys="P" start={L(scene, 4, 0.45)} />
        <Lab p={[P[0] + 62, P[1] - 40]} t="?" c={RED} size={64} start={L(scene, 4, 0.55)} />
      </Svg>
      <Stack y={100} gap={14}>
        <Row start={L(scene, 0, 0.45)} tex={T`\text{Area}=\dfrac{b_1+b_2}{2}\times h`} />
        <Row start={L(scene, 1, 0.05)} tex={T`\dfrac{12+8}{2}=10`} />
        <Row start={L(scene, 1, 0.45)} tex={T`10\times h=120\ \Rightarrow\ h=12`} />
        <Row start={L(scene, 3, 0.55)} size={50} tex={T`[ABD]=\dfrac12\times12\times12=72`} />
        <Note start={L(scene, 4, 0.2)} size={46}>How much of it is <span style={{ color: GRN }}>ABP</span>?</Note>
      </Stack>
    </>
  );
};

// ============================================================ sol1-extend
const Extend: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.45);
  const tFill = L(scene, 1, 0.3);
  const tTick = L(scene, 2, 0.35);
  const tVert = L(scene, 3, 0.45);
  const tPar = L(scene, 4, 0.3);
  const tRot = L(scene, 5, 0.05);
  const rot = ease(f, tRot, 36) * 180;
  const tCG = L(scene, 5, 0.75);
  const tDG = L(scene, 6, 0.3);
  return (
    <>
      <Svg>
        <Trap g={MG} bd={NEVER} shade={NEVER} pDot={NEVER} lets="ABCDE" nums tag={NEVER} />
        <Ext g={MG} t0={t0} />
        <Poly p={EBA} fill={VIO} fo={0.3} stroke={VIO} w={6} start={tFill} />
        <Poly p={ECG} fill={VIO} fo={0.3} stroke={VIO} w={6} start={tFill} />
        <Ticks a={E} b={B} c={RED} start={tTick} />
        <Ticks a={E} b={Cc} c={RED} start={tTick} />
        <Arc v={E} p1={A} p2={B} r={50} c={AMB} start={tVert} />
        <Arc v={E} p1={Cc} p2={Gp} r={50} c={AMB} start={tVert} />
        <Chev a={A} b={B} c={BLU} start={tPar} />
        <Chev a={Cc} b={Gp} c={BLU} start={tPar} t={0.55} />
        <Arc v={B} p1={A} p2={E} r={44} n={2} c={BLU} start={tPar + 12} />
        <Arc v={Cc} p1={Gp} p2={E} r={44} n={2} c={BLU} start={tPar + 12} />
        {f >= tRot && f < tCG + 30 && (
          <g opacity={ease(f, tRot, 6) * (1 - ease(f, tCG + 10, 20))} transform={`rotate(${rot} ${E[0]} ${E[1]})`}>
            <polygon points={EBA.map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={0.3} stroke={AMB} strokeWidth={7} strokeDasharray="12 8" strokeLinejoin="round" />
          </g>
        )}
        <Brace a={Cc} b={Gp} side={-1} label="12" c={VIO} start={tCG} gap={62} size={52} />
        <Brace a={D} b={Gp} side={-1} label="20" c={INK} start={tDG} gap={135} size={56} />
      </Svg>
      <Note y={110} start={L(scene, 1, 0.1)} size={46} color={VIO}>Two small triangles at E</Note>
      <Row y={210} start={tTick} tex="EB=EC" />
      <Note y={320} start={tVert} size={44}>Vertical angles are equal</Note>
      <Note y={420} start={tPar} size={44}>AB ∥ CG, so the angles at B and C match</Note>
      <Row y={560} start={tCG} tex="CG=AB=12" />
      <Row y={680} start={tDG} tex="DG=8+12=20" />
    </>
  );
};

// ============================================================ sol1-ratio
const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBow = L(scene, 0, 0.35);
  const tPar = L(scene, 1, 0.45);
  const t2 = L(scene, 2, 0.35);
  const t3 = L(scene, 3, 0.3);
  const t4 = L(scene, 4, 0.1);
  const tEnd = L(scene, 6, 0.8);
  const rowEnd = L(scene, 6, 0.7);
  const bdPts = Array.from({ length: 9 }, (_, i) => lp(B, D, i / 8));
  return (
    <>
      <Svg>
        <Trap g={MG} shade={NEVER} lets="ABCDEP" nums={false} />
        <Ext g={MG} t0={-99} />
        <Poly p={ABP} fill={GRN} fo={0.4} stroke={GRN} w={7} start={tBow} />
        <Poly p={GDP} fill={VIO} fo={0.32} stroke={VIO} w={7} start={tBow + 6} />
        <Poly p={ABD} stroke={GRN} w={6} dash="12 9" start={t4} end={rowEnd} />
        <Chev a={A} b={B} c={BLU} start={tPar} />
        <Chev a={D} b={Gp} c={BLU} start={tPar} t={0.7} />
        <Lab p={[(A[0] + B[0]) / 2, A[1] + 54]} t="12" c={GRN} start={t2} />
        <Brace a={D} b={Gp} side={-1} label="20" c={VIO} start={t2} gap={72} size={52} />
        <Dot p={M} r={14} c={RED} hollow start={t3} />
        <XM p={M} size={36} start={t3 + 12} />
        {/* BD split into 8 equal parts: BP covers 3 */}
        {bdPts.map((p, i) => {
          const o = ease(f, t4 + 4 + i * 2, 6) * (1 - ease(f, rowEnd, 8));
          if (o <= 0 || i === 0 || i === 8) return null;
          const dx = D[0] - B[0];
          const dy = D[1] - B[1];
          const d = Math.hypot(dx, dy);
          return <line key={i} x1={p[0] - (dy / d) * 14} y1={p[1] + (dx / d) * 14} x2={p[0] + (dy / d) * 14} y2={p[1] - (dx / d) * 14} stroke={INK} strokeWidth={5} opacity={o} />;
        })}
        <Seg a={B} b={P} c={GRN} w={14} start={t4 + 20} end={rowEnd} />
      </Svg>
      <Stack y={90} gap={22}>
        <Row start={L(scene, 1, 0.1)} end={rowEnd} tex={T`\triangle ABP\sim\triangle GDP`} />
        <Row start={t2} end={rowEnd} tex={T`12:20=3:5`} />
        <Row start={t3} end={rowEnd} tex={T`BP:PD=3:5`} />
        <Row start={t4 + 4} end={rowEnd} tex={T`[ABP]=\dfrac38\,[ABD]`} />
        <Row start={L(scene, 5, 0.12)} end={rowEnd} tex={T`\dfrac38\times72`} />
        <Row start={L(scene, 5, 0.4)} end={rowEnd} tex={T`\dfrac{72}{8}=9,\quad 9\times3=27`} color={OK} />
      </Stack>
      <Chip x={1090} y={115} start={tEnd - 6} color={OK} size={56}>Choice B</Chip>
      <Answer x={1480} y={470} value="27" start={tEnd} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSl = L(scene, 1, 0.3);
  const tSlEnd = L(scene, 1, 0.8);
  const off = 2 - 2 * ease(f, tSl, tSlEnd - tSl);
  const g = geo(12, 8, off, 12);
  const { A: a, B: b, C: c, D: d, E: e, P: p } = g;
  const gx = (x: number): Pt[] => [g.m(x, -0.2), g.m(x, 12.5)];
  const gy = (y: number): Pt[] => [g.m(-0.5, y), g.m(14.5, y)];
  const tL2 = L(scene, 2, 0.5);
  const tL3 = L(scene, 3, 0.45);
  const tL4 = L(scene, 4, 0.4);
  const tL5 = L(scene, 5, 0.4);
  const tL6 = L(scene, 6, 0.3);
  const tL7 = L(scene, 7, 0.4);
  const tL8 = L(scene, 8, 0.2);
  const tL9 = L(scene, 9, 0.1);
  const gridO = ease(f, 0, 18);
  const foot: Pt = g.m(7.5, 0);
  const pNow = tSlEnd;
  const c1 = lp(g.m(9, 3), g.m(8, 3), 1);
  void c1;
  const coord = f >= tL2;
  return (
    <>
      <Svg>
        <g opacity={gridO}>
          {Array.from({ length: 8 }, (_, i) => gx(2 * i)).map((s, i) => <line key={`x${i}`} x1={s[0][0]} y1={s[0][1]} x2={s[1][0]} y2={s[1][1]} stroke={i === 0 ? INK : C.line} strokeWidth={i === 0 ? 6 : 3} />)}
          {Array.from({ length: 7 }, (_, i) => gy(2 * i)).map((s, i) => <line key={`y${i}`} x1={s[0][0]} y1={s[0][1]} x2={s[1][0]} y2={s[1][1]} stroke={i === 0 ? INK : C.line} strokeWidth={i === 0 ? 6 : 3} />)}
        </g>
        <Poly p={[a, b, c, d]} fill="#fff" fo={0.88} stroke={INK} w={8} />
        <Poly p={[a, b, p]} fill={GRN} fo={0.35} />
        <Seg a={a} b={e} c={INK} />
        <Seg a={b} b={d} c={INK} />
        <Dot p={e} r={11} />
        <Dot p={p} r={14} />
        {!coord && <Letters g={g} keys="ABCDEP" />}
        {coord && (
          <>
            <Lab p={[a[0] + 14, a[1] + 40]} t="A(0, 0)" anchor="start" size={44} start={tL2} />
            <Lab p={[b[0] + 6, b[1] + 40]} t="B(12, 0)" anchor="start" size={44} start={tL2} />
            <Lab p={[d[0] + 14, d[1] - 40]} t="D(0, 12)" anchor="start" size={44} start={tL2} />
            <Lab p={[c[0] + 10, c[1] - 40]} t="C(8, 12)" anchor="start" size={44} start={tL3} />
            <Lab p={[e[0] + 36, e[1] - 4]} t="E(10, 6)" anchor="start" size={44} start={tL3} />
            <Letters g={g} keys="P" />
            {f < tL3 && <Letters g={g} keys="CE" />}
          </>
        )}
        <Dot p={a} r={9} c={BLU} start={tL2} />
        <Dot p={b} r={9} c={BLU} start={tL2} />
        <Dot p={d} r={9} c={BLU} start={tL2} />
        <Dot p={c} r={9} c={BLU} start={tL3} />
        {[[11, 1], [10, 2], [9, 3]].map(([sx, sy], i) => (
          <g key={i}>
            <Step a={g.m(sx, sy)} b={g.m(sx - 1, sy)} label="" color={AMB} opacity={win(f, tL4 + i * 8, tL5)} />
            <Step a={g.m(sx - 1, sy)} b={g.m(sx - 1, sy + 1)} label="" color={AMB} opacity={win(f, tL4 + i * 8 + 4, tL5)} />
          </g>
        ))}
        <Seg a={g.m(0, 4.5)} b={p} c={BLU} w={7} dash="12 9" start={tL5} end={tL7} />
        <Lab p={[g.m(0, 4.5)[0] - 28, g.m(0, 4.5)[1]]} t="y" c={BLU} start={tL5} />
        <Seg a={p} b={foot} c={BLU} w={9} dash="12 8" start={tL7} />
        <Lab p={[foot[0] + 16, (foot[1] + p[1]) / 2 + 4]} t="9/2" c={BLU} anchor="start" start={tL7 + 8} />
        <Dot p={foot} r={8} c={BLU} start={tL7} />
        <Pulse p={p} c={GRN} start={pNow} beats={1} />
      </Svg>
      <Chip x={1090} y={110} start={L(scene, 1, 0.88)} end={tL4} color={VIO} size={46}>Easiest spot: D above A</Chip>
      <Stack y={100} gap={6}>
        <HRow>
          <Row start={tL4} end={tL9} tex={T`x+y=12`} />
          <Note start={tL4 + 10} end={tL9} size={38} color={AMB} w={420}>every 1 left, 1 up</Note>
        </HRow>
        <Row start={tL5} end={tL9} size={50} tex={T`x=\dfrac53\,y`} />
        <Row start={tL6} end={tL9} size={50} tex={T`\dfrac53y+y=12\ \Rightarrow\ \dfrac83\,y=12`} />
        <Row start={tL7} end={tL9} size={50} tex={T`y=\dfrac92=4\tfrac12`} />
        <Row start={tL8} end={tL9} size={50} tex={T`\dfrac12\times12\times\dfrac92=27`} color={OK} />
        <Note start={tL8 + 30} end={tL9} size={44} color={OK}>Same answer!</Note>
      </Stack>
      <Card x={1080} y={150} w={780} start={tL9} border={GRN}>
        <div style={{ fontSize: 44, fontWeight: 800 }}>No clever line comes to mind?</div>
        <div style={{ fontSize: 50, fontWeight: 900, color: GRN }}>Use coordinates</div>
      </Card>
      <Card x={1080} y={340} w={780} start={tL9 + 36} border={VIO}>
        <div style={{ fontSize: 44, fontWeight: 800 }}>Want speed?</div>
        <div style={{ fontSize: 50, fontWeight: 900, color: VIO }}>Extend the line</div>
      </Card>
    </>
  );
};

// ============================================================ traps
const MARKS = [
  { h: 4, tex: '24', ch: 'A' },
  { h: 5, tex: '30', ch: 'C' },
  { h: 16 / 3, tex: '32', ch: 'D' },
  { h: 6, tex: '36', ch: 'E' },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rx = 800;
  const yAt = (h: number) => 760 - 36 * h;
  const ghost = (h: number): Pt => MG.m(12 - (5 * h) / 6, h);
  const tE = L(scene, 1, 0.1);
  const win2 = (i: number, a: number, b: number) => win(f, L(scene, i, a), L(scene, i === 3 ? 4 : i + 1, 0));
  void win2;
  // which wrong choice is on screen: E (lines 1–3), A (4), C (5), D (6)
  const marks: { h: number; label: string; a: number; b?: number }[] = [
    { h: 6, label: '36', a: tE, b: L(scene, 4, 0) },
    { h: 4, label: '24', a: L(scene, 4, 0.05), b: L(scene, 5, 0) },
    { h: 5, label: '30', a: L(scene, 5, 0.05), b: L(scene, 6, 0) },
    { h: 16 / 3, label: '32', a: L(scene, 6, 0.1) },
  ];
  const t0 = L(scene, 0, 0.5);
  return (
    <>
      <Svg>
        <Trap g={MG} lets="ABCDEP" nums={false} />
        {/* ruler */}
        <g opacity={ease(f, 0, 10)}>
          <line x1={rx} y1={yAt(0)} x2={rx} y2={yAt(12)} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1={rx - 12} y1={yAt(0)} x2={rx + 12} y2={yAt(0)} stroke={INK} strokeWidth={6} />
          <line x1={rx - 12} y1={yAt(12)} x2={rx + 12} y2={yAt(12)} stroke={INK} strokeWidth={6} />
        </g>
        <Lab p={[rx + 22, yAt(0)]} t="0" anchor="start" size={40} c="#6b7280" />
        <Lab p={[rx + 22, yAt(12)]} t="12" anchor="start" size={40} c="#6b7280" />
        {/* the true height: 9/2 → 27 */}
        <Seg a={[200, yAt(4.5)]} b={[rx, yAt(4.5)]} c={GRN} w={5} dash="10 9" start={t0} />
        <line x1={rx - 16} y1={yAt(4.5)} x2={rx + 16} y2={yAt(4.5)} stroke={GRN} strokeWidth={9} opacity={ease(f, t0, 8)} />
        <Lab p={[rx + 26, yAt(4.5) + 6]} t="9/2" anchor="start" c={OK} size={46} start={t0} />
        {marks.map((m) => (
          <g key={m.label}>
            <Seg a={[200, yAt(m.h)]} b={[rx, yAt(m.h)]} c={RED} w={5} dash="10 9" start={m.a} end={m.b} />
            <Seg a={[rx - 18, yAt(m.h)]} b={[rx + 18, yAt(m.h)]} c={RED} w={9} start={m.a} end={m.b} />
            <Lab p={[rx - 26, yAt(m.h) + (m.h < 4.5 ? 14 : -14)]} t={m.label} anchor="end" c={RED} size={46} start={m.a} end={m.b} />
            <Dot p={ghost(m.h)} r={14} c={RED} hollow start={m.a} end={m.b} />
            <XM p={ghost(m.h)} size={34} start={m.a + 10} end={m.b} />
          </g>
        ))}
        <Poly p={[A, B, E]} fill={AMB} fo={0.22} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} />
        <Poly p={ABP} fill={GRN} fo={0.5} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} />
      </Svg>
      <Row y={100} start={L(scene, 0, 0.5)} tex={T`[ABP]=\dfrac12\times12\times h=6h`} />
      <Row y={250} start={L(scene, 0, 0.9)} size={46} tex={T`27=6\times\dfrac92`} color={OK} />
      <Card x={1030} w={830} y={390} start={tE} end={L(scene, 4, 0)}>
        <Tex tex={T`36=6\times6\ \Rightarrow\ h=6`} size={52} />
        <div style={{ fontSize: 40, fontWeight: 800, color: RED }}>halfway up, the midpoint of BD</div>
      </Card>
      <Card x={1030} w={830} y={550} start={L(scene, 2, 0.35)} end={L(scene, 4, 0)}>
        <Tex tex={T`P\text{ is }\dfrac38\text{ of the way, not }\dfrac12`} size={50} />
      </Card>
      <Card x={1030} w={830} y={705} start={L(scene, 3, 0.3)} end={L(scene, 4, 0)}>
        <Tex tex={T`[ABE]=36`} size={52} />
        <div style={{ fontSize: 40, fontWeight: 800, color: RED }}>but ABP is smaller</div>
      </Card>
      <Card x={1030} w={830} y={390} start={L(scene, 4, 0.1)} end={L(scene, 5, 0)}>
        <Tex tex={T`72\div3=24`} size={52} />
        <div style={{ fontSize: 40, fontWeight: 800, color: RED }}>as if BP were ⅓ of BD</div>
      </Card>
      <Card x={1030} w={830} y={390} start={L(scene, 5, 0.1)} end={L(scene, 6, 0)}>
        <Tex tex={T`120\div4=30`} size={52} />
        <div style={{ fontSize: 40, fontWeight: 800, color: RED }}>no step gives a quarter</div>
      </Card>
      <Card x={1030} w={830} y={390} start={L(scene, 6, 0.2)}>
        <Tex tex={T`32=6\times\dfrac{16}{3}`} size={52} />
        <div style={{ fontSize: 40, fontWeight: 800, color: RED }}>but ours is h = 9/2</div>
      </Card>
    </>
  );
};

// ============================================================ variant
const VG = geo(8, 4, 2, 10, 44, 200, 760);
const Variant: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.1);
  const { A: a, B: b, C: c, D: d, E: e, P: p } = VG;
  return (
    <>
      <Svg>
        <Trap g={VG} ae={t1 + 12} bd={t1 + 18} shade={t1 + 24} pDot={t1 + 24} lets="ABCDE" nums={false} />
        <Lab p={[(a[0] + b[0]) / 2, a[1] + 54]} t="8" start={t1} />
        <Lab p={[(d[0] + c[0]) / 2, d[1] - 46]} t="4" start={t1} />
        <Ticks a={e} b={b} c={RED} start={t1 + 6} />
        <Ticks a={e} b={c} c={RED} start={t1 + 6} />
        <Letters g={VG} keys="P" start={t1 + 24} />
        <Lab p={[(a[0] + b[0]) / 2 + 20, a[1] - 52]} t="?" c={RED} size={64} start={t1 + 30} />
      </Svg>
      <Chip x={1090} y={150} start={L(scene, 0, 0.1)} color={VIO} size={60}>Your turn!</Chip>
      <Row y={290} start={t1} tex={T`AB=8,\ DC=4`} />
      <Row y={400} start={t1 + 10} tex={T`\text{Area}=60`} />
      <Row y={510} start={t1 + 24} tex={T`[ABP]=\ ?`} color={GRN} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Trap g={VG} lets="ABCDEP" nums={false} />
      <Lab p={[(VG.A[0] + VG.B[0]) / 2, VG.A[1] + 54]} t="8" />
      <Lab p={[(VG.D[0] + VG.C[0]) / 2, VG.D[1] - 46]} t="4" />
    </Svg>
    <Note y={110} start={0} size={46}>AB = 8, DC = 4, area 60. Find [ABP].</Note>
    <Countdown scene={scene} seconds={5} x={1480} y={620} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A: a, B: b, C: c, D: d, E: e, P: p, G: gg } = VG;
  const foot = VG.m(2, 0);
  const tH = L(scene, 0, 0.55);
  const tABD = L(scene, 1, 0.3);
  const tExt = L(scene, 2, 0.1);
  const t3 = L(scene, 3, 0.2);
  const t4 = L(scene, 4, 0.15);
  const t5 = L(scene, 5, 0.45);
  const pfoot: Pt = [p[0], a[1]];
  void f;
  return (
    <>
      <Svg>
        <Trap g={VG} bd={NEVER} shade={NEVER} pDot={NEVER} lets="ABCDE" nums={false} />
        <Lab p={[(a[0] + b[0]) / 2, a[1] + 54]} t="8" />
        <Poly p={[a, b, d]} fill={GRN} fo={0.12} stroke={GRN} w={8} start={tABD} />
        <Seg a={d} b={foot} c={BLU} w={8} dash="14 10" start={tH} dur={18} />
        <Lab p={[d[0] + 40, (d[1] + foot[1]) / 2 - 40]} t="10" c={BLU} start={tH + 10} />
        <Seg a={b} b={d} c={INK} start={tABD} />
        <Ext g={VG} t0={tExt} />
        <Brace a={c} b={gg} side={-1} label="8" c={VIO} start={tExt + 24} gap={62} size={50} />
        <Brace a={d} b={gg} side={-1} label="12" c={INK} start={tExt + 30} gap={135} size={52} />
        <Poly p={[a, b, p]} fill={GRN} fo={0.4} stroke={GRN} w={6} start={t3} />
        <Poly p={[gg, d, p]} fill={VIO} fo={0.3} stroke={VIO} w={6} start={t3} />
        <Dot p={p} r={14} start={t3} />
        <Letters g={VG} keys="P" start={t3} />
        <Seg a={p} b={pfoot} c={BLU} w={9} dash="12 8" start={t5} />
        <Lab p={[pfoot[0] + 14, (p[1] + pfoot[1]) / 2 + 4]} t="4" c={BLU} anchor="start" start={t5 + 8} />
        <Pulse p={p} c={GRN} start={t4} beats={1} />
      </Svg>
      <Stack y={90} gap={14}>
        <HRow>
          <Row size={46} start={L(scene, 0, 0.05)} end={tABD} tex={T`\dfrac{8+4}{2}=6`} />
          <Row size={46} start={L(scene, 0, 0.4)} end={tABD} tex={T`h=\dfrac{60}{6}=10`} />
        </HRow>
        <Row size={46} start={tABD} tex={T`[ABD]=\dfrac12\times8\times10=40`} />
        <Row size={46} start={tExt + 30} tex={T`CG=8,\ DG=12`} />
        <Row size={46} start={t3} tex={T`BP:PD=8:12=2:3`} />
        <Row size={46} start={L(scene, 3, 0.65)} tex={T`BP=\dfrac25\,BD`} />
        <Row size={50} start={t4} tex={T`\dfrac25\times40=16`} color={OK} />
        <Row size={46} start={t5} tex={T`\dfrac12\times8\times4=16`} color={OK} />
      </Stack>
    </>
  );
};

// ============================================================ recap
const RG = geo(12, 8, 2, 12, 32);
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.1);
  const t2 = L(scene, 1, 0.38);
  const t3 = L(scene, 1, 0.68);
  const { A: a, B: b, C: c, D: d, E: e, P: p, G: gg } = RG;
  const stepCard = (y: number, start: number, n: string, color: string, head: string, sub: string) => (
    <Card x={1080} y={y} w={780} start={start} border={color}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: color, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{n}</div>
        <div>
          <div style={{ fontSize: 44, fontWeight: 900 }}>{head}</div>
          <div style={{ fontSize: 36, fontWeight: 700, color: C.muted }}>{sub}</div>
        </div>
      </div>
    </Card>
  );
  return (
    <>
      <Svg>
        <Trap g={RG} ae={-99} bd={t2} shade={NEVER} pDot={NEVER} lets="ABCDE" nums={false} />
        <Ext g={RG} t0={L(scene, 0, 0.4)} />
        <Poly p={[e, b, a]} fill={VIO} fo={0.3} stroke={VIO} w={6} start={t1} end={t2} />
        <Poly p={[e, c, gg]} fill={VIO} fo={0.3} stroke={VIO} w={6} start={t1} end={t2} />
        <Poly p={[a, b, p]} fill={GRN} fo={0.4} stroke={GRN} w={6} start={t2} />
        <Poly p={[gg, d, p]} fill={VIO} fo={0.3} stroke={VIO} w={6} start={t2} />
        <Dot p={p} r={13} start={t2} />
        <Brace a={c} b={gg} side={-1} label="CG = AB" c={VIO} start={t1} gap={60} size={44} />
      </Svg>
      <Card x={1080} y={110} w={790} start={L(scene, 0, 0.2)} border={GRN}>
        <div style={{ fontSize: 44, fontWeight: 900 }}>Midpoint on a slanted side?</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: GRN }}>Extend the line to the other parallel side.</div>
      </Card>
      {stepCard(380, t1, '1', VIO, 'A copy of the base', 'CG = AB')}
      {stepCard(530, t2, '2', GRN, 'A bow tie', 'two similar triangles')}
      {stepCard(680, t3, '3', AMB, 'The ratio you need', 'BP : PD')}
      <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-height': Height,
  'sol1-extend': Extend,
  'sol1-ratio': Ratio,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the main trapezoid, ABP green, AE and BD, labels, 12 and 8, E ticks, an "Area 120" tag. No answer, no G, no choices. */
export const Thumb: React.FC = () => {
  const g = geo(12, 8, 2, 12, 44, 62, 592);
  const { A: a, B: b, C: c, D: d, E: e, P: p } = g;
  const lab = (x: number, y: number, t: string, col = INK, size = 56) => (
    <text x={x} y={y} fill={col} fontSize={size} fontWeight={900} textAnchor="middle" dominantBaseline="central" stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke">{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think It’s</span>, <span key="b" style={{ color: RED }}>36?</span>]}>
      <svg width={680} height={660} viewBox="0 0 680 660">
        <polygon points={pts4([a, b, c, d])} fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <polygon points={pts4([a, b, p])} fill={GRN} fillOpacity={0.55} />
        <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <line x1={b[0]} y1={b[1]} x2={d[0]} y2={d[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <polygon points={pts4([a, b, c, d])} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        {[b, c].map((q, i) => {
          const m = lp(e, q, 0.5);
          const dx = q[0] - e[0];
          const dy = q[1] - e[1];
          const dd = Math.hypot(dx, dy);
          return <line key={i} x1={m[0] - (dy / dd) * 20} y1={m[1] + (dx / dd) * 20} x2={m[0] + (dy / dd) * 20} y2={m[1] - (dx / dd) * 20} stroke={RED} strokeWidth={9} strokeLinecap="round" />;
        })}
        <circle cx={p[0]} cy={p[1]} r={15} fill={INK} stroke="#fff" strokeWidth={5} />
        <circle cx={e[0]} cy={e[1]} r={13} fill={INK} stroke="#fff" strokeWidth={5} />
        {lab(a[0] - 30, a[1] + 24, 'A')}
        {lab(b[0] + 30, b[1] + 24, 'B')}
        {lab(c[0] + 32, c[1] - 24, 'C')}
        {lab(d[0] - 32, d[1] - 24, 'D')}
        {lab(e[0] + 40, e[1] + 24, 'E')}
        {lab(p[0] - 36, p[1] + 14, 'P')}
        {lab((a[0] + b[0]) / 2, a[1] + 48, '12', INK, 60)}
        {lab((d[0] + c[0]) / 2, d[1] - 40, '8', INK, 60)}
        <rect x={262} y={152} width={232} height={68} rx={34} fill="#fff" stroke={C.violet} strokeWidth={6} />
        <text x={378} y={187} fill={C.violet} fontSize={38} fontWeight={900} textAnchor="middle" dominantBaseline="central">Area 120</text>
      </svg>
    </ThumbFrame>
  );
};
const pts4 = (a: readonly Pt[]) => a.map((p) => p.join(',')).join(' ');
void [Dot, Chev];
