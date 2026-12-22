import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-cubic-echo-count';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
type M = (x: number, y: number) => Pt;
const GREEN = C.primary;
const PUR = C.violet;
const RED = C.red;
const AMB = C.amber;
const TEAL = '#0e9aa7';
const SLATE = '#4b5568';
const GHOST = '#b8bfcc';

// ---------- the functions: SAME formulas as verify.py ----------
const F = (x: number) => x * (x - 3) ** 2;
const G = (y: number) => F(F(y));
const mk = (ox: number, oy: number, sx: number, sy: number): M => (x, y) => [ox + x * sx, oy - y * sy];
/** one root of F(x) = h on [a, b] (F monotone there) */
const bis = (h: number, a: number, b: number) => {
  let lo = a, hi = b;
  const s = Math.sign(F(a) - h) || 1;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (Math.sign(F(mid) - h) === s) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
};
const roots3 = (h: number): number[] => [bis(h, 0, 1), bis(h, 1, 3), bis(h, 3, 4)];

// turning points of G on [0,4] and the nine y with G(y) = y (one per lap)
const TURNS = [0, bis(1, 0, 1), bis(3, 0, 1), 1, bis(3, 1, 3), bis(1, 1, 3), 3, bis(1, 3, 4), bis(3, 3, 4), 4];
const gRoot = (a: number, b: number) => {
  let lo = a, hi = b;
  const s = Math.sign(G(a) - a) || -Math.sign(G(b) - b);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (Math.sign(G(mid) - mid) === s) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
};
const YS: number[] = TURNS.slice(0, 9).map((a, i) => (i === 0 ? 0 : i === 8 ? 4 : gRoot(a, TURNS[i + 1])));
const LAPCOL = [AMB, PUR, GREEN];

const M0 = mk(240, 770, 145, 145); // main panel, box 0..4 = 580 px
const M3 = mk(1255, 640, 118, 118); // small panel on the right
const PANEL = 1130;

// ---------- drawing helpers ----------
const pathOf = (m: M, fn: (t: number) => Pt, a: number, b: number, n = 160) =>
  'M ' + range(n + 1).map((i) => { const t = a + ((b - a) * i) / n; return m(...fn(t)).join(' '); }).join(' L ');
const track = (m: M, a: number, b: number, n = 160) => pathOf(m, (x) => [x, F(x)], a, b, n);
const mirror = (m: M, a: number, b: number, n = 160) => pathOf(m, (t) => [F(t), t], a, b, n);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 44, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = GREEN, r = 15, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;
const Ring: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = RED, o = 1, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
const HLine: React.FC<{ m: M; y: number; color?: string; o?: number; w?: number }> = ({ m, y, color = RED, o = 1, w = 5 }) =>
  o <= 0 ? null : <line x1={m(-0.5, y)[0]} y1={m(-0.5, y)[1]} x2={m(4.5, y)[0]} y2={m(4.5, y)[1]} stroke={color} strokeWidth={w} strokeDasharray="16 12" opacity={o} />;
