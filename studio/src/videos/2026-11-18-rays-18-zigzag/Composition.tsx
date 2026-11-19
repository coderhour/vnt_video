import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-rays-18-zigzag';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink;
const R = C.red;
const BLUE = C.blue; // 18
const VIO = C.violet; // 36
const AMB = C.amber; // 54
const GRN = C.green; // 72 / 84
const GREY = '#6b7280'; // 108 / 144 / 48
const RAY = '#c3c9d6';

// ---------- figures (bank units, y DOWN) ----------
type Fig = { pts: Record<string, Pt>; up: Pt; lo: Pt };
const F1: Fig = { pts: { O: [30, 118], A: [114.1, 118], B: [186.9, 76.0], C: [259.8, 118], D: [301.8, 45.2] }, up: [320, 40.3], lo: [300, 118] };
const F2: Fig = { pts: { O: [30, 118], A: [114.1, 118], B: [182, 68.6], C: [250, 118], D: [276, 38.1] }, up: [300, 30.3], lo: [300, 118] };
const F3: Fig = { pts: { O: [30, 118], A: [90, 118], B: [138.5, 82.7], C: [187.1, 118], D: [205.6, 60.9], E: [224.2, 118] }, up: [300, 20.5], lo: [300, 118] };
const F4: Fig = { pts: { O: [30, 118], A: [90, 118], B: [142, 88], C: [193.9, 118], D: [223.9, 66], E: [253.9, 118] }, up: [300, 45.7], lo: [300, 118] };
const F5: Fig = { pts: { O: [30, 118], A: [85, 118], B: [135.2, 95.6], C: [185.5, 118], D: [222.3, 77.1], E: [259.1, 118] }, up: [300, 54.2], lo: [300, 118] };

const UL = (v: Pt, dx = -150, dy = -95): Pt => [v[0] + dx, v[1] + dy];
const SC = 3;
const OY = 246;
const px = (p: Pt): Pt => [SC * p[0], OY + SC * p[1]];
const pt = (fig: Fig, k: string): Pt => px(fig.pts[k]);

const PX = 1030; // right panel
const PW = 860;

// ---------- cue: frame (inside the scene) near the spoken phrase, from the line's text ----------
const cue = (scene: Scene, i: number, phrase: string, after = false) => {
  const l = scene.lines[i];
  const txt = l.text.replace(/<[^>]*>/g, '');
  const k = txt.indexOf(phrase);
  const idx = k < 0 ? 0 : k + (after ? phrase.length : 0);
  return l.from + Math.round(l.frames * Math.min(0.96, 0.02 + 0.92 * (idx / txt.length)));
};

// ---------- primitives ----------
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ a, b, color = INK, width = 8, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;

const Poly: React.FC<{ pts: Pt[]; fill: string; opacity?: number }> = ({ pts, fill, opacity = 1 }) =>
  opacity <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={opacity} />;

/** Floating text (HTML), centred on x, y. */
const Lab: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, o = 1, size = 52, color = INK, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1, textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}` }}>{children}</div>
  );

const Chip: React.FC<{ x: number; y: number; o?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, o = 1, color, size = 42, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * Math.min(1, o)})`, opacity: o, background: '#fff', border: `5px solid ${color}`, color, borderRadius: 999, padding: '2px 14px', fontSize: size, fontWeight: 900, lineHeight: 1.15, whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>{children}</div>
  );

/** Angle at vertex v between rays to a and b (pixel points). Arc + optional chip. */
const Ang: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number; chip?: React.ReactNode; chipD?: number; chipAt?: Pt; size?: number; fill?: boolean; width?: number }> = ({ v, a, b, r = 56, color, o = 1, chip, chipD = 110, chipAt, size = 40, fill = false, width = 8 }) => {
  if (o <= 0) return null;
  const ta = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const tb = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = tb - ta;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const e = ta + d;
  const p0: Pt = [v[0] + r * Math.cos(ta), v[1] + r * Math.sin(ta)];
  const p1: Pt = [v[0] + r * Math.cos(e), v[1] + r * Math.sin(e)];
  const sweep = d > 0 ? 1 : 0;
  const mid = ta + d / 2;
  const cp: Pt = chipAt ?? [v[0] + chipD * Math.cos(mid), v[1] + chipD * Math.sin(mid)];
  const path = fill ? `M ${v[0]} ${v[1]} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${sweep} ${p1[0]} ${p1[1]} Z` : `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${sweep} ${p1[0]} ${p1[1]}`;
  return (
    <>
      <Stage>
        <path d={path} fill={fill ? color : 'none'} fillOpacity={fill ? 0.3 : 0} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={o} />
      </Stage>
      {chip !== undefined && chipAt && (
        <Stage>
          <line x1={v[0] + r * Math.cos(mid)} y1={v[1] + r * Math.sin(mid)} x2={cp[0]} y2={cp[1]} stroke={color} strokeWidth={4} opacity={o * 0.8} />
        </Stage>
      )}
      {chip !== undefined && (
        <Chip x={cp[0]} y={cp[1]} o={o} color={color} size={size}>
          {chip}
        </Chip>
      )}
    </>
  );
};

