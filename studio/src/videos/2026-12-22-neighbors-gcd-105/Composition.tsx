import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-neighbors-gcd-105';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const P3 = C.primary; // prime 3
const P5 = C.violet; // prime 5
const P7 = '#f59e0b'; // prime 7
const P11 = C.blue;
const OK = C.green;
const BAD = C.red;
const DK = '#0f7a37';
const PCOL: Record<number, string> = { 3: P3, 5: P5, 7: P7, 11: P11 };
const PSOFT: Record<number, string> = { 3: 'rgba(12,194,129,0.16)', 5: C.violetSoft, 7: 'rgba(245,158,11,0.18)', 11: 'rgba(60,131,246,0.16)' };
const CHOICES = ['15', '30', '48', '60', '96'];
const T = String.raw;
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; cx?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x = 0, cx, y, tex, start, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const pos: React.CSSProperties = cx === undefined ? { left: x } : { left: cx - 900, width: 1800, textAlign: 'center' };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform, ...pos }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; right?: boolean; out?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 44, w, center, right, out, weight = 900, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const left = center ? x - (w ?? 800) / 2 : right ? x - (w ?? 800) : x;
  return (
    <div style={{ position: 'absolute', left, top: y, width: w, textAlign: center ? 'center' : right ? 'right' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; radius?: number; out?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, bg = C.card, border = C.line, radius = 18, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `4px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Fades a whole group of children out from frame `at`. */
const Out: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, a, 0, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Check or cross, popping in at `start`. (x, y) = centre. */
const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number }> = ({ kind, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = kind === 'ok' ? OK : BAD;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    {children}
  </svg>
);

const Chip: React.FC<{ cx: number; cy: number; text: string; start: number; w?: number; h?: number; fs?: number; color?: string; bg?: string; out?: number }> = ({ cx, cy, text, start, w = 220, h = 140, fs = 96, color = C.ink, bg = C.card, out }) => (
  <Box x={cx - w / 2} y={cy - h / 2} w={w} h={h} start={start} border={color === C.ink ? C.line : color} bg={bg} radius={28} out={out}>
    <span style={{ fontSize: fs, fontWeight: 900, color }}>{text}</span>
  </Box>
);

// ---------- locker doors + the "lockers" widget ----------

const DoorFace: React.FC<{ w: number; h: number; label: string }> = ({ w, h, label }) => {
  const fs = label.length > 2 ? w * 0.25 : w * 0.38;
  return (
    <div style={{ position: 'relative', width: w, height: h, borderRadius: w * 0.08, background: 'linear-gradient(180deg,#e9effb,#d2dcf1)', border: `${Math.max(4, w * 0.03)}px solid #9fb0d3`, boxSizing: 'border-box', boxShadow: '0 8px 22px rgba(30,40,80,0.12)' }}>
      {range(4).map((i) => (
        <div key={i} style={{ position: 'absolute', left: w * 0.2, width: w * 0.6, top: h * 0.07 + i * h * 0.04, height: h * 0.018, borderRadius: 99, background: '#9fb0d3' }} />
      ))}
      <div style={{ position: 'absolute', left: w * 0.12, width: w * 0.76, top: h * 0.3, height: h * 0.28, borderRadius: w * 0.06, background: '#fff', border: '3px solid #9fb0d3', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ position: 'absolute', right: w * 0.12, top: h * 0.7, width: w * 0.1, height: h * 0.1, borderRadius: 99, background: '#8392b3' }} />
    </div>
  );
};

const Door: React.FC<{ cx: number; top: number; label: string; start: number; out?: number }> = ({ cx, top, label, start, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 110, top, opacity: o, transform: s.transform }}>
      <DoorFace w={220} h={340} label={label} />
    </div>
  );
};

type Rd = { tex: string; val?: string; start: number };

