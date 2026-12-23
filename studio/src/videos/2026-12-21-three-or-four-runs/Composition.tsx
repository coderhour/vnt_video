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

export const SLUG = '2026-12-21-three-or-four-runs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
    const toks = tok(after);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return tok(words).map((w) => {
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * dim;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- ladders ----------
const PH = 68;
const Rails: React.FC<{ cx: number; top: number; bottom: number; color: string; start: number; w?: number; end?: number }> = ({ cx, top, bottom, color, start, w = 250, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 14) * (1 - ease(f, end - 7, 7));
  return (
    <>
      {[cx - w / 2 - 22, cx + w / 2 + 14].map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top, width: 8, height: (bottom - top) * ease(f, start, 18), borderRadius: 4, background: color, opacity: o * 0.55 }} />
      ))}
    </>
  );
};

/** One rung: a pill with its total (no `value` = an empty dashed socket). */
const Rung: React.FC<{ cx: number; y: number; value?: string; start: number; color: string; end?: number; glow?: boolean; ghost?: boolean; w?: number; strike?: number }> = ({
  cx, y, value, start, color, end = INF, glow = false, ghost = false, w = 250, strike,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.06, pop(f, start));
  const dashed = value === undefined || ghost;
  return (
    <>
      <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: PH, boxSizing: 'border-box', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
        background: glow ? VT : '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${ghost ? RED : glow ? VIO : color}`, color: ghost ? C.muted : C.ink, fontSize: 52, fontWeight: 900,
        boxShadow: glow ? `0 0 26px ${VIO}` : dashed ? 'none' : '0 4px 14px rgba(30,40,80,0.10)', transform: `scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
        {value}
      </div>
      {strike !== undefined && <Strike x={cx - w / 2 - 8} y={y + PH / 2 - 5} w={w + 16} start={strike} end={end} />}
    </>
  );
};

/** The run beside a rung, parts revealed on their words. side 'l' = right-aligned ending at x, 'r' = starting at x. */
const Parts: React.FC<{ x: number; y: number; side: 'l' | 'r'; parts: [React.ReactNode, number][]; end?: number; size?: number; color?: string }> = ({ x, y, side, parts, end = INF, size = 52, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', top: y, height: PH, ...(side === 'l' ? { right: 1920 - x } : { left: x }), display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontSize: size, fontWeight: 800, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>{t}</span>
      ))}
    </div>
  );
};

/** The run slides up one step; each number ticks up at its frame; "+1" badges sit above the numbers. */
const SlideRun: React.FC<{ x: number; side: 'l' | 'r'; y0: number; y1: number; n: number; start: number; slideAt: number; ticks: number[]; badges: number[]; badgeEnd: number; end?: number; color: string }> = ({
  x, side, y0, y1, n, start, slideAt, ticks, badges, badgeEnd, end = INF, color,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const NW = 62, PW2 = 52;
  const W = n * NW + (n - 1) * PW2;
  const y = y0 + (y1 - y0) * ease(f, slideAt, 22);
  return (
    <div style={{ position: 'absolute', top: y, height: PH, width: W, ...(side === 'l' ? { left: x - W } : { left: x }), display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 800, whiteSpace: 'pre', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center' }}>
          {i > 0 && <span style={{ width: PW2, textAlign: 'center' }}>+</span>}
          <span style={{ position: 'relative', width: NW, textAlign: 'center', opacity: f >= ticks[0] && f < ticks[i] ? 0.3 : 1 }}>
            {f >= ticks[i] ? i + 2 : i + 1}
            {f >= badges[i] && f < badgeEnd && (
              <span style={{ position: 'absolute', left: NW / 2 - 40, top: -66, width: 80, textAlign: 'center', background: '#fff', border: `4px solid ${color}`, color, borderRadius: 999, fontSize: 48, fontWeight: 900, lineHeight: '54px', transform: `scale(${pop(f, badges[i])})`, opacity: 1 - ease(f, badgeEnd - 8, 8) }}>+1</span>
            )}
          </span>
        </span>
      ))}
    </div>
  );
};

const Header: React.FC<{ cx: number; y: number; start: number; color: string; end?: number; children: React.ReactNode }> = ({ cx, y, start, color, end, children }) => (
  <Label x={cx} y={y} start={start} end={end} size={56} weight={900} color={color}>{children}</Label>
);

// ---------- question card and the choice row ----------
const CHOICES = ['41', '47', '48', '55', '62'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers from {mk(m1, '1 to 100')} can be written as a sum of {mk(m2, '3 consecutive positive whole numbers')}, or as a sum of {mk(m3, '4 consecutive positive whole numbers')}, or {mk(m4, 'both')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Tile: React.FC<{ x: number; y: number; start: number; value?: string; color?: string; dashed?: boolean; end?: number }> = ({ x, y, start, value, color = MET, dashed = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 120, height: 120, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', background: dashed ? 'transparent' : '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, fontSize: 72, fontWeight: 900, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: dashed ? 'none' : '0 4px 14px rgba(30,40,80,0.10)' }}>
      {value}
    </div>
  );
};

/** A tiny empty ladder icon (3 dashed rungs); `label` sits under it. */
const LadderIcon: React.FC<{ cx: number; y: number; color: string; start: number; label: string; end?: number }> = ({ cx, y, color, start, label, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {[cx - 105, cx + 97].map((x, i) => <div key={i} style={{ position: 'absolute', left: x, top: y, width: 8, height: 200, borderRadius: 4, background: color, opacity: 0.6 }} />)}
      {[0, 1, 2].map((k) => <div key={k} style={{ position: 'absolute', left: cx - 80, top: y + 14 + k * 62, width: 160, height: 40, borderRadius: 999, border: `5px dashed ${color}`, boxSizing: 'border-box', background: '#fff' }} />)}
      <div style={{ position: 'absolute', left: cx - 200, top: y + 215, width: 400, textAlign: 'center', fontSize: 48, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [sev, eig, nin] = sq(scene, 0, 'seven eight nine', 'like');
  const [p1, p2] = sq(scene, 0, 'plus plus', 'like');
  const q = wf(scene, 0, 'a number');
  const XS = [330, 590, 850];
  const pulse = 1 + 0.08 * Math.sin(Math.max(0, f - q) / 4) * (1 - ease(f, q + 30, 20));
  return (
    <>
      <Chip x={460} y={230} start={0} color={VIO} size={56} center>Victor</Chip>
      {XS.map((x, i) => <Tile key={i} x={x} y={330} start={wf(scene, 0, 'neighbors')} dashed />)}
      <Tile x={XS[0]} y={330} start={sev} value="7" color={TEAL} />
      <Tile x={XS[1]} y={330} start={eig} value="8" color={TEAL} />
      <Tile x={XS[2]} y={330} start={nin} value="9" color={TEAL} />
      <Label x={(XS[0] + XS[1]) / 2 + 60} y={345} start={p1} size={80} weight={900}>+</Label>
      <Label x={(XS[1] + XS[2]) / 2 + 60} y={345} start={p2} size={80} weight={900}>+</Label>
      {f >= q && (
        <div style={{ position: 'absolute', left: 1230, top: 320, opacity: ease(f, q, 10), transform: `scale(${pulse})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 56px', fontSize: 120, fontWeight: 900, color: VIO, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard y={170} w={1800} sz={54} m1={wf(scene, 1, 'one to')} m2={wf(scene, 2, 'three consecutive')} m3={wf(scene, 3, 'four consecutive')} m4={wf(scene, 3, 'both')} />
      <ChoiceRow x={330} y={560} size={60} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const [s7, s8, s9] = sq(scene, 0, 'seven eight nine', 'like');
  const row = wf(scene, 0, 'row');
  const zero = wf(scene, 0, 'zero');
  const XS = [260, 420, 580];
  const f = useCurrentFrame();
  const br = ease(f, row, 14);
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={140} y={395} size={48} />
      <Win from={0} to={L2}>
        {XS.map((x, i) => <Tile key={i} x={x} y={520} start={wf(scene, 0, 'in a row')} dashed />)}
        <Tile x={XS[0]} y={520} start={s7} value="7" color={TEAL} />
        <Tile x={XS[1]} y={520} start={s8} value="8" color={TEAL} />
        <Tile x={XS[2]} y={520} start={s9} value="9" color={TEAL} />
        <div style={{ position: 'absolute', left: XS[0], top: 660, width: (XS[2] + 120 - XS[0]) * br, height: 10, borderRadius: 5, background: MET }} />
        <Label x={(XS[0] + XS[2] + 120) / 2} y={685} start={row} color={C.muted} size={52}>in a row</Label>
        <Tile x={1100} y={520} start={wf(scene, 0, 'positive means', 1)} value="0" color={RED} />
        <Strike x={1090} y={575} w={140} start={zero} />
        <Label x={1160} y={665} start={wf(scene, 0, 'no zero')} color={RED} size={52}>no zero</Label>
      </Win>
      <Win from={L2}>
        <LadderIcon cx={420} y={500} color={TEAL} start={wf(scene, 1, 'either')} label="3 in a row" />
        <LadderIcon cx={1220} y={500} color={AMB} start={wf(scene, 1, 'kind')} label="4 in a row" />
        <Chip x={820} y={560} center start={wf(scene, 1, 'or both')} color={VIO} soft size={48}>either or both</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the ladder of runs of three ----------
const Y = (s: number, step: number, base = 770) => base - s * step;

const SolThree: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const CX = 800, ST = 110;
  const y = (s: number) => Y(s, ST);
  const [one, two, three] = sq(scene, 0, 'one two three', 'smallest');
  const six = wf(scene, 0, 'six', 0, 0, 0);
  const sixAt = sq(scene, 0, 'six', 'which is')[0];
  const [t2, t3, t4] = sq(scene, 1, 'two three four');
  const [e1, e2, e3] = sq(scene, 1, 'each number grows');
  const plus3 = wf(scene, 2, 'three');
  const [nine, twelve, andd] = sq(scene, 2, 'nine twelve and');
  const [a, b, c] = sq(scene, 3, 'thirty-two thirty-three thirty-four');
  const n99 = wf(scene, 3, 'ninety-nine');
  void six;
  return (
    <>
      <Rails cx={CX} top={y(4) - 30} bottom={y(0) + PH + 8} color={TEAL} start={wf(scene, 0, 'ladder')} />
      <Header cx={CX} y={y(4) - 130} start={wf(scene, 0, 'runs of three')} color={TEAL}>runs of 3</Header>
      {/* rungs */}
      <Rung cx={CX} y={y(0)} start={wf(scene, 0, 'smallest')} color={TEAL} />
      <Rung cx={CX} y={y(0)} value="6" start={sixAt} color={TEAL} />
      <Rung cx={CX} y={y(1)} start={L2 + 30} color={TEAL} />
      <Rung cx={CX} y={y(1)} value="9" start={nine} color={TEAL} />
      <Rung cx={CX} y={y(2)} value="12" start={twelve} color={TEAL} />
      <Label x={CX} y={y(3) - 6} start={andd} size={64} weight={900} color={MET}>⋮</Label>
      <Rung cx={CX} y={y(4)} start={L4} color={TEAL} />
      <Rung cx={CX} y={y(4)} value="99" start={n99} color={TEAL} />
      {/* the run beside its rung */}
      <Parts x={CX - 125 - 30} y={y(0)} side="l" end={L2} parts={[['1', one], [' + 2', two], [' + 3', three]]} />
      <SlideRun x={CX - 125 - 30} side="l" y0={y(0)} y1={y(1)} n={3} start={L2} end={L4} slideAt={wf(scene, 1, 'up')} ticks={[t2, t3, t4]} badges={[e1, e2, e3]} badgeEnd={plus3} color={TEAL} />
      <Parts x={CX - 125 - 30} y={y(4)} side="l" parts={[['32', a], [' + 33', b], [' + 34', c]]} />
      {/* +3 steps */}
      <Chip x={CX + 190} y={(y(0) + y(1)) / 2 - 8} start={plus3} color={TEAL} soft size={48}>↑ +3</Chip>
      <Chip x={CX + 190} y={(y(1) + y(2)) / 2 - 8} start={twelve} color={TEAL} soft size={48}>↑ +3</Chip>
      {/* the count */}
      <Label x={1250} y={330} start={wf(scene, 4, 'multiple of')} size={56} weight={900} center={false} color={TEAL}>multiples of 3</Label>
      <Label x={1250} y={410} start={wf(scene, 4, 'six')} size={56} weight={900} center={false} color={C.ink}>from 6 to 99</Label>
      <Parts x={CX - 125 - 30} y={y(0)} side="l" parts={[['starts: 1', wf(scene, 5, 'one')]]} size={48} color={TEAL} />
      <Parts x={CX - 125 - 30 - 375} y={y(4)} side="l" parts={[['starts: 32', wf(scene, 5, 'thirty-two')]]} size={48} color={TEAL} />
      <Chip x={1250} y={540} start={wf(scene, 5, 'thirty-two', 0, 0, 1)} color={TEAL} size={72}>32 rungs</Chip>
      {void L5}
    </>
  );
};

// ---------- solution 1: the ladder of runs of four ----------
const SolFour: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const CXL = 250, CXR = 760, ST = 100;
  const y = (s: number) => Y(s, ST);
  const [o, t, th, fo] = sq(scene, 0, 'one two three four', 'runs of four');
  const ten = wf(scene, 0, 'ten');
  const grow = wf(scene, 1, 'grow');
  const plus4 = wf(scene, 1, 'four', 0, 0, 1);
  const [a, bb, cc] = [wf(scene, 2, 'twenty-three'), wf(scene, 2, 'through'), wf(scene, 2, 'twenty-six')];
  const n98 = wf(scene, 2, 'ninety-eight');
  const [fromTen, ninety8, stepsOf] = [wf(scene, 3, 'ten'), wf(scene, 3, 'ninety-eight'), wf(scene, 3, 'steps')];
  const four = wf(scene, 3, 'of four', 1);
  void L3;
  return (
    <>
      {/* the three ladder, kept small on the left */}
      <Rails cx={CXL} top={y(4) - 30} bottom={y(0) + PH + 8} color={TEAL} start={0} w={200} />
      <Header cx={CXL} y={y(4) - 130} start={0} color={TEAL}>runs of 3</Header>
      <Rung cx={CXL} y={y(0)} value="6" start={2} color={TEAL} w={200} />
      <Rung cx={CXL} y={y(1)} value="9" start={4} color={TEAL} w={200} />
      <Rung cx={CXL} y={y(2)} value="12" start={6} color={TEAL} w={200} />
      <Label x={CXL} y={y(3) - 6} start={8} size={64} weight={900} color={MET}>⋮</Label>
      <Rung cx={CXL} y={y(4)} value="99" start={10} color={TEAL} w={200} />
      {/* the four ladder */}
      <Rails cx={CXR} top={y(4) - 30} bottom={y(0) + PH + 8} color={AMB} start={wf(scene, 0, 'runs of four')} />
      <Header cx={CXR} y={y(4) - 130} start={wf(scene, 0, 'runs of four')} color={AMB}>runs of 4</Header>
      <Rung cx={CXR} y={y(0)} start={o} color={AMB} />
      <Rung cx={CXR} y={y(0)} value="10" start={ten} color={AMB} />
      <Rung cx={CXR} y={y(1)} start={L2 + 40} color={AMB} end={stepsOf} />
      <Rung cx={CXR} y={y(1)} value="14" start={stepsOf} color={AMB} />
      <Rung cx={CXR} y={y(2)} value="18" start={four} color={AMB} />
      <Label x={CXR} y={y(3) - 6} start={four + 8} size={64} weight={900} color={MET}>⋮</Label>
      <Rung cx={CXR} y={y(4)} start={L3} color={AMB} />
      <Rung cx={CXR} y={y(4)} value="98" start={n98} color={AMB} />
      <Parts x={CXR + 125 + 30} y={y(0)} side="r" end={L2} parts={[['1', o], [' + 2', t], [' + 3', th], [' + 4', fo]]} />
      <SlideRun x={CXR + 125 + 30} side="r" y0={y(0)} y1={y(1)} n={4} start={L2} end={L3} slideAt={wf(scene, 1, 'up')} ticks={[grow, grow, grow, grow]} badges={[grow - 12, grow - 8, grow - 4, grow]} badgeEnd={plus4} color={AMB} />
      <Parts x={CXR + 125 + 30} y={y(4)} side="r" parts={[['23', a], [' + 24 + 25', bb], [' + 26', cc]]} />
      <Chip x={420} y={(y(0) + y(1)) / 2 - 8} start={plus4} color={AMB} soft size={48}>↑ +4</Chip>
      {/* the count */}
      <EqSplit x={960} y={500} parts={[[T`(98 - 10)`, ninety8], [T`\div 4 + 1`, four], [T`= 23`, wf(scene, 3, 'twenty-three')]]} size={60} />
      <Label x={960} y={610} start={fromTen} size={52} weight={800} center={false}>from 10 to 98 in steps of 4</Label>
      <Chip x={960} y={700} start={wf(scene, 3, 'twenty-three')} color={AMB} size={72}>23 rungs</Chip>
    </>
  );
};

