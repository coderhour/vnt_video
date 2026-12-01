import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-quadratic-mirror-rule';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // steady part  ax^2 + c
const P = C.violet; // flipping term  bx
const RED = C.red;
const OK = C.green;
const NEVER = 1e9;
const tx = String.raw;
const col = (hex: string, s: string) => tx`{\color{${hex}}${s}}`;
const g = (s: string) => col(G, s);
const p = (s: string) => col(P, s);
const r = (s: string) => col(RED, s);

const fadeOut = (f: number, b: number | undefined) => (b === undefined ? 1 : 1 - ease(f, b, 10));

const Show: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ a, b, x, y, w, center, children }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', ...up, opacity: (up.opacity as number) * o }}>
      {children}
    </div>
  );
};

/** A row of maths centred on x = cx. */
const Rw: React.FC<{ a: number; b?: number; x: number; y: number; tex: string; size?: number; color?: string; cx?: number }> = ({ a, b, x, y, tex, size = 58, color, cx }) =>
  cx === undefined ? (
    <Show a={a} b={b} x={x} y={y}>
      <Tex tex={tex} size={size} color={color} />
    </Show>
  ) : (
    <Show a={a} b={b} x={cx} y={y} w={1800} center>
      <Tex tex={tex} size={size} color={color} />
    </Show>
  );

const Txt: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ a, b, x, y, w, size = 44, color = C.ink, center, children }) => (
  <Show a={a} b={b} x={x} y={y} w={w} center={center}>
    <span style={{ fontSize: size, fontWeight: 800, color }}>{children}</span>
  </Show>
);

const Pill: React.FC<{ a: number; b?: number; x: number; y: number; color: string; size?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ a, b, x, y, color, size = 44, center, w, children }) => (
  <Show a={a} b={b} x={x} y={y} w={w} center={center}>
    <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900 }}>{children}</span>
  </Show>
);

