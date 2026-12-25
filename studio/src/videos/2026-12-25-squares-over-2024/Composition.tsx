import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-squares-over-2024';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the picked number
const OK = C.green; // correct answer
const VIO = C.violet; // captain
const RED = C.red; // traps
const INK = C.ink;
const MUTE = C.muted;
const ORG = '#f59f0a'; // fraction bottoms

/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const cap = l.caption.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = cap.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  }
  return l.from + 6 + Math.round((idx / cap.length) * (l.frames - 26)) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
type Part = [string | React.ReactNode, number];
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; beat?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF, beat,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${bs})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', fill = '#fff', dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number }> = ({ x, y, r = 40, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round">
        <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
        <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} />
      </g>
    </svg>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);



// ---------- shared pieces ----------
const G8 = C.primary;
const V11 = C.violet;
const O23 = ORG;
const PC = [G8, V11, O23];
const PX = ['#0cc281', '#7b61ff', '#f59f0a'];
const GREY = '#cfd4e2';
const sq8 = [0, 1, 4, 1, 0, 1, 4, 1];
const sq11 = [0, 1, 4, 9, 5, 3, 3, 5, 9, 4, 1];

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean; size?: number; tc?: string; weight?: number; center?: boolean; children?: React.ReactNode }> = ({
  x, y, w, h, start, end = INF, color = GREY, fill = '#fff', dashed = false, size = 56, tc = INK, weight = 900, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: center ? y - h / 2 : y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: weight, color: tc, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.06, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};
const Arc: React.FC<{ x1: number; x2: number; y: number; v: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, x2, y, v, start, end = INF, color = VIO, w = 7 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} A ${(x2 - x1) / 2} ${v} 0 0 1 ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end = INF, color = MUTE }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const hd = (d: number) => `${ex - 22 * Math.cos(a + d)},${ey - 22 * Math.sin(a + d)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polyline points={`${hd(0.5)} ${ex},${ey} ${hd(-0.5)}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
/** Faint wrapper: fades its children to `to` opacity from frame `at`. */
const Dim: React.FC<{ at: number; to?: number; children: React.ReactNode }> = ({ at: a, to = 0.3, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, a, 10) * (1 - to) }}>{children}</div>;
};

/** The ÷ N machine with a card going in (left) and a slot card coming out (right). */
const Machine: React.FC<{ cx: number; cy: number; s?: number; label: string; start?: number; end?: number; inTex?: string; outTex?: string; outStart?: number; outEnd?: number; stamp?: number; stampEnd?: number; labelColor?: string }> = ({
  cx, cy, s = 1, label, start = 0, end = INF, inTex = 'n^2', outTex, outStart = start, outEnd = INF, stamp, stampEnd = INF, labelColor = INK,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={cx} y={cy} w={520 * s} h={260 * s} start={start} end={end} color={VIO} size={92 * s} tc={labelColor}>{label}</Box>
      <Box x={cx - 580 * s} y={cy} w={200 * s} h={130 * s} start={start} end={end}><Tex tex={inTex} size={72 * s} /></Box>
      <Arrow x1={cx - 470 * s} y1={cy} x2={cx - 280 * s} y2={cy} start={start + 4} end={end} />
      <Arrow x1={cx + 280 * s} y1={cy} x2={cx + 470 * s} y2={cy} start={start + 10} end={end} />
      {outTex !== undefined && <Box x={cx + 580 * s} y={cy} w={200 * s} h={130 * s} start={outStart} end={Math.min(end, outEnd)} color={OK}><Tex tex={outTex} size={72 * s} /></Box>}
      {stamp !== undefined && f >= stamp && f < Math.min(end, stampEnd) && (
        <div style={{ position: 'absolute', left: cx + 580 * s - 150 * s, top: cy + 30 * s, width: 300 * s, textAlign: 'center', transform: `rotate(-14deg) scale(${Math.min(1.1, pop(f, stamp))})`, border: `${7 * s}px solid ${RED}`, borderRadius: 14, background: 'rgba(255,255,255,0.88)', color: RED, fontSize: 70 * s, fontWeight: 900, lineHeight: 1.1 }}>NEVER</div>
      )}
    </>
  );
};

