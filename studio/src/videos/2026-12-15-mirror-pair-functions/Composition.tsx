import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-mirror-pair-functions';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const GREEN = '#0cc281';
const VIO = '#7b61ff';
const ORG = '#f59e0b';
const BLUE = '#3b82f6';
const PINK = '#ec4899';
const RED = C.red;
const OK = C.green;
const GHOST = '#b8bfcc';
const INK = '#4a4f5c';
const PAIR_COL = [GREEN, VIO, ORG, BLUE, PINK]; // pair k = min(n, 11 - n) (or min(n, 9 - n)), k = 1..5
const pairOf = (n: number, tot: number) => Math.min(n, tot - n);
const pcol = (n: number, tot = 11) => PAIR_COL[pairOf(n, tot) - 1];

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const e = (f: number, s: number, d = 12) => ease(f, s, d);
const vis = (f: number, start: number, end?: number) => (end === undefined ? 1 : 1 - e(f, end, 10)) * e(f, start, 12);

// mirror row geometry: 1..10 at x = 240 + 160 (n - 1), mirror line at x = 960
const X10 = (n: number) => 240 + 160 * (n - 1);
const X8 = (n: number) => 400 + 160 * (n - 1);
const MIRROR_X = 960;

// ---------- html helpers ----------

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 60, color, center }) => {
  const f = useCurrentFrame();
  if (f < start || vis(f, start, end) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...(center ? {} : fadeUp(f, start, 12)), opacity: vis(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  if (f < start || vis(f, start, end) <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: vis(f, start, end), whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - e(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, background: color, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      {children}
    </div>
  );
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; bg?: string }> = ({ x, y, w, h, start, end, border, bg = C.card }) => {
  const f = useCurrentFrame();
  if (f < start || vis(f, start, end) <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, borderRadius: 28, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: vis(f, start, end), boxSizing: 'border-box' }} />;
};

// ---------- svg helpers ----------

const headPts = (tip: Pt, u: Pt, hs: number) => `${tip[0]},${tip[1]} ${tip[0] - u[0] * hs - u[1] * hs * 0.55},${tip[1] - u[1] * hs + u[0] * hs * 0.55} ${tip[0] - u[0] * hs + u[1] * hs * 0.55},${tip[1] - u[1] * hs - u[0] * hs * 0.55}`;
const unit = (a: Pt, b: Pt): Pt => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

/** Quadratic arc between two points; h > 0 bulges up, h < 0 down. Arrow heads at the end (and optionally the start). */
const Curve: React.FC<{ a: Pt; b: Pt; h: number; p?: number; color?: string; w?: number; head?: boolean; tail?: boolean; o?: number; dash?: boolean }> = ({ a, b, h, p = 1, color = GREEN, w = 10, head = true, tail = false, o = 1, dash = false }) => {
  if (p <= 0.001 || o <= 0.001) return null;
  const ctrl: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2 * h];
  const hs = 22 + w * 0.9;
  const uE = unit(ctrl, b);
  const uS = unit(ctrl, a);
  const s0: Pt = tail ? [a[0] - uS[0] * hs, a[1] - uS[1] * hs] : a;
  const e0: Pt = head ? [b[0] - uE[0] * hs, b[1] - uE[1] * hs] : b;
  const d = `M ${s0[0]} ${s0[1]} Q ${ctrl[0]} ${ctrl[1]} ${e0[0]} ${e0[1]}`;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ? '0.025 0.025' : 1} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />
      {head && <polygon points={headPts(b, uE, hs)} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" opacity={c01((p - 0.8) / 0.2)} />}
      {tail && <polygon points={headPts(a, [-uS[0], -uS[1]], hs)} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" opacity={c01((p - 0.3) / 0.2)} />}
    </g>
  );
};

/** Straight arrow (optionally double-headed). */
const Line: React.FC<{ a: Pt; b: Pt; p?: number; color?: string; w?: number; head?: boolean; tail?: boolean; o?: number }> = ({ a, b, p = 1, color = GREEN, w = 10, head = true, tail = false, o = 1 }) => {
  if (p <= 0.001 || o <= 0.001) return null;
  const hs = 22 + w * 0.9;
  const u = unit(a, b);
  const s0: Pt = tail ? [a[0] + u[0] * hs, a[1] + u[1] * hs] : a;
  const e0: Pt = head ? [b[0] - u[0] * hs, b[1] - u[1] * hs] : b;
  const bx = s0[0] + (e0[0] - s0[0]) * p;
  const by = s0[1] + (e0[1] - s0[1]) * p;
  return (
    <g opacity={o}>
      <line x1={s0[0]} y1={s0[1]} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {head && <polygon points={headPts(b, u, hs)} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" opacity={c01((p - 0.8) / 0.2)} />}
      {tail && <polygon points={headPts(a, [-u[0], -u[1]], hs)} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" opacity={c01((p - 0.3) / 0.2)} />}
    </g>
  );
};

type ChipMode = 'plain' | 'ok' | 'red' | 'grey';
const RChip: React.FC<{ x: number; y: number; t: string; col?: string; r?: number; fs?: number; o?: number; sc?: number; mode?: ChipMode }> = ({ x, y, t, col = C.muted, r = 48, fs = 56, o = 1, sc = 1, mode = 'plain' }) => {
  if (o <= 0.01 || sc <= 0.01) return null;
  const hw = Math.max(r, t.length * 0.3 * fs + 22 * (r / 48));
  const st = {
    plain: { fill: C.card, stroke: col, text: C.ink },
    ok: { fill: OK, stroke: OK, text: '#fff' },
    red: { fill: '#fdeaea', stroke: RED, text: RED },
    grey: { fill: C.card, stroke: GHOST, text: GHOST },
  }[mode];
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o}>
      <rect x={-hw} y={-r} width={2 * hw} height={2 * r} rx={r} fill={st.fill} stroke={st.stroke} strokeWidth={r > 40 ? 7 : 5} />
      <text x={0} y={2} fill={st.text} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
};

const CW = 220;
const CH = 110;
/** A pair card: capsule with "a · b" in the pair colour. */
const PCard: React.FC<{ x: number; y: number; a: string; b: string; col: string; sc?: number; o?: number; ring?: number; grey?: boolean }> = ({ x, y, a, b, col, sc = 1, o = 1, ring = 0, grey }) => {
  if (o <= 0.01) return null;
  const c = grey ? GHOST : col;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o}>
      {ring > 0 && <rect x={-CW / 2 - 12} y={-CH / 2 - 12} width={CW + 24} height={CH + 24} rx={(CH + 24) / 2} fill="none" stroke={GREEN} strokeWidth={8} opacity={ring} />}
      <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={CH / 2} fill={C.card} stroke={c} strokeWidth={8} />
      <text x={0} y={3} fill={c} fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central">{`${a} · ${b}`}</text>
    </g>
  );
};

