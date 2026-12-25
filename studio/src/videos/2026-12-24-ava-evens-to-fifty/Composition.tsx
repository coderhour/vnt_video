import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-ava-evens-to-fifty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = '#0cc281'; // layer 1
const PU = '#7b61ff'; // layer 2
const AMB = '#f5a524'; // layer 3
const PK = '#e0479e'; // layer 4
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const MUT = C.muted;
const LAYER = [G, PU, AMB, PK];
const T = String.raw;

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, t: number) => 1 + 0.2 * Math.max(0, 1 - Math.abs(f - t - 8) / 10);
/** fraction of the way through line i where `w` starts (by character position). */
const wp = (s: Scene, i: number, w: string, off = 0) => {
  const t = s.lines[i].text;
  return Math.min(0.97, Math.max(0, t.indexOf(w)) / Math.max(1, t.length) + off);
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- html pieces ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = PU, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 48, color = INK, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.25, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; center?: boolean; w?: number; still?: boolean }> = ({ x, y, tex, start, end, size = 64, color = INK, box, center, w = 1000, still }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  const inner = (
    <div style={{ display: 'inline-block', whiteSpace: 'nowrap', ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: still ? undefined : `translateY(${(1 - o) * 16}px)` }}>
      {inner}
    </div>
  );
};

/** A row whose last part (`tail`, the result) appears later than the rest, so no number shows before it is spoken. */
const Rev: React.FC<{ x: number; y: number; pre: string; tail: string; color?: string; tTail: number; start: number; end?: number; size?: number; box?: string }> = ({ x, y, pre, tail, color = INK, tTail, start, end, size = 64, box }) => (
  <>
    <TexAt x={x} y={y} tex={`${pre} \\textcolor{transparent}{${tail}}`} start={start} end={end} size={size} box={box} />
    <TexAt x={x} y={y} tex={`${pre} \\color{${color}}{${tail}}`} start={Math.max(tTail, start + 14)} end={end} size={size} box={box} still />
  </>
);

const Ring: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; dashed?: boolean; r?: number }> = ({ x, y, w, h, color, start, end, dashed, r = 16 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: r, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: o, transform: `scale(${1.15 - 0.15 * o})` }} />;
};

