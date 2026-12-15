import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-three-rooks-off-diagonal';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const GREY = '#c4cad8';
const PX = 900; // right panel left edge

// ---------- timing ----------
const tf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const idx = l.text.toLowerCase().indexOf(phrase.toLowerCase());
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length))) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));

// ---------- html building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = GRN, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** A row of Tex terms, each fading in at its own frame (space is reserved so nothing jumps). */
const Terms: React.FC<{ x: number; y: number; size: number; terms: { tex: string; start: number; color?: string }[] }> = ({ x, y, size, terms }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', alignItems: 'center' }}>
      {terms.map((t, i) => (
        <div key={i} style={{ opacity: ease(f, t.start, 8), transform: `translateY(${(1 - ease(f, t.start, 10)) * 14}px)` }}>
          <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * (value.length > 2 ? 0.85 : 1), fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the board ----------
type RookT = { r: number; c: number; start: number; end?: number; ring?: string; ghost?: boolean; glow?: string; q?: boolean };
type Hi = { r: number; c: number; w?: number; h?: number; start: number; end?: number; fill?: string; stroke?: string; op?: number };
type Dot = { r: number; c: number; start: number; end?: number; color?: string };
type Xm = { r: number; c: number; start: number; end?: number };
type Strike = { kind: 'row' | 'col'; i: number; start: number; end?: number };
type LabHl = { kind: 'row' | 'col'; i: number; start: number; end?: number; color?: string };
type BoardP = {
  n?: number; cs?: number; ox?: number; oy?: number;
  diag?: number | ((f: number) => number); pulses?: number[];
  labels?: number; labelHl?: LabHl[];
  rooks?: RookT[]; hls?: Hi[]; dots?: Dot[]; xs?: Xm[]; strikes?: Strike[];
};

const ROOK_PATH = 'M26 82 L74 82 L74 72 L68 72 L65 46 L72 46 L72 24 L62 24 L62 31 L55 31 L55 24 L45 24 L45 31 L38 31 L38 24 L28 24 L28 46 L35 46 L32 72 L26 72 Z';
/** Every rook is this same glyph: dark rook on a light disc. */
const Rook: React.FC<{ cx: number; cy: number; size: number; scale?: number; ring?: string; ghost?: boolean; glow?: string; glowOp?: number; q?: boolean }> = ({ cx, cy, size, scale = 1, ring, ghost, glow, glowOp = 0.6, q }) => (
  <g transform={`translate(${cx} ${cy}) scale(${(scale * size) / 100}) translate(-50 -50)`}>
    <g opacity={ghost ? 0.4 : 1}>
    {glow && <circle cx={50} cy={50} r={52} fill="none" stroke={glow} strokeWidth={10} opacity={glowOp} />}
    <circle cx={50} cy={50} r={45} fill="#fff" stroke="#cfd5e0" strokeWidth={3} strokeDasharray={ghost ? '8 6' : undefined} />
    <path d={ROOK_PATH} fill="#333" />
    {ring && <circle cx={50} cy={50} r={49} fill="none" stroke={ring} strokeWidth={8} />}
    </g>
    {q && <text x={50} y={70} fontSize={84} fontWeight={900} textAnchor="middle" fill={RED} stroke="#fff" strokeWidth={5} paintOrder="stroke">?</text>}
  </g>
);

const Board: React.FC<BoardP> = ({ n = 5, cs = 120, ox = 160, oy = 150, diag = 0.25, pulses = [], labels, labelHl = [], rooks = [], hls = [], dots = [], xs = [], strikes = [] }) => {
  const f = useCurrentFrame();
  const rc = (r: number, c: number): [number, number] => [ox + cs * (c - 1), oy + cs * (r - 1)];
  const base = typeof diag === 'function' ? diag(f) : diag;
  let bump = 0;
  pulses.forEach((s) => { bump += 0.45 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 26))); });
  const dop = Math.min(0.8, base + bump);
  const idx = Array.from({ length: n }, (_, i) => i + 1);
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
      {idx.map((r) => idx.map((c) => {
        const [x, y] = rc(r, c);
        return <rect key={`${r}-${c}`} x={x} y={y} width={cs} height={cs} fill={(r + c) % 2 ? '#e9edf2' : '#f4f6f8'} stroke="#d3d9e3" strokeWidth={2} />;
      }))}
      {idx.map((r) => { const [x, y] = rc(r, r); return <rect key={`d${r}`} x={x} y={y} width={cs} height={cs} fill={RED} opacity={dop} />; })}
      {hls.map((h, i) => {
        const [x, y] = rc(h.r, h.c);
        const o = vis(f, h.start, h.end) * (h.op ?? 0.2);
        const so = vis(f, h.start, h.end);
        return <rect key={i} x={x} y={y} width={cs * (h.w ?? 1)} height={cs * (h.h ?? 1)} fill={h.fill ?? VIO} opacity={h.fill === 'none' ? 0 : o} stroke={h.stroke} strokeWidth={h.stroke ? 8 : 0} strokeOpacity={so} />;
      })}
      {hls.filter((h) => h.stroke && h.fill === 'none').map((h, i) => {
        const [x, y] = rc(h.r, h.c);
        return <rect key={`s${i}`} x={x + 4} y={y + 4} width={cs * (h.w ?? 1) - 8} height={cs * (h.h ?? 1) - 8} fill="none" stroke={h.stroke} strokeWidth={8} opacity={vis(f, h.start, h.end)} rx={8} />;
      })}
      {strikes.map((s, i) => {
        const o = vis(f, s.start, s.end);
        const x = s.kind === 'row' ? ox : ox + cs * (s.i - 1);
        const y = s.kind === 'row' ? oy + cs * (s.i - 1) : oy;
        const w = s.kind === 'row' ? cs * n : cs;
        const h = s.kind === 'row' ? cs : cs * n;
        const p = ease(f, s.start, 14);
        return (
          <g key={i} opacity={o}>
            <rect x={x} y={y} width={w} height={h} fill={GREY} opacity={0.62} />
            <line x1={s.kind === 'row' ? x : x + cs / 2} y1={s.kind === 'row' ? y + cs / 2 : y} x2={s.kind === 'row' ? x + w * p : x + cs / 2} y2={s.kind === 'row' ? y + cs / 2 : y + h * p} stroke="#6b7280" strokeWidth={7} strokeLinecap="round" />
          </g>
        );
      })}
      {dots.map((d, i) => {
        const [x, y] = rc(d.r, d.c);
        return <circle key={i} cx={x + cs / 2} cy={y + cs / 2} r={cs * 0.15 * pop(f, d.start)} fill={d.color ?? VIO} opacity={vis(f, d.start, d.end)} />;
      })}
      {xs.map((m, i) => {
        const [x, y] = rc(m.r, m.c);
        const a = ease(f, m.start, 8), b = ease(f, m.start + 6, 8);
        const k = cs * 0.5, cx = x + cs / 2, cy = y + cs / 2, h = k / 2;
        return (
          <g key={i} opacity={1 - ease(f, (m.end ?? INF) - 7, 7)} stroke={RED} strokeWidth={Math.max(6, cs / 11)} strokeLinecap="round">
            <line x1={cx - h} y1={cy - h} x2={cx - h + k * a} y2={cy - h + k * a} />
            <line x1={cx + h} y1={cy - h} x2={cx + h - k * b} y2={cy - h + k * b} />
          </g>
        );
      })}
      {rooks.map((k, i) => {
        if (f < k.start || f >= (k.end ?? INF)) return null;
        const [x, y] = rc(k.r, k.c);
        const sc = pop(f, k.start) * (1 - ease(f, (k.end ?? INF) - 7, 7));
        return <Rook key={i} cx={x + cs / 2} cy={y + cs / 2} size={cs * 0.84} scale={sc} ring={k.ring} ghost={k.ghost} glow={k.glow} glowOp={0.45 + 0.35 * Math.sin((f - k.start) / 6)} q={k.q} />;
      })}
      {labels !== undefined && idx.map((i) => {
        const hr = labelHl.find((l) => l.kind === 'row' && l.i === i && f >= l.start && f < (l.end ?? INF));
        const hc = labelHl.find((l) => l.kind === 'col' && l.i === i && f >= l.start && f < (l.end ?? INF));
        return (
          <g key={`l${i}`} opacity={ease(f, labels, 10)}>
            <text x={ox - 42} y={oy + cs * (i - 0.5) + 17} fontSize={hr ? 62 : 52} fontWeight={900} textAnchor="middle" fill={hr ? (hr.color ?? VIO) : C.muted}>{i}</text>
            <text x={ox + cs * (i - 0.5)} y={oy + n * cs + 58} fontSize={hc ? 62 : 52} fontWeight={900} textAnchor="middle" fill={hc ? (hc.color ?? VIO) : C.muted}>{i}</text>
          </g>
        );
      })}
    </svg>
  );
};

