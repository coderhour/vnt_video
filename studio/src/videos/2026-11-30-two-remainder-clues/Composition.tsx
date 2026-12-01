import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-two-remainder-clues';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // clue 1 / divisor x^2+1
const P = C.violet; // clue 2 / divisor x^2+x+1
const RED = C.red;
const OK = C.green;
const NEVER = 1e9;
const tx = String.raw;
const col = (hex: string, s: string) => tx`{\color{${hex}}${s}}`;
const g = (s: string) => col(G, s);
const p = (s: string) => col(P, s);
const r = (s: string) => col(RED, s);

// ---------- generic helpers ----------
const fadeOut = (f: number, b: number | undefined) => (b === undefined ? 1 : 1 - ease(f, b, 10));

/** Absolutely placed block that fades up at frame a and out at frame b. */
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

const Rw: React.FC<{ a: number; b?: number; x: number; y: number; tex: string; size?: number; color?: string }> = ({ a, b, x, y, tex, size = 60, color }) => (
  <Show a={a} b={b} x={x} y={y}>
    <Tex tex={tex} size={size} color={color} />
  </Show>
);

const Txt: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ a, b, x, y, w, size = 44, color = C.ink, center, children }) => (
  <Show a={a} b={b} x={x} y={y} w={w} center={center}>
    <span style={{ fontSize: size, fontWeight: 800, color }}>{children}</span>
  </Show>
);

/** Rule chip in the divisor colour; pops in, pulses once. */
const Chip: React.FC<{ a: number; b?: number; x: number; y: number; color: string; tex: string; size?: number }> = ({ a, b, x, y, color, tex, size = 56 }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a || o <= 0) return null;
  const s = pop(f, a);
  const pulse = 1 + 0.06 * Math.max(0, Math.sin(((f - a - 12) / 10) * Math.PI)) * (f - a > 12 && f - a < 22 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${s * pulse})`, transformOrigin: 'left center', background: `${color}22`, border: `4px solid ${color}`, borderRadius: 22, padding: '8px 26px', whiteSpace: 'nowrap', boxShadow: `0 6px 18px ${color}33` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Clue tag: white card with a coloured edge. */
const Tag: React.FC<{ a: number; b?: number; x: number; y: number; w: number; color: string; tex: string; size?: number; glow?: [number, number]; grey?: boolean; label?: string }> = ({ a, b, x, y, w, color, tex, size = 54, glow, grey, label }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 14);
  const gl = glow ? ease(f, glow[0], 8) * (1 - ease(f, glow[1], 12)) : 0;
  const c = grey ? C.muted : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `5px solid ${c}`, borderLeftWidth: 18, borderRadius: 26, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, whiteSpace: 'nowrap', ...up, opacity: (up.opacity as number) * o, boxShadow: `0 6px 20px rgba(30,40,80,0.08), 0 0 ${40 * gl}px ${c}${gl > 0.05 ? 'aa' : '00'}`, transform: `${up.transform} scale(${1 + 0.03 * gl})` }}>
      {label && <span style={{ fontSize: 34, fontWeight: 900, color: c }}>{label}</span>}
      <Tex tex={tex} size={size} color={grey ? C.muted : C.ink} />
    </div>
  );
};

const T1 = tx`\div\,(${g('x^2+1')}) \to ${g('1')}`;
const T2 = tx`\div\,(${p('x^2+x+1')}) \to ${p('x')}`;
const T3 = tx`\div\,(x^2+1)(x^2+x+1) \to\ ?`;

const Lock: React.FC<{ size?: number; shake?: number }> = ({ size = 70, shake = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ transform: `rotate(${Math.sin(shake * 1.3) * 8 * (shake > 0 && shake < 24 ? 1 : 0)}deg)` }}>
    <path d="M18 28 V20 a14 14 0 0 1 28 0 V28" fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
    <rect x={10} y={28} width={44} height={30} rx={8} fill={C.muted} />
    <circle cx={32} cy={42} r={5} fill="#fff" />
  </svg>
);

const Mystery: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; h?: number; size?: number; shakeAt?: number }> = ({ a, b, x, y, w = 600, h = 180, size = 76, shakeAt }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px dashed ${C.muted}`, borderRadius: 30, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, ...up, opacity: (up.opacity as number) * o }}>
      <Lock size={size} shake={shakeAt === undefined ? 0 : f - shakeAt} />
      <Tex tex={tx`P(x)=\,?`} size={size} />
    </div>
  );
};

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

