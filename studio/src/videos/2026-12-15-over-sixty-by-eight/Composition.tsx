import { Fragment as Frag } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';

import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-over-sixty-by-eight';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#8d9ab3';
type P = [number, number];

const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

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

type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 60, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const tile = (color: string, txt: React.ReactNode, solid = false) => (
  <span style={{ display: 'inline-block', border: `4px solid ${color}`, background: solid ? color : '#fff', color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{txt}</span>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; center?: boolean; soft?: boolean; pulse?: number; size?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, center = false, soft = false, pulse, size = 50, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p * (1 + 0.2 * pl)})`, transformOrigin: '50% 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 84 : 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

/** Arrow a→b that draws itself on (progress over `dur` frames from `start`). */
const Arr: React.FC<{ a: P; b: P; start: number; end?: number; color?: string; w?: number; dur?: number; dashed?: boolean }> = ({ a, b, start, end = INF, color = GRN, w = 7, dur = 16, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const o = 1 - ease(f, end - 7, 7);
  const ex = a[0] + (b[0] - a[0]) * p;
  const ey = a[1] + (b[1] - a[1]) * p;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (s: number) => `${ex - 24 * Math.cos(ang + s)} ${ey - 24 * Math.sin(ang + s)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={a[0]} y1={a[1]} x2={ex} y2={ey} strokeDasharray={dashed ? '14 12' : undefined} />
        {p > 0.85 && <path d={`M ${hd(0.5)} L ${ex} ${ey} L ${hd(-0.5)}`} />}
      </g>
    </svg>
  );
};

const Box: React.FC<{ x: number; y: number; w?: number; h?: number; tex: string; start: number; end?: number; color?: string; dashed?: boolean; size?: number }> = ({ x, y, w = 420, h = 110, tex, start, end = INF, color = GRN, dashed = false, size = 50 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} color={color === GREY ? GREY : C.ink} />
    </div>
  );
};


// ---------- problem-specific pieces ----------
const AMB = '#f59e0b';
const HELP = [1, 2, 4];
const SUBSET = [2, 3, 4, 9, 14];
const lineStart = (s: Scene, i: number, t = 0) => at(s, i, t);

/** Row of numbered tokens (circles). `litAt[k]` = frame token k lights; `rings` get a purple ring (and lift) from `ringFrom`. */
const Tokens: React.FC<{ x0?: number; y?: number; gap?: number; r?: number; n?: number; lit?: number[]; alt?: number[]; litAt?: Record<number, number>; ringFrom?: number; rings?: number[]; o?: number; bars?: number[]; start?: number }> = ({
  x0 = 150, y = 220, gap = 115, r = 40, n = 15, lit = [], alt = [], litAt = {}, ringFrom = INF, rings = HELP, o = 1, bars = [], start = -10,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o * ease(f, start, 10), pointerEvents: 'none' }}>
      {range(n).map((i) => {
        const k = i + 1;
        const cx = x0 + gap * i;
        const la = litAt[k];
        const isLit = lit.includes(k) || (la !== undefined && f >= la);
        const isAlt = alt.includes(k) && !isLit;
        const ring = rings.includes(k) && f >= ringFrom;
        const lift = ring ? -10 * ease(f, ringFrom, 10) : 0;
        const sc = la !== undefined && f >= la ? 1 + 0.18 * Math.sin(Math.PI * Math.min(1, (f - la) / 14)) : 1;
        const bc = isLit ? GRN : isAlt ? AMB : '#b9c0d0';
        return (
          <Frag key={k}>
            {ring && <div style={{ position: 'absolute', left: cx - r - 11, top: y - r - 11 + lift, width: 2 * r + 22, height: 2 * r + 22, borderRadius: '50%', border: `4px solid ${VIO}`, boxSizing: 'border-box', opacity: ease(f, ringFrom, 8) }} />}
            <div style={{ position: 'absolute', left: cx - r, top: y - r + lift, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', border: `4px solid ${bc}`, background: isLit ? GRN : isAlt ? '#fff3dc' : '#fff',
              color: isLit ? '#fff' : isAlt ? AMB : C.ink, fontSize: Math.round(r * 1.2), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 3px 10px rgba(30,40,80,0.08)' }}>{k}</div>
            {bars.includes(k) && <div style={{ position: 'absolute', left: cx - r * 0.8, top: y + r + 16, width: r * 1.6, height: 6, borderRadius: 3, background: '#c9cfdd' }} />}
          </Frag>
        );
      })}
    </div>
  );
};

const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at: s, children }) => {
  const f = useCurrentFrame();
  const on = f >= s;
  return <span style={{ color: on ? RED : C.ink, textDecoration: on ? 'line-through' : 'none', textDecorationThickness: 8, fontSize: 84, fontWeight: 900 }}>{children}</span>;
};

