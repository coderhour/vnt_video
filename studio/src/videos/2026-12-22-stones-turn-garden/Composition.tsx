import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';

export const SLUG = '2026-12-22-stones-turn-garden';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const COL: Record<string, string> = { R: '#e8574a', B: '#3b82f6', G: '#0cc281' };

// ---------- timing helpers ----------
/** Scene-relative frame of a spoken phrase in line i (phrase position in the caption, spread over the line's speech). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, from: number, to = INF) => ease(f, from, 8) * (1 - ease(f, to - 8, 8));

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Svg: React.FC<{ children: React.ReactNode; z?: number }> = ({ children, z }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: z }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px) rotate(${rot}deg)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are 52 px text. */
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; beat?: number }> = ({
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; glow?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: glow ? `0 0 28px ${color}` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A red cross (drawn inside an <svg>). */
const XG: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; bg?: boolean }> = ({ x, y, r = 30, start, end = INF, bg = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} stroke={RED} strokeWidth={Math.max(6, r * 0.32)} strokeLinecap="round">
      {bg && <circle r={r * 1.1} fill="#fff" stroke={RED} strokeWidth={4} />}
      <line x1={-r * 0.6} y1={-r * 0.6} x2={r * 0.6} y2={r * 0.6} />
      <line x1={r * 0.6} y1={-r * 0.6} x2={-r * 0.6} y2={r * 0.6} />
    </g>
  );
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number }> = ({ x, y, r = 40, start, end = INF }) => (
  <Svg><XG x={x} y={y} r={r} start={start} end={end} /></Svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the garden: 8 spots on a ring, spot k at angle 90° - 45°k (spot 0 = S1 at the top) ----------
type Seg = [string, number][];
type Cell = string | Seg;
type Turn = { from: number; steps: number; dur?: number };
type Ringy = { i: number; from: number; to?: number; c?: string; dash?: boolean };
const rad = (d: number) => (d * Math.PI) / 180;
const spotRel = (k: number, R: number): [number, number] => [R * Math.cos(rad(-90 + 45 * k)), R * Math.sin(rad(-90 + 45 * k))];
const rotAt = (turns: Turn[], f: number) => turns.reduce((a, t) => a + 45 * t.steps * ease(f, t.from, t.dur ?? 20), 0);
const turnStr = (s: string, k: number) => {
  const o = Array(8).fill('');
  for (let i = 0; i < 8; i++) o[(i + k) % 8] = s[i];
  return o.join('');
};
const P = 'RBRGBBRG';
const NEW = -40; // "already there" start frame for stones that are on screen from the first frame

const Stone: React.FC<{ x: number; y: number; r: number; l: string; s?: number; o?: number; fs?: number }> = ({ x, y, r, l, s = 1, o = 1, fs }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={r} fill={COL[l] ?? '#999'} stroke="#fff" strokeWidth={Math.max(3, r * 0.09)} />
    <text fontSize={fs ?? r * 0.9} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{l}</text>
  </g>
);

type GProps = {
  cx?: number; cy?: number; R?: number; br?: number; cells: string | Cell[]; start?: number; stagger?: number; drop?: number;
  turns?: Turn[]; rings?: Ringy[]; disc?: boolean; faint?: number;
};
const Garden: React.FC<GProps> = ({ cx = 560, cy = 430, R = 260, br = 44, cells, start = NEW, stagger = 0, drop = 0, turns = [], rings = [], disc = true, faint = 1 }) => {
  const f = useCurrentFrame();
  const cs: Cell[] = typeof cells === 'string' ? cells.split('') : cells;
  const rot = rotAt(turns, f);
  const posOf = (k: number): [number, number] => {
    const a = rad(-90 + 45 * k + rot);
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  return (
    <Svg z={2}>
      <g opacity={faint}>
        {disc && <circle cx={cx} cy={cy} r={R + br + 16} fill="#eef7f2" stroke="#c9e3d6" strokeWidth={Math.max(3, br * 0.14)} />}
        {cs.map((_, k) => {
          const [x, y] = spotRel(k, R);
          return <circle key={`d${k}`} cx={cx + x} cy={cy + y} r={Math.max(5, br * 0.22)} fill="#c3c9d8" />;
        })}
        {rings.map((r, b) => {
          const to = r.to ?? INF;
          if (f < r.from || f >= to) return null;
          const [x, y] = spotRel(r.i, R);
          return <circle key={`r${b}`} cx={cx + x} cy={cy + y} r={br + 8} fill="none" stroke={r.c ?? AMB} strokeWidth={Math.max(4, br * 0.14)} strokeDasharray={r.dash ? `${br * 0.3} ${br * 0.22}` : undefined} opacity={vis(f, r.from, to)} />;
        })}
        {cs.map((c, k) => {
          const segs: Seg = typeof c === 'string' ? [[c, start + k * stagger]] : c;
          let cur = -1;
          segs.forEach(([, t], i) => { if (f >= t) cur = i; });
          if (cur < 0) return null;
          const [l, t] = segs[cur];
          const [x, y] = posOf(k);
          if (l === ' ') {
            const prev = segs[cur - 1];
            if (!prev || prev[0] === ' ' || f >= t + 12) return null;
            return <Stone key={k} x={x} y={y} r={br} l={prev[0]} o={1 - ease(f, t, 10)} />;
          }
          const s = Math.min(1.12, pop(f, t));
          return <Stone key={k} x={x} y={y - (1 - ease(f, t, 12)) * drop} r={br} l={l} s={s} o={ease(f, t, 5)} />;
        })}
      </g>
    </Svg>
  );
};
/** A small garden that fades in/out. */
const Mini: React.FC<{ x: number; y: number; s: string | Cell[]; start: number; end?: number; R?: number; rings?: Ringy[] }> = ({ x, y, s, start, end = INF, R = 66, rings }) => (
  <Win from={start} to={end}>
    <Garden cx={x} cy={y} R={R} br={R * 0.26} cells={s} start={start + 2} rings={rings} />
  </Win>
);

const Nums: React.FC<{ cx?: number; cy?: number; R?: number; start: number; end?: number }> = ({ cx = 560, cy = 430, R = 330, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg z={3}>
      {Array.from({ length: 8 }, (_, k) => {
        const [x, y] = spotRel(k, R);
        return <text key={k} x={cx + x} y={cy + y} fontSize={52} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central" opacity={ease(f, start + k * 3, 8) * (1 - ease(f, end - 7, 7))}>{k + 1}</text>;
      })}
    </Svg>
  );
};
const Turntable: React.FC<{ cx?: number; cy?: number; r?: number; start: number; end?: number }> = ({ cx = 560, cy = 430, r = 350, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a0 = rad(15), a1 = rad(85);
  const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
  const tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1);
  const hd = 36;
  const tip = [p1[0] + tx * hd * 1.2, p1[1] + ty * hd * 1.2];
  return (
    <Svg z={0}>
      <g opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#cdd6d1" strokeWidth={22} />
        <path d={`M${p0[0]} ${p0[1]} A${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
        <polygon points={`${tip[0]},${tip[1]} ${p1[0] + nx * hd},${p1[1] + ny * hd} ${p1[0] - nx * hd},${p1[1] - ny * hd}`} fill={VIO} />
      </g>
    </Svg>
  );
};
const Padlock: React.FC<{ x?: number; y?: number; s?: number; start: number; end?: number; open?: boolean; c?: string }> = ({ x = 560, y = 430, s = 120, start, end = INF, open = false, c = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = Math.min(1.1, pop(f, start));
  return (
    <Svg z={3}>
      <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={1 - ease(f, end - 7, 7)}>
        <path d={open ? `M${-s * 0.25} ${-s * 0.02} V${-s * 0.34} A${s * 0.25} ${s * 0.25} 0 0 1 ${s * 0.25} ${-s * 0.34}` : `M${-s * 0.25} ${-s * 0.02} V${-s * 0.22} A${s * 0.25} ${s * 0.25} 0 0 1 ${s * 0.25} ${-s * 0.22} V${-s * 0.02}`} fill="none" stroke={c} strokeWidth={s * 0.12} strokeLinecap="round" />
        <rect x={-s * 0.4} y={-s * 0.02} width={s * 0.8} height={s * 0.6} rx={s * 0.1} fill={c} />
        <circle cx={0} cy={s * 0.24} r={s * 0.07} fill="#fff" />
      </g>
    </Svg>
  );
};
const TurnIcon: React.FC<{ x: number; y: number; r?: number; c?: string; deg?: number }> = ({ x, y, r = 34, c = VIO, deg = 270 }) => {
  const a0 = rad(-90), a1 = rad(-90 + deg);
  const p0 = [x + r * Math.cos(a0), y + r * Math.sin(a0)], p1 = [x + r * Math.cos(a1), y + r * Math.sin(a1)];
  const hx = Math.cos(a1 + Math.PI / 2), hy = Math.sin(a1 + Math.PI / 2);
  const hd = r * 0.5;
  const tip = [p1[0] + hx * hd * 0.6, p1[1] + hy * hd * 0.6];
  const nx = Math.cos(a1), ny = Math.sin(a1);
  return (
    <>
      <path d={`M${p0[0]} ${p0[1]} A${r} ${r} 0 ${deg > 180 ? 1 : 0} 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={c} strokeWidth={r * 0.2} strokeLinecap="round" />
      <polygon points={`${tip[0]},${tip[1]} ${p1[0] + nx * hd * 0.5},${p1[1] + ny * hd * 0.5} ${p1[0] - nx * hd * 0.5},${p1[1] - ny * hd * 0.5}`} fill={c} />
    </>
  );
};
const FlipIcon: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 34, c = VIO }) => (
  <>
    <line x1={x} y1={y - s * 1.1} x2={x} y2={y + s * 1.1} stroke={c} strokeWidth={s * 0.12} strokeDasharray={`${s * 0.28} ${s * 0.2}`} />
    <path d={`M${x - s * 0.2} ${y} L${x - s * 1.2} ${y}`} stroke={c} strokeWidth={s * 0.2} strokeLinecap="round" />
    <polygon points={`${x - s * 1.5},${y} ${x - s * 0.95},${y - s * 0.42} ${x - s * 0.95},${y + s * 0.42}`} fill={c} />
    <path d={`M${x + s * 0.2} ${y} L${x + s * 1.2} ${y}`} stroke={c} strokeWidth={s * 0.2} strokeLinecap="round" />
    <polygon points={`${x + s * 1.5},${y} ${x + s * 0.95},${y - s * 0.42} ${x + s * 0.95},${y + s * 0.42}`} fill={c} />
  </>
);
const Show: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <g opacity={ease(f, from, 8) * (1 - ease(f, to - 7, 7))}>{children}</g>;
};

