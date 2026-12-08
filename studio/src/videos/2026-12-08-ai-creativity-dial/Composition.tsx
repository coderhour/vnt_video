import { AbsoluteFill, Audio, getInputProps, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range, mulberry32 } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import { AI, AIPanel, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';

// One file drives the English video and its zh twin (the twin's Composition.tsx is this file with another SLUG).
export const SLUG = '2026-12-08-ai-creativity-dial';
const ZH = SLUG.endsWith('-zh');
const t = (en: string, zh: string) => (ZH ? zh : en);
const FONT = ZH ? ZH_FONT : NUNITO;
const ASSET = SLUG;
const KNOB = staticFile(`${ASSET}/knob.jpg`);
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;

// ---------- data (verify.py) ----------
export const P = [1 / 2, 1 / 3, 1 / 6]; // dragon, cat, toaster
const RUN = 'DCDTDCDDCCTTCCDCCDDDDTTDCDDCCCDDDCCDTCCDCDDDDTDDDDDDCTDDTCDD';
const TALLY = range(60).map((i) => [RUN.slice(0, i + 1).split('D').length - 1, RUN.slice(0, i + 1).split('C').length - 1, RUN.slice(0, i + 1).split('T').length - 1]);
const SLICE: [number, number][] = [[0, 180], [180, 300], [300, 360]];
const LAND = RUN.split('').map((ch, k) => {
  const u = mulberry32(k * 7 + 3)();
  return ch === 'D' ? 35 + u * 25 : ch === 'C' ? 268 + u * 17 : 308 + u * 8; // arrow lands beside the icons, never on a border
});
export const COL = [AI.glow, '#6aa8ff', AI.amber];
const COL_L = [C.primary, C.blue, C.amber];
const WORD = [t('dragon', '龙'), t('cat', '猫'), t('toaster', '烤面包机')];
const PIECE = [t('dragon', '一条龙'), t('cat', '一只猫'), t('toaster', '一台烤面包机')];
const START = t('Once upon a time, there was a', '从前，森林里住着');

// the dial: stops 0, 1/2, 1, 2, 10 evenly spaced (not to scale); T -> shares by p^(1/T), re-shared to add up to 1
const STOPS = ['0', '½', '1', '2', '10'];
const Tof = (i: number) => (i <= 1 ? 0.5 * i : i <= 2 ? 0.5 + 0.5 * (i - 1) : i <= 3 ? 1 + (i - 2) : 2 + 8 * (i - 3));
export const SH = (idx: number) => {
  const T = Math.max(Tof(idx), 0.03);
  const q = P.map((p) => Math.pow(p, 1 / T));
  const s = q.reduce((a, b) => a + b, 0);
  return q.map((v) => v / s);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ang = (idx: number) => -135 + 67.5 * idx;
export const spinTo = (f: number, s: number, d: number, from: number, to: number, turns = 3) => {
  const k = Math.min(1, Math.max(0, (f - s) / d));
  return from + (to + 360 * turns - from) * (1 - Math.pow(1 - k, 3));
};

// ---------- generic bits ----------
/** The "pause" ring without countdown digits (a big number beside the question reads as an answer). y = ring centre. */
const PauseRing: React.FC<{ scene: Scene; seconds: number; x: number; y: number }> = ({ scene, seconds, x, y }) => {
  const f = useCurrentFrame();
  const start = scene.frames - seconds * 30;
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * 30)));
  const R = 130, circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x - 230, top: y - R - 100, width: 460, textAlign: 'center', ...fadeUp(f, 0) }}>
      <div style={{ fontSize: 60, fontWeight: 900, marginBottom: 18 }}>{t('Pause & try it', '暂停，试一试')}<span style={{ color: C.primary }}>!</span></div>
      <svg width={460} height={290} viewBox="-230 -145 460 290">
        <circle r={R} fill={C.card} stroke={C.line} strokeWidth={20} />
        <circle r={R} fill="none" stroke={C.primary} strokeWidth={20} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
        <rect x={-44} y={-52} width={28} height={104} rx={7} fill={C.ink} opacity={0.85} />
        <rect x={16} y={-52} width={28} height={104} rx={7} fill={C.ink} opacity={0.85} />
      </svg>
      {range(seconds).map((i) => (
        <Sequence key={i} from={start + i * 30} durationInFrames={10} layout="none"><Audio src={TICK} volume={0.2} /></Sequence>
      ))}
    </div>
  );
};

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
  x, y, start, end = INF, color, size = 48, center = true, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.18)' }}>{children}</div>
  );
};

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

// ---------- icons (flat, drawn) ----------
const Dragon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M18 52 L4 40 L22 36 Z M82 52 L96 40 L78 36 Z" fill="#1fa86e" />
    <path d="M30 26 L24 6 L42 20 Z M70 26 L76 6 L58 20 Z" fill="#ffd166" />
    <circle cx={50} cy={54} r={34} fill="#2fd18a" />
    <ellipse cx={50} cy={70} rx={22} ry={16} fill="#8af0c0" />
    <circle cx={42} cy={68} r={3.5} fill="#1b6b4a" /><circle cx={58} cy={68} r={3.5} fill="#1b6b4a" />
    <circle cx={37} cy={46} r={8} fill="#fff" /><circle cx={63} cy={46} r={8} fill="#fff" />
    <circle cx={39} cy={47} r={4.5} fill="#1b2a4a" /><circle cx={61} cy={47} r={4.5} fill="#1b2a4a" />
    <path d="M44 80 Q50 85 56 80" stroke="#1b6b4a" strokeWidth={3} fill="none" strokeLinecap="round" />
  </svg>
);
const Cat: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M16 46 L20 10 L44 28 Z M84 46 L80 10 L56 28 Z" fill="#ff9f43" />
    <path d="M23 36 L25 19 L38 29 Z M77 36 L75 19 L62 29 Z" fill="#ffc0cb" />
    <circle cx={50} cy={56} r={36} fill="#ff9f43" />
    <ellipse cx={50} cy={68} rx={17} ry={13} fill="#ffe0bd" />
    <ellipse cx={37} cy={50} rx={7} ry={9} fill="#fff" /><ellipse cx={63} cy={50} rx={7} ry={9} fill="#fff" />
    <ellipse cx={38} cy={51} rx={3.5} ry={6} fill="#1b2a4a" /><ellipse cx={62} cy={51} rx={3.5} ry={6} fill="#1b2a4a" />
    <path d="M45 62 H55 L50 69 Z" fill="#ff6b8b" />
    <path d="M50 69 Q44 77 38 73 M50 69 Q56 77 62 73" stroke="#7a4a1a" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    <path d="M14 62 L32 66 M14 72 L32 70 M86 62 L68 66 M86 72 L68 70" stroke="#7a4a1a" strokeWidth={2.5} strokeLinecap="round" />
  </svg>
);
const Toaster: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={26} y={20} width={20} height={34} rx={5} fill="#f3c27a" stroke="#c98f3e" strokeWidth={2.5} />
    <rect x={54} y={12} width={20} height={42} rx={5} fill="#f3c27a" stroke="#c98f3e" strokeWidth={2.5} />
    <rect x={8} y={44} width={84} height={42} rx={14} fill="#cfd8ea" stroke="#8d9ab8" strokeWidth={3} />
    <rect x={22} y={44} width={56} height={9} rx={4.5} fill="#5b6786" />
    <rect x={12} y={58} width={76} height={5} rx={2.5} fill="#e9eefb" />
    <circle cx={24} cy={74} r={5} fill="#8d9ab8" /><circle cx={40} cy={74} r={5} fill="#8d9ab8" />
    <rect x={82} y={52} width={10} height={9} rx={3} fill="#5b6786" />
    <rect x={16} y={86} width={12} height={6} rx={3} fill="#5b6786" /><rect x={72} y={86} width={12} height={6} rx={3} fill="#5b6786" />
  </svg>
);
const ICONS = [Dragon, Cat, Toaster];
export const Icon: React.FC<{ i: number; size: number }> = ({ i, size }) => { const I = ICONS[i]; return <I size={size} />; };

