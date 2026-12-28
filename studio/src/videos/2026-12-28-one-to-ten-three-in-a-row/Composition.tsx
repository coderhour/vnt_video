import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-one-to-ten-three-in-a-row';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = C.muted;

const WMAP = new Map<string, (string | number)[][]>(Object.entries(WORDS));
const WS = (s: Scene, i: number): [string, number][] => {
  const v = WMAP.get(`${s.id}:${i}`);
  if (!v) throw new Error(`no words for ${s.id}:${i}`);
  return v.map((e): [string, number] => [String(e[0]), Number(e[1])]);
};
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase (hyphenated numbers are one word, e.g. "twenty-four"). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (others skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are plain text (ts px). */
const Pts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; ts?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, ts = 52, center = false, color = C.ink, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: ts, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`; optional dim window (opacity to .35 from `dimAt`). */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - 0.65 * ease(f, dimAt, 10));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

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
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** "all = with + without" style bar; `hl` = frame when the highlighted item lights up. */
const Bar: React.FC<{ y: number; start: number; items: string[]; hlIndex: number; hl: number; size?: number }> = ({ y, start, items, hlIndex, hl, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontSize: size, fontWeight: 900, opacity: ease(f, start, 10) }}>
      {items.map((t, i) => {
        const isOp = t === '=' || t === '+' || t === '−';
        if (isOp) return <span key={i} style={{ color: MUT }}>{t}</span>;
        const on = i === hlIndex && f >= hl;
        return (
          <span key={i} style={{ background: on ? AMB : '#fff', color: on ? '#fff' : C.ink, border: `4px solid ${on ? AMB : '#cfd4e2'}`, borderRadius: 999, padding: '4px 30px', transform: `scale(${on ? 1 + 0.12 * (1 - ease(f, hl, 14)) : 1})` }}>{t}</span>
        );
      })}
    </div>
  );
};

// ---------- number tiles ----------
type NS = 'out' | 'in' | 'free' | 'ghost';
const NT: React.FC<{ n: number; x: number; y: number; size: number; s?: NS; t?: number; op?: number }> = ({ n, x, y, size, s = 'out', t = -999, op = 1 }) => {
  const f = useCurrentFrame();
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 16)));
  const look = {
    in: { bg: GRN, fg: '#fff', bd: `5px solid ${GRN}` },
    out: { bg: '#fff', fg: '#8a91a0', bd: '5px solid #cfd4e2' },
    free: { bg: '#fff', fg: '#6f7690', bd: `5px dashed ${VIO}` },
    ghost: { bg: '#fff', fg: '#8a91a0', bd: '5px dashed #cfd4e2' },
  }[s];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: look.bg, color: look.fg, border: look.bd,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, Math.round(size * 0.53)), fontWeight: 900, transform: `scale(${1 + 0.12 * pl})`, opacity: op * (s === 'ghost' ? 0.55 : 1), boxShadow: s === 'in' ? '0 3px 10px rgba(12,194,129,0.30)' : '0 3px 10px rgba(30,40,80,0.08)' }}>
      {n}
    </div>
  );
};
type StFn = (n: number, f: number) => [NS, number];
const allOut: StFn = () => ['out', -999];
const NRow: React.FC<{ x0: number; y: number; size: number; gap: number; n?: number; st?: StFn; start?: number; end?: number }> = ({ x0, y, size, gap, n = 10, st = allOut, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const fo = 1 - ease(f, end - 7, 7);
  return (
    <>
      {range(n).map((i) => {
        const [s, t] = st(i + 1, f);
        return <NT key={i} n={i + 1} x={x0 + i * (size + gap)} y={y} size={size} s={s} t={t} op={ease(f, start + i * 2, 6) * fo} />;
      })}
    </>
  );
};
/** Rounded outline around tiles a..b (1-based) of a row. */
const Brk: React.FC<{ x0: number; y: number; size: number; gap: number; a: number; b: number; start: number; end?: number; color?: string; dashed?: boolean }> = ({ x0, y, size, gap, a, b, start, end = INF, color = GRN, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x0 + (a - 1) * (size + gap) - 12, top: y - 12, width: (b - a + 1) * size + (b - a) * gap + 24, height: size + 24, boxSizing: 'border-box', borderRadius: size * 0.28, border: `7px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many subsets of {mk(m1, <Tex tex={T`\{1, 2, 3, \ldots, 10\}`} size={sz} />)} contain {mk(m2, 'three consecutive integers')}? {mk(m3, '(The empty set counts as a subset.)')}
    </div>
  );
};
const QCardV: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number }> = ({ x = 60, y = 150, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Take the numbers 1 to 6. How many subsets have at least <span style={{ color: RED, fontWeight: 900 }}>TWO</span> numbers in a row?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const CHOICES = ['464', '504', '512', '520', '560'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number; w?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 22, w }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: w ? 'wrap' : 'nowrap', width: w, gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: w ? '0 14px' : '6px 24px', fontSize: size, lineHeight: w ? 1.15 : undefined, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transformOrigin: w ? '0 50%' : undefined, transform: `scale(${(1 + 0.1 * p) * Math.min(w ? 1.04 : 1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const INTRO_IN = [2, 5, 6, 7, 10];
const TX0 = 270, TGAP = 20, TSZ = 120;
const Intro: SceneComponent = ({ scene }) => {
  const cues = [wf(scene, 0, 'picks'), wf(scene, 0, 'some'), wf(scene, 0, 'numbers'), wf(scene, 0, 'from'), wf(scene, 0, 'ten')];
  const three = wf(scene, 0, 'three in a row');
  const st: StFn = (n, f) => {
    const i = INTRO_IN.indexOf(n);
    return i >= 0 && f >= cues[i] ? ['in', cues[i]] : ['out', -999];
  };
  return (
    <>
      <NRow x0={TX0} y={420} size={TSZ} gap={TGAP} st={st} />
      <Brk x0={TX0} y={420} size={TSZ} gap={TGAP} a={5} b={7} start={three} />
      <Label x={TX0 + 6 * (TSZ + TGAP) - TGAP / 2 - 70} y={320} center start={three + 4} size={64} color={GRN} weight={900}>3 in a row</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const Wd = 10 * TSZ + 9 * TGAP;
  const pulses = [wf(scene, 3, 'four hundred sixty-four'), wf(scene, 3, 'five hundred four'), wf(scene, 3, 'five hundred twelve'), wf(scene, 3, 'five hundred twenty'), wf(scene, 3, 'five hundred sixty')];
  const st: StFn = (n) => (INTRO_IN.includes(n) ? ['in', -999] : ['out', -999]);
  return (
    <>
      <div style={{ position: 'absolute', left: TX0, top: 420 - 290 * k, width: Wd, height: TSZ, transformOrigin: '50% 0', transform: `scale(${1 - 0.25 * k})` }}>
        <NRow x0={0} y={0} size={TSZ} gap={TGAP} st={st} />
      </div>
      <QCard y={262} w={1800} sz={54} start={4} m1={wf(scene, 1, 'set')} m2={wf(scene, 2, 'three consecutive')} m3={wf(scene, 2, 'the empty')} />
      <ChoiceRow x={120} y={560} size={64} start={6} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const AX = 270;
const Asked: SceneComponent = ({ scene }) => {
  const all = wf(scene, 0, 'all of'), some = wf(scene, 0, 'some of'), none = wf(scene, 0, 'none');
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const c1 = sq(scene, 1, 'four five six', 'like');
  const lng = wf(scene, 1, 'longer');
  const c2 = sq(scene, 2, 'two three five six');
  const gap = wf(scene, 2, 'gap');
  const SOME = [1, 3, 6, 8, 10];
  const st: StFn = (n, f) => {
    if (f >= L2) { const i = [2, 3, 5, 6].indexOf(n); return i >= 0 && f >= c2[i] ? ['in', c2[i]] : ['out', -999]; }
    if (f >= L1) {
      const i = [4, 5, 6].indexOf(n);
      if (i >= 0 && f >= c1[i]) return ['in', c1[i]];
      return n === 7 && f >= lng ? ['in', lng] : ['out', -999];
    }
    if (f >= none) return ['out', -999];
    if (f >= some) return SOME.includes(n) ? ['in', some] : ['out', -999];
    if (f >= all) return ['in', all];
    return ['out', -999];
  };
  const BY = 520;
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={340} size={48} gap={20} />
      <NRow x0={AX} y={BY} size={TSZ} gap={TGAP} st={st} start={4} />
      <Label x={960} y={680} center start={all} end={some} size={60} color={GRN} weight={900}>all of them</Label>
      <Label x={960} y={680} center start={some} end={none} size={60} color={GRN} weight={900}>some of them</Label>
      <Label x={960} y={680} center start={none} end={L1} size={60} color={MUT} weight={900}>none at all</Label>
      <Brk x0={AX} y={BY} size={TSZ} gap={TGAP} a={4} b={6} start={c1[2] + 4} end={lng} />
      <Brk x0={AX} y={BY} size={TSZ} gap={TGAP} a={4} b={7} start={lng} end={L2} />
      <Label x={960} y={680} center start={c1[2] + 6} end={L2} size={60} color={GRN} weight={900}>✓ 3 in a row</Label>
      <Brk x0={AX} y={BY} size={TSZ} gap={TGAP} a={4} b={4} start={gap} color={RED} dashed />
      <Label x={AX + 3 * (TSZ + TGAP) + TSZ / 2} y={655} center start={gap} size={52} color={RED}>gap</Label>
      <Label x={960} y={725} center start={gap + 10} size={60} color={RED} weight={900}>✕ doesn't count</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={430} size={48} gap={18} />
    <NRow x0={60} y={590} size={96} gap={12} start={6} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCardV w={1240} sz={48} y={150} />
    <NRow x0={60} y={430} size={96} gap={12} n={6} start={6} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1: plan ----------
const Sol1Plan: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const two = wf(scene, 0, 'two choices');
  const ten = wf(scene, 0, 'ten');
  return (
    <>
      <NRow x0={TX0} y={170} size={TSZ} gap={TGAP} />
      {range(10).map((i) => (
        <Label key={i} x={TX0 + i * (TSZ + TGAP) + TSZ / 2} y={305} center start={two + i * 3} end={L2} size={64} color={VIO} weight={900}>2</Label>
      ))}
      <Pts x={270} y={450} end={L2} size={64} parts={[[T`2 \times 2 \times \cdots \times 2`, ten], [T`= 2^{10}`, wf(scene, 0, 'over')], [T`= 1024`, wf(scene, 0, 'one thousand')]]} lastColor={C.ink} />
      <Win from={L2} to={L3}>
        <Bar y={450} start={L2 + 4} items={['all', '=', 'with', '+', 'without']} hlIndex={4} hl={wf(scene, 1, 'without')} />
      </Win>
      <Win from={L3}>
        <Chip x={960} y={450} center start={wf(scene, 2, 'call')} color={GRN} size={64}>good = no 3 in a row</Chip>
      </Win>
    </>
  );
};

// ---------- table machinery ----------
const COL = { fl: 190, c0: 480, c1: 740, c2: 1000, tot: 1260 };
const rowTop = (k: number) => 175 + (k - 1) * 62;
const rowCy = (k: number) => rowTop(k) + 31;
const HeadText: React.FC<{ cx: number; text: string; start: number; y?: number }> = ({ cx, text, start, y = 112 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return <div style={{ position: 'absolute', left: cx - 160, width: 320, textAlign: 'center', top: y, fontSize: 52, lineHeight: 1.15, fontWeight: 900, color: MUT, opacity: p }}>{text}</div>;
};
const Cell: React.FC<{ cx: number; k: number; text: string | number; at: number; from?: [number, number]; color?: string; weight?: number }> = ({ cx, k, text, at: a, from, color = C.ink, weight = 900 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = ease(f, a, 14);
  const x = from ? from[0] + (cx - from[0]) * p : cx;
  const y = from ? from[1] + (rowCy(k) - from[1]) * p : rowCy(k);
  return (
    <div style={{ position: 'absolute', left: x - 90, top: y - 31, width: 180, height: 62, lineHeight: '62px', textAlign: 'center', fontSize: 54, fontWeight: weight, color, opacity: from ? 0.3 + 0.7 * p : ease(f, a, 6) }}>{text}</div>
  );
};
const Band: React.FC<{ k: number; x1: number; x2: number; start: number; color?: string; solid?: boolean }> = ({ k, x1, x2, start, color = 'rgba(123,97,255,0.07)', solid = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x1, top: rowTop(k) + 3, width: x2 - x1, height: 56, boxSizing: 'border-box', borderRadius: 16, background: solid ? 'transparent' : color, border: solid ? `5px solid ${color}` : 'none', opacity: ease(f, start, 8) }} />;
};

type RowT = { fl: number; c: number[]; t: number };
/** One table row: label, cells sliding in from the row above (first from the previous total, others from the left neighbour). */
const TRow: React.FC<{ k: number; cols: number[]; vals: number[]; tot: number | string; tm: RowT; totColor?: string; slide?: boolean; flX?: number }> = ({ k, cols, vals, tot, tm, totColor = C.ink, slide = true, flX = COL.fl }) => {
  const prevTotX = cols[cols.length - 1];
  return (
    <>
      <Band k={k} x1={80} x2={prevTotX + 160} start={tm.fl} />
      <Cell cx={flX} k={k} text={k} at={tm.fl} color={MUT} />
      {vals.map((v, j) => (
        <Cell key={j} cx={cols[j]} k={k} text={v} at={tm.c[j]} from={k > 1 && slide ? [j === 0 ? prevTotX : cols[j - 1], rowCy(k - 1)] : undefined} color={C.ink} />
      ))}
      <Cell cx={prevTotX} k={k} text={tot} at={tm.t} color={totColor} />
    </>
  );
};

// ---------- arrows and legends ----------
const Arrow: React.FC<{ a: [number, number]; b: [number, number]; color: string; start: number; label?: string; lt?: number }> = ({ a, b, color, start, label, lt = 0.3 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  const x2 = a[0] + (b[0] - a[0]) * p, y2 = a[1] + (b[1] - a[1]) * p;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hl = 26;
  const pts = [[x2, y2], [x2 - hl * Math.cos(ang - 0.45), y2 - hl * Math.sin(ang - 0.45)], [x2 - hl * Math.cos(ang + 0.45), y2 - hl * Math.sin(ang + 0.45)]].map((q) => q.join(',')).join(' ');
  const lx = a[0] + (b[0] - a[0]) * lt, ly = a[1] + (b[1] - a[1]) * lt;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={a[0]} y1={a[1]} x2={x2} y2={y2} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <polygon points={pts} fill={color} />
      </svg>
      {label && (
        <div style={{ position: 'absolute', left: lx, top: ly - 30, transform: 'translateX(-50%)', background: '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '0 16px', fontSize: 48, lineHeight: '54px', fontWeight: 900, color, opacity: ease(f, start + 8, 8), whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};
const LEGEND: [string, string, string][] = [['OUT', 'any → 0', VIO], ['IN', '0 → 1', GRN], ['IN', '1 → 2', GRN], ['IN', '2 → ✕', RED]];
const Legend: React.FC<{ ats: number[]; n?: number; x?: number }> = ({ ats, n = 4, x = 1470 }) => {
  const f = useCurrentFrame();
  const items = n === 4 ? LEGEND : [LEGEND[0], LEGEND[1], ['IN', '1 → ✕', RED] as [string, string, string]];
  return (
    <>
      {items.map(([a, b, c], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: 135 + i * 66, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, ats[i], 10), transform: `translateX(${(1 - ease(f, ats[i], 10)) * 20}px)` }}>
          <span style={{ color: c, fontWeight: 900 }}>{a}</span> {b}
        </div>
      ))}
    </>
  );
};

// ---------- sol1: columns ----------
const Icons: React.FC<{ cx: number; y: number; kinds: boolean[]; start: number }> = ({ cx, y, kinds, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 110, top: y, width: 220, height: 90, boxSizing: 'border-box', borderRadius: 20, border: '4px dashed #b5bccd', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: ease(f, start, 10) }}>
      <span style={{ fontSize: 56, fontWeight: 900, color: MUT, lineHeight: 1, marginTop: -8 }}>…</span>
      {kinds.map((on, i) => (
        <div key={i} style={{ width: 52, height: 52, boxSizing: 'border-box', borderRadius: 11, background: on ? GRN : '#fff', border: `5px solid ${on ? GRN : '#cfd4e2'}` }} />
      ))}
    </div>
  );
};
const Sol1Columns: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const z = wf(scene, 0, 'zero'), o = wf(scene, 0, 'one'), t2 = wf(scene, 0, 'two');
  const Y1 = 200, Y2 = 520;
  const o1 = wf(scene, 1, 'leaving'), o2 = wf(scene, 1, 'any good'), o3 = wf(scene, 1, 'drops');
  const h1 = wf(scene, 2, 'zero becomes'), h2 = wf(scene, 2, 'one becomes');
  const th = wf(scene, 3, 'three in a row');
  const out = wf(scene, 3, 'thrown out');
  const CX = [COL.c0, COL.c1, COL.c2];
  return (
    <>
      <HeadText cx={COL.c0} text="streak 0" start={z} y={115} />
      <HeadText cx={COL.c1} text="streak 1" start={o} y={115} />
      <HeadText cx={COL.c2} text="streak 2" start={t2} y={115} />
      <Label x={60} y={Y1 + 18} start={z} size={48} color={MUT}>now</Label>
      <Icons cx={COL.c0} y={Y1} kinds={[false]} start={z} />
      <Icons cx={COL.c1} y={Y1} kinds={[false, true]} start={o} />
      <Icons cx={COL.c2} y={Y1} kinds={[true, true]} start={t2} />
      <Chip x={960} y={360} center start={wf(scene, 0, 'streak')} end={L2} color={VIO} soft size={56}>numbers in a row at the end</Chip>
      <Win from={L2}>
        <Label x={60} y={Y2 + 18} start={L2} size={48} color={MUT}>next</Label>
        {CX.map((cx, i) => <Icons key={i} cx={cx} y={Y2} kinds={[[false], [false, true], [true, true]][i]} start={L2 + 4 + i * 3} />)}
        {CX.map((cx, i) => <Arrow key={i} a={[cx, Y1 + 95]} b={[400 + i * 80, Y2 - 5]} color={VIO} start={[o1, o2, o3][i]} label="OUT" lt={0.2} />)}
        <Arrow a={[COL.c0 + 60, Y1 + 95]} b={[700, Y2 - 5]} color={GRN} start={h1} label="IN" lt={0.65} />
        <Arrow a={[COL.c1 + 25, Y1 + 95]} b={[960, Y2 - 5]} color={GRN} start={h2} label="IN" lt={0.65} />
        <Arrow a={[COL.c2, Y1 + 95]} b={[1210, 470]} color={RED} start={th} label="IN" lt={0.3} />
        <Label x={1250} y={440} start={th + 14} size={96} color={RED} weight={900}>✕</Label>
        <Label x={1120} y={640} start={out - 8} size={52} color={RED}>3 in a row: thrown out</Label>
      </Win>
      <Legend ats={[o1, h1, h2, th]} />
    </>
  );
};

// ---------- sol1: table ----------
const ROWS = [[1, 1, 0], [2, 1, 1], [4, 2, 1], [7, 4, 2], [13, 7, 4], [24, 13, 7], [44, 24, 13], [81, 44, 24], [149, 81, 44], [274, 149, 81]];
const TOTS = [2, 4, 7, 13, 24, 44, 81, 149, 274, 504];
const COLS3 = [COL.c0, COL.c1, COL.c2, COL.tot];
const Sol1Table: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L6 = at(scene, 6) + 45; // the 13 stays on for 2 s
  const rows: RowT[] = [];
  const mk5 = (line: number, words: string, after?: string) => {
    const q = sq(scene, line, words, after);
    rows.push({ fl: q[0], c: [q[1], q[2], q[3]], t: q[4] });
  };
  mk5(0, 'one one one zero two', 'the number');
  mk5(0, 'two two one one four', 'up to');
  mk5(1, 'three four two one seven', 'up to');
  mk5(2, 'four seven four two thirteen');
  mk5(2, 'five thirteen seven four twenty-four');
  mk5(3, 'six twenty-four thirteen seven forty-four');
  mk5(3, 'seven forty-four twenty-four thirteen eighty-one', 'forty-four up to');
  const q8 = sq(scene, 4, 'eight eighty-one forty-four twenty-four', 'up to');
  rows.push({ fl: q8[0], c: [q8[1], q8[2], q8[3]], t: wf(scene, 4, 'one hundred') });
  rows.push({ fl: wf(scene, 6, 'nine'), c: [wf(scene, 6, 'one hundred'), wf(scene, 6, 'eighty-one'), wf(scene, 6, 'forty-four')], t: wf(scene, 6, 'two hundred') });
  rows.push({ fl: wf(scene, 7, 'ten'), c: [wf(scene, 7, 'two hundred'), wf(scene, 7, 'one hundred'), wf(scene, 7, 'eighty-one')], t: wf(scene, 7, 'five hundred') });
  const f = useCurrentFrame();
  const only = wf(scene, 1, 'only');
  const fourth = wf(scene, 5, 'fourth');
  const three = wf(scene, 5, 'three totals');
  const bef = wf(scene, 5, 'before');
  const wo = wf(scene, 8, 'without');
  const end9 = lineEnd(scene, 9);
  const m1 = wf(scene, 9, 'one thousand'), m2 = wf(scene, 9, 'five hundred'), m3 = wf(scene, 9, 'twenty');
  return (
    <>
      <HeadText cx={COL.fl} text="up to" start={0} />
      <HeadText cx={COL.c0} text="streak 0" start={0} />
      <HeadText cx={COL.c1} text="streak 1" start={0} />
      <HeadText cx={COL.c2} text="streak 2" start={0} />
      <HeadText cx={COL.tot} text="total" start={0} />
      <Legend ats={[0, 0, 0, 0]} />
      {ROWS.map((r, i) => (
        <TRow key={i} k={i + 1} cols={COLS3} vals={r} tot={TOTS[i]} tm={rows[i]} totColor={i === 9 && f >= wo ? AMB : C.ink} />
      ))}
      {/* L1: only the pick with all three numbers is gone */}
      <Label x={1470} y={400} start={only} end={L2} size={48} color={RED}>this one is gone</Label>
      <NRow x0={1470} y={478} size={64} gap={10} n={3} st={() => ['in', -999]} start={only + 8} end={L2} />
      <Brk x0={1470} y={478} size={64} gap={10} a={1} b={3} start={only + 14} end={L2} color={RED} />
      {/* L5: the shortcut */}
      <Win from={fourth - 4} to={L6}>
        <Band k={4} x1={COL.tot - 130} x2={COL.tot + 130} start={fourth} color={AMB} solid />
        {[1, 2, 3].map((k) => <Band key={k} k={k} x1={COL.tot - 130} x2={COL.tot + 130} start={three} color={AMB} solid />)}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, three, 10) }}>
          <path d={`M ${COL.tot + 134} ${rowCy(1)} H 1410 V ${rowCy(4)} H ${COL.tot + 144}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
          <polygon points={`${COL.tot + 140},${rowCy(4)} ${COL.tot + 166},${rowCy(4) - 14} ${COL.tot + 166},${rowCy(4) + 14}`} fill={AMB} />
        </svg>
        <Label x={1470} y={415} start={fourth} size={48} color={AMB}>from row 4 on</Label>
        <Pts x={1470} y={475} parts={[[T`2`, three], [T`{} + 4`, three + 8], [T`{} + 7`, three + 16], [T`{} = 13`, bef]]} size={50} gap={4} />
      </Win>
      {/* L8-L9: the tag, then the subtraction */}
      <Band k={10} x1={COL.tot - 130} x2={COL.tot + 130} start={wo} color={AMB} solid />
      <Label x={1470} y={415} start={wo} end={at(scene, 9)} size={48} color={AMB}>WITHOUT</Label>
      <Label x={1470} y={475} start={wo} end={at(scene, 9)} size={48} color={AMB}>3 in a row</Label>
      <Pts x={1470} y={405} parts={[[T`1024`, m1], [T`{} - 504 =`, m2]]} size={56} gap={4} />
      <Pts x={1470} y={462} parts={[[T`520`, m3]]} size={64} lastColor={OK} />
      <ChoiceRow x={1450} y={560} w={430} size={48} gap={8} greenAt={wf(scene, 9, 'choice')} />
      <Confetti x={1580} y={500} start={end9} seed={4} />
      <Chime start={end9} />
    </>
  );
};

