import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-plus-18-same-gcd';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TW = C.primary; // twos
const TH = C.violet; // threes
const FI = C.amber; // fives
const OK = C.green;
const BAD = C.red;
const DK = '#0f7a37';
const SOFT = { tw: 'rgba(12,194,129,0.16)', th: C.violetSoft, fi: 'rgba(245,159,10,0.18)' };
const CHOICES = ['120', '180', '225', '240', '276'];
const T = String.raw;
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x = 0, y, tex, start, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; out?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 44, w, center, out, weight = 900, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 800) / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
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

const Sfx: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ cx: number; cy: number; text: string; start: number; w?: number; h?: number; fs?: number; color?: string; bg?: string; out?: number }> = ({ cx, cy, text, start, w = 220, h = 140, fs = 96, color = C.ink, bg = C.card, out }) => (
  <Box x={cx - w / 2} y={cy - h / 2} w={w} h={h} start={start} border={color === C.ink ? C.line : color} bg={bg} radius={28} out={out}>
    <span style={{ fontSize: fs, fontWeight: 900, color }}>{text}</span>
  </Box>
);

// ---------- the "Pair" widget: n and n+k with a gcd readout under each ----------

const Pair: React.FC<{ a: number; k: number; N: number; cx1?: number; cx2?: number; y?: number; tChip: number; tArrow: number; tChipB: number; tReadA: number; tReadB: number; tVerdict: number; out?: number; sign?: 'neq' | 'auto' }> = ({ a, k, N, cx1 = 760, cx2 = 1160, y = 420, tChip, tArrow, tChipB, tReadA, tReadB, tVerdict, out, sign = 'auto' }) => {
  const f = useCurrentFrame();
  const b = a + k;
  const ga = gcd(a, N);
  const gb = gcd(b, N);
  const same = ga === gb;
  const col = same ? DK : BAD;
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  const ar = ease(f, tArrow, 14);
  const read = (cx: number, n: number, g: number, t: number) => (
    <>
      <Eq x={cx - 170} y={y + 100} start={t} size={50} tex={`\\gcd(${n},${N})`} />
      <Tag x={cx} y={y + 160} start={t + 6} center w={300} size={116} color={ease(f, tVerdict, 10) > 0.5 ? col : C.ink}>{g}</Tag>
    </>
  );
  const mid = (cx1 + cx2) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Chip cx={cx1} cy={y} text={String(a)} start={tChip} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {ar > 0.02 && <line x1={cx1 + 130} y1={y} x2={cx1 + 130 + (cx2 - cx1 - 260) * ar} y2={y} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />}
        {ar > 0.9 && <path d={`M${cx2 - 150} ${y - 22} L${cx2 - 126} ${y} L${cx2 - 150} ${y + 22}`} stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      <Tag x={mid} y={y - 90} start={tArrow} center w={260} size={52} color={C.muted}>+{k}</Tag>
      <Chip cx={cx2} cy={y} text={String(b)} start={tChipB} />
      {read(cx1, a, ga, tReadA)}
      {read(cx2, b, gb, tReadB)}
      {sign === 'neq' || !same ? (
        <Tag x={mid} y={y + 150} start={tVerdict} center w={200} size={130} color={BAD}>≠</Tag>
      ) : (
        <Tag x={mid} y={y + 150} start={tVerdict} center w={200} size={130} color={DK}>=</Tag>
      )}
      <Mk kind={same ? 'ok' : 'no'} x={mid} y={y + 330} start={tVerdict + 4} size={72} />
    </div>
  );
};

/** Compact pair on one row: chip -> chip, then the two gcd readouts and a mark. (x, y) = top-left of the chips. */
const MiniPair: React.FC<{ a: number; k: number; N: number; x: number; y: number; start: number; tRead: number; tMark: number; out?: number }> = ({ a, k, N, x, y, start, tRead, tMark, out }) => {
  const f = useCurrentFrame();
  const b = a + k;
  const ga = gcd(a, N);
  const gb = gcd(b, N);
  const same = ga === gb;
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Chip cx={x + 75} cy={y + 55} text={String(a)} start={start} w={150} h={110} fs={70} />
      <Tag x={x + 235} y={y + 5} start={start + 4} center w={150} size={44} color={C.muted}>+{k}</Tag>
      <Tag x={x + 235} y={y + 50} start={start + 4} center w={150} size={56} color={C.muted}>→</Tag>
      <Chip cx={x + 395} cy={y + 55} text={String(b)} start={start + 6} w={150} h={110} fs={70} />
      <Eq x={x + 520} y={y - 22} start={tRead} size={50} tex={T`\gcd(${a},${N})=${ga}`} />
      <Eq x={x + 520} y={y + 58} start={tRead + 6} size={50} tex={T`\gcd(${b},${N})=${gb}`} />
      <Mk kind={same ? 'ok' : 'no'} x={x + (Math.max(ga, gb) >= 10 ? 1070 : 990)} y={y + 55} start={tMark} size={64} />
    </div>
  );
};

