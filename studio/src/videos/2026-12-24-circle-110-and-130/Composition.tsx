import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-circle-110-and-130';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

/** Green answer badge at `start`; the chime plays at `chimeAt` (end of the line) so it never covers the spoken number. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; chimeAt: number }> = ({ x, y, value, start, chimeAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>}
    </>
  );
};

const INK = C.ink;
const R = C.red;
const VIO = C.violet; // triangle OAB
const TEAL = '#14b8a6'; // triangle OBC
const GRN = C.green; // the wanted angle at B
const AMB = C.amber;
const GREY = '#c3c9d6';

// ---------- figure: centre O, circle radius RAD, points by angle (deg, counterclockwise from east) ----------
const CX = 480;
const CY = 500;
const RAD = 260;
const PX = 1000; // right panel
const PW = 880;

type Geo = { O: Pt; A: Pt; B: Pt; C: Pt };
const onC = (deg: number): Pt => [CX + RAD * Math.cos((deg * Math.PI) / 180), CY - RAD * Math.sin((deg * Math.PI) / 180)];
const mk = (a: number, b: number, c: number): Geo => ({ O: [CX, CY], A: onC(a), B: onC(b), C: onC(c) });
const G_OFF = mk(-97, 25, 159); // before the pause: deliberately off-scale
const G_EX = mk(-85, 25, 155); // exact: 110, 130, 120
const G_VQ = mk(-85, 25, 155); // variant question: labels say 100 / 120 (off-scale)
const G_VA = mk(-75, 25, 145); // variant answer: exact 100, 120

const cue = (scene: Scene, i: number, phrase: string, after = false) => {
  const l = scene.lines[i];
  const txt = l.text.replace(/<[^>]*>/g, '');
  const k = txt.indexOf(phrase);
  const idx = k < 0 ? 0 : k + (after ? phrase.length : 0);
  return l.from + Math.round(l.frames * Math.min(0.96, 0.02 + 0.92 * (idx / txt.length)));
};
const pulseAt = (f: number, s: number, dur = 22) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - s) / dur)) * Math.PI));

// ---------- primitives ----------
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ a, b, color = INK, width = 8, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;

const Poly: React.FC<{ pts: Pt[]; fill: string; opacity?: number }> = ({ pts, fill, opacity = 1 }) =>
  opacity <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={opacity} />;

const Lab: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, o = 1, size = 52, color = INK, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1, textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}` }}>{children}</div>
  );

const Chip: React.FC<{ x: number; y: number; o?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, o = 1, color, size = 42, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * Math.min(1, o)})`, opacity: o, background: '#fff', border: `5px solid ${color}`, color, borderRadius: 999, padding: '2px 14px', fontSize: size, fontWeight: 900, lineHeight: 1.15, whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>{children}</div>
  );

/** Angle at vertex v between rays to a and b: arc (+ optional chip, with a leader line when chipAt is given). */
const Ang: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number; chip?: React.ReactNode; chipD?: number; chipAt?: Pt; size?: number; fill?: boolean; width?: number }> = ({ v, a, b, r = 56, color, o = 1, chip, chipD = 110, chipAt, size = 48, fill = false, width = 8 }) => {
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
        {chip !== undefined && chipAt && <line x1={v[0] + r * Math.cos(mid)} y1={v[1] + r * Math.sin(mid)} x2={cp[0]} y2={cp[1]} stroke={color} strokeWidth={4} opacity={o * 0.8} />}
      </Stage>
      {chip !== undefined && (
        <Chip x={cp[0]} y={cp[1]} o={o} color={color} size={size}>
          {chip}
        </Chip>
      )}
    </>
  );
};

