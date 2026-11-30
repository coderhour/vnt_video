import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import SEGS_RAW from './segs.json';

export const SLUG = '2026-11-19-rounding-twice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const SEGS = SEGS_RAW as Record<string, number[][]>;
const JAN = C.violet;
const TIM = C.primary;
const RED = C.red;
const OK = C.green;
const AMB = '#f59f0a';
const INK = C.ink;
const MUT = C.muted;

// ---------- timing ----------
/** Frame (scene-relative) where `needle` starts in line i: its character share mapped onto the voiced parts of the WAV. */
const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  const segs = SEGS[`${scene.id}:${i}`] ?? [[0, line.frames]];
  const tot = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let rem = (k / t.length) * tot;
  let fr = segs[segs.length - 1][1];
  for (const [x, y] of segs) {
    if (rem <= y - x) {
      fr = x + rem;
      break;
    }
    rem -= y - x;
  }
  return line.from + Math.round(fr) + off;
};
/** Frame where the last voiced part of line i ends (chimes go here). */
const endV = (scene: Scene, i: number, off = 0) => {
  const line = scene.lines[i];
  const segs = SEGS[`${scene.id}:${i}`];
  return line.from + (segs ? segs[segs.length - 1][1] : line.frames) + off;
};

// ---------- generic pieces ----------
const vis = (f: number, a?: number, b?: number, dur = 12) => (a === undefined ? 1 : ease(f, a, dur)) * (b === undefined ? 1 : 1 - ease(f, b, 10));

const FD: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b, 10);
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Text centred (or left-aligned) at x, y (y = vertical centre). */
const Txt: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; color?: string; weight?: number; align?: 'center' | 'left'; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, a, b, size = 52, color = INK, weight = 800, align = 'center', w, style, children,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o < 0.01) return null;
  const p = a === undefined ? 1 : ease(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${align === 'center' ? '-50%' : '0'}, calc(-50% + ${(1 - p) * 14}px))`, whiteSpace: w ? 'normal' : 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, lineHeight: 1.25, textAlign: align, ...style }}>{children}</div>
  );
};

const Pill: React.FC<{ x: number; y: number; a?: number; b?: number; color: string; size?: number; textColor?: string; children: React.ReactNode }> = ({ x, y, a, b, color, size = 46, textColor = '#fff', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o < 0.01) return null;
  const p = a === undefined ? 1 : ease(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${(1 - p) * 14}px))`, background: color, color: textColor, borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; a?: number; b?: number; color?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, a, b, color, children, style }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b, 14);
  if (o < 0.01) return null;
  const p = a === undefined ? 1 : ease(f, a, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, opacity: o, transform: `translateY(${(1 - p) * 20}px)`, ...style }}>{children}</div>
  );
};

/** Number / result box centred at (cx, cy). */
const PBox: React.FC<{ cx: number; cy: number; text: string; color?: string; w?: number; h?: number; size?: number; a?: number; b?: number; tint?: string; mask?: boolean; dim?: boolean; weight?: number }> = ({
  cx, cy, text, color = INK, w = 210, h = 104, size = 62, a, b, tint, mask, dim, weight = 900,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b) * (dim ? 0.35 : 1);
  if (o < 0.01) return null;
  const p = a === undefined ? 1 : ease(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22, background: tint ?? '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: weight, color: mask ? MUT : INK, opacity: o, transform: `scale(${0.9 + 0.1 * p})`, whiteSpace: 'nowrap' }}>{text}</div>
  );
};

const PArr: React.FC<{ x1: number; x2: number; cy: number; color: string; a?: number; b?: number; flip?: boolean }> = ({ x1, x2, cy, color, a, b, flip }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o < 0.01) return null;
  const p = a === undefined ? 1 : ease(f, a, 14);
  const len = (x2 - x1) * p;
  return (
    <svg style={{ position: 'absolute', left: x1, top: cy - 24, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined }} width={x2 - x1} height={48}>
      <line x1={0} y1={24} x2={Math.max(0, len - 14)} y2={24} stroke={color} strokeWidth={9} strokeLinecap="round" />
      {p > 0.7 && <path d={`M${len - 30} 6 L${len} 24 L${len - 30} 42 Z`} fill={color} />}
    </svg>
  );
};

const NChip: React.FC<{ cx: number; cy: number; name: 'Jan' | 'Tim'; a?: number; b?: number }> = ({ cx, cy, name, a, b }) => (
  <Pill x={cx} y={cy} a={a} b={b} color={name === 'Jan' ? JAN : TIM} size={50}>{name}</Pill>
);

/** One person's rounding path: name chip + boxes joined by arrows. Jan has two arrows, Tim one. */
const PathRow: React.FC<{ name: 'Jan' | 'Tim'; cy: number; xs: number[]; texts: string[]; a: (number | undefined)[]; arr: (number | undefined)[]; chipA?: number; b?: number; w?: number; size?: number; chipX?: number; masks?: boolean[]; tints?: (string | undefined)[]; h?: number }> = ({
  name, cy, xs, texts, a, arr, chipA, b, w = 210, size = 62, chipX, masks, tints, h = 104,
}) => {
  const col = name === 'Jan' ? JAN : TIM;
  return (
    <>
      <NChip cx={chipX ?? xs[0] - w / 2 - 130} cy={cy} name={name} a={chipA ?? a[0]} b={b} />
      {xs.map((x, i) => (
        <PBox key={i} cx={x} cy={cy} text={texts[i]} color={col} w={w} h={h} size={size} a={a[i]} b={b} mask={masks?.[i]} tint={tints?.[i]} />
      ))}
      {xs.slice(0, -1).map((x, i) => (
        <PArr key={i} x1={x + w / 2 + 14} x2={xs[i + 1] - w / 2 - 14} cy={cy} color={col} a={arr[i]} b={b} />
      ))}
    </>
  );
};

