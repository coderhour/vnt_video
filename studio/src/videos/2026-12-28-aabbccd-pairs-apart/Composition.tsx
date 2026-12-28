import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-aabbccd-pairs-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const R = String.raw;
const INF = 1e9;

const COL: Record<string, string> = { A: '#0cc281', B: '#7b61ff', C: '#f59e0b', D: '#333333', L: '#3b82f6' };
const RED = C.red;
const GOOD = C.green;
const GREY = '#8a91a0';
const GLUE = '#fbbf24';
const AMBER = '#f59e0b';
const VALS = ['90', '222', '246', '270', '450'];
const K = 2 / 3; // mini tile scale: 73 x 100, letter 48 px

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const mk = (s: Scene) => ({
  w: (i: number, p: string, skip = 0, nth = 0) => wf(s, i, p, skip, nth),
  e: (i: number) => lineEnd(s, i),
});

// ---------- basics ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Over: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.25} />
  </Sequence>
);
/** A group that is visible from `from` to `to` (scene frames). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Lab: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, w = 900, size = 48, color = GREY, weight = 800, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <Text x={x} y={y} w={w} size={Math.max(48, size)} weight={weight} color={color} style={{ opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</Text>;
};

// ---------- tiles ----------
type Tok = { n: string; g: boolean; sub?: string; plain?: boolean };
/** "A A [B] .D A1" : [X] = glued twin pair, .X = tile with no twin, "A1" = subscripted. */
const parse = (s: string): Tok[] =>
  s.split(' ').map((t) => {
    if (t.startsWith('[')) return { n: t[1], g: true };
    if (t.startsWith('.')) return { n: t[1], g: false, plain: true };
    return { n: t[0], g: false, sub: t.slice(1) || undefined };
  });
const place = (toks: Tok[], x: number, k = 1, gap = 20) => {
  let cx = x;
  return toks.map((t) => {
    const w = (t.g ? 220 : 110) * k;
    const r = { ...t, x: cx, w };
    cx += w + gap * k;
    return r;
  });
};

