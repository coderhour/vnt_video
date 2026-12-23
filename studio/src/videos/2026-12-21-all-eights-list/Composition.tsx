import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-all-eights-list';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` (lower case, hyphens kept) in line i (words.json, whisper-aligned). */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) if (w === word && seen++ === nth) return s.lines[i].from + fr;
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const col = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;
const Mi = vc('M');

// ---------- the sorted shelf: vertical value-proportional blocks ----------
const U = 34; // px per unit of value
const SW = 150, SG = 18, PITCH = SW + SG;
type Blk = { h: number; txt?: React.ReactNode; label?: React.ReactNode; labDy?: number; fill?: string; border?: string; color?: string; op?: number; dash?: boolean };
const NEUTRAL = '#e8eaf1';
const NB = (h = 6): Blk => ({ h, txt: '?' });
const slotX = (i: number, n: number, cx: number, s = 1) => cx + (i - (n - 1) / 2) * PITCH * s;
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

const Shelf: React.FC<{ blocks: Blk[]; cx: number; base: number; scale?: number; ty?: number; line?: number; lineAt?: number; labels?: boolean; txt?: number; ghost?: boolean }> = ({
  blocks, cx, base, scale = 1, ty = 0, line = 0, lineAt = 8, labels = true, txt = 56,
}) => {
  const n = blocks.length;
  const x0 = cx - (n * SW + (n - 1) * SG) / 2;
  const tot = n * SW + (n - 1) * SG;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(0px, ${ty}px) scale(${scale})`, transformOrigin: `${cx}px ${base}px` }}>
      {labels && scale === 1 && blocks.map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + i * PITCH, width: SW, top: base + 6, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{ORD[i]}</div>
      ))}
      {blocks.map((b, i) => {
        const hp = Math.max(8, b.h * U);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * PITCH, top: base - hp, width: SW, height: hp, boxSizing: 'border-box', borderRadius: 16, opacity: b.op ?? 1,
            background: b.dash ? 'rgba(255,255,255,0.5)' : b.fill ?? NEUTRAL, border: `5px ${b.dash ? 'dashed' : 'solid'} ${b.border ?? '#cfd4e2'}`, color: b.color ?? C.ink,
            fontSize: txt, fontWeight: 900, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', paddingTop: 8, whiteSpace: 'nowrap' }}>
            {b.txt}
            {b.label && <div style={{ position: 'absolute', left: -20, width: SW + 40, top: -(txt + 14) - (b.labDy ?? 0), textAlign: 'center', fontSize: txt, fontWeight: 900, color: VIO }}>{b.label}</div>}
          </div>
        );
      })}
      {line > 0 && (
        <>
          <div style={{ position: 'absolute', left: x0 - 40, width: tot + 80, top: base - lineAt * U - 2, borderTop: `5px dashed ${MET}`, opacity: line }} />
          <div style={{ position: 'absolute', left: x0 - 100, width: 56, textAlign: 'right', top: base - lineAt * U - txt * 0.7, fontSize: txt, fontWeight: 900, color: MET, opacity: line }}>{lineAt}</div>
        </>
      )}
    </div>
  );
};
const SCALED = { scale: 0.6, ty: -390, cx: 960, base: 790, txt: 80, labels: false } as const; // base lands at y = 400
const bk = (h: number, f: number, start: number, txt: React.ReactNode, over: Partial<Blk> = {}): Blk =>
  f < start ? { h: 6, dash: true, op: 0.7 } : { h, txt, fill: '#fff', border: MET, ...over };
const lit = (c: string): Partial<Blk> => ({ fill: c + '33', border: c });

// ---------- question card and choices ----------
const CHOICES = ['12', '13', '14', '15', '16'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, m6 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A list of {mk(m1, 'eight positive whole numbers')} has {mk(m2, 'mean 8')}, {mk(m3, 'median 8')} and {mk(m4, 'range 8')}. {mk(m5, 'The number 8 appears more often than any other number')}. {mk(m6, 'What is the largest possible number in the list?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; hi?: number; hiAt?: number; greenAt?: number; end?: number; start?: number }> = ({ x, y, size, pulses = [], hi = -1, hiAt = INF, greenAt = INF, end = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const h = i === hi && f >= hiAt ? Math.min(1, pop(f, hiAt)) : 0;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : h > 0.3 ? AMB : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * Math.max(p, h)) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const ElenaTag: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 800, ...fadeUp(f, 0, 8) }}>Elena's list</div>;
};
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, m6 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Six positive whole numbers')}: {mk(m2, 'mean 10')}, {mk(m3, 'median 10')}, {mk(m4, 'range 12')}. {mk(m5, '10 appears more often than any other number')}. {mk(m6, 'Largest possible number?')}
    </div>
  );
};

const Qbox: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, boxSizing: 'border-box', border: `5px dashed ${VIO}`, borderRadius: 16, color: VIO, fontSize: size + 8, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) }}>?</div>;
};
const Flip: React.FC<{ x: number; y: number; start: number; value: string }> = ({ x, y, start, value }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.25, pop(f, start));
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', fontSize: 72, fontWeight: 900, color: OK, lineHeight: 1, whiteSpace: 'nowrap' }}>{value}</div>;
};
const Jar: React.FC<{ x: number; y: number; w: number; start: number; lines: React.ReactNode[]; line2?: number }> = ({ x, y, w, start, lines }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderTop: `6px solid ${AMB}`, borderRadius: '10px 10px 40px 40px', background: 'rgba(245,159,10,0.10)', padding: '14px 8px', textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, start, 10) }}>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wd(scene, 0, 'how');
  const w = ease(f, a, 24);
  const wob = Math.sin(Math.max(0, f - a) / 7) * 0.35;
  const blocks: Blk[] = Array.from({ length: 8 }, (_, i) => (i === 7 ? { h: 6 + 3 * w + wob * w, txt: '?', fill: '#fff', border: VIO } : NB()));
  return (
    <>
      <Shelf blocks={blocks} cx={960} base={790} labels />
      <Chip x={420} y={150} start={wd(scene, 0, 'mean')} color={GRN} size={64}>mean 8</Chip>
      <Chip x={820} y={150} start={wd(scene, 0, 'median')} color={BLU} size={64}>median 8</Chip>
      <Chip x={1260} y={150} start={wd(scene, 0, 'range')} color={AMB} size={64}>range 8</Chip>
      <div style={{ position: 'absolute', left: slotX(7, 8, 960) - 60, top: 790 - (6 + 3 * w) * U - 130 - 14 * Math.sin(Math.max(0, f - a) / 7) * w, width: 120, textAlign: 'center', fontSize: 100, fontWeight: 900, color: VIO, opacity: w }}>↑</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 1);
  void k;
  const pulses = ['twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'].map((w) => wd(scene, 4, w));
  return (
    <>
      <Shelf blocks={Array.from({ length: 8 }, () => NB())} {...SCALED} />
      <ElenaTag x={60} y={330} />
      <QCard x={60} y={440} w={1800} sz={50} m1={wd(scene, 1, 'eight')} m2={wd(scene, 2, 'mean')} m3={wd(scene, 2, 'median')} m4={wd(scene, 2, 'range')} m5={wd(scene, 3, 'eight')} m6={wd(scene, 3, 'what')} />
      <ChoiceRow x={60} y={730} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const BrCurly: React.FC<{ x1: number; x2: number; y: number; start: number }> = ({ x1, x2, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} v 18 h ${(x2 - x1) * p} v -18`} fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const blocks = Array.from({ length: 8 }, () => NB());
  const x4 = slotX(3, 8, 960, 0.6) - 54, x5 = slotX(4, 8, 960, 0.6) + 54;
  const sm = wd(scene, 1, 'more');
  const p = ease(f, sm, 18);
  return (
    <>
      <Shelf blocks={blocks} {...SCALED} />
      <BrCurly x1={x4} x2={x5} y={408} start={wd(scene, 0, 'middle')} />
      <Label x={960} y={440} start={wd(scene, 0, 'middle')} size={48} weight={800} color={GRN}>middle pair</Label>
      <Chip x={960} y={500} center start={wd(scene, 0, 'average')} color={GRN} soft size={54}>average 8</Chip>
      <Label x={100} y={470} start={4} size={54} weight={900} center={false} color={C.muted}>What we know</Label>
      <EqSplit x={100} y={550} parts={[[T`8 \times 8 =`, wd(scene, 0, 'mean')], [T`64`, wd(scene, 0, 'sixty-four')]]} size={64} lastColor={OK} />
      <Label x={560} y={560} start={wd(scene, 0, 'add')} size={48} weight={800} center={false} color={C.muted}>total</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${slotX(0, 8, 960, 0.6)} 262 C ${slotX(0, 8, 960, 0.6)} 190, ${slotX(7, 8, 960, 0.6)} 190, ${slotX(7, 8, 960, 0.6)} 262`} fill="none" stroke={VIO} strokeWidth={7} strokeDasharray={`${1200 * p} 1400`} strokeLinecap="round" />
      </svg>
      <Chip x={960} y={150} center start={sm} color={VIO} size={56}>+8</Chip>
      <Label x={100} y={650} start={sm} size={60} weight={800} center={false}><Tex tex={T`\text{biggest} = \text{smallest} + 8`} size={60} /></Label>
      <Chip x={100} y={745} start={wd(scene, 1, 'big')} color={VIO} soft size={52}>Goal: biggest as big as possible</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: push the rest down ----------
const M_UP = 11, M_LOW = 3;
const Push: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const sM = wd(scene, 0, 'm'), sLow = wd(scene, 0, 'minus');
  const slide = ease(f, wd(scene, 2, 'each'), 22);
  const s67 = ease(f, wd(scene, 4, 'sixth'), 24);
  const hs = [M_LOW, 5 - 2 * slide, 6 - 3 * slide, 7, 9, 10 - 2 * s67, 10.5 - 2.5 * s67, M_UP];
  const blocks: Blk[] = hs.map((h) => ({ h, fill: '#fff', border: MET }));
  blocks[7] = { h: M_UP, txt: f >= sM ? 'M' : '', fill: VIO + '22', border: VIO, color: VIO };
  if (f >= sLow) blocks[0] = { ...blocks[0], txt: 'M−8', fill: GRN + '22', border: GRN, color: GRN };
  const t23 = wd(scene, 2, 'minus');
  if (f >= t23) { blocks[1] = { ...blocks[1], txt: 'M−8', fill: GRN + '22', border: GRN, color: GRN }; blocks[2] = { ...blocks[2], txt: 'M−8', fill: GRN + '22', border: GRN, color: GRN }; }
  if (f >= wd(scene, 4, 'at')) blocks[4] = { ...blocks[4], txt: '≥8' };
  if (f >= wd(scene, 4, 'sixth')) { blocks[5] = { ...blocks[5], txt: '≥8' }; blocks[6] = { ...blocks[6], txt: '≥8' }; }
  if (f >= L4) { [3, 4].forEach((i) => { blocks[i] = { ...blocks[i], ...lit(AMB) }; }); }
  const arrows = [1, 2, 3, 4, 5, 6].map((i) => wd(scene, 1, 'make', 1) + (i - 1) * 7);
  return (
    <>
      <Shelf blocks={blocks} cx={880} base={790} line={1} />
      {[1, 2, 3, 4, 5, 6].map((i) => {
        if (f < arrows[i - 1] || f >= L3) return null;
        const top = 790 - hs[i] * U;
        return <div key={i} style={{ position: 'absolute', left: slotX(i, 8, 880) - 40, top: top - 100 + 8 * Math.sin(f / 6 + i), width: 80, textAlign: 'center', fontSize: 80, fontWeight: 900, color: AMB, opacity: ease(f, arrows[i - 1], 8) * (1 - ease(f, L3 - 8, 8)) }}>↓</div>;
      })}
      <Jar x={1580} y={300} w={300} start={wd(scene, 1, 'total')} lines={['total', '64']} />
      {f < L5 && <BrCurly x1={slotX(3, 8, 880) - 75} x2={slotX(4, 8, 880) + 75} y={420} start={wd(scene, 3, 'middle')} />}
      <EqSplit x={880} y={330} center end={L5} parts={[[T`\text{4th} + \text{5th} =`, wd(scene, 3, 'add')], [col(AMB, 16), wd(scene, 3, 'sixteen')]]} size={60} />
    </>
  );
};

// ---------- solution 1: the bound ----------
const Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const hs = [3, 3, 3, 7, 9, 8, 8, 11];
  const t = [wd(scene, 0, 'three'), wd(scene, 0, 'plus', 0), wd(scene, 0, 'plus', 1), wd(scene, 0, 'plus', 2), wd(scene, 0, 'plus', 3)];
  const cols = [GRN, AMB, BLU, BLU, VIO];
  const groups = [[0, 1, 2], [3, 4], [5], [6], [7]];
  const blocks: Blk[] = hs.map((h) => ({ h, fill: '#fff', border: MET }));
  groups.forEach((g, k) => { if (f >= t[k]) g.forEach((i) => { blocks[i] = { ...blocks[i], ...lit(cols[k]) }; }); });
  const r2 = wd(scene, 1, 'four'), noList = wd(scene, 1, 'no');
  const done = f >= L5;
  return (
    <>
      <Shelf blocks={blocks} {...SCALED} line={1} />
      <EqSplit x={260} y={440} end={L3} size={60} parts={[
        [T`3${col(GRN, '(')}${Mi}-8${col(GRN, ')')}`, t[0]],
        [T`+\,${col(AMB, 16)}`, t[1]], [T`+\,${col(BLU, 8)}`, t[2]], [T`+\,${col(BLU, 8)}`, t[3]], [T`+\,${Mi}`, t[4]],
      ]} />
      <EqSplit x={260} y={520} end={L3} size={60} parts={[[T`= 4${Mi} + 8`, r2]]} />
      <Chip x={900} y={520} start={noList} end={L3} color={AMB} soft size={50}>lowest possible total</Chip>
      <EqSplit x={260} y={600} size={60} end={L4} parts={[[T`4${Mi} + 8`, wd(scene, 2, 'four')], [T`\le 64`, wd(scene, 2, 'sixty-four', 1)]]} />
      <EqSplit x={260} y={680} size={60} parts={[[T`4${Mi}`, wd(scene, 2, 'four', 1)], [T`\le`, wd(scene, 2, 'is', 2)], [T`56`, wd(scene, 2, 'fifty-six')]]} />
      <EqSplit x={260} y={760} size={60} parts={[[T`${Mi} \le`, L4 + 8]]} />
      <Qbox x={430} y={752} start={L4 + 12} end={L5} />
      <Flip x={430} y={752} start={L5} value="14" />
      <Win from={L5} to={INF}><Confetti x={1500} y={640} start={L5} seed={14} /></Win>
      {done && <Badge x={1500} y={640} value="14" start={L5} />}
      <Chime start={L5 + 6} />
    </>
  );
};

// ---------- solution 1: check ----------
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const f14 = wd(scene, 0, 'fourteen'), f6 = wd(scene, 0, 'six');
  const vs = [6, 6, 6, 8, 8, 8, 8, 14];
  const starts = [f6, wd(scene, 1, 'six', 0), wd(scene, 1, 'six', 1), wd(scene, 1, 'six', 2), wd(scene, 1, 'eight', 0), wd(scene, 1, 'eight', 1), wd(scene, 1, 'eight', 2), wd(scene, 1, 'eight', 3)];
  const blocks: Blk[] = vs.map((v, i) => {
    if (i === 7) return f >= f14 ? { h: 14 * ease(f, f14, 16), txt: '14', fill: VIO + '22', border: VIO, color: VIO } : { h: 6, dash: true, op: 0.7 };
    if (i === 0) return f >= f6 ? { h: v * ease(f, f6, 16), txt: '6', fill: GRN + '22', border: GRN, color: GRN } : { h: 6, dash: true, op: 0.7 };
    const s = i < 3 ? wd(scene, 1, 'six', i) : wd(scene, 1, 'eight', i - 3);
    return f >= s ? { h: v * ease(f, s, 14), txt: `${v}`, fill: '#fff', border: MET } : { h: 6, dash: true, op: 0.7 };
  });
  void starts;
  return (
    <>
      <Shelf blocks={blocks} cx={880} base={790} line={1} />
      <Eq x={880} y={150} center start={wd(scene, 0, 'six')} end={L2} tex={T`14 - 8 = 6`} size={64} />
      <Jar x={1580} y={300} w={300} start={wd(scene, 0, 'lowest')} lines={['lowest', 'total', '64', 'exactly']} />
      <Label x={250} y={125} start={wd(scene, 2, 'mean')} end={L4} size={56} weight={800} center={false} color={OK}>mean 8 ✓</Label>
      <Eq x={250} y={205} start={wd(scene, 2, 'median')} end={L4} tex={T`\text{median } (8+8) \div 2 = 8 \;${col(OK, T`\checkmark`)}`} size={60} />
      <Eq x={250} y={290} start={wd(scene, 2, 'fourteen')} end={L4} tex={T`\text{range } 14 - 6 = 8 \;${col(OK, T`\checkmark`)}`} size={60} />
      <Chip x={250} y={385} start={wd(scene, 2, 'eight', 2)} end={L4} color={GRN} soft size={50}>8: four times</Chip>
      <Chip x={680} y={385} start={wd(scene, 2, 'six', 1)} end={L4} color={AMB} soft size={50}>6: three times</Chip>
      <Chip x={1120} y={385} start={wd(scene, 2, 'three')} end={L4} color={OK} soft size={50}>mode ✓</Chip>
      <ChoiceRow x={150} y={170} size={56} start={L4} greenAt={wd(scene, 3, 'choice')} />
    </>
  );
};

// ---------- solution 2: the seesaw ----------
const PX = 960, PY = 600, UB = 40, UG = 4;
const Unit: React.FC<{ x: number; start: number; color: string; end?: number; grey?: number }> = ({ x, start, color, end = INF, grey = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: PY - 14 - UB, width: UB, height: UB, boxSizing: 'border-box', borderRadius: 8, background: grey > 0 ? MET : color, border: '3px solid #fff', transform: `scale(${pop(f, start)})`, transformOrigin: '50% 100%', opacity: 1 - 0.5 * grey }} />;
};
const rx = (k: number) => PX + 30 + k * (UB + UG);
const lx = (k: number) => PX - 30 - UB - k * (UB + UG);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const l2 = L(1), l3 = L(2), l4 = L(3), l5 = L(4), l6 = L(5), l7 = L(6), l8 = L(7);
  // unit blocks: right = above 8, left = below 8
  const R4 = Array.from({ length: 7 }, (_, k) => wd(scene, 3, 'seven') + k * 5 - 0);
  const L5b = [wd(scene, 4, 'three'), wd(scene, 4, 'three') + 8, wd(scene, 4, 'three') + 16];
  const R6 = Array.from({ length: 6 }, (_, k) => wd(scene, 5, 'six') + k * 5);
  const L6b = Array.from({ length: 6 }, (_, k) => wd(scene, 5, 'three') + k * 7);
  const cnt = (arr: number[], a: number, b: number) => arr.filter((s) => f >= s && f < b).length;
  const rc = f >= l6 ? cnt(R6, l6, l7 - 1) + (f >= l7 ? 6 : 0) : f >= l4 ? cnt(R4, l4, l6) : 0;
  const lc = f >= l6 ? cnt(L6b, l6, l7 - 1) + (f >= l7 ? 6 : 0) : f >= l5 ? cnt(L5b, l5, l6) : 0;
  const uneven2 = f >= wd(scene, 1, 'sits', 1) && f < l3 ? 0 : 0;
  void uneven2;
  const target = f >= l8 ? 0 : 1.2 * (rc - lc);
  const sm = interpolate(f, [0, 1], [0, 1]);
  void sm;
  // a smooth angle: ease toward target with a spring-like blend over the last few frames
  const angle = (() => {
    // sample counts a few frames ago for a gentle ease
    const cntAt = (ff: number) => {
      const r = ff >= l6 ? R6.filter((s) => ff >= s && ff < l7 - 1).length + (ff >= l7 ? 6 : 0) : ff >= l4 ? R4.filter((s) => ff >= s && ff < l6).length : 0;
      const l = ff >= l6 ? L6b.filter((s) => ff >= s && ff < l7 - 1).length + (ff >= l7 ? 6 : 0) : ff >= l5 ? L5b.filter((s) => ff >= s && ff < l6).length : 0;
      return 1.2 * (r - l);
    };
    let a = 0;
    for (let k = 0; k < 8; k++) a += cntAt(f - k * 2) / 8;
    return f >= l8 ? 0 : a;
  })();
  void target;
  const tips = wd(scene, 4, 'tips');
  const beamColor = f >= tips - 20 && f < l6 ? RED : f >= l7 ? OK : '#5a6275';
  const fadeIn = ease(f, wd(scene, 0, 'seesaw'), 14);
  const balanced = f >= wd(scene, 6, 'down');
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: fadeIn * (1 - ease(f, l8 - 4, 8)) }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <polygon points={`${PX},${PY + 10} ${PX - 90},${PY + 150} ${PX + 90},${PY + 150}`} fill={VIO} opacity={0.85} />
          {balanced && <circle cx={PX} cy={PY} r={70} fill="none" stroke={OK} strokeWidth={8} opacity={0.5 + 0.4 * Math.sin(f / 5)} />}
        </svg>
        <div style={{ position: 'absolute', left: PX - 60, top: PY + 160, width: 120, textAlign: 'center', fontSize: 72, fontWeight: 900, color: VIO }}>8</div>
        <div style={{ position: 'absolute', inset: 0, transform: `rotate(${angle}deg)`, transformOrigin: `${PX}px ${PY}px` }}>
          <div style={{ position: 'absolute', left: PX - 700, top: PY - 14, width: 1400, height: 28, borderRadius: 14, background: beamColor, boxShadow: balanced ? `0 0 28px ${OK}` : 'none' }} />
          {R4.map((s, k) => <Unit key={'a' + k} x={rx(k)} start={s} end={l6} color={OK} />)}
          {L5b.map((s, k) => <Unit key={'b' + k} x={lx(k)} start={s} end={l6} color={AMB} />)}
          {R6.map((s, k) => <Unit key={'c' + k} x={rx(k)} start={s} color={OK} />)}
          {L6b.map((s, k) => <Unit key={'d' + k} x={lx(k)} start={s} color={AMB} />)}
          {/* cancelling pair, 4th and 5th */}
          <Unit x={lx(4)} start={wd(scene, 1, 'below')} end={l4} color={AMB} grey={ease(f, wd(scene, 2, 'sixth'), 20)} />
          <Unit x={rx(4)} start={wd(scene, 1, 'above')} end={l4} color={OK} grey={ease(f, wd(scene, 2, 'sixth'), 20)} />
        </div>
      </div>
      <Chip x={1300} y={330} center start={wd(scene, 0, 'above')} end={l3} color={OK} size={54}>above 8</Chip>
      <Chip x={620} y={330} center start={wd(scene, 0, 'below')} end={l3} color={AMB} size={54}>below 8</Chip>
      <Eq x={960} y={200} center start={wd(scene, 1, 'middle')} end={l3} tex={T`\text{4th} + \text{5th} = 16`} size={60} />
      <Label x={lx(4) + 20} y={470} start={wd(scene, 1, 'below')} end={l3} size={48}>4th</Label>
      <Label x={rx(4) + 20} y={470} start={wd(scene, 1, 'above')} end={l3} size={48}>5th</Label>
      {/* L3: where the others sit */}
      {[['6th', 'sixth', 1000], ['7th', 'seventh', 1150]].map(([t, w, x], k) => (
        <Label key={k} x={x as number} y={500} start={wd(scene, 2, w as string)} end={l4} size={48} color={OK}>{t}</Label>
      ))}
      {[['1st', 'first', 600], ['2nd', 'first', 470], ['3rd', 'three', 340]].map(([t, w, x], k) => (
        <Label key={k} x={x as number} y={500} start={wd(scene, 2, w as string) + k * 6} end={l4} size={48} color={AMB}>{t}</Label>
      ))}
      {/* L4: fifteen */}
      <EqSplit x={1260} y={330} center end={l6} parts={[[T`15 - 8 =`, wd(scene, 3, 'fifteen')], [T`7`, wd(scene, 3, 'seven')]]} size={60} />
      <Label x={560} y={250} start={wd(scene, 3, 'smallest')} end={l6} size={52} weight={800}>smallest = <span style={{ color: f >= wd(scene, 3, 'seven', 1) ? AMB : 'transparent' }}>7</span></Label>
      <Eq x={560} y={330} center start={wd(scene, 3, 'one')} end={l5} tex={T`8 - 7 = 1 \text{ below}`} size={56} />
      {/* L5 */}
      <Label x={560} y={330} start={wd(scene, 4, 'at')} end={l6} size={52} weight={800} color={AMB}>3 at most</Label>
      <Chip x={1330} y={410} center start={wd(scene, 4, 'seven')} end={l6} color={OK} soft size={52}>7 up</Chip>
      <Chip x={560} y={430} center start={wd(scene, 4, 'down')} end={l6} color={AMB} soft size={52}>3 down</Chip>
      {/* L6 */}
      <EqSplit x={1300} y={330} center end={l8} parts={[[T`14 - 8 =`, wd(scene, 5, 'fourteen')], [T`6`, wd(scene, 5, 'six')]]} size={60} />
      <Label x={560} y={250} start={wd(scene, 5, 'smallest')} end={l8} size={52} weight={800}>smallest = <span style={{ color: f >= wd(scene, 5, 'six', 1) ? AMB : 'transparent' }}>6</span></Label>
      <Eq x={560} y={330} center start={wd(scene, 5, 'two')} end={l8} tex={T`8 - 6 = 2 \text{ below}`} size={56} />
      <EqSplit x={560} y={410} center end={l8} parts={[[T`3 \times 2 =`, wd(scene, 5, 'three')], [T`6`, wd(scene, 5, 'make')]]} size={60} />
      {/* L7 */}
      <Chip x={960} y={420} center start={wd(scene, 6, 'down')} end={l8} color={OK} size={72}>6 = 6</Chip>
      {/* L8 */}
      <Card x={260} y={250} w={1400} h={330} start={l8} color={VIO} />
      <Label x={960} y={290} start={l8 + 4} size={64} weight={900} color={VIO}>Pick it when:</Label>
      <Label x={960} y={390} start={wd(scene, 7, 'mean', 0)} size={60} weight={800}>the mean is fixed</Label>
      <Label x={960} y={480} start={wd(scene, 7, 'choices')} size={60} weight={800}>and the choices are close</Label>
    </>
  );
};

// ---------- traps ----------
const GREY_OK = '#6bb596';
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const plain = (h: number, txt?: React.ReactNode, over: Partial<Blk> = {}): Blk => ({ h, txt, fill: '#fff', border: MET, ...over });
  let blocks: Blk[];
  if (f < wd(scene, 0, 'sixteen')) blocks = Array.from({ length: 8 }, () => NB());
  else if (f < L3) {
    const s16 = wd(scene, 0, 'sixteen'), e1 = wd(scene, 1, 'eight'), n1 = wd(scene, 1, 'nothing');
    blocks = [f >= e1 ? plain(8, '8') : NB(), ...[8, 8.5, 9, 9, 9.5, 10].map((h) => (f >= n1 ? plain(h * ease(f, n1, 14)) : NB())), plain(16 * ease(f, s16, 16), '16', { fill: RED + '22', border: RED, color: RED })];
  } else if (f < L4) {
    const sv = wd(scene, 2, 'seven'), s15 = wd(scene, 2, 'fifteen');
    blocks = [7, 7, 7, 8, 8, 8, 8, 15].map((v, i) => (i === 7 ? (f >= s15 ? plain(15 * ease(f, s15, 14), '15', { fill: RED + '22', border: RED, color: RED }) : NB()) : f >= sv ? plain(v * ease(f, sv, 14), `${v}`) : NB()));
  } else if (f < L5 || f < wd(scene, 4, 'five')) {
    const a: [number, number][] = [[4, wd(scene, 3, 'four')], ...[0, 1, 2, 3, 4, 5].map((k): [number, number] => [8, wd(scene, 3, 'eight') + k * 4]), [12, wd(scene, 3, 'twelve', 0)]];
    blocks = a.map(([v, s]) => (f >= s ? plain(v * ease(f, s, 12), `${v}`, { fill: GREY_OK + '33', border: GREY_OK }) : NB()));
  } else {
    const a: [number, number][] = [[5, wd(scene, 4, 'five')], [7, wd(scene, 4, 'seven', 0)], [7, wd(scene, 4, 'seven', 1)], ...[0, 1, 2, 3].map((k): [number, number] => [8, wd(scene, 4, 'four') + 8 + k * 6]), [13, wd(scene, 4, 'thirteen', 1)]];
    blocks = a.map(([v, s]) => (f >= s ? plain(v * ease(f, s, 12), `${v}`, { fill: GREY_OK + '33', border: GREY_OK }) : NB()));
  }
  void L2;
  const cardEnd = L3;
  return (
    <>
      <Shelf blocks={blocks} {...SCALED} line={1} />
      {/* E */}
      <Card x={300} y={470} w={1320} h={330} start={0} end={cardEnd} />
      <Label x={360} y={485} start={wd(scene, 0, 'e')} end={cardEnd} size={56} weight={900} center={false} color={RED}>Choice E</Label>
      <EqSplit x={360} y={575} end={cardEnd} size={64} parts={[[T`16`, wd(scene, 0, 'sixteen')], [T`= 8 + 8`, wd(scene, 0, 'plus')]]} />
      <Label x={900} y={590} start={wd(scene, 0, 'range')} end={cardEnd} size={50} weight={800} center={false} color={C.muted}>range + mean</Label>
      <Label x={360} y={700} start={wd(scene, 1, 'mean')} end={cardEnd} size={64} weight={900} center={false} color={RED}>mean &gt; 8 ✗</Label>
      {/* D */}
      <Card x={300} y={470} w={1320} h={350} start={L3} end={L4} />
      <Label x={360} y={485} start={L3 + 4} end={L4} size={56} weight={900} center={false} color={RED}>Choice D</Label>
      <EqSplit x={360} y={560} end={L4} size={60} parts={[[T`15 \to \text{smallest}`, wd(scene, 2, 'fifteen')], [T`7`, wd(scene, 2, 'seven')]]} />
      <EqSplit x={360} y={635} end={L4} size={60} parts={[[T`\text{lowest total} =`, wd(scene, 2, 'lowest')], [T`68`, wd(scene, 2, 'sixty-eight')]]} />
      <EqSplit x={360} y={710} end={L4} size={60} lastColor={RED} parts={[[T`68 - 64 =`, wd(scene, 2, "that's")], [T`4`, wd(scene, 2, 'four')], [<span key='x' style={{ color: RED, fontWeight: 900, fontSize: 56, marginLeft: 20 }}>too many ✗</span>, wd(scene, 2, 'too')]]} />
      {/* A */}
      <Card x={300} y={470} w={1320} h={150} start={L4} end={L5} color={GREY_OK} />
      <Label x={360} y={500} start={wd(scene, 3, 'twelve')} end={L5} size={64} weight={900} center={false} color={GREY_OK}>Choice A: 12 works ✓</Label>
      {/* B */}
      <Card x={300} y={470} w={1320} h={235} start={L5} color={GREY_OK} />
      <Label x={360} y={490} start={wd(scene, 4, 'works')} size={64} weight={900} center={false} color={GREY_OK}>Choice B: 13 works ✓</Label>
      <EqSplit x={360} y={580} size={64} parts={[[T`14`, wd(scene, 4, 'fourteen')], [T`> 13 > 12`, wd(scene, 4, 'beats')]]} />
      <ChoiceRow x={250} y={740} size={54} start={wd(scene, 4, 'fourteen') - 4} hi={2} hiAt={wd(scene, 4, 'beats')} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard y={170} w={1800} sz={56} m1={wd(scene, 0, 'six')} m2={wd(scene, 0, 'mean')} m3={wd(scene, 0, 'median')} m4={wd(scene, 0, 'range')} m5={wd(scene, 1, 'ten')} m6={wd(scene, 1, 'what')} />
    <Shelf blocks={Array.from({ length: 6 }, () => NB())} cx={960} base={790} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={170} w={1240} sz={50} />
    <Shelf blocks={Array.from({ length: 6 }, () => NB())} cx={660} base={790} scale={0.8} ty={-120} labels={false} txt={64} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const hs = [3, 3, 8, 12, 12, 15];
  const real = [6, 6, 10, 10, 10, 18];
  const fill = (i: number) => {
    const s = i === 0 ? wd(scene, 5, 'six', 0) : i === 1 ? wd(scene, 5, 'six', 1) : i < 5 ? wd(scene, 5, 'ten', i - 2) : wd(scene, 5, 'eighteen');
    return s;
  };
  const blocks: Blk[] = hs.map((h, i) => {
    const s = fill(i);
    if (f >= s) return { h: h + (real[i] - h) * ease(f, s, 16), txt: `${real[i]}`, fill: i === 5 ? OK + '33' : '#fff', border: i === 5 ? OK : MET, color: i === 5 ? OK : C.ink };
    return { h, fill: '#fff', border: MET };
  });
  const mAt = wd(scene, 1, 'm'), m12 = wd(scene, 1, 'twelve');
  if (f >= m12 && f < s6(scene)) { blocks[0] = { ...blocks[0], label: 'M−12', border: GRN, fill: GRN + '22' }; blocks[1] = { ...blocks[1], label: 'M−12', labDy: 56, border: GRN, fill: GRN + '22' }; }
  if (f >= mAt && f < s6(scene)) blocks[5] = { ...blocks[5], label: 'M', border: VIO, fill: VIO + '22', color: VIO };
  if (f >= wd(scene, 1, 'ten') && f < s6(scene)) blocks[4] = { ...blocks[4], label: '≥10' };
  if (f >= wd(scene, 0, 'third') ) { [2, 3].forEach((i) => { if (f < fill(i)) blocks[i] = { ...blocks[i], ...lit(AMB) }; }); }
  const bx1 = slotX(2, 6, 600) - 75, bx2 = slotX(3, 6, 600) + 75;
  return (
    <>
      <Shelf blocks={blocks} cx={600} base={790} line={1} lineAt={10} />
      {f < s6(scene) && <BrCurly x1={bx1} x2={bx2} y={330} start={wd(scene, 0, 'third')} />}
      <Eq x={600} y={240} center start={wd(scene, 0, 'third')} end={L2} tex={T`\text{3rd} + \text{4th} = ${col(AMB, 20)}`} size={56} />
      <EqSplit x={1140} y={130} end={L4} size={56} parts={[[T`6 \times`, wd(scene, 0, 'six')], [T`10`, wd(scene, 0, 'ten')], [T`= 60`, wd(scene, 0, 'sixty')]]} />
      <EqSplit x={1140} y={230} end={L4} size={52} parts={[[T`2(${Mi}-12)`, wd(scene, 2, 'two')], [T`+\,20`, wd(scene, 2, 'plus', 0)], [T`+\,10`, wd(scene, 2, 'plus', 1)], [T`+\,${Mi}`, wd(scene, 2, 'plus', 2)]]} />
      <EqSplit x={1140} y={320} end={L4} size={56} parts={[[T`= 3${Mi}`, wd(scene, 2, 'three')], [T`+\,6`, wd(scene, 2, 'plus', 3)]]} />
      <EqSplit x={1140} y={430} size={56} end={L5} parts={[[T`3${Mi} + 6`, wd(scene, 3, 'three')], [T`\le 60`, wd(scene, 3, 'sixty')]]} />
      <EqSplit x={1140} y={520} size={56} end={L5} parts={[[T`3${Mi}`, wd(scene, 3, 'three', 1)], [T`\le`, wd(scene, 3, 'is', 1)], [T`54`, wd(scene, 3, 'fifty-four')]]} />
      <EqSplit x={1140} y={610} size={56} parts={[[T`${Mi} \le`, L4 + 8]]} />
      <Qbox x={1370} y={600} start={wd(scene, 3, 'largest')} end={L5} />
      <Flip x={1370} y={598} start={L5} value="18" />
      <Win from={L5} to={L6}><Confetti x={1700} y={270} start={L5} seed={18} /></Win>
      <Win from={L5} to={L6}><Badge x={1700} y={270} value="18" start={L5} /></Win>
      <Chime start={L5 + 6} />
      <Chip x={1140} y={430} start={wd(scene, 5, 'ten', 3)} color={GRN} soft size={52}>10: three times</Chip>
      <Chip x={1140} y={520} start={wd(scene, 5, 'twice')} color={AMB} soft size={52}>6: twice ✓</Chip>
    </>
  );
};
const s6 = (scene: Scene) => wd(scene, 5, 'six', 0);

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={220} start={wd(scene, 0, 'fixed')} end={L2} size={74} weight={900}>Total fixed?</Label>
      <Label x={960} y={340} start={wd(scene, 0, 'push')} end={L2} size={64} weight={800} color={C.muted}>one number big →</Label>
      <Chip x={960} y={480} center start={wd(scene, 0, 'low')} end={L2} color={GRN} size={62}>push the others low</Chip>
      <Label x={960} y={250} start={wd(scene, 1, 'build')} end={L3 + 400} size={74} weight={900} color={GRN}>Build the list</Label>
      <Chip x={960} y={400} center start={wd(scene, 1, 'check')} end={L3 + 400} color={VIO} soft size={62}>check every rule</Chip>
      <Label x={960} y={540} start={wd(scene, 1, 'mode')} end={L3 + 400} size={60} weight={800}>the mode too</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy list-building!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-push': Push,
  'sol1-bound': Bound,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the eight-slot shelf, one tall block. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Tall', <span key="g" style={{ color: RED }}>Now?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 660, display: 'flex', justifyContent: 'center', gap: 12, whiteSpace: 'nowrap' }}>
        {[['mean 8', GRN], ['median 8', BLU], ['range 8', AMB]].map(([t, c]) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '2px 12px', fontSize: 48, fontWeight: 800 }}>{t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: 20, width: 660, display: 'flex', alignItems: 'flex-end', gap: 8 }}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ position: 'relative', width: 66, height: i === 7 ? 400 : 120, boxSizing: 'border-box', borderRadius: 14, background: i === 7 ? VIO + '22' : NEUTRAL, border: `6px solid ${i === 7 ? VIO : '#cfd4e2'}`, display: 'flex', justifyContent: 'center', paddingTop: 6, fontSize: 56, fontWeight: 900, color: i === 7 ? VIO : C.ink }}>
            ?
            {i === 7 && <div style={{ position: 'absolute', top: -86, left: -8, width: 80, textAlign: 'center', fontSize: 96, color: RED }}>↑</div>}
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
