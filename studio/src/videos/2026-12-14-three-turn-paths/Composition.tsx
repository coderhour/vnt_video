import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-three-turn-paths';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
// ---------- grid helpers ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const gp = (ox: number, oy: number, u: number) => (x: number, y: number): [number, number] => [ox + x * u, oy - y * u];
const GREY = '#b8bfd0';
const dirCol = (d: string) => (d === 'R' ? GRN : VIO);

type DotFn = (x: number, y: number) => { r: number; fill: string; o: number };
const Gd: React.FC<{ ox: number; oy: number; u: number; w?: number; h?: number; r?: number; lw?: number; dot?: DotFn; o?: number }> = ({ ox, oy, u, w = 4, h = 4, r = 12, lw = 3, dot, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: w + 1 }, (_, x) => <line key={`v${x}`} x1={ox + x * u} y1={oy} x2={ox + x * u} y2={oy - h * u} stroke="#d3d8e6" strokeWidth={lw} />)}
    {Array.from({ length: h + 1 }, (_, y) => <line key={`h${y}`} x1={ox} y1={oy - y * u} x2={ox + w * u} y2={oy - y * u} stroke="#d3d8e6" strokeWidth={lw} />)}
    {Array.from({ length: h + 1 }, (_, y) => Array.from({ length: w + 1 }, (_, x) => {
      const d = dot ? dot(x, y) : { r, fill: C.ink, o: 1 };
      return <circle key={`${x}-${y}`} cx={ox + x * u} cy={oy - y * u} r={d.r} fill={d.fill} opacity={d.o} />;
    }))}
  </g>
);

type Run = { dir: 'R' | 'U'; n: number; x: number; y: number };
const toRuns = (word: string): Run[] => {
  const runs: Run[] = [];
  let x = 0, y = 0;
  for (const c of word) {
    const d = c as 'R' | 'U';
    const last = runs[runs.length - 1];
    if (last && last.dir === d) last.n++;
    else runs.push({ dir: d, n: 1, x, y });
    if (d === 'R') x++; else y++;
  }
  return runs;
};
const corners = (word: string): [number, number][] => toRuns(word).slice(0, -1).map((r) => (r.dir === 'R' ? [r.x + r.n, r.y] : [r.x, r.y + r.n]));

const Pth: React.FC<{ word: string; ox: number; oy: number; u: number; start?: number; end?: number; dur?: number; prog?: number; lw?: number; o?: number; dash?: boolean; gap?: number; color?: string }> = ({
  word, ox, oy, u, start = 0, end = INF, dur = 0, prog, lw = 10, o = 1, dash = false, gap = 0, color,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end || o <= 0.01) return null;
  const runs = toRuns(word);
  const p = prog ?? (dur > 0 ? ease(f, start, dur) : 1);
  const drawn = p * word.length;
  let cum = 0;
  return (
    <g opacity={o * (1 - ease(f, end - 6, 6))}>
      {runs.map((r, i) => {
        const len = Math.max(0, Math.min(r.n, drawn - cum));
        cum += r.n;
        if (len <= 0) return null;
        const dx = r.dir === 'R' ? 1 : 0, dy = r.dir === 'U' ? -1 : 0;
        const tS = i > 0 ? gap / 2 : 0;
        const tE = i < runs.length - 1 && len >= r.n ? gap / 2 : 0;
        const bx = ox + r.x * u, by = oy - r.y * u;
        return <line key={i} x1={bx + dx * tS} y1={by + dy * tS} x2={bx + dx * (len * u - tE)} y2={by + dy * (len * u - tE)} stroke={color ?? dirCol(r.dir)} strokeWidth={lw} strokeLinecap={gap > 0 || dash ? 'butt' : 'round'} strokeDasharray={dash ? `${lw * 1.7} ${lw * 1.3}` : undefined} />;
      })}
    </g>
  );
};

