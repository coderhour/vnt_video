import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-pen-one-middle-fence';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // L = left-to-right length (2 fences)
const OK = C.green;
const VIO = C.violet; // W = up-and-down length (3 fences)
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;
const WOOD = '#c98a4b';
const GRASS = 'rgba(33, 196, 93, 0.13)';
const WT = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const LT = (s: string) => T`\textcolor{#0cc281}{${s}}`;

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

const TX = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', textDecoration: f >= strike ? 'line-through' : 'none', textDecorationThickness: 6 }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the pen: grass, wooden fences (t top, r right, b bottom, l left, m middle) ----------
type Fk = 't' | 'r' | 'b' | 'l' | 'm';
const Pen: React.FC<{ x: number; y: number; w: number; h: number; st: Partial<Record<Fk, number>>; dur?: number; durs?: Partial<Record<Fk, number>>; hl?: [Fk[], number, number, string][]; dash?: Fk[]; end?: number; fillAt?: number }> = ({
  x, y, w, h, st, dur = 14, durs = {}, hl = [], dash = [], end = INF, fillAt,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const segs: Record<Fk, [number, number, number, number]> = {
    t: [x, y, x + w, y], r: [x + w, y, x + w, y + h], b: [x + w, y + h, x, y + h], l: [x, y + h, x, y], m: [x + w / 2, y, x + w / 2, y + h],
  };
  const sides = [st.t, st.r, st.b, st.l].filter((v): v is number => v !== undefined);
  const fa = fillAt ?? (sides.length ? Math.min(...sides) : INF);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <rect x={x} y={y} width={w} height={h} fill={GRASS} opacity={ease(f, fa, 16)} />
      {(Object.keys(segs) as Fk[]).map((k) => {
        const s = st[k];
        if (s === undefined || f < s) return null;
        const p = Math.min(1, (f - s) / (durs[k] ?? dur));
        const [x1, y1, x2, y2] = segs[k];
        const act = hl.filter(([ks, a, b]) => ks.includes(k) && f >= a && f < b);
        const col = act.length ? act[act.length - 1][3] : dash.includes(k) ? RED : WOOD;
        return <line key={k} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={col} strokeWidth={act.length ? 22 : 14} strokeLinecap="round" strokeDasharray={dash.includes(k) ? '16 14' : undefined} />;
      })}
    </svg>
  );
};

