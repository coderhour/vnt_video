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

export const SLUG = '2026-12-15-five-digit-mirror';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = '#3b82f6';
const NEU = '#e8eaf1';
// pattern colours (used everywhere): 5, 4+1, 3+2, 2+2+1
const PC = [GRN, VIO, AMB, BLU];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const col = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** Terms on fixed x centres, each with its own appear frame and an optional label under it. */
type Slot = { x: number; at: number; tex?: string; node?: React.ReactNode; label?: string; color?: string };
const Slots: React.FC<{ y: number; slots: Slot[]; size?: number; end?: number; lsize?: number }> = ({ y, slots, size = 72, end = INF, lsize = 48 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, opacity: 1 - ease(f, end - 7, 7) }}>
      {slots.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: s.x, top: 0, transform: `translate(-50%, ${(1 - ease(f, s.at, 10)) * 14}px)`, opacity: ease(f, s.at, 8), whiteSpace: 'nowrap', textAlign: 'center' }}>
          {s.tex !== undefined ? <Tex tex={s.tex} size={size} color={s.color ?? C.ink} /> : s.node}
          {s.label && <div style={{ fontSize: lsize, fontWeight: 800, color: C.muted, marginTop: 4 }}>{s.label}</div>}
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Mk: React.FC<{ x: number; y: number; start: number; ok?: boolean; size?: number }> = ({ x, y, start, ok = false, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: ok ? OK : RED, transform: `translate(-50%, 0) scale(${Math.min(1.15, pop(f, start))})`, lineHeight: 1 }}>{ok ? '✓' : '✗'}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Answer box: dashed and empty until `start`, then pops with the fraction. */
const AnsBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; tex: string; size?: number; show?: number }> = ({ x, y, w, h, start, tex, size = 72, show = 0 }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const on = f >= start;
  const p = on ? Math.min(1.1, pop(f, start)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, border: on ? `7px solid ${OK}` : `6px dashed ${C.muted}`, background: on ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, opacity: ease(f, show, 8), boxShadow: on ? '0 10px 30px rgba(33,196,93,0.3)' : 'none' }}>
      {on && <Tex tex={tex} size={size} color={OK} />}
    </div>
  );
};

