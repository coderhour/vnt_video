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

export const SLUG = '2026-12-01-stacked-store-discounts';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = (WORDS as unknown as Words)[`${s.id}:${i}:segs`] as unknown as number[][];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + segs[segs.length - 1][1] + 3);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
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

const VA = vc('a');
const VB = vc('b');
const VX = vc('x');
const VY = vc('y');
const BARW = 900;

// ---------- price tag (the video's figure) ----------
const Tag: React.FC<{ x: number; y: number; scale?: number; pct: string; start?: number; s1?: number; s2?: number; badge?: number; stickerOpacity?: number }> = ({
  x, y, scale = 1, pct, start = 0, s1 = 0, s2 = 0, badge = 0, stickerOpacity = 1,
}) => {
  const f = useCurrentFrame();
  const sticker = (label: React.ReactNode, top: number, rot: number, at: number) => (
    <div style={{ position: 'absolute', left: 480, top, background: RED, color: '#fff', borderRadius: 22, padding: '6px 30px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, at, 8) * stickerOpacity, transform: `rotate(${rot}deg) scale(${Math.min(1.1, pop(f, at))})`, boxShadow: '0 6px 16px rgba(30,40,80,0.22)' }}>{label}</div>
  );
  const it = { fontStyle: 'italic' as const };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1400, height: 320, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 520, height: 290, boxSizing: 'border-box', borderRadius: 40, background: '#fff', border: '6px solid #cfd4e2', boxShadow: '0 8px 28px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900 }}>
        <div style={{ position: 'absolute', left: 34, top: 30, width: 30, height: 30, borderRadius: '50%', background: C.bg, border: '5px solid #cfd4e2' }} />
        $100
      </div>
      {sticker(<><span style={it}>a</span>% off</>, 10, 6, s1)}
      {sticker(<><span style={it}>b</span>% off</>, 160, -5, s2)}
      <div style={{ position: 'absolute', left: 820, top: 100, background: GRN, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, badge, 8), transform: `scale(${0.85 + 0.15 * ease(f, badge, 12)})`, transformOrigin: '0 50%' }}>= {pct}% off</div>
    </div>
  );
};

// ---------- the price bar: base, grey cut chunks, green leftover ----------
type Cut = { from: number; to: number; at: number; end?: number };
const Bar: React.FC<{ x0: number; y: number; W?: number; H?: number; start: number; cuts?: Cut[]; green?: { to: number; at: number; label?: string }; end?: number }> = ({
  x0, y, W = BARW, H = 100, start, cuts = [], green, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x0, top: y, width: W, height: H, boxSizing: 'border-box', borderRadius: 20, overflow: 'hidden', background: '#d9f3e6', border: '4px solid #9bdcb6', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {cuts.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: W * c.from, top: 0, width: W * (c.to - c.from) * ease(f, c.at, 16), height: H, background: i % 2 ? '#a9b0bf' : '#b9bfcc', borderLeft: f >= c.at ? '4px solid #fff' : 'none', opacity: c.end ? 1 - ease(f, c.end - 8, 8) : 1 }} />
      ))}
      {green && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: W * green.to * ease(f, green.at, 14), height: H, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, overflow: 'hidden', whiteSpace: 'nowrap' }}>
          {ease(f, green.at, 14) > 0.9 ? green.label : ''}
        </div>
      )}
    </div>
  );
};

const Glow: React.FC<{ x: number; y: number; w: number; h: number; start: number; dur?: number }> = ({ x, y, w, h, start, dur = 26 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const p = Math.sin(Math.PI * ((f - start) / dur));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 999, border: `7px solid ${AMB}`, background: 'rgba(245,159,10,0.14)', opacity: p }} />;
};

