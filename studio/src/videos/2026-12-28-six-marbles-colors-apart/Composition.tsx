import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Confetti, Pill, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-six-marbles-colors-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const R = String.raw;
const INF = 1e9;
const RED = C.red;
const GOOD = C.green;
const GREY = '#8a91a0';
const GLUE = '#fbbf24';
const DARK = '#333333';
const MC: Record<string, string> = { R: '#e5484d', B: '#3b82f6', G: '#22a55b', Y: '#f5c518' };
const FR = [R`\dfrac{8}{45}`, R`\dfrac{4}{15}`, R`\dfrac{3}{10}`, R`\dfrac{1}{3}`, R`\dfrac{2}{5}`];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase). Throws if it isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const WF = (s: Scene) => (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(s, i, phrase, skip, off, nth);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- basics ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Over: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.25} />
  </Sequence>
);
/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Marble: React.FC<{ x: number; y: number; c: string; r?: number; o?: number; s?: number; sub?: string }> = ({ x, y, c, r = 56, o = 1, s = 1, sub }) => (
  <div
    style={{
      position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: MC[c], opacity: o, transform: `scale(${s})`,
      boxShadow: 'inset -6px -8px 0 rgba(0,0,0,0.13), 0 4px 10px rgba(30,40,80,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: r >= 50 ? 52 : 48, fontWeight: 900, color: c === 'Y' ? DARK : '#fff',
    }}
  >
    {c}
    {sub && <span style={{ position: 'absolute', left: 0, width: 2 * r, top: 2 * r - 2, textAlign: 'center', fontSize: 48, fontWeight: 800, color: GREY }}>{sub}</span>}
  </div>
);

/** "R R [BB] G": single marbles and glued pairs [XY]. pitch = centre distance of loose marbles (0 = packed). Returns marble centres and outline centres. */
const layout = (spec: string, r = 56, pitch = 0, x0 = 170) => {
  const ms: { c: string; x: number }[] = [];
  const os: number[] = [];
  let cur = x0 - r;
  const gap = pitch ? pitch - 2 * r : (50 * r) / 56;
  for (const t of spec.split(' ')) {
    if (t[0] === '[') {
      const cx = cur + 2.143 * r;
      os.push(cx);
      ms.push({ c: t[1], x: cx - r }, { c: t[2], x: cx + r });
      cur += 4.286 * r + gap;
    } else {
      ms.push({ c: t, x: cur + r });
      cur += 2 * r + gap;
    }
  }
  return { ms, os };
};
const Outline: React.FC<{ cx: number; y: number; r?: number; o?: number }> = ({ cx, y, r = 56, o = 1 }) => (
  <div style={{ position: 'absolute', left: cx - 2.143 * r, top: y - 1.143 * r, width: 4.286 * r, height: 2.286 * r, boxSizing: 'border-box', borderRadius: 0.5 * r, border: `4px dashed ${GLUE}`, background: 'rgba(251,191,36,0.16)', opacity: o }} />
);

/** A row of marbles / glued pieces. `to` morphs it into another layout of the same marbles (p = 0..1). */
const Pcs: React.FC<{ spec: string; y: number; r?: number; pitch?: number; x0?: number; start?: number; stag?: number; o?: number; to?: string; p?: number; subs?: string[]; sc?: (i: number) => number }> = ({
  spec, y, r = 56, pitch = 0, x0 = 170, start, stag = 5, o = 1, to, p = 0, subs, sc,
}) => {
  const f = useCurrentFrame();
  const a = layout(spec, r, pitch, x0);
  const b = to ? layout(to, r, 0, x0) : a;
  return (
    <>
      {b.os.map((cx, i) => <Outline key={i} cx={cx} y={y} r={r} o={o * (to ? p : 1) * (start === undefined ? 1 : ease(f, start + stag * 2 * i, 8))} />)}
      {a.ms.map((m, i) => {
        const oo = start === undefined ? o : o * ease(f, start + stag * i, 8);
        const lift = start === undefined ? 0 : (1 - ease(f, start + stag * i, 8)) * 18;
        return <Marble key={i} x={m.x + (b.ms[i].x - m.x) * p} y={y + lift} c={m.c} r={r} o={oo} sub={subs?.[i]} s={sc ? sc(i) : 1} />;
      })}
    </>
  );
};

const TickSvg: React.FC<{ cx: number; cy: number; s?: number; start: number; color?: string }> = ({ cx, cy, s = 44, start, color = GOOD }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return <path d={`M ${cx - 0.38 * s} ${cy + 0.02 * s} L ${cx - 0.1 * s} ${cy + 0.3 * s} L ${cx + 0.4 * s} ${cy - 0.3 * s}`} stroke={color} strokeWidth={0.17 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`} />;
};
const XSvg: React.FC<{ cx: number; cy: number; s?: number; start: number }> = ({ cx, cy, s = 44, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  const h = s * 0.4;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`} stroke={RED} strokeWidth={0.17 * s} strokeLinecap="round">
      <path d={`M ${cx - h} ${cy - h} L ${cx + h} ${cy + h}`} />
      <path d={`M ${cx + h} ${cy - h} L ${cx - h} ${cy + h}`} />
    </g>
  );
};
/** Dark bracket under a touching pair + red X. */
const Touch: React.FC<{ x1: number; x2: number; y: number; start: number }> = ({ x1, x2, y, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <path d={`M ${x1} ${y} V ${y + 18} H ${x2} V ${y}`} stroke={DARK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 8)} />
      <XSvg cx={(x1 + x2) / 2} cy={y + 70} s={56} start={start + 4} />
    </>
  );
};
const Arc: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; rise?: number }> = ({ x1, x2, y, color, start, rise = 46 }) => {
  const f = useCurrentFrame();
  const len = 700;
  const p = ease(f, start, 14);
  return <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - rise * 2} ${x2} ${y}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={p > 0 ? 1 : 0} />;
};
const Line: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string; w?: number; o?: number; dash?: string }> = ({ x1, y1, x2, y2, start, color = GREY, w = 6, o = 1, dash }) => {
  const f = useCurrentFrame();
  return <path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={ease(f, start, 10) * o} />;
};

