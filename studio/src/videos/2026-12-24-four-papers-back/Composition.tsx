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

export const SLUG = '2026-12-24-four-papers-back';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
const HA = '#d8f7ea'; // loop A halo
const HB = '#e9e4ff'; // loop B halo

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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: w && center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Straight two-way arrow between two points. */
const Link: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; end?: number }> = ({ x1, x2, y, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <polygon points={`${x1},${y} ${x1 + 30},${y - 18} ${x1 + 30},${y + 18}`} fill={color} />
      {p > 0.95 ? <polygon points={`${x2},${y} ${x2 - 30},${y - 18} ${x2 - 30},${y + 18}`} fill={color} /> : null}
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const XIcon: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s} height={s} viewBox="0 0 56 56" style={{ display: 'block' }}>
    <path d="M10 10 L46 46 M46 10 L10 46" stroke={RED} strokeWidth={9} strokeLinecap="round" />
  </svg>
);
const CheckIcon: React.FC<{ s?: number; color?: string }> = ({ s = 56, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 56 56" style={{ display: 'block' }}>
    <path d="M8 30 L22 44 L48 12" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);
/** A red cross placed on the stage, centred on (x, y). */
const XMark: React.FC<{ x: number; y: number; start: number; end?: number; s?: number }> = ({ x, y, start, end = INF, s = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}><XIcon s={s} /></div>;
};

/** Empty answer box that fills with the value (success green) at `fillAt`. */
const AnsBox: React.FC<{ fillAt: number; text: string; w?: number; h?: number }> = ({ fillAt, text, w = 230, h = 110 }) => {
  const f = useCurrentFrame();
  const on = f >= fillAt;
  const p = on ? Math.min(1.12, pop(f, fillAt)) : 1;
  return (
    <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? OK : '#fff', border: on ? `6px solid ${OK}` : '6px dashed #b7bdce',
      color: '#fff', fontSize: 84, fontWeight: 900, transform: `scale(${p})`, boxShadow: on ? '0 10px 30px rgba(33,196,93,0.35)' : 'none' }}>
      {on ? text : ''}
    </div>
  );
};

const NUMS = [9, 12, 14, 16, 18];
const LET = ['A', 'B', 'C', 'D', 'E'];

