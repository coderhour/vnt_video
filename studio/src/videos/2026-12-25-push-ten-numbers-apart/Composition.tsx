import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-push-ten-numbers-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const ORG = C.amber;
const CH = ['26', '27', '30', '34', '90'];

// ---------- number line ----------
type LP = { x0: number; k: number; y: number };
const X = (l: LP, v: number) => l.x0 + l.k * v;
const DY = (l: LP, s: number) => l.y - 40 - 62 * s; // centre of the s-th dot stacked at one value
const LA: LP = { x0: 660, k: 300, y: 620 }; // brief: value v at x = 660 + 300 v

/** Keyframes [frame, value], eased between them. */
const kf = (f: number, keys: [number, number][]) =>
  interpolate(f, keys.map((q) => q[0]), keys.map((q) => q[1]), { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });
const seg = (f: number, list: [number, string][]) => list.filter((q) => f >= q[0]).map((q) => q[1]).join('');
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

const NumLine: React.FC<{ l: LP; lo: number; hi: number; ticks?: number[]; labels?: string[]; o?: number; halo?: number; ends?: boolean; size?: number }> = ({ l, lo, hi, ticks = [], labels, o = 1, halo = 0, ends = true, size = 48 }) => (
  <g opacity={o}>
    <line x1={X(l, lo)} x2={X(l, hi)} y1={l.y} y2={l.y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
    {ends && [lo, hi].map((v) => <line key={v} x1={X(l, v)} x2={X(l, v)} y1={l.y - 34} y2={l.y + 34} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />)}
    {ticks.map((v, i) => (
      <g key={v}>
        {v !== lo && v !== hi && <line x1={X(l, v)} x2={X(l, v)} y1={l.y - 14} y2={l.y + 14} stroke={C.ink} strokeWidth={5} />}
        <text x={X(l, v)} y={l.y + 84} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={size} textAnchor="middle">
          {labels ? labels[i] : String(v).replace('-', '−')}
        </text>
      </g>
    ))}
    {halo > 0 && [lo, hi].map((v) => <circle key={v} cx={X(l, v)} cy={l.y} r={30 + 22 * halo} fill="none" stroke={VIO} strokeWidth={8} opacity={1 - 0.3 * halo} />)}
  </g>
);

const Dot: React.FC<{ cx: number; cy: number; color: string; o?: number; r?: number }> = ({ cx, cy, color, o = 1, r = 28 }) =>
  o <= 0 ? null : <circle cx={cx} cy={cy} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;

const Arrow: React.FC<{ x1: number; x2: number; y: number; o: number; color?: string }> = ({ x1, x2, y, o, color = ORG }) => {
  if (o <= 0 || Math.abs(x2 - x1) < 6) return null;
  const d = Math.sign(x2 - x1);
  return (
    <g opacity={o} stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x1} y1={y} x2={x2 - d * 6} y2={y} />
      <path d={`M ${x2 - d * 30} ${y - 22} L ${x2} ${y} L ${x2 - d * 30} ${y + 22}`} />
    </g>
  );
};

