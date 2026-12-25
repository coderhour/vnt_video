import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-robot-turns-north';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const RED = C.red;
const OK = C.green;
const MUTED = C.muted;
const AMB = C.amber;
const BLU = C.blue;

const rad = (a: number) => (a * Math.PI) / 180;
const tipAt = (cx: number, cy: number, L: number, a: number): Pt => [cx + L * Math.sin(rad(a)), cy - L * Math.cos(rad(a))];

// ---------- timing ----------
const lineText = (scene: Scene, i: number) => scene.lines[i].text.replace(/<[^>]*>/g, '').toLowerCase();
/** Frames of successive phrases in line i, found left to right in the spoken text (about when the voice says them). */
const cues = (scene: Scene, i: number, phrases: string[], off = 6): number[] => {
  const t = lineText(scene, i);
  let from = 0;
  return phrases.map((p) => {
    const k = t.indexOf(p.toLowerCase(), from);
    if (k >= 0) from = k + 1;
    const frac = (k < 0 ? 0.5 : k) / t.length;
    return at(scene, i, Math.min(0.95, 0.02 + frac * 0.93)) + off;
  });
};
const cue = (scene: Scene, i: number, phrase: string, off = 6) => cues(scene, i, [phrase], off)[0];

// ---------- heading animation ----------
type Stop = { t: number; to: number; d?: number };
/** Discrete sweeps: each stop eases from the previous heading to `to`. Returns the heading and the latest sweep's arc. */
const sweep = (f: number, stops: Stop[], start = 0) => {
  let prev = start;
  let cur = start;
  let a0 = start;
  for (const s of stops) {
    const p = ease(f, s.t, s.d ?? 10);
    if (p <= 0) break;
    a0 = prev;
    cur = prev + (s.to - prev) * p;
    prev = cur;
    if (p < 1) break;
  }
  return { ang: cur, a0, a1: cur };
};

// ---------- SVG pieces ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; scale?: number }> = ({ p, text, color = C.ink, size = 56, o = 1, scale = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" transform={`translate(${p[0]} ${p[1]}) scale(${scale}) translate(${-p[0]} ${-p[1]})`}>
      {text}
    </text>
  );

const Arc: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; color: string; w?: number; o?: number; dash?: string }> = ({ cx, cy, r, a0, a1, color, w = 10, o = 1, dash }) => {
  const span = a1 - a0;
  if (span < 0.05 || o <= 0) return null;
  if (span >= 359.5) return <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash} />;
  const p0 = tipAt(cx, cy, r, a0);
  const p1 = tipAt(cx, cy, r, a1);
  return <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

/** Arrow from the dial centre at heading `ang` (degrees clockwise from north). */
const HeadArrow: React.FC<{ cx: number; cy: number; len: number; ang: number; color?: string; w?: number; o?: number; dash?: string }> = ({ cx, cy, len, ang, color = VIO, w = 13, o = 1, dash }) => {
  const tip = tipAt(cx, cy, len, ang);
  const b1 = tipAt(tip[0], tip[1], 34, ang + 180 - 24);
  const b2 = tipAt(tip[0], tip[1], 34, ang + 180 + 24);
  return (
    <g opacity={o}>
      <line x1={cx} y1={cy} x2={tip[0]} y2={tip[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      <polygon points={`${tip[0]},${tip[1]} ${b1[0]},${b1[1]} ${b2[0]},${b2[1]}`} fill={color} />
    </g>
  );
};

/** The compass dial with the robot in the middle. `south` (0..1) turns the S red; `sPulse` scales it. */
const Dial: React.FC<{
  cx: number;
  cy: number;
  r: number;
  ang: number;
  trail?: { a0: number; a1: number; o?: number };
  south?: number;
  sPulse?: number;
  o?: number;
  arrowO?: number;
}> = ({ cx, cy, r, ang, trail, south = 0, sPulse = 1, o = 1, arrowO = 1 }) => {
  const rob = Math.max(46, r * 0.3);
  const LR = r + 48;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={C.line} strokeWidth={10} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = tipAt(cx, cy, r - 6, i * 30);
        const b = tipAt(cx, cy, r - (i % 3 === 0 ? 30 : 18), i * 30);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={MUTED} strokeWidth={i % 3 === 0 ? 7 : 4} strokeLinecap="round" />;
      })}
      {trail && <Arc cx={cx} cy={cy} r={r * 0.62} a0={trail.a0} a1={trail.a1} color={VIO} w={Math.max(8, r * 0.045)} o={(trail.o ?? 1) * 0.55} />}
      <HeadArrow cx={cx} cy={cy} len={r * 0.88} ang={ang} o={arrowO} w={Math.max(10, r * 0.055)} />
      <rect x={cx - rob / 2} y={cy - rob / 2} width={rob} height={rob} rx={rob * 0.28} fill={C.card} stroke={C.ink} strokeWidth={6} />
      <circle cx={cx - rob * 0.2} cy={cy - rob * 0.06} r={rob * 0.08} fill={C.ink} />
      <circle cx={cx + rob * 0.2} cy={cy - rob * 0.06} r={rob * 0.08} fill={C.ink} />
      <line x1={cx - rob * 0.16} y1={cy + rob * 0.2} x2={cx + rob * 0.16} y2={cy + rob * 0.2} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <Lbl p={tipAt(cx, cy, LR, 0)} text="N" color={C.primary} />
      <Lbl p={tipAt(cx, cy, LR, 90)} text="E" color={MUTED} />
      <Lbl p={tipAt(cx, cy, LR, 180)} text="S" color={south > 0.5 ? RED : MUTED} scale={sPulse} />
      <Lbl p={tipAt(cx, cy, LR, 270)} text="W" color={MUTED} />
    </g>
  );
};

