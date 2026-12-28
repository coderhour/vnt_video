import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Mark, Text, Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-rights-before-the-first-up';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GOLD = '#f59e0b';
const GOLD_D = '#c97f06';
const BLU = '#3b82f6';
const BLU_D = '#2563c9';
const PUR = '#7b61ff';
const PUR_D = '#5a43d6';
const PALE = '#dbe3ee';
const PALE_B = '#9aa7b8';
const GRN = '#0cc281';
const GREEN_T = '#119c47';
const REDT = '#ef4343';
const RED = '#c62828';
const GREY = '#b5bac6';
const INK = '#333333';
const VIO_T = '#5b3fe0';

const pulse = (f: number, a: number, d = 24) => Math.sin(Math.PI * Math.max(0, Math.min(1, (f - a) / d)));
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame where word `w` (nth occurrence) is spoken in line i; throws when it isn't there. */
const wf = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const hits = WS(s, i).filter(([x]) => x === w.toLowerCase());
  if (hits.length <= nth) throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
  return s.lines[i].from + hits[nth][1] + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- grid + paths ----------
type Pt = [number, number];
const corners = (p: string): Pt[] => {
  let x = 0;
  let y = 0;
  const o: Pt[] = [[0, 0]];
  for (const c of p) {
    if (c === 'R') x++;
    else y++;
    o.push([x, y]);
  }
  return o;
};
const SAMPLE = 'RURRRUURR';
const SWAPPED = 'RRRURUURR';

type Hi = { a: Pt; b: Pt; at: number; off?: number; color?: string };
type GridProps = { ox: number; oy: number; u: number; cols: number; rows: number; path?: string; prog?: number; ghost?: string; ghostOp?: number; op?: number; stepOp?: (k: number) => number; hi?: Hi[]; lw?: number; endAt?: number; runner?: boolean; labels?: boolean };
const GridV: React.FC<GridProps> = ({ ox, oy, u, cols, rows, path, prog = 0, ghost, ghostOp = 0.3, op = 1, stepOp, hi = [], lw = 14, endAt = 0, runner = true, labels = false }) => {
  const f = useCurrentFrame();
  const P = ([x, y]: Pt): Pt => [ox + u * x, oy - u * y];
  const col = (p: string, k: number) => (p[k - 1] === 'R' ? BLU : GOLD);
  const line = (p: string, key: string, pr: number, o: (k: number) => number) =>
    corners(p).slice(1).map((c, i) => {
      const k = i + 1;
      const t = Math.max(0, Math.min(1, pr - (k - 1)));
      if (t <= 0) return null;
      const [x0, y0] = P(corners(p)[i]);
      const [x1, y1] = P(c);
      return <line key={`${key}${k}`} x1={x0} y1={y0} x2={x0 + (x1 - x0) * t} y2={y0 + (y1 - y0) * t} stroke={col(p, k)} strokeWidth={lw} strokeLinecap="round" opacity={o(k)} />;
    });
  const cur = (() => {
    if (!path) return P([0, 0]);
    const cs = corners(path);
    const k = Math.min(cs.length - 1, Math.floor(prog));
    const t = Math.min(1, prog - k);
    const [x0, y0] = P(cs[k]);
    const [x1, y1] = P(cs[Math.min(cs.length - 1, k + 1)]);
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t] as Pt;
  })();
  const e0 = P([0, 0]);
  const e1 = P([cols, rows]);
  return (
    <>
      <Stage>
        <g opacity={op}>
          {range(cols + 1).map((i) => <line key={`v${i}`} x1={ox + u * i} x2={ox + u * i} y1={oy} y2={oy - u * rows} stroke="#dfe4ee" strokeWidth={3} />)}
          {range(rows + 1).map((i) => <line key={`h${i}`} y1={oy - u * i} y2={oy - u * i} x1={ox} x2={ox + u * cols} stroke="#dfe4ee" strokeWidth={3} />)}
          {ghost && <g opacity={ghostOp}>{line(ghost, 'g', 99, () => 1)}</g>}
          {hi.map((h, i) => {
            const p = ease(f, h.at, 12) * (h.off ? 1 - ease(f, h.off, 10) : 1);
            if (p <= 0) return null;
            const [x0, y0] = P(h.a);
            const [x1, y1] = P(h.b);
            const c = h.color ?? GRN;
            if (x0 === x1 && y0 === y1) return <circle key={i} cx={x0} cy={y0} r={lw * 1.7} fill="none" stroke={c} strokeWidth={8} opacity={p} />;
            return <line key={i} x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={c} strokeWidth={lw + 24} strokeLinecap="round" opacity={0.5 * p} />;
          })}
          {path && line(path, 'p', prog, stepOp ?? (() => 1))}
          <circle cx={e0[0]} cy={e0[1]} r={13} fill={INK} opacity={ease(f, endAt, 8)} />
          <circle cx={e1[0]} cy={e1[1]} r={13} fill={PUR} opacity={ease(f, endAt, 8)} />
          {path && runner && prog > 0 && prog < 99 && <circle cx={cur[0]} cy={cur[1]} r={lw * 1.1} fill="#fff" stroke={PUR} strokeWidth={7} />}
        </g>
      </Stage>
      {labels && (
        <div style={{ opacity: ease(f, endAt, 8) * op }}>
          <Text x={ox - 190} y={oy - 31} w={170} size={48} weight={800} color={C.muted} align="left" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{`(0, 0)`}</Text>
          <Text x={e1[0] - 100} y={e1[1] - 84} w={200} size={48} weight={800} color={VIO_T} align="left" style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>{`(${cols}, ${rows})`}</Text>
        </div>
      )}
    </>
  );
};

/** An arrow from a to b (pixels) with a head. */
const Arrow: React.FC<{ a: Pt; b: Pt; color: string; op?: number; w?: number }> = ({ a, b, color, op = 1, w = 10 }) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hl = 3 * w;
  const p1: Pt = [b[0] - hl * Math.cos(ang - 0.45), b[1] - hl * Math.sin(ang - 0.45)];
  const p2: Pt = [b[0] - hl * Math.cos(ang + 0.45), b[1] - hl * Math.sin(ang + 0.45)];
  return (
    <g opacity={op}>
      <line x1={a[0]} y1={a[1]} x2={b[0] - 2 * w * Math.cos(ang)} y2={b[1] - 2 * w * Math.sin(ang)} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${b[0]},${b[1]} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />
    </g>
  );
};

