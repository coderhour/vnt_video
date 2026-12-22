import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-two-power-ends-36';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OK = C.green; // matches / correct
const RED = C.red; // failed candidates, traps
const END = C.primary; // endings highlight
const CYC = C.violet; // cycle

// ---------- small helpers ----------

/** fade + rise in at `s`, optionally fade out from `out`. */
const show = (f: number, s: number, out?: number): React.CSSProperties => {
  const p = ease(f, s, 12);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return { opacity: p * o, transform: `translateY(${(1 - p) * 20}px)` };
};

const T: React.FC<{ x: number; y: number; tex: string; s: number; out?: number; size?: number; color?: string; center?: boolean; w?: number }> = ({
  x, y, tex, s, out, size = 64, color = C.ink, center = true, w = 1500,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', lineHeight: 1.25, ...show(f, s, out) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; s: number; out?: number; size?: number; color?: string; center?: boolean; w?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, s, out, size = 52, color = C.ink, center = false, w = 900, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...show(f, s, out) }}>
      {children}
    </div>
  );
};

const Tick: React.FC<{ size?: number; color?: string }> = ({ size = 48, color = OK }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle', flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle', flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const At: React.FC<{ x: number; y: number; s: number; out?: number; children: React.ReactNode }> = ({ x, y, s, out, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, ...show(f, s, out) }}>{children}</div>;
};

const Cell: React.FC<{ x: number; y: number; w: number; h: number; v: React.ReactNode; s: number; size: number; bg?: string; color?: string; border?: string; out?: number }> = ({
  x, y, w, h, v, s, size, bg = C.card, color = C.ink, border = C.line, out,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 8);
  const o = out === undefined ? 1 : 1 - ease(f, out, 8);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, color, border: `3px solid ${border}`, borderRadius: 16, fontSize: size, fontWeight: 900, opacity: p * o, transform: `scale(${0.7 + 0.3 * p})`, boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
      {v}
    </div>
  );
};

type Tbl = { x0: number; cw: number; y0: number; pitch: number; h: number; size: number };
const TC: React.FC<{ t: Tbl; r: number; i: number; v: React.ReactNode; s: number; bg?: string; color?: string; border?: string; out?: number }> = ({ t, r, i, ...p }) => (
  <Cell x={t.x0 + t.cw * i + 3} y={t.y0 + t.pitch * r} w={t.cw - 6} h={t.h} size={t.size} {...p} />
);
const Hdr: React.FC<{ t: Tbl; n: number; s: number; first?: number; out?: number }> = ({ t, n, s, first = 1, out }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => (
        <div key={i} style={{ position: 'absolute', left: t.x0 + t.cw * i, top: t.y0 - 70, width: t.cw, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.2, ...show(f, s + i, out) }}>
          {first + i * (n > 0 ? 1 : 0)}
        </div>
      ))}
    </>
  );
};
/** Header with explicit values. */
const HdrV: React.FC<{ t: Tbl; vals: number[]; s: number }> = ({ t, vals, s }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: t.x0 + t.cw * i, top: t.y0 - 70, width: t.cw, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.2, ...show(f, s + i) }}>
          {v}
        </div>
      ))}
    </>
  );
};
const RowLab: React.FC<{ t: Tbl; r: number; x: number; w: number; s: number; tex?: string; text?: string; color?: string }> = ({ t, r, x, w, s, tex, text, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: t.y0 + t.pitch * r, width: w, height: t.h, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 48, fontWeight: 900, color, ...show(f, s) }}>
      {tex ? <Tex tex={tex} size={56} color={color} /> : text}
    </div>
  );
};
const ColBox: React.FC<{ t: Tbl; i: number; r0: number; r1: number; s: number; color: string; fill?: string; out?: number; pad?: number }> = ({ t, i, r0, r1, s, color, fill, out, pad = 7 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 8);
  const o = out === undefined ? 1 : 1 - ease(f, out, 8);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: t.x0 + t.cw * i, top: t.y0 + t.pitch * r0 - pad, width: t.cw, height: t.pitch * (r1 - r0) + t.h + pad * 2, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 20, background: fill, opacity: p * o }} />
  );
};
const Title: React.FC<{ x: number; y: number; s: number; color: string; children: React.ReactNode }> = ({ x, y, s, color, children }) => (
  <Lab x={x} y={y} s={s} color={color} size={48} weight={900}>{children}</Lab>
);
const QCard: React.FC<{ x: number; y: number; w: number; size: number; s: number; text?: React.ReactNode }> = ({ x, y, w, size, s, text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '30px 40px', background: C.card, borderRadius: 28, fontSize: size, fontWeight: 800, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...show(f, s) }}>
      {text ?? <QText size={size} />}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Bracket: React.FC<{ d: string; color: string; s: number }> = ({ d, color, s }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 14);
  return <path d={d} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />;
};

