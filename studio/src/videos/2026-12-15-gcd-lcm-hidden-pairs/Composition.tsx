import { Audio, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-15-gcd-lcm-hidden-pairs';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const V = C.violet; // g
const G = C.primary; // x, y
const OK = C.green; // kept pairs
const RED = C.red;
const INK = C.ink;
const T = String.raw;
const col = (c: string, t: string) => T`{\color{${c}}${t}}`;
const g_ = col(V, 'g');
const x_ = col(G, 'x');
const y_ = col(G, 'y');
const xy_ = col(G, 'xy');

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean; strike?: number }> = ({ x, y, tex, size = 60, color = INK, center, strike }) => {
  const f = useCurrentFrame();
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
      <Tex tex={tex} size={size} color={color} />
      {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '50%', width: `calc(${sp * 100}% + 20px)`, height: 7, marginTop: -3, background: RED, borderRadius: 4 }} />}
    </div>
  );
};
/** A maths row that fades in at the first step; later steps swap the tex in place. */
const TS: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; color?: string; center?: boolean; out?: number; strike?: number }> = ({ x, y, steps, size = 60, color = INK, center, out, strike }) => {
  const f = useCurrentFrame();
  let cur = steps[0][1];
  for (const [t, tex] of steps) if (f >= t) cur = tex;
  return (
    <H t={steps[0][0]} out={out}>
      <Tx x={x} y={y} tex={cur} size={size} color={color} center={center} strike={strike} />
    </H>
  );
};
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 46, w, center, weight = 800, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Box: React.FC<{ x: number; y: number; w: number; h: number; t?: number; out?: number; border?: string; bg?: string; dashed?: boolean }> = ({ x, y, w, h, t = 0, out, border, bg = C.card, dashed }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: border ? `6px ${dashed ? 'dashed' : 'solid'} ${border}` : undefined, borderRadius: 28, boxShadow: dashed ? undefined : '0 8px 30px rgba(30,40,80,0.07)' }} />
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number; out?: number }> = ({ x, y, ok, t, size, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);
/** Round chip centred at (x, y); pops in at t. */
const Chip: React.FC<{ x: number; y: number; v: string; bg: string; t: number; size?: number; out?: number }> = ({ x, y, v, bg, t, size = 100, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, t) * (out === undefined ? 1 : fadeTo(f, out, 0, 8));
  if (s <= 0.01) return null;
  const w = v.length > 1 ? size * 1.35 : size;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - size / 2, width: w, height: size, borderRadius: size / 2, background: bg, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 8px 22px rgba(30,40,80,0.18)' }}>{v}</div>
  );
};
/** Card with maths inside, centred on x; pops in at t. */
const TexCard: React.FC<{ x: number; y: number; w: number; h?: number; tex: string; size?: number; t: number; out?: number; border?: string; color?: string; dashed?: boolean; bg?: string; strike?: number; dy?: number }> = ({ x, y, w, h = 110, tex, size = 56, t, out, border = C.line, color = INK, dashed, bg, strike, dy = 0 }) => (
  <>
    <Box x={x - w / 2} y={y} w={w} h={h} t={t} out={out} border={border} dashed={dashed} bg={bg} />
    <TS x={x} y={y + dy + (h - size * 1.1) / 2} center steps={[[t, tex]]} size={size} color={color} out={out} strike={strike} />
  </>
);

/** Card with arbitrary content (maths + Nunito words), left-aligned at x. */
const HCard: React.FC<{ x: number; y: number; w: number; h: number; t: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x, y, w, h, t, out, border = C.line, children, size = 48 }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${border}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);

