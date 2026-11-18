import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arc2, Brace, Card, Chain, chainPos, Chip, Choices5, CRow, F, Lab, Spyglass, VBrace, Zero, type Cho, type TileS } from './kit';
import { AMB, BLU, CHIME, Mk, TICK, VIO, cl, tG } from './parts';

const vi = (s: string) => cl('#7b61ff', s);
const am = (s: string) => cl('#f59f0a', s);
const bl = (s: string) => cl('#3c83f6', s);
const Chime: React.FC<{ t: number }> = ({ t }) => (
  <Sequence from={t} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// =====================================================================================
// Example 1
export const Ex1: SceneComponent = ({ scene }) => (
  <>
    <CRow
      y={360}
      size={84}
      toks={[
        { tex: `\\dfrac{1}{${vi('4')}\\cdot${am('5')}}`, at: at(scene, 0, 0.3) },
        { tex: `+\\dfrac{1}{${vi('5')}\\cdot${am('6')}}`, at: at(scene, 0, 0.78) },
        { tex: '+\\cdots+', at: at(scene, 1, 0.0) },
        { tex: `\\dfrac{1}{${vi('19')}\\cdot${am('20')}}`, at: at(scene, 1, 0.4) },
        { tex: '=\\;?', at: at(scene, 1, 0.85), color: C.violet },
      ]}
    />
  </>
);

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4, 0);
  const slide = at(scene, 2, 0.6);
  const cancels = [at(scene, 2, 0.78), at(scene, 2, 0.86), at(scene, 2, 0.94)];
  const gaps = [0, 1, 2].map(() => 30 * (1 - F(f, slide, 20)));
  const sv0 = at(scene, 3, 0.18);
  const sv3 = at(scene, 3, 0.68);
  const tiles: TileS[] = [
    { shell: at(scene, 1, 0.05), plus: { tex: '\\dfrac14', show: at(scene, 1, 0.1), ring: sv0 }, minus: { tex: '-\\dfrac15', show: at(scene, 1, 0.3), cancel: cancels[0] } },
    { shell: at(scene, 1, 0.45), plus: { tex: '\\dfrac15', show: at(scene, 1, 0.5), cancel: cancels[0] }, minus: { tex: '-\\dfrac16', show: at(scene, 1, 0.75), cancel: cancels[1] } },
    { shell: at(scene, 1, 0.85), plus: { tex: '\\cdots', show: at(scene, 1, 0.9), cancel: cancels[1] }, minus: { tex: '\\cdots', show: at(scene, 1, 0.9), cancel: cancels[2] } },
    { shell: at(scene, 2, 0.4), plus: { tex: '\\dfrac1{19}', show: at(scene, 2, 0.45), cancel: cancels[2] }, minus: { tex: '-\\dfrac1{20}', show: at(scene, 2, 0.62), ring: sv3 } },
  ];
  tiles[1].plus.cancel = cancels[0];
  tiles.forEach((t, i) => {
    if (i > 0) t.tilt = (t.plus.cancel as number) ?? undefined;
  });
  const g = { cx: 960, y: 440, tw: 300, th: 140, gaps };
  const pos = chainPos(g, tiles);
  const ghost = F(f, at(scene, 3, 0.3), 14) * (1 - F(f, L4, 10));
  const strike = F(f, at(scene, 3, 0.45), 10);
  const hit = at(scene, 4, 0.9);
  return (
    <>
      <CRow
        y={120}
        size={56}
        toks={[
          { tex: `\\dfrac{1}{${vi('4')}\\cdot${am('5')}}+\\dfrac{1}{${vi('5')}\\cdot${am('6')}}+\\cdots+\\dfrac{1}{${vi('19')}\\cdot${am('20')}}` },
        ]}
      />
      <Chip x={960} y={300} start={at(scene, 0, 0.35)} color={C.ink} size={42} center>Which formula? neighbors on the bottom → split</Chip>
      <Chain g={g} tiles={tiles} size={50} />
      {[0, 1, 2].map((i) => (
        <Zero key={i} x={pos[i + 1].x} y={420} t={cancels[i] + 2} size={44} />
      ))}
      {ghost > 0 && (
        <div style={{ position: 'absolute', left: pos[0].x - 120 - (1 - ghost) * 120, top: 440, height: 140, display: 'flex', alignItems: 'center', opacity: ghost, color: C.red }}>
          <div style={{ position: 'relative' }}>
            <Tex tex="1\,-" size={64} color={C.red} />
            <div style={{ position: 'absolute', left: 0, top: '50%', height: 8, width: `${strike * 100}%`, background: C.ink, borderRadius: 4 }} />
          </div>
        </div>
      )}
      <Lab x={pos[0].x + 100} y={610} start={at(scene, 3, 0.4)} out={L4} size={40} color={C.red}>this chain starts at 4</Lab>
      <CRow
        y={640}
        size={56}
        toks={[
          { tex: `${tG('\\dfrac14')}-${tG('\\dfrac1{20}')}`, at: at(scene, 4, 0.0) },
          { tex: '=\\dfrac5{20}-\\dfrac1{20}', at: at(scene, 4, 0.28) },
          { tex: '=\\dfrac4{20}', at: at(scene, 4, 0.62) },
          { tex: '=\\dfrac15', at: at(scene, 4, 0.87), color: C.green, pop: true },
        ]}
      />
      {f >= hit && (
        <div style={{ position: 'absolute', left: 1560, top: 630, background: C.green, color: '#fff', borderRadius: 40, padding: '8px 36px', transform: `scale(${pop(f, hit)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="\dfrac15" size={72} color="#fff" />
        </div>
      )}
      <Chime t={at(scene, 4, 0.97)} />
    </>
  );
};

// =====================================================================================
// Example 2
const TRIS = [330, 600, 880, 1200];
const Tri: React.FC<{ cx: number; y: number; k: number; o: number; gap?: number; color?: string }> = ({ cx, y, k, o, gap = 34, color = C.violet }) => (
  <g opacity={o}>
    {Array.from({ length: k }, (_, r) =>
      Array.from({ length: r + 1 }, (_, c) => <circle key={`${r}-${c}`} cx={cx + (c - r / 2) * gap} cy={y + r * gap} r={13} fill={color} />),
    )}
  </g>
);
const CH2 = (t: number[], extra?: Partial<Record<number, Partial<Cho>>>): Cho[] =>
  ['\\dfrac{99}{100}', '\\dfrac{196}{99}', '\\dfrac{99}{50}', '2', '\\dfrac{101}{50}'].map((tex, i) => ({ tex, at: t[i], ...(extra?.[i] ?? {}) }));
const Q2 = `\\dfrac11+\\dfrac13+\\dfrac16+\\cdots+\\dfrac1{T_{99}}`;

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [0.5, 0.58, 0.66, 0.74].map((x) => at(scene, 0, x));
  const nums = ['1', '3', '6', '10'];
  const nt = [0.68, 0.76, 0.84, 0.92].map((x) => at(scene, 0, x));
  return (
    <>
      <Chip x={960} y={120} start={at(scene, 0, 0.3)} color={C.violet} size={44} center>triangular numbers</Chip>
      <Stage>
        {[1, 2, 3, 4].map((k, i) => (
          <Tri key={k} cx={TRIS[i]} y={210} k={k} o={ease(f, t[i], 10)} />
        ))}
      </Stage>
      {nums.map((n, i) => (
        <Lab key={n} x={TRIS[i]} y={395} start={nt[i]} tex={n} size={60} />
      ))}
      <Lab x={1470} y={395} start={nt[3] + 6} tex="\cdots" size={60} />
      <CRow
        y={450}
        size={68}
        toks={[
          { tex: '\\dfrac11+\\dfrac13+\\dfrac16+\\cdots+\\dfrac1{T_{99}}', at: at(scene, 1, 0.2) },
        ]}
      />
      <Lab x={1290} y={650} start={at(scene, 1, 0.75)} size={40} color={C.muted}>↑ the 99th triangular number</Lab>
      <Choices5 y={700} items={CH2([at(scene, 2, 0.25), at(scene, 2, 0.6), at(scene, 3, 0.15), at(scene, 3, 0.5), at(scene, 3, 0.75)])} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <CRow y={78} size={56} cx={1180} toks={[{ tex: Q2 }]} />
    <Choices5 y={262} items={CH2([0, 0, 0, 0, 0])} />
    <Countdown scene={scene} seconds={5} x={960} y={680} tick={TICK} />
  </>
);

const DX = 300;
const DY = 400;
const DS = 56;
const dotXY = (c: number, r: number): [number, number] => [DX + c * DS, DY + r * DS];

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4, 0);
  const dotsOut = 1 - F(f, L4, 10);
  // amber copy: appears above, turns 180, then moves into place (+1 column, +5 rows down)
  const appear = F(f, at(scene, 1, 0.08), 10);
  const turn = F(f, at(scene, 1, 0.3), 24);
  const move = F(f, at(scene, 1, 0.6), 26);
  const ang = turn * Math.PI;
  const ox = 1.5 * DS;
  const oy = 1.5 * DS;
  const upshift = -5 * DS * (1 - move);
  const rshift = DS * move;
  const dotsV: [number, number][] = [];
  const dotsA: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c <= r; c++) {
      dotsV.push(dotXY(c, r));
      const px = c * DS - ox;
      const py = r * DS - oy;
      const rx = px * Math.cos(ang) - py * Math.sin(ang) + ox;
      const ry = px * Math.sin(ang) + py * Math.cos(ang) + oy;
      dotsA.push([DX + rx + rshift, DY + ry + upshift]);
    }
  }
  const bK = F(f, at(scene, 1, 0.82), 12);
  // chips
  const reveal = at(scene, 5, 0.86);
  const chips = CH2([0, 0, 0, 0, 0], {
    0: { dim: at(scene, 6, 0.1), tag: { text: 'forgot the 2', at: at(scene, 6, 0.15), color: C.red } },
    1: { dim: at(scene, 7, 0.1), tag: { tex: '2\\left(1-\\tfrac1{99}\\right)', at: at(scene, 7, 0.2), color: C.red } },
    2: { right: reveal },
    3: { dim: at(scene, 9, 0.1), tag: { text: 'only if it\nnever ends', at: at(scene, 9, 0.35), color: C.red } },
    4: { dim: at(scene, 8, 0.1), tag: { tex: '2\\left(1+\\tfrac1{100}\\right)', at: at(scene, 8, 0.2), color: C.red } },
  });
  // mini chain (L4-L5, L9)
  const m0 = at(scene, 4, 0.3);
  const fadeLast = F(f, at(scene, 9, 0.35), 20);
  const mt: TileS[] = [
    { shell: m0, plus: { tex: '1', show: m0, ring: at(scene, 4, 0.6) }, minus: { tex: '-\\dfrac12', show: m0 + 6 } },
    { shell: m0 + 6, plus: { tex: '\\cdots', show: m0 + 8 }, minus: { tex: '\\cdots', show: m0 + 10 } },
    { shell: m0 + 10, plus: { tex: '\\dfrac1{99}', show: m0 + 14 }, minus: { tex: '-\\dfrac1{100}', show: m0 + 18, ring: at(scene, 4, 0.6) } },
  ];
  const mg = { cx: 1330, y: 130, tw: 280, th: 140, gaps: [0, 0] };
  const L5 = at(scene, 5, 0);
  return (
    <>
      <Chip x={960} y={120} start={at(scene, 0, 0.3)} out={at(scene, 1, 0)} color={C.ink} size={44} center>the formula is hiding</Chip>
      <div style={{ opacity: dotsOut }}>
        <Stage>
          <g opacity={appear}>
            {dotsA.map(([x, y], i) => <circle key={`a${i}`} cx={x} cy={y} r={20} fill={C.amber} />)}
          </g>
          {dotsV.map(([x, y], i) => <circle key={`v${i}`} cx={x} cy={y} r={20} fill={C.violet} />)}
          <VBrace x={DX - 50} y0={DY - 24} y1={DY + 3 * DS + 24} color={C.ink} o={bK} />
          <Brace x0={DX - 24} x1={DX + 4 * DS + 24} y={DY - 52} dir={-1} color={C.ink} o={bK} p={bK} />
        </Stage>
        <Lab x={DX - 100} y={DY + 1.5 * DS} start={at(scene, 1, 0.82)} tex="k" size={60} />
        <Lab x={DX + 2 * DS} y={DY - 105} start={at(scene, 1, 0.85)} tex="k+1" size={60} />
      </div>
      <Lab x={DX + 1.5 * DS} y={DY + 3 * DS + 55} start={at(scene, 2, 0.7)} out={L4} size={40} color={C.muted}>2 × 10 = 4 × 5 dots</Lab>
      <CRow
        y={140}
        size={52}
        cx={1330}
        w={1100}
        out={L4}
        toks={[
          { tex: `T_k=\\dfrac{k(k+1)}{2}`, at: at(scene, 2, 0.35) },
        ]}
      />
      <CRow
        y={290}
        size={52}
        cx={1330}
        w={1100}
        out={L4}
        toks={[
          { tex: `\\dfrac{4\\cdot5}{2}=10`, at: at(scene, 2, 0.8) },
        ]}
      />
      <Mk x={1560} y={335} ok start={at(scene, 2, 0.95)} out={L4} />
      <CRow
        y={440}
        size={50}
        cx={1330}
        w={1100}
        out={L4}
        toks={[
          { tex: `\\dfrac1{T_k}`, at: at(scene, 3, 0.25) },
          { tex: `=\\dfrac{2}{k(k+1)}`, at: at(scene, 3, 0.45) },
          { tex: `=${bl('2')}\\left(\\dfrac1k-\\dfrac1{k+1}\\right)`, at: at(scene, 3, 0.7) },
        ]}
      />
      {/* L4-L5 */}
      <div style={{ opacity: fadeLast > 0 ? 1 : 1 }}>
        <Chain g={mg} tiles={mt} size={46} />
      </div>
      {f >= at(scene, 9, 0.35) && <div style={{ position: 'absolute', left: 1330 + 140, top: 130, width: 140, height: 140, background: C.bg, opacity: fadeLast * 0.85 }} />}
      <Lab x={1330} y={300} start={m0 + 24} out={undefined} tex="k=1\dots99" size={44} color={C.muted} />
      <CRow y={335} size={56} cx={1330} w={1100} toks={[{ tex: `${bl('2')}\\left(1-\\dfrac1{100}\\right)`, at: at(scene, 4, 0.55) }]} out={L5} />
      <CRow
        y={335}
        size={52}
        cx={1330}
        w={1100}
        toks={[
          { tex: `1-\\dfrac1{100}`, at: at(scene, 5, 0.1) },
          { tex: `=\\dfrac{99}{100}`, at: at(scene, 5, 0.3), color: C.green },
        ]}
      />
      <CRow
        y={480}
        size={52}
        cx={1330}
        w={1100}
        toks={[
          { tex: `${bl('2')}\\times\\dfrac{99}{100}`, at: at(scene, 5, 0.52) },
          { tex: `=\\dfrac{99}{50}`, at: at(scene, 5, 0.84), color: C.green },
        ]}
      />
      <Choices5 y={640} items={chips} cx={960} />
      <Chime t={at(scene, 5, 0.97)} />
      <div style={{ display: 'none' }}>{L5}</div>
    </>
  );
};

// =====================================================================================
// Example 3
const CH3 = (t: number[], extra?: Partial<Record<number, Partial<Cho>>>): Cho[] =>
  ['\\dfrac{89}{180}', '\\dfrac{45}{91}', '\\dfrac12', '\\dfrac{46}{91}', '\\dfrac{90}{91}'].map((tex, i) => ({ tex, at: t[i], ...(extra?.[i] ?? {}) }));
const Q3 = `\\displaystyle\\sum_{k=1}^{9}\\dfrac{k}{k^4+k^2+1}`;

export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <CRow
      y={130}
      size={72}
      toks={[
        { tex: '\\displaystyle\\sum_{k=1}^{9}', at: at(scene, 0, 0.1) },
        { tex: '\\dfrac{k}{k^4+k^2+1}', at: at(scene, 0, 0.35) },
      ]}
    />
    <Lab x={960} y={425} start={at(scene, 1, 0.3)} size={40} color={C.muted}>Σ = add up, k from 1 to 9</Lab>
    <CRow y={455} size={64} toks={[{ tex: '=\\dfrac13+\\dfrac2{21}+\\cdots', at: at(scene, 1, 0.55) }]} />
    <Choices5 y={640} items={CH3([at(scene, 2, 0.3), at(scene, 2, 0.6), at(scene, 2, 0.85), at(scene, 3, 0.2), at(scene, 3, 0.65)])} />
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <CRow y={85} size={44} toks={[{ tex: Q3 }]} />
    <Choices5 y={262} items={CH3([0, 0, 0, 0, 0])} />
    <Countdown scene={scene} seconds={5} x={960} y={680} tick={TICK} />
  </>
);

const SMALL = vi('\\text{small}');
const BIG = am('\\text{big}');

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PX = 520;
  const L4 = at(scene, 4, 0);
  const L5 = at(scene, 5, 0);
  const L6 = at(scene, 6, 0);
  const L8 = at(scene, 8, 0);
  const L9 = at(scene, 9, 0);
  const L10 = at(scene, 10, 0);
  const shiftUp = F(f, L4, 14);
  const up = -(470 - 150) * shiftUp; // row 3 moves from y 470 to y 150
  const reveal = at(scene, 10, 0.88);
  // chain
  const cancels = [at(scene, 7, 0.86), at(scene, 7, 0.94), at(scene, 9, 0.5), at(scene, 9, 0.6)];
  const col = (i: number) => F(f, at(scene, 10, 0.05) + i * 9, 16);
  const g = { cx: 1250, y: 320, tw: 230, th: 122, gaps: [20, 20, 20, 20] };
  const sv = at(scene, 9, 0.7);
  const tiles: TileS[] = [
    { shell: at(scene, 6, 0.55), plus: { tex: '1', show: at(scene, 6, 0.58), ring: sv }, minus: { tex: '-\\dfrac13', show: at(scene, 6, 0.7), cancel: cancels[0] } },
    { shell: at(scene, 6, 0.8), plus: { tex: '\\dfrac13', show: at(scene, 6, 0.82), cancel: cancels[0] }, minus: { tex: '-\\dfrac17', show: at(scene, 6, 0.92), cancel: cancels[1] } },
    { shell: at(scene, 7, 0.15), plus: { tex: '\\dfrac17', show: at(scene, 7, 0.18), cancel: cancels[1] }, minus: { tex: '-\\dfrac1{13}', show: at(scene, 7, 0.3), cancel: cancels[2] } },
    { shell: at(scene, 9, 0.05), plus: { tex: '\\cdots', show: at(scene, 9, 0.08), cancel: cancels[2] }, minus: { tex: '\\cdots', show: at(scene, 9, 0.1), cancel: cancels[3] } },
    { shell: at(scene, 9, 0.08), plus: { tex: '\\cdots', show: at(scene, 9, 0.1), cancel: cancels[3] }, minus: { tex: '-\\dfrac1{91}', show: at(scene, 9, 0.35), ring: sv } },
  ];
  tiles[0].minus.scale = 1 - col(0);
  tiles[1].plus.scale = 1 - col(1);
  tiles[1].minus.scale = 1 - col(2);
  tiles[2].plus.scale = 1 - col(3);
  tiles[2].minus.scale = 1 - col(4);
  tiles[3].plus.scale = 1 - col(5);
  tiles[3].minus.scale = 1 - col(6);
  tiles[4].plus.scale = 1 - col(7);
  const colSum = [0, 1, 2, 3, 4, 5, 6, 7].reduce((a, i) => a + col(i), 0) / 8;
  const gs = g.gaps.map((x) => x * (1 - F(f, at(scene, 10, 0.0), 14)));
  const pos = chainPos({ ...g, gaps: gs }, tiles);
  const gg = { ...g, gaps: gs };
  const panelOut = (s: number) => s;
  void panelOut;
  const chipsB = CH3([0, 0, 0, 0, 0], {
    0: { dim: at(scene, 12, 0.1), tag: { tex: '\\tfrac12\\left(1-\\tfrac1{90}\\right)', at: at(scene, 12, 0.2), color: C.red } },
    1: { right: reveal },
    2: { dim: at(scene, 13, 0.1), tag: { text: 'never-ending sum', at: at(scene, 13, 0.15), color: C.red, above: true } },
    3: { dim: at(scene, 13, 0.5), tag: { tex: '\\tfrac12\\left(1+\\tfrac1{91}\\right)', at: at(scene, 13, 0.6), color: C.red } },
    4: { dim: at(scene, 11, 0.1), tag: { text: 'forgot ½', at: at(scene, 11, 0.2), color: C.red } },
  });
  const rows12Out = L4;
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 130 }}>
        <Tex tex={Q3} size={48} />
      </div>
      <Chip x={PX + 400} y={125} start={at(scene, 0, 0.45)} out={at(scene, 1, 0)} color={C.ink} size={42}>no neighbors → factor the bottom</Chip>
      {/* rows 1-2 */}
      <CRow y={150} size={58} cx={1200} w={1400} out={rows12Out} toks={[{ tex: '(k^2+1)^2=k^4+2k^2+1', at: at(scene, 1, 0.3) }]} />
      <Lab x={1350} y={262} start={at(scene, 1, 0.78)} out={rows12Out} size={42} color={C.red}>one k² too many</Lab>
      <CRow y={310} size={58} cx={1200} w={1400} out={rows12Out} toks={[{ tex: `k^4+k^2+1=(k^2+1)^2-k^2`, at: at(scene, 2, 0.45) }]} />
      <Lab x={1330} y={415} start={at(scene, 2, 0.75)} out={rows12Out} size={42} color={C.violet}>difference of squares</Lab>
      {/* row 3 (moves up) */}
      <div style={{ transform: `translateY(${up}px)` }}>
        <CRow y={470} size={58} cx={1200} w={1400} toks={[{ tex: `=(k^2+1-k)(k^2+1+k)`, at: at(scene, 3, 0.1) }]} out={at(scene, 3, 0.5)} />
        <CRow y={470} size={58} cx={1200} w={1400} toks={[{ tex: `=(${vi('k^2-k+1')})(${am('k^2+k+1')})`, at: at(scene, 3, 0.55) }]} out={L6} />
        <Lab x={1010} y={580} start={at(scene, 3, 0.8)} out={L6} size={42} color={VIO}>small</Lab>
        <Lab x={1270} y={580} start={at(scene, 3, 0.88)} out={L6} size={42} color={AMB}>big</Lab>
      </div>
      <CRow y={330} size={58} cx={1200} w={1400} out={L5} toks={[{ tex: `${BIG}-${SMALL}=2k`, at: at(scene, 4, 0.5) }]} />
      <CRow y={440} size={58} cx={1200} w={1400} out={L5} toks={[{ tex: `k=${bl('\\tfrac12')}(${BIG}-${SMALL})`, at: at(scene, 4, 0.82) }]} />
      <CRow y={330} size={54} cx={1200} w={1400} out={L6} toks={[{ tex: `\\dfrac{k}{${SMALL}\\cdot${BIG}}=${bl('\\tfrac12')}\\cdot\\dfrac{${BIG}-${SMALL}}{${SMALL}\\cdot${BIG}}`, at: at(scene, 5, 0.1) }]} />
      <CRow y={490} size={54} cx={1200} w={1400} toks={[{ tex: `=${bl('\\tfrac12')}\\left(\\dfrac1{${SMALL}}-\\dfrac1{${BIG}}\\right)`, at: at(scene, 5, 0.55) }]} out={L6} />
      {/* L6+: last row moves to top, dominoes */}
      <CRow y={120} size={46} cx={1200} w={1400} out={at(scene, 7, 0)} toks={[{ tex: `${bl('\\tfrac12')}\\left(\\dfrac1{${SMALL}}-\\dfrac1{${BIG}}\\right)`, at: L6 + 4 }]} />
      <div style={{ opacity: 1 }}>
        <Chain g={gg} tiles={tiles} size={44} />
      </div>
      {/* bracket + half */}
      <Stage>
        <rect x={pos[0].x - 22} y={g.y - 22} width={pos[4].x + pos[4].w - pos[0].x + 44} height={g.th + 44} rx={24} fill="none" stroke={BLU} strokeWidth={5} strokeDasharray="14 8" opacity={F(f, at(scene, 6, 0.5), 10) * (1 - 0.0)} />
        {[0, 1, 2].map((i) => {
          const a = F(f, at(scene, 7, 0.5), 12) * (1 - F(f, cancels[i === 0 ? 0 : 1] - 4, 6)) * (i < 2 ? 1 : 0);
          return <Arc2 key={i} x0={pos[i].x + pos[i].w * 0.75} x1={pos[i + 1].x + pos[i + 1].w * 0.25} y={g.y - 8} h={34} color={C.ink} o={a} />;
        })}
      </Stage>
      <Lab x={pos[0].x - 60} y={g.y + g.th / 2} start={at(scene, 6, 0.5)} out={L10} tex="\tfrac12\times" size={56} color={BLU} />
      <Lab x={pos[0].x + pos[0].w / 2} y={g.y + g.th + 55} start={at(scene, 6, 0.6)} out={L10} tex="k=1" size={44} color={C.muted} />
      <Lab x={pos[1].x + pos[1].w / 2} y={g.y + g.th + 55} start={at(scene, 6, 0.85)} out={L10} tex="k=2" size={44} color={C.muted} />
      <Lab x={pos[2].x + pos[2].w / 2} y={g.y + g.th + 55} start={at(scene, 7, 0.2)} out={L10} tex="k=3" size={44} color={C.muted} />
      <Lab x={pos[1].x + pos[1].w / 2} y={g.y - 62} start={at(scene, 7, 0.55)} out={cancels[1] + 10} size={38} color={C.muted}>big → next small</Lab>
      <CRow
        y={550}
        size={48}
        cx={900}
        w={1500}
        out={L9}
        toks={[
          { tex: `${vi('(k+1)^2-(k+1)+1')}`, at: at(scene, 8, 0.5), hl: 0 },
          { tex: `=k^2+2k+1-k-1+1`, at: at(scene, 8, 0.65) },
          { tex: `=${am('k^2+k+1')}`, at: at(scene, 8, 0.85) },
        ]}
      />
      <Mk x={1660} y={560} ok start={at(scene, 8, 0.95)} out={L9} />
      <CRow y={545} size={54} cx={1200} w={1500} out={L10} toks={[{ tex: `9^2+9+1=81+9+1=91`, at: at(scene, 9, 0.6) }]} />
      <CRow
        y={472}
        size={48}
        cx={1200}
        w={1360}
        toks={[
          { tex: `1-\\dfrac1{91}`, at: at(scene, 10, 0.4) },
          { tex: `=\\dfrac{90}{91}`, at: at(scene, 10, 0.55) },
          { tex: `\\quad`, at: at(scene, 10, 0.6) },
          { tex: `${bl('\\tfrac12')}\\times\\dfrac{90}{91}`, at: at(scene, 10, 0.7) },
          { tex: `=\\dfrac{45}{91}`, at: at(scene, 10, 0.88), color: C.green },
        ]}
      />
      <Spyglass x={pos[4].x + pos[4].w + 70} y={g.y + 20} p={F(f, at(scene, 10, 0.3), 20)} o={F(f, at(scene, 10, 0.3), 8) * (colSum > 0.5 ? 1 : 0)} />
      <Choices5 y={640} items={chipsB} />
      <Chime t={at(scene, 10, 0.97)} />
    </>
  );
};

void [Card, Zero];
