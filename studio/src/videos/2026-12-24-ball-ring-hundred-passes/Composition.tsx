import { useCurrentFrame, staticFile } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ball-ring-hundred-passes';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const col = (c: string, t: string) => `{\\color{${c}}${t}}`;

// ---------- ring of kids with a ball ----------

type RingP = {
  cx: number; cy: number; R: number; n?: number;
  pos: number; // ball seat as a real number: 1 = kid 1, 13 = kid 1 again
  op?: number; ballOp?: number; trail?: number; glow?: number;
  q?: number; hl?: number[]; hlColor?: string; quiet?: boolean;
};

export const Ring: React.FC<RingP> = ({ cx, cy, R, n = 12, pos, op = 1, ballOp = 1, trail = 0, glow = 0, q = 0, hl = [], hlColor, quiet = false }) => {
  const f = useCurrentFrame();
  const big = R >= 280;
  const fs = big ? 46 : 40;
  const tr = big ? 42 : 36;
  const rt = R - tr - 14;
  const rb = rt - tr - 38;
  const pulse = 0.55 + 0.45 * Math.sin(f / 6);
  const ang = (k: number) => ((k - 1) * 360) / n;
  const xy = (k: number, r: number) => {
    const a = (ang(k) * Math.PI) / 180;
    return { x: cx + Math.sin(a) * r, y: cy - Math.cos(a) * r };
  };
  const near = (k: number) => {
    const d = (((pos - k) % n) + n) % n;
    return Math.min(d, n - d) < 0.3;
  };
  const b = xy(pos, rb);
  return (
    <div style={{ opacity: op }}>
      <Stage>
        <circle cx={cx} cy={cy} r={R} fill={C.card} stroke={C.line} strokeWidth={12} />
        {glow > 0 && <circle cx={b.x} cy={b.y} r={50} fill="rgba(12,194,129,0.16)" stroke={C.primary} strokeWidth={5} opacity={glow * pulse * ballOp} />}
        {trail > 0 && range(6).map((k) => {
          const p = xy(pos - (k + 1) * trail * 0.5, rb);
          return <circle key={k} cx={p.x} cy={p.y} r={26} fill={C.primary} opacity={ballOp * (0.45 - k * 0.07)} />;
        })}
        <circle cx={b.x} cy={b.y} r={28} fill={C.primary} stroke="#0a9a66" strokeWidth={5} opacity={ballOp} />
        <path d={`M${b.x - 18} ${b.y - 4} Q${b.x} ${b.y - 14} ${b.x + 18} ${b.y - 4}`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={ballOp * 0.8} />
      </Stage>
      {range(n).map((i) => {
        const k = i + 1;
        const p = xy(k, rt);
        const on = !quiet && ballOp > 0.5 && near(k);
        const h = hl.includes(k);
        const bc = h ? (hlColor ?? C.violet) : on ? C.primary : C.line;
        return (
          <div key={k} style={{ position: 'absolute', left: p.x - tr, top: p.y - tr, width: tr * 2, height: tr * 2, borderRadius: '50%', background: C.card, border: `${on || h ? 7 : 4}px solid ${bc}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink }}>
            {k}
          </div>
        );
      })}
      {q > 0 && (
        <div style={{ position: 'absolute', left: cx - 60, top: cy - 60, width: 120, height: 120, borderRadius: '50%', background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: q, transform: `scale(${0.6 + 0.4 * q})` }}>?</div>
      )}
    </div>
  );
};

/** ball seat that hops: each hop is [start frame, seats] */
export const hopPos = (f: number, base: number, hops: [number, number][], dur = 8) => hops.reduce((p, [s, k]) => p + k * ease(f, s, dur), base);

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, color, children, size = 40 }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

const Eq: React.FC<{ x?: number; y: number; start: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x = 900, y, start, tex, size = 56, color = C.ink, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Fade: React.FC<{ op: number; children: React.ReactNode }> = ({ op, children }) => (op <= 0 ? null : <div style={{ opacity: op, position: 'absolute', inset: 0 }}>{children}</div>);

const Dots: React.FC<{ x: number; y: number; n: number; done: number[]; color: string; show: number }> = ({ x, y, n, done, color, show }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, show) }}>
      {range(n).map((i) => {
        const p = ease(f, done[i], 6);
        return (
          <div key={i} style={{ width: 54, height: 54, borderRadius: '50%', border: `5px solid ${color}`, background: `rgba(123,97,255,${0.9 * p})`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 900 }}>
            {p > 0.5 ? i + 1 : ''}
          </div>
        );
      })}
    </div>
  );
};

const PassTag: React.FC<{ t: string; dim?: boolean }> = ({ t, dim }) => (
  <div style={{ background: dim ? C.muted : C.violet, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 48, fontWeight: 900 }}>{t}</div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const hops: [number, number][] = [[at(scene, 0, 0.12), 1], [at(scene, 0, 0.3), 2], [at(scene, 0, 0.48), 3]];
  const tags = ['+1', '+2', '+3'];
  return (
    <>
      <Ring cx={500} cy={470} R={310} pos={hopPos(f, 1, hops, Math.round(L * 0.1))} op={ease(f, 3, 12)} q={ease(f, at(scene, 0, 0.78), 10)} />
      <div style={{ position: 'absolute', left: 1000, top: 190, display: 'flex', gap: 18 }}>
        {tags.map((t, i) => {
          const s = pop(f, hops[i][0]);
          return s > 0 ? (
            <div key={i} style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 28px', fontSize: 56, fontWeight: 900, transform: `scale(${s})` }}>{t}</div>
          ) : null;
        })}
      </div>
      <Text x={1000} y={350} w={860} size={68} weight={900} style={fadeUp(f, at(scene, 0, 0.6))}>Who ends up with the ball?</Text>
    </>
  );
};

const CH = ['1', '5', '10', '11', '12'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => ({ opacity: ease(f, at(scene, i), 10) });
  const hops: [number, number][] = [[at(scene, 2, 0.75), 1], [at(scene, 3, 0.3), 2], [at(scene, 3, 0.72), 3]];
  return (
    <>
      <Ring cx={1430} cy={470} R={300} pos={hopPos(f, 1, hops)} op={ease(f, 3, 12)} q={ease(f, at(scene, 4, 0.6), 10)} />
      <div style={{ position: 'absolute', left: 70, top: 120, width: 980, minHeight: 440, background: C.card, borderRadius: 32, padding: '24px 36px', fontSize: 40, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, at(scene, 1) - 4, 10) }}>
        <span style={s(1)}>12 kids sit in a circle, numbered 1 to 12 in order. </span>
        <span style={s(2)}>Kid <Mark on={at(scene, 2, 0.1)}>1</Mark> holds a ball. On the first pass, it moves 1 seat forward. </span>
        <span style={s(3)}>On the second pass, 2 seats. On the third pass, 3 seats, and so on. </span>
        <span style={s(4)}>Which kid holds the ball after 100 passes?</span>
      </div>
      <div style={{ position: 'absolute', left: 70, top: 590, display: 'flex', gap: 14 }}>
        {['+1', '+2', '+3'].map((t, i) => (
          <div key={t} style={{ ...fadeUp(f, hops[i][0]) }}><PassTag t={t} /></div>
        ))}
        <div style={fadeUp(f, at(scene, 4, 0.3))}><PassTag t="… +100" /></div>
      </div>
      <Choices x={70} y={725} start={(i) => at(scene, 5, 0.25 + i * 0.12)} items={CH.map((c) => <Tex key={c} tex={c} size={56} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lap = ease(f, at(scene, 1, 0.45), Math.round(scene.lines[1].frames * 0.45));
  const bar = (y: number, w: number, label: string, start: number, last = false) => (
    <div style={{ position: 'absolute', left: 900, top: y, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, start) }}>
      <div style={{ width: w, height: 40, borderRadius: 12, background: last ? C.amber : C.violet }} />
      <div style={{ fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', color: C.ink }}>{label}</div>
    </div>
  );
  return (
    <>
      <Ring cx={450} cy={470} R={300} pos={1 + 12 * lap} trail={lap > 0 && lap < 1 ? 1.4 : 0} />
      {bar(150, 60, 'pass 1: 1 seat', at(scene, 0, 0.1))}
      {bar(225, 120, 'pass 2: 2 seats', at(scene, 0, 0.22))}
      {bar(300, 180, 'pass 3: 3 seats', at(scene, 0, 0.34))}
      <Eq x={900} y={360} start={at(scene, 0, 0.5)} size={56} tex={'\\vdots'} />
      {bar(490, 520, 'pass 100: 100 seats', at(scene, 0, 0.62), true)}
      <Tag x={900} y={600} start={at(scene, 1, 0.5)} color={C.primary} size={46}>12 seats = 1 lap</Tag>
    </>
  );
};

const PAUSE_TEXT = (
  <>12 kids sit in a circle, numbered 1 to 12. Kid 1 holds a ball. It moves 1 seat, then 2 seats, then 3 seats, and so on. Which kid holds it after 100 passes?</>
);
const PAUSE_TEXT2 = (
  <>8 kids sit in a circle, numbered 1 to 8. Kid 1 holds a ball. It moves 1 seat, then 2 seats, then 3 seats, and so on. Which kid holds it after 50 passes?</>
);

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Ring cx={330} cy={470} R={250} pos={1} />
      <div style={{ position: 'absolute', left: 660, top: 150, width: 720, background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>{PAUSE_TEXT}</div>
      <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipY = 470;
  const items = ['1', '2', '3', '⋯', '98', '99', '100'];
  const cx = (i: number) => 220 + i * 240;
  const arcAt = (k: number) => (k === 0 ? at(scene, 2, 0.3) : at(scene, 2, 0.62));
  const arcAt3 = at(scene, 2, 0.85);
  const colors = [C.violet, C.primary, C.blue];
  return (
    <>
      <Tag x={90} y={140} start={at(scene, 0, 0.5)} color={C.primary} size={44}>add up all the moves</Tag>
      <Eq x={900} y={132} start={at(scene, 1, 0.5)} tex={'1 + 2 + 3 + \\cdots + 100'} />
      <Stage>
        {range(3).map((k) => {
          const x1 = cx(k);
          const x2 = cx(6 - k);
          const span = x2 - x1;
          const p = ease(f, k === 2 ? arcAt3 : arcAt(k), 16);
          const len = span * 1.2;
          return <path key={k} d={`M${x1} ${chipY - 4} Q${(x1 + x2) / 2} ${chipY - 4 - span * 0.27} ${x2} ${chipY - 4}`} fill="none" stroke={colors[k]} strokeWidth={7} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={p > 0 ? 1 : 0} />;
        })}
      </Stage>
      {items.map((t, i) => {
        const pk = i === 3 ? -1 : i < 3 ? i : 6 - i;
        const hl = pk < 0 ? 0 : ease(f, pk === 2 ? arcAt3 : arcAt(pk), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: cx(i) - 60, top: chipY, width: 120, height: 84, borderRadius: 18, background: C.card, border: `4px solid ${hl > 0.5 ? colors[pk] : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.15 + i * 0.07), 8) }}>
            {t}
          </div>
        );
      })}
      <Eq x={90} y={600} start={at(scene, 2, 0.34)} tex={col(C.violet, '1 + 100 = 101')} />
      <Eq x={640} y={600} start={at(scene, 2, 0.66)} tex={col(C.primary, '2 + 99 = 101')} />
      <Eq x={1190} y={600} start={at(scene, 2, 0.88)} tex={col(C.blue, '3 + 98 = 101') + '\\ \\cdots'} />
      <Eq x={90} y={715} start={at(scene, 3, 0.1)} size={60} tex={'100 \\text{ numbers} = 50 \\text{ pairs}'} />
      <Eq x={1090} y={715} start={at(scene, 3, 0.6)} size={60} tex={'50 \\times 101 = 5050'} />
    </>
  );
};

