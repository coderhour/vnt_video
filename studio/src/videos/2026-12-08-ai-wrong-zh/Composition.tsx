import { AbsoluteFill, Audio, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { createContext, useContext } from 'react';
import { clamp, ease, fadeUp, pop, range, mulberry32 } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import { AI, AIPanel, AIThumbFrame, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';

// "The Math Inside AI" ep 12 (season finale): when AI gets it wrong. English and Chinese share this file (`ZH`): the zh
// twin's Composition.tsx is this file with ZH = true (every on-screen word is `t(en, zh)`).
const ZH = true; // @@ZH
export const SLUG = '2026-12-08-ai-wrong-zh'; // @@SLUG
const FONT = ZH ? ZH_FONT : NUNITO;
const t = <A, B = A>(en: A, zh: B): A | B => (ZH ? zh : en);
const A_ = (n: string) => staticFile(`${SLUG}/${n}`);
export const HUSKY = A_('husky-snow.jpg');
export const HUSKY_THUMB = A_('husky-thumb.jpg');
export const SNOW_MASK = A_('snow-mask.png');
export const SNOW_MASK_THUMB = A_('snow-mask-thumb.png');
const WOLF_SNOW = A_('wolf-snow.jpg'), WOLF_GRASS = A_('wolf-grass.jpg'), HUSKY_GRASS = A_('husky-grass.jpg'), BEAN = A_('bean.jpg');

const CHIME = A_('sfx/fs-541985.mp3'); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = A_('sfx/fs-668355.mp3');
const INF = 1e9;
export const OK = '#21c45d', NO = '#ef4343', NO_L = '#ff7a7a', SOFT = '#c9d2ff';
export const WOLF_C = '#f59f0a', HUSKY_C = '#3c83f6';

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; glow?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 64, color = '#fff', weight = 900, center = true, glow = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.1, fontSize: size, fontWeight: weight, color,
      textShadow: glow ? `0 0 24px ${color}99` : undefined, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** Dark full-screen scene (the AI's view). */
const Dark: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = true, out = true, children }) => {
  const f = useCurrentFrame();
  const o = (inn ? ease(f, 0, 10) : 1) * (out ? 1 - ease(f, scene.frames - 10, 10) : 1);
  return <AbsoluteFill style={{ opacity: o }}><AIPanel style={{ fontFamily: FONT }}>{children}</AIPanel></AbsoluteFill>;
};
/** A dark panel that fades in at `from` and out at `to` inside a light scene. */
const DarkWin: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 12) * (1 - ease(f, to - 10, 10));
  return <AbsoluteFill style={{ opacity: o }}><AIPanel style={{ fontFamily: FONT }}>{children}</AIPanel></AbsoluteFill>;
};
const DarkCard: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)',
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

// ---------------- marks, tags, icons (exported: the short reuses them) ----------------
export const ResultMark: React.FC<{ ok: boolean; size: number }> = ({ ok, size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}>
    <circle cx={50} cy={50} r={48} fill={ok ? OK : NO} />
    {ok ? <path d="M26 52 L43 69 L75 32" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M30 30 L70 70 M70 30 L30 70" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" />}
  </svg>
);

/** The rule's answer as a pill: "wolf" amber, "husky" blue. */
export const Tag: React.FC<{ kind: 'wolf' | 'husky'; size?: number; glow?: boolean; upper?: boolean; style?: React.CSSProperties }> = ({ kind, size = 36, glow = false, upper = false, style }) => (
  <div style={{ fontFamily: FONT, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: kind === 'wolf' ? WOLF_C : HUSKY_C, color: '#fff', borderRadius: 999, padding: `${size * 0.08}px ${size * 0.6}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', textTransform: upper ? 'uppercase' : undefined,
    boxShadow: glow ? `0 0 ${size * 0.8}px ${kind === 'wolf' ? AI.amber : '#7aa8ff'}` : '0 3px 10px rgba(30,40,80,0.18)', border: glow ? `${Math.max(3, size / 14)}px solid ${kind === 'wolf' ? '#ffe3a3' : '#c4d8ff'}` : undefined, ...style }}>{kind === 'wolf' ? t('wolf', '狼') : t('husky', '哈士奇')}</div>
);

/** A flat photo card: an animal head on a snow (white) or grass (green) strip. Not a photo. */
export const CardArt: React.FC<{ animal: 'wolf' | 'husky'; ground: 'snow' | 'grass'; size: number }> = ({ animal, ground, size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.12, overflow: 'hidden', border: '3px solid #d9deea', boxSizing: 'border-box', background: '#fff' }}>
    <svg width={size - 6} height={size - 6} viewBox="0 0 150 150">
      <rect width={150} height={150} fill={ground === 'snow' ? '#c5d0e6' : '#cfe8ff'} />
      <rect y={104} width={150} height={46} fill={ground === 'snow' ? '#ffffff' : '#5fc455'} />
      {ground === 'snow' ? [[14, 118], [40, 136], [70, 124], [104, 138], [128, 120], [22, 18], [128, 24], [60, 12], [118, 60], [10, 70]].map(([x, y], i) => <g key={i} stroke={i < 5 ? '#aebbd8' : '#fff'} strokeWidth={3} strokeLinecap="round"><path d={`M${x - 5} ${y} H${x + 5} M${x} ${y - 5} V${y + 5} M${x - 3.5} ${y - 3.5} L${x + 3.5} ${y + 3.5} M${x + 3.5} ${y - 3.5} L${x - 3.5} ${y + 3.5}`} /></g>)
        : [[10, 112], [30, 124], [52, 112], [78, 130], [100, 114], [124, 128], [140, 112]].map(([x, y], i) => <path key={i} d={`M${x} ${y + 14} L${x - 4} ${y} L${x + 2} ${y + 10} L${x + 6} ${y - 2} L${x + 8} ${y + 14}`} fill="#3f9f43" />)}
      {animal === 'wolf' ? (
        <g>
          <polygon points="36,56 42,14 68,40" fill="#6f7886" /><polygon points="114,56 108,14 82,40" fill="#6f7886" />
          <polygon points="42,48 45,26 58,40" fill="#a98f78" /><polygon points="108,48 105,26 92,40" fill="#a98f78" />
          <ellipse cx={75} cy={76} rx={42} ry={36} fill="#8b93a1" />
          <ellipse cx={46} cy={92} rx={17} ry={13} fill="#d9b98a" /><ellipse cx={104} cy={92} rx={17} ry={13} fill="#d9b98a" />
          <ellipse cx={75} cy={94} rx={19} ry={14} fill="#cfae80" />
          <circle cx={75} cy={86} r={6} fill="#222" />
          <ellipse cx={57} cy={68} rx={7} ry={5.5} fill="#f5a60a" /><ellipse cx={93} cy={68} rx={7} ry={5.5} fill="#f5a60a" />
          <circle cx={57} cy={68} r={2.6} fill="#222" /><circle cx={93} cy={68} r={2.6} fill="#222" />
        </g>
      ) : (
        <g>
          <polygon points="36,56 42,14 68,40" fill="#5f6775" /><polygon points="114,56 108,14 82,40" fill="#5f6775" />
          <polygon points="42,48 45,26 58,40" fill="#fff" /><polygon points="108,48 105,26 92,40" fill="#fff" />
          <ellipse cx={75} cy={76} rx={42} ry={36} fill="#6d7584" />
          <path d="M75 52 C65 66 64 76 70 82 H80 C86 76 85 66 75 52 Z" fill="#fff" />
          <ellipse cx={55} cy={92} rx={22} ry={17} fill="#fff" /><ellipse cx={95} cy={92} rx={22} ry={17} fill="#fff" />
          <ellipse cx={75} cy={96} rx={16} ry={12} fill="#fff" />
          <circle cx={75} cy={88} r={6} fill="#222" />
          <circle cx={57} cy={70} r={6.5} fill="#5fb4ff" /><circle cx={93} cy={70} r={6.5} fill="#5fb4ff" />
          <circle cx={57} cy={70} r={2.6} fill="#123" /><circle cx={93} cy={70} r={2.6} fill="#123" />
        </g>
      )}
    </svg>
  </div>
);

/** A card with its word label (or the rule's tag) underneath, and an optional ✓ / ✗ on its corner. */
export const PhotoCard: React.FC<{ animal: 'wolf' | 'husky'; ground: 'snow' | 'grass'; size?: number; label?: boolean; tag?: 'wolf' | 'husky' | null; ok?: boolean | null; dim?: number }> = ({ animal, ground, size = 150, label = true, tag = null, ok = null, dim = 1 }) => (
  <div style={{ width: size, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: dim }}>
    <div style={{ position: 'relative' }}>
      <CardArt animal={animal} ground={ground} size={size} />
      {ok !== null && <div style={{ position: 'absolute', right: -10, top: -12 }}><ResultMark ok={ok} size={size * 0.34} /></div>}
    </div>
    <div style={{ height: 44, marginTop: 6, display: 'flex', alignItems: 'center' }}>
      {tag ? <Tag kind={tag} size={32} /> : label ? <span style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{animal === 'wolf' ? t('wolf', '狼') : t('husky', '哈士奇')}</span> : null}
    </div>
  </div>
);

/** The AI's view of a photo: dimmed, desaturated, only the snow (through the mask) glowing. */
export const AIViewPhoto: React.FC<{ src?: string; mask?: string; size: number; glow?: number; radius?: number; style?: React.CSSProperties }> = ({ src = HUSKY, mask = SNOW_MASK, size, glow = 1, radius, style }) => (
  <div style={{ position: 'relative', width: size, height: size, overflow: 'hidden', borderRadius: radius ?? size * 0.04, background: AI.bg0, ...style }}>
    <Img src={src} style={{ width: size, height: size, objectFit: 'cover', filter: 'grayscale(1) brightness(0.3) contrast(1.15)' }} />
    <div style={{ position: 'absolute', inset: 0, background: 'rgb(150,255,215)', WebkitMaskImage: `url(${mask})`, WebkitMaskSize: '100% 100%', opacity: 0.85 * glow, filter: 'drop-shadow(0 0 14px rgba(125,249,198,0.9))' }} />
  </div>
);

/** The photo in colour; its right half turns into the AI view behind a glowing scan line that sweeps left to right (p 0..1). */
export const ScanPhoto: React.FC<{ src?: string; mask?: string; size: number; p: number; radius?: number; glow?: number }> = ({ src = HUSKY, mask = SNOW_MASK, size, p, radius, glow = 1 }) => {
  const x0 = size / 2, edge = x0 + x0 * p;
  return (
    <div style={{ position: 'relative', width: size, height: size, borderRadius: radius ?? size * 0.04, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }}>
      <Img src={src} style={{ position: 'absolute', width: size, height: size, objectFit: 'cover' }} />
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${size - edge}px 0 ${x0}px)` }}>
        <AIViewPhoto src={src} mask={mask} size={size} radius={0} glow={glow} />
      </div>
      {p > 0 && <div style={{ position: 'absolute', left: x0 - 2, top: 0, width: 4, height: size, background: AI.glow, boxShadow: `0 0 16px 3px ${AI.glow}`, opacity: 0.9 }} />}
      {p > 0 && p < 1 && <div style={{ position: 'absolute', left: edge - 3, top: 0, width: 6, height: size, background: AI.glow, boxShadow: `0 0 24px 6px ${AI.glow}` }} />}
    </div>
  );
};

