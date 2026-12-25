import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-four-six-ten-totals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // totals green
const OK = C.green;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const MUTED = C.muted;
const COL: Record<string, string> = { a: VIO, b: BLU, c: AMB };
const L_BLUE = '#dbeafe';
const L_YEL = '#fef3c7';
const L_GRN = '#d1fae5';

/** Colour the letters a, b, c (purple, blue, orange). Skips \commands, \text{..} and \textcolor{..}. */
const P = (tex: string) =>
  tex.replace(/\\textcolor\{[^}]*\}|\\text\{[^}]*\}|\\[a-zA-Z]+|[abc]/g, (m) => (m.length > 1 ? m : T`\textcolor{${COL[m]}}{${m}}`));
const px = (tex: string, size = 56, color: string = C.ink) => <Tex tex={P(tex)} size={size} color={color} />;
const red = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string, number, number?, string?];
/** Parts on one baseline, each fading in at its own frame (optional end frame; optional colour). */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; box?: string }> = ({ x, y, parts, size = 56, center = false, end = INF, box }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7), border: box ? `6px solid ${box}` : undefined, borderRadius: 22, padding: box ? '4px 22px' : 0 }}>
      {parts.map(([t, s, e = INF, col], i) => {
        if (f >= e) return null;
        const tex = (/^\s*([+\-=]|\\times|\\cdot|\\to(?![a-z])|\\div)/.test(t) ? '{}' : '') + t + (/([+\-=]|\\times|\\cdot|\\to|\\div)\s*$/.test(t) ? '{}' : '');
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8) * (1 - ease(f, e - 6, 6)), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontWeight: 800 }}>
            <Tex tex={P(tex)} size={size} color={col ?? C.ink} />
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, pad = 28, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: `6px ${pad}px`, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Chime: React.FC<{ start: number; vol?: number }> = ({ start, vol = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={vol} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- the ladder: one rung per power, bottom (sum) to top (fifth powers) ----------
const RL = ['a+b+c', 'a^2+b^2+c^2', 'a^3+b^3+c^3', 'a^4+b^4+c^4', 'a^5+b^5+c^5'];
type Ghost = { t: string; land: number; red: number; gone: number };
type GapTag = { i: number; t: string; from: number; to?: number; red?: number };
const Ladder: React.FC<{
  x: number; yb: number; w: number; gap: number; h?: number; size?: number;
  vals?: Record<number, [string, number]>; hot?: [number, number, number][]; ghosts?: Record<number, Ghost>; climber?: [number, number][]; gaps?: GapTag[]; start?: number; topGreen?: boolean;
}> = ({ x, yb, w, gap, h = 96, size = 52, vals = {}, hot = [], ghosts = {}, climber = [], gaps = [], start = 0, topGreen = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const topY = yb - 4 * gap - h / 2 - 12;
  let cy = climber.length ? yb - climber[0][0] * gap : 0;
  climber.forEach(([r, fr], k) => {
    if (k > 0 && f >= fr) cy = yb - climber[k - 1][0] * gap + (-(r - climber[k - 1][0]) * gap) * ease(f, fr, 14);
  });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) }}>
      {[x - 26, x + w + 16].map((rx) => (
        <div key={rx} style={{ position: 'absolute', left: rx, top: topY, width: 10, height: yb + h / 2 + 12 - topY, borderRadius: 5, background: '#cfd5e6' }} />
      ))}
      {RL.map((tx, i) => {
        const y = yb - i * gap - h / 2;
        const v = vals[i];
        const filled = !!v && f >= v[1];
        const g = ghosts[i];
        const gOn = !!g && f >= g.land && f < g.gone;
        const gRed = !!g && f >= g.red;
        const glow = hot.some(([r, a, b]) => r === i && f >= a && f < b);
        const top = i === 4 && topGreen;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${glow ? VIO : top ? GRN : C.line}`, borderRadius: 24, boxShadow: glow ? `0 0 26px ${VIO}` : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', whiteSpace: 'nowrap' }}>
            <Tex tex={P(tx + ' =')} size={size} />
            <div style={{ minWidth: 110, textAlign: 'center', fontSize: size * 1.15, fontWeight: 900, lineHeight: 1 }}>
              {filled ? (
                <span style={{ color: GRN, display: 'inline-block', transform: `scale(${Math.min(1.15, pop(f, v![1]))})` }}>{v![0]}</span>
              ) : gOn ? (
                <span style={{ display: 'inline-block', color: gRed ? RED : MUTED, border: `4px dashed ${gRed ? RED : MUTED}`, borderRadius: 16, padding: '2px 14px', transform: `translateX(${gRed ? Math.sin(f * 1.4) * 8 * (1 - ease(f, g!.red, g!.gone - g!.red)) : 0}px) rotate(${gRed ? Math.sin(f * 1.4) * 4 : 0}deg)`, opacity: ease(f, g!.land, 8) * (1 - ease(f, g!.gone - 8, 8)) }}>{g!.t}</span>
              ) : (
                <span style={{ color: MUTED }}>?</span>
              )}
            </div>
          </div>
        );
      })}
      {gaps.map((gp, k) => {
        if (f < gp.from || (gp.to !== undefined && f >= gp.to)) return null;
        const isRed = gp.red !== undefined && f >= gp.red;
        return (
          <div key={k} style={{ position: 'absolute', left: x + w + 46, top: yb - gp.i * gap - gap / 2 - 32, fontSize: 48, fontWeight: 900, color: isRed ? RED : MUTED, border: `4px solid ${isRed ? RED : '#cfd5e6'}`, background: '#fff', borderRadius: 999, padding: '0 22px', opacity: ease(f, gp.from, 8) * (gp.to !== undefined ? 1 - ease(f, gp.to - 8, 8) : 1), transform: `scale(${pop(f, gp.from)})` }}>{gp.t}</div>
        );
      })}
      {climber.length > 0 && <div style={{ position: 'absolute', left: x - 21 - 26 + 5, top: cy - 21, width: 42, height: 42, borderRadius: '50%', background: VIO, boxShadow: `0 0 16px ${VIO}` }} />}
    </div>
  );
};

// ---------- question card + five choice chips ----------
const CH = ['34', '38', '42', '46', '50'];
const Hl: React.FC<{ win: [number, number][]; under?: number; children: React.ReactNode }> = ({ win, under = INF, children }) => {
  const f = useCurrentFrame();
  const on = win.some(([a, b]) => f >= a && f < b);
  return <span style={{ whiteSpace: 'nowrap', background: on ? 'rgba(245,159,10,0.28)' : 'transparent', borderRadius: 12, padding: '0 8px', borderBottom: f >= under ? `7px solid ${GRN}` : '7px solid transparent' }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; h1?: [number, number][]; h2?: [number, number][]; h3?: [number, number][]; under?: number; stack?: boolean }> = ({
  x = 60, y = 150, w, sz, start = 0, h1 = [], h2 = [], h3 = [], under = INF, stack = false,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, start, 10) }}>
      <div style={{ whiteSpace: 'nowrap' }}>Positive real numbers {px('a, b, c', sz)} satisfy</div>
      <div style={{ whiteSpace: 'nowrap', display: 'flex', flexDirection: stack ? 'column' : 'row', gap: stack ? 0 : 28, alignItems: stack ? 'flex-start' : 'center' }}>
        <Hl win={h1}>{px('a + b + c = 4,', sz)}</Hl>
        <Hl win={h2}>{px('a^2 + b^2 + c^2 = 6,', sz)}</Hl>
        <Hl win={h3}>{px('a^3 + b^3 + c^3 = 10', sz)}</Hl>
      </div>
      <div style={{ whiteSpace: 'nowrap' }}>What is <Hl win={[]} under={under}>{px('a^5 + b^5 + c^5', sz)}</Hl>?</div>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : MUTED, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- clue cards along the top of solution 1 ----------
type ClueItem = { label: string; value: string; start: number; end?: number; slot: number; glow?: [number, number][]; dashed?: boolean };
const ClueRow: React.FC<{ items: ClueItem[]; y?: number }> = ({ items, y = 126 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        if (f < it.start || f >= (it.end ?? INF)) return null;
        const g = (it.glow ?? []).some(([a, b]) => f >= a && f < b);
        return (
          <div key={i} style={{ position: 'absolute', left: 60 + it.slot * 350, top: y, width: 330, height: 70, boxSizing: 'border-box', background: '#fff', border: `5px ${it.dashed ? 'dashed' : 'solid'} ${g ? VIO : it.dashed ? GRN : C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: g ? `0 0 22px ${VIO}` : '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, it.start, 10), opacity: ease(f, it.start, 10) * (1 - ease(f, (it.end ?? INF) - 7, 7)) }}>
            <span style={{ color: MUTED }}>{it.label}</span>
            <span style={{ color: GRN, fontSize: 52, fontWeight: 900 }}>{it.value}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- 3 x 3 multiplication table ----------
type Cell = { tex: string; bg?: [string, number]; ring?: [number, number, string][] };
const Grid3: React.FC<{ cx: number; top: number; cell: number; rows: string[]; cols: string[]; cells: Cell[][]; start: number }> = ({ cx, top, cell, rows, cols, cells, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const left = cx - 1.5 * cell;
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {cols.map((c, j) => (
        <div key={j} style={{ position: 'absolute', left: left + j * cell, top: top - 62, width: cell, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{px(c, 52)}</div>
      ))}
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: left - 96, top: top + i * cell, width: 90, height: cell, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{px(r, 52)}</div>
      ))}
      {cells.map((row, i) =>
        row.map((cl, j) => {
          const bgOn = cl.bg && f >= cl.bg[1];
          const ring = (cl.ring ?? []).find(([a, b]) => f >= a && f < b);
          return (
            <div key={`${i}${j}`} style={{ position: 'absolute', left: left + j * cell, top: top + i * cell, width: cell, height: cell, boxSizing: 'border-box', border: '3px solid #b8bfd0', background: bgOn ? cl.bg![0] : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, outline: ring ? `7px solid ${ring[2]}` : undefined, outlineOffset: -7, zIndex: ring ? 2 : 1 }}>
              {px(cl.tex, 48)}
            </div>
          );
        }),
      )}
    </div>
  );
};

// ---------- the three hidden-number tiles ----------
const Tile: React.FC<{ x: number; y: number; letter?: string; value: string; w?: number; h?: number; vstart?: number }> = ({ x, y, letter, value, w = 170, h = 210, vstart = 0 }) => {
  const f = useCurrentFrame();
  const shown = value !== '?' && f >= vstart;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: 'rgba(123,97,255,0.14)', border: `6px solid ${VIO}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      {letter && <div style={{ fontSize: 90, fontWeight: 900, fontStyle: 'italic', lineHeight: 1 }}>{px(letter, 90)}</div>}
      <div style={{ fontSize: 96, fontWeight: 900, color: shown ? OK : MUTED, lineHeight: 1.05 }}>{shown ? value : '?'}</div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => at(scene, i, t);
  const redF = l(1, 0.1), goneF = l(1, 0.55);
  return (
    <>
      <Ladder
        x={100} yb={750} w={760} gap={130}
        vals={{ 0: ['4', 0], 1: ['6', 0], 2: ['10', 0] }}
        hot={[[0, l(0, 0.04), l(0, 0.14)], [1, l(0, 0.17), l(0, 0.27)], [2, l(0, 0.3), l(0, 0.4)]]}
        ghosts={{ 3: { t: '16?', land: l(0, 0.7), red: redF, gone: goneF } }}
        gaps={[
          { i: 0, t: '+2', from: l(0, 0.15) },
          { i: 1, t: '+4', from: l(0, 0.3) },
          { i: 2, t: '+6?', from: l(0, 0.65), to: goneF, red: redF },
        ]}
      />
      <Chip x={1080} y={330} start={l(0, 0.55)} end={l(1, 0.15)} color={VIO} soft size={64}>A pattern?</Chip>
      <Chip x={1080} y={480} start={l(1, 0.25)} color={RED} size={84}>It's a trap!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => at(scene, i, t);
  const pulses = [l(4, 0.1), l(4, 0.38), l(4, 0.66), l(5, 0.1), l(5, 0.5)];
  return (
    <>
      <QCard w={1800} sz={56} h1={[[l(1, 0.35), l(2, 0)]]} h2={[[l(2, 0.05), l(2, 0.45)]]} h3={[[l(2, 0.55), l(3, 0)]]} under={l(3, 0.6)} />
      <ChoiceRow x={60} y={560} size={64} pulses={pulses} start={l(4, 0)} />
    </>
  );
};

// ---------- asked ----------
const CLUE3: [string, string][] = [['sum', 'a + b + c = 4'], ['squares', 'a^2 + b^2 + c^2 = 6'], ['cubes', 'a^3 + b^3 + c^3 = 10']];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      {CLUE3.map(([lab, tx], i) => (
        <div key={i} style={{ position: 'absolute', left: 60 + i * 620, top: 160, width: 580, height: 170, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, l(0, 0.1 + i * 0.28), 12) }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: MUTED }}>{lab}</div>
          {px(tx, 54)}
        </div>
      ))}
      {['a', 'b', 'c'].map((ch, i) => (
        <div key={ch} style={fadeUp(f, l(1, 0.05 + i * 0.1), 12)}>
          <Tile x={110 + i * 210} y={450} letter={ch} value="?" />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 840, top: 480, width: 900, height: 160, boxSizing: 'border-box', border: `6px dashed ${GRN}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, l(1, 0.5), 12) }}>
        {px('a^5 + b^5 + c^5 = ?', 76)}
      </div>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} sz={48} y={140} stack />
    <ChoiceRow x={60} y={580} size={52} />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: catch the numbers ----------
const SolPairs: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => at(scene, i, t);
  const sq = l(1, 0.2), pr = l(1, 0.55);
  const cells: Cell[][] = [
    [{ tex: 'a^2', bg: [L_BLUE, sq] }, { tex: 'ab', bg: [L_YEL, pr] }, { tex: 'ac', bg: [L_YEL, pr] }],
    [{ tex: 'ab', bg: [L_YEL, pr] }, { tex: 'b^2', bg: [L_BLUE, sq] }, { tex: 'bc', bg: [L_YEL, pr] }],
    [{ tex: 'ac', bg: [L_YEL, pr] }, { tex: 'bc', bg: [L_YEL, pr] }, { tex: 'c^2', bg: [L_BLUE, sq] }],
  ];
  return (
    <>
      <ClueRow items={[
        { label: 'sum', value: '4', start: l(0, 0.3), slot: 0 },
        { label: 'squares', value: '6', start: l(0, 0.4), slot: 1, glow: [[l(2, 0.1), l(2, 0.4)]] },
        { label: 'cubes', value: '10', start: l(0, 0.5), slot: 2 },
        { label: 'pairs', value: '5', start: l(2, 0.88), slot: 3 },
      ]} />
      <Grid3 cx={480} top={300} cell={150} rows={['a', 'b', 'c']} cols={['a', 'b', 'c']} cells={cells} start={l(0, 0.55)} />
      <Eq x={900} y={310} size={56} parts={[[T`(a + b + c)^2`, l(1, 0.05)]]} />
      <Eq x={900} y={400} size={56} parts={[[T`= a^2 + b^2 + c^2`, sq], [T`+ 2(ab + bc + ca)`, pr]]} />
      <Eq x={900} y={520} size={56} parts={[[T`16`, l(2, 0.05)], [T`= 6`, l(2, 0.15)], [T`+ 2(ab + bc + ca)`, l(2, 0.3)]]} />
      <Eq x={900} y={610} size={56} parts={[[T`10 = 2(ab + bc + ca)`, l(2, 0.5)]]} />
      <Eq x={900} y={710} size={64} parts={[[T`ab + bc + ca = 5`, l(2, 0.72), undefined, GRN]]} />
    </>
  );
};

