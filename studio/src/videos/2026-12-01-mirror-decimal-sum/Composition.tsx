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

export const SLUG = '2026-12-01-mirror-decimal-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#c4c9d6';
const NEU = '#e8eaf1';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (words.json: whisper word times, hyphenated words are one token). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');
const W = (t: string) => <span>{t}</span>;
const dec = (s: string) => T`0.\overline{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; right?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false, right = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : right ? '-100%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 12,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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

/** The puzzle's digits: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

/** A digit tile (A, B, C). */
const Tile: React.FC<{ x: number; y: number; t: string; start: number; w?: number; h?: number; sz?: number }> = ({ x, y, t, start, w = 130, h = 150, sz = 96 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz, fontWeight: 900, fontStyle: 'italic',
      background: 'rgba(123, 97, 255, 0.16)', color: VIO, border: `6px solid ${VIO}`, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>
      {t}
    </div>
  );
};

// ---------- question card and the five value chips (no letters: A and B are the puzzle's digits) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the {mk(m2, 'sum of all numbers')} <Tex tex={T`0.\overline{${vc('a')}${vc('b')}}`} size={sz + 6} />, where <V>a</V> and <V>b</V> are {mk(m1, 'different digits')}?
    </div>
  );
};
const CHOICES = ['40.5', '45', '49.5', '50', '90'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; lit?: number[]; greenAt?: number }> = ({ x, y, size, lit, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const on = lit ? lit[i] : 0;
        const bright = ease(f, on, 8);
        const p = lit ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - on) / 26))) : 0;
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: green ? 1 : 0.4 + 0.6 * bright, transform: `scale(${(green ? 1 : 1 + 0.08 * p) * gp})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Marisol's list ----------
const Notebook: React.FC<{ x: number; y: number; s: number; title?: boolean; items: string[]; itemAt: number[]; dotsAt: number; sumAt: number }> = ({ x, y, s, title = false, items, itemAt, dotsAt, sumAt }) => {
  const f = useCurrentFrame();
  const sz = Math.round(80 * s), step = Math.round(100 * s), w = Math.round(720 * s);
  const t0 = title ? 90 : 14;
  const dotsY = t0 + items.length * step;
  const sumY = dotsY + Math.round(76 * s);
  const h = sumY + Math.round(104 * s) + 14;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fffdf6', border: `4px solid ${C.line}`, borderLeft: `18px solid ${AMB}`, borderRadius: 26, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, 0, 8) }}>
      {title && <div style={{ position: 'absolute', left: 0, right: 0, top: 14, textAlign: 'center', fontSize: 56, fontWeight: 900, color: AMB }}>Marisol's list</div>}
      {items.map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: 0, right: 0, top: t0 + i * step, height: step, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: `3px solid ${C.line}`, opacity: ease(f, itemAt[i], 8), transform: `translateY(${(1 - ease(f, itemAt[i], 10)) * 14}px)` }}>
          <Tex tex={dec(d)} size={sz} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: dotsY, textAlign: 'center', fontSize: Math.round(64 * s), fontWeight: 900, color: C.muted, opacity: ease(f, dotsAt, 8) }}>⋮</div>
      <div style={{ position: 'absolute', left: 24, right: 24, top: sumY, height: Math.round(92 * s), borderRadius: 20, background: 'rgba(123, 97, 255, 0.16)', border: `4px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, sumAt, 10), transform: `scale(${0.92 + 0.08 * pop(f, sumAt)})` }}>
        <Tex tex={T`\text{sum}=\,?`} size={Math.round(76 * s)} color={VIO} />
      </div>
    </div>
  );
};
const LIST = ['47', '12', '90', '38'];

// ---------- the 10 x 10 grid of two-digit "tops" (rows = A, columns = B) ----------
const GX = 60, GY = 160, HW = 70, CW = 96, RH = 62;
const gcell = (a: number, b: number) => ({ x: GX + HW + b * CW, y: GY + RH + a * RH });
const Grid: React.FC<{ start?: number; end?: number; diagAt?: number; rowAt?: number; rowA?: number; pairAt?: number }> = ({
  start = 0, end = INF, diagAt = INF, rowAt = INF, rowA = 4, pairAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pairIdx: Record<number, number> = {};
  let np = 0;
  for (let n = 0; n < 100; n++) {
    const a = Math.floor(n / 10), b = n % 10;
    if (a !== b && n < 99 - n) { pairIdx[n] = np; pairIdx[99 - n] = np; np++; }
  }
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 10 }, (_, k) => (
        <div key={`h${k}`}>
          <div style={{ position: 'absolute', left: GX + HW + k * CW, top: GY, width: CW, height: RH, textAlign: 'center', fontSize: 48, fontWeight: 900, fontStyle: 'italic', color: VIO, lineHeight: `${RH}px` }}>{k}</div>
          <div style={{ position: 'absolute', left: GX, top: GY + RH + k * RH, width: HW, height: RH, textAlign: 'center', fontSize: 48, fontWeight: 900, fontStyle: 'italic', color: VIO, lineHeight: `${RH}px` }}>{k}</div>
        </div>
      ))}
      {Array.from({ length: 100 }, (_, n) => {
        const a = Math.floor(n / 10), b = n % 10;
        const { x, y } = gcell(a, b);
        const diag = a === b;
        const dim = diag && f >= diagAt;
        const hot = !diag && a === rowA && f >= rowAt;
        const hotRow = a === rowA && f >= rowAt;
        const pStart = pairAt + (pairIdx[n] ?? 0) * 1.3;
        const paired = !diag && f >= pStart;
        const hue = ((pairIdx[n] ?? 0) * 137.5) % 360;
        const bg = paired ? `hsl(${hue}, 75%, 84%)` : hot ? 'rgba(245, 159, 10, 0.22)' : dim ? '#eceef3' : '#fff';
        const txt = `${a}${b}`;
        return (
          <div key={n} style={{ position: 'absolute', left: x + 2, top: y + 2, width: CW - 4, height: RH - 4, boxSizing: 'border-box', borderRadius: 10, background: bg, border: `2px solid ${hot ? AMB : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 48, fontWeight: 700, color: dim ? GREY : C.ink, lineHeight: 1 }}>
            {hotRow && f >= rowAt ? <><span style={{ color: AMB, fontWeight: 900 }}>{txt[0]}</span>{txt[1]}</> : txt}
            {dim && <div style={{ position: 'absolute', left: 6, right: 6, top: RH / 2 - 7, height: 6, borderRadius: 3, background: RED, opacity: 0.85 }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- column addition (one cell = one column) ----------
const ColAdd: React.FC<{ x: number; y: number; rowH: number; size: number; cols: number[]; top: string[]; mid: string[]; res: string[]; topAt: number; midAt: number; resAt: number[]; end?: number }> = ({
  x, y, rowH, size, cols, top, mid, res, topAt, midAt, resAt, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const xs: number[] = [];
  cols.reduce((acc, w, i) => { xs[i] = acc; return acc + w; }, 0);
  const total = cols.reduce((a, b) => a + b, 0);
  const row = (cells: string[], ry: number, starts: number[], color: string | undefined) =>
    cells.map((t, i) => (
      <div key={`${ry}-${i}`} style={{ position: 'absolute', left: x + xs[i], top: ry, width: cols[i], height: rowH, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: ease(f, starts[i], 8), transform: `scale(${0.7 + 0.3 * pop(f, starts[i])})` }}>
        <Tex tex={t} size={size} color={color} />
      </div>
    ));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {row(top, y, top.map(() => topAt), undefined)}
      {row(mid, y + rowH, mid.map(() => midAt), undefined)}
      <div style={{ position: 'absolute', left: x - 30, top: y + rowH * 2 + 6, width: (total + 40) * ease(f, resAt[0], 14), height: 8, borderRadius: 4, background: C.ink }} />
      <div style={{ position: 'absolute', left: x - 110, top: y + rowH, width: 80, height: rowH, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, midAt, 8) }}>
        <Tex tex={T`+`} size={size} />
      </div>
      {row(res, y + rowH * 2 + 14, resAt, OK)}
    </div>
  );
};

// ---------- flipping digit (sol2) ----------
const FlipDec: React.FC<{ x: number; y: number; a: string[]; b?: string[]; flipAt?: number[]; start: number; sz?: number; color?: string }> = ({ x, y, a, b, flipAt = [], start, sz = 130, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'flex-end', fontSize: sz, fontWeight: 900, color, opacity: ease(f, start, 8), whiteSpace: 'nowrap' }}>
      <span>0.</span>
      <span style={{ display: 'flex', borderTop: `${Math.round(sz / 16)}px solid ${color}`, marginTop: 4, paddingTop: 2 }}>
        {a.map((d, i) => {
          const p = b ? Math.min(1, Math.max(0, (f - flipAt[i]) / 16)) : 0;
          const shown = b && p >= 0.5 ? b[i] : d;
          const sy = b ? Math.max(0.04, Math.abs(Math.cos(p * Math.PI))) : 1;
          const col = b && p > 0 ? (p >= 0.5 ? VIO : color) : color;
          return <span key={i} style={{ display: 'inline-block', width: sz * 0.62, textAlign: 'center', transform: `scaleY(${sy})`, color: col }}>{shown}</span>;
        })}
      </span>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Notebook x={600} y={150} s={1} title items={LIST} itemAt={[6, 18, 30, 42]} dotsAt={wf(scene, 0, 'digits')} sumAt={wf(scene, 0, 'grand')} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = sq(scene, 4, 'forty forty-five forty-nine fifty ninety');
  const tA = wf(scene, 1, 'a'), tB = wf(scene, 1, 'b');
  const c3 = wf(scene, 2, 'zero');
  void f;
  return (
    <>
      <QCard w={1800} sz={54} y={150} m1={wf(scene, 1, 'different digits')} m2={wf(scene, 3, 'add up')} />
      <ChoiceRow x={60} y={352} size={54} lit={lit} />
      <Notebook x={60} y={470} s={0.65} items={LIST.slice(0, 3)} itemAt={[0, 0, 0]} dotsAt={0} sumAt={0} />
      <Tile x={640} y={480} t="A" start={tA} />
      <Label x={870} y={510} start={wf(scene, 1, 'different')} size={110} color={RED} weight={900}>≠</Label>
      <Tile x={960} y={480} t="B" start={tB} />
      <EqSplit x={610} y={690} size={64} parts={[[T`0.\overline{${A_}${B_}}=`, c3], [T`0.${A_}${B_}${A_}${B_}${A_}${B_}\ldots`, wf(scene, 2, 'a b a b')]]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const d1 = wf(scene, 0, 'zero point three three');
  const d2 = wf(scene, 1, 'zero point one two');
  const d3 = wf(scene, 1, 'zero point two one');
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={330} size={48} />
      <div style={{ position: 'absolute', left: 60, top: 450, width: 1800, height: 380, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Label x={100} y={470} center={false} size={52} color={C.muted} start={0}>What we know</Label>
      <Label x={100} y={590} center={false} size={56} color={RED} start={wf(scene, 0, 'no doubles')}>no doubles</Label>
      <Eq x={560} y={590} start={d1} tex={dec('33')} size={72} />
      <Strike x={545} y={630} w={330} start={wf(scene, 0, 'not allowed')} />
      <Label x={100} y={720} center={false} size={56} color={GRN} start={wf(scene, 1, 'order matters')}>order matters</Label>
      <Eq x={640} y={720} start={d2} tex={dec('12')} size={72} />
      <Label x={940} y={716} center={false} size={72} color={OK} start={d2 + 24}>✓</Label>
      <Eq x={1100} y={720} start={d3} tex={dec('21')} size={72} />
      <Label x={1400} y={716} center={false} size={72} color={OK} start={d3 + 30}>✓</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={400} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1, part 1: decimal -> fraction ----------
const TailRow: React.FC<{ x: number; y: number; cells: string[]; start: number; tailAt: number; step?: number; lead?: string }> = ({ x, y, cells, start, tailAt, step = 5, lead }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const CW = 78;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 100, opacity: ease(f, start, 8) }}>
      {lead && <div style={{ position: 'absolute', left: -CW, width: CW, top: 0, fontSize: 84, fontWeight: 900, fontFamily: MONO, color: C.ink, textAlign: 'center', lineHeight: '100px' }}>{lead}</div>}
      {cells.map((c, i) => {
        const tail = i >= 3;
        const k = i - 3;
        const hit = tail ? ease(f, tailAt + k * step, 6) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: i * CW, width: CW, top: 0, height: 100, textAlign: 'center', lineHeight: '100px', fontSize: 84, fontWeight: 900, fontFamily: MONO, color: tail && hit > 0.5 ? RED : C.ink }}>
            {c}
            {tail && c !== '' && <div style={{ position: 'absolute', left: 6, top: 46, width: (CW - 12) * hit, height: 9, borderRadius: 5, background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};

const FractionScene: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const f = useCurrentFrame();
  const take = wf(scene, 2, 'take away');
  const vanish = wf(scene, 2, 'vanishes');
  const t = sq(scene, 6, 'ten nine ninety');
  const GX = 560;
  return (
    <>
      <Label x={960} y={165} start={wf(scene, 0, 'turn')} end={L4} size={72} weight={900} color={VIO}>decimal → fraction</Label>
      {/* L2: shift two places */}
      <Win from={at(scene, 1)} to={L4}>
        <EqSplit x={960} y={245} center size={72} parts={[[T`0.\overline{47}`, wf(scene, 1, 'zero point four seven')], [T`\times100=`, wf(scene, 1, 'times')], [T`47.\overline{47}`, wf(scene, 1, 'forty-seven')]]} />
      </Win>
      {/* L3: take away the original, the tails strike out one by one */}
      <Win from={take} to={L4}>
        <TailRow x={GX} y={345} cells={['4', '7', '.', '4', '7', '4', '7', '4', '7', '…']} start={take} tailAt={vanish} />
        <TailRow x={GX} y={435} lead="−" cells={['', '0', '.', '4', '7', '4', '7', '4', '7', '…']} start={wf(scene, 2, 'original')} tailAt={vanish} />
        <div style={{ position: 'absolute', left: GX - 100, top: 535, width: 920 * ease(f, wf(scene, 2, 'original') + 10, 14), height: 8, borderRadius: 4, background: C.ink }} />
        <TailRow x={GX} y={550} cells={['4', '7', '', '', '', '', '', '', '', '']} start={vanish + 20} tailAt={INF} />
        <Eq x={960} y={668} center start={wf(scene, 3, 'ninety-nine')} end={wf(scene, 3, 'one copy')} tex={T`99\times0.\overline{47}=47`} size={72} />
        <Eq x={960} y={668} center start={wf(scene, 3, 'one copy')} tex={T`0.\overline{47}=\dfrac{47}{99}`} size={68} color={OK} />
      </Win>
      {/* L4: the general rule */}
      <Win from={L4} to={L5}>
        <EqSplit x={960} y={300} center size={84} parts={[[T`0.\overline{${A_}${B_}}=`, wf(scene, 4, 'zero point')], [T`\dfrac{${A_}${B_}}{99}`, wf(scene, 4, 'over')]]} />
        <Label x={960} y={500} start={wf(scene, 4, 'equals')} size={56} color={C.muted}>AB = the two-digit number</Label>
      </Win>
      {/* L5: add the tops first */}
      <Win from={L5} to={L6}>
        <Eq x={960} y={330} center start={wf(scene, 5, 'add all')} end={wf(scene, 5, 'ninety-nine')} tex={T`\text{sum of all the tops}`} size={80} />
        <Eq x={960} y={290} center start={wf(scene, 5, 'ninety-nine')} tex={T`\dfrac{\text{sum of all the tops}}{99}`} size={80} />
        <Label x={960} y={560} start={wf(scene, 5, 'just once')} size={56} color={GRN}>divide just once</Label>
      </Win>
      {/* L6: the grid of tops */}
      <Grid start={L6} diagAt={wf(scene, 6, 'nine for b')} />
      <Label x={1160} y={180} center={false} start={L6 + 6} size={48} color={C.muted}>rows: A, columns: B</Label>
      <Chip x={1160} y={270} start={t[0]} color={VIO} soft size={52}>A: 10 choices</Chip>
      <Chip x={1160} y={380} start={t[1]} color={VIO} soft size={52}>B: 9 choices</Chip>
      <Label x={1160} y={500} center={false} start={wf(scene, 6, 'nine for b')} size={48} color={RED}>no doubles on the diagonal</Label>
      <EqSplit x={1160} y={600} size={88} parts={[[T`10`, t[0]], [T`\times 9`, t[1]], [T`=90`, t[2]]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1, part 2: place value ----------
const PlaceScene: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const RX = 1150;
  const dig = sq(scene, 1, 'nine zero one two up nine');
  return (
    <>
      <Grid start={0} end={L4} diagAt={0} rowAt={wf(scene, 0, 'tens')} />
      <Chip x={RX} y={170} start={wf(scene, 0, 'nine times')} end={L4} color={AMB} soft size={52}>each digit: 9 times</Chip>
      <Label x={RX} y={285} center={false} start={wf(scene, 0, 'once')} end={L4} size={48} color={C.muted} w={700}>once with each partner</Label>
      {/* L2 tens column */}
      <Label x={RX} y={380} center={false} start={wf(scene, 1, 'tens column')} end={L5} size={52} color={VIO}>tens column</Label>
      <EqSplit x={RX} y={450} gap={3} size={56} end={L5} parts={[[T`9\times(`, wf(scene, 1, 'nine')], [T`0`, dig[1]], [T`+1`, dig[2]], [T`+2`, dig[3]], [T`+\cdots+9)`, dig[4]]]} />
      <Label x={RX + 150} y={540} center={false} start={wf(scene, 1, 'digit total')} end={L5} size={48} color={AMB}>↑ digit total</Label>
      {/* L3 ones column */}
      <Label x={RX} y={620} center={false} start={wf(scene, 2, 'ones')} end={L5} size={52} color={GRN}>ones column</Label>
      <EqSplit x={RX} y={690} gap={3} size={56} end={L5} parts={[[T`9\times(`, wf(scene, 2, 'nine')], [T`\text{digit total})`, wf(scene, 2, 'digit')]]} />
      {/* L4 combine: place values tag the two rows */}
      <Label x={1480} y={370} center={false} start={wf(scene, 3, 'ten')} end={L5} size={60} weight={900} color={VIO}>× 10</Label>
      <Label x={1480} y={610} center={false} start={wf(scene, 3, 'one')} end={L5} size={60} weight={900} color={VIO}>× 1</Label>
      <Win from={L4} to={L5}>
        <EqSplit x={60} y={380} size={76} parts={[[T`10`, wf(scene, 3, 'ten')], [T`+1`, wf(scene, 3, 'plus')], [T`=11`, wf(scene, 3, 'eleven')]]} />
        <EqSplit x={60} y={560} size={60} parts={[[T`\text{tops}=`, wf(scene, 3, 'all')], [T`9\times11`, wf(scene, 3, 'nine')], [T`\times(\text{digit total})`, wf(scene, 3, 'digit')]]} />
      </Win>
      {/* L5 divide and cancel */}
      <Win from={L5} to={L6}>
        <Eq x={960} y={150} center start={L5} tex={T`\text{tops}=9\times11\times(\text{digit total})`} size={56} color={C.muted} />
        <Eq x={960} y={300} center start={wf(scene, 4, 'divide')} end={wf(scene, 4, 'the nine')} tex={T`\dfrac{9\times11\times(\text{digit total})}{99}`} size={76} />
        <Eq x={960} y={300} center start={wf(scene, 4, 'the nine')} tex={T`\dfrac{${rc(T`\cancel{9}`)}\times${rc(T`\cancel{11}`)}\times(\text{digit total})}{${rc(T`\cancel{9}`)}\times${rc(T`\cancel{11}`)}}`} size={76} />
        <Eq x={960} y={560} center start={wf(scene, 4, 'which is')} tex={T`99=9\times11`} size={72} />
      </Win>
      {/* L6 what is left */}
      <Win from={L6} to={INF}>
        <EqSplit x={960} y={160} center size={80} parts={[[T`\text{sum}=`, wf(scene, 5, 'sum')], [T`0`, wf(scene, 5, 'zero')], [T`+1`, wf(scene, 5, 'one')], [T`+\cdots`, wf(scene, 5, 'all the way')], [T`+9`, wf(scene, 5, 'up to nine', 2)]]} />
      </Win>
      {/* L7 the answer */}
      <Win from={L7} to={INF}>
        <Eq x={960} y={290} center start={L7 + 2} tex={T`=45`} size={190} color={OK} />
        <Confetti x={960} y={330} start={end} seed={4} />
      </Win>
      <Win from={L7} to={INF}>
        <ChoiceRow x={410} y={600} size={60} greenAt={L7 + 2} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: mirror pairs ----------
const MirrorScene: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const f = useCurrentFrame();
  const sw = wf(scene, 0, 'swap');
  const TW = 110, TG = 12, X0 = 356;
  const fl = [wf(scene, 1, 'five'), wf(scene, 1, 'five') + 12];
  const col = (n: number) => 4 + n * 5;
  const nine = wf(scene, 2, 'nine');
  const one = wf(scene, 3, 'one');
  const l4 = wf(scene, 3, 'zero point nine', 0, 0, 0);
  return (
    <>
      {/* L1 digit -> 9 - digit */}
      <Win from={0} to={L2}>
        <Eq x={960} y={170} center start={sw} tex={T`\text{digit}\;\to\;9-\text{digit}`} size={76} />
        <Label x={100} y={365} center={false} start={wf(scene, 0, 'give')} size={48} color={GRN}>digit</Label>
        <Label x={100} y={565} center={false} start={sw} size={48} color={VIO}>mirror</Label>
        {Array.from({ length: 10 }, (_, k) => {
          const x = X0 + k * (TW + TG);
          const s2 = sw + k * 4;
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: x, top: 340, width: TW, height: 120, borderRadius: 18, background: GRN, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 0, 'give'), 8) }}>{k}</div>
              <div style={{ position: 'absolute', left: x + TW / 2 - 3, top: 462, width: 6, height: 76 * ease(f, s2, 8), background: C.line, borderRadius: 3 }} />
              <div style={{ position: 'absolute', left: x, top: 540, width: TW, height: 120, borderRadius: 18, background: VIO, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s2, 8), transform: `scale(${0.8 + 0.2 * pop(f, s2)})` }}>{9 - k}</div>
            </div>
          );
        })}
      </Win>
      {/* L2 a mirror pair flips */}
      <Win from={L2} to={L3}>
        <FlipDec x={260} y={330} a={['4', '7']} start={wf(scene, 1, 'zero point four seven')} />
        <Label x={820} y={380} center={false} start={wf(scene, 1, 'mirror')} size={56} color={VIO}>mirror →</Label>
        <FlipDec x={1180} y={330} a={['4', '7']} b={['5', '2']} flipAt={fl} start={wf(scene, 1, 'mirror')} color={C.ink} />
      </Win>
      {/* L3 column addition */}
      <Win from={L3} to={L4}>
        <ColAdd x={300} y={190} rowH={110} size={96} cols={[80, 50, 110, 110, 110, 110, 110, 110, 90]}
          top={['0', '.', '4', '7', '4', '7', '4', '7', '\\ldots']} mid={['0', '.', '5', '2', '5', '2', '5', '2', '\\ldots']} res={['0', '.', '9', '9', '9', '9', '9', '9', '\\ldots']}
          topAt={L3 + 4} midAt={L3 + 14} resAt={[nine, nine, ...[0, 1, 2, 3, 4, 5].map((k) => nine + 4 + k * 5), nine + 36]} />
        <Eq x={1380} y={410} start={wf(scene, 2, 'one')} tex={T`=1`} size={120} color={OK} />
      </Win>
      {/* L4 why 0.999... = 1 */}
      <Win from={L4} to={L5}>
        <EqSplit x={400} y={165} size={72} parts={[[T`\dfrac{1}{3}=`, one], [T`0.333\ldots`, wf(scene, 3, 'zero point three')]]} />
        <EqSplit x={400} y={345} size={72} parts={[[T`3\times\dfrac{1}{3}=1`, wf(scene, 3, 'three thirds')]]} />
        <EqSplit x={400} y={530} size={72} parts={[[T`3\times0.333\ldots=`, l4 - 12], [T`0.999\ldots`, l4]]} />
        <Eq x={400} y={670} start={wf(scene, 3, 'repeating', 0, 0, 1)} tex={T`0.999\ldots=1`} size={88} color={OK} />
      </Win>
      {/* L5 mirrors stay different */}
      <Win from={L5} to={L6}>
        <Eq x={960} y={230} center start={wf(scene, 4, 'keep')} tex={T`${A_}\neq${B_}\;\Rightarrow\;9-${A_}\neq9-${B_}`} size={84} />
        <Eq x={960} y={450} center start={wf(scene, 4, 'and')} tex={T`9-\text{digit}=\text{digit}\;?`} size={84} />
        <Chip x={960} y={620} center start={wf(scene, 4, 'never')} color={RED} size={64}>never</Chip>
      </Win>
      {/* L6 pairs on the grid */}
      <Grid start={L6} diagAt={L6} pairAt={wf(scene, 5, 'decimals')} end={L7} />
      <Win from={L6} to={L7}>
        <Label x={1160} y={200} center={false} start={L6 + 4} size={48} color={C.muted}>doubles are not allowed</Label>
        <EqSplit x={1160} y={300} size={88} parts={[[T`90`, wf(scene, 5, 'ninety')], [T`\div2`, wf(scene, 5, 'split')], [T`=45`, wf(scene, 5, 'forty-five')]]} lastColor={OK} />
        <Label x={1160} y={430} center={false} start={wf(scene, 5, 'pairs')} size={64} color={VIO}>45 pairs</Label>
        <Chip x={1160} y={560} start={wf(scene, 5, 'adds')} color={OK} size={60}>each pair = 1</Chip>
      </Win>
      {/* L7 when to use it */}
      <Win from={L7} to={INF}>
        <div style={{ position: 'absolute', left: 260, top: 330, width: 1400, boxSizing: 'border-box', padding: '28px 48px', textAlign: 'center', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 40, fontSize: 60, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', opacity: ease(f, wf(scene, 6, 'when'), 10) }}>
          <span style={{ color: GRN, fontWeight: 900 }}>When to use it: </span>
          every digit's mirror, <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`9-\text{digit}`} size={60} />,</span> is allowed too
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; dimAt: number; children: React.ReactNode }> = ({ x, y, start, dimAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - 0.6 * ease(f, dimAt, 10)), transform: `translateY(${(1 - ease(f, start, 10)) * 18}px)` }}>
      {children}
    </div>
  );
};
const TrapChip: React.FC<{ value: string; start: number; strikeAt: number }> = ({ value, start, strikeAt }) => (
  <>
    <Chip x={28} y={26} start={start} color={RED} size={56}>{value}</Chip>
    <Strike x={14} y={64} w={value.length * 34 + 90} start={strikeAt} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L4 = at(scene, 4), L6 = at(scene, 6);
  const ex = (i: number) => lineEnd(scene, i);
  const less = sq(scene, 3, 'less than less than');
  const nine = sq(scene, 7, 'nine times nine times forty-five tenths');
  const rep = wf(scene, 5, 'ninety-nine');
  return (
    <>
      {/* 50 */}
      <TrapCard x={40} y={150} start={0} dimAt={L2}>
        <TrapChip value="50" start={0} strikeAt={ex(1)} />
        <Eq x={290} y={22} start={wf(scene, 0, 'zero point three three')} tex={dec('33')} size={72} />
        <Label x={560} y={40} center={false} start={wf(scene, 0, 'kept')} size={48} color={RED}>a double</Label>
        <EqSplit x={28} y={135} size={52} parts={[[T`0.\overline{00}+\cdots+0.\overline{99}`, wf(scene, 1, 'zero zero')], [T`=5`, wf(scene, 1, 'five')]]} />
        <EqSplit x={28} y={235} size={60} parts={[[T`45+5=`, wf(scene, 1, 'forty-five')], [rc('50'), wf(scene, 1, 'fifty')]]} />
      </TrapCard>
      {/* 90 */}
      <TrapCard x={980} y={150} start={L2} dimAt={L4}>
        <TrapChip value="90" start={L2} strikeAt={ex(3)} />
        <EqSplit x={290} y={34} size={60} parts={[[T`\text{count}=90`, wf(scene, 2, 'ninety')]]} />
        <EqSplit x={28} y={135} size={60} parts={[[T`\text{sum}=\,?`, wf(scene, 2, 'adding')]]} />
        <EqSplit x={28} y={235} size={56} parts={[[T`\text{each}<1`, less[0]], [T`\Rightarrow\text{sum}<90`, less[2]]]} />
      </TrapCard>
      {/* 49.5 */}
      <TrapCard x={40} y={490} start={L4} dimAt={L6}>
        <TrapChip value="49.5" start={L4} strikeAt={ex(5)} />
        <Eq x={330} y={8} start={wf(scene, 4, 'ninety')} tex={T`\dfrac{AB}{90}`} size={56} color={RED} />
        <Strike x={310} y={62} w={150} start={wf(scene, 4, 'not ninety-nine')} />
        <Eq x={600} y={8} start={rep} tex={T`\dfrac{AB}{99}`} size={56} color={OK} />
        <Eq x={28} y={222} start={wf(scene, 5, 'nine')} end={wf(scene, 5, 'over')} tex={T`9\times45\times11`} size={60} />
        <EqSplit x={28} y={170} size={56} parts={[[T`\dfrac{9\times45\times11}{90}`, wf(scene, 5, 'over')], [T`=49.5`, wf(scene, 5, 'forty-nine')]]} />
      </TrapCard>
      {/* 40.5 */}
      <TrapCard x={980} y={490} start={L6} dimAt={INF}>
        <TrapChip value="40.5" start={L6} strikeAt={ex(7)} />
        <Eq x={330} y={30} start={wf(scene, 6, 'tenths')} tex={T`0.\textcolor{#f59f0a}{4}`} size={64} />
        <div style={{ position: 'absolute', left: 452, top: 22 }}>
          <Eq x={0} y={0} start={wf(scene, 6, 'tenths')} end={wf(scene, 7, 'after')} tex={T`\textcolor{#c4c9d6}{747474\ldots}`} size={64} />
          <Eq x={0} y={0} start={wf(scene, 7, 'after')} tex={T`\textcolor{#7b61ff}{747474\ldots}`} size={64} />
        </div>
        <EqSplit x={28} y={150} size={56} parts={[[T`9\times`, nine[2]], [T`45\ \text{tenths}`, nine[4]], [T`=40.5`, nine[5]]]} />
        <Label x={28} y={250} center={false} start={wf(scene, 7, 'count')} size={52} color={VIO}>these count too!</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Tile x={660} y={230} t="A" start={wf(scene, 0, 'a')} />
      <Tile x={830} y={230} t="B" start={wf(scene, 0, 'b')} />
      <Tile x={1000} y={230} t="C" start={wf(scene, 0, 'c')} />
      <Chip x={1230} y={265} start={wf(scene, 0, 'different')} color={VIO} soft size={54}>all different</Chip>
      <Eq x={960} y={470} center start={wf(scene, 1, 'zero point')} tex={T`0.\overline{${A_}${B_}${C_}}=0.${A_}${B_}${C_}${A_}${B_}${C_}\ldots`} size={76} />
      <Chip x={960} y={640} center start={wf(scene, 1, 'sum')} color={GRN} size={60}>sum of all of them = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Tile x={120} y={270} t="A" start={0} w={110} h={130} sz={80} />
    <Tile x={250} y={270} t="B" start={0} w={110} h={130} sz={80} />
    <Tile x={380} y={270} t="C" start={0} w={110} h={130} sz={80} />
    <Label x={540} y={310} center={false} start={0} size={52} color={VIO}>all different</Label>
    <Eq x={60} y={450} start={0} tex={T`0.\overline{${A_}${B_}${C_}}=0.${A_}${B_}${C_}${A_}${B_}${C_}\ldots`} size={60} />
    <Chip x={60} y={590} start={0} color={GRN} size={56}>sum of all of them = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const n = sq(scene, 0, 'ten nine eight seven');
  const r = wf(scene, 1, 'nine nine nine');
  const cols = [60, 40, 210, 210, 210, 210, 210, 210, 60];
  return (
    <>
      <EqSplit x={960} y={160} center size={76} parts={[[T`10`, n[0]], [T`\times9`, n[1]], [T`\times8`, n[2]], [T`=720`, n[3]]]} />
      <ColAdd x={190} y={290} rowH={96} size={56} cols={cols}
        top={['0', '.', A_, B_, C_, A_, B_, C_, '\\ldots']}
        mid={['0', '.', T`9-${A_}`, T`9-${B_}`, T`9-${C_}`, T`9-${A_}`, T`9-${B_}`, T`9-${C_}`, '\\ldots']}
        res={['0', '.', '9', '9', '9', '9', '9', '9', '\\ldots']}
        topAt={wf(scene, 1, 'the mirror')} midAt={wf(scene, 1, 'each pair')} resAt={[r, r, r, r + 5, r + 10, r + 15, r + 20, r + 25, r + 30]} />
      <Eq x={1660} y={420} start={wf(scene, 1, 'one')} tex={T`=1`} size={80} color={OK} />
      <Win from={L3} to={INF}>
        <EqSplit x={260} y={640} size={72} parts={[[T`720`, L3 + 2], [T`\div2`, wf(scene, 2, 'half')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={620} y={640} start={L4 + 2} tex={T`=360\ \text{pairs}`} size={72} color={OK} />
        <Confetti x={1560} y={720} start={end} seed={9} />
        <Badge x={1560} y={720} value="360" start={end} />
      </Win>
      <Chime start={end} />
      {L2 < 0 && null}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  const card = (txt: React.ReactNode, from: number, to: number, color: string) => (
    <div style={{ position: 'absolute', left: 260, top: 300, width: 1400, boxSizing: 'border-box', padding: '36px 56px', textAlign: 'center', background: '#fff', border: `6px solid ${color}`, borderRadius: 40, fontSize: 68, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{txt}</div>
  );
  return (
    <>
      {card(<><span style={{ color: GRN, fontWeight: 900 }}>Don't list them all:</span> count how often each digit lands in each place.</>, wf(scene, 0, 'the big idea'), L2, GRN)}
      {card(<><span style={{ color: VIO, fontWeight: 900 }}>Or pair each number with a partner,</span> so every pair has the same total.</>, wf(scene, 1, 'or'), L3 + 400, VIO)}
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-fraction': FractionScene,
  'sol1-place': PlaceScene,
  sol2: MirrorScene,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): Marisol's list of repeating decimals, a sum bar and a big "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Grand', <span key="u" style={{ color: VIO }}>Total?</span>]}>
    <div style={{ position: 'relative', width: 600, height: 620, background: '#fffdf6', border: `5px solid ${C.line}`, borderLeft: `20px solid ${AMB}`, borderRadius: 32, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
      {['47', '12', '90'].map((d) => (
        <div key={d} style={{ width: 480, textAlign: 'center', borderBottom: `3px solid ${C.line}`, padding: '2px 0' }}><Tex tex={dec(d)} size={76} /></div>
      ))}
      <div style={{ fontSize: 56, fontWeight: 900, color: C.muted, lineHeight: 1 }}>⋮</div>
      <div style={{ width: 480, height: 130, borderRadius: 26, background: 'rgba(123, 97, 255, 0.16)', border: `5px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: VIO }}>= ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