// ---------- tiles ----------
type TK = 'R' | 'U' | 'P' | 'N';
const TCOL: Record<TK, { bg: string; bd: string; fg: string }> = {
  R: { bg: BLU, bd: BLU_D, fg: '#fff' },
  U: { bg: GOLD, bd: GOLD_D, fg: '#4a2f00' },
  P: { bg: PUR, bd: PUR_D, fg: '#fff' },
  N: { bg: PALE, bd: PALE_B, fg: '#5b6577' },
};
type TileP = { cx: number; cy: number; ch: 'R' | 'U'; col?: TK; w?: number; h?: number; fs?: number; ring?: string; op?: number; sc?: number; z?: number };
const Tile: React.FC<TileP> = ({ cx, cy, ch, col, w = 108, h = 90, fs = 56, ring, op = 1, sc = 1, z }) => {
  if (op <= 0.01) return null;
  const c = TCOL[col ?? ch];
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', background: c.bg, border: `5px solid ${c.bd}`, borderRadius: 18, opacity: op, transform: `scale(${sc})`, boxShadow: ring ? `0 0 0 8px ${ring}` : undefined, zIndex: z, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: c.fg, lineHeight: 1 }}>{ch}</div>
  );
};
const SX = (k: number) => 480 + 120 * (k - 1);
const TY = 690;
type St = Partial<Omit<TileP, 'cx' | 'ch'>> & { x?: number; dy?: number };
const Row: React.FC<{ str: string; cy?: number; st?: (k: number, f: number) => St }> = ({ str, cy = TY, st }) => {
  const f = useCurrentFrame();
  return (
    <>
      {str.split('').map((ch, i) => {
        const k = i + 1;
        const m = st ? st(k, f) : {};
        const { x, dy, ...rest } = m;
        return <Tile key={k} cx={x ?? SX(k)} cy={cy + (dy ?? 0)} ch={ch === 'R' ? 'R' : 'U'} {...rest} />;
      })}
    </>
  );
};

const Brackets: React.FC<{ spans: [number, number][]; y: number; at: number[]; vals?: string[]; vAt?: number[]; colors?: string[]; op?: number; ops?: number[]; vSize?: number; vGap?: number }> = ({ spans, y, at: a, vals, vAt, colors, op = 1, ops, vSize = 56, vGap = 6 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {spans.map(([x1, x2], g) => {
          const p = ease(f, a[g], 12) * (ops?.[g] ?? 1) * op;
          if (p <= 0) return null;
          return <path key={g} d={`M${x1} ${y - 14} V${y} H${x2} V${y - 14}`} stroke={colors?.[g] ?? INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />;
        })}
      </Stage>
      {vals && spans.map(([x1, x2], g) => (
        <div key={g} style={{ opacity: (ops?.[g] ?? 1) * op }}>
          <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 100, top: y + vGap, width: 200, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, vAt?.[g] ?? a[g], 10) }}>
            <Tex tex={vals[g]} size={vSize} color={colors?.[g] ?? INK} />
          </div>
        </div>
      ))}
    </>
  );
};
const spanOf = (a: number, b: number): [number, number] => [SX(a) - 54, SX(b) + 54];
const CARET = (k: number): [number, number] => [SX(k) + 60 - 30, SX(k) + 60 + 30];
const SPANS: [number, number][] = [spanOf(1, 1), spanOf(3, 5), CARET(6), spanOf(8, 9)];
const SPANS_SW: [number, number][] = [spanOf(1, 3), spanOf(5, 5), CARET(6), spanOf(8, 9)];

