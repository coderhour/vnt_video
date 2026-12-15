import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-hexagon-corner-hug';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const MET = '#8d9ab3';
const PALE = 'rgba(12,194,129,0.15)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const lin = (f: number, a: number, d: number) => Math.min(1, Math.max(0, (f - a) / d));

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = INK, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A label centred on (x, y): vertex letters, angle values, small tags. `bg` puts it on a white pill. */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; bg?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, bg = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.1,
      ...(bg ? { background: '#fff', borderRadius: 16, padding: '2px 16px', boxShadow: '0 3px 10px rgba(30,40,80,0.12)' } : {}) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- svg pieces (screen coordinates) ----------
type V2 = [number, number];
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const unit = (a: V2, b: V2): V2 => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const mid = (a: V2, b: V2): V2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const add = (a: V2, b: V2, k = 1): V2 => [a[0] + b[0] * k, a[1] + b[1] * k];

const Seg: React.FC<{ a: V2; b: V2; start: number; dur?: number; end?: number; color: string; w?: number; dash?: string; op?: number }> = ({
  a, b, start, dur = 16, end = INF, color, w = 6, dash, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op * (1 - ease(f, end - 8, 8))} />;
};
const Dot: React.FC<{ p: V2; start: number; end?: number; color: string; r?: number }> = ({ p, start, end = INF, color, r = 11 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} opacity={1 - ease(f, end - 8, 8)} />;
};
const Poly: React.FC<{ pts: V2[]; start: number; end?: number; fill: string; stroke?: string; w?: number }> = ({ pts, start, end = INF, fill, stroke, w = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" opacity={ease(f, start, 12) * (1 - ease(f, end - 8, 8))} />;
};
/** Arc of radius r about c, angles in degrees (0 = right, positive = clockwise on screen). */
const Arc: React.FC<{ c: V2; r: number; a0: number; a1: number; start: number; end?: number; color: string; w?: number }> = ({ c, r, a0, a1, start, end = INF, color, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rad = (d: number) => (d * Math.PI) / 180;
  const p0 = [c[0] + r * Math.cos(rad(a0)), c[1] + r * Math.sin(rad(a0))];
  const p1 = [c[0] + r * Math.cos(rad(a1)), c[1] + r * Math.sin(rad(a1))];
  return <path d={`M${p0[0]} ${p0[1]} A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={ease(f, start, 10) * (1 - ease(f, end - 8, 8))} />;
};
/** Right-angle square at t, between directions u and v. */
const RMark: React.FC<{ t: V2; u: V2; v: V2; s?: number; start: number; end?: number }> = ({ t, u, v, s = 30, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = add(t, u, s), b = add(a, v, s), c = add(t, v, s);
  return <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]}`} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, start, 8) * (1 - ease(f, end - 8, 8))} />;
};
/** Small tick across the middle of a segment (equal-length mark). */
const Tick: React.FC<{ a: V2; b: V2; start: number; color?: string }> = ({ a, b, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = mid(a, b);
  const u = unit(a, b);
  const n: V2 = [-u[1], u[0]];
  const p = add(m, n, 16), q = add(m, n, -16);
  return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={ease(f, start, 8)} />;
};

// ---------- the hexagon figure (model coordinates, px on the 1920x1080 frame) ----------
type Tf = { s: number; x: number; y: number };
const mixTf = (a: Tf, b: Tf, m: number): Tf => ({ s: a.s + (b.s - a.s) * m, x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m });
const pt = (tf: Tf, p: V2): V2 => [tf.x + tf.s * p[0], tf.y + tf.s * p[1]];
const mixP = (a: V2, b: V2, m: number): V2 => [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m];
// pre-pause: OFF-scale on purpose (top and bottom sides 0.65 of the slanted ones), true 120-degree corners
const H0: V2[] = [[272.5, 470], [422.5, 210.2], [617.5, 210.2], [767.5, 470], [617.5, 729.8], [422.5, 729.8]];
const O0 = { c: [537.8, 470] as V2, r: 229.7 };
const Ta0: V2 = [338.8, 355.1], Tb0: V2 = [338.8, 584.9];
// true regular hexagon, side 240
const H1: V2[] = [[320, 450], [440, 242.2], [680, 242.2], [800, 450], [680, 657.8], [440, 657.8]];
const O1 = { c: [577.2, 450] as V2, r: 222.8 };
const Ta1: V2 = [384.3, 338.6], Tb1: V2 = [384.3, 561.4];
const OC1: V2 = [560, 450]; // hexagon centre

const TF_INTRO: Tf = { s: 1, x: 60, y: 0 };
const TF_Q: Tf = { s: 0.82, x: 20, y: 70 };
const TF_TRY: Tf = { s: 0.55, x: 20, y: 230 };
const STF: Tf = { s: 1.45, x: -324, y: -182.5 }; // every solution scene
const S = (p: V2): V2 => pt(STF, p);

const HexFig: React.FC<{
  tf: Tf; m?: number; cStart?: number; cDur?: number; dotsAt?: [number, number]; circleOn?: boolean; labels?: boolean;
  hl?: { a: number; b: number; color: string; start: number; end: number }[]; pulseD?: number; glow?: number; six?: number; muteCircle?: boolean;
}> = ({ tf, m = 0, cStart, cDur = 48, dotsAt = [-100, -100], circleOn = true, labels = true, hl = [], pulseD = INF, glow = INF, six = INF, muteCircle = false }) => {
  const f = useCurrentFrame();
  const vs = H0.map((p, i) => pt(tf, mixP(p, H1[i], m)));
  const cen: V2 = [vs.reduce((a, v) => a + v[0], 0) / 6, vs.reduce((a, v) => a + v[1], 0) / 6];
  const cc = pt(tf, mixP(O0.c, O1.c, m));
  const R = tf.s * (O0.r + (O1.r - O0.r) * m);
  const prog = cStart === undefined ? 1 : lin(f, cStart, cDur);
  const circ = 2 * Math.PI * R;
  const ta = pt(tf, mixP(Ta0, Ta1, m)), tb = pt(tf, mixP(Tb0, Tb1, m));
  const lab = Math.max(0, 1 - 6 * Math.min(m, 1 - m));
  const g = ease(f, glow, 14);
  const pr = (f - pulseD) % 40;
  const showPulse = f >= pulseD && f < pulseD + 80;
  return (
    <>
      <Svg>
        <polygon points={vs.map((p) => p.join(',')).join(' ')} fill="#f4f7fb" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {circleOn && g > 0 && <circle cx={cc[0]} cy={cc[1]} r={R} fill="rgba(123,97,255,0.14)" stroke={VIO} strokeWidth={22} opacity={0.35 * g} />}
        {circleOn && prog > 0 && <circle cx={cc[0]} cy={cc[1]} r={R} fill="none" stroke={muteCircle ? MET : VIO} strokeWidth={6} strokeDasharray={circ} strokeDashoffset={circ * (1 - prog)} strokeLinecap="round" />}
        {hl.map((h, i) => {
          if (f < h.start || f >= h.end) return null;
          return <line key={i} x1={vs[h.a][0]} y1={vs[h.a][1]} x2={vs[h.b][0]} y2={vs[h.b][1]} stroke={h.color} strokeWidth={12} strokeLinecap="round" opacity={ease(f, h.start, 8) * (1 - ease(f, h.end - 10, 10))} />;
        })}
        {circleOn && [ta, tb].map((p, i) => f >= dotsAt[i] && <circle key={i} cx={p[0]} cy={p[1]} r={Math.max(8, 13 * tf.s) * Math.min(1.2, pop(f, dotsAt[i]))} fill={GRN} stroke="#fff" strokeWidth={3} opacity={lab} />)}
        {showPulse && <circle cx={vs[3][0]} cy={vs[3][1]} r={16 + pr * 1.6} fill="none" stroke={AMB} strokeWidth={8} opacity={1 - pr / 40} />}
        {f >= pulseD && <circle cx={vs[3][0]} cy={vs[3][1]} r={12} fill={AMB} stroke="#fff" strokeWidth={3} />}
      </Svg>
      {labels && lab > 0.02 && vs.map((v, i) => {
        const u = unit(cen, v);
        return (
          <div key={i} style={{ position: 'absolute', left: v[0] + u[0] * 46, top: v[1] + u[1] * 46, transform: 'translate(-50%,-50%)', fontSize: 56, fontWeight: 900, color: INK, opacity: lab }}>{'ABCDEF'[i]}</div>
        );
      })}
      {six < INF && (() => {
        const mm = mid(vs[0], vs[1]);
        const u = unit(cen, mm);
        return <Tag x={mm[0] + u[0] * 52} y={mm[1] + u[1] * 52} start={six} size={56}>6</Tag>;
      })()}
    </>
  );
};

// ---------- question card and the five value chips (no letters: A-F are the hexagon's corners) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[] }> = ({ x, y, w, sz = 48, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m[0], <>Regular hexagon {t(T`ABCDEF`)}</>)} has side length {mk(m[1], t('6'))}. A circle {mk(m[2], <>touches sides {t(T`\overline{AB}`)} and {t(T`\overline{AF}`)}</>)} and {mk(m[3], <>passes through {t('D')}</>)}, the corner opposite {t('A')}. What is the radius of the circle?
    </div>
  );
};
const CH_TEX = ['4', T`24\sqrt3 - 36`, '6', T`48 - 24\sqrt3`, '8'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; start?: number; end?: number; pulses?: number[]; ok?: number; bad?: Record<number, number>; light?: number; pad?: number }> = ({
  x, y, w = 900, size = 48, start = 0, end = INF, pulses = [], ok = INF, bad = {}, light = INF, pad = 24,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH_TEX.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && (f >= ok || f >= light);
        const gAt = i === 1 ? Math.min(ok, light) : INF;
        const gp = green ? Math.min(1.12, pop(f, gAt)) : 1;
        const badAt = bad[i] ?? INF;
        const isBad = f >= badAt;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: `4px ${pad}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})`, opacity: isBad ? 0.45 : 1 }}>
            <Tex tex={c} size={size} color={green ? '#fff' : INK} />{green && f >= ok ? <span style={{ marginLeft: 12 }}>✓</span> : null}
            {isBad && <div style={{ position: 'absolute', left: 6, top: '50%', width: `${ease(f, badAt, 12) * 94}%`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- solution-figure base: dashed AD, P, ATP fill, PT with its right angle ----------
const SA = S(H1[0]), SB = S(H1[1]), SD = S(H1[3]), SP = S(O1.c), STa = S(Ta1), STb = S(Tb1), SO = S(OC1);
const SolBase: React.FC<{ ad?: number; p?: number; tri?: number; pt?: number; tlab?: number; plab?: number }> = ({ ad = INF, p = INF, tri = INF, pt: ptS = INF, tlab = INF, plab = INF }) => (
  <>
    <Svg>
      <Poly pts={[SA, STa, SP]} start={tri} fill={PALE} />
      <Seg a={SA} b={SD} start={ad} dur={ad < 0 ? 1 : 24} color={VIO} w={5} dash="16 12" />
      <Seg a={SP} b={STa} start={ptS} color={VIO} w={6} />
      <RMark t={STa} u={unit(STa, SP)} v={unit(STa, SB)} start={ptS + 12} />
      <Dot p={SP} start={p} color={VIO} />
    </Svg>
    <Tag x={SP[0]} y={SP[1] - 48} start={plab} color={VIO} size={56}>P</Tag>
    <Tag x={STa[0] - 44} y={STa[1] - 22} start={tlab} color={VIO} size={56}>T</Tag>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const start = wf(scene, 0, 'nestles');
  return (
    <>
      <HexFig tf={TF_INTRO} cStart={start} cDur={48} dotsAt={[start + 20, start + 28]} pulseD={wf(scene, 0, 'opposite')} />
      <Chip x={60} y={128} start={4} color={VIO} size={48}>Liesel</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tf = mixTf(TF_INTRO, TF_Q, ease(f, 0, 26));
  const pulses = [wf(scene, 3, 'four'), wf(scene, 3, 'twenty-four'), wf(scene, 3, 'six'), wf(scene, 3, 'forty-eight'), wf(scene, 3, 'eight')];
  const g = wf(scene, 2, 'touches'), th = wf(scene, 2, 'passes');
  return (
    <>
      <HexFig tf={tf} pulseD={wf(scene, 2, 'through d', 1)} six={wf(scene, 1, 'six')}
        hl={[{ a: 0, b: 1, color: GRN, start: g, end: g + 70 }, { a: 0, b: 5, color: GRN, start: g, end: g + 70 }]} />
      <QCard x={940} y={110} w={940} m={[wf(scene, 1, 'regular'), wf(scene, 1, 'six'), g, th]} />
      <ChoiceRow x={940} y={590} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const pt1 = wf(scene, 0, 'one point', 1);
  const meets = wf(scene, 0, 'meets');
  const ring = Math.sin(Math.PI * lin(f, meets, 60));
  const ta = pt(TF_Q, Ta0);
  const arrow = (y: number, start: number) => (
    <Seg a={[1140, 400]} b={[1330, y + 40]} start={start} color={MET} w={7} />
  );
  return (
    <>
      <HexFig tf={TF_Q} six={-100} />
      <Svg>{f >= meets && f < L2 && <circle cx={ta[0]} cy={ta[1]} r={34} fill="none" stroke={AMB} strokeWidth={7} opacity={ring} />}</Svg>
      <Label x={980} y={110} start={6} size={64} weight={900} center={false}>What we know</Label>
      {/* L1: the touch point under a microscope */}
      <Win from={meets - 12} to={L2}>
        <div style={{ position: 'absolute', left: 1000, top: 220, width: 760, height: 500, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `5px solid ${C.line}`, overflow: 'hidden' }}>
          <svg width={760} height={500} viewBox="0 0 760 500">
            <line x1={30} y1={300} x2={730} y2={300} stroke={INK} strokeWidth={9} strokeLinecap="round" />
            <circle cx={380} cy={0} r={300} fill="none" stroke={VIO} strokeWidth={7} />
            {f >= pt1 && <circle cx={380} cy={300} r={15 * Math.min(1.2, pop(f, pt1))} fill={GRN} stroke="#fff" strokeWidth={3} />}
          </svg>
        </div>
        <Tag x={1380} y={650} start={wf(scene, 0, 'crossing')} color={OK} size={56}>✓ touches</Tag>
      </Win>
      {/* L2: one unknown centre, three equal distances */}
      <Chip x={1010} y={350} start={L2 + 6} color={VIO} soft size={72}>?</Chip>
      <Svg>
        {arrow(240, wf(scene, 1, 'side a b'))}
        {arrow(340, wf(scene, 1, 'side a f'))}
        {arrow(440, wf(scene, 1, 'corner d'))}
      </Svg>
      <Label x={1380} y={240} start={wf(scene, 1, 'side a b')} size={56} center={false}>side AB</Label>
      <Label x={1380} y={340} start={wf(scene, 1, 'side a f')} size={56} center={false}>side AF</Label>
      <Label x={1380} y={440} start={wf(scene, 1, 'corner d')} size={56} center={false}>corner D</Label>
      <Chip x={1010} y={560} start={wf(scene, 1, 'same distance')} color={GRN} soft size={52}>same distance</Chip>
    </>
  );
};

// ---------- try1: pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <HexFig tf={TF_TRY} six={-100} />
    <QCard x={520} y={110} w={780} />
    <ChoiceRow x={520} y={590} w={780} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-center ----------
const SolCenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 24);
  const tf = mixTf(TF_TRY, STF, m);
  const L6 = at(scene, 5);
  const rad1 = wf(scene, 0, 'radius'), rad2 = wf(scene, 1, 'radius', 0, 0, 1);
  const ad1 = wf(scene, 2, 'line'), ad2 = wf(scene, 3, 'diagonal');
  const arcs = wf(scene, 2, 'cuts');
  const mir = wf(scene, 3, 'mirror');
  const flip = Math.cos(Math.PI * lin(f, mir, 18));
  const mirOp = f >= mir ? ease(f, mir, 4) * (1 - ease(f, mir + 20, 10)) : 0;
  const flash = wf(scene, 1, 'equally');
  const six = wf(scene, 4, 'equilateral');
  const sides = wf(scene, 4, 'two sides');
  const v = H1.map((p) => S(p));
  return (
    <>
      <HexFig tf={tf} m={m} dotsAt={[-100, -100]}
        hl={[{ a: 0, b: 1, color: GRN, start: flash, end: flash + 24 }, { a: 0, b: 5, color: GRN, start: flash, end: flash + 24 }]} />
      <Svg>
        {/* radius to AB with its right angle; second radius to AF; equal ticks */}
        <Seg a={SP} b={STa} start={rad1} color={VIO} w={7} />
        <Dot p={SP} start={rad1} color={VIO} />
        <RMark t={STa} u={unit(STa, SP)} v={unit(STa, SB)} start={wf(scene, 0, 'right angle')} end={L6} />
        <Seg a={SP} b={STb} start={rad2} color={VIO} w={7} />
        <Tick a={SP} b={STa} start={wf(scene, 1, 'equally')} />
        <Tick a={SP} b={STb} start={wf(scene, 1, 'equally')} />
        {/* the halving line */}
        <Seg a={SA} b={SP} start={ad1} dur={26} color={AMB} w={6} dash="16 12" />
        <Seg a={SP} b={SD} start={ad2} dur={30} color={AMB} w={6} dash="16 12" />
        <Arc c={SA} r={90} a0={-60} a1={0} start={arcs} color={AMB} w={7} />
        <Arc c={SA} r={90} a0={0} a1={60} start={arcs + 6} color={AMB} w={7} />
        <Tick a={add(SA, [Math.cos(-Math.PI / 6), Math.sin(-Math.PI / 6)], 76)} b={add(SA, [Math.cos(-Math.PI / 6), Math.sin(-Math.PI / 6)], 104)} start={arcs} color={AMB} />
        <Tick a={add(SA, [Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)], 76)} b={add(SA, [Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)], 104)} start={arcs + 6} color={AMB} />
        {/* mirror flash: the top half flips onto the bottom half */}
        {mirOp > 0 && (
          <polygon points={[v[0], v[1], v[2], v[3]].map((p) => p.join(',')).join(' ')} fill="rgba(123,97,255,0.30)" stroke={VIO} strokeWidth={4} opacity={mirOp}
            transform={`translate(0 ${SA[1]}) scale(1 ${flip}) translate(0 ${-SA[1]})`} />
        )}
        {/* six equilateral triangles */}
        {v.map((p, i) => <Seg key={i} a={SO} b={p} start={six + i * 5} color={MET} w={3} end={L6} op={0.8} />)}
        <Seg a={SA} b={SO} start={sides} color={AMB} w={11} end={L6} />
        <Seg a={SO} b={SD} start={sides + 6} color={AMB} w={11} end={L6} />
      </Svg>
      <Tag x={660} y={525} start={wf(scene, 3, 'to d')} color={AMB} size={56} bg>AD</Tag>
      <EqSplit x={1010} y={300} size={72} parts={[[T`AD =`, wf(scene, 5, 'six', 0, -6)], [T`6`, wf(scene, 5, 'six')], [T`+ 6`, wf(scene, 5, 'plus')]]} />
      <Eq x={1010} y={420} size={72} start={wf(scene, 5, 'twelve')} tex={T`AD = 12`} color={AMB} />
    </>
  );
};

// ---------- sol1-triangle ----------
const SolTriangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const pS = wf(scene, 0, 'p'), rS = wf(scene, 0, 'r'), apS = wf(scene, 0, 'twelve minus r');
  const tl = wf(scene, 1, 'drop'), tS = wf(scene, 1, 't');
  const h120 = wf(scene, 2, 'hundred'), h60 = wf(scene, 2, 'sixty');
  const triS = wf(scene, 3, 'triangle');
  const pdMid = mid(SP, SD), ptMid = mid(SP, STa);
  const nPT: V2 = [0.5, -0.867];
  const up = (a: number) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)] as V2;
  const apGlow = 0.55 + 0.45 * Math.sin(f / 5);
  const miniA: V2 = [1030, 720], miniP: V2 = [1570, 720], miniT: V2 = [1165, 486];
  const across = wf(scene, 4, 'across');
  return (
    <>
      <HexFig tf={STF} m={1} />
      <Svg>
        <Seg a={SA} b={SD} start={-100} dur={1} color={VIO} w={5} dash="16 12" op={0.7} />
        <Poly pts={[SA, STa, SP]} start={triS} fill={PALE} />
        <Seg a={SP} b={SD} start={wf(scene, 0, 'one')} dur={20} color={VIO} w={8} />
        <Seg a={SA} b={SP} start={apS} dur={20} color={AMB} w={8} />
        <Dot p={SP} start={pS} color={VIO} />
        <Seg a={SP} b={STa} start={tl} dur={18} color={VIO} w={8} />
        <RMark t={STa} u={unit(STa, SP)} v={unit(STa, SB)} start={tS + 6} />
        <Arc c={SA} r={100} a0={-60} a1={60} start={h120} end={h60} color={AMB} w={7} />
        <Arc c={SA} r={100} a0={-60} a1={0} start={h60} color={AMB} w={7} />
        <Arc c={SA} r={100} a0={0} a1={60} start={h60} end={L4} color={AMB} w={7} />
        <Seg a={SA} b={SP} start={wf(scene, 3, 'longest')} dur={10} color={AMB} w={14} op={apGlow * 0.5} end={L5} />
      </Svg>
      <Tag x={640} y={545} start={-100} color={AMB} size={52}>AD = 12</Tag>
      <Tag x={SP[0]} y={SP[1] - 50} start={pS} color={VIO}>P</Tag>
      <Tag x={STa[0] - 46} y={STa[1] - 22} start={tS} color={VIO}>T</Tag>
      <Tag x={pdMid[0]} y={pdMid[1] - 48} start={rS} color={VIO}>r</Tag>
      <Tag x={430} y={535} start={apS} color={AMB} bg><Tex tex={T`12 - r`} size={52} color={AMB} /></Tag>
      <Tag x={ptMid[0] + nPT[0] * 55} y={ptMid[1] + nPT[1] * 55} start={wf(scene, 1, 'radius')} color={VIO}>r</Tag>
      <Tag x={310} y={470} start={h120} end={h60} color={AMB} bg>120°</Tag>
      <Tag x={add(SA, up(-30), 150)[0]} y={add(SA, up(-30), 150)[1]} start={h60} color={AMB} bg>60°</Tag>
      <Tag x={add(SA, up(30), 150)[0]} y={add(SA, up(30), 150)[1]} start={h60 + 6} end={L4} color={AMB} bg>60°</Tag>
      <Tag x={STa[0] + 95} y={STa[1] - 40} start={wf(scene, 3, 'ninety')} color={INK} bg>90°</Tag>
      <Tag x={415} y={440} start={wf(scene, 3, 'thirty')} color={INK} bg>30°</Tag>
      <Tag x={430} y={605} start={wf(scene, 3, 'longest')} end={L5} color={AMB} size={48}>longest</Tag>
      {/* L5: the 30-60-90 rule on a small triangle */}
      <Win from={across - 8} to={L6}>
        <Svg>
          <Poly pts={[miniA, miniT, miniP]} start={across - 8} fill={PALE} stroke={INK} w={5} />
          <Seg a={miniP} b={miniT} start={across} dur={14} color={OK} w={14} />
          <Arc c={miniA} r={70} a0={-60} a1={0} start={wf(scene, 4, 'sixty')} color={AMB} w={7} />
        </Svg>
        <Tag x={1150} y={668} start={wf(scene, 4, 'sixty')} color={AMB} bg>60°</Tag>
        <Tag x={1300} y={780} start={wf(scene, 4, 'longest')} color={MET} size={48}>longest</Tag>
        <EqSplit x={1000} y={260} size={68} parts={[[T`\dfrac{\sqrt3}{2}`, wf(scene, 4, 'root')], [T`\times`, wf(scene, 4, 'times')], [T`\text{longest side}`, wf(scene, 4, 'longest')]]} />
      </Win>
      <EqSplit x={1000} y={300} size={72} parts={[[T`r =`, wf(scene, 5, 'equals', 0, -3)], [T`\dfrac{\sqrt3}{2}`, wf(scene, 5, 'root')], [T`(12 - r)`, wf(scene, 5, 'twelve')]]} />
    </>
  );
};

