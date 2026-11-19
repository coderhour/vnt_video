import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { WORDS } from './words';

export const SLUG = '2026-11-18-ones-and-twos-list';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // digit 1 (and 4)
const VIO = C.violet; // digit 2 (and 7)
const OK = C.green;
const RED = C.red;
const BLUE = C.blue;
const MUTED = C.muted;
const DIGITS_FONT = 'Nunito, sans-serif';
const CHOICES = ['211211', '211212', '211221', '211222', '2211211'];

/** Frame (scene-relative) where the k-th occurrence of `word` starts in line i; falls back to mid-line. */
const wf = (scene: Scene, i: number, word: string, k = 0, off = 0) => {
  const arr = WORDS[`${scene.id}:${i}`] ?? [];
  let n = 0;
  for (const [w, f] of arr) {
    if (w === word) {
      if (n === k) return scene.lines[i].from + f + off;
      n++;
    }
  }
  return at(scene, i, 0.5);
};

// ---------- small helpers ----------
const WinD: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 800, top: y, width: 1600, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  const left = w && align === 'center' ? x - w / 2 : w && align === 'right' ? x - w : x;
  return (
    <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)` }}>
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

/** Answer badge: pops at `start`, chime plays at `chime` (the END of the spoken line). */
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
type Mode = 'ab' | 'bin'; // ab: 1/4 green, 2/7 violet. bin: 0 grey, 1 blue.
const tileCol = (d: string, mode: Mode) => {
  if (mode === 'bin') return d === '1' ? BLUE : '#9aa1b2';
  return d === '1' || d === '4' ? GRN : d === '2' || d === '7' ? VIO : C.ink;
};
const tw = (size: number) => Math.round(size * 0.82);
const tgap = (size: number) => Math.max(5, Math.round(size * 0.11));
const numW = (n: number, size: number) => n * tw(size) + (n - 1) * tgap(size);

/** A number as a row of digit tiles: 1 green, 2 violet. '_' is an empty slot. `per` staggers digits. */
const Num: React.FC<{ x?: number; y?: number; digits: string; size?: number; start?: number; end?: number; mode?: Mode; per?: number; bad?: boolean; dim?: boolean; strike?: boolean; o?: number }> = ({ x, y, digits, size = 80, start = 0, end, mode = 'ab', per = 0, bad = false, dim = false, strike = false, o = 1 }) => {
  const f = useCurrentFrame();
  const g = tgap(size);
  const base = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * o * (dim ? 0.45 : 1);
  return (
    <div style={{ position: x === undefined ? 'relative' : 'absolute', left: x, top: y, display: 'flex', gap: g, alignItems: 'center', opacity: per ? 1 : base, transform: per ? undefined : `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      {digits.split('').map((d, i) => {
        const col = bad ? RED : tileCol(d, mode);
        const blank = d === '_';
        const p = per ? ease(f, start + i * per, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * o : 1;
        return (
          <div key={i} style={{ width: tw(size), height: Math.round(size * 1.08), boxSizing: 'border-box', borderRadius: size * 0.2, background: blank ? 'transparent' : `${col}22`, border: `${Math.max(3, Math.round(size * 0.055))}px ${blank ? 'dashed' : 'solid'} ${blank ? MUTED : col}`, color: col, fontFamily: DIGITS_FONT, fontWeight: 900, fontSize: size * 0.68, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, textDecoration: strike ? 'line-through' : 'none', transform: per ? `translateY(${(1 - p) * 14}px)` : undefined }}>
            {blank ? '' : d}
          </div>
        );
      })}
    </div>
  );
};

