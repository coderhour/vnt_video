import type React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-twenty-fraction-dare';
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
const g = (k: number) => k * k + 1;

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
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- figure 1: the fraction cards (intro, thumb) ----------
const CARDS = [
  { tag: 'n = 1', tex: '\\dfrac{5}{4}', w: 150 },
  { tag: 'n = 2', tex: '\\dfrac{20}{25}', w: 170 },
  { tag: 'n = 3', tex: '\\dfrac{85}{100}', w: 190 },
  { tag: '', tex: '\\cdots', w: 110 },
  { tag: 'n = 20', tex: '\\dfrac{160004}{160801}', w: 330 },
];
const TIMES = 56;
const ROW_W = CARDS.reduce((a, c) => a + c.w, 0) + TIMES * 4;
const ROW_X = 960 - ROW_W / 2;

const CardRow: React.FC<{ y: number; o?: number; scale?: number }> = ({ y, o = 1, scale = 1 }) => {
  const f = useCurrentFrame();
  let x = ROW_X;
  const out: React.ReactNode[] = [];
  CARDS.forEach((c, i) => {
    out.push(
      <div key={`c${i}`} style={{ position: 'absolute', left: x, top: y, width: c.w, height: 140, background: C.card, border: `2px solid ${C.line}`, borderRadius: 18, boxShadow: '0 6px 18px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * ease(f, 2 + i * 3, 10) }}>
        <Tex tex={c.tex} size={60} />
      </div>,
    );
    if (c.tag) out.push(<div key={`t${i}`} style={{ position: 'absolute', left: x, top: y - 50, width: c.w, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: o }}>{c.tag}</div>);
    x += c.w;
    if (i < CARDS.length - 1) {
      out.push(<div key={`p${i}`} style={{ position: 'absolute', left: x, top: y + 30, width: TIMES, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: o }}>×</div>);
      x += TIMES;
    }
  });
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 420px', transform: `scale(${scale})` }}>{out}</div>;
};

const Clock: React.FC<{ size?: number }> = ({ size = 60 }) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    <circle cx={30} cy={30} r={26} fill="#fff" stroke={V} strokeWidth={5} />
    <path d="M30 14 V30 L42 36" stroke={V} strokeWidth={5} fill="none" strokeLinecap="round" />
  </svg>
);

// ---------- question card + choices ----------
const PROMPT = '\\displaystyle\\prod_{n=1}^{20}\\dfrac{n^4+4}{\\left(n^2+1\\right)^2}\\;?';
const CH = ['\\dfrac{1}{401}', '\\dfrac{221}{401}', '\\dfrac{401}{724}', '\\dfrac{442}{401}', '221'];

const PromptCard: React.FC<{ y: number; at?: number; tex?: string; w?: number; label?: string }> = ({ y, at: a = 0, tex = PROMPT, w = 1400, label = 'What is the value of' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 960 - w / 2, top: y, width: w, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', padding: '14px 30px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, ...fadeUp(f, a, 14) }}>
      <div style={{ fontSize: 44, fontWeight: 800 }}>{label}</div>
      <Tex tex={tex} size={70} />
    </div>
  );
};

