import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Check } from '../../lib/ui';
import { C } from '../../lib/theme';
import { AM, Badge, Chip, CHIME, DARK, Dot, Eq, F, FILL, GRN, Lbl, Ln, M, P2, Plane, PUR, RED, Rect, SQ, Svg, TexAt, TICK, Txt, win } from './parts';

const L = at;

// ============================================================ sol2-rule
export const Sol2Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = [250, 470, 800, 1160, 1520];
  const hdr = ['p', 'q', '|p|+|q|', '|p+q|', '|p-q|'];
  const cell = (c: number, y: number, tex: string, start: number, color = C.ink) => <TexAt key={`${c}${y}`} x={CX[c]} y={y} w={300} align="center" start={start} size={72} color={color} tex={tex} />;
  const box = (c: number, y: number, start: number, end?: number) => {
    const o = win(f, start, end);
    return <div style={{ position: 'absolute', left: CX[c] - 85, top: y - 8, width: 170, height: 104, borderRadius: 22, border: `6px solid ${GRN}`, background: 'rgba(12,194,129,0.12)', opacity: o }} />;
  };
  const r1 = 240, r2 = 450;
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  return (
    <>
      <div style={{ position: 'absolute', left: CX[0] - 150, top: 218, width: CX[4] - CX[0] + 300, height: 3, background: C.line, opacity: ease(f, 0, 10) }} />
      {hdr.map((h, i) => <TexAt key={i} x={CX[i]} y={120} w={300} align="center" start={0} size={64} color={i === 0 ? PUR : i === 1 ? GRN : C.ink} tex={h} />)}
      {/* row 1: 5, 3 */}
      {cell(0, r1, '5', L(scene, 0, 0.5), PUR)}{cell(1, r1, '3', L(scene, 0, 0.7), GRN)}
      {cell(2, r1, '8', l1 + 20)}{cell(3, r1, '8', l1 + 50)}{cell(4, r1, '2', l1 + 90)}
      {box(2, r1, l1 + 70, l2)}{box(3, r1, l1 + 70, l2)}
      <TexAt x={CX[3]} y={r1 + 92} w={300} align="center" start={l1 + 55} size={42} color={C.muted} tex={'5+3=8'} />
      <TexAt x={CX[4]} y={r1 + 92} w={300} align="center" start={l1 + 95} size={42} color={C.muted} tex={'5-3=2'} />
      {/* row 2: 5, -3 */}
      {cell(0, r2, '5', l2 + 8, PUR)}{cell(1, r2, '-3', l2 + 20, GRN)}{cell(2, r2, '8', l2 + 50)}
      {cell(3, r2, '2', l3 + 20)}{cell(4, r2, '8', l3 + 70)}
      {box(2, r2, l3 + 90)}{box(4, r2, l3 + 90)}
      <TexAt x={CX[3]} y={r2 + 92} w={300} align="center" start={l3 + 25} size={42} color={C.muted} tex={'5+(-3)=2'} />
      <TexAt x={CX[4]} y={r2 + 92} w={300} align="center" start={l3 + 75} size={42} color={C.muted} tex={'5-(-3)=8'} />
      <Lbl x={960} y={650} w={1500} align="center" size={44} color={C.muted} start={l3 + 120}>same signs: the sum is bigger · opposite signs: the difference is bigger</Lbl>
      <TexAt x={960} y={735} w={1700} align="center" start={L(scene, 4, 0.35)} size={52} color={C.ink} tex={'|p|+|q|=\\text{the bigger of }|p+q|\\text{ and }|p-q|'} />
    </>
  );
};

