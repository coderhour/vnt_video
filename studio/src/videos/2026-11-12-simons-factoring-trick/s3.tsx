import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { FigP } from './fig';
import { Card, F, GlowBox, Pil, TRow } from './kit';
import { AnswerChip } from './s2';
import { AMB, BLU, Chips, FORM, GRN, Mk, TICK, VIO, ta, tb, tx, ty } from './parts';

const RED = C.red;
const GREY = '#d9dce4';

// =====================================================================================
const EQ3 = '\\dfrac{1}{x} + \\dfrac{1}{y} + \\dfrac{1}{xy} = \\dfrac{1}{12}';
const CH3 = ['11', '12', '20', '22', '24'];

const Ex3Card: React.FC<{ hs: number; es: number; cs: number }> = ({ hs, es, cs }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Card x={110} y={130} w={1260} h={530} start={hs - 6} />
      <div style={{ position: 'absolute', left: 150, top: 160, width: 1180, fontSize: 52, fontWeight: 800, opacity: ease(f, hs, 10) }}>
        How many <span style={{ color: VIO }}>ordered pairs</span> <Tex tex="(x, y)" size={56} /> of <span style={{ color: VIO }}>nonzero integers</span> make this true?
      </div>
      <TRow x={330} y={350} size={100} toks={[{ tex: EQ3, show: ease(f, es, 10) }]} />
      <Chips x={150} y={700} items={CH3.map((c, i) => ({ label: c, start: cs + i * 6 }))} />
    </>
  );
};

export const Ex3: SceneComponent = ({ scene }) => <Ex3Card hs={at(scene, 0, 0.35)} es={at(scene, 1, 0.1)} cs={at(scene, 2, 0.3)} />;

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Ex3Card hs={-99} es={-99} cs={-99} />
    <Countdown scene={scene} seconds={5} x={1610} y={450} tick={TICK} />
  </>
);

// =====================================================================================
export const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const l3 = at(scene, 3, 0.0);
  const mv = F(f, l3 + 4, 18);
  const rowY = 575 - 315 * mv; // the Simon row moves up when the tags come
  const SZ = 68;
  return (
    <>
      <TRow x={100} y={170} size={84} toks={[{ tex: EQ3 }]} out={l3} />
      <div style={{ position: 'absolute', left: 100, top: 445, display: 'flex', gap: 24, opacity: g(0, 0.4) * (1 - F(f, at(scene, 1, 0.2), 10)) }}>
        <Pil x={0} y={0} start={at(scene, 0, 0.4)} color={VIO} size={46}>both sides × 12xy</Pil>
      </div>
      <TRow x={100} y={455} size={SZ} toks={[{ tex: `12${ty()} + 12${tx()} + 12 = ${tx()}${ty()}`, show: g(1, 0.3) }]} out={l3} />
      <TRow
        x={100}
        y={rowY}
        size={SZ}
        toks={[
          { tex: `${tx()}${ty()}`, show: g(2, 0.55) },
          { tex: `-\\,12${tx()}`, show: g(2, 0.58), tag: { text: 'a = −12', color: VIO, start: at(scene, 3, 0.05) } },
          { tex: `-\\,12${ty()}`, show: g(2, 0.62), tag: { text: 'b = −12', color: AMB, start: at(scene, 3, 0.2) } },
          { tex: '= 12', show: g(2, 0.66) },
        ]}
      />
      <Pil x={850} y={rowY + 2} start={at(scene, 2, 0.8)} out={l3} color={VIO} size={44}>Simon's trick, hidden!</Pil>
      <TRow x={100} y={410} size={SZ} toks={[{ tex: `${ta()}${tb()} = (${ta('-12')})(${tb('-12')}) = 144`, show: g(3, 0.38) }]} />
      <TRow x={100} y={520} size={SZ} toks={[{ tex: `${tx()}${ty()} - 12${tx()} - 12${ty()} + 144 = 12 + 144`, show: g(3, 0.7) }]} />
      <TRow x={100} y={650} size={84} toks={[{ tex: `(${tx()} - 12)(${ty()} - 12) = 156`, show: g(4, 0.35) }]} bg glow={g(4, 0.5)} />
    </>
  );
};

// =====================================================================================
const POS_TOP = [1, 2, 3, 4, 6, 12, 13, 26, 39, 52, 78, 156];
const POS_BOT = [156, 78, 52, 39, 26, 13, 12, 6, 4, 3, 2, 1];
const TX0 = 280;
const CW = 128;
const Y_POS = 500;
const Y_NEG = 672;

