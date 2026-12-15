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

export const SLUG = '2026-12-14-sixes-not-four-nine';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- shared pieces: locker, rule chips, tiles ----------
const Door: React.FC<{ scale?: number; flashAt?: number; shimmer?: boolean }> = ({ scale = 1, flashAt = INF, shimmer = false }) => {
  const f = useCurrentFrame();
  const flash = f >= flashAt;
  return (
    <div style={{ width: 360, height: 480, boxSizing: 'border-box', borderRadius: 30, background: 'linear-gradient(#aebcd6, #8c9fc0)', border: '8px solid #6f84aa', position: 'relative', transform: `scale(${scale})`, transformOrigin: '0 0', boxShadow: '0 10px 30px rgba(30,40,80,0.18)' }}>
      {[24, 46, 68].map((t) => <div key={t} style={{ position: 'absolute', left: 60, top: t, width: 224, height: 10, borderRadius: 5, background: '#6f84aa' }} />)}
      <div style={{ position: 'absolute', left: 16, top: 110, width: 312, height: 150, borderRadius: 18, background: '#2b3550', display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center' }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 84, height: 108, borderRadius: 14, background: flash ? OK : '#fff', color: flash ? '#fff' : VIO, fontSize: 84, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: shimmer ? `0 0 ${10 + 12 * Math.sin(f / 6 + i)}px ${VIO}` : 'none' }}>?</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 80, top: 300, width: 184, height: 76, borderRadius: 16, background: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.ink }}>Lars</div>
      <div style={{ position: 'absolute', left: 296, top: 380, width: 22, height: 70, borderRadius: 11, background: '#6f84aa' }} />
    </div>
  );
};

const RULES: [string, string][] = [['÷ 6 ✓', GRN], ['÷ 4 ✗', RED], ['÷ 9 ✗', RED]];
const RuleChip: React.FC<{ x: number; y: number; i: number; start: number; size?: number; end?: number }> = ({ x, y, i, start, size = 96, end }) => (
  <Chip x={x} y={y} start={start} end={end} color={RULES[i][1]} size={size}>{RULES[i][0]}</Chip>
);

/** Small reminder, top-left: the three code tiles + the rule chips. */
const Mini: React.FC<{ start?: number; chips?: boolean; hot?: [number, number]; flashAt?: number; opacityIn?: number }> = ({ start = 0, chips = true, hot, flashAt = INF }) => {
  const f = useCurrentFrame();
  const flash = f >= flashAt;
  return (
    <div style={{ position: 'absolute', left: 60, top: 116, display: 'flex', gap: 14, alignItems: 'center', opacity: ease(f, start, 12) }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 60, height: 72, borderRadius: 12, background: flash ? OK : '#fff', color: flash ? '#fff' : VIO, border: `4px solid ${flash ? OK : VIO}`, boxSizing: 'border-box', fontSize: 52, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      ))}
      {chips && RULES.map(([t, c], i) => {
        const h = hot && hot[0] === i && f >= hot[1];
        return (
          <div key={i} style={{ marginLeft: i === 0 ? 14 : 0, background: c, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', outline: h ? `6px solid ${AMB}` : 'none', outlineOffset: 3, transform: h ? 'scale(1.08)' : 'none' }}>{t}</div>
        );
      })}
    </div>
  );
};

// ---------- tile strip: 102 108 ... 984 990 996 ----------
const TW = 150, TH = 100, TG = 14, DOTW = 70;
const ELS: (number | null)[] = [102, 108, 114, 120, 126, 132, null, 984, 990, 996];
const tileX = (v: number) => {
  let x = (1920 - (9 * TW + DOTW + 9 * TG)) / 2;
  for (const e of ELS) {
    if (e === v) return x;
    x += (e === null ? DOTW : TW) + TG;
  }
  return x;
};
const Tiles: React.FC<{ y?: number; strikes?: [number, number][]; glows?: [number, number, number?][] }> = ({ y = 240, strikes = [], glows = [] }) => {
  const f = useCurrentFrame();
  let x = (1920 - (9 * TW + DOTW + 9 * TG)) / 2;
  return (
    <div style={{ opacity: ease(f, 0, 8) }}>
      {ELS.map((v, i) => {
        const left = x;
        x += (v === null ? DOTW : TW) + TG;
        if (v === null) return <div key={i} style={{ position: 'absolute', left, top: y, width: DOTW, height: TH, fontSize: 64, fontWeight: 900, textAlign: 'center', lineHeight: '70px', color: MET }}>…</div>;
        const g = glows.find(([k, s, e]) => k === v && f >= s && f < (e ?? INF));
        const st = strikes.find(([k]) => k === v);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left, top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 20, background: NEU, border: `6px solid ${g ? AMB : '#cfd4e2'}`, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: g ? `0 0 18px ${AMB}` : 'none' }}>{v}</div>
            {st && <Strike x={left + 6} y={y + TH / 2 - 5} w={TW - 12} start={st[1]} />}
          </div>
        );
      })}
    </div>
  );
};