const SolProduct: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  const CX1 = 480, CX2 = 1420, TOP = 275, CELL = 112;
  const dia = l(1, 0.35), mix = l(1, 0.6);
  const twinCol = [VIO, BLU, AMB, GRN, '#e0489e', '#14b8c4'];
  const step = Math.round(scene.lines[3].frames * 0.075);
  const t0 = l(3, 0.5);
  const tw = (k: number): [number, number, string] => [t0 + k * step, t0 + k * step + 40, twinCol[k]];
  const LC: Cell[][] = [
    [{ tex: 'a^3', bg: [L_BLUE, dia] }, { tex: 'ab^2', bg: [L_YEL, mix], ring: [tw(2)] }, { tex: 'ac^2', bg: [L_YEL, mix], ring: [tw(5)] }],
    [{ tex: 'a^2b', bg: [L_YEL, mix], ring: [tw(0)] }, { tex: 'b^3', bg: [L_BLUE, dia] }, { tex: 'bc^2', bg: [L_YEL, mix], ring: [tw(4)] }],
    [{ tex: 'a^2c', bg: [L_YEL, mix], ring: [tw(1)] }, { tex: 'b^2c', bg: [L_YEL, mix], ring: [tw(3)] }, { tex: 'c^3', bg: [L_BLUE, dia] }],
  ];
  const g = l(3, 0.3), y = l(3, 0.4);
  const RC: Cell[][] = [
    [{ tex: 'a^2b', bg: [L_YEL, y], ring: [tw(0)] }, { tex: 'abc', bg: [L_GRN, g] }, { tex: 'a^2c', bg: [L_YEL, y], ring: [tw(1)] }],
    [{ tex: 'ab^2', bg: [L_YEL, y], ring: [tw(2)] }, { tex: 'b^2c', bg: [L_YEL, y], ring: [tw(3)] }, { tex: 'abc', bg: [L_GRN, g] }],
    [{ tex: 'abc', bg: [L_GRN, g] }, { tex: 'bc^2', bg: [L_YEL, y], ring: [tw(4)] }, { tex: 'ac^2', bg: [L_YEL, y], ring: [tw(5)] }],
  ];
  return (
    <>
      <ClueRow y={126} items={[
        { label: 'sum', value: '4', start: 0, slot: 0 },
        { label: 'squares', value: '6', start: 0, slot: 1, glow: [[l(2, 0.05), l(2, 0.3)]] },
        { label: 'cubes', value: '10', start: 0, slot: 2, glow: [[l(2, 0.45), l(2, 0.75)]] },
        { label: 'pairs', value: '5', start: 0, slot: 3, glow: [[l(4, 0.05), l(4, 0.3)]] },
        { label: 'goal', value: 'abc = ?', start: l(0, 0.4), end: l(4, 0.85), slot: 4, dashed: true },
        { label: 'product', value: '2', start: l(4, 0.88), slot: 4 },
      ]} />
      <Grid3 cx={CX1} top={TOP} cell={CELL} rows={['a', 'b', 'c']} cols={['a^2', 'b^2', 'c^2']} cells={LC} start={l(1, 0.02)} />
      <Grid3 cx={CX2} top={TOP} cell={CELL} rows={['a', 'b', 'c']} cols={['ab', 'bc', 'ca']} cells={RC} start={l(3, 0.02)} />
      <Eq x={300} y={624} size={52} parts={[[T`4 \cdot 6 = 24`, l(2, 0.1)]]} />
      <Eq x={300} y={688} size={52} parts={[[T`24 - 10 = 14`, l(2, 0.5)]]} />
      <Chip x={700} y={420} start={l(2, 0.72)} color={AMB} size={48}>mixed: 14</Chip>
      <Eq x={1240} y={624} size={52} parts={[[T`4 \cdot 5 = 20`, l(4, 0.1)]]} />
      <Eq x={1240} y={688} size={52} parts={[[T`20 - 14 = 6`, l(4, 0.35)]]} />
      <Eq x={1240} y={752} size={52} parts={[[T`6 = 3 \cdot abc`, l(4, 0.55)], [T`\to abc = 2`, l(4, 0.78), undefined, GRN]]} />
      <div style={{ position: 'absolute', opacity: f < 0 ? 1 : 0 }} />
    </>
  );
};