const Badge: React.FC<{ p: Pt; text: string; color: string; o?: number; r?: number }> = ({ p, text, color, o = 1, r = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} />
      <text x={p[0]} y={p[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.3} textAnchor="middle" dominantBaseline="middle">{text}</text>
    </g>
  );

/** The square panel (-0.5..4.5)^2: card, axes, ticks. `clip` is drawn clipped to the panel, `children` on top. */
const Panel: React.FC<{ m: M; id: string; clip?: React.ReactNode; ticks?: boolean; box?: boolean; o?: number; children?: React.ReactNode }> = ({ m, id, clip, ticks = true, box = false, o = 1, children }) => {
  const [x0, y0] = m(-0.5, 4.5);
  const [x1, y1] = m(4.5, -0.5);
  const unit = m(1, 0)[0] - m(0, 0)[0];
  const lab = Math.max(32, Math.min(42, unit / 3.5));
  return (
    <g opacity={o}>
      <clipPath id={id}><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} /></clipPath>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={22} fill="#fff" stroke={C.line} strokeWidth={3} />
      <line x1={x0} y1={m(0, 0)[1]} x2={x1} y2={m(0, 0)[1]} stroke={GHOST} strokeWidth={3} />
      <line x1={m(0, 0)[0]} y1={y0} x2={m(0, 0)[0]} y2={y1} stroke={GHOST} strokeWidth={3} />
      {box && <rect x={m(0, 4)[0]} y={m(0, 4)[1]} width={m(4, 0)[0] - m(0, 0)[0]} height={m(0, 0)[1] - m(0, 4)[1]} fill="none" stroke={GHOST} strokeWidth={4} strokeDasharray="14 12" />}
      {ticks && (
        <>
          {[0, 1, 2, 3, 4].map((v) => <Lbl key={`x${v}`} p={[m(v, 0)[0] + (v === 0 ? -lab * 0.5 : 0), m(0, -0.3)[1]]} text={String(v)} size={lab} color={C.muted} />)}
          {[1, 2, 3, 4].map((v) => <Lbl key={`y${v}`} p={[m(-0.28, 0)[0], m(0, v)[1]]} text={String(v)} size={lab} color={C.muted} />)}
        </>
      )}
      <g clipPath={`url(#${id})`}>{clip}</g>
      {children}
    </g>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const CHOICES = ['9', '21', '23', '25', '27'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiStart?: number }> = ({ x, y, start, hi, hiStart = 0 }) => {
  const f = useCurrentFrame();
  const h = hi === undefined ? 0 : ease(f, hiStart, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = i === hi ? h : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on > 0.5 ? C.green : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
            <span style={{ opacity: 0.55, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} color={on > 0.5 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const FX = 'f(x)=x(x-3)^2';
const FFF = 'f(f(f(x)))';

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.05), a1 = at(scene, 0, 0.5), a2 = at(scene, 0, 0.9);
  const b0 = at(scene, 1, 0.0), b1 = at(scene, 1, 0.92);
  const OUT: Pt = [940, 410];
  const inTok = interpolate(f, [a0, a1], [180, 540], clamp);
  const inO = ease(f, 0, 6) * (1 - ease(f, a1, 6));
  const outX = interpolate(f, [a1 + 4, a2], [900, 1090], clamp);
  const outO = ease(f, a1 + 2, 6) * (1 - ease(f, a2, 5));
  const noteO = ease(f, a2 - 6, 10);
  const pulse = 1 + 0.06 * Math.sin(interpolate(f, [a1 - 8, a1 + 14], [0, Math.PI], clamp));
  // loops: token goes round twice, then returns to the note
  const loopY = [640, 730];
  const along = (pts: Pt[], s: number): Pt => {
    const ls = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    const tot = ls.reduce((a, b) => a + b, 0);
    let d = Math.min(1, Math.max(0, s)) * tot;
    for (let i = 0; i < ls.length; i++) {
      if (d <= ls[i]) return [pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * d) / ls[i], pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * d) / ls[i]];
      d -= ls[i];
    }
    return pts[pts.length - 1];
  };
  const L = b1 - b0;
  const k0 = (f - b0) / (L * 0.32), k1 = (f - b0 - L * 0.34) / (L * 0.32);
  const loopPts = (k: number): Pt[] => [OUT, [OUT[0], loopY[k]], [500, loopY[k]], [500, 410]];
  const t0 = f >= b0 && k0 < 1 ? along(loopPts(0), k0) : f >= b0 + L * 0.34 && k1 < 1 ? along(loopPts(1), k1) : null;
  const back = ease(f, b0 + L * 0.7, 18);
  const tBack: Pt = [OUT[0] + (1280 - OUT[0]) * back, 410 + (400 - 410) * back];
  const tokO = (t0 ? 1 : 0) + (f >= b0 + L * 0.68 ? 1 : 0);
  const glow = ease(f, b0 + L * 0.9, 10);
  const tok = (p: Pt, text: string, o: number) => (
    <g opacity={Math.min(1, o)}>
      <circle cx={p[0]} cy={p[1]} r={44} fill={AMB} stroke="#fff" strokeWidth={5} />
      <text x={p[0]} y={p[1] + 3} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="middle">{text}</text>
    </g>
  );
  return (
    <>
      <Stage>
        {[0, 1].map((k) => (
          <g key={k} opacity={ease(f, b0 - 10 + k * 14, 12)}>
            <path d={`M ${OUT[0]} 470 L ${OUT[0]} ${loopY[k]} L 500 ${loopY[k]} L 500 470`} fill="none" stroke={GHOST} strokeWidth={8} strokeDasharray="18 14" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 480 440 L 500 410 L 520 440" fill="none" stroke={GHOST} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <Lbl p={[720, loopY[k] + (k === 0 ? 34 : 34)]} text={`run ${k + 2}`} color={SLATE} size={46} />
          </g>
        ))}
        <g opacity={ease(f, 0, 10)}>
          <line x1={120} y1={410} x2={560} y2={410} stroke={GHOST} strokeWidth={8} strokeLinecap="round" />
          <line x1={880} y1={410} x2={1000} y2={410} stroke={GHOST} strokeWidth={8} strokeLinecap="round" />
          <g transform={`translate(720 410) scale(${pulse}) translate(-720 -410)`}>
            <rect x={560} y={300} width={320} height={220} rx={36} fill="#fff" stroke={PUR} strokeWidth={9} />
            <text x={720} y={410} fill={PUR} fontFamily={NUNITO} fontWeight={900} fontSize={150} fontStyle="italic" textAnchor="middle" dominantBaseline="middle">f</text>
          </g>
        </g>
        {tok([inTok, 410], '1', inO)}
        {tok([outX, 410], '4', outO)}
        {t0 && tok(t0, '4', 1)}
        {f >= b0 + L * 0.68 && tok(tBack, '4', tokO * (1 - ease(f, b0 + L * 0.9, 6)))}
        {/* sticky note */}
        <g opacity={noteO} transform="rotate(-3 1300 400)">
          <rect x={1160} y={250} width={300} height={300} fill="#ffe680" stroke="#e8c84a" strokeWidth={4} rx={8} style={{ filter: 'drop-shadow(0 10px 14px rgba(30,40,80,0.18))' }} />
          <text x={1310} y={410} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={170} textAnchor="middle" dominantBaseline="middle">4</text>
        </g>
        <circle cx={1310} cy={400} r={190} fill="none" stroke={GREEN} strokeWidth={12} opacity={glow} />
        <g opacity={glow} transform="translate(1440 270)">
          <circle r={44} fill={GREEN} stroke="#fff" strokeWidth={5} />
          <path d="M -20 2 L -6 18 L 22 -14" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Lbl p={[1310, 600]} text="write it down" color={C.muted} size={46} o={ease(f, a2, 10) * (1 - ease(f, b0, 10))} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1000, background: C.card, borderRadius: 32, padding: '36px 52px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div style={{ ...fadeUp(f, 4), fontSize: 48, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 22 }}>
          Let <Tex tex={FX} size={58} />
        </div>
        <div style={{ ...fadeUp(f, 8), fontSize: 48, fontWeight: 600, lineHeight: 1.5, marginTop: 18 }}>
          How many <Mark on={at(scene, 1, 0.3)}>real numbers x</Mark> satisfy <Tex tex={`${FFF}=f(x)`} size={58} />?
        </div>
      </div>
      <ChoiceRow x={100} y={580} start={(i) => at(scene, 2, 0.05 + i * 0.12)} />
      <Stage>
        <Panel m={M3} id="q-clip" ticks={false} o={0.6} clip={<path d={track(M3, -0.3, 4.3)} fill="none" stroke={TEAL} strokeWidth={8} strokeLinecap="round" />} />
      </Stage>
    </>
  );
};

/** x -> f(x) -> f(f(x)) -> f(f(f(x))) */
const Chain: React.FC<{ scene: Scene; y: number; hops?: boolean; tag?: number; eq?: number; x0?: number }> = ({ scene, y, hops = false, tag = 0, eq = 0, x0 = 120 }) => {
  const f = useCurrentFrame();
  const labels = ['x', 'f(x)', 'f(f(x))', 'f(f(f(x)))'];
  const w = [100, 190, 280, 380];
  const gap = 100;
  const bx: number[] = [];
  let cur = x0;
  w.forEach((ww) => { bx.push(cur); cur += ww + gap; });
  const hop = (i: number) => at(scene, 1, 0.08 + i * 0.1);
  return (
    <>
      {labels.map((lb, i) => {
        const lit = hops ? ease(f, hop(i), 8) : 0;
        const is2 = i === 1 || (i === 3 && eq > 0);
        return (
          <div key={i} style={{ position: 'absolute', left: bx[i], top: y, width: w[i], height: 100, borderRadius: 22, background: C.card, border: `6px solid ${tag > 0 && i === 1 ? PUR : eq > 0 && is2 ? GREEN : lit > 0.5 ? PUR : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.07)' }}>
            <Tex tex={lb} size={48} />
          </div>
        );
      })}
      {tag > 0 && (
        <div style={{ position: 'absolute', left: bx[1] + 6, top: y - 74, background: PUR, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 46, fontWeight: 900, opacity: tag, transform: `translateY(${(1 - tag) * 14}px)` }}>= y</div>
      )}
      <Stage>
        {bx.slice(0, 3).map((b, i) => (
          <g key={i} stroke={SLATE} strokeWidth={7} strokeLinecap="round" fill="none">
            <line x1={b + w[i] + 14} y1={y + 50} x2={b + w[i] + gap - 16} y2={y + 50} />
            <path d={`M ${b + w[i] + gap - 38} ${y + 30} L ${b + w[i] + gap - 14} ${y + 50} L ${b + w[i] + gap - 38} ${y + 70}`} />
            <Lbl p={[b + w[i] + gap / 2, y + 112]} text="f" color={PUR} size={44} />
          </g>
        ))}
        {eq > 0 && (
          <g opacity={eq}>
            <path d={`M ${bx[1] + w[1] / 2} ${y - 18} L ${bx[1] + w[1] / 2} ${y - 52} L ${bx[3] + w[3] / 2} ${y - 52} L ${bx[3] + w[3] / 2} ${y - 18}`} fill="none" stroke={GREEN} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={(bx[1] + w[1] / 2 + bx[3] + w[3] / 2) / 2} cy={y - 52} r={36} fill={GREEN} stroke="#fff" strokeWidth={5} />
            <text x={(bx[1] + w[1] / 2 + bx[3] + w[3] / 2) / 2} y={y - 50} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="middle">=</text>
          </g>
        )}
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 130, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 64, color: PUR }}>Vantee</div>
        <div style={{ fontSize: 36, fontWeight: 700, color: C.muted }}>your math tutor</div>
      </div>
      <Chain scene={scene} y={430} hops eq={ease(f, at(scene, 1, 0.55), 14)} />
      <div style={{ position: 'absolute', left: 130, top: 640, fontSize: 56, fontWeight: 700, ...fadeUp(f, at(scene, 1, 0.78)) }}>
        count <Mark on={at(scene, 1, 0.82)}>every real x</Mark> that works
      </div>
    </>
  );
};

const makePause = (prompt: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1000, fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 4) }}>{prompt}</div>
      <Countdown scene={scene} seconds={5} x={1480} y={520} tick={TICK} />
    </>
  );
};

const Try1 = makePause(
  <>
    <Tex tex={FX} size={58} />
    <div style={{ marginTop: 10 }}><Tex tex={`${FFF}=f(x)`} size={58} /> <span style={{ color: C.muted }}>how many x?</span></div>
    <div style={{ marginTop: 40, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ background: C.card, borderRadius: 18, padding: '10px 22px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
          <span style={{ opacity: 0.55, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span><Tex tex={c} size={48} />
        </div>
      ))}
    </div>
  </>,
);

const Try2 = makePause(
  <>
    <Tex tex={FX} size={58} />
    <div style={{ marginTop: 10 }}><Tex tex="f(f(x))=f(x)" size={58} /> <span style={{ color: C.muted }}>how many x?</span></div>
  </>,
);

const SolName: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chain scene={scene} y={190} tag={ease(f, at(scene, 0, 0.45), 12)} />
      <Eq x={130} y={400} start={at(scene, 1, 0.1)} size={62} tex={`${FFF}=f(f(\\textcolor{#7b61ff}{y}))`} />
      <div style={{ position: 'absolute', left: 130, top: 520, border: `7px solid ${GREEN}`, borderRadius: 24, padding: '8px 34px', background: C.card, ...fadeUp(f, at(scene, 1, 0.6)) }}>
        <Tex tex="f(f(y))=y" size={70} />
      </div>
      <div style={{ position: 'absolute', left: 1020, top: 400, width: 800, background: C.card, borderRadius: 28, padding: '28px 40px', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 800, lineHeight: 1.5, borderLeft: `12px solid ${PUR}`, ...fadeUp(f, at(scene, 2, 0.1)) }}>
        <div style={{ ...fadeUp(f, at(scene, 2, 0.15)) }}><span style={{ color: PUR }}>1</span> find every good y</div>
        <div style={{ ...fadeUp(f, at(scene, 2, 0.55)) }}><span style={{ color: PUR }}>2</span> count the x for each y</div>
      </div>
    </>
  );
};

const SolTrack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const dr = ease(f, at(scene, 3, 0.05), 70);
  const draw = -0.3 + 4.6 * dr;
  const d = (i: number, t: number) => ease(f, at(scene, i, t), 8);
  return (
    <>
      <Stage>
        <Panel m={m} id="t-clip" box o={ease(f, 0, 12)} clip={<path d={track(m, -0.3, draw, 200)} fill="none" stroke={TEAL} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}>
          <Dot p={m(0, 0)} color={PUR} o={d(1, 0.1)} />
          <Dot p={m(1, 4)} color={PUR} o={d(1, 0.6)} />
          <Dot p={m(3, 0)} color={PUR} o={d(2, 0.1)} />
          <Dot p={m(4, 4)} color={PUR} o={d(2, 0.6)} />
          <Lbl p={[m(1, 4)[0], m(1, 4)[1] - 44]} text="(1, 4)" color={PUR} o={d(1, 0.6)} size={44} />
          <Lbl p={[m(4, 4)[0] - 24, m(4, 4)[1] + 44]} text="(4, 4)" color={PUR} o={d(2, 0.6)} size={44} anchor="end" />
           <Lbl p={[m(3, 1.1)[0], m(3, 1.1)[1]]} text="(3, 0)" color={PUR} o={d(2, 0.1)} size={44} />
          <Lbl p={[m(0, 0)[0] + 24, m(0, 0)[1] - 40]} text="(0, 0)" color={PUR} o={d(1, 0.1)} size={44} anchor="start" />
        </Panel>
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.12)} tex="f(0)=0" />
      <Eq y={240} start={at(scene, 1, 0.55)} tex="f(1)=1\cdot(-2)^2=4" />
      <Eq y={330} start={at(scene, 2, 0.1)} tex="f(3)=3\cdot0^2=0" />
      <Eq y={420} start={at(scene, 2, 0.55)} tex="f(4)=4\cdot1^2=4" />
      <Pill x={PANEL} y={560} color={GREEN} style={{ ...fadeUp(f, at(scene, 3, 0.4)), fontSize: 50 }}>up, down, up</Pill>
    </>
  );
};

const SolOutside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m2 = mk(330, 690, 95, 95);
  const [px0, py0] = m2(-1.5, 5.2);
  const [px1, py1] = m2(5.5, -1.45);
  const zl = ease(f, at(scene, 3, 0.15), 14);
  const zr = ease(f, at(scene, 4, 0.15), 14);
  const grey = Math.max(zl, zr) * 0.0;
  void grey;
  const diag = ease(f, at(scene, 0, 0.5), 14);
  return (
    <>
      <Stage>
        <clipPath id="o-clip"><rect x={px0} y={py0} width={px1 - px0} height={py1 - py0} /></clipPath>
        <rect x={px0} y={py0} width={px1 - px0} height={py1 - py0} rx={22} fill="#fff" stroke={C.line} strokeWidth={3} />
        <g clipPath="url(#o-clip)">
          <rect x={px0} y={py0} width={m2(0, 0)[0] - px0} height={py1 - py0} fill={RED} opacity={0.14 * zl} />
          <rect x={m2(4, 0)[0]} y={py0} width={px1 - m2(4, 0)[0]} height={py1 - py0} fill={RED} opacity={0.14 * zr} />
          <line x1={px0} y1={m2(0, 0)[1]} x2={px1} y2={m2(0, 0)[1]} stroke={GHOST} strokeWidth={3} />
          <line x1={m2(0, 0)[0]} y1={py0} x2={m2(0, 0)[0]} y2={py1} stroke={GHOST} strokeWidth={3} />
          <line x1={m2(-1.5, -1.5)[0]} y1={m2(-1.5, -1.5)[1]} x2={m2(5.2, 5.2)[0]} y2={m2(5.2, 5.2)[1]} stroke={GREEN} strokeWidth={6} strokeDasharray="16 12" opacity={diag} />
          <path d={track(m2, -1.5, 5.5, 240)} fill="none" stroke={TEAL} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Lbl p={[m2(0, 0)[0], m2(0, -0.35)[1]]} text="0" size={42} color={C.muted} />
        <Lbl p={[m2(4, 0)[0], m2(0, -0.35)[1]]} text="4" size={42} color={C.muted} />
        <Lbl p={[m2(0.35, 0)[0], m2(0, 5.0)[1]]} text="" size={10} />
        <Lbl p={[m2(2, 0)[0], m2(0, 4.7)[1]]} text="height = y" size={42} color={GREEN} o={diag} />
        <Lbl p={[(px0 + m2(0, 0)[0]) / 2, m2(0, 3.2)[1]]} text="< 0" size={46} color={RED} o={zl} />
        <Lbl p={[(px1 + m2(4, 0)[0]) / 2 - 4, m2(0, -0.8)[1]]} text="> 4" size={46} color={RED} o={zr} />
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.3)} tex="f(y)-y" />
      <Eq y={240} start={at(scene, 1, 0.3)} tex="=y\left[(y-3)^2-1\right]" />
      <Eq y={330} start={at(scene, 2, 0.3)} tex="=y(y-2)(y-4)" color={PUR} />
      <Pill x={PANEL} y={450} color={RED} style={{ ...fadeUp(f, at(scene, 3, 0.15)), fontSize: 44 }}>y &lt; 0: f(y) &lt; y</Pill>
      <Eq y={535} start={at(scene, 3, 0.5)} size={50} tex="y\to\text{lower}\to\text{lower}" />
      <Pill x={PANEL} y={640} color={RED} style={{ ...fadeUp(f, at(scene, 4, 0.15)), fontSize: 44 }}>y &gt; 4: f(y) &gt; y</Pill>
      <Eq y={725} start={at(scene, 4, 0.5)} size={50} tex="y\to\text{higher}\to\text{higher}" />
    </>
  );
};

const SolLaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  // phases: [0,1] drawn on line 3, the rest on line 4
  const p1 = ease(f, at(scene, 2, 0.05), 100);
  const p2 = ease(f, at(scene, 3, 0.05), 110);
  const lapEnd = (a: number, b: number, p: number) => a + (b - a) * p;
  const seg = (a: number, b: number, p: number, col: string, id: string) =>
    p > 0 ? <path key={id} d={pathOf(m, (y) => [y, G(y)], a, lapEnd(a, b, p), Math.max(8, Math.round(300 * (b - a))))} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : null;
  // one coloured piece per lap
  const laps = range(9).map((i) => {
    const a = TURNS[i], b = TURNS[i + 1];
    let p: number;
    if (i < 3) p = clampP((p1 * 1 - (TURNS[i] - 0) / 1) / ((b - a) / 1));
    else if (i < 6) p = clampP((p2 * 3 - (a - 0)) / (b - a)) * 1;
    else p = 0;
    return { a, b, p, i };
  });
  function clampP(v: number) { return Math.max(0, Math.min(1, v)); }
  // line 4 draws 1..4 left to right: progress over [1,4] = p2 * 3
  const reach = 1 + 3 * p2;
  const lapP = (i: number) => (i < 3 ? clampP((p1 - TURNS[i]) / (TURNS[i + 1] - TURNS[i]) * 1) : clampP((reach - TURNS[i]) / (TURNS[i + 1] - TURNS[i])));
  void laps;
  const diag = ease(f, at(scene, 4, 0.02), 16);
  const dotAt = (i: number) => ease(f, at(scene, 4, 0.12 + i * 0.085), 8);
  const sl = interpolate(f, [at(scene, 1, 0.1), at(scene, 1, 0.85)], [0, 1], clamp);
  const mi = mk(1240, 560, 100, 62);
  return (
    <>
      <Stage>
        <Panel m={m} id="l-clip" box clip={
          <>
            {range(9).map((i) => {
              const p = lapP(i);
              return p > 0 ? <path key={i} d={pathOf(m, (y) => [y, G(y)], TURNS[i], TURNS[i] + (TURNS[i + 1] - TURNS[i]) * p, Math.max(10, Math.round(320 * (TURNS[i + 1] - TURNS[i]))))} fill="none" stroke={LAPCOL[i % 3]} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : null;
            })}
            <line x1={m(-0.5, -0.5)[0]} y1={m(-0.5, -0.5)[1]} x2={m(4.5, 4.5)[0]} y2={m(4.5, 4.5)[1]} stroke={GREEN} strokeWidth={6} strokeDasharray="16 12" opacity={diag} />
          </>
        }>
          {YS.map((y, i) => <Dot key={i} p={m(y, y)} color={RED} r={13} o={dotAt(i)} />)}
          <Lbl p={[m(0, 0)[0] - 34, m(0, 0)[1] - 34]} text="0" size={46} color={RED} o={ease(f, at(scene, 6, 0.5), 10)} />
          <Lbl p={[m(4, 4)[0] + 40, m(4, 4)[1] - 30]} text="4" size={46} color={RED} o={ease(f, at(scene, 6, 0.5), 10)} />
          <Lbl p={[m(4.15, 4.15)[0], m(4.15, 4.15)[1] - 6]} text="" size={10} />
        </Panel>
        {/* small track inset: a dot slides f(y) from 0 up to 4 as y goes 0 -> 1 */}
        <g opacity={ease(f, at(scene, 1, 0), 10) * (1 - ease(f, at(scene, 2, 0.05), 10))}>
          <rect x={mi(-0.4, 0)[0]} y={mi(0, 4.7)[1]} width={mi(4.4, 0)[0] - mi(-0.4, 0)[0]} height={mi(0, -0.7)[1] - mi(0, 4.7)[1]} rx={18} fill="#fff" stroke={C.line} strokeWidth={3} />
          <path d={track(mi, 0, 4, 120)} fill="none" stroke={GHOST} strokeWidth={7} strokeLinecap="round" />
          <path d={track(mi, 0, sl, 60)} fill="none" stroke={TEAL} strokeWidth={9} strokeLinecap="round" />
          <Dot p={mi(sl, F(sl))} color={AMB} r={15} />
          <Lbl p={[mi(2, 0)[0], mi(0, -0.35)[1] + 0]} text="" size={10} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 125, opacity: ease(f, at(scene, 1, 0), 10) * (1 - ease(f, at(scene, 2, 0.05), 10)) }}>
        <Tex tex="f(y):\ 0\to4\ \ (y:\ 0\to1)" size={46} />
      </div>
      {/* lap badges */}
      <div style={{ position: 'absolute', left: PANEL, top: 125, display: 'flex', gap: 10 }}>
        {range(9).map((i) => {
          const s = i < 3 ? at(scene, 2, 0.15 + i * 0.22) : i < 6 ? at(scene, 3, 0.3 + (i - 3) * 0.1) : at(scene, 3, 0.55 + (i - 6) * 0.1);
          return (
            <div key={i} style={{ ...fadeUp(f, s, 8), width: 66, height: 66, borderRadius: '50%', background: LAPCOL[i % 3], color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8) * ease(f, at(scene, 2, 0.1), 1) }}>{i + 1}</div>
          );
        })}
      </div>
      <Text x={PANEL} y={560} w={760} size={46} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 2, 0.8)), opacity: ease(f, at(scene, 2, 0.8), 10) * (1 - ease(f, at(scene, 3, 0.1), 8)) }}>0 → 4 → 0 → 4: three laps</Text>
      <Eq y={560} start={at(scene, 3, 0.75)} size={64} tex="3\times3=9\ \text{laps}" color={PUR} />
      <Eq y={660} start={at(scene, 5, 0.45)} size={52} tex={'\\text{degree }9:\\ \\le 9\\text{ roots}'} />
      <Eq y={760} start={at(scene, 6, 0.1)} size={56} tex={'\\text{exactly }9\\text{ good }y'} color={GREEN} />
    </>
  );
};

