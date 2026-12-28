import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import type { Scene } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import WORDS from './words.json';

type Words = Record<string, [string, number][]>;
const ws = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frames of the words of `phrase`, spoken in a row in line i (nth match). Throws when not found. */
export const wfs = (s: Scene, i: number, phrase: string, nth = 0): number[] => {
  const w = ws(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= w.length; k++) {
    if (toks.every((t, j) => w[k + j][0] === t) && seen++ === nth) return toks.map((_, j) => s.lines[i].from + w[k + j][1]);
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
export const wf = (s: Scene, i: number, phrase: string, nth = 0) => wfs(s, i, phrase, nth)[0];

export const SLUG = '2026-12-24-million-over-d';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet; // cubes
export const GRN = C.primary; // squares
export const AMB = C.amber; // both
export const BLU = C.blue; // twos
export const PNK = '#ec4899'; // fives
export const DOT = '#d3d8e4';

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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 50, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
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

export const Verdict: React.FC<{ x: number; y: number; start: number; text: string; ok?: boolean; size?: number }> = ({ x, y, start, text, ok, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color: ok ? OK : ERR, ...fadeUp(f, start, 10) }}>
      <MarkIcon ok={!!ok} size={size} start={start} />
      {text}
    </div>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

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

// ---------- tiles ----------
/** Round tile: digit 2 (blue), 5 (pink), 10 (white with ink border), or any root number (`color`). */
export const Tile: React.FC<{ x: number; y: number; v: number | string; start: number; end?: number; size?: number; color?: string; dim?: number; fs?: number }> = ({ x, y, v, start, end, size = 100, color, dim = 0, fs }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o < 0.01) return null;
  const bg = color ?? (v === 2 ? BLU : v === 5 ? PNK : '#fff');
  const ten = bg === '#fff';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.2, background: bg, border: ten ? `5px solid ${C.ink}` : undefined, boxSizing: 'border-box', color: ten ? C.ink : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? size * 0.6, fontWeight: 900, opacity: o * (1 - dim), transform: `scale(${0.6 + 0.4 * o})` }}>
      {v}
    </div>
  );
};

// ---------- choice chips ----------
export const ChoiceRow: React.FC<{ x: number; y: number; items: React.ReactNode[]; letters?: boolean; size?: number; start: (i: number) => number; pulse?: (i: number) => number; hl?: (i: number) => { at: number; color: string } | undefined; gap?: number; cw?: number }> = ({ x, y, items, letters = true, size = 48, start, pulse, hl, gap = 22, cw }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((c, i) => {
        const p = pulse ? f - pulse(i) : -1;
        const bump = p >= 0 && p < 18 ? Math.sin((p / 18) * Math.PI) : 0;
        const h = hl?.(i);
        const hp = h ? ease(f, h.at, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * bump})`, background: C.card, borderRadius: 18, padding: '10px 24px', width: cw, boxSizing: 'border-box', textAlign: cw ? 'center' : undefined, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${hp > 0.5 && h ? h.color : bump > 0.1 ? C.ink : 'transparent'}`, whiteSpace: 'nowrap' }}>
            {letters && <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.7), marginRight: 12 }}>{'ABCDE'[i]}</span>}
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- exponent grid ----------
export type Rule = { kind: 'fill' | 'ring' | 'amber'; test: (a: number, b: number) => boolean; at: number; stagger?: number; color?: string };
export type Band = { kind: 'col' | 'row'; idx: number[]; color: string; at: number; end?: number };

