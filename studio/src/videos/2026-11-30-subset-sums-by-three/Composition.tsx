import { Fragment as Frag } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';

import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-subset-sums-by-three';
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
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

const AMB = '#f59e0b';
const RC = [GRN, VIO, AMB];
const rc = (n: number) => RC[n % 3];
const GREYL = '#eef0f6';

/** Number tile centred at (x, y). `col` undefined = neutral grey; `solid` fills it. */
const Tile: React.FC<{ x: number; y: number; n: number | string; size?: number; col?: string; solid?: boolean; o?: number; s?: number; ring?: boolean }> = ({ x, y, n, size = 110, col, solid = false, o = 1, s = 1, ring = false }) => {
  const c = col ?? GREY;
  const on = solid && col;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: on ? c : '#fff', border: `5px solid ${c}`, color: on ? '#fff' : col ? c : C.ink,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.55), fontWeight: 900, opacity: o, transform: `scale(${s})`, boxShadow: ring ? `0 0 0 8px ${c}55` : '0 3px 10px rgba(30,40,80,0.08)' }}>
      {n}
    </div>
  );
};
/** Inline tile for EqSplit rows. */
const itl = (n: number | string, col: string, solid = true, size = 84) => (
  <span style={{ display: 'inline-flex', width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: solid ? col : '#fff', border: `5px solid ${col}`, color: solid ? '#fff' : col, alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.58), fontWeight: 900 }}>{n}</span>
);