/** Self-drawing semi-ellipse arc above the line y between xa and xb. */
const Arc: React.FC<{ xa: number; xb: number; y: number; h: number; start: number; end?: number; color?: string; w?: number; dur?: number }> = ({ xa, xb, y, h, start, end = INF, color = VIO, w = 6, dur = 22 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${xa} ${y} A ${(xb - xa) / 2} ${h} 0 0 1 ${xb} ${y}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
    </svg>
  );
};

const Dot: React.FC<{ x: number; y: number; r?: number; color: string; start: number; end?: number; children?: React.ReactNode; fs?: number; solid?: boolean }> = ({ x, y, r = 16, color, start, end = INF, children, fs = 48, solid = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: solid ? color : 'transparent', border: `4px solid ${color}`, color: solid ? '#fff' : color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
      transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>{children}</div>
  );
};

const Line1: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; start?: number; end?: number }> = ({ x1, y1, x2, y2, color = C.line, w = 8, start = -10, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * ease(f, start, 14)} y2={y1 + (y2 - y1) * ease(f, start, 14)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
    </svg>
  );
};

const CHOICES = ['1024', '2047', '2048', '4096', '16384'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hit?: number; size?: number }> = ({ y, start, hit, size = 60 }) => {
  const f = useCurrentFrame();
  const xs = [260, 610, 960, 1310, 1660];
  return (
    <>
      {CHOICES.map((c, i) => {
        const s = start(i);
        if (f < s) return null;
        const p = pop(f, s);
        const flash = 1 - ease(f, s + 8, 36);
        const win = hit !== undefined && f >= hit;
        const right = win && i === 2;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 150, top: y, width: 300, boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, background: right ? OK : '#fff', color: right ? '#fff' : C.ink,
            border: `6px solid ${right ? OK : flash > 0.05 ? VIO : C.line}`, borderRadius: 26, padding: '12px 0', fontSize: size, fontWeight: 900, opacity: win && !right ? 0.4 : 1, transform: `scale(${p * (1 + 0.12 * flash + (right ? 0.1 * pop(f, hit!) : 0))})`, boxShadow: flash > 0.05 ? `0 0 0 ${8 * flash}px ${VIO}44` : '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: right ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            {c}
            {right && <span>✓</span>}
          </div>
        );
      })}
    </>
  );
};

const TEXQ = T`\{1,2,3,\dots,15\}`;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const second = f >= a(0, 0.62);
  return (
    <>
      <Tokens y={300} lit={second ? [5, 7, 12, 15] : [3, 9, 14]} />
      <Box x={960} y={520} w={900} h={130} tex={T`3+9+14=26`} start={-10} end={a(0, 0.62)} size={84} color={GRN} />
      <Box x={960} y={520} w={1100} h={130} tex={T`5+7+12+15=39`} start={a(0, 0.62)} size={84} color={GRN} />
      <Chip x={560} y={690} start={a(1, 0.55)} color={OK} soft center size={56}>multiple of 8 ?</Chip>
      <Chip x={1340} y={690} start={a(1, 0.75)} color={VIO} soft center size={56}>{'> 60 ?'}</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={120} start={a(0, 0.05)} w={1700} size={60} weight={800}>
        How many subsets of <Tex tex={TEXQ} size={60} /> have a sum that is a <Mark on={a(1, 0.55)}>multiple of 8</Mark> and <Mark on={a(1, 0.8)}>greater than 60</Mark>?{' '}
        <Mark on={a(2, 0.25)}>(The empty set has sum 0.)</Mark>
      </Label>
      <Tokens y={500} r={30} gap={100} x0={260} start={a(0, 0.3)} />
      <ChoiceRow y={600} start={(i) => (i < 3 ? a(3, 0.08 + i * 0.28) : a(4, 0.08 + (i - 3) * 0.4))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const inn = [2, 5, 6, 11, 13];
  const litAt: Record<number, number> = {};
  inn.forEach((k, i) => (litAt[k] = a(0, 0.12 + 0.05 * i)));
  return (
    <>
      <Tokens litAt={litAt} />
      <Win to={a(2, 0)}>
        {range(15).map((i) => {
          const k = i + 1;
          const on = inn.includes(k) && f >= a(0, 0.12 + 0.05 * inn.indexOf(k));
          return <div key={k} style={{ position: 'absolute', left: 150 + 115 * i - 55, top: 275, width: 110, textAlign: 'center', fontSize: 48, fontWeight: 900, color: on ? VIO : GREY, opacity: ease(f, a(0, 0.08 + 0.02 * i), 8) }}>{on ? 'in' : 'out'}</div>;
        })}
        <Eq x={960} y={400} start={a(0, 0.5)} tex={T`\underbrace{2\times2\times\cdots\times2}_{15}=2^{15}`} size={76} center />
        <Eq x={960} y={640} start={a(1, 0.2)} tex={T`2^{15}=32768`} size={100} center />
      </Win>
      <Win from={a(2, 0)}>
        <Box x={500} y={520} w={780} h={170} tex={T`\text{sum}=8,16,24,\dots`} start={a(2, 0.2)} color={OK} size={64} />
        <Box x={1440} y={520} w={600} h={170} tex={T`\text{sum}>60`} start={a(2, 0.55)} color={VIO} size={72} />
        <Dot x={170} y={430} r={44} color={OK} start={a(3, 0.1)} fs={56}>1</Dot>
        <Dot x={1170} y={430} r={44} color={VIO} start={a(3, 0.5)} fs={56}>2</Dot>
      </Win>
    </>
  );
};

const QSHORT = (
  <>Subsets of <Tex tex={T`\{1,\dots,15\}`} size={52} />: sum a multiple of 8 and over 60?</>
);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={150} start={-14} w={1800} size={52} weight={800}>{QSHORT}</Label>
    <ChoiceRow y={240} start={() => -10} size={52} />
    <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
  </>
);