const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
      {text}
    </text>
  );

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 100, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0 || !tex) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number }> = ({ x, y, w, h, start, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) * o }} />;
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number }> = ({ x, y, ok, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** A small coloured chip. */
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; fill?: string; w?: number; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color = VIO, fill = C.card, w, size = 44, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: fill, border: `5px solid ${color}`, color, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, ...s, opacity: o }}>
      {children}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; marks?: [number, number, number] }> = ({ x = 100, y = 150, w = 1700, size = 50, marks = [99999, 99999, 99999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 50px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Each of ten real numbers is <Mark on={marks[0]}>at least <Tex tex="-1" size={size + 2} /> and at most <Tex tex="3" size={size + 2} /></Mark>, and the ten numbers <Mark on={marks[1]}>add up to <Tex tex="0" size={size + 2} /></Mark>. What is the{' '}
      <Mark on={marks[2]}>largest possible value of the sum of their squares</Mark>?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlStart?: number }> = ({ x, y, start, hl = -1, hlStart = 0 }) => {
  const f = useCurrentFrame();
  const h = ease(f, hlStart, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: i === hl && h > 0 ? C.green : C.card, color: i === hl && h > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: i === hl && h > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** label + maths readout */
const Read: React.FC<{ x: number; y: number; label: string; tex: string; start: number; zoom?: number }> = ({ x, y, label, tex, start, zoom = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if (!tex || (s.opacity as number) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', transformOrigin: 'left center', ...s, transform: `${s.transform} scale(${zoom})` }}>
      <div style={{ width: 230, fontSize: 40, fontWeight: 800, color: C.muted }}>{label}</div>
      <Tex tex={tex} size={56} />
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top: LP = { x0: 500, k: 200, y: 330 };
  const bot: LP = { x0: 500, k: 200, y: 640 };
  const o = ease(f, 0, 12);
  const zoom = 1 + 0.14 * pulse(f, at(scene, 1, 0.78), at(scene, 1, 0.95));
  return (
    <>
      <Stage>
        <NumLine l={top} lo={-1} hi={3} ticks={[-1, 0, 1, 2, 3]} o={o} />
        <NumLine l={bot} lo={-1} hi={3} ticks={[-1, 0, 1, 2, 3]} o={o} />
        <Dot cx={X(top, 1)} cy={DY(top, 0)} color={VIO} o={o} />
        <Dot cx={X(top, 1)} cy={DY(top, 1)} color={VIO} o={o} />
        <Dot cx={X(bot, 3)} cy={DY(bot, 0)} color={GREEN} o={o} />
        <Dot cx={X(bot, -1)} cy={DY(bot, 0)} color={GREEN} o={o} />
      </Stage>
      <Eq x={1250} y={170} start={at(scene, 0, 0.35)} tex="1 + 1 = 2" />
      <Eq x={1250} y={470} start={at(scene, 0, 0.75)} tex="3 + (-1) = 2" />
      <Eq x={1250} y={260} start={at(scene, 1, 0.1)} tex="1^2 + 1^2 = 2" color={VIO} />
      <div style={{ position: 'absolute', left: 1250, top: 560, transformOrigin: 'left center', transform: `scale(${zoom})` }}>
        <Eq x={0} y={0} start={at(scene, 1, 0.45)} tex={seg(f, [[0, '3^2 + (-1)^2 = '], [at(scene, 1, 0.78), '10']])} color={VIO} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l: LP = { x0: 960, k: 150, y: 720 };
  const halo = pulse(f, at(scene, 0, 0.55), at(scene, 0, 0.95));
  return (
    <>
      <QCard marks={[at(scene, 0, 0.45), at(scene, 1, 0.3), at(scene, 2, 0.3)]} />
      <ChoiceRow x={100} y={520} start={() => 0} />
      <Stage>
        <NumLine l={l} lo={-1} hi={3} ticks={[-1, 3]} halo={halo} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const halo = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.95));
  const half = ease(f, at(scene, 1, 0.2), 10);
  const rep = ease(f, at(scene, 1, 0.65), 10);
  return (
    <>
      <Stage>
        <NumLine l={LA} lo={-1} hi={3} ticks={[-1, 0, 1, 2, 3]} halo={halo} />
        <Dot cx={X(LA, 0.5)} cy={DY(LA, 0)} color={VIO} o={half} />
        <Dot cx={X(LA, 0)} cy={DY(LA, 0)} color={VIO} o={rep} />
        <Dot cx={X(LA, 0)} cy={DY(LA, 1)} color={VIO} o={rep} />
      </Stage>
      <div style={{ position: 'absolute', left: X(LA, 0.5) - 60, top: 370, width: 120, display: 'flex', justifyContent: 'center', opacity: half }}>
        <Tex tex="\dfrac{1}{2}" size={64} color={VIO} />
      </div>
      <Chip x={1050} y={105} start={at(scene, 0, 0.3)}>−1 ≤ each ≤ 3</Chip>
      <Chip x={1050} y={200} start={at(scene, 2, 0.1)} color={GREEN}>sum = 0</Chip>
      <Chip x={1050} y={295} start={at(scene, 2, 0.5)} color={C.blue}>squares: as big as possible</Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={160} w={1060} size={42} />
    <Countdown scene={scene} seconds={5} x={1540} y={500} tick={TICK} />
  </>
);

const Push: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m1 = at(scene, 2, 0.3);
  const m2 = at(scene, 4, 0.12);
  const A = kf(f, [[0, 1], [m1, 1], [m1 + 22, 2], [m2, 2], [m2 + 22, 3]]);
  const B = kf(f, [[0, 1], [m1, 1], [m1 + 22, 0], [m2, 0], [m2 + 22, -1]]);
  const sB = kf(f, [[0, 1], [m1, 1], [m1 + 22, 0]]);
  const o = ease(f, at(scene, 0, 0.45), 10);
  const landed1 = f >= m1 + 22;
  const landed2 = f >= m2 + 22;
  const sum = landed2 ? '3 + (-1) = 2' : landed1 ? '2 + 0 = 2' : '1 + 1 = 2';
  const sq = landed2
    ? seg(f, [[m2 + 22, '3^2 + (-1)^2'], [at(scene, 4, 0.6), ' = 9 + 1 = 10']])
    : landed1
      ? seg(f, [[m1 + 22, '2^2 + 0^2'], [at(scene, 3, 0.6), ' = 4 + 0 = 4']])
      : seg(f, [[at(scene, 1, 0.5), '1^2 + 1^2'], [at(scene, 1, 0.8), ' = 1 + 1 = 2']]);
  const zoom = 1 + 0.12 * pulse(f, at(scene, 4, 0.62), at(scene, 4, 0.9));
  const a1 = pulse(f, m1 - 4, m1 + 36);
  const a2 = pulse(f, m2 - 4, m2 + 36);
  return (
    <>
      <Stage>
        <NumLine l={LA} lo={-1} hi={3} ticks={[-1, 0, 1, 2, 3]} />
        <Arrow x1={X(LA, 1)} x2={X(LA, 2)} y={470} o={a1} />
        <Arrow x1={X(LA, 1)} x2={X(LA, 0)} y={470} o={a1} />
        <Arrow x1={X(LA, 2)} x2={X(LA, 3)} y={470} o={a2} />
        <Arrow x1={X(LA, 0)} x2={X(LA, -1)} y={470} o={a2} />
        <Dot cx={X(LA, B)} cy={DY(LA, sB)} color={landed2 ? GREEN : VIO} o={o} />
        <Dot cx={X(LA, A)} cy={DY(LA, 0)} color={landed2 ? GREEN : VIO} o={o} />
      </Stage>
      <Read x={300} y={150} label="sum" tex={sum} start={at(scene, 1, 0.2)} />
      <Read x={300} y={250} label="squares" tex={sq} start={at(scene, 1, 0.5)} zoom={zoom} />
    </>
  );
};

const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l: LP = { x0: 960, k: 300, y: 740 };
  const mv = at(scene, 1, 0.3);
  const a = kf(f, [[0, 0.5], [mv, 0.5], [mv + 24, 1.5]]);
  const b = kf(f, [[0, -0.5], [mv, -0.5], [mv + 24, -1.5]]);
  const o = ease(f, 6, 10);
  const ar = ease(f, at(scene, 1, 0.12), 10);
  return (
    <>
      <Stage>
        <NumLine l={l} lo={-2} hi={2} ends={false} />
        <Arrow x1={X(l, 0.5)} x2={X(l, 1.5)} y={650} o={ar} />
        <Arrow x1={X(l, -0.5)} x2={X(l, -1.5)} y={650} o={ar} />
        <Dot cx={X(l, -0.5)} cy={DY(l, 0)} color={VIO} o={0.3 * o} />
        <Dot cx={X(l, 0.5)} cy={DY(l, 0)} color={GREEN} o={0.3 * o} />
        <Dot cx={X(l, b)} cy={DY(l, 0)} color={VIO} o={o} />
        <Dot cx={X(l, a)} cy={DY(l, 0)} color={GREEN} o={o} />
        <Lbl x={X(l, -0.5)} y={810} text="b" color={VIO} o={o} size={52} />
        <Lbl x={X(l, 0.5)} y={810} text="a" color={GREEN} o={o} size={52} />
      </Stage>
      <div style={{ position: 'absolute', left: X(l, 1.5) - 110, top: 538, width: 220, textAlign: 'center', opacity: ease(f, at(scene, 1, 0.3), 10) }}>
        <Tex tex="a + d" size={52} />
      </div>
      <div style={{ position: 'absolute', left: X(l, -1.5) - 110, top: 538, width: 220, textAlign: 'center', opacity: ease(f, at(scene, 1, 0.3), 10) }}>
        <Tex tex="b - d" size={52} />
      </div>
      <Text x={1250} y={120} w={600} size={50} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.55))}>
        b is not above a
      </Text>
      <Eq y={120} start={at(scene, 1, 0.55)} size={54} tex="(a + d) + (b - d) = a + b" />
      <Eq y={205} start={at(scene, 2, 0.1)} size={52} tex="(a + d)^2 + (b - d)^2" />
      <Eq y={275} start={at(scene, 2, 0.35)} size={52} tex="= a^2 + 2ad + d^2 + b^2 - 2bd + d^2" />
      <Eq y={345} start={at(scene, 2, 0.65)} size={52} tex="= a^2 + b^2 + 2d(a - b) + 2d^2" />
      <Eq y={420} start={at(scene, 3, 0.1)} size={48} color={C.green} tex="2d(a - b) \ge 0 \text{ because } a \ge b" />
      <Eq y={485} start={at(scene, 3, 0.35)} size={48} color={C.green} tex="2d^2 > 0" />
      <Pill x={1100} y={350} color={VIO} style={{ ...fadeUp(f, at(scene, 3, 0.6)), fontSize: 46 }}>
        always grows
      </Pill>
    </>
  );
};

const Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = at(scene, 0, 0.25);
  const e2 = at(scene, 2, 0.08);
  const e3 = at(scene, 2, 0.52);
  const D = 24;
  // practice set 2, 1, 0, 0: [value keys, stack keys, green-from frame]
  const d1 = { v: kf(f, [[0, 2], [e1, 2], [e1 + D, 3]]), s: 0, g: at(scene, 1, 0.1) };
  const d2 = { v: kf(f, [[0, 1], [e1, 1], [e1 + D, 0], [e3, 0], [e3 + D, -1]]), s: kf(f, [[0, 0], [e1, 0], [e1 + D, 2], [e2, 2], [e2 + D, 0], [e3, 0], [e3 + D, 1]]), g: e3 + D };
  const d3 = { v: kf(f, [[0, 0], [e2, 0], [e2 + D, 1], [e3, 1], [e3 + D, 2]]), s: 0, g: 1e9 };
  const d4 = { v: kf(f, [[0, 0], [e2, 0], [e2 + D, -1]]), s: kf(f, [[0, 1], [e2, 1], [e2 + D, 0]]), g: e2 + D };
  const ds = [d2, d4, d1, d3];
  const inside = seg(f, [[0, 'inside: 4'], [at(scene, 1, 0.3), ' → 3'], [e2 + D, ' → 2'], [e3 + D, ' → 1']]);
  const o = ease(f, 4, 10);
  return (
    <>
      <Stage>
        <NumLine l={LA} lo={-1} hi={3} ticks={[-1, 0, 1, 2, 3]} />
        {ds.map((d, i) => <Dot key={i} cx={X(LA, d.v)} cy={DY(LA, d.s)} color={f >= d.g ? GREEN : VIO} o={o} />)}
      </Stage>
      <Chip x={100} y={140} start={4} color={C.muted}>practice: four numbers</Chip>
      <Eq x={100} y={235} start={at(scene, 0, 0.1)} tex="2 + 1 + 0 + 0 = 3" size={54} />
      <Text x={1000} y={140} w={800} size={52} weight={900} color={VIO} style={fadeUp(f, at(scene, 1, 0.15))}>
        {inside}
      </Text>
      <Chip x={1522} y={462} start={at(scene, 3, 0.1)} color={GREEN} size={50}>3</Chip>
      <Chip x={305} y={345} start={at(scene, 3, 0.1)} color={GREEN} size={50}>−1</Chip>
      <Chip x={800} y={330} start={at(scene, 3, 0.4)} color={VIO}>at most one inside</Chip>
      <Text x={800} y={420} w={700} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 3, 0.7))}>
        same for ten numbers
      </Text>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = [100, 290, 590, 950]; // table columns
  const rows = [
    { y: 400, th: '1', ng: '8', make: '3 - 8 = -5', t: 't = 5', ok: false, tag: 'too high', line: 1, cue: [0.5, 0.73, 0.94] },
    { y: 495, th: '2', ng: '7', make: '6 - 7 = -1', t: 't = 1', ok: true, tag: 'fits!', line: 3, cue: [0.47, 0.72, 0.93] },
    { y: 590, th: '3', ng: '6', make: '9 - 6 = 3', t: 't = -3', ok: false, tag: 'too low', line: 2, cue: [0.44, 0.65, 0.92] },
  ];
  const hd = ease(f, at(scene, 1, 0), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, display: 'flex', gap: 14 }}>
        {range(10).map((i) => (
          <div key={i} style={{ ...fadeUp(f, 4 + i * 2, 8), width: 150, boxSizing: 'border-box', textAlign: 'center', borderRadius: 18, padding: '8px 0', fontSize: 38, fontWeight: 800, background: i === 9 ? VIO : C.line, color: i === 9 ? '#fff' : C.ink }}>
            {i === 9 ? 't' : '3 or −1'}
          </div>
        ))}
      </div>
      <Text x={100} y={225} w={1500} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.6))}>
        the ten numbers add to 0, and −1 ≤ t ≤ 3
      </Text>
      {['threes', 'negative ones', 'they make', 't'].map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: cx[i], top: 325, fontSize: 38, fontWeight: 800, color: C.muted, opacity: hd }}>{h}</div>
      ))}
      {rows.map((r) => {
        const s = at(scene, r.line, 0.12);
        const c = r.ok ? C.green : C.red;
        return (
          <div key={r.th}>
            <Eq x={cx[0] + 30} y={r.y} start={s} size={54} tex={r.th} />
            <Eq x={cx[1] + 50} y={r.y} start={s} size={54} tex={r.ng} />
            <Eq x={cx[2]} y={r.y} start={at(scene, r.line, r.cue[0])} size={54} tex={r.make} />
            <Eq x={cx[3]} y={r.y} start={at(scene, r.line, r.cue[1])} size={54} tex={r.t} color={r.ok ? C.green : C.ink} />
            <Pill x={cx[3] + 332} y={r.y + 2} color={c} style={{ ...fadeUp(f, at(scene, r.line, r.cue[2])), fontSize: 36, padding: '6px 22px' }}>{r.tag}</Pill>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 1490, top: 325, fontSize: 38, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 4, 0.55), 10) }}>threes</div>
      {[0, 1].map((i) => {
        const y = 400 + 100 * i;
        const t = at(scene, 4, 0.55 + 0.15 * i);
        return (
          <div key={i} style={{ position: 'absolute', left: 1490, top: y, whiteSpace: 'nowrap', opacity: ease(f, t, 10) }}>
            <Tex tex={i === 0 ? '0\\text{: } t = 9' : '4\\text{: } t = -7'} size={48} color={C.red} />
          </div>
        );
      })}
      <Text x={1490} y={600} w={400} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 4, 0.35))}>
        swap a −1<br />for a 3: +4,<br />so t drops 4
      </Text>
      <svg width={120} height={260} viewBox="0 0 120 260" style={{ position: 'absolute', left: 1140, top: 395, opacity: ease(f, at(scene, 4, 0.2), 10) }}>
        <g stroke={ORG} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 30 45 L 30 115 M 14 98 L 30 118 L 46 98" />
          <path d="M 30 150 L 30 220 M 14 203 L 30 223 L 46 203" />
        </g>
        <text x={60} y={90} fill={ORG} fontFamily={NUNITO} fontWeight={900} fontSize={48}>−4</text>
        <text x={60} y={195} fill={ORG} fontFamily={NUNITO} fontWeight={900} fontSize={48}>−4</text>
      </svg>
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots: { v: number; s: number; g: boolean }[] = [
    ...range(7).map((s) => ({ v: -1, s, g: true })),
    { v: 1, s: 0, g: false },
    { v: 3, s: 0, g: true },
    { v: 3, s: 1, g: true },
  ];
  const end = at(scene, 1, 1);
  return (
    <>
      <ChoiceRow x={650} y={40} start={() => 0} hl={0} hlStart={end} />
      <Stage>
        <NumLine l={LA} lo={-1} hi={3} ticks={[-1, 0, 1, 2, 3]} />
        {dots.map((d, i) => <Dot key={i} cx={X(LA, d.v)} cy={DY(LA, d.s)} color={d.g ? GREEN : VIO} o={ease(f, 4 + i * 3, 8)} />)}
      </Stage>
      <Eq x={500} y={170} start={at(scene, 0, 0.2)} tex="2 \times 3^2 = 18" />
      <Eq x={500} y={260} start={at(scene, 0, 0.62)} tex="7 \times (-1)^2 = 7" />
      <Eq x={500} y={350} start={at(scene, 1, 0.1)} tex="1^2 = 1" />
      <Eq x={500} y={440} start={at(scene, 1, 0.45)} size={64} tex={seg(f, [[0, '18 + 7 + 1'], [at(scene, 1, 0.86), ' = 26']])} color={C.green} />
      <Answer x={1330} y={300} value="26" start={end} chime={CHIME} />
      <Confetti x={1330} y={300} start={end + 4} seed={11} />
    </>
  );
};