// ---------- the key equation, pinned on top ----------
const KEY = T`(2${g_}-1)\cdot ${xy_}=6${x_}+6${y_}-9`;
const Key: React.FC<{ t?: number; cy?: number; sc?: number; out?: number }> = ({ t = -100, cy = 148, sc = 1, out }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 14);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1050 - 440, top: cy - 50, width: 880, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${sc * (0.9 + 0.1 * q)})`, background: C.card, border: `6px solid ${V}`, borderRadius: 26, boxShadow: '0 8px 30px rgba(123,97,255,0.18)', whiteSpace: 'nowrap' }}>
      <Tex tex={KEY} size={56} />
    </div>
  );
};

// ---------- the equation as separate terms (so each term can light up) ----------
const EQ_PIECES = [T`\operatorname{lcm}(a,b)`, '+', T`6(a+b)`, '=', T`2ab`, '+', T`9\gcd(a,b)`];
const EqRow: React.FC<{ y: number; size?: number; hi?: Record<number, number>; glow?: Record<number, number>; out?: number; t?: number; pieces?: string[] }> = ({ y, size = 64, hi = {}, glow = {}, out, t = 0, pieces = EQ_PIECES }) => {
  const f = useCurrentFrame();
  return (
    <H t={t} out={out}>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: size * 0.22, whiteSpace: 'nowrap' }}>
        {pieces.map((p, i) => {
          const h = hi[i] === undefined ? 0 : ease(f, hi[i], 14);
          const gl = glow[i] === undefined ? 0 : ease(f, glow[i], 14);
          return (
            <div key={i} style={{ padding: '6px 14px', borderRadius: 16, background: h > 0 ? `rgba(12,194,129,${0.22 * h})` : gl > 0 ? `rgba(123,97,255,${0.16 * gl})` : 'transparent', outline: gl > 0 ? `4px solid rgba(123,97,255,${0.8 * gl})` : undefined }}>
              <Tex tex={p} size={size} color={gl > 0.5 ? V : INK} />
            </div>
          );
        })}
      </div>
    </H>
  );
};

// ---------- choices ----------
const CH = ['40', '44', '48', '52', '56'];
const ChoiceRow: React.FC<{ x: number; y: number; cw?: number; size?: number; start?: number; hi?: Record<number, number>; glow?: [number, number]; gap?: number }> = ({ x, y, cw = 300, size = 64, start = 0, hi = {}, glow, gap = 24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const gl = glow && glow[0] === i ? ease(f, glow[1], 14) : 0;
        const h = hi[i] !== undefined ? pulse(f, hi[i], 50) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: cw, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start, 10), background: gl > 0 ? `rgba(33,196,93,${0.18 + 0.4 * gl})` : h > 0 ? `rgba(123,97,255,${0.14 * h})` : C.card, border: gl > 0 ? `5px solid ${OK}` : h > 0 ? `5px solid ${V}` : '5px solid transparent', borderRadius: 26, padding: `${size * 0.16}px 0`, fontSize: size, fontWeight: 800, boxShadow: gl > 0 ? `0 0 ${34 * gl}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.6, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
            {gl > 0.5 && <span style={{ color: OK, marginLeft: 10 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the "Pairs found" panel (right column) ----------
type PRow = { g: number; keep: boolean; tex: string; note?: string };
const PROWS: PRow[] = [
  { g: 1, keep: true, tex: T`(7,\,33)` },
  { g: 1, keep: false, tex: T`(9,\,15)`, note: 'share 3' },
  { g: 2, keep: false, tex: T`(3,\,3)`, note: 'share 3' },
  { g: 2, keep: true, tex: T`(2,\,2)` },
  { g: 3, keep: true, tex: T`(3,\,9)` },
];
const PX = 1370;
const PY = 215;
const Panel: React.FC<{ ts: number[]; ticks?: Record<number, number>; sums?: number; pulses?: Record<number, number>; show?: boolean }> = ({ ts, ticks = {}, sums = 1e9, pulses = {}, show = true }) => {
  const f = useCurrentFrame();
  const SUM = ['40', '', '', '4', '12'];
  if (!show) return null;
  return (
    <>
      <Box x={PX} y={PY} w={500} h={560} border={C.line} />
      <Tag x={PX + 30} y={PY + 16} t={-100} size={42} color={C.muted}>Pairs found</Tag>
      {PROWS.map((r, i) => {
        const y = PY + 90 + i * 92;
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i], 40);
        return (
          <H key={i} t={ts[i]}>
            <div style={{ position: 'absolute', left: PX + 20, top: y - 4, width: 460, height: 84, borderRadius: 20, background: p > 0.02 ? `rgba(33,196,93,${0.25 * p})` : 'transparent' }} />
            <div style={{ position: 'absolute', left: PX + 32, top: y + 18, fontSize: 32, fontWeight: 900, color: '#fff', background: V, borderRadius: 999, padding: '2px 12px', whiteSpace: 'nowrap' }}>g={r.g}</div>
            <Tx x={PX + 135} y={y + 12} tex={r.tex} size={48} color={r.keep ? OK : RED} strike={r.keep ? undefined : ts[i] + 14} />
            {r.note && <div style={{ position: 'absolute', left: PX + 335, top: y + 24, fontSize: 34, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>{r.note}</div>}
            {r.keep && ease(f, ticks[i] ?? ts[i] + 12, 8) > 0 && (
              <div style={{ position: 'absolute', left: PX + 430, top: y + 16, opacity: ease(f, ticks[i] ?? ts[i] + 12, 8) }}>
                <Mk ok size={44} />
              </div>
            )}
            {r.keep && ease(f, sums, 10) > 0 && (
              <div style={{ position: 'absolute', left: PX + 320, top: y + 14, width: 96, height: 52, borderRadius: 14, background: C.violetSoft, color: V, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, sums, 10) }}>{SUM[i]}</div>
            )}
          </H>
        );
      })}
    </>
  );
};

// ---------- "right side" strip ----------
const STRIP = [T`g{=}1\to27`, T`g{=}2\to9`, T`g{=}3\to{\color{#ef4343}-9}`];
const SX = [220, 620, 1020];
const Strip: React.FC<{ ts: number[]; ghost?: number; arrows?: number }> = ({ ts, ghost = 1e9, arrows = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tag x={40} y={218} t={-100} size={30} color={C.muted}>Right<br />side</Tag>
      {STRIP.map((s, i) => (
        <TexCard key={i} x={SX[i] + 150} y={212} w={300} h={96} dy={-4} tex={s} size={48} t={ts[i]} border={V} />
      ))}
      {[0, 1].map((i) => (
        <H key={i} t={arrows}>
          <div style={{ position: 'absolute', left: SX[i] + 300, top: 226, width: 100, textAlign: 'center', fontSize: 38, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>−18</div>
          <div style={{ position: 'absolute', left: SX[i] + 308, top: 268, width: 84, height: 6, background: RED, borderRadius: 3 }} />
        </H>
      ))}
      <TexCard x={SX[2] + 150} y={324} w={340} h={96} dy={-4} tex={T`g{=}4\to{\color{#ef4343}-27}`} size={48} t={ghost} border={RED} dashed />
      {ease(f, ghost, 10) > 0 && <Tag x={SX[2] - 95} y={342} t={ghost} size={38} color={RED}>−18</Tag>}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ghost = (x: number, t: number) => (
    <TexCard x={x} y={585} w={300} h={130} tex={T`(\ ?,\ ?\ )`} size={64} t={t} border={C.muted} color={C.muted} dashed bg="rgba(255,255,255,0.5)" />
  );
  return (
    <>
      <EqRow y={250} size={72} />
      <H t={4}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 400, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.violetSoft, borderRadius: 999, padding: '4px 34px' }}>
            <Tex tex={T`a\le b`} size={56} color={V} />
          </div>
        </div>
      </H>
      <TexCard x={480} y={585} w={300} h={130} tex={T`(7,\,33)`} size={64} t={s(0, 0.2)} border={OK} color={OK} />
      <TexCard x={960} y={585} w={300} h={130} tex={T`(\ ?,\ ?\ )`} size={64} t={s(0, 0.75)} border={C.muted} color={C.muted} dashed bg="rgba(255,255,255,0.5)" />
      {ghost(1440, s(1, 0.25))}
    </>
  );
};

const QCard: React.FC<{ t: number; marks?: Record<number, number>; sumT?: number }> = ({ t, marks = {}, sumT = 1e9 }) => (
  <>
    <Box x={120} y={125} w={1680} h={555} t={t} border={C.line} />
    <Tag x={960} y={142} t={t} size={46} center>Today’s AMC 10-style puzzle: positive integers a ≤ b</Tag>
    <EqRow y={265} size={64} hi={marks} t={-100} />
    <H t={t}>
      <div style={{ position: 'absolute', left: 150, width: 1620, top: 470, textAlign: 'center', fontSize: 50, fontWeight: 800 }}>
        What is the sum of <Mark on={sumT}><Tex tex={T`a+b`} size={52} /></Mark> over all such pairs?
      </div>
    </H>
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={s(0, 0.05)}>
        <div />
      </H>
      <QCard t={s(0, 0.05)} marks={{ 0: s(1, 0.12), 2: s(1, 0.4), 4: s(1, 0.6), 6: s(1, 0.8) }} sumT={s(2, 0.3)} />
      <ChoiceRow x={140} y={725} cw={300} size={60} start={s(0, 0.5)} hi={{ 0: s(3, 0.05), 1: s(3, 0.35), 2: s(3, 0.65), 3: s(4, 0.05), 4: s(4, 0.5) }} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <HCard x={140} y={170} w={1640} h={150} t={s(0, 0.1)} border={V} size={56}><span style={{ color: V, fontWeight: 900 }}>GCD</span>: the biggest number that divides both</HCard>
      <HCard x={140} y={370} w={1640} h={150} t={s(0, 0.55)} border={V} size={56}><span style={{ color: V, fontWeight: 900 }}>LCM</span>: the smallest number they both divide</HCard>
      <H t={s(1, 0.15)}>
        <div style={{ position: 'absolute', left: 260, width: 1400, top: 610, textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: C.primary, color: '#fff', borderRadius: 999, padding: '14px 44px', fontSize: 54, fontWeight: 900 }}>
            Find every pair, then add up <Tex tex={T`a+b`} size={56} color="#fff" />
          </div>
        </div>
      </H>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 30, top: 60, width: 1920, height: 1080, transform: 'scale(0.76)', transformOrigin: '0 0' }}>
      <QCard t={-100} />
      <ChoiceRow x={140} y={725} cw={300} size={60} start={-100} />
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

const Setup: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const dock = ease(f, scene.frames - 30, 24);
  const keyCy = interpolate(dock, [0, 1], [610, 148]);
  const keySc = interpolate(dock, [0, 1], [1.36, 1]);
  const ex = (n: number) => T`${n}=6\cdot${n === 12 ? 2 : 3}`;
  return (
    <>
      <EqRow y={130} size={58} glow={{ 0: s(0, 0.25), 6: s(0, 0.45) }} out={s(5, 0.05)} t={-100} />
      <TS x={180} y={250} size={64} steps={[[s(1, 0.3), T`a=${g_}\cdot ${x_}`]]} out={s(4, 0)} />
      <TS x={180} y={350} size={64} steps={[[s(1, 0.6), T`b=${g_}\cdot ${y_}`]]} out={s(4, 0)} />
      <Tag x={760} y={290} t={s(2, 0.15)} out={s(4, 0)} size={50} color={G}>{'x and y: no common factor'}</Tag>
      {/* worked example */}
      <Box x={150} y={470} w={1220} h={340} t={s(3, 0.1)} out={s(4, 0)} border={V} />
      <TS x={200} y={490} size={60} steps={[[s(3, 0.2), T`12=${col(V, '6')}\cdot 2`]]} out={s(4, 0)} />
      <TS x={200} y={590} size={60} steps={[[s(3, 0.4), T`18=${col(V, '6')}\cdot 3`]]} out={s(4, 0)} />
      <TS x={200} y={690} size={60} steps={[[s(3, 0.62), T`\operatorname{lcm}(12,18)=36=${col(V, '6')}\cdot 2\cdot 3`]]} out={s(4, 0)} />
      {/* substitution */}
      <TS x={180} y={260} size={62} steps={[[s(4, 0.1), T`\operatorname{lcm}(a,b)=${g_}\cdot ${x_}\cdot ${y_}`]]} out={s(5, 0.05)} />
      <TS x={180} y={390} size={62} steps={[[s(4, 0.4), T`${g_}${xy_}+6${g_}(${x_}+${y_})=2${g_}^2${xy_}+9${g_}`]]} out={s(5, 0.05)} />
      <Tag x={1240} y={398} t={s(4, 0.6)} out={s(5, 0.05)} size={56} color={V}>÷ g</Tag>
      <TS x={180} y={530} size={62} steps={[[s(4, 0.72), T`${xy_}+6(${x_}+${y_})=2${g_}${xy_}+9`]]} out={s(5, 0.05)} />
      <Key t={s(5, 0.15)} cy={keyCy} sc={keySc} />
    </>
  );
};

// ---------- solution 1 shared frame ----------
const Sol1Frame: React.FC<{ strip: number[]; panel: number[]; ticks?: Record<number, number>; ghost?: number; arrows?: number; sums?: number; pulses?: Record<number, number>; children?: React.ReactNode }> = ({ strip, panel, ticks, ghost, arrows, sums, pulses, children }) => (
  <>
    <Key />
    <Strip ts={strip} ghost={ghost} arrows={arrows} />
    <Panel ts={panel} ticks={ticks} sums={sums} pulses={pulses} />
    {children}
  </>
);
const GTag: React.FC<{ g: number; t: number; y?: number }> = ({ g, t, y = 306 }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: 120, top: y, fontSize: 48, fontWeight: 900, color: '#fff', background: V, borderRadius: 999, padding: '4px 24px', whiteSpace: 'nowrap' }}>g = {g}</div>
  </H>
);
const NEVER = 1e9;