// ---------- maths and labels ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; box?: string; o?: number; center?: boolean }> = ({ x, y, tex, start, size = 60, color, box, o = 1, center }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: (fu.opacity as number) * o, transform: `${center ? 'translateX(-50%) ' : ''}${fu.transform ?? ''}`, ...(box && { border: `5px solid ${box}`, borderRadius: 20, padding: '6px 22px', background: '#fff' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** Several KaTeX parts on one baseline, each showing at its own frame (a total shows only when said). */
const Parts: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; box?: string; o?: number; gap?: number }> = ({ x, y, parts, size = 60, color, box, o = 1, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: o * ease(f, Math.min(...parts.map((q) => q[1])), 6), ...(box && { border: `5px solid ${box}`, borderRadius: 20, padding: '14px 22px', background: '#fff' }) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; children: React.ReactNode; out?: number; pulse?: number }> = ({ x, y, w, h = 76, start, color = C.line, children, out, pulse = 0 }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: (fu.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)), transform: `${fu.transform ?? ''} scale(${1 + 0.06 * pulse})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {children}
    </div>
  );
};
/** Answer choices A-E. `lit[i]` = frame the chip is read (green-violet outline); `ok` = [index, frame] gets a green outline and check. */
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; gap?: number; lit?: (i: number) => number; ok?: [number, number]; size?: number }> = ({ x, y, start, w = 300, gap = 24, lit, ok, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {FR.map((v, i) => {
        const good = ok && ok[0] === i && f >= ok[1];
        const l = lit ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lit(i)) / 24))) : 0;
        return (
          <Chip key={v} x={x + i * (w + gap)} y={y} w={w} h={160} start={start(i)} color={good ? GOOD : l > 0.05 ? C.violet : C.line} pulse={Math.max(l, good ? Math.max(0, pop(f, ok![1]) - 0.6) : 0)}>
            <span style={{ color: GREY, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
            {good && <span style={{ color: GOOD, fontSize: 56 }}>✓</span>}
          </Chip>
        );
      })}
    </>
  );
};
const Strike: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => (
  <Over><Line x1={x1} y1={y1} x2={x2} y2={y2} start={start} color={RED} w={12} /></Over>
);
const Tag: React.FC<{ x: number; y: number; start: number; color: string; end?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, end = INF, children, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <Pill x={x} y={y} color={color} style={{ fontSize: size, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})`, whiteSpace: 'nowrap' }}>{children}</Pill>;
};
const Cap: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; color?: string; weight?: number; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, w = 700, color = GREY, weight = 800, size = 48, center, children }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={center ? 'center' : 'left'} style={{ opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</Text>
  );
};

/** Highlight that never changes the font weight, so the card text doesn't reflow. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(useCurrentFrame(), on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat' }}>{children}</span>
);
const QCard: React.FC<{ marks?: [number, number]; text?: 'main' | 'variant'; o?: number }> = ({ marks = [-100, -100], text = 'main', o = 1 }) => (
  <div style={{ position: 'absolute', left: 100, top: 122, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '14px 38px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    {text === 'main' ? (
      <>
        <span>A bag has 2 red, 2 blue and 2 green marbles. All six are drawn one at a time at random without replacement. What is the probability that no two marbles drawn </span>
        <Hl on={marks[0]}>one right after the other</Hl>
        <span> are </span>
        <Hl on={marks[1]}>the same color</Hl>
        <span>?</span>
      </>
    ) : (
      <span>A bag has 2 red, 2 blue, 1 green and 1 yellow marble. All six are drawn one at a time at random. What is the probability that no two marbles in a row are the same color?</span>
    )}
  </div>
);

/** The bag: a body and a tied neck; marbles are drawn separately on top. */
const Bag: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: 'absolute', left: x + w / 2 - 70, top: y, width: 140, height: 70, borderRadius: 24, background: '#c79a62', border: '4px solid #a97c46' }} />
    <div style={{ position: 'absolute', left: x, top: y + 50, width: w, height: h - 50, borderRadius: 70, background: '#ecdcc0', border: '5px solid #c79a62', boxSizing: 'border-box' }} />
  </div>
);
/** Marble k (0..5) in the bag: 3 columns x 2 rows. */
const bagXY = (cx: number, cy: number, k: number) => ({ x: cx + 130 * ((k % 3) - 1), y: cy + 70 * (k < 3 ? -1 : 1) });

