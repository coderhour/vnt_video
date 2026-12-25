import { Fragment } from 'react';
import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-24-cone-cup-two-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const L = at;
const VIO = C.violet, BLU = C.blue, RED = C.red, GRN = C.green;

// Cup geometry (px on 1920x1080): point (600,760), rim centre (600,260), 250 px half-width, 500 px tall.
const PX = 600, PY = 760, H = 500, R = 250, RY = 0.16;
const yAt = (f: number) => PY - H * f;
const X0 = 980; // right panel

type SceneT = Parameters<SceneComponent>[0]['scene'];

// ---------------------------------------------------------------- figure pieces
const Svg: React.FC<{ dx?: number; children: React.ReactNode }> = ({ dx = 0, children }) => (
  <svg viewBox="0 0 1920 1000" style={{ position: 'absolute', left: dx, top: 0, width: 1920, height: 1000, pointerEvents: 'none' }}>{children}</svg>
);

/** Cone of height fraction f (relative to the cup), point at (cx, py), scaled by s. */
const ConeFill: React.FC<{ f: number; cx?: number; py?: number; s?: number; color?: string; op?: number; stroke?: string }> = ({ f, cx = PX, py = PY, s = 1, color = BLU, op = 0.35, stroke }) => {
  if (f <= 0) return null;
  const y = py - H * s * f, rx = R * s * f;
  return (
    <>
      <polygon points={`${cx},${py} ${cx - rx},${y} ${cx + rx},${y}`} fill={color} opacity={op} stroke={stroke} strokeWidth={stroke ? 5 : 0} strokeLinejoin="round" />
      <ellipse cx={cx} cy={y} rx={rx} ry={rx * RY} fill={color} opacity={op} stroke={stroke ?? color} strokeWidth={stroke ? 5 : 3} />
    </>
  );
};

type CupProps = {
  dx?: number;
  water?: number; // height fraction of the water
  lower?: number; // fraction of darker "already there" water
  line?: number; // dashed line fraction
  lineFrom?: number; // frame the dashed line fades in
  band?: [number, number, number]; // tinted band [f0, f1, startFrame]
  glow?: number; // frame the straight sides start to glow
  grey?: number; // lower water drawn grey above this frame
  steps?: { f: number; start: number; color?: string }[];
  rimTag?: string;
  children?: React.ReactNode;
};
const Cup: React.FC<CupProps> = ({ dx = 0, water = 0, lower, line, lineFrom = 0, band, glow, steps = [], children }) => {
  const f = useCurrentFrame();
  const g = glow != null ? ease(f, glow, 14) : 0;
  const side = g > 0 ? VIO : '#333';
  return (
    <Svg dx={dx}>
      <ellipse cx={PX} cy={yAt(1)} rx={R} ry={R * RY} fill="#fff" opacity={0.55} />
      <ConeFill f={water} />
      {lower != null && <ConeFill f={lower} color="#2563c9" op={0.35} />}
      {band && (
        <g opacity={ease(f, band[2], 14)}>
          <polygon points={`${PX - R * band[0]},${yAt(band[0])} ${PX + R * band[0]},${yAt(band[0])} ${PX + R * band[1]},${yAt(band[1])} ${PX - R * band[1]},${yAt(band[1])}`} fill={VIO} opacity={0.3} />
          <ellipse cx={PX} cy={yAt(band[1])} rx={R * band[1]} ry={R * band[1] * RY} fill={VIO} opacity={0.3} />
        </g>
      )}
      {steps.map((s, i) => (
        <g key={i} opacity={ease(f, s.start, 12)}>
          <ellipse cx={PX} cy={yAt(s.f)} rx={R * s.f} ry={R * s.f * RY} fill="none" stroke={s.color ?? VIO} strokeWidth={5} strokeDasharray="14 10" />
        </g>
      ))}
      {line != null && (
        <g opacity={ease(f, lineFrom, 14)}>
          <ellipse cx={PX} cy={yAt(line)} rx={R * line} ry={R * line * RY} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="16 10" />
        </g>
      )}
      <ellipse cx={PX} cy={yAt(1)} rx={R} ry={R * RY} fill="none" stroke="#333" strokeWidth={6} />
      <polyline points={`${PX - R},${yAt(1)} ${PX},${PY} ${PX + R},${yAt(1)}`} fill="none" stroke={side} strokeWidth={g > 0 ? 10 : 6} strokeLinejoin="round" strokeLinecap="round" />
      {children}
    </Svg>
  );
};