/** Rows: [r1, r2, ...] banded in a colour. */
const rowBand = (rows: number[], start: number, end: number | undefined, fill = VIO, n = 5): Hi[] => rows.map((r) => ({ r, c: 1, w: n, start, end, fill, op: 0.2 }));
const colBand = (cols: number[], start: number, end: number | undefined, fill = BLU, n = 5): Hi[] => cols.map((c) => ({ r: 1, c, h: n, start, end, fill, op: 0.2 }));

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; start: number; mark?: number; size?: number }> = ({ x, y, w, start, mark, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      <b>3 identical rooks</b> go on a 5×5 board. No two share a row or a column, and none is on the long diagonal.{' '}
      {mark !== undefined ? <Mark on={mark}>How many placements?</Mark> : 'How many placements?'}
    </div>
  );
};
const CHOICES = ['240', '280', '320', '330', '600'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; win?: { start: number } }> = ({ x, y, start, win }) => {
  const f = useCurrentFrame();
  const on = win && f >= win.start;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const p = ease(f, start(i), 10);
        const hit = on && i === 2;
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${hit ? 1 + 0.08 * Math.sin(Math.min(1, (f - win!.start) / 14) * Math.PI) : 1})`, background: hit ? OK : '#fff', color: hit ? '#fff' : C.ink, borderRadius: 18, padding: '12px 24px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: hit ? '#fff' : C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const TAGS = (r: number, c: number, cs: number, ox: number, oy: number) => [ox + cs * c - 22, oy + cs * (r - 1) - 18] as const;

// ---------- scenes ----------
const R135: RookT[] = [{ r: 1, c: 3 }, { r: 2, c: 5 }, { r: 4, c: 1 }].map((k) => ({ ...k, start: -30 }));

const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const forb = tf(scene, 0, 'forbidden'), dodge = tf(scene, 0, 'more ways'), touch = tf(scene, 0, 'or to touch'), guess = tf(scene, 0, 'Guess now');
  return (
    <>
      <Board diag={0.25} pulses={[forb]} rooks={R135} />
      <Label x={160} y={770} start={forb} size={44} color={RED}>forbidden diagonal</Label>
      <Chip x={PX} y={150} start={dodge} color={OK} size={52}>Dodge the diagonal?</Chip>
      <Chip x={PX} y={270} start={touch} color={RED} size={52}>Touch the diagonal?</Chip>
      <Label x={1560} y={190} start={guess} size={190} color={VIO} weight={900}>?</Label>
      <MiniBoard x={PX + 80} y={420} cs={72} start={touch + 6} rooks={[[1, 1], [2, 3], [3, 5]]} />
      <Label x={PX + 450} y={470} start={touch + 14} size={44} color={RED} w={380}>this one touches</Label>
    </>
  );
};

/** Small 5x5 inset with the red diagonal and rooks. */
const MiniBoard: React.FC<{ x: number; y: number; cs: number; start: number; rooks: [number, number][]; end?: number }> = ({ x, y, cs, start, rooks, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = vis(f, start, end);
  const idx = [1, 2, 3, 4, 5];
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {idx.map((r) => idx.map((c) => <rect key={`${r}${c}`} x={x + cs * (c - 1)} y={y + cs * (r - 1)} width={cs} height={cs} fill={(r + c) % 2 ? '#e9edf2' : '#f4f6f8'} stroke="#d3d9e3" strokeWidth={2} />))}
      {idx.map((r) => <rect key={`d${r}`} x={x + cs * (r - 1)} y={y + cs * (r - 1)} width={cs} height={cs} fill={RED} opacity={0.25} />)}
      {rooks.map(([r, c], i) => {
        const diagHit = r === c;
        return <Rook key={i} cx={x + cs * (c - 0.5)} cy={y + cs * (r - 0.5)} size={cs * 0.84} scale={pop(f, start + 6 + i * 6)} glow={diagHit ? RED : undefined} />;
      })}
    </svg>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cs = (i: number) => tf(scene, 4, ['two hundred forty', 'two hundred eighty', 'three hundred twenty', 'three hundred thirty', 'six hundred'][i]) - 10;
  return (
    <>
      <Board
        diag={0.25}
        pulses={[L(3, 0.25)]}
        rooks={R135}
        hls={[{ r: 1, c: 1, w: 5, start: L(2, 0.1), end: L(3), fill: VIO, op: 0.22 }, { r: 1, c: 3, h: 5, start: L(2, 0.1), end: L(3), fill: VIO, op: 0.22 }]}
      />
      <QCard x={PX} y={120} w={980} start={L(0, 0)} mark={L(3, 0.55)} />
      <Label x={PX} y={425} start={L(2, 0.2)} end={L(3)} size={40} color={VIO} w={900}>its own row and column: no other rook there</Label>
      <ChoiceRow x={PX - 10} y={470} start={cs} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board
        diag={0.25}
        rooks={R135}
        xs={[1, 2, 3, 4, 5].map((r) => ({ r, c: r, start: L(0, 0.15) + r * 8 }))}
        hls={R135.map((k) => ({ r: k.r, c: k.c, start: L(1, 0.35), fill: VIO, stroke: VIO, op: 0.25 }))}
      />
      <QCard x={PX} y={120} w={980} start={-20} />
      <ChoiceRow x={PX - 10} y={470} start={() => -20} />
      <Label x={PX} y={640} start={L(0, 0.2)} size={46} color={RED}>5 diagonal squares: off limits</Label>
      <Label x={PX} y={720} start={L(1, 0.3)} size={46} color={VIO}>identical rooks: only the 3 squares matter</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Board diag={0.25} rooks={R135} xs={[1, 2, 3, 4, 5].map((r) => ({ r, c: r, start: -30 }))} />
    <QCard x={PX} y={110} w={980} start={-20} size={40} />
    <Countdown scene={scene} seconds={5} x={1390} y={590} tick={TICK} />
  </>
);

const SolTotal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const diag = (f: number) => 0.25 - 0.23 * ease(f, 4, 20) * (1 - ease(f, L(5), 20));
  const top = tf(scene, 3, 'The top row'), nxt = tf(scene, 3, 'the next from two'), last = tf(scene, 3, 'the last gets one');
  return (
    <>
      <Board
        diag={diag}
        labels={4}
        labelHl={[...[1, 3, 4].map((i) => ({ kind: 'row' as const, i, start: L(1, 0.1) })), ...[2, 3, 5].map((i) => ({ kind: 'col' as const, i, start: L(2, 0.1), color: BLU }))]}
        hls={[
          ...rowBand([1, 3, 4], L(1, 0.1), L(2), VIO),
          ...colBand([2, 3, 5], L(2, 0.1), L(3), BLU),
          ...[1, 3, 4].flatMap((r) => [2, 3, 5].map((c) => ({ r, c, start: L(3, 0), fill: VIO, op: 0.2 }))),
        ]}
        dots={[
          { r: 1, c: 2, start: top, end: nxt }, { r: 1, c: 3, start: top + 6, end: nxt }, { r: 1, c: 5, start: top + 12, end: nxt },
          { r: 3, c: 3, start: nxt, end: last }, { r: 3, c: 5, start: nxt + 6, end: last },
          { r: 4, c: 3, start: last, end: last + 40 },
        ]}
        rooks={[{ r: 1, c: 2, start: nxt - 4 }, { r: 3, c: 5, start: last - 4 }, { r: 4, c: 3, start: last + 36 }]}
      />
      <Chip x={PX} y={125} start={L(0, 0.5)} end={L(5)} color={C.muted} soft size={42}>no diagonal rule (for now)</Chip>
      <TexAt x={PX} y={212} start={tf(scene, 1, 'ten ways')} tex={T`\text{rows: } \dbinom{5}{3} = 10`} size={50} color={VIO} />
      <TexAt x={PX} y={375} start={tf(scene, 2, 'Ten ways')} tex={T`\text{columns: } \dbinom{5}{3} = 10`} size={50} color={BLU} />
      <TexAt x={PX} y={548} start={L(4, 0.0)} tex={T`\text{pairings: } 3 \times 2 \times 1 = 6`} size={56} />
      <TexAt x={PX} y={625} start={tf(scene, 4, 'Ten times')} tex={T`10 \times 10 \times 6 = 600`} size={80} color={C.ink} />
      <Label x={PX} y={750} start={L(5, 0.15)} size={40} color={RED} w={1000}>remove the placements that use a diagonal square</Label>
    </>
  );
};

const SolOne: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const left4: Hi[] = [1, 3, 4, 5].flatMap((r) => [1, 3, 4, 5].map((c) => ({ r, c, start: L(1, 0.55), fill: VIO, op: 0.2 })));
  const five = tf(scene, 0, 'five to choose');
  return (
    <>
      <Board
        diag={0.25}
        hls={[
          ...[1, 2, 3, 4, 5].map((r, i) => ({ r, c: r, start: five - 4 + i * 11, end: five + 6 + i * 11, fill: AMB, stroke: AMB, op: 0.45 })),
          ...left4,
        ]}
        strikes={[{ kind: 'row', i: 2, start: L(1, 0.12) }, { kind: 'col', i: 2, start: L(1, 0.2) }]}
        rooks={[
          { r: 2, c: 2, start: L(0, 0.1), glow: RED },
          { r: 1, c: 4, start: tf(scene, 2, 'Then two pairings') },
          { r: 5, c: 3, start: tf(scene, 2, 'Then two pairings') + 10 },
        ]}
      />
      <Chip x={PX} y={125} start={five} color={RED} size={44}>5 diagonal squares</Chip>
      <Label x={PX} y={215} start={L(1, 0.6)} end={L(2)} size={44} color={VIO}>a 4×4 board is left</Label>
      <TexAt x={PX} y={205} start={L(2, 0.0)} tex={T`\dbinom{4}{2} = 6 \text{ rows}`} size={50} />
      <TexAt x={PX + 450} y={205} start={tf(scene, 2, 'Two of four columns')} tex={T`\dbinom{4}{2} = 6 \text{ columns}`} size={50} />
      <TexAt x={PX} y={405} start={tf(scene, 2, 'Then two pairings')} tex={T`2 \text{ pairings}`} size={54} />
      <TexAt x={PX} y={490} start={L(3, 0.0)} tex={T`6 \times 6 \times 2 = 72`} size={64} />
      <TexAt x={PX} y={585} start={tf(scene, 3, 'Five squares')} tex={T`5 \times 72 = 360`} size={64} />
      <TexAt x={PX} y={690} start={L(4, 0.0)} tex={T`600 - 360 = 240`} size={72} />
      <StampAt x={PX + 650} y={698} start={tf(scene, 4, 'Done?')} start2={tf(scene, 4, 'Not yet')} />
    </>
  );
};
const StampAt: React.FC<{ x: number; y: number; start: number; start2: number }> = ({ x, y, start, start2 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const second = f >= start2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(-6deg) scale(${pop(f, second ? start2 : start)})`, border: `7px solid ${AMB}`, color: AMB, borderRadius: 18, padding: '4px 26px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', background: '#fff' }}>
      {second ? 'Not yet!' : 'Done?'}
    </div>
  );
};

