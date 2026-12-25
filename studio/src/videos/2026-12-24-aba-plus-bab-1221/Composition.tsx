import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-aba-plus-bab-1221';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const VT2 = 'rgba(123, 97, 255, 0.38)';
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const vc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const ov = (s: string) => T`\overline{\textcolor{#7b61ff}{${s}}}`;
const A_ = vc('A');
const B_ = vc('B');
const ABA = ov('ABA');
const BAB = ov('BAB');
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- building blocks ----------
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
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hidden letters: italic, brand violet, on a pale purple tile. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900, background: VT, borderRadius: 8, padding: '0 8px' }}>{children}</span>
);
/** The 37 bubble. */
const Bub: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <span style={{ display: 'inline-block', background: AMB, color: '#fff', borderRadius: 999, padding: '0 24px', fontWeight: 900, fontSize: size, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(245,159,10,0.4)' }}>37</span>
);

// ---------- the letter-tile equation ----------
const TW = 130, TH = 150, TF = 100, OPW = 84;
const OPS = ['×', '=', '≠', '+'];
const isLetter = (t: string) => /^[A-Z?]$/.test(t);
const EQ = ['A', 'B', '×', 'C', '=', 'D', 'D', 'D'];
const EQ2 = ['A', 'B', '×', 'C', 'D', '=', 'E', 'E', 'E'];
const eqW = (tiles: string[], s: number) => tiles.reduce((a, t) => a + (OPS.includes(t) ? OPW * s : TW * s), 0) + (tiles.length - 1) * 10 * s;
type Ring = [string, number, number?];
const TileEq: React.FC<{ tiles?: string[]; cx: number; y: number; s?: number; start?: number; end?: number; rings?: Record<number, Ring>; shimmer?: boolean; q?: boolean }> = ({
  tiles = EQ, cx, y, s = 1, start = 0, end = INF, rings = {}, shimmer = false, q = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = eqW(tiles, s);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: TH * s, display: 'flex', gap: 10 * s, alignItems: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {tiles.map((t, i) => {
        if (OPS.includes(t)) return <div key={i} style={{ width: OPW * s, textAlign: 'center', fontSize: 90 * s, fontWeight: 900, color: C.ink, lineHeight: 1 }}>{t}</div>;
        const letter = isLetter(t);
        const r = rings[i];
        const on = !!r && f >= r[1] && (r[2] === undefined || f < r[2]);
        const glow = shimmer && letter ? 8 + 10 * Math.sin(f / 6 + i) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: TW * s, height: TH * s, boxSizing: 'border-box', borderRadius: 22 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: TF * s, fontWeight: 900,
            background: letter ? (t === 'B' ? VT2 : VT) : NEU, color: letter ? VIO : C.ink, fontStyle: letter ? 'italic' : 'normal',
            border: `${Math.max(4, 6 * s)}px solid ${on ? r[0] : letter ? VIO : '#cfd4e2'}`, boxShadow: on ? `0 0 0 ${Math.max(4, 6 * s)}px ${r[0]}44` : letter ? `0 0 ${glow}px ${VIO}` : 'none' }}>
            {t}
            {q && letter && (
              <div style={{ position: 'absolute', right: -14, top: -20, width: 56, height: 56, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, fontStyle: 'normal', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.9 + 0.1 * Math.sin(f / 5 + i)})` }}>?</div>
            )}
          </div>
        );
      })}
    </div>
  );
};


// ---------- the stacked sum: ABA over BAB (+), a bar, then the total ----------
type Glow = [number, number, number, string]; // column 0..3, start, end, colour
const Stack: React.FC<{
  cx: number; y: number; s?: number; start?: number; total?: string; totalAt?: number; greens?: number[]; glows?: Glow[]; carries?: [number, string, number][];
  lead?: number; leadEnd?: number; mirror?: number; mirror2?: number;
}> = ({ cx, y, s = 1, start = -100, total, totalAt = -100, greens = [], glows = [], carries = [], lead = INF, leadEnd = INF, mirror = INF, mirror2 = INF }) => {
  const f = useCurrentFrame();
  const pitch = (TW + 10) * s;
  const p = (TH + 14) * s;
  const colX = (c: number) => cx + (c - 1.5) * pitch;
  const tile = (c: number, t: string, ry: number, ring?: string) => (
    <div key={`${ry}-${c}`} style={{ position: 'absolute', left: colX(c) - (TW * s) / 2, top: ry, width: TW * s, height: TH * s, boxSizing: 'border-box', borderRadius: 22 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: TF * s, fontWeight: 900, fontStyle: 'italic',
      background: t === 'B' ? VT2 : VT, color: VIO, border: `${Math.max(4, 6 * s)}px solid ${ring ?? VIO}`, boxShadow: ring ? `0 0 0 6px ${ring}44` : 'none' }}>{t}</div>
  );
  const row = (letters: string, ry: number) =>
    letters.split('').map((t, i) => tile(i + 1, t, ry, i === 0 && f >= lead && f < leadEnd ? RED : undefined));
  const ty = y + 2 * p + 12 * s;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) }}>
      {glows.map(([c, a, b, col], i) => f >= a && f < b && (
        <div key={i} style={{ position: 'absolute', left: colX(c) - (TW * s) / 2 - 10, top: y - 12, width: TW * s + 20, height: 2 * p + 12 * s + TH * s + 24, borderRadius: 26, background: `${col}22`, border: `5px solid ${col}`, opacity: 0.6 + 0.4 * Math.sin(f / 5) }} />
      ))}
      {row('ABA', y)}
      {row('BAB', y + p)}
      <div style={{ position: 'absolute', left: colX(0) - (TW * s) / 2, top: y + p + (TH * s) / 2 - 45 * s, width: TW * s, textAlign: 'center', fontSize: 90 * s, fontWeight: 900, color: C.ink, lineHeight: 1 }}>+</div>
      {total !== undefined && (
        <>
          <div style={{ position: 'absolute', left: colX(0) - (TW * s) / 2, top: y + 2 * p - 4, width: 4 * pitch - 10 * s, height: 8, borderRadius: 4, background: C.ink }} />
          {total.split('').map((d, i) => {
            const g = greens[i] !== undefined && f >= greens[i];
            return (
              <div key={i} style={{ position: 'absolute', left: colX(i) - (TW * s) / 2, top: ty, width: TW * s, height: TH * s, boxSizing: 'border-box', borderRadius: 22 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: TF * s, fontWeight: 900,
                background: g ? '#dff7e8' : NEU, color: g ? OK : C.ink, border: `${Math.max(4, 6 * s)}px solid ${g ? OK : '#cfd4e2'}`, opacity: ease(f, totalAt, 8) }}>{d}</div>
            );
          })}
        </>
      )}
      {carries.map(([c, t, a], i) => f >= a && (
        <div key={i} style={{ position: 'absolute', left: colX(c) - 40 * s, top: y - 78 * s - 8, width: 80 * s, textAlign: 'center', fontSize: Math.max(52, 70 * s), fontWeight: 900, color: AMB, transform: `scale(${pop(f, a)})` }}>{t}</div>
      ))}
      {f >= mirror && (
        <div style={{ position: 'absolute', left: colX(2) - 3, top: y - 40, width: 0, height: 2 * p + 30, borderLeft: `6px dashed ${GRN}`, opacity: ease(f, mirror, 14) }} />
      )}
      {f >= mirror2 && (
        <div style={{ position: 'absolute', left: colX(1.5) - 3, top: ty - 20, width: 0, height: TH * s + 40, borderLeft: `6px dashed ${GRN}`, opacity: ease(f, mirror2, 14) }} />
      )}
    </div>
  );
};

// ---------- question card and the choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In <Tex tex={T`${ABA} + ${BAB} = 1221`} size={sz} />, each letter stands for a digit. {mk(m2, 'Different letters stand for different digits')}, and {mk(m3, <>no number starts with <Tex tex="0" size={sz} /></>)}. How many values can <Tex tex={ABA} size={sz} /> have?
    </div>
  );
};
const CHOICES = ['6', '7', '8', '9', '10'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- a table of digit pairs, one column per pair ----------
type Pair = { a: number; b: number; start: number; ghost?: boolean; bad?: number; marks?: [number, string][]; pulse?: number };
const PairTable: React.FC<{ x: number; y: number; pairs: Pair[]; pitch?: number }> = ({ x, y, pairs, pitch = 165 }) => {
  const f = useCurrentFrame();
  const cell = (v: number, ry: number, col: string, ghost: boolean) => (
    <div style={{ position: 'absolute', left: 0, top: ry, width: 120, height: 90, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${col}`, background: ghost ? '#f1f2f6' : '#fff', color: ghost ? '#9aa3b8' : col, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y + 8 }}><Tex tex={A_} size={64} /></div>
      <div style={{ position: 'absolute', left: x, top: y + 118 }}><Tex tex={B_} size={64} /></div>
      {pairs.map((pr, i) => {
        if (f < pr.start) return null;
        let col = pr.ghost ? '#b9c0d2' : VIO;
        for (const [mf, mc] of pr.marks ?? []) if (f >= mf) col = mc;
        const pl = pr.pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pr.pulse) / 24)));
        const bad = pr.bad !== undefined && f >= pr.bad;
        return (
          <div key={i} style={{ position: 'absolute', left: x + 90 + i * pitch, top: y, width: 120, height: 200, opacity: ease(f, pr.start, 6), transform: `translateY(${(1 - ease(f, pr.start, 10)) * 14}px) scale(${1 + 0.12 * pl})` }}>
            {cell(pr.a, 0, col, !!pr.ghost)}
            {cell(pr.b, 110, col, !!pr.ghost)}
            {bad && <div style={{ position: 'absolute', left: 30, top: 200, width: 60, textAlign: 'center', color: RED, fontSize: 64, fontWeight: 900, transform: `scale(${pop(f, pr.bad!)})` }}>✗</div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Stack cx={960} y={270} s={1} start={-100} total="1221" totalAt={at(scene, 0, 0.6)} mirror={at(scene, 0, 0.5)} mirror2={at(scene, 0, 0.75)} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 3, 0.4 + k * 0.1));
  return (
    <>
      <QCard y={140} w={1800} sz={46} m2={at(scene, 2, 0.1)} m3={at(scene, 2, 0.55)} />
      <Stack cx={960} y={440} s={0.55} start={at(scene, 1, 0)} total="1221" totalAt={at(scene, 1, 0.7)} />
      <ChoiceRow x={120} y={735} size={56} pulses={pulses} start={at(scene, 2, 0.8)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={46} y={140} />
      <ChoiceRow x={60} y={410} size={48} />
      <TileEq tiles={['A', 'B', 'A', '+', 'B', 'A', 'B']} cx={720} y={540} s={0.8} start={at(scene, 0, 0.2)} rings={{ 0: [AMB, L2], 1: [AMB, L2], 2: [AMB, L2] }} />
      <Chip x={1480} y={580} center start={L2 + 10} color={VIO} size={64}>How many?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={44} y={140} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: column by column ----------
const Cols: SceneComponent = ({ scene }) => {
  const [a1, , a3, a4, a5, a6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const s = 0.9, cx = 620, y = 340;
  const p = (150 + 14) * s;
  const chipY = (r: number) => y + r * p + (150 * s) / 2 - 36;
  return (
    <>
      <Stack cx={cx} y={y} s={s} total="1221" greens={[at(scene, 5, 0.6), at(scene, 5, 0.5), at(scene, 4, 0.5), at(scene, 3, 0.45)]}
        glows={[[3, a1, a5, AMB], [2, a5, a6, AMB], [1, a6, INF, AMB]]} carries={[[2, '1', at(scene, 3, 0.7)], [1, '1', at(scene, 4, 0.7)]]} lead={a3 + 70} leadEnd={a4} />
      <Chip x={60} y={chipY(0)} start={a3 + 70} end={a4} color={RED} soft size={48}>not 0</Chip>
      <Chip x={60} y={chipY(1)} start={a3 + 80} end={a4} color={RED} soft size={48}>not 0</Chip>
      <EqSplit x={1060} y={270} size={80} end={a4} parts={[[T`${A_} + ${B_}`, a1 + 10]]} />
      <EqSplit x={1060} y={390} size={64} end={a4} parts={[[T`${A_} + ${B_} \le 18`, at(scene, 1, 0.5)]]} />
      <Chip x={1060} y={520} start={at(scene, 1, 0.85)} end={a4} color={VIO} soft size={64}>1</Chip>
      <Chip x={1200} y={520} start={at(scene, 1, 0.92)} end={a4} color={VIO} soft size={64}>11</Chip>
      <Strike x={1068} y={572} w={80} start={a3 + 40} end={a4} />
      <EqSplit x={1060} y={270} size={80} end={a5} parts={[[T`${A_} + ${B_} = 11`, a4 + 8]]} />
      <Chip x={1060} y={400} start={at(scene, 3, 0.35)} end={a5} color={OK} size={56}>write 1</Chip>
      <Chip x={1350} y={400} start={at(scene, 3, 0.6)} end={a5} color={AMB} size={56}>carry 1</Chip>
      <EqSplit x={1060} y={270} size={80} end={a6} parts={[[T`11 + 1 = 12`, a5 + 8]]} />
      <Chip x={1060} y={400} start={at(scene, 4, 0.5)} end={a6} color={OK} size={56}>write 2</Chip>
      <Chip x={1350} y={400} start={at(scene, 4, 0.75)} end={a6} color={AMB} size={56}>carry 1</Chip>
      <EqSplit x={1060} y={270} size={80} parts={[[T`11 + 1 = 12`, a6 + 8]]} />
      <Chip x={1060} y={400} start={at(scene, 5, 0.6)} color={OK} size={72}>1221 ✓</Chip>
    </>
  );
};

// ---------- solution 1: list the pairs ----------
const List: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const L6 = at(scene, 5);
  const end = endOf(scene, 5);
  const st = (li: number, k: number) => at(scene, li, 0.12 + k * 0.22);
  const pairs: Pair[] = [
    { a: 1, b: 10, start: at(scene, 0, 0.45), ghost: true, bad: at(scene, 0, 0.8) },
    ...[2, 3, 4, 5].map((a, k) => ({ a, b: 11 - a, start: st(1, k), pulse: L5 + 4 * k })),
    ...[6, 7, 8, 9].map((a, k) => ({ a, b: 11 - a, start: st(2, k), pulse: L5 + 4 * (k + 4) })),
  ];
  return (
    <>
      <EqSplit x={100} y={170} size={72} parts={[[T`${A_} + ${B_} = 11`, at(scene, 0, 0.25)]]} />
      <PairTable x={100} y={330} pairs={pairs} />
      <Chip x={600} y={650} center start={L4 + 8} end={L6} color={VIO} soft size={64}>11 is odd</Chip>
      <Chip x={1050} y={650} center start={at(scene, 3, 0.45)} end={L6} color={VIO} size={64}><Tex tex={T`A \ne B`} size={64} color="#fff" /></Chip>
      <ChoiceRow x={100} y={730} size={56} start={L6} greenAt={end} />
      <Confetti x={1500} y={640} start={end} seed={5} />
      <Badge x={1560} y={700} value="8" sub="values" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: place value ----------
const Sol2: SceneComponent = ({ scene }) => {
  const [l6, l7] = [5, 6].map((i) => at(scene, i));
  const circ = [2, 3, 4, 5, 6, 7, 8, 9];
  return (
    <>
      <Win from={0} to={l6}>
        <EqSplit x={100} y={190} size={64} end={at(scene, 0, 0.5)} parts={[[T`${ABA} = 100 \times ${A_} + 10 \times ${B_} + 1 \times ${A_}`, at(scene, 0, 0.1)]]} />
        <EqSplit x={100} y={190} size={64} parts={[[T`${ABA} = 101 \times ${A_} + 10 \times ${B_}`, at(scene, 0, 0.5)]]} />
        <Label x={1330} y={196} center={false} size={48} color={GRN} start={at(scene, 0, 0.55)}>100 + 1 = 101</Label>
        <EqSplit x={100} y={300} size={64} parts={[[T`${BAB} = 101 \times ${B_} + 10 \times ${A_}`, at(scene, 1, 0.4)]]} />
        <EqSplit x={100} y={410} size={64} parts={[[T`${ABA} + ${BAB} = 111 \times ${A_} + 111 \times ${B_}`, at(scene, 2, 0.5)]]} lastColor={GRN} />
        <EqSplit x={100} y={520} size={64} parts={[[T`111 \times (${A_} + ${B_}) = 1221`, at(scene, 3, 0.4)]]} />
        <EqSplit x={100} y={630} size={64} parts={[[T`111 \times 11 = 1221`, at(scene, 4, 0.1)]]} />
        <Chip x={1280} y={625} start={at(scene, 4, 0.7)} color={OK} size={64}><Tex tex={T`A + B = 11`} size={64} color="#fff" /></Chip>
      </Win>
      <Win from={l6} to={INF}>
        <Chip x={960} y={200} center start={l6 + 4} color={OK} size={72}><Tex tex={T`A + B = 11`} size={72} color="#fff" /></Chip>
        {circ.map((n, k) => (
          <Chip key={n} x={330 + k * 150} y={380} center start={at(scene, 5, 0.3 + k * 0.07)} color={VIO} size={72}>{n}</Chip>
        ))}
        <Label x={960} y={520} size={64} color={OK} start={at(scene, 5, 0.85)}>8 values</Label>
      </Win>
      <Chip x={960} y={700} center start={l7 + 20} color={GRN} soft size={56}>same letters, several places</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const [l1, l2, l3, l4] = [0, 1, 2, 3].map((i) => at(scene, i));
  const ys = [190, 320, 450, 580, 710];
  return (
    <>
      <Chip x={100} y={ys[0]} start={l1 + 6} color={RED} size={56}>9</Chip>
      <EqSplit x={330} y={ys[0] + 2} size={60} parts={[[T`${A_} = 1`, at(scene, 0, 0.55)], [T`\to ${B_} = 10`, at(scene, 0, 0.8)]]} />
      <Label x={930} y={ys[0] - 4} center={false} size={64} color={RED} start={at(scene, 0, 0.88)}>✗</Label>
      <Chip x={100} y={ys[1]} start={l2 + 6} color={RED} size={56}>10</Chip>
      <EqSplit x={330} y={ys[1] + 2} size={60} parts={[[T`${A_} = 0`, at(scene, 1, 0.45)], [T`\to ${B_} = 11`, at(scene, 1, 0.6)]]} />
      <Label x={930} y={ys[1] - 4} center={false} size={64} color={RED} start={at(scene, 1, 0.8)}>✗</Label>
      <Chip x={100} y={ys[2]} start={l3 + 6} color={RED} size={56}>7</Chip>
      <EqSplit x={330} y={ys[2] + 2} size={60} parts={[[T`9 - 2 = 7`, at(scene, 2, 0.5)]]} />
      <Label x={930} y={ys[2] - 4} center={false} size={64} color={RED} start={at(scene, 2, 0.75)}>✗</Label>
      <Chip x={1010} y={ys[2]} start={at(scene, 2, 0.85)} color={OK} soft size={56}>2 to 9: 8 numbers</Chip>
      <Chip x={100} y={ys[3]} start={l4 + 6} color={RED} size={56}>6</Chip>
      <Chip x={330} y={ys[3]} start={at(scene, 3, 0.5)} color="#9aa3b8" soft size={56}>2</Chip>
      <Chip x={470} y={ys[3]} start={at(scene, 3, 0.7)} color="#9aa3b8" soft size={56}>9</Chip>
      <Label x={620} y={ys[3] + 18} center={false} size={52} color={RED} start={at(scene, 3, 0.75)}>ends left out</Label>
      <EqSplit x={100} y={ys[4]} size={64} parts={[[T`292 + 929 = 1221`, at(scene, 4, 0.5)]]} lastColor={OK} />
      <Chip x={1180} y={ys[4] + 4} start={endOf(scene, 4) - 20} color={OK} size={56}>✓ ends work</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={430} y={185} center={false} size={48} start={at(scene, 1, 0)}>How many values can <Tex tex={ABA} size={48} /> have? Same rules.</Label>
    <Stack cx={960} y={330} s={0.9} start={4} total="1554" totalAt={at(scene, 0, 0.7)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={430} y={185} center={false} size={48} start={0}>How many values can <Tex tex={ABA} size={48} /> have? Same rules.</Label>
    <Stack cx={640} y={330} s={0.7} total="1554" />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const l4 = at(scene, 3);
  const end = endOf(scene, 4);
  const v7 = at(scene, 2, 0.55);
  const pairs: Pair[] = [5, 6, 7, 8, 9].map((a, k) => ({
    a, b: 14 - a, start: at(scene, 1, 0.45 + k * 0.1),
    marks: a === 7 ? [[v7, RED]] : [[l4 + 6, OK]],
    ...(a === 7 ? { bad: v7 } : {}),
  }));
  return (
    <>
      <EqSplit x={100} y={170} size={64} parts={[[T`1554 =`, at(scene, 0, 0.1)], [T`111 \times 14`, at(scene, 0, 0.3)]]} />
      <EqSplit x={100} y={270} size={64} parts={[[T`${A_} + ${B_} = 14`, at(scene, 0, 0.75)]]} lastColor={GRN} />
      <EqSplit x={1000} y={270} size={64} parts={[[T`${B_} \le 9 \Rightarrow ${A_} \ge 5`, at(scene, 1, 0.3)]]} />
      <PairTable x={100} y={420} pairs={pairs} />
      <Confetti x={1560} y={600} start={end} seed={9} />
      <Badge x={1560} y={600} value="4" sub="values" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={160} y={230} w={1600} h={170} start={at(scene, 0, 0.3)} end={L2} color={GRN} />
      <EqSplit x={960} y={270} center end={L2} size={72} parts={[[T`${ABA} + ${BAB} =`, at(scene, 0, 0.35)], [T`111 \times (${A_} + ${B_})`, at(scene, 0, 0.7)]]} />
      <Chip x={960} y={300} center start={L2 + 10} end={L3 + 400} color={GRN} size={62}>Find the sum of the digits</Chip>
      <Chip x={960} y={430} center start={at(scene, 1, 0.55)} end={L3 + 400} color={VIO} soft size={62}>Keep pairs that follow the rules</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy adding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-columns': Cols,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the mirror sum as letter tiles with its total. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Crack', <span key="u" style={{ color: RED }}>the Mirror?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 470 }}>
      <Stack cx={320} y={20} s={0.72} total="1221" />
    </div>
  </ThumbFrame>
);

void [V, Bub, EQ, EQ2];
export type { Scene };
