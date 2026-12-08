import { AbsoluteFill, Audio, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range, mulberry32 } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { AI, AIPanel, AIThumbFrame, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';

export const SLUG = '2026-12-08-ai-next-word-zh';
// One source for both languages: the -zh folder is this file with SLUG and ZH changed (its own story, see verify.py).
const ZH: boolean = true;
const tt = <T,>(en: T, zh: T): T => (ZH ? zh : en);
const FONT = ZH ? ZH_FONT : NUNITO;
const IMG_SQ = staticFile(`${SLUG}/phone.jpg`);
const IMG_WIDE = staticFile(`${SLUG}/phone-wide.jpg`);
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;

// ---------- data (verify.py) ----------
const W = { cat: tt('cat', '小猫'), dog: tt('dog', '小狗'), bird: tt('bird', '小鸟'), saw: tt('saw', '看见'), the: tt('the', '看见') };
const KEY = W.the;
const STORY: string[][] = ZH
  ? [['小猫', '看见', '小狗'], ['小狗', '看见', '小猫'], ['小猫', '看见', '小鸟'], ['小鸟', '看见', '小猫'], ['小狗', '看见', '小猫'], ['小猫', '看见', '小狗']]
  : [['The', 'cat', 'saw', 'the', 'dog'], ['The', 'dog', 'saw', 'the', 'cat'], ['The', 'cat', 'saw', 'the', 'bird']];
const COLS = ZH ? 2 : 1;
const lc = (s: string) => s.toLowerCase();
const isKey = (s: number, i: number) => lc(STORY[s][i]) === KEY && i + 1 < STORY[s].length;
const KEYS: [number, number][] = STORY.flatMap((row, s) => row.map((_, i) => [s, i] as [number, number]).filter(([a, b]) => isKey(a, b)));
const FOLLOW = KEYS.map(([s, i]) => lc(STORY[s][i + 1])); // reading order
const STREAM = STORY.flat().map(lc);
/** counts of the words right after the word run `prev` (stream reading, as verify.py) */
const after = (prev: string[]) => {
  const c = new Map<string, number>();
  for (let i = 0; i + prev.length < STREAM.length; i++) if (prev.every((p, k) => STREAM[i + k] === p)) c.set(STREAM[i + prev.length], (c.get(STREAM[i + prev.length]) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1]);
};
/** like after(), but only words inside the same sentence (nothing across a full stop) */
const SENT = STORY.flatMap((r, si) => r.map(() => si));
const afterIn = (prev: string[]) => {
  const c = new Map<string, number>();
  for (let i = 0; i + prev.length < STREAM.length; i++) if (SENT[i] === SENT[i + prev.length] && prev.every((p, k) => STREAM[i + k] === p)) c.set(STREAM[i + prev.length], (c.get(STREAM[i + prev.length]) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1]);
};
const kindOf = (w: string): 'cat' | 'dog' | 'bird' | 'saw' | 'other' => (w === W.cat ? 'cat' : w === W.dog ? 'dog' : w === W.bird ? 'bird' : w === W.saw ? 'saw' : 'other');
const DARKC = { cat: AI.glow, dog: '#6aa2ff', bird: AI.amber, saw: '#c9a7ff', other: '#c9d2ff' };
const LIGHTC = { cat: C.primary, dog: C.blue, bird: C.amber, saw: C.violet, other: C.muted };
const dc = (w: string) => DARKC[kindOf(w)];
const lcol = (w: string) => LIGHTC[kindOf(w)];
const ERR = '#ef4343';
const SOFT = '#c9d2ff';
const REPLY = ZH ? ['小猫', '看见'] : ['The', 'cat', 'saw', 'the'];
const JOIN = ZH ? '' : ' ';


/** the series' pause ring, without the digit (series rule), same look as lib/PauseCard Countdown */
const Countdown: React.FC<{ scene: { frames: number }; seconds: number; x: number; y: number; tick?: string; label?: React.ReactNode }> = ({ scene, seconds, x, y, tick, label }) => {
  const f = useCurrentFrame();
  const fps = 30;
  const start = scene.frames - seconds * fps;
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * fps)));
  const R = 170, circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x - 230, top: y - 260, width: 460, textAlign: 'center', ...fadeUp(f, 0) }}>
      <div style={{ fontSize: 64, fontWeight: 900, marginBottom: 20 }}>{label ?? <>Pause &amp; try it<span style={{ color: C.primary }}>!</span></>}</div>
      <svg width={460} height={420} viewBox="-230 -210 460 420">
        <circle r={R} fill={C.card} stroke={C.line} strokeWidth={22} />
        <circle r={R} fill="none" stroke={C.primary} strokeWidth={22} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
      </svg>
      {tick && range(seconds).map((i) => (
        <Sequence key={i} from={start + i * fps} durationInFrames={10} layout="none"><Audio src={tick} volume={0.2} /></Sequence>
      ))}
    </div>
  );
};

// ---------- little helpers ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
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
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Dark: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = true, out = true, children }) => {
  const f = useCurrentFrame();
  const o = (inn ? ease(f, 0, 10) : 1) * (out ? 1 - ease(f, scene.frames - 10, 10) : 1);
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

const CheckSvg: React.FC<{ size: number; color?: string }> = ({ size, color = AI.glow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 8px ${color})` }}>
    <circle cx={50} cy={50} r={44} fill="none" stroke={color} strokeWidth={9} />
    <path d="M28 52 L44 68 L74 32" stroke={color} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ x: number; y: number; start: number; size?: number; color?: string }> = ({ x, y, start, size = 120, color = ERR }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, lineHeight: `${size}px`, textAlign: 'center', fontSize: size, fontWeight: 900, color, transform: `scale(${pop(f, start)})`, textShadow: `0 0 24px ${color}88` }}>✗</div>;
};
const Arrow: React.FC<{ w: number; color?: string }> = ({ w, color = C.primary }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Dial: React.FC<{ size: number; angle?: number; color?: string; bg?: string }> = ({ size, angle = -40, color = AI.glow, bg = 'rgba(11,16,48,0.85)' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 6px ${color}99)` }}>
    <circle cx={50} cy={50} r={44} fill={bg} stroke={color} strokeWidth={7} />
    {range(9).map((i) => { const a = ((-120 + i * 30) * Math.PI) / 180; return <line key={i} x1={50 + 36 * Math.sin(a)} y1={50 - 36 * Math.cos(a)} x2={50 + 42 * Math.sin(a)} y2={50 - 42 * Math.cos(a)} stroke={color} strokeWidth={4} opacity={0.6} />; })}
    <g transform={`rotate(${angle} 50 50)`}><line x1={50} y1={50} x2={50} y2={20} stroke={color} strokeWidth={9} strokeLinecap="round" /><circle cx={50} cy={50} r={8} fill={color} /></g>
  </svg>
);
const PageIcon: React.FC<{ size: number; color?: string }> = ({ size, color = AI.glow }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 80 100" style={{ filter: `drop-shadow(0 0 10px ${color}88)` }}>
    <path d="M10 4 H50 L72 26 V96 H10 Z" fill="rgba(255,255,255,0.1)" stroke={color} strokeWidth={5} strokeLinejoin="round" />
    {range(5).map((i) => <line key={i} x1={20} x2={i % 2 ? 56 : 62} y1={42 + i * 10} y2={42 + i * 10} stroke={color} strokeWidth={5} strokeLinecap="round" opacity={0.8} />)}
  </svg>
);
/** valley curve with a ball at parameter t (0 = left rim, 1 = bottom) */
const VALLEY_W = 900, VALLEY_H = 420;
const vy = (x: number) => 370 - ((x - VALLEY_W / 2) ** 2) * (330 / (VALLEY_W / 2) ** 2);
const Valley: React.FC<{ t: number; color?: string; ball?: string; sw?: number }> = ({ t, color = C.muted, ball = C.violet, sw = 10 }) => {
  const bx = 60 + (VALLEY_W / 2 - 60) * t;
  const d = range(41).map((i) => `${i ? 'L' : 'M'}${(i / 40) * VALLEY_W} ${vy((i / 40) * VALLEY_W)}`).join(' ');
  return (
    <svg width={VALLEY_W} height={VALLEY_H} viewBox={`0 0 ${VALLEY_W} ${VALLEY_H}`}>
      <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" />
      <circle cx={bx} cy={vy(bx) - 34} r={32} fill={ball} stroke="#fff" strokeWidth={5} />
    </svg>
  );
};

// ---------- word blocks: the story strip (ONE component, reused) ----------
const wch = (c: string) => (/[一-鿿]/.test(c) ? 1 : 0.56);
const blockW = (t: string, fs: number) => Math.round([...t].reduce((a, c) => a + wch(c), 0) * fs + fs * 0.7);
type Pos = { x: number; y: number; w: number; h: number };
const layout = (story: string[][], fs: number, cols: number, x0: number, y0: number) => {
  const h = fs * 1.45, gap = fs * 0.25, rowGap = fs * 0.45, per = Math.ceil(story.length / cols);
  const rowW = story.map((r) => r.reduce((a, t) => a + blockW(t, fs), 0) + gap * (r.length - 1));
  const colW = range(cols).map((c) => Math.max(...rowW.slice(c * per, (c + 1) * per)));
  const colGap = fs * 1.4;
  const pos = story.map((r, s) => {
    const c = Math.floor(s / per), row = s % per;
    let x = x0 + colW.slice(0, c).reduce((a, v) => a + v + colGap, 0);
    return r.map((t) => { const p = { x, y: y0 + row * (h + rowGap), w: blockW(t, fs), h }; x += p.w + gap; return p; });
  });
  return { pos, w: colW.reduce((a, v) => a + v, 0) + colGap * (cols - 1), h: per * h + (per - 1) * rowGap };
};
const stripW = (story: string[][], fs: number, cols: number) => layout(story, fs, cols, 0, 0).w;