// ---------- question card and the five choices ----------
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; start?: number; end?: number; bad?: Record<number, number>; green?: [number, number] }> = ({
  x, y, pulses = [], start = 0, end = INF, bad = {}, green,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {NUMS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isG = !!green && green[0] === i && f >= green[1];
        const isB = bad[i] !== undefined && f >= bad[i];
        const gp = isG ? Math.min(1.12, pop(f, green![1])) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: isG ? OK : isB ? '#fde3e3' : C.card, color: isG ? '#fff' : C.ink,
            border: `5px solid ${isG ? OK : isB ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: isG ? '#fff' : isB ? RED : VIO, fontWeight: 900 }}>{LET[i]}</span>
            <span style={{ color: isG ? '#fff' : isB ? RED : C.ink }}>{v}</span>
            {isG ? <CheckIcon s={44} color="#fff" /> : null}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

// ---------- students, papers, arrows ----------
const NAMES = ['Ivy', 'Jon', 'Kai', 'Lea'];
const COL = [GRN, VIO, '#3b82f6', '#ec4899'];
const COL5 = [GRN, VIO, '#3b82f6', '#14b8a6', '#a16207'];
const FD = '#c9cfdd';
const SX4 = [420, 780, 1140, 1500];
const A = at;

const Person: React.FC<{ x: number; y: number; color: string; r?: number; start?: number; end?: number }> = ({ x, y, color, r = 52, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, opacity: 1 - ease(f, end - 7, 7), transform: `scale(${pop(f, start)})` }} width={2 * r} height={2 * r} viewBox="0 0 100 100">
      <circle cx={50} cy={50} r={48} fill={color} />
      <circle cx={50} cy={38} r={15} fill="#fff" />
      <path d="M22 78 C26 58 74 58 78 78 C68 90 32 90 22 78 Z" fill="#fff" />
    </svg>
  );
};

const Stu: React.FC<{ x: number; y: number; color: string; name: string; start?: number; end?: number; r?: number }> = ({ x, y, color, name, start = 0, end = INF, r = 52 }) => (
  <>
    <Person x={x} y={y} color={color} r={r} start={start} end={end} />
    <Label x={x} y={y + r + 8} start={start} end={end} size={50} color={color === FD ? C.ink : color}>{name}</Label>
  </>
);

const LuckyRing: React.FC<{ x: number; y: number; start: number; end?: number; r?: number }> = ({ x, y, start, end = INF, r = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - r - 14, top: y - r - 14, width: 2 * r + 28, height: 2 * r + 28, boxSizing: 'border-box', borderRadius: '50%', border: `9px solid ${AMB}`, boxShadow: `0 0 24px ${AMB}88`, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** A paper centred on (x, y): owner colour + name, or face down. Can slide to `to`. */
const Paper: React.FC<{ x: number; y: number; owner: number | null; start: number; end?: number; w?: number; h?: number; fs?: number; label?: string; color?: string; to?: { x: number; y: number; t0: number; dur?: number }; glow?: boolean }> = ({
  x, y, owner, start, end = INF, w = 220, h = 84, fs = 46, label, color, to, glow = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = to ? ease(f, to.t0, to.dur ?? 20) : 0;
  const px = to ? x + (to.x - x) * k : x, py = to ? y + (to.y - y) * k : y;
  const bg = color ?? (owner === null ? FD : COL[owner]);
  const txt = label ?? (owner === null ? '?' : `${NAMES[owner]}'s`);
  return (
    <div style={{ position: 'absolute', left: px - w / 2, top: py - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 14, background: bg, border: '4px solid #fff', boxShadow: glow ? `0 0 30px 6px ${bg}` : '0 4px 14px rgba(30,40,80,0.18)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {txt}
    </div>
  );
};

const Slot: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; h?: number }> = ({ x, y, start, end = INF, w = 250, h = 104 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, border: '5px dashed #b7bdce', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

/** Curved arrow from x1 to x2 over (up) or under (down) the row at height y. */
const Arc: React.FC<{ x1: number; x2: number; y: number; up?: boolean; color: string; start: number; end?: number; dur?: number; op?: number }> = ({ x1, x2, y, up = true, color, start, end = INF, dur = 16, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = 50 + Math.abs(x2 - x1) * 0.2, d = up ? -1 : 1, p = ease(f, start, dur);
  const hy = up ? -1 : 1;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: op * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <path d={`M${x1} ${y} C${x1} ${y + d * h} ${x2} ${y + d * h} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      {p > 0.93 ? <polygon points={`${x2},${y + (up ? 6 : -6)} ${x2 - 20},${y - hy * 32} ${x2 + 20},${y - hy * 32}`} fill={color} /> : null}
    </svg>
  );
};

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const QCard: React.FC<{ x?: number; y?: number; w: number; d?: number; m1?: number; m3?: number }> = ({ x = 60, y = 130, w, d = 0, m1 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, d, 8) }}>
      {mk(m1, 'Four students each hand in a paper')}. The teacher hands the four papers back, one to each student, so that {mk(m3, 'nobody gets their own paper')}. In how many ways can this be done?
    </div>
  );
};

const Head: React.FC<{ xs: number[]; y: number; start: number; end?: number }> = ({ xs, y, start, end = INF }) => (
  <>
    {xs.map((x, i) => (
      <Chip key={i} x={x} y={y - 40} center start={start + i * 3} end={end} color={COL[i]} size={50}>{NAMES[i]}</Chip>
    ))}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = () => (
  <>
    {SX4.map((x, i) => (
      <React.Fragment key={i}>
        <Stu x={x} y={560} color={COL[i]} name={NAMES[i]} start={4 + i * 4} />
        <Paper x={960} y={250} owner={null} start={4 + i * 3} w={160} h={84} to={{ x, y: 400, t0: 28 + i * 12, dur: 24 }} />
      </React.Fragment>
    ))}
    <Chip x={960} y={140} center start={60} color={RED} soft size={56}>nobody gets their own!</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const p = [0.1, 0.28, 0.45, 0.62, 0.8].map((t) => A(scene, 3, t));
  return (
    <>
      <QCard w={1800} d={10} m1={A(scene, 1, 0.45)} m3={A(scene, 2, 0.55)} />
      <ChoiceRow x={460} y={410} pulses={p} start={A(scene, 1, 0.5)} />
      {SX4.map((x, i) => (
        <React.Fragment key={i}>
          <Stu x={x} y={680} color={COL[i]} name={NAMES[i]} start={A(scene, 1, 0.55) + i * 3} />
          <Paper x={x} y={570} owner={null} start={A(scene, 1, 0.55) + i * 3} w={150} h={70} />
        </React.Fragment>
      ))}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = A(scene, 1);
  return (
    <>
      {SX4.map((x, i) => (
        <React.Fragment key={i}>
          <Stu x={x} y={470} color={COL[i]} name={NAMES[i]} start={A(scene, 0, 0.1 + 0.1 * i)} />
          <Paper x={x} y={340} owner={null} start={A(scene, 0, 0.5) + i * 4} w={150} h={70} />
        </React.Fragment>
      ))}
      <Chip x={960} y={170} center start={A(scene, 0, 0.62)} color={VIO} soft size={56}>1 paper each</Chip>
      <LuckyRing x={SX4[0]} y={470} start={A(scene, 1, 0.25)} />
      <XMark x={SX4[0]} y={470} start={A(scene, 1, 0.45)} s={110} />
      <Label x={960} y={610} start={A(scene, 1, 0.25)} size={52} color={C.ink}>lucky = holds their own paper</Label>
      <Chip x={960} y={700} center start={A(scene, 1, 0.6)} color={RED} size={60}>0 lucky students allowed</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={140} w={1040} />
    <ChoiceRow x={40} y={700} />
    {[0, 1, 2, 3].map((i) => <Paper key={i} x={1250 + (i % 2) * 250} y={170 + Math.floor(i / 2) * 100} owner={null} start={0} w={200} h={84} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const XS = [520, 800, 1080, 1360];
const Sol1Ivy: SceneComponent = ({ scene }) => {
  const L2 = A(scene, 1);
  const mv = A(scene, 1, 0.05);
  return (
    <>
      <Head xs={XS} y={190} start={4} />
      <Label x={60} y={285} start={8} size={48} color={MET} center={false}>gets:</Label>
      {XS.map((x, i) => <Slot key={i} x={x} y={300} start={10 + i * 3} />)}
      {/* L1: Ivy's own paper is out, three options */}
      <Paper x={XS[0]} y={300} owner={0} start={A(scene, 0, 0.22)} end={mv} />
      <XMark x={XS[0]} y={300} start={A(scene, 0, 0.4)} end={mv} s={90} />
      <Label x={60} y={480} start={A(scene, 0, 0.55)} end={mv} size={48} center={false}>Ivy gets one of:</Label>
      <Paper x={XS[1]} y={520} owner={1} start={A(scene, 0, 0.6)} to={{ x: XS[0], y: 300, t0: mv, dur: 18 }} />
      <Paper x={XS[2]} y={520} owner={2} start={A(scene, 0, 0.72)} end={mv} />
      <Paper x={XS[3]} y={520} owner={3} start={A(scene, 0, 0.84)} end={mv} />
      {/* L2: Jon's choices */}
      <Label x={60} y={480} start={A(scene, 1, 0.5)} size={48} center={false} w={420}>Jon gets one of:</Label>
      <Paper x={XS[1]} y={440} owner={0} start={A(scene, 1, 0.55)} />
      <Paper x={XS[1]} y={540} owner={2} start={A(scene, 1, 0.68)} />
      <Paper x={XS[1]} y={640} owner={3} start={A(scene, 1, 0.8)} />
    </>
  );
};

const D3 = [[1, 0, 3, 2], [1, 2, 3, 0], [1, 3, 0, 2]]; // p[student] = whose paper; Ivy gets Jon's
const RY = [300, 430, 560];
const Sol1Cases: SceneComponent = ({ scene }) => {
  const cell = (r: number, c: number) => {
    const ln = r;
    const t = c === 0 ? 0.04 : c === 1 ? 0.2 : r === 1 ? (c === 3 ? 0.5 : 0.7) : c === 2 ? 0.5 : 0.65;
    return <Paper key={`${r}${c}`} x={XS[c]} y={RY[r]} owner={D3[r][c]} start={A(scene, ln, t)} />;
  };
  return (
    <>
      <Head xs={XS} y={190} start={0} />
      <Label x={60} y={265} start={0} size={48} color={MET} center={false}>gets:</Label>
      {D3.flatMap((_, r) => [0, 1, 2, 3].map((c) => cell(r, c)))}
      <Chip x={1560} y={RY[1] - 40} start={A(scene, 3, 0.55)} color={GRN} size={64}>3 ways</Chip>
      <Label x={960} y={700} start={A(scene, 3, 0.2)} size={52} color={MET}>when Ivy gets Jon's</Label>
    </>
  );
};

const mapRow = (p: number[], a: number, b: number) => {
  const s = (x: number) => (x === a ? b : x === b ? a : x);
  return [0, 1, 2, 3].map((i) => s(p[s(i)]));
};
const BLOCKS = [
  { x0: 130, rows: D3, label: "Ivy gets Jon's", color: VIO },
  { x0: 700, rows: D3.map((p) => mapRow(p, 1, 2)), label: "Ivy gets Kai's", color: COL[2] },
  { x0: 1270, rows: D3.map((p) => mapRow(p, 1, 3)), label: "Ivy gets Lea's", color: COL[3] },
];
const Block: React.FC<{ x0: number; rows: number[][]; label: string; color: string; start: number }> = ({ x0, rows, label, color, start }) => (
  <>
    <Chip x={x0 + 240} y={185} center start={start} color={color} size={48}>{label}</Chip>
    {NAMES.map((n, c) => <Label key={n} x={x0 + 60 + c * 120} y={265} start={start + 4} size={48} color={COL[c]}>{n}</Label>)}
    {rows.map((p, r) => p.map((o, c) => <Paper key={`${r}${c}`} x={x0 + 60 + c * 120} y={360 + r * 72} owner={o} start={start + 8 + r * 4 + c} w={112} h={64} fs={48} label={NAMES[o]} />))}
  </>
);

const Sol1Total: SceneComponent = ({ scene }) => {
  const rev = A(scene, 2, 0.05);
  return (
    <>
      <Block {...BLOCKS[0]} start={0} />
      <Block {...BLOCKS[1]} start={A(scene, 0, 0.5)} />
      <Block {...BLOCKS[2]} start={A(scene, 1, 0.1)} />
      <Label x={960} y={105} start={A(scene, 0, 0.3)} end={A(scene, 1, 0)} size={48} color={MET}>switch the names Jon and Kai</Label>
      <Label x={960} y={105} start={A(scene, 1, 0.1)} size={48} color={MET}>switch the names Jon and Lea</Label>
      <EqSplit x={960} y={575} center size={80} parts={[['3', A(scene, 1, 0.45)], [T`{}\times 3`, A(scene, 1, 0.7)], ['=', A(scene, 1, 0.85)], [<AnsBox key="b" fillAt={rev} text="9" w={160} h={96} />, A(scene, 1, 0.85)]]} />
      <Label x={960} y={680} start={A(scene, 1, 0.5)} size={48} color={MET}>3 choices for Ivy, 3 ways each</Label>
      <ChoiceRow x={460} y={745} green={[0, rev]} />
      <Confetti x={960} y={470} start={rev} seed={3} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2All: SceneComponent = ({ scene }) => {
  const sl = [4, 3, 2, 1];
  return (
    <>
      <Card x={400} y={160} w={1120} h={190} start={A(scene, 0, 0.3)} color={VIO} />
      <Label x={960} y={205} start={A(scene, 0, 0.35)} end={A(scene, 1, 0.82)} size={64} color={VIO}>all the ways</Label>
      <Chip x={960} y={375} center start={A(scene, 0, 0.7)} color={RED} soft size={52}>then take out the bad ones</Chip>
      <Head xs={XS} y={550} start={A(scene, 1, 0.02)} />
      {sl.map((n, i) => (
        <React.Fragment key={i}>
          <Slot x={XS[i]} y={680} start={A(scene, 1, 0.08 + 0.17 * i)} w={170} h={110} />
          <Label x={XS[i]} y={635} start={A(scene, 1, 0.1 + 0.17 * i)} size={80} color={COL[i]}>{n}</Label>
        </React.Fragment>
      ))}
      <Eq x={960} y={185} center start={A(scene, 1, 0.82)} tex={T`4 \times 3 \times 2 \times 1 = 24`} size={84} color={VIO} />
    </>
  );
};

const LuckyTable: React.FC<{ start: number; rows: { k: number; tex: string; at: number; color?: string; pre?: string; at2?: number }[] }> = ({ start, rows }) => (
  <>
    <Label x={70} y={130} start={start} size={48} color={MET} center={false}>lucky</Label>
    <Label x={260} y={130} start={start} size={48} color={MET} center={false}>ways</Label>
    {rows.map((r, i) => (
      <React.Fragment key={r.k}>
        <Card x={60} y={200 + i * 112} w={800} h={100} start={r.at} color="#e3e6ee" />
        <Label x={110} y={212 + i * 112} start={r.at} size={72} weight={900} center={false}>{r.k}</Label>
        {r.pre ? <Eq x={260} y={204 + i * 112} start={r.at + 6} end={r.at2} tex={r.pre} size={60} color={r.color ?? C.ink} /> : null}
        <Eq x={260} y={204 + i * 112} start={r.pre ? r.at2! : r.at + 6} tex={r.tex} size={60} color={r.color ?? C.ink} />
      </React.Fragment>
    ))}
  </>
);

const SX = [1010, 1260, 1510, 1760];
const SY = 360, PY = 560;
const Sol2Sort: SceneComponent = ({ scene }) => {
  const e = (i: number) => A(scene, i);
  const holder = (owners: (number | null)[], t: number, end: number) => owners.map((o, j) => <Paper key={j} x={SX[j]} y={PY} owner={o} start={t} end={end} w={200} h={80} fs={44} />);
  const rings = (js: number[], t: number, end: number) => js.map((j, k) => <LuckyRing key={j} x={SX[j]} y={SY} start={t + k * 4} end={end} />);
  const L5 = e(4);
  return (
    <>
      <LuckyTable start={0} rows={[
        { k: 4, tex: '1', at: A(scene, 0, 0.7) },
        { k: 3, tex: '0', at: A(scene, 1, 0.55), color: RED },
        { k: 2, tex: T`3 + 2 + 1 = 6`, at: A(scene, 2, 0.5) },
        { k: 1, tex: T`4 \times 2 = 8`, pre: '4', at: A(scene, 3, 0.2), at2: A(scene, 4, 0.6) },
      ]} />
      {SX.map((x, i) => <Stu key={i} x={x} y={SY} color={COL[i]} name={NAMES[i]} start={4 + i * 3} />)}
      {/* L1: all four lucky */}
      {holder([0, 1, 2, 3], A(scene, 0, 0.15), e(1))}
      {rings([0, 1, 2, 3], A(scene, 0, 0.3), e(1))}
      {/* L2: three lucky, the last paper is Lea's own */}
      {holder([0, 1, 2, null], e(1), e(2))}
      {rings([0, 1, 2], e(1), e(2))}
      <Paper x={SX[3]} y={PY} owner={3} start={A(scene, 1, 0.4)} end={e(2)} w={200} h={80} fs={44} glow />
      <LuckyRing x={SX[3]} y={SY} start={A(scene, 1, 0.55)} end={e(2)} />
      <Label x={1385} y={700} start={A(scene, 1, 0.4)} end={e(2)} size={52} color={RED}>the last paper is Lea's own</Label>
      {/* L3: two lucky, the other two trade */}
      {holder([0, 1, 3, 2], e(2), e(3))}
      {rings([0, 1], e(2), e(3))}
      <Arc x1={SX[2]} x2={SX[3]} y={SY - 70} color={VIO} start={A(scene, 2, 0.6)} end={e(3)} />
      <Arc x1={SX[3]} x2={SX[2]} y={PY + 60} up={false} color={VIO} start={A(scene, 2, 0.7)} end={e(3)} />
      <Label x={1635} y={735} start={A(scene, 2, 0.6)} end={e(3)} size={52} color={VIO}>they trade</Label>
      <Label x={70} y={570} start={A(scene, 2, 0.15)} end={e(3)} size={48} color={MET} center={false}>Ivy + Jon, Kai, Lea: 3</Label>
      <Label x={70} y={640} start={A(scene, 2, 0.4)} end={e(3)} size={48} color={MET} center={false}>Jon + Kai, Lea: 2</Label>
      <Label x={70} y={710} start={A(scene, 2, 0.65)} end={e(3)} size={48} color={MET} center={false}>Kai + Lea: 1</Label>
      {/* L4-5: one lucky, the other three pass papers round a circle */}
      {holder([0, 2, 3, 1], e(3), L5)}
      {holder([0, 3, 1, 2], L5, INF)}
      {rings([0], e(3), INF)}
      <Arc x1={SX[2]} x2={SX[1]} y={SY - 70} color={GRN} start={A(scene, 3, 0.55)} op={1} />
      <Arc x1={SX[3]} x2={SX[2]} y={SY - 70} color={GRN} start={A(scene, 3, 0.65)} />
      <Arc x1={SX[1]} x2={SX[3]} y={SY - 70} color={GRN} start={A(scene, 3, 0.75)} />
      <Label x={1385} y={640} start={A(scene, 3, 0.15)} end={L5} size={52} color={MET}>4 ways to pick who</Label>
      <Arc x1={SX[3]} x2={SX[1]} y={PY + 60} up={false} color={VIO} start={A(scene, 4, 0.2)} />
      <Arc x1={SX[1]} x2={SX[2]} y={PY + 60} up={false} color={VIO} start={A(scene, 4, 0.3)} />
      <Arc x1={SX[2]} x2={SX[3]} y={PY + 60} up={false} color={VIO} start={A(scene, 4, 0.4)} />
      <Label x={1385} y={765} start={A(scene, 4, 0.5)} size={52} color={MET}>one way round, or the other</Label>
    </>
  );
};

const Sol2Total: SceneComponent = ({ scene }) => {
  const rev = A(scene, 1, 0.1);
  return (
    <>
      <LuckyTable start={0} rows={[
        { k: 4, tex: '1', at: 0 },
        { k: 3, tex: '0', at: 0, color: RED },
        { k: 2, tex: '6', at: 0 },
        { k: 1, tex: '8', at: 0 },
        { k: 0, tex: '9', at: rev, color: OK },
      ]} />
      <Eq x={960} y={220} start={A(scene, 0, 0.1)} tex={T`24 - 1 - 6 - 8 = ?`} size={84} />
      <Chip x={960} y={400} start={rev} color={OK} size={92}>9 <CheckIcon s={64} color="#fff" /></Chip>
      <Chip x={960} y={600} start={A(scene, 2, 0.4)} color={VIO} size={60}>When to use it</Chip>
      <Label x={1380} y={700} start={A(scene, 2, 0.55)} size={52} color={MET}>sort every way by how many are lucky</Label>
      <Confetti x={1200} y={430} start={rev} seed={4} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const e = (i: number) => A(scene, i);
  const w = (js: number[], o: (number | null)[], t: number, end: number) => js.map((j) => <Paper key={j} x={SX4[j]} y={770} owner={o[j]} start={t} end={end} w={200} h={80} fs={44} />);
  return (
    <>
      <ChoiceRow x={460} y={130} green={[0, 0]} bad={{ 4: e(0), 3: e(2), 2: e(3), 1: e(4) }} />
      {SX4.map((x, i) => <Stu key={i} x={x} y={600} color={COL[i]} name={NAMES[i]} start={0} />)}
      {/* E: 3 x 3 x 2 x 1 */}
      <EqSplit x={960} y={290} center size={80} end={e(2)} parts={[['3', A(scene, 0, 0.35)], [T`{}\times 3`, A(scene, 0, 0.55)], [T`{}\times 2`, A(scene, 0, 0.72)], [T`{}\times 1`, A(scene, 0, 0.85)], ['= 18', A(scene, 0, 0.92)]]} lastColor={RED} />
      <Label x={SX4[0]} y={405} start={A(scene, 0, 0.3)} end={e(2)} size={48} color={MET}>not her own</Label>
      {w([0, 1, 2, 3], [2, 1, 3, 0], e(1), e(2))}
      <LuckyRing x={SX4[1]} y={600} start={A(scene, 1, 0.5)} end={e(2)} />
      <Label x={960} y={440} start={A(scene, 1, 0.45)} end={e(2)} size={56} color={RED}>Jon got his own paper!</Label>
      {/* D: 24 - 8 */}
      <EqSplit x={960} y={300} center size={84} end={e(3)} parts={[['24', A(scene, 2, 0.3)], ['- 8', A(scene, 2, 0.45)], ['= 16', A(scene, 2, 0.6)]]} lastColor={RED} />
      <Label x={960} y={440} start={A(scene, 2, 0.5)} end={e(3)} size={52} color={RED}>only the ways with exactly 1 lucky</Label>
      {/* C: 8 + 6 */}
      <EqSplit x={960} y={300} center size={84} end={e(4)} parts={[['8', A(scene, 3, 0.3)], ['+ 6', A(scene, 3, 0.4)], ['= 14', A(scene, 3, 0.5)]]} lastColor={RED} />
      <Label x={960} y={440} start={A(scene, 3, 0.55)} end={e(4)} size={52} color={RED}>1 or 2 lucky: ways we DON'T want</Label>
      {/* B: double trades counted twice */}
      <Win from={e(4)} to={INF}>
        {w([0, 1, 2, 3], [1, 0, 3, 2], e(4), INF)}
        <Link x1={SX4[0] + 70} x2={SX4[1] - 70} y={600} color={VIO} start={A(scene, 4, 0.55)} />
        <Link x1={SX4[2] + 70} x2={SX4[3] - 70} y={600} color={GRN} start={A(scene, 4, 0.7)} />
      </Win>
      <Chip x={960} y={400} center start={A(scene, 4, 0.5)} end={e(5)} color={VIO} soft size={56}>a double trade</Chip>
      <Label x={960} y={235} start={A(scene, 5, 0.1)} end={e(6)} size={52} color={VIO}>Ivy and Jon trade, Kai and Lea trade</Label>
      <Label x={960} y={285} start={A(scene, 5, 0.45)} end={e(6)} size={64} weight={900}>=</Label>
      <Label x={960} y={365} start={A(scene, 5, 0.55)} end={e(6)} size={52} color={GRN}>Kai and Lea trade, Ivy and Jon trade</Label>
      <Chip x={960} y={445} center start={A(scene, 5, 0.8)} end={e(6)} color={OK} soft size={52}>the same way <CheckIcon s={44} /></Chip>
      <Label x={960} y={250} start={A(scene, 6, 0.15)} size={64} color={RED}>3 double trades, not 6</Label>
      <EqSplit x={960} y={380} center size={72} parts={[[T`9 + 3 \text{ extra} = 12`, A(scene, 6, 0.55)]]} color={RED} />
    </>
  );
};

// ---------- variant ----------
const SX5 = [400, 700, 1000, 1300, 1600];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={150} start={A(scene, 0, 0.3)} size={72} color={VIO}>5 students</Label>
    {SX5.map((x, i) => (
      <React.Fragment key={i}>
        <Stu x={x} y={470} color={COL5[i]} name={`${i + 1}`} start={A(scene, 0, 0.1 + 0.08 * i)} />
        <Paper x={x} y={340} owner={null} start={A(scene, 0, 0.45) + i * 3} w={150} h={70} />
      </React.Fragment>
    ))}
    <Chip x={960} y={640} center start={A(scene, 1, 0.5)} color={AMB} soft size={60}>exactly 2 lucky students</Chip>
    <Label x={960} y={740} start={A(scene, 1, 0.65)} size={56}>How many ways?</Label>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Label x={620} y={150} start={0} size={72} color={VIO}>5 students</Label>
    {SX5.map((x, i) => (
      <React.Fragment key={i}>
        <Stu x={220 + i * 200} y={400} color={COL5[i]} name={`${i + 1}`} start={0} />
        <Paper x={220 + i * 200} y={270} owner={null} start={0} w={150} h={70} />
      </React.Fragment>
    ))}
    <Chip x={620} y={620} center start={0} color={AMB} soft size={56}>exactly 2 lucky students</Chip>
    <Label x={620} y={730} start={0} size={56}>How many ways?</Label>
    <Countdown scene={scene} seconds={5} x={1500} y={650} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const e = (i: number) => A(scene, i);
  const L2 = e(1), L3 = e(2), L4 = e(3), L5 = e(4);
  const PYV = 580, SYV = 380;
  const lab = ['Ivy', 'Jon', 'Kai'];
  const pairRows = [['1', 2, 3, 4, 5], ['2', 3, 4, 5], ['3', 4, 5], ['4', 5]];
  const lt = [0.18, 0.4, 0.58, 0.74];
  return (
    <>
      {SX5.map((x, i) => (
        <React.Fragment key={i}>
          <Person x={x} y={SYV} color={COL5[i]} start={2 + i * 3} />
          <Label x={x} y={SYV + 60} start={2 + i * 3} end={i < 3 ? L2 : INF} size={50} color={COL5[i]}>{i + 1}</Label>
          {i < 3 ? <Label x={x} y={SYV + 60} start={L2} size={50} color={COL5[i]}>{lab[i]}</Label> : null}
        </React.Fragment>
      ))}
      {/* L1: ten pairs */}
      {pairRows.map((row, r) => (
        <React.Fragment key={r}>
          <Label x={120} y={540 + r * 78} start={A(scene, 0, lt[r])} end={L2} size={50} color={MET} center={false}>{row.slice(1).map((n) => `${row[0]}–${n}`).join('   ')}</Label>
          <Label x={760} y={540 + r * 78} start={A(scene, 0, lt[r] + 0.06)} end={L2} size={56} weight={900} color={GRN} center={false}>{row.length - 1}</Label>
        </React.Fragment>
      ))}
      <EqSplit x={1000} y={620} size={72} end={L2} parts={[['4', A(scene, 0, 0.35)], ['+ 3', A(scene, 0, 0.5)], ['+ 2', A(scene, 0, 0.64)], ['+ 1', A(scene, 0, 0.76)], ['= 10', A(scene, 0, 0.88)]]} lastColor={GRN} />
      <Label x={1650} y={640} start={A(scene, 0, 0.9)} end={L2} size={56} center={false}>pairs</Label>
      {/* L2: two lucky, three left */}
      <LuckyRing x={SX5[3]} y={SYV} start={A(scene, 1, 0.1)} />
      <LuckyRing x={SX5[4]} y={SYV} start={A(scene, 1, 0.18)} />
      <Paper x={SX5[3]} y={PYV} owner={null} color={COL5[3]} label="4's" start={A(scene, 1, 0.1)} w={150} h={70} />
      <Paper x={SX5[4]} y={PYV} owner={null} color={COL5[4]} label="5's" start={A(scene, 1, 0.18)} w={150} h={70} />
      {[0, 1, 2].map((i) => <Paper key={i} x={SX5[i]} y={PYV} owner={null} start={A(scene, 1, 0.45) + i * 4} end={L3} w={150} h={70} />)}
      {/* L3: Ivy gets Jon's, Jon gets Kai's, Kai gets Ivy's */}
      {[1, 2, 0].map((o, i) => <Paper key={i} x={SX5[i]} y={PYV} owner={o} start={L3} end={L4} w={200} h={80} fs={44} />)}
      <Arc x1={SX5[1]} x2={SX5[0]} y={SYV - 70} color={GRN} start={A(scene, 2, 0.5)} />
      <Arc x1={SX5[0]} x2={SX5[2]} y={SYV - 70} color={GRN} start={A(scene, 2, 0.62)} />
      <Arc x1={SX5[2]} x2={SX5[1]} y={SYV - 70} color={GRN} start={A(scene, 2, 0.8)} />
      {/* L4: the other way round */}
      {[2, 0, 1].map((o, i) => <Paper key={i} x={SX5[i]} y={PYV} owner={o} start={L4} w={200} h={80} fs={44} />)}
      <Arc x1={SX5[2]} x2={SX5[0]} y={PYV + 70} up={false} color={VIO} start={A(scene, 3, 0.35)} />
      <Arc x1={SX5[0]} x2={SX5[1]} y={PYV + 70} up={false} color={VIO} start={A(scene, 3, 0.45)} />
      <Arc x1={SX5[1]} x2={SX5[2]} y={PYV + 70} up={false} color={VIO} start={A(scene, 3, 0.55)} />
      <Chip x={1450} y={700} center start={A(scene, 3, 0.6)} end={L5} color={GRN} size={64}>2 ways</Chip>
      {/* L5, L6 */}
      <EqSplit x={1150} y={690} size={72} parts={[[T`10 \times 2 =`, A(scene, 4, 0.3)], [<AnsBox key="b" fillAt={A(scene, 5, 0.05)} text="20" w={190} h={96} />, A(scene, 4, 0.5)]]} />
      <Confetti x={1450} y={560} start={A(scene, 5, 0.05)} seed={5} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Branch: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: ease(f, start, 8) }} width={1920} height={1080}>
      <path d={`M480 430 L830 ${y}`} stroke="#b7bdce" strokeWidth={6} fill="none" />
    </svg>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = A(scene, 1), L3 = A(scene, 2, 0.3);
  const ys = [270, 430, 590];
  return (
    <>
      <Win from={0} to={L2}>
        <Stu x={400} y={430} color={COL[0]} name="Ivy" start={A(scene, 0, 0.1)} r={64} />
        {[1, 2, 3].map((o, k) => (
          <React.Fragment key={o}>
            <Branch y={ys[k]} start={A(scene, 0, 0.3 + 0.15 * k)} />
            <Paper x={960} y={ys[k]} owner={o} start={A(scene, 0, 0.3 + 0.15 * k)} />
          </React.Fragment>
        ))}
        <Label x={1500} y={400} start={A(scene, 0, 0.7)} size={56} color={MET}>follow one student</Label>
      </Win>
      <Win from={L2} to={L3 + 20}>
        {BLOCKS.map((b, k) => (
          <React.Fragment key={k}>
            <Card x={130 + k * 580} y={230} w={520} h={340} start={A(scene, 1, 0.1 + 0.2 * k)} color={b.color} />
            <Label x={390 + k * 580} y={280} start={A(scene, 1, 0.12 + 0.2 * k)} size={50} color={b.color}>{b.label}</Label>
            <Label x={390 + k * 580} y={380} start={A(scene, 1, 0.2 + 0.2 * k)} size={100} weight={900} color={OK}>3 ways</Label>
          </React.Fragment>
        ))}
        <Label x={960} y={650} start={A(scene, 1, 0.75)} size={56} color={MET}>matching cases, matching counts</Label>
      </Win>
      <SignOff start={L3} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ivy': Sol1Ivy,
  'sol1-cases': Sol1Cases,
  'sol1-total': Sol1Total,
  'sol2-all': Sol2All,
  'sol2-sort': Sol2Sort,
  'sol2-total': Sol2Total,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four students, four face-down papers. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Everyone', <span key="u" style={{ color: RED }}>Wrong?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 700 }}>
      {[0, 1, 2, 3].map((i) => {
        const x = 150 + (i % 2) * 400, y = 130 + Math.floor(i / 2) * 420;
        return (
          <React.Fragment key={i}>
            <Person x={x} y={y} color={COL[i]} r={78} start={-30} />
            <Label x={x} y={y + 86} start={-30} size={52} color={COL[i]}>{NAMES[i]}</Label>
          </React.Fragment>
        );
      })}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 350 - 85 + (i - 1.5) * 24, top: 300 + (i % 2) * 40, width: 170, height: 110, boxSizing: 'border-box', borderRadius: 16, background: FD, border: '5px solid #fff', boxShadow: '0 6px 18px rgba(30,40,80,0.25)', transform: `rotate(${(i - 1.5) * 14}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 84, fontWeight: 900 }}>?</div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
