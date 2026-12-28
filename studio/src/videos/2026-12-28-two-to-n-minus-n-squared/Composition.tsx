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

export const SLUG = '2026-12-28-two-to-n-minus-n-squared';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // 2^n (loop of 3)
const ORG = '#f59e0b'; // n^2 (repeats every 7), fills with dark text
const ORT = '#d97706'; // orange as text on white
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GREY = '#b5bac6';
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

const LOOP = [2, 4, 1]; // 2^n leaves at step 1, 2, 3
const SQ = [1, 4, 2, 2, 4, 1, 0]; // n^2 leaves for n leaving 1..6, 0
const COLREM = [1, 2, 3, 4, 5, 6, 0];
const CUBE = [1, 1, 6, 1, 6, 6, 0]; // n^3 leaves, variant
const MATCHES = [2, 4, 5, 6, 10, 15]; // one block of 21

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
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; ulT?: number; c1T?: number; c2T?: number; boxT?: number; cube?: boolean; top?: string }> = ({ x, y, w, size = 56, texSize = 64, ulT = -30, c1T = -30, c2T = -30, boxT = -30, cube, top = '200' }) => {
  const f = useCurrentFrame();
  const a = ease(f, c1T, 14) > 0.5;
  const b = ease(f, c2T, 14) > 0.5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${PUR}`, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.65, boxShadow: SHADOW }}>
      How many positive integers{' '}
      <Mark on={ulT}>
        <Tex tex={`n\\le ${top}`} size={texSize} />
      </Mark>{' '}
      make{' '}
      <span style={{ whiteSpace: 'nowrap' }}>
        <Tex tex="2^n" size={texSize} color={a ? PUR : INK} /> <Tex tex="-" size={texSize} /> <Tex tex={cube ? 'n^3' : 'n^2'} size={texSize} color={b ? ORT : INK} />
      </span>{' '}
      <BoxOut t={boxT}>divisible by <Tex tex="7" size={texSize} /></BoxOut>?
    </div>
  );
};
const CH = ['54', '57', '59', '60', '63'];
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

// ---------- figure A: the loop wheel (2^n, 3 nodes) ----------
const WC = [480, 488];
const WR = 240;
const NR = 56;
const wp = (k: number): [number, number] => [WC[0] + WR * Math.sin((2 * Math.PI * k) / 3), WC[1] - WR * Math.cos((2 * Math.PI * k) / 3)];
const Wheel: React.FC<{ nodeT: number[]; arrowT: number[] }> = ({ nodeT, arrowT }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Layer>
        {rng(3).map((k) => {
          const q = ease(f, arrowT[k], 12);
          if (q <= 0) return null;
          const a = wp(k);
          const b = wp((k + 1) % 3);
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
                ×2
              </text>
            </g>
          );
        })}
      </Layer>
      {rng(3).map((k) => {
        const [x, y] = wp(k);
        const q = Math.max(0, pop(f, nodeT[k]));
        if (f < nodeT[k]) return null;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x - NR, top: y - NR, width: NR * 2, height: NR * 2, borderRadius: '50%', boxSizing: 'border-box', background: C.card, border: `8px solid ${PUR}`, color: INK, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${q})`, boxShadow: SHADOW }}>
              {LOOP[k]}
            </div>
            <div style={{ position: 'absolute', left: x - 100, top: k === 0 ? y - NR - 64 : y + NR + 12, width: 200, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, nodeT[k], 10) }}>step {k + 1}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- figure B: 1..21 in 3 rows of 7 ----------
