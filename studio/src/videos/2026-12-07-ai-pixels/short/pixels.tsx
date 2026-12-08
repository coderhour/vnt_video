// Math Inside AI short #1 "How many numbers in one photo?" (1080x1920), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-07-ai-pixels-zh/short/Short.tsx): text in T, scene timing from at(). Numbers = the episode's verify.py / grids.json
// (2048 x 2048 = 4,194,304 pixels, x 3 = 12,582,912; fur pixel grids['12'].rgb[4][7] = 219/147/77). Self-contained (own helpers).
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { AI, AIPanel, Glow, NumberGrid } from '../../../lib/AIView';
import grids from '../grids.json';

export type Lang = 'en' | 'zh';
const SLUG_EN = '2026-12-07-ai-pixels';
type G = { n: number; gray: number[][]; rgb: number[][][] };
const grid = (n: '12' | 'thumb16') => (grids as unknown as Record<string, G>)[n];
const G12 = grid('12');
const [FR, FG, FB] = G12.rgb[4][7]; // the fur pixel: 219 / 147 / 77
const DARK = { r: 0, c: 0, v: G12.gray[0][0] };
const BRIGHT = { r: 5, c: 9, v: G12.gray[5][9] };
const FUR = { r: 4, c: 7 };

const T = {
  en: {
    badge: 'Math Inside AI', head: <>1 photo = <span style={{ color: C.violet }}>?</span> numbers</>, px: '2048 px', guess: 'Comment your guess!', cap: ['≈ 2 thousand', '≈ 4 million', '≈ 12.5 million'],
    one: '1 pixel', dark: 'dark → small', bright: 'bright → big', readout: (n: string) => `≈ ${n} pixels`, ans: '≈ 12.5 million', trap: '≈ 4 million',
    bright_t: 'brightness', cover: ['This Cat', 'Is', 'NUMBERS'],
  },
  zh: {
    badge: 'AI里的数学', head: <>1张照片 = <span style={{ color: C.violet }}>?</span>个数</>, px: '2048', guess: '评论你的猜测！', cap: ['约2千', '约400万', '约1250万'],
    one: '1个像素', dark: '暗 → 小', bright: '亮 → 大', readout: (n: string) => `≈ ${n}个像素`, ans: '约1250万', trap: '约400万',
    bright_t: '亮度', cover: ['这只猫', '全是', '数字'],
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];
const useSlug = () => (useLang() === 'zh' ? `${SLUG_EN}-zh` : SLUG_EN);
const useCat = () => staticFile(`${useSlug()}/cat.jpg`);

const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');
const RED = '#ff5a5a', GREEN = '#3dff7a', BLUE = '#4d7dff';
const CHIP_COLORS = [C.blue, C.violet, C.green];

// ---------- shared pieces ----------
const SeriesChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);

const Headline: React.FC<{ y?: number }> = ({ y = 402 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y - 38, textAlign: 'center', fontSize: 80, fontWeight: 900, lineHeight: 1.1 }}>{useT().head}</div>
);

/** Width bracket above and height bracket left of a square photo at (x, y, s); `p` = draw progress 0..1, `o` opacity. */
const Brackets: React.FC<{ x: number; y: number; s: number; p: number; o?: number; size?: number; col?: string; bg?: string }> = ({ x, y, s, p, o = 1, size = 52, col = C.violet, bg = C.bg }) => {
  const t = useT();
  const bx = y - 34, by = x - 34;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: bx - 3, width: s * p, height: 6, background: col, borderRadius: 3 }} />
      <div style={{ position: 'absolute', left: x - 3, top: bx - 14, width: 6, height: 28, background: col }} />
      <div style={{ position: 'absolute', left: x + s * p - 3, top: bx - 14, width: 6, height: 28, background: col, opacity: p }} />
      <div style={{ position: 'absolute', left: by - 3, top: y, width: 6, height: s * p, background: col, borderRadius: 3 }} />
      <div style={{ position: 'absolute', left: by - 14, top: y - 3, width: 28, height: 6, background: col }} />
      <div style={{ position: 'absolute', left: by - 14, top: y + s * p - 3, width: 28, height: 6, background: col, opacity: p }} />
      <div style={{ position: 'absolute', left: x + s / 2, top: bx, transform: 'translate(-50%,-50%)', background: bg, padding: '0 16px', fontSize: size, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: ease(p, 0.5, 0.5) }}>{t.px}</div>
      <div style={{ position: 'absolute', left: by - 38, top: y + s / 2, transform: 'translate(-50%,-50%) rotate(-90deg)', background: bg, padding: '0 16px', fontSize: size, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: ease(p, 0.5, 0.5) }}>{t.px}</div>
    </div>
  );
};

