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

export const SLUG = '2026-12-14-next-door-sums-five';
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
/** Hyphenated words ("ninety-nine") become two tokens at the same frame. */
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json); `skip` = which word of the phrase. */
const wd = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span style={{ fontSize: 52 }}>{t}</span>;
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the odometer ----------
type Key = [number, string, boolean?]; // frame, new digit, flash purple while it rolls
type Wheel = { d: string; keys?: Key[]; purple?: boolean };
const WW = 110, WH = 150, WG = 8, PAD = 14, NW = 6;
const OW = NW * WW + (NW - 1) * WG + 2 * PAD; // 728, six wheels
const owOf = (n: number) => n * WW + (n - 1) * WG + 2 * PAD;
const OH = WH + 2 * PAD; // 178
/** Six wheels from a 6-char string ('?' = unknown wheel); keys per wheel index; wheels that stay purple. */
const W6 = (s: string, keys: Record<number, Key[]> = {}, purple: number[] = []): Wheel[] =>
  s.split('').map((d, i) => ({ d, keys: keys[i], purple: purple.includes(i) }));
const curDigit = (w: Wheel, f: number) => {
  let d = w.d, prev = w.d, t = 999, flash = false;
  for (const [fr, nd, fl] of w.keys ?? []) {
    if (f >= fr) { prev = d; d = nd; t = f - fr; flash = !!fl; }
  }
  return { d, prev, t, flash };
};
const wheelX = (cx: number, scale: number, i: number) => cx - (OW * scale) / 2 + scale * (PAD + i * (WW + WG) + WW / 2);

