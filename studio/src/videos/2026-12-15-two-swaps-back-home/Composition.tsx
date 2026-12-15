import { Audio, Sequence, interpolate, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-two-swaps-back-home';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OK = C.green;
const FOCUS = C.primary;
const VIO = C.violet;
const RED = C.red;
const GREY = '#9aa0b0';
const NEVER = 1e7; // "never" frame for ease()

// ---------- generic helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, out, size = 56, color = C.ink, center }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, ...(center ? { transform: undefined } : {}) }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 42, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color }}>
    {children}
  </Fade>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      {ok ? (
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 48, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Fade>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const RuleCard: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode }> = ({ x, y, w, start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const bump = 1 + 0.08 * Math.sin(Math.min(1, Math.max(0, (f - start) / 18)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', opacity: p, transform: `scale(${(0.92 + 0.08 * p) * bump})`, background: 'rgba(12,194,129,0.14)', border: `7px solid ${FOCUS}`, borderRadius: 28, padding: '18px 28px', fontSize: 58, fontWeight: 900, boxShadow: '0 12px 36px rgba(12,194,129,0.25)' }}>
      {children}
    </div>
  );
};

// ---------- cards in places ----------
const STD = [535, 705, 875, 1045, 1215, 1385];
const lin = (x0: number, pitch: number, n: number) => Array.from({ length: n }, (_, i) => x0 + i * pitch);

type Move = { a: number; b: number; at: number; dur?: number };
type ArcSpec = { a: number; b: number; start: number; end?: number; side?: 'above' | 'below'; color?: string };
type RowProps = {
  cx: number[];
  top: number;
  w?: number;
  h?: number;
  digit?: number;
  moves?: Move[];
  homeFrom?: number | number[]; // frame from which a card at home shows its green outline + house
  focus?: { card: number; at: number; dim?: number }; // card turns primary green, the others fade
  lit?: { at: number }; // all cards turn primary green (all six counted)
  labels?: number | false; // place-number size
  slots?: boolean;
  arcs?: ArcSpec[];
  start?: number;
  out?: number;
  house?: number;
  tags?: { card: number; from: number; color: string }[]; // red / green frame on a card
};

const House: React.FC<{ x: number; y: number; size: number; p: number }> = ({ x, y, size, p }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x - size / 2, top: y, opacity: p, transform: `scale(${0.5 + 0.5 * p})`, transformOrigin: '50% 100%' }}>
    <path d="M5 20 L20 6 L35 20" fill="none" stroke={OK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 19 V35 H30 V19" fill={OK} stroke={OK} strokeWidth={3} strokeLinejoin="round" />
    <rect x={17} y={25} width={6} height={10} fill="#fff" />
  </svg>
);

const ArcArrow: React.FC<{ x1: number; x2: number; y: number; side: 'above' | 'below'; color: string; o: number; sw?: number }> = ({ x1, x2, y, side, color, o, sw = 7 }) => {
  const dx = Math.abs(x2 - x1);
  const curve = Math.min(120, 26 + dx * 0.16) * (side === 'above' ? -1 : 1);
  const id = `ah-${color.replace('#', '')}`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX={6} refY={5} markerWidth={4} markerHeight={4} orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={color} />
        </marker>
      </defs>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + 2 * curve} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" markerStart={`url(#${id})`} markerEnd={`url(#${id})`} />
    </svg>
  );
};

const Row: React.FC<RowProps> = ({ cx, top, w = 140, h = 180, digit = 72, moves = [], homeFrom = 0, focus, lit, labels = 48, slots = true, arcs = [], start, out, house = 44, tags = [] }) => {
  const f = useCurrentFrame();
  const n = cx.length;
  const rowO = (start === undefined ? 1 : ease(f, start, 10)) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (rowO <= 0) return null;
  const hf = (c: number) => (Array.isArray(homeFrom) ? homeFrom[c] ?? NEVER : homeFrom);
  // simulate the swaps
  const occ = Array.from({ length: n }, (_, i) => i); // occ[place] = card
  const arrived = Array.from({ length: n }, (_, c) => hf(c));
  type Pos = { place: number; to?: number; t: number };
  const pos: Pos[] = Array.from({ length: n }, (_, c) => ({ place: c, t: 0 }));
  const sorted = [...moves].sort((p, q) => p.at - q.at);
  let moving = false;
  for (const m of sorted) {
    const dur = m.dur ?? 20;
    if (f >= m.at + dur) {
      const ca = occ[m.a];
      const cb = occ[m.b];
      occ[m.a] = cb;
      occ[m.b] = ca;
      arrived[ca] = Math.max(hf(ca), m.at + dur);
      arrived[cb] = Math.max(hf(cb), m.at + dur);
    } else {
      if (f > m.at) {
        const t = (f - m.at) / dur;
        const ca = occ[m.a];
        const cb = occ[m.b];
        pos[ca] = { place: m.a, to: m.b, t };
        pos[cb] = { place: m.b, to: m.a, t };
        moving = true;
      }
      break;
    }
  }
  void moving;
  const placeOf = (c: number) => occ.indexOf(c);
  const lift = h * 0.32;
  const labelY = top + h + 15;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: rowO }}>
      {slots &&
        cx.map((x, i) => (
          <div key={`s${i}`}>
            <div style={{ position: 'absolute', left: x - w / 2, top, width: w, height: h, boxSizing: 'border-box', border: `4px dashed #c3c8d4`, borderRadius: Math.round(w * 0.14) }} />
            {labels !== false && (
              <div style={{ position: 'absolute', left: x - 60, width: 120, top: labelY, textAlign: 'center', fontSize: labels, fontWeight: 800, color: GREY, lineHeight: 1.1 }}>{i + 1}</div>
            )}
          </div>
        ))}
      {arcs.map((a, i) => {
        const o = ease(f, a.start, 8) * (a.end === undefined ? 1 : 1 - ease(f, a.end, 8));
        if (o <= 0) return null;
        const side = a.side ?? 'above';
        const y = side === 'above' ? top - (house + 14) : top + h + (labels === false ? 14 : 14 + labels + 18);
        return <ArcArrow key={i} x1={cx[a.a]} x2={cx[a.b]} y={y} side={side} color={a.color ?? VIO} o={o} sw={w < 110 ? 5 : 7} />;
      })}
      {Array.from({ length: n }, (_, c) => {
        const p = pos[c];
        const pl = p.to === undefined ? placeOf(c) : p.place;
        let x = cx[pl];
        let dy = 0;
        let isMoving = false;
        if (p.to !== undefined) {
          isMoving = true;
          const t = ease(f, 0, 1) * 0 + p.t;
          const e = t * t * (3 - 2 * t);
          x = cx[p.place] + (cx[p.to] - cx[p.place]) * e;
          dy = Math.sin(Math.PI * t) * lift * (p.place < p.to ? -1 : 1);
        }
        const atHome = !isMoving && pl === c;
        const hp = atHome ? ease(f, arrived[c], 8) : 0;
        const bump = atHome && arrived[c] < NEVER / 2 ? 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - arrived[c]) / 14)) * Math.PI) : 1;
        const fo = focus ? ease(f, focus.at, 14) : 0;
        const isFocus = focus?.card === c;
        const lo = lit ? ease(f, lit.at, 14) : 0;
        const fillP = Math.max(isFocus ? fo : 0, lo);
        const dimmed = focus && !isFocus && !lit ? 1 - fo * (1 - (focus.dim ?? 0.3)) : 1;
        const bg = interpolateColors(fillP, [0, 1], ['#ffffff', FOCUS]);
        const fg = interpolateColors(fillP, [0, 1], [C.ink, '#ffffff']);
        const tag = tags.find((tg) => tg.card === c);
        const tp = tag ? ease(f, tag.from, 8) : 0;
        const bw = Math.max(3, Math.round(w * 0.055));
        const border = tp > 0 ? tag!.color : hp > 0.3 ? OK : '#d5d9e4';
        return (
          <div key={c} style={{ position: 'absolute', left: x - w / 2, top: top + dy, width: w, height: h, opacity: dimmed, transform: `scale(${bump})` }}>
            <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', background: bg, color: fg, border: `${hp > 0.3 || tp > 0 ? bw + 2 : 3}px solid ${border}`, borderRadius: Math.round(w * 0.14), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: digit, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>{c + 1}</div>
            <House x={w / 2} y={-(house + 4)} size={house} p={hp} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- staircase of swaps ----------
type ChipState = 'plain' | 'glow' | 'dim' | 'hot';
const Stair: React.FC<{
  x: number; y: number; n: number; cw?: number; chh?: number; px?: number; py?: number; size?: number;
  appear: (row: number) => number;
  state?: (i: number, j: number, f: number) => ChipState;
}> = ({ x, y, n, cw = 126, chh = 66, px = 140, py = 80, size = 48, appear, state }) => {
  const f = useCurrentFrame();
  const chips: React.ReactNode[] = [];
  for (let i = 0; i < n - 1; i++) {
    const o = ease(f, appear(i), 10);
    for (let j = i + 1; j < n; j++) {
      const s = state ? state(i, j, f) : 'plain';
      const bg = s === 'hot' ? FOCUS : s === 'glow' ? 'rgba(33,196,93,0.18)' : '#ffffff';
      const fg = s === 'hot' ? '#fff' : C.ink;
      const bd = s === 'hot' || s === 'glow' ? OK : '#d5d9e4';
      chips.push(
        <div key={`${i}-${j}`} style={{ position: 'absolute', left: x + (j - i - 1) * px, top: y + i * py + (1 - o) * 14, width: cw, height: chh, boxSizing: 'border-box', borderRadius: 16, background: bg, color: fg, border: `4px solid ${bd}`, opacity: o * (s === 'dim' ? 0.28 : 1), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>
          {i + 1}–{j + 1}
        </div>,
      );
    }
  }
  return <>{chips}</>;
};

// ---------- question card (prompt + choices) ----------
const CHOICES = ['\\dfrac{32}{15}', '\\dfrac{8}{3}', '\\dfrac{14}{5}', '\\dfrac{46}{15}', '\\dfrac{10}{3}'];
const ChoiceRow: React.FC<{ x: number; y: number; gap?: number; size?: number }> = ({ x, y, gap = 22, size = 52 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
    {CHOICES.map((c, i) => (
      <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ color: C.muted, fontSize: 40 }}>{'ABCDE'[i]}</span>
        <Tex tex={c} size={size} />
      </div>
    ))}
  </div>
);

const Prompt: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1 = NEVER, m2 = NEVER }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    The numbers 1 to 6 sit in a row, in order. Two different places are picked at random and their numbers swap. Then it happens again with a fresh random pick. What is the <Mark on={m1}>expected number</Mark> of numbers that end in the place <Mark on={m2}>where they started</Mark>?
  </div>
);

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const m1 = L(0, 0.4);
  const m2 = L(0, 0.72);
  return (
    <>
      <Row cx={STD} top={250} moves={[{ a: 1, b: 4, at: m1 }, { a: 0, b: 2, at: m2 }]} arcs={[{ a: 1, b: 4, start: m1 - 8, end: m1 + 34 }, { a: 0, b: 2, start: m2 - 8, end: m2 + 34 }]} />
      <Fade start={L(1, 0.05)} style={{ left: 0, width: 1920, top: 505, textAlign: 'center', fontSize: 170, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</Fade>
      <Fade start={L(1, 0.1)} style={{ left: 0, width: 1920, top: 700, textAlign: 'center', fontSize: 56, fontWeight: 800 }}>on average, how many are still home?</Fade>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const cx = lin(535, 170, 6);
  return (
    <>
      <Prompt x={100} y={110} w={1720} size={40} m1={L(3, 0.25)} m2={L(3, 0.6)} />
      <Row
        cx={cx}
        top={355}
        h={150}
        w={118}
        digit={62}
        labels={44}
        arcs={[
          { a: 1, b: 3, start: L(1, 0.5), end: L(2, 0.0), side: 'below' },
          { a: 0, b: 2, start: L(2, 0.35), end: L(3, 0.0), side: 'below' },
        ]}
      />
      <ChoiceRow x={150} y={690} size={48} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const m1 = L(2, 0.12);
  const m2 = L(2, 0.5);
  return (
    <>
      <Fade start={L(0, 0.1)} style={{ left: 0, width: 1920, top: 125, textAlign: 'center' }}>
        <span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 48, fontWeight: 900 }}>expected = the average over many tries</span>
      </Fade>
      <Row
        cx={STD}
        top={330}
        homeFrom={[L(2, 0), NEVER, L(1, 0.35), NEVER, NEVER, NEVER]}
        moves={[{ a: 0, b: 3, at: m1 }, { a: 0, b: 3, at: m2 }]}
        arcs={[{ a: 0, b: 3, start: m1 - 6, end: m1 + 30 }, { a: 0, b: 3, start: m2 - 6, end: m2 + 30 }]}
      />
      <Fade start={L(2, 0.3)} style={{ left: 0, width: 1920, top: 640, textAlign: 'center', fontSize: 62, fontWeight: 900, color: VIO }}>leave… and come back!</Fade>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Prompt x={100} y={100} w={1150} size={38} />
    <Row cx={lin(160, 120, 6)} top={420} w={96} h={120} digit={54} labels={40} />
    <ChoiceRow x={100} y={640} gap={14} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---- solution 1 ----
const Idea: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Row cx={STD} top={190} labels={false} homeFrom={NEVER} focus={{ card: 0, at: L(0, 0.55), dim: 0.3 }} />
      {STD.map((x, i) => (
        <Fade key={i} start={L(1, 0.15 + 0.1 * i)} style={{ left: x - 75, top: 440 }}>
          <div style={{ width: 150, height: 150, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `4px solid ${i === 0 ? FOCUS : '#d5d9e4'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, lineHeight: 1.1, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <Swap at={L(3, 0.0)} />
          </div>
        </Fade>
      ))}
      {STD.slice(0, 5).map((x, i) => (
        <Fade key={`p${i}`} start={L(3, 0.2)} out={L(3, 0.62)} style={{ left: x + 90, top: 480, fontSize: 64, fontWeight: 900, color: VIO }}>+</Fade>
      ))}
      <Fade start={L(2, 0.3)} out={L(3, 0.6)} style={{ left: 0, width: 1920, top: 640, textAlign: 'center' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: 'rgba(123,97,255,0.12)', border: `4px solid ${VIO}`, borderRadius: 24, padding: '4px 30px', fontSize: 48, fontWeight: 800 }}>
          home in <Tex tex="\dfrac12" size={56} /> of tries <span style={{ color: VIO }}>→</span> <Tex tex="\dfrac12" size={56} /> point on average
        </span>
      </Fade>
      <Fade start={L(3, 0.62)} style={{ left: 0, width: 1920, top: 630, textAlign: 'center' }}>
        <span style={{ fontSize: 66, fontWeight: 900, color: FOCUS, display: 'inline-flex', alignItems: 'center', gap: 16 }}>6 × (chance for number 1)</span>
      </Fade>
    </>
  );
};

/** Scoreboard slot text: "+1 / if home", then "chance" from `at`. */
const Swap: React.FC<{ at: number }> = ({ at: t }) => {
  const f = useCurrentFrame();
  return f >= t ? (
    <span style={{ fontSize: 34, color: VIO }}>chance</span>
  ) : (
    <>
      <span style={{ fontSize: 56 }}>+1</span>
      <span style={{ fontSize: 32, color: C.muted }}>if home</span>
    </>
  );
};

const Swaps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const rowStart = [L(0, 0.55), L(0, 0.64), L(0, 0.73), L(0, 0.82), L(0, 0.9)];
  return (
    <>
      <Eq x={100} y={130} tex="6 \times 5 = 30" size={80} start={L(0, 0.2)} />
      <Eq x={100} y={270} tex="30 \div 2 = 15" size={80} start={L(0, 0.5)} color={FOCUS} />
      <Note x={100} y={390} start={L(0, 0.5)} size={44}>each swap is counted twice</Note>
      <Stair x={1000} y={150} n={6} appear={(r) => rowStart[r]} />
      <GlowRow1 x={1000} y={150} start={L(1, 0.35)} />
      <Fade start={L(1, 0.45)} style={{ left: 100, top: 520, fontSize: 64, fontWeight: 900, color: OK }}>5 of 15 swaps touch place 1</Fade>
    </>
  );
};

/** Green glow over chips 1–2 … 1–6 (row 1 of the staircase), with a bracket label. */
const GlowRow1: React.FC<{ x: number; y: number; start: number; chips?: number }> = ({ x, y, start, chips = 5 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 14, top: y - 12, width: chips * 140 - 14 + 28 - 14 + 14, height: 66 + 24, borderRadius: 24, boxSizing: 'border-box', border: `6px solid ${OK}`, background: 'rgba(33,196,93,0.16)', opacity: o }} />;
};

const Never: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const Dot: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 22 }) => {
    const f = useCurrentFrame();
    const o = ease(f, start, 8);
    return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: FOCUS, opacity: o }} />;
  };
  const Line: React.FC<{ x1: number; x2: number; y: number; start: number }> = ({ x1, x2, y, start }) => {
    const f = useCurrentFrame();
    const p = ease(f, start, 14);
    return <div style={{ position: 'absolute', left: x1, top: y - 4, width: (x2 - x1) * p, height: 8, borderRadius: 4, background: FOCUS }} />;
  };
  return (
    <>
      <Note x={100} y={120} start={L(0, 0.05)} color={FOCUS} size={52}>Way one: never touched</Note>
      <Dot x={130} y={430} start={L(0, 0.1)} />
      <Line x1={130} x2={480} y={430} start={L(0, 0.2)} />
      <Dot x={480} y={430} start={L(0, 0.5)} />
      <Line x1={480} x2={830} y={430} start={L(0, 0.55)} />
      <Dot x={830} y={430} start={L(0, 0.9)} />
      <Note x={160} y={290} start={L(0, 0.3)} color={C.ink} size={40}>1st swap<br />misses 1</Note>
      <Note x={510} y={290} start={L(0, 0.6)} color={C.ink} size={40}>2nd swap<br />misses 1</Note>
      <Eq x={190} y={460} tex="\dfrac{10}{15} = \dfrac{2}{3}" size={56} start={L(1, 0.3)} color={FOCUS} />
      <Eq x={540} y={460} tex="\dfrac{2}{3}" size={56} start={L(2, 0.05)} color={FOCUS} />
      <Eq x={190} y={650} tex="\dfrac{2}{3} \times \dfrac{2}{3} = \dfrac{4}{9}" size={72} start={L(2, 0.5)} color={OK} />
      <Stair x={1100} y={150} n={6} appear={() => -20} state={(i, _j, f) => (i === 0 && f >= L(1, 0.2) ? 'dim' : 'plain')} />
      <NeverGlow start={L(1, 0.2)} />
    </>
  );
};

/** Staircase chips of rows 2–5 (the 10 that miss place 1) get a green outline from `start`. */
const NeverGlow: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const x = 1100;
  const y = 150;
  const boxes: React.ReactNode[] = [];
  for (let i = 1; i < 5; i++) {
    boxes.push(<div key={i} style={{ position: 'absolute', left: x - 8, top: y + i * 80 - 8, width: (5 - i) * 140 - 14 + 16, height: 66 + 16, borderRadius: 20, boxSizing: 'border-box', border: `6px solid ${OK}`, background: 'rgba(33,196,93,0.12)', opacity: o }} />);
  }
  return <>{boxes}</>;
};

const Back: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const m1 = L(1, 0.25);
  const m2 = L(2, 0.2);
  const cx = lin(1090, 105, 6);
  const stairState = (i: number, j: number, f: number): ChipState => {
    const lit = f >= L(2, 0.0);
    const dim = f >= L(3, 0.0) && f < L(4, 0.0);
    if (lit && i === 0 && j === 3) return dim ? 'plain' : 'hot';
    return dim ? 'dim' : 'plain';
  };
  const GhostRow: React.FC<{ y: number; nums: number[]; start: number; label: string; mkAt: number }> = ({ y, nums, start, label, mkAt }) => {
    const f = useCurrentFrame();
    const o = ease(f, start, 10) * (1 - ease(f, L(4, 0.0), 10));
    if (o <= 0) return null;
    return (
      <div style={{ position: 'absolute', left: 80, top: y, opacity: o }}>
        <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, marginBottom: 8 }}>{label}</div>
        <div style={{ display: 'flex', gap: 10 }}>
          {nums.map((n, i) => (
            <div key={i} style={{ width: 84, height: 96, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${n === 1 ? FOCUS : '#d5d9e4'}`, background: n === 1 ? FOCUS : '#fff', color: n === 1 ? '#fff' : GREY, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{n}</div>
          ))}
        </div>
        <Mk x={670} y={44} ok={false} start={mkAt} size={56} />
      </div>
    );
  };
  return (
    <>
      <Note x={100} y={110} start={L(0, 0.05)} color={VIO} size={52}>Way two: leave and come back</Note>
      <Fade start={L(0, 0.5)} style={{ left: 100, top: 185, display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 800 }}>
        1st swap touches 1: <Tex tex="\dfrac{5}{15} = \dfrac{1}{3}" size={52} />
      </Fade>
      <Eq x={100} y={310} tex="\dfrac{2}{3} \times \dfrac{2}{3} = \dfrac{4}{9}" size={52} start={L(0, 0.7)} color={OK} />
      <Eq x={100} y={470} tex="\dfrac{1}{3} \times \dfrac{1}{15} = \dfrac{1}{45}" size={56} start={L(4, 0.45)} color={OK} />
      <Row cx={cx} top={140} w={90} h={110} digit={50} labels={40} homeFrom={[0, NEVER, NEVER, NEVER, NEVER, NEVER]} focus={{ card: 0, at: 0, dim: 0.35 }} moves={[{ a: 0, b: 3, at: m1 }, { a: 0, b: 3, at: m2 }]} arcs={[{ a: 0, b: 3, start: m1 - 6, end: m1 + 30 }, { a: 0, b: 3, start: m2 - 6, end: m2 + 30 }]} />
      <Stair x={1030} y={440} n={6} cw={104} chh={54} px={116} py={62} size={40} appear={(r) => L(1, 0.05 + 0.04 * r)} state={stairState} />
      <GhostRow y={470} nums={[4, 2, 3, 5, 1, 6]} start={L(3, 0.12)} label="then swap 4–5: card 1 goes to place 5" mkAt={L(3, 0.45)} />
      <GhostRow y={650} nums={[4, 3, 2, 1, 5, 6]} start={L(3, 0.5)} label="then swap 2–3: card 1 stays in place 4" mkAt={L(3, 0.8)} />
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const ans = L(3, 0.75);
  return (
    <>
      <Eq x={100} y={140} tex="\dfrac{4}{9} = \dfrac{20}{45}" size={52} start={L(0, 0.15)} />
      <Eq x={100} y={290} tex="\dfrac{20}{45} + \dfrac{1}{45} = \dfrac{21}{45}" size={52} start={L(0, 0.5)} />
      <Fade start={L(1, 0.1)} style={{ left: 100, top: 450 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <div style={{ border: `6px solid ${OK}`, background: 'rgba(33,196,93,0.15)', borderRadius: 20, padding: '4px 26px' }}>
            <Tex tex="= \dfrac{7}{15}" size={56} color={OK} />
          </div>
          <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>chance number 1 ends home</span>
        </div>
      </Fade>
      <Row cx={lin(1050, 112, 6)} top={160} w={96} h={120} digit={54} labels={false} lit={{ at: L(2, 0.1) }} homeFrom={L(2, 0.1)} />
      <Eq x={1000} y={360} tex="6 \times \dfrac{7}{15}" size={56} start={L(2, 0.4)} />
      <Eq x={1240} y={360} tex="= \dfrac{42}{15} = \dfrac{14}{5}" size={56} start={L(3, 0.2)} />
      <Fade start={ans} style={{ left: 1000, top: 560 }}>
        <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22 }}>
          C · <Tex tex="\dfrac{14}{5}" size={64} color="#fff" />
        </div>
      </Fade>
      <Chime start={L(3, 1.0) - 6} />
      <Confetti x={1250} y={620} start={ans} seed={5} />
    </>
  );
};

// ---- solution 2 ----
const COLX = [330, 960, 1590];
const MINI = (c: number) => lin(c - 245, 98, 6);
const miniProps = { w: 86, h: 108, digit: 48, labels: false as const, house: 38 };

const Kinds: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const ROW = 330;
  const h1 = L(1, 0.25);
  const h2 = L(1, 0.5);
  const k2a = L(2, 0.18);
  const k2b = L(2, 0.5);
  const k3a = L(5, 0.18);
  const k3b = L(5, 0.5);
  return (
    <>
      <Eq x={560} y={115} tex="15 \times 15 = 225" size={80} start={L(0, 0.35)} />
      <Note x={1190} y={133} start={L(0, 0.55)} size={44}>pairs of swaps</Note>
      {/* kind 1 */}
      <Note x={COLX[0] - 250} y={235} start={L(1, 0.0)} color={FOCUS} size={42}>Kind 1: same swap twice</Note>
      <Row cx={MINI(COLX[0])} top={ROW} {...miniProps} start={L(1, 0.0)} moves={[{ a: 0, b: 3, at: h1 }, { a: 0, b: 3, at: h2 }]} arcs={[{ a: 0, b: 3, start: h1 - 6, end: h1 + 30, side: 'below' }, { a: 0, b: 3, start: h2 - 6, end: h2 + 30, side: 'below' }]} />
      <Note x={COLX[0] - 250} y={500} start={L(1, 0.05)} color={C.ink} size={44}>swaps 1–4, 1–4</Note>
      <Note x={COLX[0] - 250} y={555} start={L(1, 0.75)} color={OK} size={52}>6 home</Note>
      <Eq x={COLX[0] - 250} y={630} tex="15 \text{ pairs}" size={56} start={L(1, 0.85)} />
      {/* kind 2 */}
      <Note x={COLX[1] - 250} y={235} start={L(2, 0.0)} color={VIO} size={42}>Kind 2: share one place</Note>
      <Row cx={MINI(COLX[1])} top={ROW} {...miniProps} start={L(2, 0.0)} moves={[{ a: 0, b: 3, at: k2a }, { a: 3, b: 4, at: k2b }]} arcs={[{ a: 0, b: 3, start: k2a - 6, end: k2a + 30, side: 'below' }, { a: 3, b: 4, start: k2b - 6, end: k2b + 30, side: 'below' }]} />
      <Note x={COLX[1] - 250} y={500} start={L(2, 0.05)} color={C.ink} size={44}>swaps 1–4, then 4–5</Note>
      <Note x={COLX[1] - 250} y={555} start={L(2, 0.8)} color={OK} size={52}>3 home</Note>
      <Eq x={COLX[1] - 250} y={625} tex="2 \times 4 = 8" size={56} start={L(3, 0.45)} />
      <Eq x={COLX[1] - 250} y={705} tex="15 \times 8 = 120" size={56} start={L(4, 0.4)} />
      {/* kind 3 */}
      <Note x={COLX[2] - 250} y={235} start={L(5, 0.0)} color={C.amber} size={42}>Kind 3: share no place</Note>
      <Row cx={MINI(COLX[2])} top={ROW} {...miniProps} start={L(5, 0.0)} moves={[{ a: 0, b: 1, at: k3a }, { a: 2, b: 3, at: k3b }]} arcs={[{ a: 0, b: 1, start: k3a - 6, end: k3a + 30, side: 'below' }, { a: 2, b: 3, start: k3b - 6, end: k3b + 30, side: 'below' }]} />
      <Note x={COLX[2] - 250} y={500} start={L(5, 0.05)} color={C.ink} size={44}>swaps 1–2, then 3–4</Note>
      <Note x={COLX[2] - 250} y={555} start={L(5, 0.8)} color={OK} size={52}>2 home</Note>
      <Note x={COLX[2] - 250} y={625} start={L(6, 0.15)} color={C.ink} size={44}>4 places left → 6 swaps</Note>
      <Eq x={COLX[2] - 250} y={690} tex="15 \times 6 = 90" size={56} start={L(6, 0.5)} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const fin = (a: number, b: number, c: number, d: number) => [{ a, b, at: -60 }, { a: c, b: d, at: -30 }];
  const k1 = [{ a: 0, b: 3, at: -90 }, { a: 0, b: 3, at: -60 }];
  const k2 = fin(0, 3, 3, 4);
  const k3 = fin(0, 1, 2, 3);
  const mods = [k1, k2, k3];
  const ans = L(2, 0.8);
  return (
    <>
      {COLX.map((c, i) => (
        <Row key={i} cx={MINI(c)} top={150} {...miniProps} moves={mods[i]} />
      ))}
      <Eq x={COLX[0] - 130} y={310} tex="15 \times 6" size={60} start={L(0, 0.3)} />
      <Eq x={COLX[1] - 150} y={310} tex="+\ 120 \times 3" size={60} start={L(0, 0.55)} />
      <Eq x={COLX[2] - 130} y={310} tex="+\ 90 \times 2" size={60} start={L(0, 0.8)} />
      <Eq x={420} y={430} tex="= 90 + 360 + 180 = 630" size={68} start={L(1, 0.35)} />
      <Fade start={ans} style={{ left: 420, top: 550 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Tex tex="630 \div 225 = \dfrac{14}{5}" size={72} color={OK} />
          <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </Fade>
      <Chime start={L(2, 1.0) - 6} />
      <Fade start={L(3, 0.15)} style={{ left: 200, top: 740 }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 46, fontWeight: 900 }}>few kinds → list them</div>
      </Fade>
      <Fade start={L(3, 0.5)} style={{ left: 1000, top: 740 }}>
        <div style={{ background: FOCUS, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 46, fontWeight: 900 }}>long list → follow one number</div>
      </Fade>
    </>
  );
};

// ---- traps ----
const TrapChip: React.FC<{ letter: string; tex: string; start: number; out?: number }> = ({ letter, tex, start, out }) => (
  <Fade start={start} out={out} style={{ left: 100, top: 130 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(239,67,67,0.12)', border: `6px solid ${RED}`, borderRadius: 26, padding: '14px 36px', fontSize: 56, fontWeight: 900, color: RED }}>
      {letter} <Tex tex={tex} size={52} color={RED} />
    </div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const aS = L(1, 0.0);
  const dS = L(4, 0.0);
  const eS = L(5, 0.0);
  const flash = (f: number) => {
    const t = f - L(3, 0.12);
    if (t < 0 || t >= 60) return 0;
    return Math.sin(((t % 30) / 30) * Math.PI);
  };
  const VennLens: React.FC = () => {
    const f = useCurrentFrame();
    const o = ease(f, L(3, 0.0), 10) * (1 - ease(f, L(3, 0.95), 10));
    const fl = flash(f);
    return (
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <defs>
          <clipPath id="lensA"><circle cx={850} cy={390} r={120} /></clipPath>
        </defs>
        <circle cx={850} cy={390} r={120} fill="rgba(123,97,255,0.12)" stroke={VIO} strokeWidth={6} />
        <circle cx={1010} cy={390} r={120} fill="rgba(60,131,246,0.12)" stroke={C.blue} strokeWidth={6} />
        <circle cx={1010} cy={390} r={120} fill={RED} opacity={0.15 + 0.6 * fl} clipPath="url(#lensA)" />
      </svg>
    );
  };
  return (
    <>
      {/* B */}
      <TrapChip letter="B" tex="\dfrac{8}{3}" start={L(0, 0.05)} out={aS - 12} />
      <Eq x={100} y={330} tex="6 \times \dfrac{4}{9} = \dfrac{8}{3}" size={64} start={L(0, 0.35)} out={aS - 12} color={RED} />
      <Fade start={L(0, 0.6)} out={aS - 12} style={{ left: 100, top: 560 }}>
        <div style={{ border: `5px dashed ${GREY}`, borderRadius: 20, padding: '10px 30px', fontSize: 48, fontWeight: 800, color: GREY }}>+ numbers that come back: missing</div>
      </Fade>
      <Mk x={1250} y={350} ok={false} start={L(0, 0.75)} out={aS - 12} size={90} />
      {/* A */}
      <TrapChip letter="A" tex="\dfrac{32}{15}" start={aS + 4} out={dS - 12} />
      <Eq x={100} y={300} tex="1 - \dfrac{1}{3} - \dfrac{1}{3}" size={56} start={L(1, 0.35)} out={L(3, 0.0)} color={RED} />
      <Eq x={420} y={300} tex="= \dfrac{1}{3}" size={56} start={L(2, 0.05)} out={L(3, 0.0)} color={RED} />
      <Eq x={100} y={450} tex="\dfrac{1}{3} \text{, not } \dfrac{4}{9}" size={56} start={L(2, 0.25)} out={L(3, 0.0)} />
      <Eq x={100} y={610} tex="\left(\dfrac{1}{3} + \dfrac{1}{45}\right) \times 6 = \dfrac{32}{15}" size={56} start={L(2, 0.6)} out={L(3, 0.0)} color={RED} />
      <Mk x={1250} y={350} ok={false} start={L(1, 0.5)} out={dS - 12} size={90} />
      <VennLens />
      <Note x={420} y={205} start={L(3, 0.0)} out={L(3, 0.95)} color={VIO} size={42}>1st swap touches 1</Note>
      <Note x={900} y={205} start={L(3, 0.0)} out={L(3, 0.95)} color={C.blue} size={42}>2nd swap touches 1</Note>
      <Note x={760} y={525} start={L(3, 0.1)} out={L(3, 0.95)} color={RED} size={42}>subtracted twice</Note>
      <Eq x={420} y={560} tex="\dfrac{2}{3} \times \dfrac{2}{3} = \dfrac{4}{9}" size={56} start={L(3, 0.6)} out={dS - 12} color={OK} />
      <Mk x={950} y={595} ok start={L(3, 0.72)} out={dS - 12} size={64} />
      {/* D */}
      <TrapChip letter="D" tex="\dfrac{46}{15}" start={dS + 4} out={eS - 12} />
      <Eq x={100} y={300} tex="\left(\dfrac{4}{9} + \textcolor{#ef4343}{\boxed{\phantom{\dfrac{1}{3} \times}}}\ \dfrac{1}{15}\right) \times 6 = \dfrac{46}{15}" size={56} start={dS + 20} out={eS - 12} />
      <Fade start={dS + 70} out={eS - 12} style={{ left: 100, top: 590, display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 900, color: RED }}>
        skips the <Tex tex="\dfrac{1}{3} \times" size={52} color={RED} />
      </Fade>
      <Mk x={1450} y={330} ok={false} start={dS + 60} out={eS - 12} size={90} />
      {/* E */}
      <TrapChip letter="E" tex="\dfrac{10}{3}" start={eS + 4} />
      <Row cx={STD} top={240} h={150} w={118} digit={62} labels={44} homeFrom={NEVER} focus={{ card: 0, at: eS - 40, dim: 0.35 }} moves={[{ a: 0, b: 3, at: -30 }, { a: 3, b: 4, at: L(7, 0.15) }]} start={eS - 10} arcs={[{ a: 3, b: 4, start: L(7, 0.08), end: L(7, 0.5) }]} />
      <Mk x={1480} y={265} ok={false} start={L(7, 0.4)} size={72} />
      {[
        ['1–4', 0],
        ['2–4', 1],
        ['3–4', 2],
        ['4–5', 3],
        ['4–6', 4],
      ].map(([t, i]) => (
        <TrapSwap key={t as string} x={330 + (i as number) * 235} y={600} label={t as string} start={eS + 40 + (i as number) * 12} bad={t === '4–5'} good={t === '1–4'} badAt={L(7, 0.3)} goodAt={L(7, 0.65)} />
      ))}
      <Fade start={eS + 30} style={{ left: 330, top: 505, fontSize: 44, fontWeight: 800, color: C.muted }}>swaps that touch place 4</Fade>
      <Eq x={100} y={685} tex="\left(\dfrac{4}{9} + \dfrac{1}{3}\times\dfrac{5}{15}\right)\times 6 = \dfrac{10}{3}" size={46} start={L(6, 0.3)} color={RED} />
      <Fade start={L(7, 0.7)} style={{ left: 1130, top: 745, fontSize: 46, fontWeight: 900, color: OK }}>only 1 of 5 brings it home</Fade>
    </>
  );
};

const TrapSwap: React.FC<{ x: number; y: number; label: string; start: number; bad: boolean; good: boolean; badAt: number; goodAt: number }> = ({ x, y, label, start, bad, good, badAt, goodAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const b = bad ? ease(f, badAt, 8) : 0;
  const g = good ? ease(f, goodAt, 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 16, opacity: o }}>
      <div style={{ width: 150, height: 70, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${b > 0 ? RED : g > 0 ? OK : '#d5d9e4'}`, background: b > 0 ? 'rgba(239,67,67,0.14)' : g > 0 ? 'rgba(33,196,93,0.18)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800 }}>{label}</div>
      {bad && <Mk x={90} y={-30} ok={false} start={badAt} size={52} />}
      {good && <Mk x={90} y={-30} ok start={goodAt} size={52} />}
    </div>
  );
};

// ---- variant ----
const V5 = lin(620, 170, 5);
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const m1 = L(0, 0.45);
  const m2 = L(0, 0.75);
  return (
    <>
      <Fade start={L(0, 0.05)} style={{ left: 0, width: 1920, top: 130, textAlign: 'center', fontSize: 62, fontWeight: 900 }}>Numbers 1 to 5, two random swaps</Fade>
      <Row cx={V5} top={300} homeFrom={NEVER} arcs={[{ a: 1, b: 3, start: m1 - 10, end: m1 + 20 }, { a: 0, b: 2, start: m2 - 10, end: m2 + 20 }]} />
      <Fade start={L(1, 0.1)} style={{ left: 0, width: 1920, top: 640, textAlign: 'center', fontSize: 56, fontWeight: 800, color: VIO }}>Expected number that end where they started?</Fade>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fade start={-30} style={{ left: 100, top: 160, fontSize: 56, fontWeight: 900 }}>Numbers 1 to 5, two random swaps</Fade>
    <Row cx={lin(200, 130, 5)} top={290} w={100} h={130} digit={56} labels={40} homeFrom={NEVER} start={-30} />
    <Fade start={-30} style={{ left: 100, top: 560, fontSize: 52, fontWeight: 800, color: VIO }}>Expected number that end where they started?</Fade>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const ans = L(4, 0.72);
  return (
    <>
      <Eq x={100} y={100} tex="5 \times 4 \div 2 = 10" size={64} start={L(0, 0.2)} />
      <Stair x={1050} y={140} n={5} appear={(r) => L(0, 0.35 + 0.1 * r)} />
      <GlowRow1 x={1050} y={140} start={L(0, 0.75)} chips={4} />
      <Note x={1050} y={480} start={L(0, 0.85)} color={OK} size={46}>4 touch place 1</Note>
      <Eq x={100} y={190} tex="\dfrac{6}{10} \times \dfrac{6}{10} = \dfrac{9}{25}" size={48} start={L(1, 0.3)} />
      <Note x={540} y={240} start={L(1, 0.3)} size={40} color={C.ink}>never touched</Note>
      <Eq x={100} y={335} tex="\dfrac{4}{10} \times \dfrac{1}{10} = \dfrac{1}{25}" size={48} start={L(2, 0.5)} />
      <Note x={540} y={385} start={L(2, 0.5)} size={40} color={VIO}>leave and come back</Note>
      <Eq x={100} y={480} tex="\dfrac{9}{25} + \dfrac{1}{25} = \dfrac{10}{25} = \dfrac{2}{5}" size={48} start={L(3, 0.3)} />
      <Eq x={100} y={640} tex="5 \times \dfrac{2}{5} = 2" size={56} start={L(4, 0.3)} color={OK} />
      <Fade start={ans} style={{ left: 560, top: 655 }}>
        <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '6px 52px', fontSize: 80, fontWeight: 900 }}>2</div>
      </Fade>
      <Chime start={L(4, 1.0) - 6} />
      <Confetti x={610} y={700} start={ans} seed={9} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const f = useCurrentFrame();
  const t = L(1, 0.3);
  const o1 = ease(f, L(1, 0.05), 12);
  const o2 = ease(f, L(1, 0.4), 12);
  const loop = Math.sin(Math.min(1, Math.max(0, (f - t) / 40)) * Math.PI);
  return (
    <>
      <RuleCard x={160} y={110} w={1600} start={L(0, 0.15)}>
        <div style={{ fontSize: 56 }}>Expected count = add up each item's chance</div>
        <div style={{ marginTop: 6, color: FOCUS }}>All alike? One chance × how many</div>
      </RuleCard>
      {/* icon 1: never moves */}
      <div style={{ position: 'absolute', left: 280, top: 450, width: 560, opacity: o1, textAlign: 'center' }}>
        <div style={{ position: 'relative', height: 230 }}>
          <div style={{ position: 'absolute', left: 205, top: 50, width: 150, height: 170, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `9px solid ${OK}`, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div>
          <House x={280} y={0} size={56} p={1} />
        </div>
        <div style={{ fontSize: 52, fontWeight: 900 }}>never moves</div>
      </div>
      {/* icon 2: leaves and comes straight back */}
      <div style={{ position: 'absolute', left: 1080, top: 450, width: 560, opacity: o2, textAlign: 'center' }}>
        <div style={{ position: 'relative', height: 230 }}>
          <div style={{ position: 'absolute', left: 100 + loop * 190, top: 50 - loop * 25, width: 150, height: 170, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `9px solid ${loop < 0.05 ? OK : '#d5d9e4'}`, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div>
          <svg width={560} height={230} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d="M 175 36 Q 280 -30 385 36" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
            <path d="M 385 36 L 368 20 M 385 36 L 364 44" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
            <path d="M 385 36 Q 280 -30 175 36" fill="none" stroke="none" />
          </svg>
        </div>
        <div style={{ fontSize: 52, fontWeight: 900 }}>leaves → comes straight back</div>
      </div>
      <SignOff start={L(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-idea': Idea,
  'sol1-swaps': Swaps,
  'sol1-never': Never,
  'sol1-back': Back,
  'sol1-answer': Answer,
  'sol2-kinds': Kinds,
  'sol2-total': Total,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- YouTube thumbnail: cards with two swap arcs (places 2–5 and 1–3) + a round trip on card 1. No answer, no choices. ----------
const TW = 100;
const TH = 130;
const TP = 112;
export const Thumb: React.FC = () => {
  const x0 = 56;
  const cxs = lin(x0 + TW / 2, TP, 6);
  const topY = 230;
  const arc = (a: number, b: number, hgt: number, color: string) => `M ${cxs[a]} ${topY - 6} Q ${(cxs[a] + cxs[b]) / 2} ${topY - 6 - hgt * 2} ${cxs[b]} ${topY - 6}`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="h">It's <span style={{ color: RED }}>8/3</span>?</span>]}>
      <div style={{ position: 'relative', width: 700, height: 420, marginLeft: -40 }}>
        <svg width={700} height={420} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs>
            <marker id="tha" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={4} markerHeight={4} orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={VIO} /></marker>
          </defs>
          <path d={arc(1, 4, 100, VIO)} fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" markerStart="url(#tha)" markerEnd="url(#tha)" />
          <path d={arc(0, 2, 70, VIO)} fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" markerStart="url(#tha)" markerEnd="url(#tha)" opacity={0.85} />
          <path d={`M ${cxs[0] - 30} ${topY + TH + 16} Q ${cxs[0]} ${topY + TH + 80} ${cxs[0] + 34} ${topY + TH + 16}`} fill="none" stroke={FOCUS} strokeWidth={9} strokeLinecap="round" markerEnd="url(#tha)" />
        </svg>
        {cxs.map((x, i) => (
          <div key={i} style={{ position: 'absolute', left: x - TW / 2, top: topY, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 18, background: i === 0 ? FOCUS : '#fff', color: i === 0 ? '#fff' : C.ink, border: '4px solid #d5d9e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, boxShadow: '0 8px 22px rgba(30,40,80,0.12)' }}>{i + 1}</div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
void interpolate;
void pop;