const Chip: React.FC<{ a: number; b?: number; x: number; y: number; color: string; tex: string; size?: number; grey?: boolean }> = ({ a, b, x, y, color, tex, size = 52, grey }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a || o <= 0) return null;
  const s = pop(f, a);
  const c = grey ? C.muted : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${s})`, transformOrigin: 'left center', background: `${c}22`, border: `4px ${grey ? 'dashed' : 'solid'} ${c}`, borderRadius: 22, padding: '6px 26px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={grey ? C.muted : undefined} />
    </div>
  );
};

/** White card with a coloured edge. */
const Tag: React.FC<{ a: number; b?: number; x: number; y: number; w: number; color: string; tex: string; size?: number; glow?: [number, number]; grey?: boolean; label?: string; fade?: number }> = ({ a, b, x, y, w, color, tex, size = 54, glow, grey, label, fade }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b) * (fade === undefined ? 1 : 1 - ease(f, fade, 14));
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 14);
  const gl = glow ? ease(f, glow[0], 8) * (1 - ease(f, glow[1], 12)) : 0;
  const c = grey ? C.muted : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `5px solid ${c}`, borderLeftWidth: 18, borderRadius: 26, padding: '8px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, whiteSpace: 'nowrap', ...up, opacity: (up.opacity as number) * o, boxShadow: `0 6px 20px rgba(30,40,80,0.08), 0 0 ${40 * gl}px ${c}${gl > 0.05 ? 'aa' : '00'}`, transform: `${up.transform} scale(${1 + 0.03 * gl})` }}>
      {label && <span style={{ fontSize: 34, fontWeight: 900, color: c }}>{label}</span>}
      <Tex tex={tex} size={size} color={grey ? C.muted : C.ink} />
    </div>
  );
};

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

const Hl: React.FC<{ a: number; color: string; children: React.ReactNode }> = ({ a, color, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, a, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}44, ${color}44)`, backgroundSize: `${q * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', whiteSpace: 'nowrap', fontWeight: q > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

/** Answer-style round badge with a chime at its start. */
const Badge: React.FC<{ a: number; x: number; y: number; d?: number; value: string; chimeAt?: number }> = ({ a, x, y, d = 220, value, chimeAt }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  return (
    <>
      <Sequence from={chimeAt ?? a} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

// ---------- mirror motif ----------
const MirrorLine: React.FC<{ a?: number; b?: number; y0?: number; y1?: number }> = ({ a = 0, b, y0 = 130, y1 = 800 }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b) * ease(f, a, 14);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 957, top: y0, height: y1 - y0, width: 0, borderLeft: `6px dashed ${C.muted}`, opacity: o }} />;
};

/** Mirror card: label = green steady part, flipping purple term, green tail. `neg` flips the term's sign at `flipAt`. */
const MCard: React.FC<{ a: number; b?: number; cx: number; y: number; label: string; pre: string; term: string; post: string; lead?: boolean; neg?: boolean; flipAt?: number; size?: number }> = ({ a, b, cx, y, label, pre, term, post, lead, neg, flipAt, size = 56 }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 14);
  const q = flipAt === undefined ? (neg ? 1 : 0) : ease(f, flipAt, 14);
  const rot = q < 0.5 ? q * 180 : (q - 1) * 180;
  const minus = q >= 0.5;
  const t = minus ? `-${term}` : lead ? term : `+${term}`;
  return (
    <div style={{ position: 'absolute', left: cx - 450, top: y, width: 900, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 8, whiteSpace: 'nowrap', ...up, opacity: (up.opacity as number) * o }}>
      <Tex tex={`${label}=`} size={size} />
      {pre && <Tex tex={g(pre)} size={size} />}
      <span style={{ display: 'inline-block', transform: `rotateX(${rot}deg)` }}>
        <Tex tex={p(t)} size={size} />
      </span>
      <Tex tex={g(post)} size={size} />
    </div>
  );
};

// ---------- chalkboard ----------
const CHALK = '#fffdf0';
const Board: React.FC<{ x: number; y: number; s: number; under?: [number, number, number]; chip?: boolean }> = ({ x, y, s, under, chip = true }) => {
  const f = useCurrentFrame();
  const U = ({ a, children }: { a: number; children: React.ReactNode }) => (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'baseline' }}>
      {children}
      {under && <span style={{ position: 'absolute', left: 0, bottom: -6, height: 8, borderRadius: 4, background: '#ffd86b', width: `${ease(f, a, 16) * 100}%` }} />}
    </span>
  );
  const u = under ?? [NEVER, NEVER, NEVER];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1200, height: 460, transform: `scale(${s})`, transformOrigin: 'top left', background: '#2f5d4a', border: '14px solid #a9814f', borderRadius: 28, boxShadow: '0 12px 36px rgba(30,40,80,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {chip && (
        <div style={{ position: 'absolute', left: 26, top: 22, background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>Miss Lee</div>
      )}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, whiteSpace: 'nowrap', marginTop: 20 }}>
        <U a={u[0]}>
          <Tex tex="P(x)" size={96} color={CHALK} />
        </U>
        <Tex tex={tx`\cdot`} size={96} color={CHALK} />
        <U a={u[1]}>
          <Tex tex="P(-x)" size={96} color={CHALK} />
        </U>
        <Tex tex="=" size={96} color={CHALK} />
        <U a={u[2]}>
          <Tex tex="P(x^2)" size={96} color={CHALK} />
        </U>
      </div>
    </div>
  );
};

// ---------- prompt / choices ----------
type Cues = { g: number; v: number };
const PromptCard: React.FC<{ a: number; x: number; y: number; w: number; size: number; cues: Cues }> = ({ a, x, y, w, size, cues }) => {
  const f = useCurrentFrame();
  const T = (t: string) => <Tex tex={t} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '20px 36px 24px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: size, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, a, 14) }}>
      <div style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 32, fontWeight: 800, marginBottom: 6 }}>AMC 10-style</div>
      <div>
        How many polynomials <Hl a={cues.g} color={G}>{T('P(x)=ax^2+bx+c')}</Hl> with real coefficients and <Hl a={cues.g} color={G}>{T(tx`a\ne0`)}</Hl> satisfy{' '}
        <Hl a={cues.v} color={P}>{T('P(x)P(-x)=P(x^2)')}</Hl> <Hl a={cues.v} color={P}>for every real number {T('x')}</Hl>?
      </div>
    </div>
  );
};

const CH = ['1', '2', '3', '4', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hot?: number; hotAt?: number; size?: number }> = ({ x, y, start, hot, hotAt, size = 52 }) => {
  const f = useCurrentFrame();
  const h = hot === undefined || hotAt === undefined ? 0 : ease(f, hotAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const on = hot === i ? h : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: on > 0.01 ? `rgba(33,196,93,${0.18 * on})` : C.card, border: on > 0.01 ? `4px solid ${OK}` : '4px solid transparent', borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.73, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {on > 0.01 && (
              <span style={{ position: 'absolute', right: -16, top: -22, transform: `scale(${on})` }}>
                <Mk ok size={46} />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

const VariantCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => {
  const f = useCurrentFrame();
  const T = (t: string) => <Tex tex={t} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '20px 36px 24px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: size, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, 0, 14) }}>
      <div style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 32, fontWeight: 800, marginBottom: 6 }}>Your turn</div>
      <div>
        How many {T('P(x)=ax+b')} with {T(tx`a\ne0`)} satisfy {T('P(x)P(-x)=P(x^2)')} for every real {T('x')}?
      </div>
    </div>
  );
};

// ---------- leaf cards ----------
const Leaf: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; tex: string; color?: string; size?: number; pulse?: number; ghost?: boolean; fade?: number; box?: boolean; children?: React.ReactNode }> = ({ a, b, x, y, w = 400, tex, color = G, size = 54, pulse, ghost, fade, box, children }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b) * (fade === undefined ? 1 : 1 - 0.85 * ease(f, fade, 14));
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 14);
  const pl = pulse === undefined ? 0 : ease(f, pulse, 6) * (1 - ease(f, pulse + 10, 10));
  const c = ghost ? C.muted : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `5px solid ${c}`, borderRadius: 24, padding: '6px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', ...up, opacity: (up.opacity as number) * o * (ghost ? 0.55 : 1), boxShadow: `0 0 ${36 * pl}px ${c}`, transform: `${up.transform} scale(${1 + 0.05 * pl})` }}>
      <Tex tex={tex} size={size} color={ghost ? C.muted : undefined} />
      {box && <span style={{ width: 40, height: 40, border: `4px solid ${C.muted}`, borderRadius: 8, display: 'inline-block' }} />}
      {children}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board x={360} y={160} s={1} under={[c(0, 0.36), c(0, 0.58), c(0, 0.82)]} />
      <Show a={c(1, 0.05)} x={960} y={655} w={1500} center>
        <span style={{ fontSize: 88, fontWeight: 900 }}>
          How many quadratics<QMark a={c(1, 0.45)} />
        </span>
      </Show>
    </>
  );
};

const QMark: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  const s = 1 + 0.25 * Math.max(0, Math.sin(((f - a) / 12) * Math.PI)) * (f - a > 0 && f - a < 24 ? 1 : 0);
  return <span style={{ display: 'inline-block', color: P, transform: `scale(${s})`, opacity: ease(f, a, 6) }}>?</span>;
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const q = ease(f, c(0, 0), 22);
  return (
    <>
      <Board x={360 + (60 - 360) * q} y={160 + (115 - 160) * q} s={1 - 0.7 * q} chip={q < 0.5} />
      <PromptCard a={c(0, 0.15)} x={110} y={290} w={1700} size={50} cues={{ g: c(1, 0.12), v: c(2, 0.12) }} />
      <ChoiceRow x={330} y={690} start={(i) => c(3, 0.12 + i * 0.15)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const Slot: React.FC<{ a: number; x: number; t: string }> = ({ a, x, t }) => (
    <Show a={a} x={x} y={400}>
      <span style={{ display: 'inline-block', border: `6px dashed ${C.muted}`, borderRadius: 30, background: C.card, padding: '12px 40px' }}>
        <Tex tex={t} size={90} />
      </span>
    </Show>
  );
  return (
    <>
      <Show a={c(0, 0.12)} x={110} y={150}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 20, background: C.card, border: `5px solid ${G}`, borderRadius: 28, padding: '10px 30px', fontSize: 50, fontWeight: 800 }}>
          <Tex tex={g(tx`a\ne0`)} size={60} /> <Tex tex={tx`\to`} size={52} /> a true quadratic
        </span>
      </Show>
      <Show a={c(0, 0.5)} x={1050} y={150}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: C.card, border: `5px solid ${P}`, borderRadius: 28, padding: '10px 30px', fontSize: 50, fontWeight: 800 }}>
          for <span style={{ color: P, fontSize: 60, fontWeight: 900 }}>EVERY</span> x
        </span>
      </Show>
      <Slot a={c(1, 0.1)} x={230} t="a=\ ?" />
      <Slot a={c(1, 0.3)} x={760} t="b=\ ?" />
      <Slot a={c(1, 0.5)} x={1290} t="c=\ ?" />
      <Show a={c(1, 0.65)} x={960} y={600} w={1600} center>
        <span style={{ fontSize: 56, fontWeight: 900, color: C.ink }}>
          How many triples <Tex tex="(a,\,b,\,c)" size={60} /> work?
        </span>
      </Show>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => (
  <>
    {variant ? (
      <VariantCard x={60} y={190} w={1140} size={46} />
    ) : (
      <>
        <PromptCard a={0} x={60} y={125} w={1400} size={48} cues={{ g: NEVER, v: NEVER }} />
        <ChoiceRow x={60} y={680} start={() => 0} size={52} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1680} y={560} tick={TICK} />
  </>
);

const FullRow = tx`P(x)\cdot P(-x)=${g('(ax^2+c)^2')}-${p('(bx)^2')}`;

const SolPair: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const out = c(4, 0.0);
  return (
    <>
      <MirrorLine a={c(0, 0.05)} b={out} y1={590} />
      <MCard a={c(0, 0.1)} b={out} cx={480} y={180} label="P(x)" pre="ax^2" term="bx" post="+c" />
      <Rw a={c(0, 0.45)} b={c(2, 0)} x={150} y={300} tex={g('(-x)^2=x^2')} size={50} />
      <Rw a={c(0, 0.7)} b={c(2, 0)} x={150} y={375} tex={p('b(-x)=-bx')} size={50} />
      <MCard a={c(1, 0.2)} b={out} cx={1440} y={180} label="P(-x)" pre="ax^2" term="bx" post="+c" neg flipAt={c(1, 0.3)} />
      {/* L3 regroup */}
      <Rw a={c(2, 0.25)} b={out} x={0} cx={480} y={460} tex={tx`P(x)=${g('(ax^2+c)')}${p('+bx')}`} size={56} />
      <Rw a={c(2, 0.45)} b={out} x={0} cx={1440} y={460} tex={tx`P(-x)=${g('(ax^2+c)')}${p('-bx')}`} size={56} />
      {/* L4 */}
      <Show a={c(3, 0.1)} b={out} x={960} y={610} w={1700} center>
        <span style={{ fontSize: 46, fontWeight: 800 }}>
          (sum) &times; (difference) = (first)<sup>2</sup> &minus; (second)<sup>2</sup>
        </span>
      </Show>
      <Rw a={c(3, 0.4)} b={out} x={0} cx={960} y={695} tex={tx`(A+B)(A-B)=A^2-B^2`} size={62} />
      {/* L5 */}
      <Rw a={c(4, 0.3)} x={0} cx={960} y={150} tex={FullRow} size={64} />
    </>
  );
};

const SolExpand: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const swap = ease(f, c(2, 0.3), 10);
  return (
    <>
      <Rw a={0} x={0} cx={960} y={150} tex={FullRow} size={64} />
      <Rw a={c(0, 0.2)} x={0} cx={960} y={280} tex={tx`${g('(ax^2+c)^2')}=a^2x^4+2acx^2+c^2`} size={60} />
      <Show a={c(1, 0.05)} x={160} y={410}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <Tex tex={tx`\text{Left}=a^2x^4+2acx^2+c^2`} size={60} />
          <span style={{ transform: `translateX(${(1 - ease(f, c(1, 0.1), 14)) * 120}px)`, opacity: ease(f, c(1, 0.1), 10), display: 'inline-block' }}>
            <Tex tex={p('-b^2x^2')} size={60} />
          </span>
        </div>
      </Show>
      {/* L3: each x becomes x^2 */}
      <Rw a={c(2, 0.02)} b={c(2, 0.3)} x={0} cx={960} y={560} tex={tx`P(x)=a${r('x')}^2+b${r('x')}+c`} size={60} />
      <Rw a={c(2, 0.3)} x={0} cx={960} y={560} tex={tx`P(${r('x^2')})=a(${r('x^2')})^2+b(${r('x^2')})+c`} size={60} />
      <Rw a={c(2, 0.62)} x={160} y={690} tex={tx`\text{Right}=P(x^2)=ax^4+bx^2+c`} size={60} />
      <div style={{ display: 'none' }}>{swap}</div>
    </>
  );
};

const SolMatch: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const colX = [700, 1150, 1600];
  const W = 420;
  const heads = [tx`x^4`, tx`x^2`, tx`\text{constant}`];
  const left = [tx`a^2`, tx`2ac-b^2`, tx`c^2`];
  const right = [tx`a`, tx`b`, tx`c`];
  const lit = [c(1, 0.05), c(2, 0.05), c(3, 0.05)];
  const colOrder = [0, 2, 1]; // line 2 -> x^4, line 3 -> constants, line 4 -> x^2
  const litFor = (col: number) => lit[colOrder.indexOf(col)];
  const cell = (key: string, x: number, y: number, tex: string, a: number, col?: number, color?: string) => {
    const glow = col === undefined ? 0 : ease(f, litFor(col), 8);
    return (
      <Show key={key} a={a} x={x} y={y} w={W} center>
        <div style={{ width: W - 20, textAlign: 'center', background: glow > 0.01 ? `rgba(12,194,129,${0.2 * glow})` : 'transparent', border: `4px solid ${glow > 0.01 ? G : 'transparent'}`, borderRadius: 18, padding: '4px 0', margin: '0 10px' }}>
          <Tex tex={tex} size={58} color={color} />
        </div>
      </Show>
    );
  };
  return (
    <>
      <Show a={c(0, 0.1)} x={100} y={150}>
        <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>coefficient of</span>
      </Show>
      {heads.map((h, i) => cell(`h${i}`, colX[i], 150, h, c(0, 0.15 + i * 0.1), undefined, C.muted))}
      <Show a={c(0, 0.35)} x={100} y={250}>
        <span style={{ fontSize: 50, fontWeight: 900, color: C.ink }}>Left</span>
      </Show>
      {left.map((t, i) => cell(`l${i}`, colX[i], 240, t, c(0, 0.4 + i * 0.1), i))}
      <Show a={c(0, 0.6)} x={100} y={350}>
        <span style={{ fontSize: 50, fontWeight: 900, color: C.ink }}>Right</span>
      </Show>
      {right.map((t, i) => cell(`r${i}`, colX[i], 340, t, c(0, 0.65 + i * 0.1), i))}
      <Txt a={c(0, 0.75)} b={c(1, 0)} x={960} y={480} w={1700} center size={50} color={P}>
        same polynomial &rArr; same number in front of each power
      </Txt>
      <Rw a={c(1, 0.3)} x={150} y={505} tex={tx`a^2=a\ \xrightarrow{\ a\ne0\ }\ \boxed{${g('a=1')}}`} size={54} />
      <Rw a={c(2, 0.25)} x={150} y={610} tex={tx`c^2=c\ \Rightarrow\ \boxed{c=0\ \text{or}\ 1}`} size={60} />
      <Rw a={c(3, 0.2)} x={150} y={715} tex={tx`2ac-b^2=b\ \xrightarrow{\ a=1\ }\ \boxed{b^2+b=2c}`} size={60} />
    </>
  );
};

const LEAF = { x2: 'x^2', xm: 'x^2-x', pl: 'x^2+x+1', m2: 'x^2-2x+1' };

const SolCases: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const lp = (i: number) => c(5, 0.1 + i * 0.2);
  return (
    <>
      <Rw a={0} x={0} cx={960} y={135} tex={tx`\boxed{b^2+b=2c}`} size={60} />
      {/* left case */}
      <Chip a={c(0, 0.1)} x={330} y={225} color={G} tex="c=0" />
      <Rw a={c(0, 0.45)} x={0} cx={480} y={320} tex={tx`b^2+b=0`} size={54} />
      <Rw a={c(0, 0.75)} x={0} cx={480} y={395} tex={tx`b(b+1)=0`} size={54} />
      <Rw a={c(1, 0.15)} x={0} cx={480} y={470} tex={tx`b=0\ \text{or}\ {-1}`} size={54} />
      <Leaf a={c(1, 0.5)} x={70} y={565} w={380} tex={LEAF.x2} pulse={lp(0)} />
      <Leaf a={c(1, 0.75)} x={500} y={565} w={380} tex={LEAF.xm} pulse={lp(1)} />
      {/* right case */}
      <Chip a={c(2, 0.1)} x={1290} y={225} color={P} tex="c=1" />
      <Rw a={c(2, 0.3)} x={0} cx={1440} y={320} tex={tx`b^2+b=2`} size={54} />
      <Rw a={c(2, 0.65)} x={0} cx={1440} y={395} tex={tx`b^2+b-2=0`} size={54} />
      <Rw a={c(3, 0.2)} x={0} cx={1440} y={470} tex={tx`(b+2)(b-1)=0`} size={54} />
      <Rw a={c(3, 0.6)} x={0} cx={1440} y={545 - 0} tex={tx`b=-2\ \text{or}\ 1`} size={54} b={c(4, 0.3)} />
      <Leaf a={c(4, 0.3)} x={1000} y={565} w={420} tex={LEAF.m2} pulse={lp(3)} />
      <Leaf a={c(4, 0.55)} x={1450} y={565} w={420} tex={LEAF.pl} pulse={lp(2)} />
      {/* L6 */}
      <Pill a={c(5, 0.1)} x={960} y={285} w={460} center color={C.amber}>2 cases &times; 2 each</Pill>
      {/* L7 */}
      <Badge a={c(6, 0.15)} chimeAt={c(6, 1.0)} x={960} y={445} d={150} value="4" />
      <ChoiceRow x={330} y={700} start={() => c(6, 0.05)} hot={3} hotAt={c(6, 0.15)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const s1 = c(3, 0);
  const s2 = c(7, 0);
  const cardsA = c(7, 0.35);
  const cards: [string, number][] = [[LEAF.x2, 0], [LEAF.xm, 1], [LEAF.pl, 2], [LEAF.m2, 3]];
  const tick = (i: number) => c(9, 0.04 + i * 0.1);
  const cell = (tex: string, x: number, y: number, a: number, color?: string) => (
    <Show a={a} b={c(11, 0)} x={x} y={y} w={300} center>
      <Tex tex={tex} size={52} color={color} />
    </Show>
  );
  return (
    <>
      {/* stage 1: lines 1-3 */}
      <Pill a={c(0, 0.15)} b={s1} x={100} y={140} color={P}>Plug in smart numbers</Pill>
      <Chip a={c(0, 0.5)} b={s1} x={1000} y={135} color={G} tex="x=0" />
      <Chip a={c(0, 0.7)} b={s1} x={1250} y={135} color={G} tex="x=1" />
      <Rw a={c(1, 0.3)} b={s1} x={100} y={270} tex={tx`a^2x^4=ax^4\ \Rightarrow\ ${g('a=1')}`} size={56} />
      <Rw a={c(2, 0.12)} b={s1} x={100} y={380} tex={tx`x=0:\ P(0)\cdot P(0)=P(0)`} size={56} />
      <Rw a={c(2, 0.45)} b={s1} x={100} y={475} tex={tx`P(0)=c\ \Rightarrow\ c^2=c\ \Rightarrow\ c=0\ \text{or}\ 1`} size={56} />
      {/* stage 2: lines 4-7 */}
      <Chip a={s1 + 4} b={s2} x={100} y={135} color={G} tex="a=1" size={48} />
      <Chip a={s1 + 8} b={s2} x={380} y={135} color={G} tex={tx`c=0\ \text{or}\ 1`} size={48} />
      <Rw a={c(3, 0.2)} b={s2} x={100} y={240} tex={tx`x=1:\ P(1)\cdot P(-1)=P(1)`} size={54} />
      <Rw a={c(4, 0.1)} b={c(5, 0)} x={100} y={335} tex={tx`P(1)P(-1)-P(1)=0`} size={54} />
      <Rw a={c(4, 0.4)} b={c(5, 0)} x={100} y={425} tex={tx`P(1)\,\big(P(-1)-1\big)=0`} size={54} />
      <Rw a={c(4, 0.75)} b={s2} x={100} y={515} tex={tx`P(1)=0\ \ \text{or}\ \ P(-1)=1`} size={54} />
      <Rw a={c(5, 0.15)} b={s2} x={100} y={625} tex={tx`${g('P(1)=1+b+c=0')}\ \Rightarrow\ b=-1-c`} size={54} />
      <Rw a={c(6, 0.15)} b={s2} x={100} y={735} tex={tx`${p('P(-1)=1-b+c=1')}\ \Rightarrow\ b=c`} size={54} />
      {/* stage 3: lines 8-12 */}
      <Show a={c(7, 0.08)} b={c(11, 0)} x={80} y={140}>
        <div style={{ width: 760, height: 330, background: C.card, borderRadius: 24, padding: '14px 16px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', height: 90 }}>
            <div style={{ width: 160, textAlign: 'center' }}><Tex tex="c" size={52} color={C.muted} /></div>
            <div style={{ width: 300, textAlign: 'center' }}><Tex tex={tx`b=-1-c`} size={52} color={C.muted} /></div>
            <div style={{ width: 300, textAlign: 'center' }}><Tex tex={tx`b=c`} size={52} color={C.muted} /></div>
          </div>
        </div>
      </Show>
      <Show a={c(7, 0.2)} b={c(11, 0)} x={80} y={250}><div style={{ width: 160, textAlign: 'center' }}><Tex tex="0" size={56} /></div></Show>
      <Show a={c(7, 0.3)} b={c(11, 0)} x={80} y={355}><div style={{ width: 160, textAlign: 'center' }}><Tex tex="1" size={56} /></div></Show>
      {cell('-1', 80 + 160 + 150, 258, c(7, 0.45), RED_NONE)}
      {cell('0', 80 + 160 + 300 + 150, 258, c(7, 0.55))}
      {cell('-2', 80 + 160 + 150, 363, c(7, 0.65))}
      {cell('1', 80 + 160 + 300 + 150, 363, c(7, 0.75))}
      {cards.map(([t, i]) => {
        const boxOn = ease(f, c(8, 0.35), 8);
        const done = ease(f, tick(i), 6);
        return (
          <Show key={i} a={cardsA + i * 6} b={undefined} x={1280} y={150 + i * 110}>
            <div style={{ width: 560, height: 92, background: C.card, border: `5px solid ${i === 3 && f > c(9, 0.45) && f < c(10, 0.0) ? P : G}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, boxShadow: i === 3 && f > c(9, 0.45) && f < c(10, 0.1) ? `0 0 30px ${P}` : undefined }}>
              <Tex tex={t} size={54} />
              <span style={{ width: 44, height: 44, position: 'relative' }}>
                <span style={{ position: 'absolute', inset: 0, border: `4px solid ${C.muted}`, borderRadius: 9, opacity: boxOn * (1 - done) }} />
                <span style={{ position: 'absolute', left: -2, top: -2, opacity: done, transform: `scale(${done})` }}>
                  <Mk ok size={48} />
                </span>
              </span>
            </div>
          </Show>
        );
      })}
      <Show a={c(8, 0.1)} b={c(11, 0)} x={860} y={250}>
        <span style={{ display: 'inline-block', transform: 'rotate(-5deg)', background: C.amber, color: '#fff', borderRadius: 18, padding: '8px 22px', fontSize: 44, fontWeight: 900 }}>
          clues &ne; proof
        </span>
      </Show>
      <Rw a={c(9, 0.45)} b={c(11, 0)} x={80} y={500} tex={tx`P(x)=x^2-2x+1=(x-1)^2`} size={54} />
      <Rw a={c(10, 0.1)} b={c(11, 0)} x={80} y={600} tex={tx`P(-x)=(-x-1)^2=(x+1)^2`} size={54} />
      <Rw a={c(10, 0.4)} x={80} y={715} tex={tx`(x-1)^2(x+1)^2=(x^2-1)^2=P(x^2)`} size={56} />
      <Show a={c(11, 0.08)} x={80} y={150} w={1100}>
        <div style={{ width: 1100, background: C.card, border: `5px solid ${P}`, borderRadius: 28, padding: '24px 34px', boxShadow: '0 8px 26px rgba(30,40,80,0.1)', whiteSpace: 'normal' }}>
          <div style={{ fontSize: 48, fontWeight: 900, color: P, marginBottom: 12 }}>Pick this one when&hellip;</div>
          <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>expanding gets messy <Tex tex={tx`\to`} size={50} color={P} /> smart numbers find candidates fast</div>
        </div>
      </Show>
    </>
  );
};
const RED_NONE = undefined;

