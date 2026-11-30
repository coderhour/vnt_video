import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-fruit-fans-all-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const VIO = C.violet;
const AP = '#f2555a';
const BA = '#f5c518';
const CH = '#b0306a';
const ICOL = [AP, BA, CH, '#3c83f6', '#14b8c4', '#7b61ff'];
const TINT = ['rgba(242,85,90,0.16)', 'rgba(245,197,24,0.28)', 'rgba(176,48,106,0.16)', 'rgba(60,131,246,0.16)', 'rgba(20,184,196,0.18)', 'rgba(123,97,255,0.16)'];
const TRI = 'rgba(33,196,93,0.22)';
const HG = '#8a91a0';
const HY = '#f2b705';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p): [string, number] => [p, fr]));

/** Scene-relative frame of a spoken phrase in line i (words.json: whisper words snapped to the WAV's pauses). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;

// ---------- icons ----------
const Icon: React.FC<{ k: number; size: number; style?: React.CSSProperties }> = ({ k, size, style }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: 'block', flex: 'none', ...style }}>
    {k === 0 && (
      <>
        <path d="M20 13c-5-4-14-2-14 9 0 8 6 15 11 15 2 0 2-1 3-1s1 1 3 1c5 0 11-7 11-15 0-11-9-13-14-9z" fill={AP} stroke="#c93a40" strokeWidth={1.5} />
        <path d="M20 13c0-4 1-7 4-9" stroke="#6b4a2b" strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d="M22 9c3-4 8-4 10-3-1 4-5 6-10 3z" fill="#2fa84f" />
        <ellipse cx={13} cy={22} rx={2.2} ry={3.6} fill="#fff" opacity={0.4} />
      </>
    )}
    {k === 1 && (
      <>
        <path d="M9 8c0 15 9 23 26 22" stroke="#b8920a" strokeWidth={12.5} strokeLinecap="round" fill="none" />
        <path d="M9 8c0 15 9 23 26 22" stroke={BA} strokeWidth={9.5} strokeLinecap="round" fill="none" />
        <path d="M8 6l1-4" stroke="#6b4a2b" strokeWidth={4} strokeLinecap="round" />
      </>
    )}
    {k === 2 && (
      <>
        <path d="M12 27C13 15 20 8 27 4M29 28C30 18 28 10 27 4" stroke="#2f8f4a" strokeWidth={2.8} fill="none" strokeLinecap="round" />
        <circle cx={12} cy={29} r={8.5} fill={CH} />
        <circle cx={29} cy={30} r={8.5} fill={CH} />
        <circle cx={9.5} cy={26.5} r={2.2} fill="#fff" opacity={0.45} />
        <circle cx={26.5} cy={27.5} r={2.2} fill="#fff" opacity={0.45} />
      </>
    )}
    {k === 3 && (
      <>
        <circle cx={20} cy={20} r={16.5} fill="#fff" stroke="#333" strokeWidth={2.6} />
        <path d="M20 12.5l7 5-2.7 8.2h-8.6L13 17.5z" fill="#333" />
        <path d="M20 12.5V4M27 17.5l8-2.6M24.3 25.7l5 6.8M15.7 25.7l-5 6.8M13 17.5L5 14.9" stroke="#333" strokeWidth={2.2} />
      </>
    )}
    {k === 4 && (
      <>
        <path d="M2 20h5M33 20h5" stroke="#333" strokeWidth={3.5} strokeLinecap="round" />
        <rect x={6} y={12} width={13} height={16} rx={6} fill="#a8e6f2" stroke="#14b8c4" strokeWidth={3.2} />
        <rect x={21} y={12} width={13} height={16} rx={6} fill="#a8e6f2" stroke="#14b8c4" strokeWidth={3.2} />
        <path d="M18.5 19h3" stroke="#14b8c4" strokeWidth={3.2} />
      </>
    )}
    {k === 5 && (
      <>
        <ellipse cx={12} cy={31} rx={6.5} ry={5} fill="#7b61ff" />
        <ellipse cx={29} cy={27} rx={6.5} ry={5} fill="#7b61ff" />
        <path d="M17.5 31V9L34 5.5V27" stroke="#7b61ff" strokeWidth={3.2} fill="none" />
        <path d="M17.5 9.5L34 6" stroke="#7b61ff" strokeWidth={6} />
      </>
    )}
  </svg>
);

const HandIcon: React.FC<{ size: number; color: string; style?: React.CSSProperties }> = ({ size, color, style }) => {
  const parts = (stroke: boolean) => (
    <g fill={color} stroke={stroke ? 'rgba(40,40,60,0.55)' : 'none'} strokeWidth={stroke ? 2 : 0} strokeLinejoin="round">
      <rect x={10.5} y={8} width={5} height={20} rx={2.5} />
      <rect x={16.2} y={3} width={5} height={25} rx={2.5} />
      <rect x={21.9} y={4} width={5} height={24} rx={2.5} />
      <rect x={27.6} y={9} width={5} height={19} rx={2.5} />
      <path d="M10.5 22v6c0 6 4 9 9.5 9 6.5 0 12.5-4 12.5-10v-5z" />
      <rect x={3.5} y={20} width={5.5} height={15} rx={2.7} transform="rotate(-28 6 30)" />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: 'block', flex: 'none', ...style }}>
      {parts(true)}
      {parts(false)}
    </svg>
  );
};

const Tick: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ display: 'block', flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={OK} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX (>= 56 px); nodes are text at `ts` px. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; ts?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 62, ts = 50, center = false, color = C.ink, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: ts, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One text row (children may mix text and icons) that fades up at `start`. */
const TRow: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: weight, color, lineHeight: 1.2, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, opacity: 1 - ease(f, end - 8, 8), boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end = INF, color = C.muted }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = (s: number) => `${x2 - 22 * Math.cos(a + s)} ${y2 - 22 * Math.sin(a + s)}`;
  const p = ease(f, start, 12);
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: p * (1 - ease(f, end - 7, 7)) }}>
      <g stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
        <line x1={x1} y1={y1} x2={x2} y2={y2} />
        <path d={`M ${h(0.5)} L ${x2} ${y2} L ${h(-0.5)}`} />
      </g>
    </svg>
  );
};

