import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-lemonade-missing-bar';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const AMB = '#f5a524'; // Friday
const MEAN = '#0cc281';
const MED = '#7b61ff';
const RED = C.red;
const OK = C.green;
const BAR = '#cfd5e3';
const GREYTOK = '#e4e8f1';
const U = 7.7; // px per cup in the bank figure
const VALS = [14, 22, 18, 10];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const win = (f: number, a: number, b = 1e9, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));

// ---------- small blocks ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - o) * 24}px)`, ...style, opacity: o }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = MED, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 215, top: y - 100, width: 430, height: 200, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

/** Green check + content, visible from `start` until `end`. */
const Chk: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 10);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <svg width={54} height={54} viewBox="0 0 54 54" style={{ flex: '0 0 auto' }}>
        <circle cx={27} cy={27} r={27} fill={C.primary} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

/** Three amber number pills that slide together into `a + b + c = total`. */
const Gather: React.FC<{ vals: string[]; total: string; x: number; y: number; start: number; moveAt: number; plusAt: number; eqAt: number }> = ({ vals, total, x, y, start, moveAt, plusAt, eqAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o < 0.01) return null;
  const gap = lerp(140, 6, ease(f, moveAt, 26));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, opacity: o, whiteSpace: 'nowrap' }}>
      {vals.map((v, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap }}>
          {i > 0 && <div style={{ width: 44, textAlign: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, plusAt, 8) }}>+</div>}
          <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 64, fontWeight: 900 }}>{v}</div>
        </div>
      ))}
      <div style={{ opacity: ease(f, eqAt, 10) }}>
        <Tex tex={`= ${total}`} size={72} color={OK} />
      </div>
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 54 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: p }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Little lemonade glass. */
const Cup: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg width={110 * s} height={140 * s} viewBox="0 0 110 140" style={{ position: 'absolute', left: x, top: y }}>
    <path d="M62 4 L74 52" stroke="#e0554a" strokeWidth={7} strokeLinecap="round" />
    <path d="M14 36 L96 36 L84 128 Q82 136 74 136 L36 136 Q28 136 26 128 Z" fill="#fff6c2" stroke="#e8b923" strokeWidth={6} strokeLinejoin="round" />
    <path d="M19 66 L91 66 L84 128 Q82 136 74 136 L36 136 Q28 136 26 128 Z" fill="#fde047" />
    <circle cx={92} cy={38} r={22} fill="#fde047" stroke="#e8b923" strokeWidth={5} />
    <path d="M92 18 L92 58 M72 38 L112 38 M78 24 L106 52 M106 24 L78 52" stroke="#e8b923" strokeWidth={3} />
  </svg>
);

// ---------- the bar chart (bank geometry: 7.7 px per cup, bars 57 apart, 34.2 wide) ----------
type FriBar = { v: number; o?: number; solid?: boolean; label?: number };
type ChartProps = {
  K: number; ox: number; oy: number; max?: number; vals?: number[]; names?: string[];
  labels?: number[]; fri?: FriBar[]; slot?: number; q?: number; qPulse?: number; hi?: number; hiO?: number; o?: number; yTitle?: boolean;
  slotH?: number; yLabel?: string;
};
const barX = (ox: number, K: number, i: number) => ox + (11.4 + 57 * i) * K;
const barCx = (ox: number, K: number, i: number) => barX(ox, K, i) + 17.1 * K;
const Chart: React.FC<ChartProps> = ({ K, ox, oy, max = 24, vals = VALS, names = DAYS, labels = [1, 1, 1, 1], fri = [], slot = 1, q = 1, qPulse = 0, hi, hiO = 1, o = 1, yTitle = true, slotH = max, yLabel = 'Cups sold' }) => {
  const fs = Math.max(30, 16 * K);
  const W = 285 * K;
  const top = oy - max * U * K;
  const bw = 34.2 * K;
  const gl: number[] = [];
  for (let c = 2; c <= max; c += 2) gl.push(c);
  const friX = barX(ox, K, 4);
  return (
    <g opacity={o}>
      {gl.map((c) => <line key={c} x1={ox} x2={ox + W} y1={oy - c * U * K} y2={oy - c * U * K} stroke={C.line} strokeWidth={2} />)}
      <line x1={ox} x2={ox} y1={oy} y2={top} stroke={C.muted} strokeWidth={4} />
      <line x1={ox} x2={ox + W} y1={oy} y2={oy} stroke={C.muted} strokeWidth={4} />
      {yTitle && (
        <text transform={`translate(${ox - 30} ${(oy + top) / 2}) rotate(-90)`} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={fs} fill={C.muted}>
          {yLabel}
        </text>
      )}
      {names.map((d, i) => (
        <text key={d} x={barCx(ox, K, i)} y={oy + fs + 10} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={fs} fill={i === 4 ? AMB : C.ink}>
          {d}
        </text>
      ))}
      {vals.map((v, i) => (
        <g key={i}>
          <rect x={barX(ox, K, i)} y={oy - v * U * K} width={bw} height={v * U * K} rx={4} fill={BAR} />
          {i === hi && <rect x={barX(ox, K, i) - 5} y={oy - v * U * K - 5} width={bw + 10} height={v * U * K + 5} rx={8} fill="none" stroke={RED} strokeWidth={7} opacity={hiO} />}
          <text x={barCx(ox, K, i)} y={oy - v * U * K - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(40, 22 * K)} fill={C.ink} opacity={labels[i]}>
            {v}
          </text>
        </g>
      ))}
      {slot > 0.01 && (
        <g opacity={slot}>
          <rect x={friX} y={oy - slotH * U * K} width={bw} height={slotH * U * K} rx={6} fill="none" stroke={AMB} strokeWidth={5} strokeDasharray="16 12" />
          <text x={friX + bw / 2} y={oy - (slotH * U * K) / 2 + 36 * K * (1 + 0.25 * qPulse) * 0.5} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(60, 40 * K) * (1 + 0.3 * qPulse)} fill={AMB} opacity={q}>
            ?
          </text>
        </g>
      )}
      {fri.map((b, i) => (
        <g key={i} opacity={b.o ?? 1}>
          <rect x={friX} y={oy - b.v * U * K} width={bw} height={Math.max(0, b.v * U * K)} rx={4} fill={AMB} fillOpacity={b.solid ? 0.95 : 0.55} stroke={AMB} strokeWidth={4} />
          {(b.label ?? 0) > 0.02 && b.v > 0 && (
            <text x={friX + bw / 2} y={oy - b.v * U * K - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(40, 22 * K)} fill={AMB} opacity={b.label}>
              {Math.round(b.v)}
            </text>
          )}
        </g>
      ))}
    </g>
  );
};

