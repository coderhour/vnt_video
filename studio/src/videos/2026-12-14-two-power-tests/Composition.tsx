import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-two-power-tests';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the 7 side: powers of 2
const VIO = C.violet; // the 11 side: powers of 3
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const GS = 'rgba(12, 194, 129, 0.16)';
const VS = 'rgba(123, 97, 255, 0.14)';
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken `word` in line i (words.json, whisper-aligned), plus an optional offset. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let c = 0;
  for (const [t, f] of ws) {
    if (t === word && c++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here); one-word lines have no word list. */
const endOf = (s: Scene, i: number) => {
  const l = s.lines[i];
  const ws = WS(s, i);
  return Math.min(l.from + l.frames - 4, l.from + (ws ? ws[ws.length - 1][1] + 14 : l.frames - 6));
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Slides a group in from the right (rings in the traps scene). */
const SlideIn: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 24);
  if (f < start) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateX(${(1 - p) * 420}px)` }}>{children}</div>;
};

// ---------- loop ring ----------
const Ring: React.FC<{
  cx: number; cy: number; r: number; labels: string[]; color: string; start: number; end?: number;
  nodeAt?: number[]; dot?: [number, number][]; glow?: [number, number][]; plain?: boolean; nr?: number; fs?: number;
}> = ({ cx, cy, r, labels, color, start, end = INF, nodeAt, dot, glow = [], plain = false, nr = 48, fs = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const N = labels.length;
  const ang = (k: number) => ((-90 + (360 * k) / N) * Math.PI) / 180;
  const pos = (k: number) => [cx + r * Math.cos(ang(k)), cy + r * Math.sin(ang(k))];
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  let dk: number | null = null;
  if (dot && f >= dot[0][0]) {
    dk = dot[dot.length - 1][1];
    for (let i = 0; i + 1 < dot.length; i++) {
      if (f < dot[i + 1][0]) {
        dk = interpolate(f, [dot[i][0], dot[i + 1][0]], [dot[i][1], dot[i + 1][1]], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        break;
      }
    }
  }
  const frac = dk === null ? 0 : Math.abs(dk - Math.round(dk));
  const halo = dk === null ? 0 : Math.max(0, 1 - frac * 4);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: o }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeOpacity={0.4} strokeWidth={9} />
      {labels.map((_, k) => {
        const [ax, ay] = pos(k + 0.5);
        const deg = (ang(k + 0.5) * 180) / Math.PI + 90;
        const a = nodeAt ? ease(f, nodeAt[(k + 1) % N], 10) : 1;
        return <polygon key={`a${k}`} points="-15,-17 -15,17 22,0" fill={color} opacity={a} transform={`translate(${ax} ${ay}) rotate(${deg})`} />;
      })}
      {dk !== null && <circle cx={pos(dk)[0]} cy={pos(dk)[1]} r={17} fill={AMB} stroke="#fff" strokeWidth={4} />}
      {labels.map((lab, k) => {
        const [px, py] = pos(k);
        const a = nodeAt ? ease(f, nodeAt[k], 10) : 1;
        const sc = nodeAt ? Math.min(1.1, pop(f, nodeAt[k])) : 1;
        const g = glow.find(([gk, gs]) => gk === k && f >= gs);
        const gp = g ? 0.5 + 0.5 * Math.sin((f - g[1]) / 5) : 0;
        const near = dk !== null && Math.abs(((dk - k) % N + N) % N) < 0.001 ? 1 : 0;
        void near;
        return (
          <g key={k} opacity={a} transform={`translate(${px} ${py}) scale(${sc})`}>
            {g && <circle r={nr + 14 + 6 * gp} fill={OK} fillOpacity={0.25} stroke={OK} strokeWidth={6} />}
            <circle r={nr} fill={g ? '#e8fbef' : '#fff'} stroke={g ? OK : color} strokeWidth={7} />
            {!plain && <text y={2} fontSize={fs} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>{lab}</text>}
          </g>
        );
      })}
      {dk !== null && halo > 0.01 && (() => {
        const [hx, hy] = pos(dk as number);
        return <circle cx={hx} cy={hy} r={nr + 12} fill="none" stroke={AMB} strokeWidth={8} opacity={halo} />;
      })()}
    </svg>
  );
};

// ---------- remainder table ----------
type TRow = { n: string; val: string; vs: number; rem?: string; rs?: number };
const RH = 88;
const PowTable: React.FC<{ x: number; y: number; color: string; powTex: string; headAt: number; remHead: string; remAt: number; rows: TRow[]; glow?: [number, number][]; w?: number }> = ({
  x, y, color, powTex, headAt, remHead, remAt, rows, glow = [], w = 880,
}) => {
  const f = useCurrentFrame();
  const h = 112 + rows.length * RH;
  return (
    <>
      <Card x={x} y={y} w={w} h={h} start={headAt - 4} color={color} />
      <div style={{ position: 'absolute', left: x + 20, top: y + 16, width: 140, textAlign: 'center', fontSize: 52, fontWeight: 900, color, opacity: ease(f, headAt, 10) }}>n</div>
      <div style={{ position: 'absolute', left: x + 190, top: y + 14, width: 240, textAlign: 'center', opacity: ease(f, headAt, 10) }}><Tex tex={powTex} size={60} color={color} /></div>
      <div style={{ position: 'absolute', left: x + 450, top: y + 16, width: 410, textAlign: 'center', fontSize: 50, fontWeight: 900, color, opacity: ease(f, remAt, 10), whiteSpace: 'nowrap' }}>{remHead}</div>
      <div style={{ position: 'absolute', left: x + 24, top: y + 98, width: w - 48, height: 5, borderRadius: 3, background: C.line, opacity: ease(f, headAt, 10) }} />
      {rows.map((r, i) => {
        const ry = y + 112 + i * RH;
        const g = glow.find(([gi, gs]) => gi === i && f >= gs);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + 20, top: ry, width: 140, height: 76, textAlign: 'center', fontSize: 56, fontWeight: 800, lineHeight: '76px', color: C.muted, opacity: ease(f, r.vs, 8) }}>{r.n}</div>
            <div style={{ position: 'absolute', left: x + 190, top: ry, width: 240, height: 76, textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: '76px', opacity: ease(f, r.vs, 8), transform: `translateY(${(1 - ease(f, r.vs, 10)) * 12}px)` }}>{r.val}</div>
            {r.rem !== undefined && r.rs !== undefined && (
              <div style={{ position: 'absolute', left: x + 560, top: ry, width: 190, height: 76, textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: '70px', color, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${g ? OK : 'transparent'}`, background: g ? 'rgba(33,196,93,0.18)' : 'transparent', opacity: ease(f, r.rs, 8), transform: `scale(${Math.min(1.1, pop(f, r.rs))})` }}>{r.rem}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- 1-30 strip ----------
