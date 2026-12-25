import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Check } from '../../lib/ui';
import {
  A, Card, Chip, COIN7, GAPTXT, GridView, Hl, L, Lbl, Mk, NEVER, OK, PURPLE, QuestionCard, RED, Reveal, STARTER, STARTS, Stamp, Svg, TICK, TexRow,
  VariantCard, gapsAbove, isGapA, payable, win,
} from './parts';

// ============================================================ pair strip
const TOP: (number | null)[] = [0, 1, 2, 3, null, 24, null, 31, 32];
const BOT: (number | null)[] = [65, 64, 63, 62, null, 41, null, 34, 33];
const SX = 420, SW = 120;
const StripCell: React.FC<{ x: number; y: number; n: number | null; show: number; color?: boolean; ring?: number; redX?: number }> = ({ x, y, n, show, color, ring, redX }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 10);
  if (o <= 0) return null;
  if (n === null) return <div style={{ position: 'absolute', left: x, top: y, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted, opacity: o }}>…</div>;
  const bad = !payable(n);
  const colored = color ? 1 : 0;
  const rx = redX === undefined ? 0 : ease(f, redX, 10);
  const isRed = (colored > 0 && bad) || rx > 0;
  const isGreen = colored > 0 && !bad;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 70, boxSizing: 'border-box', opacity: o, borderRadius: 12, background: isRed ? 'rgba(239,67,67,0.22)' : isGreen ? 'rgba(33,196,93,0.28)' : '#fff', border: `4px solid ${isRed ? RED : isGreen ? OK : '#d7dbe6'}`, outline: ring && ease(f, ring, 10) > 0 ? `7px solid ${C.ink}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: isRed ? '#b91c1c' : isGreen ? '#13994a' : '#555' }}>
      {n}{isRed && <span style={{ fontSize: 30, color: RED, marginLeft: 6 }}>✗</span>}
    </div>
  );
};
/** The two-row hairpin strip. `cols` shows column i at colShow(i). `colorAt` = frame from which cells are coloured (green/red). */
const Strip: React.FC<{ y: number; colShow: (i: number) => number; colorAt?: number; end?: number; redX65?: number; ringLast?: number }> = ({ y, colShow, colorAt, end, redX65, ringLast }) => {
  const f = useCurrentFrame();
  const vis = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (vis <= 0) return null;
  return (
    <div style={{ opacity: vis }}>
      {TOP.map((n, i) => {
        const s = colShow(i);
        const cs = colorAt === undefined ? NEVER : colorAt + i * 4;
        return (
          <div key={i}>
            <StripCell x={SX + i * SW} y={y} n={n} show={s} color={colorAt !== undefined && f >= cs} ring={i === 8 ? ringLast : undefined} />
            <StripCell x={SX + i * SW} y={y + 90} n={BOT[i]} show={s} color={colorAt !== undefined && f >= cs} redX={i === 0 ? redX65 : undefined} ring={i === 8 ? ringLast : undefined} />
          </div>
        );
      })}
    </div>
  );
};

// ============================================================ sol1 count helper reuse: thumbnail grid
export const MiniGrid: React.FC<{ ox: number; oy: number; show: number; ringed?: boolean; end?: number }> = ({ ox, oy, show, ringed, end }) => {
  const f = useCurrentFrame();
  const o = win(f, show, end);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <GridView cols={7} N={77} cw={60} ch={42} ox={ox} oy={oy} nums={false} show={() => -999}
        green={(n) => (isGapA(n) ? NEVER : -999)} red={(n) => (isGapA(n) ? -999 : NEVER)}
        rings={ringed ? STARTS.map((s) => ({ n: s, at: -999, color: PURPLE, w: 5 })) : []} />
    </div>
  );
};

// ============================================================ sol2-pairs
export const Sol2Pairs: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={120} y={120} start={L(scene, 0, 0.3)} end={L(scene, 1, 0.0)} size={72} color={RED} w={800}>last gap: 65</Lbl>
    <MiniGrid ox={120} oy={250} show={L(scene, 0, 0.5)} end={L(scene, 1, 0.0)} />
    <Lbl x={960} y={150} start={L(scene, 1, 0.1)} size={64} color={PURPLE} w={1200} align="center">n and 65 − n</Lbl>
    <Strip y={250} colShow={(i) => (i === 0 ? L(scene, 1, 0.35) : i === 1 ? L(scene, 1, 0.8) : L(scene, 2, 0.05 + i * 0.03))} redX65={L(scene, 4, 0.1)} ringLast={L(scene, 2, 0.3)} />
    <Lbl x={960} y={450} start={L(scene, 2, 0.55)} end={L(scene, 3, 0.0)} size={56} color={OK} w={1500} align="center">0 to 65 = 66 amounts → 33 pairs</Lbl>
    <Card x={330} y={580} w={400} start={L(scene, 3, 0.1)} color={PURPLE}>stamps for n</Card>
    <Lbl x={780} y={582} start={L(scene, 3, 0.4)} size={64} w={80} align="center">+</Lbl>
    <Card x={830} y={580} w={490} start={L(scene, 3, 0.2)} color={PURPLE}>stamps for 65 − n</Card>
    <Chip x={1370} y={575} start={L(scene, 3, 0.7)} color={C.ink} size={56}>= 65 ?</Chip>
    <Lbl x={960} y={760} start={L(scene, 4, 0.4)} size={60} color={RED} w={1500} align="center">at least 1 gap per pair</Lbl>
  </>
);

// ============================================================ sol2-why
export const Sol2Why: SceneComponent = ({ scene }) => {
  const e4 = L(scene, 4, 0.0);
  return (
    <>
      <Card x={140} y={130} w={190} size={64} start={L(scene, 0, 0.3)} end={e4} color={RED}>41</Card>
      <Card x={360} y={130} w={190} size={64} start={L(scene, 0, 0.5)} end={e4} color={OK}>24</Card>
      <Lbl x={600} y={140} start={L(scene, 0, 0.7)} end={e4} size={56} color={C.muted} w={900}>41 + 24 = 65</Lbl>
      <Card x={140} y={300} w={190} size={64} start={L(scene, 1, 0.1)} end={e4}>41</Card>
      <Card x={140} y={430} w={190} size={64} start={L(scene, 1, 0.1)} end={e4}>48</Card>
      <Lbl x={350} y={375} start={L(scene, 1, 0.3)} end={e4} size={48} color={PURPLE} w={200}>↑ −7</Lbl>
      <TexRow x={600} y={300} tex={'41=4\\times 12-7'} start={L(scene, 1, 0.45)} end={e4} size={64} />
      <TexRow x={600} y={410} tex={'65=6\\times 12-7'} start={L(scene, 2, 0.2)} end={e4} size={64} />
      <TexRow x={140} y={590} tex={'65-41=(6\\times 12-\\cancel{7})-(4\\times 12-\\cancel{7})'} start={L(scene, 3, 0.1)} end={e4} size={56} />
      <TexRow x={140} y={700} tex={'=2\\times 12=24'} start={L(scene, 3, 0.65)} end={e4} size={64} color={OK} />
      <Mk x={640} y={702} ok start={L(scene, 3, 0.85)} end={e4} size={60} />
      <TexRow x={140} y={150} tex={'\\text{gap}=k\\times 12-j\\times 7'} start={L(scene, 4, 0.1)} size={72} />
      <Chip x={140} y={290} start={L(scene, 4, 0.5)} color={PURPLE} size={48}>k at most 6</Chip>
      <Chip x={620} y={290} start={L(scene, 4, 0.7)} color={PURPLE} size={48}>j at least 1</Chip>
      <TexRow x={140} y={430} tex={'65-\\text{gap}=(6-k)\\times 12+(j-1)\\times 7'} start={L(scene, 5, 0.1)} size={64} />
      <Chip x={140} y={580} start={L(scene, 5, 0.45)} color={OK} size={52}>6 − k: 0 or more</Chip>
      <Chip x={720} y={580} start={L(scene, 5, 0.6)} color={OK} size={52}>j − 1: 0 or more</Chip>
    </>
  );
};

// ============================================================ sol2-formula
export const Sol2Formula: SceneComponent = ({ scene }) => {
  const e = L(scene, 4, 0.0);
  return (
    <>
      <Strip y={120} colShow={() => -999} colorAt={L(scene, 0, 0.15)} />
      <Lbl x={960} y={320} start={L(scene, 0, 0.55)} size={56} color={OK} w={1500} align="center">33 pairs → 33 gaps</Lbl>
      <TexRow x={380} y={400} tex={'7\\to 6,\\quad 12\\to 11'} start={L(scene, 1, 0.45)} size={64} />
      <TexRow x={380} y={500} tex={'6\\times 11=66'} start={L(scene, 2, 0.15)} size={72} />
      <TexRow x={380} y={600} tex={'66\\div 2=33'} start={L(scene, 2, 0.6)} size={72} color={OK} />
      <Chip x={140} y={740} start={L(scene, 3, 0.2)} end={e} color={PURPLE} size={44}>7 and 12: no shared factor bigger than 1</Chip>
      <Chip x={140} y={740} start={L(scene, 4, 0.1)} color={PURPLE} size={44}>table too big → use this</Chip>
      <Chip x={900} y={740} start={L(scene, 4, 0.55)} color={RED} size={44} solid>check the range</Chip>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const items = [
    { k: 'A', v: '32', tex: '33-1=32', note: 'missed one gap (like 65)', x: 100, y: 130 },
    { k: 'C', v: '65', tex: '65=\\text{largest gap}', note: 'not how many gaps', x: 1000, y: 130 },
    { k: 'D', v: '66', tex: '6\\times 11=66', note: 'forgot ÷ 2', x: 100, y: 470 },
    { k: 'E', v: '84', tex: '7\\times 12=84', note: 'gaps stop at 65: too many', x: 1000, y: 470 },
  ];
  return (
    <>
      {items.map((it, i) => (
        <div key={it.k}>
          <Card x={it.x} y={it.y} w={800} size={56} start={L(scene, i, 0.1)}><span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{it.k}</span>{it.v}</Card>
          <TexRow x={it.x} y={it.y + 100} tex={it.tex} start={L(scene, i, 0.35)} size={56} />
          <Chip x={it.x} y={it.y + 190} start={L(scene, i, 0.55)} color={RED} size={44}>{it.note}</Chip>
          <Mk x={it.x + 720} y={it.y + 100} ok={false} start={L(scene, i, 0.7)} size={64} />
        </div>
      ))}
    </>
  );
};

// ============================================================ variant / try2 / variant-answer
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stamp x={400} y={560} v={5} start={L(scene, 0, 0.3)} w={200} h={130} size={72} />
    <Stamp x={700} y={560} v={8} start={L(scene, 0, 0.5)} w={200} h={130} size={72} />
    <VariantCard x={80} y={130} w={1760} size={56} hl={[L(scene, 0, 0.35), L(scene, 1, 0.5)]} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={80} y={110} w={1240} size={46} />
    <Stamp x={300} y={560} v={5} start={-999} w={200} h={130} size={72} />
    <Stamp x={600} y={560} v={8} start={-999} w={200} h={130} size={72} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

const B = { cols: 5, N: 35, cw: 110, ch: 96, ox: 140, oy: 140 };
const STARTB: Record<number, number> = { 0: 0, 3: 8, 1: 16, 4: 24, 2: 32 };
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stAt: Record<number, number> = { 0: L(scene, 2, 0.1), 8: L(scene, 2, 0.35), 16: L(scene, 2, 0.55), 24: L(scene, 2, 0.75), 32: L(scene, 2, 0.92) };
  const gapB = (n: number) => n < STARTB[n % 5];
  const grid = L(scene, 1, 0.25);
  const lineY = B.oy + 4 * B.ch;
  const dash = ease(f, L(scene, 1, 0.55), 12);
  const pastAt = L(scene, 3, 0.3);
  return (
    <>
      <GridView {...B} show={(r) => grid + r * 5}
        green={(n) => { const s = STARTB[n % 5]; return n >= s ? stAt[s] + 2 : NEVER; }}
        red={(n) => (gapB(n) ? stAt[STARTB[n % 5]] + 6 : NEVER)}
        grey={(n) => (n === 22 || n === 27 ? pastAt : NEVER)}
        dim={(n) => (n > 20 ? L(scene, 1, 0.6) : NEVER)}
        rings={[8, 16, 24, 32].map((s) => ({ n: s, at: stAt[s], end: stAt[s] + 40, color: PURPLE })).concat([{ n: 22, at: L(scene, 3, 0.1), end: L(scene, 3, 0.5), color: RED }, { n: 27, at: L(scene, 3, 0.1), end: L(scene, 3, 0.5), color: RED }])} />
      <Svg o={dash}><path d={`M${B.ox + 5 * B.cw + 20} ${lineY} H${B.ox + B.cw} V${lineY + B.ch} H${B.ox - 20}`} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="16 10" /></Svg>
      <Lbl x={780} y={530} start={L(scene, 1, 0.6)} size={44} color={C.muted} w={800}>range ends at 20</Lbl>
      <TexRow x={780} y={130} tex={'4\\times 7=28'} start={L(scene, 0, 0.25)} size={72} />
      <TexRow x={780} y={240} tex={'28\\div 2=14'} start={L(scene, 0, 0.7)} size={72} />
      {[8, 16, 24, 32].map((s, i) => (
        <Lbl key={s} x={780 + (i % 2) * 400} y={350 + Math.floor(i / 2) * 60} start={stAt[s]} size={48} color={PURPLE} w={380}>{`${i + 1} × 8 = ${s}`}</Lbl>
      ))}
      <Lbl x={780} y={600} start={L(scene, 3, 0.35)} size={52} color={GAPTXT} w={800}>22 and 27: past 20</Lbl>
      <Reveal x={780} y={690} w={600} tex={'14-2=12'} start={L(scene, 4, 0.8)} chimeAt={L(scene, 4, 0.95)} size={80} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <MiniGrid ox={120} oy={140} show={L(scene, 0, 0.15)} ringed />
    <TexRow x={700} y={200} tex={'(7-1)(12-1)\\div 2=33'} start={L(scene, 1, 0.15)} size={80} />
    <Chip x={700} y={340} start={L(scene, 1, 0.6)} color={PURPLE} size={48}>no shared factor bigger than 1</Chip>
    <Check x={700} y={480} start={L(scene, 2, 0.3)}>In range?</Check>
    <SignOff start={L(scene, 3, 0.1)} text="Keep that pencil moving!" />
  </>
);
void QuestionCard; void Hl; void range; void STARTER; void gapsAbove; void Svg;