// ---------- solution 1: the shared rungs ----------
const SolBoth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const CXL = 640, CXR = 1230, ST = 90;
  const y = (s: number) => Y(s, ST, 775);
  const dimL = 1 - 0.7 * ease(f, L3, 12);
  const eighteen = wf(scene, 0, 'eighteen');
  const [f5, f6, f7] = sq(scene, 0, 'five six seven');
  const also = wf(scene, 1, 'also');
  const [g3, g4, g5, g6] = sq(scene, 1, 'three four five six');
  const marks = [45, 58, 71, 84, 97, 110].map((d) => L3 + d);
  const twelve = wf(scene, 2, 'twelve');
  const chips = [18, 30, 42, 54, 66, 78, 90];
  const chipAt = [wf(scene, 3, 'eighteen'), wf(scene, 3, 'thirty'), wf(scene, 3, 'forty-two'), wf(scene, 3, 'and on'), wf(scene, 3, 'and on', 0, 8), wf(scene, 3, 'and on', 0, 16), wf(scene, 3, 'ninety')];
  const seven = wf(scene, 3, 'seven');
  const lx0 = CXL + 125, ly0 = y(4) + PH / 2, lx1 = CXR - 125, ly1 = y(2) + PH / 2;
  const lk = ease(f, also, 18);
  const vals = ['10', '14', '18', '22', '26', '30'];
  const isM = [false, false, true, false, false, true];
  return (
    <>
      <Win from={0} to={L4}>
        <Win from={0} dim={dimL}>
          <Rails cx={CXL} top={y(5) - 20} bottom={y(0) + PH + 8} color={TEAL} start={0} />
          <Header cx={CXL} y={y(6) - 92} start={0} color={TEAL}>runs of 3</Header>
          <Rung cx={CXL} y={y(0)} value="6" start={2} color={TEAL} />
          <Rung cx={CXL} y={y(1)} value="9" start={4} color={TEAL} />
          <Rung cx={CXL} y={y(2)} value="12" start={6} color={TEAL} />
          <Label x={CXL} y={y(3) - 6} start={8} size={64} weight={900} color={MET}>⋮</Label>
          <Rung cx={CXL} y={y(4)} value="18" start={eighteen} color={TEAL} glow />
          <Parts x={CXL - 125 - 30} y={y(4)} side="l" end={L3} parts={[['5', f5], [' + 6', f6], [' + 7', f7]]} />
        </Win>
        <Rails cx={CXR} top={y(6) - 20} bottom={y(0) + PH + 8} color={AMB} start={0} />
        <Header cx={CXR} y={y(6) - 92} start={0} color={AMB}>runs of 4</Header>
        <Rung cx={CXR} y={y(0)} value="10" start={2} color={AMB} />
        <Rung cx={CXR} y={y(1)} value="14" start={4} color={AMB} />
        <Rung cx={CXR} y={y(2)} value="18" start={also} color={AMB} glow />
        <Parts x={CXR + 125 + 30} y={y(2)} side="r" end={L3} parts={[['3', g3], [' + 4', g4], [' + 5', g5], [' + 6', g6]]} />
        {/* the link between the two 18s */}
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
          <line x1={lx0} y1={ly0} x2={lx0 + (lx1 - lx0) * lk} y2={ly0 + (ly1 - ly0) * lk} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        </svg>
        {/* L3: every third rung */}
        <Label x={1385} y={y(6) - 20} start={L3 + 40} center={false} size={48} color={C.muted}>multiple of 3?</Label>
        {vals.slice(3).map((v, k) => (
          <Rung key={v} cx={CXR} y={y(3 + k)} value={v} start={marks[3 + k] - 6} color={AMB} glow={isM[3 + k]} />
        ))}
        <Label x={CXR} y={y(6) - 6} start={marks[5]} size={64} weight={900} color={MET}>⋮</Label>
        {vals.map((v, k) => (
          <Label key={v} x={1385} y={y(k) + 2} start={marks[k]} center={false} size={56} weight={900} color={isM[k] ? VIO : RED}>{isM[k] ? '✓' : '✗'}</Label>
        ))}
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
          <path d={`M 1480 ${y(2) + PH / 2} C 1590 ${y(2) + PH / 2}, 1590 ${y(5) + PH / 2}, 1480 ${y(5) + PH / 2}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="900" strokeDashoffset={900 * (1 - ease(f, twelve - 6, 16))} />
        </svg>
        <Chip x={1590} y={(y(2) + y(5)) / 2 - 4} start={twelve} color={VIO} size={52}>+12</Chip>
      </Win>
      {/* L4: the seven shared numbers */}
      <Win from={L4} to={L5 + 30}>
        <Label x={960} y={260} start={L4 + 2} size={60} weight={900} color={VIO}>on both ladders</Label>
        {chips.map((c, i) => (
          <Chip key={c} x={960 - 450 + i * 130 + 65} y={400} center start={chipAt[i]} color={VIO} size={56}>{c}</Chip>
        ))}
        <Chip x={960} y={560} center start={seven} color={VIO} size={84}>7 shared</Chip>
      </Win>
      {/* L5: six is on one ladder only */}
      <Win from={L5 + 22}>
        <Header cx={CXL} y={250} start={L5 + 22} color={TEAL}>runs of 3</Header>
        <Header cx={CXR} y={250} start={L5 + 22} color={AMB}>runs of 4</Header>
        <Rung cx={CXL} y={350} value="6" start={L5 + 24} color={TEAL} />
        <Parts x={CXL + 125} y={450} side="l" parts={[['1 + 2 + 3', L5 + 30]]} />
        <Rung cx={CXR} y={350} value="6" start={wf(scene, 4, 'as four')} color={AMB} ghost />
        <Parts x={CXR + 125 + 40} y={450} side="l" parts={[[<span key="z" style={{ color: RED }}>0</span>, wf(scene, 4, 'zero')], [' + 1 + 2 + 3', wf(scene, 4, 'zero', 0, 6)]]} />
        <Strike x={CXR - 140} y={355} w={280} start={wf(scene, 4, 'zero', 0, 12)} />
        <Chip x={CXR} y={560} center start={wf(scene, 4, 'zero', 0, 10)} color={RED} soft size={52}>not allowed</Chip>
        <Chip x={960} y={690} center start={wf(scene, 4, 'only')} color={VIO} soft size={52}>only on one ladder</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: the total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const [t32, t23, tm, tis] = [wf(scene, 1, 'thirty-two'), wf(scene, 1, 'plus'), wf(scene, 1, 'minus'), wf(scene, 1, 'seven')];
  void tis;
  return (
    <>
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 300, top: 190, width: 460, height: 300, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${TEAL}`, background: '#fff', textAlign: 'center' }}>
          <div style={{ fontSize: 52, fontWeight: 900, color: TEAL, marginTop: 24 }}>runs of 3</div>
          <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1.1 }}>32</div>
        </div>
        <div style={{ position: 'absolute', left: 1160, top: 190, width: 460, height: 300, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${AMB}`, background: '#fff', textAlign: 'center' }}>
          <div style={{ fontSize: 52, fontWeight: 900, color: AMB, marginTop: 24 }}>runs of 4</div>
          <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1.1 }}>23</div>
        </div>
        <Label x={960} y={270} start={0} size={120} weight={900}>+</Label>
        <Chip x={530} y={540} center start={wf(scene, 0, 'seven')} color={VIO} size={56}>7 shared</Chip>
        <Chip x={1390} y={540} center start={wf(scene, 0, 'twice')} end={wf(scene, 0, 'out')} color={VIO} size={56}>7 shared</Chip>
      </Win>
      <EqSplit x={960} y={250} center size={110} lastColor={OK}
        parts={[[T`32`, t32], [T`+\,23`, t23], [T`-\,7`, tm], [T`=`, wf(scene, 1, 'is')], [T`48`, L3]]} />
      <ChoiceRow x={330} y={520} size={60} start={L2 + 6} greenAt={L3} />
      <Confetti x={960} y={600} start={L3 + 2} seed={21} />
      <Chime start={end} />
      {void L3}
    </>
  );
};

// ---------- solution 2: the pattern of twelve ----------
const GX = 60, GY = 190, CW = 90, RH = 70;
const cellPos = (n: number): [number, number] => [GX + ((n - 1) % 12) * CW, GY + Math.floor((n - 1) / 12) * RH];

const Cell: React.FC<{ n: number; show: number; teal?: number; amber?: number; ring?: number; bad?: number }> = ({ n, show, teal = INF, amber = INF, ring = INF, bad = INF }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const [x, y] = cellPos(n);
  const t = f >= teal, a = f >= amber;
  const bg = t && a ? `linear-gradient(135deg, ${TEAL} 50%, ${AMB} 50%)` : t ? TEAL : a ? AMB : 'transparent';
  const pulse = t || a ? pop(f, Math.min(teal, amber)) : 1;
  return (
    <>
      <div style={{ position: 'absolute', left: x + 4, top: y + 3, width: CW - 8, height: RH - 6, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, opacity: ease(f, show, 6),
        background: bg, color: t || a ? '#fff' : C.muted, transform: `scale(${Math.min(1.12, pulse)})`, border: f >= ring ? `5px solid ${VIO}` : '5px solid transparent', boxShadow: t || a ? '0 3px 10px rgba(30,40,80,0.18)' : 'none' }}>
        {n}
      </div>
      {f >= bad && <Strike x={x + 2} y={y + RH / 2 - 5} w={CW - 4} start={bad} />}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const end7 = lineEnd(scene, 6);
  // ladders of L1 / L2
  const CX = 500, ST = 110;
  const y = (s: number) => Y(s, ST, 600);
  const four = wf(scene, 0, 'four-run');
  const plus2 = wf(scene, 0, 'two');
  const mult = wf(scene, 0, 'multiple');
  const fill = [mult + 6, mult + 14, mult + 22];
  // row 1 marks
  const tealAt = sq(scene, 2, 'three six nine twelve', 'mark');
  const ambAt = sq(scene, 2, 'two six ten', 'then');
  const tealN = [3, 6, 9, 12], ambN = [2, 6, 10];
  const row1 = wf(scene, 2, 'one');
  const rowStart = (r: number) => L5 + 2 + (r - 1) * 4; // rows 2..8 drop in quickly
  const sixMarks = [2, 3, 6, 9, 10, 12];
  const ringAt = wf(scene, 3, 'each row');
  const sixAt = wf(scene, 3, 'six', 0, 0, 1);
  const cells: React.ReactNode[] = [];
  for (let n = 1; n <= 100; n++) {
    const r = Math.floor((n - 1) / 12) + 1;
    const isT = n % 3 === 0, isA = n % 4 === 2;
    let show = INF, teal = INF, amber = INF;
    if (r === 1) {
      show = row1;
      if (isT) teal = tealAt[tealN.indexOf(n)];
      if (isA) amber = ambAt[ambN.indexOf(n)];
    } else if (r <= 8) {
      show = rowStart(r);
      if (isT) teal = show + 8;
      if (isA) amber = show + 8;
    } else {
      show = L7;
      if (n === 98) amber = wf(scene, 6, 'ninety-eight');
      if (n === 99) teal = wf(scene, 6, 'ninety-nine');
    }
    const ring = r === 1 && sixMarks.includes(n) ? ringAt : INF;
    const bad = n === 2 ? wf(scene, 5, 'two') : n === 3 ? wf(scene, 5, 'three') : INF;
    cells.push(<Cell key={n} n={n} show={show} teal={teal} amber={amber} ring={ring} bad={bad} />);
  }
  const PX = 1180;
  return (
    <>
      {/* L1-L2: ladder of four-run totals */}
      <Win from={0} to={L3}>
        <Rails cx={CX} top={y(2) - 30} bottom={y(0) + PH + 8} color={AMB} start={four} />
        <Header cx={CX} y={y(2) - 120} start={four} color={AMB}>runs of 4</Header>
        {[10, 14, 18].map((v, k) => (
          <div key={v}>
            <Rung cx={CX} y={y(k)} value={String(v)} start={four + 4 * k} color={AMB} />
            <Chip x={CX + 160} y={y(k) - 4} start={plus2} color={AMB} soft size={48}>+ 2</Chip>
            <Chip x={CX + 160} y={y(k) - 4} start={mult} color={AMB} soft size={48} end={mult + 400}>
              <span style={{ display: 'inline-block', minWidth: 70, textAlign: 'center', borderBottom: f >= fill[k] ? 'none' : `4px dashed ${AMB}` }}>{f >= fill[k] ? [8, 12, 16][k] : '▢'}</span> + 2
            </Chip>
          </div>
        ))}
        <Chip x={1420} y={460} center start={wf(scene, 1, 'together')} color={VIO} size={60}>repeats every {f >= wf(scene, 1, 'twelve') ? '12' : '▢'}</Chip>
        <Label x={1420} y={560} start={mult} size={48} color={AMB}>a multiple of 4, plus 2</Label>
        <Label x={1420} y={650} start={wf(scene, 1, 'twelve')} size={56} weight={900} color={VIO}>3 × 4 = 12</Label>
      </Win>
      {/* grid */}
      {cells}
      <Label x={PX} y={190} start={tealAt[0]} end={L8} center={false} size={52} color={TEAL}>● runs of 3</Label>
      <Label x={PX} y={260} start={ambAt[0]} end={L8} center={false} size={52} color={AMB}>● runs of 4</Label>
      <Chip x={PX} y={350} start={wf(scene, 3, 'each row')} end={L8} color={VIO} soft size={52}>
        {f >= sixAt ? '6' : ''} marks per row
      </Chip>
      <EqSplit x={PX} y={470} parts={[[T`8 \times 6 =`, wf(scene, 4, 'times')], [T`48`, wf(scene, 4, 'forty-eight')], [T`\text{marks}`, wf(scene, 4, 'marks')]]} size={56} end={L8} />
      <EqSplit x={PX} y={580} parts={[[T`48 - 2 =`, wf(scene, 5, 'take')], [T`46`, wf(scene, 5, 'forty-six')]]} size={56} end={L8} />
      <Label x={PX} y={665} start={wf(scene, 5, 'too small')} center={false} size={48} color={RED} end={L7}>runs start at 6 and 10</Label>
      <EqSplit x={PX} y={720} parts={[[T`46 + 2 =`, wf(scene, 6, 'forty-six')], [T`48`, wf(scene, 6, 'forty-eight')]]} size={64} lastColor={OK} />
      <Win from={L8}>
        <div style={{ position: 'absolute', left: PX - 20, top: 250, width: 700, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 32, padding: '22px 34px', fontSize: 52, fontWeight: 900, lineHeight: 1.25, color: VIO, opacity: ease(f, wf(scene, 7, 'pick'), 10) }}>
          Use it when: long lists + a repeating pattern
        </div>
      </Win>
      <Chime start={end7} />
      <Confetti x={1500} y={780} start={end7 + 2} seed={7} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; dimFrom: number; dimTo: number; letter: string; value: string; valueAt: number; tag: string; tagAt: number; children: React.ReactNode }> = ({
  x, y, start, dimFrom, dimTo, letter, value, valueAt, tag, tagAt, children,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = 1 - 0.65 * (ease(f, dimFrom, 10) - ease(f, dimTo, 10)) * (dimFrom < INF ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 320, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '16px 34px', opacity: ease(f, start, 8) * dim }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 900, position: 'relative', width: 'fit-content' }}>
        <span style={{ color: RED }}>{letter}</span>
        <span style={{ opacity: ease(f, valueAt, 8) }}>{value}</span>
        {f >= tagAt && <div style={{ position: 'absolute', left: -8, right: -8, top: 28, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', width: `${ease(f, tagAt, 12) * 100}%` }} />}
      </div>
      <div style={{ position: 'relative', height: 120 }}>{children}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap', opacity: ease(f, tagAt, 10) }}>{tag}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const dims = (i: number) => ({ dimFrom: i === 0 ? INF : L[0] + 0, dimTo: 0 });
  void dims;
  const dimFor = (i: number): { dimFrom: number; dimTo: number } => {
    // card i is dimmed while a later card's line is voiced
    return { dimFrom: i < 3 ? L[i + 1] : INF, dimTo: INF };
  };
  const rel = (i: number, x: number, y: number) => ({ x: 60 + x, y: 150 + y, start: L[i] });
  return (
    <>
      <TrapCard {...rel(0, 0, 0)} {...dimFor(0)} letter="D" value="55" valueAt={wf(scene, 0, 'fifty-five')} tag="shared ones counted twice" tagAt={wf(scene, 0, 'never')}>
        <EqSplit x={0} y={14} parts={[[T`32 + 23 =`, wf(scene, 0, 'adds')], [T`55`, wf(scene, 0, 'ladders')]]} size={64} />
      </TrapCard>
      <TrapCard {...rel(1, 920, 0)} {...dimFor(1)} letter="A" value="41" valueAt={wf(scene, 1, 'forty-one')} tag="taken out twice" tagAt={wf(scene, 1, 'twice')}>
        <EqSplit x={0} y={14} parts={[[T`55 - 7`, wf(scene, 1, 'seven')], [T`{} - 7 =`, wf(scene, 1, 'twice')], [T`41`, wf(scene, 1, 'twice', 0, 8)]]} size={64} />
      </TrapCard>
      <TrapCard {...rel(2, 0, 350)} {...dimFor(2)} letter="B" value="47" valueAt={wf(scene, 2, 'forty-seven')} tag="6 left out" tagAt={wf(scene, 2, 'six')}>
        <EqSplit x={0} y={14} parts={[[T`48 - 1 =`, wf(scene, 2, 'leaves')], [T`47`, wf(scene, 2, 'six')]]} size={64} />
        <Rung cx={600} y={20} value="6" start={wf(scene, 2, 'six')} color={TEAL} w={180} strike={wf(scene, 2, 'smallest')} />
      </TrapCard>
      <TrapCard {...rel(3, 920, 350)} {...dimFor(3)} letter="E" value="62" valueAt={wf(scene, 3, 'sixty-two')} tag="added, not taken away" tagAt={wf(scene, 3, 'seven')}>
        <EqSplit x={0} y={14} parts={[[T`55 + 7 =`, wf(scene, 3, 'added')], [T`62`, wf(scene, 3, 'shared')]]} size={64} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ y, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers from {mk(m1, '1 to 60')} can be written as a sum of {mk(m2, '2')} consecutive positive whole numbers, or of {mk(m3, '3')}, or both?
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  void L2;
  return (
    <>
      <Chip x={60} y={150} start={0} color={TEAL} size={52}>Your turn!</Chip>
      <VCard y={250} w={1800} m1={wf(scene, 0, 'one to')} m2={wf(scene, 1, 'two')} m3={wf(scene, 1, 'three')} />
      <LadderIcon cx={420} y={540} color={TEAL} start={wf(scene, 1, 'two')} label="2 in a row" />
      <LadderIcon cx={1220} y={540} color={AMB} start={wf(scene, 1, 'three')} label="3 in a row" />
      <Chip x={820} y={600} center start={wf(scene, 1, 'or of')} color={VIO} soft size={48}>either or both</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={TEAL} size={52}>Your turn!</Chip>
    <VCard y={230} w={1800} />
    <Countdown scene={scene} seconds={5} x={960} y={700} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const XA = 340, XB = 940, XC = 1540, ST = 90, STB = 120;
  const base = 700;
  const ya = (s: number) => Y(s, ST, base);
  const yb = (s: number) => Y(s, STB, base);
  const TOP = 340;
  const L2s = at(scene, 1), L3s = at(scene, 2), L4s = at(scene, 3);
  const a3 = wf(scene, 0, 'three'), a59 = wf(scene, 0, 'fifty-nine');
  const b6 = wf(scene, 1, 'six'), b60 = wf(scene, 1, 'sixty');
  const [c9, c15, , c57] = [wf(scene, 2, 'nine'), wf(scene, 2, 'fifteen'), 0, wf(scene, 2, 'fifty-seven')];
  const [one, two] = sq(scene, 3, 'one two');
  const small = wf(scene, 3, 'small');
  const hdrY = 150;
  const [x1, x2, x3] = [wf(scene, 4, 'twenty-nine'), wf(scene, 4, 'nineteen'), wf(scene, 4, 'minus', 1)];
  void L2s; void L3s; void L4s; void TOP;
  return (
    <>
      <Win from={0} to={L5}>
        {/* runs of 2 */}
        <Rails cx={XA} top={ya(4) - 30} bottom={ya(0) + PH + 8} color={TEAL} start={wf(scene, 0, 'runs')} w={200} />
        <Header cx={XA} y={hdrY} start={wf(scene, 0, 'runs')} color={TEAL}>runs of 2</Header>
        <Rung cx={XA} y={ya(0)} value="3" start={a3} color={TEAL} w={200} glow={false} />
        <Rung cx={XA} y={ya(1)} value="5" start={a3 + 6} color={TEAL} w={200} />
        <Rung cx={XA} y={ya(2)} value="7" start={a3 + 12} color={TEAL} w={200} />
        <Label x={XA} y={ya(3) - 6} start={a3 + 18} size={64} weight={900} color={MET}>⋮</Label>
        <Rung cx={XA} y={ya(4)} value="59" start={a59} color={TEAL} w={200} />
        <Chip x={XA} y={228} center start={wf(scene, 0, 'twenty-nine')} color={TEAL} size={56}>29</Chip>
        <Parts x={XA - 100 - 20} y={ya(0)} side="l" parts={[['1', one], [' + 2', two]]} />
        {/* runs of 3 */}
        <Rails cx={XB} top={yb(3) - 30} bottom={yb(0) + PH + 8} color={AMB} start={wf(scene, 1, 'runs')} w={200} />
        <Header cx={XB} y={hdrY} start={wf(scene, 1, 'runs')} color={AMB}>runs of 3</Header>
        <Rung cx={XB} y={yb(0)} value="6" start={b6} color={AMB} w={200} />
        <Rung cx={XB} y={yb(1)} value="9" start={b6 + 6} color={AMB} w={200} />
        <Label x={XB} y={yb(2) - 6} start={b6 + 12} size={64} weight={900} color={MET}>⋮</Label>
        <Rung cx={XB} y={yb(3)} value="60" start={b60} color={AMB} w={200} />
        <Chip x={XB} y={228} center start={wf(scene, 1, 'nineteen')} color={AMB} size={56}>19</Chip>
        {/* the ghost three-run for 3 */}
        <Rung cx={XB} y={778} value="3" start={small} color={AMB} w={200} ghost strike={wf(scene, 3, 'three', 0, 0, 1)} />
        <Parts x={XB - 100 - 20} y={778} side="l" parts={[[<span key="z" style={{ color: RED }}>0</span>, wf(scene, 3, 'run')], [' + 1 + 2', wf(scene, 3, 'run', 0, 6)]]} />
        <Label x={1100} y={782} start={wf(scene, 3, 'isn\'t')} center={false} size={48} color={RED}>too small: not shared</Label>
        {/* shared */}
        <Rails cx={XC} top={yb(3) - 30} bottom={yb(0) + PH + 8} color={VIO} start={wf(scene, 2, 'shared')} w={200} />
        <Header cx={XC} y={hdrY} start={wf(scene, 2, 'shared')} color={VIO}>shared</Header>
        <Rung cx={XC} y={yb(0)} value="9" start={c9} color={VIO} w={200} glow />
        <Rung cx={XC} y={yb(1)} value="15" start={c15} color={VIO} w={200} glow />
        <Label x={XC} y={yb(2) - 6} start={c15 + 10} size={64} weight={900} color={MET}>⋮</Label>
        <Rung cx={XC} y={yb(3)} value="57" start={c57} color={VIO} w={200} glow />
        <Chip x={XC} y={228} center start={wf(scene, 2, 'nine', 0, 0, 1)} color={VIO} size={56}>9 shared</Chip>
      </Win>
      <Win from={L5}>
        <EqSplit x={960} y={360} center size={96} lastColor={OK}
          parts={[[T`\textcolor{#0cc281}{29}`, x1], [T`+ \textcolor{#f59f0a}{19}`, x2], [T`- \textcolor{#7b61ff}{9}`, x3], [T`=`, wf(scene, 4, 'is')], [T`39`, L6]]} />
      </Win>
      <Confetti x={960} y={480} start={L6 + 2} seed={33} />
      <Chime start={end} />
      {void Badge}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'count')} end={L2} size={72} weight={900} color={TEAL}>Count each list</Label>
      <Label x={960} y={340} start={wf(scene, 0, 'from where')} end={L2} size={64} weight={800}>from where it really starts</Label>
      <Label x={960} y={450} start={wf(scene, 0, 'then')} end={L2} size={72} weight={900} color={MET}>↓</Label>
      <Chip x={960} y={580} center start={wf(scene, 0, 'take')} end={L2} color={VIO} size={64}>take the shared numbers out ONCE</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Pick any number and try to build it from neighbors. Talk soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-three': SolThree,
  'sol1-four': SolFour,
  'sol1-both': SolBoth,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two ladders sharing one purple rung. No answer, no counts, no choices.
const TPill: React.FC<{ v: string; color: string; glow?: boolean }> = ({ v, color, glow }) => (
  <div style={{ width: 230, height: 96, boxSizing: 'border-box', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, background: glow ? VT : '#fff', border: `8px solid ${glow ? VIO : color}`, boxShadow: glow ? `0 0 30px ${VIO}` : '0 4px 14px rgba(30,40,80,0.12)' }}>{v}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Built From', <span key="u" style={{ color: RED }}>Neighbors?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 150, top: 0, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900, transform: 'rotate(-3deg)' }}>1–100</div>
      {[[TEAL, 20, ['18', '12', '9', '6']], [AMB, 410, ['18', '14', '10']]].map(([col, x, vs]) => (
        <div key={String(x)} style={{ position: 'absolute', left: Number(x), top: 125, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          {(vs as string[]).map((v, i) => <TPill key={i} v={v} color={String(col)} glow={v === '18'} />)}
        </div>
      ))}
      {[[TEAL, 20, 4], [AMB, 410, 3]].map(([col, x, n]) => [-16, 238].map((dx) => (
        <div key={`${x}${dx}`} style={{ position: 'absolute', left: Number(x) + dx, top: 115, width: 8, height: Number(n) * 110 + 12, borderRadius: 4, background: String(col), opacity: 0.85 }} />
      )))}
      <div style={{ position: 'absolute', left: 250, top: 159, width: 160, height: 14, borderRadius: 7, background: VIO }} />
    </div>
  </ThumbFrame>
);

export type { Scene };