/** The big amber WOLF pill with a leader line to the snow (x, y = the pill's top-left; the leader ends at (tx, ty)). */
export const WolfPill: React.FC<{ x: number; y: number; tx: number; ty: number; start: number; size?: number; kind?: 'wolf' | 'husky'; still?: boolean }> = ({ x, y, tx, ty, start, size = 84, kind = 'wolf', still = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = size * (ZH ? 2.4 : 2.9), h = size * 1.3;
  const draw = still ? 1 : ease(f, start + 4, 14), sc = still ? 1 : pop(f, start), op = still ? 1 : ease(f, start, 6);
  const sx = x + w / 2, sy = y + h;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={sx} y1={sy} x2={sx + (tx - sx) * draw} y2={sy + (ty - sy) * draw} stroke={AI.amber} strokeWidth={Math.max(4, size / 14)} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
        <circle cx={tx} cy={ty} r={size / 7} fill={AI.amber} opacity={draw} style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
      </svg>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${sc})`, opacity: op, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tag kind={kind} size={size} glow upper /></div>
    </>
  );
};

/** Score meter: a 0–100 % bar with the score big above it; `ghost` = a faint marker (the old score), `coin` = the 50 % coin tick. */
export const ScoreMeter: React.FC<{ x: number; y: number; w: number; pct: number; text: string; color?: string; ghost?: number; coin?: number; label?: string; dark?: boolean; start?: number }> = ({ x, y, w, pct, text, color = OK, ghost, coin, label, dark = false, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const H = 64, ink = dark ? '#fff' : C.ink, soft = dark ? SOFT : C.muted;
  const X = (p: number) => (p / 100) * w;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, start, 10) }}>
      <div style={{ textAlign: 'center', fontSize: 120, fontWeight: 900, color, lineHeight: 1, height: 130, textShadow: dark ? `0 0 24px ${color}88` : undefined, whiteSpace: 'nowrap' }}>{text}</div>
      {label && <div style={{ textAlign: coin !== undefined ? 'left' : 'center', fontSize: 44, fontWeight: 800, color: soft, height: 56, whiteSpace: 'nowrap' }}>{label}</div>}
      <div style={{ position: 'relative', height: H, borderRadius: H / 2, background: dark ? 'rgba(255,255,255,0.12)' : '#e3e6ee', marginTop: label ? 16 : 20 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: Math.max(H, X(pct)), borderRadius: H / 2, background: color, boxShadow: `0 0 20px ${color}77` }} />
        {ghost !== undefined && <div style={{ position: 'absolute', left: X(ghost) - 4, top: -14, width: 8, height: H + 28, borderRadius: 4, background: soft, opacity: 0.8 }} />}
        {coin !== undefined && (
          <>
            <div style={{ position: 'absolute', left: X(coin) - 5, top: -14, width: 10, height: H + 28, borderRadius: 5, background: AI.amber, boxShadow: `0 0 14px ${AI.amber}` }} />
            <svg width={64} height={64} viewBox="0 0 100 100" style={{ position: 'absolute', left: X(coin) - 32, top: H + 14 }}><circle cx={50} cy={50} r={44} fill="#ffd45e" stroke="#e0a010" strokeWidth={8} /><circle cx={50} cy={50} r={30} fill="none" stroke="#e0a010" strokeWidth={5} /><path d="M34 52 L46 64 L68 38" stroke="#b97a00" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div style={{ position: 'absolute', left: X(coin) + 44, top: H + 22, fontSize: 36, fontWeight: 800, color: dark ? AI.amber : '#b97a00', whiteSpace: 'nowrap' }}>{t('coin flip ≈ 50 %', '抛硬币 ≈ 50%')}</div>
          </>
        )}
      </div>
      <div style={{ position: 'relative', height: 50, marginTop: 6 }}>
        {[0, 50, 100].filter((p) => !(p === 50 && coin !== undefined)).map((p) => <div key={p} style={{ position: 'absolute', left: X(p), transform: 'translateX(-50%)', fontSize: 36, fontWeight: 800, color: soft, whiteSpace: 'nowrap' }}>{p} %</div>)}
      </div>
    </div>
  );
};

/** Digit-free "pause" ring (the countdown digits would read as answers next to "what number?"). */
export const RingTimer: React.FC<{ scene: Scene; seconds: number; x: number; y: number }> = ({ scene, seconds, x, y }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = scene.frames - seconds * fps;
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * fps)));
  const R = 150, circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x - 230, top: y - 260, width: 460, textAlign: 'center', ...fadeUp(f, 0) }}>
      <div style={{ fontSize: 64, fontWeight: 900, marginBottom: 20 }}>{t(<>Pause &amp; try it<span style={{ color: C.primary }}>!</span></>, <>暂停，试一试<span style={{ color: C.primary }}>！</span></>)}</div>
      <svg width={460} height={380} viewBox="-230 -190 460 380">
        <circle r={R} fill={C.card} stroke={C.line} strokeWidth={22} />
        <circle r={R} fill="none" stroke={C.primary} strokeWidth={22} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
        <path d="M0 -80 V0 L48 30" stroke={C.muted} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {range(seconds).map((i) => <Sequence key={i} from={start + i * fps} durationInFrames={10} layout="none"><Audio src={TICK} volume={0.2} /></Sequence>)}
    </div>
  );
};

// ---------------- the plant data (verify.py) and chart (ep 5's look, y from −2 so "below zero" is visible) ----------------
const DATA: [number, number][] = [[1, 3], [2, 4], [3, 7], [4, 10]];
const fA = (d: number) => 2 * d + 1;
/** the wiggly curve: the cubic through the four dots */
export const wiggle = (d: number) => (-d * d * d + 9 * d * d - 17 * d + 18) / 3;
const Y_MIN = -2, Y_MAX = 14;
type Rect = { l: number; t: number; r: number; b: number };
type PT = { X: (d: number) => number; Y: (v: number) => number; xMax: number };
const RECT: Rect = { l: 330, t: 140, r: 1780, b: 740 };
const mk = (rect: Rect, xMax = 5, yMax = Y_MAX, yMin = Y_MIN): PT => ({ X: (d) => rect.l + (d / xMax) * (rect.r - rect.l), Y: (v) => rect.b - ((v - yMin) / (yMax - yMin)) * (rect.b - rect.t), xMax });
const PCtx = createContext<PT>(mk(RECT));
type Tick = { v: number; label: string; op?: number };
const dayTicks = (n: number, op = 1): Tick[] => range(n).map((i) => ({ v: i + 1, label: ZH ? `第${i + 1}天` : `day ${i + 1}`, op }));
const CM_TICKS: Tick[] = range(9).map((i) => ({ v: i * 2 - 2, label: i === 1 ? '0 cm' : String(i * 2 - 2) }));

const Chart: React.FC<{ rect?: Rect; xMax?: number; fs?: number; start?: number; xTicks?: Tick[]; yTicks?: Tick[]; yTitle?: string; opacity?: number; yMin?: number; yMax?: number; children?: React.ReactNode }> = ({
  rect = RECT, xMax = 5, fs = 30, start = 0, xTicks = dayTicks(5), yTicks = CM_TICKS, yTitle = 'cm', opacity = 1, yMin = Y_MIN, yMax = Y_MAX, children,
}) => {
  const f = useCurrentFrame();
  const P = mk(rect, xMax, yMax, yMin);
  const p = ease(f, start, 26);
  if (f < start) return null;
  const { l, t: tt, r, b } = rect;
  const ax = { stroke: '#aab4d8', strokeWidth: Math.max(3, fs / 8), strokeLinecap: 'round' as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p };
  return (
    <PCtx.Provider value={P}>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080} fontFamily={FONT}>
        <g opacity={p}>
          {xTicks.map((k) => <line key={`gx${k.v}`} x1={P.X(k.v)} x2={P.X(k.v)} y1={tt} y2={b} stroke="rgba(170,180,255,0.14)" strokeWidth={2} opacity={k.op ?? 1} />)}
          {yTicks.map((k) => <line key={`gy${k.v}`} x1={l} x2={r} y1={P.Y(k.v)} y2={P.Y(k.v)} stroke={k.v === 0 ? 'rgba(220,226,255,0.7)' : 'rgba(170,180,255,0.14)'} strokeWidth={k.v === 0 ? 4 : 2} />)}
          {xTicks.map((k) => <text key={`tx${k.v}`} x={P.X(k.v)} y={b + fs * 1.3} textAnchor="middle" fontSize={fs} fontWeight={800} fill={SOFT} opacity={k.op ?? 1}>{k.label}</text>)}
          {yTicks.map((k) => <text key={`ty${k.v}`} x={l - fs * 0.5} y={P.Y(k.v) + fs * 0.35} textAnchor="end" fontSize={fs} fontWeight={800} fill={SOFT}>{k.label}</text>)}
          {yTitle && <text x={l + fs * 0.5} y={tt - fs * 0.35} textAnchor="start" fontSize={fs * 1.1} fontWeight={900} fill={AI.glow}>{yTitle}</text>}
        </g>
        <path d={`M${l} ${tt} V${b} H${r}`} fill="none" {...ax} />
        {children}
      </svg>
    </PCtx.Provider>
  );
};

const Dot: React.FC<{ d: number; h: number; start?: number; color?: string; r?: number; hollow?: boolean; pulseAt?: number; opacity?: number }> = ({ d, h, start = 0, color = AI.glow, r = 18, hollow = false, pulseAt, opacity = 1 }) => {
  const f = useCurrentFrame();
  const { X, Y } = useContext(PCtx);
  if (f < start) return null;
  const s = pop(f, start) * (1 + (pulseAt !== undefined && f >= pulseAt && f < pulseAt + 22 ? 0.55 * Math.sin(((f - pulseAt) / 22) * Math.PI) : 0));
  return (
    <g transform={`translate(${X(d)} ${Y(h)}) scale(${s})`} opacity={opacity}>
      {hollow
        ? <circle r={r} fill="rgba(11,16,48,0.55)" stroke={color} strokeWidth={Math.max(4, r / 3)} style={{ filter: `drop-shadow(0 0 7px ${color})` }} />
        : <circle r={r} fill={color} stroke="#fff" strokeWidth={Math.max(2, r / 7)} style={{ filter: `drop-shadow(0 0 ${r * 0.7}px ${color})` }} />}
    </g>
  );
};

/** A function plotted from day `from` to `to` (to is animated by the caller). */
const Plot: React.FC<{ fn: (d: number) => number; to: number; from?: number; color: string; width?: number; opacity?: number; dashed?: boolean; yCap?: number }> = ({ fn, to, from = 0.5, color, width = 9, opacity = 1, dashed = false, yCap = Y_MAX }) => {
  const { X, Y } = useContext(PCtx);
  if (to <= from) return null;
  const n = Math.max(2, Math.ceil((to - from) / 0.05));
  const pts = range(n + 1).map((i) => { const d = from + ((to - from) * i) / n; return [d, fn(d)] as const; }).filter(([, v]) => v <= yCap);
  return <path d={pts.map(([d, v], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? `${width * 2.2} ${width * 1.8}` : undefined} opacity={opacity} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />;
};

/** The red error bar at day `d` between the guess and the real height; the number sits beside it. */
const Bar: React.FC<{ d: number; from: number; to: number; start?: number; dur?: number; label?: string; lf?: number; side?: 1 | -1; w?: number; opacity?: number; dx?: number; dy?: number; dd?: number }> = ({ d, from, to, start = 0, dur = 16, label, lf = 52, side = 1, w = 14, opacity = 1, dx = 0, dy = 0, dd = 0 }) => {
  const f = useCurrentFrame();
  const { X, Y } = useContext(PCtx);
  if (f < start) return null;
  const e = from + (to - from) * ease(f, start, dur);
  const y1 = Math.min(Y(from), Y(e)), hh = Math.abs(Y(from) - Y(e));
  const x = X(d + dd);
  return (
    <g opacity={opacity}>
      <rect x={x - w / 2} y={y1} width={w} height={hh} rx={w / 2} fill={NO} style={{ filter: `drop-shadow(0 0 10px ${NO})` }} />
      {label !== undefined && <text x={x + side * (w / 2 + 16 + dx)} y={(Y(from) + Y(to)) / 2 + lf * 0.36 + dy} textAnchor={side > 0 ? 'start' : 'end'} fontSize={lf} fontWeight={900} fill="#ff8a8a" opacity={ease(f, start + dur - 4, 8)} style={{ filter: `drop-shadow(0 0 8px ${NO})` }}>{label}</text>}
    </g>
  );
};

const CheckSvg: React.FC<{ size: number; color?: string }> = ({ size, color = AI.glow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 8px ${color})` }}>
    <circle cx={50} cy={50} r={44} fill="none" stroke={color} strokeWidth={9} />
    <path d="M28 52 L44 68 L74 32" stroke={color} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Dial: React.FC<{ size: number; angle?: number; color?: string; bg?: string }> = ({ size, angle = -40, color = AI.glow, bg = 'rgba(11,16,48,0.85)' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 6px ${color}99)` }}>
    <circle cx={50} cy={50} r={44} fill={bg} stroke={color} strokeWidth={7} />
    {range(9).map((i) => { const a = ((-120 + i * 30) * Math.PI) / 180; return <line key={i} x1={50 + 36 * Math.sin(a)} y1={50 - 36 * Math.cos(a)} x2={50 + 42 * Math.sin(a)} y2={50 - 42 * Math.cos(a)} stroke={color} strokeWidth={4} opacity={0.6} />; })}
    <g transform={`rotate(${angle} 50 50)`}><line x1={50} y1={50} x2={50} y2={20} stroke={color} strokeWidth={9} strokeLinecap="round" /><circle cx={50} cy={50} r={8} fill={color} /></g>
  </svg>
);
const Arrow: React.FC<{ w: number; color?: string }> = ({ w, color = C.primary }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// ---------------- clue icons (exported: the short's chips) ----------------
export const EyeIcon: React.FC<{ size: number; color?: string }> = ({ size, color = HUSKY_C }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M6 50 C22 22 78 22 94 50 C78 78 22 78 6 50 Z" fill="#fff" stroke={color} strokeWidth={7} strokeLinejoin="round" /><circle cx={50} cy={50} r={19} fill={color} /><circle cx={50} cy={50} r={8} fill="#123" /><circle cx={56} cy={43} r={4.5} fill="#fff" /></svg>
);
export const EarIcon: React.FC<{ size: number; color?: string }> = ({ size, color = C.violet }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M18 90 L26 14 L82 56 Z" fill="#fff" stroke={color} strokeWidth={7} strokeLinejoin="round" /><path d="M32 74 L36 36 L62 56 Z" fill={color} opacity={0.35} /></svg>
);
export const FurIcon: React.FC<{ size: number; color?: string }> = ({ size, color = '#a98f78' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><rect x={10} y={14} width={80} height={72} rx={18} fill="#fff" stroke={color} strokeWidth={7} />{[28, 50, 72].map((x) => <path key={x} d={`M${x} 26 q-8 12 0 24 q8 12 0 24`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />)}</svg>
);
export const SnowIcon: React.FC<{ size: number; color?: string; glow?: boolean }> = ({ size, color = AI.amber, glow = true }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: glow ? `drop-shadow(0 0 ${size / 8}px ${color})` : undefined }}>
    <g stroke={color} strokeWidth={8} strokeLinecap="round" fill="none">{range(6).map((i) => <g key={i} transform={`rotate(${i * 60} 50 50)`}><path d="M50 50 V8 M50 22 L38 12 M50 22 L62 12" /></g>)}</g>
  </svg>
);
export const WolfFace: React.FC<{ size: number; color?: string }> = ({ size, color = '#8b93a1' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><polygon points="14,40 20,4 44,26" fill={color} /><polygon points="86,40 80,4 56,26" fill={color} /><ellipse cx={50} cy={56} rx={36} ry={32} fill={color} /><circle cx={36} cy={50} r={5} fill="#fff" /><circle cx={64} cy={50} r={5} fill="#fff" /><ellipse cx={50} cy={72} rx={12} ry={9} fill="#fff" opacity={0.7} /><circle cx={50} cy={66} r={5} fill="#fff" /></svg>
);
export const ClueChip: React.FC<{ icon: React.ReactNode; word: string; color: string; w?: number; h?: number; fs?: number; glow?: boolean; dim?: number; scale?: number }> = ({ icon, word, color, w = 270, h = 220, fs = 54, glow = false, dim = 1, scale = 1 }) => (
  <div style={{ width: w, height: h, borderRadius: 36, background: '#fff', border: `7px solid ${color}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: dim, transform: `scale(${scale})`, boxShadow: glow ? `0 0 40px ${color}, 0 8px 26px rgba(30,40,80,0.15)` : '0 8px 26px rgba(30,40,80,0.12)' }}>
    {icon}
    <div style={{ fontSize: fs, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{word}</div>
  </div>
);

// ---------------- a yes/no tree (ep 11's look: one question splits the examples in two) ----------------
const Tree: React.FC<{ x: number; y: number; w: number; dy: number; levels: number; shownAt: number[]; chipsAt?: number; leafAt?: number }> = ({ x, y, w, dy, levels, shownAt, chipsAt, leafAt }) => {
  const f = useCurrentFrame();
  const nodes = (k: number) => range(2 ** k).map((i) => x + w * ((i + 0.5) / 2 ** k - 0.5));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} fontFamily={FONT}>
      {range(levels).map((k) => {
        const op = ease(f, shownAt[k] ?? 0, 12);
        if (f < (shownAt[k] ?? 0)) return null;
        const xs = nodes(k), ys = y + k * dy;
        const r = k <= 1 ? 34 : k === 2 ? 28 : k === 3 ? 16 : 0;
        const leaf = k === levels - 1 && leafAt !== undefined;
        return (
          <g key={k} opacity={op}>
            {k > 0 && nodes(k - 1).flatMap((px, pi) => [0, 1].map((c) => <line key={`${pi}${c}`} x1={px} y1={y + (k - 1) * dy + r * 0.5} x2={xs[pi * 2 + c]} y2={ys - r * 0.3} stroke={C.muted} strokeWidth={k > 2 ? 3 : 5} strokeLinecap="round" opacity={0.8} />))}
            {r > 0 && xs.map((nx, i) => <circle key={i} cx={nx} cy={ys} r={r} fill="#fff" stroke={C.violet} strokeWidth={k > 2 ? 4 : 6} />)}
            {k === 0 && <text x={xs[0]} y={ys + 12} textAnchor="middle" fontSize={40} fontWeight={900} fill={C.violet}>?</text>}
            {k === levels - 1 && xs.map((nx, i) => <rect key={i} x={nx - 22} y={ys - 22} width={44} height={44} rx={9} fill={i % 2 ? WOLF_C : HUSKY_C} opacity={leaf ? ease(f, leafAt! + (i % 8) * 2, 10) : 1} stroke="#fff" strokeWidth={3} />)}
            {chipsAt !== undefined && k >= 1 && k <= 2 && f >= chipsAt + (k - 1) * 10 && (
              <g opacity={ease(f, chipsAt + (k - 1) * 10, 8)}>
                {nodes(k - 1).map((px, i) => <g key={i}><rect x={px - 52} y={y + (k - 1) * dy + 38} width={104} height={46} rx={23} fill={C.violet} /><text x={px} y={y + (k - 1) * dy + 72} textAnchor="middle" fontSize={36} fontWeight={900} fill="#fff">÷ 2</text></g>)}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// =============== scenes ===============
const RuleCard: React.FC<{ x: number; y: number; start: number; w?: number; fs?: number; scale?: number; children?: React.ReactNode }> = ({ x, y, start, w = 1500, fs = 60, scale = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `scale(${(0.9 + 0.1 * pop(f, start)) * scale})`, transformOrigin: '50% 0', opacity: ease(f, start, 8), borderRadius: 36, background: '#fff', border: `6px solid ${C.violet}`, boxShadow: '0 10px 36px rgba(30,40,80,0.14)', boxSizing: 'border-box', padding: '22px 36px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 16 }}>{t('Snow?', '有雪？')}<span style={{ color: C.muted }}>→</span><Tag kind="wolf" size={fs * 0.9} /></span>
      <span style={{ color: C.line }}>|</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 16 }}>{t('No snow?', '没雪？')}<span style={{ color: C.muted }}>→</span><Tag kind="husky" size={fs * 0.9} /></span>
      {children}
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw0 = at(scene, 0, 0.6), sw = interpolate(f, [sw0, sw0 + 42], [0, 1], clamp);
  const push = 1 + 0.045 * ease(f, 0, 160);
  const S = 740, X0 = 590, Y0 = 90;
  const pillAt = at(scene, 0, 0.82);
  const c0 = at(scene, 1, 0.45), q0 = at(scene, 1, 0.88);
  return (
    <Dark scene={scene} inn={false}>
      <div style={{ position: 'absolute', left: X0, top: Y0, transform: `scale(${push})`, transformOrigin: '50% 60%' }}><ScanPhoto size={S} p={sw} /></div>
      <WolfPill x={1380} y={230} tx={1210} ty={800} start={pillAt} />
      {f >= c0 && (
        <div style={{ position: 'absolute', left: 50, top: 330, width: 470, borderRadius: 36, background: 'rgba(11,16,48,0.85)', border: `4px solid ${AI.glow}`, boxShadow: `0 0 30px ${AI.glow}55`, padding: '20px 10px', textAlign: 'center', transform: `scale(${pop(f, c0)})`, opacity: ease(f, c0, 8) }}>
          <div style={{ fontSize: 46, fontWeight: 800, color: SOFT }}>{t('practice photos', '练习照片')}</div>
          <div style={{ fontSize: 130, fontWeight: 900, color: AI.glow, lineHeight: 1.05, textShadow: `0 0 24px ${AI.glow}88` }}>100%</div>
          {f >= q0 && <div style={{ position: 'absolute', right: -46, top: -40, width: 92, height: 92, borderRadius: 46, background: AI.amber, color: '#2a1a00', fontSize: 74, fontWeight: 900, lineHeight: '92px', transform: `scale(${pop(f, q0)})`, boxShadow: `0 0 24px ${AI.amber}` }}>?</div>}
        </div>
      )}
    </Dark>
  );
};

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, at(scene, 1), 16);
  const [a, b, c] = [0.1, 0.35, 0.65].map((k) => at(scene, 1, k));
  const box: React.CSSProperties = { background: '#fff', borderRadius: 28, border: `5px solid ${C.violet}`, boxShadow: '0 8px 28px rgba(30,40,80,0.12)' };
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 230, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
        <div style={{ display: 'flex', gap: 22, ...fadeUp(f, a) }}>
          {[1, 2, 3].map((n) => <div key={n} style={{ ...box, width: 200, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.violet }}>{t(`rule ${n}`, `规则${n}`)}</div>)}
        </div>
        <div style={fadeUp(f, b)}><Arrow w={110} /></div>
        <div style={{ position: 'relative', width: 300, height: 190, ...fadeUp(f, b + 4) }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ ...box, position: 'absolute', left: i * 22, top: 30 - i * 14, width: 230, height: 130, border: `5px solid ${C.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 900, color: C.primary, textAlign: 'center', lineHeight: 1.1 }}>{i === 2 ? t('new examples', '新例子') : ''}</div>)}
        </div>
        <div style={fadeUp(f, c)}><Arrow w={110} /></div>
        <div style={{ position: 'relative', width: 230, height: 190, opacity: ease(f, c + 4, 10), transform: `scale(${pop(f, c + 4)})` }}>
          <svg width={190} height={190} viewBox="0 0 100 100"><circle cx={42} cy={42} r={30} fill="#eef2ff" stroke={C.violet} strokeWidth={9} /><path d="M64 64 L90 90" stroke={C.violet} strokeWidth={13} strokeLinecap="round" /></svg>
          <div style={{ position: 'absolute', left: 4, top: 6 }}><ResultMark ok={false} size={76} /></div>
        </div>
      </div>
    </>
  );
};

const Recall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const tree = 1 - ease(f, L1 - 4, 12);
  const lvl = [4, at(scene, 0, 0.3), at(scene, 0, 0.4), at(scene, 0, 0.66), at(scene, 0, 0.74)];
  return (
    <>
      <div style={{ opacity: tree }}>
        <Tree x={960} y={170} w={1500} dy={130} levels={5} shownAt={lvl} chipsAt={at(scene, 0, 0.36)} leafAt={at(scene, 0, 0.76)} />
        <Label x={960} y={742} start={at(scene, 0, 0.84)} size={72} color={C.violet}>{t('memorized', '背下来了')}</Label>
      </div>
      {f >= L1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', ...fadeUp(f, L1 + 2) }}>
          <div style={{ fontSize: 170, fontWeight: 900, color: C.ink }}>{t('Too perfect', '太完美')}<span style={{ color: C.primary }}>{t('?', '？')}</span></div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 120, marginTop: 40 }}>
            <Img src={HUSKY_THUMB} style={{ width: 230, height: 230, borderRadius: 115, objectFit: 'cover', border: `8px solid ${C.primary}`, transform: `scale(${pop(f, L1 + 14)})` }} />
            <Img src={BEAN} style={{ width: 230, height: 230, borderRadius: 115, objectFit: 'cover', border: `8px solid ${C.primary}`, transform: `scale(${pop(f, L1 + 24)})` }} />
          </div>
        </div>
      )}
    </>
  );
};

// the 20 practice cards: ten wolves (snow) on the top row, ten huskies (grass) below
const CX = (i: number) => 111 + i * 172;
type CardDef = { animal: 'wolf' | 'husky'; ground: 'snow' | 'grass' };
const PRACTICE: CardDef[] = [...range(10).map(() => ({ animal: 'wolf' as const, ground: 'snow' as const })), ...range(10).map(() => ({ animal: 'husky' as const, ground: 'grass' as const }))];

const Photos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const ROWY = [330, 605];
  const pile = (i: number) => (i < 10 ? [500 + i * 5, 430 - i * 4] : [1300 + (i - 10) * 5, 430 - (i - 10) * 4]);
  const head = 1 - ease(f, L3, 10);
  return (
    <>
      <div style={{ opacity: head }}>
        <Label x={60} y={130} start={4} size={66} color={C.ink} center={false}>{t('Practice photos', '练习照片')}</Label>
        {[[WOLF_SNOW, 700, t('a wolf photo', '一张狼的照片')], [HUSKY_GRASS, 1010, t('a husky photo', '一张哈士奇的照片')]].map(([src, x, lab], i) => (
          <div key={i} style={{ position: 'absolute', left: x as number, top: 105, width: 150, textAlign: 'center', ...fadeUp(f, 6 + i * 6) }}>
            <Img src={src as string} style={{ width: 150, height: 150, borderRadius: 20, objectFit: 'cover', border: '3px solid #d9deea' }} />
            <div style={{ position: 'absolute', left: -90, width: 330, top: 156, fontSize: 36, fontWeight: 800, color: C.muted }}>{lab}</div>
          </div>
        ))}
      </div>
      {PRACTICE.map((c, i) => {
        const row = i < 10 ? 0 : 1, col = i % 10;
        const start = (row === 0 ? L1 : L2) + 2 + col * 4;
        if (f < start) return null;
        const [px, py] = pile(i);
        const k = ease(f, L3 + (i % 10) * 3, 24);
        const x = CX(col) + (px - CX(col)) * k, y = ROWY[row] + (py - ROWY[row]) * k;
        const size = 150 - 40 * k;
        const ring = row === 0 && col < 3 && f >= at(scene, 1, 0.55) + col * 6 && f < L3;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 150, opacity: ease(f, start, 8), transform: `scale(${(0.7 + 0.3 * pop(f, start))})` }}>
            <div style={{ position: 'relative', width: size }}>
              <CardArt animal={c.animal} ground={c.ground} size={size} />
              {ring && <div style={{ position: 'absolute', left: -6, right: -6, top: size * 0.66, height: size * 0.36, border: `6px solid ${C.amber}`, borderRadius: 14, boxShadow: `0 0 18px ${C.amber}` }} />}
            </div>
            {k < 0.3 && <div style={{ textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted, opacity: 1 - k * 3, marginTop: 6 }}>{c.animal === 'wolf' ? t('wolf', '狼') : t('husky', '哈士奇')}</div>}
          </div>
        );
      })}
      <Label x={960} y={538} start={L2 + 6} end={L3} size={48} color={C.primary}>{t('no snow', '没有雪')}</Label>
      {f >= L3 && (
        <>
          <Pill x={960} y={120} start={L3 + 2} color={C.violet} size={70} center>{t('Snow?', '有雪？')}</Pill>
          <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L3 + 8, 10) }} width={1920} height={1080}><path d="M900 215 L620 300 M1020 215 L1300 300" stroke={C.muted} strokeWidth={7} strokeLinecap="round" /></svg>
          <Label x={560} y={300} start={L3 + 12} size={62} color={C.primary}>{t('yes', '有')}</Label>
          <Label x={1360} y={300} start={L3 + 12} size={62} color={C.red}>{t('no', '没有')}</Label>
        </>
      )}
      <RuleCard x={210} y={690} start={L4 + 4} w={1500} fs={58} />
    </>
  );
};

const Perfect: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const ROWY = [250, 520];
  const grid = 1 - ease(f, L1 + 4, 14);
  const pct = Math.round(100 * ease(f, at(scene, 1, 0.25), 26));
  const meter = ease(f, L1, 8) * (1 - ease(f, L2, 10));
  const t0 = at(scene, 0, 0.25);
  const sn = ease(f, at(scene, 3, 0.42), 20);
  const pillAt = at(scene, 3, 0.86);
  return (
    <>
      <div style={{ opacity: grid }}>
        {PRACTICE.map((c, i) => {
          const row = i < 10 ? 0 : 1, col = i % 10, s = t0 + i * 3;
          return <div key={i} style={{ position: 'absolute', left: CX(col), top: ROWY[row] }}><PhotoCard animal={c.animal} ground={c.ground} label={false} tag={f >= s ? (c.ground === 'snow' ? 'wolf' : 'husky') : null} ok={f >= s ? true : null} /></div>;
        })}
      </div>
      <div style={{ opacity: meter }}><ScoreMeter x={360} y={290} w={1200} pct={pct} text={`20 / 20 = ${pct} %`} start={L1} /></div>
      <Win from={L2} to={L3 - 4}>
        <RuleCard x={210} y={200} start={L2 + 2} w={1500} fs={58} />
        <svg style={{ position: 'absolute', left: 1330, top: 330 }} width={250} height={250} viewBox="0 0 100 100"><circle cx={42} cy={42} r={30} fill="rgba(238,242,255,0.55)" stroke={C.violet} strokeWidth={8} /><path d="M64 64 L92 92" stroke={C.violet} strokeWidth={12} strokeLinecap="round" /></svg>
        <Label x={800} y={420} start={L2 + 12} size={96} color={C.violet}>{t('what did it learn?', '它到底学到了什么？')}</Label>
      </Win>
      <DarkWin from={L3 - 2} to={L4 - 2}>
        <div style={{ position: 'absolute', left: 560, top: 110, width: 700, height: 700 }}>
          <Img src={HUSKY} style={{ position: 'absolute', width: 700, height: 700, borderRadius: 28, objectFit: 'cover', boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }} />
          <div style={{ position: 'absolute', inset: 0, opacity: sn }}><AIViewPhoto size={700} radius={28} /></div>
        </div>
        <Label x={290} y={400} start={at(scene, 3, 0.42)} size={46} color={AI.glow}>{t('the AI sees the snow', 'AI看到的是雪')}</Label>
        <WolfPill x={1360} y={220} tx={1150} ty={700} start={pillAt} />
        {f >= pillAt + 16 && <div style={{ position: 'absolute', left: 1400, top: 400, transform: `scale(${pop(f, pillAt + 16)})` }}><ResultMark ok={false} size={150} /></div>}
        <Label x={1490} y={580} start={pillAt + 22} size={56} color="#fff" glow>{t("it's a husky", '其实是哈士奇')}</Label>
      </DarkWin>
      <Win from={L4} to={L5 - 4}>
        <div style={{ position: 'absolute', left: 330, top: 190, width: 500, height: 440, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, L4 + 4)})` }}>
          <WolfFace size={310} color="#a9aeb8" />
          <svg style={{ position: 'absolute', inset: 0 }} width={500} height={440}><path d="M60 380 L440 60" stroke="#8a91a0" strokeWidth={20} strokeLinecap="round" /></svg>
        </div>
        <DarkCard x={1090} y={190} w={500} h={440} start={at(scene, 4, 0.55)}><div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><SnowIcon size={300} /></div></DarkCard>
        <Label x={960} y={690} start={at(scene, 4, 0.72)} size={96} color={C.ink}>{t('it learned: ', '它学会的是：')}<span style={{ color: C.amber }}>{t('snow', '雪')}</span></Label>
      </Win>
      <Win from={L5}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 220, display: 'flex', justifyContent: 'center', gap: 40 }}>
          {[[<EarIcon size={110} />, t('ears', '耳朵'), C.violet, 0.05], [<EyeIcon size={110} />, t('eyes', '眼睛'), HUSKY_C, 0.12], [<FurIcon size={110} />, t('fur', '毛色'), '#a98f78', 0.19], [<SnowIcon size={110} glow={false} color={C.amber} />, t('snow', '雪'), C.amber, 0.26]].map(([ic, w, col, k], i) => {
            const s = at(scene, 5, k as number), hot = i === 3 && f >= at(scene, 5, 0.4);
            return <div key={i} style={{ transform: `scale(${pop(f, s)})`, opacity: ease(f, s, 6) * (f >= at(scene, 5, 0.4) && i < 3 ? 0.45 : 1) }}><ClueChip icon={ic as React.ReactNode} word={w as string} color={col as string} w={330} h={290} fs={64} glow={hot} scale={hot ? 1.08 : 1} /></div>;
          })}
        </div>
        <Label x={960} y={600} start={at(scene, 5, 0.55)} size={70} color={C.ink}>{t('any clue that works on the examples', '只要在例子里管用，就是线索')}</Label>
      </Win>
      <Chime start={L1 + 30} />
    </>
  );
};

