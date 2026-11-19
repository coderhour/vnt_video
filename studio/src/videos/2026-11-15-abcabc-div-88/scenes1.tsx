import { useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arrow, ChoiceRow, Chip, DTile, L, Label, Pieces, QuestionCard, Strip, TexRow, TICK, AMB, GRN, NEVER, RED, VIO, STEP, win, tA, tG, tV } from './parts';

const SX = 560;
const SY = 400;
const Q = { x: 150, y: 116, w: 1620, size: 56 };
const CHX = 390;
const CHY = 694;

// ============================================================ the 125? chip (intro, question line 1)
const Chip125: React.FC<{ wrongT: number; pulseT: number; o?: number }> = ({ wrongT, pulseT, o = 1 }) => {
  const f = useCurrentFrame();
  const pu = Math.sin(Math.min(1, Math.max(0, (f - pulseT) / 22)) * Math.PI);
  const st = ease(f, wrongT, 12);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ position: 'relative', transform: `scale(${1 + 0.1 * pu})`, background: 'rgba(239,67,67,0.12)', border: `7px solid ${RED}`, color: RED, borderRadius: 999, padding: '0 64px', fontSize: 112, fontWeight: 900, lineHeight: 1.25 }}>
        125?
        <div style={{ position: 'absolute', left: -14, top: '50%', width: `calc(${st * 100}% + 28px)`, height: 12, marginTop: -6, borderRadius: 6, background: C.ink, transform: 'rotate(-4deg)' }} />
      </div>
    </div>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} w={1500} y={170} start={L(scene, 1, 0.62)} color={GRN} size={64}>
      always a multiple of <Tex tex={`${tG('7')},\\ ${tG('11')},\\ ${tG('13')}`} size={72} />
    </Chip>
    <Strip x={SX} y={SY} digits={1} />
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = L(scene, 2, 0);
  const s2in = L(scene, 2, 0.55);
  const copy = f < s2in ? 1 - ease(f, s2, 8) : ease(f, s2in, 24);
  const dg = Math.max(1 - ease(f, 4, 14), win(f, L(scene, 3, 0.12), L(scene, 3, 0.62)));
  const rg = (t: number, e: number) => ({ c: VIO, t, end: e });
  const r0 = L(scene, 2, 0.26);
  const r1 = L(scene, 2, 0.5);
  const sh = [L(scene, 5, 0.08), L(scene, 5, 0.38), L(scene, 5, 0.68), L(scene, 6, 0.15), L(scene, 6, 0.6)];
  return (
    <>
      <div style={{ opacity: ease(f, 2, 14) }}>
        <QuestionCard {...Q} hl={L(scene, 4, 0.78)} />
      </div>
      <Strip
        x={SX}
        y={SY}
        digits={dg}
        copy={copy}
        rings={{ 0: rg(r0, r1), 1: rg(r0, r1), 2: rg(r0, r1) }}
        br={{ a: L(scene, 3, 0.72), b: L(scene, 3, 0.8) }}
      />
      <ChoiceRow x={CHX} y={CHY} show={(i) => sh[i]} marks={Object.fromEntries(sh.map((t, i) => [i, { c: 'ink' as const, a: t, b: t + 34 }]))} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = L(scene, 3, 0.1);
  return (
    <>
      <QuestionCard {...Q} hl={-30} />
      <Strip x={SX} y={SY} br={{ a: -30, b: -30, glow: L(scene, 1, 0.45) }} />
      <ChoiceRow x={CHX} y={CHY} dim={0.4 * (1 - ease(f, g, 10))} />
      <Pieces x={SX + 60} w={260} y={324} size={46} pieces={[{ tex: 'a \\neq 0', t: L(scene, 2, 0.3), box: C.ink }]} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, g) }}>
        count the blocks <Tex tex="abc" size={56} color={VIO} /> that make <Tex tex="abcabc" size={56} color={VIO} /> a multiple of 88
      </div>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={150} y={110} w={1110} size={44} hl={-30} />
    <Strip x={150} y={330} s={0.75} br={{ a: -30, b: -30 }} />
    <ChoiceRow x={150} y={610} size={50} gap={18} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ split (Solution 1)