// -- Solution 1
const TSETS = [T`\{\ \}`, T`\{1\}`, T`\{2\}`, T`\{1,2\}`, T`\{4\}`, T`\{1,4\}`, T`\{2,4\}`, T`\{1,2,4\}`];
const Helpers: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const cell = (i: number) => a(2, 0.04 + i * 0.09);
  return (
    <>
      <Tokens ringFrom={a(1, 0.3)} />
      <Chip x={960} y={400} start={a(0, 0.5)} end={a(1, 0)} color={OK} center size={60}>sum = a multiple of 8</Chip>
      <Label x={510} y={292} start={a(2, 0.02)} size={48} color={GREY} w={800}>subset → sum</Label>
      {TSETS.map((t, i) => (
        <Eq key={i} x={150 + 400 * Math.floor(i / 4)} y={350 + 118 * (i % 4)} start={cell(i)} tex={T`${t}\to${i}`} size={60} color={i === 0 ? C.ink : VIO} />
      ))}
      <Label x={1380} y={330} start={a(2, 0.6)} size={52} color={GREY} w={900}>0 to 7, once each</Label>
      {range(8).map((j) => (
        <Dot key={j} x={1030 + 100 * j} y={440} r={42} color={OK} start={cell(j) + 6} fs={50}>{j}</Dot>
      ))}
      {[1, 2, 4].map((v, j) => (
        <Dot key={v} x={1180 + 200 * j} y={650} r={64} color={VIO} start={a(3, 0.15 + 0.15 * j)} fs={58}>{v}¢</Dot>
      ))}
      <Label x={1380} y={770} start={a(3, 0.6)} size={52} color={VIO} w={900}>any amount 0–7¢</Label>
    </>
  );
};