const Same: React.FC<{ x: number; y: number; a: number; b?: number; text?: string; ok?: boolean; size?: number }> = ({ x, y, a, b, text = 'same', ok = true, size = 44 }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o < 0.01) return null;
  const col = ok ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: 16, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: col }}>
      <svg width={size * 1.2} height={size * 1.2} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={col} />
        {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </svg>
      {text}
    </div>
  );
};

/** A row of coloured text parts (each fades in at its own frame), centred at (cx, cy); optional strike + red cross. */
const Eqn: React.FC<{ cx: number; cy: number; parts: { t: string; a: number; color?: string }[]; size?: number; b?: number; strike?: number; weight?: number }> = ({ cx, cy, parts, size = 72, b, strike, weight = 900 }) => {
  const f = useCurrentFrame();
  const o = vis(f, parts[0].a, b);
  if (o < 0.01) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', opacity: o * (1 - 0.55 * sp), display: 'flex', alignItems: 'center', fontSize: size, fontWeight: weight }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {parts.map((p, i) => (
          <span key={i} style={{ opacity: ease(f, p.a, 10), color: p.color ?? INK, whiteSpace: 'pre' }}>{p.t}</span>
        ))}
        {sp > 0 && <div style={{ position: 'absolute', left: -12, right: -12, top: '54%', height: 8, borderRadius: 8, background: RED, transform: `scaleX(${sp})`, transformOrigin: 'left' }} />}
        {sp > 0 && <div style={{ position: 'absolute', left: '100%', marginLeft: 28, fontSize: size * 0.95, color: RED, fontWeight: 900, opacity: sp }}>✗</div>}
      </div>
    </div>
  );
};

const Flag: React.FC<{ x: number; y0: number; ly: number; color: string; label: React.ReactNode; side?: 'left' | 'right' | 'center'; a?: number; b?: number; size?: number }> = ({ x, y0, ly, color, label, side = 'right', a, b, size = 44 }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o < 0.01) return null;
  const p = a === undefined ? 1 : ease(f, a, 12);
  const top = Math.min(y0, ly);
  const hh = Math.abs(y0 - ly);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x - 3, top, width: 6, height: hh * p, background: color, borderRadius: 3 }} />
      <div
        style={{
          position: 'absolute', top: ly, transform: 'translateY(-50%)', background: color, color: '#fff', borderRadius: 16, padding: '4px 22px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap',
          ...(side === 'right' ? { left: x - 3 } : side === 'left' ? { right: 1920 - x - 3 } : { left: x, transform: 'translate(-50%, -50%)' }),
        }}
      >
        {label}
      </div>
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const AnsBadge: React.FC<{ x: number; y: number; a: number; text: string; size?: number }> = ({ x, y, a, text, size = 110 }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>
  );
};

