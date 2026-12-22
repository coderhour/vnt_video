import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-one-clean-cut';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const CUT = '#0cc281'; // clean cut (green dashed)
export const PUR = '#7b61ff'; // blocks / brackets
export const RED = C.red;
export const NAVY = '#1e3a8a';

// ---------------------------------------------------------------- generic bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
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

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** One KaTeX expression that fades in (and optionally out). */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, transformOrigin: 'left center' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

/** Chime at a frame (end of an answer line). */
export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------------------------------------------------------------- cards
export type Geo = { x0: number; y: number; w: number; pitch: number };
export const STD: Geo = { x0: 410, y: 300, w: 150, pitch: 190 };
export const mk = (x0: number, y: number, w: number, pitch?: number): Geo => ({ x0, y, w, pitch: pitch ?? Math.round(w * 1.267) });
export const cardX = (g: Geo, i: number) => g.x0 + g.pitch * i;
export const gapX = (g: Geo, k: number) => g.x0 + g.pitch * k - (g.pitch - g.w) / 2; // gap after k cards
export const cardH = (g: Geo) => Math.round(g.w * 1.4);
export const rowEnd = (g: Geo, n: number) => g.x0 + g.pitch * (n - 1) + g.w;

export const PCard: React.FC<{ v: string | number; x: number; y: number; w?: number; start?: number; end?: number; fill?: string; border?: string; o?: number; dash?: boolean }> = ({ v, x, y, w = 150, start = -999, end, fill = '#fff', border = NAVY, o = 1, dash }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  const op = Math.min(1, s * 1.5) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: w * 1.4, boxSizing: 'border-box', borderRadius: w * 0.1, border: `${Math.max(3, Math.round(w * 0.027))}px ${dash ? 'dashed' : 'solid'} ${border}`, background: fill, opacity: op, transform: `scale(${Math.min(1.08, s)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: w * 0.64, fontWeight: 900, color: C.ink, boxShadow: dash ? 'none' : '0 4px 14px rgba(30,40,80,0.10)' }}>
      {v}
    </div>
  );
};

export const CardRow: React.FC<{ g: Geo; vals: (string | number)[]; start: (i: number) => number; end?: number; o?: number; tint?: (i: number) => { fill?: string; border?: string } | undefined }> = ({ g, vals, start, end, o = 1, tint }) => (
  <>
    {vals.map((v, i) => {
      const t = tint?.(i);
      return <PCard key={i} v={v} x={cardX(g, i)} y={g.y} w={g.w} start={start(i)} end={end} o={o} fill={t?.fill} border={t?.border} />;
    })}
  </>
);

export const Slots: React.FC<{ g: Geo; n: number; start?: number; end?: number }> = ({ g, n, start = -999, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {range(n).map((i) => <rect key={i} x={cardX(g, i)} y={g.y} width={g.w} height={cardH(g)} rx={g.w * 0.1} fill="#fff" fillOpacity={0.5} stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" />)}
    </svg>
  );
};

/** Green dashed clean-cut line through the gap after k cards. */
export const CutLine: React.FC<{ g: Geo; k: number; start: number; end?: number; o?: number }> = ({ g, k, start, end, o = 1 }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 14);
  const op = (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (a <= 0 || op <= 0) return null;
  const x = gapX(g, k);
  const y1 = g.y - 24;
  const y2 = g.y + cardH(g) + 24;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080}>
      <line x1={x} y1={y1} x2={x} y2={y1 + (y2 - y1) * a} stroke={CUT} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />
    </svg>
  );
};

/** Red cross at the gap after k cards (a failing gap). */
export const Xmark: React.FC<{ g: Geo; k: number; start: number; end?: number; size?: number }> = ({ g, k, start, end, size = 56 }) => (
  <Mk x={gapX(g, k) - size / 2} y={g.y + cardH(g) + 30} ok={false} start={start} end={end} size={size} />
);

/** Purple bracket from x1 to x2 at y, label centred under it. */
export const Brk: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; label?: string; color?: string; size?: number }> = ({ x1, x2, y, start, end, label, color = PUR, size = 48 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const a = ease(f, start, 14);
  if (o <= 0) return null;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <path d={`M ${x1} ${y - 16} V ${y} H ${x1 + (x2 - x1) * a} ${a >= 0.99 ? `V ${y - 16}` : ''}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label && <Lbl x={(x1 + x2) / 2} y={y + 10} start={start + 6} end={end} color={color} size={size} w={Math.max(420, x2 - x1)} align="center" weight={900}>{label}</Lbl>}
    </>
  );
};

