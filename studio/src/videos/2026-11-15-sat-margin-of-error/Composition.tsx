import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';

export const SLUG = '2026-11-15-sat-margin-of-error';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GREEN = C.primary; // spring
export const VIO = C.violet; // fall
export const GOLD = '#ffb020';
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';
const NAMES = ['Exactly 6', '1 to 11', "Can't be sure", 'Every town'];

// ---------- the maths (same numbers as verify.py) ----------
// A result is [percent, margin]; its range is [percent - margin, percent + margin].
export const SPRING = { c: 58, m: 5 };
export const FALL = { c: 52, m: 5 };
const VSPRING = { c: 61, m: 3 };
const VFALL = { c: 52, m: 3 };
export const rng = (r: { c: number; m: number }) => ({ lo: r.c - r.m, hi: r.c + r.m, c: r.c });

// ---------- small helpers ----------
const vis = (f: number, a: number, b?: number, d = 12) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, 10));

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 60, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: vis(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, w = 1400, align = 'left', weight = 900, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, lineHeight: 1.2, ...fadeUp(f, start), opacity: vis(f, start, end) }}>
      {children}
    </div>
  );
};

/** Highlight sweep for a number or phrase in the prompt, on while its line is read. */
const Hl: React.FC<{ on: number; off?: number; children: React.ReactNode }> = ({ on, off = 1e9, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 10) * (1 - ease(f, off, 10));
  return (
    <span style={{ backgroundImage: `linear-gradient(${GOLD}66, ${GOLD}66)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>
      {children}
    </span>
  );
};

// ---------- survey result card ----------
export const ResultCard: React.FC<{ x: number; y: number; w: number; h: number; name: string; pct: number; mar: number; color: string; start: number; pulse?: number }> = ({ x, y, w, h, name, pct, mar, color, start, pulse = 1 }) => {
  const f = useCurrentFrame();
  const sc = pop(f, start, 30);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 30, borderLeft: `16px solid ${color}`, boxShadow: SHADOW, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: h * 0.03, opacity: ease(f, start, 8), transform: `scale(${sc > 0 ? Math.min(sc, 1.04) : 0})` }}>
      <div style={{ fontSize: Math.max(40, w * 0.075), fontWeight: 900, color }}>{name}</div>
      <div style={{ fontSize: w * 0.17, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
        {pct}%{' '}
        <span style={{ display: 'inline-block', transform: `scale(${pulse})`, color: C.ink }}>± {mar}%</span>
      </div>
      <div style={{ fontSize: Math.max(32, w * 0.06), fontWeight: 700, color: C.muted }}>sample of 400</div>
    </div>
  );
};

const Arrow: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 110 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x - 100, width: 200, top: y, textAlign: 'center', fontSize: size, fontWeight: 900, color: C.muted, lineHeight: 1, ...fadeUp(f, start) }}>→</div>;
};

/** Spring and fall cards side by side with an arrow. */
const Pair: React.FC<{ x: number; y: number; w: number; h: number; gap: number; sp: { c: number; m: number }; fa: { c: number; m: number }; s1: number; s2: number; pulse?: number; arrowSize?: number }> = ({ x, y, w, h, gap, sp, fa, s1, s2, pulse = 1, arrowSize = 110 }) => (
  <>
    <ResultCard x={x} y={y} w={w} h={h} name="Spring" pct={sp.c} mar={sp.m} color={GREEN} start={s1} pulse={pulse} />
    <Arrow x={x + w + gap / 2} y={y + h / 2 - arrowSize / 2} start={s2} size={arrowSize} />
    <ResultCard x={x + w + gap} y={y} w={w} h={h} name="Fall" pct={fa.c} mar={fa.m} color={VIO} start={s2} pulse={pulse} />
  </>
);

// ---------- short-name choice cards ----------
const NameCard: React.FC<{ x: number; y: number; w: number; h: number; i: number; start: number; size: number; green?: number }> = ({ x, y, w, h, i, start, size, green = 1e9 }) => {
  const f = useCurrentFrame();
  const g = ease(f, green, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: g > 0.5 ? '#e6f8ee' : C.card, borderRadius: h * 0.28, boxShadow: g > 0.5 ? `0 0 0 5px ${C.green}` : SHADOW, display: 'flex', alignItems: 'center', gap: size * 0.4, padding: `0 ${size * 0.5}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <span style={{ width: size * 1.25, height: size * 1.25, borderRadius: '50%', background: g > 0.5 ? C.green : C.violetSoft, color: g > 0.5 ? '#fff' : VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{'ABCD'[i]}</span>
      <span style={{ color: C.ink }}>{NAMES[i]}</span>
      {g > 0.5 && <span style={{ color: C.green, marginLeft: 'auto' }}>✓</span>}
    </div>
  );
};

/** Compact row of four short-name cards, docked at the top for solution / trap scenes. */
const Dock: React.FC<{ fade?: number; green?: number }> = ({ fade = 0, green = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, fade, 12) }}>
      {NAMES.map((_, i) => <NameCard key={i} x={140 + i * 420} y={116} w={400} h={64} i={i} start={-100} size={34} green={i === 2 ? green : 1e9} />)}
    </div>
  );
};

// ---------- the number line (main figure of the solutions) ----------
export type Bar = { lo: number; hi: number; c: number; color: string; y: number; grow: number; labO: number; below?: boolean };

export const NumLine: React.FC<{ x0: number; x1: number; ay: number; th: number; labSize: number; tickSize: number; bars: Bar[]; o?: number; pad?: number; ticks?: boolean; d0?: number; d1?: number; children?: (X: (v: number) => number) => React.ReactNode }> = ({ x0, x1, ay, th, labSize, tickSize, bars, o = 1, pad = 100, ticks = true, d0 = 40, d1 = 67, children }) => {
  const X = (v: number) => x0 + ((v - d0) * (x1 - x0)) / (d1 - d0);
  const TICKS = Array.from({ length: d1 - d0 + 1 }, (_, i) => d0 + i);
  return (
    <g opacity={o}>
      <line x1={X(d0) - pad} y1={ay} x2={X(d1) + pad} y2={ay} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      {ticks && TICKS.map((t) => <line key={t} x1={X(t)} y1={ay - (t % 5 === 0 ? 14 : 8)} x2={X(t)} y2={ay + (t % 5 === 0 ? 14 : 8)} stroke={C.ink} strokeWidth={t % 5 === 0 ? 4 : 2.5} />)}
      {tickSize > 0 && TICKS.filter((t) => t % 5 === 0).map((t) => (
        <text key={t} x={X(t)} y={ay + 24 + tickSize * 0.6} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={tickSize} textAnchor="middle" dominantBaseline="central">{t}</text>
      ))}
      {bars.map((b, i) => {
        if (b.grow <= 0) return null;
        const lo = b.c - (b.c - b.lo) * b.grow;
        const hi = b.c + (b.hi - b.c) * b.grow;
        const ly = b.below ? b.y + th / 2 + labSize * 0.75 : b.y - th / 2 - labSize * 0.75;
        return (
          <g key={i}>
            <rect x={X(lo)} y={b.y - th / 2} width={X(hi) - X(lo)} height={th} rx={th / 2} fill={b.color} />
            <circle cx={X(b.c)} cy={b.y} r={th * 0.3} fill="#fff" />
            {labSize > 0 && b.labO > 0 && [b.lo, b.hi].map((v) => (
              <text key={v} x={X(v)} y={ly} fill={b.color} opacity={b.labO} fontFamily={NUNITO} fontWeight={900} fontSize={labSize} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">{v}</text>
            ))}
          </g>
        );
      })}
      {children?.(X)}
    </g>
  );
};

const SOL_LINE = { x0: 160, x1: 1760, ay: 700, th: 62, labSize: 46, tickSize: 32 };
const SY = 470; // spring bar centre (sol1 and variant-sol)
const FY = 585; // fall bar centre

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = at(scene, 1, 0.02);
  const wob = 1 + 0.08 * Math.sin(Math.max(0, f - q - 14) * 0.35) * Math.max(0, 1 - (f - q) / 120);
  return (
    <>
      <Pair x={190} y={230} w={600} h={380} gap={340} sp={SPRING} fa={FALL} s1={0} s2={at(scene, 0, 0.62)} arrowSize={120} />
      <div style={{ position: 'absolute', left: 790, width: 340, top: 650, display: 'flex', justifyContent: 'center', opacity: ease(f, q, 10), transform: `scale(${pop(f, q, 30)}) scale(${wob})` }}>
        <div style={{ background: C.card, border: `6px solid ${C.red}`, borderRadius: 999, padding: '8px 30px', fontSize: 56, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(239,67,67,0.18)' }}>−6 points?</div>
      </div>
    </>
  );
};

const PROMPT_X = 60;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const act = (i: number) => ease(f, at(scene, 7 + i, 0), 6) * (1 - ease(f, at(scene, 8 + i, 0), 6));
  const full = ['Support among all voters in the town fell by exactly 6 percentage points.', 'Support among all voters in the town fell by between 1 and 11 percentage points.', 'The surveys do not show for sure that support among all voters in the town changed.', 'Support for new parks fell among voters in every town in the state.'];
  return (
    <>
      <div style={{ position: 'absolute', left: PROMPT_X, top: 120, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 44px', fontSize: 38, fontWeight: 600, lineHeight: 1.45, boxShadow: SHADOW, ...fadeUp(f, 0) }}>
        A town asked a random sample of <Hl on={at(scene, 1, 0.45)} off={at(scene, 2, 0)}>400</Hl> of its voters about a new park. In the spring, <Hl on={at(scene, 2, 0.35)} off={at(scene, 4, 0)}>58%</Hl> of the sample supported the park, with a margin of error of <Hl on={at(scene, 3, 0.45)} off={at(scene, 4, 0)}>5%</Hl>. In the fall, a new random sample of <Hl on={at(scene, 4, 0.3)} off={at(scene, 6, 0)}>400</Hl> voters from the same town found <Hl on={at(scene, 4, 0.75)} off={at(scene, 6, 0)}>52%</Hl> support, with a margin of error of <Hl on={at(scene, 5, 0.45)} off={at(scene, 6, 0)}>5%</Hl>. <Hl on={at(scene, 6, 0.05)} off={at(scene, 7, 0)}>Which conclusion is best supported by the surveys?</Hl>
      </div>
      {full.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: PROMPT_X + (i % 2) * 910, top: 405 + Math.floor(i / 2) * 175, width: 890, height: 160, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '0 36px', display: 'flex', alignItems: 'center', gap: 26, fontSize: 36, fontWeight: 700, lineHeight: 1.3, boxShadow: `0 0 0 ${6 * act(i)}px ${VIO}, 0 4px 14px rgba(30,40,80,0.08)`, ...fadeUp(f, 4 + i * 2, 10) }}>
          <span style={{ width: 62, height: 62, borderRadius: '50%', background: C.violetSoft, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900, flex: 'none' }}>{'ABCD'[i]}</span>
          <span>{t}</span>
        </div>
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (f - at(scene, 0, 0.55)) / Math.max(1, at(scene, 0, 0.98) - at(scene, 0, 0.55));
  const pulse = t > 0 && t < 1 ? 1 + 0.18 * Math.sin(Math.PI * t) : 1;
  return (
    <>
      <Pair x={190} y={130} w={600} h={250} gap={340} sp={SPRING} fa={FALL} s1={-30} s2={-30} pulse={pulse} arrowSize={90} />
      <Words x={960} y={410} start={at(scene, 0, 0.15)} align="center" w={1500} size={56}>2 samples <span style={{ color: C.red }}>≠</span> the whole town</Words>
      <Words x={190} y={500} start={at(scene, 1, 0.3)} size={72} w={1500}>58% ± 5 points</Words>
      <Words x={190} y={595} start={at(scene, 2, 0.1)} size={46} weight={800} color={C.muted} w={1500}>± 5 = up to 5 percentage points higher or lower</Words>
      {NAMES.map((_, i) => <NameCard key={i} x={130 + i * 420} y={690} w={400} h={110} i={i} start={at(scene, 3, 0.28 + i * 0.17)} size={42} />)}
    </>
  );
};

const makePause = (sp: { c: number; m: number }, fa: { c: number; m: number }, q: string, showNames: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, fontSize: 52, fontWeight: 900, ...fadeUp(f, 2) }}>{q}</div>
      <Pair x={100} y={220} w={460} h={230} gap={120} sp={sp} fa={fa} s1={4} s2={6} arrowSize={80} />
      {showNames && NAMES.map((_, i) => <NameCard key={i} x={100 + (i % 2) * 500} y={540 + Math.floor(i / 2) * 120} w={480} h={100} i={i} start={10} size={42} />)}
      <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
    </>
  );
};