/** Tick mark(s) on segment a-b. */
const Tick: React.FC<{ a: Pt; b: Pt; o?: number; n?: number; color?: string }> = ({ a, b, o = 1, n = 1, color = INK }) => {
  if (o <= 0) return null;
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d: Pt = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(d[0], d[1]);
  const u: Pt = [d[0] / l, d[1] / l];
  const nrm: Pt = [-u[1], u[0]];
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 14;
        return <line key={i} x1={m[0] + u[0] * off - nrm[0] * 20} y1={m[1] + u[1] * off - nrm[1] * 20} x2={m[0] + u[0] * off + nrm[0] * 20} y2={m[1] + u[1] * off + nrm[1] * 20} stroke={color} strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

type SegSpec = { a: string; b: string };
const seg = (fig: Fig, s: string): [Pt, Pt] => [pt(fig, s[0]), pt(fig, s[1])];

/** The base figure: rays, sticks (polyline through `chain`), dots and labels. */
const Base: React.FC<{ fig: Fig; chain?: string; names?: string; o?: number; ticks?: Record<string, number>; hide?: string; nameColor?: Record<string, string>; wedge?: React.ReactNode; wedgeO?: number }> = ({ fig, chain = 'OABCD', names = chain, o = 1, ticks = {}, nameColor = {}, wedge = '18°', wedgeO = 1 }) => {
  const O = pt(fig, 'O');
  const lo = px(fig.lo);
  const up = px(fig.up);
  const poly = chain.split('').map((k) => pt(fig, k).join(',')).join(' ');
  const below = new Set(['O', 'A', 'C', 'E']);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <Ln a={O} b={lo} color={RAY} width={7} />
          <Ln a={O} b={up} color={RAY} width={7} />
          <polyline points={poly} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
          {Object.entries(ticks).map(([s, tp]) => {
            const [a, b] = seg(fig, s);
            return <Tick key={s} a={a} b={b} o={tp} />;
          })}
          {chain.split('').map((k) => (
            <circle key={k} cx={pt(fig, k)[0]} cy={pt(fig, k)[1]} r={13} fill={nameColor[k] ?? INK} stroke="#fff" strokeWidth={4} />
          ))}
        </g>
      </Stage>
      {names.split('').map((k) => {
        const p = pt(fig, k);
        const dx = k === 'O' ? -6 : below.has(k) ? 0 : k === 'D' ? 44 : -34;
        const dy = below.has(k) ? 52 : k === 'D' ? -50 : -42;
        return (
          <Lab key={k} x={p[0] + dx} y={p[1] + dy} o={o} color={nameColor[k] ?? INK}>
            {k}
          </Lab>
        );
      })}
      {wedgeO > 0 && wedge !== null && (
        <>
          <Ang v={O} a={lo} b={up} r={70} color={INK} o={o * wedgeO} width={6} />
          <Lab x={O[0] + 88} y={O[1] + 46} o={o * wedgeO} size={46} color={INK}>
            {wedge}
          </Lab>
        </>
      )}
    </>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; fill?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, fill = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, start, 30)})`, transformOrigin: '0 50%', background: fill ? color : C.card, color: fill ? '#fff' : color, border: fill ? 'none' : `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; strike?: number }> = ({ x, y, tex, start, end, size = 56, color, strike }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o * (1 - 0.35 * sp), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={sp > 0 ? R : color} />
      {sp > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', height: 7, width: `calc(${sp * 100}% + 12px)`, background: R, borderRadius: 4 }} />}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 46, color = INK, weight = 800, pulse = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px) scale(${1 + 0.06 * pulse})`, transformOrigin: '0 50%' }}>{children}</div>
  );
};

const QCard: React.FC<{ x: number; y: number; w?: number; size?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = PW, size = 42, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, ...style }}>{children}</div>
);

const XMark: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={R} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

const CHOICES = ['36', '54', '72', '90', '108'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: number }> = ({ x, y, start, pulse = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, transform: `scale(${1 + 0.04 * pulse})`, transformOrigin: '0 50%' }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: '10px 18px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 28, marginRight: 8 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Q = (marks: [number, number, number, number]) => (
  <>
    <Mark on={marks[0]}>Two rays start at O with an 18° angle between them.</Mark>{' '}
    <Mark on={marks[1]}>Points A and C are on one ray, and B and D are on the other.</Mark>{' '}
    <Mark on={marks[2]}>
      <span style={{ whiteSpace: 'nowrap' }}>OA = AB = BC = CD.</span>
    </Mark>{' '}
    <Mark on={marks[3]}>
      What is <Tex tex={String.raw`\angle BCD`} size={44} /> in degrees?
    </Mark>
  </>
);
const NOMARK = 1e9;
const PLAIN = Q([NOMARK, NOMARK, NOMARK, NOMARK]);
const QY = 140;
const CY = 520;

const VQ = (
  <>
    The wedge is now 12°, and there's a fifth stick. <span style={{ whiteSpace: 'nowrap' }}>OA = AB = BC = CD = DE.</span> E is on the bottom ray, past C. Find <Tex tex={String.raw`\angle CDE`} size={44} />.
  </>
);

// ---------- pause ----------
const makePause = (fig: Fig, chain: string, prompt: React.ReactNode, choices: boolean, extra?: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Base fig={fig} chain={chain} ticks={Object.fromEntries(chain.slice(0, -1).split('').map((k, i) => [k + chain[i + 1], 1]))} wedge={fig === F4 ? '12°' : '18°'} />
      {extra}
      <QCard x={PX} y={QY} style={fadeUp(f, 4)}>{prompt}</QCard>
      {choices && <ChoiceRow x={PX} y={CY} start={0} />}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={3600} y={1340} tick={TICK} />
      </div>
    </>
  );
};

