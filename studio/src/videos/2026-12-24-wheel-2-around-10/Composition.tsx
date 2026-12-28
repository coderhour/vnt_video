import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-wheel-2-around-10';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const PLATE = '#f1f3f5';

// ---------- word cues (words.json); hyphenated words stay one token ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth `word` spoken in line i. */
const wf = (s: Scene, i: number, word: string, nth = 0) => {
  const hit = (WORDS as unknown as Words)[`${s.id}:${i}`].filter(([w]) => w === word)[nth];
  if (!hit) throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
  return s.lines[i].from + hit[1];
};
const line = (s: Scene, i: number) => {
  if (!s.lines[i]) throw new Error(`no line ${i} in ${s.id}`);
  return s.lines[i].from;
};
/** Frame just after the last word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => line(s, i) + s.lines[i].frames - 4;

// ---------- rolling geometry (maths coordinates, y UP) ----------
// The circle's centre is (0, 0). The wheel starts on TOP and its centre goes CLOCKWISE by the lap angle t (0 → 2π).
// The arrow starts at the contact point. No slipping (checked in verify.py):
//   roll:   it starts straight down and turns clockwise by (R + r) / r · t  (6 turns for 10 and 2)
//   glued:  it starts straight down and turns clockwise by t                (always at the circle)
//   inside: the wheel hangs inside, the arrow starts straight up and turns counterclockwise by (R − r) / r · t
const TAU = Math.PI * 2;
const DOWN = -Math.PI / 2;
type Mode = 'roll' | 'glued' | 'inside';
type Pose = { c: Pt; spin: number };
const pose = (R: number, r: number, t: number, mode: Mode = 'roll'): Pose => {
  const d = mode === 'inside' ? R - r : R + r;
  const spin = mode === 'inside' ? -DOWN + ((R - r) / r) * t : DOWN - (mode === 'glued' ? 1 : (R + r) / r) * t;
  return { c: [d * Math.sin(t), d * Math.cos(t)], spin };
};
type Map = (p: Pt) => Pt;
const plane = (ox: number, oy: number, unit: number): Map => (p) => [ox + p[0] * unit, oy - p[1] * unit];
const inOut = (f: number, a: number, b: number, to = 1) => interpolate(f, [a, b], [0, to], { ...clamp, easing: Easing.inOut(Easing.quad) });
/** Short bump 0 → 1 → 0. */
const bump = (f: number, a: number, dur = 22) => Math.sin(Math.PI * interpolate(f, [a, a + dur], [0, 1], clamp));

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; halo?: string }> = ({ p, text, color = C.ink, size = 52, opacity = 1, halo = C.bg }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={halo} strokeWidth={8}>
      {text}
    </text>
  );

const Hoop: React.FC<{ m: Map; unit: number; R: number; hot?: number }> = ({ m, unit, R, hot = 0 }) => {
  const [x, y] = m([0, 0]);
  return (
    <>
      <circle cx={x} cy={y} r={R * unit} fill={PLATE} stroke={C.ink} strokeWidth={8} />
      {hot > 0 && <circle cx={x} cy={y} r={R * unit} fill="none" stroke={C.red} strokeWidth={14} opacity={hot} />}
    </>
  );
};

/** The wheel with its arrow (centre → rim) and the red dot at the arrow's tip. */
const Ring: React.FC<{ m: Map; unit: number; r: number; p: Pose; opacity?: number; ghost?: boolean; color?: string; arrow?: number }> = ({ m, unit, r, p, opacity = 1, ghost, color = C.violet, arrow = 1 }) => {
  if (opacity <= 0) return null;
  const [cx, cy] = m(p.c);
  const L = r * unit;
  const a = -p.spin; // screen angle (y down)
  const at = (len: number, da = 0): Pt => [cx + len * Math.cos(a + da), cy + len * Math.sin(a + da)];
  const [tx, ty] = at(L);
  const hb = Math.min(26, L * 0.4);
  const [hx, hy] = at(L - 14);
  const head = (s: number) => [hx - hb * Math.cos(a + s), hy - hb * Math.sin(a + s)].join(' ');
  const [sx, sy] = at(L - 14 - hb * 0.6);
  return (
    <g opacity={opacity}>
      <circle cx={cx} cy={cy} r={L} fill={ghost ? 'none' : '#e9e5ff'} stroke={color} strokeWidth={ghost ? 4 : 8} />
      <g opacity={arrow}>
        <line x1={cx} y1={cy} x2={sx} y2={sy} stroke={C.ink} strokeWidth={ghost ? 4 : 7} strokeLinecap="round" />
        <path d={`M ${head(0.45)} L ${hx} ${hy} L ${head(-0.45)} Z`} fill={C.ink} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={tx} cy={ty} r={ghost ? 8 : 12} fill={C.red} />
      </g>
      {!ghost && <circle cx={cx} cy={cy} r={6} fill={C.ink} />}
    </g>
  );
};

/** Dashed circle around (0, 0), drawn clockwise from the top. */
const Path: React.FC<{ m: Map; rad: number; progress: number; color?: string; opacity?: number }> = ({ m, rad, progress, color = C.primary, opacity = 1 }) => {
  if (progress <= 0 || opacity <= 0) return null;
  const n = Math.max(2, Math.ceil(240 * progress));
  const pts = range(n + 1).map((k) => m([rad * Math.sin((TAU * progress * k) / n), rad * Math.cos((TAU * progress * k) / n)]).join(' '));
  return <path d={`M ${pts.join(' L ')}`} fill="none" stroke={color} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" opacity={opacity} />;
};

