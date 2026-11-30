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

export const SLUG = '2026-11-29-seven-votes-clear-winner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const NAMES = ['Maya', 'Sam', 'Theo'];
const COLS = [GRN, VIO, AMB];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const nm = (k: number) => T`\textcolor{${COLS[k]}}{\textbf{${NAMES[k]}}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, start, end = INF,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? parts[0][1];
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Crown: React.FC<{ size?: number; color?: string }> = ({ size = 100, color = AMB }) => (
  <svg width={size} height={size * 0.78} viewBox="0 0 120 94">
    <path d="M8 78 L2 22 L36 48 L60 6 L84 48 L118 22 L112 78 Z" fill={color} stroke="#c47f00" strokeWidth={4} strokeLinejoin="round" />
    <rect x={8} y={80} width={104} height={12} rx={5} fill="#c47f00" />
    <circle cx={60} cy={58} r={7} fill="#fff" opacity={0.85} />
  </svg>
);

const Token: React.FC<{ color: string; size?: number }> = ({ color, size = 52 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', background: color, border: '5px solid rgba(255,255,255,0.65)', boxShadow: '0 3px 8px rgba(30,40,80,0.22)' }} />
);

// ---------- the ballot strip: three leader cards with vote-token stacks ----------
type Phase = { c: [number, number, number]; ats: [number, number, number]; until?: number };
type Tag = { k: number; text: string; color: string; at: number; end?: number };
type CrownT = { k: number; at: number; end?: number };
const Ballot: React.FC<{ cx: number; y: number; scale?: number; named?: number | [number, number, number]; phases?: Phase[]; tags?: Tag[]; crowns?: CrownT[]; start?: number; end?: number }> = ({
  cx, y, scale = 1, named = INF, phases = [], tags = [], crowns = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ph = [...phases].reverse().find((p) => f >= Math.min(...p.ats) && (p.until === undefined || f < p.until));
  const nat = (k: number) => (Array.isArray(named) ? named[k] : named);
  return (
    <div style={{ position: 'absolute', left: cx - 540, top: y, width: 1080, height: 420, transformOrigin: '50% 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2].map((k) => {
        const isNamed = f >= nat(k);
        const col = isNamed ? COLS[k] : '#b6bccb';
        const cnt = ph ? ph.c[k] : 0;
        const a = ph ? ph.ats[k] : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: k * 400, top: 0, width: 280, height: 420, boxSizing: 'border-box', background: '#fff', border: `7px solid ${col}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
            <div style={{ position: 'absolute', top: 12, width: '100%', textAlign: 'center', fontSize: 56, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{isNamed ? NAMES[k] : 'Leader ?'}</div>
            {ph && Array.from({ length: cnt }, (_, i) => {
              const s = a + i * 3;
              return (
                <div key={i} style={{ position: 'absolute', left: 114, bottom: 112 + i * 56, transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 4) }}>
                  <Token color={COLS[k]} />
                </div>
              );
            })}
            {ph && cnt > 0 && (
              <div style={{ position: 'absolute', bottom: 6, width: '100%', textAlign: 'center', fontSize: 84, fontWeight: 900, color: COLS[k], transform: `scale(${Math.min(1.1, pop(f, a))})`, opacity: ease(f, a, 4) }}>{cnt}</div>
            )}
          </div>
        );
      })}
      {crowns.map((c, i) => (f >= c.at && f < (c.end ?? INF) ? (
        <div key={i} style={{ position: 'absolute', left: c.k * 400 + 140 - 55, top: -92, transform: `scale(${Math.min(1.15, pop(f, c.at))})`, transformOrigin: '50% 100%' }}>
          <Crown size={110} />
        </div>
      ) : null))}
      {tags.map((t, i) => (f >= t.at && f < (t.end ?? INF) ? (
        <div key={i} style={{ position: 'absolute', left: t.k * 400 + 140, top: 440, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, t.at))})`, background: t.color, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{t.text}</div>
      ) : null))}
    </div>
  );
};

/** One result as three coloured count pills; optional red strike-through. */
const ResRow: React.FC<{ x: number; y: number; vals: [number, number, number]; ats: [number, number, number] | number; end?: number; size?: number; strikeAt?: number; dim?: number; ring?: number }> = ({
  x, y, vals, ats, end = INF, size = 46, strikeAt = INF, dim = 1, ring = INF,
}) => {
  const f = useCurrentFrame();
  const a = Array.isArray(ats) ? ats : [ats, ats, ats];
  if (f < Math.min(...a) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {vals.map((v, k) => (
        <div key={k} style={{ opacity: ease(f, a[k], 6), transform: `scale(${Math.min(1.08, pop(f, a[k]))})`, background: '#fff', border: `5px solid ${COLS[k]}`, color: COLS[k], borderRadius: 999, padding: '2px 22px', fontSize: size, fontWeight: 900 }}>
          {NAMES[k]} {v}
        </div>
      ))}
      {f >= ring && <div style={{ position: 'absolute', left: -14, top: -10, right: -14, bottom: -10, border: `6px solid ${RED}`, borderRadius: 999, opacity: 0.5 + 0.5 * Math.sin((f - ring) / 3) ** 2 }} />}
      {f >= strikeAt && <div style={{ position: 'absolute', left: -8, top: '50%', height: 10, borderRadius: 5, background: RED, width: `calc(${ease(f, strikeAt, 12) * 100}% + 16px)`, transform: 'rotate(-1.5deg)' }} />}
    </div>
  );
};

/** An empty slot that fills with a green answer at `fillAt`. */
const Slot: React.FC<{ value: string; fillAt: number; size?: number }> = ({ value, fillAt, size = 100 }) => {
  const f = useCurrentFrame();
  const filled = f >= fillAt;
  return (
    <div style={{ width: size * 1.9, height: size * 1.2, boxSizing: 'border-box', borderRadius: 22, border: filled ? 'none' : `6px dashed ${MET}`, background: filled ? OK : 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${filled ? Math.min(1.12, pop(f, fillAt)) : 1})`, boxShadow: filled ? '0 12px 30px rgba(33,196,93,0.35)' : 'none' }}>
      {filled ? value : ''}
    </div>
  );
};

