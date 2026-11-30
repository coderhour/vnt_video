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

export const SLUG = '2026-11-29-ones-to-2025';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // digit 1s that are counted
const OK = C.green;
const VIO = C.violet; // digit 2s in the variant
const AMB = C.amber;
const RED = C.red;
const GREY = '#b8bdca';
const NEU = '#e8eaf1';
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame of the last spoken word of line i. */
const wl = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return s.lines[i].from + ws[ws.length - 1][1];
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** n frames linearly spread between a and b. */
const spread = (a: number, b: number, n: number, k: number) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1));

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type LitFn = (i: number, ch: string) => number | undefined;

/** One character that can light up (green or violet, bold, a short pulse) or grey out. */
const Ch: React.FC<{ ch: string; size: number; base?: string; litAt?: number; litColor?: string; grey?: boolean; weight?: number }> = ({ ch, size, base = C.ink, litAt, litColor = GRN, grey = false, weight = 800 }) => {
  const f = useCurrentFrame();
  const on = litAt !== undefined && f >= litAt;
  const pulse = on ? 1 + 0.28 * Math.max(0, 1 - (f - (litAt as number)) / 14) : 1;
  return (
    <span style={{ display: 'inline-block', fontSize: size, lineHeight: 1.1, color: on ? litColor : grey ? GREY : base, fontWeight: on ? 900 : weight, transform: `scale(${pulse})`, textShadow: on ? `0 0 16px ${litColor}88` : 'none' }}>{ch}</span>
  );
};

const Digs: React.FC<{ text: string; size: number; base?: string; lit?: LitFn; litColor?: string; greyN?: number; greyAt?: number }> = ({ text, size, base, lit, litColor, greyN = 0, greyAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ whiteSpace: 'nowrap' }}>
      {text.split('').map((ch, i) => (
        <Ch key={i} ch={ch} size={size} base={base} litAt={lit ? lit(i, ch) : undefined} litColor={litColor} grey={i < greyN && f >= greyAt} />
      ))}
    </span>
  );
};

/** A number in a rounded tile. */
const NumTile: React.FC<{ x: number; y: number; w: number; h: number; text: string; size: number; lit?: LitFn; litColor?: string; greyN?: number; greyAt?: number; start?: number; end?: number; border?: string; hi?: number }> = ({
  x, y, w, h, text, size, lit, litColor = GRN, greyN, greyAt, start = 0, end = INF, border = '#cfd4e2', hi = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const hot = f >= hi;
  const p = pop(f, hi, 30);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: NEU, border: `5px solid ${hot ? litColor : border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: hot ? `scale(${1 + 0.06 * Math.max(0, 1.2 - Math.min(1.2, p))})` : 'none' }}>
      <Digs text={text} size={size} lit={lit} litColor={litColor} greyN={greyN} greyAt={greyAt} />
    </div>
  );
};

/** Fixed-pitch rows of digits (a zero-padded column). `starts[i]` = frame row i appears. */
const Rows: React.FC<{ left: number; top: number; step: number; cell: number; size: number; rows: string[]; starts: number[]; end?: number; lit?: (r: number, c: number, ch: string) => number | undefined; litColor?: string; baseColor?: (r: number, c: number) => string | undefined }> = ({
  left, top, step, cell, size, rows, starts, end = INF, lit, litColor = GRN, baseColor,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const n = Math.max(...rows.map((r) => (r === '⋮' ? 0 : r.length)));
  return (
    <>
      {rows.map((r, i) => {
        if (f < starts[i]) return null;
        const o = ease(f, starts[i], 8) * (1 - ease(f, end - 7, 7));
        return (
          <div key={i} style={{ position: 'absolute', left, top: top + i * step, width: n * cell, height: step, display: 'flex', opacity: o, transform: `translateY(${(1 - ease(f, starts[i], 10)) * 10}px)` }}>
            {r === '⋮' ? (
              <div style={{ width: n * cell, textAlign: 'center', fontSize: size, lineHeight: `${step}px`, color: C.muted, fontWeight: 900 }}>⋮</div>
            ) : (
              r.split('').map((ch, c) => (
                <div key={c} style={{ width: cell, textAlign: 'center', lineHeight: `${step}px` }}>
                  <Ch ch={ch} size={size} base={baseColor?.(i, c)} litAt={lit?.(i, c, ch)} litColor={litColor} />
                </div>
              ))
            )}
          </div>
        );
      })}
    </>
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dim?: [number, number]; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, dim, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const dimmed = dim && f >= dim[0] ? 1 - ease(f, dim[0], 10) * (1 - dim[1]) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dimmed, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dash?: boolean; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, dash = false, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${dash ? 5 : 6}px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: dash ? 18 : 30, boxShadow: dash ? 'none' : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

/** `?` that flips to the answer at `at` (green, pops). */
const Reveal: React.FC<{ at: number; answer: string; size: number; color?: string }> = ({ at: t, answer, size, color = OK }) => {
  const f = useCurrentFrame();
  if (f < t) return <Tex tex="?" size={size} color={GRN} />;
  return <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.25, pop(f, t))})` }}><Tex tex={answer} size={size * 1.12} color={color} /></span>;
};