const Sol1G1: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Sol1Frame strip={[s(3, 0.55), NEVER, NEVER]} panel={[s(4, 0.6), s(5, 0.6), NEVER, NEVER, NEVER]}>
      <GTag g={1} t={s(0, 0.05)} />
      <TS x={360} y={300} size={60} steps={[[s(0, 0.5), T`${xy_}=6${x_}+6${y_}-9`]]} />
      <TS x={360} y={390} size={60} steps={[[s(1, 0.4), T`${col(V, T`xy-6x-6y`)}=-9`]]} />
      <Box x={150} y={480} w={1160} h={110} t={s(2, 0.15)} out={s(3, 0.02)} border={C.line} />
      <TS x={190} y={502} size={56} steps={[[s(2, 0.2), T`(x-6)(y-6)=${col(V, T`xy-6x-6y`)}+36`]]} out={s(3, 0.02)} />
      <TS x={360} y={490} size={68} steps={[[s(3, 0.3), T`(x-6)(y-6)=27`]]} />
      <Box x={330} y={480} w={810} h={110} t={s(3, 0.3)} border={V} bg="transparent" />
      <TexCard x={560} y={640} w={400} h={96} tex={T`1\times27`} size={56} t={s(4, 0.15)} out={s(5, 0)} border={OK} />
      <TS x={800} y={654} size={56} steps={[[s(4, 0.35), T`x=7,\ y=33`]]} out={s(5, 0)} color={OK} />
      <TexCard x={560} y={640} w={400} h={96} tex={T`3\times9`} size={56} t={s(5, 0.1)} out={s(6, 0)} border={RED} />
      <TS x={800} y={654} size={56} steps={[[s(5, 0.3), T`x=9,\ y=15`]]} out={s(6, 0)} color={RED} strike={s(5, 0.45)} />
      <Tag x={420} y={750} t={s(5, 0.5)} out={s(6, 0)} size={44} color={RED}>both multiples of 3</Tag>
      <TexCard x={420} y={640} w={440} h={96} tex={T`(-1)(-27)`} size={52} t={s(6, 0.15)} border={C.muted} color={C.muted} />
      <TexCard x={920} y={640} w={440} h={96} tex={T`(-3)(-9)`} size={52} t={s(6, 0.25)} border={C.muted} color={C.muted} />
      <MkAt x={640} y={602} ok={false} t={s(6, 0.4)} size={54} />
      <MkAt x={1140} y={602} ok={false} t={s(6, 0.5)} size={54} />
      <Tag x={290} y={760} t={s(6, 0.5)} size={46} color={RED}>a number goes negative</Tag>
    </Sol1Frame>
  );
};

