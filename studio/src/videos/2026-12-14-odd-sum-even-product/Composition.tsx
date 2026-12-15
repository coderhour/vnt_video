import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-odd-sum-even-product';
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
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => (w.includes('-') ? w.split('-').map((p) => [p, f] as [string, number]) : [[w, f] as [string, number]]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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

// ---------- dice, tiles ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.27, 0.22], [0.27, 0.5], [0.27, 0.78], [0.73, 0.22], [0.73, 0.5], [0.73, 0.78]],
};
const PIP = '#333333';
const Die: React.FC<{ x: number; y: number; size: number; v: number; border?: string; scale?: number; rot?: number; op?: number; pipColor?: string; bg?: string; ring?: boolean }> = ({
  x, y, size, v, border = '#cfd4e2', scale = 1, rot = 0, op = 1, pipColor = PIP, bg = '#fff', ring = false,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: bg, border: `${Math.max(4, size * 0.04)}px solid ${border}`, opacity: op, transform: `scale(${scale}) rotate(${rot}deg)`, boxShadow: ring ? `0 0 0 ${size * 0.05}px ${border}55, 0 6px 18px rgba(30,40,80,0.16)` : '0 6px 18px rgba(30,40,80,0.16)' }}>
    {PIPS[v].map(([a, b], i) => (
      <div key={i} style={{ position: 'absolute', left: a * size - size * 0.085 - Math.max(4, size * 0.04), top: b * size - size * 0.085 - Math.max(4, size * 0.04), width: size * 0.17, height: size * 0.17, borderRadius: '50%', background: pipColor }} />
    ))}
  </div>
);

const TW = 66;
const Tile: React.FC<{ x?: number; y?: number; l: string; size?: number; op?: number; scale?: number; abs?: boolean }> = ({ x = 0, y = 0, l, size = TW, op = 1, scale = 1, abs = true }) => (
  <div style={{ position: abs ? 'absolute' : 'relative', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.22, background: l === 'O' ? VIO : GRN, color: '#fff', fontSize: Math.max(48, size * 0.7), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, transform: `scale(${scale})`, flexShrink: 0 }}>{l}</div>
);

/** A highlight behind words of the prompt, fading in at frame `on`. */
const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 10);
  return <span style={{ background: p > 0 ? `${color}${Math.round(p * 0x38).toString(16).padStart(2, '0')}` : 'transparent', borderBottom: `6px solid ${p > 0.5 ? color : 'transparent'}`, borderRadius: 8, padding: '0 6px' }}>{children}</span>;
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; start?: number; variant?: boolean; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, start = 0, variant = false, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {variant ? (
        <>Kim rolls <Hl on={m1} color={VIO}>four standard dice</Hl>. What is the probability that the <Hl on={m2} color={GRN}>product</Hl> of the four numbers is <Hl on={m2} color={GRN}>even</Hl>, and their <Hl on={m3} color={GRN}>sum is even</Hl>?</>
      ) : (
        <>Kim rolls <Hl on={m1} color={VIO}>three standard dice</Hl>. What is the probability that the <Hl on={m2} color={GRN}>product</Hl> of the three numbers is <Hl on={m2} color={GRN}>even</Hl>, and their <Hl on={m3} color={VIO}>sum is odd</Hl>?</>
      )}
    </div>
  );
};

