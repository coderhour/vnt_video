import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-to-n-plus-n-cubed';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // 3^n (loop of 6)
const ORG = '#f59e0b'; // n^3 (repeats every 7), fills with dark text
const ORT = '#d97706'; // orange as text on white
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GREY = '#b5bac6';
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

const LOOP = [3, 2, 6, 4, 5, 1]; // 3^n leaves at step 1..6
const CUBE = [1, 1, 6, 1, 6, 6, 0]; // n^3 leaves, for n leaving 1..6, 0
const COLREM = [1, 2, 3, 4, 5, 6, 0];
const MATCHES = [6, 9, 12, 15, 24, 39]; // one block of 42

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws when missing. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 64, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const TxH: React.FC<{ x: number; y: number; t: number; out?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ t, out, ...p }) => (
  <H t={t} out={out}>
    <Tx {...p} />
  </H>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, textAlign: center ? 'center' : undefined, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: SHADOW, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Chip: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; fg?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = OK, fg = '#fff', size = 64, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, background: color, color: fg, borderRadius: 999, padding: '8px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number; out?: number }> = ({ x, y, ok, t, size, out }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, pop(f, t));
  return f < t ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: out === undefined ? 1 : fadeTo(f, out, 0, 10) }}>
      <Mk ok={ok} size={size} />
    </div>
  );
};
/** A working line: maths, then "→ leaves r" in purple (or `color`). */
const Work: React.FC<{ x: number; y: number; t: number; out?: number; tex: string; res?: number | string; size?: number; color?: string }> = ({ x, y, t, out, tex, res, size = 56, color = PUR }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
      {res !== undefined && <span style={{ fontSize: size * 0.88, fontWeight: 900, color }}>→ leaves {res}</span>}
    </div>
  </H>
);
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
    {children}
  </svg>
);


// ---------- question cards + choices ----------
const BoxOut: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const q = ease(useCurrentFrame(), t, 14);
  return <span style={{ display: 'inline-block', lineHeight: 1.2, outline: `${5 * q}px solid ${OK}`, outlineOffset: 6, borderRadius: 10, margin: '0 14px 0 10px' }}>{children}</span>;
};
/** "For how many integers n with 1 ≤ n ≤ top is b^n + n^3 divisible by d?" (the variant: b = 2, top = 50, d = 5) */
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; ulT?: number; c1T?: number; c2T?: number; boxT?: number; b?: string; top?: string; d?: string }> = ({ x, y, w, size = 56, texSize = 64, ulT = -30, c1T = -30, c2T = -30, boxT = -30, b = '3', top = '100', d = '7' }) => {
  const f = useCurrentFrame();
  const a = ease(f, c1T, 14) > 0.5;
  const c = ease(f, c2T, 14) > 0.5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${PUR}`, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.65, boxShadow: SHADOW }}>
      For how many integers <Tex tex="n" size={texSize} /> with{' '}
      <Mark on={ulT}>
        <Tex tex={`1\\le n\\le ${top}`} size={texSize} />
      </Mark>{' '}
      is{' '}
      <span style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={`${b}^n`} size={texSize} color={a ? PUR : INK} /> <Tex tex="+" size={texSize} /> <Tex tex="n^3" size={texSize} color={c ? ORT : INK} />
      </span>{' '}
      <BoxOut t={boxT}>divisible by <Tex tex={d} size={texSize} /></BoxOut>?
    </div>
  );
};
const CH = ['12', '14', '15', '16', '18'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; readT?: (i: number) => number; okT?: Record<number, number>; badT?: Record<number, number> }> = ({ x, y, size = 52, start = () => -30, readT = () => 1e6, okT = {}, badT = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const q = ease(f, start(i), 10);
        const ok = okT[i] !== undefined && f >= okT[i];
        const bad = badT[i] !== undefined && f >= badT[i];
        return (
          <div key={c} style={{ position: 'relative', opacity: q, transform: `translateY(${(1 - q) * 20}px) scale(${1 + 0.14 * pulse(f, readT(i))})`, background: ok ? 'rgba(33,196,93,0.18)' : bad ? 'rgba(239,67,67,0.12)' : C.card, border: `5px solid ${ok ? OK : bad ? RED : C.line}`, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, color: bad ? RED : INK, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: ok ? OK : bad ? RED : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {bad && <div style={{ position: 'absolute', right: -16, top: -22 }}><Mk ok={false} size={44} /></div>}
            {ok && <div style={{ position: 'absolute', right: -16, top: -22 }}><Mk ok size={44} /></div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- figure A: the loop wheel (3^n, 6 nodes) ----------
const WC = [480, 470];
const WR = 240;
const NR = 56;
const wp = (k: number, r = WR): [number, number] => [WC[0] + r * Math.sin((2 * Math.PI * k) / 6), WC[1] - r * Math.cos((2 * Math.PI * k) / 6)];
const Wheel: React.FC<{ nodeT: number[]; arrowT: number[]; dimT?: Record<number, number> }> = ({ nodeT, arrowT, dimT = {} }) => {
  const f = useCurrentFrame();
  const dm = (k: number) => 1 - 0.8 * (dimT[k] === undefined ? 0 : ease(f, dimT[k], 12));
  return (
    <>
      <Layer>
        {rng(6).map((k) => {
          const q = ease(f, arrowT[k], 12) * Math.min(dm(k), dm((k + 1) % 6));
          if (q <= 0) return null;
          const a = wp(k);
          const b = wp((k + 1) % 6);
          const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
          const s = [a[0] + u[0] * (NR + 8), a[1] + u[1] * (NR + 8)];
          const e = [b[0] - u[0] * (NR + 10), b[1] - u[1] * (NR + 10)];
          const nx = -u[1];
          const ny = u[0];
          const head = [`${e[0]},${e[1]}`, `${e[0] - u[0] * 26 + nx * 13},${e[1] - u[1] * 26 + ny * 13}`, `${e[0] - u[0] * 26 - nx * 13},${e[1] - u[1] * 26 - ny * 13}`].join(' ');
          const m = [(a[0] + b[0]) / 2 - WC[0], (a[1] + b[1]) / 2 - WC[1]];
          const ml = Math.hypot(m[0], m[1]);
          const lx = (a[0] + b[0]) / 2 + (m[0] / ml) * 52;
          const ly = (a[1] + b[1]) / 2 + (m[1] / ml) * 52;
          return (
            <g key={k} opacity={q}>
              <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={PUR} strokeWidth={6} strokeLinecap="round" />
              <polygon points={head} fill={PUR} />
              <text x={lx} y={ly} fill={PUR} fontFamily="Nunito" fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="middle">
                ×3
              </text>
            </g>
          );
        })}
      </Layer>
      {rng(6).map((k) => {
        const [x, y] = wp(k);
        const q = Math.max(0, pop(f, nodeT[k]));
        if (f < nodeT[k]) return null;
        return (
          <div key={k} style={{ opacity: dm(k) }}>
            <div style={{ position: 'absolute', left: x - NR, top: y - NR, width: NR * 2, height: NR * 2, borderRadius: '50%', boxSizing: 'border-box', background: C.card, border: `8px solid ${PUR}`, color: INK, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${q})`, boxShadow: SHADOW }}>
              {LOOP[k]}
            </div>
            <div style={{ position: 'absolute', left: k === 0 || k === 3 ? x - 100 : k < 3 ? x + NR + 14 : x - NR - 214, top: k === 0 ? y - NR - 62 : k === 3 ? y + NR + 6 : y - 28, width: 200, textAlign: k === 0 || k === 3 ? 'center' : k < 3 ? 'left' : 'right', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, nodeT[k], 10) }}>step {k + 1}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- figure B: 1..42 in 6 rows of 7 ----------
