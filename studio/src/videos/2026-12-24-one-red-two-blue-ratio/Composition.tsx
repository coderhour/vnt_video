import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-red-two-blue-ratio';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red; // error red: trap cards / crosses / LOSE only
const RM = '#e2574c'; // red marble
const RMD = '#b73a30';
const BM = '#3b82f6'; // blue marble
const BMD = '#1f55c4';
/** Blue marbles carry a white stripe, so red and blue differ by more than colour. */
const STRIPE = 'linear-gradient(115deg, transparent 41%, rgba(255,255,255,0.88) 41%, rgba(255,255,255,0.88) 59%, transparent 59%), ';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, f] of raw) for (const p of w.split('-')) out.push([p, f]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json); `skip` = index of the word inside the phrase. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
/** Frame of the LAST word of a phrase (a fraction shows when its denominator is said). */
const wl = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => wf(s, i, phrase, toks(phrase).length - 1, off, nth);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const fr = (n: string | number, d: string | number) => T`\dfrac{${n}}{${d}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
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

/** Inline text that only appears when its word is spoken (its space is kept). */
const Rv: React.FC<{ at: number; color?: string; children: React.ReactNode }> = ({ at: a, color, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8), color, fontWeight: color ? 900 : undefined }}>{children}</span>;
};

// ---------- marbles, bag, tray ----------
const Marble: React.FC<{ x: number; y: number; r?: number; color: 'r' | 'b' | string; start?: number; end?: number; ghost?: boolean; scale?: number; dy?: number; ring?: string }> = ({
  x, y, r = 40, color, start = -1, end = INF, ghost = false, scale = 1, dy = 0, ring,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const c = color === 'r' ? RM : color === 'b' ? BM : color;
  const d = color === 'r' ? RMD : color === 'b' ? BMD : color;
  const p = start < 0 ? 1 : Math.min(1.1, pop(f, start));
  const o = start < 0 ? 1 : ease(f, start, 5);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r + dy, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${p * scale})`, opacity: o * (1 - ease(f, end - 6, 6)),
      background: ghost ? 'transparent' : `${color === 'b' ? STRIPE : ''}radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 26%), radial-gradient(circle at 50% 50%, ${c} 50%, ${d} 100%)`,
      border: ghost ? `5px dashed ${c}` : ring ? `6px solid ${ring}` : 'none', boxShadow: ghost ? 'none' : '0 3px 8px rgba(30,40,80,0.25)' }} />
  );
};