const Bd: React.FC<{ x: number; y: number; v: string; start: number; color?: string; r?: number; end?: number }> = ({ x, y, v, start, color = AMB, r = 32, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`}>
      <circle r={r} fill={color} />
      <text textAnchor="middle" dy="0.35em" fontSize={48} fontWeight={900} fill="#fff">{v}</text>
    </g>
  );
};
const Ring: React.FC<{ x: number; y: number; start: number; end?: number; r?: number; color?: string }> = ({ x, y, start, end = INF, r = 40, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = 1 + 0.12 * Math.sin((f - start) / 4);
  return <circle cx={x} cy={y} r={r * k} fill="none" stroke={color} strokeWidth={7} opacity={ease(f, start, 6) * (1 - ease(f, end - 6, 6))} />;
};
const CL: React.FC<{ ox: number; oy: number; u: number; gw?: number; gh?: number; t1?: string; hl0?: number; hl1?: number }> = ({ ox, oy, u, gw = 4, gh = 4, t1 = '(4,4)', hl0 = INF, hl1 = INF }) => (
  <>
    <div style={{ position: 'absolute', right: 1920 - (ox - 12), top: oy + 2, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>{mk(hl0, '(0,0)')}</div>
    <div style={{ position: 'absolute', left: ox + gw * u + 14, top: oy - gh * u - 56, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>{mk(hl1, t1)}</div>
  </>
);
const GEM = 'RUUURRRU';

// ---------- strips of steps with gaps and cuts ----------
const Arr: React.FC<{ dir: 'R' | 'U'; size: number; color?: string }> = ({ dir, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block' }}>
    <path d={dir === 'R' ? 'M14 50 H84 M58 24 L86 50 L58 76' : 'M50 86 V16 M24 42 L50 14 L76 42'} stroke={color ?? dirCol(dir)} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
type StripP = { n: number; dir: 'R' | 'U'; x: number; y: number; tw?: number; th?: number; slot?: number; gl?: number; start: number; stagger?: number; end?: number; cuts?: number[]; cutAt?: number; gapNums?: number; bar?: { frames: number[]; gaps: number[] }; dim?: number; slots?: boolean; ghostEnd?: 'L' | 'R' };
const Strip2: React.FC<StripP> = ({ n, dir, x, y, tw = 140, th = 140, slot = 80, gl = 100, start, stagger = 6, end = INF, cuts = [], cutAt, gapNums, bar, dim = 1, slots = false, ghostEnd }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = dirCol(dir);
  const gx = (j: number) => x + (j + 1) * (tw + slot) - slot / 2;
  const cutF = cutAt ?? start + n * stagger;
  let barGap = -1;
  if (bar) bar.frames.forEach((fr, i) => { if (f >= fr) barGap = bar.gaps[i]; });
  const barDrop = bar ? ease(f, bar.frames[0], 10) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, k) => {
        const s = start + k * stagger;
        const p = ease(f, s, 12);
        return (
          <div key={k} style={{ position: 'absolute', left: x + k * (tw + slot), top: y, width: tw, height: th, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${col}`, background: dir === 'R' ? C.primarySoft : C.violetSoft, color: col, fontSize: gl, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `translateX(${(1 - p) * -50}px)` }}>
            <Arr dir={dir} size={gl * 0.9} />
          </div>
        );
      })}
      {slots && Array.from({ length: n - 1 }, (_, j) => (
        <div key={j} style={{ position: 'absolute', left: gx(j) - slot / 2 + 8, top: y + th * 0.2, width: slot - 16, height: th * 0.6, boxSizing: 'border-box', border: '4px dashed #b9c0d4', borderRadius: 12, opacity: ease(f, start + n * stagger, 8) }} />
      ))}
      {gapNums !== undefined && Array.from({ length: n - 1 }, (_, j) => (
        <div key={j} style={{ position: 'absolute', left: gx(j) - 32, top: y + th + 24, width: 64, height: 64, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, gapNums + j * 8)})` }}>{j + 1}</div>
      ))}
      {cuts.map((c) => (
        <div key={c} style={{ position: 'absolute', left: gx(c) - 6, top: y - 20, width: 12, height: th + 40, borderRadius: 6, background: C.ink, opacity: ease(f, cutF, 8), transform: `scaleY(${ease(f, cutF, 8)})` }} />
      ))}
      {bar && barGap >= 0 && (
        <div style={{ position: 'absolute', left: gx(barGap) - 8, top: y - 40 - (1 - barDrop) * 90, width: 16, height: th + 80, borderRadius: 8, background: C.ink, opacity: barDrop, boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />
      )}
      {ghostEnd && (() => {
        const bx = ghostEnd === 'L' ? x - slot / 2 : x + n * tw + (n - 1) * slot + slot / 2;
        return (
          <>
            <div style={{ position: 'absolute', left: bx - 6, top: y - 20, width: 12, height: th + 40, borderRadius: 6, background: C.ink, opacity: 0.5 * ease(f, cutF, 8) }} />
            <div style={{ position: 'absolute', left: bx - 30, top: y - 78, width: 60, textAlign: 'center', fontSize: 60, fontWeight: 900, color: RED, opacity: ease(f, cutF, 8) }}>×</div>
          </>
        );
      })()}
    </div>
  );
};
const RowS: React.FC<{ x: number; y: number; dir: 'R' | 'U'; cuts: number[]; start: number; end?: number; ghostEnd?: 'L' | 'R'; dim?: number }> = ({ x, y, dir, cuts, start, end, ghostEnd, dim }) => (
  <Strip2 n={4} dir={dir} x={x} y={y} tw={84} th={84} slot={36} gl={56} start={start} stagger={3} cuts={cuts} cutAt={start + 14} end={end} ghostEnd={ghostEnd} dim={dim} />
);

const ArrowRow: React.FC<{ word: string; x: number; y: number; starts: number[]; size?: number; dim?: number; glow?: boolean; end?: number; ringAt?: number; hotLast?: number }> = ({ word, x, y, starts, size = 100, dim = 1, glow = false, end = INF, ringAt, hotLast }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const tw = size + 10;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {word.split('').map((d, i) => {
        const p = pop(f, starts[i]);
        const hot = (glow && f >= starts[i]) || (ringAt !== undefined && i === 0 && f >= ringAt) || (hotLast !== undefined && i === word.length - 1 && f >= hotLast);
        return (
          <div key={i} style={{ width: tw, height: size, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${hot ? AMB : dirCol(d)}`, background: d === 'R' ? C.primarySoft : C.violetSoft, color: dirCol(d), fontSize: size * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.05, p)})`, opacity: ease(f, starts[i], 6), boxShadow: hot ? `0 0 18px ${AMB}` : 'none' }}>
            <Arr dir={d as 'R' | 'U'} size={size * 0.7} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- 3x3 gallery of mini grids ----------
const wordAB = (c: number, r: number) => { const a = c + 1, b = r + 1; return 'R'.repeat(a) + 'U'.repeat(b) + 'R'.repeat(4 - a) + 'U'.repeat(4 - b); };
const swapW = (w: string) => w.replace(/[RU]/g, (m) => (m === 'R' ? 'U' : 'R'));
const Gallery: React.FC<{ x0: number; y0: number; u?: number; px?: number; py?: number; start: number; end?: number; flip?: number; swap?: boolean; diag?: number; grey?: boolean; o?: number }> = ({
  x0, y0, u = 40, px = 200, py = 180, start, end = INF, flip, swap = false, diag, grey = false, o = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <Svg>
      <g opacity={o * (1 - ease(f, end - 7, 7))}>
        {Array.from({ length: 9 }, (_, i) => {
          const c = i % 3, r = Math.floor(i / 3);
          const ox = x0 + c * px, top = y0 + r * py, oy = top + 4 * u;
          const op = ease(f, start + i * 3, 8);
          const fl = flip === undefined ? (swap ? 1 : 0) : ease(f, flip + i * 2, 12);
          const w0 = wordAB(c, r);
          return (
            <g key={i} opacity={op}>
              <rect x={ox - 14} y={top - 14} width={4 * u + 28} height={4 * u + 28} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} />
              <Gd ox={ox} oy={oy} u={u} r={4} lw={2} />
              {diag !== undefined && <line x1={ox} y1={oy} x2={ox + 4 * u} y2={oy - 4 * u} stroke={AMB} strokeWidth={5} strokeDasharray="12 8" opacity={ease(f, diag, 10)} />}
              <Pth word={w0} ox={ox} oy={oy} u={u} lw={7} o={1 - fl} color={grey ? GREY : undefined} />
              <Pth word={swapW(w0)} ox={ox} oy={oy} u={u} lw={7} o={fl} color={grey ? GREY : undefined} />
            </g>
          );
        })}
      </g>
    </Svg>
  );
};

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; a?: number; b?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, a = INF, b = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A path goes from {mk(a, <Tex tex="(0,0)" size={sz} />)} to {mk(b, <Tex tex="(4,4)" size={sz} />)}, moving {mk(m2, 'one unit right or one unit up')} at a time. How many such paths {mk(m3, <>change direction exactly <Tex tex="3" size={sz} /></>)} times?
    </div>
  );
};
const CH = ['6', '9', '12', '18', '36'];
const Choices5: React.FC<{ x: number; y: number; size?: number; col?: boolean; start?: number; end?: number; pulses?: number[]; red?: Record<number, number>; okAt?: number }> = ({ x, y, size = 48, col = false, start = 0, end = INF, pulses = [], red = {}, okAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: col ? 'column' : 'row', gap: col ? 18 : 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isRed = red[i] !== undefined && f >= red[i];
        const ok = i === 3 && f >= okAt;
        const gp2 = ok ? Math.min(1.12, pop(f, okAt)) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: ok ? OK : isRed ? '#fdecec' : C.card, color: ok ? '#fff' : isRed ? RED : C.ink, border: `4px solid ${ok ? OK : isRed ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp2})` }}>
            <span style={{ opacity: 0.55, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{ok ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, sk = 0) => wf(scene, 0, p, sk);
  const P = gp(720, 770, 120);
  const [t1, t2, t3] = [w('turns three times', 0), w('turns three times', 1), w('turns three times', 2)];
  const cs = corners(GEM);
  const g = w('guess');
  return (
    <>
      <Svg>
        <Gd ox={720} oy={770} u={120} />
        <Pth word={GEM} ox={720} oy={770} u={120} />
        {cs.map(([x, y], i) => <Bd key={i} x={P(x, y)[0] - 46} y={P(x, y)[1] - 46} v={String(i + 1)} start={[t1, t2, t3][i]} color={AMB} />)}
      </Svg>
      <CL ox={720} oy={770} u={120} />
      <Chip x={300} y={560} start={0} color={VIO} soft size={48}>Gemma's path</Chip>
      <Chip x={1330} y={380} start={w('four turns')} color={AMB} size={72}>4 turns?</Chip>
      <Chip x={1290} y={540} start={w('more')} color={GRN} soft size={56}>more</Chip>
      <Label x={1520} y={540} center start={w('more') + 8} size={72} weight={900}>?</Label>
      <Chip x={1580} y={540} start={w('fewer')} color={VIO} soft size={56}>fewer</Chip>
      {f >= g && (
        <div style={{ position: 'absolute', left: 1500, top: 700, transform: `translateX(-50%) scale(${pop(f, g) * (1 + 0.05 * Math.sin((f - g) / 4))})`, background: VIO, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>Guess!</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const ox = 720 - 560 * k, u = 120 - 10 * k, oy = 770;
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const z1 = w(0, 'zero zero'), z2 = w(0, 'four four');
  const P = gp(ox, oy, u);
  const ch = w(2, 'here are the choices');
  const pulses = [0, 1, 2, 3, 4].map((i) => ch + i * 8);
  const a1 = w(1, 'right'), a2 = w(1, 'up', 0, 0);
  return (
    <>
      <Svg>
        <Gd ox={ox} oy={oy} u={u} />
        <Pth word={GEM} ox={ox} oy={oy} u={u} />
        <Ring x={P(0, 0)[0]} y={P(0, 0)[1]} start={z1} end={z1 + 40} r={36} />
        <Ring x={P(4, 4)[0]} y={P(4, 4)[1]} start={z2} end={z2 + 40} r={36} />
      </Svg>
      <CL ox={ox} oy={oy} u={u} hl0={z1} hl1={z2} />
      <QCard x={940} y={130} w={940} sz={48} a={z1} b={z2} m2={w(1, 'one unit right')} m3={w(2, 'change direction')} />
      <Choices5 x={940} y={570} pulses={pulses} />
      <Chip x={640} y={610} start={a1} color={GRN} soft size={48}>→ right</Chip>
      <Chip x={640} y={700} start={a2} color={VIO} soft size={48}>↑ up</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const ox = 190, oy = 780, u = 80;
  const P = gp(ox, oy, u);
  const d0 = 20;
  const prog = Math.max(0, Math.min(1, (f - d0) / 80));
  const step = Math.ceil(prog * 8 - 1e-6);
  const cs = corners(GEM);
  const ct = [w(2, 'then', 0, 0), w(2, 'then', 0, 1), w(2, 'then', 0, 2)]; // corner badges at "then up / right / up"
  const tiles = (dir: 'R' | 'U', s: number) => Array.from({ length: 4 }, (_, i) => (
    <div key={`${dir}${i}`} style={{ position: 'absolute', left: 1290 + (dir === 'R' ? 0 : 4) * 68 + i * 68, top: 468, width: 62, height: 62, boxSizing: 'border-box', borderRadius: 10, border: `4px solid ${dirCol(dir)}`, background: dir === 'R' ? C.primarySoft : C.violetSoft, color: dirCol(dir), fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, s + i * 4)})` }}><Arr dir={dir} size={42} /></div>
  ));
  return (
    <>
      <QCard x={60} y={108} w={1800} sz={48} />
      <Choices5 x={60} y={344} size={48} />
      <Svg>
        <Gd ox={ox} oy={oy} u={u} r={9} lw={3} />
        <Pth word={GEM} ox={ox} oy={oy} u={u} lw={8} o={0.22} />
        <Pth word={GEM} ox={ox} oy={oy} u={u} lw={8} prog={prog} start={d0} />
        <Ring x={P(1, 0)[0]} y={P(1, 0)[1]} start={w(1, 'switches')} end={w(1, 'switches') + 50} r={30} />
        {cs.map(([x, y], i) => <Bd key={i} x={P(x, y)[0] - 38} y={P(x, y)[1] - 38} v={String(i + 1)} start={ct[i]} r={28} />)}
        {cs.map(([x, y], i) => <Ring key={`r${i}`} x={P(x, y)[0]} y={P(x, y)[1]} start={ct[i]} end={ct[i] + 30} r={30} />)}
      </Svg>
      <CL ox={ox} oy={oy} u={u} />
      {f >= d0 && step >= 1 && f < w(1, 'a turn') && <Label x={560} y={600} center={false} start={d0} size={56} color={VIO}>step {step}</Label>}
      <EqSplit x={700} y={466} size={72} parts={[[W('8 steps:'), w(0, 'eight')], [W('4 right,'), w(0, 'four')], [W('4 up'), w(0, 'four', 0, 1)]]} />
      {tiles('R', w(0, 'four'))}
      {tiles('U', w(0, 'four', 0, 1))}
      <EqSplit x={700} y={566} size={72} parts={[[<span key="a">Turn = switch between <span style={{ color: GRN }}>→</span> and <span style={{ color: VIO }}>↑</span></span>, w(1, 'a turn')]]} />
      <EqSplit x={700} y={656} size={72} parts={[[W('Gemma: 3 turns'), w(2, 'three turns')]]} />
      <EqSplit x={700} y={746} size={72} parts={[[W('Goal: count all paths with exactly 3 turns'), w(3, 'count')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1240} sz={48} />
    <Choices5 x={60} y={470} size={48} />
    <Svg>
      <Gd ox={960} oy={795} u={85} r={9} lw={3} />
      <Pth word={GEM} ox={960} oy={795} u={85} lw={9} />
    </Svg>
    <CL ox={960} oy={795} u={85} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: runs ----------
const SolRuns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const ox = 150, oy = 770, u = 90;
  const run = w(0, 'a run', 1);
  const gap = 44 * ease(f, run, 14);
  const r1 = sq(scene, 2, 'right up right up');
  const r2 = sq(scene, 2, 'up right up right', 'or');
  const pick = w(3, 'start with a right', 3);
  return (
    <>
      <Svg>
        <Gd ox={ox} oy={oy} u={u} r={10} />
        <Pth word={GEM} ox={ox} oy={oy} u={u} gap={gap} />
      </Svg>
      <CL ox={ox} oy={oy} u={u} />
      <Chip x={ox + 1.4 * u} y={oy - 3 * u + 10} start={run} color={AMB} size={48}>run</Chip>
      <EqSplit x={700} y={190} size={80} parts={[[W('3 turns'), w(1, 'three turns')], [W('→ 4 runs'), w(1, 'four runs')]]} />
      <ArrowRow word="RURU" x={700} y={380} starts={r1} glow={f >= pick} />
      <ArrowRow word="URUR" x={700} y={520} starts={r2} dim={1 - 0.65 * ease(f, pick, 10)} />
      <EqSplit x={700} y={680} size={72} parts={[[<span key="a"><span style={{ color: GRN }}>2 right runs,</span></span>, w(3, 'two right')], [<span key="b"><span style={{ color: VIO }}>2 up runs</span></span>, w(3, 'and two up')]]} />
    </>
  );
};

const Web: React.FC<{ web: [number, number][]; rowsY: number[]; s0: number }> = ({ web, rowsY, s0 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {web.map(([i, j], n) => <line key={n} x1={800} y1={rowsY[i] + 42} x2={1030} y2={rowsY[j] + 42} stroke={AMB} strokeWidth={5} opacity={0.75 * ease(f, s0 + n * 6, 8)} />)}
    </Svg>
  );
};
// ---------- solution 1: cuts ----------
const SolCuts: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L2 = at(scene, 2);
  const L4 = at(scene, 4);
  const GAL = w(4, 'is nine', 1);
  const rowsY = [210, 320, 430];
  const web: [number, number][] = [];
  [0, 1, 2].forEach((i) => [0, 1, 2].forEach((j) => web.push([i, j])));
  return (
    <>
      {/* L1-L2: the big strip */}
      <Strip2 n={4} dir="R" x={560} y={240} start={8} stagger={8} slots end={L2} gapNums={w(0, 'three gaps')} bar={{ frames: [w(1, 'cut'), w(1, 'three'), w(1, 'so')], gaps: [0, 1, 2] }} />
      <Label x={960} y={470} start={w(1, 'three ways')} end={L2} size={80} weight={900} color={GRN}>3 ways</Label>
      {/* L3: three rows */}
      <Win from={L2} to={GAL + 4}>
        {[0, 1, 2].map((k) => (
          <RowS key={k} x={120} y={rowsY[k]} dir="R" cuts={[k]} start={[w(2, 'one then three'), w(2, 'two and two'), w(2, 'or three')][k]} />
        ))}
        <EqSplit x={600} y={rowsY[0] + 8} parts={[[T`1 +`, w(2, 'one then three')], [T`3`, w(2, 'one then three', 2)]]} />
        <EqSplit x={600} y={rowsY[1] + 8} parts={[[T`2 +`, w(2, 'two and two')], [T`2`, w(2, 'two and two', 2)]]} />
        <EqSplit x={600} y={rowsY[2] + 8} parts={[[T`3 +`, w(2, 'or three', 1)], [T`1`, w(2, 'then one', 1)]]} />
        <Label x={322} y={130} start={L2} size={56} color={GRN} weight={900}>3 ways</Label>
        <Strip2 n={4} dir="R" x={120} y={590} tw={84} th={84} slot={36} gl={56} start={w(2, 'every run')} stagger={3} cuts={[]} dim={0.55} ghostEnd="L" end={at(scene, 3)} />
        <Strip2 n={4} dir="R" x={120} y={700} tw={84} th={84} slot={36} gl={56} start={w(2, 'every run') + 14} stagger={3} cuts={[]} dim={0.55} ghostEnd="R" end={at(scene, 3)} />
        <Label x={760} y={650} center={false} start={w(2, 'at least')} end={at(scene, 3)} size={56} color={RED}>each run: at least 1 step</Label>
        {/* L4: the up strips */}
        {[0, 1, 2].map((k) => (
          <RowS key={`u${k}`} x={1040} y={rowsY[k]} dir="U" cuts={[k]} start={w(3, 'four') + k * 10} />
        ))}
        <Label x={1262} y={130} start={w(3, 'three ways')} size={56} color={VIO} weight={900}>3 ways</Label>
        {/* L5: every right split with every up split */}
        <Web web={web} rowsY={rowsY} s0={w(4, 'any right split')} />
      </Win>
      <EqSplit x={960} y={760} center parts={[[T`3 \times 3 =`, w(4, 'three times three')], [T`9`, w(4, 'is nine', 1)]]} />
      <Gallery x0={140} y0={200} start={GAL} />
      <Label x={420} y={125} start={GAL} size={56} color={GRN} weight={900}>start right</Label>
    </>
  );
};

// ---------- solution 1: flip ----------
const SolFlip: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const flipAt = w(0, 'the diagonal', 1);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Gallery x0={140} y0={200} start={-100} />
      <Label x={420} y={125} start={0} size={56} color={GRN} weight={900}>start right</Label>
      <Gallery x0={1000} y0={200} start={w(0, 'flip')} diag={w(0, 'across the diagonal')} flip={flipAt} />
      <Label x={1280} y={125} start={w(0, 'an up step', 1)} end={w(1, 'nine more')} size={56} color={VIO} weight={900}>start up</Label>
      <Label x={1280} y={125} start={w(1, 'nine more')} size={56} color={VIO} weight={900}>9 more</Label>
      <EqSplit x={960} y={745} center end={L2} parts={[[<span key="a"><span style={{ color: GRN }}>→</span> becomes <span style={{ color: VIO }}>↑</span>, <span style={{ color: VIO }}>↑</span> becomes <span style={{ color: GRN }}>→</span></span>, w(1, 'rights become')]]} />
      <EqSplit x={520} y={760} end={L3} parts={[[T`9 +`, w(2, 'nine')], [T`9 = ?`, w(2, 'nine', 0, 1)]]} />
      <EqSplit x={520} y={760} parts={[[T`9 + 9 =`, L3], [T`18`, w(3, 'eighteen')]]} lastColor={OK} />
      <Choices5 x={1640} y={200} col size={48} start={L3} okAt={w(3, 'choice d')} />
      <Confetti x={1250} y={730} start={end} seed={14} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the middle corner ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const ox = 260, oy = 770, u = 120;
  const P = gp(ox, oy, u);
  const EX = 'RRURRUUU';
  const cs = corners(EX);
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const bT = w(0, 'middle');
  const litT = w(2, 'nine');
  const litp = ease(f, litT, 14);
  const inside = (x: number, y: number) => x >= 1 && x <= 3 && y >= 1 && y <= 3;
  const dot: DotFn = (x, y) => (inside(x, y) ? { r: 12 + 8 * litp, fill: litp > 0.3 ? AMB : C.ink, o: 1 } : { r: 12, fill: C.ink, o: 1 - 0.7 * litp });
  const dots: [number, number][] = [];
  for (let b = 1; b <= 3; b++) for (let a = 1; a <= 3; a++) dots.push([a, b]);
  const wr = (a: number, b: number) => 'R'.repeat(a) + 'U'.repeat(b) + 'R'.repeat(4 - a) + 'U'.repeat(4 - b);
  const wu = (a: number, b: number) => 'U'.repeat(b) + 'R'.repeat(a) + 'U'.repeat(4 - b) + 'R'.repeat(4 - a);
  const Fr = dots.map((_, k) => w(4, 'each inside') + k * 20);
  const Fu = dots.map((_, k) => L5 + 6 + k * 10);
  const nxt = (F: number[], k: number, lim: number) => (k < 8 ? F[k + 1] : lim);
  const cntR = Fr.filter((x) => f >= x).length;
  const cntU = Fu.filter((x) => f >= x).length;
  const edge = w(3, 'edge');
  return (
    <>
      <Svg>
        <Gd ox={ox} oy={oy} u={u} dot={dot} />
        {/* the example path, until the sweeps start */}
        <Pth word={EX} ox={ox} oy={oy} u={u} dur={30} end={L3} />
        {cs.map(([x, y], i) => <Bd key={i} x={P(x, y)[0] - 44} y={P(x, y)[1] - 44} v={String(i + 1)} start={bT + i * 8} end={L3} />)}
        <Ring x={P(2, 1)[0]} y={P(2, 1)[1]} start={w(0, 'second')} end={L3} r={48} />
        {/* L4: a ghost with the middle corner on the edge */}
        <Pth word="UURRRRUU" ox={ox} oy={oy} u={u} dur={24} start={w(3, 'every')} end={L4} dash color={RED} lw={9} />
        <Ring x={P(0, 2)[0]} y={P(0, 2)[1]} start={edge} end={L4} r={26} color={RED} />
        {/* L5: start right sweep */}
        {dots.map(([a, b], k) => (
          <g key={`r${k}`}>
            <Pth word={wr(a, b)} ox={ox} oy={oy} u={u} start={Fr[k]} dur={8} end={nxt(Fr, k, L5)} />
            <Pth word={wr(a, b)} ox={ox} oy={oy} u={u} start={nxt(Fr, k, L5)} end={L6} o={0.13} lw={8} />
            <Ring x={P(a, b)[0]} y={P(a, b)[1]} start={Fr[k]} end={nxt(Fr, k, L5)} r={36} />
          </g>
        ))}
        {/* L6: start up sweep (dashed) */}
        {dots.map(([a, b], k) => (
          <g key={`u${k}`}>
            <Pth word={wu(a, b)} ox={ox} oy={oy} u={u} start={Fu[k]} dur={6} end={nxt(Fu, k, L6)} dash />
            <Pth word={wu(a, b)} ox={ox} oy={oy} u={u} start={nxt(Fu, k, L6)} end={L6 + 60} o={0.13} lw={8} dash />
            <Ring x={P(a, b)[0]} y={P(a, b)[1]} start={Fu[k]} end={nxt(Fu, k, L6)} r={36} />
          </g>
        ))}
      </Svg>
      <CL ox={ox} oy={oy} u={u} />
      <Label x={960} y={210} center={false} start={bT + 16} end={L1} size={56}>2 = the middle turn</Label>
      <Label x={960} y={210} center={false} start={w(1, 'it\'s where')} end={L2} size={56}><span style={{ color: VIO }}>↑</span> comes in, <span style={{ color: GRN }}>→</span> goes out</Label>
      <Flow scene={scene} x={P(2, 1)[0]} y={P(2, 1)[1]} a={w(1, 'stops going')} b={w(1, 'turns right')} end={L2} />
      <Label x={960} y={330} center={false} start={litT} end={L4} size={64} color={AMB} weight={900}>9 inside dots</Label>
      <Label x={P(0, 0)[0] + 20} y={P(0, 0)[1] - 150} center={false} start={w(3, 'at least')} end={L4} size={64} color={RED} weight={900}>0</Label>
      <Label x={960} y={440} center={false} start={w(3, 'at least')} end={L4} size={56} color={RED}>first run = 0 steps</Label>
      {f >= Fr[0] && f < L5 && <Label x={960} y={270} center={false} start={Fr[0]} end={L5} size={64} color={GRN} weight={900}>start right ×{cntR}</Label>}
      {f >= Fu[0] && f < L6 + 60 && <Label x={960} y={270} center={false} start={Fu[0]} end={L6} size={64} color={VIO} weight={900}>start up ×{cntU}</Label>}
      <EqSplit x={960} y={380} end={L6} parts={[[T`2`, w(5, 'two paths')], [W('per dot'), w(5, 'per dot')]]} />
      <EqSplit x={960} y={480} end={L6} parts={[[T`2 \times`, w(5, 'per dot', 1)], [T`9 =`, w(5, 'nine dots')], [T`18`, w(5, 'eighteen')]]} lastColor={OK} />
      <Card x={940} y={330} w={900} h={270} color={GRN} start={w(6, 'pick')} />
      <Label x={980} y={360} center={false} w={820} start={w(6, 'pick')} size={56} weight={800}>Pick this one when counting dots is easier than splitting steps</Label>
    </>
  );
};
const Flow: React.FC<{ scene: Scene; x: number; y: number; a: number; b: number; end: number }> = ({ x, y, a, b, end }) => {
  const f = useCurrentFrame();
  if (f < a - 6 || f >= end) return null;
  const pa = ease(f, a, 22), pb = ease(f, b, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 90, top: y + 110 - pa * 70 - 40, opacity: ease(f, a - 6, 6) * (1 - pb) }}><Arr dir="U" size={84} /></div>
      <div style={{ position: 'absolute', left: x + 20 + pb * 60, top: y - 100, opacity: pb }}><Arr dir="R" size={84} /></div>
    </>
  );
};