/** The "code": a number on top and three headed cells (8, 11, 23). */
const CodeCard: React.FC<{ cx: number; top: number; label: React.ReactNode; vals: (string | number)[]; starts: number[]; start: number; end?: number; cw?: number; ch?: number; lsize?: number; heads?: string[]; ok?: boolean }> = ({
  cx, top, label, vals, starts, start, end = INF, cw = 150, ch = 130, lsize = 72, heads = ['÷ 8', '÷ 11', '÷ 23'], ok,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const W = 3 * cw + 2 * 24;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: cx - W / 2, top, width: W, textAlign: 'center', fontSize: lsize, fontWeight: 900, lineHeight: 1.1, color: INK }}>{label}</div>
      {[0, 1, 2].map((i) => {
        const x = cx - W / 2 + i * (cw + 24);
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: x, top: top + lsize * 1.15 + 6, width: cw, textAlign: 'center', fontSize: 48, fontWeight: 900, color: PC[i] }}>{heads[i]}</div>
            <Box x={x} y={top + lsize * 1.15 + 64} w={cw} h={ch} center={false} start={Math.max(start, starts[i])} end={end} color={ok ? OK : PC[i]} fill={f >= starts[i] ? '#fff' : '#fafbfd'} size={72} tc={PC[i]}>{vals[i]}</Box>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Count strip, top right (below the badge): ÷ 8, ÷ 11, ÷ 23 slots filled with the counts. */
const Strip: React.FC<{ s8?: number; s11?: number; s23?: number }> = ({ s8 = INF, s11 = INF, s23 = INF }) => {
  const f = useCurrentFrame();
  const vals = [[s8, 3], [s11, 6], [s23, 12]];
  return (
    <div style={{ position: 'absolute', left: 1200, top: 100, display: 'flex', gap: 14, opacity: ease(f, 0, 10) }}>
      {vals.map(([st, v], i) => (
        <div key={i} style={{ width: 220, height: 80, boxSizing: 'border-box', background: f >= st ? '#fff' : '#f0f2f8', border: `5px solid ${PC[i]}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 48, fontWeight: 900, color: PC[i], transform: `scale(${f >= st ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - st) / 16)) : 1})` }}>
          {['÷ 8', '÷ 11', '÷ 23'][i]}: <span style={{ color: f >= st ? INK : MUTE }}>{f >= st ? v : '?'}</span>
        </div>
      ))}
    </div>
  );
};

/** Row of numbered cells with an optional remainder row under them. */
const Cells: React.FC<{ n: number; x0: number; dx: number; w: number; yTop: number; h?: number; rem?: (number | null)[]; remStart?: (i: number) => number; numStart?: (i: number) => number; color: string; size?: number; yRem?: number; lit?: number; hide?: (i: number) => boolean; base?: number }> = ({
  n, x0, dx, w, yTop, h = 100, rem, remStart = () => 0, numStart = () => 0, color, size = 48, yRem, lit, hide, base = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        if (hide?.(i)) return null;
        const s = numStart(i);
        return f < s ? null : (
          <React.Fragment key={i}>
            <Box x={x0 + dx * i} y={yTop + h / 2} w={w} h={h} start={s} color={i === lit ? color : GREY} fill={i === lit ? 'rgba(12,194,129,0.1)' : '#fff'} size={size} tc={INK}>{i + base}</Box>
            {rem && rem[i] !== null && f >= remStart(i) && <Box x={x0 + dx * i} y={(yRem ?? yTop + h + 80) + h / 2} w={w} h={h} start={remStart(i)} color={color} fill="#fff" size={size} tc={color}>{rem[i]}</Box>}
            {rem && (rem[i] === null || f < remStart(i)) && <Box x={x0 + dx * i} y={(yRem ?? yTop + h + 80) + h / 2} w={w} h={h} start={s} color={GREY} dashed fill="transparent" size={size} tc={MUTE}>{' '}</Box>}
          </React.Fragment>
        );
      })}
    </>
  );
};

const QText: React.FC<{ y?: number; markAt?: number; children?: React.ReactNode; size?: number }> = ({ y = 135, markAt = INF, children, size = 48 }) => (
  <div style={{ position: 'absolute', left: 120, top: y, width: 1300, fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    {children ?? <>How many <Mark on={markAt}>different remainders</Mark> can a perfect square leave when divided by 2024?</>}
  </div>
);
const CHOICES = ['144', '192', '216', '288', '432'];
const QChoices: React.FC<{ y: number; start: (i: number) => number }> = ({ y, start }) => <Choices x={170} y={y} start={start} items={CHOICES} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Machine cx={960} cy={420} label="÷ 2024" outTex="2" outStart={14} outEnd={L1} stamp={wf(scene, 0, 'remainder 2')} stampEnd={L1} />
      <Win from={L1}>
        <Machine cx={960} cy={420} label="÷ 2024" outTex="?" outStart={L1} />
      </Win>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QText markAt={wf(scene, 0, 'different remainders')} />
    <Machine cx={960} cy={500} s={0.7} label="÷ 2024" outTex="?" />
    <QChoices y={730} start={(i) => (i < 3 ? at(scene, 1, 0.05 + i * 0.3) : at(scene, 2, 0.05 + (i - 3) * 0.4))} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <EqRow x={120} y={170} size={80} parts={[[T`46^2=2116`, wf(scene, 0, '46²')]]} />
      <EqRow x={120} y={300} size={80} parts={[[T`2116-2024=92`, wf(scene, 0, 'divide')]]} />
      <Machine cx={1420} cy={330} s={0.7} label="÷ 2024" inTex="46^2" outTex="92" outStart={wf(scene, 0, '92 is')} />
      <Label x={120} y={500} start={L1 - 8} size={50} weight={800} color={MUTE}>remainders found</Label>
      <Box x={170} y={640} w={150} h={110} start={L1 - 8} color={OK} size={64}>92</Box>
      <Label x={262} y={590} start={wf(scene, 1, 'counts')} size={80} weight={900} color={OK}>✓</Label>
      <Box x={1000} y={620} w={260} h={120} start={wf(scene, 1, 'many squares')} color={VIO}><Tex tex={T`1978^2`} size={64} /></Box>
      <Arrow x1={860} y1={640} x2={345} y2={650} start={wf(scene, 1, 'many squares', 14)} color={VIO} />
      <EqRow x={1160} y={632} size={56} parts={[[T`1978=2024-46`, wf(scene, 1, 'many squares', 6)]]} />
      <Label x={560} y={720} start={wf(scene, 1, 'count each')} size={50} weight={900} color={VIO}>same remainder: count once</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QText y={135} />
    <QChoices y={270} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
  </>
);

const Split: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const strike = wf(scene, 0, 'takes far');
  const sx = interpolate(f, [strike, strike + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const chips = ['0^2', '1^2', '2^2', '3^2', '4^2', '\\dots', '2023^2'];
  return (
    <>
      <Win to={L[1] - 2}>
        {chips.map((c, i) => (
          <Box key={i} x={250 + i * 235} y={400} w={200} h={110} start={4 + i * 4} size={60} weight={800}><Tex tex={c} size={60} /></Box>
        ))}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={120} y1={400} x2={120 + sx * 1680} y2={400} stroke={MUTE} strokeWidth={12} strokeLinecap="round" />
        </svg>
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <EqRow x={960} y={330} size={130} center parts={[[T`2024=`, wf(scene, 1, '2024')], [T`\textcolor{#0cc281}{8}`, wf(scene, 1, '= 8')], [T`\times\textcolor{#7b61ff}{11}`, wf(scene, 1, '× 11')], [T`\times\textcolor{#f59f0a}{23}`, wf(scene, 1, '× 23')]]} />
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <EqRow x={960} y={150} size={70} center parts={[[T`2024=\textcolor{#0cc281}{8}\times\textcolor{#7b61ff}{11}\times\textcolor{#f59f0a}{23}`, L[2]]]} />
        <Box x={960} y={450} w={420} h={200} start={L[2]} end={wf(scene, 2, '3 small')} color={VIO} size={90}>÷ 2024</Box>
        {[0, 1, 2].map((i) => (
          <React.Fragment key={i}>
            <Box x={400 + i * 560} y={450} w={360} h={190} start={wf(scene, 2, '3 small') + i * 3} color={PC[i]} size={84} tc={PC[i]}>{['÷ 8', '÷ 11', '÷ 23'][i]}</Box>
            <Arrow x1={400 + i * 560} y1={560} x2={400 + i * 560} y2={650} start={wf(scene, 2, ['by 8', 'by 11', 'by 23'][i])} color={PC[i]} />
          </React.Fragment>
        ))}
      </Win>
      <Win from={L[3]}>
        {[[T`92=\textcolor{#0cc281}{8}\times11+4`, 0], [T`92=\textcolor{#7b61ff}{11}\times8+4`, 1], [T`92=\textcolor{#f59f0a}{23}\times4+0`, 2]].map(([tex, i]) => (
          <EqRow key={i as number} x={90} y={230 + (i as number) * 130} size={64} parts={[[tex as string, L[3] + 8 + (i as number) * 24]]} />
        ))}
        <CodeCard cx={1370} top={150} label="92" vals={[4, 4, 0]} starts={[wf(scene, 3, '4, 4'), wf(scene, 3, '4, 4', 8), wf(scene, 3, 'and 0')]} start={L[3] + 6} />
        <Chip x={1370} y={560} center start={wf(scene, 3, 'its code')} color={VIO}>code</Chip>
      </Win>
    </>
  );
};

const Code: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const pill = wf(scene, 1, '2024');
  return (
    <>
      <Win to={L[2] - 2}>
        <CodeCard cx={480} top={140} label="A" vals={['?', '?', '?']} starts={[8, 8, 8]} start={4} />
        <CodeCard cx={1440} top={140} label="B" vals={['?', '?', '?']} starts={[8, 8, 8]} start={4} />
        <Label x={960} y={315} center start={10} size={100} weight={900} color={INK}>=</Label>
        <Svg><path d="M480 470 v26 H1440 v-26" fill="none" stroke={MUTE} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        <Label x={960} y={525} center start={wf(scene, 0, 'their gap')} size={54} weight={900} color={MUTE}>gap</Label>
        {[0, 1, 2].map((i) => (
          <Chip key={i} x={480 + i * 480} y={610} center soft end={pill} start={wf(scene, 0, ['then 8', '11 and', '23 would'][i])} color={PC[i]} size={46}>{['8', '11', '23'][i]} divides gap</Chip>
        ))}
        <EqRow x={960} y={600} size={76} center parts={[[T`2024\ \text{divides the gap}`, pill]]} />
        <Label x={960} y={730} center start={wf(scene, 1, 'share no')} size={46} weight={800} color={MUTE}>8, 11, 23 share no factors</Label>
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <Svg>
          <line x1={200} y1={400} x2={1720} y2={400} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          {[200, 1720].map((x) => <line key={x} x1={x} y1={380} x2={x} y2={420} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
          <circle cx={820} cy={400} r={16} fill={VIO} /><circle cx={1000} cy={400} r={16} fill={VIO} />
          <path d="M820 440 q0 24 24 24 h132 q24 0 24 -24" fill="none" stroke={MUTE} strokeWidth={6} strokeLinecap="round" />
        </Svg>
        <Label x={200} y={330} center start={2} size={48} color={INK}>0</Label>
        <Label x={1720} y={330} center start={2} size={48} color={INK}>2023</Label>
        <Label x={910} y={475} center start={8} size={44} color={MUTE}>gap</Label>
        <EqRow x={960} y={580} size={90} center parts={[[T`\text{gap}\le2023`, wf(scene, 2, '2023')]]} />
        <Label x={960} y={730} center start={wf(scene, 2, 'no sharing')} size={56} weight={900} color={RED}>two numbers, one code</Label>
        <XMark x={560} y={765} r={34} start={wf(scene, 2, 'no sharing', 10)} />
      </Win>
      <Win from={L[3]}>
        <Card x={90} y={190} w={800} h={340} start={L[3]} color={G8} />
        <EqRow x={130} y={250} size={62} parts={[[T`\textcolor{#0cc281}{8}\times\textcolor{#7b61ff}{11}\times\textcolor{#f59f0a}{23}=2024`, wf(scene, 3, '8 ×')]]} />
        <Label x={140} y={390} start={wf(scene, 3, '8 ×')} size={60} weight={900} color={INK}>2024 codes</Label>
        <Card x={1030} y={190} w={800} h={340} start={wf(scene, 3, '2024 codes')} color={VIO} />
        <Label x={1080} y={250} start={wf(scene, 3, '2024 codes')} size={64} weight={900} color={INK}>2024 remainders</Label>
        <Label x={1080} y={360} start={wf(scene, 3, '2024 codes')} size={56} weight={700} color={MUTE}>(0 to 2023)</Label>
        {[0, 1, 2].map((i) => <Arrow key={i} x1={900} y1={270 + i * 80} x2={1020} y2={270 + i * 80} start={wf(scene, 3, 'used exactly') + i * 4} color={OK} />)}
        <Label x={960} y={640} center start={wf(scene, 3, 'used exactly')} size={68} weight={900} color={OK}>each code used exactly once</Label>
      </Win>
    </>
  );
};

const Eight: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const l1 = scene.lines[1];
  const cellAt = (i: number) => L[1] + 22 + Math.round((i * (l1.frames - 50)) / 8);
  const x0 = 480;
  return (
    <>
      <Strip s8={wf(scene, 2, '3 different')} />
      <Win to={L[3] - 2}>
        <Cells n={8} x0={x0} dx={140} w={120} yTop={230} h={84} color={G8} yRem={326} rem={sq8} remStart={(i) => (i < 0 ? 0 : cellAt(i))} numStart={(i) => 4 + i * 3} />
        <Label x={90} y={345} start={cellAt(0) - 8} size={44} weight={800} color={G8}>n² leaves</Label>
      </Win>
      <Win from={L[1] + 100} to={L[2] - 2}>
        {[[T`9=8+1`, 0], [T`16=2\times8`, 1], [T`25=3\times8+1`, 2], [T`36=4\times8+4`, 3], [T`49=6\times8+1`, 4]].map(([tex, i]) => (
          <EqRow key={i as number} x={(i as number) < 3 ? 250 + (i as number) * 520 : 500 + ((i as number) - 3) * 520} y={(i as number) < 3 ? 560 : 660} size={52} parts={[[tex as string, L[1] + 100 + (i as number) * 18]]} />
        ))}
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <div style={{ opacity: 0.4 }}>
          <Cells n={8} base={8} x0={x0} dx={140} w={120} yTop={440} h={84} color={G8} yRem={536} rem={sq8} remStart={() => 0} numStart={() => 0} />
        </div>
        <EqRow x={960} y={722} size={46} center parts={[[T`(8+r)^2=\textcolor{#0cc281}{64+16r}+r^2,\ \ 64+16r\text{ is a multiple of }8`, L[2] + 20]]} />
        <Label x={90} y={460} start={L[2] + 6} size={44} weight={800} color={MUTE}>8 to 15</Label>
        {[0, 1, 4].map((v, i) => <Chip key={v} x={960 + (i - 1) * 260} y={610} center start={wf(scene, 2, '0, 1 and 4', i * 8)} color={G8} size={56}>{v}</Chip>)}
      </Win>
      <Win from={L[3]}>
        <Box x={400} y={330} w={440} h={140} start={wf(scene, 3, '2024')} size={64}><Tex tex={T`2024k+2`} size={72} /></Box>
        <Arrow x1={640} y1={330} x2={780} y2={330} start={wf(scene, 3, '2024') + 6} />
        <Box x={960} y={330} w={220} h={150} start={wf(scene, 3, 'leaving 2 there')} color={G8} size={84} tc={G8}>÷ 8</Box>
        <Arrow x1={1090} y1={330} x2={1220} y2={330} start={wf(scene, 3, 'leaving 2 there') + 8} />
        <Box x={1400} y={330} w={200} h={140} start={wf(scene, 3, 'leaving 2 here')} color={RED} size={80} tc={RED}>2</Box>
        <XMark x={1560} y={330} r={44} start={wf(scene, 3, 'banned')} />
        <Label x={960} y={560} center start={wf(scene, 3, 'leaving 2 here')} size={60} weight={900} color={INK}>allowed: 0, 1, 4</Label>
        <Label x={960} y={650} center start={wf(scene, 3, 'banned')} size={60} weight={900} color={RED}>2 is not on the list</Label>
      </Win>
    </>
  );
};

const MX = (r: number) => 200 + 140 * r;
const Eleven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const l0 = scene.lines[0];
  const fillAt = (i: number) => L[0] + 30 + Math.round((i * (l0.frames - 60)) / 6);
  const l2 = scene.lines[2];
  const pairs = [[4, 7], [3, 8], [2, 9], [1, 10]];
  const remAt = (i: number) => (i <= 5 ? fillAt(i) : i === 6 ? wf(scene, 1, 'matches') : L[2] + 10 + Math.round(((i - 7) * (l2.frames - 30)) / 4));
  const Y = 400;
  return (
    <>
      <Strip s8={0} s11={wf(scene, 3, "that's 6")} />
      <Cells n={11} x0={MX(0)} dx={140} w={120} yTop={Y} color={V11} yRem={560} rem={sq11} remStart={remAt} numStart={() => 4} lit={f >= wf(scene, 1, '6 =') && f < L[2] ? 6 : undefined} />
      <Arc x1={MX(5)} x2={MX(6)} y={Y - 10} v={30} start={wf(scene, 1, 'so 6')} />
      {pairs.map(([a, b], k) => <Arc key={k} x1={MX(a)} x2={MX(b)} y={Y - 10} v={30 + 28 * (k + 1)} start={L[2] + 8 + Math.round((k * (l2.frames - 40)) / 4)} />)}
      <Label x={MX(0)} y={Y - 70} center start={wf(scene, 3, '0 is alone')} size={44} weight={900} color={V11}>alone</Label>
      <Win to={L[1] - 2}>
        <EqRow x={250} y={700} size={56} parts={[[T`16=11+\textcolor{#7b61ff}{5}`, fillAt(4)]]} />
        <EqRow x={820} y={700} size={56} parts={[[T`25=2\times11+3`, fillAt(5) - 10]]} />
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <EqRow x={250} y={700} size={60} parts={[[T`6=11-5`, wf(scene, 1, '6 =')]]} />
        <EqRow x={700} y={700} size={60} parts={[[T`(-5)^2=5^2=25`, wf(scene, 1, 'its square')]]} />
      </Win>
      <Win from={L[3]}>
        <EqRow x={500} y={720} size={80} parts={[[T`1+5=6`, wf(scene, 3, '5 mirror')]]} />
        <EqRow x={950} y={720} size={72} lastColor={V11} parts={[[T`\{0,1,3,4,5,9\}`, wf(scene, 3, "that's 6")]]} />
      </Win>
    </>
  );
};

const TX = (r: number) => 80 + 80 * r;
const T23 = [0, 1, 4, 9, 16, 2, 13, 3, 18, 12, 8, 6];
const TwentyThree: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const l0 = scene.lines[0];
  const Y = 400;
  return (
    <>
      <Strip s8={0} s11={0} s23={wf(scene, 3, '12 remainders')} />
      <Dim at={L[1]} to={0.3}>
        <Cells n={23} x0={TX(0)} dx={80} w={64} h={76} yTop={Y} color={O23} size={34} numStart={() => 4} />
        {range(11).map((k) => <Arc key={k} x1={TX(k + 1)} x2={TX(22 - k)} y={Y - 8} v={26 + 14 * (11 - k - 1)} w={5} color={O23} start={wf(scene, 0, 'the other') + Math.round((k * (l0.frames - 100)) / 11)} />)}
      </Dim>
      <Label x={TX(0)} y={Y + 90} center start={wf(scene, 0, '0 is alone')} size={40} weight={900} color={O23}>alone</Label>
      <Win to={L[1] - 2}>
        <EqRow x={960} y={620} size={80} center parts={[[T`22\div2=11\ \text{pairs}`, wf(scene, 0, '11 mirror')]]} />
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <EqRow x={960} y={560} size={84} center parts={[[T`a^2-b^2=(a-b)(a+b)`, wf(scene, 1, '23 divides')]]} />
        <Label x={960} y={700} center start={wf(scene, 1, 'then 23')} size={46} weight={800} color={MUTE} w={1500}>same remainder → 23 divides the difference; a, b from 0 to 22</Label>
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <EqRow x={400} y={540} size={56} center parts={[[T`23\mid(a-b)\Rightarrow a=b`, wf(scene, 2, 'a − b')]]} />
        <EqRow x={1380} y={540} size={56} center parts={[[T`23\mid(a+b)\Rightarrow a+b=23`, wf(scene, 2, 'a + b')]]} />
        <Label x={1380} y={650} center start={wf(scene, 2, 'mirror partners')} size={46} weight={800} color={MUTE} w={700}>mirror partners (or both 0)</Label>
      </Win>
      <Win from={L[3]}>
        <EqRow x={960} y={560} size={90} center lastColor={O23} parts={[[T`1+11=12`, wf(scene, 3, '1 + 11')]]} />
        {T23.map((v, i) => <Chip key={i} x={TX(0) + 140 * i - (i > 11 ? 0 : 0)} y={720} start={wf(scene, 3, 'never match') + i * 2} color={O23} soft size={44}>{v}</Chip>)}
      </Win>
    </>
  );
};

const Mix: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const slipX = interpolate(f, [L[1], L[1] + 16], [960, 1560], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const endMix = L[2] + 140;
  const cntAt = L[2] + 145;
  const s1 = wf(scene, 0, '1 from 8');
  return (
    <>
      <Win to={endMix}>
        <CodeCard cx={slipX} top={170} label="order" lsize={64} vals={[1, 9, 0]} starts={[s1, wf(scene, 0, '9 from 11'), wf(scene, 0, '0 from 23')]} start={4} />
      </Win>
      <Win from={L[1]} to={endMix}>
        <CodeCard cx={360} top={170} label="root" lsize={64} vals={[5, 3, 0]} starts={[wf(scene, 1, '5, then'), wf(scene, 1, 'then 3'), wf(scene, 1, 'then 0')]} start={L[1]} />
        <Arrow x1={620} y1={400} x2={1140} y2={400} start={wf(scene, 1, 'then 0') + 8} color={VIO} />
        <Label x={880} y={330} center start={wf(scene, 1, 'then 0') + 8} size={50} weight={900} color={VIO}>square</Label>
        {[[T`5^2=25\to\textcolor{#0cc281}{1}`, 0], [T`3^2=9\to\textcolor{#7b61ff}{9}`, 1], [T`0^2=0\to\textcolor{#f59f0a}{0}`, 2]].map(([tex, i]) => (
          <EqRow key={i as number} x={110} y={470 + (i as number) * 85} size={52} parts={[[tex as string, wf(scene, 1, 'then 0') + 20 + (i as number) * 14]]} />
        ))}
        <Box x={960} y={520} w={200} h={120} start={wf(scene, 1, 'has a number')} end={wf(scene, 1, '69')} color={GREY} dashed size={80} tc={MUTE}>?</Box>
        <Box x={960} y={520} w={200} h={120} start={wf(scene, 1, '69')} color={VIO} size={80}>69</Box>
        <EqRow x={420} y={720} size={52} parts={[[T`69=8\times8+5=11\times6+3=23\times3`, wf(scene, 1, '69') + 8]]} />
      </Win>
      <Win from={cntAt}>
        <Box x={480} y={300} w={200} h={150} start={cntAt} color={G8} size={96} tc={G8}>3</Box>
        <Label x={640} y={265} center start={cntAt + 6} size={80}>×</Label>
        <Box x={800} y={300} w={200} h={150} start={cntAt + 8} color={V11} size={96} tc={V11}>6</Box>
        <Label x={960} y={265} center start={cntAt + 14} size={80}>×</Label>
        <Box x={1120} y={300} w={200} h={150} start={cntAt + 16} color={O23} size={96} tc={O23}>12</Box>
        <EqRow x={700} y={500} size={96} center parts={[[T`3\times6=18`, wf(scene, 3, '3 × 6')]]} />
        <EqRow x={700} y={640} size={96} center lastColor={OK} parts={[[T`18\times12=`, wf(scene, 3, '18 × 12')], [T`216`, wf(scene, 3, '216')]]} />
      </Win>
      <Win from={L[4]}>
        <Answer0 x={1440} y={570} start={at(scene, 4, 0.95)} chime={CHIME} />
      </Win>
    </>
  );
};
const Answer0: React.FC<{ x: number; y: number; start: number; chime: string }> = ({ x, y, start, chime }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chime start={start} />
      <Confetti x={x} y={y + 60} start={start} seed={5} />
      {f >= start && (
        <div style={{ position: 'absolute', left: x - 330, top: y - 100, width: 660, height: 200, borderRadius: 100, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          216 (C)
        </div>
      )}
    </>
  );
};

// ---------- solution 2 ----------
const Filters1: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const keep = [0, 1, 4, 8, 9, 12, 16];
  const f = useCurrentFrame();
  const fall = wf(scene, 1, '0, 1 or 4');
  return (
    <>
      <Win to={L[1] - 2}>
        {[0, 1, 2, 3].map((i) => <Chip key={i} x={110 + i * 190} y={300} start={wf(scene, 0, 'line up') + i * 3} color={INK} soft size={56}>{i}</Chip>)}
        <Label x={880} y={310} start={wf(scene, 0, 'line up') + 14} size={64} weight={900} color={MUTE}>… 2023</Label>
        {[0, 1, 2].map((i) => (
          <Svg key={i}><polygon points={`${400 + i * 560 - 130},560 ${400 + i * 560 + 130},560 ${400 + i * 560 + 40},650 ${400 + i * 560 - 40},650`} fill="#fff" stroke={PC[i]} strokeWidth={7} strokeLinejoin="round" /></Svg>
        ))}
        {[0, 1, 2].map((i) => <Label key={i} x={400 + i * 560} y={455} center start={wf(scene, 0, 'filters') + i * 10} size={72} weight={900} color={PC[i]}>{['÷ 8', '÷ 11', '÷ 23'][i]}</Label>)}
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        {range(17).map((i) => {
          const k = keep.includes(i);
          const fy = k ? 0 : ease(f, fall + (i % 4) * 3, 18) * 120;
          return (
            <div key={i} style={{ opacity: k ? 1 : 1 - ease(f, fall + (i % 4) * 3, 18), transform: `translateY(${fy}px)` }}>
              <Chip x={60 + i * 106} y={330} start={L[1] + 2 + i * 2} color={k && f >= fall ? G8 : INK} soft size={46}>{i}</Chip>
            </div>
          );
        })}
        <Label x={960} y={600} center start={fall + 6} size={60} weight={900} color={G8}>keep 0, 1, 4, 8, 9, 12, 16</Label>
      </Win>
      <Win from={L[2]}>
        <EqRow x={200} y={230} size={66} parts={[[T`0,\ 8,\ 16,\ \dots,\ 2016`, wf(scene, 2, '3 lists')]]} />
        <EqRow x={200} y={370} size={66} parts={[[T`1,\ 9,\ 17,\ \dots,\ 2017`, wf(scene, 2, '3 lists', 8)]]} />
        <EqRow x={200} y={510} size={66} parts={[[T`4,\ 12,\ 20,\ \dots,\ 2020`, wf(scene, 2, '3 lists', 16)]]} />
        <Chip x={960} y={680} center start={wf(scene, 2, '253')} color={G8} size={56}>2024 ÷ 8 = 253 each</Chip>
      </Win>
    </>
  );
};

const Filters2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const nums = range(11).map((i) => 8 * i);
  const rems = nums.map((n) => n % 11);
  const keepSet = [0, 1, 3, 4, 5, 9];
  const fall = L[1] + 4;
  const rAt = wf(scene, 0, 'hit every');
  return (
    <>
      <Win to={L[2] - 2}>
        <Label x={40} y={250} start={4} size={40} weight={800} color={MUTE}>numbers</Label>
        <Label x={40} y={430} start={rAt} size={40} weight={800} color={V11}>÷ 11 leaves</Label>
        {nums.map((n, i) => {
          const k = keepSet.includes(rems[i]);
          const t = f >= fall ? ease(f, fall + (i % 3) * 3, 18) : 0;
          return (
            <div key={i} style={{ opacity: k ? 1 : 1 - t, transform: `translateY(${k ? 0 : t * 110}px)` }}>
              <Box x={400 + i * 142} y={310} w={120} h={100} start={4 + i * 3} color={k && f >= fall ? V11 : GREY} size={46} tc={INK}>{n}</Box>
              <Box x={400 + i * 142} y={500} w={120} h={100} start={rAt + i * 3} color={V11} size={46} tc={V11}>{rems[i]}</Box>
            </div>
          );
        })}
        <Label x={960} y={650} center start={wf(scene, 0, 'once')} size={52} weight={900} color={V11}>all different, each once</Label>
        <Chip x={960} y={750} center start={wf(scene, 1, '6 numbers')} color={V11} size={56}>keeps 6 of every 11</Chip>
      </Win>
      <Win from={L[2]}>
        <EqRow x={160} y={220} size={80} parts={[[T`253=\textcolor{#f59f0a}{23}\times\textcolor{#7b61ff}{11}`, L[2] + 4]]} />
        <Chip x={1200} y={235} start={wf(scene, 2, '23 blocks')} color={O23} size={56}>23 blocks</Chip>
        <EqRow x={160} y={400} size={80} parts={[[T`23\times6=138`, wf(scene, 2, '23 × 6')]]} />
        <EqRow x={160} y={580} size={80} lastColor={OK} parts={[[T`3\times138=414`, wf(scene, 2, '3 lists')]]} />
      </Win>
    </>
  );
};

const STARTS = [0, 1, 4, 9, 12, 16, 20, 25, 33, 36, 44, 48, 49, 56, 60, 64, 80, 81];
const Filters3: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const bars = wf(scene, 0, '18 lists');
  const keep23 = range(23).filter((k) => [0, 1, 2, 3, 4, 6, 8, 9, 12, 13, 16, 18].includes((88 * k) % 23));
  return (
    <>
      <Win to={L[1] - 2}>
        <EqRow x={100} y={140} size={72} parts={[[T`8\times11=88`, wf(scene, 0, '88')]]} />
        <EqRow x={700} y={140} size={60} parts={[[T`0,\ 88,\ 176,\ \dots,\ 1936`, wf(scene, 0, 'jumping')]]} />
        <Label x={100} y={250} start={bars} size={52} weight={900} color={G8}>18 starts below 88</Label>
        {STARTS.map((v, i) => <Chip key={i} x={100 + (i % 9) * 190} y={340 + Math.floor(i / 9) * 110} start={bars + 6 + i * 3} color={G8} soft size={50}>{v}</Chip>)}
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <EqRow x={120} y={170} size={60} parts={[[T`0,\ 88,\ 176,\ \dots,\ 1936`, 4]]} />
        <Label x={1300} y={170} start={wf(scene, 1, '23 numbers')} size={56} weight={900} color={O23}>23 numbers</Label>
        <Svg>
          <line x1={150} y1={400} x2={1770} y2={400} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          {range(23).map((k) => <line key={k} x1={150 + k * 72} y1={375} x2={150 + k * 72} y2={425} stroke={keep23.includes(k) ? OK : GREY} strokeWidth={keep23.includes(k) ? 12 : 6} strokeLinecap="round" />)}
        </Svg>
        <Label x={960} y={470} center start={wf(scene, 1, 'keeps 12')} size={60} weight={900} color={OK}>12 of the 23 stay</Label>
        <EqRow x={960} y={600} size={80} center parts={[[T`414=18\times23`, wf(scene, 1, 'keeps 12') - 40]]} />
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <EqRow x={960} y={280} size={130} center lastColor={OK} parts={[[T`18\times12=216`, wf(scene, 2, '18 × 12')]]} />
        <Check x={380} y={560} start={wf(scene, 2, 'solution 1')}>every code happens (Solution 1)</Check>
      </Win>
      <Win from={L[3]}>
        <Box x={500} y={380} w={640} h={220} start={wf(scene, 3, 'filters')} color={G8} size={56}>Filters → which ones?</Box>
        <Box x={1420} y={380} w={640} h={220} start={wf(scene, 3, 'codes')} color={V11} size={56}>Codes → how many?</Box>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; val: string; start: number }> = ({ letter, val, start }) => (
  <Chip x={120} y={150} start={start} color={RED} size={52}>Choice {letter} · {val}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const fixAt = wf(scene, 1, 'all leave');
  return (
    <>
      <Win to={L[2] - 2}>
        <Head letter="D" val="288" start={4} />
        <Win to={fixAt}>
          <EqRow x={960} y={300} size={110} center parts={[[T`\textcolor{#ef4343}{4}\times6\times12=288`, wf(scene, 0, 'uses 4')]]} />
          <EqRow x={960} y={470} size={90} center parts={[[T`8\div2=\textcolor{#ef4343}{4}`, wf(scene, 0, 'halving')]]} />
        </Win>
        <Win from={L[1]}>
          <EqRow x={960} y={300} size={80} center parts={[[T`1^2,\ 3^2,\ 5^2,\ 7^2\ \text{all leave }1`, wf(scene, 1, '1, 3, 5')]]} />
        </Win>
        <Win from={fixAt}>
          <EqRow x={960} y={500} size={110} center parts={[[T`\textcolor{#ef4343}{4}\to\textcolor{#21c45d}{3}`, fixAt]]} />
          <Label x={960} y={650} center start={fixAt + 8} size={50} weight={800} color={MUTE}>remainders for 8: 0, 1, 4</Label>
        </Win>
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <Head letter="A" val="144" start={L[2] + 4} />
        <EqRow x={960} y={300} size={110} center parts={[[T`\textcolor{#ef4343}{2}\times6\times12=144`, wf(scene, 2, 'uses only')]]} />
        <Chip x={560} y={500} center soft start={wf(scene, 2, 'uses only')} color={G8} size={72}>0</Chip>
        <Chip x={760} y={500} center soft start={wf(scene, 2, 'uses only', 6)} color={G8} size={72}>1</Chip>
        <Box x={1000} y={500} w={140} h={110} dashed start={wf(scene, 2, 'forgets')} color={RED} size={72} tc={RED}>4</Box>
        <EqRow x={1130} y={462} size={64} parts={[[T`\leftarrow\ 2^2=4`, wf(scene, 2, '2²')]]} />
      </Win>
      <Win from={L[3]} to={L[4] - 2}>
        <Head letter="E" val="432" start={L[3] + 4} />
        <EqRow x={960} y={300} size={110} center parts={[[T`\textcolor{#ef4343}{2}\times216=432`, wf(scene, 3, 'doubling')]]} />
        <Box x={680} y={560} w={120} h={100} start={wf(scene, 3, 'mirror')} color={V11} size={48} tc={INK}>5</Box>
        <Box x={840} y={560} w={120} h={100} start={wf(scene, 3, 'mirror')} color={V11} size={48} tc={INK}>6</Box>
        <Arc x1={680} x2={840} y={535} v={50} start={wf(scene, 3, 'mirror') + 8} />
        <Label x={960} y={560} start={wf(scene, 3, 'counted twice')} size={48} weight={800} color={MUTE}>same remainder: count once</Label>
      </Win>
      <Win from={L[4]}>
        <Head letter="B" val="192" start={L[4] + 4} />
        <EqRow x={960} y={250} size={110} center parts={[[T`6\times12=72`, wf(scene, 4, '6 × 12')]]} />
        <Win from={L[5]}>
          <EqRow x={560} y={420} size={80} center parts={[[T`72\times2=144`, wf(scene, 5, 'multiple')]]} />
          <EqRow x={1360} y={420} size={80} center parts={[[T`72\times3=216`, wf(scene, 5, 'multiple', 14)]]} />
          <Box x={560} y={620} w={220} h={110} start={wf(scene, 5, 'multiple', 20)} size={60}>144</Box>
          <Box x={1360} y={620} w={220} h={110} start={wf(scene, 5, 'multiple', 20)} size={60}>216</Box>
          <FallBox start={wf(scene, 5, '192')} />
        </Win>
      </Win>
    </>
  );
};
const FallBox: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const t = ease(f, start + 26, 24);
  return (
    <>
      <Box x={960} y={590 + t * 120} w={220} h={110} start={start} color={RED} size={60} tc={RED}>192</Box>
      <XMark x={1120} y={710} r={50} start={start + 26} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QText>How many different remainders can a perfect square leave when divided by 1001?</QText>
    <Machine cx={960} cy={500} s={0.8} label="÷ 1001" outTex="?" />
    <EqRow x={960} y={700} size={80} center parts={[[T`1001=\textcolor{#3c83f6}{7}\times\textcolor{#7b61ff}{11}\times\textcolor{#f59f0a}{13}`, wf(scene, 1, '1001')]]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QText y={135}>How many different remainders can a perfect square leave when divided by 1001?</QText>
    <EqRow x={960} y={280} size={64} center parts={[[T`1001=\textcolor{#3c83f6}{7}\times\textcolor{#7b61ff}{11}\times\textcolor{#f59f0a}{13}`, 0]]} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const rows: [number, number, string, string][] = [[7, 230, C.blue, '÷ 7'], [11, 400, V11, '÷ 11'], [13, 570, O23, '÷ 13']];
  const eq = [[T`1+3=4`, '3 pairs'], [T`1+5=6`, '11 gives'], [T`1+6=7`, '6 pairs']];
  const endV = at(scene, 2, 0.95);
  return (
    <>
      <Win to={L[2] - 2}>
        {rows.map(([p, y, col, lab], k) => (
          <React.Fragment key={p}>
            <Label x={50} y={y + 10} start={4 + k * 6} size={44} weight={900} color={col}>{lab}</Label>
            <Cells n={p} x0={230} dx={100} w={80} h={80} yTop={y} color={col} size={48} numStart={(i) => 6 + k * 6 + i} lit={0} />
            {range(Math.floor(p / 2)).map((j) => <Arc key={j} x1={230 + 100 * (j + 1)} x2={230 + 100 * (p - 1 - j)} y={y - 6} v={12 + 7 * (Math.floor(p / 2) - j - 1)} w={4} color={col} start={wf(scene, 0, 'mirror') + k * 4} />)}
            <EqRow x={1560} y={y + 4} size={56} lastColor={col} parts={[[eq[k][0], wf(scene, 1, eq[k][1])]]} />
          </React.Fragment>
        ))}
        <Label x={1500} y={160} start={wf(scene, 0, '0 is alone')} size={40} weight={800} color={MUTE}>0 stays alone</Label>
      </Win>
      <Win from={L[2]}>
        <EqRow x={960} y={250} size={120} center parts={[[T`4\times6=24`, wf(scene, 2, '4 × 6')]]} />
        <EqRow x={960} y={450} size={130} center lastColor={OK} beat={endV} parts={[[T`24\times7=168`, wf(scene, 2, '24 × 7')]]} />
        <Confetti x={960} y={600} start={endV} seed={7} />
        <Chime start={endV} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const rows: [string, string, string, number][] = [['Split', T`\textcolor{#0cc281}{8}\times\textcolor{#7b61ff}{11}\times\textcolor{#f59f0a}{23}`, '', wf(scene, 0, 'split')], ['Count', T`\textcolor{#0cc281}{3}\times\textcolor{#7b61ff}{6}\times\textcolor{#f59f0a}{12}`, '', wf(scene, 0, 'count')], ['Multiply', T`18\times12=216`, '', wf(scene, 0, 'multiply')]];
  return (
    <>
      <Win to={L[1] - 2}>
        {rows.map(([name, tex, , st], i) => (
          <React.Fragment key={i}>
            <Chip x={180} y={190 + i * 190} start={st} color={VIO} size={56}>{name}</Chip>
            <EqRow x={720} y={185 + i * 190} size={90} parts={[[tex, st + 6]]} />
          </React.Fragment>
        ))}
      </Win>
      <Win from={L[1]}>
        <Box x={500} y={360} w={640} h={300} start={L[1]} color={V11} size={56}>
          <div style={{ textAlign: 'center', lineHeight: 1.3 }}>mirror pairs<br /><span style={{ color: MUTE, fontSize: 46 }}>odd prime</span></div>
        </Box>
        <Box x={1420} y={360} w={640} h={300} start={wf(scene, 1, 'for a part')} color={G8} size={56}>
          <div style={{ textAlign: 'center', lineHeight: 1.3 }}><Tex tex={T`0,\ 1,\ 4,\ 1,\ \dots`} size={64} /><br /><span style={{ color: MUTE, fontSize: 46 }}>a part like 8: make the list</span></div>
        </Box>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-code': Code,
  'sol1-eight': Eight,
  'sol1-eleven': Eleven,
  'sol1-twentythree': TwentyThree,
  'sol1-mix': Mix,
  'sol2-first': Filters1,
  'sol2-second': Filters2,
  'sol2-third': Filters3,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the machine, n² going in, ? coming out. No factors, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["What's Left", <span key="t" style={{ color: RED }}>Over?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{ background: '#fff', border: `6px solid ${GREY}`, borderRadius: 26, padding: '4px 36px' }}><Tex tex="n^2" size={96} /></div>
      <div style={{ fontSize: 70, color: MUTE, lineHeight: 0.9 }}>↓</div>
      <div style={{ background: '#fff', border: `8px solid ${VIO}`, borderRadius: 30, padding: '16px 40px', fontSize: 96, fontWeight: 900, color: INK, whiteSpace: 'nowrap' }}>÷ 2024</div>
      <div style={{ fontSize: 70, color: MUTE, lineHeight: 0.9 }}>↓</div>
      <div style={{ background: '#fff', border: `6px solid ${OK}`, borderRadius: 26, padding: '0 56px', fontSize: 100, fontWeight: 900, color: OK }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
