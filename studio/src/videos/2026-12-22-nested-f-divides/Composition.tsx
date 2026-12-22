import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark, Text, Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-nested-f-divides';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const FX = String.raw`f(x)=x^2-6x+8`;
const GX = String.raw`g(x)=x^2-3x+10`;

// ---------- small UI ----------
const TX: React.FC<{ x: number; y: number; at: number; tex: string; size?: number; color?: string; center?: boolean; w?: number; style?: React.CSSProperties }> = ({ x, y, at: a, tex, size = 56, color, center, w = 1200, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, at: a, size = 44, color = C.muted, w = 800, align = 'left', weight = 800, style, children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>{children}</Text>;
};
const Pill: React.FC<{ x: number; y: number; w: number; h?: number; at: number; bg?: string; color?: string; border?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h = 80, at: a, bg = C.violet, color = '#fff', border, size = 44, children, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: bg, color, borderRadius: 28, fontSize: size, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.06, s)})`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Tick: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.red} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
);
const Badge: React.FC<{ x: number; y: number; at: number; ok: boolean; size?: number }> = ({ x, y, at: a, ok, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, a))})` }}>{ok ? <Tick size={size} /> : <Cross size={size} />}</div>;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; at: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, at: a, border, bg = C.card, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, borderRadius: 32, boxShadow: '0 8px 24px rgba(30,40,80,0.09)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box', ...fadeUp(f, a, 12), ...style }}>
      {children}
    </div>
  );
};

const CH = ['4', '6', '8', '12', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 12, background: C.card, color: C.ink, borderRadius: 18, padding: '8px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- the function machine: n -> [f] -> [f] -> out ----------
const XI = 290;
const X1 = 730;
const X2 = 1210;
const XO = 1640;
const BW = 260;
const BH = 170;
const Arrow: React.FC<{ x1: number; x2: number; y: number; at: number; color?: string }> = ({ x1, x2, y, at: a, color = C.muted }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      <line x1={x1} y1={y} x2={x1 + (x2 - x1 - 18) * p} y2={y} stroke={color} strokeWidth={10} strokeLinecap="round" opacity={p} />
      <polygon points={`${x2},${y} ${x2 - 30},${y - 20} ${x2 - 30},${y + 20}`} fill={color} opacity={p} />
    </svg>
  );
};
const FBox: React.FC<{ cx: number; cy: number; at: number; glow?: number; label?: string; w?: number; h?: number; color?: string; size?: number; dim?: number }> = ({ cx, cy, at: a, glow, label = 'f', w = BW, h = BH, color = C.primary, size = 120, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const g = glow !== undefined && f >= glow;
  const col = g ? C.red : color;
  const pulse = g ? 12 + 10 * Math.sin((f - glow!) / 4) : 0;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: 34, border: `10px solid ${col}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, fontStyle: 'italic', color: col, opacity: ease(f, a, 8) * dim, transform: `scale(${Math.min(1.05, pop(f, a))})`, boxShadow: g ? `0 0 0 ${pulse}px rgba(239,67,67,0.2), 0 8px 22px rgba(30,40,80,0.12)` : '0 8px 22px rgba(30,40,80,0.12)' }}>
      {label}
    </div>
  );
};
const Machine: React.FC<{ cy: number; at: number; glow2?: number; outText?: string; outAt?: number; outDashed?: boolean; inLabel?: string; dim?: number }> = ({ cy, at: a, glow2, outText = '?', outAt, outDashed = true, inLabel = 'n', dim = 1 }) => {
  const f = useCurrentFrame();
  const oa = outAt ?? a + 12;
  return (
    <div style={{ opacity: dim }}>
      <div style={{ position: 'absolute', left: XI - 55, top: cy - 55, width: 110, height: 110, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 72, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, a, 8), transform: `scale(${Math.min(1.06, pop(f, a))})` }}>{inLabel}</div>
      <Arrow x1={XI + 70} x2={X1 - BW / 2 - 14} y={cy} at={a + 4} />
      <FBox cx={X1} cy={cy} at={a + 6} />
      <Arrow x1={X1 + BW / 2 + 14} x2={X2 - BW / 2 - 14} y={cy} at={a + 10} />
      <FBox cx={X2} cy={cy} at={a + 12} glow={glow2} />
      <Arrow x1={X2 + BW / 2 + 14} x2={XO - 150} y={cy} at={a + 16} />
      {f >= oa && (
        <div style={{ position: 'absolute', left: XO - 140, top: cy - 70, width: 280, height: 140, borderRadius: 30, border: outDashed ? `8px dashed ${C.muted}` : `8px solid ${C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: outDashed ? 100 : 54, fontWeight: 900, color: outDashed ? C.muted : C.violet, background: C.card, opacity: ease(f, oa, 10) }}>
          {outDashed ? outText : <Tex tex={outText} size={56} color={C.violet} />}
        </div>
      )}
    </div>
  );
};

