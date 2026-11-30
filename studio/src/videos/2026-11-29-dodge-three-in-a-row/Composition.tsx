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

export const SLUG = '2026-11-29-dodge-three-in-a-row';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const SLATE = '#475569';
const MUTE = '#b8bfcc';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Row: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the tile strip ----------
const TW = 64, TH = 72, TG = 8, STEP = TW + TG;
const tx = (k: number) => (k - 1) * STEP; // local left of tile k (1-based)
const tc = (k: number) => tx(k) + TW / 2; // local centre of tile k
type TS = { k?: 'idle' | 'pick' | 'skip' | 'wall'; ring?: string; lift?: number };

const Tile: React.FC<{ n: number; s: TS }> = ({ n, s }) => {
  const k = s.k ?? 'idle';
  const bg = k === 'pick' ? GRN : k === 'wall' ? SLATE : k === 'skip' ? '#fff' : '#f1f3f5';
  const col = k === 'pick' || k === 'wall' ? '#fff' : k === 'skip' ? MUTE : C.ink;
  return (
    <div style={{ position: 'absolute', left: tx(n), top: 0, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, letterSpacing: -2, background: bg, color: col,
      border: s.ring ? `5px solid ${s.ring}` : k === 'skip' ? `3px dashed ${MUTE}` : '3px solid transparent', boxShadow: s.ring ? `0 0 14px ${s.ring}` : k === 'wall' ? '0 4px 0 #1e293b' : 'none', transform: `translateY(${-(s.lift ?? 0)}px)` }}>
      <span style={{ textDecoration: k === 'skip' ? 'line-through' : 'none', textDecorationThickness: 4 }}>{n}</span>
    </div>
  );
};

