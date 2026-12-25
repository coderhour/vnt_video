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

export const SLUG = '2026-12-24-three-digits-never-fall';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // dots
const VIO = C.violet; // padding zeros, dividers
const OK = C.green; // good steps, answers
const RED = C.red; // traps, bad steps
const MUTED = C.muted;
const DIGITS_FONT = 'Nunito, sans-serif';

const CHOICES = ['84', '120', '165', '220', '729'];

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

const WinG: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <g opacity={o}>{children}</g>;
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

/** Answer badge with its own font size (4-digit answers need less). Chime plays at `start`. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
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
                {st && <StepIcon k={st} size={Math.min(gap, 44)} />}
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
      How many three-digit numbers have digits that <ColMark on={m[0]}>never decrease</ColMark> from left to right, like 113 or 259?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; o?: number }> = ({ x, y, start, pulse, size = 56, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: o }}>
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

const QX = 140;
const QY = 150;
const QW = 1640;
const CY = 372;

// ---------- the table ----------
const COL0 = 300;
const CW = 125;
const HDR_Y = 150;
const ROW0 = 248;
const RH = 104;
const CH = 90;
const TOTX = 1450;
const TOTW = 270;
const VALS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1],
  [9, 8, 7, 6, 5, 4, 3, 2, 1],
  [45, 36, 28, 21, 15, 10, 6, 3, 1],
];
const TOT = [9, 45, 165];
const ROWLAB = ['1 digit', '2 digits', '3 digits'];
const cellX = (c: number) => COL0 + (c - 1) * CW; // c = 1..9
const rowY = (r: number) => ROW0 + (r - 1) * RH; // r = 1..3

type Hl = { r: number; c0: number; c1: number; color: string; from: number; to?: number; pulse?: boolean };
const Table: React.FC<{ gridT: number; cellT: (r: number, c: number) => number; totT: (r: number) => number; hl?: Hl[]; rowHl?: { r: number; from: number; to?: number }; totGlow?: number; showTot?: boolean }> = ({ gridT, cellT, totT, hl = [], rowHl, totGlow, showTot = true }) => {
  const f = useCurrentFrame();
  const g = ease(f, gridT, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: g }}>
      <div style={{ position: 'absolute', left: 40, top: HDR_Y + 14, width: 240, fontSize: 48, fontWeight: 800, color: MUTED, textAlign: 'right' }}>first digit</div>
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
      {range(3).map((ri) => {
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
              <div style={{ position: 'absolute', left: TOTX, top: rowY(r), width: TOTW, height: CH, boxSizing: 'border-box', borderRadius: 16, border: `3px solid ${C.line}`, background: 'rgba(12,194,129,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: GRN, boxShadow: r === 3 && totGlow !== undefined ? `0 0 ${34 * ease(f, totGlow, 14)}px ${GRN}` : 'none', outline: r === 3 && totGlow !== undefined && ease(f, totGlow, 14) > 0.1 ? `6px solid ${GRN}` : 'none' }}>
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
        return <div key={i} style={{ position: 'absolute', left: cellX(h.c0) - 4, top: rowY(h.r) - 5, width: (h.c1 - h.c0 + 1) * CW, height: CH + 10, boxSizing: 'border-box', borderRadius: 18, border: `8px solid ${h.color}`, opacity: p * (0.55 + 0.45 * pl), background: h.color === VIO ? 'rgba(123,97,255,0.12)' : 'rgba(12,194,129,0.12)' }} />;
      })}
    </div>
  );
};

const NEVER = 999999;
const FULLROW = (rows: number[]) => (r: number) => (rows.includes(r) ? -999 : NEVER);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <QCard x={QX} y={QY} w={QW} start={-30} />
    <TileRow x={960 - rowW(3, 180) / 2} y={470} digits={['1', '1', '3']} steps={['=', 'u']} size={180} start={wf(scene, 0, 'one hundred')} stepAt={[wf(scene, 0, 'level'), wf(scene, 0, 'climb')]} />
    <Chip x={960} y={735} start={wf(scene, 0, 'never fall')} color={OK} size={60} cx>
      never falls
    </Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const here = wf(scene, 2, 'here are');
  return (
    <>
      <QCard x={QX} y={QY} w={QW} start={-30} m={[wf(scene, 1, 'never decrease')]} />
      <ChoiceRow x={(1920 - 1026) / 2} y={CY + 20} start={(i) => 4 + i * 3} pulse={(i) => here + i * 4} />
      <TileRow x={310} y={620} digits={['1', '1', '3']} steps={['=', 'u']} size={120} start={wf(scene, 2, 'one hundred')} stepStart={wf(scene, 2, 'one hundred', 0, 8)} />
      <TileRow x={1100} y={620} digits={['2', '5', '9']} steps={['u', 'u']} size={120} start={wf(scene, 2, 'or two')} stepStart={wf(scene, 2, 'or two', 0, 8)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard x={QX} y={QY} w={QW} start={-30} m={[-30]} />
    <ChoiceRow x={(1920 - 1026) / 2} y={CY + 20} start={() => -30} />
    <Chip x={960} y={505} start={wf(scene, 0, 'each digit')} color={GRN} size={60} cx>
      each digit ≥ the one before
    </Chip>
    <TileRow x={310} y={630} digits={['1', '1', '3']} steps={['=', 'u']} size={120} start={wf(scene, 0, 'same')} stepAt={[wf(scene, 0, 'same'), wf(scene, 0, 'bigger')]} />
    <TickMark x={560} y={812} start={wf(scene, 0, 'bigger', 0, 10)} s={32} />
    <TileRow x={1100} y={630} digits={['1', '3', '2']} kinds={['d', 'd', 'bad']} steps={['u', 'd']} size={120} start={wf(scene, 1, 'one hundred')} stepAt={[wf(scene, 1, 'one hundred', 0, 6), wf(scene, 1, 'smaller')]} />
    <XMark x={1350} y={812} start={wf(scene, 1, 'out')} s={32} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={170} w={1080} size={52} start={-30} />
    <ChoiceRow x={100} y={580} start={() => 4} size={52} />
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
        <TileRow x={300} y={210} digits={['0', '_', '_']} kinds={['bad', 'blank', 'blank']} size={110} start={t0} />
        <XMark x={835} y={270} start={wf(scene, 1, "can't be zero", 2)} s={30} />
        <TextRow x={920} y={235} start={wf(scene, 1, "can't be zero")} size={56} color={RED}>
          can’t start with 0
        </TextRow>
        <TileRow x={300} y={440} digits={['3', '0']} kinds={['d', 'bad']} steps={['d']} size={110} start={t1} stepStart={wf(scene, 1, 'smaller')} />
        <XMark x={835} y={500} start={wf(scene, 1, 'smaller', 0, 8)} s={30} />
        <TextRow x={920} y={465} start={wf(scene, 1, 'smaller')} size={56} color={RED}>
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

/** Working strip: shows the latest started working text. */
const Working: React.FC<{ times: number[]; items: string[]; y: number }> = ({ times, items, y }) => {
  const f = useCurrentFrame();
  let k = -1;
  times.forEach((t, i) => {
    if (f >= t) k = i;
  });
  if (k < 0) return null;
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
  const cellT = (r: number, c: number) => (r <= 2 ? -999 : c === 7 ? six : stepT(c));
  const totT = (r: number) => (r <= 2 ? -999 : NEVER);
  const hl: Hl[] = [
    { r: 3, c0: 7, c1: 7, color: GRN, from: wf(scene, 0, 'take'), to: at(scene, 2), pulse: true },
    { r: 2, c0: 7, c1: 9, color: VIO, from: wf(scene, 1, 'two-digit'), to: at(scene, 2) },
    ...range(9).map((i): Hl => ({ r: 3, c0: i + 1, c1: i + 1, color: GRN, from: stepT(i + 1) - 2, to: stepT(i + 1) + 18 })),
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
          <TileRow key={e} x={110 + i * 290} y={590} digits={['7', ...e.split('')]} kinds={['pad', 'd', 'd']} size={76} pad={8} start={wf(scene, 1, 'pair', 0, i * 5)} />
        ))}
      </WinD>
      <Eq x={720} y={730} size={72} end={at(scene, 2)} parts={[{ tex: '3', start: t3 }, { tex: '+ \\ 2', start: t2 }, { tex: '+ \\ 1', start: t1 }, { tex: '= 6', start: six, color: VIO }]} />
      <WinD from={at(scene, 2)} to={at(scene, 3)}>
        <TextRow x={960} y={660} start={wf(scene, 2, 'each entry')} size={56} w={1700} align="center">
          cell = add the row above, from this column to the right
        </TextRow>
      </WinD>
      <Working times={fill} items={WORK3} y={660} />
    </>
  );
};

