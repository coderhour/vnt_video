import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-multiply-roots-squared-plus-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // the roots / Vieta facts / plus brackets
const GRN = C.primary; // the "squares" facts / minus brackets
const BLU = C.blue;
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const FAINT = '#a9afbd';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; throws when the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One equation that grows: each step replaces the previous one at the same spot. */
const Prog: React.FC<{ x: number; y: number; steps: [number, string][]; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, steps, end = INF, size = 56, color = C.ink, center = false }) => (
  <>
    {steps.map(([t, tex], k) => (
      <Eq key={k} x={x} y={y} tex={tex} start={t} end={k < steps.length - 1 ? steps[k + 1][0] + 3 : end} size={size} color={color} center={center} />
    ))}
  </>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 10), height: 8, borderRadius: 4, background: RED, opacity: fade(f, start, end) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - 22 * Math.cos(ang + a), hy = (a: number) => ey - 22 * Math.sin(ang + a);
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={`${hx(0.5)},${hy(0.5)} ${ex},${ey} ${hx(-0.5)},${hy(-0.5)}`} />}
      </g>
    </Ov>
  );
};

// ---------- the "sealed" chips: r1 ? r2 ? r3 ? (a ? b ? c ? once renamed) ----------
const Lock: React.FC<{ color: string; s?: number }> = ({ color, s = 1 }) => (
  <svg width={34 * s} height={42 * s} viewBox="0 0 34 42" style={{ display: 'block' }}>
    <rect x={3} y={18} width={28} height={22} rx={5} fill={color} />
    <path d="M9 18 V13 a8 8 0 0 1 16 0 V18" stroke={color} strokeWidth={4.5} fill="none" />
  </svg>
);
const Sealed: React.FC<{ tex: string; size?: number; color?: string; rot?: number }> = ({ tex, size = 64, color = VIO, rot = 0 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `5px solid ${color}`, borderRadius: 24, padding: '8px 28px', fontSize: size, fontWeight: 900, color, transform: `rotate(${rot}deg)`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
    <Tex tex={tex} size={size} color={color} />
    <span>?</span>
    <Lock color={color} s={size / 64} />
  </div>
);
const RNAMES = [T`r_1`, T`r_2`, T`r_3`];
const ANAMES = ['a', 'b', 'c'];
const SealedRow: React.FC<{ cx: number; y: number; start: number; names?: string[]; renameAt?: number; wobble?: [number, number]; size?: number; gap?: number; end?: number }> = ({ cx, y, start, names = ANAMES, renameAt = INF, wobble = [INF, INF], size = 64, gap = 40, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const wp = Math.max(0, Math.min(1, (f - wobble[0]) / Math.max(1, wobble[1] - wobble[0])));
  const rot = Math.sin(wp * Math.PI * 6) * 6 * Math.sin(wp * Math.PI);
  const nm = f >= renameAt ? ANAMES : names;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)' }}>
      <div style={{ display: 'flex', gap, ...fadeUp(f, start, 12), opacity: fade(f, start, end) }}>
        {nm.map((l, i) => <Sealed key={i} tex={l} size={size} rot={rot * (i % 2 ? -1 : 1)} />)}
      </div>
    </div>
  );
};

// ---------- maths strings ----------
const CUBIC = T`x^3-2x^2+3x-5`;
const CUBIC2 = T`x^3-x^2+2x-3`;
const TARGET_R = T`(r_1^2+1)(r_2^2+1)(r_3^2+1)`;
const TARGET = T`(a^2+1)(b^2+1)(c^2+1)`;
const PAIRS_EXPR = T`a^2b^2+b^2c^2+c^2a^2`;
const COEF_CUBIC = T`x^3\;\textcolor{#7b61ff}{\boxed{-2}}\,x^2\;\textcolor{#7b61ff}{\boxed{+3}}\,x\;\textcolor{#7b61ff}{\boxed{-5}}`;