const Group: React.FC<{ x: number; y: number; cards: CardDef[]; label: string; start: number; tag?: 'wolf' | 'husky'; ok?: boolean; dim: number; markAt: number }> = ({ x, y, cards, label, start, tag, ok, dim, markAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ position: 'absolute', left: 0, width: cards.length * 172 - 22, top: -62, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: dim }}>{label}</div>
      <div style={{ display: 'flex', gap: 22 }}>
        {cards.map((c, i) => <PhotoCard key={i} animal={c.animal} ground={c.ground} tag={f >= markAt + i * 6 ? tag : null} ok={f >= markAt + i * 6 && ok !== undefined ? ok : null} dim={dim} label={f < markAt + i * 6} />)}
      </div>
      {f < start ? null : null}
    </div>
  );
};

const NEW_G = [
  { cards: [0, 1].map(() => ({ animal: 'wolf', ground: 'snow' }) as CardDef), tag: 'wolf' as const, ok: true },
  { cards: [0, 1, 2].map(() => ({ animal: 'wolf', ground: 'grass' }) as CardDef), tag: 'husky' as const, ok: false },
  { cards: [0, 1, 2].map(() => ({ animal: 'husky', ground: 'snow' }) as CardDef), tag: 'wolf' as const, ok: false },
  { cards: [0, 1].map(() => ({ animal: 'husky', ground: 'grass' }) as CardDef), tag: 'husky' as const, ok: true },
];

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowCards: CardDef[][] = [[...NEW_G[0].cards, ...NEW_G[1].cards], [...NEW_G[2].cards, ...NEW_G[3].cards]];
  const gapAfter = [2, 3];
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 100, display: 'flex', alignItems: 'center', gap: 18, fontSize: 60, fontWeight: 900, ...fadeUp(f, 2) }}>{t('Rule:', '规则：')} <span>{t('snow', '有雪')}</span> <span style={{ color: C.muted }}>→</span> <Tag kind="wolf" size={54} /></div>
      {rowCards.map((row, r) => row.map((c, i) => {
        const x = 110 + i * 172 + (i >= gapAfter[r] ? 34 : 0), y = r === 0 ? 235 : 505;
        return <div key={`${r}${i}`} style={{ position: 'absolute', left: x, top: y, opacity: ease(f, 6 + (r * 5 + i) * 3, 8), transform: `scale(${0.8 + 0.2 * pop(f, 6 + (r * 5 + i) * 3)})` }}><PhotoCard animal={c.animal} ground={c.ground} /></div>;
      }))}
      <Label x={1440} y={110} start={4} size={66} color={C.ink}>{t('How many right?', '答对了几张？')}</Label>
      <Label x={1440} y={190} start={at(scene, 0, 0.7)} size={66} color={C.violet}>{t('As a percent?', '换成百分数？')}</Label>
      <RingTimer scene={scene} seconds={5} x={1440} y={585} />
    </>
  );
};