// ============================================================ sol2-use
export const Sol2Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const l2 = l(2), l5 = l(5), l6 = l(6), l4 = l(4);
  const strip = (r: number[], c: string, o: number) => <Rect m={F} r={r} fill={c} o={o} />;
  const v = ease(f, l5 + 4, 16) * (1 - 0.8 * ease(f, l6, 16));
  const h = ease(f, l(5, 0.55), 16) * (1 - 0.8 * ease(f, l6, 16));
  const cross = ease(f, l6 + 8, 16);
  const lab = (x: number, y: number, s: number) => <Txt m={F} x={x} y={y} dy={16} color={C.ink} o={ease(f, s, 8) * (1 - ease(f, l6, 8))}>2</Txt>;
  const NX = (n: number) => 1000 + (n - 4) * 190;
  return (
    <>
      <Svg>
        <Plane labels={f >= l4 ? [2, 4] : []} />
        {strip([2, -6, 4, 6], PUR, 0.18 * v)}{strip([-4, -6, -2, 6], PUR, 0.18 * v)}
        {strip([-6, 2, 6, 4], GRN, 0.18 * h)}{strip([-6, -4, 6, -2], GRN, 0.18 * h)}
        {SQ.map((r, i) => <Rect key={i} m={F} r={r} fill={FILL} stroke={DARK} sw={6} o={cross} />)}
        {lab(3, 5.2, l5 + 14)}{lab(-3, 5.2, l5 + 20)}{lab(5.2, 3, l(5, 0.6))}{lab(5.2, -3, l(5, 0.65))}
        {[3, -3].flatMap((x) => [3, -3].map((y) => <Txt key={`${x}${y}`} m={F} x={x} y={y} dy={16} color={DARK} o={cross}>4</Txt>))}
        {/* mini number line, line 3 */}
        <g opacity={win(f, l(3, 0.3), l4)}>
          <line x1={NX(4)} y1={640} x2={NX(8)} y2={640} stroke={C.ink} strokeWidth={5} />
          {[4, 6, 8].map((n) => <g key={n}><circle cx={NX(n)} cy={640} r={n === 6 ? 16 : 11} fill={n === 6 ? GRN : C.ink} /><text x={NX(n)} y={710} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.ink}>{n}</text></g>)}
          <path d={`M${NX(4)} 616 Q${(NX(4) + NX(6)) / 2} 570 ${NX(6)} 616`} fill="none" stroke={PUR} strokeWidth={6} />
          <path d={`M${NX(6)} 616 Q${(NX(6) + NX(8)) / 2} 570 ${NX(8)} 616`} fill="none" stroke={PUR} strokeWidth={6} />
          <text x={(NX(4) + NX(6)) / 2} y={558} textAnchor="middle" fontSize={52} fontWeight={900} fill={PUR}>2</text>
          <text x={(NX(6) + NX(8)) / 2} y={558} textAnchor="middle" fontSize={52} fontWeight={900} fill={PUR}>2</text>
        </g>
      </Svg>
      {/* lines 0-1 */}
      <TexAt x={900} y={110} start={l(0, 0.05)} end={l2} size={50} tex={'p=|x|-|y|,\\quad q=|x|+|y|-6'} />
      <TexAt x={900} y={205} start={l(0, 0.5)} end={l2} size={52} tex={'p+q=|x|\\cancel{-|y|}+|x|\\cancel{+|y|}-6'} />
      <TexAt x={900} y={300} start={l(0, 0.8)} end={l2} size={56} tex={'=2|x|-6'} />
      <TexAt x={900} y={410} start={l(1, 0.15)} end={l2} size={52} tex={'p-q=\\cancel{|x|}-|y|\\,\\cancel{-|x|}-|y|+6'} />
      <TexAt x={900} y={505} start={l(1, 0.7)} end={l2} size={56} tex={'=6-2|y|'} />
      {/* line 2-4 */}
      <TexAt x={900} y={110} start={l2 + 6} end={l5} size={60} tex={'\\left|\\,2|x|-6\\,\\right|\\le2'} />
      <TexAt x={900} y={200} start={l2 + 30} end={l5} size={60} tex={'\\left|\\,6-2|y|\\,\\right|\\le2'} />
      <Chip x={900} y={300} color={C.amber} size={44} start={l(2, 0.55)} end={l5}>bigger ≤ 2, so both ≤ 2</Chip>
      <TexAt x={900} y={385} start={l(3, 0.2)} end={l5} size={58} tex={'4\\le2|x|\\le8'} />
      <TexAt x={900} y={520} start={l4 + 8} end={l5} size={60} tex={'2\\le|x|\\le4'} />
      <TexAt x={900} y={620} start={l(4, 0.6)} end={l5} size={60} tex={'2\\le|y|\\le4'} />
      {/* lines 5-7 */}
      <TexAt x={900} y={150} start={l5 + 10} size={64} color={PUR} tex={'2\\le|x|\\le4'} />
      <TexAt x={900} y={260} start={l(5, 0.55)} size={64} color={GRN} tex={'2\\le|y|\\le4'} />
      <TexAt x={900} y={400} start={l6 + 20} size={72} tex={'2\\times2=4'} />
      <TexAt x={900} y={510} start={l(6, 0.6)} size={72} tex={'4\\times4=16'} />
      <div style={{ position: 'absolute', left: 900, top: 640, width: 960, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '14px 30px', fontSize: 44, fontWeight: 800, lineHeight: 1.3, opacity: win(f, l(7, 0.3)) }}>
        adding or subtracting the insides<br />cancels a letter: use this way
      </div>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0), L(scene, 4, 0.1)]; // lit times: TR, TL, BR, BL(green)
  const l4 = L(scene, 4, 0);
  const idx = [0, 1, 3, 2]; // SQ index for t[]
  const sty = (i: number) => {
    const k = idx.indexOf(i);
    if (k === 3) return f >= t[3] ? { fill: FILL, stroke: DARK, dash: undefined } : f >= L(scene, 1, 0) ? { fill: 'rgba(138,145,160,0.08)', stroke: C.muted, dash: f >= t[2] ? '14 10' : undefined } : { fill: FILL, stroke: DARK, dash: undefined };
    if (f >= t[k]) return { fill: 'rgba(239,67,67,0.30)', stroke: RED, dash: undefined };
    return f >= L(scene, 1, 0) ? { fill: 'rgba(138,145,160,0.08)', stroke: C.muted, dash: undefined } : { fill: FILL, stroke: DARK, dash: undefined };
  };
  const cards = [['A', '2', '\\text{one side}=2'], ['B', '4', '2\\times2=4'], ['C', '8', '2\\times4=8'], ['D', '12', '3\\times4=12']];
  const cs = [L(scene, 0, 0), ...t.slice(0, 3)].map((a, i) => (i === 0 ? L(scene, 0, 0) : a));
  return (
    <>
      <Svg>
        <Plane labels={[2, 4]} />
        {SQ.map((r, i) => { const s = sty(i); return <Rect key={i} m={F} r={r} fill={s.fill} stroke={s.stroke} dash={s.dash} sw={6} />; })}
        <Ln m={F} a={[2, 2]} b={[4, 2]} color={RED} w={16} o={win(f, L(scene, 0, 0.15), t[0])} />
        <Txt m={F} x={3} y={2} dy={56} color={RED} o={win(f, L(scene, 0, 0.25), t[0])}>2</Txt>
        <Dot m={F} x={-3} y={-3} color={C.ink} r={15} o={ease(f, l4, 8)} />
      </Svg>
      <Lbl x={F(-3, -4)[0]} y={F(-3, -4)[1] + 14} w={280} align="center" size={48} start={l4 + 6}>(−3, −3)</Lbl>
      {cards.map(([ch, v, w], i) => {
        const on = ease(f, cs[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 900, top: 100 + i * 128, width: 960, height: 108, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 28, padding: '0 28px', opacity: on, transform: `translateY(${(1 - on) * 14}px)` }}>
            <span style={{ background: RED, color: '#fff', borderRadius: 16, width: 70, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{ch}</span>
            <span style={{ fontSize: 64, fontWeight: 900, width: 130 }}>{v}</span>
            <Tex tex={w} size={56} color={C.muted} />
          </div>
        );
      })}
      <Check x={900} y={650} start={l4 + 30}><Tex tex={'|3-3|+|3+3-6|=0\\le2'} size={56} /></Check>
    </>
  );
};

