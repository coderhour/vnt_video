import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-01-divisors-sum-to-168';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const PUR = C.violet; // prime 2 (the key colour of the video)
export const GRN = C.primary; // other primes
export const RED = C.red;
export const OK = C.green;
export const AMB = C.amber;
export const BLU = C.blue;
export const SLATE = '#64748b';
export const GREY = '#e6e8ee';
export const NEVER = 1e9;

export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tP = (s: string) => cl(PUR, s);
export const tG = (s: string) => cl(GRN, s);
export const tR = (s: string) => cl(RED, s);
export const tB = (s: string) => cl(BLU, s);
export const tA = (s: string) => cl(AMB, s);
export const tS = (s: string) => cl(SLATE, s);

/** A KaTeX row; x is the left edge (or the middle when center). Fades up at `start`, out at `out`. */
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; out?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 64, out, center, color }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - 900 : x, top: y, width: center ? 1800 : undefined, display: center ? 'flex' : undefined, justifyContent: center ? 'center' : undefined, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Plain text slot. */
export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

/** A pill centred at cx. */
export const Pl: React.FC<{ cx: number; y: number; start: number; out?: number; color?: string; size?: number; bounce?: boolean; children: React.ReactNode }> = ({ cx, y, start, out, color = PUR, size = 48, bounce, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const by = bounce ? -Math.abs(Math.sin((f - start) / 9)) * 22 : 0;
  return (
    <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', transform: `${s.transform} translateY(${by}px)`, opacity: o }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

/** White card with a coloured border. */
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; out?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, out, color, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${color ?? 'transparent'}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 54 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${p})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export type Kind = 'g' | 'p' | 'x' | 'd' | 'n'; // green block, purple (prime 2) block, failed, greyed (no label), neutral

/**
 * One divisor chip that can turn into a block tile (green / purple), a failed tile (grey + red X) or just grey.
 * Centred at (x, y). `to` = frame of the flip; `label` = KaTeX under the value (shown after the flip).
 */
export const Chip: React.FC<{ x: number; y: number; v: React.ReactNode; kind?: Kind; to?: number; label?: string; start?: number; w?: number; h?: number; size?: number; lsize?: number; ring?: string; ringIn?: number; ringOut?: number; out?: number; scale?: number }> = ({
  x, y, v, kind = 'n', to = NEVER, label, start = -100, w = 160, h = 150, size = 56, lsize = 44, ring, ringIn = 0, ringOut = NEVER, out, scale = 1,
}) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const k = kind === 'n' ? 0 : ease(f, to, 10);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const col = kind === 'p' ? PUR : kind === 'g' ? GRN : kind === 'x' ? '#b7bcc8' : '#d5d9e2';
  const fill = kind === 'p' ? 'rgba(123,97,255,0.16)' : kind === 'g' ? 'rgba(12,194,129,0.16)' : GREY;
  const r = ring ? ease(f, ringIn, 8) * (1 - ease(f, ringOut, 10)) : 0;
  const flash = kind !== 'n' && k > 0 ? 1 + 0.12 * Math.sin(Math.min(1, (f - to) / 14) * Math.PI) : 1;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `scale(${p * scale * flash})` }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: '#fff', border: `3px solid ${SLATE}`, borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }} />
      {k > 0 && <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: fill, border: `5px solid ${col}`, borderRadius: 20, opacity: k }} />}
      {r > 0 && <div style={{ position: 'absolute', inset: -10, boxSizing: 'border-box', border: `8px solid ${ring}`, borderRadius: 28, opacity: r }} />}
      <div style={{ position: 'absolute', left: 0, right: 0, top: label ? 12 : 0, bottom: label ? undefined : 0, height: label ? undefined : h, display: 'flex', alignItems: label ? undefined : 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.1, color: kind === 'x' && k > 0.5 ? '#8a91a0' : kind === 'd' && k > 0.5 ? '#9aa0ad' : C.ink }}>{v}</div>
      {label && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 12, display: 'flex', justifyContent: 'center', opacity: k, whiteSpace: 'nowrap' }}>
          <Tex tex={label} size={label.length > 4 ? lsize - 8 : lsize} color={kind === 'x' ? '#8a91a0' : C.ink} />
        </div>
      )}
      {kind === 'x' && k > 0 && (
        <svg width={44} height={44} viewBox="0 0 54 54" style={{ position: 'absolute', right: -12, top: -14, opacity: k, transform: `scale(${k})` }}>
          <circle cx={27} cy={27} r={27} fill={RED} />
          <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** A shared one-line question prompt with the sigma notation set in KaTeX. */
export const QPrompt: React.FC<{ size?: number; markA?: number; markB?: number }> = ({ size = 56, markA = NEVER, markB = NEVER }) => {
  const f = useCurrentFrame();
  const a = ease(f, markA, 18);
  const b = ease(f, markB, 18);
  const hl = (p: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 });
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      For each positive integer <i>n</i>, let <Tex tex="\sigma(n)" size={size} /> be the <span style={hl(a)}>sum of the positive divisors</span> of <i>n</i>. How many positive integers <i>n</i> satisfy{' '}
      <span style={hl(b)}>
        <Tex tex="\sigma(n) = 168" size={size} />
      </span>
      ?
    </div>
  );
};

export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; w?: number; out?: number; dim?: number[]; right?: number }> = ({ x, y, start, size = 64, gap = 22, w = 200, out, right }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  const vals = ['6', '7', '8', '9', '10'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: fo }}>
      {vals.map((c, i) => {
        const ok = right !== undefined && i === 0 ? ease(f, right, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: ok > 0 ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${ok > 0 ? OK : 'transparent'}`, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