const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const labs = [t('wolves in snow', '雪地里的狼'), t('wolves on grass', '草地上的狼'), t('huskies in snow', '雪地里的哈士奇'), t('huskies on grass', '草地上的哈士奇')];
  const gx = [90, 456, 994, 1532];
  const grp = ease(f, Ls[5], 12);
  const right = f < Ls[3] ? 'right: 2' : 'right: 2 + 2';
  const pct = f < at(scene, 5, 0.15) ? 100 : Math.round(100 - 60 * ease(f, at(scene, 5, 0.15), 24));
  return (
    <>
      <div style={{ opacity: 1 - grp }}>
        {NEW_G.map((g, i) => {
          const active = f >= Ls[i] && (i === 3 ? f >= Ls[3] : f < Ls[i + 1]);
          const dim = f >= Ls[4] ? 0.95 : f < Ls[i] ? 0.28 : active ? 1 : 0.5;
          return <Group key={i} x={gx[i]} y={330} cards={g.cards} label={labs[i]} start={0} tag={g.tag} ok={g.ok} dim={dim} markAt={at(scene, i, 0.35)} />;
        })}
        <Label x={960} y={120} start={Ls[0] + 40} end={Ls[4]} size={90} color={C.ink}>{t(right, f < Ls[3] ? '答对：2' : '答对：2 + 2')}</Label>
        <Label x={960} y={590} start={Ls[4] + 4} size={96} color={C.ink}>2 + 2 = <span style={{ color: OK }}>4</span> {t('right', '张对了')}</Label>
        <Label x={960} y={700} start={at(scene, 4, 0.5)} size={100} color={C.ink}>4/10 = <span style={{ color: NO }}>40 %</span></Label>
        {f >= Ls[1] && f < Ls[2] && <Img src={WOLF_GRASS} style={{ position: 'absolute', left: 546, top: 560, width: 190, height: 190, borderRadius: 24, objectFit: 'cover', border: '3px solid #d9deea', opacity: ease(f, Ls[1], 10) }} />}
      </div>
      <Label x={960} y={235} start={Ls[5]} size={40} color={C.muted} weight={800}>{t('our made-up example', '我们编的例子')}</Label>
      <ScoreMeter x={260} y={300} w={1400} pct={pct} text={`${pct} %`} color={pct > 70 ? OK : NO} ghost={f >= at(scene, 5, 0.2) ? 100 : undefined} coin={f >= at(scene, 5, 0.55) ? 50 : undefined} label={pct > 70 ? t('practice', '练习') : t('new photos', '新照片')} start={Ls[5]} />
      <Chime start={Ls[0] + 80} /><Chime start={Ls[3] + 90} /><Chime start={Ls[4] + 100} />
    </>
  );
};

const PaperIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 100 125"><path d="M12 6 H66 L90 30 V119 H12 Z" fill="#fff" stroke={C.violet} strokeWidth={5} strokeLinejoin="round" /><path d="M66 6 V30 H90" fill="#ece8ff" stroke={C.violet} strokeWidth={5} strokeLinejoin="round" />{[48, 64, 80, 96].map((y) => <path key={y} d={`M26 ${y} H${y === 96 ? 56 : 76}`} stroke={C.violet} strokeWidth={5} strokeLinecap="round" opacity={0.5} />)}</svg>
);
const PhotoIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><rect x={6} y={14} width={88} height={72} rx={12} fill="#fff" stroke={C.muted} strokeWidth={6} /><circle cx={32} cy={40} r={9} fill={C.amber} /><path d="M10 80 L38 54 L58 72 L72 60 L90 80 Z" fill="#9ad49a" /></svg>
);