/** Curled self-loop above a card centred at (x, y): "home". */
const Home: React.FC<{ x: number; y: number; sc?: number; p?: number; color?: string; o?: number; w?: number }> = ({ x, y, sc = 1, p = 1, color = GREEN, o = 1, w = 9 }) => {
  if (p <= 0.001 || o <= 0.001) return null;
  const top = y - (CH / 2) * sc - 6;
  const s = 38 * sc;
  const u = unit([x + 100 * sc, top - 118 * sc], [x + s, top]);
  const hs = 22 + w * 0.9;
  const tipBase: Pt = [x + s - u[0] * hs, top - u[1] * hs];
  const d = `M ${x - s} ${top} C ${x - 100 * sc} ${top - 118 * sc}, ${x + 100 * sc} ${top - 118 * sc}, ${tipBase[0]} ${tipBase[1]}`;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <polygon points={headPts([x + s, top], u, hs)} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" opacity={c01((p - 0.8) / 0.2)} />
    </g>
  );
};

/** Double-headed straight arrow between two card centres, trimmed at the card edges: "swap". */
const edgeD = (hw: number, hh: number, u: Pt) => Math.min(hw / (Math.abs(u[0]) || 1e-6), hh / (Math.abs(u[1]) || 1e-6));
const SwapLine: React.FC<{ a: Pt; b: Pt; sc?: number; p?: number; color?: string; o?: number; w?: number }> = ({ a, b, sc = 1, p = 1, color = VIO, o = 1, w = 9 }) => {
  const u = unit(a, b);
  const d = edgeD((CW / 2) * sc, (CH / 2) * sc, u) + 8;
  return <Line a={[a[0] + u[0] * d, a[1] + u[1] * d]} b={[b[0] - u[0] * d, b[1] - u[1] * d]} p={p} color={color} w={w} tail o={o} />;
};
/** Double-headed arc over the tops of two cards (same y): "swap". */
const SwapArc: React.FC<{ x1: number; x2: number; y: number; sc?: number; h?: number; p?: number; color?: string; o?: number; w?: number }> = ({ x1, x2, y, sc = 1, h = 90, p = 1, color = VIO, o = 1, w = 9 }) => {
  const top = y - (CH / 2) * sc - 8;
  return <Curve a={[x1 + 30 * sc, top]} b={[x2 - 30 * sc, top]} h={h} p={p} color={color} w={w} tail o={o} />;
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; r?: number }> = ({ x, y, start, end, r = 30 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - e(f, end, 8);
  if (f < start || o <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`} opacity={o}>
      <circle r={r} fill={RED} />
      <path d={`M ${-r * 0.4} ${-r * 0.4} L ${r * 0.4} ${r * 0.4} M ${r * 0.4} ${-r * 0.4} L ${-r * 0.4} ${r * 0.4}`} stroke="#fff" strokeWidth={r * 0.2} strokeLinecap="round" />
    </g>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`}>
      <circle r={r} fill={OK} />
      <path d={`M ${-r * 0.45} ${r * 0.02} L ${-r * 0.1} ${r * 0.38} L ${r * 0.5} ${-r * 0.36}`} stroke="#fff" strokeWidth={r * 0.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
};

// ---------- the mirror row ----------

const arcH = (span: number) => 40 + 0.17 * span;

/** Chips n = 1..N at xf(n), partner arcs (pair k = n, tot - n) above, dashed mirror line. */
const MirrorRow: React.FC<{
  f: number; y: number; N?: number; xf?: (n: number) => number; tot?: number;
  chipAt?: (n: number) => number; // frame each chip pops in (default: visible)
  colorAt?: (n: number) => number; // frame from which the chip uses its pair colour
  arcAt?: (k: number) => number; // frame each partner arc starts drawing (1e9 = none)
  arcO?: number; lineP?: number; lineO?: number; o?: number; r?: number; fs?: number; modes?: (n: number) => ChipMode;
}> = ({ f, y, N = 10, xf = X10, tot = 11, chipAt, colorAt, arcAt, arcO = 1, lineP = 1, lineO = 1, o = 1, r = 48, fs = 56, modes }) => {
  const half = N / 2;
  return (
    <g opacity={o}>
      {lineP > 0 && <line x1={MIRROR_X} y1={y - 330} x2={MIRROR_X} y2={y + 75} stroke={GHOST} strokeWidth={6} strokeDasharray="16 14" strokeLinecap="round" opacity={lineO * lineP} />}
      {arcAt && range(half).map((i) => {
        const k = i + 1;
        const x1 = xf(k);
        const x2 = xf(tot - k);
        return <Curve key={k} a={[x1, y - r - 4]} b={[x2, y - r - 4]} h={arcH(x2 - x1)} p={e(f, arcAt(k), 22)} color={PAIR_COL[k - 1]} w={9} head={false} o={arcO} />;
      })}
      {range(N).map((i) => {
        const n = i + 1;
        const s0 = chipAt ? chipAt(n) : 0;
        const colored = colorAt ? f >= colorAt(n) : false;
        return <RChip key={n} x={xf(n)} y={y} t={String(n)} r={r} fs={fs} col={colored ? pcol(n, tot) : C.muted} o={s0 === 0 ? 1 : e(f, s0, 8)} sc={s0 === 0 ? 1 : pop(f, s0)} mode={modes ? modes(n) : 'plain'} />;
      })}
    </g>
  );
};

// ---------- rules strip + question card ----------

const R1 = 'f(f(n)) = n';
const R2 = 'f(11-n) = 11-f(n)';
const Rules: React.FC<{ start: number; hl?: 0 | 1 | 2; o?: number; y?: number; r2?: string; r1?: string; extra?: string; extraAt?: number }> = ({ start, hl = 0, o = 1, y = 118, r2 = R2, r1 = R1, extra, extraAt = 0 }) => {
  const f = useCurrentFrame();
  const p = e(f, start, 12) * o;
  if (p <= 0.01) return null;
  const box = (on: boolean, x: number, w: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, borderRadius: 24, background: on ? C.violetSoft : 'transparent', border: on ? `5px solid ${VIO}` : '5px solid transparent', boxSizing: 'border-box' }} />
  );
  return (
    <div style={{ opacity: p }}>
      {box(hl === 1, 100, 410)}
      {box(hl === 2, 530, 720)}
      <div style={{ position: 'absolute', left: 125, top: y + 4, whiteSpace: 'nowrap' }}><Tex tex={r1} size={56} /></div>
      <div style={{ position: 'absolute', left: 560, top: y + 4, whiteSpace: 'nowrap' }}><Tex tex={r2} size={56} /></div>
      {extra && f >= extraAt && <div style={{ position: 'absolute', left: 1290, top: y + 4, whiteSpace: 'nowrap', opacity: e(f, extraAt, 10) }}><Tex tex={extra} size={56} color={VIO} /></div>}
    </div>
  );
};

