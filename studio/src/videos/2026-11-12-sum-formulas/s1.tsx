import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { CARD_TEX, Card, ChipT, F, HBrace, NEUT, OFig, PRow, RFig, SLATE, SUMBOX, T, TexAt, cardAll, progTex, type Part } from './figs';
import { Chime, Eq, Mk, Say, Tag, VIO, pulse, tBl, tN, tP, win } from './parts';
import { BLU, GRN, PINK } from './parts';

// ============================================================================================
// intro: 1^3 + ... + 10^3 = ? with ten growing cubes
// ============================================================================================
const IsoCube: React.FC<{ xc: number; yb: number; s: number; k: number; sc?: number }> = ({ xc, yb, s, k, sc = 1 }) => {
  const w = (Math.sqrt(3) / 2) * s;
  const P = (x: number, y: number) => `${xc + x * w},${yb + y * s}`;
  const face = (pts: string, fill: string) => <polygon points={pts} fill={fill} stroke={SLATE} strokeWidth={2.5} strokeLinejoin="round" />;
  return (
    <g transform={`translate(${xc} ${yb}) scale(${sc}) translate(${-xc} ${-yb})`} key={k}>
      {face([P(0, 0), P(-1, -0.5), P(-1, -1.5), P(0, -1)].join(' '), '#dfe5f1')}
      {face([P(0, 0), P(1, -0.5), P(1, -1.5), P(0, -1)].join(' '), '#c9d3e6')}
      {face([P(0, -1), P(-1, -1.5), P(0, -2), P(1, -1.5)].join(' '), '#f3f6fb')}
    </g>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs: number[] = [];
  let x = 200;
  for (let k = 1; k <= 10; k++) {
    const w = Math.sqrt(3) * 12 * k;
    xs.push(x + w / 2);
    x += w + 40;
  }
  const L1 = scene.lines[0].frames;
  return (
    <>
      <Stage>
        {xs.map((xc, i) => {
          const k = i + 1;
          const t0 = at(scene, 0, 0.5) + i * Math.round(L1 * 0.05);
          const p = pulse(f, t0, t0 + 6);
          return <IsoCube key={k} xc={xc} yb={800} s={12 * k} k={k} sc={1 + 0.12 * p} />;
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 290, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36 }}>
        <Tex tex="1^3 + 2^3 + 3^3 + \cdots + 10^3 = \;?" size={96} />
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 64, fontWeight: 900, opacity: F(f, at(scene, 1, 0.22), 8), transform: `scale(${0.8 + 0.2 * F(f, at(scene, 1, 0.22), 8)})` }}>10 s</div>
      </div>
      <Say x={110} y={125} start={at(scene, 1, 0.35)} size={104} weight={900} w={1100}>Sum Formulas</Say>
    </>
  );
};

