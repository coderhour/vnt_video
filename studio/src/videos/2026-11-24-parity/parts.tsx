import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-11-24-parity';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Parity colours: odd = amber round token "O", even = blue rounded-square token "E". Nothing else uses these two.
export const ODD = '#f59e0b';
export const EVEN = '#3b82f6';
export const VIO = C.violet;
export const RED = C.red;
export const OK = C.green;
export const ACC = C.primary;
export type Par = 'O' | 'E';
export const pc = (p: Par) => (p === 'O' ? ODD : EVEN);
export const par = (n: number): Par => (Math.abs(n) % 2 ? 'O' : 'E');

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
/** fade in at a, out at b */
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Helpers bound to one scene. wf = scene frame of a spoken phrase in line i (skip = word within phrase, nth = n-th occurrence); sq = frames of words in order; end = just after the last word. A phrase not found THROWS. */
export const wordsOf = (s: Scene) => {
  const wf = (i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
    const ws = WS(s, i);
    const t = toks(phrase);
    let seen = 0;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) {
        if (seen++ < nth) continue;
        return s.lines[i].from + ws[k + skip][1] + off;
      }
    }
    throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  };
  const sq = (i: number, words: string) => {
    const ws = WS(s, i);
    let cur = 0;
    return toks(words).map((w) => {
      let k = cur;
      while (k < ws.length && ws[k][0] !== w) k++;
      if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
      cur = k + 1;
      return s.lines[i].from + ws[k][1];
    });
  };
  const end = (i: number) => {
    const ws = WS(s, i);
    return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
  };
  return { wf, sq, end };
};

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={v} />
  </Sequence>
);

// ---------- tokens ----------
export const TokI: React.FC<{ p: Par; size?: number; sx?: number; o?: number; dim?: boolean }> = ({ p, size = 100, sx = 1, o = 1, dim }) => (
  <div style={{ display: 'inline-flex', flex: 'none', width: size, height: size, alignItems: 'center', justifyContent: 'center', background: dim ? '#cfd3dc' : pc(p), color: '#fff', fontWeight: 900, fontSize: size * 0.62, fontFamily: NUNITO, borderRadius: p === 'O' ? '50%' : size * 0.22, transform: `scaleX(${sx})`, opacity: o, boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>{p}</div>
);
export const Tok: React.FC<{ cx: number; cy: number; p: Par; size?: number; o?: number; sx?: number; dim?: boolean; sc?: number }> = ({ cx, cy, p, size = 100, o = 1, sx = 1, dim, sc = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, transform: `scale(${sc})` }}>
      <TokI p={p} size={size} o={o} sx={sx} dim={dim} />
    </div>
  );
export const NumI: React.FC<{ n: React.ReactNode; size?: number; sx?: number; ring?: string; fill?: string }> = ({ n, size = 100, sx = 1, ring = C.line, fill = '#fff' }) => (
  <div style={{ display: 'inline-flex', flex: 'none', width: size, height: size, boxSizing: 'border-box', alignItems: 'center', justifyContent: 'center', background: fill, border: `5px solid ${ring}`, borderRadius: size * 0.22, fontWeight: 900, fontSize: size * 0.52, fontFamily: NUNITO, color: C.ink, transform: `scaleX(${sx})`, boxShadow: '0 4px 12px rgba(30,40,80,0.1)' }}>{n}</div>
);

/** coin flip: before t the front, after t+d the back, scaleX in between */
export const flip = (f: number, t: number, d = 10) => {
  if (f < t) return { after: false, sx: 1 };
  if (f >= t + d) return { after: true, sx: 1 };
  const p = (f - t) / d;
  return p < 0.5 ? { after: false, sx: 1 - 2 * p } : { after: true, sx: 2 * p - 1 };
};

/** A number chip that appears at `show`, flips like a coin at `flipAt` and comes back as its O/E token, the number shrunk to a label under it. */
export const FlipTok: React.FC<{ cx: number; cy: number; n: number; size?: number; show: number; flipAt: number; label?: boolean; ring?: string; num?: React.ReactNode }> = ({ cx, cy, n, size = 100, show, flipAt, label = true, ring, num }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 8);
  if (o <= 0) return null;
  const fl = flip(f, flipAt);
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      {fl.after ? <TokI p={par(n)} size={size} sx={fl.sx} /> : <NumI n={num ?? n} size={size} sx={fl.sx} ring={ring} />}
      {fl.after && label && fl.sx === 1 && (
        <div style={{ position: 'absolute', top: size + 2, left: -30, width: size + 60, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>{num ?? n}</div>
      )}
    </div>
  );
};

/** One rule as a row of tokens, centred on cx: O + O = E */
export const RuleEq: React.FC<{ cx: number; y: number; a: Par; b: Par; r: Par; op?: string; start: number; size?: number; wrong?: number; note?: string; noteColor?: string }> = ({ cx, y, a, b, r, op = '+', start, size = 90, wrong, note, noteColor = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = s.opacity as number;
  if (o <= 0) return null;
  const w = wrong === undefined ? 0 : ease(f, wrong, 8);
  const t = (c: string) => <span style={{ fontSize: size * 0.7, fontWeight: 900, color: C.ink, margin: '0 4px' }}>{c}</span>;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: `translateX(-50%) ${s.transform}`, opacity: o, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
      <TokI p={a} size={size} />
      {t(op)}
      <TokI p={b} size={size} />
      {t('=')}
      <TokI p={r} size={size} />
      {note && <span style={{ fontSize: 50, fontWeight: 800, color: noteColor, marginLeft: 18 }}>{note}</span>}
      {w > 0 && (
        <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: w }}>
          <path d="M2 1 L98 19 M98 1 L2 19" stroke={RED} strokeWidth={10} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
};

// ---------- text helpers ----------
export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; outline?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 50, outline, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: outline ? '#fff' : color, color: outline ? color : '#fff', border: outline ? `5px solid ${color}` : 'none', borderRadius: 999, padding: outline ? '3px 26px' : '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, transform: `${s.transform ?? ''}${center ? ' translateX(-50%)' : ''}`, opacity: op }}>
      {children}
    </div>
  );
};