const TableAdd: SceneComponent = ({ scene }) => {
  const o = wf(scene, 0, 'one');
  const fif = wf(scene, 0, 'fifteen');
  const big = wf(scene, 1, 'twenty');
  const ans = at(scene, 2);
  const choice = wf(scene, 2, 'choice');
  const totT = (r: number) => (r <= 2 ? -999 : ans);
  const hl: Hl[] = [
    { r: 3, c0: 6, c1: 9, color: GRN, from: o, to: at(scene, 2) },
    { r: 3, c0: 4, c1: 5, color: VIO, from: fif, to: at(scene, 2) },
    { r: 3, c0: 1, c1: 3, color: GRN, from: big, to: at(scene, 2) },
  ];
  return (
    <>
      <Table gridT={-30} cellT={() => -999} totT={totT} hl={hl} rowHl={{ r: 3, from: wf(scene, 0, 'add'), to: o }} totGlow={ans} />
      <Eq x={150} y={580} size={64} parts={[{ tex: '1+3+6+10', start: o }, { tex: '= 20', start: wf(scene, 0, 'twenty') }]} />
      <Eq x={150} y={680} size={64} parts={[{ tex: '20+15+21', start: fif }, { tex: '= 56', start: wf(scene, 0, 'fifty') }]} />
      <Eq x={920} y={580} size={64} parts={[{ tex: '28+36+45', start: big }, { tex: '= 109', start: wf(scene, 1, 'one hundred') }]} />
      <Eq x={920} y={680} size={64} parts={[{ tex: '109+56', start: wf(scene, 1, 'add') }, { tex: '= \\ ?', start: wf(scene, 1, 'fifty') }]} end={ans} />
      <Eq x={920} y={680} size={64} parts={[{ tex: '109+56', start: ans }, { tex: '= 165', start: ans, color: OK }]} />
      <Chip x={920} y={785} start={choice} color={OK} size={52} solid>
        Choice C
      </Chip>
      <Confetti x={1710} y={720} start={ans} seed={7} />
      <Badge x={1710} y={720} value="165" start={ans} size={110} />
    </>
  );
};

