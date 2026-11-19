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

export const SLUG = '2026-11-18-digits-never-decrease';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // dots
const VIO = C.violet; // padding zeros, dividers
const OK = C.green; // good steps, answers
const RED = C.red; // traps, bad steps
const MUTED = C.muted;
const DIGITS_FONT = 'Nunito, sans-serif';

const CHOICES = ['495', '669', '714', '715', '1001'];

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

const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number; center?: boolean }> = ({ x, y, tex, start, size = 64, color, end, center }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  const inner = (
    <div style={{ whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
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
const TileRow: React.FC<{ x?: number; y?: number; digits: string[]; kinds?: TK[]; steps?: StepK[]; size?: number; start?: number; stepStart?: number; end?: number; o?: number; pad?: number; dy?: number }> = ({ x, y, digits, kinds, steps, size = 84, start = 0, stepStart, end, o = 1, pad, dy = 0 }) => {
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
              <div style={{ width: gap, display: 'flex', justifyContent: 'center', opacity: st && stepStart !== undefined ? ease(f, stepStart + i * 5, 8) : 0 }}>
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

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number]; o?: number }> = ({ x, y, w, size = 50, start = 0, m = [-999, -999], o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      How many positive whole numbers <ColMark on={m[0]}>less than 10,000</ColMark> have digits that <ColMark on={m[1]}>never decrease</ColMark> from left to right?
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
            <span style={{ color: MUTED, fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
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
const TOT = [9, 45, 165, 495];
const ROWLAB = ['1 digit', '2 digits', '3 digits', '4 digits'];
const cellX = (c: number) => COL0 + (c - 1) * CW; // c = 1..9
const rowY = (r: number) => ROW0 + (r - 1) * RH; // r = 1..4

type Hl = { r: number; c0: number; c1: number; color: string; from: number; to?: number; pulse?: boolean };
const Table: React.FC<{ gridT: number; cellT: (r: number, c: number) => number; totT: (r: number) => number; hl?: Hl[]; rowHl?: { r: number; from: number; to?: number }; totGlow?: number; showTot?: boolean }> = ({ gridT, cellT, totT, hl = [], rowHl, totGlow, showTot = true }) => {
  const f = useCurrentFrame();
  const g = ease(f, gridT, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: g }}>
      <div style={{ position: 'absolute', left: 40, top: HDR_Y + 14, width: 250, fontSize: 40, fontWeight: 800, color: MUTED, textAlign: 'right' }}>first digit</div>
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
            <div style={{ position: 'absolute', left: 40, top: rowY(r), width: 250, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 48, fontWeight: 900, color: rl > 0.05 ? GRN : C.ink }}>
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
              <div style={{ position: 'absolute', left: TOTX, top: rowY(r), width: TOTW, height: CH, boxSizing: 'border-box', borderRadius: 16, border: `3px solid ${C.line}`, background: 'rgba(12,194,129,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: GRN, boxShadow: totGlow !== undefined ? `0 0 ${34 * ease(f, totGlow, 14)}px ${GRN}` : 'none', outline: totGlow !== undefined && ease(f, totGlow, 14) > 0.1 ? `6px solid ${GRN}` : 'none' }}>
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
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const rows: { digits: string[]; x: number }[] = [
    { digits: ['7'], x: 330 },
    { digits: ['3', '8'], x: 730 },
    { digits: ['1', '5', '5'], x: 1130 },
  ];
  return (
    <>
      <QCard x={QX} y={QY} w={QW} start={-30} />
      <Chip x={960} y={420} start={s(0, 0.08)} color={RED} size={72} pad={44} cx>
        <span>495 = four-digit only?</span>
      </Chip>
      <XMark x={1660} y={455} start={s(0, 0.5)} s={34} />
      {rows.map((r, i) => (
        <TileRow key={i} x={r.x} y={600} digits={r.digits} size={96} start={s(0, 0.55 + i * 0.08)} />
      ))}
      {rows.map((r, i) => (
        <TickMark key={i} x={r.x + rowW(r.digits.length, 96) / 2} y={760} start={s(0, 0.6 + i * 0.08)} s={26} />
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard x={QX} y={QY} w={QW} start={-30} m={[s(0, 0.33), s(0, 0.72)]} />
      <ChoiceRow x={QX} y={CY} start={(i) => 6 + i * 3} pulse={(i) => s(1, 0.7) + i * 0} />
      <TileRow x={260} y={560} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={96} start={s(1, 0.12)} stepStart={s(1, 0.3)} />
      <TileRow x={1000} y={560} digits={['7']} size={96} start={s(1, 0.5)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const chips = ['1 digit', '2 digits', '3 digits', '4 digits'];
  return (
    <>
      <QCard x={QX} y={QY} w={QW} start={-30} />
      <ChoiceRow x={QX} y={CY} start={() => -30} />
      <WinD from={s(1, 0.05)} to={s(2, 0.02)}>
        <Chip x={960} y={500} start={s(1, 0.05)} color={GRN} size={52} cx>
          same as the one before, or bigger
        </Chip>
        <TileRow x={170} y={640} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={96} start={s(1, 0.4)} stepStart={s(1, 0.45)} />
        <TickMark x={380} y={800} start={s(1, 0.5)} s={26} />
        <TileRow x={1000} y={640} digits={['1', '3', '2']} kinds={['d', 'd', 'bad']} steps={['u', 'd']} size={96} start={s(1, 0.7)} stepStart={s(1, 0.75)} />
        <XMark x={1170} y={800} start={s(1, 0.82)} s={26} />
      </WinD>
      <WinD from={s(2, 0.08)}>
        {chips.map((c, i) => (
          <Chip key={c} x={190 + i * 410} y={600} start={s(2, 0.2 + i * 0.14)} color={GRN} size={50} pad={24}>
            <span>{c}</span>
            <span style={{ fontSize: 40 }}>✓</span>
          </Chip>
        ))}
        <TextRow x={960} y={720} start={s(2, 0.82)} size={52} color={MUTED} w={1400} align="center">
          every length counts
        </TextRow>
      </WinD>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={170} w={1020} size={42} start={-30} />
    <ChoiceRow x={100} y={560} start={() => 4} size={48} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const q = pop(f, s(0, 0.55));
  return (
    <>
      <WinD from={s(0, 0.45)} to={s(1, 0.0)}>
        <div style={{ position: 'absolute', left: 760, top: 300, width: 400, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, transform: `scale(${Math.min(1.05, q)})` }}>
          <div style={{ width: 170, height: 190, boxSizing: 'border-box', borderRadius: 34, border: '5px solid #c9cfdd', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900 }}>0</div>
          <div style={{ fontSize: 200, fontWeight: 900, color: GRN }}>?</div>
        </div>
      </WinD>
      <WinD from={s(1, 0.05)}>
        <TileRow x={300} y={210} digits={['0', '_', '_', '_']} kinds={['bad', 'blank', 'blank', 'blank']} size={100} start={s(1, 0.08)} />
        <XMark x={350} y={380} start={s(1, 0.25)} s={30} />
        <TextRow x={960} y={235} start={s(1, 0.28)} size={52} color={RED}>
          can't start with 0
        </TextRow>
        <TileRow x={300} y={430} digits={['3', '0']} kinds={['d', 'bad']} steps={['d']} size={100} start={s(1, 0.5)} stepStart={s(1, 0.55)} />
        <XMark x={740} y={490} start={s(1, 0.62)} s={30} />
        <TextRow x={800} y={455} start={s(1, 0.62)} size={52} color={RED}>
          no smaller digit after
        </TextRow>
        <Chip x={960} y={650} start={s(1, 0.82)} color={GRN} size={56} pad={36} cx>
          no 0s: digits 1–9 only
        </Chip>
      </WinD>
    </>
  );
};

const TableShort: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const t1 = (c: number) => s(1, 0.4 + c * 0.04);
  const col = (c: number) => (c === 1 ? s(3, 0.12) : s(3, 0.26 + (c - 2) * 0.065));
  const cellT = (r: number, c: number) => (r === 1 ? t1(c) : r === 2 ? (c === 1 ? s(2, 0.6) : col(c)) : NEVER);
  const totT = (r: number) => (r === 1 ? s(1, 0.82) : r === 2 ? s(3, 0.9) : NEVER);
  return (
    <>
      <Table gridT={s(0, 0.05)} cellT={cellT} totT={totT} hl={[{ r: 1, c0: 1, c1: 9, color: GRN, from: s(1, 0.3), to: s(1, 0.95) }]} />
      <WinD from={s(2, 0.05)} to={s(3, 0.0)}>
        <TextRow x={960} y={700} start={s(2, 0.1)} size={56} color={VIO} w={1600} align="center">
          11  12  13  14  15  16  17  18  19
        </TextRow>
      </WinD>
      <WinD from={s(3, 0.05)} to={s(3, 0.62)}>
        <TextRow x={960} y={700} start={s(3, 0.08)} size={56} color={VIO} w={1600} align="center">
          22  23  24  25  26  27  28  29
        </TextRow>
      </WinD>
      <TexAt x={960} y={690} tex="9 + 8 + 7 + \cdots + 1 = 45" start={s(3, 0.7)} size={68} center />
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
  if (k < 0) return null;
  const o = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div key={k} style={{ ...fadeUp(f, times[k], 6), background: C.card, border: `5px solid ${GRN}`, borderRadius: 999, padding: '4px 44px', fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{items[k]}</div>
    </div>
  );
};

const TableTrick: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const stepT = (c: number) => s(3, 0.17 + (9 - c) * 0.085); // col 9 first
  const cellT = (r: number, c: number) => (r <= 2 ? -999 : r === 3 ? (c === 7 ? Math.min(s(1, 0.93), stepT(7)) : stepT(c)) : NEVER);
  const totT = (r: number) => (r <= 2 ? -999 : r === 3 ? s(4, 0.55) : NEVER);
  const hl: Hl[] = [
    { r: 3, c0: 7, c1: 7, color: GRN, from: s(0, 0.1), to: s(2, 0.15), pulse: true },
    { r: 2, c0: 7, c1: 9, color: VIO, from: s(1, 0.55), to: s(3, 0.05) },
    { r: 3, c0: 7, c1: 7, color: GRN, from: s(2, 0.2), to: s(3, 0.05) },
    ...range(9).map((i): Hl => ({ r: 2, c0: i + 1, c1: i + 1, color: VIO, from: stepT(i + 1) - 4, to: stepT(i + 1) + 14 })),
  ];
  const ex = [
    ['7', '7', '7'],
    ['7', '7', '8'],
    ['7', '7', '9'],
    ['7', '8', '8'],
    ['7', '8', '9'],
    ['7', '9', '9'],
  ];
  return (
    <>
      <Table gridT={-30} cellT={cellT} totT={totT} hl={hl} />
      <WinD from={s(0, 0.5)} to={s(1, 0.0)}>
        <TileRow x={800} y={690} digits={['7', '_', '_']} kinds={['d', 'blank', 'blank']} size={72} start={s(0, 0.5)} />
      </WinD>
      <WinD from={s(1, 0.08)} to={s(1, 0.6)}>
        {ex.map((e, i) => (
          <TileRow key={i} x={110 + i * 285} y={700} digits={e} kinds={['pad', 'd', 'd']} size={72} pad={12} start={s(1, 0.1 + i * 0.06)} />
        ))}
      </WinD>
      <TexAt x={960} y={700} tex="3 + 2 + 1 = 6" start={s(1, 0.7)} end={s(2, 0.0)} size={72} color={VIO} center />
      <WinD from={s(2, 0.15)} to={s(3, 0.0)}>
        <TextRow x={960} y={700} start={s(2, 0.2)} size={50} w={1700} align="center">
          cell = add the row above, from this column to the right
        </TextRow>
      </WinD>
      <Working times={range(9).map((i) => stepT(9 - i))} items={WORK3} y={690} end={s(4, 0.1)} />
      <WinD from={s(4, 0.2)}>
        <TexAt x={960} y={700} tex="45 + 36 + 28 + 21 + 15 + 10 + 6 + 3 + 1 = 165" start={s(4, 0.25)} size={56} center />
      </WinD>
    </>
  );
};

const TableFour: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const stepT = (c: number) => s(1, 0.1 + (9 - c) * 0.095);
  const cellT = (r: number, c: number) => (r <= 3 ? -999 : stepT(c));
  const totT = (r: number) => (r <= 3 ? -999 : r === 4 ? s(2, 0.55) : NEVER);
  const hl: Hl[] = [
    { r: 4, c0: 1, c1: 9, color: GRN, from: s(0, 0.2), to: s(1, 0.05) },
    ...range(9).map((i): Hl => ({ r: 3, c0: i + 1, c1: i + 1, color: VIO, from: stepT(i + 1) - 4, to: stepT(i + 1) + 14 })),
  ];
  const line4 = at(scene, 3, 0.96);
  return (
    <>
      <Table gridT={-30} cellT={cellT} totT={totT} hl={hl} rowHl={{ r: 4, from: s(0, 0.2), to: s(1, 0.1) }} totGlow={s(3, 0.05)} />
      <WinD from={s(0, 0.3)} to={s(1, 0.0)}>
        <TextRow x={960} y={700} start={s(0, 0.35)} size={52} w={1700} align="center">
          running totals of the row above
        </TextRow>
      </WinD>
      <Working times={range(9).map((i) => stepT(9 - i))} items={WORK4} y={690} end={s(2, 0.3)} />
      <WinD from={s(2, 0.3)} to={s(3, 0.0)}>
        <TextRow x={960} y={700} start={s(2, 0.35)} size={58} color={GRN} w={1700} align="center">
          the 4-digit count
        </TextRow>
      </WinD>
      <Eq x={90} y={672} size={66} parts={[
        { tex: '9', start: s(3, 0.05) },
        { tex: '+ \\ 45', start: s(3, 0.2) },
        { tex: '+ \\ 165', start: s(3, 0.38) },
        { tex: '+ \\ 495', start: s(3, 0.55) },
        { tex: '= \\ 714', start: s(3, 0.78), color: OK },
      ]} />
      <Chip x={1090} y={684} start={line4 - 6} color={OK} size={48} solid>
        Choice C
      </Chip>
      <Confetti x={1590} y={765} start={line4} seed={7} />
      <Badge x={1590} y={765} value="714" start={line4} />
    </>
  );
};

// ---------- solution 2 ----------
const PadScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const SZ = 90;
  return (
    <>
      {/* L0-L1: pad to four digits */}
      <WinD from={s(0, 0.05)} to={s(2, 0.02)}>
        <TileRow x={160} y={250} digits={['7']} size={SZ} start={s(0, 0.12)} />
        <TileRow x={160} y={450} digits={['1', '2', '2', '4']} size={SZ} start={s(0, 0.18)} />
        <Stage>
          <path d="M 760 306 h 100 M 830 280 l 30 26 l -30 26" stroke={MUTED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s(0, 0.4), 10)} />
          <path d="M 760 506 h 100 M 830 480 l 30 26 l -30 26" stroke={MUTED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s(0, 0.4), 10)} />
        </Stage>
        <TileRow x={940} y={250} digits={['_', '_', '_', '_']} kinds={['blank', 'blank', 'blank', 'blank']} size={SZ} start={s(0, 0.4)} />
        <TileRow x={940} y={450} digits={['_', '_', '_', '_']} kinds={['blank', 'blank', 'blank', 'blank']} size={SZ} start={s(0, 0.4)} />
        <TextRow x={940} y={170} start={s(0, 0.45)} size={48} color={MUTED}>
          every number gets 4 slots
        </TextRow>
        <TileRow x={940} y={250} digits={['0', '0', '0', '7']} kinds={['pad', 'pad', 'pad', 'd']} size={SZ} start={s(1, 0.3)} dy={0} />
        <TileRow x={940} y={450} digits={['1', '2', '2', '4']} size={SZ} start={s(1, 0.7)} />
        <TextRow x={160} y={640} start={s(1, 0.34)} size={50} color={VIO}>
          zeros slide in at the front
        </TextRow>
      </WinD>
      {/* L2: zero is the smallest digit */}
      <WinD from={s(2, 0.06)} to={s(3, 0.0)}>
        <TileRow x={200} y={300} digits={['0', '0', '0', '7']} kinds={['pad', 'pad', 'pad', 'd']} steps={['=', '=', 'u']} size={SZ} start={s(2, 0.1)} stepStart={s(2, 0.3)} />
        <TextRow x={900} y={325} start={s(2, 0.5)} size={52} color={VIO}>
          0 is the smallest digit
        </TextRow>
      </WinD>
      {/* L3: zeros only at the front */}
      <WinD from={s(3, 0.06)} to={s(4, 0.0)}>
        <TileRow x={200} y={250} digits={['0', '0', '3', '5']} kinds={['pad', 'pad', 'd', 'd']} size={SZ} start={s(3, 0.1)} />
        <div style={{ position: 'absolute', left: 200, top: 375, width: rowW(2, SZ) + 40, height: 22, borderBottom: `8px solid ${VIO}`, borderLeft: `8px solid ${VIO}`, borderRight: `8px solid ${VIO}`, borderRadius: '0 0 16px 16px', opacity: ease(f, s(3, 0.2), 10) }} />
        <TextRow x={200} y={415} start={s(3, 0.25)} size={48} color={VIO}>
          zeros only at the front
        </TextRow>
        <Stage>
          <path d="M 800 306 h 90 M 862 280 l 28 26 l -28 26" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s(3, 0.55), 10)} />
        </Stage>
        <TileRow x={960} y={250} digits={['3', '5']} size={SZ} start={s(3, 0.6)} />
        <TextRow x={960} y={380} start={s(3, 0.65)} size={48} color={MUTED}>
          strip the zeros
        </TextRow>
      </WinD>
      {/* L3: the order is forced */}
      <WinD from={s(4, 0.05)}>
        <TileRow x={500} y={190} digits={['2', '4', '1', '2']} kinds={['bad', 'bad', 'bad', 'bad']} steps={['u', 'd', 'u']} size={SZ} start={s(4, 0.08)} stepStart={s(4, 0.12)} end={s(4, 0.34)} />
        <TileRow x={500} y={190} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={SZ} start={s(4, 0.36)} stepStart={s(4, 0.4)} />
        <TextRow x={960} y={345} start={s(4, 0.42)} size={56} color={GRN} w={1400} align="center">
          the order is forced
        </TextRow>
        {[
          { d: '1', n: 'one' },
          { d: '2', n: 'two' },
          { d: '4', n: 'one' },
        ].map((e, i) => (
          <Chip key={e.d} x={330 + i * 420} y={490} start={s(4, 0.62 + i * 0.1)} color={VIO} size={56} pad={34}>
            <span>{e.d}:</span>
            <span>{e.n}</span>
          </Chip>
        ))}
        <TextRow x={960} y={640} start={s(4, 0.8)} size={50} color={MUTED} w={1400} align="center">
          how many of each digit
        </TextRow>
      </WinD>
    </>
  );
};

// ---------- dots and boxes ----------
const BX0 = 100;
const BPITCH = 170;
const BW = 140;
const BY = 230;
const BH = 150;
const bcx = (i: number) => BX0 + i * BPITCH + BW / 2;
const SX0 = 265;
const SPITCH = 110;
const scx = (k: number) => SX0 + k * SPITCH + SPITCH / 2;
const SYM = ['|', '•', '|', '•', '•', '|', '|', '•', '|', '|', '|', '|', '|'];

const Dots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  // four dots: hover spots and landing spots
  const hover: [number, number][] = [
    [780, 165],
    [880, 165],
    [980, 165],
    [1080, 165],
  ];
  const land: [number, number][] = [
    [bcx(1), BY + BH / 2],
    [bcx(2) - 34, BY + BH / 2],
    [bcx(2) + 34, BY + BH / 2],
    [bcx(4), BY + BH / 2],
  ];
  const landT = [s(1, 0.12), s(1, 0.26), s(1, 0.34), s(1, 0.46)];
  const boxO = fadeTo(f, s(2, 0.5), 0, 14);
  const symO = ease(f, s(2, 0.62), 12) * fadeTo(f, s(5, 0.0), 0, 12);
  const outO = fadeTo(f, s(5, 0.0), 0, 12);
  const wallO = ease(f, s(2, 0.08), 12);
  const mv = ease(f, s(2, 0.5), 20);
  const lerp = (a: number, b: number) => a + (b - a) * mv;
  const wallK = SYM.map((c, k) => (c === '|' ? k : -1)).filter((k) => k >= 0);
  const dotK = SYM.map((c, k) => (c === '•' ? k : -1)).filter((k) => k >= 0);
  const eq3 = ease(f, s(3, 0.0), 8);
  void eq3;
  return (
    <>
      <Stage>
        {/* boxes */}
        <g opacity={boxO * ease(f, s(0, 0.1), 14)}>
          {range(10).map((i) => (
            <g key={i}>
              <rect x={BX0 + i * BPITCH} y={BY} width={BW} height={BH} rx={22} fill={C.card} stroke="#c9cfdd" strokeWidth={5} />
              <text x={bcx(i)} y={BY + BH + 52} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={58} fill={VIO}>
                {i}
              </text>
            </g>
          ))}
        </g>
        {/* four dots */}
        <g opacity={outO}>
          {range(4).map((i) => {
            const pp = pop(f, s(0, 0.55 + i * 0.07));
            const lp = ease(f, landT[i], 14);
            const x0 = hover[i][0] + (land[i][0] - hover[i][0]) * lp;
            const y = hover[i][1] + (land[i][1] - hover[i][1]) * lp;
            const x = lerp(x0, scx(dotK[i]));
            const r = lerp(26, 30);
            return pp > 0 ? <circle key={i} cx={x} cy={y} r={r * Math.min(1.1, pp)} fill={GRN} /> : null;
          })}
          {/* nine walls between the ten boxes, then they slide into the row */}
          {wallK.map((k, i) => (
            <rect key={k} x={lerp(BX0 + (i + 1) * BPITCH - (BPITCH - BW) / 2, scx(k)) - 8} y={BY + 10} width={16} height={BH - 20} rx={8} fill={VIO} opacity={wallO} />
          ))}
        </g>
        {/* symbol row */}
        <g opacity={symO}>
          {SYM.map((c, k) => (
            <g key={k}>
              <text x={scx(k)} y={BY + BH + 52} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={50} fill={MUTED}>
                {k + 1}
              </text>
            </g>
          ))}
        </g>
      </Stage>
      <WinD from={s(1, 0.5)} to={s(2, 0.05)}>
        <TileRow x={705} y={540} digits={['1', '2', '2', '4']} size={96} start={s(1, 0.55)} />
      </WinD>
      <Chip x={960} y={510} start={s(2, 0.65)} end={s(3, 0.05)} color={GRN} size={58} pad={40} cx>
        4 dots + 9 dividers = 13 spots
      </Chip>
      {/* L3: choices in order */}
      <WinD from={s(3, 0.05)} to={s(5, 0.0)}>
        <Eq x={300} y={520} size={80} parts={[
          { tex: '13', start: s(3, 0.3) },
          { tex: '\\times \\ 12', start: s(3, 0.5) },
          { tex: '\\times \\ 11', start: s(3, 0.68) },
          { tex: '\\times \\ 10', start: s(3, 0.83) },
        ]} />
        <TextRow x={1180} y={535} start={s(3, 0.86)} size={52} color={MUTED}>
          in order
        </TextRow>
        <TexAt x={300} y={650} tex="\div \ (4 \times 3 \times 2 \times 1) = \div \ 24" start={s(4, 0.45)} size={76} color={VIO} />
        <TextRow x={300} y={755} start={s(4, 0.7)} size={46} color={MUTED}>
          same 4 spots, in 24 different orders
        </TextRow>
      </WinD>
      {/* L5: cancel */}
      <WinD from={s(5, 0.05)} to={s(6, 0.0)}>
        <TexAt x={380} y={190} tex="\dfrac{13 \times 12 \times 11 \times 10}{4 \times 3 \times 2 \times 1}" start={s(5, 0.08)} end={s(5, 0.28)} size={80} />
        <TexAt x={380} y={190} tex="\dfrac{13 \times \cancel{12} \times 11 \times 10}{\cancel{4 \times 3} \times 2 \times 1}" start={s(5, 0.3)} end={s(5, 0.5)} size={80} />
        <TexAt x={380} y={190} tex="\dfrac{13 \times \cancel{12} \times 11 \times \overset{5}{\cancel{10}}}{\cancel{4 \times 3} \times \cancel{2} \times 1}" start={s(5, 0.52)} size={80} />
        <TexAt x={380} y={480} tex="= \ 13 \times 11 \times 5" start={s(5, 0.68)} size={84} />
        <TexAt x={380} y={620} tex="= \ 715" start={s(5, 0.84)} size={96} color={VIO} />
      </WinD>
      {/* L6: zero string */}
      <WinD from={s(6, 0.05)} to={s(7, 0.0)}>
        <TileRow x={300} y={210} digits={['0', '0', '0', '0']} kinds={['bad', 'bad', 'bad', 'bad']} size={100} start={s(6, 0.08)} />
        <XMark x={950} y={265} start={s(6, 0.2)} s={30} />
        <TextRow x={1020} y={235} start={s(6, 0.22)} size={54} color={RED}>
          0 is not positive
        </TextRow>
        <TexAt x={300} y={470} tex="715 - 1 = 714" start={s(6, 0.6)} size={110} color={OK} />
        <TickMark x={1280} y={540} start={s(6, 0.72)} s={40} />
      </WinD>
      {/* L7: when to pick this */}
      <WinD from={s(7, 0.05)}>
        <Chip x={960} y={200} start={s(7, 0.08)} color={GRN} size={54} pad={36} cx>
          long numbers: one calculation, every length
        </Chip>
        <Chip x={960} y={400} start={s(8, 0.1)} color={VIO} size={110} pad={70} cx solid>
          stars and bars
        </Chip>
        <div style={{ position: 'absolute', left: 560, top: 600, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800, ...fadeUp(f, s(8, 0.4)) }}>
          <svg width={60} height={60}><circle cx={30} cy={30} r={26} fill={GRN} /></svg>
          <span>stars</span>
        </div>
        <div style={{ position: 'absolute', left: 1100, top: 600, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800, ...fadeUp(f, s(8, 0.55)) }}>
          <svg width={30} height={80}><rect x={5} y={0} width={20} height={80} rx={10} fill={VIO} /></svg>
          <span>bars</span>
        </div>
      </WinD>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; start: number; head: React.ReactNode; children: React.ReactNode }> = ({ x, y, w, h, letter, start, head, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '18px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', right: 22, top: 18, fontSize: 70, fontWeight: 900, color: RED, lineHeight: 1 }}>✗</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 38, fontWeight: 900, color: MUTED }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 14, padding: '2px 18px', fontSize: 44 }}>{letter}</span>
        <span style={{ color: C.ink, fontSize: 70, fontWeight: 900 }}>{head}</span>
      </div>
      {children}
    </div>
  );
};

const LenChips: React.FC<{ crossed: number[]; lit: number[] }> = ({ crossed, lit }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8 }}>
    {[1, 2, 3, 4].map((n) => {
      const x = crossed.includes(n);
      const l = lit.includes(n);
      return (
        <div key={n} style={{ width: 84, height: 74, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${l ? GRN : x ? RED : C.line}`, background: l ? 'rgba(12,194,129,0.14)' : '#fff', color: l ? GRN : x ? RED : MUTED, textDecoration: x ? 'line-through' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>
          {n}
        </div>
      );
    })}
    <span style={{ fontSize: 42, fontWeight: 800, color: MUTED, marginLeft: 8 }}>digits</span>
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const CWd = 840;
  return (
    <>
      <WinD from={s(0, 0.0)} to={s(4, 0.0)}>
        <TrapCard x={80} y={150} w={CWd} h={230} letter="A" start={s(0, 0.05)} head="495">
          <LenChips crossed={[1, 2, 3]} lit={[4]} />
        </TrapCard>
        <TrapCard x={1000} y={150} w={CWd} h={230} letter="B" start={s(1, 0.05)} head="669 = 714 − 45">
          <LenChips crossed={[2]} lit={[1, 3, 4]} />
        </TrapCard>
        <TrapCard x={80} y={410} w={CWd} h={380} letter="D" start={s(2, 0.05)} head="715 = 714 + 1">
          <div style={{ marginTop: 40, opacity: ease(f, s(2, 0.45), 10) }}>
            <TileRow digits={['0', '0', '0', '0']} kinds={['bad', 'bad', 'bad', 'bad']} size={84} />
          </div>
        </TrapCard>
        <TrapCard x={1000} y={410} w={CWd} h={380} letter="E" start={s(3, 0.05)} head="1001">
          <div style={{ fontSize: 46, fontWeight: 800, color: VIO, marginTop: 4, opacity: ease(f, s(3, 0.35), 10) }}>4 dots + 10 dividers = 14 spots</div>
          <div style={{ marginTop: 10, opacity: ease(f, s(3, 0.6), 10) }}>
            <Tex tex="\dfrac{14 \times 13 \times 12 \times 11}{4 \times 3 \times 2 \times 1} = 1001" size={50} />
          </div>
        </TrapCard>
      </WinD>
      {/* L4: nine walls */}
      <WinD from={s(4, 0.02)} to={s(5, 0.0)}>
        <Stage>
          {range(10).map((i) => (
            <rect key={i} x={BX0 + i * BPITCH} y={430} width={BW} height={BH} rx={22} fill={C.card} stroke="#c9cfdd" strokeWidth={5} />
          ))}
          {range(9).map((i) => {
            const x = BX0 + i * BPITCH + BW + (BPITCH - BW) / 2;
            const p = ease(f, s(4, 0.3 + i * 0.05), 8);
            return (
              <g key={i} opacity={p}>
                <rect x={x - 8} y={415} width={16} height={BH + 30} rx={8} fill={VIO} />
                <text x={x} y={385} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={54} fill={VIO}>
                  {i + 1}
                </text>
              </g>
            );
          })}
          <g opacity={ease(f, s(4, 0.78), 10)}>
            <rect x={BX0 + 9 * BPITCH + BW + 15 - 8} y={415} width={16} height={BH + 30} rx={8} fill={VIO} opacity={0.35} />
            <text x={BX0 + 9 * BPITCH + BW + 15} y={385} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={54} fill={RED}>
              10
            </text>
          </g>
        </Stage>
        <XMark x={BX0 + 9 * BPITCH + BW + 15} y={680} start={s(4, 0.82)} s={30} />
        <TextRow x={960} y={720} start={s(4, 0.45)} size={52} color={MUTED} w={1600} align="center">
          ten boxes, nine walls between them
        </TextRow>
      </WinD>
      <WinD from={s(5, 0.05)}>
        <Chip x={960} y={330} start={s(5, 0.1)} color={GRN} size={64} pad={50} cx>
          check the edges
        </Chip>
        <TextRow x={960} y={500} start={s(5, 0.45)} size={60} color={C.ink} w={1600} align="center">
          is every string we counted allowed?
        </TextRow>
      </WinD>
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ y?: number; start?: number; size?: number }> = ({ y = 260, start = 0, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, background: C.card, borderRadius: 30, padding: '36px 50px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center', ...fadeUp(f, start) }}>
      Digits never decrease. How many positive whole numbers are <span style={{ color: GRN, fontWeight: 900 }}>below 100,000</span>?
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <VariantCard y={340} start={s(0, 0.1)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard y={160} start={-30} size={46} />
    <Countdown scene={scene} seconds={5} x={960} y={650} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const end = at(scene, 3, 0.95);
  return (
    <>
      <WinD from={s(0, 0.05)} to={s(1, 0.0)}>
        <Chip x={960} y={200} start={s(0, 0.15)} color={GRN} size={58} pad={40} cx>
          5 dots + 9 dividers = 14 spots
        </Chip>
        <TileRow x={640} y={420} digits={['0', '0', '0', '0', '7']} kinds={['pad', 'pad', 'pad', 'pad', 'd']} size={96} start={s(0, 0.6)} />
      </WinD>
      <WinD from={s(1, 0.05)}>
        <TexAt x={320} y={190} tex="\dfrac{14 \times 13 \times 12 \times 11 \times 10}{5 \times 4 \times 3 \times 2 \times 1}" start={s(1, 0.12)} end={s(2, 0.12)} size={86} />
        <TexAt x={320} y={190} tex="\dfrac{14 \times 13 \times \cancel{12} \times 11 \times \cancel{10}}{5 \times \cancel{4 \times 3} \times \cancel{2} \times 1}" start={s(2, 0.14)} end={s(3, 0.0)} size={86} />
        <TexAt x={320} y={500} tex="= \ 14 \times 13 \times 11 = 2002" start={s(2, 0.72)} end={s(3, 0.0)} size={86} />
      </WinD>
      <WinD from={s(3, 0.05)}>
        <TileRow x={500} y={190} digits={['0', '0', '0', '0', '0']} kinds={['bad', 'bad', 'bad', 'bad', 'bad']} size={100} start={s(3, 0.08)} />
        <XMark x={1300} y={245} start={s(3, 0.22)} s={30} />
        <TexAt x={230} y={470} tex="2002 - 1 = 2001" start={s(3, 0.5)} size={104} color={OK} />
        <Confetti x={1560} y={560} start={end} seed={11} />
        <Badge x={1560} y={560} value="2001" start={end} size={74} />
      </WinD>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const steps = ['pad with zeros', 'dots & dividers', 'remove the all-zero string'];
  return (
    <>
      <WinD from={s(0, 0.05)}>
        <div style={{ position: 'absolute', left: 170, top: 170, width: 1580, background: C.card, borderRadius: 28, padding: '24px 46px', borderLeft: `14px solid ${GRN}`, fontSize: 56, fontWeight: 900, color: GRN, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(0, 0.1)) }}>
          how many of each digit
        </div>
        <TileRow x={240} y={400} digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={96} start={s(0, 0.35)} stepStart={s(0, 0.45)} />
        <Stage>
          <path d="M 880 470 h 70 M 925 446 l 25 24 l -25 24 M 905 446 l -25 24 l 25 24" stroke={MUTED} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s(0, 0.55), 10)} />
          {[
            { d: '1', n: 1 },
            { d: '2', n: 2 },
            { d: '4', n: 1 },
          ].map((e, i) => {
            const cx = 1100 + i * 260;
            const p = ease(f, s(0, 0.6 + i * 0.1), 12);
            return (
              <g key={i} opacity={p}>
                <rect x={cx - 100} y={410} width={200} height={130} rx={22} fill={C.card} stroke="#c9cfdd" strokeWidth={5} />
                {range(e.n).map((k) => (
                  <circle key={k} cx={cx + (k - (e.n - 1) / 2) * 62} cy={475} r={24} fill={GRN} />
                ))}
                <text x={cx} y={595} textAnchor="middle" fontFamily={DIGITS_FONT} fontWeight={900} fontSize={56} fill={VIO}>
                  {e.d}
                </text>
              </g>
            );
          })}
        </Stage>
      </WinD>
      <WinD from={s(1, 0.05)} to={s(2, 0.0)}>
        <div style={{ position: 'absolute', left: 0, top: 660, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36 }}>
          {steps.map((tx, i) => (
            <div key={tx} style={{ ...fadeUp(f, s(1, 0.12 + i * 0.25), 10), border: `5px solid ${i === 2 ? RED : i === 1 ? GRN : VIO}`, color: i === 2 ? RED : i === 1 ? GRN : VIO, background: C.card, borderRadius: 999, padding: '4px 26px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
              {i + 1}. {tx}
            </div>
          ))}
        </div>
      </WinD>
      <SignOff start={at(scene, 2, 0.1)} text="Sort, stack, count!" />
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
  pad: PadScene,
  dots: Dots,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): digit tiles with step markers + the dots-and-dividers strip. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Think it’s', <span key="n" style={{ color: RED }}>495?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <TileRow digits={['1', '2', '2', '4']} steps={['u', '=', 'u']} size={104} start={-99} stepStart={-99} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
        <TileRow digits={["7"]} size={84} start={-99} />
        <svg width={470} height={110} viewBox="0 0 470 110">
          {SYM.map((c, k) => (c === '|' ? <rect key={k} x={k * 36 + 10} y={10} width={12} height={90} rx={6} fill={VIO} /> : <circle key={k} cx={k * 36 + 16} cy={55} r={17} fill={GRN} />))}
        </svg>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void Sequence;
