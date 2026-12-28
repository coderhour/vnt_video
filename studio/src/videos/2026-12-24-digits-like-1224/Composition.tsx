import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-digits-like-1224';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // dots
const VIO = C.violet; // padding zeros, dividers
const OK = C.green; // good steps, answers
const RED = C.red; // traps, bad steps
const MUTED = C.muted;
const DIGITS_FONT = 'Nunito, sans-serif';

const CHOICES = ['126', '210', '495', '715', '1001'];

const INF = 1e9;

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

// ---------- small helpers ----------
const WinD: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Pill chip. `cx` centres it on that x. */
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 800, top: y, width: 1600, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)` }}>
      {children}
    </div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number; center?: boolean; still?: boolean }> = ({ x, y, tex, start, size = 64, color, end, center, still }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  const inner = (
    <div style={{ whiteSpace: 'nowrap', opacity: p, transform: still ? undefined : `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  return center ? <div style={{ position: 'absolute', left: x - 900, top: y, width: 1800, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

/** A row of Tex pieces that appear one by one, evenly spaced. */
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 66, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const XMark: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 30 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg width={s * 2 + 20} height={s * 2 + 20} style={{ position: 'absolute', left: x - s - 10, top: y - s - 10, transform: `scale(${p})` }}>
      <g transform={`translate(${s + 10} ${s + 10})`} stroke={RED} strokeWidth={s * 0.3} strokeLinecap="round">
        <line x1={-s} y1={-s} x2={s} y2={s} />
        <line x1={s} y1={-s} x2={-s} y2={s} />
      </g>
    </svg>
  );
};

