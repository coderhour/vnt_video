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

export const SLUG = '2026-12-01-flipped-decimal-twins';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const BT = 'rgba(12, 194, 129, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of a word in line i (words.json = whisper words snapped to the WAV). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [t, f] of ws) {
    if (t === word && seen++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const k = ws.findIndex(([t]) => t === after);
    if (k < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
    cur = k + 1;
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const A_ = vc('A');
const B_ = vc('B');
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, start, end = INF,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? Math.min(...parts.map((p) => p[1]));
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A fraction with its own timing for numerator and denominator. */
const Frac: React.FC<{ num: React.ReactNode; den: React.ReactNode; numAt: number; denAt?: number; size?: number; color?: string }> = ({ num, den, numAt, denAt, size = 72, color = C.ink }) => {
  const f = useCurrentFrame();
  const d = denAt ?? numAt;
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', fontSize: size, fontWeight: 800, color, lineHeight: 1.12, verticalAlign: 'middle' }}>
      <span style={{ padding: '0 10px', opacity: ease(f, numAt, 8) }}>{num}</span>
      <span style={{ alignSelf: 'stretch', height: 6, borderRadius: 3, background: color, opacity: ease(f, Math.min(numAt, d), 8) }} />
      <span style={{ padding: '0 10px', opacity: ease(f, d, 8) }}>{den}</span>
    </span>
  );
};
/** A two-digit number box (A and B are digits here, not a product). */
const NumBox: React.FC<{ a: string; b: string; size?: number }> = ({ a, b, size = 72 }) => (
  <span style={{ display: 'inline-flex', gap: 4, border: '5px solid #cfd4e2', background: '#fff', borderRadius: 16, padding: '0 14px', fontSize: size, fontWeight: 900, fontStyle: 'italic', lineHeight: 1.15 }}>
    <span style={{ color: VIO }}>{a}</span>
    <span style={{ color: a === b ? VIO : GRN }}>{b}</span>
  </span>
);
const Tx: React.FC<{ t: string; size?: number; color?: string }> = ({ t, size = 72, color }) => <Tex tex={t} size={size} color={color} />;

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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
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

const CheckMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- the decimal strips ----------
const TW = 100, TH = 112, TG = 8, PW = 124, PL = 70, EW = 84, PITCH = 124;
const kindStyle = (k: string) =>
  k === 'A' ? { bg: VT, fg: VIO, bd: VIO, it: true } : k === 'B' ? { bg: BT, fg: GRN, bd: GRN, it: true } : { bg: NEU, fg: C.ink, bd: '#cfd4e2', it: false };

/** "0." + digit tiles + "…". Letters A / B are coloured tiles; `q` turns them into "?"; `hl` rings one kind in amber. */
const TileRow: React.FC<{ tiles: string; prefix?: string; ell?: boolean; q?: boolean; hl?: string; pulse?: number }> = ({ tiles, prefix = '0.', ell = true, q = false, hl, pulse }) => {
  const f = useCurrentFrame();
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 22)));
  return (
    <div style={{ display: 'flex', alignItems: 'center', height: TH, whiteSpace: 'nowrap' }}>
      <div style={{ width: PW, fontSize: 88, fontWeight: 900, textAlign: 'right', paddingRight: 14 }}>{prefix}</div>
      {tiles.split('').map((t, i) => {
        const st = kindStyle(t);
        const letter = t === 'A' || t === 'B';
        const ring = hl === t;
        return (
          <div key={i} style={{ width: TW, height: TH, marginRight: TG, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900,
            background: st.bg, color: st.fg, fontStyle: st.it ? 'italic' : 'normal', border: `6px solid ${ring ? AMB : st.bd}`, transform: `scale(${1 + 0.12 * pl})`, boxShadow: ring ? `0 0 16px ${AMB}` : 'none' }}>
            {q && letter ? '?' : t}
          </div>
        );
      })}
      {ell && <div style={{ width: EW, fontSize: 80, fontWeight: 900, marginTop: 20 }}>…</div>}
    </div>
  );
};
const rowW = (n: number) => PW + n * (TW + TG) + EW;

