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

export const SLUG = '2026-12-24-perimeter-84-square-tile';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

const PillBox: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 30px', fontSize: 50, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
/** A dashed empty answer box that fills with `value` at `fill`. */
const AnsBox: React.FC<{ x: number; y: number; start: number; fill?: number; value: string; w?: number; end?: number }> = ({ x, y, start, fill = INF, value, w = 130, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = f >= fill;
  const p = on ? pop(f, fill) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', borderRadius: 18, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : C.muted}`, background: on ? OK : 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.12, p)})` }}>
      {on ? value : ''}
    </div>
  );
};

const GREY = '#6b7385';
const Suspect: React.FC<{ x: number; y: number; n: string; start: number; end?: number; color?: string; w?: number }> = ({ x, y, n, start, end = INF, color = AMB, w = 240 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), background: '#fff', border: `6px solid ${color}`, borderRadius: 24, padding: '6px 10px', textAlign: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>suspect</div>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05, color }}>{n}</div>
    </div>
  );
};

// ---------- traps ----------
const TW = 880, TH = 285;
const TrapCard: React.FC<{ x: number; y: number; start: number; title: React.ReactNode; children?: React.ReactNode }> = ({ x, y, start, title, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, padding: '12px 28px', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: RED, lineHeight: 1.15 }}>{title}</div>
      {children}
    </div>
  );
};

const GF = 'rgba(12,194,129,0.12)';
const X = vc('x'), Y = vc('y');

