import { Audio, Sequence, interpolate, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-multiples-of-37-digit-sum-9';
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
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/\s+/).filter(Boolean);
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- palette helpers ----------
const BCOL = [GRN, AMB];
const BSOFT = ['rgba(12,194,129,0.16)', 'rgba(245,159,10,0.2)'];
const ac = (s: string | number) => T`\textcolor{#f59e0b}{${s}}`;
const Gw = (t: string) => <span style={{ color: GRN, fontWeight: 900 }}>{t}</span>;
const Aw = (t: string) => <span style={{ color: AMB, fontWeight: 900 }}>{t}</span>;
const L_ = Gw('left');
const R_ = Aw('right');
const w = (s: Scene, i: number, p: string, nth = 0, off = 0) => wf(s, i, p, 0, off, nth);

// ---------- the digit strip: 6 tiles in two blocks of 3, left green / right amber ----------
const TW = 130, TH = 150, TG = 12;
type Tile = { t: string; start?: number; grey?: boolean };
const Strip: React.FC<{
  tiles: (string | Tile)[]; cx?: number; y: number; scale?: number; start?: number; end?: number;
  split?: number; tint?: number; shimmer?: boolean; labels?: [string, number][]; labelSize?: number;
}> = ({ tiles, cx = 960, y, scale = 1, start = 0, end = INF, split = INF, tint = INF, shimmer = false, labels, labelSize = 48 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = ease(f, split, 20);
  const c = ease(f, tint, 14);
  const Wk = 6 * TW + 4 * TG + (TG + 48 * k);
  const left0 = cx - (Wk * scale) / 2;
  const bw = 3 * TW + 2 * TG;
  return (
    <>
      <div style={{ position: 'absolute', left: left0, top: y, width: Wk, height: TH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
        {tiles.map((tl, i) => {
          const spec: Tile = typeof tl === 'string' ? { t: tl } : tl;
          const b = i < 3 ? 0 : 1;
          const x = i * (TW + TG) + (b ? 48 * k : 0);
          const shown = f >= (spec.start ?? 0);
          const txt = shimmer ? String((i * 7 + Math.floor(f / 4) * 3 + i * Math.floor(f / 4)) % 10) : spec.t;
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: 0, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900,
              background: spec.grey && shown ? '#f1f2f6' : interpolateColors(c, [0, 1], [NEU, BSOFT[b]]),
              color: spec.grey ? '#b3b9c8' : C.ink,
              border: `6px solid ${interpolateColors(c, [0, 1], ['#cfd4e2', BCOL[b]])}` }}>
              {shown ? txt : ''}
            </div>
          );
        })}
      </div>
      {labels && labels.map(([lab, s], b) => {
        const bx = left0 + (b * (bw + TG + 48 * k) + bw / 2) * scale;
        return (
          <div key={b} style={{ position: 'absolute', left: bx, top: y + TH * scale + 10, transform: `translateX(-50%) translateY(${(1 - ease(f, s, 10)) * 10}px)`, opacity: ease(f, s, 10), fontSize: labelSize, fontWeight: 900, color: BCOL[b], whiteSpace: 'nowrap' }}>{lab}</div>
        );
      })}
    </>
  );
};