// ---------- the dial: ONE component (knob photo rotated about its centre + tick arc + labelled stops) ----------
const Knob: React.FC<{ cx: number; cy: number; size: number; idx: number; start?: number; end?: number; labels?: boolean | string[]; lc?: string; fs?: number; arcW?: number; ring?: string }> = ({
  cx, cy, size, idx, start = 0, end = INF, labels = true, lc = '#c9d2ff', fs, arcW, ring,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const box = size * 2;
  const R = size * 0.62;
  const pt = (a: number, r: number) => [box / 2 + r * Math.sin((a * Math.PI) / 180), box / 2 - r * Math.cos((a * Math.PI) / 180)];
  const cur = ang(Math.max(0, Math.min(4, idx)));
  const [x0, y0] = pt(-135, R), [x1, y1] = pt(cur, R);
  const labs = Array.isArray(labels) ? labels : STOPS;
  const font = fs ?? Math.max(38, size * 0.17);
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: cx - box / 2, top: cy - box / 2, width: box, height: box, opacity: o }}>
      <svg width={box} height={box} style={{ position: 'absolute', left: 0, top: 0 }} fontFamily={FONT}>
        {range(21).map((i) => {
          const a = -135 + i * 13.5, major = i % 5 === 0;
          const [ax, ay] = pt(a, R - (major ? size * 0.06 : size * 0.03)), [bx, by] = pt(a, R + (major ? size * 0.06 : size * 0.03));
          return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke={a <= cur + 0.01 ? AI.amber : 'rgba(170,180,255,0.45)'} strokeWidth={major ? size * 0.022 : size * 0.012} strokeLinecap="round" />;
        })}
        {cur > -134.9 && <path d={`M${x0} ${y0} A${R} ${R} 0 ${cur + 135 > 180 ? 1 : 0} 1 ${x1} ${y1}`} fill="none" stroke={AI.amber} strokeWidth={arcW ?? size * 0.035} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 ${size * 0.04}px ${AI.amber})` }} />}
        {labels && labs.map((s, i) => { const [lx, ly] = pt(ang(i), R + size * 0.2); return s ? <text key={i} x={lx} y={ly} textAnchor="middle" dominantBaseline="central" fontSize={font} fontWeight={900} fill={i === Math.round(idx) && Math.abs(idx - Math.round(idx)) < 0.05 ? AI.amber : lc}>{s}</text> : null; })}
      </svg>
      <div style={{ position: 'absolute', left: box / 2 - size / 2, top: box / 2 - size / 2, width: size, height: size, borderRadius: '50%', overflow: 'hidden', boxShadow: `0 8px 30px rgba(0,0,0,0.45)${ring ? `, 0 0 0 4px ${ring}` : ''}`, background: '#05060f' }}>
        <Img src={KNOB} style={{ position: 'absolute', left: -(size * 1.755 - size) / 2, top: -(size * 1.755 - size) / 2, width: size * 1.755, height: size * 1.755, transform: `rotate(${ang(idx)}deg)`, transformOrigin: '50% 50%' }} />
      </div>
    </div>
  );
};

// ---------- the spinner: ONE component (slices to scale, icons, arrow) ----------
export const Spinner: React.FC<{ cx: number; cy: number; size: number; shares?: number[]; arrow?: number | null; reveal?: number[]; icon?: number; words?: boolean; labels?: (React.ReactNode | null)[]; labelR?: number; light?: boolean; start?: number; end?: number; wordSize?: number; blur?: boolean }> = ({
  cx, cy, size, shares = P, arrow = null, reveal = [1, 1, 1], icon = 80, words = false, labels = [], labelR = 0.8, light = false, start = 0, end = INF, wordSize = 36, blur = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = size / 200;
  const Rr = 96;
  const colors = light ? COL_L : COL;
  let acc = 0;
  const sl = shares.map((s, i) => { const a0 = acc * 360; acc += s; return { a0, span: s * 360, mid: (acc - s / 2) * 360, rv: reveal[i] ?? 1 }; });
  const xy = (a: number, r: number) => [r * Math.sin((a * Math.PI) / 180), -r * Math.cos((a * Math.PI) / 180)];
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, opacity: o }}>
      <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <circle r={Rr + 2} fill={light ? '#fff' : 'rgba(11,16,48,0.7)'} stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} style={{ filter: light ? 'drop-shadow(0 4px 12px rgba(30,40,80,0.2))' : 'drop-shadow(0 0 10px rgba(125,249,198,0.25))' }} />
        {sl.map((s, i) => {
          const span = s.span * s.rv;
          if (span < 0.3) return null;
          const [ax, ay] = xy(s.a0, Rr), [bx, by] = xy(s.a0 + span, Rr);
          return <path key={i} d={span >= 359.9 ? `M0 -${Rr} A${Rr} ${Rr} 0 1 1 0 ${Rr} A${Rr} ${Rr} 0 1 1 0 -${Rr}Z` : `M0 0 L${ax} ${ay} A${Rr} ${Rr} 0 ${span > 180 ? 1 : 0} 1 ${bx} ${by} Z`} fill={`${colors[i]}${light ? '40' : '4d'}`} stroke={colors[i]} strokeWidth={2.2} strokeLinejoin="round" style={{ filter: light ? undefined : `drop-shadow(0 0 5px ${colors[i]}88)` }} />;
        })}
        {arrow !== null && (
          <g transform={`rotate(${arrow})`} style={{ filter: 'drop-shadow(0 0 4px rgba(0,0,0,0.6))' }}>
            {blur && <path d="M0 0" />}
            <path d="M-5.5 0 L-5.5 -66 L-14 -66 L0 -94 L14 -66 L5.5 -66 L5.5 0 Z" fill="#fff" stroke={light ? '#333' : AI.bg0} strokeWidth={1.5} />
          </g>
        )}
        <circle r={9} fill={AI.bg0} stroke="#fff" strokeWidth={3} />
      </svg>
      {sl.map((s, i) => {
        if (s.rv < 0.95 || s.span < 12) return null;
        const [px, py] = xy(s.mid, Rr * (s.span < 50 ? 0.64 : s.span < 100 ? 0.54 : 0.44));
        const ix = size / 2 + px * k, iy = size / 2 + py * k;
        const isz = Math.min(icon, Math.max(34, (s.span / 360) * size * 0.9));
        return (
          <div key={i} style={{ position: 'absolute', left: ix - isz / 2, top: iy - isz / 2 - (words ? wordSize * 0.55 : 0), width: isz, textAlign: 'center' }}>
            <Icon i={i} size={isz} />
            {words && <div style={{ fontSize: wordSize, fontWeight: 900, color: light ? C.ink : '#fff', lineHeight: 1, marginLeft: -40, marginRight: -40, textShadow: light ? undefined : '0 2px 6px rgba(0,0,0,0.8)', whiteSpace: 'nowrap' }}>{WORD[i]}</div>}
          </div>
        );
      })}
      {sl.map((s, i) => {
        const lab = labels[i];
        if (!lab || s.rv < 0.95) return null;
        const [px, py] = xy(s.mid, Rr * labelR);
        return <div key={`l${i}`} style={{ position: 'absolute', left: size / 2 + px * k, top: size / 2 + py * k, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', fontWeight: 900, textShadow: light ? undefined : '0 2px 8px rgba(0,0,0,0.85)' }}>{lab}</div>;
      })}
    </div>
  );
};

// ---------- chance bars: ONE component ----------
const Bars: React.FC<{ x: number; y: number; track: number; shares: number[]; start?: number; fill?: (number | null)[]; vals: React.ReactNode[]; valAt?: (number | null)[]; rowH?: number; icon?: number; word?: boolean; dim?: boolean[]; hi?: number; hiAt?: number; fs?: number; wobble?: number; wobbleAt?: number; empty?: boolean }> = ({
  x, y, track, shares, start = 0, fill, vals, valAt, rowH = 140, icon = 84, word = true, dim = [], hi = -1, hiAt = INF, fs = 48, wobble = -1, wobbleAt = INF, empty = false,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const tx = x + icon + (word ? 290 : 24);
  return (
    <>
      {shares.map((s, i) => {
        const fa = fill ? fill[i] : start;
        const va = valAt ? valAt[i] : fa;
        const w = empty || fa === null ? 0 : track * s * ease(f, fa, 16);
        const op = (dim[i] ? 0.28 : 1) * ease(f, start, 10);
        const wob = wobble === i && f >= wobbleAt ? Math.sin((f - wobbleAt) / 2.2) * 9 * (1 - ease(f, wobbleAt + 30, 12)) : 0;
        const top = y + i * rowH;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top, width: tx + track + 360, height: rowH - 24, opacity: op }}>
            <div style={{ position: 'absolute', left: 0, top: (rowH - 24 - icon) / 2, transform: `rotate(${wob}deg) scale(${f >= wobbleAt && wobble === i ? 1 + 0.08 * Math.sin((f - wobbleAt) / 3) : 1})` }}><Icon i={i} size={icon} /></div>
            {word && <div style={{ position: 'absolute', left: icon + 20, top: 0, height: rowH - 24, display: 'flex', alignItems: 'center', fontSize: 46, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{WORD[i]}</div>}
            <div style={{ position: 'absolute', left: tx - x, top: (rowH - 24 - 54) / 2, width: track, height: 54, borderRadius: 27, background: 'rgba(255,255,255,0.10)', border: '2px solid rgba(170,180,255,0.25)' }} />
            <div style={{ position: 'absolute', left: tx - x, top: (rowH - 24 - 54) / 2, width: Math.max(0, w), height: 54, borderRadius: 27, background: COL[i], boxShadow: `0 0 20px ${COL[i]}99` }} />
            {va !== null && f >= va && <div style={{ position: 'absolute', left: tx - x + track + 24, top: 0, height: rowH - 24, display: 'flex', alignItems: 'center', fontSize: fs, fontWeight: 900, color: COL[i], whiteSpace: 'nowrap', opacity: ease(f, va, 8), transform: `scale(${0.8 + 0.2 * pop(f, va)})`, transformOrigin: '0 50%', textShadow: `0 0 14px ${COL[i]}88` }}>{vals[i]}</div>}
          </div>
        );
      })}
      {hi >= 0 && <Ring x={x - 14} y={y + hi * rowH - 6} w={tx - x + track + 160} h={rowH - 12} start={hiAt} color={COL[hi]} radius={30} />}
    </>
  );
};
const Fr: React.FC<{ t: string; s?: number; c?: string }> = ({ t: tex, s = 60, c = 'inherit' }) => <Tex tex={tex} size={s} color={c} />;
const FRACS = ['\\tfrac12', '\\tfrac13', '\\tfrac16'];

// A story line: "Once upon a time, there was a ... piece"
const Story: React.FC<{ x: number; y: number; start: number; end?: number; i: number; size?: number; grey?: boolean; center?: boolean; short?: boolean }> = ({ x, y, start, end = INF, i, size = 52, grey = false, center = false, short = false }) => (
  <Label x={x} y={y} start={start} end={end} size={size} weight={800} center={center} color={grey ? 'rgba(200,205,235,0.5)' : '#fff'}>
    {short ? '…' : <>{START}… </>}<span style={{ color: grey ? 'rgba(200,205,235,0.5)' : COL[i], textShadow: grey ? undefined : `0 0 18px ${COL[i]}88` }}>{PIECE[i]}</span>
  </Label>
);

// ---------- chat window (generic, no brand UI) ----------
const Bubble: React.FC<{ user?: boolean; w: number; children: React.ReactNode; op?: number }> = ({ user, w, children, op = 1 }) => (
  <div style={{ alignSelf: user ? 'flex-end' : 'flex-start', width: w, boxSizing: 'border-box', padding: '16px 26px', borderRadius: 30, borderBottomRightRadius: user ? 8 : 30, borderBottomLeftRadius: user ? 30 : 8, background: user ? C.blue : '#eef0f7', color: user ? '#fff' : C.ink, fontSize: 40, fontWeight: 700, lineHeight: 1.25, opacity: op, minHeight: 78 }}>{children}</div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const r1s = at(scene, 0, 0.14), r1e = at(scene, 0, 0.42), u2 = at(scene, 0, 0.48), r2s = at(scene, 0, 0.58), r2e = at(scene, 0, 0.92);
  const reply = (txt: string, s: number, e: number) => txt.slice(0, Math.round(txt.length * Math.min(1, Math.max(0, (f - s) / Math.max(1, e - s)))));
  const A1 = t('dragon', '一条龙'), A1b = t(' who loved to sing.', '，它最爱唱歌。');
  const A2 = t('toaster', '一台烤面包机'), A2b = t(' who wanted to fly!', '，它想飞上天！');
  const full1 = `…${A1}${A1b}`, full2 = `…${A2}${A2b}`;
  const hl = (s: string, word: string, color: string) => {
    const i = s.indexOf(word);
    if (i < 0) return s;
    return <>{s.slice(0, i)}<b style={{ color, background: `${color}22`, borderRadius: 8, padding: '0 4px' }}>{s.slice(i)}</b></>;
  };
  // the knob + spinner story on the right
  const ks = L1 + Math.round((scene.frames - L1) * 0.22);
  const idx = 4 * ease(f, ks + 8, 50);
  const sp = spinTo(f, ks + 50, 56, 0, 312, 3);
  const q = t('Finish the story: Once upon a time, there was a…', '接着写这个故事：从前，森林里住着……');
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 980, height: 700, borderRadius: 36, background: '#fff', boxShadow: '0 12px 44px rgba(30,40,80,0.14)', overflow: 'hidden' }}>
        <div style={{ height: 70, background: '#dfe3ee', display: 'flex', alignItems: 'center', gap: 14, padding: '0 28px', fontSize: 38, fontWeight: 800, color: C.muted }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: '#b6bdd2' }} />{t('Chat', '聊天')}
        </div>
        <div style={{ padding: '18px 30px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Bubble user w={760}>{q}</Bubble>
          <Bubble w={820} op={f >= r1s ? 1 : 0}>{hl(reply(full1, r1s, r1e), A1, '#0aa56d')}</Bubble>
          <Bubble user w={760} op={ease(f, u2, 8)}>{q}</Bubble>
          <Bubble w={880} op={f >= r2s ? 1 : 0}>{hl(reply(full2, r2s, r2e), A2, '#d98a00')}</Bubble>
        </div>
      </div>
      <DarkCard x={1070} y={130} w={790} h={700} start={L1 + 4}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 790, height: 740 }}>{null}</div>
      </DarkCard>
      <Knob cx={1070 + 215} cy={130 + 360} size={250} idx={idx} start={L1 + 6} labels={['0', '', '', '', t('MAX', '最大')]} fs={44} />
      <Spinner cx={1070 + 590} cy={130 + 350} size={320} arrow={f >= ks + 46 ? sp : null} icon={64} start={ks + 30} />
    </>
  );
};

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const up = ease(f, L1, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 250, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 110 }}>
        <div style={{ width: 240, height: 240, borderRadius: 120, background: C.violetSoft, border: `6px solid ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, at(scene, 1, 0.25))})`, opacity: ease(f, at(scene, 1, 0.25), 8) }}><Fr t="\tfrac12" s={150} c={C.violet} /></div>
        <div style={{ width: 280, height: 280, position: 'relative', transform: `scale(${pop(f, at(scene, 1, 0.5))})`, opacity: ease(f, at(scene, 1, 0.5), 8) }}>
          <Spinner cx={140} cy={140} size={270} icon={56} light />
        </div>
        <div style={{ width: 280, height: 280, position: 'relative', transform: `scale(${pop(f, at(scene, 1, 0.78))})`, opacity: ease(f, at(scene, 1, 0.78), 8) }}>
          <Knob cx={140} cy={140} size={250} idx={2.6} labels={false} />
        </div>
      </div>
    </>
  );
};

const Tally: React.FC<{ n: number; x: number; y: number; color: string; start: number }> = ({ n, x, y, color, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {range(n).map((i) => <div key={i} style={{ width: 12, height: 74, borderRadius: 6, background: color, opacity: ease(f, start + i * 5, 6), transform: `scaleY(${ease(f, start + i * 5, 8)})`, transformOrigin: '50% 100%' }} />)}
    </div>
  );
};
const Recall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const a = Math.max(0, 1 - ease(f, L1 - 6, 8));
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 190, width: 1520, height: 520, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', opacity: a, ...fadeUp(f, 4) }} />
      <div style={{ opacity: a }}>
        <Label x={600} y={240} start={8} size={52} color={C.muted}>{t('counts', '次数')}</Label>
        <Label x={1330} y={240} start={at(scene, 0, 0.55)} size={52} color={C.muted}>{t('chances', '可能性')}</Label>
        {[4, 2, 1].map((n, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 340, top: 330 + i * 110, opacity: ease(f, 12 + i * 8, 8) }}><Icon i={i} size={84} /></div>
            <Tally n={n} x={470} y={338 + i * 110} color={COL_L[i]} start={at(scene, 0, 0.15) + i * 14} />
          </div>
        ))}
        <svg style={{ position: 'absolute', left: 820, top: 440, opacity: ease(f, at(scene, 0, 0.5), 10) }} width={300} height={100}><path d="M10 50 H240 M215 22 L250 50 L215 78" stroke={C.violet} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {[0.62, 0.38, 0.18].map((w, i) => (
          <div key={i} style={{ position: 'absolute', left: 1150, top: 342 + i * 110, width: 480 * w, height: 54, borderRadius: 27, background: COL_L[i], opacity: ease(f, at(scene, 0, 0.62) + i * 6, 10), transformOrigin: '0 50%' }} />
        ))}
      </div>
      <DarkCard x={420} y={150} w={1080} h={560} start={L1 - 2}>{null}</DarkCard>
      <Bars x={500} y={190} track={420} shares={P} start={L1 - 2} vals={['', '', '']} empty word={false} rowH={150} icon={90} />
      <Label x={960} y={740} start={L1 + 8} size={72} color={C.violet}>{t('Which one does it write?', '它到底写哪一个？')}</Label>
      <Label x={1380} y={250} start={L1 + 6} size={150} color="#fff" glow>?</Label>
    </>
  );
};

const Chances: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const rnd = mulberry32(5);
  const WORDS = t('the,sun,tree,owl,bird,moon,pie,fox,sky,star,cake,boat,lamp,hill,bell,fish', '月亮,小鸟,大树,星星,小狗,蛋糕,小船,山坡,彩虹,鱼,铃铛,灯,花,云,雨,帽子').split(',');
  const cloud = ease(f, L2, 14) * (1 - ease(f, at(scene, 2, 0.55), 24));
  return (
    <Dark scene={scene} out={false}>
      <Label x={960} y={150} start={4} size={64} color="#fff">{START}… <span style={{ color: AI.amber }}>____</span></Label>
      {f >= L2 && (
        <div style={{ position: 'absolute', left: 80, top: 300, width: 1180, height: 460, opacity: cloud * 0.4, overflow: 'hidden' }}>
          {WORDS.map((w, i) => <div key={i} style={{ position: 'absolute', left: rnd() * 1000, top: rnd() * 400, fontSize: 36, fontWeight: 800, color: '#c9d2ff', background: 'rgba(170,180,255,0.15)', borderRadius: 14, padding: '2px 16px' }}>{w}</div>)}
        </div>
      )}
      <Bars x={100} y={330} track={520} shares={P} start={L1 + 4} fill={[at(scene, 3, 0.05), at(scene, 3, 0.4), at(scene, 3, 0.7)]} vals={FRACS.map((s) => <Fr t={s} s={64} />)} wobble={2} wobbleAt={L4 + 10} />
      <Pill x={960} y={235} start={L1 + 10} end={L2} color={AI.glow} soft size={40}>{t('chances, like last time', '可能性，和上期一样')}</Pill>
      <Pill x={960} y={235} start={L2 + 8} color={AI.amber} soft size={40}>{t('real AI: a chance for every piece · here: 3', '真正的AI：每个词块都有可能性 · 这里只留3个')}</Pill>
      <Pill x={1100} y={790} start={L4 + 24} end={L5} color={AI.amber} soft size={44}>{t('possible, not likely', '有可能，但不大')}</Pill>
      <Win from={L5}>
        <div style={{ position: 'absolute', left: 1330, top: 330, width: 520, height: 400, borderRadius: 32, background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.4)' }} />
        <div style={{ position: 'absolute', left: 1330, top: 360, width: 520, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, color: C.ink }}>
          {['\\tfrac36', '\\tfrac26', '\\tfrac16'].map((s, i) => (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, opacity: ease(f, at(scene, 5, 0.3 + i * 0.25), 8) }}>{i > 0 && <span style={{ fontSize: 56, fontWeight: 900 }}>+</span>}<Fr t={s} s={62} c={[C.primary, C.blue, C.amber][i]} /></span>
          ))}
        </div>
        <Label x={1590} y={470} start={L6 + 8} size={64} color={C.ink}>= <Fr t="\tfrac66" s={64} /> = 1</Label>
        <div style={{ position: 'absolute', left: 1535, top: 580, opacity: ease(f, L6 + 24, 10) }}><CheckSvg size={110} color={C.green} /></div>
      </Win>
    </Dark>
  );
};

const Dial0: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const lines = [at(scene, 1, 0.6), at(scene, 2, 0.45), at(scene, 2, 0.78)];
  const gone = ease(f, L4 - 4, 10);
  return (
    <Dark scene={scene} inn={false}>
      <Pill x={960} y={125} start={4} color={AI.glow} size={50}>{t('Plan 1: always the biggest chance', '办法一：永远选最大的可能性')}</Pill>
      <Bars x={100} y={290} track={520} shares={P} start={0} fill={[0, 0, 0]} vals={FRACS.map((s) => <Fr t={s} s={64} />)} dim={[false, f >= L3, f >= L3]} hi={0} hiAt={L1 + 2} />
      <Label x={560} y={760} start={L1 + 6} size={44} color={AI.glow}>{t('½ is the biggest', '½ 最大')}</Label>
      <div style={{ opacity: 1 - gone }}>
        {lines.map((s, i) => <Story key={i} x={1190} y={290 + i * 90} start={s} i={0} size={56} short />)}
      </div>
      <Win from={L3 + 4}>
        {[1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 620 + 20, top: 290 + i * 140 + 24, transform: `rotate(-12deg) scale(${pop(f, L3 + 6 + i * 6)})`, border: `6px solid ${C.red}`, color: C.red, borderRadius: 16, padding: '0 18px', fontSize: 52, fontWeight: 900, background: 'rgba(11,16,48,0.7)' }}>{t('never', '从不')}</div>
        ))}
      </Win>
      <Knob cx={1480} cy={470} size={300} idx={0} start={L4 + 2} />
      <Label x={1480} y={760} start={L4 + 14} size={44} color={AI.amber} glow>{t('dial 0 = always the top word', '旋钮0 = 永远选最大的词')}</Label>
    </Dark>
  );
};

const LunchCard: React.FC<{ x: number; y: number; word: string; tex: string; start: number; color: string }> = ({ x, y, word, tex, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 330, height: 330, borderRadius: 36, background: '#fff', border: `6px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 8) }}>
      <div style={{ fontSize: 60, fontWeight: 900, color }}>{word}</div>
      <Fr t={tex} s={110} c={C.ink} />
    </div>
  );
};
const Try1: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const w = [t('pizza', '披萨'), t('noodles', '面条'), t('salad', '沙拉')];
  return (
    <>
      <Label x={560} y={140} start={4} size={72} color={C.ink}>{t('For lunch, I\'ll have…', '午饭我想吃……')}</Label>
      <LunchCard x={90} y={250} word={w[0]} tex="\tfrac25" start={at(scene, 0, 0.35)} color={C.violet} />
      <LunchCard x={450} y={250} word={w[1]} tex="\tfrac12" start={at(scene, 0, 0.55)} color={C.blue} />
      <LunchCard x={810} y={250} word={w[2]} tex="\tfrac1{10}" start={at(scene, 0, 0.78)} color={C.amber} />
      <Label x={570} y={640} start={L1 + 4} size={64} color={C.primary}>{t('Dial 0: which word?', '旋钮0：接哪个词？')}</Label>
      <PauseRing scene={scene} seconds={5} x={1440} y={560} />
    </>
  );
};

