import { AbsoluteFill, Audio, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Fragment } from 'react';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import { AI, AIChip, AIPanel, AIThumbFrame, Glow, NumberGrid } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';
import grids from './grids.json';

export const SLUG = '2026-12-07-ai-pixels-zh';
const CAT = staticFile(`${SLUG}/cat.jpg`);
type G = { n: number; gray: number[][]; rgb: number[][][] };
const grid = (n: 8 | 12 | 16 | 24 | 'thumb16') => (grids as unknown as Record<string, G>)[n];


const Arrow: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={AI.glow} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${AI.glow})` }} /></svg>
);

const Photo: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={CAT} style={{ width: size, height: size, objectFit: 'cover', borderRadius: size * 0.05, boxShadow: '0 20px 60px rgba(0,0,0,0.55)', ...style }} />
);

const ZChip: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 34, style }) => (
  <div style={{ background: 'rgba(125, 249, 198, 0.16)', border: `2px solid ${AI.glow}`, color: AI.glow, borderRadius: 999, padding: `${size * 0.22}px ${size * 0.8}px`, fontSize: size, fontWeight: 800, fontFamily: ZH_FONT, whiteSpace: 'nowrap', ...style }}>AI里的数学</div>
);
const zh = (t: React.ReactNode, k: number | string = 0) => <span key={k} style={{ fontFamily: ZH_FONT }}>{t}</span>;

/** The kitten, left half photo, right half its numbers (thumbnail b look). */
const HalfCat: React.FC<{ S: number }> = ({ S }) => {
  const g = grid('thumb16');
  return (
    <div style={{ position: 'relative', width: S, height: S, borderRadius: S * 0.044, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }}>
      <Img src={staticFile(`${SLUG}/cat-thumb.jpg`)} style={{ position: 'absolute', width: S, height: S, objectFit: 'cover' }} />
      <div style={{ position: 'absolute', left: S / 2, top: 0, width: S / 2, height: S, overflow: 'hidden', background: AI.bg0 }}>
        <div style={{ position: 'absolute', left: -S / 2 }}><NumberGrid {...g} size={S} glow={false} tint={1} mosaic font={(19 * S) / 680} /></div>
      </div>
      <div style={{ position: 'absolute', left: S / 2 - 3, top: 0, width: 6, height: S, background: AI.glow, boxShadow: `0 0 24px 6px ${AI.glow}` }} />
    </div>
  );
};

// A: "you see | AI sees" split, hook across the top.
const ThumbA: React.FC = () => (
  <AIPanel>
    <div style={{ position: 'absolute', top: 30, left: 0, right: 0, textAlign: 'center', fontSize: 112, fontWeight: 900, lineHeight: 1, fontFamily: ZH_FONT }}>AI眼里的<Glow>猫</Glow></div>
    <div style={{ position: 'absolute', top: 166, left: 40, right: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Photo size={520} />
      <Arrow w={120} />
      <NumberGrid {...grid(12)} size={520} tint={1} mosaic />
    </div>
    <div style={{ position: 'absolute', left: 28, top: 28 }}><ZChip size={22} /></div>
  </AIPanel>
);

// B: one cat, the right half turning into numbers at a scan line.
const ThumbB: React.FC = () => (
  <AIThumbFrame hook={[zh('这只猫', 0), zh('全是', 1), zh(<Glow>数字</Glow>, 2)]} hookSize={150} leftWidth={540} chip={false}>
    <HalfCat S={680} />
  </AIThumbFrame>
);

// C: only the numbers; the cat hides in them.
const ThumbC: React.FC = () => (
  <>
    <AIThumbFrame hook={[zh('你能找到', 0), zh(<Glow color={AI.amber}>猫</Glow>, 1), zh('吗？', 2)]} hookSize={116} leftWidth={540} chip={false}>
      <NumberGrid {...grid(12)} size={660} tint={0.6} />
    </AIThumbFrame>
    <div style={{ position: 'absolute', left: 56, top: 52 }}><ZChip /></div>
  </>
);

/** WeChat Channels 3:4 / 4:3 cover (also the Xiaohongshu cover): the kitten half numbers, hook, series line. No answer, no link. */
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const hook = (size: number, lines: boolean) => (
    <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.08, textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
      {lines ? <><div>这只猫</div><div>全是</div><div><Glow>数字</Glow></div></> : <>这只猫全是<Glow>数字</Glow></>}
    </div>
  );
  const line = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 800, color: '#c9d2ff' }}>AI里的数学 · 第1期</div>;
  if (!wide) {
    return (
      <AIPanel>
        <div style={{ position: 'absolute', left: 100, top: 90 }}><HalfCat S={880} /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center' }}>{hook(136, false)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1240, display: 'flex', justifyContent: 'center' }}>{line(52)}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel>
      <div style={{ position: 'absolute', left: 70, top: 160 }}><HalfCat S={760} /></div>
      <div style={{ position: 'absolute', left: 880, top: 0, bottom: 0, width: 520, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 50 }}>
        {hook(150, true)}
        {line(44)}
      </div>
    </AIPanel>
  );
};

export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'b'; // b = poster.jpg (packaging.md)
  return v === 'b' ? <ThumbB /> : v === 'c' ? <ThumbC /> : <ThumbA />;
};

// =====================================================================================================================
// The episode. Two worlds: the AI's view (numbers, glowing) on the dark AIPanel / a dark card; teaching cards on light.
// =====================================================================================================================
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const T = String.raw;
void T;
const SMILEY = ['00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100'];
const HEART = ['00000000', '01100110', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'];
const G12 = grid(12);
const G12H = G12.gray.map((r) => r.map((v) => v >> 1)); // every value halved, rounded down
const RED = '#ff5a5a', GREEN = '#3dff7a', BLUE = '#4d7dff';
const PINK = '#ff6b9d';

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

const HeartSvg: React.FC<{ size: number; color?: string }> = ({ size, color = PINK }) => (
  <svg width={size} height={size * 0.92} viewBox="0 0 100 92" style={{ filter: `drop-shadow(0 0 10px ${color}99)` }}>
    <path d="M50 88 C10 56 2 36 2 24 C2 10 13 2 26 2 C37 2 46 8 50 18 C54 8 63 2 74 2 C87 2 98 10 98 24 C98 36 90 56 50 88 Z" fill={color} />
  </svg>
);
const CheckSvg: React.FC<{ size: number; color?: string }> = ({ size, color = AI.glow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 8px ${color})` }}>
    <circle cx={50} cy={50} r={44} fill="none" stroke={color} strokeWidth={9} />
    <path d="M28 52 L44 68 L74 32" stroke={color} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- toy grids (0/1) ----------
