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

export const SLUG = '2026-11-29-printer-runs-out';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // digit 1 accent / leading ones
const OK = C.green;
const VIO = C.violet; // tens-place ones
const AMB = C.amber; // last-digit ones
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const VT = 'rgba(123, 97, 255, 0.16)';

// ---------- word timing (words.json: [word, frame] per line; hyphenated numbers are split) ----------
type Words = Record<string, [string, number][]>;
const flat = (s: Scene, i: number): [string, number][] => {
  const out: [string, number][] = [];
  for (const [w, t] of (WORDS as unknown as Words)[`${s.id}:${i}`]) {
    for (const p of w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean)) out.push([p, t]);
  }
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = flat(s, i);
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
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = flat(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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
  const ws = flat(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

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
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dimAt?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dim = 1 - 0.58 * ease(f, dimAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }}>
      {children}
    </div>
  );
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

/** Round count badge. */
const Count: React.FC<{ x: number; y: number; v: string | number; start: number; color?: string; d?: number; end?: number }> = ({ x, y, v, start, color = GRN, d = 100, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 4px 12px rgba(30,40,80,0.18)', opacity: 1 - ease(f, end - 7, 7) }}>{v}</div>
  );
};

/** A row of round "1" dots, each popping at its own frame. */
const Dots: React.FC<{ x: number; y: number; starts: number[]; color: string; d?: number; gap?: number; text?: string; end?: number }> = ({ x, y, starts, color, d = 64, gap = 14, text = '1', end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {starts.map((s, i) => {
        if (f < s) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (d + gap), top: y, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, s))})`, opacity: 1 - ease(f, end - 7, 7) }}>{text}</div>
        );
      })}
    </>
  );
};

// ---------- the printer ----------
const PW = 840, PH = 520;
const Printer: React.FC<{ x: number; y: number; scale?: number; tag?: string; tagAt?: number; glow?: number; glowAt?: number; levels?: Record<number, number>; alert?: number; alertAt?: number; start?: number }> = ({
  x, y, scale = 1, tag = '×100', tagAt = 0, glow, glowAt = 0, levels = {}, alert, alertAt = INF, start = 0,
}) => {
  const f = useCurrentFrame();
  const tagOn = f >= tagAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: PW, height: PH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) }}>
      {/* body */}
      <div style={{ position: 'absolute', left: 0, top: 270, width: PW, height: 250, borderRadius: 44, background: '#dfe3ee', border: '6px solid #c4cada', boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 60, top: 330, width: 30, height: 30, borderRadius: '50%', background: GRN }} />
      <div style={{ position: 'absolute', left: 120, top: 338, width: 150, height: 14, borderRadius: 7, background: '#c4cada' }} />
      <div style={{ position: 'absolute', left: 60, top: 440, width: PW - 120, height: 24, borderRadius: 12, background: '#8d9ab3' }} />
      {/* bins */}
      {Array.from({ length: 10 }, (_, d) => {
        const lvl = levels[d] ?? 1;
        const bx = 21 + (d % 5) * 162;
        const by = Math.floor(d / 5) * 134;
        const g = glow === d && f >= glowAt;
        const al = alert === d && f >= alertAt;
        return (
          <div key={d} style={{ position: 'absolute', left: bx, top: by, width: 150, height: 124, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `5px solid ${al ? RED : g ? GRN : '#cfd4e2'}`, boxShadow: g ? `0 0 ${16 + 8 * Math.sin(f / 5)}px ${GRN}` : 'none', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${Math.max(0, Math.min(1, lvl)) * 100}%`, background: al ? 'transparent' : g ? 'rgba(12,194,129,0.22)' : VT }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: 4, textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1.1, color: al ? RED : C.ink }}>{d}</div>
            {tagOn && <div style={{ position: 'absolute', left: 0, right: 0, top: 66, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.1, color: C.muted, opacity: ease(f, tagAt, 8) }}>{tag}</div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- page tiles ----------
const PageTile: React.FC<{ x: number; y: number; s: string; w?: number; h?: number; font?: number; start?: number; end?: number; lits?: [number, string, number][]; red?: boolean; shake?: number; scale?: number; blink?: [number, number]; xs?: [number, number, number] }> = ({
  x, y, s, w = 260, h = 180, font = 110, start = 0, end = INF, lits = [], red = false, shake = INF, scale = 1, blink, xs,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sh = f >= shake && f < shake + 26 ? Math.sin((f - shake) * 1.9) * 20 * (1 - (f - shake) / 26) : 0;
  const px = xs ? interpolate(f, [xs[0], xs[1]], [x, xs[2]], clamp) : x;
  return (
    <div style={{ position: 'absolute', left: px, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${red ? RED : '#cfd4e2'}`, borderRadius: 26, boxShadow: '0 6px 20px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900, color: C.ink,
      opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateX(${sh}px) scale(${scale * Math.min(1, 0.9 + 0.1 * pop(f, start))})` }}>
      {s.split('').map((ch, i) => {
        const l = lits.find(([k, , fr]) => k === i && f >= fr);
        let col = l ? l[1] : undefined;
        if (blink && i === 0 && f >= blink[0] && f < blink[1]) col = Math.sin(f / 2.2) > -0.2 ? RED : undefined;
        return (
          <span key={i} style={{ padding: '0 6px', borderRadius: 14, background: col ? (col === RED ? 'rgba(239,67,67,0.16)' : col + '33') : 'transparent', color: col ?? C.ink, outline: col ? `4px solid ${col}` : 'none', margin: '0 2px' }}>
            {ch === '_' ? <span style={{ display: 'inline-block', width: font * 0.5, height: font * 0.72, border: '4px dashed #cfd4e2', borderRadius: 12, verticalAlign: 'middle', boxSizing: 'border-box' }} /> : ch}
          </span>
        );
      })}
    </div>
  );
};

// ---------- ones gauge (right) ----------
const gval = (f: number, steps: [number, number][], init: number) => {
  let k = -1;
  for (let i = 0; i < steps.length; i++) if (f >= steps[i][0]) k = i;
  if (k < 0) return { fill: init, shown: init };
  const prev = k > 0 ? steps[k - 1][1] : init;
  return { fill: prev + (steps[k][1] - prev) * ease(f, steps[k][0], 14), shown: steps[k][1] };
};
const Gauge: React.FC<{ steps?: [number, number][]; init?: number; max?: number; start?: number; x?: number; label?: string }> = ({ steps = [], init = 0, max = 100, start = 0, x = 1710, label = '1s used' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const { fill, shown } = gval(f, steps, init);
  const H = 470;
  const full = shown >= max;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10), pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: x - 150, top: 128, width: 300, textAlign: 'center', fontSize: 58, fontWeight: 900, color: full ? OK : C.ink }}>{shown} / {max}</div>
      <div style={{ position: 'absolute', left: x - 65, top: 215, width: 130, height: H, boxSizing: 'border-box', border: '6px solid #cfd4e2', borderRadius: 26, background: '#fff', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: (fill / max) * H, background: full ? OK : GRN }} />
      </div>
      <div style={{ position: 'absolute', left: x - 150, top: 700, width: 300, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{label}</div>
    </div>
  );
};

// ---------- question card and the five lettered choices ----------
const CHOICES = ['150', '161', '162', '163', '199'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 120, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A printer has {mk(m1, '100 copies of each digit 0 through 9')}. It prints page numbers {mk(m2, 'in order, starting at 1')}. What is {mk(m3, 'the last page number it can fully print')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, fontSize: size * 0.8, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = 300;
  const tx = interpolate(f, [14, 70], [px + 700, px + 880], clamp);
  return (
    <>
      <div style={{ position: 'absolute', left: tx, top: 150 + 322, width: 260, height: 180, boxSizing: 'border-box', background: '#fff', border: '6px solid #cfd4e2', borderRadius: 26, boxShadow: '0 6px 20px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: VIO }}>?</div>
      <Printer x={px} y={150} tagAt={wf(scene, 0, 'one hundred')} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'one hundred fifty'), wf(scene, 3, 'sixty one'), wf(scene, 3, 'sixty two'), wf(scene, 3, 'sixty three'), wf(scene, 3, 'ninety nine')];
  return (
    <>
      <Printer x={300 - 250 * k} y={150 - 20 * k} scale={1 - 0.58 * k} tagAt={0} />
      <QCard x={500} y={120} w={1360} sz={50} m1={wf(scene, 1, 'one hundred copies')} m2={wf(scene, 2, 'in order')} m3={wf(scene, 2, 'last page')} />
      <ChoiceRow x={140} y={500} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const half = wf(scene, 1, 'half a page');
  return (
    <>
      <QCard w={1800} sz={46} y={110} />
      <ChoiceRow x={60} y={310} size={52} />
      <Chip x={60} y={450} start={0} color={GRN} soft size={48}>Each printed digit uses up 1 copy</Chip>
      <PageTile x={160} y={570} s="22" w={250} h={170} font={120} start={wf(scene, 0, 'page twenty two')} lits={[[0, AMB, wf(scene, 0, 'takes two')], [1, AMB, wf(scene, 0, 'takes two', 0, 6)]]} />
      <Chip x={450} y={630} start={wf(scene, 0, 'takes two', 1)} color={AMB} size={56}>−2 twos</Chip>
      <Chip x={1020} y={450} start={0} color={VIO} soft size={48}>Fully print = every digit</Chip>
      <PageTile x={1060} y={570} s="4_" w={250} h={170} font={120} start={wf(scene, 1, 'every digit')} />
      <Strike x={1050} y={656} w={270} start={half} />
      <Label x={1020} y={770} center={false} size={48} color={RED} start={half}>half a page number doesn't count</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={150} />
    <ChoiceRow x={60} y={500} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: which digit ----------
const Which: SceneComponent = ({ scene }) => {
  const ten = wf(scene, 0, 'ten'), nine = wf(scene, 0, 'nineteen');
  const flash = wf(scene, 0, 'all start');
  const h = wf(scene, 1, 'one hundred');
  const run = wf(scene, 1, 'running count');
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const ts = ten + ((nine - ten) * i) / 9;
        return <PageTile key={i} x={100 + i * 142} y={200} s={String(10 + i)} w={130} h={120} font={68} start={ts} lits={[[0, GRN, flash + i * 3]]} />;
      })}
      {[100, 101, 102].map((n, i) => (
        <PageTile key={n} x={100 + i * 200} y={420} s={String(n)} w={180} h={120} font={68} start={h + i * 4} lits={[[0, GRN, h + 14 + i * 3]]} />
      ))}
      <Label x={720} y={425} center={false} size={80} color={C.muted} start={h + 14}>…</Label>
      <Printer x={140} y={590} scale={0.4} tagAt={INF} glow={1} glowAt={wf(scene, 1, 'the ones')} start={run} />
      <Gauge start={run} />
    </>
  );
};

// ---------- solution 1: under 100 ----------
const CELL = 68;
const Under100: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GX = 260, GY = 140;
  const [t1, t11, t21] = sq(scene, 0, 'one eleven twenty', 'units place');
  const t91 = wf(scene, 0, 'ninety one');
  const uT = (j: number) => (j === 0 ? t1 : j === 1 ? t11 : t21 + ((t91 - t21) * (j - 2)) / 7);
  const rowT0 = wf(scene, 1, 'ten through'), rowT1 = wf(scene, 1, 'nineteen');
  const twenty = wf(scene, 1, 'twenty ones');
  return (
    <>
      {Array.from({ length: 100 }, (_, n) => {
        const cx = GX + (n % 10) * CELL, cy = GY + Math.floor(n / 10) * CELL;
        const isU = n % 10 === 1;
        const isT = n >= 10 && n <= 19;
        const uOn = isU && f >= uT((n - 1) / 10);
        const tOn = isT && f >= rowT0 + ((rowT1 - rowT0) * (n - 10)) / 9;
        const bg = uOn ? GRN : tOn ? VIO : '#fff';
        const lit = uOn || tOn;
        return (
          <div key={n} style={{ position: 'absolute', left: cx, top: cy, width: CELL - 4, height: CELL - 4, boxSizing: 'border-box', borderRadius: 10, background: bg, border: `3px solid ${uOn && tOn ? VIO : lit ? bg : '#d9dde8'}`, color: lit ? '#fff' : '#b8bfce', fontSize: lit ? 46 : 32, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, 0, 10) * (n === 0 ? 0.35 : 1) }}>
            {n === 0 ? '' : n}
          </div>
        );
      })}
      <Chip x={1010} y={220} start={wf(scene, 0, "that's ten")} color={GRN} size={56}>units: 10</Chip>
      <Chip x={1010} y={340} start={wf(scene, 1, 'ten more')} color={VIO} size={56}>tens: 10</Chip>
      <EqSplit x={1010} y={470} size={72} parts={[[T`10 + 10 =`, twenty - 4], [T`20`, twenty]]} lastColor={OK} />
      <Gauge steps={[[twenty, 20]]} />
      <Label x={1710} y={760} size={52} color={OK} start={wf(scene, 1, 'eighty left')}>80 left</Label>
    </>
  );
};