// ---------- small UI ----------
const TX: React.FC<{ x: number; y: number; at: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, at: a, tex, size = 56, color, style }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}><Tex tex={tex} size={size} color={color} /></div>;
};
/** Centred maths line. */
const TC: React.FC<{ y: number; at: number; tex: string; size?: number; color?: string; cx?: number; op?: number }> = ({ y, at: a, tex, size = 64, color, cx = 960, op = 1 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: cx - 900, top: y, width: 1800, textAlign: 'center', whiteSpace: 'nowrap', opacity: op * ease(f, a, 12) }}><Tex tex={tex} size={size} color={color} /></div>;
};
const LB: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, at: a, size = 48, color = C.muted, w = 700, align = 'left', children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={800} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12) }}>{children}</Text>;
};
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; at: number; bg?: string; color?: string; border?: string; size?: number; op?: number; children: React.ReactNode }> = ({ x, y, w, h = 76, at: a, bg = C.violet, color = '#fff', border, size = 48, op = 1, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', background: bg, color, borderRadius: 28, fontSize: size, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.08, s)})`, whiteSpace: 'nowrap', opacity: op }}>{children}</div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const CheckMark: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at: a, size = 70 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, opacity: ease(f, a, 8) }}>
      <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};
/** Sans-serif words with maths pieces inline, centred, fading in at `at` (never \text{} in KaTeX: it is serif). */
const Mix: React.FC<{ y: number; at: number; items: (string | { t: string })[]; cx?: number; size?: number; color?: string; op?: number }> = ({ y, at: a, items, cx = 960, size = 56, color = C.ink, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 900, top: y, width: 1800, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: op * ease(f, a, 12) }}>
      {items.map((it, i) => (typeof it === 'string' ? <span key={i}>{it}</span> : <Tex key={i} tex={it.t} size={size} color={color} />))}
    </div>
  );
};
/** Maths parts on one baseline, each fading in when its words are spoken; `badge` parts are the green result pill. */
type Part = { t: string; a: number; color?: string; badge?: boolean };
const Parts: React.FC<{ y: number; parts: Part[]; cx?: number; size?: number; op?: number }> = ({ y, parts, cx = 960, size = 68, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 900, top: y, width: 1800, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', opacity: op }}>
      {parts.map((p, i) =>
        p.badge ? (
          <div key={i} style={{ padding: '14px 30px', borderRadius: 30, background: C.green, color: '#fff', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', opacity: f >= p.a ? 1 : 0, transform: `scale(${f >= p.a ? Math.min(1.06, pop(f, p.a)) : 0.01})` }}><Tex tex={p.t} size={size} color="#fff" /></div>
        ) : (
          <div key={i} style={fadeUp(f, p.a, 12)}><Tex tex={p.t} size={size} color={p.color} /></div>
        ),
      )}
    </div>
  );
};

// ---------- the question card + choices ----------
const CHOICES = ['1', '\\dfrac65', '\\dfrac32', '2', '3'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulseAt?: (i: number) => number }> = ({ x, y, start, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 12, background: C.card, color: C.ink, borderRadius: 18, padding: '12px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + (pulseAt ? 0.1 * pulse(f, pulseAt(i), 22) : 0)})` }}>
          <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={56} />
        </div>
      ))}
    </div>
  );
};
const QCard: React.FC<{ text: React.ReactNode }> = ({ text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 122, width: 1800, height: 224, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', padding: '16px 36px', fontSize: 48, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, 0, 8) }}>{text}</div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const sh = wf(s, 0, 'shuffled');
  const slot = (k: number) => ((k - 1) * 4) % 9 + 1;
  return (
    <>
      <GridV ox={220} oy={560} u={120} cols={6} rows={3} endAt={2} labels />
      {range(9).map((i) => {
        const k = i + 1;
        const ch = SAMPLE[i] === 'R' ? 'R' : 'U';
        const appear = ch === 'R' ? wf(s, 0, 'six') + 2 + k : wf(s, 0, 'three') + 2 + k;
        const mv = ease(f, sh + k * 3, 40);
        const x = SX(slot(k)) + (SX(k) - SX(slot(k))) * mv;
        return <Tile key={k} cx={x} cy={TY - 50 * Math.sin(Math.PI * mv)} ch={ch} op={ease(f, appear, 8)} />;
      })}
      <div style={{ opacity: ease(f, wf(s, 1, 'rights'), 8) }}>
        <Stage>
          <Arrow a={[220, 560]} b={[350, 560]} color={BLU} op={0.45} />
          <Arrow a={[220, 560]} b={[220, 430]} color={GOLD} op={ease(f, wf(s, 1, 'up'), 8) * 0.55} />
        </Stage>
      </div>
      <Text x={262} y={430} w={120} size={110} weight={900} color={C.violet} style={fadeUp(f, wf(s, 1, 'first'))}>?</Text>
      <Text x={1040} y={290} w={760} size={84} weight={900} color={VIO_T} style={fadeUp(f, at(s, 1, 0))}>Guess now!</Text>
    </>
  );
};

const QTEXT = (s: Scene, f: number) => {
  const L = (i: number, t = 0) => at(s, i, t);
  void f;
  const P: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
    const ff = useCurrentFrame();
    const on = ease(ff, L(from, 0), 8) * (1 - ease(ff, L(to + 1, 0), 8));
    return <div style={{ margin: '0 -16px', padding: '4px 16px', borderRadius: 16, background: `rgba(123,97,255,${0.13 * on})`, boxShadow: `inset 6px 0 0 rgba(123,97,255,${on})` }}>{children}</div>;
  };
  return (
    <>
      <P from={0} to={0}>A path from <Mark on={wf(s, 0, 'zero', 0)}>(0, 0)</Mark> to <Mark on={wf(s, 0, 'six')}>(6, 3)</Mark> is chosen at random.</P>
      <P from={1} to={1}>Each step moves <Mark on={wf(s, 1, 'right')}>1 unit right</Mark> or <Mark on={wf(s, 1, 'up')}>1 unit up</Mark>. All such paths are equally likely.</P>
      <P from={2} to={2}>What is the <Mark on={wf(s, 2, 'expected')}>expected number</Mark> of <Mark on={wf(s, 2, 'right')}>right steps before the first up step</Mark>?</P>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const ox = 1300;
  const oy = 450;
  const u = 80;
  const rp = (a: number) => pulse(f, a, 30);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 122, width: 1020, height: 460, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '22px 36px', display: 'flex', flexDirection: 'column', gap: 16, fontSize: 48, fontWeight: 700, lineHeight: 1.25 }}>
        {QTEXT(s, f)}
      </div>
      <GridV ox={ox} oy={oy} u={u} cols={6} rows={3} endAt={0} labels />
      <Stage>
        <circle cx={ox} cy={oy} r={22 + 14 * rp(wf(s, 0, 'zero'))} fill="none" stroke={PUR} strokeWidth={7} opacity={rp(wf(s, 0, 'zero')) > 0.01 ? 1 : 0} />
        <circle cx={ox + 6 * u} cy={oy - 3 * u} r={22 + 14 * rp(wf(s, 0, 'six'))} fill="none" stroke={PUR} strokeWidth={7} opacity={rp(wf(s, 0, 'six')) > 0.01 ? 1 : 0} />
        <Arrow a={[ox, oy]} b={[ox + u, oy]} color={BLU} op={ease(f, wf(s, 1, 'right'), 8)} w={14} />
        <Arrow a={[ox, oy]} b={[ox, oy - u]} color={GOLD} op={ease(f, wf(s, 1, 'up'), 8)} w={14} />
      </Stage>
      <Chip x={1330} y={500} w={420} at={wf(s, 1, 'equally')} bg={C.card} color={C.ink} border={GREY}>equally likely</Chip>
      <ChoiceRow x={80} y={620} start={() => -10} pulseAt={(i) => [wf(s, 3, 'a'), wf(s, 3, 'b'), wf(s, 3, 'c'), wf(s, 4, 'd'), wf(s, 4, 'e')][i]} />
    </>
  );
};
const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const oy = 770;
  const u = 70;
  const progL = interpolate(f, [wf(s, 1, 'starts'), wf(s, 1, 'rights', 0, 12), wf(s, 1, 'so'), wf(s, 1, 'so', 0, 50)], [0, 5, 5, 9], clamp);
  const progR = interpolate(f, [wf(s, 1, 'that'), wf(s, 1, 'up', 0, 4), wf(s, 1, 'once', 0, 6), wf(s, 1, 'once', 0, 50)], [0, 0, 1, 9], clamp);
  return (
    <>
      <QCard text={QV} />
      <ChoiceRow x={80} y={372} start={() => 4} />
      <Text x={1230} y={540} w={640} size={52} weight={900} color={VIO_T} style={fadeUp(f, wf(s, 0, 'average', 0, -10))}>expected = average over all paths</Text>
      <div style={{ opacity: ease(f, L(1, 0), 8) }}>
        <GridV ox={100} oy={oy} u={u} cols={6} rows={3} path="RRRRRUURU" prog={progL} runner={false} />
        <Text x={310} y={oy + 8} w={480} size={52} weight={900} color={GREEN_T} align="center" style={{ textAlign: 'center', ...fadeUp(f, wf(s, 1, 'five', 1)) }}>count 5</Text>
      </div>
      <div style={{ opacity: ease(f, wf(s, 1, 'that', 0, -6), 8) }}>
        <GridV ox={680} oy={oy} u={u} cols={6} rows={3} path="URRURRRUR" prog={progR} runner={false} />
        <Text x={890} y={oy + 8} w={480} size={52} weight={900} color={GREEN_T} align="center" style={{ textAlign: 'center', ...fadeUp(f, wf(s, 1, 'zero')) }}>count 0</Text>
      </div>
      <Chip x={1230} y={690} w={470} h={70} at={wf(s, 2, 'six')} bg={BLU} size={48}>6 right steps</Chip>
      <Chip x={1230} y={770} w={470} h={70} at={wf(s, 2, 'three')} bg={GOLD} color="#4a2f00" size={48}>3 up steps</Chip>
    </>
  );
};

