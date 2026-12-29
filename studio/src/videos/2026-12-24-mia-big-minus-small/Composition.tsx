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

export const SLUG = '2026-12-24-mia-big-minus-small';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
/** words.json tokens with hyphenated words ("eighty-four") split into their parts, so phrases match "eighty four". */
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) {
    const parts = w.split('-');
    parts.forEach((p, k) => out.push([p, fr + k * 12]));
  }
  return out;
};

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

const gc = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const ac = (s: string) => T`\textcolor{#f59e0b}{${s}}`;
const vc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const OkMark: React.FC<{ x: number; y: number; start: number; end?: number; bad?: boolean; size?: number }> = ({ x, y, start, end = INF, bad = false, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: bad ? RED : OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.7), fontWeight: 900, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>{bad ? '✗' : '✓'}</div>
  );
};

// ---------- digit cards ----------
const BIG = '#0cc281';
const MID = '#7b61ff';
const SML = '#f59e0b';
type TileP = { x: number; y: number; d: string | number; s?: number; fill?: string; color?: string; op?: number; border?: string; dy?: number };
/** A playing-card tile (120x160 at s=1), top-left at x,y. */
const Tile: React.FC<TileP> = ({ x, y, d, s = 1, fill = NEU, color = C.ink, op = 1, border, dy = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y + dy, width: 120 * s, height: 160 * s, boxSizing: 'border-box', borderRadius: 20 * s, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 78 * s, fontWeight: 900, background: fill, color, opacity: op, border: `${Math.max(3, 6 * s)}px solid ${border ?? (fill === NEU ? '#cfd4e2' : fill)}`, boxShadow: '0 4px 12px rgba(30,40,80,0.12)' }}>
    {d}
  </div>
);
const tileBox = (color: string) => ({ fill: color, color: '#fff' });

// ---------- the question card and the choices ----------
const mk = (on: number, text: string) => (on >= INF ? <span>{text}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{text}</span></Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; max?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, max = 9, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Mia picks {mk(m1, `three different digits from 1 to ${max}`)}. She makes the largest and the smallest {mk(m2, 'three-digit numbers')} with them and subtracts. {mk(m3, 'How many different answers are possible?')}
    </div>
  );
};
const CHOICES = ['6', '7', '8', '9', '10'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: Math.round(size * 0.62), color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Row of cards 1..n (s = 0.9: 108 wide, pitch 120). `bd(d)` = border colour, `fl(d)` = fill colour. */
const PITCH = 120;
const rowX0 = (n: number) => 960 - (n * PITCH - 12) / 2;
const cardCx = (n: number, d: number) => rowX0(n) + (d - 1) * PITCH + 54;
const CardRow: React.FC<{ n: number; y: number; bd?: (d: number) => string | undefined; fl?: (d: number) => string | undefined; s?: number }> = ({ n, y, bd, fl, s = 0.9 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const d = i + 1;
      const fill = fl?.(d);
      return <Tile key={d} x={rowX0(n) + i * PITCH} y={y} d={d} s={s} border={bd?.(d)} {...(fill ? tileBox(fill) : {})} />;
    })}
  </>
);

/** An arc over the cards a..b (card numbers) of an n-card row whose tops are at y. Draws itself from `start`. */
const Arc: React.FC<{ n: number; a: number; b: number; y: number; start: number; end?: number; color?: string }> = ({ n, a, b, y, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = cardCx(n, a), x2 = cardCx(n, b);
  const h = Math.min(160, 50 + 20 * (b - a));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M ${x1} ${y - 6} Q ${(x1 + x2) / 2} ${y - 6 - 2 * h} ${x2} ${y - 6}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 16)} />
      <circle cx={x1} cy={y - 6} r={12} fill={color} />
      <circle cx={x2} cy={y - 6} r={12} fill={color} />
    </svg>
  );
};

