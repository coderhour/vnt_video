import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Coin, Grid, Spinner, T, slicePt } from './figs';
import { AMB, BLU, Card, Chime, Eq, F, GRN, Lay, Lbl, Mk, NEUTRAL, SLATE, Say, Tag, TokRow, VIO, mix, pulse, tB, tG, tV, win, type Tok } from './parts';

const SC: [number, number, number] = [520, 470, 300];
const gFill = (k: number) => (k < 3 ? GRN : NEUTRAL);

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const faces: ('H' | 'T')[] = ['H', 'T', 'H', 'H'];
  const stretch = F(f, at(scene, 0, 0.5), 24);
  const gw = 40 + 560 * stretch;
  const t1 = ease(f, at(scene, 1, 0), 14);
  const q = 1 + 0.12 * Math.sin((f - at(scene, 1, 0.3)) / 4);
  return (
    <>
      <Stage>
        {[360, 540, 720, 900].map((x, i) => {
          const t = Math.min(1, Math.max(0, (f - 6 * i) / 36));
          const flip = t >= 1 ? 1 : Math.cos(t * Math.PI * 6);
          const face = t >= 1 ? faces[i] : Math.floor(t * 6) % 2 === 0 ? 'T' : 'H';
          return <Coin key={i} x={x} y={380} r={70} face={face} flip={Math.abs(flip) < 0.05 ? 0.05 : flip} />;
        })}
        <T x={1080} y={300} s="at least one head" size={46} color={GRN} anchor="start" />
        <rect x={1080} y={335} width={gw} height={60} rx={14} fill={GRN} />
        <T x={1080} y={450} s="no heads" size={46} color={VIO} anchor="start" />
        <rect x={1080} y={485} width={40} height={60} rx={14} fill={VIO} />
      </Stage>
      <Tag x={1080 + gw + 24} y={333} start={at(scene, 0, 0.62)} color={GRN} size={52}>15×</Tag>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', fontSize: 100, fontWeight: 900, opacity: t1, transform: `translateY(${(1 - t1) * 20}px)` }}>
        Probability <span style={{ color: GRN }}>+</span> the Complement
      </div>
      <div style={{ position: 'absolute', left: 810, top: 640, opacity: t1, transform: `scale(${q})`, background: C.card, borderRadius: 28, padding: '10px 44px', boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
        <Tex tex={`${tB('1')} - ?`} size={96} />
      </div>
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0.03);
  const s0 = at(scene, 0, 0.5);
  const spin = F(f, s0, 36);
  const land = 472.5;
  const back = F(f, at(scene, 0, 0.9), 18);
  const rot = land * spin + (720 - land) * back;
  const c0 = at(scene, 0, 0.7);
  const cs = Math.max(1, Math.round(scene.lines[0].frames * 0.03));
  const fl = (k: number) => pulse(f, c0 + k * cs, c0 + (k + 1) * cs);
  const n = f < c0 ? 0 : Math.min(8, Math.floor((f - c0) / cs) + 1);
  return (
    <>
      <Stage>
        <Spinner
          cx={SC[0]}
          cy={SC[1]}
          r={SC[2]}
          rot={rot}
          pointer
          appear={(k) => F(f, l1 + k * 6, 8)}
          fill={(k) => (k < 3 ? GRN : NEUTRAL)}
          ring={(k) => {
            const p = fl(k);
            return p > 0.02 ? { color: C.ink, w: 3 + 9 * p } : undefined;
          }}
        />
      </Stage>
      <Tag x={1000} y={170} start={at(scene, 0, 0.14)} color={BLU} size={56}>8 equal slices</Tag>
      <Tag x={1000} y={270} start={at(scene, 0, 0.34)} color={GRN} size={56}>3 green</Tag>
      <div style={{ position: 'absolute', left: 1000, top: 420, fontSize: 72, fontWeight: 900, opacity: F(f, c0 - 6) }}>
        outcomes: <span style={{ color: BLU }}>{n}</span>
      </div>
    </>
  );
};

// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const p1End = at(scene, 3, 0.0);
  const A = `P\\phantom{ = \\dfrac{\\text{favorable}}{\\text{total}}}`;
  const B = `P = \\dfrac{${tG('\\text{favorable}')}}{\\phantom{\\text{total}}}`;
  const Cc = `P = \\dfrac{${tG('\\text{favorable}')}}{${tB('\\text{total}')}}`;
  const vio = (k: number) => F(f, at(scene, 2, 0.45 + (k - 3) * 0.05), 12);
  const eq = pulse(f, at(scene, 1, 0.2), at(scene, 1, 0.6));
  const gp = pulse(f, at(scene, 0, 0.0), at(scene, 0, 0.3));
  return (
    <>
      <Stage>
        <Spinner
          cx={SC[0]}
          cy={SC[1]}
          r={SC[2]}
          pointer
          fill={(k) => (k < 3 ? GRN : mix(NEUTRAL, VIO, 0.85 * vio(k)))}
          ring={(k) => {
            const p = Math.max(eq, k < 3 ? gp : 0);
            return p > 0.02 ? { color: C.ink, w: 3 + 7 * p } : undefined;
          }}
        />
        <g opacity={F(f, at(scene, 0, 0.08)) * (1 - F(f, at(scene, 1, 0)))}>
          <path d="M 990 615 L 800 575" stroke={GRN} strokeWidth={8} strokeLinecap="round" fill="none" />
          <polygon points="790,573 818,554 818,592" fill={GRN} />
        </g>
        {Array.from({ length: 8 }, (_, k) => {
          const a = ((-90 + 45 * k) * Math.PI) / 180;
          const o = F(f, at(scene, 1, 0.25 + k * 0.03), 8) * (1 - F(f, at(scene, 2, 0), 10));
          return <line key={k} x1={520 + 312 * Math.cos(a)} y1={470 + 312 * Math.sin(a)} x2={520 + 350 * Math.cos(a)} y2={470 + 350 * Math.sin(a)} stroke={C.ink} strokeWidth={7} strokeLinecap="round" opacity={o} />;
        })}
        <T x={slicePt(520, 470, 300, 1, 8, 0.6)[0]} y={slicePt(520, 470, 300, 1, 8, 0.6)[1]} s="A" size={96} color="#fff" o={g(2, 0.12)} />
        <T x={slicePt(520, 470, 300, 5, 8, 0.62)[0]} y={slicePt(520, 470, 300, 5, 8, 0.62)[1]} s="not A" size={56} color="#fff" o={g(2, 0.55) * (1 - F(f, p1End, 8))} />
        {[3, 4, 5, 6, 7].map((k, i) => {
          const p = slicePt(520, 470, 300, k, 8, 0.82);
          return <T key={k} x={p[0]} y={p[1]} s={i + 1} size={64} color="#fff" o={g(4, 0.45 + i * 0.07)} />;
        })}
      </Stage>
      <Say x={1000} y={625} start={at(scene, 0, 0.08)} out={at(scene, 1, 0)} size={72} weight={900} color={GRN}>favorable</Say>
      <Card x={980} y={120} w={900} h={280} start={at(scene, 0, 0.3)} out={p1End} />
      <Lay x={1030} y={140} size={84} tex={A} start={at(scene, 0, 0.38)} out={p1End} />
      <Lay x={1030} y={140} size={84} tex={B} start={at(scene, 0, 0.5)} out={p1End} />
      <Lay x={1030} y={140} size={84} tex={Cc} start={at(scene, 0, 0.62)} out={p1End} />
      <Eq x={1010} y={425} start={at(scene, 0, 0.84)} out={p1End} tex={`P(\\text{green}) = \\dfrac{${tG('3')}}{${tB('8')}}`} size={84} />
      <Tag x={1000} y={610} start={at(scene, 1, 0.15)} out={at(scene, 2, 0.0)} color={BLU} size={56}>equally likely</Tag>
      <Say x={1000} y={705} start={at(scene, 1, 0.5)} out={at(scene, 2, 0.0)} size={50}>same size = same chance</Say>
      <Tag x={1000} y={610} start={at(scene, 2, 0.1)} out={p1End} color={GRN} size={56}>event A</Tag>
      <Tag x={1000} y={700} start={at(scene, 2, 0.5)} out={p1End} color={VIO} size={56}>not A</Tag>
      <Card x={960} y={130} w={930} h={190} start={p1End + 4} />
      <Eq x={990} y={180} start={p1End + 8} size={72} tex={`P(${tV('\\text{not }A')}) = ${tB('1')} - P(${tG('A')})`} />
      <Eq x={1010} y={380} start={at(scene, 4, 0.12)} size={76} tex={`\\dfrac{${tB('8')}}{${tB('8')}} - \\dfrac{${tG('3')}}{${tB('8')}} = \\dfrac{${tV('5')}}{${tB('8')}}`} />
      <Mk x={1560} y={412} ok start={at(scene, 4, 0.85)} />
      <Say x={1010} y={600} start={at(scene, 4, 0.5)} size={56} weight={900} color={VIO}>5 slices are not green</Say>
    </>
  );
};