const CHOICES = ['5', '10', '45', '50', '55'];
const ChoiceRow: React.FC<{ x: number; y: number; a?: number; hi?: number; hiA?: number; b?: number }> = ({ x, y, a, hi, hiA = 0, b }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b, 12);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: o }}>
      {CHOICES.map((c, i) => {
        const on = hi === i && f >= hiA;
        return (
          <div key={i} style={{ background: on ? OK : C.card, color: on ? '#fff' : INK, borderRadius: 18, padding: '12px 28px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: on ? '#fff' : MUT, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Block chip such as "2.__" (whole part + blank hundredths). */
const Blk: React.FC<{ cx: number; cy: number; n: number; a?: number; b?: number; w?: number; size?: number; color?: string; badge?: string; dim?: boolean; strike?: number }> = ({ cx, cy, n, a, b, w = 145, size = 54, color = MUT, badge, dim, strike }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b) * (dim ? 0.3 : 1);
  if (o < 0.01) return null;
  const p = a === undefined ? 1 : pop(f, a);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - 40, width: w, height: 80, boxSizing: 'border-box', border: `5px solid ${color}`, borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: INK, opacity: o, transform: `scale(${Math.min(1, 0.6 + 0.4 * p)})`, whiteSpace: 'nowrap' }}>
      {n}.__
      {badge && <div style={{ position: 'absolute', right: -16, top: -26, minWidth: 48, height: 48, borderRadius: 24, padding: '0 10px', background: RED, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{badge}</div>}
      {strike !== undefined && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 6, background: RED, transform: `scaleX(${ease(f, strike, 12)})`, transformOrigin: 'left' }} />}
    </div>
  );
};

const slotX = (j: number, n = 10, gap = 165) => 960 + (j - (n - 1) / 2) * gap;

const TrapHdr: React.FC<{ letter: string; val: string; a: number; b?: number }> = ({ letter, val, a, b }) => (
  <Card x={130} y={150} w={470} a={a} b={b} color={RED} style={{ padding: '6px 28px', borderRadius: 24 }}>
    <div style={{ fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>Choice {letter}: <span style={{ color: INK }}>{val}</span></div>
  </Card>
);

// ---------- scenes ----------
const Intro: SceneComponent = () => {
  const xs = [470, 870, 1270];
  return (
    <>
      <PathRow name="Jan" cy={330} xs={xs} texts={['?.??', '?.?', '?']} a={[undefined, undefined, undefined]} arr={[undefined, undefined]} chipX={190} masks={[true, true, true]} />
      <PathRow name="Tim" cy={560} xs={[470, 1270]} texts={['?.??', '?']} a={[undefined, undefined]} arr={[undefined]} chipX={190} masks={[true, true]} />
      <Txt x={1650} y={445} size={130} weight={900}>≠ <span style={{ color: RED }}>?</span></Txt>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const br = (a: number) => 0.35 + 0.65 * ease(f, a, 12);
  const l = [0, at(scene, 1), at(scene, 2), at(scene, 3)];
  return (
    <>
      <Card x={110} y={140} w={1700} h={585} a={0} />
      <Txt x={160} y={200} align="left" size={48} a={0} style={{ opacity: br(l[0]) }}>Jan and Tim start with the same number from this list:</Txt>
      <Pill x={800} y={288} color={C.violetSoft} textColor={INK} size={60} a={0}>0.00, 0.01, …, 9.99</Pill>
      <NChip cx={225} cy={395} name="Jan" a={0} />
      <Txt x={320} y={395} align="left" size={44} a={0} style={{ opacity: br(l[1]) }}>nearest tenth, then nearest whole number</Txt>
      <div style={{ opacity: br(l[1]) }}>
        <PArr x1={1230} x2={1315} cy={395} color={JAN} />
        <PBox cx={1400} cy={395} text="tenth" color={JAN} w={170} h={70} size={38} weight={800} />
        <PArr x1={1500} x2={1565} cy={395} color={JAN} />
        <PBox cx={1650} cy={395} text="whole" color={JAN} w={170} h={70} size={38} weight={800} />
      </div>
      <NChip cx={225} cy={500} name="Tim" a={0} />
      <Txt x={320} y={500} align="left" size={44} a={0} style={{ opacity: br(l[2]) }}>straight to the nearest whole number</Txt>
      <div style={{ opacity: br(l[2]) }}>
        <PArr x1={1230} x2={1565} cy={500} color={TIM} />
        <PBox cx={1650} cy={500} text="whole" color={TIM} w={170} h={70} size={38} weight={800} />
      </div>
      <Txt x={160} y={585} align="left" size={44} a={0} style={{ opacity: br(l[2]) }}>A number ending in an exact 5 always rounds up.</Txt>
      <Txt x={160} y={665} align="left" size={50} a={0} style={{ opacity: br(l[3]) }}>For how many of the numbers do they get different answers?</Txt>
      <ChoiceRow x={565} y={745} a={0} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const xs = [560, 900, 1240];
  const j0 = W(scene, 0, 'Take two');
  const j1 = W(scene, 0, 'two point four');
  const j2 = W(scene, 0, 'then to', 6);
  const t0 = W(scene, 1, 'Tim rounds');
  const t1 = W(scene, 1, 'straight', 8);
  return (
    <>
      <PathRow name="Jan" cy={270} xs={xs} texts={['2.37', '2.4', '2']} a={[j0, j1, j2 + 4]} arr={[j1 - 8, j2 - 4]} chipX={300} chipA={j0} />
      <PathRow name="Tim" cy={460} xs={[560, 1240]} texts={['2.37', '2']} a={[t0, t1 + 6]} arr={[t1]} chipX={300} chipA={t0} />
      <Same x={1375} y={460} a={W(scene, 1, 'Same answer')} text="same" />
      <Txt x={960} y={640} size={54} a={W(scene, 2, 'Our job')} w={1500} style={{ lineHeight: 1.3 }}>
        Count the numbers where <span style={{ color: JAN }}>Jan</span> <span style={{ color: RED }}>≠</span> <span style={{ color: TIM }}>Tim</span>
      </Txt>
    </>
  );
};

const QSummary: React.FC = () => (
  <Card x={90} y={150} w={1000} h={560}>
    <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.35 }}>
      <div>
        Start: <span style={{ background: C.violetSoft, borderRadius: 16, padding: '2px 14px' }}>0.00, 0.01, …, 9.99</span>
      </div>
      <div style={{ marginTop: 16 }}><span style={{ color: JAN }}>Jan:</span> nearest tenth, then nearest whole number</div>
      <div style={{ marginTop: 16 }}><span style={{ color: TIM }}>Tim:</span> straight to the nearest whole number</div>
      <div style={{ marginTop: 16 }}>How many numbers give different answers?</div>
    </div>
  </Card>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QSummary />
    <ChoiceRow x={100} y={745} a={0} />
    <Countdown scene={scene} seconds={5} x={1460} y={500} tick={TICK} />
  </>
);

// ----- table scene -----
const fmt = (n: number) => (n / 100).toFixed(2);
const ROWS = range(11).map((i) => {
  const k = 20 + i;
  const lo = Math.max(200, 10 * k - 5);
  const hi = Math.min(299, 10 * k + 4);
  return { k, lo, hi, tenth: (k / 10).toFixed(1), jan: k < 25 ? '2' : '3' };
});
const TX = [210, 465, 655, 845]; // column centres
const rowY = (i: number) => 200 + 56 * i + 28;
const NX = (n: number) => 1020 + (n - 200) * 8.1;

const Cell: React.FC<{ x: number; y: number; a: number; b?: number; color?: string; size?: number; weight?: number; children: React.ReactNode }> = ({ x, y, a, b, color = INK, size = 44, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b, 10);
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, lineHeight: 1 }}>{children}</div>;
};

const Tick: React.FC<{ x: number; y: number; a: number; color?: string }> = ({ x, y, a, color = OK }) => (
  <Cell x={x} y={y} a={a} color={color} size={42} weight={900}>✓</Cell>
);

const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = W(scene, 2, 'Two point three five');
  const L3t = W(scene, 2, 'all become');
  const L4j = W(scene, 3, 'rounds down');
  const L4t = W(scene, 3, 'Tim gets two');
  const L4c = W(scene, 3, 'too');
  const L5 = W(scene, 4, 'two point four five up');
  const L5ten = W(scene, 4, 'All ten');
  const L5t = W(scene, 4, 'become');
  const L6j = W(scene, 5, 'rounds UP');
  const L6c = W(scene, 5, 'So Jan');
  const L7 = W(scene, 6, 'Tim gets three');
  const L7r = W(scene, 6, 'Below that');
  const L8 = W(scene, 7, 'Every other row');
  const L8e = W(scene, 7, 'Even two point nine five');
  const flagA = W(scene, 1, 'Below');
  const t2 = W(scene, 1, 'he gets two');
  const t3 = W(scene, 1, 'he gets three');
  const cells = range(10).map((i) => 245 + i);
  return (
    <>
      {/* table frame */}
      <Card x={40} y={146} w={910} h={690} a={0} style={{ padding: 0 }} />
      {['numbers', "Jan's tenth", "Jan's whole", "Tim's whole"].map((h, c) => (
        <Cell key={h} x={TX[c]} y={174} a={0} color={MUT} size={28} weight={800}>{h}</Cell>
      ))}
      {ROWS.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 60, width: 870, top: 200 + 56 * i, height: 2, background: C.line }} />
      ))}
      {/* row highlights */}
      {[
        { i: 4, a: L3, col: C.violetSoft },
        { i: 5, a: L5, col: C.violetSoft },
        { i: 10, a: L8e, col: C.violetSoft },
      ].map(({ i, a, col }) => (
        <div key={i} style={{ position: 'absolute', left: 52, width: 886, top: 202 + 56 * i, height: 52, borderRadius: 14, background: col, opacity: ease(f, a, 10) }} />
      ))}
      {ROWS.map((r, i) => {
        const key = i === 4 || i === 5;
        const last = i === 10;
        const aRange = key ? (i === 4 ? L3 : L5) : last ? L8e : L8;
        const aTenth = i === 4 ? L3t : i === 5 ? L5t : last ? L8e + 6 : L8;
        const col = key || last ? INK : MUT;
        const jan = i === 4 ? L4j : i === 5 ? L6j : last ? L8e + 12 : L8;
        const tim = i === 4 ? L4t : i === 5 ? L7r : last ? L8e + 18 : L8;
        const ck = i === 4 ? L4c : i === 5 ? 1e9 : last ? L8e + 24 : L8 + 4;
        const y = rowY(i);
        return (
          <React.Fragment key={i}>
            <Cell x={TX[0]} y={y} a={aRange} color={col} weight={700}>{`${fmt(r.lo)} – ${fmt(r.hi)}`}</Cell>
            <Cell x={TX[1]} y={y} a={aTenth} color={i === 4 || i === 5 ? JAN : col}>{r.tenth}</Cell>
            <Cell x={TX[2]} y={y} a={jan} color={i === 4 || i === 5 || last ? JAN : col}>{r.jan}</Cell>
            {i === 5 ? (
              <Cell x={TX[3] - 18} y={y} a={tim} color={RED}>2 or 3</Cell>
            ) : (
              <Cell x={TX[3]} y={y} a={tim} color={i === 4 || last ? TIM : col}>{r.jan}</Cell>
            )}
            {i !== 5 && <Tick x={918} y={y} a={ck} color={key || last ? OK : 'rgba(33,196,93,0.45)'} />}
            {i === 5 && <Cell x={918} y={y} a={tim} color={RED} size={42} weight={900}>✗</Cell>}
          </React.Fragment>
        );
      })}

      {/* right panel */}
      <Txt x={1425} y={178} size={56} a={0}>Block 2.00 … 2.99</Txt>
      {/* number line */}
      <FD a={W(scene, 1, "Tim's rule")}>
        <div style={{ position: 'absolute', left: NX(200), width: NX(250) - NX(200), top: 322, height: 16, borderRadius: 8, background: TIM, opacity: 0.45 }} />
        <div style={{ position: 'absolute', left: NX(250), width: NX(299) - NX(250), top: 322, height: 16, borderRadius: 8, background: TIM, opacity: 0.9 }} />
        <Cell x={NX(200)} y={372} a={0} color={MUT} size={34}>2.00</Cell>
        <Cell x={NX(299)} y={372} a={0} color={MUT} size={34}>2.99</Cell>
      </FD>
      <Flag x={NX(250)} y0={330} ly={252} color={TIM} label="2.5" side="center" size={44} a={flagA} />
      <Txt x={(NX(200) + NX(250)) / 2} y={425} size={46} color={TIM} a={t2}>Tim: 2</Txt>
      <Txt x={(NX(250) + NX(299)) / 2} y={425} size={46} color={TIM} a={t3}>Tim: 3</Txt>

      {/* the ten numbers 2.45 … 2.54 */}
      <Pill x={1425} y={492} color={AMB} size={42} a={L5ten} b={L6c}>10 numbers</Pill>
      <Pill x={1425} y={492} color={JAN} size={42} a={L6c}>Jan: 3</Pill>
      {cells.map((n, j) => {
        const row = j < 5 ? 0 : 1;
        const col = j % 5;
        const cx = 1113 + 156 * col;
        const cy = row === 0 ? 578 : 726;
        const tinted = f >= L6c;
        const split = f >= L7r;
        const border = split ? (row === 0 ? RED : OK) : tinted ? JAN : MUT;
        const bg = split ? (row === 0 ? 'rgba(239,67,67,0.16)' : 'rgba(33,196,93,0.16)') : tinted ? C.violetSoft : '#fff';
        return (
          <div key={n} style={{ position: 'absolute', left: cx - 73, top: cy - 33, width: 146, height: 66, boxSizing: 'border-box', border: `5px solid ${border}`, borderRadius: 16, background: bg, fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L5 + 4 + j * 3, 10) }}>
            {fmt(n)}
          </div>
        );
      })}
      <Same x={1425 - 120} y={652} a={L7r} ok={false} text="Tim: 2" />
      <Same x={1425 - 120} y={800} a={L7} ok text="Tim: 3" />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const c1 = W(scene, 0, 'five troublemakers');
  const c2 = W(scene, 0, 'whole number part');
  const b0 = W(scene, 1, 'There are');
  const bc = W(scene, 1, 'for whole parts');
  const five = W(scene, 1, 'Five troublemakers');
  const times = W(scene, 1, 'times ten');
  const ansA = W(scene, 3, 'fifty');
  const dA = W(scene, 3, 'Choice D');
  return (
    <>
      {/* L1: five red cells collapse into one chip */}
      <FD a={0} b={b0}>
        {range(5).map((j) => {
          const f0 = 0;
          void f0;
          return <Collapse key={j} j={j} at={c1} />;
        })}
        <Pill x={960} y={330} color={RED} size={64} a={c1 + 14}>5 per block</Pill>
        <Txt x={960} y={500} size={54} a={c2} color={INK}>the whole part just rides along</Txt>
      </FD>
      {/* L2: ten blocks */}
      <Txt x={960} y={185} size={52} a={b0 + 4} b={undefined}>10 blocks</Txt>
      {range(10).map((j) => (
        <Blk key={j} cx={slotX(j)} cy={300} n={j} a={bc + 4 + j * 5} badge={'5'} />
      ))}
      <Eqn cx={800} cy={520} size={96} parts={[{ t: '5', a: five }, { t: ' × 10', a: times }, { t: ' = 50', a: ansA, color: OK }]} />
      <Confetti x={1480} y={560} start={ansA} seed={7} />
      <AnsBadge x={1480} y={560} a={ansA} text="50" />
      <ChoiceRow x={565} y={745} a={ansA} hi={3} hiA={dA} />
      <Chime at={endV(scene, 3)} />
    </>
  );
};

