import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-fruit-receipt-function';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // f(x), the apple
const VIO = C.violet; // f(1-x), the banana
const AMB = C.amber;
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';

// ---------- tex helpers ----------
const cl = (c: string, s: string) => String.raw`{\color{${c}}${s}}`;
const g = (s: string) => cl(GRN, s);
const p = (s: string) => cl(VIO, s);
const RULE = String.raw`${g('f(x)')}+${p('2f(1-x)')}=3x^2`;

// ---------- layout helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 14}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean; t?: number; out?: number }> = ({ x, y, tex, size = 60, color = INK, center, t = -30, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </H>
);
/** a row that swaps (cross-fades) from `a` to `b` at frame `sw` */
const Sw: React.FC<{ x: number; y: number; a: string; b: string; sw: number; size?: number; center?: boolean; t?: number }> = ({ x, y, a, b, sw, size = 56, center, t = -30 }) => (
  <>
    <Tx x={x} y={y} tex={a} size={size} center={center} t={t} out={sw} />
    <Tx x={x} y={y} tex={b} size={size} center={center} t={sw} />
  </>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w?: number; h?: number; children: React.ReactNode; border?: string; t?: number; out?: number; center?: boolean; pad?: string }> = ({ x, y, w, h, children, border, t = -30, out, center, pad = '16px 30px' }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: pad, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: center ? 'center' : 'flex-start', whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Chip: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = OK, size = 80, center, children }) => {
  const f = useCurrentFrame();
  const q = Math.max(0, pop(f, t));
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  return f < t ? null : (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}scale(${q})`, background: color, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>{children}</div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

// ---------- choices ----------
const CHOICES = ['0', '2', '4', '6', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; hiT?: number }> = ({ x, y, size = 64, start = () => -30, hi, hiT = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CHOICES.map((c, i) => {
        const q = ease(f, start(i), 10);
        const on = hi === i && f >= hiT;
        return (
          <div key={i} style={{ opacity: q, transform: `translateY(${(1 - q) * 14}px) scale(${on ? 1.08 : 1})`, background: on ? OK : C.card, color: on ? '#fff' : INK, borderRadius: 20, padding: '10px 32px', fontSize: size, fontWeight: 800, boxShadow: SHADOW, display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on ? '#fff' : INK} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- fruit and receipts ----------
const Fruit: React.FC<{ k: 'a' | 'b'; x: number; y: number; s: number }> = ({ k, x, y, s }) =>
  k === 'a' ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={0} r={34} fill={GRN} />
      <path d="M0 -32 Q 4 -48 14 -54" stroke="#5a3b1e" strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={16} cy={-44} rx={15} ry={7} fill="#6fe0ae" transform="rotate(-25 16 -44)" />
    </g>
  ) : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-40 -14 Q -10 40 42 8 Q 50 4 46 -8 Q 8 22 -34 -28 Z" fill={VIO} stroke="#5a44d6" strokeWidth={3} strokeLinejoin="round" />
    </g>
  );

const Receipt: React.FC<{
  x: number;
  y: number;
  apples: number;
  bananas: number;
  total: string;
  t?: number;
  out?: number;
  itemT?: (i: number) => number;
  totalT?: number;
  q?: [number, number?];
  strike?: number;
  tag?: [number, string];
}> = ({ x, y, apples, bananas, total, t = -30, out, itemT = () => -30, totalT = -30, q, strike, tag }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const n = apples + bananas;
  const sp = Math.min(110, 560 / n);
  const x0 = 310 - (sp * (n - 1)) / 2;
  const sc = Math.min(1, sp / 100);
  const items = Array.from({ length: n }, (_, i) => ({ k: (i < apples ? 'a' : 'b') as 'a' | 'b', cx: x0 + i * sp }));
  const bx = items.filter((it) => it.k === 'b');
  const sk = strike === undefined ? 0 : ease(f, strike, 14);
  const qq = q && f >= q[0] && (q[1] === undefined || f < q[1]) ? 1 : 0;
  const tp = Math.max(0, pop(f, totalT));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 620, height: 300, opacity: o, background: '#fff', borderRadius: 18, border: '3px solid #e3e6ee', boxShadow: SHADOW, boxSizing: 'border-box' }}>
      <svg width={620} height={300} style={{ position: 'absolute', left: -3, top: -3 }}>
        <path d="M30 220 L590 220" stroke="#c9cedb" strokeWidth={4} strokeDasharray="12 10" />
        {items.map((it, i) => {
          const d = Math.max(0, pop(f, itemT(i)));
          return d > 0 ? <Fruit key={i} k={it.k} x={it.cx} y={135} s={sc * d} /> : null;
        })}
        {bx.length > 0 && sk > 0 && <path d={`M${bx[0].cx - 48} ${130} L${bx[0].cx - 48 + (bx[bx.length - 1].cx + 54 - (bx[0].cx - 48)) * sk} ${130}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />}
      </svg>
      {qq > 0 &&
        items.map((it, i) => (
          <div key={i} style={{ position: 'absolute', left: it.cx - 33, top: 4, width: 60, textAlign: 'center', fontSize: 52, fontWeight: 900, color: it.k === 'a' ? GRN : VIO }}>
            ?
          </div>
        ))}
      <div style={{ position: 'absolute', left: 40, top: 238, fontSize: 36, fontWeight: 800, color: C.muted }}>TOTAL</div>
      <div style={{ position: 'absolute', right: 40, top: 226, fontSize: 60, lineHeight: 1, fontWeight: 900, transform: `scale(${tp})`, transformOrigin: 'right center' }}>{total}</div>
      {tag && f >= tag[0] && (
        <div style={{ position: 'absolute', right: 10, top: -34, background: VIO, color: '#fff', borderRadius: 999, padding: '0 26px', fontSize: 50, fontWeight: 900, transform: `scale(${Math.max(0, pop(f, tag[0]))})` }}>{tag[1]}</div>
      )}
    </div>
  );
};

