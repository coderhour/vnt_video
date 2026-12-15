import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-split-247-cycles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G13 = C.primary; // 13 work
const P19 = C.violet; // 19 work
const OK = C.green; // a column whose sum equals the prime
const RED = C.red;

// first 100 digits of 7^500 (423 digits in all; checked in verify.py)
const DIGITS = '3540136494495259314262794429906420535804323707653078071282949985511226407476345972710843333937953305';

const pw = (b: number, n: number, m: number) => {
  let r = 1;
  for (let i = 0; i < n; i++) r = (r * b) % m;
  return r;
};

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

/** Sticky note "odd multiple of 3", kept top-right through Solution 1. */
const Sticky: React.FC<{ s: number; out?: number }> = ({ s, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', right: 60, top: 122, background: C.primarySoft, border: `4px solid ${G13}`, borderRadius: 16, padding: '0 22px', fontSize: 48, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: p * o, transform: `rotate(${1.5 * p}deg) scale(${0.85 + 0.15 * p})` }}>
      odd multiple of 3
    </div>
  );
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

/** Question text with inline maths (Nunito words, KaTeX numbers). */
const QText: React.FC<{ size: number }> = ({ size }) => (
  <>
    For how many integers <Tex tex="n" size={size} /> with <Tex tex="1 \le n \le 500" size={size} /> is <Tex tex="7^n + 2^n" size={size} /> divisible by <Tex tex="247" size={size} />?
  </>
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

// ---------- intro: 247 kids in a 19 × 13 grid ----------
const GRID = { x0: 652, y0: 162, d: 34, r: 12, cols: 19, rows: 13 };
const KidDots: React.FC<{ hl?: number }> = ({ hl = 0 }) => (
  <g>
    {range(GRID.rows).flatMap((j) =>
      range(GRID.cols).map((i) => (
        <circle key={`${i}-${j}`} cx={GRID.x0 + i * GRID.d} cy={GRID.y0 + j * GRID.d} r={GRID.r} fill={C.blue} opacity={0.55 + 0.45 * (1 - hl)} />
      )),
    )}
  </g>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0);
  const pulse = 1 + 0.14 * Math.sin(Math.min(1, Math.max(0, (f - l2 - 4) / 26)) * Math.PI);
  return (
    <>
      <Stage>
        <KidDots />
        {/* sticker pile */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={1430 + (i % 2) * 50 - i * 6} y={470 - i * 34} width={190} height={110} rx={22} fill={[C.amber, C.primary, C.violet, C.red, C.blue][i]} stroke="#fff" strokeWidth={6} transform={`rotate(${(i - 2) * 5} ${1525 + (i % 2) * 50} ${525 - i * 34})`} />
        ))}
      </Stage>
      <Lab x={963} y={62} s={0} center w={600} size={72} weight={900} color={C.blue}>247 kids</Lab>
      <div style={{ position: 'absolute', left: 1560 - 190, top: 190, width: 380, textAlign: 'center', background: C.card, borderRadius: 24, padding: '14px 0', boxShadow: '0 8px 24px rgba(30,40,80,0.1)', transform: `scale(${pulse})`, ...show(f, 6) }}>
        <Tex tex="7^n + 2^n" size={80} />
      </div>
      <Lab x={1560} y={610} s={l2 + 18} center w={460} size={52} color={C.ink}>none left over</Lab>
      <div style={{ position: 'absolute', left: 1560 - 40, top: 660, fontSize: 120, fontWeight: 900, color: P19, transform: `scale(${pop(f, l2 + 8)})`, opacity: ease(f, l2 + 8, 6) }}>?</div>
    </>
  );
};