const Tick: React.FC<{ a: Pt; b: Pt; o?: number; n?: number; color?: string }> = ({ a, b, o = 1, n = 1, color = INK }) => {
  if (o <= 0) return null;
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const nr: Pt = [-u[1], u[0]];
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 14;
        return <line key={i} x1={m[0] + u[0] * off - nr[0] * 18} y1={m[1] + u[1] * off - nr[1] * 18} x2={m[0] + u[0] * off + nr[0] * 18} y2={m[1] + u[1] * off + nr[1] * 18} stroke={color} strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** The circle with chords, radii, points and letters. `draw` (0..1) draws the circle on; `radii` fades the radii in. */
const Fig: React.FC<{ g: Geo; draw?: number; radii?: number; ticks?: number; fillAB?: number; fillBC?: number; glow?: Record<string, number>; hot?: string }> = ({ g, draw = 1, radii = 1, ticks = 0, fillAB = 0, fillBC = 0, glow = {}, hot = '' }) => {
  const { O, A, B, C: Cc } = g;
  const lab = (k: 'A' | 'B' | 'C', p: Pt) => {
    const dx = p[0] - CX;
    const dy = p[1] - CY;
    const l = Math.hypot(dx, dy);
    return <Lab key={k} x={p[0] + (dx / l) * 50} y={p[1] + (dy / l) * 50} o={draw}>{k}</Lab>;
  };
  const rad = (a: Pt, name: string) => <Ln a={O} b={a} color={hot.includes(name) ? AMB : INK} width={hot.includes(name) ? 12 : 8} opacity={radii} />;
  return (
    <>
      <Stage>
        <circle cx={CX} cy={CY} r={RAD} fill="none" stroke={INK} strokeWidth={8} pathLength={1} strokeDasharray={`${draw} 1`} transform={`rotate(-90 ${CX} ${CY})`} opacity={draw > 0 ? 1 : 0} />
        <Poly pts={[O, A, B]} fill={VIO} opacity={0.22 * fillAB} />
        <Poly pts={[O, B, Cc]} fill={TEAL} opacity={0.22 * fillBC} />
        <Ln a={A} b={B} color={INK} width={8} opacity={draw} />
        <Ln a={B} b={Cc} color={INK} width={8} opacity={draw} />
        <Ln a={Cc} b={A} color={GREY} width={6} opacity={draw} />
        {rad(A, 'A')}
        {rad(B, 'B')}
        {rad(Cc, 'C')}
        <Tick a={O} b={A} o={ticks} />
        <Tick a={O} b={B} o={ticks} />
        <Tick a={O} b={Cc} o={ticks} />
        {([['O', O], ['A', A], ['B', B], ['C', Cc]] as [string, Pt][]).map(([k, p]) => (
          <circle key={k} cx={p[0]} cy={p[1]} r={13} fill={INK} stroke="#fff" strokeWidth={4} opacity={draw > 0 ? 1 : 0} />
        ))}
        {Object.entries(glow).map(([k, o]) => {
          const p = ({ O, A, B, C: Cc } as Record<string, Pt>)[k];
          return o > 0 ? <circle key={k} cx={p[0]} cy={p[1]} r={34} fill="none" stroke={AMB} strokeWidth={8} opacity={o} /> : null;
        })}
      </Stage>
      {lab('A', A)}
      {lab('B', B)}
      {lab('C', Cc)}
      <Lab x={O[0] - 38 * 0.82} y={O[1] + 38 * 0.57} o={draw}>O</Lab>
    </>
  );
};

// the fixed chip slots (so labels never overlap)
const SLOT = { B35: [880, 545] as Pt, B25: [880, 420] as Pt, A: [640, 685] as Pt, Cs: [336, 315] as Pt, C120: [330, 630] as Pt, O130: [480, 302] as Pt, O110: [790, 650] as Pt };

/** The two arcs at O with their labels. */
const Centre: React.FC<{ g: Geo; o?: number; o2?: number; l1: string; l2: string }> = ({ g, o = 1, o2 = o, l1, l2 }) => (
  <>
    <Ang v={g.O} a={g.A} b={g.B} r={62} color={VIO} o={o} chip={l1} chipAt={SLOT.O110} />
    <Ang v={g.O} a={g.B} b={g.C} r={62} color={TEAL} o={o2} chip={l2} chipAt={SLOT.O130} />
  </>
);

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; fill?: boolean; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, fill = true, pulse = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${(0.85 + 0.15 * pop(f, start, 30)) * (1 + 0.06 * pulse)})`, transformOrigin: '0 50%', background: fill ? color : C.card, color: fill ? '#fff' : color, border: fill ? 'none' : `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

const TexRow: React.FC<{ x?: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x = PX, y, tex, start, end, size = 56, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x?: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = PX, y, start, end, size = 46, color = INK, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: PW, fontSize: size, fontWeight: 800, color, opacity: o, lineHeight: 1.25, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>{children}</div>;
};

const QCard: React.FC<{ x?: number; y: number; w?: number; size?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x = PX, y, w = PW, size = 42, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, ...style }}>{children}</div>
);

const XMark: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={R} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

