import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import VOICED_RAW from './voiced.json';

export const SLUG = '2026-11-18-random-pair-close';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const AMB = C.amber;

// ---------- timing from the WAVs ----------
const VOICED = VOICED_RAW as Record<string, number[][]>;
/** Frame (scene-relative) where `needle` starts in line i: its character share mapped onto the voiced parts of the WAV. */
export const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  const v = VOICED[line.file] ?? [[0, line.frames / 30]];
  const tot = v.reduce((a, [x, y]) => a + (y - x), 0);
  let rem = (k / t.length) * tot;
  let time = v[v.length - 1][1];
  for (const [x, y] of v) {
    if (rem <= y - x) {
      time = x + rem;
      break;
    }
    rem -= y - x;
  }
  return line.from + Math.round(time * 30) + off;
};
/** Frame where voiced segment k of line i starts (use after a <short pause>). */
export const segAt = (scene: Scene, i: number, k: number, off = 0) => {
  const line = scene.lines[i];
  const v = VOICED[line.file] ?? [[0, line.frames / 30]];
  return line.from + Math.round(v[Math.min(k, v.length - 1)][0] * 30) + off;
};
/** Frame where the last voiced part of line i ends (chimes go here). */
export const endV = (scene: Scene, i: number, off = 0) => {
  const line = scene.lines[i];
  const v = VOICED[line.file];
  return line.from + Math.round((v ? v[v.length - 1][1] : line.frames / 30) * 30) + off;
};

// ---------- basic pieces ----------
export const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

export const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));

/** SVG group that fades in at a, out at b. */
export const G: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o < 0.01 ? null : <g opacity={o}>{children}</g>;
};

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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, center, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, ...style }}>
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

/** A KaTeX row revealed piece by piece, each piece on its word. Pieces sit in a flex row, so nothing shifts. */
export const Steps: React.FC<{ x: number; y: number; pieces: { tex: string; at: number; color?: string }[]; size?: number; end?: number; center?: boolean; gap?: number }> = ({ x, y, pieces, size = 58, end, center, gap = 16 }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (out < 0.01 || f < pieces[0].at - 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: out, display: 'flex', alignItems: 'center', gap }}>
      {pieces.map((p, k) => {
        const v = ease(f, p.at, 10);
        return (
          <div key={k} style={{ opacity: v, transform: `translateY(${(1 - v) * 12}px)` }}>
            <Tex tex={p.tex} size={size} color={p.color ?? C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** One KaTeX piece centred on (x, y), fading in at start (and out at end). */
export const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; end?: number }> = ({ x, y, tex, size = 52, color = C.ink, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Plain text centred on (x, y). */
export const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = C.ink, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1 }}>{children}</div>
  );
};

/** Red strike over (x, y, w). */
export const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end, color = ERR }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (p <= 0 || o < 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 9, borderRadius: 5, background: color, opacity: o, transform: 'rotate(-1.5deg)', transformOrigin: 'left center' }} />;
};

export const Check: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p < 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: p }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Answer reveal badge (the chime is separate, at the end of the line). */
export const Badge: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; children: React.ReactNode }> = ({ x, y, w = 840, h = 150, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 44, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {children}
    </div>
  );
};