const Turns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spinStart = at(scene, 0, 0.12);
  const sp = ease(f, spinStart, Math.round(scene.lines[0].frames * 0.8));
  const spun = f >= spinStart;
  const stepStarts = range(10).map((i) => at(scene, 2, 0.1 + i * 0.08));
  const pos = 1 + 12 * 8 * sp + range(10).reduce((a, i) => a + ease(f, stepStarts[i], 6), 0);
  const count = Math.min(420, Math.floor(420 * sp + 0.001));
  const done = at(scene, 3, 0.8);
  const qOut = 1 - ease(f, at(scene, 1, 0.2), 8);
  return (
    <>
      <Ring cx={430} cy={470} R={300} pos={pos} trail={spun && sp > 0.02 && sp < 0.98 ? 2.4 : 0} glow={ease(f, at(scene, 3, 0), 6) > 0 ? 0 : 1} quiet={f < at(scene, 3, 0)} />
      <Eq y={140} start={at(scene, 0, 0.55)} tex={'420 \\times 12 = 5040'} />
      <Eq y={230} start={at(scene, 0, 0.8)} tex={'5050 - 5040 = ?'} style={{ opacity: ease(f, at(scene, 0, 0.8), 10) * qOut }} />
      <Eq y={230} start={at(scene, 1, 0.3)} tex={'5050 - 5040 = ' + col(C.amber, '10')} />
      {spun && (
        <div style={{ position: 'absolute', left: 900, top: 330, whiteSpace: 'nowrap', lineHeight: 1.15, opacity: ease(f, spinStart, 6) * (1 - ease(f, at(scene, 1, 0.1), 8)) }}>
          <span style={{ display: 'inline-block', width: 260, fontSize: 100, fontWeight: 900, color: C.violet }}>×{count}</span>
          <span style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>laps</span>
        </div>
      )}
      <Tag x={1000} y={345} start={at(scene, 1, 0.6)} color={C.primary} size={44}>back at kid 1</Tag>
      <Tag x={900} y={450} start={at(scene, 1, 0.3)} color={C.amber} size={46}>10 leftover seats</Tag>
      <Dots x={900} y={560} n={10} done={stepStarts} color={C.violet} show={at(scene, 2, 0.05)} />
      <Eq y={680} start={at(scene, 3, 0.1)} size={60} tex={'1 + 10 = ' + col(C.green, '11')} />
      <Answer x={1700} y={600} value="11" start={done} chime={CHIME} />
      <Confetti x={1700} y={600} start={done} seed={5} />
      <Pill x={1590} y={740} color={C.green} style={{ ...fadeUp(f, done + 4), fontSize: 46 }}>Choice D</Pill>
    </>
  );
};

