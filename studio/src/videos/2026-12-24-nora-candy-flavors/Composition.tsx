import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nora-candy-flavors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
// candy flavors
const CH = '#e0533d'; // cherry
const LI = '#0cc281'; // lime
const LE = '#f5b700'; // lemon
const MI = '#5bc8d6'; // mint (variant)
const GY = '#9aa3b5'; // unknown flavor
const SHADE: Record<string, string> = { [CH]: '#a8301f', [LI]: '#078a58', [LE]: '#b98400', [MI]: '#2f95a3', [GY]: '#6b7488' };
const DARK: Record<string, string> = { [CH]: '#c23a28', [LI]: '#079a62', [LE]: '#b98400', [MI]: '#2f95a3', [GY]: '#6b7488' };
const FL = [CH, LI, LE, MI];
// one mark per flavor, so they differ by more than color
const MARK: Record<string, React.ReactNode> = {
  [CH]: <circle r={7} fill="#fff" />,
  [LI]: <path d="M 0 -13 V 13 M -11 -6.5 L 11 6.5 M -11 6.5 L 11 -6.5" stroke="#045c3a" strokeWidth={3.5} />,
  [LE]: <path d="M -6 -13 V 13 M 6 -13 V 13" stroke="#7a5600" strokeWidth={4.5} />,
  [MI]: <circle r={10} fill="none" stroke="#fff" strokeWidth={4.5} />,
};

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth occurrence of a spoken word (lower-case, hyphens kept) in line i. */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, f] of ws) {
    if (t === w && seen++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${w}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const fill = (start: number, n: number, per = 3) => Array.from({ length: n }, (_, k) => start + k * per);

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are text (50 px). */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** Wrapping text whose words/phrases appear on their own frames. */
const Rev: React.FC<{ parts: [string, number][]; size?: number; color?: string; weight?: number }> = ({ parts, size = 50, color = C.ink, weight = 800 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: weight, lineHeight: 1.22, color }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), whiteSpace: 'pre-wrap' }}>{t}{i < parts.length - 1 ? ' ' : ''}</span>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }}>
      {children}
    </div>
  );
};


const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
// ---------- candies ----------
/** A wrapped candy: round body, twisted wrapper ends. x, y = centre. */
const Candy: React.FC<{ x: number; y: number; color: string; r?: number; op?: number; scale?: number; ghost?: boolean; q?: boolean }> = ({ x, y, color, r = 22, op = 1, scale = 1, ghost = false, q = false }) => {
  const k = r / 22;
  const sh = SHADE[color] ?? color;
  return (
    <div style={{ position: 'absolute', left: x - 40 * k, top: y - 26 * k, width: 80 * k, height: 52 * k, opacity: op, transform: `scale(${scale})` }}>
      <svg width={80 * k} height={52 * k} viewBox="-40 -26 80 52">
        {ghost ? (
          <>
            <polygon points="-20,0 -38,-14 -38,14" fill="none" stroke={color} strokeWidth={3} strokeDasharray="5 4" />
            <polygon points="20,0 38,-14 38,14" fill="none" stroke={color} strokeWidth={3} strokeDasharray="5 4" />
            <circle r={20} fill={`${color}22`} stroke={color} strokeWidth={3} strokeDasharray="6 5" />
          </>
        ) : (
          <>
            <polygon points="-18,0 -38,-15 -38,15" fill={sh} />
            <polygon points="18,0 38,-15 38,15" fill={sh} />
            <circle r={20} fill={color} stroke={sh} strokeWidth={2.5} />
            <path d="M -12 -7 A 14 14 0 0 1 1 -14" fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={4} strokeLinecap="round" />
            {MARK[color]}
          </>
        )}
      </svg>
      {q && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, 38 * k), fontWeight: 900, color: '#fff', textShadow: '0 2px 0 #6b7488' }}>?</div>}
    </div>
  );
};

