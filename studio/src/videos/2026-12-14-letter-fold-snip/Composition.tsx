import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { MAIN, MAIN_CUT, MAIN_DOTS, VAR, VAR_CUT, VAR_DOTS, pose, type Chain } from './fold';
import WORDS from './words.json';

export const SLUG = '2026-12-14-letter-fold-snip';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const PAPER = '#fffaf0';
const THIRD = [TEAL, VIO, AMB];
const TINT = ['rgba(12,194,129,0.22)', 'rgba(123,97,255,0.2)', 'rgba(245,159,10,0.24)'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken phrase in line i (word timing from whisper alignment, words.json). */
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks (HTML) ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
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

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A paper strip is folded into {mk(m1, 'three equal parts, like a letter')}, and then {mk(m2, 'folded in half')}. {mk(m3, 'One straight cut')} is made across the folded strip, {mk(m4, 'through all the layers')}. How many pieces are there after unfolding?
    </div>
  );
};
const CHOICES = ['5', '6', '7', '8', '12'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- SVG pieces ----------
const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>{children}</svg>
);
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 7, 7));

/** Scissors pointing down: pivot at (x, y), handles above, tips 64·k below. */
const Scissors: React.FC<{ x: number; y: number; k?: number; open?: number; o?: number }> = ({ x, y, k = 1, open = 14, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${k})`} opacity={o} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round">
    <g transform={`rotate(${open})`}><line x1={0} y1={-62} x2={0} y2={66} /><circle cx={0} cy={-80} r={17} /></g>
    <g transform={`rotate(${-open})`}><line x1={0} y1={-62} x2={0} y2={66} /><circle cx={0} cy={-80} r={17} /></g>
    <circle r={7} fill={INK} stroke="none" />
  </g>
);
/** Dashed cut line (screen coords) that grows downward from `start`, with scissors riding its end until `end`. */
const CutLine: React.FC<{ x: number; y1: number; y2: number; start: number; dur?: number; end?: number; k?: number; scissors?: boolean }> = ({ x, y1, y2, start, dur = 36, end = INF, k = 1, scissors = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const ye = y1 + (y2 - y1) * p;
  const o = 1 - ease(f, end - 7, 7);
  const snip = p < 1 ? 8 + 8 * Math.sin(f * 0.9) : 14;
  return (
    <Svg o={o}>
      <line x1={x} y1={y1} x2={x} y2={ye} stroke={INK} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
      {scissors && <Scissors x={x} y={ye - 66 * k} k={k} open={snip} o={p < 1 ? 1 : 1 - ease(f, start + dur + 6, 10)} />}
    </Svg>
  );
};

const FoldBlock: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <rect x={x} y={y} width={w} height={h} rx={10} fill={PAPER} stroke={INK} strokeWidth={5} opacity={o} />
);

// ---------- front-view fold animation: flat strip -> letter fold -> half fold (a solid block, no layer lines) ----------
const FoldFront: React.FC<{ id: string; ox: number; y: number; s: number; dashAt?: number; t1?: number; t2?: number; t3?: number; start?: number; end?: number }> = ({
  id, ox, y, s, dashAt = INF, t1 = INF, t2 = INF, t3 = INF, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p1 = ease(f, t1, 22), p2 = ease(f, t2, 22), p3 = ease(f, t3, 24);
  const cs = (p: number) => Math.cos(Math.PI * p);
  const R = (x: number, w: number) => <rect x={x} y={0} width={w} height={90} rx={8} fill={PAPER} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />;
  const packet = (
    <g>
      {R(500, 500)}
      <g transform={`translate(1000,0) scale(${cs(p1)},1)`}>{R(0, 500)}</g>
      <g transform={`translate(500,0) scale(${cs(p2)},1)`}>{R(-500, 500)}</g>
    </g>
  );
  const flat = f < t1;
  return (
    <Svg o={vis(f, start, end)}>
      <g transform={`translate(${ox},${y}) scale(${s})`}>
        {flat && (
          <g>
            {R(0, 1500)}
            {[500, 1000].map((xx) => <line key={xx} x1={xx} y1={0} x2={xx} y2={90} stroke={INK} strokeWidth={4} strokeDasharray="14 10" vectorEffect="non-scaling-stroke" opacity={ease(f, dashAt, 10)} />)}
          </g>
        )}
        {!flat && p3 <= 0 && packet}
        {!flat && p3 > 0 && (
          <g>
            <defs>
              <clipPath id={`${id}L`}><rect x={495} y={-10} width={255} height={110} /></clipPath>
              <clipPath id={`${id}R`}><rect x={750} y={-10} width={255} height={110} /></clipPath>
            </defs>
            <g clipPath={`url(#${id}L)`}>{packet}</g>
            <g transform={`translate(750,0) scale(${cs(p3)},1) translate(-750,0)`}><g clipPath={`url(#${id}R)`}>{packet}</g></g>
            <line x1={750} y1={0} x2={750} y2={90} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />
          </g>
        )}
      </g>
    </Svg>
  );
};
/** Screen x of the cut across the fully folded packet (0.3 of its 250-unit length). */
const packetCutX = (ox: number, s: number) => ox + 575 * s;