const Tile: React.FC<{ x: number; y: number; n: string; k?: number; o?: number; sub?: string; plain?: boolean; scale?: number; glow?: number }> = ({ x, y, n, k = 1, o = 1, sub, plain, scale = 1, glow = 0 }) => (
  <div
    style={{
      position: 'absolute', left: x, top: y, width: 110 * k, height: 150 * k, boxSizing: 'border-box', borderRadius: 16 * k, background: '#fff',
      border: `${Math.max(3, 4 * k)}px solid ${plain ? '#b8bfcc' : COL[n]}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 72 * k, fontWeight: 900, color: '#333', opacity: o, transform: `scale(${scale})`,
      boxShadow: glow > 0 ? `0 0 0 ${8 * glow}px ${COL[n]}55, 0 6px 14px rgba(30,40,80,0.10)` : '0 4px 12px rgba(30,40,80,0.10)',
    }}
  >
    {n}
    {sub && <span style={{ position: 'absolute', right: 6 * k, bottom: 2 * k, fontSize: 44 * k, fontWeight: 800, color: GREY }}>{sub}</span>}
  </div>
);

const Glued: React.FC<{ x: number; y: number; n: string; k?: number; o?: number; scale?: number }> = ({ x, y, n, k = 1, o = 1, scale = 1 }) => (
  <div style={{ opacity: o, transform: `scale(${scale})`, transformOrigin: `${x + 110 * k}px ${y + 75 * k}px` }}>
    <div style={{ position: 'absolute', left: x - 7, top: y - 7, width: 220 * k + 14, height: 150 * k + 14, borderRadius: 22 * k, border: `3px dashed ${COL[n]}`, background: `${COL[n]}1f` }} />
    <Tile x={x} y={y} n={n} k={k} />
    <Tile x={x + 110 * k} y={y} n={n} k={k} />
    <div style={{ position: 'absolute', left: x + 110 * k - 9 * k, top: y + 48 * k, width: 18 * k, height: 54 * k, borderRadius: 9 * k, background: GLUE, border: '2px solid #b45309' }} />
  </div>
);

const TickSvg: React.FC<{ cx: number; cy: number; s?: number; start: number; color?: string }> = ({ cx, cy, s = 44, start, color = GOOD }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  return (
    <path d={`M ${cx - 0.38 * s} ${cy + 0.02 * s} L ${cx - 0.1 * s} ${cy + 0.3 * s} L ${cx + 0.4 * s} ${cy - 0.3 * s}`} stroke={color} strokeWidth={0.17 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`} />
  );
};
const XSvg: React.FC<{ cx: number; cy: number; s?: number; start: number }> = ({ cx, cy, s = 44, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  const h = s * 0.4;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`} stroke={RED} strokeWidth={0.17 * s} strokeLinecap="round">
      <path d={`M ${cx - h} ${cy - h} L ${cx + h} ${cy + h}`} />
      <path d={`M ${cx + h} ${cy - h} L ${cx - h} ${cy + h}`} />
    </g>
  );
};
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string; sw?: number }> = ({ x1, x2, y, start, color = RED, sw = 7 }) => {
  const f = useCurrentFrame();
  return <path d={`M ${x1} ${y} V ${y + 16} H ${x2} V ${y}`} stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 8)} />;
};
const Arc: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; rise?: number }> = ({ x1, x2, y, color, start, rise = 46 }) => {
  const f = useCurrentFrame();
  const len = 400;
  const p = ease(f, start, 14);
  return <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - rise * 2} ${x2} ${y}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={p > 0 ? 1 : 0} />;
};

type RowProps = {
  toks: string; x: number; y: number; k?: number; o?: number; start?: number; stag?: number;
  touch?: number; ticks?: { start: number; stag: number }; pulse?: (i: number, f: number) => number; glueAt?: number; gap?: number;
};
/** A row of tiles (and glued pairs), with optional red touch brackets and green boundary ticks. */
const TileRow: React.FC<RowProps> = ({ toks, x, y, k = 1, o = 1, start, stag = 5, touch, ticks, pulse, glueAt, gap = 20 }) => {
  const f = useCurrentFrame();
  const ps = place(parse(toks), x, k, gap);
  return (
    <>
      {ps.map((t, i) => {
        const oo = start === undefined ? o : o * ease(f, start + stag * i, 8);
        const lift = start === undefined ? 0 : (1 - ease(f, start + stag * i, 8)) * 18;
        const bump = pulse ? pulse(i, f) : 0;
        if (t.g) return <Glued key={i} x={t.x} y={y + lift} n={t.n} k={k} o={oo} scale={(glueAt === undefined ? 1 : 0.88 + 0.12 * pop(f, glueAt)) * (1 + 0.1 * bump)} />;
        return <Tile key={i} x={t.x} y={y + lift} n={t.n} k={k} o={oo} sub={t.sub} plain={t.plain} scale={1 + 0.14 * bump} glow={bump} />;
      })}
      <Over>
        {touch !== undefined &&
          ps.map((t, i) => {
            const u = ps[i + 1];
            if (!u || t.g || u.g || t.n !== u.n || t.plain) return null;
            return <Bracket key={i} x1={t.x + t.w / 2} x2={u.x + u.w / 2} y={y + 150 * k + 12 * k} start={touch} sw={Math.max(4, 7 * k)} />;
          })}
        {ticks &&
          ps.slice(0, -1).map((t, i) => (
            <TickSvg key={i} cx={(t.x + t.w + ps[i + 1].x) / 2} cy={y + 150 * k + 34 * k} s={Math.max(32, 56 * k)} start={ticks.start + ticks.stag * i} />
          ))}
      </Over>
    </>
  );
};

// ---------- gap rows (solution 2): fixed tiles with dashed gap slots; inserted tiles go in a slot ----------
const SW = 110 * K;
const SH = 150 * K;
const MW = 24;
const SG = 12;
type El = { k: 't' | 'm' | 'g'; l: string; x: number; slot: number; ins: boolean };
/** letters = the fixed tiles; ins[j] = what sits in gap j ("A", "AA", "+A" = one glued pair; "" = an empty dashed slot). */
const gapEls = (letters: string, ins: string[], x0: number, marks = true) => {
  const els: El[] = [];
  let x = x0;
  for (let j = 0; j <= letters.length; j++) {
    const s = ins[j] ?? '';
    if (!s) {
      if (marks) { els.push({ k: 'm', l: '', x, slot: j, ins: false }); x += MW + SG; }
    } else if (s[0] === '+') {
      els.push({ k: 'g', l: s[1], x, slot: j, ins: true });
      x += 2 * SW + SG;
    } else {
      for (const ch of s) { els.push({ k: 't', l: ch, x, slot: j, ins: true }); x += SW + SG; }
    }
    if (j < letters.length) { els.push({ k: 't', l: letters[j], x, slot: j, ins: false }); x += SW + SG; }
  }
  return { els, end: x - SG };
};
const GapRow: React.FC<{ letters: string; ins?: string[]; x: number; y: number; start: number; lit?: number[]; marks?: boolean; touch?: number; o?: number }> = ({ letters, ins = [], x, y, start, lit = [], marks = true, touch, o = 1 }) => {
  const f = useCurrentFrame();
  const { els } = gapEls(letters, ins, x, marks);
  const oo = ease(f, start, 8) * o;
  return (
    <>
      <div style={{ opacity: oo }}>
        {els.map((e, i) => {
          if (e.k === 'm') {
            const on = lit.includes(e.slot);
            return <div key={i} style={{ position: 'absolute', left: e.x, top: y + 8, width: MW, height: SH - 16, boxSizing: 'border-box', borderRadius: 8, border: `4px dashed ${on ? AMBER : '#c9ceda'}`, background: on ? `${AMBER}33` : 'transparent' }} />;
          }
          if (e.k === 'g') return <Glued key={i} x={e.x} y={y} n={e.l} k={K} />;
          return <Tile key={i} x={e.x} y={y} n={e.l} k={K} plain={e.l === 'D'} glow={e.ins ? 0.6 : 0} />;
        })}
      </div>
      <Over>
        {touch !== undefined &&
          els.map((e, i) => {
            const u = els.slice(i + 1).find((q) => q.k !== 'm'); // an empty slot between two tiles is not a letter
            if (!u || e.k !== 't' || u.k !== 't' || e.l !== u.l) return null;
            return <Bracket key={i} x1={e.x + SW / 2} x2={u.x + SW / 2} y={y + SH + 10} start={touch} sw={5} />;
          })}
      </Over>
    </>
  );
};
const slotX = (letters: string, j: number, x0: number) => (gapEls(letters, [], x0).els.find((e) => e.k === 'm' && e.slot === j) as El).x;

// ---------- maths and labels ----------
type Part = [string | React.ReactNode, number];
/** Parts of one expression on a baseline, each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; o?: number }> = ({ x, y, parts, size = 60, color = C.ink, end = INF, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: (1 - ease(f, end - 7, 7)) * o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};
const boxed = (tex: string, color = GOOD, size = 60) => (
  <span style={{ display: 'inline-block', border: `6px solid ${color}`, borderRadius: 22, padding: '4px 22px', background: '#fff' }}>
    <Tex tex={tex} size={size} />
  </span>
);

type TermItem = { sign?: string; tex: string; s: number; box?: boolean };
const Terms: React.FC<{ x: number; y: number; size: number; items: TermItem[]; gap?: number }> = ({ x, y, size, items, gap = 26 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>
      {items.map((it, i) => {
        const fu = fadeUp(f, it.s);
        const sc = it.sign === '−' ? RED : it.sign === '+' ? GOOD : C.ink;
        return (
          <div key={i} style={{ ...fu, display: 'flex', alignItems: 'center', gap: size * 0.2 }}>
            {it.sign && <span style={{ fontSize: size, fontWeight: 900, color: sc }}>{it.sign}</span>}
            <div style={it.box ? { border: `6px solid ${GOOD}`, borderRadius: 22, padding: '4px 24px', background: '#fff' } : undefined}>
              <Tex tex={it.tex} size={size} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; children: React.ReactNode; o?: number; out?: number; pulse?: number }> = ({ x, y, w, h = 76, start, color = C.line, children, o = 1, out, pulse = 0 }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start, 10);
  const oo = (fu.opacity as number) * o * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: oo, transform: `${fu.transform} scale(${1 + 0.06 * pulse})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {children}
    </div>
  );
};
const L2: React.FC<{ a: string }> = ({ a }) => (
  <span style={{ display: 'inline-flex', gap: 2 }}>
    {a.split('').map((ch, i) => (ch === '+' ? <span key={i} style={{ color: C.ink }}>+</span> : <span key={i} style={{ color: COL[ch] }}>{ch}</span>))}
  </span>
);

