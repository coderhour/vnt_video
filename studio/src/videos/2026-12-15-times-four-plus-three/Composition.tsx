import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-15-times-four-plus-three';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // a_n
const VIO = C.violet; // a_60, arrows
const GOLD = '#e8a900';
const ORG = '#ff8a1f';
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const INK = C.ink;
const T = String.raw;
const col = (c: string, t: string) => T`{\color{${c}}${t}}`;

// real numbers, computed (never retyped)
const pow4 = (k: number) => {
  let r = BigInt(1);
  for (let i = 0; i < k; i++) r *= BigInt(4);
  return r;
};
const A60 = (pow4(60) - BigInt(1)).toString();
const A61 = (pow4(61) - BigInt(1)).toString();

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
/** A maths row that fades in at the first step; later steps swap the tex in place. */
const TS: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; color?: string; center?: boolean; out?: number }> = ({ x, y, steps, size = 60, color = INK, center, out }) => {
  const f = useCurrentFrame();
  let cur = steps[0][1];
  for (const [t, tex] of steps) if (f >= t) cur = tex;
  return (
    <H t={steps[0][0]} out={out}>
      <Tx x={x} y={y} tex={cur} size={size} color={color} center={center} />
    </H>
  );
};
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, children, border, size = 50, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
/** A boxed formula, centred on x. */
const Boxed: React.FC<{ x: number; y: number; tex: string; t: number; color: string; size?: number; out?: number }> = ({ x, y, tex, t, color, size = 70, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: C.card, border: `7px solid ${color}`, borderRadius: 30, padding: '8px 40px', whiteSpace: 'nowrap', boxShadow: `0 0 34px ${color}55` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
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
    <div style={{ position: 'absolute', left: x - w / 2, top: y - size / 2, width: w, height: size, borderRadius: size / 2, background: bg, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 8px 22px rgba(30,40,80,0.18)', whiteSpace: 'nowrap' }}>{v}</div>
  );
};

// ---------- the term strip ----------
const SX = (i: number) => 330 + 250 * i;
const A_VALS = ['3', '15', '63', '255', '1023', '…'];
const B_VALS = ['1', '3', '7', '15', '31', '…'];
const Strip: React.FC<{ vals?: string[]; letter?: string; op?: string; y?: number; pulses?: Record<number, number>; ring?: [number, number]; arrowsAt?: number; labelsAt?: number; out?: number; t?: number; tint?: Record<number, string> }> = ({ t = 0, vals = A_VALS, letter = 'a', op = '×4 + 3', y = 300, pulses = {}, ring, arrowsAt = 0, labelsAt = 0, out, tint = {} }) => {
  const f = useCurrentFrame();
  const o = (out === undefined ? 1 : fadeTo(f, out, 0, 10)) * ease(f, t, 10);
  const tw = 170;
  const th = 110;
  const ar = ease(f, arrowsAt, 12);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(5).map((i) => (
          <path key={i} d={`M ${SX(i) + 40} ${y - th / 2 - 4} Q ${(SX(i) + SX(i + 1)) / 2} ${y - th / 2 - 74} ${SX(i + 1) - 40} ${y - th / 2 - 4}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" opacity={ar} />
        ))}
      </svg>
      {range(4).map((i) => (
        <div key={i} style={{ position: 'absolute', left: (SX(i) + SX(i + 1)) / 2 - 90, width: 180, top: y - th / 2 - 128, textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: ar }}>{op}</div>
      ))}
      {vals.map((v, i) => {
        const p = pulse(f, pulses[i] ?? 1e9, 22);
        const dots = i === 5;
        const rg = ring && ring[0] === i ? ease(f, ring[1], 14) : 0;
        const tc = tint[i];
        return (
          <div key={i} style={{ position: 'absolute', left: SX(i) - tw / 2, top: y - th / 2, width: tw, height: th, boxSizing: 'border-box', background: dots ? C.line : tc ? `${tc}22` : C.card, border: `${rg > 0 ? 9 : 5}px solid ${rg > 0 ? GOLD : p > 0.02 ? GRN : tc ?? C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: v.length > 3 ? 54 : 60, fontWeight: 900, color: dots ? C.muted : tc ?? INK, transform: `scale(${1 + 0.14 * p})`, boxShadow: p > 0.02 ? `0 0 ${28 * p}px rgba(12,194,129,0.5)` : '0 6px 20px rgba(30,40,80,0.07)' }}>
            {v}
            {!dots && (
              <div style={{ position: 'absolute', top: th + 4, left: 0, width: tw, textAlign: 'center', opacity: ease(f, labelsAt, 10) }}>
                <Tex tex={`${letter}_{${i + 1}}`} size={48} color={C.muted} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- choices ----------
const CH = ['7', '13', '14', '26', '50'];
const ChoiceRow: React.FC<{ x: number; y: number; cw?: number; size?: number; start?: (i: number) => number; hi?: Record<number, number> }> = ({ x, y, cw = 300, size = 64, start = () => 0, hi = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CH.map((c, i) => {
        const h = hi[i] !== undefined ? pulse(f, hi[i], 50) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: cw, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start(i), 10), background: h > 0 ? `rgba(123,97,255,${0.14 * h})` : C.card, border: h > 0 ? `5px solid ${VIO}` : '5px solid transparent', borderRadius: 26, padding: `${size * 0.16}px 0`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.6, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; tex?: number; e?: number[]; plain?: boolean; variant?: boolean }> = ({ x, y, w, tex = 66, e = [1e6, 1e6, 1e6, 1e6, 1e6], variant }) => {
  const f = useCurrentFrame();
  const hl = (t: number) => ({ borderRadius: 16, padding: '2px 20px', background: `rgba(123,97,255,${0.2 * pulse(f, t, 70)})` });
  const L = variant ? 'b' : 'a';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', fontSize: tex * 0.8, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap', justifyContent: 'center' }}>
        <div style={hl(e[0])}>
          <Tex tex={variant ? T`b_1=1` : T`a_1=3`} size={tex} />
        </div>
        <div style={hl(e[1])}>
          <Tex tex={variant ? T`b_{n+1}=2b_n+1` : T`a_{n+1}=4a_n+3`} size={tex} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', justifyContent: 'center' }}>
        <span>How many n, </span>
        <div style={hl(e[2])}>
          <Tex tex={variant ? T`1\le n\le30` : T`1\le n\le100`} size={tex} />
        </div>
        <span>,</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', justifyContent: 'center' }}>
        <span>have</span>
        <div style={hl(e[3])}>
          <Tex tex={`\\gcd(${L}_n,${L}_{${variant ? 12 : 60}})`} size={tex} />
        </div>
        <div style={hl(e[4])}>
          <Tex tex={variant ? T`=3` : T`=15`} size={tex} />
        </div>
        <span>?</span>
      </div>
    </div>
  );
};

// ---------- grids ----------
const Cell: React.FC<{ x: number; y: number; w: number; h: number; v: string | number; fill?: string; color?: string; size?: number; border?: string; opacity?: number; strike?: boolean }> = ({ x, y, w, h, v, fill = C.card, color = INK, size = 42, border = C.line, opacity = 1, strike }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w - 6, height: h - 6, boxSizing: 'border-box', background: fill, border: `4px solid ${border}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, opacity }}>
    <span style={{ textDecoration: strike ? 'line-through' : undefined, textDecorationThickness: 5 }}>{v}</span>
  </div>
);
const Digits: React.FC<{ x: number; y: number; ds: string[]; t: number; tint?: string; stagger?: number }> = ({ x, y, ds, t, tint = '#efeaff', stagger = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ds.map((d, i) => {
        const q = ease(f, t + i * stagger, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 76 + (1 - q) * 40, top: y, width: 70, height: 90, boxSizing: 'border-box', background: d === '0' ? C.line : tint, border: `4px solid ${d === '0' ? C.line : VIO}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: d === '0' ? C.muted : INK, opacity: q }}>{d}</div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const NumRow: React.FC<{ y: number; letter: string; num: string; t: number; bt: number }> = ({ y, letter, num, t, bt }) => (
  <>
    <H t={t}>
      <Tx x={110} y={y - 8} tex={`${letter}`} size={64} color={letter.includes('61') ? VIO : VIO} />
      <div style={{ position: 'absolute', left: 330, top: y, fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 50, fontWeight: 800, color: VIO, whiteSpace: 'nowrap', letterSpacing: 1 }}>{num}</div>
    </H>
    <H t={bt}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M 332 ${y + 66} v 10 H ${330 + num.length * 30} v -10`} fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <Tag x={330 + num.length * 30 + 30} y={y + 40} t={0} size={48} color={C.muted}>37 digits</Tag>
    </H>
  </>
);
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strip arrowsAt={0} labelsAt={0} />
      <NumRow y={460} letter={T`a_{60}`} num={A60} t={s(0, 0.3)} bt={s(0, 0.75)} />
      <NumRow y={680} letter={T`a_{61}`} num={A61} t={s(0, 0.5)} bt={s(0, 0.85)} />
      <H t={s(1, 0.15)}>
        <div style={{ position: 'absolute', left: 960 - 230, top: 560, width: 460, height: 100, borderRadius: 55, background: GOLD, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, boxShadow: '0 12px 34px rgba(232,169,0,0.4)', whiteSpace: 'nowrap' }}>gcd = 3</div>
      </H>
      <Tag x={1230} y={575} t={s(1, 0.5)} size={52} color={GOLD}>just 3!</Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={110} y={130} w={1700} tex={70} e={[s(1, 0.55), s(2, 0.45), s(3, 0.3), s(3, 0.55), s(3, 0.8)]} />
      <ChoiceRow x={150} y={650} size={64} start={(i) => s(4, 0.1 + i * 0.17)} hi={{ 0: s(4, 0.1), 1: s(4, 0.27), 2: s(4, 0.44), 3: s(4, 0.61), 4: s(4, 0.78) }} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strip pulses={{ 0: s(0, 0.3), 1: s(0, 0.45), 2: s(0, 0.62), 3: s(0, 0.82) }} arrowsAt={0} labelsAt={0} />
      <Tag x={705} y={448} t={s(0, 0.55)} size={52} color={VIO} center>15 × 4 + 3 = 63</Tag>
      <Card x={110} y={540} w={1700} size={48} t={s(1, 0.1)} out={s(2, 0)} border={VIO}>
        <div style={{ color: VIO, fontWeight: 900 }}>gcd = greatest common divisor</div>
        <div>the biggest number that divides both</div>
      </Card>
      <TS x={960} y={740} size={72} center steps={[[s(1, 0.7), T`\gcd(12,\ 18)=6`]]} out={s(2, 0)} />
      {/* L10: a_n —— a_60 bridge */}
      <H t={s(2, 0.15)}>
        <div style={{ position: 'absolute', left: 320, top: 570, width: 340, height: 140, boxSizing: 'border-box', background: C.card, border: `7px solid ${GRN}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`a_n`} size={76} color={GRN} />
        </div>
        <div style={{ position: 'absolute', left: 1260, top: 570, width: 340, height: 140, boxSizing: 'border-box', background: C.card, border: `7px solid ${VIO}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`a_{60}`} size={76} color={VIO} />
        </div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={680} y1={640} x2={1240} y2={640} stroke={C.muted} strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" />
        </svg>
      </H>
      <Tag x={960} y={540} t={s(2, 0.5)} size={56} color={INK} center>gcd = 15 ?</Tag>
    </>
  );
};

const QSmall: React.FC<{ variant?: boolean }> = ({ variant }) => (
  <>
    <QCard x={50} y={130} w={1330} tex={58} variant={variant} />
    {!variant && <ChoiceRow x={50} y={640} cw={240} size={46} />}
  </>
);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QSmall />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: add one ----------
const Sol1Closed: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const PW = [T`4^1`, T`4^2`, T`4^3`, T`4^4`];
  const PV = ['4', '16', '64', '256'];
  const out2 = s(2, 0.0);
  return (
    <>
      <Strip arrowsAt={0} labelsAt={0} pulses={{ 0: s(1, 0.05), 1: s(1, 0.25), 2: s(1, 0.45), 3: s(1, 0.65) }} />
      {range(4).map((i) => (
        <Chip key={i} x={SX(i)} y={500} v="+1" bg={ORG} t={s(0, 0.72 + i * 0.06)} size={80} out={out2} />
      ))}
      {range(4).map((i) => (
        <H key={i} t={s(1, [0.05, 0.25, 0.45, 0.65][i])} out={out2}>
          <div style={{ position: 'absolute', left: SX(i) - 85, top: 590, width: 170, height: 110, boxSizing: 'border-box', background: C.card, border: `5px solid ${GRN}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: GRN }}>{PV[i]}</div>
        </H>
      ))}
      {range(4).map((i) => (
        <H key={i} t={s(1, 0.8 + i * 0.03)} out={out2}>
          <Tx x={SX(i)} y={725} tex={`=${PW[i]}`} size={64} color={VIO} center />
        </H>
      ))}
      <TS x={110} y={440} size={64} steps={[[s(2, 0.05), T`a_{n+1}=4a_n+3`]]} />
      <TS x={110} y={545} size={64} steps={[[s(2, 0.4), T`a_{n+1}+1=4a_n+${col(ORG, '1')}+3`], [s(2, 0.5), T`a_{n+1}+${col(ORG, '1')}=4a_n+4`]]} />
      <TS x={110} y={650} size={64} steps={[[s(2, 0.72), T`a_{n+1}+1=4(a_n+1)`]]} />
      <Boxed x={1330} y={650} tex={T`a_n=4^n-1`} t={s(3, 0.5)} color={GRN} size={76} />
    </>
  );
};

