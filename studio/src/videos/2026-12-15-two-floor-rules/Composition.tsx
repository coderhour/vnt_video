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

export const SLUG = '2026-12-15-two-floor-rules';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase (space-separated whisper tokens) in line i; `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;

const EQ1 = T`x\lfloor y\rfloor = 36`;
const EQ2 = T`y\lfloor x\rfloor = 28`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** A white equation card (the two big rules). */
const EqCard: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', fontSize: size, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      {children}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; d?: number }> = ({ x, y, value, start, d = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round "+" / "−" sign badge (top-left of the squeeze scenes). */
const SignBadge: React.FC<{ x: number; y: number; sign: '+' | '−'; start?: number; end?: number }> = ({ x, y, sign, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const col = sign === '+' ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 96, height: 96, borderRadius: '50%', background: col, color: '#fff', fontSize: 84, fontWeight: 900, lineHeight: '86px', textAlign: 'center', opacity: ease(f, start, 10), transform: `scale(${pop(f, start)})` }}>{sign}</div>
  );
};

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, <>ordered pairs of real numbers <Tex tex="(x, y)" size={sz} /></>)} satisfy {mk(m2, <span style={{ whiteSpace: 'nowrap' }}><Tex tex={EQ1} size={sz} /></span>)} and {mk(m3, <span style={{ whiteSpace: 'nowrap' }}><Tex tex={EQ2} size={sz} /></span>)}? (Here <Tex tex={T`\lfloor t\rfloor`} size={sz} /> is the greatest integer not larger than <Tex tex="t" size={sz} />.)
    </div>
  );
};
const CHOICES = ['2', '4', '5', '6', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '2px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- test tables ----------
type Cell = { tex: string; at: number; color?: string; alt?: { tex: string; at: number } };
type Row = { cells: Cell[]; ok?: boolean; okAt?: number };
type Col = { w: number; head: string; color?: string };
const GridTable: React.FC<{ x: number; y: number; cols: Col[]; rows: Row[]; headAt: number; size?: number; rowH?: number; end?: number; glow?: Record<number, { at: number; color: string }> }> = ({
  x, y, cols, rows, headAt, size = 56, rowH = 110, end = INF, glow = {},
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const HEAD = 95;
  const xs: number[] = [];
  let acc = 0;
  cols.forEach((c) => { xs.push(acc); acc += c.w; });
  const Wd = acc;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {cols.map((c, j) => (
        <div key={j} style={{ position: 'absolute', left: x + xs[j], top: y, width: c.w, height: HEAD - 10, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, headAt, 10) }}>
          {c.head && <Tex tex={c.head} size={size - 4} color={c.color ?? C.muted} />}
        </div>
      ))}
      <div style={{ position: 'absolute', left: x, top: y + HEAD - 8, width: Wd * ease(f, headAt, 20), height: 6, borderRadius: 3, background: MET }} />
      {rows.map((r, i) => {
        const top = y + HEAD + i * rowH;
        const bg = r.okAt !== undefined && f >= r.okAt ? (r.ok ? 'rgba(33,196,93,0.13)' : 'rgba(239,67,67,0.10)') : 'transparent';
        const g = glow[i];
        const gp = g && f >= g.at ? 0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, (f - g.at) / 24)) : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - 8, top: top + 4, width: Wd + 16, height: rowH - 8, borderRadius: 18, background: bg }} />
            {g && f >= g.at && <div style={{ position: 'absolute', left: x - 8, top: top + 4, width: Wd + 16, height: rowH - 8, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${g.color}`, opacity: gp, boxShadow: `0 0 24px ${g.color}` }} />}
            {r.cells.map((c, j) => {
              if (f < c.at) return null;
              const shown = c.alt && f >= c.alt.at ? c.alt.tex : c.tex;
              const mark = shown === '✓' || shown === '✗';
              return (
                <div key={j} style={{ position: 'absolute', left: x + xs[j], top, width: cols[j].w, height: rowH, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: ease(f, c.at, 8), transform: `translateY(${(1 - ease(f, c.at, 10)) * 12}px)` }}>
                  {mark ? <span style={{ fontSize: size + 8, fontWeight: 900, color: shown === '✓' ? OK : RED }}>{shown}</span> : <Tex tex={shown} size={size} color={c.alt && f >= c.alt.at ? RED : c.color ?? C.ink} />}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

const POS_COLS: Col[] = [
  { w: 130, head: 'm', color: GRN }, { w: 340, head: T`y=28/m` }, { w: 330, head: T`n=\lfloor y\rfloor`, color: VIO },
  { w: 330, head: T`x=36/n` }, { w: 250, head: T`\lfloor x\rfloor`, color: GRN }, { w: 120, head: '' },
];
const NEG_COLS: Col[] = [
  { w: 120, head: 'n', color: VIO }, { w: 260, head: T`x=36/n` }, { w: 280, head: T`m=\lfloor x\rfloor`, color: GRN },
  { w: 260, head: T`y=28/m` }, { w: 250, head: T`\lfloor y\rfloor`, color: VIO }, { w: 90, head: '' },
];
const NEG_ROWS_RAW = [
  ['-1', '-36', '-36', '-7/9', '-1'],
  ['-2', '-18', '-18', '-14/9', '-2'],
  ['-3', '-12', '-12', '-7/3', '-3'],
  ['-4', '-9', '-9', '-28/9', '-4'],
  ['-5', '-36/5', '-8', '-7/2', T`-4\ne -5`],
];
/** The negative table with every cell appearing at `t(row, col)`. */
const negRows = (t: (r: number, c: number) => number, upto = 5): Row[] =>
  NEG_ROWS_RAW.slice(0, upto).map((raw, r) => ({
    ok: r < 4,
    okAt: t(r, 5),
    cells: [
      ...raw.map((tex, c) => ({ tex, at: t(r, c), color: r === 4 && c === 4 ? RED : undefined })),
      { tex: r < 4 ? '✓' : '✗', at: t(r, 5) },
    ],
  }));
/** Compact positive summary (48 px+) that the big positive table shrinks into. */
const PosMini: React.FC<{ x: number; y: number; start: number; end?: number; pulse?: number; rowH?: number }> = ({ x, y, start, end = INF, pulse = INF, rowH = 90 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rows = [['1', true], ['2', true], ['3', false], ['4', false]] as const;
  const pp = f >= pulse ? Math.sin(Math.PI * Math.min(1, (f - pulse) / 26)) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: GRN }}>Positive</div>
      {rows.map(([m, ok], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y + 170 + i * rowH, width: 470, height: rowH - 10, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', whiteSpace: 'nowrap',
          background: ok ? 'rgba(33,196,93,0.13)' : 'rgba(239,67,67,0.10)', border: ok && pp > 0.05 ? `6px solid ${OK}` : '6px solid transparent', transform: ok ? `scale(${1 + 0.06 * pp})` : 'none', boxShadow: ok && pp > 0.05 ? `0 0 ${24 * pp}px ${OK}` : 'none' }}>
          <Tex tex={`m=${m}`} size={56} color={GRN} />
          <span style={{ fontSize: 60, fontWeight: 900, color: ok ? OK : RED }}>{ok ? '✓' : '✗'}</span>
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tag = wf(scene, 0, 'found');
  const q = wf(scene, 0, 'guess');
  return (
    <>
      <EqCard x={120} y={230} w={900} start={0} size={110}><Tex tex={EQ1} size={110} /></EqCard>
      <EqCard x={120} y={470} w={900} start={6} size={110}><Tex tex={EQ2} size={110} /></EqCard>
      <Chip x={120} y={700} start={tag} color={GRN} soft size={52}>Evangeline: 1 pair found ✓</Chip>
      <div style={{ position: 'absolute', left: 1230, top: 290, width: 480, height: 360, opacity: ease(f, q, 12), transform: `scale(${0.85 + 0.15 * ease(f, q, 14)})`, background: C.card, border: `6px solid ${VIO}`, borderRadius: 60, boxShadow: '0 8px 30px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 80, fontWeight: 900, color: VIO }}>Guess?</div>
        <div style={{ fontSize: 190, fontWeight: 900, color: VIO, lineHeight: 1, opacity: 0.55 + 0.45 * Math.abs(Math.sin(f / 9)) }}>?</div>
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wf(scene, 3, 'two'), wf(scene, 3, 'four'), wf(scene, 3, 'five'), wf(scene, 4, 'six'), wf(scene, 4, 'eight')];
  const s = 1 - 0.4 * ease(f, 0, 26);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 135 + 100 * (1 - ease(f, 0, 26)), transformOrigin: '0 0', transform: `scale(${s})`, display: 'flex', gap: 140, whiteSpace: 'nowrap', opacity: 1 }}>
        <Tex tex={EQ1} size={110} />
        <Tex tex={EQ2} size={110} />
      </div>
      <Chip x={1210} y={162} start={0} color={GRN} soft size={48}>Evangeline: 1 pair found ✓</Chip>
      <QCard x={60} y={290} w={1800} sz={56} m1={wf(scene, 1, 'real')} m2={wf(scene, 2, 'x')} m3={wf(scene, 2, 'second')} />
      <ChoiceRow x={120} y={640} size={64} pulses={pulses} start={2} />
    </>
  );
};

// ---------- asked ----------
const NL_X0 = 300, NL_U = 132, NL_Y = 470;
const nlx = (v: number) => NL_X0 + (v + 5) * NL_U;
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d1 = wf(scene, 0, 'halves');
  const r1 = wf(scene, 0, 'three');
  const d2 = wf(scene, 1, 'halves');
  const r2 = wf(scene, 1, 'four');
  const pos1 = f < r1 ? 3.5 : 3.5 - 0.5 * ease(f, r1, 14);
  const pos2 = f < r2 ? -3.5 : -3.5 - 0.5 * ease(f, r2, 14);
  const arrow = (a: number, b: number, s: number, col: string) => {
    const p = ease(f, s, 14);
    if (f < s) return null;
    const x1 = nlx(a), x2 = x1 + (nlx(b) - x1) * p;
    const y = NL_Y - 70;
    const dir = b < a ? 1 : -1;
    return (
      <g stroke={col} fill={col} strokeWidth={8} strokeLinecap="round">
        <line x1={x1} y1={y} x2={x2 + dir * 8} y2={y} />
        <polygon points={`${x2},${y} ${x2 + dir * 22},${y - 15} ${x2 + dir * 22},${y + 15}`} stroke="none" />
      </g>
    );
  };
  return (
    <>
      <Eq x={960} y={170} center start={wf(scene, 0, 'rounds')} tex={T`\lfloor t\rfloor = \text{round down to the nearest whole number}`} size={64} />
      <div style={{ position: 'absolute', left: NL_X0, top: NL_Y - 4, width: 10 * NL_U, height: 8, borderRadius: 4, background: MET, opacity: ease(f, 0, 12) }} />
      {Array.from({ length: 11 }, (_, k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: nlx(k - 5) - 2, top: NL_Y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: ease(f, 0, 12) }} />
          <div style={{ position: 'absolute', left: nlx(k - 5) - 60, top: NL_Y + 24, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: (k - 5 === 3 && f >= r1) ? OK : (k - 5 === -4 && f >= r2) ? RED : C.muted, opacity: ease(f, 0, 12) }}>{k - 5 < 0 ? `−${5 - k}` : k - 5}</div>
        </div>
      ))}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {arrow(3.5, 3, r1, OK)}
        {arrow(-3.5, -4, r2, RED)}
      </svg>
      {/* dots */}
      {f >= d1 && <div style={{ position: 'absolute', left: nlx(pos1) - 19, top: NL_Y - 19, width: 38, height: 38, borderRadius: '50%', background: f >= r1 + 12 ? OK : VIO, transform: `scale(${pop(f, d1)})`, boxShadow: '0 4px 12px rgba(30,40,80,0.3)' }} />}
      {f >= r1 && <div style={{ position: 'absolute', left: nlx(3.5) - 12, top: NL_Y - 12, width: 24, height: 24, borderRadius: '50%', border: `4px dashed ${VIO}`, opacity: 0.5, boxSizing: 'border-box' }} />}
      <Label x={nlx(3.5)} y={NL_Y - 190} start={d1} size={60} color={VIO}>7/2</Label>
      {f >= d2 && <div style={{ position: 'absolute', left: nlx(pos2) - 19, top: NL_Y - 19, width: 38, height: 38, borderRadius: '50%', background: f >= r2 + 12 ? RED : VIO, transform: `scale(${pop(f, d2)})`, boxShadow: '0 4px 12px rgba(30,40,80,0.3)' }} />}
      {f >= r2 && <div style={{ position: 'absolute', left: nlx(-3.5) - 12, top: NL_Y - 12, width: 24, height: 24, borderRadius: '50%', border: `4px dashed ${VIO}`, opacity: 0.5, boxSizing: 'border-box' }} />}
      <Label x={nlx(-3.5)} y={NL_Y - 190} start={d2} size={60} color={VIO}>−7/2</Label>
      <Eq x={520} y={670} center start={r1} tex={T`\lfloor 7/2\rfloor = 3`} size={76} />
      <Eq x={1380} y={670} center start={r2} tex={T`\lfloor -7/2\rfloor = -4`} size={76} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={165} />
    <ChoiceRow x={60} y={600} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: names ----------
const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mT = wf(scene, 0, 'm');
  const nT = wf(scene, 0, 'n');
  const z = wf(scene, 1, 'zero');
  const t36 = wf(scene, 1, 'thirty-six');
  const t28 = wf(scene, 1, 'twenty-eight');
  const pos = wf(scene, 2, 'positive');
  const neg = wf(scene, 2, 'negative') - 8;
  const flip = ease(f, neg, 12);
  const box = (lab: string, i: number, col: string) => (
    <div key={i} style={{ position: 'absolute', left: 1180 + i * 175, top: 330, width: 155, height: 210, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `5px solid ${C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: ease(f, pos + i * 3, 8), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={lab} size={64} color={col} />
      <div style={{ position: 'relative', width: 100, height: 90 }}>
        <span style={{ position: 'absolute', inset: 0, textAlign: 'center', fontSize: 100, lineHeight: '90px', fontWeight: 900, color: OK, opacity: 1 - flip }}>+</span>
        <span style={{ position: 'absolute', inset: 0, textAlign: 'center', fontSize: 100, lineHeight: '90px', fontWeight: 900, color: RED, opacity: flip }}>−</span>
      </div>
    </div>
  );
  return (
    <>
      <Eq x={120} y={170} end={nT} start={0} tex={EQ1} size={84} />
      <Eq x={120} y={170} start={nT} tex={T`x\cdot ${vc('n')} = 36`} size={84} />
      <Eq x={700} y={170} end={mT} start={0} tex={EQ2} size={84} />
      <Eq x={700} y={170} start={mT} tex={T`y\cdot ${gc('m')} = 28`} size={84} />
      <Eq x={120} y={320} start={mT} tex={T`${gc('m')} = \lfloor x\rfloor`} size={72} />
      <Eq x={700} y={320} start={nT} tex={T`${vc('n')} = \lfloor y\rfloor`} size={72} />
      <Eq x={120} y={450} start={z} tex={T`${gc('m')} \ne 0`} size={72} />
      <Eq x={700} y={450} start={z + 14} tex={T`${vc('n')} \ne 0`} size={72} />
      <Eq x={120} y={570} start={t36} tex={T`x = \dfrac{36}{${vc('n')}}`} size={76} />
      <Eq x={700} y={570} start={t28} tex={T`y = \dfrac{28}{${gc('m')}}`} size={76} />
      {[['x', C.ink], ['m', GRN], ['y', C.ink], ['n', VIO]].map(([l, c], i) => box(l, i, c))}
      <Eq x={1180} y={640} start={pos + 14} tex={T`x\cdot ${vc('n')} = 36 > 0`} size={52} />
      <Eq x={1180} y={715} start={pos + 28} tex={T`y\cdot ${gc('m')} = 28 > 0`} size={52} />
      <Label x={1180} y={575} center={false} size={52} color={C.muted} start={wf(scene, 2, 'all', 1)}>no mixed signs</Label>
    </>
  );
};

// ---------- solution 1: positive table ----------
const posRows = (scene: Scene): Row[] => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return [
    { ok: true, okAt: w(0, 'checks'), cells: [
      { tex: '1', at: w(0, 'one'), color: GRN }, { tex: '28', at: w(0, 'twenty-eight') }, { tex: '28', at: w(0, 'twenty-eight', 0, 8), color: VIO },
      { tex: '9/7', at: w(0, 'sevenths') }, { tex: '1', at: w(0, 'one', 1), color: GRN }, { tex: '✓', at: w(0, 'checks') }] },
    { ok: true, okAt: w(1, 'checks'), cells: [
      { tex: '2', at: w(1, 'two'), color: GRN }, { tex: '14', at: w(1, 'fourteen') }, { tex: '14', at: w(1, 'fourteen', 0, 8), color: VIO },
      { tex: '18/7', at: w(1, 'seven') }, { tex: '2', at: w(1, 'two', 1), color: GRN }, { tex: '✓', at: w(1, 'checks') }] },
    { ok: false, okAt: w(2, 'not'), cells: [
      { tex: '3', at: w(2, 'three'), color: GRN }, { tex: '28/3', at: w(2, 'thirds') }, { tex: '9', at: w(2, 'nine'), color: VIO },
      { tex: '4', at: w(2, 'four') }, { tex: '4', at: w(2, 'four', 1), alt: { tex: T`4\ne 3`, at: w(2, 'three', 1) } }, { tex: '✗', at: w(2, 'three', 1) }] },
    { ok: false, okAt: w(3, 'fails'), cells: [
      { tex: '4', at: w(3, 'four'), color: GRN }, { tex: '7', at: w(3, 'seven') }, { tex: '7', at: w(3, 'seven', 0, 8), color: VIO },
      { tex: '36/7', at: w(3, 'sevenths') }, { tex: '5', at: w(3, 'five'), color: RED }, { tex: '✗', at: w(3, 'fails') }] },
  ];
};
const SolPos: SceneComponent = ({ scene }) => (
  <>
    <Chip x={200} y={145} start={0} color={GRN} soft size={52}>Positive: test m</Chip>
    <GridTable x={200} y={250} cols={POS_COLS} rows={posRows(scene)} headAt={4} size={60} rowH={115} />
  </>
);

// ---------- solution 1: negative table ----------
const SolNeg: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, off = 0) => wf(scene, i, p, n, off);
  const T_: number[][] = [
    [w(0, 'one'), w(0, 'thirty-six'), w(0, 'm'), w(1, 'ninths'), w(1, 'one'), w(1, 'checks')],
    [w(2, 'two'), w(2, 'eighteen'), w(2, 'eighteen', 0, 6), w(2, 'ninths'), w(2, 'two', 1), w(2, 'checks')],
    [w(3, 'three'), w(3, 'twelve'), w(3, 'twelve', 0, 6), w(3, 'thirds'), w(3, 'three', 1), w(3, 'checks')],
    [w(4, 'four'), w(4, 'nine'), w(4, 'nine', 0, 6), w(4, 'ninths'), w(4, 'four', 1), w(4, 'checks')],
    [w(5, 'five'), w(5, 'fifths'), w(5, 'eight'), w(5, 'halves'), w(6, 'four'), w(6, 'fails')],
  ];
  const rows = negRows((r, c) => T_[r][c]);
  rows[4].cells[4] = { tex: '-4', at: w(6, 'four'), alt: { tex: T`-4\ne -5`, at: w(6, 'five') } };
  const L2 = at(scene, 2);
  return (
    <>
      <PosMini x={60} y={160} start={2} />
      <Chip x={610} y={150} start={2} color={VIO} soft size={52}>Negative: test n</Chip>
      <GridTable x={610} y={235} cols={NEG_COLS} rows={rows} headAt={4} size={52} rowH={90} />
      <EqSplit x={610} y={520} end={L2} size={56} parts={[[T`y = 28/(-36)`, w(1, 'twenty-eight')], [T`= -7/9`, w(1, 'ninths')]]} />
      <Eq x={60} y={705} start={w(6, 'further')} tex={T`-6,\ -7,\ \ldots\ ?`} size={64} color={C.muted} />
    </>
  );
};

// ---------- solution 2: positive squeeze ----------
const SqPos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, off = 0) => wf(scene, i, p, n, off);
  const t28 = w(1, 'twenty-eight');
  const R = 1260;
  return (
    <>
      <SignBadge x={60} y={150} sign="+" />
      <Eq x={200} y={165} start={w(0, 'floor')} tex={T`\lfloor t\rfloor \le t`} size={72} />
      <Eq x={200} y={255} start={w(0, 'its')} tex={T`${gc('m')} \le x`} size={68} />
      <Eq x={560} y={255} start={w(0, 'number')} tex={T`${vc('n')} \le y`} size={68} />
      <EqSplit x={200} y={350} size={64} parts={[[T`${gc('m')}${vc('n')} \le xn`, w(1, 'm')], [T`= 36`, w(1, 'thirty-six')]]} />
      <EqSplit x={200} y={440} size={64} parts={[[T`${gc('m')}${vc('n')} \le y${gc('m')}`, w(1, 'y')], [T`= 28`, t28]]} />
      {f >= t28 + 8 && <div style={{ position: 'absolute', left: 590, top: 448, width: 140, height: 84, boxSizing: 'border-box', borderRadius: 42, border: `6px solid ${AMB}`, opacity: ease(f, t28 + 8, 10), transform: `scale(${1.1 - 0.1 * ease(f, t28 + 8, 10)})` }} />}
      <Eq x={200} y={545} start={w(2, 'one')} tex={T`x < ${gc('m')} + 1`} size={64} />
      <EqSplit x={200} y={630} size={60} parts={[[T`36 = xn <`, w(2, 'thirty-six')], [T`(${gc('m')}+1)${vc('n')} = ${gc('m')}${vc('n')} + ${vc('n')}`, w(2, 'plus', 1)]]} />
      <Eq x={200} y={715} start={w(2, 'twenty-eight')} tex={T`${gc('m')}${vc('n')} + ${vc('n')} \le 28 + ${vc('n')}`} size={60} />
      <Eq x={R} y={240} start={w(3, 'eight')} tex={T`${vc('n')} > 8`} size={88} color={OK} />
      <Eq x={R} y={370} start={w(3, 'twenty-eight')} tex={T`${gc('m')}${vc('n')} \le 28`} size={72} />
      <Eq x={R} y={455} start={w(3, 'twenty-eight') + 12} tex={T`9${gc('m')} \le ${gc('m')}${vc('n')} \le 28`} size={60} />
      <EqSplit x={R} y={550} size={64} color={GRN} parts={[[T`m = 1`, w(3, 'one')], [T`,\ 2`, w(3, 'two')], [T`\ \text{or}\ 3`, w(3, 'three')]]} />
      <Chip x={R} y={680} start={w(3, 'tested')} color={OK} size={56}>tested ✓</Chip>
    </>
  );
};

// ---------- solution 2: negative squeeze ----------
const SqNeg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, off = 0) => wf(scene, i, p, n, off);
  const L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const six = lineEnd(scene, 5);
  const R = 1130;
  const ps = w(0, 'let');
  const dropAt = w(0, 'smaller');
  const nl = (v: number) => 200 + (v + 2) * 330; // -2..0
  const pos = f < dropAt ? -7 / 9 : -7 / 9 - (2 / 9) * ease(f, dropAt, 14);
  const rows = negRows(() => L4);
  return (
    <>
      <SignBadge x={60} y={150} sign="−" end={L4} />
      <Win from={0} to={L4}>
        <Chip x={200} y={170} start={ps} color={GRN} soft size={52}><Tex tex={T`p = |m|`} size={56} color={GRN} /> size of m</Chip>
        <Chip x={880} y={170} start={ps + 12} color={VIO} soft size={52}><Tex tex={T`q = |n|`} size={56} color={VIO} /> size of n</Chip>
      </Win>
      {/* L1: tiny number line */}
      <Win from={0} to={at(scene, 1)}>
        <div style={{ position: 'absolute', left: nl(-2), top: 420, width: nl(0) - nl(-2), height: 8, borderRadius: 4, background: MET }} />
        {[-2, -1, 0].map((v) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: nl(v) - 2, top: 408, width: 4, height: 32, background: MET }} />
            <div style={{ position: 'absolute', left: nl(v) - 60, top: 450, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>{v === 0 ? '0' : `−${-v}`}</div>
          </div>
        ))}
        {f >= w(0, 'negatives') + 30 && <div style={{ position: 'absolute', left: nl(pos) - 19, top: 405, width: 38, height: 38, borderRadius: '50%', background: f >= dropAt + 12 ? RED : VIO, transform: `scale(${pop(f, w(0, 'negatives') + 30)})` }} />}
        <Label x={nl(-7 / 9)} y={300} start={w(0, 'negatives') + 30} end={dropAt + 6} size={56} color={VIO}>−7/9</Label>
        <Label x={nl(-1)} y={300} start={dropAt + 14} size={56} color={RED}>−1</Label>
        <Label x={nl(-1.5)} y={560} start={dropAt + 8} size={52} color={RED}>never smaller in size</Label>
      </Win>
      {/* L2..L4: the squeeze rows */}
      <Win from={at(scene, 1)} to={L4}>
        <EqSplit x={200} y={300} size={64} parts={[[T`36`, w(1, 'thirty-six')], [T`= |x| \cdot ${vc('q')}`, w(1, 'times')], [T`\le ${gc('p')}${vc('q')}`, w(1, 'most')]]} />
        <EqSplit x={200} y={410} size={64} parts={[[T`${vc('q')} <`, w(2, 'less')], [T`|y| + 1`, w(2, 'one')]]} />
        <EqSplit x={200} y={520} size={60} parts={[[T`${gc('p')}${vc('q')} < ${gc('p')}|y| + ${gc('p')}`, w(2, 'times')], [T`= 28 + ${gc('p')}`, w(2, 'twenty-eight')]]} />
        <Eq x={R} y={300} start={w(3, 'so')} tex={T`36 \le ${gc('p')}${vc('q')} < 28 + ${gc('p')}`} size={64} />
        <Eq x={R} y={410} start={w(3, 'eight')} tex={T`${gc('p')} > 8`} size={88} color={OK} />
        <Eq x={R} y={540} start={w(3, 'twenty-eight')} tex={T`${gc('p')}${vc('q')} - ${gc('p')} < 28`} size={64} />
        <Eq x={R} y={650} start={w(3, 'twenty-eight') + 10} tex={T`9(${vc('q')}-1) \le ${gc('p')}(${vc('q')}-1) < 28`} size={52} />
        <Eq x={R} y={745} start={w(3, 'four')} tex={T`${vc('q')} \le 4`} size={88} color={OK} />
      </Win>
      {/* L5..: both tables */}
      <PosMini x={60} y={160} start={L4} end={L6} pulse={L5} rowH={84} />
      <Win from={L4} to={L6}>
        <Chip x={610} y={150} start={L4} color={VIO} soft size={52}>Negative: test n</Chip>
        <GridTable x={610} y={235} cols={NEG_COLS} rows={rows} headAt={L4} size={52} rowH={84} glow={{ 0: { at: L4 + 6, color: OK }, 1: { at: L4 + 12, color: OK }, 2: { at: L4 + 18, color: OK }, 3: { at: L4 + 24, color: OK } }} />
      </Win>
      <ChoiceRow x={640} y={766} size={48} greenAt={L5} start={L5 - 6} />
      <Badge x={310} y={760} value="6" start={L5} d={160} />
      <Confetti x={310} y={745} start={six} seed={5} />
      <Chime start={six} />
      {/* L7: when to pick it */}
      <Card x={640} y={230} w={1180} h={400} start={L6} color={VIO} />
      <Label x={1230} y={290} start={L6 + 10} size={60} weight={900} color={VIO}>Pick this one when</Label>
      <Label x={1230} y={400} start={w(6, 'when', 1)} size={56} weight={900}>a table of tries</Label>
      <Label x={1230} y={490} start={w(6, 'could')} size={56} weight={900}>could go on forever</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, off = 0) => wf(scene, i, p, n, off);
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const hdr = (val: string, s: number, e: number, txt = '') => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={64}>{val}{txt && <span style={{ fontSize: 52, fontWeight: 800 }}>{txt}</span>}</Chip>
  );
  const pair = (a: string, b: string, x: number, y: number, s: number, e: number, col = C.ink) => (
    <Eq x={x} y={y} start={s} end={e} tex={T`(${a},\ ${b})`} size={72} color={col} />
  );
  const negRow = (k: number, s: number, e: number, grey = false) => (
    <EqSplit key={k} x={150} y={330 + k * 100} end={e} size={64} color={grey ? C.muted : C.ink} parts={[[T`n = -${k + 1}`, s], [<span key="c" style={{ fontSize: 64, fontWeight: 900, color: grey ? C.muted : OK }}>{grey ? 'skipped' : '✓'}</span>, s + 4]]} />
  );
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('2', w(0, 'two'), L[1])}
      {hdr('4', w(1, 'four'), L[2])}
      {hdr('4', w(2, 'four'), L[3])}
      {hdr('5', w(3, 'five'), L[4])}
      {hdr('8', w(4, 'eight'), L[5])}
      {hdr('Swap them', L[5] + 4, INF)}
      {/* A: 2 */}
      {pair('9/7', '28', 150, 330, w(0, 'positive'), L[1])}
      {pair('18/7', '14', 150, 450, w(0, 'positive', 0, 8), L[1])}
      <Chip x={150} y={600} start={w(0, 'negatives')} end={L[1]} color={OK} size={56}>negatives count too</Chip>
      {/* B: 4 (negatives only) */}
      {[0, 1, 2, 3].map((k) => negRow(k, w(1, 'negative') + k * 5, L[2]))}
      <Chip x={700} y={400} start={w(1, 'drop')} end={L[2]} color={RED} size={56}>positives dropped</Chip>
      {/* B: 4 (round toward zero) */}
      <Eq x={150} y={330} start={w(2, 'round')} end={L[3]} tex={T`\lfloor -7/2\rfloor = -4`} size={72} />
      <Eq x={150} y={470} start={w(2, 'towards')} end={L[3]} tex={T`\text{chop toward } 0 \to -3`} size={68} color={RED} />
      <Strike x={140} y={510} w={800} start={w(2, 'breaks')} end={L[3]} />
      <Label x={150} y={620} center={false} size={52} color={C.muted} start={w(2, 'breaks')} end={L[3]}>that is not the floor</Label>
      {/* C: 5 */}
      {[0, 1, 2].map((k) => negRow(k, w(3, 'negative') + k * 5, L[4]))}
      {negRow(3, w(3, 'early'), L[4], true)}
      <Chip x={700} y={330} start={w(3, 'minus')} end={L[4]} color={RED} size={56}>stopped at −3</Chip>
      <Label x={700} y={480} center={false} size={56} color={OK} start={w(3, 'early')} end={L[4]}>+ positive pairs ✓ ✓</Label>
      {/* E: 8 */}
      {pair('9/7', '28', 150, 330, w(4, 'positive'), L[5])}
      {pair('28', '9/7', 800, 330, w(4, 'twice'), L[5], RED)}
      {pair('18/7', '14', 150, 450, w(4, 'positive', 0, 8), L[5])}
      {pair('14', '18/7', 800, 450, w(4, 'order'), L[5], RED)}
      <Label x={150} y={600} center={false} size={56} color={OK} start={w(4, 'count')} end={L[5]}>+ negative pairs ✓ ✓ ✓ ✓</Label>
      {/* swap test */}
      {pair('28', '9/7', 150, 330, w(5, 'nine'), INF)}
      <Eq x={150} y={450} start={w(5, 'sevenths', 1)} tex={T`\lfloor 9/7\rfloor = 1`} size={72} />
      <Eq x={150} y={570} start={w(5, 'is', 0)} tex={T`28 \cdot 1 = 28`} size={72} />
      <Eq x={150} y={690} start={w(5, 'not')} tex={T`28 \ne 36`} size={72} color={RED} />
    </>
  );
};

// ---------- variant ----------
const VAR1 = T`x\lfloor y\rfloor = 18`;
const VAR2 = T`y\lfloor x\rfloor = 12`;
const VarCard: React.FC<{ x: number; y: number; lead: string; num: string; at: number; start?: number }> = ({ x, y, lead, num, at: a, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <EqCard x={x} y={y} w={700} start={start} size={110}>
      <Tex tex={lead} size={110} />
      <span style={{ display: 'inline-block', minWidth: 130, opacity: ease(f, a, 8), transform: `translateY(${(1 - ease(f, a, 10)) * 14}px)` }}><Tex tex={num} size={110} /></span>
    </EqCard>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard x={200} y={290} lead={T`x\lfloor y\rfloor =`} num="18" at={wf(scene, 0, 'eighteen')} />
    <VarCard x={200} y={500} lead={T`y\lfloor x\rfloor =`} num="12" at={wf(scene, 0, 'twelve')} start={4} />
    <Chip x={100} y={680} start={wf(scene, 0, 'how')} color={GRN} soft size={56}>How many pairs?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <EqCard x={100} y={290} w={800} start={0} size={96}><Tex tex={VAR1} size={96} /></EqCard>
    <EqCard x={100} y={480} w={800} start={0} size={96}><Tex tex={VAR2} size={96} /></EqCard>
    <Chip x={100} y={680} start={0} color={GRN} soft size={56}>How many pairs?</Chip>
    <Countdown scene={scene} seconds={5} x={1500} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, off = 0) => wf(scene, i, p, n, off);
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const R = 1000;
  return (
    <>
      <Win from={0} to={L3}>
        <SignBadge x={60} y={150} sign="+" />
        <EqSplit x={200} y={185} size={64} parts={[[T`${vc('n')} >`, w(0, 'more')], [T`18`, w(0, 'eighteen')], [T`-`, w(0, 'minus')], [T`12`, w(0, 'twelve')], [T`= 6`, w(0, 'six')]]} />
        <Eq x={200} y={285} start={w(0, 'six') + 12} tex={T`7${gc('m')} \le ${gc('m')}${vc('n')} \le 12`} size={60} />
        <Eq x={200} y={380} start={w(0, 'one')} tex={T`${gc('m')} = 1`} size={64} />
        <Eq x={200} y={475} start={w(0, 'twelve', 1)} tex={T`y = 12`} size={64} />
        <Eq x={200} y={570} start={w(0, 'x', 0)} tex={T`x = 18/12`} size={64} />
        <Eq x={200} y={665} start={w(0, 'halves')} tex={T`= 3/2`} size={64} />
        <Chip x={200} y={765} start={w(0, 'halves', 0, 12)} color={OK} size={56}>✓</Chip>
        <SignBadge x={R - 125} y={150} sign="−" start={w(1, 'negative')} />
        <Eq x={R} y={185} start={w(1, 'six')} tex={T`${gc('p')} > 6`} size={64} />
        <Eq x={R} y={280} start={w(1, 'six') + 12} tex={T`7(${vc('q')}-1) \le ${gc('p')}(${vc('q')}-1) < 12`} size={56} />
        <Eq x={R} y={375} start={w(1, 'two')} tex={T`${vc('q')} \le 2`} size={64} />
        <EqSplit x={R} y={490} size={60} parts={[[T`n = -1:\ x =`, w(1, 'one')], [T`-18`, w(1, 'eighteen')], [<span key="c" style={{ fontSize: 56, fontWeight: 900, color: OK }}>✓</span>, w(1, 'both')]]} />
        <EqSplit x={R} y={600} size={60} parts={[[T`n = -2:\ x =`, w(1, 'two', 1)], [T`-9`, w(1, 'nine')], [<span key="c" style={{ fontSize: 56, fontWeight: 900, color: OK }}>✓</span>, w(1, 'both', 0, 6)]]} />
      </Win>
      <Win from={L3} to={INF}>
        <Card x={170} y={190} w={700} h={300} start={L3} color={OK} />
        <Card x={1010} y={190} w={760} h={300} start={L3} color={OK} />
        <Label x={520} y={220} start={w(2, 'one')} size={72} weight={900}>1 positive</Label>
        <Label x={1390} y={220} start={w(2, 'two')} size={72} weight={900}>2 negative</Label>
        <Label x={520} y={340} start={w(2, 'one', 0, 6)} size={110} weight={900} color={OK}>✓</Label>
        <Label x={1390} y={340} start={w(2, 'two', 0, 6)} size={110} weight={900} color={OK}>✓ ✓</Label>
        <Badge x={960} y={680} value="3" start={L4} d={240} />
        <Confetti x={960} y={640} start={end} seed={11} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const arrow = (x: number, s: number) => <Label x={x} y={300} start={s} size={72} weight={900} color={C.muted}>→</Label>;
  return (
    <>
      <Chip x={100} y={290} start={wf(scene, 0, 'name')} end={L2 + 400} color={GRN} size={56}>Name the floors</Chip>
      {arrow(665, wf(scene, 0, 'write') - 6)}
      <Chip x={740} y={290} start={wf(scene, 0, 'write')} end={L2 + 400} color={VIO} size={56}>write x and y with them</Chip>
      {arrow(1525, wf(scene, 0, 'squeeze') - 8)}
      <Chip x={1590} y={290} start={wf(scene, 0, 'squeeze')} end={L2 + 400} color={AMB} size={56}>squeeze</Chip>
      <Card x={420} y={470} w={1080} h={260} start={L1} color={OK} />
      <Label x={960} y={500} start={L1 + 8} size={64} weight={900} color={OK}>Check both signs!</Label>
      <Label x={960} y={605} start={wf(scene, 1, 'positives')} size={84} weight={900}><span style={{ color: OK }}>+</span> and <span style={{ color: RED }}>−</span></Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep squeezing those floors. Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-names': Names,
  'sol1-pos': SolPos,
  'sol1-neg': SolNeg,
  'sol2-pos': SqPos,
  'sol2-neg': SqNeg,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two floor equations and empty pair slots. No answer, no choices.
const fl = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find Them', <span key="u" style={{ color: RED }}>All?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
      {[T`x${fl('\\lfloor')} y ${fl('\\rfloor')} = 36`, T`y${fl('\\lfloor')} x ${fl('\\rfloor')} = 28`].map((t, i) => (
        <div key={i} style={{ background: '#fff', borderRadius: 28, padding: '14px 40px', boxShadow: '0 8px 24px rgba(30,40,80,0.14)', fontSize: 88, transform: `rotate(${i ? 1.5 : -1.5}deg)` }}>
          <Tex tex={t} size={88} />
        </div>
      ))}
      <div style={{ display: 'flex', gap: 18, marginTop: 6 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ border: `5px dashed ${MET}`, borderRadius: 22, padding: '4px 20px', fontSize: 56, fontWeight: 900, color: MET, opacity: 0.8 }}>(?, ?)</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