type Item = { c: string; t: number; ghost?: boolean; op?: number };
/** A row of candies, each dropping in at its own frame. */
const CRow: React.FC<{ x: number; y: number; items: Item[]; gap?: number; r?: number }> = ({ x, y, items, gap = 70, r = 22 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => (f < it.t ? null : <Candy key={i} x={x + i * gap} y={y - (1 - ease(f, it.t, 5)) * 30} r={r} color={it.c} ghost={it.ghost} op={ease(f, it.t, 4) * (it.op ?? 1)} />))}
    </>
  );
};
const rep = (c: string, n: number, t0: number, per = 4): Item[] => Array.from({ length: n }, (_, k) => ({ c, t: t0 + k * per }));

/** The paper bag with the candies inside (3 flavors: 5/7/9, 4 flavors: 6/8/11/3), deterministic layout. */
const mkPts = (counts: number[], cols: number, x0: number, sx: number, y0: number, sy: number, seed: number) => {
  const rng = mulberry32(seed);
  const cs: number[] = [];
  counts.forEach((n, c) => { for (let j = 0; j < n; j++) cs.push(c); });
  for (let i = cs.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cs[i], cs[j]] = [cs[j], cs[i]];
  }
  return cs.map((c, i) => ({ x: x0 + (i % cols) * sx + (rng() - 0.5) * 6, y: y0 + Math.floor(i / cols) * sy + (rng() - 0.5) * 6, c }));
};
const BAG3 = mkPts([5, 7, 9], 6, 55, 62, 190, 66, 11);
const BAGT = mkPts([4, 6, 8], 6, 55, 62, 210, 72, 11); // thumb: 5/7/9 minus the one of each drawn outside
const BAG4 = mkPts([6, 8, 11, 3], 7, 36, 58, 175, 62, 5);

const Bag: React.FC<{ x: number; y: number; s?: number; k?: 3 | 4 | 'thumb'; start?: number }> = ({ x, y, s = 1, k = 3, start = 0 }) => {
  const f = useCurrentFrame();
  const pts = k === 3 ? BAG3 : k === 4 ? BAG4 : BAGT;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 460, transformOrigin: '0 0', transform: `scale(${s})`, opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: 110, top: 10, width: 200, height: 120, borderRadius: 40, background: '#e2cb9c', border: '6px solid #b8956a', boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 0, top: 80, width: 420, height: 380, boxSizing: 'border-box', background: '#e2cb9c', border: '6px solid #b8956a', borderRadius: '170px 170px 130px 130px' }} />
      {pts.map((p, i) => <Candy key={i} x={p.x} y={p.y} r={k === 4 ? 16 : 17} color={FL[p.c]} />)}
    </div>
  );
};

/** A count tag: candy icon + "5 cherry". */
const Tag: React.FC<{ x: number; y: number; start: number; color: string; text: string }> = ({ x, y, start, color, text }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 6, background: '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '2px 26px 2px 8px', fontSize: 48, fontWeight: 900, color: DARK[color], whiteSpace: 'nowrap', transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <div style={{ position: 'relative', width: 62, height: 50 }}><Candy x={31} y={25} r={17} color={color} /></div>
      {text}
    </div>
  );
};

