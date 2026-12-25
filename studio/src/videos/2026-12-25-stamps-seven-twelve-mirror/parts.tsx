import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-stamps-seven-twelve-mirror';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const OK = '#21c45d'; // can be made
export const RED = '#ef4343'; // gap
export const COIN7 = '#0cc281';
export const PURPLE = '#7b61ff';
export const GAP = '#e4e7ee';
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


export const NUM = (n: number) => n;
/** Can amount n be made from 7¢ and 12¢ stamps (a, b)? Same brute force as verify.py. */
export const payable = (n: number, a = 7, b = 12) => {
  for (let k = 0; k * b <= n; k++) if ((n - k * b) % a === 0) return true;
  return false;
};

/** A postage stamp with a perforated edge, label ≥ 48 px. (fx, fy) = where it flies in from, over `dur` frames from `start`. */
export const Stamp: React.FC<{ x: number; y: number; v: 7 | 12 | 5 | 8; start: number; end?: number; fx?: number; fy?: number; w?: number; h?: number; dur?: number; size?: number; ghost?: boolean }> = ({ x, y, v, start, end, fx, fy, w = 130, h = 88, dur = 16, size = 52, ghost }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  const p = ease(f, start, dur);
  const px = fx === undefined ? x : fx + (x - fx) * p;
  const py = fy === undefined ? y : fy + (y - fy) * p;
  const col = v === 12 || v === 8 ? PURPLE : COIN7;
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: w, height: h, boxSizing: 'border-box', opacity: o * (ghost ? 0.35 : 1), background: '#fff', border: `7px dashed ${col}`, borderRadius: 8, boxShadow: `0 6px 16px ${col}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: col, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {v}¢
    </div>
  );
};

export const Envelope: React.FC<{ x: number; y: number; label: string; start: number; w?: number; h?: number; color?: string; dashed?: boolean }> = ({ x, y, label, start, w = 560, h = 330, color = '#9aa1b2', dashed }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, background: C.card, border: `7px solid ${color}`, borderRadius: 20, boxShadow: '0 8px 26px rgba(30,40,80,0.10)' }}>
      <div style={{ position: 'absolute', left: 36, top: 26, fontSize: 104, fontWeight: 900, color: C.ink }}>{label}</div>
      {dashed && <div style={{ position: 'absolute', right: 26, top: 24, width: 130, height: 88, boxSizing: 'border-box', border: `6px dashed ${color}`, borderRadius: 8 }} />}
    </div>
  );
};

type Ring = { n: number; at: number; end?: number; color: string; w?: number };
/** Amount grid: cells n = cols*r + c for n < N. Colours per cell via frames (NEVER = not yet). */
export const GridView: React.FC<{
  cols: number; N: number; cw: number; ch: number; ox: number; oy: number; font?: number; nums?: boolean;
  show?: (r: number) => number; green?: (n: number) => number; red?: (n: number) => number; outRed?: (n: number) => number; grey?: (n: number) => number;
  dim?: (n: number) => number; rings?: Ring[]; bold?: number[];
}> = ({ cols, N, cw, ch, ox, oy, font = 48, nums = true, show = () => -999, green, red, outRed, grey, dim, rings = [] }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {range(N).map((n) => {
        const r = Math.floor(n / cols), c = n % cols;
        const o = ease(f, show(r), 10) * (dim ? 1 - 0.5 * ease(f, dim(n), 10) : 1);
        if (o <= 0) return null;
        const g = green ? ease(f, green(n), 12) : 0;
        const rd = red ? ease(f, red(n), 12) : 0;
        const orr = outRed ? ease(f, outRed(n), 12) : 0;
        const gr = grey ? ease(f, grey(n), 12) : 0;
        const x = ox + c * cw + 3, y = oy + r * ch + 3, w = cw - 6, h = ch - 6;
        const rx = Math.min(10, h / 4);
        const txt = rd > 0.5 ? '#b91c1c' : g > 0.5 ? '#13994a' : gr > 0.5 ? GAPTXT : '#555';
        return (
          <g key={n} opacity={o}>
            <rect x={x} y={y} width={w} height={h} rx={rx} fill={gr > 0 ? GAP : '#fff'} stroke="#d7dbe6" strokeWidth={3} />
            {orr > 0 && <rect x={x} y={y} width={w} height={h} rx={rx} fill="none" stroke={RED} strokeWidth={4} opacity={orr} />}
            {g > 0 && <rect x={x} y={y} width={w} height={h} rx={rx} fill="rgba(33,196,93,0.28)" stroke={OK} strokeWidth={4} opacity={g} />}
            {rd > 0 && <rect x={x} y={y} width={w} height={h} rx={rx} fill="rgba(239,67,67,0.22)" stroke={RED} strokeWidth={4} opacity={rd} />}
            {nums && <text x={ox + c * cw + cw / 2 - (rd > 0.5 ? 8 : 0)} y={oy + r * ch + ch / 2 + font * 0.35} textAnchor="middle" fontSize={font} fontWeight={800} fill={txt}>{n}</text>}
            {nums && rd > 0.3 && <path d={`M${x + w - 24} ${y + 8} l14 14 m0 -14 l-14 14`} stroke={RED} strokeWidth={4} strokeLinecap="round" opacity={rd} />}
          </g>
        );
      })}
      {rings.map((rg, i) => {
        const p = ease(f, rg.at, 10) * (rg.end === undefined ? 1 : 1 - ease(f, rg.end, 8));
        if (p <= 0) return null;
        const r = Math.floor(rg.n / cols), c = rg.n % cols;
        return <rect key={i} x={ox + c * cw - 1} y={oy + r * ch - 1} width={cw + 2} height={ch + 2} rx={12} fill="none" stroke={rg.color} strokeWidth={rg.w ?? 7} opacity={p} />;
      })}
    </Svg>
  );
};

/** Grid A: 7 columns, amounts 0..76. */
export const A = { cols: 7, N: 77, cw: 96, ch: 66, ox: 110, oy: 120 };
export const STARTER: Record<number, number> = { 0: 0, 5: 12, 3: 24, 1: 36, 6: 48, 4: 60, 2: 72 }; // column -> starter
export const STARTS = [0, 12, 24, 36, 48, 60, 72];
export const isGapA = (n: number) => n < STARTER[n % 7];
export const ax = (n: number) => A.ox + (n % 7) * A.cw;
export const ay = (n: number) => A.oy + Math.floor(n / 7) * A.ch;
/** Gaps above starter s (in the same column, smaller amounts). */
export const gapsAbove = (s: number) => range(Math.floor(s / 7)).map((i) => (s % 7) + 7 * i);

/** Short arrow centred in the gap between cell n and the cell below it (Grid A). */
export const DownArrow: React.FC<{ n: number; start: number; end?: number; color: string }> = ({ n, start, end, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x = ax(n) + A.cw / 2, y1 = ay(n) + 54, y2 = y1 + 25;
  return (
    <Svg o={o}>
      <line x1={x} y1={y1} x2={x} y2={y2 - 12} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <path d={`M${x - 14} ${y2 - 15} L${x} ${y2} L${x + 14} ${y2 - 15} Z`} fill={color} />
    </Svg>
  );
};

export const CHOICES = ['32', '33', '65', '66', '84'];
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; always?: boolean; greenAt?: number; greenIdx?: number }> = ({ x, y, start, size = 52, gap = 28, always, greenAt, greenIdx = 1 }) => {
  const f = useCurrentFrame();
  const g = greenAt === undefined ? 0 : ease(f, greenAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: i === greenIdx && g > 0 ? OK : C.card, color: i === greenIdx && g > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: i === greenIdx && g > 0 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const cardStyle: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' };
/** `hl` = frames at which the 3 phrases (stamps, range, cannot be made) are highlighted. */
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ ...cardStyle, left: x, top: y, width: w, fontSize: size }}>
    Using only <Hl on={hl[0] ?? NEVER}>7-cent and 12-cent stamps</Hl>, how many <Hl on={hl[1] ?? NEVER}>amounts from 1 to 100 cents, inclusive</Hl>, <Hl on={hl[2] ?? NEVER}>cannot be made</Hl>?
  </div>
);
export const VariantCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ ...cardStyle, left: x, top: y, width: w, fontSize: size }}>
    With only <Hl on={hl[0] ?? NEVER}>5-cent and 8-cent stamps</Hl>, how many amounts from 1 to <Hl on={hl[1] ?? NEVER}>20</Hl> cents, inclusive, cannot be made?
  </div>
);