const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const rows = [
    { w: t('pizza', '披萨'), eq: '\\tfrac25=\\tfrac4{10}', n: 4, color: C.violet, eqAt: at(scene, 0, 0.45) },
    { w: t('noodles', '面条'), eq: '\\tfrac12=\\tfrac5{10}', n: 5, color: C.blue, eqAt: at(scene, 0, 0.75) },
    { w: t('salad', '沙拉'), eq: '\\tfrac1{10}', n: 1, color: C.amber, eqAt: at(scene, 0, 0.12) },
  ];
  return (
    <>
      {rows.map((r, i) => {
        const y = 140 + i * 125;
        return (
          <div key={i}>
            <Label x={120} y={y + 24} start={4} size={52} color={r.color} center={false}>{r.w}</Label>
            <Label x={410} y={y + 6} start={r.eqAt} size={60} color={C.ink} center={false}><Fr t={r.eq} s={62} /></Label>
            <div style={{ position: 'absolute', left: 860, top: y + 14, display: 'flex', gap: 6, opacity: ease(f, r.eqAt, 8) }}>
              {range(10).map((c) => <div key={c} style={{ width: 72, height: 72, borderRadius: 12, background: c < r.n && f >= r.eqAt + 10 + c * 4 ? r.color : '#e3e6ee', border: '3px solid #fff' }} />)}
            </div>
          </div>
        );
      })}
      <Ring x={100} y={140 + 125 - 20} w={1590} h={132} start={L1 + 2} color={C.blue} radius={26} />
      <Pill x={960} y={140 + 3 * 125 + 5} start={L1 + 14} color={C.blue} size={52} end={L2}>{t('noodles, every time', '每一次都是面条')}</Pill>
      <Chime start={Math.max(0, L2 - 20)} />
      <Win from={L2}>
        <div style={{ position: 'absolute', left: 0, top: 540, width: 1920, height: 300 }}>
          <div style={{ position: 'absolute', left: 140, top: 20, display: 'flex', alignItems: 'center', gap: 30 }}>
            <div style={{ position: 'relative' }}><Fr t="\tfrac25" s={110} c={C.violet} /><div style={{ position: 'absolute', left: '50%', top: 6, width: 96, height: 96, marginLeft: -48, borderRadius: 48, border: `7px solid ${C.red}`, opacity: ease(f, L2 + 24, 8) }} /></div>
            <div style={{ display: 'flex' }}>{range(5).map((c) => <div key={c} style={{ width: 96, height: 90, border: '4px solid #fff', background: c < 2 ? C.violet : '#e3e6ee', borderRadius: c === 0 ? '14px 0 0 14px' : c === 4 ? '0 14px 14px 0' : 0 }} />)}</div>
          </div>
          <div style={{ position: 'absolute', left: 1050, top: 20, display: 'flex', alignItems: 'center', gap: 30 }}>
            <Fr t="\tfrac12" s={110} c={C.blue} />
            <div style={{ display: 'flex' }}>{range(2).map((c) => <div key={c} style={{ width: 240, height: 90, border: '4px solid #fff', background: c < 1 ? C.blue : '#e3e6ee', borderRadius: c === 0 ? '14px 0 0 14px' : '0 14px 14px 0' }} />)}</div>
          </div>
          <Label x={960} y={215} start={L2 + 34} size={58} color={C.primary}>{t('fifths are smaller pieces than halves', '五分之一的小块，比二分之一的小')}</Label>
        </div>
      </Win>
    </>
  );
};

const SpinnerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const rv = [ease(f, at(scene, 1, 0.05), 22), ease(f, at(scene, 1, 0.38), 22), ease(f, at(scene, 1, 0.68), 22)];
  const lab = (s: string) => <span style={{ fontSize: 52, color: '#fff' }}>{s}</span>;
  const sweep = ease(f, L2 + 6, 40);
  // the three spins (RUN[0..2]): D, C, D
  const sT = [at(scene, 4, 0.04), at(scene, 4, 0.4), at(scene, 4, 0.7)];
  const D = 34;
  let arrow = 0, k = -1;
  if (f >= sT[0]) { arrow = LAND[0]; k = 0; }
  const landed = [sT[0] + D, sT[1] + D, sT[2] + D];
  for (let j = 0; j < 3; j++) {
    const from = j === 0 ? 0 : LAND[j - 1];
    if (f >= sT[j]) { arrow = spinTo(f, sT[j], D, from, LAND[j], 3); k = j; }
  }
  const spun = f >= sT[0];
  return (
    <Dark scene={scene}>
      <Pill x={960} y={120} start={4} color={AI.glow} size={50}>{t('Plan 2: let chance decide', '办法二：让运气来决定')}</Pill>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f < L1 && <circle cx={640} cy={510} r={270} fill="none" stroke="rgba(170,180,255,0.5)" strokeWidth={6} strokeDasharray="14 12" />}
        {f >= L2 && f < L4 && <circle cx={640} cy={510} r={296} fill="none" stroke={AI.amber} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sweep} transform="rotate(-90 640 510)" style={{ filter: `drop-shadow(0 0 10px ${AI.amber})` }} />}
      </svg>
      <Spinner cx={640} cy={510} size={560} reveal={rv} icon={96} words wordSize={40} start={4}
        labels={[f >= L3 ? lab('180°') : null, f >= at(scene, 3, 0.4) ? lab('120°') : null, f >= at(scene, 3, 0.75) ? lab('60°') : null].map((x, i) => (f >= at(scene, 3, [0.1, 0.42, 0.75][i]) ? lab(['180°', '120°', '60°'][i]) : null))}
        labelR={0.87} arrow={spun ? arrow : null} />
      <Label x={1460} y={210} start={L2 + 8} end={L5} size={120} color={AI.amber} glow>360°</Label>
      {[0, 1, 2].map((j) => <Story key={j} x={1180} y={380 + j * 100} start={landed[j] - 4} end={L5} i={'DCT'.indexOf(RUN[j])} size={56} short />)}
      <Win from={L5}>
        <Story x={1180} y={380} start={L5 + 2} i={0} size={56} short />
        <Story x={1180} y={480} start={L5 + 12} i={2} size={56} short />
        <Label x={1460} y={620} start={L5 + 30} size={56} color={AI.amber} glow>{t('same start, new answer', '同样的开头，新的答案')}</Label>
      </Win>
      {k < -1 && null}
    </Dark>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  return (
    <>
      <Spinner cx={500} cy={490} size={560} light icon={90} words wordSize={40} start={2} />
      <Label x={1440} y={150} start={4} size={66} color={C.ink}>{t('60 spins:', '转60次：')}</Label>
      <Label x={1440} y={235} start={at(scene, 0, 0.3)} size={60} color={C.violet}>{t('about how many cats?', '大约多少次是猫？')}</Label>
      <PauseRing scene={scene} seconds={5} x={1440} y={560} />
    </>
  );
};