const makePause = (qtext: React.ReactNode, choices: boolean, cols: number, rows: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const u = rows > 3 ? 55 : 66;
  const oy = 830;
  return (
    <>
      <QCard text={qtext} />
      {choices && <ChoiceRow x={80} y={372} start={() => 6} />}
      <GridV ox={rows > 3 ? 260 : 220} oy={oy} u={u} cols={cols} rows={rows} endAt={4} labels />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.72)', transformOrigin: '1500px 480px' }}>
        <Countdown scene={scene} seconds={5} x={1500} y={740} tick={TICK} />
      </div>
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

// ---- solution 1 ----
const Sol1Gaps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t0 = wf(s, 0, 'take');
  const prog = (f - t0) / 10;
  const bAt = [wf(s, 2, 'one'), wf(s, 2, 'two'), wf(s, 2, 'ups'), wf(s, 2, 'one', 1)];
  const nG = bAt.filter((a) => f >= a).length;
  const vAt = [wf(s, 3, 'one'), wf(s, 3, 'three'), wf(s, 3, 'zero'), wf(s, 3, 'two')];
  const only1 = wf(s, 5, 'first');
  const dim = ease(f, only1, 10);
  const upAt = wf(s, 1, 'up');
  const hi: Hi[] = [
    { a: [0, 0], b: [1, 0], at: vAt[0], off: undefined },
    { a: [1, 1], b: [4, 1], at: vAt[1], off: only1 },
    { a: [4, 2], b: [4, 2], at: vAt[2], off: only1 },
    { a: [4, 3], b: [6, 3], at: vAt[3], off: only1 },
  ];
  return (
    <>
      <GridV ox={220} oy={560} u={120} cols={6} rows={3} path={SAMPLE} prog={Math.max(0, prog)} endAt={0} labels hi={hi} stepOp={() => 1} />
      <Row str={SAMPLE} st={(k, ff) => {
        const a = t0 + (k - 1) * 10;
        const isU = SAMPLE[k - 1] === 'U';
        const d = ease(ff, a, 8);
        const up = isU && ff >= upAt;
        return { op: d * (k === 1 ? 1 : 1 - 0.7 * dim), dy: -90 * (1 - d), col: isU && !up ? 'N' : undefined, sc: up ? 1.12 : 1, ring: k === 1 && dim > 0.5 ? GRN : undefined };
      }} />
      <Brackets spans={SPANS} y={762} at={bAt} vals={['1', '3', '0', '2']} vAt={vAt} ops={[1, 1 - 0.7 * dim, 1 - 0.7 * dim, 1 - 0.7 * dim]} />
      {nG > 0 && <Chip x={1300} y={200} w={380} at={bAt[0]} bg={C.card} color={C.ink} border={nG === 4 ? C.violet : GREY} size={52}>{nG} {nG === 1 ? 'gap' : 'gaps'}</Chip>}
      <Chip x={1040} y={320} w={460} at={wf(s, 3, 'empty')} bg={C.violetSoft} color={VIO_T} border={C.violet} op={1 - ease(f, at(s, 5, 0), 8)}>empty is OK</Chip>
      <Parts y={410} cx={1450} size={64} parts={[{ t: '1+3+0+2', a: at(s, 4, 0.05) }, { t: '=6', a: wf(s, 4, 'six'), color: GREEN_T }]} />
      <Chip x={1090} y={535} w={720} at={wf(s, 5, 'first', 0, 4)} bg={C.card} color={C.ink} border={GRN}>we want the first gap</Chip>
    </>
  );
};

const TINY: { s: string; g: [number, number, number] }[] = [
  { s: 'UURR', g: [0, 0, 2] },
  { s: 'URUR', g: [0, 1, 1] },
  { s: 'URRU', g: [0, 2, 0] },
  { s: 'RUUR', g: [1, 0, 1] },
  { s: 'RURU', g: [1, 1, 0] },
  { s: 'RRUU', g: [2, 0, 0] },
];
const Sol1Tiny: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const gone = ease(f, at(s, 1, 0), 8);
  const colX = [980, 1260, 1540];
  const sumAt = [wf(s, 2, 'four'), wf(s, 2, 'four', 1), wf(s, 2, 'four', 2)];
  return (
    <>
      <div style={{ opacity: 1 - gone }}>
        <GridV ox={200} oy={560} u={120} cols={2} rows={2} endAt={wf(s, 0, 'tiny')} labels={false} />
        {'RUUR'.split('').map((ch, i) => (
          <Tile key={i} cx={720 + i * 130} cy={400} ch={ch === 'R' ? 'R' : 'U'} op={ease(f, ch === 'R' ? wf(s, 0, 'right') : wf(s, 0, 'up'), 8)} />
        ))}
      </div>
      <div style={{ opacity: ease(f, at(s, 1, 0.02), 10) }}>
        {colX.map((x, g) => (
          <LB key={g} x={x} y={100} at={wf(s, 1, 'gaps')} size={48} w={220} align="center">{`gap ${g + 1}`}</LB>
        ))}
        {TINY.map((row, i) => {
          const y = 170 + i * 78;
          const a = wf(s, 1, 'such', 0, i * 3);
          const b = wf(s, 1, 'here', 0, 6 + i * 6);
          return (
            <div key={i}>
              <div style={{ opacity: ease(f, a, 10) }}>
                {row.s.split('').map((ch, j) => <Tile key={j} cx={150 + j * 74} cy={y + 34} w={64} h={68} fs={48} ch={ch === 'R' ? 'R' : 'U'} />)}
              </div>
              {row.g.map((v, g) => (
                <div key={g} style={{ position: 'absolute', left: colX[g] - 60, top: y, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: '68px', color: v === 0 ? GREY : INK, opacity: ease(f, b, 10) }}>{v}</div>
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 620, top: 650, width: 1100, height: 6, background: C.line, opacity: ease(f, sumAt[0] - 10, 8) }} />
      <LB x={110} y={664} at={wf(s, 2, 'column')} size={48} w={480}>column sums</LB>
      {sumAt.map((a, g) => (
        <div key={g} style={{ position: 'absolute', left: colX[g] - 60, top: 660, width: 120, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GREEN_T, ...fadeUp(f, a, 10) }}>4</div>
      ))}
      <Chip x={1000} y={765} w={520} at={wf(s, 2, 'average')} bg={C.violetSoft} color={VIO_T} border={C.violet}>same average</Chip>
    </>
  );
};

const Sol1Swap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const lift = ease(f, wf(s, 0, 'swap'), 12);
  const m0 = wf(s, 1, 'now');
  const mv = ease(f, m0, 40);
  const down = ease(f, m0 + 40, 12);
  // new slot of each old tile: gap 2 (old 3-5) goes first, then the U (old 2), then gap 1 (old 1)
  const NEW = [5, 4, 1, 2, 3, 6, 7, 8, 9];
  const brOld = 1 - ease(f, m0, 10);
  return (
    <>
      <GridV ox={220} oy={560} u={120} cols={6} rows={3} path={SWAPPED} prog={interpolate(f, [wf(s, 1, 'three'), wf(s, 1, 'three', 0, 60)], [0, 9], clamp)} ghost={SAMPLE} ghostOp={0.3 * ease(f, m0, 10)} endAt={0} labels runner={false} />
      <Stage>
        <g opacity={1 - ease(f, m0, 10)}>
          {corners(SAMPLE).slice(1).map((c, i) => {
            const cs = corners(SAMPLE);
            const P = ([x, y]: Pt): Pt => [220 + 120 * x, 560 - 120 * y];
            const [x0, y0] = P(cs[i]);
            const [x1, y1] = P(c);
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={SAMPLE[i] === 'R' ? BLU : GOLD} strokeWidth={14} strokeLinecap="round" />;
          })}
        </g>
      </Stage>
      <Row str={SAMPLE} st={(k, ff) => {
        const g = k === 1 ? 1 : k >= 3 && k <= 5 ? 2 : 0;
        const x = SX(k) + (SX(NEW[k - 1]) - SX(k)) * mv;
        return { x, dy: -50 * lift * (1 - down) * (g ? 1 : 0), ring: g === 1 && lift > 0.3 ? PUR : g === 2 && lift > 0.3 ? GRN : undefined, z: g ? 3 : 1, op: ease(ff, 4, 6) };
      }} />
      <Brackets spans={SPANS} y={762} at={[8, 8, 8, 8]} vals={['1', '3', '0', '2']} op={brOld} />
      <Brackets spans={SPANS_SW} y={762} at={range(4).map(() => m0 + 44)} vals={['3', '1', '0', '2']} />
      <Chip x={1040} y={200} w={520} at={wf(s, 1, 'just')} bg={C.card} color={C.ink} border={GRN}>just as likely</Chip>
      <Mix y={320} cx={1450} at={at(s, 2, 0.05)} items={['1 then 3', { t: '\\rightleftarrows' }, '3 then 1']} size={52} op={1 - ease(f, at(s, 3, 0), 8)} />
      {[[600, 960], [960, 1140], [1140, 1380]].map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: (a + b) / 2 - 60, top: 775, width: 120, textAlign: 'center', ...fadeUp(f, wf(s, 3, 'gaps', 0, 4 + i * 12), 10) }}>
          <Tex tex={'\\rightleftarrows'} size={56} color={C.violet} />
        </div>
      ))}
      <Mix y={290} cx={1450} at={wf(s, 3, 'so')} items={['avg gap 1 = avg gap 2']} size={52} />
      <Mix y={370} cx={1450} at={wf(s, 3, 'so', 0, 10)} items={['= avg gap 3 = avg gap 4']} size={52} />
    </>
  );
};