// ---------- question ----------
const CHOICES = ['28', '29', '42', '55', '83'];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0);
  return (
    <>
      <QCard x={150} y={140} w={1620} size={64} s={at(scene, 0, 0.05)} />
      <div style={{ position: 'absolute', left: 160, top: 520, width: 1600, display: 'flex', justifyContent: 'center', gap: 26 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, l2 + 40 + i * 38, 10), background: C.card, borderRadius: 22, padding: '14px 32px', fontSize: 72, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 44, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0);
  const shown = Math.floor(ease(f, 20, 120) * 100);
  return (
    <>
      <T x={120} y={110} tex="7^{500}" size={160} s={4} out={l2 + 4} center={false} />
      <div style={{ position: 'absolute', left: 120, top: 380, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900, letterSpacing: 8, color: C.ink, opacity: 1 - ease(f, l2 + 4, 10) }}>
        {DIGITS.slice(0, shown)}
      </div>
      <At x={120} y={520} s={at(scene, 0, 0.55)} out={l2 + 4}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: C.primarySoft, border: `4px solid ${G13}`, borderRadius: 999, padding: '10px 32px', fontSize: 64, fontWeight: 900 }}>
          <Tick size={56} /> 423 digits
        </div>
      </At>
      <Pill x={660} y={170} color={P19} style={{ fontSize: 88, padding: '12px 50px', ...show(f, l2 + 20) }}>remainders</Pill>
      <T x={960} y={420} s={l2 + 60} size={76} tex={'(7^n + 2^n) \\div 247 \\;\\to\\; \\textcolor{#0cc281}{\\text{remainder } 0\\,?}'} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={200} w={980} size={54} s={0} />
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---------- sol1-split ----------
const Bracket: React.FC<{ d: string; color: string; s: number }> = ({ d, color, s }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 14);
  return <path d={d} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />;
};
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.62);
  const l2 = at(scene, 1, 0);
  return (
    <>
      <Stage>
        <KidDots />
        <Bracket s={a} color={G13} d="M 624 152 H 608 V 572 H 624" />
        <Bracket s={a + 8} color={P19} d="M 642 138 V 122 H 1282 V 138" />
      </Stage>
      <Lab x={963} y={62} s={0} out={a} center w={600} size={72} weight={900} color={C.blue}>247 kids</Lab>
      <Lab x={963} y={44} s={a + 8} center w={600} size={72} weight={900} color={P19}>19 columns</Lab>
      <Lab x={285} y={318} s={a} size={72} weight={900} color={G13}>13 rows</Lab>
      <T x={960} y={610} s={at(scene, 0, 0.12)} size={84} tex={'247 = \\textcolor{#0cc281}{13} \\times \\textcolor{#7b61ff}{19}'} />
      <Pill x={560} y={730} color={G13} style={{ fontSize: 60, ...show(f, l2 + 4) }}>÷ 13</Pill>
      <Lab x={850} y={732} s={l2 + 20} size={60} weight={900}>AND</Lab>
      <Pill x={1070} y={730} color={P19} style={{ fontSize: 60, ...show(f, l2 + 34) }}>÷ 19</Pill>
    </>
  );
};

// ---------- sol1-rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 150, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', textAlign: 'center', fontSize: 58, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...show(f, at(scene, 0, 0.3)) }}>
        multiply by the base,<br />then take the remainder again
      </div>
      <T x={960} y={375} s={at(scene, 1, 0.15)} size={76} tex={'7 \\times 7 = 49'} />
      <T x={960} y={485} s={at(scene, 1, 0.5)} size={76} tex={'49 = 3 \\times 13 + \\textcolor{#0cc281}{\\boxed{10}}'} />
      <T x={960} y={640} s={at(scene, 2, 0.15)} size={76} tex={'\\textcolor{#0cc281}{10} \\times 7 = 70 = 5 \\times 13 + \\textcolor{#0cc281}{\\boxed{5}}'} />
    </>
  );
};

// ---------- sol1-13 ----------
const T13: Tbl = { x0: 300, cw: 120, y0: 260, pitch: 100, h: 88, size: 56 };
const A13 = range(12).map((i) => pw(7, i + 1, 13));
const B13 = range(12).map((i) => pw(2, i + 1, 13));
const S13 = A13.map((a, i) => a + B13[i]);
const Sol13: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = T13;
  const l = (i: number, u = 0) => at(scene, i, u);
  const sumStart = (i: number) => (i === 2 ? l(3, 0.3) : i === 8 ? l(4, 0.3) : l(5, 0.12 + (i < 2 ? i : i < 8 ? i - 1 : i - 2) * 0.07));
  return (
    <>
      <Title x={720} y={72} s={4} color={G13}>remainders by 13</Title>
      <ColBox t={t} i={2} r0={0} r1={2} s={l(3, 0.5)} color={OK} fill="rgba(33,196,93,0.12)" />
      <ColBox t={t} i={8} r0={0} r1={2} s={l(4, 0.5)} color={OK} fill="rgba(33,196,93,0.12)" />
      <Hdr t={t} n={12} s={4} />
      <RowLab t={t} r={0} x={120} w={170} s={6} tex="7^n" color={G13} />
      <RowLab t={t} r={1} x={120} w={170} s={l(0, 0.5)} tex="2^n" />
      {A13.map((v, i) => <TC key={`a${i}`} t={t} r={0} i={i} v={v} s={l(0, 0.08 + i * 0.035)} color={G13} />)}
      {B13.map((v, i) => <TC key={`b${i}`} t={t} r={1} i={i} v={v} s={l(0, 0.52 + i * 0.035)} />)}
      {/* L2: ring the 1s in column 12, bracket "repeats every 12" */}
      <ColBox t={t} i={11} r0={0} r1={1} s={l(1, 0.15)} color={RED} out={l(2, 0)} />
      <Stage>
        <Bracket s={l(1, 0.4)} color={G13} d="M 304 662 V 676 H 1736 V 662" />
      </Stage>
      <Lab x={1020} y={690} s={l(1, 0.4)} out={l(2, 0)} center w={800} size={52} color={G13} weight={900}>repeats every 12</Lab>
      <div style={{ position: 'absolute', left: 0, top: 640, width: 1920, height: 100, background: C.bg, opacity: ease(f, l(2, 0), 6) }} />
      {/* L3: sum row + need 13 */}
      <RowLab t={t} r={2} x={120} w={170} s={l(2, 0.15)} text="sum" color={C.muted} />
      <At x={150} y={725} s={l(2, 0.55)}>
        <div style={{ background: G13, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 52, fontWeight: 900 }}>need 13</div>
      </At>
      {S13.map((v, i) => {
        const good = i === 2 || i === 8;
        return <TC key={`s${i}`} t={t} r={2} i={i} v={v} s={sumStart(i)} bg={good ? OK : 'transparent'} color={good ? '#fff' : C.muted} border={good ? OK : C.line} />;
      })}
      {[2, 8].map((i, k) => (
        <At key={i} x={t.x0 + t.cw * i + t.cw / 2 - 24} y={t.y0 + t.pitch * 2 + t.h + 8} s={l(3 + k, 0.55)}>
          <Tick size={48} />
        </At>
      ))}
      <Lab x={480} y={728} s={l(5, 0.6)} size={52} color={G13} weight={900}>n leaves 3 or 9 when ÷ 12</Lab>
      <Sticky s={l(6, 0.1)} />
    </>
  );
};