const Check: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={28} fill={C.green} stroke="#fff" strokeWidth={5} />
      <path d="M-13 1 L-4 11 L14 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = rng(SPRING);
  const fa = rng(FALL);
  const g1 = ease(f, at(scene, 2, 0.1), at(scene, 2, 0.95) - at(scene, 2, 0.1));
  const g2 = ease(f, at(scene, 4, 0.1), at(scene, 4, 0.95) - at(scene, 4, 0.1));
  const bars: Bar[] = [
    { ...sp, color: GREEN, y: SY, grow: g1, labO: ease(f, at(scene, 2, 0.85), 10) },
    { ...fa, color: VIO, y: FY, grow: g2, labO: ease(f, at(scene, 4, 0.85), 10), below: true },
  ];
  const band = ease(f, at(scene, 5, 0.45), 14);
  const drop = interpolate(f, [at(scene, 6, 0.1), at(scene, 6, 0.9)], [SY - 100, FY + 60], clamp);
  const slide = ease(f, 0, 16);
  const answerAt = at(scene, 8, 0.86);
  return (
    <>
      <Dock fade={at(scene, 0, 0.4)} green={answerAt} />
      <Stage>
        <g transform={`translate(0 ${(1 - slide) * 60})`} opacity={slide}>
          <NumLine {...SOL_LINE} bars={bars}>
            {(X) => (
              <>
                {band > 0 && <rect x={X(53)} y={SY - 52} width={X(57) - X(53)} height={FY - SY + 104} rx={14} fill={GOLD} opacity={0.3 * band} />}
                {f >= at(scene, 6, 0.1) && (
                  <>
                    <line x1={X(55)} y1={SY - 100} x2={X(55)} y2={drop} stroke={GOLD} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 14" />
                    <circle cx={X(55)} cy={drop} r={18} fill={GOLD} stroke="#fff" strokeWidth={4} />
                  </>
                )}
                <Check x={X(55)} y={SY} start={at(scene, 6, 0.4)} />
                <Check x={X(55)} y={FY} start={at(scene, 6, 0.8)} />
              </>
            )}
          </NumLine>
        </g>
      </Stage>
      <TexRow x={260} y={190} start={at(scene, 1, 0.2)} end={at(scene, 5, 0)} tex="58 - 5 = 53" color={GREEN} />
      <TexRow x={760} y={190} start={at(scene, 1, 0.55)} end={at(scene, 5, 0)} tex="58 + 5 = 63" color={GREEN} />
      <TexRow x={260} y={262} start={at(scene, 3, 0.2)} end={at(scene, 5, 0)} tex="52 - 5 = 47" color={VIO} />
      <TexRow x={760} y={262} start={at(scene, 3, 0.55)} end={at(scene, 5, 0)} tex="52 + 5 = 57" color={VIO} />
      <Words x={960} y={795} start={at(scene, 5, 0.5)} end={at(scene, 6, 0)} align="center" w={1500} size={52} color="#b57600">overlap: 53 to 57</Words>
      <Words x={960} y={795} start={at(scene, 6, 0.1)} end={at(scene, 7, 0)} align="center" w={1700} size={52}>55% in spring <span style={{ color: C.green }}>AND</span> fall?</Words>
      <Words x={960} y={795} start={at(scene, 7, 0.15)} end={at(scene, 8, 0)} align="center" w={1700} size={52}>change = 0 is possible → no sure change</Words>
      <div style={{ position: 'absolute', left: 960 - 330, top: 785, width: 660, display: 'flex', justifyContent: 'center', opacity: ease(f, answerAt, 6), transform: `scale(${pop(f, answerAt, 30)})` }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 48px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>C: Can't be sure</div>
      </div>
      <Sequence from={answerAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={960} y={800} start={answerAt + 10} seed={11} />
    </>
  );
};

// Sol2: small number line on top, rows below.
const S2 = { x0: 160, x1: 1760, ay: 500, th: 44, labSize: 40, tickSize: 28 };
const S2Y = 270;
const S2F = 395;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = rng(SPRING);
  const fa = rng(FALL);
  const open = ease(f, 0, 14);
  // L5 demo: the fall bar slides left until the gap passes 10, then snaps back.
  const dragIn = ease(f, at(scene, 4, 0.1), at(scene, 4, 0.5) - at(scene, 4, 0.1));
  const snapB = ease(f, at(scene, 4, 0.82), 10);
  const shift = -5 * dragIn * (1 - snapB);
  const demo = f >= at(scene, 4, 0) && f < at(scene, 5, 0);
  const gap = SPRING.c - (FALL.c + shift);
  const bars: Bar[] = [
    { ...sp, color: GREEN, y: S2Y, grow: 1, labO: open },
    { lo: fa.lo + shift, hi: fa.hi + shift, c: fa.c + shift, color: VIO, y: S2F, grow: 1, labO: open * (shift === 0 || shift <= -4.99 ? 1 : 0), below: true },
  ];
  const rowsEnd = at(scene, 4, 0);
  const brace = ease(f, at(scene, 2, 0.35), 14) * (1 - ease(f, at(scene, 4, 0), 10));
  const arr1 = ease(f, at(scene, 5, 0.25), 18);
  const arr2 = ease(f, at(scene, 6, 0.25), 18);
  const axO = ease(f, at(scene, 7, 0.1), 14);
  const CX = (c: number) => 1260 + c * 60; // change axis: fell 16 ... rose 4
  return (
    <>
      <Dock green={0} />
      <Stage>
        <g opacity={open}>
          <NumLine {...S2} bars={bars}>
            {(X) => (
              <>
                {demo && shift <= -4.99 && (
                  <>
                    <rect x={X(52)} y={S2Y + 22 + 6} width={X(53) - X(52)} height={S2F - S2Y - 56} rx={6} fill={GOLD} opacity={0.85} />
                    <text x={X(52.5)} y={(S2Y + S2F) / 2} fontFamily={NUNITO} fontWeight={900} fontSize={34} textAnchor="middle" dominantBaseline="central" fill={C.ink}>gap</text>
                  </>
                )}
                {brace > 0 && (
                  <g opacity={brace} fontFamily={NUNITO} fontWeight={900} fontSize={34} textAnchor="middle">
                    <path d={`M${X(58)} 318 H${X(53)} M${X(58)} 308 V328 M${X(53)} 308 V328`} stroke={GREEN} strokeWidth={6} fill="none" strokeLinecap="round" />
                    <path d={`M${X(52)} 348 H${X(57)} M${X(52)} 338 V358 M${X(57)} 338 V358`} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" />
                    <text x={X(53) - 26} y={318} fontSize={40} fill={GREEN} dominantBaseline="central">5</text>
                    <text x={X(57) + 26} y={348} fontSize={40} fill={VIO} dominantBaseline="central">5</text>
                  </g>
                )}
                {arr1 > 0 && f < at(scene, 6, 0) && (
                  <g opacity={arr1}>
                    <line x1={X(63)} y1={333} x2={X(63) + (X(47) - X(63)) * arr1 + 18} y2={333} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
                    <path d={`M${X(47) + 26} 315 L${X(47)} 333 L${X(47) + 26} 351`} stroke={C.red} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, at(scene, 5, 0.7), 6)} />
                  </g>
                )}
                {arr2 > 0 && f < at(scene, 7, 0) && (
                  <g opacity={arr2}>
                    <line x1={X(53)} y1={333} x2={X(53) + (X(57) - X(53)) * arr2 - 14} y2={333} stroke={C.green} strokeWidth={9} strokeLinecap="round" />
                    <path d={`M${X(57) - 24} 315 L${X(57)} 333 L${X(57) - 24} 351`} stroke={C.green} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, at(scene, 6, 0.7), 6)} />
                  </g>
                )}
              </>
            )}
          </NumLine>
          {/* change axis */}
          {axO > 0 && (
            <g opacity={axO} fontFamily={NUNITO} fontWeight={900} textAnchor="middle" dominantBaseline="central">
              <line x1={CX(-17.5)} y1={690} x2={CX(5.5)} y2={690} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
              <rect x={CX(-16)} y={674} width={CX(4) - CX(-16)} height={32} rx={16} fill={GREEN} opacity={0.85} />
              <circle cx={CX(0)} cy={690} r={20} fill={GOLD} stroke="#fff" strokeWidth={5} />
              <text x={CX(0)} y={638} fontSize={44} fill="#b57600" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>0: no change</text>
              <text x={CX(-16)} y={742} fontSize={44} fill={C.red} paintOrder="stroke" stroke={C.bg} strokeWidth={8}>fell 16</text>
              <text x={CX(4)} y={742} fontSize={44} fill={C.green} paintOrder="stroke" stroke={C.bg} strokeWidth={8}>rose 4</text>
            </g>
          )}
        </g>
      </Stage>
      <TexRow x={300} y={575} start={at(scene, 1, 0.3)} end={rowsEnd} tex={'\\text{gap} = 58 - 52 = 6'} size={64} />
      <TexRow x={300} y={655} start={at(scene, 2, 0.3)} end={rowsEnd} tex={'\\text{margins: } 5 + 5 = 10'} size={64} />
      <TexRow x={300} y={735} start={at(scene, 3, 0.3)} end={rowsEnd} tex={'6 < 10 \\;\\Rightarrow\\; \\text{bars overlap}'} size={64} />
      {demo && (
        <>
          <div style={{ position: 'absolute', left: 300, top: 585, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 4, 0.05)) }}>
            gap = <span style={{ display: 'inline-block', width: 90, color: gap > 10 ? C.red : C.ink }}>{Math.round(gap)}</span>
          </div>
          <Words x={300} y={675} start={at(scene, 4, 0.55)} end={at(scene, 4, 0.85)} size={58} color={C.red} w={1500}>gap {'>'} 10 → change shown</Words>
        </>
      )}
      <TexRow x={300} y={575} start={at(scene, 5, 0.2)} end={at(scene, 6, 0)} tex={'63 - 47 = 16'} size={64} color={C.red} />
      <Words x={300} y={665} start={at(scene, 5, 0.45)} end={at(scene, 6, 0)} size={64} color={C.red}>fall of 16</Words>
      <TexRow x={300} y={575} start={at(scene, 6, 0.2)} end={at(scene, 7, 0)} tex={'57 - 53 = 4'} size={64} color={C.green} />
      <Words x={300} y={665} start={at(scene, 6, 0.45)} end={at(scene, 7, 0)} size={64} color={C.green}>rise of 4</Words>
      <div style={{ position: 'absolute', left: 300, top: 782, display: 'flex', gap: 24, ...fadeUp(f, at(scene, 8, 0.3)) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>picture: see it</div>
        <div style={{ background: GREEN, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>gap vs 5 + 5: fast</div>
      </div>
    </>
  );
};

// ---------- traps ----------
const CW = 430;
const CX0 = (i: number) => 40 + i * 455;
const CY = 200;
const CH = 560;

const TrapCard: React.FC<{ i: number; letter: number; start: number; good?: boolean; children: React.ReactNode }> = ({ i, letter, start, good, children }) => {
  const f = useCurrentFrame();
  const col = good ? C.green : C.red;
  return (
    <div style={{ position: 'absolute', left: CX0(i), top: CY, width: CW, height: CH, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${col}`, boxShadow: SHADOW, overflow: 'hidden', ...fadeUp(f, start) }}>
      <div style={{ height: 76, background: col, color: '#fff', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ width: 52, height: 52, borderRadius: '50%', background: '#fff', color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38 }}>{'ABCD'[letter]}</span>
        {NAMES[letter]}
      </div>
      {children}
    </div>
  );
};

const CardTex: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string }> = ({ y, start, tex, size = 54, color }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 24, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}><Tex tex={tex} size={size} color={color} /></div>;
};

const BLOBS = [
  'M0 10 L95 0 L110 70 L20 90 Z', 'M105 0 L215 12 L205 85 L120 75 Z', 'M225 14 L330 0 L345 80 L215 92 Z',
  'M18 100 L112 82 L128 175 L10 180 Z', 'M135 84 L205 96 L222 170 L142 182 Z', 'M232 100 L340 90 L335 178 L240 172 Z',
  'M8 192 L130 188 L140 262 L22 270 Z', 'M148 192 L228 184 L235 268 L155 262 Z', 'M246 182 L335 192 L322 270 L252 268 Z',
];
const SAMPLED = 4;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = rng(SPRING);
  const fa = rng(FALL);
  // card A mini number line
  const mA = { x0: CX0(0) + 20, x1: CX0(0) + CW - 20, ay: CY + 410, th: 32 };
  const miniO = ease(f, at(scene, 2, 0.1), 12);
  // card B change axis
  const bx = CX0(1);
  const BX = (c: number) => bx + 15 + (c + 17) * 18.2;
  const bO1 = ease(f, at(scene, 4, 0.92), 10);
  const bO2 = ease(f, at(scene, 6, 0.1), 12);
  return (
    <>
      <Dock green={0} />
      <TrapCard i={0} letter={0} start={at(scene, 1, 0.03)}>
        <CardTex y={100} start={at(scene, 1, 0.45)} tex="58 - 52 = 6" />
        <div style={{ position: 'absolute', left: 36, top: 190, transform: 'rotate(-5deg)', border: `6px solid ${C.red}`, color: C.red, borderRadius: 18, padding: '2px 22px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 1, 0.7), 8) }}>samples only</div>
        <div style={{ position: 'absolute', left: 24, top: 445, width: 390, fontSize: 40, fontWeight: 900, lineHeight: 1.2, color: C.red, ...fadeUp(f, at(scene, 3, 0.3)) }}>true change ≠ 6 for sure</div>
      </TrapCard>
      <TrapCard i={1} letter={1} start={at(scene, 4, 0.03)}>
        <CardTex y={90} start={at(scene, 4, 0.45)} tex="6 - 5 = 1" />
        <CardTex y={152} start={at(scene, 4, 0.75)} tex="6 + 5 = 11" />
        <div style={{ position: 'absolute', left: 24, top: 228, fontSize: 38, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 5, 0.3)) }}>2 surveys, 2 margins</div>
      </TrapCard>
      <TrapCard i={2} letter={3} start={at(scene, 7, 0.03)}>
        <div style={{ position: 'absolute', left: 30, top: 96 }}>
          <svg width={370} height={290} viewBox="0 0 350 290" style={{ overflow: 'visible' }}>
            {BLOBS.map((d, i) => (
              <path key={i} d={d} fill={i === SAMPLED ? VIO : '#e3e6ee'} stroke={C.card} strokeWidth={6} strokeLinejoin="round" opacity={i === SAMPLED ? ease(f, at(scene, 7, 0.4), 10) * 0.6 + 0.4 : 1} />
            ))}
          </svg>
        </div>
        <div style={{ position: 'absolute', left: 24, top: 400, fontSize: 42, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 7, 0.45)) }}>■ sampled</div>
        <div style={{ position: 'absolute', left: 24, top: 465, fontSize: 42, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 8, 0.3)) }}>■ never asked</div>
      </TrapCard>
      <TrapCard i={3} letter={2} start={at(scene, 9, 0.1)} good>
        <div style={{ position: 'absolute', left: 24, top: 110, width: 380, fontSize: 40, fontWeight: 900, lineHeight: 1.25, color: C.red, ...fadeUp(f, at(scene, 9, 0.35)) }}>✗ “support stayed the same”</div>
        <div style={{ position: 'absolute', left: 24, top: 290, width: 380, fontSize: 40, fontWeight: 900, lineHeight: 1.25, color: C.green, ...fadeUp(f, at(scene, 9, 0.7)) }}>✓ “can't tell”</div>
      </TrapCard>
      <Stage>
        {/* A: the two bars again, only the 55 marker */}
        <g opacity={miniO}>
          <NumLine {...mA} labSize={0} tickSize={0} pad={8} ticks={false} bars={[
            { ...sp, color: GREEN, y: CY + 300, grow: 1, labO: 0 },
            { ...fa, color: VIO, y: CY + 358, grow: 1, labO: 0 },
          ]}>
            {(X) => (
              <>
                <line x1={X(55)} y1={CY + 300} x2={X(55)} y2={CY + 358} stroke={GOLD} strokeWidth={6} strokeDasharray="2 10" strokeLinecap="round" />
                <circle cx={X(55)} cy={CY + 300} r={12} fill={GOLD} stroke="#fff" strokeWidth={3} />
                <circle cx={X(55)} cy={CY + 358} r={12} fill={GOLD} stroke="#fff" strokeWidth={3} />
              </>
            )}
          </NumLine>
        </g>
        {/* B: change axis, B's bar vs the real range */}
        <g opacity={bO1} fontFamily={NUNITO} fontWeight={900} textAnchor="middle" dominantBaseline="central">
          <rect x={BX(-11)} y={CY + 350} width={BX(-1) - BX(-11)} height={30} rx={15} fill={C.red} />
          <text x={(BX(-11) + BX(-1)) / 2} y={CY + 322} fontSize={40} fill={C.red} paintOrder="stroke" stroke={C.card} strokeWidth={8}>1 to 11</text>
        </g>
        <g opacity={bO2} fontFamily={NUNITO} fontWeight={900} textAnchor="middle" dominantBaseline="central">
          <line x1={BX(0)} y1={CY + 340} x2={BX(0)} y2={CY + 445} stroke={GOLD} strokeWidth={6} strokeDasharray="2 10" strokeLinecap="round" />
          <rect x={BX(-16)} y={CY + 410} width={BX(4) - BX(-16)} height={30} rx={15} fill={GREEN} />
          <circle cx={BX(0)} cy={CY + 425} r={14} fill={GOLD} stroke="#fff" strokeWidth={4} />
          <text x={BX(-16)} y={CY + 480} fontSize={40} fill={C.red} textAnchor="start">fell 16</text>
          <text x={BX(4) + 4} y={CY + 480} fontSize={40} fill={C.green} textAnchor="end">rose 4</text>
          <text x={BX(0)} y={CY + 322} fontSize={40} fill="#b57600">0</text>
        </g>
      </Stage>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Words x={960} y={140} start={at(scene, 0, 0.5)} align="center" w={1500} size={54}>Same town, new surveys: both margins are 3%</Words>
      <Pair x={190} y={250} w={600} h={330} gap={340} sp={VSPRING} fa={VFALL} s1={at(scene, 1, 0.2)} s2={at(scene, 1, 0.62)} arrowSize={120} />
      <div style={{ position: 'absolute', left: 190, width: 1540, top: 640, textAlign: 'center', fontSize: 62, fontWeight: 900, ...fadeUp(f, at(scene, 2, 0.1)) }}>
        Sure fall? <span style={{ color: VIO }}>At least how many points?</span>
      </div>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = rng(VSPRING);
  const fa = rng(VFALL);
  const g1 = ease(f, at(scene, 0, 0.55), at(scene, 0, 0.95) - at(scene, 0, 0.55));
  const g2 = ease(f, at(scene, 1, 0.55), at(scene, 1, 0.95) - at(scene, 1, 0.55));
  const bars: Bar[] = [
    { ...sp, color: GREEN, y: SY, grow: g1, labO: ease(f, at(scene, 0, 0.9), 10) },
    { ...fa, color: VIO, y: FY, grow: g2, labO: ease(f, at(scene, 1, 0.9), 10), below: true },
  ];
  const gp = ease(f, at(scene, 2, 0.4), 14);
  const yes = at(scene, 5, 0.86);
  return (
    <>
      <Stage>
        <NumLine {...SOL_LINE} bars={bars}>
          {(X) => (
            <>
              {gp > 0 && (
                <>
                  <rect x={X(55)} y={SY + 31 + 4} width={X(58) - X(55)} height={FY - SY - 70} fill="#8a91a0" opacity={0.35 * gp} />
                  <text x={(X(55) + X(58)) / 2} y={(SY + FY) / 2} fill={C.ink} opacity={gp} fontFamily={NUNITO} fontWeight={900} fontSize={40} textAnchor="middle" dominantBaseline="central">gap</text>
                  <circle cx={X(58)} cy={SY} r={44} fill="none" stroke={GOLD} strokeWidth={7} opacity={gp} />
                  <circle cx={X(55)} cy={FY} r={44} fill="none" stroke={GOLD} strokeWidth={7} opacity={gp} />
                </>
              )}
            </>
          )}
        </NumLine>
      </Stage>
      <TexRow x={260} y={195} start={at(scene, 0, 0.2)} end={at(scene, 4, 0)} tex="61 - 3 = 58" color={GREEN} />
      <TexRow x={760} y={195} start={at(scene, 0, 0.5)} end={at(scene, 4, 0)} tex="61 + 3 = 64" color={GREEN} />
      <TexRow x={260} y={268} start={at(scene, 1, 0.2)} end={at(scene, 4, 0)} tex="52 - 3 = 49" color={VIO} />
      <TexRow x={760} y={268} start={at(scene, 1, 0.5)} end={at(scene, 4, 0)} tex="52 + 3 = 55" color={VIO} />
      <TexRow x={200} y={195} start={at(scene, 4, 0.2)} end={at(scene, 6, 0)} tex="61 - 52 = 9" />
      <TexRow x={700} y={195} start={at(scene, 4, 0.5)} end={at(scene, 6, 0)} tex="3 + 3 = 6" />
      <TexRow x={1160} y={195} start={at(scene, 4, 0.8)} end={at(scene, 6, 0)} tex="9 > 6" color="#b57600" />
      <TexRow x={200} y={195} start={at(scene, 6, 0.2)} tex={'\\text{at least } 58 - 55 = 3'} size={56} />
      <TexRow x={200} y={270} start={at(scene, 7, 0.2)} tex={'\\text{at most } 64 - 49 = 15'} size={56} />
      <div style={{ position: 'absolute', left: 960 - 330, top: 775, width: 660, display: 'flex', justifyContent: 'center', opacity: ease(f, yes, 6) * fadeTo(f, at(scene, 6, 0), 0, 8), transform: `scale(${pop(f, yes, 30)})` }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 48px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>Yes: support fell</div>
      </div>
      <Sequence from={yes} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { node: React.ReactNode; color: string }[] = [
    { node: <Tex tex={'\\text{result} = \\text{percent} \\pm \\text{margin}'} size={56} />, color: GREEN },
    { node: <>ranges overlap → no sure change</>, color: GOLD },
    { node: <>gap between them → change shown</>, color: C.green },
    { node: <>a sample speaks only for where it was drawn</>, color: VIO },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 200, top: 160 + i * 170, width: 1520, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 44px', borderLeft: `16px solid ${r.color}`, boxShadow: SHADOW, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, i, 0.15)) }}>
          {r.node}
        </div>
      ))}
      <SignOff start={at(scene, 4, 0.1)} text="Check the margin of error!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(SPRING, FALL, 'Which conclusion is best supported?', true),
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(VSPRING, VFALL, 'Sure fall? At least how many points?', false),
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two result cards, no bars, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="SAT Math Practice" lines={[<>Fell <span style={{ color: C.red }}>6</span></>, 'points?']}>
    <div style={{ position: 'relative', width: 600, height: 620 }}>
      <ResultCard x={20} y={20} w={560} h={250} name="Spring" pct={58} mar={5} color={GREEN} start={-30} />
      <div style={{ position: 'absolute', left: 0, width: 600, top: 270, textAlign: 'center', fontSize: 90, fontWeight: 900, color: C.muted, lineHeight: 1.1 }}>↓</div>
      <ResultCard x={20} y={370} w={560} h={250} name="Fall" pct={52} mar={5} color={VIO} start={-30} />
    </div>
  </ThumbFrame>
);

export type { Scene };