type Cell = { text: string | null; lit: number };
const mixc = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
const ToyGrid: React.FC<{ cell: number; cellFn: (r: number, c: number) => Cell; rowHi?: number }> = ({ cell, cellFn, rowHi }) => {
  const gap = 4;
  const n = 8;
  return (
    <div style={{ width: n * cell + (n - 1) * gap, height: n * cell + (n - 1) * gap, display: 'grid', gridTemplateColumns: `repeat(${n}, ${cell}px)`, gridAutoRows: `${cell}px`, gap, fontFamily: NUNITO }}>
      {range(n * n).map((i) => {
        const r = Math.floor(i / n), c = i % n;
        const { text, lit } = cellFn(r, c);
        const hi = rowHi === r ? 0.35 : 0;
        return (
          <div key={i} style={{ borderRadius: cell * 0.14, background: mixc([6, 9, 24], [255, 255, 255], lit), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: cell * 0.62, fontWeight: 900,
            boxShadow: lit > 0.3 ? `0 0 ${cell * 0.45 * lit}px rgba(125,249,198,${0.9 * lit})` : hi ? `inset 0 0 0 4px rgba(255,194,71,${hi * 2})` : 'inset 0 0 0 2px rgba(140,160,255,0.22)',
            color: lit > 0.5 ? AI.bg0 : text === '1' ? AI.glow : 'rgba(170,185,255,0.8)', textShadow: lit <= 0.5 && text === '1' ? `0 0 14px ${AI.glow}` : undefined }}>{text}</div>
        );
      })}
    </div>
  );
};
const toyW = (cell: number) => 8 * cell + 7 * 4;

// ---------- photo + number grids ----------
const Pic: React.FC<{ size: number; x: number; y: number; style?: React.CSSProperties; src?: string }> = ({ size, x, y, style, src = CAT }) => (
  <Img src={src} style={{ position: 'absolute', left: x, top: y, width: size, height: size, objectFit: 'cover', borderRadius: size * 0.05, boxShadow: '0 16px 50px rgba(0,0,0,0.45)', ...style }} />
);

