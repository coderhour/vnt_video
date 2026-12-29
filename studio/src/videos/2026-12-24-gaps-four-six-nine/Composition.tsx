import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-gaps-four-six-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const MET = '#8d9ab3';
/** Point colours = the hop that lands on them: A dark, B green (4), C violet (6), D orange (9). Distances AD are blue. */
const PA = C.ink, PB = C.primary, PC = C.violet, PD = '#f59e0b', AD = C.blue;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (its nth match, `skip` words in, plus `off`). Throws if it isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (match ${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const sg = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
/** 0 → 1 → 0 bump of `d` frames from `s`. */
const bump = (f: number, s: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- building blocks ----------
type Part = [string, number];
/** KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, lastColor = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: 'translateX(-50%)', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={i === parts.length - 1 ? lastColor : C.ink} /></span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; left?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, left = false, solid = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${left ? '0' : '-50%'}) scale(${pop(f, start)})`, transformOrigin: left ? '0 50%' : '50% 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start = -100, end = INF, size = 48, color = C.ink, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', transform: 'translateX(-50%)', whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

/** A group that fades in at `from` and out from `to` on, so two in a row cross-fade; `cut` = hard switch. `dy` moves it down. */
const Win: React.FC<{ from?: number; to?: number; cut?: boolean; dy?: number; children: React.ReactNode }> = ({ from = -100, to = INF, cut = false, dy = 0, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= (cut ? to : to + 8)) return null;
  return <div style={{ position: 'absolute', inset: 0, transform: dy ? `translateY(${dy}px)` : undefined, opacity: cut ? 1 : ease(f, from, 8) * (1 - ease(f, to, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

/** A round point with its letter inside (loose figure only). */
const Pt: React.FC<{ x: number; y: number; t: string; c: string; r?: number; s?: number }> = ({ x, y, t, c, r = 32, s = 1 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 1.5, fontWeight: 900, lineHeight: 1, transform: `scale(${s})`, boxShadow: '0 3px 10px rgba(30,40,80,0.25)' }}>{t}</div>
);

// ---------- the number line (true scale, only after the pause) ----------
/** x of the number v: main line, 1 unit = 50 px, −12 at 160 and 20 at 1760. */
const X = (v: number) => 760 + 50 * v;
/** The −19 … 19 line of the last trap. */
const XW = (v: number) => 960 + 42 * v;
type Fx = (v: number) => number;
/** Line with a tick at every whole number from a to b; numbers are written by `Spot` when they are said. */
const NL: React.FC<{ y: number; a?: number; b?: number; start?: number; x?: Fx }> = ({ y, a = -12, b = 20, start = -100, x = X }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 14) }}>
      <Svg>
        <line x1={x(a) - 30} x2={x(b) + 30} y1={y} y2={y} stroke={MET} strokeWidth={8} strokeLinecap="round" />
        {Array.from({ length: b - a + 1 }, (_, i) => a + i).map((v) => <line key={v} x1={x(v)} x2={x(v)} y1={y - 12} y2={y + 12} stroke={MET} strokeWidth={4} />)}
      </Svg>
    </div>
  );
};

/** One hop: an arc from a to b, height h, arrowhead at the landing; `n` = its length, written on top. */
const Arc: React.FC<{ a: number; b: number; y: number; h: number; c: string; start: number; n?: number; dash?: boolean; x?: Fx }> = ({ a, b, y, h, c, start, n, dash = false, x = X }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  const x1 = x(a), x2 = x(b), cx = (x1 + x2) / 2, y1 = y - 20, cy = y1 - 2 * h;
  const L = Math.hypot(x2 - cx, y1 - cy), dx = (x2 - cx) / L, dy = (y1 - cy) / L;
  return (
    <>
      <Svg>
        <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2 - dx * 24} ${y1 - dy * 24}`} fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" {...(dash ? { opacity: p, strokeDasharray: '16 14' } : { pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: 1 - p })} />
        {p > 0.9 && <polygon points={`${x2},${y1} ${x2 - dx * 32 - dy * 17},${y1 - dy * 32 + dx * 17} ${x2 - dx * 32 + dy * 17},${y1 - dy * 32 - dx * 17}`} fill={c} />}
      </Svg>
      {n !== undefined && <div style={{ position: 'absolute', left: cx - 60, width: 120, top: y1 - h - 64, textAlign: 'center', fontSize: 52, lineHeight: 1.1, fontWeight: 900, color: c, opacity: ease(f, start + 6, 8) }}>{n}</div>}
    </>
  );
};

/** A point on the line: dot at `start`, its letter under it, and its number under that at `num`. `ring` = halo pulses. */
const Spot: React.FC<{ v: number; y: number; t: string; c: string; start?: number; num?: number; ring?: number[]; ringFor?: number; x?: Fx }> = ({ v, y, t, c, start = -100, num = start, ring = [], ringFor = 40, x = X }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = Math.max(0, ...ring.map((s) => bump(f, s, ringFor)));
  const txt = (top: number, s: number, node: string, col: string) => (
    <div style={{ position: 'absolute', left: x(v) - 80, width: 160, top, textAlign: 'center', fontSize: 48, lineHeight: 1.1, fontWeight: 900, color: col, opacity: ease(f, s, 6), transform: `scale(${1 + 0.2 * g})` }}>{node}</div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: x(v) - 16, top: y - 16, width: 32, height: 32, borderRadius: '50%', background: c, transform: `scale(${pop(f, start) * (1 + 0.6 * g)})`, boxShadow: '0 3px 8px rgba(30,40,80,0.25)' }} />
      {txt(y + 18, start, t, c)}
      {txt(y + 68, num, sg(v), C.ink)}
    </>
  );
};

/** The distance from A (0) to D, laid along the line. */
const Dist: React.FC<{ v: number; y: number; start: number; end?: number; x?: Fx }> = ({ v, y, start, end = INF, x = X }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = Math.abs(x(v) - x(0)) * ease(f, start, 14);
  return <div style={{ position: 'absolute', left: v < 0 ? x(0) - w : x(0), top: y - 9, width: w, height: 18, borderRadius: 9, background: AD, opacity: 1 - ease(f, end - 7, 7) }} />;
};

// ---------- the question card, the choices, the loose figure ----------
type Gaps = [number, number, number];
const MAIN: Gaps = [4, 6, 9];
const VAR: Gaps = [3, 8, 7];
const NOW: [number, number, number, number, number] = [-100, -100, -100, -100, -100];
/** The prompt. `on` = frames at which the start / each distance / the question appear (the variant reads them out); `all` = pulse on the word "all". */
const QCard: React.FC<{ gaps?: Gaps; on?: typeof NOW; all?: number }> = ({ gaps = MAIN, on = NOW, all = INF }) => {
  const f = useCurrentFrame();
  const S = (i: number, node: React.ReactNode) => <span style={{ opacity: ease(f, on[i], 8) }}>{node}</span>;
  const m = (t: string) => <Tex tex={t} size={50} />;
  const g = ease(f, all, 10);
  return (
    <div style={{ position: 'absolute', left: 60, top: 128, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>
      {S(0, <>Points {m('A')}, {m('B')}, {m('C')} and {m('D')} are on a number line with </>)}
      {S(1, <>{m(`AB=${gaps[0]}`)}, </>)}
      {S(2, <>{m(`BC=${gaps[1]}`)} </>)}
      {S(3, <>and {m(`CD=${gaps[2]}`)}. </>)}
      {S(4, <>What is the sum of <span style={{ display: 'inline-block', borderRadius: 12, padding: '0 8px', margin: '0 -2px', background: `rgba(123,97,255,${0.22 * g})`, color: g > 0.5 ? C.violet : C.ink, fontWeight: g > 0.5 ? 900 : 700, transform: `scale(${1 + 0.12 * bump(f, all, 30)})` }}>all</span> the possible values of {m('AD')}?</>)}
    </div>
  );
};

const CHOICES = [19, 31, 38, 57, 76];
/** Values only: the letters A to E would clash with the points. */
const ChoiceRow: React.FC<{ y?: number; pulses?: number[]; green?: number; center?: boolean }> = ({ y = 338, pulses, green = INF, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 960 : 60, top: y, transform: center ? 'translateX(-50%)' : undefined, display: 'flex', gap: 30, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const pv = pulses ? bump(f, pulses[i], 26) : 0;
        const ok = c === 38 && f >= green;
        return <div key={c} style={{ background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : pv > 0.01 ? C.violet : 'transparent'}`, borderRadius: 18, padding: '4px 40px', fontSize: 56, fontWeight: 900, boxShadow: '0 3px 12px rgba(30,40,80,0.10)', transform: `scale(${ok ? 0.8 + 0.3 * pop(f, green) : 1 + 0.08 * pv})` }}>{c}{ok ? ' ✓' : ''}</div>;
      })}
    </div>
  );
};

