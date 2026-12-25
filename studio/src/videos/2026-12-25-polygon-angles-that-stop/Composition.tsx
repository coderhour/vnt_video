import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, clamp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-polygon-angles-that-stop';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const NEVER = 99999;
const INK = C.ink, VIO = C.violet, AMB = C.amber, RED = C.red, GRN = C.primary, GREY = C.muted;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const bad = (s: string) => T`\textcolor{#ef4343}{${s}}`;

/** Positioned block that fades in at `s` (and out at `e`). `c` centres it on x within width w. */
const Sh: React.FC<{ s?: number; e?: number; x: number; y: number; w?: number; c?: boolean; gap?: number; children: React.ReactNode }> = ({ s = -99, e, x, y, w = 1800, c, gap = 20, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (e === undefined ? 1 : 1 - ease(f, e, 10));
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', top: y, left: c ? x - w / 2 : x, width: c ? w : undefined, display: 'flex', justifyContent: c ? 'center' : 'flex-start', alignItems: 'center', gap, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};
const Eq: React.FC<{ s?: number; e?: number; x?: number; y: number; tex: string; size?: number; color?: string; c?: boolean }> = ({ s, e, x = 960, y, tex, size = 64, color, c = true }) => (
  <Sh s={s} e={e} x={x} y={y} c={c}><Tex tex={tex} size={size} color={color} /></Sh>
);
const Chip: React.FC<{ color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ color, size = 48, solid, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, border: `5px solid ${color}`, background: solid ? color : '#fff', color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>
);
const Txt: React.FC<{ size?: number; color?: string; children: React.ReactNode }> = ({ size = 48, color = INK, children }) => <div style={{ fontSize: size, fontWeight: 800, color }}>{children}</div>;
const Tile: React.FC<{ n: string; color: string; w?: number; h?: number; size?: number; struck?: boolean }> = ({ n, color, w = 84, h = 84, size = 52, struck }) => (
  <div style={{ position: 'relative', width: w, height: h, borderRadius: 16, background: struck ? '#b9bfd3' : color, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    {n}
    {struck && <div style={{ position: 'absolute', right: -16, top: -16 }}><Cross size={44} /></div>}
  </div>
);
const Tick: React.FC<{ size?: number }> = ({ size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GRN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={RED} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
);
const Card: React.FC<{ s?: number; e?: number; x: number; y: number; w: number; children: React.ReactNode }> = ({ s, e, x, y, w, children }) => (
  <Sh s={s} e={e} x={x} y={y}>
    <div style={{ width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>{children}</div>
  </Sh>
);

// ---------------------------------------------------------------- geometry helpers
const D = Math.PI / 180;
type P2 = [number, number];
const ngon = (cx: number, cy: number, R: number, n: number, rot: number): P2[] =>
  Array.from({ length: n }, (_, k) => [cx + R * Math.cos((rot + (k * 360) / n) * D), cy + R * Math.sin((rot + (k * 360) / n) * D)] as P2);
const ang = (a: P2, b: P2) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
const pol = (c: P2, r: number, a: number): P2 => [c[0] + r * Math.cos(a * D), c[1] + r * Math.sin(a * D)];
const norm = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
const arcD = (c: P2, r: number, a0: number, a1: number) => {
  const s = pol(c, r, a0), e = pol(c, r, a1);
  return `M${s[0]} ${s[1]} A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${e[0]} ${e[1]}`;
};
const pieD = (c: P2, r: number, a0: number, a1: number) => {
  const s = pol(c, r, a0);
  return `M${c[0]} ${c[1]} L${s[0]} ${s[1]} ${arcD(c, r, a0, a1).replace(/^M[^A]*/, '')} Z`;
};
const pstr = (p: P2[]) => p.map((q) => q.join(',')).join(' ');
/** Turn at vertex V when walking P -> V -> N: the extension ray angle a0 and the turned side angle a1 (a1 - a0 = the turn). */
const turnAt = (P: P2, V: P2, N: P2) => { const a0 = ang(P, V); return { a0, a1: a0 + norm(ang(V, N) - a0) }; };
/** Interior angle arc at V between its two neighbours. */
const innerAt = (V: P2, A: P2, B: P2) => { const a0 = ang(V, A); return { a0, a1: a0 + norm(ang(V, B) - a0) }; };

const Sv: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (e === undefined ? 1 : 1 - ease(f, e, 10));
  if (o <= 0.001) return null;
  return <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080"><g opacity={o}>{children}</g></svg>;
};
const SvgText: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, size = 48, color = INK, anchor = 'middle', children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="middle">{children}</text>
);
const Bar: React.FC<{ h?: number }> = ({ h = 56 }) => <div style={{ width: 14, height: h, borderRadius: 7, background: C.green, flexShrink: 0 }} />;
const Dots: React.FC<{ size?: number }> = ({ size = 56 }) => <span style={{ color: GREY, fontSize: size, fontWeight: 900 }}>…</span>;
const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = 'rgba(245,159,10,0.38)', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 12);
  return <span style={{ background: `linear-gradient(${color},${color}) 0 100% / ${p * 100}% 100% no-repeat`, borderRadius: 6, padding: '0 3px' }}>{children}</span>;
};
const typed = (s: string, f: number, a: number, b: number) => s.slice(0, Math.floor(Math.max(0, Math.min(1, (f - a) / (b - a))) * s.length));
const facColor = (v: string | number) => (String(v) === '2' ? VIO : String(v) === '5' ? AMB : String(v) === '3' ? GRN : RED);

/** A row of number chips, each appearing at times[i]; `strike` chips turn grey with a cross at strikeAt. */
const NumRow: React.FC<{ x: number; y: number; vals: (number | string)[]; times: number[]; e?: number; color?: string; w?: number; gap?: number; strike?: number[]; strikeAt?: number; drop?: boolean; size?: number }> = ({ x, y, vals, times, e, color = VIO, w = 104, gap = 12, strike = [], strikeAt = NEVER, drop, size = 44 }) => {
  const f = useCurrentFrame();
  const eo = e === undefined ? 1 : 1 - ease(f, e, 10);
  if (eo <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: eo }}>
      {vals.map((v, i) => {
        const o = ease(f, times[i], 8);
        const st = strike.includes(i) && f >= strikeAt;
        return (
          <div key={i} style={{ position: 'relative', width: w, height: 70, borderRadius: 18, background: st ? '#b9bfd3' : color, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: drop ? `translateY(${(1 - o) * -70}px)` : `scale(${0.7 + 0.3 * o})` }}>
            {v}
            {st && <div style={{ position: 'absolute', right: -12, top: -14 }}><Cross size={36} /></div>}
          </div>
        );
      })}
    </div>
  );
};
const times = (s: number, step: number, n: number) => Array.from({ length: n }, (_, i) => s + i * step);
const Count: React.FC<{ x: number; y: number; v: string; s: number; size?: number; chime?: boolean }> = ({ x, y, v, s, size = 100, chime }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <>
      {chime && <Sequence from={s} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>}
      {p > 0 && <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${0.4 + 0.6 * p})`, opacity: p }}>{v}</div>}
    </>
  );
};
const Fac: React.FC<{ v: string | number; s?: number; w?: number; struck?: boolean; struckAt?: number; glow?: number; red?: boolean }> = ({ v, s = -99, w = 84, struck, struckAt = NEVER, glow = 0, red }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 8);
  const g = glow ? ease(f, glow, 8) : 0;
  return (
    <div style={{ opacity: o, transform: `scale(${(0.6 + 0.4 * o) * (1 + 0.14 * g)})`, filter: g ? `drop-shadow(0 0 ${14 * g}px ${facColor(v)})` : undefined }}>
      <Tile n={String(v)} color={red ? RED : facColor(v)} w={w} h={w} size={Math.round(w * 0.62)} struck={struck || f >= struckAt} />
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; vals: number[]; start: (i: number) => number; green?: number; greenT?: number }> = ({ x, y, vals, start, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const g = i === green ? ease(f, greenT, 10) : 0;
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: g > 0.5 ? C.green : C.card, color: g > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: g > 0.5 ? '#fff' : GREY, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};
const VALS = [19, 22, 28, 29, 30];
const Q7 = ngon(0, 0, 1, 7, -90);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g7 = ngon(520, 380, 260, 7, -90), g96 = ngon(1400, 380, 260, 96, -90);
  const a7 = innerAt(g7[0], g7[1], g7[6]), a96 = innerAt(g96[0], g96[1], g96[95]);
  const t7 = typed('128.571428…', f, 14, 150), l1 = L(scene, 1);
  return (
    <>
      <Sv>
        <defs><clipPath id="c7"><polygon points={pstr(g7)} /></clipPath><clipPath id="c96"><polygon points={pstr(g96)} /></clipPath></defs>
        <polygon points={pstr(g7)} fill="#fff" stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
        <path d={pieD(g7[0], 110, a7.a0, a7.a1)} fill={VIO} opacity={0.5} clipPath="url(#c7)" />
        <polygon points={pstr(g96)} fill="#fff" stroke={VIO} strokeWidth={4} />
        <path d={pieD(g96[0], 110, a96.a0, a96.a1)} fill={VIO} opacity={0.5} clipPath="url(#c96)" />
        <SvgText x={520} y={700} size={56}>7 sides</SvgText>
        <SvgText x={1400} y={700} size={56}>96 sides</SvgText>
      </Sv>
      <Sh x={520} y={735} c w={700} gap={4}><Tex tex={T`${t7.replace('…', '')}`} size={64} />{t7.includes('…') && <Dots />}<Tex tex={T`^\circ`} size={64} /></Sh>
      <Sh s={l1} x={1400} y={735} c w={700}><Tex tex={T`176.25^\circ`} size={64} /><Bar /></Sh>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const mini = ngon(1650, 330, 130, 7, -90);
  return (
    <>
      <Sh x={90} y={130}>
        <div style={{ width: 1330, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, whiteSpace: 'normal', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          For how many whole numbers <Tex tex="n" size={46} /> from <Hl on={L(scene, 0, 0.55)}>3 to 100</Hl> is each <Hl on={L(scene, 1, 0.1)}>interior angle</Hl> of a regular polygon with <Hl on={L(scene, 0, 0.2)}><Tex tex="n" size={46} /> sides</Hl> <Hl on={L(scene, 1, 0.5)}>a whole number or a terminating decimal</Hl> number of degrees (such as <Hl on={L(scene, 2, 0.55)}>157.5</Hl>
          <span style={{ display: 'inline-block', width: 12, height: 40, borderRadius: 6, background: C.green, marginLeft: 6, verticalAlign: 'middle', opacity: ease(useCurrentFrame(), L(scene, 2, 0.7), 8) }} />)?
        </div>
      </Sh>
      <Sv s={L(scene, 0, 0.1)}>
        <polygon points={pstr(mini)} fill="#fff" stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
      </Sv>
      <ChoiceRow x={90} y={600} vals={VALS} start={(i) => L(scene, 3, 0.35 + i * 0.12)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const g = ngon(540, 430, 260, 5, -90);
  const inn = innerAt(g[0], g[1], g[4]);
  return (
    <>
      <Sv>
        <polygon points={pstr(g)} fill="#fff" stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
        <SvgText x={540} y={760} size={52}>n sides</SvgText>
      </Sv>
      {g.map((p, k) => {
        const q = g[(k + 1) % 5], m: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a = ang(p, q) + 90;
        const u = pol(m, 18, a), v = pol(m, 18, a + 180);
        return <Sv key={k} s={L(scene, 0, 0.15 + k * 0.05)}><path d={`M${u[0]} ${u[1]} L${v[0]} ${v[1]}`} stroke={AMB} strokeWidth={8} strokeLinecap="round" /></Sv>;
      })}
      {g.map((p, k) => {
        const a = innerAt(p, g[(k + 1) % 5], g[(k + 4) % 5]);
        return <Sv key={k} s={L(scene, 0, 0.45 + k * 0.04)}><path d={arcD(p, 58, a.a0, a.a1)} stroke={GRN} strokeWidth={9} fill="none" strokeLinecap="round" /></Sv>;
      })}
      <Sv s={L(scene, 0, 0.75)}>
        <path d="M540 380 L540 262" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M522 280 L540 255 L558 280" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <SvgText x={540} y={415} size={46}>inside</SvgText>
      </Sv>
      <Sh s={L(scene, 1, 0.15)} x={1020} y={180} gap={18}><Chip color={GRN} size={50}>157.5</Chip><Bar /><Txt size={46}>stops, counts</Txt></Sh>
      <Sh s={L(scene, 1, 0.4)} x={1020} y={310} gap={18}><Chip color={GRN} size={50}>60</Chip><Txt size={46}>whole, counts</Txt></Sh>
      <Sh s={L(scene, 1, 0.65)} x={1020} y={460}><Chip color={VIO} size={44}>count the n that stop, 3 to 100</Chip></Sh>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={90} y={130} w={1180}>
      <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.35, whiteSpace: 'normal' }}>
        For how many whole numbers <Tex tex="n" size={46} /> from 3 to 100 is each interior angle of a regular <Tex tex="n" size={46} />-sided polygon a whole number or a terminating decimal?
      </div>
    </Card>
    <ChoiceRow x={90} y={520} vals={VALS} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-walk
// vertices at 126 - 72k so the walk V0 -> V1 -> ... goes counterclockwise on screen
const WV: P2[] = Array.from({ length: 5 }, (_, k) => pol([540, 440], 260, 126 - 72 * k));
const PC: P2 = [1450, 430];
const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, Math.min(5, (f - 8) / 28));
  const k = Math.min(4, Math.floor(p)), fr = p - k;
  const dot: P2 = [WV[k][0] + fr * (WV[(k + 1) % 5][0] - WV[k][0]), WV[k][1] + fr * (WV[(k + 1) % 5][1] - WV[k][1])];
  const turns = Array.from({ length: 5 }, (_, i) => turnAt(WV[i], WV[(i + 1) % 5], WV[(i + 2) % 5]));
  const l1 = L(scene, 1, 0.05);
  const pack = ease(f, l1 + 20, 45);
  const l3 = L(scene, 3), l5 = L(scene, 5);
  // zoom diagram on one straight side
  const A: P2 = [1050, 480], P: P2 = [1400, 480], Q = pol(P, 220, -72);
  return (
    <>
      <Sv>
        <polygon points={pstr(WV)} fill="#fff" stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
        <SvgText x={540} y={770} size={52}>n sides</SvgText>
      </Sv>
      {turns.map((t, i) => {
        const W = WV[(i + 1) % 5], shown = p >= i + 1 ? 1 : 0;
        const c: P2 = [W[0] + (PC[0] - W[0]) * pack, W[1] + (PC[1] - W[1]) * pack], r = 80 + 50 * pack;
        return (
          <Sv key={i} e={l3}>
            <g opacity={shown}>
              <path d={`M${W[0]} ${W[1]} L${pol(W, 80, t.a0)[0]} ${pol(W, 80, t.a0)[1]}`} stroke={GREY} strokeWidth={5} strokeDasharray="12 10" />
              <path d={pieD(c, r, t.a0, t.a1)} fill={AMB} fillOpacity={0.75} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
            </g>
          </Sv>
        );
      })}
      <Sv s={-99}><circle cx={dot[0]} cy={dot[1]} r={20} fill={RED} stroke="#fff" strokeWidth={5} opacity={p < 5 ? 1 : 0} /></Sv>
      <Sv s={L(scene, 1, 0.55)} e={l3}><rect x={PC[0] - 100} y={PC[1] - 40} width={200} height={80} rx={22} fill="#fff" /><SvgText x={PC[0]} y={PC[1]} size={60}>360°</SvgText></Sv>
            <Eq s={L(scene, 2, 0.4)} e={l5} x={PC[0]} y={120} tex={T`\text{turn} = \dfrac{360}{n}`} size={56} />
      <Sv s={l3} e={l5}>
        <path d={`M${A[0]} ${A[1]} L${P[0]} ${P[1]}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d={`M${P[0]} ${P[1]} L${P[0] + 400} ${P[1]}`} stroke={GREY} strokeWidth={7} strokeDasharray="14 12" />
        <path d={`M${P[0]} ${P[1]} L${Q[0]} ${Q[1]}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d={arcD(P, 90, 180, 288)} stroke={GRN} strokeWidth={11} fill="none" strokeLinecap="round" />
        <path d={arcD(P, 90, 0, -72)} stroke={AMB} strokeWidth={11} fill="none" strokeLinecap="round" />
        <SvgText x={1245} y={400} size={46} color={GRN}>inside</SvgText>
        <SvgText x={1545} y={425} size={46} color={AMB}>turn</SvgText>
        <path d={`M${A[0]} 540 L${P[0] + 400} 540`} stroke={INK} strokeWidth={5} />
        <path d={`M${A[0]} 525 L${A[0]} 555 M${P[0] + 400} 525 L${P[0] + 400} 555`} stroke={INK} strokeWidth={5} />
        <SvgText x={1250} y={595} size={52}>straight = 180°</SvgText>
      </Sv>
      <Eq s={L(scene, 4, 0.35)} x={PC[0]} y={650} tex={T`\text{angle} = 180 - \dfrac{360}{n}`} size={60} />
      <Sh s={L(scene, 5, 0.1)} x={940} y={110} gap={14}><Tex tex={T`180 - 22.5 = 157.5`} size={52} /><Bar /></Sh>
      <Sh s={L(scene, 5, 0.3)} x={940} y={220} gap={14}><Tex tex={T`180 - 51.428571\ldots = 128.571428\ldots`} size={44} /></Sh>
      <Sh s={L(scene, 5, 0.6)} x={1450} y={360} c w={500}>
        <div style={{ border: `7px solid ${VIO}`, borderRadius: 26, padding: '22px 40px', background: '#fff' }}><Tex tex={T`\dfrac{360}{n}`} size={80} /></div>
      </Sh>
    </>
  );
};

// ============================================================ sol1-stop
const Stop: SceneComponent = ({ scene }) => {
  const l4 = L(scene, 4), l5 = L(scene, 5);
  const row = (i: number, label: string, fs: number[]) => (
    <Sh key={i} s={L(scene, 1, 0.08 + i * 0.28)} e={l4} x={90} y={500 + i * 90} gap={10}>
      <Tex tex={label} size={56} />
      {fs.map((v, j) => <Fac key={j} v={v} s={L(scene, 1, 0.1 + i * 0.28 + j * 0.03)} w={70} />)}
    </Sh>
  );
  return (
    <>
      <Eq s={L(scene, 0, 0.1)} e={L(scene, 2)} y={130} tex={T`\dfrac{?}{10},\ \ \dfrac{?}{100},\ \ \dfrac{?}{1000},\ \ \ldots`} size={72} />
      <Eq s={L(scene, 0, 0.6)} e={L(scene, 2)} y={345} tex={T`0.7 = \dfrac{7}{10}`} size={64} />
      {row(0, '10 =', [2, 5])}
      {row(1, '100 =', [2, 2, 5, 5])}
      {row(2, '1000 =', [2, 2, 2, 5, 5, 5])}
      <Card s={L(scene, 2, 0.1)} e={l4} x={1000} y={300} w={800}><Txt size={48}>1. simplify</Txt><Txt size={48}>2. look at the bottom</Txt></Card>
      <Sh s={L(scene, 2, 0.55)} e={l4} x={1000} y={485} gap={14}><Chip color={GRN} size={44}>2 and 5 only → stops</Chip><Bar h={44} /></Sh>
      <Sh s={L(scene, 2, 0.8)} e={l4} x={1000} y={580}><Txt size={40} color={GREY}>(bottom 1 = whole number, stops too)</Txt></Sh>
      <Sh s={L(scene, 3, 0.2)} e={l4} x={1000} y={665}><Chip color={RED} size={44}>any other prime → runs forever</Chip></Sh>
      <Eq s={L(scene, 4, 0.1)} e={l5} y={120} tex={T`\dfrac{360}{16} = \dfrac{45}{2}`} size={80} />
      <Sh s={L(scene, 4, 0.55)} e={l5} x={960} y={360} c gap={16}><Tex tex={T`\dfrac{45 \times 5}{2 \times 5} = \dfrac{225}{10} = 22.5`} size={72} /><Bar h={72} /></Sh>
      <Eq s={L(scene, 5, 0.1)} y={150} tex={T`\dfrac{360}{7} = 51.428571\ldots`} size={80} />
      <Sh s={L(scene, 5, 0.5)} x={960} y={420} c gap={30}><Fac v={7} w={120} /><Txt size={52} color={RED}>7 can't cancel</Txt></Sh>
    </>
  );
};

// ============================================================ sol1-recipe
const TOP = [2, 2, 2, 3, 3, 5];
const cx6 = (i: number) => 588 + i * 100;
const Recipe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1), l2 = L(scene, 2), l3 = L(scene, 3), l4 = L(scene, 4);
  const bar = (s: number, e?: number, y = 262) => (
    <Sv s={s} e={e}><path d={`M540 ${y} L1180 ${y}`} stroke={INK} strokeWidth={7} strokeLinecap="round" /></Sv>
  );
  return (
    <>
      <Eq s={L(scene, 0, 0.05)} e={l3} x={130} y={165} c={false} tex={T`\dfrac{360}{n} =`} size={80} />
      {bar(L(scene, 0, 0.05), l3)}
      {TOP.map((v, i) => <Sh key={i} s={L(scene, 0, 0.12 + i * 0.12)} e={l3} x={cx6(i)} y={150}><Fac v={v} glow={i === 3 || i === 4 ? l2 + 40 : 0} struckAt={i === 3 || i === 4 ? l2 + 90 + (i - 3) * 25 : NEVER} /></Sh>)}
      {[2, 2, 2, 2, 5, 5].map((v, i) => <Sh key={i} s={l1 + 8 + i * 6} e={l2} x={cx6(i)} y={290}><Fac v={v} /></Sh>)}
      <Sh s={l1 + 50} e={l2} x={1220} y={295}><Tick size={64} /></Sh>
      <Sh s={l1 + 60} e={l2} x={560} y={410}><Txt size={48}>leftover 2s and 5s are fine</Txt></Sh>
      {[3, 4].map((i, j) => <Sh key={i} s={l2 + 10 + j * 8} e={l3} x={cx6(i)} y={290}><Fac v={3} struckAt={l2 + 90 + j * 25} /></Sh>)}
      <Sh s={l2 + 70} e={l3} x={cx6(3) - 70} y={420}><Chip color={GRN} size={44}>3 3 cancel in pairs</Chip></Sh>
      {/* 360 / 27 */}
      <Eq s={l3 + 6} e={l4} x={130} y={165} c={false} tex={T`\dfrac{360}{27} =`} size={80} />
      {bar(l3 + 6, l4)}
      {TOP.map((v, i) => <Sh key={i} s={l3 + 6} e={l4} x={cx6(i)} y={150}><Fac v={v} struckAt={i === 3 || i === 4 ? L(scene, 3, 0.2 + (i - 3) * 0.1) : NEVER} /></Sh>)}
      {[3, 4, 5].map((i) => <Sh key={i} s={l3 + 12 + (i - 3) * 8} e={l4} x={cx6(i)} y={290}><Fac v={3} red={i === 5 && f >= L(scene, 3, 0.5)} struckAt={i < 5 ? L(scene, 3, 0.2 + (i - 3) * 0.1) : NEVER} /></Sh>)}
      <Eq s={L(scene, 3, 0.7)} e={l4} x={960} y={480} tex={T`= \dfrac{40}{3} = 13.333\ldots`} size={72} />
      <Sh s={L(scene, 3, 0.75)} e={l4} x={cx6(5) + 100} y={300}><Cross size={56} /></Sh>
      <Sh s={l4 + 6} x={960} y={190} c w={1700}>
        <div style={{ background: C.card, borderRadius: 28, padding: '26px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}><Txt size={56}>n =</Txt><Fac v={2} w={84} /><Fac v={5} w={84} /><Txt size={48}>any number of them</Txt></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}><Txt size={56}>×</Txt><Fac v={3} w={84} /><Txt size={48}>at most two of them</Txt></div>
        </div>
      </Sh>
    </>
  );
};

// ============================================================ sol1-count
const FR1 = [1, 2, 4, 5, 8, 10, 16, 20], FR2 = [25, 32, 40, 50, 64, 80, 100];
const Count1: SceneComponent = ({ scene }) => {
  const l5 = L(scene, 5), e5 = endOf(scene, 5);
  return (
    <>
      <NumRow x={90} y={150} vals={FR1} times={times(L(scene, 0, 0.1), 9, 8)} color={AMB} strike={[0, 1]} strikeAt={L(scene, 2, 0.45)} />
      <NumRow x={90} y={240} vals={FR2} times={times(L(scene, 0, 0.1) + 72, 9, 7)} color={AMB} />
      <Sh s={L(scene, 1, 0.1)} x={90} y={150}><div style={{ width: 104, height: 70, borderRadius: 22, border: `7px solid ${VIO}`, boxSizing: 'border-box', marginLeft: -4 }} /></Sh>
      <Sh s={L(scene, 1, 0.45)} x={1240} y={155}><Chip color={AMB} size={46}>15 friendly</Chip></Sh>
      <Sh s={L(scene, 2, 0.1)} x={1240} y={255}><Chip color={VIO} size={46}>no 3s</Chip></Sh>
      <Count x={1745} y={210} v="13" s={L(scene, 2, 0.8)} size={110} />
      <Sh s={L(scene, 3, 0.1)} x={90} y={372}><Chip color={GRN} size={44}>one 3</Chip></Sh>
      <NumRow x={330} y={370} vals={[3, 6, 12, 15, 24, 30, 48, 60, 75, 96]} times={times(L(scene, 3, 0.35), 5, 10)} color={GRN} w={100} gap={10} />
      <Sh s={L(scene, 3, 0.45)} x={330} y={450}><Tex tex={T`3 \times 33 = 99`} size={48} /></Sh>
      <Count x={1745} y={405} v="10" s={L(scene, 3, 0.85)} size={110} />
      <Sh s={L(scene, 4, 0.1)} x={90} y={522}><Chip color={GRN} size={44}>two 3s</Chip></Sh>
      <NumRow x={330} y={520} vals={[9, 18, 36, 45, 72, 90]} times={times(L(scene, 4, 0.35), 6, 6)} color={GRN} w={100} gap={10} />
      <Sh s={L(scene, 4, 0.45)} x={330} y={600}><Tex tex={T`9 \times 11 = 99`} size={48} /></Sh>
      <Count x={1745} y={555} v="6" s={L(scene, 4, 0.85)} size={110} />
      <Eq s={L(scene, 5, 0.1)} x={280} y={680} c={false} tex={T`13 + 10 + 6\phantom{{}= 29}`} size={80} />
      <Eq s={L(scene, 5, 0.45)} x={280} y={680} c={false} tex={T`\phantom{13 + 10 + 6}{}= 29`} size={80} />
      <ChoiceRow x={1000} y={690} vals={VALS} start={(i) => l5 + i * 3} green={3} greenT={e5} />
      <Sequence from={e5} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ sol2-double
const Double: SceneComponent = ({ scene }) => {
  const sq = ngon(400, 390, 190, 4, -45), oc = ngon(1060, 390, 215, 8, -22.5);
  const ts = turnAt(sq[1], sq[0], sq[3]), to = turnAt(oc[1], oc[0], oc[7]);
  const t1 = L(scene, 0, 0.35), t2 = L(scene, 0, 0.6);
  const tsLab = pol(sq[0], 125, (ts.a0 + ts.a1) / 2), toLab = pol(oc[0], 125, (to.a0 + to.a1) / 2);
  const l1 = L(scene, 1), l2 = L(scene, 2);
  return (
    <>
      <Sv>
        <polygon points={pstr(sq)} fill="#fff" stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
        <SvgText x={400} y={390} size={52}>n</SvgText>
      </Sv>
      <Sv s={t2}>
        <polygon points={pstr(oc)} fill="#fff" stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
        <SvgText x={1060} y={390} size={52}>2n</SvgText>
      </Sv>
      <Sv s={t1}>
        <path d={`M${sq[0][0]} ${sq[0][1]} L${pol(sq[0], 100, ts.a0)[0]} ${pol(sq[0], 100, ts.a0)[1]}`} stroke={GREY} strokeWidth={5} strokeDasharray="12 10" />
        <path d={arcD(sq[0], 70, ts.a0, ts.a1)} stroke={AMB} strokeWidth={11} fill="none" strokeLinecap="round" />
        <SvgText x={tsLab[0]} y={tsLab[1]} size={46} color={AMB}>90°</SvgText>
      </Sv>
      <Sv s={t2 + 10}>
        <path d={`M${oc[0][0]} ${oc[0][1]} L${pol(oc[0], 100, to.a0)[0]} ${pol(oc[0], 100, to.a0)[1]}`} stroke={GREY} strokeWidth={5} strokeDasharray="12 10" />
        <path d={arcD(oc[0], 70, to.a0, to.a1)} stroke={AMB} strokeWidth={11} fill="none" strokeLinecap="round" />
        <SvgText x={toLab[0]} y={toLab[1]} size={46} color={AMB}>45°</SvgText>
      </Sv>
      <Sv s={t2}><SvgText x={735} y={390} size={64} color={INK}>→</SvgText></Sv>
      <Eq s={L(scene, 0, 0.75)} e={l1} y={650} tex={T`\dfrac{360}{2n} = \text{half of } \dfrac{360}{n}`} size={64} />
      <Sh s={L(scene, 1, 0.1)} e={l2} x={960} y={640} c gap={16}><Tex tex={T`22.5 \div 2 = 22.5 \times 5 \div 10 = 11.25`} size={56} /><Bar h={60} /></Sh>
      <Sh s={L(scene, 1, 0.55)} e={l2} x={110} y={735} gap={16}><Tex tex={T`11.25 \times 2 = 22.5`} size={56} /><Bar h={60} /></Sh>
      <Sh s={L(scene, 1, 0.75)} e={l2} x={900} y={740}><Chip color={VIO} size={42}>÷10 only moves the point</Chip></Sh>
      <Sh s={L(scene, 2, 0.35)} x={960} y={640} c gap={24}><Chip color={GRN} size={52}>n <Bar h={44} /></Chip><Txt size={56}>↔</Txt><Chip color={GRN} size={52}>2n <Bar h={44} /></Chip><Txt size={44}>both stop</Txt></Sh>
      <Sh s={L(scene, 2, 0.65)} x={960} y={745} c gap={24}><Chip color={GREY} size={52}>n <Dots size={44} /></Chip><Txt size={56}>↔</Txt><Chip color={GREY} size={52}>2n <Dots size={44} /></Chip><Txt size={44}>both run forever</Txt></Sh>
    </>
  );
};

// ============================================================ sol2-chains
const CH = [[1, 2, 4, 8, 16, 32, 64], [3, 6, 12, 24, 48, 96], [5, 10, 20, 40, 80], [9, 18, 36, 72], [15, 30, 60], [25, 50, 100], [45, 90], [75]];
const rowY = (i: number) => 130 + 85 * i;
const cxj = (j: number) => 100 + 124 * j;
const Chains: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1);
  const ex = [72, 36, 18, 9];
  const flip = L(scene, 0, 0.62);
  const f = useCurrentFrame();
  return (
    <>
      <Sh s={L(scene, 0, 0.1)} e={l1} x={960} y={330} c gap={20}>
        {ex.map((v, i) => (
          <Fragment key={v}>
            <div style={{ opacity: ease(f, L(scene, 0, 0.12 + i * 0.1), 8), width: 130, height: 76, borderRadius: 18, background: v === 9 ? GRN : VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
            {i < 3 && <div style={{ width: 180, textAlign: 'center', fontSize: 44, fontWeight: 900, color: f < flip ? RED : GRN, opacity: ease(f, L(scene, 0, 0.2 + i * 0.1), 8) }}>{f < flip ? '÷2 →' : '← ×2'}</div>}
          </Fragment>
        ))}
      </Sh>
      <Sh s={L(scene, 0, 0.5)} e={l1} x={960} y={450} c><Txt size={46} color={GREY}>keep halving until the number is odd</Txt></Sh>
      {CH.map((ch, i) => {
        const startT = L(scene, 1, 0.3 + i * 0.09);
        const grow = i === 0 ? L(scene, 2, 0.12) : L(scene, 3, 0.02 + 0.12 * (i - 1));
        const ts = [startT, ...ch.slice(1).map((_, j) => grow + j * (i === 0 ? 24 : 5))];
        return (
          <Fragment key={i}>
            <NumRow x={100} y={rowY(i)} vals={[ch[0]]} times={[startT]} color={GRN} w={108} drop strike={i === 0 ? [0] : []} strikeAt={L(scene, 4, 0.5)} />
            <NumRow x={cxj(1)} y={rowY(i)} vals={ch.slice(1)} times={ts.slice(1)} color={VIO} w={108} gap={16} strike={i === 0 ? [0] : []} strikeAt={L(scene, 4, 0.5)} />
            <Count x={1130} y={rowY(i) + 35} v={String(ch.length)} s={i === 0 ? L(scene, 2, 0.82) : L(scene, 3, 0.15 + 0.11 * (i - 1))} size={74} />
          </Fragment>
        );
      })}
      <Sh s={L(scene, 2, 0.6)} x={cxj(7)} y={rowY(0)}><div style={{ position: 'relative', width: 108, height: 70, borderRadius: 18, border: '5px dashed #b9bfd3', color: '#b9bfd3', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>128<div style={{ position: 'absolute', right: -12, top: -14 }}><Cross size={36} /></div></div></Sh>
      <Eq s={L(scene, 4, 0.1)} x={1225} y={130} c={false} tex={T`7+6+5+4`} size={56} />
      <Eq s={L(scene, 4, 0.25)} x={1225} y={215} c={false} tex={T`+3+3+2+1 = 31`} size={56} />
      <Sh s={L(scene, 4, 0.6)} x={1550} y={330} c w={600} gap={14}><Tex tex={T`31 - 2 = 29`} size={64} /><Tick size={56} /></Sh>
      <Sequence from={endOf(scene, 4)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Card s={L(scene, 5, 0.1)} x={1400} y={480} w={440}><Txt size={44}>threes = <span style={{ color: VIO }}>why</span></Txt></Card>
      <Card s={L(scene, 5, 0.5)} x={1400} y={590} w={440}><Txt size={44}>chains = <span style={{ color: GRN }}>check</span></Txt></Card>
    </>
  );
};

// ============================================================ traps
const TCard: React.FC<{ s: number; x: number; y: number; head: string; sub: string; children: React.ReactNode }> = ({ s, x, y, head, sub, children }) => (
  <Sh s={s} x={x} y={y}>
    <div style={{ width: 880, boxSizing: 'border-box', height: 330, background: C.card, borderRadius: 28, padding: '16px 32px', border: `5px solid ${RED}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: RED }}>{head}</div>
        <div style={{ fontSize: 36, fontWeight: 700, color: GREY }}>{sub}</div>
      </div>
      {children}
    </div>
  </Sh>
);
const Ln: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 800 }}>{children}</div>;
const Gc: React.FC<{ v: number | string }> = ({ v }) => <div style={{ background: '#b9bfd3', color: '#fff', borderRadius: 14, padding: '2px 14px', fontSize: 40, fontWeight: 900 }}>{v}</div>;
const Traps: SceneComponent = ({ scene }) => {
  return (
    <>
      <TCard s={L(scene, 0, 0.05)} x={50} y={130} head="C · 28" sub="you'd get this if you start at 4">
        <Ln><Tex tex={T`29 - 1 = 28`} size={52} /></Ln>
        <Ln>
          <svg width={140} height={130} viewBox="-10 5 200 180"><polygon points={pstr(ngon(90, 95, 80, 3, -90))} fill="#fff" stroke={VIO} strokeWidth={6} strokeLinejoin="round" /></svg>
          <Chip color={GRN} size={48}>n = 3: 60°, counts</Chip>
        </Ln>
      </TCard>
      <TCard s={L(scene, 1, 0.05)} x={990} y={130} head="E · 30" sub="you'd get this if you let in 2">
        <Ln><Tex tex={T`29 + 1 = 30`} size={52} /></Ln>
        <Ln>
          <svg width={190} height={90} viewBox="0 0 190 90"><path d="M25 38 L165 38 M25 54 L165 54" stroke={INK} strokeWidth={6} /><circle cx={25} cy={46} r={14} fill={VIO} /><circle cx={165} cy={46} r={14} fill={VIO} /></svg>
          <Chip color={RED} size={40}>n = 2: not a polygon</Chip>
        </Ln>
      </TCard>
      <TCard s={L(scene, 2, 0.05)} x={50} y={490} head="A · 19" sub="you'd get this if you drop decimals">
        <Ln><Tex tex={T`29 - 10 = 19`} size={50} /><Txt size={34} color={GREY}>(left out, e.g.</Txt><Tex tex={T`157.5`} size={44} /><Bar h={44} /><Txt size={34} color={GREY}>)</Txt></Ln>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', width: 800 }}>{[16, 25, 32, 48, 50, 64, 75, 80, 96, 100].map((v) => <Gc key={v} v={v} />)}</div>
      </TCard>
      <TCard s={L(scene, 3, 0.05)} x={990} y={490} head="B · 22" sub="same slip, plus 3 sides past 100">
        <Ln><Tex tex={T`19 + 3 = 22`} size={52} /></Ln>
        <Ln><Gc v={120} /><Gc v={180} /><Gc v={360} /><Tex tex={T`> 100`} size={48} color={RED} /></Ln>
      </TCard>
    </>
  );
};