// =====================================================================================
const Pos: React.FC<{ x: number; y: number; o?: number; children: React.ReactNode }> = ({ x, y, o = 1, children }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap' }}>{children}</div>;

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const split = g(1, 0, 30);
  const back3 = g(2, 0.1, 20);
  const regroup = g(4, 0, 24);
  const gapOf = (k: number) => 20 * split * (k < 3 ? 1 - back3 : 1) * (1 - regroup);
  const vio = (k: number) => g(4, 0.3 + (k - 3) * 0.06, 12);
  const glow = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.9));
  const lab = (k: number): [number, number] => slicePt(520, 470, 300, k, 8, 1, gapOf(k) + 70);
  const glowRow = pulse(f, at(scene, 7, 0.55), at(scene, 7, 0.98));
  const out3 = at(scene, 3, 0.0);
  const out7 = at(scene, 7, 0.0);
  // line 8: P(A) travels across the =
  const t0 = at(scene, 7, 0.38);
  const tr = F(f, t0, 30);
  const from: [number, number] = [1000, 205];
  const to: [number, number] = [1590, 405];
  const gx = from[0] + (to[0] - from[0]) * tr;
  const gy = from[1] + (to[1] - from[1]) * tr - 80 * Math.sin(Math.PI * tr);
  const row1: Tok[] = [
    { tex: 'P(A)', color: GRN, show: 1 - 0.75 * tr },
    { tex: '+' },
    { tex: 'P(\\text{not }A)', color: VIO },
    { tex: '=' },
    { tex: '1', color: BLU },
  ];
  const row2: Tok[] = [
    { tex: 'P(\\text{not }A)', color: VIO, show: g(7, 0.3) },
    { tex: '=', show: g(7, 0.3) },
    { tex: '1', color: BLU, show: g(7, 0.3) },
    { tex: '-', show: tr > 0.5 ? F(f, t0 + 18, 8) : 0, color: C.red },
    { tex: 'P(A)', color: GRN, show: tr >= 1 ? 1 : 0, hl: tr >= 1 ? 1 : 0 },
  ];
  return (
    <>
      <Stage>
        <Spinner
          cx={SC[0]}
          cy={SC[1]}
          r={SC[2]}
          glow={glow}
          gap={gapOf}
          fill={(k) => (k < 3 ? GRN : mix(NEUTRAL, VIO, 0.85 * vio(k)))}
        />
        <Spinner cx={1440} cy={400} r={180} spans={[180, 90, 90]} fill={(k) => (k === 0 ? mix(NEUTRAL, BLU, 0.4) : NEUTRAL)} hub={false} o={win(f, at(scene, 3, 0.08), at(scene, 4, 0.0))} />
      </Stage>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
        const [x, y] = slicePt(520, 470, 300, k, 8, 0.72, gapOf(k));
        const o = k < 3 ? g(1, 0.45 + k * 0.1) * (1 - g(2, 0.35)) : g(1, 0.45 + k * 0.05) * (1 - g(4, 0));
        return (
          <Pos key={k} x={x} y={y} o={o}>
            <Tex tex={'\\dfrac{1}{8}'} size={48} color={k < 3 ? '#fff' : C.ink} />
          </Pos>
        );
      })}
      <Pos x={lab(1)[0]} y={lab(1)[1]} o={g(2, 0.45) * (1 - g(4, 0))}>
        <Tex tex={`\\dfrac{${tG('3')}}{8}`} size={56} />
      </Pos>
      <Tag x={1000} y={160} start={at(scene, 0, 0.35)} out={out3} color={BLU} size={56}>all chances = 1</Tag>
      <Eq x={1000} y={270} start={at(scene, 1, 0.5)} out={out3} size={72} tex={`8 \\times \\dfrac{1}{8} = ${tB('1')}`} />
      <Eq x={1000} y={430} start={at(scene, 2, 0.55)} out={out3} size={60} tex={`${tG('3')} \\times \\dfrac18 = \\dfrac{${tG('3')}}{8} = \\dfrac{${tG('\\text{favorable}')}}{${tB('\\text{total}')}}`} />
      <Tag x={1180} y={620} start={at(scene, 3, 0.2)} out={at(scene, 4, 0.0)} color={C.red} size={56}>shares not equal</Tag>
      <Tag x={1000} y={160} start={at(scene, 4, 0.45)} out={out7} color={C.ink} size={52}>never both</Tag>
      <Tag x={1000} y={260} start={at(scene, 4, 0.75)} out={out7} color={C.ink} size={52}>never neither</Tag>
      <Eq x={1000} y={380} start={at(scene, 5, 0.5)} out={out7} size={96} tex={`${tG('3')} + ${tV('5')} = ${tB('8')}`} />
      <Eq x={1000} y={540} start={at(scene, 6, 0.35)} out={out7} size={84} tex={`\\dfrac{${tG('3')}}{${tB('8')}} + \\dfrac{${tV('5')}}{${tB('8')}} = ${tB('1')}`} />
      <Card x={960} y={150} w={930} h={430} start={out7 + 2} glow={glowRow} border={glowRow > 0.05 ? GRN : undefined} />
      <TokRow x={990} y={200} toks={row1} size={66} start={out7 + 4} />
      <TokRow x={990} y={400} toks={row2} size={66} start={out7 + 4} />
      <div style={{ position: 'absolute', left: gx - 10, top: gy, opacity: tr > 0 && tr < 1 ? 1 : 0, transform: 'translateY(0)' }}>
        <Tex tex={`${tG('P(A)')}`} size={66} />
      </div>
      <Chime at={at(scene, 7, 0.95)} />
    </>
  );
};