/** Highlight sweep behind inline content. */
const Hl: React.FC<{ a: number; color: string; children: React.ReactNode }> = ({ a, color, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, a, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}44, ${color}44)`, backgroundSize: `${q * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', whiteSpace: 'nowrap', fontWeight: q > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

const Fact: React.FC<{ a: number; b?: number; x: number; y: number; n: string; tex: string; color: string; size?: number; ring?: number }> = ({ a, b, x, y, n, tex, color, size = 54, ring }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 12);
  const rg = ring === undefined ? 0 : ease(f, ring, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, background: C.card, border: `4px solid ${color}`, borderRadius: 20, padding: '6px 22px 6px 12px', whiteSpace: 'nowrap', boxShadow: `0 0 ${26 * rg}px ${color}`, ...up, opacity: (up.opacity as number) * o }}>
      {n && <span style={{ width: 50, height: 50, borderRadius: '50%', background: color, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</span>}
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---------- prompt card ----------
type Cues = { g: number; v: number; amb: number };
const PromptCard: React.FC<{ a: number; x: number; y: number; w: number; size: number; cues: Cues }> = ({ a, x, y, w, size, cues }) => {
  const f = useCurrentFrame();
  const T = (t: string) => <Tex tex={t} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 36px 26px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: size, fontWeight: 600, lineHeight: 1.42, ...fadeUp(f, a, 14) }}>
      <div style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>AMC 10-style</div>
      <div>
        A polynomial {T('P(x)')} leaves <Hl a={cues.g} color={G}>remainder {T('1')} when divided by {T('x^2+1')}</Hl>
        <span style={{ fontWeight: 600 }}>, and </span>
        <Hl a={cues.v} color={P}>remainder {T('x')} when divided by {T('x^2+x+1')}</Hl>.
      </div>
      <div>
        {T('R(x)')} is the remainder when {T('P(x)')} is divided by <Hl a={cues.amb} color={C.amber}>{T('(x^2+1)(x^2+x+1)')}</Hl>. What is <Hl a={cues.amb} color={C.amber}>{T('R(2)')}</Hl>?
      </div>
    </div>
  );
};