/** A fraction whose numerator and denominator show at their own frames. */
const Frac: React.FC<{ x: number; y: number; n: string; d: string; ns: number; ds: number; size?: number; color?: string; center?: boolean; end?: number }> = ({
  x, y, n, d, ns, ds, size = 72, color = C.ink, center = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < ns || f >= end) return null;
  const tex = f >= ds ? T`\dfrac{${n}}{${d}}` : T`\dfrac{${n}}{\phantom{${d}}}`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})`, opacity: ease(f, ns, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- digit tiles and the slot frame ----------
const TW = 120, TH = 140, TG = 10;
const TCOL: Record<string, string> = { a: VIO, b: AMB, c: BLU };
const isLet = (t: string) => /^[a-c]$/.test(t);
const rowW = (n: number, k: number) => (n * TW + (n - 1) * TG) * k;

type TileSpec = { ch: string; at?: number; bd?: string; alt?: [string, number, number] };
const Tiles: React.FC<{ items: TileSpec[]; cx: number; y: number; k?: number; start?: number; end?: number }> = ({ items, cx, y, k = 1, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const x0 = cx - rowW(items.length, k) / 2;
  return (
    <>
      {items.map((t, i) => {
        const s = t.at ?? start;
        if (f < s) return null;
        const alt = t.alt && f >= t.alt[1] && f < t.alt[2] ? t.alt[0] : t.ch;
        const let_ = isLet(t.ch);
        const c = TCOL[t.ch];
        const sh = t.alt && f >= t.alt[1] && f < t.alt[2] ? Math.sin((f - t.alt[1]) / 3) * 6 : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (TW + TG) * k, top: y + sh, width: TW * k, height: TH * k, boxSizing: 'border-box', borderRadius: 22 * k, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 * k, fontWeight: 900,
            background: let_ ? `${c}22` : NEU, color: let_ ? c : C.ink, fontStyle: let_ ? 'italic' : 'normal', border: `${Math.max(4, 6 * k)}px solid ${t.bd ?? (let_ ? c : '#cfd4e2')}`,
            transform: `scale(${Math.min(1.1, pop(f, s))})`, opacity: ease(f, s, 6) * (1 - ease(f, end - 7, 7)) }}>
            {alt}
          </div>
        );
      })}
    </>
  );
};

/** n empty slots with the mirror arcs; arcs draw in at `arcs` = [outer, inner]; `mid` glows the middle slot green. */
const Frame: React.FC<{ cx: number; y: number; n?: number; k?: number; arcs?: [number, number]; mid?: number; start?: number; end?: number; ah?: number }> = ({ cx, y, n = 5, k = 1, arcs = [INF, INF], mid = INF, start = 0, end = INF, ah = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x0 = cx - rowW(n, k) / 2;
  const sx = (i: number) => x0 + i * (TW + TG) * k + (TW * k) / 2;
  const arc = (a: number, b: number, h: number, st: number) => {
    const p = ease(f, st, 18);
    const d = `M ${sx(a)} ${y - 10} C ${sx(a)} ${y - h} ${sx(b)} ${y - h} ${sx(b)} ${y - 10}`;
    return <path d={d} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={st >= INF ? 0 : 1} />;
  };
  const midI = n % 2 ? (n - 1) / 2 : -1;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const g = i === midI && f >= mid;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (TW + TG) * k, top: y, width: TW * k, height: TH * k, boxSizing: 'border-box', borderRadius: 22 * k, border: g ? `7px solid ${GRN}` : '5px dashed #b9bfd0', background: g ? 'rgba(12,194,129,0.16)' : 'rgba(255,255,255,0.6)', boxShadow: g ? `0 0 ${14 + 8 * Math.sin(f / 5)}px ${GRN}` : 'none' }} />
        );
      })}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {arc(0, n - 1, (190 * k + 40) * ah, arcs[0])}
        {arc(1, n - 2, (110 * k + 40) * ah, arcs[1])}
      </svg>
    </div>
  );
};

// ---------- question card and the five choices ----------
const PROMPT = 'A string of 5 digits is made by choosing each digit at random from 0 to 9, independently. What is the probability that its digits can be rearranged to read the same forwards and backwards?';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A string of {mk(m1, '5 digits')} is made by choosing each digit {mk(m2, 'at random from 0 to 9, independently')}. What is the probability that its digits can be {mk(m3, 'rearranged to read the same forwards and backwards')}?
    </div>
  );
};
void PROMPT;
const CHOICES = [T`\dfrac{27}{250}`, T`\dfrac{76}{625}`, T`\dfrac{1}{8}`, T`\dfrac{1}{5}`, T`\dfrac{287}{1250}`];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; okAt?: number; bad?: Record<number, number>; start?: number; end?: number }> = ({ x, y, size, pulses = [], okAt = INF, bad = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= okAt;
        const red = bad[i] !== undefined && f >= bad[i];
        const gp = green ? pop(f, okAt) : red ? pop(f, bad[i]) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LET[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : red ? RED : C.ink} />
            {green && <span>✓</span>}
            {red && <span style={{ color: RED }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardAt = wf(scene, 0, 'eighty-seven');
  const denAt = wf(scene, 0, 'thousand');
  const wrong = wf(scene, 0, 'nope', 0, -8);
  return (
    <>
      <Tiles items={['3', '7', '7', '1', '3'].map((ch) => ({ ch }))} cx={560} y={330} />
      <div style={{ position: 'absolute', left: 560 - 3, top: 300, width: 0, height: 210, borderLeft: `6px dashed ${VIO}`, opacity: 0.35 * ease(f, 10, 12) }} />
      <Label x={560} y={530} start={20} size={52} color={VIO}>↔ mirror?</Label>
      <Card x={1180} y={250} w={660} h={330} start={cardAt - 4} color={C.line} />
      <Label x={1510} y={274} start={cardAt} size={56} color={C.ink}>Linus:</Label>
      <Frac x={1510} y={360} n="287" d="1250" ns={cardAt} ds={denAt} size={96} center />
      {f >= wrong && <div style={{ position: 'absolute', left: 1780, top: 215, transform: `translate(-50%, 0) scale(${Math.min(1.1, pop(f, wrong))})`, fontSize: 170, fontWeight: 900, color: RED, lineHeight: 1, opacity: 0.9 }}>✗</div>}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'choice a'), wf(scene, 3, 'choice b'), wf(scene, 4, 'choice c'), wf(scene, 4, 'choice d'), wf(scene, 4, 'choice e')];
  return (
    <>
      <Tiles items={['3', '7', '7', '1', '3'].map((ch) => ({ ch }))} cx={560 + 400 * k} y={330 - 220 * k} k={1 - 0.4 * k} />
      <QCard y={230} w={1800} sz={50} m1={wf(scene, 1, 'five digits')} m2={wf(scene, 1, 'at random')} m3={wf(scene, 2, 'rearrange')} />
      <ChoiceRow x={90} y={560} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dig = sq(scene, 0, 'three seven one seven three', 'like');
  const pal = wf(scene, 0, 'palindrome');
  const wob = wf(scene, 1, 'only how');
  const alt: [string, number, number][] = [['7', wob, wob + 40], ['3', wob, wob + 40], ['3', wob + 4, wob + 40], ['1', wob + 4, wob + 40], ['7', wob + 8, wob + 40]];
  void f;
  return (
    <>
      <QCard y={110} w={1800} sz={48} />
      <ChoiceRow x={60} y={365} size={48} />
      <Frame cx={440} y={640} k={0.8} ah={0.55} arcs={[pal, pal + 14]} start={dig[0] - 10} />
      <Tiles items={['3', '7', '1', '7', '3'].map((ch, i) => ({ ch, at: dig[i], alt: alt[i], bd: i % 2 === 0 || i === 1 || i === 3 ? undefined : undefined }))} cx={440} y={640} k={0.8} />
      <Label x={440} y={765} start={pal} size={52} color={VIO}>palindrome</Label>
      <Eq x={900} y={540} start={wf(scene, 1, 'one hundred thousand')} tex={T`10^5 = 100000`} size={64} />
      <Label x={900} y={620} start={wf(scene, 1, 'equally likely')} size={50} center={false} weight={800}>strings, all equally likely</Label>
      <Chip x={900} y={710} start={wf(scene, 1, 'only how many')} color={GRN} soft size={50}>only the COUNT of each digit matters</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={40} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const CX = 600, Y = 380;
  return (
    <>
      <Frame cx={CX} y={Y} arcs={[w(0, 'must match'), w(0, 'fourth')]} mid={w(1, 'middle')} start={w(0, 'picture')} />
      <Tiles items={[
        { ch: '4', at: w(0, 'first'), bd: VIO }, { ch: '6', at: w(0, 'second'), bd: VIO }, { ch: ' ', at: INF }, { ch: '6', at: w(0, 'fourth'), bd: VIO }, { ch: '4', at: w(0, 'last'), bd: VIO },
      ].map((t) => t)} cx={CX} y={Y} />
      <Label x={CX} y={Y + 175} start={w(1, 'no partner')} size={54} color={GRN}>no partner</Label>
      <Card x={1000} y={300} w={860} h={240} start={w(2, 'every')} color={GRN} />
      <Label x={1040} y={330} center={false} w={790} start={w(2, 'every')} size={54}>every digit: an even count</Label>
      <Label x={1040} y={450} center={false} w={790} start={w(2, 'except')} size={54} color={GRN}>except ONE digit: the middle</Label>
    </>
  );
};

// ---------- solution 1: the patterns ----------
type Pat = { parts: [string, number][]; groups: number[]; gs: number[]; color: string };
const DOT = 44;
const PatRow: React.FC<{ x: number; y: number; pat: Pat; grey?: boolean; red?: boolean; end?: number }> = ({ x, y, pat, grey = false, red = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let dx = x + 330;
  const colr = grey ? '#b3b8c6' : pat.color;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      <EqSplit x={x} y={y} size={60} color={colr} parts={pat.parts} />
      {pat.groups.map((g, gi) => {
        const els = Array.from({ length: g }, (_, j) => {
          const left = dx + j * (DOT + 10);
          return f >= pat.gs[gi] + j * 2 ? <div key={`${gi}-${j}`} style={{ position: 'absolute', left, top: y + 14, width: DOT, height: DOT, borderRadius: '50%', background: red ? '#fff' : colr, border: red ? `5px solid ${colr}` : 'none', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, pat.gs[gi] + j * 2))})` }} /> : null;
        });
        dx += g * (DOT + 10) + 24;
        return els;
      })}
    </div>
  );
};