// ---------- side-view stack ----------
const SideStack: React.FC<{ ch: Chain; prog: number[]; tx?: number; ty: number; s?: number; colorAt?: number; dotU?: typeof MAIN_DOTS; dotAt?: (k: number) => number; o?: number; bend?: string; red?: number; unred?: number; bendAt?: number }> = ({
  ch, prog, tx = 0, ty, s = 1, colorAt = INF, dotU = [], dotAt = () => INF, o = 1, bend = '#555', red = INF, unred = INF, bendAt = INF,
}) => {
  const f = useCurrentFrame();
  const segs = pose(ch, prog);
  const col = (i: number) => THIRD[Math.min(2, Math.floor(((ch.cuts[i] + ch.cuts[i + 1]) / 2 - 210) / 500))];
  const splitG = ease(f, red, 14);
  const re = splitG * (1 - ease(f, unred, 12));
  return (
    <Svg o={o}>
      <g transform={`translate(${tx},${ty}) scale(${s})`}>
        {segs.slice(0, -1).map((a, i) => {
          const b = segs[i + 1];
          return <line key={`c${i}`} x1={a.x2} y1={a.y2} x2={b.x1} y2={b.y1} stroke={f >= bendAt ? OK : bend} strokeWidth={f >= bendAt ? 9 : 5} strokeLinecap="round" />;
        })}
        {segs.map((a, i) => {
          const c = col(i);
          const grey = 1 - ease(f, colorAt, 10);
          const d = dotU.find((q) => q.i === i);
          if (red < INF && d) {
            // piece split in two bits at the cut (12 bits), red
            const mx = a.x1 + d.u * (a.x2 - a.x1), my = a.y1 + d.u * (a.y2 - a.y1);
            const gx = 8 * splitG;
            const ux = (a.x2 - a.x1) / Math.hypot(a.x2 - a.x1, a.y2 - a.y1 || 1e-9);
            return (
              <g key={i} strokeWidth={12} strokeLinecap="round">
                <line x1={a.x1} y1={a.y1} x2={mx - ux * gx} y2={my} stroke={c} opacity={1 - re} />
                <line x1={mx + ux * gx} y1={my} x2={a.x2} y2={a.y2} stroke={c} opacity={1 - re} />
                <line x1={a.x1} y1={a.y1} x2={mx - ux * gx} y2={my} stroke={RED} opacity={re} />
                <line x1={mx + ux * gx} y1={my} x2={a.x2} y2={a.y2} stroke={RED} opacity={re} />
              </g>
            );
          }
          return (
            <g key={i} strokeWidth={12} strokeLinecap="round">
              <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke="#8d9ab3" opacity={grey} />
              <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke={c} opacity={1 - grey} />
            </g>
          );
        })}
        {dotU.map((d, k) => {
          const a = segs[d.i];
          const at0 = dotAt(k);
          if (f < at0) return null;
          return <circle key={`d${k}`} cx={a.x1 + d.u * (a.x2 - a.x1)} cy={a.y1 + d.u * (a.y2 - a.y1)} r={11} fill={INK} stroke="#fff" strokeWidth={3} transform={`scale(1)`} opacity={Math.min(1, pop(f, at0))} />;
        })}
      </g>
    </Svg>
  );
};

