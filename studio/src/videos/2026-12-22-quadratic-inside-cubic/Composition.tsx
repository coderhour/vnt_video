import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-quadratic-inside-cubic';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GOOD = C.violet; // the two reachable root lines
const BAD = C.red;
const CURVE = C.primary;

// ---------- maths (same numbers as verify.py) ----------
const S13 = Math.sqrt(13);
const Y1 = (7 + S13) / 2; // 5.303
const Y2 = (7 - S13) / 2; // 1.697
const S17 = Math.sqrt(17);
const V1 = (5 + S17) / 2; // 4.56
const V2 = (5 - S17) / 2; // 0.44

type Win = [number, number, number, number];
type Box = [number, number, number, number];
type Mapper = (x: number, y: number) => Pt;
const mk = (b: Box, w: Win): Mapper => (x, y) => [b[0] + ((x - w[0]) / (w[1] - w[0])) * b[2], b[1] + b[3] - ((y - w[2]) / (w[3] - w[2])) * b[3]];

const Pl: React.FC<{ id: string; box: Box; win: Win; opacity?: number; children: (P: Mapper) => React.ReactNode }> = ({ id, box, win, opacity = 1, children }) => {
  const P = mk(box, win);
  const [ax0, ay0] = P(win[0], 0);
  const [ax1] = P(win[1], 0);
  const [bx, by0] = P(0, win[2]);
  const [, by1] = P(0, win[3]);
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={id}>
          <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx={28} />
        </clipPath>
      </defs>
      <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx={28} fill={C.card} style={{ filter: 'drop-shadow(0 8px 24px rgba(30,40,80,0.08))' }} />
      <g clipPath={`url(#${id})`}>
        {win[2] < 0 && win[3] > 0 && <line x1={ax0} y1={ay0} x2={ax1} y2={ay0} stroke={C.line} strokeWidth={3} />}
        {win[0] < 0 && win[1] > 0 && <line x1={bx} y1={by0} x2={bx} y2={by1} stroke={C.line} strokeWidth={3} />}
        {children(P)}
      </g>
    </g>
  );
};

