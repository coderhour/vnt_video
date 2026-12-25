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

export const SLUG = '2026-12-24-polynomial-swaps-1-and-2026';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const PUR = '#7b61ff'; // inputs
const GRN = '#0cc281'; // outputs
const AMB = '#f59e0b'; // family 1 and 12
const BLU = '#3b82f6'; // family 3 and 4
const RED = C.red;
const GREY = '#b5bccb';
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
/** Frame near the end of line i (chimes go here so they never cover the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 22;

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
          <Tex tex={t} size={size} color={color} />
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
const rd = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const GLOW = (s: string) => T`\colorbox{#fde68a}{$${s}$}`;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const tx = (tex: string, size = 60) => <Tex tex={tex} size={size} />;

/** The reused prop: a rounded machine box labelled P (or a formula), optional faint style. */
const Machine: React.FC<{ x: number; y: number; w?: number; h?: number; start?: number; end?: number; faint?: number; label?: React.ReactNode; size?: number; color?: string }> = ({
  x, y, w = 420, h = 260, start = 0, end = INF, faint = 1, label = 'P', size = 130, color = PUR,
}) => (
  <Box x={x} y={y} w={w} h={h} start={start} end={end} color={color} fill="#f1efff" size={size} weight={900} fg={color} dim={faint}>{label}</Box>
);

/** A card that travels through the machine: input enters at the left edge, output leaves at the right edge. */
const Track: React.FC<{ y: number; inn: string; out: string; inCol: string; outCol: string; start: number; dur?: number; mx?: number; mw?: number; end?: number }> = ({
  y, inn, out, inCol, outCol, start, dur = 40, mx = 750, mw = 420, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = ease(f, start, dur);
  const b = ease(f, start + dur * 0.6, dur);
  return (
    <>
      <div style={{ position: 'absolute', left: mx - 330 + a * 130, top: y, opacity: ease(f, start, 8) * (1 - ease(f, start + dur, 14)), width: 230, height: 84, boxSizing: 'border-box', border: `5px solid ${inCol}`, background: '#fff', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: inCol }}>{inn}</div>
      <div style={{ position: 'absolute', left: mx + mw - 40 + b * 140, top: y, opacity: b, width: 230, height: 84, boxSizing: 'border-box', border: `5px solid ${outCol}`, background: '#fff', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: outCol }}>{out}</div>
    </>
  );
};

const RuleCopy: React.FC<{ start?: number }> = ({ start = 0 }) => (
  <Box x={660} y={104} w={800} h={84} start={start} color={PUR} fill="#f1efff" size={48}>
    <Tex tex={T`a-b \text{ divides } P(a)-P(b)`} size={48} />
  </Box>
);

/** Bracket on the left (side -1) or right (+1) of rows spanning y0..y1, with a label. */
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
      {tag && <Chip x={1650} y={(ys[0] + y1) / 2 + 40} center start={start + 36} end={end} color={GRN} size={44} soft>{tag}</Chip>}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      {[-120, -60, 60, 120].map((d, i) => <Machine key={d} x={750 + d} y={330} start={c(0, 0.25 + i * 0.1)} faint={0.28} />)}
      <Machine x={750} y={330} />
      <Chip x={960} y={235} center start={4} color={PUR} size={50}>integer coefficients</Chip>
      <Track y={345} inn="1" out="2026" inCol={PUR} outCol={GRN} start={c(0, 0.08)} />
      <Track y={445} inn="2026" out="1" inCol={PUR} outCol={GRN} start={c(0, 0.2)} />
      <Label x={960} y={610} start={c(0, 0.5)} size={50} color={C.muted}>infinitely many P</Label>
      <Track y={545} inn="?" out="0" inCol={ORG} outCol={ORG} start={c(1, 0.1)} dur={50} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={i} x={380 + i * 220} y={750} w={190} h={96} start={c(1, 0.3 + i * 0.06)} color="#cfd4e2" dashed size={52} fg={C.muted}>?</Box>
      ))}
    </>
  );
};

