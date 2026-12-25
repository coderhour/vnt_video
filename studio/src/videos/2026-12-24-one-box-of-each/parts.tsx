import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-one-box-of-each';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const OK = '#21c45d'; // payable
export const RED = '#ef4343'; // last gap
export const TEAL = '#0cc281';
export const PURPLE = '#7b61ff';
export const GAP = '#e4e7ee';
export const OKTXT = '#13994a';
export const GAPTXT = '#9aa1b2';

export const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>{children}</svg>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 900, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string }> = ({ x, y, tex, start, end, size = 56, color, w, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `5px solid ${box}`, background: `${box}18`, borderRadius: 16, padding: '0 16px', width: w ? w : undefined } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: C.card, border: color ? `5px solid ${color}` : undefined, borderRadius: 24, padding: '12px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Round coin (HTML) with a label, centred at (x, y). */
export const Coin: React.FC<{ x: number; y: number; r: number; color: string; label: string; start: number; end?: number; size?: number; pulse?: number; o?: number }> = ({ x, y, r, color, label, start, end, size, pulse, o: oo = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8)) * oo;
  if (s <= 0.01) return null;
  const pl = pulse === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - pulse) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, border: '6px solid rgba(255,255,255,0.55)', boxShadow: `0 8px 22px ${color}66`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size ?? r * 0.85, fontWeight: 900, transform: `scale(${s * (1 + 0.14 * pl)})`, boxSizing: 'border-box' }}>
      {label}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Reveal: React.FC<{ x: number; y: number; w: number; tex: string; start: number; chimeAt: number; size?: number }> = ({ x, y, w, tex, start, chimeAt, size = 80 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, width: w, height: size * 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', background: OK, color: '#fff', borderRadius: 28, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          <Tex tex={tex} size={size} color="#fff" />
        </div>
      )}
    </>
  );
};


export const CHOICES = ['33', '49', '51', '52', '67'];
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; always?: boolean; lit?: number; litAt?: number }> = ({ x, y, start, size = 52, gap = 28, always, lit, litAt = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const on = i === lit ? ease(f, litAt, 10) : 0;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const CARD: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' };
/** hl = frames for [box sizes, every box full, at least one of each, 1 to 100, not]. */
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ ...CARD, left: x, top: y, width: w, fontSize: size }}>
    A shop&apos;s boxes hold <Hl on={hl[0] ?? NEVER}>exactly 7 books or exactly 12 books</Hl>. <Hl on={hl[1] ?? NEVER}>Every box must be full</Hl>, and every order must use <Hl on={hl[2] ?? NEVER}>at least one box of each size</Hl>. For how many order sizes <Hl on={hl[3] ?? NEVER}>from 1 to 100</Hl> can the order <Hl on={hl[4] ?? NEVER}>not</Hl> be packed this way?
  </div>
);
export const VariantCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ ...CARD, left: x, top: y, width: w, fontSize: size }}>
    A bakery packs muffins in full <Hl on={hl[0] ?? NEVER}>boxes of 5 and boxes of 8</Hl>. Every order uses <Hl on={hl[1] ?? NEVER}>at least one box of each</Hl>. For how many order sizes <Hl on={hl[2] ?? NEVER}>from 1 to 50</Hl> can the order <Hl on={hl[3] ?? NEVER}>not</Hl> be packed?
  </div>
);

/** A box of n items: width n * k. */
export const Box: React.FC<{ x: number; y: number; n: number; color: string; k?: number; h?: number; start?: number; end?: number; dashed?: boolean; label?: string; size?: number; plain?: boolean }> = ({ x, y, n, color, k = 15, h = 90, start = 0, end, dashed, label, size, plain }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: n * k, height: h, boxSizing: 'border-box', opacity: o, borderRadius: Math.min(16, h / 4), background: dashed ? 'transparent' : color, border: dashed ? `5px dashed ${color}` : plain ? '3px solid #fff' : '4px solid rgba(255,255,255,0.55)', color: dashed ? color : '#fff', fontSize: size ?? Math.max(48, h * 0.55), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: dashed || plain ? undefined : `0 6px 16px ${color}55`, whiteSpace: 'nowrap' }}>
      {plain ? '' : (label ?? n)}
    </div>
  );
};