const bx = (c: number) => 330 + 145 * c;
const by = (r: number) => 290 + 98 * r;
const ListFig: React.FC<{ numT: (n: number) => number; hdrT: (c: number) => number; remT: (n: number) => number; okT: Record<number, number> }> = ({ numT, hdrT, remT, okT }) => {
  const f = useCurrentFrame();
  return (
    <>
      <H t={hdrT(0)}>
        <div style={{ position: 'absolute', left: 30, top: 124, width: 225, textAlign: 'right', fontSize: 48, fontWeight: 900, color: ORT, lineHeight: 1.05 }}>
          <Tex tex="n^3" size={56} color={ORT} />
          <br />
          leaves
        </div>
      </H>
      {rng(7).map((c) => {
        const q = ease(f, hdrT(c), 10);
        return q <= 0 ? null : (
          <div key={c} style={{ position: 'absolute', left: bx(c) - 62, top: 150, width: 124, height: 70, borderRadius: 18, background: ORG, color: INK, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, transform: `scale(${0.8 + 0.2 * q})` }}>
            {CUBE[c]}
          </div>
        );
      })}
      {rng(42).map((i) => {
        const n = i + 1;
        const c = i % 7;
        const r = Math.floor(i / 7);
        const nq = ease(f, numT(n), 8);
        if (nq <= 0) return null;
        const rq = ease(f, remT(n), 8);
        const ok = okT[n] !== undefined && f >= okT[n];
        return (
          <div key={n} style={{ position: 'absolute', left: bx(c) - 67, top: by(r) - 44, width: 135, height: 88, boxSizing: 'border-box', borderRadius: 16, background: ok ? 'rgba(33,196,93,0.2)' : C.card, border: `${ok ? 6 : 3}px solid ${ok ? OK : C.line}`, opacity: nq, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px', fontSize: 48, fontWeight: 800 }}>
            <span style={{ color: INK }}>{n}</span>
            <span style={{ color: PUR, fontWeight: 900, opacity: rq }}>{LOOP[(n - 1) % 6]}</span>
            {ok && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok size={40} /></div>}
          </div>
        );
      })}
    </>
  );
};
/** The 42 spots of a block: spot number, ticks, dimming, a "hot" frame. */
const SpotFig: React.FC<{ numT: (k: number) => number; ok?: Record<number, number>; dim?: (k: number) => boolean; dimT?: number; hot?: Record<number, number> }> = ({ numT, ok = {}, dim = () => false, dimT = 1e6, hot = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rng(42).map((i) => {
        const k = i + 1;
        const c = i % 7;
        const r = Math.floor(i / 7);
        const nq = ease(f, numT(k), 8);
        if (nq <= 0) return null;
        const good = ok[k] !== undefined && f >= ok[k];
        const lit = hot[k] !== undefined && f >= hot[k];
        const dm = dim(k) ? 1 - 0.65 * ease(f, dimT, 10) : 1;
        return (
          <div key={k} style={{ position: 'absolute', left: bx(c) - 67, top: by(r) - 44, width: 135, height: 88, boxSizing: 'border-box', borderRadius: 16, background: good ? 'rgba(33,196,93,0.2)' : C.card, border: `${good || lit ? 6 : 3}px solid ${good ? OK : lit ? PUR : C.line}`, opacity: nq * dm, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: INK }}>
            {k}
            {good && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok size={40} /></div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- figure C: table of steps x remainders of n ----------
type Lay = { hy: number; oy: number; ry: (r: number) => number; ch: number };
type GP = {
  lay: Lay;
  cols: number[]; // n's remainder per column
  hdr: number[]; // the orange row
  steps: [number, number][]; // [step, value] per row
  cell: (r: number, c: number) => number;
  boxT?: (r: number, c: number) => number;
  rowT?: (r: number) => number;
  colT?: (c: number) => number;
  orgT?: (c: number) => number;
  numT?: (n: number) => number;
  green?: Record<number, number>; // by n
  red?: Record<number, number>; // by n
  dimBig?: [number, number]; // n above this fades at t
};
const Grid2: React.FC<GP> = ({ lay, cols, hdr, steps, cell, boxT = () => -30, rowT = () => -30, colT = () => -30, orgT = () => 1e6, numT = () => 1e6, green = {}, red = {}, dimBig }) => {
  const f = useCurrentFrame();
  return (
    <>
      <H t={colT(0)}>
        <div style={{ position: 'absolute', left: 40, top: lay.hy - 30, width: 215, textAlign: 'right', fontSize: 48, fontWeight: 800, color: INK, whiteSpace: 'nowrap' }}>
          <i>n</i> leaves
        </div>
      </H>
      <H t={orgT(0)}>
        <div style={{ position: 'absolute', left: 30, top: lay.oy - 32, width: 225, textAlign: 'right', fontSize: 48, fontWeight: 800, color: ORT, whiteSpace: 'nowrap' }}>
          <Tex tex="n^3" size={56} color={ORT} /> leaves
        </div>
      </H>
      {cols.map((cr, c) => {
        const q = ease(f, colT(c), 10);
        const oq = ease(f, orgT(c), 10);
        return (
          <div key={c}>
            {q > 0 && <div style={{ position: 'absolute', left: bx(c) - 60, top: lay.hy - 34, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: INK, opacity: q }}>{cr}</div>}
            {oq > 0 && (
              <div style={{ position: 'absolute', left: bx(c) - 50, top: lay.oy - 33, width: 100, height: 66, borderRadius: 16, background: ORG, color: INK, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: oq, transform: `scale(${0.8 + 0.2 * oq})` }}>
                {hdr[c]}
              </div>
            )}
          </div>
        );
      })}
      {steps.map(([s, v], r) => {
        const q = ease(f, rowT(r), 10);
        return q <= 0 ? null : (
          <div key={r} style={{ position: 'absolute', left: 32, top: lay.ry(r) - 56, width: 215, textAlign: 'right', fontSize: 48, fontWeight: 900, color: PUR, lineHeight: 1.1, opacity: q, whiteSpace: 'nowrap' }}>
            step {s}
            <br />→ {v}
          </div>
        );
      })}
      {steps.flatMap((_, r) =>
        cols.map((_cr, c) => {
          const bq = ease(f, boxT(r, c), 8);
          if (bq <= 0) return null;
          const n = cell(r, c);
          const nq = ease(f, numT(n), 8);
          const isGreen = green[n] !== undefined && f >= green[n];
          const isRed = red[n] !== undefined && f >= red[n];
          const big = dimBig ? 1 - 0.65 * (n > dimBig[0] ? ease(f, dimBig[1], 10) : 0) : 1;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: bx(c) - 70, top: lay.ry(r) - lay.ch / 2, width: 140, height: lay.ch, boxSizing: 'border-box', borderRadius: 16, background: isRed ? 'rgba(239,67,67,0.14)' : isGreen ? 'rgba(33,196,93,0.22)' : C.card, border: `${isGreen || isRed ? 6 : 3}px solid ${isRed ? RED : isGreen ? OK : C.line}`, opacity: bq * big, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, color: INK }}>
              <span style={{ opacity: Math.max(nq, isGreen || isRed ? 1 : 0) }}>{n}</span>
              {isGreen && !isRed && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok size={40} /></div>}
              {isRed && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok={false} size={40} /></div>}
            </div>
          );
        }),
      )}
    </>
  );
};

// ---------- strips (6 vs 7 up to 42) ----------
const SX = (n: number) => 200 + 36 * n;
const Strips: React.FC<{ t0: number; t1: number; fullT?: number; lineT?: number; lcmT?: number; blockT?: number; y0?: number }> = ({ t0, t1, fullT = -30, lineT = 1e6, lcmT = 1e6, blockT = 1e6, y0 = 0 }) => {
  const f = useCurrentFrame();
  const L = 1440 * ease(f, t0, Math.max(1, t1 - t0)) + 72 * ease(f, fullT, 14);
  return (
    <>
      <Tag x={200} y={186 + y0} t={t0 - 10} size={48} color={PUR}>
        <Tex tex="3^n" size={56} color={PUR} /> starts over every 6
      </Tag>
      <Tag x={200} y={350 + y0} t={t0 - 10} size={48} color={ORT}>
        <Tex tex="n^3" size={56} color={ORT} /> starts over every 7
      </Tag>
      {rng(7).map((k) => {
        const w = Math.min(216, Math.max(0, L - 216 * k));
        return w <= 0 ? null : <div key={k} style={{ position: 'absolute', left: 200 + 216 * k, top: 270 + y0, width: Math.max(0, w - 5), height: 70, borderRadius: 14, background: PUR }} />;
      })}
      {rng(6).map((k) => {
        const w = Math.min(252, Math.max(0, L - 252 * k));
        return w <= 0 ? null : <div key={k} style={{ position: 'absolute', left: 200 + 252 * k, top: 430 + y0, width: Math.max(0, w - 5), height: 70, borderRadius: 14, background: ORG }} />;
      })}
      <H t={t0 - 10}>
        <div style={{ position: 'absolute', left: 140, top: 525 + y0, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>0</div>
      </H>
      <H t={lineT}>
        <div style={{ position: 'absolute', left: SX(42) - 3, top: 240 + y0, width: 6, height: 290, background: INK, borderRadius: 3 }} />
        <div style={{ position: 'absolute', left: SX(42) - 60, top: 525 + y0, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: INK }}>42</div>
      </H>
      <H t={blockT}>
        <div style={{ position: 'absolute', left: 200, top: 596 + y0, width: 1512, height: 8, background: OK, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 200, top: 616 + y0, width: 1512, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK }}>one block</div>
      </H>
      <TxH x={SX(21)} y={700 + y0} t={lcmT} tex="\text{lcm}(6,7)=42" size={70} center />
    </>
  );
};
const BadgeC: React.FC<{ x: number; y: number; start: number; value: string; label: string; chimeAt?: number }> = ({ x, y, start, value, label, chimeAt }) => {
  const f = useCurrentFrame();
  const q = Math.max(0, pop(f, start));
  return (
    <>
      <Chime at={chimeAt ?? start} />
      {f >= start && (
        <div style={{ position: 'absolute', left: x - 160, top: y - 90, width: 320, height: 180, borderRadius: 100, background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${q})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', lineHeight: 1 }}>
          <div style={{ fontSize: 48, fontWeight: 900 }}>{label}</div>
          <div style={{ fontSize: 100, fontWeight: 900 }}>{value}</div>
        </div>
      )}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tQ = wf(scene, 0, 'does');
  const tPlus = wf(scene, 0, 'plus');
  const pq = at(scene, 1, 0.02);
  return (
    <>
      {[560, 1360].map((cx, i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 260, top: 190, width: 520, height: 240, boxSizing: 'border-box', background: C.card, border: `8px solid ${i ? ORG : PUR}`, borderRadius: 32, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={i ? '6^3' : '3^6'} size={150} color={i ? ORT : PUR} />
        </div>
      ))}
      <Tag x={960} y={232} t={tPlus} size={140} color={INK} center>
        +
      </Tag>
      <H t={tQ}>
        <Layer>
          <polyline points="560,446 560,500 900,540" fill="none" stroke={GREY} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="1360,446 1360,500 1020,540" fill="none" stroke={GREY} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <line x1={960} y1={610} x2={960} y2={648} stroke={OK} strokeWidth={10} strokeLinecap="round" />
          <polygon points="960,676 938,640 982,640" fill={OK} />
        </Layer>
        <div style={{ position: 'absolute', left: 960 - 130, top: 500, width: 260, height: 100, borderRadius: 999, background: OK, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 26px rgba(33,196,93,0.4)' }}>÷ 7</div>
        <div style={{ position: 'absolute', left: 960 - 100, top: 684, width: 200, height: 150, boxSizing: 'border-box', border: `9px dashed ${OK}`, borderRadius: 30, background: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: OK, transform: `scale(${1 + 0.18 * pulse(f, pq, 30)})` }}>?</div>
      </H>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <H t={0}>
      <QCard x={110} y={140} w={1700} ulT={wf(scene, 0, 'one hundred')} c1T={wf(scene, 1, 'three to the n')} c2T={wf(scene, 1, 'n cubed')} boxT={wf(scene, 1, 'divisible')} />
    </H>
    <ChoiceRow x={461} y={560} size={64} start={(i) => 6 + i * 3} readT={(i) => [wf(scene, 2, 'twelve'), wf(scene, 2, 'fourteen'), wf(scene, 2, 'fifteen'), wf(scene, 2, 'sixteen'), wf(scene, 2, 'eighteen')][i] - 6} />
  </>
);

// ---------- asked ----------
const Chunk: React.FC<{ x: number; y: number; w: number; t: number; out: number; color: string; label: string; fg?: string }> = ({ x, y, w, t, out, color, label, fg = '#fff' }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 80, boxSizing: 'border-box', borderRadius: 14, background: color, color: fg, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{label}</div>
  </H>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out0 = at(scene, 1, 0);
  const tSlide = wf(scene, 0, 'add');
  const p = ease(f, tSlide, 24);
  const piece = (x0: number, y0: number, x1: number, y1: number, color: string, fg: string) => (
    <H t={4} out={out0}>
      <div style={{ position: 'absolute', left: x0 + (x1 - x0) * p, top: y0 + (y1 - y0) * p, width: 120, height: 80, boxSizing: 'border-box', borderRadius: 14, background: color, color: fg, border: `5px dashed ${INK}`, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>left</div>
    </H>
  );
  const tRes1 = wf(scene, 1, 'leaves');
  const tRes2 = wf(scene, 1, 'leaves', 0, 1);
  return (
    <>
      {/* L0: two bars, sevens plus a bit left over */}
      <Tag x={110} y={168} t={4} out={out0} size={56} color={PUR}>
        <Tex tex="3^n" size={64} color={PUR} />
      </Tag>
      <Tag x={110} y={298} t={4} out={out0} size={56} color={ORT}>
        <Tex tex="n^3" size={64} color={ORT} />
      </Tag>
      {rng(3).map((k) => (
        <Chunk key={k} x={330 + 158 * k} y={170} w={150} t={6 + 5 * k} out={out0} color={PUR} label="7" />
      ))}
      {rng(2).map((k) => (
        <Chunk key={k} x={330 + 158 * k} y={300} w={150} t={22 + 5 * k} out={out0} color={ORG} label="7" fg={INK} />
      ))}
      {piece(804, 170, 840, 470, '#a898ff', INK)}
      {piece(646, 300, 968, 470, '#fbbf24', INK)}
      <Tag x={960} y={590} t={wf(scene, 0, 'multiple')} out={out0} size={56} center>
        remainders add to a multiple of 7
      </Tag>
      {/* L1 */}
      <TxH x={200} y={140} t={wf(scene, 1, 'test')} tex="n=6" size={72} />
      <TxH x={200} y={270} t={wf(scene, 1, 'seven hundred')} tex="3^6=729=104\times7+1" size={64} />
      <Tag x={1000} y={284} t={tRes1} size={56} color={PUR}>
        → leaves 1
      </Tag>
      <TxH x={200} y={400} t={wf(scene, 1, 'two hundred')} tex="6^3=216=30\times7+6" size={64} />
      <Tag x={1000} y={414} t={tRes2} size={56} color={ORT}>
        → leaves 6
      </Tag>
      {/* L2 */}
      <TxH x={960} y={520} t={wf(scene, 2, 'one plus')} tex="1+6=7" size={110} center />
      <MkAt x={1262} y={540} ok t={wf(scene, 2, 'works')} size={80} />
      <TxH x={960} y={700} t={wf(scene, 2, 'works')} tex="729+216=945=135\times7" size={64} center />
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1250} size={48} texSize={56} c1T={0} c2T={0} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={190} w={1250} size={52} texSize={60} b="2" top="50" d="5" c1T={0} c2T={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: loop ----------
const SLoop: SceneComponent = ({ scene }) => {
  const six = sq(scene, 2, 'six four five one', 'remainder');
  const nodeT = [wf(scene, 1, 'three leaves', 1), wf(scene, 1, 'leaves two', 1), six[0], six[1], six[2], six[3]];
  const arrowT = [nodeT[1], nodeT[2], nodeT[3], nodeT[4], nodeT[5], wf(scene, 3, 'three again', 1)];
  return (
    <>
      <Wheel nodeT={nodeT} arrowT={arrowT} />
      <Card x={1125} y={140} w={330} border={PUR} size={56} t={wf(scene, 0, 'each side')} center>
        <Tex tex="3^n" size={64} color={PUR} />
      </Card>
      <Card x={1495} y={140} w={330} border={ORG} size={56} t={wf(scene, 0, 'each side')} out={wf(scene, 0, 'keep only')} center>
        <Tex tex="n^3" size={64} color={ORT} />
      </Card>
      <Work x={960} y={300} t={wf(scene, 1, 'nine leaves')} tex="9=7+2" res={2} />
      <Work x={960} y={388} t={nodeT[2]} tex="2\times3=6" res={6} />
      <Work x={960} y={476} t={nodeT[3]} tex="6\times3=18" res={4} />
      <Work x={960} y={564} t={nodeT[4]} tex="4\times3=12" res={5} />
      <Work x={960} y={652} t={nodeT[5]} tex="5\times3=15" res={1} />
      <Work x={960} y={740} t={arrowT[5]} tex="1\times3=3" res={3} />
      <Chip x={480} y={415} t={wf(scene, 3, 'six steps')} color={PUR} size={56} center>
        loop of 6
      </Chip>
    </>
  );
};

// ---------- solution 1: n^3 ----------
const CX = (i: number) => 240 + 240 * i;
const SCube: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill = [wf(scene, 2, 'one leaves one', 2), wf(scene, 2, 'which leaves one', 2), wf(scene, 2, 'seven leaves six', 2), wf(scene, 3, 'four leaves one', 2), wf(scene, 3, 'five leaves six', 2), wf(scene, 4, 'sixteen leaves six', 2), wf(scene, 4, 'cubed leaves zero', 2)];
  const tRep = wf(scene, 1, 'repeats every seven');
  return (
    <>
      {rng(7).map((i) => {
        const q = ease(f, 4 + i * 3, 10);
        const fq = ease(f, fill[i], 10);
        return (
          <div key={i} style={{ opacity: q }}>
            <div style={{ position: 'absolute', left: CX(i) - 100, top: 180, width: 200, height: 76, borderRadius: '18px 18px 0 0', background: ORG, color: INK, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i>n</i>&nbsp;= {i + 1}
            </div>
            <div style={{ position: 'absolute', left: CX(i) - 100, top: 256, width: 200, height: 130, boxSizing: 'border-box', borderRadius: '0 0 18px 18px', background: C.card, border: `5px ${fq > 0 ? 'solid' : 'dashed'} ${fq > 0 ? ORG : GREY}`, color: ORT, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ opacity: fq, transform: `scale(${0.7 + 0.3 * fq})` }}>{CUBE[i]}</span>
            </div>
          </div>
        );
      })}
      <Tag x={240} y={400} t={4} size={48} color={C.muted}>
        <Tex tex="n^3" size={56} color={ORT} /> leaves
      </Tag>
      {/* L0 */}
      <TxH x={300} y={540} t={wf(scene, 0, 'swap')} out={at(scene, 1, 0)} tex="9=7+2" size={72} />
      <Tag x={1000} y={546} t={wf(scene, 0, 'remainder')} out={at(scene, 1, 0)} size={60} color={ORT}>
        9 → use 2
      </Tag>
      {/* L1 */}
      <TxH x={160} y={484} t={wf(scene, 1, 'drop')} out={at(scene, 2, 0)} tex="9^3=729=\underbrace{7\times103}_{\text{a multiple of 7}}+2^3" size={72} />
      <Chip x={960} y={724} t={tRep} out={at(scene, 2, 0)} color={ORG} fg={INK} size={56} center>
        repeats every 7
      </Chip>
      {/* L2 */}
      <Work color={ORT} x={300} y={520} t={fill[0] - 10} out={at(scene, 3, 0)} tex="1^3=1" res={1} />
      <Work color={ORT} x={300} y={600} t={wf(scene, 2, 'eight')} out={at(scene, 3, 0)} tex="2^3=8=7+1" res={1} />
      <Work color={ORT} x={300} y={680} t={wf(scene, 2, 'twenty seven')} out={at(scene, 3, 0)} tex="27=3\times7+6" res={6} />
      {/* L3 */}
      <Work color={ORT} x={300} y={520} t={wf(scene, 3, 'sixty four')} out={at(scene, 4, 0)} tex="64=9\times7+1" res={1} size={58} />
      <Work color={ORT} x={300} y={600} t={wf(scene, 3, 'one hundred')} out={at(scene, 4, 0)} tex="125=17\times7+6" res={6} size={58} />
      {/* L4 */}
      <Work color={ORT} x={300} y={520} t={wf(scene, 4, 'two hundred')} tex="216=30\times7+6" res={6} size={58} />
      <Work color={ORT} x={300} y={600} t={wf(scene, 4, 'seven cubed')} tex="343=49\times7+0" res={0} size={58} />
    </>
  );
};

// ---------- solution 1: block ----------
const SBlock: SceneComponent = ({ scene }) => (
  <Strips t0={at(scene, 0, 0.05)} t1={wf(scene, 0, 'together', 0)} fullT={wf(scene, 1, 'forty two')} lineT={wf(scene, 1, 'forty two')} lcmT={wf(scene, 1, 'forty two')} blockT={wf(scene, 1, 'block')} y0={-60} />
);

// ---------- solution 1: list ----------
const SList: SceneComponent = ({ scene }) => {
  const sweep0 = wf(scene, 1, 'run');
  const sweep1 = wf(scene, 1, 'mark');
  const t6 = wf(scene, 2, 'six');
  const t9 = wf(scene, 2, 'nine');
  const t12 = wf(scene, 2, 'twelve');
  const t15 = wf(scene, 2, 'fifteen');
  const t24 = wf(scene, 2, 'twenty four');
  const t39 = wf(scene, 2, 'thirty nine');
  const ts = [t6, t9, t12, t15, t24, t39];
  const okT: Record<number, number> = { 6: t6, 9: t9, 12: t12, 15: t15, 24: t24, 39: t39 };
  const pairs = ['1+6', '6+1', '1+6', '6+1', '1+6', '6+1'];
  const n0 = wf(scene, 0, 'write');
  const n1 = wf(scene, 0, 'rows of seven');
  const h0 = wf(scene, 0, 'each column');
  const h1 = wf(scene, 0, 'remainder');
  return (
    <>
      <ListFig numT={(n) => n0 + ((n1 - n0) * (n - 1)) / 42} hdrT={(c) => h0 + ((h1 - h0) * c) / 7} remT={(n) => sweep0 + ((sweep1 - sweep0) * (n - 1)) / 42} okT={okT} />
      <H t={sweep0} out={at(scene, 2, 0)}>
        <div style={{ position: 'absolute', left: 1330, top: 190, width: 530, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '20px 28px', boxShadow: SHADOW, fontSize: 48, fontWeight: 800, lineHeight: 1.6 }}>
          <div><span style={{ fontWeight: 900 }}>12</span> = the number <i>n</i></div>
          <div style={{ color: PUR }}>● <Tex tex="3^n" size={56} color={PUR} /> leaves</div>
          <div style={{ color: ORT }}>▬ <Tex tex="n^3" size={56} color={ORT} /> (top)</div>
          <div style={{ color: OK, opacity: ease(useCurrentFrame(), wf(scene, 1, 'adds'), 10) }}>purple + orange = 7</div>
        </div>
      </H>
      {pairs.map((p, i) => (
        <TxH key={i} x={1330} y={200 + 82 * i} t={ts[i]} out={at(scene, 3, 0)} tex={`${MATCHES[i]}:\\ ${p}=7`} size={60} />
      ))}
      <Card x={1595} y={230} w={520} border={OK} size={52} t={wf(scene, 3, 'six matches')} center>
        6 matches
        <br />
        in one block
      </Card>
    </>
  );
};

// ---------- solution 1: leftovers ----------
const BAR = (n: number) => 200 + 15 * n;
const SLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o2 = at(scene, 2, 0);
  const b1 = wf(scene, 0, 'two full');
  const b2 = wf(scene, 0, 'blocks', 0, 1);
  const tOne = wf(scene, 2, 'like one', 1);
  const tSix = wf(scene, 2, 'like sixteen', 1);
  const sp = sq(scene, 3, 'six nine twelve fifteen', 'sixteen');
  const spotOk: Record<number, number> = { 6: sp[0], 9: sp[1], 12: sp[2], 15: sp[3] };
  const t16 = wf(scene, 4, 'sixteen');
  const blk = (x: number, w: number, label: string, t: number) => (
    <H t={t} out={o2}>
      <div style={{ position: 'absolute', left: x, top: 300, width: w, height: 96, boxSizing: 'border-box', borderRadius: 16, background: PUR, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{label}</div>
    </H>
  );
  const real: [number, number, number, number][] = [[6, 90, 1330, 365], [9, 93, 1610, 365], [12, 96, 1330, 440], [15, 99, 1610, 440]];
  return (
    <>
      <Tag x={200} y={222} t={0} out={o2} size={52}>
        1 to 100
      </Tag>
      <H t={0} out={o2}>
        <div style={{ position: 'absolute', left: BAR(0), top: 300, width: BAR(100) - BAR(0), height: 96, boxSizing: 'border-box', borderRadius: 16, border: `5px dashed ${GREY}`, background: C.card }} />
      </H>
      {blk(BAR(0), BAR(42) - BAR(0) - 6, '1–42', b1)}
      {blk(BAR(42), BAR(84) - BAR(42) - 6, '43–84', b2)}
      <TxH x={200} y={440} t={wf(scene, 0, 'eighty four')} out={o2} tex="2\times42=84" size={72} />
      <H t={wf(scene, 1, 'sixteen')} out={o2}>
        <div style={{ position: 'absolute', left: BAR(84), top: 300, width: BAR(100) - BAR(84), height: 96, boxSizing: 'border-box', borderRadius: 16, border: `5px dashed ${GREY}`, background: C.card }} />
      </H>
      <Tag x={BAR(92)} y={410} t={wf(scene, 1, 'sixteen')} out={o2} size={48} color={C.muted} center>
        85 to 100: 16 numbers
      </Tag>
      <TxH x={200} y={550} t={wf(scene, 1, 'two times')} out={o2} tex={f >= wf(scene, 1, 'twelve') ? '2\\times6=12' : '2\\times6'} size={72} />
      <TxH x={200} y={650} t={wf(scene, 1, 'left over')} out={o2} tex="12+{?}" size={72} />
      {/* L2: the block of 42 spots */}
      <SpotFig numT={(k) => o2 + 4 + k * 0.5} dim={(k) => k > 16} dimT={tSix} hot={{ 1: tOne, 16: tSix }} ok={spotOk} />
      <TxH x={1330} y={190} t={wf(scene, 2, 'eighty five')} tex="85\to1" size={64} />
      <TxH x={1330} y={275} t={wf(scene, 2, 'one hundred')} tex="100\to16" size={64} />
      {real.map(([k, r, x, y], i) => (
        <TxH key={k} x={x} y={y} t={sp[i]} tex={`${r}\\to${k}`} size={52} />
      ))}
      <TxH x={1330} y={530} t={wf(scene, 3, 'four more')} tex={f >= t16 ? '12+4=16' : '12+4={?}'} size={72} />
      <BadgeC x={1590} y={740} start={t16} value="16" label="answer D" chimeAt={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: partners ----------
const Chp: React.FC<{ x: number; y: number; t: number; out?: number; v: number; color: string; cross?: boolean }> = ({ x, y, t, out, v, color, cross }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x - 70, top: y, width: 140, height: 90, boxSizing: 'border-box', borderRadius: 18, background: color === ORG ? ORG : C.card, border: `7px solid ${color}`, color: INK, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
    {cross && <div style={{ position: 'absolute', left: x + 40, top: y - 24 }}><Mk ok={false} size={56} /></div>}
  </H>
);
const SPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out3 = at(scene, 3, 0);
  const tRow = at(scene, 0, 0.05);
  const tCol = wf(scene, 0, 'only');
  const pc = ease(f, tCol, 22);
  const tx: Record<number, number> = { 1: 640, 6: 960, 0: 1280 };
  const seen: Record<number, boolean> = {};
  const t1 = wf(scene, 1, 'one needs');
  const t6 = wf(scene, 1, 'six needs');
  const tZ = wf(scene, 2, 'another zero', 1);
  const tNever = wf(scene, 2, 'never');
  const nodeT = rng(6).map((k) => at(scene, 3, 0.02) + 4 * k);
  const tSix1 = wf(scene, 3, 'six and one');
  return (
    <>
      <Tag x={960} y={176} t={tRow} out={out3} size={52} color={ORT} center>
        <Tex tex="n^3" size={60} color={ORT} /> leaves
      </Tag>
      <H t={tRow} out={out3}>
        {CUBE.map((v, c) => {
          const first = !seen[v];
          seen[v] = true;
          const x = bx(c) + (tx[v] - bx(c)) * pc;
          const op = first ? 1 : 1 - ease(f, tCol + 8, 12);
          const q = ease(f, tRow + c * 3, 8);
          return op <= 0 ? null : (
            <div key={c} style={{ position: 'absolute', left: x - 55, top: 255, width: 110, height: 90, boxSizing: 'border-box', borderRadius: 18, background: ORG, color: INK, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op * q }}>{v}</div>
          );
        })}
      </H>
      <Tag x={100} y={430} t={t1} out={out3} size={48} color={PUR}>
        <Tex tex="3^n" size={56} color={PUR} /> needs
      </Tag>
      <Chp x={640} y={420} t={t1} out={out3} v={6} color={PUR} />
      <Chp x={960} y={420} t={t6} out={out3} v={1} color={PUR} />
      <TxH x={640} y={540} t={t1 + 22} out={out3} tex="1+6=7" size={56} center />
      <TxH x={960} y={540} t={t6 + 22} out={out3} tex="6+1=7" size={56} center />
      <Chp x={1280} y={420} t={tZ} out={out3} v={0} color={PUR} cross />
      <TxH x={1280} y={540} t={tZ} out={out3} tex="0+0" size={56} center />
      <H t={tNever} out={out3}>
        {rng(6).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 960 + (k - 2.5) * 125 - 50, top: 690, width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', border: `8px solid ${PUR}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>{LOOP[k]}</div>
        ))}
      </H>
      <Tag x={1370} y={708} t={tNever} out={out3} size={56} color={RED}>
        no 0 here
      </Tag>
      {/* L3: the wheel, steps 3 and 6 stay lit */}
      <Wheel nodeT={nodeT} arrowT={nodeT} dimT={{ 0: tSix1, 1: tSix1, 3: tSix1, 4: tSix1 }} />
      <TxH x={1000} y={380} t={wf(scene, 3, 'multiple')} tex="n=3,6,9,12,\ldots" size={84} />
      <Tag x={1000} y={540} t={wf(scene, 3, 'multiple')} size={64} color={PUR}>
        a multiple of 3
      </Tag>
    </>
  );
};

// ---------- solution 2: count ----------
const C2: Lay = { hy: 170, oy: 260, ry: (r) => 380 + 160 * r, ch: 130 };
const ROWS2 = [[15, 9, 3, 39, 33, 27, 21], [36, 30, 24, 18, 12, 6, 42]];
const SCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o4 = at(scene, 4, 0);
  const g0 = wf(scene, 0, 'put');
  const g1 = wf(scene, 0, 'table') + 10;
  const rowT = sq(scene, 0, 'three six', 'rows');
  const c0 = wf(scene, 0, 'columns');
  const n0 = wf(scene, 1, 'run');
  const n1 = wf(scene, 1, 'never');
  const idx = (n: number) => (n % 6 === 3 ? (n - 3) / 6 : 7 + (n - 6) / 6);
  const g3 = sq(scene, 2, 'one two four', 'columns');
  const g6 = sq(scene, 3, 'three five six', 'columns');
  const green: Record<number, number> = { 15: g3[0], 9: g3[1], 39: g3[2], 24: g6[0], 12: g6[1], 6: g6[2] };
  const bT = wf(scene, 4, 'three full');
  const t126 = wf(scene, 4, 'hundred');
  const t16 = wf(scene, 5, 'sixteen');
  const X = (n: number) => 200 + 12 * n;
  return (
    <>
      <H t={-30} out={o4}>
        <Grid2
          lay={C2}
          cols={COLREM}
          hdr={CUBE}
          steps={[[3, 6], [6, 1]]}
          cell={(r, c) => ROWS2[r][c]}
          boxT={(r, c) => g0 + ((g1 - g0) * (r * 7 + c)) / 14}
          rowT={(r) => rowT[r] - 6}
          colT={(c) => c0 + c * 6}
          orgT={(c) => at(scene, 2, 0.02) + c * 5}
          numT={(n) => n0 + ((n1 - n0) * idx(n)) / 14}
          green={green}
        />
      </H>
      <H t={wf(scene, 1, 'gaps')} out={o4}>
        <div style={{ position: 'absolute', left: 1330, top: 190, fontSize: 48, fontWeight: 900, lineHeight: 1.3 }}>
          gaps: 6, 12, …, 36
          <br />
          never a multiple of 7
        </div>
      </H>
      {/* L4: three blocks of 42 */}
      {rng(3).map((k) => (
        <H key={k} t={bT + 10 * k}>
          <div style={{ position: 'absolute', left: X(42 * k), top: 300, width: 498, height: 76, boxSizing: 'border-box', borderRadius: 14, background: PUR, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>42</div>
        </H>
      ))}
      <TxH x={140} y={440} t={wf(scene, 4, 'six per')} tex="3+3=6" size={72} />
      <TxH x={140} y={530} t={t126} tex="3\times42=126" size={72} />
      <TxH x={140} y={620} t={wf(scene, 4, 'eighteen')} tex="3\times6=18" size={72} />
      <H t={wf(scene, 4, 'reach')}>
        <div style={{ position: 'absolute', left: X(100) - 3, top: 270, width: 6, height: 150, background: RED, borderRadius: 3 }} />
        <div style={{ position: 'absolute', left: X(100) - 90, top: 424, width: 180, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.15, color: RED }}>100</div>
      </H>
      <Tag x={X(126)} y={424} t={t126} size={48} center>
        126
      </Tag>
      {/* L5 */}
      {[108, 123].map((n) => {
        const t = wf(scene, 5, n === 108 ? 'eight' : 'twenty three');
        return (
          <div key={n}>
            <Tag x={X(n)} y={214} t={t} size={48} color={RED} center>
              {n}
            </Tag>
            <MkAt x={X(n) - 27} y={150} ok={false} t={t} size={54} />
            <TxH x={690} y={n === 108 ? 530 : 620} t={t} tex={`84+${n - 84}=${n}`} size={60} />
          </div>
        );
      })}
      <TxH x={140} y={720} t={wf(scene, 5, 'eighteen')} tex={f >= t16 ? '18-2=16' : '18-2'} size={72} />
      <Chime at={lineEnd(scene, 5)} volume={0.2} />
      <Card x={1190} y={520} w={600} border={PUR} size={52} t={wf(scene, 6, 'pick')}>
        Few remainders?
        <br />
        Hunt for partners.
      </Card>
    </>
  );
};

// ---------- traps ----------
const TBar: React.FC<{ x: number; y: number; t: number; out?: number; w?: number; label?: string; color?: string; dashed?: boolean }> = ({ x, y, t, out, w = 624, label = '42', color = PUR, dashed }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 76, boxSizing: 'border-box', borderRadius: 14, background: dashed ? 'rgba(239,67,67,0.1)' : color, border: dashed ? `5px dashed ${RED}` : undefined, color: dashed ? RED : '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{label}</div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const badT = { 0: s(1, 0.05), 1: s(3, 0.05), 2: s(4, 0.05), 4: lineEnd(scene, 4) };
  const tFlash = wf(scene, 0, 'last');
  const fl = pulse(f, tFlash, 30);
  const t99 = wf(scene, 3, 'ninety nine');
  const e0 = wf(scene, 4, 'three full');
  const X = (n: number) => 200 + 12 * n;
  const SX2 = (n: number) => 200 + 36 * n;
  const L = [90, 93, 96, 99];
  return (
    <>
      <ChoiceRow x={470} y={130} size={52} okT={{ 3: -30 }} badT={badT} />
      {/* L0 A */}
      <TBar x={200} y={320} t={wf(scene, 0, 'only')} out={s(1, 0)} />
      <TBar x={830} y={320} t={wf(scene, 0, 'full')} out={s(1, 0)} />
      <H t={tFlash} out={s(1, 0)}>
        <div style={{ position: 'absolute', left: 1460, top: 320, width: 240, height: 76, boxSizing: 'border-box', borderRadius: 14, border: `5px dashed ${RED}`, background: `rgba(239,67,67,${0.1 + 0.4 * fl})`, color: RED, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>16</div>
        <div style={{ position: 'absolute', left: 1380, top: 410, width: 400, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }}>16 left over</div>
      </H>
      <TxH x={200} y={480} t={wf(scene, 0, 'counts')} out={s(1, 0)} tex="2\times6=12" size={72} />
      {/* L1 B */}
      <TxH x={960} y={360} t={wf(scene, 1, 'fourteen')} out={s(2, 0)} tex="\text{6 out of every 42}" size={80} center />
      {/* L2 B */}
      <TxH x={960} y={262} t={wf(scene, 2, 'one hundred')} out={s(3, 0)} tex={`100\\times\\dfrac{6}{42}${f >= wf(scene, 2, 'fourteen') ? '=14.28\\ldots' : ''}`} size={64} center />
      <H t={wf(scene, 2, 'matches')} out={s(3, 0)}>
        <div style={{ position: 'absolute', left: SX2(0), top: 440, width: SX2(16.7) - SX2(0), height: 160, background: 'rgba(239,67,67,0.07)', borderRadius: 16, borderRight: `4px dashed ${RED}` }} />
        <div style={{ position: 'absolute', left: SX2(1), top: 516, width: SX2(42) - SX2(1), height: 8, background: C.line, borderRadius: 4 }} />
        {MATCHES.map((m) => (
          <div key={m} style={{ position: 'absolute', left: SX2(m) - 42, top: 480, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${OK}`, background: 'rgba(33,196,93,0.2)', color: INK, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{m}</div>
        ))}
        <div style={{ position: 'absolute', left: SX2(1) - 30, top: 590, width: 60, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>1</div>
        <div style={{ position: 'absolute', left: SX2(42) - 40, top: 590, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>42</div>
        <div style={{ position: 'absolute', left: SX2(8) - 130, top: 590, width: 260, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }}>first 16</div>
      </H>
      <Tag x={960} y={680} t={wf(scene, 2, 'evenly')} out={s(3, 0)} size={52} color={RED} center>
        bunched near the start
      </Tag>
      {/* L3 C */}
      <Tag x={960} y={270} t={s(3, 0.05)} out={s(4, 0)} size={48} color={C.muted} center>
        matches in the last 16 numbers
      </Tag>
      {L.map((m, i) => (
        <H key={m} t={s(3, 0.05) + 6 * i} out={s(4, 0)}>
          <div style={{ position: 'absolute', left: 660 + 200 * i - 80, top: 350, width: 160, height: 96, boxSizing: 'border-box', borderRadius: 16, border: `${m === 99 && f >= t99 ? '6px dashed ' + RED : '6px solid ' + OK}`, background: m === 99 && f >= t99 ? 'rgba(239,67,67,0.12)' : 'rgba(33,196,93,0.2)', color: m === 99 && f >= t99 ? RED : INK, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{m}</div>
        </H>
      ))}
      <TxH x={960} y={520} t={wf(scene, 3, 'one match')} out={s(4, 0)} tex="16-1=15" size={80} center />
      {/* L4 E */}
      {rng(3).map((k) => (
        <TBar key={k} x={X(42 * k)} y={320} t={e0 + 10 * k} w={498} dashed={k === 2} />
      ))}
      <H t={wf(scene, 4, 'run')}>
        <div style={{ position: 'absolute', left: X(100) - 3, top: 290, width: 6, height: 150, background: RED, borderRadius: 3 }} />
        <div style={{ position: 'absolute', left: X(100) - 90, top: 444, width: 180, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.15, color: RED }}>100</div>
      </H>
      <Tag x={X(126)} y={444} t={wf(scene, 4, 'twenty six')} size={48} center>
        126
      </Tag>
      <TxH x={960} y={540} t={wf(scene, 4, 'eighteen')} tex="3\times6=18" size={80} center />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <H t={0}>
    <QCard x={160} y={200} w={1600} size={58} texSize={66} b="2" top="50" d="5" ulT={wf(scene, 0, 'fifty')} boxT={wf(scene, 0, 'five')} c1T={wf(scene, 1, 'two to the n')} c2T={wf(scene, 1, 'n cubed')} />
  </H>
);

// ---------- variant solution: 4 x 5 table ----------
const CV: Lay = { hy: 170, oy: 255, ry: (r) => 375 + 112 * r, ch: 100 };
const VROWS = [[1, 17, 13, 9, 5], [6, 2, 18, 14, 10], [11, 7, 3, 19, 15], [16, 12, 8, 4, 20]];
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o3 = at(scene, 3, 0);
  const o4 = at(scene, 4, 0);
  const rows = sq(scene, 0, 'two four three one', 'steps');
  const heads = sq(scene, 1, 'one three two four zero', 'steps');
  const f4 = wf(scene, 2, 'least');
  const f5 = wf(scene, 2, 'twenty') + 10;
  const gs = sq(scene, 3, 'three four six seventeen', 'block');
  const tUp = wf(scene, 5, 'up to');
  const tAg = wf(scene, 5, 'again');
  const t11 = wf(scene, 5, 'eleven');
  const sums = ['3+2=5', '1+4=5', '4+1=5', '2+3=5'];
  const sumN = [3, 4, 6, 17];
  const CUBES: [string, number][] = [['2^3=8', 3], ['3^3=27', 2], ['4^3=64', 4], ['5^3=125', 0]];
  return (
    <>
      <Grid2
        lay={CV}
        cols={[1, 2, 3, 4, 0]}
        hdr={[1, 3, 2, 4, 0]}
        steps={[[1, 2], [2, 4], [3, 3], [4, 1]]}
        cell={(r, c) => VROWS[r][c]}
        boxT={(_r, c) => 6 + c * 3}
        colT={(c) => 6 + c * 3}
        rowT={(r) => rows[r] - 6}
        orgT={(c) => heads[c]}
        numT={(n) => f4 + ((f5 - f4) * (n - 1)) / 20}
        green={{ 3: gs[0], 4: gs[1], 6: gs[2], 17: gs[3] }}
        red={{ 17: tAg }}
        dimBig={[10, tUp]}
      />
      {CUBES.map(([tex, res], i) => (
        <Work key={tex} x={1050} y={190 + 78 * i} t={heads[i + 1]} out={o3} tex={tex} res={res} size={56} color={ORT} />
      ))}
      <TxH x={1050} y={580} t={f4} out={o4} tex="\text{lcm}(4,5)=20" size={64} />
      {sums.map((tex, i) => (
        <TxH key={tex} x={1050} y={190 + 78 * i} t={gs[i]} out={o4} tex={`n=${sumN[i]}:\\ ${tex}`} size={56} />
      ))}
      <TxH x={1050} y={190} t={wf(scene, 4, 'two blocks')} tex="2\times20=40" size={60} />
      <TxH x={1050} y={270} t={wf(scene, 4, 'eight')} tex="2\times4=8" size={60} />
      <TxH x={1050} y={350} t={wf(scene, 4, 'ten')} tex="50-40=10" size={60} />
      <TxH x={1050} y={480} t={wf(scene, 5, 'eight plus')} tex={f >= t11 ? '8+3=11' : '8+3'} size={80} />
      <BadgeC x={1450} y={715} start={t11} value="11" label="answer" chimeAt={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Strips t0={-30} t1={-29} y0={20} lineT={-30} lcmT={-30} blockT={-30} />
    <TxH x={960} y={100} t={wf(scene, 1, 'multiply')} out={at(scene, 2, 0)} tex="2\times6+4=16" size={76} center />
    <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  's1-loop': SLoop,
  's1-cube': SCube,
  's1-block': SBlock,
  's1-list': SList,
  's1-left': SLeft,
  's2-pairs': SPairs,
  's2-count': SCount,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 3^n plus n^3 into a "÷ 7" pill, a dashed "?" box. No answer, no choices.
export const Thumb: React.FC = () => {
  const card = (cx: number, tex: string, col: string, bd: string) => (
    <div style={{ position: 'absolute', left: cx - 120, top: 0, width: 240, height: 170, boxSizing: 'border-box', background: C.card, border: `9px solid ${bd}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>
      <Tex tex={tex} size={96} color={col} />
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Swap and', <span key="a" style={{ color: RED }}>Add</span>]}>
      <div style={{ position: 'relative', width: 620, height: 580 }}>
        {card(120, '3^n', PUR, PUR)}
        {card(500, 'n^3', ORT, ORG)}
        <div style={{ position: 'absolute', left: 250, top: 10, width: 120, textAlign: 'center', fontSize: 130, fontWeight: 900, color: INK, lineHeight: 1 }}>+</div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={620} height={580}>
          <line x1={310} y1={186} x2={310} y2={216} stroke={OK} strokeWidth={10} strokeLinecap="round" />
          <line x1={310} y1={310} x2={310} y2={372} stroke={OK} strokeWidth={10} strokeLinecap="round" />
          <polygon points="310,398 288,362 332,362" fill={OK} />
        </svg>
        <div style={{ position: 'absolute', left: 310 - 110, top: 222, width: 220, height: 82, borderRadius: 999, background: OK, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 26px rgba(33,196,93,0.4)' }}>÷ 7</div>
        <div style={{ position: 'absolute', left: 310 - 100, top: 405, width: 200, height: 170, boxSizing: 'border-box', border: `9px dashed ${OK}`, borderRadius: 30, background: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: OK }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