const Throw: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hops: [number, number][] = [[at(scene, 3, 0.35), 6], [at(scene, 3, 0.78), 6], [at(scene, 5, 0.3), 1], [at(scene, 5, 0.45), 2], [at(scene, 5, 0.6), 3], [at(scene, 5, 0.75), 4]];
  const A = 1 - ease(f, at(scene, 3, 0.05), 8);
  const B = 1 - ease(f, at(scene, 5, 0.05), 8);
  const fx = (start: number, w = 1) => ({ opacity: ease(f, start, 12) * w });
  return (
    <>
      <Ring cx={380} cy={470} R={290} pos={hopPos(f, 1, hops, 10)} />
      <Tag x={760} y={110} start={at(scene, 0, 0.3)} color={C.primary} size={44}>throw away whole laps as you go</Tag>
      <Eq x={760} y={200} size={52} start={at(scene, 1, 0.3)} tex={'1 + 2 + \\cdots + 12 = 78'} style={fx(at(scene, 1, 0.3), A)} />
      <Eq x={760} y={290} size={52} start={at(scene, 1, 0.72)} tex={'78 = 6 \\times 12 + 6'} style={fx(at(scene, 1, 0.72), A)} />
      <Eq x={760} y={400} size={50} start={at(scene, 2, 0.35)} tex={'13 = 12 + 1,\\ \\ 14 = 12 + 2,\\ \\ldots'} style={fx(at(scene, 2, 0.35), A)} />
      <Eq x={760} y={200} size={52} start={at(scene, 3, 0.2)} tex={'12 \\text{ passes}: +6 \\text{ seats}'} style={fx(at(scene, 3, 0.2), B)} />
      <Eq x={760} y={290} size={52} start={at(scene, 3, 0.65)} tex={'24 \\text{ passes}: +12 \\text{ seats}'} style={fx(at(scene, 3, 0.65), B)} />
      <Eq x={760} y={400} size={52} start={at(scene, 4, 0.4)} tex={'96 = 4 \\times 24'} style={fx(at(scene, 4, 0.4), B)} />
      <Tag x={760} y={200} start={at(scene, 5, 0.1)} color={C.violet} size={44}>passes 97 to 100</Tag>
      <Eq x={760} y={300} size={56} start={at(scene, 5, 0.55)} tex={'1 + 2 + 3 + 4 = 10'} />
      <Eq x={760} y={400} size={56} start={at(scene, 6, 0.4)} tex={'1 + 10 = ' + col(C.green, '11')} />
      <Tag x={760} y={560} start={at(scene, 7, 0.45)} color={C.primary} size={46}>no big sums needed</Tag>
    </>
  );
};

