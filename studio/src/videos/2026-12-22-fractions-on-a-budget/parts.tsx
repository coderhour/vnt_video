import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-fractions-on-a-budget';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const G = '#0cc281'; // a / u / x
export const P = '#7b61ff'; // b / v / y
export const A = '#f5a524'; // c / w / z
export const COL = [G, P, A];
export const RED = C.red;
export const OK = '#21c45d';
export const GREY = '#8a91a0';
export const tcol = (c: string, s: string) => `{\\color{${c}}${s}}`;

// ---- budget bar geometry: x 260 -> 1660 = 13 units
export const BX = 260;
export const BY = 560;
export const BH = 90;
export const UNIT = 1400 / 13;
export const THIRDS = [1400 / 3, 1400 / 3, 1400 / 3];
export const FAIR = [1.5 * UNIT, 4 * UNIT, 7.5 * UNIT];
export const mix3 = (a: number[], b: number[], p: number) => a.map((v, i) => v + (b[i] - v) * p);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

/** One KaTeX expression that fades in (and out). `w` centres it on x; `box` outlines it. */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '8px 18px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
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

/** The three fractions of the question in their colours; `hl[i]` = frame where fraction i is highlighted. */
export const FR3 = ['\\dfrac{x+8}{x-1}', '\\dfrac{2y+30}{y-1}', '\\dfrac{3z+72}{z-1}'];
export const FR2 = ['\\dfrac{x+3}{x-1}', '\\dfrac{2y+16}{y-1}'];
export const SumRow: React.FC<{ cx: number; y: number; size?: number; fr?: string[]; hl?: number[]; opacity?: number; start?: number; end?: number }> = ({ cx, y, size = 64, fr = FR3, hl = [], opacity = 1, start = -999, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * opacity;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 1000, width: 2000, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: size * 0.3, opacity: o }}>
      {fr.map((t, i) => {
        const p = hl[i] === undefined ? 0 : ease(f, hl[i], 14);
        const a = Math.round(p * 0.2 * 255).toString(16).padStart(2, '0');
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: size * 0.3 }}>
            {i > 0 && <Tex tex="+" size={size} />}
            <div style={{ padding: '4px 14px', borderRadius: 18, background: `${COL[i]}${a}`, border: `4px solid ${p > 0 ? COL[i] : 'transparent'}` }}>
              <Tex tex={t} size={size} color={COL[i]} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Choice row; `start(i)` = frame the choice lights up. `always` shows them all. No choice is ever marked as right here. */
export const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; always?: boolean; size?: number; cx?: number; gap?: number }> = ({ y, start, always, size = 50, cx = 960, gap = 26 }) => {
  const f = useCurrentFrame();
  const vals = [46, 52, 58, 64, 70];
  return (
    <div style={{ position: 'absolute', left: cx - 1000, width: 2000, top: y, display: 'flex', justifyContent: 'center', gap }}>
      {vals.map((v, i) => {
        const p = always ? 1 : ease(f, start(i), 10);
        const lit = always ? 0 : Math.sin(Math.min(1, Math.max(0, (f - start(i)) / 40)) * Math.PI);
        return (
          <div key={i} style={{ opacity: 0.35 + 0.65 * p, transform: `scale(${1 + 0.08 * lit})`, background: C.card, border: `4px solid ${lit > 0.05 ? C.violet : C.line}`, borderRadius: 20, padding: '10px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** The question card: condition, "smallest possible value of", the three fractions. Everything visible from the start. */
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; hlCond?: number }> = ({ x, y, w, size, hl = [], hlCond }) => {
  const f = useCurrentFrame();
  const p = hlCond === undefined ? 0 : ease(f, hlCond, 16);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 32px 14px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: size * 0.8, fontWeight: 800 }}>
        <span>Real numbers</span>
        <span style={{ background: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '0 8px' }}>
          <Tex tex={'x>1,\\ y>1,\\ z>1,\\ x+2y+3z=19'} size={size * 0.9} />
        </span>
      </div>
      <div style={{ fontSize: size * 0.8, fontWeight: 800, marginTop: 6 }}>Smallest possible value of</div>
      <div style={{ position: 'relative', height: size * 2.1 }}>
        <SumRow cx={w / 2} y={size * 0.25} size={size} hl={hl} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- the budget bar
export type SegLab = { n: React.ReactNode; s: number; e?: number };
export const Bar: React.FC<{ w: number[]; start?: number; end?: number; total?: number; labs?: SegLab[][]; colors?: string[]; y?: number }> = ({ w, start = -999, end, total = 13, labs = [], colors = COL, y = BY }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const px = 1400 / total;
  void px;
  let x = BX;
  return (
    <div style={{ opacity: o }}>
      {w.map((wi, i) => {
        const left = x;
        x += wi;
        const center = left + wi / 2;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left, top: y, width: wi, height: BH, background: colors[i], borderRadius: i === 0 ? '22px 0 0 22px' : i === w.length - 1 ? '0 22px 22px 0' : 0, borderRight: i < w.length - 1 ? '4px solid #fff' : undefined, boxSizing: 'border-box' }} />
            {(labs[i] ?? []).map((lb, j) => {
              const lo = win(f, lb.s, lb.e);
              if (lo <= 0) return null;
              return (
                <div key={j} style={{ position: 'absolute', left: center - 300, width: 600, top: y + BH + 16, textAlign: 'center', fontSize: 50, fontWeight: 900, color: colors[i], opacity: lo, whiteSpace: 'nowrap', display: 'flex', justifyContent: 'center' }}>
                  {lb.n}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** The green "+ 6 (kept safe)" chip, top right, from `start`. At `slide` it glides to (tx, ty) and fades. */
export const Safe: React.FC<{ start: number; slide?: number; tx?: number; ty?: number; end?: number }> = ({ start, slide, tx = 190, ty = 300 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = pop(f, start, fps);
  if (o <= 0.01) return null;
  const m = slide === undefined ? 0 : ease(f, slide, 22);
  const fade = slide === undefined ? 1 : 1 - ease(f, slide + 18, 8);
  if (fade <= 0) return null;
  const x0 = 1330, y0 = 112;
  return (
    <div style={{ position: 'absolute', left: x0 + (tx - x0) * m, top: y0 + (ty - y0) * m, transform: `scale(${Math.min(1, o)})`, opacity: fade, whiteSpace: 'nowrap', background: OK, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 46, fontWeight: 900, boxShadow: '0 8px 22px rgba(33,196,93,0.35)' }}>
      + 6 <span style={{ fontSize: 34, fontWeight: 800 }}>(kept safe)</span>
    </div>
  );
};

export const Sounds: React.FC<{ at: number; src: string; volume?: number }> = ({ at: a, src, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={src} volume={volume} />
  </Sequence>
);