const OTHERS = [3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
const HX = (j: number) => ['', T`+\{1\}`, T`+\{2\}`, T`+\{1,2\}`, T`+\{4\}`, T`+\{1,4\}`, T`+\{2,4\}`, T`+\{1,2,4\}`][j] || T`+\{\ \}`;
const Family: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const good = f >= a(4, 0.2);
  const litAt: Record<number, number> = { 3: a(0, 0.15), 9: a(0, 0.3), 14: a(0, 0.45) };
  if (good) { litAt[2] = a(4, 0.3); litAt[4] = a(4, 0.45); }
  const nx = (v: number) => 1000 + (v - 24) * 80;
  return (
    <>
      <Tokens ringFrom={-10} litAt={litAt} bars={OTHERS} />
      <Win to={a(5, 0)}>
        <Label x={960} y={292} start={a(0, 0.5)} end={a(2, 0)} size={52} color={GREY}>the other 12 numbers</Label>
        <Eq x={1400} y={360} start={a(1, 0.15)} tex={T`3+9+14=26`} size={72} center />
        {range(8).map((j) => {
          const g = j === 6 && good;
          return (
            <Frag key={j}>
              {g && <div style={{ position: 'absolute', left: 105, top: 347 + 62 * j, width: 740, height: 62, borderRadius: 16, background: `${OK}22`, border: `4px solid ${OK}` }} />}
              <Eq x={130} y={345 + 62 * j} start={a(2, 0.04 + 0.08 * j)} tex={T`26+${j}=${26 + j}`} size={50} color={g ? OK : C.ink} />
              <Eq x={480} y={345 + 62 * j} start={a(2, 0.07 + 0.08 * j)} tex={col(VIO, HX(j))} size={50} />
            </Frag>
          );
        })}
        <Line1 x1={nx(24)} y1={640} x2={nx(34)} y2={640} start={a(2, 0.4)} />
        {range(11).map((i) => (
          <Frag key={i}>
            <Label x={nx(24 + i)} y={658} start={a(2, 0.45)} size={48} color={24 + i >= 26 && 24 + i <= 33 ? C.ink : GREY}>{24 + i}</Label>
            <div style={{ position: 'absolute', left: nx(24 + i) - 3, top: 622, width: 6, height: 36, background: C.line, opacity: ease(f, a(2, 0.45), 8) }} />
          </Frag>
        ))}
        <Arc xa={nx(26)} xb={nx(33)} y={605} h={70} start={a(2, 0.55)} color={VIO} />
        <Label x={1440} y={480} start={a(2, 0.7)} size={52} color={VIO}>8 in a row</Label>
        <Label x={1400} y={740} start={a(3, 0.25)} size={52} color={OK} weight={900}>exactly one multiple of 8</Label>
        {good && <Dot x={nx(32)} y={640} r={30} color={OK} start={a(4, 0.25)} solid={false} fs={1}> </Dot>}
      </Win>
      <Win from={a(5, 0)}>
        <Card x={360} y={330} w={1200} h={400} start={a(5, 0.05)} color={OK} />
        <Eq x={960} y={360} start={a(5, 0.15)} tex={T`\text{family of }\{3,9,14\}`} size={64} center />
        {range(8).map((j) => <Dot key={j} x={960 - 315 + 90 * j} y={520} r={34} color={j === 6 ? OK : '#c4cad8'} start={a(5, 0.25 + 0.04 * j)} fs={1}> </Dot>)}
        <Label x={960} y={600} start={a(5, 0.5)} size={64} weight={900} color={OK}>8 subsets, 1 good</Label>
      </Win>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tokens ringFrom={-10} />
      <Win to={a(1, 0)}>
        {range(10).map((i) => {
          const cx = 360 + 300 * (i % 5), cy = 380 + 150 * Math.floor(i / 5);
          return (
            <Frag key={i}>
              <Card x={cx - 135} y={cy - 55} w={270} h={110} start={a(0, 0.04 + 0.05 * i)} color={OK} />
              {range(8).map((j) => <Dot key={j} x={cx - 112 + 32 * j} y={cy} r={12} color={j === (i * 3 + 1) % 8 ? OK : '#c4cad8'} start={a(0, 0.06 + 0.05 * i)} fs={1}> </Dot>)}
            </Frag>
          );
        })}
        <Eq x={960} y={690} start={a(0, 0.55)} tex={T`\text{families}=2^{12}`} size={84} center />
      </Win>
      <Win from={a(1, 0)}>
        <Eq x={960} y={380} start={a(1, 0.08)} tex={col(OK, T`2^{12}=4096`)} size={160} center />
        <Label x={960} y={600} start={a(1, 0.4)} size={64} weight={800}>sum is a multiple of 8</Label>
        <Eq x={960} y={710} start={a(2, 0.15)} tex={T`32768\div8=4096`} size={96} center />
      </Win>
    </>
  );
};