const QMARK = (fig: Fig, o: number, pulse = 0) => {
  const C0 = pt(fig, 'C');
  return <Ang v={C0} a={pt(fig, 'B')} b={pt(fig, 'D')} r={64 + 8 * pulse} color={R} o={o} chip="?" chipD={120} />;
};
const NOTSCALE = (o: number, pulse = 0) => (
  <div style={{ position: 'absolute', left: 90, top: 215, fontSize: 40, fontWeight: 800, color: C.muted, opacity: o, fontStyle: 'italic', transform: `scale(${1 + 0.08 * pulse})`, transformOrigin: '0 50%' }}>not drawn to scale</div>
);
const pulseAt = (f: number, s: number, dur = 22) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - s) / dur)) * Math.PI));

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tk = ease(f, cue(scene, 0, 'zigzag'), 12);
  return (
    <>
      <Base fig={F1} ticks={{ OA: tk, AB: tk, BC: tk, CD: tk }} />
      <div style={{ position: 'absolute', left: PX, top: 270, width: PW, fontSize: 88, fontWeight: 900, lineHeight: 1.12, ...fadeUp(f, 6, 14) }}>
        Every angle is a multiple of <span style={{ color: R }}>18°</span>!
      </div>
      {NOTSCALE(1)}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const lo = pt(F1, 'O');
  const rays = ease(f, t(0, 0.05), 12) * (1 - ease(f, t(1, 0), 10));
  const dots = ease(f, t(1, 0.1), 10);
  const A = pt(F1, 'A');
  const tk = (i: number) => ease(f, t(2, 0.35 + i * 0.13), 10);
  const wedge = (
    <Stage>
      <Ln a={lo} b={px(F1.lo)} color={GRN} width={20} opacity={0.35 * rays} />
      <Ln a={lo} b={px(F1.up)} color={GRN} width={20} opacity={0.35 * rays} />
      {(['A', 'C', 'B', 'D'] as const).map((k) => (
        <circle key={k} cx={pt(F1, k)[0]} cy={pt(F1, k)[1]} r={26} fill="none" stroke={VIO} strokeWidth={7} opacity={dots * (1 - ease(f, t(2, 0), 10))} />
      ))}
    </Stage>
  );
  void A;
  return (
    <>
      <Base fig={F1} ticks={{ OA: tk(0), AB: tk(1), BC: tk(2), CD: tk(3) }} />
      {wedge}
      <Ang v={pt(F1, 'C')} a={pt(F1, 'B')} b={pt(F1, 'D')} r={64} color={R} o={ease(f, t(3, 0.1), 10)} chip="?" chipD={120} />
      <QCard x={PX} y={QY} style={fadeUp(f, 0, 10)}>{Q([t(0, 0.1), t(1, 0.05), t(2, 0.05), t(3, 0.05)])}</QCard>
      <ChoiceRow x={PX} y={CY} start={0} />
      {NOTSCALE(1)}
    </>
  );
};

const TRI_COL = [GRN, VIO, AMB];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const names = ['OAB', 'ABC', 'BCD'];
  const starts = [cue(scene, 1, 'O A B'), cue(scene, 1, 'A B C'), cue(scene, 1, 'B C D')];
  const ends = [starts[1], starts[2], t(2, 0)];
  const pul = pulseAt(f, t(2, 0.35));
  return (
    <>
      <Stage>
        {names.map((n, i) => (
          <Poly key={n} pts={n.split('').map((k) => pt(F1, k))} fill={TRI_COL[i]} opacity={0.28 * ease(f, starts[i], 10) * (1 - ease(f, ends[i], 10))} />
        ))}
      </Stage>
      <Base fig={F1} ticks={{ OA: 1, AB: 1, BC: 1, CD: 1 }} />
      {QMARK(F1, ease(f, t(2, 0.05), 10), pul)}
      <Note x={90} y={775} start={t(2, 0.05)} size={44} color={R}>angle between CB and CD</Note>
      {NOTSCALE(ease(f, cue(scene, 2, 'not drawn'), 10), pulseAt(f, cue(scene, 2, 'not drawn'), 24))}
      <QCard x={PX} y={QY} style={{ ...fadeUp(f, 0, 10), opacity: 1 }}>{PLAIN}</QCard>
      <ChoiceRow x={PX} y={CY} start={-99} />
    </>
  );
};

// ----- solution 1 -----
const ToolCard: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <QCard x={PX} y={150} border={VIO} style={{ opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, display: 'flex', alignItems: 'center', gap: 30, padding: '24px 36px' }}>
      <svg width={300} height={210} viewBox="0 0 300 210" style={{ flex: 'none' }}>
        <polygon points="40,190 260,190 150,20" fill="rgba(123,97,255,0.12)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <line x1={85} y1={90} x2={105} y2={102} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={195} y1={102} x2={215} y2={90} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M 78 190 A 38 38 0 0 0 69 168" fill="none" stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
        <path d="M 222 190 A 38 38 0 0 1 231 168" fill="none" stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.25 }}>
        2 equal sides
        <br />→ 2 equal base angles
      </div>
    </QCard>
  );
};

const Sol1First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = pt(F2, 'O');
  const A = pt(F2, 'A');
  const B = pt(F2, 'B');
  const Cc = pt(F2, 'C');
  const tri = ease(f, t(2, 0.02), 12);
  const line = ease(f, t(5, 0.0), 12);
  const sel = ease(f, cue(scene, 5, 'thirty-six'), 10);
  return (
    <>
      <Stage>
        <Poly pts={[O, A, B]} fill={GRN} opacity={0.26 * tri} />
        <Ln a={O} b={Cc} color={GRN} width={22} opacity={0.3 * line} p={line} />
      </Stage>
      <Base fig={F2} ticks={{ OA: ease(f, t(2, 0.12), 8), AB: ease(f, t(2, 0.22), 8) }} />
      <Ang v={O} a={A} b={B} r={70} color={BLUE} o={ease(f, t(2, 0.3), 10) * 0} />
      <Ang v={B} a={O} b={A} r={52} color={BLUE} o={ease(f, cue(scene, 2, 'So the angle at B'), 10)} chip="18°" chipAt={UL(B)} />
      <Ang v={A} a={O} b={B} r={58} color={GREY} o={ease(f, cue(scene, 4, 'one hundred forty-four', true) - 8, 10)} chip="144°" chipAt={UL(A, -100, -100)} />
      <Ang v={A} a={B} b={Cc} r={58} color={VIO} o={sel} chip="36°" chipAt={UL(A, 85, 105)} />
      <Chip x={Cc[0] + 150} y={Cc[1] - 52} o={line} color={GRN} size={40}>
        180°
      </Chip>
      <ToolCard start={t(1, 0.35)} end={t(2, 0.02)} />
      <TexRow x={PX} y={170} tex={String.raw`18° + 18° + ? = 180°`} start={t(3, 0.1)} />
      <TexRow x={PX} y={290} tex={String.raw`180° - 18° - 18° = 144°`} start={t(4, 0.1)} />
      <TexRow x={PX} y={410} tex={String.raw`180° - 144° = 36°`} start={cue(scene, 5, 'one hundred eighty minus')} />
    </>
  );
};