const TickMark: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 30 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg width={s * 2 + 20} height={s * 2 + 20} style={{ position: 'absolute', left: x - s - 10, top: y - s - 10, transform: `scale(${p})` }}>
      <g transform={`translate(${s + 10} ${s + 10})`}>
        <circle r={s} fill={OK} />
        <path d={`M ${-s * 0.5} ${s * 0.05} L ${-s * 0.1} ${s * 0.45} L ${s * 0.55} ${-s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

/** Answer badge with its own font size (4-digit answers need less). Chime plays at `chime`, after the spoken number. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; chime: number; size?: number }> = ({ x, y, value, start, chime, size = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

// ---------- digit tiles ----------
type TK = 'd' | 'pad' | 'blank' | 'bad' | 'dim';
type StepK = '=' | 'u' | 'd' | null;

const StepIcon: React.FC<{ k: '=' | 'u' | 'd'; size: number }> = ({ k, size }) => (
  <svg width={size} height={size} viewBox="0 0 44 44">
    {k === '=' && (
      <g fill={OK}>
        <rect x={5} y={12} width={34} height={8} rx={4} />
        <rect x={5} y={25} width={34} height={8} rx={4} />
      </g>
    )}
    {k === 'u' && (
      <g stroke={OK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={8} y1={36} x2={34} y2={10} />
        <polyline points="16,9 35,9 35,28" />
      </g>
    )}
    {k === 'd' && (
      <g stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={8} y1={8} x2={34} y2={34} />
        <polyline points="16,35 35,35 35,16" />
      </g>
    )}
  </svg>
);

/** A number as a row of digit tiles. Step markers sit in the gaps. Absolute at (x, y), or in flow when x is undefined. */
const TileRow: React.FC<{ x?: number; y?: number; digits: string[]; kinds?: TK[]; steps?: StepK[]; size?: number; start?: number; stepStart?: number; stepAt?: number[]; end?: number; o?: number; pad?: number; dy?: number }> = ({ x, y, digits, kinds, steps, size = 84, start = 0, stepStart, stepAt, end, o = 1, pad, dy = 0 }) => {
  const f = useCurrentFrame();
  const gap = pad ?? Math.round(size * 0.58);
  const p = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * o;
  const h = Math.round(size * 1.12);
  return (
    <div style={{ position: x === undefined ? 'relative' : 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', opacity: p, transform: `translateY(${(1 - ease(f, start, 12)) * 20 + dy}px)` }}>
      {digits.map((d, i) => {
        const k = kinds?.[i] ?? 'd';
        const isPad = k === 'pad';
        const isBlank = d === '_' || k === 'blank';
        const bad = k === 'bad';
        const dim = k === 'dim';
        const st = steps?.[i];
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                width: size,
                height: h,
                boxSizing: 'border-box',
                borderRadius: size * 0.2,
                background: isBlank ? 'transparent' : isPad ? 'rgba(123, 97, 255, 0.14)' : C.card,
                border: `5px ${isBlank ? 'dashed' : 'solid'} ${isBlank ? MUTED : isPad ? VIO : bad ? RED : dim ? C.line : '#c9cfdd'}`,
                color: isPad ? VIO : bad ? RED : dim ? MUTED : C.ink,
                fontFamily: DIGITS_FONT,
                fontWeight: 900,
                fontSize: size * 0.7,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isBlank ? 'none' : '0 4px 14px rgba(30,40,80,0.07)',
              }}
            >
              {isBlank ? '' : d}
            </div>
            {i < digits.length - 1 && (
              <div style={{ width: gap, display: 'flex', justifyContent: 'center', opacity: st && (stepAt || stepStart !== undefined) ? ease(f, stepAt ? stepAt[i] : stepStart! + i * 5, 8) : 0 }}>
                {st && <StepIcon k={st} size={Math.min(gap, Math.max(44, size * 0.4))} />}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const rowW = (n: number, size: number, pad?: number) => n * size + (n - 1) * (pad ?? Math.round(size * 0.58));

// ---------- question card + choices ----------
const ColMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number]; o?: number }> = ({ x, y, w, size = 50, start = 0, m = [INF], o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      The digits of 1224 never go down from left to right. How many four-digit numbers have digits that <ColMark on={m[0]}>never go down</ColMark> from left to right?
    </div>
  );
};

/** The five choices, from x, or centred when x is undefined. */
const ChoiceRow: React.FC<{ x?: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; o?: number }> = ({ x, y, start, pulse, size = 56, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x ?? 0, width: x === undefined ? 1920 : undefined, justifyContent: 'center', top: y, display: 'flex', gap: 22, opacity: o }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: MUTED, fontSize: 48, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QX = 80;
const QY = 150;
const QW = 1760;
const CY = 372;
const QS = 48;

// ---------- the table ----------
const COL0 = 300;
const CW = 125;
const HDR_Y = 150;
const ROW0 = 248;
const RH = 90;
const CH = 80;
const TOTX = 1450;
const TOTW = 270;
const VALS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1],
  [9, 8, 7, 6, 5, 4, 3, 2, 1],
  [45, 36, 28, 21, 15, 10, 6, 3, 1],
  [165, 120, 84, 56, 35, 20, 10, 4, 1],
];
const TOT: (number | null)[] = [9, 45, null, 495]; // the 3-digit total is never spoken, so its cell stays empty
const ROWLAB = ['1 digit', '2 digits', '3 digits', '4 digits'];
const cellX = (c: number) => COL0 + (c - 1) * CW; // c = 1..9
const rowY = (r: number) => ROW0 + (r - 1) * RH; // r = 1..4

type Hl = { r: number; c0: number; c1: number; color: string; from: number; to?: number; pulse?: boolean };
const Table: React.FC<{ gridT: number; cellT: (r: number, c: number) => number; totT: (r: number) => number; hl?: Hl[]; rowHl?: { r: number; from: number; to?: number }; totGlow?: number; showTot?: boolean }> = ({ gridT, cellT, totT, hl = [], rowHl, totGlow, showTot = true }) => {
  const f = useCurrentFrame();
  const g = ease(f, gridT, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: g }}>
      <div style={{ position: 'absolute', left: 40, top: HDR_Y + 8, width: 240, fontSize: 48, fontWeight: 800, color: MUTED, textAlign: 'right' }}>first digit</div>
      {range(9).map((i) => (
        <div key={i} style={{ position: 'absolute', left: cellX(i + 1), top: HDR_Y, width: CW - 8, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: VIO }}>
          {i + 1}
        </div>
      ))}
      {showTot && (
        <div style={{ position: 'absolute', left: TOTX, top: HDR_Y, width: TOTW, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: GRN }}>
          total
        </div>
      )}
      {range(4).map((ri) => {
        const r = ri + 1;
        const rl = rowHl && rowHl.r === r ? ease(f, rowHl.from, 10) * (rowHl.to !== undefined ? fadeTo(f, rowHl.to, 0, 10) : 1) : 0;
        return (
          <div key={r}>
            <div style={{ position: 'absolute', left: 40, top: rowY(r), width: 240, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 48, fontWeight: 900, color: rl > 0.05 ? GRN : C.ink }}>
              {ROWLAB[ri]}
            </div>
            {rl > 0.01 && <div style={{ position: 'absolute', left: 30, top: rowY(r) - 6, width: showTot ? TOTX + TOTW - 30 : 1300, height: CH + 12, borderRadius: 22, border: `7px solid ${GRN}`, opacity: rl }} />}
            {range(9).map((ci) => {
              const c = ci + 1;
              const t = cellT(r, c);
              const p = pop(f, t);
              const show = t < 99999 && p > 0;
              return (
                <div key={c} style={{ position: 'absolute', left: cellX(c), top: rowY(r), width: CW - 8, height: CH, boxSizing: 'border-box', borderRadius: 16, border: `3px solid ${C.line}`, background: show ? '#fff' : 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>
                  {show && <span style={{ transform: `scale(${Math.min(1.1, p)})` }}>{VALS[ri][ci]}</span>}
                </div>
              );
            })}
            {showTot && (
              <div style={{ position: 'absolute', left: TOTX, top: rowY(r), width: TOTW, height: CH, boxSizing: 'border-box', borderRadius: 16, border: `3px solid ${C.line}`, background: 'rgba(12,194,129,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: GRN, boxShadow: r === 4 && totGlow !== undefined ? `0 0 ${34 * ease(f, totGlow, 14)}px ${GRN}` : 'none', outline: r === 4 && totGlow !== undefined && ease(f, totGlow, 14) > 0.1 ? `6px solid ${GRN}` : 'none' }}>
                {pop(f, totT(r)) > 0 && totT(r) < 99999 && <span style={{ transform: `scale(${Math.min(1.1, pop(f, totT(r)))})` }}>{TOT[ri]}</span>}
              </div>
            )}
          </div>
        );
      })}
      {hl.map((h, i) => {
        const p = ease(f, h.from, 10) * (h.to !== undefined ? fadeTo(f, h.to, 0, 10) : 1);
        if (p < 0.01) return null;
        const pl = h.pulse ? 0.5 + 0.5 * Math.sin((f - h.from) / 5) : 1;
        return <div key={i} style={{ position: 'absolute', left: cellX(h.c0) - 4, top: rowY(h.r) - 5, width: (h.c1 - h.c0 + 1) * CW, height: CH + 10, boxSizing: 'border-box', borderRadius: 18, border: `8px solid ${h.color}`, opacity: p * (0.55 + 0.45 * pl), background: `${h.color}1f` }} />;
      })}
    </div>
  );
};

const NEVER = 999999;
const AMB = '#e08a00'; // third and fourth friendly groups
const BLU = '#2f7ff0';

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <TileRow x={960 - rowW(4, 180) / 2} y={230} digits={['_', '_', '_', '_']} steps={['u', '=', 'u']} size={180} start={-30} stepStart={wf(scene, 0, 'digits')} />
    <Chip x={960} y={510} start={wf(scene, 0, 'no steps')} color={RED} size={68} pad={46} cx>
      <StepIcon k="d" size={64} />
      <span>no steps down</span>
    </Chip>
    <Chip x={960} y={680} start={wf(scene, 0, 'how many')} color={GRN} size={68} pad={46} cx>
      How many numbers?
    </Chip>
  </>
);

const X1224 = 960 - rowW(4, 120) / 2;

const Question: SceneComponent = ({ scene }) => {
  const here = wf(scene, 2, 'here are');
  const num = wf(scene, 1, 'one two two four');
  return (
    <>
      <QCard x={QX} y={QY} w={QW} size={QS} start={-30} m={[wf(scene, 2, 'digits like')]} />
      <ChoiceRow y={CY + 20} start={(i) => 4 + i * 3} pulse={(i) => here + i * 4} />
      <TileRow x={X1224} y={600} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={120} start={num} stepStart={wf(scene, 1, 'never')} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const same = wf(scene, 0, 'same');
  const bigger = wf(scene, 0, 'bigger');
  const n = wf(scene, 1, 'one three two four');
  return (
    <>
      <QCard x={QX} y={QY} w={QW} size={QS} start={-30} m={[-30]} />
      <ChoiceRow y={CY + 20} start={() => -30} />
      <Chip x={960} y={505} start={same} color={GRN} size={60} cx>
        each digit: same or bigger
      </Chip>
      <TileRow x={140} y={630} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={120} start={-30} stepAt={[bigger, same, bigger]} />
      <TickMark x={140 + rowW(4, 120) / 2} y={812} start={bigger + 10} s={32} />
      <TileRow x={1090} y={630} digits={['1', '3', '2', '4']} kinds={['d', 'd', 'bad', 'd']} steps={['u', 'd', 'u']} size={120} start={n} stepAt={[n + 8, wf(scene, 1, 'smaller'), n + 8]} />
      <XMark x={1090 + rowW(4, 120) / 2} y={812} start={wf(scene, 1, 'out')} s={32} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1100} size={52} start={-30} m={[-30]} />
    <ChoiceRow x={100} y={555} start={() => 4} size={50} />
    <TileRow x={650 - rowW(4, 110) / 2} y={690} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={110} start={-30} stepStart={-30} />
    <Countdown scene={scene} seconds={5} x={1560} y={450} tick={TICK} />
  </>
);

const Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = pop(f, wf(scene, 0, 'first'));
  const t0 = wf(scene, 1, 'first digit');
  const t1 = wf(scene, 1, 'no digit after');
  return (
    <>
      <WinD from={wf(scene, 0, 'first')} to={at(scene, 1)}>
        <div style={{ position: 'absolute', left: 760, top: 300, width: 400, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, transform: `scale(${Math.min(1.05, q)})` }}>
          <div style={{ width: 170, height: 190, boxSizing: 'border-box', borderRadius: 34, border: '5px solid #c9cfdd', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900 }}>0</div>
          <div style={{ fontSize: 200, fontWeight: 900, color: GRN }}>?</div>
        </div>
      </WinD>
      <WinD from={at(scene, 1)}>
        <TileRow x={300} y={210} digits={['0', '_', '_', '_']} kinds={['bad', 'blank', 'blank', 'blank']} size={110} start={t0} />
        <XMark x={1000} y={270} start={wf(scene, 1, "can't be zero", 2)} s={30} />
        <TextRow x={1080} y={235} start={wf(scene, 1, "can't be zero")} size={56} color={RED}>
          can’t start with 0
        </TextRow>
        <TileRow x={300} y={440} digits={['3', '0']} kinds={['d', 'bad']} steps={['d']} size={110} start={t1} stepStart={wf(scene, 1, 'smaller')} />
        <XMark x={1000} y={500} start={wf(scene, 1, 'smaller', 0, 8)} s={30} />
        <TextRow x={1080} y={465} start={wf(scene, 1, 'smaller')} size={56} color={RED}>
          no smaller digit after
        </TextRow>
        <Chip x={960} y={680} start={wf(scene, 1, 'no zeros')} color={GRN} size={60} pad={36} cx>
          no 0s: digits 1–9 only
        </Chip>
      </WinD>
    </>
  );
};

const TableShort: SceneComponent = ({ scene }) => {
  const a = wf(scene, 1, 'all nine');
  const [c2, c3, c4, down, one] = sq(scene, 3, 'eight seven six down one');
  const col = [0, 0, c2, c3, c4, down, down + 3, down + 6, down + 9, one + 6];
  const cellT = (r: number, c: number) => (r === 1 ? a + (c - 1) * 5 : r === 2 ? (c === 1 ? wf(scene, 2, 'nine ways') : col[c]) : NEVER);
  const totT = (r: number) => (r === 1 ? wf(scene, 1, 'nine numbers') : r === 2 ? wf(scene, 3, 'forty') : NEVER);
  return (
    <>
      <Table gridT={wf(scene, 0, 'table')} cellT={cellT} totT={totT} hl={[{ r: 1, c0: 1, c1: 9, color: GRN, from: a, to: at(scene, 2) }, { r: 2, c0: 1, c1: 1, color: GRN, from: wf(scene, 2, 'starting'), to: at(scene, 3) }]} />
      <WinD from={wf(scene, 2, 'second digit')} to={at(scene, 3)}>
        <TextRow x={960} y={660} start={wf(scene, 2, 'second digit')} size={60} color={VIO} w={1600} align="center">
          11 · 12 · 13 · 14 · 15 · 16 · 17 · 18 · 19
        </TextRow>
      </WinD>
      <WinD from={wf(scene, 3, 'two')} to={wf(scene, 3, 'nine plus')}>
        <TextRow x={960} y={660} start={wf(scene, 3, 'two')} size={60} color={VIO} w={1600} align="center">
          22 · 23 · 24 · 25 · 26 · 27 · 28 · 29
        </TextRow>
      </WinD>
      <Eq x={560} y={660} size={72} parts={[{ tex: '9 + 8 + \\cdots + 1', start: wf(scene, 3, 'nine plus') }, { tex: '= 45', start: wf(scene, 3, 'forty'), color: OK }]} />
    </>
  );
};

const WORK3 = ['1', '1 + 2 = 3', '3 + 3 = 6', '6 + 4 = 10', '10 + 5 = 15', '15 + 6 = 21', '21 + 7 = 28', '28 + 8 = 36', '36 + 9 = 45'];
const WORK4 = ['1', '1 + 3 = 4', '4 + 6 = 10', '10 + 10 = 20', '20 + 15 = 35', '35 + 21 = 56', '56 + 28 = 84', '84 + 36 = 120', '120 + 45 = 165'];

/** Working strip: shows the latest started working text. */
const Working: React.FC<{ times: number[]; items: string[]; y: number; end?: number }> = ({ times, items, y, end }) => {
  const f = useCurrentFrame();
  let k = -1;
  times.forEach((t, i) => {
    if (f >= t) k = i;
  });
  if (k < 0 || (end !== undefined && f >= end)) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, display: 'flex', justifyContent: 'center' }}>
      <div key={k} style={{ ...fadeUp(f, times[k], 6), background: C.card, border: `5px solid ${GRN}`, borderRadius: 999, padding: '4px 44px', fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{items[k]}</div>
    </div>
  );
};

const TableTrick: SceneComponent = ({ scene }) => {
  const fill = sq(scene, 3, 'one three six ten fifteen twenty twenty thirty forty', 'from the right'); // col 9 first
  const six = wf(scene, 1, 'six');
  const stepT = (c: number) => fill[9 - c];
  const cellT = (r: number, c: number) => (r <= 2 ? -999 : r === 4 ? NEVER : c === 7 ? six : stepT(c));
  const totT = (r: number) => (r <= 2 ? -999 : NEVER);
  const hl: Hl[] = [
    { r: 3, c0: 7, c1: 7, color: GRN, from: wf(scene, 0, 'take'), to: at(scene, 3), pulse: true },
    { r: 2, c0: 7, c1: 9, color: VIO, from: wf(scene, 1, 'two-digit'), to: at(scene, 3) },
    ...range(9).map((i): Hl => ({ r: 3, c0: i + 1, c1: i + 1, color: GRN, from: stepT(i + 1) - 2, to: stepT(i + 1) + 18 })),
    ...range(9).map((i): Hl => ({ r: 2, c0: i + 1, c1: i + 1, color: VIO, from: stepT(i + 1) - 2, to: stepT(i + 1) + 18 })),
  ];
  const ex = ['77', '78', '79', '88', '89', '99'];
  const [t3, t2, t1] = sq(scene, 1, 'three two one', 'row says');
  return (
    <>
      <Table gridT={-30} cellT={cellT} totT={totT} hl={hl} />
      <WinD from={wf(scene, 0, 'take')} to={at(scene, 1)}>
        <TileRow x={960 - rowW(3, 100) / 2} y={640} digits={['7', '_', '_']} kinds={['d', 'blank', 'blank']} size={100} start={wf(scene, 0, 'take')} />
      </WinD>
      <WinD from={wf(scene, 1, 'pair')} to={at(scene, 2)}>
        {ex.map((e, i) => (
          <TileRow key={e} x={110 + i * 290} y={618} digits={['7', ...e.split('')]} kinds={['pad', 'd', 'd']} size={76} pad={8} start={wf(scene, 1, 'pair', 0, i * 5)} />
        ))}
      </WinD>
      <Eq x={720} y={735} size={72} end={at(scene, 3)} parts={[{ tex: '3', start: t3 }, { tex: '+ \\ 2', start: t2 }, { tex: '+ \\ 1', start: t1 }, { tex: '= 6', start: six, color: VIO }]} />
      <WinD from={at(scene, 2)} to={at(scene, 3)}>
        <TextRow x={960} y={640} start={wf(scene, 2, 'each entry')} size={56} w={1700} align="center">
          cell = add the row above, from this column to the right
        </TextRow>
      </WinD>
      <Working times={fill} items={WORK3} y={660} />
    </>
  );
};

const TableFour: SceneComponent = ({ scene }) => {
  const fill = sq(scene, 1, 'one four ten twenty thirty fifty eighty one one'); // col 9 first
  const stepT = (c: number) => fill[9 - c];
  const g1 = wf(scene, 2, 'one hundred');
  const g2 = wf(scene, 3, 'one hundred');
  const g3 = wf(scene, 3, 'eighty');
  const g4 = wf(scene, 4, 'ten');
  const ans = wf(scene, 5, 'four hundred');
  const pair = (c: number, color: string, from: number): Hl => ({ r: 4, c0: c, c1: c, color, from, to: ans });
  const hl: Hl[] = [
    { r: 3, c0: 1, c1: 9, color: VIO, from: wf(scene, 0, 'three-digit'), to: at(scene, 1) },
    ...range(9).map((i): Hl => ({ r: 4, c0: i + 1, c1: i + 1, color: GRN, from: stepT(i + 1) - 2, to: stepT(i + 1) + 18 })),
    ...range(9).map((i): Hl => ({ r: 3, c0: i + 1, c1: i + 1, color: VIO, from: stepT(i + 1) - 2, to: stepT(i + 1) + 18 })),
    pair(1, GRN, g1),
    pair(5, GRN, wf(scene, 2, 'thirty')),
    pair(2, VIO, g2),
    pair(6, VIO, wf(scene, 3, 'and twenty', 1)),
    pair(3, AMB, g3),
    pair(4, AMB, wf(scene, 3, 'fifty')),
    { r: 4, c0: 7, c1: 9, color: BLU, from: g4, to: ans },
  ];
  return (
    <>
      <Table gridT={-30} cellT={(r, c) => (r <= 3 ? -999 : stepT(c))} totT={(r) => (r <= 2 ? -999 : r === 3 ? NEVER : ans)} hl={hl} rowHl={{ r: 4, from: wf(scene, 0, 'four digits'), to: wf(scene, 0, 'three-digit') }} totGlow={ans} />
      <TextRow x={960} y={660} start={wf(scene, 0, 'running')} end={at(scene, 1)} size={56} w={1700} align="center">
        running totals of the 3-digit row
      </TextRow>
      <Working times={fill} items={WORK4} y={660} end={g1} />
      <Eq x={60} y={618} size={56} parts={[{ tex: '165+35', start: g1, color: GRN }, { tex: '= 200', start: wf(scene, 2, 'two hundred') }]} />
      <Eq x={560} y={618} size={56} parts={[{ tex: '120+20', start: g2, color: VIO }, { tex: '= 140', start: wf(scene, 3, 'one hundred forty') }]} />
      <Eq x={1060} y={618} size={56} parts={[{ tex: '84+56', start: g3, color: AMB }, { tex: '= 140', start: wf(scene, 3, 'do too') }]} />
      <Eq x={60} y={702} size={56} parts={[{ tex: '10+4+1', start: g4, color: BLU }, { tex: '= 15', start: wf(scene, 4, 'fifteen') }]} />
      <Eq x={560} y={702} size={56} parts={[
        { tex: '200', start: wf(scene, 4, 'two hundred') },
        { tex: '+ \\ 140', start: wf(scene, 4, 'one hundred') },
        { tex: '+ \\ 140', start: wf(scene, 4, 'twice') },
        { tex: '+ \\ 15', start: wf(scene, 4, 'plus fifteen') },
        { tex: '= 495', start: ans, color: OK },
      ]} />
      <Chip x={560} y={785} start={wf(scene, 5, 'choice')} color={OK} size={50} solid>
        Choice C
      </Chip>
      <Confetti x={1720} y={735} start={ans} seed={7} />
      <Badge x={1720} y={735} value="495" start={ans} chime={lineEnd(scene, 5)} size={110} />
    </>
  );
};

// ---------- solution 2 ----------
const Forced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x4 = 960 - rowW(4, 150) / 2;
  const slot = (i: number) => x4 + i * (150 + 87);
  const loose = sq(scene, 1, 'four two one two');
  const slide = ease(f, wf(scene, 1, 'only'), 30);
  const sorted = wf(scene, 1, 'one two two four');
  return (
    <>
      <WinD from={at(scene, 0)} to={at(scene, 1)}>
        <TileRow x={x4} y={220} digits={['_', '_', '_', '_']} size={150} start={-30} />
        {range(9).map((i) => (
          <TileRow key={i} x={960 - (9 * 120 - 20) / 2 + i * 120} y={520} digits={[String(i + 1)]} size={100} start={wf(scene, 0, 'from', 0, i * 3)} />
        ))}
        <Chip x={960} y={710} start={wf(scene, 0, 'repeats')} color={GRN} size={60} cx>
          repeats OK
        </Chip>
      </WinD>
      <WinD from={at(scene, 1)} to={at(scene, 2)}>
        <TileRow x={x4} y={440} digits={['_', '_', '_', '_']} size={150} start={at(scene, 1)} />
        {/* each loose digit moves to its one place in 1 2 2 4 */}
        {(['4', '2', '1', '2'] as const).map((d, i) => (
          <TileRow key={i} x={slot(i) + (slot([3, 1, 0, 2][i]) - slot(i)) * slide} y={170 + 270 * slide} digits={[d]} size={150} start={loose[i]} />
        ))}
        <Chip x={960} y={670} start={sorted} color={OK} size={60} cx>
          never goes down
        </Chip>
      </WinD>
      <WinD from={sorted} to={at(scene, 2)}>
        {(['u', '=', 'u'] as const).map((k, i) => (
          <div key={i} style={{ position: 'absolute', left: slot(i) + 150 + 13.5, top: 494, opacity: ease(f, sorted + 4 + i * 5, 8) }}>
            <StepIcon k={k} size={60} />
          </div>
        ))}
      </WinD>
      <WinD from={at(scene, 2)}>
        <TileRow x={x4} y={220} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={150} start={-99} stepStart={-99} />
        <Chip x={960} y={450} start={wf(scene, 2, 'forced')} color={GRN} size={60} cx>
          the order is forced
        </Chip>
        {[['1', 'one'], ['2', 'two'], ['4', 'one']].map(([d, n], i) => (
          <Chip key={d} x={600 + i * 360} y={590} start={wf(scene, 2, 'how many', 0, i * 6)} color={VIO} size={60} pad={34} cx>
            <span>{d}:</span>
            <span>{n}</span>
          </Chip>
        ))}
        <TextRow x={960} y={730} start={wf(scene, 2, 'each digit')} size={52} color={MUTED} w={1400} align="center">
          how many of each digit
        </TextRow>
      </WinD>
    </>
  );
};

// ---------- dots and boxes ----------
const BPITCH = 190;
const BW = 156;
const BX0 = 960 - (8 * BPITCH + BW) / 2;
const BY = 250;
const BH = 150;
const bcx = (i: number) => BX0 + i * BPITCH + BW / 2;
const SPITCH = 130;
const scx = (k: number) => 960 + (k - 5.5) * SPITCH;
const SYM = ['•', '|', '•', '•', '|', '|', '•', '|', '|', '|', '|', '|']; // 1224

const Boxes: React.FC<{ n: number; pitch: number; x0: number; y: number; o?: number }> = ({ n, pitch, x0, y, o = 1 }) => (
  <g opacity={o}>
    {range(n).map((i) => (
      <g key={i}>
        <rect x={x0 + i * pitch} y={y} width={BW} height={BH} rx={22} fill={C.card} stroke="#c9cfdd" strokeWidth={5} />
        <text x={x0 + i * pitch + BW / 2} y={y + BH + 60} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={58} fill={VIO}>
          {i + 1}
        </text>
      </g>
    ))}
  </g>
);

const Dots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = wf(scene, 0, 'drop');
  const b2 = wf(scene, 1, 'two in');
  const walls = wf(scene, 2, 'eight dividers');
  const move = wf(scene, 2, 'between');
  const mv = ease(f, move, 22);
  const lerp = (a: number, b: number) => a + (b - a) * mv;
  const mid = BY + BH / 2;
  const landX = [bcx(0), bcx(1) - 34, bcx(1) + 34, bcx(3)];
  const landT = [wf(scene, 1, 'one dot'), b2, b2 + 8, wf(scene, 1, 'one in')];
  const wallK = SYM.map((c, k) => (c === '|' ? k : -1)).filter((k) => k >= 0);
  const dotK = SYM.map((c, k) => (c === '•' ? k : -1)).filter((k) => k >= 0);
  const boxO = fadeTo(f, move, 0, 14) * ease(f, wf(scene, 0, 'boxes'), 14);
  const tip = wf(scene, 8, 'for longer');
  const divide = wf(scene, 6, 'divide');
  const c12 = wf(scene, 6, 'twelve cancels');
  const c10 = wf(scene, 6, 'ten over');
  const five = wf(scene, 6, 'is five');
  const [n12, n11, n10, n9] = sq(scene, 4, 'twelve eleven ten nine');
  const [d4, d3, d2, d1, d24] = sq(scene, 5, 'four three two one twenty', 'shows up');
  const leaves = wf(scene, 7, 'eleven');
  const ans = wf(scene, 7, 'four hundred');
  return (
    <>
      <Stage>
        <g opacity={fadeTo(f, tip, 0, 10)}>
          <Boxes n={9} pitch={BPITCH} x0={BX0} y={BY} o={boxO} />
          {range(4).map((i) => {
            const pp = pop(f, drop + i * 5);
            const lp = ease(f, landT[i], 14);
            const hx = 810 + i * 100;
            const x = lerp(hx + (landX[i] - hx) * lp, scx(dotK[i]));
            const y = 180 + (mid - 180) * lp;
            return pp > 0 ? <circle key={i} cx={x} cy={y} r={30 * Math.min(1.1, pp)} fill={GRN} /> : null;
          })}
          {wallK.map((k, i) => (
            <rect key={k} x={lerp(BX0 + (i + 1) * BPITCH - (BPITCH - BW) / 2, scx(k)) - 8} y={BY + 10} width={16} height={BH - 20} rx={8} fill={VIO} opacity={ease(f, walls, 12)} />
          ))}
          <g opacity={ease(f, move + 20, 12)}>
            {SYM.map((c, k) => (
              <text key={k} x={scx(k)} y={BY + BH + 60} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={50} fill={MUTED}>
                {k + 1}
              </text>
            ))}
          </g>
        </g>
      </Stage>
      <WinD from={at(scene, 1)} to={at(scene, 2)}>
        <TileRow x={X1224} y={580} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={120} start={wf(scene, 1, 'one two two four')} stepStart={wf(scene, 1, 'one two two four', 0, 8)} />
      </WinD>
      <Chip x={960} y={540} start={wf(scene, 2, 'twelve')} end={wf(scene, 3, 'matches')} color={GRN} size={60} pad={40} cx>
        4 dots + 8 dividers = 12 spots
      </Chip>
      <WinD from={wf(scene, 3, 'matches')} to={at(scene, 4)}>
        <Stage>
          <path d="M 960 495 v 100 M 935 520 l 25 -25 l 25 25 M 935 570 l 25 25 l 25 -25" stroke={MUTED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Stage>
        <TileRow x={X1224} y={630} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={120} start={-99} stepStart={-99} />
        <Chip x={1355} y={650} start={wf(scene, 3, 'count')} color={GRN} size={52}>
          count the rows
        </Chip>
      </WinD>
      <Eq x={460} y={520} size={80} end={divide} parts={[{ tex: '12', start: n12 }, { tex: '\\times \\ 11', start: n11 }, { tex: '\\times \\ 10', start: n10 }, { tex: '\\times \\ 9', start: n9 }]} />
      <Eq x={460} y={660} size={80} end={divide} parts={[{ tex: '4', start: d4, color: VIO }, { tex: '\\times \\ 3', start: d3, color: VIO }, { tex: '\\times \\ 2', start: d2, color: VIO }, { tex: '\\times \\ 1', start: d1, color: VIO }, { tex: '= 24', start: d24, color: VIO }]} />
      <TextRow x={1290} y={675} start={d24} end={divide} size={52} color={MUTED}>
        orders per set
      </TextRow>
      <WinD from={divide} to={tip}>
        <TexAt x={130} y={530} tex="\dfrac{12 \times 11 \times \overset{\phantom{5}}{10} \times 9}{4 \times 3 \times 2 \times 1}" start={divide} end={c12} size={80} />
        <TexAt x={130} y={530} tex="\dfrac{\cancel{12} \times 11 \times \overset{\phantom{5}}{10} \times 9}{\cancel{4} \times \cancel{3} \times 2 \times 1}" start={c12} end={c10} still size={80} />
        <TexAt x={130} y={530} tex="\dfrac{\cancel{12} \times 11 \times \overset{\phantom{5}}{\cancel{10}} \times 9}{\cancel{4} \times \cancel{3} \times \cancel{2} \times 1}" start={c10} end={five} still size={80} />
        <TexAt x={130} y={530} tex="\dfrac{\cancel{12} \times 11 \times \overset{5}{\cancel{10}} \times 9}{\cancel{4} \times \cancel{3} \times \cancel{2} \times 1}" start={five} still size={80} />
        <Eq x={850} y={600} size={80} parts={[{ tex: '= 11 \\times 5 \\times 9', start: leaves }, { tex: '= 495', start: ans, color: OK }]} />
        <TickMark x={1720} y={655} start={ans + 8} s={40} />
      </WinD>
      <WinD from={tip}>
        <Chip x={960} y={220} start={tip} color={GRN} size={60} pad={36} cx>
          longer numbers: no table to build
        </Chip>
        <Chip x={960} y={420} start={wf(scene, 8, 'called')} color={VIO} size={110} pad={70} cx solid>
          stars and bars
        </Chip>
        <div style={{ position: 'absolute', left: 580, top: 650, display: 'flex', alignItems: 'center', gap: 22, fontSize: 60, fontWeight: 800, ...fadeUp(f, wf(scene, 8, 'stars')) }}>
          <svg width={60} height={60}><circle cx={30} cy={30} r={26} fill={GRN} /></svg>
          <span>stars</span>
        </div>
        <div style={{ position: 'absolute', left: 1120, top: 640, display: 'flex', alignItems: 'center', gap: 22, fontSize: 60, fontWeight: 800, ...fadeUp(f, wf(scene, 8, 'bars')) }}>
          <svg width={30} height={80}><rect x={5} y={0} width={20} height={80} rx={10} fill={VIO} /></svg>
          <span>bars</span>
        </div>
      </WinD>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; letter: string; start: number; value: string; vStart: number; idea: string; iStart: number; children: React.ReactNode }> = ({ x, y, letter, start, value, vStart, idea, iStart, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 890, height: 310, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '12px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', right: 22, top: 18, fontSize: 70, fontWeight: 900, color: RED, lineHeight: 1 }}>✗</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 14, padding: '0 18px', fontSize: 52, fontWeight: 900 }}>{letter}</span>
        <span style={{ color: C.ink, fontSize: 70, fontWeight: 900, opacity: ease(f, vStart, 10) }}>{value}</span>
      </div>
      <div style={{ fontSize: 48, fontWeight: 800, color: VIO, marginTop: 14, whiteSpace: 'nowrap', opacity: ease(f, iStart, 10) }}>{idea}</div>
      {children}
    </div>
  );
};

const TrapEq: React.FC<{ tex: string; start: number }> = ({ tex, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ marginTop: 16, opacity: ease(f, start, 10) }}>
      <Tex tex={tex} size={56} />
    </div>
  );
};

const TrapText: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ marginTop: 18, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, start, 10) }}>{children}</div>;
};

// ten boxes (trap E): narrower than the nine-box row
const T10P = 170;
const T10W = 140;
const T10X = 100;
const wall10 = (i: number) => T10X + i * T10P + T10W + (T10P - T10W) / 2; // wall after box i

const TenBoxes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nine = wf(scene, 5, 'nine walls');
  const only = wf(scene, 5, 'only');
  const just = wf(scene, 5, 'just nine');
  const gone = 1 - 0.75 * ease(f, just, 12); // box 0 and its wall
  return (
    <>
      <Stage>
        {range(10).map((i) => (
          <g key={i} opacity={i === 0 ? gone : 1}>
            <rect x={T10X + i * T10P} y={330} width={T10W} height={BH} rx={22} fill={C.card} stroke="#c9cfdd" strokeWidth={5} />
            <text x={T10X + i * T10P + T10W / 2} y={330 + BH + 65} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={58} fill={VIO}>
              {i}
            </text>
          </g>
        ))}
        {range(10).map((i) => (
          <g key={i} opacity={i === 0 ? gone : i === 9 ? 1 - 0.65 * ease(f, only, 12) : 1}>
            <rect x={wall10(i) - 8} y={315} width={16} height={BH + 30} rx={8} fill={i === 9 ? RED : VIO} />
            {i < 9 && (
              <text x={wall10(i)} y={285} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={54} fill={VIO} opacity={ease(f, nine + i * 3, 8) * fadeTo(f, just, 0, 10)}>
                {i + 1}
              </text>
            )}
          </g>
        ))}
      </Stage>
      <XMark x={wall10(9)} y={268} start={only + 6} s={30} />
      <XMark x={T10X + T10W / 2} y={405} start={just + 6} s={36} />
      <Chip x={960} y={610} start={nine} end={just} color={VIO} size={60} pad={40} cx>
        10 boxes: only 9 walls between
      </Chip>
      <Chip x={960} y={610} start={just} color={GRN} size={60} pad={40} cx>
        we need just 9 boxes: digits 1 to 9
      </Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <WinD from={0} to={wf(scene, 5, 'row')}>
      <TrapCard x={50} y={135} letter="A" start={at(scene, 0)} value="126" vStart={wf(scene, 0, 'one hundred')} idea="digits can't repeat" iStart={wf(scene, 0, "couldn't")}>
        <TrapEq tex={'9 \\times 8 \\times 7 \\times 6 \\div 24 = 126'} start={wf(scene, 0, 'nine times')} />
      </TrapCard>
      <TrapCard x={980} y={135} letter="B" start={at(scene, 1)} value="210" vStart={wf(scene, 1, 'two hundred')} idea="no repeats, zero let in" iStart={wf(scene, 1, 'bans')}>
        <TrapEq tex={'10 \\times 9 \\times 8 \\times 7 \\div 24 = 210'} start={wf(scene, 1, 'ten times')} />
      </TrapCard>
      <TrapCard x={50} y={485} letter="D" start={at(scene, 2)} value="715" vStart={wf(scene, 2, 'seven hundred')} idea="zero let in: 10 boxes" iStart={wf(scene, 2, 'zero')}>
        <TrapText start={wf(scene, 2, 'nine dividers')}>4 dots + 9 dividers = 13 spots</TrapText>
      </TrapCard>
      <TileRow x={345} y={503} digits={['0', '1', '2', '4']} kinds={['bad', 'd', 'd', 'd']} size={70} pad={8} start={wf(scene, 3, 'zero')} />
      <TextRow x={665} y={508} start={wf(scene, 3, 'one hundred')} size={52} color={RED}>
        = 124
      </TextRow>
      <TrapCard x={980} y={485} letter="E" start={at(scene, 4)} value="1001" vStart={wf(scene, 4, 'one thousand')} idea="zero let in, 10 dividers" iStart={wf(scene, 4, 'zero')}>
        <TrapText start={wf(scene, 4, 'fourteen')}>4 dots + 10 dividers = 14 spots</TrapText>
      </TrapCard>
    </WinD>
    <WinD from={wf(scene, 5, 'row')}>
      <TenBoxes scene={scene} />
    </WinD>
  </>
);

// ---------- variant ----------
const VariantCard: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 180, top: y, width: 1560, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '28px 50px', fontSize: 54, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center', ...fadeUp(f, start) }}>
      How many <span style={{ color: GRN, fontWeight: 900 }}>five-digit</span> numbers have digits that never go down from left to right?
    </div>
  );
};
const BLANK5 = ['_', '_', '_', '_', '_'];

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard y={170} start={wf(scene, 0, 'how many')} />
    <TileRow x={960 - rowW(5, 150) / 2} y={470} digits={BLANK5} size={150} start={wf(scene, 0, 'five-digit')} />
    <Chip x={960} y={700} start={wf(scene, 0, 'never')} color={GRN} size={60} cx>
      never go down
    </Chip>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard y={130} start={-30} />
    <TileRow x={180} y={550} digits={BLANK5} size={120} start={-30} />
    <Countdown scene={scene} seconds={5} x={1470} y={622} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = wf(scene, 0, 'five dots');
  const walls = wf(scene, 0, 'eight dividers');
  const over = wf(scene, 1, 'over');
  const c12 = wf(scene, 2, 'twelve cancels');
  const c10 = wf(scene, 2, 'ten cancels');
  const ans = at(scene, 3);
  return (
    <>
      <WinD from={0} to={at(scene, 1)}>
        <Stage>
          <Boxes n={9} pitch={BPITCH} x0={BX0} y={330} o={ease(f, wf(scene, 0, 'nine boxes'), 14)} />
          {range(5).map((i) => (
            <circle key={i} cx={760 + i * 100} cy={230} r={32 * Math.min(1.1, pop(f, dots + i * 4))} fill={GRN} />
          ))}
          {range(8).map((i) => (
            <rect key={i} x={BX0 + (i + 1) * BPITCH - (BPITCH - BW) / 2 - 8} y={315} width={16} height={BH + 30} rx={8} fill={VIO} opacity={ease(f, walls + i * 3, 8)} />
          ))}
        </Stage>
        <Chip x={960} y={650} start={wf(scene, 0, 'thirteen')} color={GRN} size={60} pad={40} cx>
          5 dots + 8 dividers = 13 spots
        </Chip>
      </WinD>
      <TexAt x={260} y={290} tex="13 \times 12 \times 11 \times 10 \times 9" start={wf(scene, 1, 'thirteen')} end={over} size={88} />
      <TexAt x={260} y={240} tex="\dfrac{13 \times 12 \times 11 \times 10 \times 9}{5 \times 4 \times 3 \times 2 \times 1}" start={over} end={c12} size={88} />
      <TexAt x={260} y={240} tex="\dfrac{13 \times \cancel{12} \times 11 \times 10 \times 9}{5 \times \cancel{4} \times \cancel{3} \times 2 \times 1}" start={c12} end={c10} still size={88} />
      <TexAt x={260} y={240} tex="\dfrac{13 \times \cancel{12} \times 11 \times \cancel{10} \times 9}{\cancel{5} \times \cancel{4} \times \cancel{3} \times \cancel{2} \times 1}" start={c10} still size={88} />
      <Eq x={260} y={600} size={96} parts={[{ tex: '13 \\times 11 \\times 9', start: wf(scene, 2, 'leaves thirteen', 1) }, { tex: '= 1287', start: ans, color: OK }]} />
      <Confetti x={1580} y={460} start={ans} seed={11} />
      <Badge x={1580} y={460} value="1287" start={ans} chime={lineEnd(scene, 3)} size={88} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const many = wf(scene, 0, 'how many');
  return (
    <>
      <Chip x={960} y={170} start={many} color={GRN} size={60} pad={46} cx>
        how many of each digit
      </Chip>
      <TileRow x={70} y={360} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={120} start={wf(scene, 0, 'never')} stepStart={wf(scene, 0, 'never', 0, 8)} />
      <Stage>
        <path d="M 815 427 h 90 M 880 402 l 25 25 l -25 25 M 840 402 l -25 25 l 25 25" stroke={MUTED} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, many, 10)} />
        {[1, 2, 0, 1].map((n, i) => {
          const cx = 1060 + i * 220;
          return (
            <g key={i} opacity={ease(f, many + i * 8, 12)}>
              <rect x={cx - 90} y={360} width={180} height={134} rx={22} fill={C.card} stroke="#c9cfdd" strokeWidth={5} />
              {range(n).map((k) => (
                <circle key={k} cx={cx + (k - (n - 1) / 2) * 62} cy={427} r={26} fill={GRN} />
              ))}
              <text x={cx} y={560} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={58} fill={VIO}>
                {i + 1}
              </text>
            </g>
          );
        })}
      </Stage>
      <WinD from={at(scene, 1)}>
        <Chip x={960} y={610} start={wf(scene, 1, 'one box')} color={VIO} size={56} cx>
          one box for each allowed digit
        </Chip>
        <Chip x={960} y={730} start={wf(scene, 1, 'count dots')} color={GRN} size={56} cx>
          dots &amp; dividers
        </Chip>
      </WinD>
      <SignOff start={wf(scene, 2, 'stack')} text="Stack, count, done!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  zero: Zero,
  'table-short': TableShort,
  'table-trick': TableTrick,
  'table-four': TableFour,
  forced: Forced,
  dots: Dots,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: 1224 with its step markers. No answer, no choices, no method.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Flat Is', <span key="n" style={{ color: RED }}>Fine?</span>]}>
    <TileRow digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={130} pad={60} start={-99} stepStart={-99} />
  </ThumbFrame>
);