// =====================================================================================
const GX = 260;
const GY = 250;
const CW = 160;
const CH = 100;
const PAIRS: ('H' | 'T')[][] = [['H', 'H'], ['H', 'T'], ['T', 'H'], ['T', 'T']];
const Pair: React.FC<{ x: number; y: number; p: ('H' | 'T')[]; o?: number }> = ({ x, y, p, o = 1 }) => (
  <>
    <Coin x={x - 26} y={y} r={22} face={p[0]} o={o} font={26} />
    <Coin x={x + 26} y={y} r={22} face={p[1]} o={o} font={26} />
  </>
);

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const flipT = Math.min(1, f / 30);
  const bigO = 1 - g(0, 0.35, 8);
  const rowO = (i: number) => g(0, 0.42 + i * 0.14, 8);
  const copy = g(1, 0, 20);
  const cellO = (r: number, c: number) => F(f, at(scene, 1, 0.25) + r * 8 + c, 6);
  const scan = Math.floor((f - at(scene, 1, 0.04)) / 3);
  const idx = (r: number, c: number) => r * 4 + c;
  const noHead = g(2, 0.62, 10);
  const toGreen = (r: number, c: number) => F(f, at(scene, 3, 0.08) + (idx(r, c) % 15) * 2, 8);
  const gFill = (r: number, c: number) => {
    if (r === 3 && c === 3) return mix(NEUTRAL, VIO, 0.85 * noHead);
    return mix(NEUTRAL, GRN, 0.75 * toGreen(r, c));
  };
  const rowsOut = at(scene, 4, 0.0);
  const bars = g(5, 0.15, 24);
  const gw = 40 + 560 * bars;
  return (
    <>
      <Stage>
        {[420, 640].map((x, i) => (
          <Coin key={i} x={x} y={430} r={80} face={f < 36 ? (Math.floor(flipT * 6 + i) % 2 === 0 ? 'H' : 'T') : i === 0 ? 'H' : 'T'} flip={f < 36 ? Math.max(0.05, Math.abs(Math.cos(flipT * Math.PI * 4))) : 1} o={bigO} />
        ))}
        {PAIRS.map((p, i) => (
          <Pair key={i} x={190} y={GY + CH * i + CH / 2} p={p} o={rowO(i)} />
        ))}
        {PAIRS.map((p, j) => {
          const sx = 190 + (GX + CW * j + CW / 2 - 190) * copy;
          const sy = GY + CH * j + CH / 2 + (212 - (GY + CH * j + CH / 2)) * copy;
          return <Pair key={j} x={sx} y={sy} p={p} o={g(1, 0, 4)} />;
        })}
        <Grid
          x0={GX}
          y0={GY}
          cw={CW}
          ch={CH}
          rows={4}
          cols={4}
          o={cellO}
          fill={gFill}
          ring={(r, c) => (scan >= idx(r, c) && scan < idx(r, c) + 2 && noHead < 0.5 ? { color: C.ink, w: 7 } : undefined)}
        />
        <T x={820} y={698} s="no heads" size={46} color={VIO} o={noHead} />
        <T x={480} y={698} s="at least one head" size={46} color={GRN} o={g(4, 0.45)} />
        {/* bars (line 7) */}
        <g opacity={g(5, 0.1)}>
          <rect x={1000} y={290} width={gw} height={70} rx={16} fill={GRN} />
          <rect x={1000} y={420} width={40} height={70} rx={14} fill={VIO} />
          <T x={1000 + gw - 24} y={325} s="15" size={56} color="#fff" anchor="end" o={bars} />
          <T x={1060} y={455} s="1" size={56} color={VIO} anchor="start" />
        </g>
      </Stage>
      <Tag x={1000} y={170} start={at(scene, 0, 0.3)} out={rowsOut} color={BLU} size={56}>4 ways</Tag>
      <Eq x={1000} y={270} start={at(scene, 1, 0.6)} out={rowsOut} size={84} tex={`4 \\times 4 = ${tB('16')}`} />
      <Eq x={1000} y={360} start={at(scene, 2, 0.55)} out={rowsOut} size={76} tex={`P(\\text{no heads}) = \\dfrac{${tV('1')}}{${tB('16')}}`} />
      <Eq x={1000} y={570} start={at(scene, 3, 0.4)} out={rowsOut} size={76} tex={`\\dfrac{${tB('16')}}{${tB('16')}} - \\dfrac{${tV('1')}}{${tB('16')}} = \\dfrac{${tG('15')}}{${tB('16')}}`} />
      <Tag x={1000 + gw + 24} y={288} start={at(scene, 4, 0.55)} color={GRN} size={56}>15×</Tag>
      <Card x={1000} y={580} w={860} h={200} start={at(scene, 5, 0.1)} />
      <Say x={1030} y={600} w={800} start={at(scene, 5, 0.15)} size={60} weight={900}>
        Every outcome is either <span style={{ color: GRN }}>in</span>, or <span style={{ color: VIO }}>out</span>.
      </Say>
      <Chime at={at(scene, 4, 0.95)} />
    </>
  );
};
void [AMB, SLATE, Lbl, Mk, pop];