const Curve: React.FC<{ fn: (x: number) => number; P: Mapper; win: Win; progress?: number; color?: string; width?: number }> = ({ fn, P, win, progress = 1, color = CURVE, width = 8 }) => {
  if (progress <= 0) return null;
  const N = 120;
  const d = range(N + 1)
    .map((i) => {
      const x = win[0] + ((win[1] - win[0]) * i) / N;
      const [px, py] = P(x, fn(x));
      return `${i ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(' ');
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />;
};

const HLine: React.FC<{ P: Mapper; win: Win; y: number; color: string; opacity?: number; progress?: number; dash?: boolean; width?: number }> = ({ P, win, y, color, opacity = 1, progress = 1, dash = false, width = 7 }) => {
  if (opacity <= 0 || progress <= 0) return null;
  const [x0, py] = P(win[0], y);
  const [x1] = P(win[1], y);
  return <line x1={x0} y1={py} x2={x0 + (x1 - x0) * progress} y2={py} stroke={color} strokeWidth={width} strokeDasharray={dash ? '22 14' : undefined} opacity={opacity} />;
};

const Dot: React.FC<{ p: Pt; color: string; s?: number; r?: number }> = ({ p, color, s = 1, r = 15 }) =>
  s <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke={C.card} strokeWidth={4} />;

const Lbl: React.FC<{ p: Pt; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number; children: React.ReactNode }> = ({ p, color = C.ink, size = 46, anchor = 'middle', opacity = 1, children }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">
      {children}
    </text>
  );

const Cross: React.FC<{ p: Pt; opacity: number; size?: number }> = ({ p, opacity, size = 56 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={BAD} strokeWidth={14} strokeLinecap="round">
      <line x1={p[0] - size / 2} y1={p[1] - size / 2} x2={p[0] + size / 2} y2={p[1] + size / 2} />
      <line x1={p[0] + size / 2} y1={p[1] - size / 2} x2={p[0] - size / 2} y2={p[1] + size / 2} />
    </g>
  );

// ---------- text helpers ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; opacity?: number; box?: string }> = ({ x, y, tex, start, end, size = 56, color = C.ink, opacity = 1, box }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * opacity * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: s.transform, opacity: o, ...(box && { border: `6px solid ${box}`, borderRadius: 20, padding: '4px 22px', marginLeft: -28 }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Terms of one row that appear one by one (voice order). */
const Terms: React.FC<{ x: number; y: number; size?: number; items: { tex: string; start: number; color?: string }[]; end?: number }> = ({ x, y, size = 56, items, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: o }}>
      {items.map((it, i) => (
        <div key={i} style={fadeUp(f, it.start)}>
          <Tex tex={it.tex} size={size} color={it.color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; card?: boolean }> = ({ x, y, w = 800, start, end, color = C.ink, size = 44, children, card }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, lineHeight: 1.25, color, transform: s.transform, opacity: o, ...(card && { background: C.card, borderRadius: 26, padding: '22px 30px', boxSizing: 'border-box', boxShadow: '0 8px 28px rgba(30,40,80,0.08)' }) }}>
      {children}
    </div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, color, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if ((s.opacity as number) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: size, fontWeight: 900, ...s }}>
      {children}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; children?: React.ReactNode }> = ({ x, y, w, size = 52, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

/** P( [inside] ) = 0 with the inside optionally boxed in green. `inner` swaps the inside text. */
const PInside: React.FC<{ x: number; y: number; size: number; box?: number; inner?: string; tags?: number; label?: boolean }> = ({ x, y, size, box = 1, inner = 'x^2-4x+1', tags = 0, label = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
    <div style={{ position: 'relative' }}>
      <Tex tex="P\Big(" size={size} />
      {label && <div style={{ position: 'absolute', left: 0, right: 0, top: size * 1.4, textAlign: 'left', fontSize: 40, fontWeight: 800, color: C.muted, opacity: tags }}>cubic</div>}
    </div>
    <div style={{ position: 'relative', border: `7px solid rgba(12,194,129,${box})`, borderRadius: 22, padding: '2px 22px', margin: '0 6px', background: `rgba(12,194,129,${0.12 * box})` }}>
      <Tex tex={inner} size={size} />
      {label && <div style={{ position: 'absolute', left: 0, right: 0, top: size * 1.5, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.primary, opacity: tags }}>quadratic</div>}
    </div>
    <Tex tex="\Big)=0" size={size} />
  </div>
);

const Q_P = 'P(x)=x^3-2x^2-26x+45';

// ---------- generic parabola figure ----------
type Ln = { y: number; color: string; p?: number; label?: React.ReactNode; op?: number };
type FigProps = {
  id: string; box: Box; win: Win; vx: number; vy: number; curve?: number; lines?: Ln[]; floor?: number; vertex?: number;
  dots?: { y: number; s: number }[]; sym?: number; lw?: number; lblSize?: number; extra?: (P: Mapper) => React.ReactNode; opacity?: number;
};
const Fig: React.FC<FigProps> = ({ id, box, win, vx, vy, curve = 1, lines = [], floor = 0, vertex = 0, dots = [], sym = 0, lw = 7, lblSize = 48, extra, opacity = 1 }) => {
  const fn = (x: number) => (x - vx) ** 2 + vy;
  return (
    <Stage>
      <Pl id={id} box={box} win={win} opacity={opacity}>
        {(P) => (
          <>
            <HLine P={P} win={win} y={vy} color={C.muted} progress={floor} dash width={5} />
            {sym > 0 && (
              <line x1={P(vx, win[2])[0]} y1={P(vx, win[2])[1]} x2={P(vx, win[2])[0]} y2={P(vx, win[2])[1] + (P(vx, win[3])[1] - P(vx, win[2])[1]) * sym} stroke={C.muted} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" />
            )}
            {lines.map((l, i) => (
              <g key={i}>
                <HLine P={P} win={win} y={l.y} color={l.color} progress={l.p ?? 1} opacity={l.op ?? 1} width={lw} />
                {l.label !== undefined && (l.p ?? 1) >= 1 && <Lbl p={[P(win[0], l.y)[0] + 14, P(0, l.y)[1] - 32]} anchor="start" color={l.color} size={lblSize} opacity={l.op ?? 1}>{l.label}</Lbl>}
              </g>
            ))}
            <Curve fn={fn} P={P} win={win} progress={curve} width={lw + 2} />
            {dots.map((d, i) => {
              const dd = d.y - vy;
              if (dd < 0) return null;
              const r = Math.sqrt(dd);
              return [vx - r, vx + r].map((x, j) => <Dot key={`${i}-${j}`} p={P(x, d.y)} color={C.green} s={d.s} r={lw * 2.1} />);
            })}
            <Dot p={P(vx, vy)} color={C.ink} s={vertex} r={lw * 2.3} />
            {extra?.(P)}
          </>
        )}
      </Pl>
    </Stage>
  );
};

// the main figure, y = (x-2)^2 - 3
const BOX: Box = [60, 120, 840, 720];
const WIN: Win = [-1.5, 5.5, -6.3, 8.5];

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = at(scene, 1, 0.05);
  const pulse = 1 + 0.08 * Math.sin(f / 7);
  const ring = (a: number) => (f < g ? 0 : Math.max(0, Math.sin((f - g) / 6 + a) * 0.5 + 0.5));
  const btn = (x: number, label: string, col: string, a: number, d: number) => (
    <div style={{ position: 'absolute', left: x, top: 540, width: 800, height: 190, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `8px solid ${col}`, boxShadow: '0 10px 34px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 74, fontWeight: 900, color: col, ...fadeUp(f, d) }}>
      {label}
      <div style={{ position: 'absolute', inset: -22, borderRadius: 52, border: `9px solid ${col}`, opacity: ring(a) }} />
      <div style={{ position: 'absolute', right: -14, top: -34, background: col, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 40, fontWeight: 900, opacity: ring(a) }}>Guess!</div>
    </div>
  );
  return (
    <>
      <PInside x={120} y={180} size={104} box={ease(f, 8, 14)} tags={ease(f, 26, 12)} label />
      <div style={{ position: 'absolute', left: 1440, top: 120, fontSize: 250, fontWeight: 900, color: C.violet, transform: `scale(${pulse})`, ...fadeUp(f, 30) }}>?</div>
      {btn(100, '6 real solutions', C.violet, 0, 40)}
      {btn(1020, 'fewer than 6', C.primary, 1.5, 52)}
    </>
  );
};

const ChoiceRow: React.FC<{ y: number; x?: number; lit: (i: number) => number; show: number }> = ({ y, x = 110, lit, show }) => {
  const f = useCurrentFrame();
  const items = ['14', '22', '35', '42', '46'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26, opacity: ease(f, show, 14) }}>
      {items.map((c, i) => {
        const l = ease(f, lit(i), 8);
        return (
          <div key={i} style={{ background: C.card, borderRadius: 20, padding: '12px 30px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid rgba(123,97,255,${l})`, transform: `scale(${1 + 0.06 * l})`, opacity: 0.6 + 0.4 * l }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={110} y={120} w={1700} size={52}>
        <div>
          Let <Mark on={at(scene, 1, 0.45)}><Tex tex={Q_P} size={58} /></Mark>.
        </div>
        <div>
          Find the sum of the squares of all real <Tex tex="x" size={54} /> with{' '}
          <span style={{ whiteSpace: 'nowrap' }}><Mark on={at(scene, 2, 0.15)}><Tex tex="P(x^2-4x+1)=0" size={58} /></Mark>.</span>
        </div>
      </QCard>
      <div style={{ position: 'absolute', left: 380, top: 500, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.35)) }}>
        <Tex tex="x_1^2+x_2^2+\dots=\;?" size={68} color={C.violet} />
      </div>
      <ChoiceRow y={640} show={at(scene, 1)} lit={(i) => at(scene, 4, 0.08 + i * 0.17)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, 0) }}>{''}</div>
      <PInside x={120} y={190} size={100} box={ease(f, at(scene, 0, 0.45), 18)} />
      <Pillx x={160} y={520} start={at(scene, 1, 0.1)} color={C.violet} size={54}>real x only</Pillx>
      <Pillx x={700} y={520} start={at(scene, 1, 0.5)} color={C.primary} size={54}>add the squares</Pillx>
      <div style={{ position: 'absolute', left: 160, top: 660, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.6)) }}>
        <Tex tex="x_1^2+x_2^2+\dots" size={64} color={C.muted} />
      </div>
    </>
  );
};