/** Answer choices A-E. `ok` = [index, frame] gets a green outline and check. */
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; gap?: number; ok?: [number, number]; hot?: number[] }> = ({ x, y, start, w = 250, gap = 20, ok, hot }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, i) => {
        const good = ok && ok[0] === i && f >= ok[1];
        const p = good ? pop(f, ok![1]) : 0;
        const lit = hot ? ease(f, hot[i], 6) * (1 - ease(f, hot[i] + 26, 10)) : 0;
        return (
          <Chip key={v} x={x + i * (w + gap)} y={y} w={w} h={84} start={start(i)} color={good ? GOOD : lit > 0.5 ? C.violet : C.line} pulse={Math.max(lit, p - 0.6)}>
            <span style={{ color: GREY, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {v}
            {good && <span style={{ color: GOOD, fontSize: 50, marginLeft: -2 }}>✓</span>}
          </Chip>
        );
      })}
    </>
  );
};

const SignStrip: React.FC<{ x: number; y: number; pitch: number; start: (i: number) => number; labels: React.ReactNode[]; size?: number }> = ({ x, y, pitch, start, labels, size = 100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {labels.map((lab, i) => {
        const p = pop(f, start(i));
        const minus = i % 2 === 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: pitch - 20, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: f >= start(i) ? 1 : 0 }}>
            <div style={{ width: size, height: size, borderRadius: '50%', background: minus ? RED : GOOD, color: '#fff', fontSize: size * 0.8, fontWeight: 900, lineHeight: `${size * 0.9}px`, textAlign: 'center', transform: `scale(${p}) rotate(${(1 - p) * 90}deg)` }}>{minus ? '−' : '+'}</div>
            <div style={{ marginTop: 14, fontSize: 56, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{lab}</div>
          </div>
        );
      })}
    </>
  );
};

const note = (f: number, s: number): React.CSSProperties => ({ opacity: ease(f, s, 10) });

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const t1 = w(0, 'tiles');
  const t2 = w(0, 'most');
  const t3 = w(1, 'guess');
  const toks = f < t1 ? 'A A B B C C .D' : f < t2 ? 'A B A C B .D C' : 'A A B C .D B C';
  return (
    <Bg>
      <TileRow key={toks} toks={toks} x={100} y={250} touch={f >= t2 ? t2 + 4 : undefined} />
      <Over>
        {f >= t1 && f < t2 && <TickSvg cx={1110} cy={325} s={90} start={t1 + 4} />}
        {f >= t2 && <XSvg cx={1110} cy={325} s={90} start={t2 + 6} />}
      </Over>
      {f >= t1 && f < t2 && <Text x={1190} y={290} w={700} size={56} weight={900} color={GOOD} style={note(f, t1 + 4)}>twins apart</Text>}
      {f >= t2 && <Text x={1190} y={290} w={700} size={56} weight={900} color={RED} style={note(f, t2 + 6)}>twins touch</Text>}
      <Text x={100} y={580} w={1700} size={72} weight={900} color={C.violet} style={note(f, t3)}>Most rows? Or only a few?</Text>
    </Bg>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const Y = 440;
  const letterT = (() => {
    const ws = WS(scene, 1);
    const k = ws.findIndex(([x]) => x === 'letters');
    return [0, 1, 2, 3, 4, 5, 6].map((j) => scene.lines[1].from + ws[k + 1 + j][1]);
  })();
  const pulse = (i: number, ff: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (ff - letterT[i]) / 18)));
  const cs = [w(3, 'ninety'), w(3, 'two hundred twenty two'), w(4, 'two hundred forty six'), w(4, 'two hundred seventy'), w(5, 'four hundred fifty')];
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 38px', fontSize: 50, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <span>How many distinct arrangements of the letters A, A, B, B, C, C, D have </span>
        <Mark on={w(2, 'no two')}>no two identical letters next to each other</Mark>
        <span>?</span>
      </div>
      <TileRow toks="A A B B C C .D" x={100} y={Y} pulse={pulse} />
      <ChRow x={175} y={720} start={() => -20} hot={cs} />
    </Bg>
  );
};