const SolOverlap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const A_END = L(3), B_END = L(5);
  const ten = tf(scene, 3, 'ten ways'), nine = tf(scene, 3, 'nine squares');
  const [t1x, t1y] = TAGS(1, 1, 120, 160, 150);
  const [t3x, t3y] = TAGS(3, 3, 120, 160, 150);
  const per = [L(5, 0.35), L(5, 0.55), L(5, 0.75)];
  return (
    <>
      <Board
        diag={0.25}
        rooks={[
          { r: 1, c: 1, start: L(0, 0.15), end: A_END, glow: RED }, { r: 3, c: 3, start: L(0, 0.3), end: A_END, glow: RED }, { r: 4, c: 2, start: L(0, 0.45), end: A_END },
          { r: 1, c: 1, start: A_END + 8, end: B_END, glow: RED }, { r: 3, c: 3, start: A_END + 16, end: B_END, glow: RED },
          { r: 2, c: 2, start: B_END + 4, glow: RED }, { r: 3, c: 3, start: B_END + 12, glow: RED }, { r: 5, c: 5, start: B_END + 20, glow: RED },
        ]}
        strikes={[{ kind: 'row', i: 1, start: A_END + 20, end: B_END }, { kind: 'row', i: 3, start: A_END + 26, end: B_END }, { kind: 'col', i: 1, start: A_END + 32, end: B_END }, { kind: 'col', i: 3, start: A_END + 38, end: B_END }]}
        hls={[2, 4, 5].flatMap((r) => [2, 4, 5].map((c) => ({ r, c, start: A_END + 50, end: B_END, fill: VIO, op: 0.2 })))}
        dots={[2, 4, 5].flatMap((r, i) => [2, 4, 5].map((c, j) => ({ r, c, start: nine + (i * 3 + j) * 3, end: B_END })))}
      />
      <Chip x={t1x} y={t1y} start={L(1, 0.15)} end={A_END} color={RED} size={40}>−1</Chip>
      <Chip x={t3x} y={t3y} start={L(1, 0.3)} end={A_END} color={RED} size={40}>−1</Chip>
      <Label x={PX} y={140} start={L(0, 0.4)} end={A_END} size={46} color={RED} w={900}>2 rooks on the diagonal: subtracted twice</Label>
      <Chip x={PX} y={250} start={tf(scene, 1, "That's twice")} end={A_END} color={AMB} size={46}>but only 1 placement!</Chip>
      <Label x={PX} y={360} start={L(2, 0.1)} end={A_END} size={46} color={GRN} w={950}>+ add back: placements that use 2 given diagonal squares</Label>

      <TexAt x={PX} y={140} start={ten} end={B_END} tex={T`\dbinom{5}{2} = 10 \text{ pairs of squares}`} size={50} />
      <Label x={PX} y={335} start={nine} end={B_END} size={46} color={VIO} w={900}>the 3×3 left over: 9 squares for the third rook</Label>
      <TexAt x={PX} y={470} start={L(4, 0.0)} end={B_END} tex={T`10 \times 9 = 90`} size={84} />
      <Chip x={PX + 520} y={470} start={tf(scene, 4, 'Add them back')} end={B_END} color={OK} size={56}>+ 90</Chip>

      {[0, 1, 2].map((i) => <Chip key={`m${i}`} x={PX + i * 150} y={150} start={per[i]} color={RED} size={56}>−1</Chip>)}
      <Label x={PX} y={240} start={L(5, 0.3)} size={40} color={C.muted}>once per rook</Label>
      {[0, 1, 2].map((i) => <Chip key={`p${i}`} x={PX + i * 150} y={310} start={L(6, 0.2 + i * 0.2)} color={OK} size={56}>+1</Chip>)}
      <Label x={PX} y={400} start={L(6, 0.2)} size={40} color={C.muted}>once per pair</Label>
      <Label x={PX} y={470} start={tf(scene, 6, "So it's still in")} size={60} color={OK}>net 0: still in!</Label>
      <TexAt x={PX} y={590} start={tf(scene, 7, 'There are ten')} tex={T`\dbinom{5}{3} = 10`} size={64} />
      <Chip x={PX + 400} y={598} start={tf(scene, 7, 'Subtract them')} color={RED} size={56}>− 10</Chip>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end1 = lineEnd(scene, 1) + 8;
  return (
    <>
      <Board diag={0.25} />
      <Terms x={880} y={150} size={64} terms={[
        { tex: '600', start: L(0, 0.02) },
        { tex: '-\\,360', start: tf(scene, 0, 'minus three hundred') },
        { tex: '+\\,90', start: tf(scene, 0, 'plus ninety') },
        { tex: '-\\,10', start: tf(scene, 0, 'minus ten') },
        { tex: '=\\,320', start: tf(scene, 1, 'three hundred'), color: OK },
      ]} />
      <ChoiceRow x={PX - 10} y={290} start={() => -20} win={{ start: end1 }} />
      <Label x={PX} y={400} start={L(2, 0.05)} size={44} color={C.muted}>bad placements, by diagonal rooks:</Label>
      <TexAt x={PX} y={470} start={L(2, 0.25)} tex={T`1 \text{ rook: } -1`} size={52} />
      <TexAt x={PX} y={560} start={L(2, 0.45)} tex={T`2 \text{ rooks: } -2 + 1 = -1`} size={52} />
      <TexAt x={PX} y={650} start={L(2, 0.65)} tex={T`3 \text{ rooks: } -3 + 3 - 1 = -1`} size={52} />
      <Chime start={end1} />
    </>
  );
};