/** Two doors side by side, a "+1" arrow between them, a gcd readout under each. */
const Lockers: React.FC<{ la: string; lb: string; t0: number; t1: number; tArrow: number; ra?: Rd; rb?: Rd; sign?: { k: 'neq' | 'eq'; start: number }; mark?: { k: 'ok' | 'no'; start: number }; top?: number; out?: number }> = ({ la, lb, t0, t1, tArrow, ra, rb, sign, mark, top = 240, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  const ar = ease(f, tArrow, 14);
  const cy = top + 170;
  const read = (cx: number, r?: Rd) =>
    r && (
      <>
        <Eq cx={cx} y={top + 360} start={r.start} size={52} tex={r.tex} />
        {r.val !== undefined && <Tag x={cx} y={top + 420} start={r.start + 8} center w={300} size={104}>{r.val}</Tag>}
      </>
    );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Door cx={760} top={top} label={la} start={t0} />
      <Door cx={1160} top={top} label={lb} start={t1} />
      <Svg>
        {ar > 0.02 && <line x1={895} y1={cy} x2={895 + 130 * ar} y2={cy} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />}
        {ar > 0.9 && <path d={`M1005 ${cy - 22} L1029 ${cy} L1005 ${cy + 22}`} stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </Svg>
      <Tag x={960} y={cy - 84} start={tArrow} center w={200} size={54} color={C.muted}>+1</Tag>
      {read(760, ra)}
      {read(1160, rb)}
      {sign && <Tag x={960} y={top + 405} start={sign.start} center w={200} size={130} color={sign.k === 'neq' ? BAD : DK}>{sign.k === 'neq' ? '≠' : '='}</Tag>}
      {mark && <Mk kind={mark.k} x={960} y={top + 275} start={mark.start} size={72} />}
    </div>
  );
};

/** Compact pair on one row: chip, +1, chip, then two gcd readouts and a mark. (x, y) = top-left of the first chip. */
const MiniPair: React.FC<{ a: number; N: number; x: number; y: number; start: number; tRead: number; tMark: number; out?: number }> = ({ a, N, x, y, start, tRead, tMark, out }) => {
  const f = useCurrentFrame();
  const gcd = (p: number, q: number): number => (q === 0 ? p : gcd(q, p % q));
  const b = a + 1;
  const ga = gcd(a, N);
  const gb = gcd(b, N);
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Chip cx={x + 75} cy={y + 55} text={String(a)} start={start} w={150} h={110} fs={70} />
      <Tag x={x + 235} y={y + 5} start={start + 4} center w={150} size={44} color={C.muted}>+1</Tag>
      <Tag x={x + 235} y={y + 50} start={start + 4} center w={150} size={56} color={C.muted}>→</Tag>
      <Chip cx={x + 395} cy={y + 55} text={String(b)} start={start + 6} w={150} h={110} fs={70} />
      <Eq x={x + 520} y={y - 22} start={tRead} size={52} tex={T`\gcd(${a},${N})=${ga}`} />
      <Eq x={x + 520} y={y + 58} start={tRead + 6} size={52} tex={T`\gcd(${b},${N})=${gb}`} />
      <Tag x={x + 1000} y={y + 5} start={tMark} size={100} color={ga === gb ? DK : BAD}>{ga === gb ? '=' : '≠'}</Tag>
      <Mk kind={ga === gb ? 'ok' : 'no'} x={x + 1190} y={y + 55} start={tMark + 4} size={64} />
    </div>
  );
};

// ---------- remainder strip ----------