/** n×n dots: a = number of twos (x), b = number of fives (y, 0 at the bottom). */
export const Grid: React.FC<{
  n: number; sp: number; ox: number; oy: number; r: number;
  dotAt: (a: number, b: number) => number;
  rules?: Rule[]; bands?: Band[];
  dim?: { at: number; end?: number; keep: (a: number, b: number) => boolean };
  xLabels?: number; yLabels?: number; labelSize?: number; titles?: number; titleY?: number; titleSize?: number;
}> = ({ n, sp, ox, oy, r, dotAt, rules = [], bands = [], dim, xLabels, yLabels, labelSize = 48, titles, titleY, titleSize = 48 }) => {
  const f = useCurrentFrame();
  const X = (a: number) => ox + a * sp;
  const Y = (b: number) => oy - b * sp;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {bands.map((bd, k) => {
          const o = ease(f, bd.at, 12) * (bd.end === undefined ? 1 : 1 - ease(f, bd.end, 12));
          if (o < 0.01) return null;
          return bd.idx.map((i) =>
            bd.kind === 'col' ? (
              <rect key={`${k}-${i}`} x={X(i) - sp / 2 + 3} y={Y(n - 1) - sp / 2 + 3} width={sp - 6} height={n * sp - 6} rx={sp / 3} fill={bd.color} fillOpacity={0.16 * o} stroke={bd.color} strokeOpacity={0.9 * o} strokeWidth={4} />
            ) : (
              <rect key={`${k}-${i}`} x={X(0) - sp / 2 + 3} y={Y(i) - sp / 2 + 3} width={n * sp - 6} height={sp - 6} rx={sp / 3} fill={bd.color} fillOpacity={0.16 * o} stroke={bd.color} strokeOpacity={0.9 * o} strokeWidth={4} />
            ),
          );
        })}
        {range(n).flatMap((b) =>
          range(n).map((a) => {
            const o = ease(f, dotAt(a, b), 8);
            if (o < 0.01) return null;
            const dm = dim ? ease(f, dim.at, 10) * (dim.end === undefined ? 1 : 1 - ease(f, dim.end, 10)) * (dim.keep(a, b) ? 0 : 1) : 0;
            const fill = rules.find((q) => q.kind === 'fill' && q.test(a, b));
            const ring = rules.find((q) => q.kind === 'ring' && q.test(a, b));
            const amb = rules.find((q) => q.kind === 'amber' && q.test(a, b));
            const stg = (q?: Rule) => (q ? ease(f, q.at + (q.stagger ?? 0) * (a + b * n), 8) : 0);
            const fp = stg(fill);
            const rp = stg(ring);
            const ap = stg(amb);
            const pulse = amb ? (f > amb.at && f - amb.at < 40 ? Math.abs(Math.sin(((f - amb.at) / 20) * Math.PI)) : 0) : 0;
            return (
              <g key={`${a}-${b}`} opacity={o * (1 - 0.8 * dm)}>
                {ap > 0.01 && <circle cx={X(a)} cy={Y(b)} r={r + 13 + 8 * pulse} fill="none" stroke={AMB} strokeWidth={6} opacity={ap} />}
                {rp > 0.01 && <circle cx={X(a)} cy={Y(b)} r={r + 6} fill="none" stroke={VIO} strokeWidth={6} opacity={rp} />}
                <circle cx={X(a)} cy={Y(b)} r={r} fill={fp > 0.5 ? fill?.color ?? GRN : DOT} />
              </g>
            );
          }),
        )}
      </svg>
      {xLabels !== undefined && range(n).map((a) => <Say key={`x${a}`} x={X(a)} y={oy + sp / 2 + 4} start={xLabels + a * 2} size={labelSize} color={BLU} center>{a}</Say>)}
      {yLabels !== undefined && range(n).map((b) => <Say key={`y${b}`} x={ox - sp / 2 - 22} y={Y(b) - labelSize / 2 - 4} start={yLabels + b * 2} size={labelSize} color={PNK} center>{b}</Say>)}
      {titles !== undefined && (
        <>
          <Say x={X((n - 1) / 2)} y={oy + sp / 2 + labelSize + 14} start={titles} size={titleSize} color={BLU} center>number of twos</Say>
          <div style={{ position: 'absolute', left: ox - sp / 2 - 22 - labelSize - 24, top: Y((n - 1) / 2), transform: 'translate(-50%, -50%) rotate(-90deg)', whiteSpace: 'nowrap', fontSize: titleSize, fontWeight: 800, color: PNK, opacity: ease(f, titleY ?? titles, 12) }}>number of fives</div>
        </>
      )}
    </>
  );
};