const Patterns: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const [four, plus1, one1] = sq(scene, 1, 'four plus one');
  const [three, plus2, two2] = sq(scene, 1, 'three plus two', 'one');
  const [t1, p1, t2, p2, o] = sq(scene, 1, 'two plus two plus one', 'two');
  const bad = sq(scene, 2, 'three plus one plus one');
  const X = 740;
  return (
    <>
      <Card x={60} y={170} w={620} h={190} start={4} color={GRN} />
      <Label x={90} y={196} center={false} w={560} start={8} size={50}>every count even, except ONE odd</Label>
      <Label x={X} y={180} center={false} start={w(0, 'split')} size={56}>split 5 into counts, exactly one odd</Label>
      <PatRow x={X} y={300} pat={{ parts: [[T`5`, w(1, 'five')]], groups: [5], gs: [w(1, 'five')], color: PC[0] }} />
      <PatRow x={X} y={410} pat={{ parts: [[T`4`, four], [T`+`, plus1], [T`1`, one1]], groups: [4, 1], gs: [four, one1], color: PC[1] }} />
      <PatRow x={X} y={520} pat={{ parts: [[T`3`, three], [T`+`, plus2], [T`2`, two2]], groups: [3, 2], gs: [three, two2], color: PC[2] }} />
      <PatRow x={X} y={630} pat={{ parts: [[T`2`, t1], [T`+`, p1], [T`2`, t2], [T`+`, p2], [T`1`, o]], groups: [2, 2, 1], gs: [t1, t2, o], color: PC[3] }} />
      <PatRow x={X} y={740} grey red pat={{ parts: [[T`3`, bad[0]], [T`+`, bad[0] + 8], [T`1`, bad[1]], [T`+`, bad[1] + 8], [T`1`, bad[2]]], groups: [3, 1, 1], gs: [bad[0], bad[1], bad[2]], color: PC[2] }} />
      <Mk x={1450} y={732} start={w(2, 'fails')} />
      <Label x={1500} y={740} center={false} start={w(2, 'three odd')} size={50} color={RED}>3 odd counts</Label>
    </>
  );
};