const Slots: React.FC<{ y: number; n?: number; o?: number }> = ({ y, n = 6, o = 1 }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <div key={i} style={{ position: 'absolute', left: 170 + 170 * i - 56, top: y - 56, width: 112, height: 112, borderRadius: '50%', border: `4px dashed ${C.line}`, boxSizing: 'border-box', opacity: o }} />
    ))}
  </>
);

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const zero = w(0, 'zero');
  const nm = w(1, 'no match');
  const card = scene.lines[1].from + 20;
  return (
    <Bg>
      <QCard o={ease(f, card, 10)} marks={[INF, INF]} />
      <Pcs spec="R B G R G B" y={500} pitch={170} />
      <Over>
        {[0, 1, 2, 3, 4].map((j) => <TickSvg key={j} cx={255 + 170 * j} cy={610} s={64} start={nm + 6 * j} />)}
      </Over>
      <Parts x={1190} y={465} parts={[['90', w(0, 'ninety')], ['-', w(0, 'minus')], ['3', w(0, 'three')], [R`\times 30`, w(0, 'thirty')], [R`= \textcolor{#ef4343}{0}`, zero]]} />
      <div style={{ position: 'absolute', left: 1700, top: 420, fontSize: 120, fontWeight: 900, color: RED, opacity: ease(f, zero + 8, 8), transform: `scale(${pop(f, zero + 8)})` }}>?</div>
      <ChRow x={100} y={680} w={230} gap={14} size={56} start={(i) => card + 6 * i} />
    </Bg>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const c0 = scene.lines[1].from;
  const t0 = w(2, 'drawn');
  const order = [0, 2, 4, 1, 5, 3]; // bag index drawn 1st..6th: R B G R G B
  const letters = 'RRBBGG';
  const pairAt = [w(1, 'two red'), w(1, 'two blue'), w(1, 'two green')];
  return (
    <Bg>
      <Text x={700} y={445} w={1100} size={80} weight={900} color={C.violet} align="center" style={{ opacity: ease(f, 4, 10) * (1 - ease(f, c0 - 8, 8)) }}>Hi, I&apos;m Vantee!</Text>
      <QCard marks={[w(3, 'one right after'), w(3, 'same color')]} />
      <Slots y={500} o={ease(f, scene.lines[2].from, 10)} />
      <Bag x={1380} y={380} w={440} h={400} o={ease(f, c0, 10)} />
      {letters.split('').map((c, k) => {
        const d = order.indexOf(k);
        const p = ease(f, t0 + 14 * d, 22);
        const s = bagXY(1600, 605, k);
        const tx = 170 + 170 * d;
        const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pairAt[Math.floor(k / 2)]) / 22)));
        return <Marble key={k} x={s.x + (tx - s.x) * p} y={s.y + (500 - s.y) * p - 70 * Math.sin(Math.PI * p)} c={c} s={1 + 0.14 * pulse} o={ease(f, c0 + 6, 8)} />;
      })}
      <Cap x={100} y={600} start={w(3, 'one right after')} w={1100} color={C.violet} size={52}>never the same color twice in a row</Cap>
      <ChRow x={100} y={680} w={230} gap={14} size={56} start={() => -100} lit={(i) => [w(4, 'choice a'), w(4, 'choice b'), w(4, 'choice c'), w(5, 'choice d'), w(5, 'choice e')][i]} />
    </Bg>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const ps = layout('R B G R G B', 56, 170);
  const twins: [number, number][] = [[0, 3], [1, 5], [2, 4]];
  const cols = ['R', 'B', 'G'];
  return (
    <Bg>
      <QCard />
      <Pcs spec="R B G R G B" y={520} pitch={170} />
      {ps.ms.map((m, i) => (
        <Text key={i} x={m.x} y={578} w={100} size={48} weight={800} color={GREY} align="center" style={{ opacity: ease(f, w(0, 'order') + 6 * i, 8) }}>{i + 1}</Text>
      ))}
      <Over>
        {twins.map(([a, b], j) => <Arc key={j} x1={ps.ms[a].x} x2={ps.ms[b].x} y={450} rise={20 + 12 * (b - a)} color={MC[cols[j]]} start={w(1, 'same color', 0, 6 * j)} />)}
      </Over>
      <Tag x={1200} y={500} start={w(1, 'never touch')} color={RED}>never touch</Tag>
      <ChRow x={100} y={680} w={230} gap={14} size={56} start={() => -100} />
    </Bg>
  );
};

const PauseQ: React.FC<{ scene: Scene; spec: string; variant?: boolean }> = ({ scene, spec, variant }) => (
  <Bg>
    <QCard text={variant ? 'variant' : 'main'} />
    <Pcs spec={spec} y={520} pitch={170} />
    {!variant && <ChRow x={100} y={680} w={230} gap={14} size={56} start={() => -100} />}
    <Countdown scene={scene} seconds={5} x={1560} y={598} tick={TICK} />
  </Bg>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} spec="R R B B G G" />;

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const Y = 350;
  const subs = f >= w(1, 'different');
  const sw = [0, 1, 2].map((j) => ease(f, w(2, 'swap', 0, 22 * j), 20));
  const base = layout('R R B B G G', 56, 170);
  const pos = base.ms.map((m, i) => {
    const j = Math.floor(i / 2);
    const q = sw[j];
    const other = base.ms[i % 2 === 0 ? i + 1 : i - 1].x;
    return { x: m.x + (other - m.x) * q, lift: (i % 2 === 0 ? -1 : 1) * 44 * Math.sin(Math.PI * q) };
  });
  const sub = ['1', '2', '1', '2', '1', '2'];
  return (
    <Bg>
      <Pill x={100} y={140} color={C.violet} style={{ opacity: ease(f, w(0, 'count every row'), 10), fontSize: 48 }}>All rows − bad rows</Pill>
      {base.ms.map((m, i) => <Marble key={i} x={pos[i].x} y={Y + pos[i].lift} c={m.c} sub={subs ? sub[i] : undefined} o={ease(f, w(0, 'count every row') + 5 * i, 8)} />)}
      <Parts x={1200} y={200} parts={[['6!', w(1, 'six factorial')], ['= 720', w(1, 'seven hundred twenty')]]} />
      <Parts x={1200} y={330} parts={[[R`\div 2`, w(2, 'two')], [R`\div 2`, w(2, 'three')], [R`\div 2`, w(2, 'times')]]} />
      <Parts x={1200} y={430} parts={[[R`\dfrac{720}{8}`, w(3, 'seven hundred twenty')], ['= 90', w(3, 'ninety')]]} box={GREY} />
      <Pcs spec="R B G R G B" y={650} pitch={170} start={w(4, 'every color row')} stag={4} />
      <Cap x={1200} y={625} start={w(4, 'eight of those')} w={650} size={52} color={C.violet}>8 orders each</Cap>
      <Cap x={170} y={760} start={w(4, 'equally likely')} w={1100} size={52} color={GOOD}>all 90 equally likely</Cap>
    </Bg>
  );
};

