import { AbsoluteFill, Audio, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';
import { AI, AIPanel, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';

export const SLUG = '2026-12-07-ai-neuron-zh';
const PARK = staticFile(`${SLUG}/park.jpg`);
const PARK_RAIN = staticFile(`${SLUG}/park-rain.jpg`);
const PARK_THUMB = staticFile(`${SLUG}/park-thumb.jpg`);
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const RED = '#ff5a5a', GREEN = '#21c45d', AMBER = '#ffc247', BLUE = '#4d7dff', VIOLET = '#7b61ff';
const SMILEY = ['00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100'];
// Data (verify.py): weights W, line to beat 6, the 16 three-fact days.
const W = { sun: 3, book: 4, friend: 2, rain: -5 };
const DAYS3 = (() => { const a: number[] = []; for (const s of [0, 1]) for (const h of [0, 1]) for (const f of [0, 1, 2, 3]) a.push(s * 3 + h * 4 + f * 2); return a; })();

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

/** A glowing outline (the AI view) or a plain one, pulsing a little. Coordinates are absolute. */
const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; radius?: number; width?: number }> = ({ x, y, w, h, start, end = INF, color = AI.amber, radius = 16, width = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 4, top: y - 4, width: w + 8, height: h + 8, boxSizing: 'border-box', border: `${width}px solid ${color}`, borderRadius: radius, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      transform: `scale(${1 + (1 - p) * 0.25 + 0.015 * Math.sin((f - start) / 5)})`, boxShadow: `0 0 22px ${color}, inset 0 0 14px ${color}55` }} />
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** Dark full-screen scene. Fades in / out over the light background unless the neighbour is dark too. */
const Dark: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = true, out = true, children }) => {
  const f = useCurrentFrame();
  const o = (inn ? ease(f, 0, 10) : 1) * (out ? 1 - ease(f, scene.frames - 10, 10) : 1);
  return <AbsoluteFill style={{ opacity: o }}><AIPanel style={{ fontFamily: ZH_FONT }}>{children}</AIPanel></AbsoluteFill>;
};

/** The AI's view on a light scene: a dark rounded card. */
const DarkCard: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)',
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