// ---------- figure: closed bag, "?" tag, ratio strip ----------
type MC = 'r' | 'b';
const BagShape: React.FC<{ cx: number; cy: number; s?: number }> = ({ cx, cy, s = 1 }) => (
  <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${s})`, transformOrigin: '0 0' }}>
    <svg style={{ position: 'absolute', left: -200, top: -260 }} width={400} height={520} viewBox="-200 -260 400 520">
      <path d="M -62 -250 C -50 -205 -195 -160 -190 45 C -186 190 -110 252 0 252 C 110 252 186 190 190 45 C 195 -160 50 -205 62 -250 Z" fill="#ead9b6" stroke="#b79a60" strokeWidth={8} />
      <path d="M -68 -236 Q 0 -200 68 -236" fill="none" stroke="#b79a60" strokeWidth={10} strokeLinecap="round" />
      <path d="M -66 -252 L 66 -252" stroke="#b79a60" strokeWidth={14} strokeLinecap="round" />
    </svg>
  </div>
);
const Strip: React.FC<{ cx: number; cy: number; r: number; cols: MC[] }> = ({ cx, cy, r, cols }) => (
  <>
    {cols.map((c, i) => <Marble key={i} x={cx + (i - (cols.length - 1) / 2) * (2 * r + 14)} y={cy} r={r} color={c} />)}
  </>
);
/** The "?" tag on the closed bag; `swapAt` turns it into the answer tag, `end` fades it. */
const QMark: React.FC<{ cx: number; cy: number; s: number; end?: number; swapAt?: number; swap?: string }> = ({ cx, cy, s, end = INF, swapAt = INF, swap = '' }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const sw = f >= swapAt;
  const sc = sw ? Math.min(1.15, pop(f, swapAt)) : 1 + 0.06 * Math.sin(f / 9);
  return (
    <div style={{ position: 'absolute', left: cx - 160 * s, top: cy - 130 * s, width: 320 * s, textAlign: 'center', fontSize: 200 * s, fontWeight: 900, lineHeight: 1.2, color: sw ? OK : VIO, transform: `scale(${sc})`, opacity: 1 - ease(f, end - 8, 8) }}>
      {sw ? swap : '?'}
    </div>
  );
};
const Fig: React.FC<{ cx?: number; cy?: number; s?: number; cols?: MC[]; qEnd?: number; swapAt?: number; swap?: string }> = ({ cx = 360, cy = 510, s = 1, cols = ['r', 'b', 'b'], qEnd, swapAt, swap }) => (
  <>
    <BagShape cx={cx} cy={cy} s={s} />
    <Strip cx={cx} cy={cy - 335 * s} r={36 * s} cols={cols} />
    <QMark cx={cx} cy={cy} s={s} end={qEnd} swapAt={swapAt} swap={swap} />
  </>
);

// ---------- slots, choices, question card ----------
const SC = 112;
const Slot: React.FC<{ x: number; y: number; start: number; children?: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: SC, height: SC, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: '5px solid #cfd4e2', opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: VIO }}>
      {children}
    </div>
  );
};
const CHV = ['9', '15', '18', '21', '30'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: (number | undefined)[]; greenAt?: number; start?: number; gap?: number }> = ({
  x, y, size = 56, pulses = [], greenAt = INF, start = 0, gap = 22,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHV.map((v, i) => {
        const pv = pulses[i];
        const p = pv === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pv) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 900, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <span>{v}</span>
            {green && <span style={{ fontSize: 56 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const QBox: React.FC<{ x: number; y: number; w: number; sz: number; children: React.ReactNode }> = ({ x, y, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
/** Highlighter sweep with a constant font weight, so the card never re-wraps. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => <Hl on={on}>{children}</Hl>;
/** A marble that glides from (x0,y0) to (x1,y1) over 26 frames from `t`, with a little arc. */
const Fly: React.FC<{ t: number; from: [number, number]; to: [number, number]; r?: number; color: string; end?: number; arc?: number }> = ({ t, from, to, r = 42, color, end, arc = 80 }) => {
  const f = useCurrentFrame();
  const k = ease(f, t, 26);
  return <Marble x={from[0] + (to[0] - from[0]) * k} y={from[1] + (to[1] - from[1]) * k - arc * Math.sin(Math.PI * k)} r={r} color={color} start={t} end={end} />;
};
const GREY = '#9aa3b5';
const grp = (x: number, y: number, start: number, key: number) => (
  <Win key={key} from={start}>
    <div style={{ position: 'absolute', left: x, top: y - 52, width: 250, height: 104, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: '4px solid #cfd4e2' }} />
    <Marble x={x + 55} y={y} r={34} color="r" />
    <Marble x={x + 125} y={y} r={34} color="b" />
    <Marble x={x + 195} y={y} r={34} color="b" />
  </Win>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig />
    <Label x={1280} y={420} start={wf(scene, 0, 'how')} size={110} weight={900} color={VIO}>How many marbles?</Label>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const two = wf(scene, 2, 'two');
  const red = wf(scene, 3, 'red');
  const pulses = [wf(scene, 4, 'nine'), wf(scene, 4, 'fifteen'), wf(scene, 4, 'eighteen'), wf(scene, 4, 'twenty one'), wf(scene, 4, 'thirty')];
  const MX = [790, 890];
  return (
    <>
      <Fig />
      <QBox x={700} y={120} w={1160} sz={48}>
        A bag has red and blue marbles in the ratio {mk(wf(scene, 1, 'one to two'), '1 : 2')}. {mk(two, 'Two marbles are drawn at random without replacement.')} The probability that{' '}
        {mk(wf(scene, 3, 'both'), 'both are red')} is {mk(wl(scene, 3, 'one over ten'), '1/10')}. How many marbles are in the bag?
      </QBox>
      <ChoiceRow x={700} y={475} pulses={pulses} />
      {MX.map((x, i) => (
        <Fly key={i} t={two + i * 8} from={[360, 290]} to={[x, 720]} r={42} color={GREY} end={red} />
      ))}
      {MX.map((x, i) => <Marble key={`r${i}`} x={x} y={720} r={42} color="r" start={red + i * 4} />)}
      <Eq x={1040} y={620} start={wl(scene, 3, 'one over ten')} tex={fr(1, 10)} size={80} />
      <Chip x={1220} y={680} start={wf(scene, 1, 'one to two')} color={VIO} soft size={52}>red : blue = 1 : 2</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const one = wf(scene, 0, 'one');
  const mean = wf(scene, 0, 'means');
  const three = wf(scene, 0, 'three');
  const first = wf(scene, 1, 'first marble');
  const second = wf(scene, 1, 'second');
  return (
    <>
      <Fig />
      <QBox x={700} y={115} w={1160} sz={48}>Red to blue is 1 : 2. Two marbles are drawn without replacement. Both red: 1/10. How many marbles are in the bag?</QBox>
      <ChoiceRow x={700} y={365} />
      {[720, 1000, 1280].map((x, i) => grp(x, 535, [one, mean, three][i], i))}
      <Label x={1125} y={597} start={wf(scene, 0, 'one out')} size={56} weight={900}>
        1 out of every 3 <Rv at={wf(scene, 0, 'is red')} color={RMD}>is red</Rv>
      </Label>
      <Label x={770} y={722} start={first} size={52} weight={900} color={VIO}>1st</Label>
      <Slot x={830} y={697} start={first} />
      <Fly t={first} from={[360, 440]} to={[886, 753]} color="r" />
      <Label x={970} y={719} center={false} start={wf(scene, 1, 'stays')} size={56} weight={900} color={RMD}>stays out</Label>
      <Label x={1340} y={722} start={second} size={52} weight={900} color={VIO}>2nd</Label>
      <Slot x={1410} y={697} start={second} />
    </>
  );
};

const QTXT = 'A bag has red and blue marbles in the ratio 1 : 2. Two marbles are drawn at random without replacement. The probability that both are red is 1/10. How many marbles are in the bag?';
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig cx={230} cy={560} s={0.5} />
    <QBox x={420} y={125} w={940} sz={48}>{QTXT}</QBox>
    <ChoiceRow x={420} y={560} size={52} gap={14} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ---------- solution 1, first part ----------
const Sol1First: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const first = wf(scene, 0, 'first');
  const anyS = wf(scene, 1, 'any');
  const rows = [1, 2, 4];
  return (
    <>
      <Fig />
      <Slot x={760} y={130} start={first}>{<Marble x={51} y={51} r={36} color="r" start={wf(scene, 0, 'red')} />}</Slot>
      <Label x={940} y={150} start={wf(scene, 2, 'times')} size={72} weight={900}>×</Label>
      <Slot x={1060} y={130} start={wf(scene, 2, 'times')}>?</Slot>
      <Eq x={816} y={250} center start={wl(scene, 0, 'one over three')} tex={fr(1, 3)} size={64} />
      <Win from={anyS - 2} to={L(2)}>
        {rows.map((g, ri) => (
          <React.Fragment key={ri}>
            {Array.from({ length: g * 3 }, (_, i) => <Marble key={i} x={790 + 58 * i} y={500 + ri * 140} r={26} color={i % 3 === 0 ? 'r' : 'b'} start={anyS + ri * 12 + Math.floor(i / 3) * 3} />)}
          </React.Fragment>
        ))}
        <Label x={1650} y={470} start={wl(scene, 1, 'one third')} size={52} weight={900}>red share</Label>
        <Eq x={1650} y={540} center start={wl(scene, 1, 'one third')} tex={fr(1, 3)} size={80} />
      </Win>
      <EqSplit x={760} y={442} size={62} parts={[[fr(1, 3), wl(scene, 2, 'one over three')], [T`{}\times {?}`, wf(scene, 2, 'times')], [T`= ${fr(1, 10)}`, wl(scene, 2, 'one over ten')]]} />
      <EqSplit x={760} y={640} size={62} parts={[[T`{?} ={}`, wf(scene, 3, 'so')], [T`3 \times {}`, wf(scene, 3, 'three')], [fr(1, 10), wl(scene, 3, 'one over ten')], [T`= ${fr(3, 10)}`, wf(scene, 3, 'three over ten')]]} />
      <Eq x={1116} y={250} center start={wf(scene, 3, 'three over ten')} tex={fr(3, 10)} size={64} />
    </>
  );
};

// ---------- solution 1, second part ----------
const Sol1Second: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const comes = wf(scene, 0, 'comes');
  const ten = [wf(scene, 0, 'three'), wf(scene, 0, 'every'), wf(scene, 0, 'ten')];
  const green = wf(scene, 4, 'twenty one');
  const open = wf(scene, 5, 'twenty one');
  const reds = wf(scene, 5, 'seven red');
  const out = wf(scene, 6, 'take');
  const PX = (i: number) => 228 + (i % 7) * 44;
  const PY = (i: number) => 450 + Math.floor(i / 7) * 50;
  const box = (x0: number, t: number, k: number) => (
    <Win key={k} from={t} to={k === 2 ? green : L(5)}>
      <div style={{ position: 'absolute', left: x0, top: 150, width: 330, height: 150, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: '4px solid #cfd4e2' }} />
      {Array.from({ length: 10 }, (_, i) => <Marble key={i} x={x0 + 44 + (i % 5) * 60} y={198 + Math.floor(i / 5) * 62} r={24} color={i < 3 ? 'r' : 'b'} />)}
    </Win>
  );
  return (
    <>
      <Fig qEnd={open} swapAt={green} swap="21" />
      {[720, 1070, 1420].map((x0, k) => box(x0, ten[k], k))}
      {/* only two boxes stay at the reveal: 2 x 10 left + 1 out = 21 */}
      <Label x={1810} y={180} end={green} start={ten[2]} size={64} weight={900}>…</Label>
      <Label x={1235} y={320} end={L(5)} start={wf(scene, 0, 'three')} size={56} weight={900}>3 of every 10 left are red</Label>
      <Fly t={comes} from={[360, 290]} to={[640, 330]} r={34} color="r" end={L(5)} />
      <EqSplit x={720} y={410} end={L(5)} size={64} parts={[[W('marbles left could be:'), wf(scene, 1, 'marbles left')], [T`10,`, wf(scene, 1, 'multiple')], [T`20,`, wf(scene, 1, 'multiple') + 10], [T`30,\ \ldots`, wf(scene, 1, 'multiple') + 20]]} />
      <EqSplit x={720} y={500} end={L(5)} size={64} parts={[[W('full bag ='), wf(scene, 2, 'full bag')], [W('1 +'), wf(scene, 2, 'one more')], [W('a multiple of 10'), wf(scene, 2, 'multiple of ten')]]} />
      <ChoiceRow x={720} y={640} start={wf(scene, 3, 'choices')} greenAt={green} />
      <Chime start={lineEnd(scene, 4)} />
      {/* open the bag: all 21 in three rows of 7, one row (one third) red; the first red leaves in line 7 */}
      {Array.from({ length: 21 }, (_, i) => (i === 0 ? (
        <Fly key={i} t={out} from={[PX(i), PY(i)]} to={[640, 330]} r={20} color="r" arc={40} />
      ) : (
        <Marble key={i} x={PX(i)} y={PY(i)} r={20} color={i < 7 ? 'r' : 'b'} start={open + i} />
      )))}
      <Marble x={PX(0)} y={PY(0)} r={20} color="r" start={open} end={out} />
      <Win from={reds} to={out}>
        <div style={{ position: 'absolute', left: 199, top: 424, width: 322, height: 52, boxSizing: 'border-box', border: `5px solid ${RMD}`, borderRadius: 26 }} />
      </Win>
      <Win from={wl(scene, 5, 'twenty one') - 2} to={L(6)}>
        <EqSplit x={1000} y={200} size={100} parts={[[fr(21, 3), wl(scene, 5, 'twenty one')], [T`= 7`, wf(scene, 5, 'is seven', 1)]]} />
      </Win>
      <EqSplit x={1000} y={200} size={100} parts={[[fr(6, 20), wl(scene, 6, 'six of the twenty')], [T`= ${fr(3, 10)}`, wl(scene, 6, 'three over ten')]]} />
      <Label x={1660} y={275} start={wf(scene, 6, 'it works')} size={80} weight={900} color={OK}>It works!</Label>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const sh = -425 * ease(f, L(5), 16);
  return (
    <>
      <Fig swapAt={wl(scene, 6, 'twenty one')} swap="21" />
      <Win from={0} to={wf(scene, 0, 'call')}><ChoiceRow x={720} y={400} /></Win>
      <Win from={0} to={L(5)}>
        <Marble x={800} y={140} r={28} color="r" start={wf(scene, 0, 'red marbles')} />
        <Eq x={860} y={95} start={wl(scene, 0, 'x')} tex={T`\text{red} = x`} size={60} />
        <Marble x={800} y={220} r={28} color="b" start={wf(scene, 1, 'blue')} />
        <Eq x={860} y={175} start={wl(scene, 1, 'two x')} tex={T`\text{blue} = 2x`} size={60} />
        <Eq x={860} y={255} start={wl(scene, 1, 'three x')} tex={T`\text{all} = 3x`} size={60} />
        <Eq x={760} y={366} start={wf(scene, 2, 'out of')} tex={fr('x-1', '3x-1')} size={72} />
        <Eq x={1060} y={366} start={wl(scene, 3, 'three over ten')} tex={T`= ${fr(3, 10)}`} size={72} />
      </Win>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${sh}px)` }}>
        <EqSplit x={760} y={590} size={68} parts={[[T`10(x-1)`, wl(scene, 3, 'the reds left')], [T`= 3(3x-1)`, wl(scene, 3, 'all the marbles left')]]} />
        <EqSplit x={760} y={680} size={68} parts={[[T`10x - 10`, wl(scene, 4, 'ten x minus ten')], [T`= 9x - 3`, wl(scene, 4, 'nine x minus three')]]} />
      </div>
      <Eq x={760} y={350} start={wl(scene, 5, 'nine x')} tex={T`x - 10 = -3`} size={68} />
      <Eq x={760} y={450} start={wf(scene, 5, 'equals seven', 1)} tex={T`x = 7`} size={96} color={GRN} />
      <Eq x={760} y={590} start={wl(scene, 6, 'twenty one')} tex={T`3 \times 7 = 21`} size={80} />
      <Chime start={lineEnd(scene, 6)} />
      <Chip x={760} y={725} start={wf(scene, 7, 'no other')} color={VIO} soft size={52}>no other bag works</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ y: number; k: number; chipAt: number; strikeAt: number; children: React.ReactNode }> = ({ y, k, chipAt, strikeAt, children }) => (
  <>
    <Chip x={720} y={y + 35} start={chipAt} color={VIO} soft size={52}>{'ABCDE'[k]} {CHV[k]}</Chip>
    <Strike x={716} y={y + 35 + 40} w={190} start={strikeAt} />
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const e = wf(scene, 4, 'both');
  return (
    <>
      <Fig />
      <Win from={0} to={at(scene, 4)}>
        <TrapRow y={105} k={0} chipAt={wf(scene, 0, 'choice a')} strikeAt={wl(scene, 0, 'one over twelve') + 6}>
          <EqSplit x={960} y={105} size={56} parts={[[fr(3, 9), wl(scene, 0, 'three over nine')], [T`{}\times ${fr(2, 8)}`, wl(scene, 0, 'two over eight')], [T`= ${fr(1, 12)}`, wl(scene, 0, 'one over twelve')], [T`\ne ${fr(1, 10)}`, wl(scene, 0, 'one over twelve') + 6]]} />
        </TrapRow>
        <TrapRow y={280} k={1} chipAt={wf(scene, 1, 'choice b')} strikeAt={wf(scene, 1, 'no')}>
          <EqSplit x={960} y={280} size={56} parts={[[fr(5, 15), wl(scene, 1, 'five over fifteen')], [T`{}\times ${fr(4, 14)}`, wl(scene, 1, 'four over fourteen')], [T`= ${fr(2, 21)}`, wl(scene, 1, 'two over twenty one')], [T`\ne ${fr(1, 10)}`, wf(scene, 1, 'no')]]} />
        </TrapRow>
        <TrapRow y={455} k={2} chipAt={wf(scene, 2, 'choice c')} strikeAt={wl(scene, 2, 'first draw') - 20}>
          <Eq x={960} y={492} start={wf(scene, 2, 'six reds')} tex={T`3 \times 6 = 18`} size={56} />
          <Chip x={1330} y={490} start={wf(scene, 2, 'left')} color={RMD} soft size={52}>6 = what's left</Chip>
        </TrapRow>
      </Win>
      <TrapRow y={630} k={4} chipAt={wf(scene, 3, 'choice e')} strikeAt={wf(scene, 3, 'trap') + 6}>
        <EqSplit x={960} y={630} size={56} parts={[[fr(1, 3), wl(scene, 3, 'one over three')], [T`{}\times ${fr(1, 10)}`, wl(scene, 3, 'one over ten')], [T`= ${fr(1, 30)}`, wl(scene, 3, 'one over thirty')]]} />
      </TrapRow>
      <Slot x={720} y={130} start={e}><Marble x={51} y={51} r={36} color="r" start={e} /></Slot>
      <Slot x={850} y={130} start={e}><Marble x={51} y={51} r={36} color="r" start={e} /></Slot>
      <Win from={e} to={INF}>
        <div style={{ position: 'absolute', left: 720, top: 255, width: 242, height: 28, boxSizing: 'border-box', borderLeft: `8px solid ${GRN}`, borderRight: `8px solid ${GRN}`, borderBottom: `8px solid ${GRN}`, borderRadius: '0 0 16px 16px' }} />
      </Win>
      <Eq x={1010} y={112} start={wl(scene, 4, 'one over ten')} tex={fr(1, 10)} size={72} />
      <Label x={1130} y={165} center={false} start={wf(scene, 4, 'both draws')} size={56} weight={900} color={GRN}>for both draws together</Label>
    </>
  );
};