// ---------- 2-row column grid: left block on top, right block below, hundreds / tens / ones ----------
type Seq = [string, number, string?][];
const seqAt = (q: Seq | undefined, f: number) => {
  let r: [string, number, string?] | null = null;
  if (q) for (const e of q) if (f >= e[1]) r = e;
  return r;
};
const GX = [760, 960, 1160];
const GY = [300, 440];
const Grid2: React.FC<{ cells: Seq[][]; sums?: Seq[]; sumSize?: number; plus?: number; names?: number; ruleAt?: number; start?: number; end?: number }> = ({
  cells, sums = [], sumSize = 84, plus = INF, names = 0, ruleAt = INF, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {cells.map((row, ri) => (
        <div key={ri}>
          <div style={{ position: 'absolute', left: 345, top: GY[ri] - 30, width: 220, textAlign: 'right', fontSize: 48, fontWeight: 900, color: BCOL[ri], opacity: ease(f, names, 8), whiteSpace: 'nowrap' }}>{['left', 'right'][ri]}</div>
          {row.map((q, ci) => {
            const e = seqAt(q, f);
            const shown = e !== null;
            const col = e && e[2] ? e[2] : BCOL[ri];
            return (
              <div key={ci} style={{ position: 'absolute', left: GX[ci] - 85, top: GY[ri] - 55, width: 170, height: 110, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900,
                background: shown ? BSOFT[ri] : 'transparent', color: col, border: `4px ${shown ? 'solid' : 'dashed'} ${shown ? col : '#cfd4e2'}` }}>
                {e ? e[0] : ''}
              </div>
            );
          })}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 594, top: GY[1] - 40, width: 60, textAlign: 'center', fontSize: 80, fontWeight: 900, color: MET, opacity: ease(f, plus, 8) }}>+</div>
      <div style={{ position: 'absolute', left: 660, top: 522, width: 600 * ease(f, ruleAt, 14), height: 6, borderRadius: 3, background: MET }} />
      {sums.map((q, ci) => {
        const e = seqAt(q, f);
        if (!e || !e[0]) return null;
        return (
          <div key={ci} style={{ position: 'absolute', left: GX[ci] - 100, top: 570, width: 200, textAlign: 'center', whiteSpace: 'nowrap', color: e[2] ?? C.ink, ...fadeUp(f, e[1], 10) }}>
            <Tex tex={e[0]} size={sumSize} color={e[2] ?? C.ink} />
          </div>
        );
      })}
    </div>
  );
};
const filled = (t: string, s: number): Seq => [[t, s]];

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; six?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, six = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many positive integers {mk(m1, 'less than 1,000,000')} are {mk(m2, 'divisible by 37')} and have {mk(m3, `digits that add up to ${six ? 6 : 9}`)}?
    </div>
  );
};
const CHS = ['48', '56', '63', '64', '72'];
const ChoiceRow: React.FC<{ y: number; size?: number; start?: number; pulses?: number[]; greenAt?: number }> = ({ y, size = 48, start = 0, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, boxSizing: 'border-box', borderRadius: 20, padding: '8px 22px', fontSize: size, fontWeight: 800,
            background: green ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${green ? OK : C.line}`,
            transform: `scale(${1 + 0.12 * p + (green ? 0.1 * Math.max(0, 1 - (f - greenAt) / 20) : 0)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green && <span style={{ color: OK, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** A trap header: choice letter + value; the value is struck red from `strikeAt`. */
const Head: React.FC<{ letter: string; val: string; strikeAt: number }> = ({ letter, val, strikeAt }) => {
  const f = useCurrentFrame();
  const bad = f >= strikeAt;
  return (
    <div style={{ position: 'absolute', left: 960 - 170, top: 110, width: 340, boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, borderRadius: 24, padding: '8px 0', fontSize: 80, fontWeight: 900,
      background: bad ? 'rgba(239,67,67,0.12)' : C.card, border: `5px solid ${bad ? RED : C.line}` }}>
      <span style={{ color: VIO }}>{letter}</span>
      <span style={{ color: bad ? RED : C.ink, textDecoration: bad ? 'line-through' : 'none', textDecorationThickness: 6 }}>{val}</span>
    </div>
  );
};

const NumChip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = GRN, size = 64, children }) => (
  <Chip x={x} y={y} center start={start} end={end} color={color} soft size={size}>{children}</Chip>
);
/** A result that reads `from` until `at`, then `to` in green. */
const Flip: React.FC<{ at: number; from: string; to: string }> = ({ at: a, from, to }) => {
  const f = useCurrentFrame();
  return <span style={{ fontSize: '1.28em', color: f < a ? C.ink : OK }}>{f < a ? from : to}</span>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Strip tiles={Array(6).fill('')} y={260} shimmer split={-99} />
    <Chip x={420} y={560} center start={w(scene, 0, 'thirty-seven')} color={VIO} soft size={60}>divisible by 37</Chip>
    <Chip x={960} y={560} center start={w(scene, 0, 'nine')} color={GRN} soft size={60}>digit sum 9</Chip>
    <Chip x={1500} y={560} center start={w(scene, 0, 'million')} color={AMB} soft size={60}>under 1,000,000</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [w(scene, 3, 'a'), w(scene, 3, 'b'), w(scene, 3, 'c'), w(scene, 4, 'd'), w(scene, 4, 'e')];
  return (
    <>
      <Strip tiles={Array(6).fill('?')} y={300 - 175 * k} scale={1 - 0.4 * k} split={-99} tint={-99} />
      <QCard y={260} w={1800} sz={56} m1={w(scene, 1, 'less than')} m2={w(scene, 2, 'divisible')} m3={w(scene, 2, 'digits that')} />
      <ChoiceRow y={500} size={48} start={0} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zs = w(scene, 0, 'zeros');
  const tag = w(scene, 0, 'zeros');
  const tiles: Tile[] = [0, 1, 2, 3].map((i) => ({ t: '0', start: zs + i * 4, grey: true })).concat([{ t: '3', start: w(scene, 0, 'six'), grey: false }, { t: '7', start: w(scene, 0, 'six'), grey: false }]);
  return (
    <>
      <QCard y={128} w={1800} sz={48} />
      <ChoiceRow y={322} size={48} start={0} />
      <Strip tiles={tiles} y={490} start={w(scene, 0, 'every')} split={-99} tint={-99} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 680, textAlign: 'center', fontSize: 52, fontWeight: 800, color: MET, ...fadeUp(f, tag, 10) }}>37: digit sum 10, not a match</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={128} w={1800} sz={48} />
    <div style={{ position: 'absolute', left: -300, top: 0 }}><ChoiceRow y={360} size={48} start={0} /></div>
    <Strip tiles={Array(6).fill('?')} cx={660} y={560} scale={0.9} split={-99} tint={-99} />
    <Countdown scene={scene} seconds={5} x={1500} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Nine: SceneComponent = ({ scene }) => {
  const b = w(scene, 2, 'three hundred');
  return (
    <>
      <NumChip x={548} y={170} start={w(scene, 0, 'digits add')} size={64}>digit sum 9</NumChip>
      <Label x={936} y={165} size={80} start={w(scene, 0, 'multiple')}>→</Label>
      <NumChip x={1348} y={170} start={w(scene, 0, 'multiple')} size={64}>multiple of 9</NumChip>
      <Chip x={960} y={320} center start={w(scene, 1, 'thirty-seven')} color={VIO} soft size={64}>multiple of 37</Chip>
      <EqSplit x={560} y={450} center size={80} parts={[[T`9 = 3 \times 3`, w(scene, 1, 'nine')]]} />
      <Label x={1360} y={460} size={56} color={VIO} start={w(scene, 1, 'thirty-seven', 1)}>37 is prime</Label>
      <Label x={960} y={570} size={56} color={MET} start={w(scene, 1, 'share')}>no shared factor except 1</Label>
      <Card x={640} y={680} w={640} h={130} start={b} color={GRN} />
      <EqSplit x={960} y={683} center size={84} parts={[[T`9 \times 37`, w(scene, 2, 'nine times')], [T`= 333`, b]]} />
    </>
  );
};

const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const mv = ease(f, L2 - 6, 20);
  const sp = w(scene, 0, 'cut');
  const swap = w(scene, 3, 'same');
  const t1 = ease(f, swap, 14);
  return (
    <>
      <Strip tiles={f < L5 ? ['4', '7', '2', '3', '5', '1'] : Array(6).fill('?')} y={300 - 175 * mv} scale={1 - 0.4 * mv} split={sp - 6} tint={sp - 6}
        labels={[['left', w(scene, 0, 'left')], ['right', w(scene, 0, 'right')]]} />
      <Win from={L2 + 4} to={L4}>
        <EqSplit x={160} y={330} size={76} parts={[[T`1000`, w(scene, 1, 'one thousand')], [T`= 999`, w(scene, 1, 'nine hundred')], [T`+ 1`, w(scene, 1, 'plus one')]]} />
        <EqSplit x={160} y={470} size={76} parts={[[T`999`, w(scene, 1, 'nine hundred', 1)], [T`= 3 \times`, w(scene, 1, 'three times')], [T`333`, w(scene, 1, 'three hundred')]]} />
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={160} y={620} size={76} parts={[[T`1000`, w(scene, 2, 'one thousand')], [W('→ remainder'), w(scene, 2, 'leaves')], [T`1`, wf(scene, 2, 'remainder one', 1)], [W('when you divide by 333'), w(scene, 2, 'divide')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 120, top: 330, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ position: 'relative', display: 'inline-block', width: 256 + 254 * t1, height: 72 }}>
            <span style={{ position: 'absolute', left: 0, opacity: 1 - t1 }}>number =</span>
            <span style={{ position: 'absolute', left: 0, opacity: t1 }}>same remainder as</span>
          </span>
          {L_}
          <span style={{ position: 'relative', display: 'inline-block', width: 190 - 98 * t1, height: 72 }}>
            <span style={{ position: 'absolute', left: 0, opacity: 1 - t1 }}>× 1000</span>
            <span style={{ position: 'absolute', left: 0, opacity: t1 }}>× 1</span>
          </span>
          <span>+</span>
          {R_}
        </div>
      </Win>
      <Win from={L5} to={INF}>
        <Card x={130} y={450} w={900} h={130} start={w(scene, 4, 'multiple')} color={GRN} />
        <EqSplit x={160} y={462} size={72} parts={[[L_, w(scene, 4, 'left')], [<span key="p">+</span>, w(scene, 4, 'plus')], [R_, w(scene, 4, 'right')], [W('is a multiple of'), w(scene, 4, 'multiple')], [T`333`, w(scene, 4, 'three hundred')]]} />
      </Win>
    </>
  );
};

const Carries: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const t0 = w(scene, 2, 'one next');
  const e0 = ease(f, t0, 18);
  const ones = f < t0 ? '10' : '0';
  const strikeT = w(scene, 4, 'zero');
  return (
    <>
      <Grid2 start={0} end={L1} plus={0} ruleAt={0}
        cells={[[filled('2', 0), filled('3', 0), filled('1', 0)], [filled('1', 0), filled('2', 0), filled('5', 0)]]}
        sums={[filled('3', w(scene, 0, 'column')), filled('5', w(scene, 0, 'column', 0, 8)), filled('6', w(scene, 0, 'column', 0, 16))]} />
      <Label x={960} y={150} size={56} color={RED} start={w(scene, 0, 'carry')} end={L1}>carry?</Label>
      <Win from={L1} to={L2}>
        <Label x={800} y={190} size={56} color={RED} start={w(scene, 1, 'digits had')}>digit sum 14</Label>
        <EqSplit x={960} y={270} center size={120} parts={[[T`8`, w(scene, 1, 'eight')], [T`+ 6`, w(scene, 1, 'plus')], [T`= 14`, w(scene, 1, 'fourteen')]]} />
        <Label x={1130} y={450} size={56} color={OK} start={w(scene, 1, 'has digit')}>digit sum 5</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={120} size={48} color={MET} start={L2}>tens</Label>
        <Label x={1160} y={120} size={48} color={MET} start={L2}>ones</Label>
        {[960, 1160].map((x) => (
          <div key={x} style={{ position: 'absolute', left: x - 85, top: 275, width: 170, height: 110, boxSizing: 'border-box', borderRadius: 18, border: `4px solid ${C.line}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900 }}>
            {x === 1160 ? <span style={{ opacity: ease(f, w(scene, 2, 'ten'), 8), color: f < t0 ? C.ink : MET }}>{ones}</span> : <span>{f < t0 + 16 ? '4' : '5'}</span>}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1160 - 200 * e0 - 30, top: 275 - 105 * Math.sin(Math.PI * e0 * 0.5), fontSize: 90, fontWeight: 900, color: GRN, opacity: f >= t0 ? 1 : 0 }}>1</div>
        <NumChip x={1060} y={470} start={w(scene, 2, 'nine')} color={RED} size={80}>−9</NumChip>
      </Win>
      <Win from={L3} to={INF}>
        <Strip tiles={Array(6).fill('?')} y={150} scale={0.8} split={-99} tint={-99} />
        <Label x={960} y={290} size={56} color={GRN} start={w(scene, 3, 'add')}>digits add to 9</Label>
        <EqSplit x={960} y={380} center size={120} color={RED} parts={[[T`9`, w(scene, 3, 'nine')], [T`- 9`, w(scene, 3, 'carry')], [T`= 0`, w(scene, 3, 'zero')]]} />
        <Strike x={1125} y={470} w={105} start={strikeT + 10} />
        <Chip x={960} y={560} center start={w(scene, 4, 'positive')} color={VIO} soft size={64}>block sum is positive</Chip>
        <Chip x={960} y={700} center start={w(scene, 4, 'no carries')} color={OK} size={80}>no carries</Chip>
      </Win>
    </>
  );
};

const SumS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ex = w(scene, 2, 'exactly');
  const X = [560, 960, 1360];
  return (
    <>
      <Label x={470} y={250} size={56} start={0}>{L_} + {R_} =</Label>
      {GX.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 85, top: 225, width: 170, height: 110, boxSizing: 'border-box', borderRadius: 18, border: `4px dashed #cfd4e2`, opacity: ease(f, w(scene, 0, 'three digits', 0, i * 5), 8) }} />
      ))}
      <Label x={960} y={355} size={64} color={GRN} start={w(scene, 0, 'still')}>digit sum 9</Label>
      <NumChip x={X[0]} y={450} start={w(scene, 1, 'three hundred')} end={ex} size={80}>333</NumChip>
      <NumChip x={X[1]} y={450} start={w(scene, 1, 'six hundred')} end={ex} size={80}>666</NumChip>
      <NumChip x={X[2]} y={450} start={w(scene, 1, 'nine hundred')} end={ex} size={80}>999</NumChip>
      <Chip x={X[0]} y={450} center start={ex} color={OK} size={80}>333</Chip>
      <Chip x={X[1]} y={450} center start={ex} color={MET} soft size={80}>666</Chip>
      <Chip x={X[2]} y={450} center start={ex} color={MET} soft size={80}>999</Chip>
      <Label x={X[0]} y={592} size={56} color={GRN} start={w(scene, 2, 'nine')}>digit sum 9</Label>
      <Label x={X[1]} y={592} size={56} color={MET} start={w(scene, 2, 'eighteen')}>digit sum 18</Label>
      <Label x={X[2]} y={592} size={56} color={MET} start={w(scene, 2, 'twenty-seven')}>digit sum 27</Label>
      <EqSplit x={960} y={690} center size={72} parts={[[L_, ex], [<span key="p">+</span>, ex + 4], [R_, ex + 8], [T`= 333`, ex + 12]]} />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const pr = sq(scene, 2, 'zero one two three', 'top digit');
  const pairs = [[0, 3], [1, 2], [2, 1], [3, 0]];
  const ph = ['one and two', 'two and one', 'zero and three'];
  const top = ['1', '2', '0'];
  const bot = ['2', '1', '3'];
  return (
    <>
      <Grid2 start={0} end={L1} plus={0} ruleAt={0}
        cells={[top.map((d, c) => filled(d, w(scene, 0, ph[c]))), bot.map((d, c) => filled(d, wf(scene, 0, ph[c], 2)))]}
        sums={[0, 1, 2].map((c) => filled('3', w(scene, 0, 'add to', 0, c * 6)))} />
      <Win from={L1} to={L2}>
        <Strip tiles={[{ t: '1', start: w(scene, 1, 'one hundred twenty') }, { t: '2', start: w(scene, 1, 'one hundred twenty') }, { t: '0', start: w(scene, 1, 'one hundred twenty') }, { t: '2', start: w(scene, 1, 'two hundred') }, { t: '1', start: w(scene, 1, 'two hundred') }, { t: '3', start: w(scene, 1, 'two hundred') }]}
          y={230} split={-99} tint={-99} start={w(scene, 1, 'one hundred twenty')} labels={[['left', w(scene, 1, 'one hundred twenty')], ['right', w(scene, 1, 'two hundred')]]} />
        <EqSplit x={960} y={500} center size={110} parts={[[T`120{,}213`, w(scene, 1, 'one hundred twenty', 1)]]} />
      </Win>
      <Win from={L2} to={INF}>
        <Label x={960} y={140} size={56} start={0}>one column: top + bottom = 3</Label>
        {pairs.map(([a, b], i) => (
          <EqSplit key={i} x={700} y={250 + i * 130} center size={84} parts={[[`${gc(a)} + ${ac(b)}`, pr[i]]]} />
        ))}
        <NumChip x={1360} y={420} start={w(scene, 2, 'four')} color={OK} size={96}>4 ways</NumChip>
      </Win>
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const t = sq(scene, 0, 'four four four');
  const end = lineEnd(scene, 1);
  const ans = w(scene, 1, 'sixty-four');
  return (
    <>
      <Grid2 start={0} cells={[[[], [], []], [[], [], []]]} names={0} />
      {[0, 1, 2].map((c) => (
        <NumChip key={c} x={GX[c]} y={122} start={t[c]} color={GRN} size={64}>4</NumChip>
      ))}
      <EqSplit x={960} y={540} center size={110} parts={[[T`4`, t[0]], [T`\times 4`, t[1]], [T`\times 4`, t[2]], [T`=`, w(scene, 0, 'gives')], [<Flip key="r" at={ans} from="?" to="64" />, w(scene, 0, 'gives')]]} />
      <ChoiceRow y={715} size={48} start={0} greenAt={w(scene, 1, 'd')} />
      <Confetti x={1400} y={600} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: build the left block ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = w(scene, 7, 'when');
  const lt = sq(scene, 2, 'one hundred two', 'left');
  const rt = sq(scene, 2, 'two hundred thirty-one', 'forces right');
  const b = w(scene, 3, 'minus');
  const left: Seq[] = [
    [['?', 0], ['1', lt[0]], ['1', w(scene, 4, 'one hundred')]],
    [['?', 0], ['0', lt[1]], ['4', w(scene, 4, 'forty')], ['4', w(scene, 5, 'above'), RED]],
    [['?', 0], ['2', lt[2]], ['0', w(scene, 4, 'forty', 0, 8)]],
  ];
  const right: Seq[] = [
    [['2', rt[0]], ['', w(scene, 4, 'one hundred')], ['1', w(scene, 4, 'one hundred', 1)]],
    [['3', rt[1] + 6], ['', w(scene, 4, 'one hundred')], ['9', w(scene, 4, 'ninety-three')]],
    [['1', rt[2]], ['', w(scene, 4, 'one hundred')], ['3', w(scene, 4, 'ninety-three', 0, 8)]],
  ];
  const sums: Seq[] = [
    [['3 - 1', b], ['', L4]],
    [['3 - 0', b + 16], ['', L4], ['3 - 4', w(scene, 5, 'borrow'), RED]],
    [['3 - 2', b + 32], ['', L4]],
  ];
  const t6 = sq(scene, 6, 'four four four', 'choices');
  const chips = (c: number) => [0, 1, 2, 3].map((d) => (
    <Chip key={d} x={GX[c]} y={246 + d * 96} center start={w(scene, 6, 'four choices', 0, c * 6 + d * 3)} color={GRN} soft size={48}>{d}</Chip>
  ));
  return (
    <>
      <Grid2 end={L6} names={0} plus={w(scene, 1, 'right')} cells={[left, right]}
        sums={sums} sumSize={56} />
      <EqSplit x={960} y={110} center size={64} end={L6} parts={[[L_, w(scene, 1, 'blocks')], [<span key="p">+</span>, w(scene, 1, 'blocks', 0, 6)], [R_, w(scene, 1, 'blocks', 0, 10)], [T`= 333`, w(scene, 1, 'three hundred')]]} />
      <Label x={1480} y={410} size={56} color={AMB} start={w(scene, 1, 'forced')} end={L6}>forced</Label>
      <Chip x={960} y={730} center start={w(scene, 3, 'all six')} end={L4} color={OK} size={60}>all six digits: 9</Chip>
      <Chip x={960} y={712} center start={w(scene, 4, 'eighteen')} end={w(scene, 5, 'adds')} color={RED} size={60}>digit sum 18</Chip>
      <Label x={960} y={642} size={48} color={RED} start={w(scene, 5, 'borrow')} end={L6}>borrow</Label>
      <Chip x={960} y={715} center start={w(scene, 5, 'adds')} end={L6} color={RED} soft size={60}>each borrow: +9</Chip>
      <Win from={L6} to={L7}>
        {[0, 1, 2].map((c) => (
          <div key={c}>
            <div style={{ position: 'absolute', left: GX[c] - 65, top: 116, width: 130, height: 116, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${GRN}`, background: BSOFT[0], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: ease(f, w(scene, 6, 'three left', 0, c * 5), 8) }}>?</div>
            {chips(c)}
          </div>
        ))}
        <EqSplit x={960} y={660} center size={100} parts={[[T`4`, t6[0]], [T`\times 4`, t6[1]], [T`\times 4`, t6[2]], [T`= 64`, w(scene, 6, 'sixty-four')]]} />
      </Win>
      <Win from={L7} to={INF}>
        <Card x={360} y={300} w={1200} h={300} start={L7} color={GRN} />
        <Label x={960} y={340} size={64} start={L7}>Want the actual numbers?</Label>
        <Label x={960} y={450} size={64} color={GRN} start={w(scene, 7, 'actual')}>Build them from the left block.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const tb = w(scene, 1, 'ten thousand');
  const t3 = sq(scene, 1, 'three four four', 'zero');
  const q = sq(scene, 4, 'two two two', 'over zero');
  const pile = (a: string, b2: string, x: number, s: number) => (
    <div key={x}>
      {[a, b2].map((d, r) => (
        <Chip key={r} x={x} y={322 + r * 118} center start={s + r * 6} color={BCOL[r]} soft size={64}>{d}</Chip>
      ))}
    </div>
  );
  return (
    <>
      <Win from={0} to={L2}>
        <Head letter="A" val="48" strikeAt={w(scene, 1, 'works', 0, 6)} />
        <Win from={0} to={tb}>
          <Strip tiles={['1', '2', '0', '2', '1', '3']} y={290} split={-99} tint={-99} start={w(scene, 0, 'six-digit')} />
          <Label x={960} y={470} size={56} start={w(scene, 0, 'only')}>six-digit numbers only</Label>
          <EqSplit x={960} y={560} center size={96} parts={[[T`3`, t3[0]], [T`\times 4`, t3[1]], [T`\times 4`, t3[2]], [T`= 48`, t3[2] + 4]]} />
        </Win>
        <Win from={tb} to={L2}>
          <Strip tiles={[{ t: '0', grey: true }, '1', '0', '3', '2', '3']} y={290} split={-99} tint={-99} />
          <EqSplit x={960} y={465} center size={96} parts={[[T`10{,}323`, w(scene, 1, 'ten thousand')]]} />
          <EqSplit x={960} y={630} center size={80} parts={[[T`10 + 323 = 333`, w(scene, 1, 'three hundred')]]} />
          <Label x={1500} y={640} size={72} color={OK} start={w(scene, 1, 'works')}>✓ works</Label>
        </Win>
      </Win>
      <Win from={L2} to={L3}>
        <Head letter="C" val="63" strikeAt={w(scene, 2, 'zeros', 0, 6)} />
        <Strip tiles={[{ t: '0', grey: true }, { t: '0', grey: true }, { t: '0', grey: true }, '3', '3', '3']} y={270} split={-99} tint={-99} />
        <Label x={723} y={435} size={52} color={GRN} start={w(scene, 2, 'left block')}>all zeros</Label>
        <Label x={1197} y={435} size={52} color={OK} start={w(scene, 2, 'zeros')}>333 counts ✓</Label>
        <EqSplit x={960} y={560} center size={96} parts={[[T`64`, w(scene, 2, 'leaves')], [T`- 1`, w(scene, 2, 'one')], [T`= 63`, w(scene, 2, 'itself')]]} />
      </Win>
      <Win from={L3} to={L5}>
        <Strip tiles={['3', '0', '3', '0', '3', '0'].map((t) => ({ t, start: w(scene, 3, 'like') }))} y={190} scale={0.8} split={-99} tint={-99} />
        <Win from={L3} to={L4}>
          <EqSplit x={960} y={380} center size={96} parts={[[T`303{,}030`, w(scene, 3, 'three hundred')]]} />
          <Label x={960} y={560} size={64} start={w(scene, 3, 'only')}>only 0s and 3s</Label>
        </Win>
        <Win from={L4} to={INF}>
          {pile('0', '3', 760, w(scene, 4, 'zero over three'))}
          {pile('3', '0', 1160, w(scene, 4, 'three over zero'))}
          <Label x={960} y={405} size={56} color={MET} start={w(scene, 4, 'three over zero')}>or</Label>
          <EqSplit x={960} y={600} center size={100} parts={[[T`2`, q[0]], [T`\times 2`, q[1]], [T`\times 2`, q[2]], [T`= 8`, w(scene, 4, 'eight')]]} />
        </Win>
      </Win>
      <Win from={L5} to={L6}>
        <Head letter="B" val="56" strikeAt={w(scene, 5, 'those')} />
        <EqSplit x={960} y={330} center size={110} parts={[[T`64`, w(scene, 5, 'choice')], [T`- 8`, w(scene, 5, 'what')], [T`= 56`, w(scene, 5, 'get')]]} />
        <Label x={960} y={520} size={52} start={w(scene, 5, 'left')}>left out: the 8 numbers of only 0s and 3s</Label>
        <Eq x={960} y={640} center size={80} color={MET} start={L5} tex={T`2 \times 2 \times 2 = 8`} />
      </Win>
      <Win from={L6} to={INF}>
        <Head letter="E" val="72" strikeAt={w(scene, 6, 'twice', 0, 14)} />
        <EqSplit x={960} y={330} center size={110} parts={[[T`64`, w(scene, 6, 'choice')], [T`+ 8`, w(scene, 6, 'eight')], [T`= 72`, w(scene, 6, 'eight', 0, 10)]]} />
        <Label x={960} y={520} size={52} start={w(scene, 6, 'counted')}>counted those 8 numbers twice</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard six y={190} w={1800} sz={56} m1={w(scene, 0, 'less than')} m2={w(scene, 0, 'divisible')} m3={w(scene, 1, 'digits that')} />
    <Strip tiles={Array(6).fill('?')} y={520} split={-99} tint={-99} start={w(scene, 0, 'how many')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard six y={130} w={1800} sz={48} />
    <Strip tiles={Array(6).fill('?')} cx={640} y={420} scale={0.9} split={-99} tint={-99} />
    <Countdown scene={scene} seconds={5} x={1500} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number) => at(scene, i);
  const end = lineEnd(scene, 5);
  const t = sq(scene, 4, 'three three three', 'ways');
  const fin = w(scene, 5, 'twenty-seven');
  const n2 = w(scene, 2, 'no carries');
  return (
    <>
      <Win from={0} to={S(1)}>
        <NumChip x={572} y={170} start={w(scene, 0, 'digits that')} size={64}>digit sum 6</NumChip>
        <Label x={934} y={165} size={80} start={w(scene, 0, 'multiple')}>→</Label>
        <NumChip x={1322} y={170} start={w(scene, 0, 'multiple')} size={64}>multiple of 3</NumChip>
        <EqSplit x={960} y={400} center size={110} parts={[[T`3 \times 37`, w(scene, 0, 'three times')], [T`= 111`, w(scene, 0, 'one hundred eleven')]]} />
      </Win>
      <Win from={S(1)} to={S(2)}>
        <EqSplit x={960} y={220} center size={110} parts={[[T`999`, w(scene, 1, 'nine hundred')], [T`= 9 \times 111`, w(scene, 1, 'nine times')]]} />
        <Chip x={960} y={440} center start={w(scene, 1, 'multiple')} color={GRN} soft size={64}>left + right = a multiple of 111</Chip>
        <Eq x={960} y={620} center size={80} color={MET} start={S(1)} tex={T`3 \times 37 = 111`} />
      </Win>
      <Win from={S(2)} to={w(scene, 3, 'so')}>
        <EqSplit x={960} y={220} center size={130} color={RED} parts={[[T`6 - 9`, w(scene, 2, 'only')]]} />
        <Strike x={800} y={310} w={320} start={n2} />
        <Chip x={960} y={470} center start={n2} color={OK} size={80}>no carries</Chip>
      </Win>
      <Win from={S(3)} to={w(scene, 4, 'in')}>
        <EqSplit x={960} y={300} center size={110} parts={[[L_, w(scene, 3, 'two hundred') - 12], [<span key="p">+</span>, w(scene, 3, 'two hundred') - 6], [R_, w(scene, 3, 'two hundred') - 2], [T`= 222`, w(scene, 3, 'two hundred')]]} />
      </Win>
      <Win from={S(4)} to={INF}>
        {[[0, 2], [1, 1], [2, 0]].map(([a, b], i) => (
          <EqSplit key={i} x={560 + i * 400} y={170} center size={96} parts={[[`${gc(a)} + ${ac(b)}`, w(scene, 4, 'in') + i * 8]]} />
        ))}
        <EqSplit x={960} y={420} center size={110} parts={[[T`3`, t[0]], [T`\times 3`, t[1]], [T`\times 3`, t[2]], [T`=`, w(scene, 4, 'gives')], [<Flip key="r" at={fin} from="?" to="27" />, w(scene, 4, 'gives')]]} />
      </Win>
      <Confetti x={1400} y={420} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 3);
  const sp = w(scene, 0, 'cut');
  return (
    <>
      <Win from={0} to={L2}>
        <Strip tiles={['4', '7', '2', '3', '5', '1']} y={170} scale={0.8} split={sp} tint={sp} labels={[['left', sp], ['right', sp]]} />
        <Chip x={960} y={420} center start={w(scene, 0, 'leaves')} color={VIO} soft size={64}>1000 → remainder 1</Chip>
        <Label x={960} y={560} size={64} color={GRN} weight={900} start={w(scene, 0, 'add')}>add the blocks</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Chip x={960} y={200} center start={w(scene, 1, 'each carry')} color={RED} soft size={72}>each carry: −9</Chip>
        <Chip x={960} y={380} center start={w(scene, 2, 'digit sum')} color={OK} soft size={64}>digit sum 9 or less: no carries</Chip>
        <Chip x={960} y={560} center start={w(scene, 2, 'count')} color={GRN} soft size={72}>count each column</Chip>
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="Your turn again!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-nine': Nine,
  'sol1-blocks': Blocks,
  'sol1-carries': Carries,
  'sol1-sum': SumS,
  'sol1-count': Count,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the empty 6-slot strip in the two block colours, ÷ 37 and digits-add-to-9 chips. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find Every', <span key="u" style={{ color: RED }}>One</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <div style={{ display: 'flex', gap: 28 }}>
        {[0, 1].map((b) => (
          <div key={b} style={{ display: 'flex', gap: 6 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 90, height: 130, boxSizing: 'border-box', borderRadius: 16, background: BSOFT[b], border: `6px solid ${BCOL[b]}` }} />
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 72, fontWeight: 900, transform: 'rotate(-3deg)' }}>÷ 37</div>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 64, fontWeight: 900, transform: 'rotate(2deg)', whiteSpace: 'nowrap' }}>digits add to 9</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void rc;
void VT;
