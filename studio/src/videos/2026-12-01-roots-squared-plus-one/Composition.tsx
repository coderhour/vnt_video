import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-roots-squared-plus-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // the roots / Vieta facts
const GRN = C.primary; // the "squares" facts
const BLU = C.blue; // the bottom
const OK = C.green;
const RED = C.red;
const MUT = C.muted;

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - 22 * Math.cos(ang + a), hy = (a: number) => ey - 22 * Math.sin(ang + a);
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={`${hx(0.5)},${hy(0.5)} ${ex},${ey} ${hx(-0.5)},${hy(-0.5)}`} />}
      </g>
    </Ov>
  );
};

// ---------- the "sealed" chips: a ? b ? c ? ----------
const Lock: React.FC<{ color: string; s?: number }> = ({ color, s = 1 }) => (
  <svg width={34 * s} height={42 * s} viewBox="0 0 34 42" style={{ display: 'block' }}>
    <rect x={3} y={18} width={28} height={22} rx={5} fill={color} />
    <path d="M9 18 V13 a8 8 0 0 1 16 0 V18" stroke={color} strokeWidth={4.5} fill="none" />
  </svg>
);
const Sealed: React.FC<{ letter: string; size?: number; color?: string; rot?: number; scale?: number }> = ({ letter, size = 64, color = VIO, rot = 0, scale = 1 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `5px solid ${color}`, borderRadius: 24, padding: '8px 28px', fontSize: size, fontWeight: 900, color, transform: `rotate(${rot}deg) scale(${scale})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
    <span style={{ fontStyle: 'italic' }}>{letter}</span>
    <span>?</span>
    <Lock color={color} s={size / 64} />
  </div>
);
const SealedRow: React.FC<{ cx: number; y: number; start: number; wobble?: [number, number]; size?: number; gap?: number; end?: number }> = ({ cx, y, start, wobble = [INF, INF], size = 64, gap = 40, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const wp = Math.max(0, Math.min(1, (f - wobble[0]) / Math.max(1, wobble[1] - wobble[0])));
  const rot = Math.sin(wp * Math.PI * 6) * 6 * Math.sin(wp * Math.PI);
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)' }}>
      <div style={{ display: 'flex', gap, ...fadeUp(f, start, 12), opacity: fade(f, start, end) }}>
        {['a', 'b', 'c'].map((l, i) => <Sealed key={l} letter={l} size={size} rot={rot * (i % 2 ? -1 : 1)} />)}
      </div>
    </div>
  );
};

// ---------- maths strings ----------
const CUBIC = T`x^3-2x^2+3x-1`;
const CUBIC2 = T`x^3-2x^2+x-1`;
const TARGET = T`\dfrac{1}{a^2+1}+\dfrac{1}{b^2+1}+\dfrac{1}{c^2+1}`;
const PAIRS_EXPR = T`a^2b^2+b^2c^2+c^2a^2`;

const CH_TEX = [T`\dfrac15`, T`\dfrac35`, T`\dfrac45`, T`\dfrac65`, T`\dfrac95`];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; ok?: number; size?: number }> = ({ x, y, show, lit = -1, ok = -1, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH_TEX.map((c, i) => {
        const on = i === lit, good = i === ok;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: good ? OK : on ? GRN : C.card, color: good || on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: good || on ? '#fff' : MUT, fontSize: 38, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {good && <span style={{ marginLeft: 14, fontSize: 56 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The full question card: prompt, cubic, target sum, choices. */
const QCard: React.FC<{ x: number; y: number; w: number; h: number; t: number; promptSize?: number; targetSize?: number; targetY: number; choicesY: number; hlCubic?: number; hlTarget?: number; lit?: number; chT: (i: number) => number }> = ({
  x, y, w, h, t, promptSize = 48, targetSize = 68, targetY, choicesY, hlCubic = INF, hlTarget = INF, lit = -1, chT,
}) => {
  const f = useCurrentFrame();
  const hc = ease(f, hlCubic, 16), ht = ease(f, hlTarget, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 28, width: w - 80, fontSize: promptSize, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, t + 4, 12) }}>
        The polynomial{' '}
        <span style={{ backgroundImage: `linear-gradient(${C.violetSoft}, ${C.violetSoft})`, backgroundSize: `${hc * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px' }}>
          <Tex tex={CUBIC} size={promptSize + 4} />
        </span>{' '}
        has roots <i>a</i>, <i>b</i>, and <i>c</i> (these may be complex numbers). What is
      </div>
      <div style={{ position: 'absolute', left: x + w / 2, top: targetY, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <div style={{ padding: '6px 26px', borderRadius: 24, border: `5px solid rgba(123,97,255,${ht})`, background: ht > 0 ? `rgba(123,97,255,${0.08 * ht})` : 'transparent', ...fadeUp(f, t + 8, 12) }}>
          <Tex tex={TARGET} size={targetSize} />
        </div>
      </div>
      <ChoiceRow x={x + 40} y={choicesY} show={chT} lit={lit} />
    </>
  );
};

// ---------- facts panel ----------
const PX = 1200, PW = 680;
const Slot: React.FC<{ y: number; tex: string; val: string; start: number; size?: number; shownFrom: number; color?: string }> = ({ y, tex, val, start, size = 48, shownFrom, color = GRN }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX + 28, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, shownFrom, 12) }}>
      <Tex tex={tex + '='} size={size} color={color} />
      {f >= start ? (
        <span style={{ display: 'inline-block', transform: `scale(${pop(f, start)})`, background: color, color: '#fff', borderRadius: 14, padding: '0 18px' }}><Tex tex={val} size={size + 8} color="#fff" /></span>
      ) : (
        <span style={{ fontSize: size, fontWeight: 900, color: MUT }}>?</span>
      )}
    </div>
  );
};
const VRow: React.FC<{ y: number; tex: string; start: number; size?: number }> = ({ y, tex, start, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: PX + 28, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}><Tex tex={tex} size={size} color={VIO} /></div>;
};