type Fill = { at: number; color: string } | null;
const Block: React.FC<{ p: Pos; t: string; fs: number; start: number; fill?: Fill; light?: boolean; dim?: boolean; x?: number; y?: number }> = ({ p, t, fs, start, fill, light, dim, x, y }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = fill && f >= fill.at;
  const k = on ? ease(f, fill!.at, 10) : 0;
  const base = light ? '#fff' : 'rgba(255,255,255,0.09)';
  return (
    <div style={{ position: 'absolute', left: x ?? p.x, top: y ?? p.y, width: p.w, height: p.h, boxSizing: 'border-box', borderRadius: fs * 0.3, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: fs, fontWeight: 800,
      background: on ? fill!.color : base, color: on ? (light ? '#fff' : '#06102b') : light ? C.ink : '#e8ecff', border: `3px solid ${on ? fill!.color : light ? C.line : 'rgba(170,180,255,0.35)'}`,
      boxShadow: on && !light ? `0 0 ${24 * k}px ${fill!.color}` : light ? '0 4px 12px rgba(30,40,80,0.08)' : undefined, opacity: ease(f, start, 8) * (dim ? 0.5 : 1), transform: `scale(${0.85 + 0.15 * pop(f, start)})` }}>{t}</div>
  );
};

/** the story as blocks. show/fill return a start frame / a fill, or null. */
const Strip: React.FC<{ story?: string[][]; x: number; y: number; fs: number; cols?: number; light?: boolean; show?: (s: number, i: number) => number; fill?: (s: number, i: number) => Fill; dim?: (s: number, i: number) => boolean }> = ({
  story = STORY, x, y, fs, cols = COLS, light, show = () => 0, fill, dim,
}) => {
  const L = layout(story, fs, cols, x, y);
  return <>{story.map((row, s) => row.map((t, i) => <Block key={`${s}-${i}`} p={L.pos[s][i]} t={t} fs={fs} light={light} start={show(s, i)} fill={fill?.(s, i)} dim={dim?.(s, i)} />))}</>;
};

