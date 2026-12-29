import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hundred-squares-by-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;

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


// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end + 7) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** A group that cross-fades: in from `from`, out from `to` (the next group is already coming in). */
const Win: React.FC<{ from?: number; to?: number; cut?: boolean; children: React.ReactNode }> = ({ from = 0, to = INF, cut = false, children }) => {
  const f = useCurrentFrame();
  if (cut) return f < from || f >= to ? null : <>{children}</>; // hard cut
  if (f < from - 1 || f >= to + 8) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- shared pieces ----------
const SUM = T`1^2 + 2^2 + 3^2 + \cdots + 100^2`;
const AMB = C.amber;
const GONE = '#cfd4e2';
const R7 = [1, 4, 2, 2, 4, 1, 0];
const sup = (n: number) => T`${n}^2`;

const TexC: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end = INF, size = 64, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(-50%, ${(1 - ease(f, start, 10)) * 14}px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One loose tile. */
const Sq: React.FC<{ x: number; y: number; u: number; fill: string; o?: number; rot?: number }> = ({ x, y, u, fill, o = 1, rot = 0 }) => (
  <rect x={x} y={y} width={u} height={u} rx={u * 0.16} fill={fill} stroke="#fff" strokeWidth={2} opacity={o} transform={rot ? `rotate(${rot} ${x + u / 2} ${y + u / 2})` : undefined} />
);

/** An n × n square of tiles whose tiles walk into rows ("boxes") of `per`. Full boxes turn violet, the leftovers orange. */
const U = 46, STEP = 51, ROWH = 57;
const packEnd = (n: number, pack: number) => pack + Math.round(n * n * 0.4) + 18;
const Pack: React.FC<{ n: number; x: number; y: number; start: number; pack: number; end?: number }> = ({ n, x, y, start, pack, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 7) return null;
  const tot = n * n;
  const rows = Math.ceil(tot / 7);
  const full = Math.floor(tot / 7);
  const box = ease(f, packEnd(n, pack), 8);
  const x7 = x - (7 * STEP - 5) / 2;
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end, 7))}>
      {range(rows).map((r) => (
        <rect key={r} x={x7 - 7} y={y + r * ROWH - 5} width={7 * STEP + 9} height={U + 10} rx={12} fill={r < full ? C.violetSoft : 'none'} stroke={r < full ? VIO : MET} strokeWidth={3} strokeDasharray={r < full ? undefined : '10 8'} opacity={box} />
      ))}
      {range(tot).map((k) => {
        const p = ease(f, pack + k * 0.4, 18);
        const x0 = x - (n * STEP - 5) / 2 + (k % n) * STEP, y0 = y + Math.floor(k / n) * STEP;
        const x1 = x7 + (k % 7) * STEP, y1 = y + Math.floor(k / 7) * ROWH;
        const fill = box > 0.5 ? (k < full * 7 ? VIO : AMB) : GRN;
        return <Sq key={k} x={x0 + (x1 - x0) * p} y={y0 + (y1 - y0) * p} u={U} fill={fill} />;
      })}
    </g>
  );
};

/** n loose tiles in rows of `per`; from `box` on, full rows sit in violet boxes. */
const TileRows: React.FC<{ x: number; y: number; n: number; per: number; start: number; box?: number; u?: number; fill?: string }> = ({ x, y, n, per, start, box = INF, u = 70, fill = AMB }) => {
  const f = useCurrentFrame();
  const st = u + 8;
  const x0 = x - (Math.min(n, per) * st - 8) / 2;
  const b = ease(f, box, 10);
  return (
    <Stage>
      {range(Math.floor(n / per)).map((r) => <rect key={r} x={x0 - 10} y={y + r * (u + 26) - 9} width={per * st + 12} height={u + 18} rx={16} fill={C.violetSoft} stroke={VIO} strokeWidth={4} opacity={b} />)}
      {range(n).map((k) => <Sq key={k} x={x0 + (k % per) * st} y={y + Math.floor(k / per) * (u + 26)} u={u} fill={b > 0.5 && k < Math.floor(n / per) * per ? VIO : fill} o={ease(f, start + k, 6)} />)}
    </Stage>
  );
};

type Cell = { n?: number; v?: number; at?: number; vAt?: number };
/** Remainder strip: n² on top, the tiles it leaves in the cell below. */
const Strip: React.FC<{ x: number; y: number; cells: Cell[]; w?: number; gap?: number; rings?: [number, number][]; ringEnd?: number }> = ({ x, y, cells, w = 130, gap = 18, rings = [], ringEnd = INF }) => {
  const f = useCurrentFrame();
  const x0 = x - (cells.length * (w + gap) - gap) / 2;
  return (
    <>
      {cells.map((c, i) => {
        const s = c.at ?? -20, v = c.vAt ?? -20;
        if (f < s) return null;
        const on = c.v !== undefined && f >= v;
        const ring = rings.some(([k, t]) => k === i && f >= t && f < ringEnd);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (w + gap), top: y, width: w, textAlign: 'center', opacity: ease(f, s, 8) }}>
            <div style={{ height: 72 }}>{c.n !== undefined && <Tex tex={sup(c.n)} size={56} />}</div>
            <div style={{ height: 104, boxSizing: 'border-box', borderRadius: 20, border: on ? 'none' : `4px dashed ${GONE}`, background: on ? (c.v === 0 ? MET : AMB) : '#fff', color: '#fff', fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: ring ? `0 0 0 8px ${VIO}` : 'none', transform: on && v > 0 ? `scale(${0.6 + 0.4 * Math.min(1.15, pop(f, v))})` : undefined }}>
              {on ? c.v : ''}
            </div>
          </div>
        );
      })}
    </>
  );
};
const cells7 = (n0 = 1): Cell[] => R7.map((v, i) => ({ n: n0 + i, v }));

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 300, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, whiteSpace: 'nowrap' }}>{c}</span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 24px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.5, textAlign: 'center', ...fadeUp(f, 0, 8) }}>
      What is the {mk(m1, 'remainder')} when <span style={{ whiteSpace: 'nowrap' }}><Tex tex={SUM} size={Math.max(sz, 50)} /></span> is {mk(m2, <>divided by <Tex tex="7" size={sz + 2} />?</>)}
    </div>
  );
};