// ---------- open strip (front view), brief coordinates: x 210..1710, y 430..520 ----------
const StripView: React.FC<{ s?: number; ox?: number; oy?: number; o?: number; children: React.ReactNode }> = ({ s = 1, ox = 210, oy = 430, o = 1, children }) => (
  <Svg o={o}>
    <g transform={`translate(${ox - 210 * s},${oy - 430 * s}) scale(${s})`}>{children}</g>
  </Svg>
);
const Base: React.FC<{ fill?: string; stroke?: string }> = ({ fill = PAPER, stroke = INK }) => <rect x={210} y={430} width={1500} height={90} rx={10} fill={fill} stroke={stroke} strokeWidth={4} vectorEffect="non-scaling-stroke" />;
const Panel: React.FC<{ i: number; n: number; start: number; end?: number; col?: string }> = ({ i, n, start, end = INF, col }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = 1500 / n;
  return <rect x={210 + i * w} y={430} width={w} height={90} fill={col ?? TINT[Math.floor((i * 3) / n)]} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
const Tick: React.FC<{ x: number; start: number; end?: number; drop?: boolean; color?: string; w?: number }> = ({ x, start, end = INF, drop = false, color = INK, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return <line x1={x} x2={x} y1={416 - (drop ? (1 - p) * 40 : 0)} y2={534 - (drop ? (1 - p) * 40 : 0)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={p} />;
};
const Crease: React.FC<{ x: number; color: string; start: number; end?: number; pulse?: number }> = ({ x, color, start, end = INF, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26))) : 0;
  return <line x1={x} x2={x} y1={405} y2={545} stroke={color} strokeWidth={8 + 8 * pl} strokeDasharray="16 10" strokeLinecap="butt" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
const PNum: React.FC<{ i: number; n: number; start: number; end?: number }> = ({ i, n, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = 1500 / n;
  return <text x={210 + (i + 0.5) * w} y={398} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} fontFamily="inherit">{i + 1}</text>;
};
const PIECES: [number, number][] = [[210, 285], [285, 635], [635, 785], [785, 1135], [1135, 1285], [1285, 1635], [1635, 1710]];
const MARKS6 = [285, 635, 785, 1135, 1285, 1635];
const MARKS9 = VAR_DOTS.map((d) => d.x).sort((a, b) => a - b);
const PIECE_COL = [AMB, TEAL, VIO, '#3c83f6', TEAL, VIO, AMB];
/** Seven pieces of the open strip; `sep` = frame they start to separate, `glow` per piece group. */
const Pieces: React.FC<{ sep?: number; colorAt?: number; endsAt?: number; midAt?: number; start?: number; end?: number }> = ({ sep = INF, colorAt = INF, endsAt = INF, midAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = ease(f, sep, 18);
  const c = ease(f, colorAt, 10);
  return (
    <g>
      {PIECES.map(([a, b], i) => {
        const isEnd = i === 0 || i === 6;
        const glow = isEnd ? ease(f, endsAt, 10) : ease(f, midAt, 10);
        const fill = glow > 0.02 ? (isEnd ? `rgba(245,159,10,${0.25 + 0.45 * glow})` : `rgba(33,196,93,${0.2 + 0.4 * glow})`) : c > 0.02 ? `${PIECE_COL[i]}` : PAPER;
        return (
          <rect key={i} x={a + (i - 3) * 16 * g + 3} y={430} width={b - a - 6} height={90} rx={8} fill={fill} fillOpacity={c > 0.02 && glow <= 0.02 ? 0.45 * c : 1} stroke={glow > 0.02 ? (isEnd ? AMB : OK) : INK} strokeWidth={glow > 0.02 ? 7 : 4} vectorEffect="non-scaling-stroke" />
        );
      })}
    </g>
  );
};
const Bracket: React.FC<{ x0: number; x1: number; start: number; color?: string }> = ({ x0, x1, start, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <path d={`M ${x0 + 6} 548 v 18 H ${x1 - 6} v -18`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" opacity={ease(f, start, 10)} />;
};

// ---------- misc icons ----------
const RCOL = [TEAL, VIO, AMB, '#3c83f6'];
/** A ribbon cut at `fracs` (each at its own frame `ats`); the pieces drift apart as the cuts happen. */
const Ribbon: React.FC<{ x: number; y: number; w: number; start: number; end?: number; fracs: number[]; ats: number[] }> = ({ x, y, w, start, end = INF, fracs, ats }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const edges = [0, ...fracs, 1];
  let shift = 0;
  return (
    <Svg o={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
      {edges.slice(0, -1).map((e0, i) => {
        if (i > 0) shift += 10 * ease(f, ats[i - 1], 12);
        return <rect key={i} x={x + e0 * w + shift} y={y} width={(edges[i + 1] - e0) * w} height={50} rx={12} fill={RCOL[i % RCOL.length]} />;
      })}
      {fracs.map((fr, i) => (
        <line key={i} x1={x + fr * w + 5 * (i + 1) * 0 + 10 * i * 0} x2={x + fr * w} y1={y - 24} y2={y + 74} stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, ats[i], 6) * (1 - ease(f, ats[i] + 28, 10))} />
      ))}
    </Svg>
  );
};
const LinkIcon: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${pop(f, start)})`} fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round">
      <rect x={-34} y={-14} width={42} height={28} rx={14} />
      <rect x={-8} y={-14} width={42} height={28} rx={14} />
    </g>
  );
};
const Magnifier: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  const dx = 40 * Math.sin((f - start) / 14);
  return (
    <Svg o={k}>
      <g transform={`translate(${x + dx},${y})`} fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={10} strokeLinecap="round">
        <circle r={86} />
        <line x1={62} y1={62} x2={138} y2={138} />
      </g>
    </Svg>
  );
};
const Arrow: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string }> = ({ x1, x2, y, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  const xe = x1 + (x2 - x1) * p;
  return (
    <Svg>
      <g stroke={color} strokeWidth={12} strokeLinecap="round" fill="none" opacity={p}>
        <line x1={x1} y1={y} x2={xe} y2={y} />
        <path d={`M ${xe - 30} ${y - 26} L ${xe} ${y} L ${xe - 30} ${y + 26}`} />
      </g>
    </Svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pill = wf(scene, 0, 'bet you');
  const name = wf(scene, 0, 'edie');
  return (
    <>
      <Svg>
        <FoldBlock x={210} y={430} w={1500} h={90} o={0.25} />
        <FoldBlock x={835} y={430} w={250} h={90} />
        <Scissors x={960} y={350} k={1.1} open={6 + 7 * Math.sin(f / 7)} />
      </Svg>
      <Chip x={1100} y={300} start={name} color={TEAL} soft size={52}>Edie</Chip>
      <Chip x={960} y={620} center start={pill} color={VIO} size={68}>Bet you can&apos;t!</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 6, 30);
  const OX = 960, FY = 650, S = 0.6;
  const pulses = ['five', 'six', 'seven', 'eight', 'twelve'].map((w) => wf(scene, 3, w));
  const t1 = wf(scene, 1, 'like a letter', 0, -4);
  const t3 = wf(scene, 1, 'in half', 0, -8);
  const cutStart = wf(scene, 2, 'cut', 0, 4);
  const cx = packetCutX(OX, S);
  return (
    <>
      <Svg o={1 - k}>
        <FoldBlock x={835} y={430} w={250} h={90} />
        <FoldBlock x={210} y={430} w={1500} h={90} o={0.25} />
      </Svg>
      <QCard w={1800} sz={50} y={130} m1={wf(scene, 1, 'three equal')} m2={wf(scene, 1, 'in half')} m3={wf(scene, 2, 'one straight')} m4={wf(scene, 2, 'through all')} />
      <ChoiceRow x={120} y={470} size={54} pulses={pulses} />
      <FoldFront id="q" ox={OX} y={FY} s={S} start={8} dashAt={wf(scene, 1, 'three equal')} t1={t1} t2={t1 + 26} t3={t3} />
      <CutLine x={cx} y1={FY - 40} y2={FY + 54 + 30} start={cutStart} dur={44} k={0.9} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const OX = 100, FY = 420, S = 0.45;
  const t1 = 14;
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  const cx = packetCutX(OX, S);
  return (
    <>
      <FoldFront id="a" ox={OX} y={FY} s={S} t1={t1} t2={t1 + 26} t3={t1 + 60} end={L2} />
      <CutLine x={cx} y1={FY - 50} y2={FY + 90 * S + 50} start={wf(scene, 0, 'straight', 0, -4)} dur={30} end={L2} k={0.8} />
      <Svg o={ease(f, L2, 12)}>
        <rect x={OX} y={FY} width={1500 * S} height={90 * S} rx={8} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="0" />
      </Svg>
      <Label x={OX + 750 * S} y={FY + 80} start={L2 + 6} size={60} weight={900} color={VIO}>? pieces</Label>
      <Label x={980} y={150} center={false} start={4} size={60} weight={900} color={TEAL}>What we know</Label>
      <Note y={250} start={0}>Both folds shorten the strip</Note>
      <Note y={400} start={wf(scene, 0, 'cut runs', 0, -6)}>Cut: straight across, edge to edge</Note>
      <Note y={570} start={L2 + 4}>Goal: open it flat, count the pieces</Note>
    </>
  );
};
const Note: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 980, top: y, width: 880, boxSizing: 'border-box', background: '#fff', borderLeft: `10px solid ${TEAL}`, borderRadius: 20, padding: '14px 30px', fontSize: 50, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      {children}
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={120} />
    <ChoiceRow x={60} y={560} size={48} />
    <FoldFront id="p" ox={80} y={690} s={0.4} start={0} />
    <Arrow x1={720} x2={780} y={720} start={0} />
    <Svg><FoldBlock x={820} y={690} w={100} h={36} /></Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ----- solution 1: layers -----
const SY = 560; // y of the bottom layer in side view
const Counter: React.FC<{ x: number; y: number; vals: [number, string][] }> = ({ x, y, vals }) => {
  const f = useCurrentFrame();
  let cur: string | null = null;
  for (const [s, v] of vals) if (f >= s) cur = v;
  if (cur === null) return null;
  return <Chip x={x} y={y} start={vals[0][0]} color={VIO} soft size={56}>layers: {cur}</Chip>;
};

const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const pC = ease(f, L2 + 18, 28);
  const pA = ease(f, L2 + 52, 28);
  const p2 = ease(f, wf(scene, 2, 'lays', 0, -2), 36);
  const dotStart = wf(scene, 3, 'six', 0, -2);
  const cutX = MAIN_CUT;
  return (
    <>
      <SideStack ch={MAIN} prog={[pC, pA, p2]} ty={SY} colorAt={L2 + 3} dotU={MAIN_DOTS} dotAt={(k) => dotStart + k * 7} />
      <Counter x={1330} y={300} vals={[[0, '?'], [wf(scene, 1, 'three layers', 0, 0), '3'], [wf(scene, 2, 'six', 0, 0), '6']]} />
      <Win from={L3} to={INF}>
        <EqSplit x={1330} y={190} size={64} parts={[[T`3 \times`, wf(scene, 2, 'three', 0, 0, 1)], [T`2 =`, wf(scene, 2, 'two')], [T`6`, wf(scene, 2, 'six')]]} lastColor={TEAL} />
      </Win>
      <CutLine x={cutX} y1={SY - 190} y2={SY + 50} start={wf(scene, 3, 'one snip', 0, -2)} dur={34} end={INF} k={1} />
      <Label x={cutX} y={SY + 70} start={dotStart} size={48} color={INK}>one snip</Label>
    </>
  );
};

const Marks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  // unfold in reverse: half fold, then the left flap, then the right flap
  const q2 = 1 - ease(f, 24, 24);
  const qA = 1 - ease(f, 52, 24);
  const qC = 1 - ease(f, 80, 24);
  const sideO = 1 - ease(f, 138, 12);
  const frontO = ease(f, 138, 12);
  const end = lineEnd(scene, 4);
  const sixAt = wf(scene, 0, 'six', 0, 0);
  const lit = (k: number) => wf(scene, 1, 'equal parts', 0, k * 13 - 6);
  return (
    <>
      <ChoiceRow x={190} y={170} size={52} greenAt={L5 + 6} />
      <SideStack ch={MAIN} prog={[qC, qA, q2]} ty={SY} colorAt={0} dotU={MAIN_DOTS} dotAt={(k) => k * 0} o={sideO} />
      {/* open strip: pieces */}
      <StripView o={frontO}>
        {f < L5 + 4 && <Base />}
        <Pieces start={L5} sep={L5 + 4} colorAt={L5 + 2} endsAt={wf(scene, 5, 'two short')} midAt={wf(scene, 5, 'five pieces')} />
        {MARKS6.map((x, i) => <Tick key={i} x={x} start={0} end={L5} />)}
        {MARKS6.map((x, i) => (
          <Panel key={`p${i}`} i={i} n={6} start={lit(i)} end={L3} />
        ))}
        {MARKS6.map((_, i) => <PNum key={`n${i}`} i={i} n={6} start={lit(i) + 4} end={L3} />)}
      </StripView>
      <Label x={960} y={580} start={sixAt} end={L2} size={60} weight={900}>6 cut marks</Label>
      {/* ribbon */}
      <Ribbon x={660} y={650} w={600} start={L3} end={L4} fracs={[0.5]} ats={[wf(scene, 2, 'one snip', 0, 4)]} />
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={740} center size={64} parts={[[T`1 \text{ cut} \to`, wf(scene, 2, 'one snip')], [T`2 \text{ pieces}`, wf(scene, 2, 'two pieces')]]} />
      </Win>
      <Ribbon x={660} y={650} w={600} start={L4} end={L5} fracs={[0.25, 0.5, 0.75]} ats={[L4 + 26, -100, L4 + 42]} />
      <Win from={L4} to={L5}>
        <EqSplit x={960} y={740} center size={64} parts={[[T`6 \text{ cuts} \to`, wf(scene, 3, 'six cuts')], [T`6 + 1`, wf(scene, 3, 'six', 0, 0, 1)]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={740} center size={72} parts={[[T`6 + 1 =`, L5 + 1], [T`7`, L5 + 6]]} lastColor={OK} />
      </Win>
      <Label x={247} y={560} start={wf(scene, 5, 'two short')} size={52} color={AMB} weight={900}>2 ends</Label>
      <Label x={960} y={580} start={wf(scene, 5, 'five pieces')} size={52} color={OK} weight={900}>5 middles</Label>
      <Chime start={end} />
    </>
  );
};

// ----- solution 2: creases -----
const MIDS: [number, number][] = [[285, 635], [635, 785], [785, 1135], [1135, 1285], [1285, 1635]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const letter = [710, 1210], half = [460, 960, 1460];
  const inset = ease(f, L(2) + 4, 10);
  const p2 = ease(f, w(2, 'bends', 0, 4), 36);
  const midGlow = w(4, 'one cut', 0, 0); void midGlow;
  const lit = (k: number) => w(3, 'six', 0, k * 8);
  return (
    <>
      <StripView>
        <Base />
        {[0, 1, 2, 3, 4, 5].map((i) => <Panel key={i} i={i} n={6} start={lit(i)} end={L(5) + 150} />)}
        {letter.map((x) => <Crease key={x} x={x} color={VIO} start={w(1, 'two', 0, 0)} pulse={INF} />)}
        {half.map((x, i) => <Crease key={x} x={x} color={TEAL} start={w(2, 'three more', 0, i * 6 - 2)} pulse={x === 960 ? w(5, 'one crease', 0, 0) : INF} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <PNum key={`n${i}`} i={i} n={6} start={lit(i) + 4} end={L(4)} />)}
        {MARKS6.map((x, i) => <Tick key={x} x={x} start={w(4, 'holds', 0, i * 10)} drop />)}
        <MidGlow start={w(5, 'between')} end={w(5, 'every')} />
        {MIDS.map(([a, b], i) => <Bracket key={i} x0={a} x1={b} start={w(5, 'every', 0, i * 6)} />)}
        {MIDS.map(([a, b], i) => <MidPulse key={`m${i}`} a={a} b={b} start={w(5, 'holds', 0, i * 4)} />)}
        <EndGlow start={w(6, 'two', 0, 0, 0)} />
      </StripView>
      <Magnifier x={960} y={475} start={w(0, 'look')} end={L(1) + 10} />
      <Win from={L(1)} to={L(5)}>
        <Chip x={960} y={565} center start={w(1, 'two')} color={VIO} size={52}>2 creases</Chip>
      </Win>
      <Win from={L(2)} to={L(5)}>
        <Chip x={960} y={640} center start={w(2, 'three more')} color={TEAL} size={52}>3 more</Chip>
      </Win>
      <Svg o={inset * (1 - ease(f, L(3), 10))}>
        <rect x={1440} y={150} width={400} height={190} rx={22} fill="#fff" stroke={C.line} strokeWidth={4} />
      </Svg>
      <SideStack ch={MAIN} prog={[1, 1, p2]} tx={1440 + 200 - 835 * 0.5} ty={310} s={0.5} colorAt={0} o={inset * (1 - ease(f, L(3), 10))} bend="#777" />
      <Win from={L(3)} to={L(6)}>
        <EqSplit x={960} y={750} center size={64} parts={[[T`2 + 3 =`, w(3, 'five')], [T`5 \text{ creases}`, w(3, 'creases')]]} />
      </Win>
      <Win from={L(6)} to={INF}>
        <EqSplit x={960} y={600} center size={64} parts={[[T`5 \text{ creases} \to`, w(6, 'five')], [T`5 \text{ middle pieces}`, w(6, 'five', 0, 0, 1)]]} />
        <EqSplit x={960} y={710} center size={72} parts={[[T`5 + 2 =`, w(6, 'five', 0, 0, 2)], [T`7`, w(6, 'seven')]]} lastColor={OK} />
      </Win>
      <Win from={L(7)} to={INF}>
        <div style={{ position: 'absolute', left: 960, top: 600, transform: 'translateX(-50%)', width: 1500, textAlign: 'center', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: VIO }}>Pick it when:</span> creases are easy to see, but the stack is hard to count
        </div>
      </Win>
    </>
  );
};
const MidGlow: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <rect x={785} y={426} width={350} height={98} rx={10} fill="none" stroke={AMB} strokeWidth={8} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
const MidPulse: React.FC<{ a: number; b: number; start: number }> = ({ a, b, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / 24)));
  return <rect x={a} y={430} width={b - a} height={90} fill={`rgba(33,196,93,${0.1 + 0.25 * pl})`} />;
};
const EndGlow: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  return (
    <g opacity={o} fill="rgba(245,159,10,0.3)" stroke={AMB} strokeWidth={7}>
      <rect x={210} y={430} width={75} height={90} rx={8} />
      <rect x={1635} y={430} width={75} height={90} rx={8} />
    </g>
  );
};

// ----- traps -----
const TS = 0.5333, TOX = 560, TOY = 175; // mini reference strip
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const mx = (x: number) => TOX + (x - 210) * TS;
  const stackStart = L(6);
  const q = (k: number) => ease(f, k, 16);
  const unf = [1 - q(w(7, 'unfold', 0, -8)), 1 - q(w(7, 'unfold', 0, 8)), 1 - q(w(7, 'unfold', 0, 24))];
  const stackProg = f < w(7, 'unfold', 0, -8) ? [1, 1, 1] : [unf[2], unf[1], unf[0]];
  const bits = (
    <SideStack ch={MAIN} prog={stackProg} tx={-121} s={1.1} ty={720} colorAt={0} dotU={MAIN_DOTS} red={w(6, 'fell apart')} unred={w(7, 'join')} bendAt={w(7, 'hold')} o={vis(f, stackStart, L(8))} />
  );
  const cardY = 340;
  const ST = (i: number) => Math.max(0, i);
  void ST;
  return (
    <>
      {/* B */}
      <Win from={0} to={L(2)}>
        <Card x={360} y={cardY} w={1200} h={140} start={0} />
        <EqSplit x={420} y={cardY + 30} size={72} parts={[[T`\mathrm{B}\cdot 6`, w(0, 'six')], [W('= the cut marks'), w(0, 'cut marks', 0, -10)]]} color={RED} lastColor={INK} />
        <Strike x={410} y={cardY + 88} w={190} start={w(0, 'forgets')} />
        {/* pieces numbered */}
        {PIECES.map(([a, b], i) => <Label key={i} x={mx((a + b) / 2)} y={235} start={w(1, 'seven pieces', 0, i * 5)} end={L(2)} size={52} color={OK} weight={900}>{i + 1}</Label>)}
      </Win>
      {/* A */}
      <Win from={L(2)} to={L(4)}>
        <Card x={360} y={cardY} w={1200} h={140} start={L(2)} />
        <EqSplit x={420} y={cardY + 30} size={72} parts={[[T`\mathrm{A}\cdot 5`, w(2, 'five')], [T`= 2 + 3 \text{ creases}`, w(2, 'two')]]} color={RED} lastColor={INK} />
        <Strike x={410} y={cardY + 88} w={190} start={w(3, "aren't")} />
        <Label x={960} y={540} start={w(3, 'still')} end={L(4)} size={56} color={OK} weight={900}>still joined</Label>
      </Win>
      {/* D */}
      <Win from={L(4)} to={L(6)}>
        <Card x={360} y={cardY} w={1200} h={140} start={L(4)} />
        <EqSplit x={420} y={cardY + 30} size={72} parts={[[T`\mathrm{D}\cdot 8`, w(4, 'eight')], [T`= 6`, w(4, 'layer')], [T`{}+ 2`, w(4, 'two')]]} color={RED} lastColor={INK} />
        <Strike x={410} y={cardY + 88} w={190} start={w(5, 'already')} />
        <EqSplit x={960} y={540} center size={64} parts={[[T`6 \text{ marks} \to`, w(5, 'six')], [T`7 \text{ pieces}`, w(5, 'seven')]]} />
        <Chip x={960} y={640} center start={w(5, 'ends')} color={AMB} size={52}>ends included</Chip>
      </Win>
      {/* E */}
      <Win from={L(6)} to={L(8)}>
        <Card x={360} y={cardY} w={1200} h={140} start={L(6)} />
        <EqSplit x={420} y={cardY + 30} size={72} parts={[[T`\mathrm{E}\cdot 12`, w(6, 'twelve')], [T`= 6`, w(6, 'six')], [T`\times 2`, w(6, 'two')]]} color={RED} lastColor={INK} />
        <Strike x={410} y={cardY + 88} w={230} start={w(7, 'hold', 0, 6)} />
        <Chip x={1330} y={600} start={w(6, 'two', 0, 4)} end={w(7, 'unfold')} color={RED} size={52}>12 bits</Chip>
      </Win>
      {bits}
      {/* reference strip: marks, creases, pieces */}
      <StripView s={TS} ox={TOX} oy={TOY} o={vis(f, 0, L(6))}>
        <Base />
        {MARKS6.map((x, i) => <Tick key={x} x={x} start={w(0, 'cut marks') + i * 4} end={L(2)} w={10} />)}
        {MARKS6.map((x, i) => <Tick key={`s${x}`} x={x} start={w(5, 'six') + i * 3} end={L(6)} w={10} />)}
        {[460, 710, 960, 1210, 1460].map((x, i) => <Crease key={x} x={x} color={i === 1 || i === 3 ? VIO : TEAL} start={w(3, 'creases')} end={L(4)} />)}
        <Pieces start={w(5, 'seven', 0, 0)} end={L(6)} endsAt={w(5, 'ends')} colorAt={INF} />
      </StripView>
      <Svg o={vis(f, w(3, 'still'), L(4))}>
        {[460, 710, 960, 1210, 1460].map((x, i) => <LinkIcon key={x} x={mx(x)} y={265} start={w(3, 'still') + i * 5} />)}
      </Svg>
      {/* habit */}
      <Card x={300} y={330} w={1320} h={290} start={L(8)} color={TEAL} />
      <Label x={960} y={360} start={w(8, 'stack', 0, 0)} size={68} weight={900}>1. Stack the layers</Label>
      <Label x={960} y={470} start={w(8, 'open', 0, 0)} size={68} weight={900} color={TEAL}>2. Open the strip, then count</Label>
    </>
  );
};

// ----- variant -----
const VarCard: React.FC<{ w: number; sz: number; y: number; s1: number; s2: number; s3: number; s4: number }> = ({ w, sz, y, s1, s2, s3, s4 }) => {
  const f = useCurrentFrame();
  const row = (s: number, c: React.ReactNode) => (f >= s ? <div style={{ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 12)) * 12}px)` }}>{c}</div> : <div style={{ height: 0 }} />);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3 }}>
      {row(s1, <>Fold the strip like a letter.</>)}
      {row(s2, <>Then fold the folded strip like a letter again.</>)}
      {row(s3, <>One straight cut across, through all the layers.</>)}
      {row(s4, <b style={{ color: VIO }}>How many pieces after unfolding?</b>)}
    </div>
  );
};
const VOX = 360, VS = 0.8, VY = 700;
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const t1 = wf(scene, 0, 'fold', 0, 0);
  const smallX = 1480, cutX = smallX + 0.3 * 133;
  return (
    <>
      <Chip x={60} y={140} start={0} color={TEAL} size={56}>Your turn!</Chip>
      <VarCard w={1800} sz={56} y={240} s1={wf(scene, 0, 'take')} s2={wf(scene, 1, 'then')} s3={wf(scene, 2, 'one', 0, 0)} s4={wf(scene, 2, 'how')} />
      <FoldFront id="v" ox={VOX} y={VY} s={VS} start={0} dashAt={wf(scene, 0, 'take', 0, 10)} t1={t1} t2={t1 + 24} end={INF} />
      <Arrow x1={1220} x2={1370} y={VY + 36} start={wf(scene, 1, 'like a letter', 0, -6)} />
      <Svg o={ease(useCurrentFrame(), wf(scene, 1, 'like a letter', 0, 6), 10)}>
        <FoldBlock x={smallX} y={VY} w={133} h={72} />
      </Svg>
      <CutLine x={cutX} y1={VY - 100} y2={VY + 100} start={wf(scene, 2, 'across', 0, 0)} dur={36} k={0.9} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={TEAL} size={50}>Your turn!</Chip>
    <VarCard w={1240} sz={50} y={240} s1={0} s2={0} s3={0} s4={0} />
    <Svg>
      <FoldBlock x={120} y={760} w={400} h={60} />
      <FoldBlock x={780} y={760} w={110} h={60} />
    </Svg>
    <Arrow x1={560} x2={730} y={790} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 3);
  const e = (a: number, d = 16) => ease(f, a, d);
  // L1: first letter fold (3 layers), then the second letter fold
  const firstFold = [e(2, 22), e(18, 22)];
  const secondA = e(w(0, 'second', 0, 4), 28), secondB = e(w(0, 'second', 0, 30), 28);
  // L2: unfold again, in reverse order
  const u0 = L(1) + 70;
  const un = [1 - e(u0, 14), 1 - e(u0 + 14, 14), 1 - e(u0 + 28, 14), 1 - e(u0 + 42, 14)];
  const progAll = f < L(1) ? [firstFold[0], firstFold[1], secondA, secondB] : [un[3], un[2], un[1], un[0]];
  const sideO = f < L(1) + 118 ? 1 : 1 - ease(f, L(1) + 118, 12);
  const frontO = ease(f, L(1) + 118, 12);
  const dotStart = L(1) + 52;
  return (
    <>
      <SideStack ch={VAR} prog={progAll} ty={560} colorAt={0} dotU={VAR_DOTS} dotAt={(k) => dotStart + k * 3} o={sideO} />
      <CutLine x={VAR_CUT} y1={330} y2={610} start={dotStart - 6} dur={20} end={L(1) + 100} scissors={false} />
      <Win from={0} to={L(1)}>
        <Chip x={1330} y={260} start={w(0, 'three layers')} color={VIO} soft size={56}>3 layers</Chip>
      </Win>
      <Win from={L(1)} to={INF}>
        <EqSplit x={100} y={200} size={64} parts={[[T`3 \times 3 =`, w(1, 'three')], [T`9 \text{ layers}`, w(1, 'nine')]]} lastColor={TEAL} />
      </Win>
      <StripView o={frontO}>
        <Base />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Panel key={i} i={i} n={9} start={L(1) + 124} />)}
        {MARKS9.map((x, i) => <Tick key={x} x={x} start={L(1) + 120 + i * 2} />)}
        {[710, 1210].map((x) => <Crease key={x} x={x} color={VIO} start={w(4, 'two')} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const xs = [376.67, 543.33, 876.67, 1043.33, 1376.67, 1543.33];
          return <Crease key={i} x={xs[i]} color={TEAL} start={w(4, 'six', 0, i * 6)} />;
        })}
      </StripView>
      <Label x={960} y={555} start={w(1, 'nine', 0, 0, 1)} end={L(2)} size={60} weight={900}>9 cut marks</Label>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={960} y={700} center size={72} parts={[[T`9 + 1`, w(2, 'nine', 0, 0, 1)]]} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={960} y={700} center size={96} parts={[[T`9 + 1 =`, L(3) + 1], [T`10`, L(3) + 5]]} lastColor={OK} />
        <Confetti x={1560} y={720} start={end} seed={4} />
        <Badge x={1560} y={760} value="10" start={L(3) + 5} />
      </Win>
      <Win from={L(4)} to={INF}>
        <EqSplit x={400} y={590} size={64} parts={[[T`2 + 6 =`, w(4, 'six')], [T`8 \text{ creases}`, w(4, 'eight')]]} />
        <EqSplit x={400} y={700} size={72} parts={[[T`8 + 2 =`, w(4, 'plus', 0, 0, 0)], [T`10`, w(4, 'ten')]]} lastColor={OK} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const dotStart = wf(scene, 0, 'every layer', 0, 0);
  return (
    <>
      <Win from={0} to={L2}>
        <SideStack ch={MAIN} prog={[1, 1, 1]} tx={960 - 835 * 1.6} ty={640} s={1.6} colorAt={0} dotU={MAIN_DOTS} dotAt={(k) => dotStart + k * 8} />
        <CutLine x={960 - 835 * 1.6 + MAIN_CUT * 1.6} y1={640 - 260} y2={640 + 40} start={wf(scene, 0, 'one straight', 0, 0)} dur={30} k={1.4} />
      </Win>
      <Label x={960} y={220} start={wf(scene, 1, 'one cut', 0, 0)} end={L3 + 400} size={64} weight={800} color={C.muted}>one cut across a folded strip</Label>
      <Chip x={960} y={360} center start={wf(scene, 1, 'pieces', 0, 0)} end={L3 + 400} color={TEAL} size={110}>pieces = layers + 1</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy snipping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-layers': Layers,
  'sol1-marks': Marks,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the folded packet in 3/4 view with a cut line, scissors, and a ghost strip with "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Bits?</span>]}>
    <svg width={660} height={600} viewBox="0 0 660 600">
      {/* ghost open strip with ? */}
      <rect x={20} y={430} width={620} height={90} rx={14} fill={PAPER} stroke={INK} strokeWidth={6} opacity={0.5} />
      <text x={330} y={508} textAnchor="middle" fontSize={120} fontWeight={900} fill={RED} fontFamily="Nunito, sans-serif">?</text>
      <path d="M 330 340 L 330 400 M 300 376 L 330 406 L 360 376" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      {/* packet, 3/4 view */}
      <polygon points="120,190 200,140 520,140 440,190" fill="#fff6e0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <polygon points="440,190 520,140 520,250 440,300" fill="#f3e6c8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={120} y={190} width={320} height={110} fill={PAPER} stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => <rect key={i} x={120} y={190 + i * 36.7} width={320} height={36.7} fill="#fffaf0" stroke="#333" strokeWidth={3} />)}
      <line x1={330} y1={150} x2={330} y2={330} stroke={INK} strokeWidth={9} strokeDasharray="18 12" strokeLinecap="round" />
      <Scissors x={330} y={128} k={1.2} open={16} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