const CHOICES = ['25', '35', '55', '60', '120'];
const ChoiceRow: React.FC<{ x?: number; y: number; start: number; pulse?: number }> = ({ x = PX, y, start, pulse = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, transform: `scale(${1 + 0.04 * pulse})`, transformOrigin: '0 50%' }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: '10px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 34, marginRight: 8 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const NM = 1e9;
const QTEXT = (m: [number, number, number]) => (
  <>
    <Mark on={m[0]}>Points A, B and C lie on a circle with center O.</Mark>{' '}
    <Mark on={m[1]}>
      <span style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={String.raw`\angle AOB = 110^\circ`} size={48} />
      </span>{' '}
      and{' '}
      <span style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={String.raw`\angle BOC = 130^\circ`} size={48} />
      </span>
    </Mark>
    . <Mark on={m[2]}>
      What is <Tex tex={String.raw`\angle ABC`} size={48} /> in degrees?
    </Mark>
  </>
);
const VQ = (
  <>
    Now <Tex tex={String.raw`\angle AOB = 100^\circ`} size={48} /> and <Tex tex={String.raw`\angle BOC = 120^\circ`} size={48} />. O is inside triangle ABC again. What is <Tex tex={String.raw`\angle ABC`} size={48} />?
  </>
);
const QY = 150;
const CHY = 475;

const NOTSCALE = (o = 1, pulse = 0) => (
  <div style={{ position: 'absolute', left: 80, top: 160, fontSize: 40, fontWeight: 800, color: C.muted, opacity: o, fontStyle: 'italic', transform: `scale(${1 + 0.08 * pulse})`, transformOrigin: '0 50%' }}>not drawn to scale</div>
);

/** The "?" at B (angle ABC). */
const QB: React.FC<{ g: Geo; o: number; r?: number }> = ({ g, o, r = 54 }) => <Ang v={g.B} a={g.A} b={g.C} r={r} color={R} o={o} chip="?" chipAt={SLOT.B25} size={48} />;

// ---------- pause ----------
const makePause = (g: Geo, l1: string, l2: string, prompt: React.ReactNode, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig g={g} />
      <Centre g={g} l1={l1} l2={l2} />
      <QB g={g} o={1} />
      {NOTSCALE()}
      <QCard y={QY} style={fadeUp(f, 4)}>{prompt}</QCard>
      {choices && <ChoiceRow y={CHY} start={0} />}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={3440} y={1440} tick={TICK} />
      </div>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = ease(f, 0, 26);
  const rd = ease(f, 14, 14);
  const arcs = ease(f, cue(scene, 0, 'Two angles'), 12);
  const q = ease(f, cue(scene, 0, 'rim'), 12);
  return (
    <>
      <Fig g={G_OFF} draw={d} radii={rd} />
      <Centre g={G_OFF} o={arcs} l1="110°" l2="130°" />
      <QB g={G_OFF} o={q} r={54 + 8 * pulseAt(f, cue(scene, 0, 'rim'))} />
      <div style={{ position: 'absolute', left: PX, top: 270, width: PW, fontSize: 88, fontWeight: 900, lineHeight: 1.12, ...fadeUp(f, 6, 14) }}>
        Two angles at the center… one on the <span style={{ color: R }}>rim</span>?
      </div>
      {NOTSCALE()}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const dots = ease(f, t(1, 0.3), 10) * (1 - ease(f, t(2, 0), 10));
  const arcs = ease(f, t(2, 0.1), 10);
  return (
    <>
      <Fig g={G_OFF} glow={{ A: dots, B: dots, C: dots }} />
      <Centre g={G_OFF} o={arcs} l1="110°" l2="130°" />
      <QB g={G_OFF} o={ease(f, t(3, 0.1), 10)} r={54 + 8 * pulseAt(f, t(3, 0.1))} />
      <QCard y={QY} style={fadeUp(f, 0, 10)}>{QTEXT([t(1, 0.05), t(2, 0.05), t(3, 0.05)])}</QCard>
      <ChoiceRow y={CHY} start={t(4, 0.05)} />
      {NOTSCALE()}
    </>
  );
};

const Pill: React.FC<{ y: number; start: number; end?: number; color: string; head: string; body: React.ReactNode }> = ({ y, start, end, color, head, body }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: PW, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, background: C.card, border: `6px solid ${color}`, borderRadius: 32, padding: '18px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ fontSize: 40, fontWeight: 900, color }}>{head}</div>
      <div style={{ fontSize: 52, fontWeight: 800, marginTop: 4 }}>{body}</div>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const gO = ease(f, cue(scene, 0, 'The two angles'), 10) * (1 - ease(f, cue(scene, 0, 'The one we want'), 10));
  const gB = ease(f, cue(scene, 0, 'The one we want'), 10);
  return (
    <>
      <Fig g={G_OFF} glow={{ O: gO, B: gB }} />
      <Centre g={G_OFF} l1="110°" l2="130°" />
      <QB g={G_OFF} o={1} />
      <Pill y={190} start={cue(scene, 0, 'The two angles')} color={TEAL} head="We know (at the center O)" body={<>110° and 130°</>} />
      <Pill y={400} start={cue(scene, 0, 'The one we want')} color={R} head="We want (on the circle, at B)" body={<>angle ABC = ?</>} />
      {NOTSCALE(1, pulseAt(f, t(1, 0.1)))}
      <Note y={640} start={t(1, 0.1)} size={50} color={C.muted}>The picture is only a sketch.</Note>
    </>
  );
};

const Sol1Radii: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const hot = ease(f, t(0, 0.4), 10) * (1 - ease(f, t(2, 0), 10));
  const tk = ease(f, t(1, 0.15), 10);
  const fill = ease(f, t(2, 0.05), 14);
  const eq = ease(f, t(2, 0.35), 10);
  return (
    <>
      <Fig g={G_EX} ticks={tk} hot={hot > 0.5 ? 'ABC' : ''} fillAB={fill} />
      <Ang v={G_EX.A} a={G_EX.O} b={G_EX.B} r={66} color={VIO} o={eq} width={10} />
      <Ang v={G_EX.B} a={G_EX.O} b={G_EX.A} r={66} color={VIO} o={eq} width={10} />
      <TexRow y={200} tex={String.raw`OA = OB = OC`} start={t(1, 0.05)} size={72} />
      <Note y={330} start={t(1, 0.5)} size={46}>All radii of one circle are the same length.</Note>
      <QCard y={470} border={VIO} style={{ ...fadeUp(f, t(2, 0.05), 14), fontSize: 46, fontWeight: 800 }}>
        Two equal sides, so the angles at <span style={{ color: VIO }}>A</span> and <span style={{ color: VIO }}>B</span> are equal too.
      </QCard>
    </>
  );
};

const Sol1Base: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const e = (s: number) => ease(f, s, 10);
  const g = G_EX;
  const fb = e(t(2, 0.02));
  return (
    <>
      <Fig g={g} ticks={1} fillAB={1} fillBC={fb} />
      <Ang v={g.A} a={g.O} b={g.B} r={50} color={VIO} o={e(t(1, 0.35))} chip="35°" chipAt={SLOT.A} size={48} />
      <Ang v={g.B} a={g.A} b={g.O} r={50} color={VIO} o={e(t(1, 0.45))} chip="35°" chipAt={SLOT.B35} size={48} />
      <Ang v={g.C} a={g.B} b={g.O} r={50} color={TEAL} o={e(t(3, 0.35))} chip="25°" chipAt={SLOT.Cs} size={48} />
      <Ang v={g.B} a={g.O} b={g.C} r={50} color={TEAL} o={e(t(3, 0.45))} chip="25°" chipAt={SLOT.B25} size={48} />
      <Centre g={g} o={e(t(0, 0.05))} o2={e(t(2, 0.02))} l1="110°" l2="130°" />
      <TexRow y={170} tex={String.raw`180° - 110° = 70°`} start={t(0, 0.35)} color={VIO} />
      <TexRow y={280} tex={String.raw`70° \div 2 = 35°`} start={t(1, 0.3)} color={VIO} />
      <TexRow y={430} tex={String.raw`180° - 130° = 50°`} start={t(2, 0.5)} color={TEAL} />
      <TexRow y={540} tex={String.raw`50° \div 2 = 25°`} start={t(3, 0.3)} color={TEAL} />
    </>
  );
};