const Try2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const spinS = at(scene, 2, 0.35);
  const spinD = Math.max(30, Math.min(84, L3 - spinS - 6));
  const p = Math.min(1, Math.max(0, (f - spinS) / spinD));
  const n = f < spinS ? 0 : Math.min(60, Math.floor(p * 60) + 1);
  const cnt = n ? TALLY[n - 1] : [0, 0, 0];
  const cur = Math.max(0, n - 1);
  const arrow = n ? LAND[cur] : null;
  const exp = [30, 20, 10];
  return (
    <>
      <Label x={960} y={140} start={4} end={L2} size={80} color={C.ink}><Fr t="\tfrac13 \times 60 = 20" s={84} /></Label>
      <div style={{ position: 'absolute', left: 560, top: 300, width: 840, display: 'grid', gridTemplateColumns: 'repeat(20, 40px)', gap: 0, opacity: f < L2 ? 1 : 0 }}>
        {range(60).map((i) => {
          const row = Math.floor(i / 20);
          const lit = row === 1;
          return <div key={i} style={{ width: 40, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: 26, height: 26, borderRadius: 13, background: lit ? C.blue : '#d6dae6', transform: `scale(${ease(f, at(scene, 0, 0.1) + i * 0.5, 8)})`, boxShadow: lit ? '0 0 12px rgba(60,131,246,0.7)' : undefined, opacity: lit && f >= at(scene, 0, 0.5) ? 1 : lit ? 0.5 : 1 }} /></div>;
        })}
      </div>
      <Label x={300} y={405} start={at(scene, 0, 0.55)} end={L2} size={56} color={C.blue} center={false}>{t('cat', '猫')} = 20</Label>
      <Win from={L1} to={L2}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 340 + i * 480, top: 560, width: 440, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, opacity: ease(f, L1 + 4 + i * 8, 10) }}>
            <Icon i={i} size={110} /><span style={{ fontSize: 80, fontWeight: 900, color: COL_L[i] }}>≈ {exp[i]}</span>
          </div>
        ))}
      </Win>
      <Chime start={Math.max(0, L1 - 24)} />
      <Win from={L2 - 4}>
        <AIPanel style={{ fontFamily: FONT }}>
          <Spinner cx={520} cy={480} size={560} icon={90} arrow={arrow} start={L2 - 4} />
          <Label x={520} y={130} start={L2} size={52} color="#c9d2ff">{t('spin', '第')} {Math.max(n, 1)} / 60 {ZH ? '次' : ''}</Label>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 1020, top: 190 + i * 170, width: 800, height: 160, display: 'flex', alignItems: 'center', gap: 28 }}>
              <Icon i={i} size={120} />
              <span style={{ fontSize: 110, fontWeight: 900, color: COL[i], minWidth: 190, textAlign: 'right', textShadow: `0 0 20px ${COL[i]}88` }}>{cnt[i]}</span>
              {f >= L3 + 30 + i * 10 && <span style={{ fontSize: 66, fontWeight: 900, color: '#c9d2ff', opacity: ease(f, L3 + 30 + i * 10, 10) }}>{t('vs', '对')} ≈ {exp[i]}</span>}
            </div>
          ))}
          <Pill x={1400} y={730} start={L4 + 6} color={AI.glow} soft size={42}>{t('more spins → closer to the slices', '转得越多，越接近各块大小')}</Pill>
        </AIPanel>
      </Win>
    </>
  );
};

