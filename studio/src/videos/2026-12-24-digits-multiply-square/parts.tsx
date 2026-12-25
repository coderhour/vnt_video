import type React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-digits-multiply-square';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);

export const GR = '#0cc281';
export const PU = '#7b61ff';
export const OR = '#f59e0b';
export const BL = '#3b82f6';
export const PK = '#ec4899';
export const SL = '#64748b';
export const RED = '#ef4343';
export const FC: Record<number, string> = { 1: GR, 4: GR, 9: GR, 2: PU, 8: PU, 3: OR, 5: BL, 6: PK, 7: SL };
export const LEFT: Record<number, number> = { 1: 1, 4: 1, 9: 1, 2: 2, 8: 2, 3: 3, 5: 5, 6: 6, 7: 7 };
export const NEVER = 1e7;

/** Full-screen layer visible from frame a to b (scene frames); children are absolutely positioned. */
export const V: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 10));
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

export const T: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w = 900, size = 48, color = C.ink, weight = 800, align = 'left', children }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.2 }}>{children}</div>
);

export const X: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; a?: number; b?: number }> = ({ x, y, tex, size = 56, color, a = 0, b = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (1 - ease(f, b, 10));
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, a, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; fill?: string; a?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, border = C.line, fill = C.card, a = 0, children, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${border}`, borderRadius: 28, padding: '18px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, a), ...style }}>{children}</div>
  );
};

/** Digit tile. color undefined = neutral. badge = leftover. */
export const Tile: React.FC<{ cx: number; cy: number; d: number | string; size?: number; color?: string; badge?: number | string; badgeAt?: number; scale?: number; op?: number; a?: number; muted?: boolean }> = ({ cx, cy, d, size = 120, color, badge, badgeAt = -999, scale = 1, op = 1, a = -999, muted }) => {
  const f = useCurrentFrame();
  const s = a > -999 ? pop(f, a) : 1;
  if (s <= 0) return null;
  const col = muted ? '#c3c8d4' : color;
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: col ? `${col}26` : '#fff', border: `6px solid ${col ?? C.line}`, color: col ? (muted ? '#a0a6b4' : col) : C.ink, fontSize: size * 0.56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${scale * s})`, opacity: op, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {d}
      {badge !== undefined && ease(f, badgeAt, 10) > 0 && (
        <div style={{ position: 'absolute', right: -26, bottom: -26, width: 62, height: 62, borderRadius: '50%', background: color ?? SL, color: '#fff', fontSize: 48, lineHeight: '62px', textAlign: 'center', border: '4px solid #fff', transform: `scale(${pop(f, badgeAt)})` }}>{badge}</div>
      )}
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; color?: string; w?: number; h?: number; size?: number; a?: number; children: React.ReactNode }> = ({ x, y, color = C.line, w = 112, h = 76, size = 52, a = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: color === C.line ? '#fff' : `${color}1f`, border: `5px solid ${color}`, fontSize: size, fontWeight: 900, color: color === C.line ? C.ink : color, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, a, 10) }}>{children}</div>
  );
};

/** A number made of digits, each in its family colour. */
export const Num: React.FC<{ n: string }> = ({ n }) => (
  <>{n.split('').map((c, i) => <span key={i} style={{ color: FC[+c] }}>{c}</span>)}</>
);
export const NumChip: React.FC<{ x: number; y: number; n: string; a?: number; w?: number; color?: string }> = ({ x, y, n, a = 0, w = 124, color }) => (
  <Chip x={x} y={y} a={a} w={w} color={color ?? FC[+n[0]]}>{color ? n : <Num n={n} />}</Chip>
);

export const Tick: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (s <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={64} height={64} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={GR} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
export const Cross: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (s <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={64} height={64} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** n x m dot square, dots appear one by one. */
export const Dots: React.FC<{ x: number; y: number; n: number; m?: number; gap?: number; r?: number; color?: string; a?: number; per?: number }> = ({ x, y, n, m = n, gap = 40, r = 13, color = GR, a = 0, per = 2 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x, top: y }} width={m * gap} height={n * gap}>
      {range(n * m).map((k) => {
        const s = ease(f, a + k * per, 8);
        return <circle key={k} cx={(k % m) * gap + gap / 2} cy={Math.floor(k / m) * gap + gap / 2} r={r * s} fill={color} />;
      })}
    </svg>
  );
};