// ---------- parts bar: 600 = 8 | 3 | 25 ----------

const COLX = [640, 990, 1340];
const COLW = 260;
const PARTS: [string, string, string, string][] = [['8', '2s', TW, SOFT.tw], ['3', '3s', TH, SOFT.th], ['25', '5s', FI, SOFT.fi]];

const PartsBar: React.FC<{ y: number; start: number; labelStart?: number; xs?: number[]; h?: number; fs?: number; out?: number }> = ({ y, start, labelStart, xs = COLX, h = 100, fs = 64, out }) => (
  <>
    {PARTS.map(([v, lab, col, bg], i) => (
      <div key={i}>
        <Box x={xs[i]} y={y} w={COLW} h={h} start={start + i * 5} border={col} bg={bg} radius={22} out={out}>
          <span style={{ fontSize: fs, fontWeight: 900, color: col }}>{v}</span>
        </Box>
        {i < 2 && <Tag x={xs[i] + COLW + 45} y={y + h * 0.1} start={start + i * 5 + 4} center w={80} size={64} color={C.muted} out={out}>×</Tag>}
        {labelStart !== undefined && <Tag x={xs[i] + COLW / 2} y={y + h + 10} start={labelStart + i * 4} center w={COLW} size={46} color={col} out={out}>{lab}</Tag>}
      </div>
    ))}
  </>
);

// ---------- digit row ----------