const Cell: React.FC<{ x: number; y: number; text: string; o: number; color?: string; bg?: string; strike?: number; size?: number }> = ({ x, y, text, o, color = C.ink, bg, strike = 0, size = 48 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: CW - 8, height: 62, borderRadius: 14, background: bg ?? C.card, boxShadow: '0 3px 10px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, color, opacity: o }}>
      {text}
      {strike > 0 && <span style={{ position: 'absolute', left: 8, top: '50%', height: 6, width: `calc(${strike * 100}% - 16px)`, background: RED, borderRadius: 3 }} />}
    </div>
  );

export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const SZ = 60;
  const posAt = (c: number) => at(scene, 2, 0.08 + c * 0.065);
  const negAt = (c: number) => at(scene, 3, 0.1 + c * 0.05);
  const redCols = [5, 6];
  const amberFlash = ease(f, at(scene, 8, 0.45), 6) * (1 - ease(f, at(scene, 8, 0.85), 8));
  const sweep = (c: number) => ease(f, at(scene, 6, 0.1 + c * 0.04), 8);
  const chipsStart = at(scene, 7, 0.0);
  const redO = (c: number) => (redCols.includes(c) ? ease(f, at(scene, 5, c === 5 ? 0.2 : 0.6), 8) : 0);
  const negHi = (c: number) => (c === 0 ? ease(f, negAt(0) + 4, 8) * (1 - ease(f, negAt(1), 8)) : 0);
  const glowPos = (c: number) => sweep(c);
  const gridCell = (neg: boolean, row: 0 | 1, c: number) => {
    const val = row === 0 ? POS_TOP[c] : POS_BOT[c];
    const text = neg ? `−${val}` : `${val}`;
    const o = neg ? ease(f, negAt(c), 8) : ease(f, posAt(c), 8);
    const y = (neg ? Y_NEG : Y_POS) + row * 68;
    const isRed = neg && redO(c) > 0;
    const isAmber = (c === 5 || c === 6) && amberFlash > 0;
    const isGreen = !(neg && redCols.includes(c)) && glowPos(c) > 0 && f >= at(scene, 6, 0);
    const bg = isRed ? `rgba(239,67,67,${0.2 + 0.1 * redO(c)})` : isAmber ? `rgba(245,159,10,${0.25 + 0.3 * amberFlash})` : isGreen ? `rgba(33,196,93,${0.2 * glowPos(c)})` : neg && negHi(c) > 0 ? `rgba(60,131,246,${0.25 * negHi(c)})` : undefined;
    return <Cell key={`${neg}${row}${c}`} x={TX0 + c * CW} y={y} text={text} o={o} bg={bg} color={neg ? '#5b6270' : C.ink} strike={isRed ? redO(c) : 0} />;
  };
  const cols = Array.from({ length: 12 }, (_, i) => i);
  return (
    <>
      <TRow x={100} y={165} size={66} toks={[{ tex: `(${tx()} - 12)(${ty()} - 12) = 156` }]} bg />
      <TRow x={100} y={285} size={SZ} toks={[{ tex: '156 = 2^2 \\cdot 3 \\cdot 13', show: g(0, 0.3) }]} out={at(scene, 7, 0.0)} />
      <TRow x={100} y={385} size={SZ} toks={[{ tex: '(2+1)(1+1)(1+1) = 3 \\times 2 \\times 2 = 12', show: g(1, 0.2) }]} out={at(scene, 7, 0.0)} />
      {/* labels */}
      <div style={{ position: 'absolute', left: 60, top: Y_POS + 6, width: 200, textAlign: 'right', fontSize: 40, fontWeight: 800, opacity: g(2, 0.05) }}>
        <Tex tex={`${tx()} - 12`} size={44} />
      </div>
      <div style={{ position: 'absolute', left: 60, top: Y_POS + 74, width: 200, textAlign: 'right', fontSize: 40, fontWeight: 800, opacity: g(2, 0.05) }}>
        <Tex tex={`${ty()} - 12`} size={44} />
      </div>
      <div style={{ position: 'absolute', left: 60, top: Y_NEG + 6, width: 200, textAlign: 'right', opacity: g(3, 0.05) }}>
        <Tex tex={`${tx()} - 12`} size={44} />
      </div>
      <div style={{ position: 'absolute', left: 60, top: Y_NEG + 74, width: 200, textAlign: 'right', opacity: g(3, 0.05) }}>
        <Tex tex={`${ty()} - 12`} size={44} />
      </div>
      {cols.map((c) => gridCell(false, 0, c))}
      {cols.map((c) => gridCell(false, 1, c))}
      {cols.map((c) => gridCell(true, 0, c))}
      {cols.map((c) => gridCell(true, 1, c))}
      {/* red tags above the negative block */}
      {redCols.map((c) => (
        <div key={c} style={{ position: 'absolute', left: TX0 + c * CW - 10, top: Y_NEG - 46, width: CW + 12, textAlign: 'center', fontSize: 36, fontWeight: 900, color: RED, opacity: redO(c), whiteSpace: 'nowrap' }}>
          {c === 5 ? 'x = 0' : 'y = 0'}
        </div>
      ))}
      {/* counters */}
      <div style={{ opacity: 1 - F(f, at(scene, 6, 0.0), 8) }}>
        <Pil x={1150} y={165} start={at(scene, 2, 0.55)} color={GRN} size={64} out={at(scene, 3, 0.75)}>12 positive pairs</Pil>
        <Pil x={1150} y={165} start={at(scene, 3, 0.75)} color={VIO} size={64} out={at(scene, 4, 0.0)}>12 + 12 = 24</Pil>
      </div>
      <div style={{ position: 'absolute', left: 1020, top: 290, opacity: g(4, 0.15) * (1 - F(f, at(scene, 6, 0.0), 8)) }}>
        <Tex tex={`${tx()} \\ne 0 \\Rightarrow ${tx()} - 12 \\ne -12`} size={54} />
      </div>
      <AnswerChip x={1150} y={165} start={at(scene, 6, 0.5)} chimeAt={at(scene, 6, 0.95)} tex={'24 - 2 = 22'} size={72} />
      <Chips
        x={100}
        y={300}
        items={CH3.map((c, i) => ({
          label: c,
          start: chipsStart,
          dim: i === 1 ? at(scene, 7, 0.3) : i === 4 ? at(scene, 7, 0.75) : i === 0 ? at(scene, 8, 0.1) : i === 2 ? at(scene, 8, 0.75) : undefined,
          right: i === 3 ? at(scene, 8, 0.95) : undefined,
        }))}
        tags={{
          1: { text: 'positive only', start: at(scene, 7, 0.32), dy: 44 },
          4: { text: 'kept the zeros', start: at(scene, 7, 0.77), dy: 0 },
          0: { text: 'ignored order', start: at(scene, 8, 0.12), dy: 0 },
          2: { text: 'skipped 12 × 13', start: at(scene, 8, 0.77), dy: 0 },
        }}
      />
    </>
  );
};