const SolSetup: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const then3 = tf(scene, 2, 'Then pick three columns');
  const only = tf(scene, 3, 'Only four');
  const chips = [1, 2, 3, 4, 5];
  return (
    <>
      <Board
        diag={0.25}
        labels={4}
        labelHl={[{ kind: 'row', i: 2, start: L(1, 0.5), end: L(2) }, { kind: 'col', i: 2, start: L(1, 0.5), end: L(2) }]}
        hls={[
          { r: 2, c: 2, start: L(1, 0.5), end: L(2), fill: AMB, stroke: AMB, op: 0.5 },
          ...rowBand([1, 2, 3], L(2, 0.35), undefined, VIO),
        ]}
      />
      <Label x={PX} y={150} start={L(1, 0.5)} end={L(2)} size={48} color={AMB} w={900}>(2, 2): row 2, column 2</Label>
      <Label x={PX} y={230} start={L(1, 0.6)} end={L(2)} size={44} color={C.muted} w={900}>same number = diagonal</Label>
      <Chip x={PX} y={150} start={L(2, 0.4)} color={VIO} size={48}>rows 1, 2, 3</Chip>
      <Chip x={PX + 400} y={150} start={then3} color={BLU} size={48}>pick 3 columns</Chip>
      {chips.map((n, i) => (
        <Chip key={n} x={PX + i * 130} y={330} start={L(3, 0.1 + i * 0.06)} color={n <= 3 ? VIO : GREY} size={64}>{n}</Chip>
      ))}
      <Label x={PX} y={440} start={only} size={48} color={VIO} w={950}>only 4 and 5 are not in the rows: share ≥ 1 number</Label>
    </>
  );
};

