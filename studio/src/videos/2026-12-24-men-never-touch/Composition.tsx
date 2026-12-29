import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-men-never-touch';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = '#21c45d';
const RED = '#ef4343';
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.14)';
const AMB = '#ffb020';
const AMT = 'rgba(255, 176, 32, 0.16)';
const TILE_BG = '#e8e8ee';
const TILE_BD = '#a9aec3';
const MAN = '#2f80ed';
const WOM = '#ff9f1c';
const RING = ['#0cc281', '#7b61ff', '#e0409a', '#64748b', '#14b8c8']; // couples 1-5
type G = 'M' | 'W';
const gc = (g: string) => (g === 'M' ? MAN : WOM);

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = k-th word of the phrase, `nth` = n-th occurrence). */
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
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame near the end of line i (answer chimes go here, so they never cover the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
type PartOpt = { size?: number; color?: string; pop?: boolean };
type Part = [React.ReactNode, number, PartOpt?];
/** Parts of one row on a baseline, each fading in at its own frame (a number shows only when it is spoken). */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; color?: string }> = ({
  x, y, parts, size = 56, center = false, end = INF, color = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, o], i) => {
        const p = ease(f, s, 9);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${o?.pop ? pop(f, s) : 1})`, fontSize: o?.size ?? size, fontWeight: 800, lineHeight: 1.15, color: o?.color ?? color }}>
            {t}
          </span>
        );
      })}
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; v: string; start: number; end?: number; color?: string; d?: number }> = ({ x, y, v, start, end = INF, color = C.ink, d = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: '#fff', border: `5px solid ${color}`, boxSizing: 'border-box', color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {v}
    </div>
  );
};

/** A bracket under chairs x0..x1 (drawn left to right from `start`). */
const Bracket: React.FC<{ x0: number; x1: number; y: number; color: string; start: number; end?: number; h?: number; up?: boolean }> = ({ x0, x1, y, color, start, end = INF, h = 16, up = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const s = up ? -h : h;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={900}>
      <path d={`M${x0} ${y} v${s} H${x1} v${-s}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={2000} strokeDashoffset={2000 * (1 - p)} />
    </svg>
  );
};

// ---------- chairs and people ----------
type Geo = { s: number; tile: number; top: number; cx: (i: number) => number; seatY: number };
/** A row of n tiles (width w, gap g at scale 1), centred on cx, tile tops at `top`, scaled by s. */
const geom = (n: number, w: number, g: number, cx: number, top: number, s = 1): Geo => {
  const left = cx - ((n * w + (n - 1) * g) * s) / 2;
  return { s, tile: w * s, top, cx: (i) => left + (w / 2 + i * (w + g)) * s, seatY: top + (w * s) / 2 - 6 * s };
};

