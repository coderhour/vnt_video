import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-sevens-in-factorial';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const GSOFT = 'rgba(12, 194, 129, 0.2)';
const RSOFT = 'rgba(239, 67, 67, 0.16)';
const VSOFT = 'rgba(123, 97, 255, 0.18)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken word `word` in line i (words.json, whisper-aligned). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lerp = (a: number, b: number, k: number, n: number) => Math.round(a + ((b - a) * k) / Math.max(1, n));

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' }}>{children}</span>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode; bg?: boolean }> = ({ from = 0, to = INF, children, bg = false }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o, background: bg ? C.bg : undefined }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- number tiles ----------
type Pos = (n: number) => { x: number; y: number };
const TW = 80;
const tposMain: Pos = (n) => ({ x: 40 + ((n - 1) % 15) * 92, y: n > 15 ? 420 : 260 });
const tcMain = (n: number) => ({ x: tposMain(n).x + TW / 2, y: tposMain(n).y + TW / 2 });

type Paint = { bg?: string; bd?: string; fg?: string; op?: number; sc?: number };
const Tiles: React.FC<{ ns?: number[]; pos?: Pos; w?: number; start?: number; end?: number; lit: (n: number) => number; paint?: (n: number, f: number) => Paint | undefined }> = ({
  ns = Array.from({ length: 30 }, (_, i) => i + 1), pos = tposMain, w = TW, start = 0, end = INF, lit, paint,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {ns.map((n) => {
        const l = lit(n);
        const on = f >= l;
        const p = (paint && paint(n, f)) || {};
        const bump = on ? 1 + 0.16 * Math.max(0, 1 - (f - l) / 10) : 1;
        const { x, y } = pos(n);
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: w, height: w, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
            background: p.bg ?? (on ? '#fff' : '#eceef4'), color: p.fg ?? (on ? C.ink : '#a7aebf'), border: `5px solid ${p.bd ?? (on ? '#cfd4e2' : '#e1e4ec')}`, opacity: p.op ?? 1, transform: `scale(${(p.sc ?? 1) * bump})`, boxShadow: on ? '0 3px 10px rgba(30,40,80,0.10)' : 'none' }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};

/** A grey note centred under tiles a..b of the main board. */
const RangeNote: React.FC<{ a: number; b: number; start: number; end?: number; children: React.ReactNode }> = ({ a, b, start, end = INF, children }) => {
  const pa = tposMain(a);
  const pb = tposMain(b);
  return <Label x={(pa.x + pb.x + TW) / 2} y={pa.y + TW + 6} start={start} end={end} color={MET}>{children}</Label>;
};

const Ring: React.FC<{ n: number; start: number; end?: number; color?: string; pos?: Pos; w?: number }> = ({ n, start, end = INF, color = RED, pos = tposMain, w = TW }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const { x, y } = pos(n);
  const p = pop(f, start);
  return <div style={{ position: 'absolute', left: x - 10, top: y - 10, width: w + 20, height: w + 20, boxSizing: 'border-box', borderRadius: '50%', border: `7px solid ${color}`, transform: `scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }} />;
};

/** The running "n = k" header above the tiles. */
const NHead: React.FC<{ lit: (n: number) => number; from?: number; start?: number; end?: number }> = ({ lit, from = 1, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let k = 0;
  for (let n = from; n <= 30; n++) if (f >= lit(n)) k = n;
  if (!k) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      <Tex tex={T`n = ${k}`} size={64} color={C.ink} />
    </div>
  );
};

// ---------- the sevens jar ----------
const JX = 1470, JY = 270, JW = 330, JH = 480;
type Kind = 'g' | 'v' | 'r' | 'o';
const slotH = (n: number) => (JH - 8 * (n - 1)) / n;
const slotCenter = (n: number, i: number, x = JX, y = JY) => ({ x: x + JW / 2, y: y + JH - (i + 0.5) * slotH(n) - i * 8 });
const KC: Record<Kind, string> = { g: GRN, v: VIO, r: RED, o: RED };

const Jar: React.FC<{
  x?: number; y?: number; kinds: Kind[]; start?: number; end?: number; ghost?: number[]; ghostChar?: string; xAt?: number; flash?: number; glow?: [number, number];
  label?: React.ReactNode; labelAt?: number; counter?: { text: string; vals: [number, number][]; redFrom?: number }; noCounter?: boolean;
}> = ({ x = JX, y = JY, kinds, start = 0, end = INF, ghost = [], ghostChar = '7', xAt = INF, flash = INF, glow, label, labelAt = 0, counter }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = kinds.length;
  const sh = slotH(n);
  let cv = 0;
  if (counter) for (const [fr, v] of counter.vals) if (f >= fr) cv = v;
  const fl = f >= flash && f < flash + 26 ? Math.sin((Math.PI * (f - flash)) / 26) : 0;
  const gl = glow && f >= glow[0] && f < glow[1] ? 0.5 + 0.5 * Math.sin((f - glow[0]) / 4) : 0;
  const red = counter?.redFrom !== undefined && cv >= counter.redFrom;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {counter && (
        <div style={{ position: 'absolute', left: x, top: y - 84, width: JW, height: 68, boxSizing: 'border-box', borderRadius: 999, background: '#fff', border: `5px solid ${red ? RED : GRN}`, color: red ? RED : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${1 + 0.1 * Math.max(0, 1 - (f - (counter.vals.filter(([fr]) => f >= fr).slice(-1)[0]?.[0] ?? -99)) / 10)})` }}>
          {counter.text}: {cv}
        </div>
      )}
      {kinds.map((k, i) => {
        const c = slotCenter(n, i, x, y);
        const isRed = k === 'r' || k === 'o';
        const gh = ghost[i] !== undefined && f >= ghost[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: c.y - sh / 2, width: JW, height: sh, boxSizing: 'border-box', borderRadius: 22, border: `6px ${k === 'o' ? 'dashed' : 'solid'} ${KC[k]}`, background: isRed && fl > 0 ? `rgba(239,67,67,${0.12 + 0.5 * fl})` : '#fff',
            boxShadow: !isRed && gl ? `0 0 ${10 + 26 * gl}px ${KC[k]}` : isRed && fl > 0 ? `0 0 ${30 * fl}px ${RED}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {gh && !isRed && <span style={{ fontSize: 56, fontWeight: 900, color: KC[k], opacity: 0.4 * ease(f, ghost[i], 10) }}>{ghostChar}</span>}
            {isRed && f >= xAt && k === 'r' && <span style={{ fontSize: 64, fontWeight: 900, color: RED, transform: `scale(${pop(f, xAt)})` }}>✗</span>}
          </div>
        );
      })}
      {label && (
        <div style={{ position: 'absolute', left: x - 60, top: y + JH + 14, width: JW + 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink, opacity: ease(f, labelAt, 10), whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </div>
  );
};

/** A coin that flies from `from` to `to` over `dur` frames, then rests there. */
const Coin: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number }; start: number; end?: number; color?: string; label?: string; size?: number; dur?: number }> = ({ from, to, start, end = INF, color = GRN, label = '7', size = 72, dur = 18 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, dur);
  const cx = from.x + (to.x - from.x) * e;
  const cy = from.y + (to.y - from.y) * e - 90 * Math.sin(Math.PI * e);
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.28)', opacity: ease(f, start, 4) * (1 - ease(f, end - 7, 7)) }}>{label}</div>
  );
};

// ---------- question card and the choices ----------
const CHOICES = ['6', '7', '8', '21', '27'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const hl = (on: number, color: string, ch: React.ReactNode) => (on >= INF ? <span>{ch}</span> : <Hl on={on} color={color}>{ch}</Hl>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      Here {hl(m1, GSOFT, <><Tex tex={T`n!`} size={sz} /> means <Tex tex={T`1 \times 2 \times \cdots \times n`} size={sz} /></>)}. For how many positive integers <Tex tex="n" size={sz} /> is {hl(m2, GSOFT, <><Tex tex={T`n!`} size={sz} /> divisible by <Tex tex={T`7^3`} size={sz} /></>)} but {hl(m3, RSOFT, <>not by <Tex tex={T`7^4`} size={sz} /></>)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, marginRight: 12, color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gl = wd(scene, 0, 'exactly');
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 280, whiteSpace: 'nowrap', transform: `scale(${0.96 + 0.04 * ease(f, 0, 14)})`, transformOrigin: '0 50%', opacity: ease(f, 0, 10) }}>
        <Tex tex={T`n! = 1 \times 2 \times 3 \times \cdots \times n`} size={96} />
      </div>
      <Chip x={60} y={500} start={wd(scene, 0, 'guess')} color={VIO} size={64}>Guess first!</Chip>
      <Jar kinds={['g', 'g', 'g', 'r']} glow={[gl, wd(scene, 0, 'sevens', 0, 40)]} label="Lucy's jar" />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['six', 'seven', 'eight', 'twenty-one', 'twenty-seven'].map((w) => wd(scene, 3, w));
  const e2 = at(scene, 2);
  const e3 = at(scene, 3);
  return (
    <>
      <QCard w={1800} sz={54} y={150} m1={wd(scene, 1, 'n')} m2={wd(scene, 2, 'divisible')} m3={wd(scene, 2, 'but')} />
      <ChoiceRow x={60} y={420} size={60} pulses={pulses} />
      <EqSplit x={960} y={600} center size={96} end={e2}
        parts={[[T`n! =`, wd(scene, 1, 'factorial')], [T`1`, wd(scene, 1, 'one')], [T`\times 2`, wd(scene, 1, 'two')], [T`\times 3`, wd(scene, 1, 'three')], [T`\times \cdots \times n`, wd(scene, 1, 'all')]]} />
      <Chip x={500} y={620} center start={wd(scene, 2, 'divisible')} end={e3} color={GRN} size={64}><Tex tex={T`7^3`} size={64} color="#fff" /> yes</Chip>
      <Chip x={1180} y={620} center start={wd(scene, 2, 'but', 0, 4)} end={e3} color={RED} size={64}><Tex tex={T`7^4`} size={64} color="#fff" /> no</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const gh = [wd(scene, 0, 'seven', 1), wd(scene, 0, 'seven', 2), wd(scene, 0, 'seven', 3)];
  return (
    <>
      <QCard w={1380} sz={48} y={140} />
      <ChoiceRow x={60} y={385} size={48} />
      <EqSplit x={60} y={500} size={64} parts={[[T`7^3 = 7 \times 7 \times 7`, scene.lines[0].from + 4]]} end={INF} />
      <Label x={60} y={590} center={false} color={GRN} start={wd(scene, 0, 'needs')}>n! needs at least three 7s</Label>
      <EqSplit x={60} y={680} size={64} parts={[[W('no fourth 7'), wd(scene, 1, 'no')], [T`\to`, wd(scene, 1, 'exactly')], [W('exactly three'), wd(scene, 1, 'exactly')]]} lastColor={GRN} />
      <Label x={60} y={775} center={false} color={C.ink} start={wd(scene, 2, 'how')} end={INF}>
        Goal: <Hl on={wd(scene, 2, 'how')} color={GSOFT}>HOW MANY</Hl> values of n?
      </Label>
      <Jar kinds={['g', 'g', 'g', 'r']} ghost={gh} xAt={wd(scene, 1, 'no')} label={<Tex tex={T`7^3`} size={56} />} labelAt={wd(scene, 0, 'seven')} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0 }} data-l2={L2} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1330} sz={48} y={150} />
    <ChoiceRow x={60} y={450} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const FACT_Y = 610;

const Grow: SceneComponent = ({ scene }) => {
  const g = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const a1 = at(scene, 1), a2 = at(scene, 2), a3 = at(scene, 3), a4 = at(scene, 4);
  const c7 = g(1, 'first', 0, 4), c14 = g(2, 'seven', 1, 8), c21 = g(3, 'seven', 0, 4);
  const lit = (n: number) => {
    if (n === 1) return g(0, 'one');
    if (n <= 6) return lerp(a1, a1 + 19, n - 2, 4);
    if (n === 7) return g(1, 'seven', 1);
    if (n <= 13) return lerp(a2, a2 + 40, n - 8, 5);
    if (n === 14) return g(2, 'fourteen');
    if (n <= 20) return lerp(a2 + 168, a2 + 196, n - 15, 5);
    if (n === 21) return g(3, 'twenty-one');
    return INF;
  };
  const mult: Record<number, number> = { 7: c7, 14: c14, 21: c21 };
  const paint = (n: number, f: number): Paint | undefined => (mult[n] !== undefined && f >= mult[n] ? { bg: GSOFT, bd: GRN } : undefined);
  const N = 4;
  return (
    <>
      <NHead lit={lit} />
      <Tiles start={g(0, 'grow')} lit={lit} paint={paint} />
      <RangeNote a={1} b={6} start={g(1, 'no')} end={a2}>no 7</RangeNote>
      <RangeNote a={8} b={13} start={g(2, 'no')} end={a3}>no 7</RangeNote>
      <Jar kinds={['g', 'g', 'g', 'r']} glow={[g(3, 'now'), g(3, 'sevens', 0, 40)]} counter={{ text: 'sevens', vals: [[0, 0], [c7 + 18, 1], [c14 + 18, 2], [c21 + 18, 3]] }} label={<Tex tex={T`7^3`} size={56} />} />
      <Coin from={tcMain(7)} to={slotCenter(N, 0)} start={c7} />
      <Coin from={tcMain(14)} to={slotCenter(N, 1)} start={c14} />
      <Coin from={tcMain(21)} to={slotCenter(N, 2)} start={c21} />
      {/* L2 */}
      <EqSplit x={60} y={FACT_Y} size={72} end={a2} parts={[[T`7!:`, g(1, 'seven', 1)], [T`\text{one } 7`, g(1, 'first')]]} />
      {/* L3 */}
      <EqSplit x={60} y={FACT_Y} size={72} end={a3} parts={[[T`14 =`, g(2, 'is')], [T`2 \times 7`, g(2, 'two')]]} />
      {/* L4 */}
      <EqSplit x={60} y={FACT_Y} size={72} end={a4} parts={[[T`21 =`, g(3, 'is')], [T`3 \times 7`, g(3, 'three')]]} />
      {/* L5 */}
      <EqSplit x={60} y={FACT_Y} size={72} parts={[[T`21!`, g(4, 'twenty-one')], [T`\text{is divisible by}`, g(4, 'divisible')], [T`7^3`, g(4, 'cubed')]]} />
      <Chip x={tposMain(21).x + TW / 2} y={tposMain(21).y + TW + 8} center start={g(4, 'first')} color={OK} size={48}>first ✓</Chip>
      <div data-a3={a3} />
    </>
  );
};

const Hold: SceneComponent = ({ scene }) => {
  const g = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const a2 = at(scene, 2), a3 = at(scene, 3), a4 = at(scene, 4);
  const c28 = g(2, 'the', 0, 0);
  const lit = (n: number) => {
    if (n <= 21) return -100;
    if (n <= 27) return lerp(at(scene, 1), at(scene, 1) + 38, n - 22, 5);
    if (n === 28) return g(2, 'twenty-eight');
    return g(3, 'twenty-eight', 0, 3 + 6 * (n - 28));
  };
  const fillAt = g(1, 'each');
  const paint = (n: number, f: number): Paint | undefined => {
    if (n >= 28 && f >= g(3, 'twenty-eight')) return { bg: RSOFT, bd: RED, fg: RED };
    if (n === 28 && f >= g(2, 'twenty-eight')) return { bg: RSOFT, bd: RED };
    if (n >= 21 && n <= 27 && f >= fillAt) return { bg: GSOFT, bd: GRN };
    if ([7, 14, 21].includes(n)) return { bg: GSOFT, bd: GRN };
    return undefined;
  };
  const N = 4;
  const rings = [7, 14, 21];
  const l5 = at(scene, 4);
  return (
    <>
      <NHead lit={lit} />
      <Tiles lit={lit} paint={paint} />
      <RangeNote a={22} b={27} start={g(1, 'no')} end={a2}>no 7</RangeNote>
      <Jar kinds={['g', 'g', 'g', 'r']} flash={c28 + 18} counter={{ text: 'sevens', vals: [[0, 3], [c28 + 18, 4]], redFrom: 4 }} label={<Tex tex={T`7^3`} size={56} />} />
      <Coin from={tcMain(7)} to={slotCenter(N, 0)} start={-100} dur={1} />
      <Coin from={tcMain(14)} to={slotCenter(N, 1)} start={-100} dur={1} />
      <Coin from={tcMain(21)} to={slotCenter(N, 2)} start={-100} dur={1} />
      <Coin from={tcMain(28)} to={slotCenter(N, 3)} start={c28} color={RED} />
      {/* L1 */}
      <Chip x={900} y={168} start={g(0, 'no')} end={a2} color={GRN} soft size={48}>sevens only pile up ↑</Chip>
      {/* L3 */}
      <EqSplit x={60} y={FACT_Y} size={72} end={a3} parts={[[T`28 =`, g(2, 'is')], [T`4 \times 7`, g(2, 'four')]]} />
      {/* L4 */}
      <Label x={1412} y={tposMain(28).y + TW + 6} center={false} start={g(3, 'at')} end={l5} color={RED} size={48}>
        <span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>→ at least four 7s</span>
      </Label>
      {/* L5 */}
      <EqSplit x={60} y={FACT_Y} size={72} parts={[[T`7^3 = 343`, g(4, 'notice', 0, 24)]]} />
      <EqSplit x={60} y={FACT_Y + 100} size={72} parts={[[T`n \geq 343\,?`, g(4, 'reach')]]} />
      <Win from={g(4, 'reach', 0, 40)}>
        <div style={{ position: 'absolute', left: 50, top: FACT_Y + 150, width: 380 * ease(useCurrentFrame(), g(4, 'reach', 0, 40), 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />
      </Win>
      {rings.map((n, k) => (
        <Ring key={n} n={n} start={g(4, 'different', 0, 4 + 8 * k)} color={GRN} />
      ))}
      {rings.map((n, k) => (
        <Coin key={n} from={tcMain(n)} to={{ x: 800 + k * 150, y: FACT_Y + 130 }} start={g(4, 'multiples', 0, 6 * k)} color={GRN} label={String(n)} size={84} />
      ))}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        {rings.map((n, k) => (
          <line key={n} x1={tcMain(n).x} y1={tcMain(n).y} x2={800 + k * 150} y2={FACT_Y + 130} stroke={GRN} strokeWidth={4} opacity={0.7 * ease(useCurrentFrame(), g(4, 'multiples', 0, 6 * k + 14), 10)} />
        ))}
      </svg>
      <div data-a={a2 + a3} />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const g = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end3 = lineEnd(scene, 2);
  const f = useCurrentFrame();
  const bx0 = tposMain(21).x - 6, bx1 = tposMain(27).x + TW + 6;
  const by = tposMain(21).y + TW + 10;
  const brStart = g(0, 'twenty-one');
  const bounce = ['twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven'].map((w) => g(3, w));
  const lit = () => -100;
  const paint = (n: number, ff: number): Paint | undefined => {
    if (n < 21 || n > 27) return undefined;
    const i = n - 21;
    const t = ff - bounce[i];
    const sc = t >= 0 && t < 16 ? 1 + 0.25 * Math.sin((Math.PI * t) / 16) : 1;
    return { bg: GSOFT, bd: GRN, sc };
  };
  const q = Math.sin(f / 5);
  const pulse = f >= at(scene, 1) && f < L3 ? 1 + 0.12 * q : 1;
  return (
    <>
      <Tiles lit={lit} paint={paint} />
      <Jar kinds={['g', 'g', 'g', 'r']} counter={{ text: 'sevens', vals: [[0, 3]] }} label={<Tex tex={T`7^3`} size={56} />} />
      <Coin from={tcMain(7)} to={slotCenter(4, 0)} start={-100} dur={1} />
      <Coin from={tcMain(14)} to={slotCenter(4, 1)} start={-100} dur={1} />
      <Coin from={tcMain(21)} to={slotCenter(4, 2)} start={-100} dur={1} />
      {/* bracket under tiles 21–27 */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, brStart, 10) }}>
        <path d={`M ${bx0} ${by} v 22 h ${(bx1 - bx0) * ease(f, brStart, 16)} v -22`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <EqSplit x={100} y={610} size={72} parts={[[T`27 - 21 =`, g(0, 'twenty-seven', 1)], [T`6`, g(0, 'twenty-one', 1, 6)]]} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pulse})`, transformOrigin: '100px 760px' }}>
        <EqSplit x={100} y={712} size={72} end={L3} parts={[[T`6 + 1 =`, g(0, 'plus')], [T`?`, g(0, 'one')]]} lastColor={VIO} />
      </div>
      {/* answer */}
      <Win from={L3}>
        <div style={{ position: 'absolute', left: 100, top: 700, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22 }}>
          <Tex tex={T`6 + 1 =`} size={72} />
          <span style={{ fontSize: 112, fontWeight: 900, color: OK, transform: `scale(${pop(f, L3)})`, display: 'inline-block' }}>7</span>
        </div>
        <Confetti x={640} y={760} start={L3} seed={7} />
      </Win>
      <ChoiceRow x={570} y={650} size={52} greenAt={L3} />
      <Chime start={end3} />
      {/* L4: tally under each tile */}
      {bounce.map((b, i) => (
        <Label key={i} x={tposMain(21 + i).x + TW / 2} y={by + 28} start={b} color={OK} size={48} weight={900}>{i + 1}</Label>
      ))}
      <div data-l4={L4} />
    </>
  );
};

// ---------- solution 2 ----------
const mini: Pos = (n) => ({ x: 60 + ((n - 1) % 15) * 76, y: n > 15 ? 232 : 152 });
const Sol2: SceneComponent = ({ scene }) => {
  const g = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const a2 = at(scene, 2), a4 = at(scene, 4);
  const mults = [7, 14, 21, 28];
  const ms = [g(1, 'multiples'), g(1, 'multiples', 0, 14), g(1, 'multiples', 0, 28), g(1, 'multiples', 0, 42)];
  const band = g(4, 'twenty-one');
  const paint = (n: number, f: number): Paint | undefined => {
    const k = mults.indexOf(n);
    if (f >= band && n >= 21 && n <= 27) return { bg: GSOFT, bd: GRN, fg: C.ink };
    if (k >= 0 && f >= ms[k] && f < band) return { bg: GRN, bd: GRN, fg: '#fff' };
    return undefined;
  };
  const dim = () => -100;
  const sz = 64;
  return (
    <>
      <Tiles pos={mini} w={68} lit={dim} paint={paint} />
      <Label x={1240} y={160} center={false} start={g(1, 'each')} end={band} color={GRN} size={52}>one 7 each</Label>
      {/* L1-L4 */}
      <Win from={0} to={at(scene, 4)}>
        <EqSplit x={100} y={335} size={sz}
          parts={[[T`\text{sevens in } n! =`, g(0, 'divide')], [T`\left\lfloor \dfrac{n}{7} \right\rfloor`, g(0, 'divide', 0, 8)], [T`+ \left\lfloor \dfrac{n}{49} \right\rfloor + \cdots`, g(2, 'add')]]} />
        <Chip x={1300} y={360} start={g(0, 'round')} color={VIO} soft size={52}>round down</Chip>
        {/* L3: 49 */}
        <EqSplit x={100} y={462} size={sz} end={at(scene, 3)} parts={[[T`49 =`, g(2, 'forty-nine')], [T`7 \times 7`, g(2, 'seven')]]} />
        <Coin from={{ x: 700, y: 505 }} to={{ x: 760, y: 505 }} start={g(2, 'brings')} end={at(scene, 3)} color={GRN} size={72} dur={6} />
        <Coin from={{ x: 700, y: 505 }} to={{ x: 860, y: 505 }} start={g(2, 'two')} end={at(scene, 3)} color={GRN} size={72} dur={6} />
        {/* L4 */}
        <EqSplit x={100} y={470} size={sz}
          parts={[[T`\left\lfloor \dfrac{49}{7} \right\rfloor + \left\lfloor \dfrac{49}{49} \right\rfloor =`, g(3, 'forty-nine')], [T`7 + 1`, g(3, 'plus')], [T`= 8`, g(3, 'eight')]]} />
        <EqSplit x={100} y={735} size={sz} parts={[[T`8 > 3,`, g(3, 'sevens')], [T`\text{so } n < 49`, g(3, 'below')]]} />
      </Win>
      {/* L5 */}
      <Win from={a4}>
        <EqSplit x={100} y={400} size={72} parts={[[T`\left\lfloor \dfrac{n}{7} \right\rfloor =`, g(4, 'need')], [T`3`, g(4, 'three')]]} lastColor={GRN} end={at(scene, 5)} />
        <EqSplit x={100} y={560} size={80} parts={[[T`21 \leq n`, g(4, 'twenty-one')], [T`\leq 27`, g(4, 'twenty-seven')]]} color={OK} end={at(scene, 5)} />
      </Win>
      {/* L6 */}
      <Win from={at(scene, 5)}>
        <Chip x={100} y={400} start={g(5, 'when')} color={VIO} size={56}>When to use it</Chip>
        <Chip x={720} y={400} start={g(5, 'big')} color={GRN} soft size={56}>big factorials</Chip>
        <EqSplit x={100} y={560} size={64}
          parts={[[T`100!:`, g(5, 'hundred')], [T`\left\lfloor \dfrac{100}{7} \right\rfloor + \left\lfloor \dfrac{100}{49} \right\rfloor =`, g(5, 'has')], [T`14 + 2`, g(5, 'fourteen')], [T`= 16`, g(5, 'sixteen')], [W('sevens'), g(5, 'sevens')]]} />
      </Win>
      <div data-a2={a2} />
    </>
  );
};

// ---------- traps ----------
const band: Pos = (n) => ({ x: 60 + (n - 21) * 80, y: 150 });
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; voiced: [number, number][]; head: string; children?: React.ReactNode }> = ({ x, y, w, h, start, voiced, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = voiced.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (on ? 1 : 0.45), padding: '10px 32px' }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const g = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const a = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const e = scene.frames;
  const t28 = g(0, 'twenty-eight', 0, 4);
  const lit = () => -100;
  const paint = (n: number, f: number): Paint | undefined => {
    if (n === 28) return f >= t28 && f < a[1] ? { bg: RSOFT, bd: RED, fg: RED } : { op: f >= t28 && f < a[1] ? 1 : 0.5 };
    if (n >= 29) return { op: 0 };
    if (n === 27 && f >= g(1, 'twenty-six') && f < a[3]) return { bg: '#eceef4', bd: '#e1e4ec', fg: '#a7aebf', op: 0.6 };
    return { bg: GSOFT, bd: GRN };
  };
  const ns = Array.from({ length: 8 }, (_, i) => 21 + i);
  const v = (i: number) => [a[i], a[i + 1] ?? e] as [number, number];
  return (
    <>
      <Tiles ns={ns} pos={band} w={72} lit={lit} paint={paint} />
      <Label x={60 + 8 * 80 + 20} y={160} center={false} start={0} color={MET} size={48}>the 21–27 band</Label>
      <TrapCard x={60} y={245} w={720} h={215} start={g(0, 'eight')} voiced={[v(0)]} head="C · 8">
        <div style={{ position: 'absolute', left: 32, top: 100 }}><EqSplit x={0} y={0} size={56} parts={[[T`28 - 21 + 1 = 8`, g(0, 'twenty-eight', 0, 4)]]} /></div>
      </TrapCard>
      <TrapCard x={800} y={245} w={640} h={380} start={g(1, 'six')} voiced={[v(1), v(2)]} head="A · 6">
        <div style={{ position: 'absolute', left: 32, top: 100 }}><EqSplit x={0} y={0} size={56} parts={[[T`26 - 21 + 1 = 6`, g(1, 'twenty-six')]]} /></div>
        <div style={{ position: 'absolute', left: 32, top: 190 }}><EqSplit x={0} y={0} size={56} parts={[[T`27 - 21`, g(2, 'twenty-seven')], [T`= 6`, g(2, 'twenty-one', 0, 8)]]} /></div>
        <Chip x={32} y={265} start={g(2, 'forgot')} color={RED} size={48}>+ 1 forgotten</Chip>
      </TrapCard>
      <TrapCard x={60} y={480} w={720} h={215} start={g(3, 'twenty-one')} voiced={[v(3)]} head="D · 21">
        <Label x={32} y={110} center={false} start={g(3, 'smallest')} color={C.ink} size={48}>smallest n, not a count</Label>
      </TrapCard>
      <TrapCard x={800} y={645} w={640} h={190} start={g(4, 'twenty-seven')} voiced={[v(4)]} head="E · 27">
        <Label x={32} y={104} center={false} start={g(4, 'biggest')} color={C.ink} size={48}>biggest n, not a count</Label>
      </TrapCard>
      <Ring n={21} start={g(3, 'twenty-one')} end={a[4]} pos={band} w={72} />
      <Ring n={27} start={g(4, 'twenty-seven')} pos={band} w={72} />
      <Label x={60} y={725} center={false} start={g(4, 'how')} color={C.ink} size={48}>
        Goal: <Hl on={g(4, 'how')} color={GSOFT}>HOW MANY</Hl> values of n?
      </Label>
      <Jar x={1530} kinds={['g', 'g', 'g', 'r']} start={0} flash={g(0, 'fourth', 0, 18)} counter={{ text: 'sevens', vals: [[0, 3], [g(0, 'fourth', 0, 18), 4]], redFrom: 4 }} />
      <Coin from={{ x: 1000, y: 150 }} to={slotCenter(4, 0, 1530)} start={-100} dur={1} />
      <Coin from={{ x: 1000, y: 150 }} to={slotCenter(4, 1, 1530)} start={-100} dur={1} />
      <Coin from={{ x: 1000, y: 150 }} to={slotCenter(4, 2, 1530)} start={-100} dur={1} />
      <Coin from={{ x: 656, y: 186 }} to={slotCenter(4, 3, 1530)} start={g(0, 'fourth', 0, 0)} color={RED} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; y?: number; m1?: number; m2?: number }> = ({ w, sz, y = 150, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const hl = (on: number, color: string, ch: React.ReactNode) => (on >= INF ? <span>{ch}</span> : <Hl on={on} color={color}>{ch}</Hl>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      For how many positive integers <Tex tex="n" size={sz} /> is {hl(m1, VSOFT, <><Tex tex={T`n!`} size={sz} /> divisible by <Tex tex={T`5^4`} size={sz} /></>)} but {hl(m2, RSOFT, <>not by <Tex tex={T`5^5`} size={sz} /></>)}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const g = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  return (
    <>
      <Chip x={60} y={470} start={0} color={GRN} size={64}>Your turn!</Chip>
      <VCard w={1330} sz={52} m1={g(0, 'divisible')} m2={g(1, 'not')} />
      <EqSplit x={60} y={620} size={80} parts={[[T`n! = 1 \times 2 \times \cdots \times n`, g(0, 'factorial')]]} />
      <Jar kinds={['v', 'v', 'v', 'v', 'r']} ghost={[g(0, 'fourth', 0, 4), g(0, 'fourth', 0, 4), g(0, 'fourth', 0, 4), g(0, 'fourth', 0, 4)]} ghostChar="5" xAt={g(1, 'fifth')} label="Fives" noCounter />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1240} sz={52} y={290} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const a = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  const w5 = [g(0, 'five'), g(0, 'ten'), g(0, 'fifteen'), g(0, 'twenty')];
  const seg: [number, number][] = [[0, w5[0]], [w5[0], w5[1]], [w5[1], w5[2]], [w5[2], w5[3]]];
  const lit = (n: number) => {
    if (n <= 20) {
      const k = Math.floor((n - 1) / 5);
      return lerp(seg[k][0], seg[k][1], ((n - 1) % 5) + 1, 5);
    }
    if (n <= 24) return lerp(a[1], a[1] + 90, n - 21, 4);
    if (n === 25) return g(2, 'twenty-five');
    return INF;
  };
  const cs = [5, 10, 15, 20].map((n, i) => ({ n, s: w5[i] }));
  const c25 = g(2, 'it');
  const mult: Record<number, number> = { 5: w5[0], 10: w5[1], 15: w5[2], 20: w5[3], 25: c25 };
  const paint = (n: number, ff: number): Paint | undefined => (mult[n] !== undefined && ff >= mult[n] ? { bg: VSOFT, bd: VIO } : undefined);
  const N = 6;
  const L6 = a[5];
  const sevenWin = [21, 22, 23, 24, 25, 26, 27];
  const rowA: Pos = (n) => ({ x: 100 + (n - 21) * 100, y: 330 });
  const rowB: Pos = (n) => ({ x: 100 + (n - 20) * 100, y: 560 });
  return (
    <>
      <Win from={0} to={L6}>
        <NHead lit={lit} />
        <Tiles lit={lit} paint={paint} />
        <RangeNote a={21} b={24} start={g(1, 'no')} end={a[2]}>no 5</RangeNote>
        <Jar kinds={['v', 'v', 'v', 'v', 'r', 'o']} flash={c25 + 18} counter={{ text: 'fives', vals: [[0, 0], ...cs.map(({ s }, i) => [s + 18, i + 1] as [number, number]), [c25 + 18, 6]] }} label="Fives" />
        {cs.map(({ n, s }, i) => <Coin key={n} from={tcMain(n)} to={slotCenter(N, i)} start={s} color={VIO} label="5" size={64} />)}
        <Coin from={tcMain(25)} to={slotCenter(N, 4)} start={c25} color={VIO} label="5" size={64} />
        <Coin from={tcMain(25)} to={slotCenter(N, 5)} start={c25 + 6} color={VIO} label="5" size={64} />
        <Chip x={tposMain(20).x + TW / 2} y={tposMain(20).y + TW + 8} center start={g(0, 'first')} end={a[3]} color={VIO} size={48}>first</Chip>
        {/* L3 */}
        <EqSplit x={60} y={FACT_Y} size={72} end={a[3]} parts={[[T`25 =`, g(2, 'is')], [T`5 \times 5`, g(2, 'five')]]} />
        <Label x={60} y={FACT_Y + 100} center={false} start={g(2, 'jumping')} end={a[3]} color={VIO} size={56}>
          4 → <span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 7, color: RED }}>5</span> → 6
        </Label>
        {/* L4 */}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, g(3, 'twenty'), 10) }}>
          <path d={`M ${tposMain(20).x - 6} ${tposMain(20).y + TW + 10} v 22 h ${(tposMain(24).x + TW - tposMain(20).x + 12) * ease(f, g(3, 'twenty'), 16)} v -22`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <EqSplit x={100} y={610} size={72} parts={[[T`24 - 20 =`, g(3, 'minus')], [T`4`, g(3, 'plus', 0, -4)]]} />
        <EqSplit x={100} y={712} size={72} end={a[4]} parts={[[T`4 + 1 =`, g(3, 'plus')], [T`?`, g(3, 'gives')]]} lastColor={VIO} />
        <Win from={a[4]}>
          <div style={{ position: 'absolute', left: 100, top: 700, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22 }}>
            <Tex tex={T`4 + 1 =`} size={72} />
            <span style={{ fontSize: 112, fontWeight: 900, color: OK, transform: `scale(${pop(f, a[4])})`, display: 'inline-block' }}>5</span>
          </div>
          <Chip x={620} y={730} start={a[4] + 4} color={OK} size={64}>5 values</Chip>
          <Confetti x={640} y={760} start={a[4]} seed={5} />
        </Win>
      </Win>
      {/* L6: side by side */}
      <Win from={L6} bg>
        <Label x={100} y={190} center={false} start={L6 + 2} color={GRN} size={56}>sevens: 21 to 27</Label>
        {sevenWin.map((n) => (
          <div key={n} style={{ position: 'absolute', left: rowA(n).x, top: rowA(n).y - 50, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 16, background: GSOFT, border: `5px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{n}</div>
        ))}
        <Label x={820} y={190} center={false} start={g(5, 'seven')} color={GRN} size={56}>7 values</Label>
        <Label x={820} y={420} center={false} start={g(5, 'seven')} color={VIO} size={56}>5 values</Label>
        <Label x={100} y={420} center={false} start={g(5, 'twenty-five', 0, -6)} color={VIO} size={56}>fives: 20 to 24</Label>
        {[20, 21, 22, 23, 24, 25].map((n) => (
          <div key={n} style={{ position: 'absolute', left: rowB(n).x, top: rowB(n).y - 36, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 16, background: n === 25 ? RSOFT : VSOFT, border: `5px solid ${n === 25 ? RED : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{n}</div>
        ))}
        <Chip x={rowB(25).x + 42} y={rowB(25).y + 70} center start={g(5, 'twenty-five')} color={RED} size={48}>two 5s</Chip>
      </Win>
      <Chime start={end} />
      <div data-c={cs.length} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const L3 = at(scene, 2), L4 = at(scene, 3);
  return (
    <>
      <Label x={960} y={250} start={g(0, 'find')} end={L3} size={76} weight={900}>Find where the count FIRST</Label>
      <Label x={960} y={350} start={g(0, 'first')} end={L3} size={76} weight={900}>reaches your level</Label>
      <Label x={960} y={500} start={g(1, 'next')} end={L3} size={72} weight={900} color={GRN}>and where it next goes UP ↑</Label>
      <Jar x={1500} y={210} kinds={['g', 'g', 'g', 'r']} start={g(0, 'the')} end={L3} />
      <Label x={960} y={260} start={g(2, 'count')} end={L4 + 300} size={72} weight={900} color={GRN}>Count the n's in that gap</Label>
      <Label x={960} y={380} start={g(2, 'include')} end={L4 + 300} size={64} weight={800}>include both ends</Label>
      <EqSplit x={960} y={500} center size={84} end={L4 + 300} parts={[[T`\text{last} - \text{first} + 1`, g(2, 'both')]]} color={VIO} />
      <SignOff start={at(scene, 3, 0.1)} text="Happy factoring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-grow': Grow,
  'sol1-hold': Hold,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the sevens jar with three coins and a red fourth slot. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Three', 'Sevens', <span key="u" style={{ color: RED }}>Only?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
      <Tex tex={T`n! = 1 \times 2 \times \cdots \times n`} size={56} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 330 }}>
        {(['r', 'g', 'g', 'g'] as Kind[]).map((k, i) => (
          <div key={i} style={{ height: 94, boxSizing: 'border-box', borderRadius: 22, border: `7px solid ${KC[k]}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {k === 'g' ? (
              <div style={{ width: 70, height: 70, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.28)' }}>7</div>
            ) : (
              <span style={{ fontSize: 64, fontWeight: 900, color: RED }}>✗</span>
            )}
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
