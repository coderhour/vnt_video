import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arc2, Card, Chain, chainPos, Chip, CRow, F, Lab, PALE, type TileS } from './kit';
import { BLU, Mk, cl, tG } from './parts';
import { FORMULA } from './s1';

const vi = (s: string) => cl('#7b61ff', s);
const am = (s: string) => cl('#f59f0a', s);
const bl = (s: string) => cl('#3c83f6', s);
const rd = (s: string) => cl('#ef4343', s);
const KK = `{\\color{#7b61ff}k}`;
const KP = `{\\color{#f59f0a}k+1}`;

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2, 0);
  const L3 = at(scene, 3, 0);
  const L5 = at(scene, 5, 0);
  const gone1 = L3; // trap 1 stuff out
  const SX = 360;
  const cw = 150;
  const bV = F(f, at(scene, 1, 0.06), 16);
  const bA = F(f, at(scene, 1, 0.22), 16);
  const red = F(f, at(scene, 1, 0.36), 10);
  const toGreen = F(f, at(scene, 2, 0.2), 12);
  const strip = F(f, at(scene, 1, 0.0), 16);
  // trap 2
  const cancelA = at(scene, 4, 0.28);
  const cancelB = at(scene, 4, 0.4);
  const svT = at(scene, 4, 0.7);
  const tiles: TileS[] = [
    { shell: at(scene, 3, 0.5), plus: { tex: '1', show: at(scene, 3, 0.55), ring: svT }, minus: { tex: '-\\dfrac13', show: at(scene, 3, 0.6), cancel: cancelA } },
    { shell: at(scene, 3, 0.62), plus: { tex: '\\dfrac12', show: at(scene, 3, 0.66), ring: svT + 6 }, minus: { tex: '-\\dfrac14', show: at(scene, 3, 0.7), cancel: cancelB } },
    { shell: at(scene, 3, 0.74), plus: { tex: '\\dfrac13', show: at(scene, 3, 0.78), cancel: cancelA }, minus: { tex: '-\\dfrac15', show: at(scene, 3, 0.82), ring: svT + 12 } },
    { shell: at(scene, 3, 0.86), plus: { tex: '\\dfrac14', show: at(scene, 3, 0.9), cancel: cancelB }, minus: { tex: '-\\dfrac16', show: at(scene, 3, 0.94), ring: svT + 18 } },
  ];
  const up = F(f, L5, 16);
  const g = { cx: 1110, y: 460 - 150 * up, tw: 330, th: 152, gaps: [24, 24, 24] };
  const pos = chainPos(g, tiles);
  const half = (i: number, side: 0 | 1) => pos[i].x + pos[i].w * (side ? 0.75 : 0.25);
  const arcO = F(f, at(scene, 4, 0.12), 10) * (1 - F(f, L5, 8));
  const q2 = 1 - F(f, L5, 10);
  return (
    <>
      <Chip x={1300} y={100} start={at(scene, 0, 0.1)} out={gone1} color={C.red} size={64} center>Trap 1: not neighbors</Chip>
      <Chip x={960} y={100} start={at(scene, 3, 0.1)} out={undefined} color={C.red} size={64} center>Trap 2: more survivors</Chip>
      {/* trap 1 strip: 8 cells of 150 px */}
      <div style={{ opacity: 1 - F(f, gone1, 10) }}>
        <Stage>
          <rect x={SX} y={300} width={1200 * strip} height={100} fill={PALE} />
          <rect x={SX} y={300} width={600 * bV} height={50} fill="rgba(123,97,255,0.5)" />
          <rect x={SX} y={350} width={300 * bA} height={50} fill="rgba(245,159,10,0.5)" />
          <rect x={SX + 300} y={350} width={300} height={50} fill={C.red} opacity={0.85 * red * (1 - toGreen)} />
          <rect x={SX + 300} y={350} width={150} height={50} fill={C.green} opacity={0.95 * toGreen} />
          <rect x={SX + 450} y={350} width={150} height={50} fill={C.red} opacity={0.85 * red} />
          {Array.from({ length: 7 }, (_, i) => <line key={i} x1={SX + cw * (i + 1)} x2={SX + cw * (i + 1)} y1={300} y2={400} stroke="#333" strokeWidth={2} opacity={strip} />)}
          <rect x={SX} y={300} width={1200 * strip} height={100} fill="none" stroke="#333" strokeWidth={3} />
        </Stage>
        <Lab x={SX + 300} y={212} start={at(scene, 1, 0.12)} tex="\dfrac12 = 4\text{ cells}" size={50} color={C.violet} />
        <Lab x={SX + 150} y={490} start={at(scene, 1, 0.26)} tex="\dfrac14 = 2\text{ cells}" size={50} color={C.amber} />
        <Lab x={SX + 520} y={440} start={at(scene, 1, 0.4)} size={42} color={C.red}>gap = 2 cells</Lab>
        <Lab x={SX + 1130} y={262} start={at(scene, 1, 0.12)} size={40} color={C.muted}>8 cells</Lab>
        <CRow y={545} size={56} cx={640} w={900} toks={[{ tex: '\\dfrac{1}{2\\cdot4}=\\dfrac18', at: at(scene, 1, 0.14) }]} out={L2} />
        <CRow
          y={545}
          size={56}
          toks={[
            { tex: `${vi('\\dfrac12')}-${am('\\dfrac14')}`, at: at(scene, 1, 0.44) },
            { tex: `=${rd('\\dfrac14')}`, at: at(scene, 1, 0.6) },
          ]}
          cx={1370}
          w={800}
          out={L2}
        />
        <Mk x={1650} y={590} ok={false} start={at(scene, 1, 0.68)} out={L2} />
        <Chip x={1370} y={705} start={at(scene, 1, 0.82)} out={L2} color={C.red} size={44} center>twice too big</Chip>
        <CRow
          y={495}
          size={52}
          cx={960}
          w={1700}
          toks={[
            { tex: `\\dfrac{1}{2\\cdot4}=${bl('\\tfrac12')}\\left(\\dfrac12-\\dfrac14\\right)`, at: at(scene, 2, 0.36) },
            { tex: '=\\dfrac18', at: at(scene, 2, 0.5), color: C.green },
          ]}
        />
        <Mk x={1480} y={550} ok start={at(scene, 2, 0.58)} out={gone1} />
      </div>
      <Card x={960} y={645} w={1450} start={at(scene, 2, 0.68)} out={gone1} border={BLU}>
        <Tex tex={`\\dfrac{1}{${KK}(${KK}+d)}=${bl('\\dfrac1d')}\\left(\\dfrac1${KK}-\\dfrac1{${KK}+d}\\right)`} size={52} />
      </Card>
      {/* trap 2 */}
      <CRow
        y={205}
        size={52}
        out={L5}
        toks={[
          { tex: '\\dfrac{1}{1\\cdot3}', at: at(scene, 3, 0.4) },
          { tex: '+\\dfrac{1}{2\\cdot4}', at: at(scene, 3, 0.55) },
          { tex: '+\\dfrac{1}{3\\cdot5}', at: at(scene, 3, 0.7) },
          { tex: '+\\dfrac{1}{4\\cdot6}', at: at(scene, 3, 0.85) },
        ]}
      />
      <Chain g={g} tiles={tiles} size={52} />
      <Stage>
        <Arc2 x0={half(0, 1)} x1={half(2, 0)} y={g.y - 15} h={40} color={C.ink} o={arcO * (f >= cancelA ? 0.4 : 1)} />
        <Arc2 x0={half(1, 1)} x1={half(3, 0)} y={g.y - 15} h={70} color={C.ink} o={arcO * (f >= cancelB ? 0.4 : 1)} />
        <rect x={pos[0].x - 28} y={g.y - 100} width={pos[3].x + pos[3].w - pos[0].x + 56} height={g.th + 128} rx={26} fill="none" stroke={BLU} strokeWidth={5} strokeDasharray="14 8" opacity={F(f, at(scene, 3, 0.5), 10)} />
      </Stage>
      <Lab x={pos[0].x - 105} y={g.y + g.th / 2} start={at(scene, 3, 0.5)} tex="\tfrac12\times" size={56} color={BLU} />
      <div style={{ opacity: q2 }}>
        <Lab x={pos[1].x + pos[1].w} y={g.y + g.th + 52} start={at(scene, 4, 0.12)} size={42} color={C.muted}>one tile apart, not neighbors</Lab>
      </div>
      <CRow y={505} size={54} cx={960} w={1800} toks={[{ tex: `${bl('\\tfrac12')}\\left(1+\\tfrac12-\\tfrac15-\\tfrac16\\right)`, at: at(scene, 5, 0.3) }]} />
      <CRow y={610} size={50} cx={960} w={1800} toks={[{ tex: `=${bl('\\tfrac12')}\\cdot\\dfrac{30+15-6-5}{30}`, at: at(scene, 6, 0.1) }, { tex: `=${bl('\\tfrac12')}\\cdot\\dfrac{34}{30}`, at: at(scene, 6, 0.4) }, { tex: `=\\dfrac{17}{30}`, at: at(scene, 6, 0.8), color: C.green }]} />
      <Mk x={1640} y={650} ok start={at(scene, 6, 0.92)} />
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tile: TileS[] = [{ shell: at(scene, 1, 0.5), plus: { tex: '1', show: at(scene, 1, 0.55), ring: at(scene, 1, 0.7) }, minus: { tex: '-\\dfrac15', show: at(scene, 1, 0.6), ring: at(scene, 1, 0.7) } }];
  const g = { cx: 960, y: 535, tw: 300, th: 130, gaps: [] as number[] };
  const mini = (i: number, x: number, title: string, tex: string) => {
    const p = F(f, at(scene, 2, 0.2 + 0.28 * i), 12);
    return (
      <div key={i} style={{ position: 'absolute', left: x - 260, width: 520, top: 698, height: 132, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `4px solid ${C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.violet }}>{title}</div>
        <div style={{ whiteSpace: 'nowrap' }}>{tex ? <Tex tex={tex} size={44} /> : <span style={{ fontSize: 46, fontWeight: 800 }}>factor first</span>}</div>
      </div>
    );
  };
  return (
    <>
      <Card x={960} y={120} w={1400} start={0} border={C.primary}>
        <Tex tex={`${FORMULA}=\\dfrac1${KK}-\\dfrac1{${KP}}`} size={100} />
      </Card>
      <Chip x={560} y={462} start={at(scene, 1, 0.1)} color={C.violet} size={44} center>bottoms one apart</Chip>
      <Chip x={1360} y={462} start={at(scene, 1, 0.3)} color={C.primary} size={44} center>sum = first − last</Chip>
      <Chain g={g} tiles={tile} size={50} />
      {mini(0, 410, 'Late start', `${tG('\\tfrac14')}-${tG('\\tfrac1{20}')}`)}
      {mini(1, 960, 'Triangular', `${bl('\\times 2')}`)}
      {mini(2, 1510, 'Hidden chain', '')}
      <SignOff start={at(scene, 3, 0.6)} text="Let the dominoes fall!" />
    </>
  );
};