const GrayGrid: React.FC<{ size: number; vals: number[][]; font?: number; flash?: (r: number, c: number) => number; dim?: (r: number, c: number) => number }> = ({ size, vals, font, flash, dim }) => {
  const n = vals.length, cs = size / n;
  return (
    <div style={{ width: size, height: size, display: 'grid', gridTemplateColumns: `repeat(${n}, ${cs}px)`, gridAutoRows: `${cs}px`, borderRadius: 18, overflow: 'hidden', boxShadow: '0 0 40px rgba(125,249,198,0.3)', fontFamily: NUNITO }}>
      {vals.flatMap((row, r) => row.map((v, c) => (
        <div key={`${r}-${c}`} style={{ position: 'relative', background: `rgb(${v},${v},${v})`, outline: '1px solid rgba(120,140,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font ?? cs * 0.5, fontWeight: 900, letterSpacing: -1.5, color: v > 110 ? '#0b1030' : '#fff' }}>
          {flash && flash(r, c) > 0 && <div style={{ position: 'absolute', inset: 0, background: AI.amber, opacity: flash(r, c) * 0.85 }} />}
          {dim && dim(r, c) > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(11,16,48,${0.93 * dim(r, c)})` }} />}
          <span style={{ position: 'relative', opacity: dim ? 1 - 0.8 * dim(r, c) : 1 }}>{v}</span>
        </div>
      )))}
    </div>
  );
};
const cbox = (gx: number, gy: number, cs: number, r: number, c: number, nr = 1, nc = 1) => ({ x: gx + c * cs, y: gy + r * cs, w: nc * cs, h: nr * cs });

// =============== scenes ===============
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 720, X = 600, Y = 135;
  const sweepAt = at(scene, 1, 0.5);
  const p = interpolate(f, [sweepAt, sweepAt + 16, sweepAt + 37, sweepAt + 53], [0, 0.5, 0.5, 1], clamp); // holds at the middle: half photo, half numbers
  const tint = 1 - 0.65 * ease(f, sweepAt + 56, 28);
  const push = 1 + 0.05 * ease(f, 0, scene.frames);
  return (
    <Dark scene={scene} inn={false}>
      <Label x={960} y={60} start={sweepAt + 14} size={56} color={AI.glow} glow>亮度</Label>
      <div style={{ position: 'absolute', left: X, top: Y, width: S, height: S, transform: `scale(${push})`, transformOrigin: '50% 50%' }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 36, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }}>
          <Img src={CAT} style={{ position: 'absolute', width: S, height: S, objectFit: 'cover' }} />
          {/* sweeps right -> left, so the middle hold = photo left, numbers right, as on the thumbnail */}
          <div style={{ position: 'absolute', left: S * (1 - p), top: 0, width: S * p, height: S, overflow: 'hidden', background: AI.bg0 }}>
            <div style={{ position: 'absolute', left: -S * (1 - p) }}><NumberGrid {...grid(16)} size={S} glow={false} tint={tint} mosaic font={22} /></div>
          </div>
        </div>
        {p > 0 && p < 1 && <div style={{ position: 'absolute', left: S * (1 - p) - 4, top: -20, width: 8, height: S + 40, background: AI.glow, boxShadow: `0 0 30px 8px ${AI.glow}`, borderRadius: 4 }} />}
      </div>
    </Dark>
  );
};

const IconRow: React.FC<{ x: number; y: number; start: number; flip: boolean; size: number }> = ({ x, y, start, flip, size }) => {
  const f = useCurrentFrame();
  const pic = <Img src={CAT} style={{ width: size, height: size, borderRadius: size * 0.06, objectFit: 'cover', boxShadow: '0 8px 24px rgba(30,40,80,0.2)' }} />;
  const num = <div style={{ borderRadius: size * 0.06, overflow: 'hidden', boxShadow: '0 8px 24px rgba(30,40,80,0.3)', border: `4px solid ${AI.bg0}` }}><NumberGrid {...grid(8)} size={size - 8} font={16} glow={false} tint={1} mosaic /></div>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 36, ...fadeUp(f, start) }}>
      {flip ? num : pic}
      <svg width={120} height={72} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={C.primary} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {flip ? pic : num}
    </div>
  );
};
const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, at(scene, 1), 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 230, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      <IconRow x={170} y={430} start={at(scene, 1, 0.05)} flip={false} size={300} />
      <IconRow x={1010} y={430} start={at(scene, 1, 0.5)} flip size={300} />
      <Label x={560} y={770} start={at(scene, 1, 0.25)} size={56} color={C.ink}>图片 → 数字</Label>
      <Label x={1400} y={770} start={at(scene, 1, 0.7)} size={56} color={C.ink}>数字 → 图片</Label>
    </>
  );
};

const Pixels: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const B = 640, BX = 640, BY = 170;
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const zin = ease(f, 6, 40);
  const zout = ease(f, L2, 20);
  const zoom = (1 + 1.2 * zin) - 1.2 * zout * (1);
  const o24 = ease(f, 40, 18) * (1 - ease(f, 78, 18));
  const o12 = ease(f, 78, 18);
  const OX = 0.375 * B, OY = (6.5 / 12) * B; // the middle of cell (6,4): it stays put while zooming
  const cs = B / 12;
  const sq = (n: 24 | 12, o: number) => <div style={{ position: 'absolute', inset: 0, opacity: o }}><NumberGrid {...grid(n)} size={B} font={0} glow={false} tint={1} mosaic /></div>;
  const ringS = cs * (1 + 1.2 * zin);
  const rcx = BX + OX, rcy = BY + OY;
  const rowY = BY + 6 * cs, colX = BX + 4 * cs;
  return (
    <Dark scene={scene} out={false}>
      <div style={{ position: 'absolute', left: BX, top: BY, width: B, height: B, borderRadius: 28, overflow: 'hidden', boxShadow: '0 16px 50px rgba(0,0,0,0.5)' }}>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${OX}px ${OY}px` }}>
          <Img src={CAT} style={{ position: 'absolute', width: B, height: B, objectFit: 'cover', opacity: 1 - ease(f, 40, 18) }} />
          {sq(24, o24)}
          {sq(12, o12)}
        </div>
        <Win from={L2 + 10}>
          <div style={{ position: 'absolute', left: 0, top: 6 * cs, width: B, height: cs, background: 'rgba(255,194,71,0.28)' }} />
          <div style={{ position: 'absolute', left: 4 * cs, top: 0, width: cs, height: B, background: 'rgba(125,249,198,0.28)' }} />
        </Win>
      </div>
      <Ring x={rcx - ringS / 2} y={rcy - ringS / 2} w={ringS} h={ringS} start={L1 + 14} end={L2} color={AI.amber} radius={10} />
      <Label x={330} y={rcy - 60} start={L1 + 18} end={L2} size={88} color={AI.amber} glow>1个像素</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
        {f >= L1 + 24 && f < L2 && <path d={`M520 ${rcy} H${rcx - ringS / 2 - 14}`} stroke={AI.amber} strokeWidth={6} strokeLinecap="round" opacity={ease(f, L1 + 24, 8) * (1 - ease(f, L2 - 7, 7))} />}
        {f >= L2 + 14 && (
          <g opacity={ease(f, L2 + 14, 10)} stroke={AI.amber} strokeWidth={6} fill="none" strokeLinecap="round">
            <path d={`M${BX + B + 16} ${rowY + 4} H${BX + B + 30} V${rowY + cs - 4} H${BX + B + 16}`} />
          </g>
        )}
        {f >= L2 + 34 && (
          <g opacity={ease(f, L2 + 34, 10)} stroke={AI.glow} strokeWidth={6} fill="none" strokeLinecap="round">
            <path d={`M${colX + 4} ${BY - 16} V${BY - 30} H${colX + cs - 4} V${BY - 16}`} />
          </g>
        )}
      </svg>
      <Label x={BX + B + 58} y={rowY - 4} start={L2 + 16} size={64} color={AI.amber} center={false} glow>行</Label>
      <Label x={colX + cs / 2} y={BY - 112} start={L2 + 36} size={64} color={AI.glow} glow>列</Label>
    </Dark>
  );
};

const Smiley: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cell = 78, GX = 150, GY = 150;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const cellFn = (r: number, c: number): Cell => {
    const one = SMILEY[r][c] === '1';
    let text: string | null = null;
    if (f >= L1 + (r + c) * 2) text = '0';
    if (one && f >= L2 + 14 + r * 9 + c) text = '1';
    const delay = L3 + 14 + r * 4 + Math.abs(c - 3.5) * 2;
    let lit = one ? ease(f, delay, 10) : 0;
    lit *= 1 - ease(f, L4, 16);
    return { text, lit };
  };
  const sweep = Math.min(7, Math.max(-1, Math.floor((f - L5) / 7)));
  return (
    <Dark scene={scene} inn={false}>
      <div style={{ position: 'absolute', left: GX, top: GY, ...fadeUp(f, 4) }}>
        <ToyGrid cell={cell} cellFn={cellFn} rowHi={f >= L5 && f < L5 + 62 ? sweep : undefined} />
      </div>
      <Label x={1000} y={170} start={6} size={150} center={false} glow>8 × 8</Label>
      <Label x={1000 + 440} y={170} start={at(scene, 5, 0.5)} size={150} center={false} color={AI.amber} glow>= 64</Label>
      <Pill x={1000} y={400} start={L1 + 50} color={AI.glow} soft size={60}><span style={{ width: 40, height: 40, background: '#05070f', border: '3px solid #8fa0ff', borderRadius: 8, display: 'inline-block' }} />0 = 关 = 黑</Pill>
      <Pill x={1000} y={540} start={L2 + 8} color={AI.glow} soft size={60}><span style={{ width: 40, height: 40, background: '#fff', borderRadius: 8, boxShadow: `0 0 14px ${AI.glow}`, display: 'inline-block' }} />1 = 开 = 白</Pill>
      <Label x={1000} y={700} start={at(scene, 5, 0.55)} size={56} center={false} color="#c9d2ff" weight={800}>网格里的数</Label>
      <Chime start={at(scene, 3, 0.85)} />
    </Dark>
  );
};

const HeartCard: React.FC<{ scene: Scene; litFrom?: number }> = ({ scene, litFrom }) => {
  const f = useCurrentFrame();
  const cell = 74, w = toyW(cell);
  return (
    <DarkCard x={150} y={140} w={w + 56} h={w + 56}>
      <div style={{ position: 'absolute', left: 28, top: 28 }}>
        <ToyGrid cell={cell} cellFn={(r, c) => ({ text: HEART[r][c], lit: litFrom !== undefined && HEART[r][c] === '1' ? ease(f, litFrom + r * 8, 8) : 0 })} />
      </div>
    </DarkCard>
  );
  void scene;
};
const Try1: SceneComponent = ({ scene }) => (
  <>
    <HeartCard scene={scene} />
    <Label x={1380} y={140} start={4} size={72} color={C.ink}>藏着什么图案？</Label>
    <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} label={<>暂停，试一试<span style={{ color: C.primary }}>！</span></>} />
  </>
);
const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const end = L1 + scene.lines[1].frames - 10;
  const pop1 = pop(f, L1 + 6);
  const ico = (k: number, children: React.ReactNode, lab: string) => (
    <div style={{ position: 'absolute', left: 1000 + k * 280, top: 520, width: 200, textAlign: 'center', ...fadeUp(f, L2 + 8 + k * 24) }}>
      <div style={{ width: 200, height: 200, borderRadius: 28, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: AI.bg0, boxShadow: '0 8px 24px rgba(30,40,80,0.3)' }}>{children}</div>
      <div style={{ fontSize: 52, fontWeight: 900, marginTop: 14, color: C.ink }}>{lab}</div>
    </div>
  );
  return (
    <>
      <HeartCard scene={scene} litFrom={0} />
      <Win from={L1 + 4} to={L2}>
        <div style={{ position: 'absolute', left: 1380, top: 200, transform: `translateX(-50%) scale(${pop1})` }}><HeartSvg size={300} /></div>
      </Win>
      <Win from={L2}>
        <div style={{ position: 'absolute', left: 1380, top: 170, transform: 'translateX(-50%)' }}><HeartSvg size={150} /></div>
      </Win>
      {ico(0, <div style={{ fontSize: 36, fontWeight: 900, color: AI.glow, lineHeight: 1.1, textAlign: 'center' }}>0110<br />1111</div>, '数字')}
      {ico(1, <svg width={150} height={120} viewBox="0 0 150 120"><rect x={10} y={8} width={130} height={86} rx={12} fill="#0b1030" stroke="#8fa0ff" strokeWidth={8} /><rect x={55} y={100} width={40} height={10} fill="#8fa0ff" /></svg>, '屏幕')}
      {ico(2, <HeartSvg size={110} />, '图片')}
      <Win from={L2 + 20}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[0, 1].map((k) => <path key={k} d={`M${1214 + k * 280} 620 h44 m-16 -16 l18 16 l-18 16`} stroke={C.primary} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
        </svg>
      </Win>
      <Chime start={end} />
    </>
  );
};

const SWITCH = SMILEY[2]; // the smiley's third row, as eight on/off switches
const Gray: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const BX = 260, BW = 1400, BY = 400;
  const px = (v: number) => BX + (v / 255) * BW;
  const ticks = [0, 64, 128, 192, 255];
  return (
    <>
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', left: 300, top: 220, ...fadeUp(f, 6) }}>
          <div style={{ borderRadius: 28, overflow: 'hidden', padding: 14, background: AI.bg0, boxShadow: '0 8px 24px rgba(30,40,80,0.3)' }}><ToyGrid cell={42} cellFn={(r, c) => ({ text: null, lit: SMILEY[r][c] === '1' ? 1 : 0 })} /></div>
        </div>
        <div style={{ position: 'absolute', left: 1240, top: 220, ...fadeUp(f, 14) }}>
          <Pic size={380} x={0} y={0} style={{ position: 'relative', filter: 'grayscale(1)' }} />
        </div>
        <Label x={500} y={650} start={18} size={64} color={C.ink}>0或1</Label>
        <Label x={1430} y={640} start={26} size={64} color={C.ink}>多得多！</Label>
      </Win>
      <Win from={L1 - 2} to={L4}>
        <div style={{ position: 'absolute', left: BX, top: BY, width: BW * ease(f, L1, 22), height: 120, borderRadius: 30, overflow: 'hidden', boxShadow: '0 8px 24px rgba(30,40,80,0.25)' }}>
          <div style={{ width: BW, height: 120, background: 'linear-gradient(90deg, #000, #fff)' }} />
        </div>
        {ticks.map((v, i) => (
          <Fragment key={v}>
            <div style={{ position: 'absolute', left: px(v) - 3, top: BY + 128, width: 6, height: 26, background: C.ink, opacity: ease(f, L1 + 18 + i * 22, 8) }} />
            <Label x={px(v)} y={BY + 156} start={L1 + 18 + i * 22} size={60} color={C.ink}>{v}</Label>
          </Fragment>
        ))}
        <Label x={px(0) + 70} y={BY - 100} start={L2 + 30} size={64} color="#111">黑</Label>
        <Label x={px(255) - 70} y={BY - 100} start={L2 + 90} size={64} color={C.muted}>白</Label>
        <Label x={px(128)} y={BY - 100} start={L2 + 135} size={64} color="#7a7f8d">灰</Label>
        <Label x={960} y={650} start={L3 + 8} end={L4} size={84} color={C.ink}>0 … 255 → <span style={{ color: C.primary }}>256种灰色</span></Label>
      </Win>
      <Win from={L4 - 2}>
        {range(8).map((i) => {
          const st = L4 + 40 + i * 14;
          const on = SWITCH[i] === '1';
          return (
            <div key={i} style={{ position: 'absolute', left: 260 + i * 170, top: 200, width: 140, textAlign: 'center', opacity: ease(f, st, 8), transform: `scale(${pop(f, st)})` }}>
              <div style={{ width: 140, height: 72, borderRadius: 36, background: on ? C.primary : '#c9cfdc', position: 'relative', boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>
                <div style={{ position: 'absolute', top: 8, left: on ? 76 : 8, width: 56, height: 56, borderRadius: 28, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }} />
              </div>
              <div style={{ fontSize: 64, fontWeight: 900, color: on ? C.primary : C.muted, marginTop: 10 }}>{SWITCH[i]}</div>
            </div>
          );
        })}
      </Win>
      <Win from={L4 + 40} to={L5}>
        {range(8).map((i) => (
          <Label key={i} x={960} y={470} start={L4 + 40 + i * 14} end={L4 + 40 + (i + 1) * 14 + (i === 7 ? 999 : 2)} size={150} color={C.violet}>{2 ** (i + 1)}</Label>
        ))}
        <Label x={960} y={650} start={L4 + 44} size={64} color={C.ink}>种图案</Label>
      </Win>
      <Win from={L5 - 2}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 500, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontSize: 90, fontWeight: 900, color: C.ink }}>
          {range(8).map((i) => (
            <Fragment key={i}>
              {i > 0 && <span style={{ opacity: ease(f, L5 + 20 + i * 12, 6), color: C.muted }}>×</span>}
              <span style={{ display: 'inline-block', color: C.violet, transform: `scale(${pop(f, L5 + 20 + i * 12)})`, opacity: ease(f, L5 + 20 + i * 12, 6) }}>2</span>
            </Fragment>
          ))}
          <span style={{ opacity: ease(f, L5 + 20 + 8 * 12, 8) }}>= 256</span>
        </div>
      </Win>
    </>
  );
};

const KittenGray: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 696, GX = 130, GY = 135, cs = S / 12;
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const top = cbox(GX, GY, cs, 0, 0, 1, 12), left = cbox(GX, GY, cs, 0, 0, 12, 1), right = cbox(GX, GY, cs, 0, 11, 12, 1);
  const mx = cbox(GX, GY, cs, 5, 9);
  const e1 = cbox(GX, GY, cs, 6, 4), e2 = cbox(GX, GY, cs, 6, 7);
  const border = (r: number, c: number) => r === 0 || c === 0 || c === 11;
  const phases: [number, (r: number, c: number) => boolean][] = [[0, () => true], [L1, border], [L2, (r, c) => r === 5 && c === 9], [L3, (r, c) => r === 6 && (c === 4 || c === 7)], [L5, () => true]];
  const dim = (r: number, c: number) => {
    let k = 0;
    phases.forEach(([st, fn], i) => { const e = i === 0 ? 1 : ease(f, st, 12); k = k * (1 - e) + (fn(r, c) ? 0 : 1) * e; });
    return k;
  };
  const photoO = 0.5 * ease(f, L4 + 4, 8) * (1 - ease(f, L5 - 4, 12));
  return (
    <Dark scene={scene}>
      <div style={{ position: 'absolute', left: GX, top: GY, ...fadeUp(f, 4) }}><GrayGrid size={S} vals={G12.gray} font={28} dim={dim} /></div>
      <Img src={CAT} style={{ position: 'absolute', left: GX, top: GY, width: S, height: S, objectFit: 'cover', borderRadius: 18, opacity: photoO }} />
      {[top, left, right].map((b, i) => <Ring key={i} x={b.x} y={b.y} w={b.w} h={b.h} start={L1 + 10 + i * 10} end={L2} color={AI.glow} radius={10} />)}
      <Ring x={mx.x} y={mx.y} w={mx.w} h={mx.h} start={L2 + 20} end={L3} color={AI.amber} radius={10} />
      <Ring x={e1.x} y={e1.y} w={e1.w} h={e1.h} start={L3 + 36} end={L5} color="#ff7a7a" radius={10} />
      <Ring x={e2.x} y={e2.y} w={e2.w} h={e2.h} start={L3 + 60} end={L5} color="#ff7a7a" radius={10} />
      <Win from={L1 + 10} to={L5 - 4}>
        <Label x={1380} y={160} start={L1 + 10} size={120} color={AI.glow} glow>12–25</Label>
        <Label x={1380} y={290} start={L1 + 24} size={56} color="#c9d2ff" weight={800}>暗背景</Label>
        <Label x={1380} y={400} start={L2 + 22} size={120} color={AI.amber} glow>196</Label>
        <Label x={1380} y={530} start={L2 + 34} size={56} color="#c9d2ff" weight={800}>亮的毛</Label>
        <Label x={1380} y={640} start={L3 + 40} size={104} color="#ff7a7a" glow>98 · 106</Label>
        <Label x={1380} y={760} start={L3 + 64} size={56} color="#c9d2ff" weight={800}>眼睛</Label>
      </Win>
      <Win from={L5}>
        <Label x={1380} y={250} start={L5 + 4} size={90} color="#7a8bff" glow>暗 → 小</Label>
        <Label x={1380} y={430} start={at(scene, 5, 0.5)} size={90} color="#fff" glow>亮 → 大</Label>
      </Win>
    </Dark>
  );
};

const ColorBar: React.FC<{ y: number; color: string; letter: string; v: number; start: number; fillAt?: number; ends?: number }> = ({ y, color, letter, v, start, fillAt, ends }) => {
  const f = useCurrentFrame();
  const W = 640, X = 830;
  const p = fillAt === undefined ? 0 : ease(f, fillAt, 24);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10), transform: `translateX(${(1 - ease(f, start, 12)) * 30}px)` }}>
      <div style={{ position: 'absolute', left: X - 100, top: y - 6, width: 80, height: 80, borderRadius: 40, background: color, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: X, top: y, width: W, height: 68, borderRadius: 34, background: '#e3e6ee', overflow: 'hidden' }}>
        <div style={{ width: W * (v / 255) * p, height: '100%', background: color }} />
      </div>
      {ends !== undefined && (
        <>
          <div style={{ position: 'absolute', left: X - 4, top: y + 76, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, ends, 8) }}>0</div>
          <div style={{ position: 'absolute', left: X + W - 90, top: y + 76, width: 100, textAlign: 'right', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, ends, 8) }}>255</div>
        </>
      )}
      {fillAt !== undefined && <div style={{ position: 'absolute', left: X + W + 30, top: y - 6, fontSize: 80, fontWeight: 900, color, opacity: ease(f, fillAt + 10, 8) }}>{v}</div>}
    </div>
  );
};