/** KaTeX row, fades in at start, optionally out */
export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ y, tex, start, x = 960, size = 64, color = C.ink, out, center = true }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, transform: `${s.transform}${center ? ' translateX(-50%)' : ''}`, opacity: op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 60 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 50, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central">{text}</text>
  );

/** Question card */
export const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; o?: number; children: React.ReactNode }> = ({ x = 100, y = 140, w = 1200, size = 50, o = 1, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 26, padding: '22px 40px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
  );

/** Red-labelled trap card background */
export const TrapCard: React.FC<{ label: string; o: number; y?: number; h?: number; color?: string }> = ({ label, o, y = 120, h = 720, color = RED }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 100, top: y, width: 1720, height: h, opacity: o, background: C.card, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 18, background: color, borderRadius: '30px 0 0 30px' }} />
      <div style={{ position: 'absolute', left: 50, top: 18, background: color, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );

// ---------- the parity gate: ODD and EVEN bins ----------
export type GItem = { label: string; bin: Par; drop: number };
export type GStamp = { bin: Par; text: string; t: number; color: string; bad?: boolean };
export const Gate: React.FC<{ x: number; y: number; w?: number; h?: number; gap?: number; items: GItem[]; stamps?: GStamp[]; o?: number; lock?: number; hideEven?: boolean }> = ({ x, y, w = 700, h = 200, gap = 60, items, stamps = [], o = 1, lock, hideEven }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'flex', gap }}>
      {(['O', 'E'] as Par[]).map((b) => {
        const st = stamps.find((s) => s.bin === b);
        const sp = st ? pop(f, st.t) : 0;
        const bad = st?.bad && f >= st.t;
        const col = pc(b);
        return (
          <div key={b} style={{ position: 'relative', width: w, height: h, boxSizing: 'border-box', background: `${col}1f`, border: `6px solid ${col}`, borderRadius: 28, padding: '10px 22px', opacity: hideEven && b === 'E' ? 0 : 1 }}>
            <div style={{ fontSize: 54, fontWeight: 900, color: col, letterSpacing: 3, lineHeight: 1.1 }}>{b === 'O' ? 'ODD' : 'EVEN'}</div>
            <div style={{ display: 'flex', gap: 14, marginTop: 10, flexWrap: 'wrap' }}>
              {items.filter((it) => it.bin === b).map((it, i) => {
                const p = ease(f, it.drop, 10);
                return (
                  <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * -70}px)`, background: bad ? '#e1e4eb' : '#fff', color: bad ? '#8a91a0' : C.ink, textDecoration: bad ? 'line-through' : undefined, border: `4px solid ${bad ? '#cfd3dc' : C.line}`, borderRadius: 16, padding: '0 20px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}>{it.label}</div>
                );
              })}
            </div>
            {st && sp > 0 && (
              <div style={{ position: 'absolute', right: 14, top: -16, transform: `rotate(-4deg) scale(${sp})`, background: 'rgba(255,255,255,0.92)', border: `7px solid ${st.color}`, color: st.color, borderRadius: 18, padding: '0 24px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{st.text}</div>
            )}
            {lock !== undefined && b === 'E' && <Lock x={w - 110} y={14} o={ease(f, lock, 10)} />}
          </div>
        );
      })}
    </div>
  );
};

export const Lock: React.FC<{ x: number; y: number; o: number; size?: number }> = ({ x, y, o, size = 70 }) =>
  o <= 0 ? null : (
    <svg width={size} height={size * 1.18} viewBox="0 0 44 52" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <path d="M11 24 V16 a11 11 0 0 1 22 0 V24" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <rect x={4} y={22} width={36} height={26} rx={6} fill={C.amber} stroke="#b9770a" strokeWidth={3} />
    </svg>
  );

// ---------- frog ----------
export const Frog: React.FC<{ x: number; y: number; sc?: number; face?: 1 | -1; o?: number }> = ({ x, y, sc = 1, face = 1, o = 1 }) => (
  <svg width={150} height={110} viewBox="-75 -70 150 110" style={{ position: 'absolute', left: x - 75, top: y - 70, opacity: o, transform: `scale(${sc * face}, ${sc})`, transformOrigin: '75px 70px', overflow: 'visible' }}>
    <ellipse cx={0} cy={0} rx={52} ry={34} fill="#22a05a" stroke="#14753f" strokeWidth={5} />
    <ellipse cx={4} cy={12} rx={32} ry={16} fill="#8fe0a8" />
    <circle cx={-24} cy={-30} r={17} fill="#fff" stroke="#14753f" strokeWidth={5} />
    <circle cx={24} cy={-30} r={17} fill="#fff" stroke="#14753f" strokeWidth={5} />
    <circle cx={-20} cy={-30} r={7} fill="#1b2236" />
    <circle cx={28} cy={-30} r={7} fill="#1b2236" />
    <path d="M-14 4 Q8 20 30 2" stroke="#14753f" strokeWidth={5} fill="none" strokeLinecap="round" />
  </svg>
);

// ---------- the circle of 11 ----------
export const circPt = (cx: number, cy: number, R: number, k: number, n = 11, half = 0): Pt => {
  const a = ((-90 + (k + half) * (360 / n)) * Math.PI) / 180;
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};

/** the seating used on the question cards (6 odd, 5 even; 6 parity switches round the circle) */
export const SEAT = [7, 3, 2, 9, 11, 4, 6, 1, 5, 8, 10];

export const Person: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) =>
  o <= 0 ? null : (
    <svg width={70} height={90} viewBox="0 0 70 90" style={{ position: 'absolute', left: x - 35, top: y - 45, opacity: o }}>
      <circle cx={35} cy={22} r={18} fill="#9aa5c0" />
      <path d="M8 86 Q8 48 35 48 Q62 48 62 86 Z" fill="#9aa5c0" />
    </svg>
  );