/** A counter card: a big line (parts appear in turn) and a label line. */
const Counter: React.FC<{ x: number; y: number; big: [string, number][]; label: [string, number][]; start: number; end?: number }> = ({ x, y, big, label, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const lab = [...label].reverse().find(([, s]) => f >= s);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 700, height: 230, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${GRN}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '14px 30px', opacity: ease(f, start, 10), transform: `scale(${Math.min(1.04, pop(f, start))})`, transformOrigin: '50% 50%' }}>
      <div style={{ display: 'flex', gap: 22, alignItems: 'baseline', whiteSpace: 'nowrap', fontSize: 84, fontWeight: 900, height: 120, lineHeight: '120px' }}>
        {big.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8), color: i === big.length - 1 ? OK : C.ink }}>{t}</span>)}
      </div>
      <div style={{ fontSize: 56, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{lab ? lab[0] : ''}</div>
    </div>
  );
};

/** A row "left ?" that turns into "left answer" (green, pop). */
const Ans: React.FC<{ x: number; y: number; left: string; leftStart: number; ansStart: number; ans: string; size?: number }> = ({ x, y, left, leftStart, ansStart, ans, size = 100 }) => {
  const f = useCurrentFrame();
  if (f < leftStart) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, alignItems: 'center', whiteSpace: 'nowrap', ...fadeUp(f, leftStart, 10) }}>
      <Tex tex={left} size={size} />
      {f < ansStart ? <Tex tex={vc('?')} size={size} /> : <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.15, pop(f, ansStart))})` }}><Tex tex={ans} size={size * 1.15} color={OK} /></span>}
    </div>
  );
};

// ---------- question card and choices ----------
const CH = ['25', '50', '75', '100', '150'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 230, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, 'three-digit numbers')} are {mk(m2, 'multiples of 6')} but {mk(m3, 'multiples of neither 4 nor 9')}?
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 540, top: 200 }}><Door shimmer /></div>
    <RuleChip x={1050} y={230} i={0} start={wf(scene, 0, 'six')} />
    <RuleChip x={1050} y={400} i={1} start={wf(scene, 0, 'four')} />
    <RuleChip x={1050} y={570} i={2} start={wf(scene, 0, 'nine')} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'twenty-five'), wf(scene, 3, 'fifty'), wf(scene, 3, 'seventy-five'), wf(scene, 3, 'one hundred'), wf(scene, 3, 'one hundred fifty')];
  return (
    <>
      <div style={{ position: 'absolute', left: 540, top: 200, opacity: 1 - k, transform: `scale(${1 - 0.3 * k})`, transformOrigin: '0 0' }}><Door /></div>
      <Mini start={8} />
      <QCard w={1800} sz={58} m1={wf(scene, 1, 'three-digit')} m2={wf(scene, 1, 'multiples')} m3={wf(scene, 2, 'neither')} />
      <ChoiceRow x={90} y={520} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Mini chips={false} />
      <Chip x={160} y={300} start={wf(scene, 0, 'multiple')} color={GRN} size={60}>multiple of 6</Chip>
      <div style={{ position: 'absolute', left: 160, top: 410, width: 1600 * ease(f, wf(scene, 0, 'from') - 4, 18), height: 70, borderRadius: 18, background: NEU, border: '6px solid #cfd4e2', boxSizing: 'border-box' }} />
      <Label x={160} y={500} center={false} size={56} start={wf(scene, 0, 'one hundred')}>100</Label>
      <Label x={1760} y={500} center size={56} start={wf(scene, 0, 'ninety-nine')}>999</Label>
      <RuleChip x={560} y={640} i={1} start={wf(scene, 1, 'four')} size={80} />
      <RuleChip x={1060} y={640} i={2} start={wf(scene, 1, 'nine')} size={80} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Mini />
    <QCard w={1240} sz={50} y={230} />
    <ChoiceRow x={60} y={540} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sixes: SceneComponent = ({ scene }) => {
  const g1 = wf(scene, 0, 'one hundred two');
  const g2 = wf(scene, 1, 'ninety-six');
  return (
    <>
      <Mini />
      <Tiles glows={[[102, g1, g2], [996, g2]]} />
      <EqSplit x={100} y={400} parts={[[T`102 =`, g1], [T`6 \times`, wf(scene, 0, 'six times')], [T`17`, wf(scene, 0, 'seventeen')]]} size={64} />
      <EqSplit x={100} y={500} parts={[[T`996 =`, g2], [T`6 \times`, wf(scene, 1, 'six times')], [T`166`, wf(scene, 1, 'sixty-six')]]} size={64} />
      <EqSplit x={100} y={640} parts={[[T`17 \text{ to } 166 \text{ (skip 1 to 16)}:`, wf(scene, 2, 'up to')], [T`166 - 16 =`, wf(scene, 2, 'one hundred sixty-six', 0, 0, 1)], [T`150`, wf(scene, 2, 'one hundred fifty')]]} size={56} lastColor={GRN} />
      <Counter x={1170} y={380} start={wf(scene, 2, 'one hundred fifty')} big={[['150', wf(scene, 2, 'one hundred fifty')]]} label={[['multiples of 6', 0]]} />
    </>
  );
};

const S12 = [108, 120, 132, 984, 996];
const Four: SceneComponent = ({ scene }) => {
  const t = wf(scene, 0, 'twelve');
  return (
    <>
      <Mini hot={[1, wf(scene, 0, 'four')]} />
      <Tiles strikes={S12.map((v, i) => [v, t + 14 + i * 5] as [number, number])} />
      <EqSplit x={100} y={400} parts={[[W('4 and 6 first meet at'), wf(scene, 0, 'six')], [T`12`, t]]} size={64} />
      <EqSplit x={100} y={510} parts={[[W('Up to 999:'), wf(scene, 1, 'up to')], [W('12 fits'), wf(scene, 1, 'twelve')], [T`83`, wf(scene, 1, 'eighty-three')], [W('times'), wf(scene, 1, 'times')]]} size={64} />
      <EqSplit x={100} y={610} parts={[[W('below 100:'), wf(scene, 1, 'below')], [T`8`, wf(scene, 1, 'eight')]]} size={64} />
      <EqSplit x={100} y={720} parts={[[T`83 - 8 =`, wf(scene, 2, 'seventy-five')], [T`75`, wf(scene, 2, 'seventy-five', 0, 6)], [W('crossed out'), wf(scene, 2, 'crossed')]]} size={64} lastColor={RED} />
      <Counter x={1170} y={380} start={0} big={[['150', 0], ['− 75', wf(scene, 2, 'seventy-five', 0, 0, 1)], ['= 75', wf(scene, 2, 'seventy-five', 0, 0, 2)]]} label={[['multiples of 6', 0], ['left', wf(scene, 2, 'seventy-five', 0, 0, 2)]]} />
    </>
  );
};

const Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L2 = at(scene, 1);
  const s126 = wf(scene, 4, 'one hundred twenty-six');
  const s990 = wf(scene, 4, 'nine hundred ninety');
  const odds = [1, 3, 5, 7, 9];
  const oddStrike = [wf(scene, 5, 'one', 0, 0, 0), wf(scene, 5, 'three'), wf(scene, 5, 'five')];
  return (
    <>
      <Mini hot={[2, wf(scene, 0, 'nine')]} />
      <Tiles strikes={[...S12.map((v) => [v, -100] as [number, number]), [126, s126 + 20], [990, s990 + 20]]} glows={[[108, wf(scene, 1, 'one hundred eight'), L3]]} />
      <Chip x={1380} y={128} start={0} color={GRN} soft size={56}>75 left</Chip>
      <EqSplit x={100} y={400} parts={[[W('6 and 9 first meet at'), wf(scene, 0, 'six')], [T`18`, wf(scene, 0, 'eighteen')]]} size={64} />
      {/* L2 */}
      <Win from={L2} to={L3}>
        <div style={{ position: 'absolute', left: 100, top: 490, width: 210, height: 120, boxSizing: 'border-box', borderRadius: 22, background: NEU, border: `6px solid ${AMB}`, fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.05, pop(f, wf(scene, 1, 'one hundred eight')))})` }}>108</div>
        <Strike x={106} y={545} w={198} start={wf(scene, 1, 'one hundred eight')} />
        <Chip x={350} y={510} start={wf(scene, 1, 'eighteen')} color={GRN} size={58}>÷ 18 ✓</Chip>
        <Chip x={690} y={510} start={wf(scene, 1, 'twelve')} color={GRN} size={58}>÷ 12 ✓</Chip>
        <Label x={100} y={650} center={false} size={56} weight={900} color={RED} start={wf(scene, 1, 'already')}>already crossed out</Label>
      </Win>
      {/* L3 */}
      <EqSplit x={100} y={500} parts={[[T`18 \times`, wf(scene, 2, 'eighteen')], [W('even'), wf(scene, 2, 'even')], [T`\rightarrow 36`, wf(scene, 2, 'thirty-six')], [T`\rightarrow \div 4`, wf(scene, 2, 'four')]]} size={64} />
      <Label x={100} y={590} center={false} size={52} color={RED} start={wf(scene, 2, 'gone')}>all crossed out</Label>
      {/* L4 */}
      <EqSplit x={100} y={670} parts={[[T`18 \times`, wf(scene, 3, 'eighteen')], [<span key="o" style={{ color: VIO, fontWeight: 900 }}>ODD</span>, wf(scene, 3, 'odd')], [W('still on the list'), wf(scene, 3, 'still')]]} size={64} />
      {/* L5 */}
      <EqSplit x={1000} y={400} parts={[[T`18 \times 7 =`, wf(scene, 4, 'eighteen times seven')], [T`126`, s126]]} size={64} />
      <EqSplit x={1000} y={500} parts={[[T`18 \times 55 =`, wf(scene, 4, 'eighteen', 0, 0, 1)], [T`990`, s990]]} size={64} />
      {/* L6 */}
      <Win from={wf(scene, 5, 'there')} to={INF}>
        {odds.map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: 1000 + i * 90, top: 590, width: 78, height: 78, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, wf(scene, 5, 'there') + i * 4))})` }}>{n}</div>
        ))}
        <div style={{ position: 'absolute', left: 1000 + 5 * 90, top: 590, fontSize: 56, fontWeight: 900, color: MET, lineHeight: '78px' }}>…</div>
        <div style={{ position: 'absolute', left: 1000 + 5 * 90 + 70, top: 590, width: 78, height: 78, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>55</div>
        {oddStrike.map((s, i) => <Strike key={i} x={1000 + i * 90 - 4} y={625} w={86} start={s} />)}
        <Chip x={1000} y={740} start={wf(scene, 5, 'twenty-eight')} color={VIO} soft size={52}>28 odd numbers</Chip>
        <Chip x={1510} y={740} start={wf(scene, 5, 'twenty-five')} color={GRN} size={52}>25 left</Chip>
        <Label x={1000} y={672} center={false} size={48} weight={900} color={RED} start={wf(scene, 5, 'two-digit')}>18, 54, 90 {'<'} 100</Label>
      </Win>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const a = wf(scene, 1, 'fifty');
  return (
    <>
      <Mini flashAt={a} />
      <Ans x={380} y={250} left={T`75 - 25 =`} leftStart={0} ansStart={a} ans="50" size={120} />
      <ChoiceRow x={190} y={560} size={64} greenAt={a} />
      <Confetti x={1500} y={330} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Why: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const f = useCurrentFrame();
  const amb = (s: string) => T`\textcolor{#f59f0a}{${s}}`;
  const keep = [1, 5];
  const only = wf(scene, 3, 'only');
  return (
    <>
      <Mini />
      <EqSplit x={100} y={260} end={L4} parts={[[W('code ='), wf(scene, 0, 'every')], [T`6 \times`, wf(scene, 0, 'six times')], [W('(whole number)'), wf(scene, 0, 'whole')]]} size={64} />
      <EqSplit x={100} y={370} end={L4} parts={[[T`6 = ${amb('2')} \times 3`, wf(scene, 1, 'six')]]} size={64} />
      <Label x={560} y={378} center={false} size={50} color={AMB} start={wf(scene, 1, 'one factor')} end={L4}>one factor of 2</Label>
      <EqSplit x={100} y={480} end={L4} parts={[[T`4 = ${amb('2')} \times ${amb('2')}`, wf(scene, 1, 'four')]]} size={64} />
      <Label x={560} y={488} center={false} size={50} color={AMB} start={wf(scene, 1, 'needs')} end={L4}>needs two 2s</Label>
      <Chip x={960} y={425} start={wf(scene, 1, 'odd')} end={L4} color={VIO} size={56}>number must be odd</Chip>
      <EqSplit x={100} y={590} end={L4} parts={[[T`9 = 3 \times 3`, wf(scene, 2, 'nine')]]} size={64} />
      <Chip x={560} y={590} start={wf(scene, 2, 'multiple')} end={L4} color={VIO} size={56}>not a multiple of 3</Chip>
      {/* L4 */}
      <Win from={L4} to={INF}>
        {[1, 2, 3, 4, 5, 6].map((n, i) => {
          const dim = !keep.includes(n);
          const o = dim ? 1 - 0.65 * ease(f, only, 12) : 1;
          const good = !dim && f >= only;
          return (
            <div key={n}>
              <div style={{ position: 'absolute', left: 435 + i * 180, top: 280, width: 150, height: 150, boxSizing: 'border-box', borderRadius: 26, background: good ? 'rgba(33,196,93,0.18)' : NEU, border: `6px solid ${good ? OK : '#cfd4e2'}`, fontSize: 84, fontWeight: 900, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', color: good ? OK : C.ink }}>{n}</div>
              {dim && <Strike x={435 + i * 180 + 10} y={350} w={130} start={only + 4 + i} />}
            </div>
          );
        })}
        <EqSplit x={500} y={500} parts={[[T`6 \times 1 =`, wf(scene, 3, 'six times')], [T`6`, wf(scene, 3, 'six', 0, 0, 2)]]} size={72} lastColor={OK} />
        <EqSplit x={500} y={620} parts={[[T`6 \times 5 =`, wf(scene, 3, 'gives')], [T`30`, wf(scene, 3, 'thirty')]]} size={72} lastColor={OK} />
      </Win>
    </>
  );
};

const CX0 = 96, CW = 48, CHT = 80;
const Cells: React.FC<{ y: number; opacity?: number; labels?: [number, number][] }> = ({ y, opacity = 1, labels = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity }}>
      {Array.from({ length: 36 }, (_, i) => {
        const n = i + 1;
        const lit = n === 6 || n === 30;
        return <div key={i} style={{ position: 'absolute', left: CX0 + i * CW, top: y, width: CW, height: CHT, boxSizing: 'border-box', background: lit ? OK : NEU, border: `3px solid ${lit ? OK : '#cfd4e2'}` }} />;
      })}
      {labels.map(([n, s]) => (
        <div key={n} style={{ position: 'absolute', left: CX0 + (n - 1) * CW + CW / 2 - 50, top: y - 72, width: 100, textAlign: 'center', fontSize: 56, fontWeight: 900, color: OK, opacity: ease(f, s, 8) }}>{n}</div>
      ))}
    </div>
  );
};

