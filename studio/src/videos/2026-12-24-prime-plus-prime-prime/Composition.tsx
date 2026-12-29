import { Fragment } from 'react';
import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-prime-plus-prime-prime';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.primary;
const OK = C.green;
const RED = C.red;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` (exact token of words.json) of line i. Throws when the word isn't there. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (let k = 0; k < ws.length; k++) {
    if (ws[k][0] === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type PartDef = { t: string | React.ReactNode; s: number; c?: string };
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: PartDef[]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p.s));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: size, fontWeight: 800, color: p.c ?? color }}>
          {typeof p.t === 'string' ? <Tex tex={p.t.replace(/^(\+|\\times)/, '{}$1')} size={size} color={p.c ?? color} /> : p.t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const X: React.FC<{ s?: number }> = ({ s = 60 }) => <span style={{ color: RED, fontSize: s, fontWeight: 900 }}>✗</span>;
const OKM: React.FC<{ s?: number }> = ({ s = 60 }) => <span style={{ color: OK, fontSize: s, fontWeight: 900 }}>✓</span>;
/** A red ✗ at a point (top-left of the glyph). */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; s?: number }> = ({ x, y, start, end = INF, s = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, lineHeight: 1 }}><X s={s} /></div>;
};

/** A number tile. `grey` = frame it turns grey (ruled out), `hot` = frame it turns green. */
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; col?: string; size?: number; grey?: number; hot?: number; children: React.ReactNode }> = ({
  x, y, w = 140, h = 100, start, end = INF, col = VIO, size = 56, grey = INF, hot = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= grey;
  const o = f >= hot && !g;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      background: g ? '#eceef3' : o ? '#e6f8ee' : '#fff', color: g ? C.muted : o ? OK : C.ink, border: `5px solid ${g ? C.line : o ? OK : col}`, borderRadius: 22, fontSize: size, fontWeight: 900,
      boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

/** The three primes a < b < c as tiles; `vals` swaps a letter tile for a value tile at its frame. */
type Val = { t: string; s: number; col?: string } | null;
const Abc: React.FC<{ x: number; y: number; s: [number, number, number]; w?: number; h?: number; size?: number; gap?: number; vals?: Val[]; end?: number }> = ({
  x, y, s, w = 150, h = 110, size = 72, gap = 110, vals = [], end = INF,
}) => (
  <>
    {[0, 1, 2].map((i) => {
      const v = vals[i];
      const px = x + i * (w + gap);
      return (
        <Fragment key={i}>
          <Tile x={px} y={y} w={w} h={h} size={size} start={s[i]} end={v ? v.s : end}>{'abc'[i]}</Tile>
          {v && <Tile x={px} y={y} w={w} h={h} size={size} start={v.s} end={end} col={v.col ?? GRN}>{v.t}</Tile>}
          {i < 2 && <Label x={px + w + gap / 2} y={y + (h - size * 1.2) / 2} start={s[i + 1]} end={end} size={size} weight={900} color={C.muted}>{'<'}</Label>}
        </Fragment>
      );
    })}
  </>
);

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Three prime numbers a\u00a0<\u00a0b\u00a0<\u00a0c satisfy a\u00a0+\u00a0b\u00a0=\u00a0c')} {mk(m2, 'and c\u00a0<\u00a080.')} {mk(m3, 'How many such groups of three primes are there?')}
    </div>
  );
};
const CHOICES = ['6', '7', '8', '9', '10'];
const ANS = 2;
type ChoiceProps = { x: number; y: number; size: number; lit?: number[]; dim?: boolean; glow?: [number, string, number, number][]; tickAt?: number; end?: number };
const ChoiceRow: React.FC<ChoiceProps> = ({ x, y, size, lit = [], dim = false, glow = [], tickAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const l = lit[i] === undefined ? INF : lit[i];
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l) / 26)));
        const on = !dim || f >= l;
        const g = glow.find((q) => q[0] === i && f >= q[2] && f < q[3]);
        const ticked = i === ANS && f >= tickAt;
        const tp = ticked ? pop(f, tickAt) : 1;
        const bg = ticked ? OK : g ? '#fdecec' : C.card;
        const fg = ticked ? '#fff' : g ? RED : C.ink;
        const bd = ticked ? OK : g ? RED : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ background: bg, color: fg, border: `4px solid ${bd}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: on ? 1 : 0.5, transform: `scale(${(1 + 0.12 * p) * (ticked ? tp : 1)})`, whiteSpace: 'nowrap' }}>
            {c}{ticked ? ' ✓' : ''}{g ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (word: string, nth = 0, off = 0) => wd(scene, 0, word, nth, off);
  const q = [w('two'), w('primes'), w('get')];
  return (
    <>
      <Parts x={960} y={170} center size={84} parts={[
        { t: T`\text{prime}`, s: w('add') }, { t: '+', s: w('two') }, { t: T`\text{prime}`, s: w('primes') }, { t: '=', s: w('get') }, { t: T`\text{prime}`, s: w('prime') },
      ]} />
      <Tile x={420} y={400} w={240} h={220} size={140} start={q[0]}>?</Tile>
      <Label x={750} y={430} start={q[1]} size={120} weight={900} color={C.muted}>+</Label>
      <Tile x={840} y={400} w={240} h={220} size={140} start={q[1]}>?</Tile>
      <Label x={1170} y={430} start={q[2]} size={120} weight={900} color={C.muted}>=</Label>
      <Tile x={1260} y={400} w={240} h={220} size={140} start={q[2]}>?</Tile>
      <Label x={960} y={690} start={w('how')} size={84} weight={900} color={GRN}>How often?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const lit = [w(3, 'six'), w(3, 'seven'), w(3, 'eight'), w(3, 'nine'), w(3, 'ten')];
  return (
    <>
      <QCard w={1800} sz={52} m1={w(1, 'three')} m2={w(2, 'the')} m3={w(3, 'how')} />
      <ChoiceRow x={60} y={430} size={58} dim lit={lit} />
      <Abc x={100} y={580} s={[w(1, 'a'), w(1, 'b'), w(1, 'c')]} w={130} gap={90} />
      <Parts x={920} y={595} size={80} parts={[{ t: 'a + b', s: w(2, 'add') }, { t: '= c', s: w(2, 'largest') }]} />
      <Parts x={1440} y={595} size={80} parts={[{ t: 'c <', s: w(2, 'less') }, { t: '80', s: w(2, 'eighty') }]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={410} size={52} />
      <Abc x={1100} y={560} s={[0, 0, 0]} w={130} gap={100} vals={[{ t: '3', s: w(1, 'three'), col: VIO }, { t: '7', s: w(1, 'seven'), col: VIO }, { t: '10', s: w(1, 'ten'), col: RED }]} />
      <Cross x={1665} y={500} start={w(1, "isn't")} s={72} />
      <Win from={0} to={L1}>
        <Parts x={80} y={540} size={64} parts={[{ t: T`\text{prime}`, s: w(0, 'prime') }, { t: T`= \text{exactly 2 factors}`, s: w(0, 'exactly') }]} />
        <Parts x={80} y={650} size={64} parts={[{ t: '1', s: w(0, 'one', 1) }, { t: T`\text{is not prime}`, s: w(0, 'not'), c: RED }, { t: <X s={64} />, s: w(0, 'prime', 1) }]} />
      </Win>
      <Win from={L1} to={INF}>
        <Parts x={80} y={540} size={72} parts={[{ t: '3', s: w(1, 'three', 1) }, { t: '+', s: w(1, 'plus') }, { t: '7', s: w(1, 'seven', 1) }, { t: '= 10', s: w(1, 'ten', 1) }]} />
        <Parts x={80} y={660} size={64} parts={[{ t: '10', s: w(1, 'ten', 2), c: RED }, { t: T`\text{isn't prime}`, s: w(1, "isn't"), c: RED }, { t: <X s={64} />, s: w(1, 'prime') }]} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} />
    <ChoiceRow x={60} y={430} size={52} />
    <Abc x={60} y={580} s={[0, 0, 0]} w={130} gap={90} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- sol1-two ----------
const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const CX = 920;
  const prm = [2, 3, 5, 7, 11, 13, 17, 19];
  return (
    <>
      {/* L0: odd or even primes */}
      <Win from={0} to={L1}>
        <Chip x={680} y={230} center soft color={VIO} start={w(0, 'odd')} end={w(0, 'two')}>odd</Chip>
        <Chip x={1100} y={230} center soft color={OK} start={w(0, 'even')} end={w(0, 'two')}>even</Chip>
        {prm.map((p, k) => (
          <Tile key={p} x={100 + k * 150} y={200} w={130} start={k === 0 ? w(0, 'two') : w(0, 'only') + 4 * k} col={k === 0 ? OK : VIO}>{p}</Tile>
        ))}
        <Chip x={165} y={330} center color={OK} start={w(0, 'even', 1)}>even</Chip>
        <Chip x={730} y={330} center color={VIO} start={w(0, 'prime')}>all the rest: odd</Chip>
      </Win>
      {/* L1-L2: odd + odd = even cannot be the largest prime */}
      <Win from={L1} to={L3}>
        <Chip x={660} y={330} center soft color={VIO} start={w(1, 'odd')}>odd</Chip>
        <Chip x={920} y={330} center soft color={VIO} start={w(1, 'odd')}>odd</Chip>
        <Chip x={1180} y={330} center soft color={OK} start={w(1, 'even', 1)}>even</Chip>
        <Cross x={1285} y={320} start={w(2, "can't")} />
        <Parts x={CX} y={450} center size={80} parts={[
          { t: T`\text{odd}`, s: w(1, 'odd', 1), c: VIO }, { t: '+', s: w(1, 'plus') }, { t: T`\text{odd}`, s: w(1, 'odd', 2), c: VIO }, { t: T`= \text{even}`, s: w(1, 'even'), c: OK },
        ]} />
        <Parts x={CX} y={570} center size={72} parts={[{ t: 'c', s: w(2, 'largest') }, { t: '> 2', s: w(2, 'two') }]} />
        <Parts x={CX} y={680} center size={64} parts={[{ t: T`a, b \text{ both odd}`, s: w(2, "can't"), c: RED }, { t: <X s={64} />, s: w(2, 'that') }]} />
      </Win>
      <Abc x={585} y={200} s={[L1 + 2, L1 + 8, L1 + 14]} vals={[{ t: '2', s: w(3, 'two', 2), col: OK }, null, null]} />
      {/* L3: one of them is 2 */}
      <Win from={L3} to={L4}>
        <Parts x={CX} y={450} center size={72} parts={[{ t: T`\text{one of } a, b \text{ is}`, s: w(3, 'smaller') }, { t: '2', s: w(3, 'two'), c: OK }]} />
        <Label x={CX} y={570} start={w(3, 'smallest')} size={60}>2 is the smallest prime</Label>
        <Parts x={CX} y={680} center size={96} color={OK} parts={[{ t: 'a', s: w(3, 'a') }, { t: '= 2', s: w(3, 'two', 2) }]} />
      </Win>
      {/* L4: twins */}
      <Win from={L4} to={INF}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 920 318 Q 1050 395 1180 318" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, w(4, 'two'), 14)} />
        </svg>
        <Label x={1050} y={370} start={w(4, 'two')} size={56} color={GRN}>+ 2</Label>
        <Parts x={CX} y={450} center size={96} parts={[{ t: 'c', s: w(4, 'c') }, { t: '= b', s: w(4, 'b') }, { t: '+ 2', s: w(4, 'two') }]} />
        <Label x={CX} y={585} start={w(4, 'need')} size={60}>two primes exactly 2 apart</Label>
        <Parts x={400} y={690} size={64} parts={[{ t: '(11, 13)', s: w(4, 'those') }, { t: '(17, 19)', s: w(4, 'called') }]} />
        <Chip x={1000} y={688} color={GRN} start={w(4, 'twin')} size={56}>twin primes</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-list ----------
const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79];
const PN: Record<number, string> = {
  2: 'two', 3: 'three', 5: 'five', 7: 'seven', 11: 'eleven', 13: 'thirteen', 17: 'seventeen', 19: 'nineteen', 23: 'twenty-three', 29: 'twenty-nine', 31: 'thirty-one', 37: 'thirty-seven',
  41: 'forty-one', 43: 'forty-three', 47: 'forty-seven', 53: 'fifty-three', 59: 'fifty-nine', 61: 'sixty-one', 67: 'sixty-seven', 71: 'seventy-one', 73: 'seventy-three', 79: 'seventy-nine',
};
const GX = 90, PITCH = 170, TW = 140, TH = 100, RY = [215, 445, 665];
const cell = (k: number) => {
  const r = k < 8 ? 0 : k < 15 ? 1 : 2;
  const c = k < 8 ? k : k < 15 ? k - 8 : k - 15;
  return { x: GX + c * PITCH, y: RY[r], cx: GX + c * PITCH + TW / 2, line: r };
};
const PAIRS: [number, number, number, boolean][] = [ // smaller prime, larger prime, line the pair is read in, arc below the row
  [3, 5, 3, false], [5, 7, 3, true], [11, 13, 3, false], [17, 19, 4, false], [29, 31, 4, false], [41, 43, 4, false], [59, 61, 5, false], [71, 73, 5, false],
];
const Arc: React.FC<{ x1: number; x2: number; y: number; below: boolean; start: number }> = ({ x1, x2, y, below, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const H = 50 * (below ? 1 : -1);
  return <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + 2 * H} ${x2} ${y}`} fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 12)} />;
};
const Sol1List: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 6);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const lineOf = (k: number) => (k < 8 ? 0 : k < 15 ? 1 : 2);
  const tStart = (k: number) => w(lineOf(k), PN[PR[k]]);
  const pairT = (p: [number, number, number, boolean]) => w(p[2], PN[p[1]]);
  const hot = (prime: number) => Math.min(...PAIRS.filter((p) => p[0] === prime || p[1] === prime).map(pairT), INF);
  const end = lineEnd(scene, 6);
  return (
    <>
      {PR.map((p, k) => {
        const c = cell(k);
        return <Tile key={p} x={c.x} y={c.y} w={TW} h={TH} start={tStart(k)} hot={p === 2 ? w(5, 'two') : hot(p)}>{p}</Tile>;
      })}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {PAIRS.map((p, j) => {
          const a = cell(PR.indexOf(p[0])), b = cell(PR.indexOf(p[1]));
          return <Arc key={j} x1={a.cx} x2={b.cx} y={p[3] ? a.y + TH : a.y} below={p[3]} start={pairT(p)} />;
        })}
      </svg>
      <Label x={1690} y={215} w={360} start={w(0, 'primes')} end={L6} size={52}>primes<br />below 80</Label>
      <Label x={1690} y={345} w={360} start={w(3, 'gap')} end={L6} size={52} color={OK}>gap of 2</Label>
      <Chip x={1690} y={430} center color={OK} start={w(6, 'eight')} size={140}>8</Chip>
      <Label x={1690} y={660} start={w(6, 'groups')} size={72} weight={900} color={OK}>groups</Label>
      <Confetti x={1690} y={500} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const MID = [6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 78];
const NAME: Record<number, string> = { 24: 'twenty-four', 36: 'thirty-six', 48: 'forty-eight', 54: 'fifty-four', 66: 'sixty-six', 78: 'seventy-eight' };
const NEI: Record<number, [number, string]> = { 24: [25, 'twenty-five'], 36: [35, 'thirty-five'], 48: [49, 'forty-nine'], 54: [55, 'fifty-five'], 66: [65, 'sixty-five'], 78: [77, 'seventy-seven'] };
const MX = 60, MP = 152, MW = 140, MH = 90, MY = [190, 420];
const mcell = (k: number) => ({ x: MX + (k < 7 ? k : k - 7) * MP, y: MY[k < 7 ? 0 : 1] });
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const CX = 960;
  const t78 = w(3, 'seventy-eight'), m0 = w(3, 'multiples');
  const RC = 1535;
  return (
    <>
      {/* L0-L2: the middle number */}
      <Win from={0} to={m0}>
        <Tile x={570} y={200} w={160} h={110} size={72} start={6}>?</Tile>
        <Tile x={760} y={200} w={400} h={110} size={60} start={w(0, 'number')} col={GRN}>middle</Tile>
        <Tile x={1190} y={200} w={160} h={110} size={72} start={12}>?</Tile>
      </Win>
      <Win from={0} to={L1}>
        <Parts x={CX} y={350} center size={60} parts={[{ t: T`\text{twins: primes} > 3`, s: w(0, 'bigger') }]} />
      </Win>
      <Win from={L1} to={m0}>
        <Chip x={CX} y={345} center color={OK} soft start={w(1, 'even')}>middle is even</Chip>
      </Win>
      <Win from={L1} to={L2}>
        {[0, 1].map((r) => [0, 1, 2].map((j) => {
          const n = r === 0 ? 7 + j : 11 + j;
          return <Tile key={n} x={r === 0 ? 360 + j * 132 : 1020 + j * 132} y={480} w={120} h={90} start={r === 0 ? w(1, 'any') : w(1, 'numbers')} hot={n % 3 === 0 ? w(1, 'multiple') : INF}>{n}</Tile>;
        }))}
        <Label x={CX} y={610} start={w(1, 'multiple')} size={56}>one of three in a row is a multiple of 3</Label>
      </Win>
      <Win from={L2} to={m0}>
        <Parts x={CX} y={452} center size={60} parts={[{ t: T`\text{twins: primes} > 3`, s: w(2, 'twins') }]} />
        <Chip x={CX} y={550} center color={VIO} soft start={w(2, 'three')}>middle is a multiple of 3</Chip>
        <Parts x={CX} y={670} center size={80} color={GRN} parts={[{ t: T`\text{middle} = \text{multiple of}`, s: w(2, 'multiple') }, { t: '6', s: w(2, 'six') }]} />
      </Win>
      {/* L3-L7: the thirteen middles */}
      {MID.map((m, k) => {
        const c = mcell(k);
        const st = m0 + Math.round((k * (t78 - m0)) / 12);
        const bad = NAME[m] !== undefined;
        return (
          <Fragment key={m}>
            <Tile x={c.x} y={c.y} w={MW} h={MH} start={st} grey={bad ? w(4, NAME[m]) : INF} hot={bad ? INF : w(6, 'work')}>{m}</Tile>
            {bad && <Label x={c.x + MW / 2} y={c.y + MH + 18} start={w(5, NEI[m][1])} size={56} color={RED}>{NEI[m][0]}</Label>}
          </Fragment>
        );
      })}
      <Chip x={RC} y={200} center soft color={GRN} start={w(3, 'thirteen')}>13 middles</Chip>
      <Chip x={RC} y={320} center soft color={RED} start={w(4, 'fail')}>6 fail</Chip>
      <Label x={RC} y={440} start={w(5, 'neighbor')} size={52} color={RED}>a neighbor isn't prime</Label>
      <Parts x={RC} y={540} center size={110} color={OK} parts={[{ t: '7', s: w(6, 'seven') }, { t: '+ 1', s: w(6, 'pair') }, { t: '= 8', s: w(6, 'eight') }]} />
      <Label x={RC} y={690} start={w(6, 'add')} size={48}>7 middles + pair (3, 5)</Label>
      <Label x={570} y={690} start={w(7, 'big')} size={60} color={VIO}>best when the primes get big</Label>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const six = L2 + 26; // the trap for 6 stays up until "that's what you'd get"
  /** A number wrongly let in: the ✗ joins it inside its own tile. */
  const fake = (n: string, start: number, cross: number) => (
    <Tile x={110} y={415} w={250} h={110} size={72} start={start} col={f >= cross ? RED : VIO}>{n}{f >= cross && <span style={{ color: RED, marginLeft: 18 }}>✗</span>}</Tile>
  );
  return (
    <>
      <ChoiceRow x={60} y={150} size={52} glow={[[1, RED, w(0, 'seven'), L1], [0, RED, w(1, 'six'), six], [3, RED, six, L4], [4, RED, w(4, 'ten'), INF]]} />
      {/* 7 */}
      <Win from={0} to={L1}>
        <Parts x={110} y={300} size={64} parts={[{ t: T`\text{leaves out the pair}`, s: w(0, 'misses'), c: RED }, { t: '(3, 5)', s: w(0, 'pair'), c: RED }]} />
        <Parts x={110} y={430} size={96} parts={[{ t: '2', s: w(0, 'two') }, { t: '+ 3', s: w(0, 'three') }, { t: '= 5', s: w(0, 'five') }, { t: <OKM s={96} />, s: w(0, 'all') }]} />
        <Label x={110} y={580} center={false} start={w(0, 'all')} size={60}>2, 3, 5 are all prime</Label>
      </Win>
      {/* 6 */}
      <Win from={L1} to={six}>
        <Parts x={110} y={300} size={64} parts={[{ t: T`\text{leaves out the two largest sums}`, s: w(1, 'leaves'), c: RED }]} />
        <Parts x={110} y={430} size={80} color={C.muted} parts={[{ t: '2 + 59 = 61', s: w(1, 'sixty-one') }]} />
        <Parts x={110} y={560} size={80} color={C.muted} parts={[{ t: '2 + 71 = 73', s: w(1, 'seventy-three') }]} />
      </Win>
      {/* 9 */}
      <Win from={L2} to={L4}>
        <Parts x={110} y={280} size={64} parts={[{ t: T`\text{letting in}`, s: w(2, 'let'), c: RED }]} />
        {fake('77', w(2, 'seventy-seven'), w(3, 'eleven'))}
        <Tile x={400} y={415} w={170} h={110} size={72} start={w(2, 'seventy-nine')}>79</Tile>
      </Win>
      <Win from={L3} to={L4}>
        <Parts x={110} y={560} size={80} parts={[{ t: T`77 = 7 \times 11`, s: w(3, 'seventy-seven') }]} />
        <Label x={110} y={690} center={false} start={w(3, 'it')} size={60} color={RED}>it only looks prime</Label>
      </Win>
      {/* 10 */}
      <Win from={L4} to={INF}>
        <Parts x={110} y={280} size={64} parts={[{ t: T`\text{also letting in}`, s: w(4, 'also'), c: RED }]} />
        {fake('57', w(4, 'fifty-seven'), w(4, 'nineteen'))}
        <Tile x={400} y={415} w={170} h={110} size={72} start={w(4, 'fifty-nine')}>59</Tile>
        <Parts x={110} y={560} size={80} parts={[{ t: '57 =', s: w(4, 'fifty-seven', 1) }, { t: '3', s: w(4, 'three') }, { t: T`\times 19`, s: w(4, 'times') }]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Chip x={960} y={140} center start={6} color={GRN} size={64}>Your turn!</Chip>
      <Parts x={960} y={290} center size={96} parts={[{ t: 'a + b', s: w(0, 'add') }, { t: '= c', s: w(0, 'larger') }]} />
      <Parts x={960} y={430} center size={96} parts={[{ t: '80 <', s: w(1, 'eighty') }, { t: 'c <', s: w(1, 'eighty', 0, 6) }, { t: '120', s: w(1, 'twenty') }]} />
      <Abc x={625} y={590} s={[w(0, 'smaller'), w(0, 'smaller', 0, 8), w(0, 'larger')]} />
      <Label x={960} y={740} start={w(1, 'how')} size={64} weight={900} color={GRN}>How many groups?</Label>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Parts x={60} y={270} size={80} parts={[{ t: 'a + b = c', s: 0 }]} />
    <Parts x={60} y={390} size={80} parts={[{ t: '80 < c < 120', s: 0 }]} />
    <Abc x={60} y={540} s={[0, 0, 0]} w={130} gap={90} />
    <Label x={60} y={700} center={false} start={0} size={60} weight={900} color={GRN}>How many groups?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VM = [84, 90, 96, 102, 108, 114, 120];
const VX = 80, VP = 170, VW = 150, VY = 360;
const vcx = (k: number) => VX + k * VP + VW / 2;
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L5 = at(scene, 5);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const end = lineEnd(scene, 5);
  const tileT = [w(0, 'eighty-four'), w(0, 'ninety'), w(0, 'ninety-six'), w(2, 'two'), w(3, 'eight'), w(4, 'fourteen'), w(4, 'twenty')];
  const failT = w(1, 'fail');
  return (
    <>
      <Parts x={80} y={160} size={80} parts={[{ t: 'a', s: w(0, 'smallest') }, { t: '= 2', s: w(0, 'two') }]} />
      <Chip x={470} y={165} start={w(0, 'twins')} color={GRN} size={56}>twin primes</Chip>
      <Label x={80} y={268} center={false} start={w(0, 'multiples')} size={56}>middles: multiples of 6</Label>
      {VM.map((m, k) => (
        <Tile key={m} x={VX + k * VP} y={VY} w={VW} h={90} size={60} start={tileT[k]}
          grey={k < 3 ? failT : k === 5 ? w(4, 'multiple') : INF} hot={k === 3 ? w(2, 'both') : k === 4 ? w(3, 'both') : INF} col={k === 6 ? RED : VIO}>{m}</Tile>
      ))}
      {/* neighbours */}
      <Label x={vcx(0)} y={VY + 105} start={w(1, 'eighty-five')} size={56} color={RED}>85</Label>
      <Label x={vcx(1)} y={VY + 105} start={w(1, 'ninety-one')} size={56} color={RED}>91</Label>
      <Label x={vcx(2)} y={VY + 105} start={w(1, 'ninety-five')} size={56} color={RED}>95</Label>
      <Label x={vcx(3)} y={VY + 105} start={w(2, 'one', 1)} size={56} color={OK}>101</Label>
      <Label x={vcx(3)} y={VY + 165} start={w(2, 'three')} size={56} color={OK}>103</Label>
      <Label x={vcx(3)} y={VY + 225} start={w(2, 'prime')} size={64} color={OK}>✓</Label>
      <Label x={vcx(4)} y={VY + 105} start={w(3, 'seven')} size={56} color={OK}>107</Label>
      <Label x={vcx(4)} y={VY + 165} start={w(3, 'nine')} size={56} color={OK}>109</Label>
      <Label x={vcx(4)} y={VY + 225} start={w(3, 'prime')} size={64} color={OK}>✓</Label>
      <Label x={vcx(5)} y={VY + 105} start={w(4, 'fifteen')} size={56} color={RED}>115</Label>
      <Cross x={VX + 6 * VP + VW - 40} y={VY - 40} start={w(4, 'too')} s={72} />
      <Label x={vcx(6) + 25} y={VY + 105} start={w(4, 'big')} size={52} color={RED}>too big</Label>
      <Win from={L1} to={L2}>
        <Parts x={1330} y={VY} size={72} parts={[{ t: T`91 = 7 \times 13`, s: w(1, 'seven') }]} />
      </Win>
      <Label x={1600} y={VY + 100} start={w(4, 'multiple')} end={L5} size={52} color={RED}>115: multiple of 5</Label>
      <Parts x={1600} y={400} center size={200} color={OK} parts={[{ t: '2', s: w(5, 'two') }]} />
      <Label x={1600} y={640} start={w(5, 'groups')} size={72} weight={900} color={OK}>groups</Label>
      <Confetti x={1600} y={520} start={end} seed={20} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Card x={80} y={150} w={1760} h={240} start={w(0, 'big')} color={GRN} />
      <Label x={130} y={170} center={false} start={w(0, 'big')} size={56} weight={900} color={GRN}>The big idea</Label>
      <Label x={130} y={270} center={false} start={w(0, 'check')} size={72} weight={900}>check odd and even first</Label>
      <Card x={80} y={420} w={1760} h={140} start={w(0, 'two')} color={VIO} />
      <Label x={130} y={450} center={false} start={w(0, 'two')} size={72} weight={900} color={VIO}>2 is the only even prime</Label>
      <Card x={80} y={590} w={1760} h={230} start={w(1, 'here')} color={OK} />
      <Label x={130} y={605} center={false} start={w(1, 'forces')} size={56} weight={800}>a 2 in every group</Label>
      <Parts x={130} y={700} size={72} color={OK} parts={[{ t: '2', s: w(1, 'two') }, { t: T`+ \text{small twin}`, s: w(1, 'pair') }, { t: T`= \text{big twin}`, s: w(1, 'twins') }]} />
      <SignOff start={at(scene, 2, 0.6)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-two': Sol1Two,
  'sol1-list': Sol1List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three question tiles and an "all primes, below 80" tag. No answer, no 2, no twins.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can You', 'Find Every', <span key="p" style={{ color: RED }}>Trio?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 90, fontWeight: 900, color: C.muted }}>
        {['?', '+', '?', '=', '?'].map((t, i) => t === '?' ? (
          <div key={i} style={{ width: 136, height: 160, boxSizing: 'border-box', background: '#fff', border: `7px solid ${VIO}`, borderRadius: 30, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>?</div>
        ) : <div key={i}>{t}</div>)}
      </div>
      <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 52, fontWeight: 900 }}>all primes, below 80</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
