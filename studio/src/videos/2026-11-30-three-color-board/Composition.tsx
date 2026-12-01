import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-three-color-board';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red; // UI trap red
const OK = C.green;
const NEVER = 1e9;
const tx = String.raw;
const INK = '#333333';
const SQ: Record<string, string> = { R: '#e5484d', W: '#ffffff', B: '#3b82f6' };

// Board A (5x5): the worked board. Row-major, R/W/B internally only (never shown as letters).
const BA = 'RWBRW' + 'WBRWB' + 'RWBRW' + 'BRWBR' + 'RWBRW';
const FREE5 = [0, 1, 2, 3, 4, 5, 10, 15, 20];
const isFree5 = (i: number) => FREE5.includes(i);
const TOPROW = (i: number) => i < 5;
const LEFTCOL = (i: number) => i % 5 === 0;

// ---------- generic helpers ----------
const fadeOut = (f: number, b: number | undefined) => (b === undefined ? 1 : 1 - ease(f, b, 10));

/** Absolutely placed block that fades up at frame a and out at frame b. */
const Show: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ a, b, x, y, w, center, children }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', ...up, opacity: (up.opacity as number) * o }}>
      {children}
    </div>
  );
};

const Rw: React.FC<{ a: number; b?: number; x: number; y: number; tex: string; size?: number; color?: string }> = ({ a, b, x, y, tex, size = 64, color }) => (
  <Show a={a} b={b} x={x} y={y}>
    <Tex tex={tex} size={size} color={color} />
  </Show>
);

const Txt: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ a, b, x, y, w, size = 44, color = INK, center, children }) => (
  <Show a={a} b={b} x={x} y={y} w={w} center={center}>
    <span style={{ fontSize: size, fontWeight: 800, color }}>{children}</span>
  </Show>
);

/** Colored pill. */
const Tag: React.FC<{ a: number; b?: number; x: number; y: number; color: string; size?: number; children: React.ReactNode }> = ({ a, b, x, y, color, size = 40, children }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a - 1 || o <= 0) return null;
  const s = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${s})`, transformOrigin: 'left center', background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Highlight sweep behind inline content. */
const Hl: React.FC<{ a: number; color: string; children: React.ReactNode }> = ({ a, color, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, a, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}44, ${color}44)`, backgroundSize: `${q * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: q > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

/** Placed check / cross mark that pops in. */
const Badge: React.FC<{ a: number; b?: number; x: number; y: number; ok: boolean; size?: number }> = ({ a, b, x, y, ok, size = 56 }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${pop(f, a)})` }}>
      <Mk ok={ok} size={size} />
    </div>
  );
};

// ---------- squares and boards ----------
type BD = { x: number; y: number; cell: number; rows: number; cols: number };
const MAIN: BD = { x: 170, y: 190, cell: 110, rows: 5, cols: 5 };
const cxy = (b: BD, r: number, c: number) => ({ x: b.x + c * b.cell, y: b.y + r * b.cell });
const cc = (b: BD, i: number) => ({ x: b.x + (i % b.cols) * b.cell + b.cell / 2, y: b.y + Math.floor(i / b.cols) * b.cell + b.cell / 2 });