// ============================================================================================
// says: four formula cards, one big at a time; earlier ones dock at the top
// ============================================================================================
const DOCK_Y = [110, 250, 352];
const BIG_Y = 520;
const CardDock: React.FC<{ i: number; starts: number[]; dockAt: number; fn?: (f: number) => string; extra?: React.ReactNode }> = ({ i, starts, dockAt, fn }) => {
  const f = useCurrentFrame();
  const p = dockAt < 0 ? 0 : F(f, dockAt, 14);
  const y = BIG_Y + ((DOCK_Y[i] ?? BIG_Y) - BIG_Y) * p;
  return <PRow x={100} y={y} parts={CARD_TEX[i].parts(starts)} fn={fn} size={80} scale={1 - 0.38 * p} />;
};

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  // card 1
  const s1 = [a(0, 0.05), a(0, 0.42), a(0, 0.5), a(1, 0.62)];
  // card 2
  const s2 = [a(2, 0.2), a(2, 0.68), a(2, 0.84)];
  // card 3: fraction built n, n+1, 2n+1, 6
  const s3 = [a(3, 0.12), a(3, 0.38)];
  const fr3 = [a(3, 0.45), a(3, 0.6), a(3, 0.72), a(3, 0.9)];
  const vis = (t: string, s: number) => (f >= s ? t : `{\\color{transparent}${t.replace(/\\color\{#[0-9a-fA-F]+\}/g, '')}}`);
  const n = tN('n');
  const card3 = (ff: number) =>
    `${ff >= s3[0] ? `1^2 + 2^2 + \\cdots + ${n}^2` : `{\\color{transparent}1^2 + 2^2 + \\cdots + n^2}`} ${ff >= s3[1] ? '=' : '{\\color{transparent}=}'} \\dfrac{${vis(n, fr3[0])}\\,${vis(`(${n}+1)`, fr3[1])}\\,${vis(`(2${n}+1)`, fr3[2])}}{${vis('6', fr3[3])}}`;
  // card 4
  const s4 = [a(4, 0.1), a(4, 0.4), a(4, 0.62)];
  const dockT = [a(2, 0.0), a(3, 0.0), a(4, 0.0)];
  const labO = (i: number, from: number, to?: number) => win(f, from, to);
  const flip = F(f, a(1, 0.12), 30);
  const slide = F(f, a(1, 0.12), 30);
  return (
    <>
      {/* card 1 */}
      <CardDock i={0} starts={s1} dockAt={dockT[0]} />
      <CardDock i={1} starts={s2} dockAt={dockT[1]} />
      <CardDock i={2} starts={s3.concat(0, 0)} dockAt={dockT[2]} fn={card3} />
      <CardDock i={3} starts={s4} dockAt={-1} />
      {/* labels under the big card */}
      <Say x={100} y={BIG_Y + 175} start={a(1, 0.65)} out={dockT[0]} size={50} weight={800} color={C.muted} w={900}>
        <span style={{ color: C.blue }}>T</span>
        <span style={{ color: C.blue, fontSize: 36 }}>n</span> = the <span style={{ color: C.blue }}>triangle number</span>
      </Say>
      <Say x={100} y={BIG_Y + 175} start={a(2, 0.5)} out={dockT[1]} size={50} weight={800} color={C.muted} w={1200}>
        <span style={{ color: VIO }}>2n − 1</span> = the nth odd number
      </Say>
      <Say x={100} y={BIG_Y + 175} start={a(3, 0.05)} out={dockT[2]} size={50} weight={800} color={C.muted} w={900}>squares</Say>
      {/* Figure R next to card 1 */}
      <Stage>
        <g opacity={F(f, a(1, 0.0), 10) * (1 - F(f, dockT[0], 10))}>
          <RFig ox={1530} oy={812} u={68} flip={flip} slide={slide} />
        </g>
      </Stage>
    </>
  );
};

