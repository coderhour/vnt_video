import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AM, BOX, Card, F, GR, Pillx, RowStack, VI, fr, type RowDef } from './common';
import { Chime, Eq, Say, TICK } from './parts';

/** Vertical/horizontal choice chip with optional state. */
export const ChoiceChip: React.FC<{ x: number; y: number; letter: string; label: string; start: number; wrong?: number; right?: number; tag?: string; tagAt?: number; dim?: number }> = ({ x, y, letter, label, start, wrong, right, tag, tagAt, dim }) => {
  const f = useCurrentFrame();
  const w = wrong === undefined ? 0 : ease(f, wrong, 8);
  const r = right === undefined ? 0 : ease(f, right, 8);
  const d = dim === undefined ? 0 : ease(f, dim, 8);
  const o = ease(f, start, 10);
  if (o <= 0.01) return null;
  const bg = r > 0 ? C.green : w > 0 ? '#d9dce4' : C.card;
  const fg = r > 0 ? '#fff' : w > 0 ? '#9aa0ad' : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o * (1 - 0.0 * d), transform: `translateY(${(1 - o) * 16}px)`, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      <div style={{ background: bg, color: fg, borderRadius: 18, padding: '8px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', minWidth: 190 }}>
        <span style={{ opacity: 0.6, fontSize: 32, marginRight: 12 }}>{letter}</span>
        {label}
      </div>
      {w > 0 && (
        <svg width={50} height={50} viewBox="0 0 54 54" style={{ opacity: w }}>
          <circle cx={27} cy={27} r={27} fill={C.red} />
          <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
      )}
      {tag && <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, opacity: ease(f, tagAt ?? start, 8) }}>{tag}</div>}
    </div>
  );
};

const CH2 = ['3', '13', '16', '23', '36'];
export const CH2L = 'ABCDE';

const ChipRow: React.FC<{ x: number; y: number; labels: string[]; start: (i: number) => number }> = ({ x, y, labels, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {labels.map((l, i) => {
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, borderRadius: 18, padding: '10px 28px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {l}
          </div>
        );
      })}
    </div>
  );
};

// ======================================================================= ex1
const EX1 = `${VI('2')}x^2 - 12x + 23`;
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Say x={960} y={130} w={1500} align="center" start={at(scene, 0, 0.0)} size={64} weight={900}>
        What is the smallest value of
      </Say>
      <Card x={0} cx={960} y={270} tex={`${EX1}\\ ?`} size={120} o={F(f, at(scene, 0, 0.45), 14)} pad={60} />
      <Pillx x={440} y={235} o={F(f, at(scene, 0, 0.78), 10)} color={C.violet} size={40}>a</Pillx>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Card x={110} y={95} tex={`${EX1}`} size={60} pad={36} />
      <Pillx x={700} y={115} o={F(f, a(0, 0.0), 10)} color={C.ink} size={44}>smallest value → complete the square</Pillx>
      <Eq x={130} y={280} start={a(1, 0.3)} tex={`${EX1} = ${VI('2')}(x^2 - 6x) + 23`} size={54} />
      <Eq x={130} y={385} start={a(2, 0.1)} tex={`(-6) \\div 2 = -3,\\quad (-3)^2 = ${GR('9')}`} size={54} />
      <Eq x={130} y={490} start={a(2, 0.55)} tex={`x^2 - 6x = \\colorbox{${BOX}}{$(x-3)^2$} - ${GR('9')}`} size={54} />
      <Eq x={130} y={595} start={a(3, 0.15)} tex={`= ${VI('2')}\\big[(x-3)^2 - ${GR('9')}\\big] + 23 = ${VI('2')}(x-3)^2 - 18 + 23`} size={54} />
      <div style={{ position: 'absolute', left: 1060, top: 495, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: F(f, a(3, 0.5), 12) }}>
        <Tex tex={`${VI('2')} \\cdot ${GR('9')} = 18,\\ \\ `} size={54} color={C.muted} />
        <div style={{ opacity: F(f, a(4, 0.05), 10) }}>
          <Tex tex="-18 + 23 = 5" size={54} color={C.muted} />
        </div>
      </div>
      <Eq x={130} y={700} start={a(4, 0.1)} tex={`= ${VI('2')}(x-3)^2 + 5`} size={58} />
      <Eq x={900} y={710} start={a(4, 0.55)} tex="(x-3)^2 = 0 \text{ at } x = 3" size={50} />
      {(() => {
        const s = a(5, 0.7);
        const p = pop(f, s);
        return (
          <>
            <Chime at={a(5, 0.86)} />
            {p > 0 && (
              <div style={{ position: 'absolute', left: 1600, top: 215, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>5</div>
            )}
            <Confetti x={1720} y={335} start={s} seed={11} />
          </>
        );
      })()}
    </>
  );
};

// ======================================================================= ex2
const EX2 = 'n^2 + 20n + 12';
export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Say x={130} y={120} w={1500} start={a(0, 0.0)} size={52} weight={900}>
        n is a positive integer, and
      </Say>
      <Card x={130} y={210} tex={EX2} size={110} o={F(f, a(0, 0.35), 14)} pad={50} />
      <Say x={130} y={420} w={1500} start={a(0, 0.6)} size={52} weight={900}>
        is a perfect square.
      </Say>
      <Say x={130} y={510} w={1500} start={a(1, 0.0)} size={52} weight={900}>
        What is the sum of all such n?
      </Say>
      <ChipRow x={130} y={620} labels={CH2} start={(i) => a(1, 0.45 + i * 0.1)} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Say x={130} y={120} w={1500} start={0} size={52} weight={900}>
      n is a positive integer, and
    </Say>
    <Card x={130} y={210} tex={EX2} size={96} pad={50} />
    <Say x={130} y={410} w={1100} start={0} size={52} weight={900}>
      is a perfect square. Sum of all such n?
    </Say>
    <ChipRow x={130} y={560} labels={CH2} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