// ============================================================ variant
const Ribbon: React.FC<{ x: number; y: number; w: number; h: number; glow?: number }> = ({ x, y, w, h, glow = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, glow, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, background: VIO, display: 'flex' }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ flex: 1, borderRight: i < 5 ? '5px dashed #fff' : undefined, background: i === 0 && g > 0 ? AMB : undefined, borderRadius: i === 0 ? '14px 0 0 14px' : i === 5 ? '0 14px 14px 0' : 0, boxShadow: i === 0 && g > 0 ? `0 0 ${30 * g}px ${AMB}` : undefined }} />
      ))}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Eq s={L(scene, 0, 0.1)} y={110} tex={T`84 \text{ ft}`} size={90} />
    <Ribbon x={160} y={300} w={1600} h={100} glow={L(scene, 1, 0.1)} />
    <Eq s={L(scene, 0, 0.45)} y={440} tex={T`n \text{ equal pieces}`} size={64} />
    <Eq s={L(scene, 0, 0.7)} y={540} tex={T`1 \le n \le 20`} size={72} />
    <Sh s={L(scene, 1, 0.2)} x={240} y={215}><Txt size={64} color={AMB}>? ft</Txt></Sh>
    <Sh s={L(scene, 1, 0.5)} x={960} y={660} c><Chip color={VIO} size={52}>whole or stops: how many n?</Chip></Sh>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={90} y={130} w={1180}>
      <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.35, whiteSpace: 'normal' }}>
        An 84 ft ribbon is cut into <Tex tex="n" size={46} /> equal pieces, <Tex tex={T`1 \le n \le 20`} size={46} />. For how many <Tex tex="n" size={46} /> is each length a whole number or a terminating decimal?
      </div>
    </Card>
    <Ribbon x={90} y={500} w={1250} h={90} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VAnswer: SceneComponent = ({ scene }) => {
  const e5 = endOf(scene, 5), f = useCurrentFrame();
  const t = (i: number, a: number, step: number, n: number) => times(L(scene, i, a), step, n);
  return (
    <>
      <Eq s={L(scene, 0, 0.05)} x={90} y={140} c={false} tex={T`\dfrac{84}{n}`} size={64} />
      <Eq s={L(scene, 0, 0.45)} x={330} y={165} c={false} tex={T`84 =`} size={64} />
      {[2, 2, 3, 7].map((v, i) => <Sh key={i} s={L(scene, 0, 0.6 + i * 0.09)} x={520 + i * 100} y={150}><Fac v={v} /></Sh>)}
      <Sh s={L(scene, 1, 0.1)} x={90} y={330}>
        <div style={{ background: C.card, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Chip color={VIO} size={38}>2s and 5s: any number</Chip><Txt size={40}>×</Txt><Chip color={GRN} size={38}>3: at most one</Chip><Txt size={40}>×</Txt><Chip color={RED} size={38}>7: at most one</Chip>
        </div>
      </Sh>
      <NumRow x={90} y={450} vals={[1, 2, 4, 5, 8, 10, 16, 20]} times={t(2, 0.35, 6, 8)} color={AMB} w={96} gap={10} />
      <Count x={1130} y={485} v="8" s={L(scene, 2, 0.85)} size={90} />
      <NumRow x={90} y={540} vals={[3, 6, 12, 15, 18]} times={t(3, 0.2, 8, 5)} color={GRN} w={96} gap={10} strike={[4]} strikeAt={L(scene, 3, 0.6)} />
      <Count x={1130} y={575} v="4" s={L(scene, 3, 0.85)} size={90} />
      <Sh s={L(scene, 3, 0.6)} x={650} y={550}><Txt size={34} color={GREY}>18: two 3s</Txt></Sh>
      <NumRow x={90} y={630} vals={[7, 14]} times={t(4, 0.3, 14, 2)} color={RED} w={96} gap={10} />
      <Count x={1130} y={665} v="2" s={L(scene, 4, 0.85)} size={90} />
      <Sh s={L(scene, 5, 0.05)} x={90} y={750} gap={14}><Tex tex={T`3 \times 7 = 21 > 20`} size={52} /><Cross size={50} /></Sh>
      <Eq s={L(scene, 5, 0.55)} x={1000} y={750} c={false} tex={T`8 + 4 + 2`} size={52} />
      {f >= e5 && <Count x={1650} y={500} v="14" s={e5} size={190} chime />}
      <Eq s={e5 - 6} x={1000} y={750} c={false} tex={T`8 + 4 + 2 = 14`} size={52} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card s={L(scene, 0, 0.1)} x={150} y={150} w={780}><Txt size={54}>1. Simplify</Txt><Txt size={54}>2. Look at the bottom</Txt></Card>
    <Sh s={L(scene, 1, 0.1)} x={1020} y={150} gap={14}><Fac v={2} /><Fac v={5} /><Txt size={50}>→</Txt><Bar h={70} /><Txt size={44} color={GRN}>stops</Txt></Sh>
    <Sh s={L(scene, 1, 0.55)} x={1020} y={300} gap={14}><Fac v={7} red /><Txt size={44} color={RED}>other prime</Txt><Txt size={50}>→</Txt><Dots size={80} /></Sh>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-walk': Walk,
  'sol1-stop': Stop,
  'sol1-recipe': Recipe,
  'sol1-count': Count1,
  'sol2-double': Double,
  'sol2-chains': Chains,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the regular 7-gon with one inside corner shaded and its angle's decimal running off the edge. No answer. */
export const Thumb: React.FC = () => {
  const g = ngon(260, 215, 200, 7, -90), a = innerAt(g[0], g[1], g[6]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Does It', <span key="b" style={{ color: RED }}>Stop?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 460 }}>
        <svg width={520} height={440} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={pstr(g)} fill="#fff" stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
          <path d={pieD(g[0], 100, a.a0, a.a1)} fill={VIO} opacity={0.5} />
        </svg>
        <div style={{ position: 'absolute', left: 20, top: 395, whiteSpace: 'nowrap', fontSize: 66, fontWeight: 900, color: INK, letterSpacing: 2 }}>128.5714285714285714…°</div>
      </div>
    </ThumbFrame>
  );
};
