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

export const SLUG = '2026-12-24-one-twin-pair-of-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={`{}${t}`} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.42, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: React.ReactNode; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const tc = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;

// ---------- the kids, the six (or seven) pair cards and the 4-slot tray ----------
const PCOL = ['#3c9cf6', '#f59e0b', '#ec4899', '#14b8a6', '#8b5cf6', '#84cc16', '#b45309']; // one colour per pair
const HAIR = ['#f6d365', '#3b2a20']; // the two twins of a pair differ by hair
const TX = (i: number) => 190 + i * 150;
const TY = 690;
const RR = 46;
const ROW_H = 150;
const rowGeo = (n: number) => {
  const cw = n === 6 ? 270 : 236, g = n === 6 ? 24 : 22;
  return { cw, g, x0: (1920 - (n * cw + (n - 1) * g)) / 2, r: n === 6 ? 42 : 38 };
};
const cardCx = (n: number, p: number) => { const { cw, g, x0 } = rowGeo(n); return x0 + p * (cw + g) + cw / 2; };
const homeOf = (n: number, k: number, y: number): Pt => [cardCx(n, k >> 1) + (k & 1 ? 1 : -1) * (rowGeo(n).r + 8), y + ROW_H / 2];
type Pt = [number, number];

/** One mark per pair, so twins can be matched without telling colours apart: circle, square, triangle, star, diamond, heart, plus. */
const MARKS = [
  'M -9 0 A 9 9 0 1 0 9 0 A 9 9 0 1 0 -9 0 Z',
  'M -8.5 -8.5 H 8.5 V 8.5 H -8.5 Z',
  'M 0 -10 L 11 8.5 H -11 Z',
  'M 0 -12 L 3.2 -4.4 L 11.4 -3.7 L 5.2 1.7 L 7.1 9.7 L 0 5.4 L -7.1 9.7 L -5.2 1.7 L -11.4 -3.7 L -3.2 -4.4 Z',
  'M 0 -12 L 9 0 L 0 12 L -9 0 Z',
  'M 0 10 C -16 -1 -9 -13 0 -5 C 9 -13 16 -1 0 10 Z',
  'M -3.5 -10 H 3.5 V -3.5 H 10 V 3.5 H 3.5 V 10 H -3.5 V 3.5 H -10 V -3.5 H -3.5 Z',
];
const PairMark: React.FC<{ p: number; s: number }> = ({ p, s }) => <path d={MARKS[p]} transform={`scale(${s})`} fill="#fff" stroke={INK} strokeWidth={2} strokeLinejoin="round" />;