/** Compact two-block facts panel (Vieta + squares). */
const Facts: React.FC<{ start: number; end?: number; v: string[]; vT: number[]; sShow: number; s: string[]; sT: number[]; hide?: boolean }> = ({ start, end = INF, v, vT, sShow, s, sT }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = fade(f, start, end);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: PX, top: 118, width: PW, height: 722, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: PX + 28, top: 134, fontSize: 40, fontWeight: 900, color: VIO }}>From the equation</div>
      <VRow y={196} tex={T`a+b+c=${v[0]}`} start={vT[0]} />
      <VRow y={290} tex={T`ab+bc+ca=${v[1]}`} start={vT[1]} />
      <VRow y={384} tex={T`abc=${v[2]}`} start={vT[2]} />
      {f >= sShow - 1 && <div style={{ position: 'absolute', left: PX + 28, top: 490, fontSize: 40, fontWeight: 900, color: GRN, ...fadeUp(f, sShow, 12) }}>For the squares</div>}
      <Slot y={554} tex={T`a^2+b^2+c^2`} val={s[0]} start={sT[0]} shownFrom={sShow} />
      <Slot y={634} tex={T`a^2b^2+b^2c^2+c^2a^2`} val={s[1]} start={sT[1]} shownFrom={sShow} size={48} />
      <Slot y={714} tex={T`a^2b^2c^2`} val={s[2]} start={sT[2]} shownFrom={sShow} />
    </div>
  );
};