/** Top strip, "+" and bottom strip, a rule, then (optionally) the sum strip. Everything appears at its own frame. */
const Stack: React.FC<{
  cx: number; y: number; scale?: number; top?: string; bot?: string; sum?: string; sumPrefix?: string; prefix?: string;
  topAt?: number; botAt?: number; sumAt?: number; end?: number; qAt?: number; pulseAt?: number; flipAt?: number; cols?: number[]; hl?: string; hlAt?: number;
}> = ({ cx, y, scale = 1, top = 'ABABABAB', bot = 'BABABABA', sum, sumPrefix = '0.', prefix = '0.', topAt = 0, botAt = 0, sumAt = INF, end = INF, qAt = INF, pulseAt, flipAt = INF, cols = [], hl, hlAt = INF }) => {
  const f = useCurrentFrame();
  if (f < topAt || f >= end) return null;
  const n = top.length;
  const Wd = PL + rowW(n);
  const H = 2 * PITCH + 14 + TH;
  const q = f >= qAt;
  const ring = f >= hlAt ? hl : undefined;
  const sp = (s: number): React.CSSProperties => ({ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 12)) * 16}px)` });
  const fl = ease(f, flipAt, 18);
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, height: H, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, topAt, 8) * (1 - ease(f, end - 7, 7)) }}>
      {cols.map((s, i) => f >= s && (
        <div key={i} style={{ position: 'absolute', left: PL + PW + i * (TW + TG) - 8, top: -10, width: TW + 8 + 4, height: 2 * PITCH - 2, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 26, background: 'rgba(245,159,10,0.08)', opacity: ease(f, s, 8) }} />
      ))}
      <div style={{ position: 'absolute', left: PL, top: 0 }}><TileRow tiles={top} prefix={prefix} q={q} hl={ring} /></div>
      <div style={{ position: 'absolute', left: PL, top: PITCH, ...sp(botAt) }}><TileRow tiles={bot} prefix={prefix} q={q} hl={ring} /></div>
      <div style={{ position: 'absolute', left: 0, top: PITCH + 4, fontSize: 96, fontWeight: 900, ...sp(botAt) }}>+</div>
      {sum !== undefined && (
        <>
          <div style={{ position: 'absolute', left: PL, top: 2 * PITCH - 4, width: Wd - PL, height: 8, borderRadius: 4, background: C.ink, opacity: ease(f, sumAt, 10) }} />
          <div style={{ position: 'absolute', left: PL, top: 2 * PITCH + 14, ...sp(sumAt) }}><TileRow tiles={sum} prefix={sumPrefix} pulse={pulseAt} /></div>
        </>
      )}
      {flipAt < INF && (
        <svg style={{ position: 'absolute', left: Wd + 4, top: 40, opacity: fl, overflow: 'visible' }} width={170} height={200} viewBox="0 0 170 200">
          <path d="M6 30 C 120 30, 120 170, 20 170" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="420" strokeDashoffset={420 * (1 - fl)} />
          <path d="M44 138 L16 170 L52 190" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={fl} />
          <text x={96} y={108} fontSize={56} fontWeight={900} fill={VIO}>flip</text>
        </svg>
      )}
    </div>
  );
};

// ---------- question card and the five value chips (no letters: A and B are the puzzle's digits) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const ab = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 150, w, sz = 50, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  const tx = 56;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      The {mk(m1, <>digits <V>a</V> and <V>b</V></>)} satisfy{' '}
      {mk(m2, <Tex tex={T`0.\overline{${ab('ab')}}`} size={tx} />)} + {mk(m3, <Tex tex={T`0.\overline{${ab('ba')}}`} size={tx} />)} = {mk(m4, <Tex tex={T`0.\overline{7}`} size={tx} />)}. How many {mk(m5, 'ordered pairs')}{' '}
      <Tex tex={T`(${ab('a')}, ${ab('b')})`} size={tx} /> are possible? (The digits may be 0.)
    </div>
  );
};
const CH = ['4', '6', '7', '8', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- pair table (A | B) ----------
const TY = (k: number) => 245 + k * 64;
const PairTable: React.FC<{ x: number; pairs: [string, string][]; aAt: number[]; bAt: number[]; head?: number; glow?: Record<number, number>; pulses?: number[]; red?: number[]; end?: number; rowEnd?: Record<number, number> }> = ({ x, pairs, aAt, bAt, head = 0, glow = {}, pulses = [], red = [], end = INF, rowEnd = {} }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cell = (k: number, col: number, v: string, s: number) => {
    if (f < s || f >= (rowEnd[k] ?? INF)) return null;
    const isRed = red.includes(k);
    const pl = pulses[k] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[k]) / 18)));
    const g = glow[k] !== undefined && f >= glow[k];
    return (
      <div key={`${k}-${col}`} style={{ position: 'absolute', left: x + col * 150, top: TY(k), width: 130, height: 58, boxSizing: 'border-box', borderRadius: 14, background: isRed ? '#fff' : col === 0 ? VT : BT, border: `4px solid ${isRed ? RED : g ? AMB : col === 0 ? VIO : GRN}`, color: isRed ? RED : col === 0 ? VIO : GRN,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, fontStyle: 'italic', lineHeight: 1, opacity: ease(f, s, 6) * (1 - ease(f, end - 7, 7)) * (1 - ease(f, (rowEnd[k] ?? INF) - 8, 8)), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px) scale(${1 + 0.14 * pl})`, boxShadow: g ? `0 0 14px ${AMB}` : 'none' }}>
        {v}
      </div>
    );
  };
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 170, width: 280, display: 'flex', fontSize: 56, fontWeight: 900, fontStyle: 'italic', opacity: ease(f, head, 8) }}>
        <span style={{ width: 150, textAlign: 'center', color: VIO, marginLeft: -20 }}>A</span>
        <span style={{ width: 130, textAlign: 'center', color: GRN, marginLeft: 20 }}>B</span>
      </div>
      {pairs.map(([a, b], k) => (
        <div key={k}>
          {cell(k, 0, a, aAt[k])}
          {cell(k, 1, b, bAt[k])}
        </div>
      ))}
    </>
  );
};