const Chips3: React.FC<{ y: number; start: (i: number) => number; out?: number; pulse?: (i: number) => number}> = ({ y, start, out, pulse }) => (
  <>
    {(['R', 'B', 'G'] as const).map((c, i) => (
      <Chip key={c} x={100 + 560 * i} y={y} w={540} h={86} start={start(i)} color={MC[c]} out={out} pulse={pulse ? pulse(i) : 0}>
        <span style={{ color: MC[c], fontSize: 52, fontWeight: 900 }}>{['reds', 'blues', 'greens'][i]}</span> touch: <span style={{ fontSize: 52 }}>30</span>
      </Chip>
    ))}
  </>
);

const SolGlue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const Y = 270;
  const g = w(0, 'glue');
  const p = ease(f, g, 24);
  const pk = layout('[RR] B B G G', 56, 0);
  return (
    <Bg>
      <Pcs spec="R R B B G G" y={Y} pitch={170} to="[RR] B B G G" p={p} />
      <Cap x={100} y={410} start={w(1, 'five pieces')} w={700}>5 pieces</Cap>
      <Over>
        {[1, 2].map((j) => <Arc key={j} x1={pk.ms[2 * j].x} x2={pk.ms[2 * j + 1].x} y={Y - 70} rise={24} color={DARK} start={w(2, 'two loose pairs', 0, 6 * (j - 1))} />)}
      </Over>
      <Cap x={1200} y={120} start={w(0, 'say')} w={680} color={RED} size={52}>reds touch</Cap>
      <Parts x={1200} y={200} parts={[['5!', w(2, 'five factorial')], ['= 120', w(2, 'hundred twenty')]]} />
      <Parts x={1200} y={310} parts={[[R`\div 2`, w(2, 'two loose pairs')], [R`\div 2`, w(2, 'pairs')], [R`= \div 4`, w(2, 'four')]]} />
      <Parts x={1200} y={410} parts={[[R`\dfrac{120}{4}`, w(2, 'divide by four')], ['= 30', w(2, 'thirty bad')]]} box={RED} />
      <Chips3 y={620} start={(i) => [w(2, 'thirty bad'), w(3, 'blues'), w(3, 'greens')][i]} />
    </Bg>
  );
};