// ---------- the parabola y = x^2 - 4x + 2 (same formula as verify.py) ----------
const PX = (x: number) => 420 + 130 * x;
const PY = (y: number) => 620 - 60 * y;
const pf = (x: number) => x * x - 4 * x + 2;
const PCURVE = Array.from({ length: 81 }, (_, i) => {
  const x = -1.2 + (6.4 * i) / 80;
  return `${i === 0 ? 'M' : 'L'}${PX(x).toFixed(1)} ${PY(pf(x)).toFixed(1)}`;
}).join(' ');
type Dot = { x: number; y?: number; t: number; col: string; lab?: string; lx?: number; ly?: number; align?: 'l' | 'r' | 'c'; out?: number; pulse?: number; labT?: number };
const Para: React.FC<{
  sc?: number;
  tx?: number;
  ty?: number;
  draw?: number;
  mirror?: number;
  mirrorLab?: boolean;
  mirrorPulse?: number;
  dots?: Dot[];
  slide?: { t0: number; t1: number; h0: number; h1: number };
  level?: { y: number; t: number };
  ticks?: boolean;
  out?: number;
}> = ({ sc = 1, tx = 0, ty = 0, draw = -60, mirror, mirrorLab, mirrorPulse, dots = [], slide, level, ticks = true, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  const dp = ease(f, draw, 40);
  const mp = mirror === undefined ? 0 : ease(f, mirror, 14);
  const mpl = mirrorPulse === undefined ? 0 : pulse(f, mirrorPulse, 30);
  const sh = slide ? slide.h0 + (slide.h1 - slide.h0) * ease(f, slide.t0, slide.t1 - slide.t0) : 0;
  const sr = slide ? Math.sqrt(Math.max(0, sh + 2)) : 0;
  const lv = level ? ease(f, level.t, 12) : 0;
  const pos = (d: Dot) => ({ cx: PX(d.x), cy: PY(d.y ?? pf(d.x)) });
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: '0 0', pointerEvents: 'none' }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <path d={`M${PX(-1.2)} 620 L${PX(5.2)} 620`} stroke="#b5bac6" strokeWidth={5} />
        <path d={`M420 ${PY(8.4)} L420 ${PY(-2.5)}`} stroke="#b5bac6" strokeWidth={5} />
        <path d={PCURVE} pathLength={1} stroke={GRN} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - dp} />
        {mp > 0 && <path d={`M680 ${126} L680 ${126 + 650 * mp}`} stroke={AMB} strokeWidth={6 + 8 * mpl} strokeDasharray="16 12" />}
        {lv > 0 && <path d={`M${PX(-1.2)} ${PY(level!.y)} L${PX(-1.2) + (PX(5.2) - PX(-1.2)) * lv} ${PY(level!.y)}`} stroke="#6b7280" strokeWidth={5} />}
        {slide && f >= slide.t0 - 12 && (
          <>
            <path d={`M${PX(-1.2)} ${PY(sh)} L${PX(5.2)} ${PY(sh)}`} stroke="#6b7280" strokeWidth={5} opacity={ease(f, slide.t0 - 12, 10) * (1 - ease(f, slide.t1 + 6, 8))} />
            {[-1, 1].map((e) => (
              <circle key={e} cx={PX(2 + e * sr)} cy={PY(sh)} r={17} fill={VIO} stroke="#fff" strokeWidth={5} opacity={ease(f, slide.t0 - 12, 10) * (1 - ease(f, slide.t1 + 6, 8))} />
            ))}
          </>
        )}
        {dots.map((d, i) => {
          const q = Math.max(0, pop(f, d.t));
          if (q <= 0) return null;
          const { cx, cy } = pos(d);
          const pl = d.pulse === undefined ? 0 : pulse(f, d.pulse, 24);
          return <circle key={i} cx={cx} cy={cy} r={17 * q * (1 + 0.55 * pl)} fill={d.col} stroke="#fff" strokeWidth={5} opacity={d.out === undefined ? 1 : fadeTo(f, d.out, 0, 10)} />;
        })}
      </svg>
      {ticks && [-1, 0, 1, 2, 3, 4, 5].map((v) => (
        <div key={v} style={{ position: 'absolute', left: PX(v) - 40 - (v === 2 ? 28 : 0), top: v >= 1 && v <= 3 ? 562 : 630, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, textShadow: '0 0 8px #f6f7fb, 0 0 8px #f6f7fb, 0 0 8px #f6f7fb' }}>
          {v < 0 ? `−${-v}` : v}
        </div>
      ))}
      {mirrorLab && mp > 0 && (
        <div style={{ position: 'absolute', left: 700, top: 108, fontSize: 48, fontWeight: 900, color: AMB, whiteSpace: 'nowrap' }}>x = 2</div>
      )}
      {dots.map((d, i) => {
        if (!d.lab || f < (d.labT ?? d.t)) return null;
        const { cx, cy } = pos(d);
        const al = d.align ?? 'c';
        return (
          <div key={i} style={{ position: 'absolute', left: cx + (d.lx ?? 0), top: cy + (d.ly ?? -80), whiteSpace: 'nowrap', transform: al === 'c' ? 'translateX(-50%)' : al === 'r' ? 'translateX(-100%)' : undefined, opacity: ease(f, d.labT ?? d.t, 10) * (d.out === undefined ? 1 : fadeTo(f, d.out, 0, 10)) }}>
            <Tex tex={d.lab} size={48} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const mv = ease(f, s(1, 0.45), 18);
  const rx = 650 - 570 * mv;
  return (
    <>
      <Receipt x={rx} y={240} apples={1} bananas={2} total="$5" itemT={(i) => [s(0, 0.12), s(0, 0.42), s(0, 0.58)][i]} totalT={s(0, 0.86)} q={[s(1, 0.05), s(1, 0.9)]} />
      <Tx x={740} y={330} tex={RULE} size={60} t={s(1, 0.5)} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={125} w={1680} center pad="18px 30px">
        <Tex tex={String.raw`f(x)+2f(1-x)=3x^2`} size={72} />
      </Card>
      <Tag x={960} y={285} t={-30} size={52} color={INK} center>
        for every real number x
      </Tag>
      <H>
        <div style={{ position: 'absolute', left: 960, top: 365, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14 }}>
          Sum of all <Mark on={s(2, 0.5)}>nonzero real</Mark> <i>x</i> with <Mark on={s(2, 0.25)}><Tex tex="f(x)=f\left(\dfrac1x\right)" size={72} /></Mark>
          <Mark on={s(3, 0.1)}>?</Mark>
        </div>
      </H>
      <ChoiceRow x={533} y={620} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={60} y={112} pad="10px 30px">
        <Tex tex={RULE} size={52} />
      </Card>
      <Card x={110} y={300} w={230} h={230} center border={VIO} t={s(0, 0.1)}>
        <div style={{ fontSize: 130, fontWeight: 900, fontStyle: 'italic' }}>f</div>
        <div style={{ fontSize: 100, fontWeight: 900, color: VIO, marginLeft: 8 }}>?</div>
      </Card>
      <Card x={480} y={250} t={s(1, 0.08)} pad="10px 34px">
        <div style={{ fontSize: 60, fontWeight: 900 }}>
          <span style={{ color: GRN }}>1.</span> Find <i>f</i>
        </div>
      </Card>
      <Card x={480} y={350} t={s(1, 0.4)} pad="10px 34px">
        <div style={{ fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ color: VIO }}>2.</span> Solve <Tex tex="f(x)=f\left(\dfrac1x\right)" size={64} />
        </div>
      </Card>
      <Tx x={500} y={575} tex={String.raw`x\ \longrightarrow\ f`} size={64} t={s(1, 0.6)} />
      <Tx x={500} y={655} tex={String.raw`\dfrac1x\ \longrightarrow\ f`} size={64} t={s(1, 0.7)} />
      <H t={s(1, 0.8)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M900 610 L1090 660 M900 710 L1090 680" stroke="#8a91a0" strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
      </H>
      <Card x={1100} y={615} t={s(1, 0.85)} border={GRN} pad="12px 40px">
        <div style={{ fontSize: 58, fontWeight: 900, color: GRN }}>same value</div>
      </Card>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={112} pad="10px 30px">
      <Tex tex={String.raw`f(x)+2f(1-x)=3x^2`} size={52} />
    </Card>
    <Card x={60} y={300} pad="16px 34px">
      <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.4, display: 'flex', alignItems: 'center', gap: 14 }}>
        Sum of all nonzero real <i>x</i> with <Tex tex="f(x)=f\left(\dfrac1x\right)" size={60} />?
      </div>
    </Card>
    <ChoiceRow x={60} y={540} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={420} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={112} pad="10px 30px">
      <Tex tex={String.raw`f(x)+2f(2-x)=3x^2`} size={52} />
    </Card>
    <Card x={60} y={300} border={VIO} pad="20px 34px">
      <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.45, display: 'flex', alignItems: 'center', gap: 14 }}>
        Sum of all nonzero real <i>x</i> with <Tex tex="f(x)=f\left(\dfrac1x\right)" size={60} />?
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- find-receipt ----------
const FindReceipt: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sl = ease(f, s(1, 0.1), 18);
  const r2x = 1030 + 400 * (1 - sl);
  const dbl = s(2, 0.45);
  return (
    <>
      <Receipt x={270} y={150} apples={1} bananas={2} total="$5" q={[-30, s(1, 0.1)]} strike={s(3, 0.3)} />
      <Receipt x={r2x} y={150} apples={2} bananas={1} total="$4" t={s(1, 0.05)} out={dbl} q={[s(1, 0.2), dbl]} />
      <Receipt x={1030} y={150} apples={4} bananas={2} total="$8" t={dbl} tag={[dbl + 6, '×2']} strike={s(3, 0.3)} itemT={() => dbl} totalT={dbl + 4} />
      <Tx x={960} y={480} tex={String.raw`3\ \text{apples}=\$8-\$5=\$3`} size={72} center t={s(3, 0.55)} />
      <Tx x={960} y={595} tex={String.raw`${g(String.raw`1\ \text{apple}=\$1`)}`} size={80} center t={s(4, 0.12)} />
      <Tx x={960} y={710} tex={String.raw`${g(String.raw`\text{apple}`)}\ \longrightarrow\ ${g('f')}`} size={64} center t={s(4, 0.7)} />
    </>
  );
};

// ---------- find-try3 ----------
const FindTry3: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ar = ease(f, s(2, 0.5), 16);
  return (
    <>
      <Tx x={100} y={130} tex={String.raw`x=3,\qquad 1-3=-2`} size={64} t={s(0, 0.1)} />
      <Tx x={100} y={270} tex={String.raw`${g('f(3)')}+2${p('f(-2)')}=3\cdot3^2=27`} size={64} t={s(1, 0.15)} />
      <Tx x={100} y={450} tex={String.raw`x=-2,\qquad 1-(-2)=3`} size={64} t={s(2, 0.1)} />
      <Tx x={100} y={590} tex={String.raw`${p('f(-2)')}+2${g('f(3)')}=3\cdot(-2)^2=12`} size={64} t={s(3, 0.2)} />
      <H t={s(2, 0.5)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M1420 ${170} Q 1560 ${90 + 20 * (1 - ar)} 1700 170`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M1700 240 Q 1560 330 1420 240" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M1700 160 l-6 -26 l-22 14 Z M1420 250 l6 26 l22 -14 Z" fill="#6b7280" />
        </svg>
        <div style={{ position: 'absolute', left: 1380, top: 150, fontSize: 80, fontWeight: 900, color: GRN }}>3</div>
        <div style={{ position: 'absolute', left: 1680, top: 150, fontSize: 80, fontWeight: 900, color: VIO }}>−2</div>
      </H>
    </>
  );
};

// ---------- find-swap ----------
const FindSwap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tx x={100} y={120} tex={String.raw`(1)\quad ${RULE}`} size={60} />
      <Tag x={100} y={230} t={s(0, 0.3)} size={50} color={AMB}>
        every x becomes (1 − x):
      </Tag>
      <Tx x={100} y={310} tex={String.raw`${p('f(1-x)')}+2${g('f(1-(1-x))')}=3(1-x)^2`} size={60} t={s(0, 0.55)} />
      <Tx x={960} y={440} tex={String.raw`1-(1-x)=x`} size={72} center t={s(1, 0.2)} />
      <Sw x={100} y={590} t={s(1, 0.55)} sw={s(2, 0.15)} size={60} a={String.raw`(2)\quad ${p('f(1-x)')}+2${g('f(x)')}=`} b={String.raw`(2)\quad ${p('f(1-x)')}+2${g('f(x)')}=3(1-x)^2`} />
    </>
  );
};

// ---------- find-f ----------
const FindF: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const cx = s(0, 0.6);
  return (
    <>
      <Sw x={80} y={123} sw={cx} size={50} a={String.raw`(1)\quad ${g('f(x)')}+${p('2f(1-x)')}=3x^2`} b={String.raw`(1)\quad ${g('f(x)')}+${p(String.raw`\cancel{2f(1-x)}`)}=3x^2`} />
      <Sw x={80} y={193} sw={cx} size={50} a={String.raw`(2)\quad ${p('f(1-x)')}+2${g('f(x)')}=3(1-x)^2`} b={String.raw`(2)\quad ${p('f(1-x)')}+2${g('f(x)')}=3(1-x)^2`} />
      <Sw x={80} y={278} sw={cx} t={s(0, 0.1)} size={56} a={String.raw`2\times(2):\ \ ${g('4f(x)')}+${p('2f(1-x)')}=6(1-x)^2`} b={String.raw`2\times(2):\ \ ${g('4f(x)')}+${p(String.raw`\cancel{2f(1-x)}`)}=6(1-x)^2`} />
      <Tag x={1350} y={203} t={s(0, 0.2)} size={46} color={VIO}>
        double the receipt
      </Tag>
      <Tx x={80} y={363} tex={String.raw`${g('3f(x)')}=6(1-x)^2-3x^2`} size={60} t={s(1, 0.15)} />
      <Tx x={80} y={448} tex={String.raw`f(x)=2(1-x)^2-x^2`} size={56} t={s(2, 0.1)} />
      <Tx x={80} y={523} tex={String.raw`=2(1-2x+x^2)-x^2`} size={56} t={s(2, 0.3)} />
      <Tx x={80} y={598} tex={String.raw`=2-4x+2x^2-x^2`} size={56} t={s(2, 0.45)} />
      <Card x={80} y={693} border={OK} t={s(2, 0.6)} pad="6px 34px">
        <Tex tex={String.raw`f(x)=x^2-4x+2`} size={64} />
      </Card>
    </>
  );
};

// ---------- sol1 ----------
const Sol1Setup: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const cx = s(1, 0.25);
  return (
    <>
      <Sw x={960} y={150} center sw={cx} size={72} t={s(0, 0.2)} a={String.raw`\underbrace{x^2-4x+2}_{f(x)}=\underbrace{\dfrac1{x^2}-\dfrac4x+2}_{f(1/x)}`} b={String.raw`\underbrace{x^2-4x+\cancel{2}}_{f(x)}=\underbrace{\dfrac1{x^2}-\dfrac4x+\cancel{2}}_{f(1/x)}`} />
      <Tx x={960} y={430} tex={String.raw`x^2-4x-\dfrac1{x^2}+\dfrac4x=0`} size={72} center t={s(1, 0.45)} />
      <Card x={470} y={620} border={VIO} t={s(1, 0.75)} pad="10px 36px">
        <Tex tex={String.raw`\left(x^2-\dfrac1{x^2}\right)-4\left(x-\dfrac1x\right)=0`} size={64} />
      </Card>
    </>
  );
};
const Sol1Factor: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ring = s(1, 0.2);
  return (
    <>
      <Sw x={960} y={150} center sw={ring} size={72} t={s(0, 0.2)} a={String.raw`\left(x-\dfrac1x\right)\left(x+\dfrac1x\right)-4\left(x-\dfrac1x\right)=0`} b={String.raw`\boxed{{\color{${VIO}}x-\dfrac1x}}\left(x+\dfrac1x\right)-4\,\boxed{{\color{${VIO}}x-\dfrac1x}}=0`} />
      <Tx x={960} y={395} tex={String.raw`\left(x-\dfrac1x\right)\left(x+\dfrac1x-4\right)=0`} size={80} center t={s(1, 0.6)} />
      <Card x={290} y={655} border={VIO} t={s(2, 0.3)} pad="10px 36px">
        <Tex tex={String.raw`x-\dfrac1x=0`} size={68} />
      </Card>
      <Tag x={960} y={685} t={s(2, 0.4)} size={60} color={C.muted} center>
        or
      </Tag>
      <Card x={1090} y={655} border={VIO} t={s(2, 0.5)} pad="10px 36px">
        <Tex tex={String.raw`x+\dfrac1x-4=0`} size={68} />
      </Card>
    </>
  );
};
const Sol1Cases: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={s(0, 0.1)}>
        <div style={{ position: 'absolute', left: 940, top: 128, width: 6, height: 560, background: C.line, borderRadius: 3 }} />
      </H>
      <Tag x={80} y={123} t={s(0, 0.05)} size={50} color={VIO}>
        Case 1
      </Tag>
      <Tx x={80} y={193} tex={String.raw`x=\dfrac1x`} size={64} t={s(0, 0.2)} />
      <Tx x={80} y={358} tex={String.raw`x^2=1`} size={64} t={s(0, 0.5)} />
      <Tx x={80} y={458} tex={String.raw`x=1\ \text{or}\ x=-1`} size={64} t={s(0, 0.75)} />
      <Tag x={1000} y={123} t={s(1, 0.05)} size={50} color={GRN}>
        Case 2
      </Tag>
      <Tx x={1000} y={188} tex={String.raw`x+\dfrac1x=4`} size={56} t={s(1, 0.2)} />
      <Tx x={1000} y={338} tex={String.raw`x^2+1=4x`} size={52} t={s(2, 0.2)} />
      <Tx x={1000} y={413} tex={String.raw`x^2-4x+1=0`} size={52} t={s(2, 0.6)} />
      <Tx x={1000} y={488} tex={String.raw`x^2-4x+4=3`} size={52} t={s(3, 0.15)} />
      <Tx x={1000} y={563} tex={String.raw`(x-2)^2=3`} size={52} t={s(3, 0.55)} />
      <Tx x={1000} y={638} tex={String.raw`x-2=\pm\sqrt3`} size={52} t={s(4, 0.1)} />
      <Chip x={1000} y={733} t={s(4, 0.35)} color={GRN} size={56}>
        <Tex tex={String.raw`2+\sqrt3`} size={56} color="#fff" />
      </Chip>
      <Chip x={1400} y={733} t={s(4, 0.5)} color={GRN} size={56}>
        <Tex tex={String.raw`2-\sqrt3`} size={56} color="#fff" />
      </Chip>
      <Tag x={1400} y={648} t={s(4, 0.72)} size={44} color={OK}>
        real, not 0 ✓
      </Tag>
    </>
  );
};
const Sol1Answer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const a1 = s(0, 0.4);
  const a2 = s(0, 0.7);
  const A = String.raw`1+(-1)+(2+\sqrt3)+(2-\sqrt3)`;
  const B = String.raw`\cancel{1}+\cancel{(-1)}+(2+\sqrt3)+(2-\sqrt3)`;
  const D = String.raw`\cancel{1}+\cancel{(-1)}+(2+\cancel{\sqrt3})+(2-\cancel{\sqrt3})`;
  return (
    <>
      <Tx x={960} y={160} tex={A} size={76} center t={s(0, 0.1)} out={a1} />
      <Tx x={960} y={160} tex={B} size={76} center t={a1} out={a2} />
      <Tx x={960} y={160} tex={D} size={76} center t={a2} />
      <Sw x={960} y={330} a={String.raw`2+2`} b={String.raw`2+2=4`} sw={s(1, 0.4)} size={110} center t={s(1, 0.15)} />
      <ChoiceRow x={533} y={560} hi={2} hiT={s(1, 0.5)} />
      <Chip x={960} y={700} t={s(1, 0.55)} color={OK} size={84} center>
        C &nbsp;4
      </Chip>
      <Chime at={s(1, 1)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sl1 = s(3, 0.15);
  const sl2 = s(3, 0.75);
  return (
    <>
      <Para
        draw={s(0, 0.4)}
        mirror={s(1, 0.1)}
        mirrorLab
        slide={{ t0: sl1, t1: sl2, h0: 7, h1: 0.4 }}
        level={f < sl1 - 12 ? { y: 2, t: s(2, 0.55) } : undefined}
        dots={[
          { x: 4, t: s(2, 0.15), col: VIO, out: s(2, 0.5) },
          { x: 4, t: s(2, 0.58), col: VIO, out: sl1 - 12 },
          { x: 0, t: s(2, 0.62), col: VIO, out: sl1 - 12 },
          { x: 1, t: s(4, 0.12), col: GRN, out: s(4, 0.62) },
          { x: -1, t: s(4, 0.22), col: GRN, out: s(4, 0.62) },
          { x: 2 - Math.sqrt(3), t: s(4, 0.66), col: VIO },
          { x: 2 + Math.sqrt(3), t: s(4, 0.7), col: VIO },
        ]}
      />
      <Tx x={1180} y={130} tex={String.raw`x^2-4x+4-2`} size={52} t={s(0, 0.5)} />
      <Tx x={1180} y={205} tex={String.raw`=(x-2)^2-2`} size={52} t={s(0, 0.7)} />
      <Chip x={1180} y={330} t={s(2, 0.2)} out={s(2, 0.52)} color={GRN} size={50}>
        same number
      </Chip>
      <Chip x={1180} y={330} t={s(2, 0.62)} out={s(3, 0.05)} color={VIO} size={50}>
        mirror partners
      </Chip>
      <Tx x={1180} y={330} tex={String.raw`\dfrac11=1,\ \ \dfrac1{-1}=-1`} size={52} t={s(4, 0.12)} out={s(4, 0.62)} />
      <Tx x={1180} y={440} tex={String.raw`\text{average}=2`} size={56} t={s(3, 0.55)} out={s(4, 0.6)} />
      <Tx x={1180} y={540} tex={String.raw`\Rightarrow\ \text{sum}=4`} size={64} t={s(3, 0.8)} out={s(4, 0.6)} />
      <Tx x={1180} y={440} tex={String.raw`x+\dfrac1x=4`} size={72} t={s(4, 0.66)} />
    </>
  );
};
const S3 = Math.sqrt(3);
const Sol2Check: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Para
        draw={-60}
        mirror={-30}
        dots={[
          { x: 2 - S3, t: -30, col: VIO, lab: String.raw`2-\sqrt3`, lx: -40, ly: -30, align: 'r', labT: s(0, 0.35) },
          { x: 2 + S3, t: -30, col: VIO, lab: String.raw`2+\sqrt3`, lx: 40, ly: -30, align: 'l', labT: s(0, 0.5) },
        ]}
      />
      <Tx x={1180} y={140} tex={String.raw`\text{sum: }4`} size={64} t={s(1, 0.1)} />
      <Tx x={1180} y={225} tex={String.raw`(2+\sqrt3)(2-\sqrt3)`} size={52} t={s(1, 0.35)} />
      <Tx x={1180} y={295} tex={String.raw`=4-3=1`} size={52} t={s(1, 0.5)} />
      <Tx x={1180} y={375} tex={String.raw`2-\sqrt3=\dfrac1{2+\sqrt3}`} size={56} t={s(1, 0.7)} />
      <Tx x={1180} y={530} tex={String.raw`(1-1)+4=4`} size={72} t={s(2, 0.15)} />
      <Card x={1180} y={670} border={AMB} t={s(2, 0.6)} pad="10px 30px">
        <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.3 }}>
          Mirror: faster once
          <br />f is a parabola
        </div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ t: number; out?: number; letter: string; head: string; rows: string[]; sum: string; note?: string }> = ({ t, out, letter, head, rows, sum, note }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 780, top: 150, width: 1060, height: 520, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '20px 36px', boxShadow: SHADOW }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', color: RED }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 14, padding: '0 22px' }}>{letter}</div>
        {head}
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ whiteSpace: 'nowrap', marginTop: 26 }}>
          <Tex tex={r} size={68} />
        </div>
      ))}
      {note && <div style={{ marginTop: 22, fontSize: 48, fontWeight: 800, color: C.muted }}>{note}</div>}
      <div style={{ position: 'absolute', right: 30, bottom: 22, background: RED, color: '#fff', borderRadius: 999, padding: '2px 36px', fontSize: 60, fontWeight: 900 }}>{sum}</div>
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={410} y={730} t={-30} color={OK} size={50} center>
        correct: C &nbsp;4
      </Chip>
      <Para
        sc={0.62}
        tx={20}
        ty={190}
        ticks={false}
        draw={-60}
        mirror={-30}
        mirrorPulse={s(1, 0.15)}
        dots={[
          { x: 2 - S3, t: s(0, 0.45), col: RED, pulse: s(0, 0.5), out: s(1, 0.05) },
          { x: 2 + S3, t: s(0, 0.45), col: RED, pulse: s(0, 0.5), out: s(1, 0.05) },
        ]}
      />
      <TrapCard t={s(0, 0.1)} out={s(1, 0.05)} letter="A" head="forgot the mirror partners" rows={[String.raw`1+(-1)=0`]} sum="0" />
      <TrapCard t={s(1, 0.1)} out={s(2, 0.05)} letter="B" head="the mirror line" rows={[String.raw`4\div2=2`]} note="average, not sum" sum="2" />
      <TrapCard t={s(2, 0.1)} out={s(3, 0.05)} letter="D" head="lost a minus sign" rows={[String.raw`1+{\color{${RED}}1}+4=6`]} sum="6" />
      <TrapCard t={s(3, 0.1)} letter="E" head="counted the pair twice" rows={[String.raw`4+4=8`, String.raw`2+\sqrt3\ \xrightarrow{\ 1/x\ }\ 2-\sqrt3`]} note="one pair" sum="8" />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const fl = s(0, 0.55);
  const A = String.raw`${g('f(x)')}+2${p('f(2-x)')}=3x^2`;
  const B = String.raw`${g('f(x)')}+2${p('f(')}\boxed{${p('2')}}${p('-x)')}=3x^2`;
  return (
    <>
      <Card x={160} y={150} w={1600} center border={VIO} pad="24px 30px">
        <div style={{ fontSize: 52, fontWeight: 800 }}>
          for every real number <i>x</i>
        </div>
      </Card>
      <Sw x={960} y={290} center sw={fl} size={84} a={A} b={B} />
      <H t={s(0, 0.2)}>
        <div style={{ position: 'absolute', left: 960, top: 470, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14 }}>
          Sum of all <Mark on={s(1, 0.55)}>nonzero real</Mark> <i>x</i> with <Mark on={s(1, 0.3)}><Tex tex="f(x)=f\left(\dfrac1x\right)" size={68} /></Mark>?
        </div>
      </H>
    </>
  );
};

// ---------- variant-sol ----------
const VariantSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tx x={1000} y={180} tex={String.raw`2-(2-x)=x`} size={52} t={s(0, 0.1)} />
      <Tx x={100} y={180} tex={String.raw`${p('f(2-x)')}+2${g('f(x)')}=3(2-x)^2`} size={52} t={s(0, 0.3)} />
      <Tx x={100} y={255} tex={String.raw`3f(x)=6(2-x)^2-3x^2`} size={52} t={s(0, 0.55)} />
      <Tx x={100} y={330} tex={String.raw`f(x)=2(2-x)^2-x^2`} size={52} t={s(0, 0.75)} />
      <Tx x={100} y={420} tex={String.raw`=2(4-4x+x^2)-x^2=x^2-8x+8=(x-4)^2-8`} size={52} t={s(1, 0.15)} />
      <Tag x={1450} y={495} t={s(1, 0.6)} size={46} color={AMB}>
        mirror: x = 4
      </Tag>
      <Tx x={100} y={495} tex={String.raw`x=\pm1\ \ \text{or}\ \ x+\dfrac1x=4+4=8`} size={56} t={s(2, 0.3)} />
      <Tx x={100} y={640} tex={String.raw`x^2-8x+1=0,\quad (x-4)^2=15,\quad x=4\pm\sqrt{15}`} size={52} t={s(3, 0.25)} />
      <Card x={100} y={735} border={OK} t={s(4, 0.2)} pad="6px 36px">
        <Tex tex={String.raw`(1-1)+8=8`} size={72} />
      </Card>
      <Chip x={800} y={745} t={s(4, 0.5)} color={OK} size={64}>
        sum = 8
      </Chip>
      <Chime at={s(4, 0.88)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(2, 0);
  return (
    <>
      <Card x={60} y={130} w={980} border={GRN} t={s(0, 0.1)} out={out} pad="22px 30px">
        <Tex tex={String.raw`${g('f(x)')}+${p('2f(1-x)')}=3x^2`} size={56} />
      </Card>
      <Tag x={470} y={285} t={s(0, 0.45)} out={out} size={60} color={AMB} center>
        ⇅ swap
      </Tag>
      <Card x={60} y={370} w={980} border={VIO} t={s(0, 0.6)} out={out} pad="22px 30px">
        <Tex tex={String.raw`${p('f(1-x)')}+2${g('f(x)')}=3(1-x)^2`} size={56} />
      </Card>
      <Card x={60} y={560} w={980} border={AMB} t={s(1, 0.1)} out={out} center pad="22px 30px">
        <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.35 }}>
          Equal heights:
          <br />
          same input, or mirror partners
        </div>
      </Card>
      <H t={s(1, 0.05)}><Para sc={0.7} tx={1035} ty={110} ticks={false} draw={s(1, 0.1)} mirror={s(1, 0.4)} out={out} level={{ y: 2, t: s(1, 0.6) }} dots={[{ x: 0, t: s(1, 0.7), col: VIO }, { x: 4, t: s(1, 0.75), col: VIO }]} /></H>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'find-receipt': FindReceipt,
  'find-try3': FindTry3,
  'find-swap': FindSwap,
  'find-f': FindF,
  'sol1-setup': Sol1Setup,
  'sol1-factor': Sol1Factor,
  'sol1-cases': Sol1Cases,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  'sol2-check': Sol2Check,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the opening puzzle, a receipt (1 apple + 2 bananas, $5) over the rule. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Price', 'One', <span key="h" style={{ color: RED }}>Apple?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Receipt x={20} y={60} apples={1} bananas={2} total="$5" />
      <div style={{ position: 'absolute', left: 330, top: 420, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: C.card, borderRadius: 22, padding: '4px 22px', boxShadow: SHADOW }}>
        <Tex tex={RULE} size={56} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