/** A tile that slides from p0 to p1 (and takes colour `col` when it starts). */
const MoveTile: React.FC<{ n: number; p0: P; p1: P; start: number; dur?: number; col?: string; size?: number; recolor?: boolean }> = ({ n, p0, p1, start, dur = 22, col, size = 110, recolor = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const x = p0[0] + (p1[0] - p0[0]) * p;
  const y = p0[1] + (p1[1] - p0[1]) * p - 40 * Math.sin(Math.PI * p);
  const c = recolor && f >= start + 4 ? (col ?? rc(n)) : undefined;
  return <Tile x={x} y={y} n={n} size={size} col={c} solid={!!c} />;
};

const rowX = (i: number, n = 12, pitch = 130) => 960 - ((n - 1) * pitch) / 2 + i * pitch;
const rowOf = (n: number, y: number, size = 110, pitch = 130): P[] => Array.from({ length: n }, (_, i) => [rowX(i, n, pitch), y]);

/** Piles: bars with heights h[i], centred at xs, bottom at base. */
const Piles: React.FC<{ h: number[]; base?: number; xs?: number[]; w?: number; labels?: boolean; lead?: number; labelTex?: string[]; start?: number; end?: number }> = ({ h, base = 730, xs = [480, 960, 1440], w = 300, labels = true, lead = 0, labelTex, start = -14, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {xs.map((x, i) => (
        <Frag key={i}>
          <div style={{ position: 'absolute', left: x - w / 2, top: base - h[i], width: w, height: h[i], background: RC[i], borderRadius: '22px 22px 0 0', opacity: 0.92 }} />
          {i === 0 && lead > 0 && <div style={{ position: 'absolute', left: x - w / 2, top: base - h[i], width: w, height: lead, background: `repeating-linear-gradient(45deg, #ffffff55, #ffffff55 10px, transparent 10px, transparent 20px)`, borderRadius: '22px 22px 0 0', border: '4px solid #fff' }} />}
          {labels && (
            <div style={{ position: 'absolute', left: x - 200, top: base + 8, width: 400, textAlign: 'center', color: RC[i], fontWeight: 900 }}>
              <Tex tex={labelTex ? labelTex[i] : T`\text{sum}\equiv ${i}`} size={52} />
            </div>
          )}
        </Frag>
      ))}
      <div style={{ position: 'absolute', left: xs[0] - w / 2 - 20, top: base, width: xs[2] - xs[0] + w + 40, height: 6, background: C.line }} />
    </div>
  );
};

const lineStart = (s: Scene, i: number, t = 0) => at(s, i, t);

const Hint: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; children: React.ReactNode; color?: string; size?: number }> = ({ x, y, start, end = INF, w, children, color = C.ink, size = 52 }) => (
  <Label x={x} y={y} start={start} end={end} w={w} color={color} size={size}>{children}</Label>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const xs = [480, 960, 1440];
  const tilesP = rowOf(12, 190);
  const ex: { txt: string; from: number; src: P; pile: number }[] = [
    { txt: '{1, 2}', from: a(0, 0.12), src: [tilesP[0][0] + 65, 300], pile: 0 },
    { txt: '{4}', from: a(0, 0.34), src: [tilesP[3][0], 300], pile: 1 },
    { txt: '{5}', from: a(0, 0.56), src: [tilesP[4][0], 300], pile: 2 },
    { txt: '{ }', from: a(0, 0.78), src: [960, 300], pile: 0 },
  ];
  const land = (e: { from: number }) => ease(f, e.from, 22);
  const cnt = [0, 0, 0];
  ex.forEach((e) => (cnt[e.pile] += land(e)));
  const grow = ease(f, a(1, 0.15), 24);
  const h = [cnt[0] * 70 + grow * 150, cnt[1] * 70 + grow * 130, cnt[2] * 70 + grow * 110];
  return (
    <>
      {tilesP.map(([x, y], i) => <Tile key={i} x={x} y={y} n={i + 1} />)}
      <Piles h={h} />
      {ex.map((e, i) => {
        const p = land(e);
        if (f < e.from || p >= 1) return null;
        const tx = xs[e.pile], ty = 730 - (e.pile === 0 ? h[0] : h[e.pile]) - 40;
        return (
          <div key={i} style={{ position: 'absolute', left: e.src[0] + (tx - e.src[0]) * p, top: e.src[1] + (ty - e.src[1]) * p, transform: 'translate(-50%,-50%)' }}>
            <span style={{ display: 'inline-block', background: '#fff', border: `4px solid ${RC[e.pile]}`, color: RC[e.pile], borderRadius: 999, padding: '4px 24px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{e.txt}</span>
          </div>
        );
      })}
      <Label x={720} y={500} start={a(1, 0.45)} size={110} weight={900} color={RED}>≠</Label>
      <Label x={1200} y={500} start={a(1, 0.55)} size={110} weight={900} color={RED}>≠</Label>
    </>
  );
};

const CHOICES = ['86', '1365', '1375', '1376', '1456'];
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
        const right = win && i === 3;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 150, top: y, width: 300, boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, background: right ? OK : '#fff', color: right ? '#fff' : C.ink,
            border: `6px solid ${right ? OK : flash > 0.05 ? VIO : C.line}`, borderRadius: 26, padding: '12px 0', fontSize: size, fontWeight: 900, opacity: win && !right ? 0.4 : 1, transform: `scale(${p * (1 + 0.12 * flash + (right ? 0.1 * pop(f, hit!) : 0))})`, boxShadow: flash > 0.05 ? `0 0 0 ${8 * flash}px ${VIO}44` : '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: right ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {rowOf(12, 190, 80, 130).map(([x, y], i) => <Tile key={i} x={x} y={y} n={i + 1} />)}
      <Label x={960} y={320} start={-10} w={1640} size={64} weight={800}>
        How many subsets of <Tex tex={T`\{1,2,3,\dots,12\}`} size={64} />, including the <Mark on={a(1, 0.45)}>empty set</Mark>, have a sum <Mark on={a(1, 0.8)}>divisible by 3</Mark>?
      </Label>
      <ChoiceRow y={600} start={(i) => (i < 2 ? a(2, 0.08 + i * 0.5) : i < 4 ? a(3, 0.08 + (i - 2) * 0.5) : a(4, 0.1))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ex = ['{ }', '{5}', '{2, 7, 11}', '{1, …, 12}'];
  const exX = [320, 700, 1110, 1590];
  const tp = rowOf(12, 400);
  const inn = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1];
  return (
    <>
      <Win to={a(1, 0)}>
        {ex.map((t, i) => <Chip key={i} x={exX[i]} y={230} start={a(0, 0.2 + i * 0.18)} color={VIO} soft center>{t}</Chip>)}
        <Label x={960} y={420} start={a(0, 0.15)} w={1500} size={60} color={GREY}>any group, from none to all twelve</Label>
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        {tp.map(([x, y], i) => {
          const t = a(1, 0.1 + i * 0.03);
          const flip = ease(f, t, 10);
          const on = inn[i] && f >= t + 8;
          return (
            <Frag key={i}>
              <Tile x={x} y={y} n={i + 1} col={on ? VIO : undefined} solid={!!on} o={0.35 + 0.65 * ease(f, a(1, 0), 10)} />
              <div style={{ position: 'absolute', left: x - 50, top: y + 70, width: 100, textAlign: 'center', fontSize: 48, fontWeight: 900, color: on ? VIO : GREY, opacity: flip }}>{on ? 'in' : 'out'}</div>
            </Frag>
          );
        })}
        <Eq x={960} y={540} start={a(1, 0.55)} end={a(2, 0)} tex={T`2\times2\times\cdots\times2=2^{12}=4096`} size={76} center />
      </Win>
      <Win from={a(2, 0)}>
        <Eq x={960} y={150} start={a(2, 0)} tex={T`2^{12}=4096`} size={70} center color={GREY} />
        <Label x={960} y={300} start={a(2, 0.05)} w={1500} size={70} weight={800}>Count the sums <Mark on={a(2, 0.15)}>divisible by 3</Mark></Label>
        <EqSplit x={960} y={470} center parts={[['\\{\\ \\}', a(2, 0.55)], [T`\to`, a(2, 0.65)], [tile(OK, 'sum 0'), a(2, 0.7)], [col(OK, T`\checkmark\ \text{counts}`), a(2, 0.85)]]} size={72} />
      </Win>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; q: React.ReactNode; tiles: number; choices: boolean }> = ({ scene, q, tiles, choices }) => (
  <>
    <Label x={960} y={140} start={-14} w={1700} size={52} weight={800}>{q}</Label>
    {choices && <ChoiceRow y={225} start={() => -10} size={52} />}
    {!choices && rowOf(tiles, 255, 100, 130).map(([x, y], i) => <Tile key={i} x={x} y={y} n={i + 1} size={100} />)}
    <Countdown scene={scene} seconds={5} x={960} y={590} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} q={<>Subsets of <Tex tex={T`\{1,\dots,12\}`} size={52} /> with a sum divisible by 3?</>} tiles={12} choices />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} q={<>Subsets of <Tex tex={T`\{1,\dots,9\}`} size={52} /> with a sum divisible by 3?</>} tiles={9} choices={false} />;

// -- Solution 1
const ROWY = [340, 490, 640];
const ROWX = (k: number) => 640 + 160 * k;
const GROUPS = [[3, 6, 9, 12], [1, 4, 7, 10], [2, 5, 8, 11]];

const Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const top = rowOf(12, 190);
  const ls = [a(1, 0.12), a(2, 0.1), a(3, 0.1)];
  return (
    <>
      {GROUPS.map((g, r) =>
        g.map((n, k) => <MoveTile key={n} n={n} p0={top[n - 1]} p1={[ROWX(k), ROWY[r]]} start={ls[r] + k * 9} />),
      )}
      {GROUPS.map((_, r) => (
        <Label key={r} x={330} y={ROWY[r] - 30} start={ls[r]} size={56} color={RC[r]} weight={900}>
          <Tex tex={T`r=${r}`} size={60} />
        </Label>
      ))}
      {GROUPS.map((_, r) => <Chip key={r} x={1420} y={ROWY[r] - 38} start={a(3, 0.9)} color={RC[r]} center size={52}>4</Chip>)}
      <Label x={960} y={742} start={a(3, 0.93)} size={64} weight={900}>
        <span style={{ color: GRN }}>4</span> | <span style={{ color: VIO }}>4</span> | <span style={{ color: AMB }}>4</span> numbers
      </Label>
    </>
  );
};