/** The 1..n tile strip. Children are drawn in the strip's own scaled coordinates (x = tx(k), y = 0 is the tile top). */
const Strip: React.FC<{ n?: number; cx: number; y: number; scale?: number; dim?: number; start?: number; end?: number; st?: (k: number, f: number) => TS; children?: React.ReactNode }> = ({
  n = 25, cx, y, scale = 1, dim = 1, start = 0, end = INF, st = () => ({}), children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = n * STEP - TG;
  return (
    <div style={{ position: 'absolute', left: cx - (w * scale) / 2, top: y, width: w, height: TH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
        {Array.from({ length: n }, (_, i) => <Tile key={i} n={i + 1} s={st(i + 1, f)} />)}
      </div>
      {children}
    </div>
  );
};

/** Brace/bracket over tiles a..b (local coords). below = under the strip, else above. */
const Brace: React.FC<{ a: number; b: number; start: number; end?: number; color?: string; label?: string; below?: boolean; dy?: number; lx?: number; ly?: number; grow?: boolean }> = ({
  a, b, start, end = INF, color = VIO, label, below = true, dy = 0, lx, ly, grow = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const left = tx(a), w = tx(b) + TW - tx(a);
  const top = below ? TH + 6 + dy : -26 + dy;
  const bw = grow ? w * ease(f, start, 10) : w;
  return (
    <>
      <div style={{ position: 'absolute', left: left + (w - bw) / 2, top, width: bw, height: 20, boxSizing: 'border-box', opacity: o, border: `5px solid ${color}`, borderTop: below ? 'none' : `5px solid ${color}`, borderBottom: below ? `5px solid ${color}` : 'none', borderRadius: below ? '0 0 12px 12px' : '12px 12px 0 0' }} />
      {label && (
        <div style={{ position: 'absolute', left: lx ?? left + w / 2, top: ly ?? top + 22, transform: lx === undefined ? 'translateX(-50%)' : 'none', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color, opacity: o }}>{label}</div>
      )}
    </>
  );
};

/** Small label at local position (centered on x). */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

/** Light-blue stretch bar under tiles a..b (local). */
const Span: React.FC<{ a: number; b: number; start: number; end?: number; dy?: number }> = ({ a, b, start, end = INF, dy = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: tx(a), top: TH + 8 + dy, width: (tx(b) + TW - tx(a)) * ease(f, start, 10), height: 22, borderRadius: 11, background: '#bfdbfe', border: '3px solid #60a5fa', boxSizing: 'border-box', opacity: 1 - ease(f, end - 7, 7) }} />;
};

// ---------- question card and choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Different whole numbers')} are chosen {mk(m2, 'from 1 to 25')}. What is the {mk(m3, 'fewest')} numbers that must be chosen {mk(m4, 'to be sure')} that three of them are consecutive, like 7, 8, 9?
    </div>
  );
};
const CHOICES = ['13', '16', '17', '18', '19'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- dodger pattern ----------
/** Schedule of the dodger's picks/skips in sol1-dodge: tile -> [frame, state]. */
const dodgeTimes = (s: Scene) => {
  const t: Record<number, [number, 'pick' | 'skip']> = {};
  t[1] = [wf(s, 1, 'one'), 'pick'];
  t[2] = [wf(s, 1, 'two'), 'pick'];
  t[3] = [wf(s, 1, 'skip'), 'skip'];
  t[4] = [wf(s, 2, 'four'), 'pick'];
  t[5] = [wf(s, 2, 'five'), 'pick'];
  t[6] = [wf(s, 2, 'skip'), 'skip'];
  const L4 = at(s, 3);
  for (let k = 7; k <= 21; k++) t[k] = [L4 + 2 + Math.round((k - 7) * 3.6), k % 3 === 0 ? 'skip' : 'pick'];
  t[22] = [wf(s, 3, 'twenty-two'), 'pick'];
  t[23] = [wf(s, 3, 'twenty-three'), 'pick'];
  t[24] = [wf(s, 3, 'skip'), 'skip'];
  t[25] = [wf(s, 4, 'safe'), 'pick'];
  return t;
};
const finalState = (k: number): TS => ({ k: k % 3 === 0 && k <= 24 ? 'skip' : 'pick' });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const draw = wf(scene, 0, 'picks');
  const lifts = [3, 11, 19];
  return (
    <>
      <Strip cx={960} y={380}
        st={(k, f) => {
          const i = lifts.indexOf(k);
          const ring = (k === 1 && f >= wf(scene, 0, 'one')) || (k === 25 && f >= wf(scene, 0, 'twenty-five')) ? VIO : k >= 7 && k <= 9 && f >= wf(scene, 0, 'seven') ? RED : undefined;
          if (i < 0) return { ring };
          const p = Math.min(1, Math.max(0, (f - draw - i * 8) / 22));
          return { lift: 24 * Math.sin(Math.PI * p) };
        }} />
      <Chip x={960} y={230} center start={wf(scene, 0, 'run')} color={VIO} size={64}>a run like 7, 8, 9?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'thirteen'), wf(scene, 3, 'sixteen'), wf(scene, 3, 'seventeen'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'nineteen')];
  const glow = wf(scene, 2, 'seven');
  return (
    <>
      <Strip cx={960} y={120}
        st={(n, ff) => (n >= 7 && n <= 9 && ff >= glow && ff < glow + 60 ? { ring: RED } : {})} />
      <QCard y={215} w={1800} sz={50} m1={wf(scene, 1, 'different')} m2={wf(scene, 1, 'from')} m3={wf(scene, 2, 'fewest')} m4={wf(scene, 2, 'be sure')} />
      <ChoiceRow x={120} y={500} size={54} start={14} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const nx = wf(scene, 0, 'next');
  const gap = wf(scene, 0, 'gap');
  const L2 = at(scene, 1);
  const tile = (bg: string, w: number, dashed = false): React.CSSProperties => ({ width: w, height: TH, boxSizing: 'border-box', borderRadius: 12, background: bg, border: dashed ? `3px dashed ${MUTE}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: MUTE });
  return (
    <>
      <QCard y={125} w={1800} sz={48} />
      <ChoiceRow x={60} y={372} size={48} />
      <Strip cx={960} y={485}>
        <Brace a={7} b={9} start={nx} color={OK} label="run ✓" />
      </Strip>
      <Win from={wf(scene, 0, 'no')} to={INF}>
        <div style={{ position: 'absolute', left: 120, top: 655, display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={tile(GRN, TW)} />
          <div style={tile('#fff', 110, true)}>gap</div>
          <div style={tile(GRN, TW)} />
          <span style={{ marginLeft: 22, fontSize: 48, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>✕ not a run</span>
        </div>
      </Win>
      <Chip x={120} y={750} start={wf(scene, 1, 'sure')} color={VIO} soft size={48}>to be sure = it must happen</Chip>
      <Chip x={1010} y={750} start={wf(scene, 1, 'matter')} end={INF} color={VIO} soft size={48}>whatever gets picked</Chip>
      <div style={{ display: 'none' }}>{gap}{L2}</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1240} sz={48} x={60} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: play the dodger ----------
const Dodge: SceneComponent = ({ scene }) => {
  const tm = dodgeTimes(scene);
  const three = wf(scene, 1, 'three');
  const L6 = at(scene, 5);
  const pairStart = wf(scene, 5, 'count', 0, 3);
  const ptime = (p: number) => pairStart + (p - 1) * 4;
  return (
    <>
      <Chip x={960} y={125} center start={wf(scene, 0, 'three') - 6} color={VIO} soft size={48}>Pick as many as you can: never 3 in a row</Chip>
      <Label x={64} y={215} center={false} start={wf(scene, 0, 'dodger')} size={52} color={VIO} weight={900}>Dodger</Label>
      <Label x={1290} y={215} center={false} start={wf(scene, 5, 'seventeen')} size={52} color={OK} weight={900}>17 picks, no run</Label>
      <Strip cx={960} y={360}
        st={(k, f) => {
          const t = tm[k];
          if (t && f >= t[0]) return { k: t[1] };
          if (k === 3 && f >= three && f < tm[3][0]) return { ring: RED };
          return {};
        }}>
        <Brace a={1} b={3} below={false} color={RED} start={three} end={wf(scene, 1, 'skip')} />
        <Tag x={310} y={-84} center={false} color={RED} start={three} end={wf(scene, 1, 'skip')}>run!</Tag>
        {Array.from({ length: 8 }, (_, i) => i + 1).map((p) => (
          <div key={p}>
            <Brace a={3 * p - 2} b={3 * p - 1} start={ptime(p)} color={VIO} />
            <Tag x={(tc(3 * p - 2) + tc(3 * p - 1)) / 2} y={TH + 28} color={VIO} start={ptime(p)} end={wf(scene, 5, 'plus')}>{p}</Tag>
          </div>
        ))}
      </Strip>
      <Chip x={620} y={218} start={wf(scene, 2, 'two')} end={at(scene, 3)} color={VIO} size={48}>2 in, 1 out</Chip>
      <Chip x={1180} y={430} start={wf(scene, 4, 'twenty-four')} end={L6} color={GRN} soft size={48}>24 skipped, so 25 is safe</Chip>
      <Row x={100} y={560} parts={[[T`8 \text{ pairs} =`, wf(scene, 5, 'eight')], [T`16`, wf(scene, 5, 'sixteen')]]} />
      <Row x={100} y={660} parts={[[T`16 \;+\;`, wf(scene, 5, 'plus')], [T`1`, wf(scene, 5, 'twenty-five')], [T`= 17`, wf(scene, 5, 'seventeen')]]} lastColor={OK} />
      <Chip x={620} y={662} start={wf(scene, 5, 'twenty-five')} color={VIO} soft size={48}>the 1 is tile 25</Chip>
    </>
  );
};

// ---------- solution 1: blocks ----------
const Blocks: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const end = lineEnd(scene, 7);
  const t1 = wf(scene, 1, 'one to three'), t2 = wf(scene, 1, 'four to six'), t8 = wf(scene, 1, 'twenty-two');
  const bt = (b: number) => (b === 1 ? t1 : b === 2 ? t2 : b === 8 ? t8 : Math.round(t2 + ((t8 - t2) * (b - 2)) / 6));
  const run0 = wf(scene, 3, 'take');
  return (
    <>
      <Strip cx={960} y={190} dim={0.6} st={(k, f) => (k >= 10 && k <= 12 && f >= run0 && f < L5 - 4 ? { ...finalState(k), ring: RED } : finalState(k))}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((b) => (
          <div key={b}>
            <Brace a={3 * b - 2} b={3 * b} start={bt(b)} color={VIO} label={b === 1 ? '1–3' : b === 2 ? '4–6' : b === 8 ? '22–24' : undefined} lx={b === 8 ? tx(22) + 2 : undefined} />
            <Tag x={(tc(3 * b - 2) + tc(3 * b)) / 2} y={TH + 76} color={VIO} start={wf(scene, 4, 'two') + b * 3}>≤ 2</Tag>
          </div>
        ))}
        <Brace a={25} b={25} below={false} start={wf(scene, 2, 'alone')} color="#8a91a0" label="25 alone" lx={tx(25) + TW - 190} ly={-82} />
        <Tag x={tc(25) - 6} y={TH + 76} color="#8a91a0" start={wf(scene, 4, 'one')}>≤ 1</Tag>
        <Brace a={10} b={12} below={false} color={RED} start={wf(scene, 3, 'run')} end={L5 - 4} />
        <Tag x={tx(13) + 20} y={-76} center={false} color={RED} start={wf(scene, 3, 'run')} end={L5 - 4}>run!</Tag>
      </Strip>
      <Row x={960} y={370} center parts={[[W('17 picks:'), wf(scene, 0, 'seventeen')], [W('not enough'), wf(scene, 0, 'not')]]} end={L2} />
      <Label x={64} y={300} center={false} start={wf(scene, 0, 'dodger')} end={L2} size={52} color={VIO} weight={900}>Dodger</Label>
      <Chip x={330} y={292} start={wf(scene, 0, 'eighteen')} end={L2} color={VIO} soft size={52}>18?</Chip>
      <Chip x={100} y={450} start={wf(scene, 2, 'eight')} color={VIO} size={48}>8 blocks</Chip>
      <Row x={100} y={540} parts={[[T`8 \times 2`, wf(scene, 5, 'eight')], [T`\;+\; 1`, wf(scene, 5, 'plus')], [T`= 17`, wf(scene, 5, 'seventeen')]]} />
      <Chip x={720} y={545} start={wf(scene, 5, 'seventeen')} color={OK} size={48}>max</Chip>
      <Row x={100} y={630} parts={[[T`17 \;+\;`, wf(scene, 6, 'seventeen')], [T`1 =`, wf(scene, 6, 'one', 0, 0, 1)], [T`18`, L8 + 3]]} lastColor={OK} />
      <ChoiceRow x={100} y={730} size={48} start={L8} greenAt={end} />
      <Confetti x={1600} y={560} start={end} seed={4} />
      <Badge x={1600} y={560} value="18" start={end} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L3}{L4}{L6}{L7}</div>
    </>
  );
};

// ---------- solution 2: walls ----------
const WA = [3, 6, 10, 13, 17, 20, 23];
const WB = [3, 6, 9, 12, 15, 18, 21, 24];
const stretches = (walls: number[], n = 25) => {
  const out: [number, number][] = [];
  let s = 1;
  for (const w of [...walls, n + 1]) {
    if (w - 1 >= s) out.push([s, w - 1]);
    s = w + 1;
  }
  return out;
};
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const wallT = (i: number) => wf(scene, 2, 'walls', 0, 0, 0) + i * 6;
  const tB = wf(scene, 5, 'eight walls');
  const tFit = wf(scene, 5, 'dodger');
  const t3 = wf(scene, 3, 'three', 0, 0, 0);
  const SA = stretches(WA), SB = stretches(WB);
  const spanA = wf(scene, 2, 'eight');
  const spanB = wf(scene, 5, 'nine');
  const tagT = wf(scene, 3, 'two');
  return (
    <>
      <Chip x={960} y={130} center start={wf(scene, 0, 'look')} end={L3} color={VIO} soft size={52}>Look at the numbers left OUT</Chip>
      <Strip cx={960} y={270}
        st={(k, f) => {
          if (f >= tB) {
            const i = WB.indexOf(k);
            if (i >= 0 && f >= tB + i * 3) return { k: 'wall' };
            if (f >= tFit && i < 0) return { k: 'pick' };
            return {};
          }
          const i = WA.indexOf(k);
          if (i >= 0 && f >= wallT(i)) return { k: 'wall' };
          if (f >= t3 && f < t3 + 80 && k >= 7 && k <= 9) return { k: 'pick', ring: RED };
          return {};
        }}>
        {SA.map(([a, b], i) => <Span key={`a${i}`} a={a} b={b} start={spanA + i * 4} end={tB} />)}
        {SB.map(([a, b], i) => <Span key={`b${i}`} a={a} b={b} start={spanB + i * 3} />)}
        <Brace a={7} b={9} below={false} color={RED} start={t3} end={t3 + 80} />
        <Tag x={tx(10) + 20} y={-70} center={false} color={RED} start={t3} end={t3 + 80}>run!</Tag>
        {SA.map(([a, b], i) => <Tag key={`t${i}`} x={(tc(a) + tc(b)) / 2} y={TH + 34} color={VIO} start={tagT + i * 3} end={L6}>≤ 2</Tag>)}
      </Strip>
      <Row x={100} y={470} parts={[[W('pick'), wf(scene, 1, 'pick')], [T`18`, wf(scene, 1, 'eighteen')]]} end={L3} />
      <Row x={100} y={560} parts={[[T`25 - 18 =`, wf(scene, 1, 'twenty-five')], [T`7`, wf(scene, 1, 'seven')], [W('left out'), wf(scene, 1, 'left')]]} end={L3} />
      <Row x={100} y={470} parts={[[T`7 \text{ walls} \to`, wf(scene, 2, 'walls', 0, 0, 1)], [T`\text{at most } 8 \text{ stretches}`, wf(scene, 2, 'eight')]]} end={L5} />
      <Row x={100} y={470} parts={[[T`8 \times 2 =`, wf(scene, 4, 'eight')], [T`16`, wf(scene, 4, 'sixteen')], [T`<`, wf(scene, 4, 'no')], [rc('18'), wf(scene, 4, 'eighteen')]]} />
      <Label x={1100} y={478} center={false} start={wf(scene, 4, 'room')} color={RED} size={52}>no room</Label>
      <Row x={100} y={580} parts={[[T`17 \to`, wf(scene, 5, 'seventeen')], [T`8 \text{ walls} \to`, wf(scene, 5, 'eight walls')], [T`9 \text{ stretches} \to`, wf(scene, 5, 'nine')], [T`9 \times 2 = 18`, wf(scene, 5, 'room')], [T`\ge 17`, wf(scene, 5, 'the')]]} size={56} />
      <Chip x={100} y={672} start={wf(scene, 5, 'fits')} end={L7} color={OK} size={52}>fits</Chip>
      <Label x={960} y={700} start={wf(scene, 6, 'when')} size={52} color={VIO} weight={900}>When to use it</Label>
      <Chip x={960} y={775} center start={wf(scene, 6, 'when', 0, 0, 1)} color={VIO} soft size={48}>Long range? Count the walls, not every pick</Chip>
      <div style={{ display: 'none' }}>{L4}{L7}</div>
    </>
  );
};

// ---------- traps ----------
type Cell = 'g' | 'i' | 'x' | 'd';
const Mini: React.FC<{ cells: (k: number, f: number) => Cell; extra?: number }> = ({ cells, extra }) => {
  const f = useCurrentFrame();
  const n = extra === undefined ? 25 : 26;
  return (
    <div style={{ display: 'flex', gap: 4, height: 28 }}>
      {Array.from({ length: n }, (_, i) => {
        const c = i === 25 ? 'd' : cells(i + 1, f);
        return <div key={i} style={{ width: 27, height: 28, borderRadius: 6, boxSizing: 'border-box', background: c === 'g' ? GRN : c === 'i' ? '#e2e6ee' : '#fff', border: c === 'x' ? `3px dashed ${MUTE}` : c === 'd' ? `3px dashed ${GRN}` : 'none' }} />;
      })}
    </div>
  );
};
const Rv: React.FC<{ s: number; e?: number; children: React.ReactNode; h?: number; reserve?: boolean }> = ({ s, e = INF, children, h = 62, reserve = false }) => {
  const f = useCurrentFrame();
  if (f >= e) return null;
  if (f < s) return reserve ? <div style={{ height: h }} /> : null;
  return <div style={{ whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, lineHeight: 1.2, height: h, opacity: ease(f, s, 8) * (1 - ease(f, e - 6, 6)), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)` }}>{children}</div>;
};
const Struck: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: 0, top: '52%', width: `${ease(f, s, 12) * 100}%`, height: 8, borderRadius: 4, background: RED }} />
    </span>
  );
};
const TrapCard: React.FC<{ x: number; y: number; s: number; dimAt?: number; head: string; children: React.ReactNode }> = ({ x, y, s, dimAt = INF, head, children }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, padding: '10px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, s, 8) * (1 - 0.6 * ease(f, dimAt, 10)), transform: `translateY(${(1 - ease(f, s, 10)) * 16}px)` }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: RED, lineHeight: 1.15, marginBottom: 6 }}>{head}</div>
      {children}
    </div>
  );
};
const isOdd = (k: number) => k % 2 === 1;
const dodgeCell = (k: number): Cell => (k % 3 === 0 && k <= 24 ? 'i' : 'g');

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      {/* C 17 */}
      <TrapCard x={60} y={125} s={0} dimAt={L(2)} head="Choice C: 17">
        <Rv s={wf(scene, 0, 'most')} h={36} reserve><Mini cells={(k) => dodgeCell(k)} /></Rv>
        <div style={{ height: 8 }} />
        <Rv s={wf(scene, 0, 'seventeen')} h={62}><span style={{ color: OK }}>17</span> = the most with no run</Rv>
        <Rv s={wf(scene, 1, 'be sure')} h={62}>17 → one more to be sure</Rv>
      </TrapCard>
      {/* B 16 */}
      <TrapCard x={980} y={125} s={L(2)} dimAt={L(4)} head="Choice B: 16">
        <Rv s={wf(scene, 2, 'took')} h={36} reserve><Mini cells={(k, f) => (k === 25 ? (f >= wf(scene, 3, 'seventeen') ? 'g' : 'x') : dodgeCell(k))} /></Rv>
        <div style={{ height: 8 }} />
        <Rv s={wf(scene, 2, 'two')} e={L(3)} h={62}>2 from each block → 16</Rv>
        <Rv s={wf(scene, 2, 'forgot')} e={L(3)} h={62}><span style={{ color: RED }}>forgot 25?</span></Rv>
        <Rv s={wf(scene, 3, 'seventeen')} h={62}><span style={{ color: OK }}>17 picks, no run</span></Rv>
        <Rv s={wf(scene, 3, 'sixteen')} h={62}><Struck s={wf(scene, 3, 'be')}>16 is enough?</Struck></Rv>
      </TrapCard>
      {/* A 13 */}
      <TrapCard x={60} y={485} s={L(4)} dimAt={L(6)} head="Choice A: 13">
        <Rv s={wf(scene, 4, 'every')} h={36} reserve><Mini cells={(k) => (isOdd(k) ? 'g' : 'i')} /></Rv>
        <div style={{ height: 8 }} />
        <Rv s={wf(scene, 4, 'every')} e={L(5)} h={62}>every other number</Rv>
        <Rv s={wf(scene, 5, 'no two')} h={62}>no two neighbors</Rv>
        <Rv s={wf(scene, 5, 'thirteen')} h={62}><Struck s={wf(scene, 5, 'can')}>13 = sure?</Struck></Rv>
        <Rv s={wf(scene, 5, 'dodge')} h={62}><span style={{ color: RED }}>13 is not enough</span></Rv>
      </TrapCard>
      {/* E 19 */}
      <TrapCard x={980} y={485} s={L(6)} head="Choice E: 19">
        <Rv s={wf(scene, 6, 'two spots')} h={36} reserve><Mini extra={1} cells={(k) => (k === 25 ? 'g' : dodgeCell(k))} /></Rv>
        <div style={{ height: 8 }} />
        <Rv s={wf(scene, 6, 'eight')} h={70}><Tex tex={T`8 \times 2 + 2 + 1 = 19`} size={56} /></Rv>
        <Rv s={wf(scene, 7, 'nineteen')} h={62}>19 → run ✓</Rv>
        <Rv s={wf(scene, 7, 'eighteen')} h={62}><span style={{ color: OK }}>18</span> → run ✓, fewer</Rv>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Strip n={20} cx={960} y={300} start={wf(scene, 0, 'numbers')} />
    <Label x={960} y={430} start={wf(scene, 0, 'numbers')} size={56}>Numbers 1 to 20</Label>
    <Label x={960} y={520} start={at(scene, 1)} size={56} color={VIO} weight={900}>fewest picks to be sure of 3 consecutive?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Label x={100} y={470} center={false} w={1150} start={0} size={52} weight={800}>Numbers 1 to 20: fewest picks to be sure of 3 consecutive?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const bt = [wf(scene, 0, 'one to three'), 0, 0, 0, 0, wf(scene, 0, 'sixteen')];
  for (let b = 1; b <= 4; b++) bt[b] = Math.round(bt[0] + ((bt[5] - bt[0]) * b) / 5);
  const fillT = (k: number) => L2 + 2 + Math.round(k * 2.2);
  return (
    <>
      <Strip n={20} cx={960} y={250}
        st={(k, f) => {
          if (k >= 19) return f >= wf(scene, 1, k === 19 ? 'nineteen' : 'twenty') ? { k: 'pick' } : {};
          if (f >= fillT(k)) return { k: k % 3 === 0 ? 'skip' : 'pick' };
          return {};
        }}>
        {[1, 2, 3, 4, 5, 6].map((b) => (
          <div key={b}>
            <Brace a={3 * b - 2} b={3 * b} start={bt[b - 1]} color={VIO} label={b === 1 ? '1–3' : b === 6 ? '16–18' : undefined} />
          </div>
        ))}
        {[1, 2, 3, 4, 5, 6].map((b) => <Tag key={`t${b}`} x={(tc(3 * b - 2) + tc(3 * b)) / 2} y={TH + 86} color={VIO} start={wf(scene, 2, 'two') + b * 3}>≤ 2</Tag>)}
        <Tag x={(tc(19) + tc(20)) / 2} y={TH + 86} color={VIO} start={wf(scene, 2, 'two', 0, 0, 1)}>≤ 2</Tag>
      </Strip>
      <Chip x={100} y={490} start={wf(scene, 0, 'six', 0, 0, 0)} end={L3} color={VIO} size={48}>6 blocks</Chip>
      <Chip x={1050} y={490} start={wf(scene, 1, 'only')} end={L3} color={GRN} soft size={48}>2 in a row: safe</Chip>
      <Row x={100} y={570} parts={[[T`6 \times 2`, wf(scene, 2, 'six')], [T`\;+\; 2`, wf(scene, 2, 'plus')], [T`= 14`, wf(scene, 2, 'fourteen')]]} />
      <Chip x={100} y={490} start={wf(scene, 2, 'dodger')} color={OK} size={48}>14 picks, no run</Chip>
      <Row x={100} y={680} parts={[[T`14 \;+\;`, wf(scene, 3, 'fourteen')], [T`1 =`, wf(scene, 3, 'one')], [T`15`, L5 + 3]]} lastColor={OK} />
      <Confetti x={1500} y={690} start={end} seed={9} />
      <Badge x={1500} y={690} value="15" start={end} />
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
      <Label x={960} y={240} start={wf(scene, 0, 'find')} end={L2} size={72} weight={900}>Find the biggest set</Label>
      <Label x={960} y={340} start={wf(scene, 0, 'biggest')} end={L2} size={60} weight={800} color={C.muted}>of picks with NO run</Label>
      <Chip x={960} y={480} center start={wf(scene, 0, 'dodger')} end={L2} color={GRN} size={60}>that is the dodger's best</Chip>
      <Label x={960} y={260} start={wf(scene, 1, 'add')} end={L3 + 400} size={72} weight={900} color={GRN}>Then add one</Label>
      <Chip x={960} y={400} center start={wf(scene, 1, 'dodge')} end={L3 + 400} color={VIO} soft size={60}>No dodge left</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Play dodger with a friend. Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-dodge': Dodge,
  'sol1-blocks': Blocks,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a 5x5 tile grid with scattered picks and the 7-8-9 run. No answer, no choices.
const PICKS = [2, 5, 6, 11, 14, 15, 20, 24];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can You', <span key="u" style={{ color: RED }}>Dodge It?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 112px)', gap: 12 }}>
        {Array.from({ length: 25 }, (_, i) => {
          const n = i + 1;
          const pick = PICKS.includes(n);
          const run = n >= 7 && n <= 9;
          return (
            <div key={n} style={{ width: 112, height: 112, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, background: pick ? GRN : '#f1f3f5', color: pick ? '#fff' : C.ink, border: run ? `8px solid ${RED}` : '4px solid transparent', boxShadow: run ? `0 0 18px ${RED}` : 'none' }}>
              {n}
            </div>
          );
        })}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