const DigitRow: React.FC<{ x: number; y: number; digits: number[]; size?: number; gap?: number; start: number; strike?: Record<number, number>; glow?: Record<number, number> }> = ({ x, y, digits, size = 100, gap = 14, start, strike = {}, glow = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {digits.map((d, i) => {
        const sh = ease(f, start + i * 3, 8);
        const st = ease(f, strike[d] ?? 1e9, 10);
        const gl = ease(f, glow[d] ?? 1e9, 12);
        const left = x + i * (size + gap);
        return (
          <div key={d} style={{ position: 'absolute', left, top: y, width: size, height: size, borderRadius: 20, boxSizing: 'border-box', background: st > 0.5 ? '#fdecec' : gl > 0.5 ? 'rgba(33,196,93,0.25)' : '#fff', border: `5px solid ${st > 0.5 ? BAD : gl > 0.5 ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, color: st > 0.5 ? '#c9a0a0' : gl > 0.5 ? DK : C.ink, opacity: sh, boxShadow: gl > 0.5 ? '0 0 26px rgba(33,196,93,0.5)' : 'none' }}>
            {d}
            {st > 0 && (
              <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: -5, top: -5 }}>
                <path d="M22 22 L78 78 M78 22 L22 78" stroke={BAD} strokeWidth={9} strokeLinecap="round" strokeDasharray={120} strokeDashoffset={120 * (1 - st)} />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- checklist (left) ----------

const Checklist: React.FC<{ items: { tag: string; color: string; note: string; start: number }[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => (
        <div key={i} style={{ position: 'absolute', left: 50, top: 170 + i * 110, width: 480, height: 90, borderRadius: 22, background: C.card, border: `4px solid ${it.color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.06)', ...fadeUp(f, it.start, 10) }}>
          <span style={{ background: it.color, color: '#fff', borderRadius: 14, padding: '2px 16px', fontSize: 46, fontWeight: 900 }}>{it.tag}</span>
          <span style={{ fontSize: 46, fontWeight: 900, color: OK }}>✓</span>
          <span style={{ fontSize: 42, fontWeight: 800 }}>{it.note}</span>
        </div>
      ))}
    </>
  );
};

// ---------- question card + choices ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; mark?: { many?: number; eq?: number } }> = ({ x, y, w, size, start, mark = {} }) => {
  const f = useCurrentFrame();
  const M = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ whiteSpace: 'nowrap' }}>For {M(mark.many, 'how many positive integers')} <Tex tex={T`n\le600`} size={t} />,</div>
      <div style={{ whiteSpace: 'nowrap' }}>is {M(mark.eq, <Tex tex={T`\gcd(n,600)=\gcd(n+18,600)`} size={t} />)} ?</div>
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
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isOk ? 'rgba(33,196,93,0.2)' : rd ? 'rgba(239,67,67,0.14)' : on > 0.3 ? C.violetSoft : C.card, border: `4px solid ${isOk ? OK : rd ? BAD : on > 0.3 ? TH : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: isOk ? '0 0 30px rgba(33,196,93,0.55)' : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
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
    <Eq x={400} y={165} start={-100} size={64} tex={T`\gcd(n,600)\overset{?}{=}\gcd(n+18,600)`} />
    <Tag x={760} y={290} start={-100} center w={300} size={44} color={C.muted}>n</Tag>
    <Tag x={1160} y={290} start={at(scene, 1, 0)} center w={300} size={44} color={C.muted}>n + 18</Tag>
    <Pair a={7} k={18} N={600} tChip={-100} tArrow={at(scene, 1, 0.1)} tChipB={at(scene, 1, 0.3)} tReadA={at(scene, 0, 0.55)} tReadB={at(scene, 1, 0.55)} tVerdict={at(scene, 1, 0.8)} sign="neq" />
  </>
);

// ---------- Scene: question / try ----------

const Question: SceneComponent = ({ scene }) => {
  const st = [at(scene, 3, 0), at(scene, 3, 0.34), at(scene, 3, 0.67), at(scene, 4, 0), at(scene, 4, 0.5)];
  const en = [st[1], st[2], at(scene, 4, 0), st[4], at(scene, 4, 1)];
  return (
    <>
      <QuestionCard x={100} y={160} w={1700} size={58} start={at(scene, 0, 0.3)} mark={{ many: at(scene, 1, 0.6), eq: at(scene, 2, 0.3) } } />
      <ChoiceRow x={110} y={500} size={64} gap={26} start={(i) => st[i]} lit={(i) => [st[i], en[i]]} />
    </>
  );
};

const PauseScene = (seconds: number): SceneComponent => ({ scene }) => (
  <>
    <QuestionCard x={60} y={150} w={1330} size={40} start={-100} />
    <ChoiceRow x={60} y={400} size={46} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Tag x={760} y={290} start={0} center w={300} size={44} color={C.muted}>n</Tag>
    <Tag x={1160} y={290} start={0} center w={300} size={44} color={C.muted}>n + 18</Tag>
    <Pair a={1} k={18} N={600} tChip={at(scene, 0, 0.45)} tArrow={at(scene, 0, 0.5)} tChipB={at(scene, 0, 0.55)} tReadA={at(scene, 0, 0.68)} tReadB={at(scene, 0, 0.78)} tVerdict={at(scene, 0, 0.9)} out={at(scene, 1, 0)} />
    <Pair a={2} k={18} N={600} tChip={at(scene, 1, 0.05)} tArrow={at(scene, 1, 0.1)} tChipB={at(scene, 1, 0.15)} tReadA={at(scene, 1, 0.35)} tReadB={at(scene, 1, 0.5)} tVerdict={at(scene, 1, 0.7)} />
  </>
);

// ---------- Scene: sol1-split ----------

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const label = (tex: string, y: number, start: number, out?: number) => <Eq x={90} y={y} start={start} size={48} tex={tex} out={out} />;
  const slots = (y: number, vals: string[], start: number, out?: number) =>
    vals.map((v, i) => (
      <Box key={`${y}-${i}-${v}-${start}`} x={COLX[i]} y={y} w={COLW} h={84} start={start + i * 4} border={PARTS[i][2]} bg={PARTS[i][3]} radius={20} out={out}>
        <span style={{ fontSize: 56, fontWeight: 900, color: v === '?' ? C.muted : PARTS[i][2] }}>{v}</span>
      </Box>
    ));
  const x2 = COLX.map((x) => x + COLW / 2 - 100);
  void f;
  return (
    <>
      <Eq x={90} y={175} start={at(scene, 0, 0.1)} size={64} tex="600=" />
      <PartsBar y={160} start={at(scene, 0, 0.2)} />
      {/* prime powers */}
      {[T`2^3`, '3', T`5^2`].map((t, i) => <Eq key={i} x={COLX[i] + COLW / 2 - 40} y={290} start={at(scene, 1, 0.1 + i * 0.12)} size={64} color={PARTS[i][2]} tex={t} />)}
      {['twos', 'threes', 'fives'].map((t, i) => <Tag key={t} x={COLX[i] + COLW / 2} y={365} start={at(scene, 1, 0.15 + i * 0.12)} center w={COLW} size={42} color={PARTS[i][2]}>{t}</Tag>)}
      {/* slot row for gcd(n,600) */}
      {label(T`\gcd(n,600)=`, 495, at(scene, 2, 0.1), l3)}
      {slots(470, ['?', '?', '?'], at(scene, 2, 0.15), l3)}
      {label(T`\gcd(60,600)=`, 495, l3 + 4, l4)}
      {slots(470, ['4', '3', '5'], l3 + 4, l4)}
      <Eq x={1625} y={485} start={at(scene, 3, 0.7)} size={60} tex={T`=60`} out={l4} />
      {/* L4: n and n+18 rows, match? between */}
      {label(T`\gcd(n,600)=`, 495, l4 + 4)}
      {slots(470, ['?', '?', '?'], l4 + 4)}
      {label(T`\gcd(n+18,600)=`, 645, l4 + 8)}
      {slots(620, ['?', '?', '?'], l4 + 8)}
      {x2.map((x, i) => <Tag key={i} x={x + 100} y={563} start={at(scene, 4, 0.3 + i * 0.12)} center w={COLW} size={42} color={C.muted}>match?</Tag>)}
    </>
  );
};

// ---------- Scene: sol1-threes ----------

const Threes: SceneComponent = ({ scene }) => (
  <>
    <Checklist items={[{ tag: '3s', color: TH, note: 'always', start: at(scene, 1, 0.85) }]} />
    <Eq x={620} y={165} start={at(scene, 0, 0.3)} size={80} tex={T`18=${tc(TH, '3')}\times6`} />
    <Tag x={620} y={290} start={at(scene, 0, 0.6)} size={46} color={TH}>a multiple of 3</Tag>
    <div style={{ position: 'absolute', left: 620, top: 410 }} />
    <Tag x={620} y={395} start={at(scene, 1, 0.3)} size={44} color={TH}>both multiples of 3</Tag>
    <MiniPair a={6} k={18} N={3} x={620} y={450} start={at(scene, 1, 0.1)} tRead={at(scene, 1, 0.3)} tMark={at(scene, 1, 0.5)} />
    <Tag x={620} y={625} start={at(scene, 1, 0.45)} size={44} color={C.muted}>neither one is</Tag>
    <MiniPair a={7} k={18} N={3} x={620} y={690} start={at(scene, 1, 0.45)} tRead={at(scene, 1, 0.6)} tMark={at(scene, 1, 0.75)} />
  </>
);

// ---------- Scene: sol1-twos ----------

const TwosRow: React.FC<{ y: number; n: number; start: number; mark?: number; faint?: boolean; out?: number }> = ({ y, n, start, mark, faint, out }) => {
  const f = useCurrentFrame();
  const p = gcd(n, 8);
  const q = gcd(n + 18, 8);
  const same = p === q;
  const o = (faint ? 0.4 : 1) * ease(f, start, 10) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const cell = (cx: number, v: string | number, col: string, bg: string, w = 120) => (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: 80, borderRadius: 18, background: bg, border: `4px solid ${col}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: col }}>{v}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {cell(700, n, C.ink, '#fff')}
      {cell(920, n + 18, C.ink, '#fff', 140)}
      {cell(1200, p, TW, SOFT.tw)}
      {cell(1580, q, TW, SOFT.tw)}
      {mark !== undefined && <Mk kind={same ? 'ok' : 'no'} x={1790} y={y + 40} start={mark} size={60} />}
    </div>
  );
};