const Sol1G2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Sol1Frame strip={[-100, s(1, 0.5), NEVER]} panel={[-100, -100, s(3, 0.7), s(5, 0.3), NEVER]} ticks={{ 3: s(6, 0.75) }}>
      <GTag g={2} t={s(0, 0.05)} />
      <TS x={360} y={300} size={60} steps={[[s(0, 0.5), T`3${xy_}-6${x_}-6${y_}=-9`]]} out={s(5, 0)} />
      <TS x={360} y={390} size={60} steps={[[s(1, 0.3), T`(3${x_}-6)(3${y_}-6)=9`]]} out={s(5, 0)} />
      <Tag x={1090} y={408} t={s(1, 0.5)} out={s(5, 0)} size={40} color={C.muted} weight={700}>×3, then +36</Tag>
      <TS x={360} y={480} size={60} steps={[[s(2, 0.2), T`3(${x_}-2)\cdot 3(${y_}-2)=9`]]} out={s(5, 0)} />
      <TS x={360} y={570} size={68} steps={[[s(2, 0.65), T`(${x_}-2)(${y_}-2)=1`]]} out={s(5, 0)} />
      <TexCard x={480} y={680} w={330} h={96} tex={T`1\times1`} size={56} t={s(3, 0.1)} out={s(4, 0)} border={RED} />
      <TS x={680} y={694} size={56} steps={[[s(3, 0.3), T`x=y=3`]]} out={s(4, 0)} color={RED} strike={s(3, 0.45)} />
      <Tag x={1000} y={700} t={s(3, 0.55)} out={s(4, 0)} size={44} color={RED}>share 3</Tag>
      <TexCard x={480} y={680} w={420} h={96} tex={T`(-1)\times(-1)`} size={52} t={s(4, 0.1)} out={s(5, 0)} border={OK} />
      <TS x={730} y={694} size={56} steps={[[s(4, 0.45), T`x=y=1`]]} out={s(5, 0)} color={OK} />
      <TS x={360} y={300} size={64} steps={[[s(5, 0.1), T`a=b=2`]]} color={OK} />
      <TS x={360} y={410} size={56} steps={[[s(5, 0.4), T`\operatorname{lcm}(2,2)+6\cdot4=2+24=26`]]} />
      <TS x={360} y={520} size={56} steps={[[s(6, 0.25), T`2\cdot2\cdot2+9\cdot2=8+18=26`]]} />
      <MkAt x={1230} y={525} ok t={s(6, 0.7)} size={54} />
    </Sol1Frame>
  );
};

