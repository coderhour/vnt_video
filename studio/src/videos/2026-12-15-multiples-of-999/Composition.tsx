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

export const SLUG = '2026-12-15-multiples-of-999';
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


// ---------- palette helpers ----------
const BCOL = [GRN, VIO, AMB];
const BSOFT = ['rgba(12,194,129,0.16)', 'rgba(123,97,255,0.15)', 'rgba(245,159,10,0.2)'];
const gtx = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vtx = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const atx = (s: string | number) => T`\textcolor{#f59e0b}{${s}}`;
const Gw = (t: string) => <span style={{ color: GRN, fontWeight: 900 }}>{t}</span>;
const Vw = (t: string) => <span style={{ color: VIO, fontWeight: 900 }}>{t}</span>;
const Aw = (t: string) => <span style={{ color: AMB, fontWeight: 900 }}>{t}</span>;
const L_ = Gw('left');
const M_ = Vw('middle');
const R_ = Aw('right');

// ---------- the digit strip: n tiles in blocks of g, blocks tinted green / violet / amber ----------
const TW = 120, TH = 150, TG = 10, BG = 40;
type Tile = { t: string; start?: number; grey?: boolean };
const Strip: React.FC<{
  tiles: (string | Tile)[]; g: number; cx: number; y: number; scale?: number; start?: number; end?: number;
  split?: number; tint?: number; shimmer?: boolean; labels?: [string, number][]; labelSize?: number; hot?: [number, number][];
}> = ({ tiles, g, cx, y, scale = 1, start = 0, end = INF, split = 0, tint = INF, shimmer = false, labels, labelSize = 48, hot = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = tiles.length;
  const nb = n / g;
  const k = ease(f, split, 20);
  const c = ease(f, tint, 14);
  const Wk = n * TW + (n - 1) * TG + (nb - 1) * (BG - TG) * k;
  const left0 = cx - (Wk * scale) / 2;
  const bw = g * TW + (g - 1) * TG;
  return (
    <>
      <div style={{ position: 'absolute', left: left0, top: y, width: Wk, height: TH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
        {tiles.map((tl, i) => {
          const spec: Tile = typeof tl === 'string' ? { t: tl } : tl;
          const b = Math.floor(i / g);
          const x = i * (TW + TG) + b * (BG - TG) * k;
          const shown = f >= (spec.start ?? 0);
          const txt = shimmer ? String((i * 7 + Math.floor(f / 4) * 3 + i * Math.floor(f / 4)) % 10) : spec.t;
          const bc = BCOL[b % 3];
          const isHot = hot.some(([ti, s]) => ti === i && f >= s);
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: 0, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900,
              background: spec.grey && shown ? '#f1f2f6' : interpolateColors(c, [0, 1], [NEU, BSOFT[b % 3]]),
              color: spec.grey ? '#b3b9c8' : C.ink,
              border: `6px solid ${isHot ? AMB : interpolateColors(c, [0, 1], ['#cfd4e2', bc])}` }}>
              {shown ? txt : ''}
            </div>
          );
        })}
      </div>
      {labels && labels.map(([lab, s], b) => {
        const bx = left0 + (b * g * (TW + TG) + b * (BG - TG) * k + bw / 2) * scale;
        return (
          <div key={b} style={{ position: 'absolute', left: bx, top: y + TH * scale + 10, transform: `translateX(-50%) translateY(${(1 - ease(f, s, 10)) * 10}px)`, opacity: ease(f, s, 10), fontSize: labelSize, fontWeight: 900, color: BCOL[b % 3], whiteSpace: 'nowrap' }}>{lab}</div>
        );
      })}
    </>
  );
};