const Sol1Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const A = pt(F2, 'A');
  const B = pt(F2, 'B');
  const Cc = pt(F2, 'C');
  const tri = ease(f, t(0, 0.02), 12);
  return (
    <>
      <Stage>
        <Poly pts={[A, B, Cc]} fill={VIO} opacity={0.24 * tri} />
      </Stage>
      <Base fig={F2} ticks={{ AB: ease(f, t(0, 0.1), 8), BC: ease(f, t(0, 0.2), 8) }} />
      <Ang v={A} a={B} b={Cc} r={58} color={VIO} o={ease(f, t(0, 0.02), 10)} chip="36°" chipAt={UL(A, 85, 105)} />
      <Ang v={Cc} a={B} b={A} r={58} color={VIO} o={ease(f, cue(scene, 0, 'angle B C A matches'), 10)} chip="36°" chipAt={UL(Cc, -85, 105)} />
      <Ang v={B} a={A} b={Cc} r={66} color={GREY} o={ease(f, cue(scene, 1, 'one hundred eight', true) - 10, 10)} chip="108°" chipD={100} />
      <TexRow x={PX} y={230} tex={String.raw`180° - 36° - 36° = 108°`} start={t(1, 0.12)} />
    </>
  );
};

const Sol1Third: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = pt(F2, 'O');
  const A = pt(F2, 'A');
  const B = pt(F2, 'B');
  const Cc = pt(F2, 'C');
  const D = pt(F2, 'D');
  const line = ease(f, t(0, 0.35), 12);
  const lineOff = 1 - ease(f, t(2, 0.0), 10) * 0.7;
  const triBCD = ease(f, t(3, 0.02), 12);
  const a = ease(f, cue(scene, 1, 'three angles'), 10);
  const a18 = ease(f, cue(scene, 1, 'the eighteen'), 10);
  const a108 = ease(f, cue(scene, 1, 'one hundred eight'), 10);
  const aq = ease(f, cue(scene, 1, 'angle C B D'), 10);
  const a54 = ease(f, cue(scene, 2, 'fifty-four', false) + 4, 10);
  const q = aq * (1 - a54);
  const d54 = ease(f, cue(scene, 3, 'fifty-four too'), 10);
  const ansF = scene.lines[5].from + 32;
  const ans = ease(f, ansF, 10);
  void a;
  return (
    <>
      <Stage>
        <Poly pts={[B, Cc, D]} fill={AMB} opacity={0.26 * triBCD} />
        <Ln a={O} b={D} color={GRN} width={22} opacity={0.3 * line * lineOff} p={line} />
      </Stage>
      <Base fig={F2} ticks={{ BC: ease(f, t(3, 0.1), 8), CD: ease(f, t(3, 0.2), 8) }} wedgeO={1} />
      <Ang v={B} a={O} b={A} r={52} color={BLUE} o={a18} chip="18°" chipAt={UL(B)} />
      <Ang v={B} a={A} b={Cc} r={52} color={GREY} o={a108} chip="108°" chipD={100} />
      <Ang v={B} a={Cc} b={D} r={52} color={R} o={q} chip="?" chipD={125} />
      <Ang v={B} a={Cc} b={D} r={52} color={AMB} o={a54} chip="54°" chipD={125} />
      <Ang v={D} a={B} b={Cc} r={58} color={AMB} o={d54} chip="54°" chipAt={UL(D, -70, -95)} />
      <Ang v={Cc} a={B} b={D} r={64} color={GRN} o={ans} chip="72°" chipAt={UL(Cc, 130, -40)} />
      <TexRow x={PX} y={170} tex={String.raw`18° + 108° = 126°`} start={cue(scene, 2, 'Eighteen plus')} />
      <TexRow x={PX} y={290} tex={String.raw`180° - 126° = 54°`} start={cue(scene, 2, 'one hundred eighty minus') + 24} />
      <TexRow x={PX} y={410} tex={String.raw`180° - 54° - 54°`} start={t(4, 0.1)} />
      <TexRow x={PX + 565} y={405} tex={String.raw`= 72°`} start={ansF} color={GRN} size={62} />
      <Confetti x={1600} y={640} start={t(5, 0.85)} seed={18} />
      <Answer x={1600} y={660} value="C" start={t(5, 0.85)} chime={CHIME} />
      <Note x={1415} y={800} start={t(5, 0.85) + 15} size={56} weight={900} color={GRN}>
        72° is choice C
      </Note>
    </>
  );
};