const Try: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={130} w={1060} size={50}>
      <div><Tex tex={Q_P} size={54} /></div>
      <div>Sum of the squares of all real <Tex tex="x" size={50} /> with</div>
      <div><Tex tex="P(x^2-4x+1)=0" size={56} color={C.violet} /></div>
    </QCard>
    <ChoiceRow x={90} y={600} show={0} lit={() => 0} />
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </>
);

const Sub: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tag = ease(f, at(scene, 0, 0.45), 18);
  return (
    <>
      <PInside x={120} y={140} size={88} box={1 - 0.0} inner={tag > 0.5 ? 'y' : 'x^2-4x+1'} />
      <div style={{ position: 'absolute', left: 300 + tag * 430, top: 150, opacity: tag, transform: `scale(${0.6 + 0.4 * tag})`, background: C.primary, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 70, fontWeight: 900 }}>y</div>
      <Eq x={160} y={330} tex="y=x^2-4x+1" start={at(scene, 1, 0.05)} size={72} />
      <Eq x={160} y={460} tex="P(y)=0" start={at(scene, 1, 0.55)} size={72} />
      <Eq x={160} y={610} tex="y^3-2y^2-26y+45=0" start={at(scene, 2, 0.1)} size={72} box={C.violet} />
    </>
  );
};