const Arrow: React.FC<{ x: number; y: number; start: number; color?: string; w?: number; end?: number }> = ({ x, y, start, color = MUTED, w = 70, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <svg width={w} height={50} style={{ position: 'absolute', left: x, top: y, opacity: p }}>
      <path d={`M 6 25 H ${w - 8} M ${w - 28} 7 L ${w - 8} 25 L ${w - 28} 43`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- question card + choices ----------
const ColMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};

type QSpec = { lead: string; items: string[]; tail: [string, string, string]; mode: Mode };
const Q1: QSpec = { lead: 'Here is a list of every positive whole number whose digits are all 1s and 2s, in increasing order:', items: ['1', '2', '11', '12', '21', '22', '111'], tail: ['What is the ', '100th', ' number in the list?'], mode: 'ab' };
const Q2: QSpec = { lead: 'Now the list uses only 4s and 7s:', items: ['4', '7', '44', '47', '74'], tail: ['What is the ', '50th', ' number in this list?'], mode: 'ab' };

const QCard: React.FC<{ q: QSpec; x: number; y: number; w: number; size?: number; tile?: number; start?: number; mark?: number; hl?: number[]; o?: number; itemsAt?: number[] }> = ({ q, x, y, w, size = 44, tile = 60, start = 0, mark = -999, hl = [], o = 1, itemsAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <div>{q.lead}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '12px 0', flexWrap: 'nowrap' }}>
        {q.items.map((it, i) => {
          const r = ease(f, hl[i] ?? 99999, 8);
          const sh = itemsAt ? ease(f, itemsAt[i], 10) : 1;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: sh }}>
              <div style={{ padding: 6, borderRadius: 18, background: r > 0.05 ? `rgba(12,194,129,${0.2 * r})` : 'transparent', outline: r > 0.05 ? `${Math.round(4 * r)}px solid ${GRN}` : 'none', transform: `scale(${1 + 0.06 * r})` }}>
                <Num digits={it} size={tile} mode={q.mode} start={-99} />
              </div>
              <span style={{ fontSize: size, fontWeight: 800, color: MUTED }}>,</span>
            </div>
          );
        })}
        <span style={{ fontSize: size + 10, fontWeight: 800, color: MUTED }}>…</span>
      </div>
      <div>
        {q.tail[0]}
        <ColMark on={mark}>{q.tail[1]}</ColMark>
        {q.tail[2]}
      </div>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; w?: number; o?: number }> = ({ x, y, start, pulse, size = 52, w, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20, opacity: o }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, fontFamily: DIGITS_FONT, boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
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
const CY = 500;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const list = ['1', '2', '11', '12', '21', '22', '111'];
  const total = list.reduce((a, d) => a + numW(d.length, 76), 0) + (list.length - 1) * 38 + 70;
  const x0 = (1920 - total) / 2;
  let cx = x0;
  return (
    <>
      {list.map((d, i) => {
        const x = cx;
        cx += numW(d.length, 76) + 38;
        return <Num key={i} x={x} y={190} digits={d} size={76} start={-30} />;
      })}
      <TextRow x={cx - 18} y={196} start={-30} size={80} color={MUTED}>…</TextRow>
      <TextRow x={960} y={400} start={wf(scene, 0, 'number', 0, -4)} size={190} color={VIO} weight={900} w={1500} align="center">#100 = ?</TextRow>
      <Chip x={960} y={680} start={wf(scene, 0, 'twos', 0, 0)} color={GRN} size={64} pad={44} cx>
        <span>only 1s and 2s</span>
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const it = ['one', 'two', 'eleven', 'twelve', 'twenty', 'twenty', 'hundred'];
  const occ = [0, 0, 0, 0, 0, 1, 0];
  const hl = it.map((w, i) => wf(scene, 1, w, occ[i], -3));
  return (
    <>
      <QCard q={Q1} x={QX} y={QY} w={QW} start={-30} mark={s(2, 0.3)} hl={hl} />
      <ChoiceRow x={QX} y={CY} start={(i) => 6 + i * 3} pulse={(i) => wf(scene, 2, 'choices', 0, 0) + i * 0} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard q={Q1} x={QX} y={QY} w={QW} start={-30} mark={wf(scene, 1, 'hundred', 0, -4)} />
      <ChoiceRow x={QX} y={CY} start={() => -30} />
      <Chip x={960} y={640} start={wf(scene, 1, 'writing', 0, 0)} end={wf(scene, 1, 'let\'s', 0, -2)} color={RED} size={54} pad={40} cx>
        <span>write all 100 numbers?</span>
      </Chip>
      <Chip x={960} y={640} start={wf(scene, 1, 'count', 0, 0)} color={GRN} size={58} pad={44} cx solid>
        <span>count in chunks</span>
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard q={Q1} x={80} y={150} w={1160} size={36} tile={46} start={-30} />
    <ChoiceRow x={80} y={560} start={() => 4} size={46} w={1180} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const ROWS = [
  { lab: '1 digit', n: 2, eq: '= 2', key: 'one' },
  { lab: '2 digits', n: 4, eq: '2 × 2 = 4', key: 'two' },
  { lab: '3 digits', n: 8, eq: '2 × 2 × 2 = 8', key: 'three' },
  { lab: '4 digits', n: 16, eq: 'double: 16', key: 'sixteen' },
  { lab: '5 digits', n: 32, eq: 'double: 32', key: 'thirty' },
];
const RY = (r: number) => 190 + r * 106;

const Lengths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rowT = [wf(scene, 1, 'one', 0, 0), wf(scene, 2, 'two', 0, 0), wf(scene, 2, 'eight', 0, -6), wf(scene, 2, 'sixteen', 0, -6), wf(scene, 2, 'thirty', 0, -6)];
  return (
    <>
      <TextRow x={80} y={150} start={s(0, 0.05)} size={44} color={MUTED}>digits</TextRow>
      <TextRow x={1230} y={150} start={s(0, 0.05)} size={44} color={MUTED}>how many</TextRow>
      {ROWS.map((r, i) => {
        const t = rowT[i];
        const p = ease(f, t, 12);
        return (
          <div key={i}>
            <TextRow x={80} y={RY(i) + 8} start={t} size={52} color={C.ink} w={250}>{r.lab}</TextRow>
            <div style={{ position: 'absolute', left: 1230, top: RY(i) + 6, width: Math.max(26, r.n * 15), height: 62, borderRadius: 18, background: GRN, opacity: 0.85 * p, transformOrigin: 'left center', transform: `scaleX(${p})` }} />
            <TextRow x={1230 + Math.max(26, r.n * 15) + 20} y={RY(i) + 8} start={t + 8} size={56} color={GRN} weight={900}>{r.n}</TextRow>
          </div>
        );
      })}
      <Num x={340} y={RY(0) + 2} digits="1" size={68} start={wf(scene, 1, 'one', 0, 0)} />
      <Num x={410} y={RY(0) + 2} digits="2" size={68} start={wf(scene, 1, 'two', 0, 0)} />
      <TextRow x={540} y={RY(0) + 8} start={wf(scene, 1, 'two', 1, 0)} size={52} color={C.ink}>= 2</TextRow>
      {['11', '12', '21', '22'].map((d, i) => (
        <Num key={d} x={340 + i * 150} y={RY(1) + 2} digits={d} size={68} start={wf(scene, 2, 'two', 0, 0) + i * 5} />
      ))}
      <TextRow x={340 + 4 * 150 + 10} y={RY(1) + 8} start={wf(scene, 2, 'four', 0, -2)} size={52} color={C.ink}>2 × 2 = 4</TextRow>
      <TextRow x={340} y={RY(2) + 8} start={wf(scene, 2, 'eight', 0, -6)} size={52} color={C.ink}>2 × 2 × 2 = 8</TextRow>
      <TextRow x={340} y={RY(3) + 8} start={wf(scene, 2, 'doubles', 0, 0)} size={52} color={VIO}>doubles</TextRow>
      <TextRow x={340} y={RY(4) + 8} start={wf(scene, 2, 'sixteen', 0, 0)} size={52} color={VIO}>doubles</TextRow>
      <WinD from={wf(scene, 3, 'two', 0, -2)}>
        <Chip x={80} y={RY(5) + 12} start={wf(scene, 3, 'two', 0, -2)} color={GRN} size={56} pad={34}>
          <span>2 + 4 + 8 + 16 + 32 = 62</span>
        </Chip>
        <TextRow x={1230} y={RY(5) + 22} start={wf(scene, 3, 'up', 0, -2)} size={48} color={MUTED}>up to 5 digits</TextRow>
      </WinD>
    </>
  );
};

const RX0 = 150;
const RU = 12.86; // px per position, not shown as numbers
const px = (n: number) => RX0 + n * RU;

const SixDigits: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const b1 = ease(f, wf(scene, 0, 'six', 0, -4), 14);
  const b2 = ease(f, wf(scene, 0, 'ones', 0, 0), 14);
  const b3 = ease(f, wf(scene, 3, 'smallest', 0, 0), 14);
  const bar = (x0: number, x1: number, col: string, p: number, h = 90) => (
    <div style={{ position: 'absolute', left: x0, top: 230, width: (x1 - x0) * p, height: h, borderRadius: 16, background: `${col}33`, border: `5px solid ${col}`, boxSizing: 'border-box', opacity: p }} />
  );
  return (
    <>
      {bar(px(0), px(62) - 6, '#9aa1b2', ease(f, s(0, 0.02), 14))}
      <TextRow x={(px(0) + px(62)) / 2} y={252} start={s(0, 0.05)} size={46} color={MUTED} w={700} align="center">up to 5 digits</TextRow>
      <TextRow x={px(62) - 3} y={330} start={wf(scene, 0, 'sixty', 0, 0)} size={52} color={C.ink} w={200} align="center">62</TextRow>
      {bar(px(62) + 2, px(94), GRN, b2)}
      {bar(px(94) + 2, px(126), VIO, b3)}
      <TextRow x={(px(62) + px(94)) / 2} y={252} start={wf(scene, 0, 'ones', 0, 6)} size={46} color={GRN} w={420} align="center">starts with 1</TextRow>
      <TextRow x={(px(94) + px(126)) / 2 + 4} y={252} start={wf(scene, 3, 'starting', 0, 4)} size={46} color={VIO} w={420} align="center">starts with 2</TextRow>
      <TextRow x={px(62) + 10} y={170} start={wf(scene, 0, 'six', 0, -4)} size={44} color={MUTED}>6 digits</TextRow>
      <div style={{ position: 'absolute', left: px(62) - 2, top: 215, width: 4, height: 120, background: C.ink, opacity: b1 }} />
      <WinD from={s(1, 0.02)} to={s(2, 0.0)}>
        <Num x={460} y={480} digits="1_____" size={84} start={s(1, 0.05)} />
        <TextRow x={460} y={380} start={wf(scene, 1, 'after', 0, 0)} size={46} color={MUTED}>each blank: 1 or 2</TextRow>
        <TexAt x={1060} y={485} tex="2 \times 2 \times 2 \times 2 \times 2 = 32" start={wf(scene, 1, 'two', 0, 6)} size={60} />
      </WinD>
      <WinD from={s(2, 0.02)} to={s(3, 0.0)}>
        <TexAt x={560} y={480} tex="62 + 32 = 94" start={wf(scene, 2, 'sixty', 0, 0)} size={84} />
      </WinD>
      <WinD from={wf(scene, 2, 'ninety', 0, 0)}>
        <Chip x={px(94) - 130} y={350} start={wf(scene, 2, 'ninety', 0, 0)} color={GRN} size={48} pad={22}>
          <span>#94</span>
        </Chip>
      </WinD>
      <WinD from={wf(scene, 3, 'number', 0, 0)}>
        <Chip x={px(94) + 18} y={350} start={wf(scene, 3, 'ninety', 0, 0)} color={VIO} size={48} pad={22}>
          <span>#95</span>
        </Chip>
        <Num x={560} y={600} digits="211111" size={90} start={wf(scene, 3, 'two', 1, 0)} per={9} />
      </WinD>
    </>
  );
};

const LY = (k: number) => 250 + k * 96;

const ListScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rows = ['211111', '211112', '211121', '211122', '211211', '211212'];
  const rowT = [wf(scene, 1, 'two', 0, -2), wf(scene, 1, 'two', 1, -2), wf(scene, 1, 'two', 2, -2), wf(scene, 1, 'two', 3, -2), wf(scene, 2, 'two', 0, -2), wf(scene, 3, 'two', 0, -2)];
  const labT = [wf(scene, 2, 'ninety', 0, 0), wf(scene, 2, 'ninety', 0, 6), wf(scene, 2, 'ninety', 0, 12), wf(scene, 2, 'eight', 0, 0), wf(scene, 2, 'ninety', 1, 0), wf(scene, 3, 'hundred', 0, 0)];
  const lab = ['#95', '#96', '#97', '#98', '#99', '#100'];
  const end = wf(scene, 3, 'b', 0, 14);
  const rv = wf(scene, 3, 'choice', 0, -6);
  const ring = ease(f, rv, 10);
  return (
    <>
      <Chip x={960} y={150} start={s(0, 0.05)} color={GRN} size={50} pad={36} cx>
        <span>#95 to #100 = 6 numbers</span>
      </Chip>
      {rows.map((r, k) => (
        <div key={r}>
          <TextRow x={640} y={LY(k) + 8} start={labT[k]} size={52} color={k === 5 ? OK : MUTED} w={160} align="right">{lab[k]}</TextRow>
          <Num x={700} y={LY(k)} digits={r} size={72} start={rowT[k]} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 676, top: LY(5) - 10, width: 440, height: 100, borderRadius: 24, border: `8px solid ${OK}`, opacity: ring, boxSizing: 'border-box' }} />
      <Confetti x={1500} y={520} start={rv} seed={5} />
      <Badge x={1500} y={520} value="B" start={rv} chime={end} size={150} />
      <Chip x={1170} y={LY(5) + 2} start={rv} color={OK} size={48} solid>
        <span>Choice B</span>
      </Chip>
    </>
  );
};

// ---------- solution 2: binary ----------
const SX0 = 1030;
const SW = 112;
const VALS = [64, 32, 16, 8, 4, 2, 1];
const Strip: React.FC<{ revealAt: number[]; lit: { cell: number; from: number; to?: number }[]; bits?: { text: string; from: number }; per?: number }> = ({ revealAt, lit, bits }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, i) => {
        const p = ease(f, revealAt[i], 12);
        const l = lit.filter((x) => x.cell === i).reduce((a, x) => Math.max(a, ease(f, x.from, 10) * (x.to !== undefined ? fadeTo(f, x.to, 0, 10) : 1)), 0);
        return (
          <div key={i} style={{ position: 'absolute', left: SX0 + i * SW, top: 200, width: SW - 8, height: 96, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${l > 0.1 ? OK : C.line}`, background: l > 0.1 ? `rgba(33,196,93,${0.15 + 0.2 * l})` : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: l > 0.1 ? OK : C.ink, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
            {v}
          </div>
        );
      })}
      {bits &&
        bits.text.split('').map((d, i) => {
          const p = ease(f, bits.from + i * 7, 10);
          return (
            <div key={i} style={{ position: 'absolute', left: SX0 + i * SW, top: 306, width: SW - 8, textAlign: 'center', fontSize: 62, fontWeight: 900, fontFamily: DIGITS_FONT, color: d === '1' ? BLUE : '#9aa1b2', opacity: p }}>
              {d}
            </div>
          );
        })}
    </>
  );
};

const CodeRow: React.FC<{ y: number; pos: string; list: string; sw: string; front: string; val: string; t: number[]; end?: number; ring?: number }> = ({ y, pos, list, sw, front, val, t, end, ring }) => {
  const f = useCurrentFrame();
  const r = ring !== undefined ? ease(f, ring, 10) : 0;
  const S = 64;
  return (
    <>
      <div style={{ position: 'absolute', left: 40, top: y - 14, width: 900, height: 92, borderRadius: 22, border: `6px solid ${GRN}`, opacity: r * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), boxSizing: 'border-box', background: C.primarySoft }} />
      <TextRow x={160} y={y + 6} start={t[0]} end={end} size={50} color={MUTED} w={100} align="right">{pos}</TextRow>
      <Num x={190} y={y} digits={list} size={S} start={t[0]} end={end} />
      <Arrow x={320} y={y + 4} start={t[1]} end={end} w={60} />
      <Num x={400} y={y} digits={sw} size={S} start={t[1]} end={end} mode="bin" />
      <Arrow x={530} y={y + 4} start={t[2]} end={end} w={60} />
      <Num x={610} y={y} digits={front} size={S} start={t[2]} end={end} mode="bin" />
      <TextRow x={800} y={y + 6} start={t[3]} end={end} size={58} color={OK}>= {val}</TextRow>
    </>
  );
};

const Binary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rev = ['one', 'two', 'four', 'eight', 'sixteen', 'thirty', 'sixty'].map((w, i) => wf(scene, 1, w, 0, -4)).reverse();
  const A_END = s(7, 0.0); // phase A fades
  const lit = [
    { cell: 5, from: wf(scene, 3, 'two', 0, 0), to: s(4, 0.0) },
    { cell: 4, from: wf(scene, 4, 'five', 0, 0), to: s(5, 0.0) },
    { cell: 6, from: wf(scene, 4, 'five', 0, 4), to: s(5, 0.0) },
    { cell: 0, from: wf(scene, 7, 'sixty', 0, 0) },
    { cell: 1, from: wf(scene, 7, 'thirty', 0, 0) },
    { cell: 4, from: wf(scene, 7, 'four', 1, 0) },
    { cell: 6, from: wf(scene, 7, 'one', 2, 0) },
  ];
  return (
    <>
      <Chip x={60} y={160} start={wf(scene, 0, 'zeros', 0, -6)} color={BLUE} size={48} pad={30}>
        <span>binary: only 0s and 1s</span>
      </Chip>
      <Strip revealAt={rev} lit={lit} bits={{ text: '1100101', from: wf(scene, 8, 'one', 0, 0) }} />
      {/* rule card */}
      <WinD from={s(2, 0.05)} to={A_END}>
        <div style={{ position: 'absolute', left: 60, top: 270, width: 940, height: 120, background: C.card, borderRadius: 26, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 24, padding: '0 36px', boxSizing: 'border-box', ...fadeUp(f, wf(scene, 2, 'turn', 0, 0)) }}>
          <Num digits="1" size={56} start={-99} />
          <svg width={50} height={40}><path d="M 4 20 H 40 M 26 6 L 40 20 L 26 34" stroke={MUTED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Num digits="0" size={56} mode="bin" start={-99} />
          <div style={{ width: 26 }} />
          <Num digits="2" size={56} start={-99} />
          <svg width={50} height={40}><path d="M 4 20 H 40 M 26 6 L 40 20 L 26 34" stroke={MUTED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Num digits="1" size={56} mode="bin" start={-99} />
          <span style={{ fontSize: 44, fontWeight: 800, color: C.ink, marginLeft: 16, opacity: ease(f, wf(scene, 2, 'put', 0, -2), 10) }}>then a 1 in front</span>
        </div>
      </WinD>
      <CodeRow y={440} pos="#1" list="1" sw="0" front="10" val="2" t={[wf(scene, 3, 'first', 0, 0), wf(scene, 3, 'becomes', 0, 4), wf(scene, 3, 'then', 0, 0), wf(scene, 3, 'two', 0, 0)]} end={A_END} ring={wf(scene, 5, 'two', 0, 0)} />
      <CodeRow y={570} pos="#4" list="12" sw="01" front="101" val="5" t={[wf(scene, 4, 'fourth', 0, 0), wf(scene, 4, 'becomes', 0, 4), wf(scene, 4, 'then', 0, 0), wf(scene, 4, 'five', 0, 0)]} end={A_END} ring={wf(scene, 5, 'five', 0, 0)} />
      <Chip x={60} y={690} start={wf(scene, 5, 'one', 0, 0)} end={s(6, 0.0)} color={GRN} size={50} pad={30}>
        <span>binary number = position + 1</span>
      </Chip>
      <Chip x={60} y={660} start={wf(scene, 6, 'every', 0, 0)} end={A_END} color={VIO} size={50} pad={30}>
        <span>hits every number from 2 up</span>
      </Chip>
      {/* phase B: the hundredth */}
      <TexAt x={60} y={300} tex="\#100 \to 101" start={wf(scene, 7, 'one', 0, 0)} size={74} />
      <TexAt x={60} y={420} tex="101 = 64 + 32 + 4 + 1" start={wf(scene, 7, 'sixty', 0, -6)} size={64} />
      <TextRow x={60} y={560} start={wf(scene, 8, 'drop', 0, 0)} size={48} color={C.ink}>drop the front 1:</TextRow>
      <Num x={520} y={548} digits="100101" size={64} start={wf(scene, 8, 'drop', 0, 6)} mode="bin" />
      <TextRow x={60} y={660} start={wf(scene, 8, 'turn', 0, 0)} size={48} color={C.ink}>swap 0 → 1, 1 → 2:</TextRow>
      <Num x={640} y={648} digits="211212" size={64} start={wf(scene, 8, 'zeros', 0, 0)} per={Math.round((wf(scene, 8, 'twos', 0, 0) - wf(scene, 8, 'zeros', 0, 0)) / 6)} />
      <TickMark x={1060} y={690} start={wf(scene, 9, 'again', 0, 0)} s={32} />
      <Chip x={1030} y={540} start={wf(scene, 9, 'huge', 0, -6)} color={VIO} size={46} pad={26}>
        <span>huge positions, like #1,000</span>
      </Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; start: number; end?: number; digits: string; children?: React.ReactNode }> = ({ x, y, w, h, letter, start, end, digits, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '16px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      <div style={{ position: 'absolute', right: 22, top: 14, fontSize: 64, fontWeight: 900, color: RED, lineHeight: 1 }}>✗</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 14, padding: '0 18px', fontSize: 48, fontWeight: 900 }}>{letter}</span>
        <Num digits={digits} size={62} start={-99} bad />
      </div>
      {children}
    </div>
  );
};

const Ln: React.FC<{ t: number; size?: number; color?: string; mt?: number; children: React.ReactNode }> = ({ t, size = 44, color = C.ink, mt = 10, children }) => {
  const f = useCurrentFrame();
  return <div style={{ marginTop: mt, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, t, 10) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const CW = 880;
  const CH = 330;
  const OUT = undefined;
  return (
    <>
      <TrapCard x={60} y={150} w={CW} h={CH} letter="A" digits="211211" start={wf(scene, 0, 'choice', 0, 0)} end={OUT}>
        <Ln t={wf(scene, 0, 'number', 0, 0)}>#99 <span style={{ color: RED }}>· one step too early</span></Ln>
        <Ln t={wf(scene, 1, 'one', 0, 0)} size={48}>1 + 2 + 4 + … + 32 = 63</Ln>
        <Ln t={wf(scene, 1, 'one', 1, -4)} color={RED}>one too many</Ln>
      </TrapCard>
      <TrapCard x={980} y={150} w={CW} h={CH} letter="C" digits="211221" start={wf(scene, 2, 'choice', 0, 0)} end={OUT}>
        <Ln t={wf(scene, 2, 'number', 0, 0)}>#101 <span style={{ color: RED }}>· one step too late</span></Ln>
        <Ln t={wf(scene, 3, 'group', 0, 0)} size={48}>2s group starts at #94? <span style={{ color: RED }}>✗</span></Ln>
        <Ln t={wf(scene, 3, 'but', 0, 0)} size={48}>
          #94 is <Num digits="122222" size={50} start={-99} />
        </Ln>
      </TrapCard>
      <TrapCard x={60} y={496} w={CW} h={CH} letter="D" digits="211222" start={wf(scene, 4, 'choice', 0, 0)} end={OUT}>
        <Ln t={wf(scene, 4, 'skips', 0, 0)} size={48}>
          skipped <Num digits="1" size={50} start={-99} strike /> <Num digits="2" size={50} start={-99} strike />
        </Ln>
        <Ln t={wf(scene, 4, 'steps', 0, 0)} color={RED}>2 steps late: #102</Ln>
      </TrapCard>
      <TrapCard x={980} y={496} w={CW} h={CH} letter="E" digits="2211211" start={wf(scene, 5, 'choice', 0, 0)} end={OUT}>
        <Ln t={wf(scene, 5, 'sixty', 0, 0)} size={48}>100 = 64 + 32 + 4</Ln>
        <Ln t={wf(scene, 5, 'one', 1, 0)} size={48}>
          = <Num digits="1100100" size={50} start={-99} mode="bin" />
        </Ln>
        <Ln t={wf(scene, 6, 'plus', 0, 0)} size={48} color={RED}>no + 1 · front 1 kept</Ln>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const hl = ['four', 'seven', 'forty', 'forty', 'seventy'];
  const occ = [0, 0, 0, 1, 0];
  const sh = hl.map((w, i) => wf(scene, 0, w, occ[i], -4));
  return (
    <>
      <QCard q={Q2} x={260} y={230} w={1400} size={46} tile={72} start={wf(scene, 0, 'your', 0, 0)} mark={wf(scene, 1, 'fiftieth', 0, 0)} itemsAt={sh} hl={[]} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard q={Q2} x={140} y={170} w={1100} size={38} tile={56} start={-30} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const A_END = wf(scene, 2, 'so', 0, 0);
  const rv = wf(scene, 3, 'digits', 0, 4);
  const end = wf(scene, 3, 'seven', 4, 18);
  const ring = ease(f, rv, 10);
  const boxes = ['2', '4', '8', '16'];
  const bT = ['two', 'four', 'eight', 'sixteen'].map((w) => wf(scene, 0, w, 0, -2));
  return (
    <>
      <WinD from={s(0, 0.02)} to={A_END}>
        {boxes.map((b, i) => (
          <Chip key={b} x={150 + i * 260} y={170} start={bT[i]} color={GRN} size={64} pad={50}>
            <span>{b}</span>
          </Chip>
        ))}
        <TexAt x={150} y={310} tex="2 + 4 + 8 + 16 = 30" start={wf(scene, 0, 'thirty', 0, -2)} size={72} />
        <TextRow x={1050} y={330} start={wf(scene, 0, 'up', 0, 0)} size={48} color={MUTED}>up to 4 digits</TextRow>
        <Num x={150} y={480} digits="4____" size={84} start={wf(scene, 1, 'five', 0, 0)} />
        <TextRow x={720} y={494} start={wf(scene, 1, 'sixteen', 0, -4)} size={56} color={C.ink}>16 more</TextRow>
        <TexAt x={150} y={650} tex="30 + 16 = 46" start={wf(scene, 1, 'thirty', 0, -2)} size={72} />
      </WinD>
      <WinD from={wf(scene, 2, 'so', 0, 0)}>
        {['74444', '74447', '74474'].map((d, i) => (
          <div key={d}>
            <TextRow x={560} y={LY(i) - 10 + 8} start={wf(scene, 2, 'seven', i === 0 ? 0 : i === 1 ? 5 : 8, 0)} size={52} color={MUTED} w={160} align="right">{['#47', '#48', '#49'][i]}</TextRow>
            <Num x={620} y={LY(i) - 10} digits={d} size={72} start={wf(scene, 2, 'seven', i === 0 ? 1 : i === 1 ? 5 : 8, -2)} />
          </div>
        ))}
        <TextRow x={560} y={LY(3) - 10 + 8} start={wf(scene, 3, 'fifty', 0, 0)} size={52} color={OK} w={160} align="right">#50</TextRow>
        <Num x={620} y={LY(3) - 10} digits="74477" size={72} start={rv} per={9} />
        <div style={{ position: 'absolute', left: 596, top: LY(3) - 20, width: 440, height: 100, borderRadius: 24, border: `8px solid ${OK}`, opacity: ring, boxSizing: 'border-box' }} />
        <Confetti x={1400} y={520} start={end} seed={9} />
        <Badge x={1400} y={520} value="50th" start={end} chime={end} size={64} />
      </WinD>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const steps = ['split by the first digit', 'jump close', 'list the last few'];
  return (
    <>
      <WinD from={s(0, 0.02)} to={s(1, 0.0)}>
        <div style={{ position: 'absolute', left: 170, top: 170, width: 1580, background: C.card, borderRadius: 28, padding: '24px 46px', borderLeft: `14px solid ${GRN}`, fontSize: 56, fontWeight: 900, color: GRN, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, wf(scene, 0, 'count', 0, 0)) }}>
          count the list in chunks
        </div>
        {[2, 4, 8, 16, 32].map((n, i) => {
          const p = ease(f, wf(scene, 0, 'each', 0, 0) + i * 14, 14);
          const h = n * 11;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: 420 + i * 220, top: 760 - h * p, width: 150, height: h * p, borderRadius: 16, background: i % 2 ? VIO : GRN, opacity: 0.9 }} />
              {i > 0 && <TextRow x={420 + i * 220 - 70} y={760 - h * p - 76} start={wf(scene, 0, 'each', 0, 0) + i * 14} size={50} color={C.ink} w={120} align="center">×2</TextRow>}
            </div>
          );
        })}
      </WinD>
      <WinD from={s(1, 0.02)} to={s(2, 0.0)}>
        <div style={{ position: 'absolute', left: 0, top: 380, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30 }}>
          {steps.map((tx, i) => (
            <div key={tx} style={{ ...fadeUp(f, [wf(scene, 1, 'split', 0, 0), wf(scene, 1, 'jump', 0, 0), wf(scene, 1, 'list', 0, 0)][i], 10), border: `5px solid ${[VIO, GRN, OK][i]}`, color: [VIO, GRN, OK][i], background: C.card, borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
              {i + 1}. {tx}
            </div>
          ))}
        </div>
      </WinD>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-lengths': Lengths,
  'sol1-six': SixDigits,
  'sol1-list': ListScene,
  sol2: Binary,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the list in green/purple digit tiles ending in "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only 1s', 'and 2s.', <span key="n" style={{ color: RED }}>#100?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ display: 'flex', gap: 34 }}>
        {['1', '2', '11', '12'].map((d) => <Num key={d} digits={d} size={92} start={-99} />)}
      </div>
      <div style={{ display: 'flex', gap: 34 }}>
        {['21', '22', '111'].map((d) => <Num key={d} digits={d} size={92} start={-99} />)}
      </div>
      <div style={{ display: 'flex', gap: 34, alignItems: 'center' }}>
        <span style={{ fontSize: 100, fontWeight: 900, color: MUTED }}>…</span>
        <div style={{ width: 170, height: 190, boxSizing: 'border-box', borderRadius: 34, border: `10px solid ${RED}`, background: `${RED}18`, color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900 }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