const Fr: React.FC<{ x: number; y: number; tex: string; start: number; color?: string; size?: number; end?: number }> = ({ x, y, tex, start, color = VIO, size = 64, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end != null ? 1 - ease(f, end, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Vertical bracket at x measuring from fraction fa up to fb (grows up from fa). */
const VB: React.FC<{ x: number; fa?: number; fb: number; start: number; color?: string; label?: string; lx?: number; dx?: number; size?: number; end?: number; py?: number; s?: number }> = ({ x, fa = 0, fb, start, color = VIO, label, lx, dx = 0, size = 64, end, py = PY, s = 1 }) => {
  const Y = (q: number) => py - H * s * q;
  const f = useCurrentFrame();
  const p = ease(f, start, 18) * (end != null ? 1 - ease(f, end, 10) : 1);
  const ya = Y(fa), yb = ya + (Y(fb) - ya) * ease(f, start, 18);
  return (
    <>
      <Svg dx={dx}>
        <g opacity={p > 0 ? Math.min(1, p * 4) * (end != null ? 1 - ease(f, end, 10) : 1) : 0} stroke={color} strokeWidth={7} strokeLinecap="round">
          <line x1={x} y1={ya} x2={x} y2={yb} />
          <line x1={x - 16} y1={ya} x2={x + 16} y2={ya} />
          <line x1={x - 16} y1={yb} x2={x + 16} y2={yb} />
        </g>
      </Svg>
      {label && <Fr x={(lx ?? x - 50) + dx} y={(ya + Y(fb)) / 2} tex={label} start={start + 14} color={color} size={size} end={end} />}
    </>
  );
};

/** Horizontal bar across the cup at fraction fh, width = 2*R*fw. */
const HB: React.FC<{ fh: number; fw: number; start: number; color?: string; label?: string; ly?: number; end?: number; cx?: number; py?: number; s?: number }> = ({ fh, fw, start, color = VIO, label, ly, end, cx = PX, py = PY, s = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16) * (end != null ? 1 - ease(f, end, 10) : 1);
  const y = py - H * s * fh, hw = R * s * fw * ease(f, start, 16);
  return (
    <>
      <Svg>
        <g opacity={Math.min(1, p * 4)} stroke={color} strokeWidth={7} strokeLinecap="round">
          <line x1={cx - hw} y1={y} x2={cx + hw} y2={y} />
          <line x1={cx - hw} y1={y - 16} x2={cx - hw} y2={y + 16} />
          <line x1={cx + hw} y1={y - 16} x2={cx + hw} y2={y + 16} />
        </g>
      </Svg>
      {label && <Fr x={cx} y={ly ?? y - 62} tex={label} start={start + 12} color={color} end={end} />}
    </>
  );
};

const NotToScale: React.FC<{ x?: number }> = ({ x = 60 }) => (
  <div style={{ position: 'absolute', left: x, top: 128, background: C.card, border: `3px dashed ${C.muted}`, borderRadius: 999, padding: '6px 26px', fontSize: 38, fontWeight: 800, color: C.muted }}>Not to scale</div>
);

// ---------------------------------------------------------------- text pieces
const Box: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 880, start, end, color, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, ...fadeUp(f, start), ...(end != null ? { opacity: ease(f, start, 14) * (1 - ease(f, end, 10)) } : {}), ...(color ? { borderLeft: `10px solid ${color}` } : {}), background: C.card, borderRadius: 22, padding: '14px 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', fontSize: 42, fontWeight: 700, lineHeight: 1.3, ...style }}>
      {children}
    </div>
  );
};
const TexBox: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; tex: string; color?: string; size?: number }> = ({ x, y, w = 880, start, end, tex, color, size = 60 }) => (
  <Box x={x} y={y} w={w} start={start} end={end} color={color} style={{ whiteSpace: 'nowrap', padding: '6px 28px' }}>
    <Tex tex={tex} size={size} color={color} />
  </Box>
);
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

