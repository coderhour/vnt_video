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

export const SLUG = '2026-12-24-nine-rows-of-ones';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GREY = '#9aa3b8';
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of word number `skip` of a spoken phrase in line i (+off); throws when the phrase is not spoken. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string, color?: string) => <span style={color ? { color } : undefined}>{t}</span>;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
type RP = { t: React.ReactNode | ((f: number) => string); s: number; c?: string };
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, elements are text. */
const Row: React.FC<{ x: number; y: number; parts: RP[]; size?: number; center?: boolean; end?: number; strike?: number; color?: string }> = ({
  x, y, parts, size = 56, center = false, end = INF, strike, color = C.ink,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p.s));
  if (f < first - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => {
        const tex = typeof p.t === 'function' ? p.t(f) : p.t;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: p.c ?? color }}>
            {typeof tex === 'string' ? <Tex tex={tex} size={size} color={p.c ?? color} /> : tex}
          </span>
        );
      })}
      {strike !== undefined && f >= strike && (
        <div style={{ position: 'absolute', left: -6, top: '52%', width: `${ease(f, strike, 12) * 100}%`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-1.5deg)', transformOrigin: '0 50%' }} />
      )}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, strike, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {strike !== undefined && f >= strike && (
        <div style={{ position: 'absolute', left: -8, top: '50%', width: `calc(${ease(f, strike, 10) * 100}% + 16px)`, height: 9, borderRadius: 5, background: soft ? RED : '#fff', border: soft ? 'none' : `2px solid ${RED}`, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />
      )}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Frame: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; end?: number; fill?: string }> = ({ x, y, w, h, start, color, end = INF, fill }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22, background: fill, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- new building blocks ----------
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; pulse?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 64, color = C.ink, weight = 900, pulse, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start) * (1 + 0.3 * pl)})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.1, opacity: 1 - ease(f, end - 7, 7) }}>{children}</div>
  );
};