const ASK = 'How many distinct arrangements have no two identical letters next to each other?';
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const Y = 290;
  const px = (i: number) => 100 + 130 * i;
  const tSwap = w(1, 'swapping');
  const sw = ease(f, tSwap, 22);
  const lift = Math.sin(Math.PI * sw) * 52;
  const ca = (i: number) => px(i) + 55;
  const tA = w(0, 'twins');
  const tRow = w(2, 'so');
  return (
    <Bg>
      {[2, 3, 4, 5, 6].map((i) => (
        <Tile key={i} x={px(i)} y={Y} n={'BBCCD'[i - 2]} plain={i === 6} />
      ))}
      <Tile x={px(0) + 130 * sw} y={Y - lift} n="A" />
      <Tile x={px(1) - 130 * sw} y={Y + lift} n="A" />
      <Over>
        {[0, 1, 2].map((j) => (
          <Arc key={j} x1={ca(2 * j)} x2={ca(2 * j + 1)} y={Y - 8} color={COL['ABC'[j]]} start={tA + 6 + 10 * j} />
        ))}
      </Over>
      <Text x={100} y={128} w={1780} size={50} weight={800}>How many rows have no two identical letters next to each other?</Text>
      <Text x={1200} y={215} w={400} size={56} weight={900} color={C.violet} style={note(f, tA)}>twins</Text>
      <Pill x={1200} y={300} color={RED} style={{ fontSize: 52, opacity: ease(f, w(0, 'never'), 8), transform: `scale(${pop(f, w(0, 'never'))})` }}>never touch</Pill>
      <Lab x={px(6) - 60} y={Y + 165} w={300} start={w(0, 'no twin')} color={GREY}>no twin</Lab>
      <div style={{ position: 'absolute', left: 1200, top: 430, fontSize: 56, fontWeight: 900, color: GOOD, background: C.card, borderRadius: 22, padding: '8px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, w(1, 'same'), 8), transform: `scale(${pop(f, w(1, 'same'))})` }}>= same row</div>
      <Lab x={1200} y={570} start={w(2, 'good')} w={600} color={GOOD} weight={900}>one good row</Lab>
      <TileRow toks="A B A C B .D C" x={100} y={525} start={tRow} stag={7} ticks={{ start: w(2, 'good') - 12, stag: 4 }} />
      <ChRow x={175} y={750} start={() => -20} />
    </Bg>
  );
};

const PauseQ: React.FC<{ scene: Scene; toks: string; text: React.ReactNode; chips?: boolean }> = ({ scene, toks, text, chips }) => (
  <Bg>
    <Text x={100} y={130} w={1500} size={56}>{text}</Text>
    <TileRow toks={toks} x={100} y={330} />
    {chips && <ChRow x={100} y={620} w={230} gap={12} start={() => -20} />}
    <Countdown scene={scene} seconds={5} x={1580} y={580} tick={TICK} />
  </Bg>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} toks="A A B B C C .D" chips text={ASK} />;

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const Y = 270;
  const ps = place(parse('A A B B C C .D'), 100);
  const subs = f >= w(1, 'different');
  const tSw = w(2, 'swap');
  return (
    <Bg>
      <Pill x={100} y={150} color={C.violet} style={{ fontSize: 48, opacity: ease(f, w(0, 'count'), 10) }}>All rows − bad rows</Pill>
      <TileRow toks={subs ? 'A1 A2 B1 B2 C1 C2 .D' : 'A A B B C C .D'} x={100} y={Y} start={w(0, 'strategy')} stag={4} />
      <Eq x={1130} y={290} parts={[[R`7!`, w(1, 'seven factorial')], [R`= 5040`, w(1, 'five thousand forty')]]} />
      <Over>
        {[0, 1, 2].map((j) => {
          const a = ps[2 * j].x + 55;
          const b = ps[2 * j + 1].x + 55;
          const o = ease(f, tSw + 8 * j, 8);
          return (
            <g key={j} opacity={o}>
              <path d={`M ${a} ${Y + 175} Q ${(a + b) / 2} ${Y + 215} ${b} ${Y + 175}`} stroke={COL['ABC'[j]]} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d={`M ${a + 12} ${Y + 160} L ${a} ${Y + 177} L ${a + 18} ${Y + 183} M ${b - 12} ${Y + 160} L ${b} ${Y + 177} L ${b - 18} ${Y + 183}`} stroke={COL['ABC'[j]]} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <text x={(a + b) / 2} y={Y + 262} textAnchor="middle" fontSize={52} fontWeight={900} fill={COL['ABC'[j]]}>÷2</text>
            </g>
          );
        })}
      </Over>
      <Eq x={1130} y={410} parts={[[R`\div 2`, w(2, 'two')], [R`\div 2`, w(2, 'three')], [R`\div 2`, w(2, 'times')], [R`= \div 8`, w(3, 'eight')]]} />
      <Eq x={1130} y={540} parts={[[R`\dfrac{5040}{8}`, w(3, 'five thousand forty')], [boxed('= 630', GREY), w(3, 'six hundred thirty')]]} />
      <Lab x={1130} y={725} w={600} start={w(3, 'rows')}>all rows</Lab>
    </Bg>
  );
};

const SolGlue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const Y = 250;
  const tG = w(0, 'glue');
  const glued = f >= tG;
  const ps = place(parse('[A] B B C C .D'), 100);
  const pc = (a: number) => (ps[a].x + ps[a + 1].x + ps[a + 1].w) / 2;
  const vS = w(4, 'one hundred eighty');
  return (
    <Bg>
      <TileRow key={glued ? 'g' : 'o'} toks={glued ? '[A] B B C C .D' : 'A A B B C C .D'} x={100} y={Y} glueAt={glued ? tG : undefined} />
      <Over>{!glued && <Bracket x1={155} x2={285} y={Y + 162} start={w(0, 'touch')} />}</Over>
      <Lab x={100} y={425} w={500} start={w(1, 'six tiles')}>6 tiles</Lab>
      <Over>
        {[1, 3].map((a, j) => (
          <TickSvg key={a} cx={pc(a)} cy={Y - 36} s={48} start={w(2, 'each loose pair') + 10 * j} />
        ))}
      </Over>
      <Eq x={1130} y={230} parts={[[R`6!`, w(2, 'six factorial')], [R`= 720`, w(2, 'seven hundred twenty')]]} />
      <Eq x={1130} y={350} parts={[[R`\div 2`, w(2, 'two')], [R`\div 2`, w(2, 'pair')], [R`= \div 4`, w(2, 'four')]]} />
      <Eq x={1130} y={470} parts={[[R`\dfrac{720}{4}`, w(3, "that's")], [R`= 180`, w(3, 'one hundred eighty')]]} />
      <Lab x={1130} y={660} w={650} start={w(3, 'a twins')} color={RED} weight={900}>A twins touch</Lab>
      <Chip x={100} y={510} w={480} start={w(3, 'one hundred eighty')} color={COL.A}><L2 a="AA" /> touch: 180</Chip>
      <Chip x={100} y={600} w={480} start={w(4, 'b pair')} color={COL.B}><L2 a="BB" /> touch: <span style={{ opacity: ease(f, vS, 6) }}>180</span></Chip>
      <Chip x={100} y={690} w={480} start={w(4, 'c pair')} color={COL.C}><L2 a="CC" /> touch: <span style={{ opacity: ease(f, vS, 6) }}>180</span></Chip>
    </Bg>
  );
};