const BigNum: React.FC<{ x: number; y: number; start: number; value: string; size?: number }> = ({ x, y, start, value, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  const ring = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 50%', fontSize: size, fontWeight: 900, color: OK, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
      {value}
      <div style={{ position: 'absolute', left: -20, top: -6, right: -20, bottom: -6, borderRadius: 30, border: `7px solid ${OK}`, opacity: 1 - ring, transform: `scale(${1 + 0.25 * ring})` }} />
    </div>
  );
};

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m1b?: number; m2?: number; m2b?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m1b = INF, m2 = INF, m2b = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A store takes {mk(m1, <><V>a</V>% off</>)} a price. Then it takes {mk(m1b, <><V>b</V>% off the new price</>)}. Here <V>a</V> and <V>b</V> are {mk(m2, 'whole numbers from 1 to 99')}, and {mk(m2b, <><V>a</V> ≤ <V>b</V></>)}. The two discounts together take {mk(m3, 'exactly 52% off the original price')}. How many pairs (<V>a</V>, <V>b</V>) are possible?
    </div>
  );
};
const CHOICES = ['1', '2', '3', '4', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number line ----------
const NumLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; ends: [number, number]; end?: number; labels?: boolean }> = ({ x0, x1, y, lo, hi, start, ends, end = INF, labels = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {labels && [lo, hi].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, ends[i], 8) }}>{v}</div>
      ))}
    </div>
  );
};