const SolFix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const T = (i: number, t = 0) => at(scene, i, t);
  const Y = 250;
  const flash = (i: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - [w(1, 'reds'), w(1, 'blues'), INF][i]) / 24)));
  const eqO = f < T(3, 0) ? 1 : 0;
  const spec = f < T(1, 0) ? null : f < T(2, 0) ? 'G R R B B G' : f < T(4, 0) ? '[RR] [BB] G G' : f < T(5, 0) ? 'R R B B G G' : '[RR] [BB] [GG]';
  const sp = layout('G R R B B G', 56, 170);
  const pairs = [['R', 'B'], ['R', 'G'], ['B', 'G']];
  const tally = [{ t: '−3', c: RED, s: w(4, 'away three', 1), l: 'taken away' }, { t: '+3', c: GOOD, s: w(4, 'back three', 1), l: 'added back' }, { t: '−1', c: RED, s: w(5, 'once'), l: 'again' }];
  return (
    <Bg>
      <Parts x={1200} y={140} o={eqO} gap={4} parts={[['90', T(0, 0.02)], [R`{}- 3 \times 30`, w(0, 'three')], [R`{}= \textcolor{#ef4343}{0}`, w(0, 'zero')]]} />
      <div style={{ position: 'absolute', left: 1740, top: 115, fontSize: 100, fontWeight: 900, color: RED, opacity: eqO * ease(f, w(0, 'surprise'), 8), transform: `scale(${pop(f, w(0, 'surprise'))})` }}>?</div>
      <Chips3 y={530} start={(i) => w(0, 'three') + 8 * i} out={T(2, 0)} pulse={flash} />
      {spec && <Pcs key={spec} spec={spec} y={Y} pitch={spec.includes('[') ? 0 : 170} start={spec === 'G R R B B G' ? T(1, 0.05) : spec === 'R R B B G G' ? T(4, 0.05) : undefined} stag={4} />}
      <Over>
        {spec === 'G R R B B G' && <Touch x1={sp.ms[1].x} x2={sp.ms[2].x} y={Y + 70} start={w(1, 'reds')} />}
        {spec === 'G R R B B G' && <Touch x1={sp.ms[3].x} x2={sp.ms[4].x} y={Y + 70} start={w(1, 'blues')} />}
        {spec === 'R R B B G G' && [0, 1, 2].map((j) => <Touch key={j} x1={170 + 340 * j} x2={340 + 340 * j} y={Y + 70} start={w(4, 'three touching') + 5 * j} />)}
      </Over>
      <Cap x={1200} y={330} start={w(1, 'twice')} end={T(2, 0)} w={650} color={RED} weight={900} size={52}>taken away twice</Cap>
      <Cap x={100} y={440} start={w(2, 'four pieces')} end={T(3, 0)} w={900}>4 pieces, 1 loose pair</Cap>
      {pairs.map((pr, i) => (
        <Chip key={i} x={100 + i * 190} y={520} w={170} h={90} start={w(3, 'three ways', 0, 8 * i)} out={T(4, 0)}>
          <span style={{ color: MC[pr[0]] }}>{pr[0]}</span>
          <span style={{ color: MC[pr[1]] }}>{pr[1]}</span>
        </Chip>
      ))}
      <Parts x={1200} y={140} o={eqO ? 0 : f < T(4, 0) ? 1 : 0} parts={[[R`\dfrac{4!}{2}`, w(3, 'four factorial')], ['= 12', w(3, 'twelve')]]} />
      <Parts x={1200} y={330} o={f < T(4, 0) ? 1 : 0} parts={[[R`3 \times 12`, w(3, 'three ways')], ['= 36', w(3, 'thirty six')]]} />
      <div style={{ position: 'absolute', left: 1080, top: 300, display: 'flex', gap: 30, opacity: f >= T(4, 0) ? 1 : 0 }}>
        {tally.map((u) => (
          <div key={u.t} style={{ opacity: f >= u.s ? 1 : 0, transform: `scale(${pop(f, u.s)})`, textAlign: 'center' }}>
            <div style={{ fontSize: 96, fontWeight: 900, color: u.c, lineHeight: 1 }}>{u.t}</div>
            <div style={{ fontSize: 48, fontWeight: 800, color: GREY, marginTop: 4, whiteSpace: 'nowrap' }}>{u.l}</div>
          </div>
        ))}
      </div>
      <Parts x={1200} y={480} o={f >= T(5, 0) ? 1 : 0} parts={[['3!', w(5, 'three factorial')], ['= 6', w(5, 'six rows')]]} />
    </Bg>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const w = WF(scene);
  const s6 = w(0, 'minus six');
  const sgn = [w(0, 'minus'), w(0, 'plus'), s6];
  const D = w(1, 'choice d');
  return (
    <Bg>
      <Parts x={330} y={100} size={96} gap={100} parts={[['90', w(0, 'ninety')], [R`- 90`, w(0, 'minus ninety', 1)], [R`+ 36`, w(0, 'thirty six')], [R`- 6`, w(0, 'minus six', 1)]]} />
      {[0, 1, 2].map((i) => (
        <SignDot key={i} x={[645, 944, 1210][i] - 180} y={225} minus={i % 2 === 0} start={sgn[i]} label={['one pair', 'two pairs', 'three pairs'][i]} />
      ))}
      <Parts x={330} y={455} size={96} parts={[[R`= 30`, w(0, 'thirty good')]]} box={GOOD} />
      <Parts x={900} y={425} size={80} parts={[[R`\dfrac{30}{90}`, w(1, 'thirty out')], [R`= \dfrac{1}{3}`, w(1, 'one third')]]} box={GOOD} />
      <ChRow x={100} y={680} start={() => -100} ok={[3, D]} />
      <Confetti x={960} y={500} start={lineEnd(scene, 1)} seed={7} />
      <Chime at={lineEnd(scene, 1)} />
    </Bg>
  );
};
const SignDot: React.FC<{ x: number; y: number; minus: boolean; start: number; label: string }> = ({ x, y, minus, start, label }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 360, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: f >= start ? 1 : 0 }}>
      <div style={{ width: 100, height: 100, borderRadius: '50%', background: minus ? RED : GOOD, color: '#fff', fontSize: 80, fontWeight: 900, lineHeight: '90px', textAlign: 'center', transform: `scale(${p}) rotate(${(1 - p) * 90}deg)` }}>{minus ? '−' : '+'}</div>
      <div style={{ marginTop: 14, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
};

// ---------- solution 2: the draw tree ----------
const NR = { x: 180, y: 450 };
const NB = { x: 520, y: 450 };
const NG = { x: 900, y: 260 };
const NL = { x: 900, y: 640 };
const TrayM: React.FC<{ items: string; ring?: number; x?: boolean[]; xAt?: number; y?: number; label?: string }> = ({ items, ring = 0, x = [], xAt = 0, y = 780, label = 'left in the bag' }) => {
  return (
    <>
      <Text x={100} y={y - 32} w={520} size={48} weight={800} color={GREY}>{label}</Text>
      {items.split('').map((c, i) => (
        <div key={i}>
          {ring > 0 && c !== 'R' && <div style={{ position: 'absolute', left: 680 + 100 * i - 54, top: y - 54, width: 108, height: 108, borderRadius: '50%', border: `6px solid ${GOOD}`, boxSizing: 'border-box', opacity: ring }} />}
          <Marble x={680 + 100 * i} y={y} c={c} r={44} />
        </div>
      ))}
      <Over>{items.split('').map((_, i) => x[i] && <XSvg key={i} cx={680 + 100 * i} cy={y} s={90} start={xAt} />)}</Over>
    </>
  );
};
const TreeBase: React.FC<{ s: { r: number; rb: number; b: number; up: number; lo: number; l45: number; l24: number; l14: number }; dimUp?: number; dimLo?: number; }> = ({ s, dimUp = 1, dimLo = 1 }) => {
  const f = useCurrentFrame();
  const d = { x: 0.894, y: 0.447 };
  const sub = (a: { x: number; y: number }, k: number, sy: number) => ({ x: a.x + 60 * d.x * k, y: a.y + 60 * d.y * sy });
  const e1 = { a: sub(NB, 1, -1), b: sub(NG, -1, 1) };
  const e2 = { a: sub(NB, 1, 1), b: sub(NL, -1, -1) };
  const node = (n: { x: number; y: number }, c: string, st: number, o = 1) => <Marble x={n.x} y={n.y} c={c} s={pop(f, st)} o={o * ease(f, st, 6)} />;
  return (
    <>
      {node(NR, 'R', s.r)}
      {node(NB, 'B', s.b)}
      {node(NG, 'G', s.up, dimUp)}
      {node(NL, 'R', s.lo, dimLo)}
      <Over>
        <Line x1={NR.x + 62} y1={NR.y} x2={NB.x - 62} y2={NB.y} start={s.rb} />
        <Line x1={e1.a.x + 4} y1={e1.a.y} x2={e1.b.x} y2={e1.b.y} start={s.up - 6} o={dimUp} />
        <Line x1={e2.a.x + 4} y1={e2.a.y} x2={e2.b.x} y2={e2.b.y} start={s.lo - 6} o={dimLo} />
      </Over>
      <Eq x={350} y={280} center tex={R`\dfrac45`} start={s.l45} />
      <Eq x={620} y={200} center tex={R`\dfrac24`} start={s.l24} o={dimUp} />
      <Eq x={640} y={555} center tex={R`\dfrac14`} start={s.l14} o={dimLo} />
    </>
  );
};

const SolStart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const red = w(0, "it's red", 1);
  const blue = w(2, "it's blue", 1);
  const items = f < red ? 'RRBBGG' : f < blue ? 'RBBGG' : 'RBGG';
  const ring = ease(f, w(1, 'four of them'), 8) * (1 - ease(f, blue - 4, 8));
  return (
    <Bg>
      <TreeBase s={{ r: red, rb: w(1, 'second'), b: blue, up: w(3, 'green'), lo: w(3, 'red again'), l45: w(1, 'four fifths'), l24: w(3, 'two fourths'), l14: w(3, 'one fourth') }} />
      <TrayM items={items} ring={ring} x={[false, true, false, false]} xAt={w(2, "can't be blue")} />
    </Bg>
  );
};

