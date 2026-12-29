import React from 'react';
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

export const SLUG = '2026-12-24-minus-every-third';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: 'center', ...(w ? { textWrap: 'balance' as const } : {}), lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- sign tiles ----------
/** One number tile: green "+n" or red "−n"; `flip` = the frame a "+" turns into a "−" (or `flipTo`). */
type TileDef = { cx: number; label: string; neg?: boolean; start: number; flip?: number; ring?: number; ghost?: boolean; lead?: boolean; fs?: number };
const Tile: React.FC<TileDef & { y: number; end?: number; w?: number }> = ({ cx, y, label, neg = false, start, flip, ring, ghost = false, lead = false, fs = 56, end = INF, w = 150 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const flipped = flip !== undefined && f >= flip;
  const minus = flip !== undefined ? flipped : neg;
  const col = ghost ? MET : minus ? RED : OK;
  const p = Math.min(1.1, pop(f, start));
  const fp = flip !== undefined && f >= flip ? Math.sin(Math.PI * Math.min(1, (f - flip) / 20)) : 0;
  const rp = ring !== undefined && f >= ring ? Math.sin(Math.PI * Math.min(1, (f - ring) / 26)) : 0;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: 90, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      fontSize: fs, fontWeight: 900, color: col, background: ghost ? 'rgba(141,154,179,0.12)' : minus ? 'rgba(239,67,67,0.12)' : 'rgba(12,194,129,0.12)', border: `5px solid ${col}`,
      opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 6), transform: `scale(${p * (1 + 0.16 * Math.max(fp, rp))})`, boxShadow: rp > 0.05 ? `0 0 ${26 * rp}px ${RED}` : '0 3px 8px rgba(30,40,80,0.08)' }}>
      {lead ? '' : minus ? '−' : '+'}{label}
    </div>
  );
};
/** A row of sign tiles for numbers `ns` ("…" = a gap tile), centred on cx0 with step st. */
const TileRow: React.FC<{ cx0: number; y: number; items: { n: number | '…'; neg?: boolean; flip?: number; ring?: number }[]; st?: number; start: (i: number) => number; end?: number; w?: number; fs?: number }> = ({ cx0, y, items, st = 170, start, end, w, fs }) => (
  <>
    {items.map((it, i) => {
      const cx = cx0 + (i - (items.length - 1) / 2) * st;
      if (it.n === '…') return <Label key={i} x={cx} y={y + 6} start={start(i)} end={end} size={64} color={C.muted}>⋯</Label>;
      return <Tile key={i} cx={cx} y={y} label={String(it.n)} neg={it.neg} flip={it.flip} ring={it.ring} start={start(i)} end={end} lead={i === 0} w={w} fs={fs} />;
    })}
  </>
);
const tcx = (cx0: number, n: number, i: number, st = 170) => cx0 + (i - (n - 1) / 2) * st;

/** Arc joining two x positions at height y (apex y - H/2); `lab` appears above/below as given. */
const Arc: React.FC<{ x1: number; x2: number; y: number; H: number; start: number; color?: string; end?: number }> = ({ x1, x2, y, H, start, color = VIO, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - H} ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );
};

// ---------- question card, choices ----------
const SUM = T`1 + 2 - 3 + 4 + 5 - 6 + 7 + 8 - 9 + \cdots + 97 + 98 - 99 + 100`;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 300, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      In the sum <Tex tex={SUM} size={Math.max(56, sz + 4)} />, {mk(m1, <>every multiple of <Tex tex="3" size={sz} /> has a minus sign</>)} and {mk(m2, 'every other number has a plus sign')}. What is the sum?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['1584', '1684', '1784', '3367', '5050'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tThird = wf(scene, 0, 'third');
  const tMinus = wf(scene, 0, 'minus');
  const tTot = wf(scene, 0, 'total');
  const items = [1, 2, 3, 4, 5, 6].map((n) => ({ n, flip: n % 3 === 0 ? tMinus : undefined, ring: n % 3 === 0 ? tThird : undefined }));
  return (
    <>
      <TileRow cx0={900} y={330} st={190} start={(i) => 6 + i * 5} items={[...items, { n: '…' as const }]} />
      <Label x={960} y={560} start={tTot} size={120} weight={900} color={VIO}>total = ?</Label>
    </>
  );
};