const BRing: React.FC<{ p: Pos; start: number; end?: number; color?: string; pad?: number; width?: number }> = ({ p, start, end = INF, color = '#fff', pad = 6, width = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = pop(f, start);
  return <div style={{ position: 'absolute', left: p.x - pad, top: p.y - pad, width: p.w + pad * 2, height: p.h + pad * 2, boxSizing: 'border-box', border: `${width}px solid ${color}`, borderRadius: 22, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
    transform: `scale(${1 + (1 - k) * 0.25})`, boxShadow: `0 0 20px ${color}, inset 0 0 12px ${color}55` }} />;
};
/** arc arrow from block a to block b (above them) */
const Hop: React.FC<{ a: Pos; b: Pos; start: number; color?: string; fs: number; end?: number }> = ({ a, b, start, color = AI.amber, fs, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = a.x + a.w / 2, x2 = b.x + b.w / 2, y = a.y;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M${x1} ${y - 4} Q${(x1 + x2) / 2} ${y - fs * 0.85} ${x2 - 8} ${y - 8}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
      <path d={`M${x2 - 26} ${y - 22} L${x2 - 6} ${y - 6} L${x2 - 28} ${y + 2}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.9 ? 1 : 0} />
    </svg>
  );
};

// ---------- the bar chart (ONE component, reused) ----------
type BarItem = { word: string; n: number; color?: string; val?: string | null; valAt?: number; at?: number; dim?: boolean; key?: boolean };
const Bars: React.FC<{ x: number; base: number; slot: number; H: number; maxN?: number; items: BarItem[]; start?: number; lf?: number; vf?: number; light?: boolean; hi?: number; hiAt?: number }> = ({
  x, base, slot, H, maxN = 3, items, start = -100, lf = 56, vf = 68, light, hi, hiAt = 0,
}) => {
  const f = useCurrentFrame();
  const n = items.length;
  const cx = (i: number) => x - (n * slot) / 2 + (i + 0.5) * slot;
  const vis = items.filter((it) => f >= (it.at ?? start)).length;
  const lastX = vis ? cx(vis - 1) + slot / 2 : x;
  return (
    <>
      <div style={{ position: 'absolute', left: x - (n * slot) / 2 + 6, top: base, width: Math.max(0, lastX - (x - (n * slot) / 2) - 12), height: 6, borderRadius: 3, background: light ? C.line : 'rgba(170,180,255,0.55)', boxShadow: light ? undefined : '0 0 12px rgba(170,180,255,0.4)' }} />
      {items.map((it, i) => {
        const a = it.at ?? start;
        if (f < a) return null;
        const col = it.color ?? (light ? lcol(it.word) : dc(it.word));
        const h = (it.n / maxN) * H * ease(f, a, 24);
        const bw = slot * 0.6;
        const v = it.val;
        const isHi = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ opacity: it.dim ? 0.4 : 1 }}>
            {it.n === 0
              ? <div style={{ position: 'absolute', left: cx(i) - bw / 2, top: base - 8, width: bw, height: 8, borderRadius: 4, background: ERR, boxShadow: `0 0 14px ${ERR}`, opacity: ease(f, a, 10) }} />
              : <div style={{ position: 'absolute', left: cx(i) - bw / 2, top: base - h, width: bw, height: h, borderRadius: `${bw * 0.18}px ${bw * 0.18}px 0 0`, background: `linear-gradient(${col}, ${col}bb)`, boxShadow: isHi ? `0 0 46px 8px ${col}` : light ? `0 6px 18px ${col}55` : `0 0 28px ${col}aa`, border: isHi ? '4px solid #fff' : undefined, boxSizing: 'border-box' }} />}
            <div style={{ position: 'absolute', left: cx(i) - slot / 2, top: base + 16, width: slot, textAlign: 'center', fontSize: lf, fontWeight: 900, color: light ? C.ink : '#fff', whiteSpace: 'nowrap', opacity: ease(f, a + 6, 10) }}>{it.word}</div>
            {v != null && f >= (it.valAt ?? a + 20) && (
              <div style={{ position: 'absolute', left: cx(i) - slot / 2, top: base - h - vf * 1.2 - (it.n === 0 ? 14 : 4), width: slot, textAlign: 'center', fontSize: vf, fontWeight: 900, color: col, whiteSpace: 'nowrap', transform: `scale(${pop(f, it.valAt ?? a + 20)})`, textShadow: light ? undefined : `0 0 18px ${col}aa` }}>{v}</div>
            )}
          </div>
        );
      })}
    </>
  );
};
const AFTER_THE = after([KEY]); // [[cat,3],[dog,2],[bird,1]] (verify.py)
const chartItems = (ctx: string[], vals?: (string | null)[], extra?: Partial<BarItem>): BarItem[] => after(ctx).map(([w, n], i) => ({ word: w, n, val: vals ? vals[i] : String(n), ...extra }));

// ---------- the chat on the phone's blank screen (drawn by us; generic, no brand) ----------
const Chat: React.FC<{ x: number; y: number; w: number; h: number; words: number; cursor?: boolean }> = ({ x, y, w, h, words, cursor = true }) => {
  const f = useCurrentFrame();
  const s = w / 330;
  const done = words >= REPLY.length;
  const blink = done ? Math.floor(f / 14) % 2 === 0 : true;
  return (
    <div style={{ position: 'absolute', left: x - 1, top: y - 1, width: w + 2, height: h + 2, overflow: 'hidden', background: '#fff', borderRadius: 6 }}>
      <div style={{ width: 330, height: (h + 2) / s, transform: `scale(${s})`, transformOrigin: '0 0', padding: '26px 14px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', fontFamily: FONT }}>
        <div style={{ alignSelf: 'flex-end', background: '#d7dae3', color: '#444', fontSize: 25, fontWeight: 700, lineHeight: 1.25, borderRadius: 22, padding: '10px 16px', maxWidth: 230 }}>{tt('Tell me a story about a cat', '给我讲个小猫的故事')}</div>
        {words > 0 && (
          <div style={{ alignSelf: 'flex-start', marginTop: 22, background: '#eef0f6', border: '2px solid #d3d8e6', color: '#1f2433', fontSize: 58, fontWeight: 800, lineHeight: 1.2, borderRadius: 26, padding: '8px 20px', maxWidth: 300 }}>
            {REPLY.slice(0, Math.floor(words)).join(JOIN)}
            {cursor && blink && <span style={{ display: 'inline-block', width: 7, height: 50, background: '#1f2433', marginLeft: 8, verticalAlign: 'middle', borderRadius: 3 }} />}
          </div>
        )}
      </div>
    </div>
  );
};
// screen rectangles (measured on the generated stills): wide frame 1920×1080, square 2048×2048
const WS = { x: 165, y: 193, w: 330, h: 654 };
const sqScreen = (D: number, ox: number, oy: number) => ({ x: ox + (307 * D) / 2048, y: oy + (371 * D) / 2048, w: (617 * D) / 2048, h: (1242 * D) / 2048 });
const SqPhone: React.FC<{ D: number; ox: number; oy: number; words?: number; cursor?: boolean }> = ({ D, ox, oy, words = 99, cursor = true }) => {
  const s = sqScreen(D, ox, oy);
  return (
    <>
      <Img src={IMG_SQ} style={{ position: 'absolute', left: ox, top: oy, width: D, height: D }} />
      <Chat x={s.x} y={s.y} w={s.w} h={s.h} words={words} cursor={cursor} />
    </>
  );
};

// ---------- squares / grids ----------
const Squares: React.FC<{ x: number; y: number; n: number; size: number; groups: { count: number; color: string }[]; start: number; step?: number; gap?: number }> = ({ x, y, n, size, groups, start, step = 5, gap = 12 }) => {
  const f = useCurrentFrame();
  const colorOf = (i: number) => { let a = 0; for (const g of groups) { a += g.count; if (i < a) return g.color; } return '#dfe3ee'; };
  return <>{range(n).map((i) => f >= start + i * step ? <div key={i} style={{ position: 'absolute', left: x + i * (size + gap), top: y, width: size, height: size, borderRadius: size * 0.2, background: colorOf(i), transform: `scale(${pop(f, start + i * step)})`, boxShadow: '0 4px 10px rgba(30,40,80,0.12)' }} /> : null)}</>;
};
const Grid100: React.FC<{ x: number; y: number; cell: number; fills: number; start: number; dur: number; color: string }> = ({ x, y, cell, fills, start, dur, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = Math.floor(ease(f, start + 6, dur) * fills);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cell * 10, height: cell * 10, display: 'grid', gridTemplateColumns: `repeat(10, ${cell}px)`, opacity: ease(f, start, 8) }}>
      {range(100).map((i) => <div key={i} style={{ width: cell - 4, height: cell - 4, margin: 2, borderRadius: 5, background: i < k ? color : '#dfe3ee' }} />)}
    </div>
  );
};

const tally = (n: number, color: string) => (
  <div style={{ display: 'flex', gap: 22, justifyContent: 'center', height: 90 }}>{range(n).map((i) => <div key={i} style={{ width: 12, height: 90, borderRadius: 6, background: color }} />)}</div>
);

// =============== scenes ===============
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const push = 1 + 0.06 * ease(f, 0, scene.frames);
  const t0 = 8, t1 = at(scene, 0, 0.82);
  const typed = Math.min(REPLY.length, Math.floor(interpolate(f, [t0, t1], [0, REPLY.length + 0.99], clamp)));
  const sS = at(scene, 1, 0.5), sx = 440 + 1000 * ease(f, sS, 34);
  const bx = [1040, 1290, 1540];
  const items: BarItem[] = AFTER_THE.map(([w, n], i) => ({ word: w, n, val: null, at: sS + 6 + Math.round(((bx[i] - 500) / 1000) * 34) }));
  return (
    <Dark scene={scene} inn={false}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '25% 55%' }}>
          <Img src={IMG_WIDE} style={{ position: 'absolute', width: 1920, height: 1080 }} />
          <Chat x={WS.x} y={WS.y} w={WS.w} h={WS.h} words={typed} />
        </div>
      </div>
      {f >= sS && <div style={{ position: 'absolute', left: 440, top: ZH ? 396 : 438, width: sx - 440, height: 8, borderRadius: 4, background: AI.glow, boxShadow: `0 0 26px 6px ${AI.glow}`, opacity: 1 - ease(f, sS + 36, 12) * 0.35 }} />}
      <Bars x={1290} base={720} slot={250} H={420} items={items} lf={60} start={sS} />
      {L1 < 0 && null}
    </Dark>
  );
};

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, at(scene, 1), 16);
  const L1 = at(scene, 1);
  const item = (x: number, k: number, icon: React.ReactNode, label: string) => (
    <div key={label} style={{ position: 'absolute', left: x, top: 470, width: 360, textAlign: 'center', ...fadeUp(f, L1 + 6 + k * 40) }}>
      <div style={{ height: 210, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
      <div style={{ fontSize: 68, fontWeight: 900, color: C.ink }}>{label}</div>
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 230, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      {item(150, 0, <PageIcon size={150} color={C.violet} />, tt('story', '小故事'))}
      <div style={{ position: 'absolute', left: 520, top: 540, opacity: ease(f, L1 + 30, 10) }}><Arrow w={120} /></div>
      {item(780, 1, <div style={{ fontSize: 150, fontWeight: 900, color: C.blue, letterSpacing: 14 }}>|||</div>, tt('count', '数一数'))}
      <div style={{ position: 'absolute', left: 1150, top: 540, opacity: ease(f, L1 + 70, 10) }}><Arrow w={120} /></div>
      {item(1410, 2, <svg width={200} height={170} viewBox="0 0 200 170"><rect x={20} y={20} width={44} height={150} rx={8} fill={C.primary} /><rect x={78} y={70} width={44} height={100} rx={8} fill={C.blue} /><rect x={136} y={120} width={44} height={50} rx={8} fill={C.amber} /></svg>, tt('chances', '可能性'))}
    </>
  );
};

const Recall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const steps = [0, 0.3, 0.55, 0.78, 1];
  const t = interpolate(f, [at(scene, 0, 0.25), at(scene, 0, 0.25) + 5, at(scene, 0, 0.45), at(scene, 0, 0.45) + 5, at(scene, 0, 0.62), at(scene, 0, 0.62) + 5, at(scene, 0, 0.78), at(scene, 0, 0.78) + 5, at(scene, 0, 0.92)], [0, steps[1], steps[1], steps[2], steps[2], steps[3], steps[3], steps[4], steps[4]], clamp);
  const sh = ease(f, L1, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 200 - 120 * sh, top: 160 + 80 * sh, opacity: ease(f, 3, 14), transform: `scale(${1 - 0.4 * sh})`, transformOrigin: '0 0', background: '#fff', borderRadius: 40, padding: 30, boxShadow: '0 10px 40px rgba(30,40,80,0.10)' }}><Valley t={f < L1 ? t : 1} /></div>
      <Label x={680 - 270 * sh} y={680 - 120 * sh} start={at(scene, 0, 0.4)} size={66 - 20 * sh} color={C.ink}>{tt(<>learn = walk <span style={{ color: C.violet }}>downhill</span> on the error</>, <>学习 = 沿着误差<span style={{ color: C.violet }}>走下山</span></>)}</Label>
      {range(3).map((i) => f >= L1 + 10 + i * 6 && (
        <div key={i} style={{ position: 'absolute', left: 800 + i * 150, top: 330, transform: `scale(${pop(f, L1 + 10 + i * 6)})` }}><Dial size={130} angle={-60 + i * 55} color={C.violet} bg="#fff" /></div>
      ))}
      <Label x={950} y={250} start={L1 + 14} size={56} color={C.violet}>{tt('learned numbers', '学出来的数字')}</Label>
      <div style={{ position: 'absolute', left: 1280, top: 350, opacity: ease(f, at(scene, 1, 0.5), 10) }}><Arrow w={120} color={C.muted} /></div>
      <div style={{ position: 'absolute', left: 1430, top: 300, width: 400, borderRadius: 40, background: '#fff', border: `6px solid ${C.primary}`, padding: '26px 30px', fontSize: 66, fontWeight: 900, color: C.primary, textAlign: 'center', transform: `scale(${pop(f, at(scene, 1, 0.55))})`, opacity: ease(f, at(scene, 1, 0.55), 8), boxShadow: '0 10px 30px rgba(12,194,129,0.2)' }}>{tt('next word?', '下一个词？')}</div>
    </>
  );
};

const Game: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const drop = ease(f, L1 + 4, 14);
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(f / 9));
  const CARD = { x: 250, y: 140, w: 1420, h: 260 };
  const ans = tt('star', '晶晶');
  return (
    <>
      {[2, 1].map((k) => f >= L1 + 6 && <div key={k} style={{ position: 'absolute', left: CARD.x - k * 26, top: CARD.y - k * 22, width: CARD.w, height: CARD.h, borderRadius: 44, background: '#fff', border: `4px solid ${C.line}`, opacity: ease(f, L1 + 6 + k * 4, 10) * (0.55 - k * 0.2) }} />)}
      <div style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 44, background: '#fff', boxShadow: '0 14px 44px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, fontSize: 92, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', ...fadeUp(f, 2) }}>
        <span>{tt('Twinkle, twinkle, little', '一闪一闪亮')}</span>
        <span style={{ position: 'relative', display: 'inline-block', minWidth: tt(260, 230), height: 120, borderBottom: `10px solid ${C.violet}`, opacity: f < L1 + 4 ? pulse : 1, textAlign: 'center', color: C.primary }}>
          {f >= L1 + 4 && <span style={{ display: 'inline-block', transform: `translateY(${(1 - drop) * -90}px)`, opacity: drop }}>{ans}</span>}
        </span>
      </div>
      <Chime start={at(scene, 1, 0.05)} />
      {f >= L1 + 8 && <Label x={960} y={430} start={L1 + 14} size={50} color={C.muted} weight={800}>{tt('heard together many, many times', '连在一起听过很多很多次')}</Label>}
      <Win from={L2} to={L3}>
        {[tt('guess a word', '猜一个词'), tt('add it', '写上去'), tt('guess again', '再接着猜')].map((t, i) => (
          <Pill key={i} x={400 + i * 560} y={540} start={L2 + 6 + i * 30} color={[C.violet, C.primary, C.blue][i]} size={60} center>{t}</Pill>
        ))}
        {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: 665 + i * 485, top: 548, opacity: ease(f, L2 + 22 + i * 30, 8) }}><Arrow w={110} color={C.muted} /></div>)}
        <svg style={{ position: 'absolute', left: 370, top: 630 }} width={1200} height={130} viewBox="0 0 1200 130" opacity={ease(f, L2 + 100, 14)}>
          <path d="M1150 6 C1150 120 30 120 30 24" fill="none" stroke={C.muted} strokeWidth={9} strokeLinecap="round" />
          <path d="M8 52 L30 20 L56 50" fill="none" stroke={C.muted} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Win>
      <Win from={L3}>
        <div style={{ position: 'absolute', left: 520, top: 480, transform: `scale(${pop(f, L3 + 6)})`, textAlign: 'center' }}>
          <div style={{ fontSize: 150, fontWeight: 900, color: C.blue, letterSpacing: 16 }}>|||</div>
          <div style={{ fontSize: 70, fontWeight: 900, color: C.blue }}>{tt('count!', '数一数！')}</div>
        </div>
        <Pill x={1000} y={560} start={L4 + 6} color={C.primary} size={72}>{tt('a tiny guesser', '猜词器')}</Pill>
      </Win>
    </>
  );
};

const SX = (fs: number) => (1920 - stripW(STORY, fs, COLS)) / 2;
const Story: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const fs = 60, y0 = 200, x0 = SX(fs);
  const L = layout(STORY, fs, COLS, x0, y0);
  const nS = STORY.length;
  const sentAt = (s: number) => at(scene, 1, 0.04 + (0.9 * s) / nS);
  const keyAt = (k: number) => at(scene, 3, 0.1 + (0.78 * k) / 6);
  const folAt = (k: number) => at(scene, 5, 0.0 + (0.5 * k) / 6) + 0;
  const ki = (s: number, i: number) => KEYS.findIndex(([a, b]) => a === s && b === i);
  const rowW = FOLLOW.length * 0 + 0;
  void rowW;
  const rw = FOLLOW.map((w) => blockW(w, fs)); const rowTot = rw.reduce((a, v) => a + v + 16, -16);
  const rowX = (k: number) => (1920 - rowTot) / 2 + rw.slice(0, k).reduce((a, v) => a + v + 16, 0);
  const rowY = 640;
  return (
    <Dark scene={scene} inn={false}>
      <Win to={L1 + 4}>
        <div style={{ position: 'absolute', left: 960 - 130, top: 250, transform: `scale(${pop(f, 4)})` }}><PageIcon size={260} /></div>
      </Win>
      <Label x={960} y={600} start={at(scene, 0, 0.5)} end={L1} size={72} color="#fff">{tt('all it ever reads', '它读过的全部内容')}</Label>
      <Strip x={x0} y={y0} fs={fs} show={(s) => (f < L1 ? INF : sentAt(s))} fill={(s, i) => (ki(s, i) >= 0 ? null : null)} />
      <Label x={960} y={86} start={L2 + 4} size={80} color="#fff"><span style={{ color: '#fff', borderBottom: `6px solid ${AI.amber}` }}>{KEY}</span> <span style={{ color: AI.amber }}>→ ?</span></Label>
      {KEYS.map(([s, i], k) => <BRing key={`r${k}`} p={L.pos[s][i]} start={keyAt(k)} />)}
      {f >= L3 && <div style={{ position: 'absolute', right: 130, top: 60, fontSize: 130, fontWeight: 900, color: '#fff', textShadow: '0 0 24px rgba(255,255,255,0.5)', minWidth: 90, textAlign: 'center' }}>{Math.max(0, KEYS.filter((_, k) => f >= keyAt(k)).length)}</div>}
      {KEYS.map(([s, i], k) => <Hop key={`h${k}`} a={L.pos[s][i]} b={L.pos[s][i + 1]} start={at(scene, 4, 0.08 + (0.7 * k) / 6)} fs={fs} />)}
      {/* followers light up in reading order (blocks re-drawn on top in their colour) and copy down into a row */}
      {KEYS.map(([s, i], k) => {
        const p = L.pos[s][i + 1], w = FOLLOW[k], a = folAt(k);
        const m = ease(f, a + 12, 22);
        return f >= a && (
          <Block key={`f${k}`} p={p} t={STORY[s][i + 1]} fs={fs} start={a} fill={{ at: a, color: dc(w) }} />
        );
      })}
      {KEYS.map((_, k) => {
        const [s, i] = KEYS[k], p = L.pos[s][i + 1], a = folAt(k) + 14;
        if (f < a) return null;
        const m = ease(f, a, 24);
        return <Block key={`c${k}`} p={{ x: 0, y: 0, w: rw[k], h: fs * 1.45 }} t={FOLLOW[k]} fs={fs} start={a} fill={{ at: 0, color: dc(FOLLOW[k]) }} x={p.x + (rowX(k) - p.x) * m} y={p.y + (rowY - p.y) * m} />;
      })}
      <Label x={960} y={rowY + 120} start={folAt(5) + 40} size={50} color={SOFT} weight={800}>{tt('the word after each “the”', '每个“看见”后面的词')}</Label>
    </Dark>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const fs = 34, W0 = stripW(STORY, fs, COLS), x0 = (1920 - W0) / 2, y0 = 50;
  const L = layout(STORY, fs, COLS, x0, y0);
  const cols = [AFTER_THE[0], AFTER_THE[1], AFTER_THE[2]];
  const cx = [560, 960, 1360];
  const lit = (s: number, i: number): Fill => { const k = KEYS.findIndex(([a, b]) => a === s && b + 1 === i); return k >= 0 ? { at: 0, color: dc(FOLLOW[k]) } : null; };
  const stackAt = [0.15, 0.4, 0.65].map((t) => at(scene, 0, t));
  const half = (c: string) => <div style={{ whiteSpace: 'nowrap' }}>{c}</div>;
  void half;
  return (
    <>
      <DarkCard x={x0 - 40} y={24} w={W0 + 80} h={layout(STORY, fs, COLS, 0, 0).h + 52} start={0}>{null}</DarkCard>
      <Strip x={x0} y={y0} fs={fs} fill={lit} />
      {KEYS.map(([s, i], k) => <BRing key={k} p={L.pos[s][i]} start={0} width={3} pad={3} />)}
      <Win to={L2}>
        {cols.map(([w, n], i) => (
          <div key={i} style={{ position: 'absolute', left: cx[i] - 200, top: 300, width: 400, textAlign: 'center', opacity: ease(f, stackAt[i], 10), transform: `scale(${0.8 + 0.2 * pop(f, stackAt[i])})` }}>
            <div style={{ display: 'inline-block', background: lcol(w), color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 68, fontWeight: 900 }}>{w}</div>
            <div style={{ margin: '26px 0 10px' }}>{tally(n, lcol(w))}</div>
            <div style={{ fontSize: 130, fontWeight: 900, color: lcol(w), lineHeight: 1.1 }}>{n}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', ...fadeUp(f, L1 + 4) }}><Tex tex="3 + 2 + 1 = 6" size={96} /></div>
        <Label x={960} y={770} start={L1 + 20} size={46} color={C.muted} weight={800}>{tt('one for every “the”', '每个“看见”一个')}</Label>
      </Win>
      <Win from={L2} to={L3}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 310, textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.ink, ...fadeUp(f, L2 + 4) }}><span style={{ color: C.primary }}>{W.cat}</span>{tt(': 3 out of 6', '：6次里有3次')}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 450, textAlign: 'center', ...fadeUp(f, at(scene, 2, 0.6)) }}><Tex tex="\dfrac{3}{6}" size={130} /></div>
      </Win>
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: 130, top: 360, ...fadeUp(f, L3 + 4) }}><Tex tex="\dfrac{3}{6} = \dfrac{1}{2}" size={140} /></div>
        <Squares x={1000} y={420} n={6} size={110} groups={[{ count: 3, color: C.primary }]} start={L3 + 10} step={6} />
        <Label x={1330} y={570} start={at(scene, 3, 0.5)} size={56} color={C.muted} weight={800}>{tt('exactly half', '正好一半')}</Label>
      </Win>
      <Win from={L4} to={L5}>
        <div style={{ position: 'absolute', left: 90, top: 360, ...fadeUp(f, L4 + 4) }}><Tex tex="\dfrac{1}{2} = \dfrac{50}{100} = 50\%" size={104} /></div>
        <Grid100 x={1300} y={330} cell={44} fills={50} start={L4 + 8} dur={50} color={C.primary} />
      </Win>
      <DarkCard x={560} y={300} w={800} h={540} start={L5}>{null}</DarkCard>
      <Win from={L5}>
        <Bars x={960} base={700} slot={230} H={300} items={AFTER_THE.map(([w, n]) => ({ word: w, n, val: w === W.cat ? '50%' : null, valAt: at(scene, 5, 0.5) }))} start={L5 + 4} lf={56} vf={68} />
      </Win>
    </>
  );
};

const StackRow: React.FC<{ x: number; y: number; start: number; light?: boolean; withNums?: boolean }> = ({ x, y, start, withNums = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {AFTER_THE.map(([w, n], i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 270, top: y, width: 250, textAlign: 'center', opacity: ease(f, start + i * 6, 10) }}>
          <div style={{ display: 'inline-block', background: lcol(w), color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 56, fontWeight: 900 }}>{w}</div>
          <div style={{ fontSize: 110, fontWeight: 900, color: lcol(w), lineHeight: 1.15 }}>{withNums ? n : ''}</div>
        </div>
      ))}
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <StackRow x={120} y={250} start={4} />
    <Label x={525} y={560} start={at(scene, 0, 0.7)} size={72} color={C.ink}>{tt('total: ', '一共：')}<span style={{ color: C.violet }}>6</span></Label>
    <Label x={1440} y={105} start={4} size={60} color={C.ink}>{tt('After “the”:', '在“看见”后面：')}</Label>
    <Label x={1440} y={185} start={at(scene, 0, 0.45)} size={64} color={C.blue}>{tt('chance of dog = ?', '小狗的可能性 = ?')}</Label>
    <Label x={1440} y={270} start={at(scene, 0, 0.75)} size={52} color={C.muted} weight={800}>{tt('(a fraction)', '（用分数）')}</Label>
    <Countdown scene={scene} seconds={5} x={1440} y={585} tick={TICK} label={ZH ? <>暂停，试一试<span style={{ color: C.primary }}>！</span></> : undefined} />
  </>
);

const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const row = (x: number, w: number, y: number, start: number, node: React.ReactNode) => <div style={{ position: 'absolute', left: x, width: w, top: y, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{node}</div>;
  return (
    <>
      {row(20, 940, 70, 4, <span style={{ fontSize: 60, fontWeight: 900, color: C.ink }}><span style={{ color: C.blue }}>{W.dog}</span>{tt(': 2 out of 6 = ', '：6次里有2次 = ')}<Tex tex="\dfrac{2}{6}" size={84} color={C.blue} /></span>)}
      {row(20, 940, 250, L1 + 2, <Tex tex="\dfrac{2}{6} = \dfrac{2 \div 2}{6 \div 2} = \dfrac{1}{3} \approx 33\%" size={68} />)}
      {row(980, 920, 70, L2 + 2, <span style={{ fontSize: 60, fontWeight: 900, color: C.ink }}><span style={{ color: C.amber }}>{W.bird}</span>{': '}<Tex tex="\dfrac{1}{6} \approx 17\%" size={84} color={C.amber} /></span>)}
      {row(0, 1920, 490, L3 + 2, <Tex tex="\dfrac{3}{6} + \dfrac{2}{6} + \dfrac{1}{6} = \dfrac{6}{6} = 1" size={80} />)}
      <Squares x={960 - (6 * 72 + 5 * 12) / 2} y={735} n={6} size={72} groups={[{ count: 3, color: C.primary }, { count: 2, color: C.blue }, { count: 1, color: C.amber }]} start={at(scene, 3, 0.35)} step={8} />
      <Chime start={at(scene, 3, 0.9)} />
    </>
  );
};

const Bars3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const x = 960 + 150 * (1 - ease(f, L2 - 6, 16));
  const vals = ['50%', '33%', '17%'];
  const items: BarItem[] = [...AFTER_THE.map(([w, n], i) => ({ word: w, n, val: f >= L1 ? vals[i] : null, valAt: at(scene, 1, [0.06, 0.3, 0.52][i]), at: 4 + i * 8 })),
    { word: W.saw, n: 0, val: '0', at: L2 + 8, valAt: at(scene, 2, 0.55), color: ERR }];
  return (
    <Dark scene={scene} inn={false}>
      <Bars x={x} base={700} slot={300} H={440} items={items} lf={60} vf={76} />
      <Win from={at(scene, 1, 0.75)} to={L2}>
        <div style={{ position: 'absolute', left: 960 - 460, top: 118, width: 920, height: 22, borderLeft: `6px solid ${AI.glow}`, borderRight: `6px solid ${AI.glow}`, borderBottom: 'none', borderTop: `6px solid ${AI.glow}`, borderRadius: 10, boxShadow: `0 0 18px ${AI.glow}88` }} />
      </Win>
      <Label x={960} y={44} start={at(scene, 1, 0.75)} end={L2} size={76} color={AI.glow} glow>{tt('together = 100%', '合起来 = 100%')}</Label>
    </Dark>
  );
};

const Write: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const ln = (i: number, t = 0) => at(scene, i, t);
  // events: output words (n words shown) and which chart is up
  const cycle = ZH ? ['小猫', '看见'] : ['the', 'cat', 'saw'];
  const outEv = ZH ? [ln(0, 0.5), ln(1, 0.55), ln(2, 0.7)] : [ln(0, 0.55), ln(1, 0.15), ln(2, 0.75), ln(3, 0.3)];
  const ctxEv: { at: number; ctx: string }[] = ZH
    ? [{ at: ln(0, 0.2), ctx: '小猫' }, { at: ln(2, 0), ctx: '看见' }, { at: ln(3, 0.05), ctx: '小猫' }]
    : [{ at: ln(0, 0.2), ctx: 'the' }, { at: ln(2, 0), ctx: 'cat' }, { at: ln(3, 0), ctx: 'saw' }, { at: ln(3, 0.62), ctx: 'the' }];
  const nOut = outEv.filter((a) => f >= a).length;
  const fast = Math.max(0, Math.floor(((f - L4) / Math.max(1, L5 - L4)) * (ZH ? 12 : 11) * 1.15));
  const out = f < L4 ? range(nOut).map((i) => cycle[i % cycle.length]) : range(Math.min(ZH ? 12 : 11, nOut + fast)).map((i) => cycle[i % cycle.length]);
  const total = out.length;
  const chartOp = 1 - ease(f, L4 - 6, 10);
  const loopT = Math.max(0, f - L5);
  const R = 290, cxy = [960, 470];
  const circ = range(6).map((i) => cycle[i % cycle.length]);
  const ctxNow = ctxEv.filter((c) => f >= c.at).slice(-1)[0];
  return (
    <Dark scene={scene} inn={false}>
      {f < L5 && (
        <div style={{ position: 'absolute', left: 140, right: 140, top: f < L4 ? 100 : 280, textAlign: 'center', fontSize: f < L4 ? 92 : 84, fontWeight: 900, lineHeight: 1.25, opacity: 1 - ease(f, L5 - 8, 8) }}>
          {out.map((w, i) => <span key={i} style={{ color: dc(w), textShadow: `0 0 18px ${dc(w)}88`, marginRight: ZH ? 6 : 24, display: 'inline-block', transform: `scale(${i === total - 1 ? 0.9 + 0.1 * pop(f, f - 3) : 1})` }}>{w}</span>)}
          {f >= L4 && <span style={{ color: SOFT }}>…</span>}
        </div>
      )}
      {ctxEv.map((c, i) => {
        const end = ctxEv[i + 1]?.at ?? L4;
        const items = afterIn(c.ctx.split(' ')).map(([w, n]) => ({ word: w, n, val: String(n), at: c.at + 2 }));
        return (
          <Win key={i} from={c.at} to={end}>
            <div style={{ opacity: chartOp }}>
              <Label x={960} y={235} start={c.at} size={56} color={SOFT} weight={800}>{tt('after', '在')} <span style={{ color: dc(c.ctx), borderBottom: `5px solid ${dc(c.ctx)}` }}>{c.ctx}</span>{tt(':', '后面：')}</Label>
              <Bars x={960} base={730} slot={290} H={300} items={items} start={c.at + 2} lf={58} vf={64} hi={0} hiAt={c.at + 24} />
            </div>
          </Win>
        );
      })}
      {ctxNow && null}
      {f >= L5 && (
        <>
          {circ.map((w, i) => {
            const a = ((i / 6) * 360 + loopT * 1.6 - 90) * (Math.PI / 180);
            const k = ease(f, L5, 20);
            return <div key={i} style={{ position: 'absolute', left: cxy[0] + R * Math.cos(a) * k, top: cxy[1] + R * Math.sin(a) * k, transform: 'translate(-50%,-50%)', fontSize: 84, fontWeight: 900, color: dc(w), textShadow: `0 0 20px ${dc(w)}`, opacity: k }}>{w}</div>;
          })}
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={ease(f, L5 + 10, 12) * 0.7}>
            <circle cx={cxy[0]} cy={cxy[1]} r={R} fill="none" stroke={AI.glow} strokeWidth={5} strokeDasharray="14 18" strokeDashoffset={-loopT * 2} />
          </svg>
          <Label x={960} y={cxy[1] - 56} start={L5 + 14} size={118} color={AI.amber} glow>{tt('loop!', '循环！')}</Label>
        </>
      )}
    </Dark>
  );
};

const Memory: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const fs = 56, W0 = stripW(STORY, fs, COLS), x0 = ZH ? 70 : 110, y0 = 250;
  const L = layout(STORY, fs, COLS, x0, y0);
  const N = ZH ? 2 : 3; // memory window length: three words "cat saw the" (zh: two words "小猫 看见")
  const runStart = ZH ? 0 : 1; // first word index of the run inside its sentence
  const runs = STORY.map((row, s) => (row.slice(runStart, runStart + N).map(lc).join('|') === (ZH ? '小猫|看见' : 'cat|saw|the') ? s : -1)).filter((s) => s >= 0);
  const foll = runs.map((s) => lc(STORY[s][runStart + N]));
  const ring = (s: number): Pos => { const a = L.pos[s][runStart], b = L.pos[s][runStart + N - 1]; return { x: a.x, y: a.y, w: b.x + b.w - a.x, h: a.h }; };
  const wi = ease(f, L1, 16);
  const w1 = (s: number): Pos => { const a = L.pos[s][0]; return { x: a.x, y: a.y, w: a.w, h: a.h }; };
  const win0 = w1(0), win1 = ring(0);
  const wp: Pos = { x: win0.x + (win1.x - win0.x) * wi, y: win0.y, w: win0.w + (win1.w - win0.w) * wi, h: win0.h };
  const keyRows = STORY.map((r, s) => s).filter((s) => isKey(s, ZH ? 1 : 0));
  const lit = (s: number, i: number): Fill => { const k = runs.indexOf(s); return f >= L2 && k >= 0 && i === runStart + N ? { at: L2 + 10 + k * 12, color: dc(foll[k]) } : null; };
  const cnt = after((ZH ? ['小猫', '看见'] : ['cat', 'saw', 'the']));
  const items: BarItem[] = [...cnt.map(([w, n]) => ({ word: w, n, val: String(n), at: L2 + 24 })), { word: W.cat, n: 0, val: '0', at: L2 + 34, color: ERR }];
  return (
    <Dark scene={scene} inn={false}>
      <Strip x={x0} y={y0} fs={fs} fill={lit} />
      {/* L0: a one-word window; every key word looks the same to it */}
      <Win to={L1}>{KEYS.map(([s, i], k) => <BRing key={k} p={L.pos[s][i]} start={k === 0 ? 4 : at(scene, 0, 0.45) + k * 5} />)}</Win>
      <BRing p={wp} start={4} end={L2} color={AI.glow} width={7} />
      <Win from={L2}>{runs.map((s, k) => <BRing key={k} p={ring(s)} start={L2 + k * 12} color={AI.glow} width={5} />)}</Win>
      <Pill x={x0} y={y0 - 120} start={4} end={L1} color={AI.glow} size={50} soft>{tt('memory: 1 word', '记忆：1个词')}</Pill>
      <Pill x={x0} y={y0 - 120} start={L1 + 6} color={AI.glow} size={50} soft>{tt('memory: 3 words', '记忆：2个词')}</Pill>
      <Win from={at(scene, 2, 0.35)}>
        <div style={{ opacity: 1 }}>
          <Bars x={ZH ? 1540 : 1450} base={640} slot={ZH ? 190 : 210} H={240} maxN={2} items={items} start={L2 + 24} lf={52} vf={60} />
        </div>
      </Win>
      <Cross x={(ZH ? 1540 : 1450) + (ZH ? 190 : 210)} y={500} start={L3 + 14} size={150} />
      <Label x={960} y={750} start={at(scene, 3, 0.55)} size={62} color={AI.glow} glow>{tt('longer memory → better guesses', '记得更多 → 猜得更好')}</Label>
    </Dark>
  );
};

const STORY2: string[][] = ZH ? [['我', '喜欢', '披萨'], ['我', '喜欢', '蛋糕'], ['我', '想要', '披萨'], ['我', '喜欢', '苹果']] : [['I', 'like', 'pizza'], ['I', 'like', 'cake'], ['I', 'want', 'pizza'], ['I', 'like', 'apples']];
const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Strip story={STORY2} x={90} y={150} fs={58} cols={1} light show={(s) => at(scene, 0, 0.25 + 0.18 * s)} />
      <Label x={1440} y={110} start={at(scene, 1, 0.1)} size={58} color={C.ink}>{tt('After “I”: which word', '“我”后面：哪个词')}</Label>
      <Label x={1440} y={185} start={at(scene, 1, 0.3)} size={58} color={C.ink}>{tt('comes most often?', '出现得最多？')}</Label>
      <Label x={1440} y={262} start={at(scene, 1, 0.65)} size={60} color={C.violet}>{tt('its chance, in %?', '它的可能性，百分之几？')}</Label>
      <Countdown scene={scene} seconds={5} x={1440} y={585} tick={TICK} label={ZH ? <>暂停，试一试<span style={{ color: C.primary }}>！</span></> : undefined} />
      {f < 0 && null}
    </>
  );
};

const Try2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const fs = 54, L = layout(STORY2, fs, 1, 80, 120);
  const like = ZH ? '喜欢' : 'like', want = ZH ? '想要' : 'want';
  const lit = (s: number, i: number): Fill => (i === 1 ? { at: at(scene, 0, 0.4) + s * 8, color: STORY2[s][1] === like ? C.primary : C.amber } : null);
  const pieP = ease(f, L2 + 6, 30);
  const a = (3 / 4) * 2 * Math.PI * pieP;
  const R = 120, px = 300, py = 640;
  const arc = (ang: number) => `M${px} ${py} L${px} ${py - R} A${R} ${R} 0 ${ang > Math.PI ? 1 : 0} 1 ${px + R * Math.sin(ang)} ${py - R * Math.cos(ang)} Z`;
  return (
    <>
      <Strip story={STORY2} x={80} y={120} fs={fs} cols={1} light fill={lit} />
      {STORY2.map((_, s) => <BRing key={s} p={L.pos[s][0]} start={at(scene, 0, 0.1) + s * 6} color={C.violet} width={5} />)}
      <Label x={1230} y={110} start={at(scene, 0, 0.2)} size={70} color={C.ink}>{tt('“I”: ', '“我”：')}<span style={{ color: C.violet }}>{tt('4 times', '4次')}</span></Label>
      <Pill x={1000} y={230} start={at(scene, 0, 0.55)} color={C.primary} size={64}>{like} × 3</Pill>
      <Pill x={1420} y={230} start={at(scene, 0, 0.8)} color={C.amber} size={64}>{want} × 1</Pill>
      <div style={{ position: 'absolute', left: 900, right: 60, top: 365, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, L1 + 2) }}><span style={{ fontSize: 62, fontWeight: 900, color: C.primary }}>{like}</span><span style={{ fontSize: 62, fontWeight: 900 }}>{tt(': 3 out of 4 = ', '：4次里有3次 = ')}</span><Tex tex="\dfrac{3}{4}" size={90} /></div>
      <div style={{ position: 'absolute', left: 900, right: 60, top: 600, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, L2 + 2) }}><Tex tex="\dfrac{3}{4} = \dfrac{75}{100} = 75\%" size={90} /></div>
      {f >= L2 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={px} cy={py} r={R} fill="#dfe3ee" />
          <path d={arc(Math.max(0.001, a))} fill={C.primary} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={px} y1={py} x2={px + R * Math.sin((i * Math.PI) / 2)} y2={py - R * Math.cos((i * Math.PI) / 2)} stroke="#fff" strokeWidth={5} />)}
        </svg>
      )}
      <Chime start={at(scene, 2, 0.9)} />
    </>
  );
};

const NAME_W1 = ZH ? ['小猫', '小狗', '小鸟', '小鱼', '小球', '大树', '太阳', '书本', '蛋糕', '星星', '帽子', '汽车'] : ['cat', 'dog', 'bird', 'fish', 'ball', 'tree', 'sun', 'book', 'cake', 'star', 'hat', 'car'];
const NAME_W2 = ZH ? ['看见', '追着', '跑去', '吃了', '睡着', '和', '在', '是', '有', '叫', '爱', '跳'] : ['saw', 'sat', 'ran', 'is', 'and', 'on', 'too', 'up', 'ate', 'was', 'at', 'by'];
const H1 = [9, 5, 3, 1, 2, 1, 1, 2, 1, 1, 1, 1], H2 = [8, 2, 1, 3, 1, 2, 1, 1, 1, 2, 1, 1];
const Name: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const sw = ease(f, L2 + 16, 14);
  const wordsNow = f < L2 + 16 ? NAME_W1 : NAME_W2;
  const hs = f < L2 + 16 ? H1 : H2;
  const items: BarItem[] = wordsNow.map((w, i) => ({ word: w, n: hs[i], color: i === 0 ? AI.glow : '#7f8cff', val: null, at: f < L2 + 16 ? L1 + 4 + i * 2 : L2 + 20 + i }));
  void sw;
  const picked = 0;
  const pickAt = f < L2 + 16 ? at(scene, 1, 0.7) : L2 + 44;
  const outW = ZH ? ['小猫', '看见'] : ['the', 'cat'];
  const head = f < L1;
  return (
    <>
      <Win to={L1 + 4}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', ...fadeUp(f, 6) }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 70 }}>
            <svg width={230} height={200} viewBox="0 0 230 200"><rect x={14} y={14} width={56} height={176} rx={10} fill={C.primary} /><rect x={86} y={80} width={56} height={110} rx={10} fill={C.blue} /><rect x={158} y={134} width={56} height={56} rx={10} fill={C.amber} /></svg>
            <div style={{ fontSize: tt(150, 160), fontWeight: 900, color: C.ink }}>{tt('language ', '语言')}<span style={{ color: C.violet }}>{tt('model', '模型')}</span></div>
          </div>
        </div>
      </Win>
      {!head && <Label x={1120} y={40} start={L1} size={54} color={C.violet}>{tt('every next word → a chance', '每个可能的下一个词 → 一个可能性')}</Label>}
      <DarkCard x={160} y={120} w={1600} h={480} start={L1}>{null}</DarkCard>
      {f >= L1 && <Bars x={960} base={ZH ? 512 : 535} slot={130} H={ZH ? 320 : 340} maxN={9} items={items} start={L1 + 4} lf={ZH ? 44 : 40} hi={picked} hiAt={pickAt} />}
      <Pill x={225} y={140} start={pickAt + 4} end={f < L2 + 16 ? L2 : INF} color={AI.glow} size={48} center soft><CheckSvg size={44} /> {tt('pick', '选中')}</Pill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 625, textAlign: 'center', fontSize: 76, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
        {outW.map((w, i) => (f >= (i === 0 ? L1 + 4 : L2 + 6) ? <span key={i} style={{ color: lcol(w) === C.muted ? C.ink : lcol(w), marginRight: 22, display: 'inline-block', transform: `scale(${pop(f, i === 0 ? L1 + 4 : L2 + 6)})` }}>{w}</span> : null))}
        {f >= L2 + 50 && <span style={{ color: C.violet }}>…</span>}
      </div>
      <Label x={960} y={745} start={L2 + 40} size={50} color={C.muted} weight={800}>{tt('again, word after word', '再来一遍，一个词接一个词')}</Label>
    </>
  );
};

const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const rnd = mulberry32(7);
  const wall = range(48).map(() => rnd());
  const counter = (a: number, b: number, v: number, s: string) => ({ v: Math.round(interpolate(f, [a, b], [0, v], clamp)), s });
  void counter;
  const gpt = ease(f, L2 + 6, 50);
  const z = 3.4 - 2.4 * ease(f, L4 + 4, at(scene, 4, 0.6) - L4);
  const tokens = ease(f, at(scene, 4, 0.5), 50);
  const storyFs = 22;
  const sW = stripW(STORY, storyFs, COLS);
  const winN = 1 + Math.round(ease(f, L6 + 6, at(scene, 6, 0.55) - L6) * 21);
  const Brow = range(22);
  return (
    <Dark scene={scene} inn={false}>
      <Win to={L1}>
        <div style={{ position: 'absolute', left: 500, top: 270, width: 560, height: 340, borderRadius: 50, border: `8px solid ${AI.glow}`, background: 'rgba(125,249,198,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, textAlign: 'center', lineHeight: 1.1, boxShadow: `0 0 40px ${AI.glow}55`, transform: `scale(${pop(f, 4)})`, color: AI.glow }}>{tt('language model', '语言模型')}</div>
        <div style={{ position: 'absolute', left: 1170, top: 270, width: ZH ? 660 : 560, borderRadius: 40, background: '#fff', color: '#1f2433', padding: '24px 34px', fontSize: 58, fontWeight: 800, opacity: ease(f, at(scene, 0, 0.5), 10) }}>{tt('Tell me a story about a cat', '给我讲个小猫的故事')}</div>
        <div style={{ position: 'absolute', left: 1170, top: 520, width: 400, borderRadius: 40, background: '#eef0f6', color: '#1f2433', padding: '20px 34px', fontSize: 58, fontWeight: 800, opacity: ease(f, at(scene, 0, 0.8), 10) }}>{REPLY.join(JOIN)}…</div>
      </Win>
      <Win from={L1} to={L4}>
        <Label x={760} y={125} start={L1 + 4} size={62} color="#fff"><span style={{ position: 'relative' }}>{tt('count word pairs', '数一数哪两个词挨着')}<span style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 8, background: ERR, borderRadius: 4, opacity: ease(f, at(scene, 1, 0.35), 8) }} /></span></Label>
        <Label x={760} y={225} start={at(scene, 1, 0.4)} size={66} color={AI.glow} glow>{tt('billions of learned numbers', '几十亿个学出来的数字')}</Label>
        <div style={{ position: 'absolute', left: 120, top: 320, display: 'grid', gridTemplateColumns: 'repeat(8, 100px)', gap: 12 }}>
          {range(32).map((i) => <div key={i} style={{ opacity: ease(f, at(scene, 1, 0.4) + (i % 8) * 2 + Math.floor(i / 8) * 3, 8), transform: `scale(${0.6 + 0.4 * ease(f, at(scene, 1, 0.4) + i, 10)})` }}><Dial size={100} angle={-70 + wall[i] * 140 + 30 * Math.sin((f + i * 9) / 18)} /></div>)}
        </div>
        <Label x={1320} y={380} end={L3} start={L2 + 4} size={60} color="#fff" glow weight={900}><span style={{ background: 'rgba(255,255,255,0.12)', border: '3px solid #fff', borderRadius: 999, padding: '4px 28px' }}>GPT-3 · {tt('2020', '2020年')}</span></Label>
        <Label x={1320} y={500} end={L3} start={L2 + 14} size={100} color={AI.amber} glow>≈ {ZH ? `${Math.round(gpt * 1750)}亿` : `${Math.round(gpt * 175)} billion`}</Label>
        <Label x={1320} y={620} end={L3} start={L2 + 20} size={52} color={SOFT} weight={800}>{tt('learned numbers', '个学出来的数字')}</Label>
        {f >= L3 && (
          <div style={{ position: 'absolute', left: 1070, top: 330, opacity: ease(f, L3, 10) }}>
            <div style={{ transform: 'scale(0.8)', transformOrigin: '0 0', width: 900 * 0.8 }}><Valley t={ease(f, L3 + 6, 60)} color="#aab4d8" ball={AI.amber} /></div>
          </div>
        )}
        <Label x={1430} y={690} start={L3 + 10} size={40} color={AI.amber} weight={800}>{tt('learned by walking downhill (fancier)', '用“走下山”学出来的（升级版）')}</Label>
      </Win>
      <Win from={L4} to={L5}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 960 - 1500, top: 470 - 1100, width: 3000, height: 2200, transform: `scale(${z})`, transformOrigin: '1500px 1100px' }}>
            {range(60).map((r) => <div key={r} style={{ position: 'absolute', left: 0, top: r * 36 + 6, width: 3000, height: 18, display: 'flex', gap: 10, opacity: 0.4 }}>{range(55).map((c) => <div key={c} style={{ width: 20 + ((r * 7 + c * 13) % 5) * 11, height: 18, borderRadius: 5, background: '#9aa7ff' }} />)}</div>)}
            <div style={{ position: 'absolute', left: 1500 - sW / 2 - 20, top: 1100 - 70, width: sW + 40, height: layout(STORY, storyFs, COLS, 0, 0).h + 40, background: AI.bg0, borderRadius: 14, border: `3px solid ${AI.glow}`, boxShadow: `0 0 30px ${AI.glow}` }} />
            <Strip x={1500 - sW / 2} y={1100 - 50} fs={storyFs} fill={() => null} />
          </div>
        </div>
        <Label x={960} y={150} start={L4 + 6} size={60} color="#fff" glow>{tt('our little story', '我们的小故事')}</Label>
        <Label x={960} y={730} start={at(scene, 4, 0.5)} size={80} color={AI.amber} glow>≈ {tt(`${Math.round(tokens * 300)} billion pieces of text`, `${Math.round(tokens * 3000)}亿个文字小片段`)}</Label>
      </Win>
      <Win from={L5} to={L6}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', gap: 22 }}>
        {(ZH ? ['不可', '思', '议'] : ['un', 'believ', 'able']).map((p, i) => (
          <div key={i} style={{ borderRadius: 24, background: ['rgba(125,249,198,0.18)', 'rgba(106,162,255,0.2)', 'rgba(255,194,71,0.2)'][i], border: `5px solid ${[AI.glow, '#6aa2ff', AI.amber][i]}`, padding: '8px 34px', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, at(scene, 5, 0.35) + i * 6)})`, opacity: ease(f, at(scene, 5, 0.35) + i * 6, 6), color: '#fff' }}>{p}</div>
        ))}
        </div>
        <Label x={960} y={220} start={L5 + 6} size={64} color="#fff">{tt('a word…', '一个词……')}</Label>
        <Label x={960} y={570} start={at(scene, 5, 0.5)} size={60} color={AI.glow} glow>{tt('a piece = a word, or part of one', '一个小片段 = 一个词，或词的一部分')}</Label>
        <Label x={960} y={660} start={at(scene, 5, 0.5)} size={40} color={SOFT} weight={700}>{tt('(an example, not GPT-3’s real split)', '（举个例子，不是GPT-3真正的切法）')}</Label>
      </Win>
      <Win from={L6} to={L7}>
        <div style={{ position: 'absolute', left: 150, top: 320, display: 'flex', gap: 6 }}>
          {Brow.map((i) => <div key={i} style={{ width: 68, height: 90, borderRadius: 12, background: i < winN ? 'rgba(125,249,198,0.28)' : 'rgba(255,255,255,0.1)', border: `3px solid ${i < winN ? AI.glow : 'rgba(170,180,255,0.3)'}` }} />)}
        </div>
        <div style={{ position: 'absolute', left: 144, top: 308, width: winN * 74 + 4, height: 114, border: `7px solid ${AI.glow}`, borderRadius: 20, boxShadow: `0 0 30px ${AI.glow}` }} />
        <Label x={960} y={200} start={L6 + 6} size={60} color="#fff">{tt('looks back up to', '最多往回看')}</Label>
        <Label x={960} y={500} start={at(scene, 6, 0.55)} size={118} color={AI.glow} glow>{tt('2,048 pieces', '2048个小片段')}</Label>
      </Win>
      <Win from={L7}>
        <div style={{ position: 'absolute', left: 460, top: 280, width: 1000, borderRadius: 44, background: 'rgba(255,255,255,0.1)', border: `5px solid ${AI.amber}`, padding: '36px 50px', textAlign: 'center', transform: `scale(${pop(f, L7 + 4)})` }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: AI.amber }}>{tt('extra training', '额外的训练')}</div>
          <div style={{ fontSize: 60, fontWeight: 800, marginTop: 14 }}>{tt('follow instructions · be helpful', '听从指令 · 帮上忙')}</div>
        </div>
      </Win>
      {f >= L2 && <div style={{ position: 'absolute', right: 40, top: 100, fontSize: 36, fontWeight: 700, color: SOFT, opacity: 0.9 }}>GPT-3: Brown et al., 2020</div>}
    </Dark>
  );
};

const Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const fs = 46, W0 = stripW(STORY, fs, COLS), x0 = (1920 - W0) / 2, y0 = 300;
  const L = layout(STORY, fs, COLS, x0, y0);
  const sent = ZH ? ['小狗', '看见', '小鸟'] : ['the', 'dog', 'saw', 'the', 'bird'];
  const pairs: [number, number, number][] = ZH ? [[1, 0, 1], [2, 1, 2]] : [[0, 3, 4], [1, 1, 2], [0, 2, 3], [2, 3, 4]]; // [sentence, i, i+1]
  const pAt = (k: number) => at(scene, 2, 0.1 + (0.8 * k) / pairs.length);
  const pt = (w: string) => w;
  const handX = [690, 960, 1230, 960, 690, 960];
  void handX;
  // L0: the pointer wanders over the bars (every bar can be picked)
  const bx = [660, 960, 1260];
  const px = interpolate(f, [at(scene, 0, 0.3), at(scene, 0, 0.5), at(scene, 0, 0.7), at(scene, 0, 0.9)], [bx[0], bx[1], bx[2], bx[1]], clamp);
  const row3 = ZH ? 2 : 2;
  const rp = (s: number): Pos => ({ x: L.pos[s][0].x, y: L.pos[s][0].y, w: L.pos[s][L.pos[s].length - 1].x + L.pos[s][L.pos[s].length - 1].w - L.pos[s][0].x, h: L.pos[s][0].h });
  return (
    <Dark scene={scene} inn={false}>
      <Win to={L1}>
        <Label x={960} y={120} start={4} size={56} color={SOFT} weight={800}>{tt('after', '在')} <span style={{ color: '#fff' }}>{KEY}</span>{tt(':', '后面：')}</Label>
        <Bars x={960} base={620} slot={300} H={330} items={AFTER_THE.map(([w, n]) => ({ word: w, n, val: null, at: 4 }))} start={4} lf={60} />
        <svg style={{ position: 'absolute', left: px - 50, top: 180 }} width={100} height={110} viewBox="0 0 100 110"><path d="M50 100 L16 40 H84 Z" fill={AI.amber} stroke="#fff" strokeWidth={5} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 12px ${AI.amber})` }} /><rect x={38} y={0} width={24} height={46} fill={AI.amber} /></svg>
        <Label x={960} y={750} start={at(scene, 0, 0.55)} size={50} color={AI.amber} weight={800}>{tt('a likely word, not always the tallest', '不一定每次都选最高的')}</Label>
      </Win>
      <Win from={L1} to={L4}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {sent.map((w, i) => f >= at(scene, 1, 0.1 + (0.8 * i) / sent.length) ? <span key={i} style={{ marginRight: ZH ? 8 : 22, color: f >= L3 + 8 ? '#ff7a7a' : '#fff', display: 'inline-block', transform: `scale(${pop(f, at(scene, 1, 0.1 + (0.8 * i) / sent.length))})` }}>{w}</span> : null)}
        </div>
      </Win>
      <Win from={L2} to={L4}>
        <Strip x={x0} y={y0} fs={fs} />
        {pairs.map(([s, i, j], k) => <BRing key={k} p={{ x: L.pos[s][i].x, y: L.pos[s][i].y, w: L.pos[s][j].x + L.pos[s][j].w - L.pos[s][i].x, h: L.pos[s][i].h }} start={pAt(k)} end={L3} color={AI.glow} width={6} />)}
      </Win>
      {pairs.map(([s, i, j], k) => (
        <Pill key={k} x={(1920 - (pairs.length * 330 + (pairs.length - 1) * 20)) / 2 + k * 350} y={690} start={pAt(k) + 4} end={L3} color={AI.glow} size={44} soft>{pt(STORY[s][i])}–{pt(STORY[s][j])} <CheckSvg size={40} /></Pill>
      ))}
      <Win from={L3} to={L4}>
        <BRing p={rp(row3)} start={L3 + 20} color={AI.amber} width={7} />
        <Label x={960} y={640} start={L3 + 4} size={74} color={ERR} glow><span style={{ fontSize: 90 }}>✗ </span>{sent.join(JOIN)}</Label>
        <Label x={960} y={750} start={L3 + 20} size={52} color={AI.amber} weight={800}>{tt('only the cat did', '只有小猫看见过')}</Label>
      </Win>
      <Win from={L4} to={L6}>
        <div style={{ position: 'absolute', left: 520, top: 150, width: 880, borderRadius: 44, background: '#eef0f6', padding: '36px 46px', boxShadow: '0 10px 50px rgba(0,0,0,0.4)' }}>
          {[0.95, 0.8, 0.9, 0.55].map((w, i) => <div key={i} style={{ width: `${w * 100}%`, height: 24, borderRadius: 12, background: '#b9c0d6', margin: '24px 0' }} />)}
        </div>
        <div style={{ position: 'absolute', left: 1160, top: 400, background: '#fff', border: `6px solid ${ERR}`, color: ERR, borderRadius: 24, padding: '10px 30px', fontSize: 60, fontWeight: 900, transform: `rotate(-6deg) scale(${pop(f, L5 + 6)})`, opacity: ease(f, L5 + 6, 6) }}>{tt('checked?', '核实过吗？')} ✗</div>
        <Label x={960} y={620} start={L4 + 30} size={64} color="#fff" glow>{tt('likely words ≠ checked facts', '可能性大的词 ≠ 核实过的事实')}</Label>
      </Win>
      <Win from={L6}>
        <svg style={{ position: 'absolute', left: 520, top: 190 }} width={320} height={300} viewBox="0 0 160 150" opacity={ease(f, L6 + 4, 10)}>
          <path d="M14 20 Q44 8 76 22 V128 Q44 112 14 124 Z" fill="rgba(255,255,255,0.12)" stroke={AI.glow} strokeWidth={5} /><path d="M146 20 Q116 8 84 22 V128 Q116 112 146 124 Z" fill="rgba(255,255,255,0.12)" stroke={AI.glow} strokeWidth={5} />
        </svg>
        <svg style={{ position: 'absolute', left: 900, top: 230 }} width={260} height={260} viewBox="0 0 100 100" opacity={ease(f, L6 + 14, 10)}>
          <circle cx={40} cy={40} r={26} fill="rgba(255,255,255,0.1)" stroke={AI.amber} strokeWidth={8} /><line x1={60} y1={60} x2={90} y2={90} stroke={AI.amber} strokeWidth={11} strokeLinecap="round" />
        </svg>
        <Label x={960} y={600} start={L6 + 20} size={76} color="#fff" glow>{tt('check it somewhere you trust', '去可靠的地方查一查')}</Label>
      </Win>
    </Dark>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const FS = 52;
  const defs = [
    { t: tt('Counting', '数数'), color: C.primary, start: at(scene, 1, 0.05), r: 0 },
    { t: tt('Fractions: 3/6 = 1/2', '分数：3/6 = 1/2'), color: C.violet, start: at(scene, 1, 0.45), r: 0 },
    { t: tt('Percents: 50%', '百分数：50%'), color: C.blue, start: at(scene, 2, 0.05), r: 1 },
    { t: tt('Chances add up to 1', '可能性加起来是1'), color: C.amber, start: at(scene, 2, 0.4), r: 1 },
    { t: tt('Probability', '概率'), color: C.red, start: at(scene, 2, 0.8), r: 2 },
  ].map((c) => ({ ...c, w: Math.round(blockW(c.t, FS) + 70) }));
  const rows = [0, 1, 2].map((r) => defs.filter((d) => d.r === r));
  const S = 0.82, g = ease(f, L3, 24);
  const fin = [[0, 1, 2], [3, 4]].flatMap((r, ri) => {
    const tot = r.reduce((a, i) => a + defs[i].w * S, 0) + (r.length - 1) * 20;
    let x = (1920 - tot) / 2;
    return r.map((i) => { const o = { i, x, y: 250 + ri * 130 }; x += defs[i].w * S + 20; return o; });
  });
  void L1; void L2;
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 110, width: 1620, height: 720, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      {defs.map((c, i) => {
        const rowIdx = c.r, inRow = rows[rowIdx].indexOf(c), rowTotal = rows[rowIdx].reduce((a, d) => a + d.w + 30, -30);
        const gx0 = (1920 - rowTotal) / 2 + rows[rowIdx].slice(0, inRow).reduce((a, d) => a + d.w + 30, 0), gy = 200 + rowIdx * 150;
        const t = fin.find((o) => o.i === i)!;
        if (f < c.start) return null;
        const x = gx0 + (t.x - gx0) * g, y = gy + (t.y - gy) * g;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: c.w, height: 120, borderRadius: 60, background: c.color, color: '#fff', fontSize: FS, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, c.start) * (1 - (1 - S) * g)})`, transformOrigin: '0 50%', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{c.t}</div>;
      })}
      <div style={{ position: 'absolute', left: 230, top: 640, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, L3 + 14) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{tt('Grade 5–6 math', '小学5–6年级数学')}</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

const ThumbBars: React.FC<{ x: number; base: number; slot: number; H: number; num?: boolean; vf?: number; lf?: number }> = ({ x, base, slot, H, num = true, vf = 68, lf = 60 }) => (
  <Bars x={x} base={base} slot={slot} H={H} items={AFTER_THE.map(([w, n]) => ({ word: w, n, val: num && w === W.cat ? '50%' : null }))} start={-100} lf={lf} vf={vf} />
);

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <Dark scene={scene} out={false}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1000, height: 1080, opacity: ease(f, 4, 14), WebkitMaskImage: 'linear-gradient(90deg, #000 55%, transparent 100%)' }}><SqPhone D={1100} ox={-140} oy={-20} /></div>
      </div>
      <div style={{ position: 'absolute', left: 640, top: 110, width: 1180, fontSize: 64, fontWeight: 900, lineHeight: 1.18, ...fadeUp(f, 12) }}>
        {tt(<>A chatbot works out the <Glow>chances</Glow> of each next word, again and again.</>, <>聊天机器人一次又一次地，算出每个下一个词的<Glow>可能性</Glow>。</>)}
      </div>
      <div style={{ opacity: ease(f, 24, 14) }}><ThumbBars x={1240} base={740} slot={250} H={330} num={false} /></div>
      <Win from={L1 - 4}>
        <SignOff start={L1 + 4} text={tt('Stay curious!', '保持好奇！')} tagline={tt('The Math Inside AI', 'AI里的数学')} />
      </Win>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center', ...fadeUp(f, L1 + 40) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{tt('Next: the creativity dial', '下期：创意旋钮')}</div>
      </div>
    </Dark>
  );
};