// ---------- HTML pieces ----------
/** Generic absolutely positioned block that fades in at `start` and out at `end`. */
const FB: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, w, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)`, ...style }}>
      {children}
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 58, color }) => (
  <FB x={x} y={y} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </FB>
);

const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, w, align, children }) => (
  <FB x={x} y={y} start={start} end={end} w={w} align={align}>
    <span style={{ fontSize: size, fontWeight: weight, color }}>{children}</span>
  </FB>
);

/** Rounded chip. `cx` centres it on x. */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; solid?: boolean; size?: number; cx?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, solid = false, size = 52, cx = false, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ flex: 'none', transform: `scale(${cx ? s : s}) translateX(${cx ? 0 : '50%'})`, marginLeft: cx ? 0 : undefined, background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14 }}>
        {children}
      </div>
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** "+12°" style chip beside the dial: shows the latest turn. */
const TurnChip: React.FC<{ turns: { t: number; label: string }[]; end?: number; x?: number; y?: number }> = ({ turns, end, x = 60, y = 215 }) => {
  const f = useCurrentFrame();
  let k = -1;
  turns.forEach((t, i) => {
    if (f >= t.t) k = i;
  });
  if (k < 0) return null;
  const p = pop(f, turns[k].t);
  const o = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${p})`, transformOrigin: 'left center', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {turns[k].label}
    </div>
  );
};

const pulse = (f: number, start: number, dur = 22) => {
  const p = (f - start) / dur;
  return p < 0 || p > 1 ? 1 : 1 + 0.07 * Math.sin(p * Math.PI);
};

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: number[]; kind?: 'main' | 'variant' }> = ({ x, y, w, size = 40, start = -30, m = [], kind = 'main' }) => {
  const f = useCurrentFrame();
  const M = (i: number, children: React.ReactNode) => <Mark on={m[i] ?? -9999}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {kind === 'main' ? (
        <>
          A robot {M(0, 'faces north')}. On its first turn it turns {M(1, '12°')} to the right, on its second turn {M(2, '24°')} to the right, on its third turn {M(3, '36°')} to the right, and so on, each turn {M(4, '12° more than the last')}. After how many turns does it {M(5, 'first face north again')}?
        </>
      ) : (
        <>
          A robot faces north. Its turns are {M(0, '10°')}, 20°, 30°, and so on, each turn {M(1, '10° more than the last')}. After how many turns does it {M(2, 'first face north again')}?
        </>
      )}
    </div>
  );
};