const Odo: React.FC<{ cx: number; y: number; scale?: number; wheels: Wheel[]; start?: number; end?: number }> = ({ cx, y, scale = 1, wheels, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cur = wheels.map((w) => curDigit(w, f));
  return (
    <div style={{ position: 'absolute', left: cx - (owOf(wheels.length) * scale) / 2, top: y, width: owOf(wheels.length), height: OH, boxSizing: 'border-box', padding: PAD, display: 'flex', gap: WG, background: '#1d1f27', borderRadius: 28, boxShadow: '0 8px 22px rgba(30,40,80,0.25)', transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {wheels.map((w, i) => {
        const c = cur[i];
        const lead = c.d === '0' && cur.slice(0, i).every((x) => x.d === '0') && (i < wheels.length - 1 || wheels.length === 6);
        const rolling = c.t < 8;
        const p = rolling ? ease(f, f - c.t, 8) : 1;
        const hot = w.purple || (c.flash && c.t < 40);
        const unk = c.d === '?';
        const bg = hot ? VIO : '#333';
        const style: React.CSSProperties = { position: 'absolute', left: 0, right: 0, height: WH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: '#fff' };
        return (
          <div key={i} style={{ position: 'relative', width: WW, height: WH, overflow: 'hidden', borderRadius: 14, background: bg, boxSizing: 'border-box', border: unk ? `5px solid ${AMB}` : '5px solid transparent', boxShadow: unk ? `0 0 ${14 + 10 * Math.sin(f / 5)}px ${AMB}` : 'none', opacity: lead ? 0.35 : 1 }}>
            {rolling && <div style={{ ...style, top: -p * WH }}>{c.prev}</div>}
            <div style={{ ...style, top: rolling ? (1 - p) * WH : 0, color: unk ? AMB : '#fff' }}>{c.d}</div>
          </div>
        );
      })}
    </div>
  );
};

/** "digit sum = N" pill under / beside an odometer: values by frame (null hides). Green with a tick when N is a multiple of mod. */
const Sum: React.FC<{ x: number; y: number; vals: [number, number | null][]; mod: number; center?: boolean }> = ({ x, y, vals, mod, center = false }) => {
  const f = useCurrentFrame();
  let cur: [number, number | null] | null = null;
  for (const v of vals) if (f >= v[0]) cur = v;
  if (!cur || cur[1] === null) return null;
  const n = cur[1];
  const ok = n % mod === 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, pop(f, cur[0]))})`, whiteSpace: 'nowrap', background: ok ? OK : NEU, color: ok ? '#fff' : C.ink, borderRadius: 999, padding: '6px 30px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      digit sum = {n}{ok ? ' ✓' : ''}
    </div>
  );
};

const NLabel: React.FC<{ x: number; y: number; start?: number; end?: number; plus?: boolean }> = ({ x, y, start = 0, end = INF, plus = false }) => (
  <Label x={x} y={y} start={start} end={end} size={56} weight={900} color={C.ink}>
    <Tex tex={plus ? 'n + 1' : 'n'} size={56} />
  </Label>
);
const Q6 = W6('??????');
const Z6 = W6('000000');

// ---------- question card and the five choice chips ----------
const CHOICES = ['499', '4999', '49999', '59999', '499999'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const N = (sz: number) => <Tex tex="n" size={sz} />;
const N1 = (sz: number) => <Tex tex="n + 1" size={sz} />;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the {mk(m1, <>smallest positive whole number {N(sz)}</>)} such that the {mk(m2, <>digit sums of both {N(sz)} and {N1(sz)}</>)} are {mk(m3, 'multiples of 5')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number }> = ({ x, y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- drop ladder ----------
type LRow = { label: string; v: string; at: number; mark?: [number, 'x' | 'ok']; faint?: boolean };
const LX = 1320;
const LY = (i: number) => 235 + i * 85;
const Ladder: React.FC<{ rows: LRow[]; headAt: number; end?: number; head?: string }> = ({ rows, headAt, end = INF, head = 'wheels reset → drop' }) => {
  const f = useCurrentFrame();
  if (f < headAt || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, headAt, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: LX - 30, top: 150, width: 590, height: 700, borderRadius: 28, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: LX, top: 166, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{head}</div>
      {rows.map((r, i) => {
        if (f < r.at) return null;
        const m = r.mark && f >= r.mark[0] ? r.mark[1] : null;
        const col = m === 'x' ? RED : m === 'ok' ? OK : C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: LX, top: LY(i), whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color: col, opacity: ease(f, r.at, 8) * (r.faint ? 0.6 : 1), transform: `translateX(${(1 - ease(f, r.at, 10)) * 20}px)` }}>
            {r.label} → {r.v}
            {m && <span style={{ marginLeft: 16, display: 'inline-block', transform: `scale(${pop(f, r.mark![0])})` }}>{m === 'x' ? '✗' : '✓'}</span>}
          </div>
        );
      })}
    </div>
  );
};

const Banner: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 260, top: y - 90, width: 520, height: 180, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} y={150} />
    <ChoiceRow x={60} y={455} />
    <NLabel x={150} y={559} />
    <Odo cx={620} y={540} scale={0.6} wheels={Q6} />
    <NLabel x={150} y={674} plus />
    <Odo cx={620} y={655} scale={0.6} wheels={Q6} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 188, 14);
  const lerp = (a: number, b: number) => a + (b - a) * p;
  const sc = lerp(0.9, 0.6), cx = lerp(900, 520), y1 = lerp(170, 150), y2 = lerp(345, 265);
  const pillAt = wd(scene, 0, 'divisible by');
  const sl = wd(scene, 0, 'small');
  const bounce = (1 + Math.sin(f / 8)) / 2;
  return (
    <>
      <Odo cx={cx} y={y1} scale={sc} wheels={Q6} />
      <Odo cx={cx} y={y2} scale={sc} wheels={Q6} start={6} />
      <NLabel x={lerp(480, 200)} y={lerp(170, 150) + 89 * sc - 34} />
      <NLabel x={lerp(480, 200)} y={lerp(345, 265) + 89 * sc - 34} plus />
      <Chip x={lerp(1280, 790)} y={y1 + 89 * sc - 36} start={pillAt} color={VIO} soft size={48}>digit sum ÷ 5 ?</Chip>
      <Chip x={lerp(1280, 790)} y={y2 + 89 * sc - 36} start={pillAt + 8} color={VIO} soft size={48}>digit sum ÷ 5 ?</Chip>
      <Win from={sl} to={188}>
        <Label x={420} y={610} start={sl} size={56} weight={900} color={C.muted}>small</Label>
        <Label x={1500} y={610} start={sl} size={56} weight={900} color={C.muted}>huge</Label>
        <div style={{ position: 'absolute', left: 560, top: 636, width: 780, height: 10, borderRadius: 5, background: '#cfd4e2' }} />
        <div style={{ position: 'absolute', left: 560 + bounce * 780 - 24, top: 616, width: 48, height: 48, borderRadius: '50%', background: VIO, boxShadow: '0 4px 12px rgba(123,97,255,0.45)' }} />
      </Win>
      <Win from={196}>
        <QCard w={1800} y={395} />
        <ChoiceRow x={60} y={590} />
      </Win>
      <Chip x={lerp(790, 1330)} y={lerp(730, 228)} start={wd(scene, 0, 'small')} color={VIO} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 2, 'four hundred ninety nine'), wd(scene, 2, 'four thousand'), wd(scene, 2, 'forty nine'), wd(scene, 3, 'fifty nine'), wd(scene, 3, 'four hundred')];
  return (
    <>
      <Odo cx={520} y={150} scale={0.6} wheels={Q6} />
      <Odo cx={520} y={265} scale={0.6} wheels={Q6} />
      <NLabel x={200} y={150 + 53 - 34} />
      <NLabel x={200} y={265 + 53 - 34} plus />
      <Chip x={790} y={150 + 53 - 36} start={0} color={VIO} soft size={48}>digit sum ÷ 5 ?</Chip>
      <Chip x={790} y={265 + 53 - 36} start={0} color={VIO} soft size={48}>digit sum ÷ 5 ?</Chip>
      <Chip x={1330} y={228} start={0} color={VIO} size={56}>Guess first!</Chip>
      <QCard w={1800} y={395} m1={wd(scene, 0, 'smallest')} m2={wd(scene, 1, 'digit sums')} m3={wd(scene, 1, 'multiples of')} />
      <ChoiceRow x={60} y={590} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <QCard w={1800} y={150} />
      <ChoiceRow x={60} y={345} />
      <NLabel x={150} y={500} start={wd(scene, 0, 'for fourteen')} />
      <Odo cx={640} y={470} scale={0.8} wheels={W6('000000', { 4: [[wd(scene, 0, 'fourteen'), '1']], 5: [[wd(scene, 0, 'fourteen'), '4']] })} start={wd(scene, 0, 'for fourteen')} />
      <EqSplit x={420} y={640} size={64} parts={[[T`1 + 4 =`, wd(scene, 0, 'one plus four')], [T`5`, wd(scene, 0, 'five')]]} lastColor={OK} />
      <Label x={1130} y={470} start={wd(scene, 1, 'n and')} w={740} center={false} size={48} color={C.ink}>digit sum of <N2 />: multiple of 5</Label>
      <Label x={1130} y={600} start={wd(scene, 1, 'next number')} w={740} center={false} size={48} color={C.ink}>digit sum of next number: multiple of 5</Label>
      <Chip x={1130} y={740} start={wd(scene, 1, 'smallest')} color={VIO} size={52}>smallest n</Chip>
    </>
  );
};
const N2 = () => <Tex tex="n" size={48} />;

// ---------- solution 1: watch the nines roll ----------
const OX = 500, OS = 0.8, OY1 = 175, OY2 = 330;
const oc = (y: number) => y + 89 * OS - 34;
const Roll: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const fourteen = w(0, 'fourteen');
  const t59 = w(2, 'fifty nine'), t60 = w(2, 'sixty');
  const nW = W6('000000', { 4: [[fourteen, '1'], [t59, '5']], 5: [[fourteen, '4'], [t59, '9']] });
  const mW = W6('000000', {
    4: [[fourteen, '1'], [t59, '5'], [t60 + 3, '6']],
    5: [[fourteen, '4'], [w(0, 'fifteen'), '5'], [t59, '9'], [t60, '0', true]],
  });
  const o = w(0, 'odometer');
  return (
    <>
      <NLabel x={115} y={oc(OY1)} start={o} />
      <NLabel x={115} y={oc(OY2)} start={o} plus />
      <Odo cx={OX} y={OY1} scale={OS} wheels={nW} start={o} />
      <Odo cx={OX} y={OY2} scale={OS} wheels={mW} start={o} />
      <Sum x={830} y={OY1 + 36} mod={5} vals={[[w(0, 'digit sum five', 2), 5], [L3, null], [w(2, 'fourteen'), 14]]} />
      <Sum x={830} y={OY2 + 36} mod={5} vals={[[w(0, 'six'), 6], [L3, null], [w(2, 'six'), 6]]} />
      {/* L2: neighbours on a number line */}
      <Win from={L2} to={L3}>
        <Line10 scene={scene} />
      </Win>
      {/* L4 */}
      <Chip x={wheelX(OX, OS, 5) - 70} y={500} start={w(3, 'cost nine', 1)} end={INF} color={VIO} size={52}>−9</Chip>
      <Chip x={wheelX(OX, OS, 4) - 70} y={575} start={w(3, 'ticked up one', 2)} color={GRN} size={52}>+1</Chip>
      <EqSplit x={140} y={670} size={60} parts={[[T`14 - 6 =`, w(3, 'net')], [T`8`, w(3, 'eight')]]} lastColor={OK} />
      <Chip x={620} y={676} start={w(3, 'eight')} color={AMB} size={52}>down by 8</Chip>
      <Ladder rows={[]} headAt={w(3, 'down')} />
    </>
  );
};
const Line10: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 140, st = 86, y = 640;
  const px = (v: number) => x0 + v * st;
  const t5 = wd(scene, 1, 'five'), t6 = wd(scene, 1, 'six'), tm = wd(scene, 1, 'multiples');
  const lab = (v: number, at_: number, col = C.ink) => (
    <div key={v} style={{ position: 'absolute', left: px(v) - 40, top: y + 26, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, at_, 8) }}>{v}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: 10 * st, height: 8, borderRadius: 4, background: '#8d9ab3' }} />
      {Array.from({ length: 11 }, (_, v) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: '#8d9ab3' }} />
      ))}
      {[0, 5, 10].map((v) => f >= tm && (
        <div key={v} style={{ position: 'absolute', left: px(v) - 30, top: y - 30, width: 60, height: 60, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${OK}`, transform: `scale(${pop(f, tm + v)})` }} />
      ))}
      {f >= t5 && <div style={{ position: 'absolute', left: px(5) - 14, top: y - 14, width: 28, height: 28, borderRadius: '50%', background: VIO, transform: `scale(${pop(f, t5)})` }} />}
      {f >= t6 && <div style={{ position: 'absolute', left: px(6) - 14, top: y - 14, width: 28, height: 28, borderRadius: '50%', background: AMB, transform: `scale(${pop(f, t6)})` }} />}
      {lab(5, t5)}
      {lab(6, t6)}
      {[0, 10].map((v) => lab(v, tm + v, OK))}
    </div>
  );
};