const Collapse: React.FC<{ j: number; at: number }> = ({ j, at: a }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 14);
  const x = 960 + (j - 2) * (160 * (1 - p));
  return (
    <div style={{ position: 'absolute', left: x - 70, top: 330 - 33, width: 140, height: 66, boxSizing: 'border-box', border: `5px solid ${RED}`, borderRadius: 16, background: 'rgba(239,67,67,0.16)', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - p }}>
      {fmt(245 + j)}
    </div>
  );
};

// ----- sol2 -----
const LY = 480;
const SX = (v: number) => 260 + ((v - 2.4) * 100 * 1400) / 15;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i);
  const flagsOff = l(6);
  return (
    <>
      {/* L1 question bubble */}
      <Card x={310} y={160} w={1300} a={W(scene, 0, 'Where does')} b={l(2)} color={AMB} style={{ textAlign: 'center', padding: '14px 30px' }}>
        <div style={{ fontSize: 52, fontWeight: 800 }}>Where do they switch to rounding up?</div>
      </Card>
      <Card x={410} y={160} w={1100} a={l(2)} b={l(4)} color={JAN} style={{ textAlign: 'center', padding: '14px 30px' }}>
        <div style={{ fontSize: 52, fontWeight: 800 }}><span style={{ color: JAN }}>Jan:</span> tenth at least 2.5 → rounds up</div>
      </Card>

      {/* the zoomed number line */}
      <FD a={0}>
        {/* shaded regions */}
        <div style={{ position: 'absolute', left: SX(2.4), width: SX(2.45) - SX(2.4), top: LY - 30, height: 60, background: 'rgba(138,145,160,0.25)', opacity: ease(f, l(4), 12), borderRadius: 10 }} />
        <div style={{ position: 'absolute', left: SX(2.5), width: SX(2.55) - SX(2.5), top: LY - 30, height: 60, background: 'rgba(138,145,160,0.25)', opacity: ease(f, l(4), 12), borderRadius: 10 }} />
        <div style={{ position: 'absolute', left: SX(2.45), width: SX(2.5) - SX(2.45), top: LY - 30, height: 60, background: 'rgba(239,67,67,0.25)', opacity: ease(f, l(5), 12), borderRadius: 10 }} />
        <div style={{ position: 'absolute', left: SX(2.4), width: SX(2.55) - SX(2.4), top: LY - 3, height: 6, background: INK, borderRadius: 3 }} />
        {range(16).map((i) => {
          const v = 2.4 + i / 100;
          const major = i % 5 === 0;
          return (
            <React.Fragment key={i}>
              <div style={{ position: 'absolute', left: SX(v) - 2, top: LY - (major ? 24 : 14), width: 4, height: major ? 48 : 28, background: INK, borderRadius: 2 }} />
              {major && <Cell x={SX(v)} y={LY + 56} a={0} size={44}>{v.toFixed(2)}</Cell>}
            </React.Fragment>
          );
        })}
        {range(5).map((i) => (
          <div key={i} style={{ position: 'absolute', left: SX(2.45 + i / 100) - 14, top: LY - 14, width: 28, height: 28, borderRadius: 14, background: RED, opacity: ease(f, l(5) + 8 + i * 5, 8) }} />
        ))}
      </FD>
      {/* flags */}
      <Flag x={SX(2.5)} y0={LY} ly={330} color={TIM} label="Tim's cut-off 2.5" side="right" a={W(scene, 1, 'Tim switches')} b={flagsOff} />
      <Flag x={SX(2.45)} y0={LY} ly={330} color={JAN} label="Jan's cut-off 2.45" side="left" a={W(scene, 3, "That's Jan's")} b={flagsOff} />
      <PArr x1={SX(2.45) + 4} x2={SX(2.5) - 8} cy={410} flip color={JAN} a={W(scene, 3, 'Work backwards')} b={flagsOff} />
      {/* labels under the regions */}
      <Txt x={(SX(2.4) + SX(2.45)) / 2} y={640} size={44} color={MUT} a={W(scene, 4, 'Below both')}>both round down</Txt>
      <Txt x={(SX(2.5) + SX(2.55)) / 2} y={640} size={44} color={MUT} a={W(scene, 4, 'At or above')}>both round up</Txt>
      <Txt x={(SX(2.45) + SX(2.5)) / 2} y={640} size={46} color={RED} a={W(scene, 5, 'They only split')}>2.45 up to 2.49</Txt>
      <Eqn cx={800} cy={750} size={80} parts={[{ t: '5', a: W(scene, 5, 'Five numbers') }, { t: ' × 10', a: W(scene, 5, 'times ten') }, { t: ' = 50', a: W(scene, 5, 'Fifty again'), color: OK }]} />
      <Txt x={1330} y={750} size={54} color={AMB} a={W(scene, 5, 'Fifty again')}>again!</Txt>
      {/* L7 compare */}
      <Card x={110} y={160} w={810} h={190} a={l(6)} color={TIM} style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 46, fontWeight: 800 }}><span style={{ color: INK }}>Table:</span> see every row</div>
      </Card>
      <Card x={1000} y={160} w={810} h={190} a={W(scene, 6, 'When the rounding')} color={JAN} style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 46, fontWeight: 800 }}>Cut-offs: fast when there are more rounding steps</div>
      </Card>
    </>
  );
};

// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i);
  const xs = [560, 900, 1240];
  return (
    <>
      {/* A */}
      <TrapHdr letter="A" val="5" a={l(0)} b={l(1)} />
      <FD a={l(0)} b={l(1)}>
        <Blk cx={700} cy={400} n={2} w={230} size={70} color={RED} badge="5" a={W(scene, 0, 'one block')} strike={W(scene, 0, 'and stopped')} />
        <Txt x={1230} y={400} size={54} a={W(scene, 0, 'one block')}>just one block</Txt>
        <Same x={1000} y={560} a={W(scene, 0, 'and stopped')} ok={false} text="stopped there" size={54} />
      </FD>
      {/* B */}
      <TrapHdr letter="B" val="10" a={l(1)} b={l(3)} />
      <FD a={l(1)} b={l(2)}>
        <PBox cx={960} cy={380} text="2.45" color={AMB} w={260} h={120} size={76} tint="rgba(245,159,10,0.15)" a={W(scene, 1, 'tie number')} />
        <Pill x={960} y={500} color={AMB} size={46} a={W(scene, 1, 'tie number')}>the tie number</Pill>
      </FD>
      <Eqn cx={960} cy={290} size={66} b={l(3)} parts={[{ t: '1 per block', a: l(2) + 6 }, { t: ' × 10 = 10', a: l(2) + 22 }]} strike={W(scene, 2, 'splits them')} />
      <PathRow name="Jan" cy={470} xs={xs} texts={['2.46', '2.5', '3']} a={[W(scene, 2, 'two point four six'), W(scene, 2, 'Jan gets', -8), W(scene, 2, 'Jan gets three', 8)]} arr={[W(scene, 2, 'Jan gets', -14), W(scene, 2, 'Jan gets three')]} chipX={300} chipA={W(scene, 2, 'two point four six')} b={l(3)} w={220} size={56} />
      <PathRow name="Tim" cy={620} xs={[560, 1240]} texts={['2.46', '2']} a={[W(scene, 2, 'and Tim'), W(scene, 2, 'Tim gets two', 6)]} arr={[W(scene, 2, 'Tim gets two', -4)]} chipX={300} chipA={W(scene, 2, 'and Tim')} b={l(3)} w={220} size={56} />
      <Same x={1390} y={620} a={W(scene, 2, 'Tim gets two', 12)} b={l(3)} ok={false} text="different too" />
      {/* C */}
      <TrapHdr letter="C" val="45" a={l(3)} b={l(5)} />
      <FD a={l(3)} b={l(5)}>
        {range(9).map((j) => (
          <Blk key={j} cx={slotX(j + 1)} cy={310} n={j + 1} w={140} size={50} a={W(scene, 3, 'whole parts') + j * 3} />
        ))}
        <Blk cx={slotX(0)} cy={310} n={0} w={140} size={50} color={OK} a={W(scene, 4, 'But zero')} />
        <Eqn cx={960} cy={440} size={76} parts={[{ t: '5 × 9', a: W(scene, 3, "That's only nine") }, { t: ' = 45', a: W(scene, 3, "That's only nine", 14) }]} strike={W(scene, 4, 'Tim gets zero', 12)} />
      </FD>
      <PathRow name="Jan" cy={560} xs={xs} texts={['0.45', '0.5', '1']} a={[W(scene, 4, 'Zero point four five'), W(scene, 4, 'Jan gets', -6), W(scene, 4, 'Jan gets one', 6)]} arr={[W(scene, 4, 'Jan gets', -12), W(scene, 4, 'Jan gets one')]} chipX={300} chipA={W(scene, 4, 'Zero point four five')} b={l(5)} w={220} size={56} />
      <PathRow name="Tim" cy={700} xs={[560, 1240]} texts={['0.45', '0']} a={[W(scene, 4, 'and Tim'), W(scene, 4, 'Tim gets zero', 8)]} arr={[W(scene, 4, 'Tim gets zero', -6)]} chipX={300} chipA={W(scene, 4, 'and Tim')} b={l(5)} w={220} size={56} />
      <Same x={1390} y={700} a={W(scene, 4, 'Tim gets zero', 6)} b={l(5) + 20} ok={false} text="different!" />
      {/* E */}
      <TrapHdr letter="E" val="55" a={l(5)} b={l(7)} />
      <FD a={l(5)} b={l(7)}>
        {range(11).map((j) => (
          <Blk key={j} cx={slotX(j, 11, 150)} cy={310} n={j} w={134} size={46} a={W(scene, 5, 'zero through ten') + j * 3} dim={j === 10 && false} />
        ))}
        <Eqn cx={800} cy={490} size={76} parts={[{ t: '5 × 11', a: W(scene, 5, "That's eleven") }, { t: ' = 55', a: W(scene, 5, "That's eleven", 14) }]} strike={W(scene, 6, 'no ten block', 12)} />
        <div style={{ position: 'absolute', left: slotX(9.5, 11, 150) - 4, top: 252, width: 8, height: 116, background: RED, borderRadius: 4, opacity: ease(useCurrentFrame(), W(scene, 6, 'But the list'), 10) }} />
        <Txt x={slotX(9.5, 11, 150) - 150} y={402} size={40} color={RED} a={W(scene, 6, 'But the list')}>list stops at 9.99</Txt>
        <div style={{ position: 'absolute', left: slotX(10, 11, 150) - 67, top: 270, width: 134, height: 80, borderRadius: 18, background: 'rgba(255,255,255,0.8)', opacity: ease(useCurrentFrame(), W(scene, 6, 'no ten block'), 10) }} />
      </FD>
      {/* habit */}
      <Card x={210} y={330} w={1500} a={l(7)} color={TIM} style={{ textAlign: 'center', padding: '30px 36px' }}>
        <div style={{ fontSize: 62, fontWeight: 900 }}>Check the blocks at <span style={{ color: TIM }}>BOTH</span> ends of the list</div>
      </Card>
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => {
  const xs = [450, 800, 1150, 1500];
  return (
    <>
      <Txt x={960} y={205} size={50} a={0}>Now the numbers go up by thousandths:</Txt>
      <Pill x={960} y={300} color={C.violetSoft} textColor={INK} size={64} a={W(scene, 0, 'from zero')}>0.000, 0.001, …, 4.999</Pill>
      <PathRow name="Jan" cy={440} xs={xs} texts={['number', 'hundredth', 'tenth', 'whole']} a={[at(scene, 1), W(scene, 1, 'hundredth'), W(scene, 1, 'then tenth'), W(scene, 1, 'then whole')]} arr={[W(scene, 1, 'hundredth', -10), W(scene, 1, 'then tenth', -10), W(scene, 1, 'then whole', -10)]} chipX={205} w={260} size={42} h={90} />
      <Txt x={960} y={535} size={44} color={AMB} a={W(scene, 1, 'Fives')}>A 5 still rounds up.</Txt>
      <PathRow name="Tim" cy={640} xs={[450, 1500]} texts={['number', 'whole']} a={[at(scene, 2), W(scene, 2, 'straight')]} arr={[W(scene, 2, 'straight', -6)]} chipX={205} w={260} size={42} h={90} />
      <Txt x={960} y={770} size={54} a={W(scene, 2, 'How many')}>How many numbers give different answers?</Txt>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={90} y={150} w={1000} h={560}>
      <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.35 }}>
        <div>
          Start: <span style={{ background: C.violetSoft, borderRadius: 16, padding: '2px 14px' }}>0.000, 0.001, …, 4.999</span>
        </div>
        <div style={{ marginTop: 16 }}><span style={{ color: JAN }}>Jan:</span> hundredth, then tenth, then whole number</div>
        <div style={{ marginTop: 16 }}><span style={{ color: TIM }}>Tim:</span> straight to the whole number</div>
        <div style={{ marginTop: 16 }}>How many numbers give different answers?</div>
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1460} y={500} tick={TICK} />
  </>
);