// ---------- the question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, start = 0, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, start, 8) }}>
      In a class of {mk(g(0), '25 students')}, {mk(g(1), '15 like apples')}, {mk(g(2), '12 like bananas')}, and {mk(g(3), '10 like cherries')}. Every student likes {mk(g(4), 'at least one')} of the three fruits. What is {mk(g(5), 'the largest possible number')} of students who like all three?
    </div>
  );
};

const CVAL = ['3', '4', '6', '10', '12'];
type Mk = { red?: Record<number, number>; green?: number };
const ChoiceRow: React.FC<{ x: number; y: number; size: number; letters?: boolean; cw?: number; pulses?: number[]; start?: number; end?: number; marks?: Mk }> = ({
  x, y, size, letters = true, cw = 150, pulses = [], start = 0, end = INF, marks = {},
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CVAL.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const rd = marks.red?.[i] !== undefined && f >= marks.red[i];
        const gr = i === 2 && marks.green !== undefined && f >= marks.green;
        const gp = gr ? pop(f, marks.green as number) : 1;
        return (
          <div key={i} style={{ boxSizing: 'border-box', minWidth: cw, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: gr ? OK : rd ? '#fde8e8' : C.card, color: gr ? '#fff' : rd ? RED : C.ink,
            border: `4px solid ${gr ? OK : rd ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            {letters && <span style={{ color: gr ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.8) }}>{'ABCDE'[i]}</span>}
            {c}
            {gr ? ' ✓' : rd ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the class grid ----------
type Ring = [string, number, boolean?, number?]; // colour, start, flashing, end
type Tile = { st?: [number, number][]; hd?: ([string, number] | null)[]; tint?: [string, number]; rings?: Ring[] };
const mkTiles = (n: number): Tile[] => Array.from({ length: n }, () => ({}));
const FLASH = (f: number, s: number) => 0.75 + 0.25 * Math.sin((f - s) / 3.5);

const TileGrid: React.FC<{ x: number; y: number; cols: number; size: number; gap: number; tiles: Tile[]; start?: number; end?: number; dim?: number }> = ({ x, y, cols, size, gap, tiles, start = 0, end = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const sz = size * 0.29;
  const pad = (size - 3 * sz) / 4;
  const slotX = (s: number) => pad + s * (sz + pad);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * dim * (1 - ease(f, end - 7, 7)) }}>
      {tiles.map((t, i) => {
        const tx = x + (i % cols) * (size + gap);
        const ty = y + Math.floor(i / cols) * (size + gap);
        const tint = t.tint && f >= t.tint[1] ? t.tint[0] : '#fff';
        return (
          <div key={i} style={{ position: 'absolute', left: tx, top: ty, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.18, background: tint, border: `${Math.max(2, size * 0.03)}px solid ${C.line}`, boxShadow: '0 3px 10px rgba(30,40,80,0.08)' }}>
            {(t.st ?? []).map(([k, s], j) => {
              if (f < s) return null;
              const p = Math.min(1.15, pop(f, s));
              return (
                <div key={j} style={{ position: 'absolute', left: slotX(k % 3), top: size * 0.07, opacity: ease(f, s, 6), transform: `translateY(${(1 - ease(f, s, 10)) * -size * 0.4}px) scale(${p})` }}>
                  <Icon k={k} size={sz} />
                </div>
              );
            })}
            {(t.hd ?? []).map((h, j) => {
              if (!h || f < h[1]) return null;
              const p = Math.min(1.15, pop(f, h[1]));
              return (
                <div key={j} style={{ position: 'absolute', left: slotX(j), top: size * 0.5, opacity: ease(f, h[1], 6), transform: `scale(${p})` }}>
                  <HandIcon size={sz} color={h[0] === 'g' ? HG : HY} />
                </div>
              );
            })}
            {(t.rings ?? []).map(([col, s, flash, e], j) => {
              if (f < s || f >= (e ?? INF)) return null;
              return <div key={j} style={{ position: 'absolute', inset: -4, borderRadius: size * 0.18 + 3, border: `${Math.max(4, size * 0.055)}px solid ${col}`, opacity: ease(f, s, 8) * (flash ? FLASH(f, s) : 1), boxSizing: 'border-box' }} />;
            })}
          </div>
        );
      })}
    </div>
  );
};

const GX = 1180, GY = 170, GS = 96, GG = 16;
const gpos = (i: number, cols = 5, x0 = GX, y0 = GY, s = GS, g = GG): [number, number] => [x0 + (i % cols) * (s + g), y0 + Math.floor(i / cols) * (s + g)];
/** A hand icon flying (eased, with a little hop) from `from` to `to`, shrinking to `size2`; gone on arrival (the tile draws its own hand then). */
const Fly: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; size: number; size2: number; color: string }> = ({ from, to, start, dur = 16, size, size2, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const p = ease(f, start, dur);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p - Math.sin(Math.PI * p) * 40 }}>
      <HandIcon size={size + (size2 - size) * ease(f, start + dur * 0.6, dur * 0.4)} color={color} />
    </div>
  );
};
const HandAt: React.FC<{ x: number; y: number; size: number; color: string; start: number; end?: number; glow?: number }> = ({ x, y, size, color, start, end = INF, glow }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = glow !== undefined && f >= glow ? 6 + 10 * Math.sin((f - glow) / 5) ** 2 : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)), transform: `scale(${Math.min(1.15, pop(f, start))})`, filter: g ? `drop-shadow(0 0 ${g}px ${AMB})` : undefined }}>
      <HandIcon size={size} color={color} />
    </div>
  );
};

// ---------- the Venn (equal circles: sizes never encode 15 / 12 / 10) ----------
const VR = 230;
const VC: [number, number][] = [[820, 380], [1100, 380], [960, 620]];
const Venn: React.FC<{ cx: number; cy: number; s: number; kinds: number[]; nums?: number[]; numAt?: number[]; q?: number; qSize?: number; up?: number; start?: number; ls?: number; hideLabels?: boolean }> = ({
  cx, cy, s, kinds, nums = [], numAt = [], q, qSize = 110, up, start = 0, ls = 1, hideLabels = false,
}) => {
  const f = useCurrentFrame();
  const P = (px: number, py: number): [number, number] => [cx + (px - 960) * s, cy + (py - 460) * s];
  const anchors: [number, number, string][] = [[900, 105, 'r'], [1020, 105, 'l'], [1215, 790, 'l']];
  const o = ease(f, start, 10);
  const qs = q === undefined ? 0 : ease(f, q, 10);
  const grow = up === undefined ? 0 : ease(f, up, 20);
  const pulse = 1 + 0.07 * Math.sin(f / 7);
  const [qx, qy] = P(960, 460);
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
        {VC.map(([x, y], i) => {
          const [px, py] = P(x, y);
          return <circle key={i} cx={px} cy={py} r={VR * s} fill={ICOL[kinds[i]]} fillOpacity={0.17} stroke={ICOL[kinds[i]]} strokeWidth={Math.max(6, 9 * s)} />;
        })}
      </svg>
      {!hideLabels && VC.map((_, i) => {
        const [ax, ay, al] = anchors[i];
        const [px, py] = P(ax, ay);
        const ic = 70 * ls;
        const shown = nums[i] !== undefined && f >= (numAt[i] ?? 0);
        return (
          <div key={i} style={{ position: 'absolute', left: px, top: py - ic / 2 - 6, transform: `translateX(${al === 'r' ? '-100%' : '0'})`, display: 'flex', alignItems: 'center', gap: 10, opacity: o, whiteSpace: 'nowrap' }}>
            <Icon k={kinds[i]} size={ic} />
            {nums[i] !== undefined && <span style={{ fontSize: 62 * ls, fontWeight: 900, opacity: shown ? ease(f, numAt[i] ?? 0, 10) : 0, transform: `scale(${shown ? 0.85 + 0.15 * ease(f, numAt[i] ?? 0, 12) : 0.85})` }}>{nums[i]}</span>}
          </div>
        );
      })}
      {q !== undefined && (
        <div style={{ position: 'absolute', left: qx, top: qy, transform: `translate(-50%, -50%) scale(${qs * pulse * (1 + 0.55 * grow)})`, fontSize: qSize * Math.max(0.5, s), fontWeight: 900, color: C.ink, lineHeight: 1, opacity: qs }}>?</div>
      )}
      {up !== undefined && f >= up && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: grow }}>
          <g stroke={OK} strokeWidth={9} strokeLinecap="round" fill="none">
            <line x1={qx + 80 * Math.max(0.6, s) + 20} y1={qy + 40 - grow * 0} x2={qx + 80 * Math.max(0.6, s) + 20} y2={qy - 60} />
            <path d={`M ${qx + 80 * Math.max(0.6, s) + 2} ${qy - 40} L ${qx + 80 * Math.max(0.6, s) + 20} ${qy - 66} L ${qx + 80 * Math.max(0.6, s) + 38} ${qy - 40}`} />
          </g>
        </svg>
      )}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const atm = wf(scene, 0, 'how big');
  return (
    <>
      <Venn cx={960} cy={460} s={1} kinds={[0, 1, 2]} q={4} />
      <Label x={60} y={132} center={false} start={4} size={52} weight={900} color={C.primary}>Mrs. Patel's class</Label>
      <Chip x={1030} y={428} start={atm} color={VIO} size={56}>how big?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const [p3, p4, p6, p10, p12] = sq(scene, 3, 'three four six ten twelve', 'all three');
  const nm = [wf(scene, 1, 'fifteen like'), wf(scene, 1, 'twelve like'), wf(scene, 1, 'ten like')];
  return (
    <>
      <Venn cx={960 + 560 * k} cy={460 + 20 * k} s={1 - 0.4 * k} kinds={[0, 1, 2]} nums={[15, 12, 10]} numAt={nm} q={0} ls={0.9} />
      <QCard w={1120} sz={48} start={22} m={[wf(scene, 1, 'twenty five'), nm[0], nm[1], nm[2], wf(scene, 2, 'at least one'), wf(scene, 3, 'largest possible')]} />
      <ChoiceRow x={60} y={650} size={54} start={22} pulses={[p3, p4, p6, p10, p12]} />
    </>
  );
};

// ---------- asked ----------
const MiniTile: React.FC<{ x: number; y: number; st: [number, number][]; start: number; zero?: number }> = ({ x, y, st, start, zero }) => (
  <>
    <TileGrid x={x} y={y} cols={1} size={96} gap={0} start={start} tiles={[{ st, rings: zero !== undefined ? [[RED, zero]] : [] }]} />
    <Strike x={x - 6} y={y + 44} w={108} start={zero ?? INF} />
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const one = wf(scene, 0, 'one fruit');
  const two = wf(scene, 0, 'like two');
  const all = wf(scene, 0, 'like all three');
  const zero = wf(scene, 0, 'nobody likes zero');
  const L2 = at(scene, 1);
  const TY = 495;
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={395} size={48} />
      <MiniTile x={80} y={TY} start={one} st={[[0, one + 4]]} />
      <Label x={128} y={TY + 104} start={one} size={50}>1 fruit</Label>
      <MiniTile x={330} y={TY} start={two} st={[[0, two + 4], [1, two + 10]]} />
      <Label x={378} y={TY + 104} start={two} size={50}>2 fruits</Label>
      <MiniTile x={580} y={TY} start={all} st={[[0, all + 4], [1, all + 10], [2, all + 16]]} />
      <Label x={628} y={TY + 104} start={all} size={50}>all 3</Label>
      <MiniTile x={900} y={TY} start={zero} st={[]} zero={zero + 6} />
      <Label x={948} y={TY + 104} start={zero} size={50} color={RED}>zero: not allowed</Label>
      <Venn cx={1560} cy={650} s={0.42} kinds={[0, 1, 2]} nums={[15, 12, 10]} numAt={[0, 0, 0]} q={0} up={L2 + 10} ls={0.85} />
      <TRow x={80} y={705} start={L2 + 30} size={50} color={C.primary}>Make the all-3 group as BIG as possible</TRow>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={140} />
    <ChoiceRow x={60} y={620} size={54} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const SX = 100;
const ST = (k: number, s: number): [number, number] => [k, s];
/** A tile group helper: set the same three stickers on tile i at frame s. */
const triple = (t: Tile, s: number, kinds = [0, 1, 2]) => { t.st = kinds.map((k) => ST(k, s)); };
const CHX = (i: number) => SX + 75 + i * 172; // centre of choice chip i (letters off, cw 150)

// ---------- solution 1: test from the top ----------
const SolTop: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const tiles = mkTiles(25);
  const trip = wf(scene, 2, 'ten all');
  for (let i = 0; i < 10; i++) triple(tiles[i], trip + i * 3);
  const amb = wf(scene, 4, 'other fifteen');
  const sing = wf(scene, 5, 'seven stickers');
  [0, 0, 0, 0, 0, 1, 1].forEach((k, j) => { tiles[10 + j].st = [ST(k, sing + j * 5)]; });
  const fl = sing + 7 * 5 + 4;
  for (let i = 10; i < 25; i++) tiles[i].rings = [[AMB, amb + (i - 10)]];
  for (let i = 17; i < 25; i++) tiles[i].rings = [...(tiles[i].rings ?? []), [RED, fl, true]];
  return (
    <>
      <TileGrid x={GX} y={GY} cols={5} size={GS} gap={GG} tiles={tiles} />
      <ChoiceRow x={SX} y={758} size={48} letters={false} marks={{ red: { 4: wf(scene, 1, 'twelve'), 3: wf(scene, 5, 'cover') } }} />
      {/* L1 */}
      <Label x={CHX(4)} y={650} end={L3} start={wf(scene, 0, 'test the')} size={50}>test from the top</Label>
      <Arrow x1={CHX(4)} y1={716} x2={CHX(4)} y2={752} end={L3} start={wf(scene, 0, 'biggest')} />
      {/* L2 */}
      <TRow x={SX} y={170} start={wf(scene, 1, 'only ten')} size={52}>
        all 3: at most <span style={{ fontSize: 62, fontWeight: 900 }}>10</span> <Icon k={2} size={58} /> fans
      </TRow>
      {/* L3 */}
      <EqSplit x={SX} y={265} parts={[[T`10\;\times`, wf(scene, 2, 'try ten', 1)], [T`3\;=`, wf(scene, 2, 'three each')], [T`30`, wf(scene, 2, 'each thirty', 1)], [<span key="v">stickers</span>, wf(scene, 2, 'each thirty', 1)]]} gap={12} />
      <TRow x={SX} y={560} start={wf(scene, 2, 'one sticker')} size={50} color={C.muted}>1 sticker = 1 fruit a student likes</TRow>
      {/* L4 */}
      <EqSplit x={SX} y={360} parts={[[T`15\;+`, wf(scene, 3, 'fifteen plus')], [T`12\;+`, wf(scene, 3, 'plus twelve', 1)], [T`10\;=`, wf(scene, 3, 'plus ten', 1)], [T`37`, wf(scene, 3, 'thirty seven')], [<span key="v">stickers</span>, wf(scene, 3, 'thirty seven')]]} gap={12} />
      {/* L5 */}
      <EqSplit x={SX} y={455} parts={[[T`37\;-`, wf(scene, 4, 'thirty seven')], [T`30\;=`, wf(scene, 4, 'minus thirty', 1)], [T`7`, wf(scene, 4, 'only seven', 1)], [<span key="v">stickers left</span>, wf(scene, 4, 'only seven', 1)]]} gap={12} />
      <Chip x={GX + 272} y={728} center start={amb} color={AMB} soft size={50}>15 students</Chip>
      {/* L6 */}
      <TRow x={SX} y={650} start={wf(scene, 5, 'fifteen students')} size={50} color={RED}>7 stickers, 15 students: no!</TRow>
    </>
  );
};

// ---------- solution 1: try seven, then six ----------
const SolSeven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const tiles = mkTiles(25);
  const t7 = wf(scene, 1, 'seven times');
  for (let i = 0; i < 7; i++) triple(tiles[i], t7 + i * 3);
  const s16 = wf(scene, 1, 'sixteen stickers');
  [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2].forEach((k, j) => { tiles[7 + j].st = [ST(k, s16 + j * 2)]; });
  const few = wf(scene, 1, 'too few');
  for (const i of [23, 24]) tiles[i].rings = [[RED, few, true]];
  const six = wf(scene, 3, 'six');
  const end = lineEnd(scene, 3);
  return (
    <>
      <TileGrid x={GX} y={GY} cols={5} size={GS} gap={GG} tiles={tiles} dim={1 - 0.85 * ease(f, L4, 10)} />
      <ChoiceRow x={SX} y={758} size={48} letters={false} marks={{ red: { 3: 0, 4: 0 }, green: six }} />
      {/* L1 */}
      <Chip x={440} y={650} start={wf(scene, 0, 'check seven')} end={L3} color={VIO} size={52}>check 7</Chip>
      <Arrow x1={CHX(3) - 30} y1={752} x2={612} y2={722} start={wf(scene, 0, 'before trying')} end={L3} />
      {/* L2 */}
      <EqSplit x={SX} y={170} parts={[[T`7 \times 3 =`, t7], [T`21`, wf(scene, 1, 'twenty one')], [<span key="v">stickers</span>, wf(scene, 1, 'twenty one')]]} />
      <EqSplit x={SX} y={265} parts={[[T`37 - 21 =`, wf(scene, 1, 'that leaves')], [T`16`, s16], [<span key="v">stickers</span>, s16]]} />
      <EqSplit x={SX} y={360} parts={[[T`25 - 7 =`, wf(scene, 1, 'for eighteen')], [T`18`, wf(scene, 1, 'eighteen')], [<span key="v">students</span>, wf(scene, 1, 'eighteen')]]} />
      <Chip x={GX + 272} y={728} center start={few} end={L4} color={RED} size={50}>too few</Chip>
      {/* L3 */}
      <TRow x={SX} y={470} start={wf(scene, 2, 'anything bigger')} size={50} color={RED}>bigger than 7:</TRow>
      <TRow x={SX} y={530} start={wf(scene, 2, 'even fewer')} size={50} color={RED}>even fewer stickers left</TRow>
      {/* L4 */}
      <Confetti x={GX + 272} y={420} start={L4} seed={6} />
      <Badge x={GX + 272} y={430} value="6" start={L4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 1: build six ----------
const SolBuild: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const tiles = mkTiles(25);
  const t6 = wf(scene, 0, 'six times');
  for (let i = 0; i < 6; i++) triple(tiles[i], t6 + i * 3);
  const s19 = wf(scene, 1, 'nineteen students');
  const tri = wf(scene, 2, 'six like');
  const ap = wf(scene, 2, 'nine like');
  const ba = wf(scene, 2, 'six only', 0, 0, 0);
  const ch = wf(scene, 2, 'four only');
  for (let i = 6; i < 25; i++) {
    const k = i < 15 ? 0 : i < 21 ? 1 : 2;
    tiles[i].st = [ST(k, s19 + (i - 6) * 3)];
    tiles[i].tint = [TINT[k], k === 0 ? ap : k === 1 ? ba : ch];
  }
  for (let i = 0; i < 6; i++) tiles[i].tint = [TRI, tri];
  const lg = (x: number, start: number, icons: number[], n: number, col: string) => (
    <Chip key={x} x={x} y={730} start={start} color={col} soft size={48}>
      {icons.map((k) => <Icon key={k} k={k} size={46} />)}
      {n}
    </Chip>
  );
  const chk = (y: number, tex: string, ic: number, s0: number, s1: number, tot: string) => (
    <EqSplit x={SX} y={y} parts={[[tex, s0], [tot, s1], [<Icon key="i" k={ic} size={56} />, s1], [<Tick key="t" size={50} />, s1 + 14]]} />
  );
  return (
    <>
      <TileGrid x={GX} y={GY} cols={5} size={GS} gap={GG} tiles={tiles} />
      {/* L1 */}
      <EqSplit x={SX} y={170} end={L4} parts={[[T`6 \times 3 =`, t6], [T`18`, wf(scene, 0, 'eighteen stickers')], [<span key="v">stickers</span>, wf(scene, 0, 'eighteen stickers')]]} />
      <EqSplit x={SX} y={265} end={L4} parts={[[T`37 - 18 =`, wf(scene, 0, 'thirty seven')], [T`19`, wf(scene, 0, 'is nineteen', 1)], [<span key="v">stickers left</span>, wf(scene, 0, 'is nineteen', 1)]]} />
      {/* L2 */}
      <EqSplit x={SX} y={360} end={L4} parts={[[T`25 - 6 =`, wf(scene, 1, 'twenty five')], [T`19`, wf(scene, 1, 'nineteen students')], [<span key="v">students</span>, wf(scene, 1, 'nineteen students')]]} />
      <TRow x={SX} y={460} start={wf(scene, 1, 'exactly one')} end={L4} size={52} color={OK}>one sticker each: exactly enough!</TRow>
      {/* L3 */}
      {lg(1080, tri, [0, 1, 2], 6, OK)}
      {lg(1372, ap, [0], 9, AP)}
      {lg(1536, ba, [1], 6, '#c9a30a')}
      {lg(1700, ch, [2], 4, CH)}
      {/* L4 */}
      {chk(170, T`6 + 9 =`, 0, wf(scene, 3, 'fifteen apple', 0, -10), wf(scene, 3, 'fifteen apple'), T`15`)}
      {chk(265, T`6 + 6 =`, 1, wf(scene, 3, 'twelve banana', 0, -10), wf(scene, 3, 'twelve banana'), T`12`)}
      {chk(360, T`6 + 4 =`, 2, wf(scene, 3, 'ten cherry', 0, -10), wf(scene, 3, 'ten cherry'), T`10`)}
      <EqSplit x={SX} y={455} parts={[[T`6 + 9 + 6 + 4 =`, wf(scene, 3, 'and twenty', 1, -10)], [T`25`, wf(scene, 3, 'twenty five')], [<span key="v">students</span>, wf(scene, 3, 'twenty five')], [<Tick key="t" size={50} />, wf(scene, 3, 'twenty five', 0, 24)]]} />
    </>
  );
};

// ---------- solution 2: bonus hands ----------
const PILE = (j: number): [number, number] => [SX + (j % 6) * 66, 430 + Math.floor(j / 6) * 72];
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L7 = at(scene, 6);
  const tiles = mkTiles(25);
  const g0 = wf(scene, 1, 'every student');
  for (let i = 0; i < 25; i++) tiles[i].hd = [['g', g0 + i * 3]];
  const fly0 = wf(scene, 4, 'every bonus');
  const arr = (k: number) => fly0 + k * 9 + 16;
  for (let i = 0; i < 6; i++) {
    const a = arr(i);
    triple(tiles[i], a);
    tiles[i].hd = [['g', g0 + i * 3], ['y', a + 3], ['y', a + 6]];
  }
  const z = wf(scene, 0, 'raising');
  const zoom: Tile = { st: [ST(0, wf(scene, 0, 'each student')), ST(1, wf(scene, 0, 'each student', 0, 6)), ST(2, wf(scene, 0, 'each student', 0, 12))], hd: [['g', z + 4], ['y', z + 16], ['y', z + 28]] };
  const twelve = wf(scene, 2, 'twelve bonus');
  const tfly = (j: number): [number, number] => {
    const [tx, ty] = gpos(Math.floor(j / 2));
    const sz = GS * 0.29, pad = (GS - 3 * sz) / 4;
    return [tx + pad + (1 + (j % 2)) * (sz + pad), ty + GS * 0.5];
  };
  const mini = (y: number, start: number, n: number, text: string, ts: number) => (
    <>
      <TileGrid x={SX} y={y} cols={1} size={96} gap={0} start={start} end={L7} tiles={[{ st: [0, 1, 2].slice(0, n).map((k) => ST(k, start + 4 + k * 6)), hd: [['g', start + 8], ['y', start + 16], ...(n === 3 ? [['y', start + 24] as [string, number]] : [])] }]} />
      <TRow x={SX + 130} y={y + 20} start={ts} end={L7} size={50}>{text}</TRow>
    </>
  );
  return (
    <>
      <TileGrid x={GX} y={GY} cols={5} size={GS} gap={GG} tiles={tiles} />
      {/* L1 */}
      <TileGrid x={330} y={260} cols={1} size={300} gap={0} start={wf(scene, 0, 'picture')} end={at(scene, 1) + 6} tiles={[zoom]} />
      {/* L2 */}
      <Chip x={SX} y={160} start={wf(scene, 1, 'thirty seven')} end={L5} color={HY} soft size={56}>37 <HandIcon size={56} color={C.ink} /> hands</Chip>
      <TRow x={SX} y={265} start={wf(scene, 1, 'twenty five')} end={L5} size={52}>25 <HandIcon size={52} color={HG} /> first hands</TRow>
      {/* L3 */}
      <EqSplit x={SX} y={350} end={L5} parts={[[T`37 - 25 =`, wf(scene, 2, 'thirty seven')], [T`12`, twelve], [<span key="v">bonus hands</span>, twelve]]} />
      {Array.from({ length: 12 }, (_, j) => (
        <HandAt key={j} x={PILE(j)[0]} y={PILE(j)[1]} size={56} color={HY} start={twelve + j * 3} end={fly0 + Math.floor(j / 2) * 9 + (j % 2) * 3} />
      ))}
      {/* L4 */}
      {mini(600, wf(scene, 3, 'likes two'), 2, 'likes 2: 1 bonus hand', wf(scene, 3, 'one bonus'))}
      {mini(720, wf(scene, 3, 'likes all three'), 3, 'likes all 3: 2 bonus hands', wf(scene, 3, 'has two'))}
      {/* L5 */}
      {Array.from({ length: 12 }, (_, j) => (
        <Fly key={j} from={PILE(j)} to={tfly(j)} start={fly0 + Math.floor(j / 2) * 9 + (j % 2) * 3} dur={16} size={56} size2={GS * 0.29} color={HY} />
      ))}
      <EqSplit x={SX} y={170} end={L7} parts={[[T`12 \div 2 =`, wf(scene, 4, 'two each')], [T`6`, wf(scene, 4, 'six students')], [<span key="v">students</span>, wf(scene, 4, 'six students')]]} lastColor={OK} />
      {/* L6 */}
      <EqSplit x={SX} y={265} end={L7} ts={50} gap={12} parts={[[<span key="a">6 is less than</span>, wf(scene, 5, 'six is')], [<>10 <Icon k={2} size={54} /> fans <Tick size={48} /></>, wf(scene, 5, 'ten cherry')]]} />
      {/* L7 */}
      <Chip x={SX} y={250} start={wf(scene, 6, 'when would')} color={VIO} size={56}>When to use it</Chip>
      <Label x={SX} y={350} w={1060} center={false} start={wf(scene, 6, 'when the')} size={50}>groups add up to more than the class</Label>
      <Label x={SX} y={440} w={1060} center={false} start={wf(scene, 6, 'overlap', 0, -30)} size={50} color={C.primary}>and you want the most overlap</Label>
    </>
  );
};

// ---------- traps ----------
const TC: React.FC<{ x: number; y: number; start: number; dimAt?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, dimAt = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - 0.5 * ease(f, dimAt, 10)) }}>
      {children}
    </div>
  );
};
const Head: React.FC<{ start: number; color?: string; children: React.ReactNode }> = ({ start, color = RED, children }) => (
  <Label x={30} y={14} center={false} start={start} size={60} weight={900} color={color}>{children}</Label>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const e0 = L(0), d0 = L(1), b0 = L(2), a0 = L(4);
  // card D mini grid
  const dt = mkTiles(25);
  const tri = wf(scene, 1, 'ten all', 0);
  const sg = wf(scene, 1, 'seven stickers');
  const em = wf(scene, 1, 'fifteen students');
  for (let i = 0; i < 25; i++) {
    if (i < 10) dt[i].tint = [TRI, tri + i * 2];
    else if (i < 17) dt[i].tint = ['rgba(60,131,246,0.25)', sg + (i - 10) * 3];
    else dt[i].rings = [[RED, em, true]];
  }
  const b4 = wf(scene, 3, 'only two');
  const stampB = ease(f, a0, 10);
  return (
    <>
      <TC x={60} y={140} start={e0} dimAt={d0}>
        <Head start={wf(scene, 0, 'twelve')}>E · 12</Head>
        <TRow x={30} y={96} start={wf(scene, 0, 'banana count')} size={50}>12 = <Icon k={1} size={54} /> count</TRow>
        <TRow x={30} y={170} start={wf(scene, 0, 'only ten')} size={50}>but only 10 like <Icon k={2} size={54} /></TRow>
        <Strike x={26} y={36} w={170} start={wf(scene, 0, 'too many')} />
      </TC>
      <TC x={980} y={140} start={d0} dimAt={b0}>
        <Head start={d0}>D · 10</Head>
        <TRow x={30} y={96} start={wf(scene, 1, 'cherry count')} size={50}>10 = <Icon k={2} size={54} /> count</TRow>
        <Label x={30} y={170} w={500} center={false} start={em} size={50}>7 stickers for 15 students</Label>
        <TileGrid x={600} y={60} cols={5} size={40} gap={6} tiles={dt} />
        <Strike x={26} y={36} w={170} start={wf(scene, 1, 'just seven')} />
      </TC>
      <TC x={60} y={490} start={b0} dimAt={INF} color={f >= a0 ? AMB : RED}>
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.8 * stampB }}>
          <Head start={wf(scene, 2, 'four')}>B · 4</Head>
          <TRow x={30} y={86} start={wf(scene, 2, 'three per')} size={50}>3 bonus hands each</TRow>
          <EqSplit x={30} y={146} parts={[[T`12\;\div\;3\;=`, wf(scene, 2, 'three per')], [T`4`, wf(scene, 2, 'per student')]]} gap={12} />
          <Strike x={26} y={112} w={430} start={b4} />
          <Strike x={26} y={186} w={250} start={b4} />
          <EqSplit x={30} y={224} parts={[[T`12 \div 2`, b4 + 6]]} color={C.ink} />
          <div style={{ position: 'absolute', left: 525, top: 80, width: 335, height: 230, boxSizing: 'border-box', borderRadius: 24, border: `4px solid ${C.line}`, background: '#fff', opacity: ease(f, b4, 10) }}>
            <div style={{ position: 'absolute', left: 14, top: 24 }}><HandIcon size={88} color={HG} /></div>
            <div style={{ position: 'absolute', left: 124, top: 24 }}><HandIcon size={88} color={HY} /></div>
            <div style={{ position: 'absolute', left: 224, top: 24 }}><HandIcon size={88} color={HY} /></div>
            <div style={{ position: 'absolute', left: 109, top: 20, width: 4, height: 190, background: '#b8bfcc', opacity: ease(f, b4, 10) }} />
            <Label x={58} y={128} start={b4 + 4} size={48} color="#8a909c">first</Label>
            <Label x={221} y={128} start={b4 + 8} size={48} color="#c98a00">bonus ×2</Label>
          </div>
        </div>
        <Chip x={200} y={18} start={a0} color={AMB} size={50}>possible, not largest</Chip>
      </TC>
      <TC x={980} y={490} start={a0} color={AMB}>
        <Head start={a0} color={AMB}>A · 3</Head>
        <Chip x={30} y={96} start={a0 + 8} color={AMB} size={50}>possible, not largest</Chip>
        <Chip x={30} y={200} start={wf(scene, 4, 'six can too', 0, -2)} color={OK} size={56}>
          C · 6 <span style={{ fontSize: 50 }}>the largest</span>
        </Chip>
      </TC>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ m?: number[] }> = ({ m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: 60, top: 140, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      A club has {mk(g(0), '32 kids')}. {mk(g(1), '20 play soccer')}, {mk(g(2), '15 swim')}, {mk(g(3), '14 dance')}. Every kid does {mk(g(4), 'at least one')}. What is {mk(g(5), 'the largest possible number')} who do all three?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const n = [wf(scene, 0, 'twenty play'), wf(scene, 0, 'fifteen swim'), wf(scene, 0, 'fourteen dance')];
  return (
    <>
      <VCard m={[wf(scene, 0, 'thirty two'), n[0], n[1], n[2], wf(scene, 1, 'at least one'), wf(scene, 1, 'largest possible')]} />
      <Venn cx={1520} cy={500} s={0.6} kinds={[3, 4, 5]} nums={[20, 15, 14]} numAt={n} q={0} ls={0.9} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VX = 1180, VY = 200, VS = 72, VG = 12;
const vpos = (i: number) => gpos(i, 8, VX, VY, VS, VG);
const VPILE = (j: number): [number, number] => [VX + (j < 9 ? j : j - 9) * 62, j < 9 ? 570 : 630];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const tiles = mkTiles(32);
  const g0 = wf(scene, 1, 'thirty two');
  for (let i = 0; i < 32; i++) tiles[i].hd = [['g', g0 + i * 2]];
  const lone = wf(scene, 3, 'that last');
  const arrive = lone + 20;
  tiles[8].st = [ST(3, arrive), ST(4, arrive)];
  tiles[8].hd = [['g', g0 + 16], ['y', arrive + 4]];
  const e8 = wf(scene, 6, 'eight do');
  for (let i = 0; i < 8; i++) triple(tiles[i], e8 + i * 4, [3, 4, 5]);
  const sb = wf(scene, 5, 'sixteen bonus');
  const FD = 16;
  const pk = (j: number): [number, number] => { const idx = j < 8 ? j : j - 1; return [Math.floor(idx / 2), idx % 2]; };
  const fstart = (j: number) => { const [k, m] = pk(j); return sb + k * 5 + m * 2; };
  for (let i = 0; i < 8; i++) tiles[i].hd = [['g', g0 + i * 2], ['y', sb + i * 5 + FD], ['y', sb + i * 5 + 2 + FD]];
  const s11 = wf(scene, 7, 'eleven only');
  const s6a = wf(scene, 7, 'six only swim');
  const s6b = wf(scene, 7, 'six only dance');
  for (let i = 9; i < 32; i++) {
    const k = i < 20 ? 3 : i < 26 ? 4 : 5;
    const s0 = k === 3 ? s11 + (i - 9) * 2 : k === 4 ? s6a + (i - 20) * 3 : s6b + (i - 26) * 3;
    tiles[i].st = [ST(k, s0)];
    tiles[i].tint = [TINT[k], s0];
  }
  const p0 = wf(scene, 1, 'seventeen bonus');
  const pairs = sq(scene, 2, 'takes');
  const ring = (j: number) => {
    const a = j < 4 ? 2 * j : 9 + 2 * (j - 4);
    const [x, y] = VPILE(a);
    return { x: x - 5, y: y - 8 };
  };
  const t17 = wf(scene, 2, 'seventeen is');
  const [vx, vy] = vpos(8);
  const sz = VS * 0.29, pad = (VS - 3 * sz) / 4;
  const toLone: [number, number] = [vx + pad + 1 * (sz + pad), vy + VS * 0.5];
  const legend = (x: number, s: number, k: number, n: number) => (
    <Chip key={k} x={x} y={570} start={s} color={ICOL[k]} soft size={52}><Icon k={k} size={52} />{n}</Chip>
  );
  return (
    <>
      <TileGrid x={VX} y={VY} cols={8} size={VS} gap={VG} tiles={tiles} />
      {/* L1 */}
      <EqSplit x={SX} y={170} end={L6} parts={[[T`20\;+`, wf(scene, 0, 'twenty plus')], [T`15\;+`, wf(scene, 0, 'plus fifteen', 1)], [T`14\;=`, wf(scene, 0, 'plus fourteen', 1)], [T`49`, wf(scene, 0, 'forty nine')], [<span key="v">hands</span>, wf(scene, 0, 'forty nine')]]} gap={12} />
      {/* L2 */}
      <EqSplit x={SX} y={265} end={L6} parts={[[T`32`, g0], [<span key="v">first hands</span>, g0]]} />
      <EqSplit x={SX} y={360} end={L6} parts={[[T`49 - 32 =`, wf(scene, 1, 'forty nine minus')], [T`17`, p0], [<span key="v">bonus hands</span>, p0]]} />
      {Array.from({ length: 17 }, (_, j) => (
        <HandAt key={j} x={VPILE(j)[0]} y={VPILE(j)[1]} size={48} color={HY} start={p0 + j * 2} end={j === 8 ? lone : fstart(j)} glow={j === 8 ? wf(scene, 2, 'left over') : undefined} />
      ))}
      {/* L3 */}
      {Array.from({ length: 8 }, (_, j) => {
        const r = ring(j);
        return <Win key={j} from={pairs[0] + j * 8} to={L4}><div style={{ position: 'absolute', left: r.x, top: r.y, width: 118, height: 64, boxSizing: 'border-box', borderRadius: 30, border: `4px solid ${AMB}` }} /></Win>;
      })}
      <EqSplit x={SX} y={455} end={L6} ts={52} gap={12} parts={[[<span key="a">17 is odd:</span>, t17], [<span key="b">1 left over</span>, wf(scene, 2, 'one bonus')]]} />
      {/* L4 */}
      <Fly from={VPILE(8)} to={toLone} start={lone} dur={20} size={48} size2={sz} color={HY} />
      {Array.from({ length: 17 }, (_, j) => {
        if (j === 8) return null;
        const [k, m] = pk(j);
        const [tx, ty] = vpos(k);
        return <Fly key={`f${j}`} from={VPILE(j)} to={[tx + pad + (1 + m) * (sz + pad), ty + VS * 0.5]} start={fstart(j)} dur={FD} size={48} size2={sz} color={HY} />;
      })}
      {/* L5 */}
      <Confetti x={520} y={700} start={L5} seed={8} />
      <Badge x={520} y={700} value="8" start={L5} end={L6} />
      <Chime start={lineEnd(scene, 4)} />
      {/* L6 */}
      <Win from={L6} to={L8}>
        <EqSplit x={SX} y={170} parts={[[T`8 \times 2 =`, wf(scene, 5, 'eight kids')], [T`16`, wf(scene, 5, 'sixteen bonus')]]} />
        <EqSplit x={SX} y={265} parts={[[T`16 + 1 =`, wf(scene, 5, 'plus one')], [T`17`, wf(scene, 5, 'for the kid')]]} />
        <EqSplit x={SX} y={360} parts={[[T`9 \times 2 =`, wf(scene, 5, 'nine kids')], [T`${rc('18 > 17')}`, wf(scene, 5, 'eighteen')]]} />
        <Chip x={760} y={366} start={wf(scene, 5, 'too many')} color={RED} size={50}>too many</Chip>
      </Win>
      {/* L7 */}
      <TRow x={SX} y={470} start={e8} size={52}>
        <Icon k={3} size={52} /><Icon k={4} size={52} /><Icon k={5} size={52} /> <span style={{ fontSize: 62, fontWeight: 900 }}>8</span> do all 3
      </TRow>
      {/* L8 */}
      {([
        [170, T`20-8-1\;=`, T`11`, 3, s11],
        [265, T`15-8-1\;=`, T`6`, 4, s6a],
        [360, T`14-8\;=`, T`6`, 5, s6b],
      ] as [number, string, string, number, number][]).map(([y, eq, v, k, st]) => (
        <EqSplit key={y} x={SX} y={y} size={60} gap={12} parts={[[eq, Math.max(L8, st - 8)], [v, st], [<Icon key="i" k={k} size={56} />, st]]} />
      ))}
      <EqSplit x={SX} y={570} gap={12} parts={[[T`8+1\;+`, s11 - 18], [T`11\;+`, s11], [T`6\;+`, s6a], [T`6\;=`, s6b], [T`32`, wf(scene, 7, 'thirty two')], [<Tick key="t" size={50} />, wf(scene, 7, 'thirty two', 0, 16)]]} lastColor={OK} />
      {legend(VX, s11, 3, 11)}
      {legend(VX + 200, s6a, 4, 6)}
      {legend(VX + 400, s6b, 5, 6)}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const hd: Tile = { st: [ST(0, 4), ST(1, 10), ST(2, 16)], hd: [['g', wf(scene, 0, 'one first')], ['y', wf(scene, 0, 'bonus hands')], ['y', wf(scene, 0, 'bonus hands', 0, 12)]] };
  return (
    <>
      <TileGrid x={260} y={250} cols={1} size={300} gap={0} end={L2} tiles={[hd]} />
      <Label x={680} y={250} w={1150} center={false} start={wf(scene, 0, 'everyone raises')} end={L2} size={62} weight={900}>Everyone raises one first hand.</Label>
      <Label x={680} y={400} w={1150} center={false} start={wf(scene, 0, 'rest of')} end={L2} size={62} weight={900} color={C.amber}>The rest are bonus hands.</Label>
      <Label x={SX} y={230} w={1700} center={false} start={wf(scene, 1, 'to make')} end={L3 + 400} size={62} weight={900} color={C.primary}>Biggest all-3 group:</Label>
      <Label x={SX} y={330} w={1700} center={false} start={wf(scene, 1, 'give it')} end={L3 + 400} size={62} weight={800}>give it the bonus hands</Label>
      <Chip x={SX} y={440} start={wf(scene, 1, 'two per')} end={L3 + 400} color={VIO} soft size={58}>2 per student</Chip>
      <Label x={SX} y={560} w={1700} center={false} start={wf(scene, 1, 'check the')} end={L3 + 400} size={62} weight={800}>then check the counts</Label>
      <SignOff start={at(scene, 2, 0.1)} text={`Ask your family which fruits they like, and tally the hands. Enjoy\u00a0your\u00a0snack!`} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-top': SolTop,
  'sol1-seven': SolSeven,
  'sol1-build': SolBuild,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the equal-circle Venn, fruit icons + 15 / 12 / 10, a big "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const cs: [number, number, number][] = [[215, 250, 0], [445, 250, 1], [330, 445, 2]];
  const lab = (x: number, y: number, k: number, n: string) => (
    <div key={k} style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8 }}>
      <Icon k={k} size={76} />
      <span style={{ fontSize: 76, fontWeight: 900 }}>{n}</span>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Biggest', <span key="u" style={{ color: RED }}>Overlap?</span>]}>
      <div style={{ position: 'relative', width: 680, height: 620 }}>
        <svg width={680} height={620} viewBox="0 0 680 620" style={{ position: 'absolute', left: 0, top: 0 }}>
          {cs.map(([x, y, k]) => <circle key={k} cx={x + 10} cy={y} r={150} fill={ICOL[k]} fillOpacity={0.2} stroke={ICOL[k]} strokeWidth={12} />)}
        </svg>
        <div style={{ position: 'absolute', left: 340, top: 322, transform: 'translate(-50%, -50%)', fontSize: 210, fontWeight: 900, color: C.ink, lineHeight: 1 }}>?</div>
        {lab(0, 0, 0, '15')}
        {lab(495, 0, 1, '12')}
        {lab(505, 535, 2, '10')}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void rc;
void gc;
void TINT;
void TRI;