const Sol1Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const e = (s: number) => ease(f, s, 10);
  const g = G_EX;
  const w = e(t(0, 0.1));
  const done = t(2, 0.05);
  return (
    <>
      <Fig g={g} ticks={1} fillAB={0.5} fillBC={0.5} hot="B" />
      <Ang v={g.B} a={g.A} b={g.O} r={62} color={VIO} o={w} chip="35°" chipAt={SLOT.B35} size={48} fill />
      <Ang v={g.B} a={g.O} b={g.C} r={62} color={TEAL} o={w} chip="25°" chipAt={SLOT.B25} size={48} fill />
      <Ang v={g.B} a={g.A} b={g.C} r={98} color={GRN} o={e(t(1, 0.3))} width={10} />
      <Note y={170} start={t(0, 0.3)} size={50}>Angle ABC is made of two pieces.</Note>
      <TexRow y={330} tex={String.raw`35° + 25° = ?`} start={t(1, 0.3)} end={done} size={76} />
      <TexRow y={330} tex={String.raw`35° + 25° = 60°`} start={done} size={76} color={GRN} />
      <Tag x={PX} y={520} start={done + 6} color={GRN} size={56}>✓ Choice D</Tag>
      <Confetti x={1560} y={760} start={done} seed={60} />
      <Badge x={1560} y={760} value="60°" start={done} chimeAt={t(2, 1)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const e = (s: number) => ease(f, s, 10);
  const g = G_EX;
  const ring = e(t(0, 0.4));
  const aoc = e(t(1, 0.45));
  const glowO = e(t(2, 0.05)) * (1 - e(t(3, 0)));
  const pa = 25 + 85 * Math.sin(2 * Math.PI * Math.min(1, Math.max(0, (f - t(2, 0.15)) / Math.max(1, t(2, 1) - t(2, 0.15)))));
  const P = onC(pa);
  const sl = e(t(2, 0.1)) * (1 - e(t(3, 0)));
  const half = e(t(3, 0.1));
  const arcA = onC(-85);
  const arcC = onC(155);
  return (
    <>
      <Fig g={g} />
      <Stage>
        <circle cx={CX} cy={CY} r={84} fill="none" stroke={AMB} strokeWidth={9} pathLength={1} strokeDasharray={`${ring} 1`} opacity={ring > 0 ? 1 - 0.6 * aoc : 0} transform={`rotate(-90 ${CX} ${CY})`} />
        <path d={`M ${arcA[0]} ${arcA[1]} A ${RAD} ${RAD} 0 1 0 ${arcC[0]} ${arcC[1]}`} fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" opacity={0.55 * glowO} />
        <Ln a={P} b={g.A} color={AMB} width={7} opacity={sl} />
        <Ln a={P} b={g.C} color={AMB} width={7} opacity={sl} />
        {sl > 0 && <circle cx={P[0]} cy={P[1]} r={16} fill={AMB} stroke="#fff" strokeWidth={4} opacity={sl} />}
      </Stage>
      <Ang v={P} a={g.A} b={g.C} r={46} color={AMB} o={sl} width={7} />
      <Ang v={g.O} a={g.A} b={g.C} r={64} color={AMB} o={aoc} chip="120°" chipAt={SLOT.C120} />
      <Ang v={g.B} a={g.A} b={g.C} r={64} color={GRN} o={half} chip="60°" chipAt={SLOT.B25} />
      <TexRow y={170} tex={String.raw`360°`} start={t(0, 0.4)} size={80} color={AMB} />
      <TexRow y={290} tex={String.raw`110° + 130° = 240°`} start={t(1, 0.1)} size={56} />
      <TexRow y={390} tex={String.raw`360° - 240° = 120°`} start={t(1, 0.5)} size={56} color={AMB} />
      <TexRow y={520} tex={String.raw`120° \div 2 = 60°`} start={t(3, 0.1)} size={64} color={GRN} />
      <Tag x={PX} y={690} start={t(4, 0.1)} color={VIO} size={48}>center angle to the same two points</Tag>
      {glowO > 0 && <Note y={520} start={t(2, 0.05)} end={t(3, 0)} size={46}>Angle on the circle = half the center angle (same two points A and C)</Note>}
    </>
  );
};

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
  const e = (s: number) => ease(f, s, 10);
  const win = (a: number, b: number) => e(a) * (1 - e(b));
  const L = [t(0), t(1), t(2), t(3), t(4)];
  const g = G_EX;
  const want = e(t(0, 0.05));
  return (
    <>
      <Fig g={g} ticks={1} />
      <QB g={g} o={want * 0.9} />
      {/* A 25: the piece in OBC */}
      <Ang v={g.B} a={g.O} b={g.C} r={70} color={R} o={win(t(0, 0.3), L[1])} chip="25°" chipAt={SLOT.B35} size={48} fill />
      {/* B 35: the piece in OAB */}
      <Ang v={g.B} a={g.A} b={g.O} r={70} color={R} o={win(t(1, 0.3), L[2])} chip="35°" chipAt={SLOT.B35} size={48} fill />
      {/* C 55: half of AOB */}
      <Ang v={g.O} a={g.A} b={g.B} r={62} color={VIO} o={win(t(2, 0.2), L[3])} chip="110°" chipAt={SLOT.O110} />
      {/* ...which is angle ACB at C */}
      <Ang v={g.C} a={g.A} b={g.B} r={60} color={R} o={e(t(3, 0.15)) * (1 - e(L[4]))} chip="55°" chipAt={SLOT.Cs} size={48} fill />
      <Ang v={g.O} a={g.A} b={g.C} r={64} color={R} o={e(t(4, 0.2))} chip="120°" chipAt={SLOT.C120} />
      <Trap letter="A" value="25" start={t(0, 0.02)} end={L[1]} />
      <Note y={290} start={t(0, 0.4)} end={L[1]} size={48} color={R}>only the piece inside triangle OBC</Note>
      <Trap letter="B" value="35" start={t(1, 0.02)} end={L[2]} />
      <Note y={290} start={t(1, 0.4)} end={L[2]} size={48} color={R}>the other piece, inside triangle OAB</Note>
      <Trap letter="C" value="55" start={t(2, 0.02)} end={L[3]} />
      <TexRow y={300} tex={String.raw`110° \div 2 = 55°`} start={t(2, 0.35)} end={L[3]} color={R} />
      <Trap letter="C" value="55" start={L[3]} end={L[4]} />
      <Note y={290} start={t(3, 0.3)} end={L[4]} size={48} color={R}>that is angle ACB: at C, not at B</Note>
      <Trap letter="E" value="120" start={t(4, 0.02)} />
      <Note y={290} start={t(4, 0.35)} size={48} color={R}>angle AOC sits at the center: halve it first</Note>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const tri = ease(f, cue(scene, 1, 'inside'), 12);
  const g = G_VQ;
  return (
    <>
      <Fig g={g} glow={{ O: tri * (1 - ease(f, t(1, 0.8), 10)) }} />
      <Stage>
        <Poly pts={[g.A, g.B, g.C]} fill={GRN} opacity={0.12 * tri} />
      </Stage>
      <Centre g={g} l1="100°" l2="120°" />
      <QB g={g} o={ease(f, t(1, 0.6), 10)} />
      <QCard y={QY} style={fadeUp(f, 0, 12)}>{VQ}</QCard>
      {NOTSCALE()}
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const e = (s: number) => ease(f, s, 10);
  const g = G_VA;
  const done = t(3, 0.05);
  return (
    <>
      <Fig g={g} ticks={1} fillAB={e(t(0, 0.05))} fillBC={e(t(1, 0.05))} />
      <Ang v={g.A} a={g.O} b={g.B} r={50} color={VIO} o={e(t(0, 0.6))} chip="40°" chipAt={SLOT.A} size={48} />
      <Ang v={g.B} a={g.A} b={g.O} r={50} color={VIO} o={e(t(0, 0.65))} chip="40°" chipAt={SLOT.B35} size={48} />
      <Ang v={g.C} a={g.B} b={g.O} r={50} color={TEAL} o={e(t(1, 0.6))} chip="30°" chipAt={SLOT.Cs} size={48} />
      <Ang v={g.B} a={g.O} b={g.C} r={50} color={TEAL} o={e(t(1, 0.65))} chip="30°" chipAt={SLOT.B25} size={48} />
      <Centre g={g} o={e(t(0, 0.05))} o2={e(t(1, 0.05))} l1="100°" l2="120°" />
      <TexRow y={150} tex={String.raw`180° - 100° = 80°`} start={t(0, 0.1)} size={52} color={VIO} />
      <TexRow y={235} tex={String.raw`80° \div 2 = 40°`} start={t(0, 0.6)} size={52} color={VIO} />
      <TexRow y={320} tex={String.raw`180° - 120° = 60°`} start={t(1, 0.1)} size={52} color={TEAL} />
      <TexRow y={405} tex={String.raw`60° \div 2 = 30°`} start={t(1, 0.6)} size={52} color={TEAL} />
      <TexRow y={500} tex={String.raw`40° + 30° = ?`} start={t(2, 0.3)} end={done} size={64} />
      <TexRow y={500} tex={String.raw`40° + 30° = 70°`} start={done} size={64} color={GRN} />
      <TexRow y={620} tex={String.raw`360° - 100° - 120° = 140°`} start={t(4, 0.15)} size={52} />
      <TexRow y={705} tex={String.raw`140° \div 2 = 70°`} start={t(4, 0.65)} size={52} color={GRN} />
      <Confetti x={1700} y={330} start={done} seed={70} />
      <Badge x={1700} y={330} value="70°" start={done} chimeAt={t(3, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const g = G_EX;
  const o = ease(f, t(0, 0.2), 12);
  return (
    <>
      <Fig g={g} ticks={o} fillAB={o} />
      <Ang v={g.A} a={g.O} b={g.B} r={50} color={VIO} o={o} width={9} />
      <Ang v={g.B} a={g.O} b={g.A} r={50} color={VIO} o={o} width={9} />
      <QCard y={260} border={VIO} style={{ ...fadeUp(f, t(0, 0.05), 14), fontSize: 56, fontWeight: 900, lineHeight: 1.3 }}>
        Two radii make a triangle with <span style={{ color: VIO }}>two equal angles</span>.
      </QCard>
      <SignOff start={t(1, 0.35)} text="May all your radii match!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(G_OFF, '110°', '130°', QTEXT([NM, NM, NM]), true),
  'sol1-radii': Sol1Radii,
  'sol1-base': Sol1Base,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(G_VQ, '100°', '120°', VQ, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale circle, 110° and 130° at O, red "?" at B. No answer.
export const Thumb: React.FC = () => {
  const cx = 330;
  const cy = 330;
  const r = 235;
  const P = (deg: number): Pt => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
  const O: Pt = [cx, cy];
  const A = P(-97);
  const B = P(25);
  const Cc = P(159);
  const lab = (x: number, y: number, str: string, c = INK, size = 64) => (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={c} stroke={C.bg} strokeWidth={10} paintOrder="stroke">{str}</text>
  );
  const arc = (v: Pt, a: Pt, b: Pt, rr: number, col: string) => {
    const ta = Math.atan2(a[1] - v[1], a[0] - v[0]);
    const tb = Math.atan2(b[1] - v[1], b[0] - v[0]);
    let d = tb - ta;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    return <path d={`M ${v[0] + rr * Math.cos(ta)} ${v[1] + rr * Math.sin(ta)} A ${rr} ${rr} 0 0 ${d > 0 ? 1 : 0} ${v[0] + rr * Math.cos(ta + d)} ${v[1] + rr * Math.sin(ta + d)}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" />;
  };
  const out = (p: Pt, k: number): Pt => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<div>On The</div>, <div style={{ color: R }}>Rim</div>]}>
      <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={12} />
        <polyline points={`${A.join(',')} ${B.join(',')} ${Cc.join(',')}`} fill="none" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
        {[A, B, Cc].map((p, i) => <line key={i} x1={O[0]} y1={O[1]} x2={p[0]} y2={p[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
        {[O, A, B, Cc].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={13} fill={INK} stroke="#fff" strokeWidth={4} />)}
        {arc(O, A, B, 62, VIO)}
        {arc(O, B, Cc, 62, TEAL)}
        <line x1={cx + 50} y1={cy + 36} x2={cx + 100} y2={cy + 125} stroke={VIO} strokeWidth={5} />
        {lab(cx + 118, cy + 150, '110°', VIO, 48)}
        <line x1={cx} y1={cy - 62} x2={cx} y2={cy - 110} stroke={TEAL} strokeWidth={5} />
        {lab(cx, cy - 138, '130°', TEAL, 48)}
        {arc(B, A, Cc, 52, R)}
        <line x1={B[0] - 30} y1={B[1] + 32} x2={B[0] + 52} y2={B[1] + 86} stroke={R} strokeWidth={5} />
        {lab(B[0] + 78, B[1] + 104, '?', R, 84)}
        {lab(out(A, 1.22)[0], out(A, 1.22)[1], 'A')}
        {lab(out(B, 1.2)[0], out(B, 1.2)[1] - 6, 'B')}
        {lab(out(Cc, 1.2)[0], out(Cc, 1.2)[1], 'C')}
        {lab(cx - 36, cy + 30, 'O')}
      </svg>
    </ThumbFrame>
  );
};