const CheckSvg: React.FC<{ size: number; color?: string }> = ({ size, color = AI.glow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 8px ${color})` }}>
    <circle cx={50} cy={50} r={44} fill="none" stroke={color} strokeWidth={9} />
    <path d="M28 52 L44 68 L74 32" stroke={color} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);


// ---------- flat icons (Vantee palette) ----------
type IconK = 'sun' | 'book' | 'friend' | 'rain';
const Icon: React.FC<{ k: IconK; size: number; n?: number }> = ({ k, size, n = 1 }) => {
  if (k === 'sun') return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {range(8).map((i) => <rect key={i} x={46} y={4} width={8} height={18} rx={4} fill={AMBER} transform={`rotate(${i * 45} 50 50)`} />)}
      <circle cx={50} cy={50} r={22} fill={AMBER} />
    </svg>
  );
  if (k === 'book') return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <rect x={14} y={10} width={72} height={80} rx={9} fill={VIOLET} />
      <rect x={22} y={10} width={64} height={80} rx={7} fill="#fff" />
      <rect x={14} y={10} width={12} height={80} rx={5} fill="#5b43d6" />
      <path d="M38 52 L50 64 L72 36" stroke={GREEN} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (k === 'rain') return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path d="M28 62 C10 62 8 38 28 36 C30 18 58 14 66 32 C86 28 94 60 74 62 Z" fill="#9db0d8" />
      {[30, 48, 66].map((x) => <rect key={x} x={x} y={70} width={6} height={18} rx={3} fill={BLUE} transform={`rotate(15 ${x} 70)`} />)}
    </svg>
  );
  const w = n > 1 ? 100 + (n - 1) * 34 : 100;
  return (
    <svg width={size * (w / 100)} height={size} viewBox={`0 0 ${w} 100`}>
      {range(Math.max(1, n)).map((i) => (
        <g key={i} transform={`translate(${i * 34} 0)`}>
          <circle cx={50} cy={30} r={17} fill="#ffb98a" />
          <path d="M20 90 C20 60 36 52 50 52 C64 52 80 60 80 90 Z" fill={BLUE} />
        </g>
      ))}
    </svg>
  );
};
const nIcon = (k: IconK, size: number, n?: number) => <Icon k={k} size={size} n={n} />;

// ---------- the three cards of thumbnail a: 1 x 3, 1 x 4, 2 x 2 -> 11 -> GO ----------
const CARDS: { k: IconK; v: number; w: number; n?: number }[] = [{ k: 'sun', v: 1, w: 3 }, { k: 'book', v: 1, w: 4 }, { k: 'friend', v: 2, w: 2, n: 2 }];
const CardStack: React.FC<{ x: number; y: number; k: number; f?: number; cardsAt?: number[]; prodAt?: number[]; sumAt?: number; goAt?: number; stat?: boolean; hideIcons?: boolean; noSum?: boolean; cw?: number }> = ({
  cw = 600, x, y, k, f = 0, cardsAt = [0, 0, 0], prodAt = [INF, INF, INF], sumAt = INF, goAt = INF, stat = false, hideIcons = false, noSum = false,
}) => {
  const pr = (s: number) => (stat ? 1 : ease(f, s, 12));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${k})`, transformOrigin: '0 0', width: 980, height: 440, fontFamily: ZH_FONT }}>
      {CARDS.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: i * 154, width: cw, height: 132, borderRadius: 30, background: 'rgba(24,34,100,0.92)', border: `3px solid ${AI.glow}aa`, boxShadow: `0 0 34px ${AI.glow}55`,
          opacity: pr(cardsAt[i]), transform: `translateX(${(1 - pr(cardsAt[i])) * 40}px)` }}>
          {!hideIcons && <div style={{ position: 'absolute', left: 22, top: 16, width: 130, display: 'flex', alignItems: 'center' }}>{nIcon(c.k, 100, c.n)}</div>}
          <div style={{ position: 'absolute', left: 170, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', color: '#fff', textShadow: '0 0 20px rgba(255,255,255,0.4)' }}>
            {c.v}<span style={{ color: '#9fb0ff', margin: '0 18px' }}>×</span><span style={{ color: AI.glow }}>{c.w}</span>
          </div>
          {prodAt[i] < INF && <div style={{ position: 'absolute', right: 22, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 92, fontWeight: 900, color: '#fff', opacity: ease(f, prodAt[i], 8), transform: `translateX(${(1 - pr(prodAt[i])) * -90}px)` }}><span style={{ color: '#9fb0ff', marginRight: 14 }}>=</span>{c.v * c.w}</div>}
        </div>
      ))}
      {!noSum && (
        <>
          <div style={{ position: 'absolute', left: cw + 25, top: 14, bottom: 14, width: 6, borderRadius: 3, background: AI.glow, boxShadow: `0 0 22px ${AI.glow}`, opacity: pr(sumAt) }} />
          <div style={{ position: 'absolute', left: cw + 60, top: -10, whiteSpace: 'nowrap', fontSize: 250, fontWeight: 900, lineHeight: 1.15, color: AI.glow, textShadow: `0 0 50px ${AI.glow}`, opacity: pr(sumAt), transform: `scale(${stat ? 1 : pop(f, sumAt)})`, transformOrigin: '0 50%' }}><span style={{ fontSize: 100, color: '#9fb0ff', textShadow: 'none', marginRight: 14 }}>=</span>11</div>
          <div style={{ position: 'absolute', left: cw + 72, top: 300, display: 'flex', alignItems: 'center', gap: 14, background: GREEN, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 90, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 0 40px ${GREEN}`, opacity: pr(goAt), transform: `scale(${stat ? 1 : pop(f, goAt)})`, transformOrigin: '0 50%' }}>去 <CheckSvg size={72} color="#fff" /></div>
        </>
      )}
    </div>
  );
};

// ---------- thumbnails ----------
const ThumbHook: React.FC<{ lines: React.ReactNode[]; size: number; style?: React.CSSProperties }> = ({ lines, size, style }) => (
  <div style={{ position: 'absolute', fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.0, textShadow: '0 4px 24px rgba(0,0,0,0.85), 0 0 10px rgba(0,0,0,0.6)', ...style }}>{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
);
const PhotoLeft: React.FC<{ w: number }> = ({ w }) => (
  <>
    <Img src={PARK_THUMB} style={{ position: 'absolute', left: 0, top: 0, width: w, height: 720, objectFit: 'cover' }} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: 720, background: `linear-gradient(90deg, transparent 55%, ${AI.bg0} 100%), linear-gradient(0deg, rgba(5,8,30,0.82) 0%, transparent 52%)` }} />
  </>
);
const ThumbA: React.FC<{ hook: React.ReactNode[]; size?: number }> = ({ hook, size = 112 }) => (
  <AIPanel style={{ fontFamily: ZH_FONT }}>
    <PhotoLeft w={560} />
    <ThumbHook lines={hook} size={size} style={{ left: 34, bottom: 36 }} />
    <CardStack x={585} y={150} k={0.74} cw={470} stat />
  </AIPanel>
);
const ThumbB: React.FC = () => {
  const ys = [105, 265, 425, 585];
  const ks: { k: IconK; w: string; c: string }[] = [{ k: 'sun', w: '×3', c: AI.glow }, { k: 'book', w: '×4', c: AI.glow }, { k: 'friend', w: '×2', c: AI.glow }, { k: 'rain', w: '×−5', c: RED }];
  const cy = 345;
  return (
    <AIPanel>
      <Img src={PARK_THUMB} style={{ position: 'absolute', left: 0, top: 0, width: 440, height: 720, objectFit: 'cover', filter: 'brightness(0.5)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 440, height: 720, background: `linear-gradient(90deg, transparent 70%, ${AI.bg0} 100%)` }} />
      <ThumbHook lines={['去公园', '还是', <Glow color={AMBER}>回家？</Glow>]} size={104} style={{ left: 28, top: 40 }} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1280} height={720}>
        {ys.map((y, i) => <path key={i} d={`M 700 ${y} C 760 ${y}, 760 ${cy}, 812 ${cy}`} stroke={ks[i].c} strokeWidth={i === 3 ? 9 : 7} fill="none" style={{ filter: `drop-shadow(0 0 8px ${ks[i].c})` }} />)}
        <path d="M 990 345 H 1040 M 1026 325 L 1050 345 L 1026 365" stroke={AI.glow} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {ys.map((y, i) => (
        <div key={i} style={{ position: 'absolute', left: 470, top: y - 45, display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 96, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{nIcon(ks[i].k, 84)}</div>
          <div style={{ fontSize: 66, fontWeight: 900, color: ks[i].c, textShadow: `0 0 18px ${ks[i].c}`, whiteSpace: 'nowrap' }}>{ks[i].w}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 806, top: cy - 100, width: 200, height: 200, borderRadius: 100, background: `radial-gradient(circle, #fff 0%, ${AI.glow} 50%, #14a37a 100%)`, boxShadow: `0 0 80px 18px ${AI.glow}88` }} />
      <div style={{ position: 'absolute', left: 1060, top: 190, width: 190, height: 110, borderRadius: 55, background: GREEN, color: '#fff', fontSize: 78, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 50px ${GREEN}` }}>去</div>
      <div style={{ position: 'absolute', left: 1060, top: 400, width: 190, height: 110, borderRadius: 55, background: 'rgba(255,194,71,0.22)', border: `4px solid ${AMBER}66`, color: '#ffc247aa', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>留在家</div>
    </AIPanel>
  );
};
/** WeChat Channels 3:4 / 4:3 cover (also the Xiaohongshu cover): park photo + the three cards = 11, hook, series line. No answer, no link. */
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const hook = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.08, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>只是<Glow>加法？</Glow></div>;
  const line = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 800, color: '#c9d2ff' }}>AI里的数学 · 第4期</div>;
  if (!wide) {
    return (
      <AIPanel style={{ fontFamily: ZH_FONT }}>
        <Img src={PARK_THUMB} style={{ position: 'absolute', left: 100, top: 80, width: 880, height: 520, objectFit: 'cover', objectPosition: '50% 62%', borderRadius: 36, boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 625, textAlign: 'center', display: 'flex', justifyContent: 'center' }}>{hook(150)}</div>
        <CardStack x={105} y={850} k={0.95} cw={470} stat />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1310, display: 'flex', justifyContent: 'center' }}>{line(52)}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <Img src={PARK_THUMB} style={{ position: 'absolute', left: 60, top: 80, width: 520, height: 920, objectFit: 'cover', borderRadius: 36, boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }} />
      <CardStack x={650} y={110} k={0.8} cw={470} stat />
      <div style={{ position: 'absolute', left: 650, top: 520 }}>{hook(130)}</div>
      <div style={{ position: 'absolute', left: 650, top: 700 }}>{line(50)}</div>
    </AIPanel>
  );
};

export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'a'; // a = poster.jpg (packaging.md)
  return v === 'b' ? <ThumbB /> : v === 'c' ? <ThumbA hook={['晴天加朋友', <>等于<Glow>去</Glow>？</>]} size={100} /> : <ThumbA hook={['只是', <Glow>加法？</Glow>]} size={140} />;
};

// =====================================================================================================================
// The decider widget (dark AI view): fact rows (icon, name, value x weight = product), wires into one glowing circle
// (the score), an arrow to a GO / STAY switch and the line-to-beat chip. Coordinates are in widget space (1700 x 640).
// =====================================================================================================================
type DCell = { t: React.ReactNode; at: number; hi?: number };
type DRow = { k: IconK; label: string; n?: number; show: number; v?: DCell; w?: DCell; p?: DCell; ops?: number; wire?: number; dimAt?: number; ring?: [number, number] };
type DSwitch = { idle?: number; ghost?: number; go?: number; stay?: number };
const RH = 150;
const wcolor = (t: React.ReactNode) => (String(t).startsWith('−') || String(t).startsWith('-') ? RED : GREEN);
const Decider: React.FC<{ rows: DRow[]; x?: number; y?: number; s?: number; circle?: { t: React.ReactNode; at: number; bump?: number; fs?: number; label?: React.ReactNode; labelAt?: number }; sw?: DSwitch; chip?: { at: number; both?: boolean; text?: [string, string] }; plus?: number; header?: React.ReactNode; fontFamily?: string; idleText?: string; goText?: string; stayText?: string; children?: React.ReactNode }> = ({
  rows, x = 110, y = 130, s = 1, circle, sw, chip, plus, children, idleText = '去 / 留在家', goText = '去', stayText = '留在家',
}) => {
  const f = useCurrentFrame();
  const n = rows.length;
  const cy = (n * RH) / 2 - 15;
  const cx = 1140;
  const cell = (c: DCell | undefined) => (c ? ease(f, c.at, 8) : 0);
  const bump = (c?: DCell) => (c && c.hi !== undefined ? 1 + 0.22 * ease(f, c.hi, 10) : 1);
  const swv = (kind: 'go' | 'stay' | 'idle' | 'ghost') => (sw && sw[kind] !== undefined ? f >= (sw[kind] as number) : false);
  const stayOn = swv('stay'), goOn = swv('go') && !stayOn, ghostOn = swv('ghost') && !stayOn && !goOn;
  const idleOn = swv('idle') && !stayOn && !goOn && !ghostOn;
  const pill = (bg: string, fg: string, t: string, glow: boolean, o = 1, extra: React.CSSProperties = {}) => (
    <div style={{ position: 'absolute', left: 1400, top: cy - 72, width: 280, height: 144, borderRadius: 72, background: bg, color: fg, fontSize: t.length > 5 ? 50 : t.length > 3 ? 70 : 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, whiteSpace: 'nowrap',
      boxShadow: glow ? `0 0 60px ${bg}` : 'none', ...extra }}>{t}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1700, height: 640, transform: `scale(${s})`, transformOrigin: '0 0', fontFamily: ZH_FONT, color: '#fff' }}>
      {rows.map((r, i) => {
        const ty = i * RH, cyr = ty + 60;
        const show = ease(f, r.show, 12);
        if (f < r.show) return null;
        const dim = r.dimAt !== undefined ? 1 - 0.68 * ease(f, r.dimAt, 12) : 1;
        const red = r.k === 'rain';
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 0, top: ty, width: 940, height: 120, opacity: show * dim, transform: `translateX(${(1 - show) * 60}px)` }}>
              <div style={{ position: 'absolute', left: 0, top: 10, width: 130, height: 100, display: 'flex', alignItems: 'center' }}>{nIcon(r.k, 100, r.n)}</div>
              <div style={{ position: 'absolute', left: 140, top: 0, height: 120, width: 250, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 800, color: '#dfe6ff', whiteSpace: 'nowrap' }}>{r.label}</div>
              <div style={{ position: 'absolute', left: 395, top: 10, width: 120, height: 100, borderRadius: 22, background: '#fff', color: AI.bg0, fontSize: 78, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: cell(r.v), transform: `scale(${r.v ? pop(f, r.v.at) * bump(r.v) : 0})`, boxShadow: r.v && r.v.hi !== undefined ? `0 0 30px ${AMBER}` : 'none' }}>{r.v?.t}</div>
              {r.ops !== undefined && <div style={{ position: 'absolute', left: 520, top: 0, height: 120, width: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: '#9fb0ff', opacity: ease(f, r.ops, 8) }}>×</div>}
              <div style={{ position: 'absolute', left: 575, top: 10, width: 160, height: 100, borderRadius: 50, background: r.w && String(r.w.t) === '' ? 'rgba(255,255,255,0.18)' : r.w ? wcolor(r.w.t) : 'transparent', color: '#fff', fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: cell(r.w), transform: `scale(${r.w ? pop(f, r.w.at) * bump(r.w) : 0})`, boxShadow: r.w && r.w.hi !== undefined ? `0 0 40px ${wcolor(r.w.t)}` : 'none', border: r.w && String(r.w.t) === '' ? '3px dashed rgba(255,255,255,0.45)' : 'none' }}>{r.w?.t}</div>
              {r.ops !== undefined && <div style={{ position: 'absolute', left: 745, top: 0, height: 120, width: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: '#9fb0ff', opacity: ease(f, r.ops, 8) }}>=</div>}
              <div style={{ position: 'absolute', left: 800, top: 10, width: 130, height: 100, borderRadius: 22, border: `3px solid ${r.p && String(r.p.t).startsWith('−') ? RED : AI.glow}99`, background: 'rgba(20,30,100,0.8)', color: r.p && String(r.p.t).startsWith('−') ? RED : '#fff', fontSize: 78, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: cell(r.p), transform: `scale(${r.p ? pop(f, r.p.at) : 0})`, boxShadow: `0 0 24px ${r.p && String(r.p.t).startsWith('−') ? RED : AI.glow}66` }}>{r.p?.t}</div>
            </div>
            {r.ring && f >= r.ring[0] && f < r.ring[1] && <div style={{ position: 'absolute', left: -14, top: ty - 6, width: 970, height: 132, border: `6px solid ${AMBER}`, borderRadius: 30, boxShadow: `0 0 26px ${AMBER}`, opacity: ease(f, r.ring[0], 6) * (1 - ease(f, r.ring[1] - 7, 7)) }} />}
            {r.wire !== undefined && (
              <svg style={{ position: 'absolute', left: 0, top: 0, opacity: dim }} width={1700} height={640}>
                <path d={`M 940 ${cyr} C 990 ${cyr}, 975 ${cy}, 1012 ${cy}`} pathLength={1} stroke={red ? RED : AI.glow} strokeWidth={red ? 9 : 7} fill="none" strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, r.wire, 16)} style={{ filter: `drop-shadow(0 0 9px ${red ? RED : AI.glow})` }} />
              </svg>
            )}
            {plus !== undefined && r.wire !== undefined && f >= plus && (
              <div style={{ position: 'absolute', left: 962 - 28, top: cyr + (cy - cyr) * 0.3 - 28, width: 56, height: 56, borderRadius: 28, background: AI.bg0, border: `3px solid ${red ? RED : AI.glow}`, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, transform: `scale(${pop(f, plus + i * 3)})`, opacity: dim }}>{red ? '−' : '+'}</div>
            )}
          </div>
        );
      })}
      {circle && f >= circle.at - 1 && (
        <>
          <div style={{ position: 'absolute', left: cx - 130, top: cy - 130, width: 260, height: 260, borderRadius: 130, background: `radial-gradient(circle, #1b2a80 0%, #0f1a5c 70%)`, border: `5px solid ${AI.glow}`, boxShadow: `0 0 70px 14px ${AI.glow}77, inset 0 0 40px ${AI.glow}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: circle.fs ?? 140, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap',
            textShadow: `0 0 26px ${AI.glow}`, opacity: ease(f, circle.at, 8), transform: `scale(${pop(f, circle.at) * (1 + (circle.bump !== undefined && f >= circle.bump ? 0.2 * Math.max(0, 1 - (f - circle.bump) / 10) : 0))})` }}>{circle.t}</div>
          {circle.label && <div style={{ position: 'absolute', left: cx - 200, width: 400, top: cy + 150, textAlign: 'center', fontSize: 56, fontWeight: 900, color: AI.glow, whiteSpace: 'nowrap', opacity: ease(f, circle.labelAt ?? circle.at, 10) }}>{circle.label}</div>}
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1700} height={640}><path d={`M 1285 ${cy} H 1370 M 1348 ${cy - 22} L 1376 ${cy} L 1348 ${cy + 22}`} stroke={AI.glow} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, circle.at + 6, 10)} /></svg>
        </>
      )}
      {idleOn && pill('rgba(255,255,255,0.16)', '#c9d2ff', idleText, false, ease(f, sw!.idle!, 10), { border: '4px dashed rgba(255,255,255,0.4)' })}
      {ghostOn && pill(GREEN, '#fff', goText, false, 0.28)}
      {goOn && pill(GREEN, '#fff', goText, true, 1, { transform: `scale(${pop(f, sw!.go!)})` })}
      {stayOn && pill(AMBER, AI.bg0, stayText, true, 1, { transform: `perspective(600px) rotateX(${(1 - ease(f, sw!.stay!, 14)) * 85}deg)` })}
      {chip && f >= chip.at && (
        <div style={{ position: 'absolute', left: 1390, top: cy + 92, whiteSpace: 'nowrap', fontSize: 54, fontWeight: 900, lineHeight: 1.25, opacity: ease(f, chip.at, 10) }}>
          <div style={{ color: AI.glow }}>{chip.text?.[0] ?? '≥ 6 → 去'}</div>
          {chip.both && <div style={{ color: AMBER, opacity: ease(f, chip.at + 20, 10) }}>{chip.text?.[1] ?? '< 6 → 留在家'}</div>}
        </div>
      )}
      {children}
    </div>
  );
};
const dc = (t: React.ReactNode, at: number, hi?: number): DCell => ({ t, at, hi });