// ----- solution 2 -----
const GEN = { Q: [150, 700] as Pt, R: [680, 700] as Pt, P: [300, 400] as Pt, X: [860, 700] as Pt };
const Sol2Fact: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const { Q, R: Rr, P, X } = GEN;
  const ext = ease(f, cue(scene, 1, 'Stretch'), 16);
  const out = ease(f, cue(scene, 1, 'The outside angle'), 10);
  const far = ease(f, cue(scene, 1, 'two far'), 10);
  const nb = ease(f, cue(scene, 2, 'its neighbor'), 10);
  return (
    <>
      <Stage>
        <polygon points={[Q, Rr, P].map((p) => p.join(',')).join(' ')} fill="rgba(123,97,255,0.08)" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <Ln a={Rr} b={X} color={INK} width={9} p={ext} />
      </Stage>
      <Ang v={Rr} a={X} b={P} r={70} color={GRN} o={out} chip="outside" chipD={170} size={36} fill />
      <Ang v={P} a={Q} b={Rr} r={60} color={VIO} o={far} />
      <Ang v={Q} a={P} b={Rr} r={60} color={VIO} o={far} />
      <Chip x={P[0] + 8} y={P[1] + 120} o={far} color={VIO} size={36}>
        far
      </Chip>
      <Chip x={Q[0] + 130} y={Q[1] - 38} o={far} color={VIO} size={36}>
        far
      </Chip>
      <Ang v={Rr} a={P} b={Q} r={60} color={GREY} o={nb} chip="neighbor" chipD={175} size={34} />
      <Tag x={PX} y={180} start={cue(scene, 1, 'The outside angle')} color={GRN} size={50}>outside = far + far</Tag>
      <TexRow x={PX} y={330} tex={String.raw`\text{outside} + \text{neighbor} = 180°`} start={cue(scene, 2, 'The outside angle plus')} size={52} />
      <TexRow x={PX} y={450} tex={String.raw`\text{far} + \text{far} + \text{neighbor} = 180°`} start={cue(scene, 2, 'So do the')} size={52} />
    </>
  );
};