const CH = ['-29', '-19', '-11', '5', '21'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => (
  <Choices x={x} y={y} start={start} items={CH.map((c) => <Tex tex={c} size={56} />)} />
);

const VariantCard: React.FC<{ x: number; y: number; w: number; size: number; l2: number; hlMinus?: number }> = ({ x, y, w, size, l2, hlMinus }) => {
  const f = useCurrentFrame();
  const T = (t: string) => <Tex tex={t} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 36px 26px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: size, fontWeight: 600, lineHeight: 1.42, ...fadeUp(f, 0, 14) }}>
      <div>
        {T('P(x)')} leaves remainder {T('1')} when divided by {T('x^2+1')}
      </div>
      <div style={{ opacity: ease(f, l2, 10), transform: `translateY(${(1 - ease(f, l2, 12)) * 20}px)` }}>
        and remainder {T('x')} when divided by {hlMinus === undefined ? T('x^2-x+1') : <Tex tex={tx`x^2 ${r('-')} x+1`} size={size} />}.
      </div>
      <div style={{ opacity: ease(f, l2 + 6, 10) }}>
        {T('R(x)')} is the remainder when {T('P(x)')} is divided by their product. {T('R(2)=\\ ?')}
      </div>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Mystery a={0} x={660} y={140} />
      <Show a={4} x={1290} y={185}>
        <span style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 40, fontWeight: 900 }}>Maya's polynomial</span>
      </Show>
      <Tag a={c(0, 0.35)} x={480} y={400} w={960} color={G} tex={T1} label="Clue 1" size={60} />
      <Tag a={c(0, 0.6)} x={480} y={535} w={960} color={P} tex={T2} label="Clue 2" size={60} />
      <Tag a={c(1, 0.25)} x={480} y={670} w={960} color={C.muted} tex={T3} grey label="Clue 3?" size={52} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <PromptCard a={c(0, 0.3)} x={110} y={120} w={1700} size={50} cues={{ g: c(1, 0.15), v: c(2, 0.15), amb: c(3, 0.12) }} />
      <ChoiceRow x={330} y={700} start={(i) => c(4, 0.18 + i * 0.16)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Mystery a={0} x={110} y={140} w={620} h={180} shakeAt={c(0, 0.2)} />
      <Tag a={0} x={800} y={130} w={1000} color={G} tex={T1} glow={[c(0, 0.3), c(0, 0.8)]} size={54} />
      <Tag a={0} x={800} y={250} w={1000} color={P} tex={T2} glow={[c(0, 0.5), c(0, 0.95)]} size={54} />
      {/* L2: degree */}
      <Rw a={c(1, 0.1)} b={c(2, 0)} x={150} y={430} tex={tx`(x^2+1)(x^2+x+1)`} />
      <Txt a={c(1, 0.3)} b={c(2, 0)} x={150} y={520} size={46}>degree 2 + 2 = <span style={{ color: P }}>4</span></Txt>
      <Rw a={c(1, 0.55)} b={c(2, 0)} x={1000} y={430} tex={tx`\Rightarrow\ R(x)`} />
      <Txt a={c(1, 0.65)} b={c(2, 0)} x={1000} y={520} size={46}>degree ≤ <span style={{ color: P }}>3</span></Txt>
      {/* L3: structure */}
      <Rw a={c(2, 0.1)} x={150} y={420} size={62} tex={tx`P=\underbrace{(${g('x^2+1')})(${p('x^2+x+1')})}_{\text{multiple of each}}\cdot S(x)+R(x)`} />
      <Txt a={c(2, 0.5)} x={150} y={650} size={46}>So <Tex tex="R" size={52} /> keeps both clues:</Txt>
      <Tag a={c(2, 0.62)} x={150} y={725} w={560} color={G} tex={tx`R\ \to\ ${g('1')}`} size={50} />
      <Tag a={c(2, 0.7)} x={770} y={725} w={560} color={P} tex={tx`R\ \to\ ${p('x')}`} size={50} />
    </>
  );
};

const makePause = (): SceneComponent => ({ scene }) => (
  <>
    <PromptCard a={0} x={60} y={125} w={1180} size={38} cues={{ g: NEVER, v: NEVER, amb: NEVER }} />
    <Choices x={60} y={640} start={() => 0} items={CH.map((c) => <Tex tex={c} size={40} />)} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const SolRule: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Show a={c(0, 0.45)} x={960} y={150} w={1700} center>
        <span style={{ fontSize: 54, fontWeight: 900 }}>
          Adding a multiple of the divisor <Tex tex={tx`\to`} size={54} color={C.primary} /> same remainder
        </span>
      </Show>
      <Tag a={c(1, 0.1)} x={110} y={270} w={780} color={G} tex={T1} size={50} glow={[c(1, 0.2), c(1, 0.7)]} />
      <Show a={c(1, 0.45)} x={960} y={285}>
        <span style={{ fontSize: 50, fontWeight: 900, color: G }}>
          <Tex tex={g('x^2+1\\to 0')} size={56} /> acts like zero
        </span>
      </Show>
      <Rw a={c(2, 0.4)} x={140} y={430} tex={tx`x^2=(x^2+1)-1`} />
      <Chip a={c(2, 0.75)} x={1050} y={430} color={G} tex={tx`x^2\to -1`} />
      <Rw a={c(3, 0.3)} x={140} y={580} tex={tx`x^3=x\cdot x^2`} />
      <Chip a={c(3, 0.7)} x={1050} y={580} color={G} tex={tx`x^3\to -x`} />
    </>
  );
};