const ChoiceRow: React.FC<{ y: number; starts: number[]; pulses?: [number, number][]; check?: { i: number; at: number }; o?: number }> = ({ y, starts, pulses = [], check, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 24, opacity: o }}>
      {CH.map((t, i) => {
        const p = pulses[i] ? pulse(f, pulses[i][0], pulses[i][1]) : 0;
        const ck = check && check.i === i ? ease(f, check.at, 10) : 0;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts[i], 10), background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 56, fontWeight: 800, border: `4px solid ${ck > 0 ? C.green : p > 0.02 ? G : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12, transform: `scale(${1 + 0.07 * p})`, background2: undefined } as React.CSSProperties}>
            <span style={{ color: C.muted, fontSize: 36 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={56} />
            {ck > 0 && <GreenCheck x={-18} y={-30} at={check!.at} size={56} />}
          </div>
        );
      })}
    </div>
  );
};

const noStarts = [0, 0, 0, 0, 0];

// ---------- figure 2: the square-plus-one beads ----------
const BX = (k: number) => 260 + 260 * k;
const BY = 260;
const BEAD_V = [1, 2, 5, 10, 17, 26];

const Beads: React.FC<{ starts: number[]; o?: number }> = ({ starts, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {BEAD_V.map((v, k) => {
        const p = ease(f, starts[k], 10);
        if (p <= 0) return null;
        return (
          <div key={k} style={{ opacity: p * o }}>
            <div style={{ position: 'absolute', left: BX(k) - 52, top: BY - 52, width: 104, height: 104, borderRadius: '50%', background: C.card, border: `3px solid ${V}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${0.6 + 0.4 * p})` }}>{v}</div>
            <div style={{ position: 'absolute', left: BX(k) - 80, top: BY + 62, width: 160, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>k = {k}</div>
          </div>
        );
      })}
      {starts[5] < 99999 && <div style={{ position: 'absolute', left: 1700, top: BY - 40, fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, starts[5], 10) * o }}>⋯</div>}
    </>
  );
};

const Ring: React.FC<{ k: number; color: string; o: number }> = ({ k, color, o }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: BX(k) - 66, top: BY - 66, width: 132, height: 132, borderRadius: '50%', border: `9px solid ${color}`, opacity: o, boxShadow: `0 0 26px ${color}` }} />;

const TitleChip: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at: a }) => (
  <Pillish x={x} y={y} at={a} color={G}><Tex tex={'k^2+1'} size={46} color="#fff" /></Pillish>
);

const TOPS = [
  { n: 1, base: 'n=1:\\;1^4+4=5', tail: '=1\\times5' },
  { n: 2, base: 'n=2:\\;2^4+4=20', tail: '=2\\times10' },
  { n: 3, base: 'n=3:\\;3^4+4=81+4=85', tail: '=5\\times17' },
  { n: 4, base: 'n=4:\\;4^4+4=256+4=260', tail: '=10\\times26' },
];
const TOP_Y = (i: number) => 510 + 82 * i;

const TopRow: React.FC<{ i: number; at: number; tailAt?: number; o?: number }> = ({ i, at: a, tailAt = 99999, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 200, top: TOP_Y(i), display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: p * o, transform: `translateY(${(1 - p) * 18}px)` }}>
      <Tex tex={TOPS[i].base} size={56} />
      <span style={{ opacity: ease(f, tailAt, 12), marginLeft: 8 }}><Tex tex={TOPS[i].tail} size={56} color={C.green} /></span>
    </div>
  );
};

// ---------- figure 3: chains ----------
type Num = { strike?: number; gold?: number };
const Frac: React.FC<{ top: string; bot: string; t?: Num; b?: Num; size?: number }> = ({ top, bot, t = {}, b = {}, size = 56 }) => {
  const cell = (s: string, n: Num) => (
    <div style={{ position: 'relative', fontSize: size, fontWeight: 900, lineHeight: 1.12, padding: '0 10px', borderRadius: 12, boxShadow: n.gold ? `0 0 0 ${5 * n.gold}px ${GOLD}` : undefined, background: n.gold ? `rgba(245,181,10,${0.18 * n.gold})` : undefined }}>
      {s}
      {(n.strike ?? 0) > 0 && <div style={{ position: 'absolute', left: 0, top: '56%', width: `${(n.strike ?? 0) * 100}%`, height: 7, borderRadius: 4, background: R, transform: 'rotate(-16deg)', transformOrigin: 'left center' }} />}
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {cell(top, t)}
      <div style={{ width: '100%', height: 5, background: C.ink, borderRadius: 3, margin: '2px 0' }} />
      {cell(bot, b)}
    </div>
  );
};

const CHIP_W = 130;
const Chip: React.FC<{ x: number; y: number; at: number; top: string; bot: string; t?: Num; b?: Num; dots?: boolean; ring?: boolean }> = ({ x, y, at: a, top, bot, t, b, dots, ring }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  if (p <= 0) return null;
  if (dots) return <div style={{ position: 'absolute', left: x, top: y, width: 110, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: p }}>⋯</div>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CHIP_W, height: 150, background: C.card, border: `2px solid ${C.line}`, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
      <Frac top={top} bot={bot} t={t} b={b} />
      {ring && <div style={{ position: 'absolute', inset: -6, borderRadius: 22, border: `6px solid ${GOLD}`, opacity: 0 }} />}
    </div>
  );
};

// ---------- SCENES ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const k = ease(f, c(0, 0.55), 10);
  const lab = pulse(f, c(1, 0.2), c(1, 0.6));
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 110, width: 720, height: 120, background: C.card, borderRadius: 40, boxShadow: '0 8px 24px rgba(30,40,80,0.12)', border: `3px solid ${V}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: V }}>I dare you!</div>
        <Clock size={58} />
        <div style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>before lunch</div>
      </div>
      <CardRow y={420} />
      <Pillish x={ROW_X + 150 + 170 + 190 + TIMES * 3 + 55} y={580} center at={c(0, 0.55)} color={G} size={40}>20 fractions</Pillish>
      <div style={{ position: 'absolute', left: 960, top: 290, transform: `translateX(-50%) scale(${1 + 0.15 * lab})`, opacity: ease(f, c(1, 0.1), 12), whiteSpace: 'nowrap' }}>
        <Tex tex={'n^{\\textcolor{#ef4343}{4}}+4'} size={64} color={C.muted} />
      </div>
      <div style={{ position: 'absolute', left: ROW_X + ROW_W + 30, top: 440, width: 100, height: 100, borderRadius: '50%', background: V, color: '#fff', fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, c(1, 0.6), 12) }}>?</div>
      <div style={{ display: 'none' }}>{k}</div>
    </>
  );
};