const Sol1Add: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Parts y={90} size={68} parts={[{ t: '6', a: wf(s, 0, 'six') }, { t: '\\div\\ 4', a: wf(s, 0, 'four') }, { t: '=\\dfrac64', a: wf(s, 0, 'six', 1) }]} />
      <LB x={1180} y={142} at={wf(s, 0, 'average', 0, -4)}>average for gap 1</LB>
      <Parts y={360} size={68} cx={820} parts={[{ t: '\\dfrac{6\\div2}{4\\div2}', a: wf(s, 1, 'cut') }, { t: '=', a: wf(s, 1, 'three') }, { t: '\\dfrac32', a: wf(s, 1, 'three'), badge: true }]} />
      <Answer x={1640} y={440} value="C" start={wf(s, 1, 'c')} chime={CHIME} />
      <Parts y={590} size={68} parts={[{ t: '\\dfrac32=1\\dfrac12', a: wf(s, 2, 'one') }]} />
      <Chip x={470} y={775} w={980} h={70} at={wf(s, 2, 'average')} bg={C.card} color={C.ink} border={GRN}>an average, not one path</Chip>
    </>
  );
};

// ---- solution 2 ----
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const SLOT = (j: number) => 560 + 240 * (j - 1);
  const paint = wf(s, 0, 'purple');
  const faded = ease(f, wf(s, 2, 'among'), 10);
  const stepT = [wf(s, 2, 'each'), wf(s, 2, 'each', 0, 24), wf(s, 2, 'each', 0, 48)];
  const p = 1 + stepT.reduce((a, t) => a + ease(f, t, 12), 0) - 3 * ease(f, wf(s, 2, 'first'), 14); // ends in the first slot
  const slotOp = faded * (1 - ease(f, at(s, 3, 0), 8));
  const ring = pulse(f, wf(s, 1, 'three'), 30);
  return (
    <>
      <div style={{ opacity: 1 - faded }}>
        <Row str={SAMPLE} cy={300} st={(k) => ({ col: k === 4 && f >= paint ? 'P' : undefined, ring: k === 4 && f >= paint ? PUR : SAMPLE[k - 1] === 'U' && ring > 0.05 ? GOLD : undefined, op: ease(f, 4, 8) * (f >= wf(s, 1, 'before') && k !== 4 && SAMPLE[k - 1] === 'R' ? 0.55 : 1) })} />
        <Mix y={430} at={wf(s, 1, 'counts')} items={['counts only if it is before all 3 ups']} size={56} />
        <Chip x={460} y={560} w={1000} at={wf(s, 1, 'steps') - 4} bg={C.card} color={C.ink} border={GREY}>not this time: a U comes first</Chip>
      </div>
      <div style={{ opacity: slotOp }}>
        {range(4).map((j) => (
          <div key={j} style={{ position: 'absolute', left: SLOT(j + 1) - 90, top: 215, width: 180, height: 170, borderRadius: 24, border: `5px dashed ${GREY}`, boxSizing: 'border-box' }} />
        ))}
        {range(3).map((j) => <Tile key={j} cx={SLOT(j + 2 - Math.max(0, Math.min(1, p - (j + 1))))} cy={300} ch="U" w={140} h={110} fs={64} />)}
        <Tile cx={SLOT(p)} cy={300} ch="R" col="P" w={140} h={110} fs={64} ring={PUR} z={3} />
        <Chip x={480} y={440} w={960} at={wf(s, 2, 'first')} bg={C.violetSoft} color={VIO_T} border={C.violet}>first in 1 of 4</Chip>
        <TC y={540} at={wf(s, 2, 'one', 1)} tex={'\\dfrac14'} size={110} color={VIO_T} />
      </div>
      <Mix y={250} at={wf(s, 3, 'average')} items={['counts 1 with chance', { t: '\\dfrac14' }, '(else 0)']} size={60} op={1 - ease(f, at(s, 4, 0), 8)} />
      <Mix y={450} at={wf(s, 3, 'adds')} items={['adds', { t: '\\dfrac14' }, 'on average']} size={64} op={1 - ease(f, at(s, 4, 0), 8)} />
      <Parts y={300} size={80} parts={[{ t: '6', a: wf(s, 4, 'six') }, { t: '\\times', a: wf(s, 4, 'times') }, { t: '\\dfrac14', a: wf(s, 4, 'one') }, { t: '=\\dfrac64', a: wf(s, 4, 'six', 1) }, { t: '=\\dfrac32', a: wf(s, 4, 'three'), color: GREEN_T }]} op={ease(f, at(s, 4, 0), 4)} />
      <CheckMark x={1310} y={365} at={wf(s, 4, 'again')} />
      <Chime at={lineEnd(s, 4)} />
      <Chip x={380} y={560} w={1160} at={wf(s, 5, 'pick')} bg={C.violet} size={48}>use it when one step's chance is quick to find</Chip>
    </>
  );
};