const CH_NUM = ['13', '17', '18', '25', '29'];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; ok?: number; size?: number }> = ({ x, y, show, lit = -1, ok = -1, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH_NUM.map((c, i) => {
        const on = i === lit, good = i === ok;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: good ? OK : on ? GRN : C.card, color: good || on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: good || on ? '#fff' : MUT, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {good && <span style={{ marginLeft: 14, fontSize: 56 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The full question card: prompt, cubic, product, choices. */
const QCard: React.FC<{ x: number; y: number; w: number; h: number; t: number; promptSize?: number; targetSize?: number; targetY: number; choicesY: number; hlCubic?: number; hlTarget?: number; lit?: number; chT: (i: number) => number }> = ({
  x, y, w, h, t, promptSize = 48, targetSize = 68, targetY, choicesY, hlCubic = INF, hlTarget = INF, lit = -1, chT,
}) => {
  const f = useCurrentFrame();
  const hc = ease(f, hlCubic, 16), ht = ease(f, hlTarget, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 28, width: w - 80, fontSize: promptSize, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, t + 4, 12) }}>
        Let <Tex tex={T`r_1,\,r_2,\,r_3`} size={promptSize + 2} /> be the three roots of the polynomial{' '}
        <span style={{ backgroundImage: `linear-gradient(${C.violetSoft}, ${C.violetSoft})`, backgroundSize: `${hc * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px', whiteSpace: 'nowrap' }}>
          <Tex tex={T`P(x)=${CUBIC}`} size={promptSize + 2} />
        </span>
        . What is
      </div>
      <div style={{ position: 'absolute', left: x + w / 2, top: targetY, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <div style={{ padding: '6px 26px', borderRadius: 24, border: `5px solid rgba(123,97,255,${ht})`, background: ht > 0 ? `rgba(123,97,255,${0.08 * ht})` : 'transparent', ...fadeUp(f, t + 8, 12) }}>
          <Tex tex={`${TARGET_R}\\,?`} size={targetSize} />
        </div>
      </div>
      <ChoiceRow x={x + 40} y={choicesY} show={chT} lit={lit} />
    </>
  );
};

// ---------- facts panel ----------
const PX = 1230, PW = 620;
const VY = [186, 252, 318]; // the three Vieta rows
const VRow: React.FC<{ y: number; lhs: string; val: string; start: number; valAt: number; end: number }> = ({ y, lhs, val, start, valAt, end }) => (
  <>
    <Eq x={PX + 28} y={y} tex={`${lhs}=\\,?`} start={start} end={valAt + 3} size={52} color={VIO} />
    <Eq x={PX + 28} y={y} tex={`${lhs}=${val}`} start={valAt} end={end} size={52} color={VIO} />
  </>
);
const SlotVal: React.FC<{ x: number; y: number; val: string; start: number; size?: number }> = ({ x, y, val, start, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', background: GRN, color: '#fff', borderRadius: 14, padding: '0 18px', whiteSpace: 'nowrap' }}>
      <Tex tex={val} size={size} color="#fff" />
    </div>
  );
};
/** Facts panel: Vieta rows + (later) the three facts for the squares. `v` / `s` are shown from the given frames. */
const Facts: React.FC<{ start: number; end?: number; v: string[]; vT: number[]; sShow: number; s: string[]; sT: number[] }> = ({ start, end = INF, v, vT, sShow, s, sT }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: fade(f, start, end) }}>
      <div style={{ position: 'absolute', left: PX, top: 118, width: PW, height: 722, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: PX + 28, top: 124, fontSize: 48, fontWeight: 900, color: VIO }}>From the equation</div>
      <VRow y={VY[0]} lhs={T`a+b+c`} val={v[0]} start={Math.min(vT[0], start)} valAt={vT[0]} end={INF} />
      <VRow y={VY[1]} lhs={T`ab+bc+ca`} val={v[1]} start={Math.min(vT[1], start)} valAt={vT[1]} end={INF} />
      <VRow y={VY[2]} lhs={T`abc`} val={v[2]} start={Math.min(vT[2], start)} valAt={vT[2]} end={INF} />
      {f >= sShow - 1 && <div style={{ position: 'absolute', left: PX + 28, top: 394, fontSize: 48, fontWeight: 900, color: GRN, ...fadeUp(f, sShow, 12) }}>For the squares</div>}
      {f >= sShow - 1 && (
        <>
          <div style={{ position: 'absolute', left: PX + 28, top: 462, whiteSpace: 'nowrap', ...fadeUp(f, sShow, 12) }}><Tex tex={T`a^2+b^2+c^2=`} size={52} color={GRN} />{f < sT[0] && <span style={{ fontSize: 52, fontWeight: 900, color: MUT }}> ?</span>}</div>
          <SlotVal x={PX + 425} y={462} val={s[0]} start={sT[0]} />
          <div style={{ position: 'absolute', left: PX + 28, top: 546, whiteSpace: 'nowrap', ...fadeUp(f, sShow, 12) }}><Tex tex={`${PAIRS_EXPR}=`} size={52} color={GRN} /></div>
          <SlotVal x={PX + 28} y={626} val={s[1]} start={sT[1]} />
          {f < sT[1] && <div style={{ position: 'absolute', left: PX + 28, top: 626, fontSize: 52, fontWeight: 900, color: MUT, ...fadeUp(f, sShow, 12) }}>?</div>}
          <div style={{ position: 'absolute', left: PX + 28, top: 736, whiteSpace: 'nowrap', ...fadeUp(f, sShow, 12) }}><Tex tex={T`a^2b^2c^2=`} size={52} color={GRN} />{f < sT[2] && <span style={{ fontSize: 52, fontWeight: 900, color: MUT }}> ?</span>}</div>
          <SlotVal x={PX + 270} y={736} val={s[2]} start={sT[2]} />
        </>
      )}
    </div>
  );
};

// ---------- intro / variant hook ----------
const Hook: React.FC<{ cx: number; cubicY: number; cubic: string; names: string[]; chipsY: number; target: string; targetY: number; start: number; wobble: [number, number]; targetAt: number; size?: number }> = ({ cx, cubicY, cubic, names, chipsY, target, targetY, start, wobble, targetAt, size = 72 }) => {
  const f = useCurrentFrame();
  const p = ease(f, targetAt, 18);
  return (
    <>
      <div style={{ position: 'absolute', left: cx, top: cubicY, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><div style={fadeUp(f, start, 10)}><Tex tex={cubic} size={size} /></div></div>
      <SealedRow cx={cx} y={chipsY} start={start + 2} names={names} wobble={wobble} size={size > 70 ? 64 : 56} />
      {p > 0 && (
        <div style={{ position: 'absolute', left: cx, top: targetY + (1 - p) * 90, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: p }}>
          <Tex tex={target} size={size > 70 ? 72 : 60} />
        </div>
      )}
    </>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return <Hook cx={960} cubicY={250} cubic={CUBIC} names={RNAMES} chipsY={400} target={TARGET_R} targetY={590} start={0} wobble={[S(0, 0.55), S(0, 0.9)]} targetAt={wf(scene, 1, 'multiply')} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const chT = (i: number) => S(0, 0.02 + i * 0.01);
  const rd = [wf(scene, 3, 'thirteen'), wf(scene, 3, 'seventeen'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty five'), wf(scene, 3, 'twenty nine')];
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= rd[i] && f < (i < 4 ? rd[i + 1] : S(4, 0)))[0] ?? -1;
  return <QCard x={60} y={110} w={1800} h={730} t={0} targetY={330} choicesY={620} targetSize={72} hlCubic={wf(scene, 1, 'x cubed')} hlTarget={wf(scene, 2, 'what')} lit={lit} chT={chT} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const flip = wf(scene, 0, 'a');
  const xs = [380, 800, 1280];
  const terms = [T`a`, T`a^2`, T`a^2+1`];
  const tt = [wf(scene, 1, 'each'), wf(scene, 1, 'square'), wf(scene, 1, 'add')];
  const cards = [
    { x: 180, tex: 'a messy decimal', c: GRN, t: wf(scene, 2, 'messy') },
    { x: 700, tex: 'complex', c: VIO, t: wf(scene, 2, 'other') },
    { x: 1220, tex: 'complex', c: VIO, t: wf(scene, 2, 'complex') },
  ];
  return (
    <>
      {/* L0 : the chips are renamed, the product too */}
      <Win from={0} to={S(1, 0) + 6}>
        <SealedRow cx={960} y={170} start={0} names={RNAMES} renameAt={flip} />
        <Eq x={960} y={400} tex={TARGET_R} start={0} end={flip + 4} size={80} center />
        <Eq x={960} y={400} tex={TARGET} start={flip} size={80} center />
      </Win>
      {/* L1 : one bracket, then all three */}
      <Win from={S(1, 0) - 2} to={S(2, 0) + 6}>
        {terms.map((t, i) => (
          <Eq key={i} x={xs[i]} y={230} tex={t} start={tt[i]} size={96} center color={i === 2 ? VIO : C.ink} />
        ))}
        {[0, 1].map((i) => (
          <Arrow key={i} x1={xs[i] + (i === 0 ? 60 : 90)} y1={305} x2={xs[i + 1] - (i === 0 ? 80 : 185)} y2={305} start={tt[i + 1]} color={MUT} />
        ))}
        <Label x={xs[0]} y={370} start={tt[0]} size={48} color={MUT} center>a root</Label>
        <Label x={xs[1]} y={370} start={tt[1]} size={48} color={MUT} center>square it</Label>
        <Label x={xs[2]} y={370} start={tt[2]} size={48} color={MUT} center>add one</Label>
        <Chip x={960} y={500} start={wf(scene, 1, 'multiply')} color={GRN} size={56} center>multiply all three</Chip>
      </Win>
      {/* L2 : the roots are not nice */}
      <Win from={S(2, 0) - 2} to={S(3, 0) + 6}>
        {cards.map((c, i) => (
          <Box key={i} x={c.x} y={240} w={500} h={170} start={c.t} color={c.c} width={5}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: c.c, textAlign: 'center' }}>{c.tex}</div>
          </Box>
        ))}
        <Label x={960} y={480} start={wf(scene, 2, 'hunt')} size={52} color={MUT} center>no need to hunt for them</Label>
      </Win>
      {/* L3 : only the coefficients */}
      <Win from={S(3, 0) - 2}>
        <Eq x={960} y={230} tex={COEF_CUBIC} start={S(3, 0)} size={92} center />
        <Chip x={960} y={450} start={wf(scene, 3, 'numbers')} color={VIO} size={56} center>only the numbers in the equation</Chip>
      </Win>
      {f >= 0 && <ChoiceRow x={518} y={700} show={() => -30} size={52} />}
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1180} h={730} t={-30} promptSize={48} targetY={420} choicesY={650} targetSize={60} chT={() => -30} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: Vieta ----------
const Sol1Vieta: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const rows = [
    { y: 300, tex: T`\textcolor{#7b61ff}{-2}\,x^2`, lhs: T`a+b+c`, val: '2', note: 'opposite of −2', t: wf(scene, 1, 'a'), tv: wf(scene, 1, 'is two', 1), tn: wf(scene, 1, 'opposite') },
    { y: 430, tex: T`\textcolor{#7b61ff}{+3}\,x`, lhs: T`ab+bc+ca`, val: '3', note: 'the x coefficient', t: wf(scene, 2, 'a b', 0, 0), tv: wf(scene, 2, 'add to three', 2), tn: wf(scene, 2, 'add') },
    { y: 560, tex: T`\textcolor{#7b61ff}{-5}`, lhs: T`abc`, val: '5', note: 'opposite of −5', t: wf(scene, 3, 'a b c'), tv: wf(scene, 3, 'is five', 1), tn: wf(scene, 3, 'opposite') },
  ];
  const li = [1, 2, 3];
  return (
    <>
      <Eq x={80} y={125} tex={COEF_CUBIC} start={4} size={72} />
      <div style={{ position: 'absolute', left: PX, top: 118, width: PW, height: 722, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, S(0, 0.3), 12) }} />
      <Label x={PX + 28} y={128} start={S(0, 0.35)} size={48} color={VIO} weight={900}>From the equation</Label>
      {rows.map((r, i) => (
        <div key={i}>
          <Eq x={110} y={r.y} tex={r.tex} start={S(li[i], 0.1)} size={72} />
          <Arrow x1={800} y1={r.y + 50} x2={PX + 2} y2={VY[i] + 36} start={r.tv} color={VIO} />
          <Label x={370} y={r.y + 20} start={r.tn} size={48} color={MUT}>{r.note}</Label>
          <VRow y={VY[i]} lhs={r.lhs} val={r.val} start={r.t} valAt={r.tv} end={INF} />
        </div>
      ))}
    </>
  );
};

// ---------- solution 1: squares ----------
const Sol1Squares: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const X = 80;
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  return (
    <>
      <Facts start={0} v={['2', '3', '5']} vT={[-99, -99, -99]} sShow={w(0, 'find')} s={['-2', '-11', '25']} sT={[w(2, 'minus two'), w(6, 'is minus'), w(7, 'twenty')]} />
      {/* L0 */}
      <Win from={0} to={S(1, 0) + 4}>
        <Eq x={X} y={200} tex={T`a^2,\quad b^2,\quad c^2`} start={w(0, 'squares')} size={88} color={GRN} />
        <Label x={X} y={340} start={w(0, 'same')} size={48} color={MUT}>the same three facts, for the squares</Label>
      </Win>
      {/* L1 */}
      <Eq x={X} y={170} tex={T`(a+b+c)^2=(a^2+b^2+c^2)`} start={w(1, 'a')} end={S(2, 0) + 4} size={56} />
      <Eq x={X + 160} y={270} tex={T`+\,2(ab+bc+ca)`} start={w(1, 'plus two')} end={S(2, 0) + 4} size={56} />
      {/* L2 */}
      <Eq x={X} y={170} tex={T`4=(a^2+b^2+c^2)+2\cdot3`} start={w(2, 'four')} end={w(2, 'six') + 3} size={56} />
      <Eq x={X} y={170} tex={T`4=(a^2+b^2+c^2)+6`} start={w(2, 'six')} end={S(4, 0) + 4} size={56} />
      <Eq x={X} y={330} tex={T`a^2+b^2+c^2=-2`} start={w(2, 'minus two')} end={S(4, 0) + 4} size={64} color={GRN} />
      {/* L3 */}
      <Chip x={X} y={500} start={w(3, 'complex')} end={S(4, 0) + 4} color={GRN} soft size={48}>complex roots can square to negatives</Chip>
      {/* L4 */}
      <Eq x={X} y={210} tex={T`(ab+bc+ca)^2=\textcolor{#0cc281}{${PAIRS_EXPR}}`} start={w(4, 'square the pair')} end={S(5, 0) + 4} size={52} />
      <Eq x={X + 150} y={305} tex={T`+\,2(ab\cdot bc+bc\cdot ca+ca\cdot ab)`} start={w(4, 'each')} end={S(5, 0) + 4} size={52} />
      <Label x={X + 480} y={140} start={w(4, 'square the pair') + 10} end={S(5, 0) + 4} size={48} color={GRN}>the squared pairs ↓</Label>
      <Eq x={X} y={450} tex={T`ab\cdot bc=\textcolor{#7b61ff}{abc}\cdot b`} start={w(4, 'like')} end={S(5, 0) + 4} size={60} />
      <Eq x={X} y={580} tex={T`2(\dots)=2\,\textcolor{#7b61ff}{abc}\,(a+b+c)`} start={w(4, 'is')} end={S(5, 0) + 4} size={60} />
      {/* L5 */}
      <Prog x={X} y={200} size={56} steps={[[w(5, 'nine'), T`9=\text{squared pairs}+2\,abc\,(a+b+c)`], [w(5, 'five'), T`9=\text{squared pairs}+2\cdot5\cdot2`], [w(5, 'twenty'), T`9=\text{squared pairs}+20`]]} end={S(6, 0) + 4} />
      <Eq x={X} y={520} tex={T`\text{squared pairs}=${PAIRS_EXPR}`} start={w(5, 'squared')} end={S(7, 0) + 4} size={52} color={GRN} />
      {/* L6 */}
      <Prog x={X} y={200} size={64} steps={[[w(6, 'nine'), T`9-20`], [w(6, 'is minus'), T`9-20=-11`]]} end={S(7, 0) + 4} color={GRN} />
      <Eq x={X} y={330} tex={T`\text{squared pairs}=-11`} start={w(6, "that's")} end={S(7, 0) + 4} size={60} />
      {/* L7 */}
      <Prog x={X} y={250} size={64} steps={[[w(7, 'last'), T`a^2b^2c^2`], [w(7, 'a b c'), T`a^2b^2c^2=(abc)^2`], [w(7, 'twenty'), T`a^2b^2c^2=(abc)^2=5^2=25`]]} />
    </>
  );
};

// ---------- solution 1: combine ----------
type Pick = { t0: number; t1: number; pat: number[]; col: string };
const GRY = '#8a91a0';
const Brackets: React.FC<{ picks: Pick[] }> = ({ picks }) => {
  const f = useCurrentFrame();
  const cur = picks.filter((p) => f >= p.t0 && f < p.t1)[0];
  const tile = (i: number, sq: boolean, tex: string) => {
    const hit = cur && (cur.pat[i] === 1) === sq;
    const col = cur ? cur.col : MUT;
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 18px', borderRadius: 16, border: `4px solid ${hit ? col : C.line}`, background: hit ? col : '#fff', color: hit ? '#fff' : C.ink, transform: hit ? 'scale(1.1)' : 'scale(1)' }}>
        <Tex tex={tex} size={56} color={hit ? '#fff' : C.ink} />
      </span>
    );
  };
  return (
    <div style={{ position: 'absolute', left: 80, top: 150, display: 'flex', gap: 40, alignItems: 'center', fontSize: 72, fontWeight: 800 }}>
      {['a', 'b', 'c'].map((l, i) => (
        <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>(</span>{tile(i, true, `${l}^2`)}<span style={{ fontSize: 56 }}>+</span>{tile(i, false, '1')}<span>)</span>
        </div>
      ))}
    </div>
  );
};

const Sol1Combine: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const X = 80;
  const fin = S(4, 0);
  const picks: Pick[] = [
    { t0: w(0, 'square'), t1: w(0, 'its one'), pat: [1, 1, 1], col: VIO },
    { t0: w(0, 'its one'), t1: S(1, 0), pat: [0, 0, 0], col: GRY },
    { t0: w(1, 'all three'), t1: S(2, 0), pat: [1, 1, 1], col: VIO },
    { t0: w(2, 'two'), t1: w(2, 'a one'), pat: [1, 1, 0], col: GRN },
    { t0: w(2, 'a one'), t1: w(2, 'gives'), pat: [1, 0, 1], col: GRN },
    { t0: w(2, 'gives'), t1: S(3, 0), pat: [0, 1, 1], col: GRN },
    { t0: w(3, 'square'), t1: w(3, 'two ones'), pat: [1, 0, 0], col: BLU },
    { t0: w(3, 'two ones'), t1: w(3, 'ones'), pat: [0, 1, 0], col: BLU },
    { t0: w(3, 'ones'), t1: w(3, 'three'), pat: [0, 0, 1], col: BLU },
    { t0: w(3, 'three'), t1: S(4, 0), pat: [0, 0, 0], col: GRY },
  ];
  const f = useCurrentFrame();
  const lit = f >= w(4, 'choice') ? 0 : -1;
  return (
    <>
      <Win from={0} to={fin}>
        <Facts start={0} end={fin} v={['2', '3', '5']} vT={[-99, -99, -99]} sShow={-99} s={['-2', '-11', '25']} sT={[-99, -99, -99]} />
        <Brackets picks={picks} />
        <Prog x={X} y={330} size={56} color={VIO} steps={[[w(1, 'a squared'), T`a^2b^2c^2`], [w(1, 'twenty'), T`a^2b^2c^2=25`]]} />
        <Prog x={X} y={430} size={52} color={GRN} steps={[[w(2, 'the squared'), PAIRS_EXPR], [w(2, 'minus'), `${PAIRS_EXPR}=-11`]]} />
        <Prog x={X} y={530} size={56} color={BLU} steps={[[w(3, 'the squares'), T`a^2+b^2+c^2`], [w(3, 'minus two'), T`a^2+b^2+c^2=-2`]]} />
        <Prog x={X} y={630} size={56} color={GRY} steps={[[w(3, 'three'), T`1\cdot1\cdot1`], [w(3, 'give one'), T`1\cdot1\cdot1=1`]]} />
      </Win>
      <Win from={fin - 4}>
        <Prog x={960} y={170} size={120} center color={OK} steps={[[w(4, 'twenty'), T`25-11-2+1=\,?`], [w(4, 'thirteen'), T`25-11-2+1=13`]]} />
        <div style={{ position: 'absolute', left: 0, top: 0 }}>
          <ChoiceRow x={450} y={560} show={() => -30} ok={lit} size={64} />
        </div>
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: plug in i ----------
const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, n = 0, skip = 0) => wf(scene, i, p, skip, 0, n);
  const X = 80;
  const early = S(8, 0) + 4;
  const R1 = T`(a-i)(b-i)(c-i)`, R2 = T`(a+i)(b+i)(c+i)`;
  const tc = [w(9, 'minus', 0), w(9, 'plus two'), w(9, 'three i'), w(9, 'minus five')]; // P(i) column
  const tc2 = [w(10, 'flip'), w(10, 'flip') + 8, w(10, 'flip') + 16, w(10, 'flip') + 24]; // P(-i) column
  const CX1 = 560, CX2 = 1180;
  const terms = [T`x^3`, T`-2x^2`, T`3x`, T`-5`];
  const v1 = [T`-i`, T`-2\cdot(-1)=+2`, T`3i`, T`-5`];
  const v2 = [T`+i`, T`+2`, T`-3i`, T`-5`];
  const flipped = [true, false, true, false];
  return (
    <>
      {/* L0 */}
      <Win from={0} to={S(1, 0) + 4}>
        <Eq x={960} y={300} tex={T`i`} start={w(0, 'number', 0, 1)} end={w(0, 'i', 1) + 3} size={160} center color={VIO} />
        <Eq x={960} y={300} tex={T`i^2`} start={w(0, 'i', 1)} end={w(0, 'minus') + 3} size={160} center color={VIO} />
        <Eq x={960} y={300} tex={T`i^2=-1`} start={w(0, 'minus')} size={160} center color={VIO} />
      </Win>
      {/* L1 */}
      <Eq x={X} y={200} tex={T`(a-i)(a+i)`} start={w(1, 'a minus i')} end={S(2, 0) + 4} size={80} />
      <Eq x={X + 20} y={330} tex={T`=a^2-i^2`} start={w(1, 'a squared')} end={S(2, 0) + 4} size={80} />
      <Eq x={X + 20} y={460} tex={T`=a^2+1`} start={w(1, 'a squared plus')} end={S(2, 0) + 4} size={80} color={OK} />
      {/* L2-L7 : two rows of three brackets */}
      <Eq x={X} y={190} tex={TARGET} start={S(2, 0)} end={w(2, 'three minus') + 3} size={64} />
      <Prog x={X} y={190} size={64} color={GRN} steps={[[w(2, 'three minus'), R1], [w(5, 'negative'), `${R1}=-P(i)`]]} end={early} />
      <Prog x={X} y={300} size={64} color={VIO} steps={[[w(2, 'and three', 0, 1), R2], [w(6, 'negative'), `${R2}=-P(-i)`]]} end={early} />
      <Label x={1020} y={205} start={w(2, 'three minus')} end={w(5, 'negative')} size={48} color={GRN}>3 minus brackets</Label>
      <Label x={1020} y={315} start={w(2, 'and three', 0, 1)} end={w(6, 'negative')} size={48} color={VIO}>3 plus brackets</Label>
      <Prog x={X} y={410} size={64} steps={[[w(3, 'p'), T`P(x)=`], [w(3, 'x minus a'), T`P(x)=(x-a)`], [w(3, 'x minus b'), T`P(x)=(x-a)(x-b)`], [w(3, 'x minus c'), T`P(x)=(x-a)(x-b)(x-c)`]]} end={early} />
      <Eq x={X} y={520} tex={T`P(i)=(i-a)(i-b)(i-c)`} start={w(4, 'equals')} end={early} size={64} />
      <Eq x={X} y={630} tex={T`i-a=-(a-i)`} start={w(4, 'i minus a')} end={early} size={64} color={GRN} />
      <Eq x={X} y={740} tex={T`(-)(-)(-)=-`} start={w(5, 'three')} end={w(7, 'those') + 3} size={64} color={RED} />
      <Prog x={X} y={740} size={60} steps={[[w(7, 'those'), T`(-P(i))(-P(-i))`], [w(7, 'p of i'), T`(-P(i))(-P(-i))=P(i)\cdot P(-i)`]]} end={early} />
      {/* L8 : i^3 */}
      <Win from={S(8, 0) - 2} to={S(9, 0) + 4}>
        <Prog x={960} y={300} size={120} center steps={[[w(8, 'i cubed'), T`i^3`], [w(8, 'i squared'), T`i^3=i^2\cdot i`], [w(8, 'minus'), T`i^3=i^2\cdot i=-i`]]} />
      </Win>
      {/* L9-L10 : the term table */}
      <Win from={S(9, 0) - 2} to={S(11, 0) + 4}>
        <Label x={X} y={125} start={S(9, 0)} size={48} color={MUT}>term</Label>
        <Label x={CX1} y={125} start={S(9, 0)} size={48} color={GRN}>x = i</Label>
        <Label x={CX2} y={125} start={S(10, 0)} size={48} color={VIO}>x = −i</Label>
        {terms.map((t, k) => (
          <div key={k}>
            <Eq x={X} y={215 + k * 110} tex={t} start={S(9, 0)} size={60} />
            <Eq x={CX1} y={215 + k * 110} tex={v1[k]} start={tc[k]} size={60} color={GRN} />
            <Eq x={CX2} y={215 + k * 110} tex={v2[k]} start={tc2[k]} size={60} color={flipped[k] ? RED : MUT} />
          </div>
        ))}
        <Eq x={CX1} y={690} tex={T`P(i)=-3+2i`} start={w(9, "that's")} size={64} color={GRN} />
        <Prog x={CX2} y={690} size={64} color={VIO} steps={[[w(10, 'minus three'), T`P(-i)=-3`], [w(10, 'minus two'), T`P(-i)=-3-2i`]]} />
      </Win>
      {/* L11 */}
      <Win from={S(11, 0) - 2} to={w(12, 'every')}>
        <Eq x={X} y={170} tex={T`(-3+2i)(-3-2i)`} start={w(11, 'minus')} size={80} />
        <Eq x={X + 20} y={290} tex={T`=(-3)^2-(2i)^2`} start={w(11, 'squared')} size={80} />
        <Eq x={X + 20} y={410} tex={T`=9-(-4)`} start={w(11, 'is nine')} size={80} />
        <Prog x={X + 20} y={530} size={80} steps={[[w(11, 'plus'), T`=9+4`], [w(11, 'thirteen'), T`=9+4=13`]]} color={OK} />
        <Badge x={1500} y={440} value="13" start={w(11, 'thirteen')} r={130} />
      </Win>
      <Chime start={lineEnd(scene, 11)} />
      {/* L12 */}
      <Win from={w(12, 'every') - 2}>
        <Eq x={960} y={230} tex={TARGET} start={w(12, 'every')} size={96} center />
        <Box x={190} y={450} w={1540} h={190} start={w(12, 'you')} color={VIO} fill="#fff" />
        <div style={{ position: 'absolute', left: 190, top: 450, width: 1540, height: 190, padding: '0 50px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: VIO, textAlign: 'center', lineHeight: 1.2, opacity: ease(useCurrentFrame(), w(12, 'you') + 5, 12) }}>
          every bracket is a square + 1 → try the number i
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; letter: string; tex: string; good: string; start: number; end: number }> = ({ y, letter, tex, good, start, end }) => (
  <Box x={600} y={y} w={1250} h={150} start={start} end={end} color={RED} width={5}>
    <div style={{ position: 'absolute', left: 24, right: 24, top: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 56, fontWeight: 900, color: RED, width: 50 }}>{letter}</span>
      <Tex tex={tex} size={52} />
      <span style={{ fontSize: 64, fontWeight: 900, color: RED }}>✗</span>
      <span style={{ marginLeft: 'auto' }}><Tex tex={good} size={48} color={FAINT} /></span>
    </div>
  </Box>
);
/** Dashed red frame round a table row that was left out. */
const Forgot: React.FC<{ y: number; start: number; end: number }> = ({ y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 44, top: y, width: 430, height: 96, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 18, opacity: fade(f, start, end) }} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string) => wf(scene, i, p);
  const cards = S(5, 0);
  const rows = [T`x^3\;\to\;-i`, T`-2x^2\;\to\;+2`, T`3x\;\to\;+3i`, T`-5\;\to\;-5`];
  const tbl = w(1, 'plugging');
  const flipI = w(3, 'i');
  const forgot = [w(2, 'forgetting'), w(4, 'forgets')];
  return (
    <>
      <TrapCard y={130} letter="B" tex={T`25-11+2+1=17`} good={T`25-11-2+1`} start={w(0, 'b')} end={cards + 4} />
      <TrapCard y={310} letter="C" tex={T`-3+3i\to9+9=18`} good={T`-3+2i`} start={w(2, 'c')} end={cards + 4} />
      <TrapCard y={490} letter="D" tex={T`-3+4i\to9+16=25`} good={T`-3+2i`} start={w(3, 'd')} end={cards + 4} />
      <TrapCard y={670} letter="E" tex={T`-5+2i\to25+4=29`} good={T`-3+2i`} start={w(4, 'e')} end={cards + 4} />
      {/* the term table from solution 2 */}
      <Label x={60} y={125} start={tbl} end={cards + 4} size={48} color={MUT}>plug in i</Label>
      {rows.map((r, k) => {
        const slipD = k === 0 && f >= flipI && f < w(4, 'e'); // choice D: the wrong +i sits in the row, then gets struck
        const left = (k === 0 && f >= forgot[0] && f < w(3, 'd')) || (k === 1 && f >= forgot[1]); // choices C, E: the forgotten term
        return <Eq key={k} x={60} y={215 + k * 120} tex={slipD ? T`x^3\;\to\;\textcolor{#ef4343}{+i}` : r} start={tbl + k * 4} end={cards + 4} size={56} color={left ? FAINT : C.ink} />;
      })}
      <Forgot y={205} start={forgot[0]} end={w(3, 'd')} />
      <Forgot y={325} start={forgot[1]} end={cards + 4} />
      <Strike x={262} y={252} w={96} start={w(3, 'then')} end={w(4, 'e')} />
      <Eq x={60} y={760} tex={T`i^3=-i`} start={w(3, 'then')} end={cards + 4} size={56} color={OK} />
      {/* L5 */}
      <Win from={cards}>
        <Eq x={960} y={330} tex={T`-i\;+2\;+3i\;-5`} start={cards + 4} size={120} center color={OK} />
        <Label x={960} y={540} start={w(5, 'terms')} size={56} color={MUT} center>all four terms of P, first</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Hook cx={960} cubicY={250} cubic={CUBIC2} names={ANAMES} chipsY={400} target={TARGET} targetY={590} start={0} wobble={[INF, INF]} targetAt={wf(scene, 1, 'a')} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Hook cx={560} cubicY={250} cubic={CUBIC2} names={ANAMES} chipsY={400} target={TARGET} targetY={590} start={-30} wobble={[INF, INF]} targetAt={-30} size={64} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, 0, 0, n);
  const X = 80;
  return (
    <>
      <Facts start={0} v={['1', '2', '3']} vT={[wf(scene, 0, 'is one', 1), wf(scene, 0, 'to two', 1), wf(scene, 0, 'is three', 1)]} sShow={S(1, 0)} s={['-3', '-2', '9']} sT={[wf(scene, 1, 'minus three', 1), wf(scene, 1, 'minus two', 1), w(2, 'nine')]} />
      <Eq x={X} y={130} tex={CUBIC2} start={4} size={56} color={MUT} />
      <Prog x={X} y={230} size={56} steps={[[w(1, 'sum'), T`a^2+b^2+c^2=1^2-2\cdot2`], [w(1, 'four'), T`a^2+b^2+c^2=1-4`], [w(1, 'minus three'), T`a^2+b^2+c^2=1-4=-3`]]} />
      <Prog x={X} y={350} size={52} steps={[[w(1, 'squared pairs'), `${PAIRS_EXPR}=2^2-2\\cdot3\\cdot1`], [w(1, 'four', 1), `${PAIRS_EXPR}=4-6`], [w(1, 'minus two'), `${PAIRS_EXPR}=4-6=-2`]]} />
      <Prog x={X} y={470} size={60} steps={[[w(2, 'last'), T`a^2b^2c^2=(abc)^2`], [w(2, 'three squared'), T`a^2b^2c^2=(abc)^2=3^2`], [w(2, 'nine'), T`a^2b^2c^2=(abc)^2=3^2=9`]]} />
      <Win from={S(3, 0)}>
        <div style={{ position: 'absolute', left: 30, top: 100, width: 1190, height: 770, background: C.bg }} />
        <Prog x={620} y={200} size={110} center steps={[[w(3, 'nine'), T`9-2-3+1`], [w(3, 'five'), T`9-2-3+1=5`]]} />
        <Badge x={620} y={620} value="5" start={w(3, 'five')} r={120} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Win from={0} to={S(2, 0) + 12}>
        <Eq x={960} y={150} tex={T`a^2b^2c^2+(${PAIRS_EXPR})+(a^2+b^2+c^2)+1`} start={w(0, 'multiply')} size={60} center />
        <Label x={960} y={290} start={w(0, 'only')} size={52} color={VIO} center>built only from the three numbers Vieta gave us</Label>
        {[T`a+b+c`, T`ab+bc+ca`, T`abc`].map((t, i) => (
          <Chip key={i} x={[420, 960, 1450][i]} y={400} start={w(0, 'three') + i * 8} color={VIO} soft size={56} center><Tex tex={t} size={56} color={VIO} /></Chip>
        ))}
        <SealedRow cx={960} y={600} start={S(1, 0)} />
        <Label x={960} y={760} start={w(1, 'roots')} size={52} color={MUT} center>the roots stay locked</Label>
      </Win>
      <SignOff start={S(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-vieta': Sol1Vieta,
  'sol1-squares': Sol1Squares,
  'sol1-combine': Sol1Combine,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three sealed roots over the three brackets. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Keys', 'Not', <span key="u" style={{ color: RED }}>Needed</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
        {ANAMES.map((l) => <Sealed key={l} tex={l} size={44} />)}
      </div>
      <Tex tex={T`(a^2+1)`} size={100} />
      <Tex tex={T`\times(b^2+1)`} size={100} />
      <Tex tex={T`\times(c^2+1)`} size={100} />
    </div>
  </ThumbFrame>
);

export type { Scene };
