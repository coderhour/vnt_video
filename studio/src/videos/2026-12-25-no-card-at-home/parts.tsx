import { Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-no-card-at-home';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const BLUE = C.blue, ORANGE = C.amber, PURPLE = C.violet, GREEN = C.primary, RED = C.red, GREY = '#b9bfcc';

export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const inOut = (f: number, a: number, dur: number) => interpolate(f, [a, a + dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.ease) });

export const Ding: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={Math.round(at)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'center', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; scale?: number }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 1200, scale = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${scale})`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Pill; `cross` = frame a red diagonal strike starts. `x` is the left edge unless `cx` (centre) is given. */
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; cross?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, cross, pulse, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const sc = pulse === undefined ? 1 : 1 + 0.18 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - pulse) / 24)) * Math.PI));
  const cp = cross === undefined ? 0 : ease(f, cross, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${sc})`, transformOrigin: 'left center', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
      {cp > 0 && (
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }} viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1={4} y1={96} x2={4 + 92 * cp} y2={96 - 92 * cp} stroke={RED} strokeWidth={7} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** Highlighted phrase inside running text. */
export const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = GREEN, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}30, ${color}30)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700, color: p > 0.3 ? color : C.ink }}>{children}</span>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[]; n?: number; text?: React.ReactNode }> = ({ x, y, w, size, marks = [NEVER, NEVER, NEVER, NEVER], text }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: `${size * 0.5}px ${size * 0.7}px`, fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {text ?? (
      <>
        Cards numbered 1 to 6 are placed in a <Hl on={marks[0]} color={PURPLE}>random order</Hl> into spots numbered 1 to 6, <Hl on={marks[1]} color={PURPLE}>one card per spot</Hl>. Given that <Hl on={marks[2]} color={RED}>no card is in the spot with its own number</Hl>, what is the probability that <Hl on={marks[3]} color={GREEN}>card 1 is in spot 2</Hl>?
      </>
    )}
  </div>
);