const SW = 66, SH = 70;
const Strip30: React.FC<{ x: number; y: number; start: number; end?: number; fill?: Record<number, [number, number]>; ring?: Record<number, number>; ringColor?: string }> = ({
  x, y, start, end = INF, fill = {}, ring = {}, ringColor = VIO,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 30 }, (_, i) => {
        const n = i + 1;
        const fl = fill[n];
        const rg = ring[n];
        const on = fl && f >= fl[0];
        const strong = on && fl[1] === 1;
        const rOn = rg !== undefined && f >= rg;
        return (
          <div key={n} style={{ position: 'absolute', left: (i % 15) * SW, top: Math.floor(i / 15) * SH, width: SW - 4, height: SH - 4, boxSizing: 'border-box', borderRadius: 12, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: `${SH - 12}px`,
            background: strong ? 'rgba(12,194,129,0.5)' : on ? 'rgba(12,194,129,0.2)' : '#fff', border: `4px solid ${rOn ? ringColor : on ? 'rgba(12,194,129,0.35)' : C.line}`, color: on || rOn ? C.ink : C.muted, transform: `scale(${strong ? 1 + 0.06 * Math.max(0, 1 - (f - fl[0]) / 14) : 1})` }}>{n}</div>
        );
      })}
    </div>
  );
};

// ---------- 1-100 grid ----------
const GW = 94, GH = 62;
const Grid100: React.FC<{ x: number; y: number; start: number; gAt: number; rAt: number; pulseAt: number }> = ({ x, y, start, gAt, rAt, pulseAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      {Array.from({ length: 100 }, (_, i) => {
        const n = i + 1;
        const appear = ease(f, start + i * 0.35, 8);
        const g = n % 3 === 0 && f >= gAt + (n / 3) * 1.2;
        const r = n % 5 === 0 && f >= rAt + (n / 5) * 1.5;
        const both = n % 15 === 0;
        const pl = both && f >= pulseAt ? Math.sin(Math.PI * Math.min(1, (f - pulseAt) / 30)) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: (i % 10) * GW, top: Math.floor(i / 10) * GH, width: GW - 4, height: GH - 4, boxSizing: 'border-box', borderRadius: 10, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: `${GH - 14}px`, opacity: appear,
            background: g ? 'rgba(12,194,129,0.42)' : '#fff', border: `${r ? 5 : 2}px solid ${r ? VIO : C.line}`, color: g || r ? C.ink : C.muted, transform: `scale(${1 + 0.16 * pl})`, zIndex: pl > 0 ? 2 : 0,
            boxShadow: pl > 0.05 ? `0 0 ${18 * pl}px ${OK}` : 'none' }}>{n}</div>
        );
      })}
    </div>
  );
};