const GeneralTerm: React.FC<{ at: number; out?: number }> = ({ at: a, out }) => (
  <>
    <Slot x={560} y={610} at={a} out={out}>
      <Boxed color={V} bg={VS}><Tex tex={'\\dfrac{n^4+4}{(n^2+1)^2}'} size={72} /></Boxed>
    </Slot>
    <Pillish x={1060} y={650} at={a + 8} out={out} color={G} bg={GS} size={48}><Tex tex={'n=1,2,\\ldots,20'} size={50} /></Pillish>
  </>
);

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const shrink = ease(f, 0, 40);
  const ends = (i: number) => c(i, 0.95);
  const starts = [c(3, 0.0), c(3, 0.5), c(4, 0.0), c(4, 0.5), c(5, 0.0)];
  const pulses: [number, number][] = [[c(3, 0.0), c(3, 0.45)], [c(3, 0.5), ends(3)], [c(4, 0.0), c(4, 0.45)], [c(4, 0.5), ends(4)], [c(5, 0.0), ends(5)]];
  return (
    <>
      <CardRow y={420} o={1 - shrink} scale={1 - 0.4 * shrink} />
      <PromptCard y={95} at={0} />
      <ChoiceRow y={400} starts={starts} pulses={pulses} />
      <GeneralTerm at={c(2, 0.15)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <PromptCard y={95} at={0} />
      <ChoiceRow y={400} starts={noStarts} />
      <Slot x={0} y={600} at={c(0, 0.2)}>
        <div style={{ width: 1920, display: 'flex', justifyContent: 'center' }}><Tex tex={'\\dfrac{5}{4}\\times\\dfrac{20}{25}\\times\\dfrac{85}{100}\\times\\cdots\\times\\dfrac{160004}{160801}'} size={56} /></div>
      </Slot>
      <Pillish x={300} y={775} at={c(1, 0.12)} color={R} bg="rgba(239,67,67,0.10)" size={48}><Tex tex={'20^4=160000'} size={50} /></Pillish>
      <Pillish x={900} y={780} at={c(1, 0.55)} color={G} size={44}>hunt for cancelling</Pillish>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard y={92} at={0} />
    <ChoiceRow y={385} starts={noStarts} />
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 600px', transform: 'scale(0.7)' }}>
      <Countdown scene={scene} seconds={5} x={960} y={745} tick={TICK} />
    </div>
  </>
);

const Beads6 = (a: number) => range(6).map((k) => a + k * 8);

const Sol1List: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  const starts = [c(1, 0.55), c(2, 0.3), c(2, 0.45), c(2, 0.6), c(2, 0.75), c(2, 0.87)];
  starts[5] = c(2, 0.9);
  return (
    <>
      <Pillish x={160} y={130} at={c(0, 0.2)} color={V} size={40}>Strategy: make a list</Pillish>
      <TitleChip x={900} y={130} at={c(1, 0.1)} />
      <Beads starts={starts} />
      <Tx x={120} y={400} tex={'0^2+1=1'} at={c(1, 0.6)} out={c(3, 0)} size={56} />
      <TopRow i={0} at={c(3, 0.45)} />
      <TopRow i={1} at={c(3, 0.8)} />
      <TopRow i={2} at={c(4, 0.3)} />
      <TopRow i={3} at={c(4, 0.7)} />
    </>
  );
};