// ---------- a decimal row with aligned points: label, integer part, ".tail" ----------
const DecRow: React.FC<{ x: number; y: number; label: string; intp: string; tail: string; labelAt: number; numAt: number; fadeTailAt?: number }> = ({ x, y, label, intp, tail, labelAt, numAt, fadeTailAt = INF }) => {
  const f = useCurrentFrame();
  const fade = ease(f, fadeTailAt, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', fontSize: 72, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
      <div style={{ width: 300, textAlign: 'right', paddingRight: 24, opacity: ease(f, labelAt, 8) }}><Tex tex={label} size={72} /></div>
      <div style={{ width: 130, textAlign: 'right', opacity: ease(f, numAt, 8) }}>{intp}</div>
      <div style={{ opacity: ease(f, numAt, 8) }}>.</div>
      <div style={{ color: GRN, opacity: ease(f, numAt, 8) * (1 - 0.7 * fade), width: 380, letterSpacing: 2 }}>{tail}</div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (word: string, nth = 0) => wd(scene, 0, word, nth);
  return (
    <>
      <Stack cx={900} y={190} top="ABABABAB" bot="BABABABA" sum="77777777" topAt={4} botAt={w('flips')} sumAt={w('gets')} pulseAt={w('sevens')} flipAt={w('flips', 0, 12)} qAt={w('which')} />
      <Chip x={90} y={250} start={0} color={VIO} soft size={56}>Ingrid</Chip>
      <Label x={900} y={640} start={w('which')} size={96} weight={900} color={VIO}>Which digits?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 3, 'four'), wd(scene, 3, 'six'), wd(scene, 3, 'seven'), wd(scene, 3, 'eight'), wd(scene, 3, 'sixteen')];
  return (
    <>
      <Stack cx={960} y={190 - 70 * k} scale={1 - 0.4 * k} top="ABABABAB" bot="BABABABA" sum="77777777" sumAt={0} />
      <QCard y={400} w={1800} sz={50} m1={wd(scene, 1, 'digits')} m2={wd(scene, 2, 'zero')} m3={wd(scene, 2, 'zero', 1)} m4={wd(scene, 2, 'zero', 2)} m5={wd(scene, 3, 'ordered')} />
      <ChoiceRow x={80} y={690} size={60} start={6} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const zero = wd(scene, 1, 'zero');
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={400} size={50} />
      <Chip x={100} y={520} start={w(0, 'matters')} color={VIO} soft size={52}>order matters</Chip>
      <EqSplit x={100} y={620} size={60} parts={[[T`A = 1,\ B =`, w(0, 'one')], [T`2`, w(0, 'two')]]} />
      <Label x={620} y={625} start={w(0, 'different')} size={64} color={RED}>≠</Label>
      <EqSplit x={720} y={620} size={60} parts={[[T`A = 2,\ B =`, w(0, 'two', 1)], [T`1`, w(0, 'one', 1)]]} />
      <Chip x={100} y={745} start={zero} color={GRN} soft size={52}>either digit may be 0</Chip>
      <Win from={w(1, 'zero', 1)}>
        <div style={{ position: 'absolute', left: 840, top: 735, transform: 'scale(0.78)', transformOrigin: '0 0' }}><TileRow tiles="0303" prefix="0." /></div>
      </Win>
      <Label x={1490} y={752} center={false} start={w(1, 'three')} size={52} color={VIO}>A = 0, B = 3</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: fractions ----------
const Fraction: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const cancel = w(2, 'cancel');
  return (
    <>
      <Label x={960} y={135} start={w(0, 'fraction') - 20} size={64} weight={900}>repeating decimal → fraction</Label>
      <Win from={0} to={L3}>
        <DecRow x={310} y={240} label="N =" intp="0" tail="252525…" labelAt={w(1, 'n')} numAt={w(1, 'zero')} fadeTailAt={cancel} />
        <DecRow x={310} y={340} label="100N =" intp="25" tail="252525…" labelAt={w(1, 'hundred')} numAt={w(1, 'twenty-five', 0, -4)} fadeTailAt={cancel} />
        <div style={{ position: 'absolute', left: 340, top: 450, width: 820 * ease(f, w(2, 'subtract'), 14), height: 8, borderRadius: 4, background: C.ink }} />
        <Chip x={1230} y={330} start={w(2, 'subtract')} color={VIO} soft size={52}>subtract</Chip>
        <Strike x={760} y={290} w={380} start={cancel} color={MET} />
        <Strike x={760} y={390} w={380} start={cancel + 4} color={MET} />
        <Label x={1330} y={440} start={cancel} size={52} color={MET}>tails cancel</Label>
        <EqSplit x={570} y={480} size={72} parts={[[T`99N =`, w(2, 'ninety-nine')], [T`25`, w(2, 'twenty-five')]]} />
        <EqSplit x={570} y={600} size={72} parts={[[T`N =`, w(2, 'n', 1)], [<Frac key="f" num="25" den="99" numAt={w(2, 'twenty-five', 1)} denAt={w(2, 'ninety-nine', 1)} />, w(2, 'twenty-five', 1)]]} />
      </Win>
      <Win from={L3}>
        <EqSplit x={330} y={290} size={80} parts={[[T`0.\overline{${A_}${B_}} =`, w(3, 'zero')], [<Frac key="g" num={<NumBox a="A" b="B" />} den="99" numAt={w(3, 'a', 1)} denAt={w(3, 'ninety-nine')} size={80} />, w(3, 'a', 1)]]} />
        <Label x={960} y={560} start={w(3, 'number')} size={56}>AB is a 2-digit number, not A × B</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: add ----------
const Add: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L2 = at(scene, 2), L4 = at(scene, 4);
    return (
    <>
      {/* L1 */}
      <Win from={0} to={L2}>
        <EqSplit x={300} y={190} size={68} parts={[[<NumBox key="a" a="A" b="B" size={64} />, w(0, 'a')], [T`= 10${A_} + ${B_}`, w(0, 'ten')]]} />
        <EqSplit x={300} y={295} size={68} parts={[[<NumBox key="b" a="B" b="A" size={64} />, w(0, 'b', 1)], [T`= 10${B_} + ${A_}`, w(0, 'ten', 1)]]} />
        {/* L2 */}
        <EqSplit x={100} y={410} size={60} parts={[[T`(10${A_} + ${B_}) + (10${B_} + ${A_}) =`, w(1, 'add')], [T`11${A_} + 11${B_}`, w(1, 'eleven')]]} />
        <EqSplit x={100} y={510} size={60} parts={[[T`11${A_} + 11${B_} =`, w(1, 'that\'s')], [T`11(${A_} + ${B_})`, w(1, 'times')]]} />
        <EqSplit x={100} y={620} size={64} parts={[[T`0.\overline{${A_}${B_}} + 0.\overline{${B_}${A_}} =`, w(1, 'all')], [<Frac key="h" num={<Tex tex={T`11(${A_} + ${B_})`} size={64} />} den="99" numAt={w(1, 'all')} denAt={w(1, 'ninety-nine')} size={64} />, w(1, 'all')]]} />
      </Win>
      {/* L3 + L4 */}
      <Win from={L2} to={L4}>
        <EqSplit x={160} y={190} size={72} parts={[[T`M = 0.\overline{7} =`, w(2, 'zero')], [<Frac key="i" num="7" den="9" numAt={w(2, 'seven', 1)} denAt={w(2, 'nine')} />, w(2, 'seven', 1)]]} />
        <Chip x={1050} y={150} start={w(2, 'times')} color={VIO} soft size={52}>×10 trick</Chip>
        <EqSplit x={1050} y={250} size={64} parts={[[T`10M = 7.777\ldots`, w(2, 'ten')]]} />
        <EqSplit x={1050} y={350} size={64} parts={[[T`9M = 7`, w(2, 'becomes')]]} />
        {/* the x11 step */}
        <div style={{ position: 'absolute', left: 520, top: 500, display: 'flex', alignItems: 'center', gap: 30 }}>
          <div style={{ width: 150, display: 'flex', justifyContent: 'center' }}><Frac num="7" den="9" numAt={w(3, 'seven')} denAt={w(3, 'nine')} size={84} /></div>
          <EqEq at={w(3, 'is')} />
          <div style={{ width: 200, display: 'flex', justifyContent: 'center' }}><Frac num="77" den="99" numAt={w(3, 'seventy-seven')} denAt={w(3, 'ninety-nine', 1)} size={84} /></div>
        </div>
        <MulArrow x1={595} x2={905} y={500} top start={w(3, 'scale')} />
        <MulArrow x1={595} x2={905} y={722} start={w(3, 'scale', 0, 8)} />
      </Win>
      {/* L5 */}
      <Win from={L4}>
        <EqSplit x={380} y={210} size={84} parts={[[T`11(${A_} + ${B_}) =`, w(4, 'eleven')], [T`77`, w(4, 'seventy-seven')]]} />
        <Chip x={380} y={350} start={w(4, 'divide')} color={VIO} soft size={60}>÷ 11</Chip>
        <EqSplit x={380} y={470} size={120} lastColor={OK} parts={[[T`${A_} + ${B_} =`, w(4, 'digits')], [T`7`, w(4, 'seven', 0)]]} />
        <PopRing x={990} y={550} start={w(4, 'seven')} />
      </Win>
    </>
  );
};

const EqEq: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return <span style={{ width: 70, textAlign: 'center', fontSize: 80, fontWeight: 800, opacity: ease(f, at, 8) }}>=</span>;
};
const MulArrow: React.FC<{ x1: number; x2: number; y: number; start: number; top?: boolean }> = ({ x1, x2, y, start, top = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  const dy = top ? -70 : 70;
  const mid = (x1 + x2) / 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p, overflow: 'visible' }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} Q ${mid} ${y + dy * 1.6} ${x2} ${y}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="800" strokeDashoffset={800 * (1 - p)} />
      <path d={`M ${x2 - 20} ${y + (top ? -26 : 26)} L ${x2} ${y} L ${x2 - 34} ${y + (top ? -4 : 4)}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={mid} y={y + dy * 0.8 + (top ? -22 : 56)} fontSize={56} fontWeight={900} fill={VIO} textAnchor="middle">×11</text>
    </svg>
  );
};
const PopRing: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 30) return null;
  const r = 40 + t * 9;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: `8px solid ${OK}`, opacity: 1 - t / 30 }} />;
};

// ---------- solution 1: list ----------
const LIST: [string, string][] = [['0', '7'], ['1', '6'], ['2', '5'], ['3', '4'], ['4', '3'], ['5', '2'], ['6', '1'], ['7', '0'], ['8', '−1']];
const List: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const s0 = sq(scene, 0, 'zero seven one six two five three four', 'start');
  const s1 = sq(scene, 1, 'four three five two six one seven zero');
  const aAt = [s0[0], s0[2], s0[4], s0[6], s1[0], s1[2], s1[4], s1[6], w(2, 'eight')];
  const bAt = [s0[1], s0[3], s0[5], s0[7], s1[1], s1[3], s1[5], s1[7], w(2, 'minus')];
  const end = lineEnd(scene, 5);
  const works = w(3, 'works');
  return (
    <>
      <PairTable x={170} pairs={LIST} aAt={aAt} bAt={bAt} head={w(0, 'list')} glow={{ 2: w(3, 'twenty-five') }} red={[8]} rowEnd={{ 8: L4 }} pulses={Array.from({ length: 8 }, (_, k) => L4 + k * 9)} />
      <Label x={470} y={TY(8) + 2} center={false} start={w(2, 'not')} end={L4} size={52} color={RED}>not a digit</Label>
      <Strike x={160} y={TY(8) + 28} w={280} start={w(2, 'stop')} end={L4} />
      <ChoiceRow x={1000} y={170} size={60} greenAt={end} />
      <EqSplit x={900} y={330} size={72} parts={[[T`25 + 52 =`, w(3, 'twenty-five')], [T`77`, w(3, 'seventy-seven')]]} />
      <CheckMark x={900} y={450} start={works} />
      <Label x={985} y={452} center={false} start={works} size={56} color={OK}>It works!</Label>
      <Confetti x={1450} y={640} start={end} seed={8} />
      <Badge x={1450} y={640} value="8" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: columns ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L3 = at(scene, 3), L5 = at(scene, 5);
  const cols = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => w(0, 'every') + i * 4);
  const mv = ease(f, L3, 14);
  return (
    <>
      <Stack cx={520} y={130} scale={0.8} top="ABABABAB" bot="BABABABA" topAt={w(0, 'stack', 0, -6)} botAt={w(0, 'stack', 0, 4)} cols={cols} hl={f < w(2, 'the') ? 'A' : 'B'} hlAt={w(1, 'a\'s')} end={INF} />
      {/* A strip and B strip lifted out */}
      <Win from={w(1, 'a\'s')} to={L3}>
        <div style={{ position: 'absolute', left: 120, top: 390, transform: 'scale(0.8)', transformOrigin: '0 0' }}><TileRow tiles="AAAAAAAA" prefix="0." /></div>
        <Label x={90} y={500} center={false} start={w(1, 'one')} size={52} color={VIO}>one A in every place</Label>
      </Win>
      <Win from={w(2, 'the')} to={L3}>
        <div style={{ position: 'absolute', left: 120, top: 580, transform: 'scale(0.8)', transformOrigin: '0 0' }}><TileRow tiles="BBBBBBBB" prefix="0." /></div>
      </Win>
      {/* equations on the right */}
      <EqSplit x={1090} y={150} end={L3} size={68} parts={[[T`${A_} \times`, w(1, 'times')], [T`0.111\ldots`, w(1, 'zero')]]} />
      <EqSplit x={1090} y={270} end={L3} size={68} parts={[[T`${B_} \times`, w(2, 'b\'s', 0, 4)], [T`0.111\ldots`, w(2, 'same')]]} />
      <div style={{ position: 'absolute', left: 1090, top: 390 - mv * 240, opacity: 1 }}>
        <EqSplit x={0} y={0} size={68} parts={[[T`(${A_} + ${B_}) \times`, w(2, 'a')], [T`0.111\ldots`, w(2, 'zero')]]} />
      </div>
      <EqSplit x={1090} y={270} size={68} parts={[[T`0.111\ldots =`, w(3, 'zero')], [<Frac key="n" num="1" den="9" numAt={w(3, 'one', 1)} denAt={w(3, 'nine')} size={68} />, w(3, 'one', 1)]]} />
      <EqSplit x={1090} y={410} size={68} parts={[[W('sum ='), w(3, 'sum', 0, 0)], [<Frac key="o" num={<Tex tex={T`${A_} + ${B_}`} size={68} />} den="9" numAt={w(3, 'a')} denAt={w(3, 'ninths')} size={68} />, w(3, 'a')]]} />
      <EqSplit x={1090} y={590} end={L5} size={68} parts={[[T`0.777\ldots =`, w(4, 'zero')], [<Frac key="p" num="7" den="9" numAt={w(4, 'seven', 1)} denAt={w(4, 'ninths')} size={68} />, w(4, 'seven', 1)]]} />
      <EqSplit x={1090} y={735} end={L5} size={72} lastColor={OK} parts={[[T`${A_} + ${B_} =`, w(4, 'digits')], [T`7`, w(4, 'seven', 2)]]} />
      <Win from={L5}>
        <Label x={520} y={430} start={w(5, 'whenever')} size={60} weight={900} color={VIO}>When to use it</Label>
        <Chip x={520} y={540} center start={w(5, 'flipped')} color={VIO} soft size={56}>flipped digits line up</Chip>
        <Chip x={520} y={650} center start={w(5, 'add')} color={GRN} size={56}>add down the columns</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const RAIL = ['4', '6', '7', '16'];
const Rail: React.FC<{ active: [number, number][]; struck: Record<number, number> }> = ({ active, struck }) => {
  const f = useCurrentFrame();
  const L = RAIL.map((_, i) => {
    const a = active[i];
    return f >= a[0] && f < a[1];
  });
  return (
    <>
      {RAIL.map((v, i) => {
        const on = L[i];
        const done = f >= active[i][1];
        const x = 50, y = 150 + i * 170;
        const sk = struck[i] !== undefined && f >= struck[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 190, height: 130, boxSizing: 'border-box', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, background: '#fff', color: RED, border: `${on ? 8 : 5}px solid ${RED}`, opacity: on ? 1 : done ? 0.4 : 0.22, boxShadow: on ? '0 8px 24px rgba(239,67,67,0.25)' : 'none', transform: `scale(${on ? 1.05 : 1})` }}>
            {v}
            {sk && <div style={{ position: 'absolute', left: 14, top: 58, width: 162 * ease(f, struck[i], 10), height: 12, borderRadius: 6, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
    </>
  );
};
const CardBox: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: 290, top: 130, width: 1590, height: 710, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)) }} />;
};
const PairChip: React.FC<{ tex: string; x: number; y: number; start: number; end?: number; hot?: boolean; tint?: string }> = ({ tex, x, y, start, end = INF, hot = false, tint }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, boxSizing: 'border-box', background: hot ? 'rgba(245,159,10,0.15)' : tint ?? '#f6f7fb', border: `5px solid ${hot ? AMB : '#cfd4e2'}`, borderRadius: 20, padding: '2px 22px', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={64} />
    </div>
  );
};
const CX = (k: number) => 350 + (k % 4) * 360;
const CY = (k: number, y0: number) => y0 + Math.floor(k / 4) * 100;
const PAIRS8 = [[0, 7], [1, 6], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1], [7, 0]];
const pt = (a: number, b: number) => T`(${a},\ ${b})`;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L = (i: number) => at(scene, i);
  const act: [number, number][] = [[L(0), L(2)], [L(2), L(4)], [L(4), L(5)], [L(5), INF]];
  const unord = sq(scene, 0, 'zero one two three', 'order').map((s, i) => s - 0 * i);
  void f;
  return (
    <>
      <Rail active={act} struck={{ 0: w(1, 'decimals', 0, 10), 1: w(3, 'sevens', 0, 10), 2: w(4, 'zero', 1, 6), 3: w(6, 'gives') }} />
      {/* ---- 4: ignoring order ---- */}
      <CardBox from={L(0)} to={L(2)} />
      <Win from={L(0)} to={L(2)}>
        <Label x={360} y={165} center={false} start={w(0, 'ignoring')} size={52} color={RED}>ignoring order</Label>
        {[[0, 7], [1, 6], [2, 5], [3, 4]].map(([a, b], i) => (
          <PairChip key={i} tex={T`\{${a},\ ${b}\}`} x={360 + i * 270} y={250} start={unord[i]} />
        ))}
        <PairChip tex={pt(2, 5)} x={400} y={400} start={w(1, 'two')} />
        <PairChip tex={pt(5, 2)} x={1050} y={400} start={w(1, 'five', 1)} />
        <div style={{ position: 'absolute', left: 400, top: 510, transform: 'scale(0.9)', transformOrigin: '0 0', opacity: ease(f, w(1, 'make'), 10) }}><TileRow tiles="2525" /></div>
        <div style={{ position: 'absolute', left: 1050, top: 510, transform: 'scale(0.9)', transformOrigin: '0 0', opacity: ease(f, w(1, 'make'), 10) }}><TileRow tiles="5252" /></div>
        <Label x={960} y={700} start={w(1, 'different')} size={72} weight={900} color={RED}>different!</Label>
      </Win>
      {/* ---- 6: no zeros ---- */}
      <CardBox from={L(2)} to={L(4)} />
      <Win from={L(2)} to={L(4)}>
        <Label x={360} y={165} center={false} start={w(2, 'keeping')} size={52} color={RED}>zeros banned?</Label>
        {PAIRS8.map(([a, b], k) => (
          <PairChip key={k} tex={pt(a, b)} x={CX(k)} y={CY(k, 250)} start={L(2) + 4} />
        ))}
        <Strike x={CX(0) - 6} y={CY(0, 250) + 44} w={250} start={w(2, 'zero', 1)} end={w(3, 'really')} />
        <Strike x={CX(7) - 6} y={CY(7, 250) + 44} w={250} start={w(2, 'zero', 2)} end={w(3, 'really')} />
        <Stack cx={900} y={500} scale={0.7} top="0707" bot="7070" sum="7777" sumPrefix="0." topAt={w(3, 'zero')} botAt={w(3, 'plus')} sumAt={w(3, 'really')} pulseAt={w(3, 'sevens')} />
        <CheckMark x={1330} y={640} start={w(3, 'sevens')} size={96} />
        <Label x={1450} y={650} center={false} start={w(3, 'sevens')} size={52} color={OK}>all sevens</Label>
      </Win>
      {/* ---- 7: A is not zero ---- */}
      <CardBox from={L(4)} to={L(5)} />
      <Win from={L(4)} to={L(5)}>
        <Label x={360} y={165} center={false} start={w(4, 'banning')} end={w(4, 'either')} size={52} color={RED}>A ≠ 0 ?</Label>
        {PAIRS8.map(([a, b], k) => (
          <PairChip key={k} tex={pt(a, b)} x={CX(k)} y={CY(k, 250)} start={L(4) + 4} hot={k === 0 && f >= w(4, 'either')} />
        ))}
        <Strike x={CX(0) - 6} y={CY(0, 250) + 44} w={250} start={w(4, 'zero')} end={w(4, 'either')} />
        <Chip x={360} y={520} start={w(4, 'either')} color={OK} size={64}>either digit may be 0</Chip>
      </Win>
      {/* ---- 16: flip again ---- */}
      <CardBox from={L(5)} to={INF} />
      <Win from={L(5)}>
        <EqSplit x={420} y={180} size={104} parts={[[T`2 \times 8`, w(5, 'doubled')], [T`= 16`, w(5, 'eight')]]} />
        <Label x={420} y={340} center={false} start={w(5, 'flipping')} size={60} color={RED}>flip every pair again?</Label>
        <Strike x={410} y={382} w={700} start={w(6, 'but')} />
        {PAIRS8.map(([a, b], k) => (
          <PairChip key={k} tex={pt(a, b)} x={CX(k)} y={CY(k, 480)} start={w(6, 'list')}
            hot={(k === 3 && f >= w(6, 'three')) || (k === 4 && f >= w(6, 'four', 0, 20))} />
        ))}
        <FlipArrow start={w(6, 'four', 0, 20)} />
      </Win>
    </>
  );
};
const FlipArrow: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  // (3,4) is chip 3 (row 0, col 3); (4,3) is chip 4 (row 1, col 0): swing under row 1 from one to the other
  const sx = CX(3) + 250, sy = CY(3, 480) + 30, x4 = CX(4) + 100, y4 = CY(4, 480) + 92;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p, overflow: 'visible' }} width={1920} height={1080}>
      <path d={`M ${sx} ${sy} C ${sx + 90} ${sy + 260}, ${x4 - 60} ${y4 + 160}, ${x4} ${y4 + 8}`} stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={`M ${x4 - 26} ${y4 + 40} L ${x4} ${y4 + 6} L ${x4 + 26} ${y4 + 40}`} stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={1050} y={y4 + 130} fontSize={56} fontWeight={900} fill={AMB} textAnchor="middle">flip</text>
    </svg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Stack cx={960} y={210} top="ABABABAB" bot="BABABABA" sum="33333333" sumPrefix="1." topAt={w(0, 'same', 0, -10)} botAt={w(0, 'decimals')} sumAt={w(1, 'one')} />
      <Chip x={960} y={700} center start={w(1, 'how')} color={VIO} soft size={64}>How many ordered pairs?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 240, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.5 }}>
      <Tex tex={T`0.\overline{${ab('ab')}} + 0.\overline{${ab('ba')}} = 1.\overline{3}`} size={60} />
      <br />How many ordered pairs <Tex tex={T`(${ab('a')}, ${ab('b')})`} size={60} /> are possible?
    </div>
    <Stack cx={640} y={500} scale={0.62} top="ABAB" bot="BABA" sum="3333" sumPrefix="1." />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const end = lineEnd(scene, 5);
  const t = sq(scene, 3, 'three nine four eight five seven six six seven five eight four nine three');
  const rows: [string, string][] = [['3', '9'], ['4', '8'], ['5', '7'], ['6', '6'], ['7', '5'], ['8', '4'], ['9', '3']];
  const aAt = rows.map((_, k) => t[2 * k]);
  const bAt = rows.map((_, k) => t[2 * k + 1]);
  return (
    <>
      <EqSplit x={100} y={170} size={68} parts={[[W('sum ='), w(0, 'sum')], [<Frac key="a" num={<Tex tex={T`${A_} + ${B_}`} size={68} />} den="9" numAt={w(0, 'a')} denAt={w(0, 'ninths')} size={68} />, w(0, 'a')]]} />
      <EqSplit x={100} y={320} size={68} parts={[[T`1.333\ldots =`, w(1, 'one')], [T`1 +`, w(1, 'one', 1)], [<Frac key="b" num="3" den="9" numAt={w(1, 'three')} denAt={w(1, 'ninths')} size={68} />, w(1, 'three')]]} />
      <EqSplit x={100} y={460} size={68} parts={[
        [<Frac key="c" num="9" den="9" numAt={w(1, 'nine')} denAt={w(1, 'ninths', 1)} size={68} />, w(1, 'nine')],
        [T`+`, w(1, 'plus', 1)],
        [<Frac key="d" num="3" den="9" numAt={w(1, 'three', 1)} denAt={w(1, 'ninths', 2)} size={68} />, w(1, 'three', 1)],
        [T`=`, w(1, 'is', 1)],
        [<Frac key="e" num="12" den="9" numAt={w(1, 'twelve')} denAt={w(1, 'ninths', 3)} size={68} />, w(1, 'twelve')],
      ]} />
      <EqSplit x={100} y={620} size={92} lastColor={OK} parts={[[T`${A_} + ${B_} =`, w(2, 'digits')], [T`12`, w(2, 'twelve')]]} />
      <Chip x={100} y={745} start={w(2, 'digits', 1)} color={VIO} soft size={52} end={end}>B ≤ 9 → A ≥ 3</Chip>
      <Chip x={700} y={745} start={w(2, 'runs')} color={GRN} soft size={52} end={end}>A from 3 to 9</Chip>
      <PairTable x={1230} pairs={rows} aAt={aAt} bAt={bAt} head={at(scene, 3)} glow={{ 3: w(4, 'six') }} />
      <Chip x={1540} y={TY(3) - 3} start={w(4, 'counts')} color={OK} soft size={48}>repeats OK</Chip>
      <Confetti x={1000} y={470} start={end} seed={7} />
      <Badge x={1000} y={470} value="7" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <EqSplit x={120} y={170} size={76} parts={[[T`0.\overline{${A_}${B_}} =`, w(0, 'two')], [<Frac key="r" num={<NumBox a="A" b="B" size={72} />} den="99" numAt={w(0, 'two')} denAt={w(0, 'ninety-nine')} size={76} />, w(0, 'two')]]} />
      <Chip x={1000} y={230} start={w(0, 'ninety-nine')} color={VIO} soft size={56}>2 digits → 99</Chip>
      <EqSplit x={120} y={400} size={76} parts={[[T`0.\overline{7} =`, w(0, 'one')], [<Frac key="s" num="7" den="9" numAt={w(0, 'one')} denAt={w(0, 'nine')} size={76} />, w(0, 'one')]]} />
      <Chip x={1000} y={460} start={w(0, 'nine')} color={GRN} soft size={56}>1 digit → 9</Chip>
      <EqSplit x={120} y={640} size={68} parts={[[T`0.\overline{${A_}${B_}} + 0.\overline{${B_}${A_}} =`, w(1, 'flip')], [<Frac key="u" num={<Tex tex={T`${A_} + ${B_}`} size={68} />} den="9" numAt={w(1, 'a', 1)} denAt={w(1, 'ninths')} size={68} />, w(1, 'a', 1)]]} />
      <Chip x={1180} y={690} start={w(1, 'every')} color={AMB} soft size={52}>one A + one B each place</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Flip it, add it, catch you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-fraction': Fraction,
  'sol1-add': Add,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two flipped strips and the all-sevens sum. No answer, no choices.
const TT = 72, TTH = 96, TTG = 7;
const ThumbRow: React.FC<{ tiles: string; prefix?: string; q?: boolean }> = ({ tiles, prefix = '0.', q = false }) => (
  <div style={{ display: 'flex', alignItems: 'center', height: TTH }}>
    <div style={{ width: 84, fontSize: 70, fontWeight: 900, textAlign: 'right', paddingRight: 8 }}>{prefix}</div>
    {tiles.split('').map((t, i) => {
      const st = kindStyle(t);
      const letter = t === 'A' || t === 'B';
      return (
        <div key={i} style={{ width: TT, height: TTH, marginRight: TTG, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: st.bg, color: st.fg, fontStyle: letter ? 'italic' : 'normal', border: `5px solid ${st.bd}` }}>
          {q && letter ? '?' : t}
        </div>
      );
    })}
    <div style={{ fontSize: 64, fontWeight: 900, marginTop: 16 }}>…</div>
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Digits', <span key="u" style={{ color: RED }}>Work?</span>]}>
    <div style={{ position: 'relative', width: 640, display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 40 }}>
      <ThumbRow tiles="ABABAB" q />
      <div style={{ position: 'relative' }}>
        <ThumbRow tiles="BABABA" q />
        <div style={{ position: 'absolute', left: -36, top: 14, fontSize: 64, fontWeight: 900 }}>+</div>
      </div>
      <div style={{ height: 8, borderRadius: 4, background: C.ink, marginLeft: 0 }} />
      <ThumbRow tiles="777777" />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void gc;