const Factor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = at(scene, 3, 0.0); // group A leaves
  const lit = ease(f, at(scene, 1, 0.0), 10);
  const chips = ['\\pm1', '\\pm3', '\\pm5', '\\pm9', '\\pm15', '\\pm45'];
  const aOp = fadeTo(f, A, 0, 12);
  return (
    <>
      <div style={{ opacity: aOp }}>
        <Pillx x={110} y={110} start={0} color={C.violet} size={46}>a whole-number root must divide 45</Pillx>
        <div style={{ position: 'absolute', left: 110, top: 215, display: 'flex', gap: 20, ...fadeUp(f, at(scene, 0, 0.5)) }}>
          {chips.map((c, i) => {
            const on = i === 2;
            return (
              <div key={i} style={{ background: on ? C.primary : C.card, color: on ? '#fff' : C.ink, borderRadius: 20, padding: '8px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontSize: 56, transform: on ? `scale(${1 + 0.12 * lit})` : 'none', opacity: on ? 1 : 1 - 0.3 * lit }}>
                <Tex tex={c} size={56} color={on ? '#fff' : C.ink} />
              </div>
            );
          })}
        </div>
        <Eq x={110} y={350} tex="(-5)^3-2(-5)^2-26(-5)+45" start={at(scene, 1, 0.05)} size={58} />
        <Terms
          x={110}
          y={455}
          size={58}
          items={[
            { tex: '=\\;-125', start: at(scene, 1, 0.38) },
            { tex: '\\;-50', start: at(scene, 1, 0.52) },
            { tex: '\\;+130', start: at(scene, 1, 0.68) },
            { tex: '\\;+45', start: at(scene, 1, 0.84) },
          ]}
        />
        <Eq x={110} y={565} tex="=0" start={at(scene, 2, 0.05)} size={64} />
        <div style={{ position: 'absolute', left: 300, top: 572, ...fadeUp(f, at(scene, 2, 0.1)) }}>
          <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <Eq x={650} y={555} tex="(y+5)\ \text{is a factor}" start={at(scene, 2, 0.4)} size={58} box={C.primary} />
      </div>
      <Eq x={110} y={180} tex="y^3-2y^2-26y+45=(y+5)(y^2-7y+9)" start={at(scene, 3, 0.5)} size={62} />
      <Eq x={110} y={380} tex="y=\dfrac{7+\sqrt{13}}{2},\ \ \dfrac{7-\sqrt{13}}{2}" start={at(scene, 4, 0.55)} size={68} color={C.violet} />
      <Eq x={125} y={600} tex="\approx 5.30" start={at(scene, 5, 0.1)} size={48} color={C.muted} />
      <Eq x={420} y={600} tex="\approx 1.70" start={at(scene, 5, 0.45)} size={48} color={C.muted} />
    </>
  );
};

const FloorChip: React.FC<{ x: number; y: number; tex: string; start: number; col: string; strike?: number; w?: number }> = ({ x, y, tex, start, col, strike = 0, w = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: w, whiteSpace: 'nowrap', boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '8px 30px', border: `6px solid ${col}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={54} />
      {strike > 0 && <div style={{ position: 'absolute', left: 10, top: '64%', height: 9, width: `${strike * 96}%`, background: BAD, borderRadius: 5, transform: 'rotate(-18deg)' }} />}
    </div>
  );
};

const Floor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const redP = ease(f, at(scene, 3, 0.45), 14);
  const lineCol = redP > 0.5 ? BAD : C.muted;
  const wholeOut = 1;
  return (
    <>
      <Fig
        id="fl" box={BOX} win={WIN} vx={2} vy={-3}
        curve={ease(f, at(scene, 1, 0.55), 40)}
        floor={ease(f, at(scene, 2, 0.4), 22)}
        vertex={pop(f, at(scene, 2, 0.5), 30)}
        lines={[
          { y: Y1, color: GOOD, p: ease(f, at(scene, 0, 0.3), 16), label: 'y₁' },
          { y: Y2, color: GOOD, p: ease(f, at(scene, 0, 0.5), 16), label: 'y₂' },
          { y: -5, color: lineCol, p: ease(f, at(scene, 0, 0.7), 16) },
        ]}
        dots={[
          { y: Y1, s: pop(f, at(scene, 4, 0.2), 30) },
          { y: Y2, s: pop(f, at(scene, 4, 0.55), 30) },
        ]}
        extra={(P) => (
          <>
            <Lbl p={[P(5.45, -3)[0], P(5.45, -3)[1] - 34]} anchor="end" size={48} color={C.muted} opacity={ease(f, at(scene, 2, 0.5), 12)}>floor y = −3</Lbl>
            <Lbl p={[P(-1.4, -5)[0], P(-1.4, -5)[1] - 34]} anchor="start" size={48} color={lineCol} opacity={ease(f, at(scene, 0, 0.9), 12)}>y = −5</Lbl>
            <Cross p={P(4.4, -5)} opacity={ease(f, at(scene, 3, 0.55), 8)} />
          </>
        )}
      />
      <FloorChip x={990} y={110} tex="-5" start={at(scene, 0, 0.7)} col={redP > 0.5 ? BAD : C.muted} strike={redP} w={150} />
      <FloorChip x={1180} y={110} tex="\dfrac{7+\sqrt{13}}{2}" start={at(scene, 0, 0.3)} col={GOOD} />
      <FloorChip x={1500} y={110} tex="\dfrac{7-\sqrt{13}}{2}" start={at(scene, 0, 0.5)} col={GOOD} />
      <Note x={990} y={290} w={600} start={at(scene, 3, 0.7)} color={BAD} size={48}>−5 is below the floor</Note>
      <Eq x={990} y={400} tex="x^2-4x+1=(x-2)^2-3" start={at(scene, 1, 0.45)} size={54} />
      <Eq x={990} y={510} tex="(x-2)^2\ge 0\ \Rightarrow\ y\ge -3" start={at(scene, 2, 0.15)} size={54} color={C.violet} />
      <div style={{ position: 'absolute', left: 990, top: 660, width: 830, height: 130, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', opacity: wholeOut * ease(f, at(scene, 5, 0.05), 12), transform: `scale(${0.9 + 0.1 * ease(f, at(scene, 5, 0.05), 12)})` }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>4 real solutions</div>
        <div style={{ fontSize: 40, fontWeight: 900, color: '#fff', background: C.primary, borderRadius: 999, padding: '6px 22px', whiteSpace: 'nowrap', boxShadow: `0 0 0 ${6 * ease(f, at(scene, 5, 0.2), 10)}px rgba(12,194,129,0.3)` }}>fewer than 6</div>
      </div>
    </>
  );
};

const Vieta: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pill = (x: number, y: number, start: number, tex: string) => (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '8px 34px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={64} />
    </div>
  );
  return (
    <>
      <Eq x={120} y={140} tex="x^2-4x+(1-y)=0" start={at(scene, 0, 0.45)} size={78} />
      {pill(120, 270, at(scene, 1, 0.25), '\\text{sum}=4')}
      {pill(620, 270, at(scene, 1, 0.55), '\\text{product}=1-y')}
      <Eq x={120} y={400} tex="x_a^2+x_b^2=(\text{sum})^2-2(\text{product})" start={at(scene, 2, 0.35)} size={68} />
      <Eq x={120} y={530} tex="=16-2(1-y)" start={at(scene, 3, 0.15)} size={72} />
      <Eq x={120} y={650} tex="=14+2y" start={at(scene, 3, 0.7)} size={80} color={C.violet} box={C.violet} />
    </>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0.0);
  const c1 = at(scene, 1, 0.38);
  const c2 = at(scene, 1, 0.78);
  const row = (tex: string, a: number, b: number, key: string) => <Eq key={key} x={120} y={330} tex={tex} start={a} end={b} size={66} />;
  const done = at(scene, 2, 0.9);
  const f42 = at(scene, 2, 0.55);
  return (
    <>
      <Eq x={120} y={130} tex="(14+2y_1)+(14+2y_2)=28+2(y_1+y_2)" start={at(scene, 0, 0.5)} size={66} />
      {row('\\dfrac{7+\\sqrt{13}}{2}+\\dfrac{7-\\sqrt{13}}{2}', s1, c1, 'a')}
      {row('\\dfrac{7+\\cancel{\\sqrt{13}}}{2}+\\dfrac{7-\\cancel{\\sqrt{13}}}{2}', c1 + 6, c2, 'b')}
      {row('\\dfrac{7+\\cancel{\\sqrt{13}}}{2}+\\dfrac{7-\\cancel{\\sqrt{13}}}{2}=7', c2 + 6, 99999, 'c')}
      <Eq x={120} y={600} tex="28+2\times 7=" start={at(scene, 2, 0.1)} size={86} />
      <div style={{ position: 'absolute', left: 770, top: 590, ...fadeUp(f, f42) }}>
        <Tex tex="42" size={96} color={C.green} />
      </div>
      {f >= done && (
        <div style={{ position: 'absolute', left: 1180, top: 560, background: C.green, color: '#fff', borderRadius: 40, padding: '16px 58px', fontSize: 112, fontWeight: 900, transform: `scale(${pop(f, done, 30)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>D · 42</div>
      )}
      <Sequence from={at(scene, 2, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1400} y={620} start={done} seed={11} />
    </>
  );
};

// ---- solution 2 ----
const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bracket = ease(f, at(scene, 2, 0.45), 18);
  const cancelAt = at(scene, 4, 0.2);
  return (
    <>
      <Fig
        id="mi" box={BOX} win={WIN} vx={2} vy={-3}
        floor={1} vertex={1}
        sym={ease(f, at(scene, 1, 0.5), 30)}
        lines={[
          { y: Y1, color: GOOD },
          { y: Y2, color: GOOD },
          { y: -5, color: BAD, op: 0.25 },
        ]}
        dots={[
          { y: Y1, s: 1 },
          { y: Y2, s: 1 },
        ]}
        extra={(P) => {
          const r = Math.sqrt(Y1 + 3);
          const [xl, yl] = P(2 - r, Y1);
          const [xr] = P(2 + r, Y1);
          const [xm] = P(2, Y1);
          return (
            <>
              <g opacity={bracket}>
                <line x1={xl} y1={yl + 26} x2={xm} y2={yl + 26} stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
                <line x1={xm} y1={yl + 26} x2={xr} y2={yl + 26} stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
                <line x1={xl} y1={yl + 10} x2={xl} y2={yl + 42} stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
                <line x1={xr} y1={yl + 10} x2={xr} y2={yl + 42} stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
                <line x1={xm} y1={yl + 10} x2={xm} y2={yl + 42} stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
                <Lbl p={[(xl + xm) / 2, yl + 76]} color={C.primary} size={50}>d</Lbl>
                <Lbl p={[(xm + xr) / 2, yl + 76]} color={C.primary} size={50}>d</Lbl>
              </g>
              <Lbl p={[xl + 24, yl - 40]} anchor="start" size={48} color={C.ink} opacity={ease(f, at(scene, 2, 0.15), 12)}>{'2 − d'}</Lbl>
              <Lbl p={[xr - 24, yl - 40]} anchor="end" size={48} color={C.ink} opacity={ease(f, at(scene, 2, 0.3), 12)}>{'2 + d'}</Lbl>
              <Lbl p={[xm + 78, P(2, WIN[2])[1] - 40]} anchor="start" size={48} color={C.muted} opacity={ease(f, at(scene, 1, 0.8), 12)}>x = 2</Lbl>
            </>
          );
        }}
      />
      <Eq x={990} y={150} tex="(2+d)^2+(2-d)^2" start={at(scene, 3, 0.4)} size={66} />
      <Eq x={990} y={300} tex="=4+4d+d^2+4-4d+d^2" start={at(scene, 3, 0.6)} end={cancelAt} size={60} />
      <Eq x={990} y={300} tex="=4+\cancel{4d}+d^2+4-\cancel{4d}+d^2" start={cancelAt + 4} size={60} />
      <Eq x={990} y={450} tex="=8+2d^2" start={at(scene, 3, 0.85)} size={78} color={C.violet} box={C.violet} />
    </>
  );
};

const Sum2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, at(scene, 0, 0.5), 20);
  return (
    <>
      <Fig
        id="s2" box={BOX} win={WIN} vx={2} vy={-3}
        floor={1} vertex={1} sym={1}
        lines={[
          { y: Y1, color: GOOD },
          { y: Y2, color: GOOD },
          { y: -5, color: BAD, op: 0.25 },
        ]}
        dots={[
          { y: Y1, s: 1 },
          { y: Y2, s: 1 },
        ]}
        extra={(P) => {
          const [bx, by0] = P(2, -3);
          const [, by1] = P(2, Y1);
          return (
            <g opacity={p}>
              <line x1={bx} y1={by0} x2={bx} y2={by0 + (by1 - by0) * p} stroke={C.primary} strokeWidth={10} strokeLinecap="round" />
              <Lbl p={[bx + 18, (by0 + by1) / 2 + 80]} anchor="start" size={52} color={C.primary}>{'y + 3'}</Lbl>
            </g>
          );
        }}
      />
      <Eq x={990} y={110} tex="(x-2)^2=y+3" start={at(scene, 0, 0.3)} size={56} />
      <Eq x={990} y={210} tex="\Rightarrow\ d^2=y+3" start={at(scene, 0, 0.3)} size={56} />
      <Eq x={990} y={340} tex="d_1^2+d_2^2=7+3+3=13" start={at(scene, 1, 0.3)} size={62} />
      <Eq x={990} y={470} tex="8+8+2\times 13=42" start={at(scene, 2, 0.4)} size={70} color={C.green} />
      <Note x={990} y={620} w={850} start={at(scene, 3, 0.1)} size={48} color={C.violet} card>Mirror pairs → middle terms cancel</Note>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; title: string }> = ({ x, y, w, h, start, title }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `6px solid ${BAD}`, boxShadow: '0 8px 28px rgba(239,67,67,0.12)', padding: '12px 34px', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: BAD, lineHeight: 1.1 }}>{title}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sm: Box = [125, 590, 810, 235];
  const smw: Win = [-1.5, 5.5, -6.5, 3];
  return (
    <>
      <TrapCard x={90} y={110} w={900} h={740} start={0} title="E · 46" />
      <TrapCard x={1020} y={110} w={810} h={300} start={at(scene, 2, 0.0)} title="B · 22" />
      <TrapCard x={1020} y={440} w={810} h={190} start={at(scene, 4, 0.0)} title="C · 35" />
      <TrapCard x={1020} y={660} w={810} h={190} start={at(scene, 5, 0.0)} title="A · 14" />
      <Eq x={130} y={185} tex="46=42+4" start={at(scene, 0, 0.1)} size={62} />
      <Eq x={130} y={285} tex="14+2(-5)=4" start={at(scene, 0, 0.55)} size={56} />
      <Eq x={130} y={385} tex="x^2-4x+6=0" start={at(scene, 1, 0.1)} size={56} />
      <Eq x={130} y={475} tex="16-24<0" start={at(scene, 1, 0.45)} size={56} color={BAD} />
      <Pillx x={560} y={480} start={at(scene, 1, 0.65)} color={BAD} size={44}>no real x</Pillx>
      <Fig id="tr" box={sm} win={smw} vx={2} vy={-3} floor={1} vertex={1} lw={6}
        lines={[{ y: -5, color: BAD }]}
        opacity={ease(f, at(scene, 1, 0.5), 14)}
        extra={(P) => <Cross p={P(4.6, -5)} opacity={ease(f, at(scene, 1, 0.7), 8)} size={40} />}
      />
      <Eq x={1055} y={190} tex="18-2y\ \text{per branch}" start={at(scene, 2, 0.4)} size={56} color={BAD} />
      <Eq x={1055} y={300} tex="36-2\times 7=22" start={at(scene, 3, 0.3)} size={60} />
      <Eq x={1055} y={525} tex="28+7=35" start={at(scene, 4, 0.35)} size={56} />
      <Pillx x={1450} y={530} start={at(scene, 4, 0.6)} color={BAD} size={40}>forgot × 2</Pillx>
      <Eq x={1055} y={745} tex="2\times 7=14" start={at(scene, 5, 0.4)} size={56} />
      <Pillx x={1430} y={750} start={at(scene, 5, 0.65)} color={BAD} size={38}>dropped 14 + 14</Pillx>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => (
  <QCard x={110} y={150} w={1700} size={54}>
    <div><Mark on={at(scene, 0, 0.35)}><Tex tex="Q(x)=x^3+x^2-28x+12" size={64} /></Mark></div>
    <div style={{ marginTop: 10 }}>Find the sum of the squares of all real <Tex tex="x" size={54} /> with</div>
    <div style={{ marginTop: 6 }}><Mark on={at(scene, 1, 0.45)}><Tex tex="Q(x^2-6x+5)=0" size={68} /></Mark></div>
  </QCard>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={150} w={1100} size={50}>
      <div><Tex tex="Q(x)=x^3+x^2-28x+12" size={56} /></div>
      <div>Sum of the squares of all real <Tex tex="x" size={50} /> with</div>
      <div><Tex tex="Q(x^2-6x+5)=0" size={62} color={C.violet} /></div>
    </QCard>
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </>
);

const VBOX: Box = [1000, 110, 830, 360];
const VWIN: Win = [-1, 7, -7, 6.5];
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 5, 0.92);
    const redP = ease(f, at(scene, 2, 0.8), 14);
  const lp = (a: number) => ease(f, a, 16);
  return (
    <>
      <Eq x={90} y={120} tex="(-6)^3+(-6)^2-28(-6)+12" start={at(scene, 0, 0.1)} size={50} />
      <Eq x={90} y={205} tex="=-216+36+168+12=0" start={at(scene, 0, 0.55)} size={52} />
      <Eq x={90} y={310} tex="Q(y)=(y+6)(y^2-5y+2)" start={at(scene, 1, 0.3)} size={56} />
      <Eq x={90} y={420} tex="x^2-6x+5=(x-3)^2-4" start={at(scene, 2, 0.15)} size={54} />
      <Eq x={90} y={520} tex="y\ge -4" start={at(scene, 2, 0.5)} size={60} color={C.violet} />
      <div style={{ position: 'absolute', left: 400, top: 515, background: C.card, border: `6px solid ${BAD}`, borderRadius: 20, padding: '4px 26px', ...fadeUp(f, at(scene, 2, 0.8)) }}>
        <Tex tex="-6" size={56} color={BAD} />
        <div style={{ position: 'absolute', left: 8, top: '64%', height: 8, width: `${redP * 92}%`, background: BAD, borderRadius: 4, transform: 'rotate(-18deg)' }} />
      </div>
      <Eq x={90} y={640} tex="y_1+y_2=5" start={at(scene, 3, 0.25)} size={58} />
      <Note x={540} y={655} w={460} start={at(scene, 3, 0.55)} size={48} color={C.muted}>both above −4</Note>
      <Fig
        id="va" box={VBOX} win={VWIN} vx={3} vy={-4} lw={6} lblSize={48}
        curve={ease(f, at(scene, 2, 0.45), 30)}
        floor={ease(f, at(scene, 2, 0.5), 20)}
        vertex={pop(f, at(scene, 2, 0.55), 30)}
        lines={[
          { y: V1, color: GOOD, p: lp(at(scene, 3, 0.1)) },
          { y: V2, color: GOOD, p: lp(at(scene, 3, 0.25)) },
          { y: -6, color: redP > 0.5 ? BAD : C.muted, p: lp(at(scene, 2, 0.7)) },
        ]}
        dots={[
          { y: V1, s: pop(f, at(scene, 3, 0.6), 30) },
          { y: V2, s: pop(f, at(scene, 3, 0.75), 30) },
        ]}
        extra={(P) => <Cross p={P(5.9, -6)} opacity={ease(f, at(scene, 2, 0.85), 8)} size={40} />}
      />
      <Eq x={1000} y={500} tex="(3+d)^2+(3-d)^2=18+2d^2" start={at(scene, 4, 0.2)} size={50} />
      <Eq x={1000} y={585} tex="d^2=y+4" start={at(scene, 4, 0.7)} size={56} color={C.violet} />
      <Eq x={1000} y={665} tex="5+4+4=13" start={at(scene, 5, 0.12)} size={52} />
      <Terms
        x={990}
        y={745}
        size={54}
        items={[
          { tex: '2\\times 18+2\\times 13=', start: at(scene, 5, 0.36) },
          ...(f >= chime ? [{ tex: '62', start: chime, color: C.green }] : []),
        ]}
      />
      <Sequence from={at(scene, 5, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.02), 0, 10);
  const w: Win = [-1.5, 5.5, -6.5, 3.5];
  const card: React.CSSProperties = { position: 'absolute', background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '30px 44px' };
  return (
    <div style={{ opacity: out }}>
      <div style={{ ...card, left: 90, top: 130, width: 860, height: 640, ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.primary }}>1</div>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.25, marginTop: 12 }}>Nickname the inside:</div>
        <div style={{ marginTop: 22 }}><Tex tex="y=x^2-4x+1" size={64} color={C.violet} /></div>
        <div style={{ fontSize: 52, fontWeight: 800, marginTop: 24 }}>then solve <Tex tex="P(y)=0" size={60} /></div>
      </div>
      <div style={{ ...card, left: 1000, top: 130, width: 830, height: 700, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.primary }}>2</div>
        <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.25, marginTop: 10 }}>Below the quadratic's lowest point, no real <span style={{ fontStyle: 'italic' }}>x</span>.</div>
      </div>
      <Fig
        id="rc" box={[1040, 400, 750, 400]} win={w} vx={2} vy={-3} lw={6}
        opacity={ease(f, at(scene, 1, 0.2), 12)}
        curve={ease(f, at(scene, 1, 0.25), 18)}
        floor={ease(f, at(scene, 1, 0.5), 14)}
        vertex={1}
        lines={[{ y: -5, color: BAD, p: ease(f, at(scene, 1, 0.6), 14) }]}
        extra={(P) => <Cross p={P(4.5, -5)} opacity={ease(f, at(scene, 1, 0.8), 8)} size={40} />}
      />
    </div>
  );
};
const RecapEnd: SceneComponent = ({ scene }) => (
  <>
    <Recap scene={scene} />
    <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-sub': Sub,
  'sol1-factor': Factor,
  'sol1-floor': Floor,
  'sol1-vieta': Vieta,
  'sol1-sum': Sum,
  'sol2-mirror': Mirror,
  'sol2-sum': Sum2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: RecapEnd,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the parabola, two purple lines, a red line under the vertex with a big "?". No dots, no 42.
export const Thumb: React.FC = () => {
  const box: Box = [10, 110, 640, 540];
  const win: Win = [-1.5, 5.5, -7.6, 7];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">6 Roots</span>, <span key="b" style={{ color: C.violet }}>or Fewer?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <div style={{ position: 'absolute', left: -60, top: -4, width: 740, textAlign: 'center', whiteSpace: 'nowrap' }}><Tex tex="P(x^2-4x+1)=0" size={66} /></div>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Pl id="th" box={box} win={win}>
            {(P) => (
              <>
                <HLine P={P} win={win} y={Y1} color={GOOD} width={10} />
                <HLine P={P} win={win} y={Y2} color={GOOD} width={10} />
                <HLine P={P} win={win} y={-5} color={BAD} width={10} />
                <Curve fn={(x) => (x - 2) ** 2 - 3} P={P} win={win} width={13} />
                <Dot p={P(2, -3)} color={C.ink} r={19} />
                <Lbl p={[P(2, 0)[0], P(0, -5)[1] + 56]} size={104} color={BAD}>?</Lbl>
              </>
            )}
          </Pl>
        </svg>
      </div>
    </ThumbFrame>
  );
};