// =============== scenes ===============
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const push = 1 + 0.06 * ease(f, 0, L2 + 60);
  const P = 960; // dark panel: right half
  const slide = ease(f, L1, 22);
  const lift = ease(f, at(scene, 0, 0.35), 24);
  const land = ease(f, L1 + 6, 26);
  const startP = [{ x: 700, y: 150 }, { x: 1180, y: 700 }, { x: 1540, y: 700 }]; // sun in the sky, book on the grass, friends on the path
  const endP = [0, 1, 2].map((i) => ({ x: 990 + 22 * 0.78, y: 170 + i * 154 * 0.78 + 16 * 0.78 }));
  const cards = (s: number) => [L1 + 8 + s * 6, L1 + 14 + s * 6, L1 + 20 + s * 6];
  return (
    <AbsoluteFill style={{ opacity: 1 - ease(f, scene.frames - 10, 10) }}>
      <Img src={PARK} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, objectFit: 'cover', transform: `scale(${push})`, transformOrigin: '25% 50%' }} />
      <div style={{ position: 'absolute', left: P, top: 0, width: 1920 - P, height: 1080, overflow: 'hidden', transform: `translateX(${(1 - slide) * (1920 - P)}px)` }}>
        <AIPanel style={{ left: -P, width: 1920 }}>
          <CardStack x={990} y={170} k={0.78} cw={560} f={f} hideIcons cardsAt={cards(0)} prodAt={[L2 + 4, L2 + 14, L2 + 24]} sumAt={at(scene, 2, 0.4)} goAt={at(scene, 2, 0.78)} />
        </AIPanel>
      </div>
      {CARDS.map((c, i) => {
        const sp = startP[i], ep = { x: endP[i].x + 0, y: endP[i].y };
        const a = ease(f, 4 + i * 8, 14);
        const x = sp.x + (ep.x - sp.x) * land, y = sp.y - 70 * lift + (ep.y - (sp.y - 70)) * land + Math.sin((f + i * 9) / 7) * 5 * (1 - land);
        const sz = (150 - 50 * land) * 0.78 / 0.88;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, opacity: a, transform: `scale(${0.88 * 0 + 1})` }}>
            <div style={{ background: land > 0.9 ? 'transparent' : 'rgba(255,255,255,0.9)', borderRadius: 40, padding: land > 0.9 ? 0 : 14, boxShadow: land > 0.9 ? 'none' : '0 12px 30px rgba(0,0,0,0.35)', display: 'flex' }}>{nIcon(c.k, sz * 0.88, c.n)}</div>
          </div>
        );
      })}
      <Chime start={at(scene, 2, 0.78)} />
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ t: React.ReactNode; color: string; x: number; y: number; start: number; size?: number; w?: number }> = ({ t, color, x, y, start, size = 64, w }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6), background: color, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', textAlign: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{t}</div>;
};
const Arr: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; rot?: number }> = ({ x, y, w = 110, start, color = C.primary, rot = 0 }) => {
  const f = useCurrentFrame();
  return <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), transform: `rotate(${rot}deg)` }} width={w} height={w * 0.6} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
};
const PencilSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><g transform="rotate(45 50 50)"><rect x={40} y={6} width={20} height={64} rx={4} fill={AMBER} /><rect x={40} y={6} width={20} height={12} rx={4} fill="#ff8a8a" /><path d="M40 70 H60 L50 92 Z" fill="#f3d9b5" /><path d="M46 84 H54 L50 92 Z" fill="#333" /></g></svg>
);

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, at(scene, 1), 16);
  const ys = 470;
  const items: { t: string; c: string; x: number; w: number }[] = [{ t: '情况', c: C.primary, x: 95, w: 240 }, { t: '× 权重', c: VIOLET, x: 485, w: 400 }, { t: '+ 相加', c: BLUE, x: 1035, w: 260 }, { t: '去 / 留在家', c: '#e09a00', x: 1445, w: 380 }];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 230, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      {items.map((it, i) => (
        <Chip key={i} t={it.t} color={it.c} x={it.x} y={ys} w={it.w} start={at(scene, 1, 0.1 + i * 0.12)} size={54} />
      ))}
      {[0, 1, 2].map((i) => <Arr key={i} x={[355, 905, 1315][i]} y={ys + 22} w={90} start={at(scene, 1, 0.2 + i * 0.12)} />)}
      <div style={{ position: 'absolute', left: 840, top: 650, ...fadeUp(f, at(scene, 1, 0.65)) }}><PencilSvg size={150} /></div>
    </>
  );
};

