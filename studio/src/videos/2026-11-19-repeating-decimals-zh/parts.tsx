import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export { at } from '../../lib/Explainer';
export const SLUG = '2026-11-19-repeating-decimals-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per role, the whole video (tapes AND KaTeX).
export const VIO = C.violet; // x, 10x, 100x ...
export const BLU = C.blue; // repeating block
export const AMB = C.amber; // nines, shift tags
export const PRE = '#db2777'; // non-repeating start
export const GRN = C.primary; // twos and fives
export const SLT = '#475569'; // other primes
export const ORA = '#ea580c'; // a
export const TEA = '#0891b2'; // b
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tX = (s = 'x') => cl(VIO, s);
export const tB = (s: string) => cl(BLU, s);
export const tN = (s: string) => cl(AMB, s);
export const tP = (s: string) => cl(PRE, s);
export const tA = (s = 'a') => cl(ORA, s);
export const tBb = (s = 'b') => cl(TEA, s);
export const tR = (s: string) => cl(C.red, s);
export const tG = (s: string) => cl(C.green, s);
export const tT = (s: string) => cl(GRN, s);
export const tS = (s: string) => cl(SLT, s);
export const bar = (s: string) => `\\overline{${s}}`;

export const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
// ---------- panel helpers (HTML over the stage) ----------

export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; bg?: boolean }> = ({ y, tex, start, x = 940, size = 56, color = C.ink, out, bg }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: op, ...(bg && { background: C.card, borderRadius: 22, padding: '8px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children }) => {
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

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 42, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: op }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number }> = ({ x, y, ok, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export type ChipState = { label: React.ReactNode; start: number; wrong?: number; right?: number; dim?: number };
export const Chips: React.FC<{ x: number; y: number; items: ChipState[]; out?: number; tags?: Record<number, { text: string; start: number; dy?: number }> }> = ({ x, y, items, out, tags }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c.label}
            {tags?.[i] && (
              <div style={{ position: 'absolute', left: -20, right: -20, top: 82 + (tags[i].dy ?? 0), textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, tags[i].start, 8) }}>{tags[i].text}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A formula row built from separately styled tokens (so parts can be highlighted and struck out). */
export type Tok = { tex: string; hl?: number; strike?: number; show?: number; color?: string };
export const TokRow: React.FC<{ x: number; y: number; toks: Tok[]; size?: number; out?: number }> = ({ x, y, toks, size = 52, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', opacity: fo }}>
      {toks.map((t, i) => {
        const sh = t.show === undefined ? 1 : t.show;
        const hl = t.hl ?? 0;
        const st = t.strike ?? 0;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', padding: '2px 10px', borderRadius: 14, background: `rgba(12,194,129,${0.28 * hl})`, opacity: sh * (1 - 0.7 * st), transform: `translateY(${(1 - sh) * 20}px)` }}>
            <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
            {st > 0 && <span style={{ position: 'absolute', left: 4, top: '50%', height: 7, width: `calc(${st * 100}% - 8px)`, background: C.red, borderRadius: 4 }} />}
          </span>
        );
      })}
    </div>
  );
};

/** A centred card with a formula built token by token (show = 0..1 per token). */
export const FormulaCard: React.FC<{ y: number; toks: Tok[]; size?: number; padX?: number; padY?: number; o?: number; x?: number; cx?: number }> = ({ y, toks, size = 96, padX = 56, padY = 14, o = 1, cx = 960 }) => {
  const f = useCurrentFrame();
  const first = Math.min(...toks.map((t) => t.show ?? 1));
  void f;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateX(${cx - 960}px)` }}>
      <div style={{ background: C.card, borderRadius: 36, padding: `${padY}px ${padX}px`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', opacity: first > 0 ? 1 : 0 }}>
        {toks.map((t, i) => {
          const sh = t.show === undefined ? 1 : t.show;
          const hl = t.hl ?? 0;
          return (
            <span key={i} style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 14, background: `rgba(12,194,129,${0.22 * hl})`, opacity: sh, transform: `translateY(${(1 - sh) * 20}px)` }}>
              <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Outline: React.FC<{ x: number; y: number; w: number; h: number; color: string; o?: number; r?: number; dash?: boolean }> = ({ x, y, w, h, color, o = 1, r = 26, dash }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: r, boxSizing: 'border-box', opacity: o }} />;


/** A group of layers visible from frame `on` (fade in 10 frames) until `off` (fade out 10 frames). */
export const Grp: React.FC<{ on?: number; off?: number; children: React.ReactNode }> = ({ on = -100, off, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, on, 10) * (off === undefined ? 1 : 1 - ease(f, off, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w?: number; start: number; out?: number; pad?: string; align?: 'left' | 'center'; border?: string; children: React.ReactNode }> = ({ x, y, w, start, out, pad = '10px 34px', align = 'left', border, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: pad, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: w ? 'normal' : 'nowrap', textAlign: align, border: border ? `6px solid ${border}` : undefined, ...s, opacity: op }}>
      {children}
    </div>
  );
};

/** One line of question text: Nunito words with inline maths. */
export const QLine: React.FC<{ size?: number; children: React.ReactNode }> = ({ size = 52, children }) => (
  <div style={{ fontSize: size, fontWeight: 800, display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 14, whiteSpace: 'nowrap' }}>{children}</div>
);