const CHOICES = ['26', '81', '142', '312', '832'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; win?: number; winAt?: number }> = ({ x, y, start, size = 54, win, winAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = win === i && f >= winAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: on ? `scale(${1 + 0.08 * pop(f, winAt)})` : fadeUp(f, start(i), 10).transform }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number line (26 ... 832) ----------

const NL_Y = 620;
const nlX = (v: number) => 260 + (1400 * v) / 900;
const NumberLine: React.FC<{ start: number; trap?: number; tick312?: number; q?: boolean; o?: number }> = ({ start, trap = 1e9, tick312 = 1e9, q = true, o = 1 }) => {
  const f = useCurrentFrame();
  const a = e(f, start, 12) * o;
  const t3 = e(f, tick312, 14);
  const lineP = e(f, start, 20);
  return (
    <>
      <Stage>
        <g opacity={a}>
          <line x1={260} y1={NL_Y} x2={260 + 1400 * lineP} y2={NL_Y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[0, 900].map((v) => <line key={v} x1={nlX(v)} y1={NL_Y - 18} x2={nlX(v)} y2={NL_Y + 18} stroke={C.ink} strokeWidth={6} />)}
          {[26, 832].map((v) => (
            <g key={v}>
              <line x1={nlX(v)} y1={NL_Y - 70} x2={nlX(v)} y2={NL_Y} stroke={f >= trap ? RED : VIO} strokeWidth={6} />
              <RChip x={nlX(v)} y={NL_Y - 120} t={String(v)} r={52} fs={58} col={VIO} mode={f >= trap ? 'red' : 'plain'} />
            </g>
          ))}
        </g>
        {t3 > 0 && (
          <g opacity={t3} transform={`translate(0 ${(1 - t3) * -60})`}>
            <line x1={nlX(312)} y1={NL_Y - 70} x2={nlX(312)} y2={NL_Y} stroke={OK} strokeWidth={8} />
            <RChip x={nlX(312)} y={NL_Y - 120} t="312" r={52} fs={58} mode="ok" />
          </g>
        )}
      </Stage>
      {q && a > 0.01 && f < tick312 && <div style={{ position: 'absolute', left: 960 - 60, top: NL_Y - 215, width: 120, textAlign: 'center', fontSize: 110, fontWeight: 900, color: VIO, opacity: a }}>?</div>}
      <Words x={260} y={NL_Y + 36} w={120} start={start} size={40} color={C.muted} align="center">0</Words>
      <Words x={1660} y={NL_Y + 36} w={140} start={start} size={40} color={C.muted} align="center">900</Words>
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Rules start={0} y={110} />
      <Stage>
        <MirrorRow f={f} y={300} r={34} fs={40} lineP={0} />
      </Stage>
      <NumberLine start={4} trap={L(1, 0.05)} />
      <Tag x={nlX(26)} y={NL_Y - 262} start={L(1, 0.1)} color={RED}>trap</Tag>
      <Tag x={nlX(832)} y={NL_Y - 262} start={L(1, 0.2)} color={RED}>trap</Tag>
    </>
  );
};

const QCard: React.FC<{ text?: number; r1?: number; r2?: number; w?: number; x?: number; y?: number; size?: number }> = ({ text = 0, r1 = 0, r2 = 0, w = 1720, x = 100, y = 140, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 50px', fontSize: 50, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, Math.max(0, text - 4)), boxSizing: 'border-box' }}>
        <div style={{ opacity: e(f, text, 10), whiteSpace: 'nowrap' }}>
          How many functions <Tex tex="f:\{1,\dots,10\}\to\{1,\dots,10\}" size={size} /> satisfy
        </div>
        <div style={{ opacity: e(f, r1, 10), whiteSpace: 'nowrap', marginTop: 8 }}><Tex tex={R1} size={size + 6} /></div>
        <div style={{ opacity: e(f, r2, 10), whiteSpace: 'nowrap', marginTop: 8 }}><Tex tex={R2} size={size + 6} /></div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard text={L(0, 0.05)} r1={L(1, 0.3)} r2={L(2, 0.3)} />
      <ChoiceRow x={100} y={690} start={(i) => (i < 3 ? L(3, 0.1 + 0.3 * i) : L(4, 0.05 + 0.4 * (i - 3)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const RY = 560;
  const arcsOn = f >= L(2, 0.6);
  const hl = f >= L(2, 0) ? 2 : f >= L(1, 0) ? 1 : 0;
  const a45 = 1 - e(f, L(2, 0.5), 10);
  return (
    <>
      <Rules start={0} hl={hl} y={118} />
      <Stage>
        <MirrorRow f={f} y={RY} chipAt={(n) => 6 + n * 3} lineP={e(f, L(2, 0.5), 14)} arcAt={arcsOn ? (k) => L(2, 0.6) + (k - 1) * 8 : undefined} colorAt={(n) => (arcsOn ? L(2, 0.6) + (pairOf(n, 11) - 1) * 8 : 1e9)} />
        <Curve a={[X10(4), RY - 52]} b={[X10(9), RY - 52]} h={170} p={e(f, L(0, 0.55), 20)} color={GREEN} o={a45} />
        <Curve a={[X10(9), RY + 52]} b={[X10(4), RY + 52]} h={-120} p={e(f, L(1, 0.5), 20)} color={INK} o={a45} />
      </Stage>
      <Words x={960} y={250} w={1500} start={L(0, 0.5)} end={L(1, 0)} size={52} color={C.muted} align="center">each n → one number from 1 to 10</Words>
      <Words x={960} y={250} w={1500} start={L(1, 0.5)} end={L(2, 0.5)} size={52} color={VIO} align="center">use f twice = back home</Words>
      <Words x={960} y={730} w={1500} start={L(2, 0.7)} size={56} color={C.ink} align="center">mirror partners add up to 11</Words>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1140, background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: 46, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...fadeUp(f, 4) }}>
        {variant ? (
          <>
            <div style={{ whiteSpace: 'nowrap' }}>How many <Tex tex="f:\{1,\dots,8\}\to\{1,\dots,8\}" size={50} />?</div>
            <div style={{ whiteSpace: 'nowrap' }}><Tex tex="f(f(n)) = n" size={64} /></div>
            <div style={{ whiteSpace: 'nowrap' }}><Tex tex="f(9-n) = 9-f(n)" size={64} /></div>
            <div style={{ whiteSpace: 'nowrap' }}><Tex tex="f(n) \ne n" size={64} color={VIO} /></div>
          </>
        ) : (
          <>
            <div style={{ whiteSpace: 'nowrap' }}>How many <Tex tex="f:\{1,\dots,10\}\to\{1,\dots,10\}" size={50} />?</div>
            <div style={{ whiteSpace: 'nowrap' }}><Tex tex={R1} size={64} /></div>
            <div style={{ whiteSpace: 'nowrap' }}><Tex tex={R2} size={64} /></div>
          </>
        )}
      </div>
      {!variant && <ChoiceRow x={100} y={690} start={() => 4} size={50} />}
      <Countdown scene={scene} seconds={5} x={1580} y={470} tick={TICK} />
    </>
  );
};

const RY1 = 600;

const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const arcT = (k: number) => L(1, 0.04 + 0.14 * (k - 1));
  const rowO = 1 - e(f, L(3, 0), 10);
  const arcFade = 1 - 0.78 * e(f, L(2, 0), 10);
  const CY = 400;
  const cx = (k: number) => 360 + 300 * (k - 1);
  return (
    <>
      <Rules start={0} hl={f >= L(2, 0) ? 0 : 2} o={1} />
      <Stage>
        <MirrorRow f={f} y={RY1} chipAt={(n) => 4 + n * 2} lineP={e(f, L(0, 0.35), 18)} arcAt={arcT} arcO={arcFade} colorAt={(n) => arcT(pairOf(n, 11))} o={rowO} />
        {rowO > 0.01 && <Curve a={[X10(1), RY1 - 52]} b={[X10(3), RY1 - 52]} h={95} p={e(f, L(2, 0.22), 18)} color={GREEN} o={rowO} />}
        {rowO > 0.01 && <Curve a={[X10(10), RY1 - 52]} b={[X10(8), RY1 - 52]} h={95} p={e(f, L(2, 0.46), 18)} color={GREEN} o={rowO} />}
        {f >= L(3, 0) && range(5).map((i) => <PCard key={i} x={cx(i + 1)} y={CY} a={String(i + 1)} b={String(10 - i)} col={PAIR_COL[i]} o={e(f, L(3, 0.02 + 0.03 * i), 10)} sc={pop(f, L(3, 0.02 + 0.03 * i))} />)}
        {f >= L(3, 0) && <Curve a={[cx(1) + 30, CY - CH / 2 - 8]} b={[cx(3) - 30, CY - CH / 2 - 8]} h={105} p={e(f, L(3, 0.3), 18)} color={GREEN} w={14} />}
      </Stage>
      <Tag x={960} y={760} start={L(1, 0.82)} end={L(2, 0)} color={VIO}>5 pairs</Tag>
      <Tx x={960} y={745} start={L(2, 0.62)} end={L(3, 0)} tex="f(10) = 11 - f(1) = 11 - 3 = 8" size={56} center />
      <Tx x={960} y={590} start={L(3, 0.45)} tex="\{1,10\} \to \{3,8\}" size={84} center />
      <Tag x={960} y={730} start={L(3, 0.7)} color={GREEN} size={52}>f moves whole pairs</Tag>
    </>
  );
};

const Sol1Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const CY = 480;
  const RB = 560;
  const rowO = 1 - e(f, L(2, 0), 10);
  const pic = e(f, L(2, 0.05), 12);
  return (
    <>
      <Rules start={0} hl={1} o={rowO} />
      <Stage>
        <MirrorRow f={f} y={RB} arcAt={() => -100} arcO={0.18} colorAt={() => -1} o={rowO} />
        <Curve a={[X10(1), RB - 52]} b={[X10(3), RB - 52]} h={95} color={GREEN} o={rowO} />
        <Curve a={[X10(10), RB - 52]} b={[X10(8), RB - 52]} h={95} color={GREEN} o={rowO} />
        <Curve a={[X10(3), RB + 52]} b={[X10(1), RB + 52]} h={-80} p={e(f, L(0, 0.4), 18)} color={INK} o={rowO} />
        <Curve a={[X10(8), RB + 52]} b={[X10(10), RB + 52]} h={-80} p={e(f, L(1, 0.45), 18)} color={INK} o={rowO} />
        {pic > 0.01 && (
          <g opacity={pic}>
            <PCard x={480} y={CY} a="2" b="9" col={VIO} />
            <Home x={480} y={CY} p={e(f, L(2, 0.2), 16)} color={VIO} />
            <PCard x={1160} y={CY} a="1" b="10" col={GREEN} />
            <PCard x={1560} y={CY} a="3" b="8" col={ORG} />
            <SwapArc x1={1160} x2={1560} y={CY} h={95} p={e(f, L(2, 0.55), 18)} />
          </g>
        )}
      </Stage>
      <Tx x={110} y={725} start={L(0, 0.35)} end={L(2, 0)} tex="f(f(1)) = 1 \Rightarrow f(3) = 1" size={56} />
      <Tx x={1210} y={725} start={L(1, 0.4)} end={L(2, 0)} tex="f(8) = 10" size={56} />
      <Words x={480} y={600} w={600} start={L(2, 0.25)} size={56} color={VIO} align="center">stays home</Words>
      <Words x={1360} y={600} w={760} start={L(2, 0.6)} size={56} color={VIO} align="center">swaps with ONE other pair</Words>
    </>
  );
};

/** A tiny "chip with a loop" / "double arrow" mini diagram (pair chips). */
const MiniHome: React.FC<{ x: number; y: number; a: string; b: string; start: number; col?: string }> = ({ x, y, a, b, start, col = GREEN }) => {
  const f = useCurrentFrame();
  const o = e(f, start, 10);
  const lp = (cx: number) => {
    const u = unit([cx + 50, y - 150], [cx + 22, y - 54]);
    const hs = 30;
    return <g key={cx}>
      <path d={`M ${cx - 22} ${y - 54} C ${cx - 60} ${y - 150}, ${cx + 60} ${y - 150}, ${cx + 22 - u[0] * hs} ${y - 54 - u[1] * hs}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - e(f, start + 6, 14)} />
      <polygon points={headPts([cx + 22, y - 54], u, hs)} fill={col} stroke={col} strokeWidth={2} strokeLinejoin="round" opacity={e(f, start + 14, 4)} />
    </g>;
  };
  return (
    <g opacity={o}>
      <RChip x={x} y={y} t={a} col={PAIR_COL[0]} />
      <RChip x={x + 240} y={y} t={b} col={PAIR_COL[0]} />
      {lp(x)}
      {lp(x + 240)}
    </g>
  );
};

const Sol1Ways: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const colA = 1040;
  const colB = 1320;
  const colC = 1480;
  const colD = 1760;
  const ty = 540;
  const by = 760;
  const vert = (x: number, from: number, to: number, p: number, color: string, down: boolean) => (
    <Line a={[x + (down ? 24 : -24), from + (to > from ? 52 : -52)]} b={[x + (down ? 24 : -24), to + (to > from ? -52 : 52)]} p={p} color={color} w={9} />
  );
  const diagram = (cxL: number, cxR: number, tl: string, tr: string, bl: string, br: string, chosenAt: number, forcedAt: number, key: string) => (
    <g key={key}>
      <RChip x={cxL} y={ty} t={tl} col={GREEN} />
      <RChip x={cxR} y={ty} t={tr} col={GREEN} />
      <RChip x={cxL} y={by} t={bl} col={ORG} />
      <RChip x={cxR} y={by} t={br} col={ORG} />
      {vert(cxL, ty, by, e(f, chosenAt, 16), GREEN, true)}
      {vert(cxR, ty, by, e(f, forcedAt, 16), GHOST, true)}
      {vert(cxL, by, ty, e(f, forcedAt + 6, 16), GHOST, false)}
      {vert(cxR, by, ty, e(f, forcedAt + 12, 16), GHOST, false)}
    </g>
  );
  return (
    <>
      <Stage>
        {/* left half: one pair */}
        <PCard x={480} y={290} a="1" b="10" col={GREEN} sc={1.15} o={e(f, 6, 10)} />
        <MiniHome x={360} y={540} a="1" b="10" start={L(1, 0.12)} />
        <g opacity={e(f, L(1, 0.45), 10)}>
          <RChip x={360} y={760} t="1" col={GREEN} />
          <RChip x={600} y={760} t="10" col={GREEN} />
          <Line a={[430, 760]} b={[530, 760]} p={e(f, L(1, 0.55), 14)} color={VIO} w={9} tail />
        </g>
        {/* right half: two pairs */}
        {f >= L(2, 0) && <PCard x={1250} y={290} a="1" b="10" col={GREEN} o={e(f, L(2, 0.05), 10)} sc={pop(f, L(2, 0.05))} />}
        {f >= L(2, 0) && <PCard x={1590} y={290} a="3" b="8" col={ORG} o={e(f, L(2, 0.2), 10)} sc={pop(f, L(2, 0.2))} />}
        {f >= L(2, 0) && <SwapArc x1={1250} x2={1590} y={290} h={50} p={e(f, L(2, 0.6), 16)} />}
        {f >= L(3, 0) && <g opacity={e(f, L(3, 0.02), 8)}>{diagram(colA, colB, '1', '10', '3', '8', L(3, 0.08), L(3, 0.5), 'a')}</g>}
        {f >= L(3, 0.2) && <g opacity={e(f, L(3, 0.22), 8)}>{diagram(colC, colD, '1', '10', '8', '3', L(3, 0.28), L(3, 0.5), 'b')}</g>}
      </Stage>
      <Words x={760} y={500} w={300} start={L(1, 0.2)} size={46} color={GREEN}>stay put</Words>
      <Words x={680} y={735} w={300} start={L(1, 0.5)} size={46} color={VIO}>flip</Words>
      <Tag x={800} y={236} start={L(1, 0.9)} color={GREEN} size={46}>2 ways</Tag>
      <Words x={(colA + colB) / 2} y={620} w={200} start={L(3, 0.52)} size={40} color={C.muted} align="center">forced</Words>
      <Words x={(colC + colD) / 2} y={620} w={200} start={L(3, 0.52)} size={40} color={C.muted} align="center">forced</Words>
      <Tag x={1400} y={400} start={L(3, 0.86)} color={GREEN} size={46}>2 ways</Tag>
    </>
  );
};

// ---------- sol1-cases ----------

const CP: Record<number, Pt> = { 1: [200, 340], 2: [440, 340], 3: [680, 340], 4: [320, 560], 5: [680, 560] };
const CS = 0.85;
const TBX = 1000; // table x
const TLW = 230; // label width

const TRow: React.FC<{ y: number; label: string; start: number; color?: string; children: React.ReactNode }> = ({ y, label, start, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: TBX, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: e(f, start, 10) }}>
      <div style={{ width: TLW, fontSize: 42, fontWeight: 800, color }}>{label}</div>
      {children}
    </div>
  );
};
const Seg: React.FC<{ at: number; tex: string; color?: string; size?: number }> = ({ at: s, tex, color, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return <span style={{ opacity: e(f, s, 8), display: 'inline-block', marginRight: 10 }}><Tex tex={tex} size={size} color={color} /></span>;
};

const Sol1Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const caseA = f < L(4, 0); // cases with one swap / none (cards 1..5 all present)
  const oneSwap = f >= L(1, 0.3) && f < L(4, 0);
  const sw = (a: number, b: number, o = 1, p = 1) => <SwapLine a={CP[a]} b={CP[b]} sc={CS} o={o} p={p} />;
  const cardCols = [PAIR_COL[0], PAIR_COL[1], PAIR_COL[2], PAIR_COL[3], PAIR_COL[4]];
  const homeOn = (k: number) => {
    if (f < L(4, 0)) return k === 2 || k === 4 ? 1 - e(f, L(1, 0.3), 8) : 1;
    return k === 5 ? 1 : 0;
  };
  const cardY = (k: number) => CP[k];
  const pickAt = L(5, 0.62);
  const dashO = (f >= L(5, 0.1) ? 1 : 0) * (1 - e(f, pickAt, 8));
  const hl3 = e(f, L(7, 0), 10);
  return (
    <>
      <Stage>
        {range(5).map((i) => (
          <PCard key={i} x={cardY(i + 1)[0]} y={cardY(i + 1)[1]} a={String(i + 1)} b={String(10 - i)} col={cardCols[i]} sc={CS} o={e(f, 4 + i * 3, 8)} />
        ))}
        {range(5).map((i) => (
          <Home key={i} x={cardY(i + 1)[0]} y={cardY(i + 1)[1]} sc={CS} color={cardCols[i]} w={8} p={homeOn(i + 1) > 0 ? (homeOn(i + 1) === 1 && f >= L(0, 0.15 + 0.08 * i) ? e(f, L(0, 0.15 + 0.08 * i), 14) : 0) : 0} o={homeOn(i + 1)} />
        ))}
        {/* 1 swap: {2·9} <-> {4·7} */}
        {oneSwap && sw(2, 4, 1, e(f, L(1, 0.35), 14))}
        {/* 2 swaps: one home pair, {1·10} picks a partner */}
        {f >= L(5, 0.1) && f < pickAt + 2 && (
          <g opacity={dashO}>
            <Curve a={[CP[1][0] + 20, CP[1][1] - 47 - 6]} b={[CP[2][0] - 20, CP[2][1] - 47 - 6]} h={55} dash color={GHOST} w={8} p={e(f, L(5, 0.12), 8)} />
            <Curve a={[CP[1][0] + 40, CP[1][1] - 47 - 6]} b={[CP[3][0] - 40, CP[3][1] - 47 - 6]} h={120} dash color={GHOST} w={8} p={e(f, L(5, 0.22), 8)} />
            <Line a={[CP[1][0] + 30, CP[1][1] + 50]} b={[CP[4][0] - 40, CP[4][1] - 54]} p={e(f, L(5, 0.32), 8)} color={GHOST} w={8} o={1} />
          </g>
        )}
        {f >= pickAt && f >= L(4, 0) && (
          <g>
            <SwapArc x1={CP[1][0]} x2={CP[2][0]} y={CP[1][1]} sc={CS} h={55} p={e(f, pickAt, 14)} color={VIO} />
            {sw(3, 4, 1, e(f, pickAt + 10, 14))}
          </g>
        )}
        {hl3 > 0 && <rect x={TBX - 20} y={528} width={850} height={112} rx={26} fill="none" stroke={OK} strokeWidth={8} opacity={hl3} />}
      </Stage>
      {/* left words */}
      <Words x={450} y={690} w={800} start={L(0, 0.12)} end={L(1, 0.2)} size={46} color={C.muted} align="center">all five pairs stay home</Words>
      <Words x={450} y={690} w={800} start={L(1, 0.2)} end={L(4, 0)} size={46} color={VIO} align="center">two pairs swap, three stay home</Words>
      <Words x={450} y={690} w={800} start={L(4, 0.1)} end={L(5, 0.1)} size={46} color={PINK} align="center">one pair stays home</Words>
      <Words x={450} y={690} w={800} start={L(5, 0.15)} end={L(6, 0)} size={46} color={VIO} align="center">{`3 ways to pick its partner`}</Words>
      <Tx x={450} y={720} start={L(6, 0.55)} end={L(8, 0)} tex="2 \cdot 2 \cdot 2 = 8" size={72} color={VIO} center />
      {/* table */}
      <TRow y={170} label="0 swaps" start={L(0, 0.05)}>
        <Seg at={L(0, 0.05)} tex="2^5" />
        <Seg at={L(0, 0.75)} tex="= 32" color={OK} />
      </TRow>
      <TRow y={330} label="1 swap" start={L(1, 0.05)}>
        <Seg at={L(1, 0.8)} tex="10" />
        <Seg at={L(2, 0.35)} tex="\cdot\, 2 \cdot 2^3" />
        <Seg at={L(3, 0.55)} tex="= 160" color={OK} />
      </TRow>
      <Tx x={TBX + TLW} y={430} start={L(1, 0.3)} end={L(3, 0)} tex="\dfrac{5\cdot 4}{2} = 10" size={56} color={VIO} />
      <TRow y={545} label="2 swaps" start={L(4, 0.05)}>
        <Seg at={L(4, 0.7)} tex="5" />
        <Seg at={L(5, 0.85)} tex="\cdot\, 3" />
        <Seg at={L(6, 0.7)} tex="\cdot\, 8" />
        <Seg at={L(7, 0.6)} tex="= 120" color={OK} />
      </TRow>
      <Words x={TBX} y={720} w={850} start={L(8, 0.3)} size={46} color={RED}>3 swaps need 6 pairs ✗ (only 5)</Words>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tab = 1 - e(f, L(2, 0), 10);
  const rows = (
    <div style={{ position: 'absolute', left: 120, top: 150, opacity: tab }}>
      {[
        ['0 swaps', '2^5 = 32'],
        ['1 swap', '10 \\cdot 2 \\cdot 2^3 = 160'],
        ['2 swaps', '5 \\cdot 3 \\cdot 8 = 120'],
      ].map(([a, b], i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', height: 104, whiteSpace: 'nowrap' }}>
          <div style={{ width: 250, fontSize: 42, fontWeight: 800 }}>{a}</div>
          <Tex tex={b} size={56} />
        </div>
      ))}
    </div>
  );
  return (
    <>
      {rows}
      <div style={{ opacity: tab * e(f, L(0, 0.45), 10), position: 'absolute', left: 120, top: 480, whiteSpace: 'nowrap' }}>
        <Tex tex="32 + 160 + 120" size={72} />
        {f >= L(1, 0.5) && <span style={{ opacity: e(f, L(1, 0.5), 10), marginLeft: 16 }}><Tex tex="= 312" size={72} color={OK} /></span>}
      </div>
      <div style={{ opacity: tab }}>
        <ChoiceRow x={120} y={700} start={() => 0} win={3} winAt={L(1, 0.93)} size={50} />
      </div>
      {tab > 0.02 && <Answer x={1600} y={420} value="312" start={L(1, 0.93)} chime={CHIME} />}
      <div style={{ opacity: 1 - tab, position: 'absolute', inset: 0 }}>
        <NumberLine start={L(2, 0)} q={false} tick312={L(2, 0.25)} />
        <Stage>
          {f >= L(2, 0.55) && <Brace x1={nlX(26)} x2={nlX(312)} y={NL_Y + 90} color={OK} p={e(f, L(2, 0.55), 18)} />}
          {f >= L(2, 0.75) && <Brace x1={nlX(312)} x2={nlX(832)} y={NL_Y + 90} color={RED} p={e(f, L(2, 0.75), 18)} />}
        </Stage>
        <Tx x={(nlX(26) + nlX(312)) / 2} y={NL_Y + 150} start={L(2, 0.6)} tex="312 - 26 = 286" size={52} color={OK} center />
        <Tx x={(nlX(312) + nlX(832)) / 2} y={NL_Y + 150} start={L(2, 0.8)} tex="832 - 312 = 520" size={52} color={RED} center />
      </div>
    </>
  );
};
const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; p: number }> = ({ x1, x2, y, color, p }) => {
  const m = (x1 + x2) / 2;
  return <path d={`M ${x1 + 6} ${y} Q ${x1 + 6} ${y + 26} ${x1 + 40} ${y + 26} H ${m - 28} Q ${m} ${y + 26} ${m} ${y + 46} Q ${m} ${y + 26} ${m + 28} ${y + 26} H ${x2 - 40} Q ${x2 - 6} ${y + 26} ${x2 - 6} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

// ---------- solution 2 ----------

const Sol2Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cy = (k: number) => 215 + 125 * (k - 1);
  const homeP = e(f, L(1, 0.25), 18);
  return (
    <>
      <Stage>
        {range(5).map((i) => <PCard key={i} x={200} y={cy(i + 1)} a={String(i + 1)} b={String(10 - i)} col={PAIR_COL[i]} sc={0.9} o={e(f, 4 + i * 4, 8)} ring={i === 0 ? e(f, L(0, 0.55), 10) : 0} />)}
        {/* branch 1: stays home */}
        {f >= L(1, 0) && <Line a={[360, cy(1)]} b={[560, 270]} p={e(f, L(1, 0.05), 12)} color={GHOST} w={8} />}
        {f >= L(1, 0.1) && <PCard x={700} y={270} a="1" b="10" col={GREEN} sc={0.8} o={e(f, L(1, 0.1), 8)} />}
        {f >= L(1, 0.1) && <Home x={700} y={270} sc={0.8} p={homeP} />}
        {/* branch 2: swaps */}
        {f >= L(2, 0) && <Line a={[360, cy(1) + 20]} b={[560, 520]} p={e(f, L(2, 0.05), 12)} color={GHOST} w={8} />}
        {f >= L(2, 0.1) && <PCard x={700} y={520} a="1" b="10" col={GREEN} sc={0.8} o={e(f, L(2, 0.1), 8)} />}
        {f >= L(2, 0.1) && <PCard x={1010} y={520} a="3" b="8" col={ORG} sc={0.8} o={e(f, L(2, 0.15), 8)} />}
        {f >= L(2, 0.1) && <SwapArc x1={700} x2={1010} y={520} sc={0.8} h={55} p={e(f, L(2, 0.3), 16)} />}
      </Stage>
      <Words x={960} y={250} w={900} start={L(1, 0.1)} size={48} color={GREEN}>{`stays home: 2 ways ×`}</Words>
      <Words x={960} y={308} w={900} start={L(1, 0.25)} size={44} color={C.muted}>{`(ways for the other pairs)`}</Words>
      <Words x={1160} y={470} w={700} start={L(2, 0.25)} size={48} color={VIO}>{`swaps: pick a partner ×`}</Words>
      <Words x={1160} y={528} w={700} start={L(2, 0.4)} size={48} color={VIO}>{`2 ways ×`}</Words>
      <Words x={1160} y={586} w={700} start={L(2, 0.55)} size={44} color={C.muted}>{`(ways for the pairs left)`}</Words>
      <div style={{ position: 'absolute', left: 520, top: 690, display: 'flex', alignItems: 'flex-start', gap: 16, whiteSpace: 'nowrap', opacity: e(f, L(2, 0.75), 12) }}>
                <div style={{ textAlign: 'center' }}><Tex tex="2 \times \text{rest}" size={60} color={GREEN} /><div style={{ fontSize: 40, color: GREEN, fontWeight: 800 }}>home</div></div>
        <Tex tex="+" size={60} />
        <div style={{ textAlign: 'center' }}><Tex tex="\text{partners} \times 2 \times \text{rest}" size={60} color={VIO} /><div style={{ fontSize: 40, color: VIO, fontWeight: 800 }}>swap</div></div>
      </div>
    </>
  );
};

const STRIPS: [string, string][] = [['1234', 'home, home'], ['4231', 'home, home'], ['1324', 'home, home'], ['4321', 'home, home'], ['2143', 'swap'], ['3412', 'swap']];
const Sol2Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const TX = 700;
  const rowsD: [string, string, number, number][] = [
    ['1 pair', '2', L(0, 0.05), 0],
    ['2 pairs', '2 \\cdot 2 + 1 \\cdot 2 = 6', L(0, 0.6), 1],
    ['3 pairs', '2 \\cdot 6 + 2 \\cdot 2 \\cdot 2 = 20', L(1, 0.2), 2],
    ['4 pairs', '2 \\cdot 20 + 3 \\cdot 2 \\cdot 6 = 76', L(2, 0.2), 3],
    ['5 pairs', '2 \\cdot 76 + 4 \\cdot 2 \\cdot 20', L(3, 0.25), 4],
  ];
  return (
    <>
      {STRIPS.map(([s, tag], i) => (
        <div key={s} style={{ position: 'absolute', left: 90, top: 175 + 90 * i, display: 'flex', alignItems: 'center', gap: 20, opacity: e(f, L(0, 0.62 + 0.04 * i), 10), whiteSpace: 'nowrap' }}>
          <div style={{ background: C.card, borderRadius: 18, padding: '6px 24px', fontSize: 52, fontWeight: 900, letterSpacing: 8, border: `4px solid ${i < 4 ? GREEN : VIO}`, color: C.ink }}>{s}</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: i < 4 ? GREEN : VIO, width: 260 }}>{i < 4 ? 'both pairs home' : 'pairs swap'}</div>
        </div>
      ))}
      <Words x={90} y={735} w={560} start={L(0, 0.62)} size={32} color={C.muted}>numbers 1-4: pairs 1·4 and 2·3 (add to 5)</Words>
      <Words x={90} y={118} w={500} start={L(0, 0.62)} size={36} color={C.muted}>f(1) f(2) f(3) f(4)</Words>
      {rowsD.map(([lab, tex, s], i) => (
        <div key={i} style={{ position: 'absolute', left: TX, top: 150 + 104 * i, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: e(f, s, 10), transform: `translateY(${(1 - e(f, s, 10)) * 18}px)` }}>
          <div style={{ width: 200, fontSize: 42, fontWeight: 800, color: VIO }}>{lab}</div>
          <Tex tex={tex} size={56} />
          
        </div>
      ))}
      <div style={{ position: 'absolute', left: TX + 200, top: 690, whiteSpace: 'nowrap', opacity: e(f, L(4, 0.1), 10) }}><Tex tex="= 152 + 160 = 312" size={62} color={OK} /></div>
      <Tag x={1250} y={772} start={L(5, 0.55)} color={VIO} size={40}>big set → one quick step per pair</Tag>
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ x: number; y: number; letter: string; start: number; h?: number; children: React.ReactNode }> = ({ x, y, letter, start, h = 290, children }) => {
  const f = useCurrentFrame();
  const p = e(f, start, 10);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: h, background: '#fff5f5', border: `5px solid ${RED}`, borderRadius: 28, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, boxShadow: '0 6px 22px rgba(239,67,67,0.10)' }}>
      <div style={{ position: 'absolute', left: 22, top: 18, width: 70, height: 70, borderRadius: '50%', background: RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const col = (n: string, lab: string, s: number) => (
    <div style={{ textAlign: 'center', opacity: e(f, s, 10), width: 190 }}>
      <Tex tex={n} size={72} color={RED} />
      <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>{lab}</div>
    </div>
  );
  return (
    <>
      <TrapCard x={50} y={130} letter="A" start={L(0, 0.02)}>
        <div style={{ position: 'absolute', left: 120, top: 14 }}><Tex tex="26" size={80} color={RED} /></div>
        <div style={{ position: 'absolute', left: 60, top: 120, display: 'flex', alignItems: 'flex-start', gap: 4 }}>
          {col('1', '0 swaps', L(0, 0.35))}
          <div style={{ opacity: e(f, L(0, 0.45), 10), paddingTop: 6 }}><Tex tex="+" size={64} /></div>
          {col('10', '1 swap', L(0, 0.5))}
          <div style={{ opacity: e(f, L(0, 0.6), 10), paddingTop: 6 }}><Tex tex="+" size={64} /></div>
          {col('15', '2 swaps', L(0, 0.65))}
        </div>
        <Tag x={680} y={40} start={L(0, 0.8)} color={RED} size={36}>no choices inside</Tag>
      </TrapCard>
      <TrapCard x={990} y={130} letter="B" start={L(1, 0.02)}>
        <div style={{ position: 'absolute', left: 120, top: 14 }}><Tex tex="81" size={80} color={RED} /></div>
        <div style={{ position: 'absolute', left: 36, top: 130, opacity: e(f, L(1, 0.4), 10), whiteSpace: 'nowrap' }}><Tex tex="1 + 10\cdot 2 + 15\cdot 2\cdot 2" size={50} /></div>
        <div style={{ position: 'absolute', left: 36, top: 200, opacity: e(f, L(1, 0.7), 10), whiteSpace: 'nowrap' }}><Tex tex="= 1 + 20 + 60" size={56} color={RED} /></div>
        <Tag x={680} y={40} start={L(1, 0.8)} color={RED} size={36}>home pairs ×1 ✗</Tag>
      </TrapCard>
      <TrapCard x={50} y={450} letter="C" start={L(2, 0.02)}>
        <div style={{ position: 'absolute', left: 120, top: 14 }}><Tex tex="142" size={80} color={RED} /></div>
        <div style={{ position: 'absolute', left: 36, top: 130, opacity: e(f, L(2, 0.4), 10), whiteSpace: 'nowrap' }}><Tex tex="32 + 10\cdot 8 + 15\cdot 2" size={50} /></div>
        <div style={{ position: 'absolute', left: 36, top: 200, opacity: e(f, L(2, 0.7), 10), whiteSpace: 'nowrap' }}><Tex tex="= 32 + 80 + 30" size={56} color={RED} /></div>
        <Tag x={680} y={40} start={L(2, 0.8)} color={RED} size={36}>swaps ×1 ✗</Tag>
      </TrapCard>
      <TrapCard x={990} y={450} letter="E" h={330} start={L(3, 0.02)}>
        <div style={{ position: 'absolute', left: 120, top: 14 }}><Tex tex="832" size={80} color={RED} /></div>
        <div style={{ position: 'absolute', left: 36, top: 100, opacity: e(f, L(3, 0.5), 10), whiteSpace: 'nowrap' }}><Tex tex="2^5 \cdot 26 = 32 \cdot 26" size={52} /></div>
      </TrapCard>
      <Stage>
        {f >= L(4, 0) && (
          <g opacity={e(f, L(4, 0.05), 10)}>
            <PCard x={1120} y={715} a="1" b="10" col={GREEN} sc={0.5} />
            <PCard x={1290} y={715} a="3" b="8" col={ORG} sc={0.5} />
            <SwapArc x1={1120} x2={1290} y={715} sc={0.5} h={22} p={e(f, L(4, 0.2), 14)} w={6} />
          </g>
        )}
      </Stage>
      <Words x={1380} y={690} w={480} start={L(4, 0.35)} size={40} color={RED}>2 ways, not 2 × 2 = 4</Words>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const RYV = 770;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, background: C.card, borderRadius: 32, padding: '16px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...fadeUp(f, 0) }}>
        <div style={{ opacity: e(f, L(0, 0.2), 10), whiteSpace: 'nowrap', fontSize: 56, fontWeight: 700 }}>
          Now <Tex tex="f:\{1,\dots,8\}\to\{1,\dots,8\}" size={64} />
        </div>
        <div style={{ opacity: e(f, L(0, 0.55), 10), whiteSpace: 'nowrap', display: 'flex', gap: 80 }}>
          <Tex tex="f(f(n)) = n" size={64} />
          <Tex tex="f(9-n) = 9-f(n)" size={64} />
        </div>
        <div style={{ opacity: e(f, L(1, 0.35), 10), whiteSpace: 'nowrap' }}><Tex tex="f(n) \ne n" size={64} color={VIO} /></div>
      </div>
      <Stage>
        <MirrorRow f={f} y={RYV} N={8} xf={X8} tot={9} chipAt={(n) => 4 + n * 2} lineP={e(f, L(0, 0.5), 16)} arcAt={(k) => L(0, 0.6) + 8 * (k - 1)} colorAt={(n) => L(0, 0.6) + 8 * (pairOf(n, 9) - 1)} />
      </Stage>
    </>
  );
};

const VariantAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const TX = 1000;
  return (
    <>
      <Stage>
        <MiniHome x={300} y={330} a="1" b="8" start={L(0, 0.15)} />
        <Cross x={600} y={250} start={L(0, 0.5)} r={34} />
        <g opacity={e(f, L(0, 0.55), 10)}>
          <RChip x={300} y={640} t="1" col={GREEN} />
          <RChip x={540} y={640} t="8" col={GREEN} />
          <Line a={[370, 640]} b={[470, 640]} p={e(f, L(0, 0.6), 14)} color={VIO} w={9} tail />
        </g>
        <Tick x={640} y={575} start={L(0, 0.75)} r={34} />
      </Stage>
      <Words x={700} y={300} w={300} start={L(0, 0.3)} size={46} color={RED}>stay put</Words>
      <Words x={680} y={612} w={300} start={L(0, 0.6)} size={46} color={VIO}>flip</Words>
      <Tag x={430} y={110} start={L(0, 0.85)} color={GREEN} size={46}>1 way</Tag>
      <TRow2 y={170} label="0 swaps" tex="1" start={L(1, 0.15)} />
      <TRow2 y={330} label="1 swap" tex="6 \cdot 2 = 12" start={L(1, 0.5)} />
      <Words x={1000} y={420} w={880} start={L(1, 0.75)} size={32} color={C.muted}>{`4·3/2 = 6 pairs · swaps always move: still 2 ways`}</Words>
      <TRow2 y={490} label="2 swaps" tex="3 \cdot 2 \cdot 2 = 12" start={L(2, 0.35)} />
      <div style={{ position: 'absolute', left: 980, top: 655, whiteSpace: 'nowrap', opacity: e(f, L(3, 0.2), 10) }}><Tex tex="1 + 12 + 12 = 25" size={66} color={OK} /></div>
      <Answer x={1760} y={720} value="25" start={L(3, 0.93)} chime={CHIME} />
    </>
  );
};
const TRow2: React.FC<{ y: number; label: string; tex: string; start: number }> = ({ y, label, tex, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: e(f, start, 10), transform: `translateY(${(1 - e(f, start, 10)) * 18}px)` }}>
      <div style={{ width: 250, fontSize: 42, fontWeight: 800, color: VIO }}>{label}</div>
      <Tex tex={tex} size={62} />
    </div>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const CYR = 500;
  const xs = [360, 660, 960, 1260, 1560];
  return (
    <>
      <Panel x={160} y={130} w={1600} h={140} start={L(0, 0.05)} border={GREEN} />
      <Words x={960} y={160} w={1560} start={L(0, 0.1)} size={64} color={C.ink} weight={900} align="center">First: what does f do to the pairs?</Words>
      <Stage>
        {range(5).map((i) => <PCard key={i} x={xs[i]} y={CYR} a={String(i + 1)} b={String(10 - i)} col={PAIR_COL[i]} o={e(f, 6 + i * 3, 8)} />)}
        {[0, 2, 4].map((i) => <Home key={i} x={xs[i]} y={CYR} p={e(f, L(0, 0.35 + 0.1 * i), 16)} color={PAIR_COL[i]} />)}
        <SwapArc x1={xs[1]} x2={xs[3]} y={CYR} h={150} p={e(f, L(0, 0.65), 18)} />
      </Stage>
      {f >= L(1, 0) && <Panel x={160} y={130} w={1600} h={140} start={L(1, 0)} border={VIO} bg="#f6f7fb" />}
      <Words x={960} y={160} w={1560} start={L(1, 0.05)} size={58} color={C.ink} weight={900} align="center">Then: choices inside each pair, and between swaps</Words>
      <Tag x={xs[0]} y={610} start={L(1, 0.3)} color={GREEN} size={46}>2 ways</Tag>
      <Tag x={xs[2]} y={610} start={L(1, 0.4)} color={ORG} size={46}>2 ways</Tag>
      <Tag x={xs[4]} y={610} start={L(1, 0.5)} color={PINK} size={46}>2 ways</Tag>
      <Tag x={960} y={720} start={L(1, 0.65)} color={VIO} size={46}>2 ways for the swap</Tag>
      <SignOff start={L(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-pairs': Sol1Pairs,
  'sol1-back': Sol1Back,
  'sol1-ways': Sol1Ways,
  'sol1-cases': Sol1Cases,
  'sol1-answer': Sol1Answer,
  'sol2-idea': Sol2Idea,
  'sol2-table': Sol2Table,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the two rules over the mirror row (chips 1-10, nested partner arcs). No 312, no choices, no example arrows.
const TX = (n: number) => 36 + 65.3 * (n - 1);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<><span style={{ color: VIO }}>2 Rules,</span></>, <span style={{ fontSize: 84 }}>10 Numbers</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <div style={{ whiteSpace: 'nowrap', lineHeight: 1.15 }}><Tex tex="f(f(n)) = n" size={58} /></div>
      <div style={{ whiteSpace: 'nowrap', lineHeight: 1.15 }}><Tex tex="f(11-n) = 11-f(n)" size={58} /></div>
      <svg viewBox="0 0 660 330" style={{ width: '100%', height: 330 }}>
        <line x1={330} y1={24} x2={330} y2={300} stroke={GHOST} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />
        {range(5).map((i) => {
          const k = i + 1;
          return <Curve key={k} a={[TX(k), 218]} b={[TX(11 - k), 218]} h={22 + 0.2 * (TX(11 - k) - TX(k))} color={PAIR_COL[i]} w={11} head={false} />;
        })}
        {range(10).map((i) => <RChip key={i} x={TX(i + 1)} y={262} t={String(i + 1)} col={pcol(i + 1)} r={29} fs={36} />)}
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