/** One square: red / white (dark border) / blue, or empty (pale tint + dashed border), optional grey "?". */
const Sq: React.FC<{ x: number; y: number; s: number; ch: string; scale?: number; q?: boolean; opacity?: number; qColor?: string; children?: React.ReactNode }> = ({ x, y, s, ch, scale = 1, q, opacity = 1, qColor = '#9aa3ad', children }) => {
  const filled = ch === 'R' || ch === 'W' || ch === 'B';
  const pad = Math.max(3, s * 0.04);
  return (
    <div
      style={{
        position: 'absolute', left: x + pad, top: y + pad, width: s - 2 * pad, height: s - 2 * pad, boxSizing: 'border-box', borderRadius: s * 0.13,
        background: filled ? SQ[ch] : '#eef1f4', border: filled ? `3px solid ${INK}` : '3px dashed #b8c0c8', opacity, transform: `scale(${scale})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {!filled && q && <span style={{ fontSize: s * 0.5, fontWeight: 900, color: qColor }}>?</span>}
      {children}
    </div>
  );
};

type Ring = { c: string; a: number; b?: number; w?: number };
type BoardProps = {
  b: BD;
  target: string; // chars per cell: R/W/B or '.'
  t?: (i: number) => number; // frame the cell's colour appears (default 0 = always)
  hide?: (i: number) => boolean;
  ring?: Record<number, Ring>;
  dim?: (i: number) => number;
  q?: boolean; // grey "?" in empty cells
  marks?: Record<number, React.ReactNode>;
  glow?: Record<number, { c: string; a: number; b: number }>;
};
const Board: React.FC<BoardProps> = ({ b, target, t, hide, ring, dim, q, marks, glow }) => {
  const f = useCurrentFrame();
  const n = b.rows * b.cols;
  const els: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    if (hide?.(i)) continue;
    const ti = t ? t(i) : 0;
    const ch = f >= ti ? target[i] : '.';
    const { x, y } = { x: b.x + (i % b.cols) * b.cell, y: b.y + Math.floor(i / b.cols) * b.cell };
    const sc = ti > 0 && f >= ti && f < ti + 9 ? 0.8 + 0.2 * ease(f, ti, 8) : 1;
    const op = dim ? dim(i) : 1;
    els.push(
      <Sq key={i} x={x} y={y} s={b.cell} ch={ch} scale={sc} q={q} opacity={op}>
        {marks?.[i]}
      </Sq>,
    );
  }
  const rings: React.ReactNode[] = [];
  if (ring)
    for (const k of Object.keys(ring)) {
      const i = Number(k);
      const r = ring[i];
      const o = ease(f, r.a, 8) * fadeOut(f, r.b);
      if (o <= 0) continue;
      const { x, y } = { x: b.x + (i % b.cols) * b.cell, y: b.y + Math.floor(i / b.cols) * b.cell };
      const w = r.w ?? 8;
      rings.push(<div key={'r' + i} style={{ position: 'absolute', left: x + 1, top: y + 1, width: b.cell - 2, height: b.cell - 2, boxSizing: 'border-box', border: `${w}px solid ${r.c}`, borderRadius: b.cell * 0.15, opacity: o }} />);
    }
  if (glow)
    for (const k of Object.keys(glow)) {
      const i = Number(k);
      const g = glow[i];
      const o = ease(f, g.a, 10) * (1 - ease(f, g.b, 12));
      if (o <= 0) continue;
      const { x, y } = { x: b.x + (i % b.cols) * b.cell, y: b.y + Math.floor(i / b.cols) * b.cell };
      rings.push(<div key={'g' + i} style={{ position: 'absolute', left: x, top: y, width: b.cell, height: b.cell, borderRadius: b.cell * 0.15, boxShadow: `0 0 ${46 * o}px ${14 * o}px ${g.c}`, border: `7px solid ${g.c}`, boxSizing: 'border-box', opacity: o }} />);
    }
  return (
    <>
      {els}
      {rings}
    </>
  );
};

/** Outline over a rectangle of cells (r0..r1, c0..c1 inclusive). */
const Frame: React.FC<{ b: BD; r0: number; r1: number; c0: number; c1: number; a: number; e?: number; color?: string; w?: number; dashed?: boolean }> = ({ b, r0, r1, c0, c1, a, e, color = C.violet, w = 8, dashed }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 8) * fadeOut(f, e);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: b.x + c0 * b.cell - 2, top: b.y + r0 * b.cell - 2, width: (c1 - c0 + 1) * b.cell + 4, height: (r1 - r0 + 1) * b.cell + 4, boxSizing: 'border-box', border: `${w}px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 18, opacity: o }} />;
};

/** 2x2 close-up. chars = 4 letters (the target may be '?'): its colour (`reveal`) shows from frame `reveal`. */
const Block2: React.FC<{ x: number; y: number; cell: number; chars: string; reveal?: number; a: number; e?: number; frame?: string }> = ({ x, y, cell, chars, reveal = NEVER, a, e, frame }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, e);
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cell * 2, height: cell * 2, opacity: (up.opacity as number) * o, transform: up.transform, outline: frame ? `7px solid ${frame}` : undefined, outlineOffset: 6, borderRadius: 12 }}>
      {[0, 1, 2, 3].map((k) => {
        const isT = chars[k] === '?';
        const shown = isT && f >= reveal;
        const ch = isT ? (shown ? chars.length > 4 ? chars[4] : 'R' : '.') : chars[k];
        const sc = shown && f < reveal + 9 ? 0.8 + 0.2 * ease(f, reveal, 8) : 1;
        return (
          <Sq key={k} x={(k % 2) * cell} y={Math.floor(k / 2) * cell} s={cell} ch={ch} scale={sc}>
            {isT && !shown && <span style={{ fontSize: cell * 0.55, fontWeight: 900, color: C.violet }}>?</span>}
          </Sq>
        );
      })}
    </div>
  );
};

/** Red X over a rectangle (size px) at (x, y), drawn in. */
const Cross: React.FC<{ x: number; y: number; s: number; a: number }> = ({ x, y, s, a }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10);
  if (p <= 0) return null;
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y }}>
      <path d="M12 12 L88 88" stroke={RED} strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p * 2)} />
      <path d="M88 12 L12 88" stroke={RED} strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, p * 2 - 1)} />
    </svg>
  );
};

