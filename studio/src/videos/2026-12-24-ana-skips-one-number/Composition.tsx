import { useCurrentFrame, useVideoConfig, staticFile } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, at, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Check } from '../../lib/ui';

export const SLUG = '2026-12-24-ana-skips-one-number';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;

/** Frame (scene-relative) of 1-based line n, a fraction t into it. */
const L = (scene: Scene, n: number, t = 0) => at(scene, n - 1, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const FULL = '#7b61ff'; // full sum
const GAP = C.red; // gap / skipped
const tR = (s: string) => `{\\color{#ef4343}${s}}`;
const tS = (s: string) => `{\\color{#21c45d}${s}}`;
const tV = (s: string) => `{\\color{#7b61ff}${s}}`;

// ---------------------------------------------------------------- small pieces
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 56, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 800, color, opacity: o, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; end?: number; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, color, end, solid, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** A number tile. kind "blank" = dashed gap with "?". */
const Tile: React.FC<{ n?: string | number; x: number; y: number; w?: number; h?: number; fs?: number; kind?: 'plain' | 'blank' | 'full' | 'gap'; t0?: number; dy?: number; o?: number; ring?: string }> = ({ n, x, y, w = 120, h = 88, fs = 52, kind = 'plain', t0 = 0, dy = 0, o = 1, ring }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = t0 <= 0 ? 1 : pop(f, t0, fps);
  if (s <= 0.01 || o <= 0) return null;
  const bd = kind === 'blank' ? C.muted : kind === 'full' ? FULL : kind === 'gap' ? GAP : C.line;
  const bg = kind === 'full' ? C.violetSoft : kind === 'gap' ? 'rgba(239,67,67,0.12)' : '#fff';
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, border: `4px ${kind === 'blank' ? 'dashed' : 'solid'} ${bd}`, background: bg, opacity: o, transform: `scale(${s})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: kind === 'blank' ? C.muted : C.ink, boxShadow: ring ? `0 0 0 6px ${ring}` : '0 3px 10px rgba(30,40,80,0.06)' }}>
      {kind === 'blank' ? '?' : n}
    </div>
  );
};

const Dots: React.FC<{ x: number; y: number; start: number; w?: number }> = ({ x, y, start, w = 120 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 88, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, start, 10) }}>…</div>;
};

// ---- question card + choices
const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = 'rgba(138,145,160,0.25)', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};
type Marks = { skip?: number; total?: number; which?: number };
const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: Marks }> = ({ x, y, w, size, marks = {} }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Ana adds the whole numbers 1, 2, 3, …, n, but she <Hl on={marks.skip ?? NEVER}>skips exactly one</Hl> of them. Her <Hl on={marks.total ?? NEVER} color="rgba(12,194,129,0.22)">total is 500</Hl>. <Hl on={marks.which ?? NEVER} color="rgba(245,159,10,0.30)">Which number did she skip?</Hl>
  </div>
);

const CHOICES = [4, 28, 32, 33, 61];
type ChipState = { lit?: number; red?: number };
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; gap?: number; show?: (i: number) => number; state?: (i: number) => ChipState }> = ({ x, y, size = 56, gap = 24, show = () => 0, state = (): ChipState => ({}) }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const s = state(i);
        const lit = s.lit === undefined ? 0 : ease(f, s.lit, 8);
        const red = s.red === undefined ? 0 : ease(f, s.red, 8);
        const bd = red > 0.5 ? C.red : lit > 0.5 ? C.ink : C.line;
        const bg = red > 0.5 ? 'rgba(239,67,67,0.12)' : lit > 0.5 ? '#e9ecf7' : C.card;
        return (
          <div key={c} style={{ ...fadeUp(f, show(i), 10), background: bg, border: `5px solid ${bd}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ================================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = L(scene, 1, 0.62);
  const x0 = 480, P = 135;
  const items: (string | null)[] = ['1', '2', '3', '…', null, '…', 'n'];
  const drop = ease(f, out, 18);
  return (
    <>
      <div style={{ position: 'absolute', left: 400, top: 300, width: 1090, height: 260, boxSizing: 'border-box', borderRadius: 36, border: `6px solid ${C.violet}`, background: C.violetSoft, opacity: ease(f, 0, 12) }} />
      <Label x={420} y={230} start={2} color={C.violet} w={300}>sum</Label>
      {items.map((it, i) => {
        const t0 = 4 + i * 6;
        const x = x0 + i * P;
        if (it === '…') return <Dots key={i} x={x} y={386} start={t0} />;
        if (it === null) return <Tile key={i} kind="blank" x={x} y={386} t0={t0} dy={drop * 330} o={1 - ease(f, out + 8, 14)} />;
        return <Tile key={i} n={it} x={x} y={386} t0={t0} />;
      })}
    </>
  );
};

// ================================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sweep = [L(scene, 4, 0.35), L(scene, 4, 0.5), L(scene, 4, 0.62), L(scene, 4, 0.74), L(scene, 4, 0.9)];
  return (
    <>
      <QuestionCard x={150} y={140} w={1620} size={52} marks={{ skip: L(scene, 3, 0.1), total: L(scene, 3, 0.55), which: L(scene, 4, 0.0) }} />
      <TexRow x={250} y={370} start={L(scene, 2, 0.5)} size={64} tex={'1 + 2 + 3 + \\cdots + n'} />
      <TexRow x={250} y={485} start={L(scene, 3, 0.15)} size={64} tex={'1 + 2 + 3 + \\cdots \\hspace{2.2em} \\cdots + n = 500'} />
      {/* the skipped number has fallen out of the sum: it is not a term */}
      <Tile n="" x={778} y={580} w={110} h={76} kind="gap" t0={L(scene, 3, 0.2)} />
      <Label x={905} y={588} start={L(scene, 3, 0.25)} color={GAP}>skipped</Label>
      <ChoiceRow x={170} y={715} gap={26} show={(i) => L(scene, 4, 0.3 + i * 0.1)} state={(i) => ({ lit: sweep[i] })} />
    </>
  );
};