/** Radius line with its label beside the middle; `ang` = clockwise from the top. */
const Radius: React.FC<{ m: Map; from?: Pt; ang: number; len: number; text: string; color: string; opacity: number; off?: Pt; size?: number; halo?: string }> = ({ m, from = [0, 0], ang, len, text, color, opacity, off = [0, -36], size = 52, halo = PLATE }) => {
  if (opacity <= 0) return null;
  const p0 = m(from);
  const p1 = m([from[0] + len * Math.sin(ang), from[1] + len * Math.cos(ang)]);
  return (
    <g opacity={opacity}>
      <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <circle cx={p0[0]} cy={p0[1]} r={7} fill={color} />
      <Label p={[(p0[0] + p1[0]) / 2 + off[0], (p0[1] + p1[1]) / 2 + off[1]]} text={text} color={color} size={size} halo={halo} />
    </g>
  );
};

/** Clockwise curved arrow around c, from angle a0 to a1 (clockwise from the top). */
const Turn: React.FC<{ c: Pt; rad: number; a0: number; a1: number; p: number; color: string; width?: number }> = ({ c, rad, a0, a1, p, color, width = 9 }) => {
  if (p <= 0) return null;
  const end = a0 + (a1 - a0) * p;
  const P = (a: number, q = rad): Pt => [c[0] + q * Math.sin(a), c[1] - q * Math.cos(a)];
  const tip = P(end + 24 / rad);
  return (
    <g opacity={Math.min(1, p * 4)}>
      <path d={`M ${range(61).map((k) => P(a0 + ((end - a0) * k) / 60).join(' ')).join(' L ')}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={`M ${tip.join(' ')} L ${P(end, rad + 19).join(' ')} L ${P(end, rad - 19).join(' ')} Z`} fill={color} stroke={color} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

const Badge: React.FC<{ p: Pt; n: number }> = ({ p, n }) => (
  <g>
    <circle cx={p[0]} cy={p[1]} r={33} fill={C.violet} />
    <text x={p[0]} y={p[1] + 3} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="middle">{n}</text>
  </g>
);

const Tick: React.FC<{ p: Pt; ok: boolean; opacity: number }> = ({ p, ok, opacity }) =>
  opacity <= 0 ? null : ok ? (
    <path d={`M ${p[0] - 28} ${p[1]} l 20 22 l 38 -44`} fill="none" stroke={C.green} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />
  ) : (
    <XMark at={p} size={46} opacity={opacity} />
  );

/** A maths row: optional grey label, then parts that appear one by one in their own reserved slots. */
const Eq: React.FC<{ x?: number; y: number; label?: string; lw?: number; parts: [string, number][]; size?: number; color?: string; opacity?: number }> = ({ x = 960, y, label, lw = 300, parts, size = 60, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: 16, whiteSpace: 'nowrap', opacity }}>
      {label && <div style={{ width: lw, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, parts[0][1]) }}>{label}</div>}
      {parts.map(([tex, start], i) => (
        <div key={i} style={fadeUp(f, start, 10)}><Tex tex={tex} size={size} color={color} /></div>
      ))}
    </div>
  );
};

/** Big "label n" counter; pulses at `pulse`. */
const Counter: React.FC<{ x?: number; y: number; n: number; label: string; color?: string; pulse?: number; opacity: number }> = ({ x = 960, y, n, label, color = C.violet, pulse = INF, opacity }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: 28, whiteSpace: 'nowrap', opacity }}>
      <div style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>{label}</div>
      <div style={{ fontSize: 130, lineHeight: 1.1, fontWeight: 900, color, transform: `scale(${1 + 0.35 * bump(f, pulse, 26)})` }}>{n}</div>
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const card: React.CSSProperties = { position: 'absolute', background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };

const CH = ['4', '5', '6', '10', '12'];
/** Choice row. `pulse` = when each is spoken; `wrong` / `right` = when it is struck / ticked. */
const ChoiceRow: React.FC<{ x?: number; y: number; start: number; pulse?: number[]; wrong?: number[]; right?: number }> = ({ x = 100, y, start, pulse, wrong, right = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => {
        const bad = wrong ? ease(f, wrong[i], 10) : 0;
        const ok = i === 2 ? ease(f, right, 10) : 0;
        const b = pulse ? bump(f, pulse[i], 26) : 0;
        const col = ok > 0.5 ? C.green : bad > 0.5 ? C.red : C.ink;
        return (
          <div key={c} style={{ opacity: ease(f, start + i * 3, 10), transform: `scale(${1 + 0.14 * b})` }}>
            <div style={{ position: 'relative', background: C.card, borderRadius: 18, padding: '8px 22px', fontSize: 54, fontWeight: 900, color: col, whiteSpace: 'nowrap', outline: `5px solid ${ok > 0.5 ? C.green : bad > 0.5 ? C.red : b > 0.2 ? C.violet : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
              {c}
              {ok > 0.5 && ' ✓'}
              {bad > 0 && <div style={{ position: 'absolute', left: 8, top: '50%', height: 7, width: `calc(${bad * 100}% - 16px)`, background: C.red, borderRadius: 9, transform: 'rotate(-12deg)' }} />}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Highlighter that never changes the text's width. */
const Hi: React.FC<{ on?: number; children: React.ReactNode }> = ({ on = INF, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: 'linear-gradient(#bfeedd, #bfeedd)', backgroundSize: `${ease(f, on, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};

type Marks = { r?: number; slip?: number; around?: number; fixed?: number; R?: number; ask?: number };
const QCard: React.FC<{ marks?: Marks; start?: number }> = ({ marks = {}, start = -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card, left: 100, top: 128, width: 1080, padding: '26px 44px', fontSize: 50, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, start) }}>
      A wheel of <Hi on={marks.r}>radius 2</Hi> rolls <Hi on={marks.slip}>without slipping</Hi> <Hi on={marks.around}>once around the outside</Hi> of a <Hi on={marks.fixed}>fixed circle</Hi> of <Hi on={marks.R}>radius 10</Hi>. <Hi on={marks.ask}>How many full turns</Hi> does the wheel make?
    </div>
  );
};

/** OFF-scale figure (question: 190 / 130 px, variant: 180 / 110 px; see verify.py). Uniform scale only. */
const OffFig: React.FC<{ x: number; top?: number; s?: number; v?: boolean; t?: number; showR?: number; showr?: number; pulseR?: number; pulser?: number; pin?: number; chip?: boolean }> = ({ x, top = 134, s = 0.94, v, t = 0, showR = -30, showr = -30, pulseR = INF, pulser = INF, pin = INF, chip = true }) => {
  const f = useCurrentFrame();
  const [R, r] = v ? [180, 110] : [190, 130];
  const oy = top + (2 * r + R) * s;
  const m = plane(x, oy, s);
  const p = pose(R, r, t);
  const pp = ease(f, pin, 10);
  return (
    <>
      <Stage>
        <Hoop m={m} unit={s} R={R} />
        <Ring m={m} unit={s} r={r} p={p} />
        <Radius m={m} ang={Math.PI / 2} len={R} text={v ? '21' : '10'} color={C.ink} opacity={ease(f, showR, 10)} size={56 + 24 * bump(f, pulseR)} />
        <Radius m={m} from={p.c} ang={Math.PI / 2} len={r} text={v ? '3' : '2'} color={C.violet} opacity={ease(f, showr, 10)} size={56 + 24 * bump(f, pulser)} halo="#e9e5ff" />
        {pp > 0 && (
          <g opacity={pp} transform={`translate(0 ${-30 * (1 - pp)})`}>
            <line x1={x} y1={oy} x2={x - 16} y2={oy - 34} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
            <circle cx={x - 22} cy={oy - 48} r={20} fill={C.red} />
          </g>
        )}
      </Stage>
      {chip && (
        <div style={{ position: 'absolute', left: x - 200, width: 400, top: oy + R * s + 16, textAlign: 'center' }}>
          <NotToScale />
        </div>
      )}
    </>
  );
};
const NotToScale: React.FC = () => <span style={{ display: 'inline-block', background: '#e8eaf1', color: '#5d6473', borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>Not to scale</span>;

// TRUE-scale figure after the pause: 25 px per unit, circle centre (500, 474), centre path 300 px.
const R = 10;
const r = 2;
const U = 25;
const O: Pt = [500, 474];
const M = plane(O[0], O[1], U);

const Rolling: React.FC<{ t: number; ghosts?: boolean; path?: number; mode?: Mode; m?: Map; unit?: number; hot?: number; color?: string; children?: React.ReactNode }> = ({ t, ghosts, path = 0, mode = 'roll', m = M, unit = U, hot, color, children }) => (
  <>
    <Hoop m={m} unit={unit} R={R} hot={hot} />
    <Path m={m} rad={R + r} progress={path} />
    {children}
    {ghosts &&
      range(6).map((k) => ((k + 1) * TAU) / 6).filter((x) => x <= t + 1e-9).map((x, k) => {
        const q = pose(R, r, x);
        return (
          <g key={k}>
            <Ring m={m} unit={unit} r={r} p={q} ghost opacity={0.45} />
            <Badge p={m([q.c[0] * 0.62, q.c[1] * 0.62])} n={k + 1} />
          </g>
        );
      })}
    <Ring m={m} unit={unit} r={r} p={pose(R, r, t, mode)} color={color} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'laps') - 10;
  const back = wf(scene, 0, 'can');
  const q = ease(f, wf(scene, 0, 'count') - 4, 12);
  return (
    <>
      <OffFig x={560} s={0.94} t={(TAU / 8) * (ease(f, a, 60) - ease(f, back, 45))} />
      <Text x={1050} y={250} w={800} size={104} weight={900} style={{ lineHeight: 1.1 }}>
        How many turns?
      </Text>
      <div style={{ position: 'absolute', left: 1050, top: 540, width: 190, height: 190, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, transform: `scale(${0.6 + 0.4 * q + 0.12 * bump(f, wf(scene, 0, 'turns'))})` }}>?</div>
    </>
  );
};

const FIGX = 1540;

const Question: SceneComponent = ({ scene }) => {
  const r2 = wf(scene, 1, 'two');
  const r10 = wf(scene, 1, 'ten');
  const fixed = wf(scene, 1, 'fixed');
  return (
    <>
      <QCard start={0} marks={{ r: wf(scene, 1, 'radius'), fixed, R: wf(scene, 1, 'radius', 1), around: wf(scene, 2, 'once'), slip: wf(scene, 2, 'without'), ask: wf(scene, 2, 'how') }} />
      <ChoiceRow y={490} start={16} pulse={['four', 'five', 'six', 'ten', 'twelve'].map((w) => wf(scene, 3, w))} />
      <OffFig x={FIGX} pulser={r2} pulseR={r10} pin={fixed} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rr = 95;
  const F = plane(0, 825, 1);
  // A tire rolls left along a road and stops at x = 210; then the road fades and the wheel only turns in place.
  const roll = inOut(f, wf(scene, 0, 'no'), wf(scene, 0, 'skids') + 6);
  const x = 210 + rr * TAU * (1 - roll);
  const tire = fadeTo(f, wf(scene, 1, 'draw') - 16);
  const arrow = ease(f, wf(scene, 1, 'arrow') - 6, 14);
  const a = inOut(f, wf(scene, 2, 'one'), wf(scene, 2, 'points') + 10, TAU);
  const spokes = TAU * (roll - 1); // rolls left: counterclockwise
  return (
    <>
      <QCard marks={{ slip: wf(scene, 0, 'slipping'), ask: wf(scene, 1, 'full') }} />
      <ChoiceRow y={490} start={-40} />
      <OffFig x={FIGX} />
      <Stage>
        <line x1={100} y1={829} x2={1180} y2={829} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={tire} />
        <Ring m={F} unit={1} r={rr} p={{ c: [210, rr], spin: DOWN }} ghost opacity={0.4 * ease(f, wf(scene, 2, 'one'), 8)} />
        <Ring m={F} unit={1} r={rr} p={{ c: [x, rr], spin: DOWN - a }} arrow={arrow} />
        <g opacity={tire}>
          {range(3).map((k) => {
            const b = spokes + (k * Math.PI) / 3;
            return <line key={k} x1={x - 88 * Math.cos(b)} y1={730 + 88 * Math.sin(b)} x2={x + 88 * Math.cos(b)} y2={730 - 88 * Math.sin(b)} stroke={k ? C.muted : C.violet} strokeWidth={6} />;
          })}
        </g>
      </Stage>
      <Text x={360} y={650} w={830} size={54} weight={900} style={fadeUp(f, wf(scene, 2, 'one'))}>
        <span style={{ color: C.violet }}>1 full turn:</span> the arrow points the same way again
      </Text>
    </>
  );
};

/** Countdown at 3/4 size, ring centred on (x, y), heading beside it. */
const PauseRing: React.FC<{ scene: Scene; x: number; y: number; tx: number }> = ({ scene, x, y, tx }) => (
  <>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.66)', transformOrigin: `${x}px ${y}px` }}>
      <Countdown scene={scene} seconds={5} x={x} y={y + 30} tick={TICK} label={<></>} />
    </div>
    <Text x={tx} y={y - 48} w={600} size={70} weight={900}>
      Pause &amp; try it<span style={{ color: C.primary }}>!</span>
    </Text>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow y={490} start={-40} />
    <OffFig x={FIGX} />
    <PauseRing scene={scene} x={300} y={712} tx={480} />
  </>
);

// Floor: the wheel (radius 100 px) sits at distance s along the track, measured from the middle; one roll = 628 px.
const FY = 600;
const MX = 514;
const Floor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rr = 100;
  const bend = wf(scene, 5, 'curved') - 14;
  const k = Math.max(1e-6, ease(f, bend, 30) / 700); // curvature of the track
  const s = -314 + inOut(f, wf(scene, 1, 'watch'), wf(scene, 1, 'turn') + 14, 628) - inOut(f, bend + 34, lineEnd(scene, 5), 314);
  const on = (q: number, h = 0): Pt => [MX + (1 / k + h) * Math.sin(q * k), FY + 1 / k - (1 / k + h) * Math.cos(q * k)];
  const track = (a: number, b: number) => `M ${range(61).map((i) => on(a + ((b - a) * i) / 60).join(' ')).join(' L ')}`;
  const [cx, cy] = on(s, rr + 4);
  const spin = DOWN - s * k - (s + 314) / 100;
  const flat = fadeTo(f, bend - 14);
  const x0 = MX - 314;
  const x1 = MX + 314;
  const top = FY - 2 * rr - 34;
  const move = ease(f, wf(scene, 2, 'center') - 4, 12) * flat;
  const rim = ease(f, wf(scene, 2, 'one') - 4, 12) * flat;
  return (
    <>
      <Stage>
        <path d={track(-450, 450)} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        {s > -313 && <path d={track(-314, s)} fill="none" stroke={C.red} strokeWidth={12} opacity={flat} />}
        <Ring m={plane(0, 0, 1)} unit={1} r={rr} p={{ c: [x0, -(FY - rr - 4)], spin: DOWN }} ghost opacity={0.35 * ease(f, wf(scene, 1, 'watch'), 10) * flat} />
        <Ring m={plane(0, 0, 1)} unit={1} r={rr} p={{ c: [cx, -cy], spin }} />
        <g opacity={move}>
          <path d={`M ${x0} ${top + 20} V ${top} H ${x1} V ${top + 20}`} stroke={C.primary} strokeWidth={6} fill="none" strokeLinejoin="round" />
          <Label p={[MX, top - 42]} text="the center moves" color={C.primary} />
        </g>
        <Label p={[MX, FY + 58]} text="1 rim length" color={C.red} opacity={rim} />
      </Stage>
      <Text x={1080} y={180} size={52} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 3, "wheel's"))}>Wheel's rim</Text>
      <Eq x={1080} y={260} size={66} parts={[['2 \\times \\pi \\times 2', wf(scene, 3, 'two')], ['= 4\\pi', wf(scene, 3, 'four')]]} color={C.red} />
      <div style={{ ...card, left: 1080, top: 420, width: 760, padding: '30px 40px', fontSize: 58, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, wf(scene, 4, 'each')) }}>
        <span style={{ color: C.violet }}>1 full turn</span> = the <span style={{ color: C.primary }}>center</span> moves <span style={{ color: C.red }}>1 rim length</span>
      </div>
      <Text x={1080} y={650} w={760} size={52} weight={800} style={fadeUp(f, wf(scene, 5, 'curved'))}>
        Works on a curved track,<br />if nothing slips
      </Text>
    </>
  );
};

const PathScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [cx, cy] = M(pose(R, r, 0).c);
  const six = wf(scene, 5, 'six');
  const p6 = ease(f, six, 10);
  return (
    <>
      <Stage>
        <Rolling t={0} path={inOut(f, wf(scene, 2, 'goes'), wf(scene, 2, 'radius'))}>
          <Radius m={M} ang={0} len={R} text="10" color={C.ink} opacity={ease(f, wf(scene, 2, 'ten') - 3, 10)} off={[-48, 0]} />
          <Radius m={M} ang={(TAU * 3) / 8} len={R + r} text="12" color={C.primary} opacity={ease(f, wf(scene, 2, 'twelve') - 2, 10)} off={[44, -34]} />
        </Rolling>
        <circle cx={cx} cy={cy} r={16 + 10 * bump(f, wf(scene, 0, 'center'), 30)} fill={C.primary} opacity={ease(f, wf(scene, 0, 'center') - 3, 10)} />
        <g opacity={ease(f, wf(scene, 1, 'distance'), 10)}>
          <path d={`M ${cx + 66} ${cy} h 16 v ${r * U} h -16`} fill="none" stroke={C.amber} strokeWidth={7} strokeLinejoin="round" />
          <Label p={[cx + 112, cy - 20]} text="2" color={C.amber} size={56} opacity={ease(f, wf(scene, 1, 'two') - 3, 8)} />
        </g>
      </Stage>
      <Eq y={150} label="Path radius" color={C.primary} parts={[['10', wf(scene, 2, 'ten')], ['+\\,2', wf(scene, 2, 'plus')], ['= 12', wf(scene, 2, 'twelve')]]} />
      <Eq y={265} label="Path length" color={C.primary} parts={[['2 \\times \\pi \\times 12', wf(scene, 3, 'two')], ['= 24\\pi', wf(scene, 3, 'twenty-four')]]} />
      <Eq y={380} label="One turn" color={C.red} parts={[['4\\pi', wf(scene, 4, 'four')]]} />
      <Eq y={510} size={84} parts={[['24\\pi', wf(scene, 4, 'twenty-four')], ['\\div\\, 4\\pi', wf(scene, 4, 'over')], ['=', wf(scene, 4, 'gives')]]} />
      <div style={{ position: 'absolute', left: 1495, top: 490, fontSize: 130, lineHeight: 1.1, fontWeight: 900, color: C.green, opacity: p6, transform: `scale(${p6 * (1 + 0.3 * bump(f, six + 4, 24))})` }}>6</div>
      <ChoiceRow x={960} y={710} start={wf(scene, 4, 'gives') - 60} right={wf(scene, 5, 'c')} />
      <Chime start={lineEnd(scene, 5)} />
      <Confetti x={1530} y={550} start={lineEnd(scene, 5)} seed={5} />
    </>
  );
};

const Watch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 2, 'six');
  const t = interpolate(f, [wf(scene, 0, 'watch'), six], [0, TAU], { ...clamp, easing: Easing.bezier(0.2, 0.1, 0.8, 0.9) });
  return (
    <>
      <Stage><Rolling t={t} ghosts path={1} /></Stage>
      <Text x={960} y={250} w={860} size={56} weight={900} style={fadeUp(f, 0)}>
        Arrow straight down again?<br />Count <span style={{ color: C.violet }}>1 full turn</span>.
      </Text>
      <Counter y={450} n={Math.floor((6 * t) / TAU + 1e-6)} label="Full turns:" pulse={six} opacity={ease(f, 0)} />
    </>
  );
};

const Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = line(scene, 3); // the experiment starts
  const c = line(scene, 6); // rolling + trip
  const A = fadeTo(f, b - 8);
  const B = ease(f, b + 4, 12) * fadeTo(f, c - 10);
  const D = ease(f, c, 12);
  const once = wf(scene, 5, 'once');
  const slide = inOut(f, wf(scene, 4, 'always'), once, TAU);
  const roll = inOut(f, wf(scene, 6, 'wheel'), wf(scene, 6, 'way') + 14, TAU / 6);
  const rimHot = ease(f, wf(scene, 1, 'circle\'s'), 10) * fadeTo(f, line(scene, 2));
  const w = pose(R, r, roll);
  const gl = pose(R, r, slide, 'glued');
  const contact = M([R * Math.sin(slide), R * Math.cos(slide)]);
  const box = (x: number, start: number, label: string, n: string, color: string) => (
    <div style={{ ...card, left: x, top: 480, width: 330, padding: '18px 0 22px', textAlign: 'center', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>{label}</div>
      <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1.1, color }}>{n}</div>
    </div>
  );
  return (
    <>
      <Stage>
        {D > 0 ? (
          <Rolling t={roll} path={1} />
        ) : (
          <>
            <Rolling t={B > 0 ? slide : 0} path={1} mode={B > 0 ? 'glued' : 'roll'} hot={rimHot} color={B > 0 ? C.amber : undefined} />
            {/* same six spots as in `watch` */}
            {A > 0 && B <= 0 && range(6).map((k) => {
              const q = pose(R, r, ((k + 1) * TAU) / 6);
              return (
                <g key={k} opacity={A * ease(f, wf(scene, 2, 'arrow') + k * 8, 10)}>
                  {k < 5 && <Ring m={M} unit={U} r={r} p={q} ghost opacity={0.45} />}
                  <Badge p={M([q.c[0] * 0.62, q.c[1] * 0.62])} n={k + 1} />
                </g>
              );
            })}
            {B > 0 && (
              <g opacity={ease(f, wf(scene, 3, 'glue'), 10)}>
                <circle cx={contact[0]} cy={contact[1]} r={22} fill={C.amber} stroke="#fff" strokeWidth={4} />
                <Ring m={M} unit={U} r={r} p={gl} ghost color={C.amber} opacity={1} />
              </g>
            )}
          </>
        )}
        <Turn c={O} rad={200} a0={-0.85} a1={0.85} p={ease(f, wf(scene, 6, 'same'), 24)} color={C.primary} width={11} />
        <Label p={[O[0], O[1] - 130]} text="trip" color={C.primary} opacity={ease(f, wf(scene, 6, 'same'), 12)} halo={PLATE} size={56} />
        <Turn c={M(w.c)} rad={78} a0={-0.6} a1={2.6} p={ease(f, wf(scene, 6, 'same'), 24)} color={C.violet} width={11} />
        <Label p={[M(w.c)[0] + 30, M(w.c)[1] - 122]} text="roll" color={C.violet} opacity={ease(f, wf(scene, 6, 'way'), 12)} size={56} />
      </Stage>
      <Text x={960} y={250} w={860} size={84} weight={900} style={{ ...fadeUp(f, wf(scene, 0, 'why')), opacity: Math.min(ease(f, wf(scene, 0, 'why')), fadeTo(f, line(scene, 1) - 8)) }}>
        Why is <span style={{ color: C.red }}>5</span> so tempting?
      </Text>
      <Eq y={150} lw={340} label="Circle's rim" opacity={A} color={C.red} parts={[['2 \\times \\pi \\times 10', wf(scene, 1, 'rim')], ['= 20\\pi', wf(scene, 1, 'twenty')]]} />
      <Eq y={245} lw={340} label="Wheel's rim" opacity={A} parts={[['4\\pi', wf(scene, 1, 'four')]]} color={C.violet} />
      <Eq y={345} size={72} opacity={A} parts={[['20\\pi \\div 4\\pi', wf(scene, 1, 'four') + 8], ['= 5', wf(scene, 1, 'five')]]} />
      <div style={{ opacity: A }}>
        {box(960, wf(scene, 2, 'arrow'), 'rims', '5', C.red)}
        {box(1490, wf(scene, 2, 'six'), 'arrow', '6', C.violet)}
        <Text x={1390} y={510} w={160} align="center" size={130} weight={900} color={C.amber} style={{ ...fadeUp(f, wf(scene, 2, 'where')), lineHeight: 1.1 }}>?</Text>
      </div>
      <div style={{ opacity: B }}>
        <Pill x={960} y={210} color="#c77800" style={{ ...fadeUp(f, wf(scene, 3, 'glue')), fontSize: 54 }}>Glued: it can't roll</Pill>
        <Counter y={360} n={slide >= TAU - 1e-6 ? 1 : 0} label="Arrow turns:" color="#c77800" pulse={once} opacity={ease(f, wf(scene, 4, 'always'))} />
        <Text x={960} y={560} w={860} size={56} weight={900} color={C.primary} style={fadeUp(f, wf(scene, 5, 'same'))}>
          ↻ same way as the center
        </Text>
      </div>
      <Text x={960} y={210} w={900} size={60} weight={900} color={C.violet} style={fadeUp(f, wf(scene, 6, 'five'))}>rolling: 5 turns ↻</Text>
      <Text x={960} y={315} w={900} size={60} weight={900} color={C.primary} style={fadeUp(f, wf(scene, 6, 'plus'))}>the trip: 1 turn ↻</Text>
      <Eq y={440} size={100} parts={[['\\textcolor{#7b61ff}{5}', wf(scene, 6, 'five')], ['+\\,\\textcolor{#0cc281}{1}', wf(scene, 6, 'plus')], ['= 6', wf(scene, 6, 'six')]]} />
      <Pill x={960} y={640} color={C.primary} style={{ ...fadeUp(f, wf(scene, 7, 'fast')), fontSize: 54 }}>Fast check</Pill>
    </>
  );
};

const TM2 = plane(440, 545, 20);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [0, 1, 3, 5].map((i) => line(scene, i));
  const on = starts.map((s, i) => ease(f, s + (i ? 4 : -20), 10) * (i < 3 ? fadeTo(f, starts[i + 1] - 8, 0, 10) : 1));
  const inside = pose(R, r, 0, 'inside');
  const outsideIn = ease(f, wf(scene, 2, 'outside') - 4, 12);
  const add = wf(scene, 2, 'stays');
  const note = (y: number, start: number, node: React.ReactNode, color: string = C.ink) => (
    <Text x={960} y={y} w={900} size={58} weight={900} color={color} style={fadeUp(f, start)}>{node}</Text>
  );
  const big = ease(f, line(scene, 4) + 2, 12);
  return (
    <>
      <ChoiceRow y={130} start={-40} right={-30} wrong={[wf(scene, 1, 'four'), wf(scene, 0, 'five'), INF, wf(scene, 5, 'ten'), wf(scene, 3, 'twelve')]} />
      {/* B: the two rims only */}
      <div style={{ opacity: on[0] }}>
        <Stage>
          <Rolling t={0} m={TM2} unit={20} hot={ease(f, wf(scene, 0, 'rims'), 10)}>
            <Turn c={[440, 545]} rad={130} a0={-0.9} a1={0.9} p={ease(f, wf(scene, 0, 'trip') - 10, 20)} color={C.primary} width={11} />
            <Label p={[440, 545]} text="+1 trip" color={C.primary} size={56} halo={PLATE} opacity={ease(f, wf(scene, 0, 'one'), 10)} />
          </Rolling>
        </Stage>
        <Eq y={320} size={76} parts={[['20\\pi \\div 4\\pi = 5', wf(scene, 0, 'stops')]]} />
        {note(470, wf(scene, 0, 'two'), 'Two rims only')}
        {note(560, wf(scene, 0, 'forgets'), 'Missing: the trip’s 1 turn', C.red)}
      </div>
      {/* A: rolling around the inside */}
      <div style={{ opacity: on[1] }}>
        <Stage>
          <Hoop m={TM2} unit={20} R={R} />
          <Path m={TM2} rad={R - r} progress={inOut(f, wf(scene, 1, 'path') - 6, wf(scene, 1, 'eight') + 6)} color={C.red} />
          <Path m={TM2} rad={R + r} progress={1} opacity={outsideIn} />
          <Ring m={TM2} unit={20} r={r} p={inside} color={C.red} />
          <Ring m={TM2} unit={20} r={r} p={pose(R, r, 0)} opacity={outsideIn} />
          <Radius m={TM2} ang={(TAU * 3) / 8} len={R - r} text="8" color={C.red} opacity={ease(f, wf(scene, 1, 'eight'), 10)} off={[34, -30]} />
          <Tick p={[525, 372]} ok={false} opacity={ease(f, wf(scene, 2, 'inside'), 10)} />
          <Tick p={[535, 292]} ok opacity={ease(f, wf(scene, 2, 'outside') + 6, 10)} />
        </Stage>
        <Eq y={290} size={72} parts={[['10 - 2', wf(scene, 1, 'ten')], ['= 8', wf(scene, 1, 'eight')]]} />
        <Eq y={385} size={72} parts={[['2 \\times \\pi \\times 8', wf(scene, 1, 'eight') + 8], ['= 16\\pi', wf(scene, 1, 'sixteen')]]} />
        <Eq y={480} size={72} parts={[['16\\pi \\div 4\\pi = 4', wf(scene, 1, 'pi') + 6]]} />
        {note(590, wf(scene, 2, 'inside'), 'That’s the inside path', C.red)}
        <Eq y={685} size={72} color={C.green} parts={[['10 + 2 = 12', add]]} />
      </div>
      {/* E: right path, wrong rim */}
      <div style={{ opacity: on[2] }}>
        <Stage>
          <g opacity={1 - big}><Rolling t={0} path={1} m={TM2} unit={20} /></g>
          <g opacity={big}>
            <Ring m={plane(210, 500, 80)} unit={80} r={1} p={{ c: [0, 0], spin: DOWN }} arrow={0} color={C.red} />
            <Radius m={plane(210, 500, 80)} ang={Math.PI / 2} len={1} text="1" color={C.red} opacity={ease(f, wf(scene, 4, 'one'), 10)} off={[0, -30]} halo="#e9e5ff" />
            <Label p={[210, 720]} text="rim 2π" color={C.red} size={56} />
            <g opacity={ease(f, wf(scene, 4, 'our'), 10)}>
              <Ring m={plane(570, 500, 80)} unit={80} r={2} p={{ c: [0, 0], spin: DOWN }} arrow={0} />
              <Radius m={plane(570, 500, 80)} ang={Math.PI / 2} len={2} text="2" color={C.violet} opacity={ease(f, wf(scene, 4, 'two', 1), 10)} off={[0, -34]} halo="#e9e5ff" />
              <Label p={[570, 720]} text="rim 4π" color={C.violet} size={56} />
            </g>
          </g>
        </Stage>
        <Eq y={320} size={76} parts={[['24\\pi', wf(scene, 3, 'twenty-four')], ['\\div\\, 2\\pi', wf(scene, 3, 'by')], ['= 12', wf(scene, 3, 'two') + 12]]} />
        {note(470, wf(scene, 4, 'rim'), '2π is a radius-1 rim', C.red)}
        {note(560, wf(scene, 4, 'our'), 'Our wheel has radius 2')}
      </div>
      {/* D: the same slip with the circle's rim */}
      <div style={{ opacity: on[3] }}>
        <Stage><Rolling t={0} m={TM2} unit={20} hot={ease(f, wf(scene, 5, 'circle\'s'), 10)} /></Stage>
        <Eq y={320} size={76} parts={[['20\\pi', wf(scene, 5, 'twenty')], ['\\div\\, 2\\pi', wf(scene, 5, 'over')], ['= 10', wf(scene, 5, 'pi', 1)]]} />
        {note(470, wf(scene, 5, 'slip'), 'Same slip: rim 2π', C.red)}
        {note(560, wf(scene, 5, 'circle\'s'), 'And only the circle’s rim', C.red)}
      </div>
    </>
  );
};

const VCard: React.FC<{ a?: number; b?: number; ask?: number }> = ({ a = -30, b = -30, ask = -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card, left: 100, top: 128, width: 1080, padding: '28px 44px', fontSize: 54, fontWeight: 700, lineHeight: 1.32 }}>
      <div style={fadeUp(f, a)}>A wheel of <b style={{ color: C.violet, fontWeight: 900 }}>radius 3</b> rolls once around the <b style={{ fontWeight: 900 }}>outside</b> of a fixed circle.</div>
      <div style={fadeUp(f, b)}>The circle’s <b style={{ fontWeight: 900 }}>radius is 21</b>. No slipping.</div>
      <div style={{ color: '#078a5b', fontWeight: 900, ...fadeUp(f, ask) }}>How many full turns does it make?</div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard a={wf(scene, 0, 'now')} b={line(scene, 1)} ask={wf(scene, 1, 'how')} />
    <OffFig v s={1} x={FIGX} showr={wf(scene, 0, 'three') - 2} pulser={wf(scene, 0, 'three')} showR={wf(scene, 1, 'twenty-one') - 2} pulseR={wf(scene, 1, 'twenty-one')} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <OffFig v s={1} x={FIGX} />
    <PauseRing scene={scene} x={300} y={690} tx={480} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(520, 534, 1); // same off-scale radii as the question: 180 and 110 px
  const eight = wf(scene, 4, 'eight');
  const p8 = ease(f, eight, 10);
  return (
    <>
      <Stage>
        <Hoop m={m} unit={1} R={180} />
        <Path m={m} rad={290} progress={inOut(f, wf(scene, 1, 'its'), wf(scene, 1, 'radius') + 8)} />
        <Radius m={m} ang={Math.PI / 2} len={180} text="21" color={C.ink} opacity={1} size={56} />
        <Ring m={m} unit={1} r={110} p={pose(180, 110, 0)} />
        <Radius m={m} from={[24, 290]} ang={Math.PI} len={106} text="3" color={C.amber} opacity={ease(f, wf(scene, 0, 'three') - 2, 10)} off={[34, 0]} size={56} halo="#e9e5ff" />
        <Radius m={m} ang={(TAU * 5) / 8} len={290} text="24" color={C.primary} opacity={ease(f, wf(scene, 1, 'twenty-four') - 2, 10)} off={[58, 14]} size={56} />
      </Stage>
      <div style={{ position: 'absolute', left: 50, top: 134 }}><NotToScale /></div>
      <Eq y={140} label="Path radius" color={C.primary} parts={[['21', wf(scene, 1, 'twenty-one')], ['+\\,3', wf(scene, 1, 'plus')], ['= 24', wf(scene, 1, 'twenty-four')]]} />
      <Eq y={245} label="Path length" color={C.primary} parts={[['2 \\times \\pi \\times 24', wf(scene, 2, 'path')], ['= 48\\pi', wf(scene, 2, 'forty-eight')]]} />
      <Eq y={350} label="One turn" color={C.red} parts={[['2 \\times \\pi \\times 3', wf(scene, 2, 'each')], ['= 6\\pi', wf(scene, 2, 'six')]]} />
      <Eq y={480} size={84} parts={[['48\\pi', wf(scene, 3, 'forty-eight')], ['\\div\\, 6\\pi', wf(scene, 3, 'over')], ['=', wf(scene, 3, 'gives')]]} />
      <div style={{ position: 'absolute', left: 1495, top: 460, fontSize: 130, lineHeight: 1.1, fontWeight: 900, color: C.green, opacity: p8, transform: `scale(${p8 * (1 + 0.3 * bump(f, eight + 4, 24))})` }}>8</div>
      <Eq y={640} label="Check" lw={200} parts={[['21 \\div 3', wf(scene, 5, 'twenty-one')], ['= 7', wf(scene, 5, 'seven')]]} />
      <Eq x={1176} y={735} parts={[['7 + 1', wf(scene, 5, 'adds')], ['= 8\\;\\textcolor{#21c45d}{\\checkmark}', wf(scene, 5, 'eight')]]} />
      <Chime start={lineEnd(scene, 4)} />
      <Confetti x={1530} y={520} start={lineEnd(scene, 4)} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(1490, 480, 24);
  const t = inOut(f, line(scene, 1), lineEnd(scene, 1), TAU);
  return (
    <>
      <div style={{ ...card, left: 100, top: 160, width: 1010, padding: '32px 44px', fontSize: 62, fontWeight: 900, lineHeight: 1.28, ...fadeUp(f, wf(scene, 0, 'follow') - 6) }}>
        Follow the <span style={{ color: C.primary }}>center</span>:<br />
        <span style={{ color: C.violet }}>1 turn</span> moves it <span style={{ color: C.red }}>1 rim length</span>
      </div>
      <div style={{ ...card, left: 100, top: 460, width: 1010, padding: '32px 44px', fontSize: 62, fontWeight: 900, lineHeight: 1.28, ...fadeUp(f, line(scene, 1)) }}>
        Around the <span style={{ color: C.violet }}>outside</span>:<br />
        <span style={{ color: C.primary }}>path radius</span> = big + small
      </div>
      <Stage><Rolling t={t} path={1} m={m} unit={24} /></Stage>
      <SignOff start={line(scene, 2) + 12} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  floor: Floor,
  path: PathScene,
  watch: Watch,
  slide: Slide,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the off-scale figure with the wheel OUTSIDE, no centre path, no count.
export const Thumb: React.FC = () => {
  const m = plane(320, 440, 0.98);
  const p = pose(190, 130, 0);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Once', <span key="a" style={{ color: C.red }}>Around…?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Hoop m={m} unit={0.98} R={190} />
        <Ring m={m} unit={0.98} r={130} p={p} />
        <Radius m={m} ang={Math.PI / 2} len={190} text="10" color={C.ink} opacity={1} size={72} off={[0, -44]} />
        <Radius m={m} from={p.c} ang={Math.PI / 2} len={130} text="2" color={C.violet} opacity={1} size={72} off={[0, -44]} halo="#e9e5ff" />
        <Turn c={[320, 440]} rad={270} a0={0.75} a1={1.75} p={1} color={C.red} width={14} />
        <Label p={[590, 215]} text="?" color={C.red} size={130} />
      </svg>
    </ThumbFrame>
  );
};