// ---------- sol2 cases: one case at a time, big 3x3 grids ----------
const Mini: React.FC<{ x: number; y: number; start: number; end?: number; cols: number[]; pair?: number[]; ringRow?: number }> = ({ x, y, start, end = INF, cols, pair, ringRow }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cs = 88;
  return (
    <svg width={cs * 3 + 60} height={cs * 3 + 62} viewBox={`-50 -56 ${cs * 3 + 60} ${cs * 3 + 62}`} style={{ position: 'absolute', left: x - 50, top: y - 56, opacity: vis(f, start, end) }}>
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={c * cs} y={r * cs} width={cs} height={cs} fill={(r + c) % 2 ? '#e9edf2' : '#f4f6f8'} stroke="#d3d9e3" strokeWidth={2} />))}
      {cols.map((cn, j) => <text key={`c${j}`} x={j * cs + cs / 2} y={-12} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.muted}>{cn}</text>)}
      {[1, 2, 3].map((rn, i) => <text key={`r${i}`} x={-24} y={i * cs + cs / 2 + 17} fontSize={48} fontWeight={900} textAnchor="middle" fill={VIO}>{rn}</text>)}
      {[0, 1, 2].map((r) => cols.map((cn, j) => (cn === r + 1 ? (
        <g key={`x${r}${j}`} stroke={RED} strokeWidth={9} strokeLinecap="round">
          <line x1={j * cs + 18} y1={r * cs + 18} x2={j * cs + cs - 18} y2={r * cs + cs - 18} />
          <line x1={j * cs + cs - 18} y1={r * cs + 18} x2={j * cs + 18} y2={r * cs + cs - 18} />
        </g>
      ) : null)))}
      {pair && pair.map((cn, r) => {
        const j = cols.indexOf(cn);
        return <Rook key={r} cx={j * cs + cs / 2} cy={r * cs + cs / 2} size={cs * 0.88} scale={pop(f, start + r * 5)} ring={ringRow === r ? RED : undefined} />;
      })}
    </svg>
  );
};