// ---------- solution 2 ----------
const Forced: SceneComponent = ({ scene }) => {
  const [n9, n2, n5] = sq(scene, 1, 'nine two five');
  const only = wf(scene, 1, 'only');
  const good = wf(scene, 1, 'two hundred');
  const x3 = 960 - rowW(3, 150) / 2;
  const others = ['295', '529', '592', '925', '952'];
  return (
    <>
      <WinD from={at(scene, 0)} to={at(scene, 1)}>
        <TileRow x={x3} y={220} digits={['_', '_', '_']} size={150} start={wf(scene, 0, 'pick')} />
        {range(9).map((i) => (
          <TileRow key={i} x={960 - (9 * 120 - 20) / 2 + i * 120} y={520} digits={[String(i + 1)]} size={100} start={wf(scene, 0, 'from', 0, i * 3)} />
        ))}
        <Chip x={960} y={710} start={wf(scene, 0, 'repeats')} color={GRN} size={60} cx>
          repeats OK
        </Chip>
      </WinD>
      <WinD from={at(scene, 1)} to={at(scene, 2)}>
        {[['9', n9], ['2', n2], ['5', n5]].map(([d, t], i) => (
          <TileRow key={d as string} x={x3 + i * (150 + 87)} y={220} digits={[d as string]} size={150} start={t as number} end={good - 4} />
        ))}
        <TileRow x={x3} y={220} digits={['2', '5', '9']} steps={['u', 'u']} size={150} start={good} stepStart={good + 6} />
        {others.map((n, i) => (
          <React.Fragment key={n}>
            <TileRow x={150 + i * 350} y={530} digits={n.split('')} kinds={['dim', 'dim', 'dim']} size={76} pad={8} start={only + i * 4} />
            <XMark x={272 + i * 350} y={685} start={wf(scene, 1, 'never', 0, i * 4)} s={24} />
          </React.Fragment>
        ))}
      </WinD>
      <WinD from={at(scene, 2)}>
        <TileRow x={x3} y={220} digits={['2', '5', '9']} steps={['u', 'u']} size={150} start={-99} stepStart={-99} />
        <Chip x={960} y={450} start={wf(scene, 2, 'forced')} color={GRN} size={60} cx>
          the order is forced
        </Chip>
        {['2', '5', '9'].map((d, i) => (
          <Chip key={d} x={600 + i * 360} y={590} start={wf(scene, 2, 'how many', 0, i * 6)} color={VIO} size={60} pad={34} cx>
            <span>{d}:</span>
            <span>one</span>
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
const scx = (k: number) => 960 + (k - 5) * SPITCH;
const SYM = ['•', '•', '|', '|', '•', '|', '|', '|', '|', '|', '|'];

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
  const two = wf(scene, 1, 'two dots');
  const one = wf(scene, 1, 'one dot');
  const walls = wf(scene, 2, 'eight dividers');
  const move = wf(scene, 2, 'between');
  const mv = ease(f, move, 22);
  const lerp = (a: number, b: number) => a + (b - a) * mv;
  const land: [number, number][] = [[bcx(0) - 34, BY + BH / 2], [bcx(0) + 34, BY + BH / 2], [bcx(2), BY + BH / 2]];
  const landT = [two, two + 8, one];
  const wallK = SYM.map((c, k) => (c === '|' ? k : -1)).filter((k) => k >= 0);
  const dotK = SYM.map((c, k) => (c === '•' ? k : -1)).filter((k) => k >= 0);
  const boxO = fadeTo(f, move, 0, 14) * ease(f, wf(scene, 0, 'boxes'), 14);
  const rowO = fadeTo(f, at(scene, 8), 0, 10);
  const divide = wf(scene, 6, 'divide');
  const [c11, c10, c9] = sq(scene, 4, 'eleven ten nine');
  const [d3, d2, d1, d6] = sq(scene, 5, 'three two one six', 'shows up');
  const ans = wf(scene, 6, 'one hundred');
  return (
    <>
      <Stage>
        <g opacity={rowO}>
          <Boxes n={9} pitch={BPITCH} x0={BX0} y={BY} o={boxO} />
          {range(3).map((i) => {
            const pp = pop(f, drop + i * 5);
            const lp = ease(f, landT[i], 14);
            const hx = 860 + i * 100;
            const x = lerp(hx + (land[i][0] - hx) * lp, scx(dotK[i]));
            const y = 180 + (land[i][1] - 180) * lp;
            return pp > 0 ? <circle key={i} cx={x} cy={y + (325 - y) * mv} r={30 * Math.min(1.1, pp)} fill={GRN} /> : null;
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
        <TileRow x={960 - rowW(3, 120) / 2} y={580} digits={['1', '1', '3']} steps={['=', 'u']} size={120} start={wf(scene, 1, 'one hundred')} stepStart={wf(scene, 1, 'one hundred', 0, 8)} />
      </WinD>
      <Chip x={960} y={540} start={wf(scene, 2, 'eleven')} end={wf(scene, 3, 'matches')} color={GRN} size={60} pad={40} cx>
        3 dots + 8 dividers = 11 spots
      </Chip>
      <WinD from={wf(scene, 3, 'matches')} to={at(scene, 4)}>
        <Stage>
          <path d="M 960 495 v 100 M 935 520 l 25 -25 l 25 25 M 935 570 l 25 25 l 25 -25" stroke={MUTED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Stage>
        <TileRow x={960 - rowW(3, 120) / 2} y={630} digits={['1', '1', '3']} steps={['=', 'u']} size={120} start={-99} stepStart={-99} />
        <Chip x={1350} y={650} start={wf(scene, 3, 'count')} color={GRN} size={56}>
          count the rows
        </Chip>
      </WinD>
      <Eq x={540} y={520} size={80} end={at(scene, 8)} parts={[{ tex: '11', start: c11 }, { tex: '\\times \\ 10', start: c10 }, { tex: '\\times \\ 9', start: c9 }, { tex: '= 990', start: wf(scene, 6, 'nine hundred') }]} />
      <Eq x={540} y={660} size={80} end={divide} parts={[{ tex: '3', start: d3, color: VIO }, { tex: '\\times \\ 2', start: d2, color: VIO }, { tex: '\\times \\ 1', start: d1, color: VIO }, { tex: '= 6', start: d6, color: VIO }]} />
      <TextRow x={1220} y={675} start={d6} end={divide} size={52} color={MUTED}>
        orders per set
      </TextRow>
      <WinD from={divide} to={at(scene, 8)}>
        <Eq x={540} y={650} size={80} parts={[{ tex: '990 \\div 6', start: divide }, { tex: '= 165', start: ans, color: OK }]} />
        <TickMark x={1270} y={700} start={ans + 8} s={40} />
      </WinD>
      <Chip x={960} y={145} start={wf(scene, 7, 'longer')} end={at(scene, 8)} color={GRN} size={56} pad={36} cx>
        longer numbers: no table to build
      </Chip>
      <WinD from={at(scene, 8)}>
        <Chip x={960} y={220} start={at(scene, 8)} color={GRN} size={60} pad={36} cx>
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

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bad = wf(scene, 3, 'thirteen');
  return (
    <>
      <WinD from={0} to={at(scene, 5)}>
        <TrapCard x={50} y={135} letter="A" start={at(scene, 0)} value="84" vStart={wf(scene, 0, 'eighty')} idea="digits can't repeat" iStart={wf(scene, 0, "couldn't")}>
          <TrapEq tex={'9 \\times 8 \\times 7 \\div 6 = 84'} start={wf(scene, 0, 'nine times')} />
        </TrapCard>
        <TrapCard x={980} y={135} letter="B" start={at(scene, 1)} value="120" vStart={wf(scene, 1, 'one hundred')} idea="no repeats, zero let in" iStart={wf(scene, 1, 'bans')}>
          <TrapEq tex={'10 \\times 9 \\times 8 \\div 6 = 120'} start={wf(scene, 1, 'ten times')} />
        </TrapCard>
        <TrapCard x={50} y={485} letter="D" start={at(scene, 2)} value="220" vStart={wf(scene, 2, 'two hundred')} idea="zero: 9 dividers, 12 spots" iStart={wf(scene, 2, 'one more')}>
          <TrapEq tex={'12 \\times 11 \\times 10 \\div 6 = 220'} start={wf(scene, 2, 'twelve')} />
        </TrapCard>
        <div style={{ position: 'absolute', left: 400, top: 503 }}>
          <TileRow x={0} y={0} digits={['0', '1', '3']} kinds={['bad', 'd', 'd']} size={70} pad={8} start={wf(scene, 3, 'zero')} />
        </div>
        <TextRow x={650} y={511} start={bad} size={52} color={RED}>
          = 13
        </TextRow>
        <TrapCard x={980} y={485} letter="E" start={at(scene, 4)} value="729" vStart={wf(scene, 4, 'seven hundred')} idea="digits in any order" iStart={wf(scene, 4, 'any order')}>
          <TrapEq tex={'9 \\times 9 \\times 9 = 729'} start={wf(scene, 4, 'nine times')} />
        </TrapCard>
      </WinD>
      <WinD from={at(scene, 5)}>
        <Chip x={960} y={250} start={wf(scene, 5, 'habit')} color={GRN} size={68} pad={50} cx>
          before you count
        </Chip>
        <Chip x={960} y={450} start={wf(scene, 5, 'can digits')} color={VIO} size={64} pad={46} cx>
          Can digits repeat?
        </Chip>
        <Chip x={960} y={620} start={wf(scene, 5, 'can zero')} color={VIO} size={64} pad={46} cx>
          Can zero show up?
        </Chip>
      </WinD>
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ y: number; start: number; second?: number }> = ({ y, start, second = -999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 180, top: y, width: 1560, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '28px 50px', fontSize: 54, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center', ...fadeUp(f, start) }}>
      A code has <span style={{ color: GRN, fontWeight: 900 }}>four digits</span>, each from <span style={{ color: GRN, fontWeight: 900 }}>1 to 6</span>.
      <div style={{ opacity: ease(f, second, 12) }}>Digits never decrease, left to right. How many codes?</div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard y={160} start={wf(scene, 0, 'code')} second={at(scene, 1)} />
    <TileRow x={960 - rowW(4, 120) / 2} y={470} digits={['_', '_', '_', '_']} size={120} start={wf(scene, 0, 'four')} />
    {range(6).map((i) => (
      <TileRow key={i} x={960 - (6 * 130 - 30) / 2 + i * 130} y={690} digits={[String(i + 1)]} size={100} start={wf(scene, 0, 'from', 0, i * 4)} />
    ))}
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard y={130} start={-30} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);

const VX0 = 960 - (5 * BPITCH + BW) / 2;

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = wf(scene, 0, 'four dots');
  const boxes = wf(scene, 0, 'six boxes');
  const walls = wf(scene, 1, 'five dividers');
  const over = wf(scene, 2, 'over');
  const cancel = wf(scene, 3, 'cancels');
  const six = wf(scene, 3, 'six over');
  const two = wf(scene, 3, 'is two', 1);
  const leaves = wf(scene, 3, 'leaves');
  const ans = at(scene, 4);
  return (
    <>
      <WinD from={0} to={at(scene, 2)}>
        <Stage>
          <Boxes n={6} pitch={BPITCH} x0={VX0} y={330} o={ease(f, boxes, 14)} />
          {range(4).map((i) => (
            <circle key={i} cx={810 + i * 100} cy={230} r={32 * Math.min(1.1, pop(f, dots + i * 4))} fill={GRN} />
          ))}
          {range(5).map((i) => (
            <rect key={i} x={VX0 + (i + 1) * BPITCH - (BPITCH - BW) / 2 - 8} y={315} width={16} height={BH + 30} rx={8} fill={VIO} opacity={ease(f, walls + i * 4, 8)} />
          ))}
        </Stage>
        <Chip x={960} y={650} start={wf(scene, 1, 'nine spots')} color={GRN} size={60} pad={40} cx>
          4 dots + 5 dividers = 9 spots
        </Chip>
      </WinD>
      <TexAt x={460} y={300} tex="9 \times 8 \times 7 \times 6" start={wf(scene, 2, 'nine')} end={over} size={88} />
      <TexAt x={460} y={240} tex="\dfrac{9 \times 8 \times 7 \times \overset{\phantom{2}}{6}}{4 \times 3 \times 2 \times 1}" start={over} end={cancel} size={88} />
      <TexAt x={460} y={240} tex="\dfrac{9 \times \cancel{8} \times 7 \times \overset{\phantom{2}}{6}}{\cancel{4} \times 3 \times \cancel{2} \times 1}" start={cancel} end={six} still size={88} />
      <TexAt x={460} y={240} tex="\dfrac{9 \times \cancel{8} \times 7 \times \overset{\phantom{2}}{\cancel{6}}}{\cancel{4} \times \cancel{3} \times \cancel{2} \times 1}" start={six} end={two} still size={88} />
      <TexAt x={460} y={240} tex="\dfrac{9 \times \cancel{8} \times 7 \times \overset{2}{\cancel{6}}}{\cancel{4} \times \cancel{3} \times \cancel{2} \times 1}" start={two} still size={88} />
      <Eq x={460} y={600} size={96} parts={[{ tex: '9 \\times 7 \\times 2', start: leaves }, { tex: '= 126', start: ans, color: OK }]} />
      <Confetti x={1520} y={460} start={ans} seed={11} />
      <Badge x={1520} y={460} value="126" start={ans} size={110} />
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
      <TileRow x={240} y={360} digits={['1', '1', '3']} steps={['=', 'u']} size={120} start={wf(scene, 0, 'never')} stepStart={wf(scene, 0, 'never', 0, 8)} />
      <Stage>
        <path d="M 900 427 h 90 M 965 402 l 25 25 l -25 25 M 925 402 l -25 25 l 25 25" stroke={MUTED} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, many, 10)} />
        {[2, 0, 1].map((n, i) => {
          const cx = 1150 + i * 220;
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
      <SignOff start={wf(scene, 2, 'sort')} text="Sort, stack, count!" />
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
  'table-add': TableAdd,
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

// YouTube thumbnail: two never-falling numbers with their step markers. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Level or', <span key="n" style={{ color: RED }}>Up?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 60 }}>
      <TileRow digits={['1', '1', '3']} steps={['=', 'u']} size={150} start={-99} stepStart={-99} />
      <TileRow digits={['2', '5', '9']} steps={['u', 'u']} size={150} start={-99} stepStart={-99} />
    </div>
  </ThumbFrame>
);
