import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-swap-twice-function';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // even / +c
const VIO = C.violet; // odd / -c
const OK = C.green;
const RED = C.red;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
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

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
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

const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label: React.ReactNode }> = ({ x1, x2, y, start, end = INF, color = C.ink, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xe = lerp(x1, x2, ease(f, start, 14));
  return (
    <>
      <Ov>
        <path d={`M${x1},${y + 14} L${x1},${y} L${xe},${y} M${xe},${y + 14} L${xe},${y}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" opacity={fade(f, start, end)} />
      </Ov>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - 10, transform: 'translate(-50%, -100%)', fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: fade(f, start + 4, end) }}>{label}</div>
    </>
  );
};

/** Straight arrow with a head, drawn from (x1,y) to (x2,y) over `dur` frames. */
const Arrow: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label?: string }> = ({ x1, x2, y, start, end = INF, color = C.ink, label = 'f' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const xe = lerp(x1, x2, p);
  return (
    <>
      <Ov>
        <g opacity={fade(f, start, end)}>
          <line x1={x1} y1={y} x2={xe - 12} y2={y} stroke={color} strokeWidth={7} strokeLinecap="round" />
          {p > 0.6 && <polygon points={`${xe},${y} ${xe - 26},${y - 16} ${xe - 26},${y + 16}`} fill={color} />}
        </g>
      </Ov>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - 78, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, fontStyle: 'italic', color, opacity: fade(f, start + 4, end) }}>{label}</div>
    </>
  );
};

/** Curved arrow on a quadratic Bezier. */
const QArrow: React.FC<{ p0: [number, number]; c: [number, number]; p1: [number, number]; start: number; color?: string; w?: number; head?: number }> = ({ p0, c, p1, start, color = C.ink, w = 8, head = 30 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 20);
  if (p <= 0) return null;
  const ang = Math.atan2(p1[1] - c[1], p1[0] - c[0]);
  const a1 = ang + 2.6, a2 = ang - 2.6;
  const tip = p1;
  const h1 = [tip[0] + head * Math.cos(a1), tip[1] + head * Math.sin(a1)];
  const h2 = [tip[0] + head * Math.cos(a2), tip[1] + head * Math.sin(a2)];
  return (
    <>
      <path d={`M${p0[0]},${p0[1]} Q${c[0]},${c[1]} ${p1[0]},${p1[1]}`} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeDasharray="1" strokeDashoffset={1 - p} strokeLinecap="round" />
      {p > 0.85 && <polygon points={`${tip[0]},${tip[1]} ${h1[0]},${h1[1]} ${h2[0]},${h2[1]}`} fill={color} />}
    </>
  );
};

// ---------- the rule cards (top strip) ----------
const Strip: React.FC<{ start?: number; end?: number }> = ({ start = -99, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const card = (x: number, w: number, color: string, name: string, tex: string) => (
    <div style={{ position: 'absolute', left: x, top: 122, width: w, height: 94, boxSizing: 'border-box', background: '#fff', border: `4px solid ${color}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, boxShadow: '0 4px 16px rgba(30,40,80,0.07)' }}>
      <span style={{ color, fontSize: 38, fontWeight: 900 }}>{name}</span>
      <Tex tex={tex} size={52} />
    </div>
  );
  return (
    <div style={{ opacity: ease(f, start, 12) * (1 - ease(f, end - 8, 8)) }}>
      {card(60, 900, GRN, 'Rule 1', T`f(n)+f(n+1)=2n+1`)}
      {card(990, 870, VIO, 'Rule 2', T`f(f(n))=n`)}
    </div>
  );
};