/** A few books standing in a row. */
export const Books: React.FC<{ x: number; y: number; n: number; start: number; h?: number }> = ({ x, y, n, start, h = 110 }) => {
  const f = useCurrentFrame();
  const cols = [TEAL, PURPLE, '#f59f0a', '#3c83f6', RED];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const o = ease(f, start + i * 3, 8);
        return <div key={i} style={{ position: 'absolute', left: x + i * 36, top: y + (h - (h - (i % 3) * 14)), width: 28, height: h - (i % 3) * 14, background: cols[i % 5], borderRadius: 5, opacity: o, border: '3px solid rgba(255,255,255,0.5)', boxSizing: 'border-box' }} />;
      })}
    </>
  );
};

// ---------------------------------------------------------------- leftover grid
/** R rows, M columns; value = r + R*c; marks are the multiples of M. Blank spots beyond `max`. */
export const markCol = (r: number, R: number, M: number) => {
  for (let c = 0; c < M; c++) if ((r + R * c) % M === 0) return c;
  return -1;
};
type CellFn = (r: number, c: number) => number;
export type GridProps = {
  R: number; M: number; cw: number; ch: number; x0: number; y0: number; max: number; fs?: number;
  show?: number; markAt?: (v: number) => number; greenAt?: CellFn; greenEnd?: number; redAt?: CellFn; allGreenAt?: CellFn;
  rings?: { r: number; c: number; at: number; end?: number; color?: string }[];
  xs?: { r: number; c: number; at: number }[];
};
export const LGrid: React.FC<GridProps> = ({ R, M, cw, ch, x0, y0, max, fs = 48, show = -999, markAt = () => NEVER, greenAt, greenEnd, redAt, allGreenAt, rings = [], xs = [] }) => {
  const f = useCurrentFrame();
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < R; r++) {
    const mc = markCol(r, R, M);
    for (let c = 0; c < M; c++) {
      const v = r + R * c;
      if (v > max) continue;
      const o = ease(f, show + r * 6 + c * 1, 10);
      if (o <= 0) continue;
      const x = x0 + c * cw, y = y0 + r * ch;
      const mk = ease(f, markAt(v), 10);
      const gr = Math.max(greenAt ? ease(f, greenAt(r, c), 10) * (greenEnd === undefined ? 1 : 1 - ease(f, greenEnd, 12)) : 0, allGreenAt && c >= mc ? ease(f, allGreenAt(r, c), 12) : 0);
      const rd = redAt && c < mc ? ease(f, redAt(r, c), 12) : 0;
      cells.push(
        <g key={v} opacity={o}>
          <rect x={x + 3} y={y + 3} width={cw - 6} height={ch - 6} rx={10} fill="#fff" stroke="#d7dbe6" strokeWidth={3} />
          {gr > 0 && <rect x={x + 3} y={y + 3} width={cw - 6} height={ch - 6} rx={10} fill="rgba(33,196,93,0.25)" stroke={OK} strokeWidth={4} opacity={gr} />}
          {rd > 0 && <rect x={x + 3} y={y + 3} width={cw - 6} height={ch - 6} rx={10} fill="rgba(239,67,67,0.22)" stroke={RED} strokeWidth={4} opacity={rd} />}
          {mk > 0 && <rect x={x + 3} y={y + 3} width={cw - 6} height={ch - 6} rx={10} fill={PURPLE} opacity={mk} />}
          <text x={x + cw / 2} y={y + ch / 2 + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={800} fill={mk > 0.5 ? '#fff' : gr > 0.5 ? OKTXT : rd > 0.5 ? '#c42b2b' : '#555'}>{v}</text>
        </g>,
      );
    }
  }
  return (
    <Svg>
      {cells}
      {rings.map((rg, i) => {
        const p = ease(f, rg.at, 10) * (rg.end === undefined ? 1 : 1 - ease(f, rg.end, 8));
        if (p <= 0) return null;
        return <rect key={i} x={x0 + rg.c * cw + 1} y={y0 + rg.r * ch + 1} width={cw - 2} height={ch - 2} rx={12} fill="none" stroke={rg.color ?? '#f59f0a'} strokeWidth={8} opacity={p} />;
      })}
      {xs.map((x, i) => {
        const p = ease(f, x.at, 8);
        if (p <= 0) return null;
        const cx = x0 + x.c * cw + cw - 20, cy = y0 + x.r * ch + 20;
        return <path key={i} d={`M${cx - 9} ${cy - 9} l18 18 m0 -18 l-18 18`} stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={p} />;
      })}
    </Svg>
  );
};