const Free: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = GROUPS[0];
  return (
    <>
      <Win to={a(1, 0.0)}>
        <EqSplit x={160} y={170} parts={[[itl(1, VIO), a(0, 0.1)], ['+', a(0, 0.1)], [itl(5, AMB), a(0, 0.15)], [T`=6`, a(0, 0.3)], [tile(GRN, '≡ 0'), a(0, 0.4)]]} size={72} />
        <EqSplit x={160} y={330} parts={[[T`6`, a(0, 0.55)], ['+', a(0, 0.55)], [itl(9, GRN), a(0, 0.6)], [T`=15`, a(0, 0.75)], [tile(GRN, '≡ 0'), a(0, 0.85)]]} size={72} />
        <Label x={960} y={520} start={a(0, 0.85)} w={1500} size={56} color={GRN}>adding 9 kept the remainder</Label>
      </Win>
      <Win from={a(1, 0)}>
        {g.map((n, k) => {
          const t = a(1, 0.15 + k * 0.08);
          const on = [1, 0, 1, 1][k];
          const x = 520 + 190 * k;
          return (
            <Frag key={n}>
              <Tile x={x} y={300} n={n} col={GRN} solid={!!on && f > t} o={0.4 + 0.6 * ease(f, t - 10, 8)} />
              <div style={{ position: 'absolute', left: x - 55, top: 375, width: 110, height: 52, borderRadius: 26, background: on && f > t ? GRN : GREYL, opacity: ease(f, t - 10, 8) }}>
                <div style={{ position: 'absolute', top: 6, left: on && f > t ? 62 : 6, width: 40, height: 40, borderRadius: 20, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,.2)' }} />
              </div>
            </Frag>
          );
        })}
        <Label x={960} y={470} start={a(1, 0.2)} w={1500} size={56} color={GRN}>each one: in or out, freely</Label>
        <Eq x={960} y={600} start={a(1, 0.6)} tex={col(GRN, T`2\times2\times2\times2=2^4=16`)} size={80} center />
      </Win>
    </>
  );
};