// ---------- the figure (schematic, off-scale: no side is labelled, so nothing works as a ruler) ----------
const RW = 700, RH = 400;
/** Plain rectangle. `lit` = frames at which top, right, bottom, left light up; `dot` = [from, to] of a dot walking around; `slide` = the tile goes along the top, then down the right side. */
const RectFig: React.FC<{ cx: number; cy: number; s?: number; rot?: number; lit?: number[]; dot?: [number, number]; slide?: [number, number, number, number] }> = ({
  cx, cy, s = 1, rot = 0, lit = [], dot, slide,
}) => {
  const f = useCurrentFrame();
  const w = RW * s, h = RH * s;
  const bar = (k: number, st: React.CSSProperties) =>
    lit[k] === undefined ? null : <div key={k} style={{ position: 'absolute', background: AMB, borderRadius: 6, opacity: ease(f, lit[k], 6), ...st }} />;
  let dp: [number, number] | null = null;
  if (dot && f >= dot[0] && f <= dot[1] + 8) {
    const p = Math.min(4, ((f - dot[0]) / (dot[1] - dot[0])) * 4);
    const k = Math.min(3, Math.floor(p)), u = p - k;
    const pts: [number, number][] = [[0, 0], [w, 0], [w, h], [0, h], [0, 0]];
    dp = [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u];
  }
  const t = 90;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `rotate(${rot}deg)` }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', border: '6px solid #333333', background: GF, borderRadius: 6 }} />
      {bar(0, { left: 0, top: -3, width: w, height: 12 })}
      {bar(1, { left: w - 9, top: 0, width: 12, height: h })}
      {bar(2, { left: 0, top: h - 9, width: w, height: 12 })}
      {bar(3, { left: -3, top: 0, width: 12, height: h })}
      {slide && f >= slide[0] && (
        <div style={{ position: 'absolute', left: (w - t) * ease(f, slide[0], slide[1] - slide[0]), top: (h - t) * ease(f, slide[2], slide[3] - slide[2]), width: t, height: t, boxSizing: 'border-box', background: GRN, border: '5px solid #333', borderRadius: 4, opacity: ease(f, slide[0], 6) }} />
      )}
      {dp && <div style={{ position: 'absolute', left: dp[0] - 20, top: dp[1] - 20, width: 40, height: 40, borderRadius: '50%', background: RED, boxShadow: '0 3px 10px rgba(0,0,0,0.3)' }} />}
    </div>
  );
};
/** The largest tile, as a separate icon. */
const Tile: React.FC<{ x: number; y: number; start?: number; children: React.ReactNode }> = ({ x, y, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 70, top: y, width: 140, height: 140, boxSizing: 'border-box', background: GRN, border: '5px solid #333', borderRadius: 6, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${start ? Math.min(1.08, pop(f, start)) : 1})` }}>{children}</div>;
};
const PERIM = 'perimeter = 84 cm';

// ---------- question card and the five choice chips ----------
const cardStyle: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700, lineHeight: 1.36 };
const QCard: React.FC<{ x?: number; y?: number; w: number; m?: number[] }> = ({ x = 60, y = 120, w, m }) => {
  const at5 = m ?? [INF, INF, INF, INF, INF];
  const nl = m ? <br /> : ' '; // fixed breaks: lighting a phrase must not re-wrap the card
  return (
  <div style={{ ...cardStyle, left: x, top: y, width: w, fontSize: 48 }}>
    A rectangle with {mk(at5[0], 'whole-number sides')} has{nl}{mk(at5[1], 'perimeter 84 cm')}. The {mk(at5[2], 'largest square tile')}{nl}with a whole-number side that covers it{nl}exactly has {mk(at5[3], 'side 2 cm')}. How many such{nl}rectangles are there, if {mk(at5[4], <>an <V>a</V> by <V>b</V> rectangle{nl}and a <V>b</V> by <V>a</V> rectangle count as the same</>)}?
  </div>
  );
};
const VCard: React.FC<{ start?: number; how?: number; x?: number; w?: number }> = ({ start = 0, how = 0, x = 760, w = 1100 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle, left: x, top: 170, width: w, fontSize: 54, ...(start ? fadeUp(f, start, 8) : {}) }}>
      Whole-number sides, perimeter 210. The largest square tile has side 3. Sideways counts once.
      <div style={{ opacity: how ? ease(f, how, 10) : 1, color: VIO, fontWeight: 900 }}>How many rectangles?</div>
    </div>
  );
};
const CHOICES = ['3', '4', '5', '6', '10'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; pad?: string }> = ({
  x, y, size = 52, pulses = [], greenAt = INF, start = 0, pad = '8px 26px',
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: start ? ease(f, start, 8) : 1 }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: pad, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.08, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- chips "x × y" for every split of `sum` tiles ----------
type TS = { appear?: number; strike?: number; glow?: number };
const Table: React.FC<{ n: number; sum: number; x0: number; y0: number; cw: number; st: (a: number) => TS }> = ({ n, sum, x0, y0, cw, st }) => {
  const f = useCurrentFrame();
  const ch = 100;
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const a = k + 1, s = st(a), ap = s.appear ?? 0;
        if (f < ap) return null;
        const sk = ease(f, s.strike ?? INF, 12), gl = f >= (s.glow ?? INF);
        return (
          <div key={k} style={{ position: 'absolute', left: x0 + (k % 5) * (cw + 12), top: y0 + Math.floor(k / 5) * (ch + 12), width: cw, height: ch, boxSizing: 'border-box', borderRadius: 22, background: gl ? 'rgba(33,196,93,0.16)' : '#fff', border: `${gl || sk > 0 ? 6 : 4}px solid ${gl ? OK : sk > 0 ? RED : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap',
            opacity: ease(f, ap, 6) * (1 - 0.6 * sk), transform: `scale(${Math.min(1, pop(f, ap))})` }}>
            <span style={{ color: VIO }}>{a}</span><span style={{ color: C.muted }}>×</span><span>{sum - a}</span>
            {sk > 0.08 && <div style={{ position: 'absolute', left: 10, top: ch / 2 - 10, width: (cw - 32) * sk, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
    </>
  );
};
const spread = (from: number, to: number, n: number) => (a: number) => Math.round(from + ((to - from) * (a - 1)) / (n - 1));
const KEPT = [1, 2, 4, 5, 8, 10];

// ---------- intro: three shapes with the same perimeter (w + h = 800 px each) ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'how many');
  return (
    <>
      {([[340, 540, 260], [960, 480, 320], [1570, 410, 390]] as const).map(([cx, w, h], i) => {
        const st = i === 1 ? 0 : wf(scene, 0, 'perimeter') + i * 4;
        return (
          <div key={i} style={{ position: 'absolute', left: cx - w / 2, top: 370 - h / 2, width: w, height: h, boxSizing: 'border-box', border: '6px solid #333', background: GF, borderRadius: 6, opacity: st ? ease(f, st, 10) : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: VIO }}>
            <span style={{ opacity: ease(f, q + i * 5, 8) }}>?</span>
          </div>
        );
      })}
      <PillBox x={800} y={660} start={0}>{PERIM}</PillBox>
      <Tile x={1200} y={636} start={wf(scene, 0, 'biggest')}>2 cm</Tile>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rotAt = wf(scene, 4, 'turned sideways');
  const m = [wf(scene, 1, 'whole number'), wf(scene, 1, 'perimeter'), wf(scene, 2, 'largest'), wf(scene, 2, 'has side'), wf(scene, 4, 'a rectangle')];
  return (
    <>
      <RectFig cx={370} cy={400} s={0.47} rot={90 * ease(f, rotAt, 22)} />
      <PillBox x={370} y={596} start={0}>{PERIM}</PillBox>
      <Tile x={370} y={692}>2 cm</Tile>
      <QCard x={760} y={130} w={1100} m={m} />
      <ChoiceRow x={760} y={640} pulses={sq(scene, 5, 'three four five six ten')} />
      <Chip x={370} y={122} center start={rotAt + 24} color={GRN} size={50}>= same</Chip>
    </>
  );
};

// ---------- what is asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a0 = wf(scene, 0, 'going'), a1 = wf(scene, 0, 'twice'), q = (a1 - a0) / 4;
  const len = wf(scene, 1, 'length'), wid = wf(scene, 1, 'width');
  return (
    <>
      <RectFig cx={470} cy={350} s={0.9} lit={[a0 + q, a0 + 2 * q, a0 + 3 * q, a1]} dot={[a0, a1]} slide={[wf(scene, 1, 'square'), len, wid - 14, wid + 16]} />
      <PillBox x={370} y={603} start={0}>{PERIM}</PillBox>
      <Tile x={750} y={572}>2 cm</Tile>
      <ChoiceRow x={60} y={742} />
      <EqSplit x={960} y={140} size={62} parts={[[T`\text{length} + \text{width}`, wf(scene, 0, 'length')], [T`= 84 \div 2`, wf(scene, 0, 'half')]]} />
      <EqSplit x={960} y={240} size={62} parts={[[T`\text{length} + \text{width} = 42`, wf(scene, 0, 'forty two')]]} color={GRN} />
      <Label x={960} y={370} center={false} size={52} start={wf(scene, 1, 'its side')}>The tile covers exactly when its side</Label>
      <Chip x={960} y={455} start={len} color={VIO} soft size={52}>divides the length</Chip>
      <Chip x={960} y={568} start={wid} color={VIO} soft size={52}>divides the width</Chip>
      <EqSplit x={960} y={700} size={62} parts={[[T`\text{GCF}(\text{length}, \text{width}) =`, wf(scene, 2, 'greatest')], [T`2`, wf(scene, 2, 'two')]]} lastColor={GRN} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={125} />
    <ChoiceRow x={60} y={562} />
    <RectFig cx={200} cy={764} s={0.36} />
    <PillBox x={640} y={726} start={0}>{PERIM}</PillBox>
    <Tile x={1010} y={694}>2 cm</Tile>
    <Countdown scene={scene} seconds={5} x={1590} y={460} tick={TICK} />
  </>
);

// ---------- solution 1: measure in tiles ----------
const SolTiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'measure'), sx = wf(scene, 0, 'x tiles'), sy = wf(scene, 0, 'y tiles');
  const LX = 130, TY = 240, t = 80;
  const cells: [number, number][] = [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]];
  return (
    <>
      <RectFig cx={LX + RW / 2} cy={TY + RH / 2} />
      {cells.map(([c, r], k) => (
        <div key={k} style={{ position: 'absolute', left: LX + 6 + c * t, top: TY + 6 + r * t, width: t, height: t, boxSizing: 'border-box', background: GRN, border: '3px solid #333', opacity: ease(f, t0 + k * 4, 6) }} />
      ))}
      <Label x={LX + 330} y={TY + 4} size={64} weight={900} start={t0 + 20}>· · ·</Label>
      <Label x={LX + 46} y={TY + 246} size={52} weight={900} start={t0 + 20}><span style={{ display: 'block', lineHeight: 0.6 }}>·<br />·<br />·</span></Label>
      <Label x={LX + RW / 2} y={TY - 82} size={58} weight={900} start={sy}><V>y</V> tiles</Label>
      <Label x={LX + RW + 24} y={TY + 160} center={false} size={58} weight={900} start={sx}><V>x</V> tiles</Label>
      <Label x={LX + RW + 24} y={TY + 235} center={false} size={48} color={GREY} start={wf(scene, 0, 'short')}>(short)</Label>
      <Tile x={400} y={680} start={wf(scene, 1, 'each tile')}>2 cm</Tile>
      <Label x={490} y={710} center={false} size={52} start={wf(scene, 1, 'two')}>1 tile = 2 cm</Label>
      <EqSplit x={1130} y={150} size={66} parts={[[T`\text{short side} =`, wf(scene, 1, 'real')], [T`2${X}`, wf(scene, 1, 'two x')]]} />
      <EqSplit x={1130} y={250} size={66} parts={[[T`\text{long side} =`, wf(scene, 1, 'and')], [T`2${Y}`, wf(scene, 1, 'two y')]]} />
      <EqSplit x={1130} y={400} size={66} parts={[[T`2${X} + 2${Y} =`, wf(scene, 2, 'those')], [T`42`, wf(scene, 2, 'forty two')]]} />
      <EqSplit x={1130} y={500} size={66} parts={[[T`${X} + ${Y}`, wf(scene, 2, 'x plus')], [T`= 42 \div 2`, wf(scene, 2, 'half')]]} />
      <EqSplit x={1130} y={600} size={72} parts={[[T`${X} + ${Y} = 21`, wf(scene, 2, 'twenty one')]]} />
    </>
  );
};

