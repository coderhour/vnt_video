import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Check, Confetti } from '../../lib/ui';
import { Fragment } from 'react';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-p0-is-30-p1-is-12-roots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const PUR = '#7b61ff'; // inputs
const GRN = '#0cc281'; // outputs
const AMB = '#f59e0b'; // tips, small chips
const RED = C.red;
const GREY = '#b5bccb';
const MET = '#6b7896';
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene frame of a spoken phrase in line i (word timing). Throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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

// ---------- building blocks ----------
type Stage = [string, number];
/** One equation that grows: the latest stage whose start has passed is shown (KaTeX strings). */
const EqSeq: React.FC<{ x: number; y: number; stages: Stage[]; size?: number; color?: string; center?: boolean; end?: number }> = ({
  x, y, stages, size = 60, color = C.ink, center = false, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = stages[0][1];
  if (f < first || f >= end) return null;
  let cur = stages[0][0];
  for (const [t, s] of stages) if (f >= s) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, first, 12)) * 16}px)`, opacity: ease(f, first, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => (
  <EqSeq x={x} y={y} stages={[[tex, start]]} size={size} color={color} center={center} end={end} />
);
/** Several pieces on one baseline, each fading in at its own frame (they keep their place while hidden). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t.replace(/^(=|\+|\\cdot)/, '{}$1').replace(/=$/, '={}')} size={size} color={color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; color?: string; start?: number }> = ({ x, y, w, h, color = RED, start = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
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


/** Green answer pill (e.g. "D) 66"). */
const Ans: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 110, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%', background: OK, color: '#fff', borderRadius: 999, padding: '6px 50px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 32px rgba(33,196,93,0.35)' }}>{children}</div>
  );
};

/** A plain box with text (cards, tiles). */
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; end?: number; color?: string; fill?: string; size?: number; weight?: number; fg?: string; dashed?: boolean; dim?: number; pulse?: number; children: React.ReactNode }> = ({
  x, y, w, h, start = 0, end = INF, color = '#cfd4e2', fill = '#fff', size = 56, weight = 900, fg = C.ink, dashed = false, dim = 1, pulse = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, color: fg, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: size, fontWeight: weight, lineHeight: 1.15, padding: '4px 10px', whiteSpace: 'nowrap', opacity: ease(f, start, 8) * dim * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px) scale(${1 + 0.12 * p})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};


const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${Math.min(1.15, pop(f, start))})`, fontSize: size, fontWeight: 900, color: RED, lineHeight: 1 }}>✕</div>;
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${Math.min(1.15, pop(f, start))})`, fontSize: size, fontWeight: 900, color: OK, lineHeight: 1 }}>✓</div>;
};
/** Plain wrapped text. */
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 44, color = C.ink, weight = 700, align = 'left', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, textAlign: align, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
/** Number tile (small round chip with a number). */
const Num: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; fg?: string; fill?: string; size?: number; w?: number; dim?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = PUR, fg, fill = '#fff', size = 56, w = 130, dim = 1, pulse = INF, children }) => (
  <Box x={x - w / 2} y={y} w={w} h={size * 1.5} start={start} end={end} color={color} fill={fill} fg={fg ?? C.ink} size={size} dim={dim} pulse={pulse}>{children}</Box>
);
const Arrow: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = OK, size = 46, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} weight={900}>{children}</Label>
);


// ---------- shared pieces for this video ----------
const ORG = '#f97316'; // the root r and the output 0
const pu = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const gr = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const og = (s: string) => T`\textcolor{#f97316}{${s}}`;
const GLOW = (s: string) => T`\colorbox{#fde68a}{$${s}$}`;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const tx = (tex: string, size = 60) => <Tex tex={tex} size={size} />;
const sg = (v: number) => (v < 0 ? '−' : '') + Math.abs(v);

/** The reused prop: a rounded machine box labelled P (or a formula). */
const Machine: React.FC<{ x: number; y: number; w?: number; h?: number; start?: number; end?: number; faint?: number; label?: React.ReactNode; size?: number; color?: string }> = ({
  x, y, w = 420, h = 260, start = 0, end = INF, faint = 1, label = 'P', size = 130, color = PUR,
}) => (
  <Box x={x} y={y} w={w} h={h} start={start} end={end} color={color} fill="#f1efff" size={size} weight={900} fg={color} dim={faint}>{label}</Box>
);

/** A card that travels through the machine: input enters at the left edge, output leaves at the right edge. */
const Track: React.FC<{ y: number; inn: string; out: string; inCol: string; outCol: string; start: number; dur?: number; mx?: number; mw?: number; end?: number }> = ({
  y, inn, out, inCol, outCol, start, dur = 28, mx = 750, mw = 420, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = ease(f, start, dur);
  const b = ease(f, start + dur * 0.6, dur);
  return (
    <>
      <div style={{ position: 'absolute', left: mx - 330 + a * 60, top: y, opacity: ease(f, start, 8), width: 230, height: 84, boxSizing: 'border-box', border: `5px solid ${inCol}`, background: '#fff', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: inCol }}>{inn}</div>
      <div style={{ position: 'absolute', left: mx + mw - 100 + b * 140, top: y, opacity: b, width: 230, height: 84, boxSizing: 'border-box', border: `5px solid ${outCol}`, background: '#fff', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: outCol }}>{out}</div>
    </>
  );
};

const RuleCopy: React.FC<{ start?: number }> = ({ start = 0 }) => (
  <Box x={660} y={104} w={800} h={84} start={start} color={PUR} fill="#f1efff" size={48}>
    <Tex tex={T`a-b \text{ divides } P(a)-P(b)`} size={48} />
  </Box>
);

/** Bracket on the left (side -1) or right (+1) of rows spanning y0..y1. */
const Bracket: React.FC<{ x: number; y0: number; y1: number; side: 1 | -1; color: string; start: number; end?: number }> = ({ x, y0, y1, side, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = 26 * side;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: o }}>
      <path d={`M ${x} ${y0} L ${x + d} ${y0} L ${x + d} ${y1} L ${x} ${y1}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Two columns of input -> output cards around a blank machine, with a bracket on each side. */
const Gap: React.FC<{ rows: [string, string][]; inLab: string; outLab: string; tag?: string; start: number; end?: number; y?: number }> = ({ rows, inLab, outLab, tag, start, end = INF, y = 330 }) => {
  const ys = rows.map((_, i) => y + i * 120);
  const y1 = ys[ys.length - 1] + 84;
  return (
    <>
      {rows.map(([i, o], k) => (
        <Fragment key={k}>
          <Num x={700} y={ys[k]} start={start + k * 4} end={end} size={56} color={i === 'r' ? ORG : PUR} fg={i === 'r' ? ORG : PUR} w={220}>{i}</Num>
          <Label x={960} y={ys[k] + 4} start={start + 6 + k * 4} end={end} size={56} color={C.muted} weight={900}>→ P →</Label>
          <Num x={1220} y={ys[k]} start={start + 8 + k * 4} end={end} size={56} color={o === '0' ? ORG : GRN} fg={o === '0' ? ORG : GRN} w={220}>{o}</Num>
        </Fragment>
      ))}
      <Bracket x={540} y0={ys[0]} y1={y1} side={-1} color={PUR} start={start + 16} end={end} />
      <Label x={290} y={(ys[0] + y1) / 2 - 40} start={start + 18} end={end} size={52} color={PUR} weight={900}><Tex tex={inLab} size={52} color={PUR} /></Label>
      <Bracket x={1380} y0={ys[0]} y1={y1} side={1} color={GRN} start={start + 24} end={end} />
      <Label x={1650} y={(ys[0] + y1) / 2 - 40} start={start + 26} end={end} size={52} color={GRN} weight={900}><Tex tex={outLab} size={52} color={GRN} /></Label>
      {tag && <Chip x={1650} y={(ys[0] + y1) / 2 + 40} center start={start + 36} end={end} color={GRN} size={48} soft>{tag}</Chip>}
    </>
  );
};

// ---------- question card ----------
const CHOICES = ['3', '4', '7', '8', '16'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const QCard: React.FC<{ x?: number; y: number; w: number; size?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y, w, size = 60, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      A polynomial {tx('P(x)', size)} has {mk(m1, 'integer coefficients')}, with {mk(m2, tx('{P(0)=30}', size))} and <span style={{ whiteSpace: 'nowrap' }}>{mk(m3, tx('{P(1)=12}', size))}.</span> {mk(m4, <>For how many integers <i>r</i></>)} is it possible that {tx('P(r)=0', size)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; greenAt?: number; lightAt?: (i: number) => number }> = ({ x, y, size = 52, greenAt = INF, lightAt = () => INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((ch, i) => {
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const lit = lightAt(i) <= f && f < lightAt(i) + 40 ? 1 : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, 0, 8), background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: lit ? `0 0 0 5px ${PUR}` : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{LET[i]}</span>{ch}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
/** The two clues on a machine (a figure for the pause cards). */
const Clues: React.FC<{ x: number; y: number; a: string; b: string }> = ({ x, y, a, b }) => (
  <>
    <Machine x={x} y={y} w={260} h={190} size={100} />
    <Eq x={x + 320} y={y + 55} start={0} tex={T`${pu('0')} \to ${gr(a)} \quad\ ${pu('1')} \to ${gr(b)} \quad\  ${og('?')} \to ${og('0')}`} size={64} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Machine x={750} y={195} h={270} start={-20} />
      <Chip x={960} y={100} center start={-20} color={PUR} size={50}>integer coefficients</Chip>
      <Chip x={1330} y={100} start={c(0, 0.1)} color={AMB} size={48} soft>secret</Chip>
      <Track y={201} inn="0" out="30" inCol={PUR} outCol={GRN} start={wf(scene, 0, 'just')} />
      <Track y={288} inn="1" out="12" inCol={PUR} outCol={GRN} start={wf(scene, 0, 'outputs', 0, -20)} />
      <Track y={375} inn="?" out="0" inCol={ORG} outCol={ORG} start={wf(scene, 1, 'roots')} dur={26} />
      <Chip x={60} y={375} start={wf(scene, 1, 'guess')} color={ORG} size={50}>Guess now!</Chip>
      <Win from={c(1, 0)}>
        <QCard y={490} w={1800} size={48} />
        <ChoiceRow x={60} y={700} size={56} />
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const [m1] = sq(scene, 0, 'integer');
  const [m2] = sq(scene, 1, 'zero');
  const [m3] = sq(scene, 1, 'one');
  const [m4] = sq(scene, 2, 'how');
  return (
    <>
      <QCard y={125} w={1800} m1={m1} m2={m2} m3={m3} m4={m4} />
      <ChoiceRow x={60} y={560} size={64} lightAt={(i) => sq(scene, 3, 'three four seven eight sixteen')[i]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const mxs = [500, 960, 1420];
  const tags = ['P', 'another P', 'another P'];
  return (
    <>
      <QCard y={122} w={1800} size={48} />
      <ChoiceRow x={60} y={320} size={50} />
      <Win from={0} to={c(1, 0)}>
        <Machine x={750} y={440} h={200} />
        <Num x={520} y={498} start={wf(scene, 0, 'root')} size={56} color={ORG} fg={ORG} w={170}>r</Num>
        <Eq x={678} y={492} center start={wf(scene, 0, 'root')} tex="\longrightarrow" size={56} color={ORG} />
        <Eq x={1242} y={492} center start={wf(scene, 0, 'zero')} tex="\longrightarrow" size={56} color={ORG} />
        <Num x={1400} y={498} start={wf(scene, 0, 'zero')} size={56} color={ORG} fg={ORG} w={170}>0</Num>
        <Chip x={960} y={670} center start={wf(scene, 0, 'root')} color={ORG} size={56}><Tex tex={T`\text{root: } P(r)=0`} size={56} color="#fff" /></Chip>
      </Win>
      <Win from={c(1, 0)}>
        <Box x={150} y={605} w={850} h={220} start={c(1, 0.04)} color={ORG} dashed fill="#fff7ed" size={48}><div style={{ marginTop: 110 }}>all possible integer roots</div></Box>
        {mxs.map((mx, i) => (
          <Fragment key={i}>
            <Machine x={mx - 170} y={440} w={340} h={110} size={64} start={c(1, 0.04 + i * 0.05)} label={tags[i]} />
            {[0, 1].map((k) => {
              const s = c(1, 0.2 + i * 0.08 + k * 0.22);
              const t = ease(f, s, 26);
              return f >= s ? (
                <div key={k} style={{ position: 'absolute', left: mx - 35 + (k - 0.5) * 80 + (535 - mx) * 0.6 * t, top: 545 + t * 80, opacity: ease(f, s, 6), width: 70, height: 80, boxSizing: 'border-box', border: `5px solid ${ORG}`, background: '#fff', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: ORG }}>?</div>
              ) : null;
            })}
          </Fragment>
        ))}
        <Chip x={1060} y={675} start={wf(scene, 1, 'collect')} color={PUR} size={50}>how many different ones?</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={125} w={1250} size={48} />
    <ChoiceRow x={60} y={470} size={56} />
    <Clues x={110} y={620} a="30" b="12" />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- sol1-rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const [t2, t5] = sq(scene, 1, 'two five');
  const [ten, forty] = sq(scene, 1, 'ten forty');
  const [thr] = sq(scene, 2, 'three');
  const [, thirty] = sq(scene, 2, 'three thirty');
  return (
    <>
      <Win from={0} to={c(6, 0)}>
        <Machine x={70} y={200} w={380} h={190} label={<Tex tex="x^2+3x" size={64} color={PUR} />} />
        <Chip x={260} y={420} center start={c(0, 0.5)} color={AMB} size={48} soft>a small example</Chip>
      </Win>
      <Win from={0} to={c(3, 0)}>
        <Eq x={600} y={190} start={wf(scene, 0, 'x squared')} tex={T`P(x) = x^2 + 3x`} size={64} />
        <EqSplit x={600} y={300} parts={[[T`P(${pu('2')}) = 4 + 6 =`, t2], [gr('10'), ten]]} size={64} />
        <EqSplit x={600} y={410} parts={[[T`P(${pu('5')}) = 25 + 15 =`, t5], [gr('40'), forty]]} size={64} />
        <Eq x={600} y={540} start={thr} tex={pu(T`5-2=3`)} size={64} />
        <Eq x={1100} y={540} start={thirty} tex={gr(T`40-10=30`)} size={64} />
        <Bracket x={560} y0={340} y1={455} side={-1} color={PUR} start={thr} />
        <Eq x={600} y={650} start={wf(scene, 2, 'three divides')} tex={T`30 = 3 \times 10`} size={64} />
        <Chip x={1400} y={655} start={wf(scene, 2, 'luck')} color={AMB} size={52}>Luck?</Chip>
      </Win>
      <Win from={c(3, 0)} to={c(5, 0)}>
        <EqSeq x={560} y={220} stages={[[T`5^2 - 2^2 = (5-2)(5+2) = 3 \times 7 = 21`, wf(scene, 3, 'five squared')], [T`5^2 - 2^2 = ${GLOW('(5-2)')}(5+2) = 3 \times 7 = 21`, wf(scene, 4, 'three times')]]} size={60} />
        <Eq x={560} y={380} start={wf(scene, 4, 'three times')} tex={T`3\cdot 5 - 3\cdot 2 = 3${GLOW('(5-2)')} = 9`} size={60} />
        <Eq x={560} y={540} start={c(4, 0.75)} tex={T`21 + 9 = 30`} size={60} />
      </Win>
      <Win from={c(5, 0)} to={c(6, 0)}>
        <Eq x={560} y={200} start={c(5, 0.15)} tex={T`a^2 - b^2 = (a-b)(a+b)`} size={60} />
        <Eq x={560} y={330} start={c(5, 0.3)} tex={T`a^3 - b^3 = (a-b)(a^2+ab+b^2)`} size={60} />
        <Label x={1100} y={450} start={wf(scene, 5, 'plain')} size={50} color={C.muted}>and so on …</Label>
        <Chip x={1100} y={560} center start={wf(scene, 5, 'cancel')} color={AMB} size={52}>(… + 7) − (… + 7): 7 − 7 = 0</Chip>
      </Win>
      <RuleBig start={wf(scene, 6, 'a minus b')} />
    </>
  );
};
const RuleBig: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <>
      <div style={{ position: 'absolute', left: 960 - 800, top: 300, width: 1600, display: 'flex', justifyContent: 'center', transform: `scale(${Math.min(1.1, p)})` }}>
        <div style={{ border: `8px solid ${PUR}`, borderRadius: 30, background: '#f1efff', padding: '20px 50px', whiteSpace: 'nowrap' }}>
          <Tex tex={T`${pu('a-b')} \text{ divides } ${gr('P(a)-P(b)')}`} size={80} />
        </div>
      </div>
      <Chip x={960} y={510} center start={start + 14} color={AMB} size={54}>integer coefficients</Chip>
    </>
  );
};

// ---------- suspect board (sol1-suspects, sol1-test, sol1-build) ----------
const TOPV = [1, 2, 3, 5, 6, 10, 15, 30];
const BV = [...TOPV, ...TOPV.map((v) => -v)];
const bx = (v: number) => 220 + 185 * TOPV.indexOf(Math.abs(v));
const by = (v: number) => (v > 0 ? 285 : 485);
type Mark3 = 'keep' | 'out' | 'lift';
const Board: React.FC<{ show: (v: number) => number; st?: (v: number) => [Mark3, number][]; slot?: (v: number) => [string, number, boolean] | null; lab?: string }> = ({ show, st = () => [], slot = () => null, lab }) => {
  const f = useCurrentFrame();
  return (
    <>
      {lab && (
        <>
          <Label x={125} y={393} start={Math.min(...BV.map(show))} size={48} color={PUR} weight={900}>{lab}</Label>
          <Label x={125} y={593} start={Math.min(...BV.map(show))} size={48} color={PUR} weight={900}>{lab}</Label>
        </>
      )}
      {BV.map((v) => {
        const s = st(v);
        const on = s.filter((p) => f >= p[1]).pop()?.[0] ?? null;
        const color = on === 'keep' ? OK : on === 'out' ? RED : on === 'lift' ? PUR : '#cfd4e2';
        const fill = on === 'keep' ? '#e8f8ef' : on === 'out' ? '#fff0f0' : on === 'lift' ? '#f1efff' : '#fff';
        const sl = slot(v);
        return (
          <Fragment key={v}>
            <Box x={bx(v)} y={by(v)} w={150} h={96} start={show(v)} color={color} fill={fill} fg={on === 'out' ? RED : C.ink} size={56} dim={on === 'out' ? 0.8 : 1}>{sg(v)}</Box>
            {sl && <Box x={bx(v)} y={by(v) + 104} w={150} h={66} start={sl[1]} color={sl[2] ? OK : RED} fill="#fff" fg={sl[2] ? OK : RED} size={48}>{sl[0]}</Box>}
          </Fragment>
        );
      })}
    </>
  );
};

// ---------- sol1-suspects ----------
const Suspects: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const sus = sq(scene, 2, 'one two three five six ten fifteen thirty');
  const negA = wf(scene, 3, 'negative');
  const negB = wf(scene, 3, 'well');
  const step = (negB - negA) / 8;
  const show = (v: number) => (v > 0 ? sus[TOPV.indexOf(v)] : Math.round(negA + TOPV.indexOf(-v) * step));
  const sixteen = wf(scene, 3, 'sixteen');
  return (
    <>
      <RuleCopy />
      <Eq x={960} y={193} center start={wf(scene, 0, 'means')} end={wf(scene, 2, 'r divides')} tex={og('P(r) = 0')} size={64} />
      <Eq x={960} y={193} center start={wf(scene, 2, 'r divides')} tex={T`${pu('r')} \text{ divides } 30`} size={64} />
      <Win from={c(1, 0)} to={c(2, 0)}>
        <Gap rows={[['r', '0'], ['0', '30']]} inLab={T`r - 0 = r`} outLab={T`0 - 30 = -30`} tag="30 apart" start={c(1, 0.05)} y={330} />
      </Win>
      <Win from={c(2, 0)}>
        <Board show={show} />
        <EqSplit x={220} y={690} parts={[[T`30 =`, sus[0]], [T`1\cdot 30`, sus[0]], [T`= 2\cdot 15`, sus[1]], [T`= 3\cdot 10`, sus[2]], [T`= 5\cdot 6`, sus[3]]]} size={60} end={sixteen} />
        <Chip x={960} y={690} center start={sixteen} color={MET} size={48} soft>8 + 8 = 16 suspects</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-test ----------
const TestS: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const so = wf(scene, 0, 'so');
  const [s1, s2, s4] = sq(scene, 2, 'one two four', 'become');
  const [s5, s9, s14, s29] = sq(scene, 3, 'five nine fourteen twenty', 'become');
  const lift = sq(scene, 4, 'one two three five');
  const [n2, n3, n4, n6] = sq(scene, 5, 'two three four six');
  const [n7, n11, n16, n31] = sq(scene, 6, 'seven eleven sixteen thirty', 'become');
  const slotDef: Record<number, [string, number, boolean]> = {
    1: ['0', wf(scene, 1, 'zero'), false],
    2: ['1', s1, true], 3: ['2', s2, true], 5: ['4', s4, true],
    6: ['5', s5, false], 10: ['9', s9, false], 15: ['14', s14, false], 30: ['29', s29, false],
    [-1]: ['−2', n2, true], [-2]: ['−3', n3, true], [-3]: ['−4', n4, true], [-5]: ['−6', n6, true],
    [-6]: ['−7', n7, false], [-10]: ['−11', n11, false], [-15]: ['−16', n16, false], [-30]: ['−31', n31, false],
  };
  const keepAt = wf(scene, 2, 'stay');
  const outAt = wf(scene, 3, 'out');
  const keepNeg = wf(scene, 5, 'stay');
  const outNeg = wf(scene, 6, 'out');
  const NEG = [-1, -2, -3, -5];
  const st = (v: number): [Mark3, number][] => {
    if (v === 1) return [['out', slotDef[1][1] + 6]];
    if (v === 2 || v === 3 || v === 5) return [['keep', keepAt]];
    if (v > 0) return [['out', outAt]];
    if (NEG.includes(v)) return [['lift', lift[NEG.indexOf(v)]], ['keep', keepNeg]];
    return [['out', outNeg]];
  };
  return (
    <>
      <RuleCopy />
      <Win from={0} to={so}>
        <Gap rows={[['r', '0'], ['1', '12']]} inLab={T`r - 1`} outLab={T`0 - 12 = -12`} tag="12 apart" start={c(0, 0.1)} y={330} />
      </Win>
      <Eq x={960} y={193} center start={so} tex={T`${pu('r-1')} \text{ divides } 12`} size={64} />
      <Win from={so}>
        <Board
          show={() => so}
          lab="r − 1"
          st={st}
          slot={(v) => slotDef[v]}
        />
      </Win>
      <Win from={wf(scene, 1, 'test')} to={c(2, 0)}>
        <Eq x={220} y={690} start={wf(scene, 1, 'one minus one')} tex={T`1 - 1 = 0, \quad 0 \times \text{integer} = 0 \text{, never } 12`} size={56} />
      </Win>
      <Win from={c(2, 0)} to={c(3, 0)}>
        <Eq x={220} y={690} start={s1} tex={T`12 = 1\cdot 12 = 2\cdot 6 = 4\cdot 3`} size={56} />
        <Chip x={1200} y={690} start={keepAt} color={OK} size={48} soft>still possible</Chip>
      </Win>
      <Win from={c(3, 0)} to={c(4, 0)}>
        <Chip x={960} y={690} center start={wf(scene, 3, 'none')} color={RED} size={48} soft>none divides 12</Chip>
      </Win>
      <Win from={c(5, 0)} to={c(6, 0)}>
        <Eq x={220} y={690} start={n2} tex={T`12 = (-2)(-6) = (-3)(-4)`} size={56} />
      </Win>
    </>
  );
};

// ---------- sol1-build ----------
const BUILT = [2, 3, 5, -1, -2, -3, -5];
const Build: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const [z2, o2, , ] = sq(scene, 2, 'zero thirty one twelve');
  const [, th2, , tw2] = sq(scene, 2, 'zero thirty one twelve');
  const [pos2, pos5] = sq(scene, 2, 'two five', 'twelve');
  const [x3a, x3b] = [wf(scene, 3, 'x minus three', 2, 0), wf(scene, 3, 'four')];
  const fits = wf(scene, 3, 'fits');
  const both = wf(scene, 3, 'clues');
  const tick3 = wf(scene, 3, 'too');
  const negOne = wf(scene, 4, 'negative one');
  const negFive = wf(scene, 4, 'negative five');
  const other = wf(scene, 4, 'other');
  const negTwo = wf(scene, 4, 'negative two');
  const negThree = wf(scene, 4, 'negative three');
  const built: Record<number, number> = { 2: pos2, 5: pos5, 3: tick3, [-1]: negOne + 10, [-5]: negFive + 10, [-2]: negTwo + 10, [-3]: negThree + 10 };
  const done = lineEnd(scene, 5);
  const seven = wf(scene, 5, 'seven');
  const rowsEnd = wf(scene, 5, 'three', 0, -6);
  const Col: React.FC<{ y: number; a: [string, number][]; b: [string, number][] }> = ({ y, a, b }) => (
    <>
      <EqSplit x={800} y={y} parts={a} size={56} end={rowsEnd} />
      <EqSplit x={1360} y={y} parts={b} size={56} end={rowsEnd} />
    </>
  );
  return (
    <>
      {BUILT.map((v, k) => (
        <Fragment key={v}>
          <Box x={220 + 185 * k} y={125} w={150} h={90} start={0} end={built[v] + 8} color={OK} dashed size={52}>{sg(v)}</Box>
          <Box x={220 + 185 * k} y={125} w={150} h={90} start={built[v]} color={OK} fill="#e8f8ef" size={52}>{sg(v)} ✓</Box>
        </Fragment>
      ))}
      <Chip x={960} y={330} center start={c(0, 0.4)} end={c(1, 0)} color={ORG} size={64}>need a real P</Chip>
      <Win from={c(1, 0)} to={rowsEnd}>
        <Label x={1000} y={225} start={c(1, 0.3)} size={48} color={C.muted}>at x = 0</Label>
        <Label x={1560} y={225} start={c(1, 0.3)} size={48} color={C.muted}>at x = 1</Label>
      </Win>
      <EqSplit x={60} y={290} parts={[[T`3(x-2)(x-5)`, wf(scene, 1, 'three')]]} size={56} end={rowsEnd} />
      <Col y={290} a={[[T`3(-2)(-5)`, z2], [T`=30`, o2]]} b={[[T`3(-1)(-4)`, th2], [T`=12`, tw2]]} />
      <EqSplit x={60} y={412} parts={[[T`(x-3)`, x3a], [T`(4x-10)`, x3b]]} size={56} end={rowsEnd} />
      <Col y={412} a={[[T`(-3)(-10)=30`, fits]]} b={[[T`(-2)(-6)=12`, both]]} />
      <Note x={90} y={760} w={1000} start={tick3} end={rowsEnd} size={48} color={C.muted}>where from? see Solution 2</Note>
      <EqSplit x={60} y={534} parts={[[T`(x+1)(x+5)`, negOne], [T`(6-5x)`, negFive]]} size={56} end={rowsEnd} />
      <Col y={534} a={[[T`1\cdot5\cdot6=30`, negFive + 24]]} b={[[T`2\cdot6\cdot1=12`, negFive + 34]]} />
      <EqSplit x={60} y={656} parts={[[T`(x+2)(x+3)`, other], [T`(5-4x)`, negThree]]} size={56} end={rowsEnd} />
      <Col y={656} a={[[T`2\cdot3\cdot5=30`, negTwo + 14]]} b={[[T`3\cdot4\cdot1=12`, negTwo + 24]]} />
      <EqSplit x={960} y={330} center parts={[[T`3 \text{ positive}`, wf(scene, 5, 'three')], [T`+\ 4 \text{ negative}`, wf(scene, 5, 'four')], [T`= 7`, seven]]} size={80} />
      <Ans x={700} y={520} start={seven} size={120}>7 · C</Ans>
      <Confetti x={960} y={560} start={seven} seed={7} />
      <Chime start={done} />
    </>
  );
};

// ---------- sol2-factor ----------
const R12 = [-11, -5, -3, -2, -1, 0, 2, 3, 4, 5, 7, 13];
const Factor: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const gives = wf(scene, 4, 'gives');
  const [e11, e0, e4, e7, e13] = sq(scene, 5, 'eleven zero four seven thirteen');
  const outAt: Record<number, number> = { [-11]: e11, 0: e0, 4: e4, 7: e7, 13: e13 };
  const left = wf(scene, 5, 'left');
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={c(2, 0)}>
        <Eq x={960} y={200} center start={wf(scene, 0, 'p of x')} tex={T`P(x) = ${og('(x-r)')} \cdot Q(x)`} size={92} />
        <Note x={460} y={340} w={1000} start={wf(scene, 0, 'root')} size={50} color={ORG} weight={800} align="center">P(r) = 0 → factor x − r</Note>
        <Chip x={960} y={450} center start={wf(scene, 1, 'integer')} color={PUR} size={54}>Q: integer coefficients too</Chip>
        <Note x={210} y={560} w={1500} start={wf(scene, 1, 'fractions')} size={48} color={C.muted} weight={700} align="center">x − r starts with 1·x, so each division step divides by 1</Note>
      </Win>
      <Win from={c(2, 0)} to={c(4, 0)}>
        <EqSplit x={960} y={170} center parts={[[T`(1-r)`, wf(scene, 2, 'one minus')], [T`\cdot Q(1)`, wf(scene, 2, 'integer')], [T`= 12`, wf(scene, 2, 'twelve')]]} size={84} />
        <Chip x={960} y={300} center start={wf(scene, 2, 'integer')} color={PUR} size={48} soft>integer × integer</Chip>
        <EqSplit x={960} y={420} center parts={[[T`(0-r) \cdot Q(0) = 30`, wf(scene, 3, 'zero')]]} size={84} />
        <EqSplit x={960} y={560} center parts={[[T`-r`, wf(scene, 3, 'negative r')], [T`\cdot Q(0)`, wf(scene, 3, 'integer')], [T`= 30`, wf(scene, 3, 'thirty')]]} size={84} />
      </Win>
      <Win from={c(4, 0)}>
        <Eq x={960} y={150} center start={wf(scene, 4, 'twelve')} tex={T`(1-r) \text{ divides } 12`} size={72} />
        <Eq x={960} y={290} center start={gives} tex={T`1 - r = \pm1,\ \pm2,\ \pm3,\ \pm4,\ \pm6,\ \pm12`} size={64} />
        <Chip x={960} y={410} center start={wf(scene, 4, 'suspects')} color={MET} size={48} soft>12 values, against 16 for 30</Chip>
        {R12.map((v, k) => {
          const out = v in outAt;
          const green = !out && f >= left;
          return (
            <Fragment key={v}>
              <Box x={70 + 150 * k} y={590} w={130} h={90} start={gives + 5 * k} color={out && f >= outAt[v] ? RED : green ? OK : '#cfd4e2'} fill={green ? '#e8f8ef' : '#fff'} fg={out && f >= outAt[v] ? RED : C.ink} size={52}>{sg(v)}</Box>
              {out && <Cross x={70 + 150 * k + 65} y={508} start={outAt[v]} size={70} />}
            </Fragment>
          );
        })}
        <Label x={960} y={705} start={gives + 30} end={left} size={48} color={C.muted}>r = 1 − (each value)</Label>
        <Chip x={960} y={715} center start={left} color={OK} size={52}>7 left</Chip>
      </Win>
    </>
  );
};

// ---------- sol2-finish ----------
const gx = (x: number) => 1180 + ((x + 0.5) / 2.5) * 640;
const gy = (y: number) => 180 + (-y / 12) * 520;
const Graph: React.FC<{ start: number; ptA: number; ptB: number; rise: number }> = ({ start, ptA, ptB, rise }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 12);
  const d = ease(f, start + 4, 30);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: o }}>
        <rect x={1180} y={180} width={640} height={520} fill="#fff" stroke="#cfd4e2" strokeWidth={4} rx={12} />
        <line x1={gx(0)} y1={180} x2={gx(0)} y2={700} stroke="#b5bccb" strokeWidth={4} />
        <line x1={gx(-0.5)} y1={gy(0)} x2={gx(2)} y2={gy(0)} stroke="#b5bccb" strokeWidth={4} />
        <line x1={gx(-0.5)} y1={gy(-12)} x2={gx(-0.5 + 2.5 * d)} y2={gy(-12 + 10 * d)} stroke={PUR} strokeWidth={8} strokeLinecap="round" />
        {f >= ptA && <circle cx={gx(0)} cy={gy(-10)} r={14} fill={ORG} />}
        {f >= ptB && <circle cx={gx(1)} cy={gy(-6)} r={14} fill={ORG} />}
        {f >= rise && <path d={`M ${gx(0)} ${gy(-10)} L ${gx(1)} ${gy(-10)} L ${gx(1)} ${gy(-6)}`} stroke={OK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      <Label x={1330} y={640} start={ptA} size={48} color={ORG} weight={900} center={false}>(0, −10)</Label>
      <Label x={1330} y={380} start={ptB} size={48} color={ORG} weight={900} center={false}>(1, −6)</Label>
      <Label x={1590} y={500} start={rise} size={52} color={OK} weight={900} center={false}>+4</Label>
    </>
  );
};
const Finish: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const tab: [number, string][] = [[-5, T`6-4x`], [-3, T`10-7x`], [-2, T`15-11x`], [-1, T`30-24x`], [2, T`3x-15`], [3, T`4x-10`], [5, T`3x-6`]];
  const goes = wf(scene, 1, 'up');
  return (
    <>
      <Win from={0} to={c(2, 0)}>
        <Chip x={90} y={130} start={0} color={ORG} size={52}>r = 3</Chip>
        <Eq x={90} y={230} start={wf(scene, 0, 'zero')} tex={T`-3 \cdot Q(0) = 30 \;\Rightarrow\; Q(0) = -10`} size={56} />
        <Eq x={90} y={330} start={wf(scene, 0, 'one')} tex={T`(1-3) \cdot Q(1) = 12 \;\Rightarrow\; Q(1) = -6`} size={56} />
        <Eq x={90} y={470} start={wf(scene, 1, 'four x')} tex={T`Q(x) = 4x - 10`} size={72} />
        <Eq x={90} y={590} start={wf(scene, 1, 'minus')} tex={T`P(x) = (x-3)(4x-10)`} size={64} />
        <Note x={90} y={700} w={1000} start={wf(scene, 1, 'fractions')} size={48} color={C.muted}>the machine from Solution 1</Note>
        <Graph start={c(1, 0.05)} ptA={wf(scene, 1, 'straight')} ptB={goes} rise={wf(scene, 1, 'four')} />
      </Win>
      <Win from={c(2, 0)} to={c(3, 0)}>
        <Eq x={960} y={140} center start={wf(scene, 2, 'any')} tex={T`Q(x) = Q(0) + (Q(1) - Q(0)) \cdot x`} size={64} />
        <Chip x={960} y={250} center start={wf(scene, 2, 'integer')} color={PUR} size={48} soft>integers in, integer coefficients out</Chip>
        {tab.map(([r, q], k) => (
          <Check key={r} x={80 + (k % 2) * 900} y={350 + Math.floor(k / 2) * 120} start={c(2, 0.4 + k * 0.07)}>
            <Tex tex={T`r = ${r}:\ Q(x) = ${q}`} size={56} />
          </Check>
        ))}
      </Win>
      <Win from={c(3, 0)}>
        <Box x={110} y={330} w={780} h={190} start={wf(scene, 3, 'build')} color={PUR} size={54}>build P → factor</Box>
        <Box x={1030} y={330} w={780} h={190} start={wf(scene, 3, 'gap')} color={GRN} size={54}>cut the list → gap rule</Box>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; head: string; children: React.ReactNode }> = ({ from, to, head, children }) => (
  <Win from={from} to={to}>
    <Card x={80} y={260} w={1760} h={570} start={from} />
    <Chip x={130} y={285} start={from + 3} color={RED} size={60}>{head}</Chip>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const three = wf(scene, 0, 'three');
  return (
    <>
      <ChoiceRow x={60} y={132} size={56} greenAt={0} />
      <TrapCard from={c(0, 0)} to={c(1, 0)} head="A  3">
        <Num x={400} y={440} start={three} size={60} color={ORG} fg={ORG} w={190}>2</Num>
        <Num x={660} y={440} start={three + 6} size={60} color={ORG} fg={ORG} w={190}>3</Num>
        <Num x={920} y={440} start={three + 12} size={60} color={ORG} fg={ORG} w={190}>5</Num>
        <Eq x={1100} y={435} start={wf(scene, 0, 'counting')} tex={T`\to 3`} size={72} color={RED} />
        <Chip x={140} y={600} start={wf(scene, 0, 'positive')} color={RED} size={50} soft>negative roots forgotten</Chip>
        <Cross x={1330} y={435} start={wf(scene, 0, 'roots') + 6} size={90} />
      </TrapCard>
      <TrapCard from={c(1, 0)} to={c(2, 0)} head="B  4">
        {[-1, -2, -3, -5].map((v, j) => (
          <Num key={v} x={400 + 260 * j} y={440} start={wf(scene, 1, 'four') + 6 * j} size={60} color={ORG} fg={ORG} w={190}>{sg(v)}</Num>
        ))}
        <Eq x={1500} y={435} start={wf(scene, 1, 'counting')} tex={T`\to 4`} size={72} color={RED} />
        <Chip x={140} y={600} start={wf(scene, 1, 'negative')} color={RED} size={50} soft>positive roots forgotten</Chip>
        <Cross x={1735} y={435} start={wf(scene, 1, 'roots') + 6} size={90} />
      </TrapCard>
      <TrapCard from={c(2, 0)} to={c(3, 0)} head="D  8">
        {TOPV.map((v, j) => (
          <Num key={v} x={230 + 150 * j} y={440} start={wf(scene, 2, 'eight') + 4 * j} size={52} color={PUR} fg={PUR} w={130}>{v}</Num>
        ))}
        <Eq x={1400} y={435} start={wf(scene, 2, 'counting')} tex={T`\to 8`} size={72} color={RED} />
        <Eq x={140} y={600} start={wf(scene, 2, 'nothing')} tex={T`P(1)=12 \text{ not used}`} size={60} color={RED} />
        <Chip x={1000} y={600} start={wf(scene, 2, 'nothing')} color={RED} size={50} soft>negatives missing</Chip>
        <Cross x={1640} y={435} start={wf(scene, 2, 'else')} size={90} />
      </TrapCard>
      <TrapCard from={c(3, 0)} to={INF} head="E  16">
        <Eq x={140} y={400} start={wf(scene, 3, 'negative')} tex={T`\pm1,\ \pm2,\ \pm3,\ \pm5,\ \pm6,\ \pm10,\ \pm15,\ \pm30 \to 16`} size={60} />
        <Eq x={140} y={520} start={wf(scene, 3, 'never')} tex={T`P(1)=12 \text{ not used}`} size={60} color={RED} />
        <Eq x={140} y={640} start={wf(scene, 3, 'clue')} tex={T`r = 6:\ 6-1=5 \text{ does not divide } 12`} size={60} color={RED} />
        <Cross x={1700} y={380} start={wf(scene, 3, 'never')} size={90} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      A polynomial {tx('P(x)', size)} has {mk(m1, 'integer coefficients')}, {tx('{P(0)=20}', size)} and <span style={{ whiteSpace: 'nowrap' }}>{tx('P(1)=6', size)}.</span> {mk(m2, <>How many different integers</>)} can be a root of such a polynomial?
    </div>
  );
};
const VarQ: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={160} w={1700} size={62} m1={wf(scene, 0, 'integer')} m2={wf(scene, 1, 'how')} />
    <Chip x={960} y={530} center start={wf(scene, 0, 'integer')} color={PUR} size={54}>integer coefficients</Chip>
    <Chip x={960} y={650} center start={wf(scene, 1, 'such')} color={AMB} size={50} soft>of some such P</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1250} size={50} />
    <Clues x={110} y={500} a="20" b="6" />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

const VR1 = [-6, -3, -2, -1, 1, 2, 3, 6];
const VR = [-5, -2, -1, 0, 2, 3, 4, 7];
const VarAns: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const nx = (k: number) => 300 + 200 * k;
  const div0 = wf(scene, 0, 'divides');
  const rt = sq(scene, 1, 'five two one zero two three four seven');
  const [z, t3, s7] = sq(scene, 2, 'zero three seven', 'knocks');
  const crossAt: Record<number, number> = { 0: z, 3: t3, 7: s7 };
  const surv = c(3, 0.1);
  const done = lineEnd(scene, 3);
  return (
    <>
      <Win from={0} to={c(3, 0)}>
        <Eq x={140} y={130} start={wf(scene, 0, 'means')} tex={T`${pu('r - 1')} \text{ divides } 6`} size={64} />
        <Eq x={140} y={250} start={wf(scene, 2, 'r must')} tex={T`${pu('r')} \text{ divides } 20`} size={64} />
        <Note x={1000} y={135} w={800} start={wf(scene, 0, 'fewer')} end={c(1, 0)} size={48} color={C.muted}>6 has fewer divisors than 20</Note>
        {VR1.map((v, k) => (
          <Num key={v} x={nx(k)} y={380} start={div0 + 4 * k} size={52} color={PUR} fg={PUR} w={150}>{sg(v)}</Num>
        ))}
        <Label x={130} y={388} start={div0} size={48} color={PUR} weight={900}>r − 1</Label>
        <Label x={235} y={545} start={rt[0]} size={48} color={ORG} weight={900} center={false}>add 1</Label>
      </Win>
      {VR.map((v, k) => {
        const out = v in crossAt;
        const colr = out && f >= crossAt[v] ? RED : f >= surv && !out ? OK : ORG;
        return (
          <Fragment key={v}>
            <Num x={nx(k)} y={710} start={rt[k]} size={52} color={colr} fg={colr} w={150}>{sg(v)}</Num>
            {out && <Cross x={nx(k)} y={640} start={crossAt[v]} size={64} />}
          </Fragment>
        );
      })}
      <Label x={130} y={718} start={rt[0]} size={48} color={ORG} weight={900}>r</Label>
      <Win from={c(3, 0)}>
        <Chip x={90} y={130} start={c(3, 0.05)} color={ORG} size={48}>r = 4</Chip>
        <Eq x={90} y={215} start={c(3, 0.1)} tex={T`-4 \cdot Q(0) = 20 \;\Rightarrow\; Q(0) = -5`} size={56} />
        <Eq x={90} y={295} start={c(3, 0.25)} tex={T`-3 \cdot Q(1) = 6 \;\Rightarrow\; Q(1) = -2`} size={56} />
        <Eq x={90} y={385} start={c(3, 0.4)} tex={T`P(x) = (x-4)(3x-5)`} size={64} />
        <Eq x={90} y={475} start={c(3, 0.55)} tex={T`r=-5:\ Q=4-3x \qquad r=-2:\ Q=10-8x`} size={56} />
        <Eq x={90} y={545} start={c(3, 0.65)} tex={T`r=-1:\ Q=20-17x \quad\ \, r=2:\ Q=4x-10`} size={56} />
      </Win>
      <Ans x={1500} y={150} start={wf(scene, 3, 'five')} size={120}>5</Ans>
      <Chime start={done} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const steps = ['suspects', 'test', 'build'];
  return (
    <>
      <Eq x={960} y={110} center start={wf(scene, 0, 'gap')} tex={T`\underbrace{${pu('a-b')}}_{\text{inputs}} \text{ divides } \underbrace{${gr('P(a)-P(b)')}}_{\text{outputs}}`} size={72} />
      {steps.map((t, i) => (
        <Fragment key={t}>
          <Box x={310 + i * 460} y={390} w={380} h={120} start={c(1, 0.1 + i * 0.22)} color={[PUR, AMB, OK][i]} size={52}>{t}</Box>
          {i < 2 && <Label x={310 + i * 460 + 420} y={410} start={c(1, 0.2 + i * 0.22)} size={56} color={C.muted}>→</Label>}
        </Fragment>
      ))}
      {[2, 3, 5, -1, -2, -3, -5].map((v, k) => (
        <Box key={v} x={330 + 185 * k} y={610} w={150} h={90} start={wf(scene, 1, 'then') + 4 * k} color={OK} fill="#e8f8ef" size={52}>{sg(v)}</Box>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-suspects': Suspects,
  'sol1-test': TestS,
  'sol1-build': Build,
  'sol2-factor': Factor,
  'sol2-finish': Finish,
  traps: Traps,
  'variant-q': VarQ,
  try2: Pause2,
  'variant-a': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the machine P with the two clues and a "? -> 0" track. No answer, no choices, no suspects.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What makes', <span key="u" style={{ color: RED }}>zero?</span>]}>
    <div style={{ width: 600, height: 560, boxSizing: 'border-box', border: `12px solid ${PUR}`, borderRadius: 48, background: '#f1efff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <div style={{ fontSize: 190, fontWeight: 900, color: PUR, lineHeight: 1 }}>P</div>
      <div style={{ fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', color: PUR }}>0 → <span style={{ color: GRN }}>30</span></div>
      <div style={{ fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', color: PUR }}>1 → <span style={{ color: GRN }}>12</span></div>
      <div style={{ fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', color: ORG }}>? → 0</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