// ---------- sol1-solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const A = at(scene, 3), Cc = at(scene, 4), R = at(scene, 5);
  const end = lineEnd(scene, 5);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  return (
    <>
      <HexFig tf={STF} m={1} glow={end} />
      <SolBase ad={-100} p={-100} tri={-100} pt={-100} tlab={-100} plab={-100} />
      <Win from={0} to={A}>
        <Eq x={1000} y={120} start={-100} size={60} tex={T`r = \dfrac{\sqrt3}{2}(12 - r)`} />
        <EqSplit x={1000} y={300} parts={[[T`2r =`, w(0, 'two')], [T`12\sqrt3`, w(0, 'twelve')], [T`-`, w(0, 'minus')], [T`r\sqrt3`, w(0, 'r', 1)]]} />
        <EqSplit x={1000} y={400} parts={[[T`r(`, w(1, 'times')], [T`2 + \sqrt3`, w(1, 'two')], [T`) =`, w(1, 'equals')], [T`12\sqrt3`, w(1, 'twelve')]]} />
        <Eq x={1000} y={500} start={w(2, 'twelve')} end={w(2, 'over') + 8} tex={T`r = \dfrac{12\sqrt3}{\phantom{2 + \sqrt3}}`} />
        <Eq x={1000} y={500} start={w(2, 'over')} tex={T`r = \dfrac{12\sqrt3}{2 + \sqrt3}`} />
      </Win>
      <Win from={A} to={R}>
        <Eq x={1000} y={120} start={-100} size={60} tex={T`r = \dfrac{12\sqrt3}{2 + \sqrt3}`} />
        <Eq x={1000} y={320} start={w(3, 'two')} size={56} tex={T`r = \dfrac{12\sqrt3\,(2 - \sqrt3)}{(2 + \sqrt3)(2 - \sqrt3)}`} />
        <EqSplit x={1000} y={500} parts={[[T`(2 + \sqrt3)(2 - \sqrt3)`, w(3, 'bottom', 1)], [T`= 4 -`, w(3, 'four')], [T`3`, w(3, 'three', 1)]]} />
        <EqSplit x={1000} y={590} parts={[[T`4 - 3 =`, w(3, 'just')], [T`1`, w(3, 'one')]]} />
        <Win from={Cc} to={R}>
          <EqSplit x={1000} y={690} size={56} parts={[[T`\text{top} =`, w(4, 'top')], [T`12\sqrt3`, w(4, 'twelve')], [T`\cdot`, w(4, 'times')], [T`2`, w(4, 'two')], [T`-`, w(4, 'minus')],
            [T`12\sqrt3`, w(4, 'twelve', 1)], [T`\cdot`, w(4, 'times', 1)], [T`\sqrt3`, w(4, 'root', 2)]]} />
        </Win>
      </Win>
      <Win from={R} to={INF}>
        <EqSplit x={1000} y={200} size={96} color={OK} parts={[[T`r =`, w(5, 'twenty-four', 0) - 2], [T`24\sqrt3`, w(5, 'twenty-four')], [T`-`, w(5, 'minus')], [T`36`, w(5, 'thirty-six')]]} />
        <ChoiceRow x={980} y={420} w={880} ok={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- sol2: squeeze ----------
const NLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; end?: number; labels?: [number, number][]; band?: [number, number, number]; dots?: [number, number, string][] }> = ({
  x0, x1, y, lo, hi, start, end = INF, labels = [], band, dots = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  const o = 1 - ease(f, end - 7, 7);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Svg>
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * p} y2={y} stroke={MET} strokeWidth={8} strokeLinecap="round" />
        {Array.from({ length: hi - lo + 1 }, (_, k) => <line key={k} x1={px(lo + k)} y1={y - 14} x2={px(lo + k)} y2={y + 14} stroke={MET} strokeWidth={4} opacity={px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0} />)}
        {band && f >= band[2] && <rect x={px(band[0])} y={y - 14} width={(px(band[1]) - px(band[0])) * ease(f, band[2], 16)} height={28} fill={OK} opacity={0.45} rx={6} />}
        {band && f >= band[2] && [band[0], band[1]].map((v) => <circle key={v} cx={px(v)} cy={y} r={15} fill="#fff" stroke={OK} strokeWidth={6} />)}
        {dots.map(([v, s, c]) => f >= s && <circle key={v} cx={px(v)} cy={y} r={16 * Math.min(1.2, pop(f, s))} fill={c} stroke="#fff" strokeWidth={3} />)}
      </Svg>
      {labels.map(([v, s]) => <Tag key={v} x={px(v)} y={y + 50} start={s} size={52}>{v}</Tag>)}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const a: V2 = [150, 690], p: V2 = [770, 690], t: V2 = [305, 421.5], g: V2 = [615, 422];
  const ptm = mid(p, t), glow = 0.6 + 0.4 * Math.sin(f / 6);
  const bad = { 0: w(3, 'four'), 2: w(3, 'six'), 4: w(3, 'eight'), 3: w(5, 'under six') };
  const hi = w(5, 'under six');
  return (
    <>
      <ChoiceRow x={880} y={125} w={1000} size={48} pad={18} bad={bad} light={hi} />
      <Svg>
        <Poly pts={[a, t, p]} start={-100} fill={PALE} stroke={INK} w={6} />
        <Seg a={p} b={t} start={w(0, 'leg')} dur={14} color={OK} w={12} end={L3} />
        <Seg a={a} b={p} start={w(0, 'a p')} dur={14} color={AMB} w={12} end={L3} />
        <RMark t={t} u={unit(t, p)} v={unit(t, a)} start={-100} s={34} />
        <Seg a={a} b={g} start={w(1, 'half')} dur={16} color={MET} w={6} dash="14 10" end={L3} />
        <Seg a={g} b={p} start={w(1, 'half')} dur={16} color={MET} w={6} dash="14 10" end={L3} />
        <Arc c={a} r={110} a0={-30} a1={0} start={w(1, 'thirty')} end={L3} color={MET} w={6} />
        <Arc c={a} r={140} a0={-60} a1={-30} start={w(1, 'sixty')} end={L3} color={AMB} w={6} />
      </Svg>
      <Tag x={a[0] - 46} y={a[1]} start={-100} size={56}>A</Tag>
      <Tag x={t[0] - 40} y={t[1] - 30} start={-100} color={VIO} size={56}>T</Tag>
      <Tag x={p[0] + 46} y={p[1]} start={-100} color={VIO} size={56}>P</Tag>
      <Tag x={ptm[0] + 28} y={ptm[1] - 48} start={w(0, 'p t')} end={L3} color={OK}>r</Tag>
      <Tag x={460} y={750} start={w(0, 'twelve')} end={L3} color={AMB} bg><Tex tex={T`12 - r`} size={52} color={AMB} /></Tag>
      <Win from={L2} to={L3}>
        <Tag x={300} y={655} start={w(1, 'thirty')} color={MET} size={48} bg>30°</Tag>
        <Tag x={235} y={590} start={w(1, 'sixty')} color={AMB} size={48} bg>60°</Tag>
        <Label x={790} y={500} start={w(1, 'half', 1)} size={48} color={MET} center={false}>half of AP</Label>
        <Tag x={560} y={330} start={w(1, 'more')} color={OK} size={50} bg>MORE than half</Tag>
      </Win>
      {/* L1 */}
      <EqSplit x={940} y={250} end={L3} parts={[[T`r <`, w(0, 'shorter')], [T`12 - r`, w(0, 'twelve')]]} />
      {/* L3 */}
      <Win from={L3} to={L4}>
        <EqSplit x={940} y={240} parts={[[T`\dfrac{12 - r}{2}`, w(2, 'twelve')], [T`= r`, w(2, 'equals')]]} />
        <Chip x={1450} y={250} start={w(2, 'four')} color={GRN} soft size={52}>r = 4</Chip>
        <EqSplit x={940} y={430} parts={[[T`12 - r`, w(2, 'all')], [T`= r`, w(2, 'equals', 1)]]} />
        <Chip x={1330} y={430} start={w(2, 'six')} color={GRN} soft size={52}>r = 6</Chip>
        <NLine x0={1000} x1={1840} y={640} lo={3} hi={7} start={w(2, 'between')} labels={[[4, w(2, 'between', 0) + 5], [6, w(2, 'six', 1)]]} band={[4, 6, w(2, 'between') + 8]} />
      </Win>
      {/* L4 */}
      <Win from={L4} to={L6}>
        <EqSplit x={940} y={240} size={56} parts={[[T`(48 - 24\sqrt3) + (24\sqrt3 - 36)`, w(3, 'add')]]} />
        <EqSplit x={1000} y={340} size={56} parts={[[T`= 48 - 36`, w(3, 'forty-eight')]]} />
        <EqSplit x={1000} y={440} size={56} parts={[[T`= 12`, w(3, 'twelve')]]} />
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <NLine x0={1000} x1={1840} y={545} lo={0} hi={12} start={w(4, 'one')} labels={[[6, w(4, 'six')]]} dots={[[5.57, w(4, 'under'), OK], [6.43, w(4, 'over'), RED]]} />
        <EqSplit x={940} y={650} size={56} parts={[[T`\left(\dfrac74\right)^2`, w(4, 'seven')], [T`= \dfrac{49}{16}`, w(4, 'forty-nine')]]} />
        <Chip x={1500} y={690} start={w(4, 'just')} color={AMB} soft size={52}>just over 3</Chip>
      </Win>
      {/* L6 */}
      <Win from={L6} to={INF}>
        <EqSplit x={940} y={240} parts={[[T`\sqrt3`, w(5, 'root')], [T`<`, w(5, 'under')], [T`\dfrac74`, w(5, 'seven')]]} />
        <EqSplit x={940} y={400} parts={[[T`24\sqrt3`, w(5, 'twenty-four')], [T`<`, w(5, 'under', 1)], [T`42`, w(5, 'forty-two')]]} />
        <EqSplit x={940} y={520} parts={[[T`24\sqrt3 -`, w(5, 'minus')], [T`36`, w(5, 'thirty-six')], [T`< 6`, hi]]} lastColor={OK} />
      </Win>
      <Chip x={1300} y={720} center start={w(6, 'scary')} color={GRN} size={60}>messy choices → squeeze</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; value: string; children?: React.ReactNode }> = ({ from, to, value, children }) => (
  <Win from={from} to={to}>
    <Card x={980} y={120} w={900} h={700} start={from} />
    <Label x={1030} y={150} start={from + 4} size={80} color={RED} weight={900} center={false}><Tex tex={value} size={80} color={RED} /></Label>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const pdMid = mid(SP, SD);
  const ghost: V2 = [SA[0] + 0.75 * (SP[0] - SA[0]), SA[1] - 0.433 * (SP[0] - SA[0])];
  const R6 = 240 * STF.s;
  const c6 = lin(f, w(4, 'radius'), 40);
  const circ6 = 2 * Math.PI * R6;
  return (
    <>
      <HexFig tf={STF} m={1} />
      <Svg>
        <Seg a={SA} b={SD} start={-100} dur={1} color={VIO} w={5} dash="16 12" op={0.6} />
        <Dot p={SP} start={-100} color={VIO} />
        <Seg a={SA} b={SP} start={w(0, 'a p')} dur={16} color={RED} w={13} end={L2} />
        <Seg a={SP} b={SD} start={w(0, "that's")} dur={14} color={OK} w={11} end={L2} />
        <Seg a={SA} b={ghost} start={w(1, 'a p')} dur={16} color={MET} w={6} dash="14 10" end={L4} />
        <Seg a={ghost} b={SP} start={w(1, 'a p')} dur={16} color={MET} w={6} dash="14 10" end={L4} />
        <Seg a={SA} b={SP} start={w(3, 'a p')} dur={16} color={RED} w={13} end={L5} />
        {f >= L5 && <circle cx={SO[0]} cy={SO[1]} r={R6} fill="none" stroke={RED} strokeWidth={6} strokeDasharray={`${circ6}`} strokeDashoffset={circ6 * (1 - c6)} opacity={0.85} />}
        <Dot p={SA} start={w(4, 'side')} color={RED} r={14} />
        <Dot p={SB} start={w(4, 'side', 0) + 6} color={RED} r={14} />
      </Svg>
      <Tag x={326} y={530} start={w(0, 'a p')} end={L2} color={RED} bg>AP</Tag>
      <Tag x={pdMid[0]} y={pdMid[1] - 48} start={w(0, "that's")} end={L2} color={OK}>r</Tag>
      <Tag x={326} y={530} start={w(3, 'a p')} end={L5} color={RED} bg>AP</Tag>
      <TrapCard from={0} to={L2} value={T`48 - 24\sqrt3`}>
        <Eq x={1030} y={300} start={w(0, 'a p')} size={64} color={RED} tex={T`AP = 48 - 24\sqrt3`} />
        <Label x={1030} y={450} start={w(0, "that's")} size={60} center={false}>AP, not the radius</Label>
      </TrapCard>
      <TrapCard from={L2} to={L3} value="4">
        <EqSplit x={1030} y={300} parts={[[T`\dfrac{12 - r}{2}`, w(1, 'twelve')], [T`= r`, w(1, 'equals')]]} />
        <Eq x={1030} y={480} start={w(1, 'four', 0) + 235} size={72} color={RED} tex={T`r = 4`} />
      </TrapCard>
      <TrapCard from={L3} to={L4} value="4">
        <div style={{ position: 'absolute', left: 1030, top: 280, width: 380, height: 380, boxSizing: 'border-box', border: `5px solid ${MET}`, borderRadius: 24 }} />
        <div style={{ position: 'absolute', left: 1440, top: 280, width: 380, height: 380, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 24, opacity: ease(f, w(2, 'our'), 10) }} />
        <Tag x={1220} y={345} start={w(2, 'thirty')} color={MET} size={72}>30°</Tag>
        <Tag x={1220} y={485} start={w(2, 'half')} color={MET} size={72}><Tex tex={T`\dfrac12`} size={80} color={MET} /></Tag>
        <Tag x={1630} y={345} start={w(2, 'sixty')} color={OK} size={72}>60°</Tag>
        <Tag x={1630} y={485} start={w(2, 'root')} color={OK} size={72}><Tex tex={T`\dfrac{\sqrt3}{2}`} size={80} color={OK} /></Tag>
        <Label x={1630} y={700} start={w(2, 'our')} size={52} color={OK}>our angle</Label>
      </TrapCard>
      <TrapCard from={L4} to={L5} value="8">
        <Chip x={1180} y={160} start={w(3, 'a p')} color={RED} soft size={56}>AP</Chip>
        <EqSplit x={1030} y={320} size={72} parts={[[T`12 - 4`, w(3, 'twelve')], [T`= 8`, w(3, 'four')]]} />
      </TrapCard>
      <TrapCard from={L5} to={INF} value="6">
        <Eq x={1030} y={300} start={w(4, 'squeeze')} size={72} color={OK} tex={T`4 < r < 6`} />
        <Tag x={1430} y={520} start={w(4, 'too big')} color={RED} size={80}>too big</Tag>
      </TrapCard>
    </>
  );
};

// ---------- rhombus (variant) ----------
const RH: V2[] = [[410, 450], [560, 190.2], [710, 450], [560, 709.8]];
const RP: V2 = [570.8, 450], RTa: V2 = [450.2, 380.4], RTb: V2 = [450.2, 519.6];
const RT1: Tf = { s: 1, x: -130, y: 30 };
const RT2: Tf = { s: 0.62, x: -170, y: 110 };
const RT3: Tf = { s: 1.2, x: -362, y: -88 };
const RhoFig: React.FC<{ tf: Tf; circle?: number; six?: number; deg?: number; pulseC?: number }> = ({ tf, circle = INF, six = INF, deg = INF, pulseC = INF }) => {
  const f = useCurrentFrame();
  const v = RH.map((p) => pt(tf, p));
  const cen = mid(v[0], v[2]);
  const cc = pt(tf, RP);
  const R = 139.2 * tf.s;
  const circ = 2 * Math.PI * R;
  const pr = (f - pulseC) % 40;
  const mm = mid(v[0], v[1]);
  const un = unit(cen, mm);
  return (
    <>
      <Svg>
        <polygon points={v.map((p) => p.join(',')).join(' ')} fill="#f4f7fb" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {f >= circle && <circle cx={cc[0]} cy={cc[1]} r={R} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray={circ} strokeDashoffset={circ * (1 - lin(f, circle, 40))} strokeLinecap="round" />}
        {f >= circle + 22 && [pt(tf, RTa), pt(tf, RTb)].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={Math.max(8, 13 * tf.s) * Math.min(1.2, pop(f, circle + 22))} fill={GRN} stroke="#fff" strokeWidth={3} />)}
        {f >= pulseC && f < pulseC + 80 && <circle cx={v[2][0]} cy={v[2][1]} r={16 + pr * 1.6} fill="none" stroke={AMB} strokeWidth={8} opacity={1 - pr / 40} />}
        {f >= pulseC && <circle cx={v[2][0]} cy={v[2][1]} r={12} fill={AMB} stroke="#fff" strokeWidth={3} />}
        <Arc c={v[0]} r={60 * tf.s} a0={-60} a1={60} start={deg} color={AMB} w={7} />
      </Svg>
      {v.map((q, i) => {
        const u = unit(cen, q);
        return <div key={i} style={{ position: 'absolute', left: q[0] + u[0] * 46, top: q[1] + u[1] * 46, transform: 'translate(-50%,-50%)', fontSize: 56, fontWeight: 900 }}>{'ABCD'[i]}</div>;
      })}
      <Tag x={mm[0] + un[0] * 52} y={mm[1] + un[1] * 52} start={six} size={56}>6</Tag>
      <Tag x={v[0][0] + 135 * tf.s} y={v[0][1]} start={deg} color={AMB} size={52}>120°</Tag>
    </>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; second: number; sz?: number }> = ({ x, y, w, second, sz = 50 }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Your turn! Rhombus {t('ABCD')} has side {t('6')}, and its angle at {t('A')} is {t(T`120^\circ`)}.{' '}
      <span style={{ opacity: ease(f, second, 10) }}>A circle touches sides {t(T`\overline{AB}`)} and {t(T`\overline{AD}`)} and passes through {t('C')}. What is its radius?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <RhoFig tf={RT1} six={wf(scene, 0, 'six')} deg={wf(scene, 0, 'hundred')} circle={wf(scene, 1, 'circle')} pulseC={wf(scene, 1, 'through c', 1)} />
    <VCard x={940} y={140} w={940} second={wf(scene, 1, 'circle', 0, -4)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <RhoFig tf={RT2} six={-100} circle={-100} />
    <VCard x={520} y={110} w={780} second={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const v = RH.map((p) => pt(RT3, p));
  const rp = pt(RT3, RP), rt = pt(RT3, RTa);
  const up = (a: number, k: number) => add(v[0], [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], k);
  const h60 = w(1, 'sixty');
  return (
    <>
      <RhoFig tf={RT3} circle={-100} six={-100} />
      <Svg>
        <Poly pts={[v[0], v[1], v[2]]} start={w(0, 'equilateral')} end={L2} fill={PALE} />
        <Poly pts={[v[0], v[3], v[2]]} start={w(0, 'equilateral') + 8} end={L2} fill="rgba(123,97,255,0.12)" />
        <Seg a={v[0]} b={v[2]} start={w(0, 'diagonal')} dur={24} color={VIO} w={8} />
        <Seg a={rp} b={rt} start={L2 + 30} dur={14} color={VIO} w={7} end={L4} />
        <Dot p={rp} start={L2 + 30} color={VIO} end={L4} />
        <Arc c={v[0]} r={50} a0={-60} a1={0} start={h60} end={L4} color={AMB} w={7} />
        <Arc c={v[0]} r={50} a0={0} a1={60} start={h60} end={L4} color={AMB} w={7} />
        <Arc c={v[0]} r={60} a0={-60} a1={60} start={-100} end={h60} color={AMB} w={7} />
      </Svg>
      <Tag x={290} y={398} start={-100} end={h60} color={AMB} size={52} bg>120°</Tag>
      <Tag x={up(-30, 165)[0]} y={up(-30, 165)[1]} start={h60} end={L4} color={AMB} size={48} bg>60°</Tag>
      <Tag x={up(30, 125)[0]} y={up(30, 125)[1]} start={h60 + 6} end={L4} color={AMB} size={48} bg>60°</Tag>
      <Tag x={rp[0]} y={rp[1] + 55} start={L2 + 30} end={L4} color={VIO}>P</Tag>
      <Tag x={rt[0] - 44} y={rt[1] - 26} start={L2 + 30} end={L4} color={VIO}>T</Tag>
      <Win from={0} to={L2}>
        <EqSplit x={980} y={300} size={72} parts={[[T`AC =`, w(0, 'a c', 1)], [T`6`, w(0, 'six')]]} />
      </Win>
      <Win from={L2} to={L4}>
        <EqSplit x={980} y={230} size={64} parts={[[T`r =`, w(1, 'r')], [T`\dfrac{\sqrt3}{2}`, w(1, 'root')], [T`(6 - r)`, w(1, 'six')]]} />
        <EqSplit x={980} y={400} parts={[[T`2r =`, w(2, 'double')], [T`6\sqrt3 - r\sqrt3`, w(2, 'r', 0)]]} />
        <EqSplit x={980} y={510} parts={[[T`r(`, w(2, 'times')], [T`2 + \sqrt3`, w(2, 'two')], [T`) =`, w(2, 'equals')], [T`6\sqrt3`, w(2, 'six')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={980} y={200} start={w(3, 'six')} end={w(3, 'over') + 8} tex={T`r = \dfrac{6\sqrt3}{\phantom{2 + \sqrt3}}`} />
        <Eq x={980} y={200} start={w(3, 'over')} tex={T`r = \dfrac{6\sqrt3}{2 + \sqrt3}`} />
        <Eq x={980} y={380} start={w(3, 'by')} tex={T`r = 6\sqrt3\,(2 - \sqrt3)`} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={980} y={620} size={90} color={OK} parts={[[T`r =`, w(4, 'twelve') - 2], [T`12\sqrt3`, w(4, 'twelve')], [T`-`, w(4, 'minus')], [T`18`, w(4, 'eighteen')]]} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L3}>
        <HexFig tf={STF} m={1} />
        <SolBase ad={-100} p={wf(scene, 1, 'right')} tri={wf(scene, 1, 'right')} pt={wf(scene, 1, 'right')} tlab={wf(scene, 1, 'right')} plab={wf(scene, 1, 'right')} />
        <Svg>
          <Arc c={SA} r={90} a0={-60} a1={0} start={-100} color={AMB} w={7} />
          <Arc c={SA} r={90} a0={0} a1={60} start={-100} color={AMB} w={7} />
        </Svg>
      </Win>
      <Win from={0} to={L2}>
        <Label x={1420} y={330} start={wf(scene, 0, 'centered')} size={64} weight={900} w={820}>center on the angle's halving line</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Eq x={1000} y={330} start={wf(scene, 1, 'ties')} size={72} tex={T`r = \dfrac{\sqrt3}{2} \cdot AP`} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Draw a hexagon tonight and fit a circle snugly into one of its corners. Keep tracing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-center': SolCenter,
  'sol1-triangle': SolTriangle,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale hexagon, the circle in its corner, the far corner pulsing. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Two Sides,', <span key="u" style={{ color: RED }}>Then D?</span>]}>
    <svg width={640} height={560} viewBox="190 170 660 600">
      <polygon points={H0.map((q) => q.join(',')).join(' ')} fill="#f4f7fb" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <line x1={H0[0][0]} y1={H0[0][1]} x2={H0[1][0]} y2={H0[1][1]} stroke={GRN} strokeWidth={18} strokeLinecap="round" />
      <line x1={H0[0][0]} y1={H0[0][1]} x2={H0[5][0]} y2={H0[5][1]} stroke={GRN} strokeWidth={18} strokeLinecap="round" />
      <circle cx={O0.c[0]} cy={O0.c[1]} r={O0.r} fill="none" stroke={VIO} strokeWidth={12} />
      <circle cx={Ta0[0]} cy={Ta0[1]} r={14} fill={GRN} stroke="#fff" strokeWidth={4} />
      <circle cx={Tb0[0]} cy={Tb0[1]} r={14} fill={GRN} stroke="#fff" strokeWidth={4} />
      <circle cx={H0[3][0]} cy={H0[3][1]} r={36} fill="none" stroke={AMB} strokeWidth={9} />
      <circle cx={H0[3][0]} cy={H0[3][1]} r={15} fill={AMB} stroke="#fff" strokeWidth={4} />
      <text x={232} y={490} fontSize={72} fontWeight={900} fill={INK} textAnchor="middle">A</text>
      <text x={838} y={490} fontSize={72} fontWeight={900} fill={INK} textAnchor="middle">D</text>
      <text x={300} y={305} fontSize={72} fontWeight={900} fill={INK} textAnchor="middle">6</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