// =====================================================================================
const TrapCard: React.FC<{ y: number; start: number; title: string; bad: React.ReactNode; good: React.ReactNode; badAt: number; goodAt: number; extra?: React.ReactNode }> = ({ y, start, title, bad, good, badAt, goodAt, extra }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={y} w={1700} h={225} start={start} />
      <div style={{ position: 'absolute', left: 150, top: y + 12, fontSize: 46, fontWeight: 900, color: RED, opacity: ease(f, start + 2, 10), whiteSpace: 'nowrap' }}>{title}</div>
      <div style={{ position: 'absolute', left: 150, top: y + 72, opacity: ease(f, badAt, 10), display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>{bad}</div>
      <div style={{ position: 'absolute', left: 150, top: y + 148, opacity: ease(f, goodAt, 10), display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>{good}</div>
      {extra}
    </>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const ring = (s: string) => (
    <span style={{ border: `5px solid ${RED}`, borderRadius: 999, padding: '0 12px', display: 'inline-block' }}>
      <Tex tex={s} size={54} />
    </span>
  );
  return (
    <>
      <TrapCard
        y={120}
        start={at(scene, 0, 0.1)}
        title="Trap 1: crossing the letters the wrong way"
        badAt={at(scene, 1, 0.15)}
        goodAt={at(scene, 1, 0.7)}
        bad={
          <>
            <Tex tex={`(${tx()} + 2)(${ty()} + 3) = ${tx()}${ty()}`} size={54} />
            <Tex tex="+" size={54} />
            {ring(`3${tx()}`)}
            <Tex tex="+" size={54} />
            {ring(`2${ty()}`)}
            <Tex tex="+ 6" size={54} />
            <IMk ok={false} start={at(scene, 1, 0.3)} />
          </>
        }
        good={
          <>
            <Tex tex={`${tx()}${ty()} + 2${tx()} + 3${ty()} + 6 = (${tx()} + 3)(${ty()} + 2)`} size={54} color={C.ink} />
            <IMk ok start={at(scene, 1, 0.85)} />
          </>
        }
        extra={<RStamp x={1330} y={185} start={at(scene, 1, 0.4)} />}
      />
      <TrapCard
        y={365}
        start={at(scene, 2, 0.05)}
        title="Trap 2: adding ab to one side only"
        badAt={at(scene, 2, 0.28)}
        goodAt={at(scene, 2, 0.75)}
        bad={
          <>
            <Tex tex={`(${tx()} + 3)(${ty()} + 2) = 29`} size={54} />
            <IMk ok={false} start={at(scene, 2, 0.4)} />
            <span style={{ fontSize: 42, fontWeight: 800, color: RED, opacity: ease(f, at(scene, 2, 0.5), 10) }}>29 is prime → no answer!</span>
          </>
        }
        good={
          <>
            <Tex tex={`(${tx()} + 3)(${ty()} + 2) = 29 + 6`} size={54} />
            <IMk ok start={at(scene, 2, 0.85)} />
          </>
        }
      />
      <TrapCard
        y={610}
        start={at(scene, 3, 0.05)}
        title="Trap 3: the sign"
        badAt={at(scene, 3, 0.28)}
        goodAt={at(scene, 3, 0.62)}
        bad={
          <>
            <Tex tex="(-4)(-4) = -16" size={54} />
            <IMk ok={false} start={at(scene, 3, 0.4)} />
          </>
        }
        good={
          <>
            <Tex tex="(-4)(-4) = +16" size={54} />
            <IMk ok start={at(scene, 3, 0.75)} />
          </>
        }
      />
    </>
  );
};

const IMk: React.FC<{ ok: boolean; start: number }> = ({ ok, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ opacity: o, flexShrink: 0 }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const RStamp: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(-7deg) scale(${1.5 - 0.5 * p})`, opacity: p, border: `7px solid ${RED}`, color: RED, borderRadius: 18, padding: '0 22px', fontSize: 66, fontWeight: 900, background: 'rgba(255,255,255,0.9)' }}>Swapped!</div>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const cards: [string, string, string][] = [
    ['Ex 1', `(${tx()} + 3)(${ty()} + 2) = 35`, BLU],
    ['Garden', `(${tx()} - 4)(${ty()} - 4) = 32`, GRN],
    ['Fractions', `(${tx()} - 12)(${ty()} - 12) = 156`, VIO],
  ];
  return (
    <>
      <Card x={60} y={105} w={1800} h={740} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 135, display: 'flex', justifyContent: 'center', opacity: g(0, 0.05) }}>
        <Tex tex={FORM} size={90} />
      </div>
      <Stage>
        <FigP ox={300} oy={600} k={64} r0={1} r1={1} r2={1} r3={g(0, 0.3)} lx={1} ly={1} la={1} lb={1} p0={1} p1={1} p2={1} p3={g(0, 0.4)} brace={g(0, 0.5)} es={46} ps={46} bs={46} />
      </Stage>
      <div style={{ position: 'absolute', left: 800, top: 290, width: 1040, fontSize: 44, fontWeight: 800, lineHeight: 1.3 }}>
        <div style={{ opacity: g(1, 0.05), marginBottom: 14 }}>
          <span style={{ color: GRN }}>When:</span> <Tex tex={`${tx()}${ty()}`} size={50} /> with <Tex tex={tx()} size={50} /> and <Tex tex={ty()} size={50} /> terms, whole numbers
        </div>
        <div style={{ opacity: g(1, 0.5) }}>
          <span style={{ color: VIO }}>Move:</span> add <Tex tex={`${ta()}${tb()}`} size={50} /> to both sides → factor → list pairs
        </div>
      </div>
      {cards.map(([label, tex, c], i) => (
        <div key={i} style={{ position: 'absolute', left: 800, top: 520 + i * 92, opacity: g(1, 0.72 + i * 0.08), border: `4px solid ${c}`, borderRadius: 26, padding: '2px 22px', background: C.bg, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 40, fontWeight: 900, color: c, minWidth: 150 }}>{label}</span>
          <Tex tex={tex} size={48} />
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.6)} text="Keep factoring!" />
    </>
  );
};
void [RED, GREY, Mk];