// ---------- sol1-19 ----------
const T19: Tbl = { x0: 170, cw: 90, y0: 260, pitch: 100, h: 88, size: 48 };
const A19 = range(18).map((i) => pw(7, i + 1, 19));
const B19 = range(18).map((i) => pw(2, i + 1, 19));
const S19 = A19.map((a, i) => a + B19[i]);
const Sol19: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = T19;
  const l = (i: number, u = 0) => at(scene, i, u);
  const scan0 = l(3, 0.04);
  const step = 7;
  const cur = Math.floor((f - scan0) / step); // column the scanner is on (0..17)
  const scanning = f >= scan0 && cur < 18;
  return (
    <>
      <Title x={720} y={72} s={4} color={P19}>remainders by 19</Title>
      <Hdr t={t} n={18} s={4} />
      <RowLab t={t} r={0} x={20} w={140} s={6} tex="7^n" color={P19} />
      <RowLab t={t} r={1} x={20} w={140} s={l(1, 0.05)} tex="2^n" />
      {/* L1: groups of three */}
      {range(6).map((g) => (
        <ColBox key={g} t={t} i={g * 3} r0={0} r1={0} s={l(0, 0.6 + g * 0.06)} color={P19} pad={5} />
      ))}
      {range(6).map((g) => (
        <div key={`g${g}`} style={{ position: 'absolute', left: t.x0 + t.cw * g * 3 + 2, top: t.y0 - 11, width: t.cw * 3 - 4, height: t.h + 22, border: `6px solid ${P19}`, borderRadius: 20, opacity: ease(f, l(0, 0.6 + g * 0.06), 8) * (1 - ease(f, l(1, 0), 10)) }} />
      ))}
      {A19.map((v, i) => <TC key={`a${i}`} t={t} r={0} i={i} v={v} s={l(0, 0.1 + i * 0.022)} color={P19} />)}
      {B19.map((v, i) => <TC key={`b${i}`} t={t} r={1} i={i} v={v} s={l(1, 0.12 + i * 0.03)} />)}
      <ColBox t={t} i={17} r0={1} r1={1} s={l(1, 0.75)} color={RED} />
      {/* L3: need 19 */}
      <RowLab t={t} r={2} x={20} w={140} s={l(2, 0.15)} text="sum" color={C.muted} />
      <At x={170} y={725} s={l(2, 0.5)} out={l(4, 0)}>
        <div style={{ background: P19, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 52, fontWeight: 900 }}>need 19</div>
      </At>
      {/* L4: scan, step by step */}
      {scanning && <ColBox t={t} i={cur} r0={0} r1={2} s={0} color={cur === 8 ? OK : P19} fill={cur === 8 ? 'rgba(33,196,93,0.14)' : undefined} />}
      {f >= scan0 + 8 * step && <ColBox t={t} i={8} r0={0} r1={2} s={0} color={OK} fill="rgba(33,196,93,0.14)" />}
      {S19.map((v, i) => {
        const good = i === 8;
        return <TC key={`s${i}`} t={t} r={2} i={i} v={v} s={scan0 + i * step} bg={good ? OK : 'transparent'} color={good ? '#fff' : C.muted} border={good ? OK : C.line} />;
      })}
      <At x={t.x0 + t.cw * 8 + t.cw / 2 - 24} y={t.y0 + t.pitch * 2 + t.h + 8} s={scan0 + 9 * step}>
        <Tick size={48} />
      </At>
      {/* L5 */}
      <T x={960} y={705} s={l(4, 0.5)} size={60} tex={'n = 9,\\ 27,\\ 45,\\ \\ldots'} color={P19} />
      <T x={960} y={772} s={l(4, 0.68)} size={52} tex={'n = 9 + 18 \\times (\\text{whole number})'} />
      <Sticky s={0} />
    </>
  );
};