/** A ghost Friday bar that grows to `v` starting at frame `a`. */
const grow = (f: number, a: number, v: number, dur = 20) => v * ease(f, a, dur);

// ---------- sorted row ----------
const SLOT_Y = 250;
const SLOT_S = 120;
const slotX = (i: number) => 800 + 175 * i;
type Step = { t: number; slots: number[] };
/** Interpolated slot index of token k given config steps (last step at or before f, eased from the previous one). */
const slotAt = (f: number, steps: Step[], k: number, dur = 18) => {
  let cur = 0;
  for (let i = 0; i < steps.length; i++) if (f >= steps[i].t) cur = i;
  if (cur === 0) return steps[0].slots[k];
  return lerp(steps[cur - 1].slots[k], steps[cur].slots[k], ease(f, steps[cur].t, dur));
};
const CFG = {
  none: [0, 1, 2, 3, 4],
  low: [1, 2, 3, 4, 0],
  mid: [0, 1, 3, 4, 2],
  high: [0, 1, 2, 3, 4],
};
const Token: React.FC<{ x: number; y: number; label: string; kind: 'grey' | 'amber' | 'blank'; o?: number; scale?: number }> = ({ x, y, label, kind, o = 1, scale = 1 }) => {
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - SLOT_S / 2, top: y - SLOT_S / 2, width: SLOT_S, height: SLOT_S, borderRadius: 28, background: kind === 'amber' ? AMB : GREYTOK, color: kind === 'amber' ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, opacity: o, transform: `scale(${scale})` }}>
      {label}
    </div>
  );
};

/** The row: 5 slots (slot 4 dashed amber underneath), the 4 known tokens + the F token. */
const SortRow: React.FC<{
  known: string[]; steps: Step[]; fLabel?: string; fO?: number; knownO?: number; blank?: boolean;
  fly?: { from: [number, number][]; at: number[]; dur?: number }; medianO?: number; medLabel?: string; y?: number;
}> = ({ known, steps, fLabel = 'F', fO = 1, knownO = 1, blank, fly, medianO = 0, medLabel = 'median', y = SLOT_Y }) => {
  const f = useCurrentFrame();
  const hop = (k: number) => {
    const a = slotAt(f, steps, k);
    const b = slotAt(f - 3, steps, k);
    return { x: slotX(a), lift: k === 4 ? Math.abs(a - b) > 0.001 || false : false };
  };
  void hop;
  // F arcs over the others while hopping.
  const fSlot = slotAt(f, steps, 4);
  let moving = 0;
  for (let i = 0; i < steps.length; i++) moving = Math.max(moving, Math.sin(Math.PI * ease(f, steps[i].t, 18)) * (i > 0 && steps[i - 1].slots[4] !== steps[i].slots[4] ? 1 : 0));
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: slotX(i) - SLOT_S / 2 - 6, top: y - SLOT_S / 2 - 6, width: SLOT_S + 12, height: SLOT_S + 12, borderRadius: 32, boxSizing: 'border-box', border: `4px dashed ${i === 4 && fSlot > 3.5 ? AMB : C.line}`, opacity: i === 4 && fSlot > 3.5 ? 0.9 : 0.8 }} />
      ))}
      {medianO > 0.01 && (
        <>
          <div style={{ position: 'absolute', left: slotX(2) - SLOT_S / 2 - 12, top: y - SLOT_S / 2 - 12, width: SLOT_S + 24, height: SLOT_S + 24, borderRadius: 34, boxSizing: 'border-box', border: `8px solid ${MED}`, opacity: medianO }} />
          <div style={{ position: 'absolute', left: slotX(2), top: y - SLOT_S / 2 - 76, transform: 'translateX(-50%)', color: MED, fontSize: 44, fontWeight: 900, opacity: medianO, whiteSpace: 'nowrap' }}>{medLabel}</div>
        </>
      )}
      {known.map((lab, k) => {
        let x = slotX(slotAt(f, steps, k));
        let yy = y;
        let sc = 1;
        let o = knownO;
        if (fly) {
          const p = ease(f, fly.at[k], fly.dur ?? 22);
          x = lerp(fly.from[k][0], slotX(slotAt(f, steps, k)), p);
          yy = lerp(fly.from[k][1], y, p) - Math.sin(Math.PI * p) * 70;
          sc = lerp(0.55, 1, p);
          o = knownO * ease(f, fly.at[k] - 4, 4);
        }
        return <Token key={k} x={x} y={yy} label={blank ? '' : lab} kind={blank ? 'blank' : 'grey'} o={o} scale={sc} />;
      })}
      <Token x={slotX(fSlot)} y={y - moving * 60} label={fLabel} kind="amber" o={fO} scale={1 + 0.06 * moving} />
    </>
  );
};

/** Zone labels under slots 0, 2, 4. */
const Zones: React.FC<{ words: string[]; texs: string[]; on: number[]; active?: number | null; y?: number; faint?: boolean }> = ({ words, texs, on, active = null, y = 330 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((z) => {
        const o = ease(f, on[z], 12) * (active === null || active === z ? 1 : 0.35);
        if (o < 0.01) return null;
        const cx = slotX(z * 2);
        const act = active === z;
        return (
          <div key={z} style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', textAlign: 'center', opacity: o, whiteSpace: 'nowrap' }}>
            <div style={{ height: 8, width: 150, margin: '0 auto 8px', borderRadius: 4, background: act ? AMB : C.muted }} />
            <div style={{ fontSize: 38, fontWeight: 800, color: act ? AMB : C.muted }}>{words[z]}</div>
            <Tex tex={texs[z]} size={48} color={act ? AMB : C.ink} />
          </div>
        );
      })}
    </>
  );
};

const ZONE_WORDS = ['low', 'middle', 'high'];
const ZONE_TEX = ['F \\le 14', '14 \\le F \\le 18', 'F \\ge 18'];