const SolFix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const Y = 250;
  const t1 = w(1, 'a row');
  const t2 = w(2, 'glue two pairs');
  const t4 = w(4, 'a row');
  const t5 = w(5, 'glue all three');
  const row = f < t1 ? '[A] B B C C .D' : f < t2 ? 'A A B B C .D C' : f < t4 ? '[A] [B] C C .D' : f < t5 ? 'A A B B .D C C' : '[A] [B] [C] .D';
  const flash = (t: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 22))));
  const tA = w(1, 'a pair');
  const tB = w(1, 'b pair');
  const tC3 = w(3, 'three ways');
  const picks = ['AA+BB', 'AA+CC', 'BB+CC'];
  const L3end = w(4, 'a');
  return (
    <Bg>
      <Eq x={1130} y={170} parts={[[R`630 - 3 \times 180`, w(0, 'six hundred thirty')], [R`= 90`, w(0, 'ninety')]]} size={56} end={w(2, 'so')} />
      <Win from={0} to={w(2, 'so')}>
        <Chip x={100} y={560} w={340} start={0} color={COL.A} pulse={flash(tA)}><L2 a="AA" /> 180</Chip>
        <Chip x={480} y={560} w={340} start={0} color={COL.B} pulse={flash(tB)}><L2 a="BB" /> 180</Chip>
        <Chip x={860} y={560} w={340} start={0} color={COL.C}><L2 a="CC" /> 180</Chip>
      </Win>
      <Win from={0} to={w(1, "here's")}>
        <Pill x={1130} y={290} color={AMBER} style={{ fontSize: 48, opacity: ease(f, w(0, 'not done'), 8), transform: `scale(${pop(f, w(0, 'not done'))})` }}>not done!</Pill>
      </Win>
      <TileRow key={row} toks={row} x={100} y={Y} touch={row === 'A A B B C .D C' ? t1 + 4 : row === 'A A B B .D C C' ? t4 + 4 : undefined} glueAt={row === '[A] [B] C C .D' ? t2 : row === '[A] [B] [C] .D' ? t5 : undefined} />
      <Over>
        {f >= t1 && f < w(2, 'so') && (
          <g opacity={ease(f, t1 + 10, 8) * (1 - ease(f, w(2, 'so') - 6, 6))}>
            <path d="M 220 450 L 265 552" stroke={RED} strokeWidth={5} strokeDasharray="10 8" />
            <path d="M 480 450 L 640 552" stroke={RED} strokeWidth={5} strokeDasharray="10 8" />
          </g>
        )}
      </Over>
      {f >= t1 + 14 && f < w(2, 'so') && (
        <>
          <div style={{ position: 'absolute', left: 410, top: 525, width: 62, height: 62, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: '58px', transform: `scale(${pop(f, t1 + 14)})` }}>−</div>
          <div style={{ position: 'absolute', left: 790, top: 525, width: 62, height: 62, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: '58px', transform: `scale(${pop(f, t1 + 24)})` }}>−</div>
        </>
      )}
      <Lab x={1130} y={400} w={700} start={w(1, 'taken away')} end={w(2, 'so')} color={RED} weight={900}>taken away twice</Lab>
      <Lab x={100} y={425} w={800} start={w(2, 'five tiles')} end={w(3, 'five factorial')}>5 tiles, 1 loose pair</Lab>
      {picks.map((p, i) => (
        <Chip key={p} x={100 + i * 330} y={520} w={310} start={tC3 + 6 * i} out={w(4, 'a')}><L2 a={p} /></Chip>
      ))}
      <Eq x={1130} y={250} parts={[[R`\dfrac{5!}{2}`, w(3, 'five factorial')], [R`= 60`, w(3, 'sixty')]]} size={56} end={L3end} />
      <Eq x={1130} y={430} parts={[[R`3 \times 60`, w(3, 'three ways')], [R`= 180`, w(3, 'one hundred eighty')]]} size={56} end={L3end} />
      <div style={{ position: 'absolute', left: 1130, top: 235, display: 'flex', gap: 40 }}>
        {[{ t: '−3', c: RED, s: w(4, 'taken away three', 2), l: 'away' }, { t: '+3', c: GOOD, s: w(4, 'added back three', 2), l: 'back' }, { t: '−1', c: RED, s: w(5, 'take it away'), l: 'again' }].map((u) => (
          <div key={u.t} style={{ opacity: f >= u.s ? 1 : 0, transform: `scale(${pop(f, u.s)})`, textAlign: 'center' }}>
            <div style={{ fontSize: 96, fontWeight: 900, color: u.c, lineHeight: 1 }}>{u.t}</div>
            <div style={{ fontSize: 48, fontWeight: 800, color: GREY, marginTop: 4 }}>{u.l}</div>
          </div>
        ))}
      </div>
      <Eq x={1130} y={470} parts={[[R`4!`, w(5, 'four factorial')], [R`= 24`, w(5, 'twenty four')]]} size={56} />
      <SignStrip x={100} y={648} size={90} pitch={560} start={(i) => [w(0, 'minus'), w(3, 'add'), w(5, 'four factorial')][i]} labels={[<Tex key="a" tex={R`3 \times 180`} size={56} />, <Tex key="b" tex={R`3 \times 60`} size={56} />, <Tex key="c" tex="4!" size={56} />]} />
    </Bg>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const { w, e } = mk(scene);
  const tOk = w(1, 'two hundred forty six');
  return (
    <Bg>
      <Terms
        x={200}
        y={170}
        size={96}
        items={[
          { tex: '630', s: w(0, 'six hundred thirty') },
          { sign: '−', tex: '540', s: w(0, 'five hundred forty') },
          { sign: '+', tex: '180', s: w(0, 'one hundred eighty') },
          { sign: '−', tex: '24', s: w(0, 'twenty four') },
          { sign: '=', tex: '246', s: tOk, box: true },
        ]}
      />
      <Eq x={456} y={320} parts={[[R`3 \times 180`, w(0, 'five hundred forty')]]} size={56} color={GREY} />
      <Eq x={752} y={320} parts={[[R`3 \times 60`, w(0, 'one hundred eighty')]]} size={56} color={GREY} />
      <Eq x={1066} y={320} parts={[[R`4!`, w(0, 'twenty four')]]} size={56} color={GREY} />
      <ChRow x={175} y={450} start={() => 0} ok={[2, tOk + 6]} />
      <Win from={w(1, 'fewer')}>
        <Eq x={400} y={640} parts={[[R`246 < 315`, w(1, 'fewer')]]} size={72} />
        <Text x={900} y={655} w={900} size={52} weight={800} color={GREY}>315 is half of 630</Text>
      </Win>
      <Confetti x={960} y={330} start={e(1)} seed={7} />
      <Chime at={e(1)} />
    </Bg>
  );
};

const SolSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const tD = w(1, 'just one');
  const dropped = f >= tD;
  const row1 = f < w(1, 'the') ? 'A A B B C C' : dropped ? 'A .D A B C B C' : 'A A B C B C';
  const tRow2 = w(1, 'six tiles');
  return (
    <Bg>
      <TileRow key={row1} toks={row1} x={100} y={250} start={f < w(1, 'the') ? w(0, 'lay out') : undefined} stag={6} touch={f >= w(1, 'the') && !dropped ? w(1, 'the') + 4 : undefined} ticks={dropped ? { start: tD + 6, stag: 4 } : undefined} pulse={(i, ff) => (dropped && i === 1 ? Math.max(0, Math.sin(Math.PI * Math.min(1, (ff - tD) / 20))) : 0)} />
      {!dropped && <Tile x={1200} y={250} n="D" plain o={ease(f, w(0, 'drop in'), 8)} />}
      {!dropped && <Lab x={1080} y={425} w={700} start={w(0, 'last')}>D drops in last</Lab>}
      <Lab x={100} y={466} w={900} start={tD + 4} color={GOOD}>the D splits the pair</Lab>
      <Win from={tRow2}>
        <TileRow toks="A A B B C C" x={100} y={570} touch={tRow2 + 4} />
        <Lab x={100} y={764} w={1200} start={w(1, 'one touch')} color={RED} weight={900}>one D, too many touches</Lab>
      </Win>
    </Bg>
  );
};

const Header: React.FC<{ children: string; start?: number }> = ({ children, start = 0 }) => {
  const f = useCurrentFrame();
  return <Text x={100} y={130} w={900} size={56} weight={900} color={C.violet} style={note(f, start)}>{children}</Text>;
};

const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const tB1 = w(1, 'b c b c');
  const tB2 = w(2, 'b c c b');
  const tB3 = w(3, 'b b c c');
  const s0 = w(1, 'any');
  const s1 = w(1, 'ten');
  const slot = Math.max(0, Math.min(4, Math.floor(((f - s0) / (s1 - s0)) * 5)));
  const g = (j: number) => Array.from({ length: 5 }, (_, i) => (i === j ? '+A' : ''));
  const gIn = f >= w(1, 'glued tile');
  const X0 = 100;
  return (
    <Bg>
      <Header>exactly one touch</Header>
      <Win from={0} to={tB1}>
        <TileRow toks="[A] B B C C" x={100} y={290} k={K} gap={20} start={w(0, 'start')} stag={4} />
        <Lab x={100} y={440} w={1200} start={w(0, 'glued')}>the A pair glued into one wide tile</Lab>
      </Win>
      <Win from={tB1} to={tB2}>
        <GapRow letters="BCBC" ins={gIn ? g(slot) : []} x={X0} y={270} start={tB1} lit={[]} />
        <GapRow letters="CBCB" ins={gIn ? g(slot) : []} x={X0} y={440} start={w(1, 'c b c b')} />
        <Lab x={100} y={620} w={800} start={w(1, 'fine')} color={GOOD}>no other touch</Lab>
      </Win>
      <Win from={tB2} to={tB3}>
        <GapRow letters="BCCB" ins={g(2)} x={X0} y={270} start={tB2} />
        <GapRow letters="CBBC" ins={g(2)} x={X0} y={440} start={tB2 + 6} />
        <Lab x={100} y={620} w={800} start={w(2, 'middle')} color={GOOD}>only the middle gap</Lab>
      </Win>
      <Win from={tB3} to={w(4, 'any')}>
        <GapRow letters="BBCC" marks={false} x={X0} y={270} start={tB3} touch={w(3, 'two touches')} />
        <GapRow letters="CCBB" marks={false} x={X0} y={440} start={tB3 + 6} touch={w(3, 'two touches')} />
        <Over>
          <XSvg cx={700} cy={320} s={80} start={w(3, 'too many')} />
          <XSvg cx={700} cy={490} s={80} start={w(3, 'too many') + 8} />
        </Over>
        <Lab x={100} y={640} w={900} start={w(3, 'two touches')} color={RED} weight={900}>two touches: too many</Lab>
      </Win>
      <Eq x={1100} y={250} parts={[[R`5 + 5`, w(1, 'five')], [R`= 10`, w(1, 'ten')]]} />
      <Eq x={1100} y={380} parts={[[R`10 + 2`, w(2, 'two more')], [R`= 12`, w(4, 'twelve')]]} />
      <Eq x={1100} y={510} parts={[[R`3 \times 12`, w(4, 'three')], [R`= 36`, w(4, 'thirty six')]]} />
      <Win from={w(4, 'any')}>
        {['A', 'B', 'C'].map((c, i) => (
          <Chip key={c} x={100} y={270 + i * 100} w={420} start={w(4, 'any') + 8 * i} color={COL[c]}><L2 a={c + c} /> glued</Chip>
        ))}
      </Win>
    </Bg>
  );
};

const SolNone: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const t1 = w(1, 'b c b c');
  const t2 = w(2, 'b c c b');
  const t3 = w(3, 'b b c c');
  const X0 = 100;
  return (
    <Bg>
      <Header>no touch</Header>
      <Win from={0} to={w(0, 'two a')}>
        <GapRow letters="BCBC" x={X0} y={290} start={0} />
      </Win>
      <Win from={0} to={t1}>
        <GapRow letters="BCBC" ins={['', '', 'AA', '', '']} x={X0} y={290} start={w(0, 'two a')} touch={w(0, 'two a') + 20} />
        <GapRow letters="BCBC" ins={['', 'A', '', 'A', '']} x={X0} y={520} start={w(0, 'different')} />
        <Lab x={100} y={420} w={900} start={w(0, 'two a') + 20} color={RED} weight={900}>same gap: they touch</Lab>
        <Lab x={100} y={650} w={900} start={w(0, 'different') + 10} color={GOOD} weight={900}>different gaps: fine</Lab>
      </Win>
      <Win from={t1} to={t2}>
        <GapRow letters="BCBC" ins={['A', '', '', 'A', '']} x={X0} y={290} start={t1} />
        <GapRow letters="CBCB" ins={['', 'A', '', '', 'A']} x={X0} y={460} start={w(1, 'c b c b')} />
      </Win>
      <Win from={t2} to={t3}>
        <GapRow letters="BCCB" ins={['A', '', 'A', '', '']} x={X0} y={290} start={t2} lit={[0, 1, 3, 4]} />
        <GapRow letters="CBBC" ins={['', '', 'A', '', 'A']} x={X0} y={460} start={w(2, 'c b b c')} lit={[0, 1, 3, 4]} />
      </Win>
      <Win from={t3}>
        <GapRow letters="BBCC" ins={['', 'A', '', 'A', '']} x={X0} y={290} start={t3} />
        <GapRow letters="CCBB" ins={['', 'A', '', 'A', '']} x={X0} y={460} start={w(3, 'c c b b')} />
      </Win>
      <Eq x={1000} y={250} parts={[[R`\dbinom{5}{2} = \dfrac{5 \times 4}{2}`, w(1, 'pick')], [R`= 10`, w(1, 'ten')]]} size={56} />
      <Eq x={1000} y={440} parts={[[R`2 \times 10`, w(1, 'each')], [R`= 20`, w(1, 'twenty')]]} size={56} />
      <Eq x={1000} y={560} parts={[[R`2 \times 4`, w(2, 'four')], [R`= 8`, w(2, 'eight')]]} size={56} />
      <Eq x={1000} y={680} parts={[[R`20 + 8 + 2`, w(3, 'two rows')], [boxed('= 30'), w(3, 'thirty')]]} size={56} />
    </Bg>
  );
};