// ---------- number line ----------
const NL: React.FC<{ y: number; xOf: (v: number) => number; lo: number; hi: number; every: number; labelEvery?: number; start?: number; end?: number; lit?: (v: number) => number }> = ({ y, xOf, lo, hi, every, labelEvery = every, start = -99, end = INF, lit }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const vals: number[] = [];
  for (let v = Math.ceil(lo / every) * every; v <= hi; v += every) vals.push(v);
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ opacity: o }}>
      <Ov>
        <line x1={xOf(lo) - 20} y1={y} x2={xOf(hi) + 20} y2={y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        {vals.map((v) => {
          const lt = lit ? lit(v) : -1;
          const on = lt >= 0 && f >= lt;
          const col = on ? (v % 2 === 0 ? GRN : VIO) : C.muted;
          return <line key={v} x1={xOf(v)} y1={y - (on ? 22 : 14)} x2={xOf(v)} y2={y + (on ? 22 : 14)} stroke={col} strokeWidth={on ? 9 : 5} strokeLinecap="round" />;
        })}
      </Ov>
      {vals.filter((v) => v % labelEvery === 0).map((v) => {
        const lt = lit ? lit(v) : -1;
        const on = lt >= 0 && f >= lt;
        return (
          <div key={v} style={{ position: 'absolute', left: xOf(v), top: y + 32, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: on ? (v % 2 === 0 ? GRN : VIO) : C.muted, whiteSpace: 'nowrap' }}>
            {v < 0 ? `−${-v}` : v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card (also the pause card) ----------
const Choice: React.FC<{ x: number; y: number; show: number; lit?: (i: number) => [number, number]; red?: number; end?: number }> = ({ x, y, show, lit, red = -1, end = INF }) => {
  const f = useCurrentFrame();
  const vals = ['50', '100', '101', '102', '201'];
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 8, 8) }}>
      {vals.map((c, i) => {
        const [a, b] = lit ? lit(i) : [INF, INF];
        const on = f >= a && f < b;
        const bad = i === red;
        return (
          <div key={i} style={{ ...fadeUp(f, show + i * 3, 10), background: bad ? RED : on ? GRN : C.card, color: bad || on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: bad || on ? '#fff' : C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ narrow?: boolean; t: [number, number, number, number]; mk?: number }> = ({ narrow = false, t, mk = INF }) => {
  const f = useCurrentFrame();
  const w = narrow ? 1290 : 1720;
  const x = narrow ? 60 : 100;
  const h = narrow ? 600 : 470;
  const rowX = 150;
  const r4y = narrow ? 470 : 480;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 122, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t[0] - 4, 10) }} />
      <div style={{ position: 'absolute', left: rowX, top: 150, display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap', ...fadeUp(f, t[0], 10) }}>
        <Tex tex={T`f:\mathbb{Z}\to\mathbb{Z}`} size={58} />
        <span style={{ fontSize: 44, fontWeight: 700, color: C.muted }}>integers in, integers out</span>
      </div>
      <div style={{ position: 'absolute', left: rowX, top: 246, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, t[1], 10) }}>
        <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 40, fontWeight: 900 }}>Rule 1</span>
        <span style={{ fontSize: 58 }}>
          <Tex tex={T`f(n)+`} size={58} />
          <Mark on={mk}><Tex tex={T`f(n+1)`} size={58} /></Mark>
          <Tex tex={T`=2n+1`} size={58} />
        </span>
      </div>
      {mk < INF && (
        <div style={{ position: 'absolute', left: rowX + 330, top: 322, fontSize: 40, fontWeight: 800, color: GRN, whiteSpace: 'nowrap', ...fadeUp(f, mk + 4, 10) }}>↑ the next number</div>
      )}
      <div style={{ position: 'absolute', left: rowX, top: 380, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, t[2], 10) }}>
        <span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 40, fontWeight: 900 }}>Rule 2</span>
        <Tex tex={T`f(f(n))=n`} size={58} />
      </div>
      <div style={{ position: 'absolute', left: rowX, top: r4y, width: w - 120, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0 14px', fontSize: 50, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, t[3], 10) }}>
        <span>How many integers from</span><Tex tex={T`-100`} size={52} /><span>to</span><Tex tex={T`100`} size={52} /><span>could be</span><Tex tex={T`f(0)`} size={52} /><span>?</span>
      </div>
    </>
  );
};

const PX = 1000; // right panel x

// ---------- intro ----------
const Jacket: React.FC<{ x: number; y: number; color: string; s?: number; o?: number }> = ({ x, y, color, s = 1, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <path d="M-52,-80 L-20,-96 Q0,-66 20,-96 L52,-80 L100,-8 L72,20 L54,-2 L54,80 L-54,80 L-54,-2 L-72,20 L-100,-8 Z" fill={color} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
    <line x1={0} y1={-70} x2={0} y2={80} stroke="#fff" strokeWidth={5} strokeDasharray="10 8" />
  </g>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = at(scene, 0, 0), L2 = at(scene, 1, 0);
  const sw = ease(f, at(scene, 0, 0.18), 28) - ease(f, at(scene, 0, 0.52), 28); // 0 home, 1 swapped
  const ax = lerp(700, 1220, sw), bx = lerp(1220, 700, sw);
  const bump = Math.sin(Math.PI * sw) * 85;
  const m = ease(f, L2, 18); // jackets -> chips
  const jo = 1 - m;
  const nameO = 1 - ease(f, L2 - 10, 10);
  void L;
  const chip = (x: number, color: string, txt: React.ReactNode, size: number) => (
    <div style={{ position: 'absolute', left: x - 110, top: 420 - 110, width: 220, height: 220, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, fontStyle: 'italic', transform: `scale(${pop(f, L2 + 2)})`, boxShadow: '0 10px 30px rgba(30,40,80,0.15)' }}>{txt}</div>
  );
  return (
    <>
      <Ov>
        <Jacket x={ax} y={420 - bump} color={GRN} s={1.5 * (1 - 0.4 * m)} o={jo} />
        <Jacket x={bx} y={420 + bump} color={VIO} s={1.5 * (1 - 0.4 * m)} o={jo} />
        <QArrow p0={[780, 300]} c={[960, 170]} p1={[1140, 300]} start={L2 + 14} color={C.ink} />
        <QArrow p0={[1140, 540]} c={[960, 670]} p1={[780, 540]} start={L2 + 26} color={C.ink} />
      </Ov>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: nameO }}>
        <Chip x={700} y={190} center start={4} color={GRN} size={44}>you</Chip>
        <Chip x={1220} y={190} center start={4} color={VIO} size={44}>friend</Chip>
      </div>
      {f >= L2 && chip(700, GRN, 'n', 110)}
      {f >= L2 && chip(1220, VIO, <span style={{ fontSize: 84 }}>f(n)</span>, 84)}
      <Label x={960} y={150} center start={L2 + 30} size={60} color={C.ink} weight={900}><i>f</i></Label>
      <Label x={960} y={625} center start={L2 + 40} size={60} color={C.ink} weight={900}><i>f</i></Label>
      <Eq x={960} y={720} center tex={T`f(f(n))=n`} start={L2 + 52} size={84} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const hl = (i: number): [number, number] => {
    const starts = [S(4, 0.05), S(4, 0.42), S(4, 0.68), S(5, 0.05), S(5, 0.55)];
    return [starts[i], i < 4 ? starts[i + 1] : S(6, 0)];
  };
  return (
    <>
      <QCard t={[S(0, 0.1), S(0, 0.1), S(0, 0.1), S(0, 0.1)]} mk={S(1, 0.55)} />
      <Choice x={290} y={680} show={S(0, 0.1)} lit={hl} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const xOf = (v: number) => 960 + 200 * v;
  return (
    <>
      <Strip start={0} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 265, textAlign: 'center', fontSize: 64, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, S(0, 0.05), 10) }}>
        Rules hold for <Mark on={S(0, 0.25)}>EVERY integer n</Mark>
      </div>
      <NL y={450} xOf={xOf} lo={-3} hi={3} every={1} start={S(0, 0.1)} lit={(v) => S(0, 0.35 + (v + 3) * 0.08)} />
      <Label x={xOf(-2)} y={360} center start={S(0, 0.5)} size={44} color={VIO}>negatives too</Label>
      <div style={{ position: 'absolute', left: 960, top: 650, transform: `translateX(-50%) scale(${pop(f, S(1, 0.1))})`, display: f >= S(1, 0.1) ? 'block' : 'none' }}>
        <div style={{ border: `6px solid ${VIO}`, background: '#fff', borderRadius: 26, padding: '6px 40px', boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
          <Tex tex={T`f(0)=c`} size={84} />
        </div>
      </div>
      <Label x={1215} y={655} start={S(1, 0.35)} size={80} color={RED} weight={900}>?</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard narrow t={[-99, -99, -99, -99]} />
    <Choice x={60} y={740} show={-99} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Strip />
    <Eq x={160} y={380} tex={T`-30 \le f(0) \le 40`} start={-99} size={80} />
    <Label x={160} y={520} start={-99} size={62} color={C.muted}>How many integers can f(0) be?</Label>
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the table ----------
const ROWS: { n: number; v: string }[] = [
  { n: -1, v: '-1-c' },
  { n: 0, v: 'c' },
  { n: 1, v: '1-c' },
  { n: 2, v: '2+c' },
  { n: 3, v: '3-c' },
];
const TX = 300, TW = 600, TY = 300, TH = 82;

const Table: React.FC<{ fills: number[]; pulse?: [number, number] }> = ({ fills, pulse }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY - 70, width: TW, height: 64, display: 'flex', fontSize: 48, fontWeight: 900, color: C.muted }}>
        <div style={{ width: 200, textAlign: 'center' }}><i>n</i></div>
        <div style={{ width: 400, textAlign: 'center' }}><i>f</i>(<i>n</i>)</div>
      </div>
      {ROWS.map((r, i) => {
        const even = r.n % 2 === 0;
        const col = even ? GRN : VIO;
        const on = f >= fills[i];
        const pl = pulse && f >= pulse[0] && f < pulse[1] ? 1 + 0.07 * Math.sin(((f - pulse[0]) / 12) * Math.PI) : 1;
        return (
          <div key={r.n} style={{ position: 'absolute', left: TX, top: TY + i * TH, width: TW, height: TH - 8, borderRadius: 16, background: on ? (even ? C.primarySoft : C.violetSoft) : '#fff', border: `3px solid ${on ? col : C.line}`, display: 'flex', alignItems: 'center', boxSizing: 'border-box' }}>
            <div style={{ width: 200, textAlign: 'center' }}><Tex tex={`${r.n}`} size={52} color={col} /></div>
            <div style={{ width: 400, textAlign: 'center', transform: `scale(${on ? pl * (fills[i] > -90 ? pop(f, fills[i]) : 1) : 1})` }}>
              {on ? <Tex tex={r.v} size={56} color={col} /> : <span style={{ fontSize: 52, fontWeight: 900, color: C.line }}>?</span>}
            </div>
          </div>
        );
      })}
    </>
  );
};

const Steps: React.FC<{ from: number; to: number; head: string; lines: [string, number][] }> = ({ from, to, head, lines }) => (
  <Win from={from} to={to}>
    <Label x={PX} y={250} start={from} size={44} color={C.muted}>{head}</Label>
    {lines.map(([tex, at0], i) => (
      <Eq key={i} x={PX} y={315 + i * 90} tex={tex} start={at0} size={58} color={i === lines.length - 1 ? GRN : C.ink} />
    ))}
  </Win>
);

const Sol1Table: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const fills = [S(4, 0.95), S(0, 0.5), S(1, 0.85), S(2, 0.85), S(3, 0.85)];
  return (
    <>
      <Strip />
      <Table fills={fills} />
      <Steps from={S(1, 0)} to={S(2, 0)} head="n = 0 in rule 1" lines={[[T`f(0)+f(1)=1`, S(1, 0.1)], [T`c+f(1)=1`, S(1, 0.4)], [T`f(1)=1-c`, S(1, 0.75)]]} />
      <Steps from={S(2, 0)} to={S(3, 0)} head="n = 1 in rule 1" lines={[[T`f(1)+f(2)=3`, S(2, 0.1)], [T`(1-c)+f(2)=3`, S(2, 0.4)], [T`f(2)=2+c`, S(2, 0.75)]]} />
      <Steps from={S(3, 0)} to={S(4, 0)} head="n = 2 in rule 1" lines={[[T`f(2)+f(3)=5`, S(3, 0.1)], [T`(2+c)+f(3)=5`, S(3, 0.4)], [T`f(3)=3-c`, S(3, 0.75)]]} />
      <Steps from={S(4, 0)} to={INF} head="n = −1 in rule 1" lines={[[T`f(-1)+f(0)=-1`, S(4, 0.1)], [T`f(-1)+c=-1`, S(4, 0.4)], [T`f(-1)=-1-c`, S(5, 0.4)]]} />
    </>
  );
};

// ---------- solution 1: the pattern ----------
const Sol1Pattern: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const fills = [-99, -99, -99, -99, -99];
  return (
    <>
      <Strip />
      <Table fills={fills} pulse={[S(0, 0.4), S(0, 0.95)]} />
      <Box x={PX - 20} y={240} w={880} h={190} start={S(0, 0.05)} color={C.line}>
        <div style={{ position: 'absolute', left: 36, top: 14, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <span style={{ color: GRN, fontSize: 52, fontWeight: 900 }}>n even</span><Tex tex={T`\to\; n+c`} size={60} color={GRN} />
        </div>
        <div style={{ position: 'absolute', left: 36, top: 100, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <span style={{ color: VIO, fontSize: 52, fontWeight: 900 }}>n odd</span><Tex tex={T`\to\; n-c`} size={60} color={VIO} />
        </div>
      </Box>
      <Win from={S(1, 0)}>
        <Label x={PX} y={446} start={S(1, 0.1)} size={38} color={GRN}>n even, n+1 odd</Label>
        <Eq x={PX} y={484} tex={T`(n+c)+((n+1)-c)=2n+1`} start={S(1, 0.2)} end={S(2, 0.1)} size={50} />
        <Eq x={PX} y={484} tex={T`(n\cancel{+c})+((n+1)\cancel{-c})=2n+1`} start={S(2, 0.1)} size={50} />
        <Label x={PX} y={570} start={S(1, 0.5)} size={38} color={VIO}>n odd, n+1 even</Label>
        <Eq x={PX} y={608} tex={T`(n-c)+((n+1)+c)=2n+1`} start={S(1, 0.6)} end={S(2, 0.3)} size={50} />
        <Eq x={PX} y={608} tex={T`(n\cancel{-c})+((n+1)\cancel{+c})=2n+1`} start={S(2, 0.3)} size={50} />
      </Win>
      <Box x={PX - 20} y={720} w={880} h={100} start={S(3, 0.35)} color={OK}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: OK }}>🔒 the ONLY function rule 1 allows</div>
      </Box>
    </>
  );
};

// ---------- solution 1: test rule two ----------
const LANE = [320, 505, 690];
const CX = { n: 470, a: 830, r: 1270 };
const Lane: React.FC<{ y: number; start: number; end?: number; title: string; sub?: string; subAt?: number; tcolor: string; children?: React.ReactNode }> = ({ y, start, end = INF, title, sub, subAt = 0, tcolor, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = 1 - ease(f, end, 10);
  return (
    <div style={{ opacity: o * ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: 60, top: y - 50, width: 270, fontSize: 42, lineHeight: 1.15, fontWeight: 900, color: tcolor, whiteSpace: 'nowrap' }}>{title}<div style={{ opacity: sub ? ease(f, subAt, 8) : 0 }}>{sub ?? '\u00a0'}</div></div>
      {children}
    </div>
  );
};

const Sol1Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const Z = (c: string) => c; // readability
  void Z;
  const endAll = S(6, 0);
  const ch = (x: number, y: number, st: number, col: (f: number) => string, tex: string, size = 52) => {
    if (f < st) return null;
    return (
      <div style={{ position: 'absolute', left: x, top: y - 42, transform: `translateX(-50%) scale(${pop(f, st)})`, background: col(f), color: '#fff', borderRadius: 999, padding: '4px 30px', height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={size} color="#fff" />
      </div>
    );
  };
  const y0 = LANE[0], y1 = LANE[1], y2 = LANE[2];
  return (
    <>
      <Strip />
      {/* lane 1: c even */}
      <Lane y={y0} start={S(0, 0.3)} end={endAll} title="even n" sub="c even" subAt={S(1, 0)} tcolor={GRN}>
        {ch(CX.n, y0, S(0, 0.3), () => GRN, 'n')}
        <Arrow x1={550} x2={715} y={y0} start={S(0, 0.55)} />
        {ch(CX.a, y0, S(0, 0.7), (ff) => (ff >= S(1, 0.2) ? GRN : '#9aa3b5'), 'n+c')}
        <Arrow x1={950} x2={1100} y={y0} start={S(2, 0.05)} />
        {ch(CX.r, y0, S(2, 0.2), () => GRN, 'n+2c')}
        <Label x={1450} y={y0 - 34} start={S(2, 0.45)} end={S(3, 0.3)} size={44} color={RED}>≠ n unless c = 0</Label>
        <Label x={1450} y={y0 - 34} start={S(3, 0.3)} size={44} color={OK}>c = 0: f(n) = n ✓</Label>
      </Lane>
      {/* lane 2: c odd */}
      <Lane y={y1} start={S(4, 0.0)} end={endAll} title="even n" sub="c odd" subAt={S(4, 0)} tcolor={VIO}>
        {ch(CX.n, y1, S(4, 0.0), () => GRN, 'n')}
        <Arrow x1={550} x2={715} y={y1} start={S(4, 0.1)} />
        {ch(CX.a, y1, S(4, 0.2), () => VIO, 'n+c')}
        <Arrow x1={950} x2={1100} y={y1} start={S(4, 0.45)} />
        {ch(CX.r, y1, S(4, 0.6), () => GRN, T`(n+c)-c`)}
        <Label x={1485} y={y1 - 34} start={S(4, 0.8)} size={44} color={OK}>= n ✓</Label>
      </Lane>
      {/* lane 3: odd n */}
      <Lane y={y2} start={S(5, 0.0)} end={endAll} title="odd n" sub="c odd" subAt={S(5, 0)} tcolor={VIO}>
        {ch(CX.n, y2, S(5, 0.0), () => VIO, 'n')}
        <Arrow x1={550} x2={715} y={y2} start={S(5, 0.1)} />
        {ch(CX.a, y2, S(5, 0.2), () => GRN, 'n-c')}
        <Arrow x1={950} x2={1100} y={y2} start={S(5, 0.45)} />
        {ch(CX.r, y2, S(5, 0.6), () => VIO, 'n')}
        <Label x={1450} y={y2 - 34} start={S(5, 0.8)} size={44} color={OK}>back to n ✓</Label>
      </Lane>
      <div style={{ position: 'absolute', left: 960, top: 420, transform: `translateX(-50%) scale(${pop(f, S(6, 0.1))})`, display: f >= S(6, 0.1) ? 'block' : 'none' }}>
        <div style={{ background: '#fff', border: `8px solid ${OK}`, borderRadius: 32, padding: '14px 56px', fontSize: 88, fontWeight: 900, color: OK, whiteSpace: 'nowrap', boxShadow: '0 10px 30px rgba(33,196,93,0.25)' }}>
          c odd, or c = 0
        </div>
      </div>
    </>
  );
};

// ---------- solution 1: count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const xOf = (v: number) => 960 + 8 * v;
  const f = useCurrentFrame();
  return (
    <>
      <Strip />
      <div style={{ position: 'absolute', left: 960, top: 245, transform: 'translateX(-50%)', background: '#fff', border: `5px solid ${OK}`, borderRadius: 24, padding: '2px 36px', fontSize: 52, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>c odd, or c = 0</div>
      <NL y={520} xOf={xOf} lo={-100} hi={100} every={10} labelEvery={50} start={S(0, 0.1)} />
      <Brace x1={xOf(1)} x2={xOf(99)} y={455} start={S(1, 0.15)} color={GRN} label={<>50 odd</>} />
      <Brace x1={xOf(-99)} x2={xOf(-1)} y={455} start={S(1, 0.6)} color={VIO} label={<>50 odd</>} />
      <Eq x={960} y={640} center tex={T`50+50=100`} start={S(2, 0.1)} end={S(2, 0.55)} size={72} />
      <Eq x={960} y={640} center tex={T`50+50+1=101`} start={S(2, 0.55)} size={72} color={OK} />
      {f >= S(2, 0.5) && (
        <>
          <Ov><circle cx={960} cy={520} r={20} fill={GRN} stroke="#fff" strokeWidth={4} transform={`scale(1)`} /></Ov>
        </>
      )}
      <Badge x={1650} y={740} value="C" start={S(3, 0.9)} r={90} />
      <Chime start={S(3, 0.9)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const xOf = (v: number) => 200 + (v + 4) * (1500 / 9);
  const pairs = [-4, -2, 0, 2, 4];
  const picT = S(5, 0.0);
  return (
    <>
      <Strip />
      <Win to={picT}>
        <Eq x={960} y={235} center tex={T`n=0:\; f(f(0))=0`} start={S(0, 0.4)} size={64} />
        <Eq x={960} y={315} center tex={T`f(0)=c \;\Rightarrow\; f(c)=0`} start={S(1, 0.35)} size={64} />
        <Box x={110} y={410} w={800} h={230} start={S(2, 0.1)} color={GRN}>
          <div style={{ position: 'absolute', left: 30, top: 10, fontSize: 46, fontWeight: 900, color: GRN }}>c even</div>
          <Eq x={30} y={72} tex={T`f(c)=c+c=2c`} start={S(2, 0.2)} size={56} />
          <Eq x={30} y={140} tex={T`2c=0\Rightarrow c=0`} start={S(2, 0.65)} size={56} />
        </Box>
        <Box x={1000} y={410} w={800} h={230} start={S(3, 0.1)} color={VIO}>
          <div style={{ position: 'absolute', left: 30, top: 10, fontSize: 46, fontWeight: 900, color: VIO }}>c odd</div>
          <Eq x={30} y={72} tex={T`f(c)=c-c=0`} start={S(3, 0.2)} size={56} />
          <Label x={30} y={150} start={S(3, 0.55)} size={44} color={OK}>✓ for every odd c</Label>
        </Box>
        <Chip x={960} y={670} center start={S(4, 0.1)} color={OK} size={52}>suspects: odd c, or c = 0</Chip>
        <Chip x={960} y={755} center start={S(4, 0.6)} color={C.blue} size={40} soft>✓ same as Solution 1</Chip>
      </Win>
      <Win from={picT}>
        <Label x={960} y={250} center start={picT + 4} size={54} color={C.ink}>c = 1: f(0) = 1, f(1) = 0</Label>
        <Label x={960} y={320} center start={picT + 10} size={48} color={C.muted}>even n goes to n + 1, odd n goes to n − 1</Label>
        <NL y={620} xOf={xOf} lo={-4} hi={5} every={1} start={picT} lit={() => picT + 6} />
        <Ov>
          {pairs.map((a, k) => {
            const st = picT + 14 + k * 9;
            const p = ease(f, st, 12);
            if (p <= 0) return null;
            const x1 = xOf(a), x2 = xOf(a + 1), r = (x2 - x1) / 2, h = 120;
            return (
              <g key={a} opacity={p}>
                <path d={`M${x1},${600} A${r},${h} 0 0 1 ${x2},${600}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
                <polygon points={`${x1},598 ${x1 - 13},572 ${x1 + 13},572`} fill={C.ink} transform={`rotate(0 ${x1} 598)`} />
                <polygon points={`${x2},598 ${x2 - 13},572 ${x2 + 13},572`} fill={C.ink} />
                <circle cx={x1} cy={620} r={0} />
              </g>
            );
          })}
        </Ov>
        <Box x={260} y={725} w={1400} h={90} start={S(6, 0.3)} color={OK}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: OK }}>Tip: plug in an easy number first</div>
        </Box>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; title: string; sum: string; note: string; sumAt?: number; noteAt?: number }> = ({ from, to = INF, title, sum, note, sumAt, noteAt }) => (
  <Win from={from} to={to}>
    <Box x={300} y={380} w={1320} h={360} start={from} color={RED}>
      <div style={{ position: 'absolute', left: 40, top: 22, fontSize: 56, fontWeight: 900, color: RED }}>{title}</div>
    </Box>
    <Eq x={960} y={500} center tex={sum} start={sumAt ?? from + 6} size={78} />
    <Label x={960} y={640} center start={noteAt ?? from + 14} size={48} color={C.ink}>{note}</Label>
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const red = (i: number) => (i === 0 ? [S(0, 0), S(1, 0)] : i === 1 ? [S(1, 0), S(2, 0)] : i === 3 ? [S(2, 0), S(4, 0)] : [S(4, 0), INF]);
  const f = useCurrentFrame();
  const which = [0, 1, 3, 4].find((i) => f >= red(i)[0] && f < red(i)[1]) ?? -1;
  return (
    <>
      <Strip />
      <Choice x={290} y={250} show={-99} red={which} />
      <TrapCard from={S(0, 0)} to={S(1, 0)} title="A · 50" sum={T`1,3,5,\ldots,99 \;\Rightarrow\; 50`} note="only the positive odd numbers; negatives work too" />
      <TrapCard from={S(1, 0)} to={S(2, 0)} title="B · 100" sum={T`50+50=100`} note="forgot that c = 0 works" />
      <TrapCard from={S(2, 0)} to={S(4, 0)} title="D · 102" sum={T`101+1=102`} sumAt={S(3, 0.1)} note="but there are only 100 odd numbers" noteAt={S(3, 0.5)} />
      <Label x={960} y={540} center start={S(2, 0.25)} end={S(3, 0.1)} size={64} color={RED} weight={900}>one too many!</Label>
      <TrapCard from={S(4, 0)} title="E · 201" sum={T`-100,\ldots,100 \;\Rightarrow\; 201`} note="every value let through: rule 2 skipped" />
    </>
  );
};

// ---------- variant ----------
const VarQ: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strip />
      <Label x={960} y={330} center start={S(0, 0.2)} size={62} color={C.muted}>same two rules</Label>
      <Eq x={960} y={450} center tex={T`-30 \le f(0) \le 40`} start={S(1, 0.5)} size={92} />
      <Label x={960} y={600} center start={S(1, 0.7)} size={64} color={GRN}>How many?</Label>
    </>
  );
};

const VarA: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const xOf = (v: number) => 160 + (v + 30) * (1600 / 70);
  return (
    <>
      <Strip />
      <div style={{ position: 'absolute', left: 960, top: 245, transform: 'translateX(-50%)', background: '#fff', border: `5px solid ${OK}`, borderRadius: 24, padding: '2px 36px', fontSize: 52, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>c odd, or c = 0</div>
      <NL y={540} xOf={xOf} lo={-30} hi={40} every={10} start={S(0, 0.6)} />
      <Brace x1={xOf(-29)} x2={xOf(-1)} y={470} start={S(1, 0.1)} color={VIO} label={<>15 odd</>} />
      <Brace x1={xOf(1)} x2={xOf(39)} y={470} start={S(1, 0.6)} color={GRN} label={<>20 odd</>} />
      <Eq x={960} y={650} center tex={T`15+20+1=36`} start={S(2, 0.45)} size={72} color={OK} />
      <Badge x={1650} y={740} value="36" start={S(2, 0.9)} r={90} />
      <Chime start={S(2, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const card = (y: number, st: number, color: string, head: string, body: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, height: 190, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, st, 12) }}>
      <div style={{ fontSize: 44, fontWeight: 900, color }}>{head}</div>
      <div style={{ fontSize: 62, fontWeight: 800, marginTop: 6, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>{body}</div>
    </div>
  );
  return (
    <>
      {card(180, S(0, 0.1), GRN, 'Rule 1', <><span>the easy rule →</span><Tex tex={T`f(n)=n\pm c`} size={62} /><span>(one unknown)</span></>)}
      {card(430, S(1, 0.1), VIO, 'Rule 2', <><span>the hard rule → test</span><span style={{ color: GRN }}>even</span><span>/</span><span style={{ color: VIO }}>odd</span><span>c</span></>)}
      <SignOff start={S(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-table': Sol1Table,
  'sol1-pattern': Sol1Pattern,
  'sol1-test': Sol1Test,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VarQ,
  try2: Pause2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): n and f(n) chips with curved f arrows, f(f(n)) = n and an "f(0) = ?" tag. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Swap', <span key="u" style={{ color: RED }}>It Back?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <svg width={660} height={620} viewBox="0 0 660 620" style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={130} cy={250} r={122} fill={GRN} />
        <circle cx={530} cy={250} r={122} fill={VIO} />
        <text x={130} y={250} fontSize={150} fontWeight={900} fontStyle="italic" fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito, sans-serif">n</text>
        <text x={530} y={250} fontSize={100} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito, sans-serif">f(n)</text>
        <path d="M180,134 Q330,-20 480,134" fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        <polygon points="480,134 446,108 442,148" fill={C.ink} />
        <path d="M480,366 Q330,520 180,366" fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        <polygon points="180,366 214,392 218,352" fill={C.ink} />
        <text x={330} y={128} fontSize={76} fontWeight={900} fontStyle="italic" fill={C.ink} textAnchor="middle" fontFamily="Nunito, sans-serif">f</text>
        <text x={330} y={420} fontSize={76} fontWeight={900} fontStyle="italic" fill={C.ink} textAnchor="middle" fontFamily="Nunito, sans-serif">f</text>
      </svg>
      <div style={{ position: 'absolute', left: 0, top: 458, width: 660, textAlign: 'center' }}><Tex tex={T`f(f(n))=n`} size={64} /></div>
      <div style={{ position: 'absolute', left: 330, top: 545, transform: 'translateX(-50%)', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, padding: '2px 40px', fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>f(0) = <span style={{ color: RED }}>?</span></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