// ---------- sol1-combine ----------
const Combine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [420, 860, 1300];
  const vals = ['9', '27', '45'];
  const l2 = at(scene, 1, 0);
  const arc = (a: number, b: number) => `M ${a + 110} 330 Q ${(a + b) / 2} 190 ${b - 110} 330`;
  return (
    <>
      <Sticky s={0} />
      {vals.map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: xs[i] - 160, top: 300, width: 320, textAlign: 'center', ...show(f, at(scene, 0, 0.3 + i * 0.2)) }}>
          <div style={{ fontSize: 130, fontWeight: 900, color: G13, lineHeight: 1.1 }}>{v}</div>
          <div style={{ fontSize: 48, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 6, whiteSpace: 'nowrap' }}>
            odd <Tick size={40} /> ×3 <Tick size={40} />
          </div>
        </div>
      ))}
      <Lab x={1560} y={330} s={at(scene, 0, 0.8)} size={110} weight={900} color={C.muted}>…</Lab>
      <Stage>
        {[0, 1].map((i) => {
          const p = ease(f, l2 + 10 + i * 24, 14);
          return <path key={i} d={arc(xs[i], xs[i + 1])} stroke={P19} strokeWidth={9} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
      </Stage>
      {[0, 1].map((i) => (
        <Lab key={i} x={(xs[i] + xs[i + 1]) / 2} y={190} s={l2 + 14 + i * 24} size={64} weight={900} color={P19} center w={200}>+18</Lab>
      ))}
      <Lab x={960} y={600} s={at(scene, 1, 0.3)} size={56} center w={1200} weight={900}>even + odd = odd</Lab>
      <Lab x={960} y={690} s={at(scene, 1, 0.55)} size={56} center w={1200} weight={900}>18 is a multiple of 3</Lab>
    </>
  );
};

// ---------- sol1-count: number line ----------
const NX = (n: number) => 160 + 3.2 * n;
const NS = range(28).map((m) => 9 + 18 * m);
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const Y = 520;
  return (
    <>
      <Sticky s={0} />
      <Stage>
        <line x1={160} y1={Y} x2={1760} y2={Y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <line x1={160} y1={Y - 30} x2={160} y2={Y + 30} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <line x1={1760} y1={Y - 38} x2={1760} y2={Y + 38} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        {/* the ticks 9, 27, 45, ... drop in one by one */}
        {NS.map((n, m) => {
          const s = l(0, 0.08 + m * 0.03);
          const p = ease(f, s, 6);
          const last = m === 27;
          return <line key={n} x1={NX(n)} x2={NX(n)} y1={Y - 26 - (1 - p) * 40} y2={Y + 26 - (1 - p) * 40} stroke={last ? OK : G13} strokeWidth={last ? 9 : 7} strokeLinecap="round" opacity={p} />;
        })}
        {/* L2: 513 is past the end */}
        <line x1={1760} y1={Y} x2={1850} y2={Y} stroke={C.muted} strokeWidth={5} strokeDasharray="10 12" opacity={ease(f, l(1, 0.3), 8)} />
        <line x1={NX(513)} x2={NX(513)} y1={Y - 26} y2={Y + 26} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(f, l(1, 0.35), 8)} />
        <line x1={NX(495)} y1={Y + 30} x2={1690} y2={Y + 66} stroke={C.muted} strokeWidth={3} opacity={ease(f, l(1, 0.05), 8)} />
        {/* L3: the jumps */}
        {range(27).map((m) => {
          const p = ease(f, l(2, 0.1 + m * 0.017), 8);
          const a = NX(9 + 18 * m);
          const b = NX(9 + 18 * (m + 1));
          return <path key={m} d={`M ${a} ${Y - 30} Q ${(a + b) / 2} ${Y - 90} ${b} ${Y - 30}`} stroke={P19} strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
        {/* fence posts: 2 jumps, 3 numbers */}
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={230 + k * 150} cy={735} r={22} fill={G13} opacity={ease(f, l(3, 0.15 + k * 0.1), 8)} />
        ))}
        {[0, 1].map((k) => (
          <path key={k} d={`M ${230 + k * 150 + 18} 700 Q ${305 + k * 150} 660 ${230 + (k + 1) * 150 - 18} 700`} stroke={P19} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(f, l(3, 0.2 + k * 0.1), 8)} />
        ))}
      </Stage>
      <Lab x={160} y={540} s={4} size={48} weight={800} color={C.muted} center w={120}>0</Lab>
      <Lab x={NX(9)} y={425} s={l(0, 0.14)} size={48} weight={900} color={G13} center w={100}>9</Lab>
      <Lab x={1790} y={580} s={4} size={48} weight={800} color={C.muted} center w={120}>500</Lab>
      <Lab x={1665} y={595} s={l(1, 0.05)} size={52} weight={900} color={OK} center w={120}>495</Lab>
      <Lab x={NX(513) + 4} y={375} s={l(1, 0.35)} size={52} weight={900} color={RED} center w={120}>513</Lab>
      <At x={NX(513) - 20} y={440} s={l(1, 0.5)}>
        <Cross size={42} />
      </At>
      <T x={760} y={125} s={l(2, 0.1)} size={72} tex={'\\dfrac{495 - 9}{18} = 27\\text{ jumps}'} />
      <At x={160} y={780} s={l(3, 0.05)}>
        <div style={{ fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>2 jumps → 3 numbers</div>
      </At>
      <Lab x={760} y={320} s={l(3, 0.2)} size={72} weight={900} center w={1400} color={G13}>27 jumps → 28 numbers</Lab>
      {/* answer badge, chime at the END of the line */}
      <Chime start={l(3, 0.8)} />
      <AnswerPill x={1250} y={640} s={l(3, 0.8)} text="A  28" />
    </>
  );
};

const AnswerPill: React.FC<{ x: number; y: number; s: number; text: string }> = ({ x, y, s, text }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 40, padding: '10px 60px', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {text}
    </div>
  );
};