const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; start: number }> = ({ x1, x2, y, color, start }) => {
  const f = useCurrentFrame();
  const m = (x1 + x2) / 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} Q ${x1} ${y + 26} ${m - 20} ${y + 26} L ${m} ${y + 40} L ${m + 20} ${y + 26} Q ${x2} ${y + 26} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 18)} />
    </svg>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const px = (k: number) => 300 + 125 * k;
  const ax = (k: number) => 1130 + 125 * k;
  return (
    <>
      {GROUPS[1].map((n, k) => <Tile key={n} x={px(k)} y={190} n={n} size={100} col={VIO} solid />)}
      {GROUPS[2].map((n, k) => <Tile key={n} x={ax(k)} y={190} n={n} size={100} col={AMB} solid />)}
      <Brace x1={px(0) - 50} x2={px(3) + 50} y={260} color={VIO} start={a(0, 0.35)} />
      <Brace x1={ax(0) - 50} x2={ax(3) + 50} y={260} color={AMB} start={a(0, 0.55)} />
      <Label x={px(1.5)} y={318} start={a(0, 0.45)} size={52} color={VIO} weight={900}>x numbers (rem 1)</Label>
      <Label x={ax(1.5)} y={318} start={a(0, 0.65)} size={52} color={AMB} weight={900}>y numbers (rem 2)</Label>
      <Eq x={960} y={410} start={a(1, 0.15)} tex={T`x\cdot\textcolor{#7b61ff}{1}+y\cdot\textcolor{#f59e0b}{2}=x+2y`} size={58} center />
      <Eq x={960} y={500} start={a(2, 0.2)} tex={T`x+2y\ \textcolor{#8d9ab3}{-\,3y}\ =\ x-y`} size={58} center />
      <Label x={1650} y={510} start={a(2, 0.55)} size={48} color={GREY}>3y: multiple of 3</Label>
      <Card x={380} y={590} w={1160} h={96} start={a(3, 0.15)} color={VIO} />
      <Eq x={960} y={600} start={a(3, 0.25)} tex={T`x=y\quad\text{or}\quad x-y=\pm3`} size={58} center />
      <EqSplit x={400} y={725} parts={[[itl(1, VIO, true, 72), a(4, 0.1)], ['+', a(4, 0.1)], [itl(2, AMB, true, 72), a(4, 0.15)], [T`=3`, a(4, 0.25)], [col(OK, T`\checkmark`), a(4, 0.3)]]} size={56} />
      <EqSplit x={1020} y={725} parts={[[itl(1, VIO, true, 72), a(4, 0.5)], ['+', a(4, 0.5)], [itl(1, VIO, true, 72), a(4, 0.55)], ['+', a(4, 0.55)], [itl(1, VIO, true, 72), a(4, 0.6)], [T`=3`, a(4, 0.7)], [col(OK, T`\checkmark`), a(4, 0.75)]]} size={56} />
    </>
  );
};