const Banner: React.FC<{ a: number; b?: number; letter: string; n: string }> = ({ a, b, letter, n }) => (
  <Show a={a} b={b} x={100} y={135}>
    <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '4px 26px', fontSize: 50, fontWeight: 900, display: 'inline-flex', gap: 14, alignItems: 'center' }}>
      {letter} <Tex tex={n} size={50} color="#fff" />
    </span>
  </Show>
);

const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const e2 = c(2, 0);
  const e4 = c(4, 0);
  const e6 = c(6, 0);
  return (
    <>
      {/* B */}
      <Banner a={c(0, 0.05)} b={e2} letter="B" n="2" />
      <Chip a={c(0, 0.3)} b={c(1, 0.2)} x={250} y={240} color={G} tex="c=0" grey />
      <Chip a={c(1, 0.2)} b={e2} x={250} y={240} color={G} tex="c=0" />
      <Chip a={c(0, 0.45)} b={e2} x={1050} y={240} color={RED} tex="c=1" />
      <Leaf a={c(0, 0.55)} b={c(1, 0.2)} x={150} y={350} w={380} tex={LEAF.x2} ghost />
      <Leaf a={c(1, 0.2)} b={e2} x={150} y={350} w={380} tex={LEAF.x2} />
      <Leaf a={c(0, 0.6)} b={c(1, 0.2)} x={570} y={350} w={380} tex={LEAF.xm} ghost />
      <Leaf a={c(1, 0.2)} b={e2} x={570} y={350} w={380} tex={LEAF.xm} />
      <Leaf a={c(0, 0.65)} b={e2} x={1000} y={350} w={400} tex={LEAF.pl} color={RED} />
      <Leaf a={c(0, 0.7)} b={e2} x={1440} y={350} w={420} tex={LEAF.m2} color={RED} />
      <Rw a={c(0, 0.8)} b={e2} x={1000} y={480} tex={r(tx`\text{only 2 counted}`)} size={52} />
      <Rw a={c(1, 0.2)} b={e2} x={0} cx={960} y={600} tex={tx`c^2=c\ \Rightarrow\ c=0\ \text{or}\ c=1`} size={60} />
      <Show a={c(1, 0.5)} b={e2} x={250} y={730}>
        <span style={{ fontSize: 48, fontWeight: 900, color: OK }}>both branches count</span>
      </Show>
      {/* C */}
      <Banner a={c(2, 0.05)} b={e4} letter="C" n="3" />
      <Rw a={c(2, 0.2)} b={e4} x={100} y={240} tex={tx`b^2+b=0`} size={60} />
      <Rw a={c(2, 0.55)} b={e4} x={100} y={335} tex={tx`${r(tx`\div\, b`)}:\ \ b+1=0`} size={60} />
      <Rw a={c(3, 0.0)} b={e4} x={100} y={430} tex={tx`b=-1\ \text{only}`} size={60} />
      <Leaf a={c(2, 0.7)} b={e4} x={1100} y={225} w={420} tex={LEAF.x2} color={RED} fade={c(3, 0.2)}>
        <FadeMark at={c(3, 0.2)} />
      </Leaf>
      <Leaf a={c(2, 0.75)} b={e4} x={1100} y={330} w={420} tex={LEAF.xm} color={RED} />
      <Leaf a={c(2, 0.8)} b={e4} x={1100} y={435} w={420} tex={LEAF.pl} color={RED} />
      <Leaf a={c(2, 0.85)} b={e4} x={1100} y={540} w={420} tex={LEAF.m2} color={RED} />
      <Pill a={c(3, 0.35)} b={e4} x={1580} y={330} color={RED} size={52}>= 3</Pill>
      <Show a={c(3, 0.55)} b={e4} x={960} y={730} w={1700} center>
        <span style={{ background: RED, color: '#fff', borderRadius: 22, padding: '8px 34px', fontSize: 44, fontWeight: 900 }}>never &divide; by something that could be 0</span>
      </Show>
      {/* A */}
      <Banner a={c(4, 0.05)} b={e6} letter="A" n="1" />
      <Rw a={c(4, 0.15)} b={e6} x={100} y={235} tex={tx`P(x)=x^2+\cancel{bx}+c`} size={58} />
      <Rw a={c(4, 0.5)} b={e6} x={100} y={330} tex={tx`b=0\ \Rightarrow\ b^2+b=2c`} size={58} />
      <Rw a={c(5, 0.0)} b={e6} x={100} y={425} tex={tx`0=2c\ \Rightarrow\ c=0`} size={58} />
      <Leaf a={c(4, 0.7)} b={e6} x={1150} y={235} w={420} tex={LEAF.x2} color={RED} />
      <Pill a={c(4, 0.85)} b={e6} x={1620} y={250} color={RED} size={52}>= 1</Pill>
      <Leaf a={c(5, 0.35)} b={e6} x={1150} y={400} w={420} tex={LEAF.xm} color={OK}>
        <Mk ok size={46} />
      </Leaf>
      <Show a={c(5, 0.5)} b={e6} x={1150} y={510}>
        <span style={{ fontSize: 52, fontWeight: 900, color: OK }}>works too!</span>
      </Show>
      {/* E */}
      <Banner a={c(6, 0.05)} letter="E" n="6" />
      <Show a={c(6, 0.2)} x={100} y={250}>
        <span style={{ fontSize: 52, fontWeight: 800 }}>each case: at most 2 values of <Tex tex="b" size={56} /></span>
      </Show>
      <Chip a={c(6, 0.3)} x={250} y={380} color={G} tex={tx`c=0:\ \le 2\ \text{values}`} size={48} />
      <Chip a={c(6, 0.4)} x={1000} y={380} color={P} tex={tx`c=1:\ \le 2\ \text{values}`} size={48} />
      <Rw a={c(6, 0.62)} x={0} cx={960} y={540} tex={r(tx`2\times 2=4<6`)} size={90} />
    </>
  );
};