const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const t1 = wf(scene, 1, 'row'), t2 = wf(scene, 1, 'once');
  const my = 300 + 100 * ease(f, t1, 22) + 100 * ease(f, t2, 22);
  const cut = wf(scene, 2, 'twenty-five');
  const end = lineEnd(scene, 4);
  const a = wf(scene, 4, 'fifty');
  return (
    <>
      <Mini />
      <Win from={0} to={L3}>
        <Cells y={300} labels={[[6, wf(scene, 0, 'six')], [30, wf(scene, 0, 'thirty')]]} />
        <EqSplit x={100} y={450} end={L2} parts={[[W('remainder'), wf(scene, 0, 'remainder')], [T`6`, wf(scene, 0, 'six')], [W('or'), wf(scene, 0, 'or')], [T`30`, wf(scene, 0, 'thirty')], [T`\div 36`, wf(scene, 0, 'thirty-six')]]} size={64} />
        {f >= t2 && <Cells y={400} opacity={0.5} />}
        {f >= t1 && <Cells y={my} />}
        <Chip x={960} y={650} center start={wf(scene, 1, 'two')} color={VIO} soft size={60}>2 per block</Chip>
      </Win>
      <Win from={L3} to={INF}>
        <div style={{ position: 'absolute', left: CX0, top: 330, width: 1728, height: 90, boxSizing: 'border-box', borderRadius: 18, background: NEU, border: '6px solid #cfd4e2', opacity: 1 - ease(f, cut, 6) }} />
        {Array.from({ length: 25 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: CX0 + i * 69.12 + 2, top: 330, width: 65, height: 90, borderRadius: 10, background: i % 2 ? '#dfe3f0' : '#cfd9ff', opacity: ease(f, cut + i * 2, 6) }} />
        ))}
        <Label x={CX0} y={440} center={false} size={56} start={wf(scene, 2, 'one hundred')}>100</Label>
        <Label x={CX0 + 1728} y={440} start={wf(scene, 2, 'ninety-nine')}>999</Label>
        <Label x={960} y={236} size={60} weight={900} start={wf(scene, 2, 'nine hundred numbers')}>900 numbers</Label>
        <Chip x={960} y={500} center start={wf(scene, 2, 'exactly')} color={GRN} soft size={60}>
          <Tex tex={T`900 \div 36 \rightarrow 25 \text{ blocks}`} size={60} color={GRN} />
        </Chip>
      </Win>
      <Ans x={420} y={600} left={T`2 \times 25 =`} leftStart={L4} ansStart={a} ans="50" size={100} />
      <Chip x={1230} y={620} start={a} color={OK} size={60}>Same answer!</Chip>
      <Label x={960} y={765} start={wf(scene, 5, 'pick')} size={50} color={C.muted}>range = whole blocks → use the pattern</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ y: number; h: number; start: number; letter: string; strikeAt: number; children: React.ReactNode }> = ({ y, h, start, letter, strikeAt, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={960} y={y} w={900} h={h} start={start} />
      {f >= start && (
        <div style={{ position: 'absolute', left: 990, top: y + h / 2 - 40, width: 80, height: 80, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, start))})` }}>{letter}</div>
      )}
      <Strike x={984} y={y + h / 2 - 5} w={92} start={strikeAt} />
      <div style={{ position: 'absolute', left: 1090, top: y, height: h, display: 'flex', alignItems: 'center', gap: 8 }}>{children}</div>
    </>
  );
};
const Term: React.FC<{ tex: string; start: number; label?: string; labelAt?: number; minW?: number }> = ({ tex, start, label, labelAt = start, minW }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'relative', minWidth: minW, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>
      <Tex tex={tex} size={60} />
      {label && <div style={{ position: 'absolute', left: 0, top: 78, fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap', opacity: ease(f, labelAt, 8) }}>{label}</div>}
    </div>
  );
};
const Tag: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, start, 8), whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${RED}`, color: RED, borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900 }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wf(scene, 3, 'twice');
  const tiles = [108, 144, 180];
  return (
    <>
      <EqSplit x={100} y={230} parts={[[T`18 \times 6 \ldots 18 \times 55`, wf(scene, 0, 'eighteen times six')], [T`\rightarrow 50`, wf(scene, 0, 'fifty')]]} size={56} />
      <TCard y={180} h={230} start={wf(scene, 1, 'twenty-five')} letter="A" strikeAt={at(scene, 3)}>
        <Term tex={T`25 =`} start={wf(scene, 1, 'twenty-five')} />
        <Term tex={T`150`} start={wf(scene, 1, 'twenty-five', 0, 10)} />
        <Term tex={T`{} - 75`} minW={205} start={wf(scene, 1, 'seventy-five')} label="twelves" labelAt={wf(scene, 1, 'twelves')} />
        <Term tex={T`{} - 50`} start={wf(scene, 1, 'fifty')} label="eighteens" labelAt={wf(scene, 1, 'eighteens')} />
      </TCard>
      <TCard y={430} h={120} start={at(scene, 4)} letter="C" strikeAt={wf(scene, 4, 'forgets')}>
        <Term tex={T`75 = 150 - 75`} start={at(scene, 4)} />
        <Tag start={wf(scene, 4, 'nine')}>forgot 9</Tag>
      </TCard>
      <TCard y={570} h={120} start={at(scene, 5)} letter="D" strikeAt={wf(scene, 5, 'but')}>
        <Term tex={T`100 = 150 - 50`} start={at(scene, 5)} />
        <Tag start={wf(scene, 5, 'twelve')}>forgot 12</Tag>
      </TCard>
      <TCard y={710} h={120} start={at(scene, 6)} letter="E" strikeAt={wf(scene, 6, 'nothing')}>
        <Term tex={T`150`} start={at(scene, 6)} />
        <Tag start={wf(scene, 6, 'nothing')}>nothing taken away</Tag>
      </TCard>
      {/* L3: twice-struck tiles */}
      {tiles.map((v, i) => {
        const s = wf(scene, 2, 'thirty-six') + i * 4;
        if (f < s) return null;
        return (
          <div key={v}>
            <div style={{ position: 'absolute', left: 100 + i * 250, top: 330, width: 210, height: 110, boxSizing: 'border-box', borderRadius: 22, background: NEU, border: '6px solid #cfd4e2', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8) }}>{v}</div>
            <Strike x={106 + i * 250} y={370} w={198} start={tw + i * 4} />
            <Strike x={106 + i * 250} y={402} w={198} start={tw + 8 + i * 4} />
          </div>
        );
      })}
      <EqSplit x={100} y={460} parts={[[T`50 \div 2 =`, wf(scene, 2, 'half')], [T`25`, wf(scene, 2, 'twenty-five')]]} size={56} lastColor={RED} />
      <Label x={100} y={555} center={false} size={50} color={RED} start={tw}>taken away twice</Label>
      <EqSplit x={100} y={640} parts={[[T`150 - 75 - 50`, wf(scene, 3, 'back')], [T`{} + 25`, wf(scene, 3, 'back', 0, 6)], [T`= 50`, wf(scene, 3, 'fifty')]]} size={56} lastColor={OK} color={C.ink} />
      <Label x={100} y={730} center={false} size={52} color={OK} start={wf(scene, 3, 'add')}>add back once</Label>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ w: number; sz: number; y: number; secondAt: number }> = ({ w, sz, y, secondAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many numbers from 1 to 250 are multiples of 5,
      <span style={{ opacity: ease(f, secondAt, 10) }}> but multiples of neither 2 nor 3?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ w={1800} sz={64} y={300} secondAt={at(scene, 1)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ w={1240} sz={54} y={260} secondAt={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const a = wf(scene, 4, 'seventeen');
  return (
    <>
      <EqSplit x={100} y={190} parts={[[W('multiples of 5:'), wf(scene, 0, 'fifty')], [T`50`, wf(scene, 0, 'fifty', 0, 2)]]} size={64} />
      <Label x={780} y={316} center={false} size={48} weight={800} color={MET} start={wf(scene, 1, 'twenty-five')}>250 ÷ 10</Label>
      <Label x={780} y={416} center={false} size={48} weight={800} color={MET} start={wf(scene, 1, 'sixteen')}>250 ÷ 15 → 16</Label>
      <Label x={780} y={206} center={false} size={48} weight={800} color={MET} start={wf(scene, 0, 'fifty')}>250 ÷ 5</Label>
      <EqSplit x={100} y={300} parts={[[W('multiples of 10:'), wf(scene, 1, 'twenty-five')], [T`25`, wf(scene, 1, 'twenty-five', 0, 2)]]} size={64} color={RED} lastColor={RED} />
      <EqSplit x={100} y={400} parts={[[W('multiples of 15:'), wf(scene, 1, 'sixteen')], [T`16`, wf(scene, 1, 'sixteen', 0, 2)]]} size={64} color={RED} lastColor={RED} />
      <Label x={100} y={585} center={false} size={48} weight={800} color={MET} start={wf(scene, 2, 'eight')}>250 ÷ 30 → 8</Label>
      <EqSplit x={100} y={510} parts={[[W('multiples of 30:'), wf(scene, 2, 'eight')], [T`8`, wf(scene, 2, 'eight', 0, 2)], [W('taken away twice → add back'), wf(scene, 2, 'twice')]]} size={64} lastColor={OK} />
      <Ans x={100} y={650} left={T`50 - 25 - 16 + 8 =`} leftStart={wf(scene, 3, 'fifty')} ansStart={a} ans="17" size={100} />
      <Confetti x={1560} y={440} start={end} seed={6} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const s1 = wf(scene, 1, 'twice');
  const s2 = wf(scene, 1, 'back');
  return (
    <>
      <Label x={960} y={190} start={wf(scene, 0, 'start')} end={L3 + 400} size={70} weight={900}>Start with the main group.</Label>
      <Label x={960} y={300} start={wf(scene, 0, 'take')} end={L3 + 400} size={66} weight={800} color={VIO}>Take away each rule you don't want.</Label>
      <Label x={960} y={440} start={L2} end={L3 + 400} size={66} weight={900} color={GRN}>Taken away twice → add back once.</Label>
      {f >= L2 + 6 && (
        <>
          <div style={{ position: 'absolute', left: 810, top: 580, width: 300, height: 130, boxSizing: 'border-box', borderRadius: 24, background: NEU, border: '6px solid #cfd4e2', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L2 + 6, 8) }}>108</div>
          <Strike x={818} y={632} w={284} start={s1} />
          <Strike x={818} y={662} w={284} start={s1 + 8} end={s2 + 10} />
        </>
      )}
      <SignOff start={at(scene, 2, 0.1)} text="Count it both ways!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sixes': Sixes,
  'sol1-four': Four,
  'sol1-nine': Nine,
  'sol1-answer': Answer1,
  'sol2-why': Why,
  'sol2-blocks': Blocks,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the locker with "? ? ?" and the three rules. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Lars's", <span key="u" style={{ color: RED }}>Locker?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ width: 324, height: 432 }}><Door scale={0.9} shimmer /></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {RULES.map(([t, c], i) => (
          <div key={i} style={{ background: c, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{t}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void GRN;
void AMB;