const bx = (c: number) => 330 + 145 * c;
const by = (r: number) => 320 + 130 * r;
const ListFig: React.FC<{ numT: (n: number) => number; hdrT: (c: number) => number; remT: (n: number) => number; okT: Record<number, number> }> = ({ numT, hdrT, remT, okT }) => {
  const f = useCurrentFrame();
  return (
    <>
      <H t={hdrT(0)}>
        <div style={{ position: 'absolute', left: 30, top: 124, width: 225, textAlign: 'right', fontSize: 48, fontWeight: 900, color: ORT, lineHeight: 1.05 }}>
          <Tex tex="n^2" size={56} color={ORT} />
          <br />
          leaves
        </div>
      </H>
      {rng(7).map((c) => {
        const q = ease(f, hdrT(c), 10);
        return q <= 0 ? null : (
          <div key={c} style={{ position: 'absolute', left: bx(c) - 62, top: 160, width: 124, height: 70, borderRadius: 18, background: ORG, color: INK, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, transform: `scale(${0.8 + 0.2 * q})` }}>
            {SQ[c]}
          </div>
        );
      })}
      {rng(21).map((i) => {
        const n = i + 1;
        const c = i % 7;
        const r = Math.floor(i / 7);
        const nq = ease(f, numT(n), 8);
        if (nq <= 0) return null;
        const rq = ease(f, remT(n), 8);
        const ok = okT[n] !== undefined && f >= okT[n];
        return (
          <div key={n} style={{ position: 'absolute', left: bx(c) - 67, top: by(r) - 55, width: 135, height: 110, boxSizing: 'border-box', borderRadius: 16, background: ok ? 'rgba(33,196,93,0.2)' : C.card, border: `${ok ? 6 : 3}px solid ${ok ? OK : C.line}`, opacity: nq, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px', fontSize: 48, fontWeight: 800 }}>
            <span style={{ color: INK }}>{n}</span>
            <span style={{ color: PUR, fontWeight: 900, opacity: rq }}>{LOOP[(n - 1) % 3]}</span>
            {ok && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok size={40} /></div>}
          </div>
        );
      })}
    </>
  );
};
/** The 21 spots of a block: spot number, optional real number under it, ticks, dimming, a "hot" frame. */
const SpotFig: React.FC<{ numT: (k: number) => number; ok?: Record<number, number>; sub?: Record<number, [string, number]>; dim?: (k: number) => boolean; dimT?: number; hot?: Record<number, number> }> = ({ numT, ok = {}, sub = {}, dim = () => false, dimT = 1e6, hot = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rng(21).map((i) => {
        const k = i + 1;
        const c = i % 7;
        const r = Math.floor(i / 7);
        const nq = ease(f, numT(k), 8);
        if (nq <= 0) return null;
        const good = ok[k] !== undefined && f >= ok[k];
        const lit = hot[k] !== undefined && f >= hot[k];
        const dm = dim(k) ? 1 - 0.65 * ease(f, dimT, 10) : 1;
        const sb = sub[k];
        return (
          <div key={k} style={{ position: 'absolute', left: bx(c) - 67, top: by(r) - 55, width: 135, height: 110, boxSizing: 'border-box', borderRadius: 16, background: good ? 'rgba(33,196,93,0.2)' : C.card, border: `${good || lit ? 6 : 3}px solid ${good ? OK : lit ? PUR : C.line}`, opacity: nq * dm, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.02, fontSize: 48, fontWeight: 800 }}>
            {sb ? (
              <>
                <span style={{ position: 'absolute', top: 28 - 24 * ease(f, sb[1], 8), lineHeight: 1, color: INK }}>{k}</span>
                <span style={{ position: 'absolute', bottom: 4, lineHeight: 1, color: C.muted, opacity: ease(f, sb[1], 8) }}>{sb[0]}</span>
              </>
            ) : (
              <span style={{ color: INK }}>{k}</span>
            )}
            {good && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok size={40} /></div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- figure C: 3 x 7 table ----------
const nAt = (r: number, c: number) => {
  for (let n = 1; n <= 21; n++) if (n % 3 === (r + 1) % 3 && n % 7 === COLREM[c]) return n;
  return 0;
};
type GP = {
  hdr?: number[];
  hdrTex?: string;
  boxT?: (r: number, c: number) => number;
  rowT?: (r: number) => number;
  colT?: (c: number) => number;
  orgT?: (c: number) => number;
  numT?: (n: number) => number;
  numDim?: number;
  green?: Record<number, number>; // by n
  red?: Record<number, number>; // by n
  twin?: Record<number, number>; // by column
  grey?: Record<number, number>; // by row
  pulseRow?: Record<number, number>;
  dimBig?: [number, number]; // n above this fades at t
  token?: [number, number, number]; // r, c, t
};
const GridFig: React.FC<GP> = ({ hdr = SQ, hdrTex = 'n^2', boxT = () => -30, rowT = () => -30, colT = () => -30, orgT = () => 1e6, numT = () => 1e6, numDim = 1e6, green = {}, red = {}, twin = {}, grey = {}, pulseRow = {}, dimBig, token }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.7 * ease(f, numDim, 12);
  return (
    <>
      <H t={colT(0)}>
        <div style={{ position: 'absolute', left: 40, top: 114, width: 215, textAlign: 'right', fontSize: 48, fontWeight: 800, color: INK, whiteSpace: 'nowrap' }}>
          <i>n</i> leaves
        </div>
      </H>
      {rng(7).map((c) => {
        const q = ease(f, colT(c), 10);
        const oq = ease(f, orgT(c), 10);
        const tw = twin[c] !== undefined ? pulse(f, twin[c], 30) : 0;
        return (
          <div key={c}>
            {q > 0 && <div style={{ position: 'absolute', left: bx(c) - 60, top: 112, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: INK, opacity: q }}>{COLREM[c]}</div>}
            {oq > 0 && (
              <div style={{ position: 'absolute', left: bx(c) - 50, top: 176, width: 100, height: 66, borderRadius: 16, background: ORG, color: INK, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: oq, transform: `scale(${(0.8 + 0.2 * oq) * (1 + 0.2 * tw)})`, boxShadow: tw > 0 ? `0 0 ${30 * tw}px ${ORG}` : undefined }}>
                {hdr[c]}
              </div>
            )}
          </div>
        );
      })}
      <H t={orgT(0)}>
        <div style={{ position: 'absolute', left: 44, top: 172, width: 225, textAlign: 'right', fontSize: 48, fontWeight: 800, color: ORT, whiteSpace: 'nowrap' }}>
          <Tex tex={hdrTex} size={56} color={ORT} /> leaves
        </div>
      </H>
      {rng(3).map((r) => {
        const q = ease(f, rowT(r), 10);
        const tw = pulse(f, pulseRow[r] ?? 1e6, 30);
        const gr = grey[r] !== undefined && f >= grey[r];
        return q <= 0 ? null : (
          <div key={r} style={{ position: 'absolute', left: 32, top: by(r) - 56, width: 215, textAlign: 'right', fontSize: 48, fontWeight: 900, color: gr ? GREY : PUR, lineHeight: 1.1, opacity: q, transform: `scale(${1 + 0.12 * tw})`, transformOrigin: 'right center', whiteSpace: 'nowrap' }}>
            step {r + 1}
            <br />→ {LOOP[r]}
          </div>
        );
      })}
      {rng(3).flatMap((r) =>
        rng(7).map((c) => {
          const bq = ease(f, boxT(r, c), 8);
          if (bq <= 0) return null;
          const n = nAt(r, c);
          const nq = ease(f, numT(n), 8);
          const isGreen = green[n] !== undefined && f >= green[n];
          const isRed = red[n] !== undefined && f >= red[n];
          const gr = grey[r] !== undefined && f >= grey[r];
          const tok = token && token[0] === r && token[1] === c && f >= token[2];
          const numShow = Math.max(nq, tok ? ease(f, token![2] + 10, 8) : 0);
          const big = dimBig ? 1 - 0.65 * (n > dimBig[0] ? ease(f, dimBig[1], 10) : 0) : 1;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: bx(c) - 70, top: by(r) - 55, width: 140, height: 110, boxSizing: 'border-box', borderRadius: 16, background: isRed ? 'rgba(239,67,67,0.14)' : isGreen ? 'rgba(33,196,93,0.22)' : gr ? '#e8eaf0' : C.card, border: `${isGreen || isRed || tok ? 6 : 3}px solid ${isRed ? RED : isGreen ? OK : tok ? PUR : C.line}`, opacity: bq * big, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, color: INK }}>
              <span style={{ opacity: numShow * (isGreen || isRed ? 1 : dim * (gr ? 0.6 : 1)) }}>{n}</span>
              {isGreen && !isRed && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok size={40} /></div>}
              {isRed && <div style={{ position: 'absolute', right: -14, top: -22 }}><Mk ok={false} size={40} /></div>}
            </div>
          );
        }),
      )}
    </>
  );
};

// ---------- strips (3 vs 7 up to 21) ----------
const SX = (n: number) => 200 + 72 * n;
const Strips: React.FC<{ t0: number; t1: number; fullT?: number; lineT?: number; lcmT?: number; blockT?: number; y0?: number }> = ({ t0, t1, fullT = -30, lineT = 1e6, lcmT = 1e6, blockT = 1e6, y0 = 0 }) => {
  const f = useCurrentFrame();
  const L = 1440 * ease(f, t0, Math.max(1, t1 - t0)) + 72 * ease(f, fullT, 14);
  return (
    <>
      <Tag x={200} y={186 + y0} t={t0 - 10} size={48} color={PUR}>
        <Tex tex="2^n" size={56} color={PUR} /> starts over every 3
      </Tag>
      <Tag x={200} y={350 + y0} t={t0 - 10} size={48} color={ORT}>
        <Tex tex="n^2" size={56} color={ORT} /> starts over every 7
      </Tag>
      {rng(7).map((k) => {
        const w = Math.min(216, Math.max(0, L - 216 * k));
        return w <= 0 ? null : <div key={k} style={{ position: 'absolute', left: 200 + 216 * k, top: 270 + y0, width: Math.max(0, w - 5), height: 70, borderRadius: 14, background: PUR }} />;
      })}
      {rng(3).map((k) => {
        const w = Math.min(504, Math.max(0, L - 504 * k));
        return w <= 0 ? null : <div key={k} style={{ position: 'absolute', left: 200 + 504 * k, top: 430 + y0, width: Math.max(0, w - 5), height: 70, borderRadius: 14, background: ORG }} />;
      })}
      <H t={t0 - 10}>
        <div style={{ position: 'absolute', left: 140, top: 525 + y0, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>0</div>
      </H>
      <H t={lineT}>
        <div style={{ position: 'absolute', left: SX(21) - 3, top: 240 + y0, width: 6, height: 290, background: INK, borderRadius: 3 }} />
        <div style={{ position: 'absolute', left: SX(21) - 60, top: 525 + y0, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: INK }}>21</div>
      </H>
      <H t={blockT}>
        <div style={{ position: 'absolute', left: 200, top: 596 + y0, width: 1512, height: 8, background: OK, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 200, top: 616 + y0, width: 1512, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK }}>one block</div>
      </H>
      <TxH x={SX(10.5)} y={700 + y0} t={lcmT} tex="\text{lcm}(3,7)=21" size={70} center />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSub = wf(scene, 1, 'subtract');
  const t7 = wf(scene, 1, 'seven');
  return (
    <>
      {[560, 1360].map((cx, i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 260, top: 190, width: 520, height: 240, boxSizing: 'border-box', background: C.card, border: `8px solid ${i ? ORG : PUR}`, borderRadius: 32, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={i ? '5^2' : '2^5'} size={150} color={i ? ORT : PUR} />
        </div>
      ))}
      <Tag x={560} y={448} t={wf(scene, 0, 'thirty two')} size={100} center>
        = 32
      </Tag>
      <Tag x={1360} y={448} t={wf(scene, 0, 'twenty five')} size={100} center>
        = 25
      </Tag>
      <Tag x={960} y={236} t={tSub} size={140} color={INK} center>
        −
      </Tag>
      <TxH x={960} y={620} t={tSub} tex={f >= t7 ? '32-25=7' : '32-25'} size={110} center />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <H t={0}>
      <QCard x={110} y={140} w={1700} ulT={wf(scene, 0, 'two hundred')} c1T={wf(scene, 1, 'two to the n')} c2T={wf(scene, 1, 'n squared')} boxT={wf(scene, 1, 'divisible')} />
    </H>
    <ChoiceRow x={461} y={560} size={64} start={(i) => 6 + i * 3} readT={(i) => [wf(scene, 2, 'fifty four'), wf(scene, 2, 'fifty seven'), wf(scene, 2, 'fifty nine'), wf(scene, 2, 'sixty'), wf(scene, 2, 'sixty three')][i] - 6} />
  </>
);

// ---------- asked ----------
const PowBig: React.FC<{ b: string; e: string; color: string; ring: 'b' | 'e'; ringT: number }> = ({ b, e, color, ring, ringT }) => {
  const f = useCurrentFrame();
  const q = ease(f, ringT, 14);
  const rs = (on: boolean): React.CSSProperties => ({ border: `${on ? 7 * q : 0}px solid ${RED}`, borderRadius: '50%', boxSizing: 'content-box', padding: on ? '0 14px' : 0 });
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', fontWeight: 900, color, lineHeight: 1 }}>
      <span style={{ fontSize: 170, fontStyle: b === 'n' ? 'italic' : 'normal', ...rs(ring === 'b') }}>{b}</span>
      <span style={{ fontSize: 100, fontStyle: e === 'n' ? 'italic' : 'normal', marginTop: -6, marginLeft: 8, ...rs(ring === 'e') }}>{e}</span>
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'n is the', 0);
  const t2 = wf(scene, 0, 'n is the', 0, 1);
  const tSame = wf(scene, 1, 'same remainder');
  const row = (y: number, a: React.ReactNode, b: React.ReactNode, c: React.ReactNode, t: number, hl?: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: 480, top: y, width: 960, display: 'flex', fontSize: 58, fontWeight: 900, textAlign: 'center' }}>
        <div style={{ width: 260 }}>{a}</div>
        <div style={{ width: 350, color: PUR }}>{b}</div>
        <div style={{ width: 350, color: ORT }}>{c}</div>
      </div>
      {hl !== undefined && <div style={{ position: 'absolute', left: 480, top: y - 8, width: 960, height: 84, borderRadius: 18, background: 'rgba(33,196,93,0.18)', border: `4px solid ${OK}`, opacity: ease(f, hl, 10), zIndex: -1 }} />}
    </H>
  );
  const four = f >= tSame ? `{\\color{${OK}}4}` : '4';
  return (
    <>
      <div style={{ position: 'absolute', left: 280, top: 110, width: 400, display: 'flex', justifyContent: 'center' }}>
        <PowBig b="2" e="n" color={PUR} ring="e" ringT={t1} />
      </div>
      <div style={{ position: 'absolute', left: 1240, top: 110, width: 400, display: 'flex', justifyContent: 'center' }}>
        <PowBig b="n" e="2" color={ORT} ring="b" ringT={t2} />
      </div>
      <Tag x={480} y={330} t={wf(scene, 0, 'exponent')} size={48} color={RED} center>
        n is the exponent
      </Tag>
      <Tag x={1440} y={330} t={wf(scene, 0, 'base')} size={48} color={RED} center>
        n is the base
      </Tag>
      {/* L1 */}
      <TxH x={560} y={430} t={wf(scene, 1, 'both sides')} out={at(scene, 2, 0)} tex={`32=4\\times7+${four}`} size={64} center />
      <TxH x={1360} y={430} t={wf(scene, 1, 'both sides')} out={at(scene, 2, 0)} tex={`25=3\\times7+${four}`} size={64} center />
      <TxH x={960} y={560} t={tSame} out={at(scene, 2, 0)} tex="32-25=4\times7-3\times7" size={64} center />
      {/* L2 */}
      <H t={at(scene, 2, 0.05)}>
        <div style={{ position: 'absolute', left: 480, top: 400, width: 960, display: 'flex', fontSize: 48, fontWeight: 900, textAlign: 'center', color: C.muted }}>
          <div style={{ width: 260 }}>n</div>
          <div style={{ width: 350 }}>
            <Tex tex="2^n" size={56} color={PUR} /> leaves
          </div>
          <div style={{ width: 350 }}>
            <Tex tex="n^2" size={56} color={ORT} /> leaves
          </div>
        </div>
        <div style={{ position: 'absolute', left: 480, top: 480, width: 960, height: 5, background: C.line }} />
      </H>
      {row(520, '4', '?', '?', wf(scene, 2, 'count every'))}
      {row(620, '5', '4', <span>4 <span style={{ color: OK }}>✓</span></span>, wf(scene, 2, 'the number five'), wf(scene, 2, 'the number five', 2))}
      {row(720, '… 200', '?', '?', wf(scene, 2, 'count every', 1))}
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
    <QCard x={60} y={190} w={1250} size={52} texSize={60} top="100" cube c1T={0} c2T={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: loop ----------
const SLoop: SceneComponent = ({ scene }) => {
  const nodeT = [wf(scene, 1, 'two leaves two', 2), wf(scene, 1, 'four leaves four', 2), wf(scene, 2, 'eight leaves one', 2)];
  const arrowT = [nodeT[1], nodeT[2], wf(scene, 2, 'comes again')];
  return (
    <>
      <Wheel nodeT={nodeT} arrowT={arrowT} />
      <Card x={1125} y={140} w={330} border={PUR} size={56} t={wf(scene, 0, 'each side')} center>
        <Tex tex="2^n" size={64} color={PUR} />
      </Card>
      <Card x={1495} y={140} w={330} border={ORG} size={56} t={wf(scene, 0, 'each side')} out={wf(scene, 0, 'keep only')} center>
        <Tex tex="n^2" size={64} color={ORT} />
      </Card>
      <Work x={960} y={300} t={nodeT[0]} tex="2^1=2" res={2} />
      <Work x={960} y={388} t={nodeT[1]} tex="2^2=4" res={4} />
      <Work x={960} y={476} t={nodeT[2]} tex="4\times2=8=7+1" res={1} />
      <Work x={960} y={564} t={wf(scene, 2, 'two comes again')} tex="1\times2=2" res={2} />
      <Chip x={1200} y={680} t={wf(scene, 2, 'three steps')} color={PUR} size={56} center>
        loop of 3
      </Chip>
    </>
  );
};

// ---------- solution 1: n^2 ----------
const CX = (i: number) => 240 + 240 * i;
const SSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill = [wf(scene, 2, 'one leaves one', 2), wf(scene, 2, 'two squared is four', 3), wf(scene, 2, 'which leaves two', 2), wf(scene, 3, 'sixteen leaves two', 2), wf(scene, 3, 'twenty five leaves four', 3), wf(scene, 3, 'thirty six leaves one', 3), wf(scene, 3, 'forty nine leaves zero', 3)];
  const tMult = wf(scene, 1, 'multiples');
  const tRep = wf(scene, 1, 'repeats every seven');
  const tex1 = tMult <= f ? '(7+2)\\times(7+2)=\\underbrace{7\\times(7+2+2)}_{\\text{a multiple of 7}}+2\\times2' : '(7+2)\\times(7+2)=7\\times(7+2+2)+2\\times2';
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
              <span style={{ opacity: fq, transform: `scale(${0.7 + 0.3 * fq})` }}>{SQ[i]}</span>
            </div>
          </div>
        );
      })}
      <Tag x={240} y={400} t={4} size={48} color={C.muted}>
        <Tex tex="n^2" size={56} color={ORT} /> leaves
      </Tag>
      {/* L0 */}
      <TxH x={300} y={540} t={wf(scene, 0, 'swap')} out={at(scene, 1, 0)} tex="9=7+2" size={72} />
      <Tag x={1000} y={546} t={wf(scene, 0, 'remainder')} out={at(scene, 1, 0)} size={60} color={ORT}>
        9 → use 2
      </Tag>
      {/* L1 */}
      <TxH x={160} y={508} t={wf(scene, 1, 'drop')} out={at(scene, 2, 0)} tex={tex1} size={66} />
      <Chip x={960} y={742} t={tRep} out={at(scene, 2, 0)} color={ORG} fg={INK} size={56} center>
        repeats every 7
      </Chip>
      {/* L2 */}
      <Work color={ORT} x={300} y={520} t={fill[0] - 10} out={at(scene, 3, 0)} tex="1^2=1" res={1} />
      <Work color={ORT} x={300} y={600} t={fill[1] - 10} out={at(scene, 3, 0)} tex="2^2=4" res={4} />
      <Work color={ORT} x={300} y={680} t={wf(scene, 2, 'nine')} out={at(scene, 3, 0)} tex="3^2=9=7+2" res={2} />
      {/* L3 */}
      <Work color={ORT} x={300} y={500} t={wf(scene, 3, 'sixteen')} tex="16=2\times7+2" res={2} size={58} />
      <Work color={ORT} x={300} y={580} t={wf(scene, 3, 'twenty five')} tex="25=3\times7+4" res={4} size={58} />
      <Work color={ORT} x={300} y={660} t={wf(scene, 3, 'thirty six')} tex="36=5\times7+1" res={1} size={58} />
      <Work color={ORT} x={300} y={740} t={wf(scene, 3, 'forty nine')} tex="49=7\times7+0" res={0} size={58} />
    </>
  );
};

// ---------- solution 1: block ----------
const SBlock: SceneComponent = ({ scene }) => (
  <Strips t0={at(scene, 0, 0.05)} t1={wf(scene, 0, 'together', 0)} fullT={wf(scene, 1, 'twenty one')} lineT={wf(scene, 1, 'twenty one')} lcmT={wf(scene, 1, 'twenty one')} blockT={wf(scene, 1, 'block')} y0={-60} />
);

// ---------- solution 1: list ----------
const SList: SceneComponent = ({ scene }) => {
  const sweep0 = wf(scene, 1, 'run');
  const sweep1 = wf(scene, 1, 'match');
  const t2 = wf(scene, 2, 'two');
  const t4 = wf(scene, 2, 'four', 0, 1);
  const t5 = wf(scene, 2, 'five');
  const t6 = wf(scene, 2, 'six');
  const t10 = wf(scene, 4, 'ten');
  const t15 = wf(scene, 4, 'fifteen');
  const okT: Record<number, number> = { 2: t2, 4: t4, 5: t5, 6: t6, 10: t10, 15: t15 };
  const eq = (y: number, tex: string, t: number) => <TxH x={1330} y={y} t={t} out={at(scene, 4, 0)} tex={tex} size={56} />;
  const n0 = wf(scene, 0, 'write');
  const n1 = wf(scene, 0, 'rows of seven');
  const h0 = wf(scene, 0, 'each column');
  const h1 = wf(scene, 0, 'remainder');
  return (
    <>
      <ListFig numT={(n) => n0 + ((n1 - n0) * (n - 1)) / 21} hdrT={(c) => h0 + ((h1 - h0) * c) / 7} remT={(n) => sweep0 + ((sweep1 - sweep0) * (n - 1)) / 21} okT={okT} />
      <H t={sweep0} out={at(scene, 3, 0)}>
        <div style={{ position: 'absolute', left: 1330, top: 190, width: 530, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '20px 28px', boxShadow: SHADOW, fontSize: 48, fontWeight: 800, lineHeight: 1.6 }}>
          <div><span style={{ fontWeight: 900 }}>12</span> = the number <i>n</i></div>
          <div style={{ color: PUR }}>● <Tex tex="2^n" size={56} color={PUR} /> leaves</div>
          <div style={{ color: ORT }}>▬ <Tex tex="n^2" size={56} color={ORT} /> (top)</div>
        </div>
      </H>
      {eq(190, '2^2-2^2=0', wf(scene, 3, 'two'))}
      {eq(300, '2^4-4^2', wf(scene, 3, 'four'))}
      {eq(380, '=16-16=0', wf(scene, 3, 'four'))}
      {eq(490, '0=7\\times0', wf(scene, 3, 'multiple of seven'))}
      <Card x={1595} y={230} w={520} border={OK} size={52} t={wf(scene, 4, 'six matches')} center>
        6 matches
        <br />
        in one block
      </Card>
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

// ---------- solution 1: leftovers ----------
const BAR9 = (k: number) => 140 + 130 * k;
const SLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b0 = wf(scene, 0, 'nine full blocks');
  const b1 = wf(scene, 0, 'reach');
  const tNew = wf(scene, 2, 'new block');
  const tOne = wf(scene, 2, 'like one', 1);
  const tEl = wf(scene, 2, 'like eleven', 1);
  const spotOk = { 2: wf(scene, 3, 'two'), 4: wf(scene, 3, 'four'), 5: wf(scene, 3, 'five'), 6: wf(scene, 3, 'six'), 10: wf(scene, 3, 'ten') };
  const real: Record<number, string> = { 2: '191', 4: '193', 5: '194', 6: '195', 10: '199' };
  const sub: Record<number, [string, number]> = Object.fromEntries(Object.entries(spotOk).map(([k, t]) => [k, [real[Number(k)], t]]));
  const t59 = wf(scene, 4, 'fifty nine');
  return (
    <>
      <H t={0} out={at(scene, 2, 0)}>
        <div style={{ position: 'absolute', left: 130, top: 290, width: BAR9(9) + 63 + 10 - 130, height: 96, boxSizing: 'border-box', borderRadius: 20, border: `4px solid ${GREY}` }} />
        <div style={{ position: 'absolute', left: 140, top: 218, fontSize: 52, fontWeight: 900, color: INK }}>1 to 200</div>
      </H>
      {rng(9).map((k) => (
        <H key={k} t={b0 + (k * (b1 - b0)) / 9} out={at(scene, 2, 0)}>
          <div style={{ position: 'absolute', left: BAR9(k), top: 300, width: 120, height: 76, boxSizing: 'border-box', borderRadius: 14, background: PUR, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>21</div>
        </H>
      ))}
      <TxH x={140} y={440} t={wf(scene, 0, 'eighty nine')} out={at(scene, 2, 0)} tex="9\times21=189" size={72} />
      <TxH x={140} y={540} t={wf(scene, 1, 'fifty four')} out={at(scene, 2, 0)} tex="9\times6=54" size={72} />
      <H t={wf(scene, 1, 'eleven')} out={at(scene, 2, 0)}>
        <div style={{ position: 'absolute', left: BAR9(9), top: 300, width: 63, height: 76, boxSizing: 'border-box', borderRadius: 14, border: `5px dashed ${GREY}`, background: C.card }} />
      </H>
      <Tag x={BAR9(9) + 30} y={400} t={wf(scene, 1, 'eleven')} out={at(scene, 2, 0)} size={48} color={C.muted} center>
        190 to 200: 11 numbers
      </Tag>
      <TxH x={140} y={640} t={wf(scene, 1, 'left over')} out={at(scene, 2, 0)} tex="54+{?}" size={72} />
      {/* L2: the block of 21 spots */}
      <SpotFig numT={(k) => tNew + k} dim={(k) => k > 11} dimT={tEl} hot={{ 1: tOne, 11: tEl }} ok={spotOk} sub={sub} />
      <TxH x={1330} y={190} t={wf(scene, 2, 'ninety')} tex="190\to1" size={64} />
      <TxH x={1330} y={290} t={wf(scene, 2, 'two hundred')} tex="200\to11" size={64} />
      <TxH x={1330} y={460} t={wf(scene, 3, 'five more')} tex={f >= t59 ? '54+5=59' : '54+5={?}'} size={72} />
      <BadgeC x={1590} y={735} start={t59} value="59" label="answer C" chimeAt={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: grid ----------
const SGrid: SceneComponent = ({ scene }) => {
  const g0 = wf(scene, 0, 'build');
  const g1 = wf(scene, 0, 'table') + 10;
  const r0 = wf(scene, 1, 'three steps');
  const c0 = wf(scene, 1, 'seven remainders');
  const f4 = wf(scene, 4, 'fills');
  const f5 = wf(scene, 4, 'each');
  const tTok = wf(scene, 2, 'column one', 1);
  const tGap = wf(scene, 3, 'gap');
  const tGe = wf(scene, 4, 'twenty one');
  const tBig = wf(scene, 4, 'so');
  return (
    <>
      <GridFig
        boxT={(r, c) => g0 + ((g1 - g0) * (r * 7 + c)) / 21}
        rowT={(r) => r0 + r * 8}
        colT={(c) => c0 + c * 6}
        numT={(n) => f4 + ((f5 - f4) * (n - 1)) / 21}
        token={[1, 0, tTok]}
      />
      <Tag x={765} y={420} t={4} out={g0} size={64} center>
        Count without hunting?
      </Tag>
      {/* L2: n = 8 */}
      <TxH x={1330} y={190} t={wf(scene, 2, 'step two')} out={at(scene, 3, 0)} tex="8=2\times3+2" size={60} />
      <Tag x={1330} y={265} t={wf(scene, 2, 'step two')} out={at(scene, 3, 0)} size={48} color={PUR}>
        step 2
      </Tag>
      <TxH x={1330} y={350} t={tTok} out={at(scene, 3, 0)} tex="8=7+1" size={60} />
      <Tag x={1330} y={425} t={tTok} out={at(scene, 3, 0)} size={48}>
        column 1
      </Tag>
      {/* L3: two numbers in one box */}
      <H t={tGap} out={at(scene, 4, 0)}>
        <div style={{ position: 'absolute', left: 1350, top: 185, width: 480, height: 165, boxSizing: 'border-box', border: `5px solid ${GREY}`, borderRadius: 18, background: C.card }} />
        <div style={{ position: 'absolute', left: 1400, top: 238, width: 44, height: 44, borderRadius: '50%', background: INK }} />
        <div style={{ position: 'absolute', left: 1740, top: 238, width: 44, height: 44, borderRadius: '50%', background: INK }} />
        <div style={{ position: 'absolute', left: 1450, top: 258, width: 288, height: 5, background: RED }} />
        <div style={{ position: 'absolute', left: 1402, top: 288, fontSize: 48, fontWeight: 900 }}><i>a</i></div>
        <div style={{ position: 'absolute', left: 1742, top: 288, fontSize: 48, fontWeight: 900 }}><i>b</i></div>
        <div style={{ position: 'absolute', left: 1546, top: 190, fontSize: 48, fontWeight: 900, color: RED }}>gap</div>
      </H>
      <Tag x={1590} y={370} t={wf(scene, 3, 'multiple', 0)} out={at(scene, 4, 0)} size={48} center>
        gap = a multiple of 3
        <br />
        AND of 7
      </Tag>
      {/* L4 */}
      <TxH x={1590} y={200} t={tGe} tex="\text{gap}\ge21" size={72} center />
      <Tag x={1590} y={310} t={tBig} size={48} center>
        in 1 to 21, the biggest
        <br />
        gap is 20
      </Tag>
      <Tag x={1590} y={480} t={f4 + 6} size={56} color={OK} center>
        21 numbers,
        <br />
        21 boxes
      </Tag>
    </>
  );
};

// ---------- solution 2: count ----------
const BARS = (k: number) => 190 + 150 * k;
const SCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = sq(scene, 0, 'one four two two four one zero', 'remainders');
  const rowT = [wf(scene, 1, 'two'), wf(scene, 1, 'four'), wf(scene, 1, 'one')];
  const green: Record<number, number> = { 10: rowT[0], 4: rowT[0], 2: rowT[1], 5: rowT[1], 15: rowT[2], 6: rowT[2] };
  const twin: Record<number, number> = { 2: rowT[0], 3: rowT[0], 1: rowT[1], 4: rowT[1], 0: rowT[2], 5: rowT[2] };
  const tSix = wf(scene, 1, 'make six', 1);
  const b0 = wf(scene, 2, 'ten full blocks');
  const b1 = wf(scene, 2, 'reach');
  const tSpots = wf(scene, 3, 'spots twelve');
  const tTw = wf(scene, 3, 'twenty one', 1);
  const t15 = wf(scene, 3, 'spot fifteen', 1);
  const t59 = wf(scene, 4, 'fifty nine');
  const sub: Record<number, [string, number]> = Object.fromEntries(rng(10).map((i) => [12 + i, [String(201 + i), tSpots + (i * (tTw - tSpots)) / 10]]));
  return (
    <>
      <H t={-30} out={at(scene, 2, 0)}>
        <GridFig numT={() => -30} numDim={-30} orgT={(c) => cols[c]} green={green} twin={twin} />
      </H>
      <Tag x={1590} y={190} t={wf(scene, 1, 'twice')} out={at(scene, 2, 0)} size={48} color={OK} center>
        two green boxes
        <br />
        in each row
      </Tag>
      <TxH x={1330} y={400} t={wf(scene, 1, 'three rows')} out={at(scene, 2, 0)} tex={f >= tSix ? '3\\times2=6' : '3\\times2'} size={72} />
      {/* L2: ten blocks, 210 */}
      {rng(10).map((k) => (
        <H key={k} t={b0 + (k * (b1 - b0)) / 10} out={at(scene, 3, 0)}>
          <div style={{ position: 'absolute', left: BARS(k), top: 330, width: 144, height: 76, boxSizing: 'border-box', borderRadius: 14, background: PUR, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k === 9 ? '' : '21'}</div>
        </H>
      ))}
      <H t={b1} out={at(scene, 3, 0)}>
        <div style={{ position: 'absolute', left: BARS(9) + (144 * 11) / 21 - 3, top: 290, width: 6, height: 156, background: RED, borderRadius: 3 }} />
        <div style={{ position: 'absolute', left: BARS(9) + (144 * 11) / 21 - 90, top: 450, width: 180, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }}>200</div>
      </H>
      <TxH x={960} y={540} t={wf(scene, 2, 'two hundred ten', 2)} out={at(scene, 3, 0)} tex="10\times21=210" size={72} center />
      <TxH x={960} y={650} t={wf(scene, 2, 'sixty')} out={at(scene, 3, 0)} tex="10\times6=60" size={72} center />
      {/* L3: the ten extra numbers */}
      <SpotFig numT={() => at(scene, 3, 0) + 4} dim={(k) => k <= 11} dimT={wf(scene, 3, 'extra')} sub={sub} ok={{ 15: t15 }} />
      <TxH x={1330} y={190} t={t15} tex="204>200" size={72} />
      <TxH x={1330} y={300} t={wf(scene, 4, 'sixty minus one')} tex={f >= t59 ? '60-1=59' : '60-1'} size={72} />
      <Chime at={lineEnd(scene, 4)} volume={0.2} />
      <Card x={1330} y={520} w={540} border={PUR} size={48} t={wf(scene, 5, 'pick this way')} center={false}>
        Long block?
        <br />
        Count, don&apos;t list.
      </Card>
    </>
  );
};

// ---------- traps ----------
const BAR = (k: number) => 140 + 142 * k;
const TBar: React.FC<{ x: number; y: number; t: number; out?: number; w?: number; label?: string; color?: string; dashed?: boolean }> = ({ x, y, t, out, w = 130, label = '21', color = PUR, dashed }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 76, boxSizing: 'border-box', borderRadius: 14, background: dashed ? 'rgba(239,67,67,0.1)' : color, border: dashed ? `5px dashed ${RED}` : undefined, color: dashed ? RED : '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{label}</div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const badT = { 0: s(1, 0.05), 1: s(3, 0.05), 3: s(4, 0.05), 4: s(5, 0.05) };
  const a0 = wf(scene, 0, 'nine full blocks');
  const a1 = wf(scene, 0, 'blocks');
  const tFlash = wf(scene, 0, 'eleven');
  const fl = pulse(f, tFlash, 30);
  const tD = wf(scene, 3, 'ten full blocks');
  const tOver = wf(scene, 3, 'two hundred ten');
  const e0 = wf(scene, 4, 'seven matches');
  const eZero = wf(scene, 4, 'zero column');
  const lp = wf(scene, 5, 'power of two');
  const GX = (c: number) => 498 + 132 * c;
  const GY = (r: number) => 330 + 82 * r;
  const gm = [2, 1, 0, 0, 1, 2]; // row of the one match in columns 1..6 (header 1,4,2,2,4,1 -> loop step 3,2,1,1,2,3)
  return (
    <>
      <ChoiceRow x={470} y={130} size={52} okT={{ 2: -30 }} badT={badT} />
      {/* L0 A */}
      {rng(9).map((k) => (
        <TBar key={k} x={BAR(k)} y={320} t={a0 + (k * (a1 - a0)) / 9} out={s(1, 0)} />
      ))}
      <H t={tFlash} out={s(1, 0)}>
        <div style={{ position: 'absolute', left: BAR(9), top: 320, width: 70, height: 76, boxSizing: 'border-box', borderRadius: 14, border: `5px dashed ${RED}`, background: `rgba(239,67,67,${0.1 + 0.4 * fl})` }} />
        <div style={{ position: 'absolute', left: BAR(9) - 80, top: 410, width: 230, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }}>11 left</div>
      </H>
      <TxH x={140} y={480} t={wf(scene, 0, 'fifty four')} out={s(1, 0)} tex="9\times6=54" size={72} />
      {/* L1 B */}
      <TxH x={960} y={360} t={wf(scene, 1, 'six out of')} out={s(2, 0)} tex="\text{6 out of 21}" size={80} center />
      {/* L2 B */}
      <TxH x={960} y={260} t={wf(scene, 2, 'two hundred')} out={s(3, 0)} tex={`200\\times\\dfrac{6}{21}${f >= wf(scene, 2, 'fifty seven') ? '=57.14\\ldots' : ''}`} size={72} center />
      {rng(21).map((i) => {
        const n = i + 1;
        const m = MATCHES.includes(n);
        return (
          <H key={n} t={wf(scene, 2, 'matches') + i} out={s(3, 0)}>
            <div style={{ position: 'absolute', left: 160 + 76 * i, top: 520, width: 72, height: 90, boxSizing: 'border-box', borderRadius: 12, border: `${m ? 5 : 2}px solid ${m ? OK : C.line}`, background: m ? 'rgba(33,196,93,0.2)' : C.card, color: m ? INK : GREY, fontSize: 48, fontWeight: m ? 900 : 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
          </H>
        );
      })}
      <Tag x={960} y={650} t={wf(scene, 2, 'evenly spread')} out={s(3, 0)} size={52} color={RED} center>
        bunched near the start
      </Tag>
      {/* L3 D */}
      {rng(10).map((k) => (
        <TBar key={k} x={BAR(k)} y={320} t={tD + (k * (tOver - tD)) / 10} out={s(4, 0)} w={k === 9 ? 130 : 130} dashed={k === 9} label={k === 9 ? '' : '21'} />
      ))}
      <TxH x={140} y={460} t={wf(scene, 3, 'sixty')} out={s(4, 0)} tex="10\times6=60" size={72} />
      <H t={tOver} out={s(4, 0)}>
        <div style={{ position: 'absolute', left: BAR(9) + (130 * 11) / 21 - 3, top: 290, width: 6, height: 156, background: RED, borderRadius: 3 }} />
        <div style={{ position: 'absolute', left: BAR(9) + (130 * 11) / 21 - 90, top: 450, width: 180, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }}>200</div>
      </H>
      {/* L4 E */}
      {rng(3).flatMap((r) =>
        rng(7).map((c) => (
          <H key={`${r}${c}`} t={s(4, 0.1)} out={s(5, 0)}>
            <div style={{ position: 'absolute', left: GX(c), top: GY(r), width: 120, height: 70, boxSizing: 'border-box', borderRadius: 12, border: `3px solid ${C.line}`, background: C.card }} />
          </H>
        )),
      )}
      <Tag x={264} y={266} t={s(4, 0.1)} out={s(5, 0)} size={48} color={ORT}>
        <Tex tex="n^2" size={56} color={ORT} /> leaves
      </Tag>
      {rng(7).map((c) => (
        <H key={`h${c}`} t={s(4, 0.1)} out={s(5, 0)}>
          <div style={{ position: 'absolute', left: GX(c) + 10, top: 262, width: 100, height: 60, borderRadius: 14, background: ORG, color: INK, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{SQ[c]}</div>
        </H>
      ))}
      {rng(7).map((c) => (
        <MkAt key={c} x={GX(c) + 36} y={GY(c === 6 ? 1 : gm[c]) + 9} ok={c !== 6} t={c === 6 ? eZero : e0 + c * 6} size={52} out={s(5, 0)} />
      ))}
      <TxH x={960} y={620} t={e0 + 40} out={s(5, 0)} tex="9\times7=63" size={72} center />
      {/* L5 */}
      <H t={lp} out={1e9}>
        <div style={{ position: 'absolute', left: 0, top: 330, width: 1920, display: 'flex', justifyContent: 'center', gap: 36, alignItems: 'center' }}>
          {LOOP.map((v, k) => (
            <div key={k} style={{ width: 110, height: 110, borderRadius: '50%', boxSizing: 'border-box', border: `8px solid ${PUR}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>{v}</div>
          ))}
          <div style={{ width: 110, height: 110, borderRadius: '50%', boxSizing: 'border-box', border: `8px dashed ${RED}`, background: 'rgba(239,67,67,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: RED, opacity: ease(f, wf(scene, 5, 'zero column'), 10) }}>0</div>
        </div>
      </H>
      <Tag x={960} y={480} t={wf(scene, 5, 'never')} size={60} color={RED} center>
        no 0 in the loop
      </Tag>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <H t={0}>
    <QCard x={160} y={200} w={1600} size={58} texSize={66} top="100" cube ulT={wf(scene, 0, 'one hundred')} c2T={wf(scene, 0, 'cubed')} c1T={wf(scene, 1, 'two to the n')} boxT={wf(scene, 1, 'divisible')} />
  </H>
);

// ---------- variant solution: 3 x 7 table with an n^3 header ----------
const CUBES: [string, number][] = [['2^3=8', 1], ['3^3=27', 6], ['4^3=64', 1], ['5^3=125', 6], ['6^3=216', 6], ['7^3=343', 0]];
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = sq(scene, 0, 'two four one', 'in three steps');
  const heads = sq(scene, 1, 'one one six one six six zero', 'leave');
  const never = wf(scene, 2, 'never');
  const stepThree = wf(scene, 2, 'step three');
  const cols = sq(scene, 2, 'one two four', 'columns');
  const gs = sq(scene, 3, 'nine fifteen eighteen', 'in one block');
  const t84 = wf(scene, 4, 'eighty four');
  const t12 = wf(scene, 4, 'twelve matches');
  const t16 = wf(scene, 4, 'sixteen');
  const u16 = wf(scene, 5, 'sixteen');
  const a9 = wf(scene, 5, 'nine');
  const a15 = wf(scene, 5, 'fifteen');
  const t14 = wf(scene, 5, 'fourteen');
  const tSum = wf(scene, 5, 'twelve plus two');
  const pulseCols: Record<number, number> = { 0: cols[0], 1: cols[1], 3: cols[2] };
  return (
    <>
      <GridFig
        hdr={CUBE}
        hdrTex="n^3"
        boxT={() => 0}
        numT={() => 0}
        rowT={(r) => rows[r] - 6}
        colT={() => 4}
        orgT={(c) => heads[c]}
        twin={pulseCols}
        grey={{ 0: never, 1: never }}
        pulseRow={{ 2: stepThree }}
        green={{ 9: gs[0], 15: gs[1], 18: gs[2] }}
        red={{ 18: u16 }}
        dimBig={[16, u16]}
      />
      {CUBES.map(([tex, res], i) => (
        <Work key={tex} x={1330} y={170 + 78 * i} t={heads[i + 1]} out={t84} tex={tex} res={res} size={56} color={ORT} />
      ))}
      <TxH x={1330} y={200} t={t84} tex="4\times21=84" size={60} />
      <TxH x={1330} y={275} t={t12} tex="4\times3=12" size={60} />
      <TxH x={1330} y={350} t={t16} tex="100-84=16" size={60} />
      <TxH x={1330} y={430} t={a9} tex="84+9=93" size={60} />
      <TxH x={1330} y={505} t={a15} tex="84+15=99" size={60} />
      <TxH x={1330} y={590} t={tSum} tex={f >= t14 ? '12+2=14' : '12+2'} size={72} />
      <BadgeC x={1040} y={750} start={t14} value="14" label="answer" chimeAt={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Strips t0={-30} t1={-29} y0={20} lineT={-30} lcmT={-30} blockT={-30} />
    <TxH x={960} y={100} t={wf(scene, 1, 'multiply')} out={at(scene, 2, 0)} tex="9\times6+5=59" size={76} center />
    <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  's1-loop': SLoop,
  's1-square': SSquare,
  's1-block': SBlock,
  's1-list': SList,
  's1-left': SLeft,
  's2-grid': SGrid,
  's2-count': SCount,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 2^n minus n^2 into a "÷ 7" pill, a dashed "?" box. No answer, no choices.
export const Thumb: React.FC = () => {
  const card = (cx: number, tex: string, col: string, bd: string) => (
    <div style={{ position: 'absolute', left: cx - 120, top: 0, width: 240, height: 170, boxSizing: 'border-box', background: C.card, border: `9px solid ${bd}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>
      <Tex tex={tex} size={96} color={col} />
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Powers vs', <span key="a" style={{ color: RED }}>Squares</span>]}>
      <div style={{ position: 'relative', width: 620, height: 580 }}>
        {card(120, '2^n', PUR, PUR)}
        {card(500, 'n^2', ORT, ORG)}
        <div style={{ position: 'absolute', left: 250, top: 10, width: 120, textAlign: 'center', fontSize: 130, fontWeight: 900, color: INK, lineHeight: 1 }}>−</div>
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