// ---------- sol2-13 ----------
const M13: Tbl = { x0: 260, cw: 150, y0: 715, pitch: 100, h: 80, size: 56 };
const R4 = range(6).map((i) => pw(4, i + 1, 13));
const Sol213: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const t = M13;
  return (
    <>
      <At x={1330} y={130} s={l(0, 0.15)}>
        <div style={{ background: P19, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>Power shortcut</div>
      </At>
      <T x={170} y={140} s={l(1, 0.15)} size={72} center={false} tex={'7 \\times 2 = 14 = 13 + 1'} />
      <T x={170} y={240} s={l(2, 0.1)} size={62} center={false} tex={'2^n(7^n + 2^n) = 2^n \\cdot 7^n + 2^n \\cdot 2^n'} />
      <T x={170} y={330} s={l(2, 0.5)} size={72} center={false} tex={'= 14^n + 4^n'} />
      <Note x={1010} y={335} s={l(3, 0.2)}>2<sup>n</sup> has no factor 13</Note>
      <T x={170} y={440} s={l(4, 0.15)} size={62} center={false} tex={'14^n \\text{ leaves } 1,\\ \\text{so } 4^n \\text{ must leave } 12 = 13 - 1'} />
      <T x={170} y={535} s={l(5, 0.1)} size={62} center={false} tex={'4^3 = 64 = 65 - 1,\\quad 65 = 5 \\times 13'} />
      {/* L7: 4^n remainders */}
      <HdrV t={t} vals={[1, 2, 3, 4, 5, 6]} s={l(6, 0.05)} />
      <RowLab t={t} r={0} x={80} w={170} s={l(6, 0.05)} tex="4^n" color={G13} />
      {R4.map((v, i) => {
        const good = v === 12;
        return <TC key={i} t={t} r={0} i={i} v={v} s={l(6, 0.1 + i * 0.1)} bg={good ? OK : C.card} color={good ? '#fff' : C.ink} border={good ? OK : C.line} />;
      })}
      <Lab x={1260} y={625} s={l(7, 0.1)} size={48} weight={800} color={C.muted}>12 shows up at</Lab>
      <T x={1260} y={675} s={l(7, 0.2)} size={64} center={false} tex={'n = 3,\\ 9,\\ 15,\\ \\ldots'} color={G13} />
      <Lab x={1260} y={765} s={l(7, 0.55)} size={48} weight={900} color={G13}>odd multiple of 3</Lab>
    </>
  );
};
const Note: React.FC<{ x: number; y: number; s: number; children: React.ReactNode }> = ({ x, y, s, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: '#fff3c4', border: `4px solid ${C.amber}`, borderRadius: 16, padding: '6px 24px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', transform: 'rotate(-1.5deg)', ...show(f, s) }}>
      {children}
    </div>
  );
};