// ---------- the two-line graph (sol2) ----------
const G = { x0: 780, x1: 1810, yTop: 170, yBot: 690, xMax: 30, yMin: 10, yMax: 22 };
const gx = (x: number) => G.x0 + ((G.x1 - G.x0) * x) / G.xMax;
const gy = (y: number) => G.yBot - ((G.yBot - G.yTop) * (y - G.yMin)) / (G.yMax - G.yMin);
const polyPts = (pts: [number, number][]) => pts.map(([x, y]) => `${gx(x)},${gy(y)}`).join(' ');
/** Points of a polyline drawn up to fraction p of its total length. */
const partial = (pts: [number, number][], p: number): [number, number][] => {
  const px = pts.map(([x, y]) => [gx(x), gy(y)] as [number, number]);
  const lens = px.slice(1).map((q, i) => Math.hypot(q[0] - px[i][0], q[1] - px[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let want = total * p;
  const out: [number, number][] = [px[0]];
  for (let i = 0; i < lens.length; i++) {
    if (want >= lens[i]) { out.push(px[i + 1]); want -= lens[i]; } else { const t = want / lens[i]; out.push([lerp(px[i][0], px[i + 1][0], t), lerp(px[i][1], px[i + 1][1], t)]); break; }
  }
  return out;
};
const MEANPTS: [number, number][] = [[0, 12.8], [30, 18.8]];
const MEDPTS: [number, number][] = [[0, 14], [14, 14], [18, 18], [30, 18]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const K = 2.6;
  const ox = 590;
  const oy = 790;
  const t0 = Math.round(L * 0.38);
  const tip = ease(f, t0, 16);
  const fall = ease(f, t0 + 16, 22);
  const friX = barX(ox, K, 4);
  const bw = 34.2 * K;
  const h = 12 * U * K;
  const xr = friX + bw;
  const angle = tip * 75 + fall * 30;
  const dy = fall * fall * 520;
  const dx = fall * 120;
  const gone = ease(f, t0 + 26, 14);
  return (
    <Bg>
      <Cup x={560} y={140} s={0.95} />
      <Say x={690} y={150} start={-12} size={70} weight={900}>Zoe's lemonade stand</Say>
      <Stage>
        <Chart K={K} ox={ox} oy={oy} labels={[0, 0, 0, 0]} slot={ease(f, t0 + 40, 14)} q={1} />
        {gone < 0.99 && (
          <g opacity={1 - gone} transform={`translate(${dx} ${dy}) rotate(${angle} ${xr} ${oy})`}>
            <rect x={friX} y={oy - h} width={bw} height={h} rx={4} fill={AMB} fillOpacity={0.9} stroke={AMB} strokeWidth={4} />
          </g>
        )}
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const PROMPT_A = 'The bar graph shows how many cups of lemonade Zoe sold from ';
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = (a: number) => ease(f, a, 6) * (1 - ease(f, a + 8, 14));
  const qp = pulse(at(scene, 1, 0.6));
  return (
    <Bg>
      <Stage>
        <Chart K={2.2} ox={110} oy={710} qPulse={qp} />
      </Stage>
      <Card x={820} y={150} w={1040} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '24px 34px' }}>
        {PROMPT_A}
        <Mark on={at(scene, 0, 0.62)}>Monday to Thursday</Mark>. On Friday she sold some more cups, but <Mark on={at(scene, 1, 0.5)}>that bar is missing</Mark>. For the five days,{' '}
        <Mark on={at(scene, 2, 0.4)}>the mean number of cups sold equals the median number</Mark>. What is <Mark on={at(scene, 3, 0.25)}>the sum of all possible numbers</Mark> of cups sold on Friday?
      </Card>
      <ChoiceRow x={820} y={640} size={46} start={() => 6} pulse={(i) => at(scene, 3, 0.55 + 0.1 * i)} />
    </Bg>
  );
};

const CHOICES = ['16', '26', '32', '42', '48'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start: (i: number) => number; pulse?: (i: number) => number; gap?: number }> = ({ x, y, size = 44, start, pulse, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 8, 14)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + 0.08 * pu})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const PROMPT_FULL = (
  <>
    The bar graph shows how many cups of lemonade Zoe sold from Monday to Thursday. On Friday she sold some more cups, but that bar is missing. For the five days, the mean number of cups sold equals the median number. What is the sum of all
    possible numbers of cups sold on Friday?
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 20);
  const labels = [0, 1, 2, 3].map((i) => ease(f, at(scene, 1, 0.3 + 0.17 * [0, 1, 2, 3][i]), 10));
  // Order said: Monday, Tuesday, Wednesday, Thursday (bars 0..3).
  return (
    <Bg>
      <Stage>
        <Chart K={lerp(2.2, 1.9, m)} ox={lerp(110, 140, m)} oy={lerp(710, 800, m)} labels={labels} qPulse={0} />
      </Stage>
      <Card x={lerp(820, 120, m)} y={lerp(150, 135, m)} w={lerp(1040, 1680, m)} start={-20} style={{ fontSize: lerp(44, 36, m), fontWeight: 600, lineHeight: 1.3, padding: `${lerp(24, 14, m)}px ${lerp(34, 30, m)}px` }}>
        {PROMPT_FULL}
      </Card>
      <ChoiceRow x={lerp(820, 120, m)} y={lerp(640, 322, m)} size={lerp(46, 40, m)} start={() => -20} />
      <Card x={920} y={470} w={900} start={at(scene, 2, 0.12)} color={MEAN} style={{ padding: '14px 28px' }}>
        <Tex tex={'\\text{mean} = \\text{total} \\div 5'} size={52} color={MEAN} />
      </Card>
      <Card x={920} y={590} w={960} start={at(scene, 2, 0.52)} color={MED} style={{ padding: '14px 28px', fontSize: 40, fontWeight: 800, color: MED, whiteSpace: 'nowrap' }}>
        median = middle number, after sorting
      </Card>
      <Tag x={920} y={720} start={at(scene, 3, 0.2)} color={AMB} size={46}>find every possible Friday, then add them</Tag>
    </Bg>
  );
};
const AskedQ: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = () => null;
void AskedQ;