// ---------- the choice row ----------
const CH = ['3', '6', '7', '20', '33'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: (number | undefined)[]; start?: number; end?: number }> = ({
  x, y, size, pulses = [], greenAt = INF, reds = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const red = reds[i] !== undefined && f >= (reds[i] as number);
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {red && <div style={{ position: 'absolute', left: -4, right: -4, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

/** Highlight sweep in a given colour. */
const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = GS, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 215, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      For how many positive integers <Tex tex="n" size={sz} /> <Hl on={m1}>from {t('1')} to {t('100')}</Hl> is <Hl on={m2}>{t(T`2^{n}-1`)} a multiple of {t('7')}</Hl> and also <Hl on={m3} color={VS}>{t(T`3^{n}-1`)} a multiple of {t('11')}</Hl>?
    </div>
  );
};

// ---------- intro ----------
const EXPR = T`2^{100}-1`;
const Calc: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <svg width={130} height={150} viewBox="0 0 130 150" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <rect x={10} y={10} width={110} height={130} rx={16} fill="#fff" stroke={C.muted} strokeWidth={7} />
      <rect x={24} y={24} width={82} height={30} rx={6} fill={C.line} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={36 + c * 29} cy={78 + r * 22} r={7} fill={C.muted} />))}
      <line x1={8} y1={142} x2={122} y2={8} stroke={RED} strokeWidth={11} strokeLinecap="round" />
    </svg>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const by = wd(scene, 0, 'by');
  const head = wd(scene, 0, 'all');
  return (
    <>
      <div style={{ position: 'absolute', left: 800, top: 380, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap' }}><div style={fadeUp(f, 0, 6)}><Tex tex={EXPR} size={170} /></div></div>
      <div style={{ position: 'absolute', left: 1230, top: 300, opacity: ease(f, by, 10), transform: `scale(${0.9 + 0.1 * ease(f, by, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 40px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>÷ 7 ?</div>
      <div style={{ position: 'absolute', left: 330, top: 95, opacity: ease(f, wd(scene, 0, 'paz'), 8), display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 54, fontWeight: 900 }}>Paz</div>
        <svg width={150} height={110} viewBox="0 0 150 110">
          <circle cx={14} cy={96} r={7} fill="#fff" stroke={MET} strokeWidth={4} />
          <circle cx={34} cy={78} r={11} fill="#fff" stroke={MET} strokeWidth={4} />
          <ellipse cx={90} cy={46} rx={55} ry={36} fill="#fff" stroke={MET} strokeWidth={5} />
          <circle cx={68} cy={46} r={6} fill={MET} /><circle cx={90} cy={46} r={6} fill={MET} /><circle cx={112} cy={46} r={6} fill={MET} />
        </svg>
      </div>
      <Calc x={660} y={60} start={head} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const pulses = [wd(scene, 4, 'three'), wd(scene, 4, 'six'), wd(scene, 4, 'seven'), wd(scene, 4, 'twenty'), wd(scene, 4, 'thirty-three')];
  return (
    <>
      <div style={{ position: 'absolute', left: 800 + 160 * k, top: 380 - 255 * k, transform: `translate(-50%, -50%) scale(${1 - 0.55 * k})`, whiteSpace: 'nowrap' }}><Tex tex={EXPR} size={170} /></div>
      <QCard w={1800} sz={54} m1={wd(scene, 1, 'from')} m2={at(scene, 2)} m3={at(scene, 3)} />
      <ChoiceRow x={120} y={480} size={64} pulses={pulses} start={8} />
    </>
  );
};

// ---------- asked ----------
const DIGITS31 = '1267650600228229401496703205376';
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const two = wd(scene, 0, 'two');
  const th = wd(scene, 0, 'thirty-one');
  const L2 = at(scene, 1);
  const shown = Math.floor(interpolate(f, [two + 10, th], [0, 31], clamp));
  return (
    <>
      <Card x={60} y={150} w={780} h={230} start={4} color={GRN} />
      <div style={{ position: 'absolute', left: 90, top: 164, opacity: ease(f, 6, 10) }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: GRN }}>Rule 7</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 6, whiteSpace: 'nowrap' }}><Tex tex={T`2^{n}-1`} size={66} /><span style={{ fontSize: 48, fontWeight: 800 }}>is a multiple of 7</span></div>
      </div>
      <Card x={1080} y={150} w={780} h={230} start={14} color={VIO} />
      <div style={{ position: 'absolute', left: 1110, top: 164, opacity: ease(f, 16, 10) }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: VIO }}>Rule 11</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 6, whiteSpace: 'nowrap' }}><Tex tex={T`3^{n}-1`} size={66} /><span style={{ fontSize: 48, fontWeight: 800 }}>is a multiple of 11</span></div>
      </div>
      <Chip x={960} y={235} center start={wd(scene, 0, 'once')} color={AMB} size={56}>AND</Chip>
      <Win from={two} to={L2}>
        <Eq x={460} y={440} start={two} tex={T`2^{100}=`} size={84} />
        <div style={{ position: 'absolute', left: 760, top: 462, fontFamily: 'monospace', fontSize: 50, fontWeight: 700, letterSpacing: 1, whiteSpace: 'nowrap' }}>{DIGITS31.slice(0, shown)}</div>
        <Chip x={960} y={600} center start={th} color={VIO} soft size={52}>31 digits</Chip>
      </Win>
      <Chip x={960} y={560} center start={wd(scene, 1, 'only')} color={GRN} size={58}>only the remainder matters</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={150} />
    <ChoiceRow x={60} y={520} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: powers of 2 by 7 ----------
const TX = 60, TY = 135;
const RING7 = { cx: 1450, cy: 320, r: 165 };
const Seven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const rows: TRow[] = [
    { n: '1', val: '2', vs: w(0, 'two'), rem: '2', rs: w(1, 'two', 1) },
    { n: '2', val: '4', vs: w(0, 'four'), rem: '4', rs: w(1, 'four', 1) },
    { n: '3', val: '8', vs: w(0, 'eight'), rem: '1', rs: w(1, 'one') },
    { n: '4', val: '16', vs: w(0, 'sixteen'), rem: '2', rs: w(3, 'loop') },
  ];
  const ry = (i: number) => TY + 112 + i * RH + 38;
  const strong: Record<number, [number, number]> = { 3: [w(5, 'three'), 1], 6: [w(5, 'six'), 1], 9: [w(5, 'nine'), 1] };
  for (let n = 12, j = 0; n <= 30; n += 3, j++) strong[n] = [w(5, 'every', 0, 6 + j * 5), 0];
  const dotKeys: [number, number][] = [[0, 2], [w(3, 'two'), 3], [w(3, 'four', 0), 4], [w(3, 'eight'), 5], [w(6, 'leaves'), 5], [w(7, 'two'), 6]];
  return (
    <>
      <PowTable x={TX} y={TY} color={GRN} powTex={T`2^{n}`} headAt={w(0, 'table')} remHead="remainder ÷ 7" remAt={w(0, 'by')} rows={rows} glow={[[2, w(4, 'one', 1)]]} />
      {/* L2: 8 = 7 + 1 */}
      <Win from={w(1, 'eight', 1)} to={L4}>
        <EqSplit x={1000} y={ry(2) - 36} size={66} parts={[[T`8 =`, w(1, 'eight', 1)], [T`7`, w(1, 'seven')], [T`+\,1`, w(1, 'plus')]]} />
      </Win>
      {/* L3: arrow remainder to the next */}
      <Win from={w(2, 'next')} to={L4}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${TX + 760} ${ry(0) + 6} C ${TX + 870} ${ry(0) + 16} ${TX + 870} ${ry(1) - 16} ${TX + 770} ${ry(1) - 4}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" />
          <polygon points="-16,-14 -16,14 20,0" fill={AMB} transform={`translate(${TX + 772} ${ry(1) - 4}) rotate(190)`} />
        </svg>
        <Chip x={1000} y={ry(0) + 14} start={w(2, 'double')} color={AMB} soft size={54}>× 2, take out 7s</Chip>
      </Win>
      {/* L4: ring */}
      <Ring {...RING7} labels={['2', '4', '1']} color={GRN} start={L4 - 4} nodeAt={[w(3, 'two', 0, -6), w(3, 'four', 0, -6), w(3, 'one', 0, -6)]} dot={dotKeys}
        glow={[[2, w(4, 'one', 1)]]} end={L8 + 400} />
      <EqSplit x={1090} y={540} end={L5} parts={[[T`1 \times 2 =`, L4 + 6], [T`2`, w(3, 'two')]]} />
      <EqSplit x={1090} y={620} end={L5} parts={[[T`2 \times 2 =`, w(3, 'two', 1, -6)], [T`4`, w(3, 'four')]]} />
      <EqSplit x={1090} y={700} end={L5} parts={[[T`4 \times 2 =`, w(3, 'four', 1, -6)], [T`8`, w(3, 'eight')]]} />
      <Chip x={1530} y={706} start={w(3, 'leaves')} end={L5} color={GRN} soft size={52}>leaves 1</Chip>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <Eq x={1100} y={560} start={L5 + 2} tex={T`2^{n}-1\ \text{is a multiple of}\ 7`} size={56} />
        <Chip x={1100} y={680} start={w(4, 'one', 1)} color={OK} size={56}>remainder 1</Chip>
      </Win>
      {/* L6: 1-30 strip */}
      <Strip30 x={TX} y={650} start={L6 + 4} fill={strong} />
      <Chip x={1100} y={600} start={w(5, 'multiple')} end={L7} color={GRN} soft size={56}>multiples of 3</Chip>
      {/* L7: 99 leaves 1 */}
      <Win from={L7} to={L8}>
        <Eq x={1110} y={560} start={w(6, 'check')} tex={EXPR} size={64} />
        <Chip x={1110} y={680} start={w(6, 'ninety-nine')} color={GRN} soft size={52}>99: multiple of 3</Chip>
      </Win>
      {/* L8: one more step lands on 2 */}
      <Win from={L8} to={INF}>
        <Eq x={1110} y={560} start={L8 + 2} tex={EXPR} size={64} />
        <EqSplit x={1110} y={640} parts={[[T`100 =`, w(7, 'hundred')], [T`99\,+\,1`, w(7, 'one')]]} size={62} />
        <Chip x={1110} y={730} start={w(7, 'two')} color={RED} size={52}>remainder 2: not a multiple</Chip>
        <Chip x={1620} y={565} start={w(7, 'multiple')} color={OK} size={54}>Paz ✓</Chip>
      </Win>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// ---------- solution 1: powers of 3 by 11 ----------
const Eleven: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const rows: TRow[] = [
    { n: '1', val: '3', vs: w(0, 'three', 1), rem: '3', rs: w(1, 'three', 1) },
    { n: '2', val: '9', vs: w(0, 'nine'), rem: '9', rs: w(1, 'nine', 1) },
    { n: '3', val: '27', vs: w(0, 'twenty-seven'), rem: '5', rs: w(1, 'five') },
  ];
  const ring: Record<number, number> = {};
  for (let n = 5, j = 0; n <= 30; n += 5, j++) ring[n] = w(4, 'five', 0, 4 + j * 5);
  return (
    <>
      <PowTable x={TX} y={TY} color={VIO} powTex={T`3^{n}`} headAt={w(0, 'powers')} remHead="remainder ÷ 11" remAt={w(0, 'eleven')} rows={rows} glow={[[2, w(1, 'five')]]} />
      <Win from={w(1, 'nine', 2)} to={L4}>
        <EqSplit x={1000} y={190} parts={[[T`9 \times 3 =`, w(1, 'nine', 2)], [T`27`, w(1, 'twenty-seven')]]} />
        <Chip x={1480} y={192} start={w(1, 'five')} color={VIO} soft size={50}>leaves 5</Chip>
      </Win>
      <Win from={at(scene, 2)} to={L4}>
        <EqSplit x={1000} y={330} parts={[[T`5 \times 3 =`, at(scene, 2)], [T`15`, w(2, 'fifteen')]]} />
        <Chip x={1480} y={332} start={w(2, 'four')} color={VIO} soft size={50}>leaves 4</Chip>
        <EqSplit x={1000} y={470} parts={[[T`4 \times 3 =`, w(2, 'four', 1)], [T`12`, w(2, 'twelve')]]} />
        <Chip x={1480} y={462} start={w(2, 'one')} color={OK} size={66}>leaves 1</Chip>
      </Win>
      <Ring cx={1450} cy={320} r={165} labels={['3', '9', '5', '4', '1']} color={VIO} start={L4 - 4} nodeAt={[w(3, 'three'), w(3, 'nine'), w(3, 'five', 1), w(3, 'four'), w(3, 'one')]}
        dot={[[w(3, 'three'), 0], [w(3, 'nine'), 1], [w(3, 'five', 1), 2], [w(3, 'four'), 3], [w(3, 'one'), 4], [w(3, 'one', 0, 24), 5]]} end={L5 + 400} />
      <Chip x={1450} y={560} center start={w(3, 'long')} end={L5} color={VIO} size={62}>5 long</Chip>
      <Win from={L5} to={INF}>
        <Eq x={1060} y={560} start={L5 + 2} tex={T`3^{n}-1\ \text{is a multiple of}\ 11`} size={56} />
        <Chip x={1060} y={680} start={w(4, 'multiple', 1)} color={VIO} soft size={56}>multiples of 5</Chip>
      </Win>
      <Strip30 x={TX} y={650} start={w(4, 'when')} ring={ring} />
    </>
  );
};

// ---------- solution 1: both ----------
const BothScene: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const names = ['fifteen', 'thirty', 'forty-five', 'sixty', 'seventy-five', 'ninety'];
  const vals = ['15', '30', '45', '60', '75', '90'];
  const answerAt = L5 + 4;
  return (
    <>
      <Grid100 x={940} y={140} start={4} gAt={w(0, 'three')} rAt={w(0, 'five', 0, -8)} pulseAt={w(1, 'fifteen')} />
      <Chip x={60} y={150} start={w(0, 'three')} color={GRN} size={50}>multiples of 3</Chip>
      <Chip x={60} y={236} start={w(0, 'five', 0, -8)} color={VIO} soft size={50}>multiples of 5</Chip>
      <Eq x={60} y={330} start={w(1, 'three', 1)} end={L3} tex={T`3 \times 5 =`} size={72} />
      <Eq x={400} y={330} start={w(1, 'fifteen')} end={L3} tex={T`15`} size={72} color={OK} />
      {vals.map((v, i) => (
        <Chip key={v} x={70 + (i % 3) * 150} y={310 + Math.floor(i / 3) * 100} start={w(2, names[i])} color={OK} size={56}>{v}</Chip>
      ))}
      <Chip x={1390} y={778} start={w(2, 'one', 0)} color={RED} soft size={52}>105</Chip>
      <Label x={1630} y={782} center={false} start={w(2, 'too')} color={RED} size={50}>too big</Label>
      {/* L4: bracket around the six */}
      <Win from={L4} to={INF}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 500 305 C 530 305 530 300 530 340 L 530 440 C 530 470 545 470 565 470 C 545 470 530 470 530 500 L 530 520 C 530 560 525 560 500 560" fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" />
        </svg>
      </Win>
      <ChoiceRow x={40} y={680} size={56} greenAt={answerAt} start={4} />
      <Confetti x={730} y={430} start={answerAt} seed={15} />
      <Badge x={730} y={430} value="6" start={answerAt} />
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

// ---------- solution 2: the pair clock ----------
const R7 = [2, 4, 1], R11 = [3, 9, 5, 4, 1];
const CX0 = 235, CW = 108;
const cxOf = (i: number) => CX0 + i * CW;
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  // column start frames
  const cs: number[] = [];
  cs[0] = w(1, 'one');
  cs[1] = w(1, 'two', 1);
  for (let i = 2; i < 14; i++) cs[i] = at(scene, 2) + 2 + (i - 2) * 5;
  cs[14] = w(3, 'one');
  const val = (i: number) => [R7[i % 3], R11[i % 5]];
  const cell = (i: number, ghost = false, top = 0) => {
    const [a, b] = val(i);
    const s = ghost ? L5 + 6 + i * 3 : cs[i];
    const win = i === 14 && !ghost && f >= cs[14];
    return (
      <div key={`${ghost ? 'g' : 'c'}${i}`} style={{ opacity: (ghost ? 0.5 : 1) * ease(f, s, 8) }}>
        <div style={{ position: 'absolute', left: cxOf(i) + 6, top: top + 218, width: CW - 12, height: 76, boxSizing: 'border-box', borderRadius: 16, background: win ? 'rgba(33,196,93,0.4)' : GS, border: `4px solid ${win ? OK : GRN}`, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: '68px', color: GRN }}>{a}</div>
        <div style={{ position: 'absolute', left: cxOf(i) + 6, top: top + 302, width: CW - 12, height: 76, boxSizing: 'border-box', borderRadius: 16, background: win ? 'rgba(33,196,93,0.4)' : VS, border: `4px solid ${win ? OK : VIO}`, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: '68px', color: VIO }}>{b}</div>
      </div>
    );
  };
  const brA = at(scene, 2) + 60;
  return (
    <>
      <Card x={40} y={135} w={1840} h={280} color={C.line} start={2} />
      <div style={{ position: 'absolute', left: 60, top: 226, width: 170, fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, 8, 10) }}>÷ 7</div>
      <div style={{ position: 'absolute', left: 60, top: 310, width: 170, fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, 16, 10) }}>÷ 11</div>
      <div style={{ position: 'absolute', left: 60, top: 142, width: 170, fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, cs[0], 10) }}>n</div>
      {Array.from({ length: 15 }, (_, i) => (
        <div key={`h${i}`} style={{ position: 'absolute', left: cxOf(i), top: 142, width: CW, textAlign: 'center', fontSize: 50, fontWeight: 800, color: i === 14 && f >= cs[14] ? OK : C.muted, opacity: ease(f, i === 14 ? w(3, 'fifteen') : cs[i], 8) }}>{i + 1}</div>
      ))}
      {Array.from({ length: 15 }, (_, i) => cell(i))}
      {/* brackets: green every 3 above, violet every 5 below */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 1, 2, 3, 4].map((g) => {
          const x0 = cxOf(g * 3) + 8, x1 = cxOf(g * 3 + 2) + CW - 8;
          const o = ease(f, w(2, 'three') + g * 6, 10);
          return <path key={`b${g}`} d={`M ${x0} 216 L ${x0} 209 L ${x1} 209 L ${x1} 216`} fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" opacity={o} />;
        })}
        {[0, 1, 2].map((g) => {
          const x0 = cxOf(g * 5) + 8, x1 = cxOf(g * 5 + 4) + CW - 8;
          const o = ease(f, w(2, 'five') + g * 6, 10);
          return <path key={`v${g}`} d={`M ${x0} 384 L ${x0} 392 L ${x1} 392 L ${x1} 384`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" opacity={o} />;
        })}
      </svg>
      <Chip x={400} y={445} center start={w(2, 'three')} end={L5} color={GRN} soft size={50}>repeats every 3</Chip>
      <Chip x={1180} y={445} center start={w(2, 'five')} end={L5} color={VIO} soft size={50}>repeats every 5</Chip>
      {/* L5: ghost copy + arc */}
      <Win from={L5} to={L6}>
        <Card x={40} y={505} w={1840} h={230} color={C.line} fill="transparent" start={L5} />
        {Array.from({ length: 15 }, (_, i) => cell(i, true, 306))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 1790 408 C 1900 490 200 430 330 506" fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" opacity={ease(f, L5 + 4, 20)} />
          <polygon points="-16,-14 -16,14 20,0" fill={AMB} transform="translate(332 510) rotate(85)" opacity={ease(f, L5 + 20, 8)} />
        </svg>
        <Chip x={1040} y={448} center start={w(4, 'fifteen')} color={AMB} size={52}>repeats every 15</Chip>
      </Win>
      {/* L6 */}
      <Win from={L6} to={INF}>
        <Card x={260} y={520} w={1400} h={260} color={GRN} />
        <Label x={960} y={548} start={L6 + 4} size={62} weight={900}>When would you pick this one?</Label>
        <Label x={960} y={660} start={w(5, 'short')} size={56} color={GRN}>short loops → watch them line up</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const reds = [w(3, 'three'), undefined, w(2, 'seven'), w(1, 'twenty'), w(0, 'thirty-three')];
  const CARD = { x: 60, y: 270, w: 1800, h: 550 };
  return (
    <>
      <ChoiceRow x={60} y={140} size={56} reds={reds} />
      {/* L1: 33 */}
      <Win from={L[0]} to={L[1]}>
        <Card {...CARD} start={L[0]} />
        <Chip x={120} y={310} start={w(0, 'seven')} color={GRN} soft size={56}>only the 7 rule</Chip>
        <Eq x={120} y={470} start={w(0, 'multiples')} tex={T`3,\ 6,\ 9,\ \dots`} size={90} />
        <Chip x={720} y={486} start={w(0, 'one')} color={C.muted} soft size={52}>up to 100</Chip>
        <Label x={1530} y={380} start={w(0, 'thirty-three', 1)} color={RED} size={190} weight={900}>33</Label>
      </Win>
      {/* L2: 20 */}
      <Win from={L[1]} to={L[2]}>
        <Card {...CARD} start={L[1]} />
        <Chip x={120} y={310} start={w(1, 'eleven')} color={VIO} soft size={56}>only the 11 rule</Chip>
        <Label x={120} y={470} center={false} start={w(1, 'multiples')} size={72}>multiples of 5</Label>
        <Label x={1330} y={380} start={w(1, 'twenty', 1)} color={RED} size={190} weight={900}>20</Label>
        <Chip x={960} y={640} center start={w(1, 'both')} color={OK} size={90}>both!</Chip>
      </Win>
      {/* L3: 7 */}
      <Win from={L[2]} to={L[3]}>
        <Card {...CARD} start={L[2]} />
        <Eq x={140} y={380} start={w(2, 'zero')} tex={rc('0')} size={110} />
        <Eq x={290} y={380} start={w(2, 'fifteen')} tex={T`15,\ 30,\ \dots,\ 90`} size={110} />
        <Strike x={125} y={445} w={90} start={w(2, 'but')} rot={-14} />
        <Chip x={140} y={590} start={w(2, 'n')} color={RED} size={60}>n starts at 1</Chip>
      </Win>
      {/* L4: 3 */}
      <Win from={L[3]} to={L[4]}>
        <Card {...CARD} start={L[3]} />
        <Chip x={140} y={330} start={w(3, 'six')} color={RED} soft size={64}>loop 6?</Chip>
        <Chip x={140} y={470} start={w(3, 'ten')} color={RED} soft size={64}>loop 10?</Chip>
        <Eq x={760} y={332} start={w(3, 'seven')} tex={T`7-1=6`} size={84} />
        <Eq x={760} y={472} start={w(3, 'eleven')} tex={T`11-1=10`} size={84} />
        <Strike x={125} y={372} w={420} start={w(3, 'eleven', 0, 24)} />
        <Strike x={125} y={512} w={470} start={w(3, 'eleven', 0, 30)} />
      </Win>
      {/* L5: 30 60 90, then the real rings */}
      <Win from={L[4]} to={INF}>
        <Card {...CARD} start={L[4]} />
        <Eq x={140} y={310} start={w(4, 'thirty')} tex={rc(T`30,\ 60,\ 90`)} size={90} />
        <Chip x={140} y={430} start={w(4, 'three')} color={RED} soft size={52}>only 3 of them</Chip>
        <SlideIn start={w(4, 'real')}>
          <Ring cx={980} cy={555} r={105} labels={['2', '4', '1']} color={GRN} start={0} nr={40} fs={48} />
          <Ring cx={1560} cy={550} r={125} labels={['3', '9', '5', '4', '1']} color={VIO} start={0} nr={38} fs={48} />
        </SlideIn>
        <Chip x={980} y={725} center start={w(4, 'three', 1)} color={GRN} size={50}>3 long</Chip>
        <Chip x={1560} y={735} center start={w(4, 'five')} color={VIO} size={50}>5 long</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; a: number; b: number; c: number }> = ({ x, y, w, sz, a, b, c }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  const op = (s: number) => ({ opacity: ease(f, s, 10) });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.5 }}>
      <span style={op(a)}>From {t('1')} to {t('100')}: </span>
      <span style={{ ...op(a), color: GRN }}>{t(T`2^{n}-1`)} a multiple of {t('5')}</span>
      <span style={op(b)}>, and </span>
      <span style={{ ...op(b), color: VIO }}>{t(T`3^{n}-1`)} a multiple of {t('13')}</span>
      <span style={op(b)}>. </span>
      <span style={op(c)}>How many <Tex tex="n" size={sz} />?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={wd(scene, 0, 'turn') - 6} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={110} y={270} w={1700} sz={66} a={wd(scene, 0, 'from')} b={at(scene, 1)} c={wd(scene, 1, 'how')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={250} w={1240} sz={56} a={0} b={0} c={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const end = endOf(scene, 4);
  return (
    <>
      <Win from={0} to={L3}>
        <Label x={480} y={132} start={w(0, 'double')} size={52} color={GRN}>double, take out 5s</Label>
        <Ring cx={480} cy={435} r={170} labels={['2', '4', '3', '1']} color={GRN} start={w(0, 'double')} nodeAt={[w(0, 'two'), w(0, 'four'), w(0, 'three'), w(0, 'one')]}
          dot={[[w(0, 'two'), 0], [w(0, 'four'), 1], [w(0, 'three'), 2], [w(0, 'one'), 3], [w(0, 'long'), 4]]} />
        <Eq x={120} y={560} start={w(0, 'eight')} tex={T`8 \to 3`} size={56} />
        <Eq x={120} y={640} start={w(0, 'six')} tex={T`6 \to 1`} size={56} />
        <Chip x={480} y={680} center start={w(0, 'four', 1)} color={GRN} size={58}>4 long</Chip>
        <Label x={1400} y={132} start={w(1, 'thirteens')} size={52} color={VIO}>triple, take out 13s</Label>
        <Ring cx={1400} cy={435} r={170} labels={['3', '9', '1']} color={VIO} start={w(1, 'triple')} nodeAt={[w(1, 'three'), w(1, 'nine'), w(1, 'one')]}
          dot={[[w(1, 'three'), 0], [w(1, 'nine'), 1], [w(1, 'twenty-seven'), 2], [w(1, 'one'), 3]]} />
        <Eq x={1290} y={620} start={w(1, 'twenty-seven')} tex={T`27`} size={64} />
        <Chip x={1420} y={624} start={w(1, 'leaves')} color={VIO} soft size={52}>leaves 1</Chip>
        <Chip x={1400} y={715} center start={w(1, 'three', 1)} color={VIO} size={58}>3 long</Chip>
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={960} y={170} center size={92} parts={[[T`4 \times 3 =`, w(2, 'four')], [T`12`, w(2, 'twelve')]]} />
        <Chip x={640} y={400} start={w(2, 'twelve', 1)} color={OK} size={92}>12</Chip>
        <Label x={960} y={410} start={w(2, 'up')} size={110} weight={900}>…</Label>
        <Chip x={1180} y={400} start={w(2, 'ninety-six')} color={OK} size={92}>96</Chip>
        <Chip x={960} y={610} center start={L4 + 30} end={L5} color={AMB} size={96}>?</Chip>
      </Win>
      <Confetti x={960} y={700} start={L5 + 4} seed={8} />
      <Badge x={960} y={710} value="8" start={L5 + 4} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Ring cx={560} cy={330} r={130} labels={['', '', '']} plain color={GRN} start={0} nr={30} dot={[[0, 0], [L2 - 20, 14]]} end={L3 + 400} />
      <Ring cx={1360} cy={330} r={150} labels={['', '', '', '', '']} plain color={VIO} start={6} nr={30} dot={[[0, 0], [L2 - 20, 20]]} end={L3 + 400} />
      <Label x={960} y={580} start={w(0, 'remainders')} end={L2} size={66} weight={900}>remainders of powers loop</Label>
      <Chip x={960} y={570} center start={w(1, 'n')} end={L3 + 400} color={VIO} soft size={60}>n must fit both loops</Chip>
      <Chip x={960} y={670} center start={w(1, 'least')} end={L3 + 400} color={GRN} size={60}>least common multiple</Chip>
      <Eq x={960} y={760} center start={w(1, 'least', 0, 20)} end={L3 + 400} tex={T`\text{LCM}(3, 5) = 15`} size={56} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep looping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-seven': Seven,
  'sol1-eleven': Eleven,
  'sol1-both': BothScene,
  sol2: Pairs,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two rule cards + a crossed calculator. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No', <span key="u" style={{ color: RED, fontSize: 84 }}>Calculator?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
      {[[T`2^{n}-1`, '÷ 7', GRN], [T`3^{n}-1`, '÷ 11', VIO]].map(([tex, d, col]) => (
        <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 24, background: '#fff', border: `10px solid ${col}`, borderRadius: 40, padding: '14px 30px', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
          <span style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={84} /></span>
          <div style={{ background: col, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>{d}</div>
        </div>
      ))}
      <svg width={122} height={138} viewBox="0 0 130 150" style={{ position: 'absolute', right: -30, top: -50, transform: 'rotate(10deg)' }}>
        <rect x={10} y={10} width={110} height={130} rx={16} fill="#fff" stroke={C.muted} strokeWidth={7} />
        <rect x={24} y={24} width={82} height={30} rx={6} fill={C.line} />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={36 + c * 29} cy={78 + r * 22} r={7} fill={C.muted} />))}
        <line x1={8} y1={142} x2={122} y2={8} stroke={RED} strokeWidth={12} strokeLinecap="round" />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