const TrapCard: React.FC<{ s: number; out?: number; title: string; children?: React.ReactNode }> = ({ s, out, title, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 100, width: 1600, height: 700, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 32, boxShadow: '0 10px 34px rgba(239,67,67,0.14)', opacity: o }}>
      <div style={{ position: 'absolute', left: 36, top: 24, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900 }}>{title}</div>
      {children}
    </div>
  );
};

/** Sticky chip pinned top-right. */
const Sticky: React.FC<{ s: number; top: number; color: string; out?: number; children: React.ReactNode }> = ({ s, top, color, out, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', right: 50, top, background: C.card, border: `4px solid ${color}`, borderRadius: 16, padding: '0 22px', fontSize: 48, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: p * o, transform: `scale(${0.85 + 0.15 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

/** A pill with big text + optional small caption line. */
const Chip: React.FC<{ x: number; y: number; w?: number; s: number; out?: number; color?: string; bg?: string; size?: number; sub?: string; children: React.ReactNode }> = ({ x, y, w = 240, s, out, color = C.ink, bg = C.card, size = 64, sub, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', background: bg, border: `5px solid ${color}`, borderRadius: 24, padding: '4px 0 6px', color: color === C.line ? C.ink : color, fontWeight: 900, fontSize: size, lineHeight: 1.15, opacity: p * o, transform: `scale(${0.8 + 0.2 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {children}
      {sub && <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{sub}</div>}
    </div>
  );
};

/** red ✗ / green ✓ badge on a point */
const Badge: React.FC<{ x: number; y: number; s: number; ok?: boolean; size?: number; out?: number }> = ({ x, y, s, ok, size = 56, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${p})`, opacity: o }}>{ok ? <Tick size={size} /> : <Cross size={size} />}</div>;
};

const Fade: React.FC<{ s?: number; out?: number; children: React.ReactNode }> = ({ s = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ opacity: o, position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>{children}</div>;
};

// ---------- hundreds strip ----------
type Mk = { v: number; s: number; ghost?: boolean; color?: string };
const Strip: React.FC<{ y: number; max: number; x0?: number; x1?: number; step: number; marks: Mk[]; s: number; out?: number; labelSize?: number; nowrapLabels?: boolean }> = ({ y, max, x0 = 160, x1 = 1760, step, marks, s, out, labelSize = 48 }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const X = (v: number) => x0 + ((x1 - x0) * v) / max;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: x0, top: y - 5, width: x1 - x0, height: 10, borderRadius: 5, background: C.line }} />
      {range(Math.floor(max / step) + 1).map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: X(k * step) - 3, top: y - 18, width: 6, height: 36, background: C.muted, borderRadius: 3 }} />
          <div style={{ position: 'absolute', left: X(k * step) - 80, top: y + 24, width: 160, textAlign: 'center', fontSize: labelSize, fontWeight: 800, color: C.muted }}>{k * step}</div>
        </div>
      ))}
      {marks.map((m, i) => {
        const p = ease(f, m.s, 10);
        if (p <= 0) return null;
        const col = m.color ?? OK;
        return (
          <div key={i} style={{ opacity: m.ghost ? 0.45 * p : p }}>
            <div style={{ position: 'absolute', left: X(m.v) - 20, top: y - 20 - (1 - p) * 90, width: 40, height: 40, borderRadius: '50%', background: col, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }} />
            <div style={{ position: 'absolute', left: X(m.v) - 80, top: y - 100 - (1 - p) * 90, width: 160, textAlign: 'center', fontSize: labelSize + 4, fontWeight: 900, color: col }}>{m.v}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- doubling table ----------
const LAST2 = [2, 4, 8, 16, 32, 64, 28, 56, 12, 24, 48, 96, 92, 84, 68, 36, 72, 44, 88, 76, 52, 4].map((v) => String(v).padStart(2, '0'));
const T1: Tbl = { x0: 190, cw: 140, y0: 190, pitch: 100, h: 76, size: 52 };
const T2: Tbl = { x0: 190, cw: 140, y0: 400, pitch: 100, h: 76, size: 52 };
const cellPos = (n: number) => {
  const t = n <= 11 ? T1 : T2;
  const i = n <= 11 ? n - 1 : n - 12;
  return { t, i, cx: t.x0 + t.cw * i + t.cw / 2, top: t.y0, bot: t.y0 + t.h };
};
type CellStyle = { bg?: string; color?: string; border?: string };
const DTable: React.FC<{ start: (n: number) => number; style?: (n: number) => CellStyle; hdrS: number; out?: number }> = ({ start, style, hdrS, out }) => (
  <>
    <Hdr t={T1} n={11} s={hdrS} first={1} out={out} />
    <Hdr t={T2} n={11} s={hdrS + 6} first={12} out={out} />
    <Fade s={hdrS} out={out}>
      <RowLab t={{ ...T1, y0: T1.y0 - 70 }} r={0} x={20} w={150} s={-100} text="n" color={C.muted} />
      <RowLab t={{ ...T2, y0: T2.y0 - 70 }} r={0} x={20} w={150} s={-100} text="n" color={C.muted} />
    </Fade>
    {LAST2.map((v, k) => {
      const n = k + 1;
      const p = cellPos(n);
      return <TC key={n} t={p.t} r={0} i={p.i} v={v} s={start(n)} out={out} {...(style?.(n) ?? {})} />;
    })}
  </>
);
const frame = (x: number, y: number, w: number, h: number, color: string, s: number, f: number, out?: number): React.ReactNode => {
  const p = ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 20, opacity: p }} />;
};
const ringCell = (n: number, color: string, s: number, f: number, out?: number) => {
  const p = cellPos(n);
  return frame(p.t.x0 + p.t.cw * p.i - 2, p.top - 8, p.t.cw + 4, p.t.h + 16, color, s, f, out);
};

// ---------- intro ----------
const BigPower: React.FC<{ size: number; y: number; boxS: number; expS: number; arrowS: number; labelS: number; out?: number }> = ({ size, y, boxS, expS, arrowS, labelS, out }) => {
  const f = useCurrentFrame();
  const bp = ease(f, boxS, 10);
  const ep = ease(f, expS, 10);
  const ap = ease(f, arrowS, 22);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  let arrow: React.ReactNode = null;
  {
    // fixed geometry for size 120 (measured from a still)
    const x1 = 1500, y1 = 388;
    const x2 = 460, y2 = 392;
    const top = Math.min(y1, y2) - 150;
    const d = `M ${x1} ${y1} C ${x1} ${top}, ${x2} ${top}, ${x2} ${y2 - 34}`;
    arrow = (
      <>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={d} stroke={OK} strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ap} />
          <path d={`M ${x2 - 26} ${y2 - 40} L ${x2} ${y2 - 4} L ${x2 + 26} ${y2 - 40} Z`} fill={OK} opacity={ease(f, arrowS + 18, 6)} />
        </svg>
        <Lab x={(x1 + x2) / 2} y={top - 6 + 60} s={labelS} center w={700} size={60} weight={900} color={OK}>its own power</Lab>
      </>
    );
  }
  return (
    <div style={{ opacity: o, position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
      <div style={{ position: 'absolute', left: 0, top: y, width: 1920, textAlign: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>
        <span>2</span>
        <span style={{ display: 'inline-block', fontSize: size * 0.58, verticalAlign: 'top', lineHeight: 1, padding: '0 10px', margin: '0 6px 0 2px', borderRadius: 999, border: `8px solid ${OK}`, borderColor: `rgba(33,196,93,${ep})`, color: ep > 0.5 ? OK : C.ink }}>36</span>
        <span> = 68,719,476,7</span>
        <span style={{ display: 'inline-block', padding: '0 10px', borderRadius: 18, border: '8px solid transparent', borderColor: `rgba(33,196,93,${bp})`, background: `rgba(33,196,93,${0.14 * bp})`, color: bp > 0.5 ? OK : C.ink }}>36</span>
      </div>
      {arrow}
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => (
  <BigPower size={120} y={400} boxS={at(scene, 0, 0.72)} expS={at(scene, 1, 0.05)} arrowS={at(scene, 1, 0.08)} labelS={at(scene, 1, 0.4)} />
);

// ---------- question ----------
const CHOICES = ['1', '5', '10', '20', '50'];
const QText: React.FC<{ size: number; plus?: boolean; max?: number }> = ({ size, plus, max = 1000 }) => (
  <>
    For how many whole numbers <Tex tex="n" size={size} /> with <Tex tex={`1 \\le n \\le ${max}`} size={size} /> is{' '}
    <Tex tex={plus ? '2^n \\textcolor{#7b61ff}{+} n' : '2^n - n'} size={size} /> divisible by <Tex tex="100" size={size} />?
  </>
);
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; start?: (i: number) => number; gap?: number }> = ({ x, y, w, size, start, gap = 26 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: C.card, borderRadius: 22, padding: '10px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={130} w={1620} size={64} s={at(scene, 0, 0.05)} text={<QText size={64} />} />
    <ChoiceRow x={160} y={520} w={1600} size={80} start={(i) => at(scene, 1, 0.1 + i * 0.17)} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const zoom = ease(f, l(2, 0.55), 18);
  return (
    <>
      <T x={960} y={90} s={l(0, 0.1)} size={84} tex={'2^n - n = \\ldots\\textcolor{#0cc281}{\\boxed{00}}'} />
      <T x={960} y={240} s={l(1, 0.1)} size={84} tex={'\\begin{aligned} 2^n &= \\ldots\\textcolor{#7b61ff}{\\boxed{ab}} \\\\ n &= \\ldots\\textcolor{#7b61ff}{\\boxed{ab}} \\end{aligned}'} />
      <At x={310} y={535} s={l(2, 0.05)}>
        <div style={{ display: 'inline-block', background: C.violetSoft, border: `4px solid ${CYC}`, borderRadius: 999, padding: '8px 32px', fontSize: 60, fontWeight: 900 }}><Tex tex="2^{1000}" size={64} />: over 300 digits</div>
      </At>
      <div style={{ position: 'absolute', left: 0, top: 665, width: 1920, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 72, fontWeight: 900, letterSpacing: 6, color: C.muted, opacity: ease(f, l(2, 0.15), 10) }}>
        10715086071862673209…
        <span style={{ display: 'inline-block', color: zoom > 0.1 ? OK : C.muted, border: `6px solid rgba(33,196,93,${zoom})`, borderRadius: 18, padding: '0 14px', transform: `scale(${1 + 0.45 * zoom})`, transformOrigin: 'left center', marginLeft: 20 }}>76</span>
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={150} w={980} size={54} s={0} text={<QText size={54} />} />
    <ChoiceRow x={80} y={560} w={980} size={60} gap={14} />
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---------- sol1-four ----------
const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const items = [['2^2 = 4', 0.1], ['2^3 = 8', 0.35], ['2^4 = 16', 0.6]] as const;
  return (
    <>
      <T x={620} y={100} s={l(0, 0.35)} out={l(3, 0)} size={76} tex={'n = 1:\\ \\ 2 - 1 = 1'} />
      <Badge x={1040} y={142} s={l(0, 0.7)} out={l(3, 0)} size={72} />
      <div style={{ position: 'absolute', left: 80, top: 250, display: 'flex', gap: 56, alignItems: 'center', whiteSpace: 'nowrap', ...show(f, l(1, 0.02)) }}>
        {items.map(([t, u]) => (
          <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, l(1, u), 10) }}>
            <Tex tex={t} size={64} />
            <span style={{ fontSize: 48, fontWeight: 900, color: OK }}>÷4</span>
            <Tick size={52} />
          </div>
        ))}
        <span style={{ fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, l(1, 0.75), 10) }}>…</span>
      </div>
      <At x={80} y={390} s={l(2, 0.05)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', background: C.card, borderRadius: 24, padding: '8px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          <Tex tex="2^n - n" size={64} /><span style={{ fontSize: 52, fontWeight: 900, color: C.muted }}>=</span>
          <span style={{ fontSize: 52, fontWeight: 900 }}>multiple of 100</span><span style={{ fontSize: 52, fontWeight: 900, color: OK }}>⇒ ÷4</span>
        </div>
      </At>
      <T x={820} y={560} s={l(3, 0.05)} size={80} tex={'n = \\underbrace{2^n}_{\\times 4} - \\underbrace{(2^n - n)}_{\\times 4}'} />
      <Sticky s={l(3, 0.7)} top={110} color={END}>n is a multiple of 4</Sticky>
    </>
  );
};

// ---------- sol1-six ----------
const ENDS_BAD = ['06', '26', '46', '66', '86'];
const ENDS_OK = ['16', '36', '56', '76', '96'];
const Six: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const row = (arr: string[], y: number, s: number, bad: boolean) =>
    arr.map((e, i) => (
      <div key={e}>
        <Chip x={260 + i * 270} y={y} w={220} s={s + i * 6} color={bad ? RED : OK} size={64}>{e}</Chip>
        {bad && <Badge x={260 + i * 270 + 100} y={y + 10} s={l(4, 0.55 + i * 0.04)} size={52} />}
      </div>
    ));
  return (
    <>
      <Sticky s={0} top={110} color={END}>n is a multiple of 4</Sticky>
      <T x={560} y={110} s={l(0, 0.2)} size={72} tex={'2^4 = 1\\textcolor{#0cc281}{6}\\qquad 2^8 = 25\\textcolor{#0cc281}{6}'} />
      <T x={560} y={250} s={l(1, 0.1)} size={72} tex={'2^n = 16 \\times 16 \\times 16 \\times \\cdots'} />
      <T x={560} y={390} s={l(2, 0.25)} size={72} tex={'6 \\times 6 = 3\\textcolor{#0cc281}{6}'} />
      <Sticky s={l(3, 0.5)} top={210} color={END}>n ends in 6</Sticky>
      {row(ENDS_BAD, 530, l(4, 0.1), true)}
      {row(ENDS_OK, 700, l(5, 0.3), false)}
    </>
  );
};

// ---------- sol1-table ----------
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const start = (n: number) =>
    n <= 6 ? l(0, 0.25 + (n - 1) * 0.12) : n === 7 ? l(1, 0.72) : n <= 10 ? l(2, 0.05 + (n - 8) * 0.12) : l(2, 0.4 + (n - 11) * 0.045);
  const p1 = cellPos(2), p2 = cellPos(22);
  const arc = ease(f, l(3, 0.45), 24);
  const o4 = ease(f, l(4, 0), 10);
  const dim = ease(f, l(1, 0.45), 14);
  return (
    <>
      <DTable start={start} hdrS={l(0, 0.05)} />
      <Fade s={l(1, 0.05)} out={l(2, 0)}>
        <div style={{ position: 'absolute', left: 0, top: 530, width: 1920, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 84, fontWeight: 900 }}>
          64 × 2 = <span style={{ color: RED, opacity: 1 - dim, textDecoration: dim > 0.5 ? 'line-through' : undefined }}>1</span>28
        </div>
      </Fade>
      {ringCell(22, CYC, l(3, 0.1), f)}
      {ringCell(2, CYC, l(3, 0.1), f)}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M ${p1.cx} ${p1.bot + 12} V ${p1.bot + 44} H ${p2.cx + 100} V ${p2.top + 38} H ${p2.cx + 70}`} stroke={CYC} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc} opacity={1 - o4} />
      </svg>
      <Fade s={l(3, 0.6)} out={l(4, 0)}>
        <div style={{ position: 'absolute', left: 0, top: 530, width: 1920, textAlign: 'center', fontSize: 64, fontWeight: 900, color: CYC }}>04 again!</div>
      </Fade>
      {frame(T1.x0 + T1.cw - 3, T1.y0 - 10, T1.cw * 10 + 6, T1.h + 20, CYC, l(4, 0.1), f)}
      {frame(T2.x0 - 3, T2.y0 - 10, T2.cw * 10 + 6, T2.h + 20, CYC, l(4, 0.2), f)}
      <Fade s={l(4, 0.35)}>
        <div style={{ position: 'absolute', left: 0, top: 530, width: 1920, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 72, fontWeight: 900, color: CYC }}>cycle of 20 <span style={{ color: C.muted }}>→ repeats</span></div>
      </Fade>
    </>
  );
};