type Slot = { v: string; at: number; color?: string; miss?: number; ok?: number; ring?: number };
const ChipRow: React.FC<{ x0: number; y: number; slots: Slot[]; size?: number; gap?: number; font?: number }> = ({ x0, y, slots, size = 76, gap = 12, font = 40 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {slots.map((s, i) => {
        const x = x0 + i * (size + gap + (s.v.length > 1 ? 10 : 0));
        if (f < s.at) return null;
        const missing = s.miss !== undefined && f >= s.miss && !(s.ok !== undefined && f >= s.ok);
        const okNow = s.ok !== undefined && f >= s.ok;
        const base: React.CSSProperties = { position: 'absolute', left: x, top: y, width: size + (s.v.length > 1 ? 10 : 0), height: size, borderRadius: size * 0.28, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font + 8, fontWeight: 900 };
        if (missing) {
          return (
            <div key={i} style={{ ...base, border: `5px dashed ${C.red}`, color: C.red, background: 'rgba(239,67,67,0.08)' }}>
              <span style={{ textDecoration: 'line-through', textDecorationThickness: 5 }}>{s.v}</span>
            </div>
          );
        }
        const col = okNow ? C.green : s.color ?? C.primary;
        const ring = s.ring !== undefined && f >= s.ring;
        return (
          <div key={i} style={{ ...base, background: col, color: '#fff', transform: `scale(${Math.min(1.08, pop(f, okNow ? s.ok! : s.at))})`, boxShadow: ring ? `0 0 0 8px ${C.violet}` : '0 5px 12px rgba(30,40,80,0.16)' }}>
            {s.v}
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const chipAt = L(0, 0.3);
  const sp = pop(f, chipAt);
  const strike = ease(f, L(0, 0.5), 8);
  return (
    <>
      <Card x={360} y={130} w={1200} h={200} at={0} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1, transform: 'none' }}>
        <Tex tex={FX} size={110} />
      </Card>
      {f >= chipAt && (
        <div style={{ position: 'absolute', left: 740, top: 390, width: 440, height: 130, borderRadius: 999, background: 'rgba(239,67,67,0.12)', border: `8px solid ${C.red}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: C.red, transform: `scale(${Math.min(1.08, sp)})` }}>
          <span style={{ position: 'relative' }}>
            4?
            <span style={{ position: 'absolute', left: 0, top: '56%', height: 7, width: `${strike * 100}%`, background: C.ink, borderRadius: 5, transform: 'rotate(-6deg)' }} />
          </span>
        </div>
      )}
      <Machine cy={640} at={4} glow2={L(0, 0.74)} />
      <LB x={X2} y={745} w={400} align="center" at={L(0, 0.78)} size={44} color={C.red}>the second f</LB>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' };
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 110, width: 1600, height: 440, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '36px 60px', display: 'flex', flexDirection: 'column', gap: 30, fontSize: 56, fontWeight: 700, opacity: ease(f, 4, 10) }}>
        <div style={row}>Let <Mark on={L(1, 0.1)}><Tex tex={FX} size={70} /></Mark></div>
        <div style={row}>For how many integers <Mark on={L(2, 0.25)}><Tex tex="n" size={58} /></Mark> with <Mark on={L(2, 0.35)}><Tex tex={String.raw`1\le n\le 100`} size={58} /></Mark>,</div>
        <div style={row}>is <Mark on={L(2, 0.6)}><Tex tex="f(f(n))" size={62} /></Mark> <Mark on={L(2, 0.8)}>divisible by <Tex tex="n" size={58} />?</Mark></div>
      </div>
      <ChoiceRow x={380} y={640} start={(i) => [L(3, 0.05), L(3, 0.35), L(3, 0.65), L(4, 0.05), L(4, 0.5)][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const t1 = ease(f, L(0, 0.3), 14);
  const t2 = ease(f, L(0, 0.62), 14);
  const dot = (p: number, x1: number, x2: number, y: number, show: boolean) =>
    show ? <div style={{ position: 'absolute', left: x1 + (x2 - x1) * p - 28, top: y - 28, width: 56, height: 56, borderRadius: '50%', background: C.violet, boxShadow: '0 4px 12px rgba(30,40,80,0.25)', opacity: p < 1 ? 1 : 0 }} /> : null;
  return (
    <>
      <Machine cy={330} at={4} outText="f(f(n))" outAt={L(0, 0.85)} outDashed={false} />
      {dot(t1, XI, X1, 330, f >= L(0, 0.3))}
      {dot(t2, X1, X2, 330, f >= L(0, 0.62))}
      <Pill x={X1 + 90} y={445} w={290} h={90} at={L(0, 0.55)} bg={C.violetSoft} color={C.violet} border={C.violet} size={56}><Tex tex="f(n)" size={58} color={C.violet} /></Pill>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 575, display: 'flex', justifyContent: 'center', ...fadeUp(f, L(1, 0.15)) }}>
        <span style={{ fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 22, borderBottom: `10px solid ${C.green}`, paddingBottom: 4 }}>
          <Tex tex="n" size={84} color={C.violet} /> divides <Tex tex="f(f(n))" size={84} />
        </span>
      </div>
      <Pill x={700} y={745} w={520} h={90} at={L(1, 0.55)} bg={C.card} color={C.ink} border={C.violet} size={54}><Tex tex={String.raw`1\le n\le 100`} size={58} /></Pill>
    </>
  );
};

const makePause = (rows: React.ReactNode[], showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: 120, top: 140 + i * 130, display: 'flex', alignItems: 'center', gap: 18, fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 6 + i * 8) }}>{p}</div>
      ))}
      {showChoices && <ChoiceRow x={120} y={620} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const SolTry: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const BOX = (x: number, y: number, w: number, a: number, tex: string, color = C.primary) => (
    <Card x={x} y={y} w={w} h={120} at={a} border={color} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={50} />
    </Card>
  );
  const strike = ease(f, L(5, 0.15), 14);
  return (
    <>
      <Pill x={90} y={150} w={200} h={100} at={L(0, 0.0)} size={56}><Tex tex="n=3" size={60} color="#fff" /></Pill>
      {BOX(330, 140, 700, L(0, 0.35), String.raw`f(3)=9-18+8=-1`)}
      <Arrow x1={1038} x2={1094} y={200} at={L(1, 0.0)} />
      {BOX(1100, 140, 720, L(1, 0.2), String.raw`f(-1)=1+6+8=15`)}
      <TX x={330} y={285} at={L(2, 0.1)} tex={String.raw`15\div 3=5`} size={64} />
      <Badge x={760} y={285} at={L(2, 0.5)} ok size={70} />
      <LB x={850} y={296} at={L(2, 0.5)} size={52} color={C.green}>3 works</LB>

      <Pill x={90} y={470} w={200} h={100} at={L(3, 0.0)} size={56}><Tex tex="n=5" size={60} color="#fff" /></Pill>
      {BOX(330, 460, 700, L(3, 0.2), String.raw`f(5)=3`)}
      <Arrow x1={1038} x2={1094} y={520} at={L(3, 0.5)} />
      {BOX(1100, 460, 720, L(3, 0.6), String.raw`f(3)=-1`)}
      <TX x={330} y={605} at={L(4, 0.1)} tex={String.raw`-1\div 5`} size={64} />
      <Badge x={760} y={605} at={L(4, 0.5)} ok={false} size={70} />
      <LB x={850} y={616} at={L(4, 0.5)} size={52} color={C.red}>5 fails</LB>

      {f >= L(5, 0.0) && (
        <div style={{ position: 'absolute', left: 330, top: 745, whiteSpace: 'nowrap', opacity: ease(f, L(5, 0), 10) * (1 - 0.5 * strike) }}>
          <Tex tex={String.raw`1,\;2,\;3,\;4,\;\dots,\;100`} size={64} />
          <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, width: `${strike * 105}%`, background: C.red, borderRadius: 5 }} />
        </div>
      )}
      <LB x={1100} y={752} at={L(5, 0.15)} size={52} color={C.red}>too slow</LB>
      <LB x={1100} y={752} at={L(5, 0.6)} size={52} color={C.violet} style={{ background: C.bg }}>find the pattern</LB>
    </>
  );
};

const SolFactor: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const filled = f >= L(1, 0.1);
  const early = 1 - 0.6 * ease(f, L(2, 0.0), 10);
  const Q = String.raw`\colorbox{#fff0a8}{$\;\;$}`;
  const r1 = filled ? String.raw`(\textcolor{#7b61ff}{-2})\times(\textcolor{#0cc281}{-4})=8` : String.raw`\square\times\square=8`;
  const r2 = filled ? String.raw`(\textcolor{#7b61ff}{-2})+(\textcolor{#0cc281}{-4})=-6` : String.raw`\square+\square=-6`;
  void Q;
  const a3 = f >= L(3, 0.6) ? String.raw`f(n)-2=n^2-6n+8-2=n^2-6n+6` : String.raw`f(n)-2=n^2-6n+8-2`;
  const a4 = f >= L(4, 0.6) ? String.raw`f(n)-4=n^2-6n+8-4=n^2-6n+4` : String.raw`f(n)-4=n^2-6n+8-4`;
  return (
    <>
      <TX x={160} y={120} at={L(0, 0.2)} tex={r1} size={64} style={{ opacity: ease(f, L(0, 0.2), 12) * early }} />
      <TX x={160} y={215} at={L(0, 0.55)} tex={r2} size={64} style={{ opacity: ease(f, L(0, 0.55), 12) * early }} />
      {f >= L(1, 0.55) && (
        <div style={{ position: 'absolute', left: 140, top: 330, padding: '8px 30px', border: `8px solid ${C.green}`, borderRadius: 26, background: C.card, transform: `scale(${Math.min(1.05, pop(f, L(1, 0.55)))})`, transformOrigin: '0 50%' }}>
          <Tex tex={String.raw`f(x)=(x-2)(x-4)`} size={78} />
        </div>
      )}
      <TX x={160} y={460} at={L(2, 0.3)} tex={String.raw`f(f(n))=(\textcolor{#7b61ff}{f(n)}-2)(\textcolor{#7b61ff}{f(n)}-4)`} size={72} />
      <TX x={160} y={595} at={L(3, 0.0)} tex={a3} size={62} />
      <TX x={160} y={715} at={L(4, 0.0)} tex={a4} size={62} />
    </>
  );
};

const GRID_ROWS = [String.raw`n^2`, String.raw`-6n`, String.raw`+6`];
const GRID_COLS = [String.raw`n^2`, String.raw`-6n`, String.raw`+4`];
const CELLS = [
  [String.raw`n^4`, String.raw`-6n^3`, String.raw`4n^2`],
  [String.raw`-6n^3`, String.raw`36n^2`, String.raw`-24n`],
  [String.raw`6n^2`, String.raw`-36n`, String.raw`24`],
];
const SolExpand: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const gridOut = 1 - ease(f, L(3, 0.0), 12);
  const hot = ease(f, L(1, 0.0), 10);
  const sumTop = 625 + (230 - 625) * ease(f, L(3, 0.0), 16);
  const CW = 320;
  const X0 = 600;
  return (
    <>
      <TX x={960} y={100} center w={1700} at={2} tex={String.raw`f(f(n))=(\textcolor{#7b61ff}{n^2-6n+6})(\textcolor{#0cc281}{n^2-6n+4})`} size={64} style={{ opacity: ease(f, 2, 12) * (1 - ease(f, L(3, 0.0), 12)) }} />
      <div style={{ opacity: gridOut }}>
        {GRID_COLS.map((t, c) => <TX key={c} x={X0 + c * CW + CW / 2} y={205} center w={CW} at={L(0, 0.05 + c * 0.04)} tex={t} size={56} color={C.primary} />)}
        {GRID_ROWS.map((t, r) => <TX key={r} x={X0 - 130} y={310 + r * 100} center w={200} at={L(0, 0.05 + r * 0.04)} tex={t} size={56} color={C.violet} />)}
        {CELLS.map((row, r) => row.map((t, c) => {
          const idx = r * 3 + c;
          const a = L(0, 0.18 + idx * 0.09);
          const last = r === 2 && c === 2;
          const hasN = !last;
          const bg = last ? `rgba(33,196,93,${0.15 + 0.35 * hot})` : 'rgba(123,97,255,0.1)';
          return (
            <div key={`${r}${c}`} style={{ position: 'absolute', left: X0 + c * CW + 6, top: 295 + r * 100, width: CW - 12, height: 90, borderRadius: 20, background: bg, border: last && hot > 0.5 ? `6px solid ${C.green}` : '3px solid rgba(123,97,255,0.25)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, a, 8) * (hasN ? 1 - 0.55 * hot : 1), transform: `scale(${f >= a ? Math.min(1.04, pop(f, a)) : 0.9})` }}>
              <Tex tex={t} size={56} color={last && hot > 0.5 ? C.green : undefined} />
            </div>
          );
        }))}
        <TX x={X0 + 3 * CW + 20} y={510} at={L(1, 0.15)} tex={String.raw`6\times4=24`} size={52} color={C.green} />
        <LB x={X0 + 3 * CW + 20} y={440} at={L(1, 0.3)} size={38} color={C.green}>no n here</LB>
      </div>
      <TX x={960} y={sumTop} center w={1700} at={L(2, 0.25)} tex={String.raw`n^4-12n^3+46n^2-60n+24`} size={72} />
      <TX x={960} y={395} center w={1700} at={L(3, 0.35)} tex={String.raw`\textcolor{#7b61ff}{n(n^3-12n^2+46n-60)}+\textcolor{#0cc281}{24}`} size={72} />
      {f >= L(4, 0.2) && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 560, display: 'flex', justifyContent: 'center', transform: `scale(${Math.min(1.04, pop(f, L(4, 0.2)))})` }}>
          <div style={{ padding: '14px 44px', border: `8px solid ${C.violet}`, borderRadius: 30, background: C.card }}>
            <Tex tex={String.raw`f(f(n))=\textcolor{#7b61ff}{n\times(\text{something})}+\textcolor{#0cc281}{24}`} size={84} />
          </div>
        </div>
      )}
    </>
  );
};

const SolDivide: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const slide = ease(f, L(1, 0.35), 18);
  const goal = pop(f, L(2, 0.35));
  return (
    <>
      <TX x={960} y={110} center w={1700} at={2} tex={String.raw`f(f(n))=\textcolor{#7b61ff}{n\times(\text{something})}+\textcolor{#0cc281}{24}`} size={76} />
      <Badge x={1700} y={125} at={L(0, 0.55)} ok size={70} />
      <LB x={960} y={235} w={1200} align="center" at={L(0, 0.3)} size={42} color={C.violet}>this part is divisible by n</LB>
      <LB x={960} y={298} w={1400} align="center" at={L(1, 0.0)} size={40}>take away the multiple of n</LB>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 350, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, L(1, 0.0)) }}>
        <span style={{ display: 'inline-block', opacity: 1 - slide, transform: `translate(${-140 * slide}px, ${-70 * slide}px)` }}>
          <Tex tex={String.raw`\textcolor{#7b61ff}{n\times(\text{something})}\;+`} size={84} />
        </span>
        <span style={{ display: 'inline-block', transform: `scale(${1 + 0.25 * slide})` }}><Tex tex="24" size={96} color={C.green} /></span>
      </div>
      {f >= L(2, 0.35) && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 515, display: 'flex', justifyContent: 'center', transform: `scale(${Math.min(1.05, goal)})` }}>
          <div style={{ padding: '10px 50px', border: `8px solid ${C.green}`, background: C.card, borderRadius: 32, whiteSpace: 'nowrap', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 20 }}>
            <Tex tex="n" size={86} color={C.violet} /> must divide <Tex tex="24" size={90} color={C.green} />
          </div>
        </div>
      )}
      <Card x={140} y={710} w={780} h={110} at={L(3, 0.1)} border={C.green} style={{ display: 'flex', alignItems: 'center', gap: 24, paddingLeft: 36 }}>
        <Tex tex={String.raw`3\mid 24`} size={64} />
        <Tick size={64} />
        <span style={{ fontSize: 48, fontWeight: 800, color: C.green, whiteSpace: 'nowrap' }}>3 works</span>
      </Card>
      <Card x={980} y={710} w={780} h={110} at={L(3, 0.5)} border={C.red} style={{ display: 'flex', alignItems: 'center', gap: 24, paddingLeft: 36 }}>
        <Tex tex={String.raw`5\nmid 24`} size={64} />
        <Cross size={64} />
        <span style={{ fontSize: 48, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>5 fails</span>
      </Card>
    </>
  );
};

const PAIRCOL = [C.primary, C.violet, C.blue, C.amber];
const SolCount: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const X = (n: number) => 110 + (n - 1) * (1700 / 23);
  const BASE = 590;
  const DIV = [1, 2, 3, 4, 6, 8, 12, 24];
  const pairs: [number, number][] = [[1, 24], [2, 12], [3, 8], [4, 6]];
  const pAt = [L(1, 0.1), L(1, 0.36), L(1, 0.58), L(1, 0.8)];
  const fade = 1 - 0.85 * ease(f, L(3, 0.0), 12);
  const end = L(3, 0.78);
  return (
    <>
      <div style={{ opacity: fade }}>
        <LB x={960} y={110} w={1200} align="center" at={L(0, 0.1)} size={54} color={C.ink}>divisors of 24, in pairs</LB>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <line x1={80} y1={BASE} x2={1840} y2={BASE} stroke={C.line} strokeWidth={8} strokeLinecap="round" opacity={ease(f, 2, 10)} />
          {pairs.map(([a, b], i) => {
            const x1 = X(a);
            const x2 = X(b);
            const h = Math.min((x2 - x1) * 0.26, 330);
            const p = ease(f, pAt[i], 16);
            return (
              <path key={i} d={`M ${x1} ${BASE} C ${x1} ${BASE - h * 1.33}, ${x2} ${BASE - h * 1.33}, ${x2} ${BASE}`} fill="none" stroke={PAIRCOL[i]} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            );
          })}
        </svg>
        {range(24).map((k) => {
          const n = k + 1;
          const d = DIV.includes(n);
          const pi = pairs.findIndex(([a, b]) => a === n || b === n);
          const lit = d && pi >= 0 && f >= pAt[pi];
          return (
            <div key={n} style={{ position: 'absolute', left: X(n) - 36, top: BASE + 14, width: 72, textAlign: 'center', fontSize: d ? 50 : 30, fontWeight: 900, color: lit ? PAIRCOL[pi] : d ? C.ink : C.muted, opacity: ease(f, 3 + k * 0.5, 8) * (d ? 1 : 0.7) }}>{n}</div>
          );
        })}
        <ChipRow x0={430} y={720} size={80} gap={14} slots={DIV.map((v, i) => ({ v: String(v), at: L(2, 0.05 + i * 0.05), color: PAIRCOL[pairs.findIndex(([a, b]) => a === v || b === v)] }))} />
        <Pill x={1450} y={715} w={330} h={90} at={L(2, 0.5)} bg={C.card} color={C.green} border={C.green} size={46}><Tick size={46} /> all ≤ 100</Pill>
        <Pill x={110} y={715} w={290} h={90} at={L(2, 0.0)} bg={C.violet} size={50}><Tex tex="8" size={56} color="#fff" /> divisors</Pill>
      </div>
      <Answer x={820} y={400} value="8" start={end} chime={CHIME} />
      <LB x={1010} y={365} at={end} size={90} color={C.green} weight={900}>= choice C</LB>
    </>
  );
};

const TinyMachine: React.FC<{ x: number; y: number; n: number; at: number; color: string; first?: string; last?: string; scale?: number }> = ({ x, y, n, at: a, color, first = 'n', last, scale = 1 }) => {
  const f = useCurrentFrame();
  const bw = 92 * scale;
  const gap = 56 * scale;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, opacity: ease(f, a, 10) }}>
      <div style={{ width: 84 * scale, height: 84 * scale, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 52 * scale, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{first}</div>
      {range(n).map((i) => (
        <div key={i} style={{ width: bw, height: bw, borderRadius: 18, border: `7px solid ${color}`, color, fontSize: 64 * scale, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, boxSizing: 'border-box' }}>f</div>
      ))}
      {last && <div style={{ fontSize: 48 * scale, fontWeight: 900, color }}>{last}</div>}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const p1Out = 1 - ease(f, L(5, 0.0), 12); // page 1 (L2-L4) fades when f(8) arrives
  const p0Out = 1 - ease(f, L(2, 0.0), 12);
  const p2Out = 1 - ease(f, L(7, 0.0), 12);
  return (
    <>
      {/* page 0: remainders (L0-L1) */}
      <div style={{ opacity: p0Out }}>
        <Card x={200} y={190} w={720} h={230} at={L(0, 0.3)} border={C.violet} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>a multiple of n</div>
          <div style={{ fontSize: 64, fontWeight: 900 }}>leaves remainder <span style={{ color: C.violet }}>0</span></div>
        </Card>
        <LB x={960} y={265} w={180} align="center" at={L(1, 0.1)} size={90} color={C.muted}>→</LB>
        <Card x={1010} y={190} w={720} h={230} at={L(1, 0.15)} bg={C.violet} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap', gap: 18 }}>
          <Tex tex="n" size={80} color="#fff" /> acts like <Tex tex="0" size={80} color="#fff" />
        </Card>
      </div>
      {/* page 1: f(n) acts like f(0) (L2-L4) */}
      <div style={{ opacity: p1Out }}>
        <Pill x={160} y={125} w={330} h={84} at={L(2, 0.0)} size={48}><Tex tex="n" size={54} color="#fff" /> acts like <Tex tex="0" size={54} color="#fff" /></Pill>
        <TX x={160} y={250} at={L(2, 0.3)} tex={String.raw`f(n)=\underbrace{\textcolor{#7b61ff}{n^2-6n}}_{\text{a multiple of }n}+8`} size={76} />
        <TX x={160} y={500} at={L(3, 0.35)} tex={String.raw`f(n)\;\text{acts like}\;f(0)=\textcolor{#0cc281}{8}`} size={76} />
        <div style={{ position: 'absolute', left: 120, top: 650, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <div style={{ width: 84, height: 84, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 52, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(4, 0.0), 10) }}>n</div>
          <span style={{ fontSize: 50, fontWeight: 900, color: C.muted, ...fadeUp(f, L(4, 0.05), 10) }}>→</span>
          <div style={{ width: 92, height: 92, borderRadius: 18, border: `7px solid ${C.primary}`, color: C.primary, fontSize: 64, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, boxSizing: 'border-box', ...fadeUp(f, L(4, 0.1), 10) }}>f</div>
          <span style={{ fontSize: 50, fontWeight: 900, color: C.muted, ...fadeUp(f, L(4, 0.2), 10) }}>→</span>
          <div style={{ fontSize: 50, fontWeight: 900, color: C.green, border: `6px solid ${C.green}`, borderRadius: 24, padding: '6px 24px', ...fadeUp(f, L(4, 0.25), 10) }}>acts like 8</div>
          <span style={{ fontSize: 50, fontWeight: 900, color: C.muted, ...fadeUp(f, L(4, 0.45), 10) }}>→</span>
          <div style={{ width: 92, height: 92, borderRadius: 18, border: `7px solid ${C.red}`, color: C.red, fontSize: 64, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, boxSizing: 'border-box', ...fadeUp(f, L(4, 0.5), 10) }}>f</div>
          <span style={{ fontSize: 50, fontWeight: 900, color: C.muted, ...fadeUp(f, L(4, 0.65), 10) }}>→</span>
          <div style={{ ...fadeUp(f, L(4, 0.7), 10) }}><Tex tex={String.raw`\text{acts like }f(8)`} size={58} color={C.violet} /></div>
        </div>
      </div>
      {/* page 2: f(8)=24 and the shortcut (L5-L6) */}
      {f >= L(5, 0.0) && (
        <div style={{ opacity: p2Out }}>
          <TX x={960} y={130} center w={1200} at={L(5, 0.0)} tex={String.raw`0\to 8\to 24`} size={80} color={C.violet} />
          <TX x={960} y={320} center w={1700} at={L(5, 0.35)} tex={String.raw`f(8)=64-48+8=\textcolor{#0cc281}{24}`} size={100} />
          <TX x={960} y={500} center w={1700} at={L(6, 0.15)} tex={String.raw`n\text{ must divide }24`} size={76} />
          {f >= L(6, 0.55) && (
            <div style={{ position: 'absolute', left: 0, width: 1920, top: 640, display: 'flex', justifyContent: 'center', transform: `scale(${Math.min(1.05, pop(f, L(6, 0.55)))})` }}>
              <div style={{ padding: '10px 50px', border: `8px solid ${C.violet}`, borderRadius: 30, background: C.violetSoft, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
                shortcut: compute <Tex tex="f(f(0))" size={72} />
              </div>
            </div>
          )}
        </div>
      )}
      {/* page 3: nested three or four deep (L7) */}
      {f >= L(7, 0.0) && (
        <>
          <Card x={100} y={150} w={820} h={600} at={L(7, 0.05)} border={C.red}>
            <div style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.red, paddingTop: 22 }}>expanding = huge</div>
            <TinyMachine x={170} y={250} n={4} at={L(7, 0.2)} color={C.red} scale={0.85} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center' }}><Tex tex={String.raw`n^{16}+\cdots`} size={90} color={C.red} /></div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, L(7, 0.5), 10) }}>four f's: a monster</div>
          </Card>
          <Card x={1000} y={150} w={820} h={600} at={L(7, 0.4)} border={C.green}>
            <div style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.green, paddingTop: 22 }}>plug in 0 = quick</div>
            <TinyMachine x={1070} y={250} n={4} at={L(7, 0.55)} color={C.green} first="0" scale={0.85} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', ...fadeUp(f, L(7, 0.7)) }}><Tex tex={String.raw`0\to\;\cdot\to\;\cdot\to\;\cdot\to\;\cdot`} size={50} color={C.green} /></div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, L(7, 0.8), 10) }}>just four small steps</div>
          </Card>
        </>
      )}
    </>
  );
};

