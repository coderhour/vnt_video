import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-mia-sums-to-72';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase isn't spoken. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

// ---------- building blocks ----------
const W = (t: string) => <span>{t}</span>;

/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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

/** A chip with a value that can be struck out (divisors 1, 3, 9). */
const Div: React.FC<{ x: number; y: number; start: number; v: string; badAt?: number; end?: number }> = ({ x, y, start, v, badAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bad = f >= badAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: 110, boxSizing: 'border-box', textAlign: 'center', background: bad ? 'rgba(239,67,67,0.14)' : '#fff', color: bad ? RED : INK, border: `4px solid ${bad ? RED : '#c3c9d4'}`, borderRadius: 999, padding: '4px 28px', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.1, pop(f, start))})`, textDecoration: bad ? 'line-through' : undefined }}>{v}</div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Red cross over a box. */
const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x} ${y} L ${x + w * p} ${y + h * p}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${x + w} ${y} L ${x + w - w * p} ${y + h * p}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

// ---------- number tiles ----------
type Kind = 'n' | 'v' | 'g' | 'r';
type Tl = {
  vs?: [string, number][];      // label changes: latest with frame <= f shows
  a: number;                    // tile appears
  ks?: [Kind, number][];        // fill kind changes
  ring?: number; ringColor?: string; ringEnd?: number;
  pulse?: number;
  end?: number;
  tag?: [string, number, string?];
  faint?: boolean;
};
const FILL: Record<Kind, [string, string, string]> = { n: ['#fff', INK, '#c3c9d4'], v: [VIO, '#fff', VIO], g: [OK, '#fff', OK], r: ['rgba(239,67,67,0.14)', RED, RED] };
const Tiles: React.FC<{ x: number; y: number; tiles: Tl[]; w?: number; h?: number; gap?: number; size?: number; plus?: boolean }> = ({
  x, y, tiles, w = 110, h = 110, gap = 14, size = 60, plus = false,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {tiles.map((t, i) => {
        const p = ease(f, t.a, 10);
        const gone = t.end === undefined ? 1 : 1 - ease(f, t.end, 8);
        if (p < 0.01 || gone < 0.01) return null;
        const px = x + i * (w + gap);
        let kind: Kind = 'n';
        for (const [k, s] of t.ks ?? []) if (f >= s) kind = k;
        const [bg, fg, bd] = FILL[kind];
        let label = '';
        for (const [l, s] of t.vs ?? []) if (f >= s) label = l;
        const rg = t.ring !== undefined && f >= t.ring && (t.ringEnd === undefined || f < t.ringEnd);
        const pv = t.pulse !== undefined && f >= t.pulse && f < t.pulse + 26 ? Math.sin((Math.PI * (f - t.pulse)) / 26) : 0;
        return (
          <div key={i} style={{ opacity: p * gone * (t.faint ? 0.5 : 1) }}>
            <div style={{ position: 'absolute', left: px, top: y + (1 - p) * 16, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: bg, color: fg, border: `${rg ? 8 : 4}px solid ${rg ? t.ringColor ?? AMB : bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${1 + 0.16 * pv})`, boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{label}</div>
            {t.tag && f >= t.tag[1] && (
              <div style={{ position: 'absolute', left: px - 40, width: w + 80, top: y + h + 10, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: t.tag[2] ?? VIO, opacity: ease(f, t.tag[1], 8) }}>{t.tag[0]}</div>
            )}
            {plus && i < tiles.length - 1 && <div style={{ position: 'absolute', left: px + w, width: gap, top: y + h / 2 - 34, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted }}>+</div>}
          </div>
        );
      })}
    </>
  );
};
const tx = (x: number, i: number, w = 110, gap = 14) => x + i * (w + gap);

/** Arcs over a tile row pairing tile i with tile n-1-i (nested). */
const Arcs: React.FC<{ x: number; y: number; n: number; w?: number; gap?: number; arcs: { i: number; a: number; la?: number; label?: string; color?: string }[] }> = ({ x, y, n, w = 110, gap = 14, arcs }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {arcs.map((ar) => {
        const j = n - 1 - ar.i;
        const xi = tx(x, ar.i, w, gap) + w / 2;
        const xj = tx(x, j, w, gap) + w / 2;
        const lvl = ar.i;
        const ry = 70 + 90 * (Math.floor(n / 2) - 1 - lvl);
        const rx = (xj - xi) / 2;
        const p = ease(f, ar.a, 16);
        const col = ar.color ?? VIO;
        return (
          <g key={ar.i} opacity={p}>
            <path d={`M ${xi} ${y - 8} A ${rx} ${ry} 0 0 1 ${xj} ${y - 8}`} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            {ar.label && (
              <g opacity={ease(f, ar.la ?? ar.a + 8, 8)}>
                <text x={(xi + xj) / 2} y={y - 22 - ry} textAnchor="middle" fontSize={52} fontWeight={900} fill={col}>{ar.label}</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/** Bracket over tiles from..to with a label. */
const Brace: React.FC<{ x: number; y: number; from: number; to: number; w?: number; gap?: number; label: string; start: number; end?: number; color?: string }> = ({ x, y, from, to, w = 110, gap = 14, label, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  const x1 = tx(x, from, w, gap);
  const x2 = tx(x, to, w, gap) + w;
  const p = ease(f, start, 14) * (1 - ease(f, end - 7, 7));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={p}>
        <path d={`M ${x1} ${y - 4} V ${y - 22} H ${x2} V ${y - 4}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <text x={(x1 + x2) / 2} y={y - 40} textAnchor="middle" fontSize={56} fontWeight={900} fill={color}>{label}</text>
      </g>
    </svg>
  );
};

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; total?: string; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 150, w, sz, total = '72', m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Mia writes {mk(m1, total)} as a sum of {mk(m2, 'two or more')} {mk(m3, 'consecutive positive integers')} in {mk(m4, 'every possible way')}. What is the {mk(m5, 'largest number')} she uses?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['12', '24', '25', '36', '37'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tBuilt = wf(scene, 0, 'built');
  const tBig = wf(scene, 0, 'big');
  const X0 = 820, ST = 180;
  return (
    <>
      <Label x={510} y={285} start={0} size={200} weight={900} color={GRN}>72</Label>
      <Label x={740} y={333} start={tBuilt - 4} size={120} weight={900} color={C.muted}>=</Label>
      <Tiles x={X0} y={350} w={110} gap={ST - 110} plus tiles={[0, 1, 2, 3].map((i): Tl => ({ a: tBuilt + i * 5, vs: i === 3 ? [['?', tBig]] : undefined, ring: i === 3 ? tBig : undefined }))} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['twelve', 'twenty four', 'twenty five', 'thirty six', 'thirty seven'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard y={170} w={1800} sz={50} m1={wf(scene, 1, 'seventy')} m2={wf(scene, 2, 'two or more')} m3={wf(scene, 1, 'consecutive')} m4={wf(scene, 2, 'every possible way')} m5={wf(scene, 3, 'largest')} />
      <ChoiceRow x={140} y={560} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = sq(scene, 0, 'seven eight nine');
  const tCons = wf(scene, 0, 'consecutive');
  const tPos = wf(scene, 0, 'positive');
  const tBig = wf(scene, 1, 'biggest');
  const row1: Tl[] = [7, 8, 9].map((v, i) => ({ a: w[i] - 2, vs: [[String(v), w[i]]] }));
  const row2: Tl[] = [0, 1, 2, 3].map((i) => ({ a: tBig - 6 + i * 3, vs: i === 3 ? [['?', tBig]] : undefined, ring: i === 3 ? tBig : undefined }));
  return (
    <>
      <QCard y={150} w={1700} sz={48} />
      <ChoiceRow x={60} y={365} size={48} />
      <Tiles x={60} y={510} tiles={row1} />
      <Tiles x={900} y={510} tiles={row2} gap={40} />
      <Label x={60} y={650} start={tCons} center={false} size={52} color={VIO}>consecutive = in a row</Label>
      <Label x={60} y={725} start={tPos} center={false} size={52} color={GRN}>positive = 1 or more</Label>
      <Label x={tx(900, 3, 110, 40) + 55} y={640} start={tBig} size={52} color={AMB}>biggest</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={600} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: start short ----------
const TX = 160, TW = 230, TG = 24; // the run of three: tiles 1..3 of a row that later gets a 22 on its left
const Sol1Short: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const f = useCurrentFrame();
  // line 0: a short row of tall tiles beside a long row of small ones
  const tShort = wf(scene, 0, 'big');
  const tFew = wf(scene, 0, 'many');
  // line 1
  const [o1, e1, o2, e2] = sq(scene, 1, 'odd even odd even');
  // line 2
  const tShare = wf(scene, 2, 'share');
  const [s72, sOver, s24] = [wf(scene, 2, 'seventy', 0, 0, 1), wf(scene, 2, 'over'), wf(scene, 2, 'twenty four')];
  // line 3
  const tLess = wf(scene, 3, 'one less');
  const tMore = wf(scene, 3, 'one more');
  const tBal = wf(scene, 3, 'balance');
  const uP = Math.min(1, Math.max(0, (f - tLess) / (tMore + 10 - tLess)));
  const ux = tx(TX, 1, TW, TG) + TW / 2 + (tx(TX, 3, TW, TG) - tx(TX, 1, TW, TG)) * uP;
  const uy = 290 - 110 * Math.sin(Math.PI * uP);
  const r3: Tl[] = [
    { a: tShare, vs: [['24', s24], ['1 less', tLess]] },
    { a: tShare + 3, vs: [['24', s24]], ks: [['v', s24]] },
    { a: tShare + 6, vs: [['24', s24], ['1 more', tMore]], ring: wf(scene, 4, 'largest') },
  ];
  return (
    <>
      <Win from={0} to={L[1]}>
        <Tiles x={160} y={250} w={130} h={180} tiles={[0, 1, 2].map((i): Tl => ({ a: tShort + i * 4 }))} />
        <Label x={160} y={170} start={tShort} center={false} size={52} color={VIO}>short run</Label>
        <Tiles x={160} y={560} w={78} h={78} gap={10} tiles={Array.from({ length: 9 }, (_, i): Tl => ({ a: tFew + i * 3 }))} />
        <Label x={160} y={470} start={tFew} center={false} size={52} color={C.muted}>long run</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Tiles x={300} y={260} tiles={[0, 1].map((i): Tl => ({ a: L[1] + 4 + i * 4, tag: i === 0 ? ['odd', o1] : ['even', e1] }))} gap={60} plus />
        <Label x={760} y={285} start={o2} center={false} size={60}>sum is odd</Label>
        <Label x={300} y={510} start={wf(scene, 1, 'seventy')} center={false} size={60} color={GRN}>72 is even</Label>
        <Cross x={280} y={250} w={650} h={130} start={wf(scene, 1, 'no good')} />
        <Label x={300} y={620} start={wf(scene, 1, 'no good')} center={false} size={60} color={RED}>two in a row: no good</Label>
      </Win>
      <Win from={L[2]} to={L[3] + 2}>
        <EqSplit x={tx(TX, 2, TW, TG) + TW / 2} y={170} center size={88} parts={[['72', s72], [T`\div 3`, sOver], ['= 24', s24]]} end={L[3]} />
      </Win>
      <Win from={L[2]} to={INF}>
        <Tiles x={TX + TW + TG} y={330} w={TW} gap={TG} size={50} tiles={r3} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {f >= tLess && f < tBal + 12 && <rect x={ux - 24} y={uy - 24} width={48} height={48} rx={10} fill={AMB} />}
        </svg>
      </Win>
      <Label x={tx(TX, 1, TW, TG)} y={470} start={tBal} center={false} size={56} color={GRN}>They balance</Label>
    </>
  );
};

const Sol1Longer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const t22 = wf(scene, 0, 'twenty two');
  const t72 = wf(scene, 1, 'seventy');
  const tAdd = wf(scene, 1, 'adding');
  const tToo = wf(scene, 1, 'too much');
  const tBig = wf(scene, 2, 'bigger');
  const tLarg = wf(scene, 3, 'largest');
  const t25 = wf(scene, 4, 'twenty five');
  const tiles: Tl[] = [
    { a: t22, vs: [['22', t22]], end: L[3] },
    { a: -50, vs: [['23', 0]] },
    { a: -50, vs: [['24', 0]], ks: [['v', 0]] },
    { a: -50, vs: [['?', 0], ['25', t25]], ks: [['g', t25]], pulse: tLarg, ring: tLarg },
  ];
  return (
    <>
      <Tiles x={TX} y={330} w={TW} gap={TG} tiles={tiles} />
      <Brace x={TX} y={330} from={1} to={3} w={TW} gap={TG} label="= 72" start={t72} end={L[3]} />
      <Win from={L[1]} to={L[3]}>
        <EqSplit x={TX} y={540} size={72} parts={[[T`72 + 22`, tAdd]]} />
        <Label x={TX + 420} y={548} start={tToo} center={false} size={60} color={RED}>too much!</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <div style={{ position: 'absolute', left: TX, top: 660, width: 560 * ease(useCurrentFrame(), tBig - 20, 14), height: 70, background: GRN, borderRadius: 14, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>72</div>
        <div style={{ position: 'absolute', left: TX + 560, top: 660, width: 300 * ease(useCurrentFrame(), tBig, 14), height: 70, background: RED, borderRadius: 14, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>bigger</div>
      </Win>
      <ChoiceRow x={TX} y={640} size={56} greenAt={wf(scene, 4, 'choice c')} start={L[4]} />
      <Badge x={1580} y={420} value="25" start={t25} />
      <Confetti x={1580} y={420} start={t25} seed={3} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: find every sum ----------
const Sol2Odd: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const wc = sq(scene, 1, 'count times middle');
  const wd = sq(scene, 2, 'one three nine', 'those');
  const w3 = sq(scene, 3, 'twenty three twenty four twenty five'.split(' ').join(' '), 'numbers give');
  const tOne = wf(scene, 3, 'one');
  const t9 = wf(scene, 4, 'seventy');
  const t8 = sq(scene, 4, 'eight', 'nine')[0];
  const tf = wf(scene, 4, 'four');
  const tt = wf(scene, 4, 'four', 0, 0, 1);
  const run4: Tl[] = Array.from({ length: 9 }, (_, i) => {
    const d = Math.abs(i - 4); // distance from the middle tile
    const s = d === 0 ? t8 : tf + Math.round((d * (tt - tf)) / 4);
    return { a: s - 3, vs: [[String(4 + i), s]], ks: i === 4 ? [['v', t8]] as [Kind, number][] : undefined, ring: i === 8 ? s : undefined, ringColor: AMB };
  });
  const x9 = (1920 - 9 * 124 + 14) / 2;
  return (
    <>
      <Chip x={60} y={150} start={0} color={VIO} size={52}>odd count</Chip>
      <EqSplit x={960} y={250} center size={72} parts={[[W('sum'), wc[0] - 10], [T`=`, wc[0]], [W('count'), wc[0]], [T`\times`, wc[1]], [W('middle'), wc[2]]]} />
      <Win from={wf(scene, 0, 'runs')} to={L[2]}>
        <Tiles x={657} y={420} tiles={[0, 1, 2, 3, 4].map((i): Tl => ({ a: wf(scene, 0, 'runs') + i * 4, ks: i === 2 ? [['v', wc[2]]] : undefined }))} />
      </Win>
      <Win from={L[2]} to={L[4]}>
        <Label x={300} y={420} start={L[2]} size={52} color={C.muted}>odd divisors of 72</Label>
        <Div x={620} y={400} start={wd[0]} v="1" badAt={tOne + 20} />
        <Div x={800} y={400} start={wd[1]} v="3" />
        <Div x={980} y={400} start={wd[2]} v="9" />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Tiles x={781} y={560} tiles={[
          { a: w3[0] - 3, vs: [['23', w3[0]]] }, { a: w3[1] - 3, vs: [['24', w3[1]]] }, { a: w3[2] - 3, vs: [['25', w3[2]]], ring: w3[2] },
        ]} />
      </Win>
      <Win from={L[4]} to={INF}>
        <EqSplit x={960} y={400} center size={72} parts={[[T`72 \div 9`, t9], [T`= 8`, t8]]} />
        <Tiles x={x9} y={560} tiles={run4} />
      </Win>
    </>
  );
};

const Sol2Even: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const [oSum, oEnd, eEnd] = sq(scene, 1, 'odd odd even');
  const [tFirst, tLast, tIn] = sq(scene, 0, 'first last inward');
  const X6 = 595;
  const six = (a: number): Tl[] => Array.from({ length: 6 }, (_, i) => ({ a, tag: i === 0 ? ['odd', oEnd] : i === 5 ? ['even', eEnd, GRN] : undefined }));
  const [d1, d3, d9] = sq(scene, 2, 'one three nine', 'sum is');
  const [sumNine, eight, sixteen, last, tooBig] = [wf(scene, 3, 'nine'), wf(scene, 3, 'eight'), wf(scene, 3, 'sixteen'), wf(scene, 3, 'last one'), wf(scene, 3, 'too big')];
  const tSmall = wf(scene, 4, 'smaller');
  const tFail = wf(scene, 4, 'fail');
  const [a12, a25] = [wf(scene, 5, 'twelve'), wf(scene, 5, 'twenty five')];
  const tPick = wf(scene, 6, 'every way');
  const tHow = wf(scene, 6, 'how many');
  return (
    <>
      <Win from={0} to={L[2]}>
        <Tiles x={X6} y={570} tiles={six(L[0] + 4)} />
        <Arcs x={X6} y={570} n={6} arcs={[
          { i: 0, a: tFirst, la: oSum + 0, label: 'odd' },
          { i: 1, a: tLast + 4, la: oSum + 4, label: 'odd' },
          { i: 2, a: tIn + 4, la: oSum + 8, label: 'odd' },
        ]} />
        <Label x={960} y={150} start={wf(scene, 1, 'because')} size={64} color={VIO}>odd + even = odd</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={960} y={220} center size={64} parts={[[W('pairs'), wf(scene, 2, 'number')], [T`\times`, wf(scene, 2, 'times')], [W('pair sum'), wf(scene, 2, 'pair', 0, 0, 1)], [T`= 72`, wf(scene, 2, 'seventy')]]} />
        <Label x={960} y={400} start={wf(scene, 2, 'so')} size={52} color={C.muted}>pair sum is an odd divisor:</Label>
        <Div x={725} y={500} start={d1} v="1" />
        <Div x={905} y={500} start={d3} v="3" />
        <Div x={1085} y={500} start={d9} v="9" />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Chip x={140} y={300} start={sumNine} color={VIO} size={52}>pair sum 9</Chip>
        <Chip x={520} y={300} start={eight} color={VIO} size={52}>8 pairs</Chip>
        <Chip x={820} y={300} start={sixteen} color={VIO} size={52}>16 numbers</Chip>
        <Chip x={1230} y={300} start={last} color={RED} size={52}>last ≥ 16</Chip>
        <Label x={960} y={500} start={tooBig} size={64} color={RED}>too big for a pair sum of 9</Label>
      </Win>
      <Win from={L[4]} to={L[5]}>
        <Label x={300} y={260} start={tSmall} size={52} color={C.muted}>pair sums</Label>
        <Div x={560} y={240} start={L[4]} v="1" badAt={tFail} />
        <Div x={740} y={240} start={L[4]} v="3" badAt={tFail} />
        <Div x={920} y={240} start={L[4]} v="9" badAt={L[4]} />
        <Label x={795} y={440} start={tFail} size={60} color={RED}>they fail too</Label>
      </Win>
      <Win from={L[5]} to={L[6]}>
        <EqSplit x={160} y={260} size={72} parts={[[T`4 + 5 + \cdots + \boxed{12}`, a12], [T`= 72`, a12]]} />
        <EqSplit x={160} y={420} size={72} parts={[[T`23 + 24 + \boxed{25}`, a25], [T`= 72`, a25]]} />
        <Label x={160} y={600} start={wf(scene, 5, 'twenty five', 0, 0, 1)} center={false} size={64} color={GRN}>the largest number: 25</Label>
      </Win>
      <Win from={L[6]} to={INF}>
        <Label x={960} y={220} start={wf(scene, 6, 'pick')} size={60}>Use it when a question asks for</Label>
        <Chip x={720} y={380} start={tPick} color={VIO} size={60} center>every way</Chip>
        <Chip x={1190} y={380} start={tHow} color={GRN} size={60} center>how many ways</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number) => (
    <Chip x={140} y={170} start={a} color={RED} size={56}>
      Choice {l} · {v}
    </Chip>
  );
  const [aN, a12] = [wf(scene, 0, 'nine'), wf(scene, 0, 'twelve')];
  const tHi = wf(scene, 0, 'higher');
  const [b24, bMid, bLarg] = [wf(scene, 1, 'twenty four'), wf(scene, 1, 'middle'), wf(scene, 1, 'largest')];
  const [d36a, dHalf, dSame] = [wf(scene, 2, 'thirty six'), wf(scene, 2, 'half'), wf(scene, 2, 'same number')];
  const [dP1, dP2] = [wf(scene, 2, 'thirty six', 0, 0, 1), wf(scene, 2, 'thirty six', 0, 0, 2)];
  const [e36, e37, e73] = [wf(scene, 3, 'thirty six'), wf(scene, 3, 'thirty seven', 0, 0, 1), wf(scene, 3, 'seventy three')];
  return (
    <>
      <Win from={L[0]} to={L[1]}>
        {hdr('A', '12', L[0] + 4)}
        <Label x={140} y={350} start={aN} center={false} size={56}>run of 9</Label>
        <Tiles x={560} y={330} tiles={[{ a: aN, vs: [['⋯', aN]] }, { a: a12 - 3, vs: [['12', a12]], ring: a12, ringColor: RED }]} />
        <Label x={140} y={560} start={tHi - 40} center={false} size={56}>run of 3</Label>
        <Tiles x={560} y={540} tiles={[{ a: tHi - 40 }, { a: tHi - 37 }, { a: tHi - 34, ring: tHi, ringColor: GRN }]} />
        <Label x={960} y={562} start={tHi} center={false} size={56} color={GRN}>goes higher</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        {hdr('B', '24', L[1] + 4)}
        <Label x={140} y={350} start={L[1] + 8} center={false} size={56}>run of 3</Label>
        <Tiles x={560} y={330} gap={100} tiles={[{ a: L[1] + 10 }, { a: b24 - 3, vs: [['24', b24]], ks: [['r', b24]], tag: ['middle', bMid, RED] }, { a: L[1] + 14, ring: bLarg, ringColor: GRN, tag: ['largest', bLarg, GRN] }]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        {hdr('D', '36', L[2] + 4)}
        <EqSplit x={140} y={330} size={64} parts={[[T`36 \times 2`, d36a], [T`= 72`, dHalf + 6]]} />
        <Tiles x={560} y={520} tiles={[{ a: dP1 - 3, vs: [['36', dP1]], ks: [['r', dP1]] }, { a: dP2 - 3, vs: [['36', dP2]], ks: [['r', dP2]] }]} />
        <Cross x={540} y={510} w={290} h={130} start={dSame} />
        <Label x={677} y={680} start={dSame} size={56} color={RED}>same number twice</Label>
      </Win>
      <Win from={L[3]} to={INF}>
        {hdr('E', '37', L[3] + 4)}
        <Tiles x={560} y={320} tiles={[{ a: e36 - 3, vs: [['36', e36]] }, { a: e37 - 3, vs: [['37', e37]], ks: [['r', e37]] }]} />
        <EqSplit x={560} y={500} size={64} parts={[[T`36 + 37 = 73`, e73]]} />
        <Label x={1100} y={510} start={e73 + 12} center={false} size={56} color={RED}>not 72</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t1?: number; t2?: number; t3?: number }> = ({ x, y, w, sz, t1 = INF, t2 = INF, t3 = INF }) => (
  <QCard x={x} y={y} w={w} sz={sz} total="80" m1={t1} m4={t2} m5={t3} />
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={120} y={290} w={1680} sz={60} t1={wf(scene, 0, 'eighty')} t2={wf(scene, 1, 'every')} t3={wf(scene, 1, 'largest')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={270} w={1240} sz={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const t80 = wf(scene, 0, 'eighty');
  const tCant = wf(scene, 0, 'work');
  const tSplit = wf(scene, 1, 'split');
  const tWhole = wf(scene, 1, 'whole');
  const [t40a, t40b] = [wf(scene, 2, 'forty'), wf(scene, 2, 'forty', 0, 8)];
  const tOdd = wf(scene, 2, 'odd');
  const tFails = wf(scene, 2, 'fails');
  const t16 = wf(scene, 3, 'sixteen');
  const t13 = wf(scene, 4, 'thirteen');
  const tMuch = wf(scene, 4, 'too much');
  const t18 = wf(scene, 5, 'eighteen');
  const X6 = 480;
  const row6: Tl[] = [
    { a: t13 - 3, vs: [['13', t13]], ks: [['r', t13]], end: L[5] + 6 },
    { a: L[3] + 4, vs: [['14', t18 + 14]] },
    { a: L[3] + 7, vs: [['15', t18 + 20]] },
    { a: L[3] + 10, vs: [['16', t16]], ks: [['v', t16]] },
    { a: L[3] + 13, vs: [['17', t18 + 26]] },
    { a: L[3] + 16, vs: [['18', t18]], ks: [['g', t18]], ring: t18 },
  ];
  return (
    <>
      <Win from={L[0]} to={L[1]}>
        <Tiles x={820} y={330} gap={60} plus tiles={[{ a: L[0] + 6 }, { a: L[0] + 10 }]} />
        <Label x={960} y={190} start={t80} size={64}>80 is even</Label>
        <Cross x={800} y={320} w={320} h={130} start={tCant} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Tiles x={781} y={330} tiles={[{ a: L[1] + 6 }, { a: L[1] + 10 }, { a: L[1] + 14 }]} />
        <Label x={960} y={190} start={tSplit} size={64} color={RED}>80 ÷ 3 is not a whole number</Label>
        <Label x={960} y={520} start={tWhole} size={56} color={RED}>no whole middle number</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Tiles x={719} y={520} tiles={[0, 1, 2, 3].map((i): Tl => ({ a: L[2] + 6 + i * 3 }))} />
        <Arcs x={719} y={520} n={4} arcs={[{ i: 0, a: t40a - 10, la: t40a, label: '40' }, { i: 1, a: t40b - 10, la: t40b, label: '40' }]} />
        <Label x={960} y={190} start={tOdd - 20} size={60} color={RED}>40 is even, pair sums are odd</Label>
        <Cross x={700} y={510} w={520} h={130} start={tFails} />
      </Win>
      <Win from={L[3]} to={INF}>
        <EqSplit x={960} y={170} center size={72} parts={[[T`80 \div 5`, wf(scene, 3, 'over')], [T`= 16`, t16]]} end={L[5]} />
        <Tiles x={X6} y={400} tiles={row6.filter((_, i) => i > 0 || L[4] > 0)} />
        <Label x={X6 + 60} y={560} start={t13} size={52} color={RED} end={L[5]}>one more number</Label>
        <Cross x={X6 - 6} y={390} w={122} h={130} start={tMuch} end={L[5] + 6} />
      </Win>
      <Badge x={1600} y={470} value="18" start={t18} />
      <Confetti x={1600} y={470} start={t18} seed={7} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const [t2, t3, t4] = sq(scene, 0, 'two three four', 'test');
  const tMid = wf(scene, 1, 'middle');
  const [tTot, tCnt] = [wf(scene, 1, 'total'), wf(scene, 1, 'count')];
  return (
    <>
      <Win from={0} to={L[1]}>
        <Label x={900} y={430} start={wf(scene, 0, 'short')} center={false} size={60} color={GRN}>short runs, big numbers</Label>
        {[[2, t2], [3, t3], [4, t4]].map(([n, s], r) => (
          <div key={n}>
            <Label x={150} y={230 + r * 190} start={s} center={false} size={80} color={VIO}>{String(n)}</Label>
            <Tiles x={300} y={220 + r * 190} h={120} tiles={Array.from({ length: n }, (_, i): Tl => ({ a: s + i * 3 }))} />
          </div>
        ))}
      </Win>
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={960} y={300} center size={80} parts={[[W('total'), tTot], [T`\div`, tCnt - 6], [W('odd count'), tCnt], [T`=`, tMid - 6], [W('middle'), tMid]]} />
        <Tiles x={781} y={500} tiles={[{ a: tMid, }, { a: tMid, ks: [['v', tMid]] }, { a: tMid }]} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep counting on!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-short': Sol1Short,
  'sol1-longer': Sol1Longer,
  'sol2-odd': Sol2Odd,
  'sol2-even': Sol2Even,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 72 = a row of blank tiles ending in "?". No answer, no choices.
const TT: React.FC<{ v?: string; c?: string }> = ({ v = '', c = INK }) => (
  <div style={{ width: 96, height: 96, borderRadius: 20, background: '#fff', border: `5px solid ${v === '?' ? AMB : '#c3c9d4'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: c }}>{v}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Mia&apos;s</span>, <span key="b" style={{ color: RED }}>Biggest?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <div style={{ fontSize: 210, fontWeight: 900, color: GRN, lineHeight: 1 }}>72</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 56, fontWeight: 900, color: C.muted }}>
        <span style={{ fontSize: 90 }}>=</span>
        <TT /> + <TT /> + <span style={{ fontSize: 64 }}>…</span> + <TT v="?" c={AMB} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