// ---------- payoff: four turns ----------
const Payoff: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const rowsY = [210, 320, 430];
  return (
    <>
      <Win from={0} to={L1}>
        <ArrowRow word="RURUR" x={640} y={200} starts={[w(0, 'start right'), w(0, 'four turns'), w(0, 'four turns', 1), w(0, 'make'), w(0, 'five')]} />
        <EqSplit x={960} y={370} center size={80} parts={[[W('4 turns'), w(0, 'four turns')], [W('→ 5 runs'), w(0, 'five runs')]]} />
        <EqSplit x={960} y={480} center size={80} parts={[[<span key="a" style={{ color: GRN }}>3 right,</span>, w(0, 'three right')], [<span key="b" style={{ color: VIO }}>2 up</span>, w(0, 'two up')]]} />
      </Win>
      <Win from={L1} to={L2}>
        {[[0, 1], [0, 2], [1, 2]].map((c, k) => <RowS key={k} x={120} y={rowsY[k]} dir="R" cuts={c} start={w(1, 'two cuts') + k * 8} />)}
        <Label x={322} y={130} start={w(1, 'three ways')} size={56} color={GRN} weight={900}>3 ways</Label>
        {[0, 1, 2].map((k) => <RowS key={`u${k}`} x={1040} y={rowsY[k]} dir="U" cuts={[k]} start={w(1, 'the ups') + k * 8} />)}
        <Label x={1262} y={130} start={w(1, 'three ways', 0, 1)} size={56} color={VIO} weight={900}>3 ways</Label>
        <EqSplit x={960} y={600} center parts={[[T`3 \times 3 =`, w(1, "that's")], [T`9`, w(1, 'nine')]]} />
      </Win>
      <Win from={L2}>
        <EqSplit x={640} y={230} parts={[[W('start up:'), w(2, 'start up')], [T`9`, w(2, 'nine more')], [W('more'), w(2, 'nine more', 1)]]} />
        <EqSplit x={640} y={340} parts={[[T`9 + 9 =`, w(2, 'eighteen') - 6], [T`18`, w(2, 'eighteen')]]} lastColor={OK} />
        <Card x={460} y={470} w={800} h={270} color={VIO} start={w(2, "so it's a tie")} />
        <Label x={860} y={490} start={w(2, "so it's a tie")} size={72} weight={900}>3 turns: 18</Label>
        <Label x={860} y={595} start={w(2, "so it's a tie") + 9} size={72} weight={900}>4 turns: 18</Label>
        <Chip x={1110} y={330} center start={w(2, "so it's a tie") - 12} color={GRN} soft size={48}>more</Chip>
        <Chip x={1350} y={330} center start={w(2, "so it's a tie") - 12} color={VIO} soft size={48}>fewer</Chip>
        <Strike x={1040} y={368} w={140} start={w(2, "so it's a tie")} />
        <Strike x={1265} y={368} w={170} start={w(2, "so it's a tie") + 6} />
        <Chip x={1330} y={540} start={w(2, "a tie", 1)} color={AMB} size={100}>TIE!</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  return (
    <>
      <Choices5 x={480} y={112} size={48} red={{ 1: w(0, 'choice b'), 0: w(1, 'choice a'), 2: w(2, 'choice c'), 4: w(3, 'choice e') }} />
      <Card x={80} y={215} w={1760} h={590} start={0} />
      {/* L1: B 9 */}
      <Win from={0} to={L[1]}>
        <Gallery x0={300} y0={290} u={36} px={180} py={170} start={w(0, 'nine')} />
        <Label x={552} y={228} start={w(0, 'nine')} size={52} color={GRN} weight={900}>start right</Label>
        <Label x={830} y={450} center={false} start={w(0, 'nine')} size={96} color={GRN} weight={900}>9</Label>
        <Gallery x0={1000} y0={290} u={36} px={180} py={170} start={w(0, 'only')} swap grey o={0.6} />
        <Label x={1252} y={228} start={w(0, 'only')} size={52} color={MET} weight={900}>start up</Label>
        <Cross x={1000} y={290} w={504} h={500} start={w(0, 'step')} />
      </Win>
      {/* L2: A 6 */}
      <Win from={L[1]} to={L[2]}>
        <ArrowRow word="RUR" x={320} y={250} starts={[w(1, 'three') , w(1, 'three') + 6, w(1, 'runs')]} />
        <Label x={800} y={270} center={false} start={w(1, 'runs')} size={56}>3 runs</Label>
        <Label x={1000} y={270} center={false} start={w(1, 'two')} size={56} color={RED}>2 turns</Label>
        <EqSplit x={320} y={460} size={64} parts={[[T`3 + 3 =`, w(1, 'two')], [T`6`, w(1, 'turns')]]} />
      </Win>
      {/* L3: C 12 */}
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={320} y={290} size={72} parts={[[T`3 +`, w(2, 'three plus three')], [T`3 =`, w(2, 'three plus three', 2)], [T`6`, w(2, 'then')]]} />
        <Strike x={310} y={328} w={420} start={w(2, 'then')} />
        <Label x={820} y={305} center={false} size={52} color={RED} start={w(2, 'then')}>add, not multiply</Label>
        <EqSplit x={320} y={440} size={72} parts={[[T`6 \times 2 =`, w(2, 'doubled')], [T`12`, w(2, 'doubled') + 8]]} />
      </Win>
      {/* L4-L5: E 36 */}
      <Win from={L[3]} to={L[5]}>
        <Eq x={320} y={300} start={w(3, 'doubled')} tex={T`9`} size={72} />
        <Eq x={400} y={300} start={w(3, 'doubled')} tex={T`\times 2`} size={72} />
        <Eq x={580} y={300} start={w(3, 'then')} tex={T`\times 2`} size={72} />
        <Eq x={760} y={300} start={w(3, 'last')} tex={T`= 36`} size={72} />
        <Label x={455} y={410} start={w(3, 'first step')} size={48} color={VIO}>first step</Label>
        <Label x={635} y={480} start={w(3, 'last')} size={48} color={VIO}>last step</Label>
        <Strike x={570} y={338} w={140} start={w(4, 'the last')} />
      </Win>
      <Win from={L[5]}>
        <ArrowRow word="RURU" x={320} y={320} starts={[w(5, 'four'), w(5, 'straight'), w(5, 'stretches'), w(5, 'that')]} ringAt={w(5, 'starts right')} hotLast={w(5, 'ends going')} />
        <Label x={320} y={500} center={false} start={w(5, 'always')} size={56} color={VIO}>the last arrow is always ↑</Label>
      </Win>
    </>
  );
};
const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (f < start) return null;
  return (
    <Svg>
      <line x1={x} y1={y} x2={x + w * p} y2={y + h * p} stroke={RED} strokeWidth={14} strokeLinecap="round" />
      <line x1={x + w} y1={y} x2={x + w - w * p} y2={y + h * p} stroke={RED} strokeWidth={14} strokeLinecap="round" />
    </Svg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; m1?: number; m3?: number }> = ({ x, y, w, m1 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A path goes from <Tex tex="(0,0)" size={48} /> to {mk(m1, <Tex tex="(6,3)" size={48} />)}, moving one unit right or one unit up at a time. How many paths {mk(m3, <>change direction exactly <Tex tex="3" size={48} /></>)} times?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const six = w(0, 'six across');
  return (
    <>
      <VCard x={60} y={125} w={1800} m1={six} m3={w(0, 'exactly')} />
      <Svg>
        <Gd ox={280} oy={770} u={100} w={6} h={3} r={12} />
      </Svg>
      <CL ox={280} oy={770} u={100} gw={6} gh={3} t1="(6,3)" hl1={six} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={125} w={1240} />
    <Svg>
      <Gd ox={150} oy={770} u={70} w={6} h={3} r={9} lw={2} />
    </Svg>
    <CL ox={150} oy={770} u={70} gw={6} gh={3} t1="(6,3)" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const end = lineEnd(scene, 4);
  const TW = 110, SL = 56;
  return (
    <>
      <Strip2 n={6} dir="R" x={100} y={140} tw={TW} th={100} slot={SL} gl={80} start={w(0, 'six right')} stagger={4} slots gapNums={w(0, 'five gaps')} />
      <Label x={1140} y={150} center={false} start={w(0, 'five ways')} size={64} color={GRN} weight={900}>5 ways</Label>
      <Strip2 n={3} dir="U" x={100} y={340} tw={TW} th={100} slot={SL} gl={80} start={w(1, 'three up')} stagger={4} slots gapNums={w(1, 'two gaps')} />
      <Label x={640} y={350} center={false} start={w(1, 'two ways')} size={64} color={VIO} weight={900}>2 ways</Label>
      <EqSplit x={150} y={555} parts={[[T`5 \times 2 =`, w(2, 'five times two')], [T`10`, w(2, 'is ten', 1)]]} />
      <EqSplit x={150} y={640} parts={[[W('start up:'), w(2, 'starting up')], [T`10`, w(2, 'ten more')], [W('more'), w(2, 'ten more', 1)]]} />
      <EqSplit x={150} y={715} size={72} parts={[[T`10 + 10 =`, w(3, 'so the number')], [T`20`, w(4, 'twenty')]]} lastColor={OK} />
      <Confetti x={1500} y={640} start={end} seed={20} />
      <Badge x={1500} y={640} value="20" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const L2 = at(scene, 2);
  return (
    <>
      <Label x={960} y={190} start={w(0, 'new run')} end={at(scene, 1)} size={72} weight={900}>Each turn starts a new run</Label>
      <Label x={960} y={310} start={w(0, 'split each')} end={at(scene, 1)} size={64} weight={800} color={GRN}>Cut each direction's steps in the gaps</Label>
      <Strip2 n={4} dir="R" x={560} y={470} th={110} start={w(0, 'split each')} cuts={[1]} cutAt={w(0, 'cuts')} slots end={at(scene, 1)} />
      <Label x={960} y={190} start={w(1, 'multiply')} end={L2} size={72} weight={900} color={VIO}>Multiply the ways</Label>
      <Chip x={500} y={360} start={w(1, 'both')} end={L2} color={GRN} soft size={64}>→ first</Chip>
      <Label x={960} y={360} start={w(1, 'both')} end={L2} size={72} weight={900}>+</Label>
      <Chip x={1100} y={360} start={w(1, 'starting')} end={L2} color={VIO} soft size={64}>↑ first</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Sketch a five-turn path tonight, then count its runs!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-runs': SolRuns,
  'sol1-cuts': SolCuts,
  'sol1-flip': SolFlip,
  sol2: Sol2,
  payoff: Payoff,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 4x4 grid, Gemma's 3-turn path and a faint 4-turn path. No numbers of paths, no answer.
export const Thumb: React.FC = () => {
  const ox = 70, oy = 500, u = 105;
  const P = gp(ox, oy, u);
  const g3 = corners(GEM), g4 = corners('URRUURRU');
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Right, Up,', <span key="u" style={{ color: RED }}>Right, Up</span>]}>
      <svg width={560} height={600} viewBox="0 0 560 600">
        <Gd ox={ox} oy={oy} u={u} r={9} lw={3} />
        <Pth word="URRUURRU" ox={ox} oy={oy} u={u} lw={9} dash color={AMB} o={0.9} />
        <Pth word={GEM} ox={ox} oy={oy} u={u} lw={14} />
        {g3.map(([x, y], i) => <Bd key={`a${i}`} x={P(x, y)[0] - 36} y={P(x, y)[1] - 36} v={String(i + 1)} start={-30} color={GRN} r={30} />)}
        {g4.map(([x, y], i) => <Bd key={`b${i}`} x={P(x, y)[0] + (i === 3 ? 38 : -38)} y={P(x, y)[1] + 38} v={String(i + 1)} start={-30} color={AMB} r={30} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