// ---- solution 3 ----
const COLX = (j: number) => 440 + 190 * j;
const Sol3: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const l1 = at(s, 1, 0);
  const l2 = at(s, 2, 0);
  const l3 = at(s, 3, 0);
  const l4 = at(s, 4, 0);
  const l5 = at(s, 5, 0);
  const slotsOp = 1 - ease(f, l3, 10);
  const pathsAt = [wf(s, 3, 'twenty'), wf(s, 3, 'twenty', 1), wf(s, 3, 'fifteen'), wf(s, 3, 'ten'), wf(s, 3, 'six'), wf(s, 3, 'three'), wf(s, 3, 'one', 1)];
  const PATHS = [28, 21, 15, 10, 6, 3, 1];
  const PROD = [0, 21, 30, 30, 24, 15, 6];
  const rowsOp = 1 - ease(f, l5, 10);
  const u0 = [3, 6, 8];
  const dropAt = [wf(s, 0, 'ups'), wf(s, 0, 'ups', 0, 8), wf(s, 0, 'ups', 0, 16)];
  const tileAt = (k: number) => k;
  void tileAt;
  return (
    <>
      <div style={{ opacity: slotsOp }}>
        {range(9).map((i) => (
          <div key={i} style={{ position: 'absolute', left: SX(i + 1) - 54, top: TY - 45, width: 108, height: 90, borderRadius: 18, border: `5px dashed ${GREY}`, boxSizing: 'border-box', opacity: ease(f, wf(s, 0, 'nine') + i * 2, 8) }} />
        ))}
        {u0.map((k, j) => {
          const d = ease(f, dropAt[j], 8);
          const keep = k === 3;
          const op = d * (keep ? 1 : 1 - ease(f, l1 + 4, 8));
          return <Tile key={k} cx={SX(k)} cy={TY - 80 * (1 - d)} ch="U" op={op} />;
        })}
        {[1, 2].map((k) => <Tile key={k} cx={SX(k)} cy={TY} ch="R" op={ease(f, wf(s, 1, 'exactly', 0, k * 16), 8)} />)}
        <Brackets spans={[[SX(4) - 54, SX(9) + 54]]} y={750} at={[wf(s, 1, 'six')]} />
        <LB x={SX(4) - 54} y={770} at={wf(s, 1, 'six')} size={48} w={900} color={INK}>6 left</LB>
        <Chip x={SX(7) - 54} y={770} w={440} h={64} at={wf(s, 1, 'two', 1)} bg={C.card} color={C.ink} border={GOLD} op={ease(f, wf(s, 1, 'two', 1), 4)}>2 of them are U</Chip>
      </div>
      <Parts y={150} size={64} cx={960} parts={[{ t: '\\dbinom93', a: wf(s, 0, 'choose') }, { t: '=\\dfrac{9\\cdot8\\cdot7}{3\\cdot2\\cdot1}', a: wf(s, 0, 'ups') }, { t: '=84', a: wf(s, 0, 'eighty'), color: GREEN_T }]} op={1 - ease(f, l1, 8)} />
      <Parts y={380} size={64} cx={960} parts={[{ t: '\\dbinom62', a: wf(s, 2, 'choose') }, { t: '=\\dfrac{6\\cdot5}{2}', a: wf(s, 2, 'is') }, { t: '=15', a: wf(s, 2, 'fifteen'), color: GREEN_T }]} op={win(f, l2, l3)} />
      <Chip x={380} y={220} w={1160} at={wf(s, 2, 'paths')} bg={C.card} color={C.ink} border={GRN} op={win(f, l2, l3)}>15 paths start R R U</Chip>
      {/* table */}
      <div style={{ opacity: ease(f, l3, 10) * rowsOp }}>
        <LB x={40} y={190} at={l3} size={48} w={320} color={C.muted}>{`starting R's`}</LB>
        <LB x={40} y={310} at={l3} size={48} w={200} color={C.muted}>paths</LB>
        {range(7).map((j) => (
          <div key={j}>
            <div style={{ position: 'absolute', left: COLX(j) - 70, top: 190, width: 140, textAlign: 'center', fontSize: 56, fontWeight: 900, color: INK, ...fadeUp(f, l3, 10) }}>{j}</div>
            <div style={{ position: 'absolute', left: COLX(j) - 70, top: 310, width: 140, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO_T, ...fadeUp(f, pathsAt[j], 10) }}>{PATHS[j]}</div>
          </div>
        ))}
        {[0, 1].map((j) => (
          <div key={j} style={{ position: 'absolute', left: COLX(j) - 70, top: 395, width: 140, textAlign: 'center', ...fadeUp(f, pathsAt[j] + 6, 10) }}>
            <Tex tex={j === 0 ? '\\dbinom82' : '\\dbinom72'} size={48} color={C.muted} />
          </div>
        ))}
        <Chip x={1280} y={420} w={420} h={72} at={wf(s, 3, 'one', 1, 16)} bg={C.card} color={C.ink} border={GRN}>total 84</Chip>
        <LB x={40} y={560} at={l4} size={48} w={320} color={C.muted}>{`R's × paths`}</LB>
        {range(7).map((j) => (
          <div key={j} style={{ position: 'absolute', left: COLX(j) - 70, top: 560, width: 140, textAlign: 'center', fontSize: 56, fontWeight: 900, color: GREEN_T, ...fadeUp(f, wf(s, 4, 'multiply', 0, 22 + j * 11), 10) }}>{PROD[j]}</div>
        ))}
        <div style={{ position: 'absolute', left: 340, top: 650, width: 1300, height: 6, background: C.line, opacity: ease(f, wf(s, 4, 'add'), 8) }} />
        <Mix y={685} at={wf(s, 4, 'twenty')} items={['sum =', { t: '126' }]} size={64} color={GREEN_T} />
      </div>
      <Parts y={230} size={110} parts={[{ t: '\\dfrac{126}{84}', a: wf(s, 5, 'one') }, { t: '=\\dfrac32', a: wf(s, 5, 'three'), color: GREEN_T }]} op={ease(f, l5, 8)} />
      <>
        <LB x={960} y={535} at={wf(s, 5, 'eighty', 0, 6)} size={48} w={1000} align="center" color={C.muted}>{`divide both by 42`}</LB>
        <CheckMark x={1250} y={337} at={wf(s, 5, 'checks')} />
      </>
      <Chime at={lineEnd(s, 5)} />
      <Chip x={380} y={650} w={1160} at={wf(s, 6, 'great')} bg={C.violet}>slower, but a great test</Chip>
    </>
  );
};