const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const split = f >= a(2, 0.05);
  const ex = f >= a(3, 0);
  const lit = split || ex ? SUBSET : [];
  const alt = split ? range(15).map((i) => i + 1).filter((k) => !SUBSET.includes(k)) : [];
  const X = (v: number) => 160 + (v * 1600) / 120;
  const LY = 700;
  return (
    <>
      <Tokens ringFrom={-10} lit={lit} alt={alt} />
      <Chip x={960} y={420} start={a(0, 0.5)} end={a(1, 0)} color={VIO} center size={60}>sum is over 60</Chip>
      <Eq x={960} y={400} start={a(1, 0.15)} end={a(2, 0)} tex={T`1+2+\cdots+15=120`} size={88} center />
      <Label x={480} y={300} start={a(2, 0.1)} end={a(4, 0)} size={52} color={OK} weight={900}>subset</Label>
      <Label x={1380} y={300} start={a(2, 0.1)} end={a(4, 0)} size={52} color={AMB} weight={900}>leftovers</Label>
      <Eq x={960} y={450} start={a(2, 0.4)} end={a(3, 0)} tex={T`\textcolor{#21c45d}{\text{subset}}+\textcolor{#f59e0b}{\text{leftovers}}=120`} size={68} center />
      <Eq x={960} y={400} start={a(3, 0.3)} end={a(4, 0)} tex={T`2+3+4+9+14=32`} size={76} center />
      <Eq x={960} y={540} start={a(3, 0.72)} end={a(4, 0)} tex={T`\text{leftovers: }120-32=88`} size={76} center />
      <Eq x={400} y={420} start={a(4, 0.25)} end={a(5, 0)} tex={col(OK, T`120=8\times15`)} size={64} center />
      <Eq x={960} y={420} start={a(4, 0.45)} end={a(5, 0)} tex={col(OK, T`32=8\times4`)} size={64} center />
      <Eq x={1520} y={420} start={a(4, 0.6)} end={a(5, 0)} tex={col(OK, T`88=8\times11`)} size={64} center />
      <Label x={960} y={580} start={a(4, 0.75)} end={a(5, 0)} size={56} color={OK}>partners are good together</Label>
      <Win from={a(5, 0)} to={a(8, 0)}>
        <Line1 x1={X(0)} y1={LY} x2={X(120)} y2={LY} start={a(5, 0.05)} />
        <div style={{ position: 'absolute', left: X(60) - 4, top: LY - 38, width: 8, height: 76, background: VIO, borderRadius: 4 }} />
        <Label x={X(60)} y={LY + 42} start={a(5, 0.1)} size={52} color={VIO} weight={900}>60</Label>
        <Label x={X(0)} y={LY + 42} start={a(5, 0.1)} size={52} color={GREY}>0</Label>
        <Label x={X(120)} y={LY + 42} start={a(5, 0.1)} size={52} color={GREY}>120</Label>
        <Dot x={X(32)} y={LY} r={22} color={OK} start={a(5, 0.25)} fs={1}> </Dot>
        <Dot x={X(88)} y={LY} r={22} color={AMB} start={a(5, 0.4)} fs={1}> </Dot>
        <Label x={X(32)} y={LY + 42} start={a(5, 0.28)} size={52} color={OK} weight={900}>32</Label>
        <Label x={X(88)} y={LY + 42} start={a(5, 0.43)} size={52} color={AMB} weight={900}>88</Label>
        <Arc xa={X(32)} xb={X(88)} y={LY} h={170} start={a(5, 0.55)} color={VIO} />
        <Label x={960} y={400} start={a(5, 0.62)} end={a(6, 0)} size={60} weight={800}>one below 60, one above</Label>
        <Eq x={960} y={320} start={a(6, 0.1)} end={a(7, 0)} tex={T`60\div8=7.5\ \textcolor{#ef4343}{\boldsymbol{\times}}`} size={88} center />
        <Label x={960} y={445} start={a(6, 0.45)} end={a(7, 0)} size={52} color={RED}>60 is not a multiple of 8</Label>
        <Label x={960} y={400} start={a(7, 0.1)} w={1500} size={60} weight={900} color={OK}>good pair: exactly one is over 60</Label>
      </Win>
      <Win from={a(8, 0)}>
        <EqSplit x={880} y={320} center size={116} parts={[[T`4096\div2=`, a(8, 0.12)], [col(OK, '2048'), a(8, 0.6)]]} />
        <ChoiceRow y={560} start={() => -10} hit={lineEnd(scene, 8)} />
        <Badge x={1640} y={400} value="2048" start={lineEnd(scene, 8)} />
        <Confetti x={1640} y={400} start={lineEnd(scene, 8)} seed={7} />
      </Win>
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};