/** Three colour options under a close-up, with optional crosses (frame per letter) and a tick (letter, frame). */
const Options: React.FC<{ x: number; y: number; a: number; e?: number; cross: Partial<Record<'R' | 'W' | 'B', number>>; notes: Partial<Record<'R' | 'W' | 'B', string>>; tick?: [string, number] }> = ({ x, y, a, e, cross, notes, tick }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, e);
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 12);
  const S = 90;
  const G = 145;
  return (
    <div style={{ opacity: (up.opacity as number) * o }}>
      {(['R', 'W', 'B'] as const).map((k, i) => {
        const px = x + i * G;
        const isTick = tick && tick[0] === k;
        const dimIt = cross[k] !== undefined && f >= cross[k]!;
        return (
          <div key={k}>
            <Sq x={px - 3} y={y} s={S + 6} ch={k} opacity={dimIt ? 0.55 : 1} />
            {cross[k] !== undefined && <Cross x={px - 3} y={y} s={S + 6} a={cross[k]!} />}
            {isTick && f >= tick![1] && <div style={{ position: 'absolute', left: px + S - 18, top: y - 18, transform: `scale(${pop(f, tick![1])})` }}><Mk ok size={50} /></div>}
            {notes[k] && (
              <div style={{ position: 'absolute', left: px - 20, top: y + S + 16, width: S + 46, textAlign: 'center', fontSize: 32, fontWeight: 800, lineHeight: 1.1, color: isTick ? OK : dimIt ? RED : C.muted, opacity: ease(f, cross[k] ?? tick?.[1] ?? a, 8) }}>
                {notes[k]}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- choices and the question card ----------
const CH = ['48', '384', '768', '1536', '2304'];
const ChipRow: React.FC<{ x: number; y: number; size: number; a: number; hi?: number; wonAt?: number; gap?: number }> = ({ x, y, size, a, hi = -1, wonAt, gap = 14 }) => {
  const f = useCurrentFrame();
  const won = wonAt !== undefined && f >= wonAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, a, 10) }}>
      {CH.map((c, i) => {
        const right = won && i === 2;
        const lit = hi === i && !won;
        const sc = right ? 1 + 0.16 * pop(f, wonAt!) - 0.16 * ease(f, wonAt! + 12, 12) : lit ? 1.07 : 1;
        return (
          <div
            key={i}
            style={{
              display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', background: right ? OK : C.card, color: right ? '#fff' : INK, borderRadius: 18,
              padding: '10px 20px', fontSize: size, fontWeight: 800, boxShadow: lit ? `0 0 0 5px ${C.violet}, 0 6px 14px rgba(30,40,80,0.1)` : '0 4px 14px rgba(30,40,80,0.08)',
              opacity: won && !right ? 0.45 : 1, transform: `scale(${sc})`,
            }}
          >
            <span style={{ color: right ? '#fff' : C.violet, fontSize: size * 0.72, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            {c}
            {right && (
              <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 54 54">
                <circle cx={27} cy={27} r={27} fill="#fff" />
                <path d="M15 28 L24 37 L40 19" stroke={OK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

type Cues = { side: number; blk: number; ask: number };
const PromptCard: React.FC<{ a: number; x: number; y: number; w: number; size: number; cues: Cues }> = ({ a, x, y, w, size, cues }) => {
  const f = useCurrentFrame();
  const T = (t: string) => <Tex tex={t} size={size * 1.04} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px 24px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: size, fontWeight: 600, lineHeight: 1.42, ...fadeUp(f, a, 14) }}>
      <div style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: Math.max(30, size * 0.7), fontWeight: 800, marginBottom: 8 }}>AMC 10-style</div>
      <div>
        Each square of a {T('5\\times5')} board is colored red, white or blue.{' '}
        <Hl a={cues.side} color={C.violet}>Squares that share a side must have different colors</Hl>, and{' '}
        <Hl a={cues.blk} color={C.primary}>every {T('2\\times2')} block of four squares must contain all three colors</Hl>.{' '}
        <Hl a={cues.ask} color={C.amber}>How many colorings are possible?</Hl>
      </div>
    </div>
  );
};

// ---------- the colour wheel ----------
const pt = (r: number, deg: number) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)] as const;
const arc = (r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(r, a0);
  const [x1, y1] = pt(r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${x1} ${y1}`;
};
const Head: React.FC<{ r: number; deg: number; cw: boolean; color: string }> = ({ r, deg, cw, color }) => {
  const [ex, ey] = pt(r, deg);
  const tdir = cw ? [-Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)] : [Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)];
  const n = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
  const tip = [ex + tdir[0] * 20, ey + tdir[1] * 20];
  const b1 = [ex - tdir[0] * 6 + n[0] * 16, ey - tdir[1] * 6 + n[1] * 16];
  const b2 = [ex - tdir[0] * 6 - n[0] * 16, ey - tdir[1] * 6 - n[1] * 16];
  return <polygon points={`${tip[0]},${tip[1]} ${b1[0]},${b1[1]} ${b2[0]},${b2[1]}`} fill={color} />;
};
const DISC = [
  { ch: 'R', deg: -90 },
  { ch: 'W', deg: 30 },
  { ch: 'B', deg: 150 },
];
const Wheel: React.FC<{ cx: number; cy: number; a: number[]; e?: number; hotF?: [number, number]; hotB?: [number, number] }> = ({ cx, cy, a, e, hotF, hotB }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, e);
  if (f < a[0] - 1 || o <= 0) return null;
  const R = 120;
  const hf = hotF ? ease(f, hotF[0], 8) * (1 - ease(f, hotF[1], 10)) : 0;
  const hb = hotB ? ease(f, hotB[0], 8) * (1 - ease(f, hotB[1], 10)) : 0;
  return (
    <svg width={560} height={560} viewBox="-280 -280 560 560" style={{ position: 'absolute', left: cx - 280, top: cy - 280, opacity: o }}>
      {DISC.map((d, i) => {
        const p0 = ease(f, a[i + 1] ?? a[a.length - 1], 12); // arc i draws after disc i appears
        const [dx, dy] = pt(R, d.deg);
        const dp = pop(f, a[i]);
        const a0 = d.deg + 26;
        const a1 = d.deg + 120 - 26;
        return (
          <g key={i}>
            <path d={arc(R, a0, a1)} fill="none" stroke={C.violet} strokeWidth={9 + (i === 0 ? 7 * hf : 0)} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p0} />
            {p0 > 0.97 && <Head r={R} deg={a1} cw color={C.violet} />}
            <circle cx={dx} cy={dy} r={45 * dp} fill={SQ[d.ch]} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      <text y={14} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.violet}>forward</text>
      {hotB !== undefined && (
        <g opacity={ease(f, hotB[0] - 6, 8)}>
          <path d={arc(170, -104, -196)} fill="none" stroke={C.amber} strokeWidth={9 + 7 * hb} strokeDasharray="22 14" strokeLinecap="round" />
          <Head r={170} deg={-196} cw={false} color={C.amber} />
          <text x={-196} y={-130} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.amber}>back</text>
        </g>
      )}
    </svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const B: BD = { x: 685, y: 170, cell: 110, rows: 5, cols: 5 };
  const nine = c(0, 0.78);
  const ring: Record<number, Ring> = {};
  FREE5.forEach((i) => (ring[i] = { c: C.primary, a: nine, w: 9 }));
  const dimv = (i: number) => (isFree5(i) ? 1 : 1 - 0.65 * ease(f, nine, 12));
  return (
    <>
      <Board b={B} target={'.'.repeat(25)} dim={dimv} ring={ring} />
      <Txt a={c(0, 0.18)} x={1285} y={205} size={60} color={INK}>25 squares</Txt>
      <Show a={nine} x={1285} y={400}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 22 }}>
          <span style={{ width: 120, height: 120, borderRadius: '50%', background: C.primary, color: '#fff', fontSize: 84, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, nine)})` }}>9</span>
          <span style={{ fontSize: 52, fontWeight: 800, color: C.primary }}>your choices</span>
        </span>
      </Show>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const slide = ease(f, 0, 26);
  const B: BD = { x: 685 + (170 - 685) * slide, y: 170 + 20 * slide, cell: 110, rows: 5, cols: 5 };
  // L3: a pair of side-sharing cells; L4: a 2x2 block; L6 chips highlight in turn
  const fr = [0.1, 0.25, 0.42, 0.62, 0.85];
  let hi = -1;
  if (f >= c(5, fr[0])) hi = 0;
  for (let k = 0; k < 5; k++) if (f >= c(5, fr[k])) hi = k;
  const ring: Record<number, Ring> = {
    0: { c: C.violet, a: c(2, 0.25), b: c(3, 0.0), w: 9 },
    1: { c: C.violet, a: c(2, 0.25), b: c(3, 0.0), w: 9 },
    5: { c: C.violet, a: c(2, 0.55), b: c(3, 0.0), w: 9 },
  };
  return (
    <>
      <Board b={B} target={'.'.repeat(25)} ring={ring} />
      <Frame b={B} r0={0} r1={1} c0={0} c1={1} a={c(3, 0.25)} e={c(4, 0.0)} color={C.primary} w={10} />
      <PromptCard a={0} x={820} y={130} w={1060} size={48} cues={{ side: c(2, 0.1), blk: c(3, 0.1), ask: c(4, 0.1) }} />
      <ChipRow x={820} y={740} size={48} a={0} hi={hi} gap={10} />
    </>
  );
};

const RulePair: React.FC<{ x: number; y: number; a: number; vertical?: boolean; s?: number }> = ({ x, y, a, vertical, s = 100 }) => {
  const f = useCurrentFrame();
  if (f < a - 1) return null;
  const up = fadeUp(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...up }}>
      <Sq x={0} y={0} s={s} ch="R" />
      <div style={{ position: 'absolute', left: vertical ? 0 : s, top: vertical ? s : 0, width: vertical ? s : 80, height: vertical ? 70 : s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: INK }}>≠</div>
      <Sq x={vertical ? 0 : s + 80} y={vertical ? s + 70 : 0} s={s} ch="B" />
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const card: React.CSSProperties = { position: 'absolute', top: 150, height: 540, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.09)' };
  return (
    <>
      <Board b={MAIN} target={'.'.repeat(25)} />
      <Show a={c(0, 0.15)} x={820} y={150}>
        <div style={{ ...card, position: 'relative', top: 0, width: 520, height: 420 }} />
      </Show>
      <Txt a={c(0, 0.2)} x={850} y={168} size={42} color={C.violet}>Rule 1: neighbors differ</Txt>
      <RulePair x={880} y={250} a={c(0, 0.3)} />
      <RulePair x={1190} y={250} a={c(0, 0.62)} vertical s={96} />
      <Show a={c(1, 0.0)} x={1360} y={150}>
        <div style={{ ...card, position: 'relative', top: 0, width: 500 }} />
      </Show>
      <Txt a={c(1, 0.05)} x={1385} y={168} size={42} color={C.violet}>Rule 2: all 3 colors</Txt>
      <Show a={c(1, 0.55)} x={1470} y={250}>
        <div style={{ position: 'relative', width: 240, height: 240 }}>
          {['R', 'W', 'W', 'R'].map((ch, k) => (
            <Sq key={k} x={(k % 2) * 120} y={Math.floor(k / 2) * 120} s={120} ch={ch} />
          ))}
        </div>
      </Show>
      <Badge a={c(1, 0.72)} x={1720} y={230} ok={false} size={70} />
      <Txt a={c(1, 0.78)} x={1610} y={560} w={450} size={44} color={RED} center>only 2 colors</Txt>
      <Show a={c(2, 0.2)} x={840} y={730}>
        <span style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 42, fontWeight: 900 }}>Goal: count boards that pass both rules</span>
      </Show>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const B: BD = { x: 50, y: 190, cell: 70, rows: 5, cols: 5 };
  return (
    <>
      <Board b={B} target={'.'.repeat(25)} />
      <PromptCard a={0} x={440} y={110} w={900} size={48} cues={{ side: NEVER, blk: NEVER, ask: NEVER }} />
      <ChipRow x={440} y={700} size={48} a={0} gap={10} />
      <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
    </>
  );
};

const SolEdges: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  // top row colours step in; left column too
  const tt: Record<number, number> = { 0: c(1, 0.45), 1: c(2, 0.2), 2: c(2, 0.4), 3: c(2, 0.6), 4: c(2, 0.8), 5: c(4, 0.25), 10: c(4, 0.45), 15: c(4, 0.65), 20: c(4, 0.85) };
  // cell 0 cycles R, W, B and settles on R
  let tgt = BA;
  const cs = c(1, 0.12);
  const ce = c(1, 0.45);
  let cyc = 'R';
  if (f >= cs && f < ce) cyc = 'RWB'[Math.floor(((f - cs) / (ce - cs)) * 3)];
  tgt = cyc + BA.slice(1);
  const show = (i: number) => !isFree5(i) && false;
  void show;
  const tFn = (i: number) => (i === 0 ? Math.min(c(1, 0.12), tt[0]) : (tt[i] ?? NEVER));
  // arrows over the empty board (L1)
  const arrows = [0, 1, 2, 3, 4].map((r) => {
    const y = MAIN.y + r * MAIN.cell + MAIN.cell / 2;
    const a0 = c(0, 0.3 + r * 0.1);
    const p = ease(f, a0, 18) * (1 - ease(f, c(1, 0.0), 10));
    return p > 0 ? (
      <svg key={r} width={560} height={30} viewBox="0 0 560 30" style={{ position: 'absolute', left: MAIN.x - 5, top: y - 15, opacity: p }}>
        <path d="M20 15 L520 15" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 - 1000 * p} />
        <polygon points="545,15 518,2 518,28" fill={C.violet} opacity={p > 0.9 ? 1 : 0} />
      </svg>
    ) : null;
  });
  const tag = (i: number, label: string, a: number, vertical = false) => {
    const p = cc(MAIN, i);
    return (
      <Show key={i} a={a} x={vertical ? 70 : p.x - 25} y={vertical ? p.y - 34 : 128} w={50} center>
        <span style={{ fontSize: 54, fontWeight: 900, color: C.violet }}>{label}</span>
      </Show>
    );
  };
  return (
    <>
      <Board b={MAIN} target={tgt} t={tFn} />
      {arrows}
      {tag(0, '3', c(1, 0.5))}
      {[1, 2, 3, 4].map((i) => tag(i, '2', tt[i] + 4))}
      {[5, 10, 15, 20].map((i) => tag(i, '2', tt[i] + 4, true))}
      <Txt a={c(3, 0.1)} x={850} y={190} size={44} color={C.violet}>Top row</Txt>
      <Rw a={c(3, 0.45)} x={850} y={255} tex={tx`3\times2\times2\times2\times2=\boxed{48}`} size={72} />
      <Txt a={c(4, 0.1)} x={850} y={420} size={44} color={C.violet}>Left column</Txt>
      <Rw a={c(5, 0.3)} x={850} y={485} tex={tx`2\times2\times2\times2=2^4=\boxed{16}`} size={72} />
    </>
  );
};

const SolForced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const t5 = c(4, 0.45); // blue appears
  const t8 = c(7, 0.4); // red appears
  const G = OK;
  const base = BA.split('').map((ch, i) => (isFree5(i) ? ch : '.')).join('');
  const tgt = BA.split('').map((ch, i) => (isFree5(i) || i === 6 || i === 11 || i === 16 ? ch : '.')).join('');
  const dot = ease(f, c(7, 0.55), 6) * (1 - ease(f, c(7, 0.9), 12));
  const pulse = 1 + 0.7 * Math.abs(Math.sin(((f - c(7, 0.55)) / 24) * Math.PI));
  void base;
  return (
    <>
      <Board
        b={MAIN}
        target={tgt}
        t={(i) => (i === 6 ? t5 : i === 11 ? c(5, 0.2) : i === 16 ? t8 : 0)}
        ring={{ 6: { c: C.violet, a: c(0, 0.2), b: c(1, 0.0), w: 9 }, 16: { c: C.violet, a: c(5, 0.25), b: c(7, 0.9), w: 9 } }}
        marks={{
          6: f < t5 ? <span style={{ fontSize: 60, fontWeight: 900, color: C.violet, opacity: ease(f, c(0, 0.25), 8) }}>?</span> : null,
          16: f >= c(5, 0.25) && f < t8 ? <span style={{ fontSize: 60, fontWeight: 900, color: C.violet, opacity: ease(f, c(5, 0.25), 8) }}>?</span> : null,
        }}
      />
      <Frame b={MAIN} r0={0} r1={1} c0={0} c1={1} a={c(1, 0.15)} e={c(5, 0.0)} color={C.primary} w={10} />
      <Frame b={MAIN} r0={2} r1={3} c0={0} c1={1} a={c(5, 0.15)} color={C.primary} w={10} dashed />
      {/* case 1 */}
      <Block2 x={960} y={200} cell={140} chars="RWW?B" reveal={t5} a={c(1, 0.35)} />
      <Txt a={c(2, 0.15)} x={1100} y={130} w={420} size={44} color={C.primary} center>Case 1: above = left</Txt>
      <Txt a={c(2, 0.35)} x={1250} y={250} size={40} color={C.muted}>above</Txt>
      <Txt a={c(2, 0.5)} x={835} y={380} size={40} color={C.muted}>left</Txt>
      <Options x={960} y={520} a={c(3, 0.1)} cross={{ W: c(3, 0.3), R: c(3, 0.7) }} notes={{ W: 'touches white', R: 'no blue left', B: '1 choice' }} tick={['B', c(4, 0.45)]} />
      {/* case 2 */}
      <Block2 x={1440} y={200} cell={140} chars="RWB?R" reveal={t8} a={c(5, 0.3)} />
      <Txt a={c(5, 0.15)} x={1580} y={130} w={420} size={44} color={C.primary} center>Case 2: above ≠ left</Txt>
      <Options x={1440} y={520} a={c(6, 0.15)} cross={{ W: c(6, 0.5), B: c(6, 0.75) }} notes={{ W: 'touches white', B: 'touches blue', R: '1 choice' }} tick={['R', t8]} />
      {dot > 0 && (
        <div style={{ position: 'absolute', left: 1580 - 22 * pulse, top: 340 - 22 * pulse, width: 44 * pulse, height: 44 * pulse, borderRadius: '50%', background: C.amber, opacity: dot * 0.9, boxShadow: `0 0 24px ${C.amber}` }} />
      )}
      <Show a={c(7, 0.55)} x={1735} y={325}><div style={{ width: 130, whiteSpace: 'normal', fontSize: 34, fontWeight: 800, lineHeight: 1.15, color: C.amber }}>corners only touch</div></Show>
      {/* both: exactly one choice */}
      <Show a={c(8, 0.2)} x={990} y={745}>
        <span style={{ background: G, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 38, fontWeight: 900 }}>exactly 1 choice</span>
      </Show>
      <Show a={c(8, 0.45)} x={1470} y={745}>
        <span style={{ background: G, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 38, fontWeight: 900 }}>exactly 1 choice</span>
      </Show>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const free16 = Array.from({ length: 25 }, (_, i) => i).filter((i) => !isFree5(i));
  const t0 = c(0, 0.3);
  const tFn = (i: number) => {
    if (isFree5(i)) return 0;
    return t0 + free16.indexOf(i) * 4;
  };
  const won = c(2, 0.97);
  const showAns = c(2, 0.1);
  return (
    <>
      <Board b={MAIN} target={BA} t={tFn} />
      <Show a={c(0, 0.3)} x={850} y={170}>
        <span style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 50, fontWeight: 900 }}>16 squares: forced</span>
      </Show>
      <Rw a={c(1, 0.45)} x={850} y={340} tex={tx`48\times16=`} size={100} />
      <Show a={showAns} x={1430} y={332}>
        <span style={{ display: 'inline-block', transform: `scale(${0.6 + 0.4 * pop(f, showAns)})` }}>
          <Tex tex="768" size={110} color={OK} />
        </span>
      </Show>
      <ChipRow x={820} y={740} size={48} a={0} wonAt={won} gap={10} />
      <Sequence from={won} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const PairRow: React.FC<{ x: number; y: number; a: number; b?: number; chars: string; label: string; color: string; s?: number }> = ({ x, y, a, b, chars, label, color, s = 130 }) => (
  <>
    <Show a={a} b={b} x={x} y={y}>
      <div style={{ position: 'relative', width: s * 2, height: s }}>
        <Sq x={0} y={0} s={s} ch={chars[0]} />
        <Sq x={s} y={0} s={s} ch={chars[1]} />
      </div>
    </Show>
    <Txt a={a + 6} b={b} x={x + s * 2 + 30} y={y + s / 2 - 28} size={46} color={color}>{label}</Txt>
  </>
);

const FailBlock: React.FC<{ x: number; y: number; a: number; b?: number; chars: string; label: string; w: number; top: string }> = ({ x, y, a, b, chars, label, w, top }) => {
  void top;
  return (
    <>
      <Show a={a} b={b} x={x} y={y}>
        <div style={{ position: 'relative', width: 220, height: 220 }}>
          {chars.split('').map((ch, k) => (
            <Sq key={k} x={(k % 2) * 110} y={Math.floor(k / 2) * 110} s={110} ch={ch} />
          ))}
          <div style={{ position: 'absolute', inset: -10, border: `7px solid ${RED}`, borderRadius: 22 }} />
        </div>
      </Show>
      <Badge a={a + 10} b={b} x={x + 235} y={y + 8} ok={false} size={58} />
      <Txt a={a + 12} b={b} x={x + 110 - w / 2} y={y + 250} w={w} size={40} color={RED} center>{label}</Txt>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const WX = 1560;
  const WY = 300;
  const wheelOut = c(4, 0.0);
  const rowsT = [0, 1, 2, 3, 4].map((r) => c(5, 0.1 + r * 0.12));
  // idx4 shows rows 1-2; idx5 rows 1-5
  const rowIdx = (i: number) => Math.floor(i / 5);
  const showCell = (i: number) => f >= c(4, 0.0) && (rowIdx(i) < 2 || f >= c(5, 0.0));
  const tFn = (i: number) => (rowIdx(i) >= 2 ? rowsT[rowIdx(i)] : 0);
  // blocks sweeping along the row in idx4
  const sweep = [0, 1, 2, 3].map((k) => <Frame key={k} b={MAIN} r0={0} r1={1} c0={k} c1={k + 1} a={c(4, 0.1 + k * 0.17)} e={c(4, 0.1 + (k + 1) * 0.17 + 0.02)} color={C.primary} w={10} />);
  const turn = ['forward', 'back', 'back', 'forward'];
  return (
    <>
      <Wheel cx={WX} cy={WY} a={[c(0, 0.3), c(0, 0.45), c(0, 0.6), c(0, 0.85)]} e={wheelOut} hotF={[c(1, 0.15), c(1, 0.5)]} hotB={[c(1, 0.55), c(2, 0.0)]} />
      {/* L2 pairs */}
      <PairRow x={190} y={230} a={c(1, 0.15)} b={c(2, 0.0)} chars="RW" label="one turn forward" color={C.violet} />
      <PairRow x={190} y={450} a={c(1, 0.55)} b={c(2, 0.0)} chars="RB" label="one turn back" color={C.amber} />
      {/* L3 good block: both columns forward */}
      <Block2 x={820} y={190} cell={140} chars="RWWB" a={c(2, 0.35)} e={c(3, 0.0)} />
      <Show a={c(2, 0.45)} b={c(3, 0.0)} x={570} y={300}><span style={{ fontSize: 38, fontWeight: 900, color: C.violet }}>↓ forward</span></Show>
      <Show a={c(2, 0.55)} b={c(3, 0.0)} x={1115} y={300}><span style={{ fontSize: 38, fontWeight: 900, color: C.violet }}>↓ forward</span></Show>
      <Badge a={c(2, 0.8)} b={c(3, 0.0)} x={1115} y={410} ok size={64} />
      {/* L4 failures */}
      <FailBlock x={620} y={200} a={c(3, 0.45)} b={c(4, 0.0)} chars="RBWW" label="bottom pair matches" w={440} top="RB" />
      <FailBlock x={1040} y={200} a={c(3, 0.78)} b={c(4, 0.0)} chars="RWWR" label="only 2 colors" w={330} top="RW" />
      <Show a={c(3, 0.45)} b={c(4, 0.0)} x={600} y={125}><span style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>left forward, right back</span></Show>
      {/* L5 board rows 1-2 */}
      <Board b={MAIN} target={BA} t={tFn} hide={(i) => !showCell(i)} />
      {sweep}
      {[0, 1, 2, 3, 4].map((col) => (
        <Show key={col} a={c(4, 0.45 + col * 0.06)} b={c(5, 0.0)} x={MAIN.x + col * MAIN.cell + 5} y={MAIN.y + 2 * MAIN.cell + 10} w={100} center>
          <span style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>↓</span>
        </Show>
      ))}
      <Txt a={c(4, 0.7)} b={c(5, 0.0)} x={760} y={430} size={44} color={C.violet}>all 5: forward</Txt>
      {/* L6 turn tags */}
      {turn.map((t, r) => (
        <Tag key={r} a={c(5, 0.15 + r * 0.17)} b={c(6, 0.0)} x={750} y={MAIN.y + (r + 1) * MAIN.cell + 28} color={t === 'forward' ? C.violet : C.amber} size={44}>{t}</Tag>
      ))}
      {/* L7 two good blocks */}
      <Txt a={c(6, 0.1)} b={c(7, 0.0)} x={980} y={150} w={300} size={42} color={C.violet} center>forward</Txt>
      <Block2 x={1000} y={215} cell={110} chars="RWWB" a={c(6, 0.15)} e={c(7, 0.0)} />
      <Badge a={c(6, 0.4)} b={c(7, 0.0)} x={1235} y={225} ok size={58} />
      <Txt a={c(6, 0.5)} b={c(7, 0.0)} x={1380} y={150} w={300} size={42} color={C.amber} center>back</Txt>
      <Block2 x={1400} y={215} cell={110} chars="RWBR" a={c(6, 0.55)} e={c(7, 0.0)} />
      <Badge a={c(6, 0.8)} b={c(7, 0.0)} x={1635} y={225} ok size={58} />
      {/* L8 48 x 2 */}
      <Show a={c(7, 0.15)} x={750} y={MAIN.y + 30}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 56, fontWeight: 900, color: C.primary }}>←</span>
          <Tex tex={tx`\boxed{48}`} size={64} color={INK} />
        </span>
      </Show>
      {[0, 1, 2, 3].map((r) => (
        <Tag key={r} a={c(7, 0.45 + r * 0.12)} x={750} y={MAIN.y + (r + 1) * MAIN.cell + 28} color={C.violet} size={44}>× 2</Tag>
      ))}
      <Rw a={c(8, 0.2)} x={1000} y={320} tex={tx`48\times2^4=768`} size={92} />
      <Show a={c(9, 0.4)} x={1000} y={520}>
        <span style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>big boards</span>
      </Show>
    </>
  );
};

const TrapCard: React.FC<{ a: number; b?: number; tex: string; y?: number; w?: number }> = ({ a, b, tex, y = 150, w = 1000 }) => {
  const f = useCurrentFrame();
  const o = fadeOut(f, b);
  if (f < a - 1 || o <= 0) return null;
  const up = fadeUp(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: 840, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '16px 34px', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 24, ...up, opacity: (up.opacity as number) * o, boxShadow: '0 8px 30px rgba(239,67,67,0.15)' }}>
      <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 34, fontWeight: 900 }}>trap</span>
      <Tex tex={tex} size={84} />
    </div>
  );
};