const TrapCard: React.FC<{ y: number; h: number; at: number; letter: string; num: string; children?: React.ReactNode }> = ({ y, h, at: a, letter, num, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: 1720, height: h, borderRadius: 30, background: 'rgba(239,67,67,0.07)', border: `6px solid ${C.red}`, boxSizing: 'border-box', ...fadeUp(f, a, 12) }}>
      <div style={{ position: 'absolute', left: 26, top: h / 2 - 48, width: 200, height: 96, borderRadius: 24, background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <span style={{ fontSize: 38, opacity: 0.85 }}>{letter}</span>{num}
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const X = 270;
  const DIV = ['1', '2', '3', '4', '6', '8', '12', '24'];
  const chipsB: Slot[] = DIV.map((v, i) => ({ v, at: L(3, 0.05 + i * 0.03), miss: v === '1' || v === '24' ? L(3, 0.55) : undefined, ok: v === '1' || v === '24' ? L(4, 0.1) : undefined }));
  const chipsD: Slot[] = DIV.map((v, i) => ({ v, at: L(5, 0.0 + i * 0.02), ring: v === '12' ? L(5, 0.35) : undefined, color: v === '12' ? C.violet : C.primary }));
  return (
    <>
      <TrapCard y={115} h={195} at={L(0, 0.0)} letter="A" num="4">
        <TX x={X} y={14} at={L(0, 0.4)} tex={String.raw`\text{divisors of }f(0)=8:\;1,2,4,8\to 4`} size={50} />
        <TX x={X} y={102} at={L(1, 0.2)} tex={String.raw`\text{two f's: need }f(f(0))=24`} size={50} color={C.red} />
        {f >= L(0, 0.8) && (
          <div style={{ position: 'absolute', right: 40, top: 22, transform: `scale(${Math.min(1.08, pop(f, L(0, 0.8)))})` }}>
            <svg width={130} height={130} viewBox="0 0 100 100"><polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill={C.red} /><text x="50" y="62" textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff" fontFamily="Nunito, sans-serif">STOP</text></svg>
          </div>
        )}
      </TrapCard>
      <TrapCard y={325} h={125} at={L(2, 0.0)} letter="E" num="24">
        <LB x={X} y={30} w={1400} at={L(2, 0.35)} size={50} color={C.ink}>24 is the number n must divide, not the count</LB>
      </TrapCard>
      <TrapCard y={465} h={180} at={L(3, 0.0)} letter="B" num="6">
        <ChipRow x0={X} y={50} slots={chipsB} size={84} gap={14} />
        <div style={{ position: 'absolute', left: 1140, top: 28 }}>
          {f < L(4, 0.1) ? (
            <LB x={0} y={0} w={560} at={L(3, 0.5)} size={46} color={C.red}>skip 1 and 24 → 6</LB>
          ) : (
            <>
              <LB x={0} y={0} w={560} at={L(4, 0.1)} size={44} color={C.green}>1 divides everything</LB>
              <TX x={0} y={72} at={L(4, 0.55)} tex={String.raw`24\div 24=1`} size={48} color={C.green} />
            </>
          )}
        </div>
      </TrapCard>
      <TrapCard y={660} h={140} at={L(5, 0.0)} letter="D" num="12">
        <ChipRow x0={X} y={30} slots={chipsD} size={78} gap={12} />
        <LB x={1130} y={36} w={600} at={L(5, 0.4)} size={42} color={C.ink}>just one n that works</LB>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <LB x={960} y={120} w={900} align="center" at={4} size={44} color={C.muted}>new function</LB>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 200, display: 'flex', justifyContent: 'center', ...fadeUp(f, L(0, 0.05)) }}>
        <Tex tex={GX} size={120} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 430, display: 'flex', justifyContent: 'center', ...fadeUp(f, L(1, 0.1)) }}>
        <Tex tex={String.raw`1\le n\le \colorbox{#fff0a8}{$50$}`} size={90} />
      </div>
      <LB x={960} y={600} w={1600} align="center" at={L(1, 0.45)} size={64} color={C.ink}>is <span style={{ whiteSpace: 'nowrap' }}>g(g(n))</span> divisible by n?</LB>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const end = L(5, 0.78);
  const PAIRS: [number, number][] = [[1, 80], [2, 40], [4, 20], [5, 16], [8, 10]];
  const grey = ease(f, L(4, 0.6), 12);
  return (
    <>
      <TX x={160} y={110} at={L(0, 0.3)} tex={String.raw`g(0)=10`} size={80} />
      <TX x={160} y={225} at={L(1, 0.3)} tex={String.raw`g(10)=100-30+10=\textcolor{#7b61ff}{80}`} size={80} />
      {f >= L(2, 0.3) && (
        <div style={{ position: 'absolute', left: 160, top: 345, padding: '6px 36px', border: `8px solid ${C.green}`, borderRadius: 26, background: C.card, transform: `scale(${Math.min(1.05, pop(f, L(2, 0.3)))})`, transformOrigin: '0 50%' }}>
          <Tex tex={String.raw`n\mid 80`} size={80} />
        </div>
      )}
      {PAIRS.map(([a, b], i) => {
        const st = L(3, 0.05 + i * 0.16);
        const x = 90 + i * 352;
        const dead = b === 80;
        const gr = dead ? grey : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 520, width: 330, height: 120, borderRadius: 28, background: C.card, border: `6px solid ${PAIRCOL[i % 4]}`, boxSizing: 'border-box', boxShadow: '0 6px 18px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, st, 10) }}>
            <span>{a}</span><span style={{ color: C.muted, fontSize: 40 }}>·</span>
            <span style={{ color: dead && gr > 0.5 ? C.red : C.ink, textDecoration: dead && gr > 0.5 ? 'line-through' : undefined, opacity: 1 - 0.5 * gr }}>{b}</span>
          </div>
        );
      })}
      <Pill x={120} y={690} w={420} h={90} at={L(4, 0.1)} bg={C.violet} size={52}>10 divisors</Pill>
      {f >= L(4, 0.5) && (
        <>
          <div style={{ position: 'absolute', left: 90, top: 660, width: 1700, height: 0, borderTop: `7px dashed ${C.red}`, opacity: 0, }} />
          <Pill x={600} y={690} w={600} h={90} at={L(4, 0.5)} bg={C.card} color={C.red} border={C.red} size={48}><Tex tex={String.raw`n\le 50:\;80\text{ is too big}`} size={52} color={C.red} /></Pill>
        </>
      )}
      <Answer x={1600} y={270} value="9" start={end} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <LB x={960} y={130} w={1700} align="center" at={L(0, 0.05)} size={74} color={C.ink} weight={900}>Dividing by <Tex tex="n" size={80} color={C.violet} />? It acts like <Tex tex="0" size={80} color={C.violet} />.</LB>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 280, display: 'flex', justifyContent: 'center', ...fadeUp(f, L(0, 0.6)) }}>
        <div style={{ padding: '12px 46px', border: `8px solid ${C.violet}`, borderRadius: 30, background: C.card, whiteSpace: 'nowrap', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 16 }}>
          Plug in 0: <Tex tex="n" size={70} color={C.violet} /> must divide <Tex tex="f(f(0))" size={72} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 450, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, L(1, 0.15)) }}>
        <Tex tex={String.raw`f(f(0))=\textcolor{#0cc281}{24}`} size={84} />
        <span style={{ fontSize: 70, color: C.muted }}>→</span>
        <span style={{ fontSize: 72, fontWeight: 900, color: C.green }}>8 divisors</span>
      </div>
      <Pill x={620} y={640} w={680} h={100} at={L(2, 0.15)} bg={C.amber} size={56}>check the range!</Pill>
      <SignOff start={at(s, 3, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause([
    <Tex key="a" tex={FX} size={64} />,
    <span key="b">For how many <Tex tex="n" size={56} /> from 1 to 100</span>,
    <span key="c" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>is <Tex tex="f(f(n))" size={64} /> divisible by <Tex tex="n" size={56} />?</span>,
  ], true),
  'sol1-try': SolTry,
  'sol1-factor': SolFactor,
  'sol1-expand': SolExpand,
  'sol1-divide': SolDivide,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause([
    <Tex key="a" tex={GX} size={64} />,
    <span key="b">For how many <Tex tex="n" size={56} /> from 1 to 50</span>,
    <span key="c" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>is <Tex tex="g(g(n))" size={64} /> divisible by <Tex tex="n" size={56} />?</span>,
  ], false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the formula over a two-box function machine, n → [f] → [f] → ?. No 8, no 24, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="r" style={{ color: C.red }}>4?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
      <div style={{ background: C.card, borderRadius: 30, padding: '12px 30px', whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
        <Tex tex={FX} size={64} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 92, height: 92, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 62, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>n</div>
        <span style={{ fontSize: 52, fontWeight: 900, color: C.muted }}>→</span>
        {[0, 1].map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 130, height: 130, borderRadius: 28, border: `9px solid ${i === 1 ? C.red : C.primary}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 86, fontWeight: 900, fontStyle: 'italic', color: i === 1 ? C.red : C.primary }}>f</div>
            <span style={{ fontSize: 52, fontWeight: 900, color: C.muted }}>→</span>
          </div>
        ))}
        <div style={{ width: 100, height: 100, borderRadius: 24, border: `8px dashed ${C.muted}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: C.muted }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