// -- Solution 2
const BX = (j: number) => 360 + 165 * j;
const BASE = 740;
const Buckets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const litAt: Record<number, number> = { 1: a(1, 0.4), 2: a(1, 0.6), 4: a(1, 0.8), 3: a(3, 0.1) };
  for (let k = 5; k <= 15; k++) litAt[k] = a(5, 0.05 + 0.07 * (k - 5));
  // step when bucket j first holds 1 subset
  const step = (j: number) => (j < 2 ? a(2, 0.05) : j < 4 ? a(2, 0.25) : a(2, 0.45));
  const exps = OTHERS_AFTER.filter((k) => f >= litAt[k]).length; // 2^1 after token 3, +1 per token 5..15
  const dbl = f >= a(4, 0.4);
  const slide = ease(f, a(3, 0.45), 34);
  const SQ = 62;
  return (
    <>
      <Tokens ringFrom={-10} litAt={litAt} />
      <Label x={960} y={300} start={a(0, 0.3)} end={a(1, 0)} size={56} color={GREY}>remainder of the sum ÷ 8</Label>
      <Line1 x1={BX(0) - 100} y1={BASE + 6} x2={BX(7) + 100} y2={BASE + 6} start={a(0, 0.05)} />
      {range(8).map((j) => {
        const s = step(j);
        const h1 = 130 * ease(f, s, 12);
        const h2 = 120 * ease(f, a(4, 0.4), 14);
        const lvl = f >= a(5, 0);
        const top = BASE - h1 - h2;
        return (
          <Frag key={j}>
            <Label x={BX(j)} y={BASE + 16} start={a(0, 0.1 + 0.04 * j)} size={52} color={GREY}>{j}</Label>
            <div style={{ position: 'absolute', left: BX(j) - 60, top: BASE - h1, width: 120, height: h1, background: GRN, borderRadius: h2 > 0 ? 0 : '18px 18px 0 0' }} />
            {h2 > 0 && <div style={{ position: 'absolute', left: BX(j) - 60, top: BASE - h1 - h2, width: 120, height: h2, background: lvl ? GRN : VIO, borderRadius: '18px 18px 0 0', opacity: 0.95 }} />}
            {f >= s && f < a(4, 0.4) && <div style={{ position: 'absolute', left: BX(j) - 60, top: top - 66, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, s + 8, 8) }}>1</div>}
            {f >= a(4, 0.5) && f < a(5, 0.02) && <div style={{ position: 'absolute', left: BX(j) - 60, top: top - 66, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900 }}>2</div>}
            {f >= a(5, 0.02) && (
              <div style={{ position: 'absolute', left: BX(j) - 80, top: top - 74, width: 160, textAlign: 'center' }}>
                <Tex tex={T`2^{${exps}}`} size={60} color={exps === 12 ? OK : C.ink} />
              </div>
            )}
          </Frag>
        );
      })}
      <Label x={960} y={330} start={a(2, 0.62)} end={a(3, 0)} size={64} color={OK} weight={900}>level</Label>
      {/* L4: the old subsets (one per bucket) slide 3 buckets along and wrap */}
      {f >= a(3, 0.12) && f < a(4, 0.35) && (
        <>
          <Label x={960} y={272} start={a(3, 0.62)} end={a(4, 0.35)} size={52} color={VIO}>wrap around</Label>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d={`M ${BX(7)} 420 Q 960 330 ${BX(0)} 420`} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, a(3, 0.62), 12)} />
          </svg>
          {range(8).map((i) => {
            const wraps = i + 3 >= 8;
            const x1 = BX(i) + slide * 3 * 165;
            const x2 = BX(i) - 8 * 165 + slide * 3 * 165;
            const o = ease(f, a(3, 0.12), 8);
            return (
              <Frag key={i}>
                <div style={{ position: 'absolute', left: x1 - SQ / 2, top: 480 - SQ / 2, width: SQ, height: SQ, borderRadius: 12, background: '#fff', border: `5px solid ${VIO}`, opacity: o * (wraps ? 1 - slide : 1) * (1 - ease(f, a(4, 0.2), 10)) }} />
                {wraps && <div style={{ position: 'absolute', left: x2 - SQ / 2, top: 480 - SQ / 2, width: SQ, height: SQ, borderRadius: 12, background: '#fff', border: `5px solid ${VIO}`, opacity: o * slide * (1 - ease(f, a(4, 0.2), 10)) }} />}
              </Frag>
            );
          })}
        </>
      )}
      <Label x={960} y={330} start={a(4, 0.15)} end={a(5, 0)} size={56} color={VIO} weight={900}>level + level = level</Label>
      <Win from={a(6, 0)}>
        <EqSplit x={960} y={290} center size={72} parts={[[<span key="t" style={{ fontSize: 56, fontWeight: 900 }}>each bucket:</span>, a(6, 0.4)], [col(OK, T`2^{12}=4096`), a(6, 0.62)]]} />
        <div style={{ position: 'absolute', left: BX(0) - 82, top: BASE - 250 - 100, width: 164, height: 250 + 106, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 24, opacity: ease(f, a(6, 0.7), 10) }} />
      </Win>
    </>
  );
};
const OTHERS_AFTER = [3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

const Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const X = (v: number) => 160 + (v * 1600) / 120;
  const Y = 600;
  return (
    <>
      <Win to={a(4, 0)}>
        <Line1 x1={X(0)} y1={Y} x2={X(120)} y2={Y} start={a(0, 0.05)} />
        {f >= a(3, 0.1) && <div style={{ position: 'absolute', left: X(60), top: 250, width: X(120) - X(60) + 40, height: Y - 250 + 30, background: `${OK}1f`, borderRadius: 24, border: `4px solid ${OK}66`, opacity: ease(f, a(3, 0.1), 12) }} />}
        {range(16).map((i) => <Dot key={i} x={X(8 * i)} y={Y} r={17} color={OK} start={a(0, 0.12 + 0.045 * i)} fs={1}> </Dot>)}
        {[0, 8, 16, 56, 64, 112, 120].map((v) => (
          <Label key={v} x={X(v)} y={Y + 30} start={a(0, 0.3 + (v === 0 ? 0 : v === 8 ? 0.1 : v < 100 ? 0.2 : 0.3))} size={52} color={C.ink}>{v}</Label>
        ))}
        <div style={{ position: 'absolute', left: X(60) - 4, top: Y - 40, width: 8, height: 130, background: VIO, borderRadius: 4, opacity: ease(f, a(1, 0.2), 8) }} />
        <Label x={X(60)} y={Y + 92} start={a(1, 0.3)} size={56} color={VIO} weight={900}>60</Label>
        {range(8).map((i) => (
          <Arc key={i} xa={X(8 * i)} xb={X(120 - 8 * i)} y={Y - 20} h={0.2 * (X(120 - 8 * i) - X(8 * i)) - 10} start={i === 0 ? a(2, 0.2) : a(2, 0.45 + 0.04 * i)} color={VIO} w={5} />
        ))}
        <Eq x={960} y={110} start={a(3, 0.15)} tex={T`4096\div2=2048`} size={96} center />
      </Win>
      <Win from={a(4, 0)}>
        <Card x={90} y={300} w={820} h={260} start={a(4, 0.1)} color={GRN} />
        <Label x={500} y={350} start={a(4, 0.15)} w={740} size={60} weight={900} color={GRN}>Families</Label>
        <Label x={500} y={450} start={a(4, 0.2)} w={740} size={56}>one good per 8</Label>
        <Card x={1010} y={300} w={820} h={260} start={a(4, 0.35)} color={VIO} />
        <Label x={1420} y={350} start={a(4, 0.4)} w={740} size={60} weight={900} color={VIO}>Buckets</Label>
        <Label x={1420} y={450} start={a(4, 0.45)} w={740} size={56}>all 8 remainders level</Label>
      </Win>
    </>
  );
};