// ---- Solution 2 ----
const Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = at(scene, 2, 0);
  const lo = 1 - ease(f, sw - 8, 10);
  const bo = ease(f, sw + 4, 14);
  const t0 = at(scene, 0, 0.45);
  return (
    <>
      <div style={{ opacity: lo }}>
        <Stage>
          <NumLine l={LA} lo={-1} hi={3} ticks={[-1, 0, 1, 2, 3]} />
          {[-1, 0, 1, 2, 3].map((v, i) => (
            <g key={v} opacity={ease(f, t0 + i * 3, 8)}>
              <Lbl x={X(LA, v)} y={745} text="+1" color={GREEN} size={44} />
              <Lbl x={X(LA, v)} y={805} text={String(v + 1)} color={GREEN} size={52} />
            </g>
          ))}
        </Stage>
        <Text x={960} y={190} w={1300} size={64} weight={900} align="center" color={VIO} style={fadeUp(f, at(scene, 1, 0.1))}>
          0 ≤ each ≤ 4
        </Text>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 300, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 1, 0.55)) }}>
          <Tex tex="\text{new sum} = 0 + 10 \times 1 = 10" size={62} />
        </div>
      </div>
      <div style={{ opacity: bo }}>
        <Buckets f={f} lv={range(10).map(() => 0)} vis={range(10).map(() => 1)} lab={range(10).map(() => '')} />
        <div style={{ position: 'absolute', left: 180, top: 125, width: 250, height: 110, boxSizing: 'border-box', borderRadius: '30px 30px 55px 55px', border: `7px solid ${C.blue}`, background: 'rgba(60,131,246,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: C.blue, ...fadeUp(f, at(scene, 2, 0.5)) }}>
          10 L
        </div>
      </div>
    </>
  );
};