// ---------- sol2: where the first run starts ----------
const S2 = { x0: 60, y: 250, size: 96, gap: 14 };
const s2x = (n: number) => S2.x0 + (n - 1) * (S2.size + S2.gap);
type Lab = [number, number, number, string, string];
type Ph = { from: number; s: number; run: number[]; out?: [number, number]; free: [number, number, number][]; good?: [number, number, number]; flash?: [number, number, number]; labs: Lab[]; eq?: Part[] };
const TALLY: [number, number][] = [[1, 128], [2, 64], [3, 64], [4, 64], [5, 56], [6, 52], [7, 48], [8, 44]];
const Tally: React.FC<{ ats: number[]; hot: number[]; head: number }> = ({ ats, hot, head }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={1250} y={125} start={head} size={48} color={MUT}>start → ways</Label>
      {TALLY.map(([s, v], i) => f >= ats[i] && (
        <div key={i} style={{ position: 'absolute', left: 1250, top: 190 + i * 62, width: 420, height: 58, boxSizing: 'border-box', borderRadius: 16, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap',
          background: f >= hot[i] ? 'rgba(245,159,10,0.22)' : '#fff', border: `4px solid ${f >= hot[i] ? AMB : '#e3e6ee'}`, opacity: ease(f, ats[i], 8), transform: `translateX(${(1 - ease(f, ats[i], 10)) * 30}px)` }}>
          <span style={{ color: MUT }}>start</span><span>{s}</span><span style={{ color: MUT }}>→</span><span>{v}</span>
        </div>
      ))}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const run3 = (t: number) => [t, t + 4, t + 8];
  const r1 = sq(scene, 1, 'one one two three', 'start at');
  const fromB = w(7, 'start at seven');
  const raw: Ph[] = [
    { from: L(1), s: 1, run: [r1[1], r1[2], r1[3]], free: [[4, 10, w(1, 'other')]], labs: [[4, 10, w(1, 'other'), 'free', VIO]],
      eq: [[T`2^7 =`, w(1, 'seven')], [T`128`, w(1, 'one hundred')]] },
    { from: L(2), s: 2, run: run3(w(2, 'two')), out: [1, w(2, 'out')], free: [[5, 10, w(2, 'six')]], labs: [[1, 1, w(2, 'out'), 'out', MUT], [5, 10, w(2, 'six'), 'free', VIO]],
      eq: [[T`2^6 =`, w(2, 'six')], [T`64`, w(2, 'sixty-four')]] },
    { from: L(3), s: 3, run: run3(w(3, 'three')), out: [2, w(3, 'out')], free: [[1, 1, w(3, 'one')], [6, 10, w(3, 'five')]],
      labs: [[2, 2, w(3, 'out'), 'out', MUT], [1, 1, w(3, 'one'), 'free', VIO], [6, 10, w(3, 'five'), 'free', VIO]],
      eq: [[T`2 \times 32 =`, w(3, 'five')], [T`64`, w(3, 'sixty-four')]] },
    { from: L(4), s: 4, run: run3(w(4, 'four')), out: [3, w(4, 'out')], free: [[1, 2, w(4, 'two')], [7, 10, w(4, 'four free')]],
      labs: [[3, 3, w(4, 'out'), 'out', MUT], [1, 2, w(4, 'two'), 'free', VIO], [7, 10, w(4, 'four free'), 'free', VIO]],
      eq: [[T`4 \times 16 =`, w(4, 'four free')], [T`64`, w(4, 'sixty-four')]] },
    { from: L(5), s: 5, run: run3(w(5, 'five')), out: [4, w(5, 'take')], free: [], good: [1, 3, w(5, 'numbers')], flash: [1, 3, w(5, 'earlier')],
      labs: [[4, 4, w(5, 'take'), 'out', MUT], [1, 3, w(5, 'numbers'), 'good', VIO]] },
    { from: L(6), s: 5, run: run3(w(6, 'five')), out: [4, w(6, 'five')], free: [[8, 10, w(6, 'eight')]], good: [1, 3, w(6, 'table')],
      labs: [[4, 4, w(6, 'five'), 'out', MUT], [1, 3, w(6, 'table'), 'good', VIO], [8, 10, w(6, 'eight'), 'free', VIO]],
      eq: [[T`7`, w(6, 'seven')], [T`{} \times 8 =`, w(6, 'eight')], [T`56`, w(6, 'fifty-six')]] },
    { from: L(7), s: 6, run: run3(w(7, 'six')), out: [5, w(7, 'six')], free: [[9, 10, w(7, 'times')]], good: [1, 4, w(7, 'thirteen')],
      labs: [[5, 5, w(7, 'six'), 'out', MUT], [1, 4, w(7, 'thirteen'), 'good', VIO], [9, 10, w(7, 'times'), 'free', VIO]],
      eq: [[T`13 \times 4 =`, w(7, 'thirteen')], [T`52`, w(7, 'fifty-two')]] },
    { from: fromB, s: 7, run: run3(w(7, 'seven')), out: [6, w(7, 'seven')], free: [[10, 10, w(7, 'times', 0, 0, 1)]], good: [1, 5, w(7, 'twenty-four')],
      labs: [[6, 6, w(7, 'seven'), 'out', MUT], [1, 5, w(7, 'twenty-four'), 'good', VIO], [10, 10, w(7, 'times', 0, 0, 1), 'free', VIO]],
      eq: [[T`24 \times 2 =`, w(7, 'twenty-four')], [T`48`, w(7, 'forty-eight')]] },
    { from: L(8), s: 8, run: run3(w(8, 'eight')), out: [7, w(8, 'eight')], free: [], good: [1, 6, w(8, 'forty-four')],
      labs: [[7, 7, w(8, 'eight'), 'out', MUT], [1, 6, w(8, 'forty-four'), 'good', VIO]],
      eq: [[T`44`, w(8, 'forty-four')], [T`{} \times 1`, w(8, 'nothing')], [T`{} = 44`, w(8, 'forty-four', 0, 0, 1)]] },
  ];
  const ends = [...raw.slice(1).map((p) => p.from), L(9)];
  const stateOf: StFn = (n, fr) => {
    let ph: Ph | null = null;
    for (const p of raw) if (fr >= p.from) ph = p;
    if (!ph) return ['out', -999];
    const k = n - ph.s;
    if (k >= 0 && k < 3 && fr >= ph.run[k]) return ['in', ph.run[k]];
    if (ph.flash && n >= ph.flash[0] && n <= ph.flash[1] && fr >= ph.flash[2]) return ['in', ph.flash[2]];
    if (ph.out && n === ph.out[0] && fr >= ph.out[1]) return ['out', ph.out[1]];
    for (const [lo, hi, t] of ph.free) if (n >= lo && n <= hi && fr >= t) return ['free', t];
    return ['out', -999];
  };
  // L0: the bracket steps over the starts
  const t0 = w(0, 'where');
  const add = w(9, 'add');
  const ats = [w(1, 'twenty-eight'), w(2, 'sixty-four'), w(3, 'sixty-four'), w(4, 'sixty-four'), w(6, 'fifty-six'), w(7, 'fifty-two'), w(7, 'forty-eight'), w(8, 'forty-four', 0, 0, 1)];
  const sumP = ['128', '{} + 64', '{} + 64', '{} + 64', '{} + 56', '{} + 52', '{} + 48', '{} + 44'];
  const flash = raw[4].flash;
  return (
    <>
      <Tally ats={ats} hot={range(8).map((i) => add + i * 6)} head={L(1)} />
      {raw.map((p, i) => p.good && (
        <Win key={i} from={p.good[2]} to={ends[i]}>
          <div style={{ position: 'absolute', left: s2x(p.good[0]) - 12, top: S2.y - 14, width: (p.good[1] - p.good[0] + 1) * S2.size + (p.good[1] - p.good[0]) * S2.gap + 24, height: S2.size + 28, borderRadius: 22, background: 'rgba(123,97,255,0.14)' }} />
        </Win>
      ))}
      <NRow x0={S2.x0} y={S2.y} size={S2.size} gap={S2.gap} st={stateOf} end={L(9)} />
      {range(8).map((i) => (
        <Brk key={i} x0={S2.x0} y={S2.y} size={S2.size} gap={S2.gap} a={i + 1} b={i + 3} start={t0 + i * 9} end={i === 7 ? L(1) : t0 + (i + 1) * 9} />
      ))}
      {raw.map((p, i) => (
        <Brk key={i} x0={S2.x0} y={S2.y} size={S2.size} gap={S2.gap} a={p.s} b={p.s + 2} start={p.run[0]} end={ends[i]} />
      ))}
      {raw.map((p, i) => p.labs.map(([lo, hi, t, text, col], j) => (
        <Label key={`${i}-${j}`} x={(s2x(lo) + s2x(hi) + S2.size) / 2} y={372} center start={t} end={p.flash && text === 'good' ? p.flash[2] : ends[i]} size={48} color={col}>{text}</Label>
      )))}
      {raw.map((p, i) => p.eq && <Pts key={i} x={60} y={470} parts={p.eq} size={64} gap={10} end={ends[i]} />)}
      {/* L4: an earlier run sneaks in */}
      {flash && (
        <Win from={flash[2]} to={L(6)}>
          <Brk x0={S2.x0} y={S2.y} size={S2.size} gap={S2.gap} a={1} b={3} start={flash[2] + 6} color={RED} />
          <Label x={60} y={470} start={flash[2] + 10} size={52} color={RED}>✕ that run starts at 1</Label>
        </Win>
      )}
      {/* L6: the table's row 3 flies in */}
      <FlyChip start={w(6, 'seven')} end={L(7)} />
      <Label x={60} y={470} start={w(6, 'table')} end={w(6, 'seven')} size={52} color={VIO}>the table counts these</Label>
      {/* L9: add the eight starts */}
      <Pts x={60} y={290} parts={sumP.slice(0, 4).map((t, i): Part => [t, add + i * 6])} size={56} gap={4} />
      <Pts x={60} y={380} parts={sumP.slice(4).map((t, i): Part => [t, add + (i + 4) * 6]).concat([[T`{} = 520`, w(9, 'five hundred')]])} size={56} gap={4} lastColor={OK} />
      <Chip x={60} y={500} start={w(10, 'table')} color={GRN} size={56}>table = less work</Chip>
      <Chip x={60} y={600} start={w(10, 'check')} color={VIO} size={56}>this way = a check</Chip>
    </>
  );
};
const FlyChip: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18);
  const tx = (s2x(1) + s2x(3) + S2.size) / 2;
  return (
    <div style={{ position: 'absolute', left: 700 + (tx - 700) * p, top: 650 + (565 - 650) * p, transform: 'translateX(-50%)', background: GRN, color: '#fff', borderRadius: 999, padding: '0 36px', fontSize: 56, lineHeight: '66px', fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>7 ways</div>
  );
};

// ---------- traps ----------
const HeadChip: React.FC<{ l: string; v: string; color?: string }> = ({ l, v, color = RED }) => (
  <div style={{ display: 'inline-flex', gap: 14, background: color, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 52, fontWeight: 900 }}><span>{l}</span><span>{v}</span></div>
);
const TCard: React.FC<{ x: number; y: number; w: number; h: number; at: number; dimAt?: number; l: string; v: string; children?: React.ReactNode }> = ({ x, y, w, h, at: a, dimAt = INF, l, v, children }) => (
  <Win from={a} dimAt={dimAt}>
    <Card x={x} y={y} w={w} h={h} start={a} color={RED} />
    <div style={{ position: 'absolute', left: x + 28, top: y + 20 }}><HeadChip l={l} v={v} /></div>
    <Label x={x + w - 100} y={y + 14} start={a + 8} size={72} color={RED} weight={900}>✕</Label>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const CW = 570, CH = 285, Y1 = 135;
  const XB = 80, XC = 675, XE = 1270;
  const AY = 432, AX0 = 110, AS = 72, AG = 12, TY = 545;
  const ax = (n: number) => AX0 + (n - 1) * (AS + AG);
  const run3 = w(2, 'three');
  const never = w(2, 'never');
  const r4 = sq(scene, 4, 'one two three five six seven', 'like');
  const EX = [1, 2, 3, 5, 6, 7];
  const st: StFn = (n, f) => {
    if (f >= L(4)) { const i = EX.indexOf(n); return i >= 0 && f >= r4[i] ? ['in', r4[i]] : ['out', -999]; }
    if (n >= 6 && n <= 8) return f >= run3 ? ['in', run3] : ['out', -999];
    if (n <= 4) return f >= never ? ['ghost', never] : ['out', -999];
    return ['out', -999];
  };
  return (
    <>
      <TCard x={XB} y={Y1} w={CW} h={CH} at={0} dimAt={L(1)} l="B" v="504">
        <Pts x={XB + 30} y={Y1 + 105} parts={[[T`504 =`, w(0, 'counts')], [<span key="w" style={{ color: AMB }}>WITHOUT</span>, w(0, 'without')]]} size={56} />
        <Chip x={XB + 30} y={Y1 + 184} start={w(0, 'early')} color={RED} soft size={48}>stops too early</Chip>
      </TCard>
      <TCard x={XC} y={Y1} w={CW} h={CH} at={L(1)} dimAt={L(2)} l="C" v="512">
        <Pts x={XC + 30} y={Y1 + 105} parts={[[T`512 =`, w(1, 'five hundred twelve')], [T`1024 \div 2`, w(1, 'half')]]} size={56} />
        <Chip x={XC + 30} y={Y1 + 184} start={w(1, 'guessed')} color={RED} soft size={48}>a guess</Chip>
      </TCard>
      <TCard x={XE} y={Y1} w={CW} h={CH} at={L(7)} l="E" v="560">
        <Pts x={XE + 30} y={Y1 + 105} parts={[[T`560 =`, w(7, 'taking')], [T`1024 - 464`, w(7, 'four hundred sixty-four')]]} size={56} />
        <Chip x={XE + 30} y={Y1 + 184} start={w(7, 'taking')} color={RED} soft size={48}>taken from all</Chip>
      </TCard>
      <TCard x={80} y={AY} w={1760} h={404} at={L(2)} dimAt={L(7)} l="A" v="464">
        <Label x={420} y={AY + 24} start={w(2, 'runs')} size={48} color={MUT}>run = 3 or more in a row</Label>
        <NRow x0={AX0} y={TY} size={AS} gap={AG} st={st} start={L(2) + 4} />
        <Brk x0={AX0} y={TY} size={AS} gap={AG} a={6} b={8} start={run3 + 8} end={L(4)} />
        <Label x={ax(5) + AS / 2} y={TY + 90} center start={w(2, 'start')} end={L(4)} size={48} color={MUT}>out</Label>
        <Label x={(ax(1) + ax(4) + AS) / 2} y={TY + 90} center start={never} end={L(4)} size={48} color={RED}>not checked</Label>
        <Brk x0={AX0} y={TY} size={AS} gap={AG} a={1} b={3} start={r4[2] + 4} />
        <Brk x0={AX0} y={TY} size={AS} gap={AG} a={5} b={7} start={r4[5] + 4} />
        <Label x={AX0} y={TY + 100} start={w(4, 'counted')} size={48} color={RED}>counted at start 1 AND at start 5</Label>
        <Pts x={1000} y={AY + 70} size={64} gap={4} parts={[[T`128`, w(3, 'one hundred')], [T`{} + 7 \times 64`, w(3, 'plus')], [T`{} = 576`, w(3, 'five hundred seventy-six')]]} />
        <Pts x={1000} y={AY + 170} size={64} gap={4} parts={[[T`576 - 56`, w(5, 'fifty-six')], [T`{} = 520`, w(5, 'five hundred twenty')]]} lastColor={OK} />
        <Pts x={1000} y={AY + 270} size={64} gap={4} parts={[[T`520 - 56`, w(6, 'twice')], [T`{} = 464`, w(6, 'four hundred sixty-four')]]} lastColor={RED} />
        <Label x={AX0} y={AY + 320} start={w(6, 'gone')} size={48} color={RED}>two-run subsets not counted at all</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const atl = wf(scene, 0, 'at least');
  const st: StFn = (n, f) => ((n === 3 || n === 4) && f >= atl ? ['in', atl] : ['out', -999]);
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <QCardV y={250} w={1800} sz={52} start={wf(scene, 0, 'take')} />
      <NRow x0={550} y={560} size={TSZ} gap={TGAP} n={6} st={st} start={wf(scene, 0, 'numbers')} />
      <Brk x0={550} y={560} size={TSZ} gap={TGAP} a={3} b={4} start={atl + 8} />
    </>
  );
};

// ---------- variant answer ----------
const CV = { fl: 190, c0: 500, c1: 790, tot: 1080 };
const COLV = [CV.c0, CV.c1, CV.tot];
const VA: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const end = lineEnd(scene, 5);
  const rows: RowT[] = [];
  const mkv = (line: number, words: string, after?: string) => {
    const q = sq(scene, line, words, after);
    rows.push({ fl: q[0], c: [q[1], q[2]], t: q[3] });
  };
  mkv(2, 'one one one two', 'up to');
  mkv(2, 'two two one three', 'make two up to');
  mkv(3, 'three three two five', 'up to');
  mkv(3, 'four five three eight', 'five up to');
  mkv(4, 'five eight five thirteen', 'up to');
  mkv(4, 'six thirteen eight twenty-one', 'thirteen up to');
  const VR = [[1, 1], [2, 1], [3, 2], [5, 3], [8, 5], [13, 8]];
  const VT = [2, 3, 5, 8, 13, 21];
  return (
    <>
      <Win from={0} to={L1}>
        <Pts x={270} y={190} size={64} parts={[[T`2^6 =`, w(0, 'in')], [T`64`, w(0, 'sixty-four')]]} />
        <Bar y={340} start={w(0, 'count')} items={['all', '=', 'with', '+', 'without']} hlIndex={4} hl={w(0, 'neighbors')} />
      </Win>
      <HeadText cx={CV.fl} text="up to" start={L1} />
      <HeadText cx={CV.c0} text="streak 0" start={w(1, 'zero')} />
      <HeadText cx={CV.c1} text="streak 1" start={w(1, 'one')} />
      <HeadText cx={CV.tot} text="total" start={w(1, 'one') + 20} />
      <Legend n={3} ats={[w(1, 'zero'), w(1, 'one'), w(1, 'one') + 18]} x={1300} />
      {VR.map((r, i) => (
        <TRow key={i} k={i + 1} cols={COLV} vals={r} tot={VT[i]} tm={rows[i]} flX={CV.fl} />
      ))}
      <Pts x={190} y={640} size={64} parts={[[T`64 - 21 =`, w(5, 'sixty-four')], [T`43`, w(5, 'forty-three')]]} lastColor={OK} />
      <Badge x={1400} y={690} value="43" start={w(5, 'forty-three')} />
      <Label x={1540} y={655} start={w(5, 'subsets')} size={64} color={OK} weight={900}>subsets</Label>
      <Confetti x={1400} y={650} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const grow = wf(scene, 1, 'grow');
  return (
    <>
      <Win from={0} to={L2}>
        <Bar y={330} start={6} items={['all', '−', 'without', '=', 'with']} hlIndex={2} hl={wf(scene, 0, 'without')} size={72} />
      </Win>
      <Label x={960} y={190} center start={wf(scene, 1, 'sort')} end={L3} size={64} weight={900}>sort the good subsets by how they end</Label>
      <Chip x={960} y={290} center start={grow} end={L3} color={GRN} size={56}>grow one row at a time</Chip>
      {range(5).map((i) => (
        <Win key={i} from={grow + 10 + i * 14} to={L3}>
          {[760, 960, 1160].map((cx) => (
            <div key={cx} style={{ position: 'absolute', left: cx - 80, top: 400 + i * 66, width: 160, height: 50, boxSizing: 'border-box', borderRadius: 14, border: '4px dashed #b5bccd', background: '#fff' }} />
          ))}
        </Win>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-plan': Sol1Plan,
  'sol1-columns': Sol1Columns,
  'sol1-table': Sol1Table,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): ten number tiles, some picked. No bracket, no table, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spot the', <span key="h" style={{ color: RED }}>Streak</span>]}>
    <div style={{ position: 'relative', width: 660, height: 420 }}>
      {range(10).map((i) => (
        <NT key={i} n={i + 1} x={(i % 5) * 130} y={Math.floor(i / 5) * 160 + 40} size={116} s={[2, 3, 5, 6, 7, 10].includes(i + 1) ? 'in' : 'out'} />
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