// ================================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ring = ease(f, L(scene, 2, 0.45), 10);
  const card = (x: number, label: string, start: number, color: string, on: number) => (
    <div style={{ position: 'absolute', left: x, top: 240, width: 640, height: 420, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `${on > 0.5 ? 9 : 5}px solid ${on > 0.5 ? color : C.line}`, boxShadow: on > 0.5 ? `0 0 0 8px ${color}33` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12) * (1 - 0.45 * (1 - on) * ease(f, L(scene, 2, 0.45), 10) * (color === GAP ? 0 : 1)), transform: `translateY(${(1 - ease(f, start, 12)) * 24}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <div style={{ fontSize: 200, fontWeight: 900, color, lineHeight: 1 }}>?</div>
      <div style={{ fontSize: 56, fontWeight: 800 }}>{label}</div>
    </div>
  );
  return (
    <>
      {card(220, 'last number n', L(scene, 1, 0.0), C.violet, 0)}
      {card(1060, 'skipped number', L(scene, 1, 0.5), GAP, ring)}
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={150} y={140} w={1110} size={44} />
    <ChoiceRow x={150} y={560} size={50} gap={18} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ================================================================ sol1-full
export const Sol1Full: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (n: number, a = 0) => L(scene, n, a);
  const X0 = 300, P = 170;
  const fw = ['1', '2', '3', '…', 'n'];
  const bw = ['n', 'n − 1', 'n − 2', '…', '1'];
  const col = (i: number) => X0 + i * P;
  return (
    <>
      <Chip x={150} y={142} start={t(1, 0.4)} color={FULL} solid>full sum</Chip>
      <TexRow x={560} y={140} start={t(1, 0.55)} size={60} tex={'1 + 2 + 3 + \\cdots + n'} />
      <TexRow x={150} y={240} start={t(2, 0.35)} size={60} tex={`${tV('\\text{full sum}')} > 500`} />
      {fw.map((s, i) => (s === '…' ? <Dots key={`a${i}`} x={col(i)} y={350} start={t(3, 0.2)} w={150} /> : <Tile key={`a${i}`} n={s} x={col(i)} y={350} w={150} t0={t(3, 0.2 + i * 0.05)} />))}
      {bw.map((s, i) => (s === '…' ? <Dots key={`b${i}`} x={col(i)} y={456} start={t(3, 0.6)} w={150} /> : <Tile key={`b${i}`} n={s} x={col(i)} y={456} w={150} fs={s.length > 3 ? 44 : 52} t0={t(3, 0.6 + i * 0.05)} />))}
      <Label x={X0 - 40} y={360} w={200} align="right" start={t(3, 0.2)} color={C.muted}>forward</Label>
      <Label x={X0 - 40} y={466} w={200} align="right" start={t(3, 0.6)} color={C.muted}>backward</Label>
      {fw.map((_, i) => (
        <Tile key={`c${i}`} n="n + 1" x={col(i)} y={570} w={150} fs={48} kind="full" t0={t(4, 0.1 + i * 0.06)} />
      ))}
      <Chip x={1230} y={570} start={t(4, 0.55)} color={C.violet} solid>n columns</Chip>
      <TexRow x={300} y={720} start={t(5, 0.2)} size={68} tex={`${tV('\\text{full sum}')} = n \\times (n + 1) \\div 2`} />
    </>
  );
};

// ================================================================ sol1-try
const NL = (v: number) => 300 + (v - 490) * 26; // number line: 496, 500, 528
export const Sol1Try: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (n: number, a = 0) => L(scene, n, a);
  const reveal = ease(f, t(6, 0.1), 12);
  return (
    <>
      <TexRow x={150} y={140} start={t(1)} size={56} tex={'n \\times (n + 1) \\div 2 > 500'} />
      <TexRow x={930} y={140} start={t(1, 0.15)} size={56} tex={'n \\times (n + 1) > 2 \\times 500 = 1000'} />
      <TexRow x={150} y={245} start={t(2, 0.4)} size={60} tex={'30 \\times 30 = 900'} />
      <TexRow x={150} y={350} start={t(3, 0.55)} size={58} tex={`n = 31:\\;\\; 31 \\times 32 \\div 2 = 496`} />
      <Chip x={1035} y={352} start={t(3, 0.8)} color={C.red}>too small</Chip>
      <TexRow x={150} y={455} start={t(4, 0.55)} size={58} tex={`n = 32:\\;\\; 32 \\times 33 \\div 2 = ${tS('528')}`} />
      <Chip x={1035} y={457} start={t(4, 0.85)} color={C.green}>above 500</Chip>
      {/* number line */}
      <div style={{ position: 'absolute', left: NL(490), top: 700, width: NL(535) - NL(490), height: 8, borderRadius: 4, background: C.line, opacity: ease(f, t(5, 0.05), 10) }} />
      {[496, 500, 528].map((v, i) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: NL(v) - 6, top: 686, width: 12, height: 36, borderRadius: 6, background: v === 500 ? C.green : v === 496 ? C.red : FULL, opacity: ease(f, t(5, 0.1 + i * 0.12), 8) }} />
          <Label x={NL(v)} y={v === 500 ? 620 : 735} w={140} align="center" start={t(5, 0.1 + i * 0.12)} color={v === 500 ? C.green : C.ink}>{v}</Label>
        </div>
      ))}
      <div style={{ position: 'absolute', left: NL(500), top: 692, width: (NL(528) - NL(500)) * ease(f, t(5, 0.55), 16), height: 24, borderRadius: 12, background: GAP, opacity: 0.85 }} />
      <Label x={(NL(500) + NL(528)) / 2} y={620} w={160} align="center" start={t(5, 0.7)} end={t(6, 0.1)} color={GAP} size={64}>?</Label>
      <div style={{ position: 'absolute', left: (NL(500) + NL(528)) / 2 - 80, top: 612, width: 160, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GAP, opacity: reveal }}>28</div>
      <Answer x={1600} y={400} value="28" start={t(6, 1)} chime={CHIME} />
    </>
  );
};

// ================================================================ sol1-longer
export const Sol1Longer: SceneComponent = ({ scene }) => {
  const t = (n: number, a = 0) => L(scene, n, a);
  const BX = 560;
  return (
    <>
      <TexRow x={150} y={140} start={t(1, 0.4)} size={58} tex={`n = 33:\\;\\; 33 \\times 34 \\div 2 = 561`} />
      <TexRow x={150} y={245} start={t(2, 0.2)} size={58} tex={`561 - 500 = ${tR('61')}`} />
      {['1', '2', '3', '…', '32', '33'].map((s, i) => (s === '…' ? <Dots key={i} x={150 + i * 140} y={370} start={t(2, 0.3)} w={120} /> : <Tile key={i} n={s} x={150 + i * 140} y={370} t0={t(2, 0.3 + i * 0.03)} />))}
      <Label x={1010} y={384} start={t(2, 0.5)} color={C.muted} w={300}>list ends</Label>
      <Tile n="61" x={1290} y={370} kind="gap" t0={t(2, 0.55)} />
      <Mk x={1430} y={386} ok={false} start={t(2, 0.75)} />
      {/* L3: two bars, 6 px per unit (the +1 tiles are the narrowest that fit a label) */}
      <Label x={BX - 30} y={550} w={380} align="right" start={t(3, 0.05)} color={GAP}>gap</Label>
      <Label x={BX - 30} y={680} w={380} align="right" start={t(3, 0.05)} color={C.blue}>last number</Label>
      {[{ x: 0, w: 366, s: '61', d: 0.1 }, { x: 366, w: 204, s: '+34', d: 0.3 }, { x: 570, w: 210, s: '+35', d: 0.45 }, { x: 780, w: 150, s: '…', d: 0.6 }].map((b) => (
        <Seg key={b.s} x={BX + b.x} y={542} w={b.w} s={b.s} start={t(3, b.d)} color={GAP} />
      ))}
      {[{ x: 0, w: 198, s: '33', d: 0.2 }, { x: 198, w: 90, s: '+1', d: 0.38 }, { x: 288, w: 90, s: '+1', d: 0.5 }, { x: 378, w: 90, s: '…', d: 0.62 }].map((b) => (
        <Seg key={b.s + b.x} x={BX + b.x} y={672} w={b.w} s={b.s} start={t(3, b.d)} color={C.blue} />
      ))}
    </>
  );
};
const Seg: React.FC<{ x: number; y: number; w: number; s: string; start: number; color: string }> = ({ x, y, w, s, start, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w - 8, height: 84, boxSizing: 'border-box', borderRadius: 18, background: color, opacity: o * 0.95, transform: `scaleX(${0.4 + 0.6 * o})`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: '#fff' }}>{s}</div>;
};

// ================================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const t = (n: number, a = 0) => L(scene, n, a);
  const rows = [
    { y: 350, tex: `\\text{A:}\\;\\; 500 + 4 = 504`, ok: false, note: '', s: t(3, 0.45), m: t(3, 0.75) },
    { y: 438, tex: `\\text{C:}\\;\\; 500 + 32 = 532`, ok: false, note: '', s: t(4, 0.15), m: t(4, 0.4) },
    { y: 526, tex: `\\text{D:}\\;\\; 500 + 33 = 533`, ok: false, note: '', s: t(4, 0.5), m: t(4, 0.75) },
    { y: 614, tex: `\\text{E:}\\;\\; 500 + 61 = 561`, ok: false, note: '61 > 33', s: t(5, 0.1), m: t(5, 0.7) },
    { y: 712, tex: `\\text{B:}\\;\\; 500 + 28 = ${tS('528')}`, ok: true, note: '', s: t(6, 0.1), m: t(6, 0.6) },
  ];
  return (
    <>
      <TexRow x={150} y={140} start={t(1, 0.5)} size={58} tex={`500 + \\text{skipped} = ${tV('\\text{full sum}')}`} />
      <Chip x={1330} y={142} start={t(7, 0.3)} color={C.violet} solid>Work backwards</Chip>
      <Label x={150} y={250} start={t(2, 0.15)} w={400} color={FULL}>full sums:</Label>
      {[496, 528, 561].map((v, i) => (
        <Chip key={v} x={470 + i * 190} y={245} start={t(2, 0.5 + i * 0.17)} color={FULL} size={52}>{v}</Chip>
      ))}
      {rows.map((r) => (
        <div key={r.y}>
          <TexRow x={250} y={r.y} start={r.s} size={58} tex={r.tex} />
          <Mk x={980} y={r.y + 4} ok={r.ok} start={r.m} />
          {r.note && <Chip x={1070} y={r.y + 2} start={r.m} color={C.red} size={52}>{r.note}</Chip>}
        </div>
      ))}
    </>
  );
};

// ================================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const defs = [
    { v: 'A  4', tex: '500 - 496 = 4', note: 'gap on the wrong side' },
    { v: 'C  32', tex: '1, 2, \\ldots, 32', note: 'last number in the list' },
    { v: 'D  33', tex: '\\ldots, 32, 33', note: 'first number after it' },
    { v: 'E  61', tex: '561 - 500 = 61', note: 'one list too far' },
  ];
  return (
    <>
      {defs.map((d, i) => {
        const s = L(scene, i + 1, 0.05);
        const o = ease(f, s, 12);
        return (
          <div key={d.v} style={{ position: 'absolute', left: 150, top: 130 + i * 170, width: 1620, height: 150, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
            <div style={{ position: 'absolute', left: 40, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 64, fontWeight: 900, color: C.red, whiteSpace: 'pre' }}>{d.v}</div>
            <div style={{ position: 'absolute', left: 340, top: 0, bottom: 0, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}><Tex tex={d.tex} size={56} /></div>
            <div style={{ position: 'absolute', left: 900, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 50, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{d.note}</div>
          </div>
        );
      })}
    </>
  );
};

// ================================================================ variant
const BenCard: React.FC<{ countdown?: boolean }> = ({ countdown }) => (
  <div style={{ position: 'absolute', left: countdown ? 120 : 200, top: 200, width: countdown ? 1150 : 1520, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.amber}`, borderRadius: 32, padding: '36px 48px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>
    Ben adds 1, 2, 3, … and skips exactly one number.
    <div style={{ marginTop: 14 }}>His total is <span style={{ color: C.green, fontWeight: 900 }}>200</span>. Which number did he skip?</div>
  </div>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void scene;
  return <div style={{ opacity: ease(f, 2, 12) }}><BenCard /></div>;
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <BenCard countdown />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ================================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const t = (n: number, a = 0) => L(scene, n, a);
  return (
    <>
      <TexRow x={150} y={140} start={t(1, 0.35)} size={58} tex={`19 \\times 20 \\div 2 = 190`} />
      <Chip x={880} y={142} start={t(1, 0.7)} color={C.red}>too small</Chip>
      <TexRow x={150} y={250} start={t(2, 0.4)} size={58} tex={`20 \\times 21 \\div 2 = ${tS('210')}`} />
      <Chip x={880} y={252} start={t(2, 0.8)} color={C.green}>above 200</Chip>
      <TexRow x={150} y={360} start={t(3, 0.3)} size={58} tex={`210 - 200 =`} />
      <TexRow x={538} y={360} start={t(3, 0.3)} end={t(4, 0.4)} size={58} tex={tR('?')} />
      <TexRow x={538} y={360} start={t(4, 0.4)} size={58} tex={tR('10')} />
      <TexRow x={150} y={490} start={t(5, 0.1)} size={58} tex={`21 \\times 22 \\div 2 = 231`} />
      <TexRow x={150} y={600} start={t(5, 0.3)} size={58} tex={`231 - 200 = 31`} />
      <Chip x={800} y={602} start={t(5, 0.55)} color={C.red}>list stops at 21</Chip>
      <Mk x={1330} y={606} ok={false} start={t(5, 0.8)} />
      <Answer x={1500} y={330} value="10" start={t(4, 1)} chime={CHIME} />
      <Chip x={150} y={715} start={t(6, 0.1)} color={C.muted}>longer lists miss by more</Chip>
    </>
  );
};

// ================================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (n: number, a = 0) => L(scene, n, a);
  const bar = (y: number, w: number, color: string, text: string, s: number, x = 250) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, s, 18), height: 110, borderRadius: 24, background: color, overflow: 'hidden', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', paddingLeft: 36, fontSize: 56, fontWeight: 900, color: '#fff' }}>{text}</div>
  );
  return (
    <>
      {bar(170, 1400, FULL, 'full sum', t(1, 0.05))}
      {bar(340, 1180, C.primary, 'total', t(1, 0.35))}
      <div style={{ position: 'absolute', left: 250 + 1180, top: 340, width: 220 * ease(f, t(1, 0.65), 12), height: 110, borderRadius: 24, border: `6px dashed ${GAP}`, boxSizing: 'border-box', background: 'rgba(239,67,67,0.12)' }} />
      <Label x={250 + 1290} y={470} w={200} align="center" start={t(1, 0.75)} color={GAP}>gap</Label>
      <Check x={250} y={600} start={t(2, 0.2)}><span style={{ fontSize: 56 }}>Is the gap in the list?</span></Check>
      <SignOff start={t(3, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-full': Sol1Full,
  'sol1-try': Sol1Try,
  'sol1-longer': Sol1Longer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: tiles 1 2 3 ... with one blank falling out, "= 500". No n, no 528, no 28. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Who's</span>, <span key="b" style={{ color: C.red }}>Missing?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {['1', '2', '3'].map((s, i) => (
        <div key={s} style={{ position: 'absolute', left: i * 136, top: 120, width: 120, height: 120, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${C.line}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{s}</div>
      ))}
      <div style={{ position: 'absolute', left: 3 * 136 + 10, top: 120, width: 90, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.muted, lineHeight: '120px' }}>…</div>
      <div style={{ position: 'absolute', left: 440, top: 340, width: 130, height: 130, boxSizing: 'border-box', borderRadius: 22, border: `7px dashed ${C.red}`, background: 'rgba(239,67,67,0.10)', transform: 'rotate(14deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: C.red }}>?</div>
      <div style={{ position: 'absolute', left: 0, top: 290, background: C.primary, color: '#fff', borderRadius: 40, padding: '8px 40px', fontSize: 120, fontWeight: 900 }}>= 500</div>
    </div>
  </ThumbFrame>
);