const Tile: React.FC<{ x: number; y: number; s: number; spare?: boolean; ring?: string; o?: number }> = ({ x, y, s, spare = false, ring, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - s / 2, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.16, opacity: o,
    background: spare ? AMT : TILE_BG, border: `${Math.max(3, s * 0.03)}px ${spare ? 'dashed' : 'solid'} ${spare ? AMB : TILE_BD}`,
    boxShadow: ring ? `0 0 0 7px ${ring}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <svg width={s * 0.62} height={s * 0.62} viewBox="0 0 100 100" fill={spare ? AMB : '#c3c7d8'}>
      <rect x="30" y="10" width="40" height="40" rx="9" />
      <rect x="22" y="52" width="56" height="16" rx="7" />
      <rect x="27" y="68" width="9" height="24" rx="3" />
      <rect x="64" y="68" width="9" height="24" rx="3" />
    </svg>
  </div>
);

/** A person: man = blue "M", woman = orange "W"; `ring` = the couple's colour. Too small for letters: man solid, woman hollow, so colour is never the only difference. */
const Person: React.FC<{ x: number; y: number; d?: number; g: G; ring?: string; o?: number; glow?: string; letter?: boolean }> = ({ x, y, d = 110, g, ring, o = 1, glow, letter = d >= 96 }) => (
  <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, opacity: o, filter: glow ? `drop-shadow(0 0 12px ${glow})` : 'drop-shadow(0 5px 6px rgba(30,40,80,0.28))' }}>
    <svg width={d} height={d} viewBox="0 0 100 100">
      {ring && <circle cx="50" cy="50" r="46" fill="none" stroke={ring} strokeWidth="8" />}
      <circle cx="50" cy="50" r={ring ? 38 : 46} fill={gc(g)} stroke="#fff" strokeWidth="4" />
      {!letter && g === 'W' && <circle cx="50" cy="50" r={ring ? 20 : 24} fill="#fff" />}
      {letter && (
        <text x="50" y="52" textAnchor="middle" dominantBaseline="central" fontSize="50" fontWeight="900" fill="#fff">
          {g}
        </text>
      )}
    </svg>
  </div>
);

/** Two people side by side (top-left x, y), optionally crossed out. */
const Duo: React.FC<{ x: number; y: number; d: number; a: G; b: G; cross?: boolean; o?: number }> = ({ x, y, d, a, b, cross = true, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 2 * d, height: d, opacity: o }}>
    <Person x={d / 2} y={d / 2} d={d} g={a} />
    <Person x={d * 1.5} y={d / 2} d={d} g={b} />
    {cross && (
      <svg style={{ position: 'absolute', left: d * 0.5, top: -d * 0.05, width: d, height: d * 1.1 }} viewBox="0 0 100 110">
        <path d="M22 22 L78 88 M78 22 L22 88" stroke={RED} strokeWidth="13" strokeLinecap="round" />
      </svg>
    )}
  </div>
);

const SideChip: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; text: string; g?: G }> = ({ x, y, start, end = INF, center = false, text, g = 'M' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: '#fff', border: `5px solid ${RED}`, borderRadius: 999, padding: '6px 30px 6px 22px', fontSize: 48, fontWeight: 900, color: RED, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ position: 'relative', display: 'inline-block', width: 100, height: 50 }}>
        <Person x={25} y={25} d={50} g={g} />
        <Person x={75} y={25} d={50} g={g} />
      </span>
      <span>✕ {text}</span>
    </div>
  );
};

type P = { x: number; y: number };
type Step = { t: number; x: number; y: number; d?: number; arc?: number };
const sm = (p: number) => p * p * (3 - 2 * p);
/** Position along discrete hops: each step arrives at frame `t` after `d` frames of travel (an arc up), never in between. */
const pathAt = (f: number, p0: P, steps: Step[]): P => {
  let cur = p0;
  for (const s of steps) {
    const d = s.d ?? 14;
    const t0 = s.t - d;
    if (f < t0) return cur;
    if (f < s.t) {
      const p = (f - t0) / d;
      const e = sm(p);
      return { x: cur.x + (s.x - cur.x) * e, y: cur.y + (s.y - cur.y) * e - (s.arc ?? 30) * Math.sin(Math.PI * p) };
    }
    cur = s;
  }
  return cur;
};

const Mover: React.FC<{ p0: P; steps: Step[]; g: G; d?: number; ring?: string; ringAt?: number; show?: number; hide?: number }> = ({ p0, steps, g, d = 110, ring, ringAt = -1, show = -1, hide = INF }) => {
  const f = useCurrentFrame();
  if (f < show || f >= hide) return null;
  const p = pathAt(f, p0, steps);
  return <Person x={p.x} y={p.y} d={d} g={g} ring={ring && f >= ringAt ? ring : undefined} o={(show < 0 ? 1 : ease(f, show, 8)) * (1 - ease(f, hide - 7, 7))} />;
};

const Nums: React.FC<{ G: Geo; n?: number; starts?: number[]; end?: number }> = ({ G, n = 8, starts, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const s = starts ? starts[i] ?? INF : 0;
        if (f < s || f >= end) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: G.cx(i) - 40, top: G.top + G.tile + 4, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, s, 8) * (1 - ease(f, end - 7, 7)) }}>
            {i + 1}
          </div>
        );
      })}
    </>
  );
};

const Tiles: React.FC<{ G: Geo; n?: number; o?: number; rings?: Record<number, number> }> = ({ G, n = 8, o = 1, rings = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => (
        <Tile key={i} x={G.cx(i)} y={G.top} s={G.tile} o={o} ring={rings[i] !== undefined && f >= rings[i] ? AMB : undefined} />
      ))}
    </>
  );
};

/** A row of dots for block patterns: each block is "MW" or "WM"; man = solid blue, woman = hollow orange. */
const PatRow: React.FC<{ x: number; y: number; blocks: string[]; d?: number; o?: number; bg?: string; bd?: string; dash?: boolean; mm?: boolean; glow?: string; ringAll?: boolean; gap?: number }> = ({
  x, y, blocks, d = 28, o = 1, bg, bd, dash = false, mm = false, glow, ringAll = false, gap = 6,
}) => {
  const gs = blocks.join('');
  const sp = d + gap;
  const bgap = Math.max(8, d * 0.5);
  const lx = (i: number) => i * sp + Math.floor(i / 2) * bgap;
  const w = lx(gs.length - 1) + d;
  const pad = 6;
  return (
    <div style={{ position: 'absolute', left: x - pad, top: y - pad, width: w + 2 * pad, height: d + 2 * pad, boxSizing: 'border-box', borderRadius: 14, opacity: o, background: bg ?? 'transparent', border: bd ? `4px ${dash ? 'dashed' : 'solid'} ${bd}` : '4px solid transparent', boxShadow: glow ? `0 0 0 6px ${glow}` : 'none' }}>
      {gs.split('').map((g, i) => {
        const bad = mm && g === 'M' && (gs[i - 1] === 'M' || gs[i + 1] === 'M');
        return (
          <div key={i} style={{ position: 'absolute', left: lx(i) + pad - 4, top: pad - 4, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: g === 'M' ? MAN : '#fff', border: g === 'W' ? `${Math.max(4, d * 0.22)}px solid ${WOM}` : `${bad ? 4 : 2}px solid ${bad ? RED : '#fff'}`, boxShadow: ringAll ? `0 0 0 2px ${RING[Math.floor(i / 2)]}` : 'none' }} />
        );
      })}
    </div>
  );
};
const patBlocks = (m: number, n = 4) => range(n).map((i) => (i < m ? 'MW' : 'WM')); // m man-first blocks, then woman-first
const patBlocksW = (k: number, n = 5) => range(n).map((i) => (i < k ? 'WM' : 'MW')); // k woman-first blocks, then man-first

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>
          <b style={{ color: VIO }}>Five</b> couples sit in a row of <b style={{ color: VIO }}>ten</b> chairs, each couple together. No two <b style={{ color: WOM }}>women</b> sit next to each other. How many seatings are possible?
        </>
      ) : (
        <>
          {mk(m1, 'Four couples sit in a row of eight chairs.')} {mk(m2, 'Each couple is one man and one woman, and each couple sits together.')} {mk(m3, 'No two men sit next to each other.')} How many seatings are possible?
        </>
      )}
    </div>
  );
};

const CHOICES = ['24', '48', '96', '120', '384'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, center = false, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 3 && f >= greenAt;
          const gp = green ? pop(f, greenAt) : 1;
          return (
            <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
              {c}
              {green ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- intro ----------
const gender = (i: number): G => (i % 2 === 0 ? 'M' : 'W');
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 960, 440);
  return (
    <>
      <Tiles G={G} />
      <Nums G={G} />
      {range(8).map((i) => (
        <Person key={i} x={G.cx(i)} y={300 + 10 * Math.sin(f / 8 + i * 1.7)} g={gender(i)} ring={RING[Math.floor(i / 2)]} o={ease(f, i * 3, 10)} />
      ))}
      <Label x={960} y={130} size={56} weight={900} start={wf(scene, 0, 'four couples')}>
        Four couples, eight chairs
      </Label>
      <SideChip x={960} y={700} center start={wf(scene, 0, 'beside')} text="men side by side" />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const G = geom(8, 150, 24, 960, 480 - 350 * k, 1 - 0.28 * k);
  const pulses = [wf(scene, 4, 'twenty four'), wf(scene, 4, 'forty eight'), wf(scene, 4, 'ninety six'), wf(scene, 4, 'one hundred twenty'), wf(scene, 4, 'three hundred eighty four')];
  return (
    <>
      <Tiles G={G} />
      {range(8).map((i) => (
        <Person key={i} x={G.cx(i)} y={G.seatY} d={G.tile * 0.9} g={gender(i)} ring={RING[Math.floor(i / 2)]} o={ease(f, 26, 10)} />
      ))}
      <QCard y={260} w={1800} sz={50} m1={wf(scene, 1, 'four couples')} m2={wf(scene, 2, 'each couple is')} m3={wf(scene, 3, 'no two')} />
      <ChoiceRow x={960} y={640} size={54} center pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 960, 610, 0.8);
  const dd = 96;
  const sw = wf(scene, 1, 'swap', 0, 8);
  const nw = wf(scene, 1, 'new seating');
  // couple c sits at block b(c); couples 0 and 1 swap places
  const cx = (c: number, j: number): number => {
    const from = G.cx(2 * c + j);
    const to = c === 0 ? G.cx(2 + j) : c === 1 ? G.cx(j) : from;
    const p = c > 1 ? 0 : sm(Math.min(1, Math.max(0, (f - sw) / 26)));
    return from + (to - from) * p;
  };
  const lift = (c: number) => (c > 1 ? 0 : (c === 0 ? -60 : 60) * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - sw) / 26))));
  const mid = (c: number) => (cx(c, 0) + cx(c, 1)) / 2;
  return (
    <>
      <QCard w={1240} sz={48} y={150} />
      <ChoiceRow x={60} y={470} size={48} />
      <Tiles G={G} />
      {range(8).map((i) => {
        const c = Math.floor(i / 2), j = i % 2;
        return <Person key={i} x={cx(c, j)} y={G.seatY + lift(c)} d={dd} g={gender(i)} ring={RING[c]} o={ease(f, 4 + i * 2, 10)} />;
      })}
      {range(4).map((c) => (
        <Bracket key={c} x0={mid(c) - 80} x1={mid(c) + 80} y={G.top + G.tile + 14} color={RING[c]} start={4} />
      ))}
      <Duo x={1510} y={150} d={100} a="M" b="M" o={ease(f, wf(scene, 0, 'two men'), 10)} cross={f >= wf(scene, 0, 'touch')} />
      <Label x={1610} y={265} size={48} color={RED} start={wf(scene, 0, 'touch')}>not allowed</Label>
      <Duo x={1510} y={350} d={100} a="W" b="W" cross={false} o={ease(f, wf(scene, 0, 'two women'), 10)} />
      <Label x={1610} y={465} size={48} color={C.muted} start={wf(scene, 0, 'nothing')}>no rule here</Label>
      <Label x={960} y={780} size={48} color={OK} start={nw}>new seating</Label>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => {
  const G = geom(8, 150, 24, 607, 700, 0.8);
  const f = useCurrentFrame();
  return (
    <>
      <QCard w={1240} sz={48} y={150} />
      <ChoiceRow x={60} y={470} size={48} />
      <Tiles G={G} />
      {range(8).map((i) => (
        <Person key={i} x={G.cx(i)} y={630 + 4 * Math.sin(f / 9 + i)} d={96} g={gender(i)} ring={RING[Math.floor(i / 2)]} />
      ))}
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: blocks ----------
const BlockCard: React.FC<{ x: number; y: number; a: G; b: G; start: number; label: string; cw?: number; dx?: number; dd?: number }> = ({ x, y, a, b, start, label, cw = 300, dx = 62, dd = 110 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      <div style={{ position: 'absolute', left: x - cw / 2, top: y - 80, width: cw, height: 160, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Person x={x - dx} y={y} d={dd} g={a} />
      <Person x={x + dx} y={y} d={dd} g={b} />
      <div style={{ position: 'absolute', left: x - 200, top: y + 96, width: 400, textAlign: 'center', fontSize: 48, fontWeight: 900, color: a === 'M' ? MAN : '#e08600' }}>{label}</div>
    </div>
  );
};

const BlocksScene: SceneComponent = ({ scene }) => {
  const G = geom(8, 150, 24, 960, 200);
  const by = G.top + G.tile + 70;
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const blkAt = [w(0, 'partner'), w(1, 'three'), w(1, 'so'), w(1, 'on', 0, 6)];
  return (
    <>
      <Tiles G={G} rings={{ 0: w(0, 'chair one', 1), 1: w(0, 'chair two', 1) }} />
      <Nums G={G} />
      {range(4).map((b) => (
        <Bracket key={b} x0={G.cx(2 * b) - 75} x1={G.cx(2 * b + 1) + 75} y={by} color={RING[b]} start={blkAt[b]} />
      ))}
      <Label x={(G.cx(0) + G.cx(1)) / 2} y={by + 28} size={48} color={RING[0]} start={w(0, 'partner')}>partner</Label>
      <Label x={960} y={by + 70} size={56} weight={900} color={VIO} start={w(1, 'four blocks')}>4 blocks of 2 chairs</Label>
      <BlockCard x={700} y={670} a="M" b="W" start={w(2, 'man then woman')} label="man-first" />
      <BlockCard x={1220} y={670} a="W" b="M" start={w(2, 'woman then man')} label="woman-first" />
    </>
  );
};

// ---------- solution 1: the rule between neighbouring blocks ----------
const RuleScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const Y = 360;
  // the two joined-block demos stay side by side until the last line
  const demo = (cx: number, gs: G[], from: number, to: number, bad: boolean, tAt: number, chipAt: number) => {
    const px = (i: number) => cx + (i - 1.5) * 190;
    return (
    <>
      <Win from={from} to={to}>
        <div style={{ position: 'absolute', left: px(1) - 78, top: Y - 78, width: px(2) - px(1) + 156, height: 156, boxSizing: 'border-box', borderRadius: 30, border: `7px dashed ${bad ? RED : OK}`, background: bad ? 'rgba(239,67,67,0.12)' : 'rgba(33,196,93,0.14)' }} />
        {gs.map((g, i) => (
          <Person key={i} x={px(i)} y={Y} d={130} g={g} ring={RING[Math.floor(i / 2)]} />
        ))}
        <Bracket x0={px(0) - 70} x1={px(1) + 70} y={Y + 96} color={RING[0]} start={from} />
        <Bracket x0={px(2) - 70} x1={px(3) + 70} y={Y + 96} color={RING[1]} start={from} />
        <Label x={(px(0) + px(1)) / 2} y={Y + 130} size={48} color={C.muted} start={from}>{gs[0] === 'M' ? 'man-first' : 'woman-first'}</Label>
        <Label x={(px(2) + px(3)) / 2} y={Y + 130} size={48} color={C.muted} start={from}>{gs[2] === 'M' ? 'man-first' : 'woman-first'}</Label>
      </Win>
      <Chip x={cx} y={165} center start={chipAt} end={to} color={bad ? RED : OK} size={56}>
        {bad ? '✕ not allowed' : '✓ allowed'}
      </Chip>
      <Label x={cx} y={Y + 200} size={56} weight={900} color={bad ? RED : OK} start={tAt} end={to}>
        {bad ? 'man touches man' : 'woman touches woman'}
      </Label>
    </>
    );
  };
  const chipW = (i: number, s: number) => (
    <Chip key={i} x={230 + i * 470} y={690} start={s} color={VIO} soft size={52}>
      woman-first
    </Chip>
  );
  const t1 = w(2, 'woman first', 0, 0, 0), t2 = w(2, 'every'), t3 = w(2, 'after');
  const jy = 690;
  return (
    <>
      {demo(490, ['M', 'W', 'W', 'M'], w(0, 'man'), at(scene, 3), false, w(0, 'two women'), w(0, 'allowed'))}
      {demo(1430, ['W', 'M', 'M', 'W'], at(scene, 1), at(scene, 3), true, w(1, 'two men'), w(1, 'not'))}
      <Win from={t1 - 6} to={at(scene, 3)}>
        {chipW(0, t1)}
        {chipW(1, t2)}
        {chipW(2, t3)}
        <Label x={230 + 360 + 55} y={jy - 6} size={64} color={C.muted} start={t2}>→</Label>
        <Label x={230 + 470 + 360 + 55} y={jy - 6} size={64} color={C.muted} start={t3}>→</Label>
        <Label x={1170 + 360 + 80} y={jy - 6} size={64} color={C.muted} start={t3 + 6}>…</Label>
      </Win>
      <Win from={at(scene, 3)}>
        {[0, 1].map((gi) => {
          const cx0 = gi === 0 ? 520 : 1400;
          const gs: G[] = gi === 0 ? ['M', 'W', 'M', 'W'] : ['W', 'M', 'W', 'M'];
          return (
            <div key={gi}>
              <div style={{ position: 'absolute', left: cx0 - 118, top: 322, width: 236, height: 116, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${OK}`, background: 'rgba(33,196,93,0.14)', opacity: ease(f, w(3, 'meets'), 8) }} />
              {gs.map((g, i) => (
                <Person key={i} x={cx0 + (i - 1.5) * 120} y={380} d={100} g={g} ring={RING[Math.floor(i / 2)]} />
              ))}
              <Badge x={cx0} y={270} v="✓" start={w(3, 'meets')} color={OK} />
            </div>
          );
        })}
        <Label x={960} y={350} size={56} weight={900} color={OK} start={w(3, 'same way')}>same way</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: patterns ----------
const PatternsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const L2 = at(scene, 1);
  const G = geom(8, 120, 10, 960, 200);
  const px = (i: number) => G.cx(i);
  const ex: string[] = ['MW', 'MW', 'WM', 'WM'];
  const nm = ['zero', 'one', 'two', 'three', 'four'].map((s) => w(1, s));
  const ry = (m: number) => 250 + m * 96;
  return (
    <>
      <Win from={0} to={L2}>
        <Tiles G={G} />
        {ex.join('').split('').map((g, i) => (
          <Person key={i} x={px(i)} y={G.seatY} d={100} g={g as G} ring={RING[Math.floor(i / 2)]} o={ease(f, 4 + i * 3, 8)} />
        ))}
      </Win>
      <Bracket x0={px(0) - 55} x1={px(3) + 55} y={G.top + G.tile + 30} color={MAN} start={w(0, 'man first')} end={L2} />
      <Bracket x0={px(4) - 55} x1={px(7) + 55} y={G.top + G.tile + 30} color={WOM} start={w(0, 'woman first')} end={L2} />
      <Label x={(px(0) + px(3)) / 2} y={G.top + G.tile + 56} size={52} weight={900} color={MAN} start={w(0, 'man first')} end={L2}>man-first</Label>
      <Label x={(px(4) + px(7)) / 2} y={G.top + G.tile + 56} size={52} weight={900} color="#e08600" start={w(0, 'woman first')} end={L2}>woman-first</Label>
      <Label x={800} y={140} size={56} weight={900} start={w(1, 'number')}>man-first blocks:</Label>
      {nm.map((s, m) => (
        <div key={m}>
          <Badge x={500} y={ry(m) + 30} v={String(m)} start={s} color={VIO} d={76} />
          <PatRowAt x={580} y={ry(m)} blocks={patBlocks(m)} start={s} />
        </div>
      ))}
      <Chip x={1280} y={420} start={w(1, 'five patterns')} color={VIO} size={64}>
        5 patterns
      </Chip>
    </>
  );
};
const PatRowAt: React.FC<{ x: number; y: number; blocks: string[]; start: number; d?: number }> = ({ x, y, blocks, start, d = 60 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return <PatRow x={x} y={y + (1 - p) * 16} blocks={blocks} d={d} o={p} />;
};

// ---------- solution 1: order of the couples ----------
const OrderScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 960, 310, 0.8);
  const L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const nums = [w(0, 'four', 0, 0, 0), w(0, 'three'), w(0, 'two'), w(0, 'one')];
  void f;
  return (
    <>
      <Tiles G={G} />
      {range(4).map((b) => (
        <div key={b}>
          <Bracket x0={G.cx(2 * b) - 55} x1={G.cx(2 * b + 1) + 55} y={G.top + G.tile + 14} color={RING[b]} start={4 + b * 4} />
          <Badge x={(G.cx(2 * b) + G.cx(2 * b + 1)) / 2} y={G.top - 50} v={String(4 - b)} start={nums[b]} color={VIO} d={80} />
        </div>
      ))}
      <Parts x={960} y={500} center parts={[['4 ×', w(1, 'four')], ['3 ×', w(1, 'three')], ['2 ×', w(1, 'two')], ['1', w(1, 'one')], ['= 24 orders', w(1, 'twenty four'), { color: VIO }]]} />
      <Parts x={960} y={600} center end={L4} parts={[['5 patterns', w(2, 'five')], ['× 24 each', w(2, 'twenty four')], ['= ?', w(2, 'seatings')]]} />
      <Parts x={960} y={590} center parts={[['5 × 24 =', L4], ['120', L4, { size: 104, color: OK, pop: true }]]} />
      <ChoiceRow x={960} y={740} size={48} center start={w(2, 'seatings')} greenAt={L4 + 2} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: seat the men first ----------
type SState = { fr: number[]; sp: number };
const ST: Record<string, SState> = {
  end: { fr: [0, 2, 4, 6], sp: 7 },
  start: { fr: [1, 3, 5, 7], sp: 0 },
  g1: { fr: [0, 3, 5, 7], sp: 2 },
  g2: { fr: [0, 2, 5, 7], sp: 4 },
  g3: { fr: [0, 2, 4, 7], sp: 6 },
};

const MiniSet: React.FC<{ x: number; y: number; set: SState; start: number }> = ({ x, y, set, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const t = 32, g = 6, p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 14, width: 8 * t + 7 * g, height: t, opacity: p }}>
      {range(8).map((i) => (
        <div key={i} style={{ position: 'absolute', left: i * (t + g), top: 0, width: t, height: t, boxSizing: 'border-box', borderRadius: t * 0.2, background: i === set.sp ? AMT : TILE_BG, border: i === set.sp ? `3px dashed ${AMB}` : `3px solid ${TILE_BD}` }} />
      ))}
      {set.fr.map((idx, k) => (
        <div key={k} style={{ position: 'absolute', left: idx * (t + g) + t * 0.1, top: t * 0.1, width: t * 0.8, height: t * 0.8, borderRadius: '50%', background: MAN, border: '3px solid #fff', boxSizing: 'border-box' }} />
      ))}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 960, 230);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const seat = (i: number): P => ({ x: G.cx(i), y: G.seatY });
  const L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5);
  const drop = [0, 1, 2, 3].map((n) => w(1, 'man', 0, 8, n));
  const emp = [0, 1, 2].map((n) => w(1, 'empty', 0, 0, n));
  const spareOn = w(1, 'spare', 0, 0, 0);
  const changes: [number, SState][] = [
    [w(2, 'either', 0, 8), ST.start],
    [w(2, 'end', 0, 8), ST.end],
    [w(2, 'any', 0, 10), ST.g3],
    [w(2, 'three', 0, 10), ST.g2],
    [w(2, 'gaps', 0, 10), ST.g1],
  ];
  const menSteps = (k: number): Step[] => {
    const out: Step[] = [{ t: drop[k], ...seat(ST.end.fr[k]), d: 18, arc: 0 }];
    let prev = ST.end;
    for (const [t, st] of changes) {
      if (st.fr[k] !== prev.fr[k]) out.push({ t: t + k * 2, ...seat(st.fr[k]), d: 14, arc: 36 });
      prev = st;
    }
    return out;
  };
  const spareSteps: Step[] = [];
  {
    let prev = ST.end;
    for (const [t, st] of changes) {
      if (st.sp !== prev.sp) spareSteps.push({ t, x: G.cx(st.sp), y: G.top, d: 18, arc: 62 });
      prev = st;
    }
  }
  const sp = pathAt(f, { x: G.cx(7), y: G.top }, spareSteps);
  const FIN = ST.g1;
  const womanIdx = FIN.fr.map((c) => (c % 2 === 0 ? c + 1 : c - 1));
  const womenAt = [0, 1, 2, 3].map((k) => w(4, 'woman', 0, 10 + k * 8));
  const x0 = G.cx(0) - G.tile / 2, x1 = G.cx(6) + G.tile / 2, xm = (x0 + x1) / 2;
  const spareHide = womenAt[1] - 4; // the spare chair is covered by a woman
  const braceP = ease(f, w(1, 'seven'), 14);
  const bY = G.top + G.tile + 14;
  return (
    <>
      <Tiles G={G} />
      {f < spareOn && <div />}
      {f >= spareOn && f < spareHide && <Tile x={sp.x} y={sp.y} s={G.tile} spare />}
      {range(4).map((k) => (
        <Mover key={k} p0={{ x: seat(ST.end.fr[k]).x, y: -120 }} steps={menSteps(k)} g="M" ring={RING[k]} ringAt={w(3, 'exactly one')} />
      ))}
      {range(4).map((k) => (
        <Mover key={k} p0={{ x: G.cx(womanIdx[k]), y: -120 }} steps={[{ t: womenAt[k], x: G.cx(womanIdx[k]), y: G.seatY, d: 18, arc: 0 }]} g="W" ring={RING[k]} show={womenAt[k] - 18} />
      ))}
      {[0, 1, 2].map((n) => (
        <Label key={n} x={G.cx(2 * n + 1)} y={G.top - 62} start={emp[n]} end={L3} size={48} color={C.muted}>empty</Label>
      ))}
      <Label x={960} y={G.top - 62} start={w(0, 'men first')} end={at(scene, 1)} size={52} weight={900} color={MAN}>men first</Label>
      <Chip x={sp.x} y={G.top + 160} center start={spareOn + 6} end={L4} color="#b36b00" soft size={48}>spare</Chip>
      {f >= w(1, 'seven') && f < L3 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={900}>
          <path d={`M${x0} ${bY} v14 H${xm - 20} l20 22 l20 -22 H${x1} v-14`} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1800} strokeDashoffset={1800 * (1 - braceP)} />
        </svg>
      )}
      <Parts x={xm} y={bY + 56} center end={L3} parts={[['4 men', w(1, 'man', 0, 0, 3)], ['+ 3 empty', w(1, 'seven', 0, -20)], ['= 7 chairs', w(1, 'seven')]]} />
      <Parts x={960} y={bY + 140} center end={w(2, 'either')} parts={[['8 − 7 = 1 spare', w(1, 'one')]]} />
      <Parts x={960} y={510} center end={L4} parts={[['2 ends', w(2, 'either')], ['+ 3 gaps', w(2, 'three', 0, 0, 0)], ['= 5 sets', w(2, 'five')]]} />
      {range(5).map((i) => (
        <MiniSet key={i} x={75 + i * 368} y={620} set={[ST.start, ST.end, ST.g3, ST.g2, ST.g1][i]} start={changes[i][0] + 6} />
      ))}
      {range(4).map((b) => (
        <Bracket key={b} x0={G.cx(2 * b) - 75} x1={G.cx(2 * b + 1) + 75} y={bY} color={RING[b]} start={w(3, 'four blocks') + b * 5} />
      ))}
      <Parts x={960} y={470} center end={L6} parts={[['24 orders for the men', w(3, 'twenty four')]]} />
      <Chip x={1560} y={462} center start={womenAt[3] + 10} end={L6} color={OK} soft size={48}>
        1 way
      </Chip>
      <Parts x={960} y={460} center parts={[['5 ×', w(5, 'five')], ['24 =', w(5, 'twenty four')], ['120', w(5, 'one hundred twenty'), { size: 104, color: OK, pop: true }]]} />
      <Chime start={lineEnd(scene, 5)} />
      <div style={{ position: 'absolute', left: 960, top: 710, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', background: '#fff', borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: `4px solid ${C.line}`, fontSize: 48, fontWeight: 800, overflow: 'hidden', opacity: ease(f, w(6, 'strict', 0, -4), 10) }}>
        <div style={{ padding: '10px 30px', color: VIO, opacity: ease(f, w(6, 'strict'), 8), background: VT }}>Strict rule on one group?</div>
        <div style={{ padding: '10px 30px', opacity: ease(f, w(6, 'seat', 0, 0, 0), 8) }}>Seat that group first.</div>
      </div>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 890, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      {children}
    </div>
  );
};
const Title: React.FC<{ v: string; start: number }> = ({ v, start }) => (
  <Label x={24} y={6} center={false} size={80} weight={900} color={RED} start={start}>
    {v}
  </Label>
);
const Fade: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X1 = 50, X2 = 980, Y1 = 150, Y2 = 505;
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const c24 = w(0, 'twenty four', 0, -4), c48 = w(1, 'forty eight', 0, -4), c96 = w(2, 'ninety six', 0, -4), c384 = w(4, 'three hundred eighty four', 0, -4);
  const RY = (m: number) => 104 + m * 42; // row y inside the 24 / 48 / 96 cards
  const row = (m: number, start: number, extra: Partial<React.ComponentProps<typeof PatRow>> = {}) => (
    <Fade key={m} start={start}>
      <PatRow x={30} y={RY(m)} blocks={patBlocks(m)} d={28} {...extra} />
    </Fade>
  );
  // 384 card: all 16 direction rows
  const sixteen = range(16).map((i) => range(4).map((j) => ((i >> (3 - j)) & 1 ? 'WM' : 'MW')));
  const valid = (bl: string[]) => !bl.join('').includes('MM');
  const red16 = w(5, 'eleven'), grn16 = w(5, 'sixteen'), side = w(5, 'side');
  return (
    <>
      <Chip x={960} y={46} center start={0} color={OK} size={48}>
        120 ✓
      </Chip>

      <TCard x={X1} y={Y1} start={c24}>
        <Title v="24" start={c24} />
        <Parts x={190} y={22} parts={[['1 × 24', w(0, 'just')]]} />
        {[0, 1, 2, 3].map((m) => row(m, w(0, 'five patterns'), { o: 0.45 }))}
        {row(4, w(0, 'just'), { bd: AMB })}
        <Label x={380} y={246} center={false} size={48} color={C.muted} start={w(0, 'man first', 0, 0, 0)}>← all man-first</Label>
        <Label x={380} y={110} center={false} size={48} color={RED} start={w(0, 'five patterns')}>1 of 5 patterns</Label>
      </TCard>

      <TCard x={X2} y={Y1} start={c48}>
        <Title v="48" start={c48} />
        <Parts x={190} y={22} parts={[['2 × 24', w(1, 'two')]]} />
        {row(4, w(1, 'man first'), { bd: AMB })}
        {row(0, w(1, 'woman first'), { bd: AMB })}
        {[1, 2, 3].map((m) => row(m, w(1, 'misses'), { bd: RED, dash: true, o: 0.6 }))}
        <Label x={380} y={158} center={false} size={52} weight={900} color={RED} start={w(1, 'misses')}>✕ missed</Label>
      </TCard>

      <TCard x={X1} y={Y2} start={c96}>
        <Title v="96" start={c96} />
        <Parts x={190} y={22} parts={[['4 × 24', w(2, 'four')]]} />
        {[1, 2, 3, 4].map((m) => row(m, w(2, 'missed')))}
        <Fade start={w(2, 'missed')}>
          <PatRow x={30} y={RY(0)} blocks={patBlocks(0)} d={28} o={0.4} bd={C.muted} dash />
        </Fade>
        <Fade start={w(3, 'forget')}>
          <PatRow x={30} y={RY(0)} blocks={patBlocks(0)} d={28} bd={f >= w(3, 'allowed') ? OK : AMB} glow={f >= w(3, 'allowed') ? 'rgba(33,196,93,0.3)' : 'rgba(255,176,32,0.3)'} />
        </Fade>
        <Label x={380} y={100} center={false} size={48} color={AMB} weight={900} start={w(3, 'forget')} end={w(3, 'allowed')}>forgotten!</Label>
        <Label x={380} y={100} center={false} size={48} color={OK} weight={900} start={w(3, 'allowed')}>all woman-first ✓</Label>
      </TCard>

      <TCard x={X2} y={Y2} start={c384}>
        <Title v="384" start={c384} />
        <Parts x={250} y={22} parts={[['16 × 24', w(4, 'sixteen')]]} />
        <Label x={520} y={26} center={false} size={48} color={C.muted} start={w(4, 'sixteen') + 10}>2×2×2×2 = 16</Label>
        {sixteen.map((bl, i) => {
          const ok = valid(bl);
          const t = w(4, 'sixteen');
          const col = i % 4, r = Math.floor(i / 4);
          return (
            <Fade key={i} start={t + i}>
              <PatRow x={20 + col * 218} y={136 + r * 46} blocks={bl} d={18} gap={2}
                bg={f >= red16 && !ok ? 'rgba(239,67,67,0.16)' : f >= grn16 && ok ? 'rgba(33,196,93,0.2)' : undefined}
                bd={f >= red16 && !ok ? RED : f >= grn16 && ok ? OK : undefined} mm={f >= side && !ok} />
            </Fade>
          );
        })}
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(10, 120, 16, 960, 470);
  return (
    <>
      <Label x={960} y={140} size={60} weight={900} color={VIO} start={wf(scene, 0, 'your turn')}>Your turn!</Label>
      <Tiles G={G} n={10} />
      {range(10).map((i) => (
        <Person key={i} x={G.cx(i)} y={350 + 8 * Math.sin(f / 8 + i * 1.7)} d={100} g={gender(i)} ring={RING[Math.floor(i / 2)]} o={ease(f, wf(scene, 0, 'five couples', 0, -4) + i * 3, 10)} />
      ))}
      <Chip x={960} y={606} center start={wf(scene, 0, 'ten')} color={VIO} size={64}>TEN chairs</Chip>
      <Chip x={1400} y={140} start={wf(scene, 0, 'five')} color={VIO} soft size={48}>5 couples</Chip>
      <SideChip x={960} y={738} center start={wf(scene, 1, 'women')} text="women side by side" g="W" />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(10, 120, 16, 600, 610, 0.8);
  return (
    <>
      <QCard w={1240} sz={48} y={150} variant />
      <Tiles G={G} n={10} />
      {range(10).map((i) => (
        <Person key={i} x={G.cx(i)} y={520 + 4 * Math.sin(f / 9 + i)} d={96} g={gender(i)} ring={RING[Math.floor(i / 2)]} />
      ))}
      <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4);
  const ex = ['WM', 'WM', 'MW', 'MW', 'MW'];
  const bx = (b: number) => 960 + (b - 2) * 330;
  const nm = ['zero', 'one', 'two', 'three', 'four', 'five'].map((s) => w(1, s));
  const ry = (k: number) => 200 + k * 76;
  void f;
  return (
    <>
      <SideChip x={960} y={170} center start={w(0, 'rule')} end={L2} text="women side by side" g="W" />
      <Win from={0} to={L2}>
        {ex.map((b, i) => {
          const at0 = i < 2 ? w(0, 'woman first') + i * 4 : w(0, 'man first', 0, 0, 0) + (i - 2) * 4;
          return <BlockCard key={i} x={bx(i)} y={380} cw={250} dx={54} dd={100} a={b[0] as G} b={b[1] as G} start={at0} label={b[0] === 'W' ? 'woman-first' : 'man-first'} />;
        })}
      </Win>
      <Label x={820} y={120} size={52} weight={900} start={w(1, 'number')}>woman-first blocks:</Label>
      {nm.map((s, k) => (
        <div key={k}>
          <Badge x={440} y={ry(k) + 24} v={String(k)} start={s} color={VIO} d={68} />
          <PatRowAt x={520} y={ry(k)} blocks={patBlocksW(k)} start={s} d={46} />
        </div>
      ))}
      <Chip x={1290} y={380} start={w(1, 'six patterns')} color={VIO} size={64}>
        6 patterns
      </Chip>
      <Parts x={960} y={690} center end={L4} parts={[['5 × 4 × 3 × 2 × 1', w(2, 'five')], ['= 120', w(2, 'one hundred twenty'), { color: VIO }]]} />
      <Parts x={960} y={690} center end={L5} parts={[['6 × 120', w(3, 'six')], ['= ?', w(3, 'is')]]} />
      <Parts x={960} y={680} center parts={[['6 × 120 =', L5], ['720', L5, { size: 104, color: OK, pop: true }]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const t1 = w(0, 'count'), t2 = w(1, 'multiply');
  const cardY = 340;
  const card = (x: number, t: number, color: string, label: string, kids: React.ReactNode) => {
    if (f < t) return null;
    const p = ease(f, t, 12);
    return (
      <div style={{ position: 'absolute', left: x, top: cardY, width: 800, height: 400, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>{label}</div>
        {kids}
      </div>
    );
  };
  return (
    <>
      <Label x={960} y={150} w={1560} size={60} weight={900} start={w(0, 'big idea')}>
        <div style={{ textAlign: 'center' }}>Rule about the ends of blocks?<br />Count the allowed patterns first.</div>
      </Label>
      {card(110, t1, VIO, '1 · Allowed patterns', (
        <>
          {range(5).map((m) => (
            <PatRow key={m} x={217} y={110 + m * 52} blocks={patBlocks(m)} d={34} />
          ))}
        </>
      ))}
      {card(1010, t2, OK, '2 · Orders of the blocks', (
        <>
          {range(4).map((b) => (
            <Badge key={b} x={110 + b * 190} y={230} v={String(4 - b)} start={t2 + 8 + b * 8} color={RING[b]} d={100} />
          ))}
          <Label x={400} y={300} size={52} weight={900} color={OK} start={t2 + 40}>4 × 3 × 2 × 1</Label>
        </>
      ))}
      {f >= t2 && (
        <Label x={960} y={500} size={64} weight={900} color={C.muted} start={t2}>
          ×
        </Label>
      )}
      <SignOff start={at(scene, 2, 0.1)} text="Look who's beside you next time you sit in a row!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-blocks': BlocksScene,
  'sol1-rule': RuleScene,
  'sol1-patterns': PatternsScene,
  'sol1-order': OrderScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the chair row with two men seated apart, the rest waiting, a crossed-out touching pair. No answer.
export const Thumb: React.FC = () => {
  const t = 72, g = 9;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["Don't Seat", <span key="o" style={{ color: RED }}>Him There!</span>]}>
      <div style={{ position: 'relative', width: 700, height: 580 }}>
        {range(6).map((i) => (
          <Person key={i} x={50 + i * 108} y={50} d={98} g={i < 2 ? 'M' : 'W'} />
        ))}
        <div style={{ position: 'absolute', left: 0, top: 170, width: 8 * t + 7 * g, height: t + 20 }}>
          {range(8).map((i) => (
            <div key={i} style={{ position: 'absolute', left: i * (t + g), top: 20, width: t, height: t, boxSizing: 'border-box', borderRadius: 14, background: TILE_BG, border: `5px solid ${TILE_BD}` }} />
          ))}
          <Person x={1 * (t + g) + t / 2} y={20 + t / 2} d={t * 0.9} g="M" letter />
          <Person x={5 * (t + g) + t / 2} y={20 + t / 2} d={t * 0.9} g="M" letter />
        </div>
        <div style={{ position: 'absolute', left: 190, top: 330 }}>
          <Duo x={0} y={0} d={150} a="M" b="M" />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