// ---------- pause 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Chart K={1.9} ox={140} oy={800} />
    </Stage>
    <Card x={120} y={135} w={1680} start={-20} style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{PROMPT_FULL}</Card>
    <ChoiceRow x={120} y={322} size={40} start={() => -20} />
    <Countdown scene={scene} seconds={5} x={1500} y={590} tick={TICK} />
  </Bg>
);

// ---------- shared sol1 frame ----------
const SOL_K = 1.7;
const SOL_OX = 100;
const SOL_OY = 800;
const SolChart: React.FC<{ fri?: FriBar[]; slot?: number; q?: number; hi?: number; labels?: number[] }> = ({ fri = [], slot = 1, q = 1, hi, labels }) => (
  <Stage>
    <Chart K={SOL_K} ox={SOL_OX} oy={SOL_OY} max={28} fri={fri} slot={slot} q={q} hi={hi} labels={labels} />
  </Stage>
);
const RX = 780; // right panel x
const ROW_Y = [500, 590, 680, 770];

const FChip: React.FC<{ start?: number }> = ({ start = -20 }) => (
  <Tag x={100} y={175} start={start} color={AMB} size={44}>F = Friday's cups</Tag>
);

// ---------- sol1-sort ----------
const Sol1Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  // known tokens in sorted order 10, 14, 18, 22 fly from Thu, Mon, Wed, Tue bars.
  const bars = [3, 0, 2, 1];
  const from = bars.map((b) => [barCx(SOL_OX, SOL_K, b), SOL_OY - VALS[b] * U * SOL_K] as [number, number]);
  const times = [s(0, 0.45), s(0, 0.56), s(0, 0.67), s(0, 0.78)];
  const steps: Step[] = [{ t: -100, slots: CFG.none }];
  const arcP = (a: number, b: number, dep: number, col: string, st: number, en: number) => {
    const x1 = slotX(a);
    const x2 = slotX(b);
    const y0 = SLOT_Y + SLOT_S / 2 + 10;
    const o = win(f, st, en, 10);
    return <path d={`M ${x1} ${y0} Q ${(x1 + x2) / 2} ${y0 + dep} ${x2} ${y0}`} stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" opacity={o} />;
  };
  return (
    <Bg>
      <SolChart />
      <Stage>
        {arcP(0, 2, 110, '#3c83f6', s(1, 0.05), s(2, 0))}
        {arcP(1, 3, 150, '#ec4899', s(1, 0.33), s(2, 0))}
      </Stage>
      <SortRow known={['10', '14', '18', '22']} steps={steps} fO={ease(f, s(2, 0.25), 10)} fly={{ from, at: times, dur: 26 }} medianO={ease(f, s(3, 0.55), 12)} />
      <Eq x={RX} y={ROW_Y[0]} start={s(1, 0.1)} end={s(2, 0.02)} tex={'10 + 18 = 28'} />
      <Eq x={RX} y={ROW_Y[1]} start={s(1, 0.38)} end={s(2, 0.02)} tex={'14 + 22 = 36'} />
      <Eq x={RX} y={ROW_Y[2]} start={s(1, 0.68)} end={s(2, 0.02)} tex={'28 + 36 = 64'} color={C.ink} />
      <Eq x={RX} y={ROW_Y[0]} start={s(2, 0.12)} tex={'\\text{total} = 64 + F'} />
      <Eq x={RX} y={ROW_Y[1] + 10} start={s(2, 0.5)} tex={'\\text{mean} = \\dfrac{64 + F}{5}'} color={MEAN} />
      <FChip start={s(2, 0.25)} />
      <Zones words={ZONE_WORDS} texs={ZONE_TEX} on={[s(3, 0.3), s(3, 0.42), s(3, 0.54)]} />
    </Bg>
  );
};

// ---------- sol1-low ----------
const Sol1Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const steps: Step[] = [{ t: -100, slots: CFG.none }, { t: s(0, 0.3), slots: CFG.low }];
  const v6 = grow(f, s(2, 0.42), 6, 22);
  return (
    <Bg>
      <SolChart fri={[{ v: v6, solid: true, label: ease(f, s(2, 0.55), 8) }]} slot={1 - ease(f, s(2, 0.42), 8)} />
      <SortRow known={['10', '14', '18', '22']} steps={steps} medianO={1} />
      <Zones words={ZONE_WORDS} texs={ZONE_TEX} on={[-20, -20, -20]} active={0} />
      <FChip />
      <Tag x={100} y={250} start={s(0, 0.55)} color={MED} size={44}>median = 14</Tag>
      <Eq x={RX} y={ROW_Y[0]} start={s(1, 0.15)} tex={'\\text{mean} = 14'} color={MEAN} />
      <Eq x={RX} y={ROW_Y[1]} start={s(1, 0.5)} tex={'\\text{total} = 5 \\times 14 = 70'} />
      <Eq x={RX} y={ROW_Y[2]} start={s(2, 0.08)} tex={'F = 70 - 64 = 6'} />
      <Chk x={RX} y={ROW_Y[3]} start={s(2, 0.52)}>
        <Tex tex={'6 \\le 14'} size={56} />
      </Chk>
      <Tag x={100} y={325} start={s(2, 0.6)} color={AMB} size={44}>F = 6</Tag>
    </Bg>
  );
};