// ---------- solution 1: the drops ----------
const Drops: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const t199 = w(0, 'one hundred'), t200 = w(0, 'two hundred');
  const nW = W6('000059', { 3: [[t199, '1']], 4: [[t199, '9']] });
  const mW = W6('000060', {
    3: [[t199, '1'], [t200 + 6, '2']],
    4: [[t199, '9'], [t200 + 3, '0', true]],
    5: [[t199, '9'], [t200, '0', true]],
  });
  const rows: LRow[] = [
    { label: '1 reset', v: '8', at: L2, mark: [w(4, 'eight', 0, 12), 'x'] },
    { label: '2 resets', v: '17', at: w(1, 'seventeen'), mark: [w(4, 'seventeen', 0, 12), 'x'] },
    { label: '3 resets', v: '26', at: w(2, 'twenty six'), mark: [w(4, 'twenty six', 0, 12), 'x'] },
    { label: '4 resets', v: '35', at: w(2, 'thirty five'), mark: [w(4, 'yes'), 'ok'] },
    { label: '9 resets', v: '80', at: w(5, 'nine nines'), faint: true, mark: [w(5, 'nine nines', 0, 14), 'ok'] },
  ];
  return (
    <>
      <NLabel x={115} y={oc(OY1)} start={0} />
      <NLabel x={115} y={oc(OY2)} start={0} plus />
      <Odo cx={OX} y={OY1} scale={OS} wheels={nW} />
      <Odo cx={OX} y={OY2} scale={OS} wheels={mW} />
      <Sum x={830} y={OY1 + 36} mod={5} vals={[[w(1, 'nineteen'), 19]]} />
      <Sum x={830} y={OY2 + 36} mod={5} vals={[[w(1, 'two'), 2]]} />
      <Ladder rows={rows} headAt={0} />
      <Win from={L2} to={L3}>
        <EqSplit x={100} y={530} size={60} parts={[[T`19 - 2 =`, w(1, 'a drop')], [T`17`, w(1, 'seventeen')]]} lastColor={OK} />
        <EqSplit x={100} y={625} size={60} parts={[[T`9 + 9`, w(1, 'costs nine', 1)], [T`- 1 =`, w(1, 'one wheel')], [T`17`, w(1, 'ticks')]]} />
      </Win>
      <Win from={L4} to={L5}>
        <div style={{ position: 'absolute', left: 90, top: 520, width: 1000, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, padding: '14px 30px', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
          <div style={{ opacity: ease(useCurrentFrame(), w(3, 'both'), 10) }}>both sums are multiples of 5</div>
          <div style={{ color: VIO, opacity: ease(useCurrentFrame(), w(3, 'so'), 10) }}>→ the drop between them is a multiple of 5</div>
        </div>
      </Win>
      <Chip x={100} y={560} start={w(4, 'four nines')} end={L6} color={GRN} size={52}>4 nines: the fewest that works</Chip>
      <Win from={L6} to={INF}>
        <Label x={LX} y={LY(5) + 10} start={w(5, 'far bigger', 0, -20)} w={520} center={false} size={48} color={C.muted} weight={800}>n would be at least 999999999: far bigger</Label>
      </Win>
      <Chip x={100} y={560} start={w(5, 'four nines', 1)} color={VIO} size={52}>n ends in 4 nines</Chip>
    </>
  );
};

// ---------- solution 1: the front digit ----------
const FX = 620, FS = 0.85, FY = 165;
const Front: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  const t4 = w(4, 'forty nine', 0, 6);
  const nW = W6('009999', { 1: [[w(1, 'in front'), '?'], [t4, '4']] }, [2, 3, 4, 5]);
  const tr = w(5, 'fifty');
  const m = W6('049999', {
    5: [[tr, '0', true]], 4: [[tr + 3, '0', true]], 3: [[tr + 6, '0', true]], 2: [[tr + 9, '0', true]], 1: [[tr + 12, '5']],
  });
  const rowsT: [string, string, number, number][] = [
    ['1', '37', w(2, 'one'), w(2, 'thirty seven')],
    ['2', '38', w(2, 'two'), w(2, 'thirty eight')],
    ['3', '39', w(2, 'three'), w(2, 'thirty nine')],
    ['4', '40', w(2, 'a four', 1), w(2, 'forty')],
  ];
  return (
    <>
      <NLabel x={150} y={FY + 76 - 34} />
      <Odo cx={FX} y={FY} scale={FS} wheels={nW} />
      <Sum x={FX} y={330} center mod={5} vals={[[w(0, 'thirty six'), 36], [L5, null], [L6, 40]]} />
      <Win from={w(0, 'thirty six')} to={L5}>
        <Label x={FX} y={415} start={w(0, 'not a')} size={48} color={C.muted} weight={800}>not a multiple of 5</Label>
      </Win>
      <Win from={L2} to={L5}>
        <EqSplit x={100} y={500} size={56} parts={[[T`36 + ${vc('?')} =`, w(1, 'lift')], [W('a multiple of 5'), w(1, 'multiple of', 0)]]} />
      </Win>
      {rowsT.map(([d, tot, a, b], k) => (
        <EqSplit key={k} x={1050} y={190 + k * 95} end={L5} size={60} parts={[[T`36 + ${d} =`, a], [T`${tot}`, b], [<span key="m" style={{ color: k === 3 ? OK : RED, fontWeight: 900 }}>{k === 3 ? '✓' : '✗'}</span>, b + 6]]} lastColor={k === 3 ? OK : C.ink} />
      ))}
      <ChoiceRow x={60} y={720} greenAt={t4 + 24} />
      <Banner x={1480} y={330} value="49999" start={t4 + 24} />
      <Confetti x={1480} y={330} start={t4 + 24} seed={5} />
      <Chime start={lineEnd(scene, 4)} />
      {/* L6 */}
      <NLabel x={150} y={430 + 76 - 34} start={L6} plus />
      <Odo cx={FX} y={430} scale={FS} wheels={m} start={L6} />
      <Sum x={FX} y={595} center mod={5} vals={[[w(5, 'digit sum five', 2), 5]]} />
    </>
  );
};