// ---------- 3-row digit grid (left / middle / right blocks stacked, digits in columns) ----------
const CW = 150, RH = 100;
const Grid: React.FC<{
  cx: number; y: number; rows: string[][]; starts: number[][]; sums?: string[]; sumStarts?: number[]; names?: number; start?: number; end?: number;
  ruleAt?: number; redCol?: [number, number]; hlCol?: [number, number, string]; sumRed?: [number, number]; skeleton?: boolean;
}> = ({ cx, y, rows, starts, sums, sumStarts = [], names = INF, start = 0, end = INF, ruleAt = INF, redCol, hlCol, sumRed, skeleton = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = rows[0].length;
  const x0 = cx - (n * CW) / 2;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {rows.map((r, ri) => (
        <div key={ri}>
          <div style={{ position: 'absolute', left: x0 - 250, top: y + ri * RH + 18, width: 220, textAlign: 'right', fontSize: 48, fontWeight: 900, color: BCOL[ri], opacity: ease(f, names + ri * 6, 8), whiteSpace: 'nowrap' }}>{['left', 'middle', 'right'][ri]}</div>
          {r.map((d, ci) => {
            const s = starts[ri][ci];
            const shown = f >= s;
            const red = redCol && redCol[0] === ci && f >= redCol[1];
            return (
              <div key={ci} style={{ position: 'absolute', left: x0 + ci * CW + 8, top: y + ri * RH, width: CW - 16, height: RH - 12, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900,
                background: shown ? BSOFT[ri] : 'transparent', color: red ? RED : BCOL[ri], border: `4px ${shown ? 'solid' : 'dashed'} ${red ? RED : shown ? BCOL[ri] : skeleton ? '#cfd4e2' : 'transparent'}`,
                transform: shown ? `scale(${Math.min(1, pop(f, s))})` : 'none' }}>
                {shown ? d : ''}
              </div>
            );
          })}
        </div>
      ))}
      <div style={{ position: 'absolute', left: x0, top: y + rows.length * RH + 2, width: n * CW * ease(f, ruleAt, 14), height: 6, borderRadius: 3, background: MET }} />
      {sums && sums.map((sm, ci) => {
        const s = sumStarts[ci] ?? INF;
        const red = sumRed && sumRed[0] === ci && f >= sumRed[1];
        return (
          <div key={ci} style={{ position: 'absolute', left: x0 + ci * CW, top: y + rows.length * RH + 16, width: CW, textAlign: 'center', fontSize: 84, fontWeight: 900, color: red ? RED : C.ink, ...fadeUp(f, s, 10) }}>{sm}</div>
        );
      })}
      {hlCol && f >= hlCol[1] && (
        <div style={{ position: 'absolute', left: x0 + hlCol[0] * CW, top: y - 10, width: CW, height: rows.length * RH + 10, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${hlCol[2]}`, background: 'rgba(245,159,10,0.07)', opacity: ease(f, hlCol[1], 8) }} />
      )}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>How many positive {mk(m1, 'multiples of 99')}, {mk(m2, 'less than 1,000,000')}, have {mk(m3, 'digit sum 18')}?</>
      ) : (
        <>How many positive {mk(m1, 'multiples of 999')} that are {mk(m2, <>less than <Tex tex={T`10^{9}`} size={sz * 1.05} /></>)} have {mk(m3, 'digit sum 27')}?</>
      )}
    </div>
  );
};
const CHS = ['91,125', '166,375', '500,500', '1,001,000', '1,001,001'];
const ChoiceRow: React.FC<{ y: number; size?: number; start?: number; end?: number; pulses?: number[]; redAt?: number[]; greenAt?: number }> = ({ y, size = 48, start = 0, end = INF, pulses = [], redAt = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const red = redAt[i] !== undefined && f >= redAt[i];
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, boxSizing: 'border-box', borderRadius: 20, padding: '8px 22px', fontSize: size, fontWeight: 800,
            background: green ? 'rgba(33,196,93,0.18)' : red ? 'rgba(239,67,67,0.12)' : C.card, border: `4px solid ${green ? OK : red ? RED : C.line}`,
            transform: `scale(${1 + 0.12 * p + (green ? 0.1 * Math.max(0, 1 - (f - greenAt) / 20) : 0)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ color: red ? RED : C.ink, textDecoration: red ? 'line-through' : 'none', textDecorationThickness: 5 }}>{c}</span>
            {green && <span style={{ color: OK, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** A spoken-number chip: pops in, optionally outlined. */
const NumChip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; dim?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = GRN, dim = 1, size = 64, children }) => (
  <Chip x={x} y={y} center start={start} end={end} color={color} soft size={size}>
    <span style={{ opacity: dim }}>{children}</span>
  </Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  return (
    <>
      <Strip tiles={Array(9).fill('')} g={3} cx={960} y={300} shimmer split={0} />
      <Chip x={60} y={130} start={wf(scene, 0, 'clementine')} color={VIO} size={52}>Clementine</Chip>
      <Chip x={560} y={600} center start={wf(scene, 0, 'nine hundred')} color={GRN} soft size={72}>÷ 999 ?</Chip>
      <Chip x={1360} y={600} center start={wf(scene, 0, 'twenty-seven')} color={AMB} soft size={72}>digit sum 27 ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'a'), wf(scene, 3, 'b'), wf(scene, 4, 'c'), wf(scene, 4, 'd'), wf(scene, 4, 'e')];
  return (
    <>
      <Strip tiles={Array(9).fill('?')} g={3} cx={960} y={300 - 180 * k} scale={1 - 0.4 * k} split={0} />
      <QCard y={260} w={1800} sz={56} m1={wf(scene, 1, 'multiples of')} m2={wf(scene, 2, 'less than')} m3={wf(scene, 2, 'digit sum')} />
      <ChoiceRow y={500} size={48} start={8} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zs = wf(scene, 0, 'zeros');
  const zero0 = wf(scene, 0, 'one with');
  return (
    <>
      <QCard y={120} w={1800} sz={48} />
      <ChoiceRow y={300} size={48} start={0} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 440, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap', fontSize: 84, fontWeight: 900, gap: 24 }}>
        <span style={{ opacity: ease(f, 0, 10) }}><Tex tex={T`10^{9} =`} size={72} /></span>
        <span style={{ opacity: ease(f, zero0, 8), color: GRN }}>1</span>
        {Array.from({ length: 9 }, (_, i) => {
          const s = zs + i * 4;
          return <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.6 + 0.4 * ease(f, s, 8)})`, color: C.ink }}>0</span>;
        })}
      </div>
      <Strip tiles={[0, 1, 2, 3, 4, 5].map((i) => ({ t: '0', start: wf(scene, 0, 'zeros in'), grey: true })).concat([{ t: '9', start: wf(scene, 0, 'short ones'), grey: false }, { t: '9', start: wf(scene, 0, 'short ones'), grey: false }, { t: '9', start: wf(scene, 0, 'short ones'), grey: false }])} g={3} cx={960} y={600} scale={0.9} start={wf(scene, 0, 'every number')} split={0} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={110} w={1800} sz={48} />
    <ChoiceRow y={282} size={48} start={0} />
    <Countdown scene={scene} seconds={5} x={960} y={630} tick={TICK} />
  </>
);

// ---------- solution 1: three blocks ----------
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const mv = ease(f, L2 - 6, 20);
  const sp = wf(scene, 0, 'left');
  const dig = ['2', '3', '4', '3', '1', '5', '4', '5', '0'];
  const swap = wf(scene, 4, 'each');
  const t1 = ease(f, swap, 14);
  return (
    <>
      <Strip tiles={dig} g={3} cx={960} y={300 - 175 * mv} scale={1 - 0.4 * mv} split={sp - 6} tint={sp - 6}
        labels={[['left', wf(scene, 0, 'left')], ['middle', wf(scene, 0, 'middle')], ['right', wf(scene, 0, 'right')]]} labelSize={48} />
      {/* L2 */}
      <Win from={L2 + 4} to={L3}>
        <EqSplit x={160} y={330} size={76} parts={[[T`1000`, wf(scene, 1, 'thousand')], [T`= 999`, wf(scene, 1, 'nine hundred')], [T`+ 1`, wf(scene, 1, 'plus one')]]} />
        <EqSplit x={160} y={470} size={76} parts={[[T`1000 \div 999`, wf(scene, 1, 'leaves')], [W('→ remainder'), wf(scene, 1, 'remainder')], [T`1`, wf(scene, 1, 'remainder one', 1)]]} />
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <EqSplit x={160} y={330} size={76} parts={[[T`1{,}000{,}000`, wf(scene, 2, 'one million')], [T`= 1000 \times 1000`, wf(scene, 2, 'one thousand')]]} />
        <EqSplit x={160} y={470} size={76} parts={[[T`1{,}000{,}000 \div 999`, wf(scene, 2, 'so it')], [W('→ remainder'), wf(scene, 2, 'remainder')], [T`1`, wf(scene, 2, 'remainder one', 1)]]} />
      </Win>
      {/* L4 */}
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 120, top: 330, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ position: 'relative', display: 'inline-block', width: 250 + 290 * t1, height: 72 }}>
            <span style={{ position: 'absolute', left: 0, opacity: 1 - t1 }}>number =</span>
            <span style={{ position: 'absolute', left: 0, opacity: t1 }}>same remainder as</span>
          </span>
          {L_}
          <span style={{ position: 'relative', display: 'inline-block', width: 330 - 255 * t1, height: 72 }}>
            <span style={{ position: 'absolute', left: 0, opacity: 1 - t1 }}>× 1,000,000</span>
            <span style={{ position: 'absolute', left: 0, opacity: t1 }}>× 1</span>
          </span>
          <span>+</span>
          {M_}
          <span style={{ position: 'relative', display: 'inline-block', width: 210 - 135 * t1, height: 72 }}>
            <span style={{ position: 'absolute', left: 0, opacity: 1 - t1 }}>× 1000</span>
            <span style={{ position: 'absolute', left: 0, opacity: t1 }}>× 1</span>
          </span>
          <span>+</span>
          {R_}
        </div>
        <EqSplit x={160} y={470} size={72} parts={[[<span key="a" style={{ fontWeight: 900 }}>{L_}</span>, wf(scene, 5, 'blocks add')], [<span key="p1">+</span>, wf(scene, 5, 'add up')], [<span key="b">{M_}</span>, wf(scene, 5, 'add up')], [<span key="p2">+</span>, wf(scene, 5, 'up to')], [<span key="c">{R_}</span>, wf(scene, 5, 'up to')]]} />
        <Chip x={160} y={620} start={wf(scene, 5, 'multiple too')} color={GRN} soft size={56}>multiple of 999 too</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-sums ----------
const Sums: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <EqSplit x={960} y={170} size={72} center parts={[[T`0 <`, wf(scene, 0, 'positive')], [L_, wf(scene, 0, 'three')], [<span key="a">+</span>, wf(scene, 0, 'blocks')], [M_, wf(scene, 0, 'blocks')], [<span key="b">+</span>, wf(scene, 0, 'add')], [R_, wf(scene, 0, 'add')], [T`\le 3 \times 999`, wf(scene, 0, 'at most')]]} />
      <Strip tiles={Array(9).fill('9')} g={3} cx={960} y={330} scale={0.8} split={0} tint={0} start={wf(scene, 0, 'times')} end={L2} />
      <Win from={L2} to={INF}>
        <NumChip x={420} y={420} start={wf(scene, 1, 'nine hundred')} size={80}>999</NumChip>
        <NumChip x={960} y={420} start={wf(scene, 1, 'one thousand')} size={80}>1998</NumChip>
        <NumChip x={1500} y={420} start={wf(scene, 1, 'two thousand')} size={80}>2997</NumChip>
        <Label x={960} y={600} size={56} color={C.muted} start={wf(scene, 1, 'or')}>the three possible block sums</Label>
      </Win>
    </>
  );
};

// ---------- sol1-carries ----------
const Carries: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const col = [wf(scene, 0, 'column by'), wf(scene, 0, 'column by', 2), wf(scene, 0, 'and the')];
  const gs = [[0, 0, 0], [0, 0, 0], [0, 0, 0]].map((r, ri) => r.map((_, ci) => 4 + ri * 6 + ci * 2));
  // carry hop (L3)
  const hop = ease(f, wf(scene, 2, 'one next'), 24);
  const c3 = wf(scene, 2, 'swaps');
  return (
    <>
      <Grid cx={600} y={190} rows={[['', '', ''], ['', '', ''], ['', '', '']]} starts={gs} sums={['?', '?', '?']} sumStarts={col} names={4} ruleAt={col[0] - 8} end={L4} />
      <Chip x={600} y={620} center start={wf(scene, 0, 'until a')} end={L3} color={AMB} size={64}>carry?</Chip>
      {/* L2: 5 + 7 */}
      <Win from={L2 + 4} to={L3}>
        <EqSplit x={1020} y={190} size={80} parts={[[T`8`, wf(scene, 1, 'eight')], [T`+ 6`, wf(scene, 1, 'six')], [T`= 14`, wf(scene, 1, 'is fourteen')]]} />
        <Chip x={1020} y={330} start={wf(scene, 1, 'had sum')} color={AMB} soft size={60}>digit sum: 14</Chip>
        <EqSplit x={1020} y={470} size={80} parts={[[T`14`, wf(scene, 1, 'but fourteen')], [W('has digit sum'), wf(scene, 1, 'has digit')], [T`5`, wf(scene, 1, 'sum five', 1)]]} />
      </Win>
      {/* L3: the carry hops */}
      <Win from={L3} to={L4}>
        <Label x={1170} y={190} size={52} color={C.muted} start={0}>tens</Label>
        <Label x={1570} y={190} size={52} color={C.muted} start={0}>ones</Label>
        <div style={{ position: 'absolute', left: 1070, top: 270, width: 200, height: 170, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${VIO}`, background: VT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: VIO }}>
          {f >= L3 + 98 ? '+1' : ''}
        </div>
        <div style={{ position: 'absolute', left: 1470, top: 270, width: 200, height: 170, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: AMB, opacity: ease(f, c3, 8) }}>
          {hop > 0.5 ? '4' : '14'}
        </div>
        {f >= wf(scene, 2, 'one next') && (
          <div style={{ position: 'absolute', left: 1570 - 50 - 400 * hop, top: 300 - 90 * Math.sin(Math.PI * hop), width: 100, height: 100, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: hop < 1 ? 1 : 0 }}>1</div>
        )}
        <Chip x={1370} y={560} center start={wf(scene, 2, 'nine gone')} color={RED} size={84}>−9</Chip>
      </Win>
      {/* L4: rule card */}
      <Win from={L4} to={INF}>
        <Card x={90} y={180} w={900} h={380} color={VIO} start={L4} />
        <Label x={130} y={205} center={false} size={50} start={wf(scene, 3, 'number\'s')}>digit sum of the number</Label>
        <Label x={130} y={330} center={false} size={50} start={wf(scene, 3, 'block sum\'s')}>= digit sum of the block sum</Label>
        <Label x={130} y={455} center={false} size={50} color={RED} start={wf(scene, 3, 'plus')}>+ 9 for every carry</Label>
      </Win>
      {/* L5: 27 on each */}
      <Win from={L5} to={L6}>
        {[[999, 'block sums', 0], [1998, 'block sums', 14], [2997, 'block sums', 28]].map(([v, p, o], i) => (
          <div key={i}>
            <NumChip x={1130} y={230 + i * 140} start={wf(scene, 4, p as string, 0, o as number)} size={64}>{String(v)}</NumChip>
            <Label x={1260} y={238 + i * 140} center={false} size={56} color={OK} start={wf(scene, 4, 'twenty-seven', 0, i * 6)}>digit sum 27</Label>
          </div>
        ))}
      </Win>
      {/* L6 */}
      <Win from={L6} to={INF}>
        <EqSplit x={1080} y={230} size={76} parts={[[W('digit sum'), wf(scene, 5, 'digit sum')], [T`\ge 27`, wf(scene, 5, 'below')]]} />
        <EqSplit x={1080} y={360} size={76} parts={[[W('digit sum'), wf(scene, 5, 'exactly')], [T`= 27`, wf(scene, 5, 'exactly', 0, 12)]]} />
        <Label x={1080} y={490} center={false} size={52} color={C.muted} start={wf(scene, 5, 'means')}>exactly when</Label>
        <Chip x={1080} y={580} start={wf(scene, 5, 'no carries')} color={OK} size={64}>no carries</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-columns ----------
const Columns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const gr = ease(f, wf(scene, 0, 'fourth'), 12);
  const w = (p: string, nth = 0) => wf(scene, 1, p, 0, 0, nth);
  const st = [[w('two'), w('three', 1), w('four')], [w('three', 2), w('one'), w('five')], [w('four', 1), w('five', 1), w('zero')]];
  return (
    <>
      <Win from={0} to={L2}>
        <NumChip x={420} y={200} start={0} size={80}>999</NumChip>
        <NumChip x={960} y={200} start={0} size={80} color={MET} dim={1 - 0.6 * gr}>1998</NumChip>
        <NumChip x={1500} y={200} start={0} size={80} color={MET} dim={1 - 0.6 * gr}>2997</NumChip>
        <Label x={960} y={340} size={52} color={RED} start={wf(scene, 0, 'fourth')}>1998 and 2997 need a fourth digit: a carry</Label>
        <EqSplit x={960} y={500} size={72} center parts={[[L_, wf(scene, 0, 'blocks')], [<span key="a">+</span>, wf(scene, 0, 'add')], [M_, wf(scene, 0, 'add')], [<span key="b">+</span>, wf(scene, 0, 'to')], [R_, wf(scene, 0, 'to')], [T`= 999`, wf(scene, 0, 'exactly', 0, 6)]]} />
      </Win>
      <Win from={L2} to={INF}>
        <Grid cx={960} y={170} start={L2} rows={[['2', '3', '4'], ['3', '1', '5'], ['4', '5', '0']]} starts={st}
          sums={['9', '9', '9']} sumStarts={[w('four', 1) + 8, w('five', 1) + 8, w('zero') + 6]} names={wf(scene, 1, 'that means')} ruleAt={wf(scene, 1, 'that means')} />
      </Win>
    </>
  );
};

// ---------- sol1-count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const pairs = Array.from({ length: 10 }, (_, k) => [k, 9 - k]);
  const p0 = w(1, 'from zero');
  const bars = Array.from({ length: 10 }, (_, k) => 10 - k);
  const bs = [w(2, 'top digit'), w(2, 'nine ways'), ...[0, 1, 2, 3, 4, 5, 6].map((j) => w(2, 'each step') + 8 + j * 9), w(2, 'just one')];
  const BX = 880, BY = 780, BWD = 84, UNIT = 38;
  return (
    <>
      <Win from={0} to={L2}>
        <Grid cx={520} y={190} rows={[['2', '3', '4'], ['3', '1', '5'], ['4', '5', '0']]} starts={[[0, 0, 0], [0, 0, 0], [0, 0, 0]]} sums={['9', '9', '9']} sumStarts={[0, 0, 0]} names={0} ruleAt={0} hlCol={[0, w(0, 'how many'), AMB]} />
        <Chip x={1280} y={230} center start={w(0, 'work')} color={OK} size={64}>✓ any blocks like that</Chip>
        <Eq x={1000} y={420} size={96} start={w(0, 'three digits')} tex={`${gtx('?')} + ${vtx('?')} + ${atx('?')} = 9`} />
      </Win>
      <Win from={L2} to={L3}>
        <Label x={130} y={150} center={false} size={64} color={GRN} start={w(1, 'top digit')}>top digit 0</Label>
        <Chip x={740} y={150} start={w(1, 'in ten')} color={VIO} soft size={64}>10 ways</Chip>
        {pairs.map(([a, b], k) => (
          <Chip key={k} x={130 + (k % 5) * 350} y={330 + Math.floor(k / 5) * 130} start={p0 + k * 5} color={k === 0 ? GRN : VIO} soft size={64}>({a}, {b})</Chip>
        ))}
        <Label x={130} y={620} center={false} size={56} color={C.muted} start={w(1, 'from zero', 0, 12)}>the other two digits add to 9</Label>
      </Win>
      <Win from={L3} to={INF}>
        <Label x={100} y={260} center={false} size={56} color={GRN} start={w(2, 'top digit')}>top digit 0: 10 ways</Label>
        <Label x={100} y={350} center={false} size={56} color={VIO} start={w(2, 'nine ways')}>top digit 1: 9 ways</Label>
        <Chip x={100} y={450} start={w(2, 'loses')} color={RED} size={60}>−1 each step</Chip>
        <Label x={100} y={570} center={false} size={56} color={AMB} start={w(2, 'just one')}>top digit 9: 1 way</Label>
        {bars.map((v, k) => {
          const s = bs[k];
          const h = v * UNIT * ease(f, s, 12);
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: BX + k * 96, top: BY - h, width: BWD, height: h, borderRadius: '12px 12px 0 0', background: k === 0 ? GRN : VIO, opacity: 0.9 }} />
              <div style={{ position: 'absolute', left: BX + k * 96 - 10, top: BY - h - 60, width: BWD + 20, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, s + 6, 8) }}>{v}</div>
              <div style={{ position: 'absolute', left: BX + k * 96 - 10, top: BY + 8, width: BWD + 20, textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.muted, opacity: ease(f, s, 8) }}>{k}</div>
            </div>
          );
        })}
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={100} y={120} size={72} parts={[[T`10`, w(3, 'ten')], [T`+ 9`, w(3, 'nine')], [T`+ 8`, w(3, 'eight')], [T`+ \cdots + 1`, w(3, 'one')], [T`= 55`, w(3, 'fifty-five')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- sol1-answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const end = lineEnd(scene, 1);
  const num1 = w(1, 'one hundred');
  const num2 = w(1, 'three hundred');
  return (
    <>
      <Grid cx={480} y={225} rows={[['2', '3', '4'], ['3', '1', '5'], ['4', '5', '0']]} starts={[[0, 0, 0], [0, 0, 0], [0, 0, 0]]} sums={['9', '9', '9']} sumStarts={[0, 0, 0]} names={0} ruleAt={0} />
      {[0, 1, 2].map((c) => (
        <Chip key={c} x={480 + (c - 1) * CW} y={135} center start={w(0, 'fifty-five', c)} color={GRN} size={56}>55</Chip>
      ))}
      <EqSplit x={1000} y={300} size={86} parts={[[T`55`, w(0, 'fifty-five')], [T`\times 55`, w(0, 'fifty-five', 1)], [T`\times 55`, w(0, 'fifty-five', 2)], [T`=`, w(0, 'gives')]]} />
      <div style={{ position: 'absolute', left: 1000, top: 430, whiteSpace: 'nowrap', fontWeight: 900, fontSize: 130, color: f < num1 ? C.ink : OK, opacity: ease(f, w(0, 'gives'), 8), transform: `scale(${f < num1 ? 1 : 1 + 0.06 * Math.max(0, 1 - (f - num1) / 18)})`, transformOrigin: '0 50%' }}>
        {f < num1 ? '?' : f < num2 ? '166,' : '166,375'}
      </div>
      <ChoiceRow y={715} size={48} start={0} greenAt={w(1, 'choice')} />
      <Confetti x={1450} y={500} start={end} seed={7} />
      <Chime start={end} />
          </>
  );
};

// ---------- sol2: dots and bars ----------
const DOT = 72;
const DotsBars: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const bar0 = w(1, 'two bars', 0, -6), bar1 = bar0 + 12;
  const k = ease(f, bar0 + 6, 18);
  const dotX = (i: number) => 960 - 400 - 80 * k + i * 100 + 80 * k * ((i >= 2 ? 1 : 0) + (i >= 6 ? 1 : 0));
  const dotStart = (i: number) => w(0, 'draw nine') + 6 + i * 6;
  const gc = [0.5, 3.5, 7].map((m) => m);
  void gc;
  const ctr = (a: number, b: number) => (dotX(a) + dotX(b)) / 2 + DOT / 2;
  const cts = [ctr(0, 1), ctr(2, 5), ctr(6, 8)];
  const bx = [(dotX(1) + dotX(2)) / 2 + DOT / 2, (dotX(5) + dotX(6)) / 2 + DOT / 2];
  const slots = ['●', '●', '|', '●', '●', '●', '●', '|', '●', '●', '●'];
  const SX = 960 - (11 * 112 - 12) / 2;
  return (
    <>
      <Chip x={1500} y={150} start={w(0, 'fifty-five')} end={L3} color={GRN} size={64}>55</Chip>
      <Win from={0} to={L3}>
        {Array.from({ length: 9 }, (_, i) => {
          const s = dotStart(i);
          return <div key={i} style={{ position: 'absolute', left: dotX(i), top: 400, width: DOT, height: DOT, borderRadius: '50%', background: GRN, transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 4) }} />;
        })}
        <Label x={960} y={540} size={56} color={C.muted} start={w(0, 'total of')} end={bar0}>total: 9</Label>
        {[bar0, bar1].map((b, j) => {
          const d = ease(f, b, 12);
          return <div key={j} style={{ position: 'absolute', left: bx[j] - 9, top: 330 + 150 * Math.pow(d, 1.5) - 150, width: 18, height: 150, borderRadius: 9, background: VIO, opacity: ease(f, b, 4) }} />;
        })}
        {[[2, w(1, 'top')], [4, w(1, 'then the', 0)], [3, w(1, 'then the', 1)]].map(([d, s], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: cts[i] - 60, top: 540, width: 120, textAlign: 'center', fontSize: 76, fontWeight: 900, color: BCOL[i], opacity: ease(f, s as number, 8) }}>{d}</div>
            <div style={{ position: 'absolute', left: cts[i] - 120, top: 640, width: 240, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, s as number, 8) }}>{['top', 'middle', 'bottom'][i]}</div>
          </div>
        ))}
      </Win>
      <Win from={L3} to={INF}>
        {slots.map((sy, i) => {
          const s = w(2, 'eleven') + i * 3;
          const pick = f >= w(2, 'two spots') && sy === '|';
          return (
            <div key={i} style={{ position: 'absolute', left: SX + i * 112, top: 230, width: 100, height: 110, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${pick ? AMB : '#cfd4e2'}`, background: pick ? 'rgba(245,159,10,0.15)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: sy === '|' ? VIO : GRN, opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>
              {f >= w(2, 'nine dots') ? sy : ''}
            </div>
          );
        })}
        <Win from={0} to={L4}>
          <Label x={960} y={400} size={64} start={w(2, 'nine dots')}>9 dots + 2 bars = 11 spots</Label>
          <Label x={960} y={500} size={52} color={AMB} start={w(2, 'which two')}>choose 2 of the 11 spots for the bars</Label>
        </Win>
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={960} y={400} size={96} center parts={[[T`\dfrac{11 \times 10}{2}`, w(3, 'eleven')], [T`= 55`, w(3, 'fifty-five')]]} lastColor={OK} />
        <Label x={960} y={640} size={52} color={C.muted} start={w(3, 'because')} end={L5}>÷ 2: the two bars look alike</Label>
      </Win>
      <Win from={L5} to={INF}>
        <Chip x={160} y={640} start={w(4, 'small total')} color={VIO} soft size={56}>small total, few places</Chip>
        <Chip x={940} y={640} start={w(4, 'few places', 0, 6)} color={GRN} size={56}>→ dots and bars</Chip>
        <Label x={160} y={750} center={false} size={52} color={C.muted} start={w(4, 'with nine')}>with 9 in all, no digit can go over</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const redAt = [w(5, 'choice a'), INF, w(3, 'choice c'), w(2, 'choice d'), w(0, 'choice e')];
  void f;
  return (
    <>
      <ChoiceRow y={125} size={48} start={0} redAt={redAt} />
      {/* L1: choice E */}
      <Win from={0} to={S(1)}>
        <EqSplit x={960} y={380} size={84} center parts={[[T`1{,}001{,}001`, w(0, 'counts')], [W('multiples of'), w(0, 'multiple')], [T`999`, w(0, 'nine hundred')], [W('below'), w(0, 'below')], [T`10^{9}`, w(0, 'ten to')]]} />
      </Win>
      {/* L2: all nines */}
      <Win from={S(1)} to={S(2)}>
        <Chip x={960} y={330} center start={w(1, 'twenty-seven')} color={VIO} soft size={64}>digit sum 27?</Chip>
        <div style={{ position: 'absolute', left: 960, top: 450, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 100, fontWeight: 900, opacity: ease(f, w(1, 'all nines'), 10) }}>
          <span style={{ color: GRN }}>999</span>,<span style={{ color: VIO }}>999</span>,<span style={{ color: AMB }}>999</span>
        </div>
        <EqSplit x={960} y={620} size={84} center parts={[[W('digit sum'), w(1, 'gives')], [T`= 81`, w(1, 'eighty-one')]]} lastColor={RED} />
      </Win>
      {/* L3: choice D */}
      <Win from={S(2)} to={S(3)}>
        <EqSplit x={960} y={350} size={90} center parts={[[T`1{,}001{,}001 - 1`, w(2, 'one less')]]} />
        <div style={{ position: 'absolute', left: 960, top: 520, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 84, fontWeight: 900, opacity: ease(f, w(2, 'only that'), 10) }}>
          <span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 8 }}>999,999,999</span>
        </div>
        <Label x={960} y={650} size={52} color={C.muted} start={w(2, 'only that')}>just that one thrown out</Label>
      </Win>
      {/* L4: choice C */}
      <Win from={S(3)} to={S(4)}>
        <EqSplit x={960} y={350} size={84} center parts={[[L_, w(3, 'three blocks')], [<span key="a">+</span>, w(3, 'blocks')], [M_, w(3, 'add')], [<span key="b">+</span>, w(3, 'add', 0, 6)], [R_, w(3, 'to')], [T`= 999`, w(3, 'nine hundred')]]} />
        <Chip x={960} y={540} center start={w(3, 'without')} color={AMB} size={64}>no carry check!</Chip>
      </Win>
      {/* L5: 009 + 009 + 981 */}
      <Win from={S(4)} to={S(5)}>
        <Grid cx={620} y={230} rows={[['0', '0', '9'], ['0', '0', '9'], ['9', '8', '1']]} starts={[[w(4, 'nine'), w(4, 'nine'), w(4, 'nine')], [w(4, 'nine', 1), w(4, 'nine', 1), w(4, 'nine', 1)], [w(4, 'eighty-one', 0, -20), w(4, 'eighty-one'), w(4, 'eighty-one', 0, 8)]]}
          sums={['9', '9', '9']} sumStarts={[w(4, 'ninety-nine', 0, 0), w(4, 'ninety-nine', 0, 3), w(4, 'ninety-nine', 0, 6)]} names={w(4, 'but')} ruleAt={w(4, 'add')} redCol={[2, w(4, 'carry')]} />
        <Eq x={1180} y={300} size={80} start={w(4, 'a carry')} tex={T`9 + 9 + 1 = 19`} color={RED} />
        <Chip x={1180} y={440} start={w(4, 'carry', 0, 8)} color={RED} soft size={56}>carry 1 →</Chip>
        <Chip x={1180} y={600} start={w(4, 'thirty-six')} color={RED} size={72}>digit sum 36</Chip>
      </Win>
      {/* L6: choice A */}
      <Win from={S(5)} to={INF}>
        <EqSplit x={140} y={330} size={110} parts={[[T`45^{3}`, w(5, 'forty-five')]]} />
        {[10, 11].map((n, r) => (
          <div key={n}>
            <Label x={760} y={380 + r * 150} center={false} size={64} color={r === 0 ? RED : OK} start={w(5, r === 0 ? 'ten' : 'eleven')}>{n}</Label>
            <div style={{ position: 'absolute', left: 880, top: 380 + r * 150, display: 'flex', gap: 10, opacity: ease(f, w(5, r === 0 ? 'ten' : 'eleven'), 10) }}>
              {Array.from({ length: n }, (_, i) => (
                <div key={i} style={{ width: 68, height: 76, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${r === 0 ? RED : OK}`, background: '#fff' }} />
              ))}
            </div>
          </div>
        ))}
        <Label x={760} y={680} center={false} size={52} color={C.muted} start={w(5, 'instead of')}>10 spots: one too few</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard variant y={190} w={1800} sz={56} m1={wf(scene, 0, 'multiples of')} m2={wf(scene, 0, 'less than')} m3={wf(scene, 0, 'digit sum')} />
    <Strip tiles={Array(6).fill('?')} g={2} cx={960} y={520} split={0} start={wf(scene, 0, 'how many')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard variant y={130} w={1800} sz={48} />
    <Strip tiles={Array(6).fill('?')} g={2} cx={640} y={420} scale={0.9} split={0} />
    <Countdown scene={scene} seconds={5} x={1500} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const end = lineEnd(scene, 3);
  const flip = w(3, 'thousand') - S(3);
  return (
    <>
      <Win from={0} to={S(1)}>
        <EqSplit x={150} y={150} size={80} parts={[[T`100`, w(0, 'one hundred')], [T`= 99 + 1`, w(0, 'remainder')]]} />
        <EqSplit x={150} y={290} size={80} parts={[[T`100 \div 99`, w(0, 'divide')], [W('→ remainder'), w(0, 'ninety-nine')], [T`1`, w(0, 'ninety-nine', 0, 10)]]} />
        <Strip tiles={['2', '1', '4', '5', '3', '0']} g={2} cx={960} y={520} split={w(0, 'three blocks', 0, -6)} tint={w(0, 'three blocks', 0, -6)} labels={[['2 digits', w(0, 'blocks', 0, 2)], ['2 digits', w(0, 'blocks', 0, 8)], ['2 digits', w(0, 'blocks', 0, 14)]]} />
      </Win>
      <Win from={S(1)} to={S(2)}>
        <NumChip x={420} y={200} start={w(1, 'ninety-nine')} size={80}>99</NumChip>
        <NumChip x={960} y={200} start={w(1, 'one hundred')} size={80}>198</NumChip>
        <NumChip x={1500} y={200} start={w(1, 'two hundred')} size={80}>297</NumChip>
        {[420, 960, 1500].map((x, i) => (
          <Label key={i} x={x} y={330} size={56} color={OK} start={w(1, 'digit sum', 0, i * 8)}>digit sum 18</Label>
        ))}
        <Chip x={960} y={500} center start={w(1, 'no carries')} color={OK} size={72}>no carries again</Chip>
      </Win>
      <Win from={S(2)} to={INF}>
        <Grid cx={520} y={190} rows={[['1', '2'], ['3', '6'], ['5', '1']]} starts={[[0, 0], [0, 0], [0, 0]]} sums={['9', '9']} sumStarts={[w(2, 'adds'), w(2, 'adds', 0, 8)]} names={0} ruleAt={0} start={S(2)} />
        {[0, 1].map((c) => (
          <Chip key={c} x={520 + (c - 0.5) * CW} y={90} center start={w(2, 'fifty-five', c ? 0 : 0, c * 6)} color={GRN} size={56}>55</Chip>
        ))}
        <EqSplit x={1020} y={250} size={96} parts={[[T`55`, w(2, 'fifty-five', 1)], [T`\times 55`, w(2, 'fifty-five', 2)], [T`=`, w(2, 'gives')]]} />
        <div style={{ position: 'absolute', left: 1020, top: 400, fontSize: 130, fontWeight: 900, whiteSpace: 'nowrap', color: f < S(3) + flip ? C.ink : OK, opacity: ease(f, w(2, 'gives'), 8), transform: `scale(${f < S(3) + flip ? 1 : 1 + 0.08 * Math.max(0, 1 - (f - S(3) - flip) / 18)})`, transformOrigin: '0 50%' }}>
          {f < S(3) + flip ? '?' : '3025'}
        </div>
      </Win>
      <Confetti x={1400} y={470} start={end + S(3) - S(3)} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 3);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const dig = ['2', '3', '4', '3', '1', '5', '4', '5', '0'];
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={150} size={72} weight={900} start={w(0, 'multiples of')}>a multiple of 999</Label>
        <Strip tiles={dig} g={3} cx={960} y={300} scale={0.8} split={0} tint={0} />
        <Label x={960} y={600} size={64} color={GRN} weight={900} start={w(0, 'add')}>add the three blocks</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Chip x={960} y={200} center start={w(1, 'each carry')} color={RED} soft size={72}>each carry: −9 when you add the blocks</Chip>
        <Chip x={960} y={400} center start={w(2, 'no carries')} color={OK} soft size={72}>no carries: each column adds to 9</Chip>
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="Enjoy the blocks!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-blocks': Blocks,
  'sol1-sums': Sums,
  'sol1-carries': Carries,
  'sol1-columns': Columns,
  'sol1-count': Count,
  'sol1-answer': Answer,
  sol2: DotsBars,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 9-slot strip in three block colours, ÷ 999 and Σ digits = 27 chips. No answer, no choices.
export const Thumb: React.FC = () => {
  const dig = ['2', '3', '4', '3', '1', '5', '4', '5', '0'];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Under a', <span key="u" style={{ color: RED }}>Billion?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
        <div style={{ display: 'flex', gap: 22 }}>
          {[0, 1, 2].map((b) => (
            <div key={b} style={{ display: 'flex', gap: 5 }}>
              {dig.slice(b * 3, b * 3 + 3).map((d, i) => (
                <div key={i} style={{ width: 60, height: 100, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: BSOFT[b], border: `5px solid ${BCOL[b]}` }}>{d}</div>
              ))}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 24 }}>
          <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 72, fontWeight: 900, transform: 'rotate(-3deg)' }}>÷ 999</div>
          <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 72, fontWeight: 900, transform: 'rotate(2deg)' }}>Σ = 27</div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void Aw;