// ---------- solution 1: counting each pattern ----------
const TROW = [T`5`, T`4 + 1`, T`3 + 2`, T`2 + 2 + 1`];
const Count: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const rowStart = [L[0], L[1], L[2], L[3]];
  const rowEnd = [L[1], L[2], L[3], INF];
  const cells = [[T`10`, wf(scene, 0, 'ten', 0, 0, 1)], [T`450`, w(1, 'four hundred fifty')], [T`900`, w(2, 'nine hundred')], [T`10800`, w(5, 'ten thousand eight hundred')]] as [string, number][];
  const RX = 700;
  const ex = (chars: string[], from: number, to: number) => (
    <Win from={from} to={to}>
      <Tiles items={chars.map((ch, i) => ({ ch, at: from + 4 + i * 2 }))} cx={1270} y={185} k={0.7} />
    </Win>
  );
  const b = w(5, 'forty-five');
  return (
    <>
      {/* table */}
      <Card x={50} y={170} w={600} h={560} start={0} color={C.line} />
      {TROW.map((tx, k) => (
        <div key={k}>
          {/* highlight */}
          <HL y={190 + k * 130} start={rowStart[k]} end={rowEnd[k]} />
          <Eq x={80} y={206 + k * 130} start={0} tex={col(PC[k], tx)} size={60} />
          <Eq x={520} y={206 + k * 130} start={cells[k][1]} tex={col(k === 3 ? OK : C.ink, cells[k][0])} size={60} center />
        </div>
      ))}
      {/* L1: 5 */}
      {ex(['a', 'a', 'a', 'a', 'a'], L[0], L[1])}
      <Win from={L[0]} to={L[1]}>
        <EqSplit x={RX} y={350} parts={[[T`10`, w(0, 'ten', 0, -4)], [W('choices of digit'), w(0, 'choices')]]} size={64} />
        <EqSplit x={RX} y={460} parts={[[T`10`, wf(scene, 0, 'ten', 0, -4, 1)], [W('strings'), w(0, 'strings')]]} size={64} lastColor={GRN} />
      </Win>
      {/* L2: 4 + 1 */}
      {ex(['a', 'a', 'a', 'a', 'b'], L[1], L[2])}
      <Win from={L[1]} to={L[2]}>
        <Slots y={340} slots={[
          { x: 860, at: w(1, 'ten', 0, -4), tex: T`10`, label: 'big digit' },
          { x: 1140, at: w(1, 'nine', 0, -4), tex: T`\times 9`, label: 'single' },
          { x: 1420, at: w(1, 'five', 0, -4), tex: T`\times 5`, label: 'spots' },
          { x: 1700, at: w(1, 'four hundred fifty', 0, -6), tex: T`= 450`, color: OK },
        ]} />
      </Win>
      {/* L3: 3 + 2 */}
      {ex(['a', 'a', 'a', 'b', 'b'], L[2], L[3])}
      <Win from={L[2]} to={L[3]}>
        <Slots y={340} slots={[
          { x: 820, at: w(2, 'ten', 0, -4), tex: T`10`, label: 'triple' },
          { x: 1100, at: w(2, 'nine', 0, -4), tex: T`\times 9`, label: 'pair' },
          { x: 1430, at: wf(scene, 2, 'ten', 0, -4, 1), tex: T`\times 10`, label: 'spots for the pair' },
          { x: 1740, at: w(2, 'nine hundred', 0, -6), tex: T`= 900`, color: OK },
        ]} />
      </Win>
      {/* L4: 2 + 2 + 1 */}
      {ex(['a', 'a', 'b', 'b', 'c'], L[3], INF)}
      <Win from={L[3]} to={L[4]}>
        <EqSplit x={RX} y={340} size={64} parts={[[W('pick the'), w(3, 'pick')], [T`2`, w(3, 'two', 0, 0, 1)], [W('pair digits together:'), w(3, 'pair')], [T`45`, w(3, 'forty-five')]]} />
        <EqSplit x={RX} y={450} size={64} parts={[[W('the single digit:'), w(3, 'then')], [T`8`, w(3, 'eight')]]} />
      </Win>
      {/* L5: orders */}
      <Win from={L[4]} to={L[5]}>
        <EqSplit x={RX} y={340} size={64} parts={[[T`120`, w(4, 'one hundred twenty')], [W('orders'), w(4, 'orders')]]} />
        <EqSplit x={RX} y={450} size={64} parts={[[T`120`, w(4, 'divided') - 6], [T`\div 2`, w(4, 'by two')], [T`\div 2`, w(4, 'and by two')], [T`= 30`, w(4, 'thirty')]]} lastColor={OK} />
        <Label x={RX} y={548} center={false} w={700} start={w(4, 'by two')} size={48} color={C.muted}>first ÷2: swap the a's</Label>
        <Label x={RX} y={608} center={false} w={700} start={w(4, 'and by two')} size={48} color={C.muted}>second ÷2: swap the b's</Label>
      </Win>
      {/* L6 */}
      <Win from={L[5]} to={INF}>
        <Slots y={340} slots={[
          { x: 820, at: b, tex: T`45`, label: 'pair digits' },
          { x: 1110, at: w(5, 'eight'), tex: T`\times 8`, label: 'single' },
          { x: 1400, at: w(5, 'thirty'), tex: T`\times 30`, label: 'orders' },
          { x: 1700, at: w(5, 'ten thousand eight hundred', 0, -6), tex: T`= 10800`, color: OK },
        ]} />
      </Win>
    </>
  );
};
const HL: React.FC<{ y: number; start: number; end: number }> = ({ y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return <div style={{ position: 'absolute', left: 60, top: y, width: 580, height: 110, borderRadius: 24, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)) }} />;
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const end = lineEnd(scene, 2);
  const ans = w(2, 'seventy-six');
  return (
    <>
      <EqSplit x={960} y={200} center size={72} parts={[
        [col(PC[0], T`10`), w(0, 'add')], [T`+`, w(0, 'add', 0, 6)], [col(PC[1], T`450`), w(0, 'add', 0, 10)], [T`+`, w(0, 'add', 0, 16)], [col(PC[2], T`900`), w(0, 'add', 0, 20)], [T`+`, w(0, 'add', 0, 26)], [col(PC[3], T`10800`), w(0, 'add', 0, 30)], [T`= 12160`, w(0, 'twelve')],
      ]} lastColor={OK} />
      <Frac x={560} y={350} n="12160" d="100000" ns={w(1, 'out')} ds={w(1, 'one hundred thousand')} size={84} />
      <Eq x={1000} y={400} start={w(1, 'simplifies')} tex={T`=`} size={84} />
      <AnsBox x={1120} y={310} w={330} h={260} start={ans} show={w(1, 'simplifies')} tex={T`\dfrac{76}{625}`} size={84} />
      <Confetti x={1285} y={440} start={ans} seed={11} />
      <ChoiceRow x={90} y={640} size={52} okAt={ans} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: different digits ----------
const COLX = [40, 340, 930, 1520];
const COLW = [270, 560, 560, 360];
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L8 = at(scene, 7);
  const hd = ['1 digit', '2 digits', '3 digits', '4 or 5'];
  const hs = [w(0, 'sort'), w(0, 'how many'), w(0, 'different'), w(0, 'use')];
  const [fourT, oneT, threeT, twoT] = [w(2, 'four'), w(2, 'one', 0, 0, 0), wf(scene, 2, 'three'), wf(scene, 2, 'two', 0, 0, 1)];
  const [t3, o3a, o3b] = sq(scene, 5, 'three one one', 'digits');
  const [ot, tw1, tw2, o4] = sq(scene, 5, 'only two two one');
  const tot = sq(scene, 7, 'ten plus one plus ten twelve');
  const tx = (w2: number, t: string) => ({ at: w2, tex: t });
  void fourT; void oneT; void twoT; void tx;
  return (
    <>
      <Win from={0} to={L8}>
        {hd.map((h, i) => (
          <div key={i}>
            <Card x={COLX[i]} y={150} w={COLW[i]} h={88} start={hs[i]} color={i === 3 ? '#b3b8c6' : PC[i]} />
            <Label x={COLX[i] + COLW[i] / 2} y={162} start={hs[i] + 2} size={54} color={i === 3 ? C.muted : PC[i]} weight={900}>{h}</Label>
          </div>
        ))}
        {/* column 1 */}
        <Eq x={COLX[0] + COLW[0] / 2} y={270} start={w(1, 'ten')} tex={T`10`} size={84} center color={OK} />
        <Mk x={COLX[0] + COLW[0] / 2} y={390} start={w(1, 'work')} ok size={84} />
        {/* column 2 */}
        <Chip x={COLX[1] + 20} y={265} start={fourT} color={VIO} size={52}>4 + 1</Chip>
        <Chip x={COLX[1] + 290} y={265} start={threeT} color={AMB} size={52}>3 + 2</Chip>
        <Label x={COLX[1] + 20} y={355} center={false} w={540} start={w(2, 'each has')} size={50}>one odd count each: all work ✓</Label>
        <EqSplit x={COLX[1] + 20} y={500} size={62} parts={[[W('pick 2 digits:'), w(3, 'pick')], [T`45`, w(3, 'forty-five')]]} />
        <EqSplit x={COLX[1] + 20} y={575} size={62} parts={[[T`2^5 = 32`, w(3, 'thirty-two')]]} />
        <Label x={COLX[1] + 320} y={585} center={false} w={300} start={w(3, 'fill')} size={48} color={C.muted}>slot: a or b</Label>
        <EqSplit x={COLX[1] + 20} y={650} size={62} parts={[[T`32 - 2 =`, w(3, 'minus')], [T`30`, w(3, 'thirty')]]} />
        <EqSplit x={COLX[1] + 20} y={740} size={62} parts={[[T`45 \times 30 =`, w(4, 'forty-five')], [T`1350`, w(4, 'one thousand three hundred fifty')]]} lastColor={OK} />
        {/* column 3 */}
        <Chip x={COLX[2] + 20} y={265} start={t3} color="#b3b8c6" soft size={52}>3 + 1 + 1</Chip>
        <Mk x={COLX[2] + 400} y={262} start={w(5, 'fails')} />
        <Chip x={COLX[2] + 20} y={365} start={ot} color={BLU} soft size={52}>2 + 2 + 1</Chip>
        <Mk x={COLX[2] + 400} y={362} start={w(5, 'works')} ok />
        <Eq x={COLX[2] + 20} y={470} start={w(5, 'ten thousand eight hundred')} tex={T`10800`} size={84} color={BLU} />
        {/* column 4 */}
        <Label x={COLX[3] + 20} y={270} center={false} w={330} start={w(6, 'at least')} size={50}>at least 3 odd counts</Label>
        <Mk x={COLX[3] + 180} y={400} start={w(6, 'none')} size={84} />
        <Label x={COLX[3] + 180} y={500} start={w(6, 'none')} size={52} color={RED}>none work</Label>
        {/* spoken markers kept for timing */}
        {void [o3a, o3b, tw1, tw2, o4]}
      </Win>
      <Win from={L8} to={INF}>
        <Slots y={260} lsize={48} slots={[
          { x: 250, at: tot[0], tex: col(PC[0], T`10`), label: '1 digit' },
          { x: 640, at: tot[2], tex: col(PC[1], T`+ 1350`), label: '2 digits' },
          { x: 1090, at: tot[3], tex: col(PC[3], T`+ 10800`), label: '3 digits' },
          { x: 1560, at: tot[4], tex: T`= 12160`, color: OK },
        ]} />
        <Card x={1360} y={230} w={400} h={170} start={tot[4]} color={OK} fill="transparent" />
        <Card x={300} y={540} w={1320} h={170} start={w(8, 'whole')} color={GRN} fill="#fff" />
        <Label x={960} y={590} start={w(8, 'whole')} size={56} color={GRN} weight={900}>a whole group works at once: skip the cases</Label>
      </Win>
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const bad: Record<number, number> = { 4: w(2, 'choice e'), 0: w(3, 'counts'), 2: w(4, 'strings'), 3: w(4, 'neither') };
  return (
    <>
      <Card x={60} y={170} w={540} h={330} start={0} color={RED} />
      <Label x={330} y={190} start={4} size={54} color={RED} weight={900}>Linus's slip</Label>
      <Eq x={330} y={280} start={4} tex={T`\dfrac{287}{1250}`} size={76} center color={RED} />
      <Win from={0} to={L2}>
        <Tiles items={[{ ch: 'a', at: w(0, 'pair') }]} cx={900} y={190} k={0.9} /><Tiles items={[{ ch: 'b', at: w(0, 'first') }]} cx={1250} y={190} k={0.9} />
        <Label x={900} y={330} start={w(0, 'first', 1)} size={52} color={VIO}>1st pair</Label>
        <Label x={1250} y={330} start={w(0, 'then')} size={52} color={AMB}>2nd pair</Label>
        <Label x={1075} y={430} start={w(0, 'order')} size={56}>picked in order</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Tiles items={[{ ch: 'a', at: L2 + 4 }, { ch: 'b', at: L2 + 8 }]} cx={920} y={180} k={0.7} />
        <Tiles items={[{ ch: 'b', at: L2 + 10 }, { ch: 'a', at: L2 + 14 }]} cx={1280} y={180} k={0.7} />
        <Label x={1100} y={290} start={L2 + 20} size={54} color={AMB} weight={900}>same strings!</Label>
        <EqSplit x={720} y={370} size={72} parts={[[col(RED, T`90`), w(1, 'ninety')], [W('not'), w(1, 'not')], [col(OK, T`45`), w(1, 'forty-five')]]} />
        <Label x={720} y={470} center={false} start={w(1, 'count')} size={54} color={RED}>2 + 2 + 1 counted twice</Label>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={680} y={180} size={64} parts={[[T`12160 + 10800 =`, w(2, 'twelve')], [T`22960`, w(2, 'twenty-two')]]} />
        <Frac x={680} y={300} n="22960" d="100000" ns={w(2, 'is')} ds={w(2, 'is')} size={72} />
        <Eq x={1190} y={340} start={w(2, "that's")} tex={T`=`} size={72} />
        <Eq x={1290} y={290} start={w(2, "that's")} tex={col(RED, T`\dfrac{287}{1250}`)} size={72} />
      </Win>
      <Win from={L4} to={L5}>
        <Frac x={680} y={190} n="10800" d="100000" ns={w(3, 'choice')} ds={w(3, 'choice')} size={72} />
        <Eq x={1190} y={240} start={w(3, 'twenty-seven')} tex={T`=`} size={72} />
        <Eq x={1290} y={190} start={w(3, 'twenty-seven')} tex={col(RED, T`\dfrac{27}{250}`)} size={72} />
        <Chip x={680} y={400} start={w(3, 'only')} color={RED} soft size={52}>only 2 + 2 + 1</Chip>
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={680} y={150} size={72} parts={[[T`\dfrac{1}{8}`, w(4, 'choice c')], [W('→ 12500 strings'), w(4, 'twelve')]]} />
        <EqSplit x={1240} y={150} size={72} parts={[[T`\dfrac{1}{5}`, w(4, 'choice d')], [W('→ 20000 strings'), w(4, 'twenty')]]} />
        <Label x={680} y={400} center={false} start={w(4, 'neither')} size={62} color={OK} weight={900}>we have 12160</Label>
      </Win>
      <ChoiceRow x={90} y={650} size={52} bad={bad} />
    </>
  );
};

// ---------- variant ----------
const VARQ = 'Now 4 digits, each random from 0 to 9. What is the probability they can be rearranged to read the same both ways?';
const VCard: React.FC<{ y: number }> = ({ y }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>{VARQ}</div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const four = wf(scene, 0, 'four');
  return (
    <>
      <Chip x={60} y={160} start={0} color={GRN} size={54}>Your turn!</Chip>
      <VCard y={290} />
      <Tiles items={['5', '2', '2', '5'].map((ch, i) => ({ ch, at: four + i * 6 }))} cx={960} y={540} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={54}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>{VARQ}</div>
    <Tiles items={['5', '2', '2', '5'].map((ch) => ({ ch }))} cx={660} y={600} k={0.9} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const end = lineEnd(scene, 3);
  const L4 = at(scene, 3);
  const ans = w(3, 'seven');
  return (
    <>
      <Frame n={4} cx={520} y={330} arcs={[w(0, 'no'), w(0, 'no', 0, 10)]} start={w(0, 'four')} />
      <Label x={520} y={500} start={w(0, 'no')} size={54} color={C.muted}>middle</Label>
      <Strike x={440} y={528} w={160} start={w(0, 'no', 0, 6)} />
      <Chip x={520} y={600} center start={w(0, 'every')} color={GRN} soft size={52}>every count even</Chip>
      <Win from={at(scene, 1)} to={at(scene, 2)}>
        <EqSplit x={960} y={240} size={64} parts={[[W('4 the same:'), w(1, 'four')], [T`10`, w(1, 'ten')]]} />
        <EqSplit x={960} y={350} size={64} parts={[[T`2 + 2\text{:}`, w(1, 'two')], [T`45`, w(1, 'forty-five')], [T`\times 6`, w(1, 'six')], [T`= 270`, w(1, 'two hundred seventy')]]} lastColor={OK} />
      </Win>
      <Win from={at(scene, 2)} to={INF}>
        <EqSplit x={960} y={150} size={64} parts={[[T`10 + 270 = 280`, w(2, 'two hundred eighty')]]} />
        <Frac x={960} y={330} n="280" d="10000" ns={w(2, 'two hundred eighty')} ds={w(2, 'ten thousand')} size={88} />
        <Eq x={1450} y={300} start={w(2, 'which')} tex={T`=`} size={88} />
        <AnsBox x={1540} y={210} w={300} h={260} start={ans} show={w(2, 'which')} tex={T`\dfrac{7}{250}`} size={80} />
        <Confetti x={1690} y={340} start={ans} seed={12} />
      </Win>
      <Chime start={end} />
      {void L4}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Card x={60} y={230} w={1200} h={250} start={w(0, 'remember')} color={GRN} />
      <Label x={100} y={260} center={false} w={1100} start={w(0, 'palindrome')} size={56}>rearrange into a palindrome</Label>
      <Label x={100} y={340} center={false} w={1100} start={w(0, 'exactly')} size={56} color={GRN} weight={900}>exactly when at most one digit has an odd count</Label>
      <Frame cx={1570} y={330} k={0.64} arcs={[w(0, 'at'), w(0, 'at', 0, 12)]} start={w(0, 'palindrome')} />
      <Tiles items={['3', '7', '1', '7', '3'].map((ch, i) => ({ ch, at: w(0, 'palindrome') + 8 + i * 3 }))} cx={1570} y={330} k={0.64} />
      <SignOff start={at(scene, 1, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-patterns': Patterns,
  'sol1-count': Count,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): five scrambled tiles that want to mirror. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Same Both', <span key="u" style={{ color: RED }}>Ways?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 520 }}>
      <svg width={660} height={520} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={330} y1={90} x2={330} y2={470} stroke={VIO} strokeWidth={6} strokeDasharray="14 12" opacity={0.5} />
        <path d="M 100 120 C 150 20 250 20 285 120" fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        <path d="M 560 120 C 510 20 410 20 375 120" fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 0, top: 170, display: 'flex', gap: 8 }}>
        {['3', '7', '7', '1', '3'].map((t, i) => (
          <div key={i} style={{ width: 120, height: 170, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, background: NEU, color: C.ink, border: `6px solid ${i === 2 ? GRN : '#cfd4e2'}` }}>{t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 330, top: 400, transform: 'translateX(-50%)', background: AMB, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 84, fontWeight: 900, transform2: 'rotate(-3deg)' } as React.CSSProperties}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