const Lights: React.FC<{ cx: number; cy: number; r: number; s: [number, number, number]; labels?: boolean }> = ({ cx, cy, r, s, labels }) => {
  const d = r * 0.58;
  const pos: [number, number][] = [[cx - d, cy - d * 0.7], [cx + d, cy - d * 0.7], [cx, cy + d * 0.95]];
  const cols = [[255, 0, 0], [0, 255, 0], [0, 0, 255]];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, isolation: 'isolate' }}>
      {pos.map(([x, y], i) => (
        <div key={i} style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, mixBlendMode: 'screen', background: `rgb(${cols[i].map((v) => Math.round(v * s[i])).join(',')})`, opacity: s[i] > 0 ? 1 : 0 }} />
      ))}
      {labels && pos.map(([x, y], i) => s[i] > 0 && (
        <div key={i} style={{ position: 'absolute', left: x - 30 + (i === 0 ? -r * 0.55 : i === 1 ? r * 0.55 : 0), top: y - 34 + (i === 2 ? r * 0.5 : -r * 0.35), width: 60, textAlign: 'center', fontSize: 52, fontWeight: 900, color: '#fff', mixBlendMode: 'normal' }}>{'RGB'[i]}</div>
      ))}
    </div>
  );
};

const Color: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const MX = 120, MY = 200, MS = 520, cs = MS / 12;
  const fur = cbox(MX, MY, cs, 4, 7);
  const barsEnd = L4 + 6;
  const strengths: [number, number, number] = f < L5 ? [219 / 255, 147 / 255, 77 / 255] : f < L6 ? [1, 1, 0] : [1, 1, 1];
  return (
    <>
      <div style={{ position: 'absolute', left: MX, top: MY, ...fadeUp(f, 4) }}>
        <div style={{ borderRadius: 24, overflow: 'hidden', boxShadow: '0 8px 24px rgba(30,40,80,0.3)' }}><NumberGrid {...G12} size={MS} font={0} glow={false} tint={1} mosaic /></div>
      </div>
      <Label x={MX + MS / 2} y={MY + MS + 24} start={at(scene, 0, 0.5)} end={L3} size={72} color={C.ink}>橙色？</Label>
      <Win from={at(scene, 0, 0.3)} to={L1}>
        <div style={{ position: 'absolute', left: 1000, top: 250, width: 360, height: 360, borderRadius: 48, background: 'rgb(219,147,77)', boxShadow: '0 8px 24px rgba(30,40,80,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 220, fontWeight: 900, color: '#fff' }}>?</div>
      </Win>
      <Ring x={fur.x} y={fur.y} w={fur.w} h={fur.h} start={L3 + 10} color="#fff" radius={6} width={5} />
      <Ring x={fur.x} y={fur.y} w={fur.w} h={fur.h} start={L3 + 10} color={C.ink} radius={6} width={2} />
      <Label x={MX + MS / 2} y={MY + MS + 24} start={L3 + 20} end={L6} size={60} color={C.ink}>毛上的一个像素</Label>
      <Win from={L1} to={barsEnd}>
        <ColorBar y={250} color="#ef4343" letter="R" v={219} start={L1 + 14} fillAt={L3 + 24} ends={L2 + 30} />
        <ColorBar y={420} color="#21c45d" letter="G" v={147} start={L1 + 34} fillAt={L3 + 70} ends={L2 + 30} />
        <ColorBar y={590} color="#3c83f6" letter="B" v={77} start={L1 + 54} fillAt={L3 + 120} ends={L2 + 30} />
      </Win>
      <DarkCard x={900} y={170} w={660} h={600} start={L4 + 4} />
      <Win from={L4 + 4}><Lights cx={1230} cy={460} r={150} s={strengths} /></Win>
      <Win from={at(scene, 4, 0.55)} to={L5}>
        <div style={{ position: 'absolute', left: 1610, top: 360, width: 240, height: 240, borderRadius: 36, background: 'rgb(219,147,77)', boxShadow: '0 8px 24px rgba(30,40,80,0.3)' }} />
        <Label x={1730} y={620} start={at(scene, 4, 0.6)} size={60} color={C.ink}>橙色</Label>
      </Win>
      <Label x={1230} y={96} start={L4 + 8} end={L5} size={60} color={C.ink}>光混合在一起</Label>
      <Label x={1230} y={96} start={L5 + 20} end={L6} size={60} color={C.ink}>红 + 绿 = <span style={{ color: '#e0a800' }}>黄</span></Label>
      <Label x={1230} y={96} start={L6 + 10} size={60} color={C.ink}>红 + 绿 + 蓝 = <span style={{ color: C.violet }}>白</span></Label>
      <Label x={MX + MS / 2} y={MY + MS + 24} start={at(scene, 6, 0.5)} size={68} color={C.primary}>光，不是颜料</Label>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const S = 520, X = 700, Y = 250;
  const br = (horizontal: boolean) => horizontal
    ? <path d={`M${X} ${Y - 30} V${Y - 46} H${X + S} V${Y - 30}`} />
    : <path d={`M${X + S + 30} ${Y} H${X + S + 46} V${Y + S} H${X + S + 30}`} />;
  return (
    <>
      <Pic size={S} x={X} y={Y} style={{ opacity: ease(f, 2, 12) }} />
      <Label x={X + S / 2} y={Y + S + 20} start={at(scene, 0, 0.5)} end={L1} size={64} color={C.ink}>有多少个数？</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} fill="none" stroke={C.primary} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
        <g opacity={ease(f, L1 + 36, 10)}>{br(true)}</g>
        <g opacity={ease(f, L1 + 110, 10)}>{br(false)}</g>
      </svg>
      <Label x={X + S / 2} y={Y - 120} start={L1 + 36} size={72} color={C.primary}>2048像素</Label>
      <Label x={X + S + 76} y={Y + S / 2 - 40} start={L1 + 110} size={72} color={C.primary} center={false}>2048像素</Label>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={140} y={170} start={4} size={80} color={C.ink} center={false}>大约有多少个像素？</Label>
      <Label x={140} y={330} start={at(scene, 0, 0.1)} size={140} color={C.violet} center={false}>2048 × 2048</Label>
      <Pill x={140} y={560} start={at(scene, 0, 0.55)} color={C.primary} size={64}>提示：先凑整</Pill>
      <Countdown scene={scene} seconds={5} x={1480} y={600} tick={TICK} label={<>暂停，试一试<span style={{ color: C.primary }}>！</span></>} />
    </>
  );
};

const CountAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const big = (t: string, color = C.ink) => <span style={{ color }}>{t}</span>;
  const zeros = range(6);
  const zStart = (i: number) => at(scene, 0, 0.62) + i * 9;
  return (
    <>
      <Win from={0} to={L3 - 6}>
        <Label x={460} y={150} start={at(scene, 0, 0.12)} size={84} color={C.ink}>2048 ≈ <span style={{ color: C.violet }}>2000</span></Label>
        <Label x={1330} y={150} start={at(scene, 0, 0.3)} size={84} color={C.ink}>2048 ≈ <span style={{ color: C.violet }}>2000</span></Label>
        <Label x={960} y={290} start={at(scene, 0, 0.4)} size={100} color={C.ink}>{big('2000 × 2000 =')}</Label>
        <Pill x={960} y={650} center start={at(scene, 0, 0.5)} end={L1} color={C.primary} size={64}>2 × 2 = 4</Pill>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', fontSize: 130, fontWeight: 900, opacity: ease(f, at(scene, 0, 0.55), 8) }}>
          <div style={{ color: C.primary, transform: `scale(${pop(f, at(scene, 0, 0.55))})` }}>4</div>
          {zeros.map((i) => (
            <Fragment key={i}>
              {(i === 0 || i === 3) && <span style={{ width: i === 0 ? 8 : 40, color: C.muted, fontSize: 130 }}>{i === 3 ? ',' : ''}</span>}
              <div style={{ position: 'relative', opacity: ease(f, zStart(i), 6), transform: `scale(${pop(f, zStart(i))})` }}>
                0
                <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontSize: 48, color: C.violet }}>{i + 1}</div>
              </div>
            </Fragment>
          ))}
        </div>
        <Label x={960} y={620} start={L1} size={110} color={C.primary}>约400万个像素</Label>
        <Label x={960} y={770} start={L2} size={64} color={C.muted} weight={800}>2048 × 2048 = 4,194,304</Label>
      </Win>
      <Win from={L3 - 2}>
        <Label x={960} y={190} start={L3} size={84} color={C.ink}>4,194,304个像素 × <span style={{ color: C.violet }}>3种颜色</span></Label>
        <Label x={960} y={340} start={L3 + 40} size={120} color={C.ink}>= 12,582,912</Label>
        <Label x={960} y={500} start={L3 + 90} size={100} color={C.primary}>超过1250万个数</Label>
      </Win>
      <div style={{ position: 'absolute', left: 960, top: 700, transform: `translateX(-50%) rotate(-5deg) scale(${pop(f, L4)})`, opacity: ease(f, L4, 6), border: `10px solid ${C.red}`, color: C.red, borderRadius: 24, padding: '8px 40px', fontSize: 90, fontWeight: 900, whiteSpace: 'nowrap' }}>只是一张照片！</div>
    </>
  );
};

