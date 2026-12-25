import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bottoms-that-are-sums';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary;
const V = C.violet;
const R = C.red;
const GS = 'rgba(12,194,129,0.15)';
const VS = 'rgba(123,97,255,0.15)';
const GOLD = '#f5b50a';
const col = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const sub = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));

// ---------- small building blocks ----------

/** Absolutely placed KaTeX that fades in at `at` (scene frame) and optionally out at `out`. */
const Tx: React.FC<{ x: number; y: number; tex: string; at: number; out?: number; size?: number; color?: string; center?: boolean; dy?: number; w?: number }> = ({
  x, y, tex, at: a, out, size = 56, color, center, dy = 0,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, a, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Maths that changes step by step: shows the latest item whose start frame has passed. */
const Swap: React.FC<{ x: number; y: number; items: [number, string, string?][]; size?: number }> = ({ x, y, items, size = 56 }) => {
  const f = useCurrentFrame();
  let cur = -1;
  items.forEach((it, i) => { if (f >= it[0]) cur = i; });
  if (cur < 0) return null;
  const [a, tex, color] = items[cur];
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, a, 8) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Text note / tag that fades up. */
const Note: React.FC<{ x: number; y: number; at: number; out?: number; size?: number; color?: string; children: React.ReactNode; center?: boolean; weight?: number }> = ({
  x, y, at: a, out, size = 40, color = C.muted, children, center, weight = 800,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ color: string; bg: string; children: React.ReactNode; o?: number }> = ({ color, bg, children, o = 1 }) => (
  <div style={{ border: `5px solid ${color}`, background: bg, borderRadius: 16, padding: '6px 22px', opacity: o, display: 'inline-flex', alignItems: 'center' }}>{children}</div>
);

const Slot: React.FC<{ x: number; y: number; at: number; out?: number; children: React.ReactNode; gap?: number }> = ({ x, y, at: a, out, children, gap = 14 }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>{children}</div>;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const GreenCheck: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at: a, size = 64 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10);
  if (p <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: p }}>
      <circle cx={27} cy={27} r={27} fill={G} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};


const T = String.raw;
const cancel = (on: boolean, x: string) => (on ? col(R, T`\cancel{${x}}`) : x);

// ---------- question card ----------
const PROMPT = (h: boolean[]) => {
  const g = (i: number, s: string) => (h[i] ? col(G, s) : s);
  return [
    T`\dfrac{1}{${g(0, '1+2')}}+\dfrac{1}{${g(1, '1+2+3')}}+\dfrac{1}{${g(2, '1+2+3+4')}}+\cdots+\dfrac{1}{${g(3, '1+2+\\cdots+20')}}=\,?`,
  ];
};
const CH_TEX = [T`\dfrac{10}{21}`, T`\dfrac{19}{21}`, T`\dfrac{19}{20}`, T`\dfrac{20}{21}`, T`\dfrac{40}{21}`];
const CH_X = (i: number) => 125 + i * 350;

const QPrompt: React.FC<{ start: number; h?: boolean[] }> = ({ start, h = [false, false, false, false] }) => {
  const f = useCurrentFrame();
  const rows = PROMPT(h);
  return (
    <div style={{ position: 'absolute', left: 120, top: 125, width: 1680, height: 170, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 14) }}>
      {rows.map((r, i) => <Tex key={i} tex={r} size={48} />)}
    </div>
  );
};