const MiniGrid: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'grid', gridTemplateColumns: 'repeat(4,44px)', gap: 4, padding: 10, background: AI.bg0, borderRadius: 18 }}>
    {range(16).map((i) => <div key={i} style={{ width: 44, height: 44, borderRadius: 7, background: ['0110', '1001', '1001', '0110'][Math.floor(i / 4)][i % 4] === '1' ? AI.glow : '#26307a' }} />)}
  </div>
);
const MiniMap: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: 'absolute', left: x, top: y }} width={210} height={210} viewBox="0 0 210 210"><rect width={210} height={210} rx={18} fill={AI.bg0} />
    {[[50, 150, AI.glow], [75, 120, AI.glow], [150, 60, AMBER], [170, 90, AMBER], [110, 160, BLUE]].map(([a, b, c], i) => <circle key={i} cx={a as number} cy={b as number} r={14} fill={c as string} />)}</svg>
);
const MiniSongs: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: 'absolute', left: x, top: y }} width={210} height={210} viewBox="0 0 210 210"><rect width={210} height={210} rx={18} fill={AI.bg0} />
    <path d="M70 140 V60 L150 44 V124" stroke={AI.glow} strokeWidth={10} fill="none" strokeLinecap="round" /><circle cx={56} cy={142} r={18} fill={AI.glow} /><circle cx={136} cy={126} r={18} fill={AI.glow} /></svg>
);
const Recall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1] = [1].map((i) => at(scene, i));
  const cols = [{ x: 330, t: '图片', c: C.primary, G: MiniGrid }, { x: 960, t: '文字', c: VIOLET, G: MiniMap }, { x: 1590, t: '歌曲', c: BLUE, G: MiniSongs }];
  const grow = ease(f, scene.frames - 34, 30);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, L1, 12) }}>
        {cols.map((c, i) => {
          const s = at(scene, 0, 0.15 + i * 0.25);
          return (
            <div key={i} style={fadeUp(f, s)}>
              <div style={{ position: 'absolute', left: c.x - 105, top: 160 }}><c.G x={0} y={0} /></div>
              <Label x={c.x} y={400} start={s} size={68} color={C.ink}>{c.t}</Label>
              <Arr x={c.x - 30} y={500} w={90} start={s + 8} rot={90} />
              <Chip t="数字" color={c.c} x={c.x - 170} y={640} w={340} start={s + 14} size={58} />
            </div>
          );
        })}
      </div>
      <Label x={960} y={190} start={L1 + 4} end={scene.frames} size={84} color={C.ink}>AI拿数字<span style={{ color: C.primary }}>做</span>什么？</Label>
      <div style={{ position: 'absolute', left: 960 - 70, top: 520 - 70, width: 140, height: 140, borderRadius: 70, background: `radial-gradient(circle, #1b2a80 0%, #0f1a5c 70%)`, border: `5px solid ${AI.glow}`, boxShadow: `0 0 70px 14px ${AI.glow}77`, opacity: ease(f, L1 + 30, 14) * (1 - grow * 0.0), transform: `scale(${(0.4 + 0.6 * ease(f, L1 + 30, 14)) * (1 + grow * 16)})` }} />
    </>
  );
};

// Defaults for the day rows
const R = (k: IconK, label: string, show: number, o: Partial<DRow> = {}): DRow => ({ k, label, show, ...o });
const Header: React.FC<{ start: number; end?: number; children: React.ReactNode; color?: string }> = ({ start, end, children, color = AI.glow }) => (
  <Label x={1030} y={40} start={start} end={end} size={62} color={color} glow>{children}</Label>
);

const Facts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const toggle = (s: number) => (Math.floor((f - s) / 26) % 2 === 0 ? 1 : 0);
  const sunV = toggle(L1 + 8), hwStart = at(scene, 1, 0.5);
  const hwV = toggle(hwStart);
  const fr = Math.min(3, Math.floor(Math.max(0, f - (L2 + 14)) / 22));
  return (
    <Dark scene={scene} out={false}>
      <Header start={3}>用数字表示情况</Header>
      <Decider rows={[
        R('sun', '晴天', 14, { v: dc(sunV, L1 + 8) }),
        R('book', '作业写完', 14, { v: dc(hwV, hwStart) }),
        R('friend', '朋友', 14, { n: 2, v: dc(fr, L2 + 14) }),
      ]}>
        <Label x={640} y={RH * 0 + 14} start={L1 + 8} size={64} color={sunV ? AI.glow : '#9fb0ff'} center={false}>{sunV ? '1 = 是' : '0 = 否'}</Label>
        <Label x={640} y={RH * 1 + 14} start={hwStart} size={64} color={hwV ? AI.glow : '#9fb0ff'} center={false}>{hwV ? '1 = 是' : '0 = 否'}</Label>
        <div style={{ position: 'absolute', left: 640, top: RH * 2 + 6, height: 100, display: 'flex', alignItems: 'center', gap: 6, opacity: ease(f, L2 + 14, 8) }}>
          {fr === 0 ? <span style={{ fontSize: 56, fontWeight: 900, color: '#9fb0ff' }}>没人</span> : range(fr).map((i) => <span key={i}>{nIcon('friend', 84)}</span>)}
        </div>
      </Decider>
    </Dark>
  );
};

const Weights: SceneComponent = ({ scene }) => {
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const sunW = at(scene, 1, 0.1), hwW = at(scene, 1, 0.42), frW = L2 + 4;
  const f = useCurrentFrame();
  return (
    <Dark scene={scene} inn={false} out={false}>
      <Header start={3}>权重 = 算多少分</Header>
      <Decider rows={[
        R('sun', '晴天', 0, { v: dc(1, 0), ops: 6, w: dc(f >= sunW ? '3' : '', 12) }),
        R('book', '作业写完', 0, { v: dc(1, 0), ops: 6, w: { ...dc(f >= hwW ? '4' : '', 14), hi: f >= at(scene, 1, 0.62) ? at(scene, 1, 0.62) : undefined } }),
        R('friend', '朋友', 0, { n: 2, v: dc(2, 0), ops: 6, w: dc(f >= frW ? '2' : '', 16) }),
      ]}>
        <Label x={940} y={RH * 1 + 24} start={at(scene, 1, 0.66)} end={L2} size={52} color={AI.glow} center={false}>◀ 最大</Label>
        <Label x={655} y={RH * 2 + 100} start={frW + 6} size={44} color="#c9d2ff">每人</Label>
      </Decider>
    </Dark>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const [L1] = [1].map((i) => at(scene, i));
  const f = useCurrentFrame();
  void f;
  const base = [['sun', '晴天', 1, '3'], ['book', '作业写完', 1, '4'], ['friend', '朋友', 2, '2']] as const;
  return (
    <Dark scene={scene} inn={false} out={false}>
      <Header start={3}>先乘，再加</Header>
      <Decider plus={at(scene, 0, 0.55)} circle={{ t: '', at: at(scene, 0, 0.55), label: '得分' }} chip={{ at: L1 + 8, both: true }} sw={{ idle: L1 + 4 }}
        rows={base.map(([k, l, v, w], i) => R(k, l, 0, { n: k === 'friend' ? 2 : undefined, v: dc(v, 0), w: dc(w, 0), ops: at(scene, 0, 0.1 + i * 0.05), p: dc('', at(scene, 0, 0.2)), wire: at(scene, 0, 0.35 + i * 0.07) }))} />
    </Dark>
  );
};

const Day1: SceneComponent = ({ scene }) => {
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const done = f >= L3;
  return (
    <Dark scene={scene} inn={false} out={false}>
      <Decider plus={0} circle={{ t: f >= L2 ? '11' : '', at: 0, bump: L2, label: f >= L2 ? '3 + 4 + 4' : undefined }} chip={{ at: 0, both: true }} sw={{ idle: 0, go: L3 + 6 }}
        rows={[
          R('sun', '晴天', 0, { v: dc(1, 0), w: dc('3', 0), ops: 0, p: dc('3', at(scene, 0, 0.55)), wire: 0 }),
          R('book', '作业写完', 0, { v: dc(1, 0), w: dc('4', 0), ops: 0, p: dc('4', at(scene, 1, 0.05)), wire: 0 }),
          R('friend', '朋友', 0, { n: 2, v: dc(2, 0), w: dc('2', 0), ops: 0, p: dc('4', at(scene, 1, 0.55)), wire: 0 }),
        ]}>
        {done && <Label x={1140} y={RH * 1.5 - 15 + 225} start={L3} size={64} color="#fff" center>11 ≥ 6</Label>}
      </Decider>
      <Chime start={L3 + 6} />
    </Dark>
  );
};

const Day2: SceneComponent = ({ scene }) => {
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const f = useCurrentFrame();
  return (
    <Dark scene={scene} inn={false} out={false}>
      <Decider plus={0} circle={{ t: f >= at(scene, 1, 0.6) ? '3' : '', at: 0, bump: at(scene, 1, 0.6), label: f >= at(scene, 1, 0.6) ? '3 + 0 + 0' : undefined }} chip={{ at: 0, both: true }} sw={{ idle: 0, stay: L2 + 6 }}
        rows={[
          R('sun', '晴天', 0, { v: dc(1, 0), w: dc('3', 0), ops: 0, p: dc('3', at(scene, 0, 0.6)), wire: 0 }),
          R('book', '作业写完', 0, { v: dc(0, at(scene, 0, 0.3)), w: dc('4', 0), ops: 0, p: dc('0', at(scene, 1, 0.0)), wire: 0, dimAt: at(scene, 1, 0.45) }),
          R('friend', '朋友', 0, { n: 2, v: dc(0, at(scene, 0, 0.5)), w: dc('2', 0), ops: 0, p: dc('0', at(scene, 1, 0.3)), wire: 0, dimAt: at(scene, 1, 0.6) }),
        ]}>
        {f >= L2 && <Label x={1140} y={RH * 1.5 - 15 + 225} start={L2} size={64} color="#fff" center>3 {'<'} 6</Label>}
      </Decider>
      <Chime start={L2 + 6} />
    </Dark>
  );
};

const NumberLine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1] = [1].map((i) => at(scene, i));
  const x0 = 200, ux = 117, base = 640;
  const X = (v: number) => x0 + v * ux;
  const t1 = at(scene, 1, 0.38), t2 = at(scene, 1, 0.76);
  const pos = interpolate(f, [0, t1 - 4, t1 + 24, t2 - 6, t2 + 24, scene.frames - 40, scene.frames - 12], [6, 6, 2, 2, 12, 12, 6], clamp);
  const stack: Record<number, number> = {};
  return (
    <Dark scene={scene} inn={false} out>
      <Header start={3}>16种可能的一天</Header>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={x0 - 40} x2={X(13) + 40} y1={base} y2={base} stroke="#9fb0ff" strokeWidth={5} />
        {range(14).map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={base} y2={base + 16} stroke="#9fb0ff" strokeWidth={4} /><text x={X(v)} y={base + 62} fontSize={44} fontWeight={800} fill="#c9d2ff" textAnchor="middle" fontFamily={ZH_FONT}>{v}</text></g>)}
        {DAYS3.map((v, i) => {
          const k = stack[v] = (stack[v] ?? -1) + 1;
          const on = v >= pos - 0.01;
          const o = ease(f, 8 + i * 2, 8);
          return <circle key={i} cx={X(v)} cy={base - 38 - k * 62} r={25} fill={on ? GREEN : '#6a77c9'} opacity={o} style={{ filter: on ? `drop-shadow(0 0 10px ${GREEN})` : undefined }} />;
        })}
        <g opacity={ease(f, at(scene, 0, 0.35), 10)}>
          <line x1={X(pos)} x2={X(pos)} y1={140} y2={base} stroke={AMBER} strokeWidth={8} style={{ filter: `drop-shadow(0 0 12px ${AMBER})` }} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: X(pos) - 130, top: 150, width: 260, textAlign: 'center', opacity: ease(f, at(scene, 0, 0.35), 10) }}>
        <div style={{ background: AMBER, color: AI.bg0, borderRadius: 999, fontSize: 80, fontWeight: 900, padding: '0 20px', lineHeight: 1.25 }}>{Math.round(pos)}</div>
      </div>
      <Label x={X(6)} y={920 - 70} start={at(scene, 0, 0.5)} end={L1 - 6} size={0} color="#fff">{''}</Label>
      <Label x={960} y={215 + 0} start={at(scene, 0, 0.5)} size={0}>{''}</Label>
    </Dark>
  );
};