const Study: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  return (
    <>
      <Label x={960} y={782} start={at(scene, 0, 0.3)} end={L2} size={38} color={C.muted} weight={800}>Ribeiro, Singh &amp; Guestrin, 2016</Label>
      <Label x={960} y={782} start={L2} size={38} color={C.muted} weight={800}>Ribeiro, Singh &amp; Guestrin, 2016 · {t('illustration', '示意图')}</Label>
      <Win to={L1}>
        <div style={{ position: 'absolute', left: 520, top: 180, transform: `scale(${pop(f, 6)})` }}><PaperIcon size={300} /></div>
        <Pill x={900} y={240} start={at(scene, 0, 0.2)} color={C.violet} size={150}>2016</Pill>
        <Label x={1130} y={500} start={at(scene, 0, 0.4)} size={60} color={C.ink}>{t('a real study', '一项真实的研究')}</Label>
      </Win>
      <Win from={L1} to={L2}>
        <div style={{ position: 'absolute', left: 380, top: 330, transform: `scale(${pop(f, L1 + 4)})` }}><PhotoIcon size={230} /></div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><path d="M640 450 C760 450 800 300 940 300 M640 450 C760 450 800 600 940 600" stroke={C.muted} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - ease(f, L1 + 10, 20))} /></svg>
        <div style={{ position: 'absolute', left: 980, top: 240, transform: `scale(${pop(f, L1 + 24)})`, transformOrigin: '0 50%' }}><Tag kind="wolf" size={110} /></div>
        <div style={{ position: 'absolute', left: 980, top: 540, transform: `scale(${pop(f, L1 + 34)})`, transformOrigin: '0 50%' }}><Tag kind="husky" size={110} /></div>
      </Win>
      <Win from={L2} to={L3}>
        {range(2).map((r) => range(5).map((i) => (
          <div key={`${r}${i}`} style={{ position: 'absolute', left: 300 + i * 150, top: 190 + r * 210, opacity: ease(f, L2 + 6 + i * 4 + r * 14, 8), transform: `scale(${pop(f, L2 + 6 + i * 4 + r * 14)})` }}>
            <div style={{ position: 'relative' }}><CardArt animal={r === 0 ? 'wolf' : 'husky'} ground={r === 0 ? 'snow' : 'grass'} size={124} /><div style={{ position: 'absolute', right: -8, top: -10 }}><ResultMark ok size={46} /></div></div>
          </div>
        )))}
        <Label x={1250} y={330} start={at(scene, 2, 0.5)} size={60} color={C.ink} center={false}>{t('picked on purpose', '特意挑的')}</Label>
        <Label x={1250} y={420} start={at(scene, 2, 0.55)} size={44} color={C.muted} center={false}>{t('wolves: snow', '狼：有雪')}</Label>
        <Label x={1250} y={480} start={at(scene, 2, 0.6)} size={44} color={C.muted} center={false}>{t('huskies: no snow', '哈士奇：没雪')}</Label>
      </Win>
      <Win from={L3} to={L4}>
        <RuleCard x={210} y={300} start={L3 + 2} w={1500} fs={58} />
        {f >= at(scene, 3, 0.35) && <div style={{ position: 'absolute', left: 880, top: 470, transform: `rotate(-5deg) scale(${pop(f, at(scene, 3, 0.35))})`, border: `9px solid ${NO}`, color: NO, borderRadius: 22, padding: '8px 36px', fontSize: 74, fontWeight: 900, background: 'rgba(255,255,255,0.9)', whiteSpace: 'nowrap' }}>{t('made bad on purpose', '故意做差的')}</div>}
      </Win>
      <Win from={L4} to={L5}>
        {[['wolf', 'snow', 'wolf', 520], ['husky', 'grass', 'husky', 1180]].map(([a, g, tg, x], i) => (
          <div key={i} style={{ position: 'absolute', left: x as number, top: 220, opacity: ease(f, L4 + 4 + i * 30, 8) }}>
            <CardArt animal={a as 'wolf'} ground={g as 'snow'} size={220} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 18 }}><Arrow w={90} color={C.muted} /><div style={{ marginTop: 10 }}><Tag kind={tg as 'wolf'} size={64} /></div></div>
          </div>
        ))}
      </Win>
      <Win from={L5}>
        <div style={{ position: 'absolute', left: 150, top: 150, transform: `scale(${pop(f, L5 + 4)})` }}>
          <Img src={HUSKY_THUMB} style={{ width: 460, height: 460, borderRadius: 30, objectFit: 'cover', border: '6px solid #1c2350', boxShadow: '0 14px 44px rgba(20,20,70,0.45)' }} />
          <div style={{ position: 'absolute', left: 280, top: 400 }}><Tag kind="wolf" size={60} /></div>
          <div style={{ position: 'absolute', right: -34, top: -34 }}><ResultMark ok={false} size={110} /></div>
        </div>
        <Label x={1280} y={260} start={at(scene, 5, 0.45)} size={72} color={C.ink}>{ZH ? '《我为什么要相信你？》' : '“Why Should I Trust You?”'}</Label>
        {ZH && <Label x={1280} y={360} start={at(scene, 5, 0.5)} size={40} color={C.muted} weight={800}>“Why Should I Trust You?”</Label>}
      </Win>
    </>
  );
};

// ---- the plant (ep 5's look) ----
const Plant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const P = mk(RECT, 5);
  const cm = ['3 cm', '4', '7', '10'];
  const a = interpolate(f, [L2 + 4, L2 + 34], [0.5, 4.5], clamp);
  const w0 = at(scene, 3, 0.18), w1 = at(scene, 3, 0.8);
  const wTo = interpolate(f, [w0, w1], [0.5, 4.5], clamp);
  return (
    <Dark scene={scene} inn>
      <Img src={BEAN} style={{ position: 'absolute', left: 40, top: 150, width: 210, height: 210, borderRadius: 30, objectFit: 'cover', boxShadow: '0 14px 44px rgba(0,0,0,0.5)', ...fadeUp(f, 2) }} />
      <Chart start={at(scene, 0, 0.45)} xTicks={dayTicks(5)}>
        {DATA.map(([d, h], i) => <Dot key={d} d={d} h={h} start={L1 + 10 + i * 24} r={20} pulseAt={f >= w0 ? w0 + ((d - 0.5) / 4) * (w1 - w0) : undefined} />)}
        {f >= L2 && <Plot fn={fA} to={a} color={AI.glow} opacity={f >= L3 ? 0.45 : 1} />}
        <Bar d={2} from={5} to={4} start={at(scene, 2, 0.5)} label="1" opacity={f >= L3 ? 0.5 : 1} />
        <Bar d={4} from={9} to={10} start={at(scene, 2, 0.6)} label="1" opacity={f >= L3 ? 0.5 : 1} />
        {f >= L3 && <Plot fn={wiggle} to={wTo} color={AI.amber} width={11} />}
      </Chart>
      {DATA.map(([d, h], i) => <Label key={d} x={P.X(d) - 56} y={P.Y(h) - 74} start={L1 + 14 + i * 24} size={50} color="#fff" glow>{cm[i]}</Label>)}
      <Label x={380} y={170} start={L2 + 30} end={L3} size={54} color={AI.glow} center={false} glow>{t('rule A: 2 × day + 1', '规则A：天数 × 2 + 1')}</Label>
      <Label x={380} y={170} start={L4} size={62} color={AI.amber} center={false} glow>{t('wiggly curve: total error 0', '弯弯曲线：总误差 0')}</Label>
      <Label x={380} y={248} start={L4 + 12} size={44} color={AI.glow} center={false}>{t('rule A: total error 2', '规则A：总误差 2')}</Label>
      {f >= L4 + 6 && <div style={{ position: 'absolute', left: 1380, top: 150, transform: `rotate(-9deg) scale(${pop(f, L4 + 6)})`, background: AI.amber, color: '#2a1a00', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900, boxShadow: `0 0 28px ${AI.amber}` }}>{t('perfect!', '完美！')}</div>}
      <Chime start={L4 + 30} />
    </Dark>
  );
};

const FormulaTokens: React.FC<{ toks: [string, boolean | 'grey'][]; start: number; fs: number; dials?: boolean; dialAt?: number }> = ({ toks, start, fs, dialAt = start + 10 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: fs * 0.25, fontSize: fs, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
      {toks.map(([tx, knob0], i) => { const knob = knob0 === true; return (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: knob0 === 'grey' ? 0.3 : 1 }}>
          <span style={{ color: knob ? C.violet : C.ink, textDecoration: knob ? 'underline' : undefined, textDecorationThickness: 6 }}>{tx}</span>
          {knob && f >= dialAt + i * 5 && <div style={{ marginTop: 8, transform: `scale(${pop(f, dialAt + i * 5)})` }}><Dial size={fs * 1.05} angle={-60 + (i * 47) % 120} color={C.violet} bg="#fff" /></div>}
        </div>
      ); })}
    </div>
  );
};

const CONFIGS = [[5, 3, 6, 4], [4, 5, 3, 6], [6, 4, 3, 6]];
const cubic = (ys: number[]) => (d: number) => ys.reduce((s, y, i) => s + y * [1, 2, 3, 4].reduce((p, xj, j) => (j === i ? p : p * ((d - xj) / ([1, 2, 3, 4][i] - xj))), 1), 0);

const Knobs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const cardsOp = 1 - ease(f, L2 - 6, 10);
  const prog = interpolate(f, [L2 + 20, L3 - 10], [0, 2], clamp);
  const seg = Math.min(1, Math.floor(prog));
  const ys = CONFIGS[seg].map((v, i) => v + (CONFIGS[seg + 1][i] - v) * (prog - seg));
  const rect: Rect = { l: 600, t: 190, r: 1360, b: 600 };
  return (
    <>
      <div style={{ opacity: cardsOp }}>
        <Win from={2}>
          <div style={{ position: 'absolute', left: 130, top: 130, width: 1000, height: 300, borderRadius: 36, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: C.primary, width: 150, lineHeight: 1.1 }}>{t('Rule A', '规则A')}</div>
            <FormulaTokens toks={[['2', true], [t('× day +', '×天数 +'), false], ['1', true]]} start={2} fs={96} dialAt={at(scene, 0, 0.55)} />
          </div>
          <Label x={1500} y={240} start={at(scene, 0, 0.7)} size={60} color={C.violet}>{t('2 adjustable numbers', '2个可以调的数')}</Label>
        </Win>
        {f >= L1 && (
          <>
            <div style={{ position: 'absolute', left: 130, top: 450, width: 1500, height: 290, borderRadius: 36, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, opacity: ease(f, L1, 10) }}>
              <div style={{ fontSize: 40, fontWeight: 800, color: C.amber, width: 190, lineHeight: 1.1, whiteSpace: 'normal' }}>{t('Wiggly curve', '弯弯曲线')}</div>
              <FormulaTokens toks={[['(', false], ['−1', true], [t('d³ +', 'd³ +'), false], ['9', true], ['d² −', false], ['17', true], ['d +', false], ['18', true], [') ÷ 3', 'grey']]} start={L1} fs={64} dialAt={at(scene, 1, 0.45)} />
            </div>
            <Label x={880} y={758} start={at(scene, 1, 0.7)} size={52} color={C.violet} end={L2 - 6}>{t('4 adjustable numbers = 4 dots', '4个可以调的数 = 4个点')}</Label>
          </>
        )}
      </div>
      <DarkCard x={460} y={120} w={1000} h={560} start={L2 - 4}>{null}</DarkCard>
      {f >= L2 && (
        <Chart rect={rect} yMin={0} yMax={10} fs={30} start={L2} xTicks={range(4).map((i) => ({ v: i + 1, label: String(i + 1) }))} yTicks={[]} yTitle="" opacity={ease(f, L2, 10)}>
          <Plot fn={cubic(ys)} from={0.6} to={4.4} color={AI.amber} width={7} yCap={10} />
          {ys.map((y, i) => <Dot key={i} d={i + 1} h={y} r={18} start={L2 + 4} pulseAt={undefined} />)}
        </Chart>
      )}
      <Pill x={960} y={730} start={L3} color={C.violet} size={54} center>{t('hits every dot ≠ learned how plants grow', '穿过每个点 ≠ 学会了豆苗怎么长')}</Pill>
    </>
  );
};

const Pot: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M50 62 V40" stroke="#7bd36b" strokeWidth={6} strokeLinecap="round" /><path d="M50 46 C36 46 26 38 24 26 C38 26 48 32 50 46 Z" fill="#5fc455" /><path d="M50 40 C50 28 58 20 72 18 C72 32 62 40 50 40 Z" fill="#7bd36b" /><path d="M24 62 H76 L68 94 H32 Z" fill="#c8693a" /></svg>
);