/** n×n table of picks: rows x (purple), columns y (amber). */
const BC = [1, 4, 6, 4, 1];
const Table: React.FC<{ n: number; x0: number; y0: number; cw: number; ch: number; bc: number[]; at: (x: number, y: number) => number; hdr: number; hi?: [number, number][]; hiOn?: number; hiOff?: number }> = ({ n, x0, y0, cw, ch, bc, at: when, hdr, hi = [], hiOn = 0, hiOff = INF }) => {
  const f = useCurrentFrame();
  const valid = (x: number, y: number) => x === y || Math.abs(x - y) === 3;
  const cells: React.ReactNode[] = [];
  for (let x = 0; x < n; x++)
    for (let y = 0; y < n; y++) {
      const v = valid(x, y);
      const t = v ? when(x, y) : INF;
      const filled = f >= t;
      const diag = x === y;
      cells.push(
        <div key={`${x}${y}`} style={{ position: 'absolute', left: x0 + y * cw, top: y0 + x * ch, width: cw - 8, height: ch - 8, boxSizing: 'border-box', borderRadius: 16, background: !v ? GREYL : filled ? (diag ? 'rgba(12,194,129,0.22)' : 'rgba(123,97,255,0.2)') : '#fff', border: `4px solid ${!v ? GREYL : filled ? (diag ? GRN : VIO) : C.line}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: diag ? GRN : VIO, transform: filled ? `scale(${0.85 + 0.15 * pop(f, t)})` : undefined }}>
          {filled ? bc[x] * bc[y] : ''}
        </div>,
      );
    }
  const hl = hi.length > 0 && f >= hiOn && f < hiOff;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, hdr, 10) }}>
      {bc.map((c, k) => (
        <Frag key={k}>
          <div style={{ position: 'absolute', left: x0 + k * cw - 4, top: y0 - 118, width: cw, textAlign: 'center', fontSize: 48, fontWeight: 900, color: AMB, lineHeight: 1.1 }}>y={k}<br /><span style={{ color: C.ink, fontSize: 56, background: hl && hi.some((h) => h[1] === k) ? '#fde68a' : 'transparent', borderRadius: 10, padding: '0 10px' }}>{c}</span></div>
          <div style={{ position: 'absolute', left: x0 - 250, top: y0 + k * ch + 2, width: 240, textAlign: 'right', fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>x={k} <span style={{ color: C.ink, fontSize: 56, background: hl && hi.some((h) => h[0] === k) ? '#ddd6fe' : 'transparent', borderRadius: 10, padding: '0 10px' }}>{c}</span></div>
        </Frag>
      ))}
      {cells}
    </div>
  );
};

const TableScene: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const when = (x: number, y: number) => {
    if (x === y) return x === 0 ? a(1, 0.45) : x === 1 ? a(1, 0.75) : x === 2 ? a(2, 0.05) : x === 3 ? a(2, 0.45) : a(2, 0.8);
    if (x === 0 && y === 3) return a(3, 0.4);
    if (x === 3 && y === 0) return a(3, 0.8);
    if (x === 1 && y === 4) return a(4, 0.2);
    return a(4, 0.6);
  };
  const W = (i: number, children: React.ReactNode) => <Win from={a(i, 0)} to={a(i + 1, 0)}>{children}</Win>;
  return (
    <>
      <Table n={5} x0={400} y0={300} cw={130} ch={96} bc={BC} at={when} hdr={a(0, 0.05)} hi={[[2, 2], [3, 3]]} hiOn={a(0, 0.15)} hiOff={a(1, 0)} />
      {W(0, <>
        <Label x={1500} y={330} start={a(0, 0.3)} size={52} color={C.ink} w={700}>pick 2 of 4:</Label>
        <Eq x={1500} y={385} start={a(0, 0.35)} tex={T`\dbinom{4}{2}=6`} size={64} center />
        <Label x={1500} y={575} start={a(0, 0.75)} size={52} w={700}>pick 3 of 4:</Label>
        <Eq x={1500} y={640} start={a(0, 0.8)} tex={T`\dbinom{4}{3}=4`} size={64} center />
      </>)}
      {W(1, <>
        <Eq x={1480} y={350} start={a(1, 0.4)} tex={T`1\times1=1`} size={64} center color={GRN} />
        <Eq x={1480} y={470} start={a(1, 0.7)} tex={T`4\times4=16`} size={64} center color={GRN} />
      </>)}
      {W(2, <>
        <Eq x={1480} y={330} start={a(2, 0.05)} tex={T`6\times6=36`} size={64} center color={GRN} />
        <Eq x={1480} y={450} start={a(2, 0.4)} tex={T`4\times4=16`} size={64} center color={GRN} />
        <Eq x={1480} y={570} start={a(2, 0.75)} tex={T`1\times1=1`} size={64} center color={GRN} />
      </>)}
      {W(3, <>
        <Eq x={1480} y={400} start={a(3, 0.35)} tex={T`1\times4=4`} size={64} center color={VIO} />
        <Eq x={1480} y={520} start={a(3, 0.75)} tex={T`4\times1=4`} size={64} center color={VIO} />
      </>)}
      {W(4, <>
        <Eq x={1480} y={400} start={a(4, 0.15)} tex={T`4\times1=4`} size={64} center color={VIO} />
        <Eq x={1480} y={520} start={a(4, 0.55)} tex={T`1\times4=4`} size={64} center color={VIO} />
      </>)}
      <Win from={a(5, 0)}>
        <Eq x={1480} y={330} start={a(5, 0.08)} tex={col(GRN, T`1+16+36+16+1=70`)} size={52} center />
        <Eq x={1480} y={450} start={a(5, 0.35)} tex={col(VIO, T`4+4+4+4=16`)} size={52} center />
        <Eq x={1480} y={580} start={a(5, 0.62)} tex={T`70+16=86`} size={72} center />
      </Win>
    </>
  );
};

const AnswerS1: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={420} y={250} w={300} h={160} tex={col(GRN, '16')} start={a(0, 0.1)} color={GRN} size={100} />
      <Label x={420} y={355} start={a(0, 0.15)} size={48} color={GRN}>free choices</Label>
      <Label x={690} y={215} start={a(0, 0.5)} size={90}>×</Label>
      <Box x={960} y={250} w={300} h={160} tex={col(VIO, '86')} start={a(0, 0.55)} color={VIO} size={100} />
      <Label x={960} y={355} start={a(0, 0.6)} size={48} color={VIO}>balanced picks</Label>
      <Label x={1230} y={215} start={a(1, 0.45)} size={90}>=</Label>
      <Box x={1560} y={250} w={400} h={160} tex={col(OK, '1376')} start={a(1, 0.5)} color={OK} size={100} />
      <Chime start={lineEnd(scene, 1)} />
      <ChoiceRow y={520} start={(i) => a(1, 0.55 + i * 0.03)} hit={a(1, 0.85)} />
      <Confetti x={1560} y={250} start={a(1, 0.55)} seed={3} />
    </>
  );
};

// -- Solution 2
const bx = (i: number, count = 12) => {
  const nb = count / 3;
  const left = 960 - (count * 118 + (nb - 1) * 56) / 2 + 59;
  return left + 118 * i + 56 * Math.floor(i / 3);
};
const BY = 190;
const BlockFrames: React.FC<{ count?: number; start: number; lit?: (b: number) => number }> = ({ count = 12, start, lit }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count / 3 }, (_, b) => {
        const on = lit ? f >= lit(b) : true;
        const p = lit ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lit(b)) / 24))) : 0;
        return (
          <div key={b} style={{ position: 'absolute', left: bx(b * 3, count) - 66, top: BY - 66, width: 3 * 118 - 8 + 40, height: 132, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${on && lit ? OK : C.line}`, background: on && lit ? `rgba(33,196,93,${0.10 + 0.15 * p})` : 'transparent', opacity: ease(f, start, 12), transform: `scale(${1 + 0.04 * p})` }} />
        );
      })}
    </>
  );
};