const MiniRow: React.FC<{ x: number; y: number; a: number; b?: number; chars: string; label: string; color: string }> = ({ x, y, a, b, chars, label, color }) => (
  <>
    <Show a={a} b={b} x={x} y={y}>
      <div style={{ position: 'relative', width: 5 * 76, height: 76 }}>
        {chars.split('').map((ch, k) => (
          <Sq key={k} x={k * 76} y={0} s={76} ch={ch} />
        ))}
      </div>
    </Show>
    <Txt a={a + 5} b={b} x={x + 5 * 76 + 24} y={y + 12} size={44} color={color}>{label}</Txt>
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const colorsT = c(3, 0.0);
  const showCol = (i: number) => f >= colorsT && LEFTCOL(i);
  const tgt = BA.split('').map((ch, i) => (TOPROW(i) || showCol(i) ? ch : '.')).join('');
  const colNums = ['3', '2', '2', '2', '2'];
  const cells = [0, 5, 10, 15, 20];
  const cornerStrike = ease(f, c(6, 0.2), 10);
  return (
    <>
      <Board
        b={MAIN}
        target={tgt}
        q
        t={(i) => (LEFTCOL(i) && i > 0 ? c(3, 0.0) : 0)}
        glow={{ 0: { c: RED, a: c(4, 0.35), b: c(5, 0.0) } }}
        dim={(i) => (i === 20 ? 1 - 0.55 * ease(f, c(7, 0.55), 10) : 1)}
      />
      <Frame b={MAIN} r0={1} r1={1} c0={0} c1={4} a={c(1, 0.1)} e={c(2, 0.0)} color={C.violet} w={9} />
      <Txt a={c(0, 0.5)} b={c(3, 0.0)} x={445} y={760} w={550} size={44} color={RED} center>whole board?</Txt>
      {/* L1 */}
      <TrapCard a={c(0, 0.12)} b={c(2, 0.0)} tex="48" w={470} />
      <Txt a={c(0, 0.4)} b={c(2, 0.0)} x={1360} y={190} size={44} color={RED}>top row only</Txt>
      <Txt a={c(1, 0.15)} b={c(2, 0.0)} x={840} y={310} size={42} color={INK}>Row 2 has 2 options:</Txt>
      <MiniRow x={860} y={375} a={c(1, 0.4)} b={c(2, 0.0)} chars="WBRWB" label="forward" color={C.violet} />
      <MiniRow x={860} y={475} a={c(1, 0.65)} b={c(2, 0.0)} chars="BRWBR" label="back" color={C.amber} />
      {/* L3-L5 */}
      <TrapCard a={c(2, 0.15)} b={c(5, 0.0)} tex={tx`48\times48=2304`} w={900} />
      <Show a={c(3, 0.25)} b={c(5, 0.0)} x={840} y={310}><span style={{ fontSize: 42, fontWeight: 800, color: INK }}>left column counted as</span></Show>
      <Rw a={c(3, 0.45)} b={c(5, 0.0)} x={840} y={375} tex={tx`3\times2\times2\times2\times2=48`} size={70} />
      {colNums.map((n, k) => (
        <Show key={k} a={c(3, 0.3 + k * 0.1)} b={c(5, 0.0)} x={70} y={MAIN.y + k * MAIN.cell + 24} w={80} center>
          <span style={{ fontSize: 56, fontWeight: 900, color: k === 0 ? RED : C.violet }}>{n}</span>
        </Show>
      ))}
      <Tag a={c(4, 0.25)} b={c(5, 0.0)} x={840} y={540} color={RED} size={46}>corner: counted twice</Tag>
      {/* L6-L7 */}
      <TrapCard a={c(5, 0.1)} b={c(7, 0.0)} tex={tx`48\times2^5=1536`} w={900} />
      {cells.map((i, k) => (
        <Show key={k} a={c(5, 0.35 + k * 0.1)} x={105} y={MAIN.y + k * MAIN.cell + 24} w={110} center>
          <span style={{ position: 'relative', fontSize: 50, fontWeight: 900, color: C.violet }}>
            × 2
            {k === 0 && cornerStrike > 0 && <span style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 7, background: RED, borderRadius: 4, transform: `scaleX(${cornerStrike})`, transformOrigin: 'left' }} />}
          </span>
        </Show>
      ))}
      <Txt a={c(6, 0.3)} b={c(7, 0.0)} x={840} y={310} size={44} color={INK}>only 4 squares are free</Txt>
      {/* L8 */}
      <TrapCard a={c(7, 0.1)} tex={tx`48\times8=384`} w={820} />
      <Rw a={c(7, 0.35)} x={840} y={320} tex={tx`8=2^3`} size={74} />
      <Tag a={c(7, 0.6)} x={745} y={MAIN.y + 4 * MAIN.cell + 28} color={C.muted} size={40}>lost</Tag>
    </>
  );
};