// ---------- question ----------
/** First spoken word of each of the five choices in line 4 of the question scene. */
const choiceCues = (s: Scene) => {
  const ws = WS(s, 4);
  const out: number[] = [];
  ws.forEach(([w, fr], k) => {
    const prev = k ? ws[k - 1][0] : '';
    if ((k === 0 || prev === 'four' || prev === 'or') && ['one', 'three', 'five'].includes(w)) out.push(s.lines[4].from + fr);
  });
  if (out.length !== 5) throw new Error(`choice cues ${out.length}`);
  return out;
};
const Question: SceneComponent = ({ scene }) => {
  const w = sq(scene, 1, 'one two three four five six');
  const ring = wf(scene, 2, 'multiple');
  return (
    <>
      <QCard x={60} y={150} w={1800} sz={50} m1={ring} m2={wf(scene, 2, 'every other')} />
      <ChoiceRow x={60} y={500} size={52} pulses={choiceCues(scene)} />
      <TileRow cx0={960} y={680} st={190} w={150} start={(i) => w[i]}
        items={[1, 2, 3, 4, 5, 6].map((n) => ({ n, neg: n % 3 === 0, ring: n % 3 === 0 ? ring : undefined }))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const t99 = wf(scene, 0, 'ninety nine');
  const t100 = wf(scene, 0, 'one hundred', 0, 0, 1);
  const tNot = wf(scene, 0, 'isn\'t');
  const pat = ['+', '+', '−', '+', '+', '−'];
  const tp = wf(scene, 1, 'pattern');
  const tAges = wf(scene, 1, 'ages');
  return (
    <>
      <QCard x={60} y={150} w={1800} sz={48} />
      <ChoiceRow x={60} y={480} size={48} />
      <Win from={0} to={L1 + 6}>
        <Tile cx={560} y={630} label="97" start={t99 - 40} />
        <Tile cx={750} y={630} label="98" start={t99 - 30} />
        <Tile cx={940} y={630} label="99" neg start={t99} ring={t99 + 4} />
        <Tile cx={1130} y={630} label="100" start={t100} w={172} />
        <Label x={1130} y={740} start={tNot} size={52} color={VIO}>not a multiple of 3</Label>
      </Win>
      <Win from={L1} to={INF}>
        {pat.map((s, i) => (
          <Chip key={i} x={385 + i * 230} y={640} center start={i < 3 ? tAges + 6 * i : tp + 6 * (i - 3)} color={s === '+' ? OK : RED} size={90}>{s}</Chip>
        ))}
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={690} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Plus: SceneComponent = ({ scene }) => {
  const pr = wf(scene, 1, 'pair');
  const all = wf(scene, 0, 'every sign');
  const ts = [all + 6, all + 12, all + 18, wf(scene, 0, 'one hundred'), wf(scene, 0, 'one hundred', 0, 4), wf(scene, 0, 'one hundred', 0, 8), wf(scene, 0, 'one hundred', 0, 12)];
  return (
    <>
      <Chip x={960} y={150} center start={all} color={OK} size={60}>pretend every sign is +</Chip>
      <TileRow cx0={960} y={530} st={190} w={172} start={(i) => ts[i]}
        items={[{ n: 1 }, { n: 2 }, { n: 3 }, { n: '…' }, { n: 98 }, { n: 99 }, { n: 100 }]} />
      <Arc x1={tcx(960, 7, 0, 190)} x2={tcx(960, 7, 6, 190)} y={520} H={300} start={pr} />
      <Arc x1={tcx(960, 7, 1, 190)} x2={tcx(960, 7, 5, 190)} y={520} H={190} start={wf(scene, 1, 'two plus')} color={OK} />
      <Label x={960} y={520 - 150 - 66} start={wf(scene, 1, 'one plus one hundred', 3)} size={60} color={VIO}>101</Label>
      <Label x={960} y={520 - 95 + 12} start={wf(scene, 1, 'two plus ninety', 2)} size={60} color={OK}>101</Label>
      <EqSplit x={960} y={660} center size={76} parts={[[T`50 \times 101 =`, wf(scene, 1, 'fifty pairs')], [T`5050`, wf(scene, 1, 'five thousand fifty', 2)]]} />
    </>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const nx = (v: number) => 960 + v * 150;
  const f = useCurrentFrame();
  const tDrop = wf(scene, 1, 'drops');
  const p = ease(f, tDrop, 30);
  const mx = nx(3) + (nx(-3) - nx(3)) * p;
  return (
    <>
      <Win from={0} to={L[1]}>
        <Tile cx={960} y={300} label="3" start={4} ring={wf(scene, 0, 'three')} w={170} />
        <Label x={960} y={430} start={wf(scene, 0, 'added')} size={56} color={OK}>we added +3</Label>
        <Label x={960} y={520} start={wf(scene, 0, 'but')} size={56} color={RED}>it should be −3</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={nx(-3.5)} y1={560} x2={nx(3.5)} y2={560} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          {[-3, 0, 3].map((v) => <line key={v} x1={nx(v)} y1={540} x2={nx(v)} y2={580} stroke={INK} strokeWidth={8} />)}
          {f >= tDrop && <line x1={nx(3)} y1={470} x2={mx + 20} y2={470} stroke={RED} strokeWidth={10} strokeLinecap="round" />}
          {f >= tDrop + 4 && <polygon points={`${mx},470 ${mx + 30},450 ${mx + 30},490`} fill={RED} />}
          <circle cx={f >= tDrop ? mx : nx(3)} cy={560} r={26} fill={f >= tDrop + 28 ? RED : OK} />
        </svg>
        {[-3, 0, 3].map((v) => <Label key={v} x={nx(v)} y={600} start={4} size={52}>{v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0'}</Label>)}
        <Label x={960} y={370} start={wf(scene, 1, 'six')} size={64} color={RED}>down 6</Label>
        <EqSplit x={960} y={700} center size={72} parts={[[T`6 = 2 \times 3`, wf(scene, 1, 'two threes')]]} />
      </Win>
      <Win from={L[2]} to={INF}>
        <Chip x={560} y={380} center start={wf(scene, 2, 'remove')} color={VIO} size={60}>remove the +3</Chip>
        <Chip x={1360} y={380} center start={wf(scene, 2, 'subtract')} color={RED} size={60}>subtract 3</Chip>
        <Label x={960} y={560} start={wf(scene, 2, 'twice')} size={80} weight={900} color={RED}>take away twice</Label>
      </Win>
    </>
  );
};

const Threes: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const dx = (k: number) => 102 + k * 52;
  const f = useCurrentFrame();
  const tAvg = wf(scene, 1, 'seventeen');
  return (
    <>
      <EqSplit x={960} y={200} center size={64} parts={[
        [T`3 \times 1,`, wf(scene, 0, 'three times one', 2)], [T`3 \times 2,`, wf(scene, 0, 'three times two', 2)], [T`\ldots,`, wf(scene, 0, 'up')],
        [T`3 \times 33`, wf(scene, 0, 'thirty three')], [T`= 99`, wf(scene, 0, 'ninety')]]} />
      <Win from={L[1] - 4} to={INF}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {Array.from({ length: 33 }, (_, k) => {
            const on = k === 16 && f >= tAvg;
            return <circle key={k} cx={dx(k)} cy={400} r={on ? 24 : 18} fill={on ? VIO : '#cfd4e2'} opacity={ease(f, L[1] + k * 0.6, 6)} />;
          })}
        </svg>
        <Label x={dx(0)} y={440} start={L[1] + 4} size={52}>1</Label>
        <Label x={dx(32)} y={440} start={L[1] + 8} size={52}>33</Label>
        <Label x={dx(16)} y={440} start={tAvg} size={60} color={VIO} weight={900}>17</Label>
        <EqSplit x={960} y={540} center size={68} parts={[[T`33 \times 17 =`, wf(scene, 1, 'thirty three times')], [T`561`, wf(scene, 1, 'five hundred sixty', 2)]]} />
      </Win>
      <EqSplit x={960} y={690} center size={68} parts={[[T`3 \times 561 =`, wf(scene, 2, 'times')], [T`1683`, wf(scene, 2, 'eighty three', 1)]]} />
    </>
  );
};

/** "?" that turns into the result at frame `at`, in the same slot (so the equation doesn't shift). */
const RevealTex: React.FC<{ at: number; tex: string; size?: number }> = ({ at: t, tex, size = 72 }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-grid', justifyItems: 'start' }}>
      <span style={{ gridArea: '1 / 1', opacity: f < t ? 1 : 0 }}><Tex tex="?" size={size} color={VIO} /></span>
      <span style={{ gridArea: '1 / 1', opacity: ease(f, t, 6) }}><Tex tex={tex} size={size} color={OK} /></span>
    </span>
  );
};
const Answer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  return (
    <>
      <EqSplit x={960} y={170} center size={72} parts={[[T`2 \times 1683 =`, wf(scene, 0, 'twice')], [T`3366`, wf(scene, 0, 'three thousand three hundred sixty', 2)]]} />
      <EqSplit x={960} y={320} center size={72} parts={[[T`5050 - 3366 =`, wf(scene, 0, 'take it away', 2)], [<RevealTex key="r" at={L[1]} tex="1684" />, wf(scene, 0, 'get')]]} />
      <Chip x={960} y={460} center start={L[1]} color={OK} size={110}>1684</Chip>
      <ChoiceRow x={60} y={700} size={52} greenAt={L[2]} start={L[2] - 10} />
      <Chime start={lineEnd(scene, 1)} />
      <Confetti x={960} y={540} start={L[1]} seed={4} />
    </>
  );
};

// ---------- solution 2 ----------
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end }) => <Card x={x} y={y} w={w} h={h} start={start} end={end} color={VIO} />;
const Groups: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const bx = [100, 700, 1300];
  const g = ['1 + 2 - 3', '4 + 5 - 6', '7 + 8 - 9'];
  const gs = [0, 1, 2].map((i) => wf(scene, 0, 'groups') + i * 6);
  const res = sq(scene, 1, 'zero three six');
  const rv = ['0', '3', '6'];
  const up = [wf(scene, 2, 'up three'), wf(scene, 2, 'up three', 0, 0, 1), wf(scene, 2, 'take away three'), wf(scene, 2, 'three more', 1, 0, 1)];
  return (
    <>
      <Win from={0} to={L[3]}>
        {bx.map((x, i) => (
          <React.Fragment key={i}>
            <Box x={x} y={230} w={520} h={270} start={i * 6 + 2} />
            <EqSplit x={x + 260} y={260} center size={60} parts={[[g[i].replace(/\+ /g, '+ ').replace(' - ', ' - '), gs[i]]]} />
            <EqSplit x={x + 260} y={370} center size={72} parts={[[`= ${rv[i]}`, res[i]]]} lastColor={VIO} />
          </React.Fragment>
        ))}
      </Win>
      <Win from={L[2]}>
        <Label x={960} y={530} start={up[0] - 10} size={52} color={C.muted}>from one group to the next:</Label>
        <Chip x={420} y={620} center start={up[0]} color={OK} size={60}>+3</Chip>
        <Chip x={760} y={620} center start={up[1]} color={OK} size={60}>+3</Chip>
        <Chip x={1100} y={620} center start={up[2]} color={RED} size={60}>−3</Chip>
        <Chip x={1520} y={620} center start={up[3]} color={VIO} size={60}>net +3</Chip>
      </Win>
      <Win from={L[3]} to={INF}>
        <Box x={560} y={190} w={800} h={300} start={L[3]} />
        <EqSplit x={960} y={215} center size={68} parts={[[T`97 + 98 - 99 =`, wf(scene, 3, 'ninety seven')]]} />
        <EqSplit x={960} y={330} center size={90} parts={[[T`96`, wf(scene, 3, 'ninety six')]]} lastColor={VIO} />
      </Win>
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const bx = (k: number) => 102 + k * 52;
  const BASE = 700;
  const tClimb = wf(scene, 0, 'climb');
  const tAvg = wf(scene, 0, 'forty eight');
  return (
    <>
      <Win from={0} to={wf(scene, 1, 'now')}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {Array.from({ length: 33 }, (_, k) => {
            const h = 12 * k * (f >= tClimb ? ease(f, tClimb + k * 1.5, 12) : 0) + 2;
            return <rect key={k} x={bx(k) - 20} y={BASE - h} width={40} height={h} fill={VIO} opacity={f >= tClimb ? 0.9 : 0} />;
          })}
          {f >= tAvg && <line x1={60} y1={BASE - 12 * 16} x2={1860} y2={BASE - 12 * 16} stroke={RED} strokeWidth={6} strokeDasharray="16 10" opacity={ease(f, tAvg, 10)} />}
        </svg>
        <EqSplit x={80} y={190} size={72} parts={[[W('99 ÷ 3 ='), wf(scene, 0, 'ninety nine')], [W('33 groups'), wf(scene, 0, 'thirty three groups')]]} />
        <Label x={bx(0)} y={715} start={wf(scene, 0, 'zero')} size={52}>0</Label>
        <Label x={bx(32)} y={715} start={wf(scene, 0, 'ninety six')} size={52}>96</Label>
        <Label x={380} y={BASE - 12 * 16 - 140} start={tAvg} size={60} color={RED} weight={900}>average 48</Label>
      </Win>
      <Win from={L[1]} to={INF}>
        <EqSplit x={960} y={230} center size={76} parts={[[T`33 \times 48 =`, wf(scene, 1, 'thirty three times')], [T`1584`, wf(scene, 1, 'eighty four')]]} />
        <Chip x={960} y={380} center start={wf(scene, 1, 'leftover')} color={OK} size={64}>+100 is left over</Chip>
      </Win>
      <Win from={L[2]} to={INF}>
        <EqSplit x={960} y={540} center size={80} parts={[[T`1584 + 100 =`, L[2] + 4], [T`1684`, wf(scene, 2, 'eighty four')]]} lastColor={OK} />
      </Win>
      <Win from={L[3]} to={INF}>
        <Label x={960} y={700} start={wf(scene, 3, 'repeat')} size={60} color={VIO} weight={900}>short repeating signs → make groups</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, b: number, e: number) => (
    <>
      <Chip x={150} y={270} start={a} end={e} color={RED} size={56}>{l}</Chip>
      <Chip x={290} y={270} start={b} end={e} color={RED} size={56}>{v}</Chip>
    </>
  );
  const tiles = [1, 2, 3, 4, 5, 6];
  return (
    <>
      <Card x={100} y={240} w={1720} h={580} start={0} />
      {/* E */}
      {hdr('E', '5050', wf(scene, 0, 'choice e'), wf(scene, 0, 'five thousand'), L[1])}
      <TileRow cx0={960} y={430} st={190} end={L[1]} start={(i) => wf(scene, 0, 'five thousand') + 10 + i * 5} items={tiles.map((n) => ({ n }))} />
      <Label x={960} y={600} start={wf(scene, 0, 'every sign')} end={L[1]} size={64} color={RED}>no minus signs at all</Label>
      <Dot x={1600} y={340} value="✗" start={wf(scene, 0, 'every sign')} color={RED} size={130} end={L[1]} />
      {/* D */}
      {hdr('D', '3367', wf(scene, 1, 'choice d'), wf(scene, 1, 'three thousand'), L[2])}
      <EqSplit x={960} y={430} center size={76} end={L[2]} parts={[[T`5050`, wf(scene, 1, 'three thousand') + 10], [T`{}- 1683 = 3367`, wf(scene, 1, 'takes away')]]} />
      <Label x={960} y={600} start={wf(scene, 1, 'multiples')} end={L[2]} size={64} color={RED}>taken away once, not twice</Label>
      <Dot x={1600} y={340} value="✗" start={wf(scene, 1, 'multiples')} color={RED} size={130} end={L[2]} />
      {/* erased vs subtracted */}
      {hdr('D', '3367', L[2], L[2], L[3])}
      <Chip x={560} y={420} center start={wf(scene, 2, 'erases')} end={L[3]} color={RED} soft size={72}>3 → 0</Chip>
      <Label x={560} y={560} start={wf(scene, 2, 'erases')} end={L[3]} size={60} color={RED}>erased ✗</Label>
      <Chip x={1360} y={420} center start={wf(scene, 2, 'but')} end={L[3]} color={OK} soft size={72}>3 → −3</Chip>
      <Label x={1360} y={560} start={wf(scene, 2, 'but')} end={L[3]} size={60} color={OK}>subtracted ✓</Label>
      {/* A */}
      {hdr('A', '1584', wf(scene, 3, 'choice a'), wf(scene, 3, 'one thousand'), L[4])}
      <Tile cx={480} y={430} label="97" start={wf(scene, 3, 'one thousand') + 10} end={L[4]} />
      <Tile cx={670} y={430} label="98" start={wf(scene, 3, 'one thousand') + 16} end={L[4]} />
      <Tile cx={860} y={430} label="99" neg start={wf(scene, 3, 'one thousand') + 22} end={L[4]} />
      <Chip x={1280} y={430} start={wf(scene, 3, 'forgot')} end={L[4]} color={RED} soft size={56} center>100 missing</Chip>
      <Label x={960} y={600} start={wf(scene, 3, 'the one hundred')} end={L[4]} size={64} color={RED}>the last +100 is left out</Label>
      <Dot x={1600} y={340} value="✗" start={wf(scene, 3, 'forgot')} color={RED} size={130} end={L[4]} />
      {/* C */}
      {hdr('C', '1784', wf(scene, 4, 'choice c'), wf(scene, 4, 'one thousand'), INF)}
      <EqSplit x={960} y={430} center size={72} parts={[[T`1584 + 100`, wf(scene, 4, 'one thousand') + 10], [T`{}+ 100 =`, wf(scene, 4, 'added')], [T`1784`, wf(scene, 4, 'twice', 0, 0)]]} />
      <Label x={960} y={600} start={wf(scene, 4, 'added')} size={64} color={RED}>the 100 is counted twice</Label>
      <Dot x={1600} y={340} value="✗" start={wf(scene, 4, 'added')} color={RED} size={130} />
    </>
  );
};

// ---------- variant ----------
const VSUM = T`1 + 2 + 3 - 4 + 5 + 6 + 7 - 8 + \cdots - 40`;
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t2: number; h?: number; es?: number }> = ({ x, y, w, sz, t2, h, es }) => (
  <>
    <Card x={x} y={y} w={w} h={h ?? sz * 4.2} start={0} color="#cfd4e2" />
    <EqSplit x={x + w / 2} y={y + 24} center size={es ?? sz + 12} parts={[[VSUM, 0]]} />
    <Label x={x + w / 2} y={y + 28 + sz * 1.8} start={t2} size={sz} w={w - 80} weight={700}>Every multiple of 4 has a minus sign. What is the sum?</Label>
  </>
);
const vtiles = (y: number, cx0: number, st: number, start: (i: number) => number, fs?: number) => (
  <TileRow cx0={cx0} y={y} st={st} w={st - 8} fs={fs} start={start}
    items={[{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4, neg: true }, { n: 5 }, { n: 6 }, { n: 7 }, { n: 8, neg: true }, { n: '…' }, { n: 40, neg: true }]} />
);
const Variant: SceneComponent = ({ scene }) => {
  const w = sq(scene, 0, 'one two three four five six seven eight');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={120} y={275} w={1680} sz={56} t2={at(scene, 1)} />
      {vtiles(600, 960, 170, (i) => (i < 8 ? w[i] : i === 8 ? wf(scene, 0, 'up') : wf(scene, 0, 'forty')))}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={270} w={1240} sz={50} t2={0} h={290} es={56} />
    {vtiles(620, 690, 130, () => 0, 50)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const pr = wf(scene, 0, 'pair');
  const xs = [0, 1, 2, 3, 4, 5, 6].map((i) => tcx(960, 7, i, 190));
  return (
    <>
      <EqSplit x={960} y={170} center size={68} parts={[[T`20 \times 41 =`, wf(scene, 0, 'twenty pairs')], [T`820`, wf(scene, 0, 'eight hundred twenty', 2)]]} />
      <Win from={0} to={L[1]}>
        <TileRow cx0={960} y={560} st={190} start={(i) => 4 + i * 4}
          items={[{ n: 1 }, { n: 2 }, { n: 3 }, { n: '…' }, { n: 38 }, { n: 39 }, { n: 40 }]} />
        <Arc x1={xs[0]} x2={xs[6]} y={552} H={300} start={pr} />
        <Arc x1={xs[1]} x2={xs[5]} y={552} H={190} start={wf(scene, 0, 'ends', 0, 20)} color={OK} />
        <Label x={960} y={552 - 150 - 66} start={wf(scene, 0, 'forty one')} size={60} color={VIO}>41</Label>
        <Label x={960} y={552 - 95 + 12} start={wf(scene, 0, 'forty one')} size={60} color={OK}>41</Label>
      </Win>
      <Win from={L[1]} to={L[3]}>
        <EqSplit x={960} y={330} center size={68} parts={[[T`4 \times 1,`, wf(scene, 1, 'four times one', 2)], [T`\ldots,`, wf(scene, 1, 'up')], [T`4 \times 10`, wf(scene, 1, 'four times ten', 2)]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={960} y={470} center size={68} parts={[[T`1 + \cdots + 10 =`, wf(scene, 2, 'one to ten')], [T`55`, wf(scene, 2, 'fifty five')]]} />
        <EqSplit x={960} y={610} center size={68} parts={[[T`4 \times 55 =`, wf(scene, 2, 'four times fifty five')], [T`220`, wf(scene, 2, 'two hundred twenty', 2)]]} />
      </Win>
      <Win from={L[3]} to={INF}>
        <EqSplit x={960} y={320} center size={72} color={RED} parts={[[T`2 \times 220`, wf(scene, 3, 'twice')], [T`= 440`, wf(scene, 3, 'four hundred forty')]]} />
        <EqSplit x={960} y={450} center size={72} parts={[[T`820`, wf(scene, 3, 'eight hundred twenty')], [T`{}- 440 =`, wf(scene, 3, 'four hundred forty')], [<RevealTex key="r" at={L[4]} tex="380" />, wf(scene, 3, 'is')]]} />
      </Win>
      <Win from={L[4]} to={INF}>
        <Chip x={960} y={610} center start={L[4]} color={OK} size={110}>380</Chip>
        <Confetti x={960} y={690} start={L[4]} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const fix = wf(scene, 0, 'fix');
  return (
    <>
      <Win from={0} to={L[2]}>
        <TileRow cx0={960} y={360} st={170} start={(i) => 6 + i * 5}
          items={[1, 2, 3, 4, 5, 6].map((n) => ({ n, flip: n % 3 === 0 ? fix : undefined }))} />
        <Label x={960} y={240} start={wf(scene, 0, 'plus')} size={64} color={OK}>add as if every sign were +</Label>
        <Label x={960} y={540} start={L[1] + 4} size={84} weight={900} color={RED}>flip = take away twice</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-plus': Plus,
  'sol1-flip': Flip,
  'sol1-threes': Threes,
  'sol1-answer': Answer,
  'sol2-groups': Groups,
  'sol2-add': Add,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the first six numbers as sign tiles, the minus ones red. No total, no choices.
const ThumbTile: React.FC<{ label: string; neg?: boolean }> = ({ label, neg }) => (
  <div style={{ width: 180, height: 120, boxSizing: 'border-box', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: neg ? RED : OK, background: neg ? 'rgba(239,67,67,0.12)' : 'rgba(12,194,129,0.12)', border: `7px solid ${neg ? RED : OK}` }}>{label}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['+ + −', <span key="u" style={{ color: RED }}>Forever?</span>]}>
    <div style={{ width: 640, display: 'flex', flexWrap: 'wrap', gap: 26, justifyContent: 'center' }}>
      {['1', '+2', '−3', '+4', '+5', '−6'].map((l, i) => <ThumbTile key={i} label={l} neg={l.startsWith('−')} />)}
      <div style={{ fontSize: 100, fontWeight: 900, color: C.muted }}>⋯</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