const Cool: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6, L7, L8] = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  const kidx = 2 - ease(f, L1 + 6, 34); // 1 -> 1/2
  const sIdx = 2 - ease(f, at(scene, 6, 0.1), 70);
  const sh = SH(sIdx);
  const parts = [3, 2, 1];
  const sq = ['3 × 3 = 9', '2 × 2 = 4', '1 × 1 = 1'];
  const fin = ['\\tfrac9{14}', '\\tfrac4{14}', '\\tfrac1{14}'];
  const cardOut = ease(f, L6 - 2, 8);
  const sevenAt = at(scene, 6, 0.55);
  return (
    <Dark scene={scene} inn={false} out={false}>
      <Knob cx={250} cy={430} size={260} idx={kidx} start={0} />
      <Spinner cx={1660} cy={430} size={380} shares={sh} icon={80} start={0} />
      <Label x={1660} y={680} start={4} end={L1} size={44} color={AI.glow}>{t('dial 1 = the plain spinner', '旋钮1 = 原来的转盘')}</Label>
      <Win from={L2} to={L6 - 2}>
        <div style={{ position: 'absolute', left: 520, top: 150, width: 900, height: 670, borderRadius: 36, background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.4)', opacity: 1 - cardOut }} />
        <Label x={970} y={175} start={L2 + 4} size={46} color={C.ink}>{t('square each chance,', '先把每个可能性平方，')}</Label>
        <Label x={970} y={232} start={L2 + 22} size={46} color={C.violet}>{t('then add up to 1 again', '再让它们加起来等于1')}</Label>
        <div style={{ position: 'absolute', left: 560, top: 305, width: 820, opacity: ease(f, L3, 10) }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 8 }}>{t('parts (in sixths)', '份（六分之几）')}</div>
          <div style={{ display: 'flex' }}>
            {parts.map((n, i) => (
              <div key={i} style={{ width: 273, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, transform: `scale(${pop(f, L3 + 6 + i * 8)})` }}>
                <Icon i={i} size={72} />
                <div style={{ fontSize: 70, fontWeight: 900, color: COL_L[i], lineHeight: 1 }}>{n}</div>
                <div style={{ fontSize: 48, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 4, 0.2 + i * 0.28), 8) }}>{sq[i]}</div>
              </div>
            ))}
          </div>
        </div>
        <Label x={970} y={625} start={at(scene, 4, 0.7)} end={L5} size={72} color={C.ink}><Fr t={'\\tfrac9{36}+\\tfrac4{36}+\\tfrac1{36}=\\tfrac{14}{36}'} s={72} /></Label>
        <Label x={970} y={745} start={at(scene, 4, 0.85)} end={L5} size={56} color={C.violet}>{t('not 1!', '不是1！')}</Label>
        <Label x={970} y={645} start={L5 + 4} size={58} color={C.ink}>9 + 4 + 1 = <span style={{ color: C.violet }}>14</span> {t('parts, not 36', '份，不是36份')}</Label>
        <Label x={970} y={735} start={at(scene, 5, 0.55)} size={52} color={C.violet}>{t('share the spinner out of 14', '转盘按14份来分')}</Label>
      </Win>
      <Bars x={620} y={190} track={300} shares={sh} start={L6 - 2} fill={[at(scene, 6, 0.1), at(scene, 6, 0.1), at(scene, 6, 0.1)]} valAt={[at(scene, 6, 0.3), at(scene, 6, 0.42), at(scene, 6, 0.52)]} vals={fin.map((s) => <Fr t={s} s={60} />)} word={false} rowH={130} icon={80} />
      <Win from={sevenAt}>
        <Label x={980} y={600} start={sevenAt} end={L8} size={48} color="#fff">{t('before:', '原来：')} <Fr t="\tfrac12=\tfrac7{14}" s={52} c={AI.glow} /> <span style={{ color: AI.glow }}>↑</span></Label>
        <Label x={980} y={690} start={L7 + 4} end={L8} size={48} color={AI.amber}>{t('toaster', '烤面包机')} <Fr t="\tfrac16\to\tfrac1{14}" s={52} c={AI.amber} /></Label>
      </Win>
      <Win from={L8}>
        {[{ a: 3, y: 600, l: '3 : 1', c: 0.3 }, { a: 9, y: 700, l: '9 : 1', c: 1 }].map((r, i) => (
          <div key={i} style={{ position: 'absolute', left: 640, top: r.y, display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ fontSize: 56, fontWeight: 900, width: 150, color: '#fff' }}>{r.l}</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {range(r.a + 1).map((c) => <div key={c} style={{ width: 44, height: 56, borderRadius: 8, background: c < r.a ? COL[0] : COL[2], boxShadow: `0 0 12px ${c < r.a ? COL[0] : COL[2]}88`, opacity: ease(f, L8 + 6 + (i * 10) + c * 3, 8) }} />)}
            </div>
          </div>
        ))}
      </Win>
      {L8 > INF && null}
    </Dark>
  );
};

const Hot: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const kIdx = f < L5 ? lerp(1, 3, ease(f, at(scene, 0, 0.15), 60)) : lerp(3, 4, ease(f, L5 + 4, 56));
  const sIdx = f < L5 ? lerp(2, 3, ease(f, L2, at(scene, 3, 0.3) - L2)) : lerp(3, 4, ease(f, L5 + 4, 56));
  const sh = SH(sIdx);
  const pc = (i: number) => (f >= L5 + 20 ? `≈ ${[35, 34, 31][i]}%` : null);
  const base = ['50%', '33%', '17%'];
  const after = ['≈ 42%', '≈ 34%', '≈ 24%'];
  const vals = [0, 1, 2].map((i) => {
    if (f >= L5 + 20) return <span style={{ color: COL[i] }}>≈ {[35, 34, 31][i]}%</span>;
    const showAfter = i === 0 ? f >= at(scene, 2, 0.35) : f >= at(scene, 3, 0.35);
    return <span>{base[i]}{showAfter && <span> → {after[i]}</span>}</span>;
  });
  void pc;
  return (
    <Dark scene={scene} inn={false}>
      <Knob cx={290} cy={450} size={280} idx={kIdx} start={0} />
      <Spinner cx={1600} cy={450} size={420} shares={sh} icon={72} start={0} />
      <Pill x={960} y={120} start={4} color={AI.amber} soft size={42}>{t('square roots (the opposite of squaring)', '开平方（把平方倒过来）')}</Pill>
      <Bars x={580} y={240} track={250} shares={sh} start={0} fill={[0, 0, 0]} vals={vals} word={false} rowH={150} icon={72} fs={50} />
      <Win from={at(scene, 1, 0.1)} to={at(scene, 1, 0.9)}>
        <div style={{ position: 'absolute', left: 740, top: 700, width: 400, height: 110, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, color: C.ink, fontSize: 46, fontWeight: 900, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
          <div style={{ width: 60, height: 60, borderRadius: 14, border: `5px solid ${C.violet}`, position: 'relative' }}><div style={{ position: 'absolute', left: 8, top: 8, width: 36 * ease(f, at(scene, 1, 0.1), 40), height: 36, background: C.violet, borderRadius: 6 }} /></div>
          {t('computer', '电脑')}
        </div>
      </Win>
      <Pill x={960} y={700} start={L4 + 10} end={L5} color={AI.glow} soft size={44}>{t('closer together → odd words more often', '挨得更近 → 奇怪的词出现更多')}</Pill>
      <Label x={960} y={650} start={at(scene, 5, 0.4)} size={72} color={AI.amber} glow>{t('≈ ⅓ each', '每个都约等于⅓')}</Label>
      <Pill x={960} y={725} start={at(scene, 5, 0.75)} color={AI.glow} soft size={48}>{t('almost fair', '几乎公平')}</Pill>
    </Dark>
  );
};

const Jiggle: React.FC<{ x: number; y: number; speed: number; color: string; seed: number }> = ({ x, y, speed, color, seed }) => {
  const f = useCurrentFrame();
  const r = mulberry32(seed);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 270, height: 190, borderRadius: 24, background: '#fff', border: `5px solid ${color}`, overflow: 'hidden' }}>
      {range(14).map((i) => {
        const bx = 20 + r() * 220, by = 20 + r() * 150, ph = r() * 6;
        return <div key={i} style={{ position: 'absolute', left: bx + Math.sin(f * speed + ph) * 12 * (speed * 4), top: by + Math.cos(f * speed * 1.3 + ph) * 12 * (speed * 4), width: 22, height: 22, borderRadius: 11, background: color }} />;
      })}
    </div>
  );
};
const Name: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const lowAt = at(scene, 1, 0.1), highAt = at(scene, 1, 0.55);
  const idx = f < lowAt ? 2 : f < highAt ? lerp(2, 0.5, ease(f, lowAt, 20)) : lerp(0.5, 3.6, ease(f, highAt, 26));
  const reply = t('Once upon a time, there was a tiny dragon who could sing very loudly and ...', '从前，森林里住着一条小龙，它唱歌的声音又大又好听……').split(/(?<=[ ，])/);
  const prog = ease(f, L4 + 8, 90);
  const spins = Math.min(130, Math.floor(prog * 130));
  const nWords = Math.ceil(prog * reply.length);
  const rows = [1, 0.82, 0.66, 0.5, 0.38, 0.27, 0.18, 0.1, 0.05];
  return (
    <>
      <Label x={450} y={100} start={4} size={84} color={C.violet}>{t('temperature', '温度')}</Label>
      <Knob cx={450} cy={470} size={300} idx={idx} lc={C.ink} labels={ZH ? ['0', '', '', '', '10'] : STOPS} start={2} end={L4} />
      <Label x={250} y={690} start={at(scene, 0, 0.45)} end={L4} size={46} color={C.blue}>{t('low', '低')}</Label>
      <Label x={650} y={690} start={at(scene, 0, 0.7)} end={L4} size={46} color={C.amber}>{t('high', '高')}</Label>
      <Win from={L1} to={L4}>
        <div style={{ position: 'absolute', left: 900, top: 140, width: 930, height: 170, borderRadius: 30, background: '#fff', borderLeft: `14px solid ${C.blue}`, boxShadow: '0 8px 30px rgba(30,40,80,0.12)', transform: `scale(${pop(f, lowAt)})`, transformOrigin: '0 50%', display: 'flex', alignItems: 'center', padding: '0 40px', fontSize: 54, fontWeight: 900, color: C.ink }}><span style={{ color: C.blue }}>{t('low', '低')}</span>&nbsp;{t(': careful, predictable', '：稳妥，好预测')}</div>
        {f >= highAt && <div style={{ position: 'absolute', left: 900, top: 340, width: 930, height: 170, borderRadius: 30, background: '#fff', borderLeft: `14px solid ${C.amber}`, boxShadow: '0 8px 30px rgba(30,40,80,0.12)', transform: `scale(${pop(f, highAt)})`, transformOrigin: '0 50%', display: 'flex', alignItems: 'center', padding: '0 40px', fontSize: 54, fontWeight: 900, color: C.ink }}><span style={{ color: C.amber }}>{t('high', '高')}</span>&nbsp;{t(': surprising, wild', '：出人意料，很疯狂')}</div>}
      </Win>
      <Win from={L2} to={L4}>
        <div style={{ opacity: ease(f, L2, 10) }}>
          <Jiggle x={940} y={560} speed={0.12} color={C.blue} seed={3} />
          <Jiggle x={1330} y={560} speed={0.45} color={C.amber} seed={4} />
          <Label x={1075} y={765} start={L2 + 8} size={42} color={C.blue}>{t('cold', '冷')}</Label>
          <Label x={1465} y={765} start={L2 + 14} size={42} color={C.amber}>{t('hot', '热')}</Label>
        </div>
      </Win>
      <Pill x={450} y={775} start={L3 + 4} end={L4} color={C.violet} size={40}>{t('every setting: its own rule', '每个设置都有自己的规则')}</Pill>
      <Win from={L4 - 6} to={scene.frames}>
        <AIPanel style={{ fontFamily: FONT }}>
          {f < L5 && (
            <>
              <div style={{ position: 'absolute', left: 130, top: 230, width: 1100, borderRadius: 32, background: '#eef0f7', color: C.ink, fontSize: 52, fontWeight: 700, lineHeight: 1.3, padding: '30px 40px', boxSizing: 'border-box', minHeight: 300 }}>
                {reply.slice(0, nWords).map((w, i) => <span key={i} style={{ opacity: ease(f, L4 + 8 + (i / reply.length) * 90, 4), color: i === nWords - 1 ? '#0aa56d' : C.ink }}>{w}</span>)}
              </div>
              <Spinner cx={1450} cy={400} size={260} icon={52} arrow={(f * 47) % 360} start={L4 - 4} />
              <Label x={1450} y={580} start={L4} size={72} color={AI.amber} glow>{t('spins:', '转了：')} {spins >= 100 ? t('100s', '几百次') : spins}</Label>
            </>
          )}
          <Win from={L5} to={L6}>
            <Pill x={960} y={92} start={L5 + 4} color={AI.glow} soft size={48}>{t('billions of numbers → chances', '几十亿个数 → 可能性')}</Pill>
            <Label x={960} y={210} start={L5 + 24} size={38} color="#c9d2ff" weight={800}>{t('GPT-3: 175 billion (Brown et al., 2020)', 'GPT-3：1750亿（Brown等，2020）')}</Label>
            <div style={{ position: 'absolute', left: 130, top: 250, width: 1260, height: 520 }}>
              {range(60).map((i) => <div key={i} style={{ position: 'absolute', left: (i % 12) * 106, top: Math.floor(i / 12) * 104, opacity: ease(f, L5 + 10 + i * 0.8, 10) }}><Knob cx={45} cy={45} size={62} idx={((i * 37) % 40) / 10} labels={false} /></div>)}
            </div>
            <Knob cx={1650} cy={470} size={250} idx={2} labels={false} />
            <Label x={1650} y={680} start={L5 + 30} size={44} color={AI.amber}>{t('the dial stays', '旋钮不变')}</Label>
          </Win>
          <Win from={L6}>
            <Pill x={960} y={125} start={L6 + 4} color={AI.glow} soft size={44}>{t('many apps skip the least likely pieces', '很多应用会跳过最不可能的小块')}</Pill>
            {rows.map((w, i) => (
              <div key={i} style={{ position: 'absolute', left: 360, top: 220 + i * 66, width: 1100 * w, height: 40, borderRadius: 20, background: i >= 6 ? 'rgba(125,249,198,0.25)' : AI.glow, boxShadow: i >= 6 ? undefined : `0 0 14px ${AI.glow}88`, opacity: ease(f, L6 + 6 + i * 3, 8) }} />
            ))}
            <div style={{ position: 'absolute', left: 300, width: 1300, top: 220 + 6 * 66 - 14, height: 0, borderTop: `7px dashed ${C.red}`, opacity: ease(f, L6 + 40, 10) }} />
            <div style={{ position: 'absolute', left: 1640, top: 220 + 6 * 66 - 36, fontSize: 80, fontWeight: 900, color: C.red, opacity: ease(f, L6 + 40, 10), transform: `translateX(${-60 * (1 - ease(f, L6 + 40, 24))}px)` }}>{'✂'}</div>
          </Win>
        </AIPanel>
      </Win>
    </>
  );
};