// ---------- sol1-match ----------
const FIVE = [16, 36, 56, 76, 96];
const CHX = [300, 620, 940, 1260, 1580];
const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const hl16 = ease(f, l(1, 0.3), 10);
  const c16 = cellPos(16);
  const p = (k: number) => f >= l(3, 0.1 + k * 0.1);
  const stripS = l(4, 0);
  const marks: Mk[] = range(10).map((i) => ({ v: 36 + i * 100, s: l(4, 0.12 + i * 0.085) }));
  const count = marks.filter((m) => f >= m.s + 6).length;
  const chipCol = (k: number) => (f >= l(3, 0.1) ? (FIVE[k] === 36 ? OK : RED) : C.ink);
  return (
    <>
      <Fade out={stripS}>
        <DTable start={() => -100} hdrS={-100} style={(n) => (n === 16 && hl16 > 0.5 ? { bg: OK, color: '#fff', border: OK } : {})} />
        {frame(T2.x0 + T2.cw * 4 - 2, T2.y0 - 8, T2.cw + 4, T2.h + 16, OK, l(1, 0.3), f)}
      </Fade>
      <Fade s={l(0, 0.05)} out={stripS}>
        {FIVE.map((v, k) => (
          <div key={v}>
            <Chip x={CHX[k]} y={680} w={260} s={l(0, 0.1 + k * 0.1)} color={chipCol(k)} size={64} sub={`16 + ${20 * k}`}>{v}</Chip>
            {f >= l(3, 0.1 + k * 0.1) && <Badge x={CHX[k] + 120} y={686} s={l(3, 0.1 + k * 0.1)} ok={FIVE[k] === 36} size={56} />}
          </div>
        ))}
      </Fade>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, l(2, 0), 8) }}>
        {CHX.map((x, k) => {
          const a = ease(f, l(1, 0.1 + k * 0.06), 14);
          const x0 = x, y0 = 675, x1 = c16.cx, y1 = c16.bot + 14;
          return <path key={k} d={`M ${x0} ${y0} L ${x0 + (x1 - x0) * a} ${y0 + (y1 - y0) * a}`} stroke={END} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />;
        })}
      </svg>
      <Fade s={l(2, 0.15)} out={stripS}>
        <div style={{ position: 'absolute', left: 0, top: 520, width: 1920, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={'2^{16} = 65{,}5\\textcolor{#21c45d}{36}'} size={84} />
        </div>
      </Fade>
      <Strip y={450} max={1000} step={100} s={stripS} marks={marks} />
      <Fade s={stripS + 4}>
        <div style={{ position: 'absolute', left: 160, top: 600, display: 'flex', alignItems: 'baseline', gap: 24 }}>
          <span style={{ fontSize: 150, fontWeight: 900, color: OK, lineHeight: 1, minWidth: 190 }}>{count}</span>
          <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>numbers</span>
        </div>
      </Fade>
      <Answer5 s={l(5, 0.84)} />
      <Confetti x={1500} y={700} start={l(5, 0.84)} seed={7} />
    </>
  );
};
const Answer5: React.FC<{ s: number }> = ({ s }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  return (
    <>
      <Chime start={s} />
      {p > 0 && (
        <div style={{ position: 'absolute', left: 1320, top: 590, height: 220, padding: '0 56px', borderRadius: 110, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>C · 10</div>
      )}
    </>
  );
};

// ---------- sol2-split ----------
const Gate: React.FC<{ x: number; y: number; s: number; green?: number; children: React.ReactNode }> = ({ x, y, s, green = 99999, children }) => {
  const f = useCurrentFrame();
  const g = ease(f, green, 12);
  if (ease(f, s, 10) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y, width: 300, textAlign: 'center', borderRadius: 24, fontSize: 80, fontWeight: 900, padding: '10px 0', border: `6px solid ${g > 0.5 ? OK : C.muted}`, background: g > 0.5 ? 'rgba(33,196,93,0.16)' : C.card, color: g > 0.5 ? OK : C.ink, opacity: ease(f, s, 10), boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const a = ease(f, l(1, 0.55), 12);
  return (
    <>
      <T x={960} y={140} s={l(0, 0.55)} size={120} tex={'100 = 4 \\times 25'} />
      <Gate x={520} y={430} s={l(1, 0.1)} green={l(2, 0.5)}>÷ 4</Gate>
      <Lab x={760} y={450} s={l(1, 0.25)} size={64} color={C.muted}>and</Lab>
      <Gate x={1050} y={430} s={l(1, 0.35)}>÷ 25</Gate>
      <Lab x={1260} y={450} s={l(1, 0.5)} size={80} color={C.muted}>⇒</Lab>
      <Gate x={1560} y={430} s={l(1, 0.55)}>÷ 100</Gate>
      <Chip x={520} y={600} w={600} s={l(2, 0.6)} color={END} size={52}>n is a multiple of 4</Chip>
      <div style={{ display: 'none' }}>{a}</div>
    </>
  );
};

// ---------- sol2-five ----------
const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const NY = 650, X = (v: number) => 160 + 16 * v;
  const op = ease(f, l(3, 0), 10);
  return (
    <>
      <T x={960} y={90} s={l(0, 0.3)} size={84} tex={'\\div 25 \\;\\Rightarrow\\; \\div 5'} />
      <T x={960} y={200} s={l(1, 0.1)} size={72} tex={'16 = 15 + 1 \\;\\to\\; \\text{remainder } \\textcolor{#0cc281}{1}'} />
      <T x={960} y={300} s={l(1, 0.5)} size={72} tex={'16 \\times 16 \\times \\cdots \\;\\to\\; \\text{remainder } \\textcolor{#0cc281}{1}'} />
      <T x={960} y={410} s={l(2, 0.15)} size={72} tex={'2^n \\to \\textcolor{#0cc281}{1}\\ \\Rightarrow\\ n \\to \\textcolor{#0cc281}{1}\\quad(\\div 5)'} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op }}>
        <div style={{ position: 'absolute', left: 160, top: NY - 5, width: 1600, height: 10, borderRadius: 5, background: C.line }} />
        {range(26).map((k) => {
          const v = 4 * k;
          const hit = v % 20 === 16;
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: X(v) - (hit ? 14 : 9), top: NY - (hit ? 14 : 9), width: hit ? 28 : 18, height: hit ? 28 : 18, borderRadius: '50%', background: hit ? END : C.muted, opacity: ease(f, l(3, 0.05 + k * 0.012), 8) }} />
              {hit && (
                <>
                  <div style={{ position: 'absolute', left: X(v) - 36, top: NY - 36, width: 72, height: 72, borderRadius: '50%', border: `6px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, l(3, 0.45 + (v / 20) * 0.07), 10) }} />
                  <div style={{ position: 'absolute', left: X(v) - 60, top: NY - 110, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, l(3, 0.45 + (v / 20) * 0.07), 10) }}>{v}</div>
                </>
              )}
            </div>
          );
        })}
        {[0, 20, 40, 60, 80, 100].map((v) => (
          <div key={v} style={{ position: 'absolute', left: X(v) - 60, top: NY + 28, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{v}</div>
        ))}
      </div>
      <Lab x={960} y={NY + 90} s={l(3, 0.85)} center w={700} size={64} color={OK} weight={900}>every 20</Lab>
    </>
  );
};

// ---------- sol2-25 ----------
const Rem25: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const tOut = l(3, 0);
  const vals = [11, 36, 61, 86];
  const cx = (k: number) => 360 + k * 400;
  return (
    <>
      <DTable start={() => l(0, 0.02)} hdrS={l(0, 0.02)} out={tOut} />
      {frame(T1.x0 + T1.cw - 3, T1.y0 - 10, T1.cw * 10 + 6, T1.h + 20, CYC, l(0, 0.4), f, tOut)}
      {frame(T2.x0 - 3, T2.y0 - 10, T2.cw * 10 + 6, T2.h + 20, CYC, l(0, 0.5), f, tOut)}
      <Fade s={l(0, 0.55)} out={tOut}>
        <div style={{ position: 'absolute', left: 0, top: 500, width: 1920, textAlign: 'center', fontSize: 64, fontWeight: 900, color: CYC }}>cycle of 20</div>
      </Fade>
      <Fade s={l(1, 0.1)} out={l(2, 0)}>
        <div style={{ position: 'absolute', left: 0, top: 600, width: 1920, textAlign: 'center', whiteSpace: 'nowrap', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          <Tex tex="2^n" size={90} /><span style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>and</span><Tex tex="2^{16}" size={90} />
          <span style={{ fontSize: 56, fontWeight: 900, color: OK, marginLeft: 20 }}>same remainder ÷ 25</span>
        </div>
      </Fade>
      <Fade s={l(2, 0.15)} out={tOut}>
        <div style={{ position: 'absolute', left: 0, top: 600, width: 1920, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={'65{,}536 = 25 \\times 2621 + \\textcolor{#7b61ff}{11}'} size={84} />
        </div>
      </Fade>
      <Lab x={960} y={110} s={l(3, 0.05)} center w={1500} size={60} weight={900} color={CYC}>n leaves 11 when divided by 25</Lab>
      {vals.map((v, k) => (
        <Chip key={v} x={cx(k) + 120} y={250} w={240} s={l(3, 0.3 + k * 0.1)} color={f >= l(4, 0.2 + k * 0.12) ? (v === 36 ? OK : RED) : CYC} size={72}>{v}</Chip>
      ))}
      <Lab x={960} y={420} s={l(4, 0.05)} center w={1500} size={56} weight={800}>is it 16 + a multiple of 20?</Lab>
      {vals.map((v, k) => <Badge key={v} x={cx(k) + 120} y={540} s={l(4, 0.25 + k * 0.12)} ok={v === 36} size={80} />)}
      <Lab x={960} y={610} s={l(4, 0.75)} center w={1500} size={72} weight={900} color={OK}>same answer: 10</Lab>
      <div style={{ position: 'absolute', left: 260, top: 730, width: 1400, textAlign: 'center', boxSizing: 'border-box', background: C.card, border: `5px solid ${END}`, borderRadius: 28, padding: '10px 20px', fontSize: 56, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...show(f, l(5, 0.5)) }}>
        Use it when the divisor isn't 100
      </div>
    </>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ y: number; s: number; out?: number; items: { v: string; col?: string; bad?: boolean }[] }> = ({ y, s, out, items }) => {
  const f = useCurrentFrame();
  const w = 1400 / items.length;
  return (
    <>
      {items.map((it, i) => (
        <div key={i}>
          <Chip x={260 + w * i + w / 2 + 100} y={y} w={Math.min(230, w - 30)} s={s + i * 5} out={out} color={it.col ?? C.ink} size={72}>{it.v}</Chip>
          {it.bad && <Badge x={260 + w * i + w / 2 + 100 + Math.min(230, w - 30) / 2 - 8} y={y + 6} s={s + 40 + i * 5} out={out} size={56} />}
        </div>
      ))}
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const ghosts: Mk[] = [136, 236, 336, 436].map((v, i) => ({ v, s: l(0, 0.5 + i * 0.1), ghost: true, color: RED }));
  return (
    <>
      <TrapCard s={l(0, 0.02)} out={l(1, 0)} title="A   1" />
      <Strip y={440} max={1000} x0={260} x1={1660} step={100} s={l(0, 0.1)} out={l(1, 0)} marks={[{ v: 36, s: l(0, 0.2) }, ...ghosts]} />
      <Lab x={960} y={600} s={l(0, 0.75)} out={l(1, 0)} center w={1300} size={64} weight={900} color={RED}>1 per hundred, not 1</Lab>

      <TrapCard s={l(1, 0.02)} out={l(2, 0)} title="B   5" />
      <TrapRow y={260} s={l(1, 0.1)} out={l(2, 0)} items={FIVE.map((v) => ({ v: String(v), col: v === 36 ? OK : RED, bad: v !== 36 }))} />
      <Lab x={960} y={420} s={l(1, 0.5)} out={l(2, 0)} center w={1300} size={60} weight={800}>five endings, but only one passes the last test</Lab>
      <Lab x={960} y={520} s={l(1, 0.75)} out={l(2, 0)} center w={1300} size={72} weight={900} color={RED}>not 5</Lab>

      <TrapCard s={l(2, 0.02)} out={l(5, 0)} title="D   20" />
      <T x={960} y={250} s={l(2, 0.2)} out={l(3, 0)} size={76} tex={'\\div 50 \\text{ only}'} />
      <TrapRow y={380} s={l(4, 0.1)} out={l(5, 0)} items={[{ v: '34', col: RED }, { v: '36', col: OK }]} />
      <T x={960} y={560} s={l(4, 0.55)} out={l(5, 0)} size={80} tex={'2 \\times 10 = 20'} />
      <T x={960} y={220} s={l(3, 0.1)} out={l(4, 0)} size={80} tex={'2^{34}\\ \\text{ends in}\\ \\textcolor{#ef4343}{84}'} />
      <T x={960} y={360} s={l(3, 0.4)} out={l(4, 0)} size={80} tex={'84 - 34 = 50'} />
      <Chip x={700} y={510} w={300} s={l(3, 0.6)} out={l(4, 0)} color={OK} size={64}>÷ 50 ✓</Chip>
      <Chip x={1120} y={510} w={300} s={l(3, 0.7)} out={l(4, 0)} color={RED} size={64}>÷ 100 ✗</Chip>

      <TrapCard s={l(5, 0.02)} title="E   50" />
      <T x={960} y={250} s={l(5, 0.15)} size={76} tex={'\\text{stop at the last digit}'} />
      <T x={960} y={400} s={l(5, 0.45)} size={88} tex={'5 \\text{ endings} \\times 10 \\text{ hundreds} = 50'} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <QCard x={190} y={190} w={1540} size={64} s={at(scene, 0, 0.05)} text={<QText size={64} plus max={500} />} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={200} w={980} size={54} s={0} text={<QText size={54} plus max={500} />} />
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const V4 = [4, 24, 44, 64, 84];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const rowOut = l(4, 0);
  const marks: Mk[] = range(5).map((i) => ({ v: 84 + i * 100, s: l(4, 0.15 + i * 0.12) }));
  return (
    <>
      <Chip x={420} y={110} w={560} s={l(0, 0.15)} out={rowOut} color={END} size={52}>n is a multiple of 4</Chip>
      <Chip x={1100} y={110} w={600} s={l(0, 0.5)} out={rowOut} color={END} size={52}>2ⁿ ends in 6</Chip>
      <T x={960} y={250} s={l(1, 0.15)} out={rowOut} size={84} tex={'\\ldots 6 + \\ldots \\textcolor{#7b61ff}{4} = \\ldots 0'} />
      {V4.map((v, i) => (
        <Chip key={v} x={300 + i * 330} y={390} w={270} s={l(2, 0.35 + i * 0.1)} out={rowOut} color={CYC} size={64} sub={`4 + ${20 * i}`}>{String(v).padStart(2, '0')}</Chip>
      ))}
      <T x={960} y={620} s={l(3, 0.1)} out={rowOut} size={76} tex={'2^4 = 16 \\;\\Rightarrow\\; 16 + \\textcolor{#21c45d}{84} = 100'} />
      <Strip y={450} max={500} step={100} s={rowOut} marks={marks} />
      <Fade s={l(4, 0.75)}>
        <div style={{ position: 'absolute', left: 860, top: 620, width: 200, height: 200, borderRadius: 100, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${pop(f, l(4, 0.75))})` }}>5</div>
      </Fade>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const cx = 960, cy = 470, R = 170;
  const o1 = ease(f, l(1, 0.05), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 120, width: 1920, textAlign: 'center', fontSize: 400, fontWeight: 900, color: C.ink, opacity: 0.06 }}>2ⁿ</div>
      <div style={{ position: 'absolute', left: 300, top: 150, width: 1320, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 40px', textAlign: 'center', fontSize: 72, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...show(f, l(0, 0.1), l(1, 0)) }}>
        Track only the last digits
      </div>
      <Stage>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={10} opacity={o1} />
        {range(20).map((i) => {
          const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
          return <circle key={i} cx={cx + R * Math.cos(a)} cy={cy + R * Math.sin(a)} r={i === 0 ? 20 : 13} fill={i === 0 ? OK : CYC} opacity={ease(f, l(1, 0.1 + i * 0.012), 6)} />;
        })}
      </Stage>
      <Lab x={cx} y={cy - 56} s={l(1, 0.2)} center w={300} size={110} weight={900} color={CYC}>20</Lab>
      <Lab x={cx} y={cy + 215} s={l(1, 0.4)} center w={1300} size={64} weight={900} color={C.ink}>check one cycle, then count</Lab>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-four': Four,
  'sol1-six': Six,
  'sol1-table': Table,
  'sol1-match': Match,
  'sol2-split': Split,
  'sol2-five': Five,
  'sol2-25': Rem25,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the power and its own exponent, circled and joined. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Copycat', 'Powers?']}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      <svg width={640} height={520} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 560 290 C 650 40, 380 -30, 262 30" stroke={OK} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M 232 14 L 268 74 L 300 6 Z" fill={OK} />
      </svg>
      <div style={{ position: 'absolute', left: 30, top: 70, fontSize: 220, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap' }}>
        2<span style={{ display: 'inline-block', fontSize: 130, verticalAlign: 'top', border: `10px solid ${OK}`, borderRadius: 999, padding: '0 14px', color: OK, marginLeft: 8, lineHeight: 1.1 }}>36</span>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 330, width: 640, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', textAlign: 'center' }}>
        = 68,719,476,7<span style={{ color: OK, border: `8px solid ${OK}`, borderRadius: 20, padding: '0 8px', marginLeft: 2 }}>36</span>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
