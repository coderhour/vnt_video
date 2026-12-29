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

export const SLUG = '2026-12-24-jade-fifteen-stickers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the digit 1
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = flat(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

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

/** A group shown from `from` up to `to`, cut hard so the stage is never empty between two groups. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  return f < from || f >= to ? null : <>{children}</>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A row of round "1" dots, each popping at its own frame. */
const Dots: React.FC<{ x: number; y: number; starts: number[]; color: string; d?: number; gap?: number; text?: string; end?: number; lastColor?: string }> = ({ x, y, starts, color, lastColor = color, d = 64, gap = 14, text = '1', end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {starts.map((s, i) => {
        if (f < s) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (d + gap), top: y, width: d, height: d, borderRadius: '50%', background: i === starts.length - 1 ? lastColor : color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, s))})`, opacity: 1 - ease(f, end - 7, 7) }}>{text}</div>
        );
      })}
    </>
  );
};
// ---------- the sticker stacks ----------
/** Stickers used of each digit on pages 1..p. */
const used = (p: number) => {
  const u = Array<number>(10).fill(0);
  for (let n = 1; n <= p; n++) for (const ch of String(n)) u[Number(ch)]++;
  return u;
};
const SH = 150; // height of a full stack
/** Ten stacks, one slab per sticker: `page` = [frame, last page numbered] steps (cut from one to the next). 292 px high. */
const Stacks: React.FC<{ x: number; y: number; n?: number; pitch?: number; digits?: number[]; page?: [number, number][]; tag?: (d: number) => string; tagAt?: number; tagEnd?: number; glowAt?: number; alertAt?: number; start?: number; end?: number }> = ({
  x, y, n = 15, pitch = 144, digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], page = [], tag = () => `×${n}`, tagAt = INF, tagEnd = INF, glowAt = INF, alertAt = INF, start = -20, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const step = page.filter(([t]) => f >= t).pop();
  const u = used(step ? step[1] : 0);
  const w = pitch - 16;
  const ph = SH / n;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {digits.map((d, i) => {
        const left = n - u[d];
        const al = d === 1 && f >= alertAt;
        const gl = d === 1 && f >= glowAt;
        const col = al ? RED : gl ? GRN : VIO;
        return (
          <div key={d} style={{ position: 'absolute', left: i * pitch, top: 0, width: w, height: 292 }}>
            {left <= 0 && <div style={{ position: 'absolute', inset: `0 0 ${292 - SH}px 0`, boxSizing: 'border-box', border: `4px dashed ${al ? RED : '#c4cada'}`, borderRadius: 14 }} />}
            {Array.from({ length: Math.max(0, left) }, (_, k) => (
              <div key={k} style={{ position: 'absolute', left: 0, width: w, top: SH - (k + 1) * ph, height: ph - 2, borderRadius: 4, background: col, opacity: k % 2 ? 0.55 : 0.8 }} />
            ))}
            <div style={{ position: 'absolute', left: w / 2 - 38, top: SH + 8, width: 76, height: 76, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `5px solid ${al ? RED : gl ? GRN : '#c4cada'}`, color: al ? RED : gl ? GRN : C.ink, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
            {f >= tagAt && f < tagEnd && <div style={{ position: 'absolute', left: -10, right: -10, top: SH + 86, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.15, color: C.muted, opacity: ease(f, tagAt, 8) }}>{tag(d)}</div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scrapbook pages ----------
/** A page with its number in stickers; `_` = a sticker still missing; `swap` = replaces the tile before it, no entrance. `lits` = [character, colour, frame]. */
const PageTile: React.FC<{ x: number; y: number; s: string; w?: number; h?: number; font?: number; start?: number; end?: number; lits?: [number, string, number][]; color?: string; swap?: boolean }> = ({
  x, y, s, w = 250, h = 160, font = 110, start = -20, end = INF, lits = [], color = '#cfd4e2', swap = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900, color: C.ink, opacity: swap ? 1 : ease(f, start, 6), transform: swap ? 'none' : `scale(${Math.min(1, 0.9 + 0.1 * pop(f, start))})` }}>
      {s.split('').map((ch, i) => {
        const col = lits.find(([k, , fr]) => k === i && f >= fr)?.[1];
        return (
          <span key={i} style={{ padding: '0 5px', borderRadius: 14, lineHeight: 1.15, background: col ? col + '29' : 'transparent', color: col ?? C.ink, outline: col ? `4px solid ${col}` : 'none', margin: '0 3px' }}>
            {ch === '_' ? <span style={{ position: 'relative', top: font * -0.1, display: 'inline-block', width: font * 0.5, height: font * 0.72, border: '4px dashed #a9b1c4', borderRadius: 12, verticalAlign: 'middle', boxSizing: 'border-box' }} /> : ch}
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
const Gauge: React.FC<{ steps?: [number, number][]; init?: number; max?: number; start?: number; x?: number; label?: string }> = ({ steps = [], init = 0, max = 15, start = 0, x = 1710, label = '1s used' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const { fill, shown } = gval(f, steps, init);
  const H = 470;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10), pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: x - 150, top: 128, width: 300, textAlign: 'center', fontSize: 58, fontWeight: 900, color: C.ink }}>{shown} / {max}</div>
      <div style={{ position: 'absolute', left: x - 65, top: 215, width: 130, height: H, boxSizing: 'border-box', border: '6px solid #cfd4e2', borderRadius: 26, background: '#fff', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: (fill / max) * H, background: GRN }} />
      </div>
      <div style={{ position: 'absolute', left: x - 150, top: 700, width: 300, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{label}</div>
    </div>
  );
};

// ---------- question card and the five lettered choices ----------
const CHOICES = ['41', '49', '50', '51', '59'];
const QCard: React.FC<{ y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const mk = (on: number, t: string) => (on >= INF ? t : <Mark on={on}><span style={{ fontWeight: 700 }}>{t}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, textWrap: 'balance' }}>
      Jade has {mk(m1, '15 stickers of each digit 0 through 9')}. She numbers the pages of a scrapbook {mk(m2, 'in order, starting at 1')}. What is {mk(m3, 'the last page she can fully number')}?
    </div>
  );
};
/** `trap` = [frame, choice index, frame of the ✗] steps. The ✓ / ✗ sits on the chip's corner, so the row never shifts. */
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; trap?: [number, number, number][]; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, trap = [], start = -20 }) => {
  const f = useCurrentFrame();
  const cur = trap.filter(([t]) => f >= t).pop();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const bad = cur?.[1] === i;
        const mark = green ? '✓' : bad && f >= cur[2] ? '✗' : '';
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : bad ? RED : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, fontSize: Math.max(48, size * 0.8), marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
            {mark && <span style={{ position: 'absolute', right: -24, top: -30, width: 60, height: 60, borderRadius: '50%', background: '#fff', border: `5px solid ${green ? OK : RED}`, color: green ? OK : RED, boxSizing: 'border-box', fontSize: 48, lineHeight: '50px', textAlign: 'center' }}>{mark}</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stuck = wf(scene, 0, 'stuck');
  const sh = f >= stuck && f < stuck + 26 ? Math.sin((f - stuck) * 1.4) * 12 * (1 - (f - stuck) / 26) : 0;
  const pg = (left: number) => (
    <div style={{ position: 'absolute', left, top: 160, width: 330, height: 290, boxSizing: 'border-box', background: '#fff', border: '6px solid #cfd4e2', borderRadius: 26, boxShadow: '0 8px 24px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: VIO }}>?</div>
  );
  return (
    <>
      <div style={{ transform: `translateX(${sh}px)` }}>
        {pg(625)}
        {pg(965)}
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: 930, top: 195 + i * 62, width: 60, height: 18, borderRadius: 9, background: '#8d9ab3' }} />)}
      </div>
      <Stacks x={248} y={530} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={120} w={1800} sz={50} m1={wf(scene, 1, 'fifteen stickers')} m2={wf(scene, 2, 'in order')} m3={wf(scene, 2, 'last page')} />
    <ChoiceRow x={433} y={392} size={60} pulses={[wf(scene, 3, 'forty one'), wf(scene, 3, 'forty nine'), wf(scene, 3, 'fifty'), wf(scene, 3, 'fifty one'), wf(scene, 3, 'fifty nine')]} />
    <Stacks x={248} y={530} tagAt={wf(scene, 1, 'fifteen')} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const two = wf(scene, 0, 'takes two'), half = wf(scene, 1, 'half a page');
  return (
    <>
      <QCard y={120} w={1800} sz={48} />
      <ChoiceRow x={60} y={368} size={52} />
      <Stacks x={60} y={530} pitch={124} tagAt={-20} />
      <Chip x={1350} y={368} start={wf(scene, 0, 'one sticker', 0, -40)} color={GRN} soft size={48}>1 digit = 1 sticker</Chip>
      <PageTile x={1440} y={500} s="22" start={wf(scene, 0, 'page twenty two')} end={half} lits={[[0, AMB, two], [1, AMB, two]]} />
      <Chip x={1565} y={700} center start={two} end={half} color={AMB} size={52}>uses two 2s</Chip>
      <PageTile x={1440} y={500} s="2_" swap start={half} color={RED} />
      <Strike x={1425} y={584} w={280} start={wf(scene, 1, "doesn't count")} />
      <Label x={1565} y={700} size={52} color={RED} start={wf(scene, 1, "doesn't count")}>doesn't count</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={120} w={1270} sz={48} />
    <ChoiceRow x={60} y={438} size={52} />
    <Stacks x={60} y={553} pitch={124} tagAt={-20} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: count the 1s ----------
const Count1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L4 = at(scene, 4);
  const ten = wf(scene, 0, 'ten to'), nine = wf(scene, 0, 'nineteen'), all = wf(scene, 0, 'all start');
  const p1 = wf(scene, 2, 'takes one', 1), p10 = wf(scene, 2, 'one more'), p11 = wf(scene, 2, 'takes two', 1);
  const run = wf(scene, 1, 'running count');
  const t12 = wf(scene, 3, 'twelve to'), t19 = wf(scene, 3, 'nineteen');
  const n4 = wf(scene, 2, "that's four", 1), n12 = wf(scene, 3, 'is twelve', 1);
  const last = wf(scene, 4, 'last digit');
  const pages = [wf(scene, 4, 'page twenty one'), wf(scene, 4, 'page thirty one'), wf(scene, 4, 'page forty one')];
  const tot = [wf(scene, 4, 'thirteen'), wf(scene, 4, 'fourteen'), wf(scene, 4, 'fifteen')];
  return (
    <>
      <Win from={-20} to={L2}>
        <Label x={780} y={130} size={64} start={wf(scene, 0, 'which digit')}>Which digit runs out first?</Label>
        {Array.from({ length: 10 }, (_, i) => (
          <PageTile key={i} x={60 + i * 148} y={260} s={String(10 + i)} w={136} h={130} font={76} start={ten + ((nine - ten) * i) / 9} lits={[[0, GRN, all + i * 2]]} />
        ))}
        <Stacks x={60} y={530} tagAt={-20} glowAt={wf(scene, 1, 'the ones')} />
      </Win>
      <Win from={L2} to={L4}>
        <PageTile x={60} y={150} s="1" w={220} h={150} font={104} lits={[[0, GRN, p1]]} />
        <PageTile x={400} y={150} s="__" w={220} h={150} font={104} end={wf(scene, 2, 'page ten')} />
        <PageTile x={740} y={150} s="__" w={220} h={150} font={104} end={wf(scene, 2, 'page eleven')} />
        <PageTile x={400} y={150} s="10" swap w={220} h={150} font={104} start={wf(scene, 2, 'page ten')} lits={[[0, GRN, p10]]} />
        <PageTile x={740} y={150} s="11" swap w={220} h={150} font={104} start={wf(scene, 2, 'page eleven')} lits={[[0, GRN, p11], [1, GRN, p11]]} />
        <Chip x={170} y={320} center start={p1} color={GRN} size={56}>+1</Chip>
        <Chip x={510} y={320} center start={p10} color={GRN} size={56}>+1</Chip>
        <Chip x={850} y={320} center start={p11} color={GRN} size={56}>+2</Chip>
        <EqSplit x={1040} y={180} size={72} parts={[[T`1+1+2`, n4 - 8], [T`{}=4`, n4]]} />
        {Array.from({ length: 8 }, (_, i) => {
          const on = t12 + ((t19 - t12) * i) / 7;
          return (
            <div key={i}>
              <PageTile x={60 + i * 170} y={460} s="__" w={150} h={130} font={80} end={on} />
              <PageTile x={60 + i * 170} y={460} s={String(12 + i)} swap w={150} h={130} font={80} start={on} lits={[[0, GRN, wf(scene, 3, 'single one') + i * 2]]} />
            </div>
          );
        })}
        <Label x={60} y={625} center={false} size={56} color={GRN} start={wf(scene, 3, 'eight pages')}>8 pages, one 1 each</Label>
        <EqSplit x={60} y={715} size={76} parts={[[T`4`, wf(scene, 3, 'four plus')], [T`{}+8`, wf(scene, 3, 'plus eight')], [T`{}=12`, n12]]} />
      </Win>
      <Win from={L4}>
        <Chip x={60} y={140} start={-20} color={GRN} soft size={52}>pages 1–19: 4 + 8 = 12 ones</Chip>
        {Array.from({ length: 8 }, (_, i) => {
          const on = pages[i] ?? INF;
          return (
            <div key={i}>
              <PageTile x={60 + i * 180} y={270} s={`${i + 2}_`} w={164} h={150} font={88} end={on} lits={[[1, GRN, last]]} />
              <PageTile x={60 + i * 180} y={270} s={`${i + 2}1`} swap w={164} h={150} font={88} start={on} lits={[[1, GRN, on]]} />
              {i < 3 && <Label x={142 + i * 180} y={440} size={80} weight={900} color={GRN} start={tot[i]}>{13 + i}</Label>}
            </div>
          );
        })}
        <Label x={60} y={590} center={false} size={56} start={wf(scene, 4, 'only be')}>20 to 99: a 1 can only be the last digit</Label>
      </Win>
      <Gauge start={run} steps={[[p1, 1], [p10, 2], [n4, 4], [n12, 12], [tot[0], 13], [tot[1], 14], [tot[2], 15]]} />
    </>
  );
};

// ---------- solution 1: where she stops ----------
const Stop: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const next = wf(scene, 0, 'next few pages'), none = wf(scene, 2, 'none left');
  const fifty = wf(scene, 4, 'fifty'), c = wf(scene, 4, 'choice c');
  const every = wf(scene, 1, 'counting up');
  const one = wf(scene, 1, 'a one', 1);
  const seq = (y: number, name: string, items: string[], start: number) => (
    <>
      <Label x={60} y={y} center={false} size={56} color={C.muted} start={start}>{name}</Label>
      {items.map((t, i) => <Label key={i} x={400 + i * 250} y={y} center={false} size={60} weight={900} color={i === 0 ? GRN : C.ink} start={i === 0 ? start : one + i * 6}>{t}</Label>)}
    </>
  );
  return (
    <>
      <Confetti x={625} y={280} start={c} seed={21} />
      <Win from={-20} to={L1}>
        <PageTile x={60} y={190} s="41" lits={[[1, GRN, -20]]} />
        <Label x={340} y={230} center={false} size={56} color={GRN} start={wf(scene, 0, 'last one')} end={next}>that was the last 1!</Label>
        {[0, 1, 2, 3].map((i) => <PageTile key={i} x={350 + i * 270} y={190} s="__" start={next + i * 6} />)}
        <Label x={350} y={365} center={false} size={56} start={next}>no 1 needed here</Label>
      </Win>
      <Win from={L1} to={L2}>
        <Label x={60} y={135} center={false} size={64} weight={900} start={-20}>Will the other digits last?</Label>
        <Label x={930} y={135} center={false} size={64} weight={900} color={OK} start={wf(scene, 1, 'yes')}>Yes!</Label>
        {seq(245, 'Units place:', ['1', '2', '3', '…'], every)}
        {seq(335, 'Tens place:', ['10–19', '20–29', '30–39', '…'], wf(scene, 1, 'every place'))}
      </Win>
      <Win from={L2} to={L3}>
        <PageTile x={60} y={190} s="__" end={wf(scene, 2, 'page fifty one')} />
        <PageTile x={60} y={190} s="51" swap start={wf(scene, 2, 'page fifty one')} lits={[[1, RED, wf(scene, 2, 'page fifty one')]]} color={RED} />
        <Label x={350} y={235} center={false} size={60} start={wf(scene, 2, 'needs a one')} end={none}>needs a 1</Label>
        <Label x={350} y={235} center={false} size={60} color={RED} start={none}>needs a 1, but none left ✗</Label>
      </Win>
      <Label x={60} y={445} center={false} size={50} color={C.muted} start={0} end={L3}>Stickers left after page 41:</Label>
      <Stacks x={60} y={530} page={[[-20, 41]]} glowAt={-20} alertAt={none} end={L3} />
      <Win from={L3}>
        <Label x={625} y={130} size={56} start={-20}>last full page</Label>
        <PageTile x={475} y={215} w={300} h={200} font={140} s="__" end={fifty} />
        <PageTile x={475} y={215} w={300} h={200} font={140} s="50" swap start={fifty} color={OK} />
        <PageTile x={855} y={215} w={300} h={200} font={140} s="51" color={RED} lits={[[1, RED, -20]]} />
        <Label x={1005} y={435} size={56} color={RED} start={-20}>✗ no 1 left</Label>
        <ChoiceRow x={245} y={600} size={64} greenAt={c} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
      <Gauge init={15} start={-20} />
    </>
  );
};

// ---------- solution 2: every digit at once ----------
const CX = (d: number) => 330 + d * 164; // column centres
const ROWS = [215, 315, 405, 495]; // digit, units, tens, total
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const u4 = wf(scene, 1, 'five times'), u123 = wf(scene, 2, 'five times'), t10 = wf(scene, 3, 'ten times'), sum = wf(scene, 4, 'fifteen');
  const zero = wf(scene, 5, 'four times'), rest = wf(scene, 5, 'five times');
  const upAt = wf(scene, 4, 'used up');
  const uAt = (d: number) => (d === 4 ? u4 : d >= 1 && d <= 3 ? u123 : d === 0 ? zero : rest);
  const tAt = (d: number) => (d >= 1 && d <= 4 ? t10 : d === 0 ? zero : rest);
  const totAt = (d: number) => (d >= 1 && d <= 4 ? sum : d === 0 ? zero : rest);
  const u = used(49);
  const hot = (d: number) => (d === 4 && f >= L(1) && f < L(2)) || (f >= L(2) && f < L(3) && d === (f >= n3 ? 3 : f >= n2 ? 2 : f >= n1 ? 1 : -1));
  const [n1, n2, n3] = [wf(scene, 2, 'one'), wf(scene, 2, 'two'), wf(scene, 2, 'three')];
  const four = ['four', 'fourteen', 'twenty four', 'thirty four', 'forty four'].map((p) => wf(scene, 1, p));
  const units = (d: number, starts: number[], end: number) => starts.map((s, i) => (
    <PageTile key={`${d}-${i}`} x={330 + i * 250} y={640} swap={d < 4} s={i ? `${i}${d}` : String(d)} w={210} h={150} font={100} start={s} end={end} lits={[[i ? 1 : 0, GRN, s]]} />
  ));
  const fills = [wf(scene, 3, 'ten to'), wf(scene, 3, 'twenty to'), wf(scene, 3, 'and so on'), wf(scene, 3, 'and so on', 1)];
  const cell = (d: number, row: number, v: number, start: number, color: string = C.ink) => <Label x={CX(d)} y={ROWS[row]} size={60} weight={900} start={start} color={color}>{v}</Label>;
  return (
    <>
      <Label x={960} y={122} size={58} weight={900} start={-20}>Digits used on pages 1–49</Label>
      <div style={{ position: 'absolute', left: 50, top: 205, width: 1830, height: 380, background: '#fff', borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {[1, 2, 3, 4].map((d) => <div key={d} style={{ position: 'absolute', left: CX(d) - 74, top: 497, width: 148, height: 78, borderRadius: 16, background: 'rgba(239,67,67,0.16)', opacity: ease(f, upAt, 10) }} />)}
      {['Digit', 'Units', 'Tens', 'Total'].map((t, i) => <Label key={t} x={75} y={ROWS[i] + 6} center={false} size={52} color={C.muted} start={-20}>{t}</Label>)}
      <div style={{ position: 'absolute', left: 70, top: 300, width: 1790, height: 4, background: '#cfd4e2' }} />
      <div style={{ position: 'absolute', left: 70, top: 488, width: 1790, height: 4, background: '#cfd4e2' }} />
      {u.map((n, d) => (
        <div key={d}>
          {hot(d) && <div style={{ position: 'absolute', left: CX(d) - 42, top: 211, width: 84, height: 84, borderRadius: '50%', background: 'rgba(12,194,129,0.22)' }} />}
          {cell(d, 0, d, -20, VIO)}
          {cell(d, 1, n === 15 ? 5 : n, uAt(d))}
          {cell(d, 2, n === 15 ? 10 : 0, tAt(d))}
          {cell(d, 3, n, totAt(d), d >= 1 && d <= 4 ? RED : OK)}
        </div>
      ))}
      <Label x={960} y={640} size={60} start={wf(scene, 0, 'count all')} end={L(1)}>Count all ten digits, one place at a time</Label>
      <Label x={960} y={735} size={56} color={C.muted} start={wf(scene, 0, 'from page')} end={L(1)}>Stop at 49: the 40s are complete</Label>
      <Label x={60} y={690} center={false} size={56} color={GRN} start={L(1)} end={L(3)}>Units:</Label>
      {units(4, four, n1)}
      {units(1, [n1, n1, n1, n1, n1], n2)}
      {units(2, [n2, n2, n2, n2, n2], n3)}
      {units(3, [n3, n3, n3, n3, n3], L(3))}
      <Label x={60} y={690} center={false} size={56} color={AMB} start={L(3)} end={L(4)}>Tens:</Label>
      {[1, 2, 3, 4].map((d) => <Label key={d} x={CX(1) + 40 + (d - 1) * 300} y={685} size={64} weight={900} start={fills[d - 1]} end={L(4)}>{`${d}0–${d}9`}</Label>)}
      <EqSplit x={60} y={650} size={84} end={L(5)} parts={[[T`5`, L(4)], [T`{}+10`, wf(scene, 4, 'plus ten')], [T`{}=15`, sum]]} />
      <Label x={690} y={665} center={false} size={60} color={RED} start={upAt} end={L(5)}>1, 2, 3 and 4: all used up</Label>
      <Label x={60} y={625} center={false} size={58} color={OK} start={L(5)} end={L(6)}>0 and 5 to 9: plenty left</Label>
      <EqSplit x={60} y={735} size={70} end={L(6)} parts={[[W('10, 20, 30, 40:'), wf(scene, 5, 'the zero')], [W('four 0s'), zero]]} />
      <EqSplit x={860} y={735} size={70} end={L(6)} parts={[[W('5 to 9: like 5, 15, 25, 35, 45'), wf(scene, 5, 'five through')]]} />
      <Win from={L(6)} to={L(7)}>
        <PageTile x={330} y={630} s="50" w={270} h={180} font={130} lits={[[0, OK, wf(scene, 6, 'five and')], [1, OK, wf(scene, 6, 'zero')]]} />
        <Label x={630} y={685} center={false} size={60} color={OK} start={wf(scene, 6, 'works')}>✓ works</Label>
        <PageTile x={1080} y={630} s="51" start={wf(scene, 6, 'page fifty one')} w={270} h={180} font={130} lits={[[1, RED, wf(scene, 6, 'needs a one', 2)]]} />
        <Label x={1380} y={685} center={false} size={60} color={RED} start={wf(scene, 6, 'needs a one', 2)}>✗ no 1 left</Label>
      </Win>
      <Label x={960} y={625} size={56} color={C.muted} start={L(7)}>When to use it</Label>
      <Chip x={960} y={715} center start={wf(scene, 7, 'when several')} color={GRN} soft size={54}>Several digits may run out close together</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f42 = wf(scene, 0, 'forty two'), f50 = wf(scene, 0, 'to fifty', 1);
  const need = wf(scene, 3, 'need sixteen'), only = wf(scene, 1, 'needs only', 0, -4);
  const we = wf(scene, 2, 'we want', 0, -4);
  const too = wf(scene, 3, 'too far'), pages = wf(scene, 3, 'pages one');
  return (
    <>
      <ChoiceRow x={433} y={150} size={60} trap={[[-20, 0, wf(scene, 0, 'but pages')], [L(1), 1, wf(scene, 1, 'but page')], [L(2), 3, wf(scene, 2, "can't finish")], [L(3), 4, too]]} />
      <Win from={-20} to={L(1)}>
        <PageTile x={60} y={360} s="41" w={166} h={150} font={88} lits={[[1, AMB, wf(scene, 0, 'last one')]]} />
        <Label x={60} y={540} center={false} size={56} color={AMB} start={wf(scene, 0, 'last one')}>last 1</Label>
        {Array.from({ length: 9 }, (_, i) => {
          const on = f42 + ((f50 - f42) * i) / 8;
          return (
            <div key={i}>
              <PageTile x={245 + i * 180} y={360} s="__" w={166} h={150} font={88} end={on} />
              <PageTile x={245 + i * 180} y={360} s={String(42 + i)} swap w={166} h={150} font={88} start={on} />
            </div>
          );
        })}
        <Label x={245} y={540} center={false} size={56} color={OK} start={f42}>✓ no 1 needed: keep going</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <PageTile x={380} y={340} s="49" w={330} h={220} font={150} lits={[[0, AMB, wf(scene, 1, 'last four')]]} />
        <Label x={545} y={590} size={56} color={AMB} start={wf(scene, 1, 'last four')}>uses the last 4</Label>
        <PageTile x={1210} y={340} s="__" w={330} h={220} font={150} end={wf(scene, 1, 'page fifty')} />
        <PageTile x={1210} y={340} s="50" swap w={330} h={220} font={150} start={wf(scene, 1, 'page fifty')} lits={[[0, OK, only], [1, OK, only]]} />
        <Label x={1375} y={590} size={56} color={OK} start={only}>✓ just a 5 and a 0</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <PageTile x={380} y={340} s="__" w={330} h={220} font={150} end={we} />
        <PageTile x={380} y={340} s="50" swap w={330} h={220} font={150} start={we} color={OK} />
        <Label x={545} y={590} size={56} color={OK} start={we}>✓ last page she can</Label>
        <PageTile x={1210} y={340} s="51" w={330} h={220} font={150} color={RED} lits={[[1, RED, wf(scene, 2, "can't finish")]]} />
        <Label x={1375} y={590} size={56} color={RED} start={wf(scene, 2, 'first page')}>first page she can't finish</Label>
      </Win>
      <Win from={L(3)}>
        <PageTile x={60} y={320} s="59" w={270} h={170} font={120} color={RED} />
        <Label x={370} y={370} center={false} size={60} color={RED} start={too}>too far</Label>
        <Label x={640} y={370} center={false} size={60} start={pages}>Pages 1 to 59</Label>
        <Label x={60} y={545} center={false} size={56} start={wf(scene, 3, 'sixteen')}>need 16</Label>
        <Dots x={360} y={545} starts={Array.from({ length: 16 }, (_, i) => need + i)} color={GRN} gap={24} lastColor={RED} />
        <Label x={60} y={670} center={false} size={56} start={-20}>has 15</Label>
        <Dots x={360} y={670} starts={Array.from({ length: 15 }, () => -20)} color={VIO} gap={24} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCards: React.FC<{ a?: number; b?: number; c?: number }> = ({ a = -20, b = -20, c = -20 }) => (
  <>
    <Chip x={60} y={125} start={-20} color={GRN} size={56}>Your turn!</Chip>
    <Chip x={60} y={235} start={a} color={VIO} soft size={52}>25 stickers of each digit</Chip>
    <Chip x={800} y={235} start={b} color={GRN} soft size={52}>starts at page 1</Chip>
    <Chip x={60} y={345} start={c} color={GRN} size={52}>last page she can fully number?</Chip>
    <Stacks x={60} y={500} n={25} pitch={124} tagAt={a} />
  </>
);
const Variant: SceneComponent = ({ scene }) => <VarCards a={wf(scene, 0, 'twenty five')} b={wf(scene, 1, 'starts at page')} c={wf(scene, 1, 'last page')} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCards />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const t20 = wf(scene, 1, 'twenty each'), five = wf(scene, 1, 'five of');
  const n = [wf(scene, 2, 'twenty one'), wf(scene, 2, 'twenty three'), wf(scene, 2, 'twenty four'), wf(scene, 3, 'last one')];
  const starts = [L2, wf(scene, 2, 'page one hundred one'), wf(scene, 2, 'the next page'), wf(scene, 3, 'one more page')];
  const every = wf(scene, 3, 'every page');
  const final = wf(scene, 4, 'one hundred three');
  const hundred = wf(scene, 1, 'from page');
  return (
    <>
      <Confetti x={1205} y={250} start={final} seed={33} />
      <Win from={-20} to={L2}>
        <Label x={60} y={130} center={false} size={60} weight={900} start={-20} end={hundred}>Pages 1–99, each digit 1 to 9</Label>
        <Chip x={60} y={235} start={wf(scene, 0, 'ten times')} end={hundred} color={GRN} size={56}>units: 10</Chip>
        <Chip x={440} y={235} start={wf(scene, 0, 'and ten', 1)} end={hundred} color={AMB} size={56}>tens: 10</Chip>
        <EqSplit x={60} y={350} size={72} end={hundred} parts={[[T`10+10=20`, t20]]} />
        <Label x={640} y={355} center={false} size={60} color={RED} start={five} end={hundred}>5 of each left</Label>
        <PageTile x={60} y={190} s="1__" swap w={360} h={190} font={130} start={hundred} lits={[[0, GRN, wf(scene, 1, 'starts with')]]} />
        <Label x={470} y={250} center={false} size={60} start={hundred}>page 100 and up</Label>
      </Win>
      {starts.map((s, i) => {
        const pg = 100 + i;
        const lits: [number, string, number][] = String(pg).split('').flatMap((ch, k) => (ch === '1' ? [[k, GRN, s + (i < 2 ? 34 : 0)] as [number, string, number]] : []));
        return (
          <div key={pg}>
            <PageTile x={60 + i * 350} y={150} s={i < 2 ? String(pg) : '1__'} w={320} h={180} font={120} swap={i === 0} start={s} end={i < 2 ? INF : final} lits={lits} />
            {i >= 2 && <PageTile x={60 + i * 350} y={150} s={String(pg)} swap w={320} h={180} font={120} start={final} lits={lits} color={i === 3 ? OK : undefined} />}
            <Label x={220 + i * 350} y={340} size={68} weight={900} color={GRN} start={n[i]}>{[21, 23, 24, 25][i]}</Label>
          </div>
        );
      })}
      <Chip x={60} y={435} start={every} end={final} color={RED} soft size={52}>every page up to 199 needs a 1</Chip>
      <Chip x={60} y={435} start={final} color={OK} size={52}>Last page: 103</Chip>
      <Chip x={560} y={435} start={wf(scene, 5, 'more than')} color={VIO} soft size={52}>other digits: at most 21 used</Chip>
      <Stacks x={60} y={545} n={25} page={[[t20, 99], [n[0], 100], [n[1], 101], [n[2], 102], [n[3], 103]]} tag={(d) => (d ? '×5' : '')} tagAt={five} tagEnd={L2} glowAt={L1} alertAt={every} />
      <Chime start={lineEnd(scene, 4)} />
      <Gauge max={25} start={-20} steps={[[t20, 20], [n[0], 21], [n[1], 23], [n[2], 24], [n[3], 25]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const need = wf(scene, 1, 'needs one more'), stop = wf(scene, 1, 'stop just');
  return (
    <>
      <Win from={-20} to={L1}>
        <Label x={960} y={135} start={-20} size={60} color={GRN} weight={900}>The big idea</Label>
        <Label x={960} y={235} start={wf(scene, 0, 'find the digit')} size={70} weight={900}>Find the digit that runs out first</Label>
        <Chip x={960} y={360} center start={wf(scene, 0, 'running count')} color={GRN} size={60}>Keep a running count of it</Chip>
      </Win>
      <Win from={L1} to={L2 + 20}>
        <Label x={960} y={135} start={-20} size={66} weight={900}>Keep going until a page needs one more</Label>
        <PageTile x={690} y={245} s="50" />
        <PageTile x={980} y={245} s="51" start={need} lits={[[1, RED, need]]} color={RED} />
        <Chip x={960} y={425} center start={stop} color={GRN} size={56}>Stop just before it</Chip>
      </Win>
      <Stacks x={248} y={540} page={[[-20, 41], [L1, 50]]} glowAt={wf(scene, 0, 'find the digit')} alertAt={need} end={L2 + 20} />
      <SignOff start={L2 + 10} text="See you on the next page!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-count': Count1,
  'sol1-stop': Stop,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: ten equal stacks and a "?" page. No page number, no stack singled out.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Running', <span key="u" style={{ color: RED }}>Out!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Stacks x={0} y={0} pitch={100} digits={[0, 1, 2, 3, 4]} tagAt={-20} />
      <Stacks x={0} y={305} pitch={100} digits={[5, 6, 7, 8, 9]} tagAt={-20} />
      <div style={{ position: 'absolute', left: 498, top: 195, width: 160, height: 200, boxSizing: 'border-box', background: '#fff', border: '6px solid #cfd4e2', borderRadius: 26, boxShadow: '0 8px 20px rgba(30,40,80,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: VIO, transform: 'rotate(6deg)' }}>?</div>
    </div>
  </ThumbFrame>
);