const Twos: SceneComponent = ({ scene }) => (
  <>
    <Checklist items={[{ tag: '3s', color: TH, note: 'always', start: -100 }, { tag: '2s', color: TW, note: 'n odd', start: at(scene, 4, 0.75) }]} />
    <Tag x={700} y={175} start={at(scene, 0, 0.1)} center w={200} size={44} color={C.muted}>n</Tag>
    <Tag x={920} y={175} start={at(scene, 0, 0.1)} center w={200} size={44} color={C.muted}>n + 18</Tag>
    <Tag x={1200} y={175} start={at(scene, 0, 0.1)} center w={340} size={38} color={TW}>twos part of n</Tag>
    <Tag x={1580} y={175} start={at(scene, 0, 0.1)} center w={400} size={38} color={TW}>twos part of n + 18</Tag>
    <TwosRow y={235} n={7} start={at(scene, 0, 0.3)} mark={at(scene, 0, 0.8)} />
    <Tag x={600} y={325} start={at(scene, 1, 0.1)} size={42} color={C.muted}>even n:</Tag>
    <TwosRow y={385} n={2} start={at(scene, 2, 0.1)} mark={at(scene, 2, 0.45)} />
    <TwosRow y={470} n={4} start={at(scene, 2, 0.5)} mark={at(scene, 2, 0.85)} />
    <TwosRow y={555} n={6} start={at(scene, 3, 0.1)} mark={at(scene, 3, 0.45)} />
    <TwosRow y={640} n={8} start={at(scene, 3, 0.5)} mark={at(scene, 3, 0.85)} />
    <TwosRow y={725} n={10} start={at(scene, 4, 0.1)} faint />
    <Tag x={1000} y={325} start={at(scene, 4, 0.2)} size={44} color={TW}>repeats every 8</Tag>
  </>
);