const SubCard: React.FC<{ x: number; y: number; txt: string; sum: number; start: number; sumAt: number; colorAt: number }> = ({ x, y, txt, sum, start, sumAt, colorAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const c = f >= colorAt ? rc(sum) : GREY;
  return (
    <div style={{ position: 'absolute', left: x - 190, top: y, width: 380, height: 142, boxSizing: 'border-box', background: '#fff', borderRadius: 24, border: `5px solid ${f >= colorAt ? c : C.line}`, textAlign: 'center', opacity: ease(f, start, 8), transform: `scale(${0.9 + 0.1 * pop(f, start)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 50, fontWeight: 900, marginTop: 4, whiteSpace: 'nowrap' }}>{txt}</div>
      <div style={{ fontSize: 48, fontWeight: 900, color: c, opacity: ease(f, sumAt, 8), whiteSpace: 'nowrap' }}>sum {sum}</div>
    </div>
  );
};

const Block: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const top = rowOf(12, 190);
  const subs = ['{ }', '{1}', '{2}', '{3}', '{1, 2}', '{1, 3}', '{2, 3}', '{1, 2, 3}'];
  const sums = [0, 1, 2, 3, 3, 4, 5, 6];
  const sx = [330, 750, 1170, 1590];
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => <MoveTile key={i} n={i + 1} p0={top[i]} p1={[bx(i), BY]} start={a(0, 0.2) + i * 3} size={100} />)}
      <BlockFrames start={a(0, 0.55)} />
      {subs.map((s, i) => (
        <SubCard key={i} x={sx[i % 4]} y={i < 4 ? 290 : 450} txt={s} sum={sums[i]} start={a(1, 0.25 + i * 0.07)} sumAt={a(2, 0.15 + i * 0.09)} colorAt={a(3, 0.05)} />
      ))}
      <Chip x={300} y={640} start={a(3, 0.3)} color={GRN} center size={52}>≡ 0 : 4</Chip>
      <Chip x={700} y={640} start={a(3, 0.55)} color={VIO} center size={52}>≡ 1 : 2</Chip>
      <Chip x={1100} y={640} start={a(3, 0.75)} color={AMB} center size={52}>≡ 2 : 2</Chip>
      <Eq x={1560} y={625} start={a(3, 0.85)} tex={T`(\textcolor{#0cc281}{4},\textcolor{#7b61ff}{2},\textcolor{#f59e0b}{2})`} size={80} center />
    </>
  );
};

const TUP = (p: number[], q: number[]) => T`(\textcolor{#0cc281}{${p[0]}},\textcolor{#7b61ff}{${p[1]}},\textcolor{#f59e0b}{${p[2]}})`;

const Lead: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ld = 60 * ease(f, a(2, 0.35), 18) + 60 * ease(f, a(2, 0.6), 18);
  return (
    <>
      <EqSplit x={960} y={150} center parts={[[TUP([4, 2, 2], []), a(0, 0.05)], ['=', a(0, 0.3)], [TUP([2, 2, 2], []), a(0, 0.35)], ['+', a(0, 0.65)], [TUP([2, 0, 0], []), a(0, 0.7)]]} size={84} />
      <Win from={a(1, 0)}>
        <Piles h={[170 + ld, 170, 170]} base={760} lead={ld} start={a(1, 0)} labelTex={[T`\equiv 0`, T`\equiv 1`, T`\equiv 2`]} />
      </Win>
      <Chip x={960} y={300} start={a(1, 0.1)} end={a(2, 0)} color={VIO} soft center size={52}>one subset, sum ≡ r</Chip>
      <Arr a={[900, 395]} b={[500, 560]} start={a(1, 0.35)} end={a(2, 0)} />
      <Arr a={[960, 395]} b={[960, 560]} start={a(1, 0.45)} end={a(2, 0)} />
      <Arr a={[1020, 395]} b={[1420, 560]} start={a(1, 0.55)} end={a(2, 0)} />
      <Label x={1500} y={420} start={a(1, 0.7)} end={a(2, 0)} size={56} color={OK} weight={900}>twice into each pile</Label>
      <Chip x={960} y={300} start={a(2, 0.15)} color={GRN} center size={56}>the extra 2: lead × 2</Chip>
    </>
  );
};

const RunS: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const ts = [0.35, 0.55, 0.72, 0.9];
  const lead = [1, 2, 4, 8, 16];
  const LX = (j: number) => 420 + 270 * j;
  const REM = [1, 2, 0];
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => <Tile key={i} x={bx(i)} y={BY} n={i + 1} size={100} col={rc(i + 1)} solid />)}
      <BlockFrames start={-10} lit={(b) => a(2, ts[b])} />
      {Array.from({ length: 4 }, (_, b) => (
        <EqSplit key={b} x={bx(b * 3 + 1) - 90} y={265} parts={REM.map((r, k) => [<span key={k} style={{ color: RC[r], fontSize: 54, fontWeight: 900 }}>{r}</span>, a(0, 0.25 + 0.1 * b)] as Part)} />
      ))}
      <Label x={960} y={340} start={a(0, 0.7)} end={a(1, 0)} size={52} color={GREY}>remainders in every block: 1, 2, 0</Label>
      <Label x={960} y={340} start={a(1, 0.1)} end={a(2, 0)} size={56}>start: only <b>{'{ }'}</b>, in pile ≡ 0</Label>
      <Label x={150} y={495} start={a(1, 0.45)} size={54} weight={900} center>lead</Label>
      {lead.map((v, j) => (
        <Frag key={j}>
          <Box x={LX(j)} y={535} w={210} h={120} tex={col(j === 0 ? GREY : GRN, String(v))} start={j === 0 ? a(1, 0.5) : a(2, ts[j - 1] + 0.02)} color={j === 0 ? GREY : GRN} size={80} />
          {j > 0 && <Label x={LX(j) - 135} y={415} start={a(2, ts[j - 1])} size={52} color={GRN} weight={900}>×2</Label>}
        </Frag>
      ))}
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const xs = [220, 450, 680];
  const hs = [300 + 90, 300, 300];
  const labs = [T`n+16`, T`n`, T`n`];
  return (
    <>
      <Piles h={hs} xs={xs} w={170} base={750} labelTex={[T`\equiv 0`, T`\equiv 1`, T`\equiv 2`]} lead={90} start={a(0, 0.1)} />
      {xs.map((x, i) => <Eq key={i} x={x} y={750 - hs[i] - 85} start={a(0, 0.25 + 0.1 * i)} tex={col(RC[i], labs[i])} size={60} center />)}
      <Eq x={1440} y={150} start={a(0, 0.5)} tex={T`3n+16=4096`} size={78} center />
      <Eq x={1440} y={290} start={a(1, 0.1)} tex={T`3n=4080`} size={78} center />
      <Eq x={1440} y={420} start={a(1, 0.5)} tex={T`n=1360`} size={78} center />
      <Card x={1060} y={540} w={760} h={120} start={a(2, 0.45)} color={OK} />
      <Eq x={1440} y={555} start={a(2, 0.5)} tex={col(OK, T`16+1360=1376`)} size={72} center />
      <Chime start={lineEnd(scene, 2)} />
      <Confetti x={1440} y={600} start={a(2, 0.55)} seed={5} />
      <Chip x={1440} y={730} start={a(3, 0.25)} color={VIO} soft center size={48}>repeating blocks of remainders</Chip>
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
      <TrapWin from={a(0, 0)} to={a(2, 0)} letter="A" val="86">
        <Label x={960} y={360} start={a(0, 0.3)} w={1300} size={64} color={RED} weight={900}>forgot the free ×16</Label>
        <Eq x={960} y={510} start={a(1, 0.3)} tex={col(OK, T`86\times16=1376`)} size={96} center />
        <Label x={960} y={650} start={a(1, 0.55)} w={1300} size={52} color={OK}>multiples of 3 ride along</Label>
      </TrapWin>
      <TrapWin from={a(2, 0)} to={a(4, 0)} letter="B" val="1365">
        <Eq x={960} y={360} start={a(2, 0.35)} tex={T`4096\div3\approx1365.3\ \to\ 1365`} size={74} center />
        <Label x={960} y={510} start={a(3, 0.3)} w={1300} size={64} color={RED} weight={900}>the piles aren't equal</Label>
        <Eq x={960} y={620} start={a(3, 0.6)} tex={col(RED, T`\text{lead}=16`)} size={80} center />
      </TrapWin>
      <TrapWin from={a(4, 0)} to={a(5, 0)} letter="C" val="1375">
        <Eq x={960} y={360} start={a(4, 0.15)} tex={T`1376-1=1375`} size={84} center />
        <Label x={960} y={480} start={a(4, 0.25)} w={1300} size={60} color={RED} weight={900}>dropped the empty set</Label>
        <EqSplit x={960} y={620} center parts={[['\\{\\ \\}', a(4, 0.55)], [T`\to`, a(4, 0.6)], [tile(OK, 'sum 0'), a(4, 0.65)], [col(OK, T`\checkmark\ \text{counts}`), a(4, 0.75)]]} size={72} />
      </TrapWin>
      <TrapWin from={a(5, 0)} to={E} letter="E" val="1456">
        <Eq x={960} y={360} start={a(5, 0.3)} tex={T`(4096-1456)\div2=1320\ \text{each}`} size={70} center />
        <Eq x={960} y={540} start={a(6, 0.3)} tex={col(RED, T`\text{lead}=1456-1320=136\ne16`)} size={70} center />
        <Label x={960} y={660} start={a(6, 0.55)} w={1300} size={52} color={GREY}>too big</Label>
      </TrapWin>
    </>
  );
};

// -- Variant
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={190} start={a(0, 0.1)} w={1600} size={68} weight={800}>
        How many subsets of <Tex tex={T`\{1,2,\dots,9\}`} size={68} /> have a sum <Mark on={a(0, 0.6)}>divisible by 3</Mark>?
      </Label>
      {rowOf(9, 480, 110, 150).map(([x, y], i) => <Tile key={i} x={x} y={y} n={i + 1} />)}
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const B3 = [1, 3, 3, 1];
  const when = (x: number, y: number) => (x === y ? a(1, [0.12, 0.26, 0.4, 0.52][x]) : x === 0 ? a(1, 0.65) : a(1, 0.73));
  return (
    <>
      <Win to={a(3, 0)}>
        {[3, 6, 9].map((n, k) => <Tile key={n} x={300 + 125 * k} y={190} n={n} size={100} col={GRN} solid />)}
        <Eq x={780} y={160} start={a(0, 0.5)} tex={col(GRN, T`2^3=8`)} size={80} />
        <Table n={4} x0={480} y0={430} cw={130} ch={88} bc={[1, 3, 3, 1]} at={when} hdr={a(1, 0)} />
        <Eq x={1500} y={450} start={a(1, 0.82)} tex={T`1+9+9+1+1+1=22`} size={52} center />
        <Eq x={1450} y={560} start={a(2, 0.1)} tex={T`8\times22=`} size={84} center />
        <Eq x={1450} y={660} start={a(2, 0.55)} tex={col(OK, '176')} size={110} center />
        <Chime start={lineEnd(scene, 2)} />
        <Confetti x={1450} y={700} start={a(2, 0.6)} seed={9} />
      </Win>
      <Win from={a(3, 0)}>
        {Array.from({ length: 9 }, (_, i) => <Tile key={i} x={bx(i, 9)} y={BY} n={i + 1} size={100} col={rc(i + 1)} solid />)}
        <BlockFrames count={9} start={a(3, 0.05)} lit={(b) => a(3, 0.25 + 0.15 * b)} />
        <Label x={150} y={400} start={a(3, 0.2)} size={54} weight={900}>lead</Label>
        {[1, 2, 4, 8].map((v, j) => (
          <Box key={j} x={430 + 270 * j} y={440} w={210} h={120} tex={col(GRN, String(v))} start={a(3, 0.2 + 0.15 * j)} color={GRN} size={80} />
        ))}
        <Eq x={960} y={580} start={a(3, 0.55)} tex={T`3n+8=512\ \Rightarrow\ n=168`} size={64} center />
        <Eq x={960} y={690} start={a(3, 0.8)} tex={T`(\textcolor{#0cc281}{176},\textcolor{#7b61ff}{168},\textcolor{#f59e0b}{168})`} size={80} center />
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={210} y={200} w={1500} h={430} start={a(0, 0)} color={VIO} />
      <div style={{ position: 'absolute', left: 210, top: 230, width: 1500, textAlign: 'center', ...fadeUp(f, a(0, 0.05)) }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: VIO, letterSpacing: 2 }}>KEY IDEA</div>
        <div style={{ fontSize: 78, fontWeight: 900, lineHeight: 1.15, marginTop: 20 }}>Sort by remainder.</div>
        <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.2, marginTop: 24, opacity: ease(f, a(0, 0.4), 12) }}>
          <span style={{ color: GRN }}>Multiples of 3 are free</span>, the rest must cancel.
        </div>
      </div>
      <SignOff start={a(1, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-sort': Sort,
  'sol1-free': Free,
  'sol1-rule': Rule,
  'sol1-table': TableScene,
  'sol1-answer': AnswerS1,
  'sol2-block': Block,
  'sol2-lead': Lead,
  'sol2-run': RunS,
  'sol2-solve': Solve,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three remainder rows of tiles, three unequal piles and a "?". No numbers on piles, no answer.
export const Thumb: React.FC = () => {
  const rows = GROUPS;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Just', <span key="a" style={{ color: RED }}>One</span>, <span key="b"><span style={{ color: RED }}>Third</span>?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        {rows.map((g, r) =>
          g.map((n, k) => (
            <g key={n}>
              <rect x={6 + 80 * k} y={110 + 140 * r} width={72} height={72} rx={15} fill={RC[r]} />
              <text x={42 + 80 * k} y={110 + 140 * r + 54} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={46} fill="#fff">{n}</text>
            </g>
          )),
        )}
        {[0, 1, 2].map((i) => {
          const hh = [330, 250, 250][i];
          return <rect key={i} x={355 + 92 * i} y={560 - hh} width={80} height={hh} rx={14} fill={RC[i]} />;
        })}
        <rect x={345} y={560} width={290} height={8} rx={4} fill="#c9cfdd" />
        <text x={540} y={215} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={260} fill={VIO}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