const QMark: React.FC = () => <span style={{ color: AMBER }}>?</span>;
const TryCard: React.FC<{ scene: Scene; lines: React.ReactNode[]; rows: DRow[]; photo?: boolean; circleT?: React.ReactNode }> = ({ scene, lines, rows, photo, circleT }) => (
  <>
    {lines.map((l, i) => <Label key={i} x={60} y={125 + i * 95} start={4 + i * 6} size={66} color={C.ink} center={false}>{l}</Label>)}
    <DarkCard x={40} y={330} w={1380} h={540} start={4}>
      <Decider x={20} y={22} s={0.8} rows={rows} circle={{ t: circleT ?? '?', at: 8 }} sw={{ idle: 8 }} chip={{ at: 10 }} />
    </DarkCard>
    {photo && <Img src={PARK_RAIN} style={{ position: 'absolute', left: 1480, top: 70, width: 400, height: 225, objectFit: 'cover', borderRadius: 24, boxShadow: '0 10px 30px rgba(30,40,80,0.3)' }} />}
    <Countdown scene={scene} seconds={5} x={1670} y={photo ? 610 : 580} tick={TICK} label={<>暂停，试一试<span style={{ color: C.primary }}>！</span></>} />
  </>
);
const Try1: SceneComponent = ({ scene }) => (
  <TryCard scene={scene} lines={['阴天，作业写完，2个朋友。', '得分是多少？']}
    rows={[R('sun', '晴天', 6, { v: dc(0, 6), w: dc('3', 6), ops: 6, p: dc('?', 6) }), R('book', '作业写完', 6, { v: dc(1, 6), w: dc('4', 6), ops: 6, p: dc('?', 6) }), R('friend', '朋友', 6, { n: 2, v: dc(2, 6), w: dc('2', 6), ops: 6, p: dc('?', 6) })]} />
);

const Try1Answer: SceneComponent = ({ scene }) => {
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const f = useCurrentFrame();
  return (
    <Dark scene={scene} out={false}>
      <Decider plus={0} circle={{ t: f >= L2 ? '8' : '', at: 0, bump: L2, label: f >= L2 ? '0 + 4 + 4' : undefined }} chip={{ at: 0, both: true }} sw={{ idle: 0, go: L2 + 40 }}
        rows={[
          R('sun', '晴天', 0, { v: dc(0, 0), w: dc('3', 0), ops: 0, p: dc('0', at(scene, 0, 0.55)), wire: 0, dimAt: at(scene, 0, 0.7) }),
          R('book', '作业写完', 0, { v: dc(1, 0), w: dc('4', 0), ops: 0, p: dc('4', at(scene, 1, 0.05)), wire: 0 }),
          R('friend', '朋友', 0, { n: 2, v: dc(2, 0), w: dc('2', 0), ops: 0, p: dc('4', at(scene, 1, 0.55)), wire: 0 }),
        ]}>
        {f >= L2 + 30 && <Label x={1140} y={RH * 1.5 - 15 + 225} start={L2 + 30} size={64} color="#fff" center>8 ≥ 6</Label>}
      </Decider>
      <Chime start={L2 + 40} />
    </Dark>
  );
};

const FULL4 = (o: { v: number[]; p?: (number | null)[]; wireAt?: number[]; w?: string[]; showRain?: number; dim?: number[]; weights?: boolean }) => {
  void o; return null;
};
void FULL4;