// ---------- Scene: sol1-fives ----------

const Fives: SceneComponent = ({ scene }) => (
  <>
    <Checklist items={[{ tag: '3s', color: TH, note: 'always', start: -100 }, { tag: '2s', color: TW, note: 'n odd', start: -100 }, { tag: '5s', color: FI, note: 'no 0 2 5 7', start: at(scene, 3, 0.9) }]} />
    <Eq x={620} y={165} start={at(scene, 0, 0.35)} size={72} tex={T`18=3\cdot5+3`} />
    <Tag x={1180} y={180} start={at(scene, 0, 0.6)} size={44} color={FI}>not a multiple of 5</Tag>
    <MiniPair a={5} k={18} N={25} x={620} y={290} start={at(scene, 1, 0.1)} tRead={at(scene, 1, 0.5)} tMark={at(scene, 1, 0.8)} out={at(scene, 2, 0)} />
    <Tag x={620} y={430} start={at(scene, 1, 0.6)} size={42} color={FI} out={at(scene, 2, 0)}>fives parts 5 and 1</Tag>
    <Tag x={620} y={330} start={at(scene, 2, 0.1)} size={44} color={C.muted}>last digit of n</Tag>
    <DigitRow x={640} y={420} digits={range(10)} size={92} gap={14} start={at(scene, 2, 0.05)} strike={{ 0: at(scene, 2, 0.6), 5: at(scene, 2, 0.75), 2: at(scene, 3, 0.66), 7: at(scene, 3, 0.82) }} />
    <Tag x={640 + 5 * 106 + 46} y={535} start={at(scene, 2, 0.8)} center w={260} size={44} color={FI}>5 | n</Tag>
    <Eq x={640 + 2 * 106 - 40} y={560} start={at(scene, 3, 0.5)} size={50} tex={T`2+18=20`} />
    <Eq x={640 + 7 * 106 - 70} y={640} start={at(scene, 3, 0.66)} size={50} tex={T`7+18=25`} />
  </>
);

// ---------- Scene: sol1-count ----------

const Count1: SceneComponent = ({ scene }) => (
  <>
    <Tag x={110} y={190} start={at(scene, 0, 0.1)} size={46} color={C.muted}>odd n ends in</Tag>
    <DigitRow x={620} y={165} digits={[1, 3, 5, 7, 9]} size={120} gap={30} start={at(scene, 0, 0.35)} strike={{ 5: at(scene, 1, 0.1), 7: at(scene, 1, 0.24) }} glow={{ 1: at(scene, 1, 0.45), 3: at(scene, 1, 0.5), 9: at(scene, 1, 0.55) }} />
    <Tag x={1480} y={190} start={at(scene, 1, 0.8)} size={60} color={DK}>3 per 10</Tag>
    <Eq x={620} y={350} start={at(scene, 2, 0.1)} size={70} tex={T`600\div10=60`} />
    <Eq x={620} y={470} start={at(scene, 2, 0.6)} size={80} color={DK} tex={T`60\times3=180`} />
    <ChoiceRow x={110} y={700} size={52} start={() => at(scene, 3, 0.05)} ok={1} okStart={at(scene, 3, 0.8)} />
    <Answer x={1620} y={520} value="180" start={at(scene, 3, 0.85)} chime={CHIME} />
  </>
);

// ---------- Scene: sol2-gap ----------