// ---------- solution 1: the catch, 3 × 18 tiles ----------
const SolCatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = 80, GX = 240, GY = 330;
  const g0 = wf(scene, 1, 'three tiles'), m0 = wf(scene, 1, 'block'), m1 = wf(scene, 1, 'tile with'), six = wf(scene, 1, 'six');
  return (
    <>
      <Label x={330} y={150} center={false} size={60} weight={900} start={wf(scene, 0, 'x and')}><V>x</V> and <V>y</V> share a factor</Label>
      <Label x={990} y={150} center={false} size={60} weight={900} color={RED} start={wf(scene, 0, 'bigger')}>→ a bigger tile fits</Label>
      <Label x={220 - 95} y={GY + 85} size={50} start={g0}>3 tiles</Label>
      <Label x={960} y={GY - 68} size={50} start={wf(scene, 1, 'eighteen')}>18 tiles</Label>
      {f >= g0 && (
        <div style={{ position: 'absolute', left: GX, top: GY, width: 18 * g, height: 3 * g, opacity: ease(f, g0, 10) }}>
          {Array.from({ length: 54 }, (_, k) => (
            <div key={k} style={{ position: 'absolute', left: (k % 18) * g, top: Math.floor(k / 18) * g, width: g, height: g, boxSizing: 'border-box', background: '#c9f1e0', border: '2px solid #333' }} />
          ))}
          {Array.from({ length: 6 }, (_, k) => (
            <div key={k} style={{ position: 'absolute', left: k * 3 * g, top: 0, width: 3 * g, height: 3 * g, boxSizing: 'border-box', background: AMB, border: '6px solid #333', opacity: ease(f, Math.round(m0 + ((m1 - m0) * k) / 5), 10), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: C.ink }}>
              {k === 0 && <span style={{ opacity: ease(f, six, 8), whiteSpace: 'nowrap' }}>side 6</span>}
            </div>
          ))}
        </div>
      )}
      <EqSplit x={960} y={595} center size={62} parts={[[T`3\ \text{tiles} \times 2\ \text{cm} = 6\ \text{cm}`, six]]} />
      <Chip x={70} y={715} start={wf(scene, 2, "two isn't")} color={RED} soft size={52}>2 isn't the largest</Chip>
      <Chip x={700} y={708} start={wf(scene, 2, 'x and')} color={GRN} soft size={58}><span><V>x</V> and <V>y</V> share no factor except 1</span></Chip>
    </>
  );
};