// ---------- intro ----------
const Hook: React.FC<{ cx: number; cubicY: number; cubic: string; chipsY: number; targetY: number; start: number; wobble: [number, number]; targetAt: number; size?: number }> = ({ cx, cubicY, cubic, chipsY, targetY, start, wobble, targetAt, size = 72 }) => {
  const f = useCurrentFrame();
  const p = ease(f, targetAt, 18);
  return (
    <>
      <div style={{ position: 'absolute', left: cx, top: cubicY, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><div style={fadeUp(f, start, 10)}><Tex tex={cubic} size={size} /></div></div>
      <SealedRow cx={cx} y={chipsY} start={start + 2} wobble={wobble} />
      {p > 0 && (
        <div style={{ position: 'absolute', left: cx, top: targetY + (1 - p) * 90, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: p }}>
          <Tex tex={TARGET} size={64} />
        </div>
      )}
    </>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return <Hook cx={960} cubicY={190} cubic={CUBIC} chipsY={380} targetY={560} start={0} wobble={[S(0, 0.55), S(0, 0.9)]} targetAt={S(1, 0)} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const chT = (i: number) => S(0, 0.02 + i * 0.01);
  const rd = (i: number) => S(3, [0.05, 0.28, 0.5, 0.68, 0.85][i]);
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= rd(i) && f < (i < 4 ? rd(i + 1) : S(4, 0)))[0] ?? -1;
  return (
    <>
      <QCard x={60} y={110} w={1800} h={730} t={0} targetY={330} choicesY={620} targetSize={72} hlCubic={S(0, 0.15)} hlTarget={S(2, 0.0)} lit={lit} chT={chT} />
      <Chip x={1420} y={372} start={S(1, 0.15)} end={S(2, 0)} color={VIO} size={44}>may be complex</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const xs = [260, 640, 1060, 1560];
  const hw = [30, 70, 130, 100];
  const terms = [T`a`, T`a^2`, T`a^2+1`, T`\dfrac{1}{a^2+1}`];
  const f = useCurrentFrame();
  const NL0 = 560, NL1 = 920; // x of 0 and 1 on the number line
  return (
    <>
      <Win from={0} to={S(1, 0) + 6}>
        {terms.map((t, i) => (
          <Eq key={i} x={xs[i]} y={i === 3 ? 170 : 210} tex={t} start={S(0, 0.04 + i * 0.2)} size={i === 3 ? 84 : 76} center color={i === 3 ? VIO : C.ink} />
        ))}
        {[0, 1, 2].map((i) => (
          <Arrow key={i} x1={xs[i] + hw[i] + 25} y1={250} x2={xs[i + 1] - hw[i + 1] - 25} y2={250} start={S(0, 0.14 + i * 0.2)} color={MUT} />
        ))}
        <Label x={xs[0]} y={430} start={S(0, 0.08)} size={44} color={MUT} center>a root</Label>
        <Label x={xs[1]} y={430} start={S(0, 0.28)} size={44} color={MUT} center>square it</Label>
        <Label x={xs[2]} y={430} start={S(0, 0.48)} size={44} color={MUT} center>add one</Label>
        <Label x={xs[3]} y={430} start={S(0, 0.68)} size={44} color={MUT} center>flip it</Label>
        <Chip x={960} y={540} start={S(0, 0.86)} color={GRN} size={54} center>× 3, then add them</Chip>
      </Win>
      <Win from={S(1, 0)} to={S(2, 0) + 6}>
        <Ov>
          <g stroke={C.ink} strokeWidth={6} strokeLinecap="round">
            <line x1={320} y1={480} x2={1040} y2={480} />
            <line x1={NL0} y1={462} x2={NL0} y2={498} />
            <line x1={NL1} y1={462} x2={NL1} y2={498} />
          </g>
        </Ov>
        <Label x={NL0} y={505} start={S(1, 0)} size={48} color={MUT} center>0</Label>
        <Label x={NL1} y={505} start={S(1, 0)} size={48} color={MUT} center>1</Label>
        {f >= S(1, 0.12) && (
          <div style={{ position: 'absolute', left: 560 + 0.43 * 360 - 22, top: 458, width: 44, height: 44, borderRadius: '50%', background: GRN, transform: `scale(${pop(f, S(1, 0.12))})` }} />
        )}
        <Label x={560 + 0.43 * 360} y={350} start={S(1, 0.12)} size={52} color={GRN} center>a messy decimal</Label>
        {[330, 640].map((y, i) => (
          <div key={y}>
            {f >= S(1, 0.5 + i * 0.12) && <div style={{ position: 'absolute', left: 1300 - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: VIO, transform: `scale(${pop(f, S(1, 0.5 + i * 0.12))})` }} />}
            <Label x={1350} y={y - 30} start={S(1, 0.5 + i * 0.12)} size={52} color={VIO}>complex</Label>
          </div>
        ))}
        <Label x={1300} y={470} start={S(1, 0.5)} size={40} color={MUT} center>(off the number line)</Label>
      </Win>
      <Win from={S(2, 0)}>
        <Eq x={960} y={230} tex={T`x^3\;\textcolor{#7b61ff}{\boxed{-2}}\,x^2\;\textcolor{#7b61ff}{\boxed{+3}}\,x\;\textcolor{#7b61ff}{\boxed{-1}}`} start={S(2, 0.0)} size={92} center />
        <Chip x={960} y={470} start={S(2, 0.35)} color={VIO} size={56} center>only the numbers in the equation</Chip>
        <Label x={960} y={600} start={S(2, 0.55)} size={50} color={MUT} center>no roots needed</Label>
      </Win>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  void S;
  return (
    <>
      <QCard x={60} y={110} w={1180} h={730} t={-30} promptSize={42} targetY={380} choicesY={650} targetSize={64} chT={() => -30} />
      <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
    </>
  );
};

// ---------- solution 1: Vieta ----------
const COEF_CUBIC = T`x^3\;\textcolor{#7b61ff}{\boxed{-2}}\,x^2\;\textcolor{#7b61ff}{\boxed{+3}}\,x\;\textcolor{#7b61ff}{\boxed{-1}}`;
const Sol1Vieta: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const src = [
    { y: 330, tex: T`\textcolor{#7b61ff}{-2}\,x^2`, row: T`a+b+c=2`, note: 'opposite of −2', t: S(1, 0.25) },
    { y: 470, tex: T`\textcolor{#7b61ff}{+3}\,x`, row: T`ab+bc+ca=3`, note: 'the x coefficient', t: S(2, 0.25) },
    { y: 610, tex: T`\textcolor{#7b61ff}{-1}`, row: T`abc=1`, note: 'opposite of −1', t: S(3, 0.25) },
  ];
  return (
    <>
      <Eq x={60} y={125} tex={COEF_CUBIC} start={4} size={72} />
      <div style={{ position: 'absolute', left: PX, top: 130, width: PW, height: 640, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, S(0, 0.3), 12) }} />
      <Label x={PX + 28} y={150} start={S(0, 0.35)} size={42} color={VIO}>From the equation</Label>
      {src.map((r, i) => (
        <div key={i}>
          <Eq x={110} y={r.y} tex={r.tex} start={r.t - 4} size={72} />
          <Arrow x1={470} y1={r.y + 44} x2={PX + 10} y2={r.y + 44} start={r.t} color={VIO} />
          <Label x={560} y={r.y - 22} start={r.t + 6} size={40} color={MUT}>{r.note}</Label>
          <Eq x={PX + 40} y={r.y + 4} tex={r.row} start={r.t + 10} size={60} color={VIO} />
        </div>
      ))}
    </>
  );
};

// ---------- solution 1: squares ----------
const Sol1Squares: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const X = 60;
  return (
    <>
      <Facts start={0} v={['2', '3', '1']} vT={[-99, -99, -99]} sShow={S(0, 0.55)} s={['-2', '5', '1']} sT={[S(2, 0.85), S(5, 0.88), S(6, 0.85)]} />
      {/* L1 */}
      <Win from={0} to={S(1, 0) + 4}>
        <Eq x={X} y={200} tex={T`a^2,\quad b^2,\quad c^2`} start={S(0, 0.3)} size={88} color={GRN} />
        <Label x={X} y={340} start={S(0, 0.5)} size={46} color={MUT}>the same three facts, for the squares</Label>
      </Win>
      {/* L2 + L3 : sum of squares */}
      <Eq x={X} y={150} tex={T`(a+b+c)^2=(a^2+b^2+c^2)`} start={S(1, 0.2)} end={S(3, 0) + 4} size={56} />
      <Eq x={X + 260} y={240} tex={T`+\,2(ab+bc+ca)`} start={S(1, 0.35)} end={S(3, 0) + 4} size={56} />
      <Eq x={X} y={355} tex={T`2^2=(a^2+b^2+c^2)+2\cdot3`} start={S(2, 0.0)} end={S(4, 0) + 4} size={56} />
      <Eq x={X} y={460} tex={T`4=(a^2+b^2+c^2)+6`} start={S(2, 0.12)} end={S(4, 0) + 4} size={56} />
      <Eq x={X} y={575} tex={T`a^2+b^2+c^2=-2`} start={S(2, 0.5)} end={S(4, 0) + 4} size={64} color={GRN} />
      <Chip x={X} y={720} start={S(3, 0.1)} end={S(4, 0) + 4} color={GRN} soft size={44}>complex roots can square to negatives</Chip>
      {/* L5 : square the pair products */}
      <Eq x={X} y={150} tex={T`(ab+bc+ca)^2=${PAIRS_EXPR}`} start={S(4, 0.08)} end={S(5, 0) + 4} size={52} />
      <Label x={X + 600} y={238} start={S(4, 0.1)} end={S(5, 0) + 4} size={38} color={GRN}>the squared pairs</Label>
      <Eq x={X + 150} y={290} tex={T`+\,2(ab\cdot bc+bc\cdot ca+ca\cdot ab)`} start={S(4, 0.2)} end={S(5, 0) + 4} size={52} />
      <Eq x={X} y={430} tex={T`ab\cdot bc=\textcolor{#7b61ff}{abc}\cdot b`} start={S(4, 0.4)} end={S(5, 0) + 4} size={60} />
      <Eq x={X} y={560} tex={T`2(\dots)=2\,\textcolor{#7b61ff}{abc}\,(a+b+c)`} start={S(4, 0.62)} end={S(5, 0) + 4} size={60} />
      {/* L6 */}
      <Eq x={X} y={200} tex={T`3^2=\text{squared pairs}+2\cdot1\cdot2`} start={S(5, 0.0)} end={S(6, 0) + 4} size={56} />
      <Eq x={X} y={320} tex={T`9=\text{squared pairs}+2\cdot1\cdot2`} start={S(5, 0.12)} end={S(6, 0) + 4} size={56} />
      <Eq x={X} y={440} tex={T`\text{squared pairs}=5`} start={S(5, 0.6)} end={S(6, 0) + 4} size={64} color={GRN} />
      {/* L7 */}
      <Eq x={X} y={240} tex={T`a^2b^2c^2=(abc)^2`} start={S(6, 0.1)} size={64} />
      <Eq x={X} y={370} tex={T`=1^2=1`} start={S(6, 0.45)} size={64} color={GRN} />
    </>
  );
};

// ---------- solution 1: combine ----------
const Sol1Combine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const X = 60;
  const BOT = T`(a^2+1)(b^2+1)(c^2+1)`;
  const fin = S(7, 0);
  const lit = f >= S(7, 0.7) ? 2 : -1;
  return (
    <>
      <Win from={0} to={fin}>
        <Facts start={0} end={fin} v={['2', '3', '1']} vT={[-99, -99, -99]} sShow={-99} s={['-2', '5', '1']} sT={[-99, -99, -99]} />
        {/* L1 : one fraction */}
        <Win from={0} to={S(1, 0.0) + 4}>
          <Eq x={X + 5} y={160} tex={TARGET} start={4} size={52} />
          <Eq x={X} y={330} tex={T`=\dfrac{\begin{array}{l}(b^2+1)(c^2+1)\\+(a^2+1)(c^2+1)\\+(a^2+1)(b^2+1)\end{array}}{${BOT}}`} start={S(0, 0.45)} size={48} />
        </Win>
        {/* L2-L3 : the bottom */}
        <Eq x={X} y={150} tex={T`\text{bottom}=${BOT}`} start={S(1, 0.0)} end={S(3, 0) + 4} size={52} color={BLU} />
        <Eq x={X + 40} y={270} tex={T`=a^2b^2c^2+(${PAIRS_EXPR})`} start={S(1, 0.45)} end={S(3, 0) + 4} size={52} color={GRN} />
        <Eq x={X + 40} y={380} tex={T`\quad+(a^2+b^2+c^2)+1`} start={S(1, 0.65)} end={S(3, 0) + 4} size={52} color={GRN} />
        <Eq x={X + 40} y={520} tex={T`=1+5+(-2)+1`} start={S(2, 0.3)} end={S(3, 0) + 4} size={60} />
        <Eq x={X + 40} y={640} tex={T`=5`} start={S(2, 0.65)} end={S(3, 0) + 4} size={72} color={BLU} />
        <Chip x={X} y={130} start={S(3, 0.0)} color={BLU} size={48}>bottom = 5</Chip>
        {/* L4-L5 : the top */}
        <Eq x={X} y={255} tex={T`\text{top}=`} start={S(3, 0.05)} end={S(5, 0) + 4} size={56} />
        <Eq x={X + 200} y={255} tex={T`(b^2+1)(c^2+1)`} start={S(3, 0.05)} end={S(5, 0) + 4} size={52} />
        <Eq x={X + 200} y={340} tex={T`+(a^2+1)(c^2+1)`} start={S(3, 0.1)} end={S(5, 0) + 4} size={52} />
        <Eq x={X + 200} y={425} tex={T`+(a^2+1)(b^2+1)`} start={S(3, 0.15)} end={S(5, 0) + 4} size={52} />
        <Box x={X + 185} y={242} w={450} h={92} start={S(3, 0.4)} end={S(5, 0) + 4} color={OK} fill="rgba(33,196,93,0.08)" width={5} />
        <Eq x={X} y={600} tex={T`(b^2+1)(c^2+1)=b^2c^2+b^2+c^2+1`} start={S(4, 0.35)} end={S(5, 0) + 4} size={56} />
        {/* L6 : three expansions */}
        <Eq x={X + 20} y={250} tex={T`\textcolor{#7b61ff}{b^2c^2}+\textcolor{#0cc281}{b^2}+\textcolor{#0cc281}{c^2}+\textcolor{#8a91a0}{1}`} start={S(5, 0.05)} size={64} />
        <Eq x={X + 20} y={355} tex={T`\textcolor{#7b61ff}{a^2c^2}+\textcolor{#0cc281}{a^2}+\textcolor{#0cc281}{c^2}+\textcolor{#8a91a0}{1}`} start={S(5, 0.2)} size={64} />
        <Eq x={X + 20} y={460} tex={T`\textcolor{#7b61ff}{a^2b^2}+\textcolor{#0cc281}{a^2}+\textcolor{#0cc281}{b^2}+\textcolor{#8a91a0}{1}`} start={S(5, 0.35)} size={64} />
        <Eq x={X} y={600} tex={T`\text{top}=(\text{squared pairs})+2(a^2+b^2+c^2)+3`} start={S(5, 0.6)} size={46} />
        {/* L7 */}
        <Eq x={X + 80} y={710} tex={T`=5+2(-2)+3=4`} start={S(6, 0.35)} size={64} color={OK} />
      </Win>
      {/* L8 : the answer */}
      <Win from={fin - 4}>
        <Eq x={960} y={170} tex={T`\dfrac{\text{top}}{\text{bottom}}=\dfrac{4}{5}`} start={S(7, 0.1)} size={130} center color={OK} />
        <div style={{ position: 'absolute', left: 0, top: 0 }}>
          <ChoiceRow x={330} y={560} show={() => -30} ok={lit} size={64} />
        </div>
      </Win>
      <Chime start={S(7, 0.92)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const X = 60;
  const key1 = S(1, 0.55);
  const dropY = (k: number) => 250 + (600 - 250) * ease(f, S(9, 0.1 + k * 0.1), 22);
  return (
    <>
      <Eq x={1090} y={125} tex={T`\text{want: }\ ${TARGET}`} start={4} end={S(11, 0) + 4} size={44} />
      {/* L1 */}
      <Win from={0} to={S(2, 0) + 4}>
        {['a', 'b', 'c'].map((l, i) => (
          <Chip key={l} x={150 + i * 380} y={300} start={S(0, 0.25 + i * 0.12)} color={VIO} soft size={56}><Tex tex={`${l}^2+1`} size={56} color={VIO} /></Chip>
        ))}
        <Arrow x1={1190} y1={330} x2={1300} y2={330} start={S(0, 0.7)} color={MUT} />
      </Win>
      <Label x={1330} y={300} start={S(0, 0.75)} end={S(2, 0) + 4} size={44} color={C.ink} w={540}>roots of a new cubic?</Label>
      {/* L2 : z */}
      <Eq x={X + 100} y={500} tex={T`z=a^2+1`} start={S(1, 0.2)} end={S(2, 0) + 4} size={72} />
      <Eq x={X + 100} y={620} tex={T`a^2=z-1`} start={S(1, 0.6)} end={S(2, 0) + 4} size={72} />
      {/* sidebar key */}
      <Win from={S(2, 0)} to={S(9, 0) + 4}>
        <Box x={1440} y={290} w={440} h={250} start={S(2, 0)} color={VIO} width={5} />
        <Label x={1470} y={300} start={S(2, 0)} size={38} color={VIO}>our new number</Label>
        <Eq x={1470} y={355} tex={T`z=a^2+1`} start={S(2, 0)} size={52} />
        <Eq x={1470} y={445} tex={T`a^2=z-1`} start={S(2, 0)} size={52} />
      </Win>
      {/* L3 */}
      <Eq x={X} y={260} tex={T`a^3-2a^2+3a-1=0`} start={S(2, 0.0)} end={S(5, 0) + 4} size={60} />
      <Eq x={X} y={380} tex={T`\textcolor{#7b61ff}{a^3+3a}=\textcolor{#0cc281}{2a^2+1}`} start={S(2, 0.45)} end={S(5, 0) + 4} size={60} />
      <Label x={X} y={490} start={S(2, 0.7)} end={S(3, 0) + 4} size={40} color={MUT}><span style={{ color: VIO }}>odd powers</span> on the left, <span style={{ color: GRN }}>even powers</span> on the right</Label>
      {/* L4 */}
      <Eq x={X} y={510} tex={T`\textcolor{#7b61ff}{a^3+3a}=a(a^2+3)=a(z+2)`} start={S(3, 0.25)} end={S(5, 0) + 4} size={60} />
      {/* L5 */}
      <Eq x={X} y={640} tex={T`\textcolor{#0cc281}{2a^2+1}=2(z-1)+1=2z-1`} start={S(4, 0.25)} end={S(5, 0) + 4} size={60} />
      <Eq x={X} y={760} tex={T`a(z+2)=2z-1`} start={S(4, 0.72)} end={S(5, 0) + 4} size={60} color={OK} />
      {/* L6 */}
      <Eq x={X} y={250} tex={T`a(z+2)=2z-1`} start={S(5, 0.0)} end={S(6, 0) + 4} size={60} />
      <Eq x={X} y={380} tex={T`a^2(z+2)^2=(2z-1)^2`} start={S(5, 0.3)} end={S(6, 0) + 4} size={60} />
      <Eq x={X} y={510} tex={T`(z-1)(z+2)^2=(2z-1)^2`} start={S(5, 0.62)} end={S(6, 0) + 4} size={60} />
      {/* L7 */}
      <Box x={X - 20} y={300} w={1080} h={130} start={S(6, 0.1)} end={S(7, 0) + 4} color={VIO} width={5} />
      <Eq x={X} y={320} tex={T`(z-1)(z+2)^2=(2z-1)^2`} start={S(6, 0.05)} end={S(7, 0) + 4} size={70} />
      <Label x={X} y={470} start={S(6, 0.4)} end={S(7, 0) + 4} size={44} color={MUT}>now a shows up only as a², and a² = z − 1</Label>
      {/* L8 */}
      <Eq x={X} y={240} tex={T`(z-1)(z+2)^2=(2z-1)^2`} start={S(7, 0.0)} end={S(8, 0) + 4} size={56} />
      <Eq x={X} y={360} tex={T`(z+2)^2=z^2+4z+4`} start={S(7, 0.05)} end={S(8, 0) + 4} size={52} color={MUT} />
      <Eq x={X} y={490} tex={T`z^3+3z^2-4=4z^2-4z+1`} start={S(7, 0.45)} end={S(8, 0) + 4} size={64} />
      {/* L9 */}
      <Eq x={X} y={290} tex={T`z^3+3z^2-4-(4z^2-4z+1)=0`} start={S(8, 0.0)} size={56} end={S(9, 0) + 4} />
      <Box x={X + 20} y={420} w={850} h={130} start={S(8, 0.5)} color={OK} fill="rgba(33,196,93,0.08)" end={S(13, 0) + 4} width={6} />
      <Eq x={X + 60} y={440} tex={T`z^3-z^2+4z-5=0`} start={S(8, 0.45)} end={S(13, 0) + 4} size={72} />
      {/* L10-L11 : the chips drop in */}
      {['a', 'b', 'c'].map((l, i) => {
        const p = f >= S(9, 0.1 + i * 0.1) ? 1 : 0;
        if (!p || f >= S(11, 0) + 4) return null;
        return (
          <div key={l} style={{ position: 'absolute', left: 150 + i * 380, top: dropY(i), opacity: ease(f, S(9, 0.1 + i * 0.1), 8) * (1 - ease(f, S(11, 0) - 4, 8)) }}>
            <Chip x={0} y={0} start={S(9, 0.1 + i * 0.1)} color={VIO} soft size={56}><Tex tex={`${l}^2+1`} size={56} color={VIO} /></Chip>
          </div>
        );
      })}
      <Label x={940} y={470} start={S(9, 0.4)} end={S(11, 0) + 4} size={48} color={VIO}>← these are its three roots</Label>
      <Label x={X} y={720} start={S(10, 0.15)} end={S(11, 0) + 4} size={50} color={C.ink}>Each one solves it, and a cubic has only 3 roots.</Label>
      {/* L12 */}
      <Eq x={X} y={150} tex={T`\dfrac1{z_1}+\dfrac1{z_2}+\dfrac1{z_3}=\dfrac{z_1z_2+z_2z_3+z_3z_1}{z_1z_2z_3}`} start={S(11, 0.15)} end={S(13, 0) + 4} size={60} />
      <Label x={X} y={330} start={S(11, 0.55)} end={S(13, 0) + 4} size={44} color={MUT}>pair products over the product</Label>
      {/* L13 */}
      <Eq x={X} y={600} tex={T`z_1z_2+z_2z_3+z_3z_1=4`} start={S(12, 0.12)} end={S(13, 0) + 4} size={60} color={VIO} />
      <Label x={1010} y={612} start={S(12, 0.14)} end={S(13, 0) + 4} size={40} color={MUT}>from +4z</Label>
      <Eq x={X} y={700} tex={T`z_1z_2z_3=5`} start={S(12, 0.35)} end={S(13, 0) + 4} size={60} color={VIO} />
      <Label x={640} y={712} start={S(12, 0.37)} end={S(13, 0) + 4} size={40} color={MUT}>opposite of −5</Label>
      <Eq x={1400} y={510} tex={T`\dfrac45`} start={S(12, 0.7)} end={S(13, 0) + 4} size={110} color={OK} />
      {/* L14 */}
      <Win from={S(13, 0)}>
        <Box x={190} y={430} w={1540} h={190} start={S(13, 0.1)} color={VIO} fill="#fff" />
        <div style={{ position: 'absolute', left: 190, top: 430, width: 1540, height: 190, padding: '0 50px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: VIO, textAlign: 'center', lineHeight: 1.2, opacity: ease(f, S(13, 0.15), 12) }}>
          same-shape bottoms → make that shape your new unknown
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const REF_ROWS = [
  { tex: (c: string[]) => T`\textcolor{${c[0]}}{b^2c^2}+\textcolor{${c[1]}}{b^2}+\textcolor{${c[1]}}{c^2}+\textcolor{${c[2]}}{1}` },
  { tex: (c: string[]) => T`\textcolor{${c[0]}}{a^2c^2}+\textcolor{${c[1]}}{a^2}+\textcolor{${c[1]}}{c^2}+\textcolor{${c[2]}}{1}` },
  { tex: (c: string[]) => T`\textcolor{${c[0]}}{a^2b^2}+\textcolor{${c[1]}}{a^2}+\textcolor{${c[1]}}{b^2}+\textcolor{${c[2]}}{1}` },
];
const TrapCard: React.FC<{ y: number; letter: string; tex: string; start: number; end: number; note?: string; noteAt?: number }> = ({ y, letter, tex, start, end, note, noteAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={540} y={y} w={1340} h={160} start={start} end={end} color={RED} width={5}>
        <div style={{ position: 'absolute', left: 24, top: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 56, fontWeight: 900, color: RED, width: 50 }}>{letter}</span>
          <Tex tex={tex} size={56} />
          <span style={{ fontSize: 64, fontWeight: 900, color: RED }}>✗</span>
        </div>
      </Box>
      {note && f >= noteAt && f < end && <Label x={1600} y={y + 60} start={noteAt} end={end} size={36} color={RED}>{note}</Label>}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const cards = S(5, 0);
  const onesOnly = f >= S(2, 0) && f < S(3, 0);
  const col = onesOnly ? ['#c3c8d4', '#c3c8d4', RED] : ['#7b61ff', '#0cc281', '#8a91a0'];
  const big = f >= cards;
  return (
    <>
      {/* reference: small, left */}
      {!big && REF_ROWS.map((r, i) => (
        <Eq key={i} x={50} y={170 + i * 110} tex={r.tex(col)} start={4} end={cards + 4} size={48} />
      ))}
      {!big && <Label x={50} y={130} start={4} end={cards + 4} size={36} color={MUT}>the top, expanded</Label>}
      <TrapCard y={130} letter="A" tex={T`\dfrac{1}{(a^2+1)(b^2+1)(c^2+1)}=\dfrac15`} start={S(0, 0.25)} end={cards + 4} note="the top isn't 1" noteAt={S(1, 0.1)} />
      <TrapCard y={310} letter="B" tex={T`\dfrac{1+1+1}{5}=\dfrac35`} start={S(2, 0.2)} end={cards + 4} />
      <TrapCard y={490} letter="D" tex={T`\dfrac{5+(-2)+3}{5}=\dfrac65`} start={S(3, 0.2)} end={cards + 4} />
      <TrapCard y={670} letter="E" tex={T`\dfrac{2\cdot5+2(-2)+3}{5}=\dfrac95`} start={S(4, 0.2)} end={cards + 4} />
      {/* L6 */}
      <Win from={cards}>
        {REF_ROWS.map((r, i) => (
          <Eq key={i} x={420} y={150 + i * 120} tex={r.tex(['#7b61ff', '#0cc281', '#8a91a0'])} start={cards + 4 + i * 4} size={72} />
        ))}
        <Label x={1130} y={165} start={cards + 20} size={44} color={GRN}>each square: in 2 rows</Label>
        <Label x={1130} y={285} start={cards + 30} size={44} color={VIO}>each squared pair: in 1 row</Label>
        <Eq x={420} y={560} tex={T`5+2(-2)+3=4`} start={cards + 50} size={80} color={OK} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return <Hook cx={960} cubicY={190} cubic={CUBIC2} chipsY={380} targetY={560} start={0} wobble={[INF, INF]} targetAt={S(1, 0)} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Hook cx={560} cubicY={190} cubic={CUBIC2} chipsY={380} targetY={560} start={-30} wobble={[INF, INF]} targetAt={-30} size={64} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const X = 60;
  return (
    <>
      <Facts start={0} v={['2', '1', '1']} vT={[S(0, 0.25), S(0, 0.45), S(0, 0.7)]} sShow={S(1, 0.0)} s={['2', '-3', '1']} sT={[S(1, 0.35), S(1, 0.85), S(1, 0.98)]} />
      <Eq x={X} y={150} tex={T`x^3-2x^2+x-1`} start={4} size={64} color={MUT} />
      <Eq x={X} y={290} tex={T`a^2+b^2+c^2=4-2=2`} start={S(1, 0.2)} size={60} />
      <Eq x={X} y={410} tex={T`\text{squared pairs}=1-4=-3`} start={S(1, 0.62)} size={60} />
      <Eq x={X} y={540} tex={T`\text{Bottom: }1-3+2+1=1`} start={S(2, 0.25)} size={60} color={BLU} />
      <Eq x={X} y={660} tex={T`\text{Top: }-3+4+3=4`} start={S(2, 0.65)} size={60} color={OK} />
      <Win from={S(3, 0)}>
        <div style={{ position: 'absolute', left: 30, top: 100, width: 1170, height: 750, background: C.bg }} />
        <Eq x={620} y={220} tex={T`\dfrac{\text{top}}{\text{bottom}}=\dfrac{4}{1}`} start={S(3, 0.2)} size={110} center />
        <Badge x={620} y={650} value="4" start={S(3, 0.55)} r={120} />
      </Win>
      <Chime start={S(3, 0.93)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={S(2, 0) + 12}>
        {[T`a+b+c`, T`ab+bc+ca`, T`abc`].map((t, i) => (
          <Chip key={i} x={[420, 960, 1450][i]} y={160} start={S(0, 0.45 + i * 0.12)} color={VIO} soft size={56} center><Tex tex={t} size={56} color={VIO} /></Chip>
        ))}
        <Label x={960} y={270} start={S(0, 0.6)} size={44} color={VIO} center>the only three numbers we use</Label>
        <Box x={470} y={350} w={980} h={150} start={S(0, 0.1)} color={GRN} fill="rgba(12,194,129,0.10)" width={5} />
        <Label x={960} y={392} start={S(0, 0.1)} size={54} color={GRN} center>top (a number from Vieta)</Label>
        <Box x={470} y={520} w={980} h={150} start={S(0, 0.2)} color={BLU} fill="rgba(60,131,246,0.10)" width={5} />
        <Label x={960} y={562} start={S(0, 0.2)} size={54} color={BLU} center>bottom (a number from Vieta)</Label>
        <SealedRow cx={960} y={715} start={S(1, 0.0)} />
      </Win>
      <SignOff start={S(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-vieta': Sol1Vieta,
  'sol1-squares': Sol1Squares,
  'sol1-combine': Sol1Combine,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the target sum big, three sealed roots above it. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', 'it’s', <span key="u" style={{ color: RED }}>1/5?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
        {['a', 'b', 'c'].map((l) => <Sealed key={l} letter={l} size={44} />)}
      </div>
      <Tex tex={T`\dfrac{1}{a^2+1}`} size={68} />
      <Tex tex={T`+\,\dfrac{1}{b^2+1}`} size={68} />
      <Tex tex={T`+\,\dfrac{1}{c^2+1}`} size={68} />
    </div>
  </ThumbFrame>
);

export type { Scene };