const Sol1G3: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Sol1Frame strip={[-100, -100, s(1, 0.5)]} panel={[-100, -100, -100, -100, s(4, 0.55)]}>
      <GTag g={3} t={s(0, 0.05)} />
      <TS x={360} y={300} size={60} steps={[[s(0, 0.5), T`5${xy_}-6${x_}-6${y_}=-9`]]} />
      <TS x={360} y={390} size={60} steps={[[s(1, 0.3), T`(5${x_}-6)(5${y_}-6)=-9`]]} />
      <Tag x={1160} y={408} t={s(1, 0.5)} size={40} color={C.muted} weight={700}>×5, then +36</Tag>
      <TS x={360} y={490} size={60} steps={[[s(2, 0.45), T`5${x_}-6<0\ \Rightarrow\ ${x_}=1`]]} />
      <TS x={360} y={580} size={54} steps={[[s(3, 0.1), T`5${x_}-6=-1`], [s(3, 0.4), T`5${x_}-6=-1,\ \ 5${y_}-6=9`], [s(3, 0.7), T`5${x_}-6=-1,\ \ 5${y_}-6=9,\ \ ${y_}=3`]]} />
      <TS x={360} y={690} size={56} steps={[[s(4, 0.2), T`${x_}=1,\ ${y_}=3\ \xrightarrow{\ \times3\ }\ (3,\,9)`]]} color={INK} />
    </Sol1Frame>
  );
};