const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const nl = ease(f, at(scene, 1, 0.1), 14);
  const nlOut = fadeTo(f, l3, 0, 12);
  const chips = [1, 2, 3, 6, 4, 5];
  return (
    <>
      <Eq x={130} y={160} start={at(scene, 0, 0.3)} size={60} tex={T`\gcd(n,600)=\gcd(n+18,600)=g`} />
      {/* number line */}
      <div style={{ position: 'absolute', inset: 0, opacity: nlOut }}>
        <Svg>
          <g opacity={nl}>
            <line x1={160} y1={400} x2={1760} y2={400} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
            <circle cx={500} cy={400} r={16} fill={C.ink} />
            <circle cx={1320} cy={400} r={16} fill={C.ink} />
            <path d="M500 440 V470 H1320 V440" stroke={BAD} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </Svg>
        <Eq x={470} y={310} start={at(scene, 1, 0.15)} size={56} tex="n" />
        <Eq x={1230} y={310} start={at(scene, 1, 0.2)} size={56} tex="n+18" />
        <Tag x={910} y={485} start={at(scene, 1, 0.45)} center w={400} size={50} color={BAD}>gap 18</Tag>
      </div>
      <Eq x={130} y={620} start={at(scene, 1, 0.6)} size={60} tex={T`g\mid n,\;\;g\mid n+18\;\Rightarrow\;g\mid18`} out={l4} />
      <Eq x={130} y={730} start={at(scene, 2, 0.2)} size={60} tex={T`g\mid600\;\Rightarrow\;g\mid\gcd(18,600)=6`} out={l4} />
      {/* chips */}
      <Tag x={130} y={290} start={l3 + 4} size={46} color={C.muted}>g is one of</Tag>
      {chips.map((v, i) => {
        const bad = i >= 4;
        const x = 480 + i * 170 + (bad ? 40 : 0);
        return (
          <div key={v}>
            <Chip cx={x + 70} cy={375} text={String(v)} start={l3 + 8 + i * 5} w={130} h={120} fs={72} color={bad ? BAD : OK} bg={bad ? '#fdecec' : 'rgba(33,196,93,0.16)'} />
          </div>
        );
      })}
      {[4, 5].map((i) => <Strike key={i} x1={480 + i * 170 + 40 + 20} y1={335} x2={480 + i * 170 + 40 + 120} y2={415} start={at(scene, 3, 0.55 + (i - 4) * 0.12)} />)}
      <Tag x={1250} y={470} start={at(scene, 3, 0.6)} size={44} color={BAD}>no 4, no 5</Tag>
      {/* converse */}
      <Eq x={110} y={590} start={l4 + 8} size={52} tex={T`\gcd(n,600)=\gcd(n,6)=\gcd(n+18,6)=\gcd(n+18,600)`} />
      <Tag x={900} y={690} start={at(scene, 4, 0.55)} center w={640} size={46} color={C.muted}>18 is a multiple of 6</Tag>
    </>
  );
};

const Strike: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <Svg>
      <path d={`M${x1} ${y1} L${x1 + (x2 - x1) * p} ${y1 + (y2 - y1) * p} M${x2} ${y1} L${x2 - (x2 - x1) * p} ${y1 + (y2 - y1) * p}`} stroke={BAD} strokeWidth={9} strokeLinecap="round" />
    </Svg>
  );
};

// ---------- Scene: sol2-count ----------