const NewDays: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const xm = 5 + 2 * ease(f, 4, 26);
  const P = mk(RECT, xm);
  const tk = [...dayTicks(5), ...dayTicks(7, 1).slice(5).map((k) => ({ ...k, op: ease(f, 10, 18) }))];
  const uA = f < L2 ? 4.5 : f < L4 ? 4.5 + 0.5 * ease(f, L2 + 4, 20) : 5 + 1 * ease(f, L4 + 4, 20) + 0.5 * ease(f, L5 + 20, 90);
  const uW = f < L3 ? 4.5 : f < L5 ? 4.5 + 0.5 * ease(f, L3 + 4, 22) : f < L6 ? 5 + 1 * ease(f, L5 + 10, 55) : 6 + 1 * ease(f, L6 + 6, 70);
  const x = (d: number) => P.X(d), y = (v: number) => P.Y(v);
  const potK = ease(f, L6 + 70, 50);
  return (
    <Dark scene={scene} inn={false}>
      <Chart xMax={xm} xTicks={tk} start={0} yTitle="cm">
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} r={20} />)}
        <Plot fn={fA} to={uA} color={AI.glow} />
        <Plot fn={wiggle} to={uW} color={AI.amber} width={11} />
        <Dot d={5} h={12} hollow color="#fff" r={22} start={L1 + 6} />
        <Dot d={6} h={13} hollow color="#fff" r={22} start={L1 + 22} />
        <Bar d={5} from={11} to={12} start={at(scene, 2, 0.6)} label="1" side={-1} dd={-0.17} lf={44} dx={6} />
        <Bar d={5} from={11} to={12} start={at(scene, 3, 0.6)} label="1" side={1} dd={0.17} lf={44} dx={6} />
        <Bar d={6} from={8} to={13} start={at(scene, 5, 0.55)} label="5" side={1} dd={0.05} lf={56} />
      </Chart>
      <Label x={x(5)} y={y(12) - 78} start={L1 + 10} size={44} color="#fff">12</Label>
      <Label x={x(6)} y={y(13) - 78} start={L1 + 26} size={44} color="#fff">13</Label>
      <Label x={360} y={166} start={4} end={L1} size={52} color="#fff" center={false}>{t('new days (never seen)', '新日子（没见过）')}</Label>
      <Label x={360} y={166} start={L2 + 2} end={L4} size={52} color={AI.glow} center={false} glow>{t('rule A, day 5: 2 × 5 + 1 = 11', '规则A，第5天：2 × 5 + 1 = 11')}</Label>
      <Label x={360} y={238} start={L3 + 2} end={L5} size={52} color={AI.amber} center={false} glow>{t('wiggly curve, day 5: 11. A tie!', '弯弯曲线，第5天：11。打平！')}</Label>
      <Label x={360} y={166} start={L4 + 2} size={52} color={AI.glow} center={false} glow>{t('rule A, day 6: 2 × 6 + 1 = 13', '规则A，第6天：2 × 6 + 1 = 13')}</Label>
      {f >= L4 + 24 && <div style={{ position: 'absolute', left: x(6) + 44, top: y(13) - 14, transform: `scale(${pop(f, L4 + 24)})`, display: 'flex', alignItems: 'center', gap: 8, fontSize: 52, fontWeight: 900, color: AI.glow }}><CheckSvg size={50} />0</div>}
      <Label x={360} y={238} start={L5 + 2} end={L6} size={52} color={AI.amber} center={false} glow>{t('wiggly curve, day 6: 8', '弯弯曲线，第6天：8')}</Label>
      <Label x={360} y={238} start={L6 + 2} size={52} color={AI.amber} center={false} glow>{t('wiggly curve, day 7: −1 cm', '弯弯曲线，第7天：−1 厘米')}</Label>
      {f >= L5 + 40 && f < L6 && <div style={{ position: 'absolute', left: x(6) - 24, top: y(8) - 96, transform: `scale(${pop(f, L5 + 40)})` }}><ResultMark ok={false} size={64} /></div>}
      <Label x={1290} y={612} start={L6 + 80} size={46} color="#fff" glow>{t('shorter than nothing!', '比什么都没有还矮！')}</Label>
      {f >= L6 + 60 && <div style={{ position: 'absolute', left: 1700, top: 470 + potK * 70, transform: `scale(${1 - 0.3 * potK})`, transformOrigin: '50% 100%', opacity: ease(f, L6 + 60, 10) }}><Pot size={200} /></div>}
      <Chime start={L2 + 70} />
    </Dark>
  );
};

const Table2: React.FC<{ x: number; y: number; start: number; active?: number; showErr?: boolean }> = ({ x, y, start, active }) => {
  const f = useCurrentFrame();
  const cols = [380, 230, 230];
  const head = [t('errors (cm)', '误差（厘米）'), t('day 5', '第5天'), t('day 6', '第6天')];
  const rows: [string, string, string[]][] = [[t('rule A', '规则A'), C.primary, ['1', '0']], [t('wiggly curve', '弯弯曲线'), C.amber, ['1', '5']]];
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), borderRadius: 28, background: '#fff', boxShadow: '0 10px 36px rgba(30,40,80,0.12)', overflow: 'hidden', width: 840 }}>
      <div style={{ display: 'flex', height: 90, background: '#eef0f8', alignItems: 'center' }}>{head.map((h, i) => <div key={i} style={{ width: cols[i], textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{h}</div>)}</div>
      {rows.map(([name, col, vals], r) => (
        <div key={r} style={{ display: 'flex', height: 130, alignItems: 'center', borderTop: `2px solid ${C.line}`, background: active === r ? 'rgba(12,194,129,0.1)' : undefined }}>
          <div style={{ width: cols[0], textAlign: 'center', fontSize: 50, fontWeight: 900, color: col as string, whiteSpace: 'nowrap' }}>{name}</div>
          {vals.map((v, i) => <div key={i} style={{ width: cols[i + 1], textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.red }}>{v}</div>)}
        </div>
      ))}
    </div>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Label x={510} y={122} start={4} size={52} color={C.ink}>{t('errors on the new days', '两个新日子里的误差')}</Label>
    <Table2 x={90} y={215} start={6} />
    <Label x={1440} y={110} start={at(scene, 0, 0.6)} size={62} color={C.ink}>{t('Mean error?', '平均误差是多少？')}</Label>
    <Label x={1440} y={190} start={at(scene, 1, 0.1)} size={62} color={C.violet}>{t('Who wins?', '谁赢了？')}</Label>
    <RingTimer scene={scene} seconds={5} x={1440} y={585} />
  </>
);

const Try2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const tab = 1 - ease(f, L2, 12);
  const cols = [420, 460, 460];
  const sb = (r: number, c: number): { v: string; win: boolean } => [[{ v: '½', win: false }, { v: '½', win: true }], [{ v: '0', win: true }, { v: '3', win: false }]][r][c];
  return (
    <>
      <div style={{ opacity: tab }}>
        <Table2 x={60} y={200} start={0} active={f < L1 ? 0 : 1} />
        <Label x={950} y={338} start={at(scene, 0, 0.45)} size={60} color={C.ink} center={false}>(1 + 0) ÷ 2 = <span style={{ color: C.primary }}>½</span> cm</Label>
        <Label x={950} y={478} start={at(scene, 1, 0.45)} size={60} color={C.ink} center={false}>(1 + 5) ÷ 2 = <span style={{ color: C.red }}>3</span> cm</Label>
      </div>
      {f >= L2 - 2 && (
        <div style={{ position: 'absolute', left: 250, top: 150, width: 1420, opacity: ease(f, L2, 10) }}>
          <Label x={710} y={-10} start={L2} size={52} color={C.muted}>{t('mean error (cm): smaller wins', '平均误差（厘米）：越小越好')}</Label>
          <div style={{ display: 'flex', height: 90, marginTop: 70 }}>
            {['', t('practice days', '练习的日子'), t('new days', '新日子')].map((h, i) => <div key={i} style={{ width: cols[i], textAlign: 'center', fontSize: 50, fontWeight: 900, color: i === 2 ? C.blue : C.muted, lineHeight: '90px', whiteSpace: 'nowrap' }}>{h}</div>)}
          </div>
          {[[t('rule A', '规则A'), C.primary], [t('wiggly curve', '弯弯曲线'), C.amber]].map(([nm, col], r) => (
            <div key={r} style={{ display: 'flex', height: 150, alignItems: 'center', background: '#fff', borderRadius: 28, marginBottom: 20, boxShadow: '0 8px 28px rgba(30,40,80,0.1)' }}>
              <div style={{ width: cols[0], textAlign: 'center', fontSize: 54, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{nm}</div>
              {[0, 1].map((c) => {
                const s = at(scene, 2, 0.2 + c * 0.35) + r * 10, cell = sb(r, c);
                const hi = f >= L3 && r === 0;
                return (
                  <div key={c} style={{ width: cols[c + 1], display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 100, fontWeight: 900, color: cell.win ? OK : C.ink, opacity: f >= s ? 1 : 0, transform: `scale(${f >= s ? (hi ? 1 : 0.6 + 0.4 * pop(f, s)) : 0.6})`, background: hi ? 'rgba(12,194,129,0.14)' : undefined, borderRadius: 24, height: 120 }}>
                    {cell.v}{cell.win && f >= s + 8 && <ResultMark ok size={70} />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
      {f >= L3 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontSize: 60, fontWeight: 900, color: C.ink, ...fadeUp(f, L3 + 4) }}>
          <span style={{ color: C.muted, fontSize: 44 }}>{t('rule A, practice:', '规则A，练习：')}</span> 2 ÷ 4 = <span style={{ color: C.primary }}>½</span>
          <span style={{ color: C.muted }}>=</span> <span style={{ color: C.primary }}>½</span> <span style={{ color: C.muted, fontSize: 44 }}>{t('new days', '新日子')}</span>
          <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, transform: `scale(${pop(f, L3 + 20)})` }}>{t('same!', '一样！')}</div>
        </div>
      )}
      <Chime start={L2 + 30} />
    </>
  );
};

const MiniChart: React.FC<{ rect: Rect; start: number; yMax?: number; children?: React.ReactNode }> = ({ rect, start, yMax = 12, children }) => (
  <Chart rect={rect} yMin={0} yMax={yMax} fs={26} start={start} xTicks={range(4).map((i) => ({ v: i + 1, label: String(i + 1) }))} yTicks={[]} yTitle="">{children}</Chart>
);

const Sheet: React.FC<{ x: number; y: number; start: number; title: string; rows: string[]; color: string; mark?: React.ReactNode; scale?: number }> = ({ x, y, start, title, rows, color, mark, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 440, height: 560, borderRadius: 24, background: '#fff', border: `6px solid ${color}`, boxShadow: '0 12px 40px rgba(30,40,80,0.15)', padding: '22px 30px', boxSizing: 'border-box', transform: `scale(${scale * (0.9 + 0.1 * pop(f, start))})`, opacity: ease(f, start, 8) }}>
      <div style={{ fontSize: 46, fontWeight: 900, color, textAlign: 'center', whiteSpace: 'nowrap' }}>{title}</div>
      {rows.map((r, i) => <div key={i} style={{ fontSize: 52, fontWeight: 800, color: C.ink, marginTop: 12, borderBottom: `3px dashed ${C.line}`, paddingBottom: 6, whiteSpace: 'nowrap' }}>{r}</div>)}
      {mark && <div style={{ position: 'absolute', right: 20, bottom: 14 }}>{mark}</div>}
    </div>
  );
};

const Name: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const r0: Rect = { l: 1260, t: 240, r: 1730, b: 580 };
  const r1: Rect = { l: 520, t: 200, r: 1480, b: 640 };
  const wob = [1.5, 2.5, 3.5];
  return (
    <>
      <Win to={L1}>
        <Label x={130} y={340} start={4} size={170} color={C.ink} center={false}>{t('over', '过')}<span style={{ color: C.red }}>{t('fitting', '拟合')}</span></Label>
        <DarkCard x={1180} y={160} w={600} h={500} start={at(scene, 0, 0.3)}>{null}</DarkCard>
        <MiniChart rect={r0} start={at(scene, 0, 0.3)} yMax={12}>
          <Plot fn={wiggle} to={4.5} color={AI.amber} width={8} yCap={12} />
          {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} r={15} />)}
        </MiniChart>
      </Win>
      <Win from={L1} to={L2}>
        <DarkCard x={380} y={110} w={1160} h={620} start={L1 + 2}>{null}</DarkCard>
        <MiniChart rect={r1} start={L1 + 4} yMax={12}>
          <Plot fn={fA} to={4.5} color="#ffffff" width={7} dashed opacity={0.75} yCap={12} />
          <Plot fn={wiggle} to={4.5} color={AI.amber} width={10} yCap={12} />
          {wob.map((d, i) => <Bar key={d} d={d} from={wiggle(d)} to={fA(d)} start={at(scene, 1, 0.45) + i * 8} w={12} />)}
          {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} r={17} />)}
        </MiniChart>
        <Label x={1000} y={150} start={at(scene, 1, 0.45)} size={50} color="#ff8a8a">{t('wobbles', '小起伏')}</Label>
        <Label x={1310} y={560} start={at(scene, 1, 0.65)} size={46} color="#fff">{t('real pattern', '真正的规律')}</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Sheet x={740} y={130} start={L2 + 2} title={t('practice sheet', '练习卷')} rows={['1.  A', '2.  C', '3.  B', '4.  …']} color={C.primary} />
        <Pill x={1240} y={300} start={at(scene, 2, 0.4)} color={C.violet} size={54}>{t('memorized answers', '背下来的答案')}</Pill>
      </Win>
      <Win from={L3} to={L4}>
        <Sheet x={300} y={140} start={L3 + 2} title={t('practice sheet', '练习卷')} rows={['1.  A', '2.  C', '3.  B', '4.  …']} color={C.primary} mark={<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 64, fontWeight: 900, color: OK }}>100%<ResultMark ok size={64} /></div>} />
        <div style={{ position: 'absolute', left: 810, top: 340, opacity: ease(f, at(scene, 3, 0.35), 10) }}><Arrow w={170} color={C.muted} /></div>
        <Sheet x={1180} y={140} start={at(scene, 3, 0.4)} title={t('real test', '真正的考试')} rows={['1.  ?', '2.  ?', '3.  ?', '4.  ?']} color={C.red} mark={<ResultMark ok={false} size={96} />} />
      </Win>
      <Win from={L4}>
        <Tree x={960} y={190} w={900} dy={100} levels={5} shownAt={[0, 4, 8, 12, 16]} />
        <div style={{ position: 'absolute', left: 1080, top: 690, transform: `rotate(-7deg) scale(${pop(f, L4 + 24)})`, border: `8px solid ${C.red}`, color: C.red, borderRadius: 20, padding: '4px 34px', fontSize: 80, fontWeight: 900, background: 'rgba(255,255,255,0.92)', whiteSpace: 'nowrap' }}>{t('overfit', '过拟合')}</div>
      </Win>
    </>
  );
};