/** A dashed or solid outline around a block (a bracket over a group of digits). */
const Frame: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string; dash?: boolean; fill?: string }> = ({ x, y, w, h, start, end = INF, color, dash = true, fill = 'transparent' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: 18, background: fill, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- the number strip: 1, 2, 3, ..., 10, 11, 12, ..., 2024, 2025 ----------
const STRIP = ['1', '2', '3', '…', '10', '11', '12', '…', '2024', '2025'];
const Strip: React.FC<{ tiles?: string[]; cx: number; y: number; scale?: number; drift?: number; digit?: string; color?: string; start?: number; litAt?: number }> = ({
  tiles = STRIP, cx, y, scale = 1, drift = 0, digit = '1', color = GRN, start = 0, litAt = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 940, top: y, width: 1880, display: 'flex', justifyContent: 'center', gap: 12, transformOrigin: '50% 0', transform: `translateX(${drift}px) scale(${scale})`, opacity: ease(f, start, 8) }}>
      {tiles.map((t, i) => {
        const gap = t === '…';
        return (
          <div key={i} style={{ minWidth: gap ? 60 : 96, height: 120, padding: gap ? 0 : '0 16px', boxSizing: 'border-box', borderRadius: 20, background: gap ? 'transparent' : NEU, border: gap ? 'none' : '5px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {gap ? <span style={{ fontSize: 72, fontWeight: 900, color: C.muted }}>…</span> : <Digs text={t} size={76} lit={(_i, ch) => (ch === digit ? litAt : undefined)} litColor={color} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const QY = 380; // question card y (intro and question share it, so the card does not jump)
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number }> = ({ x = 60, y = QY, w, sz, start = 0, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      Rosa writes all the whole numbers {mk(m1, 'from 1 to 2025')}. How many times does she write {mk(m2, 'the digit 1')}?
    </div>
  );
};
const CHOICES = ['613', '1600', '1603', '1613', '1623'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; w?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, w, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? GRN : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- leftover grid 2000..2025 ----------
const nums = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const LEFT = nums(2000, 2025);
const Grid: React.FC<{ x: number; y: number; per: number; tw: number; th: number; gap: number; size: number; start?: number; start2?: number; end?: number; lit?: (n: number, d: number, ch: string) => number | undefined; litColor?: string; greyAt?: number; greyN?: number; box?: [number, number, string][] }> = ({
  x, y, per, tw, th, gap, size, start = 0, start2, end = INF, lit, litColor = GRN, greyAt, greyN = 2, box = [],
}) => (
  <>
    {LEFT.map((n, k) => {
      const col = k % per, row = Math.floor(k / per);
      const hi = box.find(([a]) => a === n);
      return (
        <NumTile key={n} x={x + col * (tw + gap)} y={y + row * (th + gap)} w={tw} h={th} text={String(n)} size={size} start={row === 0 || start2 === undefined ? start : start2} end={end}
          lit={lit ? (d, ch) => lit(n, d, ch) : undefined} litColor={litColor} greyN={greyAt === undefined ? 0 : greyN} greyAt={greyAt} hi={hi ? hi[1] : INF} border={hi ? hi[2] : undefined} />
      );
    })}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardAt = scene.frames - 44;
  return (
    <>
      <Strip cx={960} y={110} drift={40 - (f / scene.frames) * 90} />
      <Chip x={960} y={265} center start={wf(scene, 0, 'how many')} color={GRN} size={56}>Guess first!</Chip>
      <QCard w={1800} sz={52} start={cardAt} />
      <ChoiceRow x={60} y={QY + 235} size={52} start={cardAt + 6} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 2, 'six hundred thirteen'), ...[0, 1, 2, 3].map((n) => wf(scene, 2, 'one thousand', 0, 0, n))];
  return (
    <>
      <Strip cx={960} y={110} scale={1 - 0.4 * k} drift={-50} />
      <QCard w={1800} sz={52} start={-100} m1={wf(scene, 1, 'from one to')} m2={wf(scene, 1, 'the digit')} />
      <ChoiceRow x={60} y={QY + 235} size={52} start={-100} pulses={pulses} />
    </>
  );
};

// ---------- asked: 11 holds two ones, 111 three ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'eleven'), a2 = wf(scene, 0, 'two ones');
  const b = wf(scene, 0, 'one hundred eleven'), b2 = wf(scene, 0, 'holds three', 1);
  const lit1 = (_d: number, ch: string) => (ch === '1' ? a2 : undefined);
  const lit2 = (_d: number, ch: string) => (ch === '1' ? b2 : undefined);
  return (
    <>
      <NumTile x={300} y={190} w={440} h={230} text="11" size={170} start={a} lit={lit1} hi={a2} />
      <Chip x={520} y={470} center start={a2} color={GRN} size={72}>× 2</Chip>
      <NumTile x={1100} y={190} w={560} h={230} text="111" size={170} start={b} lit={lit2} hi={b2} />
      <Chip x={1380} y={470} center start={b2} color={GRN} size={72}>× 3</Chip>
      <Label x={960} y={640} start={wf(scene, 0, 'every single')} size={64} weight={900}>count digits, not numbers</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={470} size={48} w={1240} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the zero-padded column ----------
const L3C = 380; // left edge of the three digit columns (H T O), cell 100 px
const CELL = 100;
const HEAD_Y = 140;
const TOP = 205;
const STEP = 64;
const colX = (c: number, left = L3C) => left + c * CELL + CELL / 2;
const PAD_ROWS = ['000', '001', '002', '⋮', '110', '111', '112', '⋮', '998', '999'];
const HeadRow: React.FC<{ labels: string[]; left: number; start: number; end?: number }> = ({ labels, left, start, end = INF }) => (
  <>
    {labels.map((t, i) => (
      <Label key={i} x={colX(i, left)} y={HEAD_Y} start={start} end={end} size={48} color={C.muted} weight={900}>{t}</Label>
    ))}
  </>
);
const Slots: React.FC<{ y: number; start: number; end?: number; digits: [string, number][]; greyDigits?: number[] }> = ({ y, start, end = INF, digits, greyDigits = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {[0, 1, 2].map((c) => {
        const d = digits[c];
        const shown = d && f >= d[1];
        return (
          <div key={c} style={{ position: 'absolute', left: L3C + c * CELL + 4, top: y, width: CELL - 8, height: 104, boxSizing: 'border-box', borderRadius: 18, border: '5px solid #cfd4e2', background: shown ? NEU : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
            {shown && <Ch ch={d[0]} size={72} base={greyDigits.includes(c) ? GREY : C.ink} weight={900} />}
          </div>
        );
      })}
    </>
  );
};

const Pad: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const f = useCurrentFrame();
  // L4: one column at a time
  const bandAt = [wf(scene, 3, 'a one'), wf(scene, 3, 'times'), wf(scene, 3, 'each place', 0, 0, 1)];
  const hundred = wf(scene, 3, 'one hundred');
  const names = ['ones', 'tens', 'hundreds'];
  const bandCols = [2, 1, 0];
  const n = PAD_ROWS.length;
  return (
    <>
      <HeadRow labels={['H', 'T', 'O']} left={L3C} start={wf(scene, 0, 'three digits')} />
      {/* L1 */}
      <Slots y={TOP + 5} start={wf(scene, 0, 'three digits')} end={L3} digits={[]} />
      <EqSplit x={950} y={225} end={L2} parts={[[W('every number below'), wf(scene, 0, 'every number')], [W('1000'), wf(scene, 0, 'one thousand')]]} size={64} />
      <Label x={950} y={320} center={false} start={wf(scene, 0, 'three digits')} end={L2} size={60} color={GRN} weight={900}>→ 3 digits</Label>
      {/* L2: 7 -> 007, 42 -> 042 */}
      <Win from={L2 - 1} to={L3}>
        <Slots y={TOP + 5} start={L2 - 1} digits={[['0', wf(scene, 1, 'two zeros')], ['0', wf(scene, 1, 'two zeros')], ['7', wf(scene, 1, 'seven')]]} greyDigits={[0, 1]} />
        <Slots y={TOP + 155} start={wf(scene, 1, 'forty-two')} digits={[['0', wf(scene, 1, 'one zero')], ['4', wf(scene, 1, 'forty-two')], ['2', wf(scene, 1, 'forty-two', 0, 10)]]} greyDigits={[0]} />
        <Chip x={950} y={TOP + 85} start={wf(scene, 1, 'never add')} color={GRN} soft size={52}>zeros add no 1s</Chip>
      </Win>
      {/* L3: the whole list */}
      <Rows left={L3C} top={TOP} step={STEP} cell={CELL} size={64} rows={PAD_ROWS}
        starts={PAD_ROWS.map((_, i) => (i < 8 ? wf(scene, 2, 'from zero') + i * 3 : wf(scene, 2, 'nine hundred') + (i - 8) * 5))}
        lit={(r, c, ch) => (ch === '1' && f >= L4 ? [bandAt[0], bandAt[1], bandAt[2]][2 - c] : undefined)} />
      <EqSplit x={950} y={420} parts={[[W('1000 numbers'), wf(scene, 2, 'one thousand numbers')]]} size={64} end={L4} />
      <Label x={950} y={510} center={false} start={wf(scene, 2, 'zero holds')} end={L4} size={60} color={GRN} weight={900}>000 holds no 1s</Label>
      {/* L4: each place, all ten digits take equal turns */}
      {bandCols.map((c, k) => (
        <Frame key={k} x={L3C + c * CELL + 2} y={TOP - 8} w={CELL - 4} h={n * STEP + 16} start={bandAt[k]} end={k === 2 ? L5 : bandAt[k + 1]} color={GRN} dash={false} fill="rgba(12,194,129,0.10)" />
      ))}
      <Label x={950} y={TOP - 5} center={false} start={wf(scene, 3, 'ten digits')} end={L5} size={52} weight={900}>10 digits</Label>
      <Label x={1290} y={TOP - 5} center={false} start={wf(scene, 3, 'equal turns')} end={L5} size={52} weight={900} color={C.muted}>equal turns</Label>
      <Win from={wf(scene, 3, 'ten digits')} to={L5}>
        {nums(0, 9).map((d) => (
          <div key={d} style={{ position: 'absolute', left: 950 + d * 90, top: TOP + 80, width: 80, height: 96, boxSizing: 'border-box', borderRadius: 16, background: NEU, border: `5px solid ${d === 1 && f >= wf(scene, 3, 'a one') ? GRN : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Ch ch={String(d)} size={60} litAt={d === 1 ? wf(scene, 3, 'a one') : undefined} weight={900} />
          </div>
        ))}
      </Win>
      {bandCols.map((_, k) => (
        <Chip key={k} x={950} y={TOP + 230 + k * 92} start={k === 0 ? hundred : bandAt[k]} end={L5} color={GRN} soft size={52}>{names[k]}: 100</Chip>
      ))}
      {/* L5 */}
      <EqSplit x={950} y={600} size={72} parts={[[T`3 \times`, wf(scene, 4, 'three places')], [T`100 =`, wf(scene, 4, 'one hundred')], [T`300`, wf(scene, 4, 'three hundred')]]} lastColor={OK} />
      <Chip x={1550} y={625} start={wf(scene, 4, 'nine hundred')} color={GRN} soft size={52}>1 to 999</Chip>
    </>
  );
};

// ---------- solution 1: the 1000-1999 block ----------
const L4C = L3C - CELL; // four columns: Th H T O
const SEC_ROWS = ['1000', '1001', '1002', '1003', '⋮', '1997', '1998', '1999'];
const Second: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  const thLit = wf(scene, 1, 'starts with');
  const same = wf(scene, 0, 'last three');
  return (
    <>
      <HeadRow labels={['Th', 'H', 'T', 'O']} left={L4C} start={0} />
      <Rows left={L4C} top={TOP} step={STEP} cell={CELL} size={64} rows={SEC_ROWS}
        starts={SEC_ROWS.map((_, i) => (i < 5 ? wf(scene, 0, 'one thousand') + i * 3 : wf(scene, 0, 'one thousand', 0, 0, 1) + (i - 5) * 6))}
        lit={(_r, c, ch) => (c === 0 && ch === '1' ? thLit : undefined)} />
      <Frame x={L3C + 2} y={TOP - 8} w={3 * CELL - 4} h={SEC_ROWS.length * STEP + 16} start={same} color={VIO} />
      <Frame x={L4C + 2} y={TOP - 8} w={CELL - 4} h={SEC_ROWS.length * STEP + 16} start={thLit} color={GRN} dash={false} fill="rgba(12,194,129,0.10)" />
      <Label x={950} y={225} center={false} start={wf(scene, 0, 'same list')} size={56} color={VIO} weight={900} w={850}>last 3 digits: the same list</Label>
      <Chip x={950} y={400} start={wf(scene, 1, 'three hundred')} color={VIO} soft size={56}>300</Chip>
      <Chip x={950} y={500} start={wf(scene, 1, 'one thousand')} color={GRN} soft size={56}>1000</Chip>
      <EqSplit x={950} y={650} size={62} parts={[[T`300 +`, wf(scene, 2, 'three hundred')], [T`300 +`, wf(scene, 2, 'three hundred', 0, 0, 1)], [T`1000 =`, wf(scene, 2, 'one thousand')], [T`1600`, wf(scene, 2, 'six hundred')]]} lastColor={OK} />
      <Chip x={950} y={745} start={wl(scene, 2) - 20} color={GRN} soft size={52}>1 to 1999</Chip>
      <span style={{ display: 'none' }}>{f + L2}</span>
    </>
  );
};

// ---------- solution 1: the leftovers 2000..2025 ----------
const GX = 66, GW = 132, GH = 88, GG = 6;
const Left1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const onesAt = [0, 1, 2].map((k) => wf(scene, 1, 'two thousand', 0, 0, k));
  const t0 = wf(scene, 2, 'two thousand ten', 0, 0), t1 = wf(scene, 2, 'nineteen');
  const lit = (n: number, d: number, ch: string) => {
    if (ch !== '1') return undefined;
    if (d === 3 && [2001, 2011, 2021].includes(n)) return onesAt[[2001, 2011, 2021].indexOf(n)];
    if (d === 2 && n >= 2010 && n <= 2019) return spread(t0, t1, 10, n - 2010);
    return undefined;
  };
  const end = at(scene, 5) + scene.lines[5].frames - 6; // after the last word
  const rev = at(scene, 5) + 62; // onset of "thirteen"
  return (
    <>
      <Win from={0}>
        <div style={{ position: 'absolute', left: 60, top: 128, border: `5px solid ${GRN}`, borderRadius: 18, padding: '2px 22px', fontSize: 56, fontWeight: 900, background: '#fff' }}>1600</div>
      </Win>
      <Grid x={GX} y={240} per={13} tw={GW} th={GH} gap={GG} size={50} start={wf(scene, 0, 'two thousand')} start2={wf(scene, 0, 'twenty-five')} lit={lit}
        greyAt={wf(scene, 0, 'the two')} box={[[2011, wf(scene, 3, 'two thousand eleven'), GRN]]} />
      {/* L3 brackets over 2010..2019 (row 1: 2010-2012, row 2: 2013-2019) */}
      <Frame x={GX + 10 * (GW + GG) - 6} y={240 - 6} w={3 * (GW + GG) + 6} h={GH + 12} start={t0} color={GRN} />
      <Frame x={GX - 6} y={240 + GH + GG - 6} w={7 * (GW + GG) + 6} h={GH + 12} start={t0} color={GRN} />
      <Chip x={GX + 11 * (GW + GG) + GW / 2} y={150} center start={wf(scene, 3, 'two ones')} color={GRN} size={52}>2 ones</Chip>
      <Chip x={100} y={470} start={wf(scene, 1, "that's three")} color={GRN} soft size={52}>ones place: 3</Chip>
      <Chip x={720} y={470} start={wf(scene, 2, "that's ten")} color={GRN} soft size={52}>tens place: 10</Chip>
      <EqSplit x={420} y={590} size={76} parts={[[T`1600 +`, wf(scene, 4, 'one thousand six hundred')], [T`3 +`, wf(scene, 4, 'plus three', 1)], [T`10 =`, wf(scene, 4, 'plus ten', 1)], [<Reveal key="r" at={rev} answer="1613" size={76} />, wf(scene, 4, 'many times')]]} />
      <ChoiceRow x={140} y={720} size={52} start={L6} greenAt={end} />
      <Confetti x={1500} y={620} start={rev} seed={4} />
      <Chime start={end} />
      <span style={{ display: 'none' }}>{f + L5}</span>
    </>
  );
};

// ---------- solution 2: one place at a time ----------
const RT = (k: number) => [178, 346, 508, 618][k];
const TX = 380;
const PLACES = ['Ones', 'Tens', 'Hundreds', 'Thousands'];
const CountCell: React.FC<{ k: number; value: string; start: number }> = ({ k, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 1500, top: RT(k) + 8, width: 340, textAlign: 'center', fontSize: 84, lineHeight: 1, fontWeight: 900, color: OK, transform: `scale(${Math.min(1.15, pop(f, start))})` }}>{value}</div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L9 = at(scene, 8);
  const f = useCurrentFrame();
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const rowStart = [t(1, 'last column'), t(3, 'next column'), t(5, 'third column'), t(6, 'front column')];
  return (
    <>
      <Win from={0} to={L9}>
        {[1, 2, 3].map((k) => <div key={k} style={{ position: 'absolute', left: 50, top: RT(k) - 12, width: 1820, height: 4, background: C.line }} />)}
        <Label x={60} y={125} center={false} start={0} size={48} color={C.muted} weight={900}>Place</Label>
        <Label x={TX} y={125} center={false} start={0} size={48} color={C.muted} weight={900}>Which numbers</Label>
        <Label x={1670} y={125} start={0} size={48} color={C.muted} weight={900}>Count</Label>
        {PLACES.map((p, k) => (
          <Label key={p} x={60} y={RT(k) + 4} center={false} start={rowStart[k]} size={56} weight={900} color={GRN}>{p}</Label>
        ))}
        {/* Ones */}
        <EqSplit x={TX} y={RT(0)} size={58} parts={[[T`1,`, t(1, 'one eleven')], [T`11,`, t(1, 'eleven')], [T`21,`, t(1, 'twenty-one')], [T`\ldots,`, t(1, 'all the way')], [T`2021`, t(1, 'two thousand')]]} />
        <Chip x={1040} y={RT(0) + 4} start={t(1, 'every ten')} color={GRN} soft size={50}>1 in every 10</Chip>
        <EqSplit x={TX} y={RT(0) + 72} size={56} end={t(2, 'count the first')} parts={[[T`2021`, t(2, 'two thousand')], [T`- 1 =`, t(2, 'minus')], [T`2020`, t(2, 'two thousand', 0, 0, 1)]]} />
        <Chip x={900} y={RT(0) + 72} start={t(2, 'two hundred two')} end={t(2, 'count the first')} color={GRN} soft size={48}>202 jumps of 10</Chip>
        <EqSplit x={TX} y={RT(0) + 72} size={56} parts={[[T`202 + 1 =`, t(2, 'count the first')], [T`203`, t(2, 'two hundred', 0, 0, 1)]]} lastColor={OK} />
        <CountCell k={0} value="203" start={t(2, 'two hundred', 0, 0, 1)} />
        {/* Tens */}
        <EqSplit x={TX} y={RT(1)} size={56} parts={[[W('10–19 in every full hundred'), t(3, 'ten to nineteen')]]} />
        <EqSplit x={TX} y={RT(1) + 72} size={56} end={t(4, 'adds ten')} parts={[[T`20 \times 10 =`, t(3, 'twenty full')], [T`200`, t(3, 'two hundred')]]} />
        <Chip x={900} y={RT(1) + 72} start={t(4, 'two thousand ten')} color={GRN} soft size={48}>+ 2010–2019</Chip>
        <EqSplit x={TX} y={RT(1) + 72} size={56} parts={[[T`200 + 10 =`, t(4, 'adds ten')], [T`210`, t(4, 'two hundred')]]} lastColor={OK} />
        <CountCell k={1} value="210" start={t(4, 'two hundred')} />
        {/* Hundreds */}
        <EqSplit x={TX} y={RT(2)} size={56} parts={[[W('100–199,'), t(5, 'one hundred')], [W('1100–1199'), t(5, 'and one thousand')]]} />
        <CountCell k={2} value="200" start={t(5, 'two hundred')} />
        {/* Thousands */}
        <EqSplit x={TX} y={RT(3)} size={56} parts={[[W('1000–1999'), t(6, 'one thousand')]]} />
        <CountCell k={3} value="1000" start={t(6, "that's one thousand", 1)} />
        {/* Total */}
        <EqSplit x={60} y={735} size={62} parts={[[T`203 +`, t(7, 'two hundred three')], [T`210 +`, t(7, 'two hundred ten')], [T`200 +`, t(7, 'plus two hundred', 1)], [T`1000 =`, t(7, 'one thousand')], [T`1613`, t(7, 'thirteen')]]} lastColor={OK} />
        <Chip x={1180} y={730} start={t(7, 'again')} color={OK} soft size={52}>✓ same answer</Chip>
      </Win>
      <Card x={300} y={230} w={1320} h={470} start={L9} color={GRN} />
      <Label x={960} y={285} start={L9 + 8} size={72} weight={900}>When to use it</Label>
      <Label x={960} y={410} start={t(8, 'the list stops')} size={60}>the list stops at an awkward number</Label>
      <Chip x={960} y={540} center start={t(8, 'like two thousand')} color={GRN} size={64}>like 2025</Chip>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// ---------- traps ----------
const TH = 140; // header chips y
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const heads: [string, number, number][] = [
    ['A  613', t(0, 'six hundred thirteen', 2), L2],
    ['B  1600', t(2, 'six hundred', 1), L4],
    ['C  1603', t(4, 'six hundred three', 2), L5],
    ['E  1623', t(5, 'twenty-three'), INF],
  ];
  const hx = [100, 520, 980, 1440];
  const mini: [string, string][] = [['Ones', '203'], ['Tens', '210'], ['Hundreds', '200'], ['Thousands', '1000']];
  const gridLit = (n: number, d: number, ch: string) => (ch === '1' && !(d <= 1) ? t(3, 'thirteen') : undefined);
  const gridLitC = (n: number, d: number, ch: string) => (ch === '1' && d === 2 && n >= 2010 && n <= 2019 ? t(4, 'two thousand ten') : undefined);
  return (
    <>
      {heads.map(([txt, s, e], k) => (
        <Chip key={k} x={hx[k]} y={TH} start={s} color={RED} size={56} dim={[k < 3 ? heads[k + 1][1] : INF, 0.35]}>{txt}</Chip>
      ))}
      <Card x={100} y={235} w={1720} h={580} start={0} />
      {/* A */}
      <Win from={0} to={L2}>
        {mini.map(([p, v], k) => (
          <EqSplit key={p} x={150} y={265 + k * 74} size={62} parts={[[W(`${p}: ${v}`), t(0, 'leaves out', 0, k * 4)]]} color={k === 3 ? RED : C.ink} />
        ))}
        <Frame x={130} y={265 + 3 * 74 - 6} w={650} h={78} start={t(0, 'thousands place')} color={RED} />
        <EqSplit x={900} y={285} size={58} parts={[[T`203 + 210 + 200 =`, t(0, 'leaves out')], [T`613`, t(0, 'thousands place')]]} />
        <Rows left={1000} top={400} step={66} cell={58} size={56} rows={['1000', '1001', '⋮', '1999']} starts={[t(1, 'one thousand'), t(1, 'one thousand', 0, 3), t(1, 'one thousand', 0, 6), t(1, 'nine hundred')]}
          lit={(_r, c, ch) => (c === 0 && ch === '1' ? t(1, 'start with') : undefined)} />
        <Label x={1280} y={510} center={false} start={t(1, 'ones gone')} size={52} color={RED} weight={900}>1000 ones gone!</Label>
      </Win>
      {/* B */}
      <Win from={L2} to={L4}>
        <EqSplit x={150} y={285} size={60} parts={[[T`1 \text{ to }`, t(2, 'stopped at')], [T`1999`, t(2, 'ninety-nine')], [T`\rightarrow 1600`, t(2, 'ninety-nine', 0, 10)]]} />
        <Grid x={200} y={400} per={9} tw={150} th={84} gap={11} size={48} start={t(3, 'last twenty-six')} lit={gridLit} />
        <EqSplit x={200} y={706} size={62} parts={[[W('26 numbers,'), t(3, 'last twenty-six')], [W('13 ones'), t(3, 'thirteen')]]} />
      </Win>
      {/* C */}
      <Win from={L4} to={L5}>
        <EqSplit x={150} y={285} size={60} parts={[[T`1600 + 3 =`, t(4, 'leaves out')], [T`1603`, t(4, 'leaves out', 0, 8)]]} />
        <Grid x={200} y={400} per={9} tw={150} th={84} gap={11} size={48} start={t(4, 'tens place')} lit={gridLitC}
          box={[]} />
        <Frame x={355} y={489} w={1289} h={96} start={t(4, 'two thousand ten')} color={RED} />
        <Frame x={194} y={584} w={323} h={96} start={t(4, 'two thousand ten')} color={RED} />
        <Label x={200} y={690} center={false} start={t(4, 'two thousand nineteen')} size={52} weight={900} color={RED}>tens place of 2010–2019: missing</Label>
      </Win>
      {/* E */}
      <Win from={L5}>
        <EqSplit x={150} y={285} size={60} parts={[[T`1600 + 3 +`, t(5, 'counts that')], [T`20 =`, t(5, 'twenty ones')], [T`1623`, t(5, 'twenty ones', 0, 12)]]} />
        <Chip x={150} y={420} start={t(5, 'tens place')} color={GRN} soft size={52}>tens place: 10</Chip>
        <Chip x={150} y={530} start={t(5, 'twice')} color={RED} soft size={52}>tens place again: 10</Chip>
        <Label x={150} y={665} center={false} start={t(5, 'where there')} size={56} weight={900} color={RED}>20 ones, only 10 there</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const q2 = wf(scene, 1, 'this time');
  const two = wf(scene, 1, 'digit two');
  return (
    <>
      <Chip x={60} y={140} start={0} color={VIO} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 250, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.4 }}>
        <VFade at={0}>Rosa writes 1 to 2025 again. </VFade>
        <VFade at={q2}>How many times does she write <span style={{ background: 'rgba(123, 97, 255, 0.16)', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>the digit 2</span>?</VFade>
      </div>
      <Strip cx={960} y={560} tiles={['1', '2', '3', '…', '12', '…', '2024', '2025']} digit="2" color={VIO} litAt={two} start={q2} />
    </>
  );
};
const VFade: React.FC<{ at: number; children: React.ReactNode }> = ({ at: t, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, t, 10) }}>{children}</span>;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={VIO} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 250, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Rosa writes 1 to 2025 again. How many times does she write <span style={{ color: VIO, fontWeight: 900 }}>the digit 2</span>?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const end = at(scene, 5) + scene.lines[5].frames - 6;
  const rev = at(scene, 5) + 30; // onset of "thirty-five"
  const twoLit = t(0, 'a two');
  const tensAt = (n: number) => spread(t(3, 'two thousand', 0, 0, 0), t(3, 'two thousand', 0, 0, 1) + 20, 6, n - 2020);
  const onesAt = [2002, 2012, 2022].map((_, k) => t(3, 'two thousand', 0, 0, 2 + k));
  const lit = (n: number, d: number, ch: string) => {
    if (ch !== '2') return undefined;
    if (d === 0) return f < L4 ? t(2, 'a two') + spread(0, 24, 26, n - 2000) : undefined;
    if (d === 2 && n >= 2020) return tensAt(n);
    if (d === 3 && [2002, 2012, 2022].includes(n)) return onesAt[[2002, 2012, 2022].indexOf(n)];
    return undefined;
  };
  return (
    <>
      {/* L1-L2: blocks */}
      <Win from={0} to={L3}>
        <HeadRow labels={['H', 'T', 'O']} left={100} start={0} />
        <Rows left={100} top={TOP} step={STEP} cell={CELL} size={64} rows={PAD_ROWS}
          starts={PAD_ROWS.map((_, i) => (i < 8 ? t(0, 'use the blocks') + i * 3 : t(0, 'nine hundred') + (i - 8) * 5))}
          lit={(_r, c, ch) => (ch === '2' ? twoLit : undefined)} litColor={VIO} />
        <Chip x={1000} y={215} start={t(0, 'three hundred')} color={VIO} soft size={60}>300</Chip>
        <HeadRow labels={['Th', 'H', 'T', 'O']} left={520} start={t(0, 'next block')} />
        <Rows left={520} top={TOP} step={STEP} cell={CELL} size={64} rows={SEC_ROWS}
          starts={SEC_ROWS.map((_, i) => (i < 5 ? t(0, 'next block') + i * 3 : t(1, 'nine hundred') + (i - 5) * 5))}
          lit={(_r, c, ch) => (ch === '2' ? twoLit + 30 : undefined)} litColor={VIO} />
        <Chip x={1000} y={320} start={t(0, 'three hundred', 0, 0, 1)} color={VIO} soft size={60}>+ 300</Chip>
        <Frame x={522} y={TOP - 8} w={CELL - 4} h={SEC_ROWS.length * STEP + 16} start={t(1, 'ones not')} color={MET} />
        <Chip x={1000} y={430} start={t(1, 'not twos')} color={MET} soft size={52}>no 2s here</Chip>
        <EqSplit x={1000} y={545} size={66} parts={[[T`300 + 300 =`, t(1, 'so up to')], [T`600`, t(1, 'six hundred')]]} lastColor={OK} />
        <Chip x={1000} y={650} start={t(1, 'one thousand nine')} color={GRN} soft size={52}>1 to 1999</Chip>
      </Win>
      {/* L3-L6: leftovers */}
      <Win from={L3} to={INF}>
        <div style={{ position: 'absolute', left: 60, top: 128, border: `5px solid ${VIO}`, borderRadius: 18, padding: '2px 22px', fontSize: 56, fontWeight: 900, background: '#fff' }}>600</div>
        <Grid x={GX} y={240} per={13} tw={GW} th={GH} gap={GG} size={50} start={t(2, 'all twenty-six', 0, -6)} lit={lit} litColor={VIO}
          greyAt={L4} />
        <Chip x={100} y={470} start={t(2, 'twenty-six')} color={VIO} soft size={52}>26 numbers</Chip>
        <Chip x={560} y={470} start={t(2, 'with a two', 2)} color={VIO} size={52}>26 twos</Chip>
        <Frame x={GX + 7 * (GW + GG) - 6} y={240 + GH + GG - 6} w={6 * (GW + GG) + 6} h={GH + 12} start={t(3, 'two thousand twenty')} color={VIO} />
        <Chip x={1000} y={470} start={t(3, "that's six", 1)} color={VIO} soft size={52}>tens place: 6</Chip>
        <Chip x={1420} y={470} start={wl(scene, 3)} color={VIO} soft size={52}>ones place: 3</Chip>
        <EqSplit x={420} y={590} size={76} parts={[[T`600 +`, t(4, 'six hundred')], [T`26 +`, t(4, 'twenty-six')], [T`6 +`, t(4, 'plus six', 1)], [T`3 =`, t(4, 'plus three', 1)], [<Reveal key="r" at={rev} answer="635" size={76} />, t(4, 'many twos')]]} />
        <Confetti x={1500} y={640} start={rev} seed={8} />
        <Badge x={1560} y={720} value="635" start={rev} />
      </Win>
      <Chime start={end} />
      <span style={{ display: 'none' }}>{f + L2 + L5}</span>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={230} start={wf(scene, 0, 'count each')} size={76} weight={900}>Count each place</Label>
    <Label x={960} y={360} start={wf(scene, 0, 'full blocks')} size={64} weight={900} color={GRN}>Full blocks: equal turns</Label>
    <Label x={960} y={490} start={wf(scene, 0, 'then check')} size={64} weight={900} color={VIO}>Then check the leftovers</Label>
    <SignOff start={at(scene, 1, 0.1)} text="Try your birth year: count the ones up to it. Happy tallying!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pad': Pad,
  'sol1-second': Second,
  'sol1-left': Left1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): 1 ... 11 ... 111 ... 2025 with every 1 glowing. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['11 Counts', <span key="u" style={{ color: RED }}>Twice!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      {['1', '11', '111', '2025'].map((t, i) => (
        <div key={i} style={{ width: i === 3 ? 440 : 300 + i * 40, height: 112, boxSizing: 'border-box', borderRadius: 24, background: NEU, border: '6px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Digs text={t} size={92} lit={(_i, ch) => (ch === '1' ? 0 : undefined)} />
        </div>
      ))}
      <div style={{ position: 'absolute', right: 6, top: 14, width: 120, height: 120, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 86, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.25)', transform: 'rotate(8deg)' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