// ---------- thumbnails (packaging.md): b = default ----------
const HOOK_B = tt(<>It’s<br /><Glow color={AI.amber}>GUESSING</Glow>?</>, <><Glow color={AI.amber}>它在猜</Glow>？</>);
const ThumbB: React.FC<{ hook?: boolean }> = ({ hook = true }) => (
  <AIPanel style={{ fontFamily: FONT }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 742, height: 720, overflow: 'hidden' }}><SqPhone D={1000} ox={-10} oy={-110} /></div>
    <div style={{ position: 'absolute', left: 400, top: ZH ? 218 : 282, width: 330, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${AI.glow}, ${AI.glow}00)`, boxShadow: `0 0 22px 5px ${AI.glow}` }} />
    {hook && <div style={{ position: 'absolute', left: 560, top: 24, fontSize: ZH ? 150 : 112, fontWeight: 900, lineHeight: 1.02, textShadow: '0 4px 24px rgba(0,0,0,0.6)' }}>{HOOK_B}</div>}
    <ThumbBars x={990} base={585} slot={170} H={225} />
  </AIPanel>
);
const ThumbA: React.FC = () => (
  <AIPanel style={{ fontFamily: FONT }}>
    <div style={{ position: 'absolute', top: 24, left: 0, right: 0, textAlign: 'center', fontSize: ZH ? 130 : 104, fontWeight: 900, lineHeight: 1 }}>{tt(<>What Comes <Glow>NEXT</Glow>?</>, <><Glow>下一个</Glow>是？</>)}</div>
    <div style={{ position: 'absolute', left: 50, top: 250, width: 520, minHeight: 280, borderRadius: 48, borderBottomLeftRadius: 8, background: '#fff', color: '#1f2433', padding: '26px 36px', boxSizing: 'border-box', fontSize: ZH ? 92 : 78, fontWeight: 900, lineHeight: 1.15, boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
      {tt(<>The cat saw the <span style={{ color: '#9aa3bb' }}>___</span></>, <>小猫看见<span style={{ color: '#9aa3bb' }}>___</span></>)}
    </div>
    <div style={{ position: 'absolute', left: 585, top: 340 }}><Arrow w={110} color={AI.glow} /></div>
    <ThumbBars x={970} base={595} slot={180} H={280} num={false} lf={58} />
  </AIPanel>
);
const ThumbC: React.FC = () => (
  <>
    <AIThumbFrame hook={tt(['It’s All', <Glow color={AI.amber}>CHANCES</Glow>], ['全是', <Glow color={AI.amber}>可能性</Glow>])} hookSize={tt(104, 112)} leftWidth={540} chip={false}>{null}</AIThumbFrame>
    <div style={{ position: 'absolute', left: 580, top: 44, display: 'flex', gap: 14, fontSize: 54, fontWeight: 800, fontFamily: FONT }}>
      {(ZH ? ['小猫', '看见', '＿＿'] : ['the', 'cat', 'saw', 'the', '___']).map((t, i, a) => (
        <div key={i} style={{ padding: '4px 18px', borderRadius: 16, border: `3px solid ${i === a.length - 1 ? AI.amber : 'rgba(170,180,255,0.5)'}`, background: 'rgba(255,255,255,0.1)', color: i === a.length - 1 ? AI.amber : '#e8ecff', boxShadow: i === a.length - 1 ? `0 0 18px ${AI.amber}` : undefined }}>{t}</div>
      ))}
    </div>
    <div style={{ fontFamily: FONT }}><ThumbBars x={920} base={585} slot={210} H={350} vf={74} lf={64} /></div>
  </>
);
export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'b';
  return v === 'a' ? <ThumbA /> : v === 'c' ? <ThumbC /> : <ThumbB />;
};

/** WeChat Channels 3:4 / 4:3 cover (zh only): thumb b picture + hook + series line. No answer beyond the walkthrough's 50%, no link. */
const CoverZh: React.FC<{ wide: boolean }> = ({ wide }) => {
  const line = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 800, color: '#c9d2ff' }}>AI里的数学 · 第7期</div>;
  const hook = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.1, textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}><Glow color={AI.amber}>它在猜</Glow>？</div>;
  const pic = (sc: number) => <div style={{ width: 1280, height: 720, position: 'relative', transform: `scale(${sc})`, transformOrigin: '0 0', borderRadius: 24, overflow: 'hidden' }}><ThumbB hook={false} /></div>;
  if (!wide) {
    return (
      <AIPanel style={{ fontFamily: ZH_FONT }}>
        <div style={{ position: 'absolute', left: 41, top: 80 }}>{pic(0.78)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 720, textAlign: 'center' }}>{hook(210)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1030, display: 'flex', justifyContent: 'center' }}>{line(60)}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <div style={{ position: 'absolute', left: 80, top: 70 }}>{pic(1)}</div>
      <div style={{ position: 'absolute', left: 80, right: 80, top: 830, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>{hook(150)}{line(56)}</div>
    </AIPanel>
  );
};
export const Cover = ZH ? CoverZh : undefined;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, hello: Hello, recall: Recall, game: Game, story: Story, count: Count, try1: Try1, 'try1-answer': Try1Answer,
  bars: Bars3, write: Write, memory: Memory, try2: Try2, 'try2-answer': Try2Answer, name: Name, scale: Scale, limit: Limit,
  'math-used': MathUsed, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge={tt('The Math Inside AI', 'AI里的数学')} font={FONT} /> : null;