const BX = (i: number) => 180 + 160 * i;
const Buckets: React.FC<{ f: number; lv: number[]; vis: number[]; lab: string[]; labOp?: number[] }> = ({ lv, vis, lab, labOp }) => (
  <Stage>
    <line x1={150} x2={1750} y1={280} y2={280} stroke={C.muted} strokeWidth={5} strokeDasharray="14 12" opacity={0.8} />
    <text x={1815} y={280} fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">4 L</text>
    {range(10).map((i) => (
      <g key={i} opacity={vis[i]}>
        <rect x={BX(i) + 4} y={640 - 90 * lv[i]} width={112} height={90 * lv[i]} fill={C.blue} opacity={0.55} />
        <path d={`M ${BX(i)} 280 V 640 H ${BX(i) + 120} V 280`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <Lbl x={BX(i) + 60} y={705} text={lab[i]} size={52} o={labOp ? labOp[i] : 1} />
      </g>
    ))}
  </Stage>
);

const Pour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = at(scene, 1, 0.12);
  const p2 = at(scene, 2, 0.2);
  const D = 30;
  const lv = [
    kf(f, [[0, 2], [p1, 2], [p1 + D, 4]]),
    kf(f, [[0, 2], [p1, 2], [p1 + D, 0], [p2, 0], [p2 + D, 4]]),
    kf(f, [[0, 0], [p2, 0], [p2 + D, 2]]),
    ...range(7).map(() => 0),
  ];
  const showAll = ease(f, at(scene, 2, 0), 10);
  const vis = lv.map((_, i) => (i < 2 ? 1 : showAll));
  const lab = lv.map((_, i) => {
    if (i === 0) return f < p1 ? '2' : f >= p1 + D ? '4' : '';
    if (i === 1) return f < p1 ? '2' : f < p1 + D ? '' : f < p2 ? '0' : f >= p2 + D ? '4' : '';
    if (i === 2) return f >= p2 + D ? '2' : '';
    return '0';
  });
  const sq = at(scene, 3, 0.02);
  const arr = pulse(f, at(scene, 0, 0.3), p1 + D);
  return (
    <>
      <Buckets f={f} lv={lv} vis={vis} lab={lab} />
      <Stage>
        <Arrow x1={400} x2={250} y={225} o={arr} />
      </Stage>
      <Text x={160} y={150} w={300} size={46} weight={900} color={ORG} style={{ opacity: arr }}>pour</Text>
      <Eq x={560} y={110} start={at(scene, 1, 0.5)} out={at(scene, 2, 0)} tex="2^2 + 2^2 = 8 \;\to\; 4^2 + 0^2 = 16" />
      <Eq x={180} y={110} start={at(scene, 2, 0.6)} out={sq - 6} tex="4 + 4 + 2 = 10" />
      <div style={{ opacity: ease(f, sq + 6, 8) }}>
        <svg width={1920} height={300} viewBox="0 0 1920 300" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Lbl x={BX(0) + 60} y={225} text="16" color={VIO} size={54} />
          <Lbl x={BX(1) + 60} y={225} text="16" color={VIO} size={54} />
          <Lbl x={BX(2) + 60} y={225} text="4" color={VIO} size={54} />
        </svg>
      </div>
      <Eq x={180} y={110} start={sq} tex="16 + 16 + 4 = 36" color={VIO} />
      <Chip x={820} y={115} start={at(scene, 3, 0.45)} color={VIO}>new squares</Chip>
    </>
  );
};