type Row = { letter: string; val: string; l1: string; sub?: string; ok: boolean; start: number };

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e3 = ease(f, at(scene, 3, 0.5), 30);
  const r = ease(f, at(scene, 4, 0.05), 10);
  const pos = 1 + 4 * e3 * (1 - r) + r + 10 * ease(f, at(scene, 4, 0.3), 40);
  const RX = 700;
  const RW = 1180;
  const RH = 134;
  const RY = 118;
  const sub3 = f >= at(scene, 3, 0.2);
  const rows: Row[] = [
    { letter: 'A', val: '1', l1: 'full laps only?', sub: '5050 \\div 12 \\text{ is not whole}', ok: false, start: at(scene, 1, 0.3) },
    { letter: 'B', val: '5', l1: 'seats, not passes', sub: sub3 ? '1 + 4 = 5' : '100 = 8 \\times 12 + 4', ok: false, start: at(scene, 2, 0.3) },
    { letter: 'C', val: '10', l1: 'the leftover itself', sub: '\\text{count on from kid } 1', ok: false, start: at(scene, 0, 0.35) },
    { letter: 'D', val: '11', l1: 'start at kid 1, add 10', sub: '1 + 10 = 11', ok: true, start: at(scene, 4, 0.85) },
    { letter: 'E', val: '12', l1: 'counted from kid 2', sub: '2 + 10 = 12', ok: false, start: at(scene, 4, 0.25) },
  ];
  return (
    <>
      <Ring cx={330} cy={430} R={285} pos={pos} />
      <Tag x={110} y={735} start={at(scene, 0, 0.5)} color={C.amber} size={44}>10 left over</Tag>
      {rows.map((r2, i) => {
        const p = ease(f, r2.start, 12);
        const color = r2.ok ? C.green : C.red;
        return (
          <div key={r2.letter} style={{ position: 'absolute', left: RX, top: RY + i * (RH + 6), width: RW, height: RH, borderRadius: 22, background: C.card, borderLeft: `12px solid ${p > 0 ? color : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', opacity: 0.55 + 0.45 * p }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, width: 40 }}>{r2.letter}</div>
            <div style={{ width: 110, textAlign: 'center' }}><Tex tex={r2.val} size={64} color={p > 0 ? color : C.ink} /></div>
            <div style={{ opacity: p, fontSize: 44, fontWeight: 800, lineHeight: 1.15, color: p > 0 ? color : C.ink }}>
              {r2.l1}
              <div><Tex tex={r2.sub ?? ''} size={44} color={C.ink} /></div>
            </div>
            {r2.ok && <div style={{ marginLeft: 'auto', fontSize: 60, color: C.green, fontWeight: 900, opacity: p }}>✓</div>}
            {!r2.ok && p > 0.5 && <div style={{ marginLeft: 'auto', fontSize: 56, color: C.red, fontWeight: 900, opacity: p }}>✗</div>}
          </div>
        );
      })}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => ({ opacity: ease(f, at(scene, i), 10) });
  const hops: [number, number][] = [[at(scene, 1, 0.4), 1], [at(scene, 1, 0.58), 2], [at(scene, 1, 0.76), 3]];
  return (
    <>
      <Ring cx={450} cy={470} R={300} n={8} pos={hopPos(f, 1, hops)} q={ease(f, at(scene, 2, 0.6), 10)} />
      <Pill x={900} y={140} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 40 }}>Your turn</Pill>
      <div style={{ position: 'absolute', left: 900, top: 230, width: 940, minHeight: 300, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 42, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, at(scene, 0) - 4, 10) }}>
        <span style={s(0)}>Now <Mark on={at(scene, 0, 0.3)}>8</Mark> kids sit in a circle, numbered 1 to 8. Kid 1 starts with the ball. </span>
        <span style={s(1)}>The passes grow the same way: 1 seat, 2 seats, 3 seats, and so on. </span>
        <span style={s(2)}>Which kid holds the ball after 50 passes?</span>
      </div>
      <div style={{ position: 'absolute', left: 900, top: 620, display: 'flex', gap: 14 }}>
        {['+1', '+2', '+3', '… +50'].map((t, i) => (
          <div key={t} style={fadeUp(f, at(scene, 1, 0.4 + i * 0.12))}><PassTag t={t} dim={i === 3} /></div>
        ))}
      </div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Ring cx={330} cy={470} R={250} n={8} pos={1} />
      <div style={{ position: 'absolute', left: 660, top: 150, width: 720, background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>{PAUSE_TEXT2}</div>
      <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stepStarts = [0.45, 0.62, 0.79].map((t) => at(scene, 3, t));
  const pos = hopPos(f, 1, stepStarts.map((s) => [s, 1] as [number, number]), 7);
  const done = at(scene, 4, 0.82);
  const qOut = 1 - ease(f, at(scene, 3, 0.1), 8);
  return (
    <>
      <Ring cx={430} cy={470} R={300} n={8} pos={pos} quiet={f < at(scene, 4, 0)} />
      <Eq y={130} start={at(scene, 0, 0.5)} tex={'1 + 50 = 51'} />
      <Tag x={1330} y={136} start={at(scene, 0, 0.85)} color={C.violet} size={44}>25 pairs</Tag>
      <Eq y={225} start={at(scene, 1, 0.5)} tex={'25 \\times 51 = 1275'} />
      <Eq y={320} start={at(scene, 2, 0.4)} tex={'159 \\times 8 = 1272'} />
      <Eq y={410} start={at(scene, 2, 0.8)} tex={'1275 - 1272 = ?'} style={{ opacity: ease(f, at(scene, 2, 0.8), 10) * qOut }} />
      <Eq y={410} start={at(scene, 3, 0.1)} tex={'1275 - 1272 = ' + col(C.amber, '3')} />
      <Tag x={900} y={510} start={at(scene, 3, 0.15)} color={C.amber} size={46}>3 leftover seats</Tag>
      <Dots x={900} y={605} n={3} done={stepStarts} color={C.violet} show={at(scene, 3, 0.25)} />
      <Eq y={700} start={at(scene, 4, 0.2)} size={60} tex={'1 + 3 = ' + col(C.green, '4')} />
      <Answer x={1710} y={600} value="4" start={done} chime={CHIME} />
      <Confetti x={1710} y={600} start={done} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2), 0, 12);
  const turn = ease(f, at(scene, 1, 0.1), 40);
  const stepRow = (y: number, n: string, text: string, start: number, color: string) => (
    <div style={{ position: 'absolute', left: 900, top: y, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, start) }}>
      <div style={{ width: 76, height: 76, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
      <div style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
  return (
    <>
      <Fade op={out}>
        <Ring cx={430} cy={470} R={290} pos={1 + 12 * turn} trail={turn > 0 && turn < 1 ? 1.2 : 0} op={ease(f, 4, 10)} />
        <Text x={900} y={150} w={900} size={60} weight={900} color={C.primary} style={fadeUp(f, at(scene, 0, 0.3))}>The big idea</Text>
        {stepRow(270, '1', 'add up all the moves', at(scene, 0, 0.45), C.violet)}
        {stepRow(390, '2', 'take out the whole laps', at(scene, 0, 0.65), C.violet)}
        {stepRow(510, '3', 'keep the remainder', at(scene, 0, 0.85), C.violet)}
        {stepRow(630, '4', 'count from the start', at(scene, 1, 0.3), C.primary)}
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  total: Total,
  turns: Turns,
  throw: Throw,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the ring of 12 kids with the ball in the middle, no answer.
// The ring is laid out for the 1920×1080 frame and scaled to the 1280×720 thumbnail.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where does', <span style={{ color: C.red }}>it stop?</span>]}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.6667)', transformOrigin: '0 0' }}>
      <Ring cx={1390} cy={540} R={420} pos={1} ballOp={0} />
      <div style={{ position: 'absolute', left: 1390 - 75, top: 540 - 75, width: 150, height: 150, borderRadius: '50%', background: C.primary, border: '8px solid #0a9a66', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900 }}>100</div>
    </div>
  </ThumbFrame>
);