// ---- traps ----
const TRAPS: { lab: string; tex: string; start: number }[] = [
  { lab: 'D', tex: '6\\div3=2', start: 0 },
  { lab: 'B', tex: '6\\div\\boxed{5}', start: 2 },
  { lab: 'A', tex: '1', start: 3 },
  { lab: 'E', tex: '3', start: 4 },
];
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const rowOp = 1 - win(f, L(3, 0), L(4, 0));
  const blink = 0.55 + 0.45 * Math.abs(Math.sin((f - wf(s, 1, 'forgets')) / 5));
  const gapDone = ease(f, wf(s, 1, 'forgets'), 6);
  const ups = [2, 6, 7];
  return (
    <>
      {TRAPS.map((t, i) => {
        const next = TRAPS[i + 1];
        const act = ease(f, L(t.start, 0), 10) * (next ? 1 - ease(f, L(next.start, 0), 8) : 1);
        const small = next ? ease(f, L(next.start, 0), 10) : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 420, top: 130, display: 'flex', alignItems: 'center', gap: 26, opacity: act }}>
              <div style={{ width: 96, height: 96, borderRadius: '50%', background: REDT, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t.lab}</div>
              <Tex tex={t.tex} size={i === 1 ? 72 : 80} color={RED} />
              {i === 1 && <Tex tex={'=\\dfrac65'} size={72} color={RED} />}
            </div>
            <div style={{ position: 'absolute', left: 40, top: 130 + i * 134, width: 290, height: 124, borderRadius: 22, border: `5px solid ${REDT}`, background: '#fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: small }}>
              <span style={{ fontSize: 48, fontWeight: 900, color: REDT }}>{t.lab}</span>
              <Tex tex={t.lab === 'B' ? '6/5' : t.lab === 'D' ? '2' : t.tex} size={52} color={RED} />
            </div>
          </div>
        );
      })}
      {/* D */}
      <Chip x={420} y={290} w={940} at={wf(s, 1, 'only')} bg={REDT} op={win(f, L(1, 0), L(2, 0))}>works only if every path ends with U</Chip>
      <Chip x={1100} y={540} w={520} at={wf(s, 1, 'forgets')} bg={REDT} op={win(f, L(1, 0), L(2, 0))}>forgotten gap</Chip>
      {/* B */}
      <Chip x={420} y={340} w={620} at={wf(s, 2, 'five', 1)} bg={REDT} op={win(f, L(2, 0), L(3, 0))}>counts 5 gaps</Chip>
      <Chip x={420} y={440} w={620} at={wf(s, 2, 'only')} bg={C.green} op={win(f, L(2, 0), L(3, 0))}>only 4 gaps</Chip>
      {/* A: number line */}
      <div style={{ opacity: win(f, L(3, 0), L(4, 0)) }}>
        <Stage>
          <line x1={280} x2={1520} y1={470} y2={470} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          {range(4).map((v) => <line key={v} x1={300 + 400 * v} x2={300 + 400 * v} y1={450} y2={490} stroke={INK} strokeWidth={6} />)}
          <circle cx={900} cy={470} r={22} fill={GREEN_T} opacity={ease(f, wf(s, 3, 'one'), 8)} />
          <Arrow a={[880, 440]} b={[720, 440]} color={REDT} op={ease(f, wf(s, 3, 'rounding'), 10)} w={12} />
        </Stage>
        {range(4).map((v) => (
          <div key={v} style={{ position: 'absolute', left: 300 + 400 * v - 40, top: 500, width: 80, textAlign: 'center', fontSize: 56, fontWeight: 800, color: C.muted }}>{v}</div>
        ))}
        <TC y={200} cx={900} at={wf(s, 3, 'one')} tex={'\\dfrac32'} size={80} color={GREEN_T} />
        <Chip x={460} y={590} w={1000} at={wf(s, 3, 'average')} bg={REDT}>{`don't round an average`}</Chip>
      </div>
      {/* E */}
      {ups.map((k, j) => (
        <div key={k} style={{ position: 'absolute', left: SX(k) - 40, top: 545, width: 80, height: 80, borderRadius: '50%', background: GOLD, color: '#4a2f00', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(s, 4, 'number', 0, j * 14), 8) * (1 - ease(f, L(5, 0), 8)) }}>{j + 1}</div>
      ))}
      <Chip x={620} y={300} w={680} at={wf(s, 4, 'want')} bg={REDT}>ups, not rights</Chip>
      {/* the row */}
      <Row str={SAMPLE} st={(k) => {
        const u4 = SAMPLE[k - 1] === 'U';
        const last = k >= 8 && f >= L(1, 0) && f < L(2, 0);
        return { op: rowOp, ring: last ? REDT : f >= L(4, 0) && u4 ? GOLD : undefined, sc: last ? 1 + 0.06 * Math.sin(f / 4) : 1 };
      }} />
      <Brackets spans={SPANS.slice(0, 3)} y={762} at={range(3).map(() => wf(s, 0, 'three'))} op={win(f, L(0, 0), L(2, 0))} />
      <Brackets spans={SPANS.slice(3)} y={762} at={[wf(s, 1, 'gap')]} op={win(f, L(1, 0), L(2, 0))} colors={[REDT]} ops={[blink * (1 - 0 * gapDone)]} />
      <Brackets spans={SPANS} y={762} at={[wf(s, 2, 'but'), wf(s, 2, 'but', 0, 3), wf(s, 2, 'but', 0, 6), wf(s, 2, 'but', 0, 9)]} op={win(f, L(2, 0), L(3, 0))} colors={[GREEN_T, GREEN_T, GREEN_T, GREEN_T]} />
    </>
  );
};

// ---- variant ----
const VU = 90;
const VX0 = 220;
const VY0 = 810;
const VSAMPLE = 'URUURUUURRU';
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const e1: Pt = [VX0 + 4 * VU, VY0 - 7 * VU];
  return (
    <>
      <GridV ox={VX0} oy={VY0} u={VU} cols={4} rows={7} endAt={wf(s, 0, 'zero')} labels />
      <Stage>
        <circle cx={e1[0]} cy={e1[1]} r={20 + 14 * pulse(f, wf(s, 1, 'equally'), 30)} fill="none" stroke={PUR} strokeWidth={7} opacity={pulse(f, wf(s, 1, 'equally'), 30) > 0.01 ? 1 : 0} />
      </Stage>
      <Text x={860} y={230} w={1000} size={56} weight={900} style={fadeUp(f, wf(s, 0, 'from'))}>A random path goes</Text>
      <TC y={310} cx={1360} at={wf(s, 0, 'zero')} tex={'(0,0)\\ \\to\\ (4,7)'} size={72} color={VIO_T} />
      <Chip x={860} y={440} w={920} at={wf(s, 0, 'right', 0)} bg={C.card} color={C.ink} border={GREY}>each step: right or up</Chip>
      <Chip x={860} y={545} w={920} at={wf(s, 1, 'equally')} bg={C.card} color={C.ink} border={GREY}>all paths equally likely</Chip>
      <Chip x={860} y={650} w={960} h={90} at={wf(s, 2, 'last')} bg={C.violet} size={50}>up steps after the LAST right step</Chip>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: 0 * L(0) }} />
    </>
  );
};

