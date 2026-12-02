import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-square-factors-not-36';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const TEAL = '#14a3b8';
const GREY = '#8d9ab3';
const NEU = '#e8eaf1';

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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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
/** For "A times B" lines: [frame of A, frame of B] per pair. */
const pairsAt = (s: Scene, i: number) => {
  const ws = WS(s, i);
  const out: [number, number][] = [];
  ws.forEach((w, j) => {
    if (w[0] === 'times') out.push([s.lines[i].from + ws[j - 1][1], s.lines[i].from + ws[j + 1][1]]);
  });
  return out;
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; op?: number }> = ({ x, y, w, h, start, end = INF, color = RED, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * op }} />;
};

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

/** Number chip (round-cornered box). */
const NChip: React.FC<{ x: number; y: number; w?: number; h?: number; v: string | number; start: number; end?: number; color?: string; fill?: string; fg?: string; size?: number; strike?: number; dim?: number; glow?: number }> = ({
  x, y, w = 92, h = 66, v, start, end = INF, color = TEAL, fill = '#fff', fg = C.ink, size = 50, strike, dim = 1, glow,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  const g = glow !== undefined ? ease(f, glow, 10) : 0;
  const bc = strike !== undefined && f >= strike ? VIO : g > 0 ? OK : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: g > 0.5 ? OK : fill, color: g > 0.5 ? '#fff' : fg, border: `5px solid ${bc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
      opacity: ease(f, start, 6) * dim * (1 - ease(f, end - 7, 7)), transform: `scale(${p * (1 + 0.08 * g)})`, boxShadow: g > 0 ? `0 0 ${18 * g}px ${OK}` : '0 3px 10px rgba(30,40,80,0.10)' }}>
      {v}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: h / 2 - 5, width: (w + 12) * ease(f, strike, 10), height: 10, borderRadius: 5, background: VIO, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

// ---------- question card, choices ----------
const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = on >= INF ? 0 : ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}33, ${color}33)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 700, color: p > 0.5 ? color : C.ink }}>
      {children}
    </span>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; fade?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, fade = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, fade, 10) }}>
      How many positive factors of <Hl on={m1} color={GRN}>1296</Hl> are <Hl on={m2} color={TEAL}>less than 36</Hl> but are <Hl on={m3} color={RED}>not factors of 36</Hl>?
    </div>
  );
};
const CHOICES = ['3', '4', '8', '12', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the intro figure ----------
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; color: string; dashed?: boolean }> = ({ x1, y1, x2, y2, p, color, dashed }) => {
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - Math.cos(ang + a) * 34, hy = (a: number) => ey - Math.sin(ang + a) * 34;
  return (
    <g stroke={color} strokeWidth={10} strokeLinecap="round" fill="none" opacity={p > 0 ? 1 : 0}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} strokeDasharray={dashed ? '18 16' : undefined} />
      {p > 0.9 && <polyline points={`${hx(0.5)},${hy(0.5)} ${ex},${ey} ${hx(-0.5)},${hy(-0.5)}`} />}
    </g>
  );
};
const BW = 1040, BH = 400;
type FigT = { a1: number; c1: number; b1: number; a2: number; c2: number; b2: number; tr: number };
const NOW: FigT = { a1: -99, c1: -99, b1: -99, a2: -99, c2: -99, b2: -99, tr: -99 };
const IntroFig: React.FC<{ f: number; k: number; t: FigT; top?: number }> = ({ f, k, t, top = 250 }) => {
  const lab = 1 - ease(k, 0, 0.5);
  return (
    <div style={{ position: 'absolute', left: (1920 - BW) / 2, top, width: BW, height: BH, transformOrigin: '50% 0', transform: `translateY(${(128 - top) * k}px) scale(${1 - 0.5 * k})` }}>
      <div style={{ position: 'absolute', left: 0, top: -64, fontSize: 52, fontWeight: 900, color: VIO, opacity: lab }}>Pablo</div>
      <div style={{ position: 'absolute', left: 0, top: 80, width: 220, height: 220, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `8px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: VIO, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>27</div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={BW} height={BH}>
        <Arrow x1={236} y1={160} x2={606} y2={80} p={ease(f, t.a1, 18)} color={OK} />
        <Arrow x1={236} y1={226} x2={606} y2={316} p={ease(f, t.a2, 18)} color={RED} dashed />
      </svg>
      {[[10, 1296, t.c1, VIO], [250, 36, t.c2, VIO]].map(([y, v, s, col]) => (
        <div key={String(v)} style={{ position: 'absolute', left: 620, top: Number(y), width: 400, height: 140, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, opacity: ease(f, Number(s), 8), transform: `scale(${0.9 + 0.1 * Math.min(1, pop(f, Number(s)))})` }}>{v}</div>
      ))}
      {[[0, '✓', OK, t.b1, 'divides'], [240, '✗', RED, t.b2, "doesn't divide"]].map(([y, g, col, s, lbl]) => (
        <div key={String(g)}>
          <div style={{ position: 'absolute', left: 940, top: Number(y) - 12, width: 84, height: 84, borderRadius: '50%', background: String(col), color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, Number(s)))})`, opacity: f >= Number(s) ? 1 : 0 }}>{g}</div>
          <div style={{ position: 'absolute', left: 1050, top: Number(y) + 40, fontSize: 52, fontWeight: 900, color: String(col), whiteSpace: 'nowrap', opacity: ease(f, Number(s), 8) * lab }}>{lbl}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 4, top: 330, background: OK, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 52, fontWeight: 900, transform: `rotate(-6deg) scale(${Math.min(1.1, pop(f, t.tr))})`, opacity: (f >= t.tr ? 1 : 0) * lab }}>True!</div>
    </div>
  );
};
const introT = (s: Scene): FigT => ({
  a1: wf(s, 0, 'divides'), c1: wf(s, 0, 'one'), b1: wf(s, 0, 'ninety-six', 0, 4),
  a2: wf(s, 0, 'not'), c2: wf(s, 0, 'thirty-six'), b2: wf(s, 0, 'thirty-six', 0, 10),
  tr: wf(s, 0, "he's"),
});
const SHRINK = 222;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = introT(scene);
  const k = ease(f, SHRINK, 22);
  const q = SHRINK + 12;
  return (
    <>
      <IntroFig f={f} k={k} t={t} />
      {f >= q && <QCard y={340} w={1800} sz={50} fade={q} />}
      {f >= q + 6 && <ChoiceRow x={120} y={620} size={54} start={q + 6} />}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = ['three', 'four', 'eight', 'twelve', 'sixteen'].map((w) => wf(scene, 3, w));
  return (
    <>
      <IntroFig f={f} k={1} t={NOW} />
      <QCard y={340} w={1800} sz={50} fade={-100} m1={wf(scene, 1, 'ninety-six')} m2={wf(scene, 2, 'less than')} m3={wf(scene, 2, 'not factors')} />
      <ChoiceRow x={120} y={620} size={54} start={-100} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = (s: number) => ({ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 14)) * -60}px)` });
  const nine = wf(scene, 1, 'nine');
  const keep = wf(scene, 1, 'twenty-seven');
  return (
    <>
      <QCard w={1800} sz={48} y={150} fade={-100} />
      <ChoiceRow x={60} y={345} size={48} start={-100} />
      <Label x={60} y={450} center={false} size={52} weight={900} color={GRN} start={wf(scene, 0, 'we want')}>What we want</Label>
      <Chip x={60} y={525} start={wf(scene, 0, 'factors')} color={GRN} soft size={50}>factor of 1296</Chip>
      <Chip x={620} y={525} start={wf(scene, 0, 'smaller')} color={TEAL} soft size={50}>smaller than 36</Chip>
      <Chip x={60} y={640} start={wf(scene, 1, 'throw')} color={VIO} soft size={50}>throw out: also divides 36</Chip>
      <div style={{ position: 'absolute', left: 900, top: 640, display: 'flex', alignItems: 'center', gap: 18, ...drop(nine) }}>
        <div style={{ position: 'relative', width: 100, height: 76, borderRadius: 18, border: `5px solid ${VIO}`, background: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          9
          {f >= nine + 30 && <div style={{ position: 'absolute', left: -6, top: 31, width: 112 * ease(f, nine + 30, 10), height: 10, borderRadius: 5, background: VIO, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />}
        </div>
        <span style={{ fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, nine + 30, 8) }}>out</span>
      </div>
      <div style={{ position: 'absolute', left: 1320, top: 640, display: 'flex', alignItems: 'center', gap: 18, ...drop(keep) }}>
        <div style={{ width: 100, height: 76, borderRadius: 18, border: `5px solid ${OK}`, background: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>27</div>
        <span style={{ fontSize: 48, fontWeight: 900, color: OK, opacity: ease(f, keep + 14, 8) }}>stays</span>
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={170} fade={-100} />
    <ChoiceRow x={60} y={470} size={50} start={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- the ladder ----------
const PAIRS: [number, number][] = [[1, 1296], [2, 648], [3, 432], [4, 324], [6, 216], [8, 162], [9, 144], [12, 108], [16, 81], [18, 72], [24, 54], [27, 48], [36, 36]];
const LY = 296, LH = 62, LCX = [480, 1330];
const lpos = (k: number) => (k < 7 ? { cx: LCX[0], y: LY + k * LH } : { cx: LCX[1], y: LY + (k - 7) * LH });
const Ladder: React.FC<{ sa: number[]; ba: number[]; pab?: number; op?: number; tint?: number; divAt?: number; midAt?: number }> = ({ sa, ba, pab = INF, op = 1, tint = INF, divAt = INF, midAt = INF }) => {
  const f = useCurrentFrame();
  const tp = ease(f, tint, 14);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      {[0, 1].map((h) => {
        const cx = LCX[h];
        const rows = h === 0 ? [0, 6] : [7, 11];
        const y0 = lpos(rows[0]).y - 4, y1 = lpos(rows[1]).y + LH - 8;
        return (
          <div key={h}>
            <div style={{ position: 'absolute', left: cx - 330, top: y0, width: 270, height: y1 - y0, borderRadius: 16, background: TEAL, opacity: 0.16 * tp }} />
            <div style={{ position: 'absolute', left: cx + 45, top: y0, width: 285, height: y1 - y0, borderRadius: 16, background: GREY, opacity: 0.2 * tp }} />
            <Label x={cx - 195} y={LY - 66} size={48} color={TEAL} start={tint}>below 36</Label>
            <Label x={cx + 188} y={LY - 66} size={48} color={GREY} start={tint}>above 36</Label>
          </div>
        );
      })}
      {PAIRS.map(([a, b], k) => {
        const { cx, y } = lpos(k);
        if (f < sa[k]) return null;
        const mid = k === 12;
        return (
          <div key={k} style={{ position: 'absolute', left: cx - 330, top: y, width: 660, height: LH - 6, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 800, opacity: ease(f, sa[k], 8), transform: `translateY(${(1 - ease(f, sa[k], 10)) * 12}px)`,
            background: mid ? 'rgba(245,159,10,0.16)' : 'transparent', borderRadius: 14, outline: mid && f >= midAt ? `5px solid ${AMB}` : 'none' }}>
            <span style={{ width: 285, textAlign: 'right' }}>
              <span style={{ display: 'inline-block', padding: '0 14px', borderRadius: 12, border: k === 11 && f >= pab ? `5px solid ${VIO}` : '5px solid transparent', color: k === 11 && f >= pab ? VIO : C.ink }}>{a}</span>
            </span>
            <span style={{ width: 90, textAlign: 'center', color: C.muted }}>×</span>
            <span style={{ width: 285, textAlign: 'left', paddingLeft: 14, opacity: ease(f, ba[k], 8) }}>{b}</span>
          </div>
        );
      })}
      {f >= divAt && (
        <div style={{ position: 'absolute', left: LCX[1] - 340, top: lpos(12).y - 6, width: 700 * ease(f, divAt, 14), height: 0, borderTop: `6px dashed ${AMB}` }} />
      )}
      <Label x={LCX[1] + 345} y={lpos(12).y + 2} center={false} size={48} color={AMB} start={midAt}>middle</Label>
    </div>
  );
};

const SolPairs: SceneComponent = ({ scene }) => {
  const sa: number[] = [], ba: number[] = [];
  [1, 2, 3, 4].forEach((i) => pairsAt(scene, i).forEach(([a, b]) => { sa.push(a); ba.push(b); }));
  const hd = wf(scene, 0, 'multiply');
  return (
    <>
      <EqSplit x={960} y={130} center size={60} parts={[[T`\text{small} \times \text{big} =`, hd], [T`1296`, wf(scene, 0, 'one')]]} />
      <Ladder sa={sa} ba={ba} pab={wf(scene, 4, 'twenty-seven')} midAt={wf(scene, 4, 'middle')} />
      {[5, 10, 32].map((n, i) => (
        <NChip key={n} x={1060 + i * 130} y={700} w={110} v={n} start={wf(scene, 5, ['five', 'ten', 'thirty-two'][i])} color={GREY} />
      ))}
      <Label x={1010} y={775} center={false} size={48} color={GREY} start={wf(scene, 5, 'remainder')}>÷ → remainder</Label>
    </>
  );
};

// ---------- cut ----------
const SMALL = [1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 24, 27];
const CY = 770, CX = (i: number) => 70 + i * 104;
const SolCut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const all = PAIRS.map(() => -100);
  const L4 = at(scene, 3), L6 = at(scene, 5);
  const chipAt = (i: number) => wf(scene, 1, 'small') + 6 + i * 6;
  const strikeW = sq(scene, 2, 'one two three four six nine twelve eighteen', 'thirty-six');
  const strikes: Record<number, number> = { 1: strikeW[0], 2: strikeW[1], 3: strikeW[2], 4: strikeW[3], 6: strikeW[4], 9: strikeW[5], 12: strikeW[6], 18: strikeW[7] };
  const keepW: Record<number, number> = { 8: wf(scene, 5, 'eight'), 16: wf(scene, 5, 'sixteen'), 24: wf(scene, 5, 'twenty-four'), 27: wf(scene, 5, 'twenty-seven') };
  const slide = ease(f, keepW[27] + 14, 22);
  const dimLadder = 1 - 0.92 * ease(f, L4, 14);
  const four = at(scene, 4);
  const eqS = [wf(scene, 3, 'twelve'), wf(scene, 3, 'eight', 0, 0, 1)];
  const end = lineEnd(scene, 4);
  const cnt = ease(f, wf(scene, 1, 'twelve'), 8);
  return (
    <>
      <Ladder sa={all} ba={all} pab={-100} midAt={-100} tint={wf(scene, 0, 'below')} divAt={wf(scene, 0, 'thirty-six')} op={dimLadder} />
      {/* L2: the twelve small numbers */}
      {SMALL.map((v, i) => {
        const surv = keepW[v] !== undefined;
        const x = surv ? CX(i) + (960 - 156 + 104 * [8, 16, 24, 27].indexOf(v) - CX(i)) * slide : CX(i);
        return (
          <NChip key={v} x={x} y={CY} v={v} start={chipAt(i)} strike={strikes[v]} glow={surv ? keepW[v] : undefined} dim={!surv ? 1 - ease(f, L6, 8) : 1} color={TEAL} />
        );
      })}
      {f >= wf(scene, 1, 'twelve') && (
        <div style={{ position: 'absolute', left: 1340, top: CY - 12, width: 90, height: 90, borderRadius: '50%', background: TEAL, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, wf(scene, 1, 'twelve')))})`, opacity: cnt * (1 - ease(f, at(scene, 2), 10)) }}>12</div>
      )}
      <Chip x={1010} y={690} start={wf(scene, 2, 'cross')} end={L4} color={VIO} soft size={50}>they all divide 36</Chip>
      {/* L4/L5: 12 - 8 = 4 */}
      <Chip x={960} y={170} center start={wf(scene, 3, 'eight')} color={VIO} size={60}>8 crossed out</Chip>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20 }}>
        <span style={{ fontSize: 120, fontWeight: 900, opacity: ease(f, eqS[0], 8) }}>12</span>
        <span style={{ fontSize: 120, fontWeight: 900, opacity: ease(f, eqS[1], 8) }}>− 8 =</span>
        {f >= wf(scene, 3, 'leaves') && (
          <div style={{ width: 170, height: 170, boxSizing: 'border-box', borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900,
            border: f >= four ? 'none' : `8px dashed ${GREY}`, background: f >= four ? OK : 'transparent', color: f >= four ? '#fff' : GREY,
            transform: `scale(${f >= four ? Math.min(1.2, pop(f, four)) : 1})`, boxShadow: f >= four ? '0 16px 40px rgba(33,196,93,0.35)' : 'none' }}>
            {f >= four ? '4' : '?'}
          </div>
        )}
      </div>
      <Confetti x={1400} y={380} start={end} seed={4} />
      <Chime start={end} />
      <ChoiceRow x={470} y={560} size={54} start={L6} greenAt={wf(scene, 5, 'choice')} />
    </>
  );
};

// ---------- sol2: the grid ----------
const GX = 1000, GY = 270, CW = 150, CH = 96;
const gv = (c: number, r: number) => 2 ** c * 3 ** r;
type CellSt = [number, number, 'ok' | 'no', number];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const g0 = wf(scene, 2, 'two', 0, 0, 1);
  const st: CellSt[] = [
    [3, 0, 'ok', wf(scene, 4, 'eight')], [3, 1, 'ok', wf(scene, 4, 'twenty-four')], [3, 2, 'no', wf(scene, 4, 'seventy-two')],
    [4, 0, 'ok', wf(scene, 5, 'sixteen')], [4, 1, 'no', wf(scene, 5, 'forty-eight')],
    [0, 3, 'ok', wf(scene, 6, 'twenty-seven')], [1, 3, 'no', wf(scene, 6, 'fifty-four')], [0, 4, 'no', wf(scene, 6, 'eighty-one')],
  ];
  const pulseAt = [wf(scene, 7, 'eight'), wf(scene, 7, 'sixteen'), wf(scene, 7, 'twenty-four'), wf(scene, 7, 'twenty-seven')];
  const okCells: [number, number][] = [[3, 0], [4, 0], [3, 1], [0, 3]];
  const gridOn = L3;
  const blk = ease(f, g0, 14);
  const band = ease(f, wf(scene, 3, 'miss'), 16);
  const rows = (s: number, e: number, items: Part[][], ys: number[], tag?: [string, number, number]) => (
    <>
      {items.map((p, i) => <EqSplit key={`${s}${i}`} x={60} y={ys[i]} parts={p} end={e} />)}
      {tag && <Label x={560} y={tag[1]} center={false} size={48} color={GREY} start={tag[2]} end={e}>{tag[0]}</Label>}
    </>
  );
  return (
    <>
      <EqSplit x={60} y={170} size={62} parts={[[T`1296 =`, wf(scene, 0, 'one')], [T`2^4 \times 3^4`, wf(scene, 0, 'two', 0, 0, 1)]]} end={L9} />
      <EqSplit x={60} y={260} size={62} parts={[[T`36 =`, wf(scene, 1, 'thirty-six')], [T`2^2 \times 3^2`, wf(scene, 1, 'two')]]} end={L9} />
      {f >= gridOn && (
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, gridOn, 12) }}>
          <Label x={GX + 2.5 * CW} y={120} size={48} color={GRN} start={-100}>powers of 2</Label>
          <Label x={GX - 80} y={GY + 5 * CH + 8} size={48} color={VIO} start={-100}>powers of 3</Label>
          {[0, 1, 2, 3, 4].map((c) => (
            <div key={`h${c}`} style={{ position: 'absolute', left: GX + c * CW, top: GY - 74, width: CW - 8, height: 64, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GRN }}>{2 ** c}</div>
          ))}
          {[0, 1, 2, 3, 4].map((r) => (
            <div key={`r${r}`} style={{ position: 'absolute', left: GX - 150, top: GY + r * CH + 12, width: 130, textAlign: 'right', fontSize: 52, fontWeight: 900, color: VIO }}>{3 ** r}</div>
          ))}
          {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => {
            const s = st.find((q) => q[0] === c && q[1] === r);
            const on = s && f >= s[3];
            const okIdx = okCells.findIndex((q) => q[0] === c && q[1] === r);
            const pl = okIdx >= 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt[[0, 1, 2, 3].find((n) => okCells[n][0] === c && okCells[n][1] === r) ?? 0]) / 24))) : 0;
            const bg = on ? (s![2] === 'ok' ? OK : '#d5d9e4') : '#fff';
            return (
              <div key={`${c}${r}`} style={{ position: 'absolute', left: GX + c * CW, top: GY + r * CH, width: CW - 8, height: CH - 8, boxSizing: 'border-box', borderRadius: 14, background: bg, color: on && s![2] === 'ok' ? '#fff' : on ? GREY : C.ink,
                border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800, transform: `scale(${1 + 0.14 * pl})`, boxShadow: pl > 0.05 ? `0 0 ${20 * pl}px ${OK}` : 'none' }}>
                {gv(c, r)}
              </div>
            );
          }))}
          <div style={{ position: 'absolute', left: GX - 8, top: GY - 8, width: 3 * CW + 4, height: 3 * CH + 4, boxSizing: 'border-box', border: `7px solid ${VIO}`, borderRadius: 20, opacity: blk }} />
          <div style={{ position: 'absolute', left: GX + 3 * CW - 4, top: GY - 6, width: 2 * CW, height: 5 * CH, borderRadius: 16, background: RED, opacity: 0.15 * band }} />
          <div style={{ position: 'absolute', left: GX - 4, top: GY + 3 * CH - 4, width: 5 * CW, height: 2 * CH, borderRadius: 16, background: RED, opacity: 0.15 * band }} />
        </div>
      )}
      <Label x={60} y={380} center={false} w={780} size={48} color={VIO} start={wf(scene, 2, 'at')} end={L5}>divides 36: at most two 2s, at most two 3s</Label>
      <Label x={60} y={590} center={false} size={56} color={RED} start={wf(scene, 3, 'miss')} end={L5}>misses 36</Label>
      {rows(L5, L6, [[[T`2^3 =`, wf(scene, 4, 'make')], [T`8`, wf(scene, 4, 'eight')]] as Part[], [[T`8 \times 3 =`, wf(scene, 4, 'eight', 0, 0, 1)], [T`24`, wf(scene, 4, 'twenty-four')]] as Part[], [[T`8 \times 9 =`, wf(scene, 4, 'eight', 0, 0, 2)], [T`72`, wf(scene, 4, 'seventy-two')]] as Part[]], [400, 490, 580])}
      <Label x={470} y={600} center={false} size={48} color={GREY} start={wf(scene, 4, 'too')} end={L6}>too big</Label>
      {rows(L6, L7, [[[T`2^4 =`, wf(scene, 5, 'make')], [T`16`, wf(scene, 5, 'sixteen')]] as Part[], [[T`16 \times 3 =`, wf(scene, 5, 'sixteen', 0, 0, 1)], [T`48`, wf(scene, 5, 'forty-eight')]] as Part[]], [400, 490])}
      <Label x={470} y={510} center={false} size={48} color={GREY} start={wf(scene, 5, 'too')} end={L7}>too big</Label>
      {rows(L7, L8, [[[T`3^3 =`, wf(scene, 6, 'make')], [T`27`, wf(scene, 6, 'twenty-seven')]] as Part[], [[T`27 \times 2 =`, wf(scene, 6, 'twenty-seven', 0, 0, 1)], [T`54`, wf(scene, 6, 'fifty-four')]] as Part[], [[T`81 > 36`, wf(scene, 6, 'eighty-one')]] as Part[]], [400, 490, 580])}
      <Label x={520} y={510} center={false} size={48} color={GREY} start={wf(scene, 6, 'too')} end={L8}>too big</Label>
      <Chip x={60} y={470} start={wf(scene, 7, 'four', 0, 0, 0)} end={L9} color={OK} size={64}>4 factors</Chip>
      <Card x={40} y={430} w={820} h={330} start={L9} color={VIO} />
      <Label x={450} y={470} size={60} weight={900} start={L9 + 8}>When to use it</Label>
      <Label x={450} y={560} w={720} size={52} weight={800} color={VIO} start={wf(scene, 8, 'same')}>both numbers built from the same few primes</Label>
    </>
  );
};

// ---------- traps ----------
const MiniGrid: React.FC<{ x: number; y: number; start: number; purple: number; amber: number; red: number }> = ({ x, y, start, purple, amber, red }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}>
      {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => {
        const in36 = c <= 2 && r <= 2;
        const big = !in36 && gv(c, r) > 36;
        let bg = '#e8eaf1';
        if (in36 && f >= purple) bg = VIO;
        else if (!in36 && f >= amber) bg = AMB;
        if (big && f >= red) bg = f < red + 40 && Math.floor((f - red) / 7) % 2 === 1 ? '#ffb3b3' : RED;
        return <div key={`${c}${r}`} style={{ position: 'absolute', left: c * 58, top: r * 58, width: 52, height: 52, borderRadius: 10, background: bg }} />;
      }))}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const act = (card: number) => {
    const a = f < L[1] ? 0 : f < L[2] ? 1 : f < L[4] ? 2 : 3;
    return a === card ? 1 : 0.4;
  };
  const hdr = (x: number, y: number, v: string, s: number) => <Chip x={x + 24} y={y + 14} start={s} color={RED} size={56}>{v}</Chip>;
  const PX = [60, 980], PY = [150, 495];
  const chips12 = [1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 24, 27];
  const c8 = [1, 2, 3, 4, 6, 9, 12, 18];
  const ex = wf(scene, 0, 'every');
  const cr = wf(scene, 1, 'crossed');
  return (
    <>
      {/* D 12 */}
      <Card x={PX[0]} y={PY[0]} w={880} h={340} start={0} op={act(0)} />
      <div style={{ opacity: act(0) }}>
        {hdr(PX[0], PY[0], 'D  12', wf(scene, 0, 'twelve'))}
        {chips12.map((v, i) => <NChip key={v} x={PX[0] + 30 + (i % 6) * 138} y={PY[0] + 100 + Math.floor(i / 6) * 76} w={118} v={v} start={ex + i * 3} color={TEAL} />)}
        <Label x={PX[0] + 30} y={PY[0] + 262} center={false} size={52} color={RED} start={wf(scene, 0, 'forgets')}>forgot to cross out</Label>
      </div>
      {/* C 8 */}
      <Card x={PX[1]} y={PY[0]} w={880} h={340} start={L[1]} op={act(1)} />
      <div style={{ opacity: act(1) }}>
        {hdr(PX[1], PY[0], 'C  8', wf(scene, 1, 'eight'))}
        {c8.map((v, i) => <NChip key={v} x={PX[1] + 30 + (i % 4) * 138} y={PY[0] + 100 + Math.floor(i / 4) * 76} w={118} v={v} start={cr + i * 3} strike={cr + 10 + i * 3} color={VIO} />)}
        <Label x={PX[1] + 30} y={PY[0] + 262} center={false} size={52} color={RED} start={wf(scene, 1, 'instead')}>counted the wrong ones</Label>
      </div>
      {/* E 16 */}
      <Card x={PX[0]} y={PY[1]} w={880} h={340} start={L[2]} op={act(2)} />
      <div style={{ opacity: act(2) }}>
        {hdr(PX[0], PY[1], 'E  16', wf(scene, 2, 'sixteen'))}
        <EqSplit x={PX[0] + 30} y={PY[1] + 92} parts={[[T`5 \times 5 =`, wf(scene, 2, 'five')], [T`25`, wf(scene, 2, 'five', 0, 16)]]} />
        <EqSplit x={PX[0] + 30} y={PY[1] + 172} parts={[[T`25 - 9 =`, wf(scene, 2, 'nine')], [T`16`, wf(scene, 2, 'thirty-six', 0, 14)]]} />
        <NChip x={PX[0] + 30} y={PY[1] + 256} w={108} v={48} start={wf(scene, 3, 'forty-eight')} color={RED} />
        <NChip x={PX[0] + 160} y={PY[1] + 256} w={108} v={72} start={wf(scene, 3, 'seventy-two')} color={RED} />
        <MiniGrid x={PX[0] + 560} y={PY[1] + 28} start={wf(scene, 2, 'twenty-five')} purple={wf(scene, 2, 'nine')} amber={wf(scene, 3, 'those')} red={wf(scene, 3, 'bigger')} />
      </div>
      {/* A 3 */}
      <Card x={PX[1]} y={PY[1]} w={880} h={340} start={L[4]} op={act(3)} />
      <div style={{ opacity: act(3) }}>
        {hdr(PX[1], PY[1], 'A  3', wf(scene, 4, 'three'))}
        {[8, 16, 24].map((v, i) => <NChip key={v} x={PX[1] + 30 + i * 130} y={PY[1] + 100} w={112} v={v} start={wf(scene, 4, 'extra') + i * 4} color={OK} />)}
        <Label x={PX[1] + 430} y={PY[1] + 106} center={false} size={52} color={OK} start={wf(scene, 4, 'extra')}>extra 2s</Label>
        <NChip x={PX[1] + 30} y={PY[1] + 190} w={112} v={27} start={wf(scene, 4, 'missed')} color={RED} />
        <EqSplit x={PX[1] + 170} y={PY[1] + 186} size={56} parts={[[T`\text{missed: } 3^3 =`, wf(scene, 4, 'cubed')], [T`27`, wf(scene, 4, 'twenty-seven')]]} lastColor={RED} />
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const k = ease(f, L2, 18);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 960 - 300, top: 330 - 190 * k, width: 600, textAlign: 'center', fontSize: 240 - 100 * k, fontWeight: 900, color: GRN, opacity: ease(f, wf(scene, 0, 'nine'), 10), transformOrigin: '50% 0' }}>900</div>
      <div style={{ position: 'absolute', left: 60, top: 400, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 58, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, L2, 12) }}>
        How many positive factors of 900 are less than 30 but are not factors of 30?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={-100} color={GRN} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 300, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 700, lineHeight: 1.4 }}>
      How many positive factors of 900 are less than 30 but are not factors of 30?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const PrimeRow: React.FC<{ x: number; y: number; items: [string, number, string?][]; size?: number }> = ({ x, y, items, size = 62 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, alignItems: 'flex-start' }}>
      {items.map(([t, s, tag], i) => (
        <div key={i} style={{ position: 'relative', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>
          <Tex tex={t} size={size} />
          {tag && <div style={{ position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center', fontSize: 48, fontWeight: 800, color: GREY }}>{tag}</div>}
        </div>
      ))}
    </div>
  );
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const col = [100, 700, 1300];
  const pills: [string, number, string][] = [['two 2s', w(2, 'twos'), TEAL], ['two 3s', w(2, 'threes'), VIO], ['two 5s', w(2, 'fives'), AMB]];
  const groups: [number, number, string][][] = [
    [[4, w(3, 'four'), TEAL], [12, w(3, 'twelve'), TEAL], [20, w(3, 'twenty'), TEAL]],
    [[9, w(3, 'nine'), VIO], [18, w(3, 'eighteen'), VIO]],
    [[25, w(3, 'twenty-five'), AMB]],
  ];
  const pulse0 = w(4, 'count');
  const all: [number, number][] = [];
  groups.forEach((g, gi) => g.forEach((c, ci) => all.push([gi, ci])));
  const pulseOf = (n: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - (pulse0 + 8 + n * 9)) / 18)));
  return (
    <>
      <EqSplit x={100} y={160} parts={[[T`900 =`, w(0, 'nine')], [T`30 \times 30`, w(0, 'thirty')]]} size={58} />
      <EqSplit x={100} y={240} parts={[[T`900 =`, w(0, 'or')], [T`2^2 \times 3^2 \times 5^2`, w(0, 'two')]]} size={58} />
      <PrimeRow x={100} y={340} items={[[T`30 =`, w(1, 'thirty')], [T`2`, w(1, 'two', 0, 0), '×1'], [T`\times`, w(1, 'times')], [T`3`, w(1, 'three', 0, 0), '×1'], [T`\times`, w(1, 'times', 0, 0, 1)], [T`5`, w(1, 'five'), '×1']]} size={58} />
      {pills.map(([t, s, c], i) => <Chip key={t} x={col[i]} y={535} start={s} color={c} soft size={52}>{t}</Chip>)}
      {groups.map((g, gi) => g.map(([v, s, c], ci) => {
        const n = all.findIndex(([a, b]) => a === gi && b === ci);
        return <NChip key={v} x={col[gi] + ci * 112} y={625} w={100} v={v} start={s} color={c} dim={1} glow={undefined} size={52}
          end={INF} strike={undefined} />;
      }))}
      {all.map(([gi, ci], n) => {
        const p = pulseOf(n);
        if (p <= 0.02) return null;
        return <div key={n} style={{ position: 'absolute', left: col[gi] + ci * 112 - 8, top: 617, width: 116, height: 82, borderRadius: 22, border: `6px solid ${OK}`, opacity: p, transform: `scale(${1 + 0.1 * p})` }} />;
      })}
      <Label x={col[0]} y={730} center={false} size={50} color={GREY} start={w(3, 'anything')}>anything else is 36 or more</Label>
      {/* count slot */}
      {f >= w(4, 'get') && (
        <div style={{ position: 'absolute', left: 1380, top: 190, width: 220, height: 220, boxSizing: 'border-box', borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900,
          border: f >= L6 ? 'none' : `8px dashed ${GREY}`, background: f >= L6 ? OK : 'transparent', color: f >= L6 ? '#fff' : GREY, transform: `scale(${f >= L6 ? Math.min(1.2, pop(f, L6)) : 1})`, boxShadow: f >= L6 ? '0 16px 40px rgba(33,196,93,0.35)' : 'none' }}>
          {f >= L6 ? '6' : '?'}
        </div>
      )}
      <Label x={1490} y={430} size={56} color={OK} weight={900} start={w(5, 'factors')}>factors</Label>
      <Confetti x={1490} y={300} start={end} seed={6} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L4}{L5}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const a = ease(f, 0, 14) * (1 - ease(f, L2 - 6, 8));
  const b = ease(f, L2, 14) * (1 - ease(f, L3 - 6, 8));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.4 * a }}>
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: 220, top: 210 + k * 80, width: 160, height: 56, borderRadius: 14, background: TEAL, opacity: 0.6 }} />
            <div style={{ position: 'absolute', left: 1500 - (k % 2) * 20, top: 210 + k * 80, width: 200 + k * 20, height: 56, borderRadius: 14, background: GREY, opacity: 0.6 }} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.45 * b }}>
        {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => (
          <div key={`${c}${r}`} style={{ position: 'absolute', left: 1100 + c * 46, top: 62 + r * 46, width: 40, height: 40, borderRadius: 8, background: c <= 2 && r <= 2 ? VIO : '#cfd4e2' }} />
        )))}
        <div style={{ position: 'absolute', left: 1094, top: 56, width: 142, height: 142, borderRadius: 12, border: `5px solid ${VIO}` }} />
      </div>
      <Card x={260} y={300} w={1400} h={330} start={0} end={L2} color={GRN} />
      <Label x={960} y={340} w={1300} size={62} weight={900} start={wf(scene, 0, 'list')} end={L2}>List the factors under the limit</Label>
      <Label x={960} y={470} w={1300} size={62} weight={900} color={RED} start={wf(scene, 0, 'cross')} end={L2}>→ cross out the ones that aren&apos;t allowed</Label>
      <Card x={260} y={300} w={1400} h={330} start={L2} end={L3 + 400} color={VIO} />
      <Label x={960} y={340} w={1300} size={62} weight={900} color={VIO} start={wf(scene, 1, 'same')} end={L3 + 400}>Same primes?</Label>
      <Label x={960} y={470} w={1300} size={62} weight={900} start={wf(scene, 1, 'compare')} end={L3 + 400}>Compare how many of each prime</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': SolPairs,
  'sol1-cut': SolCut,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: Pablo's 27 with arrows to 1296 (divides) and 36 (doesn't). No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Small but', <span key="u" style={{ color: RED }}>Sneaky?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 520 }}>
      <div style={{ position: 'absolute', left: 0, top: 150, width: 190, height: 190, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `8px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, color: VIO, boxShadow: '0 6px 24px rgba(30,40,80,0.12)' }}>27</div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={520}>
        <Arrow x1={200} y1={215} x2={270} y2={130} p={1} color={OK} />
        <Arrow x1={200} y1={280} x2={270} y2={385} p={1} color={RED} dashed />
      </svg>
      <div style={{ position: 'absolute', left: 285, top: 55, display: 'flex', alignItems: 'center', gap: 10, fontSize: 88, fontWeight: 900 }}>
        <span style={{ background: '#fff', border: `6px solid ${VIO}`, borderRadius: 24, padding: '0 18px' }}>1296</span>
        <span style={{ color: OK, fontSize: 80 }}>✓</span>
      </div>
      <div style={{ position: 'absolute', left: 285, top: 335, display: 'flex', alignItems: 'center', gap: 10, fontSize: 88, fontWeight: 900 }}>
        <span style={{ background: '#fff', border: `6px solid ${VIO}`, borderRadius: 24, padding: '0 18px' }}>36</span>
        <span style={{ color: RED, fontSize: 80 }}>✗</span>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
