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

export const SLUG = '2026-12-24-proper-divisors-n-squared';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 4, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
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


// ---------- divisor tiles and pairing arcs ----------
const AMB = '#f59f0a';
const BLU = '#3c83f6';
/** A divisor tile. `ringAt` = red outline (the "n itself" that is left out), `mv` = [frame, dx, dy] slide-out (then dimmed), `t2` = [text, frame] swap. */
const Tile: React.FC<{ cx: number; cy: number; t: string; start: number; end?: number; size?: number; col?: string; ringAt?: number; mv?: [number, number, number]; t2?: [string, number] }> = ({
  cx, cy, t, start, end = INF, size = 120, col = INK, ringAt = INF, mv, t2,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = mv ? ease(f, mv[0], 16) : 0;
  const ring = f >= ringAt;
  const txt = t2 && f >= t2[1] ? t2[0] : t;
  const green = t2 && f >= t2[1];
  return (
    <div style={{ position: 'absolute', left: cx - size / 2 + (mv ? mv[1] * m : 0), top: cy - size / 2 + (mv ? mv[2] * m : 0), width: size, height: size, boxSizing: 'border-box', borderRadius: 24, background: green ? OK : '#fff', color: green ? '#fff' : col,
      border: `6px solid ${green ? OK : ring ? RED : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: txt.length > 2 ? 52 : 60, fontWeight: 900, whiteSpace: 'nowrap',
      transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: (1 - 0.65 * m) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{txt}</div>
  );
};
/** An arc over a row, from x1 to x2, apex H above y. Optional Tex label above the apex. */
const Arc: React.FC<{ x1: number; x2: number; y: number; H: number; start: number; end?: number; color?: string; label?: string; ls?: number; dash?: boolean }> = ({
  x1, x2, y, H, start, end = INF, color = GRN, label, ls, dash,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const mx = (x1 + x2) / 2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
        <path d={`M ${x1} ${y} Q ${mx} ${y - 2 * H} ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray={dash ? '0.04 0.03' : '1 1'} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />
      </svg>
      {label && f >= (ls ?? start + 8) && (
        <div style={{ position: 'absolute', left: mx, top: y - H - 40, transform: 'translateX(-50%)', background: C.bg, padding: '0 16px', borderRadius: 14, whiteSpace: 'nowrap', opacity: ease(f, ls ?? start + 8, 8) * (1 - ease(f, end - 7, 7)) }}>
          <Tex tex={label} size={60} color={color === GRN ? INK : color} />
        </div>
      )}
    </>
  );
};
/** A row of tiles at x = x0 + i*dx. Each tile appears at its own frame. */
const cxr = (x0: number, dx: number, i: number) => x0 + i * dx;

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 170, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The {mk(m1, 'proper divisors')} of a number are its positive divisors other than the number itself. What is the smallest number <Tex tex="n > 1" size={sz} /> {mk(m2, 'whose proper divisors')} {mk(m3, <>multiply to <Tex tex="n^2" size={sz} /></>)}?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['8', '12', '16', '18', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};
/** The divisors of 10 (1, 2, 5; 10 ringed red and left out), as on the asked / pause cards. */
const Ten: React.FC<{ cy: number; t: [number, number, number, number]; ring: number; size?: number; x0?: number; dx?: number }> = ({ cy, t, ring, size = 110, x0 = 560, dx = 200 }) => (
  <>
    {[1, 2, 5].map((d, i) => <Tile key={d} cx={cxr(x0, dx, i)} cy={cy} t={String(d)} start={t[i]} size={size} />)}
    <Tile cx={cxr(x0, dx, 3) + 60} cy={cy} t="10" start={t[3]} size={size} ringAt={ring} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tM = wf(scene, 0, 'multiply'), tO = wf(scene, 0, 'other'), tS = wf(scene, 0, 'square');
  const xs = [300, 500, 700, 900];
  return (
    <>
      {xs.map((x, i) => <Tile key={i} cx={x} cy={470} t="?" start={4 + i * 3} />)}
      {xs.slice(1).map((x, i) => <Label key={i} x={x - 100} y={440} start={tM + i * 3} size={72} weight={900}>×</Label>)}
      <Tile cx={1100} cy={470} t="n" start={4} t2={undefined} ringAt={tO} mv={[tO + 6, 420, 0]} col={VIO} />
      <Label x={1520} y={560} start={tO + 12} size={56} color={RED}>left out</Label>
      <EqSplit x={1000} y={650} center size={96} parts={[[T`=\;n^2\,?`, tS]]} color={VIO} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'eight'), wf(scene, 3, 'twelve'), wf(scene, 3, 'sixteen'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty four')];
  const tI = wf(scene, 1, 'except'), L2 = at(scene, 2);
  const tMul = wf(scene, 2, 'multiply');
  return (
    <>
      <QCard w={1800} sz={48} m1={wf(scene, 1, 'proper divisors')} m2={wf(scene, 2, 'whose proper')} m3={tMul} />
      <ChoiceRow x={60} y={440} size={56} pulses={pulses} />
      <Win from={wf(scene, 1, 'positive divisors')} to={L2}>
        <Tile cx={760} cy={680} t="1" start={wf(scene, 1, 'positive divisors')} />
        <Tile cx={960} cy={680} t="⋯" start={wf(scene, 1, 'positive divisors', 1)} />
        <Tile cx={1160} cy={680} t="n" start={wf(scene, 1, 'the number itself', 2)} ringAt={tI} col={VIO} />
        <Label x={1160} y={770} start={tI} size={52} color={RED}>left out</Label>
      </Win>
      <EqSplit x={960} y={640} center size={76} parts={[[W('product of proper divisors'), tMul], [T`= n^2`, wf(scene, 2, 'squared')]]} />
    </>
  );
};

// ---------- asked: take 10 ----------
const Asked: SceneComponent = ({ scene }) => {
  const t = [wf(scene, 0, 'one'), wf(scene, 0, 'two'), wf(scene, 0, 'five'), wf(scene, 0, 'ten')] as [number, number, number, number];
  const w = sq(scene, 1, 'one two five ten');
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={430} size={48} />
      <Ten cy={640} t={t} ring={wf(scene, 0, 'proper')} />
      <Label x={cxr(560, 200, 3) + 60} y={715} start={wf(scene, 0, 'proper')} size={52} color={RED}>left out</Label>
      <EqSplit x={420} y={750} size={72} parts={[[T`1 \times 2 \times 5 =`, w[0]], [T`10`, w[3]]]} />
      <Label x={1330} y={750} start={wf(scene, 1, 'not ten')} size={56} color={RED} center={false}>not <Tex tex="10^2" size={62} color={RED} /></Label>
      <Chip x={1500} y={600} start={wf(scene, 1, 'fails')} color={RED} size={56}>10 fails ✗</Chip>
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={520} size={48} />
    <Ten cy={720} t={[-99, -99, -99, -99]} ring={-99} size={100} x0={160} dx={180} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: pair up ----------
const X20 = (i: number) => cxr(360, 240, i);
const D20 = [1, 2, 4, 5, 10, 20];
const SolPairs: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const ty = [wf(scene, 0, 'one'), wf(scene, 0, 'two'), wf(scene, 0, 'four'), wf(scene, 0, 'five'), wf(scene, 0, 'ten'), wf(scene, 0, 'and twenty', 1)];
  const a = sq(scene, 1, 'twenty twenty two ten four five twenty');
  const tTake = wf(scene, 3, 'take away');
  const AY = 575, CY = 640;
  return (
    <>
      <Label x={960} y={165} start={wf(scene, 0, 'six')} end={L1} size={60} color={VIO}>20 has 6 divisors</Label>
      {D20.map((d, i) => <Tile key={d} cx={X20(i)} cy={CY} t={String(d)} start={ty[i]} ringAt={i === 5 ? wf(scene, 3, 'itself') : INF} mv={i === 5 ? [tTake, 230, 0] : undefined} />)}
      <Arc x1={X20(0)} x2={X20(5)} y={AY} H={340} start={wf(scene, 1, 'one')} end={L3} label="1 \times 20 = 20" ls={a[0]} />
      <Arc x1={X20(1)} x2={X20(4)} y={AY} H={225} start={wf(scene, 1, 'two times')} end={L3} label="2 \times 10 = 20" ls={wf(scene, 1, 'two times')} />
      <Arc x1={X20(2)} x2={X20(3)} y={AY} H={110} start={wf(scene, 1, 'four times')} end={L3} label="4 \times 5 = 20" ls={wf(scene, 1, 'four times')} />
      <Chip x={1500} y={735} start={wf(scene, 2, 'three')} end={L3} color={GRN} size={56}>3 pairs</Chip>
      <EqSplit x={960} y={745} center size={72} end={L3} parts={[[T`20 \times 20 \times 20 =`, wf(scene, 2, 'multiply')], [T`20^3`, wf(scene, 2, 'cubed')]]} />
      <EqSplit x={960} y={745} center size={72} parts={[[T`20 \times 20 \times`, L3], [<span key="s" style={{ textDecoration: 'line-through', textDecorationThickness: 6, color: RED }}>20</span>, tTake], [T`= 20^2`, wf(scene, 3, 'squared')]]} />
      <Chip x={1400} y={300} start={wf(scene, 3, 'works')} color={OK} size={60}>20 works ✓</Chip>
    </>
  );
};

// ---------- solution 1: the rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const X3 = (i: number) => cxr(700, 260, i);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={160} y={230} size={76} parts={[[W('without n itself:'), wf(scene, 0, 'without')], [T`n^2`, wf(scene, 0, 'itself')]]} />
        <EqSplit x={160} y={360} size={76} parts={[[W('with n:'), wf(scene, 0, 'so')], [T`n^3`, wf(scene, 0, 'cubed')]]} lastColor={VIO} />
        {[0, 1, 2].map((i) => <Chip key={i} x={160 + i * 400} y={520} start={wf(scene, 1, ['three', 'full', 'pairs'][i])} color={GRN} size={56}>pair = n</Chip>)}
        <Chip x={1380} y={520} start={wf(scene, 1, 'six')} color={VIO} size={60}>6 divisors</Chip>
      </Win>
      <Tile cx={X3(0)} cy={650} t="1" start={wf(scene, 2, 'middle') - 20} />
      <Tile cx={X3(1)} cy={650} t="3" start={wf(scene, 2, 'middle')} col={AMB} ringAt={INF} />
      <Tile cx={X3(2)} cy={650} t="9" start={wf(scene, 2, 'middle') - 20} />
      <Arc x1={X3(0)} x2={X3(2)} y={590} H={130} start={wf(scene, 2, 'partner') + 10} label="1 \times 9 = 9" />
      <Label x={X3(1)} y={725} start={wf(scene, 2, 'no partner')} size={56} color={RED}>no partner</Label>
      <Arc x1={X3(1) - 18} x2={X3(1) + 18} y={590} H={50} start={wf(scene, 2, 'half')} color={AMB} />
      <Label x={1550} y={620} start={wf(scene, 2, 'half')} size={56} color={AMB}>half a pair</Label>
    </>
  );
};

// ---------- solution 1: the hunt ----------
const NX = (k: number) => 120 + (k - 1.5) * 90;
const SolHunt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const primes = [2, 3, 5, 7, 11];
  const tp = sq(scene, 1, 'two three five seven eleven');
  const t3 = sq(scene, 2, 'four nine');
  const t4 = sq(scene, 2, 'six eight ten', 'nine');
  const info: Record<number, [number, string, string]> = {};
  primes.forEach((p, i) => (info[p] = [tp[i] + 6, '2', '#8d9ab3']));
  [4, 9].forEach((p, i) => (info[p] = [t3[i] + 6, '3', AMB]));
  [6, 8, 10].forEach((p, i) => (info[p] = [t4[i] + 6, '4', BLU]));
  const tw = wf(scene, 4, 'twelve');
  const divT = sq(scene, 3, 'one two three four six itself', 'has');
  return (
    <>
      {Array.from({ length: 19 }, (_, i) => i + 2).map((k) => {
        const m = info[k];
        const is12 = k === 12;
        const glow = is12 && f >= wf(scene, 3, 'next');
        const vis = ease(f, 3 + k * 1.2, 8);
        const on = m && f >= m[0];
        const label = is12 && f < tw ? '?' : String(k);
        return (
          <div key={k} style={{ opacity: vis * (k > 12 ? 0.55 : 1) }}>
            <div style={{ position: 'absolute', left: NX(k) - 41, top: 300, width: 82, height: 76, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: is12 && f >= tw ? '#fff' : INK,
              background: is12 && f >= tw ? OK : glow ? 'rgba(123,97,255,0.30)' : on ? '#eef0f6' : '#fff', border: `5px solid ${is12 && f >= tw ? OK : glow ? VIO : on ? m[2] : '#cfd4e2'}`, boxShadow: '0 3px 8px rgba(30,40,80,0.08)' }}>{label}</div>
            {on && <div style={{ position: 'absolute', left: NX(k) - 41, top: 384, width: 82, textAlign: 'center', fontSize: 52, fontWeight: 900, color: m[2], transform: `scale(${Math.min(1.12, pop(f, m[0]))})` }}>{m[1]}</div>}
          </div>
        );
      })}
      <Label x={960} y={200} start={wf(scene, 0, 'hunt')} end={wf(scene, 1, 'two')} size={56} color={VIO}>hunt from the bottom</Label>
      <Label x={960} y={200} start={wf(scene, 1, 'prime')} end={L[2]} size={56} color={C.muted}>prime: just 2 divisors</Label>
      <Label x={960} y={200} start={t3[0]} end={L[3]} size={56} color={C.muted}>number of divisors under each</Label>
      <Win from={L[3]} to={L[5]}>
        {[1, 2, 3, 4, 6].map((d, i) => <Tile key={d} cx={cxr(560, 160, i)} cy={650} t={String(d)} start={divT[i]} size={110} />)}
        <Tile cx={cxr(560, 160, 5)} cy={650} t="?" start={divT[5]} size={110} t2={['12', tw]} col={VIO} />
        <Label x={960} y={770} start={wf(scene, 3, 'six divisors', 1)} size={60} color={VIO}>6 divisors</Label>
      </Win>
      <Badge x={1600} y={620} size={200} value="12" start={tw} />
      <Confetti x={1600} y={620} start={tw} seed={5} />
      <Chip x={1600} y={760} center start={wf(scene, 4, 'choice')} color={OK} size={56}>choice B ✓</Chip>
      <EqSplit x={160} y={640} size={72} parts={[[T`1 \times 2 \times 3 \times 4 \times 6 =`, wf(scene, 5, 'one')], [T`144`, wf(scene, 5, 'hundred')], [T`= 12^2`, wf(scene, 5, 'twelve')]]} />
      <Chime start={end} />
    </>
  );
};
const MID = '#8d9ab3';

// ---------- solution 2: build it from primes ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const pc = [BLU, VIO, AMB, GRN];
  const c = sq(scene, 5, 'two two three twelve', 'once');
  const z = sq(scene, 6, 'three three two eighteen', 'swap');
  const s = sq(scene, 4, 'two fifth thirty', 'smallest');
  return (
    <>
      <Chip x={160} y={330} start={wf(scene, 0, 'six')} end={L[1]} color={VIO} size={64}>6 divisors</Chip>
      {[2, 3, 5].map((p, i) => <Dot key={p} x={1000 + i * 200} y={380} value={String(p)} start={wf(scene, 0, 'primes') + i * 4} end={L[1]} color={pc[i]} size={130} />)}
      <EqSplit x={960} y={170} center size={64} parts={[[W('divisors ='), wf(scene, 1, 'count')], [T`(\text{times it appears} + 1)`, wf(scene, 1, 'times')], [T`\times \cdots`, wf(scene, 1, 'multiply')]]} />
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={160} y={430} size={72} parts={[[T`20 = 2^2 \times 5:`, wf(scene, 1, 'each')], [T`(2+1)`, wf(scene, 1, 'plus')], [T`\times (1+1)`, wf(scene, 1, 'multiply')], [T`= 6`, wf(scene, 1, 'together')]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={960} y={300} center size={68} parts={[[T`4 = 2^2: \; 2 + 1 = 3 \text{ divisors}`, wf(scene, 2, 'plus')]]} />
        {[1, 2, 4].map((d, i) => <Tile key={d} cx={760 + i * 200} cy={500} t={String(d)} start={wf(scene, 2, 'because') + i * 12} size={110} />)}
        {[0, 1, 2].map((e, i) => <EqSplit key={e} x={760 + i * 200} y={575} center size={60} parts={[[`2^${e}`, wf(scene, 2, 'zero') + i * 6]]} />)}
        <Label x={760} y={680} start={wf(scene, 2, 'zero')} size={52} color={VIO}>zero times</Label>
      </Win>
      <Win from={L[3]} to={L[7]}>
        <Chip x={560} y={310} center start={wf(scene, 3, 'six alone')} color={GRN} size={72}>6</Chip>
        <Chip x={1220} y={310} center start={wf(scene, 3, 'three times two')} color={VIO} size={72}>3 × 2</Chip>
      </Win>
      <Win from={L[4]} to={L[7]}>
        <EqSplit x={560} y={450} center size={76} parts={[[T`2^5`, wf(scene, 4, 'to the fifth')], [T`= 32`, s[2]]]} />
        <Dot x={560} y={620} value="32" start={s[2] + 10} color={MID} size={120} />
      </Win>
      <Win from={L[5]} to={L[7]}>
        <EqSplit x={1220} y={450} center size={76} parts={[[T`2`, c[0]], [T`\times 2`, c[1]], [T`\times 3`, c[2]], [T`= 12`, c[3]]]} />
      </Win>
      <Win from={L[6]} to={L[7]}>
        <EqSplit x={1220} y={560} center size={76} parts={[[T`3`, z[0]], [T`\times 3`, z[1]], [T`\times 2`, z[2]], [T`= 18`, z[3]]]} />
        <Dot x={1650} y={500} value="12" start={wf(scene, 6, 'twelve')} color={OK} size={150} />
      </Win>
      <Label x={960} y={500} start={wf(scene, 7, 'too big')} size={68} color={VIO} w={1500}>Too big to list? Build it from primes.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, e: number, col: string) => (
    <Chip x={140} y={200} start={a} end={e} color={col} size={60}>{l} · {v}</Chip>
  );
  const dD = sq(scene, 0, 'one two three six nine', 'really');
  const dA = sq(scene, 1, 'one two four eight', 'keep');
  const dC = sq(scene, 2, 'one two four eight', 'sixteen');
  const row8 = (cy: number, xs: number[], vals: string[], st: number[], ring?: number) => vals.map((v, i) => <Tile key={v} cx={xs[i]} cy={cy} t={v} start={st[i]} size={110} ringAt={ring !== undefined && i === vals.length - 1 ? ring : INF} />);
  const x4 = [560, 760, 960, 1160];
  const eight = [260, 460, 660, 860, 1060, 1260, 1460, 1660];
  const e24 = sq(scene, 3, 'eight four');
  return (
    <>
      <Win from={0} to={L[1]}>
        <Card x={100} y={170} w={1720} h={640} start={0} color={AMB} />
        {hdr('D', '18', wf(scene, 0, 'choice'), L[1], AMB)}
        {row8(440, [560, 760, 960, 1160, 1360], ['1', '2', '3', '6', '9'], dD)}
        <EqSplit x={960} y={590} center size={72} parts={[[T`1 \times 2 \times 3 \times 6 \times 9 =`, wf(scene, 0, 'multiply')], [T`18^2`, wf(scene, 0, 'squared')]]} />
        <Label x={960} y={700} start={wf(scene, 0, 'but twelve')} size={60} color={AMB} w={1500}>it works, but 12 is smaller</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Card x={100} y={170} w={1720} h={640} start={0} />
        {hdr('A', '8', wf(scene, 1, 'choice'), L[2], RED)}
        <Chip x={960} y={310} center start={wf(scene, 1, 'keep')} color={RED} size={56} soft>keeps the 8 itself ✗</Chip>
        {row8(500, x4, ['1', '2', '4', '8'], dA, wf(scene, 1, 'keep'))}
        <EqSplit x={960} y={650} center size={72} parts={[[T`1 \times 2 \times 4 \times 8`, dA[3]], [T`= 8^2`, dA[3] + 22]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Card x={100} y={170} w={1720} h={640} start={0} />
        {hdr('C', '16', wf(scene, 2, 'choice'), L[3], RED)}
        {row8(440, x4, ['1', '2', '4', '8'], dC)}
        <EqSplit x={960} y={560} center size={72} parts={[[T`1 \times 2 \times 4 \times 8 =`, wf(scene, 2, 'multiply')], [T`64`, wf(scene, 2, 'sixty')]]} />
        <EqSplit x={960} y={670} center size={72} color={RED} parts={[[T`\text{not } 16^2`, wf(scene, 2, 'squared')]]} />
      </Win>
      <Win from={L[3]} to={INF}>
        <Card x={100} y={170} w={1720} h={640} start={0} />
        {hdr('E', '24', wf(scene, 3, 'choice'), INF, RED)}
        {[1, 2, 3, 4, 6, 8, 12, 24].map((d, i) => <Tile key={d} cx={eight[i]} cy={610} t={String(d)} start={e24[0] + i * 3} size={100} ringAt={i === 7 ? wf(scene, 3, 'take out') : INF} mv={i === 7 ? [wf(scene, 3, 'take out') + 4, 0, 110] : undefined} />)}
        {[0, 1, 2, 3].map((i) => <Arc key={i} x1={eight[i]} x2={eight[7 - i]} y={550} H={[270, 190, 120, 55][i]} start={wf(scene, 3, 'four pairs', 0, 8 * i)} />)}
        <Chip x={960} y={185} center start={wf(scene, 3, 'pairs')} color={GRN} size={56}>4 pairs</Chip>
        <EqSplit x={960} y={715} center size={76} color={RED} parts={[[T`24^3`, wf(scene, 3, 'cubed')]]} />
        <Dot x={1230} y={745} value="✗" start={wf(scene, 3, 'cubed') + 10} color={RED} size={100} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; x: number; y: number }> = ({ w, sz, x, y }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', fontSize: sz, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
      How many numbers <Tex tex="n" size={sz} /> from 2 to 30 have proper divisors that multiply to <Tex tex="n" size={sz} /> itself?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = sq(scene, 1, 'one two five ten');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={120} y={260} w={1680} sz={60} />
      {[1, 2, 5].map((d, i) => <Tile key={d} cx={cxr(560, 200, i)} cy={620} t={String(d)} start={w[i]} size={110} />)}
      <Tile cx={cxr(560, 200, 3) + 60} cy={620} t="10" start={wf(scene, 1, 'ten')} size={110} ringAt={wf(scene, 1, 'ten')} />
      <EqSplit x={460} y={730} size={76} parts={[[T`1 \times 2 \times 5 =`, w[3]], [T`10`, w[3] + 40]]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={250} w={1240} sz={50} />
    <Tile cx={160} cy={640} t="1" start={-99} size={100} /><Tile cx={340} cy={640} t="2" start={-99} size={100} /><Tile cx={520} cy={640} t="5" start={-99} size={100} />
    <EqSplit x={60} y={750} size={72} parts={[[T`1 \times 2 \times 5 = 10`, -99]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const end = lineEnd(scene, 5);
  const X4 = (i: number) => cxr(700, 180, i);
  const p2 = sq(scene, 2, 'three five seven eleven thirteen', 'two');
  const r2 = [wf(scene, 2, 'six'), wf(scene, 2, 'ten'), wf(scene, 2, 'fourteen'), wf(scene, 2, 'twenty two'), wf(scene, 2, 'twenty six')];
  const p3 = [wf(scene, 3, 'five'), wf(scene, 3, 'seven')];
  const r3 = [wf(scene, 3, 'fifteen'), wf(scene, 3, 'twenty one')];
  const e = [wf(scene, 4, 'five'), ...sq(scene, 4, 'two two', 'five')];
  const fin = [6, 8, 10, 14, 15, 21, 22, 26, 27];
  const tn = wf(scene, 5, 'nine');
  return (
    <>
      <Win from={0} to={L[1]}>
        <EqSplit x={200} y={230} size={72} parts={[[W('proper divisors multiply to'), wf(scene, 0, 'make')], [T`n`, wf(scene, 0, 'n')]]} />
        <EqSplit x={200} y={350} size={72} parts={[[W('all divisors multiply to'), wf(scene, 0, 'all')], [T`n^2`, wf(scene, 0, 'squared')]]} lastColor={VIO} />
        <Chip x={1330} y={230} start={wf(scene, 0, 'two pairs')} color={GRN} size={56}>2 pairs</Chip>
        <Chip x={1330} y={350} start={wf(scene, 0, 'four')} color={VIO} size={56}>4 divisors</Chip>
        {[1, 2, 5, 10].map((d, i) => <Tile key={d} cx={X4(i)} cy={770} t={String(d)} start={wf(scene, 0, 'pairs') + i * 5} size={100} />)}
        <Arc x1={X4(0)} x2={X4(3)} y={715} H={110} start={wf(scene, 0, 'two pairs') + 6} />
        <Arc x1={X4(1)} x2={X4(2)} y={715} H={55} start={wf(scene, 0, 'two pairs') + 12} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Chip x={620} y={300} center start={wf(scene, 1, 'two times two')} color={GRN} size={72}>2 × 2</Chip>
        <Chip x={1300} y={300} center start={wf(scene, 1, 'four alone')} color={VIO} size={72}>4 alone</Chip>
        <EqSplit x={620} y={440} center size={84} parts={[[T`p \times q`, wf(scene, 1, 'primes')]]} />
        <EqSplit x={1300} y={440} center size={84} parts={[[T`p^3`, wf(scene, 1, 'cubed')]]} />
        <Label x={620} y={560} start={wf(scene, 1, 'different')} size={52} color={GRN}>two different primes</Label>
        <Label x={1300} y={560} start={wf(scene, 1, 'one prime')} size={52} color={VIO}>one prime, cubed</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Label x={190} y={280} start={wf(scene, 2, 'two times')} size={72} weight={900}>2 ×</Label>
        {[3, 5, 7, 11, 13].map((p, i) => <Dot key={p} x={cxr(500, 220, i)} y={320} value={String(p)} start={p2[i]} color={pc2(i)} size={130} />)}
        {[6, 10, 14, 22, 26].map((p, i) => <Dot key={p} x={cxr(500, 220, i)} y={560} value={String(p)} start={r2[i]} color={OK} size={130} />)}
        <Label x={190} y={525} start={r2[0]} size={72} weight={900} color={OK}>=</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Label x={190} y={280} start={wf(scene, 3, 'three times')} size={72} weight={900}>3 ×</Label>
        {[5, 7].map((p, i) => <Dot key={p} x={cxr(500, 220, i)} y={320} value={String(p)} start={p3[i]} color={pc2(i)} size={130} />)}
        {[15, 21].map((p, i) => <Dot key={p} x={cxr(500, 220, i)} y={560} value={String(p)} start={r3[i]} color={OK} size={130} />)}
        <EqSplit x={1300} y={440} center size={72} color={MID} parts={[[T`3 \times 11 > 30`, wf(scene, 3, 'over')]]} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <Dot x={560} y={330} value="8" start={wf(scene, 4, 'eight')} color={OK} size={140} />
        <Dot x={1160} y={330} value="27" start={wf(scene, 4, 'twenty seven')} color={OK} size={140} />
        <EqSplit x={560} y={440} center size={64} parts={[[T`2^3`, wf(scene, 4, 'cubes')]]} />
        <EqSplit x={1160} y={440} center size={64} parts={[[T`3^3`, wf(scene, 4, 'twenty seven')]]} />
      </Win>
      <Win from={L[4]} to={INF}>
        <EqSplit x={960} y={650} center size={84} parts={[[W('5 from 2 × p'), e[0]], [W('+ 2 from 3 × p'), e[1]], [W('+ 2 cubes'), e[2]], [W('='), wf(scene, 4, 'makes')], [T`9`, tn]]} lastColor={OK} />
      </Win>
      {fin.map((v, i) => <Dot key={v} x={260 + i * 140} y={440} value={String(v)} start={tn + i * 2} color={OK} size={110} />)}
      <Badge x={1650} y={470} size={220} value="9" start={tn + 4} />
      <Confetti x={1650} y={470} start={tn + 4} seed={9} />
      <Chime start={end} />
    </>
  );
};
const pc2 = (i: number) => [BLU, VIO, AMB, GRN, MID][i % 5];

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <Win from={0} to={L2 + 6}>
      {D20.map((d, i) => <Tile key={d} cx={X20(i)} cy={600} t={String(d)} start={4 + i * 3} />)}
      {[[0, 5, 250], [1, 4, 165], [2, 3, 85]].map(([a, b, H], i) => <Arc key={i} x1={X20(a)} x2={X20(b)} y={535} H={H} start={wf(scene, 0, 'pair', 0, 0, 0) + i * 8} end={L2} />)}
      <Label x={960} y={170} start={wf(scene, 0, 'each pair')} size={64} color={VIO}>each pair = n</Label>
      <EqSplit x={960} y={720} center size={80} parts={[[T`n^3 \div n = n^2`, wf(scene, 1, 'lose')]]} />
    </Win>
  );
};
const RecapAll: SceneComponent = (p) => (
  <>
    <Recap {...p} />
    <SignOff start={at(p.scene, 2, 0.1)} text="See you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': SolPairs,
  'sol1-rule': SolRule,
  'sol1-hunt': SolHunt,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: RecapAll,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): divisor tiles "?" and a red n tile sliding out. No answer, no choices, no arcs.
const TT: React.FC<{ t: string; ring?: boolean }> = ({ t, ring }) => (
  <div style={{ width: 132, height: 132, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `8px solid ${ring ? RED : '#cfd4e2'}`, color: ring ? RED : VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>{t}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Make its', <span key="u" style={{ color: RED }}>square</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <div style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
        <TT t="?" /><TT t="?" /><TT t="?" />
        <div style={{ transform: 'translate(20px, -34px) rotate(8deg)', opacity: 0.9 }}><TT t="n" ring /></div>
      </div>
      <Tex tex={T`\text{product} = n^2\,?`} size={66} />
    </div>
  </ThumbFrame>
);

export type { Scene };