const Rules: React.FC<{ y: number; a: number }> = ({ y, a }) => (
  <>
    <Show a={a} x={600} y={y}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ position: 'relative', width: 70, height: 70 }}><Sq x={0} y={0} s={70} ch="R" /></div>
        <span style={{ fontSize: 52, fontWeight: 900 }}>≠</span>
        <div style={{ position: 'relative', width: 70, height: 70 }}><Sq x={0} y={0} s={70} ch="B" /></div>
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginLeft: 12 }}>neighbors differ</span>
      </div>
    </Show>
    <Show a={a + 4} x={1180} y={y - 20}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ position: 'relative', width: 100, height: 100 }}>
          {['R', 'W', 'W', 'R'].map((ch, k) => <Sq key={k} x={(k % 2) * 50} y={Math.floor(k / 2) * 50} s={50} ch={ch} />)}
        </div>
        <Mk ok={false} size={50} />
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>not just 2 colors</span>
      </div>
    </Show>
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const B: BD = { x: 600, y: 200, cell: 90, rows: 4, cols: 8 };
  return (
    <>
      <Board b={B} target={'.'.repeat(32)} />
      <Txt a={c(0, 0.3)} x={960} y={135} w={720} size={46} color={C.violet} center>8 columns</Txt>
      <Txt a={c(0, 0.25)} x={1345} y={350} size={46} color={C.violet}>4 rows</Txt>
      <Rules y={640} a={c(0, 0.5)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const B: BD = { x: 90, y: 250, cell: 80, rows: 4, cols: 8 };
  return (
    <>
      <Board b={B} target={'.'.repeat(32)} />
      <Txt a={0} x={410} y={170} w={640} size={44} color={C.violet} center>4 rows, 8 columns</Txt>
      <Countdown scene={scene} seconds={5} x={1300} y={560} tick={TICK} />
    </>
  );
};

const VX = 'RWBWRBWR' + 'BRWRBWRB' + 'WBRBWRBW' + 'RWBWRBWR';
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const B: BD = { x: 110, y: 200, cell: 90, rows: 4, cols: 8 };
  const topT = (col: number) => c(0, 0.3 + col * 0.075);
  const rowT = (r: number) => c(2, 0.2 + (r - 1) * 0.18);
  const tFn = (i: number) => {
    const r = Math.floor(i / 8);
    const col = i % 8;
    return r === 0 ? topT(col) : rowT(r) + col * 2;
  };
  const won = c(4, 0.95);
  const ans = c(4, 0.1);
  return (
    <>
      <Board b={B} target={VX} t={tFn} />
      <Show a={topT(0) + 4} x={B.x + 45 - 30} y={132} w={60} center><span style={{ fontSize: 50, fontWeight: 900, color: C.violet }}>3</span></Show>
      {[1, 2, 3, 4, 5, 6, 7].map((col) => (
        <Show key={col} a={topT(col) + 4} x={B.x + col * 90 + 45 - 30} y={132} w={60} center><span style={{ fontSize: 50, fontWeight: 900, color: C.violet }}>2</span></Show>
      ))}
      <Rw a={c(1, 0.3)} x={1050} y={200} tex={tx`3\times2^7=384`} size={80} />
      {[1, 2, 3].map((r) => (
        <Tag key={r} a={rowT(r)} x={B.x + 8 * 90 + 20} y={B.y + r * 90 + 12} color={C.amber} size={38}>back</Tag>
      ))}
      <Rw a={c(2, 0.82)} x={1050} y={340} tex={tx`2^3=8`} size={80} />
      <Rw a={c(3, 0.3)} x={1050} y={480} tex={tx`384\times8=`} size={80} />
      <Show a={ans} x={1530} y={470}>
        <span style={{ display: 'inline-block', transform: `scale(${0.6 + 0.4 * pop(f, ans)})` }}>
          <Tex tex="3072" size={100} color={OK} />
        </span>
      </Show>
      <Sequence from={won} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const B: BD = { x: 250, y: 380, cell: 80, rows: 5, cols: 5 };
  const ring: Record<number, Ring> = {};
  FREE5.forEach((i) => (ring[i] = { c: C.primary, a: c(1, 0.3), w: 7 }));
  return (
    <>
      <Show a={c(0, 0.2)} x={960} y={150} w={1700} center>
        <div style={{ background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: 54, fontWeight: 800, whiteSpace: 'normal', textWrap: 'balance' }}>
          When each new square is forced, count only the free squares.
        </div>
      </Show>
      <Board b={B} target={BA} ring={ring} dim={(i) => (isFree5(i) ? 1 : 1 - 0.65 * ease(f, c(1, 0.3), 12))} />
      <Show a={c(1, 0.45)} x={720} y={440}>
        <span style={{ fontSize: 48, fontWeight: 900, color: C.primary }}>● free: top row and left column</span>
      </Show>
      <Show a={c(1, 0.65)} x={720} y={530}>
        <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>○ forced: everything else</span>
      </Show>
      <SignOff start={c(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-edges': SolEdges,
  'sol1-forced': SolForced,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): Board A's top row and left column, 16 unknown squares, no answer.
export const Thumb: React.FC = () => {
  const B: BD = { x: 0, y: 0, cell: 92, rows: 5, cols: 5 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', 'Boards?']}>
      <div style={{ position: 'relative', width: 460, height: 460 }}>
        <Board b={B} target={BA.split('').map((ch, i) => (isFree5(i) ? ch : '.')).join('')} q />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
void cxy;
void cc;