// ---------- solution 1: blocks ----------
const BW = 208;
const BX = (i: number) => 60 + i * 214;
const BlockChip: React.FC<{ i: number; label: string; start: number; cost?: string; costAt?: number; big?: number; color?: string }> = ({ i, label, start, cost, costAt = INF, big = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const sc = 1 + 0.1 * ease(f, big, 12);
  return (
    <div style={{ position: 'absolute', left: BX(i), top: 140, width: BW, height: 150, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `5px solid ${f >= big ? VIO : color}`, textAlign: 'center', transform: `scale(${Math.min(1, pop(f, start)) * sc})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.2, marginTop: 8, whiteSpace: 'nowrap' }}>{label}</div>
      {cost && f >= costAt && <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.1, color: OK, opacity: ease(f, costAt, 8) }}>{cost}</div>}
    </div>
  );
};
const Blocks: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const cost11 = wf(scene, 1, 'eleven ones');
  const b2 = wf(scene, 2, 'nineteen');
  const c21 = wf(scene, 3, 'twenty one');
  const nextB = wf(scene, 4, 'next four blocks');
  const cEach = wf(scene, 4, 'eleven each');
  const totals = [wf(scene, 5, 'sixty three'), wf(scene, 5, 'seventy four'), wf(scene, 5, 'eighty five'), wf(scene, 5, 'ninety six')];
  const lead = wf(scene, 0, 'ten leading ones');
  const tensIn = wf(scene, 2, 'ten in the tens');
  const t111 = wf(scene, 3, 'eleven');
  return (
    <>
      <BlockChip i={0} label="1–99" start={0} cost="20" costAt={0} color={MET} />
      <BlockChip i={1} label="100–109" start={wf(scene, 0, 'one hundred to')} cost="11" costAt={cost11} />
      <BlockChip i={2} label="110–119" start={b2 - 20} cost="21" costAt={c21} big={wf(scene, 2, 'costs more')} />
      {['120–129', '130–139', '140–149', '150–159'].map((l, k) => (
        <BlockChip key={l} i={3 + k} label={l} start={nextB + k * 5} cost="11" costAt={cEach + k * 4} />
      ))}
      {/* detail area */}
      <Win from={0} to={L2}>
        <Dots x={100} y={340} starts={Array.from({ length: 10 }, (_, i) => lead + i * 3)} color={GRN} />
        <Label x={1000} y={345} center={false} size={54} color={GRN} start={lead}>10 leading ones</Label>
      </Win>
      <Win from={L2} to={L3}>
        <PageTile x={150} y={350} s="101" w={250} h={150} font={96} start={wf(scene, 1, 'one hundred one')} lits={[[0, GRN, wf(scene, 1, 'one hundred one')], [2, AMB, wf(scene, 1, 'last digit')]]} />
        <Label x={460} y={400} center={false} size={54} color={AMB} start={wf(scene, 1, 'last digit')}>last digit: 1 more</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Dots x={100} y={330} starts={Array.from({ length: 10 }, (_, i) => wf(scene, 2, 'ten leading') + i * 3)} color={GRN} />
        <Label x={1000} y={335} center={false} size={54} color={GRN} start={wf(scene, 2, 'ten leading')}>10 leading ones</Label>
        <Dots x={100} y={430} starts={Array.from({ length: 10 }, (_, i) => tensIn + i * 3)} color={VIO} />
        <Label x={1000} y={435} center={false} size={54} color={VIO} start={tensIn}>10 in the tens place</Label>
      </Win>
      <Win from={L4} to={L5}>
        <PageTile x={150} y={350} s="111" w={300} h={170} font={110} start={t111 - 12} lits={[[0, GRN, t111 - 4], [1, VIO, t111 + 4], [2, AMB, wf(scene, 3, 'twenty one') - 14]]} />
        <Label x={520} y={345} center={false} size={50} color={GRN} start={t111}>leading 1</Label>
        <Label x={520} y={405} center={false} size={50} color={VIO} start={t111 + 8}>tens-place 1</Label>
        <Label x={520} y={465} center={false} size={50} color={AMB} start={wf(scene, 3, 'twenty one') - 10}>last 1</Label>
      </Win>
      {/* running total */}
      <Win from={L2} to={L4}>
        <EqSplit x={100} y={730} size={72} parts={[[T`20 + 11 =`, wf(scene, 1, 'twenty plus')], [T`31`, wf(scene, 1, 'thirty one')]]} lastColor={OK} />
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={100} y={730} size={72} parts={[[T`31 + 21 =`, c21 - 2], [T`52`, wf(scene, 3, 'fifty two')]]} lastColor={OK} />
      </Win>
      <EqSplit x={100} y={620} size={72} parts={[[T`52`, L5 + 2], [T`\to 63`, totals[0]], [T`\to 74`, totals[1]], [T`\to 85`, totals[2]], [T`\to 96`, totals[3]]]} lastColor={OK} end={INF} />
      <Gauge init={20} steps={[[wf(scene, 1, 'thirty one'), 31], [wf(scene, 3, 'fifty two'), 52], [totals[0], 63], [totals[1], 74], [totals[2], 85], [totals[3], 96]]} start={0} />
    </>
  );
};

// ---------- solution 1: finish ----------
const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 5), L4 = at(scene, 3), L5 = at(scene, 4), L3 = at(scene, 2);
  const s97 = wf(scene, 0, 'ninety seven'), s99 = wf(scene, 0, 'ninety nine'), s100 = wf(scene, 1, 'makes one hundred', 1);
  const steps: [number, number][] = [[s97, 97], [s99, 99], [s100, 100]];
  const v = gval(f, steps, 96).fill;
  const end = lineEnd(scene, 4);
  const t160 = wf(scene, 0, 'hundred sixty uses', 1), t161 = wf(scene, 0, 'sixty one uses'), t162 = wf(scene, 1, 'sixty two'), t163 = wf(scene, 2, 'sixty three');
  const TX = 630, TY = 230;
  const bar = (y: number, label: string, val: number, at0: number, col: string) => (
    <>
      <Label x={100} y={y} center={false} size={56} color={col} start={at0 - 10}>{label}</Label>
      <div style={{ position: 'absolute', left: 480, top: y + 4, width: 8 * val * ease(f, at0, 20), height: 56, borderRadius: 14, background: col, opacity: ease(f, at0, 6) }} />
      <Label x={500} y={y + 2} center={false} size={52} color="#fff" start={at0 + 16}>{val}</Label>
    </>
  );
  return (
    <>
      <Win from={0} to={L6}>
        <Win from={0} to={L4}><Printer x={100} y={560} scale={0.4} tagAt={INF} glow={1} glowAt={0} levels={{ 1: (100 - v) / 100 }} alert={1} alertAt={wf(scene, 2, 'bin is empty')} /></Win>
        <PageTile x={TX} y={TY} s="160" w={340} h={230} font={150} start={t160} end={t161} lits={[[0, GRN, wf(scene, 0, 'uses one')]]} />
        <PageTile x={TX} y={TY} s="161" w={340} h={230} font={150} start={t161} end={t162} lits={[[0, GRN, wf(scene, 0, 'uses two')], [2, GRN, wf(scene, 0, 'uses two')]]} />
        <PageTile x={TX} y={TY} s="162" w={340} h={230} font={150} start={t162} end={t163} lits={[[0, GRN, wf(scene, 1, 'uses one')]]} />
        <PageTile x={TX} y={TY} s="163" w={340} h={230} font={150} start={t163} end={L4} red blink={[wf(scene, 2, 'needs a one'), L4]} shake={wf(scene, 2, 'bin is empty')} />
        <PageTile x={TX} y={TY} s="162" w={340} h={230} font={150} start={L4} lits={[[0, GRN, L4]]} scale={1.08} />
        <Chip x={1010} y={290} start={wf(scene, 0, 'uses one')} end={t161} color={GRN} size={64}>+1</Chip>
        <Chip x={1010} y={290} start={wf(scene, 0, 'uses two')} end={t162} color={GRN} size={64}>+2</Chip>
        <Chip x={1010} y={290} start={wf(scene, 1, 'uses one')} end={t163} color={GRN} size={64}>+1</Chip>
        <Label x={1710} y={760} size={52} color={C.ink} start={wf(scene, 0, 'four left')} end={s97}>4 left</Label>
        <Label x={1010} y={300} center={false} size={56} color={RED} start={wf(scene, 2, 'bin is empty')} end={L4}>✗ no 1 left</Label>
        <Label x={1010} y={300} center={false} size={56} color={C.muted} start={t163} end={wf(scene, 2, 'bin is empty')}>needs a 1</Label>
        <Confetti x={1300} y={340} start={end} seed={21} />
        <Badge x={1300} y={340} value="162" start={end} />
      </Win>
      <ChoiceRow x={120} y={660} size={60} start={L4} greenAt={end} />
      <Chime start={end} />
      <Win from={L6} to={INF}>
        {bar(220, '0s used', 26, wf(scene, 5, 'twenty six'), MET)}
        {bar(340, '2s used', 37, wf(scene, 5, 'thirty seven'), MET)}
        <div style={{ position: 'absolute', left: 480 + 8 * 40, top: 190, width: 0, height: 270, borderLeft: `6px dashed ${RED}`, opacity: ease(f, wf(scene, 5, 'even forty'), 8) }} />
        <Label x={480 + 8 * 40} y={140} size={52} color={RED} start={wf(scene, 5, 'even forty')}>40</Label>
      </Win>
      <Gauge steps={steps} init={96} />
    </>
  );
};

// ---------- solution 2: count by place ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const COLS = [100, 700, 1300];
  const [u1, u11, u21] = sq(scene, 1, 'one eleven twenty', 'units place');
  const u161 = wf(scene, 1, 'one hundred sixty one', 0);
  return (
    <>
      <Label x={960} y={118} size={58} weight={900} start={0}>1s in pages 1 to 162</Label>
      {['Hundreds', 'Tens', 'Units'].map((h, i) => (
        <div key={h}>
          <Label x={COLS[i] + 250} y={205} size={60} weight={900} color={[VIO, AMB, GRN][i]} start={4 + i * 5}>{h}</Label>
          <div style={{ position: 'absolute', left: COLS[i], top: 285, width: 500 * ease(f, 8 + i * 5, 14), height: 6, borderRadius: 3, background: '#cfd4e2' }} />
        </div>
      ))}
      {[660, 1260].map((x) => <div key={x} style={{ position: 'absolute', left: x, top: 200, width: 4, height: 400, background: '#e3e6ee', opacity: ease(f, 10, 12) }} />)}
      {/* units */}
      <EqSplit x={COLS[2]} y={320} size={64} parts={[[W('1,'), u1], [W('11,'), u11], [W('21,'), u21], [W('…,'), u21 + 24], [W('161'), u161]]} />
      <Count x={COLS[2] + 190} y={440} v={17} start={wf(scene, 1, 'seventeen')} color={GRN} />
      {/* tens */}
      <EqSplit x={COLS[1]} y={320} size={64} parts={[[W('10–19'), wf(scene, 2, 'ten to')]]} />
      <EqSplit x={COLS[1]} y={410} size={64} parts={[[W('110–119'), wf(scene, 2, 'one hundred ten')]]} />
      <Count x={COLS[1] + 190} y={470} v={20} start={wf(scene, 2, 'twenty ones')} color={AMB} />
      {/* hundreds */}
      <EqSplit x={COLS[0]} y={320} size={64} parts={[[W('100–162'), wf(scene, 3, 'one hundred to')]]} />
      <EqSplit x={COLS[0]} y={410} size={64} parts={[[W('63 pages'), wf(scene, 3, 'sixty three pages')]]} />
      <Count x={COLS[0] + 190} y={500} v={63} start={wf(scene, 3, 'pages')} color={VIO} />
      <EqSplit x={960} y={635} center size={80} parts={[[T`17`, wf(scene, 3, 'seventeen')], [T`+ 20`, wf(scene, 3, 'plus twenty')], [T`+ 63`, wf(scene, 3, 'plus sixty')], [T`= 100`, wf(scene, 3, 'exactly one hundred', 1)]]} lastColor={OK} end={L5} />
      <Label x={960} y={650} start={L5 + 4} size={52} color={C.muted}>When to use it</Label>
      <Chip x={960} y={730} center start={wf(scene, 4, 'check a guess')} color={GRN} soft size={52}>Check a guess fast, column by column</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ val: string; start: number }> = ({ val, start }) => (
  <Chip x={22} y={14} start={start} color={RED} size={56}>{val}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const CW = 880, CH = 345;
  const grid = (n: number, x: number, y: number, size: number, start: number, color: string) => (
    <div style={{ position: 'absolute', left: x, top: y, width: n * size, height: n * size, display: 'grid', gridTemplateColumns: `repeat(${n}, ${size}px)`, opacity: ease(f, start, 8) }}>
      {Array.from({ length: n * n }, (_, i) => <div key={i} style={{ width: size - 3, height: size - 3, borderRadius: 3, background: i % 10 === 1 || (i >= 10 && i < 20) ? color : '#e3e6ee' }} />)}
    </div>
  );
  const aBarW = 780;
  return (
    <>
      {/* D 163 */}
      <Card x={50} y={130} w={CW} h={CH} start={0} dimAt={L(2)}>
        <TrapHead val="D 163" start={wf(scene, 0, 'sixty three')} />
        <PageTile x={30} y={120} s="111" w={250} h={140} font={90} start={wf(scene, 0, 'one hundred eleven')} lits={[[0, GRN, wf(scene, 0, 'only two')], [1, GRN, wf(scene, 0, 'only two')], [2, AMB, wf(scene, 1, 'third one')]]} />
        <Label x={320} y={135} center={false} size={80} color={RED} start={wf(scene, 0, 'only two')} end={wf(scene, 1, 'third one')}>2?</Label>
        <Label x={320} y={135} center={false} size={80} color={AMB} start={wf(scene, 1, 'third one')}>3!</Label>
        <Label x={30} y={265} center={false} size={50} color={C.muted} start={wf(scene, 1, 'seems to be left')}>a copy left for 163?</Label>
        <Strike x={20} y={296} w={520} start={wf(scene, 1, "isn't")} />
      </Card>
      {/* B 161 */}
      <Card x={990} y={130} w={CW} h={CH} start={L(2)} dimAt={L(4)}>
        <TrapHead val="B 161" start={wf(scene, 2, 'sixty one')} />
        <Label x={30} y={115} center={false} size={56} color={RED} start={wf(scene, 2, 'stopping a page')}>stop at 161?</Label>
        <PageTile x={30} y={200} s="162" w={250} h={130} font={86} start={wf(scene, 3, 'sixty two')} lits={[[0, GRN, wf(scene, 3, 'sixty two')]]} />
        <Label x={310} y={228} center={false} size={52} color={C.ink} start={wf(scene, 3, 'copy number one hundred')}>copy #100</Label>
        <Label x={590} y={228} center={false} size={52} color={OK} start={wf(scene, 3, 'allowed')}>✓ allowed</Label>
      </Card>
      {/* A 150 */}
      <Card x={50} y={490} w={CW} h={CH} start={L(4)} dimAt={L(6)}>
        <TrapHead val="A 150" start={wf(scene, 4, 'fifty')} />
        <div style={{ position: 'absolute', left: 30, top: 110, width: aBarW, height: 56, borderRadius: 16, background: '#e3e6ee', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: aBarW * 0.86 * ease(f, wf(scene, 4, 'eighty six'), 16), background: GRN }} />
        </div>
        <Label x={30} y={180} center={false} size={52} color={GRN} start={wf(scene, 4, 'eighty six')}>page 150: 86 used</Label>
        <Label x={30} y={248} center={false} size={52} color={C.ink} start={wf(scene, 5, 'fourteen')}>14 left</Label>
        <Label x={300} y={248} center={false} size={52} color={RED} start={wf(scene, 5, 'keeps going')}>keeps going →</Label>
      </Card>
      {/* E 199 */}
      <Card x={990} y={490} w={CW} h={CH} start={L(6)}>
        <TrapHead val="E 199" start={wf(scene, 6, 'ninety nine')} />
        <Win from={0} to={L(7)}>
          <Dots x={30} y={110} starts={Array.from({ length: 12 }, (_, i) => wf(scene, 6, 'leading ones') + i * 3)} color={GRN} d={52} gap={14} />
          <Label x={30} y={185} center={false} size={50} color={C.muted} start={wf(scene, 6, 'leading ones')}>pages 100–199</Label>
          <Label x={30} y={250} center={false} size={54} color={GRN} start={wf(scene, 6, 'one per page')}>100 pages = 100 ones</Label>
        </Win>
        <Win from={L(7)} to={INF}>
          {grid(10, 30, 110, 17, L(7), GRN)}
          <Label x={230} y={125} center={false} size={90} color={GRN} start={wf(scene, 7, 'twenty ones')}>20</Label>
          <PageTile x={420} y={110} s="101" w={220} h={120} font={76} start={wf(scene, 7, 'one hundred one')} lits={[[2, RED, wf(scene, 7, 'extra ones', 0, 6)]]} />
          <Label x={670} y={140} center={false} size={54} color={RED} start={wf(scene, 7, 'extra ones')}>missed</Label>
        </Win>
      </Card>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={120} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Printer x={100} y={220} scale={0.8} tag="×50" tagAt={wf(scene, 0, 'only fifty')} />
    <Chip x={880} y={290} start={wf(scene, 0, 'only fifty')} color={VIO} soft size={52}>only 50 copies of each digit</Chip>
    <Chip x={880} y={420} start={wf(scene, 1, 'starts at page')} color={GRN} soft size={52}>starts at page 1</Chip>
    <Chip x={880} y={550} start={wf(scene, 1, 'last page')} color={GRN} size={52}>last page fully printed?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={120} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Chip x={60} y={250} start={0} color={VIO} soft size={52}>only 50 copies of each digit</Chip>
    <Chip x={60} y={370} start={0} color={GRN} soft size={52}>starts at page 1</Chip>
    <Chip x={60} y={490} start={0} color={GRN} size={52}>last page fully printed?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 5);
  const t31 = wf(scene, 1, 'thirty one');
  const t33 = wf(scene, 2, 'thirty three'), t36 = wf(scene, 2, 'thirty six');
  const totals = [38, 40, 42, 44, 46, 48, 50];
  const dT = [wf(scene, 2, 'thirty eight'), wf(scene, 2, 'forty', 0, 0, 0), wf(scene, 2, 'forty two'), wf(scene, 2, 'forty four'), wf(scene, 2, 'forty six'), wf(scene, 2, 'forty eight'), wf(scene, 2, 'fifty')];
  const DX = (i: number) => 120 + i * 200;
  const final = at(scene, 5);
  const bk = wf(scene, 6, 'seven pages');
  return (
    <>
      <Win from={0} to={L2}>
        <Chip x={100} y={200} start={wf(scene, 0, 'pages one to')} color={MET} size={56}>1–99: 20</Chip>
        <Chip x={620} y={200} start={wf(scene, 0, 'one hundred to', 0, 0, 0) + 40} color={GRN} size={56}>100–109: 11</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <PageTile x={100} y={200} s="110" w={250} h={150} font={90} start={wf(scene, 1, 'one hundred ten')} lits={[[0, GRN, wf(scene, 1, 'two ones')], [1, VIO, wf(scene, 1, 'two ones')]]} />
        <Label x={380} y={235} center={false} size={56} color={C.ink} start={wf(scene, 1, 'two ones')}>2 ones</Label>
        <PageTile x={760} y={200} s="111" w={250} h={150} font={90} start={wf(scene, 1, 'one hundred eleven', 0, 0, 0) + 0} lits={[[0, GRN, wf(scene, 1, 'costs three')], [1, VIO, wf(scene, 1, 'costs three')], [2, AMB, wf(scene, 1, 'costs three')]]} />
        <Label x={1040} y={235} center={false} size={56} color={C.ink} start={wf(scene, 1, 'three')}>3 ones</Label>
      </Win>
      {/* L3 running count */}
      <Chip x={100} y={190} start={t33 - 40} color={VIO} soft size={52}>110 → 33</Chip>
      <Chip x={560} y={190} start={t36 - 40} color={VIO} soft size={52}>111 → 36</Chip>
      {totals.map((tt, i) => {
        const last = i === 6;
        const showPage = last && f >= final;
        return (
          <div key={i}>
            <Count x={DX(i)} y={330} v="+2" start={dT[i] - 22} color={showPage ? OK : GRN} d={96} />
            <Label x={DX(i) + 48} y={440} start={dT[i]} size={56} color={showPage ? OK : C.ink}>{tt}</Label>
            {last && <Label x={DX(i) + 48} y={250} start={final} size={64} color={OK} weight={900}>118</Label>}
          </div>
        );
      })}
      {/* L4 */}
      <Chip x={120} y={620} start={wf(scene, 3, 'next page')} end={final} color={RED} soft size={56}>next page: +2</Chip>
      <Strike x={110} y={655} w={370} start={wf(scene, 3, 'none left')} end={final} />
      <Confetti x={1400} y={650} start={end} seed={33} />
      <Badge x={1400} y={650} value="118" start={end} />
      <Chime start={end} />
      <Win from={at(scene, 6)} to={INF}>
        <div style={{ position: 'absolute', left: 120, top: 503, width: 1296 * ease(f, bk, 14), height: 18, boxSizing: 'border-box', border: `5px solid ${GRN}`, borderTop: 'none', borderRadius: '0 0 16px 16px' }} />
        <Label x={768} y={540} size={56} color={GRN} start={bk}>7 pages</Label>
        <EqSplit x={120} y={625} size={64} parts={[[T`111 + 7 =`, wf(scene, 6, 'after')], [T`118`, wf(scene, 6, 'one hundred eleven', 2, 6)]]} lastColor={OK} />
      </Win>
      <Gauge max={50} init={0} steps={[[wf(scene, 0, 'twenty ones'), 20], [t31, 31], [t33, 33], [t36, 36], [dT[0], 38], [dT[1], 40], [dT[2], 42], [dT[3], 44], [dT[4], 46], [dT[5], 48], [dT[6], 50]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'find the digit')} end={L2} size={74} weight={900}>Find the digit that runs out first</Label>
      <Chip x={960} y={400} center start={wf(scene, 0, 'running count')} end={L2} color={GRN} size={64}>Keep a running count of it</Chip>
      <Label x={960} y={240} start={wf(scene, 1, 'stop at')} end={L3 + 400} size={74} weight={900} color={GRN}>Stop at the page that uses the last copy</Label>
      <Label x={960} y={370} start={wf(scene, 1, 'the next page')} end={L3 + 400} size={62} weight={800}>The next page can't print</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-which': Which,
  'sol1-under100': Under100,
  'sol1-blocks': Blocks,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the printer with ten full bins and a "?" page. No answer, no choices, no gauge.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which Number', <span key="u" style={{ color: RED }}>Fails?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Printer x={0} y={60} scale={0.74} tagAt={-20} start={-20} />
      <div style={{ position: 'absolute', left: 440, top: 330, width: 210, height: 170, boxSizing: 'border-box', background: '#fff', border: '6px solid #cfd4e2', borderRadius: 26, boxShadow: '0 8px 20px rgba(30,40,80,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: VIO, transform: 'rotate(6deg)' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