// ---------- solution 2: remainders ----------
const CXc = 1450, CYc = 480, CR = 165;
const ang = (k: number) => ((-90 + 72 * k) * Math.PI) / 180;
const Clock: React.FC<{ keys: [number, number, number][]; steps: [number, string][]; centerTxt: [number, number, string, string][]; flash?: number; start: number; capAt: number; labAt: number }> = ({ keys, steps, centerTxt, flash = INF, start, capAt, labAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let k = 0;
  for (const [fr, tgt] of keys) if (f >= fr) k = tgt;
  // interpolate inside the active move
  for (let i = 0; i < keys.length; i++) {
    const [fr, tgt, dur] = keys[i];
    const prev = i === 0 ? 0 : keys[i - 1][1];
    if (f >= fr && f < fr + dur) { k = prev + (tgt - prev) * ease(f, fr, dur); }
  }
  const a = ang(k);
  const fl = f >= flash ? Math.max(0, 1 - (f - flash) / 30) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: CXc - CR, top: CYc - CR, width: 2 * CR, height: 2 * CR, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `14px solid ${fl > 0 ? OK : '#cfd4e2'}`, boxShadow: `0 6px 24px rgba(30,40,80,0.08), 0 0 ${fl * 40}px ${OK}` }} />
      {[0, 1, 2, 3, 4].map((j) => (
        <div key={j}>
          <div style={{ position: 'absolute', left: CXc + CR * Math.cos(ang(j)) - 10, top: CYc + CR * Math.sin(ang(j)) - 10, width: 20, height: 20, borderRadius: '50%', background: j === 0 ? OK : '#8d9ab3' }} />
          <div style={{ position: 'absolute', left: CXc + (CR + 62) * Math.cos(ang(j)) - 40, top: CYc + (CR + 62) * Math.sin(ang(j)) - 34, width: 80, textAlign: 'center', fontSize: 56, fontWeight: 900, color: j === 0 ? OK : C.ink }}>{j}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: CXc - 220, top: 150, width: 440, textAlign: 'center', fontSize: 48, fontWeight: 800, color: OK, opacity: ease(f, labAt, 10), whiteSpace: 'nowrap' }}>multiple of 5</div>
      <div style={{ position: 'absolute', left: CXc - 300, top: 740, width: 600, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, capAt, 10), whiteSpace: 'nowrap' }}>remainder after ÷ 5</div>
      {centerTxt.map(([s, e, t, col], i) => f >= s && f < e && (
        <div key={i} style={{ position: 'absolute', left: CXc - 110, top: CYc - 40, width: 220, textAlign: 'center', fontSize: 64, fontWeight: 900, color: col, opacity: ease(f, s, 8) * (1 - ease(f, e - 6, 6)) }}>{t}</div>
      ))}
      <div style={{ position: 'absolute', left: CXc + CR * Math.cos(a) - 30, top: CYc + CR * Math.sin(a) - 30, width: 60, height: 60, borderRadius: '50%', background: fl > 0 ? OK : AMB, boxShadow: '0 4px 14px rgba(0,0,0,0.3)', border: '5px solid #fff', boxSizing: 'border-box' }} />
      {steps.map(([sf, col], i) => {
        const kk = keys.find((x) => x[0] === sf)?.[1] ?? 0;
        if (f < sf + 6 || f > sf + 40) return null;
        const aa = ang(kk);
        return <div key={i} style={{ position: 'absolute', left: CXc + (CR - 85) * Math.cos(aa) - 45, top: CYc + (CR - 85) * Math.sin(aa) - 32, width: 90, textAlign: 'center', fontSize: 56, fontWeight: 900, color: col, opacity: ease(f, sf + 6, 6) * (1 - ease(f, sf + 32, 8)) }}>+1</div>;
      })}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const keys: [number, number, number][] = [
    [w(1, 'losing ten', 0), 5, 40],
    [w(1, 'getting one'), 6, 10],
    [L3 + 2, 10, 1],
    [w(2, 'pushes'), 11, 12],
    [w(2, 'adds'), 12, 12],
    [L4 + 2, 15, 1],
    [w(3, 'tick'), 16, 10],
    [w(3, 'four'), 17, 10],
    [w(3, 'nines', 0, 0) - 0 + 3, 18, 10],
    [w(3, 'nines', 0, 14), 19, 10],
    [w(3, 'nines', 0, 28), 20, 10],
  ];
  const steps: [number, string][] = [[keys[3][0], VIO], [keys[4][0], OK], [keys[6][0], OK], [keys[7][0], VIO], [keys[8][0], VIO], [keys[9][0], VIO], [keys[10][0], VIO]];
  const m5 = wd(scene, 5, 'thousand');
  return (
    <>
      <Clock keys={keys} steps={steps} flash={w(3, 'full lap')} start={w(0, "here's")} capAt={w(0, 'remainder')} labAt={w(0, 'remainder')}
        centerTxt={[[w(1, 'ten', 0, 0), w(1, 'then'), '−10', VIO], [w(1, 'getting one'), L3, '+1', OK]]} />
      <Win from={0} to={L2}>
        <Label x={100} y={300} start={w(0, 'only')} size={60} weight={900} center={false}>Only the remainder matters</Label>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={100} y={300} size={64} parts={[[T`-9 =`, w(1, 'losing nine')], [T`-10`, w(1, 'losing ten')], [T`+ 1`, w(1, 'getting one')]]} />
        <Chip x={100} y={460} start={w(1, 'never changes', 0)} color={VIO} soft size={52}>−10: same spot</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={100} y={300} start={w(2, 'resets')} color={VIO} size={52}>9 → 0 reset: +1 step</Chip>
        <Chip x={100} y={420} start={w(2, 'adds')} color={GRN} size={52}>tick: +1 step</Chip>
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={100} y={300} size={64} parts={[[T`1`, w(3, 'one')], [T`+ 4`, w(3, 'four')], [T`= 5`, w(3, 'makes five')]]} lastColor={OK} />
        <Label x={100} y={430} start={w(3, 'full lap')} size={52} weight={800} color={OK} center={false}>a full lap</Label>
      </Win>
      <Win from={L5} to={L7}>
        <NLabel x={150} y={300 + 76 - 34} plus />
        <Odo cx={620} y={300} scale={0.85} wheels={W6('0?0000', { 1: [[w(4, 'five'), '5']] })} start={0} />
        <Label x={100} y={470} start={w(4, 'smallest')} size={52} weight={800} color={VIO} center={false}>digit sum of n + 1 = front digit → multiple of 5</Label>
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={100} y={560} size={64} parts={[[T`50000`, m5], [T`- 1`, w(5, 'one')], [T`= ${gc(49999)}`, w(5, 'same')]]} />
      </Win>
      <Win from={L7} to={INF}>
        <div style={{ position: 'absolute', left: 100, top: 300, width: 1000, fontSize: 56, fontWeight: 900, lineHeight: 1.3 }}>
          <div style={{ color: C.muted }}>When to use it:</div>
          <div style={{ color: VIO }}>big drops → small remainders</div>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const DigNum: React.FC<{ s: string; size: number; front?: string }> = ({ s, size, front }) => (
  <span style={{ fontSize: size, fontWeight: 900, letterSpacing: 2 }}>
    {s.split('').map((d, i) => {
      const nine = d === '9';
      const isFront = !nine && front === d && i === 0;
      return <span key={i} style={{ color: nine ? VIO : isFront ? AMB : C.ink }}>{d}</span>;
    })}
  </span>
);
type TC = {
  x: number; y: number; w: number; h: number; start: number; end?: number; letter: string; num: string; nAt: number;
  tag?: [string, number]; sum: [string, number]; n1?: [string, number]; n1sum?: [string, number]; front?: string; numSize?: number; extra?: [React.ReactNode, number];
};
const TrapCard: React.FC<TC> = ({ x, y, w, h, start, end = INF, letter, num, nAt, tag, sum, n1, n1sum, front, numSize = 64, extra }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const vis = (at_: number) => ({ opacity: ease(f, at_, 8), transform: `translateY(${(1 - ease(f, at_, 10)) * 12}px)` });
  const row = (top: number, at_: number, node: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x + 28, top: y + top, whiteSpace: 'nowrap', ...vis(at_) }}>{node}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Card x={x} y={y} w={w} h={h} start={start} />
      <div style={{ position: 'absolute', left: x + 28, top: y + 16, opacity: ease(f, start, 8), fontSize: 52, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>Choice {letter}</div>
      {row(94, nAt, <><span style={{ fontSize: 56, fontWeight: 800 }}>n = </span><DigNum s={num} size={numSize} front={front} /></>)}
      {tag && row(176, tag[1], <span style={{ fontSize: 48, fontWeight: 800, color: VIO }}>{tag[0]}</span>)}
      {row(246, sum[1], <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>digit sum {sum[0]} ✗</span>)}
      {n1 && row(336, n1[1], <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>n + 1 = {n1[0]}</span>)}
      {n1sum && row(400, n1sum[1], <span style={{ fontSize: 52, fontWeight: 900, color: n1sum[0].endsWith('✗') ? RED : OK }}>digit sum {n1sum[0]}</span>)}
      {extra && <div style={{ position: 'absolute', left: x + 28, top: y + 176, whiteSpace: 'nowrap', ...vis(extra[1]) }}>{extra[0]}</div>}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L5 = at(scene, 4);
  const n1 = w(3, 'five');
  const CW = 580, CH = 480, CY = 150;
  return (
    <>
      <TrapCard x={50} y={CY} w={CW} h={CH} start={w(0, 'choice')} end={L5} letter="A" num="499" nAt={w(0, 'four hundred')} tag={['2 nines', w(0, 'two nines')]} sum={['22', w(0, 'twenty two')]} n1={['500', n1]} n1sum={['5 ✓', n1 + 8]} />
      <TrapCard x={670} y={CY} w={CW} h={CH} start={w(1, 'choice')} end={L5} letter="B" num="4999" nAt={w(1, 'four thousand')} tag={['3 nines', w(1, 'three')]} sum={['31', w(1, 'thirty one')]} n1={['5000', n1 + 10]} n1sum={['5 ✓', n1 + 18]} />
      <TrapCard x={1290} y={CY} w={CW} h={CH} start={w(2, 'choice')} end={L5} letter="E" num="499999" nAt={w(2, 'four hundred')} tag={['5 nines', w(2, 'five')]} sum={['49', w(2, 'forty nine')]} n1={['500000', n1 + 20]} n1sum={['5 ✓', n1 + 28]} />
      <TrapCard x={560} y={CY} w={800} h={510} start={w(4, 'choice')} letter="D" num="59999" front="5" numSize={80} nAt={w(4, 'fifty nine')}
        sum={['41', w(5, 'forty one')]}
        extra={[<span key="e" style={{ fontSize: 52, fontWeight: 900, color: AMB }}>front digit: 5 <span style={{ color: C.muted }}>instead of</span> 4</span>, w(4, 'five instead')]}
        n1={['60000', w(5, 'sixty')]} n1sum={['6 ✗', w(5, 'six')]} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; y: number; sevenAt: number; start?: number }> = ({ w, y, sevenAt, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Smallest {N(48)} so that the digit sums of {N(48)} and {N1(48)} are both multiples of <span style={{ opacity: ease(f, sevenAt, 8), fontWeight: 900, color: VIO }}>7</span>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const sv = wd(scene, 0, 'seven');
  return (
    <>
      <Chip x={60} y={150} start={wd(scene, 0, 'turn')} color={GRN} size={52}>Your turn!</Chip>
      <VCard w={1800} y={260} sevenAt={sv} start={wd(scene, 0, 'smallest')} />
      <NLabel x={150} y={502} start={wd(scene, 0, 'smallest')} />
      <Odo cx={620} y={460} scale={0.85} wheels={Q6} start={wd(scene, 0, 'smallest')} />
      <NLabel x={150} y={672} start={wd(scene, 0, 'smallest')} plus />
      <Odo cx={620} y={630} scale={0.85} wheels={Q6} start={wd(scene, 0, 'smallest')} />
      <Chip x={1050} y={520} start={sv} color={VIO} soft size={52}>digit sum ÷ 7 ?</Chip>
      <Chip x={1050} y={690} start={sv + 8} color={VIO} soft size={52}>digit sum ÷ 7 ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1250} y={250} sevenAt={0} />
    <NLabel x={150} y={538} />
    <Odo cx={620} y={510} scale={0.7} wheels={Q6} />
    <NLabel x={150} y={678} plus />
    <Odo cx={620} y={650} scale={0.7} wheels={Q6} />
    <Chip x={920} y={550} start={0} color={VIO} soft size={48}>÷ 7 ?</Chip>
    <Chip x={920} y={690} start={0} color={VIO} soft size={48}>÷ 7 ?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wd(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const no = w(0, 'no');
  const rows: LRow[] = [
    { label: '1 reset', v: '8', at: w(0, 'eight'), mark: [no, 'x'] },
    { label: '2 resets', v: '17', at: w(0, 'seventeen'), mark: [no + 4, 'x'] },
    { label: '3 resets', v: '26', at: w(0, 'twenty six'), mark: [no + 8, 'x'] },
    { label: '4 resets', v: '35', at: w(0, 'thirty five'), mark: [w(0, 'yes'), 'ok'] },
  ];
  const t6 = w(3, 'sixty nine', 0, 6);
  const nW = W6('009999', { 1: [[w(1, 'smallest front', 0), '?'], [t6, '6']] }, [2, 3, 4, 5]);
  const tr = w(4, 'seventy');
  const m = W6('069999', { 5: [[tr, '0', true]], 4: [[tr + 3, '0', true]], 3: [[tr + 6, '0', true]], 2: [[tr + 9, '0', true]], 1: [[tr + 12, '7']] });
  return (
    <>
      <Ladder rows={rows} headAt={0} end={L3 + 20} />
      <Label x={100} y={190} start={w(0, 'seven')} end={L2} w={1000} center={false} size={52} weight={900} color={VIO}>the drop must be a multiple of 7</Label>
      <EqSplit x={100} y={330} end={L2} size={64} parts={[[T`35 =`, w(0, 'thirty five')], [T`5 \times 7`, w(0, 'five times seven', 0)]]} lastColor={OK} />
      {/* L2-L4: the odometer */}
      <Win from={L2} to={INF}>
        <NLabel x={150} y={165 + 76 - 34} />
        <Odo cx={FX} y={165} scale={FS} wheels={nW} start={0} />
        <Sum x={FX} y={330} center mod={7} vals={[[w(1, 'thirty six'), 36], [L4, null], [L5, 42]]} />
        <Chip x={100} y={430} start={w(1, 'four nines')} end={L5} color={VIO} size={52}>4 nines</Chip>
        <Chip x={430} y={430} start={w(1, 'is six', 1)} end={L5} color={GRN} soft size={52}>front digit: 6</Chip>
      </Win>
      <EqSplit x={100} y={560} end={L4} size={64} parts={[[T`36 +`, w(2, 'thirty six')], [T`6 =`, w(2, 'plus six', 1)], [T`42`, w(2, 'forty two')]]} lastColor={OK} />
      <Banner x={1480} y={340} value="69999" start={t6 + 24} />
      <Confetti x={1480} y={340} start={t6 + 24} seed={7} />
      <Chime start={lineEnd(scene, 3)} />
      <NLabel x={150} y={430 + 76 - 34} start={L5} plus />
      <Odo cx={FX} y={430} scale={FS} wheels={m} start={L5} />
      <Sum x={FX} y={595} center mod={7} vals={[[w(4, 'digit sum seven', 2), 7]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  void f;
  const t = wd(scene, 0, 'zero');
  return (
    <>
      <Win from={0} to={L3}>
        <Odo cx={700} y={200} scale={1.5} wheels={[{ d: '9', keys: [[t, '0', true]] }]} start={wd(scene, 0, 'wheel')} />
        <Label x={1100} y={280} start={wd(scene, 0, 'digit sum')} size={72} weight={900} color={C.ink} center={false}>digit sum</Label>
        <Chip x={1500} y={275} start={wd(scene, 0, 'hit of nine', 2)} color={VIO} size={72}>−9</Chip>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Label x={960} y={520} start={wd(scene, 1, 'find')} size={64} weight={900} color={C.ink}>count the resets that make the drop fit</Label>
        <Label x={960} y={650} start={wd(scene, 1, 'then')} size={64} weight={900} color={GRN}>→ smallest front digit</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep rolling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-roll': Roll,
  'sol1-drops': Drops,
  'sol1-front': Front,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two stacked odometers n / n + 1 with "?" wheels and green ÷ 5 badges. No answer, no nines.
export const Thumb: React.FC = () => {
  const wheel = (i: number) => (
    <div key={i} style={{ width: 54, height: 86, boxSizing: 'border-box', borderRadius: 12, background: '#333', color: AMB, border: `4px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>?</div>
  );
  const row = (plus: boolean) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 140, flexShrink: 0, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, textAlign: 'right' }}><Tex tex={plus ? 'n+1' : 'n'} size={48} /></div>
      <div style={{ display: 'flex', gap: 5, padding: 12, background: '#1d1f27', borderRadius: 22 }}>{[0, 1, 2, 3, 4, 5].map(wheel)}</div>
      <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '2px 16px', fontSize: 52, flexShrink: 0, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>÷ 5</div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Small', <span key="u" style={{ color: RED }}>or Huge?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40, marginLeft: -50 }}>{row(false)}{row(true)}</div>
    </ThumbFrame>
  );
};

export type { Scene };
void rc;