const Num: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 90, color = C.ink, weight = 900, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) translateY(${(1 - p) * 14}px) scale(${0.9 + 0.1 * pop(f, start)})`, opacity: p * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.1 }}>{children}</div>
  );
};

/** A result box (e.g. 495); `glowAt` turns it green. */
const Res: React.FC<{ x: number; y: number; start: number; glowAt?: number; text: string }> = ({ x, y, start, glowAt = INF, text }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = ease(f, glowAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8), transform: `scale(${1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glowAt) / 24)))})`, border: `6px solid ${g > 0.5 ? OK : '#cfd4e2'}`, background: g > 0.5 ? 'rgba(33,196,93,0.16)' : '#fff', borderRadius: 18, padding: '2px 22px', boxShadow: g > 0.5 ? '0 0 24px rgba(33,196,93,0.45)' : 'none' }}>
      <Tex tex={text} size={64} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = wf(scene, 0, 'biggest');
  const small = wf(scene, 0, 'smallest');
  const sub = wf(scene, 0, 'subtracts');
  return (
    <>
      <Chip x={60} y={180} start={0} color={VIO} size={60}>Mia</Chip>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ opacity: ease(f, big + i * 4, 8), transform: `translateY(${(1 - ease(f, big + i * 4, 10)) * 20}px)` }}>
          <Tile x={540 + i * 150} y={190} d="?" fill="#fff" color={VIO} border={VIO} />
        </div>
      ))}
      <Label x={1020} y={250} center={false} start={big} size={56} color={C.muted}>largest</Label>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ opacity: ease(f, small + i * 4, 8), transform: `translateY(${(1 - ease(f, small + i * 4, 10)) * 20}px)` }}>
          <Tile x={540 + i * 150} y={470} d="?" fill="#fff" color={VIO} border={VIO} />
        </div>
      ))}
      <Label x={1020} y={530} center={false} start={small} size={56} color={C.muted}>smallest</Label>
      <Num x={750} y={350} start={sub} size={120} color={RED}>−</Num>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.62;
  const pulses = [wf(scene, 3, 'six'), wf(scene, 3, 'seven'), wf(scene, 3, 'eight'), wf(scene, 3, 'nine'), wf(scene, 3, 'ten')];
  const x0 = 960 - (9 * 120 * s + 8 * 8) / 2;
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <Tile key={i} x={x0 + i * (120 * s + 8)} y={130} d={i + 1} s={s} op={ease(f, i * 2, 8)} />
      ))}
      <QCard y={245} w={1800} sz={50} m1={wf(scene, 1, 'three different digits')} m2={wf(scene, 2, 'three digit numbers')} m3={wf(scene, 3, 'how many')} />
      <ChoiceRow x={540} y={640} size={60} start={22} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const picks = sq(scene, 0, 'two five seven');
  const bigT = sq(scene, 0, 'seven fifty two', 'largest');
  const smlT = sq(scene, 1, 'two fifty seven', 'smallest');
  const pk = [2, 5, 7];
  const bg = [7, 5, 2];
  const sm = [2, 5, 7];
  const ex = 1080;
  return (
    <>
      <QCard y={150} w={1800} sz={48} />
      <Label x={60} y={400} center={false} size={48} color={C.muted} start={picks[0] - 8}>Mia picks</Label>
      {pk.map((d, i) => <div key={d} style={{ opacity: ease(f, picks[i], 8) }}><Tile x={60 + i * 110} y={460} d={d} s={0.8} /></div>)}
      <Label x={520} y={400} center={false} size={48} color={BIG} start={bigT[0] - 6}>largest</Label>
      {bg.map((d, i) => <div key={i} style={{ opacity: ease(f, bigT[i], 8) }}><Tile x={520 + i * 110} y={460} d={d} s={0.8} {...tileBox(BIG)} /></div>)}
      <Label x={520} y={600} center={false} size={48} color={SML} start={smlT[0] - 6}>smallest</Label>
      {sm.map((d, i) => <div key={i} style={{ opacity: ease(f, smlT[i], 8) }}><Tile x={520 + i * 110} y={660} d={d} s={0.8} {...tileBox(SML)} /></div>)}
      <EqSplit x={ex} y={470} size={68} parts={[['752', bigT[0]], [T`-\;257`, smlT[0]], [T`= 495`, wf(scene, 1, 'four')]]} />
      <Chip x={ex} y={585} start={wf(scene, 2, 'count')} color={GRN} soft size={52}>count DIFFERENT answers</Chip>
      <ChoiceRow x={ex - 40} y={700} size={50} start={4} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={560} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: place value ----------
const PlaceScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const mid = wf(scene, 0, 'middle');
  const swap = wf(scene, 0, 'three');
  const m = f >= swap ? 3 : 5;
  const same = wf(scene, 1, 'same');
  const nm = sq(scene, 2, 'big middle small');
  const named = (k: number) => f >= nm[k];
  const roleFill = (k: number) => (named(k) ? [BIG, MID, SML][k] : undefined);
  const tileA = [{ d: 7, r: 0 }, { d: m, r: 1 }, { d: 2, r: 2 }];
  const tileB = [{ d: 2, r: 2 }, { d: m, r: 1 }, { d: 7, r: 0 }];
  const rowY = [190, 290, 390];
  const rows: [string, string][] = [['big', BIG], ['small', SML], ['middle', MID]];
  return (
    <>
      {/* tile rows */}
      {tileA.map((t, i) => (
        <Tile key={`a${i}`} x={60 + i * 170} y={240} d={t.d} border={t.r === 1 && f >= mid && f < nm[1] ? VIO : undefined} {...(roleFill(t.r) ? tileBox(roleFill(t.r) as string) : {})} dy={t.r === 1 ? -8 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - swap) / 18))) : 0} />
      ))}
      {tileB.map((t, i) => (
        <Tile key={`b${i}`} x={60 + i * 170} y={430} d={t.d} border={t.r === 1 && f >= mid && f < nm[1] ? VIO : undefined} {...(roleFill(t.r) ? tileBox(roleFill(t.r) as string) : {})} dy={t.r === 1 ? -8 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - swap) / 18))) : 0} />
      ))}
      <Label x={550} y={290} center={false} size={48} color={C.muted} start={0}>largest</Label>
      <Label x={550} y={480} center={false} size={48} color={C.muted} start={0}>smallest</Label>
      {['big', 'middle', 'small'].map((n, k) => <Label key={`t${n}`} x={120 + k * 170} y={178} center start={nm[k]} size={48} color={[BIG, MID, SML][k]} weight={900}>{n}</Label>)}
      {['small', 'middle', 'big'].map((n, k) => <Label key={`b${n}`} x={120 + k * 170} y={605} center start={nm[2 - k]} size={48} color={[SML, MID, BIG][k]} weight={900}>{n}</Label>)}
      {/* equations */}
      <Win from={0} to={L(3)}>
        <EqSplit x={800} y={240} size={64} parts={[['752 - 257 =', 0]]} color={C.muted} />
        <Res x={1260} y={232} start={0} glowAt={same} text="495" />
        <EqSplit x={800} y={400} size={64} parts={[['732', wf(scene, 1, 'seven')], [T`-\;237`, wf(scene, 1, 'minus')], ['=', wf(scene, 1, 'minus', 0, 40)]]} />
        <Res x={1260} y={392} start={wf(scene, 1, 'four')} glowAt={same} text="495" />
      </Win>
      <Win from={L(3)} to={INF}>
        {rows.map(([n, col], r) => <Chip key={n} x={760} y={rowY[r] - 4} start={r === 0 ? wf(scene, 3, 'big') : r === 1 ? wf(scene, 4, 'small') : wf(scene, 4, 'middle')} color={col} size={48}>{n}</Chip>)}
        <EqSplit x={1030} y={rowY[0]} size={60} parts={[['100', wf(scene, 3, 'one hundred')], [T`-\;1`, wf(scene, 3, 'just one')], [T`= 99 ${gc(T`\text{ bigs}`)}`, wf(scene, 3, 'ninety nine')]]} />
        <EqSplit x={1030} y={rowY[1]} size={60} parts={[['1', wf(scene, 4, 'other')], [T`-\;100`, wf(scene, 4, 'around')], [T`= -99 ${ac(T`\text{ smalls}`)}`, wf(scene, 4, 'ninety nine')]]} />
        <EqSplit x={1030} y={rowY[2]} size={60} parts={[[T`10 - 10`, wf(scene, 4, 'tens')], [T`= 0`, wf(scene, 4, 'cancels')]]} />
      </Win>
      <Win from={L(5)} to={INF}>
        <EqSplit x={1280} y={495} center size={72} parts={[[T`99\;\times`, wf(scene, 5, 'ninety nine')], [vc(T`\text{gap}`), wf(scene, 5, 'gap')]]} />
        <EqSplit x={1280} y={595} center size={64} parts={[[T`${vc(T`\text{gap}`)} = ${gc(T`\text{big}`)} - ${ac(T`\text{small}`)}`, wf(scene, 5, 'big')]]} />
        <Chip x={1280} y={705} center start={wf(scene, 5, 'each')} color={GRN} soft size={52}>new gap = new answer</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: count the gaps ----------
const GapsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const Y = 400;
  const widest = wf(scene, 0, 'widest');
  const three = wf(scene, 3, 'three');
  const nine = wf(scene, 3, 'nine');
  const bEnd = f < three ? 3 : 3 + Math.min(6, Math.floor((f - three) / ((nine - three) / 6) + 0.001));
  const dg = sq(scene, 2, 'one two three', 'digits');
  const chips = sq(scene, 4, 'two three four five six seven eight');
  const seven = wf(scene, 5, 'seven');
  const end = lineEnd(scene, 5);
  const bd = (d: number) => {
    if (f >= L(1) && f < L(2) && (d === 4 || d === 5)) return RED;
    if (f >= L(2) && f < L(3)) return f >= dg[d - 1] && d <= 3 ? [SML, MID, BIG][d - 1] : undefined;
    if (f >= L(3) && f < L(4)) return d === 1 ? SML : d === bEnd ? BIG : undefined;
    return undefined;
  };
  return (
    <>
      <CardRow n={9} y={Y} bd={bd} />
      <Arc n={9} a={1} b={9} y={Y} start={widest} end={L(1)} />
      <EqSplit x={620} y={150} center size={64} parts={[['9', wf(scene, 0, 'nine')], [T`-\;1`, wf(scene, 0, 'minus')], [T`= 8`, wf(scene, 0, 'eight')]]} end={L(4)} />
      <Arc n={9} a={4} b={5} y={Y} start={L(1)} end={L(2)} color={RED} />
      <EqSplit x={1300} y={150} center size={64} parts={[[T`5 - 4 = 1`, wf(scene, 1, 'one')]]} end={L(2)} />
      <OkMark x={1540} y={150} start={wf(scene, 1, 'no')} end={L(2)} bad size={70} />
      <Label x={960} y={572} start={wf(scene, 1, 'middle')} end={L(2)} size={52} color={RED}>no card fits between</Label>
      <Arc n={9} a={1} b={3} y={Y} start={wf(scene, 2, 'smallest')} end={L(3)} />
      <EqSplit x={1300} y={150} center size={64} parts={[[T`3 - 1`, wf(scene, 2, 'smallest')], [T`= 2`, wf(scene, 2, 'two')]]} end={L(4)} />
      <Arc n={9} a={1} b={bEnd} y={Y} start={L(3)} end={L(4)} />
      <Arc n={9} a={1} b={9} y={Y} start={L(4)} />
      {chips.map((t, k) => <Chip key={k} x={500 + k * 130} y={572} start={t} color={GRN} soft size={56}>{k + 2}</Chip>)}
      <ChoiceRow x={550} y={700} size={56} start={0} greenAt={seven} />
      <Chip x={1520} y={572} start={wf(scene, 5, 'answers')} color={OK} size={56}>7 answers</Chip>
      <Confetti x={1680} y={450} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: columns ----------
const CX = [560, 860, 1160];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const stack = wf(scene, 0, 'stack');
  const sub = wf(scene, 0, 'subtract');
  const topN = ['big', 'middle', 'small'];
  const botN = ['small', 'middle', 'big'];
  const col = [BIG, MID, SML];
  const colB = [SML, MID, BIG];
  const hl = (i: number, a: number, b: number) => <Card x={CX[i] - 150} y={165} w={300} h={430} start={a} end={b} color={VIO} />;
  return (
    <>
      {hl(2, L(1), L(2))}
      {hl(1, L(2), L(3))}
      {hl(0, L(3), L(4))}
      <Label x={60} y={286} center={false} size={48} color={C.muted} start={stack}>largest</Label>
      <Label x={60} y={386} center={false} size={48} color={C.muted} start={sub}>smallest</Label>
      {topN.map((n, i) => <Num key={n} x={CX[i]} y={276} start={stack + i * 4} size={60} color={col[i]}>{n}</Num>)}
      {botN.map((n, i) => <Num key={n} x={CX[i]} y={376} start={sub + i * 4} size={60} color={colB[i]}>{n}</Num>)}
      <Num x={375} y={370} start={sub} size={70} color={RED}>−</Num>
      <Win from={wf(scene, 0, 'column')} to={INF}>
        <div style={{ position: 'absolute', left: 410, top: 470, width: 900, height: 8, borderRadius: 4, background: C.ink }} />
      </Win>
      {/* borrow chips */}
      <Chip x={CX[2]} y={185} center start={wf(scene, 1, 'ten')} color={AMB} size={48}>+10</Chip>
      <Chip x={CX[1] - 76} y={185} center start={wf(scene, 2, 'borrowed')} color={RED} size={48}>−1</Chip>
      <Chip x={CX[1] + 62} y={185} center start={wf(scene, 2, 'again')} color={AMB} size={48}>+10</Chip>
      <Chip x={CX[0]} y={185} center start={wf(scene, 3, 'borrowed')} color={RED} size={48}>−1</Chip>
      {/* result digits */}
      <EqSplit x={CX[2]} y={495} center size={56} parts={[[T`10 - \text{gap}`, wf(scene, 1, 'ten', 0, 30)]]} />
      <EqSplit x={CX[1]} y={495} center size={64} parts={[['9', wf(scene, 2, 'nine')]]} color={OK} />
      <EqSplit x={CX[0]} y={495} center size={56} parts={[[T`\text{gap} - 1`, wf(scene, 3, "that's")]]} />
      {/* examples */}
      <EqSplit x={1370} y={290} size={60} parts={[[T`\text{gap } 2 \to`, wf(scene, 4, 'gap of two')], ['198', wf(scene, 4, 'one hundred')]]} lastColor={OK} />
      <EqSplit x={1370} y={390} size={60} parts={[[T`\text{gap } 8 \to`, wf(scene, 4, 'gap of eight')], ['792', wf(scene, 4, 'seven hundred')]]} lastColor={OK} />
      {/* the seven answers */}
      <Win from={wf(scene, 5, 'hundreds')} to={INF}>
        {[198, 297, 396, 495, 594, 693, 792].map((v, k) => (
          <Num key={v} x={426 + k * 178} y={620} start={wf(scene, 5, 'hundreds') + k * 5} size={60} color={C.ink}>
            <span style={{ color: OK }}>{String(v)[0]}</span>{String(v).slice(1)}
          </Num>
        ))}
      </Win>
      <Chip x={960} y={715} center start={wf(scene, 5, 'seven', 0, 0, 1)} color={OK} size={56}>7 answers</Chip>
    </>
  );
};

// ---------- traps ----------
const CHIPW = 74;
const NumChips: React.FC<{ x: number; y: number; nums: number[]; bad: number[]; start: number; badAt: number }> = ({ x, y, nums, bad, start, badAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      {nums.map((n, k) => {
        const isBad = bad.includes(n) && f >= badAt;
        return (
          <div key={n} style={{ position: 'absolute', left: x + k * (CHIPW + 6), top: y, width: CHIPW, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 16, fontSize: 52, fontWeight: 900,
            background: isBad ? 'rgba(239,67,67,0.14)' : '#fff', color: isBad ? RED : C.ink, border: `4px solid ${isBad ? RED : '#cfd4e2'}`, opacity: ease(f, start + k * 2, 8), textDecoration: isBad ? 'line-through' : 'none', textDecorationThickness: 6 }}>{n}</div>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const pos = [[40, 140], [980, 140], [40, 480], [980, 480]];
  const x = (k: number) => pos[k][0];
  const y = (k: number) => pos[k][1];
  return (
    <>
      {/* C */}
      <Card x={x(0)} y={y(0)} w={900} h={310} start={L(0)} />
      <Chip x={x(0) + 30} y={y(0) + 22} start={L(0)} color={RED} size={50}>C · 8</Chip>
      <NumChips x={x(0) + 40} y={y(0) + 130} nums={[1, 2, 3, 4, 5, 6, 7, 8]} bad={[1]} start={wf(scene, 0, 'gap')} badAt={wf(scene, 0, 'but')} />
      <Label x={x(0) + 450} y={y(0) + 232} start={wf(scene, 0, 'no')} size={50} color={RED}>no digit fits in the middle</Label>
      <OkMark x={x(0) + 810} y={y(0) + 22} start={wf(scene, 0, 'no')} bad />
      {/* A */}
      <Card x={x(1)} y={y(1)} w={900} h={310} start={L(1)} />
      <Chip x={x(1) + 30} y={y(1) + 22} start={L(1)} color={RED} size={50}>A · 6</Chip>
      <EqSplit x={x(1) + 300} y={y(1) + 24} size={56} parts={[[T`8 - 2 = 6`, wf(scene, 1, 'eight')]]} />
      <NumChips x={x(1) + 40} y={y(1) + 130} nums={[2, 3, 4, 5, 6, 7, 8]} bad={[]} start={wf(scene, 1, 'but')} badAt={INF} />
      <Label x={x(1) + 450} y={y(1) + 232} start={wf(scene, 1, 'both')} size={50} color={AMB}>both ends count</Label>
      <OkMark x={x(1) + 810} y={y(1) + 22} start={wf(scene, 1, 'but')} bad />
      {/* D */}
      <Card x={x(2)} y={y(2)} w={900} h={310} start={L(2)} />
      <Chip x={x(2) + 30} y={y(2) + 22} start={L(2)} color={RED} size={50}>D · 9</Chip>
      <NumChips x={x(2) + 40} y={y(2) + 130} nums={[0, 1, 2, 3, 4, 5, 6, 7, 8]} bad={[0, 1]} start={wf(scene, 2, 'zero')} badAt={wf(scene, 2, 'and')} />
      <Label x={x(2) + 450} y={y(2) + 232} start={wf(scene, 2, 'would')} size={50} color={RED}>zero needs equal digits</Label>
      <OkMark x={x(2) + 810} y={y(2) + 22} start={wf(scene, 2, 'would')} bad />
      {/* E */}
      <Card x={x(3)} y={y(3)} w={900} h={310} start={L(3)} />
      <Chip x={x(3) + 30} y={y(3) + 22} start={L(3)} color={RED} size={50}>E · 10</Chip>
      <EqSplit x={x(3) + 340} y={y(3) + 24} size={56} parts={[[T`9 - 1 = 8`, wf(scene, 3, 'but')]]} />
      <NumChips x={x(3) + 40} y={y(3) + 130} nums={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} bad={[0, 1, 9]} start={wf(scene, 3, 'zero')} badAt={wf(scene, 3, 'but')} />
      <Label x={x(3) + 450} y={y(3) + 232} start={wf(scene, 3, 'only')} size={50} color={RED}>no gap of 9</Label>
      <OkMark x={x(3) + 810} y={y(3) + 22} start={wf(scene, 3, 'only')} bad />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ opacity: ease(f, 0, 10) }}><CardRow n={7} y={330} /></div>
      <Chip x={960} y={590} center start={wf(scene, 0, 'seven')} color={VIO} soft size={54}>digits 1 to 7</Chip>
      <Chip x={960} y={720} center start={wf(scene, 1, 'how many')} color={GRN} size={54}>How many different answers?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={275} w={1240} sz={48} max={7} />
    {Array.from({ length: 7 }, (_, i) => <Tile key={i} x={60 + i * 96} y={620} d={i + 1} s={0.7} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const Y = 430;
  const end = lineEnd(scene, 3);
  const chips = sq(scene, 2, 'two three four five six');
  const widest = wf(scene, 1, 'widest');
  const smallest = wf(scene, 1, 'smallest');
  return (
    <>
      <CardRow n={7} y={Y} />
      <EqSplit x={960} y={150} center size={72} parts={[[T`99 \times \text{gap}`, wf(scene, 0, 'ninety nine')]]} end={widest} />
      <Arc n={7} a={1} b={7} y={Y} start={widest} end={smallest} />
      <EqSplit x={620} y={150} center size={64} parts={[['7', wf(scene, 1, 'seven')], [T`-\;1`, wf(scene, 1, 'minus')], [T`= 6`, wf(scene, 1, 'six')]]} end={L(3)} />
      <Arc n={7} a={1} b={3} y={Y} start={smallest} end={L(2)} />
      <EqSplit x={1300} y={150} center size={64} parts={[[T`3 - 1`, smallest], [T`= 2`, wf(scene, 1, 'two')]]} end={L(3)} />
      <Arc n={7} a={1} b={7} y={Y} start={L(2)} />
      {chips.map((t, k) => <Chip key={k} x={651 + k * 130} y={620} start={t} color={GRN} soft size={56}>{k + 2}</Chip>)}
      <Chip x={1380} y={620} start={wf(scene, 3, 'answers')} color={OK} size={56}>5 answers</Chip>
      <Confetti x={1560} y={500} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const canc = wf(scene, 0, 'cancels');
  const drop = ease(f, canc, 16);
  const tx = [700, 900, 1100];
  const dig = [2, 5, 7];
  const names = ['small', 'middle', 'big'];
  const cols = [SML, MID, BIG];
  return (
    <>
      <Win from={0} to={L2}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ opacity: i === 1 ? 1 - drop : 1 }}>
            <Tile x={tx[i]} y={380} d={dig[i]} dy={i === 1 ? drop * 120 : 0} {...tileBox(cols[i])} />
            <Label x={tx[i] + 60} y={565 + (i === 1 ? drop * 120 : 0)} start={0} size={48} color={cols[i]} weight={900}>{names[i]}</Label>
          </div>
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${tx[0] + 60} 374 Q ${tx[1] + 60} 74 ${tx[2] + 60} 374`} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" />
          <circle cx={tx[0] + 60} cy={374} r={12} fill={VIO} />
          <circle cx={tx[2] + 60} cy={374} r={12} fill={VIO} />
        </svg>
        <Label x={960} y={135} start={wf(scene, 0, 'gap')} size={64} weight={900} color={VIO}>the gap</Label>
        <Label x={960} y={700} start={wf(scene, 0, 'cancels')} size={52} weight={900} color={C.muted}>the middle digit cancels</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Chip x={620} y={400} center start={wf(scene, 1, 'list')} color={RED} soft size={56}><span style={{ textDecoration: 'line-through', textDecorationThickness: 6 }}>list all the digit sets</span></Chip>
        <Chip x={1300} y={400} center start={wf(scene, 1, 'count')} color={GRN} size={60}>count the gaps</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-place': PlaceScene,
  'sol1-gaps': GapsScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three "?" cards sorted into a big number, minus the same cards sorted small. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Pick', 'Three', <span key="r" style={{ color: RED }}>Cards</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, height: 560 }}>
        {Array.from({ length: 9 }, (_, i) => <Tile key={i} x={i * 73} y={495} d={i + 1} s={0.45} op={0.45} />)}
      </div>
      {[0, 1, 2].map((i) => <Tile key={`t${i}`} x={105 + i * 150} y={20} d="?" s={1.05} fill="#fff" color={VIO} border={VIO} />)}
      <div style={{ position: 'absolute', left: 0, width: 660, top: 195, textAlign: 'center', fontSize: 110, fontWeight: 900, color: RED, lineHeight: 1 }}>−</div>
      {[0, 1, 2].map((i) => <Tile key={`b${i}`} x={105 + i * 150} y={300} d="?" s={1.05} fill="#fff" color={VIO} border={VIO} />)}
    </div>
  </ThumbFrame>
);

export type { Scene };