const SolCases: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 880, MS = 330; // panel left, Mini step
  const Y1 = 110, Y2 = 200, Y3 = 290; // each case block starts here; case 1's summary line sits at Y1, case 2's at Y2
  const sets: Hi[] = [
    ...rowBand([1, 2, 3], 4, undefined, VIO),
    ...colBand([1, 2, 3], L(0, 0.3), L(2), BLU),
    ...colBand([1, 2, 4], L(2, 0.2), L(4), BLU),
    ...colBand([1, 4, 5], L(4, 0.2), undefined, BLU),
  ];
  const chip = (txt: string, x: number, y: number, st: number, end?: number) => <Chip key={`${txt}${y}`} x={x} y={y} start={st} end={end} color={BLU} soft size={48}>{txt}</Chip>;
  const six = ['1 2 4', '1 3 4', '2 3 4', '1 2 5', '1 3 5', '2 3 5'];
  const three = ['1 4 5', '2 4 5', '3 4 5'];
  const E1 = L(2), E2 = L(4);
  return (
    <>
      <Board diag={0.25} labels={-20} hls={sets} />
      {/* case 1 */}
      <Label x={X} y={Y1} start={L(0, 0.1)} end={E1} size={54} color={BLU} weight={900}>Case 1</Label>
      <TexAt x={X + 210} y={Y1 + 2} start={L(0, 0.15)} end={E1} tex={T`\text{cols } \{1,2,3\}`} size={52} />
      <Mini x={X + 50} y={Y1 + 130} start={L(0, 0.35)} end={E1} cols={[1, 2, 3]} />
      <Mini x={X + 50 + MS} y={Y1 + 130} start={tf(scene, 1, 'Row one')} end={E1} cols={[1, 2, 3]} pair={[2, 3, 1]} />
      <Mini x={X + 50 + 2 * MS} y={Y1 + 130} start={tf(scene, 1, 'and the rest')} end={E1} cols={[1, 2, 3]} pair={[3, 1, 2]} />
      <Chip x={X + 650} y={Y1 - 4} start={tf(scene, 1, "That's two ways")} end={E1} color={OK} size={48}>2 ways</Chip>
      <TexAt x={X} y={Y1} start={E1} tex={T`\text{Case 1: cols } \{1,2,3\} \to 2 \text{ ways}`} size={52} color={BLU} />

      {/* case 2 */}
      <Label x={X} y={Y2} start={L(2, 0.0)} end={E2} size={54} color={AMB} weight={900}>Case 2</Label>
      <TexAt x={X + 210} y={Y2 + 2} start={L(2, 0.05)} end={E2} tex={T`\text{cols } \{1,2,4\}`} size={52} />
      <Mini x={X + 50} y={Y2 + 130} start={L(2, 0.2)} end={L(3, 0.1)} cols={[1, 2, 4]} pair={[2, 1, 4]} />
      <Mini x={X + 50 + MS} y={Y2 + 130} start={tf(scene, 2, "Let's list them")} end={L(3, 0.1)} cols={[1, 2, 4]} pair={[2, 4, 1]} />
      <Mini x={X + 50 + 2 * MS} y={Y2 + 130} start={tf(scene, 2, "Let's list them") + 14} end={L(3, 0.1)} cols={[1, 2, 4]} pair={[4, 1, 2]} />
      <Chip x={X + 650} y={Y2 - 4} start={tf(scene, 2, 'three ways')} end={L(3, 0.1)} color={OK} size={48}>3 ways</Chip>
      <Label x={X} y={Y2 + 70} start={tf(scene, 3, 'six such')} end={E2} size={48} color={C.muted}>the 6 column sets:</Label>
      {six.map((t, i) => chip(t, X + (i % 3) * 250, Y2 + 150 + Math.floor(i / 3) * 90, tf(scene, 3, 'six such') + i * 5, E2))}
      <TexAt x={X} y={Y2 + 330} start={tf(scene, 3, 'Six times three')} end={E2} tex={T`6 \times 3 = 18`} size={64} color={AMB} />
      <TexAt x={X} y={Y2} start={E2} tex={T`\text{Case 2: } 6 \times 3 = 18`} size={52} color={AMB} />

      {/* case 3 */}
      <Label x={X} y={Y3} start={L(4, 0.0)} size={54} color={RED} weight={900}>Case 3</Label>
      <TexAt x={X + 210} y={Y3 + 2} start={L(4, 0.05)} tex={T`\text{cols } \{1,4,5\}`} size={52} />
      <Mini x={X + 50} y={Y3 + 130} start={L(4, 0.3)} end={L(6, 0.1)} cols={[1, 4, 5]} />
      <Mini x={X + 50 + MS} y={Y3 + 130} start={tf(scene, 5, 'minus the two')} end={L(6, 0.1)} cols={[1, 4, 5]} pair={[1, 4, 5]} ringRow={0} />
      <TexAt x={X + 640} y={Y3 + 200} start={tf(scene, 5, "That's four ways")} end={L(6, 0.1)} tex={T`6 - 2 = 4`} size={60} color={RED} />
      <Label x={X} y={Y3 + 70} start={tf(scene, 6, 'three such')} size={48} color={C.muted}>the 3 column sets:</Label>
      {three.map((t, i) => chip(t, X + i * 250, Y3 + 150, tf(scene, 6, 'three such') + i * 5))}
      <TexAt x={X} y={Y3 + 260} start={tf(scene, 6, 'Three times four')} tex={T`3 \times 4 = 12`} size={64} color={RED} />
    </>
  );
};

