import { AbsoluteFill } from 'remotion';
import { BrandMark } from './Brand';
import { NUNITO } from './fonts';
import { C } from './theme';

// "The Math Inside AI" series look (.claude/skills/math-ai/SKILL.md): the dark "inside the machine" panel and the AI's
// view of data (glowing numbers). Every episode draws the AI's view with these, so it has one look in the whole series.

export const AI = {
  bg0: '#0b1030', // deep navy
  bg1: '#2a1a66', // violet
  gridLine: 'rgba(140, 160, 255, 0.10)',
  glow: '#7df9c6', // Vantee green, lifted for dark
  amber: '#ffc247',
  text: '#ffffff',
};

/** Dark gradient + faint grid. `children` are laid out absolutely by the caller. */
export const AIPanel: React.FC<{ children?: React.ReactNode; grid?: number; style?: React.CSSProperties }> = ({ children, grid = 48, style }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, fontFamily: NUNITO, color: AI.text, ...style }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${AI.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${AI.gridLine} 1px, transparent 1px)`, backgroundSize: `${grid}px ${grid}px` }} />
    {children}
  </AbsoluteFill>
);

const lift = ([r, g, b]: number[], k: number) => `rgb(${[r, g, b].map((v) => Math.round(v + (255 - v) * k)).join(',')})`;

/** `mosaic`: the cells show the pixel's real colour at full strength (the picture is plain to see), white numbers on top.
 *  A picture as the computer gets it: one cell per pixel, its brightness 0–255 written in it, tinted by the pixel's
 *  real colour so the picture still shows through. `gray` / `rgb` come from the episode's verify script. */
export const NumberGrid: React.FC<{ gray: number[][]; rgb: number[][][]; size: number; font?: number; tint?: number; glow?: boolean; mosaic?: boolean }> = ({ gray, rgb, size, font, tint = 0.55, glow = true, mosaic = false }) => {
  const n = gray.length;
  const cell = size / n;
  const fs = font ?? cell * 0.4;
  return (
    <div style={{ width: size, height: size, display: 'grid', gridTemplateColumns: `repeat(${n}, ${cell}px)`, gridAutoRows: `${cell}px`, borderRadius: cell * 0.3, overflow: 'hidden', boxShadow: glow ? `0 0 ${size / 10}px rgba(125, 249, 198, 0.35)` : undefined, fontFamily: NUNITO }}>
      {gray.flatMap((row, y) => row.map((v, x) => {
        const [r, g, b] = rgb[y][x];
        const bright = v / 255;
        return (
          <div key={`${x}-${y}`} style={{ background: `rgba(${r},${g},${b},${tint})`, outline: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: fs, fontWeight: 800, letterSpacing: -fs * 0.04, color: mosaic ? (bright < 0.15 ? 'rgba(170,185,255,0.75)' : '#fff') : bright < 0.15 ? 'rgba(150,170,255,0.55)' : lift([r, g, b], 0.55),
            textShadow: mosaic ? '0 1px 3px rgba(0,0,0,0.9), 0 0 6px rgba(0,0,0,0.6)' : glow && bright > 0.3 ? `0 0 ${fs * 0.5}px rgba(${r},${g},${b},0.9)` : undefined }}>{v}</div>
        );
      }))}
    </div>
  );
};

/** Series chip ("Math Inside AI"). */
export const AIChip: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <div style={{ alignSelf: 'flex-start', background: 'rgba(125, 249, 198, 0.16)', border: `2px solid ${AI.glow}`, color: AI.glow, borderRadius: 999, padding: `${size * 0.22}px ${size * 0.8}px`, fontSize: size, fontWeight: 800 }}>Math Inside AI</div>
);

/** 1280×720 thumbnail frame of the series: dark panel; `left` = hook column (chip + hook + brand), `right` = the visual. */
export const AIThumbFrame: React.FC<{ hook: React.ReactNode[]; hookSize?: number; leftWidth?: number; chip?: boolean; children: React.ReactNode }> = ({ hook, hookSize = 112, leftWidth = 520, chip = true, children }) => (
  <AIPanel>
    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: leftWidth, padding: '52px 0 44px 56px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {chip && <AIChip />}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontSize: hookSize, fontWeight: 900, lineHeight: 1.02, textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
        {hook.map((l, i) => <div key={i}>{l}</div>)}
      </div>
      <div style={{ background: 'rgba(255,255,255,0.92)', borderRadius: 18, padding: '10px 18px', alignSelf: 'flex-start' }}><BrandMark size={40} /></div>
    </div>
    <div style={{ position: 'absolute', left: leftWidth, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
  </AIPanel>
);

export const Glow: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = AI.glow }) => (
  <span style={{ color, textShadow: `0 0 28px ${color}88` }}>{children}</span>
);