// ============================================================================================
// formula: all four cards, rule "start at 1, n = how many terms"; n = 3 check
// ============================================================================================
const NAMES = ['triangle number', 'odd numbers', 'squares', 'cubes'];
const GY = (i: number) => 200 + i * 158;
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const big = F(f, a(1, 0.0), 16);
  const flash = (i: number) => pulse(f, a(0, 0.5 + i * 0.07), a(0, 0.58 + i * 0.07));
  const tex = (i: number) => progTex(cardAll(i), 1e9);
  return (
    <>
      {NAMES.map((nm, i) => {
        const dim = i === 1 ? 1 : 1 - big;
        const gy = GY(i) + (250 - GY(i)) * (i === 1 ? big : 0);
        return (
          <div key={i} style={{ opacity: dim * F(f, a(0, 0.04 + i * 0.04), 10) }}>
            <div style={{ position: 'absolute', left: 60, top: gy, transform: `scale(${i === 1 ? 1 + 0.06 * big : 1})`, transformOrigin: '50% 0' }}>
              <div style={{ width: 1800, height: 150, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', position: 'relative' }}>
                <div style={{ position: 'absolute', left: 36, top: 53, fontSize: 44, fontWeight: 800, color: C.muted }}>{nm}</div>
                <div style={{ position: 'absolute', left: 400, top: 0, height: 150, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                  <Tex tex={tex(i)} size={54} />
                </div>
                <div style={{ position: 'absolute', left: 396, top: 32, width: 56, height: 86, borderRadius: 20, border: `7px solid ${C.green}`, opacity: flash(i) }} />
              </div>
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 118, display: 'flex', justifyContent: 'center', opacity: F(f, a(0, 0.3), 10) * (1 - big) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 50, fontWeight: 900 }}>start at 1 · n = how many terms</div>
      </div>
      <PRow x={960} y={520} center={1700} size={96} parts={[[`n = ${tN('3')}:`, a(1, 0.2)], [`\\quad 1 + 3 + 5`, a(1, 0.3)], [`= ${tP('9')}`, a(1, 0.62)], [`= ${tN('3')}^2`, a(1, 0.72)]]} />
      <Mk x={1675} y={560} ok start={a(1, 0.9)} />
    </>
  );
};

// ============================================================================================
// proof-odd: Figure O
// ============================================================================================
const OX = 300;
const OY = 820;
const OU = 100;
export const ProofOdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const L2 = scene.lines[1].frames;
  const per = Math.max(5, Math.min(8, Math.floor((L2 * 0.16) / 5)));
  const start2 = [a(1, 0.1), a(1, 0.48), a(1, 0.76)];
  const appear = (k: number, idx: number) => {
    if (k === 1) return 3;
    return start2[k - 2] + idx * per;
  };
  const split = F(f, a(2, 0.12), 10);
  // current side
  const side = f >= start2[2] + 6 * per ? 4 : f >= start2[1] + 4 * per ? 3 : f >= start2[0] + 2 * per ? 2 : f >= 3 ? 1 : 0;
  const braceO = side >= 2 ? 1 : 0;
  const lab = (t: number) => F(f, a(2, t), 8);
  const nn = F(f, a(3, 0.62), 10);
  const sideLab = side === 4 && f >= a(3, 0.62) ? `${tN('n')} \\times ${tN('n')}` : `${side} \\times ${side}`;
  const sq = (v: number) => v * v;
  void sq;
  const topY = OY - side * OU;
  const glow = pulse(f, a(3, 0.6), a(3, 0.99));
  return (
    <>
      <Stage>
        <OFig ox={OX} oy={OY} u={OU} layers={4} appear={appear} split={split} splitK={4} />
        {side >= 2 && <HBrace x0={OX} x1={OX + side * OU} y={topY - 10} color={C.ink} o={braceO} />}
        {/* labels on the split L (line 3) */}
        <T x={OX + 350} y={OY - 150} t="3" color={VIO} size={60} o={lab(0.3) * (1 - nn)} halo={false} />
        <T x={OX + 150} y={OY - 350} t="3" color={VIO} size={60} o={lab(0.2) * (1 - nn)} halo={false} />
        <T x={OX + 350} y={OY - 350} t="1" color={C.ink} size={60} o={lab(0.45) * (1 - nn)} halo={false} />
        {glow > 0 && <rect x={OX - 6} y={OY - 4 * OU - 6} width={4 * OU + 12} height={4 * OU + 12} rx={8} fill="none" stroke={C.green} strokeWidth={9} opacity={glow} />}
      </Stage>
      <TexAt x={OX + (side * OU) / 2} y={topY - 70} tex={sideLab} size={64} o={braceO} />
      {/* right panel: running sums */}
      <PRow x={920} y={250} size={68} parts={[['1', 3]]} out={start2[0] + 2 * per - 8} />
      <PRow x={920} y={250} size={68} parts={[['1 + 3', start2[0] + 2 * per - 12], [`= ${tP('4')}`, start2[0] + 3 * per + 10]]} out={start2[1]} />
      <PRow x={920} y={250} size={68} parts={[['1 + 3 + 5', start2[1] + 2 * per], [`= ${tP('9')}`, start2[1] + 5 * per + 6]]} out={start2[2]} />
      <PRow x={920} y={250} size={68} parts={[['1 + 3 + 5 + 7', start2[2] + 2 * per], [`= ${tP('16')}`, start2[2] + 7 * per + 8]]} />
      <PRow x={920} y={400} size={64} parts={[['3 + 3 + 1', a(2, 0.7)], ['= 7', a(2, 0.93)]]} out={a(3, 0.0)} />
      <PRow x={920} y={400} size={54} parts={[[`(${tN('n')} - 1) + (${tN('n')} - 1) + 1`, a(3, 0.1)], [`= 2${tN('n')} - 1`, a(3, 0.3)]]} />
      <PRow x={900} y={540} size={50} parts={[[`1 + 3 + 5 + \\cdots + (2${tN('n')} - 1)`, a(3, 0.62)], [`= ${SUMBOX}`, a(3, 0.8)]]} bg />
      <Say x={920} y={680} start={a(2, 0.2)} out={a(3, 0.0)} size={46} w={800}>
        <span style={{ color: C.muted }}>a row, a column, a corner</span>
      </Say>
    </>
  );
};

void [Card, ChipT, Eq, Tag, Chime, HBrace, NEUT, OFig, BLU, GRN, PINK, tBl, ease, C, T];