const Count2: SceneComponent = ({ scene }) => {
  const rule = (x: number, y: number, tex: string, i: number) => <Box key={i} x={x} y={y} w={430} h={84} start={at(scene, 0, 0.15 + i * 0.15)} border={BAD}><Tex tex={tex} size={52} /></Box>;
  const odd = [1, 3, 5, 7, 9];
  return (
    <>
      {rule(80, 160, T`4\nmid n`, 0)}
      {rule(530, 160, T`5\nmid n`, 1)}
      {rule(80, 260, T`4\nmid n+18`, 2)}
      {rule(530, 260, T`5\nmid n+18`, 3)}
      <Eq x={1100} y={170} start={at(scene, 1, 0.25)} size={64} tex={T`6\to24`} />
      <Eq x={1100} y={260} start={at(scene, 1, 0.45)} size={52} tex={T`4\mid24`} />
      <Mk kind="no" x={1370} y={290} start={at(scene, 1, 0.55)} size={56} />
      <Box x={1100} y={350} w={300} h={84} start={at(scene, 1, 0.8)} border={TW} bg={SOFT.tw}><span style={{ fontSize: 50, color: TW, fontWeight: 900 }}>n odd</span></Box>
      <Eq x={80} y={385} start={at(scene, 2, 0.2)} size={64} tex={T`600\times\dfrac12=300`} />
      <Tag x={80} y={585} start={at(scene, 3, 0.1)} size={44} color={C.muted}>odd n</Tag>
      <DigitRow x={330} y={560} digits={odd} size={100} gap={40} start={at(scene, 3, 0.1)} strike={{ 5: at(scene, 4, 0.2), 7: at(scene, 4, 0.35) }} />
      <Tag x={80} y={705} start={at(scene, 3, 0.45)} size={40} color={C.muted} w={240}>left over after ÷ 5</Tag>
      {odd.map((d, i) => <Tag key={d} x={330 + i * 140 + 50} y={715} start={at(scene, 3, 0.5 + i * 0.07)} center w={100} size={64} color={d % 5 === 0 || (d + 18) % 5 === 0 ? BAD : C.ink}>{d % 5}</Tag>)}
      <Tag x={1100} y={610} start={at(scene, 4, 0.55)} size={50} color={DK} out={at(scene, 5, 0)}>keep 3 of 5</Tag>
      <Eq x={1100} y={440} start={at(scene, 5, 0.15)} size={68} color={DK} tex={T`300\times\dfrac35=180`} out={at(scene, 6, 0)} />
      <Tag x={1100} y={640} start={at(scene, 5, 0.7)} size={50} color={DK} out={at(scene, 6, 0)}>same answer!</Tag>
      <Box x={1000} y={720} w={820} h={110} start={at(scene, 6, 0.45)} border={TW} bg={SOFT.tw} radius={26}>
        <span style={{ fontSize: 46, fontWeight: 900 }}>small gap → few possible GCDs</span>
      </Box>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0);
  const l4 = at(scene, 4, 0);
  const l6 = at(scene, 6, 0);
  const stampC = ease(f, at(scene, 1, 0.55), 10);
  const stampE = ease(f, at(scene, 1, 0.8), 10);
  const cx = (i: number) => 110 + [0, 1, 2, 3, 4].slice(0, i).reduce((s) => s + 230, 0);
  return (
    <>
      <ChoiceRow x={110} y={160} size={48} gap={26} start={() => -100} red={[[0, l2, l4], [2, l4, l6], [3, l6, 1e9]]} />
      <Out at={l2}>
        <DigitRow x={110} y={350} digits={range(10)} size={92} gap={14} start={at(scene, 0, 0.1)} glow={{ 1: at(scene, 0, 0.4), 3: at(scene, 0, 0.5), 9: at(scene, 0, 0.6) }} />
        <Tag x={110} y={300} start={at(scene, 0, 0.1)} size={42} color={C.muted}>last digit of n</Tag>
        <Eq x={110} y={490} start={at(scene, 1, 0.1)} size={64} tex={T`60\times\text{a whole number}`} />
        {stampC > 0 && <div style={{ position: 'absolute', left: cx(2) - 20, top: 240, opacity: stampC, fontSize: 40, fontWeight: 900, color: BAD }}>60×3.75 ✗</div>}
        {stampE > 0 && <div style={{ position: 'absolute', left: cx(4) - 20, top: 240, opacity: stampE, fontSize: 40, fontWeight: 900, color: BAD }}>60×4.6 ✗</div>}
      </Out>
      {/* A */}
      <Out at={l4}>
        <Eq x={110} y={340} start={at(scene, 2, 0.4)} size={56} tex={T`600\times\dfrac12\times\dfrac23\times\dfrac35=120`} />
        <Tag x={110} y={495} start={at(scene, 2, 0.7)} size={44} color={BAD}>threw out multiples of 3 too</Tag>
        <MiniPair a={3} k={18} N={600} x={110} y={580} start={at(scene, 3, 0.1)} tRead={at(scene, 3, 0.4)} tMark={at(scene, 3, 0.8)} />
      </Out>
      {/* C */}
      <Out at={l6}>
        <Eq x={110} y={340} start={at(scene, 4, 0.4)} size={56} tex={T`600\times\dfrac58\times\dfrac35=225`} />
        <Tag x={110} y={495} start={at(scene, 4, 0.7)} size={44} color={BAD}>let multiples of 8 pass</Tag>
        <MiniPair a={8} k={18} N={600} x={110} y={580} start={at(scene, 5, 0.1)} tRead={at(scene, 5, 0.4)} tMark={at(scene, 5, 0.8)} />
      </Out>
      {/* D */}
      <Eq x={110} y={340} start={at(scene, 6, 0.4)} size={56} tex={T`600\times\dfrac12\times\dfrac45=240`} />
      <Tag x={110} y={495} start={at(scene, 6, 0.7)} size={44} color={BAD}>forgot to check n + 18</Tag>
      <MiniPair a={7} k={18} N={600} x={110} y={580} start={at(scene, 7, 0.1)} tRead={at(scene, 7, 0.4)} tMark={at(scene, 7, 0.8)} />
    </>
  );
};

// ---------- Scene: variant ----------