// -- Traps
const TrapWin: React.FC<{ from: number; to: number; letter: string; val: string; children: React.ReactNode }> = ({ from, to, letter, val, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 240, top: 160, width: 1440, height: 620, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <div style={{ position: 'absolute', left: 290, top: 190, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900 }}>{letter}: {val}</div>
    {children}
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const E = scene.frames + 30;
  return (
    <>
      <TrapWin from={a(0, 0)} to={a(1, 0)} letter="D" val="4096">
        <Label x={960} y={360} start={a(0, 0.3)} w={1300} size={64} weight={800}>every multiple of 8</Label>
        <Chip x={960} y={500} start={a(0, 0.55)} color={RED} soft center size={64}><span style={{ textDecoration: 'line-through', textDecorationThickness: 7 }}>sum &gt; 60</span></Chip>
        <Label x={960} y={630} start={a(0, 0.75)} w={1300} size={60} color={RED} weight={900}>forgot the over 60</Label>
      </TrapWin>
      <TrapWin from={a(1, 0)} to={a(3, 0)} letter="E" val="16384">
        <Eq x={960} y={350} start={a(1, 0.3)} tex={T`32768\div2=16384`} size={88} center />
        <Label x={960} y={480} start={a(1, 0.6)} w={1300} size={60} color={RED} weight={900}>forgot the multiple of 8</Label>
        <Label x={960} y={590} start={a(2, 0.15)} w={1300} size={56}>some sums are exactly 60</Label>
        <Label x={960} y={690} start={a(2, 0.55)} w={1300} size={56} color={RED} weight={900}>so fewer than 16384 are over 60</Label>
      </TrapWin>
      <TrapWin from={a(3, 0)} to={a(5, 0)} letter="B" val="2047">
        <EqSplit x={960} y={340} center size={84} parts={[[T`2047=2048`, a(3, 0.25)], [<Strike key="s" at={a(4, 0.7)}>−1</Strike>, a(3, 0.45)]]} />
        <Label x={960} y={490} start={a(3, 0.6)} w={1300} size={60} color={RED} weight={900}>took away one more set</Label>
        <Label x={960} y={610} start={a(4, 0.2)} w={1300} size={56}>empty set: sum 0, not over 60</Label>
      </TrapWin>
      <TrapWin from={a(5, 0)} to={E} letter="A" val="1024">
        <Eq x={960} y={360} start={a(5, 0.3)} tex={T`2048\div2=1024`} size={88} center />
        <Label x={960} y={500} start={a(5, 0.55)} w={1300} size={60} color={RED} weight={900}>halved one time too many</Label>
      </TrapWin>
    </>
  );
};

// -- Variant
const VX = { x0: 380, gap: 165, n: 8 };
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={170} start={a(0, 0.1)} w={1640} size={64} weight={800}>
        How many subsets of <Tex tex={T`\{1,2,\dots,8\}`} size={64} /> have a sum that is a <Mark on={a(0, 0.55)}>multiple of 4</Mark> and <Mark on={a(0, 0.8)}>greater than 18</Mark>?
      </Label>
      <Tokens {...VX} y={520} r={52} rings={[]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={150} start={-14} w={1800} size={52} weight={800}>
      Subsets of <Tex tex={T`\{1,\dots,8\}`} size={52} />: sum a multiple of 4 and over 18?
    </Label>
    <Tokens {...VX} y={320} r={46} rings={[]} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tokens {...VX} y={210} r={46} rings={[1, 2]} ringFrom={a(0, 0.1)} />
      <Win to={a(2, 0)}>
        {[0, 1, 2, 3].map((i) => (
          <Eq key={i} x={380 + 380 * i} y={360} start={a(0, 0.4 + 0.14 * i)} center tex={T`${TSETS[i]}\to${i}`} size={60} color={i === 0 ? C.ink : VIO} />
        ))}
        <Eq x={960} y={530} start={a(1, 0.2)} tex={T`2^{6}=64\text{ families}`} size={84} center />
        <Eq x={960} y={680} start={a(1, 0.6)} tex={T`64\text{ multiples of }4`} size={84} center />
      </Win>
      <Win from={a(2, 0)} to={a(3, 0)}>
        <Eq x={960} y={380} start={a(2, 0.1)} tex={T`1+2+\cdots+8=36=4\times9`} size={80} center />
        <Eq x={960} y={560} start={a(2, 0.55)} tex={T`18\div4=4.5\ \textcolor{#ef4343}{\boldsymbol{\times}}`} size={88} center />
      </Win>
      <Win from={a(3, 0)}>
        <EqSplit x={760} y={380} center size={110} parts={[[T`64\div2=`, a(3, 0.1)], [col(OK, '32'), a(3, 0.55)]]} />
        <Badge x={1500} y={500} value="32" start={lineEnd(scene, 3)} />
        <Confetti x={1500} y={500} start={lineEnd(scene, 3)} seed={11} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const X = (v: number) => 160 + (v * 1600) / 120;
  return (
    <>
      <Win to={a(1, 0)}>
        <Tokens ringFrom={-10} />
        <Eq x={960} y={330} start={a(0, 0.25)} tex={T`\text{sums }0,1,\dots,7\text{: once each}`} size={64} center />
        {range(8).map((j) => <Dot key={j} x={BX(j)} y={780} r={30} color={GRN} start={a(0, 0.55 + 0.04 * j)} fs={1}> </Dot>)}
        {range(8).map((j) => <div key={j} style={{ position: 'absolute', left: BX(j) - 55, top: 470 + 0, width: 110, height: 260, background: GRN, borderRadius: '18px 18px 0 0', opacity: 0.9 * ease(f, a(0, 0.6 + 0.03 * j), 10) }} />)}
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        <Line1 x1={X(0)} y1={600} x2={X(120)} y2={600} start={a(1, 0.05)} />
        <div style={{ position: 'absolute', left: X(60) - 4, top: 560, width: 8, height: 80, background: VIO, borderRadius: 4 }} />
        <Label x={X(60)} y={650} start={a(1, 0.1)} size={56} color={VIO} weight={900}>60</Label>
        <Dot x={X(32)} y={600} r={22} color={OK} start={a(1, 0.2)} fs={1}> </Dot>
        <Dot x={X(88)} y={600} r={22} color={AMB} start={a(1, 0.3)} fs={1}> </Dot>
        <Arc xa={X(32)} xb={X(88)} y={600} h={200} start={a(1, 0.4)} color={VIO} />
        <Chip x={960} y={190} start={a(1, 0.6)} color={VIO} center size={96}>÷ 2</Chip>
      </Win>
      <SignOff start={a(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-helpers': Helpers,
  'sol1-family': Family,
  'sol1-count': Count,
  'sol1-mirror': Mirror,
  'sol2-buckets': Buckets,
  'sol2-line': Line,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 15 tokens in two rows with a handful lit and the two conditions. No answer, no choices.
export const Thumb: React.FC = () => {
  const lit = SUBSET;
  const cell = (k: number) => (k <= 8 ? [40 + 82 * (k - 1), 70] : [40 + 82 * (k - 9), 170]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', 'It’s', <span key="a" style={{ color: RED }}>4096?</span>]}>
      <svg width={660} height={540} viewBox="0 0 660 540">
        {range(15).map((i) => {
          const k = i + 1;
          const [cx, cy] = cell(k);
          const on = lit.includes(k);
          return (
            <g key={k}>
              <circle cx={cx} cy={cy} r={37} fill={on ? GRN : '#fff'} stroke={on ? GRN : '#b9c0d0'} strokeWidth={5} />
              <text x={cx} y={cy + 15} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={44} fill={on ? '#fff' : C.ink}>{k}</text>
            </g>
          );
        })}
        <rect x={40} y={280} width={540} height={100} rx={50} fill="#fff" stroke={OK} strokeWidth={8} />
        <text x={310} y={348} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={54} fill={OK}>multiple of 8 ✓</text>
        <rect x={40} y={410} width={540} height={100} rx={50} fill={VIO} />
        <text x={310} y={478} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={62} fill="#fff">sum &gt; 60 ?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