/** Before the pause: three loose sticks, all the SAME length (not to scale), and an empty unmarked line. verify.py asserts nothing measures to the answer. */
const STICK = 420, BLANK = 600;
const Fig: React.FC<{ gaps?: Gaps; on?: Gaps }> = ({ gaps = MAIN, on = [-100, -100, -100] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {([['A', PA, 'B', PB], ['B', PB, 'C', PC], ['C', PC, 'D', PD]] as const).map(([p, cp, q, cq], i) => {
        const y = 490 + 110 * i, g = ease(f, on[i], 8);
        return (
          <div key={i} style={{ position: 'absolute', inset: 0 }}>
            <div style={{ position: 'absolute', left: 130, top: y - 7, width: STICK, height: 14, background: MET }} />
            <div style={{ position: 'absolute', left: 130, top: y - 7, width: STICK, height: 14, background: cq, opacity: g }} />
            <Pt x={130} y={y} t={p} c={cp} /><Pt x={130 + STICK} y={y} t={q} c={cq} />
            <div style={{ position: 'absolute', left: 130 + STICK / 2 - 48, top: y - 38, width: 96, height: 76, borderRadius: 18, background: C.card, border: `5px solid ${cq}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: g, transform: `scale(${1 + 0.2 * bump(f, on[i], 24)})` }}>{gaps[i]}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 760, top: 706, width: BLANK, height: 9, borderRadius: 5, background: MET }} />
      <Label x={760 + BLANK / 2} y={726} size={48} color={MET}>number line</Label>
      <Label x={130 + STICK / 2} y={756} size={48} color={MET}>not to scale</Label>
    </>
  );
};

// ---------- intro, question, asked, pauses ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const j = wf(scene, 0, 'three'), q = wf(scene, 0, 'where');
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 676, width: 1400, height: 10, borderRadius: 5, background: MET }} />
      <Svg>
        {[[380, PB], [810, PC], [1240, PD]].map(([x, c], i) => {
          const p = ease(f, j + 13 * i, 18), n = Number(x);
          return p > 0 && <path key={n} d={`M ${n} 660 Q ${n + 150} 380 ${n + 300} 660`} fill="none" stroke={String(c)} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - p} />;
        })}
      </Svg>
      <Label x={960} y={240} start={q} size={100}>Where could you end up<span style={{ color: PD }}>?</span></Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard all={wf(scene, 3, 'all')} />
    <ChoiceRow pulses={['nineteen', 'thirty-one', 'thirty-eight', 'fifty-seven', 'seventy-six'].map((w) => wf(scene, 4, w))} />
    <Fig on={[wf(scene, 2, 'four'), wf(scene, 2, 'six'), wf(scene, 2, 'nine')]} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard all={wf(scene, 1, 'all')} /><ChoiceRow /><Fig />
    <Chip x={1230} y={452} start={wf(scene, 0, 'distance')} color={AD} size={56}>AD = distance from A to D</Chip>
    <Chip x={1230} y={566} start={wf(scene, 0, 'never')} end={wf(scene, 1, 'more')} color={AD} solid size={56}>never negative</Chip>
    <Chip x={1230} y={566} start={wf(scene, 1, 'more')} color={C.violet} solid size={56}>more than one value?</Chip>
  </>
);

/** The countdown, a little smaller so it stays clear of the caption. */
const Ring: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.86)', transformOrigin: '1640px 340px' }}><Countdown scene={scene} seconds={5} x={1640} y={612} tick={TICK} /></div>
);
const YourTurn: React.FC = () => <Chip x={60} y={340} left start={-100} color={C.primary} solid size={56}>Your turn!</Chip>;
const Pause1: SceneComponent = ({ scene }) => (<><QCard /><ChoiceRow /><Fig /><Ring scene={scene} /></>);
const Pause2: SceneComponent = ({ scene }) => (<><QCard gaps={VAR} /><YourTurn /><Fig gaps={VAR} /><Ring scene={scene} /></>);

// ---------- solution 1 ----------
const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 640;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const Z = wf(scene, 1, 'zero');
  const right = wf(scene, 1, 'right'), four = wf(scene, 1, 'four');
  const ml = wf(scene, 2, 'left');
  const c1 = wf(scene, 3, 'right'), c2 = wf(scene, 3, 'left');
  const step = (k: number, t: string, c: string, on: number, off: number) => {
    const g = ease(f, on, 8) * (1 - ease(f, off - 8, 8));
    return <div style={{ position: 'absolute', left: 560 + 400 * k, top: 140, transform: `translateX(-50%) scale(${1 + 0.12 * g})`, background: C.card, border: `5px solid ${g > 0.01 ? c : C.line}`, borderRadius: 22, padding: '4px 30px' }}><Tex tex={t} size={56} color={g > 0.5 ? c : C.ink} /></div>;
  };
  const letters: [string, string, number][] = [['A', PA, wf(scene, 0, 'a')], ['B', PB, wf(scene, 0, 'b')], ['C', PC, wf(scene, 0, 'c')], ['D', PD, wf(scene, 0, 'd')]];
  const arrow = (k: number, d: number, s: number) => {
    const p = ease(f, s + 4 * k, 12), y = d > 0 ? 400 : 480, x0 = 520 + 380 * k - d * 80, x = x0 + d * 160 * p;
    return p > 0 && <g key={`${k}${d}`}><line x1={x0} x2={x - d * 24} y1={y} y2={y} stroke={letters[k + 1][1]} strokeWidth={12} strokeLinecap="round" /><polygon points={`${x},${y} ${x - d * 34},${y - 22} ${x - d * 34},${y + 22}`} fill={letters[k + 1][1]} /></g>;
  };
  return (
    <>
      <Win to={Z}>
        {letters.map(([t], k) => <Pt key={t} x={330 + 380 * k} y={440} t={t} c="#ccd4e2" r={62} />)}
        {letters.map(([t, c, s], k) => f >= s && <Pt key={t} x={330 + 380 * k} y={440} t={t} c={c} r={62} s={pop(f, s)} />)}
        <Svg>{[0, 1, 2].flatMap((k) => [arrow(k, 1, wf(scene, 0, 'right')), arrow(k, -1, wf(scene, 0, 'left'))])}</Svg>
        <Label x={900} y={250} start={wf(scene, 0, 'each')} size={64}>each step: right or left</Label>
      </Win>
      <Win from={Z}>
        {step(0, 'AB=4', PB, L1, L3)}{step(1, 'BC=6', PC, L3, INF)}{step(2, 'CD=9', PD, INF, INF)}
        <NL y={Y} />
        <Arc a={0} b={4} y={Y} h={60} c={PB} start={right} n={4} />
        <Win from={ml} to={L3}>
          <div style={{ opacity: 0.55 }}><Arc a={0} b={-4} y={Y} h={60} c={PB} start={ml} n={4} dash /><Spot v={-4} y={Y} t="B" c={PB} start={ml + 12} /></div>
          <Chip x={X(0)} y={300} start={wf(scene, 2, 'mirror')} color={PB} size={56}>mirror picture: same distances</Chip>
        </Win>
        <Arc a={4} b={10} y={Y} h={190} c={PC} start={c1} n={6} />
        <Arc a={4} b={-2} y={Y} h={190} c={PC} start={c2} n={6} />
        <Spot v={0} y={Y} t="A" c={PA} start={Z} />
        <Spot v={4} y={Y} t="B" c={PB} start={right + 14} num={four} ring={[wf(scene, 3, 'b')]} />
        <Spot v={10} y={Y} t="C" c={PC} start={c1 + 14} num={wf(scene, 3, 'ten')} />
        <Spot v={-2} y={Y} t="C" c={PC} start={c2 + 14} num={wf(scene, 3, 'negative two')} />
      </Win>
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const Y1 = 336, Y2 = 690;
  const L = (i: number) => at(scene, i);
  const L2 = L(2), L4 = L(4), L6 = L(6), end = lineEnd(scene, 6);
  const r1 = wf(scene, 0, 'right'), l1 = wf(scene, 0, 'left'), r2 = wf(scene, 2, 'right'), l2 = wf(scene, 2, 'left');
  const v19 = wf(scene, 1, 'nineteen'), v1 = wf(scene, 1, 'one'), v7 = wf(scene, 3, 'seven'), v11 = wf(scene, 3, 'eleven');
  const spots = wf(scene, 4, 'spots'), ways = wf(scene, 4, 'ways');
  const row = (y: number, c: number, cs: number[], ds: [number, number, number][]) => (
    <>
      <div style={{ opacity: 0.4 }}><Arc a={0} b={4} y={y} h={36} c={PB} start={-100} /><Arc a={4} b={c} y={y} h={70} c={PC} start={-100} /></div>
      {ds.map(([d, s]) => <Arc key={d} a={c} b={d} y={y} h={118} c={PD} start={s} n={9} />)}
      <Spot v={0} y={y} t="A" c={PA} /><Spot v={4} y={y} t="B" c={PB} /><Spot v={c} y={y} t="C" c={PC} ring={cs} />
      {ds.map(([d, s, n], i) => <Spot key={d} v={d} y={y} t="D" c={PD} start={s + 14} num={n} ring={[ways + 6 * i]} />)}
    </>
  );
  return (
    <>
      <Win to={L6}>
        <NL y={Y1} a={-1} />
        <Dist v={19} y={Y1} start={v19 - 6} end={v1 - 4} /><Dist v={1} y={Y1} start={v1} />
        {row(Y1, 10, [wf(scene, 0, 'c'), spots], [[19, r1, wf(scene, 0, 'nineteen')], [1, l1, wf(scene, 0, 'one')]])}
        <div style={{ opacity: 0.25 + 0.75 * ease(useCurrentFrame(), L2, 10) }}>
          <NL y={Y2} b={8} />
          <Dist v={7} y={Y2} start={v7 - 4} end={v11 - 6} /><Dist v={-11} y={Y2} start={v11 - 4} />
          {row(Y2, -2, [wf(scene, 2, 'c'), spots], [[7, r2, wf(scene, 2, 'seven')], [-11, l2, wf(scene, 2, 'negative eleven')]])}
          <Label x={X(-6.5)} y={Y2 + 20} start={wf(scene, 3, 'eleven', 0, 0, 2)} color={AD}>11 away</Label>
        </div>
        <Chip x={350} y={146} start={-100} color={PC} solid>C at 10</Chip>
        <Chip x={200} y={256} start={v19} color={AD}>AD = 19</Chip><Chip x={510} y={256} start={v1} color={AD}>AD = 1</Chip>
        <Chip x={1530} y={500} start={L2} end={L4 + 10} color={PC} solid>C at −2</Chip>
        <Chip x={1380} y={612} start={v7} color={AD}>AD = 7</Chip><Chip x={1690} y={612} start={v11} color={AD}>AD = 11</Chip>
        <EqSplit x={1530} y={500} size={64} parts={[[T`2`, spots], [T`{}\times 2`, wf(scene, 4, 'two', 0, 0, 1)], [T`{}={}`, wf(scene, 4, 'makes')], [T`4\text{ cases}`, wf(scene, 4, 'four')]]} />
        <EqSplit x={350} y={360} size={68} parts={[[T`19`, wf(scene, 5, 'nineteen')], [T`{}+1`, wf(scene, 5, 'plus')], [T`{}={}`, wf(scene, 5, 'is')], [T`20`, wf(scene, 5, 'twenty')]]} />
        <EqSplit x={1530} y={718} size={68} parts={[[T`7`, wf(scene, 5, 'seven')], [T`{}+11`, wf(scene, 5, 'plus', 0, 0, 1)], [T`{}={}`, wf(scene, 5, 'is', 0, 0, 1)], [T`18`, wf(scene, 5, 'eighteen')]]} />
      </Win>
      <Win from={L6 - 4}>
        {[19, 1, 7, 11].map((v, i) => <Chip key={v} x={555 + 270 * i} y={190} start={-100} color={AD} size={56}>{v}</Chip>)}
        <EqSplit x={960} y={320} size={120} lastColor={OK} parts={[[T`20+18`, L6 - 4], [T`{}={}`, L6 - 4], [T`38`, wf(scene, 6, 'thirty-eight')]]} />
        <ChoiceRow y={590} center green={wf(scene, 6, 'thirty-eight') + 8} />
      </Win>
      {/* fades out left of x = 1560, so it never crosses the 38 or the choices */}
      <div style={{ position: 'absolute', inset: 0, maskImage: 'linear-gradient(to right, transparent 1460px, #000 1560px)' }}><Confetti x={1720} y={300} start={end} seed={14} /></div>
      <Chime start={end} />
    </>
  );
};

// ---------- two gaps at a time: they add up, or the short one folds back over the long one ----------
const BU = 38;
const Bar: React.FC<{ x: number; y: number; n: number; c: string; start: number }> = ({ x, y, n, c, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: n * BU * ease(f, start, 12), height: 60, boxSizing: 'border-box', borderRadius: 10, background: c, border: '3px solid #fff', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 50, fontWeight: 900 }}>{n}</div>;
};
type Two = { n: number; c: string };
/** End to end: `p` then `q`. */
const AddUp: React.FC<{ cx: number; y: number; p: Two; q: Two; start: number }> = ({ cx, y, p, q, start }) => {
  const x = cx - ((p.n + q.n) * BU) / 2;
  return <><Bar x={x} y={y} n={p.n} c={p.c} start={start} /><Bar x={x + p.n * BU} y={y} n={q.n} c={q.c} start={start + 8} /></>;
};
/** The long bar, the short one folded back from its right end; the dashed box is what is left. */
const Fold: React.FC<{ cx: number; y: number; long: Two; short: Two; start: number }> = ({ cx, y, long, short, start }) => {
  const f = useCurrentFrame();
  const x = cx - (long.n * BU) / 2, d = (long.n - short.n) * BU;
  return (
    <>
      <Bar x={x} y={y} n={long.n} c={long.c} start={start} />
      <Bar x={x + d} y={y + 62} n={short.n} c={short.c} start={start + 8} />
      {f >= start + 16 && <div style={{ position: 'absolute', left: x, top: y + 62, width: d, height: 60, boxSizing: 'border-box', borderRadius: 10, border: `5px dashed ${AD}`, background: 'rgba(60,131,246,0.14)', opacity: ease(f, start + 16, 10) }} />}
    </>
  );
};
const CL = 490, CR = 1430; // column centres
/** Finding AC: both ways side by side. */
const FindAC: React.FC<{ p: Two; q: Two; t: { add: number; fold: number }; eqs: [Part[], Part[]] }> = ({ p, q, t, eqs }) => {
  const [long, short] = p.n > q.n ? [p, q] : [q, p];
  return (
    <>
      <Label x={CL} y={330} start={t.add} size={60}>add up</Label><Label x={CR} y={330} start={t.fold} size={60}>fold back</Label>
      <AddUp cx={CL} y={430} p={p} q={q} start={t.add} /><Fold cx={CR} y={430} long={long} short={short} start={t.fold} />
      <EqSplit x={CL} y={590} size={84} lastColor={AD} parts={eqs[0]} /><EqSplit x={CR} y={590} size={84} lastColor={AD} parts={eqs[1]} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L2 = wf(scene, 2, 'a'), L4 = L(4), L5 = L(5);
  const four = { n: 4, c: PB }, six = { n: 6, c: PC }, nine = { n: 9, c: PD }, ten = { n: 10, c: AD }, two = { n: 2, c: AD };
  const cx9 = wf(scene, 3, 'cancel'), cx2 = wf(scene, 4, 'cancel');
  /** "10 + 9": the second part gets struck at `cut` (lifted again when the values are listed). */
  const ex = (x: number, y: number, a: string, b: string, s: number, s2: number, cut: number) => f >= s && (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: ease(f, s, 8) }}>
      <Tex tex={a} size={72} />
      <span style={{ position: 'relative', opacity: ease(f, s2, 6) * (1 - 0.45 * ease(f, cut, 10) * (1 - ease(f, L5, 10))) }}>
        <Tex tex={T`{}${b}`} size={72} />
        <span style={{ position: 'absolute', left: -6, top: 46, width: `${104 * ease(f, cut, 12)}%`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-14deg)', opacity: 1 - ease(f, L5, 10) }} />
      </span>
    </div>
  );
  const p1 = wf(scene, 2, 'plus'), m1 = wf(scene, 2, 'minus'), p2 = wf(scene, 4, 'plus'), m2 = wf(scene, 4, 'minus');
  const n0 = wf(scene, 2, 'ten', 0, 0, 1), n1 = wf(scene, 2, 'ten', 0, 0, 2), k0 = wf(scene, 4, 'nine'), k1 = wf(scene, 4, 'nine', 0, 0, 1);
  const dif = wf(scene, 5, 'values');
  const e38 = wf(scene, 5, 'thirty-eight');
  const uses = wf(scene, 6, 'when', 0, 0, 1);
  return (
    <>
      <Win to={L2}>
        <Pt x={760} y={210} t="A" c={PA} /><Pt x={1160} y={210} t="C" c={PC} />
        <Win from={wf(scene, 0, 'distance')}><div style={{ position: 'absolute', left: 800, top: 204, width: 320, height: 12, background: AD }} /><Label x={960} y={222} size={56} color={AD}>AC = ?</Label></Win>
        <FindAC p={four} q={six} t={{ add: wf(scene, 1, 'add'), fold: wf(scene, 1, 'fold') }} eqs={[
          [[T`4+6`, wf(scene, 1, 'add')], [T`{}={}`, wf(scene, 1, 'ten')], [T`10`, wf(scene, 1, 'ten')]],
          [[T`6-4`, wf(scene, 1, 'fold')], [T`{}={}`, wf(scene, 1, 'two')], [T`2`, wf(scene, 1, 'two')]]]} />
      </Win>
      <Win from={L2} to={uses} dy={22}>
        <Chip x={CL} y={122} start={wf(scene, 2, 'a')} color={AD} solid size={48}>AC = 10</Chip>
        <AddUp cx={CL} y={214} p={ten} q={nine} start={p1} />{ex(CL - 130 * ease(f, L5, 12), 274, '10', '+9', n0, p1, cx9)}
        <Fold cx={CL} y={374} long={ten} short={nine} start={m1} />{ex(CL - 130 * ease(f, L5, 12), 494, '10', '-9', n1, m1, cx9)}
        <EqSplit x={CL} y={594} size={76} parts={[[T`10+10`, wf(scene, 3, 'ten')], [T`{}={}`, wf(scene, 3, 'twenty')], [T`20`, wf(scene, 3, 'twenty')]]} />
        <Win from={L4}>
          <Chip x={CR} y={122} start={wf(scene, 4, 'a')} color={AD} solid size={48}>AC = 2</Chip>
          <AddUp cx={CR} y={214} p={nine} q={two} start={k0} />{ex(CR - 130 * ease(f, L5, 12), 274, '9', '+2', k0, p2, cx2)}
          <Fold cx={CR} y={374} long={nine} short={two} start={k1} />{ex(CR - 130 * ease(f, L5, 12), 494, '9', '-2', k1, m2, cx2)}
          <EqSplit x={CR} y={594} size={76} parts={[[T`9+9`, wf(scene, 4, 'nine', 0, 0, 2)], [T`{}={}`, wf(scene, 4, 'eighteen')], [T`18`, wf(scene, 4, 'eighteen')]]} />
        </Win>
        {([[CL, 280, 19], [CL, 502, 1], [CR, 280, 11], [CR, 502, 7]] as const).map(([x, y, v], i) => <Chip key={v} x={x + 180} y={y} start={dif + 5 * i} color={AD} size={48}>AD = {v}</Chip>)}
        <Chip x={960} y={122} start={wf(scene, 5, 'different')} color={OK} solid size={48}>all different ✓</Chip>
        <EqSplit x={960} y={692} size={88} lastColor={OK} parts={[[T`20`, wf(scene, 5, 'twenty')], [T`{}+18`, wf(scene, 5, 'plus')], [T`{}={}`, wf(scene, 5, 'is')], [T`38`, e38]]} />
      </Win>
      <Win from={uses}>
        <Label x={960} y={190} size={68} color={C.violet}>When to use it</Label>
        <Chip x={960} y={340} start={wf(scene, 6, 'sum')} color={C.violet} solid size={68}>you want the sum, fast</Chip>
        <Chip x={960} y={510} start={wf(scene, 6, 'check')} color={OK} size={68}>check: no value repeats</Chip>
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Slot: React.FC<{ x: number; y: number; v: string; start?: number; bad?: boolean; empty?: boolean }> = ({ x, y, v, start = -100, bad = false, empty = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const c = bad ? RED : AD;
  return <div style={{ position: 'absolute', left: x - 80, top: y, width: 160, height: 110, boxSizing: 'border-box', borderRadius: 24, border: `6px ${empty ? 'dashed' : 'solid'} ${c}`, background: '#fff', color: c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, transform: `scale(${pop(f, start)})` }}>{v}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const Y = 640;
  const tr: [string, number][] = [['19', wf(scene, 0, 'only')], ['31', wf(scene, 1, 'missed')], ['57', wf(scene, 2, 'twice')], ['76', wf(scene, 3, 'twice')]];
  const h = [wf(scene, 0, 'four'), wf(scene, 0, 'six'), wf(scene, 0, 'nine')];
  const miss = wf(scene, 1, 'seven');
  // chip and picture switch together, while the voice says the next choice; the last label of a trap stays 2 s
  const SW = [0, wf(scene, 1, 'one'), wf(scene, 1, 'missed') + 67, wf(scene, 2, 'twice') + 67, INF];
  const lf = wf(scene, 4, 'left'), rt = wf(scene, 4, 'right');
  const list = [1, 7, 11, 19];
  return (
    <>
      {tr.map(([v, no], i) => {
        const act = f >= SW[i] && f < SW[i + 1];
        return <div key={v} style={{ position: 'absolute', left: 465 + 330 * i, top: 138, transform: `translateX(-50%) scale(${act ? 1.08 : 0.95})`, opacity: act ? 1 : 0.35, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${RED}`, borderRadius: 22, padding: '2px 34px', fontSize: 62, fontWeight: 900, color: RED }}>{v}{f >= no ? ' ✗' : ''}</div>;
      })}
      <Win cut to={SW[1]}>
        <NL y={Y} a={-1} />
        <Arc a={0} b={4} y={Y} h={60} c={PB} start={h[0] - 6} n={4} /><Arc a={4} b={10} y={Y} h={85} c={PC} start={h[1] - 6} n={6} /><Arc a={10} b={19} y={Y} h={115} c={PD} start={h[2] - 6} n={9} />
        <Spot v={0} y={Y} t="A" c={PA} /><Spot v={4} y={Y} t="B" c={PB} start={h[0] + 8} /><Spot v={10} y={Y} t="C" c={PC} start={h[1] + 8} /><Spot v={19} y={Y} t="D" c={PD} start={h[2] + 8} />
        <Chip x={960} y={290} start={wf(scene, 0, 'every')} color={RED} size={56}>only when every step goes the same way</Chip>
      </Win>
      <Win cut from={SW[1]} to={SW[2]}>
        <Slot x={600} y={330} v="1"  /><Slot x={840} y={330} v="11" start={wf(scene, 1, 'eleven')} /><Slot x={1080} y={330} v="19" start={wf(scene, 1, 'nineteen')} />
        <Slot x={1320} y={330} v={f >= miss ? '7' : '?'} start={wf(scene, 1, 'if')} bad empty />
        <EqSplit x={960} y={520} size={96} parts={[[T`1`, 0], [T`{}+11`, wf(scene, 1, 'plus')], [T`{}+19`, wf(scene, 1, 'plus', 0, 0, 1)], [T`{}=31`, wf(scene, 1, 'nineteen') + 12]]} />
        <Chip x={960} y={690} start={wf(scene, 1, 'missed')} color={RED} size={56}>missed the 7</Chip>
      </Win>
      <Win cut from={SW[2]} to={SW[3]}>
        {list.map((v, i) => <Slot key={v} x={480 + 240 * i} y={330} v={`${v}`} />)}
        <Slot x={1440} y={330} v="19" start={wf(scene, 2, 'nineteen')} bad />
        <EqSplit x={960} y={520} size={96} parts={[[T`38`, wf(scene, 2, 'counted')], [T`{}+19`, wf(scene, 2, 'nineteen')], [T`{}=57`, wf(scene, 2, 'twice')]]} />
        <Chip x={960} y={690} start={wf(scene, 2, 'twice')} color={RED} size={56}>19 counted twice</Chip>
      </Win>
      <Win cut from={SW[3]} to={L(4) + 14}>
        {list.map((v, i) => <Slot key={v} x={840 + 200 * i} y={300} v={`${v}`} />)}
        {list.map((v, i) => <Slot key={v} x={840 + 200 * i} y={450} v={`${v}`} start={wf(scene, 3, 'twice') + 5 * i} bad />)}
        <Label x={480} y={326} size={56}>one picture</Label><Label x={480} y={476} start={wf(scene, 3, 'twice')} size={56} color={RED}>its mirror</Label>
        <EqSplit x={960} y={620} size={96} parts={[[T`38`, wf(scene, 3, 'counted')], [T`{}+38`, wf(scene, 3, 'twice')], [T`{}=76`, wf(scene, 3, 'twice') + 14]]} />
      </Win>
      <Win cut from={L(4) + 14}>
        <NL y={Y} a={-20} b={20} x={XW} />
        <Dist v={-19} y={Y} x={XW} start={lf - 4} /><Dist v={19} y={Y} x={XW} start={rt - 4} />
        <Spot v={0} y={Y} t="A" c={PA} x={XW} /><Spot v={-19} y={Y} t="D" c={PD} x={XW} start={lf} /><Spot v={19} y={Y} t="D" c={PD} x={XW} start={rt} />
        <Chip x={XW(-9.5)} y={Y - 130} start={lf + 6} color={AD} size={56}>AD = 19</Chip><Chip x={XW(9.5)} y={Y - 130} start={rt + 6} color={AD} size={56}>AD = 19</Chip>
        <Chip x={960} y={330} start={wf(scene, 4, 'same')} color={OK} solid size={60}>same value{f >= wf(scene, 4, 'counts') ? ': count it once' : ''}</Chip>
      </Win>
    </>
  );
};

// ---------- your turn ----------
const Variant: SceneComponent = ({ scene }) => {
  const g: Gaps = [wf(scene, 0, 'three'), wf(scene, 0, 'eight'), wf(scene, 0, 'seven')];
  return (
    <>
      <QCard gaps={VAR} on={[0, ...g, at(scene, 1)]} all={wf(scene, 1, 'all')} />
      <YourTurn />
      <Fig gaps={VAR} on={g} />
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L1 = L(1) + 40, L2 = L(2);
  const three = { n: 3, c: PB }, eight = { n: 8, c: PC }, seven = { n: 7, c: PD }, el = { n: 11, c: AD }, five = { n: 5, c: AD };
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  return (
    <>
      <Win to={L1}>
        <Label x={960} y={190} start={w(0, 'a')} size={68} color={AD}>First: AC</Label>
        <FindAC p={eight} q={three} t={{ add: w(0, 'eight'), fold: w(0, 'eight', 1) }} eqs={[
          [[T`8`, w(0, 'eight')], [T`{}+3`, w(0, 'plus')], [T`{}={}`, w(0, 'eleven')], [T`11`, w(0, 'eleven')]],
          [[T`8`, w(0, 'eight', 1)], [T`{}-3`, w(0, 'minus')], [T`{}={}`, w(0, 'five')], [T`5`, w(0, 'five')]]]} />
      </Win>
      <Win from={L1} dy={22}>
        <Chip x={CL} y={122} start={L1} color={AD} solid size={48}>AC = 11</Chip>
        <AddUp cx={CL} y={214} p={el} q={seven} start={w(1, 'more')} />
        <EqSplit x={CL} y={274} size={72} lastColor={AD} parts={[[T`11+7`, w(1, 'more')], [T`{}={}`, w(1, 'eighteen')], [T`18`, w(1, 'eighteen')]]} />
        <Fold cx={CL} y={374} long={el} short={seven} start={w(1, 'less')} />
        <EqSplit x={CL} y={494} size={72} lastColor={AD} parts={[[T`11-7`, w(1, 'less')], [T`{}={}`, w(1, 'four')], [T`4`, w(1, 'four')]]} />
        <Win from={L2}>
          <Chip x={CR} y={122} start={L2} color={AD} solid size={48}>AC = 5</Chip>
          <AddUp cx={CR} y={214} p={seven} q={five} start={w(2, 'seven')} />
          <EqSplit x={CR} y={274} size={72} lastColor={AD} parts={[[T`7`, w(2, 'seven')], [T`{}+5`, w(2, 'plus')], [T`{}={}`, w(2, 'twelve')], [T`12`, w(2, 'twelve')]]} />
          <Fold cx={CR} y={374} long={seven} short={five} start={w(2, 'seven', 1)} />
          <EqSplit x={CR} y={494} size={72} lastColor={AD} parts={[[T`7`, w(2, 'seven', 1)], [T`{}-5`, w(2, 'minus')], [T`{}={}`, w(2, 'two')], [T`2`, w(2, 'two')]]} />
        </Win>
        <Chip x={960} y={122} start={w(3, 'different')} color={OK} solid size={48}>all different ✓</Chip>
        <EqSplit x={CL} y={594} size={76} parts={[[T`18`, w(3, 'eighteen')], [T`{}+4`, w(3, 'four', 1)], [T`{}={}`, w(3, 'is')], [T`22`, w(3, 'twenty-two')]]} />
        <EqSplit x={CR} y={594} size={76} parts={[[T`12`, w(3, 'twelve')], [T`{}+2`, w(3, 'two')], [T`{}={}`, w(3, 'is', 1)], [T`14`, w(3, 'fourteen')]]} />
        <EqSplit x={960} y={692} size={96} lastColor={OK} parts={[[T`22+14`, L(4) - 6], [T`{}={}`, L(4) - 6], [T`36`, w(4, 'thirty-six')]]} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const way = wf(scene, 0, "doesn't"), both = wf(scene, 0, 'both');
  const arrow = (d: number) => {
    const p = ease(f, both, 14), x = 960 + d * (240 + 260 * p);
    return p > 0 && <g key={d}><line x1={960 + d * 240} x2={x - d * 26} y1={360} y2={360} stroke={OK} strokeWidth={16} strokeLinecap="round" /><polygon points={`${x},360 ${x - d * 46},330 ${x - d * 46},390`} fill={OK} /></g>;
  };
  return (
    <>
      <Win>
        <div style={{ position: 'absolute', left: 750, top: 330, width: 420, height: 60, borderRadius: 14, background: C.violet, color: '#fff', textAlign: 'center', fontSize: 50, lineHeight: '58px', fontWeight: 900 }}>one step</div>
      </Win>
      <Svg>{[arrow(-1), arrow(1)]}</Svg>
      {[-1, 1].map((d) => <Label key={d} x={960 + d * 290} y={320} start={way} end={both} size={72} color={RED}>?</Label>)}
      <Chip x={960} y={480} start={both} color={OK} solid size={64}>try both ways</Chip>
      <Chip x={960} y={620} start={wf(scene, 1, 'add')} color={AD} solid size={64}>add each different distance once</Chip>
      <SignOff start={wf(scene, 1, 'keep')} text="See you down the line!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause1,
  sol1: Walk, sol1b: Cases, sol2: Sol2, traps: Traps,
  variant: Variant, try2: Pause2, 'variant-sol': VarSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** YouTube thumbnail: three loose sticks (same length) over an empty line. No places, no list, no sum. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How far', <span key="d">is <span style={{ color: PD }}>D</span><span style={{ color: RED }}>?</span></span>]}>
    <svg width={640} height={600} viewBox="0 0 640 600" fontWeight={900} textAnchor="middle">
      {([['A', PA, 'B', PB, 4], ['B', PB, 'C', PC, 6], ['C', PC, 'D', PD, 9]] as const).map(([p, cp, q, cq, n], i) => (
        <g key={p} transform={`translate(0 ${76 + 146 * i})`}>
          <line x1={90} x2={550} y1={0} y2={0} stroke={cq} strokeWidth={18} />
          <circle cx={90} r={56} fill={cp} /><text x={90} y={27} fontSize={78} fill="#fff">{p}</text>
          <circle cx={550} r={56} fill={cq} /><text x={550} y={27} fontSize={78} fill="#fff">{q}</text>
          <rect x={256} y={-58} width={128} height={116} rx={26} fill="#fff" stroke={cq} strokeWidth={8} /><text x={320} y={35} fontSize={100} fill={C.ink}>{n}</text>
        </g>
      ))}
      <line x1={20} x2={620} y1={540} y2={540} stroke={MET} strokeWidth={14} strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);
