import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-rooks-dodge-the-x';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const VIO = C.violet;
const GREY = '#c4cad8';
const PC = ['#ef4343', '#3b82f6', '#0cc281', '#f59e0b']; // pair colours: {1,8} red, {2,7} blue, {3,6} green, {4,5} orange
const PNAME = ['red', 'blue', 'green', 'orange'];
const ORD8 = [1, 8, 2, 7, 3, 6, 4, 5];
const ORD6 = [1, 6, 2, 5, 3, 4];
const EX: Record<number, number> = { 1: 3, 2: 5, 3: 1, 4: 7, 5: 2, 6: 8, 7: 4, 8: 6 };
const pairOf = (r: number, n = 8) => Math.min(r, n + 1 - r);
const minus = (v: number) => (v < 0 ? '−' : '') + Math.abs(v);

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
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = VIO, children }) => {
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
const Terms: React.FC<{ x: number; y: number; size: number; gap?: number; terms: { tex: string; start: number; color?: string }[] }> = ({ x, y, size, gap = 22, terms }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', alignItems: 'center' }}>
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
const Tally: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string; muted?: boolean }> = ({ x, y, start, children, color = C.ink, muted = false }) => (
  <Label x={x} y={y} start={start} size={52} color={muted ? C.muted : color}>{children}</Label>
);

// ---------- the board ----------
const ROOK_PATH = 'M26 82 L74 82 L74 72 L68 72 L65 46 L72 46 L72 24 L62 24 L62 31 L55 31 L55 24 L45 24 L45 31 L38 31 L38 24 L28 24 L28 46 L35 46 L32 72 L26 72 Z';
const Rook: React.FC<{ cx: number; cy: number; size: number; scale?: number; glow?: string; glowOp?: number }> = ({ cx, cy, size, scale = 1, glow, glowOp = 0.6 }) => (
  <g transform={`translate(${cx} ${cy}) scale(${(scale * size) / 100}) translate(-50 -50)`}>
    {glow && <circle cx={50} cy={50} r={52} fill="none" stroke={glow} strokeWidth={10} opacity={glowOp} />}
    <circle cx={50} cy={50} r={45} fill="#fff" stroke="#cfd5e0" strokeWidth={3} />
    <path d={ROOK_PATH} fill="#333" />
  </g>
);

type RookT = { r: number; c: number; start: number; end?: number; glow?: string };
type Hi = { kind: 'row' | 'col'; i: number; start: number; end?: number; fill?: string; op?: number };
type Ring = { r: number; c: number; start: number; end?: number; color?: string };
type Strike = { kind: 'row' | 'col'; i: number; start: number; end?: number };
type Blk = { q: number; start: number; end?: number; box?: number };
type BoardP = {
  n?: number; cs?: number; ox?: number; oy?: number;
  rp?: number | ((f: number) => number); cp?: number | ((f: number) => number);
  labels?: number; lcStart?: number; pulses?: number[]; diag?: { start: number; end: number };
  rooks?: RookT[]; hls?: Hi[]; rings?: Ring[]; strikes?: Strike[]; blocks?: Blk[];
};

const Board: React.FC<BoardP> = ({ n = 8, cs = 84, ox = 160, oy = 130, rp = 0, cp = 0, labels, lcStart, pulses = [], diag, rooks = [], hls = [], rings = [], strikes = [], blocks = [] }) => {
  const f = useCurrentFrame();
  const ord = n === 8 ? ORD8 : ORD6;
  const pr = typeof rp === 'function' ? rp(f) : rp;
  const pcn = typeof cp === 'function' ? cp(f) : cp;
  const rpos = (r: number) => (1 - pr) * (r - 1) + pr * ord.indexOf(r);
  const cpos = (c: number) => (1 - pcn) * (c - 1) + pcn * ord.indexOf(c);
  const X = (c: number) => ox + cs * cpos(c);
  const Y = (r: number) => oy + cs * rpos(r);
  const idx = Array.from({ length: n }, (_, i) => i + 1);
  let bump = 0;
  pulses.forEach((s) => { bump += 0.4 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 28))); });
  const bop = Math.min(0.75, 0.3 + bump);
  const ban = (r: number, c: number) => c === r || c === n + 1 - r;
  const fs = Math.min(48, Math.round(cs * 0.57));
  const lr = Math.max(20, Math.round(cs * 0.36));
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <pattern id="hatch" patternUnits="userSpaceOnUse" width={14} height={14} patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={14} stroke={RED} strokeWidth={3.5} opacity={0.55} />
        </pattern>
      </defs>
      {idx.map((r) => idx.map((c) => (
        <rect key={`${r}-${c}`} x={X(c)} y={Y(r)} width={cs} height={cs} fill={(r + c) % 2 ? '#e6e6e6' : '#f4f4f4'} stroke="#d3d9e3" strokeWidth={2} />
      )))}
      {idx.map((r) => idx.map((c) => (ban(r, c) ? (
        <g key={`b${r}-${c}`}>
          <rect x={X(c)} y={Y(r)} width={cs} height={cs} fill={RED} opacity={bop} />
          <rect x={X(c)} y={Y(r)} width={cs} height={cs} fill="url(#hatch)" />
        </g>
      ) : null)))}
      <rect x={ox} y={oy} width={cs * n} height={cs * n} fill="none" stroke="#9aa3b5" strokeWidth={4} />
      {hls.map((h, i) => {
        const o = vis(f, h.start, h.end) * (h.op ?? 0.45);
        return h.kind === 'row'
          ? <rect key={i} x={ox} y={Y(h.i)} width={cs * n} height={cs} fill={h.fill ?? '#fde047'} opacity={o} />
          : <rect key={i} x={X(h.i)} y={oy} width={cs} height={cs * n} fill={h.fill ?? '#fde047'} opacity={o} />;
      })}
      {strikes.map((s, i) => {
        const o = vis(f, s.start, s.end);
        const row = s.kind === 'row';
        const x = row ? ox : X(s.i), y = row ? Y(s.i) : oy, w = row ? cs * n : cs, h = row ? cs : cs * n;
        const p = ease(f, s.start, 14);
        return (
          <g key={i} opacity={o}>
            <rect x={x} y={y} width={w} height={h} fill={GREY} opacity={0.62} />
            <line x1={row ? x : x + cs / 2} y1={row ? y + cs / 2 : y} x2={row ? x + w * p : x + cs / 2} y2={row ? y + cs / 2 : y + h * p} stroke="#6b7280" strokeWidth={6} strokeLinecap="round" />
          </g>
        );
      })}
      {blocks.map((b, i) => {
        const m = n + 1 - b.q;
        const col = PC[b.q - 1];
        const cells: [number, number][] = [[b.q, b.q], [b.q, m], [m, m], [m, b.q]];
        const o = vis(f, b.start, b.end);
        const xs = cells.map(([, c]) => X(c)), ys = cells.map(([r]) => Y(r));
        const bx0 = Math.min(...xs), by0 = Math.min(...ys), bx1 = Math.max(...xs) + cs, by1 = Math.max(...ys) + cs;
        const pts = cells.map(([r, c]) => `${X(c) + cs / 2},${Y(r) + cs / 2}`).join(' ');
        const small = cs < 40;
        return (
          <g key={i} opacity={o}>
            {b.box !== undefined && <rect x={bx0 - 2} y={by0 - 2} width={bx1 - bx0 + 4} height={by1 - by0 + 4} fill={col} fillOpacity={(small ? 0.3 : 0.14) * ease(f, b.box, 12)} stroke={col} strokeWidth={(small ? 3 : 9) * ease(f, b.box, 12)} rx={small ? 3 : 10} />}
            {!small && <polygon points={pts} fill="none" stroke={col} strokeWidth={5} strokeDasharray="2 12" strokeLinecap="round" opacity={0.9} />}
            {!small && cells.map(([r, c], k) => (
              <rect key={k} x={X(c) + 4} y={Y(r) + 4} width={cs - 8} height={cs - 8} fill="none" stroke={col} strokeWidth={8} rx={10} />
            ))}
          </g>
        );
      })}
      {rings.map((g, i) => {
        const o = vis(f, g.start, g.end);
        const k = 1 + 0.06 * Math.sin(Math.max(0, f - g.start) / 5);
        return <rect key={i} x={X(g.c) + 3 - (k - 1) * cs * 0.5} y={Y(g.r) + 3 - (k - 1) * cs * 0.5} width={(cs - 6) * k} height={(cs - 6) * k} fill="none" stroke={g.color ?? RED} strokeWidth={8} rx={12} opacity={o} />;
      })}
      {diag && (
        <g opacity={vis(f, diag.start, diag.end)} stroke={RED} strokeWidth={9} strokeLinecap="round">
          <line x1={ox} y1={oy} x2={ox + cs * n * ease(f, diag.start, 16)} y2={oy + cs * n * ease(f, diag.start, 16)} />
          <line x1={ox + cs * n} y1={oy} x2={ox + cs * n - cs * n * ease(f, diag.start + 6, 16)} y2={oy + cs * n * ease(f, diag.start + 6, 16)} />
        </g>
      )}
      {rooks.map((k, i) => {
        if (f < k.start || f >= (k.end ?? INF)) return null;
        const sc = pop(f, k.start) * (1 - ease(f, (k.end ?? INF) - 7, 7));
        return <Rook key={i} cx={X(k.c) + cs / 2} cy={Y(k.r) + cs / 2} size={cs * 0.84} scale={sc} glow={k.glow} glowOp={0.45 + 0.35 * Math.sin((f - k.start) / 6)} />;
      })}
      {labels !== undefined && idx.map((i) => {
        const colored = lcStart !== undefined && f >= lcStart;
        const col = PC[pairOf(i, n) - 1];
        const rx = ox - Math.max(30, cs * 0.5), ry = Y(i) + cs / 2;
        const cx = X(i) + cs / 2, cy = oy + n * cs + (cs >= 80 ? 24 : 20);
        const rr = cs >= 80 ? 22 : 18;
        return (
          <g key={`l${i}`} opacity={ease(f, labels, 10)}>
            {colored ? <circle cx={rx} cy={ry} r={lr} fill={col} /> : null}
            <text x={rx} y={ry + fs * 0.35} fontSize={fs} fontWeight={900} textAnchor="middle" fill={colored ? '#fff' : C.muted}>{i}</text>
            {colored ? <circle cx={cx} cy={cy} r={rr} fill={col} /> : null}
            <text x={cx} y={cy + (rr >= 20 ? 12 : 10)} fontSize={rr >= 20 ? 34 : 28} fontWeight={900} textAnchor="middle" fill={colored ? '#fff' : C.muted}>{i}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; start: number; mark?: number; size?: number; six?: boolean }> = ({ x, y, w, start, mark, size = 44, six = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '20px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      <b>{six ? '6 rooks' : '8 rooks'}</b> go on {six ? 'a 6×6' : 'an 8×8'} board. No two share a row or a column, and none is on either long diagonal.{' '}
      {mark !== undefined ? <Mark on={mark}>How many ways?</Mark> : 'How many ways?'}
    </div>
  );
};
const CHOICES = ['4032', '4736', '4752', '4864', '5040'];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size?: number; start: (i: number) => number }> = ({ x, y, w, size = 46, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const p = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)`, background: '#fff', borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const PX = 900;
const ALLROOKS = (start: (r: number) => number): RookT[] => [1, 2, 3, 4, 5, 6, 7, 8].map((r) => ({ r, c: EX[r], start: start(r) }));
const STAND_ROOKS: RookT[] = ALLROOKS(() => -30);
const FOUR: Blk[] = [1, 2, 3, 4].map((q, i) => ({ q, start: 0 * i }));

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const pulse = tf(scene, 0, 'X of sixteen') - 4;
  const b0 = tf(scene, 0, 'four tiny');
  return (
    <>
      <Board labels={-30} pulses={[pulse]} blocks={[1, 2, 3, 4].map((q, i) => ({ q, start: b0 + i * 20 }))} />
      <Label x={PX} y={330} start={b0 + 40} size={76} color={C.ink}>16 squares</Label>
      <Label x={PX} y={430} start={b0 + 52} size={76} color={VIO}>→ 4 blocks?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const place = (r: number) => L(1, 0.02) + (r - 1) * 8;
  const share = tf(scene, 2, 'share a row'), longd = tf(scene, 2, 'either long');
  return (
    <>
      <Board labels={-30} rooks={ALLROOKS(place)}
        hls={[{ kind: 'row', i: 4, start: share, end: longd }, { kind: 'col', i: 7, start: share, end: longd }]}
        diag={{ start: longd, end: longd + 80 }} />
      <QCard x={PX} y={130} w={980} start={L(1, 0)} mark={L(2, 0.7)} />
      <ChoiceRow x={PX} y={520} w={980} start={(i) => [tf(scene, 3, 'Choice A'), tf(scene, 3, 'Choice B'), tf(scene, 4, 'Choice C'), tf(scene, 4, 'Choice D'), tf(scene, 5, 'choice E')][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board labels={-30} rooks={STAND_ROOKS}
        hls={[1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ kind: 'row' as const, i, start: tf(scene, 0, 'each row'), end: tf(scene, 0, 'and each column'), fill: VIO, op: i % 2 ? 0.1 : 0.2 }))} />
      <Chip x={PX} y={200} start={tf(scene, 0, 'each row')} color={OK} size={52}>✓ 1 rook per row</Chip>
      <Chip x={PX} y={320} start={tf(scene, 0, 'each column')} color={OK} size={52}>✓ 1 rook per column</Chip>
      <Chip x={PX} y={440} start={tf(scene, 0, "X's sixteen")} color={RED} size={52}>✗ 16 X squares: off limits</Chip>
      <Label x={PX} y={600} start={L(0, 0.8)} size={48} color={C.muted}>Example placement: valid</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Board labels={-30} />
    <QCard x={PX} y={90} w={1000} start={-20} size={32} />
    <ChoiceRow x={PX} y={232} w={1000} size={36} start={() => -20} />
    <Countdown scene={scene} seconds={5} x={1390} y={610} tick={TICK} />
  </>
);

const PAIRTXT = ['rows 1, 8 · columns 1, 8', 'rows 2, 7 · columns 2, 7', 'rows 3, 6 · columns 3, 6', 'rows 4, 5 · columns 4, 5'];
const Blocks: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const r1 = tf(scene, 0, 'Row one'), r8 = tf(scene, 0, 'Row eight'), same = tf(scene, 0, 'The same two columns');
  const s1 = tf(scene, 1, 'rows one and eight');
  const starts = [s1, tf(scene, 2, 'Rows two'), tf(scene, 2, 'Then three'), tf(scene, 2, 'then four')];
  const rs = L(3, 0.4), cs0 = rs + 62;
  const rp = (f: number) => ease(f, rs, 50), cp = (f: number) => ease(f, cs0, 50);
  const boxAt = L(4, 0.08);
  const bands = L(5, 0.05);
  const bandHls: Hi[] = [1, 2, 3, 4].flatMap((q) => [q, 9 - q].flatMap((i) => [
    { kind: 'row' as const, i, start: bands + q * 8, fill: PC[q - 1], op: 0.15 },
    { kind: 'col' as const, i, start: bands + q * 8, fill: PC[q - 1], op: 0.15 },
  ]));
  return (
    <>
      <Board labels={-30} rp={rp} cp={cp}
        hls={[{ kind: 'row', i: 1, start: r1, end: L(1, 0) }, { kind: 'row', i: 8, start: r8, end: L(1, 0) }, ...bandHls]}
        rings={[
          { r: 1, c: 1, start: tf(scene, 0, 'banned from'), end: L(1, 0) }, { r: 1, c: 8, start: tf(scene, 0, 'banned from'), end: L(1, 0) },
          { r: 8, c: 1, start: same, end: L(1, 0) }, { r: 8, c: 8, start: same, end: L(1, 0) },
        ]}
        blocks={[1, 2, 3, 4].map((q, i) => ({ q, start: starts[i], box: q >= 1 ? boxAt : undefined }))} />
      {PAIRTXT.map((t, i) => (
        <Label key={i} x={PX} y={170 + i * 80} start={starts[i]} size={50} color={PC[i]}>{t}</Label>
      ))}
      <Label x={PX} y={540} start={L(3, 0.18)} size={52}>order: 1, 8, 2, 7, 3, 6, 4, 5</Label>
      <Label x={PX} y={760} start={boxAt} size={56} color={OK}>same count, new view</Label>
      <Label x={PX} y={620} start={bands + 6} size={46} color={VIO} w={960}>each block has its own 2 rows and 2 columns</Label>
    </>
  );
};

const SolSetup: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const PX2 = 700;
  const blocks: Blk[] = [1, 2, 3, 4].map((q) => ({ q, start: -30, box: -30 }));
  const force = tf(scene, 2, 'Force k');
  return (
    <>
      <Board cs={60} ox={130} oy={170} rp={1} cp={1} labels={-30} blocks={blocks}
        rooks={[{ r: 1, c: 1, start: force + 6, glow: RED }, { r: 2, c: 2, start: force + 20, glow: RED }]}
        strikes={[{ kind: 'row', i: 1, start: force + 12 }, { kind: 'col', i: 1, start: force + 16 }, { kind: 'row', i: 2, start: force + 26 }, { kind: 'col', i: 2, start: force + 30 }]} />
      <TexAt x={PX2} y={130} start={tf(scene, 0, 'Row one')} tex={T`8 \times 7 \times 6 \times \cdots \times 1`} size={64} />
      <TexAt x={PX2} y={225} start={tf(scene, 1, 'eight factorial')} tex={T`8! = 40320`} size={72} color={OK} />
      <TexAt x={PX2} y={325} start={tf(scene, 2, 'eight minus k')} tex={T`k = 2: \; (8-k)! = 6!`} size={60} />
      <Terms x={PX2} y={425} size={52} terms={[
        { tex: T`-\ \text{1 rook}`, start: tf(scene, 3, 'Subtract'), color: RED },
        { tex: T`+\ \text{2 rooks}`, start: tf(scene, 3, 'add back two'), color: OK },
        { tex: T`-\ \text{3 rooks}`, start: tf(scene, 3, 'subtract three'), color: RED },
        { tex: T`+\ \cdots`, start: tf(scene, 3, 'keep switching'), color: OK },
      ]} />
      <Box x={PX2} y={530} w={1170} start={L(4, 0.04)} color={VIO}>
        <Tex tex="r_k" size={56} /> = ways to put <i>k</i> rooks on banned squares, no two sharing a row or column
      </Box>
      <TexAt x={PX2} y={735} start={L(4, 0.6)} tex={T`\sum_{k=0}^{8} (-1)^k\, r_k\,(8-k)!`} size={64} color={VIO} />
    </>
  );
};

const MiniBlock: React.FC<{ x: number; y: number; start: number; rooks: [number, number][] }> = ({ x, y, start, rooks }) => {
  const f = useCurrentFrame();
  const cs = 66;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }}>
      {[0, 1].map((r) => [0, 1].map((c) => (
        <g key={`${r}${c}`}>
          <rect x={x + c * cs} y={y + r * cs} width={cs} height={cs} fill="#fbe0e0" stroke="#d3d9e3" strokeWidth={2} />
          <rect x={x + c * cs} y={y + r * cs} width={cs} height={cs} fill="url(#hatch)" />
        </g>
      )))}
      <rect x={x} y={y} width={cs * 2} height={cs * 2} fill="none" stroke={PC[0]} strokeWidth={6} rx={6} />
      {rooks.map(([r, c], i) => <Rook key={i} cx={x + c * cs + cs / 2} cy={y + r * cs + cs / 2} size={cs * 0.8} scale={pop(f, start + 6 + i * 6)} />)}
    </svg>
  );
};

const RK = [1, 16, 104, 352, 664, 704, 416, 128, 16];
const FACT = [40320, 5040, 720, 120, 24, 6, 2, 1, 1];
const TERMS = [40320, -80640, 74880, -42240, 15936, -4224, 832, -128, 16];
const RUN = [40320, -40320, 34560, -7680, 8256, 4032, 4864, 4736, 4752];

const SolBlocks: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const l1 = L(1, 0);
  const one = tf(scene, 0, 'Zero rooks'), two = tf(scene, 0, 'One rook'), three = tf(scene, 0, 'Two rooks');
  const sq = tf(scene, 2, 'Two blocks');
  const all = tf(scene, 3, 'every r k');
  const rowsOff = (y: number, label: string, s: number, count: string, minis: [number, number][][]) => (
    <>
      <Label x={60} y={y + 40} start={s} size={50}>{label}</Label>
      {minis.map((m, i) => <MiniBlock key={i} x={330 + i * 170} y={y} start={s + 6 + i * 6} rooks={m} />)}
      <Label x={330 + (minis.length) * 170 + 20} y={y + 36} start={s + 30} size={64} color={OK}>{count}</Label>
    </>
  );
  void f;
  return (
    <>
      <MiniDefs />
      <Sequence layout="none" from={0} durationInFrames={l1 + 20}>
        {rowsOff(140, '0 rooks', one, '1 way', [[]])}
        {rowsOff(320, '1 rook', two, '4 ways', [[[0, 0]], [[0, 1]], [[1, 0]], [[1, 1]]])}
        {rowsOff(500, '2 rooks', three, '2 ways', [[[0, 0], [1, 1]], [[0, 1], [1, 0]]])}
        <Label x={60} y={670} start={three + 40} size={44} color={C.muted}>corner to corner: the block's two diagonals</Label>
      </Sequence>
      <TexAt x={160} y={140} start={l1 + 4} tex={T`1 + 4x + 2x^2`} size={96} color={VIO} />
      <Label x={160} y={265} start={tf(scene, 1, 'The power of x')} size={46} color={C.muted}>power of x = number of rooks</Label>
      <TexAt x={160} y={345} start={sq} tex={T`(1+4x+2x^2)^2 = 1+8x+20x^2+16x^3+4x^4`} size={56} />
      <TexAt x={160} y={440} start={all - 20} tex={T`(1+8x+20x^2+16x^3+4x^4)^2 =`} size={56} />
      <TexAt x={160} y={520} start={all + 10} tex={T`1+16x+104x^2+352x^3+664x^4`} size={56} color={VIO} />
      <TexAt x={160} y={590} start={all + 22} tex={T`\;\;+704x^5+416x^6+128x^7+16x^8`} size={56} color={VIO} />
      <RkTable start={all + 40} />
    </>
  );
};
const MiniDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      <pattern id="hatch" patternUnits="userSpaceOnUse" width={14} height={14} patternTransform="rotate(45)">
        <line x1={0} y1={0} x2={0} y2={14} stroke={RED} strokeWidth={3.5} opacity={0.55} />
      </pattern>
    </defs>
  </svg>
);
const RkTable: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 690, display: 'flex', gap: 0, whiteSpace: 'nowrap', opacity: ease(f, start, 12) }}>
      {RK.map((v, k) => (
        <div key={k} style={{ width: 190, textAlign: 'center', border: '2px solid #d3d9e3', background: '#fff', fontSize: 48, fontWeight: 800, opacity: ease(f, start + k * 3, 8) }}>
          <div style={{ color: C.muted, fontSize: 40, borderBottom: '2px solid #d3d9e3' }}>r<sub>{k}</sub></div>
          <div>{v}</div>
        </div>
      ))}
    </div>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const termStart = [
    tf(scene, 1, 'Forty thousand'), tf(scene, 1, 'minus eighty'),
    tf(scene, 2, 'Plus seventy'), tf(scene, 2, 'minus forty-two'),
    tf(scene, 3, 'Plus fifteen'), tf(scene, 3, 'minus four thousand two'),
    tf(scene, 4, 'Plus eight hundred'), tf(scene, 4, 'minus one hundred'), tf(scene, 4, 'plus sixteen'),
  ];
  const fin = tf(scene, 5, 'four thousand');
  const x0 = 260, y0 = 140, rh = 64;
  const W = [110, 230, 290, 400];
  const cell = (i: number, j: number, content: React.ReactNode, o: number, color = C.ink) => (
    <div key={`${i}-${j}`} style={{ position: 'absolute', left: x0 + W.slice(0, j).reduce((a, b) => a + b, 0), top: y0 + (i + 1) * rh, width: W[j], height: rh, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800, color, opacity: o }}>{content}</div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y0, width: 1030, height: rh, display: 'flex', fontSize: 42, fontWeight: 800, color: C.muted, opacity: ease(f, 6, 10) }}>
        {['k', 'r_k', '(8−k)!', 'signed term'].map((h, j) => <div key={j} style={{ width: W[j], textAlign: 'center', lineHeight: `${rh}px` }}>{h === 'r_k' ? <>r<sub>k</sub></> : h}</div>)}
      </div>
      <div style={{ position: 'absolute', left: x0 - 10, top: y0 + rh - 2, width: 1050, height: 3, background: '#d3d9e3' }} />
      {TERMS.map((t, i) => {
        const o0 = ease(f, L(0, 0.08) + i * 7, 8);
        const o1 = ease(f, termStart[i], 8);
        return (
          <div key={i}>
            {cell(i, 0, i, o0, C.muted)}
            {cell(i, 1, RK[i], o0)}
            {cell(i, 2, FACT[i], o0)}
            {cell(i, 3, (t > 0 ? '+' : '−') + Math.abs(t), o1, t > 0 ? OK : RED)}
          </div>
        );
      })}
      <Label x={1360} y={300} start={fin} size={110} color={OK}>= 4752</Label>
      <Badge x={1560} y={560} value="C" start={fin + 8} r={110} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// tokens / bins (solution 2)
const BX0 = 900;
const Bins: React.FC<{ y: number; start: number; end?: number; glow?: { bin: number; start: number; end?: number }[] }> = ({ y, start, end = INF, glow = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[1, 2, 3, 4].map((b) => {
        const g = glow.find((x) => x.bin === b);
        const gl = g ? vis(f, g.start, g.end) : 0;
        return (
          <div key={b} style={{ position: 'absolute', left: BX0 + (b - 1) * 230, top: y, width: 215, height: 130, boxSizing: 'border-box', border: `${6 + 4 * gl}px solid ${PC[b - 1]}`, borderRadius: 24, background: `${PC[b - 1]}${gl > 0.5 ? '33' : '14'}`, opacity: vis(f, start, end), boxShadow: gl > 0 ? `0 0 ${30 * gl}px ${PC[b - 1]}` : 'none' }} />
        );
      })}
    </>
  );
};
const Tok: React.FC<{ x: number; y: number; r: number; o?: number; scale?: number }> = ({ x, y, r, o = 1, scale = 1 }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <div style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', background: PC[pairOf(r) - 1], color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${scale})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{r}</div>
  );
};
const ROWS8 = [1, 2, 3, 4, 5, 6, 7, 8];
type Plan = Record<number, number>;
const tokXY = (plan: Plan, r: number, by: number): [number, number] => {
  const b = plan[r];
  const s = ROWS8.filter((x) => plan[x] === b).indexOf(r);
  return [BX0 + (b - 1) * 230 + 55 + s * 105, by + 65];
};
const PLAN4: Plan = { 1: 3, 8: 3, 2: 4, 7: 4, 3: 1, 6: 1, 4: 2, 5: 2 };
const PLAN2: Plan = { 1: 3, 8: 3, 2: 4, 7: 4, 3: 1, 6: 2, 4: 2, 5: 1 };
const PLAN1: Plan = { 1: 2, 8: 2, 3: 1, 6: 4, 4: 3, 5: 1, 2: 3, 7: 4 };
const PLAN0: Plan = { 1: 3, 8: 4, 2: 4, 7: 3, 3: 1, 6: 2, 4: 2, 5: 1 };
const PLANS = [PLAN4, PLAN2, PLAN1, PLAN0];
const ARROWS: [number, number][][] = [
  [[1, 3], [2, 4], [3, 1], [4, 2]],
  [[1, 3], [2, 4], [3, 1], [3, 2], [4, 2], [4, 1]],
  [[1, 2], [3, 1], [3, 4], [4, 3], [4, 1], [2, 3], [2, 4]],
  [[1, 3], [1, 4], [2, 4], [2, 3], [3, 1], [3, 2], [4, 2], [4, 1]],
];

const SolColors: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const lc = tf(scene, 0, 'color the row pairs');
  const rule = tf(scene, 1, 'no row uses');
  const aim = tf(scene, 2, 'First give');
  const drop = tf(scene, 2, 'so each color');
  const sw = tf(scene, 3, 'two ways');
  const casesAt = L(4, 0);
  const BY = 480;
  const gone = casesAt;
  const tokO = vis(f, aim, gone);
  return (
    <>
      <Board labels={-30} lcStart={lc}
        hls={[{ kind: 'row', i: 1, start: rule + 20, end: aim }]}
        rings={[{ r: 1, c: 1, start: rule + 20, end: aim, color: PC[0] }, { r: 1, c: 8, start: rule + 20, end: aim, color: PC[0] }]} />
      <Box x={PX} y={130} w={980} start={rule} end={gone} color={RED}>
        Rule: no row uses a column of its own color
      </Box>
      <Label x={PX} y={290} start={rule + 30} end={aim} size={46} color={PC[0]}>row 1 is banned only in the red columns</Label>
      <Bins y={BY} start={aim} end={gone} />
      {ROWS8.map((r, i) => {
        const [tx, ty] = tokXY(PLAN4, r, BY);
        const sx = 960 + i * 105, sy = 390;
        const p = ease(f, drop + i * 6, 22);
        return <Tok key={r} x={sx + (tx - sx) * p} y={sy + (ty - sy) * p} r={r} o={tokO * ease(f, aim + i * 3, 8)} />;
      })}
      {[3, 4, 1, 2].map((b) => (
        <Label key={b} x={BX0 + (b - 1) * 230 + 107} y={BY + 138} start={sw + 4 * b} end={gone} size={40} color={C.muted} center>2 ways</Label>
      ))}
      {[3, 4, 1, 2].map((b) => (
        <Label key={`s${b}`} x={BX0 + (b - 1) * 230 + 107} y={BY + 38} start={sw} end={gone} size={30} color={C.muted} center>⇄</Label>
      ))}
      <TexAt x={PX} y={690} start={tf(scene, 3, 'two to the fourth')} tex={T`2 \times 2 \times 2 \times 2 = 2^4 = 16`} size={60} />
      <Label x={PX} y={130} start={casesAt} size={50} color={VIO}>plans by pairs together</Label>
      {['4 together', '2 together', '1 together', '0 together'].map((t, i) => (
        <Box key={i} x={PX + i * 238} y={230} w={222} start={casesAt + 8 + i * 6} color={PC[i]}>
          <div style={{ fontSize: 64, textAlign: 'center', lineHeight: 1.1, color: PC[i] }}>{t[0]}</div>
          <div style={{ fontSize: 34, textAlign: 'center' }}>together</div>
          <div style={{ fontSize: 52, textAlign: 'center', color: C.muted, lineHeight: 1.1 }}>?</div>
        </Box>
      ))}
    </>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number; dashed?: boolean }> = ({ x1, y1, x2, y2, color, start, end = INF, dashed = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = vis(f, start, end);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = ex - Math.cos(a) * 16, hy = ey - Math.sin(a) * 16;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={dashed ? ex : hx} y2={dashed ? ey : hy} stroke={color} strokeWidth={dashed ? 5 : 7} strokeDasharray={dashed ? '10 10' : undefined} strokeLinecap="round" />
      {!dashed && <polygon points={`${ex},${ey} ${hx - Math.sin(a) * 11},${hy + Math.cos(a) * 11} ${hx + Math.sin(a) * 11},${hy - Math.cos(a) * 11}`} fill={color} />}
      {dashed && p > 0.9 && <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 14} fontSize={44} fontWeight={900} textAnchor="middle" fill={C.muted}>✗</text>}
    </g>
  );
};

const SolCases: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const starts = [8, L(2, 0), L(5, 0), L(7, 0)];
  const BY = 170;
  let k = 0;
  starts.forEach((s, i) => { if (f >= s) k = i; });
  const tokPos = (r: number): [number, number] => {
    const [x1, y1] = tokXY(PLANS[k], r, BY);
    if (k === 0) return [x1, y1];
    const [x0, y0] = tokXY(PLANS[k - 1], r, BY);
    const p = ease(f, starts[k], 26);
    return [x0 + (x1 - x0) * p, y0 + (y1 - y0) * p];
  };
  const AX1 = 140, AX2 = 470, AY = (i: number) => 520 + i * 75;
  const skipAt = L(8, 0.2);
  const endOf = (i: number) => (i < 3 ? starts[i + 1] : INF);
  return (
    <>
      <Bins y={BY} start={0} glow={[
        { bin: 1, start: tf(scene, 2, 'two leftover'), end: L(3, 0) }, { bin: 2, start: tf(scene, 2, 'two leftover'), end: L(3, 0) },
        { bin: 3, start: L(3, 0.05), end: L(4, 0) }, { bin: 4, start: L(3, 0.05), end: L(4, 0) },
      ]} />
      {ROWS8.map((r) => { const [x, y] = tokPos(r); return <Tok key={r} x={x} y={y} r={r} o={ease(f, 2 + r, 8)} />; })}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <circle cx={AX1} cy={AY(i)} r={26} fill={PC[i]} />
            <circle cx={AX2} cy={AY(i)} r={26} fill={PC[i]} opacity={0.5} />
          </g>
        ))}
        {ARROWS.map((set, ci) => set.map(([a, b], j) => (
          <Arrow key={`${ci}-${j}`} x1={AX1 + 34} y1={AY(a - 1)} x2={AX2 - 34} y2={AY(b - 1)} color={PC[a - 1]} start={starts[ci] + 4 + j * 6} end={endOf(ci)} />
        )))}
        {[[1, 2], [2, 1], [3, 4], [4, 3]].map(([a, b], j) => (
          <Arrow key={`s${j}`} x1={AX1 + 34} y1={AY(a - 1)} x2={AX2 - 34} y2={AY(b - 1)} color={C.muted} start={skipAt + j * 6} dashed />
        ))}
      </svg>
      <Label x={60} y={460} start={8} size={36} color={C.muted}>pair → color its rows aim for</Label>
      <Tally x={60} y={130} start={tf(scene, 1, 'Nine plans')}>4 together: <b style={{ color: VIO }}>9</b></Tally>
      <Tally x={60} y={200} start={tf(scene, 4, 'forty-eight')}>2 together: <b style={{ color: VIO }}>48</b></Tally>
      <Tally x={60} y={270} start={tf(scene, 6, 'ninety-six')}>1 together: <b style={{ color: VIO }}>96</b></Tally>
      <Tally x={60} y={340} start={tf(scene, 8, 'one hundred forty-four')}>0 together: <b style={{ color: VIO }}>144</b></Tally>
      {/* case 4 */}
      <TexAt x={PX} y={560} start={tf(scene, 1, 'Red has')} end={L(2, 0)} tex={T`3 \text{ picks} \times 3 \text{ finishes} = 9`} size={58} />
      {/* case 2 */}
      <Label x={PX} y={470} start={tf(scene, 2, 'two leftover')} end={L(3, 0)} size={46} color={C.muted}>leftover colors: red, blue</Label>
      <Label x={PX} y={470} start={L(3, 0.05)} end={L(5, 0)} size={46} color={C.muted}>red + blue pairs take green + orange: 2 ways</Label>
      <TexAt x={PX} y={560} start={tf(scene, 4, 'Six choices')} end={L(5, 0)} tex={T`6 \times 2 \times 4 = 48`} size={64} />
      {/* case 1 */}
      <Label x={PX} y={470} start={tf(scene, 5, 'Green must')} end={L(6, 0)} size={46} color={PC[2]}>green splits over red and orange</Label>
      <Label x={PX} y={470} start={L(6, 0)} end={L(7, 0)} size={46} color={PC[3]}>orange splits over red and green</Label>
      <TexAt x={PX} y={560} start={tf(scene, 6, 'Four times')} end={L(7, 0)} tex={T`4 \times 3 \times 8 = 96`} size={64} />
      <Label x={PX} y={650} start={tf(scene, 6, 'Four times')} end={L(7, 0)} size={40} color={C.muted}>pair · color · 2³</Label>
      {/* case 0 */}
      <Label x={PX} y={470} start={L(7, 0.1)} size={44} color={C.muted} w={980}>each color gets rows from two other pairs</Label>
      <TexAt x={PX} y={580} start={tf(scene, 8, 'nine ways')} tex={T`9 \times 16 = 144`} size={64} />
    </>
  );
};

const SolAnswer2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const s1 = L(1, 0.02);
  return (
    <>
      <Tally x={60} y={130} start={6}>4 together: <b style={{ color: VIO }}>9</b></Tally>
      <Tally x={60} y={200} start={L(0, 0.1)} muted>3 together: impossible</Tally>
      <Tally x={60} y={270} start={6}>2 together: <b style={{ color: VIO }}>48</b></Tally>
      <Tally x={60} y={340} start={6}>1 together: <b style={{ color: VIO }}>96</b></Tally>
      <Tally x={60} y={410} start={6}>0 together: <b style={{ color: VIO }}>144</b></Tally>
      <TexAt x={700} y={200} start={s1} tex={T`9 + 48 + 96 + 144 = 297`} size={72} />
      <TexAt x={700} y={330} start={L(1, 0.7)} tex={T`297 \times 16 = 4752`} size={84} color={OK} />
      <Chip x={700} y={480} start={tf(scene, 2, 'Same answer')} color={OK} size={52}>✓ same answer as Solution 1</Chip>
      <Chip x={700} y={620} start={L(3, 0.1)} color={VIO} size={44} soft>banned squares in matching pairs → color pairs</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const x0 = 100, y0 = 130, rh = 66;
  const A = L(0, 0.05), B = L(1, 0.05), D = L(2, 0.05), E = L(3, 0.05);
  const rect = (a: number, b: number, s: number, e: number, color: string) => (
    <div style={{ position: 'absolute', left: x0 - 14, top: y0 + a * rh - 2, width: 800, height: (b - a + 1) * rh + 4, border: `7px solid ${color}`, borderRadius: 18, boxSizing: 'border-box', opacity: vis(f, s, e) }} />
  );
  const struck = (i: number) => (i === 8 && f >= B) || (i === 7 && f >= D && f < E) || (i === 8 && f >= D);
  return (
    <>
      {TERMS.map((t, i) => {
        const o = ease(f, 4 + i * 5, 8);
        const dead = (i === 8 && f >= B) || (i === 7 && f >= D);
        const total = i <= 5 ? RUN[i] : RUN[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x0, top: y0 + i * rh, width: 780, height: rh, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, opacity: o }}>
            <div style={{ width: 60, color: C.muted }}>{i}</div>
            <div style={{ width: 300, textAlign: 'right', color: t > 0 ? OK : RED, textDecoration: dead ? 'line-through' : 'none' }}>{(t > 0 ? '+' : '−') + Math.abs(t)}</div>
            <div style={{ width: 70, textAlign: 'center', color: C.muted }}>→</div>
            <div style={{ width: 320, textAlign: 'right' }}>{minus(total)}</div>
          </div>
        );
      })}
      {void struck}
      {rect(0, 5, A, B, RED)}
      {rect(7, 7, B, D, RED)}
      {rect(6, 6, D, E, RED)}
      <Box x={1000} y={130} w={860} start={A} color={RED}>A · 4032 <span style={{ color: RED }}>✗</span> <span style={{ fontSize: 40, color: C.muted }}>stopped early</span></Box>
      <Box x={1000} y={290} w={860} start={B} color={RED}>B · 4736 <span style={{ color: RED }}>✗</span> <span style={{ fontSize: 40, color: C.muted }}>forgot +16</span></Box>
      <Box x={1000} y={450} w={860} start={D} color={RED}>D · 4864 <span style={{ color: RED }}>✗</span> <span style={{ fontSize: 40, color: C.muted }}>dropped −128, +16</span></Box>
      <Box x={1000} y={610} w={860} start={E} color={RED}>
        <Tex tex={T`E \cdot 7! = 5040`} size={52} /> <span style={{ color: RED }}>✗</span>
        <div style={{ fontSize: 40, color: C.muted }}>no running total is 5040</div>
      </Box>
    </>
  );
};

const VB = { n: 6, cs: 84, ox: 160, oy: 130 };
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board {...VB} labels={-30} pulses={[8]} />
      <QCard x={760} y={150} w={1050} start={L(0, 0.02)} mark={L(0, 0.7)} size={46} six />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board {...VB} labels={-30} />
    <QCard x={760} y={110} w={1050} start={-20} size={40} six />
    <Countdown scene={scene} seconds={5} x={1290} y={600} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const vt = [
    { v: '720', p: T`1 \cdot 6!`, s: L(2, 0.0) },
    { v: '−1440', p: T`12 \cdot 5!`, s: tf(scene, 2, 'minus fourteen') },
    { v: '+1296', p: T`54 \cdot 4!`, s: tf(scene, 2, 'plus twelve') },
    { v: '−672', p: T`112 \cdot 3!`, s: L(3, 0.0) },
    { v: '+216', p: T`108 \cdot 2!`, s: tf(scene, 3, 'plus two hundred') },
    { v: '−48', p: T`48 \cdot 1!`, s: tf(scene, 3, 'minus forty-eight') },
    { v: '+8', p: T`8 \cdot 0!`, s: tf(scene, 3, 'plus eight') },
  ];
  const eighty = tf(scene, 3, 'Eighty');
  return (
    <>
      <Board n={6} cs={60} ox={130} oy={170} rp={1} cp={1} labels={-30} blocks={[1, 2, 3].map((q) => ({ q, start: -30, box: -30 }))} />
      <TexAt x={620} y={150} start={L(0, 0.2)} tex={T`(1+4x+2x^2)^3`} size={72} color={VIO} />
      <TexAt x={520} y={250} start={L(1, 0.05)} tex={T`= 1+12x+54x^2+112x^3+108x^4+48x^5+8x^6`} size={48} />
      {vt.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 90 + i * 258, top: 580, width: 250, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, t.s, 8), transform: `translateY(${(1 - ease(f, t.s, 10)) * 14}px)` }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: t.v.startsWith('−') ? RED : t.v.startsWith('+') ? OK : C.ink }}>{t.v}</div>
          <div style={{ color: C.muted }}><Tex tex={t.p} size={38} /></div>
        </div>
      ))}
      <Label x={880} y={380} start={eighty} size={150} color={OK}>= 80</Label>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const steps = [L(0, 0.0), L(1, 0.0), L(1, 0.5)];
  const card = (y: number, n: number, s: number, text: string, body: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1560, height: 190, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px', opacity: ease(f, s, 12), transform: `translateY(${(1 - ease(f, s, 14)) * 24}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{n}</div>
      <div style={{ fontSize: 52, fontWeight: 800, width: 760 }}>{text}</div>
      <div style={{ flex: 1 }}>{body}</div>
    </div>
  );
  return (
    <>
      <MiniDefs />
      {card(130, 1, steps[0], 'split into blocks', <div style={{ height: 120 }} />)}
      {card(350, 2, steps[1], 'multiply the lists', <Tex tex={T`(1+4x+2x^2)^4`} size={54} color={VIO} />)}
      {card(570, 3, steps[2], 'switch signs', <Tex tex={T`\sum (-1)^k r_k (8-k)!`} size={54} color={VIO} />)}
      <div style={{ opacity: ease(f, steps[0] + 6, 10) }}>
        <Board cs={18} ox={1480} oy={152} rp={1} cp={1} blocks={[1, 2, 3, 4].map((q) => ({ q, start: -30, box: -30 }))} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  blocks: Blocks,
  'sol1-setup': SolSetup,
  'sol1-blocks': SolBlocks,
  'sol1-sum': SolSum,
  'sol2-colors': SolColors,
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

// YouTube thumbnail (`<slug>-thumb`): big 8x8 board, the 16 X squares shaded + hatched red, three rooks. No answer, no choices.
export const Thumb: React.FC = () => {
  const cs = 70, ox = 50, oy = 40;
  const idx = [1, 2, 3, 4, 5, 6, 7, 8];
  const rooks: [number, number][] = [[1, 3], [4, 7], [6, 8]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['16 Squares', <span key="b" style={{ color: RED }}>Banned</span>]}>
      <svg width={660} height={640} viewBox="0 0 660 640">
        <defs>
          <pattern id="th" patternUnits="userSpaceOnUse" width={16} height={16} patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={16} stroke={RED} strokeWidth={5} opacity={0.6} />
          </pattern>
        </defs>
        {idx.map((r) => idx.map((c) => (
          <g key={`${r}${c}`}>
            <rect x={ox + (c - 1) * cs} y={oy + (r - 1) * cs} width={cs} height={cs} fill={(r + c) % 2 ? '#e6e6e6' : '#f4f4f4'} stroke="#d3d9e3" strokeWidth={2} />
            {(c === r || c === 9 - r) && (
              <>
                <rect x={ox + (c - 1) * cs} y={oy + (r - 1) * cs} width={cs} height={cs} fill={RED} opacity={0.38} />
                <rect x={ox + (c - 1) * cs} y={oy + (r - 1) * cs} width={cs} height={cs} fill="url(#th)" />
              </>
            )}
          </g>
        )))}
        <rect x={ox} y={oy} width={cs * 8} height={cs * 8} fill="none" stroke="#9aa3b5" strokeWidth={5} />
        {rooks.map(([r, c], i) => <Rook key={i} cx={ox + (c - 0.5) * cs} cy={oy + (r - 0.5) * cs} size={cs * 0.86} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