// ---------- solution 1: the list ----------
const SolList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ap = spread(wf(scene, 0, 'one'), wf(scene, 0, 'ten'), 10);
  const st3 = sq(scene, 4, 'three six nine', 'cross out');
  const strikes: Record<number, number> = { 3: st3[0], 6: st3[1], 9: st3[2], 7: wf(scene, 5, 'out seven', 1) };
  const L3 = at(scene, 2), L6 = at(scene, 5), L7 = at(scene, 6);
  const six = wf(scene, 7, 'six');
  const sh = sq(scene, 8, 'one two four five eight ten');
  const t21 = sq(scene, 3, 'twenty three times seven');
  return (
    <>
      <Label x={60} y={125} center={false} size={52} color={GREY} start={0}>in tiles: <V>x</V> × <V>y</V></Label>
      <Table n={10} sum={21} x0={60} y0={205} cw={222} st={(a) => ({ appear: ap(a), strike: strikes[a], glow: KEPT.includes(a) ? six : INF })} />
      <Label x={1270} y={215} center={false} w={600} size={52} start={wf(scene, 1, 'past')} end={L3}>After 10, only repeats turned sideways</Label>
      <Chip x={1270} y={122} start={wf(scene, 1, 'ten rows')} color={GRN} size={54}>10 rows</Chip>
      <Win to={L7}>
        <Card x={60} y={440} w={1800} h={108} start={wf(scene, 2, 'any factor')} color={GRN} />
        <EqSplit x={960} y={456} center size={58} parts={[[<span key="r">A factor <V>x</V> and <V>y</V> share also divides</span>, wf(scene, 2, 'any factor')], [T`${X} + ${Y}`, wf(scene, 2, 'sum')], [T`= 21`, wf(scene, 2, 'twenty one')]]} />
        <EqSplit x={60} y={595} size={66} parts={[[T`21 =`, t21[0]], [T`3`, t21[1]], [T`\times`, t21[2]], [T`7`, t21[3]]]} />
        <Chip x={520} y={590} start={wf(scene, 3, 'too big')} color={RED} soft size={52}>21: too big</Chip>
        <Suspect x={1000} y={565} n="3" start={wf(scene, 3, 'three and')} />
        <Suspect x={1280} y={565} n="7" start={wf(scene, 3, 'and seven', 1)} />
      </Win>
      <Win from={wf(scene, 4, 'if x')} to={L6}>
        <EqSplit x={60} y={768} size={62} parts={[[<span key="a"><V>x</V> is a multiple of 3</span>, wf(scene, 4, 'if x')], [<span key="b">→ so is 21 − <V>x</V></span>, wf(scene, 4, 'so is')]]} />
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={60} y={768} size={62} parts={[[<span key="a"><V>x</V> is a multiple of 7 → so is 21 − <V>x</V></span>, L6]]} />
      </Win>
      {f >= L7 && (
        <>
          <EqSplit x={1270} y={250} size={66} parts={[[T`10`, wf(scene, 6, 'ten')], [T`{}- 4`, wf(scene, 6, 'take')], [T`=`, wf(scene, 6, 'leaves')]]} />
          <AnsBox x={1610} y={250} start={wf(scene, 6, 'leaves')} fill={six} value="6" />
          <ChoiceRow x={60} y={470} size={56} start={L7} greenAt={six + 6} />
        </>
      )}
      <Label x={60} y={625} center={false} size={52} start={wf(scene, 8, 'short')}>short sides, in tiles:</Label>
      {KEPT.map((a, k) => <Chip key={a} x={640 + k * 130} y={612} start={sh[k]} color={OK} size={54}>{a}</Chip>)}
      <Chip x={60} y={735} start={wf(scene, 8, 'real')} color={VIO} soft size={54}>real sides = 2 × tiles</Chip>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: 1 to 20, then pair up ----------
const GC = 108, GS = 118;
const gpos = (n: number): [number, number] => [60 + ((n - 1) % 10) * GS, n <= 10 ? 130 : 305];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ap = spread(wf(scene, 0, 'one'), wf(scene, 0, 'twenty'), 20);
  const m3 = sq(scene, 1, 'three six nine twelve fifteen eighteen', 'multiples of three');
  const m7 = sq(scene, 2, 'seven fourteen', 'multiples of seven');
  const strikes: Record<number, number> = { 7: m7[0], 14: m7[1] };
  m3.forEach((fr, k) => { strikes[3 * (k + 1)] = fr; });
  const goodAt = wf(scene, 3, 'twelve good');
  const p1 = wf(scene, 4, 'five by'), p2 = wf(scene, 4, 'sixteen by'), six = wf(scene, 5, 'six');
  const [x5, y5] = gpos(5), [x16, y16] = gpos(16);
  const mini = (x: number, y: number, w: number, h: number, st: number) => <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: '5px solid #333', background: GF, borderRadius: 4, opacity: ease(f, st, 8) }} />;
  return (
    <>
      {Array.from({ length: 20 }, (_, k) => {
        const n = k + 1, [x, y] = gpos(n);
        if (f < ap(n)) return null;
        const sk = ease(f, strikes[n] ?? INF, 10);
        const gl = strikes[n] === undefined && f >= goodAt;
        const hot = (n === 5 && f >= p1) || (n === 16 && f >= p1);
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: GC, height: GC, boxSizing: 'border-box', borderRadius: 18, background: hot ? 'rgba(245,159,10,0.2)' : gl ? 'rgba(33,196,93,0.18)' : '#fff', border: `${gl || sk > 0 || hot ? 6 : 3}px solid ${hot ? AMB : gl ? OK : sk > 0 ? RED : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: sk > 0 ? RED : C.ink, opacity: ease(f, ap(n), 5) * (1 - 0.5 * sk) }}>
            {n}
            {sk > 0.08 && <div style={{ position: 'absolute', left: 8, top: GC / 2 - 9, width: (GC - 28) * sk, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-12deg)' }} />}
          </div>
        );
      })}
      {f >= p1 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${x5 + GC / 2} ${y5 + GC} C ${x5 + GC / 2} ${y5 + GC + 45}, ${x16 + GC / 2} ${y16 - 45}, ${x16 + GC / 2} ${y16}`} stroke={AMB} strokeWidth={10} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, p1, 18)} />
        </svg>
      )}
      <Label x={60} y={465} center={false} size={52} start={wf(scene, 0, 'x be')} end={at(scene, 1)}><V>x</V> = any number of tiles</Label>
      <Label x={60} y={465} center={false} size={52} start={wf(scene, 1, 'multiples')}>multiples of 3</Label>
      <Chip x={420} y={453} start={wf(scene, 1, 'six gone')} color={RED} size={54}>−6</Chip>
      <Label x={680} y={465} center={false} size={52} start={wf(scene, 2, 'multiples')}>multiples of 7</Label>
      <Chip x={1040} y={453} start={wf(scene, 2, 'two more')} color={RED} size={54}>−2</Chip>
      <EqSplit x={60} y={580} size={66} parts={[[T`20`, wf(scene, 3, 'twenty')], [T`{}- 8`, wf(scene, 3, 'take')], [T`=`, wf(scene, 3, 'leaves')], [T`12`, goodAt]]} lastColor={GRN} />
      <Label x={505} y={592} center={false} size={52} start={wf(scene, 3, 'good')}>good numbers</Label>
      <EqSplit x={60} y={700} size={66} parts={[[T`12 \div 2 =`, wf(scene, 4, 'halve')]]} />
      <AnsBox x={390} y={702} start={wf(scene, 4, 'halve')} fill={six} value="6" />
      <Label x={550} y={712} center={false} size={54} color={OK} weight={900} start={wf(scene, 5, 'rectangles')}>rectangles</Label>
      {mini(1300, 190, 240, 75, p1)}
      <Label x={1420} y={285} size={54} start={p1}>5 × 16</Label>
      <Label x={1615} y={195} size={64} start={p2}>=</Label>
      {mini(1705, 125, 75, 240, p2)}
      <Label x={1742} y={375} size={54} start={p2}>16 × 5</Label>
      <Card x={1290} y={480} w={570} h={262} start={wf(scene, 6, 'pick this')} color={GRN} />
      <Label x={1325} y={500} center={false} size={54} weight={900} color={GRN} start={wf(scene, 6, 'pick this')}>Pick this when</Label>
      <Label x={1325} y={580} center={false} size={52} start={wf(scene, 6, 'total')}>the total is big,</Label>
      <Label x={1325} y={655} center={false} w={510} size={52} start={wf(scene, 6, 'listing')}>listing is too slow</Label>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Cells: React.FC<{ items: number[]; y: number; start: number; red?: number[]; redAt?: number; strike?: boolean }> = ({ items, y, start, red = [], redAt = INF, strike }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 28, top: y, display: 'flex', gap: 6, opacity: ease(f, start, 8) }}>
      {items.map((n) => {
        const on = red.includes(n) && f >= redAt;
        return (
          <div key={n} style={{ position: 'relative', width: 74, height: 78, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${on ? RED : '#cfd4e2'}`, background: on ? 'rgba(239,67,67,0.12)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: on ? RED : C.ink }}>
            {n}{on && strike && <div style={{ position: 'absolute', left: 4, top: 30, width: 56, height: 7, background: RED, transform: 'rotate(-14deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};
const TEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], OUT = [3, 6, 7, 9];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const e = wf(scene, 0, 'choice e'), noChk = wf(scene, 0, 'without');
  const c1 = wf(scene, 2, 'one by twenty'), c4 = wf(scene, 3, 'one divides');
  return (
    <>
      <ChoiceRow x={60} y={124} greenAt={0} size={48} pad="4px 20px" />
      <TrapCard x={60} y={215} start={e} title="E: 10, no factor check">
        <Cells items={TEN} y={90} start={wf(scene, 0, 'counts')} red={OUT} redAt={noChk} />
        <Label x={28} y={192} center={false} size={50} color={RED} start={noChk}>rows 3, 6, 7, 9: a bigger tile fits</Label>
      </TrapCard>
      <TrapCard x={980} y={215} start={L[1]} title="B: 4, counted the wrong rows">
        <Cells items={TEN} y={90} start={L[1] + 8} red={OUT} redAt={wf(scene, 1, 'crossed')} strike />
        <Label x={28} y={192} center={false} size={50} start={wf(scene, 1, 'not the')}>count the kept rows instead</Label>
      </TrapCard>
      <TrapCard x={60} y={525} start={L[2]} title="C: 5, crossed out 1 × 20 too">
        {f >= c1 && (
          <div style={{ position: 'absolute', left: 28, top: 88, border: `5px solid ${f >= c4 ? OK : RED}`, borderRadius: 18, padding: '2px 24px', fontSize: 54, fontWeight: 900 }}>
            1 × 20{f >= c4 && <span style={{ color: OK }}> ✓</span>}
            {f < c4 && <div style={{ position: 'absolute', left: 12, top: 34, width: 180 * ease(f, c1 + 6, 10), height: 9, background: RED, transform: 'rotate(-4deg)' }} />}
          </div>
        )}
        <Label x={28} y={192} center={false} size={50} start={c4}>1 divides every whole number</Label>
      </TrapCard>
      <TrapCard x={980} y={525} start={L[4]} title="A: 3, halved the 6 rows">
        <Cells items={KEPT} y={90} start={wf(scene, 4, 'six rows')} />
        <Label x={28} y={192} center={false} size={50} start={wf(scene, 5, 'each rectangle')}>each one is already there once</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ p?: number; t?: number }> = ({ p = 0, t = 0 }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={52}>Your turn!</Chip>
    <RectFig cx={370} cy={400} s={0.6} />
    <PillBox x={370} y={560} start={p}>perimeter = 210</PillBox>
    <Tile x={370} y={670} start={t}>3</Tile>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarFig p={wf(scene, 0, 'perimeter')} t={wf(scene, 0, 'largest')} />
    <VCard start={wf(scene, 0, 'perimeter')} how={wf(scene, 1, 'how many')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig />
    <VCard x={640} w={700} />
    <Countdown scene={scene} seconds={5} x={1610} y={460} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const ap = spread(wf(scene, 2, 'one'), wf(scene, 2, 'seventeen'), 17);
  const s5 = sq(scene, 2, 'five ten fifteen then seven fourteen', 'cross out');
  const strikes: Record<number, number> = { 5: s5[0], 10: s5[1], 15: s5[2], 7: s5[4], 14: s5[5] };
  const ans = wf(scene, 4, 'twelve'), end = lineEnd(scene, 4);
  const t35 = sq(scene, 1, 'thirty five times seven', undefined);
  return (
    <>
      <EqSplit x={60} y={135} size={66} parts={[[T`210 \div 2 =`, wf(scene, 0, 'half')], [T`105`, wf(scene, 0, 'one hundred')]]} />
      <EqSplit x={60} y={230} size={66} parts={[[T`105 \div 3 =`, wf(scene, 0, 'divide')], [T`35`, wf(scene, 0, 'thirty five')], [<span key="t">tiles</span>, wf(scene, 0, 'tiles')]]} />
      <EqSplit x={60} y={325} size={66} parts={[[T`35 =`, t35[0]], [T`5`, wf(scene, 1, 'five times')], [T`\times`, t35[2]], [T`7`, t35[3]]]} />
      <Suspect x={60} y={430} n="5" start={wf(scene, 1, 'five and')} />
      <Suspect x={340} y={430} n="7" start={wf(scene, 1, 'and seven', 1)} />
      <Label x={800} y={125} center={false} size={52} color={GREY} start={wf(scene, 2, 'in tiles')}>in tiles, short side first</Label>
      <Table n={17} sum={35} x0={800} y0={205} cw={204} st={(a) => ({ appear: ap(a), strike: strikes[a], glow: strikes[a] === undefined ? ans : INF })} />
      <EqSplit x={60} y={690} size={66} parts={[[T`17`, wf(scene, 3, 'seventeen')], [T`{}- 5`, wf(scene, 3, 'take')], [T`=`, wf(scene, 3, 'leaves')]]} />
      <AnsBox x={385} y={692} start={wf(scene, 3, 'leaves')} fill={ans} value="12" />
      <Label x={540} y={702} center={false} size={54} color={OK} weight={900} start={wf(scene, 4, 'rectangles')}>rectangles</Label>
      <Confetti x={425} y={730} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const a = wf(scene, 0, 'count both'), b = wf(scene, 1, 'if two');
  return (
    <>
      <Card x={160} y={150} w={1600} h={260} start={a} end={L3} color={GRN} />
      <Label x={960} y={180} size={62} weight={900} start={a} end={L3}>Count both sides in largest tiles</Label>
      <Label x={960} y={290} size={62} weight={900} start={wf(scene, 0, 'share no')} end={L3}>The two counts share no factor except 1</Label>
      <Card x={160} y={470} w={1600} h={260} start={b} end={L3} color={VIO} />
      <Label x={960} y={500} size={62} weight={900} start={b} end={L3}>Two numbers share a factor</Label>
      <Label x={960} y={610} size={62} weight={900} start={wf(scene, 1, 'divides')} end={L3}>→ it divides their sum too</Label>
      <SignOff start={L3} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tiles': SolTiles,
  'sol1-catch': SolCatch,
  'sol1-list': SolList,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): three shapes with "?" and the small tile. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Fit?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {([[0, 20, 400, 150], [0, 220, 320, 230], [350, 220, 260, 290]] as const).map(([x, y, w, h], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: '9px solid #333', background: 'rgba(12,194,129,0.14)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: VIO }}>?</div>
      ))}
      <div style={{ position: 'absolute', left: 450, top: 20, width: 150, height: 150, boxSizing: 'border-box', background: GRN, border: '8px solid #333', borderRadius: 8, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>2 cm</div>
    </div>
  </ThumbFrame>
);