export const Slot: React.FC<{ x: number; y: number; size?: number; color?: string; glow?: boolean; w?: number; a?: number; children?: React.ReactNode }> = ({ x, y, size = 100, color = C.line, glow, w, a = 0, children }) => {
  const f = useCurrentFrame();
  const g = glow ? 0.5 + 0.5 * Math.sin(f / 5) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w ?? size, height: size, boxSizing: 'border-box', borderRadius: 22, border: `6px ${color === C.line ? 'dashed' : 'solid'} ${color}`, background: color === C.line ? '#fff' : `${color}22`, color: color === C.line ? C.muted : color, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: glow ? `0 0 ${14 + 22 * g}px ${PU}` : undefined, ...fadeUp(f, a, 10) }}>{children}</div>
  );
};

/** Family strip (six leftovers), top-left, for solution 1. */
export const Strip: React.FC<{ a?: number }> = ({ a = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: 128, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, a, 12) }}>
      <span style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginRight: 8 }}>leftovers</span>
      {[1, 2, 3, 5, 6, 7].map((d) => (
        <div key={d} style={{ width: 80, height: 80, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${FC[d]}`, background: `${FC[d]}22`, color: FC[d], fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
      ))}
    </div>
  );
};

/** Tally box (right). A value shows from its frame; before that a dash. */
export const Tally: React.FC<{ v1?: number; v2?: number; v3?: number }> = ({ v1 = NEVER, v2 = NEVER, v3 = NEVER }) => {
  const f = useCurrentFrame();
  const rows: [string, string, number][] = [['1 digit', '3', v1], ['2 digits', '17', v2], ['3 digits', '111', v3]];
  return (
    <div style={{ position: 'absolute', left: 1400, top: 130, width: 460, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.line}`, borderRadius: 28, padding: '16px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {rows.map(([lab, val, s]) => (
        <div key={lab} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 52, fontWeight: 800, height: 84 }}>
          <span style={{ color: C.muted }}>{lab}</span>
          <span style={{ color: f >= s ? GR : C.line, fontWeight: 900, transform: `scale(${f >= s ? 1 + 0.25 * Math.max(0, 1 - (f - s) / 14) : 1})` }}>{f >= s ? val : '–'}</span>
        </div>
      ))}
    </div>
  );
};

/** The question text with choices row. `marks` = frames to highlight each phrase (undefined = no highlight). */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: [number, number, number]; a?: number; choices?: number; hi?: number; hiAt?: number; choicesY?: number; card?: boolean }> = ({ x, y, w, size = 56, marks, a = 0, choices = 0, hi = -1, hiAt = NEVER, choicesY, card = true }) => {
  const f = useCurrentFrame();
  const mk = (i: number): React.CSSProperties => {
    const p = marks ? ease(f, marks[i], 18) : 0;
    return { backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 };
  };
  const vals = ['111', '120', '131', '140', '147'];
  return (
    <>
      {card && (
        <Card x={x} y={y} w={w} a={a} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.35 }}>
          How many positive integers <span style={mk(0)}>less than 1000</span> have <span style={mk(1)}>no digit 0</span> and have a <span style={mk(2)}>product of digits that is a perfect square</span>?
        </Card>
      )}
      {choices > 0 && (
        <div style={{ position: 'absolute', left: x, top: choicesY ?? y + 330, display: 'flex', gap: 20 }}>
          {vals.map((v, i) => {
            const on = i === hi && f >= hiAt;
            return (
              <div key={v} style={{ ...fadeUp(f, choices + i * 4, 10), background: on ? C.primarySoft : C.card, border: `5px solid ${on ? GR : 'transparent'}`, borderRadius: 18, padding: '10px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
                <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>{v}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};