// ============================================================ variant
const VP2 = `\\left|\\,|x|+|y|-${AM}2}}\\,\\right|`;
const VarCard: React.FC<{ scene: Scene; l1?: number }> = ({ scene, l1 = L(scene, 1, 0) }) => (
  <>
    <Lbl x={960} y={150} w={1200} align="center" size={84} start={0}>Area of the region?</Lbl>
    <Eq x={330} y={330} size={80} c1={PUR} c2={GRN} p2={VP2} rhs={`${AM}6}}`} o={ease(useCurrentFrame(), 6, 12)} />
    <Lbl x={960} y={520} w={1400} align="center" size={48} color={C.amber} start={L(scene, 0, 0.5)}>the 2 and the 6 are new</Lbl>
    <Chip x={760} y={620} color={C.amber} size={64} start={l1 + 20}><Tex tex={'|x|\\ge0'} size={64} /></Chip>
  </>
);
export const Variant: SceneComponent = ({ scene }) => <VarCard scene={scene} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={960} y={60} w={1200} align="center" size={64} start={0}>Area of the region?</Lbl>
    <Eq x={430} y={170} size={64} c1={PUR} c2={GRN} p2={VP2} rhs={`${AM}6}}`} />
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const l3 = l(3), l4 = l(4);
  const quarters: [number[], number[]][] = [[[0, 0, 4, 4], [1, 1]], [[-4, 0, 0, 4], [-1, 1]], [[-4, -4, 0, 0], [-1, -1]], [[0, -4, 4, 0], [1, -1]]];
  const mv = (i: number) => ease(f, l(3, 0.35) + i * 8, 26);
  const merged = ease(f, l(3, 0.8), 14);
  const sh = (r: number[], d: number[], k: number) => [r[0] + d[0] * k, r[1] + d[1] * k, r[2] + d[0] * k, r[3] + d[1] * k];
  return (
    <>
      <Svg>
        {quarters.map(([r, d], i) => <Rect key={i} m={F} r={sh(r, d, 2.2 * (1 - mv(i)))} fill={FILL} stroke={DARK} sw={6} o={ease(f, l(3, 0.3) + i * 8, 10) * (1 - merged)} />)}
        <Rect m={F} r={[-4, -4, 4, 4]} fill={FILL} stroke={DARK} sw={8} o={merged} />
        <Plane labels={f >= l3 ? [4] : []} />
        <Dot m={F} x={0} y={0} color={C.ink} r={13} />
        <Txt m={F} x={-2} y={4} dy={-22} color={DARK} o={ease(f, l4 + 20, 8)}>8</Txt>
        <Txt m={F} x={4} y={2} dx={40} dy={16} color={DARK} o={ease(f, l4 + 30, 8)}>8</Txt>
      </Svg>
      <TexAt x={900} y={110} start={l(0, 0.1)} end={l4} size={54} tex={'p+q=2|x|-2'} />
      <TexAt x={900} y={195} start={l(0, 0.5)} end={l4} size={54} tex={'\\left|\\,2|x|-2\\,\\right|\\le6'} />
      <TexAt x={900} y={285} start={l(1, 0.1)} end={l4} size={54} tex={'-4\\le2|x|\\le8'} />
      <TexAt x={900} y={375} start={l(1, 0.5)} end={l(2, 0.3)} size={54} tex={'-2\\le|x|\\le4'} />
      <TexAt x={900} y={375} start={l(2, 0.3)} end={l4} size={54} tex={'\\textcolor{#ef4343}{\\cancel{-2}}\\to0\\le|x|\\le4'} />
      <TexAt x={900} y={465} start={l(2, 0.6)} end={l4} size={54} tex={'-4\\le x\\le4'} />
      <TexAt x={900} y={555} start={l(3, 0.1)} end={l4} size={54} tex={'p-q=2-2|y|'} />
      <TexAt x={900} y={645} start={l(3, 0.3)} end={l4} size={54} tex={'-4\\le y\\le4'} />
      <TexAt x={900} y={300} start={L(scene, 4, 0.7)} size={100} tex={'8\\times8=64'} />
      <Badge x={1380} y={600} start={l(4, 0.92)} letter="" value="64" />
    </>
  );
};