const CH = ['24', '48', '57', '81', '96'];
const Choices: React.FC<{ x: number; y: number; w: number; start: number; marks?: { i: number; start: number; color: string; tick?: boolean }[]; pulse?: { i: number; start: number } }> = ({ x, y, w, start, marks = [], pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, ...fadeUp(f, start) }}>
      {CH.map((c, i) => {
        const m = marks.find((k) => k.i === i);
        const p = m ? ease(f, m.start, 12) : 0;
        const pu = pulse?.i === i ? 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - pulse.start) / 24)) * Math.PI) : 1;
        return (
          <div key={i} style={{ transform: `scale(${pu})`, background: m ? `color-mix(in srgb, ${m.color} ${p * 100}%, #fff)` : C.card, color: m && p > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: m && p > 0.5 ? '#fff' : C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {m?.tick && p > 0.5 ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Prompt: React.FC<{ scene: SceneT; size?: number; w?: number; x?: number; y?: number; v?: boolean; hl?: boolean }> = ({ scene, size = 38, w = 880, x = X0, y = 100, v, hl }) => (
  <Box x={x} y={y} w={w} start={2}>
    <div style={{ fontSize: size, lineHeight: 1.3 }}>
      {v ? (
        <>
          A cone cup, point down, holds <Hl on={hl ? L(scene, 0, 0.5) : -999}>135 mL</Hl> when full. Water fills it to <Hl on={hl ? L(scene, 1, 0.1) : -999}><Tex tex="\tfrac13" size={64} /> of its height</Hl>. How much more fills it to <Hl on={hl ? L(scene, 1, 0.5) : -999}><Tex tex="\tfrac23" size={64} /></Hl>?
        </>
      ) : (
        <>
          A paper cup is a cone with its point at the bottom. When full, it holds <Hl on={hl ? L(scene, 1, 0.5) : -999}>192 mL</Hl>. Water fills it to <Hl on={hl ? L(scene, 2, 0.1) : -999}>half its height</Hl>. How many more mL of water are needed to fill it to <Hl on={hl ? L(scene, 3, 0.3) : -999}><Tex tex="\tfrac34" size={64} /> of its height</Hl>?
        </>
      )}
    </div>
  </Box>
);

const Rows: React.FC<{ x?: number; w?: number; items: { y: number; start: number; tex: string; color?: string; end?: number }[] }> = ({ x = X0, w = 880, items }) => (
  <>{items.map((r, i) => <TexBox key={i} x={x} y={r.y} w={w} start={r.start} end={r.end} tex={r.tex} color={r.color} />)}</>
);

// ---------------------------------------------------------------- scenes
const Drops: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {range(3).map((k) => {
        const t = ((f - start - k * 14) % 42 + 42) % 42;
        return <ellipse key={k} cx={PX - 40 + k * 40} cy={90 + t * 4} rx={12} ry={18} fill={BLU} opacity={f < start ? 0 : 0.8 * (1 - t / 48)} />;
      })}
    </Svg>
  );
};

const Intro: SceneComponent = ({ scene }) => (
  <>
    <Cup water={0.42} line={0.8} lineFrom={L(scene, 0, 0.5)} />
      <VB x={310} fb={0.42} start={L(scene, 0, 0.3)} label="\dfrac12" lx={235} />

    <Drops start={L(scene, 0, 0.5)} />
    <NotToScale />
    <Box x={X0} y={330} start={L(scene, 0, 0.1)} align="center" style={{ fontSize: 80, fontWeight: 900 }}>
      Half the height
      <div style={{ color: BLU }}>Keep pouring!</div>
    </Box>
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <Cup water={0.42} line={0.8} lineFrom={L(scene, 3, 0.2)} />
      <VB x={310} fb={0.42} start={L(scene, 2, 0.2)} label="\dfrac12" lx={235} />
      <VB x={860} fb={0.8} start={L(scene, 3, 0.2)} label="\dfrac34" lx={915} />

    <Fr x={PX} y={175} tex="192\ \text{mL}" start={L(scene, 1, 0.45)} color={C.ink} size={56} />
    <NotToScale />
    <Prompt scene={scene} hl />
    <Choices x={X0} y={480} w={880} start={L(scene, 3, 0.8)} pulse={undefined} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Cup water={0.42} line={0.8} band={[0.42, 0.8, L(scene, 1, 0.1)]} />
      <VB x={310} fb={0.42} start={L(scene, 0, 0.1)} label="\dfrac12" lx={235} />
      <VB x={860} fb={0.8} start={L(scene, 0, 0.3)} label="\dfrac34" lx={915} />

    <NotToScale />
    <Box x={X0} y={250} start={L(scene, 0, 0.2)} color={VIO}>Heights are measured up from the point</Box>
    <Box x={X0} y={420} start={L(scene, 1, 0.2)} color={VIO}>We want only the extra water: the tinted band</Box>
  </>
);

const PauseScene: React.FC<{ scene: SceneT; v?: boolean }> = ({ scene, v }) => (
  <>
    <Cup dx={-150} water={v ? 0.26 : 0.42} line={v ? 0.74 : 0.8} />
      <VB x={310} fb={v ? 0.26 : 0.42} start={0} label={v ? '\\dfrac13' : '\\dfrac12'} lx={235} dx={-150} />
      <VB x={890} fb={v ? 0.74 : 0.8} start={0} label={v ? '\\dfrac23' : '\\dfrac34'} lx={955} dx={-150} />

    <NotToScale />
    <Prompt scene={scene} size={34} w={560} x={850} y={90} v={v} />
    {!v && <Choices x={850} y={520} w={560} start={4} />}
    <Countdown scene={scene} seconds={5} x={1650} y={430} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <PauseScene scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <PauseScene scene={scene} v />;

// small copy of the water, beside the cup
const SX = 1150, SY = 620;
const Sol1Half: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.5);
  const lift = ease(f, t0, 30);
  const cx = PX + (SX - PX) * lift, py = PY + (SY - PY) * lift;
  const top = SY - H * 0.5;
  const arrow = (x1: number, y1: number, x2: number, y2: number, c: string, hl = 22) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const head = (x: number, y: number, k: number) => `${x},${y} ${x - k * hl * Math.cos(a - 0.45)},${y - k * hl * Math.sin(a - 0.45)} ${x - k * hl * Math.cos(a + 0.45)},${y - k * hl * Math.sin(a + 0.45)}`;
    return <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={8} /><polygon points={head(x2, y2, 1)} fill={c} /><polygon points={head(x1, y1, -1)} fill={c} /></g>;
  };
  return (
    <>
      <Cup water={f >= t0 ? 0 : 0.5} glow={L(scene, 1, 0.3)} />
      {f >= t0 && <Svg><ConeFill f={1} s={0.5} cx={cx} py={py} /></Svg>}
      <VB x={SX - 190} fb={1} py={SY} s={0.5} start={L(scene, 1, 0.1)} label="\dfrac12" lx={SX - 260} />
      <HB fh={1} fw={1} cx={SX} py={SY} s={0.5} start={L(scene, 1, 0.55)} label="\tfrac12" ly={top - 100} />
      <Svg>
        <g opacity={ease(f, L(scene, 2, 0.1), 14)}>
          {arrow(SX - 105, top, SX + 105, top, RED)}
          <ellipse cx={SX} cy={top} rx={125} ry={45} fill="none" stroke={GRN} strokeWidth={3} strokeDasharray="8 6" />
          {arrow(SX, top - 42, SX, top + 42, GRN, 14)}
        </g>
      </Svg>
      <Fr x={SX + 185} y={top + 4} tex="\tfrac12" start={L(scene, 2, 0.3)} color={GRN} size={52} />
      <Box x={X0} y={110} start={L(scene, 0, 0.3)} end={L(scene, 1, 0.1)} color={BLU}>The water is a smaller cone, a copy of the cup</Box>
      <Box x={X0} y={110} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.1)} color={VIO}>½ as tall, so ½ as wide too</Box>
      <Box x={X0} y={110} start={L(scene, 2, 0.1)} end={L(scene, 3, 0.1)} color={RED}>½ side to side, ½ front to back</Box>
      <Rows items={[
        { y: 640, start: L(scene, 3, 0.4), tex: '\\tfrac12\\times\\tfrac12\\times\\tfrac12=\\tfrac18', color: VIO },
        { y: 745, start: L(scene, 4, 0.3), tex: '192\\div8=24\\text{ mL}', color: BLU },
      ]} />
      <Fr x={SX + 230} y={SY - 110} tex="24\ \text{mL}" start={L(scene, 4, 0.7)} color="#1d4ed8" size={56} />
    </>
  );
};