const Stream: React.FC<{ x0: number; x1: number; y: number; start: number }> = ({ x0, x1, y, start }) => {
  const f = useCurrentFrame();
  const flat = grid(24).gray.flat();
  const len = x1 - x0;
  return (
    <>
      {range(16).map((i) => {
        const t = f * 7 + i * (len / 4);
        const lap = Math.floor(t / len);
        const x = x0 + (t % len);
        const v = flat[(i * 41 + lap * 13) % flat.length];
        const o = ease(f, start, 10) * Math.min(1, (x - x0) / 40) * Math.min(1, (x1 - x) / 60);
        return <div key={i} style={{ position: 'absolute', left: x, top: y + (i % 4) * 62 - 100, fontSize: 48, fontWeight: 900, color: AI.glow, textShadow: `0 0 12px ${AI.glow}`, opacity: o }}>{v}</div>;
      })}
    </>
  );
};

const AiScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const k = ease(f, at(scene, 0, 0.45), 40);
  const size = 720 + (280 - 720) * k;
  const cx = 960 + (290 - 960) * k, cy = 495 + (480 - 495) * k;
  const sx = cx - size / 2, sy = cy - size / 2;
  const BX = 1030, BY = 350, BS = 260;
  return (
    <Dark scene={scene} out={false}>
      <Pic size={size} x={sx} y={sy} />
      <Label x={290} y={650} start={at(scene, 0, 0.8)} size={64} color={AI.glow} glow>224 × 224</Label>
      <Label x={60} y={740} start={at(scene, 0, 0.85)} size={40} color="#aab4ff" weight={700} center={false}>ResNet（He 等，2015），用 224 × 224 的图片训练</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} fill="none" stroke={AI.amber} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
        <g opacity={ease(f, L1 + 10, 10) * (1 - ease(f, L3, 8))}>
          <path d="M150 316 V300 H430 V316" />
          <path d="M456 340 H472 V620 H456" />
        </g>
      </svg>
      <Label x={290} y={226} start={L1 + 12} end={L3} size={64} color={AI.amber} glow>224</Label>
      <Label x={496} y={452} start={L1 + 40} end={L3} size={64} color={AI.amber} glow center={false}>224</Label>
      <Label x={1120} y={140} start={L2 + 14} end={L3} size={96} color="#fff" glow>224 × 224 × 3 = <span style={{ color: AI.amber }}>150,528</span></Label>
      <Win from={L3}>
        <Stream x0={450} x1={BX} y={BY + 100} start={L3 + 4} />
        <div style={{ position: 'absolute', left: BX, top: BY, width: BS, height: BS, borderRadius: 40, background: 'rgba(125,249,198,0.12)', border: `6px solid ${AI.glow}`, boxShadow: `0 0 40px ${AI.glow}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: AI.glow, textShadow: `0 0 24px ${AI.glow}` }}>AI</div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><path d={`M${BX + BS + 30} ${BY + BS / 2} h120 m-30 -26 l30 26 l-30 26`} stroke={AI.glow} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, L3 + 80, 10)} /></svg>
        <div style={{ position: 'absolute', left: 1480, top: BY + 50, display: 'flex', alignItems: 'center', gap: 20, fontSize: 110, fontWeight: 900, color: '#fff', opacity: ease(f, L3 + 96, 10), transform: `scale(${pop(f, L3 + 96)})`, transformOrigin: '0 50%' }}>猫 <CheckSvg size={100} /></div>
      </Win>
      <Win from={L4}>
        <div style={{ position: 'absolute', left: BX + BS - 50, top: BY - 70, width: 110, height: 110, borderRadius: 55, background: AI.amber, color: AI.bg0, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(12deg) scale(${pop(f, L4 + 4)})`, boxShadow: `0 0 30px ${AI.amber}` }}>?</div>
        <Label x={BX + BS / 2 + 80} y={BY + BS + 30} start={L4 + 14} size={90} color={AI.amber} glow>怎么算？</Label>
      </Win>
    </Dark>
  );
};