// ---------- variant ----------
const VCOLS: MC[] = ['r', 'b', 'b', 'b'];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig cols={VCOLS} />
    <QBox x={700} y={130} w={1160} sz={48}>
      A new bag has red and blue marbles in the ratio {mk(wf(scene, 0, 'one to three'), '1 : 3')}. Two marbles are drawn without replacement. The chance that both are red is {mk(wl(scene, 1, 'one over twenty'), '1/20')}. How many marbles are in the bag?
    </QBox>
    <Eq x={1270} y={490} center start={wl(scene, 1, 'one over twenty')} tex={fr(1, 20)} size={90} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig cx={230} cy={560} s={0.5} cols={VCOLS} />
    <QBox x={420} y={140} w={940} sz={48}>A new bag has red and blue marbles in the ratio 1 : 3. Two marbles are drawn without replacement. The chance that both are red is 1/20. How many marbles are in the bag?</QBox>
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const first = wf(scene, 0, 'first');
  return (
    <>
      <Fig cols={VCOLS} swapAt={wf(scene, 4, 'sixteen')} swap="16" />
      <Win from={0} to={L(2)}>
        <Slot x={760} y={130} start={first}><Marble x={51} y={51} r={36} color="r" start={first + 4} /></Slot>
        <Label x={940} y={150} start={wf(scene, 1, 'times')} size={72} weight={900}>×</Label>
        <Slot x={1060} y={130} start={wf(scene, 1, 'times')}>?</Slot>
        <Eq x={816} y={250} center start={wl(scene, 0, 'one over four')} tex={fr(1, 4)} size={60} />
        <EqSplit x={760} y={450} size={60} parts={[[fr(1, 4), wl(scene, 1, 'one over four')], [T`{}\times ${fr(1, 5)}`, wl(scene, 1, 'one over five')], [T`= ${fr(1, 20)}`, wl(scene, 1, 'one over twenty')]]} />
        <Eq x={1116} y={250} center start={wf(scene, 1, 'one fifth')} tex={fr(1, 5)} size={60} />
      </Win>
      <EqSplit x={760} y={110} size={60} parts={[[T`\text{red} = x`, wl(scene, 2, 'x')], [T`\quad \text{bag} = 4x`, wl(scene, 2, 'four x')]]} />
      <EqSplit x={760} y={200} size={64} parts={[[T`5(x-1)`, wl(scene, 2, 'the reds left')], [T`= 4x - 1`, wl(scene, 2, 'all the marbles left')]]} />
      <EqSplit x={760} y={290} size={64} parts={[[T`5x - 5`, wl(scene, 3, 'five x minus five')], [T`= 4x - 1`, wl(scene, 3, 'four x minus one')]]} />
      <Eq x={760} y={400} start={wl(scene, 3, 'x is four')} tex={T`x = 4`} size={88} />
      <EqSplit x={760} y={520} size={88} parts={[[T`4 \times 4`, wl(scene, 3, 'four times four')], [T`= 16`, wf(scene, 4, 'sixteen')]]} lastColor={OK} />
      <Eq x={760} y={650} start={wf(scene, 4, 'marbles')} tex={T`\text{check: } ${fr(4, 16)} \times ${fr(3, 15)} = ${fr(1, 20)}`} size={56} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Win from={0} to={wf(scene, 2, 'good') + 8}>
      <Fig qEnd={INF} />
      <Label x={1190} y={150} start={wf(scene, 0, 'ratio')} size={64} weight={900} color={VIO}>ratio → 1st chance</Label>
      <Slot x={760} y={260} start={wf(scene, 0, 'first')}><Marble x={51} y={51} r={36} color="r" start={wf(scene, 0, 'first')} /></Slot>
      <Eq x={940} y={265} start={wl(scene, 0, 'any size')} tex={fr(1, 3)} size={80} />
      <Label x={1190} y={520} start={wf(scene, 1, 'second')} size={64} weight={900} color={VIO}>2nd draw → bag size</Label>
      <Slot x={760} y={640} start={wf(scene, 1, 'second')}>?</Slot>
      <Label x={930} y={660} center={false} start={wf(scene, 1, 'one marble')} size={56} weight={900} color={RMD}>one marble gone</Label>
    </Win>
    <SignOff start={wf(scene, 2, 'good')} text="Good luck!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': Sol1First,
  'sol1-second': Sol1Second,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): closed bag with "?", two red marbles, 1/10. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Guess the', <span key="u" style={{ color: VIO }}>Marbles</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <BagShape cx={170} cy={310} s={0.75} />
      <QMark cx={170} cy={310} s={0.75} />
      <Marble x={430} y={120} r={52} color="r" />
      <Marble x={540} y={120} r={52} color="r" />
      <div style={{ position: 'absolute', left: 403, top: 200 }}><Tex tex={fr(1, 10)} size={110} /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