// ---------------------------------------------------------------- blocks (a row split by one cut)
export type Blk = { t: string; w: number; k: 'n' | 'p' | 'q' };
export const BlockRow: React.FC<{ x: number; y: number; blocks: Blk[]; start: number; end?: number; h?: number; gap?: number; cutAfter?: number }> = ({ x, y, blocks, start, end, h = 84, gap = 44, cutAfter = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  let cx = x;
  const els = blocks.map((b, i) => {
    const left = cx;
    cx += b.w + gap;
    const st: React.CSSProperties = b.k === 'p' ? { background: 'rgba(123,97,255,0.14)', border: `5px solid ${PUR}` } : b.k === 'q' ? { background: 'rgba(255,255,255,0.6)', border: `5px dashed ${C.muted}`, color: C.muted } : { background: '#fff', border: `5px solid ${NAVY}` };
    return (
      <div key={i} style={{ position: 'absolute', left, top: 0, width: b.w, height: h, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', ...st }}>{b.t}</div>
    );
  });
  const cutX = x + blocks.slice(0, cutAfter + 1).reduce((a, b) => a + b.w, 0) + cutAfter * gap + gap / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, height: h, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {els}
      <svg style={{ position: 'absolute', left: 0, top: -12 }} width={1920} height={h + 24}>
        <line x1={cutX} y1={0} x2={cutX} y2={h + 24} stroke={CUT} strokeWidth={7} strokeDasharray="12 9" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------- cut-free table (right panel)
export const CutTable: React.FC<{ start?: number; vals: number[]; hl?: { row: number; t: number; end?: number }[]; dim?: number[] }> = ({ start = -999, vals, hl = [], dim = [] }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const data = [1, 1, 3, 13, 71];
  return (
    <div style={{ position: 'absolute', left: 1300, top: 120, width: 520, height: 580, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${PUR}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ position: 'absolute', left: 0, top: 14, width: 510, textAlign: 'center', fontSize: 46, fontWeight: 900, color: PUR }}>cut-free orders</div>
      {data.map((v, i) => {
        const known = ease(f, vals[i], 10);
        const h = hl.reduce((a, x) => (x.row === i ? Math.max(a, win(f, x.t, x.end)) : a), 0);
        return (
          <div key={i} style={{ position: 'absolute', left: 20, top: 90 + i * 96, width: 470, height: 84, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', background: h > 0 ? `rgba(12,194,129,${0.22 * h})` : '#f6f7fb', border: `5px solid ${h > 0 ? CUT : 'transparent'}`, opacity: dim.includes(i) ? 0.35 : 1, transform: `scale(${1 + 0.04 * h})` }}>
            <span style={{ fontSize: 48, fontWeight: 800 }}>{i + 1} {i === 0 ? 'card' : 'cards'} →</span>
            {known > 0 ? <span style={{ fontSize: 64, fontWeight: 900, color: PUR, transform: `scale(${0.7 + 0.3 * known})`, opacity: known }}>{v}</span> : <span style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>?</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- question card + choices
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; o?: number }> = ({ x, y, w, size, hl = [], o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    <Tex tex="6" size={size} /> cards numbered <Tex tex="1" size={size} /> to <Tex tex="6" size={size} /> are laid in a row in some order. A <Hl on={hl[0] ?? NEVER}>gap between two neighboring cards</Hl> is a{' '}
    <Hl on={hl[1] ?? NEVER}>clean cut</Hl> if every card to the left of the gap is smaller than every card to the right of it. For how many of the <Tex tex="720" size={size} /> orders is there <Hl on={hl[2] ?? NEVER}>exactly one clean cut</Hl>?
  </div>
);

export const CHOICES = [93, 168, 177, 259, 461];
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number; always?: boolean }> = ({ x, y, start, size = 44, gap = 20, green, greenT = NEVER, always }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: isG ? `scale(${1 + 0.1 * Math.sin(Math.min(1, g) * Math.PI)})` : undefined }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