const SolDrop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, e } = mk(scene);
  const X0 = 100;
  const r1 = 'ABCABC';
  const r2 = 'BCAACB';
  const s0 = w(0, 'any');
  const s1 = w(0, 'works');
  const j1 = Math.max(0, Math.min(6, Math.floor(((f - s0) / (s1 - s0)) * 7)));
  const tG = w(1, 'must split');
  const tEnd = w(3, 'when');
  return (
    <Bg>
      <Win from={0} to={tEnd}>
        <GapRow letters={r1} x={X0} y={330} start={w(0, 'now')} lit={f >= s0 ? [j1] : []} />
        <Tile x={slotX(r1, f >= s0 ? j1 : 3, X0) + MW / 2 - SW / 2} y={200} n="D" plain k={K} o={ease(f, w(0, 'drop in'), 8)} />
        <Lab x={1000} y={250} w={700} start={w(0, 'no touch')} color={GOOD} weight={900}>no touch</Lab>
        <Eq x={1000} y={320} parts={[[R`30 \times 7`, w(0, 'thirty')], [R`= 210`, w(0, 'two hundred ten')]]} />
        <GapRow letters={r2} x={X0} y={580} start={w(1, 'one touch')} lit={[3]} touch={w(1, 'one touch') + 4} />
        <Tile x={slotX(r2, 3, X0) + MW / 2 - SW / 2} y={450} n="D" plain k={K} o={ease(f, tG, 8)} />
        <Lab x={1000} y={480} w={700} start={w(1, 'one touch')} color={RED} weight={900}>one touch</Lab>
        <Eq x={1000} y={550} parts={[[R`36 \times 1`, w(1, 'just one way')], [R`= 36`, w(1, 'thirty six')]]} />
      </Win>
      <Eq x={1000} y={730} parts={[[R`210 + 36`, w(2, 'two hundred ten')], [boxed('= 246'), w(2, 'two hundred forty six')]]} end={tEnd} />
      <Win from={tEnd}>
        <div style={{ position: 'absolute', left: 160, top: 400, width: 1600, textAlign: 'center', background: C.violet, color: '#fff', borderRadius: 40, padding: '24px 40px', fontSize: 56, fontWeight: 900, boxSizing: 'border-box' }}>pick it when: the last tile drops into a smaller row</div>
      </Win>
      <Confetti x={1640} y={480} start={e(2)} seed={11} />
      <Chime at={e(2)} />
    </Bg>
  );
};