// ---------- shared cards ----------
const QTextCard: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[] }> = ({ x, y, w, sz = 42, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '20px 30px', fontSize: sz, fontWeight: 600, lineHeight: 1.34, ...fadeUp(f, 2, 10) }}>
      <Mark on={m[0]}>8 stones</Mark> sit at evenly spaced spots around a circular garden: <Mark on={m[1]}>3 red, 3 blue, 2 green</Mark> (same colors look identical). Arrangements that differ only by a <Mark on={m[2]}>rotation</Mark> are the same. <Mark on={m[3]}>How many arrangements?</Mark>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; lit?: number; litFrom?: number }> = ({ x, y, size = 50, pulses, lit = -1, litFrom = 0 }) => {
  const f = useCurrentFrame();
  const items = ['35', '70', '80', '140', '560'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {items.map((c, i) => {
        const s = pulses ? pulses[i] : 4;
        const hot = pulses && f >= s && f < s + 36 && lit < 0;
        const win = i === lit && f >= litFrom;
        return (
          <div key={i} style={{ ...fadeUp(f, s, 10), background: win ? OK : '#fff', color: win ? '#fff' : INK, border: `4px solid ${win ? OK : hot ? VIO : 'transparent'}`, borderRadius: 20, padding: '4px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
            <span style={{ color: win ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => (
  <Chip x={x} y={y} start={start} end={end} color={C.muted} size={40} soft center>{children}</Chip>
);
const BigRow: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; size?: number; color?: string; box?: boolean }> = ({ x, y, start, end = INF, children, size = 64, color = INK, box }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} weight={900}>
    <span style={box ? { border: `5px solid ${INK}`, borderRadius: 20, padding: '0 22px' } : undefined}>{children}</span>
  </Label>
);
const Dot: React.FC<{ l: string }> = ({ l }) => <span style={{ display: 'inline-block', width: 44, height: 44, borderRadius: 22, background: COL[l], verticalAlign: 'middle', marginRight: 12 }} />;

// 8-mini strip: P turned 0..7 steps (2 rows x 4)
const STRIP_X = [1110, 1330, 1550, 1770];
const Strip: React.FC<{ y0: number; dy: number; times: number[]; labels?: boolean; R?: number; end?: number; hi?: number[]; hiFrom?: number }> = ({ y0, dy, times, labels = true, R = 62, end = INF, hi = [], hiFrom = 0 }) => (
  <>
    {Array.from({ length: 8 }, (_, k) => {
      const x = STRIP_X[k % 4], y = y0 + Math.floor(k / 4) * dy;
      return (
        <Fragment key={k}>
          <Mini x={x} y={y} s={turnStr(P, k)} start={times[k]} end={end} R={R} />
          {labels && <Label x={x} y={y + R + 40} center start={times[k] + 4} end={end} size={44} weight={700} color={C.muted}>{k} {k === 1 ? 'step' : 'steps'}</Label>}
          {hi.includes(k) && (
            <Svg><Show from={hiFrom} to={end}><circle cx={x} cy={y} r={R + 40} fill="none" stroke={AMB} strokeWidth={7} strokeDasharray="12 9" /></Show></Svg>
          )}
        </Fragment>
      );
    })}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tTurn = wf(scene, 1, 'spin', 4);
  const tTag = tTurn + 28;
  return (
    <>
      <Garden cells={P} turns={[{ from: tTurn, steps: 1, dur: 24 }]} />
      <Chip x={1010} y={250} start={4} color={RED} size={120}>560?</Chip>
      <XMark x={1420} y={290} r={50} start={wf(scene, 0, 'wrong')} />
      <Mini x={1170} y={640} s={P} start={tTurn - 6} R={85} />
      <Label x={1170} y={770} center start={tTurn - 4} size={44} color={C.muted}>before</Label>
      <Mini x={1670} y={640} s={turnStr(P, 1)} start={tTag - 6} R={85} />
      <Label x={1670} y={770} center start={tTag - 4} size={44} color={C.muted}>turned 1 step</Label>
      <Chip x={1420} y={618} start={tTag} color={OK} size={52} center>= same</Chip>
      <Label x={1000} y={440} start={wf(scene, 1, 'counted again')} size={50} color={RED} weight={800}>same pattern, counted again</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const m = [wf(scene, 0, 'stones'), wf(scene, 1, 'red'), wf(scene, 2, 'rotation'), wf(scene, 3, 'how many')];
  const pul = [wf(scene, 4, 'choice a'), wf(scene, 4, 'choice b'), wf(scene, 4, 'choice c'), wf(scene, 5, 'choice d'), wf(scene, 5, 'choice e')];
  return (
    <>
      <Garden cells={P} />
      <QTextCard x={1000} y={118} w={880} sz={40} m={m} />
      <Win from={L4 - 4}><ChoiceRow x={1000} y={640} size={50} pulses={pul} /></Win>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const tSpin = wf(scene, 0, 'spins');
  return (
    <>
      <Turntable start={4} />
      <Garden cells={P} turns={[{ from: tSpin + 8, steps: 2, dur: 34 }]} />
      <Mini x={1190} y={300} s={P} start={wf(scene, 0, 'one pattern')} R={110} />
      <Label x={1420} y={262} start={wf(scene, 0, 'one pattern') + 8} center size={90} weight={900} color={OK}>=</Label>
      <Mini x={1650} y={300} s={turnStr(P, 2)} start={wf(scene, 0, 'one pattern') + 12} R={110} />
      <Label x={1420} y={480} start={wf(scene, 0, 'count once')} center size={56} weight={900} color={OK}>count once</Label>
      <div style={{ position: 'absolute', left: 1000, top: 640, width: 880, boxSizing: 'border-box', background: '#fff', border: `6px solid ${TEAL}`, borderRadius: 999, padding: '14px 34px', fontSize: 50, fontWeight: 800, opacity: ease(useCurrentFrame(), L1 + 2, 10) }}>
        truly different patterns = <span style={{ color: VIO }}>?</span>
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Garden cells={P} />
    <div style={{ position: 'absolute', left: 1000, top: 130, width: 880, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '18px 30px', fontSize: 42, fontWeight: 700, lineHeight: 1.34 }}>
      8 spots in a ring · <span style={{ color: COL.R }}>3 red</span> · <span style={{ color: COL.B }}>3 blue</span> · <span style={{ color: COL.G }}>2 green</span> · turns are the same. How many?
    </div>
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: fixed ----------
const SolFixed: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const tR = wf(scene, 1, 'for the reds') ;
  const reds = [0, 2, 6], blues = [1, 4, 5], greens = [3, 7];
  const cells: Cell[] = Array.from({ length: 8 }, (_, k) => {
    if (reds.includes(k)) return [['R', tR + reds.indexOf(k) * 10]] as Seg;
    if (blues.includes(k)) return [['B', L2 + 24 + blues.indexOf(k) * 10]] as Seg;
    return [['G', L3 + 36 + greens.indexOf(k) * 10]] as Seg;
  });
  const sp = (k: number): [number, number] => spotRel(k, 260);
  const ringsFor = (idx: number[], from: number, to: number, c: string): Ringy[] => idx.map((i) => ({ i, from, to, c, dash: true }));
  void sp;
  return (
    <>
      <Turntable start={0} end={L1 - 4} />
      <Padlock start={wf(scene, 0, "can't turn")} />
      <Nums R={190} start={L1 + 4} />
      <Garden cells={cells} drop={90} rings={[...ringsFor(reds, L1 + 10, tR + 40, RED), ...ringsFor(blues, L2 + 4, L2 + 30, C.blue), ...ringsFor(greens, L3 + 4, L3 + 36, OK)]} />
      <BigRow x={1000} y={170} start={wf(scene, 1, 'pick 3')}><Dot l="R" />choose 3 of 8 = <span style={{ color: COL.R }}>56</span></BigRow>
      <BigRow x={1000} y={300} start={L2 + 6}><Dot l="B" />choose 3 of 5 = <span style={{ color: COL.B }}>10</span></BigRow>
      <BigRow x={1000} y={430} start={L3 + 6}><Dot l="G" />1 way</BigRow>
      <BigRow x={1000} y={620} start={L4 + 8} size={84} box>56 × 10 = 560</BigRow>
    </>
  );
};

// ---------- solution 1: turn ----------
const SolTurn: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const steps: Turn[] = Array.from({ length: 8 }, (_, i) => ({ from: L1 + 4 + i * 18, steps: 1, dur: 14 }));
  const times = Array.from({ length: 8 }, (_, k) => (k === 0 ? wf(scene, 0, 'one pattern') : L1 + 4 + (k - 1) * 18 + 16));
  return (
    <>
      <Padlock start={0} end={14} />
      <Padlock start={2} end={40} open c={OK} />
      <Garden cells={P} turns={steps} />
      <Strip y0={315} dy={250} R={58} times={times} />
      <Win from={L2 + 4}>
        <Svg>
          <path d="M1030 226 V212 H1860 V226" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
        <Label x={1445} y={108} center w={850} size={40} weight={800} color={VIO} start={L2 + 6}>8 numbered arrangements → 1 pattern</Label>
      </Win>
      <BigRow x={1000} y={735} start={L3 + 4} size={80}>560 ÷ 8</BigRow>
      <Chip x={1400} y={742} start={L4 + 4} color={VIO} size={60}>?</Chip>
    </>
  );
};

// ---------- solution 1: check (the aha) ----------
const H = 'RBGBRBGB';
const DIA = -112.5;
const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L1 = L(1), L2 = L(2), L3 = L(3), L4 = L(4), L5 = L(5);
  const tHalf = wf(scene, 0, 'half turn');
  const tRot = wf(scene, 0, 'only if', 0);
  const a = rad(DIA);
  const half = (sgn: number) => {
    const r = 320;
    const x1 = 560 + r * Math.cos(a), y1 = 430 + r * Math.sin(a), x2 = 560 - r * Math.cos(a), y2 = 430 - r * Math.sin(a);
    return `M${x1} ${y1} A${r} ${r} 0 0 ${sgn} ${x2} ${y2} Z`;
  };
  const s1 = spotRel(0, 260), s5 = spotRel(4, 260);
  const hOn = f < L4 - 4;
  return (
    <>
      <Win to={L4 - 4}>
        <Svg z={3}>
          <path d={half(1)} fill="rgba(245,159,10,0.10)" />
          <path d={half(0)} fill="rgba(123,97,255,0.09)" />
          <line x1={560 - 350 * Math.cos(a)} y1={430 - 350 * Math.sin(a)} x2={560 + 350 * Math.cos(a)} y2={430 + 350 * Math.sin(a)} stroke={VIO} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />
          <Show from={L1 + 20} to={L2 - 4}>
            <line x1={560 + s1[0]} y1={430 + s1[1]} x2={560 + s5[0]} y2={430 + s5[1]} stroke={COL.R} strokeWidth={9} strokeLinecap="round" strokeDasharray="4 14" />
          </Show>
        </Svg>
        <Garden cells={H} turns={[{ from: tHalf + 24, steps: 4, dur: 40 }]} />
        <Tag x={170} y={140} start={4}>example</Tag>
      </Win>
      <Win from={L4 - 4}>
        <Garden cells={P} />
      </Win>
      {hOn && <Chip x={1000} y={170} start={tHalf + 70} end={L1 - 4} color={OK} size={54}>half turn: lands on itself ✓</Chip>}
      <Label x={1000} y={170} start={L1 + 4} end={L2 - 4} w={870} size={54} weight={900} color={COL.R}>reds pair up → even</Label>
      <Label x={1000} y={330} start={L1 + 30} end={L2 - 4} size={48} color={C.muted}>2 reds = 1 pair</Label>
      {/* L2 examples */}
      <Mini x={1190} y={330} s="RBRBRBRB" start={L2 + 4} end={L4 - 4} R={90} />
      <Mini x={1650} y={330} s="BBBBBBBB" start={wf(scene, 2, 'or 8')} end={L4 - 4} R={90} />
      <Tag x={1190} y={130} start={L2 + 6} end={L4 - 4}>example</Tag>
      <Tag x={1650} y={130} start={wf(scene, 2, 'or 8')} end={L4 - 4}>example</Tag>
      <Label x={1190} y={470} center start={wf(scene, 2, '4 equal')} end={L4 - 4} size={52} weight={900} color={VIO}>4 copies</Label>
      <Label x={1190} y={535} center start={wf(scene, 2, '4 equal') + 6} end={L4 - 4} size={44} weight={800}><span style={{ color: COL.R }}>R</span><span style={{ color: COL.B }}>B</span> · <span style={{ color: COL.R }}>R</span><span style={{ color: COL.B }}>B</span> · <span style={{ color: COL.R }}>R</span><span style={{ color: COL.B }}>B</span> · <span style={{ color: COL.R }}>R</span><span style={{ color: COL.B }}>B</span></Label>
      <Label x={1650} y={470} center start={wf(scene, 2, 'or 8')} end={L4 - 4} size={52} weight={900} color={VIO}>8 copies</Label>
      <Label x={1650} y={535} center start={wf(scene, 2, 'or 8') + 6} end={L4 - 4} size={44} weight={800} color={COL.B}>B·B·B·B·B·B·B·B</Label>
      <Label x={1000} y={640} start={L3 + 4} end={L4 - 4} w={900} size={48} weight={900}>kept by a turn ⇒ every count even</Label>
      {/* L4: our counts */}
      <Chip x={1000} y={200} start={L4 + 4} color={COL.R} size={56}>3 red</Chip>
      <Chip x={1230} y={200} start={L4 + 12} color={COL.B} size={56}>3 blue</Chip>
      <Chip x={1480} y={200} start={L4 + 20} color={COL.G} size={56}>2 green</Chip>
      <Label x={1000} y={330} start={wf(scene, 4, 'odd')} size={96} weight={900} color={RED}>3 is odd!</Label>
      {/* L5 */}
      <Svg><Show from={L5 + 2}><TurnIcon x={1160} y={560} r={70} c={VIO} deg={300} /></Show><XG x={1160} y={560} r={52} start={L5 + 24} /></Svg>
      <Label x={1000} y={660} w={880} start={L5 + 6} size={48} weight={900} color={VIO}>only the full turn keeps it the same</Label>
    </>
  );
};

// ---------- solution 1: finish ----------
const SolFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const e = lineEnd(scene, 1);
  const times = Array.from({ length: 8 }, (_, k) => 4 + k * 5);
  return (
    <>
      <Garden cells={P} />
      <Label x={1000} y={120} start={wf(scene, 0, 'exactly')} size={54} weight={900} color={VIO}>every pattern × 8 exactly</Label>
      <Strip y0={290} dy={230} times={times} labels={false} R={58} />
      <BigRow x={1000} y={640} start={L1 + 4} size={88}>560 ÷ 8 = <span style={{ color: OK }}>70</span></BigRow>
      <Chime start={e} />
      <Win from={L2 - 2}><ChoiceRow x={1000} y={790} size={50} lit={1} litFrom={L2 + 4} /></Win>
      <Confetti x={1400} y={690} start={L2 + 4} seed={5} />
    </>
  );
};

// ---------- solution 2: greens first ----------
const gm = (j: number): string => Array.from({ length: 8 }, (_, k) => (k === 0 || k === j ? 'G' : ' ')).join('');
const MX = [1100, 1320, 1540, 1760];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L1 = L(1), L2 = L(2), L3 = L(3), L4 = L(4), L5 = L(5), L6 = L(6), L7 = L(7), L8 = L(8), L9 = L(9);
  const e = lineEnd(scene, 8);
  const tFade = wf(scene, 0, 'start with', 0);
  const tSpin = wf(scene, 0, 'spin', 0);
  const A: Cell[] = P.split('').map((c, k) => (c === 'G' ? c : ([[c, NEW], [' ', tFade]] as Seg)));
  const tSw = L2 + 24;
  const B: Cell[] = Array.from({ length: 8 }, (_, k) => {
    if (k === 0) return 'G';
    if (k === 4) return [['G', NEW], [' ', tSw]] as Seg;
    if (k === 2) return [[' ', NEW], ['G', tSw]] as Seg;
    const reds = [3, 5, 6];
    if (reds.includes(k)) return [[' ', NEW], ['R', wf(scene, 3, 'for the reds') + reds.indexOf(k) * 10]] as Seg;
    return ' ';
  });
  const open = [1, 3, 4, 5, 6, 7];
  const tRed = wf(scene, 3, 'for the reds');
  const cc = 'GRRBGBBR';
  const lit = [wf(scene, 1, '0 & 6'), wf(scene, 1, '1 & 5'), wf(scene, 1, '2 & 4'), wf(scene, 1, '3 & 3')];
  const arcA = rad(-82), arcB = rad(-8), ar = 175;
  const q0 = [560 + ar * Math.cos(arcA), 430 + ar * Math.sin(arcA)], q1 = [560 + ar * Math.cos(arcB), 430 + ar * Math.sin(arcB)];
  const hx = -Math.sin(arcB), hy = Math.cos(arcB), nx = Math.cos(arcB), ny = Math.sin(arcB);
  return (
    <>
      <Win to={L1 - 4}><Garden cells={A} turns={[{ from: tSpin + 6, steps: 1, dur: 26 }]} /></Win>
      <Win from={L1 - 4} to={L5 - 4}>
        <Garden cells={B} rings={open.map((i) => ({ i, from: L3 + 4, to: tRed + 36 + 10 * open.indexOf(i) * 0 + 12, dash: true, c: VIO }))} drop={90} />
      </Win>
      <Win from={L5 - 4}>
        <Garden cells={cc.split('')} start={L5 + 4} stagger={4} turns={[{ from: wf(scene, 5, 'half turn') + 20, steps: 4, dur: 40 }]} />
      </Win>
      <Padlock start={wf(scene, 3, 'locked')} end={L4 - 4} />
      {/* right: four gap shapes */}
      {[0, 1, 2, 3].map((i) => (
        <Fragment key={i}>
          <Mini x={MX[i]} y={275} s={gm(i + 1)} start={L1 + 6 + i * 8} R={62} />
          <Label x={MX[i]} y={371} center start={lit[i]} size={48} weight={900} color={lit[i] > 0 ? VIO : INK}>{['0 & 6', '1 & 5', '2 & 4', '3 & 3'][i]}</Label>
          <Svg><Show from={lit[i]} to={lit[i] + 56}><circle cx={MX[i]} cy={275} r={102} fill="none" stroke={AMB} strokeWidth={7} strokeDasharray="12 9" /></Show></Svg>
        </Fragment>
      ))}
      <Label x={1000} y={112} start={L1 + 6} size={44} color={C.muted}>gaps between the greens</Label>
      {/* L2: short gap clockwise */}
      <Svg z={4}>
        <Show from={L2 + 6} to={L3 - 4}>
          <path d={`M${q0[0]} ${q0[1]} A${ar} ${ar} 0 0 1 ${q1[0]} ${q1[1]}`} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <polygon points={`${q1[0] + hx * 44},${q1[1] + hy * 44} ${q1[0] + nx * 34},${q1[1] + ny * 34} ${q1[0] - nx * 34},${q1[1] - ny * 34}`} fill={VIO} />
        </Show>
      </Svg>
      <Label x={560} y={415} center w={300} start={L2 + 10} end={L3 - 4} size={46} weight={900} color={VIO}>short gap clockwise</Label>
      <Svg><Show from={L2 + 8} to={L3 - 4}><circle cx={MX[1]} cy={275} r={102} fill="none" stroke={VIO} strokeWidth={7} /></Show></Svg>
      {/* L4: 20 each */}
      <Label x={1000} y={548} start={L4 + 4} end={L5 - 4} size={52} weight={800}>each: choose 3 of 6 = 20</Label>
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={MX[i]} y={440} start={wf(scene, 4, '20 ways') + i * 14} end={L5 - 4} color={VIO} size={60} center soft>= 20</Chip>
      ))}
      <BigRow x={1000} y={625} start={wf(scene, 4, '3 shapes')} end={L5 - 4} size={84} box>20 × 3 = 60</BigRow>
      {/* L5-6: half turn swaps the gaps */}
      <Svg><Show from={L5 + 4} to={L8 - 4}><circle cx={MX[3]} cy={275} r={102} fill="none" stroke={VIO} strokeWidth={7} /></Show></Svg>
      <Mini x={1200} y={670} s={cc} start={L6 + 4} end={L8 - 4} R={70} />
      <Label x={1420} y={620} center start={L6 + 14} end={L8 - 4} size={96} weight={900} color={RED}>≠</Label>
      <Mini x={1640} y={670} s={turnStr(cc, 4)} start={L6 + 10} end={L8 - 4} R={70} />
      <Label x={1200} y={782} center start={L6 + 6} end={L8 - 4} size={44} color={C.muted}>one fill</Label>
      <Label x={1640} y={782} center start={L6 + 12} end={L8 - 4} size={44} color={C.muted}>after a half turn</Label>
      <Label x={1000} y={500} w={880} start={wf(scene, 6, 'split evenly')} end={L7 - 4} size={48} weight={800} color={VIO}>3 reds can't split evenly</Label>
      {/* L7 */}
      <Chip x={1700} y={445} start={L7 + 6} end={L8 - 4} color={OK} size={52} center>20 ÷ 2 = 10</Chip>
      <Chip x={1700} y={445} start={L8 + 2} color={OK} size={52} center soft>10</Chip>
      <BigRow x={1000} y={640} start={L8 + 4} size={88}>60 + 10 = <span style={{ color: OK }}>70</span></BigRow>
      <Chime start={e} />
      <Chip x={1000} y={780} start={L9 + 4} color={VIO} size={46}>One color rare? Pin it down first!</Chip>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ from: number; to?: number; title: string; children: React.ReactNode }> = ({ from, to = INF, title, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 640, top: 130, width: 1240, height: 690, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <div style={{ position: 'absolute', left: 690, top: 150, fontSize: 100, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{title}</div>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const tD = L(1), tC = L(3), tA = L(5);
  const sm = (k: number) => {
    const [x, y] = spotRel(k, 90);
    return [x, y];
  };
  void sm;
  return (
    <>
      <Garden cx={330} cy={430} R={160} br={32} cells={P} />
      {/* E */}
      <TCard from={4} to={tD} title="E · 560">
        <Label x={690} y={300} start={L(0) + 8} size={60} weight={800} w={1130}>numbered spots, no ÷ for turns</Label>
        <XMark x={1690} y={230} r={60} start={wf(scene, 0, 'forgets')} />
      </TCard>
      {/* D */}
      <TCard from={tD} to={tC} title="D · 140">
        <Label x={690} y={280} start={wf(scene, 1, 'fixing')} size={54} weight={800} w={1130}>green fixed on top, then arrange the other 7: 3 red, 3 blue, 1 green = 140</Label>
        <Mini x={900} y={550} s={turnStr(P, 1)} start={L(2) + 4} R={85} rings={[{ i: 0, from: L(2) + 14, c: AMB }]} />
        <Label x={900} y={655} center start={L(2) + 6} size={44} color={C.muted}>green A on top</Label>
        <Label x={1170} y={485} center start={L(2) + 14} size={90} weight={900} color={OK}>=</Label>
        <Mini x={1440} y={550} s={turnStr(P, 5)} start={L(2) + 10} R={85} rings={[{ i: 0, from: L(2) + 14, c: AMB }]} />
        <Label x={1440} y={655} center start={L(2) + 12} size={44} color={C.muted}>green B on top</Label>
        <Label x={1170} y={565} center start={L(2) + 30} size={44} weight={800} color={OK}>same pattern</Label>
        <Label x={690} y={735} start={wf(scene, 2, 'twice')} size={54} weight={900} color={RED}>counted twice: 140 ÷ 2 = 70</Label>
      </TCard>
      {/* C */}
      <TCard from={tC} to={tA} title="C · 80">
        <BigRow x={690} y={290} start={L(3) + 10} size={88}>560 ÷ 7 = 80</BigRow>
        {Array.from({ length: 8 }, (_, k) => (
          <Mini key={k} x={770 + k * 140} y={540} s={turnStr(P, k)} start={L(4) + 4 + k * 4} R={44} />
        ))}
        <Svg><Show from={L(4) + 30}><circle cx={770} cy={540} r={74} fill="none" stroke={AMB} strokeWidth={7} strokeDasharray="12 9" /></Show></Svg>
        <Label x={770} y={625} center start={L(4) + 30} size={44} weight={800} color={AMB}>0 steps</Label>
        <Label x={690} y={700} start={wf(scene, 4, 'staying put')} size={52} weight={900} color={RED}>staying put is a turn too → 8 turns</Label>
      </TCard>
      {/* A */}
      <TCard from={tA} title="A · 35">
        <BigRow x={690} y={290} start={L(5) + 10} size={88}>560 ÷ 16 = 35</BigRow>
        <Label x={690} y={400} start={wf(scene, 5, 'flips')} size={52} weight={700} color={C.muted}>8 turns AND 8 flips = 16</Label>
        <Svg>
          <g opacity={ease(useCurrentFrame(), L(6) + 2, 10)}>
            <FlipIcon x={800} y={600} s={70} c={VIO} />
            <TurnIcon x={1200} y={600} r={60} c={OK} />
          </g>
          <XG x={800} y={600} r={62} start={L(6) + 14} />
        </Svg>
        <Label x={1290} y={570} start={L(6) + 16} size={52} weight={900} color={OK}>only turns allowed</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; m?: number[] }> = ({ y, m = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 880, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '18px 30px', fontSize: 46, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 2, 10) }}>
      <Mark on={m[0]}>8 spots</Mark> · <span style={{ color: COL.R }}>5 red</span> · <span style={{ color: COL.B }}>2 blue</span> · <span style={{ color: COL.G }}>1 green</span> · <Mark on={m[1]}>turns = same</Mark> · <Mark on={m[2]}>how many?</Mark>
    </div>
  );
};
const EMPTY = '        ';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Garden cells={EMPTY} />
    <VCard y={130} m={[wf(scene, 0, '8 spots'), wf(scene, 1, 'turns'), wf(scene, 1, 'how many')]} />
    <Chip x={1000} y={420} start={wf(scene, 0, '5 red')} color={COL.R} size={60}>5 red</Chip>
    <Chip x={1280} y={420} start={wf(scene, 0, '2 blue')} color={COL.B} size={60}>2 blue</Chip>
    <Chip x={1560} y={420} start={wf(scene, 0, 'one green')} color={COL.G} size={60}>1 green</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Garden cells={EMPTY} />
    <VCard y={130} />
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L3 = L(3), L2 = L(2), L1 = L(1);
  const e = lineEnd(scene, 2);
  const tG = wf(scene, 0, '8 spots'), tB = wf(scene, 0, '2 of the 7');
  const g1: Cell[] = Array.from({ length: 8 }, (_, k) => (k === 2 ? ([['G', tG + 14]] as Seg) : k === 4 || k === 6 ? ([['B', tB + 14 + (k - 4) * 6]] as Seg) : ' '));
  const open = [1, 2, 3, 4, 5, 6, 7];
  const g2: Cell[] = Array.from({ length: 8 }, (_, k) => (k === 0 ? 'G' : k === 2 || k === 5 ? ([['B', wf(scene, 3, '2 blue') + 10 + (k === 5 ? 10 : 0)]] as Seg) : ' '));
  return (
    <>
      <Nums R={190} start={4} />
      <Win to={L3 - 4}><Garden cells={g1} drop={80} rings={[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ i, from: tG - 4, to: tG + 30, dash: true, c: VIO }))} /></Win>
      <Win from={L3 - 4}>
        <Garden cells={g2} drop={80} rings={open.map((i) => ({ i, from: L3 + 4, to: wf(scene, 3, '2 blue') + 10 + 20, dash: true, c: VIO }))} />
      </Win>
      <BigRow x={1000} y={170} start={tG} end={L3 - 4}><Dot l="G" />8 spots</BigRow>
      <BigRow x={1000} y={280} start={tB} end={L3 - 4}><Dot l="B" />choose 2 of 7 = <span style={{ color: COL.B }}>21</span></BigRow>
      <BigRow x={1000} y={410} start={L1 + 6} end={L3 - 4} size={84} box>8 × 21 = 168</BigRow>
      <Chip x={1000} y={540} start={wf(scene, 2, 'one green')} end={L3 - 4} color={AMB} size={54}>1 green: odd</Chip>
      <BigRow x={1000} y={650} start={wf(scene, 2, '168 ÷')} end={L3 - 4} size={88}>168 ÷ 8 = <span style={{ color: OK }}>21</span></BigRow>
      <Chime start={e} />
      <Chip x={1000} y={200} start={L3 + 6} color={VIO} size={54}>green on top</Chip>
      <BigRow x={1000} y={340} start={wf(scene, 3, '2 blue')} size={80}>choose 2 of 7 = <span style={{ color: OK }}>21</span> ✓</BigRow>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Card x={60} y={150} w={1800} h={170} start={6} color={TEAL} />
      <Label x={110} y={190} start={wf(scene, 0, 'count on')} end={INF} size={62} w={1700} weight={900} color={TEAL}>Count on numbered spots, then ÷ the number of turns</Label>
      <Card x={60} y={370} w={1800} h={220} start={L1 + 2} color={VIO} />
      <Label x={110} y={405} start={L1 + 6} size={56} w={1700} weight={900} color={VIO}>…if no turn keeps a pattern the same (here: an odd color count)</Label>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-fixed': SolFixed,
  'sol1-turn': SolTurn,
  'sol1-check': SolCheck,
  'sol1-finish': SolFinish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the garden with pattern P and a big turning arrow. No answer, no choices.
export const Thumb: React.FC = () => {
  const cx = 360, cy = 340, R = 200, br = 56;
  const ar = 300;
  const a0 = rad(-62), a1 = rad(28);
  const p0 = [cx + ar * Math.cos(a0), cy + ar * Math.sin(a0)], p1 = [cx + ar * Math.cos(a1), cy + ar * Math.sin(a1)];
  const tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="n" style={{ color: RED }}>560?</span>]}>
      <svg width={700} height={680} viewBox="0 0 700 680">
        <circle cx={cx} cy={cy} r={R + br + 16} fill="#eef7f2" stroke="#c9e3d6" strokeWidth={8} />
        {P.split('').map((l, k) => {
          const [x, y] = spotRel(k, R);
          return <Stone key={k} x={cx + x} y={cy + y} r={br} l={l} fs={58} />;
        })}
        <path d={`M${p0[0]} ${p0[1]} A${ar} ${ar} 0 0 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={VIO} strokeWidth={26} strokeLinecap="round" />
        <polygon points={`${p1[0] + tx * 62},${p1[1] + ty * 62} ${p1[0] + nx * 52},${p1[1] + ny * 52} ${p1[0] - nx * 52},${p1[1] - ny * 52}`} fill={VIO} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