const SolAnswer2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end2 = lineEnd(scene, 2);
  return (
    <>
      <Board diag={0.25} labels={-20} hls={[...rowBand([1, 2, 3], -20, L(1, 0.3), VIO)]} labelHl={[]} />
      <TexAt x={PX} y={140} start={L(0, 0.05)} tex={T`2 + 18 + 12 = 32`} size={84} />
      <Label x={PX} y={250} start={L(0, 0.6)} size={44} color={VIO}>for rows 1, 2, 3</Label>
      <TexAt x={PX} y={305} start={tf(scene, 1, 'ten row choices')} tex={T`\dbinom{5}{3} = 10 \text{ row choices}`} size={50} />
      <TexAt x={PX} y={480} start={tf(scene, 2, 'Ten times')} tex={T`10 \times 32 = 320`} size={84} color={OK} />
      <Chip x={PX} y={590} start={tf(scene, 2, 'Same answer')} color={OK} size={50}>Same answer!</Chip>
      <Chip x={PX} y={680} start={L(3, 0.05)} color={VIO} soft size={42}>Inclusion-exclusion: big formula</Chip>
      <Chip x={PX} y={760} start={L(3, 0.45)} color={GRN} soft size={42}>Rows then columns: small cases</Chip>
      <Chime start={end2 - 20} />
    </>
  );
};

const TCARD = (key: string, y: number, start: number, head: string, tex: string, note: string, nx: number) => (
  <div key={key}>
    <Box x={70} y={y} w={1780} h={118} start={start} color={RED}>{''}</Box>
    <Chip x={110} y={y + 20} start={start + 3} color={RED} size={48}>{head}</Chip>
    <TexAt x={330} y={y + 20} start={start + 8} tex={tex} size={56} />
    <Label x={nx} y={y + 32} start={start + 14} size={40} color={C.muted}>{note}</Label>
  </div>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {TCARD('e', 120, L(0), 'E  600', T`600`, 'ignores the diagonal rule', 640)}
      {TCARD('a', 262, L(1), 'A  240', T`600 - 360 = 240`, 'double-diagonal placements removed twice', 960)}
      {TCARD('d', 404, L(2), 'D  330', T`600 - 360 + 90 = 330`, 'all-diagonal ones never removed', 1060)}
      {TCARD('b', 546, L(3), 'B  280', T`360 - 90 + 10 = 280`, '= placements that TOUCH', 1010)}
      <Chip x={170} y={720} start={L(4, 0.3)} color={OK} size={60}>✓ Dodge: 320</Chip>
      <Chip x={680} y={720} start={L(4, 0.5)} color={RED} size={60}>Touch: 280</Chip>
      <TexAt x={1180} y={715} start={L(4, 0.7)} tex={T`320 + 280 = 600`} size={64} />
    </>
  );
};

