import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { type Scene } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-tower-top-2026';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const GREY = '#9aa3ad';
export const AMB = C.amber;
export const ENDS = [3, 9, 27, 81, 43, 29, 87, 61, 83, 49, 47, 41, 23, 69, 7, 21, 63, 89, 67, 1];
export const endText = (k: number) => { const e = ENDS[k - 1]; return e === 1 ? '01' : e === 7 ? '07' : String(e); };

// ---------- show/hide window ----------
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - o) * 24}px)`, ...style, opacity: o }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX line at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Answer reveal badge (rounded, wider than lib Answer so "D: 240" fits). Chime is separate (end of the line). */
export const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 215, top: y - 100, width: 430, height: 200, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

// ---------- misc ----------
export const ChoiceRow: React.FC<{ x: number; y: number; items: (string | number)[]; letters?: boolean; start: (i: number) => number; pulse?: (i: number) => number; lit?: (i: number) => number; read?: (i: number) => number; size?: number; gap?: number }> = ({ x, y, items, letters = true, start, pulse, lit, read, size = 44, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((c, i) => {
        const li = lit ? ease(f, lit(i), 8) : 0;
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 8, 14)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), opacity: read ? 0.45 + 0.55 * ease(f, read(i), 8) : undefined, background: li > 0.5 ? OK : C.card, color: li > 0.5 ? '#fff' : undefined, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + 0.08 * pu})` }}>
            {letters && <span style={{ color: li > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>}
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A pill showing a choice (like "A 144") for the trap cards. */
export const ChoiceChip: React.FC<{ x: number; y: number; letter: string; value: number; start: number; end?: number; size?: number }> = ({ x, y, letter, value, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: ERR, color: '#fff', borderRadius: 24, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      <span style={{ opacity: 0.8, fontSize: size * 0.75, marginRight: 14 }}>{letter}</span>
      {value}
    </div>
  );
};

export { range };

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (throws when it is not there). `skip` = which word of the phrase, `nth` = which occurrence. */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
export const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the power tower 3^(3^2026) ----------
/** Base `base` (green) with the exponent 3^2026 (violet) above it. Box / tag / "divided by 100" appear at the given frames. cx = centre, y = top. */
export const Tower: React.FC<{ cx: number; y: number; s?: number; base?: string; o?: number; boxAt?: number; tagAt?: number; divAt?: number; glow?: number }> = ({ cx, y, s = 1, base = '3', o = 1, boxAt = 1e9, tagAt = 1e9, divAt = 1e9, glow = 1e9 }) => {
  const f = useCurrentFrame();
  const b = ease(f, boxAt, 12);
  const g = ease(f, glow, 8) * (1 - ease(f, glow + 10, 18));
  const ex = base.length > 1 ? 120 : 0; // a two-digit base pushes the exponent box right
  return (
    <div style={{ position: 'absolute', left: cx - (213 + ex / 2) * s, top: y, width: 430 + ex, height: 330, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o }}>
      <div style={{ position: 'absolute', left: 0, top: 70, lineHeight: 1, color: GRN }}>
        <Tex tex={base} size={230} />
      </div>
      <div style={{ position: 'absolute', left: 126 + ex, top: -14, width: 300, height: 174, paddingTop: 14, boxSizing: 'border-box', borderRadius: 26, border: `8px solid ${b > 0.02 ? `rgba(123,97,255,${b})` : 'transparent'}`, background: b > 0.02 ? `rgba(123,97,255,${0.14 * b})` : undefined, boxShadow: g > 0.02 ? `0 0 ${34 * g}px rgba(123,97,255,${0.6 * g})` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, color: VIO }}>
        <Tex tex="3^{2026}" size={118} />
      </div>
      {tagAt < 1e8 && <Tag x={446 + ex} y={50} start={tagAt} color={VIO} size={Math.round(64 / s)}>N</Tag>}
      {divAt < 1e8 && <Tag x={ex + 165} y={190} start={divAt} color={GRN} size={Math.round(56 / s)}>divided by 100</Tag>}
    </div>
  );
};

/** Digit slots running off the left edge, ending in two "?" boxes (right edge at `right`). All but the last two fade at `fadeAt`. */
export const Strip: React.FC<{ y: number; right?: number; o?: number; fadeAt?: number; greenAt?: number; pulseAt?: number; plain?: boolean }> = ({ y, right = 1560, o = 1, fadeAt = 1e9, greenAt = 1e9, pulseAt = 1e9, plain = false }) => {
  const f = useCurrentFrame();
  const fd = ease(f, fadeAt, 14);
  const gr = ease(f, greenAt, 14);
  const pu = ease(f, pulseAt, 8) * (1 - ease(f, pulseAt + 10, 22));
  const n = Math.ceil((right + 120) / 112);
  return (
    <div style={{ position: 'absolute', left: right - n * 112 + 16, top: y, display: 'flex', gap: 16, opacity: o }}>
      {Array.from({ length: n }, (_, i) => {
        const last = !plain && i >= n - 2;
        const on = last && (gr > 0.5 || pu > 0.05);
        return (
          <div key={i} style={{ width: 96, height: 118, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${on ? GRN : GREY}`, background: on ? C.primarySoft : C.card, opacity: last ? 1 : 1 - 0.9 * fd, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: on ? GRN : GREY, boxShadow: last && pu > 0.02 ? `0 0 ${34 * pu}px ${10 * pu}px rgba(12,194,129,${0.55 * pu})` : undefined, transform: last ? `scale(${1 + 0.1 * pu})` : undefined }}>
            {last ? '?' : ''}
          </div>
        );
      })}
    </div>
  );
};