// ---------- question card and the five choices ----------
const CH = ['400', '414', '416', '450', '625'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A rectangular pen is made with {mk(m1, 'exactly 100 meters of fence')}: {mk(m2, 'the four sides, plus one fence across the middle')}, {mk(m3, 'parallel to two of the sides')}, that splits it into two parts. {mk(m4, 'Every side length is a whole number of meters.')} What is the {mk(m5, 'largest possible area')} of the pen, in square meters?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CH.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// off-scale pen used from the question to the first pause (744 : 310, "not drawn to scale")
const PX = 1270, PY = 215, PW = 520, PH = 217;
const PenNote: React.FC<{ start: number; text?: string; y?: number }> = ({ start, text = '100 m of fence', y = 470 }) => (
  <>
    <Label x={PX + PW / 2} y={y} start={start} size={52}>{text}</Label>
    <Label x={PX + PW / 2} y={y + 58} start={start} size={48} color={C.muted} weight={700}>not drawn to scale</Label>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 588, Y = 300, Wd = 744, Ht = 310;
  const per = 2 * (Wd + Ht), v = per / 80;
  const sch: [Fk, number][] = [['t', 8], ['r', 8 + Wd / v], ['b', 8 + (Wd + Ht) / v], ['l', 8 + (2 * Wd + Ht) / v]];
  const durs: Partial<Record<Fk, number>> = { t: Wd / v, r: Ht / v, b: Wd / v, l: Ht / v };
  const d = Math.min(per, Math.max(0, (f - 8) * v));
  let tip: [number, number];
  if (d <= Wd) tip = [X + d, Y];
  else if (d <= Wd + Ht) tip = [X + Wd, Y + d - Wd];
  else if (d <= 2 * Wd + Ht) tip = [X + Wd - (d - Wd - Ht), Y + Ht];
  else tip = [X, Y + Ht - (d - 2 * Wd - Ht)];
  const rot = (d / 44) * (180 / Math.PI);
  return (
    <>
      <Pen x={X} y={Y} w={Wd} h={Ht} st={{ t: sch[0][1], r: sch[1][1], b: sch[2][1], l: sch[3][1] }} durs={durs} />
      {f >= 6 && f < 100 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ease(f, 6, 6) * (1 - ease(f, 90, 8)) }} width={1920} height={1080}>
          <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${rot})`}>
            <circle r={44} fill={WOOD} />
            <circle r={30} fill="none" stroke="#fff" strokeWidth={5} opacity={0.8} />
            <circle r={16} fill="none" stroke="#fff" strokeWidth={5} opacity={0.8} />
            <line x1={-44} y1={0} x2={44} y2={0} stroke="#fff" strokeWidth={4} opacity={0.6} />
          </g>
        </svg>
      )}
      <Label x={X + Wd / 2} y={190} start={4} size={64}>100 m of fence</Label>
      <Label x={X + Wd / 2} y={640} start={12} size={48} color={C.muted} weight={700}>not drawn to scale</Label>
      <div style={{ opacity: f < 0 ? 0 : 1 }} />
    </>
  );
};

// ---------- question ----------
const QW = 1100;
const QY = 655; // choice row
const Question: SceneComponent = ({ scene }) => {
  const tPen = wf(scene, 1, 'rectangular');
  const tMid = wf(scene, 2, 'across the middle');
  const tSides = wf(scene, 2, 'four sides');
  const tPlus = wf(scene, 2, 'plus');
  const pul = [0, 1, 2, 3, 4].map((i) => wf(scene, 4, 'choices') - 8 + i * 6);
  return (
    <>
      <QCard w={QW} sz={48} m1={wf(scene, 1, 'exactly')} m2={tSides} m3={wf(scene, 3, 'parallel')} m4={wf(scene, 3, 'every')} m5={wf(scene, 4, 'largest')} />
      <ChoiceRow x={60} y={QY} size={48} pulses={pul} />
      <Pen x={PX} y={PY} w={PW} h={PH} st={{ t: tPen, r: tPen + 6, b: tPen + 12, l: tPen + 18, m: tMid }} dur={10}
        hl={[[['t', 'r', 'b', 'l'], tSides, tPlus + 8, VIO], [['m', 'l', 'r'], wf(scene, 3, 'parallel'), wf(scene, 3, 'every') - 4, VIO]]} />
      <PenNote start={wf(scene, 1, 'one hundred')} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const up = sq(scene, 0, 'three run up and', 'count');
  const lr = sq(scene, 0, 'two run left', 'down');
  const [tw, tl] = [wf(scene, 1, 'length w', 1), wf(scene, 1, 'length l', 1)];
  const g = sq(scene, 1, 'biggest w times l', 'we want');
  const tUp = [up[0], up[0] + 10, up[0] + 20];
  const tLr = [lr[0], lr[0] + 14];
  return (
    <>
      <QCard w={QW} sz={48} />
      <ChoiceRow x={60} y={QY} size={48} />
      <Pen x={PX} y={PY} w={PW} h={PH} st={{ t: -99, r: -99, b: -99, l: -99, m: -99 }}
        hl={[[['l'], tUp[0], L1, VIO], [['m'], tUp[1], L1, VIO], [['r'], tUp[2], L1, VIO], [['t'], tLr[0], L1, GRN], [['b'], tLr[1], L1, GRN]]} />
      {[0, 1, 2].map((i) => <Dot key={i} x={PX + (PW * i) / 2} y={PY - 62} value={String(i + 1)} start={tUp[i]} color={VIO} size={96} end={L1} />)}
      <Dot x={PX + PW / 4} y={PY} value="1" start={tLr[0]} color={GRN} size={72} end={L1} />
      <Dot x={PX + PW / 4} y={PY + PH} value="2" start={tLr[1]} color={GRN} size={72} end={L1} />
      <Label x={PX - 50} y={PY + PH / 2 - 36} start={tw} size={72} color={VIO} weight={900}>W</Label>
      <Label x={PX + PW / 2} y={PY - 100} start={tl} size={72} color={GRN} weight={900}>L</Label>
      <PenNote start={-99} />
      <Card x={1240} y={605} w={620} h={190} start={g[0] - 6} color={VIO} />
      <EqSplit x={1550} y={660} center size={74} parts={[[<span style={{ fontWeight: 900 }}>biggest</span>, g[0]], [WT('W'), g[1]], [T`\times`, g[2]], [LT('L'), g[3]]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={QW} sz={48} />
    <ChoiceRow x={60} y={QY} size={48} />
    <Pen x={PX} y={PY} w={PW} h={PH} st={{ t: -99, r: -99, b: -99, l: -99, m: -99 }} />
    <Label x={PX - 50} y={PY + PH / 2 - 36} start={0} size={72} color={VIO} weight={900}>W</Label>
    <Label x={PX + PW / 2} y={PY - 100} start={0} size={72} color={GRN} weight={900}>L</Label>
    <PenNote start={0} />
    <Chip x={60} y={752} start={0} color={GRN} size={48}>Pause &amp; try it!</Chip>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.65)', transformOrigin: '1560px 725px' }}>
      <Countdown scene={scene} seconds={5} x={1560} y={755} tick={TICK} label="" />
    </div>
  </>
);

// ---------- table (W, L, area) ----------
type Cell = [string, number, string?][];
type Row = { w: Cell; l: Cell; a: Cell; hi?: [number, number] };
const TCX = [1130, 1370, 1650];
const TY0 = 320, TDY = 84;
const TCell: React.FC<{ x: number; y: number; cell: Cell; color: string }> = ({ x, y, cell, color }) => {
  const f = useCurrentFrame();
  const act = cell.filter(([, s]) => f >= s);
  if (!act.length) return null;
  const [t, s, c] = act[act.length - 1];
  return <div style={{ position: 'absolute', left: x - 120, top: y, width: 240, textAlign: 'center', fontSize: 60, fontWeight: 900, color: c ?? color, whiteSpace: 'nowrap', opacity: ease(f, s, 6), transform: `scale(${Math.min(1.12, pop(f, s))})` }}>{t}</div>;
};
const Table: React.FC<{ start: number; rows: Row[]; end?: number }> = ({ start, rows, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 1000, top: 236, width: 800, height: 76, borderBottom: `5px solid ${C.line}` }} />
      {[['W', VIO], ['L', GRN], ['area', INK]].map(([t, c], i) => (
        <div key={t} style={{ position: 'absolute', left: TCX[i] - 120, top: 240, width: 240, textAlign: 'center', fontSize: 56, fontWeight: 900, color: c }}>{t}</div>
      ))}
      {rows.map((r, k) => {
        const y = TY0 + k * TDY;
        const hi = r.hi && f >= r.hi[0] && f < r.hi[1] ? ease(f, r.hi[0], 8) : 0;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 1000, top: y + 3, width: 800, height: 76, borderRadius: 18, background: VIO_SOFT, opacity: hi }} />
            <TCell x={TCX[0]} y={y} cell={r.w} color={VIO} />
            <TCell x={TCX[1]} y={y} cell={r.l} color={GRN} />
            <TCell x={TCX[2]} y={y} cell={r.a} color={INK} />
          </div>
        );
      })}
    </div>
  );
};
const VIO_SOFT = 'rgba(123, 97, 255, 0.14)';

// ---------- solution 1: the list ----------
const Piece: React.FC<{ x: number; y: number; w: number; start: number; color: string; text: string }> = ({ x, y, w, start, color, text }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 90, width: w, height: 84, boxSizing: 'border-box', borderRadius: 16, background: color, border: '5px solid #fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: p }}>{text}</div>;
};
const List: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const BX = 140, BY = 270;
  const tTot = wf(scene, 0, 'fence together', 1);
  const w3 = wf(scene, 0, 'three times w');
  const l2 = wf(scene, 0, 'two times l');
  const eN = (n: number) => wf(scene, 1, 'even', 0, 0, n);
  const tag = (x: number, t: string, s: number, c: string) => <Chip x={x} y={560} start={s} end={L[2]} color={c} soft size={56}>{t}</Chip>;
  const t10 = wf(scene, 2, 'ten');
  const t35 = wf(scene, 2, 'thirty-five');
  const a350 = wf(scene, 3, 'three hundred fifty');
  const t12 = wf(scene, 5, 'twelve'), t32 = wf(scene, 5, 'thirty-two'), a384 = wf(scene, 5, 'three hundred eighty-four');
  const t14 = wf(scene, 5, 'fourteen'), t29 = wf(scene, 5, 'twenty-nine'), a406 = wf(scene, 5, 'four hundred six');
  const rows: Row[] = [
    { w: [['10', t10]], l: [['35', t35]], a: [['350', a350]], hi: [a350, L[4]] },
    { w: [['12', t12]], l: [['32', t32]], a: [['384', a384]] },
    { w: [['14', t14]], l: [['29', t29]], a: [['406', a406]] },
  ];
  const lft = (y: number, tex: string, s: number) => <EqSplit x={100} y={y} parts={[[tex, s]]} size={68} end={L[3]} />;
  return (
    <>
      <Win from={0} to={L[2]}>
        <div style={{ position: 'absolute', left: BX, top: BY, width: 1170, height: 84, borderRadius: 16, background: '#cfd4e2', opacity: ease(useCurrentFrame(), tTot, 8) }} />
        <Label x={BX + 585} y={190} start={wf(scene, 0, 'one hundred')} size={56}>100 m of fence</Label>
        {[0, 1, 2].map((i) => <Piece key={i} x={BX + i * 190} y={BY} w={190} start={w3 + i * 9} color={VIO} text="W" />)}
        {[0, 1].map((i) => <Piece key={i} x={BX + 570 + i * 300} y={BY} w={300} start={l2 + i * 12} color={GRN} text="L" />)}
        <EqSplit x={BX + 585} y={400} center size={72} parts={[[WT('3W'), wf(scene, 0, 'times w', 1)], [T`+\;` + LT('2L'), wf(scene, 0, 'two times l') + 14], [T`= 100`, wf(scene, 0, 'times l', 1) + 10]]} />
        {tag(140, '2L even', eN(0), GRN)}
        {tag(560, '100 even', wf(scene, 1, 'one hundred', 1), INK)}
        {tag(1010, '3W even', eN(1), VIO)}
        {tag(1440, 'W even', eN(2), VIO)}
      </Win>
      <Win from={L[2]} to={L[3]}>
        {lft(290, T`W = 10`, t10)}
        {lft(380, T`3W = 30`, wf(scene, 2, 'thirty'))}
        {lft(470, T`2L = 70`, wf(scene, 2, 'seventy'))}
        {lft(560, T`L = 35`, t35)}
      </Win>
      <Win from={L[3]} to={L[4]}>
        <EqSplit x={100} y={380} parts={[[T`10 \times 35`, wf(scene, 3, 'ten')], [T`= 350`, a350]]} size={68} end={L[4]} />
      </Win>
      <Chip x={100} y={175} start={L[2]} color={VIO} soft size={56}>W even</Chip>
      <Win from={L[4]} to={INF}>
        <Chip x={100} y={290} start={wf(scene, 4, 'longer')} color={VIO} soft size={56}>W + 2</Chip>
        <Chip x={100} y={410} start={wf(scene, 4, 'six')} color={INK} soft size={56}>+ 6 m of fence</Chip>
        <Chip x={100} y={530} start={wf(scene, 4, 'shorter') - 10} color={GRN} soft size={56}>L − 3</Chip>
      </Win>
      <Table start={t10 - 10} rows={rows} />
    </>
  );
};

// ---------- solution 1: the peak ----------
const OX = 160, OY = 240, S = 25;
const Strips: React.FC<{ W0: number; L1: number; tg: number; tl: number; end: number }> = ({ W0, L1, tg, tl, end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = 1 - ease(f, end - 8, 8);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {[0, 1].map((i) => f >= tg + i * 10 && <div key={'g' + i} style={{ position: 'absolute', left: OX, top: OY + W0 * S + i * S, width: L1 * S, height: S, boxSizing: 'border-box', background: 'rgba(33,196,93,0.55)', border: '2px solid #fff', opacity: ease(f, tg + i * 10, 8) }} />)}
      {[0, 1, 2].map((j) => f >= tl + j * 8 && <div key={'r' + j} style={{ position: 'absolute', left: OX + L1 * S + j * S, top: OY, width: S, height: W0 * S, boxSizing: 'border-box', background: 'rgba(239,67,67,0.5)', border: '2px solid #fff', opacity: ease(f, tl + j * 8, 8) }} />)}
    </div>
  );
};
const Peak: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  // phase 1: 14 x 29 -> 16 x 26 ; phase 2: 16 x 26 -> 18 x 23
  const tm = L[2] + 34; // "+10" stays 2 s
  const m = ease(f, tm, 18);
  const wPx = f < tm ? (14 + 2 * m) * S : 16 * S;
  const lPx = f < tm ? (29 - 3 * m) * S : 26 * S;
  const t1 = { g: wf(scene, 0, 'gains'), l: wf(scene, 1, 'loses') };
  const t2 = { g: wf(scene, 2, 'gains'), l: wf(scene, 3, 'loses') };
  const rowTxt = (y: number, parts: Part[], color: string, s: number, e: number) => <EqSplit x={OX} y={y} parts={parts} size={64} color={color} end={e} />;
  const rows: Row[] = [
    { w: [['10', -99]], l: [['35', -99]], a: [['350', -99]] },
    { w: [['12', -99]], l: [['32', -99]], a: [['384', -99]] },
    { w: [['14', -99]], l: [['29', -99]], a: [['406', -99]] },
    { w: [['16', wf(scene, 0, 'sixteen')]], l: [['26', wf(scene, 0, 'twenty-six')]], a: [['?', wf(scene, 0, 'twenty-six', 0, 10), VIO], ['416', L[6], OK]], hi: [L[5], INF] },
    { w: [['18', wf(scene, 2, 'eighteen')]], l: [['23', wf(scene, 2, 'twenty-three')]], a: [['↓', wf(scene, 3, 'shrinks'), RED]] },
  ];
  return (
    <>
      <Win from={0} to={L[4]}>
        <Pen x={OX} y={OY} w={lPx} h={wPx} st={{ t: -99, r: -99, b: -99, l: -99, m: -99 }} />
        <Label x={OX - 56} y={OY + wPx / 2 - 36} start={0} size={64} color={VIO} weight={900}>{f < tm + 6 ? '14' : '16'}</Label>
        <Label x={OX + lPx / 2} y={OY - 78} start={0} size={64} color={GRN} weight={900}>{f < tm + 6 ? '29' : '26'}</Label>
        <Strips W0={14} L1={26} tg={t1.g} tl={t1.l} end={tm + 6} />
        {rowTxt(715, [[GT('2 \\times 26'), wf(scene, 0, 'twenty-six', 0, 0, 1)], [GT('= 52'), wf(scene, 0, 'fifty-two')]], OK, 0, tm)}
        {rowTxt(785, [[T`3 \times 14`, wf(scene, 1, 'fourteen')], [T`= 42`, wf(scene, 1, 'forty-two')]], RED, 0, tm)}
        <Chip x={640} y={742} start={wf(scene, 1, 'ten', 0, -4)} end={tm} color={OK} size={56}>net +10</Chip>
        <Strips W0={16} L1={23} tg={t2.g} tl={t2.l} end={L[4]} />
        {rowTxt(715, [[T`2 \times 23`, wf(scene, 2, 'twenty-three', 0, 0, 1)], [T`= 46`, wf(scene, 2, 'forty-six')]], OK, 0, INF)}
        {rowTxt(785, [[T`3 \times 16`, wf(scene, 3, 'sixteen')], [T`= 48`, wf(scene, 3, 'forty-eight')]], RED, 0, INF)}
      </Win>
      <Win from={L[4]} to={L[5]}>
        <EqSplit x={100} y={290} size={68} color={OK} parts={[[TX('gains'), wf(scene, 4, 'gains')], [T`52 \to 46`, wf(scene, 4, 'gains')], [TX('smaller'), wf(scene, 4, 'smaller')]]} />
        <EqSplit x={100} y={420} size={68} color={RED} parts={[[TX('losses'), wf(scene, 4, 'losses')], [T`42 \to 48`, wf(scene, 4, 'losses')], [TX('bigger'), wf(scene, 4, 'bigger')]]} />
        <EqSplit x={100} y={550} size={68} color={OK} parts={[[TX('the area climbs'), wf(scene, 4, 'climbs')]]} />
        <EqSplit x={100} y={650} size={68} color={RED} parts={[[TX('then only falls'), wf(scene, 4, 'climbs', 0, 10)]]} />
      </Win>
      <Win from={L[5]} to={INF}>
        <Pen x={160} y={250} w={728} h={448} st={{ t: L[5], r: L[5] + 4, b: L[5] + 8, l: L[5] + 12, m: L[5] + 16 }} dur={10} />
        <Label x={104} y={250 + 224 - 36} start={wf(scene, 5, 'sixteen')} size={64} color={VIO} weight={900}>16</Label>
        <Label x={524} y={172} start={wf(scene, 5, 'twenty-six')} size={64} color={GRN} weight={900}>26</Label>
        <EqSplit x={160} y={745} size={70} parts={[[T`406`, wf(scene, 5, 'four hundred six')], [T`+\;10`, wf(scene, 5, 'plus')], [T`=`, wf(scene, 5, 'is', 0, 0, 0)]]} end={L[6]} />
        <Chip x={524} y={722} center start={L[6]} color={OK} size={84}>416 m²</Chip>
        <Confetti x={524} y={474} start={L[6]} seed={5} />
        <Chip x={1400} y={745} center start={wf(scene, 6, 'choice')} color={OK} size={64}>C ✓</Chip>
      </Win>
      <Table start={0} rows={rows} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};
const GT = (s: string) => T`\textcolor{#21c45d}{${s}}`;

// ---------- solution 2: split the fence evenly ----------
const BX0 = 130, BW = 1660, BY0 = 300, BH = 100;
const Bar: React.FC<{ cut: number; l: string; r: string }> = ({ cut, l, r }) => (
  <>
    <div style={{ position: 'absolute', left: BX0, top: BY0, width: BW * cut, height: BH, boxSizing: 'border-box', background: VIO, border: '5px solid #fff', borderRadius: '16px 0 0 16px', color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>{l}</div>
    <div style={{ position: 'absolute', left: BX0 + BW * cut, top: BY0, width: BW * (1 - cut), height: BH, boxSizing: 'border-box', background: GRN, border: '5px solid #fff', borderRadius: '0 16px 16px 0', color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>{r}</div>
  </>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const tBar = wf(scene, 0, 'split');
  const tCut = wf(scene, 0, 'three times w');
  // the cut: 45/55 at first, 50/50 at "fifty times fifty", 2 off at "minus two", far away in steps, back to the middle
  const steps: [number, number][] = [[tCut, 0.45], [L[2], 0.5], [wf(scene, 2, 'minus'), 0.48], [L[3], 0.5], [wf(scene, 3, 'farther'), 0.38], [wf(scene, 3, 'shares'), 0.3], [wf(scene, 3, 'smaller'), 0.22], [wf(scene, 3, 'close'), 0.5]];
  let cut = 0.45;
  steps.forEach(([s, v], i) => { const prev = i ? steps[i - 1][1] : 0.45; if (f >= s) cut = prev + (v - prev) * ease(f, s, i === 7 ? 24 : 12); });
  const inL2 = f >= L[2] && f < L[3];
  const lt = inL2 ? (f >= wf(scene, 2, 'minus') ? '50 − 2' : '50') : '3W';
  const rt = inL2 ? (f >= wf(scene, 2, 'minus') ? '50 + 2' : '50') : '2L';
  const prod = (cut * 100 * (1 - cut) * 100) / 2500;
  const t = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const marks = [36, 42, 48, 54, 60, 66];
  const nx = (v: number) => 960 + (v - 50) * 50;
  const tSix = wf(scene, 4, 'multiple');
  const a = sq(scene, 5, 'forty eight times fifty two');
  return (
    <>
      <Win from={0} to={L[4]}>
        {f >= tBar && (
          <div style={{ opacity: ease(f, tBar, 10) }}>
            {f < tCut ? <div style={{ position: 'absolute', left: BX0, top: BY0, width: BW, height: BH, borderRadius: 16, background: '#cfd4e2' }} /> : <Bar cut={cut} l={lt} r={rt} />}
          </div>
        )}
        <Label x={960} y={205} start={wf(scene, 0, 'one hundred')} size={60}>100 m of fence</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={960} y={470} center size={72} parts={[[T`3W \times 2L`, wf(scene, 1, 'shares')], [T`= 6 \times \text{area}`, wf(scene, 1, 'six')]]} />
        <Chip x={960} y={620} center start={wf(scene, 1, 'biggest')} color={VIO} size={60}>we want the biggest product</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={960} y={470} center size={72} parts={[[T`50 \times 50`, L[2]], [T`= 2500`, t(2, 'two thousand five hundred')]]} />
      </Win>
      <Win from={L[2]} to={L[4]}>
        <EqSplit x={960} y={590} center size={72} parts={[[T`(50 - 2)`, t(2, 'minus')], [T`\times\;(50 + 2)`, t(2, 'times fifty plus')], [T`= 2500 - 4`, t(2, 'four less')]]} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <div style={{ position: 'absolute', left: BX0, top: 470, width: 1400 * prod, height: 100, borderRadius: 16, background: MET, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56, fontWeight: 900, opacity: ease(f, L[3] + 4, 10), overflow: 'hidden', whiteSpace: 'nowrap' }}>product</div>
        <Label x={960} y={725} start={wf(scene, 3, 'close')} size={64} color={OK}>as close to 50 as we can!</Label>
      </Win>
      <Win from={L[4]} to={L[7]}>
        <Chip x={960} y={140} center start={tSix} color={VIO} size={60}>3W is a multiple of 6</Chip>
        <div style={{ position: 'absolute', left: nx(36), top: 390, width: nx(66) - nx(36), height: 8, background: C.line, opacity: ease(f, tSix, 10) }} />
        {marks.map((v, i) => {
          const on = v === 48 && f >= wf(scene, 4, 'forty-eight');
          return f >= tSix + i * 3 ? (
            <div key={v}>
              <div style={{ position: 'absolute', left: nx(v) - 5, top: 370, width: 10, height: 50, background: on ? OK : MET, opacity: ease(f, tSix + i * 3, 8) }} />
              <Label x={nx(v)} y={435} start={tSix + i * 3} size={60} color={on ? OK : MET} weight={900}>{String(v)}</Label>
            </div>
          ) : null;
        })}
        <div style={{ position: 'absolute', left: nx(50) - 6, top: 330, width: 12, height: 90, background: VIO, opacity: ease(f, wf(scene, 4, 'fifty', 0, 0, 0), 8) }} />
        <Label x={nx(50)} y={270} start={wf(scene, 4, 'fifty')} size={60} color={VIO} weight={900}>50</Label>
        <Label x={nx(48) - 70} y={270} start={wf(scene, 4, 'two away')} size={60} color={OK} weight={900}>2 away</Label>
      </Win>
      <Win from={L[5]} to={INF}>
        <EqSplit x={540} y={570} size={72} parts={[[T`48 \times 52`, a[0]], [T`= 2496`, wf(scene, 5, 'two thousand four hundred ninety-six')]]} />
        <EqSplit x={540} y={690} size={72} parts={[[T`2496 \div 6 =`, wf(scene, 5, 'divide')]]} />
        <Label x={1010} y={684} center={false} start={wf(scene, 5, 'by six')} end={L[6]} size={84} color={VIO} weight={900}>?</Label>
        <Label x={1010} y={660} center={false} start={L[6]} size={120} color={OK} weight={900}>416</Label>
        <Chip x={1330} y={680} start={L[6] + 6} color={OK} size={60}>C ✓</Chip>
        <Label x={960} y={260} start={wf(scene, 7, 'long')} size={60} color={VIO}>a very long fence?</Label>
        <Label x={960} y={360} start={wf(scene, 7, 'list')} size={60} color={RED}>a list takes forever</Label>
      </Win>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const TrapPen: React.FC<{ x: number; y: number; Wm: number; Lm: number; u: number; st: number; mid: number | null; midDash?: number; tw: number; tl: number; end: number }> = ({ x, y, Wm, Lm, u, st, mid, midDash, tw, tl, end }) => (
  <>
    <Pen x={x} y={y} w={Lm * u} h={Wm * u} st={{ t: st, r: st + 5, b: st + 10, l: st + 15, ...(mid !== null ? { m: mid } : {}), ...(midDash !== undefined ? { m: midDash } : {}) }} dur={10} dash={midDash !== undefined ? ['m'] : []} end={end} />
    <Label x={x - 52} y={y + (Wm * u) / 2 - 36} start={tw} end={end} size={60} color={VIO} weight={900}>{String(Wm)}</Label>
    <Label x={x + (Lm * u) / 2} y={y - 72} start={tl} end={end} size={60} color={GRN} weight={900}>{String(Lm)}</Label>
  </>
);
const TU = 17; // px per meter, the same for every trap pen
/** A bar as long as the product (0.55 px each), so 2700 sticks out past 2500. */
const TrapBar: React.FC<{ y: number; v: number; color: string; start: number; end: number }> = ({ y, v, color, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 160, top: y, width: v * 0.55 * ease(f, start, 14), height: 60, borderRadius: 14, background: color, opacity: 1 - ease(f, end - 7, 7) }} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const E = L.map((v) => v + 24);
  const hdr = (l: string, v: string, a: number, e: number, strike: number) => <Chip x={150} y={175} start={a} end={e} color={RED} size={56} strike={strike}>{l} {v}</Chip>;
  const A = { a: wf(scene, 0, 'choice a'), sq: wf(scene, 0, 'square'), t1: wf(scene, 0, 'twenty', 0, 0, 0), t2: wf(scene, 0, 'twenty', 0, 0, 1) };
  void f;
  return (
    <>
      <Card x={100} y={150} w={1720} h={680} start={0} />
      {/* A 400 */}
      {hdr('A', '400', A.a, E[1], wf(scene, 0, 'best'))}
      <TrapPen x={260} y={365} Wm={20} Lm={20} u={TU} st={A.sq} mid={A.sq + 20} tw={A.t1} tl={A.t2} end={E[1]} />
      <EqSplit x={860} y={390} size={72} end={E[1]} parts={[[T`20 \times 20 = 400`, A.t2 + 12]]} />
      <EqSplit x={860} y={520} size={60} end={E[1]} parts={[[T`3 \times 20 + 2 \times 20 = 100`, wf(scene, 0, 'uses all')]]} />
      <Label x={860} y={650} center={false} start={wf(scene, 0, 'isn\'t')} end={E[1]} size={60} color={RED}>not the best</Label>
      {/* B 414 */}
      {hdr('B', '414', E[1], E[2], wf(scene, 1, 'peak'))}
      <TrapPen x={260} y={365} Wm={18} Lm={23} u={TU} st={wf(scene, 1, 'eighteen')} mid={wf(scene, 1, 'eighteen') + 20} tw={wf(scene, 1, 'eighteen')} tl={wf(scene, 1, 'twenty-three')} end={E[2]} />
      <EqSplit x={860} y={390} size={72} end={E[2]} parts={[[T`18 \times 23 = 414`, wf(scene, 1, 'twenty-three', 0, 10)]]} />
      <EqSplit x={860} y={520} size={60} end={E[2]} parts={[[T`3 \times 18 + 2 \times 23 = 100`, wf(scene, 1, 'twenty-three', 0, 30)]]} />
      <Label x={860} y={650} center={false} start={wf(scene, 1, 'past')} end={E[2]} size={60} color={RED}>one step past the peak</Label>
      {/* D 450 */}
      {hdr('D', '450', E[2], E[3], wf(scene, 2, 'never'))}
      <EqSplit x={160} y={290} size={72} end={E[3]} parts={[[T`6 \times 450`, wf(scene, 2, 'six times')], [T`= 2700`, wf(scene, 2, 'two thousand seven hundred')]]} />
      <EqSplit x={160} y={500} size={72} end={E[3]} parts={[[T`\text{product} \le 2500`, wf(scene, 2, 'two thousand five hundred')]]} />
      <Label x={160} y={715} center={false} start={wf(scene, 2, 'two thousand five hundred')} end={E[3]} size={60} color={RED}>2700 is too big</Label>
      <TrapBar y={400} v={2700} color={RED} start={wf(scene, 2, 'two thousand seven hundred')} end={E[3]} />
      <TrapBar y={610} v={2500} color={OK} start={wf(scene, 2, 'two thousand five hundred')} end={E[3]} />
      {/* E 625 */}
      {hdr('E', '625', E[3], INF, wf(scene, 3, 'that'))}
      <TrapPen x={260} y={365} Wm={25} Lm={25} u={TU} st={wf(scene, 3, 'twenty-five')} mid={null} midDash={wf(scene, 3, 'middle')} tw={wf(scene, 3, 'twenty-five')} tl={wf(scene, 3, 'twenty-five', 0, 0, 1)} end={INF} />
      <EqSplit x={860} y={390} size={72} parts={[[T`25 \times 25 = 625`, wf(scene, 3, 'twenty-five', 0, 12, 2)]]} />
      <EqSplit x={860} y={520} size={72} parts={[[T`4 \times 25 = 100`, wf(scene, 3, 'leaves')]]} />
      <Label x={860} y={650} center={false} start={wf(scene, 3, 'no meters')} size={60} color={RED}>no fence left for the middle</Label>
      <div style={{ opacity: f < 0 ? 0 : 1 }} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; x: number; y: number; t: number[] }> = ({ w, x, y, t }) => {
  const rows = ['Same pen, one fence across the middle.', 'Now you have 70 meters of fence.', 'Every side is a whole number of meters.', 'What is the largest possible area?'];
  return (
    <>
      <Card x={x} y={y} w={w} h={330} start={0} color="#cfd4e2" />
      {rows.map((r, i) => <Label key={i} x={x + 40} y={y + 22 + i * 76} center={false} start={t[i]} size={54} weight={i === 3 ? 900 : 700}>{r}</Label>)}
    </>
  );
};
const VPen: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Pen x={160} y={622} w={480} h={200} st={{ t: -99, r: -99, b: -99, l: -99, m: -99 }} />
    <Label x={900} y={660} center={false} start={start} size={56}>70 m of fence</Label>
    <Label x={900} y={730} center={false} start={start} size={48} color={C.muted} weight={700}>not drawn to scale</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={256} w={1500} t={[wf(scene, 0, 'same'), wf(scene, 0, 'seventy', 0, -6), at(scene, 1), wf(scene, 1, 'what')]} />
    <VPen start={wf(scene, 0, 'seventy')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={256} w={1240} t={[0, 0, 0, 0]} />
    <VPen start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const S2 = L[2] + 32; // "1 away" stays 2 s
  const cut = 0.42 + 0.08 * ease(f, wf(scene, 0, 'even split'), 16);
  const nx = (v: number) => 960 + (v - 35) * 60;
  const marks = [24, 30, 36, 42, 48];
  const tSix = wf(scene, 1, 'multiple');
  const t36 = wf(scene, 1, 'thirty-six');
  const t34 = wf(scene, 2, 'thirty-four'), t17 = wf(scene, 2, 'is seventeen', 1);
  const tw = wf(scene, 2, 'is twelve', 1);
  return (
    <>
      <Win from={0} to={L[1]}>
        <Bar cut={cut} l={f >= wf(scene, 0, 'thirty-five') ? '35' : '3W'} r={f >= wf(scene, 0, 'thirty-five') ? '35' : '2L'} />
        <Label x={960} y={205} start={wf(scene, 0, 'seventy')} size={60}>70 m of fence</Label>
      </Win>
      <Win from={L[1]} to={S2}>
        <Chip x={300} y={290} start={wf(scene, 1, 'even')} color={VIO} soft size={56}>W even</Chip>
        <Chip x={1000} y={290} start={tSix} color={VIO} soft size={56}>3W is a multiple of 6</Chip>
        <div style={{ position: 'absolute', left: nx(24), top: 500, width: nx(48) - nx(24), height: 8, background: C.line }} />
        {marks.map((v) => {
          const on = v === 36 && f >= t36;
          return (
            <div key={v}>
              <div style={{ position: 'absolute', left: nx(v) - 5, top: 480, width: 10, height: 50, background: on ? OK : MET, opacity: ease(f, tSix + 4, 8) }} />
              <Label x={nx(v)} y={545} start={tSix + 4} size={60} color={on ? OK : MET} weight={900}>{String(v)}</Label>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: nx(35) - 6, top: 440, width: 12, height: 90, background: VIO }} />
        <Label x={nx(35)} y={380} start={0} size={60} color={VIO} weight={900}>35</Label>
        <Label x={(nx(35) + nx(36)) / 2} y={650} start={wf(scene, 1, 'just one')} size={60} color={OK} weight={900}>1 away</Label>
      </Win>
      <Win from={S2} to={INF}>
        <Pen x={160} y={260} w={714} h={504} st={{ t: S2, r: S2 + 4, b: S2 + 8, l: S2 + 12, m: S2 + 16 }} dur={10} />
        <Label x={104} y={260 + 252 - 36} start={tw} size={64} color={VIO} weight={900}>12</Label>
        <Label x={517} y={182} start={t17} size={64} color={GRN} weight={900}>17</Label>
        <EqSplit x={1000} y={260} size={68} parts={[[WT('3W') + T` = 36`, S2]]} />
        <EqSplit x={1000} y={350} size={68} parts={[[WT('W') + T` = 12`, tw]]} />
        <EqSplit x={1000} y={440} size={68} parts={[[LT('2L') + T` = 34`, t34]]} />
        <EqSplit x={1000} y={530} size={68} parts={[[LT('L') + T` = 17`, t17]]} />
        <EqSplit x={1000} y={660} size={72} parts={[[T`12 \times 17 =`, wf(scene, 2, 'twelve times seventeen')]]} />
        <Label x={1420} y={648} center={false} start={wf(scene, 2, 'seventeen is', 1)} end={L[3]} size={84} color={VIO} weight={900}>?</Label>
        <Label x={1420} y={638} center={false} start={L[3]} size={110} color={OK} weight={900}>204 m²</Label>
        <Confetti x={517} y={512} start={L[3]} seed={8} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const tCount = wf(scene, 1, 'always');
  return (
    <>
      <Pen x={160} y={250} w={728} h={448} st={{ t: 0, r: 4, b: 8, l: 12, m: 16 }} dur={10} hl={[[['m'], tCount, L1 + 60, RED]]} />
      <Label x={104} y={250 + 224 - 36} start={6} size={64} color={VIO} weight={900}>16</Label>
      <Label x={524} y={172} start={10} size={64} color={GRN} weight={900}>26</Label>
      <EqSplit x={1000} y={290} size={76} end={L1 + 60} parts={[[WT('3W') + T` + ` + LT('2L') + T` = 100`, wf(scene, 0, 'one equation')]]} />
      <EqSplit x={1000} y={420} size={64} end={L1 + 60} parts={[[T`3 \times 16 + 2 \times 26 = 100`, wf(scene, 0, 'test')]]} />
      <Label x={1000} y={540} center={false} start={wf(scene, 0, 'even split')} end={L1 + 60} size={60} color={VIO}>near the even split</Label>
      <Label x={524} y={730} start={tCount} end={L1 + 60} size={60} color={RED}>count the middle fence!</Label>
      <SignOff start={wf(scene, 1, 'see you', 0, -4)} text="Count every fence. See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': List,
  'sol1-peak': Peak,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the pen with its middle fence and "100 m" on it. No answer, no W / L.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Most Room', <span key="u" style={{ color: RED }}>Wins?</span>]}>
    <svg width={640} height={420} viewBox="0 0 640 420">
      <rect x={30} y={60} width={580} height={300} fill={GRASS} />
      <rect x={30} y={60} width={580} height={300} fill="none" stroke={WOOD} strokeWidth={20} strokeLinejoin="round" />
      <line x1={320} y1={60} x2={320} y2={360} stroke={WOOD} strokeWidth={20} />
      <rect x={150} y={10} width={340} height={100} rx={50} fill="#fff" stroke={WOOD} strokeWidth={8} />
      <text x={320} y={62} textAnchor="middle" dominantBaseline="central" fontSize={74} fontWeight={900} fill={INK}>100 m</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