const Sol1More: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.35), b = L(scene, 0, 0.9);
  const w = 0.5 + 0.25 * ease(f, a, Math.max(10, b - a));
  const dark = f >= L(scene, 3, 0);
  return (
    <>
      <Cup water={w} lower={dark ? 0.5 : undefined} line={0.75} lineFrom={0}>
        <g />
      </Cup>
      <VB x={310} fb={0.75} start={L(scene, 0, 0.5)} label="\dfrac34" lx={235} />
      <HB fh={0.75} fw={0.75} start={L(scene, 0, 0.7)} label="\tfrac34" ly={yAt(0.75) + 85} />
      <Rows w={620} items={[
        { y: 110, start: L(scene, 1, 0.2), tex: '\\tfrac34\\times\\tfrac34\\times\\tfrac34=\\tfrac{27}{64}', color: VIO },
        { y: 220, start: L(scene, 2, 0.1), tex: '192\\div64=3', color: BLU },
        { y: 330, start: L(scene, 2, 0.5), tex: '3\\times27=81\\text{ mL}', color: BLU },
        { y: 460, start: L(scene, 3, 0.4), tex: f >= L(scene, 4, 0.05) ? '81-24=57\\text{ mL}' : '81-24=', color: f >= L(scene, 4, 0.05) ? GRN : C.ink },
      ]} />
      <Choices x={X0} y={620} w={880} start={L(scene, 3, 0.5)} marks={[{ i: 2, start: L(scene, 4, 0.8), color: GRN, tick: true }]} />
      <Answer x={1720} y={300} value="57" start={L(scene, 4, 0.8)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps = [0.25, 0.5, 0.75, 1];
  const starts = [L(scene, 0, 0.5), L(scene, 0, 0.7), L(scene, 0, 0.85), L(scene, 0, 0.95)];
  const tagY = (k: number) => yAt(steps[k]) + 14;
  const tags = [
    { k: 0, t: '1\\ \\text{part}', s: L(scene, 0, 0.7) },
    { k: 1, t: '8\\ \\text{parts}', s: L(scene, 1, 0.5) },
    { k: 2, t: '27\\ \\text{parts}', s: L(scene, 2, 0.15) },
    { k: 3, t: '64\\ \\text{parts}', s: L(scene, 2, 0.6) },
  ];
  const hot5 = f >= L(scene, 4, 0.2);
  return (
    <>
      <Cup steps={steps.map((s, i) => ({ f: s, start: starts[i], color: hot5 && (i === 1 || i === 2) ? RED : VIO }))} water={f < L(scene, 4, 0) ? 0 : 0}>
        <ConeFill f={0.25} color={VIO} op={0.0} />
      </Cup>
      {tags.map((t) => <Fr key={t.k} x={990} y={tagY(t.k)} tex={t.t} start={t.s} color={VIO} size={48} />)}
      <Fr x={310} y={yAt(0.5) + 14} tex="\tfrac12" start={L(scene, 4, 0.2)} color={RED} size={60} />
      <Fr x={380} y={yAt(0.75) + 14} tex="\tfrac34" start={L(scene, 4, 0.5)} color={RED} size={60} />
      <Rows x={1160} w={700} items={[
        { y: 90, start: L(scene, 1, 0.3), tex: '2\\times2\\times2=8', color: VIO },
        { y: 190, start: L(scene, 2, 0.1), tex: '3\\times3\\times3=27', color: VIO },
        { y: 290, start: L(scene, 2, 0.6), tex: '4\\times4\\times4=64', color: VIO },
        { y: 390, start: L(scene, 3, 0.2), tex: '192\\div64=3', color: BLU },
        { y: 490, start: L(scene, 5, 0.2), tex: '27-8=19', color: RED },
        { y: 590, start: L(scene, 6, 0.1), tex: f >= L(scene, 6, 0.5) ? '19\\times3=57\\text{ mL}' : '19\\times3=', color: GRN },
      ]} />
      <Box x={1160} y={700} w={700} start={L(scene, 7, 0.2)} color={VIO} style={{ fontSize: 38 }}>Pick this when the heights fit the same equal steps</Box>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [0, 1, 2, 3, 4].map((i) => L(scene, i, 0));
  const idx = t.filter((s) => f >= s).length - 1;
  const mark = (i: number, k: number) => ({ i, start: L(scene, k, 0.05), color: RED });
  const layer = (k: number, x: number) => {
    const bw = 62 * (k - 1), tw = 62 * k, h = 90, y = 590;
    return <polygon key={k} points={`${x + (tw - bw) / 2},${y} ${x + (tw + bw) / 2},${y} ${x + tw},${y - h} ${x},${y - h}`} fill={[BLU, GRN, VIO, '#ff8a1f'][k - 1]} opacity={0.5 + 0.0} stroke="#333" strokeWidth={3} />;
  };
  let lx = X0 + 10;
  const xs = [1, 2, 3, 4].map((k) => { const x = lx; lx += 62 * k + 28; return x; });
  const toShow = f >= L(scene, 1, 0.3) && f < L(scene, 2, 0.1) ? [0, 1, 2, 3].filter((k) => f >= L(scene, 1, 0.3) + k * 14) : [];
  return (
    <>
      <Cup water={idx >= 2 && idx < 3 ? 0.75 : idx === 3 ? 0.5 : idx === 4 ? 0.5 : 0.75} lower={idx === 2 ? undefined : undefined} line={0.75} lineFrom={0} band={idx <= 1 ? [0.5, 0.75, 0] : undefined}>
        {idx === 2 && <ConeFill f={0.5} color="#9aa3b2" op={0.7} />}
        {idx === 3 && <ConeFill f={0.5} color="#2563c9" op={0.45} />}
      </Cup>
      {idx <= 1 && <VB x={860} fa={0.5} fb={0.75} start={L(scene, 0, 0.4)} label="\dfrac14" lx={915} color={RED} />}
      <Choices x={X0} y={110} w={880} start={0} marks={[
        ...(idx >= 0 ? [mark(1, 0)] : []), ...(idx >= 2 ? [mark(3, 2)] : []), ...(idx >= 3 ? [mark(0, 3)] : []), ...(idx >= 4 ? [mark(4, 4)] : []),
      ]} />
      <Box x={X0} y={260} start={L(scene, 0, 0.35)} end={L(scene, 1, 0.1)} color={RED}>¼ of the height is not ¼ of the cup</Box>
      <Svg>{toShow.map((k) => <g key={k}>{layer(k + 1, xs[k])}</g>)}</Svg>
      <Box x={X0} y={640} start={L(scene, 1, 0.5)} end={L(scene, 2, 0.1)} color={RED}>The cup gets wider going up, so the steps hold different amounts</Box>
      <Box x={X0} y={260} start={L(scene, 2, 0.3)} end={L(scene, 3, 0.1)} color={RED}>81 = all the water at the line: part was already there</Box>
      <Box x={X0} y={260} start={L(scene, 3, 0.3)} end={L(scene, 4, 0.1)} color={RED}>24 = the water you start with</Box>
      <Box x={X0} y={260} start={L(scene, 4, 0.3)} color={RED} style={{ fontSize: 40 }}>96 = half of a full cup, but half the height holds only <Tex tex="\tfrac18" size={52} color={RED} /></Box>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Cup water={0.26} line={0.74} lineFrom={L(scene, 1, 0.4)} />
      <VB x={310} fb={0.26} start={L(scene, 1, 0.1)} label="\dfrac13" lx={235} />
      <VB x={860} fb={0.74} start={L(scene, 1, 0.4)} label="\dfrac23" lx={915} />

    <Fr x={PX} y={175} tex="135\ \text{mL}" start={L(scene, 0, 0.5)} color={C.ink} size={56} />
    <NotToScale />
    <Prompt scene={scene} v hl />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps = [1 / 3, 2 / 3, 1];
  const done = f >= L(scene, 3, 0.4);
  const bar = (y: number, mL: number, s: number, label: string, color: string) => (
    <div style={{ position: 'absolute', left: X0, top: y, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, s, 14) }}>
      <div style={{ width: mL * 10 * ease(f, s, 20), height: 56, background: color, borderRadius: 10 }} />
      <div style={{ fontSize: 46, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
  return (
    <>
      <Cup steps={steps.map((s, i) => ({ f: s, start: L(scene, 0, 0.3 + i * 0.2) }))} />
      <Fr x={870} y={yAt(1 / 3) + 14} tex="1" start={L(scene, 2, 0.3)} color={VIO} size={52} />
      <Fr x={900} y={yAt(2 / 3) + 14} tex="8" start={L(scene, 2, 0.5)} color={VIO} size={52} />
      <Fr x={PX} y={175} tex="27" start={L(scene, 0, 0.7)} color={VIO} size={56} />
      <Rows items={[
        { y: 100, start: L(scene, 0, 0.5), tex: '3\\times3\\times3=27', color: VIO },
        { y: 205, start: L(scene, 1, 0.2), tex: '135\\div27=5', color: BLU },
        { y: 310, start: L(scene, 2, 0.3), tex: '8-1=7', color: VIO },
        { y: 415, start: L(scene, 2, 0.7), tex: done ? '7\\times5=35\\text{ mL}' : '7\\times5=', color: done ? GRN : C.ink },
      ]} />
      <Sequence from={L(scene, 3, 0.8)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {bar(590, 5, L(scene, 4, 0.2), '5 mL', BLU)}
      {bar(680, 40, L(scene, 4, 0.5), '40 mL', VIO)}
      <Box x={1560} y={600} w={260} start={L(scene, 4, 0.8)} align="center" style={{ fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>× 8</Box>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = 0.3 + 0.4 * ease(f, L(scene, 0, 0.1), 80);
  return (
    <>
      <Cup water={w}>
        <g />
      </Cup>
      <Svg>
        <g stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, L(scene, 0, 0.3), 14)}>
          <line x1={880} y1={PY} x2={880} y2={yAt(w)} />
          <line x1={PX - R * w} y1={yAt(w)} x2={PX + R * w} y2={yAt(w)} />
          <line x1={PX - R * w} y1={yAt(w) - 16} x2={PX - R * w} y2={yAt(w) + 16} />
          <line x1={PX + R * w} y1={yAt(w) - 16} x2={PX + R * w} y2={yAt(w) + 16} />
          <line x1={PX} y1={yAt(w) - R * w * RY} x2={PX} y2={yAt(w) + R * w * RY} stroke={GRN} />
        </g>
      </Svg>
      <Fr x={940} y={(PY + yAt(w)) / 2} tex="\uparrow" start={L(scene, 0, 0.3)} color={VIO} size={60} />
      <Box x={X0} y={150} start={L(scene, 0, 0.4)} color={VIO} style={{ fontSize: 46 }}>taller, and wider in both directions</Box>
      <Box x={X0} y={330} start={L(scene, 1, 0.2)} color={BLU} style={{ fontSize: 44 }}>
        fraction of water = height fraction × height fraction × height fraction
      </Box>
      <SignOff start={L(scene, 2, 0.1)} text="Happy pouring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-half': Sol1Half,
  'sol1-more': Sol1More,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the off-scale cone cup, water + dashed line, ½ and ¾. No layers, no mL result. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Keep</span>, <span key="b" style={{ color: RED }}>Pouring?</span>]}>
    <svg viewBox="260 100 680 760" style={{ width: '100%', height: '100%' }}>
      <ellipse cx={PX} cy={yAt(1)} rx={R} ry={R * RY} fill="#fff" opacity={0.6} />
      <ConeFill f={0.42} />
      <ellipse cx={PX} cy={yAt(0.8)} rx={R * 0.8} ry={R * 0.8 * RY} fill="none" stroke={VIO} strokeWidth={9} strokeDasharray="18 12" />
      <ellipse cx={PX} cy={yAt(1)} rx={R} ry={R * RY} fill="none" stroke="#333" strokeWidth={9} />
      <polyline points={`${PX - R},${yAt(1)} ${PX},${PY} ${PX + R},${yAt(1)}`} fill="none" stroke="#333" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      <text x={330} y={yAt(0.42) + 22} fontSize={80} fontWeight={900} fill={BLU} textAnchor="end">½</text>
      <text x={870} y={yAt(0.8) + 22} fontSize={80} fontWeight={900} fill={VIO}>¾</text>
    </svg>
  </ThumbFrame>
);

export { Fragment };
