import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ava-ben-cal-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const SLATE = '#8d96a8';
const BAD = '#ef4343';
const OK = '#21c45d';
const GREY = '#e3e6ee';
const CHOICES = ['720', '1200', '1440', '2400', '2880'];
const KID: Record<string, { l: string; c: string }> = {
  A: { l: 'Ava', c: '#0cc281' },
  B: { l: 'Ben', c: '#f5a524' },
  C: { l: 'Cal', c: '#7b61ff' },
  D: { l: 'Dee', c: '#e64980' },
  W: { l: 'W', c: SLATE },
  X: { l: 'X', c: SLATE },
  Y: { l: 'Y', c: SLATE },
  Z: { l: 'Z', c: SLATE },
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- stage helpers ----------
const SP = 180;
const sx = (i: number) => 258 + 204 * i; // left edge of spot i of 7
const cx7 = (i: number) => sx(i) + SP / 2;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 160, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Spot: React.FC<{ i: number; top: number; tint?: string; o?: number }> = ({ i, top, tint, o = 1 }) => (
  <div style={{ position: 'absolute', left: sx(i), top, width: SP, height: SP, borderRadius: 30, background: tint ?? GREY, opacity: o }} />
);

/** A kid token centred on (cx, cy). */
const Tok: React.FC<{ cx: number; cy: number; k: string; s?: number; o?: number; ring?: boolean; rot?: number; dashed?: boolean }> = ({ cx, cy, k, s = 150, o = 1, ring, rot = 0, dashed }) => {
  const kid = KID[k];
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - s / 2, top: cy - s / 2, width: s, height: s, borderRadius: '50%', background: dashed ? 'transparent' : kid.c, border: dashed ? `6px dashed ${kid.c}` : undefined, color: dashed ? kid.c : '#fff', opacity: o, transform: `rotate(${rot}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(46, s * 0.34), fontWeight: 900, boxShadow: ring ? `0 0 0 10px ${BAD}` : dashed ? undefined : '0 4px 14px rgba(30,40,80,0.15)' }}>
      {kid.l}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 100 }) => (
  <svg style={{ position: 'absolute', left: x, top: y, opacity: o }} width={s} height={s} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill="#fff" stroke={BAD} strokeWidth={8} />
    <path d="M30 30 L70 70 M70 30 L30 70" stroke={BAD} strokeWidth={10} strokeLinecap="round" />
  </svg>
);

const Tag: React.FC<{ x: number; y: number; w?: number; color: string; start: number; children: React.ReactNode; size?: number; out?: number }> = ({ x, y, w = 180, color, start, children, size = 44, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) }}>
      {children}
    </div>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; label: string; o?: number }> = ({ x1, x2, y, color, start, label, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, textAlign: 'center', ...s, opacity: (s.opacity as number) * o }}>
      <div style={{ height: 18, borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderBottom: `7px solid ${color}`, borderRadius: '0 0 14px 14px' }} />
      <div style={{ fontSize: 44, fontWeight: 900, color, marginTop: 4, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
};

/** Box round spots i .. i+k-1 of the 7-spot row. */
const BlockBox: React.FC<{ i: number; k: number; top: number; color?: string; o?: number }> = ({ i, k, top, color = C.primary, o = 1 }) => (
  <div style={{ position: 'absolute', left: sx(i) - 14, top: top - 14, width: (k - 1) * 204 + SP + 28, height: SP + 28, borderRadius: 36, border: `9px solid ${color}`, background: color === C.violet ? C.violetSoft : C.primarySoft, opacity: o }} />
);

/** Glue link over the gap between spots i and i+1. */
const Glue: React.FC<{ i: number; top: number; o?: number }> = ({ i, top, o = 1 }) => {
  const a = cx7(i);
  const b = cx7(i + 1);
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }} viewBox="0 0 1920 1080">
      <path d={`M${a} ${top + 6} Q${(a + b) / 2} ${top - 56} ${b} ${top + 6}`} fill="none" stroke={OK} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};

/** Down caret with its number: the gap markers. */
const Caret: React.FC<{ cx: number; y: number; n?: number; start: number; o?: number }> = ({ cx, y, n, start, o = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: cx - 40, top: y, width: 80, textAlign: 'center', ...s, opacity: (s.opacity as number) * o }}>
      <svg width={60} height={40} viewBox="0 0 60 40" style={{ display: 'block', margin: '0 auto' }}>
        <path d="M6 4 L54 4 L30 36 Z" fill={C.violet} />
      </svg>
      {n !== undefined && <div style={{ fontSize: 56, fontWeight: 900, color: C.violet, lineHeight: 1.1 }}>{n}</div>}
    </div>
  );
};

/** The line of four W X Y Z and its five gaps: kid i at 510 + 300 i, gap k at 360 + 300 k. */
const kcx = (i: number) => 510 + 300 * i;
const gcx = (k: number) => 360 + 300 * k;
const LINE_Y = 210;
const PLACED_Y = 475;
const LineRow: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <>
    {['W', 'X', 'Y', 'Z'].map((k, i) => <Tok key={k} cx={kcx(i)} cy={LINE_Y} k={k} o={o} />)}
  </>
);

const Dots: React.FC<{ s: string; r?: number; gap?: number }> = ({ s, r = 28, gap = 10 }) => (
  <div style={{ display: 'flex', gap }}>
    {s.split('').map((c, i) => <div key={i} style={{ width: r * 2, height: r * 2, borderRadius: '50%', background: KID[c].c }} />)}
  </div>
);

/** The six inside orders of Ava, Ben, Cal as coloured dot triples. */
const ORDERS = ['BAC', 'CAB', 'ABC', 'CBA', 'ACB', 'BCA']; // first four: Ava or Ben in the middle
const Triples: React.FC<{ x: number; y: number; cols: number; cw: number; ch: number; start: (i: number) => number; lit?: (i: number) => string | null; o?: number }> = ({ x, y, cols, cw, ch, start, lit, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ORDERS.map((s, i) => {
        const L = lit?.(i) ?? null;
        return (
          <div key={s} style={{ position: 'absolute', left: x + (i % cols) * cw, top: y + Math.floor(i / cols) * ch, padding: '10px 16px', borderRadius: 22, background: L ? 'rgba(255,255,255,1)' : 'transparent', boxShadow: L ? `0 0 0 8px ${L}` : 'none', ...fadeUp(f, start(i), 10), opacity: ease(f, start(i), 10) * o }}>
            <Dots s={s} />
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 420;
  const order = ['W', 'A', 'B', 'C', 'X', 'Y', 'Z'];
  return (
    <>
      {order.map((_, i) => <Spot key={i} i={i} top={T} />)}
      {order.map((k, i) => <Tok key={i} cx={cx7(i)} cy={T + 90} k={k} o={ease(f, i * 3, 10)} />)}
      {[1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: cx7(i) - 85, top: T - 150, width: 170, height: 100, borderRadius: 40, background: '#fff', border: `6px solid ${KID[order[i]].c}`, textAlign: 'center', fontSize: 72, fontWeight: 900, lineHeight: '70px', color: KID[order[i]].c, ...fadeUp(f, at(scene, 0, 0.1 + i * 0.12)) }}>
          ...
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1500, top: 120, width: 200, textAlign: 'center', fontSize: 190, fontWeight: 900, color: BAD, ...fadeUp(f, at(scene, 0, 0.6)) }}>?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ids = ['W', 'A', 'B', 'C', 'X', 'Y', 'Z'];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 110, width: 1620, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 54, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <Mark on={at(scene, 1, 0.55)}>Seven kids</Mark> stand in a row. <Mark on={at(scene, 2, 0.05)}>No two of Ava, Ben and Cal</Mark> may stand next to each other. How many orders are possible?
      </div>
      {ids.map((k, i) => <Tok key={i} cx={cx7(i)} cy={585} k={k} s={120} o={ease(f, 8 + i * 4, 10)} />)}
      <Choices x={160} y={730} start={(i) => at(scene, 3, 0.35 + i * 0.1)} items={CHOICES} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 400;
  const order = ['W', 'A', 'X', 'Y', 'B', 'Z', 'C'];
  const sw = ease(f, at(scene, 1, 0.1), 22);
  const hide = 1 - ease(f, at(scene, 1, 0.0), 8);
  return (
    <>
      {order.map((_, i) => <Spot key={i} i={i} top={T} />)}
      {order.map((k, i) => {
        let x = cx7(i);
        let y = T + 90;
        if (k === 'A') { x = lerp(cx7(1), cx7(4), sw); y -= 130 * Math.sin(Math.PI * sw); }
        if (k === 'B') { x = lerp(cx7(4), cx7(1), sw); y += 110 * Math.sin(Math.PI * sw); }
        return <Tok key={k} cx={x} cy={y} k={k} />;
      })}
      <Bracket x1={sx(2)} x2={sx(3) + SP} y={T + SP + 14} color={C.muted} start={at(scene, 0, 0.35)} label="between" o={hide} />
      <Bracket x1={sx(5)} x2={sx(5) + SP} y={T + SP + 14} color={C.muted} start={at(scene, 0, 0.6)} label="between" o={hide} />
      <Tag x={cx7(3) - 250} y={T + SP + 40} w={500} color={C.violet} start={at(scene, 1, 0.6)} size={52}>new order</Tag>
    </>
  );
};

const makePause = (l1: string, l2: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 220, width: 1150, background: C.card, borderRadius: 32, padding: '40px 50px', fontSize: 54, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div>{l1}</div>
        <div>{l2}</div>
      </div>
      <Countdown scene={scene} seconds={5} x={1570} y={480} tick={TICK} />
    </>
  );
};

const WAIT: Record<string, [number, number]> = { A: [760, 640], B: [960, 640], C: [1160, 640] };

const Sol1Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = ease(f, at(scene, 3, 0.1), 14); // Ava drops in gap 3
  const bn = ease(f, at(scene, 3, 0.55), 10) - ease(f, at(scene, 3, 0.72), 10);
  const ava: [number, number] = [lerp(WAIT.A[0], gcx(2), p1), lerp(WAIT.A[1], PLACED_Y, p1)];
  const ben: [number, number] = [lerp(WAIT.B[0], gcx(2), bn), lerp(WAIT.B[1], PLACED_Y + 95, bn)];
  const gapOrder = [1, 2, 3, 0, 4];
  const eqOut = at(scene, 2, 0.0);
  return (
    <>
      <LineRow o={ease(f, 0, 10)} />
      <Tok cx={ava[0]} cy={ava[1]} k="A" s={130} o={ease(f, 4, 10)} />
      <Tok cx={ben[0]} cy={ben[1]} k="B" s={130} o={ease(f, 4, 10)} ring={bn > 0.6} />
      <Tok cx={WAIT.C[0]} cy={WAIT.C[1]} k="C" s={130} o={ease(f, 4, 10)} />
      <Tag x={660} y={730} w={600} color={C.muted} start={at(scene, 0, 0.5)} size={44}>these three wait</Tag>
      <Eq x={160} y={330} start={at(scene, 1, 0.3)} size={72} tex={`4\\cdot3\\cdot2\\cdot1=24`} out={eqOut} />
      <Tag x={100} y={165} w={300} color={C.ink} start={at(scene, 2, 0.1)} size={48}>24 orders</Tag>
      {[0, 1, 2, 3, 4].map((k) => (
        <Caret key={k} cx={gcx(k)} y={300} n={k + 1} start={at(scene, 2, 0.3 + gapOrder.indexOf(k) * 0.12)} />
      ))}
      <Tag x={1350} y={610} w={500} color={BAD} start={at(scene, 3, 0.75)} size={48}>one kid to a gap</Tag>
    </>
  );
};

const Sol1Place: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const to = (k: 'A' | 'B' | 'C', gap: number, t: number): [number, number] => {
    const p = ease(f, t, 16);
    return [lerp(WAIT[k][0], gcx(gap), p), lerp(WAIT[k][1], PLACED_Y, p)];
  };
  const a = to('A', 1, at(scene, 0, 0.35));
  const b = to('B', 3, at(scene, 1, 0.12));
  const c = to('C', 4, at(scene, 1, 0.55));
  const q = at(scene, 4, 0.0);
  return (
    <>
      <LineRow />
      {[0, 1, 2, 3, 4].map((k) => <Caret key={k} cx={gcx(k)} y={300} n={k + 1} start={0} />)}
      <Tok cx={a[0]} cy={a[1]} k="A" s={110} />
      <Tok cx={b[0]} cy={b[1]} k="B" s={110} />
      <Tok cx={c[0]} cy={c[1]} k="C" s={110} />
      <Tag x={gcx(1) - 100} y={PLACED_Y + 62} w={200} color={KID.A.c} start={at(scene, 0, 0.55)} size={60}>5</Tag>
      <Tag x={gcx(3) - 100} y={PLACED_Y + 62} w={200} color={KID.B.c} start={at(scene, 1, 0.3)} size={60}>4</Tag>
      <Tag x={gcx(4) - 100} y={PLACED_Y + 62} w={200} color={KID.C.c} start={at(scene, 1, 0.7)} size={60}>3</Tag>
      <Eq y={580} start={at(scene, 2, 0.3)} size={60} tex={`5\\cdot4\\cdot3=60`} />
      <Eq y={660} start={at(scene, 3, 0.45)} size={64} tex={`24\\cdot60=\\,?`} out={q} />
      <Eq y={660} start={q + 4} size={64} color={OK} tex={`24\\cdot60=1440\\text{ orders}`} />
      <div style={{ position: 'absolute', left: 160, top: 750, display: 'flex', gap: 22 }}>
        {CHOICES.map((c, i) => {
          const h = i === 2 ? ease(f, at(scene, 4, 0.7), 8) : 0;
          return (
            <div key={c} style={{ background: h > 0 ? C.green : C.card, color: h > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, at(scene, 3, 0.4), 10) }}>
              <span style={{ opacity: 0.6, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
      <Answer x={1700} y={680} value="C" start={at(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

const GREYTXT = '#6b7280';
const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 280;
  const row = 1 - ease(f, at(scene, 4, 0.0), 10);
  const flip = ease(f, at(scene, 3, 0.1), 20);
  const order = ['A', 'B', 'C', 'W', 'X', 'Y', 'Z'];
  const pairs: [string, string][] = [['A', 'B'], ['A', 'C'], ['B', 'C']];
  return (
    <>
      <Eq y={140} start={at(scene, 0, 0.35)} size={64} tex={`7\\cdot6\\cdot5\\cdot4\\cdot3\\cdot2\\cdot1=5040`} />
      <div style={{ opacity: row * ease(f, at(scene, 1, 0.0), 10) }}>
        {order.map((_, i) => <Spot key={i} i={i} top={T} />)}
        <BlockBox i={0} k={2} top={T} o={ease(f, at(scene, 1, 0.3), 10)} />
        {order.map((k, i) => {
          let x = cx7(i);
          let y = T + 90;
          if (k === 'A') { x = lerp(cx7(0), cx7(1), flip); y -= 100 * Math.sin(Math.PI * flip); }
          if (k === 'B') { x = lerp(cx7(1), cx7(0), flip); y += 100 * Math.sin(Math.PI * flip); }
          return <Tok key={k} cx={x} cy={y} k={k} />;
        })}
        <Tag x={sx(0)} y={T + SP + 36} w={2 * 204 - 24} color={C.primary} start={at(scene, 1, 0.5)} size={44}>1 block</Tag>
        <Eq y={T + SP + 100} start={at(scene, 2, 0.3)} size={60} tex={`6\\cdot5\\cdot4\\cdot3\\cdot2\\cdot1=720`} />
        <Eq y={T + SP + 180} start={at(scene, 3, 0.35)} size={60} color={GREYTXT} tex={`2\\cdot720=1440`} />
        <Pill x={940} y={T + SP + 190} color={SLATE} style={{ ...fadeUp(f, at(scene, 3, 0.5)), fontSize: 44 }}>Ava + Ben glued</Pill>
      </div>
      {pairs.map(([p, q], i) => (
        <div key={i} style={{ position: 'absolute', left: 160 + i * 560, top: 300, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, at(scene, 4, 0.1 + i * 0.12)) }}>
          <Dots s={p + q} r={40} gap={10} />
          <div style={{ fontSize: 48, fontWeight: 900, color: GREYTXT }}>{KID[p].l}-{KID[q].l}</div>
        </div>
      ))}
      <Eq y={440} start={at(scene, 4, 0.5)} size={64} color={GREYTXT} tex={`3\\cdot1440=4320`} />
      <Eq y={540} start={at(scene, 5, 0.1)} size={64} tex={`5040-4320=720`} />
      <Tag x={820} y={550} w={420} color={BAD} start={at(scene, 5, 0.6)} size={52}>not done</Tag>
    </>
  );
};

const SolBunch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 190;
  const order = ['A', 'B', 'C', 'W', 'X', 'Y', 'Z'];
  return (
    <>
      {order.map((_, i) => <Spot key={i} i={i} top={T} />)}
      <BlockBox i={0} k={3} top={T} />
      <Glue i={0} top={T} o={ease(f, at(scene, 0, 0.3), 10)} />
      <Glue i={1} top={T} o={ease(f, at(scene, 0, 0.45), 10)} />
      {order.map((k, i) => <Tok key={k} cx={cx7(i)} cy={T + 90} k={k} />)}
      <Tag x={sx(0)} y={T + SP + 40} w={3 * 204 - 24} color={BAD} start={at(scene, 0, 0.6)} size={46} out={at(scene, 1, 0.0)}>taken away twice</Tag>
      <Eq y={470} start={at(scene, 1, 0.35)} size={60} tex={`3\\cdot2\\cdot1=6`} />
      <Triples x={900} y={500} cols={2} cw={230} ch={100} start={(i) => at(scene, 1, 0.45 + i * 0.07)} />
      <Bracket x1={sx(0)} x2={sx(6) + SP} y={T + SP + 14} color={C.muted} start={at(scene, 2, 0.1)} label="5 things" />
      <Eq y={560} start={at(scene, 2, 0.5)} size={60} tex={`5\\cdot4\\cdot3\\cdot2\\cdot1=120`} />
      <Eq y={650} start={at(scene, 3, 0.2)} size={60} tex={`6\\cdot120=720`} />
      <Eq y={740} start={at(scene, 4, 0.2)} size={64} color={OK} tex={`720+720=1440`} />
      <Answer x={1700} y={640} value="✓" start={at(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

const CARD_Y = [150, 300, 450, 600];
const Card: React.FC<{ l: string; tex: string; y: number; start: number }> = ({ l, tex, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: y, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 84, height: 84, borderRadius: 20, background: BAD, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{l}</div>
      <Tex tex={tex} size={56} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bOut = 1 - ease(f, at(scene, 3, 0.0), 10);
  const dOut = 1 - ease(f, at(scene, 5, 0.0), 10);
  const cal = ease(f, at(scene, 2, 0.7), 10);
  const step = ease(f, at(scene, 4, 0.6), 18);
  const gx = (k: number) => 1130 + 150 * k;
  const E1 = ['W', 'A', 'X', 'B', 'Y', 'C', 'Z'];
  const E2 = [...E1].reverse();
  return (
    <>
      <Card l="A" tex={`5040-4320=720`} y={CARD_Y[0]} start={at(scene, 0, 0.15)} />
      <Card l="B" tex={`720+\\text{only part}`} y={CARD_Y[1]} start={at(scene, 1, 0.15)} />
      <Card l="D" tex={`5\\cdot5\\cdot4\\cdot24`} y={CARD_Y[2]} start={at(scene, 3, 0.15)} />
      <Card l="E" tex={`2\\cdot1440=2880`} y={CARD_Y[3]} start={at(scene, 5, 0.15)} />
      {/* B: the six inside orders */}
      <div style={{ opacity: bOut }}>
        <Triples x={1000} y={150} cols={2} cw={420} ch={110} start={(i) => at(scene, 1, 0.45 + i * 0.06)} lit={(i) => (i < 4 ? (ease(f, at(scene, 2, 0.0), 8) > 0.5 ? KID.A.c : null) : cal > 0.5 ? KID.C.c : null)} />
        <Eq x={1000} y={500} start={at(scene, 2, 0.15)} size={56} tex={`4\\cdot120=480`} />
        <Eq x={1000} y={580} start={at(scene, 2, 0.35)} size={56} tex={`720+480=1200`} />
        <Tag x={1000} y={670} w={800} color={C.violet} start={at(scene, 2, 0.75)} size={48}>Cal in the middle: missed</Tag>
      </div>
      {/* D: crossing off the gaps one kid too late */}
      <div style={{ opacity: dOut }}>
        {(['A', 'B', 'C'] as const).map((k, i) => (
          <Pill key={k} x={1000 + i * 290} y={150} color={KID[k].c} style={{ ...fadeUp(f, at(scene, 3, 0.45 + i * 0.12)), fontSize: 44 }}>{KID[k].l} {[5, 5, 4][i]}</Pill>
        ))}
        {[0, 1, 2, 3, 4].map((k) => <Caret key={k} cx={gx(k)} y={260} start={at(scene, 4, 0.45)} />)}
        <Tok cx={lerp(gx(1), gx(1) - 57, step)} cy={400} k="A" s={110} o={ease(f, at(scene, 4, 0.5), 10)} />
        <Tok cx={lerp(gx(3), gx(1) + 57, step)} cy={400} k="B" s={110} o={ease(f, at(scene, 4, 0.5), 10)} ring={step > 0.9} />
        <Eq x={1000} y={490} start={at(scene, 4, 0.1)} size={56} tex={`5\\cdot5\\cdot4=100`} />
        <Eq x={1000} y={570} start={at(scene, 4, 0.3)} size={56} tex={`100\\cdot24=2400`} />
      </div>
      {/* E: a row and its mirror */}
      <div>
        {[E1, E2].map((r, j) => (
          <div key={j} style={{ position: 'absolute', left: 1000, top: 220 + j * 230, display: 'flex', gap: 14, ...fadeUp(f, at(scene, 5, 0.3 + j * 0.4)) }}>
            {r.map((k, i) => <div key={i} style={{ width: 84, height: 84, borderRadius: '50%', background: KID[k].c }} />)}
          </div>
        ))}
        <Tag x={1000} y={145} w={672} color={C.muted} start={at(scene, 5, 0.3)} size={44}>read from the left</Tag>
        <Tag x={1000} y={375} w={672} color={C.muted} start={at(scene, 5, 0.7)} size={44}>read from the right</Tag>
        <Tag x={1000} y={600} w={672} color={C.ink} start={at(scene, 6, 0.4)} size={48}>already in the list</Tag>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 330;
  const order = ['A', 'B', 'C', 'D', 'X', 'Y', 'Z'];
  const drop = ease(f, at(scene, 0, 0.55), 16);
  return (
    <>
      {order.map((_, i) => <Spot key={i} i={i} top={T} />)}
      {order.map((k, i) => (
        <Tok key={k} cx={cx7(i)} cy={k === 'D' ? lerp(T - 120, T + 90, drop) : T + 90} k={k} o={k === 'D' ? ease(f, at(scene, 0, 0.5), 8) : ease(f, i * 3, 10)} />
      ))}
      <Pill x={160} y={640} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.2)), fontSize: 44 }}>no two of Ava, Ben, Cal, Dee side by side</Pill>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const VX = (i: number) => 660 + 300 * i; // three kids, four gaps at 510 + 300 k
  const VG = (k: number) => 510 + 300 * k;
  const row = ['A', 'X', 'B', 'Y', 'C', 'Z', 'D'];
  const last = at(scene, 4, 0.0);
  return (
    <>
      {['X', 'Y', 'Z'].map((k, i) => <Tok key={k} cx={VX(i)} cy={LINE_Y} k={k} o={ease(f, 0, 10)} />)}
      <Eq x={160} y={700} start={at(scene, 0, 0.55)} size={56} tex={`3\\cdot2\\cdot1=6`} />
      {[0, 1, 2, 3].map((k) => <Caret key={k} cx={VG(k)} y={300} n={k + 1} start={at(scene, 1, 0.4 + k * 0.12)} />)}
      {(['A', 'B', 'C', 'D'] as const).map((k, i) => {
        const p = ease(f, at(scene, 2, 0.25 + i * 0.12), 14);
        return <Tok key={k} cx={VG(i)} cy={lerp(660, PLACED_Y, p)} k={k} s={110} o={ease(f, at(scene, 2, 0.2 + i * 0.12), 6)} />;
      })}
      {row.map((k, i) => <Tok key={i} cx={520 + 125 * i} cy={620} k={k} s={110} o={ease(f, at(scene, 2, 0.75 + i * 0.03), 8)} />)}
      <Eq x={720} y={700} start={at(scene, 2, 0.85)} size={56} tex={`4\\cdot3\\cdot2\\cdot1=24`} />
      <Eq x={1300} y={700} start={at(scene, 3, 0.45)} size={56} tex={`6\\cdot24=\\,?`} out={last} />
      <Eq x={1300} y={700} start={last + 4} size={56} color={OK} tex={`6\\cdot24=144`} />
      <Answer x={1700} y={500} value="144" start={at(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - ease(f, at(scene, 2, 0.0), 10);
  const into = [0, 2, 4];
  return (
    <>
      <div style={{ opacity: fade }}>
        {['W', 'X', 'Y', 'Z'].map((k, i) => <Tok key={k} cx={kcx(i)} cy={260} k={k} o={ease(f, 0, 10)} />)}
        {[0, 1, 2, 3, 4].map((k) => <Caret key={k} cx={gcx(k)} y={360} start={at(scene, 0, 0.3 + k * 0.08)} />)}
        {(['A', 'B', 'C'] as const).map((k, i) => {
          const p = ease(f, at(scene, 1, 0.2 + i * 0.2), 14);
          return <Tok key={k} cx={gcx(into[i])} cy={lerp(700, 520, p)} k={k} s={120} o={ease(f, at(scene, 1, 0.1 + i * 0.2), 6)} />;
        })}
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Mind the gaps!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Seven kids in a row. How many orders?', 'No two of Ava, Ben and Cal side by side.'),
  'sol1-line': Sol1Line,
  'sol1-place': Sol1Place,
  'sol2-pairs': SolPairs,
  'sol2-bunch': SolBunch,
  traps: Traps,
  variant: Variant,
  try2: makePause('Seven kids in a row. How many orders?', 'No two of Ava, Ben, Cal, Dee side by side.'),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: a row of seven, Ava, Ben and Cal side by side with chat bubbles and a bolt. No numbers, no gaps.
export const Thumb: React.FC = () => {
  const P = 96;
  const top = 330;
  const k = (i: number) => 6 + i * P;
  const cols = [SLATE, KID.A.c, KID.B.c, KID.C.c, SLATE, SLATE, SLATE];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Too', <span style={{ color: C.red }}>chatty!</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        {cols.map((c, i) => (
          <g key={i}>
            <rect x={k(i)} y={top} width={84} height={84} rx={16} fill={GREY} />
            <circle cx={k(i) + 42} cy={top + 42} r={34} fill={c} />
          </g>
        ))}
        {[1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={k(i) + 2} y={top - 130} width={80} height={70} rx={26} fill="#fff" stroke={cols[i]} strokeWidth={8} />
            <circle cx={k(i) + 22} cy={top - 95} r={7} fill={cols[i]} />
            <circle cx={k(i) + 42} cy={top - 95} r={7} fill={cols[i]} />
            <circle cx={k(i) + 62} cy={top - 95} r={7} fill={cols[i]} />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