// ---------- sol1-mid ----------
const Sol1Mid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const steps: Step[] = [{ t: -100, slots: CFG.low }, { t: s(0, 0.3), slots: CFG.mid }];
  const v16 = grow(f, s(2, 0.58), 16, 24);
  const check = f >= s(3, 0);
  return (
    <Bg>
      <SolChart fri={[{ v: 6, o: 0.28, solid: false }, { v: v16, solid: true, label: ease(f, s(2, 0.7), 8) }]} slot={0} />
      <SortRow known={['10', '14', '18', '22']} steps={steps} medianO={1} fLabel={check ? '16' : 'F'} />
      <Zones words={ZONE_WORDS} texs={ZONE_TEX} on={[-20, -20, -20]} active={1} />
      <FChip />
      <Tag x={100} y={250} start={s(0, 0.55)} color={MED} size={44}>median = F</Tag>
      <Eq x={RX} y={ROW_Y[0]} start={s(1, 0.1)} end={s(3, 0)} tex={'\\text{mean} = F'} color={MEAN} />
      <Eq x={RX} y={ROW_Y[1]} start={s(1, 0.5)} end={s(3, 0)} tex={'64 + F = 5F'} />
      <Eq x={RX} y={ROW_Y[2]} start={s(2, 0.05)} end={s(2, 0.3)} tex={'64 + F - F = 5F - F'} />
      <Eq x={RX} y={ROW_Y[2]} start={s(2, 0.3)} end={s(3, 0)} tex={'64 = 4F'} />
      <Eq x={RX} y={ROW_Y[3]} start={s(2, 0.45)} end={s(3, 0)} tex={'F = 64 \\div 4 = 16'} />
      <Chk x={1380} y={ROW_Y[3] + 6} start={s(2, 0.78)} end={s(3, 0)}>
        <Tex tex={'14 \\le 16 \\le 18'} size={52} />
      </Chk>
      <Tag x={100} y={325} start={s(2, 0.62)} color={AMB} size={44}>F = 16</Tag>
      <Eq x={RX} y={ROW_Y[0]} start={s(3, 0.1)} tex={'64 + 16 = 80'} />
      <Eq x={RX} y={ROW_Y[1]} start={s(3, 0.4)} tex={'80 \\div 5 = 16'} color={MEAN} />
      <Chk x={RX} y={ROW_Y[2] + 10} start={s(3, 0.75)}>
        <span style={{ color: MED }}>median = 16 too</span>
      </Chk>
    </Bg>
  );
};