const FadeMark: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, opacity: o, fontSize: 40, fontWeight: 900, color: RED }}>
      <Mk ok={false} size={44} /> lost!
    </span>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board x={450} y={140} s={0.85} chip={false} />
      <Show a={c(1, 0.12)} x={960} y={570} w={1700} center>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 28, background: C.card, border: `5px solid ${P}`, borderRadius: 30, padding: '12px 40px' }}>
          <Tex tex={tx`P(x)=ax+b,\ \ a\ne0`} size={70} />
        </span>
      </Show>
      <Pill a={c(1, 0.6)} x={960} y={745} w={600} center color={P} size={56}>How many work?</Pill>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const colX = [400, 690];
  const W = 260;
  const cellX = (key: string, i: number, y: number, tex: string, a: number, color?: string) => (
    <Show key={key} a={a} x={colX[i]} y={y} w={W} center>
      <Tex tex={tex} size={color ? 48 : 58} color={color} />
    </Show>
  );
  const f = useCurrentFrame();
  const hl = (a: number) => ease(f, a, 8);
  return (
    <>
      <MirrorLine y0={140} y1={235} />
      <MCard a={0} cx={480} y={150} label="P(x)" pre="" term="ax" post="+b" lead />
      <MCard a={c(0, 0.0)} cx={1440} y={150} label="P(-x)" pre="" term="ax" post="+b" lead neg flipAt={c(0, 0.1)} />
      <Rw a={c(0, 0.5)} x={0} cx={960} y={250} tex={tx`(b+ax)(b-ax)=b^2-a^2x^2`} size={58} />
      <Rw a={c(1, 0.15)} x={0} cx={960} y={340} tex={tx`P(x^2)=ax^2+b`} size={58} />
      {/* table */}
      <Show a={c(2, 0.05)} x={60} y={440}>
        <div style={{ width: 780, height: 330, background: C.card, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }} />
      </Show>
      {[tx`x^2`, tx`\text{constant}`].map((h, i) => cellX(`h${i}`, i, 452, h, c(2, 0.1), C.muted))}
      <Show a={c(2, 0.12)} x={80} y={545}><span style={{ fontSize: 44, fontWeight: 900 }}>Left</span></Show>
      <Show a={c(2, 0.12)} x={80} y={650}><span style={{ fontSize: 44, fontWeight: 900 }}>Right</span></Show>
      {cellX('l0', 0, 540, tx`-a^2`, c(2, 0.15))}
      {cellX('l1', 1, 540, tx`b^2`, c(2, 0.15))}
      {cellX('r0', 0, 645, tx`a`, c(2, 0.2))}
      {cellX('r1', 1, 645, tx`b`, c(2, 0.2))}
      <div style={{ position: 'absolute', left: colX[0] - W / 2, top: 440, width: W, height: 320, border: `5px solid ${G}`, borderRadius: 20, opacity: hl(c(2, 0.3)) * (1 - hl(c(3, 0.0))) }} />
      <div style={{ position: 'absolute', left: colX[1] - W / 2, top: 440, width: W, height: 320, border: `5px solid ${G}`, borderRadius: 20, opacity: hl(c(3, 0.0)) * (1 - hl(c(4, 0.0))) }} />
      <Rw a={c(2, 0.4)} x={900} y={470} tex={tx`-a^2=a\ \xrightarrow{\ a\ne0\ }\ \boxed{a=-1}`} size={54} />
      <Rw a={c(3, 0.3)} x={900} y={565} tex={tx`b^2=b\ \Rightarrow\ b=0\ \text{or}\ 1`} size={54} />
      <Show a={c(5, 0.45)} x={1630} y={440}>
        <span style={{ display: 'inline-block', transform: 'rotate(-5deg)', background: RED, color: '#fff', borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 900 }}>
          <Tex tex="a<0!" size={52} color="#fff" />
        </span>
      </Show>
      <Leaf a={c(4, 0.35)} x={920} y={690} w={300} tex="-x" />
      <Leaf a={c(4, 0.6)} x={1260} y={690} w={330} tex="1-x" />
      <Badge a={c(5, 0.15)} chimeAt={c(5, 1.0)} x={1730} y={720} d={170} value="2" />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const card = (a: number, y: number, color: string, children: React.ReactNode) => (
    <Show a={a} x={160} y={y}>
      <div style={{ width: 1600, background: C.card, border: `5px solid ${color}`, borderLeftWidth: 22, borderRadius: 30, padding: '22px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 26px rgba(30,40,80,0.09)', whiteSpace: 'normal' }}>{children}</div>
    </Show>
  );
  return (
    <>
      {card(c(0, 0.25), 170, G, <>Holds for <span style={{ color: G }}>every</span> x &rarr; match the coefficients</>)}
      {card(c(1, 0.25), 400, P, <>Solve case by case<br />never &divide; by something that could be 0</>)}
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-pair': SolPair,
  'sol1-expand': SolExpand,
  'sol1-match': SolMatch,
  'sol1-cases': SolCases,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the mirror motif, no choices and no answer.
export const Thumb: React.FC = () => {
  const card = (t: string) => (
    <div style={{ minWidth: 230, background: C.card, border: `6px solid ${G}`, borderRadius: 26, padding: '8px 28px', whiteSpace: 'nowrap', textAlign: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
      <Tex tex={t} size={64} />
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Only', <Tex tex={tx`x^2?`} size={120} color={RED} />]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {card(tx`P(x)`)}
          <div style={{ width: 0, height: 150, borderLeft: `7px dashed ${C.muted}` }} />
          {card(tx`P(-x)`)}
        </div>
        <Tex tex={tx`=P(x^2)`} size={86} />
        <div style={{ fontSize: 210, fontWeight: 900, color: P, lineHeight: 1 }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