// ---------- solution 1: shrink ----------
const Sol1Shrink: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const o = s(4, 0);
  const tile = (cx: number, tex: string, color: string, t: number) => (
    <H t={t} out={o}>
      <div style={{ position: 'absolute', left: cx - 260, top: 370, width: 520, height: 130, boxSizing: 'border-box', background: C.card, border: `7px solid ${color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
        <Tex tex={tex} size={68} color={color} />
      </div>
    </H>
  );
  const ix = (a: string, b: string) => T`\gcd(${col(ORG, a)},\ ${col(ORG, b)})`;
  const glow = pulse(useCurrentFrame(), s(4, 0.35), 70);
  return (
    <>
      <Card x={110} y={130} w={1700} size={50} t={s(0, 0.3)} out={o} border={VIO}>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={T`d\mid A\ \text{ and }\ d\mid B\ \Longrightarrow\ d\mid A-kB`} size={72} />
        </div>
      </Card>
      {tile(560, T`a_6=4095`, VIO, s(1, 0.35))}
      {tile(1360, T`a_4=255`, GRN, s(1, 0.75))}
      <TS x={110} y={560} size={64} out={o} steps={[[s(2, 0.1), T`4095-16\times255`], [s(2, 0.3), T`4095-16\times255=4095-4080`], [s(2, 0.5), T`4095-16\times255=4095-4080=15`]]} />
      <TS x={1400} y={560} size={64} out={o} steps={[[s(2, 0.7), T`=${col(GRN, 'a_2')}`]]} />
      <TS x={960} y={690} size={72} center steps={[[s(3, 0.35), T`\gcd(a_6,\ a_4)=\gcd(a_4,\ a_2)`], [s(4, 0.1), T`\gcd(a_{${col(ORG, '6')}},\ a_{${col(ORG, '4')}})=\gcd(a_{${col(ORG, '4')}},\ a_{${col(ORG, '2')}})`]]} />
      <H t={s(4, 0.3)}>
        <div style={{ position: 'absolute', left: 960, top: 330, transform: `translateX(-50%) scale(${1 + 0.06 * glow})`, background: C.card, border: `7px solid ${ORG}`, borderRadius: 30, padding: '10px 50px', whiteSpace: 'nowrap', boxShadow: `0 0 ${40 * glow}px ${ORG}99` }}>
          <Tex tex={`${ix('6', '4')}\\ \\longrightarrow\\ ${ix('4', '2')}`} size={84} />
        </div>
      </H>
    </>
  );
};

// ---------- solution 1: the rule ----------
const Sol1Rule: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const o = s(3, 0);
  return (
    <>
      <TS x={110} y={140} size={64} out={o} steps={[[s(0, 0.2), T`a_m-4^{m-k}\cdot a_k`]]} />
      <TS x={110} y={230} size={56} color={C.muted} out={o} steps={[[s(0, 0.6), T`=(4^m-1)-(4^m-4^{m-k})`]]} />
      <TS x={110} y={320} size={64} out={o} steps={[[s(1, 0.2), T`=4^{m-k}-1=a_{m-k}`]]} />
      <Boxed x={960} y={430} tex={T`\gcd(a_m,a_k)=\gcd(a_{m-k},a_k)`} t={s(1, 0.65)} color={VIO} size={64} out={o} />
      <Boxed x={960} y={565} tex={T`\gcd(a_n,a_{60})=a_{\gcd(n,60)}`} t={s(2, 0.5)} color={GOLD} size={76} />
      {/* L24: the strip, a_2 ringed */}
      <Strip y={300} t={o} arrowsAt={o} labelsAt={o} pulses={{ 1: s(3, 0.15) }} ring={[1, s(3, 0.15)]} />
      <TS x={960} y={455} size={64} center steps={[[s(3, 0.6), T`a_d=15\iff d=2`]]} />
      <Boxed x={960} y={725} tex={T`\gcd(n,60)=2`} t={s(4, 0.45)} color={OK} size={76} />
    </>
  );
};

// ---------- solution 1: counting ----------
const GX = 700;
const GY = 440;
const SURV1 = [1, 7, 11, 13, 17, 19, 23, 29];
const SURV2 = [31, 37, 41, 43, 47, 49];
const SIEVE = (m: number) => (m % 2 === 0 ? 0 : m % 3 === 0 ? 1 : m % 5 === 0 ? 2 : -1);
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const sieveT = [s(2, 0.5), s(2, 0.68), s(2, 0.85)];
  const lit = (m: number) => {
    const i1 = SURV1.indexOf(m);
    if (i1 >= 0) return s(3, 0.28 + i1 * 0.085);
    const i2 = SURV2.indexOf(m);
    if (i2 >= 0) return s(4, 0.08 + i2 * 0.14);
    return 1e9;
  };
  const end = s(5, 0.88);
  return (
    <>
      <TS x={960} y={125} size={68} center steps={[[s(0, 0.3), T`n=2m,\ \ 1\le m\le50`]]} />
      <TS x={960} y={220} size={68} center steps={[[s(1, 0.3), T`\gcd(2m,60)=2\cdot\gcd(m,30)`]]} />
      <Tag x={1560} y={235} t={s(1, 0.7)} size={52} color={C.muted}>60 = 2 × 30</Tag>
      <TS x={960} y={315} size={68} center steps={[[s(2, 0.15), T`\gcd(m,30)=1`]]} />
      {[2, 3, 5].map((v, i) => (
        <React.Fragment key={v}>
          <Chip x={190 + i * 150} y={560} v={String(v)} bg={ORG} t={s(2, 0.5 + i * 0.18)} size={100} out={s(3, 0)} />
          <MkAt x={190 + i * 150 + 10} y={575} ok={false} t={s(2, 0.6 + i * 0.18)} size={64} out={s(3, 0)} />
        </React.Fragment>
      ))}
      <H t={s(2, 0.35)}>
        {range(50).map((j) => {
          const m = j + 1;
          const k = SIEVE(m);
          const sv = k < 0;
          const g = sv ? 0 : ease(f, sieveT[k], 12);
          const lt = sv ? ease(f, lit(m), 10) : 0;
          const x = GX + (j % 10) * 90;
          const y = GY + Math.floor(j / 10) * 74;
          const orLit = m === 49 && f >= lit(m);
          return <Cell key={m} x={x} y={y} w={90} h={74} v={m} size={48} fill={lt > 0 ? (orLit ? GOLD : OK) : g > 0 ? `rgba(138,145,160,${0.18 * g})` : C.card} color={lt > 0 ? '#fff' : g > 0 ? C.muted : INK} border={lt > 0 ? (orLit ? GOLD : OK) : C.line} opacity={1 - 0.45 * g} />;
        })}
      </H>
      <Tag x={1650} y={715} t={s(4, 0.75)} size={52} color={GOLD}>7 × 7</Tag>
      <H t={s(5, 0.15)}>
        <div style={{ position: 'absolute', left: 110, top: 540, background: OK, color: '#fff', borderRadius: 30, padding: '8px 40px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 0 34px rgba(33,196,93,0.5)' }}>14 values of n</div>
      </H>
      <H t={s(5, 0.5)}>
        <div style={{ position: 'absolute', left: 110, top: 670, background: C.card, border: `7px solid ${OK}`, borderRadius: 30, padding: '8px 40px', fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap', color: OK, boxShadow: '0 0 34px rgba(33,196,93,0.5)' }}>C · 14 ✓</div>
      </H>
      <Chime at={end} />
      <Confetti x={1560} y={560} start={end} seed={5} />
    </>
  );
};

// ---------- solution 2: base four ----------
const DigitRow: React.FC<{ y: number; ds: string; base: string; op: string; t: number[]; tint?: string; color: string; out?: number }> = ({ y, ds, base, op, t, tint, color, out }) => {
  // groups of 1, 2, 3 digits with arrows between
  const xs = [110, 500, 960];
  return (
    <H t={t[0] - 6} out={out}>
      {range(3).map((g) => (
        <Digits key={g} x={xs[g]} y={y} ds={range(g + 1).map(() => ds)} t={t[g]} tint={tint} />
      ))}
      {range(2).map((g) => (
        <React.Fragment key={g}>
          <Tag x={xs[g] + (g + 1) * 76 + 14} y={y - 6} t={t[g + 1] - 4} size={46} color={color}>{op}</Tag>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d={`M ${xs[g] + (g + 1) * 76 + 10} ${y + 62} H ${xs[g + 1] - 14}`} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none" markerEnd="url(#ah)" />
          </svg>
        </React.Fragment>
      ))}
      <Tag x={1300} y={y + 14} t={t[2]} size={50} color={C.muted}>{base}</Tag>
    </H>
  );
};
const Sol2Base4: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const o = s(3, 0);
  const R = 1500;
  const cells = (y: number, ds: string[], t: number) => <Digits x={R - ds.length * 76} y={y} ds={ds} t={t} />;
  const brace = (y: number, label: string, t: number) => (
    <H t={t}>
      <Chip x={1590} y={y + 45} v={label} bg={ORG} t={t} size={80} />
    </H>
  );
  return (
    <>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <marker id="ah" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
            <path d="M0,0 L5,3 L0,6 Z" fill={C.muted} />
          </marker>
        </defs>
      </svg>
      <H t={0} out={o}>
        <DigitRow y={170} ds="9" base="base ten" op="×10 + 9" t={[s(0, 0.4), s(0, 0.62), s(0, 0.84)]} tint="#fff3df" color={ORG} />
      </H>
      <DigitRow y={330} ds="3" base="(base 4)" op="×4 + 3" t={[s(1, 0.4), s(1, 0.6), s(1, 0.8)]} color={VIO} out={o} />
      <TS x={960} y={490} size={68} center out={o} steps={[[s(2, 0.3), T`a_n=\underbrace{33\cdots3}_{n\text{ threes}}\ \ (\text{base }4)`]]} />
      {/* L35: aligned subtraction */}
      <H t={o} out={s(4, 0)}>
        <Tx x={110} y={250} tex={T`a_6`} size={64} color={VIO} />
        <Tx x={110} y={360} tex={T`-\ a_4\text{ shifted}`} size={56} color={GRN} />
      </H>
      <H t={s(3, 0.1)} out={s(4, 0)}>{cells(210, ['3', '3', '3', '3', '3', '3'], s(3, 0.1))}</H>
      <H t={s(3, 0.45)} out={s(4, 0)}>{cells(320, ['3', '3', '3', '3', '0', '0'], s(3, 0.45))}</H>
      <H t={s(3, 0.7)} out={s(4, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={R - 6 * 76 - 10} y1={428} x2={R + 6} y2={428} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </svg>
        {cells(445, ['3', '3'], s(3, 0.7))}
        <Tx x={960} y={575} tex={T`=a_2=15`} size={68} color={GRN} center />
      </H>
      <H t={0} out={s(4, 0)}>
        {brace(210, '6', s(3, 0.15))}
        {brace(320, '4', s(3, 0.5))}
        {brace(445, '2', s(3, 0.75))}
      </H>
      <Boxed x={960} y={600} tex={T`\gcd(n,60)=2`} t={s(4, 0.45)} color={OK} size={80} />
    </>
  );
};

// ---------- solution 2: cross out ----------
const EX = 400;
const EY = 330;
const Sol2Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const o = s(5, 0);
  const n3 = [6, 18, 30, 42, 54, 66, 78, 90];
  const n5 = [10, 30, 50, 70, 90];
  const crossT = (n: number) => s(1, 0.3 + (n / 4 / 25) * 0.45);
  const r3 = (n: number) => s(2, 0.15 + n3.indexOf(n) * 0.045);
  const r5 = (n: number) => s(2, 0.62 + n5.indexOf(n) * 0.05);
  return (
    <>
      <TS x={960} y={125} size={64} center out={o} steps={[[s(0, 0.4), T`\text{even }n\le100:\ \ 50`], [s(1, 0.7), T`\text{multiples of 4 out:}\ \ 25\text{ left}`]]} />
      <Tag x={190} y={235} t={s(2, 0.15)} size={50} color={ORG} out={o}>×3 : 8</Tag>
      <Tag x={430} y={235} t={s(2, 0.62)} size={50} color={BLU} out={o}>×5 : 5</Tag>
      <H t={s(0, 0.3)} out={o}>
        {range(50).map((j) => {
          const n = 2 * (j + 1);
          const x = EX + (j % 10) * 96;
          const y = EY + Math.floor(j / 10) * 70;
          const c = n % 4 === 0 ? ease(f, crossT(n), 10) : 0;
          const a3 = n3.includes(n) ? ease(f, r3(n), 10) : 0;
          const a5 = n5.includes(n) ? ease(f, r5(n), 10) : 0;
          const dbl = (n === 30 || n === 90) ? pulse(f, s(3, 0.1), 40) : 0;
          return (
            <div key={n}>
              <Cell x={x} y={y} w={96} h={70} v={n} size={48} fill={c > 0 ? `rgba(138,145,160,${0.2 * c})` : C.card} color={c > 0 ? C.muted : INK} opacity={1 - 0.5 * c} strike={c > 0.5} />
              {a3 > 0 && <div style={{ position: 'absolute', left: x - 2, top: y - 2, width: 96, height: 70, boxSizing: 'border-box', border: `6px solid ${ORG}`, borderRadius: 16, opacity: a3, transform: `scale(${1 + 0.12 * dbl})` }} />}
              {a5 > 0 && <div style={{ position: 'absolute', left: x + 6, top: y + 5, width: 84, height: 58, boxSizing: 'border-box', border: `6px solid ${BLU}`, borderRadius: 12, opacity: a5, transform: `scale(${1 + 0.12 * dbl})` }} />}
            </div>
          );
        })}
      </H>
      <Tag x={1400} y={500} w={480} t={s(3, 0.3)} size={50} color={GOLD} out={o}>30 and 90 are in both: +2</Tag>
      <TS x={960} y={700} size={80} center color={OK} out={o} steps={[[s(4, 0.05), T`25`], [s(4, 0.3), T`25-8`], [s(4, 0.5), T`25-8-5`], [s(4, 0.65), T`25-8-5+2`], [s(4, 0.85), T`25-8-5+2=14`]]} />
      <Card x={310} y={300} w={1300} size={64} t={s(5, 0.3)} border={VIO}>
        <div style={{ color: VIO, fontWeight: 900 }}>When to pick it?</div>
        <div>Long list: cross out, then add back what was crossed twice.</div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; v: string; text: string; t: number; out?: number; y?: number }> = ({ letter, v, text, t, out, y = 130 }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '14px 34px', display: 'flex', alignItems: 'center', gap: 28, fontSize: 52, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{letter} · {v}</div>
      <div>{text}</div>
    </div>
  </H>
);
const B13 = [1, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {/* E 50 */}
      <TrapCard letter="E" v="50" text="every even n" t={s(0, 0.2)} out={s(2, 0)} />
      <TS x={960} y={330} size={64} center out={s(2, 0)} steps={[[s(0, 0.55), T`\text{even }n:\ \ 15\mid a_n\ \text{ and }\ 15\mid a_{60}`]]} />
      <MkAt x={1520} y={325} ok t={s(0, 0.85)} size={64} out={s(2, 0)} />
      <TS x={960} y={470} size={64} center out={s(2, 0)} steps={[[s(1, 0.25), T`n=4:\ \ \gcd(a_4,a_{60})=a_4=${col(RED, '255')}\ne15`]]} />
      <MkAt x={1800} y={462} ok={false} t={s(1, 0.7)} size={64} out={s(2, 0)} />
      {/* D 26 */}
      <TrapCard letter="D" v="26" text="n with nothing shared with 60" t={s(2, 0.1)} out={s(3, 0)} />
      <TS x={960} y={340} size={68} center out={s(3, 0)} steps={[[s(2, 0.4), T`\gcd(n,60)=1:\ \ 26\text{ values}`]]} />
      <TS x={960} y={470} size={68} center out={s(3, 0)} steps={[[s(2, 0.7), T`\gcd=a_1=${col(RED, '3')}\ne15`]]} />
      <MkAt x={1380} y={465} ok={false} t={s(2, 0.85)} size={64} out={s(3, 0)} />
      {/* B 13 */}
      <TrapCard letter="B" v="13" text="only 1 and the primes" t={s(3, 0.1)} out={s(4, 0)} />
      {B13.map((m, i) => (
        <H key={m} t={s(3, 0.2 + i * 0.03)} out={s(4, 0)}>
          <div style={{ position: 'absolute', left: 100 + i * 122, top: 300, width: 112, height: 84, boxSizing: 'border-box', background: C.card, border: `5px solid ${RED}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{m}</div>
        </H>
      ))}
      <TS x={960} y={430} size={68} center out={s(4, 0)} steps={[[s(3, 0.5), T`1+12\text{ primes}=${col(RED, '13')}`]]} />
      <H t={s(3, 0.68)} out={s(4, 0)}>
        <div style={{ position: 'absolute', left: 100 + 13 * 122, top: 300, width: 112, height: 84, boxSizing: 'border-box', background: OK, border: `5px solid ${OK}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: '#fff' }}>49</div>
      </H>
      <TS x={960} y={560} size={68} center color={OK} out={s(4, 0)} steps={[[s(3, 0.78), T`49=7\times7\ \ \Rightarrow\ \ 13+1=14`]]} />
      {/* A 7 */}
      <TrapCard letter="A" v="7" text="stopped too early" t={s(4, 0.1)} />
      <TS x={960} y={340} size={68} center out={s(4, 0.98)} steps={[[s(4, 0.4), T`m\le25\ \ (\text{only }n\le50)\ \to\ ${col(RED, '7')}`]]} />
      <TS x={960} y={470} size={68} center color={OK} steps={[[s(4, 0.65), T`m\le50\ \ (n\le100)`]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={110} y={130} w={1700} tex={64} variant e={[s(0, 0.6), s(0, 0.85), s(1, 0.3), s(1, 0.55), s(1, 0.8)]} />
      <Strip vals={B_VALS} letter="b" op="×2 + 1" y={700} t={s(0, 0.5)} arrowsAt={s(0, 0.7)} labelsAt={s(0, 0.7)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QSmall variant />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);
const MG = (m: number) => ({ x: 330 + (m - 1) * 84, y: 600 });
const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const surv = [1, 5, 7, 11, 13];
  const end = s(3, 0.88);
  return (
    <>
      <TS x={110} y={140} size={64} steps={[[s(0, 0.15), T`+1:\ \ 2,\ 4,\ 8,\ 16`]]} />
      <Boxed x={1260} y={128} tex={T`b_n=2^n-1`} t={s(0, 0.6)} color={GRN} size={64} />
      <TS x={110} y={260} size={64} steps={[[s(1, 0.3), T`\gcd(b_n,b_{12})=b_{\gcd(n,12)}`]]} />
      <TS x={1330} y={260} size={64} steps={[[s(1, 0.75), T`b_2=3`]]} />
      <TS x={110} y={380} size={64} steps={[[s(2, 0.3), T`\gcd(n,12)=2\ \Rightarrow\ n=2m`]]} />
      <TS x={110} y={480} size={64} steps={[[s(2, 0.65), T`\gcd(m,6)=1,\ \ 1\le m\le15`]]} />
      <H t={s(3, 0.05)}>
        {range(15).map((j) => {
          const m = j + 1;
          const si = surv.indexOf(m);
          const lt = si >= 0 ? ease(f, s(3, 0.3 + si * 0.11), 10) : 0;
          const grey = si < 0 ? ease(f, s(3, 0.15), 14) : 0;
          return <Cell key={m} x={MG(m).x} y={MG(m).y} w={84} h={84} v={m} size={48} fill={lt > 0 ? OK : grey > 0 ? `rgba(138,145,160,${0.18 * grey})` : C.card} color={lt > 0 ? '#fff' : grey > 0 ? C.muted : INK} border={lt > 0 ? OK : C.line} opacity={1 - 0.45 * grey} />;
        })}
      </H>
      <H t={s(3, 0.85)}>
        <div style={{ position: 'absolute', left: 960, top: 715, transform: 'translateX(-50%)', background: OK, color: '#fff', borderRadius: 30, padding: '4px 44px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 0 34px rgba(33,196,93,0.5)' }}>5 values</div>
      </H>
      <Chime at={end} />
      <Confetti x={1560} y={620} start={end} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Boxed x={960} y={170} tex={T`a_n+1=4^n`} t={s(0, 0.4)} color={GRN} size={96} />
      <Boxed x={960} y={400} tex={T`\gcd(4^a-1,\ 4^b-1)=4^{\gcd(a,b)}-1`} t={s(1, 0.2)} color={VIO} size={72} />
      <Boxed x={960} y={600} tex={T`\gcd(a_n,a_{60})=a_{\gcd(n,60)}`} t={s(1, 0.65)} color={GOLD} size={72} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-closed': Sol1Closed,
  'sol1-shrink': Sol1Shrink,
  'sol1-rule': Sol1Rule,
  'sol1-count': Sol1Count,
  'sol2-base4': Sol2Base4,
  'sol2-cross': Sol2Cross,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the term strip with ×4 + 3 arrows and a gold gcd = ? bridge from 15 to a60.
export const Thumb: React.FC = () => {
  const tile = (x: number, y: number, w: number, v: React.ReactNode, color = INK, bd = C.line) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 120, boxSizing: 'border-box', background: C.card, border: `7px solid ${bd}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color, boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>{v}</div>
  );
  const arc = (x1: number, x2: number, y: number) => <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 60} ${x2} ${y}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Hidden', <span key="t" style={{ color: VIO }}>Pattern?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={600}>
          {arc(105, 290, 110)}
          {arc(390, 535, 110)}
          <path d="M 345 262 Q 430 330 520 440" fill="none" stroke={GOLD} strokeWidth={12} strokeDasharray="20 16" strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: 110, top: 18, fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>×4+3</div>
        <div style={{ position: 'absolute', left: 375, top: 18, fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>×4+3</div>
        {tile(0, 130, 150, '3')}
        {tile(260, 130, 160, '15', GRN, GRN)}
        {tile(490, 130, 170, '63')}
        <div style={{ position: 'absolute', left: 0, top: 320, display: 'flex', gap: 22 }} />
        {tile(0, 330, 200, '255')}
        {tile(230, 330, 110, '…', C.muted)}
        {tile(430, 450, 230, <Tex tex={T`a_{60}`} size={80} color={VIO} />, VIO, VIO)}
        <div style={{ position: 'absolute', left: 90, top: 470, background: GOLD, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', transform: 'rotate(-4deg)' }}>gcd = ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