// ---------- sol1-high ----------
const Sol1High: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const steps: Step[] = [{ t: -100, slots: CFG.mid }, { t: s(0, 0.3), slots: CFG.high }];
  const v26 = grow(f, s(1, 0.8), 26, 26);
  return (
    <Bg>
      <SolChart fri={[{ v: 6, o: 0.28 }, { v: 16, o: 0.28 }, { v: v26, solid: true, label: ease(f, s(1, 0.92), 8) }]} slot={0} />
      <SortRow known={['10', '14', '18', '22']} steps={steps} medianO={1} fO={1 - ease(f, s(2, 0), 10)} />
      <Zones words={ZONE_WORDS} texs={ZONE_TEX} on={[-20, -20, -20]} active={2} />
      <FChip />
      <Tag x={100} y={250} start={s(0, 0.55)} color={MED} size={44}>median = 18</Tag>
      <Eq x={RX} y={ROW_Y[0]} start={s(1, 0.1)} end={s(2, 0)} tex={'5 \\times 18 = 90'} />
      <Eq x={RX} y={ROW_Y[1]} start={s(1, 0.4)} end={s(2, 0)} tex={'F = 90 - 64 = 26'} />
      <Chk x={RX} y={ROW_Y[2]} start={s(1, 0.7)} end={s(2, 0)}>
        <Tex tex={'26 \\ge 18'} size={56} />
      </Chk>
      <Tag x={100} y={325} start={s(1, 0.85)} color={AMB} size={44}>F = 26</Tag>
      <Gather vals={['6', '16', '26']} total="48" x={RX} y={500} start={s(2, 0)} moveAt={s(2, 0.12)} plusAt={s(2, 0.34)} eqAt={s(2, 0.76)} />
      <Confetti x={1620} y={720} start={s(2, 0.88)} seed={11} />
      <Badge x={1620} y={720} start={s(2, 0.88)} text="E · 48" />
      <Chime at={s(2, 0.9)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  // slider position (Friday's cups)
  const keys: [number, number][] = [
    [s(0, 0), 0], [s(0, 0.55), 14], [s(0, 0.93), 0],
    [s(4, 0.55), 0], [s(4, 0.66), 6], [s(4, 0.78), 16], [s(4, 0.9), 26],
    [s(5, 0.15), 26], [s(5, 0.8), 30],
  ];
  const sl = interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), clamp);
  const meanP = ease(f, s(1, 0.1), Math.round(scene.lines[1].frames * 0.6));
  const medP = ease(f, s(3, 0.12), Math.round(scene.lines[3].frames * 0.78));
  const dots: [number, number, number][] = [[6, 14, s(4, 0.6)], [16, 16, s(4, 0.74)], [26, 18, s(4, 0.88)]];
  const lbl = (txt: string, x: number, y: number, o: number, col = C.ink, anchor: 'middle' | 'end' | 'start' = 'middle', size = 40) => (
    <text x={x} y={y} textAnchor={anchor} fontFamily={NUNITO} fontWeight={800} fontSize={size} fill={col} opacity={o}>{txt}</text>
  );
  const o14 = ease(f, s(2, 0.5), 10);
  const o18 = ease(f, s(3, 0.5), 10);
  const sx = gx(sl);
  const stepO = win(f, s(1, 0.55), s(2, 0.05), 10);
  const x1 = 13;
  const y1 = 12.8 + x1 / 5;
  return (
    <Bg>
      <Stage>
        <Chart K={1.25} ox={110} oy={730} max={28} fri={[{ v: sl, solid: true }]} slot={0} yTitle labels={[0, 0, 0, 0]} />
        {/* graph axes */}
        <line x1={G.x0} y1={G.yTop - 20} x2={G.x0} y2={G.yBot} stroke={C.muted} strokeWidth={4} />
        <line x1={G.x0} y1={G.yBot} x2={G.x1 + 20} y2={G.yBot} stroke={C.muted} strokeWidth={4} />
        {[...Array(16).keys()].map((i) => (
          <line key={i} x1={gx(2 * i)} x2={gx(2 * i)} y1={G.yBot} y2={G.yBot + 10} stroke={C.muted} strokeWidth={3} />
        ))}
        {[0, 10, 20, 30].map((v) => lbl(String(v), gx(v), G.yBot + 50, 1, C.ink))}
        {[6, 16, 26].map((v) => lbl(String(v), gx(v), G.yBot + 50, ease(f, s(4, 0.6), 10), AMB, 'middle', 44))}
        <text x={(G.x0 + G.x1) / 2} y={G.yBot + 105} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={C.muted}>Friday's cups</text>
        <text transform={`translate(${G.x0 - 90} ${(G.yTop + G.yBot) / 2}) rotate(-90)`} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={C.muted}>cups</text>
        {lbl('14', G.x0 - 18, gy(14) + 14, o14, MED, 'end', 46)}
        {lbl('18', G.x0 - 18, gy(18) + 14, o18, MED, 'end', 46)}
        <line x1={G.x0} x2={G.x1} y1={gy(14)} y2={gy(14)} stroke={MED} strokeWidth={2} strokeDasharray="6 8" opacity={0.5 * o14} />
        <line x1={G.x0} x2={G.x1} y1={gy(18)} y2={gy(18)} stroke={MED} strokeWidth={2} strokeDasharray="6 8" opacity={0.5 * o18} />
        {/* lines */}
        {meanP > 0.01 && <polyline points={partial(MEANPTS, meanP).map((p) => p.join(',')).join(' ')} fill="none" stroke={MEAN} strokeWidth={9} strokeLinecap="round" />}
        {medP > 0.01 && <polyline points={partial(MEDPTS, medP).map((p) => p.join(',')).join(' ')} fill="none" stroke={MED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
        {/* +1 cup step marks */}
        <g opacity={stepO}>
          <line x1={gx(x1)} y1={gy(y1)} x2={gx(x1 + 5)} y2={gy(y1)} stroke={C.ink} strokeWidth={5} />
          <line x1={gx(x1 + 5)} y1={gy(y1)} x2={gx(x1 + 5)} y2={gy(y1 + 1)} stroke={C.ink} strokeWidth={5} />
          <line x1={gx(x1 + 2.5)} y1={gy(y1) - 18} x2={gx(x1 + 2.5)} y2={gy(18.5)} stroke={C.ink} strokeWidth={3} strokeDasharray="4 8" />
        </g>
        {/* the point at zero */}
        <circle cx={gx(0)} cy={gy(12.8)} r={14 * ease(f, s(2, 0.12), 8)} fill={MEAN} stroke="#fff" strokeWidth={4} />
        {/* crossing dots */}
        {dots.map(([x, y, t]) => <circle key={x} cx={gx(x)} cy={gy(y)} r={18 * pop(f, t)} fill="#fff" stroke={C.ink} strokeWidth={7} />)}
        {/* slider */}
        <line x1={sx} x2={sx} y1={G.yBot} y2={G.yTop} stroke={AMB} strokeWidth={3} strokeDasharray="6 8" opacity={0.5} />
        <circle cx={sx} cy={G.yBot} r={18} fill={AMB} stroke="#fff" strokeWidth={4} />
      </Stage>
      <Eq x={gx(x1 + 2.5)} y={gy(21.2)} center start={s(1, 0.55)} end={s(2, 0.05)} tex={'+5 \\text{ cups} \\;\\Rightarrow\\; \\text{mean } +1'} size={52} />
      <Eq x={gx(0.8)} y={gy(20.3)} start={s(2, 0.14)} end={s(3, 0)} tex={'\\dfrac{64}{5} = 12.8 \\approx 13'} size={52} />
      <Eq x={gx(15.5)} y={gy(20.3) + 22} start={s(2, 0.55)} end={s(3, 0)} tex={'12.8 < 14'} size={52} />
      <Tag x={gx(10.5)} y={gy(12.2)} start={s(4, 0.75)} end={s(5, 0)} color={MEAN} size={38}>same as Solution 1</Tag>
      <Tag x={gx(15.5)} y={gy(21.2)} start={s(5, 0.3)} end={s(6, 0)} color={RED} size={44}>no more meetings</Tag>
      <Tag x={gx(5)} y={gy(21.2)} start={s(6, 0.15)} color={OK} size={46}>every answer found</Tag>
      <Tag x={110} y={190} start={s(1, 0.2)} color={MEAN} size={40}>mean</Tag>
      <Tag x={110} y={255} start={s(3, 0.2)} color={MED} size={40}>median</Tag>
      <Tag x={110} y={320} start={s(0, 0.1)} color={AMB} size={40}>Friday slider</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const ZonePill: React.FC<{ x: number; y: number; word: string; val?: string; kind: 'on' | 'grey' | 'miss' | 'done' | 'plain'; start: number; end?: number; flash?: number }> = ({ x, y, word, val, kind, start, end, flash }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 10);
  if (o < 0.01) return null;
  const fl = flash !== undefined ? ease(f, flash, 6) * (1 - ease(f, flash + 20, 10)) : 0;
  const bg = kind === 'on' ? AMB : kind === 'done' ? OK : kind === 'plain' ? MED : kind === 'miss' ? 'transparent' : GREYTOK;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y, width: 300, boxSizing: 'border-box', textAlign: 'center', borderRadius: 24, padding: '10px 26px', background: bg, border: kind === 'miss' ? `5px dashed ${RED}` : '5px solid transparent', color: kind === 'grey' ? C.muted : kind === 'miss' ? RED : '#fff', fontSize: 50, fontWeight: 900, opacity: o, whiteSpace: 'nowrap', transform: `scale(${1 + 0.1 * fl})`, boxShadow: fl > 0.05 ? `0 0 ${40 * fl}px ${RED}` : undefined }}>
      {word}
      {val !== undefined && <span style={{ marginLeft: 16 }}>{val}</span>}
      {kind === 'grey' && <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}><path d="M6 94 L94 6" stroke={RED} strokeWidth={3} vectorEffect="non-scaling-stroke" /></svg>}
    </div>
  );
};