const CHOICES = ['5', '9', '14', '15', '30'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulseAt?: number; size?: number; struck?: (number | undefined)[]; gap?: number }> = ({ x, y, start = -20, pulseAt, size = 44, struck = [], gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, transform: pulseAt !== undefined ? `scale(${pulse(f, pulseAt)})` : undefined, transformOrigin: 'left center', ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const sk = struck[i] !== undefined ? ease(f, struck[i] as number, 10) : 0;
        return (
          <div key={i} style={{ position: 'relative', background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: 1 - sk * 0.5, border: sk > 0 ? `4px solid ${RED}` : '4px solid transparent' }}>
            <span style={{ color: MUTED, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {sk > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', height: 6, width: `${sk * 100}%`, marginTop: -3, background: RED, borderRadius: 3 }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the table of running sums ----------
type SumCell = { n: number; v: number; t: number };
const Table: React.FC<{
  x: number;
  y: number;
  cw: number;
  per: number;
  total: number;
  cells: SumCell[];
  blockH?: number;
  labels?: boolean;
  rings?: { n: number; color: string; t: number }[];
  hdr?: { n: number; color: string; t: number }[];
  ann?: { n: number; text: string; t: number }[];
  end?: number;
  o?: number;
}> = ({ x, y, cw, per, total, cells, blockH = 190, labels = false, rings = [], hdr = [], ann = [], end, o = 1 }) => {
  const f = useCurrentFrame();
  const pos = (n: number) => {
    const b = Math.floor((n - 1) / per);
    const c = (n - 1) % per;
    return { px: x + c * cw, hy: y + b * blockH, sy: y + b * blockH + 74 };
  };
  const blocks = Math.ceil(total / per);
  const fade = (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * o;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: fade, pointerEvents: 'none' }}>
      {labels &&
        Array.from({ length: blocks }, (_, b) => (
          <div key={b}>
            <div style={{ position: 'absolute', left: x - 160, top: y + b * blockH + 12, width: 150, textAlign: 'right', fontSize: 38, fontWeight: 800, color: MUTED }}>turn</div>
            <div style={{ position: 'absolute', left: x - 160, top: y + b * blockH + 86, width: 150, textAlign: 'right', fontSize: 38, fontWeight: 800, color: MUTED }}>sum</div>
          </div>
        ))}
      {Array.from({ length: total }, (_, i) => i + 1).map((n) => {
        const cell = cells.find((c) => c.n === n);
        const { px, hy, sy } = pos(n);
        const p = cell ? pop(f, cell.t) : 0;
        const op = cell ? ease(f, cell.t, 6) : 0;
        const h = hdr.find((q) => q.n === n);
        const hp = h ? ease(f, h.t, 10) : 0;
        const r = rings.find((q) => q.n === n);
        const rp = r ? ease(f, r.t, 10) : 0;
        const an = ann.find((q) => q.n === n);
        return (
          <div key={n}>
            {!cell || op < 1 ? (
              <>
                <div style={{ position: 'absolute', left: px, top: hy, width: cw - 10, height: 62, borderRadius: 14, border: `3px dashed ${C.line}`, boxSizing: 'border-box' }} />
                <div style={{ position: 'absolute', left: px, top: sy, width: cw - 10, height: 64, borderRadius: 16, border: `3px dashed ${C.line}`, boxSizing: 'border-box' }} />
              </>
            ) : null}
            {cell && (
              <>
                <div style={{ position: 'absolute', left: px, top: hy, width: cw - 10, height: 62, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: hp > 0 ? '#fff' : MUTED, background: hp > 0 ? h!.color : 'transparent', opacity: op, transform: `scale(${p})` }}>{n}</div>
                <div style={{ position: 'absolute', left: px, top: sy, width: cw - 10, height: 64, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', opacity: op, transform: `scale(${p})` }}>{cell.v}</div>
              </>
            )}
            {r && rp > 0 && <div style={{ position: 'absolute', left: px - 6, top: sy - 6, width: cw - 10 + 12, height: 76, borderRadius: 20, border: `8px solid ${r.color}`, boxSizing: 'border-box', opacity: rp, transform: `scale(${1.3 - 0.3 * rp})` }} />}
            {an && f >= an.t && <div style={{ position: 'absolute', left: px - cw / 2 - 10, top: sy + 70, width: cw, textAlign: 'center', fontSize: 40, fontWeight: 900, color: VIO, opacity: ease(f, an.t, 8) }}>{an.text}</div>}
          </div>
        );
      })}
    </div>
  );
};

const cellsAt = (vals: number[], times: number[], from = 1): SumCell[] => vals.map((v, i) => ({ n: from + i, v, t: times[i] }));
const tri = (n: number) => (n * (n + 1)) / 2;

// =========================================================== scenes
const DIAL = { cx: 520, cy: 480, r: 230 };
const SMALL = { cx: 300, cy: 380, r: 170 };
const CARD_X = 900;

// ---- intro: the hook, five quick turns ending at S ----
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const stops: Stop[] = [12, 36, 72, 120, 180].map((to, i) => ({ t: 14 + i * 20, to, d: 10 }));
  const sw = sweep(f, stops);
  const s = ease(f, 14 + 4 * 20 + 8, 8);
  const five = cue(scene, 0, 'five', 4);
  const cardIn = Math.round(L * 0.82);
  return (
    <>
      <Stage>
        <Dial {...DIAL} ang={sw.ang} trail={{ a0: 0, a1: sw.a1 }} south={s} sPulse={1 + 0.35 * Math.sin(Math.min(1, ease(f, 14 + 4 * 20 + 8, 20)) * Math.PI)} />
      </Stage>
      <TurnChip turns={stops.map((st, i) => ({ t: st.t, label: `+${12 * (i + 1)}°` }))} />
      <Chip x={1380} y={420} start={five} end={cardIn} color={RED} solid size={150} cx>
        5?
      </Chip>
      <QCard x={CARD_X} y={130} w={960} start={cardIn} m={[1e9, 1e9, 1e9, 1e9, 1e9, 1e9]} />
      <ChoiceRow x={CARD_X} y={560} start={cardIn + 6} />
    </>
  );
};

// ---- question ----
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = cues(scene, 1, ['twelve', 'twenty-four', 'thirty-six'], 4);
  const reset = at(scene, 3, 0.35);
  const stops: Stop[] = [
    { t: t1[0], to: 12 },
    { t: t1[1], to: 36 },
    { t: t1[2], to: 72 },
    { t: reset, to: 0, d: 22 },
  ];
  const sw = sweep(f, stops);
  const m = [cue(scene, 0, 'faces north', 8), t1[0], t1[1], t1[2], cue(scene, 2, 'twelve degrees more', 6), cue(scene, 3, 'first face north', 6)];
  return (
    <>
      <Stage>
        <Dial {...DIAL} ang={sw.ang} trail={{ a0: sw.a0, a1: sw.a1, o: fadeTo(f, reset, 0, 10) }} />
      </Stage>
      <TurnChip turns={[t1[0], t1[1], t1[2]].map((t, i) => ({ t, label: `+${12 * (i + 1)}°` }))} end={reset} />
      <QCard x={CARD_X} y={130} w={960} m={m} />
      <ChoiceRow x={CARD_X} y={560} pulseAt={at(scene, 4, 0.1)} />
    </>
  );
};

// ---- asked: where it stops, and what facing north means ----
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stopsAt = cue(scene, 0, 'stops', 4);
  const passAt = cue(scene, 0, 'passing', 4);
  const noCount = cue(scene, 0, "doesn't count", 0);
  const full = cue(scene, 1, 'one full turn', 6);
  const fullP = ease(f, full, 40);
  const goal = cue(scene, 1, 'a whole number', 4);
  const heads = [12, 36, 72, 120, 180, 252];
  // ghost arrow: sweeps from 300 degrees through north to 60, dashed
  const gp = ease(f, passAt, 30);
  const gAng = 300 + 120 * gp;
  const gO = gp > 0 ? (1 - ease(f, noCount + 40, 14)) : 0;
  return (
    <>
      <Stage>
        <Dial {...DIAL} ang={0} />
        <HeadArrow cx={DIAL.cx} cy={DIAL.cy} len={DIAL.r * 0.88} ang={gAng} color={MUTED} dash="14 14" o={gO} w={11} />
        {heads.map((a, i) => {
          const p = tipAt(DIAL.cx, DIAL.cy, DIAL.r, a);
          const q = pop(f, stopsAt + i * 5);
          return <circle key={a} cx={p[0]} cy={p[1]} r={17 * q} fill={OK} stroke="#fff" strokeWidth={5} />;
        })}
        <Arc cx={DIAL.cx} cy={DIAL.cy} r={DIAL.r + 100} a0={0} a1={Math.min(360, 360 * fullP)} color={VIO} w={14} o={fullP > 0 ? 1 : 0} />
      </Stage>
      <Txt x={CARD_X + 40} y={300} start={stopsAt} end={full - 4} color={OK} size={64}>
        ✓ stops
      </Txt>
      <Txt x={CARD_X + 40} y={410} start={noCount} end={full - 4} color={MUTED} size={64}>
        ✗ doesn't count
      </Txt>
      <Chip x={1380} y={250} start={full} color={VIO} size={64} cx>
        1 full turn = 360°
      </Chip>
      <Chip x={1380} y={450} start={goal} color={OK} size={56} cx>
        total = a whole number × 360°
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1020} size={42} />
    <ChoiceRow x={100} y={640} start={-20} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

const UL: React.CSSProperties = { textDecoration: 'underline', textDecorationColor: BLU, textDecorationThickness: 6, textUnderlineOffset: 8 };

// ---- Solution 1: add up the turns ----
const TX = 800; // table origin
const TY = 360;
const TW = 130;
const SUMS = Array.from({ length: 15 }, (_, i) => tri(i + 1));

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c2 = cues(scene, 2, ['one, then', 'is three', 'is six'], 4);
  const c3 = cues(scene, 3, ['ten,', 'fifteen', 'twenty-one', 'twenty-eight', 'thirty-six', 'forty-five', 'fifty-five'], 4);
  const c4 = cues(scene, 4, ['sixty-six', 'seventy-eight', 'ninety-one', 'one hundred five', 'one hundred twenty'], 4);
  const m3 = [80, 122, 165, 207, 249, 292].map((x) => at(scene, 3, 0) + x);
  const m4 = [80, 121, 161, 205].map((x) => at(scene, 4, 0) + x);
  c3.splice(1, 6, ...m3);
  c4.splice(1, 4, ...m4);
  const times = [...c2, ...c3, ...c4];
  const cells = cellsAt(SUMS, times);
  const eq2 = at(scene, 1, 0.0);
  const l1b = cue(scene, 0, 'turn two', 0);
  return (
    <>
      <Stage>
        <Dial {...SMALL} ang={0} />
      </Stage>
      <TexRow x={640} y={150} tex="\text{turn } 1 = 12 \times 1" start={cue(scene, 0, 'turn number one', 0)} end={eq2} size={52} />
      <TexRow x={640} y={225} tex="\text{turn } 2 = 12 \times 2" start={l1b} end={eq2} size={52} />
      <TexRow x={640} y={150} tex="\text{total after } n \text{ turns}" start={eq2 + 6} size={52} />
      <TexRow x={640} y={225} tex="= 12 \times (1 + 2 + 3 + \dots + n)" start={eq2 + 18} size={52} />
      <Table x={TX} y={TY} cw={TW} per={8} total={15} cells={cells} labels ann={[{ n: 2, text: '+2', t: c2[1] }, { n: 3, text: '+3', t: c2[2] }]} />
      {f < 0 && null}
    </>
  );
};

const Sol1Find: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells = cellsAt(SUMS, SUMS.map(() => -10));
  const l2 = at(scene, 1, 0.0);
  const l3 = at(scene, 2, 0.0);
  const l4 = at(scene, 3, 0.0);
  const l5 = at(scene, 4, 0.0);
  const g = cues(scene, 2, ['thirty,', 'sixty', 'ninety', 'one hundred twenty'], 4);
  const ringT = g[3];
  const sw = sweep(f, [{ t: cue(scene, 3, 'four full turns', -20), to: 1440, d: 70 }]);
  const confX = 1250;
  const done = cue(scene, 4, 'fifteen turns', 4);
  const strike = (t: number): React.CSSProperties => ({ textDecoration: f >= t ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 7 });
  return (
    <>
      <Stage>
        <Dial {...SMALL} ang={sw.ang} trail={{ a0: 0, a1: sw.a1 }} />
      </Stage>
      <TexRow x={640} y={150} tex="12 \times \text{sum} = \text{multiple of } 360" start={at(scene, 0, 0.05)} end={l2} size={52} />
      <TexRow x={640} y={225} tex="360 = 12 \times 30" start={cue(scene, 0, 'three hundred sixty is', 0)} end={l2} size={52} />
      <TexRow x={640} y={185} tex="\text{sum} = \text{multiple of } 30" start={l2 + 6} end={l4} size={52} />
      <FB x={640} y={262} start={l3} end={l4}>
        <span style={{ fontSize: 50, fontWeight: 900, color: MUTED }}>
          <span style={strike(g[0] + 14)}>30</span>
          <span style={{ color: RED }}>{f >= g[0] + 14 ? ' ✗' : ''}</span>
          {'   '}
          <span style={strike(g[1] + 14)}>60</span>
          <span style={{ color: RED }}>{f >= g[1] + 14 ? ' ✗' : ''}</span>
          {'   '}
          <span style={strike(g[2] + 14)}>90</span>
          <span style={{ color: RED }}>{f >= g[2] + 14 ? ' ✗' : ''}</span>
        </span>
      </FB>
      <TexRow x={640} y={150} tex="12 \times 120 = 1440^\circ" start={l4 + 4} end={l5} size={52} />
      <TexRow x={640} y={225} tex="1440 = 4 \times 360" start={cue(scene, 3, 'four full turns', -10)} end={l5} size={52} />
      <Txt x={SMALL.cx} y={680} start={cue(scene, 3, 'one thousand', 0)} align="center" w={400} color={VIO} size={52}>
        total: 1440°
      </Txt>
      <Table x={TX} y={TY} cw={TW} per={8} total={15} cells={cells} labels rings={[{ n: 15, color: OK, t: ringT }]} hdr={[{ n: 15, color: OK, t: cue(scene, 4, 'fifteenth', 4) }]} />
      <Confetti x={confX} y={225} start={done} seed={7} />
      <Chip x={confX} y={170} start={done} color={OK} solid size={64} cx>
        15 turns · Choice D
      </Chip>
      <Chime at={at(scene, 4, 0.88)} />
    </>
  );
};

// ---- Solution 2: next-door numbers ----
const GX = 380;
const GS = 200;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const top = ['1', '2', '3', '⋯', 'n'];
  const bot = ['n', 'n−1', 'n−2', '⋯', '1'];
  const cellBox = (txt: string, x: number, y: number, color: string, key: string) => (
    <div key={key} style={{ position: 'absolute', left: x, top: y, width: 170, height: 84, borderRadius: 18, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color }}>
      {txt}
    </div>
  );
  const l1a = cue(scene, 0, 'forwards', 0);
  const l1b = cue(scene, 0, 'backwards', 0);
  const l2 = s(2 - 1, 0); // start of line 2 (index 1)
  const l3 = s(2, 0);
  const l4 = s(3, 0);
  const l5 = s(4, 0);
  const l6 = s(5, 0);
  const l7 = s(6, 0);
  const l8 = s(7, 0);
  const l9 = s(8, 0);
  const l10 = s(9, 0);
  const colT = cue(scene, 1, 'adds to', 4);
  const braceT = cue(scene, 1, 'there are', 4);
  const dblT = cue(scene, 1, 'double', 4);
  const gridO = ease(f, l1a - 6, 10) * fadeTo(f, l3, 0, 10);
  // L5 badges
  const b5 = cues(scene, 4, ['a four', 'a three', 'a five'], 4);
  const badge = (txt: string, x: number, y: number, color: string, t: number) => {
    const p = pop(f, t);
    return t > f ? null : (
      <div style={{ position: 'absolute', left: x - 62, top: y - 62, width: 124, height: 124, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, transform: `scale(${p})` }}>{txt}</div>
    );
  };
  const slot = (x: number, y: number, key: string) => <div key={key} style={{ position: 'absolute', left: x - 62, top: y - 62, width: 124, height: 124, borderRadius: '50%', border: `6px dashed ${C.line}`, boxSizing: 'border-box' }} />;
  const slotO = ease(f, l5 + 6, 10) * fadeTo(f, l6, 0, 10);
  // L6: two boxes
  const flight = ease(f, cue(scene, 5, 'whole four', 0), 26);
  const fourX = 640 + (578 - 640) * flight;
  const fourY = 460 + (365 - 460) * flight;
  const boxO = ease(f, l6 + 6, 10) * fadeTo(f, l7, 0, 10);
  // L7/L8: candidates
  const cand = ['4', '5', '9', '10', '14', '15'];
  const pairs: [string, string][] = [['4', '5'], ['5', '6'], ['9', '10'], ['10', '11'], ['14', '15'], ['15', '16']];
  const under = [1, 0, 1, 0, 1, 0]; // which element of the pair is the multiple of 5 (0 = first, 1 = second)
  const mult5 = [1, 0, 1, 0, 1, 0];
  void under;
  const ct = cues(scene, 6, ['n is four', 'five,', 'nine', 'ten', 'fourteen', 'fifteen', 'and so on'], 4);
  [3, 4, 5].forEach((k, j) => { ct[k] = at(scene, 6, 0) + [257, 282, 305][j]; });
  const glow = [true, false, false, false, false, true];
  const gT = cue(scene, 7, 'first two', 0);
  const dim = ease(f, gT, 14);
  const candO = ease(f, l7, 6) * fadeTo(f, l10, 0, 10);
  const nine = cues(scene, 8, ['four times five', 'not a multiple of three', 'fifteen times', 'sixty times four', 'n is fifteen'], 4);
  return (
    <>
      {/* L1-L2: forwards and backwards rows */}
      <div style={{ position: 'absolute', inset: 0, opacity: gridO }}>
        <div style={{ position: 'absolute', left: 90, top: 218, fontSize: 40, fontWeight: 800, color: MUTED, opacity: ease(f, l1a, 10) }}>forwards</div>
        <div style={{ position: 'absolute', left: 90, top: 318, fontSize: 40, fontWeight: 800, color: MUTED, opacity: ease(f, l1b, 10) }}>backwards</div>
        {top.map((t, c) => (
          <div key={'t' + c} style={{ opacity: ease(f, l1a + c * 3, 8) }}>
            {cellBox(t, GX + c * GS, 200, VIO, 'tb' + c)}
            {c < 4 && <div style={{ position: 'absolute', left: GX + c * GS + 170, top: 205, width: 30, textAlign: 'center', fontSize: 44, fontWeight: 900, color: MUTED }}>+</div>}
          </div>
        ))}
        {bot.map((t, c) => (
          <div key={'b' + c} style={{ opacity: ease(f, l1b + c * 3, 8) }}>
            {cellBox(t, GX + c * GS, 300, AMB, 'bb' + c)}
            {c < 4 && <div style={{ position: 'absolute', left: GX + c * GS + 170, top: 305, width: 30, textAlign: 'center', fontSize: 44, fontWeight: 900, color: MUTED }}>+</div>}
          </div>
        ))}
        {top.map((_, c) => (
          <div key={'col' + c}>
            <div style={{ position: 'absolute', left: GX + c * GS - 10, top: 188, width: 190, height: 212, borderRadius: 24, border: `5px dashed ${OK}`, boxSizing: 'border-box', opacity: ease(f, colT + c * 3, 8) }} />
            <div style={{ position: 'absolute', left: GX + c * GS - 10, top: 415, width: 190, textAlign: 'center', fontSize: 56, fontWeight: 900, color: OK, opacity: ease(f, colT + c * 3, 8) }}>n + 1</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: GX - 10, top: 500, width: 4 * GS + 190, height: 26, borderRadius: 4, borderLeft: `6px solid ${OK}`, borderRight: `6px solid ${OK}`, borderBottom: `6px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, braceT, 10) }} />
        <div style={{ position: 'absolute', left: GX - 10, top: 530, width: 4 * GS + 190, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, braceT, 10) }}>n columns</div>
      </div>
      <TexRow x={GX} y={635} tex="2 \times \text{sum} = n \times (n + 1)" start={dblT} end={l3} size={62} />
      {/* L3 */}
      <TexRow x={340} y={170} tex="\text{sum} = \dfrac{n(n+1)}{2}" start={l3 + 6} end={l4} size={68} />
      <TexRow x={340} y={400} tex="12 \times \dfrac{n(n+1)}{2} = 6\,n(n+1)" start={cue(scene, 2, 'twelve times', 0)} end={l4} size={68} />
      {/* L4 */}
      <TexRow x={340} y={190} tex="6\,n(n+1) = \text{multiple of } 360" start={l4 + 6} end={l5} size={68} />
      <TexRow x={340} y={360} tex="\div 6:\; n(n+1) = \text{multiple of } 60" start={cue(scene, 3, 'divide both', 0)} end={l5} size={68} />
      {/* L5 */}
      <TexRow x={380} y={170} tex="60 = 4 \times 3 \times 5" start={l5 + 6} end={l6} size={72} />
      <div style={{ position: 'absolute', inset: 0, opacity: slotO }}>
        {slot(640, 460, 's1')}
        {slot(940, 460, 's2')}
        {slot(1240, 460, 's3')}
        <div style={{ position: 'absolute', left: 380, top: 590, width: 1000, fontSize: 48, fontWeight: 800, color: MUTED, opacity: ease(f, l5 + 6, 10) }}>n × (n + 1) needs all three inside</div>
      </div>
      {f < l6 && badge('4', 640, 460, VIO, b5[0])}
      {f < l6 && badge('3', 940, 460, AMB, b5[1])}
      {f < l6 && badge('5', 1240, 460, BLU, b5[2])}
      {/* L6: two boxes, the 4 flies into one */}
      <div style={{ position: 'absolute', inset: 0, opacity: boxO }}>
        <div style={{ position: 'absolute', left: 480, top: 300, width: 360, height: 130, borderRadius: 26, background: C.card, border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 70, fontSize: 72, fontWeight: 900, boxSizing: 'border-box' }}>n</div>
        <div style={{ position: 'absolute', left: 940, top: 300, width: 300, height: 130, borderRadius: 26, background: C.card, border: `6px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, boxSizing: 'border-box' }}>n + 1</div>
        <div style={{ position: 'absolute', left: 940, top: 230, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, color: AMB, opacity: ease(f, cue(scene, 5, 'odd', 0), 10) }}>odd</div>
      </div>
      {f >= l6 && f < l7 && (
        <div style={{ position: 'absolute', left: fourX - 62, top: fourY - 62, width: 124, height: 124, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, opacity: boxO > 0 ? 1 : 0 }}>4</div>
      )}
      {/* L7-L9: candidates and their next-door pairs */}
      <div style={{ position: 'absolute', inset: 0, opacity: candO }}>
        {cand.map((c, i) => {
          const g = glow[i];
          const o = f >= l8 && !g ? 1 - 0.75 * dim : 1;
          const cx = 280 + i * 230;
          return (
            <div key={c} style={{ opacity: o * ease(f, ct[i], 8) }}>
              <div style={{ position: 'absolute', left: cx - 70, top: 200, width: 140, height: 100, borderRadius: 50, background: g && f >= l8 ? OK : C.card, color: g && f >= l8 ? '#fff' : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${g && f >= l8 ? 1 + 0.08 * dim : 1})` }}>{c}</div>
              <div style={{ position: 'absolute', left: cx - 100, top: 320, width: 200, textAlign: 'center', fontSize: 52, fontWeight: 800, color: g && f >= l8 ? OK : C.ink }}>
                <span style={mult5[i] ? undefined : UL}>{pairs[i][0]}</span> × <span style={mult5[i] ? UL : undefined}>{pairs[i][1]}</span>
              </div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 280 + 6 * 230 - 70, top: 200, width: 140, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: MUTED, opacity: ease(f, ct[6], 8) }}>⋯</div>
      </div>
      {/* L9: the two checks */}
      <TexRow x={300} y={500} tex="4 \times 5 = 20" start={nine[0]} end={l10} size={64} />
      <Chip x={760} y={505} start={nine[1]} end={l10} color={RED} size={46}>
        ✗ no 3
      </Chip>
      <TexRow x={300} y={610} tex="15 \times 16 = 240 = 60 \times 4" start={nine[2]} end={l10} size={64} color={OK} />
      <FB x={1130} y={612} start={nine[3]} end={l10}>
        <span style={{ fontSize: 64, fontWeight: 900, color: OK }}>✓</span>
      </FB>
      <Chip x={960} y={730} start={nine[4]} end={l10} color={OK} solid size={60} cx>
        n = 15
      </Chip>
      <FB x={960} y={400} w={1400} align="center" start={l10 + 8}>
        <div style={{ display: 'inline-block', background: C.card, borderRadius: 30, padding: '30px 60px', fontSize: 64, fontWeight: 900, color: OK, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', borderLeft: `14px solid ${OK}` }}>Pick this when the list would be long</div>
      </FB>
    </>
  );
};

// ---- Common traps ----
const TrapCard: React.FC<{ letter: string; value: string; start: number; end?: number; rows: string[]; rowStarts: number[]; note?: string; noteStart?: number }> = ({ letter, value, start, end, rows, rowStarts, note, noteStart }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: CARD_X + 20, top: 160, width: 940, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 40px 30px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: RED, marginBottom: 6 }}>
        {letter} · {value}
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ opacity: ease(f, rowStarts[i], 10), transform: `translateY(${(1 - ease(f, rowStarts[i], 10)) * 14}px)`, marginTop: 6, whiteSpace: 'nowrap' }}>
          <Tex tex={r} size={52} />
        </div>
      ))}
      {note && (
        <div style={{ marginTop: 10, fontSize: 50, fontWeight: 800, color: MUTED, opacity: ease(f, noteStart ?? start, 10) }}>{note}</div>
      )}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const a1 = cue(scene, 0, 'one hundred eighty', -6);
  const a3 = cue(scene, 2, 'five hundred forty', -4);
  const a4 = cue(scene, 3, 'one thousand two hundred sixty', -6);
  const sw = sweep(
    f,
    [
      { t: a1, to: 180, d: 26 },
      { t: a3, to: 540, d: 34 },
      { t: a4, to: 1260, d: 50 },
    ],
    0,
  );
  const half = ease(f, s(1, 0.05), 16) * fadeTo(f, s(2, 0), 0, 10);
  const stamp = cue(scene, 1, 'due south', 0);
  const cardA = [cue(scene, 0, 'fifth sum', 0), a1 - 4];
  const cardB = [cue(scene, 2, 'ninth sum', 0), a3 - 4];
  const cardC = [cue(scene, 3, 'sum is', 0), a4 - 4];
  const cardE = [s(5, 0.12), cue(scene, 5, 'three hundred sixty over', 0)];
  const growT = cues(scene, 6, ['twelve,', 'twenty-four', 'thirty-six'], 4);
  const tt = at(scene, 4, 0);
  const tc = cues(scene, 4, ['fifteen,', 'forty-five', 'one hundred five'], 4);
  const cells = cellsAt(SUMS, SUMS.map(() => -10));
  const sm = (t: number): React.CSSProperties => ({ opacity: ease(f, t, 10) });
  return (
    <>
      <Stage>
        <Dial {...DIAL} ang={sw.ang} trail={{ a0: sw.a0, a1: sw.a1, o: 1 }} south={1} />
        {half > 0 && <path d={`M ${DIAL.cx} ${DIAL.cy - DIAL.r} A ${DIAL.r} ${DIAL.r} 0 0 1 ${DIAL.cx} ${DIAL.cy + DIAL.r} L ${DIAL.cx} ${DIAL.cy} Z`} fill={RED} opacity={0.16 * half} />}
      </Stage>
      <TrapCard letter="A" value="5" start={cardA[0]} end={s(2, 0)} rows={['\\text{5th sum} = 15', '12 \\times 15 = 180^\\circ']} rowStarts={cardA} />
      <TrapCard letter="B" value="9" start={cardB[0]} end={s(3, 0)} rows={['\\text{9th sum} = 45', '12 \\times 45 = 540^\\circ = 1\\tfrac12 \\text{ turns}']} rowStarts={cardB} />
      <TrapCard letter="C" value="14" start={cardC[0]} end={tt} rows={['\\text{14th sum} = 105', '12 \\times 105 = 1260^\\circ = 3\\tfrac12 \\text{ turns}']} rowStarts={cardC} />
      <div style={{ position: 'absolute', left: CARD_X + 20, top: 505, ...sm(stamp), transform: `rotate(-3deg) scale(${pop(f, stamp)})`, transformOrigin: 'left center', display: f < s(2, 0) ? 'block' : 'none' }}>
        <div style={{ display: 'inline-block', border: `8px solid ${RED}`, color: RED, borderRadius: 20, padding: '8px 30px', fontSize: 64, fontWeight: 900, background: C.card }}>½ turn → SOUTH</div>
      </div>
      {/* L5: the sums table, 15 / 45 / 105 ringed */}
      <Table x={940} y={190} cw={112} per={8} total={15} cells={cells} blockH={180} o={ease(f, tt, 10) * fadeTo(f, s(5, 0), 0, 10)} rings={[{ n: 5, color: RED, t: tc[0] }, { n: 9, color: RED, t: tc[1] }, { n: 14, color: RED, t: tc[2] }]} />
      <FB x={CARD_X + 20} y={590} start={cue(scene, 4, 'multiples of fifteen', 4)} end={s(5, 0)}>
        <span style={{ fontSize: 46, fontWeight: 900, color: RED }}>multiples of 15, not of 30 → south</span>
      </FB>
      {/* L6: card E */}
      <TrapCard letter="E" value="30" start={cardE[0]} end={s(6, 0)} rows={['360 \\div 12 = 30']} rowStarts={[cardE[1]]} note="if every turn were 12°" noteStart={cue(scene, 5, 'every turn', 0)} />
      {/* L7: turns grow */}
      {['12°', '24°', '36°', '…'].map((t, i) => {
        const st = i < 3 ? growT[i] : growT[2] + 12;
        const sz = [54, 74, 96, 80][i];
        return (
          <FB key={t} x={CARD_X + 60 + [0, 200, 440, 720][i]} y={250 + (96 - sz) * 0.5} start={st}>
            <span style={{ fontSize: sz, fontWeight: 900, color: VIO }}>{t}</span>
          </FB>
        );
      })}
      <FB x={CARD_X + 20} y={430} start={cue(scene, 6, 'the robot gets back', 0)}>
        <span style={{ fontSize: 60, fontWeight: 900, color: OK }}>turns grow → back sooner</span>
      </FB>
      <ChoiceRow
        x={CARD_X + 20}
        y={690}
        start={s(0, 0.3)}
        size={44}
        gap={16}
        struck={[cue(scene, 1, 'due south', 8), s(3, 0.05), s(4, 0.1), undefined, s(6, 0.05) + 0]}
      />
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = cues(scene, 0, ['ten degrees', 'twenty,', 'thirty,'], 4);
  const sw = sweep(f, [{ t: t0[0], to: 10 }, { t: t0[1], to: 30 }, { t: t0[2], to: 60 }]);
  const m = [cue(scene, 1, 'ten degrees more', 6), cue(scene, 1, 'ten degrees more', 6), cue(scene, 1, 'first face north', 6)];
  return (
    <>
      <Stage>
        <Dial {...DIAL} ang={sw.ang} trail={{ a0: sw.a0, a1: sw.a1 }} />
      </Stage>
      <TurnChip turns={t0.map((t, i) => ({ t, label: `+${10 * (i + 1)}°` }))} />
      <QCard x={CARD_X} y={150} w={960} size={44} kind="variant" m={m} start={0} />
      {f < 0 && null}
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={190} w={1020} size={46} kind="variant" start={-30} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const VS = [1, 3, 6, 10, 15, 21, 28, 36];
  const c = cues(scene, 2, ['go one', 'three,', 'six,', 'ten,', 'fifteen', 'twenty-one', 'twenty-eight', 'thirty-six'], 4);
  const l2c = at(scene, 2, 0);
  const vm = [46, 82, 117, 151, 186, 223, 268, 306].map((x) => l2c + x);
  c.splice(0, 8, ...vm);
  const cells = cellsAt(VS, c);
  const l2 = at(scene, 1, 0);
  const l3 = at(scene, 2, 0);
  const l4 = at(scene, 3, 0);
  const e = cues(scene, 3, ['thirty-six is the eighth', 'eighth', 'eight turns', 'ten times', 'one full turn'], 4);
  const sw = sweep(f, [{ t: e[3] + 14, to: 360, d: 40 }]);
  const doneAt = e[2];
  return (
    <>
      <Stage>
        <Dial {...SMALL} ang={sw.ang} trail={{ a0: 0, a1: sw.a1 }} />
      </Stage>
      <TexRow x={640} y={150} tex="10 \times \text{sum} = \text{multiple of } 360" start={at(scene, 0, 0.05)} end={l2} size={52} />
      <TexRow x={640} y={225} tex="360 = 10 \times 36" start={cue(scene, 0, 'three hundred sixty is', 0)} end={l2} size={52} />
      <TexRow x={640} y={185} tex="1 + 2 + \dots + n = \text{multiple of } 36" start={l2 + 6} end={l4} size={52} />
      <TexRow x={640} y={185} tex="10 \times 36 = 360" start={e[3]} size={52} />
      <Table x={TX} y={TY} cw={TW} per={8} total={8} cells={cells} labels rings={[{ n: 8, color: OK, t: e[0] }]} hdr={[{ n: 8, color: OK, t: e[1] }]} />
      <Confetti x={1250} y={640} start={doneAt} seed={11} />
      <Chip x={1250} y={590} start={doneAt} color={OK} solid size={64} cx>
        8 turns
      </Chip>
      <Chime at={at(scene, 3, 0.9)} />
      {f < l3 - 5000 && null}
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p2 = at(scene, 1, 0);
  const half = ease(f, cue(scene, 1, 'one hundred eighty', 0), 24);
  const R = { cx: 480, cy: 610, r: 150 };
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 160, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 50px', borderLeft: `14px solid ${C.primary}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 56, fontWeight: 900, color: C.primary, lineHeight: 1.25, ...fadeUp(f, at(scene, 0, 0.15)) }}>
        Add up all the turns so far → when is that a whole number of full turns?
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, p2, 12) }}>
        <Stage>
          <Dial {...R} ang={180 * half} trail={{ a0: 0, a1: 180 * half }} south={half} />
          {half > 0 && <path d={`M ${R.cx} ${R.cy - R.r} A ${R.r} ${R.r} 0 0 1 ${R.cx} ${R.cy + R.r} L ${R.cx} ${R.cy} Z`} fill={RED} opacity={0.14 * half} />}
        </Stage>
      </div>
      <Txt x={820} y={540} start={cue(scene, 1, 'one hundred eighty', 0)} size={64} color={RED}>
        180° from north = SOUTH
      </Txt>
      <SignOff start={at(scene, 2, 0.1)} text="Keep those ideas spinning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-find': Sol1Find,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the robot after five turns, pointing at a red S. No answer, no choices.
export const Thumb: React.FC = () => {
  const cx = 270;
  const cy = 340;
  const r = 175;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['North', <span key="x" style={{ color: RED }}>again?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={C.line} strokeWidth={10} />
        <Arc cx={cx} cy={cy} r={r * 0.62} a0={0} a1={180} color={VIO} w={14} o={0.55} />
        <HeadArrow cx={cx} cy={cy} len={r * 0.9} ang={180} w={16} />
        <rect x={cx - 38} y={cy - 38} width={76} height={76} rx={22} fill={C.card} stroke={C.ink} strokeWidth={6} />
        <circle cx={cx - 15} cy={cy - 5} r={6} fill={C.ink} />
        <circle cx={cx + 15} cy={cy - 5} r={6} fill={C.ink} />
        <line x1={cx - 12} y1={cy + 16} x2={cx + 12} y2={cy + 16} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <Lbl p={[cx, cy - r - 44]} text="N" color={C.primary} size={64} />
        <Lbl p={[cx + 72, cy - r - 44]} text="?" color={C.primary} size={64} />
        <Lbl p={[cx, cy + r + 50]} text="S" color={RED} size={76} />
        <Lbl p={[cx - r - 42, cy]} text="W" color={MUTED} size={56} />
        <Lbl p={[cx + r + 42, cy]} text="E" color={MUTED} size={56} />
        {['+12°', '+24°', '+36°'].map((t, i) => (
          <g key={t}>
            <rect x={550} y={150 + i * 110} width={130} height={78} rx={39} fill={VIO} />
            <Lbl p={[615, 190 + i * 110]} text={t} color="#fff" size={44} />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