// the edge where dark meets bright: threshold 60 on the original (60 >> 1 = 30 on the halved grid: same cells)
const edges = (vals: number[][], th: number) => {
  const n = vals.length, out: [number, number, number, number][] = [];
  const on = (r: number, c: number) => vals[r][c] >= th;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (c + 1 < n && on(r, c) !== on(r, c + 1)) out.push([c + 1, r, c + 1, r + 1]);
    if (r + 1 < n && on(r, c) !== on(r + 1, c)) out.push([c, r + 1, c + 1, r + 1]);
  }
  return out;
};
const Darker: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const S = 650, GY = 160, LX = 150, RX = 1120, cs = S / 12;
  const scan = interpolate(f, [L1 + 10, L1 + 56], [0, 1], clamp);
  const colDone = (c: number) => scan * 12 > c + 0.5;
  const rightVals = G12.gray.map((row) => row.map((v, c) => (colDone(c) ? v >> 1 : v)));
  const dim = 1 - 0.5 * scan;
  const flash = (r: number, c: number) => (f >= L4 + 6 && f < L4 + 44 ? Math.max(0, Math.sin(((f - L4 - 6 - c * 1.2 - r * 0.6) / 22) * Math.PI)) : 0);
  const eL = edges(G12.gray, 60), eR = edges(G12H, 30);
  const reveal = ease(f, L5 + 6, 40);
  const edgeSvg = (es: typeof eL, gx: number) => (
    <svg style={{ position: 'absolute', left: gx, top: GY, width: S, height: S, clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)` }} viewBox={`0 0 ${12 * cs} ${12 * cs}`}>
      {es.map(([a, b, c, d], i) => <line key={i} x1={a * cs} y1={b * cs} x2={c * cs} y2={d * cs} stroke={AI.amber} strokeWidth={6} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 4px ${AI.amber})` }} />)}
    </svg>
  );
  const c196 = cbox(0, 0, cs, 5, 9), eye = cbox(0, 0, cs, 6, 4);
  const mk = (gx: number, b: { x: number; y: number; w: number; h: number }, start: number, end: number, col: string) => <Ring x={gx + b.x} y={GY + b.y} w={b.w} h={b.h} start={start} end={end} color={col} radius={6} width={5} />;
  return (
    <Dark scene={scene} inn={false}>
      <Pic size={145} x={805} y={GY} />
      <Pic size={145} x={970} y={GY} style={{ filter: `brightness(${dim})` }} />
      <div style={{ position: 'absolute', left: LX, top: GY, ...fadeUp(f, 4) }}><GrayGrid size={S} vals={G12.gray} font={30} /></div>
      <div style={{ position: 'absolute', left: RX, top: GY, ...fadeUp(f, 8) }}><GrayGrid size={S} vals={rightVals} font={30} flash={flash} /></div>
      {scan > 0 && scan < 1 && <div style={{ position: 'absolute', left: RX + S * scan - 4, top: GY - 16, width: 8, height: S + 32, background: AI.glow, boxShadow: `0 0 26px 6px ${AI.glow}`, borderRadius: 4 }} />}
      <Label x={960} y={470} start={L1 + 4} size={80} color={AI.glow} glow>÷ 2</Label>
      <Win from={L2} to={L3}>
        {mk(LX, c196, L2 + 20, L3, AI.amber)}{mk(RX, c196, L2 + 36, L3, AI.amber)}
        <Label x={960} y={62} start={L2 + 20} size={60} color={AI.amber} glow>196 → 98</Label>
      </Win>
      <Win from={L3} to={L4}>
        {mk(LX, eye, L3 + 14, L4, '#ff7a7a')}{mk(RX, eye, L3 + 30, L4, '#ff7a7a')}
        <Label x={960} y={62} start={L3 + 14} size={60} color="#ff7a7a" glow>98 → 49</Label>
      </Win>
      <Label x={1120} y={66} start={L4 + 4} end={L5} size={50} color="#fff" glow>这个网格里的每个数都变了！</Label>
      <Win from={L5}>
        {edgeSvg(eL, LX)}{edgeSvg(eR, RX)}
        <Label x={960} y={62} start={L5 + 40} size={60} color={AI.amber} glow>同样的规律</Label>
      </Win>
    </Dark>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const chips: { t: string; color: string; start: number; w: number; gx: number; gy: number; rx: number }[] = [
    { t: '网格', color: C.primary, start: L1 + 4, w: 200, gx: 330, gy: 230, rx: 0 },
    { t: '乘法 8 × 8', color: C.violet, start: at(scene, 1, 0.55), w: 560, gx: 570, gy: 230, rx: 0 },
    { t: '估算 2000 × 2000', color: C.blue, start: L2 + 4, w: 700, gx: 330, gy: 400, rx: 0 },
    { t: '除以2 196 → 98', color: C.amber, start: at(scene, 2, 0.55), w: 560, gx: 1070, gy: 400, rx: 0 },
  ];
  const rowW = chips.reduce((a, c) => a + c.w * 0.72, 0) + 3 * 24;
  let acc = (1920 - rowW) / 2;
  const g = ease(f, L3, 24);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1620, height: 640, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      {chips.map((c, i) => {
        const w = c.w * 0.72;
        const rx = acc; acc += w + 24;
        const x = c.gx + (rx - c.gx) * g, y = c.gy + (330 - c.gy) * g;
        const sc = 1 - 0.28 * g;
        if (f < c.start) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: c.w, height: 120, borderRadius: 60, background: c.color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
            transform: `scale(${pop(f, c.start) * sc})`, transformOrigin: '0 50%', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{c.t}</div>
        );
      })}
      <div style={{ position: 'absolute', left: 230, top: 600, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, L3 + 14) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>五年级以上的数学</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const S = 640, g = grid('thumb16');
  const p = interpolate(f, [at(scene, 0, 0.3), at(scene, 0, 0.3) + 28], [0.5, 0.5], clamp);
  return (
    <Dark scene={scene} out={false}>
      <div style={{ position: 'absolute', left: 130, top: 150, width: S, height: S, borderRadius: 30, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.55)', ...fadeUp(f, 4) }}>
        <Img src={staticFile(`${SLUG}/cat-thumb.jpg`)} style={{ position: 'absolute', width: S, height: S, objectFit: 'cover' }} />
        <div style={{ position: 'absolute', left: S * p, top: 0, width: S * (1 - p), height: S, overflow: 'hidden', background: AI.bg0 }}>
          <div style={{ position: 'absolute', left: -S * p }}><NumberGrid {...g} size={S} glow={false} tint={1} mosaic font={(19 * S) / 680} /></div>
        </div>
        <div style={{ position: 'absolute', left: S * p - 3, top: 0, width: 6, height: S, background: AI.glow, boxShadow: `0 0 24px 6px ${AI.glow}` }} />
      </div>
      <div style={{ position: 'absolute', left: 860, top: 230, width: 940, fontSize: 92, fontWeight: 900, lineHeight: 1.12, ...fadeUp(f, 12) }}>
        对电脑来说，每张图片都是<Glow>一个数字网格。</Glow>
      </div>
      <Win from={L1 - 4}>
        <SignOff start={L1 + 4} text="继续探索吧！" tagline="AI里的数学" />
      </Win>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 722, display: 'flex', justifyContent: 'center', ...fadeUp(f, L1 + 40) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>下一期：文字 → 数字</div>
      </div>
    </Dark>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  pixels: Pixels,
  smiley: Smiley,
  try1: Try1,
  'try1-answer': Try1Answer,
  gray: Gray,
  'kitten-gray': KittenGray,
  color: Color,
  count: Count,
  try2: Try2,
  'count-answer': CountAnswer,
  ai: AiScene,
  darker: Darker,
  'math-used': MathUsed,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AI里的数学" font={ZH_FONT} /> : null;
