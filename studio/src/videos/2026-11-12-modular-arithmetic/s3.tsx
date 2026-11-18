import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { A, AMB, BLU, Chime, Eq, GRN, Tag, TICK, VIO, pm, tBig, tExp, tMod, tRem } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const T = (s: string, size = 50) => <Tex tex={s} size={size} />;

// ---------------------------------------------------------------- shared: question card + choice chips
const QCard: React.FC<{ y?: number; w?: number; children: React.ReactNode }> = ({ y = 130, w = 1160, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 130, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 50, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

type ChipSpec = { tex: string; start: number; right?: number; dim?: number };
const CW = 230;
const CG = 30;
const chipX = (i: number, x0: number) => x0 + i * (CW + CG);
const ChipRow: React.FC<{ y: number; x0?: number; items: ChipSpec[]; tags?: { i: number | number[]; text: string; start: number; out?: number; color?: string }[] }> = ({ y, x0 = 130, items, tags = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: chipX(i, x0), top: y, width: CW, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 22, fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * Math.max(0, right) * (1 - right)})` }}>
            <span style={{ opacity: 0.6, fontSize: 34 }}>{'ABCDE'[i]}</span>
            <Tex tex={c.tex} size={52} />
          </div>
        );
      })}
      {tags.map((t, k) => {
        const idx = Array.isArray(t.i) ? t.i : [t.i];
        const cx = (chipX(idx[0], x0) + chipX(idx[idx.length - 1], x0) + CW) / 2;
        const o = ease(f, t.start, 8) * (t.out === undefined ? 1 : 1 - ease(f, t.out, 8));
        return o <= 0 ? null : (
          <div key={k} style={{ position: 'absolute', left: cx - 260, width: 520, top: y + 112, textAlign: 'center', fontSize: 38, fontWeight: 800, color: t.color ?? C.muted, opacity: o, whiteSpace: 'nowrap' }}>
            {t.text}
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- Example 2
const CH2 = ['\\dfrac{7}{50}', '\\dfrac{1}{7}', '\\dfrac{2}{7}', '\\dfrac{29}{100}', '\\dfrac{3}{10}'];
const EX2Q = `${tExp('n')}^2 + ${tExp('n')} + 1`;

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <QCard>
      <Mark on={A(scene, 0, 0.35)}>Pick a whole number {T(tExp('n'))} from {T('1')} to {T('100')} at random.</Mark>
      <br />
      <Mark on={A(scene, 1, 0.3)}>What is the probability that</Mark> <span style={{ display: 'inline-block', margin: '0 8px' }}>{T(`n^2 + n + 1`, 56)}</span> <Mark on={A(scene, 1, 0.7)}>is divisible by {T(tMod('7'))}?</Mark>
    </QCard>
    <ChipRow y={600} items={CH2.map((tex, i) => ({ tex, start: A(scene, 2, 0.28 + i * 0.12) }))} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard>
      Pick a whole number {T(tExp('n'))} from {T('1')} to {T('100')} at random.
      <br />
      What is the probability that <span style={{ display: 'inline-block', margin: '0 8px' }}>{T(`n^2 + n + 1`, 56)}</span> is divisible by {T(tMod('7'))}?
    </QCard>
    <ChipRow y={600} items={CH2.map((tex) => ({ tex, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1610} y={480} tick={TICK} />
  </>
);

// table: 7 columns
const TX0 = 560;
const CELL = 96;
const rowY = [262, 352, 442];
const V2 = [1, 3, 7, 13, 21, 31, 43];
const M2 = [1, 3, 0, 6, 0, 3, 1];

const Cell: React.FC<{ x: number; y: number; txt: string; color?: string; o: number; size?: number }> = ({ x, y, txt, color = C.ink, o, size = 52 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
      {txt}
    </text>
  );

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  // [value shown at, mod shown at, work window [a, b]]
  const tv = [A(scene, 2, 0.1), A(scene, 2, 0.26), A(scene, 2, 0.5), A(scene, 3, 0.1), A(scene, 3, 0.5), A(scene, 4, 0.1), A(scene, 4, 0.52)];
  const tm: number[] = [A(scene, 2, 0.16), A(scene, 2, 0.34), A(scene, 2, 0.7), A(scene, 3, 0.34), A(scene, 3, 0.7), A(scene, 4, 0.34), A(scene, 4, 0.76)];
  const glow2 = g(2, 0.84);
  const glow4 = g(3, 0.8);
  const work = [
    { tex: '0^2 + 0 + 1 = 1', a: A(scene, 2, 0.08), b: A(scene, 2, 0.24) },
    { tex: '1^2 + 1 + 1 = 3', a: A(scene, 2, 0.24), b: A(scene, 2, 0.46) },
    { tex: `2^2 + 2 + 1 = 4 + 2 + 1 = 7`, a: A(scene, 2, 0.46), b: A(scene, 3, 0.08) },
    { tex: '3^2 + 3 + 1 = 13', a: A(scene, 3, 0.08), b: A(scene, 3, 0.48) },
    { tex: '4^2 + 4 + 1 = 21', a: A(scene, 3, 0.48), b: A(scene, 4, 0.08) },
    { tex: '5^2 + 5 + 1 = 31', a: A(scene, 4, 0.08), b: A(scene, 4, 0.5) },
    { tex: '6^2 + 6 + 1 = 43', a: A(scene, 4, 0.5), b: A(scene, 5, 0.0) },
  ];
  const lowOut = 1 - g(6, 0.66);
  const chipsOn = A(scene, 6, 0.74);
  const rev = A(scene, 6, 0.88);
  const hl = (k: number, o: number) => (
    <rect x={TX0 + k * CELL - CELL / 2 + 6} y={222} width={CELL - 12} height={250} rx={20} fill={C.green} fillOpacity={0.18 * o} stroke={C.green} strokeWidth={5 * o} opacity={o} />
  );
  return (
    <>
      <Chime at={A(scene, 6, 0.97)} />
      <div style={{ position: 'absolute', left: 130, top: 110, width: 1050, background: C.card, borderRadius: 28, padding: '10px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 46, fontWeight: 600, whiteSpace: 'nowrap' }}>
        {T(`n^2 + n + 1`, 52)} divisible by {T(tMod('7'), 52)}, {T(tExp('n'), 52)} from {T('1')} to {T('100')}
      </div>
      <Tag x={1230} y={113} start={A(scene, 0, 0.55)} color={VIO} size={44}>only × and +</Tag>
      <Stage>
        {hl(2, glow2)}
        {hl(4, glow4)}
        {[0, 1, 2, 3, 4, 5, 6].map((k) => {
          const x = TX0 + k * CELL;
          return (
            <g key={k}>
              <Cell x={x} y={rowY[0]} txt={String(k)} color={GRN} o={g(1, 0.65)} />
              <Cell x={x} y={rowY[1]} txt={String(V2[k])} color={BLU} o={F(f, tv[k] + 6, 8)} />
              <Cell x={x} y={rowY[2]} txt={String(M2[k])} color={M2[k] === 0 ? C.green : GRN} o={F(f, tm[k], 8)} />
            </g>
          );
        })}
        <line x1={TX0 - 60} x2={TX0 + 6 * CELL + 60} y1={307} y2={307} stroke={C.line} strokeWidth={3} />
        <line x1={TX0 - 60} x2={TX0 + 6 * CELL + 60} y1={397} y2={397} stroke={C.line} strokeWidth={3} />
      </Stage>
      <div style={{ position: 'absolute', left: 130, top: 229, opacity: g(1, 0.4) }}><Tex tex={`${tExp('n')}\\bmod ${tMod('7')}`} size={50} color={C.ink} /></div>
      <div style={{ position: 'absolute', left: 130, top: 319, opacity: g(1, 0.4) }}><Tex tex={`${tExp('n')}^2+${tExp('n')}+1`} size={46} /></div>
      <div style={{ position: 'absolute', left: 130, top: 409, opacity: g(1, 0.4) }}><Tex tex={`\\bmod ${tMod('7')}`} size={50} /></div>
      {work.map((w, i) => {
        const o = F(f, w.a, 6) * (1 - F(f, w.b, 6));
        return o <= 0 ? null : (
          <div key={i} style={{ position: 'absolute', left: 1210, top: 300, opacity: o, whiteSpace: 'nowrap' }}>
            <Tex tex={w.tex} size={i === 2 ? 46 : 52} />
          </div>
        );
      })}
      <div style={{ opacity: lowOut }}>
        <Eq x={140} y={520} start={A(scene, 5, 0.1)} tex={`${tExp('n')} \\equiv ${tRem('2')}\\text{ or }${tRem('4')} ${pm('7')}`} size={60} />
        <Eq x={140} y={605} start={A(scene, 5, 0.32)} tex={`${tRem('2')}, 9, 16, \\ldots, 100`} size={58} />
        <Eq x={140} y={685} start={A(scene, 5, 0.55)} tex={`100 = 2 + \\underbrace{14 \\times 7}_{\\text{0 to 14 sevens}}`} size={50} />
        <Eq x={720} y={685} start={A(scene, 5, 0.9)} tex={`\\Rightarrow\\ \\mathbf{15}`} size={64} />
        <Eq x={1020} y={605} start={A(scene, 6, 0.08)} tex={`${tRem('4')}, 11, \\ldots, 95`} size={58} />
        <Eq x={1020} y={685} start={A(scene, 6, 0.28)} tex={`95 = 4 + 13 \\times 7`} size={50} />
        <Eq x={1480} y={685} start={A(scene, 6, 0.55)} tex={`\\Rightarrow\\ \\mathbf{14}`} size={60} />
      </div>
      <Eq x={1210} y={300} start={A(scene, 6, 0.6)} out={A(scene, 7, 0.0)} tex={`15 + 14 = 29`} size={60} />
      <div style={{ opacity: lowOut }} />
      <ChipRow
        y={565}
        items={CH2.map((tex, i) => ({ tex, start: i === 3 ? chipsOn : chipsOn, right: i === 3 ? rev : undefined, dim: i === 2 ? A(scene, 7, 0.55) : i === 4 ? A(scene, 8, 0.28) : i === 0 ? A(scene, 8, 0.5) : i === 1 ? A(scene, 8, 0.78) : undefined }))}
        tags={[
          { i: 2, text: "100 isn't a multiple of 7", start: A(scene, 7, 0.62), out: A(scene, 8, 0.0) },
          { i: 4, text: '15 + 15', start: A(scene, 8, 0.34) },
          { i: 0, text: '14 / 100', start: A(scene, 8, 0.56) },
          { i: 1, text: 'one remainder', start: A(scene, 8, 0.84) },
        ]}
      />
      <Confetti x={chipX(3, 130) + CW / 2} y={620} start={rev + 4} seed={11} />
    </>
  );
};

// ---------------------------------------------------------------- Example 3
const CH3 = ['10', '15', '20', '25', '40'];
export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <QCard>
      <Mark on={A(scene, 0, 0.3)}>For how many {T(tExp('n'), 50)} from {T('1')} to {T('100')}</Mark> is <span style={{ display: 'inline-block', margin: '0 8px' }}>{T(`3^n + n^3`, 58)}</span> <Mark on={A(scene, 0, 0.8)}>divisible by {T('5')}?</Mark>
    </QCard>
    <ChipRow y={560} items={CH3.map((tex, i) => ({ tex, start: A(scene, 1, 0.3 + i * 0.12) }))} />
  </>
);
export const Try3: SceneComponent = ({ scene }) => (
  <>
    <QCard>
      For how many {T(tExp('n'), 50)} from {T('1')} to {T('100')} is <span style={{ display: 'inline-block', margin: '0 8px' }}>{T(`3^n + n^3`, 58)}</span> divisible by {T('5')}?
    </QCard>
    <ChipRow y={560} items={CH3.map((tex) => ({ tex, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1610} y={480} tick={TICK} />
  </>
);

// Figure T: the two-row table (20 columns)
const CA = [3, 4, 2, 1];
const CB = [1, 3, 2, 4, 0];
const aOf = (n: number) => CA[(n - 1) % 4];
const bOf = (n: number) => CB[(n - 1) % 5];
const sOf = (n: number) => aOf(n) + bOf(n);
const T0 = 340;
const TW = 62;
const colX = (n: number) => T0 + (n - 1) * TW + TW / 2;
const R3 = [372, 447, 522, 597];

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  // when each cell of row 1 / row 2 appears
  const t1 = (n: number) => (n === 1 ? A(scene, 0, 0.4) : n === 2 ? A(scene, 0, 0.86) : n === 3 ? A(scene, 1, 0.36) : n === 4 ? A(scene, 1, 0.66) : A(scene, 1, 0.8) + (n - 5) * 2);
  const t2 = (n: number) => (n === 1 ? A(scene, 2, 0.34) : n === 2 ? A(scene, 2, 0.5) : n === 3 ? A(scene, 2, 0.8) : n === 4 ? A(scene, 3, 0.1) : n === 5 ? A(scene, 3, 0.42) : A(scene, 3, 0.78) + (n - 6) * 2);
  const ts = (n: number) => A(scene, 4, 0.28) + (n - 1) * 4;
  const hitT = [[4, 0.58], [6, 0.7], [7, 0.8], [13, 0.9]] as const;
  const hitOf = (n: number) => {
    const h = hitT.find((x) => x[0] === n);
    return h ? g(5, h[1], 8) : 0;
  };
  const work: { tex: string; a: number; b: number }[] = [
    { tex: '3', a: A(scene, 0, 0.38), b: A(scene, 0, 0.5) },
    { tex: '3 \\times 3 = 9 \\equiv 4', a: A(scene, 0, 0.5), b: A(scene, 1, 0.0) },
    { tex: '4 \\times 3 = 12 \\equiv 2', a: A(scene, 1, 0.0), b: A(scene, 1, 0.4) },
    { tex: '2 \\times 3 = 6 \\equiv 1', a: A(scene, 1, 0.4), b: A(scene, 1, 0.76) },
    { tex: '1^3 = 1', a: A(scene, 2, 0.3), b: A(scene, 2, 0.46) },
    { tex: '2^3 = 8 \\equiv 3', a: A(scene, 2, 0.46), b: A(scene, 2, 0.7) },
    { tex: '3^3 = 27 \\equiv 2', a: A(scene, 2, 0.7), b: A(scene, 3, 0.0) },
    { tex: '4^3 = 64 \\equiv 4', a: A(scene, 3, 0.0), b: A(scene, 3, 0.38) },
    { tex: '5^3 = 125 \\equiv 0', a: A(scene, 3, 0.38), b: A(scene, 3, 0.72) },
  ];
  const cyc4 = g(1, 0.78, 6);
  const cyc5 = g(3, 0.76, 6);
  const ghost = g(6, 0.35, 14);
  const rev = A(scene, 7, 0.9);
  const glow = g(7, 0.9, 14);
  const lowOut = (1 - g(8, 0.0));
  const brk = (x0: number, x1: number, y: number, col: string, o: number) =>
    o <= 0 ? null : <path d={`M ${x0 + 4} ${y} v 10 h ${x1 - x0 - 8} v -10`} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" opacity={o} />;
  const cols = Array.from({ length: 20 }, (_, i) => i + 1);
  return (
    <>
      <Chime at={A(scene, 7, 0.97)} />
      <div style={{ position: 'absolute', left: 130, top: 110, width: 1050, background: C.card, borderRadius: 28, padding: '10px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 46, fontWeight: 600, whiteSpace: 'nowrap' }}>
        {T(`3^n + n^3`, 52)} divisible by {T('5')}, {T(tExp('n'), 52)} from {T('1')} to {T('100')}
      </div>
      <Stage>
        <rect x={T0 - 6} y={337} width={20 * TW + 12} height={290} rx={26} fill="none" stroke={C.green} strokeWidth={10 * glow} opacity={glow} />
        {/* highlight columns */}
        {hitT.map(([n]) => (
          <rect key={n} x={colX(n) - TW / 2 + 3} y={344} width={TW - 6} height={276} rx={14} fill={C.green} fillOpacity={0.2 * hitOf(n)} stroke={C.green} strokeWidth={5 * hitOf(n)} opacity={hitOf(n)} />
        ))}
        {/* header n */}
        {cols.map((n) => (
          <g key={n}>
            <Cell x={colX(n)} y={R3[0]} txt={String(n)} color={C.muted} o={g(0, 0.12)} size={40} />
            <Cell x={colX(n)} y={R3[1]} txt={String(aOf(n))} color={AMB} o={F(f, t1(n) + 4, 8)} size={48} />
            <Cell x={colX(n)} y={R3[2]} txt={String(bOf(n))} color={BLU} o={F(f, t2(n) + 4, 8)} size={44} />
            <Cell x={colX(n)} y={R3[3]} txt={String(sOf(n))} color={sOf(n) === 5 ? C.green : C.ink} o={F(f, ts(n), 8)} size={44} />
          </g>
        ))}
        {/* ghost columns 21-24 */}
        {[21, 22, 23, 24].map((n) => (
          <g key={n} opacity={ghost * 0.55}>
            <Cell x={colX(n)} y={R3[0]} txt={String(n)} color={C.muted} o={1} size={40} />
            <Cell x={colX(n)} y={R3[1]} txt={String(aOf(n))} color={AMB} o={1} size={48} />
            <Cell x={colX(n)} y={R3[2]} txt={String(bOf(n))} color={BLU} o={1} size={44} />
            <Cell x={colX(n)} y={R3[3]} txt={String(sOf(n))} color={C.ink} o={1} size={44} />
          </g>
        ))}
        {/* brackets */}
        {[0, 1, 2, 3, 4].map((b) => brk(colX(4 * b + 1) - TW / 2, colX(4 * b + 4) + TW / 2, R3[1] + 28, C.amber, F(f, A(scene, 1, 0.82) + b * 5, 8) * cyc4))}
        {[0, 1, 2, 3].map((b) => brk(colX(5 * b + 1) - TW / 2, colX(5 * b + 5) + TW / 2, R3[2] + 28, C.blue, F(f, A(scene, 3, 0.8) + b * 5, 8) * cyc5))}
        {/* arrow n=1 -> n=21 (L7) */}
        <g opacity={g(6, 0.4, 14) * (1 - g(7, 0.0, 8))}>
          <path d={`M ${colX(1)} 340 C ${colX(1)} 285, ${colX(21)} 285, ${colX(21)} 336`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${colX(21) - 18} 316 L ${colX(21)} 340 L ${colX(21) + 18} 316`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Stage>
      {/* row labels */}
      <div style={{ position: 'absolute', left: 130, top: R3[0] - 28, opacity: g(0, 0.12) }}><Tex tex="n" size={44} /></div>
      <div style={{ position: 'absolute', left: 130, top: R3[1] - 28, opacity: g(0, 0.2), whiteSpace: 'nowrap' }}><Tex tex={`3^{\\color{#f59f0a}n}\\bmod 5`} size={40} /></div>
      <div style={{ position: 'absolute', left: 130, top: R3[2] - 28, opacity: g(2, 0.16), whiteSpace: 'nowrap' }}><Tex tex={`${tBig('n')}^3\\bmod 5`.replace('{\\color{#3c83f6}n}', '{\\color{#3c83f6}n}')} size={40} /></div>
      <div style={{ position: 'absolute', left: 130, top: R3[3] - 28, opacity: g(4, 0.1), whiteSpace: 'nowrap' }}><Tex tex="\text{sum}" size={44} /></div>
      {/* derivations */}
      {work.map((w, i) => {
        const o = F(f, w.a, 6) * (1 - F(f, w.b, 6));
        return o <= 0 ? null : (
          <div key={i} style={{ position: 'absolute', left: 330, top: 240, opacity: o, whiteSpace: 'nowrap' }}>
            <Tex tex={w.tex} size={64} />
          </div>
        );
      })}
      <Tag x={330} y={235} start={A(scene, 5, 0.1)} out={A(scene, 6, 0.0)} color={VIO} size={46}>1 ≤ sum ≤ 8 → sum = 5</Tag>
      <Tag x={330} y={235} start={A(scene, 6, 0.55)} out={A(scene, 7, 0.0)} color={VIO} size={46}>20 = 4 × 5</Tag>
      <Eq x={330} y={235} start={A(scene, 7, 0.05)} out={A(scene, 8, 0.0)} tex={`100 = 5 \\times 20`} size={60} />
      <Eq x={900} y={235} start={A(scene, 7, 0.45)} out={A(scene, 8, 0.0)} tex={`5 \\times 4 = ${A(scene, 7, 0.9) <= f ? tRem('20') : '\\color{transparent}20'}`} size={60} />
      <div style={{ opacity: 1 }}>
        <ChipRow
          y={655}
          x0={325}
          items={CH3.map((tex, i) => ({ tex, start: A(scene, 7, 0.86), right: i === 2 ? rev : undefined, dim: i === 3 ? A(scene, 8, 0.4) : i === 4 ? A(scene, 9, 0.2) : i < 2 ? A(scene, 9, 0.5) : undefined }))}
          tags={[
            { i: 3, text: '1 hit in 1–4 → 100 ÷ 4', start: A(scene, 8, 0.5), out: A(scene, 9, 0.0) },
            { i: 4, text: '8 per block', start: A(scene, 9, 0.28) },
            { i: [0, 1], text: '2 or 3 per block', start: A(scene, 9, 0.58) },
          ]}
        />
      </div>
      <Confetti x={chipX(2, 325) + CW / 2} y={750} start={rev + 4} seed={13} />
      <div style={{ opacity: lowOut * 0 }} />
    </>
  );
};
void [Chime];