/** Staircase of numbers made of one repeated digit: row i has i+1 digits, right-aligned at xr. */
const Stair: React.FC<{
  xr: number; y: number; n?: number; d?: string; size?: number; pitch?: number; cw?: number; appear: (i: number) => number;
  color?: (i: number, f: number) => string | undefined; bg?: (i: number, f: number) => string | undefined; plus?: boolean; end?: number;
}> = ({ xr, y, n = 9, d = '1', size = 56, pitch = 66, cw = 40, appear, color, bg, plus = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n }, (_, i) => {
        const ap = appear(i);
        if (f < ap) return null;
        const p = ease(f, ap, 10);
        const col = color?.(i, f) ?? C.ink;
        const b = bg?.(i, f);
        return (
          <div key={i} style={{ position: 'absolute', left: xr - (i + 1) * cw, top: y + i * pitch, width: (i + 1) * cw, height: pitch, display: 'flex', opacity: p, transform: `translateY(${(1 - p) * 14}px)`, fontSize: size, fontWeight: 900, color: col, lineHeight: `${pitch}px`, background: b, borderRadius: 14, margin: 0 }}>
            {Array.from({ length: i + 1 }, (_, j) => <span key={j} style={{ width: cw, textAlign: 'center', display: 'inline-block' }}>{d}</span>)}
            {plus && i > 0 && <span style={{ position: 'absolute', left: -46, top: 0, width: 40, textAlign: 'center', color: C.muted, fontWeight: 800 }}>+</span>}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      Let {mk(m1, <Tex tex={T`N = 1 + 11 + 111 + \cdots + 111111111`} size={sz} />)}, where the last term has {mk(m2, 'nine 1s')}. What is the remainder when <Tex tex="N" size={sz} /> is {mk(m3, 'divided by 11')}?
    </div>
  );
};
const CH = ['0', '1', '4', '5', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; gap?: number; pad?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, gap = 22, pad = 26, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: `6px ${pad}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Tiles of one digit, centred on cx. */
const TW = 120, TG = 16;
const tileLeft = (n: number, cx: number, i: number) => cx - (n * (TW + TG) - TG) / 2 + i * (TW + TG);
const TileRun: React.FC<{ n: number; cx: number; y: number; d?: string; appear: (i: number) => number; glow?: (i: number, f: number) => boolean }> = ({ n, cx, y, d = '1', appear, glow }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const ap = appear(i);
        if (f < ap) return null;
        const p = ease(f, ap, 10);
        const g = glow?.(i, f) ?? false;
        return (
          <div key={i} style={{ position: 'absolute', left: tileLeft(n, cx, i), top: y, width: TW, height: TW, boxSizing: 'border-box', borderRadius: 22, background: g ? 'rgba(123,97,255,0.22)' : NEU, border: `6px solid ${g ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${g ? 1.08 : 1})` }}>{d}</div>
        );
      })}
    </>
  );
};
const PairBox: React.FC<{ n: number; cx: number; y: number; k: number; start: number; color: string; end?: number }> = ({ n, cx, y, k, start, color, end }) => (
  <Frame x={tileLeft(n, cx, 2 * k) - 12} y={y - 12} w={2 * TW + TG + 24} h={TW + 24} start={start} color={color} end={end} />
);
const pairCx = (n: number, cx: number, k: number) => tileLeft(n, cx, 2 * k) + TW + TG / 2 - TG / 2;

/** The five answer chips' green D only once spoken. */
const Pause: React.FC<{ scene: Scene; y?: number }> = ({ scene, y = 560 }) => <Countdown scene={scene} seconds={5} x={1216} y={y} tick={TICK} />;

// ---------- intro ----------
const Intro: SceneComponent = () => <Stair xr={1158} y={150} size={60} pitch={70} cw={44} plus appear={(i) => i * 12 - 10} />;

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, sk = 0, o = 0, n = 0) => wf(scene, i, t, sk, o, n);
  const pulses = [w(3, 'zero'), w(3, 'one'), w(3, 'four'), w(3, 'five'), w(3, 'or nine', 1)];
  return (
    <>
      <QCard y={160} w={1800} sz={54} m1={w(1, 'add')} m2={w(1, 'has nine', 1)} m3={w(2, 'divided')} />
      <ChoiceRow x={120} y={440} size={72} pulses={pulses} />
      <Row x={120} y={620} size={72} parts={[{ t: T`N \div 11`, s: w(2, 'divided') }]} />
    </>
  );
};

// ---------- asked + pause: question and choices on the left, the nine rows on the right ----------
const SX = 1790, SY = 170, SP = 66, SCW = 38;
const LeftQ: React.FC<{ marks?: boolean }> = () => (
  <>
    <QCard x={60} y={150} w={900} sz={48} />
    <ChoiceRow x={60} y={560} size={48} gap={12} pad={16} />
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, sk = 0, o = 0, n = 0) => wf(scene, i, t, sk, o, n);
  const cnt = [w(0, 'has one', 1), w(0, 'has two', 1), 0, 0, 0, 0, 0, 0, w(0, 'has nine', 1)];
  const a = cnt[1], b = cnt[8];
  for (let k = 2; k < 8; k++) cnt[k] = a + Math.round(((b - a) * (k - 1)) / 7) - 6;
  return (
    <>
      <LeftQ />
      <Stair xr={SX} y={SY} size={56} pitch={SP} cw={SCW} appear={() => -10} />
      {cnt.map((s, i) => <Txt key={i} x={SX - (i + 1) * SCW - 56} y={SY + i * SP} start={s} size={52} color={VIO}>{i + 1}</Txt>)}
      <Txt x={1360} y={SY + 9 * SP + 4} start={cnt[0]} size={48} color={C.muted} weight={800}>digits</Txt>
      <Label x={60} y={705} w={900} start={w(1, 'remainder')} size={52} color={GRN} weight={900}>remainder = what is left after taking out the 11s</Label>
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <LeftQ />
    <Stair xr={SX} y={SY} size={56} pitch={SP} cw={SCW} appear={() => -10} />
    <Pause scene={scene} />
  </>
);

// ---------- sol1-small ----------
const SolSmall: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, sk = 0, o = 0, n = 0) => wf(scene, i, t, sk, o, n);
  const ys = [260, 400, 540, 700];
  const NX = 420, VX = 760;
  const vals = [
    { n: w(1, 'one leaves one'), v: w(1, 'one leaves one', 2), p: w(4, 'one', 0) },
    { n: w(1, 'eleven leaves zero'), v: w(1, 'leaves zero', 1), p: w(4, 'zero', 0) },
    { n: w(2, 'one hundred eleven'), v: w(2, 'one is left', 0), p: w(4, 'one', 0, 0, 1) },
    { n: w(3, 'one thousand'), v: w(3, 'so zero', 1), p: w(4, 'zero', 0, 0, 1) },
  ];
  const num = ['1', '11', '111', '1111'];
  const val = ['1', '0', '1', '0'];
  return (
    <>
      <Txt x={NX} y={170} start={w(0, 'number')} size={50} color={C.muted} weight={800}>number</Txt>
      <Txt x={VX} y={170} start={w(0, 'leaves')} size={50} color={C.muted} weight={800}>leaves</Txt>
      {vals.map((r, i) => (
        <span key={i}>
          <Txt x={NX} y={ys[i]} start={r.n} size={72}>{num[i]}</Txt>
          <Txt x={VX} y={ys[i]} start={r.v} size={72} color={VIO} pulse={r.p}>{val[i]}</Txt>
        </span>
      ))}
      <Row x={940} y={ys[1] + 8} size={56} parts={[{ t: T`11 = 1 \times 11`, s: w(1, 'exactly one eleven') }]} />
      <Row x={940} y={ys[2] - 22} size={56} parts={[{ t: T`111 = 110 + 1`, s: w(2, 'ten plus') }]} />
      <Row x={940} y={ys[2] + 50} size={56} parts={[{ t: T`110 = 10 \times 11`, s: w(2, 'ten elevens') }]} />
      <Row x={940} y={ys[3] + 8} size={56} parts={[{ t: T`1111 = 1100 + 11`, s: w(3, 'eleven hundred plus') }]} />
    </>
  );
};

// ---------- sol1-why ----------
const SolWhy: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, sk = 0, o = 0, n = 0) => wf(scene, i, t, sk, o, n);
  const L2 = at(scene, 2), L3 = w(3, 'of ones'); // the six tiles stay into line 3, so "leaves 0" can be read
  const TY = 210;
  const c5 = 960, c6 = 960;
  const vy = TY + TW + 36;
  const pc = (n: number, k: number) => tileLeft(n, 960, 2 * k) + TW + TG / 2 - TG / 2;
  return (
    <>
      <Win from={0} to={L2}>
        <TileRun n={5} cx={c5} y={TY} appear={(i) => i * 5} />
        <PairBox n={5} cx={c5} y={TY} k={0} start={w(0, 'pairs')} color={VIO} />
        <PairBox n={5} cx={c5} y={TY} k={1} start={w(0, 'starting from')} color={GRN} />
        <Txt x={pc(5, 0)} y={vy} start={w(1, 'zeros')} size={60} color={VIO}>11000</Txt>
        <Txt x={pc(5, 1)} y={vy} start={w(1, 'zeros', 0, 10)} size={60} color={GRN}>110</Txt>
        <Row x={960} y={vy + 110} center size={56} parts={[{ t: T`11111 = 11000 + 110 + 1`, s: w(1, 'so each pair') }]} />
        <Chip x={960} y={vy + 230} center start={w(1, 'so each pair is', 3)} color={OK} soft size={52}>each pair is a multiple of 11</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <TileRun n={6} cx={c6} y={TY} appear={(i) => L2 + i * 3} />
        {[0, 1, 2].map((k) => <PairBox key={k} n={6} cx={c6} y={TY} k={k} start={L2 + 4} color={[VIO, GRN, '#4f7fe0'][k]} />)}
        <Txt x={pc(6, 0)} y={vy} start={w(2, 'pairs up')} size={56} color={VIO}>110000</Txt>
        <Txt x={pc(6, 1)} y={vy} start={w(2, 'pairs up', 0, 8)} size={56} color={GRN}>1100</Txt>
        <Txt x={pc(6, 2)} y={vy} start={w(2, 'pairs up', 0, 16)} size={56} color='#4f7fe0'>11</Txt>
        <Row x={960} y={vy + 110} center size={56} parts={[{ t: T`111111 = 110000 + 1100 + 11`, s: w(2, 'everything pairs') }]} />
        <Chip x={960} y={vy + 230} center start={w(2, 'so nothing')} color={OK} size={56}>leaves 0</Chip>
      </Win>
      <Win from={L3}>
        <TileRun n={5} cx={c5} y={TY} appear={() => L3 - 2} glow={(i, f) => i === 4 && f >= w(3, 'the last one')} />
        <PairBox n={5} cx={c5} y={TY} k={0} start={L3} color={VIO} />
        <PairBox n={5} cx={c5} y={TY} k={1} start={L3} color={GRN} />
        <Txt x={tileLeft(5, c5, 4) + TW / 2} y={vy} start={w(3, 'no partner')} size={60} color={VIO}>1</Txt>
        <Row x={960} y={vy + 110} center size={56} parts={[{ t: T`11111 = 11000 + 110 + 1`, s: L3 + 6 }]} />
        <Chip x={960} y={vy + 230} center start={w(3, 'remainder is one', 2)} color={OK} size={56}>leaves 1</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, sk = 0, o = 0, n = 0) => wf(scene, i, t, sk, o, n);
  const L3 = at(scene, 3);
  const oddCue = [w(0, 'with one', 1), w(0, 'three'), w(0, 'five'), w(0, 'seven'), w(0, 'and nine', 1)];
  const evenCue = w(1, 'other four');
  const zeroCue = w(1, 'zero');
  const XR = 800, Y0 = 170, P = 66, CWs = 40;
  const rowY = (i: number) => Y0 + i * P;
  const tagX = XR + 40;
  const slot = (k: number) => 1060 + k * 110;
  const SY2 = 300;
  const add0 = w(2, 'add up');
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const isOdd = (i: number) => i % 2 === 0;
  const oc = (i: number) => oddCue[i / 2];
  return (
    <>
      <Txt x={tagX + 14} y={110} start={w(0, 'leave')} size={48} color={C.muted} weight={800}>leaves</Txt>
      <Stair xr={XR} y={Y0} size={56} pitch={P} cw={CWs} appear={() => -10}
        color={(i, fr) => (isOdd(i) ? (fr >= oc(i) ? OK : undefined) : fr >= evenCue ? GREY : undefined)} />
      {[1, 3, 5, 7].map((i, k) => <Txt key={i} x={tagX + 14} y={rowY(i)} start={zeroCue + k * 6} size={56} color={GREY} center>0</Txt>)}
      {[0, 2, 4, 6, 8].map((i, k) => {
        const t0 = add0 + k * 8;
        const p = ease(f, t0, 26);
        if (f < oc(i)) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: lerp(tagX, slot(k), p), top: lerp(rowY(i), SY2, p), fontSize: 56, fontWeight: 900, color: OK, transform: `scale(${pop(f, oc(i))})`, lineHeight: '66px' }}>1</div>
        );
      })}
      {[0, 1, 2, 3].map((k) => <Txt key={k} x={slot(k) + 66} y={SY2 + 2} start={add0 + (k + 1) * 8 + 14} size={56} color={C.muted} center>+</Txt>)}
      <Txt x={1060} y={SY2 - 90} start={w(2, 'whole sum')} size={56} center={false}>N leaves</Txt>
      <Txt x={1560} y={SY2 + 2} start={w(2, 'whole sum')} size={64} center={false}>= <span style={{ color: f >= L3 ? OK : VIO }}>{f >= L3 ? '5' : '?'}</span></Txt>
      <Chip x={1050} y={450} start={w(3, 'choice d')} color={OK} size={64}>D  5 ✓</Chip>
      <Row x={1050} y={620} size={72} parts={[{ t: '5', s: w(4, 'five') }, { t: T`\,<\,11`, s: w(4, 'less') }]} />
      <Confetti x={1640} y={SY2 - 110} start={lineEnd(scene, 3)} seed={7} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, sk = 0, o = 0, n = 0) => wf(scene, i, t, sk, o, n);
  const XR = 700, Y0 = 215, P = 58, CW = 44;
  const SUMY = Y0 + 9 * P + 12;
  const colCue = [w(1, 'has nine', 1), w(1, 'has eight', 1), w(1, 'has seven', 1)];
  const so = w(1, 'and so on');
  for (let c = 3; c < 9; c++) colCue.push(so + (c - 3) * 5);
  const drop = w(2, 'n is', 1);
  const cx = (c: number) => XR - (c + 1) * CW;
  const steps: { cur: string; r: string; c: number; v: number }[] = [
    { cur: '12', r: '1', c: w(3, 'twelve'), v: w(3, 'twelve leaves one', 2) },
    { cur: '13', r: '2', c: w(3, 'thirteen'), v: w(3, 'thirteen leaves two', 2) },
    { cur: '24', r: '2', c: w(4, 'twenty four leaves two'), v: w(4, 'twenty four leaves two', 3) },
    { cur: '25', r: '3', c: w(4, 'twenty five leaves three'), v: w(4, 'twenty five leaves three', 3) },
    { cur: '36', r: '3', c: w(4, 'thirty six leaves three'), v: w(4, 'thirty six leaves three', 3) },
    { cur: '37', r: '4', c: w(4, 'thirty seven leaves four'), v: w(4, 'thirty seven leaves four', 3) },
    { cur: '48', r: '4', c: w(5, 'forty eight leaves four'), v: w(5, 'forty eight leaves four', 3) },
    { cur: '49', r: '5', c: w(5, 'forty nine leaves five'), v: w(5, 'forty nine leaves five', 3) },
  ];
  const active = (d: number) => {
    // digit d (0 = leftmost) is in play while its step is the latest one started
    let cur = -1;
    steps.forEach((s, j) => { if (f >= s.c) cur = j; });
    return cur >= 0 && (d === cur + 1 || (cur === 0 && d === 0));
  };
  return (
    <>
      <Stair xr={XR} y={Y0} size={50} pitch={P} cw={CW} appear={(i) => w(0, 'stack') + i * 7} />
      <Txt x={XR - 9 * CW - 30} y={Y0 + 8 * P} start={w(0, 'add')} size={50} color={C.muted} weight={800}>+</Txt>
      <Win from={w(0, 'column by column')} to={INF}>
        <div style={{ position: 'absolute', left: XR - 9 * CW - 20, top: Y0 + 9 * P + 2, width: 9 * CW + 30, height: 6, borderRadius: 3, background: C.ink }} />
      </Win>
      {Array.from({ length: 9 }, (_, c) => (
        <span key={c}>
          <Win from={colCue[c]} to={INF}>
            <div style={{ position: 'absolute', left: cx(c), top: Y0 + c * P, width: CW, height: (9 - c) * P, borderRadius: 14, background: 'rgba(123,97,255,0.16)' }} />
          </Win>
          {f >= colCue[c] && f < drop && <Txt x={cx(c) + CW / 2} y={150} start={colCue[c]} size={48} color={VIO}>{9 - c}</Txt>}
          {f >= drop && (
            <div style={{ position: 'absolute', left: cx(c), top: 150 + (SUMY - 150) * ease(f, drop + (8 - c) * 2, 22), width: CW, textAlign: 'center', fontSize: 52, fontWeight: 900, color: f >= drop + 30 ? C.ink : VIO, lineHeight: 1.1 }}>{9 - c}</div>
          )}
        </span>
      ))}
      <Txt x={XR - 9 * CW - 70} y={SUMY} start={drop} size={52} center>N =</Txt>
      {Array.from({ length: 9 }, (_, d) => (active(d) ? <div key={d} style={{ position: 'absolute', left: cx(8 - d) - 2, top: SUMY - 6, width: CW + 4, height: 70, borderRadius: 14, border: `5px solid ${VIO}`, boxSizing: 'border-box', background: 'rgba(123,97,255,0.18)' }} /> : null))}
      <Txt x={1010} y={165} start={w(3, 'long division')} size={52} color={GRN} weight={900} center={false}>{`N ÷ 11, one digit at a time`}</Txt>
      {steps.map((s, j) => (
        <Row key={j} x={1010} y={228 + j * 62} size={56} parts={[
          { t: T`${s.cur} \text{ leaves}`, s: s.c },
          { t: s.r, s: s.v, c: j === 7 ? OK : VIO },
        ]} />
      ))}
      <Chip x={1010} y={740} start={w(6, 'short')} color={GRN} soft size={50}>short enough to write out</Chip>
    </>
  );
};

// ---------- traps ----------
const NX0 = 330, NY = 300, NW = 120, NSTEP = 136;
const Nine: React.FC<{ st: (i: number, f: number) => { t: string; c?: string; b?: string; o?: number; bg?: string } }> = ({ st }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Txt x={560} y={185} start={0} size={48} color={C.muted} weight={800} center={false}>what each number leaves</Txt>
      {Array.from({ length: 9 }, (_, i) => {
        const s = st(i, f);
        return (
          <div key={i} style={{ position: 'absolute', left: NX0 + i * NSTEP, top: NY, width: NW, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${s.b ?? '#cfd4e2'}`, background: s.bg ?? NEU, opacity: s.o ?? 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: s.c ?? C.ink }}>{s.t}</div>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, sk = 0, o = 0, n = 0) => wf(scene, i, t, sk, o, n);
  // each card stays until the next choice's number is spoken, so its correction can be read
  const L1 = w(1, 'four'), L2 = w(2, 'one'), L3 = w(3, 'zero');
  const flip = w(0, 'four of them');
  const lastCue = w(1, 'leaves one too', 0);
  const onlyCue = w(2, 'only the last');
  const truth = (i: number) => (i % 2 === 0 ? '1' : '0');
  return (
    <>
      <Win from={0} to={L1}>
        <Chip x={NX0} y={165} start={w(0, 'choice e')} color={RED} soft size={60} strike={flip}>E  9</Chip>
        <Nine st={(i, f) => (f < w(0, 'all') + i * 6 ? { t: '', o: 0 } : i % 2 === 1 && f >= flip ? { t: '0', c: GREY, b: RED } : { t: '1', b: i % 2 === 1 ? RED : undefined })} />
        <Row x={NX0} y={450} size={56} color={RED} strike={flip + 6} parts={[{ t: W('all 9 leave 1?'), s: w(0, 'all') }]} />
      </Win>
      <Win from={L1} to={L2}>
        <Chip x={NX0} y={165} start={L1} color={RED} soft size={60} strike={lastCue + 10}>C  4</Chip>
        <Nine st={(i, f) => (i === 8 ? (f >= lastCue ? { t: '1', b: OK, bg: 'rgba(33,196,93,0.16)' } : f >= w(1, 'leaves out') ? { t: '1', o: 0.35, b: '#cfd4e2' } : { t: '1' }) : { t: truth(i), c: i % 2 ? GREY : undefined })} />
        <Txt x={NX0 + 8 * NSTEP + NW / 2} y={415} start={w(1, 'leaves out')} end={lastCue} size={50} color={RED} weight={800}>left out</Txt>
        <Row x={NX0} y={500} size={56} parts={[{ t: T`1 + 0 + 1 + 0 + 1 + 0 + 1 + 0 = 4`, s: w(1, 'leaves out', 3) }]} />
        <Txt x={NX0 + 8 * NSTEP + NW / 2} y={415} start={lastCue} size={50} color={OK} weight={800}>leaves 1!</Txt>
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={NX0} y={165} start={L2} color={RED} soft size={60} strike={w(2, 'not the whole', 0)}>B  1</Chip>
        <Nine st={(i, f) => (i === 8 ? (f >= onlyCue ? { t: '1', b: VIO, bg: 'rgba(123,97,255,0.22)' } : { t: '1' }) : { t: truth(i), c: i % 2 ? GREY : undefined, o: f >= onlyCue ? 0.3 : 1 })} />
        <Row x={NX0} y={450} size={56} color={RED} strike={w(2, 'not the whole', 0)} parts={[{ t: W('only the last number'), s: onlyCue }]} />
      </Win>
      <Win from={L3}>
        <Chip x={NX0} y={165} start={L3} color={RED} soft size={60} strike={w(4, 'but', 0, 0) }>A  0</Chip>
        <Row x={NX0} y={330} size={56} color={RED} strike={w(4, 'but', 0, 4)} parts={[{ t: W('11 divides every number made of 1s?'), s: w(3, 'eleven divides') }]} />
        <Row x={NX0} y={470} size={80} parts={[{ t: '111', s: w(4, 'one hundred eleven') }, { t: T`\text{ leaves } 1`, s: w(4, 'leaves one', 0) }]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ m1?: number; m2?: number }> = ({ m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      What is the remainder when {mk(m1, <Tex tex={T`2 + 22 + 222 + \cdots + 2222222`} size={52} />)} (seven 2s) is {mk(m2, 'divided by 11')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, sk = 0, o = 0, n = 0) => wf(scene, i, t, sk, o, n);
  const rowCue = [w(0, 'add two', 1), w(0, 'twenty two'), w(0, 'two hundred', 0), 0, 0, 0, w(0, 'seven')];
  const u = w(0, 'up to');
  rowCue[3] = u - 24; rowCue[4] = u - 12; rowCue[5] = u;
  rowCue[2] = w(0, 'two hundred');
  return (
    <>
      <VCard m1={w(0, 'add', 0)} m2={w(1, 'divided')} />
      <Stair xr={SX} y={200} n={7} d="2" size={56} pitch={SP} cw={SCW} appear={(i) => rowCue[i]} />
      <Txt x={SX - 7 * SCW - 130} y={200 + 6 * SP} start={w(0, 'seven')} size={48} color={VIO} weight={800}>seven 2s</Txt>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Stair xr={SX} y={200} n={7} d="2" size={56} pitch={SP} cw={SCW} appear={() => -10} />
    <Pause scene={scene} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, sk = 0, o = 0, n = 0) => wf(scene, i, t, sk, o, n);
  const L2 = w(2, 'for one'), L4 = at(scene, 4); // the lone 2 stays into line 2
  const TY = 200, vy = TY + TW + 36;
  const XR = 800, Y0 = 170, P = 70, CWs = 44;
  const oc = [w(2, 'for one', 1), w(2, 'three'), w(2, 'five'), w(2, 'seven')];
  const slot = (k: number) => 1080 + k * 110, SY2 = 330;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const add0 = w(3, 'add them up');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Win from={0} to={L2}>
        <TileRun n={5} cx={960} y={TY} d="2" appear={(i) => i * 5} glow={(i, fr) => i === 4 && fr >= w(1, 'single two')} />
        <PairBox n={5} cx={960} y={TY} k={0} start={w(0, 'pair up')} color={VIO} />
        <PairBox n={5} cx={960} y={TY} k={1} start={w(0, 'pair up', 0, 14)} color={GRN} />
        <Row x={960} y={vy + 40} center size={60} parts={[{ t: T`22 = 2 \times 11`, s: w(0, 'twenty two') }]} />
        <Chip x={640} y={vy + 200} center start={w(0, 'leaves nothing')} color={OK} soft size={54}>each pair leaves 0</Chip>
        <Chip x={1300} y={vy + 200} center start={w(1, 'so two is left')} color={VIO} size={54}>the lone 2 leaves 2</Chip>
      </Win>
      <Win from={L2}>
        <Txt x={XR + 70} y={110} start={L2} end={add0} size={48} color={C.muted} weight={800}>leaves</Txt>
        <Stair xr={XR} y={Y0} n={7} d="2" size={58} pitch={P} cw={CWs} appear={() => L2 - 2}
          color={(i, fr) => (i % 2 === 0 && fr >= oc[i / 2] ? OK : undefined)} />
        {[0, 2, 4, 6].map((i, k) => (f < oc[k] || f >= add0 + k * 8 ? null : (
          <Txt key={i} x={XR + 70} y={Y0 + i * P} start={oc[k]} size={58} color={OK} center>2</Txt>
        )))}
        <Chip x={1080} y={560} start={w(2, 'four numbers')} color={VIO} soft size={52}>4 numbers</Chip>
        {[0, 2, 4, 6].map((i, k) => {
          const p = ease(f, add0 + k * 8, 26);
          if (f < add0 + k * 8) return null;
          return <div key={i} style={{ position: 'absolute', left: lerp(XR + 56, slot(k), p), top: lerp(Y0 + i * P, SY2, p), fontSize: 58, fontWeight: 900, color: OK, lineHeight: '70px' }}>2</div>;
        })}
        {[0, 1, 2].map((k) => <Txt key={k} x={slot(k) + 66} y={SY2 + 4} start={add0 + (k + 1) * 8 + 14} size={56} color={C.muted} center>+</Txt>)}
        <Txt x={slot(3) + 70} y={SY2 + 2} start={w(3, 'remainder is')} size={64} center={false}>= <span style={{ color: f >= L4 ? OK : VIO }}>{f >= L4 ? '8' : '?'}</span></Txt>
        <Confetti x={slot(3) + 120} y={SY2 - 110} start={end} seed={21} />
        <Chime start={end} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, sk = 0, o = 0, n = 0) => wf(scene, i, t, sk, o, n);
  const terms = ['1', '0', '1', '0', '1', '0', '1', '0', '1'];
  const a = w(1, 'add up');
  return (
    <>
      <Chip x={100} y={190} start={w(0, 'even')} color={GRN} soft size={56}>even number of 1s</Chip>
      <Label x={740} y={190} start={w(0, 'multiple')} size={64} color={C.muted}>→</Label>
      <Chip x={850} y={190} start={w(0, 'multiple')} color={OK} size={56}>multiple of 11</Chip>
      <Chip x={100} y={340} start={w(0, 'an odd')} color={VIO} soft size={56}>odd number of 1s</Chip>
      <Label x={740} y={340} start={w(0, 'leaves one', 0)} size={64} color={C.muted}>→</Label>
      <Chip x={850} y={340} start={w(0, 'leaves one', 0)} color={VIO} size={56}>leaves 1</Chip>
      <Row x={100} y={540} size={64} parts={[
        ...terms.flatMap((t, k) => [...(k ? [{ t: '+', s: a + k }] : []), { t, s: a + k }]),
        { t: '= 5', s: a + 9, c: OK },
      ]} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-small': SolSmall,
  'sol1-why': SolWhy,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the staircase of ones and "÷ 11". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One Digit,', <span key="u">Nine <span style={{ color: RED }}>Rows!</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Stair xr={560} y={0} size={52} pitch={52} cw={44} appear={() => -10} />
      <div style={{ position: 'absolute', left: 330, top: 490, transform: 'rotate(-3deg)', background: AMB, color: '#fff', borderRadius: 999, padding: '4px 48px', fontSize: 104, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>÷ 11</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