const Sol1Pattern: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const hold = [0, 0, 0, 0, 0, 0];
  const L2 = s.lines[2].frames;
  const ph = (L2 * 0.2);
  const t0 = c(2, 0.04);
  const tableO = 1 - ease(f, c(3, 0), 10);
  // neighbor highlight (L3, index 2): n = 1..4 in turn
  const phases = [1, 2, 3, 4].map((n, p) => {
    const a = t0 + p * ph;
    const o = ease(f, a, 6) * (1 - ease(f, a + ph - 6, 6));
    return { n, o };
  });
  const ex = ease(f, c(4, 0.1), 12); // example: lit beads 1,2,3
  const showAll = f >= c(2, 0) && f < c(3, 0);
  return (
    <>
      <TitleChip x={160} y={130} at={0} />
      <Pillish x={760} y={130} at={c(2, 0.82)} color={V} bg={VS} size={38}>top = left neighbor × right neighbor</Pillish>
      <Beads starts={[...hold]} />
      {TOPS.map((_, i) => <TopRow key={i} i={i} at={0} tailAt={i < 2 ? c(0, 0.45 + i * 0.25) : c(1, 0.4 + (i - 2) * 0.35)} o={tableO} />)}
      {showAll && phases.map(({ n, o }) => o > 0 && (
        <div key={n} style={{ opacity: o }}>
          <Ring k={n} color={V} o={1} />
          <Ring k={n - 1} color={G} o={1} />
          <Ring k={n + 1} color={G} o={1} />
          <Svg>
            <path d={`M ${BX(n - 1)} 374 Q ${BX(n - 1)} 445 ${BX(n) - 190} 445`} stroke={G} strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d={`M ${BX(n + 1)} 374 Q ${BX(n + 1)} 445 ${BX(n) + 190} 445`} stroke={G} strokeWidth={6} fill="none" strokeLinecap="round" />
          </Svg>
          <div style={{ position: 'absolute', left: BX(n) - 190, top: 405, width: 380, height: 80, whiteSpace: 'nowrap', borderRadius: 18, background: GS, border: `4px solid ${G}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={`${g(n - 1)}\\times${g(n + 1)}=${g(n - 1) * g(n + 1)}`} size={50} />
          </div>
        </div>
      ))}
      <Swap x={960} y={410} center size={60} items={[[c(3, 0.05), '\\dfrac{' + col(G, '\\text{left}') + '\\times' + col(V, '\\text{right}') + '}{\\text{middle}\\times\\text{middle}}=\\dfrac{' + col(G, '\\text{left}') + '}{\\text{middle}}\\times\\dfrac{' + col(V, '\\text{right}') + '}{\\text{middle}}']]} />
      {ex > 0 && <><Ring k={1} color={G} o={ex} /><Ring k={2} color={V} o={ex} /><Ring k={3} color={G} o={ex} /></>}
      <Tx x={960} y={620} center tex={'\\dfrac{20}{25}=' + col(G, '\\dfrac{2}{5}') + '\\times' + col(V, '\\dfrac{10}{5}')} at={c(4, 0.2)} size={64} />
      <Tx x={1250} y={655} tex={'2\\times10=20,\\;5\\times5=25'} at={c(4, 0.55)} size={46} color={C.muted} />
    </>
  );
};

const LX = [260, 420, 580];
const LAST_X = 860;

const Sol1Chains: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const YL = 345;
  const YR = 580;
  // left chain strike phases (line 2, index 1)
  const l1 = sub(f, c(1, 0.15), c(1, 0.28));
  const l2 = sub(f, c(1, 0.38), c(1, 0.5));
  const l3 = sub(f, c(1, 0.6), c(1, 0.72));
  const lg = sub(f, c(1, 0.8), c(1, 0.9));
  const lgLast = sub(f, c(2, 0.3), c(2, 0.45));
  // right chain
  const r1 = sub(f, c(4, 0.15), c(4, 0.28));
  const r2 = sub(f, c(4, 0.38), c(4, 0.5));
  const r3 = sub(f, c(4, 0.6), c(4, 0.72));
  const rg = sub(f, c(4, 0.8), c(4, 0.9));
  const rgLast = sub(f, c(5, 0.45), c(5, 0.6));
  const rc = sub(f, c(5, 0.62), c(5, 0.78));
  return (
    <>
      <Slot x={960 - 380} y={115} at={4} gap={20}>
        <Tex tex={'\\dfrac{n^4+4}{(n^2+1)^2}='} size={64} />
        <Tex tex={col(G, '\\dfrac{\\text{left}}{\\text{middle}}') + '\\times' + col(V, '\\dfrac{\\text{right}}{\\text{middle}}')} size={64} />
      </Slot>
      <Note x={260} y={YL - 52} at={c(0, 0.0)} color={G} size={38} weight={900}>left ÷ middle</Note>
      <Chip x={LX[0]} y={YL} at={c(0, 0.25)} top="1" bot="2" t={{ gold: lg }} b={{ strike: l1 }} />
      <Chip x={LX[1]} y={YL} at={c(0, 0.45)} top="2" bot="5" t={{ strike: l1 }} b={{ strike: l2 }} />
      <Chip x={LX[2]} y={YL} at={c(0, 0.65)} top="5" bot="10" t={{ strike: l2 }} b={{ strike: l3 }} />
      <Chip x={740} y={YL} at={c(0, 0.8)} top="" bot="" dots />
      <Note x={705} y={YL + 158} at={c(1, 0.62)} color={C.muted} size={34}>all cancel</Note>
      <Chip x={LAST_X} y={YL} at={c(2, 0.0)} top="362" bot="401" t={{ strike: 1 }} b={{ gold: lgLast }} />
      <Swap x={1030} y={YL + 20} size={64} items={[[c(2, 0.55), '=\\dfrac{1}{401}', G]]} />
      <Tx x={1330} y={YL + 40} tex={'20^2+1=401'} at={c(2, 0.2)} size={46} color={C.muted} />

      <Note x={260} y={YR - 52} at={c(3, 0.0)} color={V} size={38} weight={900}>right ÷ middle</Note>
      <Chip x={LX[0]} y={YR} at={c(3, 0.25)} top="5" bot="2" t={{ strike: r1 }} b={{ gold: rg }} />
      <Chip x={LX[1]} y={YR} at={c(3, 0.45)} top="10" bot="5" t={{ strike: r2 }} b={{ strike: r1 }} />
      <Chip x={LX[2]} y={YR} at={c(3, 0.65)} top="17" bot="10" t={{ strike: r3 }} b={{ strike: r2 }} />
      <Chip x={740} y={YR} at={c(3, 0.8)} top="" bot="" dots />
      <Note x={705} y={YR + 158} at={c(4, 0.62)} color={C.muted} size={34}>all cancel</Note>
      <Chip x={LAST_X} y={YR} at={c(5, 0.0)} top="442" bot="401" t={{ gold: rgLast }} b={{ strike: 1 }} />
      {rc > 0 && <div style={{ position: 'absolute', left: LX[0] - 6, top: YR + 90, width: CHIP_W + 12, height: 62, borderRadius: 18, border: `6px solid ${GOLD}`, opacity: rc }} />}
      <Swap x={1030} y={YR + 20} size={64} items={[[c(5, 0.85), '=\\dfrac{442}{2}', V], [c(6, 0.45), '=\\dfrac{442}{2}=221', V]]} />
      <Tx x={1530} y={YR + 40} tex={'21^2+1=442'} at={c(5, 0.35)} size={46} color={C.muted} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <ChoiceRow y={140} starts={noStarts} check={{ i: 1, at: c(1, 0.86) }} />
      <Tx x={960} y={340} center tex={'\\dfrac{1}{401}\\times221'} at={c(0, 0.45)} size={80} />
      <Slot x={960 - 270} y={590} at={c(1, 0.3)}>
        <Boxed color={C.green} bg="rgba(33,196,93,0.12)"><Tex tex={'=\\dfrac{221}{401}'} size={90} /></Boxed>
      </Slot>
      <Chime at={c(1, 0.9)} />
    </>
  );
};

const Sol2Factor: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const hl = ease(f, c(0, 0.25), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 165, borderRadius: 14, padding: '2px 14px', background: `rgba(12,194,129,${0.2 * hl})` }}>
        <Tex tex={'n^4+4'} size={64} />
      </div>
      <Pillish x={620} y={178} at={c(0, 0.55)} color={V} size={38}>why?</Pillish>
      <Tx x={260} y={280} tex={'n^4=(n^2)^2'} at={c(1, 0.15)} />
      <Tx x={260} y={390} tex={'n^4' + col(G, '+4n^2') + '+4=(n^2+2)^2'} at={c(2, 0.15)} />
      <Swap x={260} y={500} items={[
        [c(3, 0.05), 'n^4+4=(n^2+2)^2' + col(R, '-4n^2')],
        [c(3, 0.6), 'n^4+4=(n^2+2)^2-(2n)^2'],
      ]} />
      <Note x={1130} y={420} at={c(3, 0.05)} out={c(4, 0.0)} color={R} size={38}>take it away</Note>
      <Tx x={1130} y={510} tex={'4n^2=(2n)^2'} at={c(3, 0.55)} size={52} color={C.ink} />
      <div style={{ position: 'absolute', left: 1130, top: 265, width: 730, whiteSpace: 'nowrap', opacity: ease(f, c(4, 0.1), 12), background: C.card, borderRadius: 20, boxShadow: '0 6px 20px rgba(30,40,80,0.1)', padding: '10px 24px 14px', transform: `translateY(${(1 - ease(f, c(4, 0.1), 12)) * 18}px)` }}>
        <Tex tex={'p^2-q^2=(p-q)(p+q)'} size={52} color={C.muted} />
      </div>
      <Tx x={1130} y={385} tex={'p=n^2+2,\\;q=2n'} at={c(4, 0.45)} size={48} color={C.muted} />
      <Slot x={260} y={670} at={c(5, 0.25)} gap={16}>
        <Tex tex={'n^4+4='} size={62} />
        <Boxed color={G} bg={GS}><Tex tex={'n^2-2n+2'} size={62} /></Boxed>
        <Boxed color={V} bg={VS}><Tex tex={'n^2+2n+2'} size={62} /></Boxed>
      </Slot>
    </>
  );
};

const Sol2Neighbors: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const XL = 630;
  const XM = 870;
  const XR = 1110;
  const Bd: React.FC<{ x: number; tex: string; color: string; at: number; lab: string; mid?: boolean }> = ({ x, tex, color, at: a, lab, mid }) => {
    const p = ease(f, a, 12);
    if (p <= 0) return null;
    return (
      <div style={{ opacity: p }}>
        <div style={{ position: 'absolute', left: x - 75, top: 510, width: 150, height: 150, borderRadius: '50%', background: C.card, border: `6px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: mid ? `0 0 26px ${color}` : undefined }}>
          <Tex tex={tex} size={44} />
        </div>
        <div style={{ position: 'absolute', left: x - 140, top: 672, width: 280, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 40, fontWeight: 800, color }}>{lab}</div>
      </div>
    );
  };
  const arrow = (x: number, color: string, a: number) => {
    const p = ease(f, a, 12);
    return p > 0 ? <Svg><path d={`M ${x} 385 V 500`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" opacity={p} /><path d={`M ${x - 18} 482 L ${x} 505 L ${x + 18} 482`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} /></Svg> : null;
  };
  return (
    <>
      <Slot x={130} y={140} at={0} gap={0}>
        <div style={{ width: 290 }}><Tex tex={'n^4+4='} size={62} /></div>
        <div style={{ width: 420, display: 'flex', justifyContent: 'center' }}><Boxed color={G} bg={GS}><Tex tex={'n^2-2n+2'} size={62} /></Boxed></div>
        <div style={{ width: 60 }} />
        <div style={{ width: 420, display: 'flex', justifyContent: 'center' }}><Boxed color={V} bg={VS}><Tex tex={'n^2+2n+2'} size={62} /></Boxed></div>
      </Slot>
      <Tx x={XL} y={280} center tex={'=(n-1)^2+1'} at={c(0, 0.2)} size={56} color={G} />
      <Tx x={XR} y={280} center tex={'=(n+1)^2+1'} at={c(1, 0.2)} size={56} color={V} />
      {arrow(XL, G, c(0, 0.5))}
      {arrow(XR, V, c(1, 0.5))}
      <Bd x={XL} tex={'n-1'} color={G} at={c(0, 0.55)} lab="left neighbor" />
      <Bd x={XM} tex={'n'} color="#b5a6ff" at={c(0, 0.8)} lab="middle" mid />
      <Bd x={XR} tex={'n+1'} color={V} at={c(1, 0.55)} lab="right neighbor" />
      <GreenCheck x={1400} y={500} at={c(2, 0.15)} size={80} />
      <Note x={1500} y={512} at={c(2, 0.2)} color={C.green} size={40} weight={900}>works for</Note>
      <Note x={1500} y={560} at={c(2, 0.2)} color={C.green} size={40} weight={900}>every n</Note>
      <Pillish x={140} y={748} at={c(3, 0.3)} color={V} bg={VS} size={40}>x⁴ + 4 won’t factor? Build a square, then difference of squares.</Pillish>
      <Chime at={c(2, 0.92)} />
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; at: number; letter: string; value: string; children: React.ReactNode }> = ({ x, y, at: a, letter, value, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 780, height: 345, borderRadius: 24, background: 'rgba(239,67,67,0.07)', border: `3px solid ${R}`, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 8, top: 22, width: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div style={{ background: R, color: '#fff', borderRadius: 999, width: 62, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>{letter}</div>
        <Tex tex={value} size={56} />
      </div>
      {children}
    </div>
  );
};

const Rowx: React.FC<{ y: number; label?: string; color: string; tex: string; ghost?: boolean; note?: string }> = ({ y, label, color, tex, ghost, note }) => (
  <div style={{ position: 'absolute', left: 190, top: y, width: 575, height: 128, borderRadius: 16, border: `3px ${ghost ? 'dashed' : 'solid'} ${color}`, background: ghost ? 'transparent' : color === G ? GS : color === V ? VS : 'rgba(51,51,51,0.05)', display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', whiteSpace: 'nowrap' }}>
    {label && <div style={{ fontSize: 48, fontWeight: 900, color, opacity: ghost ? 0.6 : 1 }}>{label}</div>}
    <div style={{ opacity: ghost ? 0.3 : 1 }}><Tex tex={tex} size={50} /></div>
    {note && <div style={{ fontSize: 48, fontWeight: 900, color: R, marginLeft: 'auto' }}>{note}</div>}
  </div>
);

const Traps: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <TrapCard x={160} y={120} at={c(0, 0.05)} letter="A" value={'\\dfrac{1}{401}'}>
        <Rowx y={44} label="left" color={G} tex={'=\\dfrac{1}{401}'} />
        <Rowx y={192} label="right" color={V} tex={'=221'} ghost note="no ×221" />
      </TrapCard>
      <TrapCard x={980} y={120} at={c(1, 0.05)} letter="E" value={'221'}>
        <Rowx y={44} label="left" color={G} tex={'=\\dfrac{1}{401}'} ghost note="dropped" />
        <Rowx y={192} label="right" color={V} tex={'=221'} />
      </TrapCard>
      <TrapCard x={160} y={480} at={c(2, 0.05)} letter="D" value={'\\dfrac{442}{401}'}>
        <Rowx y={44} label="right" color={V} tex={'=\\dfrac{442}{' + col(R, '\\cancel{2}') + '}'} note="forgot ÷ 2" />
        <Rowx y={192} color={C.ink} tex={'\\dfrac{1}{401}\\times442=\\dfrac{442}{401}'} />
      </TrapCard>
      <TrapCard x={980} y={480} at={c(3, 0.05)} letter="C" value={'\\dfrac{401}{724}'}>
        <Rowx y={44} color={C.ink} tex={'\\dfrac{1}{362}\\times\\dfrac{401}{2}=\\dfrac{401}{724}'} />
        <div style={{ position: 'absolute', left: 190, top: 184, opacity: ease(f, c(4, 0.1), 12), whiteSpace: 'nowrap' }}><Tex tex={'19^2+1=362'} size={50} color={C.muted} /></div>
        <div style={{ position: 'absolute', left: 190, top: 250, opacity: ease(f, c(4, 0.1), 12), whiteSpace: 'nowrap' }}><Tex tex={'20^2+1=401'} size={50} color={C.muted} /></div>
        <div style={{ position: 'absolute', left: 560, top: 188, border: `3px dashed ${R}`, borderRadius: 16, padding: '0 8px', fontSize: 48, fontWeight: 900, color: R, opacity: ease(f, c(3, 0.3), 12), whiteSpace: 'nowrap' }}>no n=20</div>
        <Note x={562} y={256} at={c(4, 0.6)} color={G} size={48} weight={900}>up to 20</Note>
      </TrapCard>
    </>
  );
};

const VARIANT = '\\displaystyle\\prod_{n=1}^{10}\\dfrac{n^4+4}{(n^2+1)^2}=\\;?';

const Variant: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <PromptCard y={200} at={c(0, 0.1)} tex={VARIANT} label="" w={1100} />
      <Pillish x={960} y={540} center at={c(0, 0.5)} color={G} bg={GS} size={60}>n = 1 to 10</Pillish>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <PromptCard y={92} at={0} tex={VARIANT} label="" w={1100} />
    <Pillish x={960} y={400} center at={0} color={G} bg={GS} size={48}>n = 1 to 10</Pillish>
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 600px', transform: 'scale(0.7)' }}><Countdown scene={scene} seconds={5} x={960} y={703} tick={TICK} /></div>
  </>
);

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Note x={260} y={140} at={0} color={G} size={38} weight={900}>left ÷ middle</Note>
      <Tx x={260} y={190} tex={'\\dfrac{1}{2}\\times\\dfrac{2}{5}\\times\\cdots\\times\\dfrac{82}{101}'} at={c(0, 0.05)} size={56} />
      <Swap x={1010} y={196} items={[[c(0, 0.6), '=\\dfrac{1}{101}', G]]} size={62} />
      <Tx x={1300} y={215} tex={'10^2+1=101'} at={c(0, 0.45)} size={46} color={C.muted} />
      <Note x={260} y={380} at={c(1, 0.0)} color={V} size={38} weight={900}>right ÷ middle</Note>
      <Tx x={260} y={430} tex={'\\dfrac{5}{2}\\times\\dfrac{10}{5}\\times\\cdots\\times\\dfrac{122}{101}'} at={c(1, 0.05)} size={56} />
      <Swap x={1010} y={436} size={62} items={[[c(1, 0.6), '=\\dfrac{122}{2}', V], [c(2, 0.35), '=\\dfrac{122}{2}=61', V]]} />
      <Tx x={1500} y={380} tex={'11^2+1=122'} at={c(1, 0.45)} size={46} color={C.muted} />
      <Slot x={960 - 380} y={650} at={c(3, 0.3)}>
        <Boxed color={C.green} bg="rgba(33,196,93,0.12)"><Tex tex={'\\dfrac{1}{101}\\times61=\\dfrac{61}{101}'} size={80} /></Boxed>
      </Slot>
      <Chime at={c(3, 0.92)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const card = (y: number, h: number, a: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 120, top: y, width: 1680, height: h, borderRadius: 24, background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, a, 14) }}>{children}</div>
  );
  return (
    <>
      {card(110, 290, c(0, 0.05),
        <>
          <Note x={40} y={14} at={c(0, 0.05)} size={38} color={V}>Rule 1: add and subtract a square</Note>
          <Tx x={60} y={80} tex={'n^4+4=(n^2+2)^2-(2n)^2'} at={c(0, 0.3)} size={62} />
          <Tx x={60} y={185} tex={'=' + col(G, '(n^2-2n+2)') + col(V, '(n^2+2n+2)')} at={c(0, 0.6)} size={62} />
        </>)}
      {card(430, 400, c(1, 0.05),
        <>
          <Note x={40} y={14} at={c(1, 0.05)} size={38} color={V}>Rule 2: neighbors make two chains</Note>
          <Slot x={140} y={90} at={c(1, 0.2)} gap={30}>
            <Boxed color={G} bg={GS}><Tex tex={'(n-1)^2+1'} size={50} /></Boxed>
            <Tex tex={'\\times'} size={56} />
            <Boxed color={V} bg={VS}><Tex tex={'(n+1)^2+1'} size={50} /></Boxed>
            <Tex tex={'\\ \\text{over}\\ '} size={44} color={C.muted} />
            <Boxed color="#b5a6ff" bg="rgba(181,166,255,0.2)"><Tex tex={'(n^2+1)^2'} size={50} /></Boxed>
          </Slot>
          <Slot x={140} y={225} at={c(1, 0.55)} gap={40}>
            <Boxed color={G} bg={GS}><Tex tex={'\\dfrac{\\text{first top}}{\\text{last bottom}}'} size={48} /></Boxed>
            <Tex tex={'\\times'} size={56} />
            <Boxed color={V} bg={VS}><Tex tex={'\\dfrac{\\text{last top}}{\\text{first bottom}}'} size={48} /></Boxed>
          </Slot>
        </>)}
      <SignOff start={at(s, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': Sol1List,
  'sol1-pattern': Sol1Pattern,
  'sol1-chains': Sol1Chains,
  'sol1-answer': Sol1Answer,
  'sol2-factor': Sol2Factor,
  'sol2-neighbors': Sol2Neighbors,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap + the product, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: C.red }}>1/401?</span>]}>
    <div style={{ background: C.card, borderRadius: 30, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      <Tex tex={'\\prod_{n=1}^{20}\\dfrac{n^4+4}{(n^2+1)^2}'} size={80} />
      <Tex tex={'\\dfrac{5}{4}\\times\\dfrac{20}{25}\\times\\cdots'} size={56} color={C.muted} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void Sequence; void col;
