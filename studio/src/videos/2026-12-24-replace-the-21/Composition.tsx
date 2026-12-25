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

export const SLUG = '2026-12-24-replace-the-21';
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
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



const XV = vc('x');
const sm = (t: number) => t * t * (3 - 2 * t);
/** Smooth keyframes: [frame, value] pairs, eased between neighbours, held outside. */
const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    if (f < pts[i + 1][0]) return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * sm((f - pts[i][0]) / (pts[i + 1][0] - pts[i][0]));
  }
  return pts[pts.length - 1][1];
};
const Vx: React.FC<{ color?: string }> = ({ color = VIO }) => <span style={{ color, fontStyle: 'italic', fontWeight: 900 }}>x</span>;

// ---------- the question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const CARD: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700, lineHeight: 1.4 };
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m2b?: number; m3?: number }> = ({
  x = 60, y = 150, w, sz, start = -100, m1 = INF, m2 = INF, m2b = INF, m3 = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: x, top: y, width: w, fontSize: sz, ...fadeUp(f, start, 8) }}>
      The list {mk(m1, '1, 4, 7, 12, 21')} has five numbers. {mk(m2, <>The 21 is replaced by a positive whole number <Vx /></>)}, and then {mk(m2b, 'the mean of the new list equals its median')}. What is {mk(m3, <>the sum of all possible values of <Vx /></>)}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; second?: number }> = ({ x = 60, y = 340, w, sz, start = -100, second = -100 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: x, top: y, width: w, fontSize: sz, ...fadeUp(f, start, 8) }}>
      The list is 2, 8, 10, 16, 24. Replace the 24 with <Vx />.
      <span style={{ opacity: ease(f, second, 8) }}> Again, <Vx /> is a positive whole number, and mean equals median. What’s the sum of all possible <Vx />?</span>
    </div>
  );
};
const CH = ['6', '11', '13', '17', '21'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; lit?: number[]; greenAt?: number; end?: number }> = ({ x, y, size, start = -100, lit = [-100, -100, -100, -100, -100], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const on = f >= lit[i];
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lit[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: on ? 1 : 0.4, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number line with dots ----------
type Dot = { v: number; start: number; color?: string; n?: number; label?: boolean };
const NL: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; dots: Dot[]; r?: number; start?: number; zero?: boolean; end?: number; labelsAt?: number[] }> = ({
  x0, x1, y, lo, hi, dots, r = 26, start = 0, zero = true, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 20);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 13, width: 4, height: 26, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {zero && lo <= 0 && hi < 30 && <div style={{ position: 'absolute', left: px(0) - 40, top: y + 22, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: p }}>0</div>}
      {dots.map((d, i) => {
        const s = d.start;
        if (f < s) return null;
        const col = d.color ?? GRN;
        const lab = d.label !== false;
        return (
          <div key={i}>
            {Array.from({ length: d.n ?? 1 }, (_, k) => (
              <div key={k} style={{ position: 'absolute', left: px(d.v) - r, top: y - r - k * (2 * r + 4) + (1 - Math.min(1, pop(f, s + k * 6))) * -90, width: 2 * r, height: 2 * r, borderRadius: '50%', background: col, opacity: ease(f, s + k * 6, 5), boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }} />
            ))}
            {lab && <div style={{ position: 'absolute', left: px(d.v) - 70, top: y + r + 6, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 900, color: col, opacity: ease(f, s, 8) }}>{d.v < 0 ? '−' + Math.abs(d.v) : d.v}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** The purple "x?" tile floating above the line (never on it). */
const XTile: React.FC<{ cx: number; y: number; start?: number; size?: number; end?: number }> = ({ cx, y, start = 0, size = 150, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bob = Math.sin(f / 13) * 9;
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: y + bob, width: size, height: size * 0.78, boxSizing: 'border-box', borderRadius: 24, background: VT, border: `6px dashed ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, opacity: ease(f, start, 10), boxShadow: `0 0 ${10 + 8 * Math.sin(f / 9)}px ${VIO}` }}>
      <span style={{ fontStyle: 'italic' }}>x</span>?
    </div>
  );
};
// ---------- sorted-list tiles ----------
type Tile = { t: string; kind?: 'n' | 'x' | 'q'; start?: number };
const Tiles: React.FC<{ tiles: Tile[]; cx: number; y: number; tw?: number; start?: number; end?: number; glowAt?: number; glowIdx?: number; pos?: number[]; ring?: { idx: number; from: number; to: number; color?: string }; mark?: { idx: number; at: number; text: string; color?: string } }> = ({
  tiles, cx, y, tw = 150, start = 0, end = INF, glowAt = INF, glowIdx = 2, pos, ring, mark,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const gap = 12;
  const th = Math.round(tw * 1.15);
  const total = tiles.length * tw + (tiles.length - 1) * gap;
  const lx = (i: number) => cx - total / 2 + i * (tw + gap);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {tiles.map((t, i) => {
        const s = t.start ?? start;
        if (f < s) return null;
        const k = t.kind ?? 'n';
        const letter = k !== 'n';
        const slot = pos ? pos[i] : i;
        const glow = k === 'q' && f >= glowAt ? 10 + 12 * Math.sin(f / 6) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: lx(slot), top: y, width: tw, height: th, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: tw * 0.6, fontWeight: 900,
            background: letter ? VT : NEU, color: letter ? VIO : C.ink, fontStyle: t.t === 'x' ? 'italic' : 'normal', border: `6px solid ${letter ? VIO : '#cfd4e2'}`, boxShadow: `0 0 ${glow}px ${VIO}`, opacity: ease(f, s, 8), transform: `scale(${0.9 + 0.1 * ease(f, s, 10)})` }}>
            {t.t === 'x' ? <Vx /> : t.t}
          </div>
        );
      })}
      {ring && f >= ring.from && f < ring.to && (
        <div style={{ position: 'absolute', left: lx(ring.idx) - 12, top: y - 12, width: tw + 24, height: th + 24, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${ring.color ?? RED}`, opacity: ease(f, ring.from, 8) * (1 - ease(f, ring.to - 8, 8)) }} />
      )}
      {mark && f >= mark.at && (
        <div style={{ position: 'absolute', left: lx(mark.idx) + tw / 2 - 200, top: y + th + 16, width: 400, textAlign: 'center', fontSize: 52, fontWeight: 900, color: mark.color ?? OK, opacity: ease(f, mark.at, 8) }}>{mark.text}</div>
      )}
    </div>
  );
};
// ---------- the three-pill trio ----------
type PillState = 'act' | 'ok' | 'bad';
const Trio: React.FC<{ cx: number; y: number; labels: string[]; starts: number[]; states?: [number, PillState][][]; size?: number; gap?: number; end?: number; tags?: string[] }> = ({
  cx, y, labels, starts, states = [[], [], []], size = 56, gap = 230, end = INF, tags,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {labels.map((l, i) => {
        if (f < starts[i]) return null;
        let st: PillState | 'idle' = 'idle';
        for (const [t, s] of states[i]) if (f >= t) st = s;
        const filled = st === 'ok' || st === 'bad';
        const bg = st === 'ok' ? OK : st === 'bad' ? RED : '#fff';
        const border = st === 'act' ? AMB : filled ? 'transparent' : '#cfd4e2';
        const lastT = states[i].length ? Math.max(...states[i].filter(([t]) => f >= t).map(([t]) => t), starts[i]) : starts[i];
        const enter = pop(f, starts[i]);
        const bump = lastT > starts[i] ? 1 + 0.08 * Math.sin(Math.min(1, (f - lastT) / 8) * Math.PI) : 1;
        const sc = Math.min(1.1, enter) * bump * (st === 'act' ? 1.08 : 1);
        return (
          <div key={i} style={{ position: 'absolute', left: cx + (i - 1) * gap - 90, top: y, width: 180, height: size * 1.5, boxSizing: 'border-box', borderRadius: 999, background: bg, border: `6px solid ${border}`, color: filled ? '#fff' : C.ink, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: 1 - ease(f, end - 7, 7) }}>
            {l === 'x' ? <Vx color={filled ? '#fff' : VIO} /> : l}
            {tags && (
              <div style={{ position: 'absolute', top: size * 1.5 + 4, left: -100, width: 380, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#5b6580', whiteSpace: 'nowrap', opacity: ease(f, starts[i] + 6, 8) }}>{tags[i].split('x').map((t, k) => (k ? <span key={k}><Vx color="#5b6580" />{t}</span> : t))}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

const Soft: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = (p) => <Chip {...p} soft />;

/** A number-line dot that lifts off the line (and fades) as the x tile takes its place. */
const Lift: React.FC<{ cx: number; y: number; r: number; at: number; label: number; rise?: number }> = ({ cx, y, r, at: t, label, rise = 200 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 20);
  return (
    <>
      <div style={{ position: 'absolute', left: cx - r, top: y - r - rise * p, width: 2 * r, height: 2 * r, borderRadius: '50%', background: p > 0 ? VIO : GRN, opacity: 1 - ease(f, t + 10, 12), boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }} />
      <div style={{ position: 'absolute', left: cx - 70, top: y + r + 6, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GRN, opacity: 1 - ease(f, t, 12) }}>{label}</div>
    </>
  );
};
const listDots = (start: number | number[]): Dot[] => [1, 4, 7, 12].map((v, i) => ({ v, start: typeof start === 'number' ? start : start[i] }));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = wf(scene, 0, 'swap'), m = wf(scene, 0, 'mean'), md = wf(scene, 0, 'median');
  const px = 260 + (21 / 22) * 1400;
  return (
    <>
      {[[m, 660, 'mean'], [md, 1260, 'median']].map(([t, x, w]) => (
        <div key={w as string} style={{ position: 'absolute', left: (x as number) - 170, top: 230, width: 340, textAlign: 'center', opacity: ease(f, t as number, 10), transform: `translateY(${(1 - ease(f, t as number, 12)) * 16}px)` }}>
          <div style={{ display: 'inline-block', background: GRN, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 72, fontWeight: 900 }}>{w as string}</div>
        </div>
      ))}
      <Label x={960} y={235} start={md} size={80}>=</Label>
      <NL x0={260} x1={1660} y={700} lo={0} hi={22} r={30} dots={listDots(-100)} start={-40} zero={false} />
      <Lift cx={px} y={700} r={30} at={sw + 16} label={21} />
      <XTile cx={px} y={440} start={sw + 28} size={170} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const lit = ['six', 'eleven', 'thirteen', 'seventeen', 'twenty-one'].map((w) => wf(scene, 4, w));
  const x0 = lerp(260, 300), x1 = lerp(1660, 1420), y = lerp(700, 215), px = x0 + (21 / 22) * (x1 - x0);
  return (
    <>
      <NL x0={x0} x1={x1} y={y} lo={0} hi={22} r={lerp(30, 24)} dots={listDots(-100)} start={-40} zero={false} />
      <XTile cx={px} y={lerp(440, 90)} size={lerp(170, 120)} start={-40} />
      <QCard y={345} w={1800} sz={52} start={22} m1={wf(scene, 1, 'one')} m2={wf(scene, 2, 'replaced', 0, -20)} m2b={wf(scene, 2, 'mean')} m3={wf(scene, 3, 'sum')} />
      <ChoiceRow x={80} y={650} size={60} start={26} lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={124} />
    <ChoiceRow x={80} y={386} size={48} />
    <Soft x={100} y={505} start={wf(scene, 0, 'mean')} color={GRN} size={48}>Mean = total ÷ how many</Soft>
    <Soft x={100} y={611} start={wf(scene, 0, 'median')} color={GRN} size={48}>Median = middle number, once sorted</Soft>
    <Soft x={100} y={717} start={wf(scene, 1, 'every')} color={VIO} size={48}>Goal: every positive <Vx /> with mean = median → add them</Soft>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={50} y={150} />
    <ChoiceRow x={60} y={620} size={52} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const TRIO_X = 1350;
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L5 = at(scene, 4);
  const sort = w(2, 'sort'), small = w(2, 'small'), big = w(2, 'big'), mid = w(3, 'between');
  const shift = (i: number) => kf(f, [[small, i], [small + 18, i + 1], [big, i + 1], [big + 18, i], [mid, i], [mid + 18, i < 2 ? i : i + 1]]);
  const xPos = kf(f, [[big, 0], [big + 18, 4], [mid, 4], [mid + 18, 2]]);
  const pos = [shift(0), shift(1), shift(2), shift(3), xPos];
  const plan = [<>mean = each middle</>, <>↓ solve for <Vx /></>, <>↓ sort and check it</>];
  const planAt = [w(4, 'mean'), w(4, 'then'), w(4, 'sort')];
  return (
    <>
      <EqSplit x={100} y={140} parts={[[T`1`, w(0, 'one')], [T`+ 4`, w(0, 'four')], [T`+ 7`, w(0, 'seven')], [T`+ 12`, w(0, 'twelve')], [T`= 24`, w(0, 'twenty-four')]]} lastColor={OK} />
      <Chip x={820} y={135} start={w(0, 'without')} end={L5} color={MET} soft size={52}><span style={{ textDecoration: `line-through ${RED} 8px` }}>21</span></Chip>
      <EqSplit x={100} y={222} parts={[[T`\text{total} =`, w(1, 'total')], [T`24 + ${XV}`, w(1, 'twenty-four')]]} />
      <EqSplit x={100} y={318} parts={[[T`\text{mean} = \dfrac{24 + ${XV}}{5}`, w(1, 'mean')]]} />
      <Tiles tiles={[{ t: '1', start: sort + 4 }, { t: '4', start: sort + 8 }, { t: '7', start: sort + 12 }, { t: '12', start: sort + 16 }, { t: 'x', kind: 'x', start: small }]}
        cx={960} y={482} pos={pos} ring={{ idx: 2, from: w(2, 'four'), to: INF, color: AMB }} />
      <Trio cx={960} y={680} gap={420} tags={['x ≤ 4', '4 < x < 7', 'x ≥ 7']} labels={['4', 'x', '7']} starts={[w(2, 'four'), w(3, 'itself'), w(2, 'seven')]} />
      <Win from={L5}>
        <div style={{ ...CARD, left: 1080, top: 160, width: 760, border: `6px solid ${VIO}`, padding: '20px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.45 }}>
          {plan.map((t, i) => <div key={i} style={{ opacity: ease(f, planAt[i], 10), color: i === 0 ? GRN : C.ink }}>{t}</div>)}
        </div>
      </Win>
    </>
  );
};

const PILLS = ['4', 'x', '7'];
const Four: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const neg = w(1, 'negative');
  const dots: Dot[] = [{ v: 1, start: 0 }, { v: 4, start: 0, color: AMB }, { v: 7, start: 0 }, { v: 12, start: 0 }, { v: -4, start: neg, color: VIO }];
  return (
    <>
      <Trio cx={TRIO_X} y={125} labels={PILLS} starts={[0, 0, 0]} states={[[[0, 'act'], [neg, 'bad']], [], []]} />
      <EqSplit x={100} y={230} parts={[[T`\text{mean} =`, w(0, 'mean')], [T`4`, w(0, 'four', 1)]]} />
      <EqSplit x={100} y={320} parts={[[T`\text{total} = 5`, w(0, 'five')], [T`\times 4 =`, w(0, 'times')], [T`20`, w(0, 'twenty')]]} lastColor={OK} />
      <EqSplit x={100} y={430} parts={[[T`24 + ${XV}`, w(1, 'twenty-four')], [T`= 20`, w(1, 'equals')]]} />
      <EqSplit x={100} y={520} parts={[[T`${XV} =`, neg], [rc('-4'), neg]]} />
      <Chip x={420} y={525} start={w(1, 'must')} color={RED} size={48}><Vx color="#fff" /> must be positive</Chip>
      <NL x0={200} x1={1700} y={720} lo={-5} hi={14} dots={dots} />
    </>
  );
};

const XCase: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const dots: Dot[] = [...listDots(0), { v: 6, start: w(1, 'six'), color: VIO }];
  return (
    <>
      <Trio cx={TRIO_X} y={125} labels={PILLS} starts={[0, 0, 0]} states={[[[0, 'bad']], [[0, 'act'], [w(2, 'works'), 'ok']], []]} />
      <EqSplit x={100} y={230} parts={[[T`\text{total} =`, w(0, 'total')], [T`5 ${XV}`, w(0, 'five')]]} />
      <EqSplit x={100} y={320} parts={[[T`24 + ${XV}`, w(1, 'twenty-four')], [T`= 5 ${XV}`, w(1, 'five')]]} />
      <EqSplit x={100} y={410} parts={[[T`24 =`, w(1, 'twenty-four', 1)], [T`4 ${XV}`, w(1, 'four')]]} />
      <EqSplit x={100} y={500} parts={[[T`${XV} =`, w(1, 'x', 4)], [T`6`, w(1, 'six')]]} lastColor={OK} />
      <Tiles tw={110} cx={1380} y={270} tiles={[{ t: '1', start: w(2, 'one') }, { t: '4', start: w(2, 'four') }, { t: '6', kind: 'x', start: w(2, 'six') }, { t: '7', start: w(2, 'seven') }, { t: '12', start: w(2, 'twelve') }]}
        mark={{ idx: 2, at: w(2, 'middle'), text: 'middle ✓' }} />
      <NL x0={300} x1={1600} y={720} lo={0} hi={14} dots={dots} />
    </>
  );
};

const Seven: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const dots: Dot[] = [{ v: 1, start: 0 }, { v: 4, start: 0 }, { v: 7, start: 0, color: AMB }, { v: 12, start: 0 }, { v: 11, start: w(1, 'eleven'), color: VIO }];
  return (
    <>
      <Trio cx={TRIO_X} y={125} labels={PILLS} starts={[0, 0, 0]} states={[[[0, 'bad']], [[0, 'ok']], [[0, 'act'], [w(2, 'works'), 'ok']]]} />
      <EqSplit x={100} y={230} parts={[[T`\text{total} = 5`, w(0, 'five')], [T`\times 7 =`, w(0, 'times')], [T`35`, w(0, 'thirty-five')]]} lastColor={OK} />
      <EqSplit x={100} y={330} parts={[[T`24 + ${XV}`, w(1, 'twenty-four')], [T`= 35`, w(1, 'thirty-five')]]} />
      <EqSplit x={100} y={420} parts={[[T`${XV} =`, w(1, 'x', 1)], [T`11`, w(1, 'eleven')]]} lastColor={OK} />
      <Tiles tw={110} cx={1380} y={270} tiles={[{ t: '1', start: w(2, 'one') }, { t: '4', start: w(2, 'four') }, { t: '7', start: w(2, 'seven') }, { t: '11', kind: 'x', start: w(2, 'eleven') }, { t: '12', start: w(2, 'twelve') }]}
        mark={{ idx: 2, at: w(2, 'middle'), text: 'middle ✓' }} />
      <EqSplit x={1270} y={490} parts={[[T`\dfrac{35}{5} =`, w(2, 'thirty-five')], [T`7`, w(2, 'seven', 2)]]} lastColor={OK} />
      <NL x0={300} x1={1600} y={720} lo={0} hi={14} dots={dots} />
    </>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const s17 = wf(scene, 1, 'seventeen');
  return (
    <>
      <Chip x={430} y={225} center start={wf(scene, 0, 'six')} color={OK} size={70}><Tex tex={T`\textcolor{#ffffff}{x} = 6`} size={70} color="#fff" /></Chip>
      <Label x={660} y={225} start={wf(scene, 0, 'add')} size={90} weight={900}>+</Label>
      <Chip x={920} y={225} center start={wf(scene, 0, 'eleven')} color={OK} size={70}><Tex tex={T`\textcolor{#ffffff}{x} = 11`} size={70} color="#fff" /></Chip>
      <Eq x={1190} y={215} start={s17} tex={T`= 17`} size={110} color={OK} />
      <ChoiceRow x={390} y={450} size={72} start={at(scene, 1)} greenAt={s17} lit={[-1, -1, -1, -1, -1]} />
      <Confetti x={960} y={738} start={s17} seed={7} />
      <Badge x={960} y={738} value="17" start={s17} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the seesaw ----------
const BX0 = 150, BX1 = 1770, BLO = -5, BHI = 14, BY = 520;
const bpx = (v: number) => BX0 + ((v - BLO) / (BHI - BLO)) * (BX1 - BX0);
type Wt = { v: number | ((f: number) => number); stack?: number; start: number; end?: number; color: string; label: string; glowAt?: number; glowTo?: number };
const Bracket: React.FC<{ v0: number; v1: number; y: number; start: number; end?: number; color: string; text: string; dx?: number }> = ({ v0, v1, y, start, end = INF, color, text, dx = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const a = bpx(Math.min(v0, v1)), b = bpx(Math.max(v0, v1));
  const w = (b - a) * p;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: a, top: y - 8, width: w, height: 8, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: a - 3, top: y - 30, width: 8, height: 30, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: a + w - 5, top: y - 30, width: 8, height: 30, borderRadius: 4, background: color, opacity: p > 0.95 ? 1 : 0 }} />
      <div style={{ position: 'absolute', left: (a + b) / 2 - 150 + dx, top: y + 4, width: 300, textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.05, fontSize: 50, fontWeight: 900, color, opacity: ease(f, start + 8, 8) }}>{text}</div>
    </div>
  );
};
const Seesaw: React.FC<{ weights: Wt[]; pivot: (f: number) => number; pivotAt: number; pivotColor?: (f: number) => string; beamAt: number; leftExt?: [number, number]; children?: React.ReactNode }> = ({
  weights, pivot, pivotAt, pivotColor = () => GRN, beamAt, leftExt = [INF, INF], children,
}) => {
  const f = useCurrentFrame();
  const p = pivot(f);
  const pres = (w: Wt) => ease(f, w.start, 14) * (1 - ease(f, w.end ?? INF, 10));
  const val = (w: Wt) => (typeof w.v === 'number' ? w.v : w.v(f));
  const torque = weights.reduce((s, w) => s + pres(w) * (val(w) - p), 0);
  const angle = Math.max(-9, Math.min(9, torque * 0.35)) * ease(f, pivotAt + 2, 10);
  const level = Math.abs(torque) < 1.5;
  const left = kf(f, [[leftExt[0], 0], [leftExt[1], 1]]);
  const lv = -0.4 - 4.6 * left; // left end of the beam, in values
  const beamL = bpx(lv), beamR = bpx(14.4);
  const bp = ease(f, beamAt, 20);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${bpx(p)}px ${BY}px`, transform: `rotate(${angle}deg)`, opacity: bp }}>
        <div style={{ position: 'absolute', left: beamL, top: BY - 7, width: beamR - beamL, height: 14, borderRadius: 7, background: MET }} />
        {Array.from({ length: BHI - BLO + 1 }, (_, k) => {
          const v = BLO + k;
          if (v < Math.ceil(lv) || v > BHI) return null;
          return <div key={k} style={{ position: 'absolute', left: bpx(v) - 2, top: BY + 6, width: 4, height: 16, borderRadius: 2, background: MET }} />;
        })}
        {weights.map((w, i) => {
          if (f < w.start - 1) return null;
          const dropY = (1 - Math.min(1, ease(f, w.start, 16))) * -260;
          const gl = w.glowAt !== undefined && f >= w.glowAt && f < (w.glowTo ?? INF);
          return (
            <div key={i} style={{ position: 'absolute', left: bpx(val(w)) - 40, top: BY - 7 - 80 - (w.stack ?? 0) * 84 + dropY, width: 80, height: 80, borderRadius: '50%', boxSizing: 'border-box', background: w.color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: pres(w) > 0 || f < (w.end ?? INF) ? ease(f, w.start, 6) * (1 - ease(f, w.end ?? INF, 10)) : 0, border: gl ? `6px solid ${AMB}` : 'none', boxShadow: gl ? `0 0 22px ${AMB}` : '0 4px 12px rgba(30,40,80,0.25)' }}>
              {w.label === 'x' ? <Vx color="#fff" /> : w.label}
            </div>
          );
        })}
        {children}
      </div>
      {f >= pivotAt && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g transform={`translate(${bpx(p)} ${BY})`} opacity={ease(f, pivotAt, 8)}>
            <path d="M -30 4 L 30 4 L 150 124 L -150 124 Z" fill={pivotColor(f)} />
            <text x={0} y={level ? 90 : 108} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">{level ? 'mean' : 'middle?'}</text>
          </g>
        </svg>
      )}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L9 = at(scene, 8);
  const s0 = w(0, 'seesaw'), bal = w(0, 'balances');
  const t7 = w(2, 'seven'), drop = w(3, 'eleven'), t5 = w(4, 'itself'), t6 = w(5, 'six'), t4 = w(6, 'four');
  const pivot = (ff: number) => kf(ff, [[s0, 12], [s0 + 35, 2], [s0 + 60, 9], [bal + 6, 6], [t7, 6], [t7 + 24, 7], [t5, 7], [t5 + 30, 5.5], [t6 - 12, 5.5], [t6 + 8, 6], [t4, 6], [t4 + 26, 4]]);
  const xv = (ff: number) => 11 + (pivot(ff) - 11) * sm(Math.max(0, Math.min(1, (ff - t5) / 30)));
  const weights: Wt[] = [
    { v: 1, start: w(0, 'weights'), color: GRN, label: '1' },
    { v: 4, start: w(0, 'weights', 0, 7), color: GRN, label: '4' },
    { v: 7, start: w(0, 'weights', 0, 14), color: GRN, label: '7' },
    { v: 12, start: w(0, 'weights', 0, 21), color: GRN, label: '12' },
    { v: xv, start: drop, end: t4, color: VIO, label: 'x' },
    { v: -4, start: w(7, 'negative'), color: VIO, label: 'x' },
  ];
  const purple = (ff: number) => (ff >= t5 && ff < t4 ? VIO : GRN);
  return (
    <>
      <Chip x={960} y={185} center start={w(1, 'below')} end={L3} color={VIO} soft size={52}>distance below the middle = distance above</Chip>
      <EqSplit x={520} y={190} center size={64} end={L5} color={RED} parts={[[rc('6 + 3'), w(2, 'six')], [rc('= 9'), w(2, 'nine')]]} />
      <EqSplit x={1400} y={190} center size={64} end={L5} parts={[[gc('5 + 4'), w(3, 'four')], [gc('= 9'), w(3, 'four', 0, 14)]]} />
      <Chip x={960} y={290} center start={w(3, 'same')} end={L5 + 40} color={OK} size={56}>Same answer!</Chip>
      <Eq x={960} y={190} center start={w(3, 'eleven')} end={L5 + 40} tex={T`${XV} = 7 + 4 = 11`} size={56} />
      <EqSplit x={960} y={180} center size={64} end={L7 + 50} parts={[[T`${XV} = \dfrac{24}{4}`, w(5, 'twenty-four')], [T`= 6`, t6]]} />
      <EqSplit x={960} y={200} center size={64} end={w(7, 'negative')} parts={[[gc('3 + 8'), w(6, 'eight')], [gc('= 11'), w(6, 'eleven')]]} />
      <Eq x={960} y={200} center start={w(7, 'negative')} end={L9} tex={T`${XV} = 4 - 8 = -4`} size={64} />
      <Chip x={960} y={170} center start={L9} color={VIO} size={52}>When to use it</Chip>
      <Label x={960} y={260} start={w(8, 'distances')} size={50}>the distances to the middle are small and quick to add</Label>
      <Seesaw weights={weights} pivot={pivot} pivotAt={s0 - 4} pivotColor={purple} beamAt={w(0, 'picture')} leftExt={[w(7, 'eight') - 14, w(7, 'eight')]}>
        <Bracket v0={1} v1={7} y={BY + 240} start={w(2, 'six')} end={L5} color={RED} text="6" />
        <Bracket v0={4} v1={7} y={BY + 150} start={w(2, 'three')} end={L5} color={RED} text="3" />
        <Bracket v0={7} v1={12} y={BY + 240} start={w(3, 'five')} end={L5} color={OK} text="5" />
        <Bracket v0={7} v1={11} y={BY + 150} start={w(3, 'four')} end={L5} color={OK} text="4" />
        <Bracket v0={4} v1={7} y={BY + 150} start={w(6, 'three')} end={L9} color={OK} text="3" />
        <Bracket v0={4} v1={12} y={BY + 240} start={w(6, 'eight')} end={L9} color={OK} text="8" />
        <Bracket v0={1} v1={4} y={BY + 150} start={w(7, 'three')} end={L9} color={RED} text="3" />
        <Bracket v0={-4} v1={4} y={BY + 240} start={w(7, 'eight')} end={L9} color={RED} text="8 below" />
        <Chip x={bpx(-4) + 40} y={BY - 190} center start={w(7, 'positive')} end={L9} color={RED} size={48}>not positive</Chip>
      </Seesaw>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; h: number; start: number; head: string; headAt: number }> = ({ x, y, h, start, head, headAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: 30, top: 16, fontSize: 64, fontWeight: 900, color: RED, opacity: ease(f, headAt, 8) }}>{head}</div>
    </div>
  );
};
const RedAt: React.FC<{ tex: string; at: number }> = ({ tex, at: t }) => {
  const f = useCurrentFrame();
  return <Tex tex={f >= t ? rc(tex) : tex} size={60} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4);
  const dim = f >= L2 ? 0.4 : 1;
  return (
    <>
      <div style={{ opacity: dim }}>
        <TCard x={60} y={130} h={250} start={0} head="A · 6" headAt={w(0, 'six')} />
        <TCard x={980} y={130} h={250} start={w(0, 'choice', 1)} head="B · 11" headAt={w(0, 'eleven')} />
        <Label x={90} y={260} center={false} size={50} start={w(0, 'keep')}>only the middle-<Vx /> case</Label>
        <Label x={1010} y={260} center={false} size={50} start={w(0, 'keep')}>only the middle-7 case</Label>
      </div>
      <div style={{ opacity: f >= L4 ? 0.45 : 1 }}>
      <TCard x={60} y={400} h={420} start={L2} head="C · 13" headAt={w(1, 'thirteen')} />
      <EqSplit x={100} y={515} size={60} parts={[[T`6`, w(1, 'six')], [T`+ 11`, w(1, 'eleven')], [<RedAt key="n" tex="- 4" at={w(2, 'negative')} />, w(1, 'minus')], [T`= 13`, w(1, 'four', 1, 10)]]} />
      <Chip x={100} y={635} start={w(2, 'must')} color={RED} size={48}><Vx color="#fff" /> must be positive</Chip>
      </div>
      <TCard x={980} y={400} h={420} start={L4} head="E · 21" headAt={w(3, 'twenty-one')} />
      <EqSplit x={1020} y={504} size={60} parts={[[T`6`, w(3, 'six')], [T`+ 11`, w(3, 'eleven')], [<RedAt key="p" tex="+ 4" at={w(3, 'minus')} />, w(3, 'plus', 1)], [T`= 21`, w(3, 'four', 0, 10)]]} />
      <Chip x={1020} y={625} start={w(3, 'sign')} end={L5} color={RED} size={48}>minus sign lost</Chip>
      <Tiles tw={80} cx={1260} y={608} start={w(4, 'try')} tiles={[{ t: '1' }, { t: '4' }, { t: '4', kind: 'x' }, { t: '7' }, { t: '12' }]}
        mark={{ idx: 2, at: w(4, 'middle'), text: 'middle: 4', color: RED }} />
      <EqSplit x={1530} y={552} size={56} parts={[[T`\dfrac{28}{5}`, w(4, 'twenty-eight')], [T`> 5`, w(4, 'more')]]} />
      <Chip x={1530} y={704} start={w(4, 'no')} color={RED} size={48}>no match</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const dots: Dot[] = [{ v: 2, start: w(0, 'two') }, { v: 8, start: w(0, 'eight') }, { v: 10, start: w(0, 'ten') }, { v: 16, start: w(0, 'sixteen') }];
  const px = 300 + (24 / 25) * 1100, rep = w(0, 'replace');
  const f = useCurrentFrame();
  return (
    <>
      <NL x0={300} x1={1400} y={215} lo={0} hi={25} r={24} dots={dots} zero={false} />
      {f >= w(0, 'twenty-four') && <Lift cx={px} y={215} r={24} at={rep} label={24} rise={60} />}
      <XTile cx={px} y={90} size={120} start={rep + 12} />
      <VCard y={345} w={1800} sz={56} start={10} second={w(0, 'replace')} />
      <Chip x={960} y={680} center start={w(1, 'sum')} color={VIO} size={56}>Sum of all possible <Vx color="#fff" />?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1300} sz={52} y={220} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 5);
  const t27 = w(5, 'twenty-seven');
  const cx = [380, 960, 1540];
  const pillsAt = w(0, 'thirty-six', 0, 8);
  return (
    <>
      <EqSplit x={960} y={160} center size={64} parts={[[T`2`, w(0, 'two')], [T`+ 8`, w(0, 'eight')], [T`+ 10`, w(0, 'ten')], [T`+ 16`, w(0, 'sixteen')], [T`= 36`, w(0, 'thirty-six')]]} lastColor={OK} />
      <Trio cx={960} y={280} gap={580} labels={['8', 'x', '10']} starts={[pillsAt, pillsAt, pillsAt]}
        states={[[[L2, 'act'], [w(1, 'counts'), 'ok']], [[L3, 'act'], [w(2, 'between'), 'ok']], [[L4, 'act'], [w(3, 'works'), 'ok']]]} />
      <EqSplit x={cx[0]} y={385} center size={58} parts={[[T`\text{total} =`, w(1, 'total')], [T`40`, w(1, 'forty')]]} />
      <EqSplit x={cx[0]} y={470} center size={58} parts={[[T`${XV} =`, w(1, 'x')], [T`4`, w(1, 'four')]]} lastColor={OK} />
      <Label x={cx[0]} y={560} start={w(1, 'below')} size={48} color={OK}>positive, below 8 ✓</Label>
      <EqSplit x={cx[1]} y={385} center size={58} parts={[[T`${XV} =`, w(2, 'mean')], [T`\dfrac{36}{4}`, w(2, 'thirty-six')], [T`= 9`, w(2, 'nine')]]} lastColor={OK} />
      <Label x={cx[1]} y={560} start={w(2, 'between')} size={48} color={OK}>between 8 and 10 ✓</Label>
      <EqSplit x={cx[2]} y={385} center size={58} parts={[[T`\text{total} =`, w(3, 'total')], [T`50`, w(3, 'fifty')]]} />
      <EqSplit x={cx[2]} y={470} center size={58} parts={[[T`${XV} =`, w(3, 'x')], [T`14`, w(3, 'fourteen')]]} lastColor={OK} />
      <Label x={cx[2]} y={560} start={w(3, 'above')} size={48} color={OK}>above 10 ✓</Label>
      <Chip x={960} y={640} center start={w(4, 'all')} color={OK} size={60}>All 3 cases work!</Chip>
      <EqSplit x={960} y={735} center size={72} parts={[[T`4`, w(4, 'four')], [T`+ 9`, w(4, 'nine')], [T`+ 14`, w(4, 'fourteen')], [T`= 27`, t27]]} lastColor={OK} />
      <Confetti x={1650} y={760} start={t27} seed={11} />
      <Badge x={1650} y={760} value="27" start={t27} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={220} start={wf(scene, 0, 'one')} end={L2} size={72} weight={900}>One unknown in a list</Label>
      <Label x={960} y={330} start={wf(scene, 0, 'middle')} end={L2} size={60} color={C.muted}>→ the middle can only be a few numbers</Label>
      <Chip x={960} y={480} center start={wf(scene, 0, 'try')} end={L2} color={GRN} size={64}>Try each one</Chip>
      <Chip x={960} y={200} center start={wf(scene, 1, 'solve')} end={L3 + 400} color={GRN} soft size={60}>Solve for <Vx /></Chip>
      <Chip x={960} y={340} center start={wf(scene, 1, 'sort')} end={L3 + 400} color={VIO} soft size={60}>Sort, check the middle</Chip>
      <Chip x={960} y={480} center start={wf(scene, 1, 'keep')} end={L3 + 400} color={OK} size={60}>Keep the positive ones</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy balancing!" />
    </>
  );
};
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-four': Four,
  'sol1-x': XCase,
  'sol1-seven': Seven,
  'sol1-sum': Sum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;


// Thumbnail (`<slug>-thumb`): the 21 is crossed out and a "?" drops onto it. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What Can', <span key="m" style={{ color: VIO }}>It Be?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 520, top: 60, width: 130, height: 150, boxSizing: 'border-box', borderRadius: 26, background: VT, border: `8px dashed ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: 'rotate(8deg)' }}>?</div>
      <div style={{ position: 'absolute', left: 540, top: 212, width: 90, textAlign: 'center', fontSize: 90, lineHeight: 1, fontWeight: 900, color: VIO }}>↓</div>
      {[1, 4, 7, 12, 21].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: i * 132, top: 320, width: 122, height: 150, boxSizing: 'border-box', borderRadius: 22, background: NEU, border: `6px solid ${v === 21 ? RED : '#cfd4e2'}`, color: v === 21 ? MET : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900 }}>{v}</div>
      ))}
      <div style={{ position: 'absolute', left: 528, top: 390, width: 122, height: 12, borderRadius: 6, background: RED, transform: 'rotate(-40deg)' }} />
    </div>
  </ThumbFrame>
);