const SolFirst: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip a={0} x={1330} y={150} color={G} tex={tx`x^3\to -x`} size={46} />
      <Chip a={0} x={1330} y={255} color={G} tex={tx`x^2\to -1`} size={46} />
      <Rw a={c(0, 0.45)} x={100} y={150} tex={tx`R=ax^3+bx^2+cx+d`} size={64} />
      <Txt a={c(1, 0.25)} x={100} y={280} size={44} color={G}>Swap:</Txt>
      <Rw a={c(1, 0.45)} x={290} y={265} tex={tx`a(${g('-x')})+b(${g('-1')})+cx+d`} size={60} />
      <Txt a={c(2, 0.12)} x={100} y={410} size={44} color={C.ink}>Group:</Txt>
      <Rw a={c(2, 0.3)} x={330} y={395} tex={tx`(c-a)x+(d-b)=${g('1')}`} size={60} />
      <Fact a={c(3, 0.3)} x={100} y={570} n="1" color={G} tex={tx`c-a=0\Rightarrow c=a`} />
      <Fact a={c(3, 0.65)} x={940} y={570} n="2" color={G} tex={tx`d-b=1\Rightarrow d=b+1`} />
    </>
  );
};

const SolSecond: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tag a={0} x={100} y={140} w={680} color={P} tex={T2} size={46} glow={[c(0, 0.1), c(0, 0.5)]} />
      <Show a={c(0, 0.3)} x={810} y={150}>
        <span style={{ fontSize: 48, fontWeight: 900, color: P }}>
          <Tex tex={p('x^2+x+1\\to 0')} size={48} />
        </span>
      </Show>
      <Chip a={c(0, 0.75)} x={1340} y={136} color={P} tex={tx`x^2\to -x-1`} size={46} />
      <Rw a={c(1, 0.3)} x={100} y={265} tex={tx`x^3-1=(x-1)(${p('x^2+x+1')})`} size={58} />
      <Rw a={c(2, 0.1)} x={100} y={368} size={50} tex={tx`(x-1)(x^2+x+1)=x^3\;\;{\color{#9aa0ad}\cancel{+x^2}}\;\;{\color{#9aa0ad}\cancel{+x}}\;\;{\color{#9aa0ad}\cancel{-x^2}}\;\;{\color{#9aa0ad}\cancel{-x}}\;\;-1=x^3-1`} />
      <Chip a={c(3, 0.45)} x={1240} y={255} color={P} tex={tx`x^3\to 1`} />
      <Txt a={c(4, 0.1)} x={100} y={480} size={44} color={P}>Swap:</Txt>
      <Rw a={c(4, 0.3)} x={290} y={465} tex={tx`a+b(${p('-x-1')})+cx+d`} size={60} />
      <Txt a={c(5, 0.1)} x={100} y={590} size={44}>Group:</Txt>
      <Rw a={c(5, 0.3)} x={330} y={575} tex={tx`(c-b)x+(a-b+d)=${p('x')}`} size={60} />
      <Fact a={c(6, 0.3)} x={100} y={705} n="3" color={P} tex={tx`c-b=1`} />
      <Fact a={c(6, 0.6)} x={700} y={705} n="4" color={P} tex={tx`a-b+d=0`} />
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const struck = ease(f, c(1, 0.45), 8);
  const row2 = struck < 0.5 ? tx`a-b+(b+1)=0` : tx`a\,\cancel{-b}\,\cancel{+b}+1=0`;
  return (
    <>
      <Fact a={0} x={60} y={130} n="1" color={G} tex={tx`c=a`} size={46} />
      <Fact a={0} x={430} y={130} n="2" color={G} tex={tx`d=b+1`} size={46} ring={c(0, 0.5)} />
      <Fact a={0} x={850} y={130} n="3" color={P} tex={tx`c-b=1`} size={46} />
      <Fact a={0} x={1250} y={130} n="4" color={P} tex={tx`a-b+d=0`} size={46} ring={c(0, 0.5)} />
      <Txt a={c(0, 0.2)} x={1050} y={225} size={40} color={C.muted}>4 facts, 4 unknowns</Txt>
      <Rw a={c(1, 0.12)} x={100} y={300} tex={row2} size={58} />
      <Rw a={c(1, 0.62)} x={760} y={300} tex={tx`\Rightarrow\ \boxed{a=-1}`} size={58} color={OK} />
      <Rw a={c(2, 0.12)} x={100} y={420} tex={tx`c=a=-1`} size={58} />
      <Rw a={c(2, 0.42)} x={560} y={420} tex={tx`b=-2`} size={58} />
      <Rw a={c(2, 0.75)} x={960} y={420} tex={tx`d=b+1=-1`} size={58} />
      <Rw a={c(3, 0.2)} x={100} y={540} tex={tx`R=-x^3-2x^2-x-1`} size={64} />
      <Rw a={c(4, 0.15)} x={100} y={660} tex={tx`R(2)=-8-8-2-1=`} size={62} />
      <Show a={c(5, 0.1)} x={1020} y={630}>
        <span style={{ color: OK, fontSize: 100, fontWeight: 900, transform: `scale(${0.6 + 0.4 * pop(f, c(5, 0.1))})`, display: 'inline-block' }}>
          <Tex tex={tx`-19`} size={100} color={OK} />
        </span>
      </Show>
      <Show a={c(5, 0.3)} x={1400} y={650}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: C.card, border: `4px solid ${OK}`, borderRadius: 22, padding: '8px 26px', fontSize: 52, fontWeight: 900 }}>
          <span style={{ color: C.muted, fontSize: 38 }}>B</span>
          <Tex tex="-19" size={52} />
          <Mk ok size={50} />
        </span>
      </Show>
      <Sequence from={c(5, 0.82)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {/* stage A: lines 1-4 */}
      <Tag a={0} b={c(4, 0)} x={100} y={140} w={780} color={G} tex={T1} size={50} glow={[c(0, 0.3), c(0, 0.9)]} />
      <Txt a={c(0, 0.4)} b={c(4, 0)} x={930} y={158} size={42} color={G}>make clue 1 come true automatically</Txt>
      <Rw a={c(1, 0.45)} b={c(4, 0)} x={100} y={270} tex={tx`R-1=(${g('x^2+1')})(mx+n)`} size={60} />
      <Txt a={c(1, 0.7)} b={c(4, 0)} x={1130} y={280} size={42}>degree 3 − 2 = 1: a line <Tex tex="mx+n" size={46} /></Txt>
      <Rw a={c(2, 0.3)} b={c(4, 0)} x={100} y={390} tex={tx`R=1+(${g('x^2+1')})(mx+n)`} size={62} />
      <Rw a={c(3, 0.2)} b={c(4, 0)} x={100} y={520} tex={tx`x^2+1=(${p('x^2+x+1')})-x`} size={58} />
      <Chip a={c(3, 0.7)} b={c(4, 0)} x={1130} y={510} color={P} tex={tx`x^2+1\to -x`} />
      {/* stage B: lines 5-8 (R recalled on top) */}
      <Rw a={c(4, 0.05)} b={c(8, 0)} x={100} y={140} tex={tx`R=1+(${g('x^2+1')})(mx+n)`} size={56} />
      <Chip a={c(4, 0.1)} b={c(8, 0)} x={1150} y={130} color={P} tex={tx`x^2+1\to -x`} size={46} />
      <Rw a={c(4, 0.35)} b={c(8, 0)} x={100} y={260} tex={tx`R=1-x(mx+n)=1-mx^2-nx`} size={60} />
      <Rw a={c(5, 0.5)} b={c(8, 0)} x={200} y={370} tex={tx`=1+mx+m-nx`} size={60} />
      <Chip a={c(5, 0.3)} b={c(8, 0)} x={1000} y={362} color={P} tex={tx`x^2\to -x-1`} size={46} />
      <Rw a={c(6, 0.3)} b={c(8, 0)} x={200} y={480} tex={tx`=(1+m)+(m-n)x=${p('x')}`} size={60} />
      <Fact a={c(7, 0.25)} b={c(8, 0)} x={100} y={620} n="" color={P} tex={tx`1+m=0\Rightarrow m=-1`} />
      <Fact a={c(7, 0.6)} b={c(8, 0)} x={940} y={620} n="" color={P} tex={tx`m-n=1\Rightarrow n=-2`} />
      {/* stage C: lines 9-10 */}
      <Rw a={c(8, 0.1)} x={100} y={240} tex={tx`x=2:\quad x^2+1=5,\quad mx+n=-4`} size={60} />
      <Rw a={c(8, 0.5)} x={100} y={380} tex={tx`R(2)=1+5\cdot(-4)=-19`} size={66} color={OK} />
      <Show a={c(9, 0.45)} x={960} y={580} w={1500} center>
        <span style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 42, fontWeight: 900 }}>
          A remainder is a plain number: 2 unknowns, not 4
        </span>
      </Show>
    </>
  );
};