const PairCard: React.FC<{ x: number; y: number; tex: string; start: number; strike?: number; glow?: number }> = ({ x, y, tex, start, strike = 0, glow = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o * (1 - 0.5 * strike), transform: `scale(${0.9 + 0.1 * o + 0.05 * glow})`, background: glow > 0 ? C.primarySoft : C.card, border: `5px solid ${glow > 0 ? C.primary : strike > 0 ? C.red : C.line}`, borderRadius: 24, padding: '8px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <Tex tex={tex} size={56} />
      {strike > 0 && <div style={{ position: 'absolute', left: 10, top: '50%', height: 8, width: `calc(${strike * 100}% - 20px)`, background: C.red, borderRadius: 4 }} />}
      {strike > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontSize: 32, fontWeight: 800, color: C.red, opacity: strike }}>odd · even</div>}
    </div>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const rows: RowDef[] = [
    { tex: `${fr('20', '2')} = 10,\\quad 10^2 = 100,\\quad 100 - 12 = ${GR('88')}`, start: a(0, 0.25), size: 48 },
    { tex: `n^2 + 20n + 12 = \\colorbox{${BOX}}{$(n+10)^2$} - ${GR('88')}`, start: a(1, 0.12), size: 48 },
    { tex: '\\phantom{n^2+20n+12} = m^2,\\quad m \\ge 0', start: a(1, 0.6), size: 48 },
    { tex: `(n+10)^2 - m^2 = 88`, start: a(2, 0.05), size: 52 },
    { tex: `\\text{a difference of squares}`, start: a(2, 0.2), size: 40, color: '#8a91a0' },
    { tex: `(n+10-m)(n+10+m) = 88`, start: a(2, 0.55), size: 52 },
    { tex: `n+10+m > 0,\\ 88 > 0 \\Rightarrow n+10-m > 0`, start: a(3, 0.15), size: 44 },
    { tex: `(n+10-m) + (n+10+m) = 2(n+10)`, start: a(3, 0.6), size: 46 },
    { tex: `\\text{even, so the factors have the same parity}`, start: a(4, 0.08), size: 42 },
    { tex: `\\text{odd} \\times \\text{odd} = \\text{odd}`, start: a(4, 0.4), size: 46 },
    { tex: `88 \\text{ is even} \\Rightarrow \\text{both even}`, start: a(4, 0.7), size: 46 },
    { tex: `2 + 44 = 46,\\quad 46 \\div 2 = 23 = n + 10`, start: a(7, 0.1), size: 48 },
    { tex: `n = 13`, start: a(7, 0.62), size: 54 },
    { tex: `4 + 22 = 26,\\quad 26 \\div 2 = 13 = n + 10`, start: a(8, 0.1), size: 48 },
    { tex: `n = 3`, start: a(8, 0.6), size: 54 },
    { tex: `13 + 3 = 16`, start: a(9, 0.5), size: 60 },
  ];
  const pairs = [
    ['1 \\times 88', 1250, 250],
    ['2 \\times 44', 1560, 250],
    ['4 \\times 22', 1250, 430],
    ['8 \\times 11', 1560, 430],
  ] as const;
  const strike = [F(f, a(5, 0.55), 10), 0, 0, F(f, a(5, 0.88), 10)];
  const glow = [0, F(f, a(6, 0.3), 10), F(f, a(6, 0.7), 10), 0];
  const pOut = 1 - F(f, a(10, 0.0), 10);
  const ans = a(9, 0.78);
  const ap = pop(f, ans);
  const lines = [
    ['D', '23', 0.35, 'n + 10, not n'],
    ['E', '36', 0.55, '23 + 13: n + 10 values'],
    ['A', '3', 0.82, 'only one n'],
    ['B', '13', 0.9, 'only one n'],
  ] as const;
  return (
    <>
      <Card x={100} y={95} tex={EX2} size={44} pad={30} />
      <div style={{ position: 'absolute', left: 520, top: 105, fontSize: 40, fontWeight: 800, color: C.muted }}>a perfect square, n a positive integer</div>
      <RowStack x={100} y={225} gap={112} rows={rows} slots={5} />
      <div style={{ opacity: pOut }}>
        <div style={{ position: 'absolute', left: 1250, top: 185, opacity: F(f, a(5, 0.02), 10), color: C.muted }}>
          <Tex tex="\text{factor pairs of } 88" size={44} color={C.muted} />
        </div>
        {pairs.map(([t, x, y], i) => (
          <PairCard key={t} x={x} y={y} tex={t} start={a(5, 0.18)} strike={strike[i]} glow={glow[i]} />
        ))}
      </div>
      {f >= a(9, 0.0) && (
        <>
          <Chime at={a(9, 0.88)} />
          <div style={{ position: 'absolute', left: 1150, top: 560, opacity: ap > 0 ? 1 : 0, transform: `scale(${Math.max(0, ap)})`, transformOrigin: '0 50%', background: C.green, color: '#fff', borderRadius: 40, padding: '10px 40px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 34px rgba(33,196,93,0.35)' }}>
            C · 16
          </div>
          <Confetti x={1400} y={640} start={ans} seed={5} />
        </>
      )}
      {lines.map(([l, v, t, tag], i) => (
        <ChoiceChip key={l} x={1150} y={180 + i * 96} letter={l} label={v} start={a(10, t - 0.1)} wrong={a(10, t)} tag={tag} tagAt={a(10, t)} />
      ))}
    </>
  );
};

void AM;
