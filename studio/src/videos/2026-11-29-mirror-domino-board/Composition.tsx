import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-11-29-mirror-domino-board';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = C.red;
const DARK = '#4a4f5c';

// ---------- word timing ----------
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, center = true, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} /> : t}
        </span>
      ))}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the board ----------
type Item = { t: 'v' | 'h'; c: number; r?: number; s?: number; e?: number; col?: string; op?: number; fl?: { s: number; d: number } };
type HL = { c0: number; c1: number; color: string; s?: number; e?: number };

/** Items for a sequence of V (standing) and P (lying pair) pieces starting at column c0. */
const lay = (seq: string, c0 = 0, s?: number, e?: number): Item[] => {
  const out: Item[] = [];
  let c = c0;
  for (const ch of seq) {
    if (ch === 'V') { out.push({ t: 'v', c, s, e }); c += 1; }
    else { out.push({ t: 'h', c, r: 0, s, e }, { t: 'h', c, r: 1, s, e }); c += 2; }
  }
  return out;
};
/** Mirror image of items on an n-column board (instant). */
const mir = (items: Item[], n: number): Item[] => items.map((it) => ({ ...it, c: it.t === 'v' ? n - 1 - it.c : n - 2 - it.c }));
/** Ghost copies of items that flip over the dashed line starting at frame `s`. */
const ghosts = (items: Item[], s: number, d = 26, e?: number): Item[] => items.map((it) => ({ ...it, s, e: e ?? it.e, op: 0.55, fl: { s, d } }));
const CROSS: Item[] = [{ t: 'h', c: 3, r: 0 }, { t: 'h', c: 3, r: 1 }];

const colX = (cx: number, n: number, cell: number, c: number) => cx - (n * cell) / 2 + c * cell;

const Board: React.FC<{
  n?: number; cell: number; cx: number; cy: number; W?: number; H?: number; dashed?: boolean; start?: number; end?: number;
  items?: Item[]; hl?: HL[]; pulse?: number; nums?: { s: number; glow?: [number, number][] }; children?: React.ReactNode;
}> = ({ n = 8, cell, cx, cy, W = 1920, H = 1080, dashed = true, start = 0, end = INF, items = [], hl = [], pulse, nums, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const bw = n * cell, bh = 2 * cell, mx = bw / 2;
  const sw = Math.max(2, cell * 0.05);
  const pu = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 36)));
  return (
    <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o }}>
      <g transform={`translate(${cx - bw / 2} ${cy - cell})`}>
        <rect x={0} y={0} width={bw} height={bh} fill="#fff" />
        {hl.map((h, i) => {
          if ((h.s ?? 0) > f || f >= (h.e ?? INF)) return null;
          const p = ease(f, h.s ?? 0, 10) * (1 - ease(f, (h.e ?? INF) - 7, 7));
          return <rect key={i} x={h.c0 * cell + sw} y={sw} width={(h.c1 - h.c0 + 1) * cell - 2 * sw} height={bh - 2 * sw} rx={cell * 0.1} fill={h.color} fillOpacity={0.16 * p} stroke={h.color} strokeOpacity={p} strokeWidth={sw * 1.4} />;
        })}
        {Array.from({ length: n - 1 }, (_, i) => <line key={i} x1={(i + 1) * cell} y1={0} x2={(i + 1) * cell} y2={bh} stroke="#cfd4da" strokeWidth={Math.max(1.5, cell * 0.025)} />)}
        <line x1={0} y1={cell} x2={bw} y2={cell} stroke="#cfd4da" strokeWidth={Math.max(1.5, cell * 0.025)} />
        {items.map((it, i) => {
          const s = it.s ?? -999;
          if (f < s || f >= (it.e ?? INF)) return null;
          const len = it.t === 'v' ? 1 : 2;
          const ins = Math.max(2, cell * 0.06);
          let x1 = it.c * cell + ins, x2 = (it.c + len) * cell - ins;
          if (it.fl) {
            const t = ease(f, it.fl.s, it.fl.d);
            const sc = Math.cos(Math.PI * t);
            x1 = mx + sc * (x1 - mx);
            x2 = mx + sc * (x2 - mx);
          }
          const y1 = it.t === 'v' ? ins : (it.r ?? 0) * cell + ins;
          const y2 = it.t === 'v' ? bh - ins : ((it.r ?? 0) + 1) * cell - ins;
          const col = it.col ?? (it.t === 'v' ? GRN : dashed && it.c === n / 2 - 1 ? AMB : VIO);
          const op = (it.op ?? 1) * (s > -900 ? ease(f, s, 8) : 1) * (1 - ease(f, (it.e ?? INF) - 6, 6));
          return <rect key={i} x={Math.min(x1, x2)} y={y1} width={Math.abs(x2 - x1)} height={y2 - y1} rx={cell * 0.14} fill={col} opacity={op} />;
        })}
        <rect x={0} y={0} width={bw} height={bh} fill="none" stroke={DARK} strokeWidth={sw * 1.6} rx={2} />
        {dashed && (
          <line x1={mx} y1={-cell * 0.3} x2={mx} y2={bh + cell * 0.3} stroke={pu > 0.05 ? AMB : DARK} strokeWidth={sw * (1.4 + 1.6 * pu)} strokeDasharray={`${cell * 0.14} ${cell * 0.1}`} strokeLinecap="round" style={{ filter: pu > 0.05 ? `drop-shadow(0 0 ${14 * pu}px ${AMB})` : undefined }} />
        )}
        {nums && Array.from({ length: n }, (_, c) => {
          const g = nums.glow?.find(([k, s]) => k === c && f >= s);
          return (
            <text key={c} x={c * cell + cell / 2} y={-cell * 0.42} textAnchor="middle" fontSize={Math.max(48, cell * 0.6)} fontWeight={900} fill={g ? AMB : C.muted} opacity={ease(f, nums.s, 10)}>
              {c + 1}
            </text>
          );
        })}
        {children}
      </g>
    </svg>
  );
};