const TestChip: React.FC<{ a: number; x: number; y: number; w: number; letter: string; tex: string; ok: boolean; hot?: boolean }> = ({ a, x, y, w, letter, tex, ok, hot }) => {
  const f = useCurrentFrame();
  const up = fadeUp(f, a, 10);
  if (f < a - 1) return null;
  const color = ok ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: ok ? C.card : `${RED}18`, border: `4px solid ${color}`, borderRadius: 20, padding: '4px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', boxShadow: hot ? `0 0 28px ${OK}` : undefined, ...up }}>
      <span style={{ fontSize: 34, fontWeight: 900, color: C.muted }}>{letter}</span>
      <Tex tex={tex} size={48} />
      <Mk ok={ok} size={40} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const e3 = c(2, 0);
  return (
    <>
      {/* L1-L2 : choice E */}
      <Show a={c(0, 0.05)} b={e3} x={110} y={135}>
        <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '6px 26px', fontSize: 46, fontWeight: 900 }}>E &nbsp;<Tex tex="21" size={46} />: the sign trap</span>
      </Show>
      <Rw a={c(0, 0.25)} b={e3} x={110} y={235} tex={tx`x^2+1\to ${r('+x')}`} size={58} />
      <Show a={c(0, 0.3)} b={e3} x={680} y={245}><Mk ok={false} size={50} /></Show>
      <Rw a={c(0, 0.6)} b={e3} x={110} y={345} tex={tx`1+x(mx+n)\ \to\ m=1,\ n=2`} size={58} />
      <Rw a={c(1, 0.1)} b={e3} x={110} y={460} tex={tx`R(2)=1+5\cdot(2\cdot 1+2)=1+5\cdot 4=21`} size={58} color={RED} />
      <Rw a={c(1, 0.5)} b={e3} x={110} y={585} tex={tx`x^2+1=(x^2+x+1)\,${g('\\text{MINUS}')}\,x\ \to\ -x`} size={58} />
      {/* L3-L4: the five test (left column) */}
      <Show a={c(2, 0.1)} x={80} y={135}>
        <span style={{ fontSize: 44, fontWeight: 900, color: C.violet }}>Check 1: the five test</span>
      </Show>
      <Rw a={c(2, 0.3)} x={80} y={205} tex={tx`R(2)=1+5\cdot(2m+n)`} size={56} />
      <Txt a={c(2, 0.6)} x={80} y={280} size={44} color={C.ink}><Tex tex="m,\ n" size={48} /> whole here</Txt>
      <TestChip a={c(3, 0.2)} x={80} y={355} w={550} letter="A" tex={tx`-29-1=-30`} ok />
      <TestChip a={c(3, 0.3)} x={80} y={441} w={550} letter="B" tex={tx`-19-1=-20`} ok />
      <TestChip a={c(3, 0.45)} x={80} y={527} w={550} letter="C" tex={tx`-11-1=-12`} ok={false} />
      <TestChip a={c(3, 0.6)} x={80} y={613} w={550} letter="D" tex={tx`5-1=4`} ok={false} />
      <Rw a={c(3, 0.72)} x={650} y={620} tex={tx`5=2^2+1`} size={48} color={RED} />
      <TestChip a={c(3, 0.78)} x={80} y={699} w={550} letter="E" tex={tx`21-1=20`} ok />
      {/* L5-L7: the seven test (right column) */}
      <Show a={c(4, 0.1)} x={1060} y={135}>
        <span style={{ fontSize: 44, fontWeight: 900, color: C.violet }}>Check 2: the seven test</span>
      </Show>
      <Rw a={c(4, 0.25)} x={1060} y={205} tex={tx`R=x+(x^2+x+1)(-x-1)`} size={52} />
      <Rw a={c(4, 0.65)} x={1060} y={285} tex={tx`\text{at }2:\ 2+7\cdot(-3)`} size={54} />
      <Rw a={c(4, 0.8)} x={1060} y={365} tex="2^2+2+1=7" size={48} />
      <TestChip a={c(5, 0.5)} x={1060} y={455} w={600} letter="A" tex={tx`-29-2=-31`} ok={false} />
      <TestChip a={c(6, 0.05)} x={1060} y={541} w={600} letter="E" tex={tx`21-2=19`} ok={false} />
      <TestChip a={c(6, 0.4)} x={1060} y={627} w={780} letter="B" tex={tx`-19-2=-21=7\cdot(-3)`} ok hot />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => <VariantCard x={140} y={170} w={1640} size={56} l2={at(scene, 1, 0.0)} hlMinus={at(scene, 1, 0.2)} />;

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={60} y={150} w={1180} size={42} l2={0} hlMinus={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Rw a={c(0, 0.3)} x={100} y={140} tex={tx`R=1+(x^2+1)(mx+n)`} size={62} />
      <Rw a={c(1, 0.3)} x={100} y={255} tex={tx`x^2+1=(x^2-x+1)\,${g('+x')}`} size={58} />
      <Chip a={c(1, 0.7)} x={1180} y={245} color={G} tex={tx`x^2+1\to +x`} size={50} />
      <Rw a={c(2, 0.25)} x={100} y={370} tex={tx`1+x(mx+n)=1+mx^2+nx`} size={58} />
      <Chip a={c(2, 0.7)} x={1310} y={360} color={P} tex={tx`x^2\to x-1`} size={50} />
      <Rw a={c(3, 0.3)} x={100} y={485} tex={tx`(1-m)+(m+n)x=x`} size={58} />
      <Rw a={c(4, 0.1)} x={100} y={600} tex={tx`m=1,\quad n=0`} size={58} />
      <Rw a={c(4, 0.45)} x={100} y={710} tex={tx`R(2)=1+5\cdot(1\cdot 2+0)=1+5\cdot 2=`} size={58} />
      <Show a={c(5, 0.0)} x={1280} y={680}>
        <span style={{ display: 'inline-block', transform: `scale(${0.6 + 0.4 * pop(f, c(5, 0.0))})` }}>
          <Tex tex="11" size={104} color={OK} />
        </span>
      </Show>
      <Sequence from={c(5, 0.8)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Show a={c(0, 0.2)} x={960} y={190} w={1700} center>
        <div style={{ background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: 48, fontWeight: 800 }}>
          Build the remainder to fit one divisor:
          <div style={{ marginTop: 8 }}><Tex tex={tx`R=1+(${g('x^2+1')})(mx+n)`} size={64} /></div>
        </div>
      </Show>
      <Show a={c(1, 0.2)} x={960} y={440} w={1700} center>
        <div style={{ background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: 48, fontWeight: 800 }}>
          A swap rule for the other divisor pins down the unknowns
        </div>
      </Show>
      <Chip a={c(1, 0.5)} x={690} y={600} color={P} tex={tx`x^2+1\to -x`} size={60} />
      <SignOff start={c(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(),
  'sol1-rule': SolRule,
  'sol1-first': SolFirst,
  'sol1-second': SolSecond,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the locked box with the two clues, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Crack', 'R(2)?']}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, width: '100%' }}>
      <div style={{ border: `7px dashed ${C.muted}`, borderRadius: 34, background: C.card, padding: '14px 30px', display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
        <Lock size={84} />
        <Tex tex={tx`P(x)=\,?`} size={84} />
      </div>
      <div style={{ background: C.card, border: `6px solid ${G}`, borderLeftWidth: 20, borderRadius: 28, padding: '12px 16px', width: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={T1} size={42} />
      </div>
      <div style={{ background: C.card, border: `6px solid ${P}`, borderLeftWidth: 20, borderRadius: 28, padding: '12px 16px', width: 600, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={T2} size={42} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