const TS = 95, TWW = 84, THH = 105, FS = 62, X0 = 100, Y0 = 250, DY = 150;
export const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, L(scene, 2, 0.5), 20) * (1 - ease(f, L(scene, 5, 0.05), 20));
  const zeros = ease(f, L(scene, 2, 0.56), 10) * (1 - ease(f, L(scene, 5, 0), 10));
  const dg = 1 - ease(f, L(scene, 5, 0.12), 12);
  const o = ease(f, 2, 12);
  const LET = ['a', 'b', 'c', 'a', 'b', 'c'];
  const DIG = ['1', '2', '3', '1', '2', '3'];
  const r1 = L(scene, 2, 0.1);
  const rowEnd = L(scene, 5, 0);
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <DTile key={i} x={X0 + i * TS} y={Y0 + (i >= 3 ? DY * slide : 0)} w={TWW} h={THH} o={o}>
          <div style={{ position: 'absolute', opacity: 1 - dg }}><Tex tex={LET[i]} size={FS} color={VIO} /></div>
          <div style={{ position: 'absolute', opacity: dg }}><Tex tex={DIG[i]} size={FS} color={VIO} /></div>
        </DTile>
      ))}
      {[3, 4, 5].map((i) => (
        <DTile key={i} x={X0 + i * TS} y={Y0} w={TWW} h={THH} o={zeros} dashed border={C.muted}>
          <Tex tex="0" size={FS} color={C.muted} />
        </DTile>
      ))}
      <div style={{ position: 'absolute', left: X0 + 2 * TS, top: Y0 + DY + 6, width: TWW, textAlign: 'center', fontSize: 72, fontWeight: 900, color: C.muted, opacity: slide }}>+</div>
      <Label x={X0 + 4 * TS + 42} y={Y0 - 66} w={300} align="center" size={48} start={L(scene, 3, 0.1)} end={rowEnd} color={C.muted}>× 1000</Label>
      <Label x={X0 + 4 * TS + 42} y={Y0 + DY + THH + 14} w={300} align="center" size={48} start={L(scene, 3, 0.55)} end={rowEnd} color={C.muted}>× 1</Label>
      <TexRow x={980} y={170} size={60} start={r1} end={rowEnd} tex={`${tV('123')}${tV('123')} = ${tV('123')}000 + ${tV('123')}`} />
      <TexRow x={980} y={300} size={60} start={L(scene, 3, 0.1)} end={rowEnd} tex={`= ${tV('123')} \\times 1000 + ${tV('123')} \\times 1`} />
      <Pieces x={980} y={430} size={64} end={rowEnd} pieces={[{ tex: `= ${tV('123')} \\times`, t: L(scene, 4, 0.1) }, { tex: '1001', t: L(scene, 4, 0.32), box: GRN }]} />
      <TexRow x={960} w={1500} y={120} size={84} start={L(scene, 5, 0.3)} tex={`${tV('abc')}${tV('abc')} = ${tV('abc')} \\times 1001`} />
    </>
  );
};

// ============================================================ factor
const Tok: React.FC<{ x: number; y: number; tex: string; t: number; c2?: string; t2?: number; size?: number }> = ({ x, y, tex, t, c2, t2 = NEVER, size = 72 }) => {
  const f = useCurrentFrame();
  return <TexRow x={x} y={y} tex={tex} start={t} size={size} color={c2 && f >= t2 ? c2 : undefined} />;
};
const TOP = '\\mathbf{}';
void TOP;
export const Factor: SceneComponent = ({ scene }) => {
  const A = 260, B = 420, Cc = 560;
  const a = L(scene, 2, 0.12), b = L(scene, 2, 0.6);
  const e1 = L(scene, 2, 0.4), e2 = L(scene, 2, 0.85);
  const eight = L(scene, 4, 0.12);
  return (
    <>
      <TexRow x={960} w={1500} y={120} size={80} start={-20} tex={`${tV('abc')}${tV('abc')} = ${tV('abc')} \\times 1001`} />
      <Tok x={500} y={A} tex="1001" t={a} />
      <Tok x={690} y={A} tex="=" t={a} />
      <Tok x={790} y={A} tex="7" t={a} />
      <Tok x={852} y={A} tex="\times" t={a} />
      <Tok x={936} y={A} tex="11" t={a} c2={GRN} t2={e1} />
      <Tok x={1040} y={A} tex="\times" t={a} />
      <Tok x={1136} y={A} tex="13" t={a} />
      <Tok x={572} y={B} tex="88" t={b} />
      <Tok x={690} y={B} tex="=" t={b} />
      <Tok x={790} y={B} tex="8" t={b} c2={AMB} t2={eight} />
      <Tok x={852} y={B} tex="\times" t={b} />
      <Tok x={936} y={B} tex="11" t={b} c2={GRN} t2={e2} />
      <Arrow x1={972} y1={B - 10} x2={972} y2={A + 100} color={GRN} t={L(scene, 3, 0.25)} />
      <Chip x={1290} y={A + 6} start={L(scene, 3, 0.35)} color={GRN} size={46}>free</Chip>
      <Label x={470} y={A + 12} w={200} align="right" size={54} start={L(scene, 4, 0.45)} color={C.ink}>odd</Label>
      <Label x={470} y={A + 76} w={300} align="right" size={38} start={L(scene, 4, 0.7)} color={C.muted}>no factor 2</Label>
      <Pieces x={790} y={Cc} size={64} pieces={[{ tex: tA('8'), t: L(scene, 4, 0.6) }, { tex: '=', t: L(scene, 4, 0.6) }, { tex: tA('2 \\times 2 \\times 2'), t: L(scene, 4, 0.64) }]} />
      <Arrow x1={808} y1={Cc + 96} x2={808} y2={704} color={AMB} t={L(scene, 5, 0.3)} end={L(scene, 6, 0)} />
      <Chip x={960} w={1400} y={706} start={L(scene, 5, 0.35)} end={L(scene, 6, 0.05)} color={AMB} size={56}>
        <Tex tex="abc" size={62} color={VIO} /> is a multiple of 8
      </Chip>
      <Chip x={960} w={1400} y={706} start={L(scene, 6, 0.15)} color={AMB} size={56}>count three-digit multiples of 8</Chip>
    </>
  );
};

void [clamp, STEP, tG];