const Person: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><circle cx={46} cy={28} r={18} fill="#f3c9a0" /><path d="M14 92 C14 62 28 52 46 52 C64 52 78 62 78 92 Z" fill={C.violet} /><g transform="translate(70 66)"><circle r={22} fill={C.amber} stroke="#fff" strokeWidth={4} /><circle cx={0} cy={5} r={7} fill="#fff" /><circle cx={-9} cy={-6} r={3.6} fill="#fff" /><circle cx={0} cy={-10} r={3.6} fill="#fff" /><circle cx={9} cy={-6} r={3.6} fill="#fff" /></g></svg>
);
const Cloth: React.FC<{ w: number; h: number; op: number }> = ({ w, h, op }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: 18, background: 'repeating-linear-gradient(45deg, #9aa3bd, #9aa3bd 14px, #8791ad 14px, #8791ad 28px)', opacity: op, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: '#fff' }}>?</div>
);

const Catch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const CW = 540, CH = 560, CY = 120, XS = [90, 690, 1290];
  const card = (i: number, start: number, title: string, body: React.ReactNode) => (
    f >= start && (
      <div style={{ position: 'absolute', left: XS[i], top: CY, width: CW, height: CH, borderRadius: 36, background: '#fff', boxShadow: '0 12px 40px rgba(30,40,80,0.13)', border: `5px solid ${[C.primary, C.violet, C.amber][i]}`, boxSizing: 'border-box', transform: `scale(${0.92 + 0.08 * pop(f, start)})`, opacity: ease(f, start, 10), overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 22px' }}>
          <div style={{ width: 62, height: 62, borderRadius: 31, background: [C.primary, C.violet, C.amber][i], color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{i + 1}</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>{title}</div>
        </div>
        {body}
      </div>
    )
  );
  const reveal = ease(f, L2 - 20, 18);
  const capOp = (s: number) => ease(f, s, 10);
  return (
    <>
      <Label x={960} y={290} start={4} end={L1 + 6} size={150} color={C.ink}>{t('3 habits', '3个好习惯')}</Label>
      {card(0, L1 + 2, t('Hide some examples', '藏起一些例子'), (
        <div style={{ position: 'absolute', inset: 0, top: 110 }}>
          <div style={{ position: 'absolute', left: 40, top: 40 }}>
            {range(4).map((i) => <div key={i} style={{ position: 'absolute', left: i * 8, top: -i * 8, opacity: ease(f, L1 + 10 + i * 4, 8) }}><CardArt animal={i % 2 ? 'husky' : 'wolf'} ground={i % 2 ? 'grass' : 'snow'} size={150} /></div>)}
          </div>
          <div style={{ position: 'absolute', left: 60, top: 230, fontSize: 44, fontWeight: 900, color: C.primary }}>{t('learn', '用来学')}</div>
          <div style={{ position: 'absolute', left: 310, top: 40, width: 170, height: 170 }}>
            {range(3).map((i) => <div key={i} style={{ position: 'absolute', left: i * 6, top: -i * 6 }}><CardArt animal={i % 2 ? 'wolf' : 'husky'} ground={i % 2 ? 'snow' : 'grass'} size={150} /></div>)}
            <Cloth w={170} h={170} op={1 - reveal} />
          </div>
          <div style={{ position: 'absolute', left: 330, top: 230, fontSize: 44, fontWeight: 900, color: C.violet }}>{t('test', '用来考')}</div>
          <div style={{ position: 'absolute', left: 30, right: 30, top: 300, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.2, opacity: capOp(L2 + 6) }}>{t('score on never-seen examples', '看它在没见过的例子上的成绩')}</div>
        </div>
      ))}
      {card(1, L3 + 2, t('Check the clue', '检查线索'), (
        <div style={{ position: 'absolute', inset: 0, top: 100 }}>
          <div style={{ position: 'absolute', left: 120, top: 20 }}><AIViewPhoto size={300} radius={22} /></div>
          <svg style={{ position: 'absolute', left: 250, top: 120, transform: `scale(${pop(f, L3 + 14)})` }} width={230} height={230} viewBox="0 0 100 100"><circle cx={42} cy={42} r={30} fill="rgba(255,255,255,0.15)" stroke={C.violet} strokeWidth={8} /><path d="M64 64 L92 92" stroke={C.violet} strokeWidth={12} strokeLinecap="round" /></svg>
          <div style={{ position: 'absolute', left: 30, right: 30, top: 335, textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.ink, lineHeight: 1.2, opacity: capOp(at(scene, 3, 0.5)) }}>{t('it looked at the snow, not the animal', '它看的是雪，不是动物')}</div>
        </div>
      ))}
      {card(2, L4 + 2, t('Better examples', '用更好的例子'), (
        <div style={{ position: 'absolute', inset: 0, top: 100 }}>
          <Img src={WOLF_GRASS} style={{ position: 'absolute', left: 30, top: 20, width: 230, height: 230, borderRadius: 22, objectFit: 'cover', opacity: ease(f, L4 + 8, 10) }} />
          <Img src={HUSKY_THUMB} style={{ position: 'absolute', left: 280, top: 20, width: 230, height: 230, borderRadius: 22, objectFit: 'cover', opacity: ease(f, L4 + 18, 10) }} />
          <div style={{ position: 'absolute', left: 30, right: 30, top: 275, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: capOp(at(scene, 4, 0.5)) }}>
            <div style={{ position: 'relative', width: 90, height: 90 }}><SnowIcon size={90} glow={false} /><svg style={{ position: 'absolute', inset: 0 }} width={90} height={90} viewBox="0 0 100 100"><path d="M10 90 L90 10" stroke={NO} strokeWidth={11} strokeLinecap="round" /></svg></div>
            <div style={{ fontSize: 50, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{t('snow ≠ clue', '雪 ≠ 线索')}</div>
          </div>
        </div>
      ))}
      {f >= L5 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 705, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, ...fadeUp(f, L5 + 2) }}>
          <Person size={110} />
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{t('animal expert', '动物专家')}</div>
          <Arrow w={90} color={C.muted} />
          <div style={{ position: 'relative' }}><CardArt animal="husky" ground="snow" size={110} /><div style={{ position: 'absolute', right: -14, top: -14 }}><ResultMark ok={false} size={52} /></div></div>
        </div>
      )}
    </>
  );
};

const Real: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const rnd = mulberry32(12);
  const pile = range(70).map((i) => ({ x: 120 + rnd() * 1620, y: 300 + rnd() * 380, r: (rnd() - 0.5) * 60, s: 64 + rnd() * 30, a: i % 2 ? 'wolf' : 'husky', g: i % 3 ? 'snow' : 'grass' }));
  const hab = [t('1 · hide some', '1 · 藏起一些'), t('2 · check the clue', '2 · 检查线索'), t('3 · better examples', '3 · 更好的例子')];
  return (
    <>
      <Win to={L1}>
        {hab.map((h, i) => <div key={i} style={{ position: 'absolute', left: 90 + i * 600, top: 130, width: 540, height: 110, borderRadius: 30, background: '#fff', border: `5px solid ${[C.primary, C.violet, C.amber][i]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: C.ink, transform: `scale(${pop(f, 4 + i * 5)})`, whiteSpace: 'nowrap' }}>{h}</div>)}
        {pile.map((p, i) => <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, transform: `rotate(${p.r}deg) scale(${pop(f, 10 + (i % 25))})`, opacity: 0.9 }}><CardArt animal={p.a as 'wolf'} ground={p.g as 'snow'} size={p.s} /></div>)}
        <Label x={960} y={470} start={at(scene, 0, 0.5)} size={72} color={C.ink}><span style={{ background: 'rgba(255,255,255,0.94)', borderRadius: 30, padding: '8px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.2)' }}>{t('far more examples', '例子多得多')}</span></Label>
      </Win>
      <Win from={L1} to={L2}>
        <div style={{ position: 'absolute', left: 660, top: 190, width: 600, height: 420, borderRadius: 40, background: '#e9d9b8', border: '10px solid #b88a4a', boxShadow: '0 14px 44px rgba(30,40,80,0.2)', transform: `scale(${pop(f, L1 + 4)})` }}>
          {range(4).map((i) => <div key={i} style={{ position: 'absolute', left: 90 + i * 110, top: 40 + (i % 2) * 20 }}><CardArt animal={i % 2 ? 'wolf' : 'husky'} ground={i % 2 ? 'snow' : 'grass'} size={110} /></div>)}
          <div style={{ position: 'absolute', left: 250, top: 290, width: 100, height: 100, borderRadius: 24, background: '#b88a4a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width={70} height={70} viewBox="0 0 100 100"><rect x={20} y={44} width={60} height={46} rx={8} fill="#fff" /><path d="M32 46 V32 C32 14 68 14 68 32 V46" stroke="#fff" strokeWidth={10} fill="none" /></svg></div>
        </div>
        <Label x={960} y={650} start={at(scene, 1, 0.45)} size={96} color={C.ink}>{t('final test', '最后的考试')}</Label>
      </Win>
      <Win from={L2} to={L3}>
        <div style={{ position: 'absolute', left: 300, top: 250, transform: `scale(${pop(f, L2 + 2)})` }}><Tag kind="wolf" size={130} /></div>
        <div style={{ position: 'absolute', left: 760, top: 170, width: 760, height: 280, borderRadius: 60, background: '#fff', border: `6px solid ${C.muted}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, at(scene, 2, 0.45))})`, transformOrigin: '0 70%', opacity: ease(f, at(scene, 2, 0.45), 8) }}>
          <div style={{ fontSize: 104, fontWeight: 900, color: C.muted, textDecoration: 'line-through', textDecorationColor: C.red, textDecorationThickness: 8 }}>{t('maybe?', '可能？')}</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>{t('never said', '从没说过')}</div>
        </div>
        <Label x={960} y={560} start={at(scene, 2, 0.65)} size={100} color={C.ink}>{t('sure ≠ right', '很肯定 ≠ 对')}</Label>
      </Win>
      <Win from={L3}>
        <div style={{ position: 'absolute', left: 400, top: 150, width: 1120, height: 620, borderRadius: 40, background: '#fff', border: `8px solid ${C.primary}`, boxShadow: '0 14px 44px rgba(30,40,80,0.16)', padding: '40px 70px', boxSizing: 'border-box', transform: `scale(${pop(f, L3 + 2)})` }}>
          {[t('test', '检验'), t('check the clue', '检查线索'), t('better examples', '更好的例子')].map((w, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 36, height: 170, fontSize: 84, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, L3 + 10 + i * 14, 8) }}>
              <ResultMark ok size={96} />{w}
            </div>
          ))}
        </div>
      </Win>
    </>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const FS = 50;
  const defs = [
    { t: t('Fractions & percents: 4/10 = 40 %', '分数和百分数：4/10 = 40 %'), color: C.primary, start: at(scene, 1, 0.5), gx: 200, gy: 250, row: 0 },
    { t: t('The mean: (1 + 0) ÷ 2 = ½', '平均数：(1 + 0) ÷ 2 = ½'), color: C.violet, start: at(scene, 2, 0.15), gx: 200, gy: 390, row: 0 },
    { t: t('Samples: practice vs. new', '样本：练习和新例子'), color: C.blue, start: at(scene, 2, 0.6), gx: 200, gy: 530, row: 1 },
  ].map((c) => ({ ...c, w: Math.round(c.t.length * (ZH ? 50 : 28) + 70) }));
  const S = 0.8;
  const rowW = (r: number) => defs.filter((c) => c.row === r).reduce((a, c) => a + c.w * S + 20, -20);
  const acc = [(1920 - rowW(0)) / 2, (1920 - rowW(1)) / 2];
  const g = ease(f, L3, 24);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 120, width: 1620, height: 700, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      <Label x={960} y={150} start={6} size={64} color={C.ink}>{t('The math you used', '你用到的数学')}</Label>
      {defs.map((c, i) => {
        const w = c.w * S, rx = acc[c.row]; acc[c.row] += w + 20;
        const ty = c.row === 0 ? 300 : 300 + 120 * S + 28;
        const x = c.gx + (rx - c.gx) * g, y = c.gy + (ty - c.gy) * g, sc = 1 - (1 - S) * g;
        if (f < c.start) return null;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: c.w, height: 120, borderRadius: 60, background: c.color, color: '#fff', fontSize: FS, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, c.start) * sc})`, transformOrigin: '0 50%', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{c.t}</div>;
      })}
      <div style={{ position: 'absolute', left: 230, top: 640, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, L3 + 14) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{t('Grade 5–7 math', '5–7年级的数学')}</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

// ---- the season wall: one glowing tile per episode ----
const TILE_W = 380, TILE_H = 204;
const TILE_TITLES = [t('Pixels', '像素'), t('Word Map', '词语地图'), t('Closeness', '远近'), t('Neuron', '神经元'), t('Best Line', '最佳直线'), t('Downhill', '下山'), t('Next Word', '猜下一个词'), t('Creativity', '创意旋钮'), t('Edges', '边缘'), t('Layers', '多层'), t('20 Questions', '20个问题'), t('Overfitting', '过拟合')];
const Tile: React.FC<{ n: number; lit: number; children: React.ReactNode }> = ({ n, lit, children }) => (
  <div style={{ width: TILE_W, height: TILE_H, borderRadius: 28, background: 'rgba(255,255,255,0.06)', border: `4px solid ${lit > 0.5 ? AI.glow : 'rgba(170,180,255,0.3)'}`, boxShadow: lit > 0.5 ? `0 0 ${20 + 24 * lit}px ${AI.glow}88` : undefined, position: 'relative', overflow: 'hidden', opacity: 0.35 + 0.65 * lit }}>
    <div style={{ position: 'absolute', left: 16, top: 6, fontSize: 38, fontWeight: 900, color: AI.glow }}>{n}</div>
    <svg width={TILE_W} height={TILE_H - 44} viewBox="0 0 380 190" fontFamily={FONT}>{children}</svg>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 6, textAlign: 'center', fontSize: 38, fontWeight: 800, color: '#fff', whiteSpace: 'nowrap' }}>{TILE_TITLES[n - 1]}</div>
  </div>
);
const G = { stroke: AI.glow, fill: 'none', strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const TILE_ART: React.ReactNode[] = [
  <g key="1">{range(24).map((i) => <rect key={i} x={110 + (i % 6) * 26} y={34 + Math.floor(i / 6) * 34} width={24} height={30} rx={4} fill={AI.glow} opacity={0.25 + ((i * 37) % 10) / 14} />)}</g>,
  <g key="2">{[[120, 60, '#ff6b9d'], [150, 80, '#ff6b9d'], [250, 120, '#4d7dff'], [270, 90, '#4d7dff'], [190, 140, AI.amber], [310, 50, AI.amber]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={13} fill={c as string} />)}</g>,
  <g key="3"><circle cx={120} cy={110} r={15} fill={AI.glow} /><circle cx={270} cy={80} r={15} fill={AI.amber} /><path d="M135 107 L255 83" {...G} strokeDasharray="12 12" /></g>,
  <g key="4"><text x={190} y={130} textAnchor="middle" fontSize={84} fontWeight={900} fill={AI.glow}>× +</text></g>,
  <g key="5">{[[110, 140], [160, 120], [220, 90], [280, 50]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill={AI.glow} />)}<path d="M90 150 L300 40" {...G} /><path d="M160 120 V133 M280 50 V62" stroke={NO} strokeWidth={7} strokeLinecap="round" /></g>,
  <g key="6"><path d="M60 50 C120 190 260 190 320 50" {...G} /><circle cx={118} cy={112} r={15} fill={AI.amber} /></g>,
  <g key="7">{[[130, 95], [160, 70], [200, 130], [100, 55]].map(([h, y], i) => <rect key={i} x={90 + i * 62} y={170 - h} width={46} height={h} rx={6} fill={AI.glow} opacity={0.85} />)}</g>,
  <g key="8"><g transform="translate(135 25) scale(1.2)"><Dial size={110} color={AI.glow} /></g></g>,
  <g key="9"><path d="M120 150 V80 L150 40 L180 70 H240 L270 40 L300 80 V150 Z" {...G} /><circle cx={165} cy={105} r={8} fill={AI.glow} /><circle cx={255} cy={105} r={8} fill={AI.glow} /></g>,
  <g key="10">{[0, 1, 2].map((i) => <rect key={i} x={100 + i * 36} y={50 + i * 24} width={180} height={50} rx={10} {...G} opacity={0.5 + i * 0.25} />)}</g>,
  <g key="11"><circle cx={190} cy={44} r={16} fill={AI.glow} />{[110, 270].map((x) => <g key={x}><path d={`M190 60 L${x} 100`} {...G} /><circle cx={x} cy={110} r={14} fill={AI.glow} /></g>)}{[70, 150, 230, 310].map((x) => <g key={x}><path d={`M${x < 190 ? 110 : 270} 124 L${x} 158`} {...G} /><rect x={x - 11} y={150} width={22} height={22} rx={5} fill={AI.amber} /></g>)}</g>,
  <g key="12"><rect x={110} y={50} width={140} height={90} rx={45} fill={AI.amber} /><text x={180} y={112} textAnchor="middle" fontSize={38} fontWeight={900} fill="#2a1a00">{t('WOLF', '狼')}</text><circle cx={290} cy={100} r={34} fill={NO} /><path d="M276 86 L304 114 M304 86 L276 114" stroke="#fff" strokeWidth={9} strokeLinecap="round" /></g>,
];

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const litAt: Record<number, number> = { 1: at(scene, 1, 0.2), 2: at(scene, 1, 0.65), 4: at(scene, 2, 0.15), 5: at(scene, 2, 0.45), 6: at(scene, 2, 0.75), 7: at(scene, 3, 0.2), 9: at(scene, 3, 0.5), 11: at(scene, 3, 0.8) };
  const first = 1 - ease(f, L1 - 4, 10);
  return (
    <Dark scene={scene} out={false}>
      <div style={{ opacity: first }}>
        <div style={{ position: 'absolute', left: 90, top: 140 }}><ScanPhoto src={HUSKY_THUMB} mask={SNOW_MASK_THUMB} size={640} p={1} /></div>
        <WolfPill x={470} y={170} tx={650} ty={640} start={at(scene, 0, 0.2)} size={80} />
        <div style={{ position: 'absolute', left: 840, top: 240, width: 1000, fontSize: 80, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, 8) }}>{t(<>Test on <Glow>new examples</Glow>, not just practice.</>, <>别只看练习，<br />要用<Glow>新例子</Glow>来考！</>)}</div>
      </div>
      {f >= L1 - 4 && TILE_ART.map((art, i) => {
        const n = i + 1, row = Math.floor(i / 4), col = i % 4;
        const lit = f >= L4 ? ease(f, L4 + (i % 4) * 3, 14) : litAt[n] !== undefined ? ease(f, litAt[n], 14) : 0;
        return <div key={n} style={{ position: 'absolute', left: 155 + col * (TILE_W + 30), top: 118 + row * (TILE_H + 12), opacity: ease(f, L1 - 4 + i * 2, 10), transform: `scale(${0.9 + 0.1 * pop(f, L1 - 4 + i * 2)})` }}><Tile n={n} lit={lit}>{art}</Tile></div>;
      })}
      <Label x={960} y={790} start={L4 + 6} size={56} color="#fff" glow>{t("AI isn't magic. It's math you already know.", 'AI不是魔法，是你已经会的数学。')}</Label>
      <Win from={L5 - 4}>
        <SignOff start={L5 + 4} text={t('Keep asking how things work!', '继续好奇，多问几个为什么！')} tagline={t('The Math Inside AI · 12 episodes', 'AI里的数学 · 共12期')} />
      </Win>
    </Dark>
  );
};