const CH: [string, string][] = [['A', '1/8'], ['B', '1/4'], ['C', '3/8'], ['D', '1/2'], ['E', '7/8']];
const CHX = (i: number, gap: number, cw: number) => i * (cw + gap);
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; end?: number; pulses?: number[]; greenAt?: number; hl?: [number, number, number][]; tex?: number; gap?: number; cw?: number }> = ({
  x, y, start = 0, end = INF, pulses = [], greenAt = INF, hl = [], tex = 58, gap = 24, cw = 200,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 150, width: 5 * cw + 4 * gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = hl.some(([k, s, e]) => k === i && f >= s && f < e);
        const gp = green ? Math.max(0.9, pop(f, greenAt)) : 1;
        const [n, d] = v.split('/');
        return (
          <div key={l} style={{ position: 'absolute', left: CHX(i, gap, cw), top: 0, width: cw, height: 150, boxSizing: 'border-box', background: green ? OK : red ? '#fde8e8' : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.1, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{l}</span>
            <Tex tex={T`\dfrac{${n}}{${d}}`} size={tex} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the parity table ----------
const PATS = ['EEE', 'EEO', 'EOE', 'OEE', 'EOO', 'OEO', 'OOE', 'OOO'];
const GRP = [0, 1, 1, 1, 2, 2, 2, 3];
const ROW = [0, 0, 1, 2, 0, 1, 2, 0];
type PSt = { op?: number; ring?: string; cross?: number };
const TX0 = 120, TY0 = 200, TSTR = 250, TRS = 95;
const Table: React.FC<{ start: number[]; st?: (f: number, i: number) => PSt; labels?: number[]; end?: number }> = ({ start, st, labels = [INF, INF, INF, INF], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {PATS.map((p, i) => {
        if (f < start[i]) return null;
        const s = st ? st(f, i) : {};
        const x = TX0 + GRP[i] * TSTR, y = TY0 + ROW[i] * TRS;
        const pp = Math.min(1, pop(f, start[i]));
        return (
          <div key={p} style={{ position: 'absolute', left: x - 10, top: y - 8, width: 3 * TW + 16 + 20, height: TW + 16, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${s.ring ?? 'transparent'}`, background: s.ring ? `${s.ring}1f` : 'transparent', opacity: (s.op ?? 1) * ease(f, start[i], 6), transform: `scale(${pp})` }}>
            <div style={{ position: 'absolute', left: 4, top: 2, display: 'flex', gap: 8 }}>
              {p.split('').map((l, k) => <Tile key={k} l={l} abs={false} />)}
            </div>
            {s.cross !== undefined && f >= s.cross && (
              <svg style={{ position: 'absolute', left: 0, top: 0 }} width={3 * TW + 36} height={TW + 16}>
                <line x1={10} y1={10} x2={10 + (3 * TW + 16) * ease(f, s.cross, 10)} y2={TW + 6} stroke={RED} strokeWidth={10} strokeLinecap="round" />
                <line x1={10 + 3 * TW + 16} y1={10} x2={10 + (3 * TW + 16) * (1 - ease(f, s.cross + 6, 10))} y2={TW + 6} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, s.cross + 6, 4)} />
              </svg>
            )}
          </div>
        );
      })}
      {[0, 1, 2, 3].map((g) => (
        <Label key={g} x={TX0 + g * TSTR + 105} y={TY0 + 3 * TRS - 4} start={labels[g]} size={48} color={g % 2 ? VIO : C.muted}>{g} odd</Label>
      ))}
    </div>
  );
};
const allAt = (a: number, step = 0) => PATS.map((_, i) => a + i * step);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const faces = [2, 5, 6];
  const k = ease(f, 0, 32);
  const vCard = wf(scene, 0, 'odd sum');
  const gCard = wf(scene, 0, 'even product');
  return (
    <>
      {faces.map((v, i) => (
        <Die key={i} x={675 + i * 210} y={300 - (1 - k) * 360} size={150} v={v} rot={(1 - k) * (i % 2 ? -300 : 300)} op={ease(f, 0, 6)} />
      ))}
      <div style={{ position: 'absolute', left: 60, top: 322, width: 520, height: 140, borderRadius: 30, background: VIO, color: '#fff', fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, vCard, 10), transform: `translateX(${(1 - ease(f, vCard, 14)) * -50}px)`, boxShadow: '0 8px 24px rgba(123,97,255,0.3)' }}>odd sum?</div>
      <div style={{ position: 'absolute', left: 1340, top: 322, width: 520, height: 140, borderRadius: 30, background: GRN, color: '#fff', fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, gCard, 10), transform: `translateX(${(1 - ease(f, gCard, 14)) * 50}px)`, boxShadow: '0 8px 24px rgba(12,194,129,0.3)' }}>even product?</div>
      <Chip x={960} y={580} center start={wf(scene, 0, 'guess')} color={AMB} size={68}>Guess now!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const faces = [2, 5, 6];
  const pulses = sq(scene, 3, 'one one three one seven');
  return (
    <>
      {faces.map((v, i) => (
        <Die key={i} x={(675 + 210 * i) * (1 - k) + (805 + 110 * i) * k} y={300 - 200 * k} size={150 - 60 * k} v={v} />
      ))}
      <QCard y={230} w={1800} start={wf(scene, 0, 'hi')} m1={wf(scene, 1, 'three standard dice')} m2={wf(scene, 2, 'product')} m3={wf(scene, 2, 'odd', 0, -2)} />
      <ChoiceRow x={100} y={600} start={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = wf(scene, 0, 'even'), r2 = wf(scene, 0, 'odd'), andAt = wf(scene, 0, 'and');
  const row = (y: number, on: number, color: string, text: string) => (
    <div style={{ position: 'absolute', left: 60, top: y, width: 640, height: 96, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${color}`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', fontSize: 56, fontWeight: 900, color, opacity: ease(f, on, 10), transform: `translateX(${(1 - ease(f, on, 14)) * -40}px)` }}>
      <div style={{ width: 52, height: 52, borderRadius: 12, border: `5px solid ${color}`, boxSizing: 'border-box', flexShrink: 0 }} />
      {text}
    </div>
  );
  const odd = [1, 3, 5].map((v, i) => wf(scene, 1, ['one', 'three', 'five'][i], 0, 0, i < 2 ? 1 : 0));
  return (
    <>
      <QCard y={150} w={1800} start={0} />
      <ChoiceRow x={100} y={350} />
      {row(530, r1, GRN, 'product EVEN')}
      {row(730, r2, VIO, 'sum ODD')}
      <Chip x={380} y={652} center start={andAt} color={AMB} size={56}>AND</Chip>
      {[1, 2, 3, 4, 5, 6].map((v, i) => {
        const on = wf(scene, 1, 'one to six', 0, i * 4);
        const isOdd = v % 2 === 1;
        const lit = isOdd ? odd[(v - 1) / 2] : wf(scene, 1, 'five') + 14 + i * 3;
        return <Die key={v} x={900 + i * 150} y={600} size={120} v={v} op={ease(f, on, 8)} scale={Math.min(1, pop(f, on))} border={f >= lit ? (isOdd ? VIO : GRN) : '#cfd4e2'} bg={f >= lit ? (isOdd ? '#ece8ff' : '#dcf6ec') : '#fff'} ring={f >= lit} />;
      })}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={160} />
    {[2, 5, 6].map((v, i) => <Die key={i} x={110 + i * 130} y={450} size={100} v={v} />)}
    <ChoiceRow x={60} y={640} cw={196} gap={16} tex={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: patterns ----------
const Patterns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const faces = [2, 5, 6];
  const morph = wf(scene, 0, 'exact');
  const coin = wf(scene, 1, 'coin');
  const flipP = Math.max(0, f - coin) / 22; // coin flips every 22 frames
  const flipRot = flipP * 180 * 1;
  const face = Math.floor((flipRot + 90) / 180) % 2 === 0 ? 'O' : 'E';
  const [s1, s2] = [wf(scene, 1, 'three odd faces'), wf(scene, 1, 'three even faces')];
  const start = PATS.map((_, i) => at(scene, 2) + 30 + i * 12);
  const tt = sq(scene, 2, 'two two two', 'each');
  return (
    <>
      <Win from={0} to={L2}>
        {faces.map((v, i) => {
          const m = ease(f, morph + i * 6, 14);
          const l = v % 2 ? 'O' : 'E';
          return (
            <div key={i}>
              <Die x={560 + i * 280} y={260} size={190} v={v} op={1 - m} scale={1 - 0.2 * m} />
              <Tile x={560 + i * 280 + 15} y={275} size={160} l={l} op={m} scale={0.8 + 0.2 * m} />
            </div>
          );
        })}
        <Label x={960} y={560} start={wf(scene, 0, 'only')} size={56} color={C.muted}>odd or even, nothing else</Label>
      </Win>
      <Win from={L2} to={L3}>
        <div style={{ position: 'absolute', left: 300, top: 250, width: 190, height: 190, transform: `rotateY(${flipRot}deg)` }}>
          <Tile l={face} size={190} abs={false} />
        </div>
        <Chip x={640} y={250} start={s1} color={VIO} soft size={56}>3 odd faces</Chip>
        <Chip x={640} y={360} start={s2} color={GRN} soft size={56}>3 even faces</Chip>
        <EqSplit x={300} y={560} size={80} parts={[[T`P(\text{odd}) =`, wf(scene, 1, 'odd', 0, 0, 1)], [T`\dfrac{1}{2}`, wf(scene, 1, 'one over')]]} lastColor={VIO} />
      </Win>
      <Win from={L3} to={INF}>
        <Table start={start} />
        <EqSplit x={1220} y={330} size={84} parts={[[T`2`, tt[0]], [T`\times 2`, tt[1]], [T`\times 2 =`, tt[2]], [T`8`, wf(scene, 2, 'eight')]]} lastColor={GRN} />
        <Label x={1220} y={470} center={false} size={56} color={C.muted} start={wf(scene, 2, 'patterns')}>patterns</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: guess ----------
const CARD_X = 1180, OX = 120;
const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const flash = wf(scene, 1, 'odd odd odd'), green = wf(scene, 1, 'seven');
  const g1 = wf(scene, 3, 'one odd'), g3 = wf(scene, 3, 'all three');
  const st = (ff: number, i: number): PSt => {
    if (ff >= L4) {
      if ([1, 2, 3].includes(i)) return { ring: ff >= g1 ? VIO : undefined, op: 1 };
      if (i === 7) return { ring: ff >= g3 ? VIO : undefined, op: 1 };
      return { op: ff >= g1 ? 0.4 : 1 };
    }
    if (ff >= L3) return {};
    if (ff >= flash) {
      if (i === 7) return ff < green ? { ring: Math.floor((ff - flash) / 5) % 2 ? AMB : undefined } : { op: 0.3 };
      return ff >= green ? { ring: GRN } : {};
    }
    return {};
  };
  const plus = wf(scene, 2, 'add'), eq = wf(scene, 2, 'even', 0, 0, 0);
  return (
    <>
      <Table start={allAt(0)} st={st} labels={[INF, g1, INF, g3]} />
      <Win from={0} to={L5}>
        <Card x={CARD_X} y={160} w={640} h={96} start={wf(scene, 0, 'product')} color={GRN} />
        <Label x={CARD_X + 320} y={176} start={wf(scene, 0, 'product')} size={56} weight={900} color={GRN}>even product?</Label>
        <Chip x={CARD_X + 320} y={272} center start={wf(scene, 0, 'at least')} color={GRN} soft size={52}>at least one E</Chip>
        <EqSplit x={CARD_X} y={370} size={56} parts={[[T`\text{even product} =`, wf(scene, 1, 'seven')], [T`\dfrac{7}{8}`, wf(scene, 1, 'eight')]]} lastColor={GRN} />
        <Card x={OX} y={610} w={640} h={96} start={wf(scene, 2, 'sum', 0, -4)} color={VIO} />
        <Label x={OX + 320} y={626} start={wf(scene, 2, 'sum', 0, -4)} size={56} weight={900} color={VIO}>odd sum?</Label>
        {/* odd + odd = even */}
        <Tile x={OX + 20} y={730} l="O" op={ease(f, wf(scene, 2, 'two odd'), 8) * (1 - 0.5 * ease(f, eq, 8))} />
        <Label x={OX + 110} y={732} center={false} size={56} start={plus} end={INF}>+</Label>
        <Tile x={OX + 190} y={730} l="O" op={ease(f, wf(scene, 2, 'two odd') + 8, 8) * (1 - 0.5 * ease(f, eq, 8))} />
        <Label x={OX + 290} y={732} center={false} size={56} start={eq - 12}>=</Label>
        <Tile x={OX + 370} y={730} l="E" op={ease(f, eq, 8)} scale={Math.min(1.15, pop(f, eq))} />
        <EqSplit x={OX + 560} y={705} size={54} parts={[[T`\text{odd sum} =`, wf(scene, 3, 'four')], [T`\dfrac{4}{8}`, wf(scene, 3, 'eight')]]} lastColor={VIO} />
      </Win>
      <Win from={L5} to={INF}>
        <div style={{ position: 'absolute', left: 1170, top: 250, width: 330, height: 330, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `8px solid ${GRN}`, boxShadow: '0 10px 30px rgba(12,194,129,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 4, 'eight'), 8) }}>
          <Tex tex={T`\dfrac{7}{8}`} size={130} color={GRN} />
        </div>
        <div style={{ position: 'absolute', left: 1540, top: 250, width: 330, height: 330, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `8px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 4, 'two'), 8) }}>
          <Tex tex={T`\dfrac{1}{2}`} size={130} color={VIO} />
        </div>
        <Label x={1335} y={160} start={wf(scene, 4, 'wins')} size={52} color={GRN} weight={900}>winner!</Label>
        <Label x={1335} y={610} start={wf(scene, 4, 'even')} size={52} color={GRN} weight={900}>even product</Label>
        <Label x={1705} y={610} start={wf(scene, 4, 'two')} size={52} color={VIO} weight={900}>odd sum</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: both ----------
const Both: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const lit = wf(scene, 0, 'odd sum');
  const cross = wf(scene, 1, 'cross');
  const turns: Record<number, number> = { 3: wf(scene, 2, 'first'), 2: wf(scene, 2, 'second'), 1: wf(scene, 2, 'third') };
  const st = (ff: number, i: number): PSt => {
    const odd = [1, 2, 3, 7].includes(i);
    if (ff < lit) return { op: 1 };
    if (i === 7) return { ring: ff >= cross ? RED : VIO, op: ff >= cross ? 0.45 : 1, cross: ff >= cross ? cross : undefined };
    if (odd) return { ring: ff >= (turns[i] ?? INF) ? AMB : VIO, op: 1 };
    return { op: 0.35 };
  };
  const which = f >= turns[1] ? 2 : f >= turns[2] ? 1 : f >= turns[3] ? 0 : -1;
  const ord = ['1st', '2nd', '3rd'];
  const ordAt = [turns[3], turns[2], turns[1]];
  const end = lineEnd(scene, 4);
  return (
    <>
      <Table start={allAt(0)} st={st} labels={[INF, 0, INF, 0]} />
      <Win from={0} to={L3}>
        <Chip x={1540} y={230} center start={wf(scene, 0, 'both')} color={AMB} size={72}>BOTH at once</Chip>
        <Label x={1540} y={370} start={wf(scene, 0, 'odd sum', 0, 0)} size={52} color={VIO}>odd sum: lit up</Label>
        <Label x={1540} y={470} start={wf(scene, 1, 'odd product')} size={52} color={RED}>odd product: not allowed</Label>
      </Win>
      <Win from={L3} to={L4}>
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <Die x={1280 + i * 170} y={280} size={130} v={which === i ? 3 : [2, 4, 6][i]} border={which === i ? VIO : '#cfd4e2'} bg={which === i ? '#ece8ff' : '#fff'} pipColor={which === i ? VIO : PIP} ring={which === i} />
            <Label x={1345 + i * 170} y={430} start={ordAt[i]} size={52} color={VIO} weight={900}>{ord[i]}</Label>
          </div>
        ))}
        <Label x={1540} y={200} size={52} color={C.muted} start={wf(scene, 2, 'exactly')}>the odd die is</Label>
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={1220} y={560} size={88} parts={[[T`3`, wf(scene, 3, 'three')], [W('out of'), wf(scene, 3, 'out')], [T`8`, wf(scene, 3, 'eight')]]} lastColor={AMB} />
      </Win>
      <Win from={L5} to={INF}>
        <Eq x={1560} y={260} center size={170} start={wf(scene, 4, 'three')} tex={T`\dfrac{3}{8}`} color={OK} />
        <Confetti x={1560} y={470} start={end} seed={3} />
      </Win>
      <ChoiceRow x={120} y={640} start={L5} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 1: check ----------
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const jump2 = wf(scene, 2, 'be'), jump3 = wf(scene, 2, 'three', 0, 0, 3);
  const oddIdx = f >= jump3 ? 2 : f >= jump2 ? 1 : 0;
  const DX = [480, 865, 1250];
  const six = sq(scene, 0, 'six six six');
  const fans = (idx: number, v: number[], on: number) => v.map((n, j) => <Die key={`${idx}${j}`} x={DX[idx] + 95 - 126 + j * 88} y={420} size={80} v={n} op={ease(f, on + j * 4, 8)} border={idx === oddIdx ? VIO : GRN} pipColor={idx === oddIdx ? VIO : PIP} />);
  const showFans = f >= L2;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const on = six[i] ?? 0;
        const isOdd = i === (f >= L2 ? oddIdx : 0);
        return <Die key={i} x={DX[i]} y={170} size={190} v={isOdd ? 3 : [4, 2, 6][i]} op={ease(f, on, 8)} scale={Math.min(1, pop(f, on))} border={f >= L2 ? (isOdd ? VIO : GRN) : '#cfd4e2'} ring={f >= L2} />;
      })}
      <Win from={0} to={L2}>
        <EqSplit x={960} y={520} center size={96} parts={[[T`6`, six[0]], [T`\times 6`, six[1]], [T`\times 6 =`, six[2]], [T`216`, wf(scene, 0, 'sixteen')]]} lastColor={GRN} />
      </Win>
      {showFans && [0, 1, 2].map((i) => (
        <div key={i}>
          {fans(i, i === oddIdx ? [1, 3, 5] : [2, 4, 6], i === 0 ? wf(scene, 1, 'three') : wf(scene, 1, 'each') + i * 6)}
        </div>
      ))}
      <Win from={L2} to={L3}>
        <Label x={DX[0] + 95} y={530} start={wf(scene, 1, 'odd', 0, 0, 0)} size={52} color={VIO} weight={900}>3 odd faces</Label>
        <Label x={DX[1] + 95} y={530} start={wf(scene, 1, 'even', 0, 0, 0)} size={52} color={GRN} weight={900}>3 even faces</Label>
        <Label x={DX[2] + 95} y={530} start={wf(scene, 1, 'even', 0, 8, 0)} size={52} color={GRN} weight={900}>3 even faces</Label>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={640} center size={96} parts={[[T`3`, wf(scene, 2, 'three')], [T`\times 3`, wf(scene, 2, 'three', 0, 0, 1)], [T`\times 3 =`, wf(scene, 2, 'three', 0, 0, 2)], [T`27`, wf(scene, 2, 'twenty seven')]]} lastColor={GRN} />
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={560} y={650} center size={88} parts={[[T`3`, wf(scene, 3, 'three')], [T`\times 27 =`, wf(scene, 3, 'twenty seven')], [T`81`, wf(scene, 3, 'eighty one')]]} lastColor={GRN} />
        <Eq x={1380} y={610} center size={88} start={wf(scene, 3, 'two hundred sixteen')} tex={T`\dfrac{81}{216}`} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={540} center size={80} parts={[[T`\dfrac{81}{216} =`, at(scene, 4)], [T`\dfrac{81 \div 27}{216 \div 27} =`, wf(scene, 4, 'twenty seven')], [T`\dfrac{3}{8}`, wf(scene, 4, 'three')]]} lastColor={OK} />
        <Chip x={960} y={765} center start={wf(scene, 4, 'it matches')} color={OK} size={52}>It matches! ✓</Chip>
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const BX = 160, BW = 200, BY = 290, BH = 120;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const fill = sq(scene, 0, 'odd sum', 'start');
  const stripe = wf(scene, 1, 'odd product');
  const slide = wf(scene, 3, 'minus');
  const sl = ease(f, slide, 16);
  const par = sq(scene, 2, 'two two two', 'all');
  return (
    <>
      <Win from={0} to={L5}>
        {Array.from({ length: 8 }, (_, i) => {
          const on = i < 4 ? fill[0] + 8 + i * 8 : INF;
          const violet = f >= on;
          const isRed = i === 3;
          return (
            <div key={i} style={{ position: 'absolute', left: BX + i * BW, top: BY, width: BW, height: BH, boxSizing: 'border-box', border: '5px solid #fff', borderRadius: 18, background: violet ? (isRed && f >= stripe ? `repeating-linear-gradient(45deg, ${RED}, ${RED} 14px, #f7a3a3 14px, #f7a3a3 28px)` : isRed && f >= slide ? '#f1f2f7' : VIO) : '#e6e9f2', transform: isRed && f >= slide ? `translate(${sl * 560}px, ${sl * 140}px)` : 'none', opacity: isRed && f >= slide ? 1 - 0.0 * sl : 1 }} />
          );
        })}
        <Eq x={BX + 2 * BW} y={130} center size={60} start={wf(scene, 0, 'one over')} end={L4} tex={T`\dfrac{1}{2}`} color={VIO} />
        <Label x={BX + 3.5 * BW} y={430} start={stripe} end={L3} size={52} color={RED} weight={900}>odd product</Label>
        <Eq x={BX + 3.5 * BW} y={420} center size={56} start={wf(scene, 2, 'eight')} end={L4} tex={T`\dfrac{1}{8}`} color={RED} />
        <Eq x={BX + 1.5 * BW} y={130} center size={60} start={wf(scene, 3, 'three', 0, 6)} tex={T`\dfrac{3}{8}`} color={OK} />
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={580} center size={64} parts={[[T`\dfrac12`, par[0]], [T`\times \dfrac12`, par[1]], [T`\times \dfrac12 =`, par[2]], [T`\dfrac18`, wf(scene, 2, 'eight')]]} lastColor={RED} />
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={450} y={560} center size={60} parts={[[T`\dfrac12 =`, wf(scene, 3, 'one', 0, 0, 0)], [T`\dfrac48`, wf(scene, 3, 'eight')]]} />
        <EqSplit x={1150} y={560} center size={60} parts={[[T`\dfrac48 -`, wf(scene, 3, 'four', 0, 0, 1)], [T`\dfrac18 =`, wf(scene, 3, 'one', 0, 0, 1)], [T`\dfrac38`, wf(scene, 3, 'three')]]} lastColor={OK} />
      </Win>
      <Win from={L5} to={INF}>
        <Card x={260} y={260} w={1400} h={320} start={L5} color={VIO} />
        <Label x={960} y={300} start={L5 + 6} size={68} weight={900}>When to use it</Label>
        <Label x={960} y={430} start={wf(scene, 4, 'rules')} size={58} weight={800} color={VIO} w={1200}>the two rules clash in just one small case</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TBX = 100;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const Lend = (i: number) => (i < 4 ? L[i + 1] : INF);
  const hl: [number, number, number][] = [[4, wf(scene, 0, 'e'), L[1]], [3, wf(scene, 1, 'd'), L[2]], [0, wf(scene, 2, 'a'), L[3]], [1, wf(scene, 3, 'b'), INF]];
  const bar = (n: number, color: string, start: number, y: number) => (
    <div style={{ position: 'absolute', left: 560, top: y, display: 'flex', gap: 10 }}>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ width: 72, height: 72, borderRadius: 14, background: i < n ? color : '#e6e9f2', opacity: ease(f, start + i * 3, 8), boxShadow: i < n ? `0 0 14px ${color}88` : 'none' }} />
      ))}
    </div>
  );
  const bw = (g: number, p: number) => {
    const eq = 390, wt = [195, 585, 585, 195][g];
    return eq + (wt - eq) * p;
  };
  const p5 = ease(f, wf(scene, 4, 'one'), 26);
  const boxX = (g: number) => { let x = TBX + 30; for (let k = 0; k < g; k++) x += bw(k, p5) + 20; return x; };
  const g4 = [wf(scene, 3, 'zero'), wf(scene, 3, 'one', 0, 0, 1), wf(scene, 3, 'two'), wf(scene, 3, 'three')];
  const boxes = (
    <Win from={L[3]} to={INF}>
      {[0, 1, 2, 3].map((g) => {
        const n = [1, 3, 3, 1][g];
        const on = f >= L[4] ? 1 : ease(f, g4[g], 10);
        return (
          <div key={g} style={{ position: 'absolute', left: boxX(g), top: 470, width: bw(g, p5), height: 280, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `6px solid ${f < L[4] && g === 1 && f >= wf(scene, 3, 'equally') ? RED : '#cfd4e2'}`, opacity: on, overflow: 'hidden' }}>
            <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, color: g % 2 ? VIO : GRN, marginTop: 8 }}>{g} odd</div>
            <div style={{ opacity: ease(f, L[4] + 20, 10), position: 'absolute', left: 0, right: 0, top: 90, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              {Array.from({ length: n }, (_, r) => (
                <div key={r} style={{ display: 'flex', gap: 8 }}>
                  {[0, 1, 2].map((c) => {
                    const pat = [['E', 'E', 'E'], ['EEO', 'EOE', 'OEE'], ['EOO', 'OEO', 'OOE'], ['OOO']][g];
                    return <div key={c} style={{ width: 44, height: 44, borderRadius: 10, background: (pat[r] ?? 'OOO')[c] === 'O' ? VIO : GRN }} />;
                  })}
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <Label x={boxX(1) + bw(1, p5) / 2} y={770} size={52} color={VIO} weight={900} start={wf(scene, 4, 'three', 0, 0, 1)}>3 patterns</Label>
      <Label x={boxX(0) + bw(0, p5) / 2} y={770} size={52} color={GRN} weight={900} start={wf(scene, 4, 'one', 0, 0, 1)}>1</Label>
    </Win>
  );
  return (
    <>
      <ChoiceRow x={120} y={160} hl={hl} />
      {/* E */}
      <Win from={L[0]} to={L[1]}>
        <Label x={960} y={340} size={60} weight={900} color={RED} start={wf(scene, 0, 'only')}>only the even product</Label>
        <Label x={960} y={430} size={60} weight={900} color={RED} start={wf(scene, 0, 'sum', 0, 0, 0)}>the sum got ignored</Label>
        {bar(7, GRN, wf(scene, 0, 'seven'), 540)}
        <Eq x={1330} y={535} start={wf(scene, 0, 'eight')} tex={T`\dfrac{7}{8}`} size={72} color={GRN} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Label x={960} y={340} size={60} weight={900} color={RED} start={wf(scene, 1, 'only')}>only the odd sum</Label>
        <Label x={960} y={430} size={60} weight={900} color={RED} start={wf(scene, 1, 'forgets')}>the product is ignored</Label>
        {bar(4, VIO, wf(scene, 1, 'one'), 540)}
        <Eq x={1330} y={535} start={wf(scene, 1, 'two')} tex={T`\dfrac{1}{2}`} size={72} color={VIO} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Label x={960} y={340} size={60} weight={900} color={RED} start={wf(scene, 2, 'all')}>the all-odd case</Label>
        {['O', 'O', 'O'].map((l, i) => <Tile key={i} x={430 + i * 100} y={470} l={l} size={90} />)}
        <Label x={1250} y={470} center={false} size={56} color={VIO} weight={900} start={wf(scene, 2, 'sum', 0, 0, 0)}>sum odd ✓</Label>
        <Label x={1250} y={560} center={false} size={56} color={RED} weight={900} start={wf(scene, 2, 'product', 0, 0, 0)}>product odd ×</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Label x={900} y={330} size={52} weight={900} color={RED} start={wf(scene, 3, 'what')}>what you'd get if</Label>
        <Label x={900} y={400} size={52} weight={800} color={C.muted} start={wf(scene, 3, 'equally')}>0, 1, 2, 3 odd were equally likely</Label>
        <Eq x={1560} y={300} start={wf(scene, 3, 'likely')} tex={T`\dfrac{1}{4}`} size={64} color={RED} />
      </Win>
      {boxes}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const fourth = wf(scene, 0, 'fourth');
  const k = ease(f, fourth, 20);
  return (
    <>
      {[2, 5, 6].map((v, i) => <Die key={i} x={500 + i * 210} y={200} size={150} v={v} />)}
      <Die x={1130} y={200 - (1 - k) * 300} size={150} v={3} rot={(1 - k) * 280} op={ease(f, fourth, 6)} border={AMB} ring />
      <Label x={1205} y={370} size={52} color={AMB} weight={900} start={fourth + 10}>a 4th die!</Label>
      <QCard y={500} w={1800} variant start={L2} m1={wf(scene, 1, 'four')} m2={wf(scene, 1, 'even')} m3={wf(scene, 1, 'sum')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={160} variant />
    {[2, 5, 6, 3].map((v, i) => <Die key={i} x={100 + i * 130} y={470} size={100} v={v} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const V4 = [
  ['EEEE'],
  ['EEEO', 'EEOE', 'EOEE', 'OEEE'],
  ['EEOO', 'EOEO', 'EOOE', 'OEEO', 'OEOE', 'OOEE'],
  ['EOOO', 'OEOO', 'OOEO', 'OOOE'],
  ['OOOO'],
];
const VT_ = 62, VST = 282, VY0 = 190, VRS = 74, VX0 = 50;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 4);
  const gOn = [wf(scene, 1, 'zero'), INF, wf(scene, 1, 'two'), INF, wf(scene, 1, 'four')];
  const crossAt = wf(scene, 1, 'four', 0, 0, 1);
  const pairs = ['1 & 2', '1 & 3', '1 & 4', '2 & 3', '2 & 4', '3 & 4'];
  const pk = sq(scene, 2, 'pick which two of the four');
  const pairOn = (i: number) => wf(scene, 2, 'pick', 0, 14 + i * 10);
  const lit2 = (i: number) => f >= pairOn(i);
  const e0 = sq(scene, 0, 'two to the fourth');
  return (
    <>
      <Win from={0} to={L6}>
        <div style={{ position: 'absolute', inset: 0 }}>
          {V4.map((grp, g) => {
            const lit = f >= (gOn[g] ?? INF) && f >= L2;
            const dimmed = f >= L2 && !lit && g !== 0 && g !== 2 && g !== 4;
            return (
              <div key={g}>
                {grp.map((p, r) => {
                  const idx = V4.slice(0, g).reduce((a, b) => a + b.length, 0) + r;
                  const on = e0[0] + 8 + idx * 3;
                  const is2lit = g === 2 && f >= L3 && lit2(r);
                  const crossed = g === 4 && f >= crossAt;
                  return (
                    <div key={p} style={{ position: 'absolute', left: VX0 + g * VST - 8, top: VY0 + r * VRS - 6, width: 4 * VT_ + 3 * 6 + 16, height: VT_ + 12, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${is2lit ? GRN : lit ? GRN : 'transparent'}`, background: is2lit ? '#dcf6ec' : lit ? '#eefaf5' : 'transparent', opacity: ease(f, on, 6) * (dimmed ? 0.4 : 1) * (crossed ? 0.5 : 1), transform: `scale(${Math.min(1, pop(f, on))})` }}>
                      <div style={{ position: 'absolute', left: 4, top: 2, display: 'flex', gap: 6 }}>
                        {p.split('').map((l, c) => <Tile key={c} l={l} size={VT_} abs={false} />)}
                      </div>
                      {crossed && (
                        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={4 * VT_ + 34} height={VT_ + 12}>
                          <line x1={8} y1={8} x2={8 + (4 * VT_ + 18) * ease(f, crossAt, 10)} y2={VT_} stroke={RED} strokeWidth={10} strokeLinecap="round" />
                          <line x1={8 + 4 * VT_ + 18} y1={8} x2={8 + (4 * VT_ + 18) * (1 - ease(f, crossAt + 6, 10))} y2={VT_} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, crossAt + 6, 4)} />
                        </svg>
                      )}
                    </div>
                  );
                })}
                <Label x={VX0 + g * VST + 125} y={VY0 + 6 * VRS - 10} size={48} color={g === 4 ? RED : GRN} weight={900} start={f >= L2 ? gOn[g] ?? INF : INF}>{g * 1} odd</Label>
              </div>
            );
          })}
        </div>
        <EqSplit x={1480} y={190} size={72} parts={[[T`2^4 =`, e0[0] + 6], [T`16`, wf(scene, 0, 'sixteen')]]} />
        <Label x={1480} y={290} center={false} size={48} color={C.muted} start={wf(scene, 0, 'patterns')}>patterns</Label>
        <Win from={L3} to={L4}>
          <Chip x={1480} y={380} start={wf(scene, 2, 'one pattern')} color={GRN} soft size={52}>0 odd: 1</Chip>
          {pairs.map((p, i) => (
            <Label key={p} x={1480 + (i % 2) * 210} y={480 + Math.floor(i / 2) * 80} center={false} size={56} color={GRN} weight={900} start={pairOn(i)}>{p}</Label>
          ))}
          <Label x={1480} y={740} center={false} size={52} color={GRN} weight={900} start={wf(scene, 2, 'six')}>6 pairs</Label>
        </Win>
        <Win from={L4} to={INF}>
          <EqSplit x={1440} y={400} size={64} parts={[[T`\dfrac{1 + 6}{16}`, L4 + 2], [T`= \dfrac{7}{16}`, wf(scene, 4, 'sixteen')]]} lastColor={OK} />
        </Win>
      </Win>
      <Win from={L5} to={INF}>
        <Confetti x={1650} y={670} start={end} seed={7} />
        <Badge x={1650} y={705} value="7/16" start={end} />
      </Win>
      <Win from={L6} to={INF}>
        <EqSplit x={760} y={230} center size={72} parts={[[T`\dfrac12 =`, wf(scene, 5, 'one')], [T`\dfrac{8}{16}`, wf(scene, 5, 'two', 0, 4)]]} />
        <EqSplit x={760} y={520} center size={72} parts={[[T`\dfrac{8}{16} -`, wf(scene, 5, 'minus')], [T`\dfrac{1}{16} =`, wf(scene, 5, 'one', 0, 0, 1)], [T`\dfrac{7}{16}`, wf(scene, 5, 'all')]]} lastColor={OK} />
      </Win>
      <Chime start={end} />
      <span style={{ display: 'none' }}>{pk.length}</span>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const start = PATS.map((_, i) => wf(scene, 0, 'sort') + i * 6);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={180} start={wf(scene, 0, 'sort')} size={70} weight={900}>Sort by how many dice are odd</Label>
        <div style={{ position: 'absolute', inset: 0, transform: 'translate(300px, 120px)' }}><Table start={start} labels={[wf(scene, 0, 'many'), wf(scene, 0, 'many') + 6, wf(scene, 0, 'many') + 12, wf(scene, 0, 'odd')]} /></div>
      </Win>
      <Win from={L2} to={INF}>
        <Chip x={420} y={420} center start={wf(scene, 1, 'one')} color={AMB} size={60}>the odd count</Chip>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[[330, 'sum'], [530, 'product']].map(([y, w], k) => {
            const s = wf(scene, 1, w as string, 0, 0, w === 'sum' ? 0 : 0);
            const p = ease(f, s, 14);
            return (
              <g key={k} stroke={AMB} strokeWidth={8} fill={AMB} opacity={p}>
                <line x1={680} y1={445} x2={680 + (800 - 680) * p} y2={445 + (Number(y) + 40 - 445) * p} />
                <polygon points={`${680 + 120 * p},${445 + (Number(y) + 40 - 445) * p - 18} ${680 + 120 * p + 34},${445 + (Number(y) + 40 - 445) * p} ${680 + 120 * p},${445 + (Number(y) + 40 - 445) * p + 18}`} />
              </g>
            );
          })}
        </svg>
        <Chip x={1180} y={330} center start={wf(scene, 1, 'sum')} color={VIO} size={60}>sum odd?</Chip>
        <Chip x={1230} y={530} center start={wf(scene, 1, 'product')} color={GRN} size={60}>product even?</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next roll!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-patterns': Patterns,
  'sol1-guess': Guess,
  'sol1-both': Both,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three dice with the two rules. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Both at', <span key="u" style={{ color: RED }}>Once?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      {[3, 4, 6].map((v, i) => <Die key={i} x={20 + i * 215} y={90} size={190} v={v} />)}
      <div style={{ position: 'absolute', left: 20, top: 350, whiteSpace: 'nowrap', background: GRN, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 84, fontWeight: 900, transform: 'rotate(-3deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>× even?</div>
      <div style={{ position: 'absolute', left: 250, top: 450, whiteSpace: 'nowrap', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 84, fontWeight: 900, transform: 'rotate(3deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>+ odd?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