const Rain: SceneComponent = ({ scene }) => {
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const S = 0.8;
  const sl = ease(f, 0, 14);
  return (
    <Dark scene={scene} inn={false}>
      <Img src={PARK} style={{ position: 'absolute', left: 30, top: 180, width: 440, height: 248, objectFit: 'cover', borderRadius: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.5)', opacity: 1 - ease(f, 6, 24) }} />
      <Img src={PARK_RAIN} style={{ position: 'absolute', left: 30, top: 180, width: 440, height: 248, objectFit: 'cover', borderRadius: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.5)', opacity: ease(f, 6, 24) * sl }} />
      <Decider x={500} y={120} s={S} plus={0} circle={{ t: '', at: 0 }} chip={{ at: 0, both: true }} sw={{ idle: 0 }}
        rows={[
          R('sun', '晴天', 0, { v: dc(1, 0), w: dc('3', 0), ops: 0, p: dc('', 0), wire: 0 }),
          R('book', '作业写完', 0, { v: dc(1, 0), w: dc('4', 0), ops: 0, p: dc('', 0), wire: 0 }),
          R('friend', '朋友', 0, { n: 2, v: dc(2, 0), w: dc('2', 0), ops: 0, p: dc('', 0), wire: 0 }),
          R('rain', '下雨', 4, { v: dc(1, at(scene, 0, 0.3)), ops: L1, w: dc('−5', L1 + 6, L1 + 14), p: dc('', L1 + 6), wire: L1 + 20 }),
        ]}>
        {f >= L2 && (
          <>
            <svg style={{ position: 'absolute', left: 1140 - 40, top: 350 - 50, opacity: ease(f, L2, 10) }} width={80} height={110} viewBox="0 0 80 110"><path d="M40 4 V84 M14 58 L40 90 L66 58" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${RED})` }} /></svg>
            <Label x={1500} y={540} start={L2 + 6} size={52} color={RED} center>不去的理由</Label>
          </>
        )}
      </Decider>
    </Dark>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <TryCard scene={scene} photo lines={['下雨天，没有太阳，作业写完，', '3个朋友。去还是不去？']} circleT="?"
    rows={[R('sun', '晴天', 6, { v: dc(0, 6), w: dc('3', 6), ops: 6, p: dc('?', 6) }), R('book', '作业写完', 6, { v: dc(1, 6), w: dc('4', 6), ops: 6, p: dc('?', 6) }), R('friend', '朋友', 6, { n: 3, v: dc(3, 6), w: dc('2', 6), ops: 6, p: dc('?', 6) }), R('rain', '下雨', 6, { v: dc(1, 6), w: dc('−5', 6), ops: 6, p: dc('?', 6) })]} />
);

const Try2Answer: SceneComponent = ({ scene }) => {
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const cd = at(scene, 2, 0.55);
  const score = f < cd ? 10 : Math.round(interpolate(f, [cd, cd + 22], [10, 5], clamp));
  return (
    <Dark scene={scene} out={false}>
      <Decider plus={0} circle={{ t: f >= L1 ? score : '', at: 0, bump: L1, label: f >= L2 + 30 ? '10 − 5 = 5' : f >= L1 ? '0 + 4 + 6' : undefined }} chip={{ at: 0, both: true }} sw={{ idle: 0, ghost: L1 + 10, stay: L3 + 8 }}
        rows={[
          R('sun', '晴天', 0, { v: dc(0, 0), w: dc('3', 0), ops: 0, p: dc('0', at(scene, 0, 0.3)), wire: 0, dimAt: at(scene, 0, 0.4) }),
          R('book', '作业写完', 0, { v: dc(1, 0), w: dc('4', 0), ops: 0, p: dc('4', at(scene, 0, 0.55)), wire: 0 }),
          R('friend', '朋友', 0, { n: 3, v: dc(3, 0), w: dc('2', 0), ops: 0, p: dc('6', at(scene, 0, 0.85)), wire: 0 }),
          R('rain', '下雨', 0, { v: dc(1, 0), w: dc('−5', 0), ops: 0, p: dc('−5', cd - 8), wire: cd - 14 }),
        ]}>
        {f >= L3 && <Label x={1140} y={RH * 2 - 15 + 150 + 80} start={L3} size={64} color="#fff" center>5 {'<'} 6</Label>}
      </Decider>
      <Chime start={L3 + 8} />
    </Dark>
  );
};

const MiniDay: React.FC<{ x: number; y: number; start: number; title: string; icons: { k: IconK; n?: number }[]; go: boolean }> = ({ x, y, start, title, icons, go }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 380, height: 470, borderRadius: 30, background: 'rgba(24,34,100,0.92)', border: `3px solid ${AI.glow}88`, textAlign: 'center', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>
      <div style={{ fontSize: 56, fontWeight: 900, marginTop: 20, color: '#dfe6ff' }}>{title}</div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, height: 110, marginTop: 16 }}>{icons.map((ic, i) => <span key={i}>{nIcon(ic.k, 84, ic.n)}</span>)}</div>
      <div style={{ margin: '24px auto 0', width: 240, height: 100, borderRadius: 50, background: go ? GREEN : AMBER, color: go ? '#fff' : AI.bg0, fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{go ? '去' : '留在家'}</div>
      <div style={{ marginTop: 22, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, fontSize: 52, fontWeight: 900, color: AI.glow, opacity: ease(f, start + 20, 8) }}><CheckSvg size={56} />不变</div>
    </div>
  );
};

const Dial: React.FC<{ size: number; angle: number; color?: string }> = ({ size, angle, color = AI.glow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><circle cx={50} cy={50} r={42} fill="#1b2a80" stroke={color} strokeWidth={6} />
    {range(9).map((i) => <rect key={i} x={48} y={11} width={4} height={8} fill="#9fb0ff" transform={`rotate(${-120 + i * 30} 50 50)`} />)}
    <g transform={`rotate(${angle} 50 50)`}><rect x={46} y={18} width={8} height={34} rx={4} fill={color} /><circle cx={50} cy={50} r={8} fill={color} /></g></svg>
);
const HandSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M38 90 C26 76 24 62 30 54 L36 50 V22 C36 15 48 15 48 22 V44 H52 V34 C52 28 62 28 62 34 V46 H66 V40 C66 35 75 35 75 40 V62 C75 76 68 84 62 90 Z" fill="#ffb98a" stroke="#fff" strokeWidth={3} /></svg>
);

const Learn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const turn = at(scene, 3, 0.55);
  const friendW = f >= turn ? '1' : '2';
  const frP = f >= L4 + 10 ? '2' : f >= L1 ? '4' : '';
  const sc = f >= L4 + 18 ? '5' : f >= L1 + 8 ? '7' : '';
  const hwFlash = at(scene, 3, 0.05);
  const stack = (i: number, o: number) => ({ left: 130 + i * 26 + o, top: 360 + i * 26 });
  const ex = [['去', true], ['留在家', false], ['去', true]] as const;
  return (
    <Dark scene={scene} inn={false}>
      <Img src={PARK} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, objectFit: 'cover', opacity: 0.18 }} />
      <Win from={0} to={L5}>
        <Decider plus={0} circle={{ t: sc, at: 0, bump: L1 + 8, label: f >= L4 + 18 ? '3 + 0 + 2' : f >= L1 + 8 ? '3 + 0 + 4' : undefined }} chip={{ at: 0, both: true }} sw={{ idle: 0, go: L1 + 30, stay: L4 + 26 }}
          rows={[
            R('sun', '晴天', 0, { v: dc(1, at(scene, 0, 0.5)), w: dc('3', 0), ops: 0, p: dc('3', L1 + 2), wire: 0 }),
            R('book', '作业写完', 0, { v: dc(0, at(scene, 0, 0.55)), w: dc('4', 0), ops: 0, p: dc('0', L1 + 4), wire: 0, ring: [hwFlash, hwFlash + 40] }),
            R('friend', '朋友', 0, { n: 2, v: dc(2, at(scene, 0, 0.6)), w: { t: friendW, at: 0, hi: f >= turn ? turn : undefined }, ops: 0, p: dc(frP, f >= L4 + 10 ? L4 + 10 : L1 + 6), wire: 0 }),
            R('rain', '下雨', 0, { v: dc(0, at(scene, 0, 0.7)), w: dc('−5', 0), ops: 0, p: dc('0', L1 + 8), wire: 0, dimAt: L1 + 20 }),
          ]}>
          {f >= L2 && f < L3 && <div style={{ position: 'absolute', left: 1290, top: 540, transform: `rotate(-6deg) scale(${pop(f, L2)})`, border: `9px solid ${RED}`, color: RED, borderRadius: 22, padding: '4px 26px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', background: 'rgba(11,16,48,0.7)' }}>✗ 应该：留在家</div>}
          <Label x={960} y={-62} start={hwFlash + 16} end={L4} size={56} color={AMBER} center>0 × 任何权重 = 0</Label>
          {f >= turn && <div style={{ position: 'absolute', left: 520, top: RH * 2 + 112, ...fadeUp(f, turn) }}><span style={{ fontSize: 50, fontWeight: 900, color: AMBER }}>↻ 2 → 1</span></div>}
          {f >= L4 + 22 && <Label x={1000} y={-62} start={L4 + 22} size={64} color={GREEN} glow center>改好了 ✓</Label>}
        </Decider>
      </Win>
      <Win from={L5 - 2} to={L6}>
        <Label x={960} y={60} start={L5 + 2} size={64} color={AI.glow} glow>其他几天：答案不变</Label>
        <MiniDay x={80} y={190} start={L5 + 8} title="第一天" icons={[{ k: 'sun' }, { k: 'book' }, { k: 'friend', n: 2 }]} go />
        <MiniDay x={540} y={190} start={L5 + 20} title="第二天" icons={[{ k: 'sun' }]} go={false} />
        <MiniDay x={1000} y={190} start={L5 + 32} title="试一试1" icons={[{ k: 'book' }, { k: 'friend', n: 2 }]} go />
        <MiniDay x={1460} y={190} start={L5 + 44} title="试一试2" icons={[{ k: 'rain' }, { k: 'book' }, { k: 'friend', n: 3 }]} go={false} />
      </Win>
      <Win from={L6 - 2} to={L7}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', ...stack(i, 0), width: 560, height: 300, borderRadius: 28, background: 'rgba(24,34,100,0.95)', border: `3px solid ${AI.glow}88`, opacity: ease(f, L6 + 6 + i * 10, 8), transform: `translateY(${(1 - ease(f, L6 + 6 + i * 10, 10)) * 40}px)`, zIndex: i }}>
            <div style={{ fontSize: 52, fontWeight: 900, margin: '20px 28px', color: '#dfe6ff' }}>例子</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, margin: '0 28px' }}>{nIcon(i === 1 ? 'sun' : i === 0 ? 'rain' : 'book', 90)}<span style={{ fontSize: 60, color: '#9fb0ff' }}>→</span>
              <div style={{ background: ex[i][1] ? GREEN : AMBER, color: ex[i][1] ? '#fff' : AI.bg0, borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900 }}>{ex[i][0]}</div></div>
            <div style={{ fontSize: 44, fontWeight: 800, margin: '14px 28px', color: AI.glow }}>正确答案 ✓</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 900, top: 230, width: 900, fontSize: 92, fontWeight: 900, lineHeight: 1.1, ...fadeUp(f, L6 + 4) }}><Glow>训练</Glow> = 根据<span style={{ color: AMBER }}>例子</span>调整权重</div>
      </Win>
      <Win from={L7 - 2}>
        <div style={{ position: 'absolute', left: 560, top: 190, ...fadeUp(f, L7 + 2) }}><Dial size={420} angle={interpolate(f, [L7 + 10, L7 + 50], [60, -30], clamp)} color={AMBER} /></div>
        <div style={{ position: 'absolute', left: 760, top: 470, transform: `rotate(${interpolate(f, [L7 + 10, L7 + 50], [0, -8], clamp)}deg)`, ...fadeUp(f, L7 + 6) }}><HandSvg size={240} /></div>
        <Label x={1000} y={70} start={L7 + 4} size={64} color="#fff" center>这一下是我手调的</Label>
        <Chip t="后面几期：自动调" color={VIOLET} x={1020} y={420} start={L7 + 40} size={60} />
      </Win>
    </Dark>
  );
};

const Node: React.FC<{ x: number; y: number; r?: number; start: number; children?: React.ReactNode; color?: string }> = ({ x, y, r = 62, start, children, color = AI.glow }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: AI.bg0, border: `5px solid ${color}`, boxShadow: `0 0 30px ${color}88`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>{children}</div>;
};
const NameScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const ys = [290, 460, 630];
  const cx = 790, cy = 460;
  return (
    <>
      <Win from={0} to={L3}>
        <Label x={960} y={60} start={at(scene, 0, 0.3)} size={96} color={C.primary}>人工神经元</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} fill="none" strokeLinecap="round">
          {ys.map((y, i) => <path key={i} d={`M 410 ${y} L ${cx - 130} ${cy}`} stroke={VIOLET} strokeWidth={7} opacity={ease(f, at(scene, 0, 0.5 + i * 0.1), 12)} />)}
          <path d={`M ${cx + 130} ${cy} H ${f >= L2 ? 1180 : 1560}`} stroke={VIOLET} strokeWidth={7} opacity={ease(f, at(scene, 0, 0.8), 12)} />
          {f < L2 && <path d={`M 1500 ${cy - 22} L 1530 ${cy} L 1500 ${cy + 22}`} stroke={VIOLET} strokeWidth={7} opacity={ease(f, at(scene, 0, 0.8), 12)} />}
        </svg>
        {ys.map((y, i) => <Node key={i} x={350} y={y} r={66} start={at(scene, 0, 0.45 + i * 0.1)} color={VIOLET}>{nIcon((['sun', 'book', 'friend'] as IconK[])[i], 78, i === 2 ? 2 : 1)}</Node>)}
        <div style={{ position: 'absolute', left: cx - 130, top: cy - 130, width: 260, height: 260, borderRadius: 130, background: `radial-gradient(circle, #1b2a80 0%, #0f1a5c 70%)`, border: `5px solid ${AI.glow}`, boxShadow: `0 0 60px 10px ${AI.glow}66`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', opacity: ease(f, at(scene, 0, 0.6), 10), transform: `scale(${pop(f, at(scene, 0, 0.6))})` }}>
          {f >= L2 && <><div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1, color: AI.glow }}>Σ</div><div style={{ fontSize: 40, fontWeight: 800, textAlign: 'center', lineHeight: 1.05 }}>情况 ×<br />权重</div></>}
        </div>
        {f < L2 && <Node x={1620} y={cy} r={66} start={at(scene, 0, 0.85)}><span style={{ fontSize: 60, fontWeight: 900, color: '#fff' }}>去</span></Node>}
        {f >= L2 && (
          <div style={{ position: 'absolute', left: 1180, top: cy - 90, width: 460, height: 180, borderRadius: 28, background: '#fff', border: `6px solid ${AMBER}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, L2 + 24)})`, opacity: ease(f, L2 + 24, 8) }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>规则</div>
            <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>≥ 6 → 去</div>
          </div>
        )}
        <Win from={L1 + 2}>
          <div style={{ position: 'absolute', left: 1240, top: 200, width: 560, textAlign: 'center', fontSize: 56, fontWeight: 800, color: C.violet, border: `4px dashed ${C.violet}`, borderRadius: 24, padding: '10px 20px', ...fadeUp(f, L1 + 4) }}>名字来自生物学</div>
        </Win>
        <Chip t="乘" color={C.primary} x={420} y={712} start={at(scene, 1, 0.6)} size={60} />
        <Chip t="加" color={BLUE} x={820} y={712} start={at(scene, 1, 0.8)} size={60} />
        <Chip t="比较" color="#e09a00" x={1080} y={712} start={at(scene, 1, 0.95)} size={60} />
      </Win>
      <Win from={L3 - 2}>
        {[0, 1].map((g) => {
          const x = 130 + g * 880;
          return (
            <div key={g} style={{ position: 'absolute', left: x, top: 150, width: 800, height: 600, borderRadius: 36, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.12)', ...fadeUp(f, L3 + 4 + g * 14) }}>
              <svg width={800} height={600} viewBox="0 0 800 600" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M90 60 V500 H730" stroke="#9aa3b5" strokeWidth={6} />
                {g === 0
                  ? <path d="M90 440 H410 V150 H730" stroke={C.primary} strokeWidth={12} />
                  : <path d={`M90 440 ${range(60).map((i) => { const t = i / 59; const X = 90 + 640 * t; const Y = 440 - 290 / (1 + Math.exp(-(t - 0.5) * 12)); return `L ${X} ${Y}`; }).join(' ')}`} stroke={VIOLET} strokeWidth={12} />}
                <line x1={410} x2={410} y1={500} y2={520} stroke="#9aa3b5" strokeWidth={5} />
                <text x={410} y={575} textAnchor="middle" fontSize={56} fontWeight={800} fill={C.ink} fontFamily={ZH_FONT}>6</text>
                <text x={800} y={0} />
              </svg>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontSize: 56, fontWeight: 900, color: g ? VIOLET : C.primary }}>{g ? '更平滑的规则' : '开关：我们的规则'}</div>
              {g === 0 && <><div style={{ position: 'absolute', left: 130, top: 340, fontSize: 52, fontWeight: 900, color: '#e09a00' }}><span>留在家</span></div><div style={{ position: 'absolute', left: 560, top: 200, fontSize: 52, fontWeight: 900, color: GREEN }}>去</div></>}
            </div>
          );
        })}
      </Win>
    </>
  );
};

const SmileyGrid: React.FC<{ x: number; y: number; cell?: number; swatch: number; wires?: number }> = ({ x, y, cell = 82, swatch }) => {
  const f = useCurrentFrame();
  const gap = 6;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', gridTemplateColumns: `repeat(8, ${cell}px)`, gap }}>
      {range(64).map((i) => {
        const r = Math.floor(i / 8), c = i % 8, on = SMILEY[r][c] === '1';
        return (
          <div key={i} style={{ position: 'relative', width: cell, height: cell, borderRadius: 12, background: on ? '#fff' : '#0a0f2c', boxShadow: on ? '0 0 22px rgba(125,249,198,0.9)' : 'inset 0 0 0 2px rgba(140,160,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: on ? AI.bg0 : '#8fa0ff' }}>
            {on ? '1' : '0'}
            <div style={{ position: 'absolute', right: 4, bottom: 4, width: 26, height: 26, borderRadius: 7, background: on ? GREEN : RED, opacity: ease(f, swatch + (r + c) * 1.2, 8), boxShadow: `0 0 10px ${on ? GREEN : RED}` }} />
          </div>
        );
      })}
    </div>
  );
};
const PixelsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const cell = 82, GX = 140, GY = 130, gap = 6;
  const CX = 1400, CY = 400;
  return (
    <Dark scene={scene} inn out={false}>
      <div style={{ opacity: ease(f, 4, 10) }}><SmileyGrid x={GX} y={GY} swatch={L1} /></div>
      <Label x={1400} y={110} start={L1 + 30} size={90} color={AI.glow} glow>64个情况</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(64).map((i) => {
          const r = Math.floor(i / 8), c = i % 8;
          const px = GX + c * (cell + gap) + cell / 2, py = GY + r * (cell + gap) + cell / 2;
          const p = ease(f, L2 + (i % 8) * 2, 18);
          return <path key={i} d={`M ${px} ${py} Q ${(px + CX) / 2 + 60} ${py} ${CX - 100} ${CY + (py - 440) * 0.12}`} stroke={SMILEY[r][c] === '1' ? GREEN : RED} strokeWidth={2.5} fill="none" opacity={0.55 * p} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
      </svg>
      {f >= L2 && <div style={{ position: 'absolute', left: CX - 110, top: CY - 110, width: 220, height: 220, borderRadius: 110, background: `radial-gradient(circle, #1b2a80 0%, #0f1a5c 70%)`, border: `5px solid ${AI.glow}`, boxShadow: `0 0 70px 14px ${AI.glow}77`, transform: `scale(${pop(f, L2 + 10)})` }} />}
      <Label x={CX} y={540} start={L2 + 20} size={64} color="#fff">64次乘，1次加</Label>
      <div style={{ position: 'absolute', left: CX, top: 650, transform: `translateX(-50%) scale(${f >= L2 + 44 ? pop(f, L2 + 44) : 0})`, background: GREEN, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 0 40px ${GREEN}` }}>笑脸？是</div>
    </Dark>
  );
};

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const z = interpolate(f, [L1 + 6, L1 + 36, L2 - 4], [1, 0.3, 0.035], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const field = f >= L1 - 2 && f < L5;
  const sp = 330 * z, dot = Math.max(3, 70 * z);
  const widgetO = 1 - ease(f, L1 + 10, 22);
  const dotsO = ease(f, L1 + 6, 20) * (1 - ease(f, L5 - 8, 8));
  const count = 175_000_000_000 * ease(f, L2 + 6, 70);
  const hand = (f - L4) * 6;
  return (
    <Dark scene={scene} inn={false}>
      {field && (
        <AbsoluteFill style={{ opacity: dotsO, backgroundImage: `radial-gradient(circle at 50% 50%, ${AI.glow} 0, ${AI.glow} ${dot / 2}px, transparent ${dot / 2 + 1}px), linear-gradient(rgba(125,249,198,0.22) ${Math.max(1, 2 * z)}px, transparent ${Math.max(1, 2 * z)}px), linear-gradient(90deg, rgba(125,249,198,0.22) ${Math.max(1, 2 * z)}px, transparent ${Math.max(1, 2 * z)}px)`,
          backgroundSize: `${sp}px ${sp}px`, backgroundPosition: `${960 - sp / 2}px ${540 - sp / 2}px, ${960 - sp / 2 + sp / 2 - 1}px ${540 - sp / 2 + sp / 2 - 1}px, ${960 - sp / 2 + sp / 2 - 1}px ${540 - sp / 2 + sp / 2 - 1}px` }} />
      )}
      {f >= L1 + 40 && f < L2 && <div style={{ position: 'absolute', left: 960 - 28, top: 540 - 28, width: 56, height: 56, borderRadius: 28, border: `5px solid ${AMBER}`, boxShadow: `0 0 20px ${AMBER}`, opacity: ease(f, L1 + 40, 12) }} />}
      {f < L5 && <div style={{ position: 'absolute', left: 960 - 14 * 0, top: 540, width: 0, height: 0 }}><div style={{ position: 'absolute', left: -Math.max(6, 130 * z), top: -Math.max(6, 130 * z), width: 2 * Math.max(6, 130 * z), height: 2 * Math.max(6, 130 * z), borderRadius: 999, background: AI.glow, boxShadow: `0 0 ${60 * z + 20}px ${14 * z + 6}px ${AI.glow}`, opacity: ease(f, L1 + 14, 10) }} /></div>}
      <Win from={0} to={L1 + 34}>
        <div style={{ opacity: widgetO }}>
          <Decider x={110} y={160} plus={0} circle={{ t: '', at: 0 }}
            rows={[R('sun', '晴天', 0, { w: dc('3', 0), wire: 0 }), R('book', '作业写完', 0, { w: dc('4', 0), wire: 0 }), R('friend', '朋友', 0, { n: 2, w: dc('1', 0), wire: 0 }), R('rain', '下雨', 0, { w: dc('−5', 0), wire: 0 })]} />
          <Label x={960} y={36} start={4} size={84} color={AI.glow} glow>4个权重</Label>
        </div>
      </Win>
      <Win from={L2 + 2} to={L4}>
        <div style={{ position: 'absolute', left: 160, right: 160, top: 200, height: 560, borderRadius: 40, background: 'rgba(8,12,40,0.82)', border: `3px solid ${AI.glow}55` }} />
        <Label x={960} y={240} start={L2 + 4} size={70} color="#c9d2ff">可以调整的数</Label>
        <Label x={960} y={330} start={L2 + 4} size={150} color={AI.glow} glow>{fmt(count)}</Label>
        <Label x={960} y={505} start={L2 + 60} size={44} color="#9fb0ff" weight={700}>GPT-3 (Brown et al., 2020)</Label>
        <Chip t="权重" color={C.primary} x={520} y={590} start={L3 + 4} size={96} />
        <Chip t="+ 少数别的种类" color="#6a77c9" x={980} y={612} start={L3 + 24} size={48} />
      </Win>
      <Win from={L4 - 2} to={L5 - 4}>
        <div style={{ position: 'absolute', left: 160, right: 160, top: 130, height: 640, borderRadius: 40, background: 'rgba(8,12,40,0.9)', border: `3px solid ${AI.glow}55` }} />
        <svg style={{ position: 'absolute', left: 260, top: 200, opacity: ease(f, L4 + 2, 10) }} width={460} height={460} viewBox="-50 -50 100 100"><circle r={44} fill="#1b2a80" stroke={AI.glow} strokeWidth={4} />
          {range(12).map((i) => <rect key={i} x={-1.5} y={-42} width={3} height={7} fill="#9fb0ff" transform={`rotate(${i * 30})`} />)}<g transform={`rotate(${hand})`}><rect x={-1.5} y={-36} width={3} height={36} rx={1.5} fill={AMBER} /></g><circle r={3} fill={AMBER} /></svg>
        <Label x={1100} y={250} start={L4 + 6} size={96} color="#fff" center={false}>每秒1个</Label>
        <Label x={1100} y={400} start={at(scene, 4, 0.5)} size={96} color={AMBER} glow center={false}>{'>'} 5000年</Label>
      </Win>
      <Win from={L5 - 2}>
        <div style={{ position: 'absolute', left: 520 - 130, top: 420 - 130, width: 260, height: 260, borderRadius: 130, background: `radial-gradient(circle, #1b2a80 0%, #0f1a5c 70%)`, border: `5px solid ${AI.glow}`, boxShadow: `0 0 70px 14px ${AI.glow}77`, transform: `scale(${pop(f, L5 + 2)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900 }} />
        <Label x={520} y={600} start={L5 + 6} size={60} color="#fff">一个判断器</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[0, 1, 2].map((c) => range(4).map((r) => range(4).map((r2) => <line key={`${c}${r}${r2}`} x1={1150 + c * 190} y1={250 + r * 120 + (c === 0 ? 0 : 0)} x2={1150 + (c + 1) * 190} y2={250 + r2 * 120} stroke={AI.glow} strokeWidth={2} opacity={c < 2 ? 0.25 * ease(f, L5 + 30 + c * 10, 14) : 0} />)))}
          {[0, 1, 2].map((c) => range(4).map((r) => <circle key={`${c}${r}`} cx={1150 + c * 190} cy={250 + r * 120} r={30} fill={AI.glow} opacity={ease(f, L5 + 24 + c * 10, 12)} style={{ filter: `drop-shadow(0 0 10px ${AI.glow})` }} />))}
        </svg>
        <Label x={1340} y={140} start={L5 + 30} size={64} color="#c9d2ff">一层一层（以后讲）</Label>
      </Win>
    </Dark>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const chips: { t: string; color: string; start: number; w: number; gx: number; gy: number }[] = [
    { t: '乘法 1 × 4', color: C.primary, start: L1 + 4, w: 700, gx: 180, gy: 230 },
    { t: '加法 3 + 4 + 4', color: VIOLET, start: at(scene, 1, 0.55), w: 680, gx: 940, gy: 230 },
    { t: '负数 −5', color: BLUE, start: L2 + 4, w: 800, gx: 150, gy: 400 },
    { t: '比较 ≥ 6', color: '#e09a00', start: at(scene, 2, 0.55), w: 640, gx: 1010, gy: 400 },
  ];
  const sc = 1 - 0.36 * ease(f, L3, 24);
  const g = ease(f, L3, 24);
  const rowW = chips.reduce((a, c) => a + c.w * 0.64, 0) + 3 * 20;
  let acc = (1920 - rowW) / 2;
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, height: 640, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      {chips.map((c, i) => {
        const w = c.w * 0.64, rx = acc; acc += w + 20;
        const x = c.gx + (rx - c.gx) * g, y = c.gy + (330 - c.gy) * g;
        if (f < c.start) return null;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: c.w, height: 120, borderRadius: 60, background: c.color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, c.start) * (sc * 0 + 1 - 0.36 * g)})`, transformOrigin: '0 50%', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{c.t}</div>;
      })}
      <div style={{ position: 'absolute', left: 230, top: 600, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, L3 + 14) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>小学5–6年级数学</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <Dark scene={scene} out={false}>
      <Img src={PARK_THUMB} style={{ position: 'absolute', left: 90, top: 110, width: 400, height: 500, objectFit: 'cover', borderRadius: 30, boxShadow: '0 20px 60px rgba(0,0,0,0.55)', ...fadeUp(f, 4) }} />
      <CardStack x={560} y={130} k={0.6} cw={560} f={f} stat={false} cardsAt={[6, 12, 18]} prodAt={[INF, INF, INF]} sumAt={30} goAt={44} />
      <div style={{ position: 'absolute', left: 1260, top: 150, width: 600, fontSize: 70, fontWeight: 900, lineHeight: 1.12, ...fadeUp(f, 12) }}>
        AI里面：一个个小判断器，会<Glow>乘、加</Glow>和<Glow color={AMBER}>比较。</Glow>
      </div>
      <Win from={L1 - 4}>
        <SignOff start={L1 + 4} text="判断愉快！" tagline="AI里的数学" />
      </Win>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 722, display: 'flex', justifyContent: 'center', ...fadeUp(f, L1 + 40) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>下一期：AI怎么从错误里学习</div>
      </div>
    </Dark>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, hello: Hello, recall: Recall, facts: Facts, weights: Weights, rule: Rule, day1: Day1, day2: Day2, line: NumberLine,
  try1: Try1, 'try1-answer': Try1Answer, rain: Rain, try2: Try2, 'try2-answer': Try2Answer, learn: Learn, name: NameScene,
  pixels: PixelsScene, scale: Scale, 'math-used': MathUsed, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AI里的数学" font={ZH_FONT} /> : null;