export const ChoiceRow: React.FC<{ x: number; y: number; items: React.ReactNode[]; start: (i: number) => number; lit?: { i: number; at: number }; size?: number; gap?: number }> = ({ x, y, items, start, lit, size = 44, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((c, i) => {
        const on = lit && lit.i === i ? ease(f, lit.at, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Red pill for a choice ("A 1/4") on the trap cards. */
export const ChoiceChip: React.FC<{ x: number; y: number; letter: string; children: React.ReactNode; start: number; end?: number; size?: number }> = ({ x, y, letter, children, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: ERR, color: '#fff', borderRadius: 24, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, display: 'flex', alignItems: 'center' }}>
      <span style={{ opacity: 0.8, fontSize: size * 0.75, marginRight: 14 }}>{letter}</span>
      {children}
    </div>
  );
};

// ---------- number line ----------
export type NDot = { label: string; v: number; color: string };
/** Number line 0..max at (x0, y), `u` px per unit. Dots with letters above them; optional bracket "less than 1 apart" between the first two dots. */
export const NumLine: React.FC<{ x0: number; y: number; u: number; max: number; dots?: NDot[]; o?: number; tick?: number; brace?: { label: string; o: number }; extraLabel?: React.ReactNode }> = ({ x0, y, u, max, dots = [], o = 1, tick = 48, brace, extraLabel }) => {
  const px = (v: number) => x0 + v * u;
  return (
    <g opacity={o}>
      <line x1={px(0) - 30} y1={y} x2={px(max) + 30} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      {Array.from({ length: max + 1 }, (_, k) => (
        <g key={k}>
          <line x1={px(k)} y1={y - 16} x2={px(k)} y2={y + 16} stroke={C.ink} strokeWidth={6} />
          <text x={px(k)} y={y + 66} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={tick} fill={C.ink}>{k}</text>
        </g>
      ))}
      {dots.map((d, i) => (
        <g key={i}>
          <circle cx={px(d.v)} cy={y} r={22} fill={d.color} stroke="#fff" strokeWidth={5} />
          <text x={px(d.v)} y={y - 40} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={d.color}>{d.label}</text>
        </g>
      ))}
      {brace && dots.length >= 2 && brace.o > 0.01 && (() => {
        const a = px(Math.min(dots[0].v, dots[1].v)), b = px(Math.max(dots[0].v, dots[1].v));
        const by = y - 118;
        return (
          <g opacity={brace.o}>
            <path d={`M ${a} ${by + 18} L ${a} ${by} L ${b} ${by} L ${b} ${by + 18}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <text x={(a + b) / 2} y={by - 20} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={VIO}>{brace.label}</text>
          </g>
        );
      })()}
      {extraLabel}
    </g>
  );
};

// ---------- the square of pairs ----------
export type Plane = { L: number; U: number; OX: number; OY: number };
export const pm = (P: Plane) => (x: number, y: number): [number, number] => [P.OX + x * P.U, P.OY - y * P.U];
export const pts = (P: Plane, a: [number, number][]) => a.map(([x, y]) => pm(P)(x, y).join(',')).join(' ');

/** Axes, white square and tick labels (0..L, 48 px). `p` draws it in. */
export const Axes: React.FC<{ P: Plane; p: number; ticks?: boolean; xl?: boolean }> = ({ P, p, ticks = true, xl = true }) => {
  const m = pm(P);
  const S = P.L * P.U;
  return (
    <g opacity={Math.min(1, p * 2)}>
      <rect x={P.OX} y={P.OY - S} width={S * Math.min(1, p * 1.3)} height={S * Math.min(1, p * 1.3)} fill="#fff" stroke={C.line} strokeWidth={4} />
      <line x1={P.OX} y1={P.OY} x2={P.OX + (S + 40) * p} y2={P.OY} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <line x1={P.OX} y1={P.OY} x2={P.OX} y2={P.OY - (S + 40) * p} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      {ticks && p > 0.6 &&
        Array.from({ length: P.L + 1 }, (_, k) => (
          <g key={k}>
            <text x={m(k, 0)[0]} y={P.OY + 58} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.ink}>{k}</text>
            {k > 0 && <text x={P.OX - 22} y={m(0, k)[1] + 17} textAnchor="end" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.ink}>{k}</text>}
          </g>
        ))}
      {xl && p > 0.6 && (
        <>
          <text x={P.OX + S + 56} y={P.OY + 16} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={VIO}>x</text>
          <text x={P.OX} y={P.OY - S - 56} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={AMB}>y</text>
        </>
      )}
    </g>
  );
};

export const Pt: React.FC<{ x: number; y: number; color?: string; r?: number; o?: number }> = ({ x, y, color = AMB, r = 15, o = 1 }) => (o < 0.01 ? null : <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />);