// ---------------- thumbnails (packaging.md): a = default ----------------
const ThumbPhoto: React.FC<{ size: number; p?: number }> = ({ size, p = 1 }) => <ScanPhoto src={HUSKY_THUMB} mask={SNOW_MASK_THUMB} size={size} p={p} />;

const ThumbA: React.FC<{ hook: React.ReactNode[] }> = ({ hook }) => {
  const lw = ZH ? 650 : 540, S = ZH ? 600 : 680, left = lw + (1280 - lw - S) / 2, top = (720 - S) / 2;
  return (
    <>
      <AIThumbFrame hook={hook} hookSize={ZH ? 98 : 112} leftWidth={lw} chip={false}><div style={{ width: S }} /></AIThumbFrame>
      <div style={{ position: 'absolute', left, top }}><ThumbPhoto size={S} /></div>
      <WolfPill x={left + S * 0.5 + 24} y={top + 36} tx={left + S * 0.84} ty={top + S * 0.9} start={0} still size={ZH ? 100 : 92} />
    </>
  );
};

const ThumbB: React.FC = () => (
  <AIPanel style={{ fontFamily: FONT }}>
    <div style={{ position: 'absolute', top: 18, left: 0, right: 0, textAlign: 'center', fontSize: 92, fontWeight: 900, lineHeight: 1.05, textShadow: '0 4px 24px rgba(0,0,0,0.6)' }}>{t(<>100% Right, Still <Glow color={AI.amber}>WRONG</Glow></>, <>练习全对，<Glow color={AI.amber}>还是错</Glow></>)}</div>
    <Img src={HUSKY_THUMB} style={{ position: 'absolute', left: 50, top: 245, width: 400, height: 400, borderRadius: 28, objectFit: 'cover', boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }} />
    <div style={{ position: 'absolute', left: 480, top: 380 }}><Arrow w={130} color={AI.glow} /></div>
    <div style={{ position: 'absolute', left: 660, top: 150 }}><AIViewPhoto src={HUSKY_THUMB} mask={SNOW_MASK_THUMB} size={560} radius={30} style={{ boxShadow: `0 0 50px ${AI.glow}66` }} /></div>
    <WolfPill x={950} y={160} tx={1050} ty={600} start={0} still size={84} />
  </AIPanel>
);

export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'a'; // a = poster.jpg (packaging.md)
  if (v === 'b') return <ThumbB />;
  if (v === 'c') return <ThumbA hook={t(['It Only', 'Saw', <Glow key="s">SNOW</Glow>], ['它只看到了', <Glow key="s">雪</Glow>])} />;
  return <ThumbA hook={t(['100%', 'Right,', 'Still', <Glow key="w" color={AI.amber}>WRONG</Glow>], ['练习全对，', <Glow key="w" color={AI.amber}>还是错</Glow>])} />;
};

/** WeChat Channels covers (zh): 3:4 (wide=false) and 4:3 (wide). */
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const hook = (size: number, lines: boolean) => (
    <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
      {lines ? <><div>练习全对，</div><div><Glow color={AI.amber}>还是错</Glow></div></> : <>练习全对，<Glow color={AI.amber}>还是错</Glow></>}
    </div>
  );
  const line = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 800, color: SOFT }}>AI里的数学 · 第12期</div>;
  if (!wide) {
    return (
      <AIPanel style={{ fontFamily: ZH_FONT }}>
        <div style={{ position: 'absolute', left: 100, top: 90 }}><ThumbPhoto size={880} /></div>
        <WolfPill x={610} y={110} tx={820} ty={830} start={0} still size={96} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center' }}>{hook(128, false)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, display: 'flex', justifyContent: 'center' }}>{line(52)}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <div style={{ position: 'absolute', left: 70, top: 160 }}><ThumbPhoto size={760} /></div>
      <WolfPill x={380} y={175} tx={700} ty={800} start={0} still size={90} />
      <div style={{ position: 'absolute', left: 870, top: 0, bottom: 0, width: 560, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 50 }}>
        {hook(112, true)}
        {line(44)}
      </div>
    </AIPanel>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, hello: Hello, recall: Recall, photos: Photos, perfect: Perfect, try1: Try1, 'try1-answer': Try1Answer, study: Study, plant: Plant, knobs: Knobs,
  'new-days': NewDays, try2: Try2, 'try2-answer': Try2Answer, name: Name, catch: Catch, real: Real, 'math-used': MathUsed, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge={t('The Math Inside AI', 'AI里的数学')} font={FONT} /> : null;