/** Curved "flip" arrow over the dashed line, local board coordinates. */
const FlipArrow: React.FC<{ mx: number; y: number; r: number; s: number; e?: number }> = ({ mx, y, r, s, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const o = ease(f, s, 8) * (1 - ease(f, e - 7, 7));
  return (
    <g opacity={o} stroke={AMB} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${mx - r} ${y} Q ${mx} ${y - r * 1.1} ${mx + r} ${y}`} />
      <path d={`M ${mx + r - 22} ${y - 22} L ${mx + r} ${y} L ${mx + r - 26} ${y + 14}`} />
    </g>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['5', '8', '10', '13', '34'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: Math.round(size * 0.75), marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m1b?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, m1 = INF, m1b = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The {mk(m1, '2 × 8 board')} shown is covered with {mk(m1b, '1 × 2 dominoes')}, with {mk(m2, 'no gaps or overlaps')}. How many coverings {mk(m3, 'look exactly the same after flipping')} the board over the dashed line?
    </div>
  );
};

// ---------- Fibonacci staircase ----------
const COUNTS = [1, 2, 3, 5, 8, 13];
const Stair: React.FC<{ x0: number; top: number; rise: number; w: number; h: number; gap: number; starts: number[]; glow?: Record<number, number>; sums?: boolean; end?: number }> = ({
  x0, top, rise, w, h, gap, starts, glow = {}, sums = true, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      {COUNTS.map((cnt, i) => {
        if (f < starts[i]) return null;
        const g = glow[i] !== undefined && f >= glow[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (w + gap), top: top - i * rise, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: g ? 'rgba(245,165,36,0.18)' : '#fff', border: `6px solid ${g ? AMB : '#cfd4e2'}`, boxShadow: '0 6px 20px rgba(30,40,80,0.09)', textAlign: 'center', transform: `scale(${pop(f, starts[i])})`, opacity: ease(f, starts[i], 6) }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 8 }}>{i + 1} col</div>
            <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1.05, color: g ? AMB : C.ink }}>{cnt}</div>
            {sums && i >= 2 && <div style={{ fontSize: 48, fontWeight: 800, color: GRN }}>= {COUNTS[i - 1]} + {COUNTS[i - 2]}</div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const fs = wf(scene, 0, 'across');
  const items: Item[] = [...lay('PVVVVVV', 0)].map((it) => ({ ...it, fl: { s: fs, d: 24 } }));
  return (
    <>
      <Board cell={100} cx={960} cy={470} items={items} />
      <Txt x={960} y={210} start={fs + 28} end={wf(scene, 0, 'how')} size={64} color={RED}>different</Txt>
      <Txt x={1530} y={330} start={wf(scene, 0, 'how many')} size={190} color={VIO} weight={900}>?</Txt>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wf(scene, 4, 'five'), wf(scene, 4, 'eight'), wf(scene, 4, 'ten'), wf(scene, 4, 'thirteen'), wf(scene, 4, 'thirty-four')];
  const dropAt = wf(scene, 1, 'one by two');
  const dp = ease(f, dropAt, 16);
  return (
    <>
      <Board cell={70} cx={760} cy={250} pulse={wf(scene, 2, 'dashed')} />
      {f >= dropAt && (
        <>
          <div style={{ position: 'absolute', left: 1300, top: 215 - (1 - dp) * 90, width: 128, height: 58, borderRadius: 10, background: VIO, opacity: dp }} />
          <Txt x={1470} y={206} start={dropAt + 6} center={false} size={56} color={VIO} weight={900}>1 × 2</Txt>
        </>
      )}
      <QCard y={400} w={1800} sz={50} m1={wf(scene, 1, 'two by eight')} m1b={wf(scene, 1, 'one by two')} m2={wf(scene, 2, 'no gaps')} m3={wf(scene, 3, 'look exactly')} />
      <ChoiceRow x={120} y={690} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const cell = 80, cx = 960, cy = 430, n = 8;
  const s1 = wf(scene, 0, 'mirror coverings');
  const s2 = wf(scene, 1, 'between');
  const f = useCurrentFrame();
  const fourth = wf(scene, 1, 'fourth');
  const fifth = wf(scene, 1, 'fifth');
  const four = wf(scene, 1, 'four columns');
  const mxp = cx;
  const brace = (xc: number, s: number) => (
    <Txt x={xc} y={cy + cell + 30} start={s} size={56} color={GRN}>4 columns</Txt>
  );
  return (
    <>
      <Board cell={cell} cx={cx} cy={cy} n={n}
        hl={[{ c0: 0, c1: 3, color: GRN, s: s1 }, { c0: 4, c1: 7, color: VIO, s: wf(scene, 0, 'the right') }]}
        nums={{ s: s2, glow: [[3, fourth], [4, fifth]] }} />
      <Txt x={cx} y={190} start={s1} size={68} color={GRN} weight={900}>mirror covering</Txt>
      {f >= wf(scene, 0, 'reflection') - 20 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 0, 'reflection') - 20, 10) * (1 - ease(f, at(scene, 1), 8)) }}>
          <g stroke={AMB} strokeWidth={9} strokeLinecap="round" fill="none">
            <line x1={mxp - 130} y1={cy - cell - 62} x2={mxp + 130} y2={cy - cell - 62} />
            <path d={`M ${mxp - 130 + 24} ${cy - cell - 62 - 20} L ${mxp - 130} ${cy - cell - 62} L ${mxp - 130 + 24} ${cy - cell - 62 + 20}`} />
            <path d={`M ${mxp + 130 - 24} ${cy - cell - 62 - 20} L ${mxp + 130} ${cy - cell - 62} L ${mxp + 130 - 24} ${cy - cell - 62 + 20}`} />
          </g>
        </svg>
      )}
      {brace(cx - 160, four)}
      {brace(cx + 160, wf(scene, 1, 'each side'))}
    </>
  );
};

// ---------- pause ----------
const PROMPT_TEXT = 'The 2 × 8 board shown is covered with 1 × 2 dominoes, with no gaps or overlaps. How many coverings look exactly the same after flipping the board over the dashed line?';
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={560} size={48} />
    <Board cell={50} cx={500} cy={780} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
void PROMPT_TEXT;

// ---------- solution 1: does a domino cross? ----------
const Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cell = 110, cx = 960, cy = 480, n = 8;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  // standing slider: columns 0..3 (stops at the line), ghosts left behind
  const sv0 = wf(scene, 1, 'standing'), dt = 17;
  const vItems: Item[] = [];
  for (let k = 0; k < 4; k++) {
    vItems.push({ t: 'v', c: k, s: sv0 + k * dt, e: k < 3 ? sv0 + (k + 1) * dt : wf(scene, 1, 'only') });
    if (k < 3) vItems.push({ t: 'v', c: k, s: sv0 + (k + 1) * dt, e: wf(scene, 1, 'only'), op: 0.22 });
  }
  const lv0 = wf(scene, 1, 'lying'), ldt = 8;
  const hItems: Item[] = [];
  for (let k = 0; k < 4; k++) {
    if (k < 3) hItems.push({ t: 'h', c: k, r: 0, s: lv0 + k * ldt, e: lv0 + (k + 1) * ldt });
    else hItems.push({ t: 'h', c: 3, r: 0, s: lv0 + 3 * ldt });
    if (k < 3) hItems.push({ t: 'h', c: k, r: 0, s: lv0 + (k + 1) * ldt, e: lv0 + 4 * ldt + 40, op: 0.2 });
  }
  const flipS = wf(scene, 2, 'mirror');
  const swapS = wf(scene, 2, 'swap');
  const items = vItems.concat(hItems).map((it) => (it.t === 'h' && it.c === 3 ? { ...it, fl: { s: flipS, d: 24 } } : it));
  const sw = ease(f, swapS, 14);
  const lx = colX(cx, n, cell, 3) + cell / 2, rx = colX(cx, n, cell, 4) + cell / 2;
  const ly = cy - cell / 2 - 30;
  return (
    <>
      <Board cell={cell} cx={cx} cy={cy} items={items} pulse={wf(scene, 0, 'does any')}>
        <FlipArrow mx={(n * cell) / 2} y={-14} r={110} s={flipS} e={flipS + 50} />
      </Board>
      <Chip x={960} y={200} start={wf(scene, 0, 'does any')} color={VIO} size={64}>Does a domino cross?</Chip>
      <Txt x={(n * cell) / 2 + cx - (n * cell) / 2} y={cy - 100} start={wf(scene, 1, "can't")} end={wf(scene, 1, 'only')} size={150} color={RED} weight={900}>✗</Txt>
      {f >= wf(scene, 2, 'two squares') && (
        <>
          <Txt x={lx + (rx - lx) * sw} y={ly} start={wf(scene, 2, 'two squares')} size={52} color="#fff" weight={900}>L</Txt>
          <Txt x={rx - (rx - lx) * sw} y={ly + 0} start={wf(scene, 2, 'two squares')} size={52} color="#fff" weight={900}>R</Txt>
        </>
      )}
    </>
  );
};

// ---------- solution 1, case 1 ----------
const CASE1 = ['VVVV', 'PVV', 'VPV', 'VVP', 'PP'];
const Case1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = 8, cell = 60, cx = 500, cy = 440;
  const rowS = [wf(scene, 2, 'four standing'), wf(scene, 3, 'the left'), wf(scene, 3, 'in the middle'), wf(scene, 3, 'at the right'), wf(scene, 4, 'two lying')];
  const rowY = (k: number) => 240 + k * 100;
  const wins: [number, number][] = [[rowS[0], rowS[1]], [rowS[1], rowS[2]], [rowS[2], rowS[3]], [rowS[3], at(scene, 4)], [rowS[4], INF]];
  const flip1 = wf(scene, 1, 'mirror copy');
  const items: Item[] = [];
  items.push(...lay('VPV', 0, at(scene, 1), at(scene, 2)), ...ghosts(lay('VPV', 0), flip1, 26, at(scene, 2)));
  CASE1.forEach((seq, k) => {
    const [s, e] = wins[k];
    items.push(...lay(seq, 0, s, e), ...ghosts(lay(seq, 0), s + 8, 18, e));
  });
  return (
    <>
      <Chip x={cx} y={190} start={wf(scene, 0, 'nothing crosses')} color={GRN} soft size={52}>Case 1: nothing crosses</Chip>
      <Board cell={cell} cx={cx} cy={cy} n={n} items={items} hl={[{ c0: 0, c1: 3, color: GRN, s: wf(scene, 0, 'left half') }]} />
      <Txt x={cx - 120} y={cy + cell + 30} start={wf(scene, 0, 'two by four')} size={56} color={GRN}>2 × 4 block</Txt>
      {CASE1.map((seq, k) => (
        <div key={k}>
          <Board cell={40} cx={1230} cy={rowY(k)} n={4} dashed={false} start={rowS[k]} items={lay(seq)} />
          <Txt x={1030} y={rowY(k) - 30} start={rowS[k]} size={48} color={C.muted} center={false}>({'abcde'[k]})</Txt>
        </div>
      ))}
      <Txt x={1380} y={rowY(0) - 34} start={wf(scene, 2, "that's one", 1)} center={false} size={64} color={GRN} weight={900}>1</Txt>
      <Txt x={1380} y={rowY(2) - 34} start={wf(scene, 3, 'three more')} center={false} size={56} color={VIO} weight={900}>3 more</Txt>
      <EqSplit x={cx} y={610} parts={[[T`1 + 3 + 1 =`, wf(scene, 4, "that's")], [T`5`, wf(scene, 4, 'five')]]} size={70} lastColor={OK} />
      <Chip x={cx} y={715} start={wf(scene, 4, 'five coverings')} color={OK} size={56}>5 coverings</Chip>
      {f < 0 && null}
    </>
  );
};

// ---------- solution 1, case 2 ----------
const Case2: SceneComponent = ({ scene }) => {
  const n = 8, cell = 90, cx = 660, cy = 470;
  const cellsL: [number, number][] = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1]]; // [col,row] uncovered left cells
  const sevenS = wf(scene, 1, 'seven');
  const botS = wf(scene, 2, 'bottom');
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const items: Item[] = [
    { t: 'h', c: 3, r: 0, s: wf(scene, 0, 'crosses') },
    { t: 'h', c: 3, r: 1, s: botS },
    ...lay('PV', 0, wf(scene, 5, 'three'), undefined),
    ...ghosts(lay('PV', 0), wf(scene, 5, 'copies', 0, -20), 28),
  ];
  const rows: string[] = ['VVV', 'PV', 'VP'];
  const rowS = [wf(scene, 4, 'three standing'), wf(scene, 4, 'lying pair'), wf(scene, 4, 'one standing', 0, 0, 1)];
  return (
    <>
      <Chip x={cx} y={200} start={wf(scene, 0, 'a domino crosses')} color={AMB} soft size={52}>Case 2: a domino crosses</Chip>
      <Board cell={cell} cx={cx} cy={cy} n={n} items={items}
        hl={[
          { c0: 0, c1: 2, color: GRN, s: wf(scene, 3, 'two by three') },
          { c0: 5, c1: 7, color: '#9aa3b5', s: wf(scene, 3, 'two by three', 0, 12) },
        ]} />
      {cellsL.map(([c, r], k) => {
        const s = sevenS + k * 3;
        if (f < s || f >= botS + 6) return null;
        const p = pop(f, s);
        return (
          <div key={k} style={{ position: 'absolute', left: colX(cx, n, cell, c) + cell / 2 - 28, top: cy - cell + r * cell + cell / 2 - 28, width: 56, height: 56, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, opacity: 1 - ease(f, botS - 2, 8) }}>
            {k + 1}
          </div>
        );
      })}
      <Txt x={1100} y={300} start={wf(scene, 1, 'seven')} end={L4} center={false} size={64} color={VIO} weight={900}>7 left</Txt>
      <Txt x={1100} y={410} start={wf(scene, 1, 'covers')} end={L4} center={false} size={56}>each domino covers 2</Txt>
      <Chip x={1330} y={520} start={wf(scene, 2, 'odd')} end={L4} color={RED} size={56}>7 is odd ✗</Chip>
      <Txt x={cx} y={620} start={wf(scene, 3, 'two middle')} size={52} color={AMB}>2 middle columns</Txt>
      <Txt x={colX(cx, n, cell, 0) + (3 * cell) / 2} y={700} start={wf(scene, 3, 'two by three')} size={56} color={GRN}>2 × 3 block</Txt>
      {rows.map((seq, k) => (
        <div key={k}>
          <Board cell={50} cx={1500} cy={250 + k * 150} n={3} dashed={false} start={rowS[k]} items={lay(seq)} />
          <Txt x={1290} y={250 + k * 150 - 30} start={rowS[k]} size={48} color={C.muted} center={false}>({'abc'[k]})</Txt>
        </div>
      ))}
      <Chip x={1500} y={700} start={wf(scene, 5, 'three coverings')} color={OK} size={56}>3 coverings</Chip>
    </>
  );
};

// ---------- solution 1 total ----------
const GAL: { items: Item[]; amber: boolean }[] = [
  ...['VVVV', 'PVV', 'VPV', 'VVP', 'PP'].map((s) => ({ items: [...lay(s), ...mir(lay(s), 8)], amber: false })),
  ...['VVV', 'PV', 'VP'].map((s) => ({ items: [...lay(s), ...CROSS, ...mir(lay(s), 8)], amber: true })),
];
const Total: SceneComponent = ({ scene }) => {
  const eightS = wf(scene, 1, 'eight');
  const f = useCurrentFrame();
  const galS = eightS + 8;
  return (
    <>
      <Chip x={620} y={190} start={wf(scene, 0, 'five')} color={GRN} soft size={60}>Case 1: 5</Chip>
      <Txt x={960} y={192} start={wf(scene, 0, 'plus')} size={70} weight={900}>+</Txt>
      <Chip x={1300} y={190} start={wf(scene, 0, 'three')} color={AMB} soft size={60}>Case 2: 3</Chip>
      <EqSplit x={960} y={310} parts={[[T`5 + 3 =`, wf(scene, 0, 'so')], [T`8`, eightS]]} size={80} lastColor={OK} />
      <Badge x={1620} y={360} value="8" start={eightS} />
      {GAL.map((g, k) => {
        const col = k % 4, row = Math.floor(k / 4);
        const x = 960 + (col - 1.5) * 280, y = 520 + row * 110;
        const s = galS + k * 3;
        if (f < s) return null;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x - 126, top: y - 42, width: 252, height: 84, boxSizing: 'border-box', border: `5px solid ${g.amber ? AMB : GRN}`, borderRadius: 14, background: '#fff', opacity: ease(f, s, 8) }} />
            <Board cell={26} cx={x} cy={y} start={s} items={g.items} />
          </div>
        );
      })}
      <ChoiceRow x={190} y={740} size={54} greenAt={eightS} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: the staircase ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const st = [wf(scene, 3, 'one way', 0, -10), wf(scene, 3, 'two ways', 0, -14), wf(scene, 3, 'three'), wf(scene, 3, 'five'), wf(scene, 3, 'eight'), wf(scene, 3, 'thirteen')];
  void f;
  return (
    <>
      {/* L1 */}
      <Board n={4} cell={70} cx={560} cy={380} dashed={false} start={wf(scene, 0, 'count')} end={at(scene, 1)} items={lay('VPV')} />
      <Board n={3} cell={70} cx={1260} cy={380} dashed={false} start={wf(scene, 0, 'blocks')} end={at(scene, 1)} items={lay('PV')} />
      <Txt x={560} y={500} start={wf(scene, 0, 'count')} end={at(scene, 1)} size={120} color={VIO} weight={900}>?</Txt>
      <Txt x={1260} y={500} start={wf(scene, 0, 'blocks')} end={at(scene, 1)} size={120} color={VIO} weight={900}>?</Txt>
      {/* L2: first column, two branches */}
      <Board n={4} cell={60} cx={330} cy={380} dashed={false} start={at(scene, 1)} end={L4} hl={[{ c0: 0, c1: 0, color: AMB, s: wf(scene, 1, 'first') }]} items={lay('VPV')} />
      <Board n={1} cell={50} cx={760} cy={300} dashed={false} start={wf(scene, 1, 'one domino')} end={L4} items={lay('V')} />
      <Txt x={830} y={262} start={wf(scene, 1, 'one domino')} end={L4} center={false} size={48}><span style={{ color: GRN }}>1 standing</span> → the rest is 1 column shorter</Txt>
      <Board n={2} cell={50} cx={760} cy={470} dashed={false} start={wf(scene, 1, 'two lying')} end={L4} items={lay('P')} />
      <Txt x={830} y={432} start={wf(scene, 1, 'two lying')} end={L4} center={false} size={48}><span style={{ color: VIO }}>2 lying</span> → the rest is 2 columns shorter</Txt>
      {/* L3 */}
      <EqSplit x={960} y={620} end={L4} parts={[[T`\text{count}(\text{cols}) = \text{count}(\text{cols}-1) + \text{count}(\text{cols}-2)`, wf(scene, 2, 'sum')]]} size={60} />
      <Txt x={960} y={730} start={wf(scene, 2, 'two counts')} end={L4} size={52} color={GRN}>count = the 2 counts before it, added</Txt>
      {/* L4: staircase */}
      <Stair x0={90} top={400} rise={45} w={270} h={270} gap={24} starts={st} end={L6}
        glow={{ 3: wf(scene, 4, 'four columns'), 2: wf(scene, 4, 'three columns') }} />
      <Chip x={960} y={700} start={wf(scene, 3, 'fibonacci')} end={L5} color={VIO} size={60}>Fibonacci!</Chip>
      {/* L5 */}
      <EqSplit x={960} y={715} parts={[[T`5 + 3 =`, wf(scene, 4, 'five plus three')], [T`8`, wf(scene, 4, 'eight')]]} end={L6} size={70} lastColor={OK} />
      {/* L6 */}
      <Board cell={70} cx={960} cy={360} start={wf(scene, 5, 'bonus')} end={L7} />
      <Chip x={960} y={560} start={wf(scene, 5, 'thirty-four')} end={L7} color={VIO} size={64}>34 coverings</Chip>
      <Txt x={960} y={680} start={wf(scene, 5, 'only eight')} end={L7} size={64} color={OK} weight={900}>8 are mirrors</Txt>
      {/* L7 */}
      <Chip x={960} y={330} start={at(scene, 6)} color={VIO} size={72}>When to use it</Chip>
      <Txt x={960} y={470} start={wf(scene, 6, 'blocks')} size={72} color={GRN} weight={900}>long blocks, messy lists</Txt>
    </>
  );
};

// ---------- traps ----------
const TRAP_LINES: [number, number][] = [[0, 0], [1, 1], [2, 3], [4, 5]];
const CW = 430, CGAP = 24, CX0 = 64, CY = 165, CH = 665;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ck = (k: number) => CX0 + k * (CW + CGAP) + CW / 2;
  const wrap = (k: number, children: React.ReactNode) => {
    const [a, b] = TRAP_LINES[k];
    const s = at(scene, a), e = at(scene, b + 1);
    const o = ease(f, s, 10) * (f >= s && f < e ? 1 : 0.45);
    return (
      <div key={k} style={{ position: 'absolute', inset: 0, opacity: o }}>
        <div style={{ position: 'absolute', left: ck(k) - CW / 2, top: CY, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        <div style={{ position: 'absolute', left: ck(k) - CW / 2, top: CY + 14, width: CW, textAlign: 'center', fontSize: 110, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{CHOICES[[0, 4, 2, 3][k]]}</div>
        {children}
      </div>
    );
  };
  const c0 = ck(0), c1 = ck(1), c2 = ck(2), c3 = ck(3);
  const j = CHOICES; void j;
  return (
    <>
      {wrap(0, (
        <>
          <Chip x={c0} y={375} start={at(scene, 0)} color={GRN} soft size={52}>Case 1</Chip>
          <Txt x={c0} y={490} start={wf(scene, 0, 'case two')} size={52} color={C.muted}>Case 2</Txt>
          <Strike x={c0 - 85} y={497} w={170} start={wf(scene, 0, 'case two', 0, 10)} />
          <Txt x={c0} y={570} start={wf(scene, 0, 'crossing')} size={56} color={RED}>forgotten</Txt>
        </>
      ))}
      {wrap(1, (
        <>
          <Board n={8} cell={36} cx={c1} cy={410} dashed={false} start={at(scene, 1)} />
          <Chip x={c1} y={500} start={wf(scene, 1, 'every')} color={VIO} soft size={52}>34 coverings</Chip>
          <Txt x={c1} y={600} start={wf(scene, 1, 'mirror')} size={48} color={RED} w={380}>mirror rule ignored</Txt>
        </>
      ))}
      {wrap(2, (
        <>
          <Board n={8} cell={40} cx={c2} cy={390} start={at(scene, 2)}
            hl={[{ c0: 0, c1: 3, color: GRN, s: wf(scene, 2, 'left') }, { c0: 4, c1: 7, color: VIO, s: wf(scene, 2, 'right') }]}
            items={[...lay('VPV', 0, at(scene, 3), undefined), ...ghosts(lay('VPV', 0), wf(scene, 3, 'copy'), 24)]} />
          <Txt x={c2 - 80} y={452} start={wf(scene, 2, 'five', 0, 0, 0)} size={72} color={GRN} weight={900}>5</Txt>
          <Txt x={c2 + 80} y={452} start={wf(scene, 2, 'five', 0, 0, 1)} size={72} color={VIO} weight={900}>5</Txt>
          <Strike x={c2 + 45} y={492} w={70} start={wf(scene, 3, 'no new')} />
          <EqSplit x={c2} y={560} parts={[[T`5`, wf(scene, 2, 'five', 0, 0, 0)], [T`\;+\;5`, wf(scene, 2, 'five', 0, 0, 1)], [T`= 10`, wf(scene, 2, 'again')]]} size={64} />
          <Strike x={c2 - 150} y={595} w={300} start={wf(scene, 3, 'choices')} />
        </>
      ))}
      {wrap(3, (
        <>
          <Board n={8} cell={40} cx={c3} cy={380} start={at(scene, 4)}
            items={[{ t: 'h', c: 3, r: 0, s: wf(scene, 5, 'crossing') }, { t: 'h', c: 3, r: 1, s: wf(scene, 5, 'crossing', 0, 6) }]}
            hl={[
              { c0: 0, c1: 4, color: RED, s: wf(scene, 4, 'five columns'), e: wf(scene, 5, 'only') },
              { c0: 3, c1: 4, color: AMB, s: wf(scene, 5, 'uses') },
              { c0: 0, c1: 2, color: GRN, s: wf(scene, 5, 'only three') },
            ]} />
          <Txt x={c3} y={440} start={wf(scene, 4, 'five columns')} end={wf(scene, 5, 'only')} size={52} color={RED}>2 × 5 block</Txt>
          <Chip x={c3} y={500} start={wf(scene, 4, 'eight ways')} end={wf(scene, 5, 'only')} color={RED} soft size={56}>8 ways</Chip>
          <Chip x={c3} y={500} start={wf(scene, 5, 'three ways')} color={GRN} soft size={56}>3 ways</Chip>
          <EqSplit x={c3} y={615} parts={[[T`5`, wf(scene, 4, 'five plus')], [T`\;+\;8`, wf(scene, 4, 'plus eight', 1)], [T`= 13`, wf(scene, 4, 'is thirteen', 1)]]} size={64} />
          <Strike x={c3 - 150} y={650} w={300} start={wf(scene, 5, 'three ways', 0, 10)} />
        </>
      ))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board n={12} cell={70} cx={960} cy={450} />
    <Chip x={960} y={220} start={wf(scene, 0, 'two by twelve')} color={VIO} size={80}>2 × 12</Chip>
    <Txt x={960} y={650} start={at(scene, 1)} size={68}>Same after the flip? How many?</Txt>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 160, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>
      A 2 × 12 board is covered with 1 × 2 dominoes, with no gaps or overlaps. How many coverings look exactly the same after flipping the board over the dashed line?
    </div>
    <Board n={12} cell={52} cx={680} cy={640} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const n = 12, cell = 50, cx = 960, cy = 290;
  const st = [wf(scene, 1, 'one', 0, -4), wf(scene, 1, 'two', 0, -4), wf(scene, 1, 'three', 0, -4), wf(scene, 1, 'five', 0, -4), wf(scene, 1, 'eight', 0, -4), wf(scene, 1, 'thirteen', 0, -4)];
  const gl13 = wf(scene, 1, 'thirteen', 0, 0, 1);
  const gl8 = wf(scene, 2, 'eight');
  return (
    <>
      <Chip x={960} y={140} start={wf(scene, 0, 'case one')} end={L3} color={GRN} soft size={56}>Case 1</Chip>
      <Chip x={960} y={140} start={at(scene, 2)} end={L4} color={AMB} soft size={56}>Case 2</Chip>
      <Board n={n} cell={cell} cx={cx} cy={cy} end={INF}
        items={[{ t: 'h', c: 5, r: 0, s: wf(scene, 2, 'crossing') }, { t: 'h', c: 5, r: 1, s: wf(scene, 2, 'crossing', 0, 8) }]}
        hl={[
          { c0: 0, c1: 5, color: GRN, s: wf(scene, 0, 'case one'), e: L3 },
          { c0: 0, c1: 4, color: GRN, s: wf(scene, 2, 'two by five'), e: L4 },
        ]} />
      <Txt x={cx - 150} y={390} start={wf(scene, 0, 'six columns')} end={L2} size={52} color={GRN}>6 columns</Txt>
      <Txt x={cx + 150} y={390} start={wf(scene, 0, 'each side')} end={L2} size={52} color={VIO}>6 columns</Txt>
      <Txt x={cx - 150} y={470} start={wf(scene, 0, 'two by six')} end={L2} size={56} color={GRN}>2 × 6 block</Txt>
      <Stair x0={90} top={480} rise={0} w={270} h={220} gap={24} starts={st} sums={false} end={L4}
        glow={{ 5: gl13, 4: gl8 }} />
      <Chip x={960} y={740} start={wf(scene, 1, 'ways')} end={L3} color={OK} size={56}>13 ways</Chip>
      <Chip x={960} y={740} start={wf(scene, 2, 'ways')} end={L4} color={OK} size={56}>8 ways</Chip>
      <Txt x={cx - 150} y={390} start={wf(scene, 2, 'two by five')} end={L4} size={56} color={GRN}>2 × 5 block</Txt>
      <EqSplit x={960} y={520} end={L5} parts={[[T`13 +`, wf(scene, 3, 'thirteen')], [T`8`, wf(scene, 3, 'eight')], [T`= ?`, wf(scene, 3, 'so')]]} size={96} />
      <EqSplit x={780} y={520} parts={[[T`13 + 8 =`, L5], [T`21`, wf(scene, 4, 'twenty-one')]]} size={96} lastColor={OK} />
      <Confetti x={1450} y={560} start={lineEnd(scene, 4)} seed={21} />
      <Badge x={1450} y={560} value="21" start={wf(scene, 4, 'twenty-one')} />
      <Chip x={1450} y={730} start={wf(scene, 4, 'twenty-one', 0, 6)} color={OK} size={52}>mirror coverings</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Txt x={960} y={200} start={wf(scene, 0, 'split')} end={L2} size={60} weight={900} w={1750}>Split the cases: does a domino cross the middle line?</Txt>
      <Board cell={90} cx={960} cy={560} end={L2} items={[{ t: 'h', c: 3, r: 0, s: wf(scene, 0, 'crosses') }, { t: 'h', c: 3, r: 1, s: wf(scene, 0, 'crosses', 0, 8) }]} />
      <Txt x={960} y={200} start={wf(scene, 1, 'count')} end={L3 + 400} size={64} weight={900} color={GRN} w={1750}>Count one side only: the other side is its mirror copy</Txt>
      <Board cell={90} cx={960} cy={560} start={at(scene, 1)} end={L3 + 400}
        items={[...lay('VPV', 0, at(scene, 1)), ...ghosts(lay('VPV', 0), wf(scene, 1, 'mirror copy', 0, -20), 28)]} />
      <SignOff start={at(scene, 2, 0.1)} text="Build a mirror board of your own!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cross': Cross,
  'sol1-case1': Case1,
  'sol1-case2': Case2,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the board, left half covered, right half a mid-flip ghost. No answer.
export const Thumb: React.FC = () => {
  const left = lay('VPV', 0);
  const ghost = ghosts(left, -45, 60); // frame 0 = 75 % through the flip
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Mirror', <span key="u" style={{ color: RED }}>Image?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <Board start={-100} cell={78} cx={330} cy={300} W={660} H={560} items={[...left, ...ghost]}>
          <FlipArrow mx={312} y={-48} r={105} s={-10} />
        </Board>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