const Dot: React.FC<{ x: number; y: number; start: number; color?: string; r?: number; end?: number }> = ({ x, y, start, color = OK, r = 17, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, transform: `scale(${Math.min(1.15, pop(f, start))})`, boxShadow: '0 4px 12px rgba(33,196,93,0.4)' }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Tag x={300} y={230} pct="52" s1={wf(scene, 0, 'two')} s2={wf(scene, 0, 'discounts')} badge={wf(scene, 0, 'fifty-two')} />
    <Chip x={960} y={640} center start={wf(scene, 0, 'guess')} color={VIO} size={64}>Guess!</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['one', 'two', 'three', 'four', 'six'].map((w) => wf(scene, 4, w));
  return (
    <>
      <Tag x={300 - 240 * k} y={230 - 100 * k} scale={1 - 0.5 * k} pct="52" s1={0} s2={0} badge={0} stickerOpacity={1 - k} />
      <QCard y={300} w={1800} sz={50} m1={wf(scene, 1, 'takes')} m1b={wf(scene, 1, 'then')} m2={wf(scene, 2, 'whole-number')} m2b={wf(scene, 2, 'no')} m3={wf(scene, 3, 'exactly')} />
      <ChoiceRow x={120} y={660} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const c2 = wf(scene, 1, 'second');
  const X0 = 510;
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={450} size={48} />
      <Chip x={100} y={590} start={wf(scene, 0, 'whole-number')} end={L2} color={VIO} soft size={48}><V>a</V>, <V>b</V>: whole numbers, <V>a</V> ≤ <V>b</V></Chip>
      <Chip x={100} y={690} start={wf(scene, 0, 'fifty-two')} end={L2} color={GRN} soft size={48}>together: 52% off</Chip>
      <Chip x={1100} y={590} start={wf(scene, 0, 'two')} end={L2} color={C.ink} soft size={48}>2 discounts</Chip>
      <Label x={X0 - 20} y={618} center={false} start={L2 + 4} size={52} color={C.ink}>$100</Label>
      <Bar x0={X0 + 130} y={600} W={900} H={100} start={L2 + 2} cuts={[{ from: 0.7, to: 1, at: L2 + 20 }, { from: 0.455, to: 0.7, at: c2 }]} green={{ to: 0.455, at: c2 + 18 }} />
      <Label x={X0 + 130 + 0.85 * 900} y={720} start={L2 + 24} size={48} color={RED}><V>a</V>% off</Label>
      <Label x={X0 + 130 + 0.58 * 900} y={720} start={c2 + 6} size={48} color={RED}><V>b</V>% off</Label>
      <Label x={X0 + 130 + 0.58 * 900} y={785} start={wf(scene, 1, 'new')} size={48} color={GRN}>↑ off the new price</Label>
      <Label x={640} y={785} center={false} start={wf(scene, 1, 'not')} size={48} color={MET}>off $100?</Label>
      <Strike x={80} y={758} w={250} start={wf(scene, 1, 'original')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={130} />
    <ChoiceRow x={60} y={640} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: a hundred-dollar price tag ----------
const Setup: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const X0 = 510;
  const t52 = wf(scene, 1, 'fifty-two');
  const t48 = wf(scene, 1, 'forty-eight');
  const c2 = wf(scene, 3, 'second');
  return (
    <>
      <Bar x0={X0} y={205} start={wf(scene, 0, 'price')}
        cuts={[{ from: 0.48, to: 1, at: t52, end: L3 + 4 }, { from: 0.7, to: 1, at: L3 + 4 }, { from: 0.48, to: 0.7, at: c2 }]}
        green={{ to: 0.48, at: t48, label: '$48' }} />
      <Label x={X0} y={138} center={false} start={wf(scene, 0, 'one')} size={52}>$100</Label>
      <Label x={X0 + 0.74 * BARW} y={138} start={t52 + 6} end={L3} size={52} color={RED}>52% off</Label>
      <Label x={X0 + 0.85 * BARW} y={138} start={wf(scene, 2, 'first', 0, 0, 1)} size={48} color={RED}><V>a</V>% off</Label>
      <Label x={X0 + 0.59 * BARW} y={138} start={wf(scene, 3, 'second', 0, 0, 1)} size={48} color={RED}><V>b</V>% off</Label>
      <Label x={X0 + 0.7 * BARW} y={325} start={wf(scene, 2, 'x')} size={48}><V>x</V> dollars left</Label>
      <Label x={X0 + 0.24 * BARW} y={325} start={wf(scene, 3, 'y')} size={48}><V>y</V>% of <V>x</V> is kept</Label>
      <EqSplit x={100} y={430} parts={[[T`100 - 52 =`, t52], [T`48`, t48]]} lastColor={OK} />
      <EqSplit x={100} y={540} parts={[[T`${VX} =`, wf(scene, 2, 'x')], [T`100 -`, wf(scene, 2, 'one')], [VA, wf(scene, 2, 'first', 0, 0, 1)]]} />
      <EqSplit x={100} y={650} parts={[[T`${VY} =`, wf(scene, 3, 'y')], [T`100 -`, wf(scene, 3, 'one', 0, 0, 0)], [VB, wf(scene, 3, 'second', 0, 0, 1)]]} />
      <EqSplit x={1000} y={430} parts={[[T`\dfrac{${VX} \times ${VY}}{100} =`, wf(scene, 4, 'x')], [T`48`, wf(scene, 4, 'forty-eight')]]} lastColor={OK} />
      <EqSplit x={1000} y={650} parts={[[T`${VX} \times ${VY} =`, wf(scene, 4, 'x', 0, 0, 1)]]} />
      <BigNum x={1265} y={640} start={wf(scene, 4, 'four')} value="4800" size={96} />
    </>
  );
};

const Limits: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <EqSplit x={100} y={190} parts={[[T`1 \le ${VA}, ${VB} \le`, wf(scene, 0, 'one')], [T`99`, wf(scene, 0, 'ninety-nine')]]} />
      <EqSplit x={100} y={300} parts={[[T`1 \le ${VX}, ${VY} \le 99`, wf(scene, 0, 'x')]]} />
      <Bar x0={100} y={460} W={600} H={64} start={wf(scene, 1, 'smaller')} cuts={[{ from: 0.85, to: 1, at: wf(scene, 1, 'smaller') + 6 }]} green={{ to: 0.85, at: wf(scene, 1, 'smaller') + 20 }} />
      <Label x={740} y={458} center={false} start={wf(scene, 1, 'leaves')} size={48}><V>x</V> = 100 − <V>a</V></Label>
      <Bar x0={100} y={570} W={600} H={64} start={wf(scene, 1, 'so')} cuts={[{ from: 0.4, to: 1, at: wf(scene, 1, 'so') + 6 }]} green={{ to: 0.4, at: wf(scene, 1, 'so') + 20 }} />
      <Label x={740} y={568} center={false} start={wf(scene, 1, 'so')} size={48}><V>y</V> = 100 − <V>b</V></Label>
      <EqSplit x={100} y={700} parts={[[T`${VA} \le ${VB}`, wf(scene, 1, 'smaller')], [T`\rightarrow ${VX} \ge ${VY}`, wf(scene, 1, 'so')]]} />
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

// ---------- solution 1: factor pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const RYP = (k: number) => 260 + k * 76;
  const Mk: React.FC<{ y: number; at: number }> = ({ y, at: a }) => <Label x={560} y={y + 2} center={false} start={a} size={60} weight={900} color={OK}>✓</Label>;
  const grey = (s: string, y: number, a: number, a2: number) => (
    <EqSplit x={100} y={y} size={64} parts={[[<span key="a" style={{ color: MET }}>{s.split(' ')[0]}</span>, a], [<span key="b" style={{ color: MET }}>{s.split(' ').slice(1).join(' ')}</span>, a2]]} />
  );
  return (
    <>
      <Label x={100} y={180} center={false} start={wf(scene, 0, 'factor')} size={52}>Factor pairs of 4800, <V>y</V> going up</Label>
      <Label x={1000} y={180} center={false} start={wf(scene, 0, 'ninety-nine')} size={52}><V>x</V> ≤ 99 → <V>y</V> near 48</Label>
      <EqSplit x={100} y={RYP(0)} color={RED} parts={[[T`48 \times {}`, wf(scene, 1, 'forty-eight')], [T`100`, wf(scene, 1, 'one')]]} />
      <Label x={560} y={RYP(0) + 6} center={false} start={wf(scene, 1, 'too')} size={48} color={RED}><V>x</V> = 100 &gt; 99</Label>
      <EqSplit x={100} y={RYP(1)} color={OK} parts={[[T`50 \times {}`, wf(scene, 1, 'fifty')], [T`96`, wf(scene, 1, 'ninety-six')]]} />
      <Mk y={RYP(1)} at={wf(scene, 1, 'works')} />
      {grey('51 … 59: no', RYP(2), wf(scene, 2, 'fifty-one'), wf(scene, 2, 'fifty-nine'))}
      <EqSplit x={100} y={RYP(3)} color={OK} parts={[[T`60 \times {}`, wf(scene, 2, 'sixty')], [T`80`, wf(scene, 2, 'eighty')]]} />
      <Mk y={RYP(3)} at={wf(scene, 2, 'works')} />
      <EqSplit x={100} y={RYP(4)} color={OK} parts={[[T`64 \times {}`, wf(scene, 2, 'sixty-four')], [T`75`, wf(scene, 2, 'seventy-five')]]} />
      <Mk y={RYP(4)} at={wf(scene, 2, 'works', 0, 0, 1)} />
      {grey('65 … 69: no', RYP(5), wf(scene, 3, 'sixty-five'), wf(scene, 3, 'sixty-nine'))}
      <EqSplit x={100} y={RYP(6)} parts={[[T`70 \times 70 =`, wf(scene, 3, 'seventy')], [T`4900`, wf(scene, 3, 'four')]]} />
      <Label x={760} y={RYP(6) + 6} center={false} start={wf(scene, 3, 'already')} size={48} color={RED}>4900 &gt; 4800, too much</Label>
    </>
  );
};

// ---------- solution 1: the answer ----------
const Reveal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const three = wf(scene, 2, 'three');
  const pills = ['4% then 50%', '20% then 40%', '25% then 36%'];
  const rows = [T`50 \times 96`, T`60 \times 80`, T`64 \times 75`];
  const ps = [wf(scene, 0, 'four'), wf(scene, 0, 'twenty'), wf(scene, 0, 'twenty-five')];
  return (
    <>
      {rows.map((r, k) => (
        <div key={k}>
          <EqSplit x={150} y={230 + k * 150} color={OK} parts={[[r, 0]]} />
          <Label x={540} y={226 + k * 150} center={false} start={ps[k]} size={64} color={MET}>→</Label>
          <Chip x={640} y={218 + k * 150} start={ps[k]} color={OK} soft size={56}>{pills[k]}</Chip>
          <Glow x={620} y={210 + k * 150} w={500} h={96} start={L2 + k * 22} />
        </div>
      ))}
      <ChoiceRow x={190} y={700} size={60} start={L3} greenAt={three + 4} />
      <Confetti x={1560} y={420} start={three + 4} seed={5} />
      <Badge x={1560} y={420} value="3" start={three + 4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: build from primes ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const X0 = 200, X1 = 1720, LY = 520;
  const px = (v: number) => X0 + ((v - 40) / 40) * (X1 - X0);
  const w49 = wf(scene, 2, 'forty-nine');
  const under = wf(scene, 2, 'under');
  const winR = 80 - 10.5 * ease(f, under, 22);
  const winOn = ease(f, w49, 14);
  const t50 = wf(scene, 3, 'fifty');
  const t60 = wf(scene, 3, 'sixty');
  const t64 = wf(scene, 4, 'sixty-four');
  const other = wf(scene, 4, 'every');
  return (
    <>
      {/* L1: 4800 and the start of a factor tree */}
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 960 - 160, top: 190, width: 320, textAlign: 'center', background: '#fff', border: `6px solid ${C.ink}`, borderRadius: 30, fontSize: 96, fontWeight: 900, padding: '6px 0' }}>4800</div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[640, 960, 1280].map((x, i) => {
            const p = ease(f, wf(scene, 0, 'split') + i * 6, 14);
            return <line key={i} x1={960} y1={320} x2={960 + (x - 960) * p} y2={320 + 150 * p} stroke={MET} strokeWidth={8} strokeLinecap="round" />;
          })}
        </svg>
        {[640, 960, 1280].map((x, i) => (
          <Dot key={i} x={x} y={500} r={46} color={VIO} start={wf(scene, 0, 'split') + 14 + i * 6} />
        ))}
        <Chip x={960} y={600} center start={wf(scene, 0, 'primes')} color={VIO} soft size={60}>primes</Chip>
      </Win>
      {/* L2-L5: the factored row stays on top */}
      <EqSplit x={960} y={190} center size={84} end={L6} parts={[[T`4800 =`, L2], [T`2^6`, wf(scene, 1, 'sixth')], [T`\times 3`, wf(scene, 1, 'three')], [T`\times 5^2`, wf(scene, 1, 'five')]]} />
      <Win from={L3} to={L6}>
        <NumLine x0={X0} x1={X1} y={LY} lo={40} hi={80} start={L3} ends={[L3 + 4, L3 + 4]} labels={false} />
        <div style={{ position: 'absolute', left: px(49), top: LY - 34, width: (px(winR) - px(49)) * winOn, height: 68, borderRadius: 16, background: 'rgba(33,196,93,0.28)', border: `4px solid ${OK}`, boxSizing: 'border-box' }} />
        <Label x={px(49)} y={LY + 36} start={w49} size={50} weight={900} color={OK}>49</Label>
        <Label x={px(70)} y={LY + 36} start={wf(scene, 2, 'seventy')} end={wf(scene, 3, 'sixty-nine')} size={50} weight={900} color={RED}>70</Label>
        <Label x={px(69)} y={LY + 36} start={wf(scene, 3, 'sixty-nine')} size={50} weight={900} color={OK}>69</Label>
        <EqSplit x={660} y={380} center size={72} parts={[[W('smaller ≥ 49'), w49], [W('(bigger ≤ 99)'), wf(scene, 2, 'ninety-nine')]]} />
        <Label x={1580} y={400} start={under} size={52} color={RED}>smaller &lt; 70</Label>
      </Win>
      <Win from={L3 + 4} to={L6}>
        <Dot x={px(50)} y={LY} start={t50} />
        <Dot x={px(60)} y={LY} start={t60} />
        <Dot x={px(64)} y={LY} start={t64} />
        {Array.from({ length: 21 }, (_, k) => 49 + k).filter((v) => ![50, 60, 64].includes(v)).map((v) => (
          <Dot key={v} x={px(v)} y={LY} r={9} color={MET} start={other + (v % 7)} />
        ))}
      </Win>
      <Chip x={100} y={650} start={t50} end={L6} color={OK} soft size={56}><Tex tex={T`50 = 2 \times 25`} size={56} color={OK} /></Chip>
      <Chip x={660} y={650} start={t60} end={L6} color={OK} soft size={56}><Tex tex={T`60 = 4 \times 3 \times 5`} size={56} color={OK} /></Chip>
      <Chip x={1380} y={650} start={t64} end={L6} color={OK} soft size={56}><Tex tex={T`64 = 2^6`} size={56} color={OK} /></Chip>
      <EqSplit x={960} y={762} center size={72} end={L6} parts={[[W('needs a 7 or more,'), wf(scene, 4, 'seven')], [W('or too many 3s'), wf(scene, 4, 'too')]]} />
      {/* L6 */}
      <Card x={300} y={230} w={1320} h={440} start={L6} color={VIO} />
      <Label x={960} y={290} start={L6 + 10} size={64} weight={900}>When to use it</Label>
      <Label x={960} y={420} start={wf(scene, 5, 'big')} size={60} weight={900} color={VIO}>big target,</Label>
      <Label x={960} y={520} start={wf(scene, 5, 'built')} size={60} weight={900} color={VIO}>built from a few small primes</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const n = (c: string) => T`\textcolor{#ef4343}{${c}}`;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('6', wf(scene, 0, 'six'), L3)}
      {hdr('4', wf(scene, 2, 'four'), L4)}
      {hdr('1', wf(scene, 3, 'one'), L5)}
      {hdr('2', wf(scene, 4, 'two'), L6)}
      <Chip x={150} y={185} start={L6} end={L7} color={OK} size={60}>the sneaky pair</Chip>
      <Chip x={150} y={185} start={L7} color={RED} soft size={60}>not a choice</Chip>
      {/* 6: both orders */}
      <Chip x={150} y={310} start={wf(scene, 0, 'four')} end={L3} color={VIO} soft size={56}>4% then 50%</Chip>
      <Chip x={150} y={430} start={wf(scene, 0, 'and')} end={L3} color={VIO} soft size={56}>50% then 4%</Chip>
      <Strike x={140} y={478} w={420} start={wf(scene, 1, 'no')} end={L3} />
      <Label x={640} y={440} center={false} start={wf(scene, 1, 'no')} end={L3} size={52} color={RED}>first ≤ second</Label>
      {/* 4: zero */}
      <Chip x={150} y={310} start={wf(scene, 2, 'zero', 0, 0, 1)} end={L4} color={VIO} soft size={56}><span style={{ color: RED }}>0%</span> then 52%</Chip>
      <Chip x={150} y={430} start={wf(scene, 2, 'but')} end={L4} color={RED} size={52}>not allowed</Chip>
      {/* 1: round only */}
      <Chip x={150} y={430} start={wf(scene, 3, 'round')} end={L5} color={AMB} soft size={52}>round only</Chip>
      <Chip x={150} y={310} start={wf(scene, 3, 'twenty')} end={L5} color={VIO} soft size={56}>20% then 40%</Chip>
      {/* 2: ends in zero */}
      <EqSplit x={150} y={310} end={L6} parts={[[T`5${n('0')} \times 96`, wf(scene, 4, 'fifty')]]} />
      <div style={{ position: 'absolute', inset: 0, opacity: 0.45 }}>
        <EqSplit x={150} y={410} end={L6} parts={[[T`6${n('0')} \times 8${n('0')}`, wf(scene, 4, 'ninety-six', 0, 8)]]} />
      </div>
      <Chip x={150} y={530} start={wf(scene, 4, 'ending')} end={L6} color={AMB} soft size={52}>factor ending in 0</Chip>
      {/* sneaky pair */}
      <EqSplit x={150} y={310} end={L7} color={OK} parts={[[T`64 \times {}`, wf(scene, 5, 'sixty-four')], [T`75`, wf(scene, 5, 'seventy-five')]]} />
      <Chip x={150} y={430} start={wf(scene, 5, 'skip')} end={L7} color={VIO} size={56}>easy to skip!</Chip>
      {/* not a choice */}
      <EqSplit x={150} y={310} parts={[[T`20 + 40 =`, wf(scene, 6, 'twenty')], [T`60`, wf(scene, 6, 'sixty')]]} />
      <Chip x={150} y={430} start={wf(scene, 6, 'not')} color={RED} size={56}>≠ 52</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Tag x={300} y={190} pct="64" s1={0} s2={0} badge={wf(scene, 0, 'sixty-four')} />
    <Label x={960} y={600} start={wf(scene, 0, 'same', 0, 0, 1)} size={52}>Same rules: whole numbers 1 to 99, first ≤ second</Label>
    <Chip x={960} y={720} center start={wf(scene, 1, 'how')} color={GRN} size={60}>How many pairs?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Tag x={60} y={180} scale={0.8} pct="64" s1={0} s2={0} badge={0} />
    <Label x={80} y={520} center={false} w={1150} start={0} size={52}>Same rules: whole numbers 1 to 99, first ≤ second. How many pairs?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const five = wf(scene, 5, 'five');
  const rowsT = [
    [T`40 \times {}`, 'forty', T`90`, 'ninety'],
    [T`45 \times {}`, 'forty-five', T`80`, 'eighty'],
    [T`48 \times {}`, 'forty-eight', T`75`, 'seventy-five'],
    [T`50 \times {}`, 'fifty', T`72`, 'seventy-two'],
  ];
  const RYV = (k: number) => 190 + k * 105;
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={100} y={190} parts={[[T`100 - 64 =`, wf(scene, 0, 'sixty-four')], [T`36`, wf(scene, 0, 'thirty-six')]]} lastColor={OK} />
        <EqSplit x={100} y={310} parts={[[T`${VX} \times ${VY} =`, wf(scene, 0, 'x')], [T`3600`, wf(scene, 0, 'three')]]} lastColor={OK} />
        <NumLine x0={300} x1={1620} y={560} lo={37} hi={60} start={wf(scene, 1, 'thirty-seven') - 8} ends={[wf(scene, 1, 'thirty-seven'), wf(scene, 1, 'sixty')]} />
        <EqSplit x={300} y={690} parts={[[T`60 \times 60 =`, wf(scene, 1, 'times')], [T`3600`, wf(scene, 1, 'three')]]} lastColor={OK} />
      </Win>
      <Win from={L3} to={INF}>
        {rowsT.map((r, k) => (
          <EqSplit key={k} x={160} y={RYV(k)} color={OK} parts={[[r[0], wf(scene, 2, r[1])], [r[2], wf(scene, 2, r[3])]]} />
        ))}
        <EqSplit x={160} y={RYV(4)} color={OK} parts={[[T`60 \times {}`, wf(scene, 2, 'sixty')], [T`60`, wf(scene, 2, 'sixty', 0, 0, 1)]]} />
        <Chip x={560} y={RYV(4) - 6} start={wf(scene, 3, 'forty')} color={OK} soft size={56}>40% then 40%</Chip>
        <Chip x={1130} y={RYV(4) - 6} start={wf(scene, 3, 'allowed')} color={VIO} soft size={52}><V>a</V> = <V>b</V> is OK</Chip>
        {[0, 1, 2, 3, 4].map((k) => (
          <Glow key={k} x={140} y={RYV(k) - 6} w={380} h={88} start={L5 + k * 12} dur={22} />
        ))}
        <Confetti x={1540} y={380} start={five} seed={9} />
        <Badge x={1540} y={380} value="5" start={five} />
      </Win>
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={250} start={wf(scene, 0, 'discounts')} end={L2} size={74} weight={900}>Discounts multiply,</Label>
      <Label x={960} y={350} start={wf(scene, 0, 'they')} end={L2} size={74} weight={900} color={GRN}>they don&apos;t add.</Label>
      <Chip x={960} y={500} center start={wf(scene, 0, 'track')} end={L2} color={VIO} soft size={62}>Track what&apos;s left</Chip>
      <Chip x={290} y={400} center start={wf(scene, 1, 'leftovers')} end={L3 + 400} color={GRN} soft size={56}>leftovers</Chip>
      <Label x={520} y={402} start={wf(scene, 1, 'into')} end={L3 + 400} size={60} color={MET}>→</Label>
      <Chip x={810} y={400} center start={wf(scene, 1, 'product')} end={L3 + 400} color={VIO} soft size={56}>a product</Chip>
      <Label x={1050} y={402} start={wf(scene, 1, 'count')} end={L3 + 400} size={60} color={MET}>→</Label>
      <Chip x={1450} y={400} center start={wf(scene, 1, 'count')} end={L3 + 400} color={OK} soft size={56}>count the factor pairs</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy shopping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-limits': Limits,
  'sol1-pairs': Pairs,
  'sol1-reveal': Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the $100 tag with two stacked stickers. No answer, no pairs, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Sale on', 'a Sale?']}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 0, top: 90, width: 400, height: 250, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: '6px solid #cfd4e2', boxShadow: '0 8px 28px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900 }}>$100</div>
      <div style={{ position: 'absolute', left: 385, top: 30, background: RED, color: '#fff', borderRadius: 22, padding: '4px 26px', fontSize: 62, fontWeight: 900, transform: 'rotate(7deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}><i>a</i>% off</div>
      <div style={{ position: 'absolute', left: 395, top: 150, background: RED, color: '#fff', borderRadius: 22, padding: '4px 26px', fontSize: 62, fontWeight: 900, transform: 'rotate(-5deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}><i>b</i>% off</div>
      <div style={{ position: 'absolute', left: 60, top: 390, background: GRN, color: '#fff', borderRadius: 999, padding: '2px 44px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>= 52% off</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
