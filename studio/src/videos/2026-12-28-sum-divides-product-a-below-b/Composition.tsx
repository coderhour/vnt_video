import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-sum-divides-product-a-below-b';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const EDGE = '#cfd4e2';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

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


// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginRight: typeof t === 'string' && t.endsWith(',') ? 26 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={`{}${t}{}`} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 4, 4") that each show when spoken. */

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A boxed result that pops in (the strong beat). */
const Boxed: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode; pad?: string }> = ({ x, y, start, end = INF, color = GRN, children, pad = '10px 36px' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', padding: pad, background: '#fff', border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.12)', transform: `scale(${Math.min(1.06, pop(f, start))})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />;
};

const Tick: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = OK, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, lineHeight: 1, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>✓</div>;
};


// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; lim?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, lim = 60, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      How many pairs of positive integers {mk(m2, <span style={{ whiteSpace: 'nowrap' }}><Tex tex={`a < b \\le ${lim}`} size={sz} /></span>)} have {mk(m3, <><Tex tex="a+b" size={sz} /> dividing <Tex tex="ab" size={sz} /></>)}?
    </div>
  );
};

const CHOICES = ['11', '24', '31', '62', '92'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the pair ladder board ----------
type Item = { t: string; at: number; kind?: 'ghost' | 'glow' | 'dots' | 'grey' };
type Row = { lab: string; labAt: number; items: Item[]; n: number; nAt: number; color: string; pulseAt?: number };
const wTex = (t: string, size: number) => t.split('').reduce((a, ch) => a + size * (/[0-9]/.test(ch) ? 0.5 : /[()]/.test(ch) ? 0.39 : ch === ',' ? 0.28 : 0.5), 0);

const Board: React.FC<{ rows: Row[]; y0: number; pitch: number; size: number; labW: number; countX: number; boardR: number }> = ({ rows, y0, pitch, size, labW, countX, boardR }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, i) => {
        if (f < r.labAt) return null;
        const y = y0 + i * pitch;
        const h = pitch - 6;
        let x = 50 + labW;
        const pulse = r.pulseAt === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - r.pulseAt) / 22)));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 40, top: y, width: boardR - 40, height: h, borderRadius: 16, background: '#fff', border: `3px solid ${EDGE}`, opacity: ease(f, r.labAt, 8) }} />
            <div style={{ position: 'absolute', left: 60, top: y, height: h, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, r.labAt, 8), color: C.ink }}>
              <Tex tex={r.lab} size={size} />
            </div>
            {r.items.map((it, j) => {
              const w = it.kind === 'dots' ? 56 : wTex(it.t, size) + 30;
              const px = x;
              x += w + (r.items.some((q) => q.kind === 'dots') ? 8 : 40);
              if (f < it.at) return null;
              const p = ease(f, it.at, 8);
              if (it.kind === 'dots') {
                return <div key={j} style={{ position: 'absolute', left: px, top: y, height: h, width: w, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.muted, opacity: p }}>…</div>;
              }
              const ghost = it.kind === 'ghost' || it.kind === 'grey';
              const col = ghost ? (it.kind === 'grey' ? C.muted : RED) : r.color;
              return (
                <div key={j} style={{ position: 'absolute', left: px, top: y + 3, width: w, height: h - 6, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14, border: ghost ? `4px dashed ${col}` : 'none', background: it.kind === 'glow' ? 'rgba(245,159,10,0.28)' : ghost ? 'rgba(239,67,67,0.06)' : 'none', color: col, opacity: p * (ghost ? 0.75 : 1), transform: `scale(${Math.min(1, 0.8 + 0.2 * pop(f, it.at))})` }}>
                  <Tex tex={it.t} size={size} />
                  {it.kind === 'ghost' && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 6, borderRadius: 3, background: RED, transform: 'rotate(-8deg)' }} />}
                </div>
              );
            })}
            {f >= r.nAt && (
              <div style={{ position: 'absolute', left: countX, top: y + 3, height: h - 6, minWidth: 100, padding: '0 14px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 999, background: r.color, color: '#fff', fontSize: size, fontWeight: 900, opacity: ease(f, r.nAt, 8), transform: `scale(${Math.min(1.05, pop(f, r.nAt)) * (1 + 0.18 * pulse)})` }}>
                ×{r.n}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

/** A crossed-out pair chip (wrong or out of range). */
const Ghost: React.FC<{ x: number; y: number; start: number; t: string; end?: number; size?: number }> = ({ x, y, start, t, end = INF, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', border: `4px dashed ${RED}`, borderRadius: 14, padding: '0 16px', background: 'rgba(239,67,67,0.06)', color: RED, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={t} size={size} />
      <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 6, borderRadius: 3, background: RED, transform: 'rotate(-8deg)' }} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  const pr = wf(s, 0, 'product');
  const hl = ease(f, pr + 24, 14);
  return (
    <>
      <EqSplit x={960} y={150} center size={130} parts={[[T`21 + 28`, wf(s, 0, 'twenty one')], [T`= ${gc(49)}`, wf(s, 0, 'forty nine')]]} />
      <EqSplit x={960} y={360} center size={120} parts={[[T`21 \times 28`, wf(s, 0, 'their')], [T`= 588`, pr + 8], [T`= ${gc(49)} \times 12`, pr + 22]]} />
      {f >= pr + 38 && (
        <div style={{ position: 'absolute', left: 960, top: 590, transform: `translateX(-50%) scale(${Math.min(1.05, pop(f, pr + 38))})`, whiteSpace: 'nowrap', padding: '4px 36px', border: `6px solid ${OK}`, borderRadius: 28, background: '#fff', opacity: ease(f, pr + 38, 8) }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${hl * 100}%`, background: C.primarySoft, borderRadius: 20 }} />
          <span style={{ position: 'relative' }}><Tex tex={T`${gc(49)} \mid 588\ \ \checkmark`} size={120} /></span>
        </div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = scene;
  const ws = [wf(s, 3, 'eleven'), wf(s, 3, 'twenty four'), wf(s, 3, 'thirty one'), wf(s, 3, 'sixty two'), wf(s, 3, 'ninety two')];
  return (
    <>
      <QCard y={170} w={1800} sz={56} m2={wf(s, 1, 'at most sixty')} m3={wf(s, 2, 'plus')} />
      <ChoiceRow x={120} y={560} size={56} pulses={ws} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <QCard y={125} w={1800} sz={48} m2={wf(s, 1, 'less than')} m3={wf(s, 0, 'divides')} />
      <Chip x={60} y={300} start={wf(s, 0, 'three')} color={GRN} soft size={56}><Tex tex="(3,6)" size={56} /></Chip>
      <Eq x={330} y={300} start={wf(s, 0, 'nine', 0, -8)} tex={T`3 + 6 = 9`} size={56} />
      <Eq x={760} y={300} start={wf(s, 0, 'eighteen', 0, -8)} tex={T`3 \times 6 = 18`} size={56} />
      <Eq x={1280} y={300} start={wf(s, 0, 'eighteen', 0, 8)} tex={T`18 \div 9 = 2`} size={56} />
      <Tick x={1650} y={294} start={wf(s, 0, 'eighteen', 0, 20)} size={70} />
      <Chip x={60} y={450} start={wf(s, 1, 'three six')} color={GRN} soft size={56}><Tex tex="(3,6)" size={56} /></Chip>
      <Label x={330} y={458} center={false} start={wf(s, 1, 'counts')} color={OK} size={52}>a &lt; b, so it counts</Label>
      <Ghost x={60} y={570} start={wf(s, 1, 'six three')} t="(6,3)" size={56} />
      <Label x={330} y={580} center={false} start={wf(s, 1, 'does not')} color={RED} size={52}>6 is not less than 3</Label>
      <Ghost x={60} y={690} start={wf(s, 1, 'two two')} t="(2,2)" size={56} />
      <Label x={330} y={700} center={false} start={wf(s, 1, 'out')} color={RED} size={52}>2 is not less than 2</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Gcd: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <Eq x={160} y={120} start={wf(s, 0, 'call it g', 2)} tex={T`g = \gcd(a, b)`} size={84} />
      <Label x={160} y={235} center={false} start={wf(s, 0, 'greatest')} color={C.muted} size={52}>greatest common divisor</Label>
      <Eq x={160} y={310} start={wf(s, 1, 'g times x')} tex={T`a = g \cdot x`} size={84} />
      <Eq x={160} y={420} start={wf(s, 1, 'g times y')} tex={T`b = g \cdot y`} size={84} />
      <Chip x={900} y={370} start={wf(s, 1, 'no factor')} color={VIO} soft size={56}><Tex tex={T`\gcd(x, y) = 1`} size={60} /></Chip>
      <EqSplit x={160} y={570} size={72} parts={[[T`21 =`, wf(s, 2, 'twenty one')], [T`7 \cdot`, wf(s, 2, 'seven')], [T`3`, wf(s, 2, 'three')]]} />
      <EqSplit x={160} y={675} size={72} parts={[[T`28 =`, wf(s, 2, 'twenty eight')], [T`7 \cdot`, wf(s, 2, 'seven', 0, 6)], [T`4`, wf(s, 2, 'four')]]} />
      <EqSplit x={900} y={620} size={72} parts={[[T`g = 7,`, wf(s, 2, 'seven')], [T`x = 3,`, wf(s, 2, 'three')], [T`y = 4`, wf(s, 2, 'four')]]} />
    </>
  );
};

const Key: SceneComponent = ({ scene }) => {
  const s = scene;
  const xyOut = wf(s, 4, 'from');
  return (
    <>
      <Eq x={80} y={140} start={wf(s, 0, 'sum')} tex={T`a + b = g\,(x + y)`} size={60} />
      <Eq x={80} y={240} start={wf(s, 0, 'product')} tex={T`ab = g^2\, xy`} size={60} />
      <Eq x={80} y={380} start={wf(s, 1, 'cancel')} end={wf(s, 1, 'one')} tex={T`g\,(x + y) \mid g \cdot g\, xy`} size={60} />
      <Eq x={80} y={380} start={wf(s, 1, 'one')} tex={T`\cancel{g}\,(x + y) \mid \cancel{g} \cdot g\, xy`} size={60} />
      <Eq x={80} y={500} start={wf(s, 1, 'so x plus y')} end={xyOut} tex={T`(x + y) \mid g\, ${rc('xy')}`} size={64} />
      <Boxed x={80} y={640} start={wf(s, 4, 'into g', 1)} color={OK}>
        <Tex tex={T`(x + y) \mid g`} size={96} color={OK} />
      </Boxed>
      <Eq x={1000} y={140} start={wf(s, 2, 'x plus y')} tex={T`d \mid (x + y)`} size={56} />
      <Eq x={1000} y={225} start={wf(s, 2, 'and x')} tex={T`d \mid x`} size={56} />
      <Eq x={1000} y={320} start={wf(s, 2, 'difference')} tex={T`d \mid (x + y) - x = y`} size={56} />
      <Eq x={1000} y={450} start={wf(s, 3, 'no factor', 1)} tex={T`\gcd(x, y) = 1`} size={56} />
      <Eq x={1000} y={540} start={wf(s, 3, 'with x', 1)} tex={T`\gcd(x + y,\ x) = 1`} size={56} />
      <Eq x={1000} y={630} start={wf(s, 3, 'with y', 1)} tex={T`\gcd(x + y,\ y) = 1`} size={56} />
      <Eq x={1000} y={735} start={wf(s, 4, 'no help')} tex={T`\gcd(x + y,\ xy) = 1`} size={56} />
    </>
  );
};

const Family: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <Eq x={960} y={100} center start={wf(s, 0, 'g equals k')} tex={T`g = k\,(x + y)`} size={100} />
      <Boxed x={280} y={290} start={wf(s, 1, 'a is k')} color={GRN} pad="14px 40px">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Tex tex={T`a = k\, x\,(x + y)`} size={76} />
          <div style={{ opacity: ease(useCurrentFrame(), wf(s, 1, 'b is k'), 8), minHeight: 90 }}><Tex tex={T`b = k\, y\,(x + y)`} size={76} /></div>
        </div>
      </Boxed>
      <EqSplit x={160} y={600} size={64} parts={[[T`x = 3,`, wf(s, 2, 'three')], [T`y = 4,`, wf(s, 2, 'four')], [T`k = 1`, wf(s, 2, 'one')]]} />
      <Eq x={160} y={720} start={wf(s, 2, 'twenty one')} tex={T`a = 1 \cdot 3 \cdot 7 = 21`} size={68} />
      <Tick x={800} y={716} start={wf(s, 2, 'twenty one', 0, 14)} size={64} />
      <Eq x={960} y={720} start={wf(s, 2, 'twenty eight')} tex={T`b = 1 \cdot 4 \cdot 7 = 28`} size={68} />
      <Tick x={1610} y={716} start={wf(s, 2, 'twenty eight', 0, 14)} size={64} />
    </>
  );
};

// ---------- the counting ladder ----------
// [y, x, base a, base b, count, last a, last b]
const LAD: [number, number, number, number, number, number, number][] = [
  [2, 1, 3, 6, 10, 30, 60],
  [3, 1, 4, 12, 5, 20, 60],
  [3, 2, 10, 15, 4, 40, 60],
  [4, 1, 5, 20, 3, 15, 60],
  [4, 3, 21, 28, 2, 42, 56],
  [5, 1, 6, 30, 2, 12, 60],
  [5, 2, 14, 35, 1, 14, 35],
  [5, 3, 24, 40, 1, 24, 40],
  [5, 4, 36, 45, 1, 36, 45],
  [6, 1, 7, 42, 1, 7, 42],
  [7, 1, 8, 56, 1, 8, 56],
];
const mkRow = (r: number, labAt: number, baseAt: number, nAt: number, lastAt = nAt): Row => {
  const [y, x, a, b, n, la, lb] = LAD[r];
  const items: Item[] = [{ t: `(${a},${b})`, at: baseAt }];
  if (n >= 3) items.push({ t: '', kind: 'dots', at: lastAt });
  if (n >= 2) items.push({ t: `(${la},${lb})`, at: lastAt });
  return { lab: T`y{=}${y},\ x{=}${x}`, labAt, items, n, nAt, color: GRN };
};

const Count: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  const rows: Row[] = [
    mkRow(0, wf(s, 2, 'when'), wf(s, 2, 'three'), wf(s, 2, 'ten')),
    mkRow(1, wf(s, 3, 'one'), wf(s, 3, 'four'), wf(s, 3, 'five')),
    mkRow(2, wf(s, 3, 'two'), wf(s, 3, 'ten'), wf(s, 3, 'four', 0, 0, 1)),
    mkRow(3, wf(s, 4, 'one'), wf(s, 5, 'five'), wf(s, 5, 'three')),
    mkRow(4, wf(s, 4, 'three'), wf(s, 5, 'twenty one'), wf(s, 5, 'twice')),
    mkRow(5, wf(s, 6, 'one'), wf(s, 6, 'six'), wf(s, 6, 'twice')),
    mkRow(6, wf(s, 7, 'fourteen'), wf(s, 7, 'thirty five'), wf(s, 7, 'thirty five', 0, 16)),
    mkRow(7, wf(s, 7, 'twenty four'), wf(s, 7, 'twenty four forty', 2), wf(s, 7, 'twenty four forty', 2, 16)),
    mkRow(8, wf(s, 7, 'thirty six'), wf(s, 7, 'thirty six forty five', 3), wf(s, 7, 'once')),
    mkRow(9, wf(s, 8, 'six'), wf(s, 8, 'forty two'), wf(s, 8, 'forty two', 0, 18)),
    mkRow(10, wf(s, 8, 'y is seven', 2), wf(s, 8, 'fifty six'), wf(s, 8, 'once')),
  ];
  // L11 pulses the first five counts, L12 the last six
  const p1 = [wf(s, 11, 'ten'), wf(s, 11, 'five', 0, 0, 1), wf(s, 11, 'four'), wf(s, 11, 'three'), wf(s, 11, 'two', 0, 0, 0)];
  p1.forEach((p, i) => { rows[i].pulseAt = p; });
  rows.forEach((r, i) => { if (i >= 5) r.pulseAt = wf(s, 12, 'last six', 0, 20 + (i - 5) * 6); });
  const Y0 = 120, PITCH = 66, RX = 1050;
  const lStart = wf(s, 11, 'add');
  const brace = (r0: number, r1: number, at0: number) => f >= at0 && (
    <div style={{ position: 'absolute', left: 990, top: Y0 + r0 * PITCH + 4, width: 26, height: (r1 - r0) * PITCH - 8, borderRight: `7px solid ${VIO}`, borderTop: `7px solid ${VIO}`, borderBottom: `7px solid ${VIO}`, borderRadius: '0 18px 18px 0', opacity: ease(f, at0, 10) }} />
  );
  return (
    <>
      {/* L0: a sample ladder, no limit yet */}
      <Win from={wf(s, 0, 'ladder', 0, -6)} to={wf(s, 2, 'when')}>
        <Label x={60} y={140} center={false} start={wf(s, 0, 'base')} color={C.muted} size={52}>base pair → ladder</Label>
        <Chip x={60} y={280} start={wf(s, 0, 'pair', 0, 0, 1)} color={GRN} soft size={56}><Tex tex="(21,28)" size={56} /></Chip>
        <Chip x={60} y={410} start={wf(s, 0, 'two times it')} color={GRN} soft size={56}><Tex tex={T`\times 2 \to (42,56)`} size={56} /></Chip>
        <Chip x={60} y={540} start={wf(s, 0, 'three times it')} color={GRN} soft size={56}><Tex tex={T`\times 3 \to (63,84)`} size={56} /></Chip>
      </Win>
      <Board rows={rows} y0={Y0} pitch={PITCH} size={48} labW={340} countX={840} boardR={980} />
      {/* right area */}
      <Win from={wf(s, 1, 'sixty')} to={INF}>
        <Chip x={RX} y={130} start={wf(s, 1, 'sixty')} color={RED} soft size={56}><Tex tex={T`b \le 60`} size={56} /></Chip>
        <Eq x={RX} y={235} start={wf(s, 1, 'sixty', 0, 6)} tex={T`b = k\, y\,(x + y)`} size={60} />
      </Win>
      {/* L4: x = 2 crossed */}
      <Win from={wf(s, 4, 'not')} to={wf(s, 6, 'when')}>
        <Ghost x={RX} y={350} start={wf(s, 4, 'not')} t={T`y = 4,\ x = 2`} size={52} />
        <Label x={RX} y={450} center={false} start={wf(s, 4, 'share')} color={RED} size={52}>2 and 4 share the factor 2</Label>
      </Win>
      {/* L6: y = 5 */}
      <Win from={wf(s, 6, 'when')} to={wf(s, 8, 'next')}>
        <Eq x={RX} y={350} start={wf(s, 6, 'x goes')} tex={T`y = 5:\ x = 1, 2, 3, 4`} size={60} />
      </Win>
      {/* L9-L10: everything bigger overshoots */}
      <Win from={wf(s, 9, 'the next')} to={lStart}>
        <Label x={RX} y={335} center={false} start={wf(s, 9, 'no shared')} color={C.muted} size={48}>x = 2, 3, 4 share a factor with 6</Label>
        <Eq x={RX} y={415} start={wf(s, 9, 'sixty six')} tex={T`y = 6,\ x = 5:\ b = 6 \cdot 11 = 66`} size={52} />
        <Eq x={RX} y={500} start={wf(s, 9, 'sixty three')} tex={T`y = 7,\ x = 2:\ b = 7 \cdot 9 = 63`} size={52} />
        <Label x={RX} y={585} center={false} start={wf(s, 9, 'sixty three', 0, 10)} color={RED} size={52}>both b &gt; 60</Label>
        <EqSplit x={RX} y={670} size={56} parts={[[T`y \ge 8:\ b \ge 8 \cdot 9`, wf(s, 10, 'at least')], [T`= 72`, wf(s, 10, 'seventy two')]]} />
        <Label x={RX} y={760} center={false} start={wf(s, 10, 'seventy two', 0, 10)} color={RED} size={52}>72 &gt; 60</Label>
      </Win>
      {/* L11: first five rows */}
      {brace(0, 5, wf(s, 11, 'first five'))}
      <Win from={lStart} to={INF}>
        <EqSplit x={RX} y={350} size={56} parts={[[T`10`, p1[0]], [T`+ 5`, p1[1]], [T`+ 4`, p1[2]], [T`+ 3`, p1[3]], [T`+ 2`, p1[4]], [T`= ${gc(24)}`, wf(s, 11, 'twenty four')]]} />
      </Win>
      {/* L12: last six rows */}
      {brace(5, 11, wf(s, 12, 'last six'))}
      <Win from={wf(s, 12, 'last')} to={INF}>
        <EqSplit x={RX} y={440} size={56} parts={[[T`2`, wf(s, 12, 'two')], [T`+ 1`, wf(s, 12, 'five', 0, 0)], [T`+ 1`, wf(s, 12, 'five', 0, 4)], [T`+ 1`, wf(s, 12, 'five', 0, 8)], [T`+ 1`, wf(s, 12, 'five', 0, 12)], [T`+ 1`, wf(s, 12, 'ones')], [T`= ${gc(7)}`, wf(s, 12, 'seven')]]} />
        <Eq x={RX} y={560} start={wf(s, 12, 'more')} end={wf(s, 12, 'thirty one')} tex={T`24 + 7 = ?`} size={72} />
        <Eq x={RX} y={560} start={wf(s, 12, 'thirty one')} tex={T`24 + 7 = ${gc(31)}`} size={72} />
        <Chip x={RX} y={730} start={wf(s, 12, 'choice')} color={OK} size={56}>Choice C</Chip>
      </Win>
      <Answer x={1740} y={680} value="31" start={wf(s, 12, 'thirty one', 0, 6)} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const Setup: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={100} y={130} start={wf(s, 0, 'quotient')} tex={T`\dfrac{ab}{a + b} = m`} size={72} />
      <EqSplit x={100} y={340} size={64} parts={[[T`ab =`, wf(s, 0, 'so a times b')], [T`ma`, wf(s, 0, 'm times a')], [T`+ mb`, wf(s, 0, 'plus')]]} />
      <Eq x={100} y={445} start={wf(s, 1, 'terms')} tex={T`ab - ma - mb = 0`} size={64} />
      <EqSplit x={100} y={550} size={64} parts={[[T`ab - ma - mb`, wf(s, 1, 'add')], [vc('+ m^2'), wf(s, 1, 'squared')], [vc('= m^2'), wf(s, 1, 'each')]]} />
      <Boxed x={100} y={680} start={wf(s, 2, 'a minus m')} color={OK}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Tex tex={T`(a - m)(b - m)`} size={84} color={OK} />
          <span style={{ opacity: ease(f, wf(s, 2, 'equals'), 8) }}><Tex tex={T`= m^2`} size={84} color={OK} /></span>
        </span>
      </Boxed>
      <Eq x={1060} y={150} start={wf(s, 3, 'a times b')} tex={T`ab = mb + ma > mb`} size={56} />
      <Eq x={1060} y={240} start={wf(s, 3, 'so a beats m')} tex={T`\Rightarrow\ a > m`} size={56} />
      <Eq x={1060} y={330} start={wf(s, 3, 'same for b')} tex={T`\text{likewise}\ b > m`} size={56} />
      <Chip x={1060} y={450} start={wf(s, 3, 'positive')} color={OK} soft size={48}>both brackets &gt; 0</Chip>
    </>
  );
};

const SPLIT_M: [number, number, string, string][] = [
  [1, 36, T`1 \times 36`, '(7,42)'],
  [2, 18, T`2 \times 18`, '(8,24)'],
  [3, 12, T`3 \times 12`, '(9,18)'],
  [4, 9, T`4 \times 9`, '(10,15)'],
];
// m -> number of pairs a < b <= 60 (every other m under 30 gives none)
const TABLE: [number, number][] = [[2, 1], [3, 1], [4, 2], [5, 1], [6, 4], [7, 1], [8, 2], [9, 1], [10, 3], [12, 5], [14, 1], [15, 2], [16, 1], [18, 2], [20, 2], [24, 2]];

const Split: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  const t5 = wf(s, 5, 'since');
  const t6 = wf(s, 6, 'do');
  return (
    <>
      <Win from={0} to={wf(s, 1, 'try')}>
        <Eq x={100} y={150} start={wf(s, 0, 'two')} tex={T`m^2 = \text{small} \times \text{big}`} size={72} />
        <Eq x={100} y={300} start={wf(s, 0, 'goes with a')} tex={T`\text{small} \to a - m`} size={64} />
        <Eq x={100} y={410} start={wf(s, 0, 'goes with a', 0, 8)} tex={T`\text{big} \to b - m`} size={64} />
      </Win>
      <Win from={wf(s, 1, 'try')} to={t5}>
        <Eq x={100} y={140} start={wf(s, 1, 'six')} tex={T`m = 6`} size={72} />
        <Eq x={100} y={250} start={wf(s, 1, 'thirty six')} tex={T`m^2 = 36`} size={72} />
        <Eq x={760} y={140} start={wf(s, 1, 'thirty six', 0, 10)} tex={T`(a - 6)(b - 6) = 36`} size={64} />
        {SPLIT_M.map(([a, b, tex], i) => {
          const y = 390 + i * 100;
          const tS = [wf(s, 2, 'thirty six', 0, 0, 1), wf(s, 2, 'eighteen'), wf(s, 2, 'twelve'), wf(s, 2, 'nine')][i];
          const tP = [wf(s, 3, 'forty two'), wf(s, 3, 'twenty four'), wf(s, 4, 'nine eighteen'), wf(s, 4, 'ten fifteen')][i];
          return (
            <div key={i}>
              <Eq x={100} y={y} start={tS} tex={tex} size={64} />
              <Eq x={560} y={y} start={tP - 8} tex={T`\xrightarrow{\ +6\ }`} size={64} />
              <Eq x={880} y={y} start={tP} tex={T`(${a + 6},\ ${b + 6})`} size={64} color={C.ink} />
              <Tick x={1240} y={y - 2} start={tP + 10} size={60} />
            </div>
          );
        })}
        <Chip x={1450} y={560} start={wf(s, 4, 'all four')} color={OK} soft size={48}>all b ≤ 60</Chip>
      </Win>
      <Win from={t5} to={t6}>
        <Eq x={100} y={150} start={wf(s, 5, 'since')} tex={T`a < b`} size={72} />
        <EqSplit x={100} y={300} size={72} parts={[[T`m = \dfrac{ab}{a + b} < \dfrac{b}{2}`, wf(s, 5, 'm is less')], [T`\le 30`, wf(s, 5, 'thirty')]]} />
      </Win>
      <Win from={t6}>
        <Label x={100} y={130} center={false} start={t6 + 4} color={C.muted} size={52}>every m under 30: how many pairs</Label>
        {TABLE.map(([m, n], i) => {
          const col = i % 6, row = Math.floor(i / 6);
          const st = wf(s, 6, 'every') + Math.round((i * (wf(s, 6, 'sixty') - wf(s, 6, 'every'))) / TABLE.length);
          return (
            <div key={m} style={{ position: 'absolute', left: 60 + col * 298, top: 190 + row * 108, width: 285, height: 96, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `4px solid ${EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '0 16px', whiteSpace: 'nowrap', opacity: ease(f, st, 8), transform: `scale(${Math.min(1, 0.8 + 0.2 * pop(f, st))})` }}>
              <Tex tex={`m = ${m}`} size={48} />
              <span style={{ fontSize: 56, fontWeight: 900, color: GRN }}>{n}</span>
            </div>
          );
        })}
        <Chip x={60} y={525} start={wf(s, 6, 'keep b')} color={RED} soft size={48}><Tex tex={T`b \le 60`} size={52} /></Chip>
        <Label x={400} y={540} center={false} start={wf(s, 6, 'keep b', 0, 6)} color={C.muted} size={48}>every other m: 0</Label>
        <EqSplit x={960} y={622} center size={80} parts={[[T`1 + 1 + 2 + \cdots + 2`, wf(s, 6, 'you get')], [T`= ${gc(31)}`, wf(s, 6, 'thirty one')]]} />
        <Tick x={1650} y={622} start={wf(s, 6, 'thirty one', 0, 14)} size={90} />
        <Chip x={960} y={738} center start={wf(s, 7, 'when the')} color={VIO} soft size={48}>use it when m is fixed, like m = 6</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; title: string; start: number; act: [number, number][]; h?: number; children: React.ReactNode }> = ({ x, y, title, start, act, h = 290, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const on = act.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (on ? 1 : 0.45) }}>
      <div style={{ position: 'absolute', left: 24, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 52, fontWeight: 900 }}>{title}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const s = scene;
  const A = [0, 1, 2, 3, 4].map((i) => at(s, i, 0));
  const fin = A[4];
  return (
    <>
      <Win to={fin}>
      <TrapCard x={50} y={122} h={342} title="A 11" start={A[0]} act={[[A[0], A[1]]]}>
        <Label x={30} y={96} center={false} start={wf(s, 0, 'base pairs')} color={RED} size={48}>counted the base pairs</Label>
        <Label x={30} y={160} center={false} start={wf(s, 0, 'never')} color={RED} size={48}>and never climbed</Label>
        <Chip x={30} y={230} start={wf(s, 0, 'ladders')} color={RED} soft size={48}>no ×2, ×3, …</Chip>
      </TrapCard>
      <TrapCard x={990} y={122} h={342} title="B 24" start={A[1]} act={[[A[1], A[2]]]}>
        <Label x={30} y={96} center={false} start={wf(s, 1, 'stopped')} color={RED} size={48}>stopped after five ladders</Label>
        <EqSplit x={30} y={150} size={60} parts={[[T`10 + 5 + 4 + 3 + 2`, wf(s, 1, 'first five')], [T`= 24`, wf(s, 1, 'ladders')]]} lastColor={RED} />
        <Chip x={30} y={230} start={wf(s, 1, 'ladders', 0, 10)} color={C.muted} soft size={48}>6 rows left out</Chip>
      </TrapCard>
      <TrapCard x={50} y={478} h={342} title="D 62" start={A[2]} act={[[A[2], A[3]]]}>
        <Label x={30} y={96} center={false} start={wf(s, 2, 'doubled')} color={RED} size={48}>31 doubled</Label>
        <EqSplit x={30} y={150} size={60} parts={[[T`31 \times 2`, wf(s, 2, 'thirty one')], [T`= 62`, wf(s, 2, 'doubled')]]} lastColor={RED} />
        <Chip x={30} y={230} start={wf(s, 2, 'six three')} color={GRN} soft size={48}><Tex tex="(3,6)" size={48} /></Chip>
        <Ghost x={250} y={236} start={wf(s, 2, 'six three')} t="(6,3)" size={48} />
      </TrapCard>
      <TrapCard x={990} y={478} h={342} title="E 92" start={A[3]} act={[[A[3], A[4]]]}>
        <EqSplit x={30} y={88} size={60} parts={[[T`62 + 30`, wf(s, 3, 'sixty two')], [T`= 92`, wf(s, 3, 'thirty')]]} lastColor={RED} />
        <Label x={30} y={166} center={false} start={wf(s, 3, 'equal pairs')} color={RED} size={48}>plus the equal pairs</Label>
        <Ghost x={30} y={236} start={wf(s, 3, 'two two')} t="(2,2)" size={48} />
        <Ghost x={230} y={236} start={wf(s, 3, 'two two', 0, 8)} t="(4,4)" size={48} />
        <Label x={430} y={240} center={false} start={wf(s, 3, 'two two', 0, 14)} color={RED} size={48}>…</Label>
        <Ghost x={500} y={236} start={wf(s, 3, 'two two', 0, 20)} t="(60,60)" size={48} />
      </TrapCard>
      </Win>
      <Win from={fin}>
        <div style={{ position: 'absolute', left: 320, top: 190, width: 1280, height: 540, boxSizing: 'border-box', background: '#fff', border: `6px solid ${OK}`, borderRadius: 36, boxShadow: '0 12px 40px rgba(30,40,80,0.18)' }} />
        <Eq x={960} y={230} center start={wf(s, 4, 'less than')} tex={T`a < b`} size={110} color={OK} />
        <Ghost x={460} y={430} start={wf(s, 4, 'flipped')} t="(6,3)" size={72} />
        <Ghost x={800} y={430} start={wf(s, 4, 'equal')} t="(2,2)" size={72} />
        <Label x={1130} y={445} center={false} start={wf(s, 4, 'equal', 0, 6)} color={RED} size={52}>both out</Label>
        <Eq x={960} y={580} center start={wf(s, 4, 'both')} tex={T`${gc(31)}\ \text{pairs}`} size={90} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard y={200} w={1800} sz={60} lim={40} m2={wf(scene, 0, 'at most')} />
    <Eq x={960} y={520} center start={wf(scene, 0, 'forty')} tex={T`a < b \le 40`} size={120} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} y={150} lim={40} />
    <Eq x={560} y={560} center start={6} tex={T`a < b \le 40`} size={84} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const s = scene;
  const mk2 = (lab: string, labAt: number, a: number, b: number, n: number, la: number, lb: number, baseAt: number, nAt: number, glow = false): Row => {
    const items: Item[] = [{ t: `(${a},${b})`, at: baseAt, kind: glow ? 'glow' : undefined }];
    if (n >= 3) items.push({ t: '', kind: 'dots', at: nAt });
    if (n >= 2) items.push({ t: `(${la},${lb})`, at: nAt });
    return { lab, labAt, items, n, nAt, color: GRN };
  };
  const rows: Row[] = [
    mk2(T`y{=}2,\ x{=}1`, wf(s, 0, 'three'), 3, 6, 6, 18, 36, wf(s, 0, 'three'), wf(s, 0, 'six', 0, 0, 1)),
    mk2(T`y{=}3,\ x{=}1`, wf(s, 0, 'four'), 4, 12, 3, 12, 36, wf(s, 0, 'four'), wf(s, 0, 'three', 0, 0, 1)),
    mk2(T`y{=}3,\ x{=}2`, wf(s, 0, 'ten'), 10, 15, 2, 20, 30, wf(s, 0, 'ten'), wf(s, 0, 'twice')),
    mk2(T`y{=}4,\ x{=}1`, wf(s, 1, 'five'), 5, 20, 2, 10, 40, wf(s, 1, 'five'), wf(s, 1, 'twice')),
    mk2(T`y{=}4,\ x{=}3`, wf(s, 1, 'twenty one'), 21, 28, 1, 21, 28, wf(s, 1, 'twenty one'), wf(s, 1, 'once'), true),
    mk2(T`y{=}5,\ x{=}1`, wf(s, 2, 'six'), 6, 30, 1, 6, 30, wf(s, 2, 'six'), wf(s, 2, 'thirty', 0, 12)),
    mk2(T`y{=}5,\ x{=}2`, wf(s, 2, 'fourteen'), 14, 35, 1, 14, 35, wf(s, 2, 'thirty five'), wf(s, 2, 'thirty five', 0, 12)),
    mk2(T`y{=}5,\ x{=}3`, wf(s, 2, 'twenty four'), 24, 40, 1, 24, 40, wf(s, 2, 'forty'), wf(s, 2, 'forty', 0, 12)),
  ];
  const f = useCurrentFrame();
  const sumAt = [wf(s, 3, 'six'), wf(s, 3, 'three'), wf(s, 3, 'two'), wf(s, 3, 'two', 0, 0, 1), wf(s, 3, 'four')];
  const over: [string, number][] = [['(36,45)', 0], ['(7,42)', 8], ['(8,56)', 16]];
  return (
    <>
      <Chip x={1050} y={130} start={wf(s, 0, 'three')} color={RED} soft size={56}><Tex tex={T`b \le 40`} size={56} /></Chip>
      <Board rows={rows} y0={130} pitch={80} size={48} labW={340} countX={840} boardR={980} />
      <Ghost x={1050} y={250} start={wf(s, 1, 'just')} t="(42,56)" size={52} />
      <Label x={1370} y={256} center={false} start={wf(s, 1, 'just')} color={RED} size={48}>b &gt; 40</Label>
      <Win from={wf(s, 2, 'each')} to={INF}>
        <Label x={1050} y={350} center={false} start={wf(s, 2, 'each')} color={C.muted} size={48}>too big now: b &gt; 40</Label>
        {over.map(([o, d], i) => (
          <div key={i} style={{ position: 'absolute', left: 1050 + i * 270, top: 425, whiteSpace: 'nowrap', border: `4px dashed ${C.muted}`, borderRadius: 14, padding: '0 14px', color: C.muted, opacity: ease(f, wf(s, 2, 'each', 0, d), 8) * 0.85 }}>
            <Tex tex={o} size={52} />
            <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 6, borderRadius: 3, background: RED, transform: 'rotate(-8deg)' }} />
          </div>
        ))}
      </Win>
      <Win from={wf(s, 3, 'six')}>
        <EqSplit x={1050} y={525} size={52} parts={[[T`6`, sumAt[0]], [T`+ 3`, sumAt[1]], [T`+ 2`, sumAt[2]], [T`+ 2`, sumAt[3]], [T`+ 1 + 1 + 1 + 1`, sumAt[4]]]} />
        <Eq x={1050} y={640} start={sumAt[4] + 6} end={wf(s, 3, 'seventeen')} tex={T`= \ ?`} size={90} />
        <Eq x={1050} y={640} start={wf(s, 3, 'seventeen')} tex={T`= ${gc(17)}`} size={90} />
      </Win>
      <Answer x={1660} y={745} value="17" start={wf(s, 3, 'seventeen', 0, 8)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <Win from={0} to={at(s, 2, 0.05)}>
        <Eq x={960} y={250} center start={wf(s, 0, 'gcd')} tex={T`a = g x,\quad b = g y`} size={84} />
        <Chip x={960} y={400} center start={wf(s, 0, 'no factor')} color={VIO} soft size={56}><Tex tex={T`\gcd(x, y) = 1`} size={60} /></Chip>
        <EqSplit x={960} y={560} center size={80} parts={[[T`\gcd(x + y,\ xy) = 1`, wf(s, 1, 'shares')], [T`\Rightarrow`, wf(s, 1, 'so')], [T`${gc('(x + y) \\mid g')}`, wf(s, 1, 'go into')]]} />
      </Win>
      <SignOff start={at(s, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gcd': Gcd,
  'sol1-key': Key,
  'sol1-family': Family,
  'sol1-count': Count,
  'sol2-setup': Setup,
  'sol2-split': Split,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sum and the product of 21 and 28, an arrow between. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Sum Fits', <span key="p" style={{ color: RED }}>Product?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <Tex tex={T`21 + 28 = ${gc(49)}`} size={96} />
      <svg width={120} height={130} viewBox="0 0 120 130">
        <path d="M60 6 V92 M22 62 L60 112 L98 62" fill="none" stroke={VIO} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Tex tex={T`21 \times 28`} size={96} />
    </div>
  </ThumbFrame>
);

export type { Scene };