const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 3, 1);
  const tip = at(scene, 4, 0.34);
  const out = 1 - ease(f, tip - 4, 10);
  const Col: React.FC<{ x: number; head: string; text: React.ReactNode; start: number }> = ({ x, head, text, start }) => (
    <div style={{ position: 'absolute', left: x, top: 370, width: 400, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '16px 20px', textAlign: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <Tex tex={head} size={60} color={VIO} />
      <div style={{ fontSize: 40, fontWeight: 800, marginTop: 8, lineHeight: 1.2 }}>{text}</div>
    </div>
  );
  return (
    <>
      <div style={{ opacity: out }}>
        <Chip x={560} y={130} start={at(scene, 0, 0.2)} color={VIO}>new</Chip>
        <div style={{ position: 'absolute', left: 790, top: 126, fontSize: 56, fontWeight: 900, color: C.muted, ...fadeUp(f, at(scene, 0, 0.45)) }}>→</div>
        <Chip x={910} y={130} start={at(scene, 0, 0.55)} color={GREEN}>old</Chip>
        <Eq x={300} y={225} start={at(scene, 1, 0.3)} size={62} tex="(x + 1)^2 = x^2 + 2x + 1" />
        <Col x={140} head="x^2" text={<>all the x²:<br />our total</>} start={at(scene, 2, 0.15)} />
        <Col x={600} head="2x" text={<>all the 2x:<br />2 × 0 = 0</>} start={at(scene, 2, 0.55)} />
        <Col x={1060} head="1" text={<>all the 1s:<br />10</>} start={at(scene, 3, 0.1)} />
        <Eq x={300} y={620} start={at(scene, 3, 0.45)} tex="36 = \text{total} + 0 + 10" />
        <Eq x={300} y={715} start={at(scene, 3, 0.6)} size={62} tex={seg(f, [[0, '\\text{total} = 36 - 10'], [at(scene, 3, 0.85), ' = 26']])} color={C.green} />
        <Boxed x={276} y={700} w={800} h={105} start={end} />
      </div>
      <Answer x={1680} y={560} value="26" start={end} chime={CHIME} />
      <Confetti x={1680} y={560} start={end + 4} seed={5} />
      <div style={{ position: 'absolute', left: 140, top: 300, width: 1300, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, padding: '36px 50px', fontSize: 56, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, tip) }}>
        Range starts at an awkward number?
        <br />
        <span style={{ color: VIO }}>Slide it to 0.</span>
      </div>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ letter: string; value: string; start: number; out: number; children: React.ReactNode }> = ({ letter, value, start, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 160, width: 1600, height: 640, boxSizing: 'border-box', background: C.card, border: `7px solid ${C.red}`, borderRadius: 36, padding: '30px 50px', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, boxShadow: '0 10px 36px rgba(239,67,67,0.14)' }}>
      <div style={{ fontSize: 80, fontWeight: 900, color: C.red }}>
        <span style={{ color: C.muted, fontSize: 54, marginRight: 18 }}>{letter}</span>
        {value}
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => at(scene, i, t);
  const line = (y: number, start: number, node: React.ReactNode, ok?: boolean) => (
    <div style={{ position: 'absolute', left: 50, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {ok !== undefined && <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
        {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </svg>}
      {node}
    </div>
  );
  const dash = (n: number, start: number) => (
    <div style={{ position: 'absolute', left: 50, top: 300, display: 'flex', gap: 22, ...fadeUp(f, start) }}>
      {range(n).map((i) => (
        <div key={i} style={{ width: 110, height: 110, boxSizing: 'border-box', border: `6px dashed ${C.muted}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.muted }}>?</div>
      ))}
    </div>
  );
  return (
    <>
      <TrapCard letter="C" value="30" start={L(0, 0)} out={L(2, 0)}>
        {line(150, L(0, 0.3), <Tex tex="2\dfrac12 \times 9 + 7\dfrac12 \times 1 = 22\dfrac12 + 7\dfrac12 = 30" size={56} />)}
        {line(320, L(1, 0.1), <Tex tex="2\dfrac12 \times 3 - 7\dfrac12 = 0" size={56} />, true)}
        {line(490, L(1, 0.5), <span style={{ fontSize: 46, fontWeight: 800 }}>But 2½ numbers? You can't have half a number in the list.</span>, false)}
      </TrapCard>
      <TrapCard letter="D" value="34" start={L(2, 0)} out={L(3, 0)}>
        {line(150, L(2, 0.25), <Tex tex="3 \times 9 + 7 \times 1 = 34" size={56} />)}
        {line(280, L(2, 0.65), <Tex tex="3 \times 3 - 7 \times 1 = 2, \text{ not } 0" size={56} />, false)}
      </TrapCard>
      <TrapCard letter="E" value="90" start={L(3, 0)} out={L(4, 0)}>
        {line(150, L(3, 0.2), <Tex tex="10 \times 9 = 90" size={56} />)}
        {line(280, L(3, 0.6), <Tex tex="10 \times 3 = 30, \text{ not } 0" size={56} />, false)}
      </TrapCard>
      <TrapCard letter="B" value="27" start={L(4, 0)} out={L(9, 0)}>
        {line(150, L(4, 0.3), <Tex tex="3 \times 9 = 27" size={56} />)}
        {dash(7, L(4, 0.55))}
        {line(440, L(5, 0.05), <Tex tex="\text{needed: } -9" size={56} />)}
        {line(520, L(5, 0.5), <Tex tex="\text{lowest: } 7 \times (-1) = -7" size={56} />, false)}
      </TrapCard>
    </>
  );
};

// ---- variant ----
const VL: LP = { x0: 880, k: 260, y: 720 }; // brief: -2 → 360, 3 → 1660
const VCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1700, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 50px', fontSize: 50, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Eight real numbers. Each is at least <Tex tex="-2" size={52} /> and at most <Tex tex="3" size={52} />. They add up to <Tex tex="0" size={52} />. What is the largest possible sum of their squares?
    </div>
  );
};

const Variant: SceneComponent = () => (
  <>
    <VCard />
    <Stage>
      <NumLine l={VL} lo={-2} hi={3} ticks={[-2, 0, 3]} />
    </Stage>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 160, width: 1060, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      Eight real numbers. Each is at least <Tex tex="-2" size={44} /> and at most <Tex tex="3" size={44} />. They add up to <Tex tex="0" size={44} />. What is the largest possible sum of their squares?
    </div>
    <Countdown scene={scene} seconds={5} x={1540} y={500} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 3, 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, display: 'flex', gap: 14 }}>
        {range(8).map((i) => (
          <div key={i} style={{ ...fadeUp(f, 4 + i * 3, 8), width: 200, boxSizing: 'border-box', textAlign: 'center', borderRadius: 18, padding: '8px 0', fontSize: 40, fontWeight: 800, background: i === 7 ? VIO : C.line, color: i === 7 ? '#fff' : C.ink }}>
            {i === 7 ? 't' : '3 or −2'}
          </div>
        ))}
      </div>
      <Eq x={100} y={235} start={at(scene, 1, 0.1)} size={54} tex="3 \times 3 - 4 \times 2 = 1, \text{ so } t = -1" />
      <Mk x={1180} y={245} ok start={at(scene, 1, 0.6)} />
      <Eq x={100} y={335} start={at(scene, 2, 0.3)} size={50} tex="2 \text{ threes: } 6 - 10 = -4, t = 4" color={C.muted} />
      <Mk x={1180} y={345} ok={false} start={at(scene, 2, 0.45)} />
      <Eq x={100} y={425} start={at(scene, 2, 0.6)} size={50} tex="4 \text{ threes: } 12 - 6 = 6, t = -6" color={C.muted} />
      <Mk x={1180} y={435} ok={false} start={at(scene, 2, 0.8)} />
      <Eq x={100} y={535} start={at(scene, 3, 0.1)} size={50} tex="3 \times 3^2 = 27 \quad 4 \times (-2)^2 = 16 \quad (-1)^2 = 1" />
      <Eq x={100} y={640} start={at(scene, 3, 0.53)} size={62} tex={seg(f, [[0, '27 + 16 + 1'], [at(scene, 3, 0.88), ' = 44']])} color={C.green} />
      <Boxed x={76} y={625} w={640} h={105} start={end} />
      <Answer x={1620} y={620} value="44" start={end} chime={CHIME} />
      <Confetti x={1620} y={620} start={end + 4} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = at(scene, 0, 0.3);
  const swap = ease(f, at(scene, 1, 0), 10);
  const A = kf(f, [[0, 1], [m, 1], [m + 24, 2]]);
  const B = kf(f, [[0, 1], [m, 1], [m + 24, 0]]);
  const sB = kf(f, [[0, 1], [m, 1], [m + 24, 0]]);
  const fin: { v: number; s: number; g: boolean }[] = [
    ...range(7).map((s) => ({ v: -1, s, g: true })),
    { v: 1, s: 0, g: false },
    { v: 3, s: 0, g: true },
    { v: 3, s: 1, g: true },
  ];
  return (
    <>
      <Stage>
        <NumLine l={LA} lo={-1} hi={3} ticks={[-1, 0, 1, 2, 3]} />
        <g opacity={1 - swap}>
          <Arrow x1={X(LA, 1)} x2={X(LA, 2)} y={470} o={pulse(f, m - 4, m + 60)} />
          <Arrow x1={X(LA, 1)} x2={X(LA, 0)} y={470} o={pulse(f, m - 4, m + 60)} />
          <Dot cx={X(LA, B)} cy={DY(LA, sB)} color={VIO} o={ease(f, 4, 10)} />
          <Dot cx={X(LA, A)} cy={DY(LA, 0)} color={VIO} o={ease(f, 4, 10)} />
        </g>
        {fin.map((d, i) => <Dot key={i} cx={X(LA, d.v)} cy={DY(LA, d.s)} color={d.g ? GREEN : VIO} o={swap * ease(f, at(scene, 1, 0) + i * 3, 8)} />)}
      </Stage>
      <Pill x={560} y={140} color={VIO} style={{ ...fadeUp(f, at(scene, 0, 0.5)), fontSize: 50, opacity: ease(f, at(scene, 0, 0.5), 10) * (1 - ease(f, at(scene, 1, 0), 8)) }}>
        same sum, bigger squares
      </Pill>
      <Pill x={560} y={140} color={GREEN} style={{ ...fadeUp(f, at(scene, 1, 0.5)), fontSize: 50, opacity: ease(f, at(scene, 1, 0.5), 10) }}>
        at most one inside
      </Pill>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-push': Push,
  'sol1-why': Why,
  'sol1-ends': Ends,
  'sol1-count': Count,
  'sol1-add': Add,
  'sol2-shift': Shift,
  'sol2-pour': Pour,
  'sol2-back': Back,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the question's number line with ten dots spread along it, no total, no answer.
export const Thumb: React.FC = () => {
  const l: LP = { x0: 200, k: 140, y: 430 };
  const st = 52;
  const dots: [number, number][] = [
    ...range(3).map((s): [number, number] => [-1, s]),
    ...range(2).map((s): [number, number] => [-0.5, s]),
    ...range(3).map((s): [number, number] => [0, s]),
    [1, 0],
    [3, 0],
  ];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How', <span key="h" style={{ color: C.red }}>high?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <line x1={X(l, -1)} x2={X(l, 3)} y1={l.y} y2={l.y} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        {[-1, 3].map((v) => <line key={v} x1={X(l, v)} x2={X(l, v)} y1={l.y - 40} y2={l.y + 40} stroke={C.ink} strokeWidth={20} strokeLinecap="round" />)}
        {dots.map(([v, s], i) => <Dot key={i} cx={X(l, v)} cy={l.y - 42 - st * s} color={v === -1 || v === 3 ? GREEN : VIO} r={22} />)}
        <Lbl x={X(l, -1)} y={l.y + 85} text="−1" size={58} />
        <Lbl x={X(l, 3)} y={l.y + 85} text="3" size={58} />
        <rect x={230} y={90} width={220} height={80} rx={40} fill={C.card} stroke={GREEN} strokeWidth={6} />
        <Lbl x={340} y={131} text="sum = 0" color={GREEN} size={46} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