// ---------- question ----------
const CHOICES = ['0', '1', '2', '3', '4'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const QCard: React.FC<{ x?: number; y: number; w: number; size?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y, w, size = 60, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      A polynomial {tx('P(x)', size)} has {mk(m1, 'integer coefficients')}, with {mk(m2, tx('{P(1)=2026}', size))} and {mk(m3, tx('{P(2026)=1}', size))}. {mk(m4, <>How many different integers <i>r</i></>)} can be a root of such a polynomial?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; greenAt?: number; lightAt?: (i: number) => number }> = ({ x, y, size = 52, greenAt = INF, lightAt = () => INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((ch, i) => {
        const green = i === 1 && f >= greenAt;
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
const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard y={125} w={1800} m1={c(0, 0.5)} m2={c(1, 0.1)} m3={c(1, 0.55)} m4={c(2, 0.3)} />
      <ChoiceRow x={60} y={560} size={64} lightAt={(i) => c(3, 0.12 + i * 0.17)} />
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
      <Win from={0} to={c(1, 0)}>
        <Machine x={750} y={280} h={240} />
        <Num x={520} y={358} start={c(0, 0.3)} size={56} color={ORG} fg={ORG} w={170}>r</Num>
        <Label x={620} y={360} start={c(0, 0.35)} size={50} color={ORG} weight={900}>→</Label>
        <Label x={1300} y={360} start={c(0, 0.35)} size={50} color={ORG} weight={900}>→</Label>
        <Num x={1400} y={358} start={c(0, 0.4)} size={56} color={ORG} fg={ORG} w={170}>0</Num>
        <Chip x={960} y={600} center start={c(0, 0.6)} color={ORG} size={56}><Tex tex={T`\text{root: } P(r)=0`} size={56} color="#fff" /></Chip>
      </Win>
      <Win from={c(1, 0)}>
        <Box x={440} y={500} w={1040} h={130} start={c(1, 0.15)} color={ORG} dashed fill="#fff7ed" size={40} dim={0.9}>{null}</Box>
        {mxs.map((mx, i) => (
          <Fragment key={i}>
            <Machine x={mx - 170} y={150} w={340} h={170} size={90} start={c(1, 0.04 + i * 0.05)} />
            <Label x={mx} y={100} start={c(1, 0.06 + i * 0.05)} size={44} color={C.muted}>{tags[i]}</Label>
            {[0, 1].map((k) => {
              const s = c(1, 0.2 + i * 0.08 + k * 0.22);
              const t = ease(f, s, 26);
              return f >= s ? (
                <div key={k} style={{ position: 'absolute', left: mx - 55 + (k - 0.5) * 60 + (960 - mx) * 0.12 * t, top: 340 + t * 180, opacity: ease(f, s, 6), width: 90, height: 80, boxSizing: 'border-box', border: `5px solid ${ORG}`, background: '#fff', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: ORG }}>?</div>
              ) : null;
            })}
          </Fragment>
        ))}
        <Label x={960} y={650} start={c(1, 0.3)} size={50} color={ORG} weight={900}>all possible integer roots</Label>
        <Chip x={960} y={730} center start={c(1, 0.65)} color={PUR} size={54}>how many different ones?</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={125} w={1250} size={48} />
    <ChoiceRow x={60} y={470} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- sol1-rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={c(6, 0)}>
        <Machine x={110} y={200} w={380} h={190} label={<Tex tex="x^2+3x" size={64} color={PUR} />} />
        <Chip x={300} y={420} center start={c(0, 0.5)} color={AMB} size={44} soft>a small example</Chip>
      </Win>
      <Win from={0} to={c(3, 0)}>
        <Eq x={600} y={190} start={c(0, 0.4)} tex={T`P(x) = x^2 + 3x`} size={64} />
        <Eq x={600} y={300} start={c(1, 0.1)} tex={T`P(${pu('2')}) = 4 + 6 = ${gr('10')}`} size={64} />
        <Eq x={600} y={410} start={c(1, 0.5)} tex={T`P(${pu('5')}) = 25 + 15 = ${gr('40')}`} size={64} />
        <Eq x={600} y={540} start={c(2, 0.1)} tex={pu(T`5-2=3`)} size={64} />
        <Eq x={1100} y={540} start={c(2, 0.3)} tex={gr(T`40-10=30`)} size={64} />
        <Bracket x={560} y0={310} y1={620} side={-1} color={PUR} start={c(2, 0.1)} />
        <Eq x={600} y={650} start={c(2, 0.55)} tex={T`30 = 3 \times 10`} size={64} />
        <Chip x={1400} y={655} start={c(2, 0.8)} color={AMB} size={52}>Luck?</Chip>
      </Win>
      <Win from={c(3, 0)} to={c(5, 0)}>
        <EqSeq x={560} y={220} stages={[[T`5^2 - 2^2 = (5-2)(5+2) = 3 \times 7 = 21`, c(3, 0.15)], [T`5^2 - 2^2 = ${GLOW('(5-2)')}(5+2) = 3 \times 7 = 21`, c(4, 0.1)]]} size={60} />
        <Eq x={560} y={380} start={c(4, 0.1)} tex={T`3\cdot 5 - 3\cdot 2 = 3${GLOW('(5-2)')} = 9`} size={60} />
        <Eq x={560} y={540} start={c(4, 0.7)} tex={T`21 + 9 = 30`} size={60} />
      </Win>
      <Win from={c(5, 0)} to={c(6, 0)}>
        <Eq x={560} y={200} start={c(5, 0.15)} tex={T`a^2 - b^2 = (a-b)(a+b)`} size={60} />
        <Eq x={560} y={330} start={c(5, 0.3)} tex={T`a^3 - b^3 = (a-b)(a^2+ab+b^2)`} size={60} />
        <Label x={1100} y={450} start={c(5, 0.5)} size={50} color={C.muted}>and so on …</Label>
        <Chip x={1100} y={560} center start={c(5, 0.7)} color={AMB} size={52}>+ 7 and + 7: 7 − 7 = 0</Chip>
      </Win>
      <RuleBig start={c(6, 0.15)} />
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

// ---------- sol1-suspects ----------
const Suspects: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const nx = (v: number) => 960 + 400 * (v - 2026);
  return (
    <>
      <RuleCopy />
      <Eq x={960} y={215} center start={c(0, 0.3)} tex={og('P(r) = 0')} size={72} />
      <Win from={c(1, 0)} to={c(2, 0)}>
        <Gap rows={[['r', '0'], ['2026', '1']]} inLab={T`r - 2026`} outLab={T`0 - 1 = -1`} tag="1 apart" start={c(1, 0.1)} y={330} />
      </Win>
      <Win from={c(2, 0)} to={c(3, 0)}>
        <Eq x={960} y={330} center start={c(2, 0.1)} tex={T`${pu('r-2026')} \text{ divides } 1`} size={76} />
        <Eq x={960} y={450} center start={c(2, 0.45)} tex={T`r - 2026 = 1 \text{ or } {-1}`} size={76} />
        <Note x={560} y={580} w={800} start={c(2, 0.7)} size={46} color={C.muted} align="center">only 1 and −1 divide 1</Note>
      </Win>
      <Win from={c(3, 0)}>
        <div style={{ position: 'absolute', left: nx(2025) - 60, top: 520, width: nx(2027) - nx(2025) + 120, height: 6, background: '#cfd4e2' }} />
        {[2025, 2026, 2027].map((v) => (
          <Fragment key={v}>
            <div style={{ position: 'absolute', left: nx(v) - 3, top: 500, width: 6, height: 46, background: C.ink }} />
            <Label x={nx(v)} y={560} start={c(3, 0.1)} size={56} color={v === 2026 ? GREY : C.ink} weight={900}>{v}</Label>
          </Fragment>
        ))}
        <Label x={nx(2026) - 200} y={452} start={c(3, 0.2)} size={44} color={C.muted}>−1</Label>
        <Label x={nx(2026) + 200} y={452} start={c(3, 0.2)} size={44} color={C.muted}>+1</Label>
        <Num x={nx(2025)} y={360} start={c(3, 0.3)} size={60} color={ORG} fg={ORG} w={190}>2025</Num>
        <Num x={nx(2027)} y={360} start={c(3, 0.45)} size={60} color={ORG} fg={ORG} w={190}>2027</Num>
        <Label x={nx(2026)} y={650} start={c(3, 0.6)} size={52} color={GREY} weight={900}>P = 1</Label>
        <Label x={960} y={750} start={c(3, 0.7)} size={46} color={C.muted}>two suspects</Label>
      </Win>
    </>
  );
};

// ---------- sol1-test ----------
const TestS: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <RuleCopy />
      <Win from={0} to={c(1, 0)}>
        <Gap rows={[['r', '0'], ['1', '2026']]} inLab={T`r - 1`} outLab={T`0 - 2026`} tag="2026 apart" start={c(0, 0.25)} y={260} />
      </Win>
      <Eq x={960} y={210} center start={c(1, 0.15)} tex={T`${pu('r-1')} \text{ divides } 2026`} size={72} />
      <Win from={c(2, 0)} to={c(4, 0)}>
        <Num x={300} y={330} start={c(2, 0.1)} size={64} color={ORG} fg={ORG} w={200}>2025</Num>
        <Eq x={520} y={335} start={c(2, 0.4)} tex={T`2025 - 1 = 2024`} size={68} />
        <div style={{ position: 'absolute', left: 160, top: 500, width: 1400, height: 90, borderRadius: 14, background: PUR, opacity: ease(useCurrentFrame(), c(3, 0.1), 12) }} />
        <Label x={860} y={515} start={c(3, 0.15)} size={52} color="#fff" weight={900}>2024</Label>
        <div style={{ position: 'absolute', left: 1560, top: 500, width: 200, height: 90, borderRadius: 14, background: RED, opacity: ease(useCurrentFrame(), c(3, 0.3), 12) }} />
        <Label x={1660} y={515} start={c(3, 0.35)} size={52} color="#fff" weight={900}>2</Label>
        <Label x={1660} y={600} start={c(3, 0.4)} size={42} color={RED} weight={800}>2 left over</Label>
        <Label x={860} y={600} start={c(3, 0.4)} size={40} color={C.muted}>not to scale</Label>
        <Eq x={400} y={680} start={c(3, 0.5)} tex={T`2026 = 1 \times 2024 + 2`} size={66} />
        <Chip x={1300} y={690} start={c(3, 0.75)} color={RED} size={52}>✗ out</Chip>
      </Win>
      <Win from={c(4, 0)}>
        <Num x={300} y={330} start={c(4, 0.1)} size={64} color={ORG} fg={ORG} w={200}>2027</Num>
        <Eq x={520} y={335} start={c(4, 0.2)} tex={T`2027 - 1 = 2026`} size={68} />
        <Eq x={520} y={470} start={c(4, 0.45)} tex={T`2026 = 1 \times 2026`} size={68} />
        <Chip x={960} y={640} center start={c(4, 0.7)} color={PUR} size={56} soft>still possible</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-build ----------
const Build: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const done = lineEnd(scene, 4);
  const f = useCurrentFrame();
  const green = f >= c(3, 0.55);
  return (
    <>
      <Box x={1480} y={140} w={260} h={96} start={0} color={green ? OK : PUR} fill={green ? OK : '#fff'} fg={green ? '#fff' : C.ink} size={58} pulse={c(3, 0.55)}>2027</Box>
      <Chip x={1610} y={250} center start={0} end={c(3, 0.55)} color={PUR} size={38} soft>still possible</Chip>
      <Chip x={700} y={170} center start={c(0, 0.5)} end={c(1, 0)} color={ORG} size={64}>need a real P</Chip>
      <Win from={c(1, 0)} to={c(2, 0)}>
        <Eq x={260} y={260} start={c(1, 0.12)} tex={T`${pu('1')} \to ${gr('2026')}`} size={72} />
        <Eq x={260} y={400} start={c(1, 0.22)} tex={T`${pu('2026')} \to ${gr('1')}`} size={72} />
        <Eq x={760} y={260} start={c(1, 0.5)} tex={T`1 + 2026 = 2027`} size={64} />
        <Eq x={760} y={400} start={c(1, 0.65)} tex={T`2026 + 1 = 2027`} size={64} />
      </Win>
      <Win from={c(2, 0)}>
        <Eq x={560} y={170} center start={c(2, 0.25)} tex={T`P(x) = 2027 - x`} size={84} />
        <Check x={160} y={310} start={c(2, 0.6)}><Tex tex={T`2027 - 1 = 2026`} size={60} /></Check>
        <Check x={160} y={420} start={c(2, 0.8)}><Tex tex={T`2027 - 2026 = 1`} size={60} /></Check>
        <Check x={160} y={530} start={c(3, 0.2)}><Tex tex={T`2027 - 2027 = ${og('0')}`} size={60} /></Check>
        <Note x={160} y={660} w={1100} start={c(4, 0.5)} size={50} weight={800} color={OK}>possible roots: {'{'}2027{'}'} → 1 integer</Note>
      </Win>
      <Ans x={1180} y={560} start={c(4, 0.25)} size={110}>1 · B</Ans>
      <Confetti x={1400} y={600} start={c(4, 0.25)} seed={7} />
      <Chime start={done} />
    </>
  );
};

// ---------- sol2-factor ----------
const Factor: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={c(2, 0)}>
        <Eq x={960} y={200} center start={c(0, 0.45)} tex={T`P(x) = ${og('(x-r)')} \cdot Q(x)`} size={92} />
        <Note x={460} y={340} w={1000} start={c(0, 0.75)} size={50} color={ORG} weight={800} align="center">P(r) = 0 → factor x − r</Note>
        <Chip x={960} y={450} center start={c(1, 0.25)} color={PUR} size={54}>Q: integer coefficients too</Chip>
        <Note x={310} y={560} w={1300} start={c(1, 0.55)} size={46} color={C.muted} weight={700} align="center">x − r starts with 1·x, so each division step divides by 1</Note>
      </Win>
      <Win from={c(2, 0)}>
        <Eq x={960} y={170} center start={c(2, 0.45)} tex={T`(2026 - r) \cdot Q(2026) = 1`} size={84} />
        <Chip x={960} y={285} center start={c(2, 0.7)} color={PUR} size={44} soft>integer × integer</Chip>
        <Eq x={960} y={390} center start={c(3, 0.1)} tex={T`1 \times 1 \;\text{ or }\; (-1)\times(-1)`} size={68} />
        <Eq x={300} y={510} start={c(3, 0.4)} tex={T`2026 - r = 1 \;\Rightarrow\; r = ${og('2025')}`} size={68} />
        <Eq x={300} y={630} start={c(3, 0.7)} tex={T`2026 - r = -1 \;\Rightarrow\; r = ${og('2027')}`} size={68} />
      </Win>
    </>
  );
};

// ---------- sol2-finish ----------
const Finish: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={c(4, 0)}>
        <Eq x={960} y={130} center start={0} tex={T`P(1) = (1 - r)\cdot Q(1) = 2026`} size={68} />
        <Chip x={460} y={250} center start={c(0, 0.1)} color={ORG} size={52}>r = 2025</Chip>
        <Chip x={1440} y={250} center start={c(2, 0.05)} color={ORG} size={52}>r = 2027</Chip>
        <Eq x={140} y={350} start={c(0, 0.4)} tex={T`1 - 2025 = -2024`} size={62} />
        <Eq x={140} y={450} start={c(1, 0.1)} tex={T`-2024 \cdot Q(1) = 2026`} size={62} />
        <Note x={140} y={550} w={760} start={c(1, 0.4)} size={46} color={C.muted}>2026 = 1 × 2024 + 2</Note>
        <Cross x={640} y={245} start={c(1, 0.65)} size={90} />
        <Eq x={1020} y={350} start={c(2, 0.3)} tex={T`1 - 2027 = -2026`} size={62} />
        <Eq x={1020} y={450} start={c(2, 0.5)} tex={T`-2026 \cdot Q(1) = 2026`} size={62} />
        <Eq x={1020} y={550} start={c(2, 0.75)} tex={T`Q(1) = -1`} size={72} color={OK} />
        <Eq x={140} y={650} start={c(3, 0.1)} tex={T`(2026 - 2027)\cdot Q(2026) = 1 \;\Rightarrow\; Q(2026) = -1`} size={56} />
        <Eq x={140} y={740} start={c(3, 0.5)} tex={T`Q(x) = -1:\; P(x) = (x - 2027)(-1) = 2027 - x \;\checkmark`} size={56} />
      </Win>
      <Win from={c(4, 0)}>
        <Box x={110} y={330} w={780} h={190} start={c(4, 0.25)} color={PUR} size={54}>build P → factor</Box>
        <Box x={1030} y={330} w={780} h={190} start={c(4, 0.65)} color={GRN} size={54}>cut the list → gap rule</Box>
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
  return (
    <>
      <ChoiceRow x={60} y={118} size={56} greenAt={0} />
      <TrapCard from={c(0, 0)} to={c(1, 0)} head="C  2">
        <Num x={400} y={440} start={c(0, 0.25)} size={60} color={ORG} fg={ORG} w={190}>2025</Num>
        <Label x={560} y={445} start={c(0, 0.3)} size={50} color={C.muted}>and</Label>
        <Num x={720} y={440} start={c(0, 0.35)} size={60} color={ORG} fg={ORG} w={190}>2027</Num>
        <Eq x={900} y={435} start={c(0, 0.45)} tex={T`\to 2`} size={72} color={RED} />
        <Cross x={400} y={375} start={c(0, 0.78)} size={80} />
        <Eq x={140} y={600} start={c(0, 0.8)} tex={T`2025 - 1 = 2024 \text{ does not divide } 2026`} size={60} color={RED} />
      </TrapCard>
      <TrapCard from={c(1, 0)} to={c(2, 0)} head="A  0">
        <Num x={400} y={440} start={c(1, 0.2)} size={60} color={ORG} fg={ORG} w={190}>2025</Num>
        <Cross x={400} y={375} start={c(1, 0.3)} size={80} />
        <Chip x={700} y={445} start={c(1, 0.4)} color={RED} size={46} soft>2027 forgotten</Chip>
        <Eq x={1180} y={435} start={c(1, 0.5)} tex={T`\to 0`} size={72} color={RED} />
        <Check x={140} y={600} start={c(1, 0.75)}><Tex tex={T`2027 - x \text{ has the root } 2027`} size={60} /></Check>
      </TrapCard>
      <TrapCard from={c(2, 0)} to={c(3, 0)} head="D  3">
        <Num x={400} y={440} start={c(2, 0.2)} size={60} color={ORG} fg={ORG} w={190}>2025</Num>
        <Num x={660} y={440} start={c(2, 0.3)} size={60} color={GREY} fg={GREY} w={190}>2026</Num>
        <Num x={920} y={440} start={c(2, 0.4)} size={60} color={ORG} fg={ORG} w={190}>2027</Num>
        <Eq x={1100} y={435} start={c(2, 0.5)} tex={T`\to 3`} size={72} color={RED} />
        <Cross x={660} y={375} start={c(2, 0.75)} size={80} />
        <Eq x={140} y={600} start={c(2, 0.75)} tex={T`P(2026) = 1,\ \text{not } 0`} size={64} color={RED} />
      </TrapCard>
      <TrapCard from={c(3, 0)} to={INF} head="E  4">
        <Note x={140} y={400} w={1000} start={c(3, 0.15)} size={46} color={C.muted}>divisors of 2026 (2026 = 2 × 1013)</Note>
        {[1, 2, 1013, 2026].map((v, j) => (
          <Num key={v} x={280 + 270 * j} y={470} start={c(3, 0.25 + j * 0.08)} size={58} color={PUR} fg={PUR} w={220}>{v}</Num>
        ))}
        <Eq x={1400} y={465} start={c(3, 0.55)} tex={T`\to 4`} size={72} color={RED} />
        <Eq x={140} y={630} start={c(3, 0.75)} tex={T`P(2026) = 1 \text{ not used}`} size={64} color={RED} />
        <Cross x={1780} y={440} start={c(3, 0.78)} size={90} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      A polynomial {tx('P(x)', size)} has {mk(m1, 'integer coefficients')}, {tx('P(0)=6', size)} and {tx('P(4)=2', size)}. {mk(m2, <>How many different integers</>)} can be a root of such a polynomial?
    </div>
  );
};
const VarQ: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={160} w={1700} size={62} m1={at(scene, 0, 0.55)} m2={at(scene, 1, 0.3)} />
    <Chip x={960} y={530} center start={at(scene, 0, 0.6)} color={PUR} size={54}>integer coefficients</Chip>
    <Chip x={960} y={650} center start={at(scene, 1, 0.5)} color={AMB} size={50} soft>for some such P</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1250} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const nx = (v: number) => 380 + 190 * v;
  const done = lineEnd(scene, 5);
  const f = useCurrentFrame();
  const col = (v: number) => (v === 5 && f >= c(2, 0.6) ? RED : (v === 6 && f >= c(3, 0.5)) || ((v === 2 || v === 3) && f >= c(5, 0.15)) ? OK : ORG);
  return (
    <>
      <Win from={0} to={c(2, 0)}>
        <Eq x={140} y={120} start={c(0, 0.1)} tex={T`P(r) - P(4) = 0 - 2 = -2`} size={56} />
        <Eq x={140} y={210} start={c(0, 0.4)} tex={T`${pu('r - 4')} \text{ divides } 2`} size={56} />
        <Eq x={140} y={300} start={c(0, 0.7)} tex={T`r - 4 = 1,\ 2,\ -1,\ -2`} size={56} />
        <Eq x={140} y={400} start={c(1, 0.1)} tex={T`4+1=5,\ \ 4+2=6,\ \ 4-1=3,\ \ 4-2=2`} size={56} />
      </Win>
      <Win from={c(2, 0)} to={c(3, 0)}>
        <Eq x={140} y={130} start={c(2, 0.15)} tex={T`${pu('r - 0')} \text{ divides } 6`} size={60} />
        <Eq x={140} y={250} start={c(2, 0.4)} tex={T`6 = 2\cdot 3,\ \ 6 = 3\cdot 2,\ \ 6 = 6\cdot 1 \;\checkmark`} size={56} />
      </Win>
      <Win from={c(3, 0)} to={c(4, 0)}>
        <Eq x={140} y={130} start={c(3, 0.1)} tex={T`P(x) = 6 - x`} size={64} />
        <Eq x={140} y={250} start={c(3, 0.3)} tex={T`P(0) = 6,\ \ P(4) = 2,\ \ P(6) = 0`} size={56} />
      </Win>
      <Win from={c(4, 0)}>
        <Eq x={140} y={130} start={c(4, 0.1)} tex={T`P(x) = (x-2)(x-3)`} size={64} />
        <Eq x={140} y={240} start={c(4, 0.3)} tex={T`P(0) = (-2)(-3) = 6,\ \ P(4) = 2\cdot 1 = 2`} size={56} />
        <Chip x={1000} y={135} start={c(4, 0.45)} color={AMB} size={44} soft>a second, different P</Chip>
      </Win>
      <div style={{ position: 'absolute', left: nx(0.6), top: 650, width: nx(7) - nx(0.6), height: 6, background: '#cfd4e2' }} />
      <Win from={c(1, 0.3)}>
        {[2, 3, 4, 5, 6].map((v) => (
          <Fragment key={v}>
            <div style={{ position: 'absolute', left: nx(v) - 3, top: 630, width: 6, height: 46, background: C.ink }} />
            <Label x={nx(v)} y={690} start={c(1, 0.3)} size={50} color={v === 4 ? PUR : C.ink} weight={900}>{v}</Label>
          </Fragment>
        ))}
      </Win>
      {[2, 3, 5, 6].map((v, j) => (
        <Num key={v} x={nx(v)} y={540} start={c(1, 0.4 + j * 0.1)} size={54} color={col(v)} fg={col(v)} w={120}>{v}</Num>
      ))}
      <Cross x={nx(5) + 30} y={490} start={c(2, 0.6)} size={70} />
      <Ans x={1640} y={300} start={c(5, 0.72)} size={110}>3</Ans>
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
      <Eq x={960} y={110} center start={c(0, 0.3)} tex={T`\underbrace{${pu('a-b')}}_{\text{inputs}} \text{ divides } \underbrace{${gr('P(a)-P(b)')}}_{\text{outputs}}`} size={72} />
      {steps.map((t, i) => (
        <Fragment key={t}>
          <Box x={90 + i * 460} y={430} w={380} h={120} start={c(1, 0.1 + i * 0.22)} color={[PUR, AMB, OK][i]} size={52}>{t}</Box>
          {i < 2 && <Label x={90 + i * 460 + 420} y={450} start={c(1, 0.2 + i * 0.22)} size={56} color={C.muted}>→</Label>}
        </Fragment>
      ))}
      <Label x={1380 + 30} y={450} start={c(1, 0.7)} size={56} color={C.muted}>→</Label>
      <Box x={1500} y={430} w={260} h={120} start={c(1, 0.72)} color={OK} fill={OK} fg="#fff" size={58}>2027</Box>
      <Eq x={960} y={640} center start={c(1, 0.8)} tex={T`P(x) = 2027 - x`} size={80} />
      <SignOff start={c(2, 0.1)} text="Happy solving!" />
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

// YouTube thumbnail (`<slug>-thumb`): the machine P with three tracks. No 2025, no 2027, no choices, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How many', <span key="u" style={{ color: RED }}>roots?</span>]}>
    <div style={{ width: 600, height: 560, boxSizing: 'border-box', border: `12px solid ${PUR}`, borderRadius: 48, background: '#f1efff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <div style={{ fontSize: 190, fontWeight: 900, color: PUR, lineHeight: 1 }}>P</div>
      <div style={{ fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', color: PUR }}>1 → <span style={{ color: GRN }}>2026</span></div>
      <div style={{ fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', color: PUR }}>2026 → <span style={{ color: GRN }}>1</span></div>
      <div style={{ fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', color: ORG }}>? → 0</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