const BigClue: React.FC<{ i: number; label: string; tex: string; start: number }> = ({ i, label, tex, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60 + i * 620, top: 130, width: 580, height: 150, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: MUTED }}>{label}</div>
      {px(tex, 56)}
    </div>
  );
};

const SolTest: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => at(scene, i, t);
  const L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  return (
    <>
      <BigClue i={0} label="sum" tex="a + b + c = 4" start={l(0, 0.2)} />
      <BigClue i={1} label="pairs" tex="ab + bc + ca = 5" start={l(0, 0.45)} />
      <BigClue i={2} label="product" tex="abc = 2" start={l(0, 0.7)} />
      <Chip x={960} y={340} center start={l(1, 0.1)} end={l(2, 0)} color={VIO} size={72}>Is one of them 1?</Chip>
      <Win from={l(2, 0)} to={L5}>
        <Eq x={100} y={330} size={64} parts={[[T`(1 - a)`, l(2, 0.2)], [T`(1 - b)`, l(2, 0.45)], [T`(1 - c)`, l(2, 0.65)]]} />
        <Win from={l(2, 0.7)} to={L3}>
          <Eq x={100} y={440} size={56} parts={[[T`(1 - 1)(1 - b)(1 - c) = 0`, l(2, 0.72)]]} />
          <Chip x={1250} y={444} start={l(2, 0.72)} color={AMB} soft size={44}>example: a = 1</Chip>
        </Win>
        <Eq x={100} y={440} size={56} parts={[[T`= 1`, l(3, 0.12)], [T`- (a + b + c)`, l(3, 0.3)], [T`+ (ab + bc + ca)`, l(3, 0.5)], [T`- abc`, l(3, 0.75)]]} />
        <Label x={100} y={540} start={l(3, 0.05)} size={48} color={C.ink} weight={700}>pick 1 or the letter from each bracket:</Label>
        <Label x={100} y={602} start={l(3, 0.05)} size={48} color={C.ink} weight={700}>one letter → −, two letters → +, three letters → −</Label>
        <Eq x={100} y={670} size={64} parts={[[T`= 1`, l(4, 0.1)], [T`- 4`, l(4, 0.22)], [T`+ 5`, l(4, 0.36)], [T`- 2`, l(4, 0.5)], [T`= 0`, l(4, 0.64), undefined, OK]]} />
        <Chip x={1180} y={676} start={l(4, 0.78)} color={OK} size={56}>c = 1</Chip>
        <Label x={100} y={770} start={l(4, 0.85)} size={42} color={MUTED} weight={700}>the order doesn't matter</Label>
      </Win>
      <Win from={L5 - 4}>
        <Chip x={1380} y={340} start={0} color={OK} size={56}>c = 1</Chip>
        <Eq x={100} y={330} size={60} parts={[[T`a + b = 4 - 1`, l(5, 0.1)], [T`= 3`, l(5, 0.25)]]} />
        <Eq x={100} y={430} size={60} parts={[[T`ab \cdot 1 = 2`, l(5, 0.4)], [T`\to ab = 2`, l(5, 0.52)]]} />
        <Eq x={100} y={540} size={64} parts={[[T`a = 1,\ b = 2`, l(5, 0.68), undefined, OK]]} />
        <Eq x={100} y={640} size={52} parts={[[T`1 + 2 = 3 \checkmark,\ 1 \times 2 = 2 \checkmark`, l(5, 0.84)]]} />
      </Win>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  const end = l(2, 0.92), L1 = at(scene, 1), L2 = at(scene, 2);
  const sw = ease(f, l(0, 0.5), 22);
  const xs = [110, 320, 530];
  const X = [xs[0], xs[1] + (xs[2] - xs[1]) * sw, xs[2] + (xs[1] - xs[2]) * sw]; // tiles 1, 2, 1 -> 1, 1, 2
  const val = ['1', '2', '1'];
  return (
    <>
      {val.map((v, i) => (
        <Tile key={i} x={X[i]} y={180} value={v} w={170} h={170} letter={f < l(0, 0.5) + 10 ? 'abc'[i] : undefined} />
      ))}
      <Label x={110} y={380} start={l(0, 0.6)} size={44} color={VIO}>a, b, c in some order</Label>
      {[['sum', T`1 + 1 + 2 = 4`, 0.2], ['squares', T`1 + 1 + 4 = 6`, 0.45], ['cubes', T`1 + 1 + 8 = 10`, 0.7]].map(([lab, tx, t], i) => (
        <div key={i} style={{ position: 'absolute', left: 830, top: 160 + i * 110, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', ...fadeUp(f, l(0, t as number), 10) }}>
          <div style={{ width: 200, fontSize: 44, fontWeight: 800, color: MUTED }}>{lab as string}</div>
          <Tex tex={tx as string} size={60} />
          <span style={{ color: OK, fontSize: 60, fontWeight: 900 }}>✓</span>
        </div>
      ))}
      <Win from={L1 - 4}>
        <Eq x={100} y={540} size={64} parts={[[T`1^5 + 1^5 + 2^5`, l(1, 0.1)], [T`= 1 + 1 + 32`, l(1, 0.45)], [T`= ?`, l(1, 0.8), L2], [T`= 34`, L2 + 4, undefined, OK]]} />
        <Eq x={100} y={650} size={52} parts={[[T`2^5 = 2 \cdot 2 \cdot 2 \cdot 2 \cdot 2 = 32`, l(1, 0.5)]]} />
      </Win>
      <Chip x={1350} y={700} start={L2 + 6} color={OK} size={80}>34 · A</Chip>
      <Confetti x={1560} y={740} start={end} seed={34} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: climb the ladder ----------
const LX = 60, LW = 600, LYB = 740, LGAP = 120;
const SolRule: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => at(scene, i, t);
  const swap = l(1, 0.5);
  return (
    <>
      <Ladder x={LX} yb={LYB} w={LW} gap={LGAP} h={92} size={48} vals={{ 0: ['4', 0], 1: ['6', 0], 2: ['10', 0] }} climber={[[2, 0]]} />
      <Eq x={760} y={150} size={64} end={swap + 10} parts={[[T`(1 - a)(1 - b)(1 - c)`, l(1, 0.05)]]} />
      <Eq x={760} y={150} size={64} parts={[[T`(t - a)(t - b)(t - c)`, swap]]} />
      <div style={{ opacity: 0.5 }}><Eq x={760} y={255} size={48} parts={[[T`t^3 - (\text{sum})t^2 + (\text{pairs})t - (\text{product})`, l(2, 0.1)]]} /></div>
      <Eq x={760} y={345} size={64} parts={[[T`= t^3 - 4t^2 + 5t - 2`, l(2, 0.35)]]} />
      <Chip x={1450} y={345} start={l(3, 0.05)} color={VIO} soft size={48}>t = a, b or c</Chip>
      <Eq x={760} y={545} size={60} parts={[[T`t^3 - 4t^2 + 5t - 2 = 0`, l(3, 0.3)]]} />
      <Eq x={760} y={650} size={60} box={GRN} parts={[[T`t^3 = 4t^2 - 5t + 2`, l(3, 0.62)]]} />
      <Label x={760} y={775} start={l(3, 0.8)} size={48} color={GRN}>the climbing rule</Label>
    </>
  );
};

const Tip: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode }> = ({ x, y, w, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 24, padding: '12px 26px', fontSize: 46, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>{children}</div>
  );
};

const SolClimb: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => at(scene, i, t);
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const f18 = l(2, 0.78), f34 = l(5, 0.82);
  return (
    <>
      <Ladder
        x={LX} yb={LYB} w={LW} gap={LGAP} h={92} size={48}
        vals={{ 0: ['4', 0], 1: ['6', 0], 2: ['10', 0], 3: ['18', f18], 4: ['34', f34] }}
        hot={[[2, l(2, 0.1), l(2, 0.3)], [1, l(2, 0.3), l(2, 0.5)], [0, l(2, 0.5), l(2, 0.7)], [3, l(3, 0.5), l(4, 0)], [2, l(3, 0.62), l(4, 0)], [1, l(3, 0.74), l(4, 0)], [3, l(4, 0.1), l(5, 0)], [2, l(4, 0.4), l(5, 0)], [1, l(4, 0.7), l(5, 0)]]}
        climber={[[2, 0], [3, f18], [4, f34]]} topGreen
      />
      <Win from={0} to={L3}>
        <Chip x={760} y={150} start={l(0, 0.1)} color={VIO} size={56}>× t</Chip>
        <Eq x={930} y={150} size={60} parts={[[T`t^4 = 4t^3 - 5t^2 + 2t`, l(0, 0.35)]]} />
        <Eq x={760} y={240} size={52} parts={[[T`a^4 = 4a^3 - 5a^2 + 2a`, l(1, 0.05)]]} />
        <Eq x={760} y={305} size={52} parts={[[T`b^4 = 4b^3 - 5b^2 + 2b`, l(1, 0.2)]]} />
        <Eq x={760} y={370} size={52} parts={[[T`c^4 = 4c^3 - 5c^2 + 2c`, l(1, 0.35)]]} />
        <Eq x={760} y={455} size={50} parts={[[T`a^4 + b^4 + c^4 = 4(a^3 + b^3 + c^3)`, l(1, 0.6)]]} />
        <Eq x={1000} y={520} size={50} parts={[[T`- 5(a^2 + b^2 + c^2) + 2(a + b + c)`, l(1, 0.78)]]} />
        <Eq x={760} y={640} size={56} parts={[[T`4 \cdot 10 - 5 \cdot 6 + 2 \cdot 4`, l(2, 0.15)]]} />
        <Eq x={760} y={715} size={56} parts={[[T`= 40 - 30 + 8 = `, l(2, 0.5)], [T`18`, f18, undefined, GRN]]} />
      </Win>
      <Win from={L3 - 4}>
        <Chip x={760} y={150} start={l(3, 0.05)} color={VIO} size={56}>× t</Chip>
        <Eq x={930} y={150} size={60} parts={[[T`t^5 = 4t^4 - 5t^3 + 2t^2`, l(3, 0.2)]]} />
        <Eq x={760} y={270} size={56} parts={[[T`a^5 + b^5 + c^5 = 4 \cdot 18 - 5 \cdot 10 + 2 \cdot 6`, l(4, 0.25)]]} />
        <Eq x={760} y={370} size={64} parts={[[T`= 72 - 50 + 12 = `, l(5, 0.15)], [T`34`, f34, undefined, OK], [T`\checkmark`, f34 - 4, undefined, OK]]} />
        <Tip x={760} y={500} w={1100} start={l(6, 0.1)}>A small whole number passes the test<br />→ catch the numbers</Tip>
        <Tip x={760} y={680} w={1100} start={l(6, 0.5)}>No nice numbers → climb the ladder</Tip>
      </Win>
      <Chime start={l(5, 0.98)} vol={0.2} />
      <div style={{ position: 'absolute', opacity: L1 < 0 ? 1 : 0 }} />
    </>
  );
};

// ---------- traps ----------
const CC = [200, 560, 920, 1280, 1640];
const NumChip: React.FC<{ x: number; y: number; v: string; start: number; color?: string; struck?: number; hl?: boolean }> = ({ x, y, v, start, color = C.ink, struck = INF, hl = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const isRed = f >= struck;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y, width: 220, height: 96, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `5px solid ${isRed ? RED : hl ? GRN : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: isRed ? RED : color, transform: `scale(${pop(f, start)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {v}
      {isRed && <div style={{ position: 'absolute', left: 14, right: 14, top: 44, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-6deg)' }} />}
    </div>
  );
};
const GapPill: React.FC<{ x: number; y: number; t: string; start: number; color?: string }> = ({ x, y, t, start, color = MUTED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 70, top: y + 16, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 900, color, opacity: ease(f, start, 8) }}>{t}</div>;
};
const TCard: React.FC<{ x: number; y: number; head: string; val: string; start: number; struck: number; children: React.ReactNode }> = ({ x, y, head, val, start, struck, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const isRed = f >= struck;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 290, boxSizing: 'border-box', background: '#fff', border: `6px solid ${isRed ? RED : C.line}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 10)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 30, top: 16, fontSize: 72, fontWeight: 900, color: isRed ? RED : C.ink }}>
        <span style={{ color: MUTED, fontSize: 52, marginRight: 14 }}>{head}</span>{val}
        {isRed && <div style={{ position: 'absolute', left: -6, right: -6, top: 46, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)' }} />}
      </div>
      <div style={{ position: 'absolute', left: 32, top: 110 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  const L2 = at(scene, 2);
  const Y1 = 190, Y2 = 440;
  const rxs = (i: number) => (CC[i] + CC[i + 1]) / 2;
  const guessStruck = [l(0, 0.78), l(0, 0.9)];
  const rt = [0, 0, 0, l(1, 0.3), l(1, 0.5)];
  const tx = ['1 + 1 + 2', '1 + 1 + 4', '1 + 1 + 8', '1 + 1 + 16', '1 + 1 + 32'];
  const mut = (s: string, k: number) => T`\textcolor{#8a91a0}{1 + 1 +}\ ` + (k === 4 ? T`\colorbox{#fef3c7}{${s}}` : s);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={60} y={125} start={0} size={44} color={MUTED}>the guess</Label>
        {['4', '6', '10', '16', '24'].map((v, i) => (
          <NumChip key={v} x={CC[i]} y={Y1} v={v} start={i < 3 ? 0 : l(0, 0.2 + (i - 3) * 0.22)} struck={i === 3 ? guessStruck[0] : i === 4 ? guessStruck[1] : INF} />
        ))}
        {['+2', '+4', '+6', '+8'].map((t, i) => <GapPill key={t} x={rxs(i)} y={Y1} t={t} start={i < 2 ? l(0, 0.1 + i * 0.1) : l(0, 0.3 + (i - 2) * 0.2)} color={i >= 2 && f >= guessStruck[0] ? RED : MUTED} />)}
        <Label x={60} y={375} start={l(1, 0)} size={44} color={MUTED}>the real ladder</Label>
        {['4', '6', '10', '18', '34'].map((v, i) => (
          <NumChip key={v} x={CC[i]} y={Y2} v={v} start={i < 3 ? l(1, 0) : rt[i]} hl={i === 4 && true} />
        ))}
        {['+2', '+4', '+8', '+16'].map((t, i) => <GapPill key={t} x={rxs(i)} y={Y2} t={t} start={l(1, 0.12 + i * 0.15)} color={OK} />)}
        {tx.map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: CC[i] - 170, width: 340, top: Y2 + 130, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, l(1, 0.62 + i * 0.07), 10) }}>
            <Tex tex={mut(s.split(' + ')[2], i)} size={52} />
          </div>
        ))}
      </Win>
      <Win from={L2 - 4}>
        <Eq x={960} y={125} size={56} center parts={[[T`4 \cdot 18 - 5 \cdot 10 + 2 \cdot 6 = 34`, 0]]} />
        <TCard x={60} y={225} head="B" val="38" start={l(2, 0.05)} struck={l(3, 0)}>
          <Tex tex={T`4 + 6 + 10 + 18 = 38`} size={56} />
        </TCard>
        <TCard x={980} y={225} head="C" val="42" start={l(3, 0.05)} struck={l(4, 0)}>
          <Tex tex={`72 - 50 + 2 \\cdot ${red('10')} = 42`} size={56} />
        </TCard>
        <TCard x={60} y={535} head="D" val="46" start={l(4, 0.05)} struck={l(5, 0)}>
          <Tex tex={`72 - 50 + ${red('4')} \\cdot 6 = 46`} size={56} />
        </TCard>
        <TCard x={980} y={535} head="E" val="50" start={l(5, 0.05)} struck={l(5, 0.92)}>
          <Tex tex={`4 \\cdot 18 - 5 \\cdot ${red('6')} + 2 \\cdot ${red('4')}`} size={52} />
          <div style={{ height: 8 }} />
          <Tex tex={`= 72 - 30 + 8 = 50`} size={52} />
        </TCard>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; starts: [number, number, number, number] }> = ({ x, y, w, sz, starts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, whiteSpace: 'nowrap', ...fadeUp(f, starts[0], 10) }}>
      <div>Positive real numbers {px('a, b, c', sz)}:</div>
      <div style={fadeUp(f, starts[0] + 8, 10)}>{px('a + b + c = 5', sz + 6)}</div>
      <div style={fadeUp(f, starts[1], 10)}>{px('a^2 + b^2 + c^2 = 9', sz + 6)}</div>
      <div style={fadeUp(f, starts[2], 10)}>{px('a^3 + b^3 + c^3 = 17', sz + 6)}</div>
      <div style={{ marginTop: 10, ...fadeUp(f, starts[3], 10) }}>{px('a^5 + b^5 + c^5 = ?', sz + 10, GRN)}</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={300} y={230} w={1100} sz={58} starts={[l(0, 0.3), l(0, 0.55), l(1, 0.1), l(1, 0.5)]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard x={60} y={215} w={900} sz={52} starts={[0, 0, 0, 0]} />
    <Eq x={1000} y={300} size={56} parts={[[T`\text{pairs} = ?`, 0]]} />
    <Eq x={1000} y={390} size={56} parts={[[T`\text{product} = ?`, 0]]} />
    <Countdown scene={scene} seconds={5} x={1670} y={560} tick={TICK} />
  </>
);

const RCard: React.FC<{ y: number; label: string; value: string; at: number }> = ({ y, label, value, at: a }) => {
  const f = useCurrentFrame();
  const filled = f >= a;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 400, height: 110, boxSizing: 'border-box', background: '#fff', border: `5px solid ${filled ? GRN : C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <span style={{ color: MUTED }}>{label}</span>
      <span style={{ color: filled ? GRN : MUTED, fontSize: 64, fontWeight: 900, transform: filled ? `scale(${Math.min(1.15, pop(f, a))})` : undefined }}>{filled ? value : '?'}</span>
    </div>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t: number) => at(scene, i, t);
  const A = (i: number) => at(scene, i);
  const end = l(6, 0.92);
  const L2 = A(2), L3 = A(3), L4 = A(4), L5 = A(5);
  return (
    <>
      <RCard y={140} label="pairs" value="8" at={l(0, 0.82)} />
      <RCard y={270} label="mixed" value="28" at={l(1, 0.85)} />
      <RCard y={400} label="product" value="4" at={l(2, 0.85)} />
      <Win from={0} to={A(1)}>
        <Eq x={560} y={150} size={56} parts={[[T`25 = 9 + 2(ab + bc + ca)`, l(0, 0.2)]]} />
        <Eq x={560} y={250} size={60} parts={[[T`ab + bc + ca = 8`, l(0, 0.8), undefined, GRN]]} />
      </Win>
      <Win from={A(1) - 4} to={L2}>
        <Eq x={560} y={150} size={56} parts={[[T`5 \cdot 9 = 45`, l(1, 0.2)]]} />
        <Eq x={560} y={250} size={60} parts={[[T`45 - 17 = 28`, l(1, 0.6), undefined, GRN]]} />
      </Win>
      <Win from={L2 - 4} to={L3}>
        <Eq x={560} y={150} size={56} parts={[[T`5 \cdot 8 = 40`, l(2, 0.12)]]} />
        <Eq x={560} y={240} size={56} parts={[[T`40 - 28 = 12`, l(2, 0.35)]]} />
        <Eq x={560} y={330} size={56} parts={[[T`12 = 3 \cdot abc`, l(2, 0.58)]]} />
        <Eq x={560} y={430} size={64} parts={[[T`abc = 4`, l(2, 0.8), undefined, GRN]]} />
      </Win>
      <Win from={L3 - 4} to={L4}>
        <Eq x={560} y={150} size={64} parts={[[T`1 - 5 + 8 - 4 = 0`, l(3, 0.3), undefined, OK]]} />
        <Chip x={560} y={270} start={l(3, 0.7)} color={OK} size={56}>one number is 1</Chip>
      </Win>
      <Win from={L4 - 4} to={L5}>
        <Eq x={560} y={150} size={56} parts={[[T`\text{add: } 5 - 1 = 4`, l(4, 0.1)]]} />
        <Eq x={560} y={235} size={56} parts={[[T`\text{multiply: } 4 \div 1 = 4`, l(4, 0.3)]]} />
        <Chip x={560} y={330} start={l(4, 0.5)} color={OK} size={60}>2 and 2</Chip>
        <Eq x={560} y={440} size={52} parts={[[T`1 + 4 + 4 = 9 \checkmark`, l(4, 0.68)]]} />
        <Eq x={560} y={520} size={52} parts={[[T`1 + 8 + 8 = 17 \checkmark`, l(4, 0.84)]]} />
      </Win>
      <Win from={L5 - 4}>
        <Eq x={560} y={200} size={64} parts={[[T`1^5 + 2^5 + 2^5`, l(5, 0.1)], [T`= 1 + 32 + 32`, l(5, 0.5)], [T`= ?`, l(5, 0.8), at(scene, 6)], [T`= 65`, at(scene, 6) + 4, undefined, OK]]} />
        <Confetti x={1400} y={560} start={end} seed={65} />
        <Badge x={1400} y={560} value="65" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  const L1 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', left: 80, top: 330, width: 560, height: 200, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: '#fff', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, textAlign: 'center', lineHeight: 1.2, ...fadeUp(f, 0, 12) }}>power<br />totals</div>
        {[['sum', 'a + b + c', 0.25], ['pairs', 'ab + bc + ca', 0.5], ['product', 'abc', 0.75]].map(([lab, tx, t], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 660, top: 150 + i * 190 + 110 - (i - 1) * 85 - 30, fontSize: 80, color: GRN, fontWeight: 900, opacity: ease(f, l(0, t as number), 8) }}>→</div>
            <div style={{ position: 'absolute', left: 800, top: 170 + i * 190, width: 800, height: 150, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, l(0, t as number), 12) }}>
              <span style={{ color: MUTED }}>{lab as string}</span>
              {px(tx as string, 60)}
            </div>
          </div>
        ))}
      </Win>
      <Win from={L1 - 4}>
        <div style={{ position: 'absolute', left: 140, top: 250, width: 520, height: 360, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, l(1, 0.1), 12) }}>
          <div style={{ fontSize: 150, fontWeight: 900, color: GRN, lineHeight: 1 }}>1 ?</div>
          <div style={{ fontSize: 44, fontWeight: 800, color: MUTED }}>test small numbers</div>
        </div>
        <Ladder x={1000} yb={720} w={640} gap={110} h={86} size={46} climber={[[0, 0], [1, l(1, 0.35)], [2, l(1, 0.5)], [3, l(1, 0.65)], [4, l(1, 0.8)]]} hot={[[0, l(1, 0.1), l(1, 0.3)], [1, l(1, 0.3), l(1, 0.45)], [2, l(1, 0.45), l(1, 0.6)], [3, l(1, 0.6), l(1, 0.75)], [4, l(1, 0.75), l(1, 0.95)]]} start={l(1, 0.15)} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-pairs': SolPairs,
  'sol1-product': SolProduct,
  'sol1-test': SolTest,
  'sol1-answer': SolAnswer,
  'sol2-rule': SolRule,
  'sol2-climb': SolClimb,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the ladder with a skipped rung and the fifth powers on top. No choices, no answer.
export const Thumb: React.FC = () => {
  const rung = (tx: string, kind: 'n' | 'blank' | 'top', k: number) => (
    <div key={k} style={{ width: 660, height: 100, boxSizing: 'border-box', borderRadius: 24, background: kind === 'blank' ? 'transparent' : '#fff', border: kind === 'blank' ? `5px dashed #cfd5e6` : `6px solid ${kind === 'top' ? GRN : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: kind === 'blank' ? undefined : '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
      {tx && px(tx, 58)}
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Catch 3', <span key="u" style={{ color: RED }}>Numbers?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center' }}>
        {rung('a^5 + b^5 + c^5 = ?', 'top', 0)}
        {rung('', 'blank', 1)}
        {rung('a^3 + b^3 + c^3 = 10', 'n', 2)}
        {rung('a^2 + b^2 + c^2 = 6', 'n', 3)}
        {rung('a + b + c = 4', 'n', 4)}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
