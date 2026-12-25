import type React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ninety-nine-cube-fractions';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary;
const V = C.violet;
const R = C.red;
const GS = 'rgba(12,194,129,0.15)';
const VS = 'rgba(123,97,255,0.15)';
const GOLD = '#f5b50a';
const NEUT = '#d9730d'; // one neutral highlight colour for the choice digits
const col = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const sub = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));

// ---------- small building blocks ----------
const Tx: React.FC<{ x: number; y: number; tex: string; at: number; out?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, at: a, out, size = 56, color, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, a, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Swap: React.FC<{ x: number; y: number; items: [number, string, string?][]; size?: number; center?: boolean }> = ({ x, y, items, size = 56, center }) => {
  const f = useCurrentFrame();
  let cur = -1;
  items.forEach((it, i) => { if (f >= it[0]) cur = i; });
  if (cur < 0) return null;
  const [a, tex, color] = items[cur];
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, a, 8), transform: center ? 'translateX(-50%)' : undefined }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; at: number; out?: number; size?: number; color?: string; children: React.ReactNode; center?: boolean; weight?: number }> = ({ x, y, at: a, out, size = 40, color = C.muted, children, center, weight = 800 }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      {children}
    </div>
  );
};

const Pillish: React.FC<{ x: number; y: number; at: number; out?: number; color: string; bg?: string; children: React.ReactNode; size?: number; center?: boolean }> = ({ x, y, at: a, out, color, bg, children, size = 40, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: bg ?? color, color: bg ? color : '#fff', border: bg ? `4px solid ${color}` : undefined, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ color: string; bg: string; children: React.ReactNode; o?: number }> = ({ color, bg, children, o = 1 }) => (
  <div style={{ border: `5px solid ${color}`, background: bg, borderRadius: 16, padding: '6px 22px', opacity: o, display: 'inline-flex', alignItems: 'center' }}>{children}</div>
);

const Slot: React.FC<{ x: number; y: number; at: number; out?: number; children: React.ReactNode; gap?: number; center?: boolean }> = ({ x, y, at: a, out, children, gap = 14, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 18}px)` }}>{children}</div>;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const GreenCheck: React.FC<{ x: number; y: number; at: number; size?: number; bad?: boolean }> = ({ x, y, at: a, size = 64, bad }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10);
  if (p <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: p }}>
      <circle cx={27} cy={27} r={27} fill={bad ? R : C.green} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /> : <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

const Badge: React.FC<{ x: number; y: number; at: number; letter: string }> = ({ x, y, at: a, letter }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, background: C.green, color: '#fff', borderRadius: 999, padding: '8px 36px 8px 14px', fontSize: 56, fontWeight: 900, opacity: p, transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
      <div style={{ width: 70, height: 70, borderRadius: '50%', background: '#fff', color: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      Answer
    </div>
  );
};

// ---------- fraction chips with strike / ring ----------
type Num = { strike?: number; gold?: number };
const Frac: React.FC<{ top: string; bot: string; t?: Num; b?: Num; size?: number; tc?: string; bc?: string }> = ({ top, bot, t = {}, b = {}, size = 52, tc, bc }) => {
  const cell = (s: string, n: Num, color?: string) => (
    <div style={{ position: 'relative', fontSize: size, fontWeight: 900, lineHeight: 1.12, padding: '0 10px', borderRadius: 12, color: (n.strike ?? 0) > 0.5 ? C.muted : color, boxShadow: n.gold ? `0 0 0 ${5 * n.gold}px ${GOLD}` : undefined, background: n.gold ? `rgba(245,181,10,${0.2 * n.gold})` : undefined }}>
      {s}
      {(n.strike ?? 0) > 0 && <div style={{ position: 'absolute', left: 0, top: '56%', width: `${(n.strike ?? 0) * 100}%`, height: 7, borderRadius: 4, background: R, transform: 'rotate(-16deg)', transformOrigin: 'left center' }} />}
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {cell(top, t, tc)}
      <div style={{ width: '100%', height: 5, background: C.ink, borderRadius: 3, margin: '2px 0' }} />
      {cell(bot, b, bc)}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; w?: number; at: number; top: string; bot: string; t?: Num; b?: Num; dots?: boolean; tc?: string; bc?: string; size?: number; dim?: number }> = ({ x, y, w = 140, at: a, top, bot, t, b, dots, tc, bc, size, dim = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  if (p <= 0) return null;
  if (dots) return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: p }}>⋯</div>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, background: C.card, border: `2px solid ${C.line}`, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p * (1 - 0.6 * dim), transform: `translateY(${(1 - p) * 18}px)` }}>
      <Frac top={top} bot={bot} t={t} b={b} tc={tc} bc={bc} size={size} />
    </div>
  );
};

/** strike + glow phase for one cancelling pair starting at frame a */
const pairPh = (f: number, a: number): Num => ({ strike: sub(f, a, a + 12), gold: ease(f, a - 10, 8) * (1 - ease(f, a + 12, 6)) });

// ---------- number line 0..1 ----------
const NX = (v: number) => 460 + 1000 * v;
const NumLine: React.FC<{ y: number; o?: number; labelsAt?: number; dot?: { at: number; v: number; label: string; note?: string; noteAt?: number }; halves?: number }> = ({ y, o = 1, labelsAt = 0, dot, halves = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, labelsAt, 12) * o;
  if (p <= 0) return null;
  const dp = dot ? ease(f, dot.at, 10) : 0;
  return (
    <div style={{ opacity: p }}>
      <div style={{ position: 'absolute', left: NX(0), top: y - 90, width: 500, height: 90, background: VS, borderRadius: '18px 0 0 18px', opacity: halves, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: V }}><span style={{ opacity: 1 - dp }}>below?</span></div>
      <div style={{ position: 'absolute', left: NX(0.5), top: y - 90, width: 500, height: 90, background: GS, borderRadius: '0 18px 18px 0', opacity: halves, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: G }}><span style={{ opacity: 1 - dp }}>above?</span></div>
      <div style={{ position: 'absolute', left: NX(0), top: y - 4, width: 1000, height: 8, borderRadius: 4, background: C.ink }} />
      {[0, 0.5, 1].map((v) => <div key={v} style={{ position: 'absolute', left: NX(v) - 4, top: y - 26, width: 8, height: 52, background: C.ink, borderRadius: 4 }} />)}
      <div style={{ position: 'absolute', left: NX(0) - 20, top: y + 30 }}><Tex tex="0" size={56} /></div>
      <div style={{ position: 'absolute', left: NX(0.5) - 34, top: y + 30 }}><Tex tex={'\\dfrac12'} size={56} /></div>
      <div style={{ position: 'absolute', left: NX(1) - 20, top: y + 30 }}><Tex tex="1" size={56} /></div>
      {dot && dp > 0 && (
        <>
          <div style={{ position: 'absolute', left: NX(dot.v) - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: GOLD, border: `5px solid ${C.ink}`, transform: `scale(${dp})` }} />
          <div style={{ position: 'absolute', left: NX(dot.v), top: y - 285, transform: 'translateX(-50%)', opacity: dp, whiteSpace: 'nowrap' }}><Tex tex={dot.label} size={64} /></div>
          <div style={{ position: 'absolute', left: NX(dot.v) - 2, top: y - 130, width: 4, height: 100, background: GOLD, opacity: dp }} />
        </>
      )}
    </div>
  );
};

// ---------- question card + choices ----------
const PROD = '\\displaystyle\\prod_{k=2}^{100}\\dfrac{k^3-1}{k^3+1}';
const CH = ['\\dfrac{2}{3}', '\\dfrac{3367}{5050}', '\\dfrac{3371}{5050}', '\\dfrac{3373}{5050}', '\\dfrac{3377}{5050}'];
const CH_ALT = ['\\dfrac{2}{3}', ...['67', '71', '73', '77'].map((d) => `\\dfrac{${col('#aab0bd', '33')}${col(NEUT, d)}}{5050}`)];

const PromptCard: React.FC<{ y: number; at?: number; tex?: string; w?: number; label?: string }> = ({ y, at: a = 0, tex = PROD, w = 1100, label = 'What is' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 960 - w / 2, top: y, width: w, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', padding: '14px 30px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, ...fadeUp(f, a, 14) }}>
      {label && <div style={{ fontSize: 48, fontWeight: 800 }}>{label}</div>}
      <Tex tex={tex} size={64} />
      <div style={{ fontSize: 56, fontWeight: 900 }}>?</div>
    </div>
  );
};

const ChoiceRow: React.FC<{ y: number; starts: number[]; pulses?: [number, number][]; check?: { i: number; at: number }; o?: number; altAt?: number }> = ({ y, starts, pulses = [], check, o = 1, altAt = 99999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 20, opacity: o }}>
      {CH.map((t, i) => {
        const p = pulses[i] ? pulse(f, pulses[i][0], pulses[i][1]) : 0;
        const ck = check && check.i === i ? ease(f, check.at, 10) : 0;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts[i], 10), background: C.card, borderRadius: 18, padding: '10px 22px', border: `4px solid ${ck > 0 ? C.green : p > 0.02 ? G : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${1 + 0.07 * p})` } as React.CSSProperties}>
            <span style={{ color: C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={f >= altAt ? CH_ALT[i] : t} size={56} />
            {ck > 0 && <GreenCheck x={-18} y={-30} at={check!.at} size={56} />}
          </div>
        );
      })}
    </div>
  );
};
const noStarts = [0, 0, 0, 0, 0];

const TitleChip: React.FC<{ x: number; y: number; at: number; children: React.ReactNode }> = ({ x, y, at: a, children }) => (
  <Pillish x={x} y={y} at={a} color={V} size={42}>{children}</Pillish>
);

// ---------- SCENES ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Slot x={960} y={190} at={0} center>
        <Tex tex={'\\dfrac79\\times\\dfrac{26}{28}\\times\\dfrac{63}{65}\\times\\cdots\\times\\dfrac{999999}{1000001}'} size={72} />
      </Slot>
      <Pillish x={960} y={420} center at={4} color={G} size={44}>99 fractions, each &lt; 1</Pillish>
      <NumLine y={700} labelsAt={c(1, 0.15)} />
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  const starts = [c(2, 0.45), c(2, 0.6), c(2, 0.65), c(2, 0.7), c(2, 0.75)];
  const pulses: [number, number][] = [[c(2, 0.45), c(2, 0.7)], [c(2, 0.78), c(2, 0.98)], [c(2, 0.78), c(2, 0.98)], [c(2, 0.78), c(2, 0.98)], [c(2, 0.78), c(2, 0.98)]];
  return (
    <>
      <PromptCard y={95} at={c(0, 0.05)} />
      <Tx x={960} y={385} center tex={'k=2,3,4,\\ldots,100'} at={c(1, 0.05)} size={64} color={C.muted} />
      <Pillish x={960} y={480} center at={c(1, 0.5)} color={V} bg={VS} size={52}>What is the product?</Pillish>
      <ChoiceRow y={620} starts={starts} pulses={pulses} altAt={c(3, 0.15)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const kp = (a: number, b: number) => pulse(f, a, b);
  return (
    <>
      <PromptCard y={95} at={0} />
      <Svg>
        <path d="M 900 372 V 430" stroke={V} strokeWidth={8} strokeLinecap="round" opacity={ease(f, c(0, 0.2), 10)} />
        <path d="M 878 392 L 900 366 L 922 392" stroke={V} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, c(0, 0.2), 10)} />
      </Svg>
      <Pillish x={900} y={440} center at={c(0, 0.2)} color={V} size={52}>∏ means multiply</Pillish>
      {[[700, 'k=2', 0.55, 0.78], [1220, 'k=100', 0.75, 0.95]].map(([x, t, a, b]) => (
        <div key={t as string} style={{ position: 'absolute', left: x as number, top: 540, transform: `translateX(-50%) scale(${1 + 0.2 * kp(c(0, a as number), c(0, b as number))})`, opacity: ease(f, c(0, a as number), 12), border: `4px solid ${G}`, background: GS, borderRadius: 999, padding: '6px 28px', whiteSpace: 'nowrap' }}><Tex tex={t as string} size={52} /></div>
      ))}
      <Tx x={440} y={670} center tex={'k=2:\\ \\dfrac{8-1}{8+1}=\\dfrac79'} at={c(1, 0.1)} size={56} />
      <Tx x={1200} y={670} center tex={'k=3:\\ \\dfrac{27-1}{27+1}=\\dfrac{26}{28}'} at={c(1, 0.45)} size={56} />
      <Tx x={1620} y={700} center tex={'\\cdots'} at={c(1, 0.85)} size={64} color={C.muted} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard y={92} at={0} />
    <ChoiceRow y={375} starts={noStarts} />
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 600px', transform: 'scale(0.55)' }}>
      <Countdown scene={scene} seconds={5} x={960} y={780} tick={TICK} />
    </div>
  </>
);

const Terms: React.FC<{ x: number; y: number; at: number; items: { tex: string; strike?: number }[]; size?: number }> = ({ x, y, at: a, items, size = 60 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', opacity: p }}>
      {items.map((it, i) => (
        <div key={i} style={{ position: 'relative' }}>
          <Tex tex={it.tex} size={size} color={(it.strike ?? 0) > 0.5 ? C.muted : undefined} />
          {(it.strike ?? 0) > 0 && <div style={{ position: 'absolute', left: 0, top: '50%', width: `${(it.strike ?? 0) * 100}%`, height: 7, borderRadius: 4, background: R }} />}
        </div>
      ))}
    </div>
  );
};

const Sol1Factor: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const s1 = sub(f, c(2, 0.3), c(2, 0.5));
  const s2 = sub(f, c(2, 0.55), c(2, 0.75));
  return (
    <>
      <TitleChip x={560} y={72} at={c(0, 0.4)}>factor, then cancel</TitleChip>
      <Tx x={120} y={185} tex={'k^3-1=' + col(G, '(k-1)') + col(V, '(k^2+k+1)')} at={c(1, 0.05)} size={64} />
      <Terms x={120} y={300} at={c(2, 0.05)} size={56} items={[{ tex: '=k^3' }, { tex: '+k^2', strike: s1 }, { tex: '+k', strike: s2 }, { tex: '-k^2', strike: s1 }, { tex: '-k', strike: s2 }, { tex: '-1' }]} />
      <Tx x={900} y={300} tex={'=k^3-1\\ \\checkmark'} at={c(2, 0.82)} size={56} color={C.green} />
      <Tx x={120} y={420} tex={'k^3+1=' + col(G, '(k+1)') + col(V, '(k^2-k+1)')} at={c(3, 0.1)} size={64} />
      <Tx x={120} y={515} tex={'k^3-k^2+k+k^2-k+1=k^3+1'} at={c(3, 0.7)} size={48} color={C.muted} />
      <Tx x={120} y={625} tex={'k=4:\\ \\dfrac{63}{65}=\\dfrac{' + col(G, '3') + '\\times' + col(V, '21') + '}{' + col(G, '5') + '\\times' + col(V, '13') + '}'} at={c(4, 0.15)} size={64} />
    </>
  );
};

const Sol1Split: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const gp = ease(f, c(0, 0.25), 16);
  const vp = ease(f, c(1, 0.25), 16);
  return (
    <>
      <Tx x={960} y={70} center tex={'\\dfrac{' + col(G, '(k-1)') + col(V, '(k^2+k+1)') + '}{' + col(G, '(k+1)') + col(V, '(k^2-k+1)') + '}'} at={0} size={64} />
      <Svg>
        <path d="M 790 285 Q 650 295 570 340" stroke={G} strokeWidth={8} fill="none" strokeLinecap="round" opacity={gp} />
        <path d="M 1130 285 Q 1270 295 1350 340" stroke={V} strokeWidth={8} fill="none" strokeLinecap="round" opacity={vp} />
      </Svg>
      <div style={{ position: 'absolute', left: 480 - (1 - gp) * 120, top: 345, opacity: gp }}><Boxed color={G} bg={GS}><Tex tex={'\\dfrac{k-1}{k+1}'} size={64} /></Boxed></div>
      <div style={{ position: 'absolute', left: 1200 + (1 - vp) * 120, top: 345, opacity: vp }}><Boxed color={V} bg={VS}><Tex tex={'\\dfrac{k^2+k+1}{k^2-k+1}'} size={64} /></Boxed></div>
      <Tx x={960} y={400} center tex={'\\times'} at={c(1, 0.4)} size={76} color={C.muted} />
      <Note x={480} y={560} at={c(2, 0.1)} color={G} size={48} weight={900}>Chain 1</Note>
      <Note x={1200} y={560} at={c(2, 0.1)} color={V} size={48} weight={900}>Chain 2</Note>
      <Tx x={300} y={620} tex={'\\displaystyle\\prod_{k=2}^{100}\\dfrac{k-1}{k+1}'} at={c(2, 0.2)} size={52} color={G} />
      <Tx x={960} y={660} center tex={'\\times'} at={c(2, 0.35)} size={60} color={C.muted} />
      <Tx x={1080} y={620} tex={'\\displaystyle\\prod_{k=2}^{100}\\dfrac{k^2+k+1}{k^2-k+1}'} at={c(2, 0.35)} size={52} color={V} />
    </>
  );
};

const CH1: ([number, number] | null)[] = [[1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 8], null, [96, 98], [97, 99], [98, 100], [99, 101]];
const C1X = (i: number) => 110 + 156 * i;

const Sol1Chain1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const YC = 270;
  const n = CH1.length;
  const arrive = (i: number) => c(0, 0.08 + (0.8 * i) / n);
  // pairs: bottom of chip i with top of chip i+2
  const pairs: [number, number, number][] = [[0, 2, c(1, 0.08)], [1, 3, c(1, 0.3)], [2, 4, c(1, 0.5)], [3, 5, c(1, 0.62)], [7, 9, c(1, 0.74)], [8, 10, c(1, 0.86)]];
  const tN: Num[] = CH1.map(() => ({}));
  const bN: Num[] = CH1.map(() => ({}));
  pairs.forEach(([i, j, a]) => { const ph = pairPh(f, a); bN[i] = ph; tN[j] = ph; });
  // rest strike at line 3 (partners sit in the hidden middle)
  const rest = sub(f, c(2, 0.0), c(2, 0.3));
  [[4, 'b'], [5, 'b'], [7, 't'], [8, 't']].forEach(([i, w]) => { (w === 'b' ? bN : tN)[i as number] = { strike: rest }; });
  const ring = ease(f, c(2, 0.35), 10);
  tN[0] = { gold: ring }; tN[1] = { gold: ring };
  bN[9] = { gold: ease(f, c(2, 0.65), 10) };
  bN[10] = { gold: ease(f, c(2, 0.8), 10) };
  return (
    <>
      <Note x={110} y={YC - 80} at={c(0, 0.0)} color={G} size={44} weight={900}>Chain 1: (k − 1) / (k + 1)</Note>
      {CH1.map((it, i) => it ? (
        <div key={i}>
          <Chip x={C1X(i)} y={YC} at={arrive(i)} top={String(it[0])} bot={String(it[1])} t={tN[i]} b={bN[i]} tc={G} bc={G} />
          <Note x={C1X(i) + 70} y={YC + 160} center at={arrive(i)} size={34}>{`k=${it[0] + 1}`}</Note>
        </div>
      ) : <Chip key={i} x={C1X(i)} y={YC} w={110} at={arrive(i)} top="" bot="" dots />)}
      <Note x={960} y={YC + 215} center at={c(2, 0.0)} size={40} color={C.muted}>every other number cancels with a partner</Note>
      <Slot x={960} y={560} center at={c(3, 0.2)}>
        <Boxed color={G} bg={GS}><Tex tex={'\\dfrac{1\\times2}{100\\times101}=\\dfrac{2}{10100}=\\dfrac1{5050}'} size={72} /></Boxed>
      </Slot>
    </>
  );
};

const T2Y = (i: number) => 295 + 128 * i;
const WORK = ['\\dfrac{4+2+1}{4-2+1}', '\\dfrac{9+3+1}{9-3+1}', '\\dfrac{16+4+1}{16-4+1}', '\\dfrac{25+5+1}{25-5+1}'];
const RES2: [string, string][] = [['7', '3'], ['13', '7'], ['21', '13'], ['31', '21']];
const CH2: [string, string][] = [['7', '3'], ['13', '7'], ['21', '13'], ['31', '21'], ['', ''], ['9901', '9703'], ['100²+100+1', '9901']];
const C2W = [140, 140, 140, 140, 110, 190, 360];
const C2X = [110, 270, 430, 590, 750, 870, 1100];

const Sol1Chain2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const tableO = 1 - ease(f, c(6, 0.0), 10);
  const YC = 250;
  const st = (a: number) => pairPh(f, a);
  const tN: Num[] = CH2.map(() => ({}));
  const bN: Num[] = CH2.map(() => ({}));
  // 7-7, 13-13, 21-21 then the hidden middle, then 9901-9901
  [[0, 1, c(6, 0.15)], [1, 2, c(6, 0.3)], [2, 3, c(6, 0.45)], [5, 6, c(6, 0.8)]].forEach(([i, j, a]) => { const ph = st(a); tN[i] = ph; bN[j] = ph; });
  const rest = sub(f, c(6, 0.6), c(6, 0.72));
  tN[3] = { strike: rest }; bN[5] = { strike: rest };
  const gl = ease(f, c(6, 0.92), 10);
  bN[0] = { gold: gl }; tN[6] = { gold: gl };
  const lastTop = f >= c(7, 0.55) ? '10101' : CH2[6][0];
  return (
    <>
      <div style={{ opacity: tableO }}>
        <Note x={120} y={150} at={c(0, 0.0)} color={V} size={44} weight={900}>Chain 2:</Note>
        <Tx x={540} y={112} tex={'\\dfrac{k^2+k+1}{k^2-k+1}'} at={c(0, 0.2)} size={52} color={V} />
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <Tx x={120} y={T2Y(i) + 28} tex={`k=${i + 2}`} at={c(0, 0.5 + i * 0.1)} size={52} color={C.muted} />
            <Tx x={290} y={T2Y(i) + 12} tex={WORK[i]} at={c(0, 0.6 + i * 0.1)} size={48} color={C.muted} />
            <Tx x={690} y={T2Y(i) + 8} tex={`=\\dfrac{${RES2[i][0]}}{${RES2[i][1]}}`} at={c(1, 0.12 + i * 0.2)} size={48} color={V} />
          </div>
        ))}
        {[0, 1, 2].map((i) => {
          const p = ease(f, c(2, 0.15 + i * 0.2), 12);
          const y1 = T2Y(i) + 40; const y2 = T2Y(i + 1) + 104;
          return p > 0 ? <Svg key={i}><path d={`M 860 ${y1} C 970 ${y1} 970 ${y2} 870 ${y2}`} stroke={GOLD} strokeWidth={7} fill="none" strokeLinecap="round" opacity={p} /><path d={`M 892 ${y2 - 16} L 866 ${y2} L 892 ${y2 + 16}`} stroke={GOLD} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} /></Svg> : null;
        })}
        <Note x={900} y={T2Y(3) + 5} at={c(2, 0.82)} size={72} color={R} weight={900}>?</Note>
        <Note x={1090} y={150} at={c(3, 0.05)} size={38} color={C.muted}>the next bottom, k → k + 1</Note>
        <Tx x={1090} y={220} tex={'(k+1)^2-(k+1)+1'} at={c(3, 0.2)} size={58} />
        <Tx x={1090} y={330} tex={'=k^2+2k+1-k-1+1'} at={c(4, 0.2)} size={58} />
        <Tx x={1090} y={440} tex={'=k^2+k+1'} at={c(5, 0.12)} size={62} color={V} />
        <Note x={1090} y={540} at={c(5, 0.55)} size={44} color={C.green} weight={900}>= this top ✓</Note>
        <div style={{ position: 'absolute', left: 532, top: 108, width: 300, height: 66, borderRadius: 14, border: `6px solid ${GOLD}`, opacity: ease(f, c(5, 0.55), 12) }} />
      </div>
      {f >= c(6, 0.0) - 6 && (
        <>
          {CH2.map((it, i) => it[0] === '' ? <Chip key={i} x={C2X[i]} y={YC} w={C2W[i]} at={c(6, 0.0)} top="" bot="" dots /> : <Chip key={i} x={C2X[i]} y={YC} w={C2W[i]} at={c(6, 0.0)} top={i === 6 ? lastTop : it[0]} bot={it[1]} t={tN[i]} b={bN[i]} tc={V} bc={V} size={i === 6 && lastTop !== '10101' ? 44 : 52} />)}
          <Note x={110} y={YC - 80} at={c(6, 0.0)} color={V} size={44} weight={900}>Chain 2: the whole chain</Note>
          <Tx x={110} y={YC + 160} tex={'k=2'} at={c(6, 0.0)} size={48} color={C.muted} />
          <Tx x={1210} y={YC + 160} tex={'k=100'} at={c(6, 0.0)} size={48} color={C.muted} />
          <Tx x={960} y={495} center tex={'100^2+100+1=10000+100+1=10101'} at={c(7, 0.2)} size={64} />
          <Slot x={960} y={605} center at={c(8, 0.2)}>
            <Boxed color={V} bg={VS}><Tex tex={'\\dfrac{10101}{3}=3367'} size={80} /></Boxed>
          </Slot>
        </>
      )}
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const fade = 1 - ease(f, c(2, 0.0), 12);
  const up = ease(f, c(2, 0.0), 16);
  const ry = 550 - 235 * up;
  return (
    <>
      <ChoiceRow y={125} starts={noStarts} check={{ i: 1, at: c(1, 0.86) }} />
      <div style={{ opacity: fade }}>
        <Slot x={960} y={315} center at={c(0, 0.35)} gap={40}>
          <Boxed color={G} bg={GS}><Tex tex={'\\dfrac1{5050}'} size={70} /></Boxed>
          <Tex tex={'\\times'} size={70} color={C.muted} />
          <Boxed color={V} bg={VS}><Tex tex={'3367'} size={70} /></Boxed>
        </Slot>
      </div>
      <Slot x={300} y={ry} at={c(1, 0.3)} gap={40}>
        <Boxed color={C.green} bg="rgba(33,196,93,0.12)"><Tex tex={'=\\dfrac{3367}{5050}'} size={70} /></Boxed>
      </Slot>
      <Badge x={900} y={ry + 60} at={c(1, 0.86)} letter="B" />
      <NumLine y={750} labelsAt={c(2, 0.05)} halves={0.9} dot={{ at: c(2, 0.4), v: 2 / 3, label: '\\approx\\dfrac23' }} />
      <Note x={NX(0.93)} y={485} center at={c(2, 0.7)} size={52} color={G} weight={900}>above 1/2</Note>
      <Chime at={c(1, 0.9)} />
    </>
  );
};

const SMALL = [
  { k: 2, prod: '\\dfrac79', val: 7 / 9, div: '\\dfrac76' },
  { k: 3, prod: '\\dfrac79\\times\\dfrac{26}{28}=\\dfrac{13}{18}', val: 13 / 18, div: '\\dfrac{13}{12}' },
  { k: 4, prod: '\\dfrac{13}{18}\\times\\dfrac{63}{65}=\\dfrac7{10}', val: 0.7, div: '\\dfrac{21}{20}' },
  { k: 5, prod: '\\dfrac7{10}\\times\\dfrac{124}{126}=\\dfrac{31}{45}', val: 31 / 45, div: '\\dfrac{31}{30}' },
];
const SY = (i: number) => 235 + 135 * i;
const NL2 = (v: number) => 1100 + ((v - 2 / 3) / (2 / 15)) * 760;

const Sol2Small: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const starts = [c(1, 0.1), c(1, 0.55), c(2, 0.1), c(2, 0.55)];
  const dotAt = [c(3, 0.1), c(3, 0.3), c(3, 0.5), c(3, 0.7)];
  const LY = 430;
  const dys = [-190, -190, 70, -190];
  return (
    <>
      <Note x={90} y={130} at={c(0, 0.3)} size={38} color={C.muted}>k</Note>
      <Note x={190} y={130} at={c(0, 0.3)} size={38} color={C.muted}>product so far</Note>
      <Tx x={730} y={78} tex={'\\div\\dfrac23'} at={c(4, 0.0)} size={48} color={V} />
      {SMALL.map((r, i) => (
        <div key={i}>
          <Tx x={90} y={SY(i) + 36} tex={`${r.k}`} at={starts[i]} size={52} color={C.muted} />
          <Tx x={170} y={SY(i)} tex={r.prod} at={starts[i]} size={48} />
          <Tx x={740} y={SY(i)} tex={r.div} at={c(4, 0.12 + i * 0.12)} size={48} color={V} />
        </div>
      ))}
      <Tx x={1000} y={700} tex={'\\dfrac23\\times\\dfrac76=\\dfrac{14}{18}=\\dfrac79\\ \\checkmark'} at={c(4, 0.7)} size={48} color={C.green} />
      <Svg>
        {ease(f, c(3, 0.0), 12) > 0 && <>
          <line x1={NL2(2 / 3)} y1={LY} x2={NL2(0.8)} y2={LY} stroke={C.ink} strokeWidth={6} opacity={ease(f, c(3, 0.0), 12)} />
          <line x1={NL2(2 / 3)} y1={LY - 100} x2={NL2(2 / 3)} y2={LY + 100} stroke={R} strokeWidth={8} strokeDasharray="14 10" opacity={ease(f, c(3, 0.0), 12)} />
        </>}
      </Svg>
      <Tx x={NL2(2 / 3)} y={LY + 110} center tex={'\\dfrac23'} at={c(3, 0.0)} size={48} color={R} />
      {SMALL.map((r, i) => {
        const p = ease(f, dotAt[i], 8);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ opacity: p }}>
            <div style={{ position: 'absolute', left: NL2(r.val) - 14, top: LY - 14, width: 28, height: 28, borderRadius: '50%', background: GOLD, border: `4px solid ${C.ink}` }} />
            <div style={{ position: 'absolute', left: NL2(r.val), top: LY + dys[i], transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex={['\\dfrac79', '\\dfrac{13}{18}', '\\dfrac7{10}', '\\dfrac{31}{45}'][i]} size={48} /></div>
          </div>
        );
      })}
    </>
  );
};

const Sol2Finish: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const tab = 1 - ease(f, c(2, 0.0), 10);
  const rows: [number, string][] = [
    [2, '\\dfrac76=\\dfrac{' + col(G, '6+1') + '}{' + col(V, '2\\times3') + '}'],
    [3, '\\dfrac{13}{12}=\\dfrac{' + col(G, '12+1') + '}{' + col(V, '3\\times4') + '}'],
    [4, '\\dfrac{21}{20}=\\dfrac{' + col(G, '20+1') + '}{' + col(V, '4\\times5') + '}'],
    [5, '\\dfrac{31}{30}=\\dfrac{' + col(G, '30+1') + '}{' + col(V, '5\\times6') + '}'],
  ];
  return (
    <>
      <div style={{ opacity: tab }}>
        {rows.map(([k, tex], i) => (
          <div key={k}>
            <Tx x={160} y={130 + 140 * i + 45} tex={`k=${k}`} at={c(0, 0.05 + i * 0.1)} size={48} color={C.muted} />
            <Tx x={420} y={130 + 140 * i} tex={tex} at={c(0, 0.1 + i * 0.12)} size={48} />
          </div>
        ))}
        <Note x={1050} y={190} at={c(0, 0.6)} size={44} color={V} weight={900}>bottom = k × (k + 1)</Note>
        <Note x={1050} y={270} at={c(0, 0.75)} size={44} color={G} weight={900}>top = bottom + 1</Note>
        <Tx x={160} y={715} tex={'k=100:\\ \\ 100\\times101=10100'} at={c(1, 0.3)} size={60} />
      </div>
      <Tx x={960} y={170} center tex={'\\dfrac23\\times\\dfrac{10101}{10100}=\\dfrac{2\\times10101}{3\\times10100}=\\dfrac{3367}{5050}'} at={c(2, 0.15)} size={64} />
      <Tx x={380} y={370} tex={'10101\\div3=3367'} at={c(2, 0.55)} size={52} color={C.muted} />
      <Tx x={1080} y={370} tex={'10100\\div2=5050'} at={c(2, 0.65)} size={52} color={C.muted} />
      <Badge x={780} y={480} at={c(2, 0.9)} letter="B" />
      <Pillish x={160} y={700} at={c(3, 0.15)} color={G} bg={GS} size={48}>small cases → quick check</Pillish>
      <Pillish x={1010} y={700} at={c(3, 0.55)} color={V} bg={VS} size={48}>two chains → proof</Pillish>
      <Chime at={c(2, 0.93)} />
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; at: number; letter: string; top: string; check: string; checkAt: number; w?: number }> = ({ x, y, at: a, letter, top, check, checkAt, w = 560 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 310, borderRadius: 24, background: 'rgba(239,67,67,0.07)', border: `3px solid ${R}`, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 20, top: 26, background: R, color: '#fff', borderRadius: 999, width: 62, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>{letter}</div>
      <div style={{ position: 'absolute', left: 110, top: 18 }}><Tex tex={`\\dfrac{${col(R, top)}}{${col(C.green, '5050')}}`} size={72} /></div>
      <div style={{ position: 'absolute', left: 345, top: 38, whiteSpace: 'nowrap', fontSize: 38, fontWeight: 900, color: R }}>top ✗</div>
      <div style={{ position: 'absolute', left: 345, top: 100, whiteSpace: 'nowrap', fontSize: 38, fontWeight: 900, color: C.green }}>bottom ✓</div>
      <div style={{ position: 'absolute', left: 24, top: 200, opacity: ease(f, checkAt, 12), whiteSpace: 'nowrap' }}><Tex tex={check} size={50} /></div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const zoom = ease(f, c(1, 0.0), 10) * (1 - ease(f, c(2, 0.0), 10));
  const WX = 520;
  const pos = [1560, 1180, 900, 740, 640, 580, 548].map((x) => x);
  return (
    <>
      <Slot x={120} y={120} at={c(0, 0.15)} gap={36}>
        <div style={{ background: 'rgba(239,67,67,0.07)', border: `3px solid ${R}`, borderRadius: 20, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ background: R, color: '#fff', borderRadius: 999, width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 900 }}>A</div>
          <Tex tex={'\\dfrac23'} size={72} />
          <span style={{ fontSize: 56, fontWeight: 900, color: R }}>✗</span>
        </div>
        <Tex tex={'\\dfrac23\\times'} size={72} />
        <Tex tex={'\\dfrac{10101}{10100}'} size={72} color={V} />
      </Slot>
      <Note x={1020} y={260} at={c(0, 0.6)} size={40} color={V} weight={900}>just above 1</Note>
      <div style={{ opacity: zoom }}>
        <Svg>
          <line x1={WX} y1={560} x2={1800} y2={560} stroke={C.ink} strokeWidth={6} />
          <line x1={WX} y1={450} x2={WX} y2={650} stroke={R} strokeWidth={8} strokeDasharray="14 10" />
        </Svg>
        <Tx x={WX} y={660} center tex={'\\dfrac23'} at={0} size={56} color={R} />
        {pos.map((x, i) => {
          const p = ease(f, c(1, 0.1 + i * 0.1), 8);
          return p > 0 ? <div key={i} style={{ position: 'absolute', left: x - 15, top: 545, width: 30, height: 30, borderRadius: '50%', background: GOLD, border: `4px solid ${C.ink}`, opacity: p }} /> : null;
        })}
        <Note x={1180} y={440} at={c(1, 0.7)} size={44} color={R} weight={900}>never lands on 2/3</Note>
        <Note x={1180} y={700} at={c(1, 0.7)} size={36}>not to scale</Note>
      </div>
      <TrapCard x={110} y={330} at={c(2, 0.1)} letter="C" top="3371" check={'3371\\times3=10113'} checkAt={c(4, 0.1)} />
      <TrapCard x={680} y={330} at={c(2, 0.3)} letter="D" top="3373" check={'3373\\times3=10119'} checkAt={c(4, 0.45)} />
      <TrapCard x={1250} y={330} at={c(2, 0.5)} letter="E" top="3377" check={'3377\\times3=10131'} checkAt={c(4, 0.7)} />
      <Slot x={960} y={695} center at={c(3, 0.45)}>
        <Boxed color={C.green} bg="rgba(33,196,93,0.12)"><Tex tex={'3367\\times3=10101=100^2+100+1\\ \\checkmark'} size={64} /></Boxed>
      </Slot>
    </>
  );
};

const VARIANT = '\\displaystyle\\prod_{k=3}^{9}\\dfrac{k^3-1}{k^3+1}';

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const h = ease(f, c(0, 0.5), 12);
  return (
    <>
      <PromptCard y={150} at={c(0, 0.1)} tex={VARIANT} label="What is" />
      <div style={{ position: 'absolute', left: 710, top: 450, width: 500, textAlign: 'center', fontSize: 54, fontWeight: 900, color: G, opacity: h }}>k = 3 to 9</div>
      <Pillish x={620} y={580} at={c(1, 0.15)} color={G} bg={GS} size={52}>starts at 3</Pillish>
      <Pillish x={1010} y={580} at={c(1, 0.55)} color={V} bg={VS} size={52}>stops at 9</Pillish>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <PromptCard y={92} at={0} tex={VARIANT} />
    <Pillish x={960} y={390} center at={0} color={G} bg={GS} size={48}>k = 3 to 9</Pillish>
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 600px', transform: 'scale(0.75)' }}><Countdown scene={scene} seconds={5} x={960} y={720} tick={TICK} /></div>
  </>
);

const VG: [number, number][] = [[2, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 9], [8, 10]];
const VP: [string, string][] = [['13', '7'], ['21', '13'], ['', ''], ['73', '57'], ['91', '73']];
const VPX = [250, 430, 610, 760, 940];

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const tN: Num[] = VG.map(() => ({}));
  const bN: Num[] = VG.map(() => ({}));
  const pa = [c(0, 0.3), c(0, 0.45), c(0, 0.6), c(0, 0.72), c(0, 0.84)];
  for (let i = 0; i < 5; i++) { const ph = pairPh(f, pa[i]); bN[i] = ph; tN[i + 2] = ph; }
  const r1 = ease(f, c(1, 0.1), 10);
  tN[0] = { gold: r1 }; tN[1] = { gold: r1 };
  bN[5] = { gold: ease(f, c(1, 0.25), 10) }; bN[6] = { gold: ease(f, c(1, 0.25), 10) };
  const pN: Num[] = VP.map(() => ({}));
  const qN: Num[] = VP.map(() => ({}));
  qN[0] = { gold: ease(f, c(2, 0.45), 10) };
  pN[4] = { gold: ease(f, c(2, 0.75), 10) };
  const vs = sub(f, c(2, 0.15), c(2, 0.4));
  [0, 1, 3].forEach((i) => { pN[i] = { strike: vs }; });
  [1, 3, 4].forEach((i) => { qN[i] = { strike: vs }; });
  const oneOut = 1 - ease(f, c(2, 0.0), 10);
  return (
    <>
      <div style={{ opacity: oneOut }}>
        <Note x={110} y={125} at={0} color={G} size={40} weight={900}>Chain 1</Note>
        {VG.map(([t, b], i) => <Chip key={i} x={200 + 200 * i} y={185} w={140} at={c(0, 0.02 + i * 0.04)} top={String(t)} bot={String(b)} t={tN[i]} b={bN[i]} tc={G} bc={G} />)}
      </div>
      <Slot x={200} y={370} at={c(1, 0.4)}>
        <Boxed color={G} bg={GS}><Tex tex={'\\dfrac{2\\times3}{9\\times10}=\\dfrac6{90}=\\dfrac1{15}'} size={52} /></Boxed>
      </Slot>
      <Note x={110} y={125} at={c(2, 0.0)} color={V} size={40} weight={900}>Chain 2</Note>
      {VP.map(([t, b], i) => t === '' ? <Chip key={i} x={VPX[i]} y={185} w={110} at={c(2, 0.1)} top="" bot="" dots /> : <Chip key={i} x={VPX[i]} y={185} w={140} at={c(2, 0.1 + i * 0.05)} top={t} bot={b} t={pN[i]} b={qN[i]} tc={V} bc={V} />)}
      <Tx x={1150} y={195} tex={'7=9-3+1'} at={c(2, 0.45)} size={48} color={C.muted} />
      <Tx x={1150} y={275} tex={'91=81+9+1'} at={c(2, 0.75)} size={48} color={C.muted} />
      <Slot x={1000} y={400} at={c(3, 0.05)}>
        <Boxed color={V} bg={VS}><Tex tex={'\\dfrac{91}{7}=13'} size={52} /></Boxed>
      </Slot>
      <Slot x={300} y={600} at={c(3, 0.45)} gap={30}>
        <Boxed color={C.green} bg="rgba(33,196,93,0.12)"><Tex tex={'\\dfrac1{15}\\times13=\\dfrac{13}{15}'} size={64} /></Boxed>
      </Slot>
      <Badge x={1000} y={650} at={c(3, 0.88)} letter="✓" />
      <Chime at={c(3, 0.92)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const coll = ease(f, c(0, 0.55), 18);
  const rg = ease(f, c(1, 0.1), 10);
  return (
    <>
      <Tx x={960} y={110} center tex={'k^3\\pm1=' + col(G, '(k\\pm1)') + col(V, '(k^2\\mp k+1)')} at={c(0, 0.05)} size={72} />
      <Note x={300} y={290} at={c(0, 0.3)} color={G} size={44} weight={900}>Chain 1</Note>
      <Note x={1110} y={290} at={c(0, 0.3)} color={V} size={44} weight={900}>Chain 2</Note>
      <div style={{ opacity: 1 - coll }}>
        <Tx x={160} y={380} tex={'\\dfrac13\\cdot\\dfrac24\\cdot\\dfrac35\\cdots\\dfrac{98}{100}\\cdot\\dfrac{99}{101}'} at={c(0, 0.3)} size={52} color={G} />
        <Tx x={1000} y={380} tex={'\\dfrac73\\cdot\\dfrac{13}7\\cdot\\dfrac{21}{13}\\cdots\\dfrac{10101}{9901}'} at={c(0, 0.3)} size={52} color={V} />
      </div>
      <div style={{ opacity: coll, position: 'absolute', inset: 0 }}>
        <div style={{ position: 'absolute', left: 340, top: 360, borderRadius: 16, padding: '6px 20px', boxShadow: `0 0 0 ${6 * rg}px ${GOLD}`, background: `rgba(245,181,10,${0.18 * rg})` }}><Tex tex={'\\dfrac{1\\cdot2}{100\\cdot101}'} size={64} color={G} /></div>
        <div style={{ position: 'absolute', left: 1200, top: 360, borderRadius: 16, padding: '6px 20px', boxShadow: `0 0 0 ${6 * rg}px ${GOLD}`, background: `rgba(245,181,10,${0.18 * rg})` }}><Tex tex={'\\dfrac{10101}{3}'} size={64} color={V} /></div>
      </div>
      <Pillish x={960} y={620} center at={c(1, 0.3)} color={GOLD} bg="rgba(245,181,10,0.15)" size={60}>who survives?</Pillish>
      <SignOff start={at(s, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-factor': Sol1Factor,
  'sol1-split': Sol1Split,
  'sol1-chain1': Sol1Chain1,
  'sol1-chain2': Sol1Chain2,
  'sol1-answer': Sol1Answer,
  'sol2-small': Sol2Small,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the guess-first hook + the product, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Above ½', <span style={{ color: C.red }}>or below?</span>]}>
    <div style={{ background: C.card, borderRadius: 30, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', padding: '26px 24px', display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      <Tex tex={'\\dfrac79\\times\\dfrac{26}{28}\\times\\dfrac{63}{65}'} size={80} />
      <Tex tex={'\\times\\cdots=\\ ?'} size={96} color={C.violet} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void Sequence; void col;