const VariantCard: React.FC<{ start: number; mark?: number; w?: number; size?: number; y?: number }> = ({ start, mark, w = 1700, size = 58, y = 190 }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  const inner = <Tex tex={T`\gcd(n,200)=\gcd(n+6,200)`} size={t} />;
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ whiteSpace: 'nowrap' }}>For how many positive integers <Tex tex={T`n\le200`} size={t} />,</div>
      <div style={{ whiteSpace: 'nowrap' }}>is {mark === undefined ? inner : <Mark on={mark}>{inner}</Mark>} ?</div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={at(scene, 0, 0.05)} mark={at(scene, 1, 0.4)} />
    <Tag x={100} y={520} start={at(scene, 1, 0.7)} size={50} color={C.muted}>same method, new numbers</Tag>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} w={1330} size={44} y={200} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-answer ----------

const VariantAnswer: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2, 0);
  return (
    <>
      <Eq x={110} y={160} start={at(scene, 0, 0.1)} size={72} tex={T`200=${tc(TW, '8')}\times${tc(FI, '25')}`} />
      <Tag x={800} y={180} start={at(scene, 0, 0.6)} size={56} color={C.muted}>gap 6</Tag>
      <MiniPair a={2} k={6} N={200} x={110} y={320} start={at(scene, 1, 0.3)} tRead={at(scene, 1, 0.5)} tMark={at(scene, 1, 0.8)} out={l2} />
      <MiniPair a={4} k={6} N={200} x={110} y={490} start={at(scene, 1, 0.55)} tRead={at(scene, 1, 0.7)} tMark={at(scene, 1, 0.9)} out={l2} />
      <Tag x={110} y={650} start={at(scene, 1, 0.95)} size={46} color={TW} out={l2}>so n must be odd</Tag>
      <Tag x={110} y={320} start={at(scene, 2, 0.05)} size={44} color={C.muted}>odd n ends in</Tag>
      <DigitRow x={110} y={400} digits={[1, 3, 5, 7, 9]} size={110} gap={30} start={at(scene, 2, 0.05)} strike={{ 5: at(scene, 2, 0.35), 9: at(scene, 2, 0.8) }} glow={{ 1: at(scene, 3, 0.1), 3: at(scene, 3, 0.15), 7: at(scene, 3, 0.2) }} />
      <Tag x={110 + 2 * 140 + 55} y={530} start={at(scene, 2, 0.4)} center w={200} size={44} color={FI}>5 | n</Tag>
      <Eq x={110 + 4 * 140 - 20} y={530} start={at(scene, 2, 0.7)} size={50} tex={T`9+6=15`} />
      <Eq x={1100} y={350} start={at(scene, 3, 0.4)} size={64} tex={T`200\div10=20`} />
      <Eq x={1100} y={460} start={at(scene, 3, 0.6)} size={72} color={DK} tex={T`20\times3=60`} />
      <Answer x={1580} y={720} value="60" start={at(scene, 3, 0.88)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Tag x={960} y={170} start={at(scene, 0, 0.1)} center w={1500} size={60}>Split the GCD prime by prime</Tag>
    <PartsBar y={320} start={at(scene, 0, 0.35)} labelStart={at(scene, 0, 0.5)} xs={[540, 890, 1240]} />
    <Eq x={450} y={560} start={at(scene, 1, 0.2)} size={68} tex={T`g\mid n,\;\;g\mid n+18\;\Rightarrow\;g\mid18`} />
    <Tag x={960} y={680} start={at(scene, 1, 0.5)} center w={1400} size={46} color={C.muted}>a shared divisor divides the gap</Tag>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseScene(5),
  'sol1-split': Split,
  'sol1-threes': Threes,
  'sol1-twos': Twos,
  'sol1-fives': Fives,
  'sol1-count': Count1,
  'sol2-gap': Gap,
  'sol2-count': Count2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-22-plus-18-same-gcd-thumb`): the gcd question over the 7 -> 25 pair, readouts 1 and 25, red ≠. No answer, no choices.
export const Thumb: React.FC = () => {
  const chip = (t: string) => <div style={{ width: 150, height: 110, borderRadius: 24, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>{t}</div>;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="b">it's <span style={{ color: BAD }}>240?</span></span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <Tex tex={T`\gcd(n,600)`} size={68} />
        <Tex tex={T`\overset{?}{=}`} size={68} />
        <Tex tex={T`\gcd(n+18,600)`} size={68} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 14 }}>
          {chip('7')}
          <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>+18</div>
          {chip('25')}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
          <span style={{ fontSize: 96, fontWeight: 900 }}>1</span>
          <span style={{ fontSize: 110, fontWeight: 900, color: BAD }}>≠</span>
          <span style={{ fontSize: 96, fontWeight: 900 }}>25</span>
        </div>
      </div>
    </ThumbFrame>
  );
};