export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulse?: number }> = ({ x, y, size = 56, pulse }) => {
  const f = useCurrentFrame();
  const T = ['\\dfrac16', '\\dfrac15', '\\dfrac14', '\\dfrac13', '\\dfrac12'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 28 }}>
      {T.map((t, i) => {
        const s = pulse === undefined ? 1 : 1 + 0.09 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - pulse - i * 8) / 22)) * Math.PI));
        return (
          <div key={i} style={{ transform: `scale(${s})`, background: C.card, borderRadius: 20, padding: '10px 30px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: C.muted, fontSize: 44, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- cards and spots
export const CardBox: React.FC<{ x: number; y: number; n?: number | string; w?: number; h?: number; fs?: number; cc?: string; o?: number; rot?: number; scale?: number; glow?: boolean; blank?: boolean }> = ({ x, y, n, w = 150, h = 200, fs = 96, cc, o = 1, rot = 0, scale = 1, glow, blank }) => {
  const bg = cc ?? (n === 1 ? PURPLE : '#fff');
  const dark = bg === '#fff';
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: w * 0.14, background: bg, border: `4px solid ${dark ? '#cfd4e0' : bg}`, boxShadow: glow ? `0 0 0 8px ${PURPLE}40, 0 8px 22px rgba(30,40,80,0.18)` : '0 6px 16px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: dark ? C.ink : '#fff', opacity: o, transform: `rotate(${rot}deg) scale(${scale})`, boxSizing: 'border-box' }}>
      {blank ? null : n}
    </div>
  );
};

export type Sp = {
  label?: number | string; lc?: string; label2?: number | string; lc2?: string; flipL?: number;
  card?: number | string | null; cc?: string; card2?: number | string; cc2?: string; flipC?: number;
  ring?: string; cross?: number; dim?: number; ghost?: boolean; q?: boolean; tick?: number; glow?: boolean;
  dx?: number; dy?: number; pulse?: boolean; hideTile?: boolean; start?: number;
};
export type Geo = { xs: number[]; cy: number; w?: number; h?: number; cw?: number; ch?: number; fs?: number; ls?: number; ly: number };

const flipP = (f: number, at?: number) => (at === undefined ? 0 : ease(f, at, 14));

export const Board: React.FC<{ spots: Sp[]; g: Geo; o?: number }> = ({ spots, g, o = 1 }) => {
  const f = useCurrentFrame();
  const { xs, cy, w = 180, h = 230, cw = 150, ch = 200, fs = 96, ls = 56, ly } = g;
  const d = ls * 1.5;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      {spots.map((s, i) => {
        const x = xs[i];
        const pl = flipP(f, s.flipL), pc = flipP(f, s.flipC);
        const showL2 = pl >= 0.5, showC2 = pc >= 0.5;
        const label = showL2 ? s.label2 : s.label, lc = showL2 ? s.lc2 : s.lc;
        const card = showC2 ? s.card2 : s.card, cc = showC2 ? s.cc2 : s.cc;
        const sxL = s.flipL === undefined ? 1 : Math.max(0.04, Math.abs(1 - 2 * pl));
        const sxC = s.flipC === undefined ? 1 : Math.max(0.04, Math.abs(1 - 2 * pc));
        const pul = s.pulse ? 1 + 0.07 * Math.sin(f / 4) : 1;
        const cp = s.cross === undefined ? 0 : ease(f, s.cross, 8);
        const so = s.start === undefined ? 1 : win(f, s.start);
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: (s.dim ?? 1) * so, transform: `translate(${s.dx ?? 0}px, ${s.dy ?? 0}px) scale(${pul})`, transformOrigin: `${x}px ${cy}px` }}>
            {!s.hideTile && (
              <div style={{ position: 'absolute', left: x - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, border: s.ring ? `6px solid ${s.ring}` : '4px dashed #b7bdcc', background: s.ring ? `${s.ring}22` : 'rgba(255,255,255,0.55)' }} />
            )}
            {card !== null && card !== undefined && (
              <div style={{ transform: `scaleX(${sxC})`, transformOrigin: `${x}px ${cy}px`, position: 'absolute', inset: 0 }}>
                <CardBox x={x} y={cy} n={card} w={cw} h={ch} fs={fs} cc={cc} o={s.ghost ? 0.3 : 1} glow={s.glow} blank={s.q} />
              </div>
            )}
            {s.q && <div style={{ position: 'absolute', left: x - 60, top: cy - ch * 0.45, width: 120, textAlign: 'center', fontSize: fs * 1.1, fontWeight: 900, color: PURPLE, opacity: ease(f, s.start ?? 0, 8) }}>?</div>}
            {s.tick !== undefined && (
              <svg style={{ position: 'absolute', left: x + cw / 2 - 26, top: cy - ch / 2 - 22, transform: `scale(${ease(f, s.tick, 8)})` }} width={48} height={48} viewBox="0 0 54 54">
                <circle cx={27} cy={27} r={27} fill={C.green} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            {cp > 0 && (
              <svg style={{ position: 'absolute', left: x - w / 2, top: cy - h / 2 }} width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d={`M12 12 L${12 + 76 * cp} ${12 + 76 * cp}`} stroke={RED} strokeWidth={Math.max(8, w / 14)} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                <path d={`M88 12 L${88 - 76 * cp} ${12 + 76 * cp}`} stroke={RED} strokeWidth={Math.max(8, w / 14)} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
              </svg>
            )}
            {label !== undefined && (
              <div style={{ position: 'absolute', left: x - d / 2, top: ly - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: lc ?? '#fff', border: `4px solid ${lc ?? '#b7bdcc'}`, color: lc ? '#fff' : C.ink, fontSize: ls, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scaleX(${sxL})` }}>{label}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const xs6 = [0, 1, 2, 3, 4, 5].map((i) => 360 + 240 * i);
export const G6: Geo = { xs: xs6, cy: 400, ly: 560 };
export const xs8 = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => 330 + 180 * i);
export const G8: Geo = { xs: xs8, cy: 400, w: 150, h: 190, cw: 120, ch: 160, fs: 80, ls: 48, ly: 540 };
export const six = (f: (i: number) => Sp = () => ({})): Sp[] => [0, 1, 2, 3, 4, 5].map((i) => ({ label: i + 1, ...f(i) }));

/** Curved (or straight) arrow from a to b; `bend` offsets the control point vertically. */
export const Arc: React.FC<{ a: [number, number]; b: [number, number]; bend?: number; color?: string; start: number; w?: number; both?: boolean; dur?: number }> = ({ a, b, bend = -90, color = C.ink, start, w = 8, both, dur = 16 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  if (p <= 0) return null;
  const c: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bend];
  const head = (tip: [number, number], from: [number, number]) => {
    const dx = tip[0] - from[0], dy = tip[1] - from[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const bx = tip[0] - ux * 28, by = tip[1] - uy * 28;
    return `${tip[0]},${tip[1]} ${bx - uy * 14},${by + ux * 14} ${bx + uy * 14},${by - ux * 14}`;
  };
  return (
    <Svg>
      <path d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.85 && <polygon points={head(b, c)} fill={color} />}
      {both && p > 0.85 && <polygon points={head(a, c)} fill={color} />}
    </Svg>
  );
};

/** Ring arrow around (cx, cy): dir 1 = clockwise, -1 = counter-clockwise. */
export const Ring: React.FC<{ cx: number; cy: number; r: number; dir: 1 | -1; color: string; start: number }> = ({ cx, cy, r, dir, color, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 24);
  if (p <= 0) return null;
  const pt = (deg: number): [number, number] => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  const a0 = dir === 1 ? -60 : 240, a1 = dir === 1 ? 230 : -50;
  const s = pt(a0), e = pt(a1);
  const th = (a1 * Math.PI) / 180;
  const t: [number, number] = dir === 1 ? [-Math.sin(th), Math.cos(th)] : [Math.sin(th), -Math.cos(th)];
  const bx = e[0] - t[0] * 28, by = e[1] - t[1] * 28;
  return (
    <Svg>
      <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 1 ${dir === 1 ? 1 : 0} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.9 && <polygon points={`${e[0] + t[0] * 8},${e[1] + t[1] * 8} ${bx - t[1] * 14},${by + t[0] * 14} ${bx + t[1] * 14},${by - t[0] * 14}`} fill={color} />}
    </Svg>
  );
};

/** Red "not here" mark: a vertical link with a cross badge between a card and its spot. */
export const NoLink: React.FC<{ x: number; y1: number; y2: number; start: number }> = ({ x, y1, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  const my = (y1 + y2) / 2;
  return (
    <Svg>
      <line x1={x} y1={y1} x2={x} y2={y1 + (y2 - y1) * p} stroke={RED} strokeWidth={7} strokeLinecap="round" />
      <circle cx={x} cy={my} r={20 * p} fill={RED} />
      <path d={`M${x - 8} ${my - 8} L${x + 8} ${my + 8} M${x + 8} ${my - 8} L${x - 8} ${my + 8}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={p} />
    </Svg>
  );
};