// ---------- sol2-19 ----------
const M19: Tbl = { x0: 260, cw: 150, y0: 655, pitch: 100, h: 80, size: 56 };
const N6 = [3, 6, 9, 12, 15, 18];
const R2_19 = N6.map((n) => pw(2, n, 19));
const Sol219: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const t = M19;
  const out = l(7, 0); // L8: the "when to pick it" card replaces the work
  const Tx = (p: { y: number; s: number; tex: string; size?: number }) => <T x={170} y={p.y} s={p.s} out={out} size={p.size ?? 62} center={false} tex={p.tex} />;
  return (
    <>
      {Tx({ y: 130, s: l(0, 0.15), tex: '7^3 = 343 = 18 \\times 19 + 1', size: 68 })}
      {Tx({ y: 225, s: l(1, 0.15), tex: 'n \\text{ multiple of } 3 \\;\\Rightarrow\\; 7^n \\text{ leaves } 1' })}
      {Tx({ y: 315, s: l(2, 0.15), tex: '2^n \\text{ must leave } 18 = 19 - 1' })}
      {Tx({ y: 405, s: l(3, 0.1), tex: '2^9 = 512 = 513 - 1' })}
      {Tx({ y: 485, s: l(3, 0.5), tex: '513 = 27 \\times 19' })}
      <div style={{ opacity: 1 - ease(f, out, 12) }}>
        <HdrV t={t} vals={N6} s={l(4, 0.05)} />
        <RowLab t={t} r={0} x={50} w={200} s={l(4, 0.05)} tex="2^n" color={P19} />
        {R2_19.map((v, i) => {
          const good = v === 18;
          return <TC key={i} t={t} r={0} i={i} v={v} s={l(4, 0.12 + i * 0.1)} bg={good ? OK : C.card} color={good ? '#fff' : C.ink} border={good ? OK : C.line} />;
        })}
        <Stage>
          <path d={`M ${t.x0 + 5 * t.cw + t.cw / 2} ${t.y0 + t.h + 6} Q ${t.x0 + 5 * t.cw + t.cw / 2} ${t.y0 + 130} ${t.x0 + 3 * t.cw} ${t.y0 + 130} Q ${t.x0 + t.cw / 2} ${t.y0 + 130} ${t.x0 + t.cw / 2} ${t.y0 + t.h + 6}`} stroke={P19} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, l(5, 0.1), 24)} />
        </Stage>
        <Lab x={1260} y={640} s={l(5, 0.45)} out={l(6, 0)} size={52} weight={900} color={P19}>repeats every 18</Lab>
        <T x={1260} y={635} s={l(6, 0.1)} size={56} center={false} tex={'n = 9,\\ 27,\\ \\ldots,\\ 495'} color={G13} />
        <At x={1260} y={725} s={l(6, 0.5)}>
          <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900 }}>28 again</div>
        </At>
      </div>
      {/* L8: when to pick it */}
      <div style={{ position: 'absolute', left: 300, top: 160, width: 1320, boxSizing: 'border-box', background: C.card, border: `5px solid ${P19}`, borderRadius: 32, padding: '30px 50px', textAlign: 'center', boxShadow: '0 10px 34px rgba(30,40,80,0.1)', ...show(f, l(7, 0.1)) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: P19 }}>When to pick it</div>
        <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.35, marginTop: 14 }}>
          A small power sits right next to a multiple of the prime.
        </div>
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
          <Tex tex={'7 \\times 2 = 14 = 13 + 1'} size={62} />
          <Tex tex={'7^3 = 343 = 18 \\times 19 + 1'} size={62} />
        </div>
      </div>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ s: number; out?: number; title: string; children: React.ReactNode }> = ({ s, out, title, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 140, width: 1600, height: 650, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 32, boxShadow: '0 10px 34px rgba(239,67,67,0.14)', opacity: o }}>
      <div style={{ position: 'absolute', left: 36, top: 28, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900 }}>{title}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  // content positions are page coordinates (the card is only a frame)
  return (
    <>
      <TrapCard s={l(0, 0.02)} out={l(1, 0)} title="B   29">
        <></>
      </TrapCard>
      <T x={960} y={330} s={l(0, 0.2)} out={l(1, 0)} size={88} tex={'9,\\ 27,\\ \\ldots,\\ 495,\\ \\textcolor{#ef4343}{\\cancel{513}}'} />
      <T x={960} y={510} s={l(0, 0.5)} out={l(1, 0)} size={88} color={RED} tex={'513 > 500'} />

      <TrapCard s={l(1, 0.02)} out={l(2, 0)} title="C   42">
        <></>
      </TrapCard>
      <T x={960} y={290} s={l(1, 0.15)} out={l(2, 0)} size={80} tex={'3,\\ 15,\\ 27,\\ \\ldots,\\ 495'} />
      <Lab x={960} y={405} s={l(1, 0.25)} out={l(2, 0)} center w={1200} size={52} color={RED}>jumps of 12</Lab>
      <T x={960} y={520} s={l(1, 0.62)} out={l(2, 0)} size={66} tex={'n = 15:\\ \\ 7^{15} + 2^{15} \\to 1 + 12 = 13 \\ne 19'} />
      <At x={1580} y={640} s={l(1, 0.75)} out={l(2, 0)}><Cross size={80} /></At>

      <TrapCard s={l(2, 0.02)} out={l(3, 0)} title="D   55">
        <></>
      </TrapCard>
      <T x={960} y={290} s={l(2, 0.15)} out={l(3, 0)} size={80} tex={'9,\\ 18,\\ 27,\\ \\ldots,\\ 495'} />
      <Lab x={960} y={405} s={l(2, 0.25)} out={l(3, 0)} center w={1200} size={52} color={RED}>every multiple of 9</Lab>
      <T x={960} y={520} s={l(2, 0.6)} out={l(3, 0)} size={66} tex={'n = 18:\\ \\ 7^{18} + 2^{18} \\to 1 + 1 = 2 \\ne 19'} />
      <At x={1580} y={640} s={l(2, 0.75)} out={l(3, 0)}><Cross size={80} /></At>

      <TrapCard s={l(3, 0.02)} title="E   83">
        <></>
      </TrapCard>
      <T x={960} y={290} s={l(3, 0.1)} size={80} tex={'3,\\ 9,\\ 15,\\ \\ldots,\\ 495'} />
      <Lab x={960} y={405} s={l(3, 0.2)} center w={1200} size={52} color={RED}>odd multiples of 3</Lab>
      <At x={420} y={540} s={l(3, 0.4)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: C.primarySoft, border: `4px solid ${G13}`, borderRadius: 999, padding: '8px 30px', fontSize: 60, fontWeight: 900 }}>÷ 13 <Tick size={56} /></div>
      </At>
      <At x={960} y={540} s={l(3, 0.62)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(239,67,67,0.12)', border: `4px solid ${RED}`, borderRadius: 999, padding: '8px 30px', fontSize: 60, fontWeight: 900 }}>÷ 19 forgotten <Cross size={56} /></div>
      </At>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s: number }> = ({ s }) => (
  <QCard
    x={190}
    y={190}
    w={1540}
    size={64}
    s={s}
    text={<>For how many <Tex tex="n" size={64} /> with <Tex tex="1 \le n \le 100" size={64} /> is <Tex tex="3^n + 2^n" size={64} /> divisible by <Tex tex="35" size={64} />?</>}
  />
);
const Variant: SceneComponent = ({ scene }) => <VCard s={at(scene, 0, 0.05)} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard
      x={80}
      y={200}
      w={980}
      size={54}
      s={0}
      text={<>For how many <Tex tex="n" size={54} /> with <Tex tex="1 \le n \le 100" size={54} /> is <Tex tex="3^n + 2^n" size={54} /> divisible by <Tex tex="35" size={54} />?</>}
    />
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const V5: Tbl = { x0: 210, cw: 120, y0: 270, pitch: 90, h: 78, size: 52 };
const V7: Tbl = { x0: 890, cw: 120, y0: 270, pitch: 90, h: 78, size: 52 };
const A5 = range(4).map((i) => pw(3, i + 1, 5));
const B5 = range(4).map((i) => pw(2, i + 1, 5));
const A7 = range(6).map((i) => pw(3, i + 1, 7));
const B7 = range(6).map((i) => pw(2, i + 1, 7));
const VarSol: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <T x={1000} y={44} s={l(0, 0.05)} size={64} tex={'35 = \\textcolor{#0cc281}{5} \\times \\textcolor{#7b61ff}{7}'} />
      <Title x={210} y={142} s={l(0, 0.15)} color={G13}>remainders by 5</Title>
      <HdrV t={V5} vals={[1, 2, 3, 4]} s={l(0, 0.15)} />
      <RowLab t={V5} r={0} x={60} w={140} s={l(0, 0.15)} tex="3^n" color={G13} />
      <RowLab t={V5} r={1} x={60} w={140} s={l(0, 0.3)} tex="2^n" />
      <RowLab t={V5} r={2} x={60} w={140} s={l(0, 0.5)} text="sum" color={C.muted} />
      {A5.map((v, i) => <TC key={`a${i}`} t={V5} r={0} i={i} v={v} s={l(0, 0.2 + i * 0.04)} color={G13} />)}
      {B5.map((v, i) => <TC key={`b${i}`} t={V5} r={1} i={i} v={v} s={l(0, 0.34 + i * 0.04)} />)}
      {A5.map((a, i) => {
        const s = a + B5[i];
        const good = s === 5;
        return <TC key={`s${i}`} t={V5} r={2} i={i} v={s} s={l(0, 0.52 + i * 0.07)} bg={good ? OK : 'transparent'} color={good ? '#fff' : C.muted} border={good ? OK : C.line} />;
      })}
      <Lab x={210} y={560} s={l(0, 0.85)} size={56} weight={900} color={G13}>so n is odd</Lab>

      <Title x={890} y={142} s={l(1, 0.05)} color={P19}>remainders by 7</Title>
      <HdrV t={V7} vals={[1, 2, 3, 4, 5, 6]} s={l(1, 0.05)} />
      <RowLab t={V7} r={0} x={740} w={140} s={l(1, 0.05)} tex="3^n" color={P19} />
      <RowLab t={V7} r={1} x={740} w={140} s={l(1, 0.12)} tex="2^n" />
      <RowLab t={V7} r={2} x={740} w={140} s={l(1, 0.2)} text="sum" color={C.muted} />
      {A7.map((v, i) => <TC key={`a${i}`} t={V7} r={0} i={i} v={v} s={l(1, 0.08 + i * 0.03)} color={P19} />)}
      {B7.map((v, i) => <TC key={`b${i}`} t={V7} r={1} i={i} v={v} s={l(1, 0.18 + i * 0.03)} />)}
      {A7.map((a, i) => {
        const s = a + B7[i];
        const good = s === 7;
        return <TC key={`s${i}`} t={V7} r={2} i={i} v={s} s={l(1, 0.3 + i * 0.06)} bg={good ? OK : 'transparent'} color={good ? '#fff' : C.muted} border={good ? OK : C.line} />;
      })}
      <T x={890} y={560} s={l(1, 0.78)} size={60} center={false} tex={'n = 3,\\ 9,\\ 15,\\ \\ldots'} color={P19} />

      <T x={210} y={660} s={l(2, 0.3)} out={l(3, 0)} size={60} center={false} tex={'3,\\ 9,\\ 15,\\ \\ldots \\text{ all odd}'} />
      <At x={960} y={668} s={l(2, 0.5)} out={l(3, 0)}><Tick size={56} /></At>
      <T x={210} y={675} s={l(3, 0.15)} size={62} center={false} tex={'\\dfrac{99 - 3}{6} = 16\\text{ jumps}'} />
      <Chime start={l(3, 0.8)} />
      <VarBadge x={1440} y={660} s={l(3, 0.8)} />
    </>
  );
};
const VarBadge: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 190, height: 190, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      17
    </div>
  );
};