const Strip: React.FC<{ p: number; cx: number; y: number; bw?: number; start: number; cross0?: number; cross1?: number; okAt?: number; tags?: [number, number]; tagsOut?: number; out?: number; fs?: number; label?: string }> = ({ p, cx, y, bw = 110, start, cross0 = 1e9, cross1 = 1e9, okAt = 1e9, tags, tagsOut, out, fs = 64, label }) => {
  const f = useCurrentFrame();
  const gap = 10;
  const total = p * bw + (p - 1) * gap;
  const x0 = cx - total / 2;
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {label && <Tag x={x0} y={y - 58} start={start} size={40} color={C.muted}>{label}</Tag>}
      {range(p).map((i) => {
        const isEnd = i === 0 || i === p - 1;
        const cAt = i === 0 ? cross0 : i === p - 1 ? cross1 : 1e9;
        const cr = ease(f, cAt, 10);
        const eligible = isEnd && cAt < 1e8;
        const green = !eligible && f >= okAt;
        const s = fadeUp(f, start + i * 3, 10);
        const crossed = cr > 0.5;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (bw + gap), top: y, width: bw, height: bw, borderRadius: 20, boxSizing: 'border-box', background: crossed ? '#fdecec' : green ? 'rgba(33,196,93,0.22)' : '#fff', border: `5px solid ${crossed ? BAD : green ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: crossed ? '#c9a0a0' : green ? DK : C.ink, opacity: s.opacity, transform: s.transform, boxShadow: green ? '0 0 22px rgba(33,196,93,0.4)' : 'none' }}>
            {i}
            {cr > 0 && (
              <svg width={bw} height={bw} viewBox="0 0 100 100" style={{ position: 'absolute', left: -5, top: -5 }}>
                <path d="M22 22 L78 78 M78 22 L22 78" stroke={BAD} strokeWidth={9} strokeLinecap="round" strokeDasharray={120} strokeDashoffset={120 * (1 - cr)} />
              </svg>
            )}
          </div>
        );
      })}
      {tags && (
        <>
          <Tag x={x0} y={y + bw + 14} start={tags[0]} size={42} color={BAD} out={tagsOut}>0: n is a multiple of {p}</Tag>
          <Tag x={x0 + total} y={y + bw + 66} start={tags[1]} size={42} color={BAD} right w={800} out={tagsOut}>{p - 1}: n + 1 is a multiple of {p}</Tag>
        </>
      )}
    </div>
  );
};

// ---------- filters (funnels) and the survivor counter ----------

const FX = [760, 1160, 1560];
const Funnels: React.FC<{ start: number; active: number; actAt: number; y?: number }> = ({ start, active, actAt, y = 170 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[3, 5, 7].map((p, i) => {
        const cx = FX[i];
        const s = fadeUp(f, start + i * 5, 12);
        const isAct = i === active;
        const lit = isAct ? ease(f, actAt, 10) : i < active ? 1 : 0;
        const col = PCOL[p];
        return (
          <div key={p} style={{ position: 'absolute', inset: 0, opacity: (s.opacity as number) * (0.45 + 0.55 * lit), transform: s.transform }}>
            <Svg>
              <polygon points={`${cx - 130},${y} ${cx + 130},${y} ${cx + 45},${y + 95} ${cx + 45},${y + 135} ${cx - 45},${y + 135} ${cx - 45},${y + 95}`} fill={PSOFT[p]} stroke={col} strokeWidth={isAct ? 9 : 5} strokeLinejoin="round" />
              <text x={cx} y={y + 66} textAnchor="middle" fontSize={72} fontWeight={900} fill={col} fontFamily="inherit">{p}</text>
            </Svg>
            {i < active && <Mk kind="ok" x={cx + 118} y={y + 6} start={start} size={46} />}
          </div>
        );
      })}
    </>
  );
};

const Counter: React.FC<{ vals: [string, number, string][] }> = ({ vals }) => {
  const f = useCurrentFrame();
  let cur = vals[0];
  for (const v of vals) if (f >= v[1]) cur = v;
  const k = 1 + 0.16 * (1 - ease(f, cur[1], 12));
  return (
    <>
      <Box x={120} y={190} w={300} h={170} start={-100} border={cur[2]} radius={32}>
        <span style={{ fontSize: 112, fontWeight: 900, color: cur[2], display: 'inline-block', transform: `scale(${k})` }}>{cur[0]}</span>
      </Box>
      <Tag x={270} y={372} start={-100} center w={340} size={42} color={C.muted}>numbers left</Tag>
    </>
  );
};

// ---------- question card + choices ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; N?: number; M?: number; mark?: { many?: number; eq?: number } }> = ({ x, y, w, size, start, N = 105, M = 210, mark = {} }) => {
  const f = useCurrentFrame();
  const Mk2 = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ whiteSpace: 'nowrap' }}>For {Mk2(mark.many, 'how many integers')} <Tex tex={T`n`} size={t} /> with <Tex tex={T`1\le n\le${M}`} size={t} />,</div>
      <div style={{ whiteSpace: 'nowrap' }}>is {Mk2(mark.eq, <Tex tex={T`\gcd(n,${N})=\gcd(n+1,${N})`} size={t} />)} ?</div>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start: (i: number) => number; lit?: (i: number) => [number, number] | null; ok?: number; okStart?: number; red?: [number, number, number][]; gap?: number }> = ({ x, y, size = 44, start, lit, ok, okStart = 0, red = [], gap = 20 }) => {
  const f = useCurrentFrame();
  const g = ok === undefined ? 0 : ease(f, okStart, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isOk = i === ok && g > 0.5;
        const l = lit ? lit(i) : null;
        const on = l ? ease(f, l[0], 8) * (1 - ease(f, l[1], 8)) : 0;
        const rd = red.some(([ci, a, b]) => ci === i && f >= a && f < b);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isOk ? 'rgba(33,196,93,0.2)' : rd ? 'rgba(239,67,67,0.14)' : on > 0.3 ? C.violetSoft : C.card, border: `4px solid ${isOk ? OK : rd ? BAD : on > 0.3 ? P5 : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: isOk ? '0 0 30px rgba(33,196,93,0.55)' : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => (
  <>
    <Tag x={960} y={150} start={-100} center w={800} size={46} color={C.muted}>two lockers, side by side</Tag>
    <Lockers la="14" lb="15" t0={-100} t1={-100} tArrow={-100} ra={{ tex: T`\gcd(14,105)`, val: '7', start: at(scene, 1, 0.25) }} rb={{ tex: T`\gcd(15,105)`, val: '15', start: at(scene, 1, 0.5) }} sign={{ k: 'neq', start: at(scene, 1, 0.78) }} />
  </>
);

// ---------- Scene: question / try ----------

const Question: SceneComponent = ({ scene }) => {
  const st = [at(scene, 3, 0), at(scene, 3, 0.34), at(scene, 3, 0.67), at(scene, 4, 0), at(scene, 4, 0.5)];
  const en = [st[1], st[2], at(scene, 4, 0), st[4], at(scene, 4, 1)];
  return (
    <>
      <QuestionCard x={100} y={160} w={1700} size={58} start={at(scene, 0, 0.3)} mark={{ many: at(scene, 1, 0.6), eq: at(scene, 2, 0.3) }} />
      <ChoiceRow x={110} y={500} size={64} gap={26} start={(i) => st[i]} lit={(i) => [st[i], en[i]]} />
    </>
  );
};

const PauseScene = (seconds: number, N = 105, M = 210, choices = true): SceneComponent => ({ scene }) => (
  <>
    <QuestionCard x={60} y={150} w={1330} size={40} start={-100} N={N} M={M} />
    {choices && <ChoiceRow x={60} y={400} size={46} gap={14} start={() => -100} />}
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const cy = 360 - 235 * ease(f, l1 + 2, 16);
  return (
    <>
      <Box x={230} y={cy} w={1460} h={110} start={at(scene, 0, 0.05)} border={P5} bg={C.violetSoft} radius={28}>
        <span style={{ fontSize: 56, fontWeight: 900, color: P5 }}>gcd = the biggest number dividing both</span>
      </Box>
      <Lockers la="1" lb="2" top={255} t0={at(scene, 1, 0.05)} t1={at(scene, 1, 0.1)} tArrow={at(scene, 1, 0.15)} ra={{ tex: T`\gcd(1,105)`, val: '1', start: at(scene, 1, 0.35) }} rb={{ tex: T`\gcd(2,105)`, val: '1', start: at(scene, 1, 0.5) }} sign={{ k: 'eq', start: at(scene, 1, 0.68) }} mark={{ k: 'ok', start: at(scene, 1, 0.78) }} out={l2} />
      <Lockers la="14" lb="15" top={255} t0={at(scene, 2, 0.02)} t1={at(scene, 2, 0.06)} tArrow={at(scene, 2, 0.1)} ra={{ tex: T`\gcd(14,105)`, val: '7', start: at(scene, 2, 0.3) }} rb={{ tex: T`\gcd(15,105)`, val: '15', start: at(scene, 2, 0.45) }} sign={{ k: 'neq', start: at(scene, 2, 0.65) }} mark={{ k: 'no', start: at(scene, 2, 0.75) }} />
    </>
  );
};

// ---------- Scene: key ----------

const Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 4, 0);
  const gl = ease(f, at(scene, 2, 0.1), 12);
  const bcol = gl > 0.5 ? P5 : C.muted;
  const lineIn = ease(f, at(scene, 0, 0.3), 16);
  return (
    <>
      <Out at={l4}>
        <Eq cx={960} y={130} start={at(scene, 0, 0.1)} size={60} tex={T`\gcd(n,105)=\gcd(n+1,105)=g`} />
        <Svg>
          <line x1={460} y1={420} x2={460 + 1000 * lineIn} y2={420} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
          {lineIn > 0.5 && (
            <>
              <circle cx={760} cy={420} r={16} fill={P5} />
              <circle cx={1160} cy={420} r={16} fill={P5} />
              <path d="M760 385 L760 350 L1160 350 L1160 385" stroke={bcol} strokeWidth={gl > 0.5 ? 10 : 6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, at(scene, 0, 0.5), 12)} />
            </>
          )}
        </Svg>
        <Eq cx={760} y={445} start={at(scene, 0, 0.4)} size={56} tex="n" />
        <Eq cx={1160} y={445} start={at(scene, 0, 0.5)} size={56} tex="n+1" />
        <Tag x={960} y={268} start={at(scene, 0, 0.6)} center w={500} size={56} color={bcol}>gap = 1</Tag>
        <Eq cx={760} y={525} start={at(scene, 1, 0.25)} size={60} tex={T`g\mid n`} />
        <Eq cx={1160} y={525} start={at(scene, 1, 0.55)} size={60} tex={T`g\mid n+1`} />
        <Eq cx={960} y={625} start={at(scene, 2, 0.35)} size={64} tex={T`g\mid(n+1)-n=1`} />
        <Box x={810} y={735} w={300} h={100} start={at(scene, 3, 0.15)} border={OK} bg="rgba(33,196,93,0.16)" radius={24}>
          <Tex tex="g=1" size={72} color={DK} />
        </Box>
        <Eq x={1150} y={745} start={at(scene, 3, 0.5)} size={56} tex={T`\text{both }\gcd\text{ values}=1`} />
      </Out>
      <Eq cx={960} y={210} start={at(scene, 4, 0.2)} size={92} tex={T`105=${tc(P3, '3')}\times${tc(P5, '5')}\times${tc(P7, '7')}`} />
      <Eq cx={960} y={360} start={at(scene, 5, 0.2)} size={58} tex={T`n\ \text{is not a multiple of }${tc(P3, '3')},\,${tc(P5, '5')},\,${tc(P7, '7')}`} />
      <Eq cx={960} y={480} start={at(scene, 5, 0.55)} size={58} tex={T`n+1\ \text{is not a multiple of }${tc(P3, '3')},\,${tc(P5, '5')},\,${tc(P7, '7')}`} />
      <Eq cx={880} y={650} start={at(scene, 6, 0.3)} size={60} tex={T`\text{both }\gcd\text{ values}=1\;\Longrightarrow\;\text{they are equal}`} />
      <Mk kind="ok" x={1760} y={690} start={at(scene, 6, 0.75)} size={72} />
    </>
  );
};

// ---------- Scene: sol1-three / five / seven ----------

const Three: SceneComponent = ({ scene }) => {
  const l3 = at(scene, 3, 0);
  return (
    <>
      <Counter vals={[['210', -100, C.ink], ['70', at(scene, 3, 0.72), P3]]} />
      <Funnels start={at(scene, 0, 0.1)} active={0} actAt={at(scene, 1, 0)} />
      <Strip p={3} cx={1160} y={470} bw={150} start={at(scene, 1, 0.1)} cross0={at(scene, 1, 0.45)} cross1={at(scene, 1, 0.8)} okAt={at(scene, 2, 0.5)} tags={[at(scene, 1, 0.5), at(scene, 1, 0.85)]} label="remainder of n ÷ 3" out={l3} />
      {['1', '4', '7', '10', '…'].map((v, i) => (
        <Chip key={v} cx={910 + i * 130} cy={500} text={v} start={l3 + 6 + i * 6} w={110} h={100} fs={60} color={v === '…' ? C.muted : P3} bg={v === '…' ? C.card : PSOFT[3]} />
      ))}
      <Eq cx={1160} y={610} start={at(scene, 3, 0.4)} size={76} tex={T`210\times\dfrac13=70`} />
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bw = 130;
  const total = 5 * bw + 40;
  const x0 = 1160 - total / 2;
  const items: [number, number][] = [[1, 1], [4, 4], [7, 2], [10, 0], [13, 3]];
  return (
    <>
      <Counter vals={[['70', -100, P3], ['42', at(scene, 3, 0.75), P5]]} />
      <Funnels start={-100} active={1} actAt={at(scene, 0, 0)} />
      <Strip p={5} cx={1160} y={540} bw={bw} start={at(scene, 0, 0.1)} cross0={at(scene, 0, 0.35)} cross1={at(scene, 0, 0.75)} okAt={at(scene, 1, 0.3)} tags={[at(scene, 0, 0.4), at(scene, 0, 0.8)]} tagsOut={at(scene, 2, 0)} />
      <Tag x={1160} y={420} start={at(scene, 1, 0.5)} center w={900} size={52} color={DK} out={at(scene, 2, 0)}>3 of every 5 stay</Tag>
      {items.map(([v, r], i) => {
        const t = at(scene, 2, 0.12 + i * 0.16);
        const d = ease(f, t, 14);
        const bad = r === 0 || r === 4;
        const cx = x0 + r * (bw + 10) + bw / 2;
        return (
          <div key={v} style={{ position: 'absolute', left: cx - 50, top: 340 + 100 * d, width: 100, height: 90, opacity: ease(f, t, 6), borderRadius: 22, boxSizing: 'border-box', background: bad ? '#fdecec' : 'rgba(33,196,93,0.22)', border: `5px solid ${bad ? BAD : OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: bad ? BAD : DK }}>{v}</div>
        );
      })}
      <Eq cx={1160} y={700} start={at(scene, 3, 0.35)} size={72} tex={T`70\times\dfrac35=42`} />
    </>
  );
};

const Seven: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  return (
    <>
      <Counter vals={[['42', -100, P5], ['30', at(scene, 2, 0.75), P7]]} />
      <Funnels start={-100} active={2} actAt={at(scene, 0, 0)} />
      <Strip p={7} cx={1160} y={450} bw={110} start={at(scene, 0, 0.1)} cross0={at(scene, 0, 0.35)} cross1={at(scene, 0, 0.6)} okAt={at(scene, 0, 0.8)} tags={[at(scene, 0, 0.4), at(scene, 0, 0.65)]} tagsOut={l1} label="remainder of n ÷ 7" out={l3} />
      <Tag x={1160} y={570} start={at(scene, 1, 0.1)} center w={1400} size={50} out={l2}>survivors: <span style={{ color: DK }}>1, 7, 13, 16, 22, 28, …</span></Tag>
      <Tag x={1160} y={625} start={at(scene, 1, 0.3)} center w={1400} size={46} color={C.muted} out={l2}>the pattern repeats every 15</Tag>
      <Tag x={1160} y={680} start={at(scene, 1, 0.55)} center w={1500} size={46} out={l2}>1, 16, 31, 46 … <span style={{ color: P7 }}>remainders by 7: 1, 2, 3, 4 …</span></Tag>
      <Eq cx={1160} y={640} start={at(scene, 2, 0.35)} size={72} tex={T`42\times\dfrac57=30`} out={l3} />
      <Eq cx={1100} y={390} start={at(scene, 3, 0.3)} size={76} tex={T`\dfrac{1}{${tc(P3, '\\cancel{3}')}}\times\dfrac{${tc(P3, '\\cancel{3}')}}{${tc(P5, '\\cancel{5}')}}\times\dfrac{${tc(P5, '\\cancel{5}')}}{7}=\dfrac17`} />
      <Eq cx={1100} y={650} start={at(scene, 4, 0.3)} size={68} tex={T`210\times\dfrac17=30`} />
      <Answer x={1640} y={640} value="30" start={at(scene, 5, 0.88)} chime={CHIME} />
      <Tag x={1640} y={780} start={at(scene, 5, 0.88)} center w={300} size={54} color={DK}>choice B</Tag>
    </>
  );
};

// ---------- Scene: sol2 ----------

const COLS = [520, 960, 1400];
const BAR_Y = 140;
const SETS = [T`\{1\}`, T`\{1,2,3\}`, T`\{1,2,3,4,5\}`];
const CNT = ['1 choice', '3 choices', '5 choices'];
const CHIPS = [1, 16, 22, 31, 37, 43, 46, 52, 58, 61, 67, 73, 82, 88, 103];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const l7 = at(scene, 7, 0);
  const l8 = at(scene, 8, 0);
  const rows = [CHIPS.slice(0, 8), CHIPS.slice(8)];
  return (
    <>
      <Box x={160} y={BAR_Y} w={780} h={70} start={at(scene, 0, 0.1)} border={P5} bg={C.violetSoft} radius={18}>
        <span style={{ fontSize: 44, fontWeight: 900, color: P5 }}>1 … 105</span>
      </Box>
      <Tag x={160} y={BAR_Y + 78} start={at(scene, 0, 0.4)} size={38} color={C.muted}>one block</Tag>
      <Box x={980} y={BAR_Y} w={780} h={70} start={at(scene, 7, 0.1)} border={P7} bg={PSOFT[7]} radius={18}>
        <span style={{ fontSize: 44, fontWeight: 900, color: P7 }}>106 … 210</span>
      </Box>
      <Tag x={980} y={BAR_Y + 78} start={at(scene, 7, 0.3)} size={38} color={C.muted}>same pattern, +105</Tag>
      {[3, 5, 7].map((p, i) => <Tag key={p} x={COLS[i]} y={290} start={at(scene, 1, 0.1 + i * 0.1)} center w={300} size={60} color={PCOL[p]}>÷{p}</Tag>)}
      {/* L1 example row, L2-L3 follow-ups */}
      <Out at={l5}>
        <Tag x={90} y={375} start={at(scene, 1, 0.3)} size={54}>n = 16</Tag>
        {[1, 1, 2].map((v, i) => (
          <Box key={i} x={COLS[i] - 50} y={365} w={100} h={90} start={at(scene, 1, 0.45 + i * 0.12)} border={PCOL[[3, 5, 7][i]]} bg={PSOFT[[3, 5, 7][i]]} radius={20}>
            <span style={{ fontSize: 60, fontWeight: 900, color: PCOL[[3, 5, 7][i]] }}>{v}</span>
          </Box>
        ))}
        <Out at={l4}>
          <Eq cx={960} y={480} start={at(scene, 2, 0.3)} size={64} tex={T`${tc(P3, '3')}\times${tc(P5, '5')}\times${tc(P7, '7')}=105\ \text{combos}`} />
          <Eq cx={960} y={590} start={at(scene, 3, 0.35)} size={54} tex={T`a<b,\ \text{same combo}\Rightarrow105\mid b-a`} />
          <Eq cx={960} y={680} start={at(scene, 3, 0.65)} size={54} tex={T`\text{but }0<b-a<105`} />
          <Mk kind="no" x={1560} y={705} start={at(scene, 3, 0.85)} size={72} />
        </Out>
        {/* L4: one-to-one */}
        <Tag x={560} y={470} start={at(scene, 4, 0.1)} center w={420} size={44} color={C.muted} out={l5}>numbers 1 … 105</Tag>
        <Tag x={1360} y={470} start={at(scene, 4, 0.1)} center w={420} size={44} color={C.muted} out={l5}>105 combos</Tag>
        <Svg>
          {range(6).map((i) => {
            const t = ease(f, at(scene, 4, 0.2 + i * 0.08), 12);
            const yy = 560 + i * 38;
            return (
              <g key={i} opacity={t}>
                <circle cx={560} cy={yy} r={13} fill={P5} />
                <circle cx={1360} cy={yy} r={13} fill={P3} />
                <line x1={590} y1={yy} x2={1320} y2={yy} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
              </g>
            );
          })}
        </Svg>
        <Tag x={960} y={800} start={at(scene, 4, 0.7)} center w={900} size={44} color={DK}>each combo exactly once</Tag>
      </Out>
      {/* L5: allowed sets */}
      <Tag x={60} y={375} start={at(scene, 5, 0.05)} size={42} color={C.muted}>allowed</Tag>
      {SETS.map((s, i) => <Eq key={i} cx={COLS[i]} y={365} start={at(scene, 5, 0.25 + i * 0.22)} size={64} color={PCOL[[3, 5, 7][i]]} tex={s} />)}
      {CNT.map((s, i) => <Tag key={s} x={COLS[i]} y={455} start={at(scene, 5, 0.3 + i * 0.22)} center w={300} size={44} color={PCOL[[3, 5, 7][i]]}>{s}</Tag>)}
      {/* L6 */}
      <Eq cx={960} y={535} start={at(scene, 6, 0.1)} size={72} tex={T`${tc(P3, '1')}\times${tc(P5, '3')}\times${tc(P7, '5')}=15`} out={l7} />
      <Eq cx={960} y={535} start={l7 + 8} size={72} color={DK} tex={T`2\times15=30`} out={l8} />
      <Out at={l8}>
        {rows.map((r, ri) =>
          r.map((v, i) => (
            <Chip key={v} cx={960 + (i - (r.length - 1) / 2) * 120} cy={690 + ri * 90} text={String(v)} start={at(scene, 6, 0.3 + (ri * 8 + i) * 0.04)} w={106} h={74} fs={46} color={P3} bg={PSOFT[3]} />
          )),
        )}
      </Out>
      <Box x={210} y={560} w={1500} h={220} start={l8 + 4} border={P5} bg={C.card} radius={32}>
        <div style={{ textAlign: 'center', whiteSpace: 'normal', fontSize: 54, lineHeight: 1.35, padding: '0 40px' }}>
          Pick this one when the allowed remainders are <span style={{ color: DK }}>easy to list</span>: just multiply.
        </div>
      </Box>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2, 0);
  const l6 = at(scene, 6, 0);
  const l5 = at(scene, 5, 0);
  return (
    <>
      <ChoiceRow x={110} y={150} size={48} gap={26} start={() => -100} red={[[0, 0, l2], [2, l2, l6], [4, l5, l6], [3, l6, 1e9]]} />
      {/* A */}
      <Out at={l2}>
        <Box x={160} y={330} w={780} h={110} start={at(scene, 0, 0.15)} border={BAD} bg="#fdecec" radius={22}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>1 … 105</span>
        </Box>
        <Tag x={160} y={450} start={at(scene, 0, 0.5)} size={46} color={BAD}>15 numbers: one block only</Tag>
        <Box x={980} y={330} w={780} h={110} start={at(scene, 1, 0.15)} border={OK} bg="rgba(33,196,93,0.16)" radius={22}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>106 … 210</span>
        </Box>
        <Eq cx={960} y={560} start={at(scene, 1, 0.5)} size={72} color={DK} tex={T`2\times15=30`} />
        <Tag x={960} y={680} start={at(scene, 1, 0.7)} center w={1200} size={46} color={C.muted}>n goes up to 210: two blocks</Tag>
      </Out>
      {/* C and E */}
      <Out at={l6}>
        <Box x={110} y={300} w={1700} h={100} start={at(scene, 2, 0.2)} border={BAD} bg="#fdecec" radius={22}>
          <Tex tex={T`n\ \text{avoids only remainder }0:\ 2\times4\times6=48`} size={54} />
          <span style={{ fontSize: 40, color: BAD }}>per block, n only</span>
        </Box>
        <MiniPair a={4} N={105} x={140} y={470} start={at(scene, 3, 0.2)} tRead={at(scene, 3, 0.4)} tMark={at(scene, 4, 0.5)} />
        <Eq cx={960} y={650} start={at(scene, 5, 0.3)} size={76} color={BAD} tex={T`48\times2=96`} />
      </Out>
      {/* D */}
      <Strip p={3} cx={500} y={350} bw={150} start={at(scene, 6, 0.2)} cross0={at(scene, 6, 0.4)} okAt={at(scene, 6, 0.55)} tags={[at(scene, 6, 0.45), 1e9]} label="remainder of n ÷ 3" />
      <Tag x={265} y={566} start={at(scene, 6, 0.7)} size={42} color={BAD}>2 passes too: forgotten!</Tag>
      <Eq x={1000} y={350} start={at(scene, 7, 0.4)} size={68} tex={T`2\times3\times5=30`} />
      <Eq x={1000} y={450} start={at(scene, 7, 0.8)} size={68} color={BAD} tex={T`30\times2=60`} />
      <MiniPair a={2} N={105} x={140} y={660} start={at(scene, 8, 0.1)} tRead={at(scene, 8, 0.4)} tMark={at(scene, 8, 0.8)} />
    </>
  );
};

// ---------- Scene: variant ----------

const Variant: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={100} y={190} w={1700} size={58} start={at(scene, 0, 0.05)} N={165} M={165} mark={{ eq: at(scene, 1, 0.4) }} />
    <Tag x={100} y={520} start={at(scene, 1, 0.7)} size={50} color={C.muted}>same method, new numbers</Tag>
  </>
);

// ---------- Scene: variant-answer ----------

const VariantAnswer: SceneComponent = ({ scene }) => {
  const rowsY = [340, 450, 560];
  const ps = [3, 5, 11];
  const keep = ['1', '3', '9'];
  return (
    <>
      <Eq cx={960} y={130} start={at(scene, 0, 0.1)} size={60} tex={T`\gcd(n,165)=\gcd(n+1,165)=1`} />
      <Eq cx={960} y={225} start={at(scene, 1, 0.2)} size={76} tex={T`165=${tc(P3, '3')}\times${tc(P5, '5')}\times${tc(P11, '11')}`} />
      {ps.map((p, i) => (
        <div key={p}>
          <Tag x={90} y={rowsY[i] + 6} start={at(scene, 2, 0.05 + i * 0.25)} size={56} color={PCOL[p]}>÷{p}</Tag>
          <Strip p={p} cx={330 + (p * 80 + (p - 1) * 10) / 2} y={rowsY[i]} bw={80} fs={48} start={at(scene, 2, 0.1 + i * 0.25)} cross0={at(scene, 2, 0.3 + i * 0.25)} cross1={at(scene, 2, 0.4 + i * 0.25)} okAt={at(scene, 2, 0.5 + i * 0.25)} />
          <Tag x={1370} y={rowsY[i] + 8} start={at(scene, 2, 0.65 + i * 0.1)} size={50} color={PCOL[p]}>keep {keep[i]}</Tag>
        </div>
      ))}
      <Eq cx={900} y={700} start={at(scene, 3, 0.35)} size={76} color={DK} tex={T`1\times3\times9=27`} />
      <Answer x={1700} y={640} value="27" start={at(scene, 3, 0.88)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  return (
    <>
      <Out at={l1}>
        <Lockers la="n" lb="n + 1" t0={-100} t1={-100} tArrow={-100} />
        <Eq cx={960} y={625} start={at(scene, 0, 0.35)} size={76} tex={T`\gcd(n,\,n+1)=1`} />
        <Tag x={960} y={740} start={at(scene, 0, 0.6)} center w={900} size={64} color={P5}>share nothing</Tag>
      </Out>
      <Box x={260} y={230} w={1400} h={470} start={l1 + 6} border={P5} bg={C.card} radius={36} />
      <Eq cx={960} y={300} start={at(scene, 1, 0.2)} size={58} tex={T`\gcd(n,105)=\gcd(n+1,105)`} />
      <Eq cx={960} y={400} start={at(scene, 1, 0.4)} size={64} tex={T`\Downarrow`} />
      <Eq cx={960} y={500} start={at(scene, 1, 0.45)} size={64} tex={T`\text{both }\gcd\text{ values}=1`} />
      <Tag x={960} y={600} start={at(scene, 1, 0.65)} center w={1300} size={44} color={C.muted}>count the allowed remainders, prime by prime</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseScene(5),
  key: Key,
  'sol1-three': Three,
  'sol1-five': Five,
  'sol1-seven': Seven,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: PauseScene(5, 165, 165, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-22-neighbors-gcd-105-thumb`): two lockers n and n + 1, a gcd readout under each, a big "=" topped by "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="b">It's <span style={{ color: BAD }}>96?</span></span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
        <DoorFace w={170} h={262} label="n" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 110 }}>
          <span style={{ fontSize: 86, fontWeight: 900, color: P5, lineHeight: 0.9 }}>?</span>
          <span style={{ fontSize: 150, fontWeight: 900, color: P5, lineHeight: 0.9 }}>=</span>
        </div>
        <DoorFace w={170} h={262} label="n + 1" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 70 }}>
        <Tex tex={T`\gcd(\cdot,105)`} size={44} />
        <Tex tex={T`\gcd(\cdot,105)`} size={44} />
      </div>
    </div>
  </ThumbFrame>
);