const Sol1Stop: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Sol1Frame strip={[-100, -100, -100]} panel={[-100, -100, -100, -100, -100]} ticks={{ 0: -100, 3: -100, 4: -100 }} arrows={s(0, 0.5)} ghost={s(1, 0.1)} sums={s(3, 0.15)}>
        <TS x={160} y={430} size={60} steps={[[s(1, 0.5), T`(2g-1)x-6\ \ge\ 7-6=1`]]} out={s(3, 0)} />
        <HCard x={160} y={540} w={1000} h={104} t={s(2, 0.15)} out={s(3, 0)} border={RED} size={50}>
          <Tex tex={T`g\ge4`} size={52} color={RED} />
          <span>positive × positive ≠ negative</span>
        </HCard>
        <MkAt x={1120} y={505} ok={false} t={s(2, 0.45)} size={64} out={s(3, 0)} />
        <TS x={160} y={420} size={90} steps={[[s(3, 0.15), T`40+4+12`], [s(3, 0.55), T`40+4+12=56`]]} color={OK} />
        <ChoiceRow x={80} y={760} cw={250} size={52} gap={18} start={s(3, 0.5)} glow={[4, s(3, 0.99)]} />
      </Sol1Frame>
      <Answer x={1130} y={600} value="56" start={s(3, 0.99)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const pan = [-100, -100, -100, -100, -100];
  return (
    <>
      <Key />
      <Panel ts={pan} pulses={{ 3: s(4, 0.6), 4: s(4, 0.7), 0: s(5, 0.85) }} ticks={{ 0: -100, 3: -100, 4: -100 }} />
      <TS x={160} y={300} size={64} steps={[[s(0, 0.45), T`6${x_}+6${y_}-9<12${y_}`]]} out={s(1, 0.1)} />
      <Tag x={160} y={395} t={s(0, 0.7)} out={s(1, 0.1)} size={40} color={C.muted} weight={700}>x ≤ y, so 6x ≤ 6y</Tag>
      <TS x={160} y={300} size={64} steps={[[s(1, 0.15), T`(2${g_}-1)\cdot ${x_}\cdot ${y_}<12${y_}`], [s(1, 0.5), T`(2${g_}-1)\cdot ${x_}\cdot {\color{#ef4343}\cancel{${y_}}}<12\,{\color{#ef4343}\cancel{${y_}}}`]]} out={s(2, 0)} />
      <TS x={160} y={420} size={68} steps={[[s(1, 0.7), T`(2${g_}-1)\cdot ${x_}<12`]]} />
      <Box x={130} y={410} w={760} h={110} t={s(1, 0.7)} border={V} bg="transparent" />
      <TS x={160} y={540} size={60} steps={[[s(2, 0.45), T`${x_}=1:\ (2${g_}-1)\cdot ${y_}=6${y_}-3`]]} out={s(4, 0.05)} />
      <TS x={160} y={640} size={60} steps={[[s(3, 0.25), T`(7-2${g_})\cdot ${y_}=3`], [s(3, 0.6), T`(7-2${g_})\cdot ${y_}=3\ \Rightarrow\ 7-2${g_}=1\text{ or }3`]]} out={s(4, 0.05)} />
      <TexCard x={720} y={540} w={1160} h={96} tex={T`7-2${g_}=1\ \to\ ${g_}=3,\ ${y_}=3\ \to\ (3,\,9)`} size={52} t={s(4, 0.1)} out={s(5, 0)} border={OK} />
      <TexCard x={720} y={660} w={1160} h={96} tex={T`7-2${g_}=3\ \to\ ${g_}=2,\ ${y_}=1\ \to\ (2,\,2)`} size={52} t={s(4, 0.45)} out={s(5, 0)} border={OK} />
      <TS x={160} y={532} size={56} steps={[[s(5, 0.1), T`${x_}\ge2\ \Rightarrow\ 2${g_}-1<6\ \Rightarrow\ ${g_}\le3`]]} out={s(6, 0.05)} />
      <HCard x={160} y={625} w={1000} h={66} t={s(5, 0.45)} out={s(6, 0.05)} border={RED} size={48}><Tex tex={T`g=3:`} size={48} /> x = 2 → 4y = 3, no whole y</HCard>
      <HCard x={160} y={700} w={1000} h={66} t={s(5, 0.6)} out={s(6, 0.05)} border={RED} size={48}><Tex tex={T`g=2:`} size={48} /> none (x = 3, y = 3 share 3)</HCard>
      <HCard x={160} y={775} w={1000} h={66} t={s(5, 0.78)} out={s(6, 0.05)} border={OK} size={48}><Tex tex={T`g=1:`} size={48} /> only <Tex tex={T`(7,\,33)`} size={48} color={OK} /></HCard>
      <H t={s(6, 0.25)}>
        <div style={{ position: 'absolute', left: 140, width: 1160, top: 560, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: C.primary, color: '#fff', borderRadius: 999, padding: '14px 40px', fontSize: 50, fontWeight: 900 }}>Squeeze when one side grows much faster</div>
        </div>
      </H>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const Y = (i: number) => 130 + i * 118;
  const card = (i: number, letter: string, tex: string, note: string, border: string, t: number, strike?: number) => (
    <>
      <Box x={150} y={Y(i)} w={1620} h={104} t={t} border={border} />
      <H t={t}>
        <div style={{ position: 'absolute', left: 175, top: Y(i) + 18, width: 68, height: 68, borderRadius: 34, background: border, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      </H>
      <TS x={280} y={Y(i) + 22} size={56} steps={strike === undefined ? [[t + 4, tex]] : [[t + 4, tex]]} />
      <Tag x={1180} y={Y(i) + 30} t={t + 10} size={38} color={border === RED ? RED : C.muted} w={700}>{note}</Tag>
    </>
  );
  return (
    <>
      {card(0, 'A', T`40=7+33`, 'only g = 1', RED, s(0, 0.2))}
      {card(1, 'B', T`44=40+4`, 'stopped when it went negative', RED, s(1, 0.25))}
      {card(2, 'C', T`48=40+4+{\color{#ef4343}\cancel{(1+3)}}`, '', RED, s(2, 0.15))}
      <TS x={960} y={Y(2) + 22} size={56} steps={[[s(2, 0.6), T`\to\ 3+9=12`]]} color={OK} />
      {card(3, 'D', T`52=40+12`, 'missed (−1)(−1): lost (2, 2)', RED, s(3, 0.25))}
      {card(4, '?', T`40+4+12+{\color{#ef4343}\cancel{(9+15)}}=80`, 'not a choice', C.muted, s(4, 0.1))}
      <H t={s(4, 0.6)}>
        <div style={{ position: 'absolute', left: 150, width: 1620, top: Y(5) + 6, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 46, fontWeight: 900 }}>Always check for a common factor</div>
        </div>
      </H>
    </>
  );
};

const VAR_EQ = [T`\operatorname{lcm}(a,b)`, '+', T`2(a+b)`, '=', T`2ab`, '+', T`\gcd(a,b)`];
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <EqRow y={300} size={72} pieces={VAR_EQ} t={s(0, 0.1)} />
      <H t={s(1, 0.2)}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 470, display: 'flex', justifyContent: 'center', gap: 26 }}>
          <div style={{ background: C.violetSoft, borderRadius: 999, padding: '6px 34px' }}>
            <Tex tex={T`a\le b`} size={56} color={V} />
          </div>
          <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14 }}>
            sum of <Tex tex={T`a+b`} size={56} color="#fff" />
          </div>
        </div>
      </H>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 0, top: 100, width: 1920, height: 1080, transform: 'scale(0.68)', transformOrigin: '0 0' }}>
      <EqRow y={300} size={72} pieces={VAR_EQ} t={-100} />
      <H t={-100}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 470, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.violetSoft, borderRadius: 999, padding: '6px 34px', fontSize: 56, fontWeight: 800, color: V }}>a ≤ b · sum of a + b</div>
        </div>
      </H>
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TS x={960} y={110} size={64} center steps={[[s(0, 0.4), T`(2${g_}-1)\cdot ${xy_}=2${x_}+2${y_}-1`]]} />
      <Tag x={960} y={200} t={s(0, 0.7)} center size={36} color={C.muted} weight={700}>×(2g − 1), then +4 on each side</Tag>
      <TS x={140} y={300} size={56} steps={[[s(1, 0.15), T`${g_}=1:\ (${x_}-2)(${y_}-2)=3`], [s(1, 0.55), T`${g_}=1:\ (${x_}-2)(${y_}-2)=3\ \to\ 1\times3\ \to\ (3,\,5)`]]} />
      <TS x={140} y={420} size={56} steps={[[s(2, 0.15), T`${g_}=2:\ (3${x_}-2)(3${y_}-2)=1`], [s(2, 0.6), T`${g_}=2:\ (3${x_}-2)(3${y_}-2)=1\ \to\ (2,\,2)`]]} />
      <TS x={140} y={540} size={56} steps={[[s(3, 0.15), T`${g_}\ge3:\ 4-(2${g_}-1)<0`], [s(3, 0.35), T`${g_}\ge3:\ 4-(2${g_}-1)<0`]]} color={INK} />
      <Tag x={960} y={548} t={s(3, 0.35)} size={44} color={C.muted}>but both factors are at least 3</Tag>
      <TS x={140} y={670} size={96} steps={[[s(3, 0.62), T`8+4=12`]]} color={OK} />
      <Answer x={1000} y={730} value="12" start={s(3, 0.99)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const step = (y: number, n: number, text: React.ReactNode, t: number, color: string) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: 190, top: y, width: 1540, height: 150, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 30, padding: '0 40px', fontSize: 54, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <div style={{ width: 80, height: 80, borderRadius: 40, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52 }}>{n}</div>
        {text}
      </div>
    </H>
  );
  return (
    <>
      {step(150, 1, <>Pull out the GCD: <Tex tex={T`a=${g_}x,\ b=${g_}y`} size={56} /></>, s(0, 0.15), V)}
      {step(350, 2, <>Factor for each <Tex tex={g_} size={56} /></>, s(0, 0.45), G)}
      {step(550, 3, <>Cross out pairs with a common factor</>, s(0, 0.7), RED)}
      <SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  setup: Setup,
  'sol1-g1': Sol1G1,
  'sol1-g2': Sol1G2,
  'sol1-g3': Sol1G3,
  'sol1-stop': Sol1Stop,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation big, one found pair and two hidden ones. No 56, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Just', <span key="t" style={{ color: RED }}>One?</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      {[T`\operatorname{lcm}(a,b)`, T`+\,6(a+b)=2ab`, T`+\,9\gcd(a,b)`].map((t, i) => (
        <div key={i} style={{ whiteSpace: 'nowrap', lineHeight: 1.05 }}>
          <Tex tex={t} size={72} />
        </div>
      ))}
      <div style={{ display: 'flex', gap: 14, marginTop: 24 }}>
        <div style={{ width: 210, height: 112, boxSizing: 'border-box', border: `6px solid ${OK}`, background: 'rgba(33,196,93,0.14)', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={T`(7,33)`} size={54} color={OK} />
        </div>
        {[0, 1].map((i) => (
          <div key={i} style={{ width: 210, height: 112, boxSizing: 'border-box', border: `6px dashed ${C.muted}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={T`(?,?)`} size={54} color={C.muted} />
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