// ---------- recap ----------
const Ring: React.FC<{ cx: number; cy: number; n: number; color: string; s: number; label: string; big: string }> = ({ cx, cy, n, color, s, label, big }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <circle cx={cx} cy={cy} r={125} fill="none" stroke={C.line} strokeWidth={8} opacity={ease(f, s, 10)} />
        {range(n).map((i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          return <circle key={i} cx={cx + 125 * Math.cos(a)} cy={cy + 125 * Math.sin(a)} r={n === 12 ? 14 : 11} fill={color} opacity={ease(f, s + 6 + i * 2, 6)} />;
        })}
      </Stage>
      <Lab x={cx} y={cy - 46} s={s + 10} center w={200} size={92} weight={900} color={color}>{big}</Lab>
      <Lab x={cx} y={cy + 150} s={s + 20} center w={520} size={48} weight={900} color={color}>{label}</Lab>
    </>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <div style={{ position: 'absolute', left: 240, top: 130, width: 1440, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', textAlign: 'center', fontSize: 56, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...show(f, l(0, 0.1)) }}>
        Split the divisor into primes.<br />Track remainders, not giant numbers.
      </div>
      <Ring cx={360} cy={540} n={12} color={G13} s={l(1, 0.05)} big="12" label="by 13: every 12" />
      <Ring cx={840} cy={540} n={18} color={P19} s={l(1, 0.25)} label="by 19: every 18" big="18" />
      <Stage>
        <path d="M 1010 540 H 1150 M 1120 510 L 1152 540 L 1120 570" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, l(1, 0.55), 10)} />
      </Stage>
      <T x={1200} y={470} s={l(1, 0.6)} size={80} center={false} tex={'n = 9 + 18m'} />
      <Lab x={1200} y={575} s={l(1, 0.75)} size={56} weight={900} color={G13}>then count</Lab>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-rule': Rule,
  'sol1-13': Sol13,
  'sol1-19': Sol19,
  'sol1-combine': Combine,
  'sol1-count': Count,
  'sol2-13': Sol213,
  'sol2-19': Sol219,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap "too big to compute" + the huge power and the 247 kids grid. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span style={{ color: C.red }}>Too Big</span>, 'to Compute?']}>
    <div style={{ width: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ lineHeight: 1.1, whiteSpace: 'nowrap' }}><Tex tex={'7^{500} + 2^{500}'} size={120} /></div>
      <div style={{ whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900, letterSpacing: 6, color: C.muted, width: 700, marginRight: -250, alignSelf: 'flex-start', marginLeft: 20 }}>{DIGITS.slice(0, 24)}…</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 4 }}>
        <svg width={19 * 17} height={13 * 17} viewBox={`0 0 ${19 * 17} ${13 * 17}`}>
          {range(13).flatMap((j) => range(19).map((i) => <circle key={`${i}-${j}`} cx={8.5 + i * 17} cy={8.5 + j * 17} r={6.5} fill={C.blue} />))}
        </svg>
        <div style={{ fontSize: 96, fontWeight: 900, color: C.blue }}>247</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