/** A dashed tray / hand outline. */
const Tray: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; solid?: boolean }> = ({ x, y, w, h = 96, start, end = INF, color = '#c9d0de', solid = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: 'rgba(138,145,160,0.10)', border: `${solid ? 6 : 5}px ${solid ? 'solid' : 'dashed'} ${color}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- question card and the choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 150, w, sz = 50, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A bag has {mk(m1, '5 cherry, 7 lime and 9 lemon')} candies. Without looking, what is the {mk(m2, 'fewest')} candies Nora must take to {mk(m3, 'be sure')} that {mk(m4, 'she has at least 2 candies of each of two flavors')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 150, w, sz = 50, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A bag has {mk(m1, '6 cherry, 8 lime, 11 lemon and 3 mint')} candies. Without looking, what is the {mk(m2, 'fewest')} you must take to {mk(m3, 'be sure')} of {mk(m4, 'at least 2 candies of each of two flavors')}?
    </div>
  );
};
const CHOICES = ['5', '10', '11', '12', '13'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: Math.max(48, size), fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro: a hand reaching into the bag ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BX = 520, BY = 270;
  const t = ease(f, 6, 70);
  const px = 1080 + (800 - 1080) * t, py = 190 + (400 - 190) * t; // fingertip (hidden behind the bag front)
  const dx = 1500 - px, dy = -150 - py, len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const q = wd(scene, 0, 'what');
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={px} y1={py} x2={px + ux * 330} y2={py + uy * 330} stroke="#f0c4a0" strokeWidth={104} strokeLinecap="round" />
        <line x1={px + ux * 300} y1={py + uy * 300} x2={px + ux * 1100} y2={py + uy * 1100} stroke="#4b5a8f" strokeWidth={128} strokeLinecap="butt" />
      </svg>
      <div style={{ position: 'absolute', left: BX, top: BY, width: 420, height: 460 }}>
        <div style={{ position: 'absolute', left: 0, top: 130, width: 420, height: 330, boxSizing: 'border-box', background: '#e2cb9c', border: '6px solid #b8956a', borderRadius: '30px 30px 130px 130px' }} />
        <div style={{ position: 'absolute', left: 0, top: 118, width: 420, height: 30, borderRadius: 15, background: '#cdb27f', border: '6px solid #b8956a', boxSizing: 'border-box' }} />
      </div>
      <div style={{ position: 'absolute', left: 1330, top: 330, opacity: ease(f, q, 8), transform: `scale(${Math.min(1.1, pop(f, q))})`, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 120, fontWeight: 900, boxShadow: '0 8px 24px rgba(123,97,255,0.35)' }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const bx = 520 + (40 - 520) * k, by = 270 + (150 - 270) * k, bs = 1 + (0.7 - 1) * k;
  const pulses = [wd(scene, 4, 'five'), wd(scene, 4, 'ten'), wd(scene, 4, 'eleven'), wd(scene, 4, 'twelve'), wd(scene, 4, 'thirteen')];
  const t5 = wd(scene, 1, 'five'), t7 = wd(scene, 1, 'seven'), t9 = wd(scene, 1, 'nine');
  return (
    <>
      <Bag x={bx} y={by} s={bs} start={0} />
      <Tag x={40} y={500} start={t5} color={CH} text="5 cherry" />
      <Tag x={40} y={600} start={t7} color={LI} text="7 lime" />
      <Tag x={40} y={700} start={t9} color={LE} text="9 lemon" />
      <QCard x={420} y={140} w={1450} sz={48} start={12} m1={t5} m2={wd(scene, 2, 'fewest')} m3={wd(scene, 2, 'be')} m4={wd(scene, 3, 'two')} />
      <ChoiceRow x={430} y={540} size={56} start={16} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 650;
  const tw = [wd(scene, 0, 'two', 0), wd(scene, 0, 'two', 1)];
  const tA = wd(scene, 0, 'work'), tB = wd(scene, 0, 'so');
  const t3 = wd(scene, 0, 'three'), t6 = wd(scene, 0, 'six');
  const bad = wd(scene, 1, 'not');
  return (
    <>
      <QCard x={60} y={140} w={1800} sz={48} />
      <ChoiceRow x={70} y={400} size={52} />
      <Tag x={960} y={405} start={0} color={CH} text="5 cherry" />
      <Tag x={1285} y={405} start={0} color={LI} text="7 lime" />
      <Tag x={1560} y={405} start={0} color={LE} text="9 lemon" />
      <Bag x={1680} y={545} s={0.36} />
      {/* hand A: 2 cherry + 2 lime */}
      <Tray x={60} y={y - 48} w={310} start={tw[0]} />
      <CRow x={110} y={y} items={[...rep(CH, 2, tw[0] + 2), ...rep(LI, 2, tw[1] + 2)]} />
      <Label x={215} y={y - 150} start={tA} size={80} color={OK} weight={900}>✓</Label>
      {/* hand B: 3 lime + 6 lemon */}
      <Tray x={430} y={y - 48} w={660} start={tB} />
      <CRow x={480} y={y} items={[...rep(LI, 3, t3 + 2, 5), ...rep(LE, 6, t6 + 2, 4)]} />
      <Label x={760} y={y - 150} start={wd(scene, 0, 'lemon', 0, 24)} size={80} color={OK} weight={900}>✓</Label>
      {/* hand C: 4 lime + 1 cherry (does not work) */}
      <Tray x={1150} y={y - 48} w={380} start={wd(scene, 1, 'but')} />
      <CRow x={1200} y={y} items={[...rep(LI, 4, wd(scene, 1, 'four') + 2, 5), { c: CH, t: wd(scene, 1, 'one') + 2 }]} />
      <Label x={1340} y={y - 150} start={bad} size={80} color={RED} weight={900}>✗</Label>
      <div style={{ position: 'absolute', left: 1090, top: y + 75, width: 780 }}>
        <Rev parts={[['only one flavor', wd(scene, 1, 'only')], ['has 2 or more', wd(scene, 1, 'has')]]} size={50} color={RED} />
      </div>
      <Chip x={60} y={728} start={wd(scene, 2, 'work')} color={VIO} soft size={52}>Works for EVERY grab</Chip>
      {void f}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1260} sz={48} />
    <ChoiceRow x={70} y={560} size={52} />
    <Bag x={1390} y={122} s={0.4} />
    <Tag x={60} y={720} start={0} color={CH} text="5 cherry" />
    <Tag x={400} y={720} start={0} color={LI} text="7 lime" />
    <Tag x={700} y={720} start={0} color={LE} text="9 lemon" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the unluckiest grab ----------
const LANEC = [470, 590, 710];
const LX = 250;
const WILD = [CH, LI, LE];
const Worst: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lets = wd(scene, 2, "let's");
  // lane i: line, word that starts the wild flavor, its count, the two single candies (color, word), the total's word
  const lane = (i: number, line: number, first: string, n: number, singles: [string, string][], total: string, eqTotal: string) => {
    const t0 = wd(scene, line, first);
    const items: Item[] = [...rep(WILD[i], n, t0, 4), ...singles.map(([c, w]) => ({ c, t: wd(scene, line, w) }))];
    return (
      <React.Fragment key={i}>
        <Tray x={LX} y={LANEC[i] - 48} w={800} start={lets} />
        <CRow x={LX + 50} y={LANEC[i]} items={items} />
        <Parts x={1080} y={LANEC[i] - 40} size={64} lastColor={i === 2 ? VIO : undefined}
          parts={[[String(n), t0], [T`{}+1`, wd(scene, line, 'one', 0)], [T`{}+1`, wd(scene, line, 'one', 1)], [eqTotal, wd(scene, line, total)]]} />
      </React.Fragment>
    );
  };
  return (
    <>
      <Chip x={60} y={140} start={wd(scene, 0, 'unluckiest')} color={GRN} soft size={48}>Biggest grab with no success</Chip>
      <Chip x={60} y={252} start={wd(scene, 1, 'only')} color={OK} soft size={48}>one flavor: any number</Chip>
      <Chip x={700} y={252} start={wd(scene, 1, 'at')} color={RED} soft size={48}>other two: at most 1</Chip>
      {WILD.map((c, i) => (<Label key={i} x={60} y={LANEC[i] - 30} center={false} start={lets} size={48} color={DARK[c]} weight={900}>{['cherry', 'lime', 'lemon'][i]}</Label>))}
      {lane(0, 3, 'five', 5, [[LI, 'lime'], [LE, 'lemon']], 'seven', T`{}=7`)}
      {lane(1, 4, 'seven', 7, [[CH, 'cherry'], [LE, 'lemon']], 'nine', T`{}=9`)}
      {lane(2, 5, 'nine', 9, [[CH, 'cherry'], [LI, 'lime']], 'eleven', T`{}=11`)}
      <Tray x={LX} y={LANEC[2] - 48} w={800} start={wd(scene, 5, "that's")} color={VIO} solid />
      <Chip x={1632} y={LANEC[2] - 43} start={wd(scene, 5, "that's")} color={VIO} size={48}>biggest</Chip>
    </>
  );
};

// ---------- solution 1: plus one ----------
const Plus1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const one = wd(scene, 0, 'one');
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const twelve = wd(scene, 4, 'twelve', 0, 6);
  const laneY = 205;
  const pan = (x: number, color: string, name: string, start: number) => (
    <>
      <Panel x={x} y={300} w={880} h={200} start={start} color={color}>
        <CRow x={110} y={100} items={[{ c: color, t: start }, { c: color, t: start + 6 }]} gap={96} />
        <Label x={330} y={58} center={false} start={start} size={56} color={DARK[color]} weight={900}>{name}</Label>
        <Label x={620} y={44} center={false} start={wd(scene, 1, 'two')} size={80} color={OK} weight={900}>2 ✓</Label>
      </Panel>
    </>
  );
  return (
    <>
      <Tray x={LX} y={laneY - 48} w={800} start={0} />
      <CRow x={LX + 50} y={laneY} items={[...rep(LE, 9, 0, 0), { c: CH, t: 0 }, { c: LI, t: 0 }]} />
      <Strike x={LX + 20} y={laneY - 4} w={9 * 70 - 10} start={wd(scene, 0, 'gone')} />
      {f >= one && <Candy x={1180} y={laneY} r={34} color={GY} q op={ease(f, one, 8)} scale={Math.min(1.1, pop(f, one))} />}
      <Label x={1270} y={laneY - 38} center={false} start={one} size={72} color={MET} weight={900}>+1</Label>
      {pan(60, CH, 'cherry', wd(scene, 0, 'cherry'))}
      {pan(980, LI, 'lime', wd(scene, 0, 'lime'))}
      <Parts x={60} y={540} size={64} parts={[[W('Biggest failing grab:'), wd(scene, 2, 'biggest')], ['11', wd(scene, 2, 'eleven')]]} />
      <Parts x={60} y={640} size={80} parts={[[T`11 + 1 =`, wd(scene, 3, 'fewest')], [W('?'), wd(scene, 3, 'is')]]} end={L5} />
      <Parts x={60} y={640} size={80} parts={[[T`11 + 1 =`, L5], [gc('12'), twelve]]} />
      <ChoiceRow x={60} y={760} size={52} start={L5} greenAt={twelve} />
      <Confetti x={1000} y={640} start={end} seed={4} />
      <Chime start={end} />
      {void L4}
    </>
  );
};

// ---------- solution 2: split the grab ----------
const A0 = 110; // first candy of tray A / of the hand
const TRY = 330;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cy = TRY + 48;
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const twelve = wd(scene, 0, 'twelve');
  const aside = wd(scene, 0, 'aside');
  const lem = wd(scene, 1, 'lemon');
  const fall = wd(scene, 2, 'flavors');
  const cupX = [1355, 1645];
  // candy i (0..11): hand row -> 7 in tray A / 5 in tray B -> 9 / 3
  const px = (i: number) => {
    const hand = A0 + i * 70;
    const split = hand + (i >= 7 ? 210 * ease(f, aside, 14) : 0);
    const a = i < 9 ? hand : 810 + (i - 9) * 70;
    const b = i >= 7 ? hand + 210 : hand;
    return f < lem ? split : b + (a - b) * ease(f, lem, 12);
  };
  const cand = [];
  for (let i = 0; i < 12; i++) {
    const t = twelve + i * 3;
    if (f < t) continue;
    if (i >= 9 && f >= fall + (i - 9) * 8) continue; // these three go into the cups
    if (i === 11 && f >= L4) continue;
    cand.push(<Candy key={i} x={px(i)} y={cy - (1 - ease(f, t, 5)) * 30} color={f >= lem && i < 9 ? LE : GY} op={ease(f, t, 4)} />);
  }
  // the three falling candies, then sitting in the cups
  const drop = [{ c: LI, tx: 1320 }, { c: LI, tx: 1390 }, { c: CH, tx: 1645 }].map((d, j) => {
    const t0 = fall + j * 8;
    if (f < t0 || f >= L4) return null;
    const p = ease(f, t0, 16);
    const x0 = 810 + j * 70;
    return <Candy key={`d${j}`} x={x0 + (d.tx - x0) * p} y={cy + (385 - cy) * p - Math.sin(Math.PI * p) * 60} color={p >= 1 ? d.c : GY} op={1 - ease(f, L4 - 7, 7)} />;
  });
  const twice = wd(scene, 2, 'twice');
  return (
    <>
      <Tray x={60} y={TRY} w={660} start={wd(scene, 0, 'set')} color={VIO} solid />
      <Tray x={760} y={TRY} w={380} start={wd(scene, 0, 'aside')} />
      <Label x={60} y={250} center={false} start={wd(scene, 0, 'flavor')} end={L4} size={48} color={VIO} weight={900}>most common flavor</Label>
      {cand}
      {/* L3: two flavor cups */}
      {[0, 1].map((i) => (
        <Panel key={i} x={cupX[i] - 115} y={300} w={230} h={140} start={wd(scene, 2, 'two')} end={L4} color={i === 0 ? LI : CH} />
      ))}
      <Label x={cupX[0]} y={452} start={wd(scene, 2, 'two')} end={L4} size={48} color={DARK[LI]} weight={900}>lime</Label>
      <Label x={cupX[1]} y={452} start={wd(scene, 2, 'two')} end={L4} size={48} color={DARK[CH]} weight={900}>cherry</Label>
      <Label x={cupX[0]} y={206} start={twice} end={L4} size={64} color={OK} weight={900}>2+ ✓</Label>
      {drop}
      <Parts x={60} y={440} size={64} end={L4} parts={[[W('at most'), wd(scene, 1, 'most')], ['9', wd(scene, 1, 'nine')]]} />
      <Parts x={760} y={440} size={64} end={L4} parts={[[W('at least'), wd(scene, 1, 'at', 1)], ['3', wd(scene, 1, 'three')]]} />
      <Parts x={60} y={540} size={72} end={L4} parts={[[T`12 - 9`, wd(scene, 1, 'nine')], [T`{}=3`, wd(scene, 1, 'three')]]} />
      {/* L4: the set-aside flavor has at least as many */}
      <Label x={640} y={236} start={wd(scene, 3, 'many')} end={L4} size={72} color={OK} weight={900}>✓</Label>
      <Chip x={760} y={540} start={wd(scene, 3, 'two')} end={L4} color={OK} soft size={48}>2 flavors have 2+</Chip>
      {/* L5: eleven candies, nine lemon leave two */}
      <CRow x={810} y={cy} items={[{ c: CH, t: wd(scene, 4, 'cherry') }, { c: LI, t: wd(scene, 4, 'lime') }]} />
      <Parts x={60} y={540} size={72} end={INF} parts={[[T`11 - 9`, wd(scene, 4, 'nine')], [T`{}=2`, wd(scene, 4, 'two')]]} />
      <Label x={950} y={236} start={wd(scene, 4, 'fails')} size={72} color={RED} weight={900}>✗ fails</Label>
      <Chip x={60} y={680} start={wd(scene, 5, 'test')} color={VIO} size={56}>Test one number</Chip>
    </>
  );
};

// ---------- traps ----------
const TRAY_R = 19, TGAP = 64;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cw = 890, ch = 338;
  const P = [[60, 130], [970, 130], [60, 484], [970, 484]];
  const starts = [0, wd(scene, 2, 'ten'), wd(scene, 3, 'eleven'), wd(scene, 4, 'thirteen')];
  const dimOf = (i: number) => (i < 3 && f >= starts[i + 1] - 4 ? 0.38 : 1);
  const hdr = (i: number, v: string) => (
    <Chip x={P[i][0] + 24} y={P[i][1] + 18} start={starts[i]} color={RED} soft size={56}>{'ABCE'[i]}  {v}</Chip>
  );
  const [ax, ay] = P[0], [bx, by] = P[1], [cx, cy] = P[2], [ex, ey] = P[3];
  const lemons = wd(scene, 1, 'lemons');
  const cr = (x: number, y: number, items: Item[]) => <CRow x={x + 60} y={y + 170} items={items} gap={TGAP} r={TRAY_R} />;
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Panel key={i} x={P[i][0]} y={P[i][1]} w={cw} h={ch} start={starts[i]} dim={dimOf(i)} />)}
      {/* A: 5 = 2 + 2 + 1 */}
      {hdr(0, '5')}
      {cr(ax, ay, [...rep(CH, 2, wd(scene, 0, 'two', 0), 5), ...rep(LI, 2, wd(scene, 0, 'two', 1), 5), { c: GY, t: wd(scene, 0, 'one') }].map((it, k) => (f >= lemons ? { ...it, c: LE } : it)))}
      <Parts x={ax + 260} y={ay + 28} size={56} gap={8} parts={[['2', wd(scene, 0, 'two', 0)], [T`{}+2`, wd(scene, 0, 'two', 1)], [T`{}+1`, wd(scene, 0, 'one')], [T`{}=5`, wd(scene, 0, 'one', 0, 8)]]} />
      <Strike x={ax + 24} y={ay + 64} w={165} start={wd(scene, 1, 'but')} />
      <Chip x={ax + 34} y={ay + 230} start={wd(scene, 1, 'only')} color={RED} soft size={48}>only one flavor</Chip>
      {/* B: 10 = 9 + 1 */}
      {hdr(1, '10')}
      {cr(bx, by, [...rep(LE, 9, wd(scene, 2, 'nine'), 3), { c: CH, t: wd(scene, 2, 'one') }])}
      <Parts x={bx + 260} y={by + 28} size={56} gap={8} parts={[['9', wd(scene, 2, 'nine')], [T`{}+1`, wd(scene, 2, 'one')], [T`{}=10`, wd(scene, 2, 'more')]]} />
      <Strike x={bx + 24} y={by + 64} w={195} start={wd(scene, 2, 'second')} />
      <Chip x={bx + 34} y={by + 230} start={wd(scene, 2, 'only')} color={RED} soft size={48}>cherry: only 1</Chip>
      {/* C: 11 = 9 + 1 + 1 */}
      {hdr(2, '11')}
      {cr(cx, cy, [...rep(LE, 9, wd(scene, 3, 'nine'), 3), { c: CH, t: wd(scene, 3, 'cherry') }, { c: LI, t: wd(scene, 3, 'lime') }])}
      <Parts x={cx + 260} y={cy + 28} size={56} gap={8} parts={[['9', wd(scene, 3, 'nine')], [T`{}+1`, wd(scene, 3, 'one', 0)], [T`{}+1`, wd(scene, 3, 'one', 1)], [T`{}=11`, wd(scene, 3, 'lime', 0, 8)]]} />
      <Strike x={cx + 24} y={cy + 64} w={195} start={wd(scene, 3, 'candy')} />
      <Candy x={cx + 60 + 11 * TGAP} y={cy + 170} r={TRAY_R} color={GY} ghost op={ease(f, wd(scene, 3, 'candy'), 8)} />
      <Chip x={cx + 34} y={cy + 230} start={wd(scene, 3, 'short')} color={RED} soft size={48}>1 candy short</Chip>
      {/* E: 13 = 9 + 2 + 2 */}
      {hdr(3, '13')}
      {cr(ex, ey, [...rep(LE, 9, wd(scene, 4, 'nine'), 3), ...rep(CH, 2, wd(scene, 4, 'two', 0), 5), ...rep(LI, 2, wd(scene, 4, 'two', 1), 5)])}
      <Parts x={ex + 260} y={ey + 28} size={56} gap={8} parts={[['9', wd(scene, 4, 'nine')], [T`{}+2`, wd(scene, 4, 'two', 0)], [T`{}+2`, wd(scene, 4, 'two', 1)], [T`{}=13`, wd(scene, 4, 'lime', 0, 8)]]} />
      <Strike x={ex + 24} y={ey + 64} w={195} start={wd(scene, 5, 'not')} />
      <Chip x={ex + 34} y={ey + 230} start={wd(scene, 5, 'works')} color={OK} soft size={48}>works ✓</Chip>
      <Chip x={ex + 320} y={ey + 230} start={wd(scene, 5, 'fewest')} color={RED} soft size={48}>not fewest ✗</Chip>
      <Strike x={ex + 60 + 12 * TGAP - 36} y={ey + 166} w={72} start={wd(scene, 5, 'has')} />
    </>
  );
};

// ---------- variant ----------
const VTAGS: [string, string, string][] = [[CH, '6 cherry', 'six'], [LI, '8 lime', 'eight'], [LE, '11 lemon', 'eleven'], [MI, '3 mint', 'three']];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Bag x={70} y={240} s={0.73} k={4} start={4} />
    {VTAGS.map(([c, t, w], i) => <Tag key={i} x={60 + (i % 2) * 340} y={590 + Math.floor(i / 2) * 90} start={wd(scene, 0, w)} color={c} text={t} />)}
    <VCard x={560} y={150} w={1310} sz={50} start={10} m1={wd(scene, 0, 'six')} m2={wd(scene, 1, 'fewest')} m3={wd(scene, 1, 'be')} m4={wd(scene, 1, 'two')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={230} w={1260} sz={48} />
    <Bag x={90} y={570} s={0.5} k={4} />
    {VTAGS.map(([c, t], i) => <Tag key={i} x={330 + (i % 2) * 340} y={620 + Math.floor(i / 2) * 90} start={0} color={c} text={t} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const y = 400;
  const more = wd(scene, 2, 'more');
  const tw = ease(f, more, 14);
  return (
    <>
      <Chip x={60} y={140} start={wd(scene, 0, 'unluckiest')} color={GRN} soft size={48}>Unluckiest grab</Chip>
      <Tray x={60} y={y - 48} w={1120} start={wd(scene, 0, 'starts')} />
      <CRow x={110} y={y} items={[
        ...rep(LE, 11, wd(scene, 0, 'eleven'), 4),
        { c: CH, t: wd(scene, 1, 'cherry') }, { c: LI, t: wd(scene, 1, 'lime') }, { c: MI, t: wd(scene, 1, 'mint') },
        ...(f >= L4 ? [{ c: GY, t: L4 }] : []),
      ]} />
      <Parts x={60} y={520} size={80} end={L3} parts={[['11', wd(scene, 0, 'eleven')], [T`{}+1`, wd(scene, 1, 'cherry')], [T`{}+1`, wd(scene, 1, 'lime')], [T`{}+1`, wd(scene, 1, 'mint')], [T`{}=14`, wd(scene, 1, 'fourteen')]]} />
      {/* L3: one more candy */}
      {f >= more && f < L4 && <Candy x={110 + 14 * 70} y={y - 130 + 30 * tw} r={34} color={GY} q op={ease(f, more, 8)} />}
      <Parts x={60} y={520} size={80} end={L4} parts={[[T`14 + 1 =`, L3 + 40], [W('?'), wd(scene, 2, 'need')]]} />
      {/* L4 */}
      <Parts x={60} y={520} size={96} parts={[[T`14 + 1 =`, L4], [gc('15'), wd(scene, 3, 'fifteen', 0, 4)]]} />
      <Chip x={760} y={532} start={wd(scene, 3, 'fifteen', 0, 4)} color={OK} size={56}>15 candies</Chip>
      <Confetti x={1450} y={560} start={end} seed={8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Panel x={160} y={190} w={1600} h={130} start={0} end={L3} color={GRN}>
        <div style={{ padding: '24px 44px' }}>
          <Rev size={58} parts={[['Find the biggest grab that still fails,', wd(scene, 0, 'find')], ['then add 1', wd(scene, 0, 'then')]]} />
        </div>
      </Panel>
      <Panel x={160} y={380} w={1600} h={340} start={L2} end={L3} color={VIO}>
        <div style={{ padding: '24px 44px', width: 940 }}>
          <Rev size={58} parts={[['Biggest group in full,', wd(scene, 1, 'biggest')], ['\none of every other group', wd(scene, 1, 'hold')]]} />
        </div>
        <CRow x={980} y={100} items={rep(LE, 9, wd(scene, 1, 'run'), 5)} gap={68} r={18} />
        <CRow x={980} y={190} items={[{ c: CH, t: wd(scene, 1, 'hold') }]} gap={68} r={18} />
        <CRow x={980} y={270} items={[{ c: LI, t: wd(scene, 1, 'other') }]} gap={68} r={18} />
      </Panel>
      <SignOff start={at(scene, 2, 0.1)} text="Stay sweet!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-worst': Worst,
  'sol1-plus1': Plus1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bag, a few candies mid-air and a "?" candy. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="m" style={{ color: RED }}>Flavor?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Bag x={60} y={80} s={0.95} start={-20} k="thumb" />
      <Candy x={90} y={110} r={30} color={CH} />
      <Candy x={330} y={50} r={30} color={LI} />
      <Candy x={510} y={110} r={30} color={LE} />
      <Candy x={570} y={330} r={46} color={GY} q />
    </div>
  </ThumbFrame>
);

export type { Scene };
