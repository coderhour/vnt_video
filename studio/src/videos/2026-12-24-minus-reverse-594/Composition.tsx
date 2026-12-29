import React from 'react';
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

export const SLUG = '2026-12-24-minus-reverse-594';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // outer pair
const OK = C.green;
const VIO = C.violet; // inner pair
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const mc = (s: string | number) => T`\textcolor{#8d9ab3}{${s}}`;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number, string?, number?];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t0, s, alt, altAt], i) => {
        const t = alt !== undefined && altAt !== undefined && f >= altAt ? alt : t0;
        return (
        <span key={i} style={{ display: 'inline-block', marginLeft: i > 0 && typeof t === 'string' && t.startsWith('=') ? 8 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
        );
      })}
    </div>
  );
};

/** One KaTeX piece at a fixed x (so a strike or box can sit on it). */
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: boolean }> = ({ x, y, w, h, start, end = INF, color = OK, fill = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 18, background: fill ? 'rgba(33,196,93,0.10)' : 'transparent', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; dimAt?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, dimAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = dimAt < INF ? 1 - (1 - dim) * ease(f, dimAt, 10) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * o }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (dimAt < INF ? 1 - 0.55 * ease(f, dimAt, 10) : 1);
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- the subtraction board (three digit tiles) ----------
const TW = 140, PITCH = 190, ROWP = 170, SUMY = 350, BH = 490, BW = 2 * PITCH + TW;
const TOPC = [GRN, MET, VIO]; // x green, y grey, z violet
type Hl = { c: number; r?: number; s: number; e?: number; color?: string };

const Board: React.FC<{
  cx: number; y: number; sc?: number; start?: number; end?: number; revAt?: number; sumAt?: number; sum?: string;
  q?: boolean; plain?: boolean; lab?: string[]; tiles?: Hl[];
}> = ({ cx, y, sc = 1, start = 0, end = INF, revAt = -999, sumAt = INF, sum = '594', q = false, plain = false, lab = ['x', 'y', 'z'], tiles = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const revP = ease(f, revAt, 26);
  const drop = ease(f, revAt, 12), swap = ease(f, revAt + 10, 16);
  const lineAt = Math.min(sumAt, revAt + 24);
  const tile = (i: number, left: number, top: number, extra: React.CSSProperties) => (
    <div style={{ position: 'absolute', left, top, width: TW, height: TW, borderRadius: 24, background: TOPC[i], display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: q ? `0 0 ${10 + 12 * Math.sin(f / 6 + i)}px ${TOPC[i]}` : '0 4px 12px rgba(30,40,80,0.16)', ...extra }}>
      {q ? <span style={{ color: '#fff', fontSize: 110, fontWeight: 900 }}>?</span> : plain ? null : <span style={{ color: '#fff', fontSize: 96, fontWeight: 900 }}>{lab[i]}</span>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: cx - (BW * sc) / 2, top: y, width: BW, height: BH, transformOrigin: '0 0', transform: `scale(${sc})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {[0, 1, 2].map((i) => <React.Fragment key={'t' + i}>{tile(i, i * PITCH, 0, { opacity: ease(f, start + i * 4, 6), transform: `scale(${Math.min(1, pop(f, start + i * 4))})` })}</React.Fragment>)}
      {f >= revAt - 2 && (
        <>
          <div style={{ position: 'absolute', left: -74, top: ROWP + 4, fontSize: 110, fontWeight: 900, color: C.muted, opacity: revP }}>−</div>
          {[0, 1, 2].map((i) => <React.Fragment key={'r' + i}>{tile(i, i * PITCH + (2 - 2 * i) * PITCH * swap, ROWP * drop, { opacity: Math.min(1, revP * 3) * (revP < 1 ? 0.92 : 1) })}</React.Fragment>)}
        </>
      )}
      {f >= lineAt - 2 && f >= revAt + 12 && (
        <div style={{ position: 'absolute', left: -74, top: ROWP + TW + 8, width: (BW + 74) * ease(f, Math.max(lineAt - 2, revAt + 12), 14), height: 8, borderRadius: 4, background: C.ink }} />
      )}
      {f >= sumAt && [0, 1, 2].map((i) => (
        <div key={'s' + i} style={{ position: 'absolute', left: i * PITCH, top: SUMY, width: TW, height: TW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 124, fontWeight: 900, color: C.ink, opacity: ease(f, sumAt, 8), transform: `scale(${0.8 + 0.2 * ease(f, sumAt, 10)})` }}>{sum[i]}</div>
      ))}
      {tiles.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={'h' + k} style={{ position: 'absolute', left: h.c * PITCH - 8, top: [0, ROWP, SUMY][h.r ?? 0] - 8, width: TW + 16, height: TW + 16, boxSizing: 'border-box', border: `9px solid ${h.color ?? AMB}`, borderRadius: 30, opacity: ease(f, h.s, 8) }} />
      ))}
    </div>
  );
};

// ---------- question card and the answer chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number; note?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0, note = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      For how many {mk(m1, 'three-digit numbers N')} does N minus {mk(m2, 'its reverse')} equal {mk(m3, '594')}?{note ? ' (The reverse of 250 is 52.)' : ''}
    </div>
  );
};
const CHOICES = ['4', '30', '36', '40', '50'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const RIGHT = 3;
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === RIGHT && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            {LET[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- digit tiles and pair cards ----------
const Cell: React.FC<{ x: number; y: number; s: number; t: string; bg?: string; fg?: string; start: number; end?: number; dash?: string; fs?: number }> = ({ x, y, s, t, bg = '#fff', fg = bg === '#fff' ? C.ink : '#fff', start, end = INF, dash, fs }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, background: dash ? '#fff' : bg, border: dash ? `6px dashed ${dash}` : bg === '#fff' ? `5px solid ${C.ink}` : 'none', color: fg, fontSize: fs ?? s * 0.66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: dash ? 'none' : '0 3px 10px rgba(30,40,80,0.14)' }}>{t}</div>
  );
};
/** A pair card: first digit, blank middle, last digit. */
const PCard: React.FC<{ x: number; y: number; a: string; b: string; start: number; end?: number; s?: number; red?: boolean }> = ({ x, y, a, b, start, end = INF, s = 96, red = false }) => (
  <>
    <Cell x={x} y={y} s={s} t={a} bg={red ? RED : GRN} start={start} end={end} />
    <Cell x={x + s + 12} y={y} s={s} t="" dash={red ? RED : MET} start={start} end={end} />
    <Cell x={x + 2 * (s + 12)} y={y} s={s} t={b} bg={red ? RED : VIO} start={start} end={end} />
  </>
);
const PW = (s: number) => 3 * s + 24;
/** Start frames for n chips: first at t0, last at t1, even in between. */
const spread = (n: number, t0: number, t1: number) => Array.from({ length: n }, (_, k) => Math.round(t0 + ((t1 - t0) * k) / Math.max(1, n - 1)));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Board cx={960} y={200} q revAt={wf(scene, 0, 'backwards')} sumAt={wf(scene, 0, 'five hundred')} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 16);
  const pulses = ['four', 'thirty', 'thirty six', 'forty', 'fifty'].map((p) => wf(scene, 4, p));
  return (
    <>
      <Board cx={960 + 690 * k} y={200 - 30 * k} sc={1 - 0.57 * k} start={-100} revAt={-999} sumAt={-1} q={k < 0.5} plain />
      <QCard y={160} w={1400} sz={56} start={14} m1={wf(scene, 1, 'three digit numbers')} m2={wf(scene, 2, 'its reverse')} m3={wf(scene, 2, 'five hundred')} />
      <ChoiceRow x={60} y={470} size={56} pulses={pulses} start={14} />
      <EqSplit x={60} y={650} size={80} parts={[[T`\text{reverse of } 250`, wf(scene, 3, 'reverse')], [T`= 52`, wf(scene, 3, 'fifty two')]]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const orig = wf(scene, 0, 'two hundred fifty');
  const rv = [0, 1, 2].map((i) => wf(scene, 0, 'zero five two', i));
  const drop = wf(scene, 0, 'drops off');
  return (
    <>
      <QCard w={1800} sz={48} y={150} note />
      <ChoiceRow x={60} y={360} size={48} />
      {[['2', GRN], ['5', MET], ['0', VIO]].map(([d, c], i) => <Cell key={'a' + i} x={470 + i * 110} y={520} s={96} t={d} bg={c} start={orig + i * 6} />)}
      <Label x={908} y={504} size={100} color={C.muted} start={wf(scene, 0, 'backwards')}>→</Label>
      {[['0', VIO], ['5', MET], ['2', GRN]].map(([d, c], i) => <Cell key={'b' + i} x={1030 + i * 110} y={520} s={96} t={d} bg={c} start={rv[i]} end={i === 0 ? drop + 20 : INF} />)}
      <Cell x={1030} y={520} s={96} t="0" dash={RED} fg={RED} start={drop + 20} />
      <Strike x={1020} y={565} w={116} start={drop + 20} />
      <Chip x={1030} y={660} start={drop} color={RED} soft size={48}>leading 0 drops off</Chip>
      <Chip x={470} y={660} start={wf(scene, 1, 'allowed')} color={VIO} soft size={52}>N may end in 0</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={160} note />
    <ChoiceRow x={60} y={400} size={48} />
    <Board cx={560} y={550} sc={0.45} start={-100} revAt={-999} sumAt={-1} plain />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: place value ----------
const RXX = 700;
const Place: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const cancel = wf(scene, 3, 'cancels');
  return (
    <>
      <Board cx={340} y={190} sc={0.8} start={wf(scene, 0, 'x')} revAt={wf(scene, 2, 'reverse')} sumAt={INF}
        tiles={[{ c: 1, r: 0, s: cancel, color: AMB }, { c: 1, r: 1, s: cancel, color: AMB }]} />
      <EqSplit x={RXX} y={190} size={60} parts={[[T`N =\ `, wf(scene, 1, 'n is')], [T`100${gc('x')}`, wf(scene, 1, 'one hundred')], [T`+\ 10${mc('y')}`, wf(scene, 1, 'plus ten'), T`\textcolor{#ef4343}{\cancel{+\ 10y}}`, cancel], [T`+\ ${vc('z')}`, wf(scene, 1, 'plus z')]]} />
      <EqSplit x={RXX} y={300} size={60} parts={[[T`\text{reverse} =\ `, wf(scene, 2, 'reverse')], [T`100${vc('z')}`, wf(scene, 2, 'one hundred')], [T`+\ 10${mc('y')}`, wf(scene, 2, 'plus ten'), T`\textcolor{#ef4343}{\cancel{+\ 10y}}`, cancel], [T`+\ ${gc('x')}`, wf(scene, 2, 'plus x')]]} />
      <Chip x={RXX} y={400} start={cancel} color={AMB} soft size={52}>the middle digit cancels</Chip>
      <EqSplit x={RXX} y={510} size={60} parts={[[T`N - \text{reverse} =\ `, wf(scene, 4, 'that leaves')], [T`99${gc('x')}`, wf(scene, 4, 'ninety nine x')], [T`-\ 99${vc('z')}`, wf(scene, 4, 'minus ninety nine z')]]} />
      <EqSplit x={RXX + 130} y={620} size={64} parts={[[T`=\ 99(${gc('x')} - ${vc('z')})`, wf(scene, 4, 'times the difference')]]} />
      <Win from={L(5)}>
        <EqSplit x={RXX} y={730} size={60} parts={[[T`6 \times 99`, wf(scene, 5, 'six ninety')], [T`= 600 - 6`, wf(scene, 5, 'six hundred')], [T`= 594`, wf(scene, 5, 'five hundred')]]} />
        <EqSplit x={1330} y={620} size={64} parts={[[T`${gc('x')} - ${vc('z')}`, wf(scene, 5, 'x minus z')], [T`= 6`, wf(scene, 5, 'z is six', 2)]]} />
        <Box x={1300} y={612} w={440} h={116} start={wf(scene, 5, 'x minus z')} />
      </Win>
    </>
  );
};

// ---------- solution 1: counting ----------
const CX0 = 100, CY0 = 240, CPT = 118;
const Count: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const P: [string, string, string][] = [['9', '3', 'nine and three'], ['8', '2', 'eight and two'], ['7', '1', 'seven and one'], ['6', '0', 'six and zero']];
  const end = lineEnd(scene, 5);
  const got = wf(scene, 5, 'forty');
  const z = wf(scene, 3, 'zero to nine');
  const nine = wf(scene, 3, 'zero to nine', 2);
  return (
    <>
      <Label x={CX0} y={160} center={false} size={52} color={C.muted} start={wf(scene, 0, 'outer digits')}>first · middle · last</Label>
      {P.map(([a, b, ph], k) => <PCard key={k} x={CX0} y={CY0 + k * CPT} a={a} b={b} start={wf(scene, 0, ph)} />)}
      <Chip x={CX0 + PW(96) + 70} y={CY0 + 6} start={wf(scene, 1, 'four pairs')} color={GRN} soft size={52}>4 pairs</Chip>
      <Chip x={CX0} y={CY0 + 4 * CPT + 4} start={wf(scene, 1, 'five or less')} end={L(2)} color={RED} soft size={48}>5 → last below 0 ✗</Chip>
      <Box x={CX0 - 14} y={CY0 + 3 * CPT - 10} w={PW(96) + 28} h={116} start={wf(scene, 2, 'six and zero')} end={L(3)} />
      <Win from={L(2)} to={L(4)}>
        <EqSplit x={760} y={200} size={64} parts={[[T`600`, wf(scene, 2, 'six hundred')], [T`\to 6`, wf(scene, 2, 'reverse is six', 2)]]} />
        <EqSplit x={760} y={310} size={64} parts={[[T`600 - 6`, wf(scene, 2, 'six hundred', 0, 0, 1)], [T`= 594`, wf(scene, 2, 'works')]]} />
        <Chip x={1330} y={316} start={wf(scene, 2, 'works')} color={OK} size={56}>✓</Chip>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Label x={1100} y={420} size={52} color={MET} start={wf(scene, 3, 'middle digit')}>middle digit</Label>
        <SpinTile x={1030} y={495} z={z} nine={nine} />
        <Chip x={1100} y={655} center start={wf(scene, 3, 'ten choices')} color={VIO} size={56}>10 choices</Chip>
      </Win>
      <Eq x={760} y={380} start={wf(scene, 4, 'four times ten')} tex={T`4 \times 10 =`} size={80} />
      <Box x={1144} y={370} w={170} h={120} start={wf(scene, 4, 'four times ten')} end={got} color={MET} />
      <Eq x={1166} y={380} start={got} tex="40" size={80} color={OK} />
      <ChoiceRow x={230} y={730} size={48} start={L(4)} greenAt={end} />
      <Confetti x={960} y={560} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};
/** The middle tile counts 0 to 9 while "zero to nine" is said. */
const SpinTile: React.FC<{ x: number; y: number; z: number; nine: number }> = ({ x, y, z, nine }) => {
  const f = useCurrentFrame();
  const d = Math.max(0, Math.min(9, Math.floor((10 * (f - z)) / Math.max(1, nine - z + 6))));
  return <Cell x={x} y={y} s={140} t={String(d)} bg={MET} start={z - 6} />;
};

// ---------- solution 2: add it back ----------
const AX = 130, AP = 190, AT = 140, RW0 = 250, RW1 = 410, RWS = 590;
const ac = (c: number) => AX + c * AP;
const COLN = ['hundreds', 'tens', 'ones'];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const rv = wf(scene, 0, 'reverse');
  const ones = wf(scene, 1, 'ones column');
  const car = wf(scene, 2, 'carries');
  const tens = wf(scene, 4, 'tens column');
  const hund = wf(scene, 5, 'hundreds column');
  const pl = wf(scene, 0, 'five hundred');
  const mk2 = wf(scene, 0, 'makes n');
  return (
    <>
      {[['z', VIO], ['y', MET], ['x', GRN]].map(([t, c], i) => <Cell key={'r' + i} x={ac(i)} y={RW0} s={AT} t={t} bg={c} start={rv + i * 5} />)}
      <Label x={AX - 88} y={RW1 + 16} center={false} size={110} color={C.muted} start={pl}>+</Label>
      <Cell x={ac(0)} y={RW1} s={AT} t="5" start={pl} />
      <Cell x={ac(1)} y={RW1} s={AT} t="9" start={wf(scene, 0, 'ninety four')} />
      <Cell x={ac(2)} y={RW1} s={AT} t="4" start={wf(scene, 0, 'ninety four', 1)} />
      <Win from={rv}><div style={{ position: 'absolute', left: AX - 88, top: RW1 + AT + 14, width: 2 * AP + AT + 88, height: 8, borderRadius: 4, background: C.ink }} /></Win>
      {[['x', GRN], ['y', MET], ['z', VIO]].map(([t, c], i) => <Cell key={'s' + i} x={ac(i)} y={RWS} s={AT} t={t} bg={c} start={mk2 + i * 5} />)}
      {COLN.map((n, i) => <Label key={n} x={ac(i) + AT / 2} y={770} size={48} color={C.muted} start={rv}>{n}</Label>)}
      <Box x={ac(2) - 20} y={RW0 - 20} w={AT + 40} h={RWS + AT - RW0 + 40} start={ones} end={tens} color={AMB} />
      <Box x={ac(1) - 20} y={RW0 - 20} w={AT + 40} h={RWS + AT - RW0 + 40} start={tens} end={hund} color={AMB} />
      <Box x={ac(0) - 20} y={RW0 - 20} w={AT + 40} h={RWS + AT - RW0 + 40} start={hund} end={wf(scene, 6, 'why the middle')} color={AMB} />
      <Box x={ac(1) - 20} y={RW0 - 20} w={AT + 40} h={RWS + AT - RW0 + 40} start={wf(scene, 6, 'why the middle')} color={AMB} />
      <Chip x={ac(1) + 40} y={148} start={car} end={wf(scene, 4, 'carry one')} color={AMB} size={52}>1</Chip>
      <Chip x={ac(0) + 40} y={148} start={wf(scene, 4, 'carry one')} color={AMB} size={52}>1</Chip>
      <Chip x={1450} y={165} start={wf(scene, 0, 'choice d')} color={OK} size={56}>D 40 ✓</Chip>
      <Win from={0} to={L(4)}>
        <EqSplit x={RXX + 100} y={190} size={60} parts={[[T`${gc('x')} + 4 \text{ ends in } ${vc('z')}`, wf(scene, 1, 'x plus four')]]} />
        <EqSplit x={RXX + 100} y={300} size={60} parts={[[T`${gc('x')} > ${vc('z')}`, wf(scene, 2, 'x is bigger')]]} />
        <Chip x={RXX + 450} y={296} start={car} color={AMB} soft size={52}>carry 1</Chip>
        <EqSplit x={RXX + 100} y={420} size={60} parts={[[T`${gc('x')} + 4 = ${vc('z')} + 10`, wf(scene, 3, 'x plus four')]]} />
        <EqSplit x={RXX + 100} y={530} size={64} parts={[[T`${gc('x')} = ${vc('z')} + 6`, wf(scene, 3, 'x is six')]]} />
        <Box x={RXX + 70} y={522} w={480} h={116} start={wf(scene, 3, 'x is six')} />
      </Win>
      <Win from={L(4)} to={L(6)}>
        <EqSplit x={RXX + 100} y={190} size={60} parts={[[T`${mc('y')} + 9 + 1`, wf(scene, 4, 'y plus nine')], [T`= ${mc('y')} + 10`, wf(scene, 4, 'y plus ten')]]} />
        <Chip x={RXX + 100} y={300} start={wf(scene, 4, 'write y')} color={VIO} soft size={52}>write y · carry 1</Chip>
        <Chip x={RXX + 640} y={300} start={wf(scene, 4, 'works')} color={OK} size={52}>any y ✓</Chip>
        <EqSplit x={RXX + 100} y={430} size={60} parts={[[T`${vc('z')} + 5 + 1`, wf(scene, 5, 'z plus five')], [T`= ${vc('z')} + 6`, wf(scene, 5, 'z plus six')], [T`= ${gc('x')}`, wf(scene, 5, "that's x")]]} />
        <Chip x={RXX + 100} y={540} start={wf(scene, 5, "that's x")} color={OK} size={56}>✓ it all fits</Chip>
      </Win>
      <Win from={L(6)}>
        <EqSplit x={RXX + 100} y={250} size={72} parts={[[T`4 \times 10`, wf(scene, 6, 'four pairs')], [T`= 40`, wf(scene, 6, 'forty')]]} lastColor={OK} />
        <Chip x={RXX + 100} y={400} start={wf(scene, 6, 'why the middle')} color={VIO} soft size={52}>the middle digit is free</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const CW = 880, CH = 300;
const CPOS = [[50, 150], [990, 150], [50, 470], [990, 470]];
const TrapHead: React.FC<{ x: number; y: number; start: number; val: string; strike?: number; dimAt?: number }> = ({ x, y, start, val, strike = INF, dimAt = INF }) => (
  <>
    <Chip x={x + 28} y={y + 24} start={start} color={RED} size={56}>{val}</Chip>
    <Strike x={x + 20} y={y + 58} w={val.length > 3 ? 196 : 166} start={strike} end={dimAt} color={C.ink} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [P1, P2, P3, P4] = CPOS;
  const ta = wf(scene, 0, 'choice a'), tb = wf(scene, 1, 'choice b'), tc = wf(scene, 2, 'choice c'), te = wf(scene, 3, 'choice e');
  return (
    <>
      {/* A 4 */}
      <Card x={P1[0]} y={P1[1]} w={CW} h={CH} start={ta} dimAt={L(1)} dim={0.45} />
      <Win from={ta} dimAt={L(1)}>
        <TrapHead x={P1[0]} y={P1[1]} start={ta} val="A 4" strike={wf(scene, 0, 'forgets')} />
        <Chip x={P1[0] + 28} y={P1[1] + 120} start={wf(scene, 0, 'outer pairs')} color={GRN} soft size={48}>4 outer pairs</Chip>
        <EqSplit x={P1[0] + 28} y={P1[1] + 200} size={60} parts={[[T`4 \times 1`, wf(scene, 0, 'forgets')], [T`= 4`, wf(scene, 0, 'middle digit')]]} />
        <Label x={P1[0] + 300} y={P1[1] + 34} center={false} size={52} color={RED} start={wf(scene, 0, 'forgets')}>no middle digit</Label>
      </Win>
      {/* B 30 */}
      <Card x={P2[0]} y={P2[1]} w={CW} h={CH} start={tb} dimAt={L(2)} dim={0.45} />
      <Win from={tb} dimAt={L(2)}>
        <TrapHead x={P2[0]} y={P2[1]} start={tb} val="B 30" strike={wf(scene, 1, 'that loses')} />
        <EqSplit x={P2[0] + 330} y={P2[1] + 28} size={60} parts={[[T`3 \times 10 = 30`, wf(scene, 1, 'end in zero')]]} />
        <Chip x={P2[0] + 28} y={P2[1] + 114} start={wf(scene, 1, 'end in zero')} color={VIO} soft size={48}>N can't end in 0</Chip>
        <Strike x={P2[0] + 20} y={P2[1] + 150} w={440} start={wf(scene, 1, 'that loses')} color={C.ink} />
        <PCard x={P2[0] + 28} y={P2[1] + 208} a="6" b="0" start={wf(scene, 1, 'that loses')} s={74} red />
        <Label x={P2[0] + 330} y={P2[1] + 205} center={false} size={52} color={RED} start={wf(scene, 1, 'six hundred')}>loses 600, 610, …</Label>
      </Win>
      {/* C 36 */}
      <Card x={P3[0]} y={P3[1]} w={CW} h={CH} start={tc} dimAt={L(3)} dim={0.45} />
      <Win from={tc} dimAt={L(3)}>
        <TrapHead x={P3[0]} y={P3[1]} start={tc} val="C 36" strike={wf(scene, 2, 'but')} />
        <EqSplit x={P3[0] + 330} y={P3[1] + 28} size={60} parts={[[T`4 \times 9 = 36`, wf(scene, 2, 'be zero')]]} />
        <Chip x={P3[0] + 28} y={P3[1] + 114} start={wf(scene, 2, 'middle digit')} color={VIO} soft size={48}>middle can't be 0</Chip>
        <Strike x={P3[0] + 20} y={P3[1] + 150} w={476} start={wf(scene, 2, 'but')} color={C.ink} />
        <EqSplit x={P3[0] + 28} y={P3[1] + 200} size={60} parts={[[T`802`, wf(scene, 2, 'eight hundred two')], [T`{}- 208 = 594`, wf(scene, 2, 'works')]]} />
        <Chip x={P3[0] + 600} y={P3[1] + 198} start={wf(scene, 2, 'works')} color={OK} size={56}>✓</Chip>
      </Win>
      {/* E 50 */}
      <Card x={P4[0]} y={P4[1]} w={CW} h={CH} start={te} />
      <Win from={te}>
        <TrapHead x={P4[0]} y={P4[1]} start={te} val="E 50" strike={wf(scene, 3, 'but')} />
        <Label x={P4[0] + 330} y={P4[1] + 34} center={false} size={52} color={RED} start={wf(scene, 3, 'difference of five')}>gap 5, not 6</Label>
        <Chip x={P4[0] + 28} y={P4[1] + 120} start={wf(scene, 3, 'five pairs')} color={RED} soft size={48}>5 pairs: 9□4 … 5□0</Chip>
        <EqSplit x={P4[0] + 28} y={P4[1] + 200} size={60} parts={[[T`5 \times 10`, wf(scene, 3, 'five pairs')], [T`= 50`, wf(scene, 3, 'five pairs')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const HowMany: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 800, top: 480, opacity: ease(f, start, 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>How many?</div>;
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={520} y={310} sc={0.9} start={0} revAt={wf(scene, 1, 'reverse')} sumAt={wf(scene, 1, 'two hundred')} sum="297" plain />
    <Chip x={800} y={340} start={wf(scene, 0, 'three digit')} color={VIO} soft size={52}>N has 3 digits</Chip>
    <HowMany start={wf(scene, 0, 'how many')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={520} y={310} sc={0.9} start={-100} sumAt={-1} sum="297" plain />
    <Chip x={800} y={340} start={0} color={VIO} soft size={52}>N has 3 digits</Chip>
    <HowMany start={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={650} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 3);
  const got = wf(scene, 3, 'seventy');
  const starts = spread(7, wf(scene, 1, 'zero'), wf(scene, 1, 'six'));
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={290} center size={88} parts={[[T`297`, wf(scene, 0, 'two hundred')], [T`= 3 \times 99`, wf(scene, 0, 'three ninety')]]} />
        <EqSplit x={960} y={470} center size={88} parts={[[T`${gc('x')} - ${vc('z')} = 3`, wf(scene, 0, 'three more')]]} />
        <Box x={560} y={458} w={800} h={150} start={wf(scene, 0, 'three more')} />
      </Win>
      <Win from={L2}>
        {Array.from({ length: 7 }, (_, k) => <PCard key={k} x={100} y={200 + k * 86} a={String(k + 3)} b={String(k)} start={starts[k]} s={76} />)}
        <Chip x={430} y={205} start={wf(scene, 2, 'seven pairs')} color={GRN} soft size={52}>7 pairs</Chip>
        <Chip x={430} y={330} start={wf(scene, 2, 'ten choices')} color={VIO} soft size={52}>10 middle digits</Chip>
        <Chip x={430} y={455} start={wf(scene, 1, 'pass nine')} color={RED} soft size={48}>10 □ 7 ✗</Chip>
        <Eq x={1000} y={380} start={wf(scene, 2, 'so we have')} tex={T`7 \times 10 =`} size={80} />
        <Badge x={1560} y={436} value="70" start={got} />
        <Confetti x={1560} y={436} start={end} seed={9} />
        <Chime start={end} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const cancel = wf(scene, 0, 'cancels');
  return (
    <>
      <Label x={960} y={165} start={0} size={60} weight={900}>Number − its reverse</Label>
      <Board cx={560} y={260} sc={0.8} start={-100} revAt={-999} plain={false}
        tiles={[{ c: 1, r: 0, s: cancel, color: AMB }, { c: 1, r: 1, s: cancel, color: AMB }]} />
      <Chip x={1000} y={330} start={cancel} color={AMB} soft size={52}>the middle digit cancels</Chip>
      <EqSplit x={1000} y={470} size={80} parts={[[T`99(${gc('x')} - ${vc('z')})`, wf(scene, 1, 'ninety nine times')]]} />
      <Chip x={1000} y={600} start={wf(scene, 1, 'outer digits')} color={GRN} soft size={52}>outer digits only</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Try the variant again!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-place': Place,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: three blank digit tiles, a mirror, and the target. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (c: string, k: string | number) => (
    <div key={k} style={{ width: 128, height: 128, borderRadius: 22, background: c, boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }} />
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Flip, Then', <span key="u" style={{ color: RED }}>Subtract?</span>]}>
      <div style={{ position: 'relative', width: 580, height: 600, paddingLeft: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <div style={{ display: 'flex', gap: 16 }}>{TOPC.map((c, i) => tile(c, i))}</div>
        <div style={{ width: 540, height: 8, background: AMB, borderRadius: 4 }} />
        <div style={{ display: 'flex', gap: 16, position: 'relative' }}>
          <span style={{ position: 'absolute', left: -70, top: -14, fontSize: 100, fontWeight: 900, color: C.ink }}>−</span>
          {[...TOPC].reverse().map((c, i) => tile(c, i))}
        </div>
        <div style={{ width: 540, height: 8, background: C.ink, borderRadius: 4 }} />
        <div style={{ fontSize: 120, fontWeight: 900, letterSpacing: 14, color: C.ink, lineHeight: 1 }}>594</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