// ============================================================ recap
const Mini: React.FC<{ cx: number; cy: number; joined: boolean; start: number }> = ({ cx, cy, joined, start }) => {
  const f = useCurrentFrame();
  const m: M = (x, y) => [cx + 24 * x, cy - 24 * y];
  return (
    <g opacity={ease(f, start, 12)}>
      <Plane m={m} fs={0} />
      {joined ? <Rect m={m} r={[-4, -4, 4, 4]} fill={FILL} stroke={DARK} sw={4} /> : SQ.map((r, i) => <Rect key={i} m={m} r={r} fill={FILL} stroke={DARK} sw={4} />)}
    </g>
  );
};
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const glow = win(f, l1 + 6);
  const bx = (x: number, y: number, w: number) => <div style={{ position: 'absolute', left: x - 32, top: y - 8, width: w + 12, height: 150, borderRadius: 24, border: `6px solid ${GRN}`, boxShadow: `0 0 ${40 * glow}px rgba(12,194,129,0.8)`, opacity: glow }} />;
  return (
    <>
      <Svg>
        <Ln m={(x, y) => [x, y]} a={[520, 320]} b={[570, 255]} color={C.muted} w={7} prog={ease(f, 20, 14)} />
        <Ln m={(x, y) => [x, y]} a={[520, 370]} b={[570, 435]} color={C.muted} w={7} prog={ease(f, 30, 14)} />
        <Mini cx={1300} cy={420} joined={false} start={l1 + 20} />
        <Mini cx={1660} cy={420} joined start={l1 + 40} />
      </Svg>
      <TexAt x={90} y={300} start={4} size={100} tex={'|p|+|q|'} />
      <TexAt x={610} y={190} start={20} size={84} tex={'|p+q|'} />
      <TexAt x={610} y={390} start={30} size={84} tex={'|p-q|'} />
      {bx(610, 190, 330)}{bx(610, 390, 330)}
      <Chip x={110} y={560} color={GRN} size={48} start={l1 + 4}>the bigger one is the total</Chip>
      <Lbl x={1300} y={170} w={340} align="center" size={48} color={C.muted} start={l1 + 24}>four apart</Lbl>
      <Lbl x={1660} y={170} w={340} align="center" size={48} color={C.muted} start={l1 + 44}>four joined</Lbl>
      <Lbl x={1300} y={590} w={340} align="center" size={72} start={l1 + 30}>16</Lbl>
      <Lbl x={1660} y={590} w={340} align="center" size={72} start={l1 + 50}>64</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
void [Audio, Sequence, range, P2, CHIME, Badge, GRN];