const QChoices: React.FC<{ y: number; start: number; pul?: number[] }> = ({ y, start, pul = [0, 0, 0, 0, 0] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH_TEX.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: CH_X(i), top: y, width: 330, height: 140, boxSizing: 'border-box', background: C.card, borderRadius: 18, border: `4px solid ${pul[i] > 0 ? V : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...fadeUp(f, start + i * 3, 12), transform: `translateY(${(1 - ease(f, start + i * 3, 12)) * 24}px) scale(${1 + 0.07 * pul[i]})` }}>
          <span style={{ color: C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={50} />
        </div>
      ))}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const p = pulse(f, at(s, 0, 0.35), at(s, 0, 0.8));
  return (
    <>
      <QPrompt start={0} h={[p > 0.2, p > 0.2, p > 0.2, p > 0.2]} />
      <Note x={960} y={470} at={at(s, 0, 0.3)} size={56} color={G} center weight={900}>every bottom is its own sum</Note>
      <div style={{ position: 'absolute', left: 1450, top: 440, width: 110, height: 110, borderRadius: '50%', background: V, color: '#fff', fontSize: 78, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(s, 0, 0.6), 10), transform: `scale(${0.5 + 0.5 * ease(f, at(s, 0, 0.6), 12)})` }}>?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const h = [f >= at(s, 2, 0), f >= at(s, 2, 0.35), f >= at(s, 2, 0.68), f >= at(s, 3, 0.5)];
  const win = (line: number, a: number, b: number) => pulse(f, at(s, line, a), at(s, line, b));
  const pul = [win(4, 0, 0.33), win(4, 0.33, 0.66), win(4, 0.66, 1), win(5, 0, 0.5), win(5, 0.5, 1)];
  return (
    <>
      <QPrompt start={-30} h={h} />
      <QChoices y={415} start={10} pul={pul} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  const pill = (bg: string): React.CSSProperties => ({ background: bg, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 44, fontWeight: 900 });
  return (
    <>
      <QPrompt start={-30} />
      <QChoices y={415} start={-30} />
      <Slot x={150} y={590} at={c(0, 0.0)}><div style={pill(G)}>first bottom stops at 2</div></Slot>
      <Slot x={800} y={590} at={c(0, 0.4)}><div style={pill(V)}>last bottom stops at 20</div></Slot>
      <Slot x={1500} y={590} at={c(0, 0.75)}><div style={pill(C.ink)}>19 fractions</div></Slot>
      <Slot x={300} y={690} at={c(1, 0.45)}>
        <div style={{ border: `5px dashed ${R}`, borderRadius: 18, padding: '4px 26px' }}><Tex tex={col(R, T`\cancel{\dfrac{1}{1}}`)} size={50} /></div>
        <span style={{ fontSize: 46, fontWeight: 900, color: R }}>not in the list</span>
      </Slot>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  if (variant) {
    return (
      <>
        <VariantCard stage={2} start={0} />
        <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '960px 640px' }}>
          <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
        </div>
      </>
    );
  }
  return (
    <>
      <QPrompt start={0} />
      <QChoices y={690} start={0} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '960px 490px' }}>
        <Countdown scene={scene} seconds={5} x={960} y={490} tick={TICK} />
      </div>
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

// ----- Solution 1: watch the total -----
const Sol1: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const O = c(6, 0);
  const sums = [T`1+2=3`, T`3+3=6`, T`6+4=10`, T`10+5=15`];
  const ts = [0.08, 0.38, 0.62, 0.82];
  const pat = [T`\dfrac{1}{3}`, T`\dfrac{2}{4}`, T`\dfrac{3}{5}`, T`\dfrac{4}{6}`];
  const px = [200, 580, 960, 1340];
  const gapC = [455, 835, 1215];
  return (
    <>
      {sums.map((t, i) => (
        <Slot key={i} x={130 + i * 430} y={130} at={c(0, ts[i])} out={O}><Boxed color={V} bg={VS}><Tex tex={t} size={56} /></Boxed></Slot>
      ))}
      {f < O && <Swap x={130} y={265} items={[
        [c(1, 0.3), T`\dfrac{1}{3}`],
        [c(1, 0.45), T`\dfrac{1}{3}+\dfrac{1}{6}`],
        [c(1, 0.6), T`\dfrac{1}{3}+\dfrac{1}{6}+\dfrac{1}{10}`],
        [c(1, 0.75), T`\dfrac{1}{3}+\dfrac{1}{6}+\dfrac{1}{10}+\dfrac{1}{15}`],
        [c(1, 0.9), T`\dfrac{1}{3}+\dfrac{1}{6}+\dfrac{1}{10}+\dfrac{1}{15}+\cdots`],
      ]} size={52} />}
      <Tx x={130} y={395} tex={T`\dfrac{1}{3}+\dfrac{1}{6}=\dfrac{3}{6}=${col(G, T`\dfrac{1}{2}`)}`} at={c(2, 0.15)} out={O} size={48} />
      <Tx x={130} y={535} tex={T`\dfrac{1}{2}+\dfrac{1}{10}=\dfrac{6}{10}=${col(G, T`\dfrac{3}{5}`)}`} at={c(3, 0.15)} out={O} size={48} />
      <Tx x={130} y={675} tex={T`\dfrac{3}{5}+\dfrac{1}{15}=\dfrac{10}{15}=${col(G, T`\dfrac{2}{3}`)}`} at={c(4, 0.15)} out={O} size={48} />
      <Tx x={1000} y={385} tex={col(V, T`\dfrac{1}{2}=\dfrac{2}{4}`)} at={c(5, 0.2)} out={O} size={56} />
      <Tx x={1000} y={675} tex={col(V, T`\dfrac{2}{3}=\dfrac{4}{6}`)} at={c(5, 0.6)} out={O} size={56} />
      {pat.map((t, i) => (
        <Slot key={i} x={px[i]} y={250} at={c(6, 0.05 + i * 0.2)}><Boxed color={G} bg={GS}><Tex tex={t} size={64} /></Boxed></Slot>
      ))}
      {gapC.map((x, i) => (
        <React.Fragment key={i}>
          <Note x={x} y={150} at={c(6, 0.4 + i * 0.22)} size={44} color={G} center weight={900}>+1</Note>
          <Note x={x} y={410} at={c(6, 0.5 + i * 0.22)} size={44} color={V} center weight={900}>+1</Note>
        </React.Fragment>
      ))}
      <Note x={1396} y={175} at={c(7, 0.0)} size={44} color={C.ink} center weight={900}>stop at 5</Note>
      <Tx x={1396} y={485} center tex={T`\dfrac{${col(G, '5-1')}}{${col(V, '5+1')}}`} at={c(7, 0.3)} size={60} />
      <Slot x={520} y={620} at={c(8, 0.0)} out={c(9, 0)}>
        <span style={{ fontSize: 56, fontWeight: 900, color: C.ink }}>stop at 20 →</span>
        <div style={{ width: 110, height: 110, borderRadius: '50%', background: V, color: '#fff', fontSize: 78, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </Slot>
      <Slot x={520} y={590} at={c(9, 0.0)}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: G, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>B</div>
        <Boxed color={G} bg={GS}><Tex tex={T`\dfrac{19}{21}`} size={64} /></Boxed>
      </Slot>
      <GreenCheck x={770} y={625} at={c(9, 0.5)} />
      <Chime at={c(9, 0.9)} />
      <Slot x={1250} y={690} at={c(10, 0.35)}>
        <div style={{ background: '#fff3b0', borderRadius: 14, padding: '14px 36px', fontSize: 66, fontWeight: 900, color: C.ink, transform: 'rotate(-3deg)', boxShadow: '0 8px 20px rgba(30,40,80,0.16)' }}>why?</div>
      </Slot>
    </>
  );
};

// ----- Solution 2: split and cancel -----
const Sol2: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  const O4 = c(4, 0);
  const O5 = c(5, 0);
  const half = T`\dfrac{1}{2}`, third = T`\dfrac{1}{3}`, fourth = T`\dfrac{1}{4}`, fifth = T`\dfrac{1}{5}`;
  const ch = (k3: boolean, k4: boolean, k20: boolean, tail: boolean, hi: boolean) =>
    T`2\left(${hi ? col(G, half) : half}-${cancel(k3, third)}+${cancel(k3, third)}-${cancel(k4, fourth)}+${cancel(k4, fourth)}-${fifth}+\cdots${
      tail ? T`-${cancel(k20, T`\dfrac{1}{20}`)}+${cancel(k20, T`\dfrac{1}{20}`)}-${hi ? col(V, T`\dfrac{1}{21}`) : T`\dfrac{1}{21}`}` : ''
    }\right)`;
  return (
    <>
      <Tx x={150} y={135} tex={T`1\quad2\quad3\quad4`} at={c(0, 0.25)} out={O4} size={64} />
      <Tx x={150} y={215} tex={T`4\quad3\quad2\quad1`} at={c(0, 0.65)} out={O4} size={64} />
      <Note x={620} y={150} at={c(0, 0.3)} out={O4} size={40}>forward</Note>
      <Note x={620} y={235} at={c(0, 0.7)} out={O4} size={40}>backward</Note>
      <Tx x={150} y={295} tex={col(G, T`5\quad5\quad5\quad5`)} at={c(1, 0.2)} out={O4} size={64} />
      <Tx x={950} y={135} tex={T`2\times(1+2+3+4)=4\times5`} at={c(1, 0.55)} out={O4} size={54} />
      <Tx x={950} y={230} tex={T`1+2+3+4=\dfrac{4\times5}{2}`} at={c(2, 0.0)} out={O4} size={54} />
      <Tx x={150} y={410} tex={T`\dfrac{1}{1+2+3+4}=\dfrac{2}{4\times5}`} at={c(2, 0.5)} out={O4} size={52} />
      <Tx x={950} y={410} tex={T`\dfrac{1}{4}-\dfrac{1}{5}=\dfrac{1}{4\times5}`} at={c(3, 0.1)} out={O4} size={52} />
      <Slot x={150} y={600} at={c(3, 0.55)} out={O4}>
        <Boxed color={G} bg={GS}><Tex tex={T`\dfrac{1}{1+2+3+4}=2\left(\dfrac{1}{4}-\dfrac{1}{5}\right)`} size={56} /></Boxed>
      </Slot>
      <Tx x={130} y={130} tex={T`\dfrac{1}{1+2}=2\left(\dfrac{1}{2}-\dfrac{1}{3}\right)`} at={c(4, 0.35)} out={O5} size={56} />
      <Tx x={130} y={300} tex={T`\dfrac{1}{1+2+3}=2\left(\dfrac{1}{3}-\dfrac{1}{4}\right)`} at={c(4, 0.7)} out={O5} size={56} />
      <Swap x={130} y={150} size={52} items={[
        [c(5, 0.05), ch(false, false, false, false, false)],
        [c(5, 0.4), ch(true, false, false, false, false)],
        [c(5, 0.7), ch(true, true, false, false, false)],
        [c(6, 0.0), ch(true, true, false, true, false)],
        [c(6, 0.45), ch(true, true, true, true, false)],
        [c(6, 0.7), ch(true, true, true, true, true)],
      ]} />
      <Swap x={130} y={300} size={56} items={[
        [c(6, 0.8), T`=2\left(\dfrac{1}{2}-\dfrac{1}{21}\right)`],
        [c(7, 0.1), T`=2\cdot\dfrac{1}{2}-2\cdot\dfrac{1}{21}`],
        [c(7, 0.65), T`=1-\dfrac{2}{21}`],
      ]} />
      <Slot x={130} y={470} at={c(8, 0.4)}><Boxed color={G} bg={GS}><Tex tex={T`=\dfrac{19}{21}`} size={64} /></Boxed></Slot>
      <Note x={560} y={510} at={c(8, 0.6)} size={52} color={G} weight={900}>same answer!</Note>
      <Chime at={c(8, 0.92)} />
      <Slot x={130} y={700} at={c(9, 0.3)}>
        <div style={{ background: V, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 42, fontWeight: 900 }}>when to use it: to be sure a pattern holds</div>
      </Slot>
    </>
  );
};

// ----- traps -----
const TrapCard: React.FC<{ x: number; y: number; letter: string; at: number; children: React.ReactNode; head: string }> = ({ x, y, letter, at: a, children, head }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 350, borderRadius: 22, background: C.card, border: `4px solid ${R}`, boxShadow: '0 8px 22px rgba(239,67,67,0.14)', opacity: o, transform: `translateY(${(1 - o) * 26}px)` }}>
      <div style={{ position: 'absolute', left: 18, top: 24, width: 58, height: 58, borderRadius: '50%', background: R, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 96, top: 14 }}><Tex tex={head} size={52} /></div>
      {children}
    </div>
  );
};
const Rel: React.FC<{ x: number; y: number; at: number; children: React.ReactNode }> = ({ x, y, at: a, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, display: 'flex', alignItems: 'center', gap: 14, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};
const why = (t: string) => <span style={{ fontSize: 40, fontWeight: 800, color: R }}>{t}</span>;

const Traps: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  const X0 = 80, X1 = 1000, Y0 = 115, Y1 = 475;
  return (
    <>
      <TrapCard x={X0} y={Y0} letter="E" at={c(0)} head={T`40/21`}>
        <Rel x={290} y={6} at={c(0, 0.2)}><Tex tex={col(R, T`\dfrac{1}{1}`) + T`+\dfrac{1}{1+2}+\cdots`} size={50} /></Rel>
        <Rel x={20} y={150} at={c(0, 0.55)}><Tex tex={T`1+\dfrac{19}{21}=\dfrac{40}{21}`} size={50} /></Rel>
        <Rel x={20} y={282} at={c(0, 0.8)}>{why('one whole too much')}</Rel>
      </TrapCard>
      <TrapCard x={X1} y={Y0} letter="D" at={c(1)} head={T`20/21`}>
        <Rel x={290} y={6} at={c(1, 0.25)}><Tex tex={T`2\cdot\dfrac{1}{2}-\dfrac{1}{21}`} size={50} /></Rel>
        <Rel x={20} y={150} at={c(1, 0.55)}><Tex tex={T`=1-\dfrac{1}{21}=\dfrac{20}{21}`} size={50} /></Rel>
        <Rel x={20} y={282} at={c(1, 0.78)}>{why('only the front piece doubled')}</Rel>
      </TrapCard>
      <TrapCard x={X0} y={Y1} letter="C" at={c(2)} head={T`19/20`}>
        <Rel x={290} y={6} at={c(2, 0.2)}><Tex tex={T`2\cdot\dfrac{1}{2}-\dfrac{1}{20}`} size={50} /></Rel>
        <Rel x={20} y={150} at={c(2, 0.55)}><Tex tex={T`=1-\dfrac{1}{20}=\dfrac{19}{20}`} size={50} /></Rel>
        <Rel x={20} y={282} at={c(2, 0.78)}>{why('same slip, chain ended at 1/20')}</Rel>
      </TrapCard>
      <TrapCard x={X1} y={Y1} letter="A" at={c(3)} head={T`10/21`}>
        <Rel x={290} y={6} at={c(3, 0.2)}><Tex tex={T`\dfrac{1}{3}+\dfrac{1}{6}=\dfrac{1}{2}`} size={50} /></Rel>
        <Rel x={20} y={150} at={c(3, 0.5)}><Tex tex={col(R, T`\dfrac{10}{21}<\dfrac{1}{2}`)} size={50} /></Rel>
        <Rel x={20} y={282} at={c(3, 0.8)}>{why('two fractions already make 1/2')}</Rel>
      </TrapCard>
    </>
  );
};

// ----- variant -----
const VariantCard: React.FC<{ start: number; stage: number }> = ({ start, stage }) => {
  const f = useCurrentFrame();
  const tex = stage < 1
    ? T`\dfrac{1}{1+2+3}+\cdots`
    : T`\dfrac{1}{1+2+3}+\dfrac{1}{1+2+3+4}+\cdots+\dfrac{1}{1+2+\cdots+11}=\,?`;
  return (
    <div style={{ position: 'absolute', left: 120, top: 112, width: 1680, height: 160, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start, 14) }}>
      <Tex tex={tex} size={50} />
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <VariantCard start={4} stage={f >= c(1, 0) ? 1 : 0} />
      <Note x={960} y={360} at={c(0, 0.5)} size={56} color={G} center weight={900}>first bottom: 1 + 2 + 3</Note>
      <Note x={960} y={470} at={c(1, 0.4)} size={56} color={V} center weight={900}>last bottom: 1 + 2 + ⋯ + 11</Note>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  const third = T`\dfrac{1}{3}`, fourth = T`\dfrac{1}{4}`;
  const ch = (k: boolean, hi: boolean) =>
    T`2\left(${hi ? col(G, third) : third}-${cancel(k, fourth)}+${cancel(k, fourth)}-\cdots-${cancel(k, T`\dfrac{1}{11}`)}+${cancel(k, T`\dfrac{1}{11}`)}${hi ? col(V, T`-\dfrac{1}{12}`) : T`-\dfrac{1}{12}`}\right)`;
  return (
    <>
      <Tx x={150} y={135} tex={T`\dfrac{1}{1+2+3}=\dfrac{1}{6}=2\left(\dfrac{1}{3}-\dfrac{1}{4}\right)`} at={c(0, 0.05)} size={56} />
      <Swap x={150} y={300} size={54} items={[
        [c(0, 0.6), T`2\left(${col(G, third)}-\dfrac{1}{4}+\dfrac{1}{4}-\cdots\right)`],
        [c(1, 0.0), ch(false, false)],
        [c(1, 0.4), ch(true, false)],
        [c(1, 0.7), ch(true, true)],
      ]} />
      <Tx x={150} y={465} tex={T`\dfrac{1}{3}-\dfrac{1}{12}=\dfrac{4}{12}-\dfrac{1}{12}=\dfrac{3}{12}=\dfrac{1}{4}`} at={c(2, 0.1)} size={56} />
      <Tx x={150} y={625} tex={T`2\times\dfrac{1}{4}=\,?`} at={c(3, 0.2)} out={c(4, 0.1)} size={60} />
      <Slot x={150} y={625} at={c(4, 0.2)}>
        <Boxed color={G} bg={GS}><Tex tex={T`2\times\dfrac{1}{4}=\dfrac{1}{2}`} size={64} /></Boxed>
      </Slot>
      <GreenCheck x={570} y={655} at={c(4, 0.4)} />
      <Chime at={c(4, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  const mid = T`-\dfrac{1}{3}+\dfrac{1}{3}-\dfrac{1}{4}+\cdots-\dfrac{1}{20}+\dfrac{1}{20}-`;
  return (
    <>
      <Slot x={260} y={150} at={c(0, 0.3)}>
        <Boxed color={G} bg={GS}><Tex tex={T`\dfrac{1}{1+2+3+4}=2\left(\dfrac{1}{4}-\dfrac{1}{5}\right)`} size={62} /></Boxed>
      </Slot>
      <Swap x={170} y={400} size={56} items={[
        [c(1, 0.0), T`\dfrac{1}{2}${mid}\dfrac{1}{21}`],
        [c(1, 0.35), T`${col(G, T`\dfrac{1}{2}`)}${mid}${col(V, T`\dfrac{1}{21}`)}`],
      ]} />
      <Note x={960} y={580} at={c(1, 0.6)} size={52} color={C.ink} center weight={900}>check the start and the end</Note>
      <SignOff start={at(s, 2, 0.1)} text="Keep hunting for chains!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sum with stacked bottoms, no answer, no split.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Add the', <span style={{ color: C.red }}>Bottoms?</span>]}>
    <div style={{ background: C.card, borderRadius: 30, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
      <Tex tex={T`\dfrac{1}{1+2}+\dfrac{1}{1+2+3}`} size={50} />
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`+\cdots+\dfrac{1}{1+2+\cdots+20}`} size={44} /></div>
      <Tex tex={col(V, T`=\,\mathbf{?}`)} size={66} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void Text; void clamp; void Check; void range; void Svg; void V;