// ---------- variant ----------
const VB = { n: 4, cs: 140, ox: 180, oy: 170 };
const VCARD: React.FC<{ y: number; start: number; mark?: number; size?: number; w?: number }> = ({ y, start, mark, size = 48, w = 900 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      <b>3 rooks</b> · 4×4 board · off the diagonal.{' '}
      {mark !== undefined ? <Mark on={mark}>How many?</Mark> : 'How many?'}
    </div>
  );
};
const VROOKS: RookT[] = [{ r: 1, c: 2 }, { r: 2, c: 4 }, { r: 4, c: 3 }].map((k) => ({ ...k, start: -30 }));
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board {...VB} diag={0.25} rooks={VROOKS} pulses={[tf(scene, 0, 'off the long')]} />
    <VCARD y={250} start={tf(scene, 0, 'Three rooks') - 4} mark={tf(scene, 0, 'How many')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board {...VB} diag={0.25} rooks={VROOKS} />
    <VCARD y={130} start={-20} size={44} />
    <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
  </>
);
const VariantSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const sub = tf(scene, 2, 'Subtract'), two = tf(scene, 2, 'Two diagonal rooks'), pairs = tf(scene, 2, 'six pairs'), spots = tf(scene, 2, 'times four spots'), back = tf(scene, 2, 'Add back');
  const three = tf(scene, 3, 'Three diagonal'), so = tf(scene, 3, 'So ninety-six');
  const left3: Hi[] = [2, 3, 4].flatMap((r) => [2, 3, 4].map((c) => ({ r, c, start: L(1, 0.3), end: two, fill: VIO, op: 0.2 })));
  const left2: Hi[] = [3, 4].flatMap((r) => [3, 4].map((c) => ({ r, c, start: pairs, end: three, fill: VIO, op: 0.2 })));
  return (
    <>
      <Board
        {...VB}
        diag={0.25}
        hls={[...left3, ...left2]}
        strikes={[
          { kind: 'row', i: 1, start: L(1, 0.15), end: three }, { kind: 'col', i: 1, start: L(1, 0.22), end: three },
          { kind: 'row', i: 2, start: two + 6, end: three }, { kind: 'col', i: 2, start: two + 12, end: three },
        ]}
        dots={[3, 4].flatMap((r, i) => [3, 4].map((c, j) => ({ r, c, start: spots + (i * 2 + j) * 5, end: three })))}
        rooks={[
          { r: 1, c: 1, start: L(1, 0.05), glow: RED }, { r: 2, c: 2, start: two + 2, glow: RED, end: three },
          { r: 2, c: 2, start: three + 6, glow: RED }, { r: 3, c: 3, start: three + 14, glow: RED },
        ]}
      />
      <TexAt x={PX} y={110} start={tf(scene, 0, 'four row choices')} tex={T`4 \times 4 \times 6 = 96`} size={56} />
      <TexAt x={PX} y={190} start={tf(scene, 1, 'each leaving')} tex={T`3 \times 3 \times 2 = 18`} size={54} />
      <TexAt x={PX} y={265} start={tf(scene, 1, 'eighteen ways')} tex={T`4 \times 18 = 72`} size={54} />
      <Chip x={PX + 480} y={270} start={sub} color={RED} size={50}>− 72</Chip>
      <TexAt x={PX} y={335} start={pairs} tex={T`\dbinom{4}{2} = 6 \text{ pairs}`} size={50} />
      <TexAt x={PX + 440} y={370} start={spots} tex={T`6 \times 4 = 24`} size={54} />
      <Chip x={PX + 760} y={374} start={back} color={OK} size={50}>+ 24</Chip>
      <TexAt x={PX} y={505} start={three} tex={T`\dbinom{4}{3} = 4 \text{ ways}`} size={50} />
      <Chip x={PX + 460} y={545} start={three + 20} color={RED} size={50}>− 4</Chip>
      <TexAt x={PX} y={700} start={so} tex={T`96 - 72 + 24 - 4 = 44`} size={72} color={OK} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board diag={0.25} />
      <Box x={PX} y={230} w={980} start={4} color={VIO}>
        <div>Count all</div>
        <div style={{ color: RED }}>→ subtract the bad</div>
        <div style={{ color: OK }}>→ fix the overlaps</div>
      </Box>
      <SignOff start={at(scene, 1, 0.1)} text="You've got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': SolTotal,
  'sol1-one': SolOne,
  'sol1-overlap': SolOverlap,
  'sol1-answer': SolAnswer,
  'sol2-setup': SolSetup,
  'sol2-cases': SolCases,
  'sol2-answer': SolAnswer2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): big 5x5 board, red diagonal, rooks (1,3) and (4,1); the third rook is a choice in row 2:
// solid with a green ring at (2,5) ("dodge") or a ghost with a red "?" on diagonal square (2,2) ("touch"). No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="d" style={{ color: OK }}>Dodge</span>, 'or', <span key="t" style={{ color: RED }}>Touch?</span>]}>
    <div style={{ position: 'relative', width: 600, height: 620 }}>
      <svg width={600} height={620} viewBox="-20 -30 600 620" style={{ position: 'absolute', left: 0, top: 0 }}>
        <g transform="translate(-160 -150)">
          <Sequence from={-300} layout="none">
            <ThumbBoard />
          </Sequence>
        </g>
      </svg>
    </div>
  </ThumbFrame>
);
const ThumbBoard: React.FC = () => {
  const cs = 112, ox = 160, oy = 150;
  const idx = [1, 2, 3, 4, 5];
  const rc = (r: number, c: number): [number, number] => [ox + cs * (c - 1) + cs / 2, oy + cs * (r - 1) + cs / 2];
  return (
    <>
      {idx.map((r) => idx.map((c) => <rect key={`${r}${c}`} x={ox + cs * (c - 1)} y={oy + cs * (r - 1)} width={cs} height={cs} fill={(r + c) % 2 ? '#e9edf2' : '#f4f6f8'} stroke="#d3d9e3" strokeWidth={2} />))}
      {idx.map((r) => <rect key={`d${r}`} x={ox + cs * (r - 1)} y={oy + cs * (r - 1)} width={cs} height={cs} fill={RED} opacity={0.32} />)}
      <rect x={ox} y={oy} width={cs * 5} height={cs * 5} fill="none" stroke="#9aa3b5" strokeWidth={5} />
      <Rook cx={rc(1, 3)[0]} cy={rc(1, 3)[1]} size={cs * 0.86} />
      <Rook cx={rc(4, 1)[0]} cy={rc(4, 1)[1]} size={cs * 0.86} />
      <Rook cx={rc(2, 5)[0]} cy={rc(2, 5)[1]} size={cs * 0.86} ring={OK} />
      {(() => {
        // one rook, two choices: curved arrow from the green-ringed rook to the ghost square
        const [sx, sy0] = rc(2, 5), [ex, ey0] = rc(2, 2);
        const sy = sy0 + cs * 0.46, ey = ey0 + cs * 0.5, qx = (sx + ex) / 2, qy = ey0 + cs * 1.75;
        const dx = ex - qx, dy = ey - qy, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
        const hx = ex - ux * 34, hy = ey - uy * 34, px = -uy * 20, py = ux * 20;
        return (
          <g stroke="#2b3150" fill="#2b3150">
            <path d={`M ${sx} ${sy} Q ${qx} ${qy} ${hx} ${hy}`} fill="none" strokeWidth={10} strokeLinecap="round" strokeDasharray="1 18" />
            <polygon points={`${ex},${ey} ${hx + px},${hy + py} ${hx - px},${hy - py}`} stroke="none" />
          </g>
        );
      })()}
      <Rook cx={rc(2, 2)[0]} cy={rc(2, 2)[1]} size={cs * 0.86} ghost q />
    </>
  );
};

export type { Scene };