// ----- variant answer -----
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i);
  const X0 = 450;
  const X1 = 1750;
  const lineX = (v: number, lo: number, hi: number) => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);
  const Y = [215, 425, 635];
  const hX = lineX(2.45, 2.44, 2.46);
  const tX = lineX(2.5, 2.4, 2.6);
  const kX = (v: number) => lineX(v, 2.44, 2.51);
  const showAll = l(4);
  const a1 = W(scene, 0, 'That needs');
  const a2 = W(scene, 1, 'needs a thousandth', -4);
  const hi = W(scene, 3, 'Four hundred');
  const dig = (base: string, d: string) => (
    <>
      {base}
      <span style={{ background: f >= hi ? 'rgba(245,159,10,0.28)' : 'transparent', borderRadius: 8, padding: '0 4px' }}>{d}</span>
    </>
  );
  const dotted = (x1: number, y1: number, x2: number, y2: number, a: number, color: string) => {
    const p = ease(f, a, 14);
    return (
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
        <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray="4 14" />
        {p > 0.9 && <circle cx={x2} cy={y2} r={9} fill={color} />}
      </svg>
    );
  };
  const bar = (y: number, a: number) => <div style={{ position: 'absolute', left: X0, width: X1 - X0, top: y - 3, height: 6, background: INK, borderRadius: 3, opacity: ease(f, a, 10) }} />;
  return (
    <>
      <FD b={showAll}>
        {/* tenths */}
        <Pill x={250} y={Y[0]} color="#8a91a0" size={40} a={0}>tenths</Pill>
        {bar(Y[0], 0)}
        {[2.4, 2.5, 2.6].map((v) => <div key={v} style={{ position: 'absolute', left: lineX(v, 2.4, 2.6) - 2, top: Y[0] - 16, width: 4, height: 32, background: INK }} />)}
        {[2.4, 2.5, 2.6].map((v) => <Cell key={v} x={lineX(v, 2.4, 2.6)} y={Y[0] + 46} a={0} size={38} color={MUT}>{v.toFixed(1)}</Cell>)}
        <Flag x={tX} y0={Y[0]} ly={Y[0] - 62} color={JAN} label="2.5 rounds up" side="center" size={40} a={W(scene, 0, 'rounds up from')} />
        {/* hundredths */}
        <Pill x={250} y={Y[1]} color="#8a91a0" size={40} a={a1}>hundredths</Pill>
        {bar(Y[1], a1)}
        <Flag x={hX} y0={Y[1]} ly={Y[1] - 62} color={JAN} label="2.45 → 2.5" side="center" size={40} a={W(scene, 0, 'two point four five or more')} />
        {/* thousandths */}
        <Pill x={250} y={Y[2]} color="#8a91a0" size={40} a={a2}>thousandths</Pill>
        {bar(Y[2], a2)}
        <div style={{ position: 'absolute', left: kX(2.445), width: kX(2.5) - kX(2.445), top: Y[2] - 24, height: 48, borderRadius: 10, background: 'rgba(239,67,67,0.25)', opacity: ease(f, W(scene, 2, 'So they split'), 12) }} />
        <Flag x={kX(2.445)} y0={Y[2]} ly={Y[2] - 62} color={JAN} label="Jan's cut-off 2.445" side="right" size={40} a={W(scene, 1, 'two point four four five')} />
        <Cell x={kX(2.445)} y={Y[2] + 46} a={W(scene, 1, 'two point four four five')} size={40} color={JAN}>{dig('2.', '445')}</Cell>
        <Flag x={kX(2.5)} y0={Y[2]} ly={Y[2] + 62} color={TIM} label="Tim's cut-off 2.5" side="left" size={40} a={W(scene, 2, "Tim's cut-off")} />
        <Cell x={kX(2.499) - 20} y={Y[2] - 46} a={W(scene, 2, 'two point four nine nine')} size={40} color={RED}>{dig('2.', '499')}</Cell>
      </FD>
      <FD b={showAll}>
        {dotted(tX, Y[0] + 74, hX, Y[1] - 98, a1, JAN)}
        {dotted(hX, Y[1] + 12, kX(2.445), Y[2] - 98, a2, JAN)}
        <Txt x={tX + 30} y={Y[0] + 90} align="left" size={32} color={JAN} a={a1}>comes from</Txt>
        <Txt x={hX + 30} y={Y[1] + 70} align="left" size={32} color={JAN} a={a2}>comes from</Txt>
      </FD>
      <Eqn cx={960} cy={795} size={70} b={showAll} parts={[{ t: '499 − 445 + 1', a: hi }, { t: ' = 55', a: W(scene, 3, 'fifty-five'), color: OK }, { t: ' per block', a: W(scene, 3, 'per block'), color: MUT }]} />
      {/* L5 / L6 */}
      {range(5).map((j) => (
        <Blk key={j} cx={slotX(j, 5, 270)} cy={300} n={j} w={220} size={64} a={W(scene, 4, 'make five blocks') + j * 4} badge="55" />
      ))}
      <Eqn cx={800} cy={540} size={100} parts={[{ t: '55 × 5', a: W(scene, 4, 'Fifty-five times') }, { t: ' = 275', a: W(scene, 6, 'two hundred', 0), color: OK }]} />
      <Confetti x={1500} y={560} start={W(scene, 6, 'two hundred')} seed={11} />
      <AnsBadge x={1500} y={560} a={W(scene, 6, 'two hundred')} text="275" size={96} />
      <Chime at={endV(scene, 6)} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const steps = [
    { t: "Find each rule's cut-off", a: W(scene, 0, 'find each') },
    { t: 'Count between them in one block', a: W(scene, 0, 'Count between') },
    { t: 'Multiply by the blocks', a: W(scene, 0, 'then multiply') },
  ];
  const cx = [330, 960, 1590];
  const X1 = 300;
  const X2 = 1620;
  return (
    <>
      {steps.map((s, i) => (
        <React.Fragment key={i}>
          <Card x={cx[i] - 270} y={170} w={540} h={190} a={s.a} color={i === 0 ? JAN : i === 1 ? RED : TIM} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.2 }}><span style={{ color: MUT, marginRight: 10 }}>{i + 1}</span>{s.t}</div>
          </Card>
          {i < 2 && <PArr x1={cx[i] + 285} x2={cx[i + 1] - 285} cy={265} color={MUT} a={steps[i + 1].a - 6} />}
        </React.Fragment>
      ))}
      <FD a={W(scene, 0, 'Count between')}>
        <div style={{ position: 'absolute', left: 700, width: 400, top: 590 - 30, height: 60, borderRadius: 10, background: 'rgba(239,67,67,0.25)' }} />
        <div style={{ position: 'absolute', left: X1, width: X2 - X1, top: 587, height: 6, background: INK, borderRadius: 3 }} />
        {range(14).map((i) => <div key={i} style={{ position: 'absolute', left: X1 + (i * (X2 - X1)) / 13 - 2, top: 590 - (i % 5 === 0 ? 24 : 14), width: 4, height: i % 5 === 0 ? 48 : 28, background: INK, borderRadius: 2 }} />)}
      </FD>
      <Flag x={700} y0={590} ly={470} color={JAN} label="Jan" side="left" a={W(scene, 0, 'find each')} size={48} />
      <Flag x={1100} y0={590} ly={470} color={TIM} label="Tim" side="right" a={W(scene, 0, 'find each', 12)} size={48} />
      <SignOff start={at(scene, 1, 0.1)} text="Round carefully!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-table': Table,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: two rounding paths from a masked number ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Round Twice:', 'Same Answer?']}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      {/* Jan: two arrows */}
      <PathRow name="Jan" cy={150} xs={[100, 330, 560]} texts={['?.??', '?.?', '?']} a={[undefined, undefined, undefined]} arr={[undefined, undefined]} chipX={-999} masks={[true, true, true]} w={150} h={100} size={52} />
      <PathRow name="Tim" cy={380} xs={[100, 560]} texts={['?.??', '?']} a={[undefined, undefined]} arr={[undefined]} chipX={-999} masks={[true, true]} w={150} h={100} size={52} />
      <NChip cx={100} cy={55} name="Jan" />
      <NChip cx={100} cy={285} name="Tim" />
      <Txt x={330} y={265} size={90} weight={900}>≠ <span style={{ color: RED }}>?</span></Txt>
    </div>
  </ThumbFrame>
);
