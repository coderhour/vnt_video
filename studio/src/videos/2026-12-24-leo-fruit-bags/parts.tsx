import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-leo-fruit-bags';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;

/** Window opacity: fades in at a (a < 0 = already there), fades out at b. */
export const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
// ---------- cards, text, equations ----------
export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - o) * 24}px)`, ...style, opacity: o }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX line at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Equation whose result appears later, on the word: `pre` shows from `start`, `post` fades in at `revAt` (layout never shifts). */
export const EqRev: React.FC<{ x: number; y: number; start: number; revAt: number; end?: number; pre: string; post: string; size?: number; center?: boolean; postColor?: string }> = ({ x, y, start, revAt, end, pre, post, size = 56, center, postColor = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const r = ease(f, revAt, 10);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={`${pre}\\ \\phantom{${post}}`} size={size} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 'max-content', whiteSpace: 'nowrap', opacity: r, transform: `scale(${0.9 + 0.1 * r})`, transformOrigin: 'left center' }}>
        <Tex tex={`\\phantom{${pre}}\\ ${post}`} size={size} color={postColor} />
      </div>
    </div>
  );
};


/** One linear equation revealed piece by piece, each piece on the word (layout never shifts). */
export const EqSeq: React.FC<{ x: number; y: number; size?: number; end?: number; segs: { tex: string; a: number; color?: string }[] }> = ({ x, y, size = 56, end, segs }) => {
  const f = useCurrentFrame();
  const e = end === undefined ? 1 : 1 - ease(f, end, 10);
  const o0 = ease(f, segs[0].a, 12);
  if (o0 * e < 0.005) return null;
  const all = segs.map((g) => g.tex).join('');
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: e, transform: `translateY(${(1 - o0) * 16}px)` }}>
      <div style={{ visibility: 'hidden' }}><Tex tex={all} size={size} /></div>
      {segs.map((g, k) => {
        const pre = segs.slice(0, k).map((q) => q.tex).join('');
        const post = segs.slice(k + 1).map((q) => q.tex).join('');
        const p = ease(f, g.a, 10);
        return (
          <div key={k} style={{ position: 'absolute', left: 0, top: 0, width: 'max-content', whiteSpace: 'nowrap', opacity: p, transform: `scale(${0.92 + 0.08 * p})`, transformOrigin: 'left center' }}>
            <Tex tex={`${pre ? `\\phantom{${pre}}` : ''}${g.tex}${post ? `\\phantom{${post}}` : ''}`} size={size} color={g.color ?? C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** Red strike line over (x, y, w). */
export const Strike: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = ERR }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 9, borderRadius: 5, background: color, transform: 'rotate(-1.5deg)', transformOrigin: 'left center' }} />;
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

export const Lock: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o < 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <path d="M11 18 V13 a9 9 0 0 1 18 0 V18" stroke={ERR} strokeWidth={5} fill="none" />
      <rect x={6} y={17} width={28} height={20} rx={5} fill={ERR} />
      <circle cx={20} cy={27} r={3} fill="#fff" />
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Answer reveal badge. The chime is separate (end of the line). */
export const Badge: React.FC<{ x: number; y: number; start: number; end?: number; text: string; w?: number; size?: number }> = ({ x, y, start, end, text, w = 520, size = 104 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 85, width: w, height: 170, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

/** Numbered pick bubble. */
export const Pick: React.FC<{ x: number; y: number; n: number; color: string; start: number; end?: number; size?: number }> = ({ x, y, n, color, start, end, size = 68 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, transform: `scale(${s})` }}>{n}</div>
  );
};

export const Dot: React.FC<{ x: number; y: number; color: string; size?: number; o?: number }> = ({ x, y, color, size = 44, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y, width: size, height: size, borderRadius: '50%', background: color, opacity: o }} />
);

export const ChoiceRow: React.FC<{ x: number; y: number; items: (string | number)[]; start: (i: number) => number; pulse?: (i: number) => number; hi?: { i: number; at: number }; size?: number; gap?: number }> = ({ x, y, items, start, pulse, hi, size = 56, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 8, 14)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: hi && hi.i === i && ease(f, hi.at, 8) > 0.02 ? OK : C.card, color: hi && hi.i === i && ease(f, hi.at, 8) > 0.02 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(123,97,255,${pu})` : '4px solid transparent', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + 0.08 * pu})` }}>
            <span style={{ color: hi && hi.i === i && ease(f, hi.at, 8) > 0.02 ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.72), marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{hi && hi.i === i && ease(f, hi.at, 8) > 0.5 ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Red pill for a choice ("A 420") on the trap cards. */
export const ChoiceChip: React.FC<{ x: number; y: number; letter: string; value: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, letter, value, start, end, size = 64, color = ERR }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 24, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      <span style={{ opacity: 0.8, fontSize: Math.max(48, size * 0.75), marginRight: 14 }}>{letter}</span>
      {value}
    </div>
  );
};

export { range };