const Sol2Chain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = pt(F2, 'O');
  const A = pt(F2, 'A');
  const B = pt(F2, 'B');
  const Cc = pt(F2, 'C');
  const D = pt(F2, 'D');
  const e = (i: number, k = 0) => ease(f, t(i, k), 10);
  const tri1 = e(0, 0.02) * (1 - e(2, 0));
  const big = e(2, 0.05) * (1 - e(3, 0));
  const patt = e(4, 0.02) * (1 - e(5, 0));
  const p18 = ease(f, cue(scene, 4, 'eighteen, then'), 10);
  const p36 = ease(f, cue(scene, 4, 'thirty-six, then'), 10);
  const p54 = ease(f, cue(scene, 4, 'fifty-four'), 10);
  const p18b = ease(f, cue(scene, 4, 'Eighteen steeper'), 10);
  const vis1 = 1 - e(2, 0.0) * 0.0;
  void vis1;
  return (
    <>
      <Stage>
        <Poly pts={[O, A, B]} fill={BLUE} opacity={0.2 * tri1} />
        <Poly pts={[O, B, Cc]} fill={VIO} opacity={0.14 * big} />
        <Ln a={Cc} b={A} color={GRN} width={20} opacity={0.0} />
      </Stage>
      <Base fig={F2} ticks={{ OA: ease(f, t(0, 0.1), 8), AB: ease(f, t(0, 0.2), 8), BC: ease(f, t(1, 0.1), 8), CD: ease(f, t(3, 0.1), 8) }} />
      {/* line 1: triangle OAB, outside angle at A */}
      <Ang v={O} a={A} b={B} r={70} color={BLUE} o={e(0, 0.12) * (1 - e(4, 0))} chip={undefined} />
      <Ang v={B} a={O} b={A} r={52} color={BLUE} o={e(0, 0.18) * (1 - e(4, 0))} chip="18°" chipAt={UL(B)} />
      <Ang v={A} a={B} b={Cc} r={58} color={VIO} o={e(0, 0.6) * (1 - e(4, 0))} chip="36°" chipAt={UL(A, 85, 105)} />
      {/* line 2: 36 at C */}
      <Ang v={Cc} a={B} b={A} r={58} color={VIO} o={e(1, 0.25) * (1 - e(4, 0))} chip="36°" chipAt={UL(Cc, -85, 105)} />
      {/* line 3: outside angle at B */}
      <Ang v={B} a={Cc} b={D} r={52} color={AMB} o={e(2, 0.5) * (1 - e(4, 0))} chip="54°" chipD={125} />
      {/* line 4: 54 at D */}
      <Ang v={D} a={B} b={Cc} r={58} color={AMB} o={e(3, 0.3) * (1 - e(4, 0))} chip="54°" chipAt={UL(D, -70, -95)} />
      {/* pattern: landing arcs on the O side */}
      <Ang v={B} a={O} b={A} r={52} color={BLUE} o={p18} chip="18°" chipAt={UL(B)} />
      <Ang v={Cc} a={B} b={A} r={58} color={VIO} o={p36} chip="36°" chipAt={UL(Cc, -85, 105)} />
      <Ang v={D} a={B} b={Cc} r={58} color={AMB} o={p54} chip="54°" chipAt={UL(D, -70, -95)} />
      <TexRow x={PX} y={170} tex={String.raw`18° + 18° = 36°`} start={t(0, 0.62)} end={t(4, 0)} />
      <TexRow x={PX} y={290} tex={String.raw`18° + 36° = 54°`} start={cue(scene, 2, 'eighteen plus')} end={t(4, 0)} />
      <div style={{ position: 'absolute', left: PX, top: 200, display: 'flex', alignItems: 'center', gap: 14, opacity: patt }}>
        <Chip1 color={BLUE} o={p18}>18°</Chip1>
        <Chip1 color={C.muted} o={p18b} plain>+18</Chip1>
        <Chip1 color={VIO} o={p36}>36°</Chip1>
        <Chip1 color={C.muted} o={p18b} plain>+18</Chip1>
        <Chip1 color={AMB} o={p54}>54°</Chip1>
      </div>
      <TexRow x={PX} y={170} tex={String.raw`54° + 54° = 108°`} start={t(5, 0.12)} end={t(6, 0)} />
      <TexRow x={PX} y={290} tex={String.raw`180° - 108° = 72°`} start={cue(scene, 5, 'One hundred eighty')} end={t(6, 0)} color={GRN} />
      <QCard x={PX} y={200} border={VIO} style={{ ...fadeUp(f, t(6, 0.4), 14), fontSize: 46, fontWeight: 900, lineHeight: 1.3 }}>
        equal sticks zigzag
        <br />
        <span style={{ color: VIO }}>→ climb the chain</span>
      </QCard>
    </>
  );
};
const Chip1: React.FC<{ color: string; o: number; plain?: boolean; k?: number; children: React.ReactNode }> = ({ color, o, plain, k = 1, children }) => (
  <div style={{ opacity: o, background: plain ? 'transparent' : '#fff', border: plain ? 'none' : `5px solid ${color}`, color, borderRadius: 999, padding: '2px 14px', fontSize: (plain ? 46 : 54) * k, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
);

// ----- traps -----
const Trap: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: 150, width: 470, boxSizing: 'border-box', background: C.card, border: `6px solid ${R}`, borderRadius: 28, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 22, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <span style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>{letter}</span>
      <span style={{ fontSize: 100, fontWeight: 900, lineHeight: 1 }}>{value}</span>
      <div style={{ marginLeft: 'auto' }}>
        <XMark size={64} />
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const B = pt(F2, 'B');
  const Cc = pt(F2, 'C');
  const D = pt(F2, 'D');
  const A = pt(F2, 'A');
  const L = [t(0), t(1), t(2), t(3), t(4)];
  const e = (s: number, d = 10) => ease(f, s, d);
  const win = (a: number, b: number) => e(a) * (1 - e(b));
  const wantQ = win(t(0, 0.1), L[1]);
  return (
    <>
      <Base fig={F2} ticks={{ OA: 1, AB: 1, BC: 1, CD: 1 }} wedgeO={1} />
      {/* A: angle BCA */}
      <Ang v={Cc} a={B} b={A} r={64} color={R} o={win(t(0, 0.05), L[1])} chip="36°" chipAt={UL(Cc, -85, 105)} />
      <Ang v={Cc} a={B} b={D} r={64} color={GRN} o={win(t(0, 0.6), L[1]) * 0.9} chip="?" chipD={125} />
      {/* B: base angle CDB */}
      <Ang v={D} a={B} b={Cc} r={58} color={R} o={win(L[1] + 4, L[2])} chip="54°" chipAt={UL(D, -70, -95)} />
      <Ang v={Cc} a={B} b={D} r={64} color={GRN} o={win(t(1, 0.5), L[2]) * 0.9} chip="?" chipD={125} />
      {/* D: 36 + 54 */}
      <Ang v={Cc} a={B} b={A} r={64} color={VIO} o={win(L[2] + 4, L[3])} chip="36°" chipAt={UL(Cc, -85, 105)} />
      <Ang v={D} a={B} b={Cc} r={58} color={AMB} o={win(t(2, 0.35), L[3])} chip="54°" chipAt={UL(D, -70, -95)} />
      {/* E: 54 + 54 */}
      <Ang v={B} a={Cc} b={D} r={52} color={AMB} o={win(L[3] + 4, L[4])} chip="54°" chipD={125} />
      <Ang v={D} a={B} b={Cc} r={58} color={AMB} o={win(L[3] + 4, L[4])} chip="54°" chipAt={UL(D, -70, -95)} />
      {/* habit: labelled angle */}
      <Ang v={Cc} a={B} b={D} r={64} color={GRN} o={e(cue(scene, 4, 'with its three letters'))} chip="72°" chipAt={UL(Cc, 130, -40)} />
      <Trap letter="A" value="36" start={t(0, 0.02)} end={L[1]} />
      <Note x={PX} y={330} start={t(0, 0.4)} end={L[1]} size={44} color={R}>
        angle BCA uses the ray,
        <br />
        not stick CD
      </Note>
      <Trap letter="B" value="54" start={t(1, 0.02)} end={L[2]} />
      <Note x={PX} y={330} start={t(1, 0.4)} end={L[2]} size={44} color={R}>
        a base angle of triangle BCD
      </Note>
      <Trap letter="D" value="90" start={t(2, 0.02)} end={L[3]} />
      <TexRow x={PX} y={330} tex={String.raw`36° + 54° = 90°`} start={t(2, 0.35)} end={L[3]} size={56} strike={cue(scene, 2, "That's not a rule")} />
      <Note x={PX} y={440} start={cue(scene, 2, "That's not a rule")} end={L[3]} size={50} color={R}>
        not a rule!
      </Note>
      <Trap letter="E" value="108" start={t(3, 0.02)} end={L[4]} />
      <TexRow x={PX} y={330} tex={String.raw`54° + 54° = 108°`} start={t(3, 0.3)} end={L[4]} size={56} strike={cue(scene, 3, 'and never')} />
      <TexRow x={PX} y={440} tex={String.raw`180° - 108°`} start={cue(scene, 3, 'and never')} end={L[4]} size={56} color={GRN} />
      <QCard x={PX} y={200} border={GRN} style={{ ...fadeUp(f, L[4] + 6, 14), fontSize: 46, fontWeight: 900 }}>
        <div style={{ marginBottom: 12 }}>The habit</div>
        <div style={{ opacity: wantQ * 0 + 1 }}>
          <Tex tex={String.raw`\angle BCD = 72°`} size={64} color={GRN} />
        </div>
      </QCard>
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const E = pt(F4, 'E');
  const Cc = pt(F4, 'C');
  const D = pt(F4, 'D');
  const e5 = ease(f, cue(scene, 0, 'fifth stick'), 14);
  const tk = (k: number) => ease(f, t(1, k), 10);
  const ring = ease(f, cue(scene, 1, 'E sits'), 10);
  return (
    <>
      <Stage>
        <circle cx={E[0]} cy={E[1]} r={30} fill="none" stroke={VIO} strokeWidth={7} opacity={ring} />
      </Stage>
      <Base fig={F4} chain={e5 > 0.01 ? 'OABCDE' : 'OABCD'} names={e5 > 0.5 ? 'OABCDE' : 'OABCD'} wedge="12°" ticks={{ OA: tk(0.05), AB: tk(0.15), BC: tk(0.25), CD: tk(0.35), DE: tk(0.45) }} />
      <Ang v={D} a={Cc} b={E} r={60} color={R} o={ease(f, t(2, 0.1), 10)} chip="?" chipD={120} />
      <div style={{ position: 'absolute', left: 90, top: 215, fontSize: 40, fontWeight: 800, color: C.muted, fontStyle: 'italic' }}>not drawn to scale</div>
      <QCard x={PX} y={QY} style={fadeUp(f, 0, 12)}>{VQ}</QCard>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const B = pt(F5, 'B');
  const Cc = pt(F5, 'C');
  const D = pt(F5, 'D');
  const E = pt(F5, 'E');
  const A = pt(F5, 'A');
  const O = pt(F5, 'O');
  const e = (s: number) => ease(f, s, 10);
  const tri = e(t(1, 0.02));
  const a12 = e(cue(scene, 0, 'twelve degrees steeper') + 6);
  const a24 = e(cue(scene, 0, 'twenty-four'));
  const a36 = e(cue(scene, 0, 'thirty-six'));
  const a48 = e(cue(scene, 0, 'forty-eight'));
  const base = (s: number) => e(s);
  void O;
  return (
    <>
      <Stage>
        <Poly pts={[Cc, D, E]} fill={GRN} opacity={0.22 * tri} />
      </Stage>
      <Base fig={F5} chain="OABCDE" wedge="12°" ticks={{ OA: 1, AB: 1, BC: 1, CD: 1, DE: 1 }} />
      <Ang v={B} a={O} b={A} r={44} color={BLUE} o={a12} chip="12°" chipAt={UL(B, -130, -85)} size={36} />
      <Ang v={Cc} a={B} b={A} r={50} color={VIO} o={a24 * (1 - tri)} chip="24°" chipAt={UL(Cc, -85, 105)} size={36} />
      <Ang v={D} a={B} b={Cc} r={50} color={AMB} o={a36 * (1 - tri)} chip="36°" chipAt={UL(D, -70, -95)} size={36} />
      <Ang v={E} a={D} b={Cc} r={50} color={GREY} o={a48} chip="48°" chipAt={UL(E, 60, 105)} size={36} />
      <Ang v={Cc} a={D} b={E} r={56} color={GREY} o={base(cue(scene, 1, 'both its base angles'))} chip="48°" chipAt={UL(Cc, 85, 105)} size={36} />
      <Ang v={D} a={Cc} b={E} r={60} color={GRN} o={e(scene.lines[2].from + 138)} chip="84°" chipD={105} />
      <div style={{ position: 'absolute', left: PX, top: 190, display: 'flex', alignItems: 'center', gap: 10, opacity: a12 * (1 - e(t(1, 0))) }}>
        <Chip1 k={0.8} color={BLUE} o={a12}>12°</Chip1>
        <Chip1 k={0.8} color={C.muted} o={a24} plain>+12</Chip1>
        <Chip1 k={0.8} color={VIO} o={a24}>24°</Chip1>
        <Chip1 k={0.8} color={C.muted} o={a36} plain>+12</Chip1>
        <Chip1 k={0.8} color={AMB} o={a36}>36°</Chip1>
        <Chip1 k={0.8} color={C.muted} o={a48} plain>+12</Chip1>
        <Chip1 k={0.8} color={GREY} o={a48}>48°</Chip1>
      </div>
      <TexRow x={PX} y={190} tex={String.raw`48° + 48° = 96°`} start={cue(scene, 1, 'Together')} />
      <TexRow x={PX} y={310} tex={String.raw`180° - 96°`} start={cue(scene, 2, 'One hundred eighty')} color={GRN} />
      <TexRow x={PX + 340} y={310} tex={String.raw`= 84°`} start={scene.lines[2].from + 138} color={GRN} />
      <Confetti x={1600} y={560} start={t(2, 0.85)} seed={84} />
      <Answer x={1600} y={620} value="84°" start={t(2, 0.85)} chime={CHIME} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const e = (s: number) => ease(f, s, 10);
  const B = pt(F3, 'B');
  const Cc = pt(F3, 'C');
  const D = pt(F3, 'D');
  const E = pt(F3, 'E');
  const O = pt(F3, 'O');
  const A = pt(F3, 'A');
  const five = ease(f, cue(scene, 3, 'fifth stick'), 14);
  const gone = e(t(4, 0.0));
  return (
    <>
      <Base fig={F3} chain={five > 0.01 ? 'OABCDE' : 'OABCD'} names={five > 0.5 ? 'OABCDE' : 'OABCD'} ticks={{ OA: 1, AB: 1, BC: 1, CD: 1, DE: five }} nameColor={{}} />
      <Ang v={B} a={O} b={A} r={44} color={BLUE} o={e(cue(scene, 3, 'Climb on')) * (1 - gone)} chip="18°" chipAt={UL(B, -130, -85)} size={36} />
      <Ang v={Cc} a={B} b={A} r={50} color={VIO} o={e(cue(scene, 3, 'Climb on') + 6) * (1 - gone)} chip="36°" chipAt={UL(Cc, -85, 105)} size={36} />
      <Ang v={D} a={B} b={Cc} r={50} color={AMB} o={e(cue(scene, 3, 'fifty-four plus')) * (1 - gone)} chip="54°" chipAt={UL(D, -70, -95)} size={36} />
      <Ang v={E} a={D} b={Cc} r={50} color={GRN} o={e(cue(scene, 3, 'seventy-two')) * (1 - gone)} chip="72°" chipAt={UL(E, 70, 105)} size={36} />
      <QCard x={PX} y={150} border={VIO} style={{ ...fadeUp(f, t(1, 0), 14), fontSize: 44, fontWeight: 900, lineHeight: 1.3, opacity: ease(f, t(1, 0), 14) * (1 - e(t(3, 0)) * 0.0) * (1 - e(t(3, 0.0))) }}>
        Each equal stick meets its ray <span style={{ color: VIO }}>one wedge angle steeper</span>.
      </QCard>
      <TexRow x={PX} y={400} tex={String.raw`\text{top angle} = 180° - \text{base} - \text{base}`} start={t(2, 0.25)} end={t(3, 0)} size={50} />
      <TexRow x={PX} y={190} tex={String.raw`54° + 18° = 72°`} start={cue(scene, 3, 'fifty-four plus')} end={t(4, 0)} size={60} />
      <TexRow x={PX} y={190} tex={String.raw`72° + 18° = 90°`} start={cue(scene, 4, 'seventy-two plus')} size={60} />
      <QCard x={PX} y={330} border={R} style={{ ...fadeUp(f, cue(scene, 4, 'No triangle'), 14), fontSize: 46, fontWeight: 900, lineHeight: 1.3 }}>
        <Tex tex={String.raw`90° + 90° = 180°`} size={56} color={R} />
        <div style={{ color: R, marginTop: 8 }}>no triangle!</div>
      </QCard>
      <SignOff start={cue(scene, 5, 'see you')} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(F1, 'OABCD', PLAIN, true, <>{QMARK(F1, 1)}{NOTSCALE(1)}</>),
  'sol1-first': Sol1First,
  'sol1-second': Sol1Second,
  'sol1-third': Sol1Third,
  'sol2-fact': Sol2Fact,
  'sol2-chain': Sol2Chain,
  traps: Traps,
  variant: Variant,
  try2: makePause(F4, 'OABCDE', VQ, false, <><Ang v={pt(F4, 'D')} a={pt(F4, 'C')} b={pt(F4, 'E')} r={60} color={R} chip="?" chipD={120} />{NOTSCALE(1)}</>),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure, four ticked sticks, red "?" at C. No answer.
export const Thumb: React.FC = () => {
  const s = 2.35;
  const tp = (p: Pt): Pt => [(p[0] - 14) * s, (p[1] + 14) * s];
  const P = (k: string) => tp(F1.pts[k as 'O']);
  const chain = 'OABCD'.split('').map((k) => P(k).join(',')).join(' ');
  const lab = (x: number, y: number, str: string, c = INK, size = 64) => (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={c} stroke={C.bg} strokeWidth={10} paintOrder="stroke">{str}</text>
  );
  const O = P('O');
  const Bp = P('B');
  const Cp = P('C');
  const Dp = P('D');
  const ta = Math.atan2(Bp[1] - Cp[1], Bp[0] - Cp[0]);
  const tb = Math.atan2(Dp[1] - Cp[1], Dp[0] - Cp[0]);
  const upA = Math.atan2(O[1] - tp(F1.up)[1], tp(F1.up)[0] - O[0]);
  const r = 52;
  const a0: Pt = [Cp[0] + r * Math.cos(ta), Cp[1] + r * Math.sin(ta)];
  const a1: Pt = [Cp[0] + r * Math.cos(tb), Cp[1] + r * Math.sin(tb)];
  const mid = (ta + tb) / 2;
  const tickAt = (a: Pt, b: Pt) => {
    const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n: Pt = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    return <line x1={m[0] - n[0] * 16} y1={m[1] - n[1] * 16} x2={m[0] + n[0] * 16} y2={m[1] + n[1] * 16} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<div>Zigzag</div>, <div style={{ color: R }}>Angle?</div>]}>
      <svg viewBox="0 0 700 360" style={{ width: '100%', height: '100%' }}>
        <line x1={O[0]} y1={O[1]} x2={tp(F1.lo)[0]} y2={tp(F1.lo)[1]} stroke={RAY} strokeWidth={9} strokeLinecap="round" />
        <line x1={O[0]} y1={O[1]} x2={tp(F1.up)[0]} y2={tp(F1.up)[1]} stroke={RAY} strokeWidth={9} strokeLinecap="round" />
        <polyline points={chain} fill="none" stroke={INK} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
        {tickAt(P('O'), P('A'))}
        {tickAt(P('A'), P('B'))}
        {tickAt(P('B'), P('C'))}
        {tickAt(P('C'), P('D'))}
        {'OABCD'.split('').map((k) => (
          <circle key={k} cx={P(k)[0]} cy={P(k)[1]} r={13} fill={INK} stroke="#fff" strokeWidth={4} />
        ))}
        <path d={`M ${a0[0]} ${a0[1]} A ${r} ${r} 0 0 ${tb - ta > 0 && tb - ta < Math.PI ? 1 : 0} ${a1[0]} ${a1[1]}`} fill="none" stroke={R} strokeWidth={9} strokeLinecap="round" />
        {lab(Cp[0] + 120 * Math.cos(mid), Cp[1] + 120 * Math.sin(mid), '?', R, 80)}
        <path d={`M ${O[0] + 70} ${O[1]} A 70 70 0 0 0 ${O[0] + 70 * Math.cos(upA)} ${O[1] - 70 * Math.sin(upA)}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {lab(O[0] + 150, O[1] - 150 * Math.tan(upA / 2) - 4, '18°', INK, 38)}
        {lab(O[0] - 8, O[1] + 58, 'O')}
        {lab(P('A')[0], P('A')[1] + 58, 'A')}
        {lab(Bp[0] - 34, Bp[1] - 46, 'B')}
        {lab(Cp[0], Cp[1] + 58, 'C')}
        {lab(Dp[0] - 4, Dp[1] - 50, 'D')}
      </svg>
    </ThumbFrame>
  );
};