const PhotoImg: React.FC<{ x: number; y: number; s: number; radius?: number }> = ({ x, y, s, radius = 36 }) => (
  <Img src={useCat()} style={{ position: 'absolute', left: x, top: y, width: s, height: s, objectFit: 'cover', borderRadius: radius, boxShadow: '0 16px 44px rgba(30,40,80,0.30)' }} />
);

// hook layout (frame 0 and the end scene)
const PH = { x: 185, y: 525, s: 710 };

// ---------- scenes ----------
const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 20);
  return (
    <>
      <SeriesChip />
      <Headline />
      <PushIn frames={30} origin="540px 865px">
        <PhotoImg x={PH.x} y={PH.y} s={PH.s} />
        <Brackets x={PH.x} y={PH.y} s={PH.s} p={p} />
      </PushIn>
      <Sfx at={0} src={SFX.click} volume={0.3} />
      <Sfx at={8} src={SFX.click} volume={0.3} />
    </>
  );
};

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const pops = [at(scene, 0, 0.1), at(scene, 0, 0.3), at(scene, 0, 0.55)];
  const bub = at(scene, 0, 0.75);
  const widths = [0.46, 0.72, 1];
  return (
    <>
      <SeriesChip />
      <PhotoImg x={350} y={450} s={380} radius={24} />
      <Brackets x={350} y={450} s={380} p={1} size={40} />
      {pops.map((st, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 850 + i * 125, width: 820 * widths[i], height: 110, boxSizing: 'border-box', background: C.card, border: `6px solid ${CHIP_COLORS[i]}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
          fontSize: 54, fontWeight: 900, color: CHIP_COLORS[i], boxShadow: '0 8px 24px rgba(30,40,80,0.10)', opacity: ease(f, st, 5), transformOrigin: '0 50%', scale: String(Math.max(0, pop(f, st)) * (f >= bub ? choicePulse(f - bub, i) : 1)) }}>{t.cap[i]}</div>
      ))}
      {pops.map((st, i) => <Sfx key={i} at={st} src={SFX.click} volume={0.3} />)}
      <Sequence from={bub} layout="none"><CommentBubble text={t.guess} choices={3} y={655} /></Sequence>
    </>
  );
};

// ---------- the dark panel (aha + reveal) ----------
const PX = 60, PY = 360, PW = 960, PHH = 940;
const MX = 90, MY = 380, MS = 900, CELL = MS / 12;
const cellC = (r: number, c: number): [number, number] => [MX + c * CELL + CELL / 2, MY + r * CELL + CELL / 2];

const Panel: React.FC<{ enter?: boolean; children: React.ReactNode }> = ({ enter = true, children }) => {
  const f = useCurrentFrame();
  const e = enter ? ease(f, 0, 12) : 1;
  return (
    <div style={{ position: 'absolute', left: PX, top: PY + (1 - e) * 60, width: PW, height: PHH, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)', opacity: e }}>
      <AbsoluteFill style={{ left: -PX, top: -PY, width: 1080, height: 1920, backgroundImage: `linear-gradient(${AI.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${AI.gridLine} 1px, transparent 1px)`, backgroundSize: '48px 48px' }} />
      <div style={{ position: 'absolute', left: -PX, top: -PY, width: 1080, height: 1920, fontFamily: NUNITO }}>{children}</div>
    </div>
  );
};

/** Camera: focus point (fx, fy) of the 1080x1920 canvas lands on (tx, ty) at scale s. */
const Cam: React.FC<{ s: number; fx: number; fy: number; tx?: number; ty?: number; children: React.ReactNode }> = ({ s, fx, fy, tx = 540, ty = 830, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${tx - fx * s}px, ${ty - fy * s}px) scale(${s})`, transformOrigin: '0 0' }}>{children}</div>
);

/** The 12x12 mosaic; `show` = share of it turned into numbers from the right edge (1 = all), `flash(r,c)` 0..1 colour overlay. */
const Mosaic: React.FC<{ show: number; tint: number; dim?: (r: number, c: number) => number; flash?: (r: number, c: number) => string | null }> = ({ show, tint, dim, flash }) => {
  const cat = useCat();
  return (
    <div style={{ position: 'absolute', left: MX, top: MY, width: MS, height: MS, borderRadius: 36, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }}>
      <Img src={cat} style={{ position: 'absolute', width: MS, height: MS, objectFit: 'cover' }} />
      <div style={{ position: 'absolute', left: MS * (1 - show), top: 0, width: MS * show, height: MS, overflow: 'hidden', background: AI.bg0 }}>
        <div style={{ position: 'absolute', left: -MS * (1 - show), top: 0, width: MS, height: MS, display: 'grid', gridTemplateColumns: `repeat(12, ${CELL}px)`, gridAutoRows: `${CELL}px`, fontFamily: NUNITO }}>
          {G12.gray.flatMap((row, r) => row.map((v, c) => {
            const [R, G, B] = G12.rgb[r][c];
            const d = dim ? dim(r, c) : 0;
            const fl = flash ? flash(r, c) : null;
            return (
              <div key={`${r}-${c}`} style={{ position: 'relative', background: `rgba(${R},${G},${B},${tint})`, outline: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 31, fontWeight: 800, letterSpacing: -1.2, color: v / 255 < 0.15 ? 'rgba(170,185,255,0.8)' : '#fff', textShadow: '0 1px 3px rgba(0,0,0,0.9), 0 0 6px rgba(0,0,0,0.6)' }}>
                <span style={{ position: 'relative' }}>{v}</span>
                {fl && <div style={{ position: 'absolute', inset: 0, background: fl }} />}
                {d > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(11,16,48,${0.9 * d})` }} />}
              </div>
            );
          }))}
        </div>
      </div>
    </div>
  );
};

const ScanBar: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => (
  <div style={{ position: 'absolute', left: x - 5, top: y, width: 10, height: h, background: AI.glow, boxShadow: `0 0 30px 8px ${AI.glow}`, borderRadius: 5 }} />
);

const Tag: React.FC<{ x: number; y: number; o: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, o, color = '#fff', size = 46, center = false, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, 0) scale(${0.85 + 0.15 * o})`, opacity: o, background: 'rgba(11,16,48,0.92)', border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>
);

const GhostPill: React.FC<{ o: number; strike?: boolean }> = ({ o, strike }) => (
  <div style={{ position: 'absolute', left: 90, top: 1222, opacity: o, background: 'rgba(255,255,255,0.14)', borderRadius: 999, padding: '4px 26px', fontSize: 44, fontWeight: 900, color: 'rgba(255,255,255,0.72)', whiteSpace: 'nowrap' }}>
    {useT().trap}
    {strike && <div style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 9, marginTop: -4, background: RED, borderRadius: 5, transform: 'rotate(-6deg)' }} />}
  </div>
);

const Ring: React.FC<{ r: number; c: number; start: number; end?: number; color?: string }> = ({ r, c, start, end = 1e9, color = AI.amber }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [cx, cy] = cellC(r, c);
  const p = pop(f, start);
  return <div style={{ position: 'absolute', left: cx - CELL / 2 - 4, top: cy - CELL / 2 - 4, width: CELL + 8, height: CELL + 8, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 14, boxShadow: `0 0 22px ${color}, inset 0 0 14px ${color}55`, transform: `scale(${1 + (1 - p) * 0.3 + 0.015 * Math.sin((f - start) / 5)})`, opacity: ease(f, start, 6) }} />;
};

const ColorBar: React.FC<{ y: number; color: string; letter: string; v: number; fillAt: number }> = ({ y, color, letter, v, fillAt }) => {
  const f = useCurrentFrame();
  const p = ease(f, fillAt, 18);
  const W = 520;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, fillAt - 8, 8), transform: `translateX(${(1 - ease(f, fillAt - 8, 10)) * 30}px)` }}>
      <div style={{ position: 'absolute', left: 90, top: y, width: 84, height: 84, borderRadius: 42, background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 194, top: y + 8, width: W, height: 68, borderRadius: 34, background: 'rgba(255,255,255,0.16)', overflow: 'hidden' }}>
        <div style={{ width: W * (v / 255) * p, height: '100%', background: color }} />
      </div>
      <div style={{ position: 'absolute', left: 194 + W + 24, top: y - 4, fontSize: 76, fontWeight: 900, color, opacity: ease(f, fillAt + 8, 8), textShadow: `0 0 18px ${color}88` }}>{v}</div>
    </div>
  );
};

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const [l0, l1, l2, l3] = [0, 1, 2, 3].map((i) => at(scene, i));
  const sweep = at(scene, 0, 0.35);
  const sweepD = 36;
  const show = ease(f, sweep, sweepD); // 0 -> 1, right to left
  const tint = 1 - 0.6 * ease(f, l1, 14);
  // camera: 1 -> 0.55 (line 2) -> 2.2 on the fur pixel (line 3)
  const z2 = ease(f, l2, 16);
  const z3 = ease(f, at(scene, 3, 0.1), 16);
  const [fcx, fcy] = cellC(FUR.r, FUR.c);
  const s = 1 + (0.55 - 1) * z2 + (2.2 - 0.55) * z3;
  const fx = 540 + (fcx - 540) * z3, fy = 830 + (fcy - 830) * z3;
  const ty = 830 - 130 * z3; // fur cell sits high in the panel, the bars take the lower part
  const cnt = ease(f, at(scene, 2, 0.12), Math.round(at(scene, 2, 0.7) - at(scene, 2, 0.12)));
  const ticks = range(6).map((k) => at(scene, 2, 0.12) + k * 6);
  const bars = [at(scene, 3, 0.62), at(scene, 3, 0.75), at(scene, 3, 0.88)];
  const dimFn = (r: number, c: number) => {
    const zoomDim = z3 * (r === FUR.r && c === FUR.c ? 0 : 1);
    const l1d = f >= l1 && f < l2 ? 0.0 : 0;
    return Math.max(zoomDim, l1d);
  };
  const sweepX = MX + MS * (1 - show);
  const bright = 1 - ease(f, l2 - 8, 8);
  return (
    <>
      <Panel>
        <Cam s={s} fx={fx} fy={fy} ty={ty}>
          <Mosaic show={show} tint={tint} dim={dimFn} />
          {show > 0 && show < 1 && <ScanBar x={sweepX} y={MY - 20} h={MS + 40} />}
          <Ring r={3} c={3} start={at(scene, 0, 0.75)} end={l1} color={AI.amber} />
          <Ring r={DARK.r} c={DARK.c} start={at(scene, 1, 0.2)} end={l2 - 4} />
          <Ring r={BRIGHT.r} c={BRIGHT.c} start={at(scene, 1, 0.62)} end={l2 - 4} />
          <Ring r={FUR.r} c={FUR.c} start={l3 + 8} color="#ffffff" />
        </Cam>
        {/* labels live in screen space */}
        <Tag x={MX + 4 * CELL} y={MY + 3 * CELL + 6} o={ease(f, at(scene, 0, 0.78), 8) * (1 - ease(f, l1 - 8, 8))} color={AI.amber}>{t.one}</Tag>
        <Tag x={MX + 1.2 * CELL} y={MY + 0.15 * CELL} o={ease(f, at(scene, 1, 0.22), 8) * bright} color={AI.glow} size={44}>{t.dark}</Tag>
        <Tag x={MX + 3.4 * CELL} y={MY + 6.3 * CELL} o={ease(f, at(scene, 1, 0.64), 8) * bright} color={AI.amber} size={44}>{t.bright}</Tag>
        {/* line 2: the count */}
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 395, display: 'flex', justifyContent: 'center', opacity: ease(f, at(scene, 2, 0.1), 8) * (1 - ease(f, l3 + 4, 8)) }}>
          <div style={{ background: 'rgba(11,16,48,0.92)', border: `5px solid ${AI.glow}`, borderRadius: 30, padding: '2px 34px', fontSize: 64, fontWeight: 900, color: AI.glow, whiteSpace: 'nowrap', textShadow: `0 0 20px ${AI.glow}88` }}>{t.readout(fmt(4000000 * cnt))}</div>
        </div>
        <div style={{ opacity: ease(f, l2 + 10, 10) * (1 - ease(f, l3 + 4, 8)) }}>
          <Brackets x={540 - 247.5} y={830 - 247.5} s={495} p={ease(f, l2 + 10, 14)} col={AI.glow} bg={AI.bg0} size={44} />
        </div>
        <GhostPill o={ease(f, at(scene, 2, 0.74), 10)} />
        {/* line 3: the three numbers of the fur pixel */}
        <div style={{ opacity: ease(f, bars[0] - 20, 8) }}>
          <ColorBar y={900} color={RED} letter="R" v={FR} fillAt={bars[0]} />
          <ColorBar y={1000} color={GREEN} letter="G" v={FG} fillAt={bars[1]} />
          <ColorBar y={1100} color={BLUE} letter="B" v={FB} fillAt={bars[2]} />
        </div>
      </Panel>
      <Sfx at={sweep} src={SFX.whoosh} volume={0.28} />
      <Sfx at={at(scene, 0, 0.78)} src={SFX.click} volume={0.28} />
      <Sfx at={at(scene, 1, 0.22)} src={SFX.click} volume={0.28} />
      <Sfx at={at(scene, 1, 0.64)} src={SFX.click} volume={0.28} />
      <Sfx at={l2} src={SFX.whoosh} volume={0.25} />
      {ticks.map((k, i) => <Sfx key={i} at={k} src={SFX.click} volume={0.2} />)}
      <Sfx at={at(scene, 3, 0.1)} src={SFX.whoosh} volume={0.28} />
      {bars.map((b, i) => <Sfx key={i} at={b} src={SFX.click} volume={0.25} />)}
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const hit = at(scene, 0, useLang() === 'zh' ? 0.55 : 0.2);
  const end0 = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const [fcx, fcy] = cellC(FUR.r, FUR.c);
  const z = ease(f, 0, 18); // 0 = still zoomed on the fur pixel, 1 = back out
  const s = 2.2 + (0.62 - 2.2) * z;
  const fx = fcx + (540 - fcx) * z, fy = fcy + (830 - fcy) * z;
  const ty = 700 + (800 - 700) * z;
  const dimFn = (r: number, c: number) => (1 - z) * (r === FUR.r && c === FUR.c ? 0 : 1);
  const fl0 = at(scene, 0, 0.3);
  const flash = (r: number, c: number) => {
    const k = Math.floor((f - fl0 - (r + c) * 0.5) / 6);
    if (k < 0 || k > 2) return null;
    return ['rgba(255,60,60,0.55)', 'rgba(60,255,110,0.5)', 'rgba(70,110,255,0.6)'][k];
  };
  const ftxt = '4,194,304 × 3 = 12,582,912';
  const typed = ease(f, at(scene, 0, 0.35), Math.round(at(scene, 0, 0.95) - at(scene, 0, 0.35)));
  const pulse = f >= l1 + 6 && f < l1 + 40 ? 1 + 0.12 * Math.sin(((f - l1 - 6) / 34) * Math.PI) : 1;
  const chip = pop(f, hit);
  return (
    <>
      <Panel enter={false}>
        <Cam s={s} fx={fx} fy={fy} ty={ty}>
          <Mosaic show={1} tint={0.4 + 0.6 * z} dim={dimFn} flash={flash} />
        </Cam>
        {f >= hit && (
          <div style={{ position: 'absolute', left: 0, width: 1080, top: 392, display: 'flex', justifyContent: 'center', transform: `scale(${chip})` }}>
            <div style={{ background: 'rgba(11,16,48,0.92)', border: `7px solid ${AI.glow}`, borderRadius: 40, padding: '0 40px', fontSize: 108, fontWeight: 900, color: AI.glow, whiteSpace: 'nowrap', textShadow: `0 0 30px ${AI.glow}`, boxShadow: `0 0 40px ${AI.glow}66` }}>{t.ans}</div>
          </div>
        )}
        <div style={{ position: 'absolute', left: 90, top: 1130, width: 880, fontSize: 64, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', opacity: ease(f, at(scene, 0, 0.35), 4) }}>
          <div style={{ display: 'inline-block', overflow: 'hidden', width: `${typed * 100}%` }}>
            {ftxt.split(' × 3').length && <span>4,194,304 <span style={{ display: 'inline-block', color: pulse > 1 ? AI.glow : '#fff', transform: `scale(${pulse})`, textShadow: pulse > 1 ? `0 0 20px ${AI.glow}` : undefined }}>× 3</span> = 12,582,912</span>}
          </div>
        </div>
        <GhostPill o={1} strike={f >= l1 + 4} />
      </Panel>
      <Sfx at={hit} src={SFX.click} volume={0.25} />
      <Sfx at={fl0} src={SFX.whoosh} volume={0.2} />
      <Sequence from={end0} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={540} y={760} start={end0} seed={12} />
      <Sfx at={l1 + 4} src={SFX.buzz} volume={0.2} />
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = scene.frames;
  const L = 20;
  // 0.30 = middle (half numbers); loops back by sweeping the line right while the numbers half shrinks away
  const mid = PH.s / 2;
  const intro = ease(f, 0, 16);
  const back = ease(f, n - L, L - 2);
  const sweepX = mid + (PH.s / 2) * back; // line position inside the photo
  const lineX = mid * (1 - 0) + (sweepX - mid) + 0;
  const mosaicLeft = lineX; // numbers to the right of the line
  const thumb = grid('thumb16');
  const slug = useSlug();
  void slug;
  const brk = fadeTo(f, n - L, 0, L - 4);
  return (
    <>
      <SeriesChip />
      <Headline />
      <PhotoImg x={PH.x} y={PH.y} s={PH.s} />
      <div style={{ position: 'absolute', left: PH.x + mosaicLeft - 0, top: PH.y, width: Math.max(0, PH.s - mosaicLeft), height: PH.s, overflow: 'hidden', borderRadius: '0 36px 36px 0', background: AI.bg0, opacity: intro }}>
        <div style={{ position: 'absolute', left: -mosaicLeft, top: 0 }}><NumberGrid {...thumb} size={PH.s} glow={false} tint={1} mosaic font={24} /></div>
      </div>
      <div style={{ opacity: fadeTo(f, n - 6, 0, 4) }}><ScanBar x={PH.x + lineX} y={PH.y - 14} h={PH.s + 28} /></div>
      <Brackets x={PH.x} y={PH.y} s={PH.s} p={1} o={brk} />
      <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, n - 14, 0, 8) }}><CtaPill start={at(scene, 0, 0.45)} y={1170} text={useLang() === 'zh' ? '练习更多题，就在 vantee.ai' : undefined} /></div>
      <div style={{ position: 'absolute', left: 0, top: 1150, width: 1080, height: 200, background: C.bg, opacity: 1 - fadeTo(f, n - 9, 0, 8), mixBlendMode: 'normal', display: 'none' }} />
      <Sfx at={at(scene, 0, 0.1)} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const PixelsShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the thumbnail (b) stacked: hook on top, the cat with its bottom half turning into numbers. */
export const PixelsCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const slug = lang === 'zh' ? `${SLUG_EN}-zh` : SLUG_EN;
  const S = 960, X = 60, Y = 700;
  return (
    <LangCtx.Provider value={lang}>
      <AIPanel style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 240, textAlign: 'center', fontSize: 128, fontWeight: 900, lineHeight: 0.98, textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
          <div>{t.cover[0]}</div><div>{t.cover[1]}</div><div><Glow>{t.cover[2]}</Glow></div>
        </div>
        <div style={{ position: 'absolute', left: X, top: Y, width: S, height: S, borderRadius: 40, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }}>
          <Img src={staticFile(`${slug}/cat-thumb.jpg`)} style={{ position: 'absolute', width: S, height: S, objectFit: 'cover' }} />
          <div style={{ position: 'absolute', left: 0, top: S * 0.7, width: S, height: S * 0.3, overflow: 'hidden', background: AI.bg0 }}>
            <div style={{ position: 'absolute', top: -S * 0.7 }}><NumberGrid {...grid('thumb16')} size={S} glow={false} tint={1} mosaic font={26} /></div>
          </div>
          <div style={{ position: 'absolute', left: 0, top: S * 0.7 - 4, width: S, height: 8, background: AI.glow, boxShadow: `0 0 28px 7px ${AI.glow}` }} />
        </div>
      </AIPanel>
    </LangCtx.Provider>
  );
};