/** One equation whose pieces appear at their own frames. Start a piece with `{}` to keep the operator spacing. */
export const Parts: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; center?: boolean }> = ({ x, y, parts, size = 72, color = C.ink, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([tex, t], k) => (
        <span key={k} style={{ opacity: ease(f, t, 10) }}><Tex tex={tex} size={size} color={color} /></span>
      ))}
    </div>
  );
};

/** Empty "square?" / "cube?" stamps: a green square or a violet cube holding a question mark. */
export const Stamp: React.FC<{ kind: 'square' | 'cube'; size: number; pulse?: number }> = ({ kind, size, pulse }) => {
  const f = useCurrentFrame();
  const p = pulse === undefined ? 0 : f - pulse;
  const bump = p > 0 && p < 20 ? Math.sin((p / 20) * Math.PI) : 0;
  const col = kind === 'square' ? GRN : VIO;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ transform: `scale(${1 + 0.18 * bump})`, flex: '0 0 auto' }}>
      {kind === 'square' ? (
        <rect x={12} y={12} width={96} height={96} rx={8} fill={col} fillOpacity={0.12} stroke={col} strokeWidth={7} />
      ) : (
        <g fill={col} fillOpacity={0.12} stroke={col} strokeWidth={7} strokeLinejoin="round">
          <path d="M8 36 H84 V112 H8 Z" />
          <path d="M8 36 L34 8 H112 L84 36 Z" />
          <path d="M84 36 L112 8 V84 L84 112 Z" />
        </g>
      )}
      <text x={kind === 'square' ? 60 : 46} y={kind === 'square' ? 83 : 97} textAnchor="middle" fontSize={66} fontWeight={900} fill={col}>?</text>
    </svg>
  );
};

/** The question as a picture: num over d, then a square stamp or a cube stamp. */
export const Fig: React.FC<{ x: number; y: number; num: string; size: number; pulse?: [number, number]; center?: boolean }> = ({ x, y, num, size, pulse, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, display: 'flex', alignItems: 'center', gap: size * 0.4, whiteSpace: 'nowrap', fontSize: Math.max(48, size * 0.6), fontWeight: 800, color: C.muted }}>
    <Tex tex={`\\dfrac{${num}}{d}`} size={size} color={C.ink} />
    <span>=</span>
    <Stamp kind="square" size={size * 1.6} pulse={pulse?.[0]} />
    <span>or</span>
    <Stamp kind="cube" size={size * 1.6} pulse={pulse?.[1]} />
  </div>
);

/** A numbered pill that sits on a grid dot. */
export const ValuePill: React.FC<{ x: number; y: number; start: number; text: string; anchor?: 'c' | 'l' | 'r'; size?: number }> = ({ x, y, start, text, anchor = 'c', size = 48 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o < 0.01) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'l' ? '-20%' : '-80%';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%) scale(${0.7 + 0.3 * o})`, opacity: o, background: '#fff', border: `6px solid ${AMB}`, borderRadius: 999, padding: '2px 22px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', color: C.ink }}>
      {text}
    </div>
  );
};

/** Two overlapping bubbles (squares green, cubes violet). */
export const Bubbles: React.FC<{ cx: number; cy: number; r: number; start: number; end?: number; labels?: boolean; size?: number }> = ({ cx, cy, r, start, end, labels = true, size = 52 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const d = r * 0.75;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: o }}>
        <circle cx={cx - d} cy={cy} r={r} fill={GRN} fillOpacity={0.14} stroke={GRN} strokeWidth={7} />
        <circle cx={cx + d} cy={cy} r={r} fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={7} />
      </svg>
      {labels && (
        <>
          <Say x={cx - d - r * 0.2} y={cy - size * 0.7} start={start + 6} end={end} size={size} color={GRN} center>squares</Say>
          <Say x={cx + d + r * 0.2} y={cy - size * 0.7} start={start + 6} end={end} size={size} color={VIO} center>cubes</Say>
        </>
      )}
    </>
  );
};