/** Green circle answer chip. */
const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode; w?: number; h?: number; size?: number; soft?: boolean }> = ({ x, y, start, end = INF, color = GRN, children, w = 66, h = 58, size = 48, soft = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: w, height: h, boxSizing: 'border-box', padding: '0 10px', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: soft ? VT : color, color: soft ? color : '#fff', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 5) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

// ---------- question card and the five choices ----------
const CHOICES = [30, 33, 34, 35, 36];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 4, 8) }}>
      {mk(m1, 'Seven students each vote for one of 3 class leaders.')} The result shows {mk(m2, 'only how many votes each leader got')}. In how many possible results does one leader get {mk(m3, 'more votes than each of the other two')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: size * 0.78, color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const GreyTokens: React.FC<{ n: number; cx: number; y: number; pitch?: number; start?: number; at?: number[]; bob?: boolean }> = ({ n, cx, y, pitch = 84, start = 0, at, bob = false }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const s = at ? at[i] : start + i * 3;
        if (f < s) return null;
        const b = bob ? Math.sin(f / 11 + i * 0.9) * 7 : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: cx - ((n - 1) * pitch) / 2 + i * pitch - 26, top: y + b, transform: `scale(${Math.min(1, pop(f, s))})` }}>
            <Token color="#aab1c3" />
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const crown = wf(scene, 0, 'clear win');
  const bob = Math.sin(f / 9) * 8;
  return (
    <>
      <GreyTokens n={7} cx={900} y={140} bob />
      <Label x={1290} y={118} start={wf(scene, 0, 'seven')} size={84} weight={900} color={C.ink}>7</Label>
      <Ballot cx={960} y={330} />
      {f >= crown && (
        <div style={{ position: 'absolute', left: 960 - 55, top: 212 + bob, display: 'flex', alignItems: 'center', gap: 20, transform: `scale(${Math.min(1.1, pop(f, crown))})` }}>
          <Crown size={110} />
          <div style={{ fontSize: 100, fontWeight: 900, color: VIO }}>?</div>
        </div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 18);
  const pulses = sq(scene, 4, 'thirty thirty-three thirty-four thirty-five thirty-six');
  return (
    <>
      <Ballot cx={960 + 600 * k} y={330 - 160 * k} scale={1 - 0.5 * k} />
      <QCard w={1120} sz={48} m1={wf(scene, 1, 'seven students')} m2={wf(scene, 2, 'only')} m3={wf(scene, 3, 'more votes')} />
      <ChoiceRow x={60} y={600} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const names = sq(scene, 0, 'maya sam theo');
  const sumAt = wf(scene, 0, 'seven');
  const r1 = sq(scene, 1, 'four two one', 'matters');
  const r2 = sq(scene, 1, 'one two four', 'from');
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Ballot cx={500} y={200} scale={0.85} named={[names[0], names[1], names[2]]}
        phases={[
          { c: [4, 2, 1], ats: [r1[0], r1[1], r1[2]], until: r2[0] - 4 },
          { c: [1, 2, 4], ats: [r2[0], r2[1], r2[2]], until: L3 },
        ]} />
      <Label x={1000} y={140} start={0} size={48} color={C.muted}>What we know</Label>
      <EqSplit x={1000} y={215} size={58} parts={[[nm(0), names[0]], [T`+ ${nm(1)}`, names[1]], [T`+ ${nm(2)}`, names[2]], [T`= 7`, sumAt]]} lastColor={OK} />
      <ResRow x={1000} y={330} vals={[4, 2, 1]} ats={[r1[0], r1[1], r1[2]]} />
      <Label x={1000} y={400} start={wf(scene, 1, 'different')} size={60} weight={900} color={C.muted}>≠</Label>
      <ResRow x={1000} y={470} vals={[1, 2, 4]} ats={[r2[0], r2[1], r2[2]]} />
      <Label x={1000} y={585} w={860} start={wf(scene, 2, 'one leader')} size={52} weight={900}>Goal: one leader with <span style={{ color: OK }}>MORE</span> than both others</Label>
      <Label x={1000} y={730} w={860} start={wf(scene, 2, 'sharing')} size={48} color={C.muted}>sharing the top doesn't count</Label>
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

const QPause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} sz={46} y={160} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count all ----------
const RY = (k: number) => 320 + k * 66;
const SamChips: React.FC<{ k: number; starts: number[] }> = ({ k, starts }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 8 - k }, (_, i) => {
        const s = starts[i];
        if (f < s) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 250 + i * 66, top: RY(k), width: 58, height: 58, borderRadius: 14, background: VT, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, s))})`, opacity: ease(f, s, 5) }}>{i}</div>
        );
      })}
    </>
  );
};
const All: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const zero = w(1, 'zero', 0, 0, 0);
  const zTo7 = w(1, 'zero to seven');
  const s2 = w(1, 'zero to seven', 2);
  const chips0 = Array.from({ length: 8 }, (_, i) => Math.round(zTo7 + ((s2 - zTo7) * i) / 7));
  const cf = sq(scene, 3, 'eight seven six five four three two one');
  const row1 = w(2, 'extra vote');
  const row1c = w(2, 'fewer');
  const cnt0 = w(2, 'eight');
  const end5 = L(4);
  const eqA = w(4, 'eight');
  const eqB = w(4, 'way');
  const eq36 = w(4, 'thirty-six');
  const tbl = w(1, 'table');
  return (
    <>
      <Ballot cx={1680} y={110} scale={0.4} named={0} end={end5} />
      {/* L1: the plan */}
      <Chip x={160} y={330} start={w(0, 'count every')} end={L(1)} color={GRN} soft size={56}>① count every result</Chip>
      <Label x={1010} y={332} start={w(0, 'then')} end={L(1)} size={64} weight={900} color={C.muted}>→</Label>
      <Chip x={1100} y={330} start={w(0, 'cross out')} end={L(1)} color={RED} soft size={56}>② cross out ties</Chip>
      {/* L2-L4: the table by Maya's votes */}
      <Win from={tbl} to={end5}>
        <Label x={100} y={228} start={tbl} size={48} color={GRN} weight={900}>Maya</Label>
        <Label x={250} y={228} start={tbl} size={48} color={VIO} weight={900}>Sam's options</Label>
        <Label x={1330} y={228} start={tbl} size={48} color={C.ink} weight={900} center>results</Label>
        <div style={{ position: 'absolute', left: 90, top: 292, width: 1220, height: 4, background: C.line }} />
        {/* row 0 */}
        {f >= zero && <div style={{ position: 'absolute', left: 80, top: RY(0) - 6, width: 760, height: 70, borderRadius: 20, border: `5px solid ${AMB}`, background: 'rgba(245,159,10,0.10)' }} />}
        <Pill x={100} y={RY(0)} start={zero}>0</Pill>
        <SamChips k={0} starts={chips0} />
        <Label x={860} y={RY(0) + 4} start={w(2, 'theo')} size={48} color={AMB} weight={900}>Theo = the rest</Label>
        <Pill x={1330 - 42} y={RY(0)} start={cnt0} color={OK} w={84}>8</Pill>
        {/* row 1 */}
        <Pill x={100} y={RY(1)} start={row1}>1</Pill>
        <SamChips k={1} starts={Array.from({ length: 7 }, (_, i) => row1c + i * 2)} />
        <Pill x={1330 - 42} y={RY(1)} start={cf[1]} color={OK} w={84}>7</Pill>
        {/* rows 2..7 */}
        {[2, 3, 4, 5, 6, 7].map((k) => (
          <div key={k}>
            <Pill x={100} y={RY(k)} start={cf[k] - 6}>{k}</Pill>
            <SamChips k={k} starts={Array.from({ length: 8 - k }, (_, i) => cf[k] - 4 + i * 2)} />
            <Pill x={1330 - 42} y={RY(k)} start={cf[k]} color={OK} w={84}>{8 - k}</Pill>
          </div>
        ))}
      </Win>
      {/* L5: the total */}
      <EqSplit x={330} y={380} size={68} parts={[[T`8 + 7 + 6`, eqA], [T`+ 5 + 4 + 3 + 2 + 1`, eqB], [T`= 36`, eq36]]} lastColor={OK} />
      <Chip x={960} y={600} center start={w(4, 'results')} color={OK} size={72}>36 results</Chip>
    </>
  );
};

// ---------- solution 1: cross out ties ----------
const Ties: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 6);
  const fill = w(6, 'thirty-three');
  const t5 = sq(scene, 4, 'maya sam theo');
  const two = w(2, 'two each');
  const three = w(2, 'gets three', 1);
  const t41 = w(3, 'three each');
  const lone = w(3, 'gets one', 1);
  const minus = sq(scene, 5, 'thirty-six minus three leaves');
  return (
    <>
      <Ballot cx={500} y={200} scale={0.8} named={0}
        phases={[
          { c: [2, 2, 3], ats: [two, w(2, 'two each', 1), three], until: L(3) },
          { c: [3, 3, 1], ats: [t41, w(3, 'three each', 1), lone], until: L(4) },
          { c: [1, 3, 3], ats: [t5[0], t5[0] + 3, t5[0] + 6], until: t5[1] },
          { c: [3, 1, 3], ats: [t5[1], t5[1] + 3, t5[1] + 6], until: t5[2] },
          { c: [3, 3, 1], ats: [t5[2], t5[2] + 3, t5[2] + 6], until: L(5) },
        ]}
        crowns={[{ k: 2, at: w(2, 'wins'), end: L(3) }]}
        tags={[{ k: 2, text: 'wins!', color: OK, at: w(2, 'wins'), end: L(3) }, { k: 0, text: 'tie', color: RED, at: w(3, 'three each', 1, 8), end: L(4) }, { k: 1, text: 'tie', color: RED, at: w(3, 'three each', 1, 8), end: L(4) }]} />
      <ChoiceRow x={60} y={700} size={48} greenAt={fill} />
      <Label x={1000} y={138} w={860} start={w(0, 'no clear winner')} size={52} weight={900}>No clear winner = top spot shared</Label>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={1000} y={300} size={64} parts={[[W('7 votes →'), w(1, 'seven')], [W('3 equal parts?'), w(1, 'three')], [<span key="x" style={{ color: RED, fontWeight: 900 }}>✗</span>, w(1, 'parts', 0, 6)]]} />
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={1000} y={300} size={64} parts={[[T`2 + 2 =`, two], [T`4`, w(2, 'four')]]} />
        <EqSplit x={1000} y={400} size={64} parts={[[W('third gets'), w(2, 'third')], [T`3`, three]]} />
        <Chip x={1000} y={520} start={w(2, 'that one wins')} color={OK} size={56}>that one wins!</Chip>
      </Win>
      {/* L4 */}
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={1000} y={290} size={60} parts={[[T`4 + 4 =`, w(3, 'four')], [rc('8'), w(3, 'eight')]]} />
        <Label x={1420} y={300} start={w(3, 'too many')} size={52} weight={900} color={RED}>too many</Label>
        <EqSplit x={1000} y={390} size={60} parts={[[T`3 + 3 =`, t41], [T`6`, w(3, 'six')]]} />
        <EqSplit x={1000} y={485} size={60} parts={[[W('third gets'), w(3, 'third')], [T`1`, lone]]} />
        <Chip x={1000} y={600} start={w(3, 'three', 0, 0, 2)} color={VIO} soft size={64}><Tex tex={T`3,\ 3,\ 1`} size={64} color={VIO} /></Chip>
        <Label x={1330} y={612} start={w(3, 'three', 0, 0, 2)} size={52} weight={900} color={RED}>tie on top</Label>
      </Win>
      {/* L5 */}
      <Win from={L(4)} to={L(5)}>
        <ResRow x={1000} y={290} vals={[1, 3, 3]} ats={t5[0]} strikeAt={t5[0] + 14} />
        <ResRow x={1000} y={380} vals={[3, 1, 3]} ats={t5[1]} strikeAt={t5[1] + 14} />
        <ResRow x={1000} y={470} vals={[3, 3, 1]} ats={t5[2]} strikeAt={t5[2] + 14} />
        <Chip x={1000} y={580} start={w(4, 'three')} color={RED} size={60}>3 results</Chip>
      </Win>
      {/* L6-L7 */}
      <Win from={L(5)} to={INF}>
        <EqSplit x={1000} y={300} size={84} parts={[[T`36 -`, minus[0]], [T`3 =`, minus[2]], [<Slot key="s" value="33" fillAt={fill} size={90} />, minus[3]]]} />
      </Win>
      <Confetti x={1480} y={350} start={fill} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the winners ----------
const SY = [300, 370, 440, 510, 580, 650];
const Split: React.FC<{ x: number; y: number; t: string; at: number; color?: string; strike?: number; grey?: boolean }> = ({ x, y, t, at: a, color = VIO, strike = INF, grey = false }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 58, padding: '0 14px', borderRadius: 14, display: 'flex', alignItems: 'center', background: grey ? NEU : VT, border: `4px solid ${grey ? '#cfd4e2' : color}`, opacity: ease(f, a, 6), transform: `scale(${Math.min(1.08, pop(f, a))})`, whiteSpace: 'nowrap' }}>
      <Tex tex={t} size={44} color={grey ? MET : color} />
      {f >= strike && <div style={{ position: 'absolute', left: -4, top: 24, height: 9, borderRadius: 5, background: RED, width: `calc(${ease(f, strike, 10) * 100}% + 8px)`, transform: 'rotate(-3deg)' }} />}
    </div>
  );
};
const SX = 420;
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end8 = L(9);
  const hdr = w(0, 'count the winning');
  const vals = [w(2, 'seven'), w(2, 'six'), w(3, 'five'), w(4, 'four'), w(5, 'three'), w(7, 'two')];
  const sx = (j: number) => SX + j * 172;
  const sumEnd = w(8, 'eleven');
  const m = [w(9, 'winner'), w(9, "sam's"), w(9, "theo's")];
  const el = w(9, 'eleven');
  const fn = w(9, 'thirty-three');
  return (
    <>
      <Ballot cx={1680} y={150} scale={0.4} named={0} crowns={[{ k: 0, at: w(1, 'maya wins') }]} end={end8} />
      <Win from={hdr} to={end8}>
        <Label x={100} y={228} start={hdr} size={48} color={GRN} weight={900}>Maya's votes</Label>
        <Label x={SX} y={228} start={hdr} size={48} color={VIO} weight={900}>Sam, Theo split</Label>
        <Label x={1300} y={228} start={hdr} size={48} color={C.ink} weight={900} center>ways</Label>
        <div style={{ position: 'absolute', left: 90, top: 292, width: 1300, height: 4, background: C.line }} />
        {/* 7 */}
        <Pill x={100} y={SY[0]} start={vals[0]}>7</Pill>
        <Split x={sx(0)} y={SY[0]} t={T`(0, 0)`} at={w(2, 'zero')} />
        <Pill x={1300 - 40} y={SY[0]} start={w(2, 'one way')} color={OK} w={80}>1</Pill>
        {/* 6 */}
        <Pill x={100} y={SY[1]} start={vals[1]}>6</Pill>
        <Split x={sx(0)} y={SY[1]} t={T`(1, 0)`} at={w(2, 'sam or theo')} />
        <Split x={sx(1)} y={SY[1]} t={T`(0, 1)`} at={w(2, 'sam or theo', 2)} />
        <Pill x={1300 - 40} y={SY[1]} start={w(2, 'two ways')} color={OK} w={80}>2</Pill>
        {/* 5 */}
        <Pill x={100} y={SY[2]} start={vals[2]}>5</Pill>
        <Split x={sx(0)} y={SY[2]} t={T`(0, 2)`} at={w(3, 'zero and two', 2)} />
        <Split x={sx(1)} y={SY[2]} t={T`(1, 1)`} at={w(3, 'one and one', 2)} />
        <Split x={sx(2)} y={SY[2]} t={T`(2, 0)`} at={w(3, 'two and zero', 2)} />
        <Pill x={1300 - 40} y={SY[2]} start={w(3, 'three ways')} color={OK} w={80}>3</Pill>
        {/* 4 */}
        <Pill x={100} y={SY[3]} start={vals[3]}>4</Pill>
        {[[0, 3], [1, 2], [2, 1], [3, 0]].map(([a, b], j) => (
          <Split key={j} x={sx(j)} y={SY[3]} t={T`(${a}, ${b})`} at={w(4, 'split three', 1, 4 + j * 6)} />
        ))}
        <Label x={1400} y={SY[3] + 4} start={w(4, 'less than four')} size={48} color={C.muted} weight={800}>each &lt; 4</Label>
        <Pill x={1300 - 40} y={SY[3]} start={w(4, 'four ways')} color={OK} w={80}>4</Pill>
        {/* 3 */}
        <Pill x={100} y={SY[4]} start={vals[4]}>3</Pill>
        <Split x={sx(0)} y={SY[4]} t={T`(1, 3)`} at={w(5, 'split four')} grey strike={w(6, 'too many')} />
        <Split x={sx(1)} y={SY[4]} t={T`(3, 1)`} at={w(5, 'split four', 1, 6)} grey strike={w(6, 'too many')} />
        <Split x={sx(2)} y={SY[4]} t={T`(2, 2)`} at={w(6, 'two and two')} color={OK} />
        <Label x={1400} y={SY[4] + 4} start={w(6, 'too many')} size={48} color={RED} weight={800}>3 or 4: too many</Label>
        <Pill x={1300 - 40} y={SY[4]} start={w(6, 'one way')} color={OK} w={80}>1</Pill>
        {/* 2 */}
        <Pill x={100} y={SY[5]} start={vals[5]} color={RED} w={96}>≤2</Pill>
        <EqSplit x={SX} y={SY[5] - 4} size={52} color={RED} parts={[[T`2 + 2 + 2 =`, w(7, 'two plus two plus two')], [rc('6'), w(7, 'six')]]} />
        <Chip x={1300} y={SY[5] - 4} center start={w(7, "can't win")} color={RED} size={46}>can't win</Chip>
        {/* the sum */}
        <EqSplit x={SX} y={742} size={58} parts={[[T`1`, w(8, 'one plus two')], [T`+ 2`, w(8, 'one plus two', 2)], [T`+ 3`, w(8, 'plus three', 1)], [T`+ 4`, w(8, 'plus four', 1)], [T`+ 1`, w(8, 'plus one', 1)], [T`= 11`, sumEnd]]} lastColor={OK} />
      </Win>
      {/* L8: three mini tables */}
      {[0, 1, 2].map((k) => (
        <Win key={k} from={m[k]} to={L(10)}>
          <div style={{ position: 'absolute', left: 160 + k * 580, top: 330, width: 440, height: 250, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `7px solid ${COLS[k]}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ position: 'absolute', top: 14, width: '100%', textAlign: 'center', fontSize: 56, fontWeight: 900, color: COLS[k] }}>{NAMES[k]}</div>
          </div>
        </Win>
      ))}
      {[0, 1, 2].map((k) => (
        <Label key={k} x={160 + k * 580 + 220} y={440} start={el + k * 3} end={L(10)} size={110} weight={900} color={COLS[k]} center>11</Label>
      ))}
      <EqSplit x={720} y={650} size={84} end={L(10)} parts={[[T`11 \times`, w(9, 'eleven')], [T`3 =`, w(9, 'times')], [T`33`, fn]]} lastColor={OK} />
      {/* L9 */}
      <Chip x={960} y={300} center start={w(10, 'when would')} color={VIO} size={64}>When to use it</Chip>
      <Label x={960} y={440} center start={w(10, 'when the')} size={62} weight={900} w={1500}>the winner has only a few possible totals</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; letter: string; value: string; on: number; off: number; next: number }> = ({ y, letter, value, on, off }) => {
  const f = useCurrentFrame();
  if (f < on) return null;
  const dim = 1 - 0.65 * ease(f, off, 10);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 520, height: 150, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `7px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, opacity: ease(f, on, 8) * dim, transform: `scale(${0.9 + 0.1 * Math.min(1, pop(f, on))})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>{letter}</div>
      <div style={{ fontSize: 96, fontWeight: 900, color: RED }}>{value}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const X = 680;
  const sh = [w(0, 'shared tops'), w(0, 'shared tops', 1), w(0, 'shared tops', 1, 10)];
  const ord = sq(scene, 1, 'any three leaders', 'but');
  const o3 = sq(scene, 2, 'those three orders', 'two');
  const fa = sq(scene, 4, 'one two three four', 'wins');
  const f = useCurrentFrame();
  const beats = w(5, 'beats');
  return (
    <>
      <TrapCard y={150} letter="E" value="36" on={0} off={L(1)} next={L(1)} />
      <TrapCard y={320} letter="D" value="35" on={L(1)} off={L(2)} next={L(2)} />
      <TrapCard y={490} letter="C" value="34" on={L(2)} off={L(3)} next={L(3)} />
      <TrapCard y={660} letter="A" value="30" on={L(3)} off={INF} next={INF} />
      {/* L1: E 36 */}
      <Win from={0} to={L(1)}>
        <Eq x={X} y={160} start={w(0, 'thirty-six')} tex={T`36`} size={110} color={RED} />
        <Label x={X + 230} y={190} start={w(0, 'counting everything')} size={52}>all results</Label>
        <div style={{ position: 'absolute', left: X - 10, top: 330, width: 900, height: 300, borderRadius: 28, border: `6px dashed ${MET}` }} />
        <ResRow x={X + 30} y={360} vals={[1, 3, 3]} ats={sh[0]} strikeAt={sh[0] + 14} />
        <ResRow x={X + 30} y={450} vals={[3, 1, 3]} ats={sh[1]} strikeAt={sh[1] + 14} />
        <ResRow x={X + 30} y={540} vals={[3, 3, 1]} ats={sh[2]} strikeAt={sh[2] + 14} />
        <Label x={X} y={660} start={w(0, 'three shared')} size={52} color={RED} weight={900}>3 shared tops still inside</Label>
      </Win>
      {/* L2: D 35 */}
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={X} y={170} size={92} parts={[[T`36 -`, w(1, 'crossing')], [T`1 =`, w(1, 'once')], [rc('35'), w(1, 'once', 0, 8)]]} />
        <Chip x={X} y={320} start={w(1, 'three three one', 2)} color={VIO} soft size={62}><Tex tex={T`3,\ 3,\ 1`} size={62} color={VIO} /></Chip>
        <Label x={X + 330} y={330} start={w(1, 'just once')} size={52} color={RED} weight={900}>counted once</Label>
        <ResRow x={X} y={450} vals={[1, 3, 3]} ats={ord[0]} />
        <ResRow x={X} y={540} vals={[3, 1, 3]} ats={ord[0] + 10} />
        <ResRow x={X} y={630} vals={[3, 3, 1]} ats={ord[0] + 20} />
      </Win>
      {/* L3: C 34 */}
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={X} y={170} size={92} parts={[[T`36 -`, w(2, 'found')], [T`2 =`, w(2, 'two', 0, 0, 0)], [rc('34'), w(2, 'two', 0, 8)]]} />
        <ResRow x={X} y={330} vals={[1, 3, 3]} ats={o3[0]} strikeAt={w(2, 'and')} />
        <ResRow x={X} y={420} vals={[3, 1, 3]} ats={o3[1]} strikeAt={w(2, 'and', 0, 6)} />
        <ResRow x={X} y={510} vals={[3, 3, 1]} ats={o3[2]} ring={w(2, 'missed')} />
        <Chip x={X + 700} y={518} start={w(2, 'missed')} color={RED} size={54}>missed!</Chip>
      </Win>
      {/* L4-L6: A 30 */}
      <Label x={X} y={170} w={1180} start={w(3, 'winner')} end={L(4)} size={58} weight={900}>a winner needs more than half?</Label>
      <Chip x={X} y={330} start={w(3, 'four')} end={L(4)} color={RED} soft size={64}>4 or more?</Chip>
      <Win from={L(4)} to={INF}>
        <Label x={X} y={165} start={L(4)} size={48} color={C.muted}>Maya's votes → ways</Label>
        {[7, 6, 5, 4].map((v, k) => (
          <Eq key={v} x={X} y={225 + k * 78} start={fa[k]} tex={T`${v} \to ${k + 1}`} size={66} />
        ))}
        <EqSplit x={1130} y={235} size={58} parts={[[T`1 + 2 + 3 + 4 =`, w(4, 'ways')], [T`10`, w(4, 'ten')]]} />
        <EqSplit x={1130} y={365} size={66} parts={[[T`10`, w(4, 'ten', 0, 0, 1)], [T`\times 3 =`, w(4, 'times')], [rc('30'), w(4, 'thirty')]]} />
        <div style={{ position: 'absolute', left: 1120, top: 405, height: 10, borderRadius: 5, background: RED, width: 560 * ease(f, w(5, 'clear'), 14), transform: 'rotate(-1.5deg)' }} />
        <Eq x={X} y={545} start={w(5, 'three')} tex={T`3 \to 1`} size={66} color={OK} />
        <Label x={X + 240} y={553} start={w(5, 'three')} size={48} color={OK} weight={900}>(2, 2)</Label>
        <ResRow x={X} y={650} vals={[3, 2, 2]} ats={sq(scene, 5, 'three two two')} />
        <Label x={X} y={745} start={beats} size={64} weight={900} color={OK}>3 beats 2!</Label>
      </Win>
      <Ballot cx={1630} y={540} scale={0.45} named={0} start={L(5)}
        crowns={[{ k: 0, at: w(5, 'clear') }]} />
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ s2?: number }> = ({ s2 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 4, 8) }}>
      9 students vote for the same 3 leaders.
      {s2 > 0 && <span style={{ opacity: ease(f, s2, 10) }}> In how many results does one leader get more votes than each of the other two?</span>}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const nine = wf(scene, 0, 'nine');
  return (
    <>
      <VQ s2={at(scene, 1)} />
      <GreyTokens n={9} cx={960} y={440} start={nine} pitch={90} />
      <Label x={1480} y={425} start={nine} size={84} weight={900}>9</Label>
      <Ballot cx={960} y={540} scale={0.7} named={0} />
    </>
  );
};
const VPause: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 160, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>
      9 students vote for the same 3 leaders. In how many results does one leader get more votes than each of the other two?
    </div>
    <Ballot cx={650} y={500} scale={0.7} named={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const fill = w(4, 'fifty-one');
  const k3 = ease(f, L(2), 20);
  const r = sq(scene, 0, 'ten nine eight');
  const one = w(0, 'down to one', 2);
  const down = w(0, 'down');
  const mv = sq(scene, 0, 'zero nine', 'maya\'s votes');
  const col = (c: number) => 380 + c * 170;
  const t3 = sq(scene, 2, 'three three three', 'tie');
  const sub = sq(scene, 3, 'fifty-five three one');
  return (
    <>
      <Ballot cx={1680 - 280 * k3} y={110 + 230 * k3} scale={0.4 + 0.2 * k3} named={0}
        phases={[{ c: [3, 3, 3], ats: [t3[0], t3[1], t3[2]], until: L(3) }]} />
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <Label x={100} y={338} start={w(0, 'maya\'s votes')} size={48} color={GRN} weight={900}>Maya</Label>
        <Label x={100} y={420} start={r[0]} size={48} weight={900}>results</Label>
        <Pill x={col(0)} y={332} start={mv[0]}>0</Pill>
        <Pill x={col(3)} y={332} start={mv[0] + 6} color={C.muted}>…</Pill>
        <Pill x={col(4)} y={332} start={mv[1]}>9</Pill>
        <Pill x={col(0)} y={414} start={r[0]} color={OK} w={84}>10</Pill>
        <Pill x={col(1)} y={414} start={r[1]} color={OK} w={84}>9</Pill>
        <Pill x={col(2)} y={414} start={r[2]} color={OK} w={84}>8</Pill>
        <Pill x={col(3)} y={414} start={down} color={C.muted} w={84}>…</Pill>
        <Pill x={col(4)} y={414} start={one} color={OK} w={84}>1</Pill>
        <EqSplit x={380} y={540} size={66} parts={[[T`10 + 9 + \dots + 1 =`, w(0, 'down')], [T`55`, w(0, 'fifty-five')]]} lastColor={OK} />
      </Win>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={100} y={330} size={64} parts={[[T`4 + 4 =`, w(1, 'four')], [T`8`, w(1, 'eight')]]} />
        <EqSplit x={100} y={430} size={64} parts={[[W('third gets'), w(1, 'third')], [T`1`, w(1, 'gets one', 1)]]} />
        <Chip x={100} y={560} start={w(1, 'four', 0, 0, 1)} color={VIO} soft size={64}><Tex tex={T`4,\ 4,\ 1`} size={64} color={VIO} /></Chip>
        <Label x={460} y={572} start={w(1, 'three orders')} size={56} weight={900} color={C.ink}>× 3 orders</Label>
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={100} y={330} size={64} parts={[[T`5 + 5 =`, w(2, 'five')], [rc('10'), w(2, 'ten')]]} />
        <Label x={520} y={338} start={w(2, 'too many')} size={52} weight={900} color={RED}>too many</Label>
        <Label x={100} y={420} start={w(2, 'tie')} size={52} color={RED} weight={900}>3-way tie</Label>
        <Chip x={100} y={500} start={t3[2]} color={VIO} soft size={64}><Tex tex={T`3,\ 3,\ 3`} size={64} color={VIO} /></Chip>
        <Label x={100} y={640} start={w(2, 'just one')} size={56} weight={900}>1 result</Label>
      </Win>
      {/* L4-L5 */}
      <Win from={L(3)} to={INF}>
        <EqSplit x={100} y={450} size={84} parts={[[T`55 -`, sub[0]], [T`3 -`, sub[1]], [T`1 =`, w(3, 'one more')], [<Slot key="s" value="51" fillAt={fill + 2} size={90} />, w(3, 'leaves')]]} />
        <Chip x={100} y={640} start={fill + 4} color={OK} size={72}>51 results</Chip>
      </Win>
      <Confetti x={600} y={560} start={fill} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const o = sq(scene, 1, 'show up several orders', 'can');
  return (
    <>
      <Label x={960} y={220} center start={w(0, 'when')} end={L2} size={72} weight={900} color={C.muted}>Messy good cases?</Label>
      <Chip x={960} y={380} center start={w(0, 'count everything')} end={L2} color={GRN} size={64}>count everything</Chip>
      <Chip x={960} y={520} center start={w(0, 'cross out')} end={L2} color={RED} soft size={64}>then cross out the bad ones</Chip>
      <Chip x={960} y={200} center start={w(1, 'three three one')} end={L3 + 400} color={VIO} soft size={72}><Tex tex={T`3,\ 3,\ 1`} size={72} color={VIO} /></Chip>
      <ResRow x={630} y={360} vals={[1, 3, 3]} ats={o[0]} end={L3 + 400} size={52} />
      <ResRow x={630} y={460} vals={[3, 1, 3]} ats={o[1]} end={L3 + 400} size={52} />
      <ResRow x={630} y={560} vals={[3, 3, 1]} ats={o[2]} end={L3 + 400} size={52} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep on counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: QPause,
  'sol1-all': All,
  'sol1-ties': Ties,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: VPause,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three leader cards, seven loose tokens and a "?" crown. No answer, no tie stacks, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Who's on", <span key="u" style={{ color: RED }}>Top?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 330 - 60, top: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
        <Crown size={120} />
        <div style={{ fontSize: 110, fontWeight: 900, color: RED, lineHeight: 1 }}>?</div>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 150, width: 660, display: 'flex', justifyContent: 'center', gap: 18 }}>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} style={{ transform: `translateY(${[0, 14, -6, 10, -4, 12, 2][i]}px)` }}><Token color="#aab1c3" size={64} /></div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 270, width: 660, display: 'flex', gap: 22 }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ width: 205, height: 320, boxSizing: 'border-box', borderRadius: 26, border: `8px solid ${COLS[k]}`, background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.14)', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 16 }}>
            <div style={{ fontSize: 56, fontWeight: 900, color: COLS[k] }}>{NAMES[k]}</div>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