const NODES = [
  { v: 630, term: '', col: GREY, k: 'six hundred thirty' },
  { v: 90, term: '−540', col: RED, k: 'ninety' },
  { v: 270, term: '+180', col: GOOD, k: 'two hundred seventy' },
  { v: 246, term: '−24', col: RED, k: 'two hundred forty six' },
];
const nx = (i: number) => 100 + 440 * i;
const ny = (v: number) => 170 + (1 - v / 630) * 210;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const st = NODES.map((n) => w(0, n.k));
  const card = (x: number, y: number, title: string, sub: string, s: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 22, padding: '10px 24px', textAlign: 'center', opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 10)) * 24}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{title}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: GREY, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{sub}</div>
    </div>
  );
  const last = NODES.length - 1;
  const pulse = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - st[last]) / 24))));
  return (
    <Bg>
      <Over>
        {NODES.slice(0, -1).map((n, i) => {
          const m = NODES[i + 1];
          const x1 = nx(i) + 200;
          const x2 = nx(i + 1);
          const y1 = ny(n.v) + 42;
          const y2 = ny(m.v) + 42;
          return (
            <g key={i} opacity={ease(f, st[i + 1] - 8, 8)}>
              <path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={m.col} strokeWidth={6} strokeLinecap="round" />
              <path d={`M ${x2 - 22} ${y2 - 14} L ${x2} ${y2} L ${x2 - 22} ${y2 + 14}`} stroke={m.col} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <text x={(x1 + x2) / 2} y={Math.min(y1, y2) - 20} textAnchor="middle" fontSize={52} fontWeight={900} fill={m.col}>{m.term}</text>
            </g>
          );
        })}
        {f >= w(1, 'choice a') && <path d={`M ${nx(1) + 100} ${ny(90) + 90} L ${nx(1) + 100} 480`} stroke={RED} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, w(1, 'choice a'), 8)} />}
        {f >= w(2, 'choice d') && <path d={`M ${nx(2) + 100} ${ny(270) + 90} L ${nx(2) + 100} 480`} stroke={RED} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, w(2, 'choice d'), 8)} />}
      </Over>
      {NODES.map((n, i) => {
        const isLast = i === last;
        return (
          <div key={i} style={{ position: 'absolute', left: nx(i), top: ny(n.v), width: 200, height: 84, boxSizing: 'border-box', borderRadius: 22, background: isLast && pulse > 0 ? '#e8f9ee' : '#fff', border: `5px solid ${isLast ? GOOD : n.col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: isLast ? GOOD : C.ink, opacity: ease(f, st[i], 8), transform: `scale(${isLast ? 1 + 0.12 * pulse : 1})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{n.v}</div>
        );
      })}
      {card(100, 480, 'A · 90', 'never adds the overlaps back', w(1, 'choice a'))}
      {card(1000, 480, 'D · 270', 'forgets to take away 24', w(2, 'choice d'))}
      {card(100, 650, 'B · 222', '270 − 24 − 24: the 24 twice', w(3, 'choice b'))}
      {card(1000, 650, 'E · 450', '630 − 180: BB and CC forgotten', w(4, 'choice e'))}
    </Bg>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  return (
    <Bg>
      <TileRow toks=".B A L L A .D" x={100} y={260} start={w(0, 'your turn')} stag={9} />
      <Lab x={100 - 20} y={425} w={240} start={w(0, 'b a l l a d')}>single</Lab>
      <Lab x={100 + 130 * 5 - 20} y={425} w={240} start={w(0, 'b a l l a d')}>single</Lab>
      <Text x={100} y={560} w={1500} size={60} weight={800} style={note(f, w(1, 'how many'))}>{ASK}</Text>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => <PauseQ scene={scene} toks=".B A L L A .D" text={ASK} />;

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, e } = mk(scene);
  const t2 = w(1, 'glue just');
  const t3 = w(1, 'glue both');
  const rows: [number, number, string, string][] = [
    [130, w(0, 'all rows'), 'all rows', '.B A L L A .D'],
    [300, t2, 'glue 1 pair', '.B [A] L L .D'],
    [470, t3, 'glue 2 pairs', '.B [A] [L] .D'],
  ];
  const tx = (i: number) => 1290 + i * 82 + 37;
  return (
    <Bg>
      {rows.map(([y, s, l, toks]) => (
        <div key={l}>
          <Text x={100} y={y + 42} w={340} size={48} color={GREY} style={{ opacity: ease(f, s, 10) }}>{l}</Text>
          <TileRow toks={toks} x={1290} y={y + 28} k={0.67} gap={12} start={s} stag={2} />
        </div>
      ))}
      <Eq x={450} y={130} parts={[[R`\dfrac{6!}{4}`, w(0, 'six factorial')], [R`= 180`, w(0, 'one hundred eighty')]]} size={56} />
      <Eq x={450} y={300} parts={[[R`\dfrac{5!}{2}`, w(1, 'five factorial')], [R`= 60`, w(1, 'sixty')]]} size={56} />
      <Eq x={860} y={338} parts={[[R`2 \times 60`, w(1, 'each of two pairs')], [R`= 120`, w(2, 'one hundred twenty')]]} size={56} />
      <Eq x={450} y={508} parts={[[R`4!`, w(1, 'four factorial')], [R`= 24`, w(1, 'twenty four')]]} size={56} />
      <Over>
        {[[1, 4, 'A'], [2, 3, 'L']].map(([a, b, c]) => (
          <Arc key={c as string} x1={tx(a as number)} x2={tx(b as number)} y={154} color={COL[c as string]} start={w(0, 'twins')} rise={c === 'A' ? 26 : 14} />
        ))}
      </Over>
      <Terms
        x={170}
        y={670}
        size={80}
        gap={26}
        items={[
          { tex: '180', s: w(2, 'one hundred eighty') },
          { sign: '−', tex: '120', s: w(2, 'one hundred twenty') },
          { sign: '+', tex: '24', s: w(2, 'twenty four') },
          { sign: '=', tex: '84', s: w(2, 'eighty four'), box: true },
        ]}
      />
      <Confetti x={1150} y={720} start={e(2)} seed={5} />
      <Chime at={e(2)} />
    </Bg>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const t0 = w(0, 'glue');
  return (
    <Bg>
      <Glued x={230} y={230} n="A" k={1.3} o={ease(f, t0, 10)} scale={0.85 + 0.15 * pop(f, t0)} />
      <Text x={760} y={260} w={1000} size={64} weight={900} style={{ opacity: ease(f, t0 + 10, 10) }}>glue the twins that touch</Text>
      <SignStrip x={160} y={520} pitch={560} start={(i) => [w(1, 'take away'), w(1, 'add back'), w(1, 'take away', 0, 1)][i]} labels={[<Tex key="a" tex="540" size={56} />, <Tex key="b" tex="180" size={56} />, <Tex key="c" tex="24" size={56} />]} />
      <SignOff start={w(2, 'see you')} text="See you at the next one!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': SolTotal,
  'sol1-glue': SolGlue,
  'sol1-fix': SolFix,
  'sol1-sum': SolSum,
  'sol2-setup': SolSetup,
  'sol2-one': SolOne,
  'sol2-none': SolNone,
  'sol2-drop': SolDrop,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: only the Cs touch ----------
export const Thumb: React.FC = () => {
  const seq = ['A', 'B', 'A', 'C', 'C', 'D', 'B'];
  const x0 = 436;
  const pitch = 102;
  const w = 92;
  const h = 130;
  const y = 250;
  const cx = (i: number) => x0 + pitch * i + w / 2;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Split</span>, <span key="b">the</span>, <span key="c" style={{ color: RED }}>Twins!</span>]}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 720 }}>
        <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', left: 0, top: 0 }}>
          {seq.map((n, i) => (
            <g key={i}>
              <rect x={x0 + pitch * i} y={y} width={w} height={h} rx={16} fill="#fff" stroke={n === 'D' ? '#b8bfcc' : COL[n]} strokeWidth={6} />
              <text x={cx(i)} y={y + h / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill="#333">{n}</text>
            </g>
          ))}
          <path d={`M ${cx(3)} ${y + h + 14} V ${y + h + 36} H ${cx(4)} V ${y + h + 14}`} stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <g stroke={RED} strokeWidth={18} strokeLinecap="round">
            <path d={`M ${(cx(3) + cx(4)) / 2 - 36} ${y + h + 80} L ${(cx(3) + cx(4)) / 2 + 36} ${y + h + 152}`} />
            <path d={`M ${(cx(3) + cx(4)) / 2 + 36} ${y + h + 80} L ${(cx(3) + cx(4)) / 2 - 36} ${y + h + 152}`} />
          </g>
        </svg>
      </div>
    </ThumbFrame>
  );
};
