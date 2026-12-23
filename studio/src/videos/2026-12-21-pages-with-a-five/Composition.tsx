import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-pages-with-a-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const SPENT = '#b3bccf';
const STRIPE = `repeating-linear-gradient(45deg, ${GRN} 0px, ${GRN} 7px, ${VIO} 7px, ${VIO} 14px)`;

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, t] of raw) for (const p of w.toLowerCase().split('-')) if (p) out.push([p, t]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (skip = word of the phrase, nth = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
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
const W = (t: string, color?: string) => <span style={{ color }}>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
/** A pill whose RIGHT edge sits at x (for the labels left of a grid). */
const Tag: React.FC<{ right: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ right, y, start, end = INF, color, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', right: 1920 - right, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})`, transformOrigin: '100% 50%',
      background: '#fff', color, border: `4px solid ${color}`, borderRadius: 999, padding: '0 18px', fontSize: size, fontWeight: 900, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 220 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size / 2, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color: string }> = ({ x1, y1, x2, y2, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d: number) => x2 - 26 * Math.cos(a + d);
  const hy = (d: number) => y2 - 26 * Math.sin(a + d);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${x2} ${y2} L${hx(0.45)} ${hy(0.45)} L${hx(-0.45)} ${hy(-0.45)} Z`} fill={color} />
    </svg>
  );
};

// ---------- the book ----------
const Fives: React.FC<{ t: string }> = ({ t }) => (
  <>{t.split('').map((c, i) => <span key={i} style={{ color: c === '5' ? GRN : C.ink }}>{c}</span>)}</>
);
const Book: React.FC<{ x: number; y: number; scale: number; nums?: [string, string]; tag?: boolean; opacity?: number }> = ({ x, y, scale, nums, tag = false, opacity = 1 }) => {
  const bars = [0.8, 0.95, 0.7, 0.9, 0.6, 0.85, 0.5];
  const page = (left: number, side: 0 | 1) => (
    <div style={{ position: 'absolute', left, top: 0, width: 440, height: 400, background: '#fffdf6', border: '3px solid #d9dce6', borderRadius: side === 0 ? '26px 6px 6px 26px' : '6px 26px 26px 6px', boxSizing: 'border-box' }}>
      {bars.map((b, i) => <div key={i} style={{ position: 'absolute', left: 36, top: 44 + i * 36, width: 368 * b, height: 14, borderRadius: 7, background: '#e3e6ee' }} />)}
      {nums && <div style={{ position: 'absolute', [side === 0 ? 'left' : 'right']: 30, bottom: 14, fontSize: 64, fontWeight: 900 }}><Fives t={nums[side]} /></div>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 940, height: 500, transformOrigin: '0 0', transform: `scale(${scale})`, opacity }}>
      <div style={{ position: 'absolute', left: 0, top: 20, width: 940, height: 480, borderRadius: 40, background: VIO, boxShadow: '0 10px 30px rgba(30,40,80,0.18)' }} />
      {page(20, 0)}
      {page(480, 1)}
      <div style={{ position: 'absolute', left: 458, top: 0, width: 4, height: 400, background: '#c9cddb' }} />
      {tag && <div style={{ position: 'absolute', left: 40, top: 410, background: '#fff', color: VIO, borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, lineHeight: 1.25 }}>Trent</div>}
    </div>
  );
};

// ---------- the digit tape ----------
type Seg = { n: number; color: string; start: number };
const TapeBar: React.FC<{ y: number; total: number; segs?: Seg[]; bricksFrom?: number; bricksStart?: number; lastBrick?: number; outline?: { from: number; to: number; color: string; start: number }; x0?: number; W?: number; h?: number; start?: number }> = ({
  y, total, segs = [], bricksFrom, bricksStart = INF, lastBrick = INF, outline, x0 = 120, W = 1680, h = 70, start = 0,
}) => {
  const f = useCurrentFrame();
  const u = W / total;
  let cum = 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: x0, top: y, width: W, height: h, borderRadius: h / 2, background: '#e3e6ee', boxSizing: 'border-box', border: '3px solid #cfd4e2' }} />
      {segs.map((s, i) => {
        const l = x0 + cum * u;
        cum += s.n;
        const w = s.n * u * ease(f, s.start, 18);
        return <div key={i} style={{ position: 'absolute', left: l, top: y, width: w, height: h, background: s.color, borderRadius: i === 0 ? `${h / 2}px 0 0 ${h / 2}px` : 0 }} />;
      })}
      {bricksFrom !== undefined && Array.from({ length: Math.round((total - bricksFrom) / 3) }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: x0 + (bricksFrom + 3 * k) * u - 1, top: y + 6, width: 3, height: h - 12, background: MET, opacity: ease(f, bricksStart + k * 0.35, 6) }} />
      ))}
      {lastBrick < INF && <div style={{ position: 'absolute', left: x0 + (total - 3) * u - 2, top: y - 6, width: 3 * u + 4, height: h + 12, borderRadius: 6, background: OK, transform: `scale(${pop(f, lastBrick)})`, boxShadow: `0 0 18px ${OK}` }} />}
      {outline && f >= outline.start && (
        <div style={{ position: 'absolute', left: x0 + outline.from * u, top: y - 8, width: (outline.to - outline.from) * u, height: h + 16, borderRadius: 14, border: `6px solid ${outline.color}`, boxSizing: 'border-box', opacity: ease(f, outline.start, 10) }} />
      )}
    </div>
  );
};

// ---------- the page grid ----------
type CS = { bg?: string; color?: string; ring?: string; strike?: boolean; op?: number; stripe?: boolean; sc?: number };
const PageGrid: React.FC<{ x0: number; y0: number; cw: number; ch: number; max: number; fs?: number; fn: (p: number, f: number) => CS; start?: number }> = ({ x0, y0, cw, ch, max, fs = 22, fn, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 12) }}>
      {Array.from({ length: max + 1 }, (_, p) => {
        const s = fn(p, f);
        return (
          <div key={p} style={{ position: 'absolute', left: x0 + (p % 10) * cw, top: y0 + Math.floor(p / 10) * ch, width: cw - 4, height: ch - 4, boxSizing: 'border-box', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: fs, fontWeight: 800, background: s.stripe ? STRIPE : s.bg ?? (p === 0 ? 'transparent' : '#fff'), color: s.color ?? '#7b8294',
            border: s.ring ? `4px solid ${s.ring}` : p === 0 ? '2px dashed #cfd4e2' : '1px solid #e3e6ee', opacity: s.op ?? 1, textDecoration: s.strike ? 'line-through' : 'none', transform: `scale(${s.sc ?? 1})`, zIndex: s.sc && s.sc > 1 ? 2 : 0,
            textShadow: s.stripe ? '0 0 4px #000' : 'none' }}>
            {p === 0 ? '' : p}
          </div>
        );
      })}
    </div>
  );
};
const hasFive = (p: number) => String(p).includes('5');
const G = { x0: 340, y0: 160, cw: 52, ch: 38 };
const gcx = (p: number, g = G) => g.x0 + (p % 10) * g.cw + g.cw / 2;
const gcy = (p: number, g = G) => g.y0 + Math.floor(p / 10) * g.ch + g.ch / 2;
/** A cell that lights up (pop) at frame t. */
const litAt = (f: number, t: number, bg: string): CS => (f >= t ? { bg, color: '#fff', sc: 1 + 0.35 * (1 - ease(f, t, 9)) } : {});

// ---------- the question card and the choices ----------
const CHOICES = ['16', '32', '34', '36', '40'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 10) }}>
      The pages of a book are {mk(m1, 'numbered in order starting at 1')}, and the page numbers use {mk(m2, 'exactly 369 digits')}. How many of the page numbers have {mk(m3, 'the digit 5 at least once')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tot = wf(scene, 0, 'digit total');
  return (
    <>
      <Book x={584} y={140} scale={0.8} nums={['48', '49']} tag />
      <div style={{ position: 'absolute', left: 1290, top: 110 + 8 * Math.sin(f / 8), width: 130, height: 130, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(123,97,255,0.4)' }}>?</div>
      <TapeBar y={640} total={369} />
      <Label x={960} y={565} center start={tot} size={56} weight={900}>369 digits</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const k = ease(useCurrentFrame(), 0, 26);
  const pulses = [wf(scene, 3, 'sixteen'), wf(scene, 3, 'thirty two'), wf(scene, 3, 'thirty four'), wf(scene, 3, 'thirty six'), wf(scene, 3, 'forty')];
  return (
    <>
      <Book x={lerp(584, 60, k)} y={lerp(140, 160, k)} scale={lerp(0.8, 0.36, k)} />
      <QCard x={430} y={150} w={1430} sz={48} m1={wf(scene, 1, 'numbered in order')} m2={wf(scene, 2, 'exactly')} m3={wf(scene, 3, 'the digit')} />
      <ChoiceRow x={430} y={470} size={48} pulses={pulses} />
      <TapeBar y={680} total={369} />
      <Label x={960} y={605} center size={56} weight={900} start={0}>369 digits</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const r2 = wf(scene, 0, 'which pages');
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={420} size={48} />
      <Label x={60} y={540} start={wf(scene, 0, 'where the book')} size={54}><span style={{ color: VIO }}>Where does the book end?</span></Label>
      <Chip x={1050} y={536} start={wf(scene, 0, 'ends')} color={VIO} soft size={50}>last page = ?</Chip>
      <Label x={60} y={640} start={r2} size={54}><span style={{ color: GRN }}>Which pages show a five?</span></Label>
      <Chip x={60} y={745} start={wf(scene, 1, 'at least once')} color={GRN} soft size={48}>at least once = a single 5 anywhere is enough</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={490} size={48} />
    <TapeBar y={690} total={369} x0={60} W={1240} />
    <Label x={680} y={615} center start={0} size={52} weight={900}>369 digits</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: find the last page ----------
const SolLast: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const s1 = w(1, 'one digit');
  const s2 = w(2, 'ten to');
  return (
    <>
      <Label x={960} y={205} center size={56} weight={900} start={0}>369 digits</Label>
      <TapeBar y={300} total={369}
        segs={[{ n: 9, color: '#9ad9c1', start: s1 }, { n: 180, color: SPENT, start: s2 }]}
        outline={{ from: 189, to: 369, color: AMB, start: w(3, 'leaves') }}
        bricksFrom={189} bricksStart={w(4, 'each page costs')} lastBrick={w(5, 'end at page')} />
      {/* L2 */}
      <EqSplit x={120} y={385} parts={[[W('1–9:'), w(1, 'pages')], [T`9 \times 1 =`, w(1, 'one digit')], [T`9`, w(1, 'nine digits')]]} />
      {/* L3 */}
      <EqSplit x={120} y={470} parts={[[W('10–99:'), w(2, 'ten to')], [T`90 \times 2 =`, w(2, 'ninety pages')], [T`180`, w(2, 'one hundred eighty')]]} />
      {/* L4 */}
      <EqSplit x={120} y={570} parts={[[T`9 + 180 =`, w(3, 'nine use', 1)], [T`189`, w(3, 'eighty nine')]]} />
      <EqSplit x={120} y={660} parts={[[T`369 - 189 =`, w(3, 'that leaves')], [T`180`, w(3, 'one hundred eighty', 0, 0, 1)]]} />
      {/* L5 */}
      <EqSplit x={1395} y={385} center parts={[[W('from page 100:'), w(4, 'from page')], [W('3 digits each'), w(4, 'costs')]]} />
      <EqSplit x={1040} y={570} end={INF} parts={[[T`180 \div 3 =`, w(4, 'one hundred eighty')], [T`60`, w(4, 'is sixty', 1)]]} />
      {/* L6 */}
      <EqSplit x={1450} y={470} parts={[[T`100 \ldots`, w(5, 'starting')], [T`159`, w(5, 'fifty nine')]]} />
      <Chip x={1040} y={670} start={w(5, 'fifty nine', 0, 2)} color={OK} size={64}>last page: 159</Chip>
    </>
  );
};

// ---------- solution 1: two lists ----------
const SolLists: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const L7 = at(scene, 6);
  const L8 = at(scene, 7);
  // ones list times
  const onesT = new Map<number, number>();
  const a = [w(1, 'five', 0, 0, 1), w(1, 'fifteen'), w(1, 'twenty five')];
  const z = w(1, 'hundred fifty five', 2, -6);
  const mid0 = w(1, 'and on', 0, 2);
  for (let k = 0; k < 16; k++) {
    const p = 5 + 10 * k;
    onesT.set(p, k < 3 ? a[k] : k === 15 ? z : Math.round(lerp(mid0, z - 8, (k - 3) / 11)));
  }
  // tens list times
  const tensT = new Map<number, number>();
  const t1a = w(3, 'fifty'), t1b = w(3, 'fifty nine');
  const t2a = w(3, 'hundred fifty to', 1), t2b = w(3, 'hundred fifty nine', 2);
  for (let d = 0; d < 10; d++) {
    tensT.set(50 + d, Math.round(lerp(t1a, t1b, d / 9)));
    tensT.set(150 + d, Math.round(lerp(t2a, t2b, d / 9)));
  }
  const amb = w(5, 'fifty five');
  const fn = (p: number, ff: number): CS => {
    if ((p === 55 || p === 155) && ff >= amb) return { stripe: true, ring: AMB, color: '#fff', sc: 1 + 0.25 * Math.abs(Math.sin((ff - amb) / 5)) * (1 - ease(ff, amb + 20, 10)) };
    const t = tensT.get(p);
    const o = onesT.get(p);
    if (t !== undefined && ff >= t && (o === undefined || t >= o || ff < o)) return litAt(ff, t, VIO);
    if (o !== undefined && ff >= o) return litAt(ff, o, GRN);
    return {};
  };
  // place-value chip
  const tokT1 = w(0, 'ones');
  const tokT2 = w(0, 'tens');
  const hop = Math.min(1, Math.max(0, ease(f, tokT2, 12) * (1 - ease(f, at(scene, 1), 12)) + ease(f, w(3, 'tens place'), 12)));
  const slotX = [1000, 1250, 1500];
  const tokX = lerp(slotX[2], slotX[1], hop) + 110;
  const tokY = 195 - 40 * Math.sin(Math.PI * hop);
  const hund = w(0, 'is a one');
  const RX = 1000;
  const eq2Q = w(6, 'count is');
  return (
    <>
      <PageGrid x0={G.x0} y0={G.y0} cw={G.cw} ch={G.ch} max={159} fn={fn} />
      {/* place values */}
      {['hundreds', 'tens', 'ones'].map((n, i) => (
        <div key={n}>
          <div style={{ position: 'absolute', left: slotX[i], top: 190, width: 220, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${i === 0 ? '#cfd4e2' : '#e3e6ee'}`, background: '#fff', opacity: ease(f, w(0, 'now the fives'), 10) }} />
          <Label x={slotX[i] + 110} y={296} center size={48} color={C.muted} start={w(0, 'now the fives')}>{n}</Label>
        </div>
      ))}
      <div style={{ position: 'absolute', left: slotX[0], top: 190, width: 220, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: '#9aa1b2', opacity: ease(f, hund, 8), transform: `scale(${pop(f, hund)})` }}>1</div>
      {f >= tokT1 && (
        <div style={{ position: 'absolute', left: tokX - 45, top: tokY, width: 90, height: 90, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, tokT1)})` }}>5</div>
      )}
      {/* L3 */}
      <EqSplit x={RX} y={400} parts={[[W('ones digit 5:', GRN), w(2, 'from five')], [T`16`, w(2, 'sixteen')], [W('pages', GRN), w(2, 'pages')]]} />
      <Chip x={1600} y={405} start={w(2, 'steps')} color={GRN} soft size={48}>by 10s</Chip>
      {/* L4 */}
      <Tag right={330} y={G.y0 + 5 * G.ch - 6} start={t1a} color={VIO}>50–59</Tag>
      <Tag right={330} y={G.y0 + 15 * G.ch - 6} start={t2a} color={VIO}>150–159</Tag>
      {/* L5 */}
      <EqSplit x={RX} y={480} parts={[[W('tens digit 5:', VIO), w(4, 'two blocks')], [T`2 \times 10 =`, w(4, 'of ten')], [T`20`, w(4, 'twenty')], [W('pages', VIO), w(4, 'pages')]]} />
      {/* L6 */}
      <Chip x={RX} y={575} start={w(5, 'on both')} end={L7} color={AMB} soft size={52}>55, 155: counted twice?</Chip>
      <Arrow x1={RX - 8} y1={610} x2={gcx(55) + 28} y2={gcy(55)} start={w(5, 'on both')} end={L7} color={AMB} />
      <Arrow x1={RX - 8} y1={630} x2={gcx(155) + 28} y2={gcy(155)} start={w(5, 'on both')} end={L7} color={AMB} />
      <Chip x={RX} y={665} start={w(5, 'each is')} end={L7} color={GRN} soft size={52}>each = 1 page</Chip>
      {/* L7 + L8 */}
      <EqSplit x={RX} y={575} parts={[[T`16 + 20 =`, w(6, 'sixteen')], [T`36`, w(6, 'thirty six')]]} />
      {f >= w(6, 'take out') && (
        <div style={{ position: 'absolute', left: RX, top: 665, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', opacity: ease(f, w(6, 'take out'), 8) }}>
          <Tex tex={T`36 - 2 =`} size={64} />
          {f < L8 + 6 ? (
            <span style={{ opacity: ease(f, eq2Q, 8), fontSize: 64, fontWeight: 900, color: VIO }}>?</span>
          ) : (
            <span style={{ fontSize: 64, fontWeight: 900, color: OK, transform: `scale(${pop(f, L8 + 6)})`, display: 'inline-block' }}>34</span>
          )}
        </div>
      )}
      <Confetti x={1730} y={640} start={L8 + 6} seed={3} />
      <Badge x={1730} y={650} size={180} value="34" start={w(7, 'thirty four')} />
      <ChoiceRow x={1000} y={752} size={48} start={L7} greenAt={w(7, 'choice')} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: count the misses ----------
const Slots: React.FC<{ x: number; y: number; title: string; digits: number[]; crossAt: number; start: number; label: string; labelAt: number }> = ({ x, y, title, digits, crossAt, start, label, labelAt }) => {
  const f = useCurrentFrame();
  return (
    <div>
      <div style={{ position: 'absolute', left: x, top: y, width: 400, height: 242, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${VIO}`, background: '#fff', opacity: ease(f, start, 10) }} />
      <Label x={x + 24} y={y + 6} start={start} size={48} color={VIO}>{title}</Label>
      {digits.map((d, i) => {
        const cx = x + 24 + (i % 5) * 76;
        const cy = y + 76 + Math.floor(i / 5) * 76;
        const cross = d === 5 && f >= crossAt;
        return (
          <div key={d}>
            <div style={{ position: 'absolute', left: cx, top: cy, width: 64, height: 64, borderRadius: '50%', background: cross ? '#e3e6ee' : VIO, color: cross ? '#9aa1b2' : '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start + i, 8), textDecoration: cross ? 'line-through' : 'none' }}>{d}</div>
            {cross && <div style={{ position: 'absolute', left: cx - 4, top: cy + 29, width: 72 * ease(f, crossAt, 8), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-35deg)' }} />}
          </div>
        );
      })}
      <Label x={x + 200} y={y + 252} center size={52} weight={900} color={VIO} start={labelAt}>{label}</Label>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4), L7 = at(scene, 6);
  const fade = w(0, 'no five');
  const fn = (p: number, f: number): CS => {
    if (p > 0 && hasFive(p)) return { bg: `rgba(227,230,238,${ease(f, fade + (p % 17), 14)})`, color: f >= fade + (p % 17) ? '#b4bac8' : '#7b8294', strike: f >= fade + (p % 17) };
    if (p === 0 && f >= w(3, 'zero zero') && f < L5) return { ring: RED };
    return {};
  };
  const f = useCurrentFrame();
  const out = (row0: number, row1: number, start: number, end: number, color: string) => (
    <Box x={G.x0 - 8} y={G.y0 + row0 * G.ch - 4} w={10 * G.cw + 8} h={(row1 - row0 + 1) * G.ch + 4} start={start} end={end} color={color} />
  );
  return (
    <>
      <PageGrid x0={G.x0} y0={G.y0} cw={G.cw} ch={G.ch} max={159} fn={fn} />
      <div style={{ position: 'absolute', left: G.x0 - 8, top: G.y0 - 4, width: 10 * G.cw + 8, height: 10 * G.ch + 4, boxSizing: 'border-box', borderRadius: 14, border: `6px solid ${GRN}`, opacity: ease(f, L2, 10) * (1 - ease(f, L5 - 6, 8)) }} />
      <div style={{ position: 'absolute', left: G.x0 - 8, top: G.y0 + 10 * G.ch - 4, width: 10 * G.cw + 8, height: 6 * G.ch + 4, boxSizing: 'border-box', borderRadius: 14, border: `6px solid ${AMB}`, opacity: ease(f, L5, 10) }} />
      {out(0, 0, 9999, 9999, RED)}
      <Label x={1000} y={200} size={74} weight={900} start={0} end={L2}>Count the misses</Label>
      {/* L2 */}
      <Tag right={330} y={G.y0 + 4 * G.ch} start={w(1, 'one to')} end={L5} color={GRN}>1–99</Tag>
      {f < L3 && <div style={{ position: 'absolute', left: 1000, top: 200, opacity: ease(f, w(1, 'like zero'), 8) * (1 - ease(f, L3 - 8, 8)), display: 'flex', gap: 12, alignItems: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, w(1, 'like zero'))})`, transformOrigin: '0 50%' }}>
        {['0', '7'].map((d) => <div key={d} style={{ width: 110, height: 140, borderRadius: 20, border: `5px solid ${GRN}`, background: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>)}
        <span style={{ fontSize: 56, fontWeight: 900, paddingLeft: 14 }}>= page 7</span>
      </div>}
      {/* L3 + L4 */}
      <Win from={L3} to={L5}>
        <Slots x={1000} y={190} title="tens" digits={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} crossAt={w(2, 'but five')} start={w(2, 'each digit')} label="9 choices" labelAt={w(2, 'nine choices')} />
        <Slots x={1440} y={190} title="ones" digits={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} crossAt={w(2, 'but five') + 6} start={w(2, 'each digit') + 4} label="9 choices" labelAt={w(2, 'nine choices', 0, 0, 1)} />
        <EqSplit x={1000} y={560} parts={[[T`9 \times 9 =`, w(2, 'times')], [T`81`, w(2, 'eighty one')]]} />
      </Win>
      <Tag right={330} y={G.y0 - 6} start={w(3, 'zero zero')} end={L5} color={RED}>00</Tag>
      <Label x={60} y={G.y0 + 50} start={w(3, 'zero zero')} end={L5} size={48} color={RED}>not a page</Label>
      <Win from={w(3, 'eighty pages') - 6} to={L5}>
        <EqSplit x={1000} y={650} parts={[[T`81 - 1 =`, w(3, 'zero zero')], [T`80`, w(3, 'eighty pages')]]} />
        <Chip x={1000} y={735} start={w(3, 'eighty pages', 0, 6)} color={GRN} size={52}>80 with no 5</Chip>
      </Win>
      {/* L5 + L6 */}
      <Tag right={330} y={G.y0 + 10 * G.ch - 4} start={w(4, 'pages one')} end={L7} color={AMB}>100–159</Tag>
      <Win from={L5} to={L7}>
        <Slots x={1000} y={190} title="tens" digits={[0, 1, 2, 3, 4, 5]} crossAt={w(4, "can't be five")} start={w(4, 'zero to four', 0, -20)} label="5 choices" labelAt={w(4, 'five choices')} />
        <Slots x={1440} y={190} title="ones" digits={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} crossAt={w(5, 'nine choices') + 6} start={w(5, 'ones digit')} label="9 choices" labelAt={w(5, 'nine choices')} />
        <EqSplit x={1000} y={560} parts={[[T`5 \times 9 =`, w(5, 'five times')], [T`45`, w(5, 'forty five')]]} />
        <Label x={1000} y={650} start={w(5, 'with no five')} size={48} color={GRN}>pages with no 5</Label>
      </Win>
      {/* L7 + L8 */}
      <EqSplit x={1000} y={190} parts={[[T`80 + 45 =`, w(6, 'eighty plus')], [T`125`, w(6, 'twenty five', 0, 0)]]} />
      <Label x={1000} y={285} start={w(6, 'with no five')} size={48} color={GRN}>pages with no 5</Label>
      <EqSplit x={1000} y={380} parts={[[T`159 - 125 =`, w(7, 'one hundred fifty nine')], [T`34`, w(7, 'thirty four')]]} lastColor={OK} />
      <Chip x={1000} y={475} start={w(7, 'same answer')} color={OK} size={56}>Same answer!</Chip>
      {/* L9 */}
      <Box x={1000} y={590} w={850} h={200} start={at(scene, 8)} color={VIO} />
      <Label x={1040} y={620} w={780} start={at(scene, 8, 0.05)} size={54} weight={900}>Digit can hide in many places? <span style={{ color: GRN }}>Count the misses.</span></Label>
    </>
  );
};

// ---------- common traps ----------
const GT = { x0: 250, y0: 160, cw: 44, ch: 38 };
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const a1 = w(0, 'counts only');
  const a52 = w(0, 'fifty two'), a158 = w(0, 'fifty eight');
  const d = w(1, 'adds the');
  const fn = (p: number, ff: number): CS => {
    if ((p === 55 || p === 155) && ff >= w(1, 'fifty five')) return { stripe: true, ring: AMB, color: '#fff' };
    if (ff >= d && Math.floor(p / 10) % 10 === 5 && p >= 50) return litAt(ff, d + (p % 10), VIO);
    if (p % 10 === 5 && ff >= a1) return litAt(ff, a1 + Math.floor(p / 10) * 3, GRN);
    if ((p === 52 && ff >= a52) || (p === 158 && ff >= a158)) return { ring: RED, bg: '#fde8e8', color: RED, sc: 1.2 };
    return {};
  };
  const X1 = 720, X2 = 1310, CW = 560;
  const Q = (x: number, y: number, h: number, start: number, end = INF) => <Box x={x} y={y} w={CW} h={h} start={start} end={end} />;
  return (
    <>
      <PageGrid x0={GT.x0} y0={GT.y0} cw={GT.cw} ch={GT.ch} max={159} fs={20} fn={fn} />
      <Tag right={240} y={gcy(52, GT) - 28} start={a52} end={L2} color={RED}>missed!</Tag>
      <Tag right={240} y={gcy(158, GT) - 28} start={a158} end={L2} color={RED}>missed!</Tag>
      <Tag right={240} y={gcy(55, GT) - 28} start={w(1, 'fifty five')} color={AMB}>55 ×2</Tag>
      <Tag right={240} y={gcy(155, GT) - 28} start={w(1, 'one hundred fifty five')} color={AMB}>155 ×2</Tag>
      {/* A */}
      {Q(X1, 150, 170, 0)}
      <Label x={X1 + 26} y={156} start={w(0, 'sixteen')} size={64} weight={900} color={RED}>A · 16</Label>
      <Label x={X1 + 26} y={238} start={w(0, 'misses')} size={48}>misses 52 and 158</Label>
      {/* D */}
      {Q(X1, 340, 430, w(1, 'thirty six') - 6)}
      <Label x={X1 + 26} y={346} start={w(1, 'thirty six')} size={64} weight={900} color={RED}>D · 36</Label>
      <EqSplit x={X1 + 26} y={430} size={56} parts={[[T`16 + 20 =`, d], [T`36`, d + 14]]} />
      <Label x={X1 + 26} y={510} w={510} start={w(2, 'thirty six')} size={48}>36 = fives printed, not pages</Label>
      <Label x={X1 + 26} y={634} w={510} start={w(2, 'not how many')} size={48} color={AMB}>55 and 155 have two each</Label>
      {/* B */}
      {Q(X2, 150, 350, w(3, 'thirty two') - 6)}
      <Label x={X2 + 26} y={156} start={w(3, 'thirty two')} size={64} weight={900} color={RED}>B · 32</Label>
      <Chip x={X2 + 20} y={248} start={w(3, 'once')} color={GRN} soft size={48}>16 −2</Chip>
      <Chip x={X2 + 290} y={248} start={w(3, 'from each')} color={VIO} soft size={48}>20 −2</Chip>
      <EqSplit x={X2 + 26} y={330} size={56} parts={[[T`2 + 2 =`, w(3, 'twice')], [T`4`, w(3, 'twice', 0, 8)]]} />
      <EqSplit x={X2 + 26} y={410} size={56} parts={[[T`36 - 4 =`, w(3, 'each list')], [T`32`, w(3, 'each list', 0, 10)]]} />
      {/* E */}
      {Q(X2, 530, 280, w(4, 'forty') - 6)}
      <Label x={X2 + 26} y={536} start={w(4, 'forty')} size={64} weight={900} color={RED}>E · 40</Label>
      <div style={{ position: 'absolute', left: X2 + 26, top: 690, width: 360 * ease(f, w(4, 'forty'), 14), height: 44, borderRadius: '22px 0 0 22px', background: MET, opacity: f >= w(4, 'forty') ? 1 : 0 }} />
      <div style={{ position: 'absolute', left: X2 + 26 + 360, top: 690, width: 40 * ease(f, w(4, 'forty') + 10, 10), height: 44, borderRadius: '0 22px 22px 0', background: RED }} />
      <Label x={X2 + 26 + 410} y={680} start={w(4, 'forty', 0, 14)} size={48} weight={900} color={RED}>40</Label>
      <div style={{ position: 'absolute', left: X2 + 26 + 360 - 3, top: 640, width: 6, height: 140, background: C.ink, opacity: ease(f, w(4, 'two lists'), 8) }} />
      <Label x={X2 + 26 + 360} y={590} center start={w(4, 'thirty six')} size={48} weight={900}>36 max</Label>
    </>
  );
};

// ---------- the variant ----------
const VCard: React.FC<{ w: number; sz: number; x: number; y: number; s2: number; m1?: number; m2?: number }> = ({ w, sz, x, y, s2, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 10) }}>
      Another book's page numbers use {mk(m1, 'exactly 402 digits')}.
      <span style={{ opacity: ease(f, s2, 10) }}> How many of its page numbers have {mk(m2, 'the digit 4 at least once')}?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={250} w={1800} sz={56} s2={at(scene, 1)} m1={wf(scene, 0, 'exactly')} m2={wf(scene, 1, 'the digit')} />
    <TapeBar y={600} total={402} />
    <Label x={960} y={525} center size={56} weight={900} start={wf(scene, 0, 'four hundred two')}>402 digits</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={240} w={1240} sz={48} s2={0} />
    <TapeBar y={640} total={402} x0={60} W={1240} />
    <Label x={680} y={565} center start={0} size={52} weight={900}>402 digits</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VGT = { x0: 340, y0: 160, cw: 52, ch: 36 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const end = at(scene, 5) + 26;
  // sweeps
  const onesT = new Map<number, number>();
  const a = [w(2, 'four'), w(2, 'fourteen')];
  const z = w(2, 'sixty four', 0, -4);
  for (let k = 0; k < 17; k++) onesT.set(4 + 10 * k, k < 2 ? a[k] : k === 16 ? z : Math.round(lerp(w(2, 'and on'), z - 8, (k - 2) / 14)));
  const tensT = new Map<number, number>();
  const t1a = w(3, 'forty'), t1b = w(3, 'forty nine'), t2a = w(3, 'hundred forty to', 1), t2b = w(3, 'hundred forty nine', 2);
  for (let d = 0; d < 10; d++) {
    tensT.set(40 + d, Math.round(lerp(t1a, t1b, d / 9)));
    tensT.set(140 + d, Math.round(lerp(t2a, t2b, d / 9)));
  }
  const amb = w(4, 'forty four');
  const fn = (p: number, ff: number): CS => {
    if ((p === 44 || p === 144) && ff >= amb) return { stripe: true, ring: AMB, color: '#fff' };
    const t = tensT.get(p), o = onesT.get(p);
    if (t !== undefined && ff >= t && (o === undefined || t >= o || ff < o)) return litAt(ff, t, VIO);
    if (o !== undefined && ff >= o) return litAt(ff, o, GRN);
    return {};
  };
  const RX = 1000;
  const q = w(4, 'gives');
  return (
    <>
      <Win from={0} to={L3}>
        <Label x={960} y={205} center size={56} weight={900} start={0}>402 digits</Label>
        <TapeBar y={300} total={402} segs={[{ n: 9, color: '#9ad9c1', start: w(0, 'take away') }, { n: 180, color: SPENT, start: w(0, 'take away', 0, 10) }]}
          outline={{ from: 189, to: 402, color: AMB, start: w(0, 'are left') }} bricksFrom={189} bricksStart={w(1, 'divided')} lastBrick={w(1, 'up to')} />
        <Label x={120} y={395} start={w(0, 'one hundred eighty nine')} size={52} color={C.muted}>used: 189</Label>
        <EqSplit x={120} y={500} parts={[[T`402 - 189 =`, w(0, 'take away')], [T`213`, w(0, 'two hundred thirteen')]]} />
        <EqSplit x={120} y={600} parts={[[T`213 \div 3 =`, w(1, 'divided')], [T`71`, w(1, 'seventy one')]]} />
        <EqSplit x={1450} y={470} parts={[[T`100 \ldots`, w(1, 'from one')], [T`170`, w(1, 'one hundred seventy')]]} />
        <Chip x={1000} y={600} start={w(1, 'one hundred seventy', 0, 2)} color={OK} size={64}>last page: 170</Chip>
      </Win>
      <Win from={L3 - 4}>
        <PageGrid x0={VGT.x0} y0={VGT.y0} cw={VGT.cw} ch={VGT.ch} max={170} fn={fn} />
        <EqSplit x={RX} y={200} parts={[[W('ones digit 4:', GRN), w(2, 'fours')], [T`17`, w(2, 'seventeen')], [W('pages', GRN), w(2, 'seventeen', 0, 6)]]} />
        <Tag right={330} y={VGT.y0 + 4 * VGT.ch - 4} start={t1a} color={VIO}>40–49</Tag>
        <Tag right={330} y={VGT.y0 + 14 * VGT.ch - 4} start={t2a} color={VIO}>140–149</Tag>
        <EqSplit x={RX} y={290} parts={[[W('tens digit 4:', VIO), w(3, 'fours')], [T`20`, w(3, 'twenty')], [W('pages', VIO), w(3, 'twenty', 0, 6)]]} />
        <Chip x={RX} y={385} start={amb} color={AMB} soft size={52}>44, 144: on both lists</Chip>
        <EqSplit x={RX} y={485} parts={[[T`17 + 20 =`, w(4, 'seventeen plus')], [T`37`, w(4, 'thirty seven')]]} />
        {f >= w(4, 'thirty seven', 0, 6) && (
          <div style={{ position: 'absolute', left: RX, top: 575, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', opacity: ease(f, w(4, 'thirty seven', 0, 6), 8) }}>
            <Tex tex={T`37 - 2 =`} size={64} />
            {f < L3 + at(scene, 5) - L3 + 4 ? (
              <span style={{ opacity: ease(f, q, 8), fontSize: 64, fontWeight: 900, color: VIO }}>?</span>
            ) : (
              <span style={{ fontSize: 64, fontWeight: 900, color: OK, display: 'inline-block', transform: `scale(${pop(f, at(scene, 5) + 4)})` }}>35</span>
            )}
          </div>
        )}
        <Confetti x={1650} y={640} start={at(scene, 5) + 4} seed={9} />
        <Badge x={1650} y={680} value="35" start={at(scene, 5) + 4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={160} y={250} start={wf(scene, 0, 'use the digits')} end={L2 + 400} size={72} weight={900}><span style={{ color: GRN }}>1.</span> Use the digits → last page</Label>
      <Label x={160} y={400} start={wf(scene, 0, 'count each place')} end={L2 + 400} size={72} weight={900}><span style={{ color: VIO }}>2.</span> Count each place,</Label>
      <Label x={160} y={500} start={wf(scene, 0, 'overlap')} end={L2 + 400} size={72} weight={900}><span style={{ color: VIO }}>   </span> remove the overlap once</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Catch you later!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-last': SolLast,
  'sol1-lists': SolLists,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the open book with page corners (the 5s in green) and the digit tape. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (n: string, rot: number, z = 0): React.CSSProperties => ({ width: 250, height: 300, background: '#fffdf6', border: '5px solid #d9dce6', borderRadius: 24, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 14, fontSize: 130, fontWeight: 900, transform: `rotate(${rot}deg)`, zIndex: z, boxSizing: 'border-box' });
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Hunt the', <span key="u" style={{ color: GRN }}>Fives</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', background: VIO, padding: '26px 26px 36px', borderRadius: 40, boxShadow: '0 12px 30px rgba(30,40,80,0.2)' }}>
          <div style={tile('52', -3)}><Fives t="52" /></div>
          <div style={tile('15', 3)}><Fives t="15" /></div>
        </div>
        <div style={{ position: 'absolute', right: -6, top: 14, ...tile('150', 9, 3), width: 270, height: 150, fontSize: 100, boxShadow: '0 8px 20px rgba(30,40,80,0.25)' }}><Fives t="150" /></div>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '2px 52px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>last page = ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