const SolBack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s1 = at(scene, 1, 0), s2 = at(scene, 2, 0), s3 = at(scene, 3, 0), s4 = at(scene, 4, 0);
  let h = 2;
  if (f < s2) h = interpolate(f, [s1 + 6, s2 - 4], [0.15, 3.85], clamp);
  else if (f < s3) h = interpolate(f, [s2, s2 + 25], [3.85, 2], clamp);
  else if (f < s4) h = interpolate(f, [s3, s3 + 22], [2, 4], clamp);
  else h = interpolate(f, [s4, s4 + 25], [4, 0], clamp);
  const lineO = ease(f, at(scene, 0, 0.6), 12) * (1 - ease(f, at(scene, 5, 0.1), 12));
  const hc = Math.min(3.9999, Math.max(0.0001, h));
  const rs = roots3(hc);
  const rr = f < s2 + 25 ? 0 : f < s3 + 22 ? 0 : 1; void rr;
  const touchTop = ease(f, s3 + 24, 8) * (1 - ease(f, s4, 6));
  const touchBot = ease(f, s4 + 26, 8) * (1 - ease(f, at(scene, 5, 0.1), 12));
  const strip = (v: number) => ease(f, v, 10);
  const badge = f < s3 ? 0 : f < s3 + 22 ? 0 : 1;
  void badge;
  const dotsO = ease(f, s1 + 6, 8);
  return (
    <>
      <Stage>
        <Panel m={m} id="b-clip" box clip={<path d={track(m, -0.3, 4.3, 200)} fill="none" stroke={TEAL} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}>
          <HLine m={m} y={h} o={lineO} />
          {rs.map((x, i) => <Dot key={i} p={m(x, h)} color={GREEN} o={dotsO * lineO} />)}
          <Ring p={m(1, 4)} o={touchTop} />
          <Lbl p={m(1.85, 4.25)} text="touch" color={RED} o={touchTop} size={44} />
          <Ring p={m(3, 0)} o={touchBot} />
          <Lbl p={[m(3, 0.95)[0], m(3, 0.95)[1]]} text="touch" color={RED} o={touchBot} size={44} />
          <Badge p={m(4.33, h)} text="3" color={GREEN} o={ease(f, s2 + 20, 8) * (1 - ease(f, s3 + 2, 6))} />
          <Badge p={m(4.33, 4)} text="2" color={PUR} o={ease(f, s3 + 24, 8) * (1 - ease(f, s4, 6))} />
          <Badge p={m(4.33, 0)} text="2" color={PUR} o={touchBot} />
        </Panel>
        {/* the nine good y */}
        {range(9).map((i) => {
          const end = i === 0 || i === 8;
          return <Badge key={i} p={[PANEL + 36 + i * 76, 170]} r={30} text={i === 0 ? '0' : i === 8 ? '4' : ''} color={end ? PUR : GREEN} o={ease(f, at(scene, 0, 0.4 + i * 0.04), 8)} />;
        })}
      </Stage>
      <Eq y={235} x={1100} size={44} start={at(scene, 2, 0.45)} tex={'y=2:\\ x=2-\\sqrt3,\\ 2,\\ 2+\\sqrt3'} />
      <Eq y={325} x={PANEL} size={46} start={at(scene, 3, 0.6)} tex={'y=4:\\ x=1,\\ 4\\ \\ (\\textcolor{#ef4343}{2})'} />
      <Eq y={415} x={PANEL} size={46} start={at(scene, 4, 0.55)} tex={'y=0:\\ x=0,\\ 3\\ \\ (\\textcolor{#ef4343}{2})'} />
      <Eq y={540} start={at(scene, 5, 0.55)} size={64} tex={'\\textcolor{#0cc281}{7}\\times3=21'} />
      <Eq y={650} start={at(scene, 6, 0.1)} size={64} tex={'21+2+2=\\textcolor{#21c45d}{25}'} />
      <Text x={PANEL} y={125} w={760} size={1} style={{ opacity: 0 }}>{' '}</Text>
      {void strip}
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 200, fontSize: 64, fontWeight: 900, ...fadeUp(f, 4) }}>
        <Tex tex={`${FFF}=f(x)`} size={72} />
      </div>
      <ChoiceRow x={200} y={560} start={() => 0} hi={3} hiStart={at(scene, 0, 0.82)} />
      <Answer x={1640} y={300} value="D" chime={CHIME} start={at(scene, 0, 1)} />
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const P1: Pt = [0.381966, 2.618034];
  const P2: Pt = [2.618034, 0.381966];
  const dgn = ease(f, at(scene, 3, 0.05), 14);
  const flip = ease(f, at(scene, 3, 0.2), 70);
  const pairs: [number, number][] = [[0.381966, 2.618034], [0.585786, 3.414214], [1.381966, 3.618034]];
  const diagPts: number[] = [0, 2, 4];
  const rowsOut = 1 - ease(f, at(scene, 7, 0.0), 10);
  const mirrorP = -0.3 + 4.6 * flip;
  const crossO = (s: number) => ease(f, s, 8);
  return (
    <>
      <Stage>
        <Panel m={m} id="s2-clip" ticks box={false} clip={
          <>
            <line x1={m(-0.5, -0.5)[0]} y1={m(-0.5, -0.5)[1]} x2={m(4.5, 4.5)[0]} y2={m(4.5, 4.5)[1]} stroke={SLATE} strokeWidth={6} strokeDasharray="16 12" opacity={dgn} />
            <path d={track(m, -0.3, 4.3, 200)} fill="none" stroke={TEAL} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <path d={mirror(m, -0.3, mirrorP, 200)} fill="none" stroke={PUR} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={flip > 0 ? 1 : 0} />
          </>
        }>
          <Lbl p={[m(4.5, 0)[0] - 30, m(0, 0)[1] - 26]} text="y" size={46} color={C.muted} />
          <Lbl p={[m(0, 4.5)[0] + 30, m(0, 4.5)[1] + 30]} text="z" size={46} color={C.muted} />
          {/* line 3: the point (y, z) and its swap, both on the track */}
          <Dot p={m(...P1)} color={TEAL} o={ease(f, at(scene, 2, 0.2), 8)} />
          <Dot p={m(...P2)} color={TEAL} o={ease(f, at(scene, 2, 0.6), 8)} />
          <Lbl p={[m(...P1)[0] - 12, m(...P1)[1] - 42]} text="(y, z)" color={TEAL} size={44} o={ease(f, at(scene, 2, 0.2), 8)} anchor="start" />
          <Lbl p={[m(...P2)[0] - 8, m(...P2)[1] + 46]} text="(z, y)" color={TEAL} size={44} o={ease(f, at(scene, 2, 0.6), 8)} />
          {/* crossings */}
          {diagPts.map((v, i) => <Dot key={`d${i}`} p={m(v, v)} color={RED} r={14} o={crossO(at(scene, 4, 0.35 + i * 0.12))} />)}
          {pairs.map((p, i) => (
            <g key={`p${i}`}>
              <line x1={m(p[0], p[1])[0]} y1={m(p[0], p[1])[1]} x2={m(p[1], p[0])[0]} y2={m(p[1], p[0])[1]} stroke={AMB} strokeWidth={4} strokeDasharray="4 10" strokeLinecap="round" opacity={crossO(at(scene, 5, 0.2 + i * 0.22))} />
              <Dot p={m(p[0], p[1])} color={AMB} r={14} o={crossO(at(scene, 5, 0.12 + i * 0.22))} />
              <Dot p={m(p[1], p[0])} color={AMB} r={14} o={crossO(at(scene, 5, 0.18 + i * 0.22))} />
            </g>
          ))}
        </Panel>
        <g opacity={ease(f, at(scene, 3, 0.25), 10)}>
          <line x1={PANEL} y1={800} x2={PANEL + 60} y2={800} stroke={TEAL} strokeWidth={10} strokeLinecap="round" />
          <line x1={PANEL + 330} y1={800} x2={PANEL + 390} y2={800} stroke={PUR} strokeWidth={10} strokeLinecap="round" />
        </g>
      </Stage>
      <div style={{ opacity: ease(f, at(scene, 3, 0.25), 10), position: 'absolute', left: PANEL + 76, top: 770, fontSize: 40, fontWeight: 800, color: TEAL }}>track</div>
      <div style={{ opacity: ease(f, at(scene, 3, 0.25), 10), position: 'absolute', left: PANEL + 406, top: 770, fontSize: 40, fontWeight: 800, color: PUR }}>its mirror</div>
      <div style={{ opacity: rowsOut }}>
        <Eq y={140} start={at(scene, 1, 0.2)} tex="z=f(y)" />
        <Eq y={230} start={at(scene, 1, 0.6)} tex="f(z)=y" />
        <Eq y={330} start={at(scene, 4, 0.1)} size={50} tex="y(y-2)(y-4)=0" color={PUR} />
        <Eq y={410} start={at(scene, 4, 0.6)} size={52} tex={'y=0,\\ 2,\\ 4'} />
        <Eq y={500} start={at(scene, 5, 0.6)} size={60} tex="3+6=9" color={PUR} />
        <Eq y={590} start={at(scene, 6, 0.2)} size={60} tex="9\times3=27" />
        <Eq y={680} start={at(scene, 6, 0.55)} size={60} tex={'27-1-1=\\textcolor{#21c45d}{25}'} />
        <Pill x={1500} y={600} color={RED} style={{ ...fadeUp(f, at(scene, 6, 0.6)), fontSize: 36, padding: '6px 22px' }}>0 and 4: −1 each</Pill>
      </div>
      <div style={{ position: 'absolute', left: PANEL, top: 360, width: 700, background: C.card, borderRadius: 28, padding: '26px 40px', boxShadow: '0 10px 30px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 800, borderLeft: `12px solid ${PUR}`, ...fadeUp(f, at(scene, 7, 0.25)) }}>
        <span style={{ color: PUR }}>Tip: </span>sketch <Tex tex="f" size={56} />, not <Tex tex="f(f(y))" size={56} />
      </div>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; start: number; children?: React.ReactNode }> = ({ x, y, letter, value, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, height: 320, background: C.card, borderRadius: 28, border: `5px solid ${RED}`, boxShadow: '0 10px 30px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 30, top: 16, fontSize: 52, fontWeight: 900, color: RED }}>
        {letter} <span style={{ color: C.ink }}>{value}</span> <span style={{ color: RED }}>✗</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cX = [100, 1000];
  const cY = [150, 500];
  const mE = mk(1000 + 520, 500 + 235, 62, 32);
  const xo = ease(f, at(scene, 2, 0.4), 10);
  const tw = ease(f, at(scene, 5, 0.3), 10);
  const once = ease(f, at(scene, 5, 0.65), 10);
  const sm: React.CSSProperties = { position: 'absolute', left: 30, fontSize: 46, fontWeight: 800, color: C.muted, lineHeight: 1.25 };
  return (
    <>
      <TrapCard x={cX[0]} y={cY[0]} letter="A" value="9" start={at(scene, 0, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 118, display: 'flex', alignItems: 'center', gap: 8, ...fadeUp(f, at(scene, 0, 0.3)) }}>
          {range(9).map((i) => <div key={i} style={{ width: 34, height: 34, borderRadius: '50%', background: GREEN }} />)}
          <div style={{ marginLeft: 12 }}><Tex tex={'\\text{y}\\ \\to\\ x\\ ?'} size={52} /></div>
        </div>
        <div style={{ ...sm, top: 215, ...fadeUp(f, at(scene, 0, 0.6)) }}>counts y, not x</div>
      </TrapCard>
      <TrapCard x={cX[1]} y={cY[0]} letter="B" value="21" start={at(scene, 1, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 88, ...fadeUp(f, at(scene, 1, 0.3)) }}><Tex tex="7\times3=21" size={60} /></div>
        <div style={{ ...sm, top: 168, ...fadeUp(f, at(scene, 1, 0.6)) }}>dropped heights <span style={{ color: RED, textDecoration: 'line-through' }}>0 and 4</span></div>
        <div style={{ position: 'absolute', left: 30, top: 240, ...fadeUp(f, at(scene, 2, 0.35)) }}><Tex tex={'f(0)=0\\ \\textcolor{#21c45d}{\\checkmark}\\quad f(4)=4\\ \\textcolor{#21c45d}{\\checkmark}'} size={48} /></div>
        <div style={{ position: 'absolute', left: 560, top: 96, opacity: xo * 0 }} />
      </TrapCard>
      <TrapCard x={cX[0]} y={cY[1]} letter="C" value="23" start={at(scene, 3, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 105, ...fadeUp(f, at(scene, 3, 0.3)) }}><Tex tex="21+1+1=23" size={60} /></div>
        <div style={{ position: 'absolute', left: 30, top: 205, ...fadeUp(f, at(scene, 3, 0.65)) }}><Tex tex={'\\text{right: }21+2+2'} size={54} color={C.muted} /></div>
      </TrapCard>
      <TrapCard x={cX[1]} y={cY[1]} letter="E" value="27" start={at(scene, 4, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 100, ...fadeUp(f, at(scene, 4, 0.3)) }}><Tex tex="9\times3=27" size={56} /></div>
        <div style={{ ...sm, top: 165, width: 460, fontSize: 48, ...fadeUp(f, at(scene, 4, 0.6)) }}>x = 1 and x = 3</div>
        <div style={{ ...sm, top: 225, width: 460, fontSize: 44, opacity: ease(f, at(scene, 4, 0.8), 10) * (1 - once) }}>counted twice</div>
        <div style={{ ...sm, top: 225, width: 460, fontSize: 44, color: GREEN, opacity: once }}>once each</div>
      </TrapCard>
      <Stage>
        <g opacity={ease(f, at(scene, 5, 0.05), 12)}>
          <path d={track(mE, -0.2, 4.2, 100)} fill="none" stroke={TEAL} strokeWidth={5} strokeLinecap="round" />
          <Dot p={mE(1, 4)} color={RED} r={9} />
          <Dot p={mE(3, 0)} color={RED} r={9} />
          <Ring p={mE(1, 4)} r={17} o={tw} />
          <Ring p={mE(3, 0)} r={17} o={tw} />
          <Lbl p={[mE(1, 4)[0] + 8, mE(1, 4)[1] - 32]} text="twice?" size={38} color={RED} o={tw * (1 - once)} />
          <Lbl p={[mE(3, 0)[0], mE(3, 0)[1] - 36]} text="twice?" size={38} color={RED} o={tw * (1 - once)} />
          <Lbl p={[mE(1, 4)[0] + 8, mE(1, 4)[1] - 32]} text="once" size={38} color={GREEN} o={once} />
          <Lbl p={[mE(3, 0)[0], mE(3, 0)[1] - 36]} text="once" size={38} color={GREEN} o={once} />
        </g>
      </Stage>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '40px 52px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 600, lineHeight: 1.6, ...fadeUp(f, 0) }}>
        <div>Same <Tex tex={FX} size={58} /></div>
        <div style={{ ...fadeUp(f, at(scene, 0, 0.3)) }}>
          How many real x satisfy <Mark on={at(scene, 0, 0.55)}><Tex tex="f(f(x))=f(x)" size={60} /></Mark>?
        </div>
      </div>
      <Stage>
        <Panel m={M3} id="vq-clip" ticks={false} o={0.6} clip={<path d={track(M3, -0.3, 4.3)} fill="none" stroke={TEAL} strokeWidth={8} strokeLinecap="round" />} />
      </Stage>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const hs: [number, number, string][] = [[0, 0, RED], [2, 1, GREEN], [4, 2, PUR]];
  const lines = ease(f, at(scene, 1, 0.05), 12);
  const rows: [number, number[]][] = [[0, [0, 3]], [2, roots3(2)], [4, [1, 4]]];
  void hs;
  return (
    <>
      <Stage>
        <Panel m={m} id="va-clip" box clip={<path d={track(m, -0.3, 4.3, 200)} fill="none" stroke={TEAL} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}>
          {rows.map(([h, xs], k) => (
            <g key={k}>
              <HLine m={m} y={h} o={ease(f, at(scene, 0, 0.7 + k * 0.1), 10) * 0.9} color={[RED, GREEN, PUR][k]} />
              {xs.map((x, i) => <Dot key={i} p={m(x, h)} color={[RED, GREEN, PUR][k]} o={ease(f, at(scene, 1, 0.05 + k * 0.3), 10)} />)}
              <Badge p={m(4.33, h)} text={String(xs.length)} color={[RED, GREEN, PUR][k]} o={ease(f, at(scene, 1, 0.25 + k * 0.3), 8)} />
            </g>
          ))}
        </Panel>
      </Stage>
      <Eq x={960} y={140} start={at(scene, 0, 0.1)} size={52} tex="y=f(x)" />
      <Eq x={960} y={225} start={at(scene, 0, 0.35)} size={52} tex="f(y)=y" />
      <Eq x={960} y={315} start={at(scene, 0, 0.6)} size={50} tex={'y(y-2)(y-4)=0'} color={PUR} />
      <Eq x={960} y={395} start={at(scene, 0, 0.85)} size={50} tex={'y=0,\\ 2,\\ 4'} />
      <Eq x={960} y={500} start={at(scene, 1, 0.2)} size={44} tex={'y=0:\\ x=0,\\ 3\\ \\ (\\textcolor{#ef4343}{2})'} />
      <Eq x={960} y={580} start={at(scene, 1, 0.45)} size={44} tex={'y=2:\\ x=2-\\sqrt3,\\ 2,\\ 2+\\sqrt3\\ \\ (\\textcolor{#0cc281}{3})'} />
      <Eq x={960} y={660} start={at(scene, 1, 0.75)} size={44} tex={'y=4:\\ x=1,\\ 4\\ \\ (\\textcolor{#7b61ff}{2})'} />
      <Eq x={960} y={730} start={at(scene, 2, 0.35)} size={72} tex={'3+2+2=\\textcolor{#21c45d}{7}'} />
      {void lines}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(1250, 650, 120, 120);
  const out = fadeTo(f, at(scene, 3));
  const rs = roots3(2);
  const pill = (y: number, n: string, color: string, t: React.ReactNode, s: number) => (
    <div style={{ position: 'absolute', left: 100, top: y, width: 880, display: 'flex', gap: 24, alignItems: 'center', background: C.card, borderRadius: 28, padding: '22px 30px', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 800, lineHeight: 1.25, ...fadeUp(f, s) }}>
      <div style={{ flex: 'none', width: 70, height: 70, borderRadius: '50%', background: color, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
      <div>{t}</div>
    </div>
  );
  return (
    <>
      <div style={{ opacity: out }}>
        {pill(150, '1', GREEN, <>name the inner part, find its values, count back</>, at(scene, 0, 0.1))}
        {pill(330, '2', PUR, <>count the crossings by counting laps</>, at(scene, 1, 0.1))}
        {pill(510, '3', RED, <>turning heights only touch: fewer meets</>, at(scene, 2, 0.15))}
        <Stage>
          <Panel m={m} id="r-clip" ticks={false} o={ease(f, 8, 12)} clip={
            <>
              <path d={track(m, -0.3, 4.3, 200)} fill="none" stroke={TEAL} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
              <HLine m={m} y={4} o={ease(f, at(scene, 2, 0.4), 12)} color={RED} w={4} />
              <HLine m={m} y={2} o={ease(f, at(scene, 2, 0.7), 12)} color={GREEN} w={4} />
            </>
          }>
            <Ring p={m(1, 4)} r={30} o={ease(f, at(scene, 2, 0.45), 10)} />
            <Dot p={m(1, 4)} color={RED} o={ease(f, at(scene, 2, 0.45), 10)} />
            <Dot p={m(4, 4)} color={RED} o={ease(f, at(scene, 2, 0.45), 10)} />
            {rs.map((x, i) => <Dot key={i} p={m(x, 2)} color={GREEN} o={ease(f, at(scene, 2, 0.75), 10)} />)}
          </Panel>
        </Stage>
      </div>
      <SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-name': SolName,
  'sol1-track': SolTrack,
  'sol1-outside': SolOutside,
  'sol1-laps': SolLaps,
  'sol1-back': SolBack,
  'sol1-answer': SolAnswer,
  sol2: SolTwo,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-22-cubic-echo-count-thumb`): the track, its mirror across the diagonal, nine crossings. No answer.
export const Thumb: React.FC = () => {
  const m = mk(70, 575, 135, 135);
  const diagO: Pt[] = YS.map((y) => [y, y]);
  void diagO;
  const pts: Pt[] = [];
  YS.forEach((y) => {
    const z = F(y);
    // crossings of track and mirror: (y, f(y)) with f(f(y)) = y
    pts.push([y, z]);
  });
  return (
    <ThumbFrame
      chip="AMC 10 Practice"
      lines={[<span>Think</span>, <span>It&apos;s <span style={{ color: RED }}>27</span>?</span>]}
    >
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <clipPath id="th-clip"><rect x={20} y={10} width={640} height={610} /></clipPath>
        <line x1={20} y1={m(0, 0)[1]} x2={660} y2={m(0, 0)[1]} stroke={GHOST} strokeWidth={4} />
        <line x1={m(0, 0)[0]} y1={10} x2={m(0, 0)[0]} y2={620} stroke={GHOST} strokeWidth={4} />
        <g clipPath="url(#th-clip)">
          <line x1={m(-0.3, -0.3)[0]} y1={m(-0.3, -0.3)[1]} x2={m(4.4, 4.4)[0]} y2={m(4.4, 4.4)[1]} stroke={SLATE} strokeWidth={6} strokeDasharray="16 12" />
          <path d={mirror(m, -0.2, 4.3, 200)} fill="none" stroke={PUR} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          <path d={track(m, -0.2, 4.3, 200)} fill="none" stroke={TEAL} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {pts.map((p, i) => <Dot key={i} p={m(...p)} color={AMB} r={17} />)}
        <Lbl p={m(2.55, 3.45)} text="x(x−3)²" size={40} color={TEAL} />
      </svg>
    </ThumbFrame>
  );
};