const VTX = (k: number) => 740 + 96 * (k - 1);
const VTY = 330;
const VSPANS: [number, number][] = [[1, 1], [3, 4], [6, 8], [9, 9], [11, 11]].map(([a, b]) => [VTX(a) - 44, VTX(b) + 44] as [number, number]);
const VCARET: [number, number] = [VTX(9) + 48 - 20, VTX(9) + 48 + 20];
const VSP: [number, number][] = [VSPANS[0], VSPANS[1], VSPANS[2], VCARET, VSPANS[4]];
const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const cutAt = wf(s, 0, 'right', 1);
  const bAt = range(5).map((g) => wf(s, 0, 'five') + g * 4);
  const lastRun = ease(f, wf(s, 2, 'last'), 10) * (1 - ease(f, L(3, 0), 8));
  const blink = 0.55 + 0.45 * Math.abs(Math.sin((f - wf(s, 3, 'before')) / 5));
  const red3 = ease(f, wf(s, 3, 'seven'), 8) * (1 - 0);
  const hi: Hi[] = [
    { a: [4, 6], b: [4, 7], at: wf(s, 2, 'last'), off: L(3, 0), color: GRN },
    { a: [0, 0], b: [0, 1], at: wf(s, 3, 'before'), color: REDT },
  ];
  void lastRun;
  return (
    <>
      <GridV ox={VX0} oy={VY0} u={VU} cols={4} rows={7} path={VSAMPLE} prog={interpolate(f, [4, 70], [0, 11], clamp)} endAt={0} labels hi={hi} runner={false} />
      <LB x={620} y={150} at={4} size={48} w={500} color={C.muted}>one path</LB>
      <Row str={VSAMPLE} cy={VTY} st={(k) => {
        const isR = VSAMPLE[k - 1] === 'R';
        return { x: VTX(k), w: 84, h: 80, fs: 52, op: ease(f, 4 + k * 2, 8), ring: isR && f >= cutAt ? PUR : undefined, sc: isR && f >= cutAt ? 1.08 : 1 };
      }} />
      <Brackets spans={VSP} y={VTY + 74} at={bAt} vals={['1', '2', '3', '0', '1']} vAt={bAt} colors={range(5).map((g) => (g === 4 && f >= wf(s, 2, 'last') && f < L(3, 0) ? GREEN_T : g === 0 && f >= wf(s, 3, 'before') ? REDT : INK))} />
      <Chip x={1400} y={580} w={400} at={wf(s, 0, 'five')} bg={C.card} color={C.ink} border={PUR}>5 gaps</Chip>
      <Mix y={495} cx={1150} at={wf(s, 1, 'seven')} items={['7 up steps, 5 equal averages']} size={56} op={win(f, L(1, 0), L(2, 0))} />
      <Parts y={560} cx={1000} size={96} parts={[{ t: '\\dfrac75', a: wf(s, 2, 'seven', 0, 8), badge: true }]} op={win(f, L(2, 0), L(3, 0))} />
      <Chime at={lineEnd(s, 2)} />
      <Parts y={560} cx={1000} size={96} parts={[{ t: '\\dfrac74', a: wf(s, 3, 'seven'), color: RED }]} op={red3 * (1 - 0)} />
      <Chip x={1250} y={700} w={540} at={wf(s, 3, 'missed')} bg={REDT} op={1}>one gap missed</Chip>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: blink * 0 }} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const gone = ease(f, at(s, 2, 0), 6);
  const bAt = range(4).map((g) => wf(s, 0, 'gaps', 0, -30 + g * 8));
  return (
    <>
      <div style={{ opacity: 1 - gone }}>
        <Row str={SAMPLE} cy={260} st={(k) => ({ op: ease(f, 3, 8) * (SAMPLE[k - 1] === 'U' ? 1 : 1) })} />
        <Brackets spans={SPANS} y={320} at={bAt} vals={['\\dfrac32', '\\dfrac32', '\\dfrac32', '\\dfrac32']} vGap={20} />
        <Text x={960} y={120} w={1000} size={56} weight={900} color={VIO_T} align="center" style={{ textAlign: 'center', ...fadeUp(f, wf(s, 0, 'equal')) }}>equal averages</Text>
        <Mix y={530} at={wf(s, 1, 'one')} items={['3 cuts', { t: '\\to' }, '4 gaps']} size={72} />
        <Parts y={640} size={72} parts={[{ t: '\\dfrac64=\\dfrac32', a: wf(s, 1, 'share') }]} />
      </div>
      <SignOff start={at(s, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const QV = (
  <>
    A path from (0, 0) to (6, 3) is chosen at random. Each step moves 1 unit right or 1 unit up. All such paths are equally likely. What is the expected number of right steps before the first up step?
  </>
);
const QV2 = (
  <>
    A path from (0, 0) to (4, 7) is chosen at random. Each step moves right or up, and all such paths are equally likely. What is the expected number of up steps after the LAST right step?
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(QV, true, 6, 3),
  'sol1-gaps': Sol1Gaps,
  'sol1-tiny': Sol1Tiny,
  'sol1-swap': Sol1Swap,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: makePause(QV2, false, 4, 7),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 6 x 3 grid, a runner at (0, 0), one arrow right and one up, each with a "?". No path, no answer.
export const Thumb: React.FC = () => {
  const u = 88;
  const ox = 70;
  const oy = 400;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which Way', <span style={{ color: REDT }}>Next?</span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560">
        {range(7).map((i) => <line key={`v${i}`} x1={ox + u * i} x2={ox + u * i} y1={oy} y2={oy - 3 * u} stroke="#dfe4ee" strokeWidth={4} />)}
        {range(4).map((i) => <line key={`h${i}`} y1={oy - u * i} y2={oy - u * i} x1={ox} x2={ox + 6 * u} stroke="#dfe4ee" strokeWidth={4} />)}
        <Arrow a={[ox, oy]} b={[ox + 190, oy]} color={BLU} w={18} />
        <Arrow a={[ox, oy]} b={[ox, oy - 190]} color={GOLD} w={18} />
        <circle cx={ox + 6 * u} cy={oy - 3 * u} r={20} fill={PUR} />
        <circle cx={ox} cy={oy} r={26} fill="#fff" stroke={INK} strokeWidth={10} />
        <text x={ox + 235} y={oy + 28} fontSize={100} fontWeight={900} fill={BLU_D} fontFamily="Nunito">?</text>
        <text x={ox - 22} y={oy - 215} fontSize={100} fontWeight={900} fill={GOLD_D} fontFamily="Nunito">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