const Kid: React.FC<{ x: number; y: number; r: number; p: number; t: number; o?: number }> = ({ x, y, r, p, t, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={r} fill={PCOL[p]} stroke="#fff" strokeWidth={4} />
    <path d={`M ${-r} ${-r * 0.12} A ${r} ${r} 0 0 1 ${r} ${-r * 0.12} Z`} fill={HAIR[t]} stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
    <g transform={`translate(0 ${-r * 0.52})`}><PairMark p={p} s={r / 30} /></g>
    <circle cx={-r * 0.33} cy={r * 0.14} r={r * 0.1} fill={INK} />
    <circle cx={r * 0.33} cy={r * 0.14} r={r * 0.1} fill={INK} />
    <path d={`M ${-r * 0.3} ${r * 0.44} Q 0 ${r * 0.7} ${r * 0.3} ${r * 0.44}`} fill="none" stroke={INK} strokeWidth={Math.max(3, r * 0.07)} strokeLinecap="round" />
  </g>
);

type Mv = [number, number | null, number]; // kid, tray slot (null = back home), frame
type Hi = [number, number, number, string]; // pair, from, to, colour
const Board: React.FC<{
  n: number; y?: number; ty?: number; moves?: Mv[]; hi?: Hi[]; dim?: [number, number, number?][]; glow?: [number, number, number?][]; xs?: [number, number][];
  names?: Record<number, [string, number]>; slotHi?: [number, number, number][]; q?: boolean;
}> = ({ n, y = 140, ty = TY, moves = [], hi = [], dim = [], glow = [], xs = [], names = {}, slotHi = [], q = false }) => {
  const f = useCurrentFrame();
  const { cw, g, x0, r } = rowGeo(n);
  const sp = (i: number): Pt => [TX(i), ty];
  const state = (k: number) => {
    const hm = homeOf(n, k, y);
    let from = hm, tgt = hm, t0 = -1e9, slot: number | null = null;
    for (const m of moves.filter((m) => m[0] === k).sort((a, b) => a[2] - b[2])) {
      if (f >= m[2]) { from = tgt; tgt = m[1] === null ? hm : sp(m[1]); t0 = m[2]; slot = m[1]; }
    }
    const pr = ease(f, t0, 14);
    return { hm, slot, pos: [from[0] + (tgt[0] - from[0]) * pr, from[1] + (tgt[1] - from[1]) * pr] as Pt, moving: pr < 1 && t0 > -1e8 };
  };
  const dimmed = (p: number) => dim.some(([q2, a, b]) => q2 === p && f >= a && (b === undefined || f < b));
  const kids = range0(2 * n).map((k) => ({ k, ...state(k) }));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {range0(n).map((p) => (
        <rect key={p} x={x0 + p * (cw + g)} y={y} width={cw} height={ROW_H} rx={26} fill="#fff" stroke="#cfd4e2" strokeWidth={4} opacity={dimmed(p) ? 0.3 : 1} />
      ))}
      {hi.map(([p, a, b, col], i) => f >= a && f < b && (
        <rect key={i} x={x0 + p * (cw + g) - 4} y={y - 4} width={cw + 8} height={ROW_H + 8} rx={30} fill="none" stroke={col} strokeWidth={9} opacity={ease(f, a, 8) * (1 - ease(f, b - 8, 8))} />
      ))}
      {kids.filter((c) => c.slot !== null).map((c) => <circle key={`g${c.k}`} cx={c.hm[0]} cy={c.hm[1]} r={r} fill="none" stroke="#b8bfd2" strokeWidth={4} strokeDasharray="8 8" opacity={0.6} />)}
      <rect x={90} y={ty - 64} width={650} height={128} rx={30} fill="#fff" stroke="#cfd4e2" strokeWidth={4} />
      {range0(4).map((i) => (
        <g key={i}>
          <circle cx={TX(i)} cy={ty} r={RR} fill="#f6f7fb" stroke="#b8bfd2" strokeWidth={4} strokeDasharray="10 8" />
          {q && <text x={TX(i)} y={ty + 4} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={MET}>?</text>}
        </g>
      ))}
      {slotHi.map(([i, a, b], j) => f >= a && f < b && <circle key={j} cx={TX(i)} cy={ty} r={RR + 9} fill="none" stroke={VIO} strokeWidth={8} opacity={ease(f, a, 8) * (1 - ease(f, b - 8, 8))} />)}
      {[...kids.filter((c) => c.slot === null && !c.moving), ...kids.filter((c) => c.slot !== null || c.moving)].map((c) => {
        const gl = glow.find(([k, a, b]) => k === c.k && f >= a && (b === undefined || f < b));
        const xe = xs.find(([k, a]) => k === c.k && f >= a);
        const o = c.slot === null && !c.moving && dimmed(c.k >> 1) ? 0.3 : 1;
        const nm = names[c.k];
        return (
          <g key={c.k}>
            <Kid x={c.pos[0]} y={c.pos[1]} r={r} p={c.k >> 1} t={c.k & 1} o={o} />
            {gl && <circle cx={c.pos[0]} cy={c.pos[1]} r={r + 9} fill="none" stroke={GRN} strokeWidth={8} opacity={ease(f, gl[1], 8) * (0.55 + 0.45 * Math.sin((f - gl[1]) / 5))} />}
            {xe && (
              <g stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, xe[1], 8)}>
                <line x1={c.pos[0] - r * 0.8} y1={c.pos[1] - r * 0.8} x2={c.pos[0] + r * 0.8} y2={c.pos[1] + r * 0.8} />
                <line x1={c.pos[0] + r * 0.8} y1={c.pos[1] - r * 0.8} x2={c.pos[0] - r * 0.8} y2={c.pos[1] + r * 0.8} />
              </g>
            )}
            {nm && c.slot !== null && f >= nm[1] && (
              <text x={c.pos[0]} y={c.pos[1] - r - 36} textAnchor="middle" fontSize={48} fontWeight={900} fill={INK} opacity={ease(f, nm[1], 8)}>{nm[0]}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
const range0 = (n: number) => Array.from({ length: n }, (_, i) => i);

/** A bracket under tray slots s0..s1 with its label below. */
const Brace: React.FC<{ s0: number; s1: number; start: number; end?: number; color?: string; text: string }> = ({ s0, s1, start, end = INF, color = GRN, text }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = TX(s0) - RR, x2 = TX(s1) + RR, o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${x1} ${TY + 64} v 12 H ${x2} v -12`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
      </svg>
      <Label x={(x1 + x2) / 2} y={TY + 80} start={start} end={end} size={48} color={color}>{text}</Label>
    </>
  );
};

/** An arc over the dots (batch of "pair with" links). */
const Arc: React.FC<{ x1: number; x2: number; y: number; H: number; start: number; color: string; end?: number }> = ({ x1, x2, y, H, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - H} ${x2} ${y}`} pathLength={1} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m3?: number; m4?: number }> = ({ x = 60, y = 330, w, sz, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Six pairs of twins are at a party. How many ways can {mk(m4, '4 of the 12 kids')} be chosen so that {mk(m3, 'exactly one pair of twins')} is among them?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['120', '225', '240', '270', '495'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};
const Hdr: React.FC<{ start: number; end?: number; t: string }> = ({ start, end, t }) => (
  <Chip x={960} y={312} center start={start} end={end} color={RED} soft size={64}>✗ {t}</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Board n={6} y={250} q hi={[[0, wf(scene, 0, 'matching'), INF, GRN]]} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['one hundred twenty', 'two hundred twenty five', 'two hundred forty', 'two hundred seventy', 'four hundred ninety five'].map((p, i) => wf(scene, 3, p, i === 4 ? 2 : 0));
  return (
    <>
      <Board n={6} q />
      <QCard y={306} w={1800} sz={50} m3={wf(scene, 2, 'exactly')} m4={wf(scene, 2, 'four')} />
      <ChoiceRow x={60} y={494} size={56} pulses={pulses} />
      <Chip x={800} y={645} start={wf(scene, 1, 'six')} color={VIO} soft size={52}>6 pairs</Chip>
      <Chip x={1130} y={645} start={wf(scene, 1, 'twelve')} color={GRN} soft size={52}>12 kids</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tFull = wf(scene, 0, 'full'), t2 = wf(scene, 0, 'two'), tKids = wf(scene, 0, 'kids');
  const sw = wf(scene, 1, 'matter') + 16;
  const moves: Mv[] = [[0, 0, tFull], [1, 1, tFull + 6], [2, 2, t2], [4, 3, tKids], [2, 3, sw], [4, 2, sw]];
  return (
    <>
      <Board n={6} moves={moves} />
      <QCard y={306} w={1800} sz={48} />
      <ChoiceRow x={60} y={488} size={48} />
      <Brace s0={0} s1={1} start={wf(scene, 0, 'full pair', 1)} text="full pair" />
      <Brace s0={2} s1={3} start={wf(scene, 0, 'not')} color={RED} text="not twins" />
      <Chip x={800} y={645} start={wf(scene, 1, 'all we')} color={OK} soft size={52}>same group</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Board n={6} ty={745} />
    <QCard x={60} y={306} w={1240} sz={48} />
    <ChoiceRow x={60} y={556} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: build the group ----------
const BC = [GRN, VIO, '#d97706', '#0ea5e9'];
const Sol1: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const tFull = wf(scene, 0, 'full');
  const s0 = wf(scene, 0, 'twin');
  const t1 = wf(scene, 4, 'take') + 2;
  const picks: Mv[] = [
    [2, 2, t1], [4, 3, t1],
    [4, null, t1 + 26], [5, 3, t1 + 26],
    [2, null, t1 + 52], [3, 2, t1 + 52], [5, null, t1 + 52], [4, 3, t1 + 52],
    [4, null, t1 + 78], [5, 3, t1 + 78],
  ];
  const moves: Mv[] = [[0, 0, tFull], [1, 1, tFull + 6], ...picks];
  const hi: Hi[] = [
    ...range0(6).map((p): Hi => [p, s0 + 5 * p, s0 + 5 * p + 12, VIO]),
    ...[1, 2, 3, 4, 5].map((p): Hi => [p, wf(scene, 1, 'five'), L[4], GRN]),
    ...[1, 2].map((p): Hi => [p, wf(scene, 4, 'two'), L[5] + 20, VIO]),
    ...range0(6).map((p): Hi => [p, wf(scene, 6, 'six'), L[7], GRN]),
  ];
  const dim: [number, number, number?][] = [[0, L[1], wf(scene, 6, 'each') + 4]];
  const dots = [1, 2, 3, 4, 5].map((p) => cardCx(6, p));
  const bs = sq(scene, 2, 'four three two one', 'team');
  const arcs = [0, 1, 2, 3].flatMap((b) => range0(4 - b).map((j) => ({ b, x1: dots[b], x2: dots[b + 1 + j], s: bs[b] + 4 * j })));
  const pw = sq(scene, 3, 'four three two one');
  const a4 = wf(scene, 4, 'two choices');
  const ten5 = wf(scene, 5, 'ten') + 4; // the 2 × 2 = 4 row stays 2 s, then 10 × 4 takes its place
  return (
    <>
      <Board n={6} moves={moves} hi={hi} dim={dim} slotHi={[[2, wf(scene, 1, 'two'), L[2]], [3, wf(scene, 1, 'two'), L[2]]]} />
      <Label x={960} y={340} start={wf(scene, 0, 'six')} end={L[1]} size={120} weight={900} color={GRN}>6 choices</Label>
      <Label x={960} y={340} start={wf(scene, 1, 'five')} end={L[2]} size={56} color={INK}>5 pairs left</Label>
      <Label x={960} y={430} start={wf(scene, 1, 'two different')} end={L[2]} size={56} color={VIO}>2 different pairs</Label>
      <Chip x={800} y={645} start={wf(scene, 1, 'two')} end={L[2]} color={GRN} soft size={52}>2 more kids</Chip>
      {dots.map((x, i) => <Dot key={i} x={x} y={520} value={<svg width={60} height={60} viewBox="-30 -30 60 60"><PairMark p={i + 1} s={2} /></svg>} start={L[2] + 4 * i} color={PCOL[i + 1]} size={90} end={L[4]} />)}
      {arcs.map((a, i) => <Arc key={i} x1={a.x1} x2={a.x2} y={475} H={Math.abs(a.x2 - a.x1) * 0.23} start={a.s} color={BC[a.b]} end={L[4]} />)}
      <EqSplit x={800} y={590} end={ten5 + 7} size={76} parts={[
        [tc(BC[0], 4), pw[0]], [T`+ ${tc(BC[1], 3)}`, pw[1] - 6], [T`+ ${tc(BC[2], 2)}`, pw[2] - 6], [T`+ ${tc(BC[3], 1)}`, pw[3] - 6], [T`= 10`, wf(scene, 3, 'ten')],
      ]} />
      <Label x={cardCx(6, 1)} y={302} start={a4} end={L[5] + 20} size={48} color={VIO}>2 choices</Label>
      <Label x={cardCx(6, 2)} y={302} start={wf(scene, 4, 'two choices', 0, 0, 1)} end={L[5] + 20} size={48} color={VIO}>2 choices</Label>
      <EqSplit x={800} y={690} end={ten5 + 7} size={76} parts={[[T`2`, a4], [T`\times`, wf(scene, 4, 'times')], [T`2`, wf(scene, 4, 'two choices', 0, 0, 1)], [T`= 4`, wf(scene, 4, 'four')]]} />
      <EqSplit x={800} y={636} end={wf(scene, 6, 'six', 0, 0, 1) - 4} size={80} parts={[[T`10`, ten5 + 4], [T`\times 4`, wf(scene, 5, 'four')], [T`= 40`, wf(scene, 5, 'forty')]]} />
      <EqSplit x={800} y={636} size={80} parts={[[T`6`, wf(scene, 6, 'six', 0, 0, 1)], [T`\times`, wf(scene, 6, 'times')], [T`40`, wf(scene, 6, 'forty', 0, 0, 1)], [T`= 240`, L[7] + 2]]} lastColor={OK} />
      <Badge x={1500} y={440} value="240" start={L[7] + 2} size={230} />
      <Label x={1500} y={580} start={wf(scene, 7, 'choice')} size={64} color={OK} weight={900}>Choice C</Label>
      <Confetti x={1500} y={440} start={L[7] + 2} seed={4} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: one kid at a time ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const mia = wf(scene, 0, 'mia'), max = wf(scene, 0, 'max'), ana = wf(scene, 1, 'ana');
  const ben = wf(scene, 3, 'ben'), swap = wf(scene, 3, 'ben', 0, 0, 1);
  const moves: Mv[] = [[0, 0, mia], [1, 1, max], [2, 2, ana], [4, 3, ben], [4, 2, swap], [2, 3, swap]];
  const names: Record<number, [string, number]> = { 0: ['Mia', mia], 1: ['Max', max], 2: ['Ana', ana], 4: ['Ben', ben] };
  const cardY = 330;
  const card = (x: number, start: number, t: string) => (
    <>
      <Card x={x} y={cardY} w={380} h={110} start={start} color={VIO} />
      <Label x={x + 190} y={cardY + 20} start={start} size={56} color={INK}>{t}</Label>
    </>
  );
  return (
    <>
      <Board n={6} moves={moves} names={names} dim={[[0, wf(scene, 0, 'leaves'), INF]]}
        xs={[[3, wf(scene, 1, 'twin')]]} glow={range0(8).map((i): [number, number, number] => [4 + i, wf(scene, 2, 'eight'), L[3]])} />
      <Chip x={800} y={645} start={wf(scene, 0, 'ten')} end={L[1] + 36} color={VIO} soft size={52}>10 kids left</Chip>
      <EqSplit x={800} y={636} end={L[3] + 195} size={76} parts={[[T`10`, wf(scene, 1, 'ten')], [T`\times 8`, wf(scene, 2, 'eight')], [T`= 80`, wf(scene, 2, 'eighty')]]} />
      {card(330, wf(scene, 3, 'ana'), 'Ana, Ben')}
      {card(1160, swap, 'Ben, Ana')}
      <Label x={935} y={cardY - 7} start={swap + 6} size={96} weight={900} color={OK}>=</Label>
      <Chip x={725} y={456} center start={wf(scene, 3, 'same')} color={OK} soft size={52}>same group</Chip>
      <Label x={1150} y={469} start={wf(scene, 3, 'counted')} size={56} color={RED}>counted twice</Label>
      <EqSplit x={800} y={590} size={76} parts={[[T`80`, wf(scene, 3, 'eighty')], [T`\div 2`, wf(scene, 3, 'half')], [T`= 40`, wf(scene, 4, 'forty')]]} />
      <EqSplit x={800} y={690} size={76} parts={[[T`6`, wf(scene, 4, 'six')], [T`\times 40`, wf(scene, 4, 'full pair')], [T`= 240`, wf(scene, 4, 'two hundred')]]} lastColor={OK} />
      <Brace s0={0} s1={1} start={wf(scene, 5, 'one full pair')} text="1 full pair" />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const tD = wf(scene, 0, 'two'), tE = wf(scene, 3, 'every group'), pair2 = wf(scene, 2, 'twin');
  const tB = wf(scene, 6, 'two full');
  const moves: Mv[] = [
    [0, 0, tD], [1, 1, tD + 6], [2, 2, pair2], [3, 3, pair2],
    [2, null, L[3]], [3, null, L[3]], [1, null, tE], [2, 1, tE], [4, 2, tE], [6, 3, tE],
    [1, 1, L[4]], [2, 2, L[4]], [4, 3, L[4]], [6, null, L[4]],
    [4, null, tB], [3, 3, tB],
  ];
  return (
    <>
      <Board n={6} moves={moves} slotHi={[[2, wf(scene, 0, 'last'), L[1]], [3, wf(scene, 0, 'last'), L[1]]]} />
      {/* D 270 */}
      <Hdr start={wf(scene, 0, 'choice d', 1)} end={L[3]} t="D 270" />
      <EqSplit x={800} y={636} end={L[1]} size={72} parts={[[W('any 2'), wf(scene, 0, 'any')], [W('of the 10'), wf(scene, 0, 'ten') - 4]]} />
      <EqSplit x={800} y={590} end={wf(scene, 2, 'then')} size={76} parts={[[T`10`, wf(scene, 1, 'ten')], [T`\times 9`, wf(scene, 1, 'times')], [T`\div 2`, wf(scene, 1, 'cut')], [T`= 45`, wf(scene, 1, 'forty five')]]} />
      <EqSplit x={800} y={690} end={wf(scene, 2, 'then')} size={76} parts={[[T`45 \times 6`, wf(scene, 1, 'then')]]} />
      <EqSplit x={960} y={440} center end={L[3]} size={72} parts={[[W('5'), wf(scene, 2, 'five')], [W('of the 45'), wf(scene, 2, 'forty five')], [W('are twin pairs'), wf(scene, 2, 'twin')]]} />
      <Brace s0={0} s1={3} start={wf(scene, 2, 'two full')} end={L[3]} color={RED} text="2 full pairs" />
      {/* E 495 */}
      <Hdr start={wf(scene, 3, 'choice e', 1)} end={L[4]} t="E 495" />
      <Label x={800} y={665} center={false} start={wf(scene, 3, 'kids')} end={L[4]} size={56} color={RED}>no twins at all</Label>
      {/* A 120 */}
      <Hdr start={wf(scene, 4, 'choice a', 1)} end={L[5]} t="A 120" />
      <EqSplit x={800} y={636} end={L[5]} size={76} parts={[[T`6 \times 10`, wf(scene, 4, 'doubled')], [T`\times 2`, wf(scene, 4, 'once')]]} />
      <EqSplit x={960} y={440} center end={L[5]} size={72} parts={[[W('one twin choice'), wf(scene, 4, 'one twin')], [W('instead of two'), wf(scene, 4, 'instead')]]} lastColor={RED} />
      {/* B 225 */}
      <Hdr start={wf(scene, 5, 'choice b', 1)} t="B 225" />
      <EqSplit x={800} y={636} size={76} parts={[[T`240`, wf(scene, 5, 'fifteen')], [T`- 15`, wf(scene, 5, 'fifteen') + 2]]} />
      <EqSplit x={960} y={440} center size={72} parts={[[W('15 groups'), wf(scene, 6, 'fifteen')], [W('never counted'), wf(scene, 6, 'never')]]} lastColor={RED} />
      <Brace s0={0} s1={3} start={tB} color={RED} text="2 full pairs" />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t: [number, number, number] }> = ({ x, y, w, sz, t }) => (
  <>
    <Card x={x} y={y} w={w} h={sz * 3.8} start={0} color="#cfd4e2" />
    <EqSplit x={x + 40} y={y + 24} size={sz * 1.3} color={INK} parts={[[W('7 pairs of twins,'), t[0]], [W('14 kids.'), t[1]]]} />
    <EqSplit x={x + 40} y={y + 24 + sz * 1.5} size={sz * 1.3} color={INK} parts={[[W('How many ways to pick 4 with exactly one pair?'), t[2]]]} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={800} y={645} start={0} color={GRN} size={48}>Your turn!</Chip>
    <Board n={7} />
    <VCard x={60} y={320} w={1800} sz={50} t={[wf(scene, 0, 'seven'), wf(scene, 0, 'fourteen'), wf(scene, 1, 'how')]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={800} y={645} start={0} color={GRN} size={48}>Your turn!</Chip>
    <Board n={7} />
    <VCard x={60} y={320} w={1240} sz={50} t={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const full = wf(scene, 0, 'full');
  return (
    <>
      <Board n={7} moves={[[0, 0, full], [1, 1, full + 6], [2, 2, wf(scene, 2, 'twin')], [4, 3, wf(scene, 2, 'each')]]} dim={[[0, wf(scene, 0, 'leaves'), INF]]} />
      <Label x={960} y={345} start={wf(scene, 0, 'seven')} end={L[1] + 24} size={84} weight={900} color={GRN}>7 choices</Label>
      <Label x={960} y={455} start={wf(scene, 0, 'six')} end={L[1] + 24} size={72} weight={900} color={VIO}>6 pairs left</Label>
      <EqSplit x={800} y={540} end={L[3]} size={72} parts={[[T`5`, wf(scene, 1, 'five')], [T`+ 4`, wf(scene, 1, 'four') - 3], [T`+ 3`, wf(scene, 1, 'three') - 3], [T`+ 2`, wf(scene, 1, 'two', 0, 0, 1) - 3], [T`+ 1`, wf(scene, 1, 'one') - 3], [T`= 15`, wf(scene, 1, 'fifteen')]]} />
      <EqSplit x={800} y={632} end={L[3] + 40} size={76} parts={[[T`2 \times 2`, wf(scene, 2, 'two')], [T`= 4`, wf(scene, 2, 'four')]]} />
      <EqSplit x={800} y={724} end={L[3] + 40} size={76} parts={[[T`15 \times 4`, wf(scene, 2, 'fifteen')], [T`= 60`, wf(scene, 2, 'sixty')]]} />
      <EqSplit x={800} y={632} size={72} parts={[[T`12 \times 10`, wf(scene, 3, 'twelve')], [T`\div 2`, wf(scene, 3, 'cut')], [T`= 60`, wf(scene, 3, 'sixty')]]} />
      <Dot x={1560} y={690} value="✓" start={wf(scene, 3, 'sixty')} color={OK} size={110} />
      <EqSplit x={800} y={724} size={76} parts={[[T`7`, wf(scene, 4, 'seven')], [T`\times`, wf(scene, 4, 'times')], [T`60`, wf(scene, 4, 'sixty')], [T`= 420`, L[5] + 2]]} lastColor={OK} />
      <Badge x={1500} y={440} value="420" start={L[5] + 2} size={230} />
      <Confetti x={1500} y={440} start={L[5] + 2} seed={9} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t0 = wf(scene, 0, 'special');
  const rest = wf(scene, 0, 'rest');
  const moves: Mv[] = [[0, 0, t0], [1, 1, t0 + 8], [2, 2, rest], [4, 3, rest + 10]];
  return (
    <>
      <Board n={6} moves={moves} />
      <Brace s0={0} s1={1} start={wf(scene, 0, 'special pair', 1)} text="full pair" />
      <Brace s0={2} s1={3} start={rest} color={VIO} text="two singles" />
      <Label x={TX(1.5)} y={TY - 52} start={wf(scene, 1, 'multiply')} size={84} weight={900} color={OK}>×</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): six coloured pairs above a tray of 4 empty "?" slots. No numbers, no filled slot.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Just one', <span key="u" style={{ color: RED }}>match?</span>]}>
    <svg width={632} height={492} viewBox="-6 -6 632 492">
      {range0(6).map((i) => {
        const x = (i % 3) * 215, y = Math.floor(i / 3) * 140;
        return (
          <g key={i}>
            <rect x={x} y={y} width={190} height={120} rx={26} fill="#fff" stroke="#cfd4e2" strokeWidth={5} />
            <Kid x={x + 55} y={y + 60} r={36} p={i} t={0} />
            <Kid x={x + 135} y={y + 60} r={36} p={i} t={1} />
          </g>
        );
      })}
      <rect x={0} y={310} width={620} height={160} rx={34} fill="#fff" stroke="#cfd4e2" strokeWidth={5} />
      {range0(4).map((i) => (
        <g key={i}>
          <circle cx={80 + i * 153} cy={390} r={52} fill="#f6f7fb" stroke="#b8bfd2" strokeWidth={6} strokeDasharray="12 9" />
          <text x={80 + i * 153} y={396} textAnchor="middle" dominantBaseline="central" fontSize={70} fontWeight={900} fill={MET}>?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