const TrapChip: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 10);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 790, top: 175, background: RED, color: '#fff', borderRadius: 24, padding: '8px 30px', fontSize: 64, fontWeight: 900, opacity: o, whiteSpace: 'nowrap' }}>
      {letter}  {val}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number) => s(i, 0.0);
  const days = DAYS;
  const stripX = 790;
  return (
    <Bg>
      <Stage>
        <Chart K={SOL_K} ox={SOL_OX} oy={SOL_OY} max={28} hi={2} hiO={win(f, s(1, 0.3), e(3), 10)} />
      </Stage>
      {/* A */}
      <TrapChip letter="A" val="16" start={s(0, 0.05)} end={e(1)} />
      <Say x={790} y={290} start={s(0, 0.2)} end={e(1)} size={50}>only tried Friday in the middle</Say>
      <ZonePill x={790} y={420} word="low" kind="grey" start={s(0, 0.35)} end={e(1)} />
      <ZonePill x={1130} y={420} word="middle" kind="on" start={s(0, 0.35)} end={e(1)} />
      <ZonePill x={1470} y={420} word="high" kind="grey" start={s(0, 0.35)} end={e(1)} />
      {/* B */}
      <TrapChip letter="B" val="26" start={s(1, 0.05)} end={e(3)} />
      {days.map((d, i) => {
        const wed = i === 2;
        const o = win(f, s(1, 0.2 + 0.06 * i), e(3), 8);
        if (o < 0.01) return null;
        return (
          <div key={d} style={{ position: 'absolute', left: stripX + i * 170, top: 290, width: 150, height: 130, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: wed ? `8px solid ${RED}` : `4px solid ${C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: o, fontSize: 40, fontWeight: 800, color: i === 4 ? AMB : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {d}
            {wed && <div style={{ fontSize: 52, fontWeight: 900, color: RED, lineHeight: 1 }}>18</div>}
          </div>
        );
      })}
      <Say x={stripX} y={430} start={s(1, 0.55)} end={e(3)} size={44} color={RED}>middle day, but unsorted!</Say>
      <Eq x={790} y={510} start={s(2, 0.1)} end={e(3)} tex={'5 \\times 18 = 90'} size={56} />
      <Eq x={790} y={600} start={s(2, 0.3)} end={e(3)} tex={'90 - 64 = 26'} size={56} />
      <Tag x={1230} y={540} start={s(2, 0.6)} end={e(3)} color={AMB} size={44}>works, but only one</Tag>
      <Eq x={790} y={700} start={s(2, 0.75)} end={e(3)} tex={'\\text{sum} = 26'} size={52} color={C.muted} />
      {win(f, s(2, 0.75), e(3), 10) > 0.05 && <div style={{ position: 'absolute', left: 780, top: 735, width: 280 * ease(f, s(2, 0.8), 10), height: 7, background: RED, borderRadius: 4, opacity: win(f, s(2, 0.75), e(3), 10) }} />}
      {/* C */}
      <TrapChip letter="C" val="32" start={s(3, 0.05)} end={e(4)} />
      <Eq x={790} y={290} start={s(3, 0.25)} end={e(4)} tex={'6 + 26 = 32'} size={72} />
      <ZonePill x={790} y={470} word="low" val="6" kind="done" start={s(3, 0.4)} end={e(4)} />
      <ZonePill x={1130} y={470} word="middle" val="?" kind="miss" start={s(3, 0.4)} end={e(4)} flash={s(3, 0.65)} />
      <ZonePill x={1470} y={470} word="high" val="26" kind="done" start={s(3, 0.4)} end={e(4)} />
      {/* D */}
      <TrapChip letter="D" val="42" start={s(4, 0.05)} end={e(5)} />
      <Eq x={790} y={290} start={s(4, 0.25)} end={e(5)} tex={'16 + 26 = 42'} size={72} />
      <ZonePill x={790} y={470} word="low" val="?" kind="miss" start={s(4, 0.4)} end={s(4, 0.82)} flash={s(4, 0.55)} />
      <ZonePill x={790} y={470} word="low" val="6" kind="done" start={s(4, 0.82)} end={e(5)} />
      <ZonePill x={1130} y={470} word="middle" val="16" kind="done" start={s(4, 0.4)} end={e(5)} />
      <ZonePill x={1470} y={470} word="high" val="26" kind="done" start={s(4, 0.4)} end={e(5)} />
      {/* habit */}
      <Card x={790} y={230} w={1020} start={s(5, 0.15)} color={OK} style={{ textAlign: 'center', fontSize: 62, fontWeight: 900, padding: '30px 30px' }}>Sort first. Try every spot.</Card>
      <ZonePill x={790} y={470} word="low" kind="plain" start={s(5, 0.5)} />
      <ZonePill x={1130} y={470} word="middle" kind="plain" start={s(5, 0.6)} />
      <ZonePill x={1470} y={470} word="high" kind="plain" start={s(5, 0.7)} />
    </Bg>
  );
};

// ---------- variant ----------
const VV = [12, 20, 15, 9];
const VQ = 'mean = median for the five days. Sum of all possible Friday numbers?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const labels = [0, 1, 2, 3].map((i) => ease(f, at(scene, 0, 0.45 + 0.1 * i), 10));
  return (
    <Bg>
      <Say x={110} y={150} start={at(scene, 0, 0.1)} size={64} weight={900}>Ben's cookies</Say>
      <Stage>
        <Chart K={2.2} ox={110} oy={760} vals={VV} labels={labels} names={DAYS} yLabel="Cookies sold" />
      </Stage>
      <Card x={860} y={240} w={950} start={at(scene, 1, 0.1)} color={MED} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.3 }}>
        <span style={{ color: MEAN }}>mean</span> = <span style={{ color: MED }}>median</span> for the five days. Sum of all possible Friday numbers?
      </Card>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Say x={110} y={150} start={-20} size={64} weight={900}>Ben's cookies</Say>
    <Stage>
      <Chart K={2.2} ox={110} oy={760} vals={VV} yLabel="Cookies sold" />
    </Stage>
    <Card x={860} y={130} w={950} start={-20} color={MED} style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>
      <span style={{ color: MEAN }}>mean</span> = <span style={{ color: MED }}>median</span> for the five days. Sum of all possible Friday numbers?
    </Card>
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const stepsA: Step[] = [{ t: -100, slots: CFG.none }, { t: s(1, 0.15), slots: CFG.low }, { t: s(2, 0.15), slots: CFG.mid }, { t: s(3, 0.15), slots: CFG.high }];
  const v4 = grow(f, s(1, 0.7), 4, 18);
  const v14 = grow(f, s(2, 0.65), 14, 20);
  const v19 = grow(f, s(3, 0.7), 19, 24);
  const zoneAct = f >= s(4, 0) ? null : f >= s(3, 0) ? 2 : f >= s(2, 0) ? 1 : f >= s(1, 0) ? 0 : null;
  return (
    <Bg>
      <Say x={100} y={160} start={-20} size={46} color={C.muted}>Ben's cookies</Say>
      <Stage>
        <Chart K={1.7} ox={SOL_OX} oy={SOL_OY} max={28} vals={VV} yLabel="Cookies sold" fri={[{ v: v4, o: f >= s(2, 0) ? 0.28 : 1, solid: true, label: ease(f, s(1, 0.8), 8) * (f >= s(2, 0) ? 0 : 1) }, { v: v14, o: f >= s(3, 0) ? 0.28 : 1, solid: true, label: ease(f, s(2, 0.75), 8) * (f >= s(3, 0) ? 0 : 1) }, { v: v19, solid: true, label: ease(f, s(3, 0.8), 8) }]} slot={1 - ease(f, s(1, 0.7), 8)} />
      </Stage>
      <SortRow known={['9', '12', '15', '20']} steps={stepsA} fO={ease(f, s(1, 0.1), 8)} knownO={ease(f, s(0, 0.12), 10)} medianO={ease(f, s(1, 0.1), 10)} />
      <Zones words={ZONE_WORDS} texs={['F \\le 12', '12 \\le F \\le 15', 'F \\ge 15']} on={[s(1, 0.1), s(2, 0.1), s(3, 0.1)]} active={zoneAct} />
      <Tag x={100} y={250} start={s(1, 0.2)} end={s(2, 0)} color={MED} size={44}>median = 12</Tag>
      <Tag x={100} y={250} start={s(3, 0.2)} end={s(4, 0)} color={MED} size={44}>median = 15</Tag>
      <Eq x={RX} y={ROW_Y[0]} start={s(0, 0.4)} end={s(1, 0)} tex={'9 + 12 + 15 + 20 = 56'} />
      <Eq x={RX} y={ROW_Y[0]} start={s(1, 0.2)} end={s(2, 0)} tex={'5 \\times 12 = 60'} />
      <Eq x={RX} y={ROW_Y[1]} start={s(1, 0.4)} end={s(2, 0)} tex={'60 - 56 = 4'} />
      <Chk x={RX} y={ROW_Y[2]} start={s(1, 0.85)} end={s(2, 0)}>
        <Tex tex={'4 \\le 12'} size={56} />
      </Chk>
      <Eq x={RX} y={ROW_Y[0]} start={s(2, 0.2)} end={s(3, 0)} tex={'56 = 4F'} />
      <Eq x={RX} y={ROW_Y[1]} start={s(2, 0.4)} end={s(3, 0)} tex={'F = 14'} />
      <Chk x={RX} y={ROW_Y[2]} start={s(2, 0.8)} end={s(3, 0)}>
        <Tex tex={'12 \\le 14 \\le 15'} size={56} />
      </Chk>
      <Eq x={RX} y={ROW_Y[0]} start={s(3, 0.2)} end={s(4, 0)} tex={'5 \\times 15 = 75'} />
      <Eq x={RX} y={ROW_Y[1]} start={s(3, 0.4)} end={s(4, 0)} tex={'75 - 56 = 19'} />
      <Chk x={RX} y={ROW_Y[2]} start={s(3, 0.85)} end={s(4, 0)}>
        <Tex tex={'19 \\ge 15'} size={56} />
      </Chk>
      <Gather vals={['4', '14', '19']} total="37" x={RX} y={500} start={s(4, 0)} moveAt={s(4, 0.12)} plusAt={s(4, 0.34)} eqAt={s(4, 0.74)} />
      <Confetti x={1640} y={730} start={s(4, 0.88)} seed={5} />
      <Badge x={1640} y={730} start={s(4, 0.88)} text="37" />
      <Chime at={s(4, 0.9)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const steps: Step[] = [{ t: -100, slots: CFG.low }, { t: s(0, 0.5), slots: CFG.mid }, { t: s(0, 0.72), slots: CFG.high }];
  const act = f >= s(0, 0.72) ? 2 : f >= s(0, 0.5) ? 1 : 0;
  return (
    <Bg>
      <Card x={260} y={140} w={1400} start={s(0, 0.1)} end={s(1, 0)} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, padding: '24px 30px' }}>The big idea: sort first, then try every spot the missing number could take.</Card>
      <Card x={260} y={140} w={1400} start={s(1, 0.1)} end={s(2, 0)} color={OK} style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, padding: '24px 30px' }}>Each spot: mean = median. Check it fits.</Card>
      <div style={{ opacity: ease(f, s(0, 0.3), 12) * (1 - ease(f, s(2, 0), 10)) }}>
        <SortRow known={['', '', '', '']} blank steps={steps} fLabel="F" medianO={1} y={480} />
        <Zones words={ZONE_WORDS} texs={['', '', '']} on={[-20, -20, -20]} active={act} y={555} />
      </div>
      <Chk x={800} y={690} start={s(1, 0.5)}>
        <span style={{ color: OK }}>check it fits</span>
      </Chk>
      <SignOff start={s(2, 0.1)} text="Keep every bar!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-sort': Sol1Sort,
  'sol1-low': Sol1Low,
  'sol1-mid': Sol1Mid,
  'sol1-high': Sol1High,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the chart with Friday's bar missing ----------
export const Thumb: React.FC = () => {
  const u = 15;
  const base = 470;
  const bw = 96;
  const xs = [30, 150, 270, 390];
  const labs = [14, 22, 18, 10];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Friday's</span>, <span key="b">Bar Is</span>, <span key="c" style={{ color: RED }}>Missing!</span>]}>
      <svg viewBox="0 0 640 620" style={{ width: '100%', height: '100%' }}>
        <line x1={14} y1={base} x2={14} y2={80} stroke={C.muted} strokeWidth={6} />
        <line x1={14} y1={base} x2={630} y2={base} stroke={C.muted} strokeWidth={6} />
        {xs.map((x, i) => (
          <g key={x}>
            <rect x={x} y={base - labs[i] * u} width={bw} height={labs[i] * u} rx={8} fill={BAR} />
            <text x={x + bw / 2} y={base - labs[i] * u - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.ink}>{labs[i]}</text>
          </g>
        ))}
        <rect x={510} y={base - 14 * u} width={bw} height={14 * u} rx={8} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray="22 14" />
        <text x={510 + bw / 2} y={base - 7 * u + 50} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={150} fill={AMB}>?</text>
        <rect x={110} y={528} width={420} height={80} rx={40} fill={MED} />
        <text x={320} y={584} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={46} fill="#fff">mean = median</text>
      </svg>
    </ThumbFrame>
  );
};