/** Answer badge with optional chime frame (place after Confetti). */
const Badge: React.FC<{ x: number; y: number; w?: number; h?: number; fs?: number; text: React.ReactNode; start: number; end?: number }> = ({ x, y, w = 240, h = 240, fs = 120, text, start, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: h / 2, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: fs, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {text}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- number tiles ----------
const PX0 = 60, PP = 72, PW = 66, TH = 76;
const tx = (i: number) => PX0 + i * PP;
const Tiles: React.FC<{ y: number; show: number; end?: number; label: (i: number, f: number) => React.ReactNode; bg?: (i: number, f: number) => string; border?: (i: number, f: number) => string | undefined }> = ({ y, show, end, label, bg, border }) => {
  const f = useCurrentFrame();
  const o = vis(f, show, end);
  if (o <= 0.01) return null;
  return (
    <>
      {range(25).map((i) => (
        <div key={i} style={{ position: 'absolute', left: tx(i), top: y, width: PW, height: TH, boxSizing: 'border-box', borderRadius: 14, background: bg?.(i, f) ?? C.card, border: `4px solid ${border?.(i, f) ?? '#d5d9e6'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: INK, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
          {label(i, f)}
        </div>
      ))}
    </>
  );
};
const Dot: React.FC<{ i: number; y: number; color: string; start: number; end?: number }> = ({ i, y, color, start, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return <div style={{ position: 'absolute', left: tx(i) + PW / 2 - 15, top: y, width: 30, height: 30, borderRadius: 15, background: color, transform: `scale(${s})` }} />;
};

// ---------- question card ----------
const QCard: React.FC<{ scene: Scene; x: number; y: number; w: number; size: number; marks?: boolean }> = ({ scene, x, y, w, size, marks = true }) => {
  const f = useCurrentFrame();
  const M = (on: number, node: React.ReactNode) => (marks ? <Mark on={on}>{node}</Mark> : <>{node}</>);
  const tex = (s: string) => <Tex tex={s} size={size * 1.1} />;
  return (
    <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.6, padding: '16px 30px 26px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>AMC 8-style</div>
      <div>Ava multiplies all the even numbers from 2 to 50:</div>
      <div style={{ textAlign: 'center', opacity: marks ? vis(f, at(scene, 1, 0.6)) : 1 }}>{tex(T`2 \times 4 \times 6 \times \cdots \times 50`)}</div>
      <div>
        What is the {M(at(scene, 2, 0.3), 'largest')} whole number {tex('k')} such that {M(at(scene, 2, 0.6), tex('3^k'))} divides her product?
      </div>
    </Card>
  );
};
const CH = ['8', '10', '12', '16', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: number; pulseAt?: (i: number) => number }> = ({ x, y, size, start, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        const fu = fadeUp(f, start + i * 2, 10);
        return (
          <div key={i} style={{ ...fu, background: C.card, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 12, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fu.transform} scale(${s})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const three = (c: string) => T`\textcolor{${c}}{3}`;
const EVENS = range(25).map((i) => 2 * i + 2);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const peek = ease(f, 14, 14);
  return (
    <Bg>
      <div style={{ position: 'absolute', left: tx(11) + PW + 3 - 65, top: 395 - 175 * peek, width: 130, height: 130, borderRadius: 65, background: PU, color: '#fff', fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin(f / 9) * 5}deg)` }}>3</div>
      <Tiles y={330} show={0} label={(i) => EVENS[i]} />
      <Txt x={960} y={560} w={1800} size={72} align="center" color={INK} start={a(0, 0.5)}>Every number is even. Where is a 3?</Txt>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string) => a(i, wp(scene, i, word));
  return (
    <Bg>
      <QCard scene={scene} x={60} y={135} w={1800} size={50} />
      <ChoiceRow x={60} y={620} size={64} start={0} pulseAt={(i) => w(3, ['eight', 'ten', 'twelve', 'sixteen', 'twenty-five'][i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <TexAt x={960} y={150} center w={1500} tex={T`3^k = \underbrace{3 \times 3 \times \cdots \times 3}_{k\ \text{threes}}`} start={a(0, 0.12)} size={78} />
      <Tag x={460} y={400} start={a(1, 0.3)} color={G} size={50}>k = how many 3s hide inside (repeats count)</Tag>
      <TexAt x={960} y={500} center w={1300} tex={T`45 = ${three(G)} \times ${three(G)} \times 5`} start={a(2, 0.1)} size={96} />
      <Tag x={760} y={650} start={a(2, 0.62)} color={G} size={52}>two 3s</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard scene={scene} x={60} y={135} w={1180} size={40} marks={false} />
    <ChoiceRow x={60} y={650} size={46} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1-split ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const lift = a(0, wp(scene, 0, 'pull a two'));
  const li = (i: number) => lift + i * 2;
  const g3 = a(2, 0);
  const dim = 1 - 0.7 * ease(f, a(3, 0.05), 14);
  const rows = [T`2 = 2 \times 1`, T`4 = 2 \times 2`, T`6 = 2 \times 3`, T`50 = 2 \times 25`];
  const rw = ['Two is two', 'Four is two', 'Six is two', 'Up to fifty'];
  return (
    <Bg>
      <Tiles y={200} show={0} label={(i, ff) => (ff >= li(i) + 10 ? i + 1 : EVENS[i])} />
      {range(25).map((i) => {
        const o = ease(f, li(i), 10);
        if (o <= 0.01) return null;
        return <div key={i} style={{ position: 'absolute', left: tx(i), top: 200 - 8 - 66 * o, width: PW, height: 56, borderRadius: 28, background: G, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * dim }}>2</div>;
      })}
      {rows.map((r, k) => (
        <TexAt key={k} x={160} y={330 + k * 95} tex={r} start={a(1, wp(scene, 1, rw[k]))} end={g3} size={64} />
      ))}
      <Card x={160} y={480} w={420} start={g3} color={G} style={{ opacity: vis(f, g3) * dim, textAlign: 'center', padding: '10px 20px' }}>
        <span style={{ fontSize: 60, fontWeight: 900, color: G }}>25 twos</span>
      </Card>
      <TexAt x={640} y={485} tex={T`\times\ 1 \times 2 \times 3 \times \cdots \times 25`} start={a(2, 0.35)} size={64} />
      <Tag x={160} y={640} start={a(3, 0.05)} color={MUT} size={48}>twos hide no 3s</Tag>
      <Tag x={640} y={640} start={a(3, wp(scene, 3, 'So we only'))} color={G} size={48}>count the 3s in 1 to 25</Tag>
    </Bg>
  );
};

// ---------- sol1-count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m3 = [3, 6, 9, 12, 15, 18, 21, 24];
  const e = a(3, 0);
  const t8 = a(0, wp(scene, 0, 'So there'));
  const t24 = a(0, wp(scene, 0, 'which is'));
  const tail = a(4, 0.05);
  return (
    <Bg>
      <Tiles y={190} show={0} label={(i) => i + 1} bg={(i) => (m3.includes(i + 1) && f >= a(0, 0.1 + (i + 1) / 3 * 0.05) ? '#dff7ec' : C.card)} />
      {m3.map((n, k) => <Dot key={n} i={n - 1} y={282} color={G} start={a(0, 0.1 + (k + 1) * 0.05)} />)}
      {[9, 18].map((n, k) => <Dot key={n} i={n - 1} y={320} color={PU} start={a(1, 0.4 + k * 0.25)} />)}
      <TexAt x={160} y={420} tex={T`24 = 3 \times 8`} start={t24} end={e} size={72} />
      <Txt x={760} y={405} w={200} size={110} color={G} start={t8} end={e}>8</Txt>
      <Txt x={960} y={405} w={300} size={110} color={PU} start={a(1, wp(scene, 1, "That's two"))} end={e}>+ 2</Txt>
      <TexAt x={160} y={570} tex={T`9 = ${three(PU)} \times ${three(PU)}`} start={a(1, 0.1)} end={e} size={64} />
      <TexAt x={700} y={570} tex={T`18 = 2 \times ${three(PU)} \times ${three(PU)}`} start={a(1, wp(scene, 1, 'and so does'))} end={e} size={64} />
      <TexAt x={160} y={690} tex={T`27 = 3 \times 3 \times 3 > 25`} start={a(2, 0.15)} end={e} size={64} />
      <TexAt x={960} y={450} center w={1500} tex={T`8 + 2 = \color{${PU}}{?}`} start={a(3, 0.1)} end={tail} size={150} />
      <Confetti x={960} y={520} start={tail} seed={11} />
      <Badge x={960} y={520} w={340} h={240} fs={150} text="10" start={tail} />
      <Tag x={785} y={700} start={a(4, 0.5)} color={OK} size={56}>Choice B ✓</Tag>
      <Chime at={a(4, 0.8)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t3 = a(2, 0.45);
  const SIX = ['Six', 'twelve', 'eighteen', 'twenty-four', 'thirty,', 'thirty-six', 'forty-two', 'forty-eight'];
  const t = (k: number) => a(1, wp(scene, 1, SIX[k]));
  const six = (i: number) => EVENS[i] % 6 === 0;
  return (
    <Bg>
      <Tiles y={170} show={0} label={(i) => EVENS[i]} bg={(i) => (six(i) && f >= t(EVENS[i] / 6 - 1) ? '#dff7ec' : C.card)} />
      {EVENS.map((n, i) => (six(i) ? <Dot key={n} i={i} y={258} color={G} start={t(n / 6 - 1)} /> : null))}
      {[18, 36].map((n, k) => <Dot key={n} i={n / 2 - 1} y={296} color={PU} start={t3 + k * 12} />)}
      <Txt x={960} y={360} w={1800} size={56} align="center" start={a(0, 0.3)} end={a(1, 0)}>even multiples of 3 = multiples of 6</Txt>
      {SIX.map((w, k) => <TexAt key={w} x={k ? 128 + k * 135 : 160} y={340} tex={`${6 * k + 6}${k < 7 ? ',' : ''}`} start={t(k)} size={64} />)}
      <Txt x={1300} y={350} w={500} size={64} color={G} start={a(1, wp(scene, 1, "That's eight"))}>8 numbers</Txt>
      <TexAt x={160} y={440} tex={T`18,\ 36`} start={a(2, 0.1)} size={64} />
      <Txt x={500} y={450} w={900} size={60} color={PU} start={a(2, wp(scene, 2, 'so two extra'))}>multiples of 18: 2 extra 3s</Txt>
      <TexAt x={160} y={540} tex={T`27 \times 2 = 54 > 50`} start={a(3, 0.1)} size={64} />
      <Txt x={820} y={545} w={300} size={64} color={RED} start={a(3, 0.6)}>too big ✗</Txt>
      <TexAt x={960} y={625} center w={1100} tex={T`8 + 2 = 10`} start={a(4, 0.1)} size={90} color={OK} />
      <Tag x={1240} y={645} start={a(5, 0.25)} color={PU} size={50}>Short list? Write it out.</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; num: string; start: number; end?: number }> = ({ letter, num, start, end }) => (
  <Card x={60} y={160} w={520} start={start} end={end} color={RED} style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '20px 30px' }}>
    <div style={{ background: RED, color: '#fff', borderRadius: 999, width: 90, height: 90, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    <div style={{ fontSize: 120, fontWeight: 900, color: INK }}>{num}</div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const e = [a(1, 0), a(2, 0), a(4, 0), a(4, 0)];
  return (
    <Bg>
      <TrapCard letter="A" num="8" start={a(0, 0.05)} end={e[0]} />
      <TexAt x={680} y={170} tex={T`18 = 2 \times ${three(RED)} \times ${three(RED)}`} start={a(0, wp(scene, 0, 'It misses'))} end={e[0]} size={72} />
      <TexAt x={680} y={290} tex={T`36 = 2 \times 2 \times ${three(RED)} \times ${three(RED)}`} start={a(0, wp(scene, 0, 'and in thirty'))} end={e[0]} size={72} />
      <Txt x={680} y={420} w={1100} size={52} color={RED} start={a(0, 0.3)} end={e[0]}>each multiple of 3 counted once</Txt>
      <TrapCard letter="C" num="12" start={a(1, 0.05)} end={e[1]} />
      <TexAt x={680} y={190} tex={T`1 \times 3 \times 5 \times \cdots \times 49`} start={a(1, 0.3)} end={e[1]} size={72} />
      <Txt x={680} y={320} w={1100} size={52} color={RED} start={a(1, wp(scene, 1, 'ODD'))} end={e[1]}>the ODD numbers, not Ava's evens</Txt>
      <TrapCard letter="D" num="16" start={a(2, 0.05)} end={e[2]} />
      <TexAt x={680} y={190} tex={T`3,\ 6,\ 9,\ \ldots,\ 48`} start={a(2, 0.3)} end={e[2]} size={72} />
      <Txt x={680} y={320} w={1150} size={52} color={RED} start={a(2, wp(scene, 2, 'odd ones'))} end={e[2]}>all multiples of 3 up to 50, odd ones too</Txt>
      <Txt x={680} y={420} w={1100} size={52} color={RED} start={a(3, 0.1)} end={e[2]}>each one counted just once</Txt>
      <TrapCard letter="E" num="25" start={a(4, 0.05)} />
      <TexAt x={680} y={190} tex={T`2,\ 4,\ 6,\ \ldots,\ 50`} start={a(4, 0.25)} size={72} />
      <Txt x={680} y={320} w={1150} size={52} color={RED} start={a(4, 0.4)}>25 numbers, not 25 threes</Txt>
    </Bg>
  );
};

// ---------- variant / try2 ----------
const VPROD = T`4 \times 8 \times 12 \times \cdots \times 120`;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Card x={160} y={200} w={1600} start={0} color={PU} style={{ textAlign: 'center', padding: '36px 30px' }}>
        <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 800, marginBottom: 14 }}>Your turn</div>
        <div style={{ opacity: vis(f, a(0, 0.3)) }}>
          <Tex tex={VPROD} size={84} />
        </div>
      </Card>
      <Txt x={960} y={500} w={1600} size={72} align="center" color={INK} start={a(1, 0.1)}>
        How many factors of <span style={{ color: PU, fontSize: 130 }}>3</span>?
      </Txt>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={60} y={200} w={1300} start={0} color={PU} style={{ textAlign: 'center', padding: '36px 30px' }}>
      <Tex tex={VPROD} size={60} />
      <div style={{ fontSize: 60, fontWeight: 800, marginTop: 20 }}>How many factors of <span style={{ color: PU, fontSize: 80 }}>3</span>?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tEnd = a(4, 0.8);
  return (
    <Bg>
      <TexAt x={160} y={110} tex={T`120 = 4 \times 30`} start={a(0, wp(scene, 0, 'One hundred'))} size={72} />
      <div style={{ position: 'absolute', left: 700, top: 112, width: 70, height: 70, borderRadius: 35, background: PU, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: vis(f, a(0, 0.2)) * (1 - ease(f, a(0, 0.6), 10)), transform: `translateY(${-ease(f, a(0, 0.35), 14) * 18}px)` }}>4</div>
      <TexAt x={160} y={230} tex={T`1 \times 2 \times 3 \times \cdots \times 30`} start={a(0, wp(scene, 0, 'so that leaves'))} size={72} />
      <TexAt x={160} y={350} tex={T`3,\ 6,\ 9,\ \ldots,\ 30`} start={a(1, 0.3)} size={64} />
      <Txt x={760} y={360} w={700} size={60} color={G} start={a(1, wp(scene, 1, 'there are ten'))}>10 multiples of 3</Txt>
      <TexAt x={160} y={450} tex={T`9,\ 18,\ 27`} start={a(2, 0.1)} size={64} />
      <Txt x={560} y={460} w={700} size={60} color={PU} start={a(2, wp(scene, 2, "That's three"))}>+ 3 more 3s</Txt>
      <TexAt x={160} y={550} tex={T`27 = 3 \times 3 \times 3`} start={a(3, 0.1)} size={64} />
      <Txt x={760} y={560} w={600} size={60} color={AMB} start={a(3, 0.15)}>+ 1 more</Txt>
      <TexAt x={160} y={660} tex={T`10 + 3 + 1 = \color{${PU}}{?}`} start={a(3, wp(scene, 3, 'Ten plus'))} end={a(4, 0.1)} size={84} />
      <Confetti x={1500} y={400} start={a(4, 0.1)} seed={31} />
      <Badge x={1500} y={400} w={360} h={240} fs={140} text="14" start={a(4, 0.1)} />
      <Chime at={tEnd} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const e = a(2, 0.05);
  return (
    <Bg>
      <Card x={160} y={160} w={1600} start={a(0, 0.1)} end={e} color={G} style={{ fontSize: 54, fontWeight: 800 }}>
        Pull out what every number <span style={{ color: G }}>shares</span>: a smaller list is left
      </Card>
      <Card x={160} y={370} w={1600} start={a(1, 0.1)} end={e} color={AMB} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.45 }}>
        <div><span style={{ color: G }}>multiples of 3</span> → +1</div>
        <div><span style={{ color: PU }}>of 9</span> → +1 more</div>
        <div><span style={{ color: AMB }}>of 27</span> → +1 more, and so on…</div>
      </Card>
      <SignOff start={e} text="Catch you at the next puzzle!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': Split,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: evens only, a shy 3 ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Evens', <span key="a" style={{ color: RED }}>Only!</span>]}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <circle cx={350} cy={150} r={90} fill={PU} />
      <text x={350} y={190} fontSize={120} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="Nunito, sans-serif">3?</text>
      {[['2', 10], ['4', 145], ['6', 280], ['…', 415], ['50', 550]].map(([t, x]) => (
        <g key={t as string}>
          <rect x={x as number} y={280} width={125} height={180} rx={24} fill="#fff" stroke={G} strokeWidth={8} />
          <text x={(x as number) + 62} y={400} fontSize={t === '50' ? 90 : 110} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="Nunito, sans-serif">{t}</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