const SettingCard: React.FC<{ x: number; w: number; start: number; title: string; sub: string; idx: number; color: string }> = ({ x, w, start, title, sub, idx, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 230, width: w, height: 540, borderRadius: 36, background: '#fff', borderTop: `12px solid ${color}`, boxShadow: '0 10px 36px rgba(30,40,80,0.12)', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.ink }}>{title}</div>
      <Knob cx={w / 2} cy={310} size={220} idx={idx} labels={false} start={start} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 460, textAlign: 'center', fontSize: 48, fontWeight: 900, color }}>{sub}</div>
    </div>
  );
};
const RealUse: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const hs = ease(f, L3 + 24, 50);
  return (
    <>
      <Label x={960} y={130} start={4} size={86} color={C.ink}>{t('Which setting?', '调到多少？')}</Label>
      <SettingCard x={90} w={560} start={L1} title={t('Math & facts', '数学、查事实')} sub={t('low', '低一点')} idx={0.4} color={C.blue} />
      <SettingCard x={680} w={560} start={L2} title={t('Stories & jokes', '故事、笑话')} sub={t('higher', '高一点')} idx={3.4} color={C.amber} />
      {f >= L3 && (
        <div style={{ position: 'absolute', left: 1270, top: 230, width: 560, height: 540, borderRadius: 36, background: '#fff', borderTop: `12px solid ${C.violet}`, boxShadow: '0 10px 36px rgba(30,40,80,0.12)', transform: `scale(${pop(f, L3)})`, opacity: ease(f, L3, 8) }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.ink }}>{t('Settings', '设置')}</div>
          <div style={{ position: 'absolute', left: 40, top: 190, fontSize: 50, fontWeight: 800, color: C.violet }}>{t('temperature', '温度')}</div>
          <div style={{ position: 'absolute', left: 50, top: 300, width: 460, height: 18, borderRadius: 9, background: '#e3e6ee' }} />
          <div style={{ position: 'absolute', left: 50, top: 300, width: 460 * hs, height: 18, borderRadius: 9, background: C.violet }} />
          <div style={{ position: 'absolute', left: 50 + 460 * hs - 28, top: 280, width: 56, height: 56, borderRadius: 28, background: '#fff', border: `8px solid ${C.violet}`, boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />
          <svg style={{ position: 'absolute', left: 50 + 460 * hs - 10, top: 330 }} width={90} height={110} viewBox="0 0 90 110">
            <rect x={26} y={4} width={18} height={56} rx={9} fill="#ffd9b0" stroke="#7a4a1a" strokeWidth={3} />
            <rect x={14} y={44} width={52} height={50} rx={16} fill="#ffd9b0" stroke="#7a4a1a" strokeWidth={3} />
          </svg>
        </div>
      )}
    </>
  );
};

const Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const odd = t('dragon toaster spoon purple the sing sock', '龙 烤面包机 勺子 紫色 的 唱 袜子').split(' ');
  const wall = [AI.amber, '#ff8bd0', '#ffc247', '#ff8bd0', AI.amber, '#ffc247', '#ff8bd0'];
  const kidx = f < L1 ? 4 : lerp(4, 0, ease(f, L1, 30));
  return (
    <Dark scene={scene}>
      <Knob cx={300} cy={470} size={280} idx={kidx} start={0} />
      <Win from={0} to={L1}>
        <Label x={720} y={250} start={6} size={54} color="#fff" center={false}>{START}…</Label>
        <div style={{ position: 'absolute', left: 720, top: 340, width: 1100, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
          {odd.map((w, i) => <div key={i} style={{ fontSize: 58, fontWeight: 900, color: wall[i], background: 'rgba(255,194,71,0.12)', border: `3px solid ${wall[i]}`, borderRadius: 18, padding: '4px 22px', opacity: ease(f, 14 + i * (L1 - 40) / 7, 8), transform: `rotate(${(i * 37 % 9) - 4}deg)` }}>{w}</div>)}
        </div>
        <Pill x={1270} y={680} start={L1 - 50} color={C.red} size={50}>{t('stops making sense', '讲不通了')}</Pill>
      </Win>
      <Win from={L1 + 18} to={L3}>
        {[0, 1, 2].map((i) => <Story key={i} x={720} y={300 + i * 100} start={L1 + 24 + i * 14} i={0} size={52} grey />)}
        <Pill x={1270} y={680} start={L2 + 14} color={C.violet} size={56}>{t('likeliest ≠ true', '最可能 ≠ 对')}</Pill>
      </Win>
      <Win from={L3}>
        <div style={{ position: 'absolute', left: 960 - 190, top: 190, width: 380, height: 330, borderRadius: 30, background: '#fff', padding: '28px 34px', boxSizing: 'border-box', transform: `scale(${pop(f, L3 + 2)})`, boxShadow: '0 10px 40px rgba(0,0,0,0.4)' }}>
          {range(3).map((i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, height: 90, opacity: ease(f, L3 + 10 + i * 12, 8) }}>
              <CheckSvg size={64} color={C.green} /><div style={{ flex: 1, height: 18, borderRadius: 9, background: '#d6dae6' }} />
            </div>
          ))}
        </div>
        <Label x={960} y={580} start={L3 + 30} size={64} color={AI.glow} glow>{t('check important facts', '重要的事情要核实')}</Label>
      </Win>
    </Dark>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const FS = 46;
  const defs = [
    { t: t('Fractions: 2/5 < 1/2', '分数比较：2/5 < 1/2'), color: C.primary, start: at(scene, 1, 0.1), gx: 200, gy: 200 },
    { t: t('Circle slices: 120°', '圆的几分之几：120°'), color: C.violet, start: at(scene, 1, 0.55), gx: 0, gy: 200 },
    { t: t('About how many: 1/3 × 60 = 20', '估一估：1/3 × 60 = 20'), color: C.blue, start: at(scene, 2, 0.05), gx: 200, gy: 360 },
    { t: t('Squares: 3 × 3 = 9', '平方：3 × 3 = 9'), color: C.amber, start: at(scene, 2, 0.6), gx: 0, gy: 360 },
  ].map((c) => ({ ...c, w: Math.round([...c.t].reduce((a, ch) => a + (/[一-鿿：]/.test(ch) ? FS : FS * 0.56), 0) + 80) }));
  defs[1].gx = 200 + defs[0].w + 30; defs[3].gx = 200 + defs[2].w + 30;
  const rowA = defs[0].w + defs[1].w + 30, rowB = defs[2].w + defs[3].w + 30;
  const fin = [(1920 - rowA) / 2, (1920 - rowA) / 2 + defs[0].w + 30, (1920 - rowB) / 2, (1920 - rowB) / 2 + defs[2].w + 30];
  const g = ease(f, L3, 24);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 120, width: 1620, height: 700, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      {defs.map((c, i) => {
        const x = c.gx + (fin[i] - c.gx) * g, y = c.gy + ((i < 2 ? 250 : 400) - c.gy) * g;
        if (f < c.start) return null;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: c.w, height: 120, borderRadius: 60, background: c.color, color: '#fff', fontSize: FS, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, c.start)})`, transformOrigin: '0 50%', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{c.t}</div>;
      })}
      <div style={{ position: 'absolute', left: 230, top: 640, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, L3 + 14) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{t('Grade 5–7 math', '5–7年级数学')}</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const idx = f < L1 ? 3.2 : 4 * ease(f, L1 + 2, 56);
  return (
    <Dark scene={scene} out={false}>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, fontSize: 62, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, 12) }}>
        {t(<>The AI spins a spinner of <Glow>chances</Glow>. Temperature sets how <Glow color={AI.amber}>wild</Glow> it is.</> as unknown as string, '')}
        {ZH && <>AI用一个<Glow>可能性</Glow>转盘选词。温度决定它有多<Glow color={AI.amber}>疯狂</Glow>。</>}
      </div>
      <Knob cx={520} cy={580} size={300} idx={idx} start={0} />
      <Spinner cx={1360} cy={560} size={440} icon={80} start={0} arrow={spinTo(f, L1 + 10, 60, 0, 332, 2)} />
      <Win from={L2 - 4}>
        <SignOff start={L2 + 4} text={t('Keep spinning!', '继续转起来！')} tagline={t('The Math Inside AI', 'AI里的数学')} />
      </Win>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 740, display: 'flex', justifyContent: 'center', ...fadeUp(f, L2 + 40) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{t('Next: edges in a photo', '下一期：照片里的边缘')}</div>
      </div>
    </Dark>
  );
};

// ---------- thumbnails (packaging.md): b = default ----------
const ThumbHook: React.FC<{ size?: number; children: React.ReactNode }> = ({ size = 100, children }) => (
  <div style={{ position: 'absolute', left: 44, top: 22, right: 20, fontSize: size, fontWeight: 900, lineHeight: 1.02, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.7)', fontFamily: FONT }}>{children}</div>
);
const TKnob: React.FC<{ cx: number; cy: number; size: number }> = ({ cx, cy, size }) => <Knob start={-100} cx={cx} cy={cy} size={size} idx={3.5} labels={['0', '', '', '', t('MAX', '最大')]} fs={Math.round(size * 0.13)} />;
const ThumbB: React.FC = () => (
  <AIPanel style={{ fontFamily: FONT }}>
    <ThumbHook>{t(<>Dragon or <Glow color={AI.amber}>TOASTER</Glow>?</> as unknown as string, '')}{ZH && <>龙，还是<Glow color={AI.amber}>烤面包机</Glow>？</>}</ThumbHook>
    <TKnob cx={300} cy={440} size={330} />
    <Spinner start={-100} cx={940} cy={450} size={470} icon={100} arrow={332} blur />
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1280} height={720}><path d="M 780 228 A 234 234 0 0 1 1060 262" fill="none" stroke={AI.amber} strokeWidth={14} strokeLinecap="round" opacity={0.0} /></svg>
  </AIPanel>
);
const ThumbA: React.FC = () => {
  const Row = ({ y, i, a, b }: { y: number; i: number; a: string; b: string }) => (
    <>
      <div style={{ position: 'absolute', left: 44, top: y, width: 640, background: C.blue, color: '#fff', borderRadius: 30, borderBottomRightRadius: 8, padding: '14px 26px', fontSize: 46, fontWeight: 800, lineHeight: 1.15 }}>{a}</div>
      <div style={{ position: 'absolute', left: 120, top: y + 120, width: 620, whiteSpace: 'nowrap', background: '#fff', color: C.ink, borderRadius: 30, borderBottomLeftRadius: 8, padding: '10px 26px', fontSize: ZH ? 54 : 64, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 16 }}><Icon i={i} size={110} />{b}</div>
    </>
  );
  return (
    <AIPanel style={{ fontFamily: FONT }}>
      <ThumbHook size={92}>{ZH ? <>同一个故事，<Glow>两种结局</Glow></> : <>Same Story, 2 <Glow>ENDINGS</Glow></>}</ThumbHook>
      <Row y={170} i={0} a={t('Once upon a time, there was a…', '从前，森林里住着……')} b={t('…dragon.', '……一条龙。')} />
      <Row y={430} i={2} a={t('Once upon a time, there was a…', '从前，森林里住着……')} b={t('…toaster!', '……烤面包机！')} />
      <Spinner start={-100} cx={1010} cy={440} size={380} icon={72} arrow={332} />
    </AIPanel>
  );
};
const ThumbC: React.FC = () => (
  <AIPanel style={{ fontFamily: FONT }}>
    <div style={{ position: 'absolute', left: 50, top: 140, width: 700, whiteSpace: 'nowrap', fontSize: 118, fontWeight: 900, lineHeight: 1.05, textShadow: '0 4px 24px rgba(0,0,0,0.7)' }}>
      {ZH ? <>AI在<br />转<Glow color={AI.amber}>转盘</Glow>？</> : <>AI Spins<br />a <Glow color={AI.amber}>WHEEL</Glow>?</>}
    </div>
    <Spinner start={-100} cx={990} cy={390} size={600} icon={90} arrow={145} labelR={0.82}
      labels={FRACS.map((s) => <Tex key={s} tex={s} size={84} color="#fff" />)} />
    <Knob start={-100} cx={150} cy={620} size={130} idx={2.3} labels={false} />
  </AIPanel>
);
export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'b';
  return v === 'a' ? <ThumbA /> : v === 'c' ? <ThumbC /> : <ThumbB />;
};

/** WeChat Channels 3:4 / 4:3 cover (zh twin only renders it): knob + spinner, hook, series line. No answer, no link. */
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const hook = (size: number) => (
    <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
      <div>龙，还是</div><div><Glow color={AI.amber}>烤面包机</Glow>？</div>
    </div>
  );
  const line = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 800, color: '#c9d2ff' }}>AI里的数学 · 第8期</div>;
  if (!wide) {
    return (
      <AIPanel style={{ fontFamily: ZH_FONT }}>
        <Knob start={-100} cx={540} cy={290} size={340} idx={3.5} labels={['0', '', '', '', '最大']} fs={44} />
        <Spinner start={-100} cx={540} cy={790} size={460} icon={90} arrow={332} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1040, display: 'flex', justifyContent: 'center' }}>{hook(130)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1350, display: 'flex', justifyContent: 'center' }}>{line(48)}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <Knob start={-100} cx={300} cy={700} size={300} idx={3.5} labels={['0', '', '', '', '最大']} fs={40} />
      <Spinner start={-100} cx={1020} cy={560} size={620} icon={110} arrow={332} />
      <div style={{ position: 'absolute', left: 70, top: 70 }}>{hook(104)}</div>
      <div style={{ position: 'absolute', left: 80, bottom: 60 }}>{line(44)}</div>
    </AIPanel>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, hello: Hello, recall: Recall, chances: Chances, dial0: Dial0, try1: Try1, 'try1-answer': Try1Answer,
  spinner: SpinnerScene, try2: Try2, 'try2-answer': Try2Answer, cool: Cool, hot: Hot, name: Name, 'real-use': RealUse,
  limit: Limit, 'math-used': MathUsed, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge={t('The Math Inside AI', 'AI里的数学')} font={FONT} /> : null;