const Slot: React.FC<{ x: number; y: number; c: string; start: number }> = ({ x, y, c, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x - 56, top: y - 56, width: 112, height: 112, borderRadius: '50%', border: `4px dashed ${C.line}`, boxSizing: 'border-box' }} />
      {f >= start - 6 && <Marble x={x} y={y} c={c} s={pop(f, start)} o={ease(f, start, 6)} />}
    </>
  );
};
const TREE_ALL = { r: -100, rb: -100, b: -100, up: -100, lo: -100, l45: -100, l24: -100, l14: -100 };

const SolGreen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const dim = 1 - 0.78 * ease(f, 4, 12);
  const cant = w(1, "can't be green");
  const sx = [1240, 1400, 1560];
  return (
    <Bg>
      <TreeBase s={TREE_ALL} dimLo={dim} />
      <TrayM items="RBG" label="left in the bag" x={[false, false, true]} xAt={cant} />
      <Over>
        <Line x1={NG.x + 62} y1={NG.y} x2={sx[0] - 62} y2={NG.y} start={w(1, 'safe')} color={GREY} />
      </Over>
      <Eq x={1070} y={92} center tex={R`\dfrac23`} start={w(1, 'two thirds')} />
      <Slot x={sx[0]} y={260} c="R" start={w(1, 'safe')} />
      <Cap x={sx[0]} y={330} start={w(1, 'two thirds')} w={200} center size={48}>or B</Cap>
      <Slot x={sx[1]} y={260} c="B" start={w(2, 'last two')} />
      <Slot x={sx[2]} y={260} c="G" start={w(2, 'last two', 0, 12)} />
      <Cap x={sx[1] + 80} y={330} start={w(2, 'nothing can match')} w={400} center color={GOOD} size={52}>always safe</Cap>
      <Parts x={1010} y={420} size={60} parts={[[R`\dfrac45`, w(3, 'four fifths')], [R`\cdot \dfrac24`, w(3, 'two fourths')], [R`\cdot \dfrac23`, w(3, 'two thirds')], [R`= \dfrac{4}{15}`, w(3, 'four fifteenths')]]} />
    </Bg>
  );
};

const MiniRow: React.FC<{ y: number; spec: string; start: number; ok: boolean; okAt: number }> = ({ y, spec, start, ok, okAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {spec.split('').map((c, i) => <Marble key={i} x={1110 + 90 * i} y={y} c={c} r={36} o={ease(f, start + 3 * i, 8)} />)}
      <Over>{ok ? <TickSvg cx={1420} cy={y} s={60} start={okAt} /> : <XSvg cx={1420} cy={y} s={60} start={okAt} />}</Over>
    </>
  );
};
const SolRed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const T = (i: number, t = 0) => at(scene, i, t);
  const fin = T(3, 0);
  const dimUp = 0.3 + 0.7 * ease(f, fin, 10);
  const lastL = T(2, 0);
  const rowsO = 1 - ease(f, fin, 8);
  const apart = w(1, 'apart');
  const three = w(1, 'three equal');
  return (
    <Bg>
      <TreeBase s={TREE_ALL} dimUp={dimUp} />
      <Eq x={1100} y={210} tex={R`\dfrac{4}{15}`} start={-100} o={dimUp} />
      {f < lastL && <TrayM items="BGG" />}
      <div style={{ opacity: rowsO }}>
        <MiniRow y={560} spec="GBG" start={w(1, 'only')} ok okAt={apart} />
        <MiniRow y={640} spec="BGG" start={three} ok={false} okAt={three + 8} />
        <MiniRow y={720} spec="GGB" start={three + 5} ok={false} okAt={three + 13} />
        <Eq x={1560} y={590} tex={R`\dfrac13`} start={w(1, 'one third')} />
      </div>
      <Parts x={100} y={690} size={60} o={1 - ease(f, fin, 8)} parts={[[R`\dfrac45`, w(2, 'four fifths')], [R`\cdot \dfrac14`, w(2, 'one fourth')], [R`\cdot \dfrac13`, w(2, 'one third')], [R`= \dfrac{1}{15}`, w(2, 'one fifteenth')]]} />
      <Eq x={1100} y={570} tex={R`\dfrac{1}{15}`} start={w(3, 'one fifteenth')} />
      <Parts x={1000} y={385} size={56} o={ease(f, fin, 8)} box={GOOD} parts={[[R`\dfrac{4}{15} + \dfrac{1}{15}`, w(3, 'four fifteenths')], [R`= \dfrac{5}{15}`, w(3, 'five fifteenths')], [R`= \dfrac13`, w(3, 'one third')]]} />
      <Tag x={1000} y={745} start={w(4, 'few marbles')} color={C.violet} size={48}>few marbles? follow the draws</Tag>
      <Chime at={lineEnd(scene, 3)} />
    </Bg>
  );
};