const VAL = ['0', '1', '2', '5', '6'];
const LET = ['A', 'B', 'C', 'D', 'E'];
/** Fixed-width chips: the row never shifts. */
const ChoiceRow: React.FC<{ y: number; x?: number; size?: number; pulses?: number[]; greenAt?: number; reds?: [number, number, number][] }> = ({ y, x = 960, size = 56, pulses = [], greenAt = INF, reds = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 26, whiteSpace: 'nowrap', opacity: ease(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const t = pulses[i] === undefined ? 0 : (f - pulses[i]) / 26;
        const p = t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0;
        const green = i === 3 && f >= greenAt;
        const red = reds.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ position: 'relative', width: 180, textAlign: 'center', boxSizing: 'border-box', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : INK, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 0', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * (green ? 0.9 + 0.2 * Math.min(1.1, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green || red ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const burst = wf(scene, 0, 'tiles'), box = wf(scene, 0, 'box them'), sev = wf(scene, 0, 'them') + 8;
  const rnd = mulberry32(5);
  const xs = [180, 390, 680, 1050];
  const tiles = [1, 2, 3, 4].flatMap((n, j) => range(n * n).map((k) => ({ x: xs[j] + (k % n) * 82, y: 560 - n * 82 + Math.floor(k / n) * 82 })));
  const b = ease(f, box, 14);
  const full = ease(f, sev + 14, 8);
  return (
    <>
      {[1, 2, 3, 4].map((n, j) => <TexC key={n} x={xs[j] + n * 41} y={590} tex={sup(n)} start={-20} end={burst + 8} size={72} />)}
      <TexC x={1690} y={420} tex={T`\cdots\ 100^2`} start={-20} end={burst + 8} size={80} />
      <Stage>
        <g opacity={b} transform={`translate(${(1 - b) * 300} 0)`}>
          <rect x={650} y={650} width={7 * 88 + 16} height={104} rx={18} fill={full > 0.5 ? C.violetSoft : '#fff'} stroke={VIO} strokeWidth={6} />
        </g>
        {tiles.map((t, k) => {
          const p = ease(f, burst + (k % 5), 22);
          const tx = 200 + ((k * 7) % 30) * 51 + rnd() * 14, ty = 190 + (k % 4) * 105 + rnd() * 40, rot = (rnd() - 0.5) * 70;
          const q = k % 4 === 3 ? ease(f, sev + (k % 7), 12) : 0; // seven of the 30 tiles have k % 4 === 3
          const x1 = t.x + (tx - t.x) * p, y1 = t.y + (ty - t.y) * p;
          const bx = 661 + Math.floor(k / 4) * 88, by = 663;
          return <Sq key={k} x={x1 + (bx - x1) * q} y={y1 + (by - y1) * q} u={78} fill={q > 0 && full > 0.5 ? VIO : GRN} rot={rot * p * (1 - q)} />;
        })}
      </Stage>
      <Label x={1460} y={665} start={wf(scene, 0, 'by sevens')} size={64} weight={900} color={VIO}>7 in a box</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = sq(scene, 1, 'one two three hundred');
  const rem = wf(scene, 2, 'remainder');
  return (
    <>
      <QCard y={135} w={1800} sz={56} m1={rem} m2={wf(scene, 2, 'divided')} />
      <Label x={960} y={395} start={6} end={s[0]} size={64} weight={900} color={VIO}>Add the squares, then divide by 7</Label>
      <EqSplit x={960} y={380} center size={88} color={VIO} parts={[[T`1^2`, s[0]], [T`+\ 2^2`, s[1]], [T`+\ 3^2`, s[2]], [T`+ \cdots + 100^2`, s[3]]]} />
      <EqSplit x={960} y={530} center size={76} parts={[[T`\div\ 7`, wf(scene, 2, 'seven')], [T`\to\ \text{remainder ?}`, wf(scene, 2, 'seven') + 8]]} lastColor={RED} />
      <ChoiceRow y={680} pulses={sq(scene, 3, 'zero one two five six')} />
    </>
  );
};

// ---------- asked ----------
const Heap: React.FC<{ x: number; y: number; start: number; seed: number }> = ({ x, y, start, seed }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(seed);
  return (
    <g>
      {range(90).map((k) => {
        const lv = Math.floor(rnd() * rnd() * 7), dx = (rnd() - 0.5) * (460 - lv * 60), rot = (rnd() - 0.5) * 80;
        const yy = y - lv * 38 - rnd() * 16;
        return <Sq key={k} x={x + dx} y={yy - (1 - ease(f, start + k * 0.3, 12)) * 200} u={46} fill={GRN} rot={rot} o={ease(f, start + k * 0.3, 6)} />;
      })}
    </g>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const sq1 = wf(scene, 0, 'one squared'), sq2 = wf(scene, 0, 'two squared'), sq3 = wf(scene, 0, 'three squared');
  const n = [wf(scene, 0, 'one tile'), wf(scene, 0, 'is four', 1), wf(scene, 0, 'nine')];
  const hl = [sq1, sq2, sq3];
  const boxes = wf(scene, 1, 'boxes'), rem = wf(scene, 1, 'remainder');
  const f = useCurrentFrame();
  const X = [420, 880, 1420];
  return (
    <>
      <QCard y={125} w={1800} sz={48} />
      <ChoiceRow y={262} size={50} />
      <Win to={L1 + 38}>
        <Stage>
          {[1, 2, 3].map((m, j) => range(m * m).map((k) => (
            <Sq key={`${m}-${k}`} x={X[j] - m * 38 + (k % m) * 76} y={710 - m * 76 + Math.floor(k / m) * 76} u={70} fill={GRN} o={f < hl[j] ? 0.45 : 1} />
          )))}
        </Stage>
        {[1, 2, 3].map((m, j) => <EqSplit key={m} x={X[j]} y={735} center size={68} parts={[[sup(m), 0], [T`= ${m * m}`, n[j]]]} />)}
      </Win>
      <Win from={L1 + 36}>
        <Stage>
          <Heap x={400} y={750} start={L1 + 36} seed={9} />
          {f >= boxes && [0, 1, 2].map((r) => (
            <g key={r} opacity={ease(f, boxes + r * 8, 8)}>
              <rect x={860} y={430 + r * 82} width={7 * 58 + 12} height={68} rx={14} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
              {range(7).map((k) => <Sq key={k} x={869 + k * 58} y={438 + r * 82} u={52} fill={VIO} />)}
            </g>
          ))}
          <path d="M 710 560 L 800 560 M 775 535 L 802 560 L 775 585" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, boxes, 8)} />
        </Stage>
        <Label x={1069} y={680} start={boxes + 20} size={56} color={VIO}>⋯ boxes of 7</Label>
        <div style={{ position: 'absolute', left: 1430, top: 450, width: 360, height: 200, boxSizing: 'border-box', borderRadius: 28, border: `6px dashed ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: AMB, opacity: ease(f, rem, 8) }}>?</div>
        <Label x={1610} y={680} start={rem + 6} size={56} color={AMB} weight={900}>tiles left over</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1220} sz={56} />
    <ChoiceRow x={670} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the cycle ----------
const Cycle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const away = wf(scene, 0, 'never change'), what = wf(scene, 0, "let's see");
  const l1 = wf(scene, 1, 'leaves one', 1), two = wf(scene, 1, 'two squared'), four = wf(scene, 1, 'is four', 1), l4 = wf(scene, 1, 'leaves four', 1);
  const nine = wf(scene, 2, 'nine'), s4 = wf(scene, 2, 'four squared'), n16 = wf(scene, 2, 'sixteen'), each = wf(scene, 2, 'each one'), l2 = wf(scene, 2, 'leaves two', 1);
  const n25 = wf(scene, 3, 'twenty-five'), b3 = wf(scene, 3, 'three full'), r4 = wf(scene, 3, 'four left'), s6 = wf(scene, 3, 'six squared'), n36 = wf(scene, 3, 'thirty-six'), b5 = wf(scene, 3, 'five boxes'), r1 = wf(scene, 3, 'one left');
  const n49 = wf(scene, 4, 'forty-nine'), b7 = wf(scene, 4, 'seven full'), z = wf(scene, 4, 'zero');
  const vAt = [l1, l4, l2, l2 + 5, r4, r1, z];
  const g = ease(f, away, 24);
  const XL = 500, XR = 1420, Y = 215, E = 130;
  return (
    <>
      <Win to={L[1]}>
        <Stage>
          {[0, 1, 2].map((r) => (
            <g key={r} opacity={1 - g} transform={`translate(${-g * 260} 0)`}>
              <rect x={420} y={170 + r * 104} width={7 * 82 + 18} height={92} rx={18} fill={C.violetSoft} stroke={VIO} strokeWidth={5} />
              {range(7).map((k) => <Sq key={k} x={434 + k * 82} y={179 + r * 104} u={74} fill={VIO} />)}
            </g>
          ))}
          {range(3).map((k) => <Sq key={k} x={1250 + k * 90} y={275} u={80} fill={AMB} />)}
        </Stage>
        <Label x={724} y={500} start={0} end={away + 20} size={56} color={VIO}>full boxes</Label>
        <Label x={1380} y={380} start={0} size={56} color={AMB} weight={900}>left over</Label>
        <Label x={724} y={270} start={away + 14} size={60} color={C.muted}>boxes gone, same leftovers</Label>
      </Win>
      <Stage>
        <Pack n={1} x={XL} y={Y} start={L[1]} pack={l1 - 14} end={L[2] + 4} />
        <Pack n={2} x={XR} y={Y} start={two} pack={l4 - 16} end={s4 + 4} />
        <Pack n={3} x={XL} y={Y} start={L[2] + 4} pack={nine + 8} end={L[3] + 4} />
        <Pack n={4} x={XR} y={Y} start={s4 + 4} pack={n16 + 8} end={s6 + 4} />
        <Pack n={5} x={XL} y={Y} start={L[3] + 4} pack={n25 + 14} end={L[4] + 4} />
        <Pack n={6} x={XR} y={Y} start={s6 + 4} pack={n36 + 10} end={L[4] + 4} />
        <Pack n={7} x={960} y={Y} start={L[4] + 4} pack={n49 + 8} />
      </Stage>
      <EqSplit x={XL} y={E} center parts={[[T`1^2`, L[1]], [T`= 1`, l1]]} lastColor={AMB} end={L[2] + 4} />
      <EqSplit x={XR} y={E} center parts={[[T`2^2`, two], [T`= 4`, four]]} lastColor={AMB} end={s4 + 4} />
      <EqSplit x={XL} y={E} center parts={[[T`3^2`, L[2] + 4], [T`= 9`, nine], [T`= 7`, each], [T`+\ 2`, each]]} lastColor={AMB} end={L[3] + 4} />
      <EqSplit x={XR} y={E} center parts={[[T`4^2`, s4 + 4], [T`= 16`, n16], [T`= 14`, each], [T`+\ 2`, each]]} lastColor={AMB} end={s6 + 4} />
      <EqSplit x={XL} y={E} center parts={[[T`5^2`, L[3] + 4], [T`= 25`, n25], [T`= 3 \times 7`, b3], [T`+\ 4`, b3]]} lastColor={AMB} end={L[4] + 4} />
      <EqSplit x={XR} y={E} center parts={[[T`6^2`, s6 + 4], [T`= 36`, n36], [T`= 5 \times 7`, b5], [T`+\ 1`, b5]]} lastColor={AMB} end={L[4] + 4} />
      <EqSplit x={960} y={E} center parts={[[T`7^2`, L[4] + 4], [T`= 49`, n49], [T`= 7 \times 7`, b7]]} />
      <Label x={1520} y={380} start={z} size={60} color={MET} weight={900}>nothing left over</Label>
      <Strip x={1010} y={640} cells={R7.map((v, i) => ({ n: i + 1, v, at: what + i * 3, vAt: vAt[i] }))} />
      <Label x={250} y={728} start={what + 10} size={56} weight={900} color={AMB}>leaves</Label>
    </>
  );
};

// ---------- solution 1: why it repeats ----------
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const e8 = wf(scene, 0, 'eight squared'), grow = wf(scene, 0, 'seven longer'), one = wf(scene, 0, 'than one', 1), look = wf(scene, 0, 'look');
  const strips = wf(scene, 1, 'strips'), w7 = wf(scene, 1, 'each seven'), block = wf(scene, 1, 'seven by'), fill = wf(scene, 1, 'fill boxes'), exact = wf(scene, 1, 'exactly');
  const add = wf(scene, 2, 'adding'), same = wf(scene, 2, 'never changes'), list = wf(scene, 2, 'list'), rep = wf(scene, 2, 'repeats');
  const gap = 20 * ease(f, strips, 12);
  const u = 54, st = 58, X = 220, Y = 195;
  const px = (c: number) => X + c * st + (c > 0 ? gap : 0), py = (r: number) => Y + r * st + (r > 0 ? gap : 0);
  // box i: 0 = strip on the side, 1 = strip below, 2..8 = rows of the block
  const boxAt = (i: number) => fill - 12 + i * 4;
  const rects = [{ x: px(1), y: py(0), w: 7, h: 1 }, { x: px(0), y: py(1), w: 1, h: 7 }, ...range(7).map((r) => ({ x: px(1), y: py(r + 1), w: 7, h: 1 }))];
  const end1 = L[2] + 20;
  return (
    <>
      <Win to={end1} cut>
        <Stage>
          <Sq x={px(0)} y={py(0)} u={u} fill={AMB} />
          {range(64).slice(1).map((k) => {
            const c = k % 8, r = Math.floor(k / 8);
            const i = r === 0 ? 0 : c === 0 ? 1 : 1 + r;
            const lit = i < 2 ? ease(f, strips, 8) : ease(f, block, 8);
            const dim = f >= strips && f < block && i > 1 ? 0.4 : 1;
            return <Sq key={k} x={px(c)} y={py(r)} u={u} fill={f >= boxAt(i) ? VIO : lit > 0.5 && f < fill - 12 ? C.blue : GRN} o={ease(f, grow + Math.max(c, r) * 5, 6) * dim} />;
          })}
          {rects.map((b, i) => <rect key={i} x={b.x - 2} y={b.y - 2} width={b.w * st} height={b.h * st} rx={10} fill="none" stroke="#4a35c9" strokeWidth={4} opacity={ease(f, boxAt(i), 6)} />)}
        </Stage>
        <Label x={X + 27} y={125} start={0} size={52} color={AMB}>1</Label>
        <Label x={X + 58 + 7 * 29} y={125} start={grow} size={52} color={VIO}>7 longer</Label>
        <TexC x={1330} y={325} tex={T`1^2 \ \text{leaves}\ 1`} start={-20} end={look} size={76} color={AMB} />
        <EqSplit x={1330} y={180} center size={84} parts={[[T`8^2`, e8], [T`\text{: side}`, grow], [T`8 = 1 + 7`, one]]} end={end1} />
        <Label x={1330} y={330} start={look} end={w7} size={64} color={GRN} weight={900}>What about the new tiles?</Label>
        <Label x={1330} y={330} start={w7} size={60} color={f >= fill ? VIO : C.blue}>2 strips of 7 tiles</Label>
        <TexC x={1330} y={430} tex={T`\text{one } 7 \times 7 \text{ block}`} start={block} size={64} color={f >= fill ? VIO : C.blue} />
        <Label x={1330} y={550} start={fill} size={60} color={VIO} weight={900}>all in full boxes ✓</Label>
        <Label x={1330} y={650} start={exact} size={60} color={AMB} weight={900}>only the old tile is left</Label>
      </Win>
      <Win from={end1} cut>
        <Stage>
          {[[250, 190, 190, 190, AMB], [450, 190, 230, 190, VIO], [250, 390, 190, 230, VIO], [450, 390, 230, 230, VIO]].map(([x, y, w, h, c], i) => (
            <rect key={i} x={x as number} y={y as number} width={w as number} height={h as number} rx={16} fill={c as string} opacity={i === 0 ? 1 : ease(f, add + 6, 10)} />
          ))}
        </Stage>
        <TexC x={345} y={118} tex="n" start={-20} size={60} color={AMB} />
        <TexC x={565} y={118} tex="+7" start={add + 6} size={56} color={VIO} />
        <TexC x={345} y={250} tex={T`n \times n`} start={-20} size={50} color="#fff" />
        <TexC x={565} y={250} tex={T`7 \times n`} start={add + 6} size={50} color="#fff" />
        <TexC x={345} y={470} tex={T`7 \times n`} start={add + 6} size={50} color="#fff" />
        <TexC x={565} y={470} tex={T`7 \times 7`} start={add + 6} size={50} color="#fff" />
        <Label x={1290} y={220} start={add + 6} size={56} color={VIO} weight={900}>7 more on the side adds only full boxes</Label>
        <Label x={1290} y={340} start={same} size={60} color={AMB} weight={900}>what's left stays the same</Label>
        <Label x={1290} y={480} start={rep} size={60} weight={900}>the list repeats every 7 squares</Label>
        <Strip x={960} y={650} w={108} gap={14} cells={range(14).map((i) => ({ n: i + 1, v: R7[i % 7], at: i < 7 ? list - 10 : rep + (i - 7) * 4, vAt: i < 7 ? -20 : rep + (i - 7) * 4 }))} />
      </Win>
    </>
  );
};

// ---------- solution 1: add ----------
const AddUp: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const w = sq(scene, 0, 'one four two two four one zero', 'cycle');
  const t14 = wf(scene, 0, 'fourteen'), two = wf(scene, 0, 'two full'), nil = wf(scene, 0, 'nothing');
  const m14 = wf(scene, 1, 'fourteen'), m7 = wf(scene, 1, 'seven squares'), m98 = wf(scene, 1, 'ninety-eight');
  const grey = wf(scene, 2, 'nothing'), n99 = wf(scene, 2, 'ninety-nine squared'), n100 = wf(scene, 2, 'one hundred squared');
  const cyc = wf(scene, 3, 'new cycle'), v1 = wf(scene, 3, 'one and', 0), v4 = wf(scene, 3, 'four'), j1 = wf(scene, 3, 'one squared'), j2 = wf(scene, 3, 'two squared');
  const swap = L[1] + 30, reveal = L[5];
  return (
    <>
      <Confetti x={960} y={470} start={reveal} seed={7} />
      <Win to={swap} cut>
        <Strip x={960} y={130} cells={cells7()} rings={w.map((t, i): [number, number] => [i, t])} ringEnd={t14} />
        <EqSplit x={960} y={360} center size={80} parts={[...R7.map((r, i): Part => [`${i ? '+\\ ' : ''}${r}`, w[i]]), [T`= 14`, t14], [T`= 2 \times 7`, two]]} />
        {f >= t14 && <TileRows x={960} y={510} n={14} per={7} start={t14} box={two} />}
        <Chip x={960} y={735} center start={nil} color={MET} size={56}>a full cycle leaves 0</Chip>
      </Win>
      <Win from={swap} to={L[3]} cut>
        {range(14).map((row) => {
          const g = ease(f, grey + row, 8);
          return (
            <div key={row} style={{ position: 'absolute', left: 130, top: 140 + row * 49, display: 'flex', gap: 6, opacity: ease(f, swap - 12 + row * 4, 6) }}>
              {R7.map((_, i) => <div key={i} style={{ width: 70, height: 41, borderRadius: 8, background: g > 0.5 ? GONE : GRN }} />)}
            </div>
          );
        })}
        <Label x={1270} y={170} start={-20} size={60}>How many cycles of 7 squares in 100?</Label>
        <EqSplit x={1270} y={300} center size={68} parts={[[T`14 \text{ cycles}`, m14], [T`\times\ 7 \text{ squares}`, m7], [T`= 98`, m98]]} color={VIO} />
        <Label x={1270} y={430} start={grey} size={60} color={MET} weight={900}>the first 98 squares leave 0</Label>
        <Strip x={1270} y={570} w={200} gap={60} cells={[{ n: 99, at: n99 }, { n: 100, at: n100 }]} />
        <Label x={1270} y={765} start={n99} size={52} color={AMB} weight={900}>still to count</Label>
      </Win>
      <Win from={L[3]} to={L[4]} cut>
        <Strip x={1080} y={160} w={140} cells={cells7()} rings={[[0, j1], [1, j2]]} />
        <Strip x={1080} y={500} w={140} cells={R7.map((v, i) => (i < 2 ? { n: 99 + i, v, vAt: i ? v4 : v1 } : {}))} />
        <Label x={280} y={260} start={-20} size={52} color={C.muted}>first cycle</Label>
        <Label x={280} y={600} start={cyc} size={52} color={VIO} weight={900}>new cycle</Label>
      </Win>
      <Win from={L[4]} cut>
        <Strip x={960} y={140} w={160} gap={60} cells={[{ n: 99, v: 1 }, { n: 100, v: 4 }]} />
        <EqSplit x={960} y={370} center size={110} parts={[['1', L[4]], [T`+\ 4`, wf(scene, 4, 'four')], [<Tex key="r" tex={f >= reveal ? '= 5' : '= \\ ?'} size={110} color={f >= reveal ? OK : INK} />, wf(scene, 4, 'is')]]} />
        {f >= reveal && <TileRows x={960} y={560} n={5} per={7} start={reveal} u={80} />}
        <ChoiceRow y={700} greenAt={wf(scene, 5, 'choice')} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: the formula ----------
const Frac: React.FC<{ x: number; y: number; parts: [string, number][]; bar: number; w: number; size?: number; color?: string }> = ({ x, y, parts, bar, w, size = 64, color = INK }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ height: size * 1.35 }}>{parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8), marginRight: 6 }}><Tex tex={t} size={size} color={color} /></span>)}</div>
      <div style={{ height: 5, background: color, borderRadius: 3, opacity: ease(f, bar, 8) }} />
      <div style={{ opacity: ease(f, bar, 8), marginTop: 2 }}><Tex tex="6" size={size} color={color} /></div>
    </div>
  );
};
const Lft: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string }> = ({ x, y, tex, start, size = 64, color = INK }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 8) }}><Tex tex={tex} size={size} color={color} /></div>;
};
const Formula: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const m = sq(scene, 1, 'n n two'), six = wf(scene, 1, 'by six'), test = wf(scene, 1, 'with three'), t3 = wf(scene, 1, 'three times'), t4 = wf(scene, 1, 'four times'), t7 = wf(scene, 1, 'seven'), o6 = wf(scene, 1, 'over six');
  const e14 = wf(scene, 2, 'fourteen'), s1 = wf(scene, 2, 'one plus'), s4 = wf(scene, 2, 'four'), s9 = wf(scene, 2, 'nine'), b14 = wf(scene, 2, 'fourteen', 0, 0, 1);
  const h1 = wf(scene, 3, 'one hundred'), h2 = wf(scene, 3, 'one hundred one'), h3 = wf(scene, 3, 'two hundred one'), h6 = wf(scene, 3, 'over six');
  const val = wf(scene, 4, 'three hundred fifty'), out = wf(scene, 4, 'take out');
  const a = wf(scene, 5, 'three hundred'), k = wf(scene, 5, 'thousand', 0, 10), a2 = wf(scene, 5, 'then'), b = wf(scene, 5, 'two thousand'), five = wf(scene, 5, 'five tiles');
  const swap = L[3] + 28, card = L[6] + 12;
  return (
    <>
      <Win to={card} cut>
        <Lft x={300} y={165} tex={T`1^2 + 2^2 + \cdots + n^2 \;=`} start={-20} size={72} color={VIO} />
        <Frac x={1110} y={130} w={640} size={68} color={VIO} bar={six} parts={[['n', m[0]], ['(n+1)', m[1]], ['(2n+1)', m[2]]]} />
      </Win>
      <Win to={L[1]} cut><Label x={960} y={480} start={0} size={64} color={C.muted}>a shortcut for adding squares</Label></Win>
      <Win from={L[1]} to={swap} cut>
        <Label x={960} y={480} start={-20} end={test} size={64} color={C.muted}>multiply, then divide</Label>
        <Lft x={300} y={405} tex={T`n = 3\text{:}`} start={test} />
        <Frac x={560} y={375} w={420} bar={o6} parts={[['3', t3], ['\\;\\times\\; 4', t4], ['\\;\\times\\; 7', t7]]} />
        <Lft x={1010} y={405} tex="= 14" start={e14} size={72} color={GRN} />
        <EqSplit x={300} y={655} size={68} parts={[[T`1^2 + 2^2 + 3^2 =`, s1], ['1', s1], [T`+\ 4`, s4], [T`+\ 9`, s9], [T`= 14`, b14], ['✓', b14]]} lastColor={GRN} />
      </Win>
      <Win from={swap} to={card} cut>
        <Lft x={300} y={405} tex={T`n = 100\text{:}`} start={-20} />
        <Frac x={620} y={375} w={580} bar={h6} parts={[['100', h1], ['\\;\\times\\; 101', h2], ['\\;\\times\\; 201', h3]]} />
        <Lft x={1230} y={405} tex={T`= 338{,}350`} start={val} size={72} color={VIO} />
        <Chip x={1480} y={520} center start={out} color={VIO} size={52}>take out 7s</Chip>
        <EqSplit x={180} y={620} size={64} parts={[[T`338{,}350`, L[5]], [T`-\ 336{,}000`, a], [T`= 2{,}350`, k]]} lastColor={VIO} />
        <EqSplit x={180} y={735} size={64} parts={[[<Tex key="l" tex={T`2{,}350`} size={64} color={VIO} />, a2], [T`-\ 2{,}345`, b], [T`= 5`, five]]} lastColor={OK} />
        <Lft x={1120} y={625} tex={T`336{,}000 = 7 \times 48{,}000`} start={a + 24} size={56} color={C.muted} />
        <Lft x={1120} y={740} tex={T`2{,}345 = 7 \times 335`} start={b + 24} size={56} color={C.muted} />
      </Win>
      <Win from={card} cut>
        <Card x={310} y={200} w={1300} h={500} start={-20} color={VIO} />
        <Label x={960} y={250} start={-20} size={76} weight={900} color={VIO}>When to use it?</Label>
        <Label x={960} y={410} start={wf(scene, 6, 'you know')} size={64}>✓ you know the formula</Label>
        <Label x={960} y={540} start={wf(scene, 6, 'division')} size={64}>✓ the division is friendly</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Cell1: React.FC<{ x: number; y: number; n: number; start: number; color?: string; note?: string; noteAt?: number; strike?: number }> = ({ x, y, n, start, color = AMB, note, noteAt = INF, strike = INF }) => {
  const f = useCurrentFrame();
  const s = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y, width: 220, textAlign: 'center', opacity: ease(f, start, 8) }}>
      <div style={{ position: 'relative', height: 150, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${s > 0 ? RED : color}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={sup(n)} size={76} color={s > 0.5 ? MET : INK} />
        {s > 0 && <svg viewBox="0 0 208 138" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}><line x1={20} y1={122} x2={20 + 168 * s} y2={122 - 106 * s} stroke={RED} strokeWidth={9} strokeLinecap="round" /></svg>}
      </div>
      {note && <div style={{ fontSize: 56, fontWeight: 900, color: s > 0 ? RED : color, marginTop: 14, whiteSpace: 'nowrap', opacity: ease(f, noteAt, 8) }}>{note}</div>}
    </div>
  );
};
const Head: React.FC<{ start: number; text: string }> = ({ start, text }) => <Label x={960} y={325} start={start} size={64} weight={900} color={RED}>{text}</Label>;
const Bars: React.FC<{ start: number; step: number; x: number; w: number }> = ({ start, step, x, w }) => {
  const f = useCurrentFrame();
  return <Stage>{range(14).map((k) => <rect key={k} x={x + k * (w + 10)} y={470} width={w} height={150} rx={12} fill={GONE} stroke={MET} strokeWidth={3} opacity={ease(f, start + k * step, 6)} />)}</Stage>;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = [wf(scene, 0, 'choice'), wf(scene, 1, 'choice'), wf(scene, 2, 'c'), wf(scene, 3, 'choice')];
  const s98 = wf(scene, 0, 'ninety-eight'), two = wf(scene, 0, 'two squares');
  const drops = wf(scene, 1, 'drops'), left = wf(scene, 1, 'left');
  const cubes = wf(scene, 2, 'cubes');
  const many = wf(scene, 3, 'one tile'), ext = wf(scene, 3, 'extra'), o1 = wf(scene, 3, 'one and'), o4 = wf(scene, 3, 'four'), all = wf(scene, 3, "that's all");
  const tx = (i: number) => [560, 780, 875, 970, 1065, 1330][i];
  return (
    <>
      <ChoiceRow y={150} reds={[[0, c[0], c[1]], [1, c[1], c[2]], [2, c[2], c[3]], [4, c[3], INF]]} />
      <Win to={c[0]} cut><QCard x={260} y={400} w={1400} sz={56} /></Win>
      <Win from={c[0]} to={c[1]} cut>
        <Card x={80} y={290} w={1760} h={530} start={-20} />
        <Head start={-20} text="Stops too early" />
        <Bars start={c[0] - 16} step={4} x={125} w={70} />
        <Label x={680} y={650} start={s98} size={56} color={C.muted}>14 cycles: 98 squares leave 0</Label>
        <Cell1 x={1405} y={470} n={99} start={two} />
        <Cell1 x={1655} y={470} n={100} start={two + 5} />
        <Label x={1530} y={650} start={two + 10} size={56} weight={900} color={RED}>still waiting!</Label>
      </Win>
      <Win from={c[1]} to={c[2]} cut>
        <Card x={80} y={290} w={1760} h={530} start={-20} />
        <Head start={-20} text="Drops the last square" />
        <Bars start={-20} step={0} x={150} w={50} />
        <Label x={565} y={650} start={-20} size={56} color={C.muted}>98 squares leave 0</Label>
        <Cell1 x={1280} y={470} n={99} start={-20} note="leaves 1" noteAt={left} />
        <Cell1 x={1620} y={470} n={100} start={-20} strike={drops} note="dropped" noteAt={drops + 8} />
      </Win>
      <Win from={c[2]} to={c[3]} cut>
        <Card x={80} y={290} w={1760} h={530} start={-20} />
        <Head start={-20} text="A different sum" />
        <EqSplit x={960} y={460} center size={76} parts={[[T`\text{our sum:}`, -20], [SUM, -20]]} />
        <EqSplit x={960} y={620} center size={76} color={RED} parts={[[T`\text{cubes:}`, cubes], [T`1^3 + 2^3 + \cdots + 100^3`, cubes], [T`\text{ leaves } 2`, cubes]]} />
      </Win>
      <Win from={c[3]} cut>
        <Card x={80} y={290} w={1760} h={530} start={-20} />
        <Head start={-20} text="Too many tiles" />
        <Stage>
          {range(6).map((i) => <Sq key={i} x={tx(i)} y={450} u={84} fill={i === 5 && f >= many ? '#fbd5d5' : AMB} />)}
          <rect x={1330} y={450} width={84} height={84} rx={14} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, many, 8)} />
          <path d="M 1322 442 L 1422 542 M 1422 442 L 1322 542" stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, all, 8)} />
        </Stage>
        <Label x={1372} y={560} start={many + 6} size={56} weight={900} color={RED}>from where?</Label>
        <TexC x={602} y={555} tex={sup(99)} start={ext} size={64} />
        <TexC x={965} y={555} tex={sup(100)} start={ext + 6} size={64} />
        <Label x={602} y={660} start={o1} size={56} weight={900} color={AMB}>leaves 1</Label>
        <Label x={965} y={660} start={o4} size={56} weight={900} color={AMB}>leaves 4</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x?: number; w?: number; t?: number[]; d?: number; r?: number }> = ({ x = 960, w = 1500, t = [-20, -20, -20, -20], d = -20, r = -20 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={x - w / 2} y={170} w={w} h={600} start={-20} color={VIO} />
      <EqSplit x={x} y={215} center size={84} parts={[[T`1^2`, t[0]], [T`+\ 2^2`, t[1]], [T`+\ 3^2`, t[2]], [T`+ \cdots + 33^2`, t[3]]]} />
      <Label x={x} y={365} start={d} size={64}>divided by 5</Label>
      <Label x={x} y={465} start={r} size={64} weight={900} color={RED}>What is the remainder?</Label>
      <Stage>
        <rect x={x - 235} y={605} width={470} height={106} rx={20} fill={C.violetSoft} stroke={VIO} strokeWidth={5} />
        {range(5).map((k) => <rect key={k} x={x - 220 + k * 90} y={618} width={80} height={80} rx={14} fill="#fff" stroke={MET} strokeWidth={3} strokeDasharray="10 8" />)}
        {range(5).map((k) => <Sq key={`t${k}`} x={x - 220 + k * 90} y={618} u={80} fill={VIO} o={d < 0 ? 1 : ease(f, d + k * 3, 6)} />)}
      </Stage>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const s = sq(scene, 0, 'one two three thirty'), d = wf(scene, 1, 'five');
  return (
    <>
      <VCard t={s} d={d} r={wf(scene, 1, "what's")} />
      <Label x={960} y={365} start={0} end={d} size={84} weight={900} color={VIO}>Your turn!</Label>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={670} w={1180} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const R5 = [1, 4, 4, 1, 0];
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const w = sq(scene, 0, 'one four four one zero', 'leave');
  const ten = wf(scene, 1, 'ten'), two = wf(scene, 1, 'two full'), nil = wf(scene, 1, 'nothing');
  const c6 = wf(scene, 2, 'six cycles'), t30 = wf(scene, 2, 'thirty'), three = wf(scene, 2, 'three squares');
  const v = sq(scene, 2, 'one four four', 'leave');
  const nine = wf(scene, 3, 'nine'), take = wf(scene, 3, 'five'), is = wf(scene, 3, 'is');
  const swap = L[2] + 12, reveal = L[4];
  return (
    <>
      <Confetti x={960} y={560} start={reveal} seed={11} />
      <Win to={swap} cut>
        <Chip x={260} y={222} center start={-20} color={VIO} size={64}>÷ 5</Chip>
        <Strip x={960} y={150} w={150} gap={24} cells={R5.map((r, i) => ({ n: i + 1, v: r, vAt: w[i] }))} />
        <Label x={960} y={480} start={wf(scene, 0, 'first five')} end={L[1]} size={60} color={C.muted}>one cycle: 5 squares</Label>
        <EqSplit x={960} y={380} center size={80} parts={[[T`1+4+4+1+0`, L[1]], [T`= 10`, ten], [T`= 2 \times 5`, two]]} />
        {f >= ten && <TileRows x={960} y={515} n={10} per={5} start={ten} box={two} />}
        <Chip x={960} y={735} center start={nil} color={MET} size={56}>a full cycle leaves 0</Chip>
      </Win>
      <Win from={swap} cut>
        <EqSplit x={960} y={140} center size={76} color={VIO} parts={[[T`6 \text{ cycles} \times 5 \text{ squares}`, c6], [T`= 30`, t30]]} />
        <Strip x={960} y={270} w={170} gap={50} cells={[31, 32, 33].map((n, i) => ({ n, v: R5[i], at: three + i * 4, vAt: v[i] }))} />
        <Win to={L[3]} cut><Stage>{range(30).map((k) => <Sq key={k} x={276 + k * 42 + Math.floor(k / 5) * 24} y={580} u={38} fill={GRN} o={ease(f, swap - 6 + Math.floor(k / 5) * 5, 6)} />)}</Stage></Win>
        <EqSplit x={960} y={510} center size={84} parts={[[T`1 + 4 + 4`, L[3]], [T`= 9`, nine]]} />
        <EqSplit x={960} y={640} center size={104} parts={[['9', take], [T`-\ 5`, take], [<Tex key="r" tex={f >= reveal ? '= 4' : '= \\ ?'} size={104} color={f >= reveal ? OK : INK} />, is]]} />
        {f >= reveal && <div style={{ position: 'absolute', left: 1330, top: 640, width: 140, height: 140, borderRadius: '50%', background: OK, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, reveal)})` }}>✓</div>}
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cyc = wf(scene, 0, 'one cycle'), add = wf(scene, 0, 'add it'), fit = wf(scene, 0, 'how many');
  const L1 = at(scene, 1), sqs = wf(scene, 1, 'squares');
  const k = f >= cyc && f < add ? Math.floor((f - cyc) / 8) % 7 : -1;
  const p = f >= sqs ? 1 + 0.07 * Math.sin(Math.PI * Math.min(2, (f - sqs) / 16)) ** 2 : 1;
  return (
    <>
      <Strip x={960} y={140} cells={cells7()} rings={k >= 0 ? [[k, 0]] : []} />
      <TexC x={960} y={430} tex={SUM} start={-20} end={add} size={80} color={VIO} />
      <Label x={960} y={570} start={-20} end={add} size={60} color={C.muted}>÷ 7, one cycle of leftovers</Label>
      <EqSplit x={960} y={365} center size={72} parts={[[T`1+4+2+2+4+1+0 = 14`, add], [T`\to\ \text{leaves } 0`, add + 12]]} />
      <EqSplit x={960} y={490} center size={72} color={VIO} parts={[[T`14 \text{ cycles} \times 7 \text{ squares} = 98`, fit]]} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${p})`, transformOrigin: '960px 710px' }}>
        <Cell1 x={800} y={620} n={99} start={L1} />
        <Cell1 x={1120} y={620} n={100} start={L1 + 4} />
      </div>
      <SignOff start={at(scene, 2)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cycle': Cycle,
  'sol1-why': Why,
  'sol1-add': AddUp,
  sol2: Formula,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

export const Thumb: React.FC = () => {
  const rnd = mulberry32(3);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Pack the', <span key="t" style={{ color: C.red }}>Squares!</span>]}>
      <svg viewBox="0 0 640 640" width={640} height={640}>
        {[1, 2, 3, 4].map((n, j) => range(n * n).map((k) => <Sq key={`${n}-${k}`} x={[10, 84, 210, 386][j] + (k % n) * 54} y={250 - n * 54 + Math.floor(k / n) * 54} u={50} fill={GRN} />))}
        {range(16).map((k) => <Sq key={k} x={150 + (k % 4) * 80 + rnd() * 30} y={270 + Math.floor(k / 4) * 44 + rnd() * 16} u={46} fill={GRN} rot={(rnd() - 0.5) * 80} />)}
        <path d="M 90 430 L 90 610 Q 90 625 105 625 L 535 625 Q 550 625 550 610 L 550 430 Z" fill={VIO} />
        <text x={320} y={572} textAnchor="middle" fontSize={120} fontWeight={900} fill="#fff">÷ 7 → ?</text>
      </svg>
    </ThumbFrame>
  );
};