// ---------- traps ----------
const TrapFrame: React.FC<{ chip: number; start: number; strike: number }> = ({ chip, start, strike }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 120, width: 1720, height: 710, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <Chip x={150} y={150} w={280} h={190} start={start} color={RED}>
      <span style={{ color: GREY, fontSize: 48 }}>{'ABCDE'[chip]}</span>
      <Tex tex={FR[chip]} size={56} />
    </Chip>
    <Strike x1={160} y1={330} x2={420} y2={160} start={strike} />
  </>
);
const MiniTree: React.FC<{ ox: number; oy: number; show: number; lowAt: number; xAt: number; labelAt: number; label?: string }> = ({ ox, oy, show, lowAt, xAt, labelAt, label }) => {
  const f = useCurrentFrame();
  const n = (dx: number, dy: number) => ({ x: ox + dx, y: oy + dy });
  const a = n(0, 0), b = n(200, 0), g = n(440, -110), l = n(440, 110);
  return (
    <>
      <Marble x={a.x} y={a.y} c="R" r={48} o={ease(f, show, 8)} />
      <Marble x={b.x} y={b.y} c="B" r={48} o={ease(f, show + 6, 8)} />
      <Marble x={g.x} y={g.y} c="G" r={48} o={ease(f, show + 12, 8)} />
      <Marble x={l.x} y={l.y} c="R" r={48} o={0.35 * ease(f, lowAt, 8)} />
      <Over>
        <Line x1={a.x + 52} y1={a.y} x2={b.x - 52} y2={b.y} start={show + 3} />
        <Line x1={b.x + 50} y1={b.y - 8} x2={g.x - 52} y2={g.y + 16} start={show + 9} />
        <Line x1={b.x + 50} y1={b.y + 8} x2={l.x - 52} y2={l.y - 16} start={lowAt} o={0.35} dash="10 8" />
        <XSvg cx={l.x} cy={l.y} s={80} start={xAt} />
      </Over>
      <Eq x={g.x + 160} y={g.y - 50} tex={R`\dfrac{4}{15}`} start={labelAt} />
      {label && <Cap x={l.x + 80} y={l.y - 26} start={xAt} w={400} color={RED}>{label}</Cap>}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const T = (i: number, t = 0) => at(scene, i, t);
  const rows = layout('R B G R B G', 48, 130, 330);
  const cancelA = f >= w(3, "can't go wrong");
  const cancelC = f >= w(5, 'half');
  return (
    <Bg>
      {/* E */}
      <Win from={T(0, 0)} to={T(1, 0)}>
        <TrapFrame chip={4} start={w(0, 'choice e')} strike={w(0, 'last six', 0, 4)} />
        <Parts x={150} y={400} size={64} parts={[[R`90 - 90 + 36 = 36`, w(0, 'thirty six')]]} />
        <Parts x={150} y={560} size={64} parts={[[R`\dfrac{36}{90} = \dfrac25`, w(0, 'over ninety')]]} />
        <div style={{ position: 'absolute', left: 900, top: 405, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, w(0, 'last six'), 8) }}>
          <div style={{ border: `5px dashed ${RED}`, borderRadius: 20, padding: '4px 26px', color: RED, fontSize: 72, fontWeight: 900 }}>− 6</div>
          <span style={{ color: RED, fontSize: 52, fontWeight: 900 }}>forgotten!</span>
        </div>
      </Win>
      {/* B */}
      <Win from={T(1, 0)} to={T(2, 0)}>
        <TrapFrame chip={1} start={w(1, 'choice b')} strike={w(1, 'red comes back', 0, 4)} />
        <MiniTree ox={300} oy={600} show={w(1, 'green path')} lowAt={w(1, 'forgets')} xAt={w(1, 'red comes back')} labelAt={w(1, 'green path alone')} label="forgotten!" />
      </Win>
      {/* A + its 2/3 */}
      <Win from={T(2, 0)} to={T(4, 0)}>
        <TrapFrame chip={0} start={w(2, 'choice a')} strike={w(3, "can't go wrong", 0, 4)} />
        <Parts x={150} y={375} size={64} parts={[[R`\dfrac{4}{15}`, w(2, 'green path')], [cancelA ? R`\cdot \textcolor{#ef4343}{\cancel{\dfrac23}}` : R`\cdot \textcolor{#ef4343}{\dfrac23}`, w(2, 'two thirds')], [R`= \dfrac{8}{45}`, w(2, 'again')]]} />
        <Pcs spec="R B G R B G" y={620} r={48} pitch={130} x0={330} start={w(3, 'fourth marble')} stag={4} />
        <Over>
          {[4, 5].map((i, j) => <TickSvg key={i} cx={rows.ms[i].x} cy={706} s={56} start={w(3, 'last two', 0, 8 * j)} />)}
        </Over>
        <Cap x={rows.ms[4].x - 150} y={742} start={w(3, 'last two')} w={540} size={48} color={GOOD} center={false}>can&apos;t go wrong</Cap>
      </Win>
      {/* C */}
      <Win from={T(4, 0)}>
        <TrapFrame chip={2} start={w(4, 'choice c')} strike={w(5, 'one third', 0, 4)} />
        <Parts x={150} y={365} size={64} parts={[[R`\dfrac35`, w(4, 'three fifths')], [cancelC ? R`\cdot \textcolor{#ef4343}{\cancel{\dfrac12}}` : R`\cdot \textcolor{#ef4343}{\dfrac12}`, w(4, 'half')], [R`= \dfrac{3}{10}`, w(4, 'three tenths')]]} />
        <Parts x={150} y={550} size={64} parts={[[R`\dfrac45 \cdot \dfrac34`, w(4, 'first three')], [R`= \dfrac35`, w(4, 'safe')]]} />
        <Cap x={150} y={736} start={w(4, 'first three')} w={900}>first 3 draws safe</Cap>
        <Cap x={560} y={590} start={w(4, 'first three')} w={520}>3rd draw: 3 of 4<br />aren&apos;t blue</Cap>
        <Over>
          <Line x1={1130} y1={560} x2={1230} y2={470} start={w(5, 'green path')} />
          <Line x1={1130} y1={560} x2={1230} y2={650} start={w(5, 'red path')} />
        </Over>
        <Cap x={1260} y={430} start={w(5, 'green path')} w={400} color={GOOD} size={48}>green path</Cap>
        <Eq x={1560} y={400} tex={R`\dfrac23`} start={w(5, 'two thirds')} />
        <Cap x={1260} y={610} start={w(5, 'red path')} w={400} color={C.violet} size={48}>red path</Cap>
        <Eq x={1560} y={580} tex={R`\dfrac13`} start={w(5, 'one third')} />
      </Win>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const spec = 'RRBBGY';
  const at4 = [w(0, 'two red'), w(0, 'two blue'), w(0, 'one green'), w(0, 'one yellow')];
  const grp = [0, 0, 1, 1, 2, 3];
  return (
    <Bg>
      <Bag x={140} y={200} w={500} h={400} />
      {spec.split('').map((c, k) => {
        const p = bagXY(390, 425, k);
        const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at4[grp[k]]) / 22)));
        return <Marble key={k} x={p.x} y={p.y} c={c} s={1 + 0.14 * pulse} o={ease(f, 4 + 3 * k, 8)} />;
      })}
      <Text x={760} y={320} w={1100} size={60} weight={800} style={{ opacity: ease(f, w(1, 'probability'), 10) }}>What&apos;s the probability that no two in a row match?</Text>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => <PauseQ scene={scene} spec="R R B B G Y" variant />;

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const rows: [number, number, string, [string, number][], string][] = [
    [140, w(0, 'all rows'), 'all rows', [['6!', w(0, 'six factorial')], [R`\div 2`, w(0, 'over two')], [R`\div 2`, w(0, 'over two again')], ['= 180', w(0, 'hundred eighty')]], 'R R B B G Y'],
    [265, w(1, 'glue the reds'), 'glue the reds', [['5!', w(1, 'five factorial')], [R`\div 2`, w(1, 'over two')], ['= 60', w(1, 'sixty rows')]], '[RR] B B G Y'],
    [390, w(1, 'glue the blues'), 'glue the blues', [['5!', w(1, 'glue the blues')], [R`\div 2`, w(1, 'glue the blues')], ['= 60', w(1, 'sixty more')]], 'R R [BB] G Y'],
    [515, w(2, 'glue both'), 'glue both', [['4!', w(2, 'four factorial')], ['= 24', w(2, 'twenty')]], '[RR] [BB] G Y'],
  ];
  return (
    <Bg>
      {rows.map(([y, s, l, parts, spec]) => (
        <div key={l}>
          <Text x={100} y={y + 10} w={390} size={48} color={GREY} weight={800} style={{ opacity: ease(f, s, 10) }}>{l}</Text>
          <Parts x={500} y={y} size={56} parts={parts} />
          <Pcs spec={spec} y={y + 42} r={36} x0={1290} start={s} stag={2} />
        </div>
      ))}
      <Parts x={100} y={680} size={68} gap={8} parts={[['180', w(3, 'hundred eighty')], [R`{}- 120`, w(3, 'minus')], [R`{}+ 24`, w(3, 'plus')], [R`{}= 84`, w(3, 'eighty four')]]} />
      <Parts x={1100} y={640} size={60} box={GOOD} parts={[[R`\dfrac{84}{180}`, w(4, 'eighty')], [R`= \dfrac{7}{15}`, w(4, 'seven')]]} />
      <Confetti x={1400} y={700} start={lineEnd(scene, 4)} seed={11} />
      <Chime at={lineEnd(scene, 4)} />
    </Bg>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = WF(scene);
  const g = w(0, 'glue');
  return (
    <Bg>
      <Pcs spec="[RR]" y={280} r={80} x0={310} o={ease(f, g, 10)} />
      <Text x={640} y={240} w={1100} size={64} weight={900} style={{ opacity: ease(f, g, 10) }}>glue the twins that touch</Text>
      {[0, 1, 2].map((i) => (
        <SignDot key={i} x={200 + 420 * i} y={480} minus={i % 2 === 0} start={[w(1, 'take away'), w(1, 'add back'), w(1, 'take away', 0, 0, 1)][i]} label={['one pair', 'two pairs', 'three pairs'][i]} />
      ))}
      <SignOff start={w(2, 'go try')} text="Now go try the variant again without me!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': SolTotal,
  'sol1-glue': SolGlue,
  'sol1-fix': SolFix,
  'sol1-sum': SolSum,
  'sol2-start': SolStart,
  'sol2-green': SolGreen,
  'sol2-red': SolRed,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: one touch in a row of six ----------
export const Thumb: React.FC = () => {
  const seq = 'RGBBRG';
  const x0 = 640;
  const pitch = 108;
  const r = 48;
  const y = 330;
  const cx = (i: number) => x0 + pitch * i;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Keep</span>, <span key="b">Twins</span>, <span key="c" style={{ color: RED }}>Apart?</span>]}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 720 }}>
        {seq.split('').map((c, i) => <Marble key={i} x={cx(i)} y={y} c={c} r={r} />)}
        <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${cx(2)} ${y + r + 14} V ${y + r + 40} H ${cx(3)} V ${y + r + 14}`} stroke={DARK} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <g stroke={RED} strokeWidth={16} strokeLinecap="round">
            <path d={`M ${(cx(2) + cx(3)) / 2 - 30} ${y + r + 80} L ${(cx(2) + cx(3)) / 2 + 30} ${y + r + 140}`} />
            <path d={`M ${(cx(2) + cx(3)) / 2 + 30} ${y + r + 80} L ${(cx(2) + cx(3)) / 2 - 30} ${y + r + 140}`} />
          </g>
        </svg>
      </div>
    </ThumbFrame>
  );
};
